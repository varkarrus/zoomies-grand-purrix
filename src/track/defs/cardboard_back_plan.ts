// Reduce, Reuse, Reverse: where everything is. The lap in numbers, and nothing that can be seen.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { arc, type Pt } from './cardboard_set.ts';

export const S = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
/** The same road, driven the other way. */
export const reversed = (nodes: RouteNode[]): RouteNode[] => nodes.map((n) => ({ ...n })).reverse();

// ---- the sling at the end of Main Street, and the lift for those who run past it
/** Height of the runway. */
export const UP = 44;
export const RAMP = { z0: -47, z1: -62, top: 2.7, half: 5.4 };
/** The rubber band hangs at z; whoever comes off the ramp runs into it. */
export const SLING = { z: -66, half: 9.6 };
export const SHOT: V3[] = [[0, 6.4, -69.5], [0, 25, -78.5], [0, 43, -91], [0, 49, -101], [0, UP + 1.4, -113]];
export const LIFT = { x: 0, z: -96.5, r: 6.4, top: 46, turns: 1.5 };
export const LIFT_WAY: V3[] = [...Array.from({ length: LIFT.turns * 8 + 1 }, (_, i): V3 => { const a = (i / 8) * Math.PI * 2; return [LIFT.x + Math.sin(a) * LIFT.r, 1.6 + ((LIFT.top - 1.6) * i) / (LIFT.turns * 8), LIFT.z + Math.cos(a) * LIFT.r]; }), [0.4, UP + 3.4, -103.5], [0, UP + 1.4, -113]];

// ---- the shelf: off the runway to the left, through the sky, down inside a chain of bottles
/** Where the road goes through the painted sky, and where the dive does. */
export const GATE = { x: -92.4, y: UP, r: 9.6 };
export const TEAR: V3 = [-120, 50.5, 0];
export const TURN: Pt[] = arc(-72.6, -130, 20, -90, -23.7, UP + 0.1, UP + 0.1, 8, 6);
const slope: [number, number][] = [[0.07, 43.6], [0.2, 38.6], [0.35, 29.4], [0.5, 20.6], [0.65, 12.8], [0.8, 7], [0.92, 3.4]];
/** The floor of the bottles. */
export const CHUTE: Pt[] = [{ p: [-90.9, UP, -138], w: 8 }, ...slope.map(([u, y]): Pt => ({ p: [-90.9 - 43.3 * u, y, -138 + 94 * u], w: 8 })), { p: [-134.6, 2.3, -43], w: 8 }, { p: [-134.8, 2, -36], w: 8 }];
/** From the end of the runway, past the foil moon. */
export const DIVE_GATE: V3 = [-113, UP + 5.4, -152.4];
/** How long that takes; at the highest speed the road is quicker as well. */
export const diving = (c: MotionContext): number => 2.2 / Math.max(1, c.pace ?? 1) ** 1.7;
export const DIVE: V3[] = [[-119, 52, -147], [-121.5, 52, -137], [-124, 48, -122], [-132, 37, -100], [-139, 23, -78], [-140, 11, -60], [-137, 4.4, -46], [-135, 2.6, -34]];
/** A washing-up sponge beside the tail: up onto the dragon's back. */
export const SPONGE = { x: -125.8, z: -37, w: 7.4, l: 9 };

/** Along the inside of the pond bend. */
export const PLANK: Pt[] = [{ p: [-81.6, 0.04, -93], w: 5.4 }, { p: [-84.6, 0.3, -100.4], w: 5.4 }, { p: [-90, 0.8, -106], w: 5.4 }, { p: [-98, 1.12, -109.8], w: 5.4 }, { p: [-107, 1.2, -110.6], w: 5 }];

// ---- the squashed cup, the gap, the paper road over the paint
export const SQUASH: Pt[] = [{ p: [-122.8, 4.8, 132], w: 8 }, { p: [-114, 5, 132], w: 8 }, { p: [-105, 6.2, 132], w: 8.6 }];
/** Sponge on the shoe box: up onto the second roll. */
export const LEG_UP = { x: -191.6, z: 80 };
/** The telephone wire, hung the other way: from the top of the roll down to the bus station (written from the station up, as in front). */
export const WIRE_DOWN: V3[] = [[-34.6, 8.9, 96.5], [-40, 9.4, 101.6], [-47, 10.3, 107.6], [-56, 11.8, 112.4], [-67, 13.9, 115], [-84, 16.4, 115], [-98, 18.6, 116.4], [-107, 20, 121], [-115, 21.1, 127.4], [-123, 21.8, 131.2], [-131, 22.3, 133]];

/** Last lap: four houses between the shoe box and the shore, one behind the other. When they are flat they are a road over the paint. */
export const RAFT = { a: [-176, 9, 90] as V3, b: [-154, 0.5, 97.8] as V3, c: [-99.4, 0.5, 117.4] as V3, half: 7 };
const flatLine = G.curve([RAFT.b, RAFT.c].map((p) => ({ p })), { step: 1 });
/** Direction of that road, degrees. */
export const RAFT_YAW = (Math.atan2(RAFT.c[0] - RAFT.b[0], RAFT.c[2] - RAFT.b[2]) * 180) / Math.PI;
export const onRaft = (u: number, y = 0.5): V3 => { const p = flatLine[Math.min(flatLine.length - 1, Math.max(0, Math.round(u * (flatLine.length - 1))))].pos; return [p.x, y, p.z]; };
/** Seconds into the final lap from which that way counts: nobody gets there sooner, at any speed. */
export const SETTLED = 16;
