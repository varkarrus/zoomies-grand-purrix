// TUMBLE DRY, the numbers: where the new roads run, and the storm that blows there.
import type { MotionContext, V3 } from '../../core/types.ts';
import { FOUNTAIN } from './washday_low.ts';
import { arc, line, rightOf, type XZ } from './washday_town.ts';

/** The storm drain: middle line, floor, half-width, where the vault begins and where the light is again. */
export const DRAIN = { z: 21.2, y: -12, w: 7, x0: -40, x1: 160 } as const;
/** The overflow of the wash-house: from the end of the bend a flume through the belvedere, down under the houses. */
export const FLUME = { C: [-56, 50.2] as XZ, R: 29, z0: 54.5, w: 6.2 } as const;
/** Depth of the flume after `s` units: rounds over the edge, drops at thirty degrees, flattens out inside the drain. */
const LONG = FLUME.z0 - FLUME.C[1] + (Math.PI / 2) * FLUME.R + 27, IN = 13, OUT = 15, STEEP = (20.5 - DRAIN.y) / (LONG - (IN + OUT) / 2);
const sink = (s: number): number => { const a = Math.min(s, IN), b = Math.min(Math.max(0, s - IN), LONG - IN - OUT), c = Math.min(OUT, Math.max(0, s - LONG + OUT)); return 20.5 - STEEP * ((a * a) / (2 * IN) + b + c - (c * c) / (2 * OUT)); };
const ease = (x: number): number => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** Nodes down the flume, every `every` units, until x = -30. */
export function flume(every: number, w: number = FLUME.w): { p: V3; w: number; bank: number }[] {
  const { C, R, z0 } = FLUME, S = z0 - C[1], A = (Math.PI / 2) * R, n = Math.round(LONG / every); return Array.from({ length: n + 1 }, (_, i) => { const s = (LONG * i) / n, y = sink(s), bank = 14 * ease((s - 5) / 13) * ease((LONG - 22 - s) / 13); // leans into the bend
    if (s < S) return { p: [C[0] - R, y, z0 - s] as V3, w, bank }; if (s < S + A) { const a = (s - S) / R; return { p: [C[0] - Math.cos(a) * R, y, C[1] - Math.sin(a) * R] as V3, w, bank }; } return { p: [C[0] + s - S - A, y, C[1] - R] as V3, w, bank }; });
}
/** Out of the drain, round the outside of the church square with the whole sea on the right, and home along the wall. */
export const SEA_C: XZ = [160, (DRAIN.z - 34) / 2], SEA_R = (DRAIN.z + 34) / 2;
export const seaBend = (w: number, every = 8): { p: V3; w: number }[] => [...line([154, DRAIN.y, DRAIN.z], [160, DRAIN.y + 0.3, DRAIN.z], w), ...arc(SEA_C, SEA_R, 90, 270, DRAIN.y + 0.3, 0.05, w, every).slice(1)];
/** A place on it: heading in degrees, distance to the right of the middle. */
export const seaAt = (yaw: number, right = 0): V3 => { const q = rightOf(yaw), r = SEA_R + right; return [SEA_C[0] + q[0] * r, DRAIN.y + 0.3 + ((yaw - 90) / 180) * (-DRAIN.y - 0.25), SEA_C[1] + q[1] * r]; };
/** From the finishing line round the golden fish to the foot of the steps. */
export const firstBend = (w: number): { p: V3; w: number }[] => arc(FOUNTAIN, 30, 270, 360, 0.06, 0.06, w);

/** The edge from which the storm takes over, and the two columns: [from z, to z, from y, to y, lift]. */
export const LIP = { z: 50, y: 14.2 } as const, PIT = 9;
export const COLUMNS: [number, number, number, number, number][] = [[49, 80, 6, 46, 32], [98, 139, 37, 64, 15]];
/** Over the lane, over the market: what has been stretched there against the rain, and carries. [z, y] from edge to edge */
export const TARPS: [XZ, XZ][] = [[[77, 35.8], [95.3, 37.55]], [[120.9, 42.05], [138.9, 52.3]]];
/** And the long one that comes down on the steps, a little to the right: [z, y] of its folds, and from x to x. */
export const RUG: XZ[] = [[-1.9, 0.12], [0, 0.78], [15.7, 8.16], [17.2, 8.3], [31, 8.22], [39, 10.85]], RUG_X = [-15.4, -3.6] as const;
/** The three sheets that become ramps, [z, y] of the hem and [z, y] of the line: off the planks, over lane and long roof, over the market onto the pier. */
export const SHEETS: [number, number, number, number][] = [[40, 11.4, 77, 35.6], [78, 36.3, 112, 49.6], [113.5, 50.1, 148.9, 60.1]];
/** Seconds into the last lap until the sheets stand out straight. */
export const READY = 1.6;
export const gust = (c: MotionContext): number => { return c.finalT < 0 ? 0 : ease(c.finalT / READY); };
