// CATLANTIS RISING, the plan: what the Backside adds to the places of the front (catlantis_plan.ts), and how far everything comes up on the last lap.
//
// Under water the frames are the front's: E = end of the pier, looking out to sea; EDGE = edge of the terrace, looking at the wreck. The road runs against both of them.
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { CUT } from './catlantis_city.ts';
import * as P from './catlantis_plan.ts';
import type { Spot } from './catlantis_plan.ts';
const { E, EDGE, SPLASH, Y } = P;

/** Turns a heading round. */
export const back = (s: Spot): Spot => ({ ...s, yaw: s.yaw + 180 });
export const reversed = <T>(l: readonly T[]): T[] => [...l].reverse();
export const e = (f: number, side: number, y: number): V3 => P.at(E, f, side, y);
export const d = (f: number, side: number, y: number): V3 => P.at(EDGE, f, side, y);

// --------------------------------------------------------------------------------------------- the sandbank

/** From the line along the rest of the promenade, down to the beach, and out on the bank as far as its lip. */
export const BANK = P.walk({ x: SPLASH.x + P.START, y: Y.prom, z: 0, yaw: -90 }, 9, [{ go: 84, tag: 'off' }, { go: 13.7, y: 4.6 }, { turn: -90, r: 46, y: 4, w: 8, tag: 'spit' }, { go: 34, y: 10.4, w: 6.5 }], 11);
/** Where one leaps, looking out to sea; the wand is as far from it as it was from the pier. */
export const LIP: Spot = P.last(BANK);
export const WAND = { z: 13, r: 13.5, y: LIP.y + 9 };

// ---------------------------------------------------------------------------------------------- the last lap

/** How far the city comes up, and between which seconds of the last lap. The square in front of the temple ends up level with the pier. */
export const LIFT = 59.9, RISE = { from: 0.6, till: 6.4 };
export const height = (finalT: number): number => (finalT < 0 ? 0 : LIFT * F.ease(RISE.from, RISE.till, finalT));
/** The names of everything made by `risen`. */
export const CITY = new Set<string>();
/** `last` = only there on the last lap. Something that belongs to the city and comes up with it. `at` = its middle: `build` still works in the coordinates of the world. Boxes, signs, lamps and characters in it ride along; kibble, zones and spectators do not. */
export function risen(k: TrackKit, name: string, at: { x: number; z: number }, build: () => void, o: { castShadow?: boolean; last?: boolean } = {}): void {
  const { last, ...rest } = o; CITY.add(name); k.mover(name, { ...rest, build: () => k.group({ at: [-at.x, -Y.bed, -at.z] }, build), motion: (_t, pos, quat, c) => { pos.set(at.x, last && c.finalT < 0 ? -400 : Y.bed + height(c.finalT), at.z); quat.identity(); } });
}
/** The same places of the road on the last lap. */
export const up = (n: RouteNode): RouteNode => ({ ...n, p: [n.p[0], n.p[1] + LIFT, n.p[2]] });

/** What belongs to the city: the bed one runs on and a low rim of reef round it, the rock its older houses are cut out of, and the hill between the wreck and the lower town. The rest of the bottom stays where it is. */
export const ofCity = (x: number, z: number): boolean => {
  const [f, side] = P.from2(x, z); if (z < (Math.abs(x - LIP.x) < 30 ? 119 : 112) || (f < 0.5 && side > -60) || P.ashore(x, z)) return false;
  const a = (EDGE.yaw * Math.PI) / 180, dx = x - EDGE.x, dz = z - EDGE.z, out = dx * Math.sin(a) + dz * Math.cos(a), left = dx * Math.cos(a) - dz * Math.sin(a);
  return P.reefAt(x, z) < 6 + 2.5 * Math.sin(x * 0.11) + 2 * Math.sin(z * 0.13 + 1) || (out > 0 && out < 215 && left > -76 && left < 0) || CUT.some((c) => Math.hypot(c.at.x - Math.sin((c.at.yaw * Math.PI) / 180) * 9 - x, c.at.z - Math.cos((c.at.yaw * Math.PI) / 180) * 9 - z) < 19);
};

// ------------------------------------------------------------------------------------------------ side ways

/** Under the throne: in through the wall of the terrace, out through the flap in the front of the temple. [out to sea, left] in the frame of the pier. */
export const CELLAR: [number, number][] = [[270, -58], [265, -44], [256, -30], [244, -16], [228, -6], [212, -1.5], [199, 0]];
/** Jellyfish that throw: place in the frame of the edge, height of the bell, and how hard. The second and the third hang where a flight from the one before is at its top: there it is nearly level, and cats at 50 cc and at 200 meet the same bell. */
export const JELLIES: { at: [number, number]; y: number; r: number; power: number; color: Hex }[] = [{ at: [112, 16], y: -52.2, r: 5.8, power: 28.3, color: '#ff8fcb' }, { at: [71, 14.6], y: -38.5, r: 7, power: 28.3, color: '#b993ff' }, { at: [27, 12], y: -24.6, r: 7.2, power: 22.5, color: '#6fd0ff' }];
/** Rings of pearls from under the wand to the tail of the fishbone, in the middle between a glide at 50 cc and one at 200: [x, y, z, how far they lean]. */
export const RINGS: [number, number, number, number][] = [[-238.4, -8, 157, 20], [-236.4, -13.4, 176, 18], [-233.4, -19, 194, 18]];
/** The beam over the court, from its broken end to the roof. */
export const BEAM: [number, number][] = [[263, -44], [263, -30], [262, -18], [256.5, -8], [248, -1.6], [236, 0]];
/** Parasols from the pier to the promenade. */
export const HOPS: { at: [number, number]; r: number; top: number; power: number }[] = [{ at: [128, 107], r: 12, top: 5.2, power: 33 }, { at: [110, 80], r: 11, top: 7.4, power: 30 }, { at: [90, 54], r: 11, top: 7.6, power: 30 }, { at: [71, 29], r: 11, top: 7.6, power: 32 }];

// ------------------------------------------------------------------------------------------------- the climb

/** The scratching mat that hangs from the end of the pier down to the bottom of the sea: up the foot, straight up, and over the edge. One runs on it, whichever way is up. */
export const MAT: { p: V3; up: V3; w: number }[] = [];
{
  const [R1, R2, face] = [18, 12, 12], add = (f: number, y: number, nf: number, ny: number, w: number): void => { const n = P.from({ ...E, x: 0, z: 0 }, nf); MAT.push({ p: e(f, 0, y), up: [n.x, ny, n.z], w }); }, low = Y.bed + 0.15 + R1, high = Y.pier + 0.02 - R2;
  add(face + R1 + 5, Y.bed + 0.15, 0, 1, 9); for (let a = 0; a <= 90; a += 10) { const q = (a * Math.PI) / 180; add(face + R1 - Math.sin(q) * R1, low - Math.cos(q) * R1, Math.sin(q), Math.cos(q), 9 - (a / 90) * 1.5); }
  for (let y = low + 7; y < high - 3; y += 7) add(face, y, 1, 0, 7.5); for (let a = 90; a >= 0; a -= 11.25) { const q = (a * Math.PI) / 180; add(face - R2 + Math.sin(q) * R2, high + Math.cos(q) * R2, Math.sin(q), Math.cos(q), 6.5 + (a / 90)); }
}
