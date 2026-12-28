// BRAIN FREEZE, the plan: what the Backside adds to Purrmafrost's places (ice_plan.ts). Numbers only, no geometry.
//
// Somebody has put a straw into Old Furful, so the lap begins with being drunk: down the straw, along the cavern, up the dock at the Naptilus' tail and through her to the nose,
// and then the shore and the sundae, every slope of the front the other way up.
import type { V3 } from '../../core/types.ts';
import * as P from './ice_plan.ts';
import type { Stop } from './ice_plan.ts';

const RAD = Math.PI / 180, { Y, Z, CHIMNEY: C } = P;

/** The straw: how wide, how round its lip is, how high its rim stands, and how far down it goes before it bends. One runs over the lip, down the near wall and a quarter of the way round to the floor. */
export const STRAW = { r: 11, lip: 8, top: 9, deep: -38, bend: 21, turn: 30 };
const low = STRAW.deep - STRAW.bend;
/** Its middle line. */
export const SIP: V3[] = [[C.x, STRAW.top - STRAW.lip, C.z], [C.x, -13, C.z], [C.x, -26, C.z], [C.x, STRAW.deep, C.z],
  ...[15, 30, 45, 60, 75, 90].map((a): V3 => [C.x, STRAW.deep - STRAW.bend * Math.sin(a * RAD), C.z - STRAW.bend * (1 - Math.cos(a * RAD))]),
  ...[15, 30, 45, 60].map((a): V3 => [C.x + STRAW.turn * (1 - Math.cos(a * RAD)), low, C.z - STRAW.bend - STRAW.turn * Math.sin(a * RAD)]), [-190, low, -16.35], [-179, low, -22.7]];
/** Degrees round it, `s` units down: from the wall one arrives on to the one that becomes the floor. */
export const twist = (s: number): number => { const u = Math.min(1, Math.max(0, (s - 2) / 66)); return -90 * u * u * (3 - 2 * u); };
/** The bite: from, to (units down the straw) and how many degrees to both sides of the wall one arrives on. Whoever runs straight on instead of round falls out of it, into his tunnel. */
export const BITE = { from: 45, to: 62, half: 38 };
/** How far a place is from the middle of the straw. */
export const inStraw = (x: number, y: number, z: number): number => { let d = 1e9; for (let i = 1; i < SIP.length; i++) { const a = SIP[i - 1], b = SIP[i], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [x - a[0], y - a[1], z - a[2]], u = Math.min(1, Math.max(0, (q[0] * e[0] + q[1] * e[1] + q[2] * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2))); d = Math.min(d, Math.hypot(q[0] - e[0] * u, q[1] - e[1] * u, q[2] - e[2] * u)); } return d; };

/** From the big waffle to the rim, in the direction of the race. */
export const HOME: Stop[] = [{ p: [P.WAFFLE.x, Y.foot, Z], w: 9 }, { p: [-70, 8.8, Z], w: 9 }, { p: [-90, 6.2, Z], w: 9.5 }, { p: [-118, 6, Z], w: 10 }, { p: [-150, 6, Z], w: 10.5 }, { p: [-170, 6.3, Z], w: 10.5 }, { p: [-184, 7.7, 39], w: 10 }, { p: [C.x + STRAW.r + STRAW.lip, STRAW.top, 38], w: 9 }];
/** Out of the straw, past the meowmoth, through the jaws and under the ribs to the dock. */
export const HALL: Stop[] = [{ p: [-181, -70, -21.6], w: 8 }, { p: [-168, -70, -29], w: 8 }, { p: [-154, -70, -39.5], w: 8, bank: 3 }, { p: [-136, -70, -48], w: 8 }, { p: [-107, -70.4, -48], w: 8 }, { p: [-86, -71, -38], w: 8, bank: -5 }, { p: [-77, -71.6, -14], w: 8 }, { p: [-76, Y.cave, 10], w: 8 }, { p: [-67, Y.cave, 31], w: 8 }, { p: [-46, Y.cave, Z], w: 8 }, { p: [-10, Y.cave, Z], w: 8 }, { p: [30, Y.cave, Z], w: 8 }, { p: [70, Y.cave, Z], w: 9 }, { p: [91, Y.cave, Z], w: 10 }];
/** His hot-water bottle, beside the road to the jaws: one step on it and one is on the fish's nose. */
export const BOTTLE: V3 = [-57, Y.cave, 41.6];
/** The dock under her tail: two storeys, each with a post to climb. Front faces and heights. */
export const DOCK = { x1: 90, y1: -55, x2: 109, y2: -36.6, end: 128.05, w: 19 };
/** The roof goes up over the dock, so that nobody puts his head through it: x, z, and how much higher. */
export const LOFT = { x: 113, z: Z, lift: 15 };
/** Straight on from the tongue instead of round: a chute to the penguins' slide, which is a slide this way as well. */
export const LUGE: Stop[] = [{ p: [309, 20.4, 41], w: 4.6 }, { p: [318, 19.3, 42], w: 4.4, bank: 4 }, { p: [328, 17.3, 39.6], w: 4.4, bank: 14 }, { p: [337, 14.9, 32.8], w: 4.4, bank: 24 }, { p: [343.6, 12.2, 22], w: 4.4, bank: 27 }, { p: [347.4, 9.6, 8], w: 4.4, bank: 27 }, { p: [347.4, 7.6, -7], w: 4.4, bank: 27 }, { p: [340.6, 6.3, -24], w: 4.4, bank: 25 }, { p: [325, 5.6, -37], w: 4.2, bank: 14 }, { p: [306, Y.lake - 0.2, -40.6], w: 4.6 }, { p: [288, Y.lake + 0.05, -37], w: 5 }];
/** Gerald at the foot of the sundae, and three packets of wafers: front face, top, how far they reach (x), middle and width (z). */
export const GERALD: V3 = [149, 6, -11];
export const STEPS = [{ x: 131, to: 111, y: 20, z: -21.5, w: 30 }, { x: 112, to: 93, y: 29.6, z: -24, w: 28 }, { x: 94, to: 76, y: Y.crest - 0.06, z: -25.5, w: 25 }] as const;
/** The way over the top: a shelf beside the last step, a waffle to climb (far enough out that the mint does not bulge past its foot, nor the end of the terrace's kerb stand in front of it), the lid, the cherry on its far edge. */
export const SHELF = { x: 93.4, to: 72.4, z0: -44, z1: -38 }, OVER = { x: 78, z: -34.5, w: 13.5, deep: 8 }, LID = { at: [57, Y.top, -39.5] as V3, r: 15 }, CHERRY: V3 = [42, Y.top - 3.4, -31.6];
/** Off the cherry: up and round towards the start, whatever way one ran onto it, through the doughnuts (middle, lean), or down into P.RUNNY. */
export const SPRING: V3[] = [[35, 58.6, -28], [27.6, 62.4, -24.4], [19.6, 63.9, -20.3]], HOOPS: [number, number, number, number][] = [[14, 64, -17.5, 4], [-4, 61, -8.4, 10], [-22, 57, 0.7, 12], [-40, 50, 9.8, 22], [-56, 39, 17.8, 38], [-72, 23.5, 25.9, 46]];
/** Aboard: a step in the deck, as high as a leap. Where its face is (units from the mouth), how high it stands, and how far to the left it goes: beyond that is the torpedo tube. */
export const HATCH = { f: 112, h: 6, side: 2.9 };
/** The deck with that step on it: the slope, the face, and a level landing until the slope has caught up. */
export const deckUp = (f: number): number => { const c = Math.cos(P.SUB.pitch * RAD), s = Math.sin(P.SUB.pitch * RAD), e = HATCH.f - HATCH.h * s; return P.subFloor(f) + Math.max(0, Math.min(((HATCH.f - f) * c) / s, HATCH.h * c - ((e - f) * s) / c)); };
/** The last lap: the water that runs up through the boat. It has piled up over the step, and runs off so gently that nobody is thrown. */
export const STREAM = { from: 135, to: 15, side: -1.3, half: 4.2, speed: 10 };
export const streamUp = (f: number): number => { const e = HATCH.f - HATCH.h * Math.sin(P.SUB.pitch * RAD), u = f > e ? 1 - Math.max(0, (f - e) / (STREAM.from - e)) ** 1.6 : Math.max(0, (f - 80) / (e - 80)); return P.subFloor(f) + HATCH.h * Math.cos(P.SUB.pitch * RAD) * u + 0.17; };
/** The last lap: up through the hole where the rudder was. */
export const SPOUT: V3[] = [[84, -52, Z], [96, -34, Z], [110, -25, Z], [124, -27.5, Z], P.sub(141, 0, P.subFloor(141) + 0.6)];
/** Out of the mouth goes a geyser, straight up and over the lip of the wave: a second's flight at most, and from its top one falls, and steers, by oneself. */
export const FIRED: V3[] = [P.sub(3, 0, 3.4), [272.4, 31, Z], [279, 41, Z], [285.4, 48.6, Z], [292.6, 51.6, Z]];
/** The wave that wanted the hotel and froze on the way: it stands round the outside of the last bend, twenty units above it. The middle it turns round, the radius of the road in it, how high that is at first and at last, and where it begins and breaks off (x). */
export const WAVE = { x: 306, z: 3, r: 37, y0: 46, y1: 40, from: 287, to: 300, w: 8.4 };
/** The road in it. */
export const BARREL: Stop[] = [{ p: [WAVE.from, WAVE.y0 + 0.1, WAVE.z + WAVE.r], w: 7 }, { p: [297, WAVE.y0, WAVE.z + WAVE.r], w: 8.2 }, ...Array.from({ length: 13 }, (_, i): Stop => { const a = i * 15, u = Math.min(1, Math.max(0, (a - 25) / 140)); return { p: [WAVE.x + WAVE.r * Math.sin(a * RAD), WAVE.y0 + (WAVE.y1 - WAVE.y0) * u * u * (3 - 2 * u), WAVE.z + WAVE.r * Math.cos(a * RAD)], w: WAVE.w, bank: -9 * Math.sin(a * RAD) }; }), { p: [WAVE.to, WAVE.y1, WAVE.z - WAVE.r], w: 8 }];
/** What it has spilt: down from where it broke off, over the lake and out above the shore. */
export const SPILL: Stop[] = [{ p: [290, 34.2, -34], w: 9 }, { p: [280, 32.4, -34], w: 9 }, { p: [268, 28.4, -33.8], w: 8.6 }, { p: [256, 23, -32.8], w: 8.2 }, { p: [246, 19.2, -30.6], w: 8 }];
/** The torpedo tube, upwards: in at her tail, along the slide, out over the tongue. And how often the sonar pings: it opens on the ping, for so many seconds. */
export const PING = { every: 2.4, open: 0.8 };
export const TUBE: V3[] = [...[84, 54, 24, 4].map((f) => P.sub(f, P.CHUTE.side, P.chuteUp(f) + 0.4)), [284, 30, 45], [300, 31, 41], [312, 25.5, 33], [317.4, 18.8, 24]];
