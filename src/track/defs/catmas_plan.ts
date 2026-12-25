// THE NIGHT BEFORE CATMAS, part 1: every measurement, the lap as numbers, and how a tree falls.
// Axes: +x east, +z north (window side), y up. Compass words below follow that. On map pictures north is up and EAST IS LEFT.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';

const RAD = Math.PI / 180;

export const C = {
  night: '#141a3c', red: '#c8232f', wine: '#7c1d33', green: '#1f7a4a', pine: '#2c7a52', gold: '#ffc64a', cream: '#fff0d6', paper: '#edc48c', wood: '#7d4a32', dark: '#3b2230', ink: '#1a1030',
  blue: '#2d4f94', moon: '#bcd2ff', snow: '#eef4ff', ginger: '#b8723a', icing: '#fff7ea', fire: '#ff8a2e', pink: '#ff7fa8', teal: '#2aa198', violet: '#7a5bd0', white: '#ffffff',
} satisfies Record<string, Hex>;
/** Fairy lights, in the order in which they hang. */
export const BULBS: Hex[] = ['#ff4b4b', '#ffd23f', '#3ddc84', '#49a7ff', '#ff7bd0'];

// ---------------------------------------------------------------------------------------------- measurements

export const ROOM = { x0: -192, x1: 208, z0: -137, z1: 130, h: 150 };
/** The shelf over the fire: x0 is its west end (sofa), x1 its east end (skis). `lane` is the middle of the road on it. */
export const MANTEL = { y: 28, x0: -104, x1: 118, front: -97, lane: -113 };
export const TABLE = { y: 13, x0: -66, x1: 0, z0: -22, z1: 34 };
export const SOFA = { y: 13, x0: -178, x1: -118, z0: -121, z1: -42 };
/** The fireside settle: closes the hole between mantel, sofa and finish straight. Its back is towards the room. */
export const SETTLE = { y: 14, x0: -118, x1: -52, z0: -97, z1: -76, back: 34 };
export const SEAT = { y: 14.4, x0: -70, x1: 90, z0: 112, z1: 130 }; // window seat
export const SILL = 15, LEDGE = { y: 15, z0: 130.5, z1: 149 };
export const WINDOWS: [number, number][] = [[29, 57], [-7, 21], [-43, -15]]; // west .. east edge of each; the outer two are open

// --------------------------------------------------------------------------------------------- the lap in numbers

export interface Pt { p: V3; w: number }
/** Points on a circle, angles like a compass bearing in degrees: 0 north, 90 east, 180 south, 270 west. Heights run evenly from y0 to y1. */
export function arc(cx: number, cz: number, R: number, from: number, to: number, y0 = 0, y1 = y0, w = 8, every = 9): Pt[] {
  const n = Math.max(2, Math.round((Math.abs(to - from) * RAD * R) / every));
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = (from + (to - from) * u) * RAD; return { p: [cx + R * Math.sin(a), y0 + (y1 - y0) * u, cz + R * Math.cos(a)] as V3, w }; });
}
const pt = (x: number, y: number, z: number, w = 8): Pt => ({ p: [x, y, z], w });

/** Hearth straight and the wide corner round the armchair. The finish line is at x = -62. */
export const HEARTH: Pt[] = [pt(-62, 0, -62, 9), pt(-30, 0, -62, 9), pt(0, 0, -62, 9), pt(30, 0, -62, 9), pt(60, 0, -62, 9), pt(90, 0, -62, 9), ...arc(122, -27, 35, 180, 90, 0, 0, 8.5), pt(157, 0, -12, 8), pt(157, 0, 4, 8)];
/** The picture book on the hearth: a ramp on the outside line. Middle, width, height, length. */
export const BOOK = { x: 32, z: -67, w: 7.4, h: 3.5, L: 18 };
/** Up the lids, a leap over the ribbon gap, down the slide. */
export const LIDS: Pt[] = [pt(156.6, 0, 9, 8), pt(154.6, 3, 18, 8), pt(153, 6, 27, 8), pt(152.6, 8, 35, 8)];
export const SLIDE: Pt[] = [pt(154.6, 5.5, 53, 8), pt(158, 5.5, 62, 8), ...arc(129, 65, 30, 86, 12, 5, 0.6, 8, 8), pt(129, 0, 95, 8)];
/** The landing board and the slide, as built. */
export const CHUTE: Pt[] = [pt(153.4, 5.62, 47.4), pt(156, 5.62, 57), ...SLIDE.slice(1, -1), pt(131, 0.05, 94.9)];
export const LANE: Pt[] = [pt(121, 0, 95), pt(108, 0, 95), pt(86, 0, 95), pt(60, 0, 95), pt(34, 0, 95), pt(8, 0, 95), pt(-20, 0, 95), pt(-42, 0, 95), ...arc(-60, 65, 30, 0, -84, 0, 0, 8, 8)];
/** The scarf, which somebody dropped from the coffee table: a short straight south, then the second half of the corner. It is up before its inner edge meets the table. */
const knit = (s: number): number => { const u = Math.min(1, Math.max(0, s / 62)); return 0.15 + 12.95 * (u < 0.86 ? u * 1.075 : 0.9245 + (u - 0.86) * 1.075 * (1 - (u - 0.86) / 0.28)); };
export const SCARF: Pt[] = ((P: Pt[]): Pt[] => { let s = 0; return P.map((q, i) => { if (i) s += Math.hypot(q.p[0] - P[i - 1].p[0], q.p[2] - P[i - 1].p[2]); return { p: [q.p[0], knit(s), q.p[2]], w: q.w }; }); })([pt(-90, 0, 62, 7.5), pt(-90, 0, 55, 7.5), pt(-90, 0, 48, 7.5), pt(-90, 0, 41, 7.5), ...arc(-60, 39, 30, -96, -174, 0, 0, 7.5, 6.5)]);
/** The inside line of the west corner: over a deep, slow sheepskin, past the stable, under the table and out between its legs. */
export const UNDER: V3[] = [[-39, 0, 90], [-54, 0, 79.6], [-65, 0, 65], [-69, 0, 48], [-65, 0, 31], [-54, 0, 17], [-37, 0, 7], [-14, 0, -2.4], [6, 0, -8.6]];
export const TOP: Pt[] = [pt(-50, 13, 8, 8), pt(-36, 13, 5.6, 8), pt(-17, 13, 0.6, 8), pt(-0.4, 13, -5, 7)];
/** Beside the rails, under the lowest boughs. */
export const TRACKS: Pt[] = [pt(22, 0, -13.2, 7), pt(33, 0, -18.2, 7), pt(45, 0, -22, 7), pt(57, 0, -23.4, 7)];
/** Up the armchair, over its left arm, and out along the skis: steep first (36 in 100), then half as steep. */
export const BLANKET: Pt[] = [pt(60, 0.4, -23.5, 7), pt(71.6, 4.6, -23.4, 7), ...arc(72, -50.5, 28, 24, 90, 8.6, 20, 7, 8)];
export const SKIS: Pt[] = [pt(100, 22.3, -62, 7), pt(100, 25.1, -76, 7), pt(100, 28, -91, 7), ...arc(78, -91, 22, 112, 180, 28, 28, 7, 8)];
/** A strip of knitting tied to the left ski: a step down, a left-hand bend, and it ends right beside the stockings. */
export const KNIT: Pt[] = arc(68.9, -65.2, 27.2, 114, 180, 24.3, 21.4, 4.2, 5).map((q, i, L) => ({ p: q.p, w: 4.2 - (1.6 * i) / (L.length - 1) }));
export const SHELF: Pt[] = [pt(60, 28, -113), pt(40, 28, -113), pt(18, 28, -113), pt(-4, 28, -113), pt(-26, 28, -113), pt(-48, 28, -113), pt(-70, 28, -113), pt(-88, 28, -113), pt(-103.4, 30, -113, 7)];
export const CUSHIONS: Pt[] = [pt(-129, 13, -112.6, 8), ...arc(-140, -87, 25.4, 187, 360, 13, 13, 8), pt(-130, 13, -61.7, 8), pt(-118.4, 13, -61.8, 8)];

/** Fairy lights from the corner of the table to the arm of the chair, over the tracks. */
export const FAIRY: V3[] = [[-2, 12.85, -13], [4, 12.9, -14.6], [14, 13.8, -17], [28, 15.8, -19.4], [47, 18.4, -21.8], [70, 20.9, -24], [86, 22.6, -28.4], [96, 23.7, -37], [99.6, 25.4, -46], [100, 27.6, -53]];

/** The whole lap. Extra flags sit where a cat leaves the ground. */
export function lap(): RouteNode[] {
  const t = (P: Pt[], i: number, tag: string, more: Partial<RouteNode> = {}): RouteNode[] => P.map((q, j) => (j === (i + P.length) % P.length ? { ...q, tag, ...more } : { ...q })), end = (N: RouteNode[], more: Partial<RouteNode>): RouteNode[] => { N[N.length - 1] = { ...N[N.length - 1], ...more }; return N; };
  const slim = (P: Pt[]): RouteNode[] => P.map((q, i) => ({ ...q, w: i === 0 ? q.w : q.w - 1.3 })); // where the road is in the air, its edge is not for driving on
  const hearth = t(HEARTH, 8, 'mouth'); hearth[2].tag = 'story'; hearth[5].tag = 'hearth'; const lane = t(LANE, 0, 'fork'), slide = t(SLIDE, 5, 'bay'); lane[6].tag = 'west'; const top = end(t(TOP, 1, 'table'), { air: true, tag: 'edge' }); const skis = t(SKIS, 1, 'skis'); skis[0].tag = 'bridge';
  const shelf = end(t(SHELF, 2, 'mantel'), { jump: 'tap' }); shelf[4].tag = 'guards'; const sofa = end(t(CUSHIONS, 4, 'sofa'), { air: true }); sofa[sofa.length - 2].tag = 'home';
  return [...hearth, ...end(LIDS.map((q) => ({ ...q })), { jump: 'tap' }), ...slide, ...lane, ...slim(SCARF), ...top, ...t(TRACKS, -1, 'chair'), ...slim(BLANKET), ...skis, ...shelf, ...sofa, pt(-95, 0, -62, 9)];
}

// ---------------------------------------------------------------------------------------------------- the tree

/** Foot of the tree. The trunk is 4.5 thick at the bottom and stands in the middle of the train set, a little north of its centre. */
export const T: V3 = [45, 0, 22];
export const TRAIN = { x: 45, z: 13, R: 29, speed: 22 };
export const trunkR = (h: number): number => 4.5 - h * 0.0215;
/** The garland road winds N - W - S - E on a cone, always climbing 19 in 100, three turns and a bit, so that it leaves the tree heading for the sofa. `a` in degrees from north, counted towards the west. */
const R0 = 36, R1 = 16, Y0 = 5.5, Y1 = 96; export const TURNS = 1118; const SHRINK = Math.log(R0 / R1) / (TURNS * RAD); export const STEEP = Math.atan(((Y1 - Y0) / (R0 - R1)) * SHRINK) / RAD;
export const garlandR = (a: number): number => R0 * Math.exp(-SHRINK * a * RAD);
export const garlandY = (a: number): number => Y0 + ((R0 - garlandR(a)) * (Y1 - Y0)) / (R0 - R1);
/** A point on the garland in the tree's own space. */
export const garland = (a: number, out = 0, up = 0): V3 => { const r = garlandR(a) + out; return [-Math.sin(a * RAD) * r, garlandY(a) + up, Math.cos(a * RAD) * r]; };
export const garlandW = (a: number): number => 5.4 - (1.3 * a) / TURNS;
/** The way the road leaves the tree top: straight on, `t` steps past the end of the garland. Tree space. */
export const exit = (t: number, up = 0): V3 => { const [x, y, z] = garland(TURNS), yaw = (270 - TURNS) * RAD; return [x + Math.sin(yaw) * t, y + 0.8 * Math.min(1, t / 6) + up, z + Math.cos(yaw) * t]; };

/** It falls south, a little east: the tip comes down on the mantelpiece at x = 57, on a box of chocolates, so that one can still run along the stockings under it. */
export const FALL = new Vector3(12, 0, -119).normalize();
/** The gold ribbon that runs down the back of the trunk (= its upper side once it lies), as an angle on the garland's scale. */
export const RIBBON = Math.atan2(-FALL.x * -1, -FALL.z) / RAD;
const REST = 74.8, CREAK = 1.2, HIT = 4.3;
/** Nobody came to set it off? Then it goes by itself, so many seconds into the final lap. */
const PATIENCE = 38;

/** Seconds since the tree gave way: negative while it stands. The first cat on the final lap to come round the west corner sets it off. */
export function gone(t: number, ctx: MotionContext): number {
  if (ctx.finalT < 0) return -1; const hit = ctx.fired?.tree; return Math.max(hit === undefined ? -1 : t - hit, ctx.finalT - PATIENCE);
}
/** Degrees from the vertical, `s` seconds after it gave way: a groan, a long slow start, a crash, two bounces. */
export function tilt(s: number): number {
  if (s <= 0) return 0; if (s < CREAK) { const u = s / CREAK; return 6 * u * u * (3 - 2 * u) + Math.sin(s * 26) * 0.9 * u * (1 - u); }
  if (s < HIT) return 6 * Math.cosh((Math.acosh(REST / 6) / (HIT - CREAK)) * (s - CREAK));
  const b = s - HIT; if (b < 0.6) return REST - 17 * (b / 0.6) * (1 - b / 0.6); if (b < 0.95) { const u = (b - 0.6) / 0.35; return REST - 4 * u * (1 - u); } return REST;
}
export const CRASH = HIT;

const axis = new Vector3(), lean = new Quaternion(), q0 = new Quaternion(), v = new Vector3();
/** Where the foot of the tree is and how it leans. Everything that grows on it is placed relative to this. */
export function treePose(t: number, ctx: MotionContext, pos: Vector3, quat: Quaternion): number {
  const s = gone(t, ctx), a = tilt(s) * RAD; axis.set(FALL.z, 0, -FALL.x); // up x fall
  quat.setFromAxisAngle(axis, a);
  // it pivots over the edge of its foot, not about its middle
  v.copy(FALL).multiplyScalar(trunkR(0)); pos.copy(v).applyQuaternion(quat).negate().add(v); pos.x += T[0]; pos.y += T[1]; pos.z += T[2];
  // it never stands quite still; from the second lap on it is worth a second look, and on the last one it is worrying
  if (s < 0) { const w = ctx.finalT >= 0 ? 0.75 : ctx.leaderLap >= 2 ? 0.28 : 0.06; lean.setFromAxisAngle(v.set(1, 0, 0.3).normalize(), Math.sin(t * 1.9) * w * RAD); quat.multiply(lean); lean.setFromAxisAngle(v.set(-0.3, 0, 1).normalize(), Math.sin(t * 1.37 + 1) * w * 0.7 * RAD); quat.multiply(lean); }
  return s;
}
/** The tree at rest on the mantelpiece: turns a point of the tree into the world. */
export function fallen(p: V3): V3 { const at = new Vector3(), q = new Quaternion(); treePose(0, { leaderLap: 3, finalT: 999 }, at, q); v.set(...p).applyQuaternion(q).add(at); return [v.x, v.y, v.z]; }
/** Middle of the ribbon lane at height h of the trunk, in the tree's own space; `off` = above the ribbon. */
export function ribbon(h: number, off = 0): V3 { const r = trunkR(h) + 0.5 + off; return [-FALL.x * r, h, -FALL.z * r]; }
export { RAD, q0 };
