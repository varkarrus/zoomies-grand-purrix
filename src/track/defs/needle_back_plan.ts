// Where everything is on the B-Side that is not where the A-side has it (needle_plan.ts): pure numbers, nothing is built here.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import { ARM_ONE, ARM_TWO, FLIGHT, MIXER, ONE, RAD, TWO, at } from './needle_plan.ts';

/** This side is played slower (`tempo` in src/audio/songs/needle-b.ts), and everything that moves on the beat with it: `slowed` hands the front's motions a clock that runs like that. */
export const SLOW = 0.87;
const ctx: MotionContext = { leaderLap: 1, finalT: -1 };
export const slowed = (c: { leaderLap: number; finalT: number }): MotionContext => { ctx.leaderLap = c.leaderLap; ctx.finalT = c.finalT < 0 ? c.finalT : c.finalT * SLOW; return ctx; };
/** Seconds of the last lap, as the race counts them, until the arms lie where they belong at 45. */
export const SETTLED = 8.4;

/** Off the end of the runway and backwards through the drop: where the cannon of the A-side comes from. */
export const LIFT: V3[] = [...FLIGHT.slice(0, -1).reverse().slice(0, -1), [-106, 64, -88], [-92, 54, -101], [-78, 46.7, -108]];
/** The ledge at the end of the equaliser, from which one leaps down to deck two. */
export const LEDGE = { x: 51, y: 26, z0: -127.4, z1: -113 };
/** The one who has eaten the middle of deck two. His mouth looks at whoever comes down from the ledge. */
export const FACE = { x: TWO.x, z: TWO.z, r: 29, h: 22, mouth: 8.6, face: 180 };
/** Down his throat and along the belt under the record: floor, middle of the road. `open` = from here on (index) there is sky over it again. */
export const GULLET: V3[] = [[104, 0.9, -34], [104, 0.6, -28], [104, -3.4, -15], [104, -8, -1], [104, -10.5, 11], [103.4, -10.6, 24], [100.4, -10.6, 37], [94, -10.3, 49.5], [85, -8.6, 60], [74, -4.9, 69], [65, -1.6, 75.4], [60, 0, 78.8]];
export const GUT = 8;
/** What he says when one comes out again, on the wall beside the ramp. */
export const HOLE_AT: V3 = [93.4, -5.6, 61];
/** Three loudspeakers that lie on their backs in front of the mixer, and in which direction they throw. */
export const WOOFERS = { at: [48.5, 0, 86.5] as V3, yaw: -58, gap: 8.7, r: 4.3, power: 42 };
/** The headphones hang over deck one tonight: from the mixer over the record and the one who sleeps on it. */
export const BAND: V3[] = [[-30, MIXER.y + 0.06, -77], [-43, 14, -76.5], [-58, 20, -68], [-73, 27, -50], [-89, 32.6, -28], [-106, 34.6, -5], [-123, 31.6, 14], [-137, 25, 31], [-147, 16.6, 47], [-151, 8.6, 61], [-148.6, 2.2, 74], [-144.5, 0.05, 81]];
/** From the end of it along the front of deck one. */
export const PAVEMENT: V3[] = [[-139, 0, 87], [-124, 0, 92.5], [-106, 0, 94], [-91, 0, 94]];

/** An arm that turns about its hinge once somebody has switched to 45. Points from its hinge, tip first; yaw to the left is +. */
export interface Swing { hinge: V3; points: V3[]; yaw: number; lift: number; bump: number; w: number }
const from = (h: V3, P: V3[]): V3[] => P.map((p) => [p[0] - h[0], p[1] - h[1], p[2] - h[2]]);
const HINGE_ONE: V3 = [-43, 12.05, -61], HINGE_TWO: V3 = [43, 26.08, -110];
/** The first arm stays level a little longer than on the A-side: turned, it leaves the mixer across its corner. */
export const ONE_ARM: Swing = { hinge: HINGE_ONE, points: from(HINGE_ONE, [...ARM_ONE.slice(0, 3), [-60, 10, -57], [-51, 12, -59.4], [-47, 12.02, -60.2], HINGE_ONE]), yaw: 65, lift: 0, bump: 7, w: 5.5 };
export const TWO_ARM: Swing = { hinge: HINGE_TWO, points: from(HINGE_TWO, [at(TWO.x, TWO.z, 60.4, 68, TWO.y + 0.06), at(TWO.x, TWO.z, 61.4, 80, TWO.y + 0.06), ...ARM_TWO]), yaw: -43.5, lift: 4.4, bump: 3, w: 3.6 };
const Y = new Vector3(0, 1, 0), AX = new Vector3(), Q = new Quaternion(), V = new Vector3();
/** How it lies `f` seconds into the last lap: first it lifts off, then it swings over, then it is let down again. */
export function pose(a: Swing, f: number, q: Quaternion): Quaternion {
  const tip = a.points[0], L = Math.hypot(tip[0], tip[2]), up = F.ease(0, 1.4, f), over = F.ease(1.2, 6, f), down = F.ease(5.6, 7.2, f);
  AX.set(-tip[2] / L, 0, tip[0] / L); return q.setFromAxisAngle(Y, a.yaw * RAD * over).multiply(Q.setFromAxisAngle(AX, (a.lift * up + a.bump * up * (1 - down)) * RAD));
}
/** Its road at the end of all that, from the hinge to the tip. */
export const swung = (a: Swing): V3[] => { const q = pose(a, 60, new Quaternion()); return a.points.map((p): V3 => { V.set(...p).applyQuaternion(q); return [V.x + a.hinge[0], V.y + a.hinge[1], V.z + a.hinge[2]]; }).reverse(); };
/** On the last lap the brush of deck one is lifted this far off the record: one runs through below it, on the side that turns the right way. */
export const BRUSH_UP = 14;
export const INNER: V3[] = [[-63.4, ONE.y, 3], [-65, ONE.y, 18], [-69.5, ONE.y, 35], [-75, ONE.y, 52]];
