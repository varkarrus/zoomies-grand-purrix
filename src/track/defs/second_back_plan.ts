// MIDNIGHT SNACK, part 1: the numbers. Everything that is not here is where it is in the morning (second_plan.ts).
import type { V3 } from '../../core/types.ts';
import { FLUE, inKitchen, KITCHEN, MEADOW, RAD, SHAFT } from './second_plan.ts';

/** The stairs of the cellar have been taken out for the night: three shelves instead. Distances along the cellar from its doors in the grass, as in the morning; heights of what one stands on. */
export const LADDER = { bare: [6.4, 100], floor: -24, one: { at: 57, y: -15.6 }, two: { at: 33.2, y: -6.4 } } as const;
/** The terraces in the lower part of the hill. `d` = distance from the cellar doors, uphill: where its wall stands and where the slope has caught up with it; `right` = how wide it is towards the gully, where the cable needs room. */
export const TERRACES = [{ d: 14, end: 32, y: 15.5, right: 15.6 }, { d: 44, end: 64, y: 28, right: 8.4 }] as const;
/** The jelly on the first terrace, along the hill and off its middle; it throws one onto the second. */
export const MOONJELLY = { d: 25, off: 3, power: 42 } as const;
/** The cable that brings the cheeses back up at night. It starts flat, a hop above the first terrace, or the fast ones fly over it. */
export const WINCH: V3[] = [[-167.6, 16.2, 14.4], [-166, 16.2, 10.6], [-164.4, 16.3, 6.8], [-162, 17.7, 2.2], [-158.4, 19.9, -1.6], [-152, 24, -5.4], [-144.7, 30.8, -12.6], [-136.2, 38, -18.4], [-126.5, 44.4, -21.7], [-116, 49.6, -24.1], [-105, 54.2, -26.2], [-94, 58.4, -28.8], [-83, 62, -32.1], [-72, 65.2, -35.9], [-61, 67.9, -39.8], [-52, 69.6, -42]];
/** The way into the chimney: planks that leave the path over the roof 32 units before its end, pass the stack on its south side, swing out over the east side of the hill and come back to the mouth from behind,
 *  heading the way flue and kitchen go on. Arcs of 50 (to the right), 40 and 20 (to the left); a tenth uphill. Up to the fifth point it lies on the path, a finger above it. */
export const RAMP: V3[] = [[16.3, 79.01, -63.8], [22.7, 79.64, -61], [28.7, 80.22, -57.4], [34, 80.71, -53], [38.5, 81.07, -48.3], [42.5, 81.6, -42.6], [46.2, 82.18, -36.7], [49.9, 82.81, -30.7], [53.6, 83.45, -24.8], [57.3, 84.09, -19.5], [62, 84.73, -14.4], [67.5, 85.36, -10.3], [73.3, 86, -6.4], [79.1, 86.64, -2.5], [84.9, 87.28, 1.4], [91.4, 87.91, 3.9], [97.8, 88.55, 4.2], [104.5, 89.19, 2.3], [110.2, 89.83, -1.8], [114.1, 90.46, -7.5], [115.9, 91.1, -14.3], [115.5, 91.74, -20.7], [112.8, 92.38, -27.2], [108.1, 93.01, -32.3], [101.9, 93.65, -35.6], [95.6, 94.26, -36.6], [88.7, 94.5, -35.5], [81.6, 94.5, -32]];
/** Its half width (narrowest where it squeezes past the stones, wider where it begins and in the great bend); how far along it leaves the path, so that it has a railing on the left as well; where the one on the right begins; and how far from its end (in the morning its beginning) the path has to make room for it. */
export const PLANKS = { w: [9.6, 9.2, 8.6, 8, 7.5, 7.4, 7.4, 7.4, 7.4, 7.4, 7.4, 7.4, 7.6, 8, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.2, 7.8, 7.4, 7.4], free: 33, right: 1.5, room: 52 } as const;
/** What is left of the path beyond that: for claws, to the foot of the rope. It starts in the direction the path ends in and a finger lower, or there is a step across the way. */
export const LINK: V3[] = [[MEADOW[0][0], MEADOW[0][1] - 0.1, MEADOW[0][2]], [47.6, 81.05, -51.4], [57.5, 80.9, -47.6], [64.6, 80.4, -42.6], [68.6, 80, -37.4]];
/** The rope on the chimney, for claws: which way one runs at it (degrees), how far from the middle its face stands, from where to where it goes. */
export const POST = { yaw: 30, face: 11.2, w: 13, y0: 75, top: 94.4 } as const;
/** Everybody within this box over the mouth goes down, whatever he is doing there: it is wider than the stones, begins below their upper edge and ends higher than anybody leaps. */
export const MOUTH = { half: 10.8, y0: 89.5, y1: 114 } as const;
/** Down the chimney, round the bend and out over the rings of the range. All the way down it leans a little towards where it comes out: on the plumb line nobody could say which way a cat is heading, and the camera swings round and back. */
export const DIVE: V3[] = [...[95.2, 88, 60, 45].map((y): V3 => { const d = 4 - 0.13 * (95.2 - y), a = KITCHEN.yaw * RAD; return [FLUE.x + Math.sin(a) * d, y, FLUE.z + Math.cos(a) * d]; }), inKitchen([0, 9.6, 151]), inKitchen([0, 6.5, 143]), inKitchen([0, 6.1, 134])];
/** Down with the dishes: a place in the shaft, `u` from its middle towards the kitchen; and what the dumb waiter does with whoever steps in. */
export const inShaft = (u: number, y: number): V3 => [SHAFT.at[0] + Math.sin(SHAFT.yaw * RAD) * u, y, SHAFT.at[2] + Math.cos(SHAFT.yaw * RAD) * u];
export const DISHES: V3[] = [inShaft(0.4, 24), inShaft(0.2, 12), inShaft(-1.2, 6.4), inShaft(-4.6, 4.2), [-71.4, 3.6, 3.4], [-68.6, 3.6, -3.2], [-62, 3.6, -8.4]];
/** The breadboard that leads up out of the kitchen: its foot and its upper edge, in the coordinates of the kitchen. */
export const BOARD = { z0: 9, z1: -4.2, h: 3.3 } as const;
/** The sausages, the other way: caught off the breadboard, let go of over the pantry. */
export const LINKS: V3[] = [inKitchen([-5.5, 6.4, -6]), [-79.6, 34.4, 46.6], [-92, 34.6, 42.6], [-102, 34, 34.4], [-107.4, 32.6, 22], [-108.4, 31, 9], [-107.4, 26.4, -3], [-104.6, 22, -14.6], [-99.4, 18.6, -25], [-92, 15.4, -33], [-83, 13, -38]];
/** The Big One stands in a hole in the pantry wall, like a stone before a cave. How far along the pantry, how large, and where the wall is open. */
export const BIG = { s: 15.6, r: 7.4, w: 4.4, off: 10.4, door: [5.4, 25.8] } as const;
/** What was behind it all the time: down into the flour store under the shaft of the dumb waiter, and by a passage back into the hall. */
export const BEHIND: V3[] = [[-95.4, 10, -30.6], [-85.4, 8.6, -35.4], [-72.4, 7.3, -33.8], [-62.6, 5.7, -26], [-55, 3.5, -19.4], [-42, 3.5, -11.2], [-30.6, 3.4, -4.2], [-22, 3.1, 2.4], [-14.4, 3.04, 10.6], [-8.4, 3, 20], [-5, 3, 33]];
/** The flour store: its corners on the far side of the passage, where it is open towards that (distances along it), floor and ceiling. */
export const STOREROOM = { corners: [[-57, 2.6], [-83, 16.2], [-83, -10]] as [number, number][], open: [7, 24], y: 3.5, top: 18 } as const;
/** Where the hedge in the garden goes on, round the end of the pond: whoever starts here would otherwise paddle across. */
export const HEDGE: V3[] = [[105, 0, 136], [110, 0, 140.4], [110.8, 0, 146.6], [107, 0, 151.4], [100, 0, 153.4]];
/** Where the passage comes out in the hall, along the hall. */
export const OUTLET = [54.5, 80.5] as const;
