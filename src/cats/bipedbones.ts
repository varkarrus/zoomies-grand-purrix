// The bones of somebody who is not a cat and goes on all fours all the same: people's joints under the names of a cat's (see rig.ts).
import type { V3 } from '../core/types.ts';
import type { Anatomy, BoneName } from './rig.ts';

/** Turns the measurements of a cat into those of a person on hands and feet: hips too high, arms too straight, the neck bent back as far as it will go. */
export function asPerson(a: Anatomy): Anatomy {
  const H = a.headK, Y = 0.765, J = { ...a.joints }, N = 8;
  a.trunkY = Y; a.width = 1; a.girth = 1; a.limb = 1; a.paw = 1; a.stanceF = 0.185; a.stanceB = 0.140;
  a.neckBase = [0, Y + 0.055, 0.300]; a.head = [0, Y + 0.345 + 0.17 * (H - 1), 0.520 + 0.12 * (H - 1)]; a.jaw = [0, a.head[1] - 0.115 * H, a.head[2] + 0.07 * H];
  a.tailRoot = [0, Y + 0.075, -0.560]; a.tailLen = 1.06 * a.look.tail;
  J.body = [0, Y, -0.06]; J.hips = [0, Y + 0.030, -0.360]; J.spine1 = [0, Y + 0.050, -0.190]; J.spine2 = [0, Y + 0.030, 0.010]; J.chest = [0, Y + 0.000, 0.180];
  J.neck = a.neckBase; J.head = [0, a.head[1] - 0.09 * H, a.head[2] - 0.13 * H]; J.jaw = a.jaw;
  J.earL = [0.185 * H, a.head[1] + 0.195 * H, a.head[2] - 0.04 * H]; J.earR = [-J.earL[0], J.earL[1], J.earL[2]];
  for (let i = 0; i < N; i++) J[`tail${i}` as BoneName] = [0, a.tailRoot[1], a.tailRoot[2] - (a.tailLen * i) / N];
  const put = (n: string, p: V3): void => { J[`${n}L` as BoneName] = p; J[`${n}R` as BoneName] = [-p[0], p[1], p[2]]; };
  put('scap', [0.110, Y + 0.070, 0.215]);
  put('upperF', [0.172, Y - 0.055, 0.265]); put('lowerF', [0.222, 0.400, 0.190]); put('footF', [0.187, 0.086, 0.280]); put('toesF', [0.185, 0.034, 0.362]);
  put('upperB', [0.112, Y - 0.010, -0.360]); put('lowerB', [0.172, 0.450, -0.100]); put('footB', [0.142, 0.168, -0.462]); put('toesB', [0.140, 0.052, -0.340]);
  a.joints = J; return a;
}
