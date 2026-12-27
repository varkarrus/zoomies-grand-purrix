// Who has found the loose end, who does something about it, and how all of that is lit: the look of Unravelled and everything beside its road.
import type { DeepPartial, Hex, MotionContext, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { CREST, EDGE, FOOT, half, PAWS, rise, SILL_Y, TOP_Y } from './yarnbow_back_road.ts';
import { SKY, SUN } from './yarnbow_back_sky.ts';
import { kinds } from './yarnbow_clutter.ts';
import { board, bowlCat, flag, outpost } from './yarnbow_crowd.ts';
import { comet, EARTH, earth, face, planets } from './yarnbow_far.ts';
import { HOME, materials, YARN } from './yarnbow_looks.ts';
import { at, BAND, CHIN_Y, HIGH, HOLE, KNIT, LOOP_Y, M, POLE_L, POLE_R, POLE_UP, SPLIT, spot, tilt, Z0 } from './yarnbow_plan.ts';
import { add, cos, ease, from, ground, mix, off, sin } from './yarnbow_shapes.ts';
import { height, kittenBody, kittenHead } from './yarnbow_show.ts';
import { bar, dish, needle, yarnBall } from './yarnbow_sights.ts';
import { buttons, moth, prince, station } from './yarnbow_wonders.ts';

export const DAWN: DeepPartial<StyleSpec> = {
  sky: { top: '#141a4a', mid: '#c8507a', bottom: '#2a1448', glsl: SKY },
  fog: { color: '#b0507c', near: 260, far: 1300, max: 0.46 },
  sun: { dir: [-0.3, 0.62, SUN[2]], color: '#ffd2a0', intensity: 0.95, shadow: '#5a3cb4', shadowStrength: 0.55 },
  ambient: { sky: '#ffc9c4', ground: '#8a6ae0', intensity: 0.62 },
  ink: { color: '#2a0f3c', width: 1.6, strength: 0.85 },
  bloom: { strength: 0.5, threshold: 0.95, radius: 0.8 },
  grade: { vignette: 0.2, paper: 0.12, saturation: 1.12 },
};
/** The front's materials, but every light that runs along the road runs the other way, and the arrows close up on the last climb. */
export function wool(k: TrackKit): void {
  const last = 'step(4.,wpos.z)*smoothstep(112.,96.,wpos.z)*step(150.,wpos.x)*step(26.,wpos.y)*step(wpos.y,80.)';
  materials(k, (g) => g.replaceAll(HOME, last).replaceAll('((row + 1.1', '((-row + 1.1').replaceAll('fract(row/84.', 'fract(-row/84.').replaceAll('uv.y*.7-time', 'uv.y*.7+time'));
  k.mat('pulled', { tex: 'yarn', color: '#ffffff', scale: 2.4, glsl: 'emissive += albedo*(.30 + .9*pow(fract(uv.y*.035 - time*.9), 6.));' }); // a thread that somebody is winding in
  k.mat('card', { tex: 'cardboard', color: '#c99a63', scale: 7, glsl: 'emissive += albedo*.12;' });
}

// --------------------------------------------------------------------------------------------------------------- the kitten
/** The middle of its head on the last lap. It has rainbow in front of it, and it is having the best day of its life. */
const HEAD: V3 = [268, 84, 168], TURN = -104;
/** How far away it still is: it comes nearer with every lap that the first cat begins. */
const away = (ctx: MotionContext, seen: number[], t: number): number => { const n = Math.min(3, Math.max(1, ctx.leaderLap)) - 1; if (n !== seen[0]) { seen[2] = seen[1]; seen[0] = n; seen[3] = t; } return (seen[1] = mix(seen[2], [92, 44, 0][n], ease((t - seen[3]) / 5))); };
function kitten(k: TrackKit): void {
  const put = (dx: number, dy: number, dz: number, d: number): V3 => [HEAD[0] + d + dx * cos(TURN) + dz * sin(TURN), HEAD[1] + dy + d * 0.12, HEAD[2] + d * 0.35 - dx * sin(TURN) + dz * cos(TURN)], S = (): number[] => [0, 92, 92, -9];
  /** Left, right, left, right: which paw is hauling. */
  const haul = (t: number, q: number): number => Math.sin(t * 3.1 + (q > 0 ? 0 : Math.PI));
  { const s = S(); k.mover('kitten head', { solid: false, motion: (t, pos, quat, ctx) => { pos.set(...put(0, 1.6 * Math.sin(t * 6.2), 0, away(ctx, s, t))); rotQuat([9 + 2 * Math.sin(t * 6.2), TURN + 6 * Math.sin(t * 3.1), 9 * Math.sin(t * 3.1)], quat); }, build: () => kittenHead(k) }); }
  { const s = S(); k.mover('kitten body', { solid: false, motion: (t, pos, quat, ctx) => { pos.set(...put(0, 0, 0, away(ctx, s, t))); rotQuat([0, TURN, 3 * Math.sin(t * 3.1)], quat); }, build: () => kittenBody(k) }); }
  { const s = S(); k.mover('kitten tail', { solid: false, motion: (t, pos, quat, ctx) => { pos.set(...put(0, 56, -236, away(ctx, s, t))); rotQuat([0, TURN, 26 * Math.sin(t * 2.3)], quat); }, build: () => { k.tube([[0, -20, 10], [0, 24, -14], [6, 66, -18], [20, 104, -12], [44, 124, -4], [60, 112, 0]], (t) => mix(16, 9, t), { mat: 'starfur', sides: 16, step: 6 }); k.ball(9, { mat: 'starfur', at: [60, 112, 0] }); } }); }
  for (const q of [-1, 1]) { const s = S(); k.mover(q > 0 ? 'left paw' : 'right paw', { solid: false, motion: (t, pos, quat, ctx) => { const h = haul(t, q); pos.set(...put(q * 30, -40 + 7 * Math.cos(t * 3.1 + (q > 0 ? 0 : Math.PI)), 66 + 13 * h, away(ctx, s, t))); rotQuat([-24 + 16 * h, TURN, q * 8], quat); }, build: () => {
    k.tube([[0, -34, -58], [0, -18, -34], [0, -4, -12], [0, 0, 0]], (t) => mix(16, 12, t), { mat: 'starfur', sides: 16, step: 5 }); k.ball(14, { mat: 'starfur', scale: [1.1, 0.8, 1.1], seg: 26 }); for (let i = 0; i < 4; i++) { const x = -10.5 + i * 7; k.ball(5.4, { mat: 'starfur', at: [x, -2, 11 - Math.abs(i - 1.5) * 1.6], seg: 14 }); k.ball(2.3, { mat: 'bean', at: [x, -6, 12.5 - Math.abs(i - 1.5) * 1.6], scale: [1, 0.7, 1], seg: 10 }); }
  } }); }
  // what it has got out of the road so far
  k.mover('tangle', { solid: false, motion: (t, pos, quat, ctx) => { const x = ctx.finalT < 0 ? 0 : ease((ctx.finalT * (ctx.pace ?? 1) - 19) / 4); pos.set(PAWS[0] + 6, x <= 0 ? -4000 : PAWS[1] - 62 + 24 * x, PAWS[2] + 6); rotQuat([0, 14 * Math.sin(t * 1.4), 7 * Math.sin(t * 3.1)], quat); }, build: () => {
    YARN.forEach((c, i) => { const a = i * 51.4, p: V3 = [15 * sin(a), (i % 3) * 7 - 4, 15 * cos(a)]; yarnBall(k, 11 + (i % 2) * 2, c as Hex, { at: p, winds: 4, seg: 22 }); k.tube([p, [p[0] * 1.9, p[1] + 13, p[2] * 1.9], [p[0] * 0.6, p[1] + 21, p[2] * 0.6 + 9], [-p[0], p[1] + 9, -p[2]]], 1.1, { mat: 'strand', tint: c, sides: 7, step: 3 }); });
  } });
}
/** The threads it is pulling at: they come out of the edges of the two halves of the road, and go with them when those give way. */
export function loose(k: TrackKit): void {
  const L: [1 | -1, number, number, V3[]][] = [[1, 46, 0, [[118, 66, 168], [168, 74, 176], [236, 58, 190]]], [1, 172, 1, [[34, 74, 152], [108, 88, 174], [184, 80, 178], [240, 66, 176]]], [-1, 40, 6, [[128, 62, 122], [172, 66, 128], [236, 52, 142]]], [-1, 160, 5, [[40, 72, 104], [110, 86, 122], [178, 76, 134], [240, 60, 148]]]];
  L.forEach(([q, u, c, way], i) => k.mover(`loose end ${i + 1}`, { solid: false, castShadow: false, motion: (t, pos, quat, ctx) => { const gone = ctx.finalT * (ctx.pace ?? 1) > 18.5; pos.set(0, gone ? -4000 : 0.7 * Math.sin(t * 6.2 + i), 0); quat.identity(); }, build: () => {
    const h = half(q, u), p = add(h.p, turnOut(q, u, h.w! + 0.4)); k.tube([p, add(p, [2, 4, q * 2]), ...way, [330, way[way.length - 1][1] - 4, way[way.length - 1][2] + 24]], 0.55, { mat: 'pulled', tint: YARN[c], sides: 7, step: 3 }); for (let j = 0; j < 4; j++) k.torus(0.9, 0.3, { mat: 'strand', tint: YARN[c], at: add(p, [j * 0.5 - 1, -0.1 + j * 0.3, 0]), rot: [70, j * 40, 0], seg: 12, sides: 5 });
  } }));
}
const turnOut = (q: number, u: number, d: number): V3 => { const o = at(SPLIT + u), p = from(o, 0, 0, q * d, 0); return [p[0] - o.x, 0, p[2] - o.z]; };

// ----------------------------------------------------------------------------------------------------- beside the road
/** The orange planet inside the first ear is used up. What is left is the core, and a care label that has become true. */
function core(k: TrackKit): void {
  const c = from(at(M.ear1), HIGH(M.ear1) + 5, 0, -32, 0), yaw = at(M.ear1 + 70).yaw; k.mover('empty planet', { solid: false, motion: (t, pos, quat) => { pos.set(c[0], c[1] + 1.2 * Math.sin(t * 0.8), c[2]); rotQuat([8 * Math.sin(t * 0.6), yaw + 12 * Math.sin(t * 0.35), 24 + 5 * Math.sin(t * 0.5)], quat); }, build: () => {
    k.lathe([[8.4, -17], [9.6, -17], [9.6, 17], [8.4, 17], [8.4, -17]], { mat: 'card', sides: 32 }); for (let i = 0; i < 4; i++) k.torus(9.9, 0.55, { mat: 'strand', tint: '#ffb52e', at: [0, -10.5 + i * 1.05, 0], seg: 34, sides: 6 }); k.tube([[9.8, -6.6, 1], [12, -5, 5], [17, -8, 7], [20, -14, 3], [25, -15, 6]], 0.5, { mat: 'strand', tint: '#ffb52e', sides: 6 });
    k.sign({ at: [0, 4, 10.4], size: [15, 9.6], text: '0% WOOL', font: 'display', fg: '#3a2470', bg: '#fff3dc', border: '#d9668f', shape: 'rect' });
  } }); k.ball(15, { mat: '', only: 'collision', at: c, seg: 14, surf: 'bounce' });
  // from here to the wave it is downhill, and off the core or past it one could sail right across. But the sun is about to rise, and its wind blows between the Earth and the bend: whoever tries is blown back
  const x = (EARTH[0] - c[0]) / 61.7, z = (EARTH[2] - c[2]) / 61.7; k.zone('wind', [c[0] + x * 13.5, 45, c[2] + z * 13.5], [30, 56, 61], { rot: Math.atan2(x, z) * (180 / Math.PI), dir: [z * 160, 0, -x * 160], name: 'solar wind' });
}
/** Two needles and what hangs on them: someone knits against the clock. `p` = where the needles cross. */
function knitting(k: TrackKit, name: string, p: V3, yaw: number, n: number): void {
  k.mover(name, { solid: false, castShadow: false, motion: (t, pos, quat) => { pos.set(p[0], p[1] + 0.12 * Math.sin(t * 17), p[2]); rotQuat([0, yaw, 5 * Math.sin(t * 8.5)], quat); }, build: () => {
    for (const q of [-1, 1]) needle(k, [q * 1.9, 1.5, 0.3 * q], [-q * 2.6, -0.4, -0.3 * q], 0.13, q > 0 ? '#ff8fc4' : '#6fdcff'); for (let i = 0; i < n; i++) k.box(2.7, 0.62, 0.22, { mat: 'strand', tint: YARN[i % 7], at: [0, -0.8 - i * 0.6, 0.12 * Math.sin(i)], round: 0.1 });
  } });
}
const post = (k: TrackKit, s: number, left: number, up: number, size: [number, number], text: string, bg: Hex): void => { // a board on two posts, for those who come
  const q = at(s), y = height(s), w = size[0] * 0.3; for (const x of [-w, w]) bar(k, from(q, y - 5, 0, left + x, 0), from(q, y + up - size[1] / 2 + 0.3, 0, left + x, 0), 0.18, 'metal', '#ffd3ea'); k.sign({ at: from(q, y + up, 0, left, 0), rot: q.yaw, size, text, font: 'display', fg: '#fff6d8', bg, border: '#ffd98a', shape: 'round', double: true });
};
function crowd(k: TrackKit): void {
  const O = (s: number, left: number, up: number, tint: Hex, poses: Parameters<typeof outpost>[5], more?: Parameters<typeof outpost>[6]): void => outpost(k, s, left, up, tint, poses, more, true);
  O(-46, 17, 0.4, '#ffe9c8', ['wave', 'sit', 'wave'], flag(k, '#ff5d6c', 'paw')); O(-104, -17, 0.4, '#e6dcff', ['sit', 'loaf']); O(M.cradle + 66, 21, 1.2, '#ffe9c8', ['sit', 'wave']); O(M.pole + 100, 20, 1, '#d9f1ff', ['sit', 'wave', 'loaf'], flag(k, '#ff9a3d', 'fish'));
  O(M.cheek + 8, -17.5, 1, '#ffd9ea', ['wave', 'sit', 'sit'], flag(k, '#45bdf0', 'paw')); O(M.ear1 + 40, 18.5, 2.4, '#d9f1ff', ['sit', 'loaf'], board(k, 'WE SAID\nPLEASE', 11, 6.2, '#c22c58')); O(22, 17.5, 0.6, '#ffe9c8', ['wave', 'wave', 'sit'], flag(k, '#6fd673', 'fish'));
  // the repair crew has started at the wrong end
  O(KNIT + 34, -20, 2.4, '#ffe9c8', ['sit', 'sit'], (top, yaw) => { board(k, 'BACK IN\n5 ROWS', 10.6, 6.2, '#3f8f5a')(top, yaw); [[-1.7, 9], [1.7, 13]].forEach(([x, n], i) => knitting(k, `knitting ${i + 1}`, add(top(x, 4.2), [0, 2.1, 0]), yaw, n)); });
  post(k, KNIT + 12, 22.5, 7, [12, 6.4], 'PLEASE DO\nNOT PULL', '#c22c58');
  { const q = at(EDGE + 26), p = from(q, 0, 0, 12.5, 0), y = tilt(p[0], p[2]); for (const x of [-3, 3]) bar(k, add(from(q, y - 3, 0, 12.5 + x, 0), [0, 0, 0]), from(q, y + 5.6, 0, 12.5 + x, 0), 0.18, 'metal', '#dfe6f5'); k.sign({ at: [p[0], y + 7.4, p[2]], rot: q.yaw, size: [11.5, 4.4], text: 'MILKY WAY\nGOING UP', font: 'display', fg: '#fff6d8', bg: '#3d5fd0', border: '#fff6d8', shape: 'round', double: true }); }
  { const s = M.cradle + 96; post(k, s, -14.5, 6.6, [9.4, 4.4], 'SCENIC\nROUTE', '#3f8f5a'); }
  // the same division, seen by those who come from its other end
  { const g = M.ring + 46, q = at(g), p = from(q, height(g), 0, -9.4, 0); bar(k, add(p, [0, -2, 0]), add(p, [0, 9.4, 0]), 0.24, 'metal', '#ffd3ea'); k.sign({ at: add(p, [0, 11.7, 0]), rot: q.yaw, size: [11, 4.9], text: 'CATSINI\nDIVISION', font: 'display', fg: '#fff6d8', bg: '#c22c58', border: '#ffd98a', shape: 'round', double: true }); }
}
/** A cat with a ladder on the sill mends the last frayed thread, or would, if it were not asleep in its bowl. */
function mender(k: TrackKit): void { const q = at(M.curl + 27), p = from(q, SILL_Y - 0.4, 0, -16, 0); yarnBall(k, 4.6, '#ff9ad2', { at: p, dark: '#ffd0ea', winds: 4, seg: 22, tail: [[4.4, 1, 0], [7, 0, 2], [9, 1.4, 0]] }); bowlCat(k, add(p, [0, 4.4, 0]), q.yaw + 40, '#8ff0dc', 'sleep'); }

function lights(k: TrackKit): void {
  const glow = (p: V3, c: Hex, radius: number, intensity = 1.1): void => { k.light(p, c, { radius, intensity }); };
  glow(spot(-4, 15), '#ffd98a', 36); glow(from(at(M.jowl), 72, -6, 0, 0), '#ff9fc0', 40); glow(from(at(M.cradle), 66, 0, 0, 0), '#b18cff', 40); glow(from(at(M.pole), CHIN_Y, POLE_L / 2, HOLE.left, HOLE.up + 2), '#ffb25a', 26, 1.6); glow(from(at(M.ring), 74, 0, -12, 0), '#ff9a6a', 44); glow(rise(40), '#bfe0ff', 40, 1.3); glow(from(at(M.loop), LOOP_Y, 0, 4, 20), '#ffe6a8', 34, 1.3);
  glow(spot(M.ear2, 14, -14), '#7fe6ff', 34); glow(spot(SPLIT + 112, 24), '#ff9fc0', 48, 1); glow(spot(M.ear1 + 6, 19, -14), '#ffa63d', 34); glow(from(at(FOOT - 8), 46, 0, 0, 0), '#ffd84a', 36);
}
/** Boxes and kibble; the kibble of the ways through is laid where those are built. */
function treats(k: TrackKit): void {
  const row = (s: number, y: number, gap = 2.8, side = 0): void => { const q = at(s); k.items(from(q, y, 0, side, 0), q.yaw + 180, { gap }); };
  row(Z0 + 62, HIGH(Z0 + 62)); row(M.cradle + 22, CHIN_Y + 0.4, 2.6);
  for (const x of [-3, 0, 3]) k.items(add(rise(46, x - 1.4), [0, -0.9, 0]), at(EDGE - 46).yaw + 180, { count: 1 }); // in the middle of the third star ring
  for (let i = 0; i < 7; i++) k.items(spot(KNIT + 5, 0, (3 - i) * BAND * 0.97), at(KNIT).yaw + 180, { count: 1 }); row(M.ear1 + 2, HIGH(M.ear1 + 2));
  k.kibble([Z0 + 40, Z0 + 28, Z0 + 16, Z0 + 4].map((s) => spot(s, 0.9)), 5, 0); k.kibble([0.2, 0.4, 0.6, 0.8].map((t) => spot(mix(M.ear2 + 40, M.ear2 + 4, t), 0.9, -3)), 5, 0); k.kibble([24, 14, 4].map((s): V3 => from(at(s), TOP_Y + 0.9, 0, -2.5, 0)), 3, 0);
}
/** The sewing basket again, a day later: how far along the front's plan, how far right of its middle, what. */
function basket(k: TrackKit): void {
  kinds(k); let n = 0; const put = (s: number, side: number, kind: string, up?: number): void => { const f = ground(from(at(s), up ?? height(s), 0, 0, 0)); k.knock(kind, off(f, side, 0.02), { rot: at(s).yaw + ((n++ * 37) % 24) - 12 }); };
  const pins = (s: number, side: number, rows: number, kind: (i: number) => string): void => { let i = 0; for (let r = 0; r < rows; r++) for (let j = 0; j <= r; j++) put(s - r * 1.55, side + (j - r / 2) * 1.75, kind(i++)); }; // the point of the triangle looks at whoever comes
  pins(Z0 + 100, 4.6, 3, (i) => `spool ${i}`); pins(Z0 + 24, -4.6, 3, () => 'rocket');
  for (const [d, q] of [[134, -1], [98, 1], [62, -1], [28, 1]]) { put(M.cradle + d, q * 6.3, 'bell'); put(M.cradle + d - 1.9, q * 7.2, 'bell'); }
  put(M.pole - 14, -6, 'carton'); put(M.pole - 15.8, -7, 'carton'); put(M.land + 14, 6.8, 'cushion'); put(M.land + 12, 7.8, 'buttons'); put(M.land + 13, -7, 'thimble');
  put(M.curl + 22, 8.6, 'ball pink', SILL_Y); put(M.curl + 20, 9.6, 'ball lemon', SILL_Y); put(M.curl + 24, -9, 'ball mint', SILL_Y); put(M.cheek + 4, 6.4, 'spool 4'); put(M.cheek + 2.4, 7.2, 'spool 5');
  put(KNIT + 26, -9.6, 'spool 0'); put(KNIT + 24, -10.8, 'spool 2'); put(KNIT + 25, 9.8, 'thimble'); put(KNIT + 23, 10.6, 'spool 6'); put(SPLIT - 14, -9, 'ball lemon'); put(SPLIT - 16, 9, 'ball mint'); put(FOOT + 22, 7, 'cushion'); put(CREST - 18, -6.8, 'rocket', TOP_Y); put(CREST - 20, -6, 'rocket', TOP_Y);
  const o = at(M.pole + POLE_L / 2), top = CHIN_Y + POLE_UP + POLE_R; for (const [f, l] of [[-4.5, 4.9], [2.5, 5.2], [-1.5, -5.1], [5.2, -4.8]]) { const p = from(o, top, f, l, 0); k.knock('baobab', off(ground(p), -l, 0.02), { rot: f * 40 }); }
}

export function dawnShow(k: TrackKit): void {
  earth(k); face(k, true); planets(k); dish(k); station(k); prince(k, true); buttons(k); moth(k, 'STILL\nHUNGRY'); comet(k, 'comet gold', [0, 96, -20], -330, 330, 40, 61, 0.42, 2.4, '#ffb52e', '#ff7fb0'); comet(k, 'comet blue', [-70, 142, -5], 58, 100, -14, 37, 0.62, 1.2, '#45bdf0', '#d8f4ff');
  kitten(k); loose(k); core(k); crowd(k); mender(k); lights(k); treats(k); basket(k);
}
