// Second Opinion, part 1: the plan. The lap runs through the rooms of vet_plan.ts the other way; what is measured here is only there at night.
//
// THE LAP (brackets: height of the road)
//   car park (0), into the carrier, down the ramp to the cellar (-17), UP the laundry chute (14), over the cages (22), the CRANK BED throws one through the skylight,
//   over the ROOFS (60, 56), in by another skylight, medicine shelves (23, 15), the ruler, the table (8), scales, corridor, waiting room, front door.
// On the last lap he has got his cone back, and between the corridor and the car park there is a hole in the wall in the shape of somebody happy.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import { CAGES, Lane } from './vet_plan.ts';

/** The chute again, but its upper end is at the height of the shelf in front of it, so that one runs out of it and not against it. */
export const SHAFT_UP: V3[] = [[106, 24.05, 88], [106, 22.6, 98], [108.6, 15.6, 113], [119, 4, 130], [134, -4.6, 141], [148, -7, 145.4], [158, -7, 146]];
/** Where the floor of it is, in degrees: a pipe that bends turns a little about itself. */
export const floorOf = (s: number): number => Math.min(30, Math.max(0, (s - 9) * 0.42));

/** Up the mattress and on to the cages. The front's goes under the edge of their top, which nobody minds on the way down; this one lies over it. */
export const STACK_UP = new Lane([106, CAGES, 26], 0, 11).go(32).go(4, { dy: 0.15 }).go(4, { dy: -0.2, w: 10.4 }).go(4, { dy: -1.5, w: 9.8 }).go(4, { dy: -2.05, w: 9.2 }).go(4, { dy: -2, w: 8.6 }).go(4, { dy: -1.7, w: 8 }).go(4, { dy: -0.6 }).go(4, { dy: -0.1 });

/** The bed whose head end can be cranked up, and what happens to whoever stands on it. */
export const BED: V3 = [106, 22, 32];
export const TOSS: V3[] = [[106, 29, 30], [106, 47, 22], [105.4, 62, 10], [104, 68, -7], [100, 60.2, -20.5]];
/** The hole in the ceiling of the ward, and the one in the ceiling of the treatment room: x0, x1, z0, z1. */
export const SKY1 = { x0: 94, x1: 118, z0: 3, z1: 33 } as const, SKY2 = { x0: -28, x1: 5, z0: -49, z1: -21.2 } as const;
/** Over the roofs: the ward's, a leap across the corridor, and the treatment room's. */
export const ROOF_A = new Lane([102, 60, -18.5], -128, 9).go(8).mark('roof').turn(-38, 40).go(12).mark('gap');
export const ROOF_B = new Lane([40, 56.5, ROOF_A.end[2]], -90, 9).go(35);
/** From the first shelf down to the table: a ruler. Thirty centimetres, and every one of them slippery. */
export const RULER = new Lane([-114, 14.97, -60.4], 180, 6).go(2.6, { dy: -0.5 }).go(15.6, { dy: -6 }).go(5, { dy: -0.46 });
/** The flex of the operating lamp: from the second roof through the skylight, over the bath and along the table. */
export const FLEX: V3[] = [[9, 57.8, -34.2], [1, 57.9, -34.6], [-9, 56.2, -35.6], [-21, 51.4, -39.4], [-38, 43.4, -49.6], [-58, 35.6, -59], [-80, 29, -63], [-98, 22.8, -71.6], [-104.4, 18, -86], [-99, 14.4, -101], [-87, 12.3, -109.5]];
/** Where samples go: a glass pipe out of the cellar, through the wall and the linen, and into the ward. */
export const SAMPLES: V3[] = [[172.5, -12.6, 130], [172.5, 6, 121.5], [168, 24, 114], [157, 36.6, 105], [144, 41.6, 96], [128, 37.4, 83], [115, 28.6, 68], [107.6, 22.6, 55]];
/** The lift works. It is weighed out for one cat and thirty kilos of biscuits, and the biscuits are gone. */
export const LIFT: V3[] = [[56, 9, -7.6], [56, 28, -7.4], [55, 43, -5], [46, 48.6, 3], [33, 45.4, 14], [19, 38, 25]];
export const LID = 37.6;
export const TILES = new Lane([16, LID, 26.8], -60, 8.5).go(40).turn(-90, 40).go(5).go(19, { dy: 4 }).mark('gutter');
/** The way home on the last lap: he cannot see where he is going, so he goes straight on. */
export const HOLE = { w: 25, h: 20.6 } as const;
export const HAPPY = new Lane([32, 0, 26], 0, 8).go(5).turn(40, 32).go(50).turn(-40, 32).go(6).mark('wall').go(20).turn(-90, 35);
export const WALL_X = HAPPY.at('wall')[0];
/** The rail the drips hang on, from the end of the table to the door of the corridor. */
export const DRIPS: V3[] = [[-31, 10.6, -120.6], [-24, 11.9, -122], [6, 10, -122], [24, 10, -117], [36.5, 10, -104.5], [42, 10, -86], [42, 10, -50], [42, 10, -30], [41, 9.6, -18], [38.4, 8.8, -9]];

// ----------------------------------------------------------------------------------------------------- clocks

/** Seconds into the last lap from which on the wall is only paper. No leader is there before that, at any speed. */
export const SETTLED = 19;
/** Seconds since the first cat of the last lap came along the corridor and he set off in front of it, or -1. */
export const off = (t: number, c: MotionContext): number => (c.finalT >= 0 ? F.since(t, c, 'off he goes') : -1);
/** How long he needs from the corridor to the wall, and how fast he is. */
export const DASH = { from: [32, 0, -26] as V3, speed: 54 } as const;
