// Whose castle it is. For two laps one sees two towers and a piece of battlement behind the wall. They are her ears and her crown.
//
// She wakes when the leader starts the last lap, looks over the wall, and lends everybody her tail for the way home. She is friendly; she only wants the red one.
import type { Motion, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import { rampart, tower } from './cloud_castle.ts';
import { C, flat, shine } from './cloud_look.ts';
import { cumulus, type Puff } from './cloud_puffs.ts';
import * as P from './cloud_plan.ts';

const G = P.GIANT, RISE = 36;
/** The middle of her head once she is awake. */
export const HEAD: V3 = [G.x, G.y + 35, G.z];
/** 0 = asleep, 1 = awake and looking over the wall. */
export const awake = (finalT: number): number => F.ease(P.WAKE.up, P.WAKE.up + 3.4, finalT);
/** How the red aeroplane circles her head on the last lap, t = seconds since it got there. */
export const buzz = (t: number, out: { x: number; y: number; z: number }): number => { const a = t * 0.95 + 0.4; out.x = HEAD[0] + Math.sin(a) * 44; out.y = HEAD[1] + 14 + 5 * Math.sin(t * 0.7); out.z = HEAD[2] + Math.cos(a) * 36; return a; };

export const FACE: Puff[] = [[0, 0, 0, 22], [-13, -5, 3, 15], [13, -5, 3, 15], [-7, 11, 0, 13], [7, 11, 0, 13], [-19, -10, 1, 8.4], [19, -10, 1, 8.4], [-24, -5, -2, 5.4], [24, -5, -2, 5.4], [0, -13, 5, 14], [-4.6, -7.4, 18.4, 5.6], [4.6, -7.4, 18.4, 5.6], [0, -12.4, 17, 4.4], [-10, -24, -2, 13], [10, -24, -2, 13], [0, -30, -4, 17]];

function face(k: TrackKit): void {
  k.add(cumulus(FACE, { fine: 0.2, soft: 1.6 }), { mat: 'cloud', solid: false });
  for (const q of [-1, 1]) {
    k.group({ at: [q * 9.4, 3.6, 19.6], rot: [-4, q * 21, 0] }, () => {
      k.ball(5.9, flat('#3a2c6b', [0, 0, 0], { scale: [1, 1.04, 0.42], solid: false, seg: 22 })); k.ball(5.3, shine('#ffd63a', [0, 0, 0.55], { scale: [1, 1.04, 0.44], solid: false, seg: 22 })); k.ball(3.3, flat('#2b2148', [q * -1.1, -0.2, 1.5], { scale: [0.8, 1.12, 0.42], solid: false, seg: 16 }));
      k.ball(1.25, flat(C.white, [q * -1.1 - 1, 1.7, 2.75], { solid: false, seg: 10 })); k.ball(0.62, flat(C.white, [q * -1.1 + 1, -1.8, 2.72], { solid: false, seg: 8 })); k.ball(2.5, flat('#ff9fbe', [q * 3.6, -6.2, 0.2], { scale: [1.2, 0.72, 0.3], solid: false, seg: 12 }));
      for (const [x, r] of [[-2.8, 24], [0, 0], [2.8, -24]]) k.box(0.55, 2.7, 0.55, flat('#3a2c6b', [x, 5.3 - Math.abs(x) * 0.2, 1.2], { rot: [20, 0, r], solid: false }));
    });
    for (const [y, z] of [[-6, 6], [-8.6, -4]]) k.tube([[q * 9, y, 21.6], [q * 17, y + z * 0.2, 21], [q * 27, y + z * 0.55 + 1, 16]], (u) => 0.34 * (1 - u * 0.7), flat('#8f9bd8', [0, 0, 0], { solid: false, sides: 5 }));
    k.tube([[0, -5.6, 24], [q * 1.5, -8.5, 24.3], [q * 4.4, -9.4, 23.9], [q * 7.4, -8, 22.6]], 0.42, flat('#5a3f86', [0, 0, 0], { solid: false, sides: 6 }));
    tower(k, [q * 13.5, 15, -2], 5.6, 13.5, { hat: C.pink, windows: 1, hatH: 15, face: q * 10 });
  }
  k.extrude([[-2.1, 1.2], [2.1, 1.2], [0.5, -1], [-0.5, -1]], 1.2, flat('#ff7eb0', [0, -4, 23.3], { solid: false })); rampart(k, [-9, 2], [9, 2], 19, 4.6, 5);
}

export function giant(k: TrackKit): void {
  const up: V3 = [...HEAD], hold: Motion = (t, p, q, c) => { const w = awake(c.finalT); p.set(up[0], up[1] - RISE * (1 - w) + 0.5 * Math.sin(t * 0.8) * (0.2 + 0.8 * w), up[2]); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, w * 0.42 * Math.sin(t * 0.31)); };
  k.mover('giant', { motion: hold, solid: false, build: () => face(k) });
  // two paws on the wall; one of them has a hobby
  for (const q of [-1, 1]) k.mover(`giant paw ${q}`, { solid: false, motion: (t, p, r, c) => {
    const w = F.ease(P.WAKE.up + 1.2 + (q > 0 ? 0.5 : 0), P.WAKE.up + 3 + (q > 0 ? 0.5 : 0), c.finalT), swat = q > 0 && c.finalT > P.WAKE.tail + 4 ? Math.max(0, Math.sin(t * 0.95 * 1 + 0.9)) ** 6 : 0; p.set(G.x + q * 21, G.y + 13.4 - 30 * (1 - w) + 20 * swat, G.z + 36 - 14 * swat); r.setFromAxisAngle({ x: 1, y: 0, z: 0 } as never, -0.9 * swat);
  }, build: () => { k.add(cumulus([[0, 0, 0, 5.4], [-3.4, -0.8, 3, 3.4], [0, -0.8, 4.2, 3.5], [3.4, -0.8, 3, 3.4], [0, -3, -6, 5.6], [0, -9, -10, 6.4], [0, -17, -12, 7]], { fine: 0.24 }), { mat: 'cloud', solid: false }); } });
}
