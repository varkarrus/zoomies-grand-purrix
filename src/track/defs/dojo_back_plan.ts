// Getaway Cat, the lap as numbers: where the front's roads are used backwards, and the lines of the new ones. Everything else measures itself against these.
import type { RouteNode, V3 } from '../../core/types.ts';
import { arc, CORNER, HALL, RING, TOWER } from './dojo_castle.ts';
import { BEND1, BEND2, BRIDGE, GROVE } from './dojo_garden.ts';
import { ease, flight, mix, Y } from './dojo_kit.ts';
import { LONG_ROOF, MOON_ROAD } from './dojo_roofs.ts';

export type Line = { p: V3; w: number; bank?: number }[];
const back = <T>(list: T[]): T[] => [...list].reverse(), on = (pts: { p: V3; w: number }[], w = 0): RouteNode[] => pts.map((q) => ({ p: q.p, w: w || q.w }));

// ------------------------------------------------------------------------------------------------ the springy bamboo

/** Where the stems grow, at the foot of the moon tower; how long they are; and how many. Their tips come down where the front's leapers land. */
export const STEM = { x: 134, z: -44.8, r: 35.2, n: 6, beat: 0.36, hold: 1 } as const;
const DOWN = -87.6, UP = -6.8, CYCLE = STEM.n * STEM.beat, mod = (a: number, n: number): number => ((a % n) + n) % n;
/** Seconds since stem `i` last touched the ground: during the first `beat` of them it takes cats. One of the six is always down. */
export const stemPhase = (t: number, i: number): number => mod(t - i * STEM.beat, CYCLE);
/** How far a stem leans, in degrees: 0 = upright, towards the grove when negative. Down, up like a whip, a little too far, and slowly down again. */
export function stemLean(u: number): number {
  if (u < 0.3) return DOWN; if (u < 0.94) { const x = (u - 0.3) / 0.64; return mix(DOWN, UP, x * x * (2.6 - 1.6 * x)); }
  if (u < 1.42) return UP + 2.6 * Math.sin((u - 0.94) * 19) * Math.exp(-(u - 0.94) * 4); return mix(UP, DOWN, ease((u - 1.42) / (CYCLE - 0.06 - 1.42)));
}
const ride: RouteNode[] = [-80, -62, -44, -26, -8].map((a) => ({ p: [STEM.x, STEM.r * Math.cos(a * Math.PI / 180), STEM.z + STEM.r * Math.sin(a * Math.PI / 180)] as V3, w: 9, air: true }));

// ------------------------------------------------------------------------------------------------ the slide

/** Off the outside of the terrace, down along the drum tower, round its corner and down again outside the paper wall, in at the theatre's side door. */
export const SLIDE: Line = [
  { p: [-165, 33.86, 26.3], w: 5.6 }, { p: [-170.8, 33.86, 34.5], w: 5.6 }, { p: [-176.8, 33.84, 43.4], w: 5.6, bank: 1.5 }, { p: [-181.8, 33, 53.6], w: 5.6, bank: 4 }, { p: [-184.4, 30.9, 66], w: 5.6, bank: 2 }, { p: [-184.8, 27.8, 84], w: 5.6 }, { p: [-184.4, 24.4, 103], w: 5.6 }, { p: [-183.2, 20.6, 123], w: 5.6 },
  { p: [-182, 17, 142], w: 5.4, bank: -2 }, { p: [-181, 14.6, 158], w: 5.2, bank: -5 }, ...arc(-153, 172, 28, 180, 90, 5, 14).map((p, i) => ({ p, w: 5.2, bank: [-7, -8, -8, -7, -4, -1][i] })),
  { p: [-140, 13.6, 200], w: 5.1 }, { p: [-126, 11.4, 200], w: 5.1 }, { p: [-112, 8.9, 200], w: 5.1 }, { p: [-98, 6.4, 200], w: 5.1 }, { p: [-84, 4.06, 200], w: 5.1 }];
export const DOOR: Line = [{ p: [-84, 4.06, 200], w: 4.6 }, { p: [-62, 4.04, 199.8], w: 4.4 }, { p: [-49, 4.04, 197.5], w: 4.4 }, { p: [-40, 4.04, 194.8], w: 4.4 }];

// ------------------------------------------------------------------------------------------------ the tower

/** Skins of the three drums on the way down: x, y of the floor, z of the middle, radius. Each bigger than the last, and louder. */
export const DON: [number, number, number, number][] = [[TOWER, Y.three, 80, 6.4], [TOWER, Y.two, 111, 8], [TOWER, Y.hall, 142, 9.4]];
export const DON_POWER = 13;
/** Off the edge of the terrace and from drum to drum, to where the corner begins. */
export const dive = (): RouteNode[] => {
  const top: V3 = [TOWER, 34, 60], hit = DON.map(([x, y, z]): V3 => [x, y + 0.85, z]);
  return [...on(back(LONG_ROOF.slice(5, 7))), { p: [TOWER, 33.8, 33], w: 6 }, { p: [TOWER, 34, 46], w: 5 }, { p: top, w: 4, air: true }, ...flight(top, hit[0], 0), { p: hit[0], w: 5, air: true }, ...flight(hit[0], hit[1], DON_POWER), { p: hit[1], w: 5, air: true }, ...flight(hit[1], hit[2], DON_POWER), { p: hit[2], w: 5, air: true }, { p: [-162.6, 4, 160], w: 5 }, ...back(CORNER).slice(1).map((p) => ({ p, w: 5 }))];
};
/** Where all ways through the castle meet again: on the stage. */
export const ONSTAGE: V3 = [-18.4, 4.1, 185.6];

// ------------------------------------------------------------------------------------------------ the lap

const MOON = back(MOON_ROAD), EDGE: V3 = [58.4, 28, 7];
export const lap = (): RouteNode[] => [
  { p: [0, 0.15, -75], w: 9 }, { p: [0, 0.15, -96], w: 9, tag: 'court' }, { p: [0, 0.15, -122], w: 9 }, { p: [0, 0.15, -148], w: 9, tag: 'banners' }, { p: [0, 0.15, -170], w: 9 }, ...on(back(BEND2)),
  { ...on(back(BRIDGE))[0], tag: 'bridge' }, ...on(back(BRIDGE)).slice(1), { p: [102, 0.2, -220], w: 7.6, tag: 'gates' }, ...on(back(BEND1)).slice(1),
  { p: GROVE[8].p, w: 7.4 }, { p: GROVE[7].p, w: 7, tag: 'grove' }, { p: GROVE[6].p, w: 7 }, { p: GROVE[5].p, w: 7 }, { p: GROVE[4].p, w: 7, tag: 'fork' }, { p: GROVE[3].p, w: 7 }, { p: [133, 0.6, -84], w: 7, air: true }, ...ride,
  { p: [134, 32.3, -33], w: 7, tag: 'tower' }, ...on(MOON.slice(2, -3)), { p: [84, 26.4, 7], w: 6.6, tag: 'wing' }, { p: [71, 26.1, 7], w: 6.2 }, { p: EDGE, w: 5.4, jump: 'hold' }, ...flight(EDGE, [33, Y.attic, 7.4], 22), { p: [33, Y.attic, 7.4], w: 5 },
  { p: [16, Y.attic, 7.4], w: 5 }, { p: [-6, Y.attic, 7.4], w: 5, tag: 'attic' }, { p: [-23, Y.attic, 7.4], w: 5 }, { p: [-34.4, 29.7, 7.4], w: 4.6, jump: 'hold' }, ...flight([-34.4, 29.7, 7.4], [-60.5, 29.2, 7], 22), { p: [-60.5, 29.2, 7], w: 5.6 },
  { p: [-77, 26.7, 7], w: 6.5, tag: 'roof' }, { p: [-91, 26, 7], w: 6.5 }, { p: [-106, 27.2, 7], w: 6.5 }, { p: [-122, 29.8, 7], w: 6.5, tag: 'ridge' }, { ...on(LONG_ROOF.slice(7, 8))[0], tag: 'terrace' }, ...on(back(LONG_ROOF.slice(5, 7))),
  { ...on(SLIDE.slice(0, 1))[0], tag: 'slide' }, ...on(SLIDE.slice(1, 8)), ...on(SLIDE.slice(8)), ...on(DOOR.slice(1)), { p: [-31, 4.1, 191], w: 6 },
  { p: ONSTAGE, w: 7, tag: 'stage' }, ...back(RING.slice(0, 5)).map((p) => ({ p, w: 7 })), { p: [0, 4, 140], w: 7, tag: 'hall' }, ...back(HALL.slice(1, -1)).map((p) => ({ p, w: p[2] > 64 && p[2] < 105 ? 9 : 7.4 })),
  { p: [0, 4, -2], w: 7.4, tag: 'gate' }, { p: [0, 0.3, -23], w: 8 }, { p: [0, 0.15, -46], w: 9, tag: 'home' }, { p: [0, 0.15, -60], w: 9, tag: 'line' }];
