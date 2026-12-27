// Scaffold Scramble, dressing: the first half of the climb. The ramp over the fresh cement, the bend round the crane, storey one and what dangles above it.
import { Quaternion, Vector3 } from 'three';
import type { Hex, SignData, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as S from '../props/street.ts';
import { C } from './scaffold_dress_yard.ts';
import { board, hat, Sticks } from './scaffold_parts.ts';
import type { Plan } from './scaffold_plan.ts';

const RAD = Math.PI / 180, MUD = -0.06, CEMENT = -0.8, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), q1 = new Quaternion();

/** How steep the road is, in degrees. */
export const slope = (P: Plan, s: number): number => (Math.asin(P.frame(s).tan.y) * 180) / Math.PI;
/** Paint on the road, to be read by those who come along it. */
export function paintOn(k: TrackKit, P: Plan, s: number, side: number, size: [number, number], what: { text?: string; icon?: SignData['icon']; fg?: Hex; font?: 'display' | 'hand' | 'brush'; turn?: number }): void {
  k.sign({ at: P.p(s, side, 0.07), rot: [-90 + slope(P, s), P.deg(s) + 180, what.turn ?? 0], size, fg: what.fg ?? C.cream, text: what.text, icon: what.icon, font: what.font ?? 'display' });
}
/** Something that stands across the way: x = to the left, z = the way the cats run, y = 0 on the road. Turn signs by 180 so that those who come can read them. */
export const across = (k: TrackKit, P: Plan, s: number, fn: (w: number) => void): void => { k.group({ at: P.p(s), rot: P.deg(s) }, () => k.deco(() => fn(P.w(s)))); };
/** Arrow boards along the outside of a bend: cream on violet, because green means faster and orange means road. */
export function bendBoards(k: TrackKit, P: Plan, s0: number, s1: number, n: number, side: -1 | 1, y = 2.5, out = 0.32): void {
  for (let i = 0; i < n; i++) { const s = s0 + ((s1 - s0) * i) / (n - 1); k.sign({ at: P.p(s, side * (P.w(s) + out), y), rot: [0, P.deg(s) + side * (90 + 14), side > 0 ? 180 : 0], size: [3.1, 3.1], icon: 'chevrons', fg: C.cream, bg: '#6a3f86', shape: 'round', double: true }); }
}

/** A windsock in the shape of a carp, as it is flown when somebody small lives in the house. `at` = its mouth. */
function carp(k: TrackKit, at: V3, yaw: number, L: number, tint: Hex): void {
  const s = G.shape(), n = 12, m = 4, half = (u: number): number => (u < 0.78 ? 0.62 + 0.42 * Math.sin((u / 0.78) * Math.PI * 0.62) - 0.62 * (u / 0.78) ** 3 : 0.32 + (u - 0.78) * 3.4) * L * 0.24;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = (j / m) * 2 - 1, notch = u > 0.99 ? -0.12 * (1 - Math.abs(v)) : 0; G.vert(s, (u + notch) * L, v * half(u) - u * u * L * 0.1, 0.05 * Math.sin(u * 9) * L, 0, 0, 1, u, v); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; s.i.push(a, b, b + 1, a, b + 1, a + 1); }
  k.group({ at, rot: yaw }, () => { k.add(s, { mat: 'flag', tint, solid: false }); for (const q of [-1, 1]) for (const [r, t, d] of [[0.075, C.cream, 0.1], [0.04, C.ink, 0.13]] as const) k.cyl(r * L, 0.03, { mat: 'print', tint: t, at: [0.17 * L, 0.05 * L, 0.05 * Math.sin(1.5) * L + q * d], rot: [90, 0, 0], sides: 10, solid: false }); });
}

/** Where somebody lay down in the cement. All four legs, the tail, regrets. */
function belly(k: TrackKit, at: V3, rot: number, s: number): void {
  k.group({ at, rot, scale: [s, 1, s] }, () => { const d = (x: number, z: number, a: number, b: number, r = 0): void => { k.cyl(1, 0.04, { mat: 'print', tint: '#6f6788', at: [x, 0, z], scale: [a, 1, b], rot: r, sides: 14 }); }; d(0, 0, 1.3, 1.9); d(0, 2.5, 1.05, 0.95); for (const q of [-1, 1]) { k.box(0.8, 0.04, 0.8, { mat: 'print', tint: '#6f6788', at: [q * 0.66, 0, 3.2], rot: 45 }); d(q * 1.5, 1.3, 0.85, 0.42, q * 24); d(q * 1.5, -1.3, 0.85, 0.45, -q * 24); } d(0.7, -2.8, 0.34, 1.3, -30); });
}

/** Everything beside and over the ramp that leads across the fresh foundations. */
export function ramp(k: TrackKit, U: Plan): void {
  const a = U.at;
  paintOn(k, U, a.ramp + 17, 0, [9, 3], { text: 'THIS WAY UP', fg: '#5b3f86' }); paintOn(k, U, a.ramp + 24, 0, [5, 5], { icon: 'arrowU', fg: '#5b3f86' });
  k.deco(() => {
    // fish on poles: the wind comes out of the sunset, and everybody can see how high the road is going to be
    const P = new Sticks(); ([[118, C.teal], [136, C.yellow], [154, C.rose], [172, C.cream], [206, C.blue], [224, C.rose], [242, C.teal], [259, C.yellow]] as const).forEach(([s, tint], i) => { const p = U.pose(s), y = Math.max(19.4, U.h(s) + 15.4), z = -114.4 - (i % 2) * 1.6; /* high enough to leave the sun free, and what stands before it */ P.add([p.x, MUD, z], [p.x, y + 0.6, z], 0.2); k.ball(0.42, { mat: 'paint', tint: C.yellow, at: [p.x, y + 0.9, z], seg: 8 }); carp(k, [p.x + 0.2, y - 1.6, z - 0.2], 52, 8.4, tint); }); P.done(k, 'white');
    // the warning, and those who had to make sure
    board(k, [59, MUD, -113.2], 62, 9, 5, 2.4, 'paint', () => { k.sign({ at: [0, 4.9, 0.3], size: [8, 3.6], text: 'WET\nCEMENT', fg: C.cream, font: 'display' }); }, C.red);
    for (let i = 0; i < 11; i++) { const u = i / 10; k.sign({ at: [73 - u * 27, CEMENT + 0.05, -110.6 + u * 3.4 + (i % 2) * 1], rot: [-90, 96, 0], size: [1.5, 1.5], icon: 'paw', fg: '#6f6788' }); } k.spectator([43.6, CEMENT - 0.55, -106.6], 60, { coat: 2, pose: 'sit' }); k.torus(1.5, 0.22, { mat: 'print', tint: '#c9c1da', at: [43.6, CEMENT, -106.6], seg: 16, sides: 5 });
    board(k, [38.6, CEMENT - 0.4, -108.4], 58, 6.6, 2.8, 2.2, 'paint', () => { k.sign({ at: [0, 3.6, 0.3], size: [6, 1.9], text: '(CONFIRMED)', fg: C.ink, font: 'hand' }); }, C.cream);
    belly(k, [24, CEMENT + 0.03, -107], 70, 1.5); belly(k, [2, CEMENT + 0.03, -108], 130, 1.1); S.wheelbarrow(k, [12, CEMENT - 1, -108.4], { scale: 0.5, rot: 200, load: 'sand', solid: false });
    // iron for columns to come, with something round on every tip: regulations
    for (const [x, z, h] of [[-26, -110, 4], [-60, -109, 6], [-44, -74, 5], [-22, -70, 7], [-66, -70, 4]] as const) { k.box(4.4, h, 4.4, { mat: 'concrete', at: [x, CEMENT - 0.2, z] }); const R = new Sticks(); for (const u of [-1.4, 1.4]) for (const v of [-1.4, 1.4]) { R.add([x + u, CEMENT + h - 0.4, z + v], [x + u * 1.06, CEMENT + h + 4.2, z + v * 1.06], 0.13); k.ball(0.42, { mat: 'paint', tint: C.orange, at: [x + u * 1.06, CEMENT + h + 4.4, z + v * 1.06], seg: 7 }); } R.done(k, 'oxide'); }
  });
  // how far was that? A leap lands ten behind the edge, a hasty one on the first line
  for (const [d, text] of [[2.4, 'OOPS'], [6.2, 'OKAY'], [10, 'GOOD'], [13.8, 'SHOW-OFF']] as const) { const s = a.pool1 + d; k.add(G.sweep(U.frames(s - 1.15, s - 0.95), (f) => [[0.7 - f.w, 0.06], [f.w - 0.7, 0.06]]), { mat: 'print', tint: '#5b3f86', solid: false }); for (const q of [-1, 1]) paintOn(k, U, s, q * 4.6, [text.length * 0.72, 1.5], { text, fg: '#5b3f86' }); }
  // two pieces of advice, before and after
  across(k, U, a.pool0 - 24, (w) => { const T = new Sticks(); for (const q of [-1, 1]) { T.add([q * (w + 1.6), -3, 0], [q * (w + 1.6), 12.6, 0], 0.26); T.add([q * (w + 1.6), 6, 0], [q * (w - 1), 12, 0], 0.16); } T.add([-w - 2.4, 12.2, 0], [w + 2.4, 12.2, 0], 0.24); T.done(k, 'tube'); k.box(14, 2.7, 0.3, { mat: 'paint', tint: C.teal, at: [0, 9.2, 0], round: 0.1 }); for (const q of [-1, 1]) k.box(0.14, 0.7, 0.14, { mat: 'rope', at: [q * 5.6, 11.7, 0] }); k.sign({ at: [0, 10.55, -0.2], rot: 180, size: [13, 2.4], text: 'MIND THE GAP', fg: C.cream, font: 'display' }); k.sign({ at: [0, 10.55, 0.2], size: [13, 2.2], text: 'MIND IT AGAIN', fg: C.cream, font: 'display' }); k.spectator(U.p(a.pool0 - 24, -3.4, 12.4), U.deg(a.pool0 - 24) + 190, { pose: 'loaf' }); });
  across(k, U, a.pool1 + 15, (w) => { k.group({ at: [-w - 2.2, -0.6, 0], rot: 160 }, () => { k.box(0.5, 4.4, 0.4, { mat: 'plankEnd', at: [0, 0, -0.3] }); k.box(7, 2.2, 0.3, { mat: 'paint', tint: C.teal, at: [0, 3.2, 0], round: 0.1 }); k.sign({ at: [0, 4.3, 0.2], size: [6.4, 1.9], text: 'WELL MINDED', fg: C.cream, font: 'display' }); }); });
}

/** A toy mouse, seventeen long, has been parked here since spring. */
export function wideLoad(k: TrackKit): void {
  k.group({ at: [24, MUD, -122], rot: 8 }, () => k.deco(() => {
    k.box(30, 1.3, 9, { mat: 'oxide', at: [0, 2, 0], round: 0.2 }); k.box(30.2, 0.4, 9.2, { mat: 'plankEnd', at: [0, 3.2, 0] }); for (const x of [-11, -7.6, 8, 11.4]) for (const q of [-1, 1]) { k.cyl(1.5, 1.2, { mat: 'dark', at: [x, 1.5, q * 3.6], rot: [90, 0, 0], sides: 14 }); k.cyl(0.7, 0.1, { mat: 'paint', tint: C.steel, at: [x, 1.5, q * 3.6 + (q > 0 ? 1.25 : -0.1)], rot: [90, 0, 0], sides: 10 }); }
    H.toyMouse(k, [1, 3.6, 0], { scale: 8.6, rot: 84, windup: true, color: C.felt, solid: false }); for (const x of [-3.4, 4.4]) k.tube([[x, 3.4, 4.7], [x, 9.6, 3.9], [x, 12, 0], [x, 9.6, -3.9], [x, 3.4, -4.7]], 0.24, { mat: 'paint', tint: C.yellow, sides: 6, step: 1.4 });
    k.group({ at: [15.3, 2.2, 0], rot: 90 }, () => { k.box(9.6, 2.4, 0.3, { mat: 'hazard' }); k.box(7.4, 1.7, 0.1, { mat: 'paint', tint: C.yellow, at: [0, 0.35, 0.2] }); k.sign({ at: [0, 1.2, 0.3], size: [7, 1.5], text: 'WIDE LOAD', fg: C.ink, font: 'display' }); });
    k.cyl(2, 0.5, { mat: 'paint', tint: C.yellow, at: [11.4, 1.6, 5.1], rot: [90, 0, 0], sides: 3 }); k.sign({ at: [11.4, 1.6, 5.7], size: [2, 0.9], text: 'CLAMPED', fg: C.ink, font: 'display' }); k.box(1, 0.7, 0.05, { mat: 'paint', tint: C.cream, at: [3.6, 9.2, 4.9], rot: [-20, 40, 0] });
  }));
  k.deco(() => { S.trafficCone(k, [42.6, MUD, -116.6], { scale: 0.42, solid: false }); S.trafficCone(k, [44.6, MUD, -121], { scale: 0.42, solid: false }); board(k, [4, MUD, -115.6], 70, 6.6, 3, 2.4, 'paint', () => { k.sign({ at: [0, 3.9, 0.3], size: [6, 2.6], text: 'NO PARKING', fg: C.red, font: 'display' }); }, C.cream); });
}

/** Round the crane: rules, notices, a footbridge for those who came to watch, and somebody's coloured feet. */
export function craneBend(k: TrackKit, U: Plan): void {
  const a = U.at; bendBoards(k, U, a.h1 + 12, a.h1e - 22, 7, 1);
  // the parting of the ways, just before the cabins
  k.group({ at: U.p(a.cab + 35, -U.w(a.cab + 35) - 6), rot: U.deg(a.cab + 35) + 180 }, () => k.deco(() => { k.cyl(0.24, 8.4, { mat: 'tube', at: [0, -0.6, 0], sides: 6 }); k.box(9, 2, 0.3, { mat: 'paint', tint: C.plum, at: [3.4, 5.6, 0.3], round: 0.1 }); k.sign({ at: [3.4, 6.6, 0.5], size: [8.4, 1.6], text: 'LONG WAY', fg: C.cream, font: 'display' }); k.sign({ at: [3.4, 6.6, 0.1], rot: 180, size: [8.4, 1.6], text: 'WRONG WAY', fg: C.cream, font: 'display' }); k.box(9, 2, 0.3, { mat: 'paint', tint: C.yellow, at: [-3.4, 3.2, 0.3], round: 0.1 }); k.sign({ at: [-3.4, 4.2, 0.5], size: [8.4, 1.6], text: 'STAFF ONLY', fg: C.ink, font: 'display' }); k.sign({ at: [-3.4, 4.2, 0.1], rot: 180, size: [8.4, 1.5], text: 'STILL STAFF ONLY', fg: C.ink, font: 'display' }); }));
  paintOn(k, U, a.cab - 8, 0, [9.6, 5.4], { text: 'SLOW', fg: '#5b3f86' }); paintOn(k, U, a.cab - 2.6, 1.4, [4.6, 3.4], { text: 'no', fg: C.red, font: 'brush', turn: 7 }); // two schools of thought
  const notice = (s: number, w: number, h: number, tint: Hex, turn: number, extra: () => void): void => { k.group({ at: U.p(s, U.w(s) + 1.5, 0), rot: U.deg(s) + 90 + turn }, () => k.deco(() => { for (const q of [-1, 1]) k.box(0.4, h + 6, 0.4, { mat: 'tube', at: [q * (w / 2 - 0.8), -1, -0.3] }); k.box(w, h, 0.35, { mat: 'paint', tint, at: [0, 4.9, 0], round: 0.1 }); k.group({ at: [0, 4.9, 0.22] }, extra); })); };
  notice(a.h1 + 22, 10, 6, C.cream, 48, () => { k.box(10, 1.6, 0.06, { mat: 'print', tint: C.blue, at: [0, 4.4, 0] }); k.sign({ at: [0, 5.2, 0.06], size: [9, 1.3], text: 'REGULATION 4.2', fg: C.cream, font: 'display' }); k.sign({ at: [0, 2.2, 0.04], size: [9, 3.8], text: 'IF I FITS\nI SITS', fg: C.ink, font: 'display' }); });
  notice(a.h1 + 47, 7, 8, C.cream, 48, () => { k.sign({ at: [0, 7, 0.04], size: [6.4, 1.6], text: 'MISSING', fg: C.red, font: 'display' }); k.box(5, 3.4, 0.05, { mat: 'print', tint: '#cfe3df', at: [0, 2.5, 0.02] }); k.ball(1.05, { mat: 'print', tint: '#8f86a8', at: [0.2, 3.7, 0.05], scale: [1.35, 0.8, 0.1], seg: 12 }); for (const q of [0.9, 1.7]) k.ball(0.42, { mat: 'print', tint: '#b48fae', at: [q, 4.6, 0.08], scale: [1, 1, 0.2], seg: 8 }); k.tube([[-1.1, 3.4, 0.1], [-1.8, 3.2, 0.1], [-2, 4.2, 0.1], [-2.3, 4.6, 0.1]], 0.07, { mat: 'print', tint: '#8f86a8', sides: 4 }); k.ball(0.12, { mat: 'print', tint: C.ink, at: [1.05, 3.9, 0.17], seg: 5 }); k.sign({ at: [0, 1.4, 0.04], size: [6.2, 1.9], text: 'GREY, SQUEAKS\nREWARD', fg: C.ink, font: 'hand' }); k.sign({ at: [0, 4.6, -0.42], rot: 180, size: [5, 3.6], text: 'STILL\nMISSING', fg: C.red, font: 'hand' }); });
  notice(a.h1 + 88, 10.6, 5.6, C.yellow, 44, () => { k.sign({ at: [0, 2.8, 0.04], size: [9.8, 4.8], text: 'HARD HATS MUST\nHAVE EAR HOLES', fg: C.ink, font: 'display' }); });
  // the footbridge
  across(k, U, a.h1 + 64, (w) => {
    const y = 10.8, L = w + 3.2, T = new Sticks(); for (const q of [-1, 1]) for (const z of [-1.6, 1.6]) { T.add([q * L, -6, z], [q * L, y + 3.4, z], 0.24); T.add([q * L, 2, z], [q * (L - 3.4), y - 0.2, z], 0.15); } for (const z of [-1.6, 1.6]) for (const h of [1.7, 3.2]) T.add([-L, y + h, z], [L, y + h, z], h > 2 ? 0.17 : 0.12); for (const q of [-1, 1]) T.add([q * L, y + 3.2, -1.6], [q * L, y + 3.2, 1.6], 0.15); T.done(k, 'tube'); k.box(L * 2 + 1.4, 0.35, 3.8, { mat: 'plankEnd', tint: 1.15, at: [0, y - 0.35, 0] });
    k.box(14.6, 2.2, 0.25, { mat: 'paint', tint: C.rose, at: [0, y - 2.55, -1.9], round: 0.1 }); k.sign({ at: [0, y - 1.45, -2.08], rot: 180, size: [14, 2], text: 'MIND YOUR TAIL', fg: C.cream, font: 'display' }); const s = a.h1 + 64, d = U.deg(s) + 180; ([[5.4, 8, 'sit'], [1.4, -10, 'wave'], [-5.2, -14, 'loaf']] as const).forEach(([x, r, pose], i) => k.spectator([x, y, -1], d + r, { pose, coat: [4, 9, 6][i] })); hat(k, [-3.4, y, -1.1], 20); S.paintBucket(k, [7.4, y, 0], { scale: 0.34, color: C.teal, solid: false });
  });
  // turquoise paint, and what became of it
  const s0 = a.h1 + 71; paintSpill(k, U, s0, 4.4, '#28b3a6'); for (let i = 0; i < 14; i++) paintOn(k, U, s0 + 3 + i * 2.1, 4 - i * 0.12 + (i % 2 ? 0.55 : -0.55), [1.5, 1.5], { icon: 'paw', fg: '#28b3a6', turn: 6 });
  // the mast in the middle of it all
  k.group({ at: [-103, 43, -51.6], rot: 60 }, () => k.deco(() => { k.box(7, 4.4, 0.3, { mat: 'paint', tint: C.cream, round: 0.1 }); k.sign({ at: [0, 3, 0.2], size: [6.4, 1.6], text: 'MAX. LOAD', fg: C.ink, font: 'display' }); k.sign({ at: [0, 1.3, 0.2], size: [6.4, 1.7], text: '1 POMPOM', fg: C.red, font: 'display' }); })); k.spectator([-101.4, 36.1, -52.4], 70, { pose: 'sleep' });
}

/** A puddle of paint on a slope. */
function paintSpill(k: TrackKit, P: Plan, s: number, side: number, tint: Hex): void {
  k.group({ at: P.p(s, side, 0.03), rot: [-slope(P, s), P.deg(s), 0] }, () => k.deco(() => { for (const [x, z, r, l] of [[0, 0, 1.7, 1.9], [1.2, -1.4, 0.9, 1], [-0.9, 1.5, 0.8, 1.2], [0.4, 2.3, 0.45, 0.9]] as const) k.cyl(1, 0.03, { mat: 'print', tint, at: [x, 0, z], scale: [r, 1, l], sides: 14 }); })); const p = P.p(s - 2.6, side + 1.4, 0.4); S.paintBucket(k, p, { scale: 0.4, rot: 40, color: tint, spilled: false, solid: false });
}

/** What hangs over storey one. Toys of this size are usually the first clue. */
export function toys(k: TrackKit, U: Plan): void {
  const top = 81.4; // the underside of storey two
  // they swing about the spot they hang from, so that no rope ever ends in mid-air
  const hang = ([x, y, z]: V3, len: number, bob: number, rate: number, name: string, build: () => void): void => { k.mover(name, { solid: false, motion: (t, p, q) => { p.set(x, y + bob * Math.sin(t * rate), z); q.setFromAxisAngle(Z, 0.08 * Math.sin(t * rate * 0.43 + x)).multiply(q1.setFromAxisAngle(X, 0.07 * Math.cos(t * rate * 0.4))); }, build: () => k.group({ at: [0, -len, 0] }, build) }); };
  const coil = (len: number, turns: number, r: number, mat: string, tint?: Hex): void => { k.tube(Array.from({ length: turns * 9 + 1 }, (_, i): V3 => { const u = i / (turns * 9), a = i * 0.6981; return [Math.cos(a) * r, u * len, Math.sin(a) * r]; }), 0.2, { mat, tint, sides: 5, step: 0.9 }); };
  hang(U.p(752, 0, -1.2), 22.4, 0.7, 2.1, 'toyBall', () => { k.ball(3.5, { mat: 'stripeball', at: [0, 0, 0], seg: 22 }); k.torus(3.52, 0.2, { mat: 'paint', tint: C.cream, seg: 26, sides: 5 }); k.group({ at: [0, 3.3, 0] }, () => coil(18.6, 9, 1, 'gloss', C.steel)); });
  hang(U.p(737, 0, -1.2), 17.4, 0, 1.7, 'toyMouse', () => { k.group({ rot: [0, 40, 0] }, () => { k.ball(2.3, { mat: 'paint', tint: C.felt, at: [0, 0, 0], scale: [0.9, 0.86, 1.4], seg: 16 }); k.ball(1.2, { mat: 'paint', tint: C.felt, at: [0, 0.2, 2.8], scale: [0.95, 0.9, 1.2], seg: 12 }); k.ball(0.3, { mat: 'paint', tint: C.rose, at: [0, 0.2, 4.3], seg: 6 }); for (const q of [-1, 1]) { k.ball(1, { mat: 'paint', tint: C.rose, at: [q * 1.2, 1.7, 2], scale: [1, 1, 0.35], seg: 10 }); k.ball(0.2, { mat: 'paint', tint: C.ink, at: [q * 0.66, 0.8, 3.7], seg: 6 }); } k.tube([[0, 0, -3], [0.6, -1.2, -5], [-0.4, -3.4, -6], [0.8, -5.4, -6.6]], 0.2, { mat: 'paint', tint: C.rose, sides: 5 }); }); k.cyl(0.13, 15.8, { mat: 'rope', at: [0, 1.8, 0], sides: 5 }); });
  hang([-51, top, 9], 26.4, 0, 2.6, 'toyFeather', () => { for (const [r, t, l, z] of [[-24, C.teal, 6, -0.2], [6, C.yellow, 7.4, 0], [30, C.rose, 5.6, 0.2]] as const) k.group({ rot: [0, 30, r + 180] }, () => { k.extrude([[0, 0], [0.9, 0.8], [1.2, l * 0.5], [0.7, l * 0.86], [0, l], [-0.7, l * 0.82], [-1.1, l * 0.45], [-0.8, 0.7]], 0.1, { mat: 'paint', tint: t, at: [0, 0, z] }); k.box(0.12, l * 0.94, 0.16, { mat: 'paint', tint: C.cream, at: [0, 0, z + 0.04] }); }); k.ball(0.8, { mat: 'gloss', tint: C.yellow, at: [0, 0.4, 0], seg: 10 }); k.cyl(0.13, 25.8, { mat: 'rope', at: [0, 0.6, 0], sides: 5 }); });
  k.deco(() => { k.cyl(0.9, 0.5, { mat: 'plushCream', at: [-51, top - 0.4, 9], sides: 12 }); for (const s of [737, 752]) k.torus(0.5, 0.16, { mat: 'paint', tint: C.yellow, at: U.p(s, 0, -1.3), rot: [90, 0, 0], seg: 12, sides: 5 }); });
  // washing instructions, on the rim of storey one
  k.mover('label', { solid: false, motion: (t, p, q) => { p.set(-98.4, 39.4, -10); q.setFromAxisAngle(Y, -112 * RAD).multiply(q1.setFromAxisAngle(X, 0.06 * Math.sin(t * 1.1))); }, build: () => { k.box(9, 12, 0.12, { mat: 'paint', tint: C.cream, at: [0, -12.4, 0] }); k.sign({ at: [0, -3, 0.1], size: [8, 2], text: '100% SISAL', fg: C.ink, font: 'display' }); k.sign({ at: [0, -6.2, 0.1], size: [8, 2.6], text: 'DO NOT IRON\nHAND WASH', fg: C.ink, font: 'hand' }); k.sign({ at: [0, -9.8, 0.1], size: [8, 2.4], text: 'NO DOGS', fg: C.red, font: 'display' }); } });
}
