// TIME FLIES, the plan: where everything stands. One valley, three times over, a thousand units apart; every age is built around its own origin with the same numbers, so
// that a rock, a hill or a gate has the same address in all of them: AT[era] + the numbers below. Seen from above x runs to the right and z down; one starts towards -x.
//
//   gate (0, 150)   tree (-40, 126)   cat rock (20, 20)   hill (80, -95), flat on top, a cliff in the west   mound (146, 100)   river from west to east, north of the gate
import type { Motion, RouteNode, V3 } from '../../core/types.ts';
import { clamp, smooth } from '../../core/math.ts';

/** 0 long, long ago   1 today   2 the day after tomorrow */
export type Era = 0 | 1 | 2;
export const STONE: Era = 0, PARK: Era = 1, FUTURE: Era = 2, ERAS: Era[] = [STONE, PARK, FUTURE];
export const AT: V3[] = [[-950, 0, 450], [950, 0, 450], [0, 0, -950]];

/** The museum: one hall along +z. The start line is at z = 0, the hole in time in the big clock at `end`, and one comes home through the door at `back`. */
export const HALL = { half: 14, high: 27, back: -84, end: 286 };

export const GATE = { x: 0, z: 150, w: 15, h: 13 }, TREE = { x: -40, z: 126 }, ROCK = { x: 20, z: 20 };
export const HILL = { x: 80, z: -95, r: 52, foot: 112, top: 46, cliff: 26.4 }, CRATER = { r: 30, lava: 41 }, LAKE = { x: -72, z: 98, rx: 45, rz: 26 };
/** Where the cliff can be climbed: a step in front of the rock, so that no grass is in the way. */
export const WALL = 25.1;
/** The river, and how high its water stands. */
export const RIVER: [number, number][] = [[-560, 30], [-320, 50], [-220, 70], [-172, 88], [-130, 97], [-70, 99], [-10, 92], [44, 84], [80, 66], [112, 46], [160, 30], [230, 16], [340, 20], [560, -30]];
export const WATER = -1.7;

const step = (a: number, b: number, x: number): number => smooth(clamp((x - a) / (b - a), 0, 1));
/** Distance to the middle of the river. */
export function toRiver(x: number, z: number): number {
  let b = 1e9; for (let i = 1; i < RIVER.length; i++) { const [ax, az] = RIVER[i - 1], [bx, bz] = RIVER[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b;
}
/** How far inside the boating lake: below 1 = in it. There is none in the oldest age. */
export const inLake = (x: number, z: number): number => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);

/** The lie of the land before anybody built a road, and without its water. */
export function wild(era: Era, x: number, z: number): number {
  const d = Math.hypot(x, z * 1.04), a = Math.atan2(z, x), rough = era === FUTURE ? 0.15 : 1;
  let y = rough * (0.9 * Math.sin(x * 0.047 + 1) * Math.sin(z * 0.041 + 0.4) + 0.5 * Math.sin(x * 0.09 + z * 0.07));
  y += 15 * Math.exp(-(((x + 4) / 34) ** 2) - ((z + 116) / 26) ** 2); // the foot of the cliff
  const ridge = 78 + 20 * Math.sin(a * 5 + 0.7) + 13 * Math.sin(a * 11 + 2) + 6 * Math.sin(a * 23), far = step(206, 430, d); y += far * ridge + far * 4 * Math.sin(x * 0.05) * Math.sin(z * 0.06);
  const hx = x - HILL.x, hz = z - HILL.z, h = Math.hypot(hx, hz) || 1, west = step(0.62, 0.86, -hx / h), foot = HILL.foot + (HILL.r - 1 - HILL.foot) * west, flat = HILL.r - 6 * west; // a cliff in the west
  const top = era === FUTURE ? 39 : HILL.top; /* the boulevard passes over it */
  y += (top - Math.max(0, y) * step(foot, flat, h)) * (1 - step(flat, foot, h)); if (era === STONE) y -= 9 * (1 - step(CRATER.r - 1, CRATER.r + 3, h));
  return y;
}
/** How deep in the water: 0 on dry land, 1 in the river or in the lake. */
const wet = (era: Era, x: number, z: number): number => Math.max(1 - step(8, 16, toRiver(x, z)), era === STONE ? 0 : 1 - step(0.93, 1.18, inLake(x, z)));

// --------------------------------------------------------------------------------------------------- the roads

export interface Dot { x: number; y: number; z: number; w: number }
/** Roads that lie on the ground: the land comes up to meet them. Filled while the roads are laid, read when the land is made. */
export const beds: Dot[][] = [[], [], []];
/** The land as it is: wild, but flat under the roads, and hollow where the water runs. */
export function ground(era: Era, x: number, z: number): number {
  let y = wild(era, x, z), top = 0, sum = 0, lie = 0; const w = wet(era, x, z);
  for (const q of beds[era]) { const dx = q.x - x, dz = q.z - z, d = Math.sqrt(dx * dx + dz * dz), reach = q.w + 24; if (d > reach || (z < -60 && (q.x > HILL.cliff) !== (x > HILL.cliff)) /* one is above the cliff, the other below */) continue; const k = 1 - step(q.w + 7, reach, d); top = Math.max(top, k); const g = (k * k * k + 1e-6) / (1 + d * d * 0.05); sum += g; lie += g * (q.y - 0.4); }
  if (top > 0) y += (lie / sum - y) * top; return y * (1 - w) - 7 * w;
}
/** How far from the edge of the nearest road that lies on the land. */
export const beside = (era: Era, x: number, z: number): number => { let b = 1e9; for (const q of beds[era]) b = Math.min(b, Math.hypot(q.x - x, q.z - z) - q.w); return b; };

// The points of the three laps, y left out where the road simply lies on the land. Everything in the units of its own age.
export type P = [x: number, z: number, y?: number, w?: number];
export const LAPS = {
  stone: {
    meadow: [[3, 150, 0, 9], [-32, 150, 0, 9], [-62, 148.5, 0, 9], [-94, 141, 0, 8.5], [-117, 128, 0.2, 8], [-129, 114, 0.8, 7]] as P[],
    log: [[-131, 113, 0.8, 5.6], [-134, 78, 0.8, 5.6]] as P[],
    tar: [[-134, 79, 0.8, 7], [-134, 62, 0.4, 8], [-126, 42, 0.3, 8], [-115, 22, 0.3, 8], [-114, 2, 0.3, 8], [-124, -18, 0.3, 8], [-133, -36, 0.3, 7.5], [-134, -54, 0.2, 7]] as P[],
    tail: [[-134, -50, 0.4, 5.4], [-132.5, -66, 3, 5.4], [-126, -84, 8.6, 5.4], [-111, -100, 16, 5.6], [-90, -110, 23.6, 6], [-68, -114, 29, 6], [-54, -114, 30.2, 5.4]] as P[],
    rim: [[27.5, -109, 46, 9], [40, -110.5, 46, 9], [52, -121, 46, 7.5], [66, -132, 46, 7], [84, -135, 46, 7], [102, -128, 46, 7], [115, -114, 46, 7], [122, -96, 46, 7], [124, -80, 45, 7]] as P[],
    slide: [[124, -80, 45, 7], [121, -62, 39, 7], [110, -45, 31, 7.5], [95, -30, 23, 7.5], [79, -16, 14, 8], [65, -2, 6, 8], [57, 14, 2, 8], [58, 32, 0.8, 7.5], [68, 48, 0.8, 7], [82, 68, 0.9, 7], [96, 83, 0.45, 7.5], [111, 89.6, 0.36, 7.5]] as P[],
  },
  park: {
    lawn: [[3, 150, 0, 9], [-32, 150, 0, 9], [-62, 148, 0, 9], [-86, 142, 0, 8.5], [-101, 131, 0.4, 8], [-105, 119, 0.8, 7]] as P[],
    pier: [[-105, 121, 0.8, 6.5], [-107, 98, 0.8, 6.5], [-103, 75, 0.8, 6.5]] as P[],
    play: [[-103, 77, 0.8, 7], [-94, 59, 0.3, 8], [-74, 44, 0.2, 8], [-48, 32, 0.2, 8], [-24, 20, 0.3, 8], [-12, 4, 0.4, 8], [-14, -15, 0.6, 8], [-30, -31, 1, 8], [-56, -40, 1.6, 8], [-84, -47, 2.4, 8], [-104, -58, 3.4, 8]] as P[],
    bowl: [[-104, -58, 3.4, 8], [-118, -72, 4.6, 8.5], [-123, -92, 6, 9], [-115, -112, 7.6, 9], [-98, -125, 9, 8.5], [-76, -130, 10, 8]] as P[],
    foot: [[-76, -130, 10, 8], [-50, -129, 11, 8], [-22, -122, 13, 8], [4, -113, 14.6, 8], [24, -109, 15, 7]] as P[],
    terrace: [[27.5, -109, 46, 8], [40, -107.6, 46, 7.5], [50, -104.6, 46, 6.5], [57, -101, 46.6, 5.2]] as P[],
    market: [[140, -45.6, 15, 9], [158, -30, 14, 9.5], [172, -13, 11.6, 9], [178, 4, 7.6, 8.5], [174, 22, 3.6, 8], [165, 40, 1, 7.5], [156, 57, 0.4, 7.5], [150, 72, 0.2, 7.5]] as P[],
  },
  future: {
    ramp: [[3, 150, 0, 9], [-28, 150, 0.8, 9], [-56, 148, 4.4, 8.5], [-80, 142, 9, 8], [-104, 130, 14.6, 8], [-122, 112, 20, 8], [-133, 88, 25, 8], [-136, 62, 29, 8], [-133, 36, 32, 8], [-124, 12, 34, 8], [-106, -8, 36, 8], [-82, -19, 37, 8], [-56, -20, 37.4, 8], [-32, -8, 38, 7.5], [-12, 8, 38.4, 7], [6, 18, 38.6, 6], [22, 20, 38.8, 6], [42, 17, 39.4, 7], [62, 6, 41, 7.5], [76, -10, 43.6, 7.5], [82, -28, 46, 7], [82, -44, 46.2, 6]] as P[],
    deck: [[82, -134, 110, 6], [80, -148, 110, 7.5], [70, -160, 110, 8], [50, -165, 109.6, 8.5], [22, -161, 109, 9], [-8, -150, 108.4, 9], [-34, -133, 107.8, 8.5], [-51, -113, 107.2, 8], [-58, -99, 107, 7.5]] as P[],
    garden: [[-79, -36, 84, 10], [-84, -14, 84, 10], [-82, 8, 83.8, 10], [-72, 28, 83.4, 9], [-54, 42, 83, 9], [-34, 47, 82.6, 8.5], [-16, 49, 82.4, 8]] as P[],
    runway: [[24, 70, 0.6, 13], [56, 75, 0.6, 15], [84, 81, 0.5, 15], [100, 87, 0.4, 10.5], [111.6, 89.9, 0.2, 7.5]] as P[],
  },
  /** Through the mound and home. The oldest and the youngest age come in from the west, today from the north. */
  mound: [[112, 90, 0.2, 7.5], [128, 91, 0.2, 7.2], [141, 97, 0.2, 7.2], [148.5, 109, 0.2, 7.2], [150, 123, 0.2, 7.5]] as P[],
  station: [[150, 72, 0.2, 7.5], [147, 88, 0.2, 7.4], [147.5, 106, 0.2, 7.4], [150, 123, 0.2, 7.5]] as P[],
  home: [[150, 123, 0.2, 7.5], [147, 137, 0.2, 8], [136, 148, 0.2, 8.5], [120, 153, 0.2, 9], [96, 152.5, 0.2, 9], [66, 150.5, 0.1, 9], [36, 150, 0, 9], [3, 150, 0, 9]] as P[],
};
export const points = (era: Era, list: P[]): { p: V3; w: number }[] => list.map(([x, z, y, w]) => ({ p: [x, y ?? wild(era, x, z) + 0.4, z], w: w ?? 8 }));

/** The neck of the long-neck: middle line of the pole one runs up (its back is at 30, its forehead at 58). */
export const NECK: V3[] = [[-57, 23, -114], [-42, 23, -114], [-27, 27, -114], [-18.5, 36.5, -114], [-12, 45.5, -113.4], [-2, 50.6, -112], [11, 51.4, -110.4]], NECK_R = 7;
/** Across the crater on what floats in it. */
export const SLABS: V3[] = [[71.5, 0, -98], [93, 0, -96]];
/** Through the telescope: in at the back, out at the lens. */
export const SCOPE = { from: [57, 46.6, -101] as V3, to: [100, 60, -70] as V3 };
/** The sky lift: middle line of the glass tube. A tight bend at the bottom, a wide one at the top: at 200 cc whoever goes over a tight one lands on the ceiling. */
export const LIFT: V3[] = [[82, 57.2, -43], [82, 57.2, -50], [82, 62.4, -65.6], [82, 76, -75], [82, 89.9, -80.9], [82, 102.7, -90.8], [82, 112.6, -103.6], [82, 118.8, -118.6], [82, 121, -135]], LIFT_R = 11;
/** Swans on the lake, and the two jetties. */
export const BOATS: V3[] = [[-64.6, 0.7, 100.4], [-62.4, 0.7, 82.8]], JETTY: P[][] = [[[-52, 146, 0.1, 5], [-60, 135, 0.6, 4.4], [-64.5, 128, 1, 4.2]], [[-58, 68.5, 0.8, 4.6], [-54, 56, 0.5, 4.8], [-47, 40, 0.3, 5.4]]];
export const node = (x: number, y: number, z: number, w: number, more: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...more });
/** A motion written in the units of its own age. */
export const here = (era: Era, m: Motion): Motion => (t, p, q, c) => { m(t, p, q, c); p.x += AT[era][0]; p.y += AT[era][1]; p.z += AT[era][2]; };
