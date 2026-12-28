// 2:59 AM, the numbers: how the night stops, and where everything is that the front does not have. No shapes here.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { onBed } from './threeam_bed.ts';
import { DIAL, FRIDGE, Pen, ease, flight, islandSpot, keys, mix, node, outPts, whirl, sinkAt } from './threeam_plan.ts';

// ---------------------------------------------------------------------------------------------------------------- the clock on the wall
/** Race time until the final lap begins; from then on it runs out within a moment and stands still. `period` / `phase`: it stops the next time a rhythm is at that place. */
export function still(t: number, c: MotionContext, period = 0, phase = 0): number {
  if (c.finalT < 0) return t; const t0 = t - c.finalT, first = t0 + 1.2, rest = period ? (((phase * period - first) % period) + period) % period : 0, d = 2 * (1.2 + rest), u = Math.min(1, c.finalT / d); return t0 + d * u * (1 - u / 2);
}
/** And this is what the furniture is told: it is later than one thinks, and getting earlier. */
export const LATE = 900;
export const earlier = (t: number, c: MotionContext): number => LATE - still(t, c);
/** How far the kitchen has come apart, by the furniture's clock. It draws together again, one tick after the other, and never quite gets there. */
export const apart = (t: number, _c: MotionContext, delay = 0): number => { const x = LATE - t, n = Math.floor(x), s = n + ease((x - n) * 2.6); return mix(1, 0.4, ease((s - 6 - delay * 4) / 80)); };
/** 1 when the final lap has settled in. */
export const stuck = (c: MotionContext, from = 0, dur = 3): number => (c.finalT < 0 ? 0 : ease((c.finalT - from) / dur));

// ---------------------------------------------------------------------------------------------------------------- the sink fills from its drain
const S = sinkAt(); export const DRAIN: V3 = [S.x, -12, S.z];
/** The new pipe: down from the doorstep and out over the water. */
export const pipe: { p: V3; w: number }[] = [[-176, -0.4, -78], [-184, -1.7, -78], [-196, -5.2, -77.7], [-208, -9.2, -76.9], [-216, -11.4, -76.2]].map((p) => ({ p: p as V3, w: 6 }));
/** Over the strainer to where the water comes up. */
export const toJet: { p: V3; w: number }[] = [[-216, -11.4, -76.2], [-223, -12, -77], [-230, -12, -80], [-236.4, -12, -85.4], [-240.6, -12, -92]].map((p) => ({ p: p as V3, w: 6 }));
/** Straight on: into the stream, which runs up and out today. */
export const toStream: { p: V3; w: number }[] = [[-216, -11.4, -76.2], [-224, -12, -74.6], [-233, -12.05, -73.2], [-242, -12, -72.5]].map((p) => ({ p: p as V3, w: 6 }));
/** Up the jet, once over everything, and in at the cupboard's door. */
export const JET: { path: V3[]; time: number } = { time: 2.3, path: [[-241.4, -2, -95], [-240.4, 14, -98.4], [-236.5, 30, -103], [-227.5, 40.5, -107], [-215, 43, -106], [-204.6, 38, -99], [-198.4, 30, -88.6], [-196, 23.6, -77.6]] };
export const door = whirl(0).p;

// ---------------------------------------------------------------------------------------------------------------- the mountain of kibble, the blanket, the kick
/** From the middle of the bowl over its far rim. */
export const HEAP: { p: V3; w: number }[] = [[-160, 22.55, -9], [-153, 23.4, -9], [-145, 25.8, -9], [-138, 28.4, -9], [-131.4, 31, -9]].map((p, i) => ({ p: p as V3, w: [9, 8.6, 8, 7.4, 7][i] }));
/** It leans `LEAN` degrees into its bend, and that far it leans already where it reaches the island: from HEM to OVER (x on the island) it goes on over the edge, slower than on the front, and never stands up in between. */
const RAD = Math.PI / 180, LEAN = 14, HEM = -68, OVER = -30;
export const spot = (x: number): { p: V3; up: V3 } => islandSpot(x, keys([[HEM, 90 - LEAN], [OVER, 0]], x), OVER, 0);
export const islandPts = (from: number, to: number, every = 4): { p: V3; w: number; up: V3 }[] => { const n = Math.max(1, Math.round((from - to) / every)); return Array.from({ length: n + 1 }, (_, i) => ({ ...spot(mix(from, to, i / n)), w: mix(5.4, 6.8, ease((mix(from, to, i / n) + 44) / -20)) })); };
/** The blanket: from the sleeper's knees up, and in one bend to the right round the foot of the bed onto the island. */
export const KNEES = -104, SUMMIT = 0.83; const J = spot(HEM).p, R = J[2] - onBed(0)[2], RUN = J[0] - R - KNEES, LONG = RUN + (R * Math.PI) / 2;
const blanketAt = (s: number): { p: V3; w: number; up: V3 } => {
  const a = Math.max(0, s - RUN) / R, top = SUMMIT * LONG, down = Math.max(0, s - top) / (LONG - top), y1 = J[1] + 0.0525 * (LONG - top), b = LEAN * RAD * ease((s - 8) / 26);
  return { p: [s < RUN ? KNEES + s : J[0] - R * (1 - Math.sin(a)), mix(onBed(-73 - KNEES)[1] + 0.35, y1, ease(s / top)) - (y1 - J[1]) * down * down, J[2] - R * Math.cos(a)], w: mix(7.2, 6.8, ease(s / 20)), up: [-Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)] };
};
export const BLANKET = Array.from({ length: 17 }, (_, i) => (i < 16 ? blanketAt((LONG * i) / 16) : { ...spot(HEM), w: 6.8 }));
/** The feet stick out on either side of it. */
export const FEET: [number, number] = [-11.8, 14.6];
/** Whoever has fallen off the blanket to the left is thrown back onto it. The other foot kicks higher: to where falling goes up. */
export const KICK: { at: V3; size: V3; path: V3[]; time: number } = { at: [-83, 24.4, -21.4], size: [11, 6.4, 7.4], time: 1.15, path: [[-78, 31, -20.4], [-71, 38, -17], [-64.4, 40.4, -10], [-60, 39, -1.6], [-57.6, 35.4, 5]] };
export const KICK2: { from: V3; at: V3; size: V3; path: V3[]; time: number } = { from: [-86, 28, 2], at: [-83, 31, 4.8], size: [11, 21, 7.6], time: 1.3, path: flight([-86, 28, 2], [11, 3, 4.6], [-62.6, 51, 23], [0.6, 5, 13], 3) };
/** On the worktop overhead, in its own coordinates, and where it lets go of us (z). */
export const UPTHERE: [number, number][] = [[-1, 90], [8, 91.4], [16, 93], [26, 95.2], [34, 97], [43, 99]]; export const LETGO = 62;
/** There, down is down again: over the edge of the worktop and onto the tray before the bell. */
export const OFF: V3 = [-60.9, 54, 60], DOWN: V3[] = [[-61, 49.4, 70], [-60.6, 41, 80], [-59.6, 28.6, 91], [-58.2, 16.4, 102], [-57.2, 9.6, 112]];

// ---------------------------------------------------------------------------------------------------------------- the clock
/** The second hand: from VI through the middle to XII. On the clock's dial, `a` as in the front (against the clock). */
export const SECOND = 186;
const [cx, cy, cz] = DIAL.c; export const HAND = 0.34;
export const secondPts = (): Pen => { const T = 14, h = (SECOND * Math.PI) / 180, w = h + Math.PI / 2; const P = new Pen([cx - Math.sin(h) * (12 + T) - Math.sin(w) * T, cy, cz - Math.cos(h) * (12 + T) - Math.cos(w) * T], SECOND + 90, 4); return P.turn(T, -90, cy + HAND, 2.7, 5).go(24, cy + HAND, 2.7).turn(T, -96, cy, 3, 5); };
/** The fridge's cable has a loose end today. It hangs down to the road, and goes up from there. */
export const TAIL: V3[] = [[-59, 15.2, 164], [-57.4, 12.8, 157], [-56.4, 10.8, 150]];
/** A leap from the hand that lies there like a springboard, onto the bell, and in at the window. */
export const BOARD: V3[] = [[-77, 12.02, 136], [-72, 12.5, 136], [-67.6, 13.2, 136]]; export const GONG: V3 = [-56.6, 15.8, 135.4];

// ---------------------------------------------------------------------------------------------------------------- milk
/** What stands in the air on the last lap: from the threshold of the fridge to the kitchen floor. Each: middle of the top, radius. */
export const MILK: { at: V3; r: number }[] = [[58.5, 19.2, 101, 10.6], [64.5, 16.2, 79, 8], [70.5, 13.1, 57.5, 8], [76.5, 10, 36, 8], [82.5, 6.9, 14, 8], [88, 3.8, -8, 8]].map(([x, y, z, r]) => ({ at: [x, y, z] as V3, r }));
export const PORCH = FRIDGE.y;

export const ringBack = (pts: { p: V3; w: number }[]): RouteNode[] => pts.map((q) => node(q.p, q.w));
export const outBack = (): { p: V3; w: number; up?: V3 }[] => outPts().reverse();
export const bedPt = (t: number, q = 0): V3 => onBed(t, q, 0.1);
