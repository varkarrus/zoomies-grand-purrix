import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { RISE } from './harbor_shore.ts';
import { RAMP } from './harbor_works.ts';
import { C, W, beside, flat, skin } from './harbor_paint.ts';
import { BOAT, barge, launch, lifeRing } from './harbor_ships.ts';
import { BARGE, BARGE_YAW, CHAIN, DINGHIES, DOWN, FLOOR, HOP, LEDGES, LINE, MUD, RING, ROPE, SLIP, TURN, WIRE, tide } from './harbor_back_plan.ts';
import { smooth } from '../../core/math.ts';

const UP = new Vector3(0, 1, 0);
export function ledges(k: TrackKit): void {
  const [a, b] = LEDGES; k.box(17, a.y + 13, 15, { mat: 'quay', top: 'flags', at: [(a.x0 + a.x1) / 2, -13, 0], world: true });
  k.box(0.4, a.y + 6, 12, { mat: 'sisal', at: [a.x0 + 0.2, -6, 0] }); // whoever leaps too short climbs out of it
  k.box(b.x0 - b.x1, b.y + 13, 15, { mat: 'quay', top: 'flags', at: [(b.x0 + b.x1) / 2, -13, 0], world: true }); k.box(0.4, b.y - a.y, 12, { mat: 'sisal', at: [b.x0 + 0.2, a.y, 0] });
  for (const q of [-1, 0, 1]) k.rail(beside(ROPE, q * 2.2), { mat: 'sisal', r: 0.25, sides: 6 });
}
/** Posts and a net along a line of feet. What holds the cats is taller than what one sees. */
function fence(k: TrackKit, P: V3[], h = 5.2, hold: number | ((y: number) => number) = 9): void {
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[2] - a[2]); k.blocker(L + 0.3, typeof hold === 'number' ? hold : hold(Math.min(a[1], b[1])), 0.4, { at: [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.4, (a[2] + b[2]) / 2], rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI - 90 }); }
  k.deco(() => {
    for (const p of P) { k.box(0.46, h, 0.46, flat(C.white, p)); k.ball(0.44, flat(C.red, [p[0], p[1] + h + 0.2, p[2]], { seg: 6 })); }
    k.add(skin((u, v) => { const x = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), t = x - i, [a, b] = [P[i], P[i + 1]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 1.2 + v * (h - 1.6), a[2] + (b[2] - a[2]) * t]; }, P.length - 1, 1), { mat: 'net' });
  });
}
/** The side of the loft that looks into the hall, up to the window. */
const LOFTY: V3[] = [...[84, 93, 102, 111, 120, 129, 138, 147, 156].map((z): V3 => [-280.9, 19.9, z]), ...[72, 54, 36, 18, 3].map((a): V3 => [-250 - Math.sin(a * Math.PI / 180) * 30.9, 19.9, 158.4 + Math.cos(a * Math.PI / 180) * 30.9]), [-243.6, 19.9, 186.8]];
/** Where one could leave the road and be somewhere else much too soon, or in the sea. */
export function fences(k: TrackKit): void {
  for (const q of [-1, 1]) fence(k, beside(RISE.pts.map((b) => b.p), q * 9.1)); // it is wet up there, and one comes out of the door sideways
  const S = RAMP.pts.filter((b, i) => i % 2 === 0 && b.p[1] > 5 && !(b.p[0] > -194 && b.p[1] > 34)); fence(k, S.map(({ p }): V3 => { const dx = p[0] + 195, dz = p[2] + 22, r = Math.hypot(dx, dz), f = (r + 7) / r; return [-195 + dx * f, p[1] - 0.2, -22 + dz * f]; }), 5.6, (y) => (y > 19 ? 22 : 11)); // round the lighthouse, on the side of the sea; high at the top, where cats come flying off the ropes
  for (const [i, text] of [[23, 'THIS WAS\nUPHILL'], [21, 'THIS\nMORNING']] as const) { const { p } = RAMP.pts[i], dx = p[0] + 195, dz = p[2] + 22, r = Math.hypot(dx, dz), f = (r + 6.5) / r; k.sign({ at: [-195 + dx * f, p[1] + 3.4, -22 + dz * f], rot: (Math.atan2(-dx, -dz) * 180) / Math.PI, size: [6.4, 2.9], text, fg: C.cream, bg: C.navy, border: C.cream }); }
  fence(k, [[87.6, -3, 202.4], [90.6, -3, 195.6], [90.6, -3, 189], [90.6, -3, 182], [90.6, -3, 175], [90.6, -3, 168], [90.6, -3, 158.2], [97.2, -3, 158.2]]); // the landing stage: one way down, by the gate
  for (const q of [-1, 1]) { k.blocker(0.4, 13, 19, { at: [105 + q * 7.8, -5, 148.6] }); k.deco(() => { k.add(skin((u, v) => { const z = 158 - u * 19; return [105 + q * (7.8 - 1.4 * u * u), -2.8 + 9.4 * u + v * 4.6 - 0.9 * Math.sin(u * Math.PI), z]; }, 8, 2), { mat: 'net' }); k.tube([[105 + q * 7.8, 2.2, 158], [105 + q * 7.4, 5.2, 149], [105 + q * 6.4, 11.4, 139]], 0.16, { mat: 'edge', at: [0, 0, 0], sides: 5 }); }); } // and a net on both sides of the chain, as there should be
  fence(k, LOFTY, 3.4, 7); fence(k, [[-251, 19.9, 179.9], [-243.6, 19.9, 182]], 1.8, 5); // along the loft, and close together at the window: whoever leaves it beside the hoist's rails is in the sea
  fence(k, Array.from({ length: 16 }, (_, i): V3 => [-49 + i * 7.1, -2.4, 204])); k.box(116, 11.6, 1.4, { mat: 'quay', at: [5, -14, 203.6], world: true, surf: 'slick' }); // the walk under the pier, on its old sea wall
}
/** Banks of mud where the front has boats: [x0, x1, z0, z1]. */
const BANKS = [[-106, 6, 8, 21], [126, 164, 168, 238], [28, 164, 243, 284]] as const;
/** Height of the harbour floor. */
export const ground = (x: number, z: number): number => {
  const mound = smooth(1 - Math.max(0, Math.hypot(Math.max(0, Math.abs(x - 105) - 9), Math.max(0, Math.abs(z - 95) - 44))) / 9);
  const y = MUD - 3.6 * smooth((8 * Math.sin(z * 0.046 + 1) + 4 * Math.sin(z * 0.117) - 28 - x) / 34) - 3.6 * smooth((x - 122) / 18) + 2.3 * mound - 0.5 * smooth((z - 150) / 20) * (1 - mound), bank = Math.max(...BANKS.map(([a, b, c, d]) => smooth(1 - Math.hypot(Math.max(0, a - x, x - b), Math.max(0, c - z, z - d)) / 12)));
  return y + (W - 0.9 - y) * bank + 0.14 * Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.23 - x * 0.11);
};
export function floor(k: TrackKit): void {
  F.water(k, 'tide', { at: [0, 100], size: [2400, 2400], level: tide, mat: 'water' });
  k.terrain(-124, 8, 124, 204, 4, ground, { mat: 'shingle' }); k.terrain(124, 148, 184, 300, 4, ground, { mat: 'shingle', surf: 'water' }); k.terrain(4, 236, 124, 300, 4, ground, { mat: 'shingle', surf: 'water' }); // beyond the stage nobody has any business
  k.blocker(156, 11.6, 0.6, { at: [-42, -12, 13.6] }); // the quay is wet and green: the slipway is the way up
  k.road(FLOOR.map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.2, q.p[2]] as V3 })), { mat: 'plank', thick: 0.6 }); k.road(SLIP.pts, { mat: 'concrete', thick: 1 });
}
/** Carpets for whoever comes too low: up the side of the second stack, because the pallet swings, and all along the boxes under the bridge. */
export function carpet(k: TrackKit): void {
  k.box(0.6, 9.2, 8.3, { mat: 'sisal', at: [-109.06, 0, 204.45] }); k.box(0.6, 3.8, 16.8, { mat: 'sisal', at: [-115.46, 0, 218] });
  k.deco(() => { for (const q of [-1, 1]) { k.box(0.7, 9.6, 0.4, flat(C.red, [-109.18, 0, 204.4 + q * 4.2])); k.box(0.7, 3.86, 0.4, flat(C.red, [-115.52, 0, 218 + q * 8.5])); } });
}
export function chain(k: TrackKit): void { for (const q of [-2, -1, 0, 1, 2]) k.rail(beside(CHAIN, q * 2), { mat: 'edge', r: 0.3 });}
/** What the sea has left lying about. When it comes back, it takes them up again. */
export function boats(k: TrackKit): void {
  const looks: [Hex, string][] = [[C.red, 'S.S. NAP'], [C.teal, 'KNOT TODAY'], [C.blue, 'OAR ELSE'], [C.coral, 'BACK SOON']];
  DINGHIES.forEach(([at, rot], i) => F.float(k, `boat${i}`, { at, rot, level: tide, draft: -2.4, bob: 0.25, build: () => {
    launch(k, ...looks[i]); if (i < 3) lifeRing(k, BOAT.L / 2); if (!i) k.group({ rot: 180 }, () => lifeRing(k, BOAT.L / 2)); // a ring before every leap from boat to boat, and one for whoever comes off the stage too early
  } }));
  F.float(k, 'raft', { at: [87.1, -7.9, 175], rot: 0, level: tide, draft: -1.3, bob: 0.16, build: () => { // between the first boat and the stage, for everybody who comes off the stage too fast to turn
    k.box(5.2, 0.7, 34, { mat: 'plank', at: [0, -0.7, 0], surf: 'road' }); k.deco(() => { for (let i = 0; i < 6; i++) k.cyl(0.8, 5, flat(i & 1 ? C.teal : C.red, [2.5, -1.4, -14 + i * 5.6], { rot: [0, 0, 90], sides: 10 })); });
  } });
  k.mover('buoy', { motion: (t, p, q, c) => { const u = ease(TURN.from, TURN.to + 1, c.finalT), [[x, z], [x1, z1]] = [RING.dry, RING.wet]; p.set(x + (x1 - x) * u, Math.max(-6.3, tide(t, c) + 2.4 + 0.2 * Math.sin(t * 1.1) * u), z + (z1 - z) * u); q.setFromAxisAngle(UP, 3.5); }, build: () => lifeRing(k, -5.6) });
  F.float(k, 'barge', { at: BARGE, rot: BARGE_YAW, level: tide, draft: -0.2, bob: 0.2, build: () => barge(k) });
  k.box(6.4, HOP[1] - 0.1, 6.4, { mat: 'box', at: [HOP[0], 0, HOP[2]] }); k.bouncePad(HOP, { r: 2.9, power: 39 });
  for (const q of [-1, 1]) k.rail(beside(DOWN, q * 1.9), { mat: 'edge', r: 0.17, sides: 5 });
  for (const q of [-1, 0, 1]) { k.rail(beside(LINE, q * 1.8), { mat: 'edge', r: 0.17, sides: 5 }); k.rail(beside(WIRE, q * 1.6), { mat: 'edge', r: 0.17, sides: 5 }); }
}
