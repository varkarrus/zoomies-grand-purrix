// WALKIES, the plan: what is new under the paws, in numbers. The rest of the lap is the front's own road, read from its last unit to its first.
import type { RouteNode, V3 } from '../../core/types.ts';
import { LENGTH, off, widthAt } from './garden_plan.ts';

const RAD = Math.PI / 180;
export type Strip = { p: V3; w: number }[];
/** To the right of somebody who looks towards `yaw`, by `r`. */
export const beside = ([x, z]: readonly [number, number], yaw: number, r: number, y = 0): V3 => [x - r * Math.cos(yaw * RAD), y, z + r * Math.sin(yaw * RAD)];

/** The front's road from its distance `a` down to `b`, as nodes in our direction. */
export function reversed(a: number, b: number, every = 9): RouteNode[] { const n = Math.max(1, Math.round((a - b) / every)); return Array.from({ length: n + 1 }, (_, i) => { const s = a + ((b - a) * i) / n; return { p: off(((s % LENGTH) + LENGTH) % LENGTH, 0), w: widthAt(s) - 0.5 }; }); }

/** The scratching post in front of the treehouse: where its foot stands, which way one runs at it, how high it is. The dog is not allowed up there. */
export const POST = { at: [87.6, 160.5] as const, yaw: 24, h: 24, w: 11, d: 7 };
/** `d` further on than the face of the post, `r` to the right. */
export const fromPost = (d: number, y: number, r = 0): V3 => { const [x, , z] = beside(POST.at, POST.yaw, r); return [x + d * Math.sin(POST.yaw * RAD), y, z + d * Math.cos(POST.yaw * RAD)]; };
/** From the post to the deck, and out on its far side down the big slide into the yard. */
export const BRIDGE: Strip = [{ p: fromPost(6.6, POST.h), w: 4.6 }, { p: [94.4, POST.h + 0.1, 176], w: 3.4 }, { p: [97.6, POST.h + 0.08, 183.4], w: 2.8 }, { p: [98.2, POST.h + 0.06, 188.6], w: 2.4 }];
export const SLIPPERY: Strip = ([[86.4, 24.06, 214.2, 4.4], [81.4, 23.5, 218.6, 4.6], [74.6, 20.6, 223, 4.8], [66, 16, 226.4, 4.8], [56, 10.8, 228.6, 4.6], [46, 6.4, 231, 4.8], [37, 4.3, 232.4, 5]] as const).map(([x, y, z, w]) => ({ p: [x, y, z], w }));

/** The foam on the muddy road: how far along the front's road, how far to its right. */
export const DRIFTS = [[186, 5.5], [159, 5], [141, -5], [126, 7]] as const;
/** The garden pond, an oval. */
export const POND = { at: [-53, 84] as const, a: 27, b: 24 };
/** Our road leaves the front's behind the sandpit, goes round the pond and comes back in front of the patio. */
export const RING = { at: [-53, 92] as const, r: 37 };
const TURN = { at: [-13, 46] as const, r: 24 }, W = 8, Y = 0.14;
export const ROUND: Strip = [{ p: [-122.4, 0.04, 34.6], w: W }, { p: [-113, Y, 53.8], w: W }, { p: [-99.6, Y, 81], w: W }, ...[26, 42, 58, 74, 90, 106, 122, 138, 154, 170, 186, 202, 216, 229].map((a) => ({ p: beside(RING.at, a, RING.r, Y), w: W })), ...[212, 194, 176, 158, 140, 122, 105].map((a) => ({ p: beside(TURN.at, a, -TURN.r, Y), w: W })), { p: [-13, 0.04, 22], w: W }];
/** Where one leaves the road for the dog's back, and where his nose is. */
export const NAP = { yaw: 115, at: [-60.5, 75.9] as const };
/** The blanket that was knitted for him. He has never lain on it. */
export const BLANKET: Strip = [{ p: [-21.4, 0.2, 54.4], w: 5 }, { p: [-16.4, 0.2, 43], w: 5 }, { p: [-12, 0.2, 32.6], w: 4.8 }];

/** The plank: off the deck, over the crew's heads, down onto the long hedge. */
export const PLANK: Strip = [{ p: [85, 24.04, 209.4], w: 2.6 }, { p: [77, 24.2, 207.6], w: 2.4 }, { p: [68.6, 24.2, 203.8], w: 2 }, { p: [60, 24.1, 196.8], w: 2.1 }, { p: [51.6, 23.9, 190.4], w: 2.2 }, { p: [43, 23.6, 186], w: 2.2 }];
/** Boards along the top of the hedge; at the end they turn away over the lawn. */
export const TOP: Strip = [{ p: [44, 15.4, 179], w: 5 }, { p: [28, 15.4, 178], w: 5.4 }, { p: [12, 15.4, 178], w: 5 }, { p: [-4, 15.4, 178], w: 3.2 }, { p: [-40, 15.4, 178], w: 3 }, { p: [-84, 15.4, 178], w: 3 }, { p: [-99, 15.5, 176.8], w: 3 }, { p: [-110, 15.8, 171.4], w: 3 }, { p: [-116.6, 16.3, 163.6], w: 3 }];

/** The other slide: off the first one to the right, over the fence and down on the plastic lawn. */
export const FORK: Strip = [{ p: [68, 17.2, 230.2], w: 1.9 }, { p: [57, 14, 235.8], w: 2.9 }, { p: [46, 12.2, 240.6], w: 3.4 }, { p: [36, 11.2, 245], w: 3.6 }, { p: [26.4, 10.94, 250.4], w: 3.8 }];
/** The trampoline at its far end: back over the fence. */
export const HOME: V3 = [-110, 4.7, 270.4];
