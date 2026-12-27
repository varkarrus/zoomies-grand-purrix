// MIST OPPORTUNITY, part 1: the plan. What lies elsewhere than on the front, and how the land makes room for it. All the rest is in barley_plan.ts.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { BARLEY, from, ground, HOPS, LOW, RACE, smooth, W } from './barley_plan.ts';

/** The road up the hill, laid as on the front: it ends where the bales begin. */
export const HILL: V3[] = [...BARLEY.slice(0, 11), [-36.8, 41, 32], [-34.3, 39.8, 40.4]];
/** Low road and hops are where they were. The race begins a little further east: there the road round the mill runs into it. */
export const VALLEY = LOW, GARDEN = HOPS, BED: V3[] = [...RACE.filter(([x]) => x > -110), [-112, 47, -104]];
/** From the end of the farm yard once round the mill and down into the dry race. */
export const ROUNDABOUT: V3[] = [[-152, 64, -76], [-166, 63.2, -74.8], [-182, 60.6, -78.4], [-195, 57, -88.6], [-200, 53.4, -104], [-195, 50.2, -118.6], [-181, 48, -127.4], [-164, 47.1, -127.6], [-147, 46.8, -121], [-130, 46.8, -110.6], [-112, 47, -104]];
/** Where the miller lives now: inside of the bend, so that nobody can cut it. */
export const MILLER = { at: [-181, 45.4, -101.5] as V3, rot: 90, w: 20, d: 14 } as const;
/** Planks from the edge of the farm road up to the top of the wheel, and what the wheel does with whoever leaps into it. */
export const PLANKS: V3[] = [[-102, 64.02, -81.2], [-110, 64.5, -82.2], [-119, 66, -84.2], [-128, 67.4, -87]];
export const DOWN: V3[] = [[-146, 69.4, -95.4], [-156, 68, -101.2], [-164.6, 64.4, -103.4], [-168.8, 58, -104], [-167, 51.8, -104], [-160.6, 48.2, -104], [-150, 46.9, -104.2], [-140, 47, -104.6]];

/** The stairs of bales, along one straight line: `Q` = its beginning on the low road, `YAW` = the way up, faces = how far along it the steps are, tops = how high. The third step is the hill. */
const Q: V3 = [4, 0, 107]; export const YAW = 209.74;
export const STAIRS = { faces: [10, 43, 76], tops: [15, 27, 39.4], half: 11.5, pad: 21, long: 13 } as const;
/** A place on that line, `s` along it, `off` to the right, at height `y`. */
export const onStairs = (s: number, off = 0, y = 0): V3 => from([Q[0], y, Q[2]], YAW, s, off);

/** Boards that make the two leaps over the roofs shorter than they were: [end at the hops, lip] and how far the porch of the barn has grown. */
export const JETTY: [V3, V3] = [[179, 27.7, 97.2], [165.8, 29.2, 93]], PORCH = 5.5;
/** Over the lowest terrace down to the road; from the road onto the belt. */
export const LEDGE: V3[] = [[200, 37.6, 62.4], [201.8, 36.4, 70], [201.6, 35, 78], [198, 33.4, 86], [191.4, 31.3, 91.8], [184, 29.2, 94.6]], CHUTE: V3[] = [[194, 30.7, 98], [187.4, 29.9, 101.4], [180.4, 29.24, 104.9]];

/** The rope the empty churns go home on: from the bend round the pond over the water and the stairs, up to the end of the barley. */
export const EMPTIES: V3[] = [[86.4, 3.4, 94], [85.6, 4.2, 101], [81.4, 7, 110.4], [74, 11.8, 117], [63, 17.5, 118], [49, 22.5, 113.4], [34, 27.5, 105.2], [18, 33, 94.8], [2, 38, 82], [-13, 42.4, 67.6], [-26, 45.4, 52.6], [-34.6, 45.8, 39], [-37, 45, 29]];
/** Flags from the roof of the other barn through the belfry, round over the market and down to the green. */
export const FLAGS: V3[] = [[139, 23.7, 90.6], [133, 22.4, 88.8], [127, 22.6, 85.8], [120.4, 25.2, 79.8], [113, 28.4, 70], [102.6, 31.2, 57.4], [86, 33.2, 42.4], [72, 33.9, 30.4], [64.4, 34, 26.6], [57, 33.9, 25.2], [51.6, 32.8, 27.8], [49, 29.6, 35], [51.6, 24.4, 43.6], [57.6, 18.8, 51.6], [65.8, 13, 59], [75, 7.6, 66.2], [82.4, 4, 73]];

type P5 = readonly [number, number, number];
const loop: P5[] = G.curve(ROUNDABOUT.map((p) => ({ p })), { step: 3 }).map((f) => [f.pos.x, f.pos.y, f.pos.z] as const);
/** Whether a place lies in the bend, on the miller's side of the road. */
const inside = (x: number, z: number): boolean => { let c = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const [a, , b] = loop[i], [u, , v] = loop[j]; if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) c = !c; } return c; };
/** The ground: an embankment that carries the road round the mill, a bank with trees outside of it, a yard inside of it, and a cutting for the stairs. */
export function lie(x: number, z: number): number {
  let y = ground(x, z);
  if (x < -96 && z < 0) {
    let d = 1e9, h = 0; for (let i = 1; i < loop.length; i++) { const [a, b, c] = loop[i - 1], [u, v, w] = loop[i], t = Math.max(0, Math.min(1, ((x - a) * (u - a) + (z - c) * (w - c)) / ((u - a) ** 2 + (w - c) ** 2))), e = Math.hypot(x - a - (u - a) * t, z - c - (w - c) * t); if (e < d) { d = e; h = b + (v - b) * t; } }
    if (x < -108 && z < -93 && z > -124) y = Math.max(y, 45.4);
    y = Math.min(Math.max(y, h - 0.6 - 1.7 * Math.max(0, d - W - 2.5)), h - 0.6 + 0.4 * Math.max(0, d - W - 2));
    if (!inside(x, z)) y = Math.max(y, h - 0.6 + Math.min(9, 0.42 * Math.max(0, d - W - 3)) - 1.3 * Math.max(0, d - 42) - 60 * smooth(-146, -126, x));
  }
  const dx = x - Q[0], dz = z - Q[2], a = YAW * Math.PI / 180, s = dx * Math.sin(a) + dz * Math.cos(a), off = Math.abs(-dx * Math.cos(a) + dz * Math.sin(a));
  if (off < 40 && s > 6 && s < 82) y = Math.min(y, (s < STAIRS.faces[1] ? STAIRS.tops[0] : STAIRS.tops[1]) - 2 + 2 * Math.max(0, off - STAIRS.half - 1.5) + 40 * smooth(78, 82, s));
  return y;
}
