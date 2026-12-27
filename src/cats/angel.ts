// Ceviche's wings and halo. Looks only: she jumps, glides and weighs exactly what her numbers say.
//
// A wing is a row of feathers, each on a bone of its own, all of them children of the chest. The geometry is sewn with the wings OPEN; folded is a second
// place and direction for every feather, and `move` slides each one from here to there, the outer ones a little later than the inner ones.
import * as THREE from 'three';
import type { V3 } from '../core/types.ts';
import { TAU, clamp, clamp01, lerp, type Actor } from './actor.ts';
import type { Sewing } from './kit.ts';
import { vadd, vcross, vdot, vmix, vnorm, vsub } from './mesh.ts';
import { BONE } from './rig.ts';
import { Spring } from './springs.ts';

/** Something on a cat that moves by itself. */
export interface Puppet { /** `high` = how high the ground under its paws is in the world. */ move(dt: number, c: Actor, act: string, high: number): void }
/** What a puppet gets to work with: all bones of the cat, how large it is and where its chest joint lies. */
export type PuppetMaker = (bones: THREE.Bone[], size: number, chest: THREE.Vector3) => Puppet;

const ortho = (v: V3, to: V3): V3 => vnorm(vadd(v, to, -vdot(v, to)));
/** `t` = where on the arm it grows (0 shoulder, 1 elbow, 2 wrist). Folded it lies along `fold` from there; `lift` = which layer. */
interface Feather { t: number; len: number; w: number; open: V3; fold: V3; lift: number; kind: 0 | 1 | 2; lag: number }

// The left wing in cat units, from the shoulder joint, which stays under the fur.
const LEAD: V3 = vnorm([0.80, 0.56, -0.20]), TRAIL: V3 = ortho([0.12, -0.52, -0.85], LEAD), FLAT: V3 = vnorm(vcross(TRAIL, LEAD)); // out along the front edge, back along the feathers, and the upper side
const fan = (deg: number): V3 => { const a = (deg / 180) * Math.PI; return vnorm([0, 1, 2].map((k) => LEAD[k] * Math.cos(a) + TRAIL[k] * Math.sin(a)) as V3); };
const ARM_OPEN: V3[] = [[0, 0, 0], [0.150, 0.110, -0.055], [0.320, 0.208, -0.060]];
/** Folded: elbow up and back, wrist forward at the shoulder blade, feathers along the flank with their ends over the rump. */
const ARM_FOLD: V3[] = [[0.030, 0.008, -0.010], [0.094, 0.036, -0.150], [0.128, -0.022, 0.012]], SIDE: V3 = vnorm([0.76, 0.65, 0.0]);
const back = (up: number, out: number): V3 => vnorm([out, up, -1]);
const FEATHERS: Feather[] = [
  ...[0.66, 0.68, 0.63, 0.55, 0.47].map((len, i): Feather => ({ t: 2 - i * 0.06, len, w: 0.076, open: fan(16 + i * 15.5), fold: back(-0.055 + i * 0.040, 0.070 - i * 0.012), lift: -0.012 + 0.004 * i, kind: 0, lag: 10 + i * 1.6 })),
  ...[0.41, 0.37, 0.33, 0.29].map((len, i): Feather => ({ t: 1.66 - i * 0.40, len, w: 0.080, open: fan(86 + i * 5), fold: back(0.075 + i * 0.035, 0.020 - i * 0.02), lift: 0.006 + 0.004 * i, kind: 1, lag: 18 })),
  ...[0.27, 0.29, 0.28, 0.26, 0.23, 0.19].map((len, i): Feather => ({ t: 2.03 - i * 0.30, len, w: 0.070, open: fan(26 + i * 14), fold: back(-0.10 + i * 0.075, 0.045 - i * 0.02), lift: 0.026 + 0.002 * i, kind: 2, lag: 20 })),
];
const along = (P: V3[], t: number): V3 => { const i = Math.min(1, Math.max(0, Math.floor(t))); return vmix(P[i], P[i + 1], t - i); };
const ROOT = (Y: number): V3 => [0.112, Y + 0.185, 0.185];

/** Sews both wings (first = the first of their bones) and the halo. Colours: c1 = the feathers, c2 = their tips. */
export function angel(s: Sewing, c1: THREE.ColorRepresentation): void {
  const Y = s.a.trunkY, first = 37 + s.extra.length, S = ROOT(Y), arm = ARM_OPEN.map((q) => vadd(S, q));
  const bone = (name: string, parent: number, rest: V3): number => { s.extra.push({ name, parent, rest }); return first + s.extra.length - 1; };
  for (const side of [1, -1] as const) {
    const m = (v: V3): V3 => [v[0] * side, v[1], v[2]], letter = side > 0 ? 'L' : 'R';
    for (let k = 0; k < 2; k++) { // the arm: a soft roll along the front edge, round at both ends
      const b = bone(`wing${letter}arm${k}`, BONE.chest, m(arm[k])), ts = [0, 0.03, 0.10, 0.30, 0.55, 0.80, 0.93, 0.98, 1], w = [[0.040, 0.050], [0.050, 0.036]][k]; s.paint(c1, 'feather', [b, 1]);
      const round = (t: number) => Math.sqrt(Math.max(0.0004, 1 - Math.max(0, (Math.abs(t * 2 - 1) - 0.62) / 0.38) ** 2));
      s.sweep(ts.map((t) => m(vmix(arm[k], arm[k + 1], lerp(-0.10, 1.10, t)))), m(FLAT), (u) => { const t = ts[Math.round(u * 8)], r = lerp(w[0], w[1], t) * round(t); return [r * 0.72, r]; }, s.n(8), { kit: () => [0.1, 0.5, 2] });
    }
    FEATHERS.forEach((f, i) => {
      const o = vadd(vadd(S, along(ARM_OPEN, f.t)), FLAT, f.lift), b = bone(`wing${letter}${i}`, BONE.chest, m(o)), n = s.n(8), dir = f.open, across = vnorm(vcross(FLAT, dir)); s.paint(c1, 'feather', [b, 1]);
      const path = Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return m(vadd(vadd(vadd(o, dir, f.len * (t * 1.05 - 0.05)), FLAT, 0.05 * f.len * Math.sin(t * Math.PI) - 0.10 * f.len * t * t), across, -0.07 * f.len * t * t * (f.kind === 0 ? 1 : 0.4))); });
      const wide = (t: number) => f.w * (0.40 + 0.60 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5)) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (t - 0.62) / 0.40) ** 2.2)) * Math.sqrt(Math.max(0.05, Math.min(1, t * 14)));
      s.sweep(path, m(across), (t) => [wide(t), 0.0085 * (1 - 0.5 * t) * Math.sqrt(Math.max(0.05, Math.min(1, t * 14)))], 6, { kit: (t, u) => [t, Math.cos(u * TAU), f.kind] });
    });
  }
  // the halo sits a little crooked, the way one wears a tiara
  const H = s.a.headK, c = s.h(0.0, 0.475, -0.055), b = bone('halo', BONE.head, c), n = s.n(34), up = vnorm([-0.20, 1, -0.16]), e1 = vnorm(vcross(up, [0, 0, 1])), e2 = vcross(e1, up), R = 0.170 * H;
  s.paint('#ffe08a', 'halo', [b, 1]).sweep(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return vadd(vadd(c, e1, Math.cos(a) * R), e2, Math.sin(a) * R); }), up, () => [0.0185 * H, 0.0225 * H], s.n(8), { loop: true, kit: (t, u) => [t, u, 0] });
  s.puppet = (bones, size, chest) => new Wings(bones, size, Y, chest);
}

const FLYING = new Set(['air', 'glide', 'trick', 'launch', 'vault', 'lost']), PROUD = new Set(['win', 'wave', 'princess']);
const Mx = new THREE.Matrix4(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), ONE = new THREE.Quaternion();
const frameQ = (dir: V3, n: V3): THREE.Quaternion => { A.set(...dir).normalize(); B.set(...n); B.addScaledVector(A, -B.dot(A)).normalize(); C.crossVectors(A, B); return new THREE.Quaternion().setFromRotationMatrix(Mx.makeBasis(A, B, C)); };
/** The turn that takes something from where it is on the open wing to where it lies when folded. */
const foldOf = (open: V3, fold: V3): THREE.Quaternion => { const a = frameQ(open, FLAT), b = frameQ(fold, SIDE); return b.multiply(a.invert()); };

class Wings implements Puppet {
  /** 0 folded .. 1 open. */
  open = 0;
  private wings: { side: 1 | -1; arms: THREE.Bone[]; armFold: THREE.Quaternion[]; feathers: { bone: THREE.Bone; f: Feather; fold: THREE.Quaternion; o: number }[] }[] = [];
  private halo: THREE.Bone; private haloAt: THREE.Vector3; private root: V3; private size: number; private spread = new Spring(13, 0.55); private beat = 0; private power = 0; private was = ''; private bob = new Spring(9, 0.30); private fresh = true;
  constructor(bones: THREE.Bone[], size: number, trunkY: number, chest: THREE.Vector3) {
    const by = (n: string) => bones.find((b) => b.name === n)!; this.size = size; const S = ROOT(trunkY); this.root = [S[0], S[1] - chest.y / size, S[2] - chest.z / size];
    for (const side of [1, -1] as const) {
      const L = side > 0 ? 'L' : 'R', seg = (P: V3[], k: number): V3 => vnorm(vsub(P[k + 1], P[k]));
      this.wings.push({ side, arms: [0, 1].map((k) => by(`wing${L}arm${k}`)), armFold: [0, 1].map((k) => foldOf(seg(ARM_OPEN, k), seg(ARM_FOLD, k))), feathers: FEATHERS.map((f, i) => ({ bone: by(`wing${L}${i}`), f, fold: foldOf(f.open, f.fold), o: 0 })) });
    }
    this.halo = by('halo'); this.haloAt = this.halo.position.clone();
  }
  move(dt: number, c: Actor, act: string, high: number): void {
    const { size, root: S } = this, fly = FLYING.has(act), sp = clamp01(c.sp);
    if (act !== this.was) { if (fly && !FLYING.has(this.was)) this.power = 1; this.was = act; } // one strong beat to leave the ground with
    this.power = Math.max(0, this.power - dt * 2.1); const breath = Math.sin(c.time * 1.7);
    const want = act === 'glide' ? 1 : act === 'trick' ? 0.35 : fly ? (c.up > -6 ? 0.96 : 0.62) : PROUD.has(act) ? 0.72 + 0.05 * breath : act === 'ground' ? 0.03 + 0.07 * sp + 0.20 * c.boost + 0.26 * c.zoom + 0.16 * c.drifting : act === 'wallrun' || act === 'climb' ? 0.34 : act === 'rail' ? 0.52 : 0.012 + 0.012 * breath;
    const o = this.open = this.fresh ? (this.spread.set(want), want) : clamp(this.spread.step(want, dt), -0.03, 1.08); this.beat += dt * (act === 'glide' ? 5.2 : 9.5); if (this.beat > 1e4) this.beat -= TAU * 1000;
    const swing = act === 'glide' ? 0.13 * Math.sin(this.beat) : 0.62 * this.power * Math.cos((1 - this.power) * TAU * 1.05) + (act === 'ground' ? 0.03 * sp * Math.sin(c.ph * TAU) : 0);
    for (const w of this.wings) {
      const roll = swing * (0.25 + 0.75 * clamp01(o)) + (act === 'glide' ? 0.10 * c.steer * -w.side : 0), cr = Math.cos(roll), sr = Math.sin(roll) * w.side; Q.setFromAxisAngle(Z, roll * w.side);
      const put = (b: THREE.Bone, at: V3, k: number, q: THREE.Quaternion) => { // the rest place is in the open wing; mirrored for the right one, then swung about the shoulder
        const x = at[0] * w.side, y = at[1]; b.position.set((S[0] * w.side + x * cr - y * sr) * size, (S[1] + x * sr + y * cr) * size, (S[2] + at[2]) * size);
        b.quaternion.copy(q).slerp(ONE, clamp(k, 0, 1.06)); if (w.side < 0) { b.quaternion.y *= -1; b.quaternion.z *= -1; } b.quaternion.premultiply(Q);
      };
      const arm = [0, 1, 2].map((k) => vmix(ARM_FOLD[k], ARM_OPEN[k], o));
      w.arms.forEach((b, k) => put(b, arm[k], o, w.armFold[k]));
      for (const x of w.feathers) { x.o = this.fresh ? o : x.o + (o - x.o) * (1 - Math.exp(-dt * x.f.lag)); put(x.bone, vadd(along(arm, x.f.t), vmix(SIDE, FLAT, clamp01(x.o)), x.f.lift), x.o, x.fold); }
    }
    // the halo comes along a moment later than the head
    const y = c.solver.p[19] + high; if (this.fresh) this.bob.set(y); const lag = dt > 1e-5 ? clamp((this.bob.step(y, dt) - y) / size, -0.10, 0.10) : 0;
    this.halo.position.set(this.haloAt.x, this.haloAt.y + size * (0.55 * lag + 0.012 * Math.sin(c.time * 2.3)), this.haloAt.z - size * 0.05 * sp); this.halo.rotation.set(0.05 * Math.sin(c.time * 1.9) - 0.10 * sp, 0, 0.06 * Math.sin(c.time * 1.4) + 0.12 * c.steer); this.fresh = false;
  }
}
