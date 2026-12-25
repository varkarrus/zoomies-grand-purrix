// Things that follow late: springs for ears, bellies and cheeks, and chains for tails and scarf ends.
import * as THREE from 'three';
import { qArc, qFrom, qMul, qTurnAt, setBone, type Nums } from './pose.ts';

/** One number on a spring. Exact for any time step, so it neither explodes nor changes character at 12 or 240 frames a second. */
export class Spring {
  x = 0; v = 0; readonly w: number; readonly z: number;
  /** `w` = how fast (radians/s), `z` = damping, below 1 it swings past the target. */
  constructor(w: number, z: number) { this.w = w; this.z = z; }
  step(to: number, dt: number): number {
    const { w, z } = this, e = this.x - to, f = w * Math.sqrt(1 - z * z), k = Math.exp(-z * w * dt), c = Math.cos(f * dt), s = Math.sin(f * dt), a = (this.v + z * w * e) / f;
    this.x = to + k * (e * c + a * s); this.v = k * ((a * f - z * w * e) * c - (e * f + z * w * a) * s); return this.x;
  }
  /** A knock: changes the speed at once. */
  hit(v: number): void { this.v += v; }
  set(x: number): void { this.x = x; this.v = 0; }
}

export interface ChainOptions {
  /** Direction and length of every segment at rest, seen from its own bone. */
  segments: THREE.Vector3[];
  /** Spring frequency (radians/s) and damping (1/s) for each segment: how hard it wants its pose, how thick the air is. */
  stiff: (i: number) => number; drag: (i: number) => number;
  gravity: number;
  /** Furthest a segment may bend away from its pose, radians. */
  bend: (i: number) => number;
  /** Part of the small movements of the first bone that all beads make at once, instead of being dragged along: 0 loose .. 1 rigid. */
  carry: number;
}

const T = new Float64Array(24);
const STEP = 1 / 90; // longest step the chains take in one go

/**
 * A row of bones simulated as beads on a string, each drawn toward where the pose would have it. The beads live in a frame that
 * travels with the cat but does not turn with it, so that turns, flips and landings make them trail behind by themselves.
 */
export class Chain {
  readonly n: number; readonly bones: THREE.Bone[];
  /** The pose: a quaternion per bone, relative to the bone before. */
  readonly pose: Nums;
  /** Pull on every bead (wind, gravity by another name), units/s2. */
  readonly wind = new Float64Array(3);
  limp = 0; carry: number; // see ChainOptions
  /** 0 = follows as it likes .. 1 = held out on purpose: firmer, and no swinging past. */
  firm = 0;
  /** The ground, as a plane (normal, then how far out along it), and how high above it each bead comes to rest. None while `rest` is null. */
  readonly ground = new Float64Array(4); rest: Nums | null = null;
  private gravity: number; private pull: Nums; private drag: Nums; private cos: Nums; private sin: Nums; private dir: Nums; private len: Nums; private p: Nums; private v: Nums; private q: Nums; private fresh = true;

  constructor(bones: THREE.Bone[], o: ChainOptions) {
    const n = bones.length, list = (f: (i: number) => number) => Float64Array.from({ length: n }, (_, i) => f(i)); this.n = n; this.bones = bones; this.carry = o.carry; this.gravity = o.gravity; this.pull = list((i) => o.stiff(i) ** 2); this.drag = list(o.drag); this.cos = list((i) => Math.cos(o.bend(i))); this.sin = list((i) => Math.sin(o.bend(i)));
    this.pose = new Float64Array(4 * n); this.dir = new Float64Array(3 * n); this.len = new Float64Array(n); this.p = new Float64Array(3 * n + 3); this.v = new Float64Array(3 * n + 3); this.q = new Float64Array(4 * n + 4);
    o.segments.forEach((s, i) => { const l = Math.max(1e-4, s.length()); this.len[i] = l; this.dir[i * 3] = s.x / l; this.dir[i * 3 + 1] = s.y / l; this.dir[i * 3 + 2] = s.z / l; this.pose[i * 4 + 3] = 1; });
  }
  /** Forgets all motion; the next step starts from the pose. */
  reset(): void { this.fresh = true; }
  /** The frame the beads travel in has just changed its speed. */
  push(x: number, y: number, z: number): void { const { v, n } = this; for (let i = 1; i <= n; i++) { v[i * 3] += x; v[i * 3 + 1] += y; v[i * 3 + 2] += z; } }
  /** What the beads lie on has been turned by q[i]. */
  turn(q: Nums, i: number): void { const { p, v, n } = this; for (let k = 0; k <= n; k++) { qTurnAt(p, k * 3, q, i, p, k * 3); qTurnAt(v, k * 3, q, i, v, k * 3); } }

  /** Moves on by dt. The first bone hangs at `at` (3 numbers from `a`) in a parent turned by `frame` (4 numbers from `f`). Then writes the bones. */
  step(dt: number, at: Nums, a: number, frame: Nums, f: number): void {
    const { n, p, v, q, dir, len, pose, wind, bones, pull, drag, cos, sin, carry, ground: g, rest } = this, give = ((1 - 0.82 * this.limp) * (1 + 0.45 * this.firm)) ** 2, thick = 1 + 1.6 * this.firm, fall = this.gravity + 34 * this.limp, steps = this.fresh ? 1 : Math.min(24, Math.ceil(dt / STEP)), h = steps > 0 ? dt / steps : 0, x0 = p[0], y0 = p[1], z0 = p[2];
    q[0] = frame[f]; q[1] = frame[f + 1]; q[2] = frame[f + 2]; q[3] = frame[f + 3];
    for (let s = 1; s <= steps; s++) {
      const t = this.fresh ? 1 : s / steps, cx = p[0], cy = p[1], cz = p[2]; p[0] = x0 + (at[a] - x0) * t; p[1] = y0 + (at[a + 1] - y0) * t; p[2] = z0 + (at[a + 2] - z0) * t;
      const mx = (p[0] - cx) * carry, my = (p[1] - cy) * carry, mz = (p[2] - cz) * carry; if (!this.fresh) for (let j = 3; j < 3 * n + 3; j += 3) { p[j] += mx; p[j + 1] += my; p[j + 2] += mz; }
      for (let i = 0; i < n; i++) {
        const j = i * 3 + 3, k = i * 4 + 4, l = len[i]; qMul(T, 0, q, i * 4, pose, i * 4); qTurnAt(T, 4, T, 0, dir, i * 3); // where the pose points
        const gx = p[j - 3] + T[4] * l, gy = p[j - 2] + T[5] * l, gz = p[j - 1] + T[6] * l; let x = gx, y = gy, z = gz;
        if (!this.fresh && h > 0) {
          const ww = pull[i] * give, d = Math.exp(-drag[i] * thick * h);
          v[j] = (v[j] + (ww * (gx - p[j]) + wind[0]) * h) * d; v[j + 1] = (v[j + 1] + (ww * (gy - p[j + 1]) + wind[1] - fall) * h) * d; v[j + 2] = (v[j + 2] + (ww * (gz - p[j + 2]) + wind[2]) * h) * d;
          x = p[j] + v[j] * h; y = p[j + 1] + v[j + 1] * h; z = p[j + 2] + v[j + 2] * h;
        }
        // keep the distance to the bead before, and do not bend further than a tail can
        let ux = x - p[j - 3], uy = y - p[j - 2], uz = z - p[j - 1]; const m = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1; ux /= m; uy /= m; uz /= m;
        const c = ux * T[4] + uy * T[5] + uz * T[6], co = cos[i];
        if (c < co) { let ox = ux - T[4] * c, oy = uy - T[5] * c, oz = uz - T[6] * c; const si = sin[i] / (Math.sqrt(ox * ox + oy * oy + oz * oz) || 1); ox *= si; oy *= si; oz *= si; ux = T[4] * co + ox; uy = T[5] * co + oy; uz = T[6] * co + oz; }
        // nor into the ground: what is already in there comes out within a few steps
        const rise = ux * g[0] + uy * g[1] + uz * g[2], deep = rest !== null && !this.fresh ? rest[i] - (p[j - 3] * g[0] + p[j - 2] * g[1] + p[j - 1] * g[2] - g[3]) - rise * l : 0;
        if (deep > 0) { const better = Math.min(0.8, rise + 0.4 * deep / l), k = Math.sqrt(Math.max(0, 1 - better * better) / Math.max(1e-4, 1 - rise * rise)), n = better - rise * k; ux = ux * k + g[0] * n; uy = uy * k + g[1] * n; uz = uz * k + g[2] * n; }
        x = p[j - 3] + ux * l; y = p[j - 2] + uy * l; z = p[j - 1] + uz * l;
        if (h > 0 && !this.fresh) { v[j] = (x - p[j]) / h; v[j + 1] = (y - p[j + 1]) / h; v[j + 2] = (z - p[j + 2]) / h; if (deep > 0) { const w = v[j] * g[0] + v[j + 1] * g[1] + v[j + 2] * g[2]; v[j] -= w * g[0]; v[j + 1] -= w * g[1]; v[j + 2] -= w * g[2]; } } else v[j] = v[j + 1] = v[j + 2] = 0;
        p[j] = x; p[j + 1] = y; p[j + 2] = z;
        T[16] = ux; T[17] = uy; T[18] = uz; qArc(T, 8, T, 4, T, 16); qMul(q, k, T, 8, T, 0);
      }
      this.fresh = false;
    }
    for (let i = 0; i < n; i++) { qFrom(T, 12, q, i * 4, q, i * 4 + 4); setBone(bones[i], T, 12); }
  }
}
