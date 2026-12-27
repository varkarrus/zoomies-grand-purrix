// LONG, LONG AGO, the plan: what stands somewhere else, or is new, on the way back through the three ages. Everything else is in time_plan.ts, in the units of the same valley.
import type { V3 } from '../../core/types.ts';
import { LAPS, type P } from './time_plan.ts';

/** A road of the front, the other way. */
export const back = (list: P[]): P[] => [...list].reverse();

export const WAYS = {
  future: {
    /** The runway is where one leaves the ground now: straight at the great scratching post. */
    runup: [...back(LAPS.future.runway).slice(0, 4), [44, 63, 0.6, 12], [33, 54.6, 0.6, 9], [22, 51, 0.6, 7.6]] as P[],
    /** From the playground to the foot of the sisal wall below the show. */
    ledge: [[-79, -35, 83.94, 10], [-75.4, -50, 83.96, 9], [-69.4, -66, 84, 8], [-62.4, -84, 84, 8]] as P[],
    /** And on from its top. */
    brink: [[-61, -87.6, 107.2, 8], [-56, -101, 107.2, 8], [-48, -116, 107.4, 8]] as P[],
  },
  park: {
    /** Up through the market to the foot of the moving stairs. */
    market: [[150, 72, 0.2, 7.5], [156, 57, 0.4, 7.5], [165, 40, 1, 7.5], [174, 22, 3.6, 8], [178, 6, 7.2, 8.4], [175, -9, 10.6, 8.4], [167.3, -21.4, 12.5, 7.5]] as P[],
  },
  stone: {
    /** The wheels still come down the lava, but leave the road before its end, for the river. Nobody has told them about the river. */
    wheels: [...LAPS.stone.slide.slice(0, 5), [73, -4, 8.4, 8], [73, 12, 3.4, 6], [80, 28, 1.4, 5], [90, 42, 0, 4], [98, 54, -4, 4]] as P[],
  },
};
/** The great scratching post: middle line of the pole, foot in the lawn, head bent over the playground. */
export const POST: V3[] = [[30, -5.9, 51], [24, -5.9, 50.6], [12.6, -2.7, 50.2], [5, 5.6, 50], [2, 16, 50], [2, 40, 50], [2, 60, 50], [0, 69, 49.8], [-6, 75.4, 49.6], [-14, 78.4, 49.4]], POST_R = 6.5;
/** The moving stairs, from the market up into the lens of the telescope. */
export const STAIRS: [V3, V3] = [[166.2, 12.5, -22.2], [100.6, 60, -69.5]];
/** What floats in the crater, a little nearer to where one comes from. First the one one leaps on first. */
export const FLOES: V3[] = [[83.4, 0, -97], [67.2, 0, -99]];
/** The long-neck has gone to sleep with his chin on the edge of the cliff, so his neck is a slide. */
export const ASLEEP: V3[] = [[-57, 23, -114], [-42, 23, -114], [-28, 25.4, -114], [-15, 31.4, -113.4], [-3, 36.6, -112.2], [10, 39.2, -110.6]];
