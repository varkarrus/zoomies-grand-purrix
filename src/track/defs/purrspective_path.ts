// Drawing tools for PURRSPECTIVE: roads that turn, climb and twist in any gravity, and a sheet of paper that can be folded.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';

export const RAD = Math.PI / 180;
/** One point of a road: where, which way is up, half-width, distance along; `node` = extra route information, `flat` = x, t, yaw on the sheet it was drawn on. */
export interface Spot { p: V3; up: V3; w: number; s: number; node?: Partial<RouteNode>; flat?: V3 }

const q = new Quaternion(), r = new Vector3(), X = new Vector3(), Y = new Vector3(), Z = new Vector3(), M = new Matrix4(), E = new Euler();
/** The rotation that turns +z into `ahead` and +y into `up`. */
const basis = (ahead: Vector3, up: Vector3): Quaternion => { Z.copy(ahead).normalize(); Y.copy(up).addScaledVector(Z, -Z.dot(up)).normalize(); X.crossVectors(Y, Z); return new Quaternion().setFromRotationMatrix(M.makeBasis(X, Y, Z)); };
const ease = (t: number): number => t * t * (3 - 2 * t);
export const arr = (v: Vector3): V3 => [v.x, v.y, v.z];
export const last = <A>(a: A[]): A => a[a.length - 1];
/** Horizontal direction of a yaw. */
export const dir = (yaw: number): Vector3 => new Vector3(Math.sin(yaw * RAD), 0, Math.cos(yaw * RAD));

export interface Bend { turn?: number; pitch?: number; roll?: number; w?: number; ease?: boolean }
export interface Upright { turn?: number; slope?: number; bank?: number; w?: number }

/** Draws a road the way a cat runs it. Turning is to the right, pitching concave (up), rolling to the right; degrees over the whole stretch. */
export class Pen {
  readonly p: Vector3; readonly h: Vector3; readonly u: Vector3; w: number; s = 0; spots: Spot[] = []; private lean = 0;
  constructor(p: V3, h: V3, u: V3 = [0, 1, 0], w = 8) {
    this.p = new Vector3(...p); this.h = new Vector3(...h).normalize(); this.w = w;
    this.u = new Vector3(...u); this.u.addScaledVector(this.h, -this.u.dot(this.h)).normalize(); this.put();
  }
  private put(): void { this.spots.push({ p: arr(this.p), up: arr(this.u), w: this.w, s: this.s }); }
  get right(): Vector3 { return new Vector3().crossVectors(this.h, this.u).normalize(); }
  get yaw(): number { return Math.atan2(this.h.x, this.h.z) / RAD; }

  /** In any gravity: all of turn, pitch and roll at once. */
  go(len: number, o: Bend = {}): this {
    const n = Math.max(1, Math.round(len / 1.5)), ds = len / n, w0 = this.w, w1 = o.w ?? w0, f = (x: number) => (o.ease ? ease(x) : x);
    for (let i = 0; i < n; i++) {
      const k = (f((i + 1) / n) - f(i / n)) * RAD * 0.5, a = (o.turn ?? 0) * k, b = (o.pitch ?? 0) * k, c = (o.roll ?? 0) * k;
      for (let half = 0; half < 2; half++) { // half the bend, the step, the other half: arcs come out exact
        q.setFromAxisAngle(this.u, -a); this.h.applyQuaternion(q); r.crossVectors(this.h, this.u).normalize();
        q.setFromAxisAngle(r, b); this.h.applyQuaternion(q); this.u.applyQuaternion(q);
        q.setFromAxisAngle(this.h, c); this.u.applyQuaternion(q);
        if (!half) this.p.addScaledVector(this.h, ds);
      }
      this.s += ds; this.w = w0 + (w1 - w0) * ease((i + 1) / n); this.put();
    }
    return this;
  }
  /** Swings heading and up over to any others by the shortest rotation, gently. */
  swing(len: number, h: V3, u: V3, w = this.w): this {
    const n = Math.max(2, Math.round(len / 1.5)), ds = len / n, w0 = this.w, q0 = basis(this.h, this.u), q1 = basis(Z.set(...h).normalize().clone(), Y.set(...u).clone()), c = new Quaternion();
    for (let i = 0; i < n; i++) {
      c.slerpQuaternions(q0, q1, ease((i + 0.5) / n)); this.p.addScaledVector(r.set(0, 0, 1).applyQuaternion(c), ds); this.s += ds;
      const t = ease((i + 1) / n); c.slerpQuaternions(q0, q1, t); this.h.set(0, 0, 1).applyQuaternion(c); this.u.set(0, 1, 0).applyQuaternion(c); this.w = w0 + (w - w0) * t; this.put();
    }
    return this;
  }
  /** Arc by radius instead of length. */
  arc(R: number, o: Bend): this { return this.go(R * RAD * Math.hypot(o.turn ?? 0, o.pitch ?? 0), o); }

  /** For upright roads: turns about the vertical, reaching a slope and a bank (degrees; + climbs, + leans right) by the end of the stretch. */
  run(len: number, o: Upright = {}): this {
    const n = Math.max(1, Math.round(len / 1.5)), ds = len / n, w0 = this.w, w1 = o.w ?? w0, a0 = Math.atan2(this.h.x, this.h.z), s0 = Math.asin(this.h.y), b0 = this.lean;
    const s1 = o.slope === undefined ? s0 : o.slope * RAD, b1 = o.bank === undefined ? b0 : o.bank * RAD;
    const aim = (t: number) => { const a = a0 - (o.turn ?? 0) * RAD * t, sl = s0 + (s1 - s0) * ease(t); this.h.set(Math.sin(a) * Math.cos(sl), Math.sin(sl), Math.cos(a) * Math.cos(sl)); };
    for (let i = 0; i < n; i++) {
      aim((i + 0.5) / n); this.p.addScaledVector(this.h, ds); this.s += ds; const t = (i + 1) / n; aim(t);
      this.lean = b0 + (b1 - b0) * ease(t); this.level(); this.w = w0 + (w1 - w0) * ease(t); this.put();
    }
    return this;
  }
  private level(): void { r.set(0, 1, 0); r.crossVectors(this.h, r).normalize(); this.u.crossVectors(r, this.h).normalize().applyAxisAngle(this.h, this.lean); }
  /** Upright arc by radius. */
  bend(R: number, turn: number, o: Upright = {}): this { return this.run(R * RAD * Math.abs(turn), { ...o, turn }); }

  /** Upright: the shortest way of arc, straight, arc that arrives at `to` facing `yaw`. Height and width change gently on the way. `R` = radius of both bends or [first, second]. */
  reach(to: V3, yaw: number, R: number | [number, number], o: { w?: number; bank?: number } = {}): this {
    const [R1, R2] = typeof R === 'number' ? [R, R] : R, a0 = this.yaw * RAD, a1 = yaw * RAD, dx = to[0] - this.p.x, dz = to[2] - this.p.z;
    let best: { s1: number; a: number; m: number; b: number; L: number } | null = null;
    // an arc of radius `rad` turning by d (right = positive) from heading a moves a cat by this much
    const arcBy = (a: number, d: number, rad: number): [number, number] => { const s = Math.sign(d) || 1, e = a - d; return [s * rad * (Math.cos(e) - Math.cos(a)), s * rad * (Math.sin(a) - Math.sin(e))]; };
    for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
      const miss = (a: number): { off: number; m: number; b: number } => {
        const mid = a0 - s1 * a; let b = Math.atan2(Math.sin(mid - a1), Math.cos(mid - a1)); if (Math.sign(b) !== s2) b += s2 * Math.PI * 2;
        const A = arcBy(a0, s1 * a, R1), B = arcBy(mid, b, R2), x = dx - A[0] - B[0], z = dz - A[1] - B[1];
        return { off: x * Math.cos(mid) - z * Math.sin(mid), m: x * Math.sin(mid) + z * Math.cos(mid), b };
      };
      let prev = miss(0);
      for (let i = 1; i <= 720; i++) {
        const now = miss((i / 720) * Math.PI * 2);
        if (prev.off * now.off <= 0 && Math.abs(prev.off - now.off) < 2) {
          const t = prev.off === now.off ? 0 : prev.off / (prev.off - now.off), a = ((i - 1 + t) / 720) * Math.PI * 2, g = miss(a), L = a * R1 + g.m + Math.abs(g.b) * R2;
          if (g.m >= -0.01 && (!best || L < best.L)) best = { s1, a, m: Math.max(0, g.m), b: g.b, L };
        }
        prev = now;
      }
    }
    if (!best) throw new Error(`Purrspective: no way from ${arr(this.p).map((x) => x.toFixed(1))} to ${to} with radius ${R}`);
    const { s1, a: A1, m: B, b, L } = best, A = A1 * R1, y0 = this.p.y, x0 = this.p.x, z0 = this.p.z, w0 = this.w, w1 = o.w ?? w0, S0 = this.s, n = Math.max(2, Math.round(L / 1.5)), rise = to[1] - y0;
    const at = (s: number): [number, number, number, number] => { // x, z, heading, which way it bends
      const d = s1 * Math.min(s, A) / R1, P = arcBy(a0, d, R1), m = Math.min(Math.max(0, s - A), B); let a = a0 - d, x = x0 + P[0] + Math.sin(a) * m, z = z0 + P[1] + Math.cos(a) * m;
      if (s <= A + B) return [x, z, a, s < A ? s1 : 0];
      const e = (Math.sign(b) * (s - A - B)) / R2, Q = arcBy(a, e, R2); x += Q[0]; z += Q[1]; a -= e; return [x, z, a, Math.sign(b)];
    };
    for (let i = 1; i <= n; i++) {
      const s = (L * i) / n, t = i / n, [x, z, a] = at(s), slope = Math.atan((rise / L) * 6 * t * (1 - t)); let c = 0; for (let j = -4; j <= 4; j++) c += at(Math.min(L, Math.max(0, s + j * 1.5)))[3] / 9;
      this.p.set(x, y0 + rise * ease(t), z); this.h.set(Math.sin(a) * Math.cos(slope), Math.sin(slope), Math.cos(a) * Math.cos(slope));
      this.lean = c * (o.bank ?? 0) * RAD * Math.min(1, 4 * t, 4 * (1 - t)); this.level(); this.s = S0 + s; this.w = w0 + (w1 - w0) * ease(t); this.put();
    }
    return this;
  }
  /** Adds route information (tag, jump, slow...) to the last spot. */
  mark(node: Partial<RouteNode>): this { const l = last(this.spots); l.node = { ...l.node, ...node }; return this; }
  /** Hands over what was drawn so far and starts a new road here. */
  cut(): Spot[] { const out = this.spots; this.spots = []; this.put(); return out; }
  /** A point beside / above / ahead of the current end. */
  off(right: number, up: number, ahead = 0): V3 { const x = this.right; return arr(this.p.clone().addScaledVector(x, right).addScaledVector(this.u, up).addScaledVector(this.h, ahead)); }
}

/** The other face of a road `thick` units thick. */
export const under = (spots: Spot[], thick = 0): Spot[] =>
  spots.map((x) => ({ ...x, node: undefined, p: [x.p[0] - x.up[0] * thick, x.p[1] - x.up[1] * thick, x.p[2] - x.up[2] * thick] as V3, up: [-x.up[0], -x.up[1], -x.up[2]] as V3 }));

/** Leans the last `len` units of a road over to the right by `deg`, gently. */
export function tilt(spots: Spot[], len: number, deg: number): Spot[] {
  const end = last(spots).s;
  return spots.map((x, i) => {
    const t = Math.min(1, Math.max(0, 1 - (end - x.s) / len)); if (!t) return x;
    const a = spots[Math.max(0, i - 1)].p, b = spots[Math.min(spots.length - 1, i + 1)].p; Z.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    return { ...x, up: arr(Y.set(...x.up).applyAxisAngle(Z, deg * RAD * ease(t))) };
  });
}
/** Splits a road `len` units before its end. */
export const split = (spots: Spot[], len: number): [Spot[], Spot[]] => { const i = spots.findIndex((x) => x.s > last(spots).s - len - 1e-6); return [spots.slice(0, i + 1), spots.slice(i)]; };

/** Cuts a road into pieces at these distances; neighbours share a spot, so no gaps. */
export function pieces(spots: Spot[], ...marks: number[]): Spot[][] { const at = [0, ...marks.map((m) => { const i = spots.findIndex((x) => x.s - spots[0].s >= m); return i < 0 ? spots.length - 1 : i; }), spots.length - 1]; return at.slice(1).map((b, i) => spots.slice(at[i], b + 1)); }

/** Route nodes along spots, about every `every` units; spots that carry route information are always kept. */
export function nodes(spots: Spot[], every = 5, first = true, final = true): RouteNode[] {
  const out: RouteNode[] = [], end = spots.length - 1; let at = -1e9;
  spots.forEach((x, i) => {
    const must = !!x.node || (i === 0 && first) || (i === end && final);
    if (!must && (i === 0 || i === end || x.s - at < every || spots[end].s - x.s < every * 0.6)) return;
    at = x.s; out.push({ p: x.p, w: x.w, ...(x.up[1] < 0.9995 ? { up: x.up } : {}), ...x.node });
  });
  return out;
}

/** Place and rotation (for k.group) `at` units along a road and `right` units off its middle: +y away from the road, +z along it. */
export function spotAt(spots: Spot[], at: number, right = 0, h = 0): { at: V3; rot: V3 } {
  const i = Math.max(1, spots.findIndex((x) => x.s >= spots[0].s + at)), a = spots[i - 1], b = spots[i], t = Math.min(1, Math.max(0, (spots[0].s + at - a.s) / (b.s - a.s || 1)));
  const z = new Vector3(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]), u = new Vector3(...a.up).lerp(new Vector3(...b.up), t).normalize(), x = new Vector3().crossVectors(z, u).normalize();
  return { at: arr(new Vector3(...a.p).addScaledVector(z, t).addScaledVector(x, right).addScaledVector(u, h)), rot: stance(arr(u), arr(z)) };
}

/** Rotation (for k.group) of something that stands on a surface with this `up` and faces `ahead`. */
export function stance(up: V3, ahead: V3): V3 {
  Y.set(...up).normalize(); Z.set(...ahead); Z.addScaledVector(Y, -Y.dot(Z)).normalize(); X.crossVectors(Y, Z);
  E.setFromRotationMatrix(M.makeBasis(X, Y, Z), 'YXZ'); return [E.x / RAD, E.y / RAD, E.z / RAD];
}

export interface Move { len?: number; turn?: number; R?: number; w?: number; node?: Partial<RouteNode> }
/**
 * A sheet of paper folded along lines parallel to x: the terrace that curls up into a wall and on into a ceiling. Everything on it is placed in flat
 * coordinates: `x` across, `t` along, `h` above the paper. Roads keep their lengths and curves wherever the paper is folded.
 */
export class Sheet {
  private z: number[] = []; private y: number[] = []; private th: number[] = []; readonly t0: number; readonly t1: number; private readonly d = 0.25;
  /** `folds`: [length, pitch at the start, pitch at the end] in degrees; 0 = floor going +z, 90 = wall going up, 180 = ceiling going -z. */
  constructor(t0: number, z0: number, y0: number, folds: [number, number, number][]) {
    const len = folds.reduce((a, f) => a + f[0], 0), n = Math.round(len / this.d); let z = z0, y = y0, k = 0, before = 0; this.t0 = t0; this.t1 = t0 + len;
    for (let i = 0; i <= n; i++) {
      const s = i * this.d; while (k < folds.length - 1 && s > before + folds[k][0]) before += folds[k++][0];
      const [L, a, b] = folds[k], th = a + (b - a) * Math.min(1, (s - before) / L);
      this.z.push(z); this.y.push(y); this.th.push(th); z += Math.cos(th * RAD) * this.d; y += Math.sin(th * RAD) * this.d;
    }
  }
  private at(a: number[], t: number): number { const x = Math.min(a.length - 1.001, Math.max(0, (t - this.t0) / this.d)), i = Math.floor(x); return a[i] + (a[i + 1] - a[i]) * (x - i); }
  pitch(t: number): number { return this.at(this.th, t); }
  up(t: number): V3 { const a = this.pitch(t) * RAD; return [0, Math.cos(a), -Math.sin(a)]; }
  /** Direction on the paper: yaw 0 = along, 90 = toward +x. */
  ahead(t: number, yaw = 0): V3 { const a = this.pitch(t) * RAD, c = Math.cos(yaw * RAD); return [Math.sin(yaw * RAD), Math.sin(a) * c, Math.cos(a) * c]; }
  on(x: number, t: number, h = 0): V3 { const u = this.up(t); return [x, this.at(this.y, t) + u[1] * h, this.at(this.z, t) + u[2] * h]; }
  /** Rotation for k.group: afterwards +y is away from the paper and +z points along `yaw`. */
  rot(t: number, yaw = 0): V3 { return stance(this.up(t), this.ahead(t, yaw)); }
  /** A road drawn flat with arcs and straights. */
  draw(x: number, t: number, yaw: number, w: number, moves: Move[], h = 0): { spots: Spot[]; x: number; t: number; yaw: number } {
    let a = yaw * RAD, s = 0, W = w; const spots: Spot[] = []; const put = () => spots.push({ p: this.on(x, t, h), up: this.up(t), w: W, s, flat: [x, t, a / RAD] }); put();
    for (const m of moves) {
      const turn = (m.turn ?? 0) * RAD, len = m.len ?? Math.abs(turn) * (m.R ?? 20), n = Math.max(1, Math.round(len / 1.5)), W0 = W, W1 = m.w ?? W;
      for (let i = 0; i < n; i++) { a -= turn / n / 2; x += (Math.sin(a) * len) / n; t += (Math.cos(a) * len) / n; a -= turn / n / 2; s += len / n; W = W0 + (W1 - W0) * ease((i + 1) / n); put(); }
      if (m.node) last(spots).node = m.node;
    }
    return { spots, x, t, yaw: a / RAD };
  }
}
