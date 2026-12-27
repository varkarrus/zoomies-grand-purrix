// The body of somebody who pretends to be a cat: the shoulders, hips and knees of a person in a shaggy white sweater, rolled-up jeans and high-tops.
// The same kind of field as `catField` in mesh.ts, on the joints of bipedbones.ts. Hands, hair and everything else that is thin is sewn on (costume.ts).
import type { V3 } from '../core/types.ts';
import { chainSkin, one, segSkin, tailProfile, vadd, vcross, vnorm, type Tuft } from './mesh.ts';
import { BONE, TAIL_BONES, type Anatomy, type BoneName } from './rig.ts';
import { Field, REGION } from './sdf.ts';

/** Where the sleeves of the sweater and the legs of the jeans end: middle, and the way the limb goes on from there. */
export const cuffs = (a: Anatomy, side: 1 | -1): { sleeve: { c: V3; d: V3 }; leg: { c: V3; d: V3 } } => {
  const J = a.joints, L = side > 0 ? 'L' : 'R', j = (n: string) => J[`${n}${L}` as BoneName], toward = (p: V3, q: V3, t: number): { c: V3; d: V3 } => ({ c: [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], d: vnorm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]) });
  return { sleeve: toward(j('lowerF'), j('footF'), 0.84), leg: toward(j('lowerB'), j('footB'), 0.60) };
};

export function bipedField(a: Anatomy): Field {
  const f = new Field(), J = a.joints, Y = a.trunkY, H = a.headK, hd = a.head;
  const spine = chainSkin([BONE.hips, BONE.spine1, BONE.spine2, BONE.chest], [J.spine1[2], J.spine2[2], J.chest[2]], 0.12, 1);
  f.ellipsoid([0, Y - 0.015, 0.185], [0.200, 0.172, 0.230], { skin: spine, k: 0.1 });
  f.ellipsoid([0, Y - 0.055, -0.085], [0.184, 0.160, 0.300], { skin: spine, k: 0.14 }); // one size fits nobody
  f.ellipsoid([0, Y - 0.014, -0.372], [0.196, 0.174, 0.192], { skin: spine, k: 0.12 });
  f.ellipsoid([0, Y - 0.095, -0.350], [0.182, 0.140, 0.166], { skin: spine, k: 0.12 }); // relaxed fit
  const nb = J.neck, top: V3 = [0, hd[1] - 0.06 * H, hd[2] - 0.10 * H];
  f.cone(vadd(nb, [0, -0.02, -0.03]), top, 0.128, 0.104, { k: 0.10, skin: segSkin(BONE.chest, BONE.neck, BONE.head, nb, J.head, 0.45) });

  for (const [s, side] of [['L', 1], ['R', -1]] as const) {
    const j = (n: string) => J[`${n}${s}` as BoneName], b = (n: string) => BONE[`${n}${s}` as BoneName], cuff = cuffs(a, side);
    const sh = j('upperF'), el = j('lowerF');
    f.ellipsoid(vadd(j('scap'), [side * 0.010, -0.020, 0.020]), [0.095, 0.100, 0.120], { k: 0.09, rot: [0.15, 0, side * 0.25], skin: one(b('scap')) });
    f.ellipsoid(vadd(sh, [side * -0.012, 0.010, -0.010]), [0.102, 0.122, 0.116], { k: 0.09, skin: segSkin(b('scap'), b('upperF'), b('lowerF'), sh, el) });
    f.region = REGION.leg;
    f.cone(vadd(sh, [0, -0.05, -0.01]), el, 0.098, 0.088, { k: 0.07, skin: segSkin(b('scap'), b('upperF'), b('lowerF'), sh, el) });
    f.cone(el, cuff.sleeve.c, 0.088, 0.082, { k: 0.05, skin: segSkin(b('upperF'), b('lowerF'), b('footF'), el, j('footF')) });

    const hip = j('upperB'), kn = j('lowerB'), an = j('footB'), bb = j('toesB'); f.region = REGION.trunk;
    f.ellipsoid([side * 0.112, Y - 0.080, -0.340], [0.116, 0.168, 0.152], { k: 0.08, rot: [-0.45, side * 0.10, 0], skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), vadd(hip, [0, 0.08, -0.03]), kn, 0.45), gain: 1.3 });
    f.region = REGION.leg;
    f.cone(vadd(hip, [side * 0.008, -0.06, 0.04]), kn, 0.122, 0.102, { k: 0.08, skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), hip, kn) });
    f.cone(kn, cuff.leg.c, 0.101, 0.090, { k: 0.06, skin: segSkin(b('upperB'), b('lowerB'), b('footB'), kn, an) });
    // high-tops: shaft, heel, instep, toe cap
    const heel = vadd(an, [0, -0.030, -0.045]), foot = segSkin(b('lowerB'), b('footB'), b('toesB'), an, bb);
    f.cone(vadd(cuff.leg.c, cuff.leg.d, 0.03), vadd(an, [0, 0.012, -0.004]), 0.064, 0.062, { k: 0.03, skin: segSkin(b('upperB'), b('lowerB'), b('footB'), kn, an) });
    f.cone(heel, vadd(bb, [0, 0.012, 0]), 0.057, 0.060, { k: 0.035, skin: foot });
    f.ellipsoid([bb[0], 0.066, bb[2] + 0.072], [0.076, 0.062, 0.104], { k: 0.04, skin: one(b('toesB')) });
    f.region = REGION.trunk;
  }

  // a tail from the costume shop
  const t0 = a.tailRoot, seg = a.tailLen / TAIL_BONES, tb = Array.from({ length: TAIL_BONES }, (_, i) => BONE[`tail${i}` as BoneName]), tail = chainSkin([BONE.hips, ...tb], tb.map((_, i) => t0[2] - i * seg), seg * 0.62, -1), R = tailProfile(a.look);
  f.region = REGION.tail; for (let i = 0; i < 6; i++) { const at = (t: number): V3 => [0, t0[1], t0[2] + 0.03 - (a.tailLen + 0.03) * t]; f.cone(at(i / 6), at((i + 1) / 6), R(i / 6), R((i + 1) / 6), { k: i === 0 ? 0.05 : 0.04, skin: tail }); }

  // the head: more forehead than a cat, less cheek, and the same two pads under the nose
  const h = (x: number, y: number, z: number): V3 => [hd[0] + x * H, hd[1] + y * H, hd[2] + z * H], hs = one(BONE.head); f.region = REGION.head;
  f.ellipsoid(h(0, 0.045, -0.010), [0.280 * H, 0.268 * H, 0.268 * H], { k: 0.07, skin: hs });
  for (const side of [1, -1]) f.ellipsoid(h(side * 0.128, -0.080, 0.058), [0.150 * H, 0.128 * H, 0.158 * H], { k: 0.10, rot: [0, 0, side * 0.2], skin: hs });
  f.ellipsoid(h(0, -0.098, 0.162), [0.126 * H, 0.076 * H, 0.106 * H], { k: 0.09, skin: hs });
  for (const side of [1, -1]) f.ellipsoid(h(side * 0.047, -0.112, 0.218), [0.066 * H, 0.046 * H, 0.056 * H], { k: 0.03, skin: hs });
  return f;
}

/** The sweater: a thick collar, frayed cuffs, and rows of locks all over, like shingles on a roof. The last row hangs over the belt. */
export function bipedTufts(a: Anatomy): Tuft[] {
  const Y = a.trunkY, J = a.joints, list: Tuft[] = [], flip = (v: V3): V3 => [-v[0], v[1], v[2]];
  const both = (t: Tuft): void => { list.push(t, { ...t, at: flip(t.at), dir: flip(t.dir), curl: t.curl && flip(t.curl) }); };
  /** Locks round a limb or a neck, pointing along `d` and a little outward. */
  const ring = (c: V3, d: V3, r: number, n: number, len: number, w: number, out: number, alone: boolean, lift = 0.10): void => {
    const e1 = vnorm(vcross(Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d)), e2 = vcross(d, e1);
    for (let i = 0; i < n; i++) {
      const u = ((i + (alone ? 0 : 0.5)) / n) * Math.PI * 2, o: V3 = vadd([e1[0] * Math.cos(u), e1[1] * Math.cos(u), e1[2] * Math.cos(u)], e2, Math.sin(u)), k = 1 + 0.18 * Math.sin(i * 2.4);
      const t: Tuft = { at: vadd(c, o, r), dir: vadd([d[0], d[1], d[2]], o, out), len: len * k, w, curl: [-o[0] * 0.3, -o[1] * 0.3, -o[2] * 0.3], lift };
      if (alone) list.push(t); else both(t);
    }
  };
  const down = vnorm([0, -0.66, -0.75]); // from the head back over the shoulders
  ring([0, Y + 0.070, 0.290], down, 0.17, 17, 0.140, 0.080, 0.50, true, 0.20); ring([0, Y + 0.115, 0.335], down, 0.15, 15, 0.130, 0.076, 0.85, true, 0.28);
  for (let j = 0; j < 6; j++) for (const w of j & 1 ? [0, 0.44, 0.88] : [0.22, 0.66, 1.08]) { // the chest, from under the collar down and back
    const e = 0.20 + j * 0.34, n: V3 = [Math.sin(w), -Math.cos(w) * Math.sin(e), Math.cos(w) * Math.cos(e)], t: Tuft = { at: [n[0] * 0.200, Y - 0.015 + n[1] * 0.172, 0.185 + n[2] * 0.230], dir: [n[0] * 0.25, -Math.cos(e) + n[1] * 0.12, -Math.sin(e) + n[2] * 0.12], len: 0.118 + 0.02 * ((j + (w > 0.5 ? 1 : 0)) & 1), w: 0.082, curl: [0, -n[1] * 0.2, -n[2] * 0.2], lift: 0.12 };
    if (w) both(t); else list.push(t);
  }
  // the trunk, row after row from the belt forward, so that each covers the roots of the one behind it
  const rows: [number, number, number, number][] = [[0.200, 0.210, 0.168, -0.015], [0.115, 0.204, 0.166, -0.026], [0.030, 0.196, 0.164, -0.042], [-0.055, 0.190, 0.165, -0.053], [-0.140, 0.192, 0.169, -0.054], [-0.215, 0.198, 0.176, -0.044], [-0.285, 0.200, 0.172, -0.030], [-0.350, 0.196, 0.166, -0.020]]; // z, half width, half height, how far below the axis
  rows.forEach(([z, rx, ry, dy], j) => {
    for (let i = 0; i < 7; i++) {
      const deg = i * 25 + (j & 1) * 12.5; if (deg > (j > 6 ? 78 : j > 5 ? 92 : 168)) continue;
      const u = deg / 180 * Math.PI, su = Math.sin(u), cu = Math.cos(u), t: Tuft = { at: [su * rx, Y + dy + cu * ry, z], dir: [cu * 0.42 * Math.min(1, su * 3) + 0.14 * su, -su * 0.62 - 0.20, -0.62], len: 0.128 * (1 + 0.22 * Math.sin(j * 1.7 + i * 2.9)), w: 0.082, curl: [0.10 * su, 0.10 * cu, -0.30], lift: 0.16, hang: true };
      if (deg) both(t); else list.push(t);
    }
  });
  for (let j = 0; j < 4; j++) for (const x of j & 1 ? [0.075, 0.150] : [0.030, 0.112]) both({ at: [x, Y - 0.205 + 1.6 * x * x, 0.080 - j * 0.070], dir: [x * 0.5, -0.30, -0.95], len: 0.125, w: 0.088, curl: [0, -0.10, -0.10], lift: 0.14 }); // the belly: only seen when she gets up
  // the sleeves, tier on tier
  const tiers = (p: V3, q: V3, r0: number, r1: number, at: number[], n: number, len: number): void => { const d = vnorm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); at.forEach((t, k) => { const c: V3 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; ring(c, d, r0 + (r1 - r0) * t, n - (k & 1), len * (1 + 0.12 * (k & 1)), 0.070, 0.30, false, 0.14); }); };
  const { sleeve } = cuffs(a, 1);
  tiers(J.upperFL, J.lowerFL, 0.100, 0.088, [0.15, 0.55, 0.92], 7, 0.110); tiers(J.lowerFL, sleeve.c, 0.088, 0.082, [0.40, 0.74], 7, 0.100); ring(vadd(sleeve.c, sleeve.d, 0.004), sleeve.d, 0.082, 8, 0.098, 0.062, 0.40, false);
  return list;
}
