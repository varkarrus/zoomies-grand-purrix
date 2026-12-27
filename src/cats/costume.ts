// Everything thin on Meowna: blue hair with a pony tail, eyebrows with opinions, hands, soles that leave paw prints, turn-ups, the pin that holds the tail, and a care label.
import * as THREE from 'three';
import type { V3 } from '../core/types.ts';
import { ANGRY, HAPPY, SLEEPY, TAU, WIDE_EYED, clamp, clamp01, type Actor } from './actor.ts';
import type { Puppet } from './angel.ts';
import { cuffs } from './biped.ts';
import type { Sewing, Skin } from './kit.ts';
import { vadd, vcross, vmix, vnorm, vsub } from './mesh.ts';
import { BONE, type BoneName } from './rig.ts';
import { Field } from './sdf.ts';

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const pick = (v: readonly number[], t: number): number => { const x = clamp01(t) * (v.length - 1), i = Math.min(v.length - 2, Math.floor(x)); return mix(v[i], v[i + 1], x - i); };
const smoothPath = (pts: V3[], n: number): V3[] => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n).toArray() as V3); };
const RAD = Math.PI / 180;

/** Where the hair begins: `t` = degrees from the parting toward the ear, result = degrees up from straight ahead. */
const HAIRLINE = [66, 62, 55, 44, 28, 8, -14, -34, -46, -50];
const hairline = (t: number): number => pick(HAIRLINE, t / 90);

export function costume(s: Sewing, c1: THREE.ColorRepresentation, c2: THREE.ColorRepresentation): void {
  const own = (sew: (s: Sewing) => void): void => { const from = s.idx.length; sew(s); s.limbs.push([from, s.idx.length]); };
  hair(s, c1, c2); own(hands); own(shoes); extras(s); own(turnUps);
}

// --------------------------------------------------------------------------------------------- hair

function hair(s: Sewing, c1: THREE.ColorRepresentation, c2: THREE.ColorRepresentation): void {
  const H = s.a.headK, on: Skin = [BONE.head, 1], c0 = s.h(0, 0.03, -0.02), m = (v: V3, side: number): V3 => [v[0] * side, v[1], v[2]];
  /** Seen from the middle of the head: `t` degrees out from the parting, `f` degrees up from the face and over to the nape. */
  const way = (t: number, f: number): V3 => [Math.sin(t * RAD), Math.cos(t * RAD) * Math.sin(f * RAD), Math.cos(t * RAD) * Math.cos(f * RAD)];
  s.fitTo('head'); const at = (t: number, f: number, off: number): V3 => s.exit(c0, way(t, f), off * H);
  const full = (t: number): number => 0.022 + 0.030 * Math.sin(clamp01(t / 80) * Math.PI) + 0.012 * clamp01(t / 12); // flat at the parting, and it stands off the temples

  // what is combed back into the tail: everything behind the ears. The strands run toward the tie
  const tie = s.h(0.030, -0.150, -0.262);
  s.paint(c1, 'hair', on).sheet(s.n(30), s.n(16), (u, v) => { const t = (u * 2 - 1) * 90, f = 80 + 146 * v, edge = v > 0.985 ? -0.02 : 0; return at(Math.abs(t), f, full(Math.abs(t)) + edge - 0.006 * (v < 0.02 ? 1 : 0)).map((x, i) => (i === 0 && t < 0 ? -x : x)) as V3; },
    { kit: (u, v) => { const t = (u * 2 - 1) * 90, p = at(Math.abs(t), 80 + 146 * v, 0); if (t < 0) p[0] *= -1; const a = Math.atan2(p[0] - tie[0], Math.hypot(p[1] - tie[1], 0.12)), d = Math.hypot(...vsub(p, tie)) / (0.62 * H); return [1 - d, 20 + a * 6.5, 0.9]; } });

  for (const side of [1, -1] as const) {
    // the front half, from the parting down beside the face
    s.paint(c1, 'hair', on).sheet(s.n(16), s.n(9), (u, v) => { const t = u * 90, f0 = hairline(t), f = f0 + (92 - f0) * v; return m(at(t, f, (v < 0.02 ? -0.012 : full(t) + 0.012)), side); }, { flip: side < 0, kit: (u, v) => [u * 0.94, 1 + v * 6 + (side < 0 ? 40 : 0), 1] });
    // and three locks a side that frame it and swing about the jaw
    const low = [[0.292, -0.090, 0.085], [0.284, -0.210, 0.090], [0.238, -0.318, 0.125]].map(([x, y, z]) => m(s.h(x, y, z), side)) as V3[], loose = s.chain(side > 0 ? 'lockL' : 'lockR', BONE.head, low, 0.42), split = 0.66;
    const LOCKS: [number, number, V3[], number, number][] = [ // degrees behind the hairline, how far off the skin, the free end, half its width, thickness
      [15, 0.044, [[0.316, -0.105, 0.020], [0.306, -0.225, 0.004], [0.284, -0.328, -0.006], [0.240, -0.404, 0.040]], 0.088, 0.034],
      [38, 0.036, [[0.308, -0.110, -0.075], [0.290, -0.228, -0.092], [0.262, -0.332, -0.104], [0.220, -0.396, -0.076]], 0.082, 0.032],
      [2, 0.050, [[0.300, -0.060, 0.100], [0.296, -0.165, 0.102], [0.272, -0.268, 0.114], [0.222, -0.346, 0.160]], 0.066, 0.030],
    ];
    LOCKS.forEach(([df, off, end, w, th], i) => {
      const pts: V3[] = [2, 14, 28, 42, 55].map((t) => m(at(t, Math.min(92, hairline(t) + df * (0.55 + 0.45 * Math.min(1, t / 30))), off + 0.008 * Math.sin(t * 0.06)), side)); pts.push(...end.map((q) => m(s.h(q[0], q[1], q[2]), side)));
      const n = s.n(18), path = smoothPath(pts, n), out = m([0.25, 0.1, 1], side);
      s.paint(c1, 'hair', on).sweep(path, (t) => vnorm(vmix(vnorm(vcross(vsub(path[Math.min(n, Math.round(t * n) + 1)], path[Math.max(0, Math.round(t * n) - 1)]), vsub(path[Math.round(t * n)], c0))), out, 0.0)), (t) => { const r = pick([0.30, 0.62, 0.86, 1, 1, 0.96, 0.80, 0.52, 0.06], t); return [w * r * H, th * Math.sqrt(r) * H * (t > 0.95 ? 0.5 : 1)]; }, s.n(10),
        { kit: (t, u) => [t, 60 + i * 10 + side * 5 + 1.5 + 1.5 * Math.cos(u * TAU), 1], skin: (t) => (t < split ? on : loose((t - split) / (1 - split))) });
    });
  }

  // the pony tail lies down her back
  const N = [tie, [0.045, 0.030, -0.105], [0.058, 0.040, -0.225], [0.064, 0.030, -0.345], [0.060, 0.010, -0.455], [0.050, -0.012, -0.555]].map((q, i) => (i ? vadd(tie, q as V3, H) : q)) as V3[], bones = s.chain('pony', BONE.head, N, 0.55, true);
  s.paint(c2, 'hair', on).lathe({ o: tie, x: [1, 0, 0], y: [0, 0.96, 0.28], z: vnorm([0.1, 0.24, -0.96]) }, [[0.030 * H, -0.030 * H], [0.052 * H, -0.022 * H], [0.058 * H, 0], [0.052 * H, 0.024 * H], [0.030 * H, 0.032 * H]], s.n(12), (u, v) => [0.8, 100 + v * 4 + u * 2, 0]);
  const strand = (dx: number, dy: number, w: number, th: number, end: number, k: number): void => {
    const n = s.n(20), path = smoothPath(N, n).map((p, j) => { const t = j / n; return vadd(p, [dx * Math.sin(t * Math.PI * 0.8), dy * Math.sin(t * Math.PI * 0.8), 0.015 * t], H); });
    const cut = path.map((_, j) => { const t = (j / n) * end * n, i0 = Math.min(n - 1, Math.floor(t)); return vmix(path[i0], path[i0 + 1], t - i0); });
    s.paint(c1, 'hair', on).sweep(cut, [1, 0, 0], (t) => { const r = pick([0.46, 0.80, 1, 1.02, 0.96, 0.82, 0.60, 0.32, 0.03], t); return [w * r * H, th * r * H]; }, s.n(12), { kit: (t, u) => [t * 0.9, k + 2.5 + 2.5 * Math.cos(u * TAU), 0.9], skin: (t) => bones(t * end) });
  };
  strand(0.030, -0.006, 0.060, 0.048, 0.90, 120); strand(-0.034, -0.006, 0.058, 0.046, 0.84, 130); strand(0, 0.018, 0.066, 0.050, 1, 140);

  // eyebrows: two dabs of a brush, each on a bone of its own
  for (const side of [1, -1] as const) {
    const pts = ([[0.060, 0.108], [0.102, 0.133], [0.150, 0.139], [0.206, 0.108]] as const).map(([x, y]) => s.exit(s.h(0, y, -0.02), vnorm([x * side * 1.02, 0, 0.245]), 0.010 * H)), b = 37 + s.extra.length;
    s.extra.push({ name: side > 0 ? 'browL' : 'browR', parent: BONE.head, rest: vmix(pts[1], pts[2], 0.5) });
    const path = smoothPath(pts, s.n(9)); s.paint('#2b4058', 'cloth', [b, 1]).sweep(path, [0, 1, 0.15], (t) => [pick([0.0035, 0.0110, 0.0135, 0.0125, 0.0085, 0.0020], t) * H, pick([0.0040, 0.0075, 0.0075, 0.0070, 0.0060, 0.0030], t) * H], 6);
  }
  s.puppet = (list, size) => new Brows(list, size * H); s.fitTo(null);
}

/** One of them is always a little higher than the other. */
class Brows implements Puppet {
  private brows: { b: THREE.Bone; at: THREE.Vector3; side: number }[]; private k: number; private x = [0, 0];
  constructor(bones: THREE.Bone[], k: number) { this.k = k; this.brows = [['browL', 1], ['browR', -1]].map(([n, side]) => { const b = bones.find((o) => o.name === n)!; return { b, at: b.position.clone(), side: side as number }; }); }
  move(dt: number, c: Actor): void {
    const f = c.face, up = 0.040 * f[WIDE_EYED] + 0.010 * f[HAPPY] - 0.012 * f[ANGRY] - 0.004 * f[SLEEPY], smug = clamp01(1 - f[WIDE_EYED] - Math.max(0, f[ANGRY])) * (0.030 + 0.014 * clamp01(c.drifty(0.9, 5) * 2 - 0.6));
    this.brows.forEach((w, i) => { const to = up + (w.side > 0 ? smug : -0.004); this.x[i] += (to - this.x[i]) * (dt > 0 ? 1 - Math.exp(-11 * dt) : 1); w.b.position.set(w.at.x, w.at.y + this.x[i] * this.k, w.at.z - 0.35 * Math.max(0, this.x[i]) * this.k); w.b.rotation.set(0, 0, w.side * (-0.55 * Math.max(0, f[ANGRY]) + (w.side > 0 ? 2.2 * this.x[i] : 0.06))); });
  }
}

// ------------------------------------------------------------------------------------- hands and shoes

function hands(s: Sewing): void {
  const J = s.a.joints, skin = '#bcd8ea', nail = '#2f6da6';
  for (const [L, side] of [['L', 1], ['R', -1]] as const) {
    const j = (n: string) => J[`${n}${L}` as BoneName], b = (n: string) => BONE[`${n}${L}` as BoneName], wr = j('footF'), ball = j('toesF'), el = j('lowerF'), arm = b('lowerF'), palm = b('footF'), fing = b('toesF');
    const up = vnorm(vsub(el, wr)), path: V3[] = [vadd(wr, up, 0.085), vadd(wr, up, 0.030), vadd(wr, [0, -0.012, 0.008]), [mix(wr[0], ball[0], 0.5), 0.046, mix(wr[2], ball[2], 0.5)], [ball[0], 0.034, ball[2] + 0.004], [ball[0], 0.024, ball[2] + 0.034]];
    const wide = [0.038, 0.038, 0.053, 0.068, 0.073, 0.061], thick = [0.035, 0.034, 0.034, 0.030, 0.026, 0.017], of: Skin[] = [[arm, 1], [arm, 0.8, palm, 0.2], [arm, 0.35, palm, 0.65], [palm, 1], [palm, 0.45, fing, 0.55], [fing, 1]];
    s.paint(skin, 'skin', [palm, 1]).sweep(path, [1, 0, 0], (t) => [wide[Math.round(t * 5)], thick[Math.round(t * 5)]], s.n(12), { skin: (t) => of[Math.round(t * 5)] });
    ([[-0.0535, 0.140, 0.0205], [-0.0185, 0.156, 0.0212], [0.0170, 0.146, 0.0206], [0.0505, 0.116, 0.0184]] as const).forEach(([x, len, r]) => { // index finger to the inside
      const a = x * 6.6, d: V3 = [Math.sin(a) * side, 0, Math.cos(a)], o: V3 = [ball[0] + x * side, 0.031, ball[2] + 0.016 - Math.abs(x) * 0.25], P = [vadd(o, d, -0.012), vadd(vadd(o, d, len * 0.42), [0, 0.008, 0]), vadd(vadd(o, d, len * 0.78), [0, -0.006, 0]), vadd(vadd(o, d, len), [0, -0.0125, 0])];
      s.paint(skin, 'skin', [fing, 1]).sweep(smoothPath(P, s.n(6)), [Math.cos(a), 0, -Math.sin(a) * side], (t) => { const e = Math.sqrt(Math.max(0.05, 1 - Math.max(0, (t - 0.80) / 0.21) ** 2)); return [r * mix(1, 0.86, t) * e, r * mix(0.98, 0.76, t) * e]; }, s.n(8));
      s.paint(nail, 'skin', [fing, 1]).ball(vadd(vadd(o, d, len * 0.90), [0, -0.0025, 0]), [r * 0.62, 0.0052, r * 0.95], s.n(8), () => [0, 0, 1]);
    });
    const t0: V3 = [ball[0] - 0.048 * side, 0.044, ball[2] - 0.050], td = vnorm([-0.74 * side, -0.20, 0.64]); // thumb
    s.paint(skin, 'skin', [palm, 1]).sweep([vadd(t0, td, -0.012), vadd(t0, td, 0.036), vadd(t0, td, 0.076), vadd(t0, td, 0.106)], [0.65, 0, 0.75 * side], (t) => { const e = t > 0.99 ? 0.42 : 1; return [mix(0.0250, 0.0200, t) * e, mix(0.023, 0.017, t) * e]; }, s.n(8));
  }
}

function shoes(s: Sewing): void {
  const J = s.a.joints;
  for (const L of ['L', 'R'] as const) {
    const an = J[`footB${L}` as BoneName], bb = J[`toesB${L}` as BoneName], kn = J[`lowerB${L}` as BoneName], foot = BONE[`footB${L}` as BoneName], toes = BONE[`toesB${L}` as BoneName], heel = vadd(an, [0, -0.030, -0.045]), d = vnorm(vsub(vadd(bb, [0, 0.012, 0]), heel)), down: V3 = [0, -d[2], d[1]];
    // the sole: [how far along, half the width], round at both ends
    const back = ([[-0.061, 0.004], [-0.053, 0.032], [-0.034, 0.047], [-0.006, 0.054], [0.050, 0.055], [0.115, 0.056]] as const).map(([z, w], i) => ({ p: vadd(vadd(heel, down, [0.034, 0.042, 0.050, 0.055, 0.056, 0.050][i]), d, z), w })), front = ([[-0.004, 0.064, 0.013], [0.060, 0.074, 0.012], [0.106, 0.068, 0.014], [0.139, 0.052, 0.020], [0.158, 0.033, 0.026], [0.169, 0.003, 0.031]] as const).map(([z, w, y]) => ({ p: [bb[0], y, bb[2] + z] as V3, w })), P = [...back, ...front];
    const n = (P.length - 1) * (s.n(14) > 9 ? 2 : 1), path = smoothPath(P.map((q) => q.p), n), wide = P.map((q) => q.w), blend = (t: number): Skin => { const w = clamp((t * (P.length - 1) - 4.6) / 2, 0, 1); return [foot, 1 - w, toes, w]; };
    s.paint('#f6f1e6', 'sole', [foot, 1]).sweep(path, [1, 0, 0], (t) => [pick(wide, t), 0.0165 * Math.sqrt(Math.min(1, pick(wide, t) / 0.034))], s.n(14), { kit: (t, u) => [Math.cos(u * TAU), t, Math.sin(u * TAU)], skin: blend });
    // laces: bars over the tongue, and a bow nobody taught a cat to tie. The leg of the suit is in the way of every ray, so this goes by the shoe alone
    const only = new Field(), shin = vnorm(vsub(kn, an)), dot = d[0] * shin[0] + d[1] * shin[1] + d[2] * shin[2], before = vnorm(vadd(d, shin, -dot)), above = vnorm(vadd(shin, d, -dot));
    only.cone(vadd(an, shin, 0.22), vadd(an, [0, 0.012, -0.004]), 0.064, 0.062, { k: 0.03 }).cone(heel, vadd(bb, [0, 0.012, 0]), 0.057, 0.060, { k: 0.035 }).ellipsoid([bb[0], 0.066, bb[2] + 0.072], [0.076, 0.062, 0.104], { k: 0.04 });
    const leave = (c: V3, out: V3, off: number): V3 => { let t = 0.02; for (let k = 0; k < 40; k++) { const p = vadd(c, out, t), e = only.eval(p[0], p[1], p[2]) - off; if (e > -0.0006) break; t += Math.max(0.002, -e * 0.9); } return vadd(c, out, t); };
    const bar = (c: V3, out: V3, k: number): void => s.paint('#fffdf6', 'cloth', [foot, 1]).sweep([-1, -0.5, 0, 0.5, 1].map((x) => leave(c, vnorm(vadd(out, [1, 0, 0], x * 0.62)), 0.003)), out, () => [0.0052 * k, 0.0085 * k], 5);
    bar(vadd(an, shin, 0.150), before, 1); bar(vadd(an, shin, 0.118), before, 1); bar(vadd(an, shin, 0.086), before, 1); bar(vadd(heel, d, 0.136), above, 1); bar(vadd(heel, d, 0.160), above, 1);
    const k0 = leave(vadd(an, shin, 0.098), before, 0.010), q = (x: number, y: number, z: number): V3 => vadd(vadd(vadd(k0, [1, 0, 0], x), shin, y), before, z), white = (pts: V3[], r: number): void => s.paint('#fffdf6', 'cloth', [foot, 1]).sweep(smoothPath(pts, s.n(10)), before, () => [r, r * 0.8], 5);
    for (const w of [1, -1]) { white([k0, q(w * 0.028, 0.022, 0.012), q(w * 0.056, 0.012, 0.010), q(w * 0.050, -0.012, 0.008), q(w * 0.014, -0.004, 0.002)], 0.0062); white([k0, q(w * 0.018, -0.018, 0.016), q(w * 0.040, -0.036, 0.022)], 0.0050); }
  }
}

// --------------------------------------------------------------------- what gives her away from behind

function extras(s: Sewing): void {
  const { trunkY: Y, tailRoot: T } = s.a, hips: Skin = [BONE.hips, 1];
  // the safety pin that holds the tail: straight through the plush, right behind the root
  const pin: Skin = [BONE.tail0, 1], P = (x: number, y: number, z = 0): V3 => [x, T[1] + 0.046 + z, T[2] - 0.030 + y];
  s.paint('#d9e0ea', 'metal', pin).sweep([P(-0.074, 0.000), P(-0.064, 0.013), P(-0.02, 0.018, 0.006), P(0.040, 0.016, 0.004), P(0.066, 0.012), P(0.066, -0.012), P(0.040, -0.016, 0.004), P(0, -0.018, 0.006), P(-0.064, -0.013), P(-0.074, 0.000)], [0, 1, 0], () => [0.0060, 0.0060], s.n(7));
  s.paint('#f2b632', 'metal', pin).ball(P(0.076, 0, 0), [0.019, 0.018, 0.025], s.n(9));
  // the care label hangs out from under the sweater, far too large to be overlooked
  const hang = [0, 0.045, 0.095, 0.150].map((d) => s.exit([-0.116, Y - 0.04, -0.350 - d * 0.55], vnorm([-0.10, 1, -0.35 - d * 6.5]), 0.013)), bones = s.chain('label', BONE.hips, hang.slice(0, 3), 0.4, true), path = smoothPath(hang, s.n(6)), tilt = vnorm(vcross(vsub(hang[3], hang[0]), s.normalAt(hang[1])));
  s.paint('#fdfcf6', 'care', hips).sweep(path, vnorm([Math.abs(tilt[0]), -tilt[1] * Math.sign(tilt[0] || 1) * -1, 0]), () => [0.076, 0.0040], s.n(12), { kit: (t, u) => [2.5 - 2.5 * Math.cos(u * TAU), t, -Math.sin(u * TAU)], skin: (t) => bones(clamp01(t * 1.15 - 0.15)) });
}

function turnUps(s: Sewing): void {
  for (const [L, side] of [['L', 1], ['R', -1]] as const) {
    const { leg } = cuffs(s.a, side), z = leg.d, x = vnorm(vcross([0, 1, 0], z)), y = vcross(z, x), F = { o: leg.c, x, y, z };
    s.paint('#a9bdd8', 'cloth', [BONE[`lowerB${L}` as BoneName], 1]).lathe(F, [[0.078, 0.020], [0.100, 0.022], [0.107, 0.012], [0.109, -0.018], [0.107, -0.046], [0.100, -0.058], [0.084, -0.056]], s.n(18));
    s.paint('#e58a2b', 'cloth', [BONE[`lowerB${L}` as BoneName], 1]).lathe(F, [[0.1085, 0.003], [0.1110, 0.000], [0.1112, -0.004], [0.1088, -0.007]], s.n(18));
  }
}
