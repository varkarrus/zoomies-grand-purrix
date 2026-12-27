// FEEDING TIME, the ground plan. Two thirds of the lap are the roads of aquarium_plan.ts, driven from their far end; what is new is drawn here.
import type { RouteNode, V3 } from '../../core/types.ts';
import { CHUTE, DIVE, HOME, LANE, LAST, POOL, RAMP, RIM, SHOP, TERRACE, TUBE, TUNNEL, WALK, Pen } from './aquarium_plan.ts';
import type { Pt } from './aquarium_plan.ts';

const RAD = Math.PI / 180;
/** A road of the front from its other end. A lean to the left becomes a lean to the right. */
export const turned = (pts: Pt[]): Pt[] => [...pts].reverse().map((q) => ({ ...q, bank: -q.bank }));
/** Route nodes along a road, `inset` from its edges. */
export const nodes = (pts: Pt[], inset = 1.4, keep: (p: V3) => boolean = () => true): RouteNode[] => pts.filter((q) => keep(q.p)).map((q) => ({ p: q.p, w: q.w - inset }));
export const named = (list: RouteNode[], name: string, f: (p: V3) => boolean): RouteNode[] => { const n = list.find((q) => !q.tag && f(q.p)); if (!n) throw new Error(`Feeding Time: no place for '${name}'`); n.tag = name; return list; };

export const OUT = { shop: [...turned(LAST.pts), ...turned(SHOP.pts).slice(1)], walk: turned(WALK.pts), lane: turned(LANE.pts), chute: turned(CHUTE.pts), terrace: turned(TERRACE.pts), tunnel: turned(TUNNEL.pts), home: [...turned(DIVE.pts), ...turned(HOME.pts).slice(1)] };

/** The seaside pier: starts on the boardwalk in front of the shop door, climbs round over the water and ends in the air above the bowling lane. */
export const PIER = new Pen([112.4, 0.62, SHOP.pts[0].p[2]], 90, 6.2).line(9.6, { y: 1.5 }).arc(28, 90, { y: 5.6, bank: 3 }).line(20, { y: 6.6 }).arc(28, 90, { y: 9.4, bank: 3 }).line(4, { y: 10.1 });

/** The fishing net at the top of the ice chute: middle, and how hard it throws. It hangs under the whale's chin. */
export const NET = { at: [0, 13.85, -73] as V3, w: 11.6, l: 17, tilt: 5.6, power: 35 };
/** Three bones, back from the dog: from the end of the gangway up to the tail. */
export const BONES: Pt[] = [{ p: [0, 24.5, 1.6], w: 4.2, bank: 0 }, { p: [0, 25.9, 6], w: 4.1, bank: 0 }, { p: [0, 28.6, 13], w: 4, bank: 0 }, { p: [0, 31.45, 20.6], w: 4, bank: 0 }];

/** The slide down the jellyfish hall, in degrees from the terrace door: over the lip, a plunge, a kicker, nothing for 10 degrees, a second plunge, a long run out. Radius 60 like the ramp that lay here this morning. */
export const SLIDE = { lip: 16, dip: 60, kick: 72, land: 82, low: 152 };
const R = 60;
/** A place on the slide's circle. */
export const onSlide = (deg: number, y: number, r = R): V3 => [RAMP.x - R + r * Math.cos(deg * RAD), y, RAMP.z + r * Math.sin(deg * RAD)];
/** The deck above the plunge, and the first half of the slide. */
export const LEDGE = new Pen([RAMP.x, RIM + 0.05, RAMP.z], 0, 9.4).arc(R, -SLIDE.lip).pts;
export const FLUME_A = new Pen(onSlide(SLIDE.lip, RIM), -SLIDE.lip, 7).arc(R, SLIDE.lip - SLIDE.dip, { y: 19, bank: 8, ease: true }).arc(R, SLIDE.dip - SLIDE.kick, { y: 20.4, bank: 6 }).pts;
export const FLUME_B = new Pen(onSlide(SLIDE.land, 14), -SLIDE.land, 8).arc(R, SLIDE.land - SLIDE.low, { y: TUBE + 0.08, bank: 8, w: 7.4, ease: true }).arc(R, SLIDE.low - 180).pts;
export { POOL };

/** The fairy lights: from the whale's back up through the gap in the wall and round over the terrace. */
export const LIGHTS: V3[] = [[0, 36.2, 12.6], [0.2, 36.7, 24], [0.9, 37.2, 34], [3.6, 38, 46], [6.6, 38.8, 58], [7.2, 39.2, 70], [9, 38.8, 83], [15.4, 37.4, 92.4], [25, 35.7, 96.8], [35, 34.8, 97.8]];
/** The scratching post, with a shelf on top that joins the balcony. */
export const POST = { x: -20.5, w: 13, z: 66, d: 21 };

/** The feeding line: a loop of cable from the edge of the deck, straight on from the balcony, over the open tank to the far side of the channel, with a bucket every 1.1 seconds. In both stations they crawl, so that somebody is always there to be caught;
 * a bucket needs the same time from any spot in the one to the same spot in the other. */
const A: V3 = [-3, 36.2, 106.5], B: V3 = [60, 36.8, 193], CRAWL = 7, STAY = 1.1, HASTE = 1.3, TURN = 3.8, LEN = Math.hypot(B[0] - A[0], B[2] - A[2]), F: V3 = [(B[0] - A[0]) / LEN, 0, (B[2] - A[2]) / LEN];
export const LINE_YAW = Math.atan2(F[0], F[2]) / RAD, HOLD = STAY + HASTE;
const ROUND = (Math.PI * TURN) / CRAWL, HOME_RUN = 11 * STAY - 2 * STAY - HASTE - 2 * ROUND, PERIOD = 11 * STAY; export const BUCKETS = 11;
/** A place on the loop: `u` along the way out, `side` = 0 on the way out .. 1 on the way back. */
const spot = (u: number, side: number, out = 0): V3 => [A[0] + F[0] * (u + out) - F[2] * side * 2 * TURN, A[1] + (B[1] - A[1]) * Math.max(0, Math.min(1, u / LEN)), A[2] + F[2] * (u + out) + F[0] * side * 2 * TURN];
/** Between two crawls: a fifth of the time to get going, a fifth to brake. */
const dash = (l: number, v: number): number => { const s = CRAWL * STAY, R = 0.2, x = v < R ? (v * v) / (2 * R) : v > 1 - R ? 1 - R - ((1 - v) * (1 - v)) / (2 * R) : v - R / 2; return s + ((l - 2 * s) * x) / (1 - R); };
/** Where bucket number `i` hangs at time `t`, and which way it is going (degrees). `still` = in the first station. */
export const bucketAt = (t: number, i: number): { at: V3; yaw: number; still: boolean } => {
  let u = (((t + i * STAY) % PERIOD) + PERIOD) % PERIOD; const s = CRAWL * STAY;
  if (u < STAY) return { at: spot(u * CRAWL, 0), yaw: LINE_YAW, still: true }; u -= STAY;
  if (u < HASTE) return { at: spot(dash(LEN, u / HASTE), 0), yaw: LINE_YAW, still: false }; u -= HASTE;
  if (u < STAY) return { at: spot(LEN - s + u * CRAWL, 0), yaw: LINE_YAW, still: false }; u -= STAY;
  const bend = (v: number, end: number, sign: number, yaw: number): { at: V3; yaw: number; still: boolean } => { const a = v * Math.PI; return { at: spot(end, (1 - Math.cos(a)) / 2 * sign + (sign < 0 ? 1 : 0), Math.sin(a) * TURN * sign), yaw: yaw - v * 180, still: false }; };
  if (u < ROUND) return bend(u / ROUND, LEN, 1, LINE_YAW); u -= ROUND;
  if (u < HOME_RUN) { const v = u / HOME_RUN; return { at: spot(LEN * (1 - v * v * (3 - 2 * v)), 1), yaw: LINE_YAW + 180, still: false }; } u -= HOME_RUN;
  return bend(u / ROUND, 0, -1, LINE_YAW + 180);
};
/** Where the two wheels stand, middle of the loop's ends. */
export const WHEELS: V3[] = [spot(0, 0.5), spot(LEN, 0.5)];
export const LINE_ENDS = { from: spot(5, 0), to: spot(LEN - 5, 0), out: F, turn: TURN };

/** Last lap: Otto has surfaced in the corner of the tank and laid himself across the terrace. Up his arm from the south deck, over the crown, down another one onto the east deck: one road. */
export const OTTO: V3 = [47, 10.4, 130];
export const OVER: V3[] = [[7.6, 34, 103.6], [14.6, 35.4, 110.4], [24, 37.9, 116.2], [35, 40.4, 121.8], [46, 41.5, 129], [54, 40.2, 138], [60.5, 37.2, 149], [65.4, 34, 161.5]];

/** Crown, size and kick of the three lanterns, in the order one meets them. */
export const LANTERNS: { at: V3; R: number; v: number }[] = [{ at: [48, 19, 252], R: 12.6, v: 20 }, { at: [18, 6, 261.3], R: 13.4, v: 20 }, { at: [-15.5, -6.6, 260.5], R: 14, v: 20 }];

/** The penguins' diving cliff has grown a tip, so that a bounce from the bowling lane reaches it. */
export const TIP: V3[] = [[45, 11.88, -104.9], [54.4, 11.3, -108.8]];
