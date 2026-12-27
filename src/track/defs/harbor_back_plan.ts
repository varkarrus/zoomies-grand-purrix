// LOW TIDE, the numbers: how far the sea has gone out, when it comes back, and every road that the front does not have.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import { W, Way } from './harbor_paint.ts';

/** The sea at low tide. The mud lies a little higher, everything the front lets stand in the water goes on down to it. */
export const LOW = -9.7, MUD = -8.8;
/** Seconds into the last lap: nobody is down there any more, and nobody has got there yet. */
export const TURN = { from: 7, to: 14 } as const;
export const tide = (_t: number, c: MotionContext): number => LOW + (W - LOW) * ease(TURN.from, TURN.to, c.finalT);

/** The same road, the other way round. */
export const turned = (w: Way, narrow: number, f: (p: V3) => boolean = () => true, extra: Partial<RouteNode> = {}): RouteNode[] => w.nodes(narrow, extra).filter((n) => f(n.p)).reverse();

// ------------------------------------------------------------------------------------------------- up the lighthouse
/** Two ledges of the keeper's landing: x where the wall begins, x where the floor ends, height. */
export const LEDGES = [{ x0: -136, x1: -153, y: 6.6 }, { x0: -153, x1: -163, y: 17 }] as const;
/** The keeper's ropes, from the upper ledge to his front garden. */
export const ROPE: V3[] = [[-159, 16.8, 0], [-164, 16.6, 0], [-168.6, 17.2, 0], [-173.4, 23, 0], [-179.2, 32.4, 0], [-182.8, 37, 0], [-186, 38, 0]];
/** The front's wire home, now the wire out: from the quay straight up to the top. */
export const WIRE: V3[] = [[-64, 2.2, 8.4], [-76, 2.2, 8.6], [-88, 4.2, 9.2], [-106, 9.6, 9.8], [-134, 20, 9.8], [-160, 31, 7.6], [-176, 37, 4.4], [-186, 38, 2.4]];

// ---------------------------------------------------------------------------------------------- over the harbour floor
/** Off the end of the pier's walk, by the hole in the railing. */
export const GATE: V3[] = [[72.2, -2.9, 215.2], [77.4, -2.9, 210.6]];
/** The same on the last lap, a little further on, where the first boat lies. */
export const STEPS: V3[] = [[68.7, -2.9, 214.4], [74.4, -2.9, 209]];
export const FLOOR: { p: V3; w: number }[] = [{ p: [70, MUD, 199], w: 7 }, { p: [58, MUD, 181], w: 7 }, { p: [48, MUD, 158], w: 7 }, { p: [43, MUD, 137], w: 7 }, { p: [38, MUD, 113], w: 7 }, { p: [42, MUD, 90], w: 7 }, { p: [53, MUD, 72], w: 6.6 }, { p: [58.4, MUD, 56], w: 6.6 }];
/** The slipway, up to the quay just before the line. */
export const SLIP = new Way([58, MUD + 0.1, 53], 204, 6.8).go(44, { y: 0.75, soft: 0.16 });
/** Boats that lie about on the mud, and where they swim when it is gone: middle, heading. */
export const DINGHIES: [V3, number][] = [[[79, -6.2, 176], 183], [[75, -6.2, 138.6], 182], [[73, -6.2, 101.4], 184], [[69, -6.2, 65], 201]];
/** A ring that lies on the mud beside the slipway, and where it swims: off the last boat's bow. */
export const RING = { dry: [71, 49.5], wet: [61.6, 47.4] } as const;
export const BARGE: V3 = [76, -7.5, 36.6], BARGE_YAW = 42.4;

// -------------------------------------------------------------------------------------------------- up the anchor chain
export const CHAIN: V3[] = [[105, -3.2, 158.6], [105, -3.3, 156], [105, -2.8, 152.4], [105, 0.2, 149], [105, 6.6, 143], [105, 10.6, 139.2], [105, 11.6, 136.4], [105, 11.7, 132.6]];

// ------------------------------------------------------------------------------------------------------- the gulls' road
/** The hoist, which now lets things down: from the hall's upper window to the third stack. */
export const DOWN: V3[] = [[-250, 19.8, 184.4], [-240, 19.4, 184.6], [-216, 18.4, 186.6], [-191, 16.2, 189], [-177, 14.7, 190], [-167, 14.5, 190.8]];
/** A fender on a box beside the ramp: up on to the pier. And the wires from there to the roof of the deckhouse. */
export const HOP: V3 = [-80, 6.02, 212];
export const LINE: V3[] = [[14, 12.8, 215.6], [26, 12.8, 214.4], [36, 12.8, 211.6], [45, 12.9, 206], [61, 13.3, 182], [79, 14, 150], [92, 14.9, 122.4], [95.4, 15.1, 112], [96.3, 15.2, 104.4], [96.4, 15.1, 95]];
