// She has gone back to sleep, with her head on the wall of her castle. Everything that rises on this side of the clouds rises because she breathes out.
//
// On the last lap she turns over, takes her tail with her, and from then on it is one great snore.
import { Quaternion, Vector3 } from 'three';
import type { Motion, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import { rotQuat } from '../kit.ts';
import { rampart, tower } from './cloud_castle.ts';
import { C, flat, lamp, shine } from './cloud_look.ts';
import { FACE } from './cloud_giant.ts';
import { cumulus, type Puff } from './cloud_puffs.ts';
import * as B from './cloud_back_plan.ts';

/** What she says in her sleep. */
const Z: [number, number][] = [[-1, 1.2], [1, 1.2], [1, 0.75], [-0.3, -0.7], [1, -0.7], [1, -1.2], [-1, -1.2], [-1, -0.75], [0.3, 0.7], [-1, 0.7]];
const turn = new Quaternion(), off = new Vector3();
/** 0 = on her chin, 1 = on her back. */
const over = (finalT: number): number => F.ease(B.ROLL.from, B.ROLL.to, finalT);
/** Where her head is and how she holds it: up and back while she breathes in, down again with the snore. */
const head: Motion = (t, p, q, c) => {
  const u = over(c.finalT), b = B.breath(t) * (1 + 0.6 * u); p.set(B.HEAD[0], B.HEAD[1] - 1.6 * b + 13 * Math.sin(Math.PI * u) + 5 * u, B.HEAD[2] - 3 * u); rotQuat([3 + 5 * b * (1 - u), 24 - 10 * u, 9 + 156 * u], q);
};
/** Something that belongs to her face, `at` measured from the middle of it. */
const held = (at: V3): Motion => (t, p, q, c) => { head(t, p, turn, c); off.set(...at).applyQuaternion(turn); p.x += off.x; p.y += off.y; p.z += off.z; q.copy(turn); };

function face(k: TrackKit): void {
  k.add(cumulus(FACE, { fine: 0.2, soft: 1.6 }), { mat: 'cloud', solid: false });
  for (const q of [-1, 1]) {
    k.tube([[q * 3.6, 3.4, 21.4], [q * 6.4, 1.3, 23.2], [q * 10, 0.9, 22.8], [q * 13.4, 2, 20.6], [q * 15.6, 4.2, 18]], 0.75, flat('#2a2360', [0, 0, 0], { solid: false, sides: 8 })); for (const [x, y, z, a] of [[7.4, 0.4, 23.2, 10], [10.4, 0.1, 22.8, 24], [13.4, 1, 20.8, 40]] as const) k.box(0.5, 2.6, 0.5, flat('#2a2360', [q * x, y - 1.8, z], { rot: [0, 0, q * a], solid: false }));
    k.ball(2.9, flat('#ff9fbe', [q * 14, -3.6, 18.6], { scale: [1.2, 0.72, 0.4], rot: [0, q * 30, 0], solid: false, seg: 12 }));
    for (const [y, z] of [[-6, 6], [-8.6, -4]]) k.tube([[q * 9, y, 21.6], [q * 17, y + z * 0.2, 21], [q * 27, y + z * 0.55 + 1, 16]], (u) => 0.34 * (1 - u * 0.7), flat('#c4d0ff', [0, 0, 0], { solid: false, sides: 5 }));
    k.tube([[0, -5.6, 24], [q * 1.5, -8.5, 24.3], [q * 4.4, -9.6, 23.9], [q * 7.8, -7.6, 22.4]], 0.42, flat('#2a2360', [0, 0, 0], { solid: false, sides: 6 }));
  }
  tower(k, [-13.5, 15, -2], 5.6, 13.5, { hat: C.pink, windows: 1, hatH: 15, face: -10 }); k.cyl(5.6, 9, { mat: 'stone', at: [13.5, 15, -2], sides: 22, solid: false }); rampart(k, [-9, 2], [8, 2], 19, 4.6, 5);
  k.extrude([[-2.1, 1.2], [2.1, 1.2], [0.5, -1], [-0.5, -1]], 1.2, flat('#ff7eb0', [0, -4, 23.3], { solid: false }));
  // the other tower wears a nightcap, against the draught
  k.group({ at: [13.5, 22, -2], rot: [0, 0, -14] }, () => { k.lathe([[8.6, 0], [8.9, 1.6], [7.6, 6], [5.4, 11], [3.4, 15], [2.4, 18]], { mat: 'canopy', tint: C.violet, sides: 24, solid: false }); k.torus(8.4, 1.7, flat(C.cream, [0, 0.8, 0], { solid: false, seg: 26, sides: 9 })); k.tube([[0, 17.4, 0], [3.4, 21, 1], [8.6, 20, 3], [11.8, 13.6, 5]], (u) => 2.6 - 1.4 * u, { mat: 'canopy', tint: C.violet, sides: 12, solid: false }); k.ball(3, flat(C.cream, [12.2, 11.2, 5.2], { solid: false, seg: 14 })); });
}

export function sleeper(k: TrackKit): void {
  k.mover('giant', { motion: head, solid: false, build: () => face(k) });
  // the rest of her: a range of hills behind the castle that goes up and down
  const hill = (name: string, at: V3, l: Puff[], late: number): void => { k.mover(name, { solid: false, motion: (t, p, _q, c) => { p.set(at[0], at[1] + 2.6 * B.breath(t - late) + 7 * Math.sin(Math.PI * over(c.finalT)), at[2]); }, build: () => { k.add(cumulus(l, { fine: 0.22, soft: 2 }), { mat: 'cloud', solid: false }); } }); };
  hill('giant back', [-32, 128, -104], [[0, 0, 0, 34], [-26, -6, 4, 28], [24, -8, 6, 27], [40, -14, 14, 20], [-44, -14, 10, 20], [-10, 12, 4, 26]], 0.25);
  // what children draw at the nose of whoever sleeps. It comes with the breath and goes with it: seven sizes, one at a time
  for (let i = 0; i < 7; i++) { const r = 1 + i * 0.95, at = held([4.2, -4.6 - r * 0.25, 24 + r * 0.8]); k.mover(`bubble ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const n = Math.floor(B.breath(t) * 6.99); if (n === i) at(t, p, q, c); else { p.set(0, -900, 0); q.identity(); } }, build: () => { k.ball(r, { mat: 'bubble', solid: false, seg: 20 }); k.ball(r * 0.2, flat(C.white, [-r * 0.4, r * 0.5, r * 0.62], { solid: false, seg: 8 })); } }); }
  for (let i = 0; i < 4; i++) k.mover(`z ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = (t / B.BREATH / 2 + i / 4) % 1; p.set(B.HEAD[0] + 22 + 22 * u + 3 * Math.sin(u * 9 + i), B.HEAD[1] + 4 + 46 * u, B.HEAD[2] + 26 + 10 * u); rotQuat([0, 62, 14 * Math.sin(u * 7)], q); if (u > 0.94) p.y = -900; }, build: () => { const s = 1.5 + i * 0.5; k.extrude(Z.map(([x, y]): [number, number] => [x * s, y * s]), 0.7, lamp(C.cream)); } });
  // paws in the air: that is how one sleeps on one's back
  for (const q of [-1, 1]) k.mover(`giant paw ${q}`, { solid: false, motion: (t, p, r, c) => { const u = F.ease(B.ROLL.from + 2 + (q > 0 ? 0.6 : 0), B.ROLL.to + (q > 0 ? 0.6 : 0), c.finalT); p.set(B.HEAD[0] - 40 + q * 11, 112 + 47 * u - 1.6 * B.breath(t), B.HEAD[2] - 12); rotQuat([26 + 5 * Math.sin(t * 5) * Math.max(0, Math.sin(t * 0.8 + q)) ** 4, 10, q * -10], r); }, build: () => {
    k.add(cumulus([[0, 0, 0, 5.4], [-3.4, 1.6, 3, 3.2], [0, 2.4, 3.8, 3.3], [3.4, 1.6, 3, 3.2], [0, -7, -1, 5.4], [0, -15, -1.4, 6], [0, -24, -2, 6.6]], { fine: 0.24 }), { mat: 'cloud', solid: false }); k.ball(2.2, shine('#ff9fbe', [0, -1.6, 4.6], { scale: [1.2, 0.9, 0.5], solid: false, seg: 14 }));
  } });
}
