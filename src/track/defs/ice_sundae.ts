// PURRMAFROST: a sundae the size of a hill. Vanilla below, raspberry in the middle, mint on top, a waffle to climb, and cherry sauce down the other side.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, lamp, shine } from './ice_look.ts';
import { doughnuts, draught, gutter, soft, spring, type Force } from './ice_flight.ts';
import { at, kerb, pad } from './ice_land.ts';
import * as P from './ice_plan.ts';

const RAD = Math.PI / 180;
/** The three scoops: middle, radius. The road runs round the second and past the third. */
export const SCOOP = { vanilla: { at: [6, -9, 18] as V3, r: 44 }, rasp: { at: [13, 20, 5] as V3, r: 27 }, mint: { at: [54, 18, -51] as V3, r: 32 } };
/** The way over the top leaves the terrace a little to the right, so that one runs almost straight at the cherry: where the bridge begins, and its yaw. */
export const TOP = { at: [44.4, P.Y.crest, -10] as V3, yaw: 157 };
const ahead = (f: number, side = 0): V3 => { const a = TOP.yaw * RAD; return [TOP.at[0] + Math.sin(a) * f + Math.cos(a) * side, 0, TOP.at[2] + Math.cos(a) * f - Math.sin(a) * side]; };
/** The round wafer on the top scoop, and the cherry at its edge, only a little to the right of the way one comes (further round, whoever turned late ran past it): its crown sticks out just far enough to run onto. */
export const LID = { at: [ahead(32)[0], P.Y.top, ahead(32)[2]] as V3, r: 15 }, ROUND = 132, CHERRY: V3 = [LID.at[0] + 18.33 * Math.sin(ROUND * RAD), P.Y.top - 4, LID.at[2] + 18.33 * Math.cos(ROUND * RAD)], CHERRY_R = 5;
/** Its route, from the terrace onto the cherry. */
export const OVER: V3[] = [ahead(3), ahead(15.2), ahead(20.5), ahead(25, -1), ahead(32, -3.6)];
/** Off the cherry: up and round towards the lake, whatever way one ran onto it. From the last point on one glides, through the doughnuts, or falls into the melt below. */
export const SPRING: V3[] = [[81.5, 59, -46], [89.5, 63, -45.9], [98, 64.5, -45.7]];
/** The middle of the doughnuts, and how far they lean. */
export const HOOPS: [number, number, number, number][] = [[104, 65, -45.6, 4], [126, 62, -45.3, 9], [148, 58, -45, 10], [170, 53, -44.7, 14], [192, 43, -43.8, 32], [211, 28, -42.6, 45]];

/** A place on a scoop: `turn` round it, `tilt` down from the top, both in degrees. */
const on = (s: { at: V3; r: number }, turn: number, tilt: number, lift = 0): V3 => { const a = turn * RAD, b = tilt * RAD, r = s.r + lift; return [s.at[0] + Math.sin(a) * Math.sin(b) * r, s.at[1] + Math.cos(b) * r, s.at[2] + Math.cos(a) * Math.sin(b) * r]; };

/** One scoop: a ball with the frill it gets when it comes out of the spoon. Nothing hangs into the cavern. */
export function scoop(k: TrackKit, at: V3, r: number, o: { mat?: string; tint?: Hex; frill?: number; sunk?: number; floor?: number } = {}): void {
  const mat = o.mat ?? 'sorbet', id = k.rng.range(0.1, 0.9), y = at[1] - r * (o.sunk ?? 0.35); k.ball(r, { mat, tint: o.tint, at, seg: 40, id, part: Math.min(1, Math.acos(Math.max(-1, ((o.floor ?? -6) - at[1]) / r)) / Math.PI + 0.01) }); const n = o.frill ?? 18, R = Math.sqrt(Math.max(1, r * r - (r * (o.sunk ?? 0.35)) ** 2));
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + k.rng.range(-0.08, 0.08), q = r * k.rng.range(0.15, 0.22); k.ball(q, { mat, tint: o.tint, at: [at[0] + Math.cos(a) * R, y + k.rng.range(-0.03, 0.03) * r, at[2] + Math.sin(a) * R], scale: [1, 0.62, 1], seg: 10, id }); }
}

/** Whipped cream, out of a bag with a star nozzle: `n` turns, each smaller. */
export function swirl(k: TrackKit, at: V3, r: number, n = 4): void {
  k.group({ at }, () => { let y = 0; for (let i = 0; i < n; i++) { const q = r * (1 - i / (n + 0.6)), h = r * 0.46 * (1 - i * 0.08); for (let j = 0; j < 9; j++) { const a = (j / 9) * Math.PI * 2 + i * 0.35; k.ball(q * 0.42, { mat: 'cream', at: [Math.cos(a) * q * 0.62, y + h * 0.5 + (j / 9) * h * 0.4, Math.sin(a) * q * 0.62], scale: [1, h / (q * 0.62), 1], rot: [0, (-a / RAD) + 25, 18], seg: 8, id: 0.62 }); } k.cyl(q * 0.62, h * 1.2, { mat: 'cream', at: [0, y, 0], sides: 10, id: 0.62 }); y += h * 0.78; } k.cone(r * 0.26, r * 0.62, { mat: 'cream', at: [0, y + r * 0.05, 0], sides: 9, id: 0.62 }); });
}

export function sundae(k: TrackKit): void {
  const { vanilla: v, rasp: r, mint: m } = SCOOP; scoop(k, v.at, v.r, { mat: 'vanilla', frill: 22, sunk: 0.2 }); scoop(k, r.at, r.r, { tint: C.rasp, frill: 0 }); scoop(k, m.at, m.r, { tint: C.mint, frill: 20, sunk: 0.42 });
  bigWaffle(k); terrace(k); bunting(k); lid(k); flight(k); melt(k); sauce(k); k.deco(() => { toppings(k); spoon(k); });
}

/** Stands across the end of the start straight. Sisal, as far as claws are concerned. */
export function bigWaffle(k: TrackKit, back = false): void {
  const { x, w } = P.WAFFLE, y = P.Y.foot; k.box(w, 14, 3.4, { mat: 'waffle', at: [x + 1.7, y - 2, P.Z], rot: 90, top: 'waferRoad' });
  // its frame stands out a little on both sides, and it has been bitten
  k.deco(() => { for (const q of [-1, 1]) k.box(1.6, 14.2, 4.2, { mat: 'wafer', at: [x + 1.7, y - 2, P.Z + q * (w / 2 + 0.7)], rot: 90, round: 0.5 }); if (!back) for (let i = 0; i < 3; i++) k.sign({ at: [x - 0.06, y + 2.6 + i * 3.1, P.Z], rot: -90, size: [4.2, 2.6], icon: 'arrowU', fg: '#fff6da', glow: 0.35 }); });
  if (back) return;
  k.sign({ at: [x - 1.4, y + 6.4, P.Z + w / 2 + 6.6], rot: -78, size: [9, 4.6], text: 'KITCHEN STAIRS\nCLAWS OUT', fg: C.ink, bg: C.cream, border: C.rasp, font: 'hand' }); k.box(0.7, 8, 0.7, { ...flat(C.stick, [x - 1, y - 3, P.Z + w / 2 + 6.6]) });
}

export function terrace(k: TrackKit, gap = true /* on the inner side, where the way over the top begins */): void {
  k.road(P.TERRACE, { mat: 'waferRoad', thick: 2, side: 'wafer' });
  // it lies on a shelf of cream that runs back to the scoops
  k.sweep(P.TERRACE.map((q) => ({ ...q, bank: 0 })), (f) => [[f.w + 1.5, -0.9], [f.w + 0.6, -3.4], [f.w - 3, -7], [-f.w, -10.5], [-f.w - 7, -11], [-f.w - 7, -1.4], [-f.w - 0.3, -0.7]], { mat: 'vanilla', step: 3 });
  kerb(k, P.TERRACE, { side: 1, mat: 'cream' }); kerb(k, P.TERRACE, { side: -1, mat: 'cream', to: gap ? 130 : undefined }); if (gap) kerb(k, P.TERRACE, { side: -1, mat: 'cream', from: 149 });
  // piped along the outer edge, a dab every few steps
  const path = k.curve(P.TERRACE); k.prop('dab', () => { for (const [r, y] of [[1.15, 0], [0.85, 0.6], [0.5, 1.15]]) k.cyl(r, 0.8, { mat: 'cream', at: [0, y, 0], r2: r * 0.72, sides: 8, id: 0.62 }); k.cone(0.34, 0.7, { mat: 'cream', at: [0, 1.7, 0], sides: 6, id: 0.62 }); });
  for (let s = 5; s < path.length - 4; s += 4.2) { const f = path.at(s), x = f.w + 1.9; k.place('dab', { at: [f.pos.x + f.right.x * x, f.pos.y + f.right.y * x - 0.5, f.pos.z + f.right.z * x], rot: s * 31, scale: 0.9 + 0.25 * Math.sin(s), solid: false }); if (!gap || s < 129 || s > 150) k.place('dab', { at: [f.pos.x - f.right.x * x, f.pos.y - f.right.y * x - 0.5, f.pos.z - f.right.z * x], rot: s * 17, scale: 0.8 + 0.2 * Math.sin(s * 1.3), solid: false }); }
}

/** Somebody is always celebrating something: sardines on a string, from stick to stick across the road. */
export function bunting(k: TrackKit): void {
  const path = k.curve(P.TERRACE), hues: Hex[] = [C.rasp, C.cream, C.mint, C.mango, '#6fb8ff'], top = (s: number, q: number): V3 => { const f = path.at(s), x = q * (f.w + 3.1); return [f.pos.x + f.right.x * x, f.pos.y + 8.4, f.pos.z + f.right.z * x]; };
  k.prop('sardine', () => k.extrude([[0, 0], [0.55, -0.5], [0.62, -1.2], [0.2, -1.9], [0.6, -2.6], [-0.6, -2.6], [-0.2, -1.9], [-0.62, -1.2], [-0.55, -0.5]], 0.14, flat(C.white)), { shadow: false });
  const on = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 6.4 * u * (1 - u), a[2] + (b[2] - a[2]) * u], posts = [[9, 1], [24, -1], [39, 1], [54, -1], [71, 1], [86, -1], [101, 1], [116, 1], [131, 1], [146, 1]].filter(([s]) => s < path.length - 6).map(([s, q]) => top(s, q)); k.prop('string', () => { for (let i = 1; i < posts.length; i++) k.tube(Array.from({ length: 9 }, (_, j) => on(posts[i - 1], posts[i], j / 8)), 0.07, { ...flat(C.ink), sides: 4, step: 3 }); }, { shadow: false }); k.deco(() => {
    for (const p of posts) { k.cyl(0.3, 12.6, { ...flat(C.stick, [p[0], p[1] - 12.2, p[2]]), sides: 7 }); k.ball(0.62, shine(C.cherry, p, { seg: 9 })); }
    for (let i = 1; i < posts.length; i++) { const [a, b] = [posts[i - 1], posts[i]], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2.5); for (let j = 1; j < n; j++) k.place('sardine', { at: on(a, b, j / n), rot: [0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]) / RAD, 5 * Math.sin(j * 2.1)], tint: hues[(i + j) % 5], scale: 0.85, solid: false }); }
  }); k.place('string', { at: [0, 0, 0], solid: false });
}

/** The way over the top: a bridge of wafer, a second waffle, the lid, the cherry. */
function lid(k: TrackKit): void {
  const [x, y, z] = LID.at, c = P.Y.crest, bridge = [[7.5, 0.5, 7], [12.5, 0.3, 3.5], [17.4, 0.04, 0]].map(([f, up, bank]): P.Stop => ({ p: [ahead(f)[0], c + up, ahead(f)[2]], w: 5.75, bank })); k.road(bridge, { mat: 'waferRoad', side: 'wafer', thick: 1.4 }); pad(k, bridge, 5, { w: 5.4, l: 4 }); // leaves the terrace as steep as that lies; and claws climb faster with a run-up
  k.group({ at: TOP.at, rot: TOP.yaw }, () => { k.box(11.5, y - c + 1.96, 3, { mat: 'waffle', at: [0, -2, 18], top: 'waferRoad' }); });
  k.cyl(LID.r, 2, { mat: 'wafer', at: [x, y - 2, z], top: 'waferRoad', sides: 36 }); const w = ahead(17); k.deco(() => { for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, X = x + Math.sin(a) * (LID.r + 0.4), Z = z + Math.cos(a) * (LID.r + 0.4); if (Math.hypot(X - w[0], Z - w[2]) > 6.6 && Math.hypot(X - CHERRY[0], Z - CHERRY[2]) > 7) k.place('dab', { at: [X, y - 1.2, Z], rot: i * 40, scale: 1.05, solid: false }); } });
  // a bank of cream on either side: who comes at it askew slides along that and onto it
  k.group({ at: [CHERRY[0], y + 1.4, CHERRY[2]], rot: ROUND }, () => { for (const q of [-1, 1]) { const p = [[13, -12], [11.6, -9], [9.2, -5.5], [6.6, -1.2]].map(([u, v]): V3 => [q * u, 0, v]); k.tube(p, 1.5, { mat: 'cream', sides: 12, id: 0.62 }); for (const at of [p[0], p[3]]) k.ball(1.5, { mat: 'cream', at, seg: 12, id: 0.62 }); } });
  // it has been waiting all this time for somebody to jump on it
  k.ball(CHERRY_R, { ...shine(C.cherry, CHERRY, { seg: 28 }), surf: { type: 'bounce', power: 38 } });
  k.deco(() => { k.tube([[CHERRY[0] + 0.6, y - 0.2, CHERRY[2] - 3.2], [CHERRY[0] + 1.6, y + 5, CHERRY[2] - 6], [CHERRY[0] - 2, y + 11, CHERRY[2] - 10]], 0.36, flat('#6fae4a')); k.ball(1, flat('#6fae4a', [CHERRY[0] - 2.2, y + 11.2, CHERRY[2] - 10.2], { seg: 8 })); k.ball(0.9, lamp('#ffd9e2', [CHERRY[0] - 2.4, y - 1.4, CHERRY[2] + 3], { scale: [1.2, 0.6, 0.6], rot: [40, -40, 0], seg: 10 })); swirl(k, [CHERRY[0] + 1, y - 13, CHERRY[2] - 2], 6.6, 2); });
  { const [px, , pz] = ahead(23, -1); k.boostPad([px, y + 0.02, pz], 140, { w: 5, l: 7 }); }
}

/** From the cherry to the lake. The wind is weaker for the slow classes, or they would win three seconds here and the fast ones nothing. The fastest class is also pressed down before the last two doughnuts, or it would sail far over them. */
function flight(k: TrackKit): void {
  spring(k, CHERRY, SPRING, 0.55); doughnuts(k, HOOPS, 89.4);
  const [a, h, m, b] = [[96, -45.7], [150, -45], [178, -44.6], [246, -39.6]] as [number, number][], push: Force = [[0, 9], [0.8, 9], [1.1, 46]];
  draught(k, [{ a, b: h, lo: 36, hi: 74, push }, { a: h, b: m, lo: 30, hi: 74, push, down: [[1.1, -130]] }, { a: m, b, lo: 12, hi: 74, push: [[0, 9], [1.1, -75]], down: [[0, -106], [0.8, -24], [0.95, -14], [1.1, -56]] }]);
}
/** What ran down from the mint scoop. */
function melt(k: TrackKit): void { gutter(k, P.MELT, C.mint, { skirt: 24 }); const [x, y, z] = at(183, -29.4); soft(k, [x, y + 10, z], -110, 'SOFT LANDING\n(HAPPENS TO EVERYBODY)'); }

/** A half-pipe of cherry sauce, poured over chocolate. */
function sauce(k: TrackKit): void {
  const side = 3.2; k.sweep(P.SAUCE, (f) => [[-f.w - 2.4, side], [-f.w - 0.4, 1.1], [-f.w + 1.6, 0], [f.w - 1.6, 0], [f.w + 0.4, 1.1], [f.w + 2.4, side]], { mat: 'sauce', smooth: true });
  k.sweep(P.SAUCE, (f) => [[f.w + 2.4, side + 0.02], [f.w + 4, side - 0.4], [f.w + 3.4, 0.4], [f.w - 1, -3], [-f.w + 1, -3], [-f.w - 3.4, 0.4], [-f.w - 4, side - 0.4], [-f.w - 2.4, side + 0.02]], { mat: 'choc', smooth: true, step: 2.4 });
  // chocolate legs in the melted ice cream, and a lid on either end of its sides: they are hollow, and one walked in from the wood
  const path = k.curve(P.SAUCE), lid = (f: G.Frame): [number, number][] => [[f.w - 1.6, -0.06], [f.w + 0.4, 1.04], [f.w + 2.46, side + 0.03], [f.w + 4.04, side - 0.38], [f.w + 3.44, 0.38], [f.w - 1, -3.03], [f.w - 1.6, -0.06]]; // a hair wider than they are, or one looks in beside it
  for (const f of [path.frames[0], path.frames[path.frames.length - 1]]) for (const q of [-1, 1]) k.add(G.sweep([-0.15, 0.15].map((d) => ({ ...f, pos: f.pos.clone().addScaledVector(f.tan, d) })), (r) => (q > 0 ? lid(r) : lid(r).map(([x, y]): [number, number] => [-x, y]).reverse()), { smooth: false, caps: true }), { mat: 'choc' });
  for (const s of [6, 24, 42]) { const f = path.at(s); k.cyl(3.4, Math.max(1, f.pos.y - 1), { mat: 'choc', at: [f.pos.x, -1.6, f.pos.z], r2: 4.6, sides: 12 }); }
  // the lip one leaps from
  const e = P.TERRACE[P.TERRACE.length - 1].p; k.box(16, 0.5, 5, { mat: 'lip', at: [e[0] - 2.2, e[1] - 0.4, e[2] - 0.35], rot: [0, 97, 0] });
}

/** What makes it a sundae. */
export function toppings(k: TrackKit, fan: [number, number] = [250, 24] /* where the wafers stick in the raspberry */): void {
  const { vanilla: v, rasp: r, mint: m } = SCOOP;
  // chocolate over the raspberry, still running, and whipped cream on top of that
  k.ball(r.r + 0.7, { mat: 'choc', at: r.at, part: 0.2, seg: 36, id: 0.44 }); for (let i = 0; i < 17; i++) { const a = i * 21.2 + k.rng.range(-5, 5), t = 36 + k.rng.range(4, 26), n = 5; k.tube(Array.from({ length: n + 1 }, (_, j) => on(r, a, 30 + ((t - 30) * j) / n, 0.1)), (u) => 1.5 + 0.5 * u, { mat: 'choc', sides: 7, id: 0.44, step: 1.6 }); k.ball(2.1, { mat: 'choc', at: on(r, a, t, 0.1), seg: 9, id: 0.44 }); }
  swirl(k, on(r, 0, 0, -1), 9.5, 4);
  // two rolled wafers and a fan
  for (const [a, t, l, tilt] of [[200, 34, 40, [-26, 8]], [232, 30, 46, [-14, 24]]] as [number, number, number, [number, number]][]) k.group({ at: on(m, a, t, -6), rot: [tilt[0], 0, tilt[1]] }, () => { k.cyl(3, l, { mat: 'roll', at: [0, 0, 0], sides: 18, r2: 3.1 }); k.cyl(2.3, 0.3, { ...flat('#6b3a24', [0, l + 0.02, 0]), sides: 16 }); });
  k.group({ at: on(r, fan[0], fan[1], 0), rot: [0, fan[0], -8], scale: 1.3 }, () => { for (let i = 0; i < 7; i++) k.group({ rot: [0, 0, -42 + i * 14] }, () => k.extrude([[-1.5, 0], [1.5, 0], [3, 21], [0, 23], [-3, 21]], 0.7, { mat: 'wafer', at: [0, 0, i * 0.12] })); });
  // the little paper umbrella, for the sun
  k.group({ at: on(v, 305, 40, -1), rot: [-20, 0, 26] }, () => { k.cyl(0.5, 26, { ...flat(C.stick), sides: 7 }); k.cyl(13, 7, { mat: 'awning', at: [0, 21, 0], r2: 0.3, sides: 10, open: true, flat: true }); k.ball(1, shine(C.cherry, [0, 28.4, 0], { seg: 9 })); });
  // sprinkles, every one of them the size of a cat
  k.prop('sprinkle', () => { k.cyl(0.5, 2.2, { mat: 'shine', at: [0, -1.1, 0], sides: 6 }); }, { shadow: false }); const hues: Hex[] = [C.rasp, C.mango, C.mint, C.lemon, '#6fb8ff', '#c08cff', C.white]; const strew = (s: { at: V3; r: number }, n: number, t0: number, t1: number, keep: (p: V3) => boolean): void => { for (let i = 0; i < n; i++) { const p = on(s, k.rng.range(0, 360), k.rng.range(t0, t1), 0.25); if (keep(p)) k.place('sprinkle', { at: p, rot: [k.rng.range(50, 130), k.rng.range(0, 360), 0], tint: k.rng.pick(hues), solid: false }); } };
  strew(v, 150, 8, 82, (p) => p[1] > 3 && p[1] < 34); strew(m, 90, 34, 80, (p) => Math.hypot(p[0] - ahead(16)[0], p[2] - ahead(16)[2]) > 9); strew(r, 40, 40, 80, (p) => p[1] > 34);
}

/** Somebody left the spoon in. Somebody else lies in it. */
export function spoon(k: TrackKit): void {
  k.group({ at: [-26, -2, 79], rot: [0, 148, 0] }, () => { k.group({ rot: [-58, 0, 0] }, () => { k.tube([[0, 6, 0], [0, 30, 0.6], [0, 62, -2]], (u) => 1.1 + 1.5 * u * u, { ...shine('#c9d6ea'), sides: 8, step: 4 }); k.ball(3.4, { ...shine('#c9d6ea', [0, 63, -2]), scale: [1, 1.3, 0.35], seg: 14 }); }); k.ball(9, { ...shine('#c9d6ea', [0, 1.2, -4]), scale: [0.8, 0.3, 1.1], seg: 20 }); });
  k.sign({ at: [-12, 9.5, 87.5], rot: 190, size: [11, 5], text: 'SHARE?\nNO.', fg: C.white, bg: C.rasp, shape: 'round', border: C.white }); k.box(0.7, 10, 0.7, flat(C.stick, [-12, 0, 88]));
}
