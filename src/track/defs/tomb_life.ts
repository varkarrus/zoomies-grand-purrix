// TOMB OF BASTET: the living, and what they have not knocked over yet.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { type KnockName, knock } from '../props/knockables.ts';
import { BALCONY } from './tomb_goddess.ts';
import { BEAM, CUT } from './tomb_halls.ts';
import * as P from './tomb_plan.ts';

/** Cats who came for the sun and stayed for the race. */
export function audience(k: TrackKit): void {
  // on the avenue they have the same idea as the statues
  for (const [x, z] of [[1, 7.1], [-1, -10.2]]) k.spectator([x * 12.8, 3.6, z], -x * 90, { pose: 'loaf' });
  k.spectator([-20.5, 3.6, 24.4], 90, { pose: 'loaf', coat: 3 }); // one has applied for the vacant pedestal
  k.spectator([17.3, 12.2, -27.5], -90, { pose: 'sleep' }); k.spectator([0, 38, 80], 180, { pose: 'sleep', coat: 2 }); // on her head; she wakes up, he does not
  k.spectator([14.3, 6.6, 47], -120, { pose: 'sleep' }); k.spectator([-14.3, 6.6, 50], 120, { pose: 'wave' });
  // inside: at her feet, on the balcony, on the money
  k.spectator([P.GOD[0], P.F + 7.1, 457.4], 180, { pose: 'sit', coat: 4 }); k.spectator([-51, BALCONY, 431.6], 60, { pose: 'wave' }); k.spectator([-31, BALCONY, 432], -50, { pose: 'sit' });
  k.spectator([-104, P.F + 6.8, 385], 90, { pose: 'sleep' }); k.spectator([-40, P.F + 18, 365], -90, { pose: 'loaf' });
  // where one comes out into the light, and round the lake
  k.spectator([-81.4, P.TOP, 172], 24, { pose: 'wave' }); k.spectator([-58.6, P.TOP, 172], -24, { pose: 'sit' });
  k.spectator([-112, 13.3, -80], 48, { pose: 'loaf' }); k.spectator([-53.2, 26, -62], -110, { pose: 'sit' }); k.spectator([-61.6, 20.1, -96], 0, { pose: 'sleep' });
}

const OFFERINGS: [KnockName, number][] = [['bowl', 2], ['pot', 0], ['bowl', 1], ['goblet', 0], ['pot', 2], ['fruit', 3], ['pot', 1], ['goblet', 1]], GOLDEN: [KnockName, number][] = [['goblet', 0], ['goblet', 1], ['pot', 0], ['goblet', 1], ['scroll', 1]];

/** Offerings along the edge of a road, `side` to the right of its middle. */
function along(k: TrackKit, road: Road, from: number, to: number, count: number, side: number, what: [KnockName, number][], first = 0): void {
  for (let i = 0; i < count; i++) { const f = road.at(P.mix(from, to, (i + 0.5 + k.rng.range(-0.2, 0.2)) / count)), [name, look] = what[(i + first) % what.length], q = side + k.rng.range(-0.25, 0.25); knock(k, name, [f.pos.x + f.right.x * q, f.pos.y + f.right.y * q, f.pos.z + f.right.z * q], { look, rot: k.rng.range(0, 360), scale: k.rng.range(1, 1.25) }); }
}

export function offerings(k: TrackKit, r: { chamber: Road; flap: Road; gallery?: Road; tre: Road }): void {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const [name, look] = OFFERINGS[(i * 3 + (s > 0 ? 1 : 0)) % 8]; knock(k, name, [s * (7.7 + 0.5 * (i % 2)), 0, 33 + i * 3.6], { look, rot: -s * 90, scale: 1.15 }); }
  for (const [x, z, look] of [[1.9, 359, 0], [-1.9, 366, 1], [1.8, 373, 1]]) knock(k, 'goblet', [BEAM.x + x, BEAM.y, z], { look, scale: 1.1 });
  for (const [x, z, y, r] of CUT.slice(0, 2)) knock(k, 'pot', [x + r - 1.6, y, z + 1.2], { look: 0, scale: 1.2 });
  along(k, r.chamber, 40, 118, 9, -7.1, OFFERINGS); along(k, r.flap, 16, r.flap.length - 16, 5, 2.7, OFFERINGS, 3);
  for (const [x, z] of [[-1.4, 424.6], [0.2, 423.4], [1.7, 424.8], [-5.8, 430], [5.6, 430.4]]) knock(k, 'goblet', [-41.3 + x, BALCONY, z] as V3, { look: x > 0 ? 1 : 0, scale: 1.15 });
  for (const s of [-1, 1]) { if (r.gallery) along(k, r.gallery, 22, 92, 4, s * 3.1, GOLDEN, s + 1); along(k, r.tre, 34, 92, 5, s * 6.2, GOLDEN, s + 2); }
}
