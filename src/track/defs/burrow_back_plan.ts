// ANT MISBEHAVIN', the plan: what the Backside adds to Backyard Burrow's places (burrow_plan.ts). Numbers only, no geometry.
//
// Deeper than the front ever goes: the geyser's shaft runs on under the lake, bends, and comes out at the moles' hot spring. From there the lift goes up, and everything after that is the front, the other way round.
import { clamp01, lerp, smooth } from '../../core/math.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import { CHUTE, FOSSIL, LAKE, NURSERY, PANTRY, SEAM, SHAFT, TRESTLE, lane, nodes } from './burrow_plan.ts';
import type { Hall } from './burrow_rock.ts';
import type { Lane } from './burrow_plan.ts';

const RAD = Math.PI / 180;
/** The lip of the geyser: a rounded edge of this radius all the way round, sticky, so that everybody tips over it the same way. */
export const LIP = 10;
/** How deep the shaft goes straight down, how wide its bend is, and how far it goes on level after that. */
const DEEP = { y: -172, bend: 36, on: 10 };
/** Its middle line. One comes over the lawn towards -x, runs down the near wall, and that wall turns into the floor. */
export const DIVE: V3[] = [[SHAFT.x, -LIP, SHAFT.z], [SHAFT.x, -50, SHAFT.z], [SHAFT.x, -90, SHAFT.z], [SHAFT.x, -130, SHAFT.z], [SHAFT.x, DEEP.y, SHAFT.z],
  ...[12, 24, 36, 48, 60, 72, 84, 90].map((a): V3 => [SHAFT.x - DEEP.bend * (1 - Math.cos(a * RAD)), DEEP.y - DEEP.bend * Math.sin(a * RAD), SHAFT.z]), [SHAFT.x - DEEP.bend - DEEP.on, DEEP.y - DEEP.bend, SHAFT.z]];
/** Where it lets go: the floor at its end. */
const END = { x: SHAFT.x - DEEP.bend - DEEP.on, y: DEEP.y - DEEP.bend - SHAFT.r, z: SHAFT.z };

/** The moles' hot spring: once round the terraces, to the lift. */
export const SPRING: Hall = { x0: -66, x1: 40, z0: 8, z1: 118, y: END.y, top: END.y + 50 };
export const BATH = lane([[END.x + 2, END.y, END.z, 9], [-4, END.y, END.z, 9], [-19, END.y, 80.2, 9], [-29, END.y, 69, 9], [-31, END.y, 57, 9], [-26, END.y, 45.6, 9], [-15, END.y, 37.6, 9], [0, END.y, 35, 8.5], [12, END.y, 35, 8]]);
/** The lift: a spring under a lid, a chimney, and an eye of rock in the lake of lava. */
export const LIFT = { x: 14, z: 35, r: 7.5 }, EYE = { x: 12, z: 26, r: 15 };
/** The flight: up, a look round the cavern, down onto the causeway. */
export const FLIGHT: V3[] = [[LIFT.x, END.y + 30, LIFT.z - 1], [EYE.x + 0.5, -160, EYE.z + 2], [EYE.x, -126, EYE.z], [EYE.x - 0.6, -108, EYE.z + 2], [EYE.x - 4, -101, EYE.z + 9], [EYE.x - 11, -107, EYE.z + 20], [EYE.x - 18, -121, EYE.z + 28]];
/** Where on the causeway (the front's distance) one lands, or a little before. */
export const ASHORE = 88;
/** The causeway ends at the pillar: the shaft is somebody else's road. */
export const QUAY = lane([[-86, -112.6, 66, 8], [-64, -117.5, 66, 9.4], [-46, -121, 64, 9.4], [-26, -123, 57, 9.6], [0, -124, 55, 9.8], [24, -124, 66, 9.4], [41, -124, 77, 8]]);

/** The road from the causeway to the island. On the front it ends on top of the causeway, and one only sees that from here: so it dives into it. */
export const FORK = lane([[-75, -116.6, 6, 11], [-74, -116.9, 28, 13], [-62, -118, 47, 12], [-44, -121.3, 52, 9], [-34, -122.6, 53.4, 8], [-26, -124.4, 55, 6.5], [-20, -126, 57, 5]]);

/** The wall at the end of the trestle: 21 up, wrapped in rope. */
export const WALL = { x: 73.2, y0: -72.2, y1: -51.1, z0: -54, z1: -25 };
/** The way up the air shaft: a hawser as wide as a wall, from the island in the lake up to the hole in the safety net, and a gangway back to the trestle. */
export const ROPE = { x0: -88, x1: -71, z: -1.2, y0: -117, y1: -61 };
export const GANGWAY = lane([[-79.6, -61, -1.6, 7.6], [-79, -61, -9, 7], [-75.4, -61.1, -16, 6.4], [-68.4, -61.5, -22, 5.8], [-58, -62.2, -26, 5.4], [-46, -63, -27.6, 5.2]]);
/** The dog's rope toy, beside the old cat's teeth: up it, over her skull and along her back. */
export const TOY = { x: 68.8, z0: 114.6, z1: 122.4, y0: -43, y1: -20.7 };
export const BROW = lane([[67.8, -20.7, 118.5, 3.8], [60, -20.6, 118.5, 3.8], [51, -20.4, 119.4, 3.7], [42, -20.2, 121.8, 3.6], [34, -19.9, 124.6, 3.3], [25, -19, 126, 2.8]]);
/** The last lap: the hole that is on loan. The museum's own exhibit goes off, right under the dog's basket. */
export const LOAN = { x: 19, z: 103.6, r: 3.6 };
export const SPOUT: V3[] = [[19, -22, 103.4], [19, -4, 102.6], [18, 14, 98], [16, 25, 84], [16, 27, 66], [18, 21, 46], [25, 11, 31], [33, 6.2, 25]];
/** What there is of road in the shaft: the main line wanders a little from one gap to the next (distance down the pipe, degrees round it). */
const WEAVE: [number, number][] = [[0, 0], [24, 0], [48, 14], [76, -14], [104, 14], [132, -12], [156, 0], [178, 13], [202, -13], [222, 0]];
export const weave = (s: number): number => { let i = 0; while (i < WEAVE.length - 2 && WEAVE[i + 1][0] <= s) i++; const [a, b] = [WEAVE[i], WEAVE[i + 1]]; return lerp(a[1], b[1], smooth(clamp01((s - a[0]) / (b[0] - a[0])))); };
/** Where the museum's floor ends, over the ants' back door. */
export const SILL = 68;
/** The jelly at the ants' back door: it throws everybody up into the museum. */
export const JELLY = { x0: 78, x1: 85, y: -42.6, z: 126 };
/** The builders' plank, out of the hole and up onto the patio. */
export const PLANK = lane([[-22, -6.2, 22, 6.5], [-12, -2.9, 22, 6.2], [-2, 1.2, 22, 6], [9.4, 5.12, 22, 6]]);

/** Another one, from the moles' front door. It has to come round between the fence and the balustrade. */
export const SPRINGBOARD = lane([[-16, -1.55, 56, 5], [-9.8, -0.4, 55.2, 4.6], [-4.4, 0.9, 52.9, 4.2], [0.3, 2.3, 49.2, 3.7], [3.8, 3.7, 44.3, 3.4], [6.2, 4.8, 38.6, 3.4], [8.8, 5.12, 33, 3.8], [13, 5.12, 28.6, 4.2]]);

/** Nodes of a lane against its own direction, from a greater distance to a smaller one. `right` is the right hand of whoever runs that way. */
export const against = (L: Lane, from: number, to: number, o: { every?: number; w?: number; right?: number } & Partial<RouteNode> = {}): RouteNode[] => nodes(L, to, from, { ...o, right: -(o.right ?? 0) }).reverse();
/** Where on the lap every place begins, as measured on the finished road (units from the finish line). */
export const WHERE = { dive: 141, spring: 410, lift: 525, lake: 686, seam: 765, trestle: 932, pantry: 1113, tube: 1212, eggs: 1308, bones: 1428, chute: 1519, plank: 1709 };
