// CURSE YOU LATER: numbers. What is not here is in the front's tomb_plan.ts, driven the other way.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as P from './tomb_plan.ts';

const { F, GOD, HEAD, GLANCE } = P, RAD = Math.PI / 180;

/** The goddess sits in the middle of her chamber, so the front's golden road works on the other wall as well: turned over at x = -35. */
export const OVER = 2 * GOD[0];
export const over = (q: P.Pt): P.Pt => ({ ...q, p: [OVER - q.p[0], q.p[1], q.p[2]], ...(q.up ? { up: [-q.up[0], q.up[1], q.up[2]] as V3 } : {}) });

/** From the door of the treasury up the east wall, over the ceiling and down onto her crown; before `over`. The door is nearer than the hall was, so both bends are a little tighter. */
export const crownPts = (): P.Pt[] => [...P.sunPts({ x0: 0.5, z0: 428, a0: 0.42, R1: 46, R2: 46, face: false }), { p: [GOD[0], HEAD, GLANCE.z + 4], w: 4.9, up: [0, 1, 0] }, { p: [GOD[0], HEAD, GLANCE.z - 0.5], w: 4.8, up: [0, 1, 0] }];

/** How far she turns her head on the last lap (radians), and when. */
export const TURN = -0.385;
export const turned = (c: MotionContext): number => (c.finalT < 0 ? 0 : P.smooth((c.finalT - 1.2) / 2.6));
/** Her face as the road runs over it, looking the old way (0) or the new one (1). */
export const facePts = (t: number): P.Pt[] => { const a = GLANCE.a + TURN * t, c = Math.cos(a), s = Math.sin(a); return P.profilePts().map((q) => ({ ...q, p: [q.p[0] + (q.p[2] - GLANCE.z) * s, q.p[1], GLANCE.z + (q.p[2] - GLANCE.z) * c] as V3, up: [q.up![2] * s, q.up![1], q.up![2] * c] as V3 })); };

/** Laps one and two: off her nose onto the balcony, through the old window, and by the hole in the wall down into the pillared hall. */
export const spillPts = (): P.Pt[] => ([[-39, -20, 441, 5], [-41.5, -20, 428, 5], [-42, -20, 415, 5], [-39.6, -20.7, 402, 4.6], [-33.6, -22.6, 390.5, 4.2], [-25.6, -26, 382.4, 3.9], [-18.4, -30, 374.4, 3.8], [-16.6, -34.4, 365, 3.8], [-14.4, -38.6, 355, 3.8], [-12.6, -42, 345, 3.8], [-11, -44.3, 335, 4], [-9.6, F + 0.05, 326, 4.4]] as const).map(([x, y, z, w]) => ({ p: [x, y, z] as V3, w }));
export const BREACH = { z: 387.5, w: 17, y: 15, h: 13 }; // the hole, from the floor

/** The last lap: the priests' passage, over the roof of the pillared hall and in at the side of the sand slide. */
export const LOFT = -12.8, SILL = -14.1; // its height at the window, and where the window is
export const loftPts = (): P.Pt[] => ([[SILL + 1, LOFT, 438, 6.4], [SILL, LOFT, 430, 6.4], [-16.4, LOFT, 415, 5.6], [-19, LOFT, 390, 5], [-22, LOFT, 355, 5], [-24.6, LOFT, 325, 5], [-26.4, LOFT - 1, 300, 5], [-28.4, LOFT - 2.4, 270, 5], [-30, LOFT - 4.4, 240, 5], [-31, LOFT - 6.6, 212, 5], [-31.2, LOFT - 8, 194, 5], [-31.2, LOFT - 8.3, 186.5, 4.6]] as const).map(([x, y, z, w]) => ({ p: [x, y, z] as V3, w }));
export const GAP: [number, number] = [98, 134]; // where the slide has no wall on that side, in the front's units

/** The sand: how fast it runs towards you at a place of the slide (front's units, 173 long). */
export const drift = (s: number): number => 7 * P.smooth((s - 6) / 24) * P.smooth((166 - s) / 20);

/** The strips of gold on the walls of the slide: from .. to in the front's units (one runs from the second to the first), side (+1 = east). The lower one begins where the ramp under the tapestry ends, and does not let go before the bend is over: it used to throw cats into the bank opposite. */
export const STRIPS: { from: number; to: number; m: number }[] = [{ from: 91, to: 170, m: -1 }, { from: 14, to: 80, m: 1 }];

/** Stone yarn, rolling down the slide at you, all the time: seconds between two, radius, speed. */
export const YARN = { every: 8, count: 2, r: 4.3, speed: 25 };
export const DRAIN = { z: 237, w: 13, h: 11 }; // the hole in the wall where it all ends up

/** The raft of yarn across the well: the balls stand still one behind the other or run, but there is always one under your paws. */
export const RAFT = { x: -61.4, z0: 243, z1: 292, r: 4.9, gap: 9.6, speed: 14, top: F + 1.4 };

/** Seconds between two blows of the great paw, and where it comes down. */
export const PAW = { every: 3.6, at: [-3.6, 0, 46] as V3, r: 4.4 };
export const pat = (t: number): { up: number; hit: boolean } => { const u = ((t % PAW.every) + PAW.every) % PAW.every; const up = u < 0.2 ? 1 - (u / 0.2) ** 2 : u < 0.95 ? 0 : P.smooth((u - 0.95) / 0.7); return { up, hit: u > 0.12 && u < 0.36 }; };
export const deg = (r: number): number => r / RAD;
