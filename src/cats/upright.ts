// The body of a cat that stands on two legs and wears clothes: the bones of bipedbones.ts, slim limbs, paws for hands and feet, and the head of any other cat.
// Made on all fours like everybody (that is how fields, coats and clothes are made); staracts.ts gets it up. Clothes for it: starkit.ts.
import type { CatLook, V3 } from '../core/types.ts';
import { chainSkin, headField, one, segSkin, tailProfile, vadd } from './mesh.ts';
import { BONE, TAIL_BONES, type Anatomy, type BoneName } from './rig.ts';
import { Field, REGION } from './sdf.ts';

export const isUpright = (l: CatLook): boolean => l.quirks?.includes('upright') ?? false;

export function uprightField(a: Anatomy): Field {
  const f = new Field(), J = a.joints, Y = a.trunkY, H = a.headK, hd = a.head, C = a.look.chonk, g = 0.5 + 0.5 * C, limb = 0.7 + 0.3 * C;
  const spine = chainSkin([BONE.hips, BONE.spine1, BONE.spine2, BONE.chest], [J.spine1[2], J.spine2[2], J.chest[2]], 0.12, 1);
  f.ellipsoid([0, Y - 0.010, 0.170], [0.168 * C, 0.134 * g, 0.215], { skin: spine, k: 0.1 });
  f.ellipsoid([0, Y - 0.012 - 0.10 * Math.max(0, C - 1), -0.090], [0.132 * C * C, 0.112 * C, 0.260], { skin: spine, k: 0.12 });
  f.ellipsoid([0, Y - 0.006, -0.350], [0.170 * C, 0.142 * g, 0.170], { skin: spine, k: 0.12 });
  f.cone(vadd(J.neck, [0, -0.01, -0.05]), [0, hd[1] - 0.06 * H, hd[2] - 0.10 * H], 0.092 * limb, 0.096 * limb, { k: 0.08, skin: segSkin(BONE.chest, BONE.neck, BONE.head, J.neck, J.head, 0.45) });

  for (const [s, side] of [['L', 1], ['R', -1]] as const) {
    const j = (n: string) => J[`${n}${s}` as BoneName], b = (n: string) => BONE[`${n}${s}` as BoneName], sh = j('upperF'), el = j('lowerF'), wr = j('footF'), ball = j('toesF');
    f.ellipsoid(vadd(sh, [side * -0.020, 0.020, -0.004]), [0.082 * limb, 0.092 * limb, 0.088 * limb], { k: 0.09, skin: segSkin(b('scap'), b('upperF'), b('lowerF'), sh, el) });
    f.region = REGION.leg;
    f.cone(vadd(sh, [0, -0.02, 0]), el, 0.066 * limb, 0.056 * limb, { k: 0.06, skin: segSkin(b('scap'), b('upperF'), b('lowerF'), sh, el) });
    f.cone(el, wr, 0.056 * limb, 0.050 * limb, { k: 0.04, skin: segSkin(b('upperF'), b('lowerF'), b('footF'), el, wr) });
    f.ellipsoid([ball[0], 0.058, ball[2] - 0.010], [0.076, 0.056, 0.098], { k: 0.04, skin: segSkin(b('lowerF'), b('footF'), b('toesF'), wr, ball) });

    const hip = j('upperB'), kn = j('lowerB'), an = j('footB'), bb = j('toesB'); f.region = REGION.trunk;
    f.ellipsoid([side * 0.098 * C, Y - 0.060, -0.350], [0.104 * limb, 0.140, 0.130], { k: 0.08, skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), vadd(hip, [0, 0.08, -0.03]), kn, 0.45), gain: 1.3 });
    f.region = REGION.leg;
    f.cone(vadd(hip, [0, -0.06, 0.04]), kn, 0.098 * limb, 0.074 * limb, { k: 0.07, skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), hip, kn) });
    f.cone(kn, an, 0.074 * limb, 0.052 * limb, { k: 0.05, skin: segSkin(b('upperB'), b('lowerB'), b('footB'), kn, an) });
    const foot = segSkin(b('lowerB'), b('footB'), b('toesB'), an, bb);
    f.cone(vadd(an, [0, -0.045, -0.025]), vadd(bb, [0, 0.008, 0]), 0.054, 0.056, { k: 0.04, skin: foot });
    f.ellipsoid([bb[0], 0.062, bb[2] + 0.052], [0.082, 0.060, 0.118], { k: 0.04, skin: one(b('toesB')) });
    f.region = REGION.trunk;
  }

  const t0 = a.tailRoot, seg = a.tailLen / TAIL_BONES, tb = Array.from({ length: TAIL_BONES }, (_, i) => BONE[`tail${i}` as BoneName]), tail = chainSkin([BONE.hips, ...tb], tb.map((_, i) => t0[2] - i * seg), seg * 0.62, -1), R = tailProfile(a.look), slim = 0.82;
  f.region = REGION.tail; for (let i = 0; i < 6; i++) { const at = (t: number): V3 => [0, t0[1], t0[2] + 0.05 - (a.tailLen + 0.05) * t]; f.cone(at(i / 6), at((i + 1) / 6), R(i / 6) * slim, R((i + 1) / 6) * slim, { k: i === 0 ? 0.07 : 0.05, skin: tail }); }
  headField(f, a); return f;
}
