// Where everything is in Behind the Scenes, as far as it is not where Fifty-Foot Kittens has it (kaiju_plan.ts): pure numbers.
import type { V3 } from '../../core/types.ts';
import { arc, BRIDGE, bridge, boulevard, cloth, downtown, GATE, HOLE, HOUSE, lineA, lineB, POST, type Pt, studioFloor, terraces } from './kaiju_plan.ts';

/** The same road, driven the other way. */
const back = (P: Pt[]): Pt[] => P.map((q) => ({ ...q, ...(q.bank ? { bank: -q.bank } : {}) })).reverse();

export const rise: Pt[] = back(bridge);
/** The missing piece of the bay bridge. It hangs from the ceiling of the hall, in front of the mast, with the doormat of the props department hanging down from it, low enough for those who leap too short. */
export const PIECE = { x: -154, from: 13, to: -26, y: 60, w: 8.5, mat: 12 };
/** What is left of the spiral: the runway, and a quarter of a turn down to the lip from which one glides over the town. */
export const LIP = { x: -117, y: 55 };
export const ring: Pt[] = [{ p: [-158, 60, -41], w: 9 }, { p: [-158, 60, -58], w: 8.5 }, ...arc(POST.x, POST.z, POST.ring, 270, 180, 60, 56, 7.5, { n: 6, bank: 6 }), { p: [-130, 55.2, -92], w: 8 }, { p: [LIP.x, LIP.y, -92], w: 8.5 }];
/** The elevated line eastwards. The far side of the hole is the lower one, as it was from the other direction. */
export const west: Pt[] = back(lineB).map((q) => ({ ...q, p: [q.p[0], 14, q.p[2]] }));
export const east: Pt[] = [{ p: [HOLE.from, 13, -74], w: 8 }, { p: [16, 13.5, -75.6], w: 8 }, ...back(lineA).slice(1)];
export const bowl: Pt[] = back(terraces);
export const town: Pt[] = back(downtown);
export const bay: Pt[] = back(boulevard);

/** Behind the canvas: across the floor of the studio, over lunch, up the green cloth, through the sky and up a gangway of planks to the roof of Broadcasting House. */
export const floor: Pt[] = back(studioFloor).map((q, i, A) => (i === A.length - 1 ? { ...q, p: [-237, 0, 145] } : q));
export const cloths: Pt[] = [{ p: [-238, 7.5, 97], w: 7 }, { p: [-236, 9.4, 82], w: 8 }, { p: [-229, 15.6, 60], w: 8.5 }, { p: [-221, 21.4, 38], w: 9 }, { p: [-214.5, 25, 18], w: 9 }];
export const planks: Pt[] = [{ p: [-214.5, 25, 18], w: 7 }, { p: [-206, 27.2, -2], w: 7 }, { p: [-195, 30.2, -21], w: 7 }, { p: [-182, 33.2, -38], w: 7 }, { p: [-170, 34.1, -52], w: 7 }];
/** Holes in the canvas, as places along the west wall: where the planks go up, and the gate by which the houses are carried in. */
export const SKY = { z: -0.5, w: 37, h: 60 };
export { GATE };

/** The cable of the flying camera, from the line into the stadium and round King Adorah: past her chins, never through them (her heads turn, 15 from the middle). It is taken down before the last lap. */
export const CAMERA: V3[] = [[85, 15.5, -95.1], [91, 16.2, -97.1], [94.8, 16.6, -100.9], [95.8, 16.2, -105.8], [94.7, 15.4, -111], [92.8, 14.3, -116], [91.4, 13, -121.5], [91.4, 11.6, -128], [92.6, 10.8, -135.6], [95.4, 10.4, -142.4], [96.2, 10, -147.6], [92.6, 8.4, -150.6], [88, 6.6, -149], [84.4, 5.8, -143.6]];
/** The tallest house in town, lying across the marina until the last lap; `up` = seconds into the last lap when it rises. */
export const REST = { up: 9 };
/** The gap in the sky: a ramp of plywood straight on out of the bend, and the backdrop it aims at. */
export const ramp: Pt[] = [{ p: [84.6, 0.02, 48.6], w: 5 }, { p: [78.4, 0.35, 56.6], w: 6 }, { p: [71, 1.9, 67.4], w: 6.5 }, { p: [62.6, 4.6, 79.6], w: 7.2 }, { p: [53.6, 7.4, 92], w: 7.5 }, { p: [43.4, 9.2, 104.4], w: 7.5 }, { p: [31.6, 10.2, 115], w: 7.5 }, { p: [22.4, 10.6, 121.4], w: 7.5 }];
export const FLAT = { at: [6.5, 0, 136.6] as V3, rot: 134, w: 62, h: 44, hole: 22, high: 25, low: 0 };
/** Where the leap through the gap ends. */
export const TOUCH: V3 = [-34, 0, 175.5];
export { BRIDGE, HOUSE };
