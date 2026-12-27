// Scaffold Scramble, dressing: the tower itself. The furnished cubby hole, the wrong side of the wrapping, laundry, a pool that is not one, and who lives on the upper floors.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';
import * as F from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { across, bendBoards, paintOn, slope } from './scaffold_dress_climb.ts';
import { C } from './scaffold_dress_yard.ts';
import { hat, Sticks } from './scaffold_parts.ts';
import { H, P1, P2, P3, POST_H, POST_R, TIP_X } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';

const RAD = Math.PI / 180, AWAY = -900, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), q1 = new Quaternion();

/** Four claws, one stroke. Lies in the local x/y plane. */
export function claws(k: TrackKit, at: V3, rot: Rot, s = 1, tint: Hex = '#7a4a34'): void {
  k.group({ at, rot, scale: [s, s, 1] }, () => { for (const [x, y, l] of [[-0.9, -0.2, 1.7], [-0.3, 0.1, 2.1], [0.3, 0.12, 2], [0.9, -0.1, 1.6]] as const) k.extrude([[x - 0.1, y + l * 0.55], [x - 0.02, y + l], [x + 0.1, y + l * 0.5], [x + 0.16, y - l * 0.4], [x + 0.04, y - l], [x - 0.06, y - l * 0.45]], 0.03, { mat: 'print', tint, solid: false }); });
}
/** The same on the round side of a post: `deg` = compass direction it faces (0 = +z, 90 = +x). */
const onPost = (k: TrackKit, x: number, deg: number, y: number, s: number, roll = 0): void => claws(k, [x + Math.sin(deg * RAD) * (POST_R + 0.02), y, Math.cos(deg * RAD) * (POST_R + 0.02)], [0, deg, roll], s, '#8a5a3a');

/** Wear and tear: wherever somebody can climb, somebody has climbed. */
export function wear(k: TrackKit): void {
  for (const [y, u, r] of [[43, -2, 8], [47.4, 1.6, -6], [51.6, -0.6, 4]] as const) claws(k, [34.72, y, -20 + u], [0, -90, r], 1.5, '#8a5a3a'); // the block behind the hoist
  k.group({ at: [-58, 68, -36.5], rot: 104 }, () => { for (const [x, y, s, r] of [[-3, 5, 1.7, 6], [2.6, 9, 1.9, -8], [-1.4, 14.6, 1.7, 3], [3.4, 19.4, 1.5, -4], [-3.6, 23, 1.8, 9], [0.6, 28.4, 1.6, 0], [-2.2, 34, 1.7, -7], [2.8, 38.6, 1.8, 6]] as const) claws(k, [x, y, 0.84], [0, 0, r], s, '#8a5a3a'); for (const [x, y, s, r] of [[-3.6, 30, 1.5, 6], [1.8, 34, 1.8, -8], [4, 26, 1.4, 4], [-1, 24, 1.6, 0]] as const) claws(k, [x, y, -0.86], [0, 180, r], s, '#8a5a3a'); k.sign({ at: [0, 41, -0.95], rot: 180, size: [12, 3.4], text: 'DO NOT SCRATCH', fg: C.cream, bg: C.red, border: C.cream, font: 'display' }); });
  // round the outside post the way is worn in, a man's height up the wall
  for (let i = 0; i < 9; i++) { const d = 12 + i * 19, a = 180 - d, r = POST_R + 0.04; k.sign({ at: [P3 + Math.sin(d * RAD) * r, 62.7 + (i % 2) * 0.9, -Math.cos(d * RAD) * r], rot: [0, a, 90], size: [1.9, 1.9], icon: 'paw', fg: '#28b3a6' }); }
  for (const [x, deg, y, s, r] of [[P1, 200, 45.6, 1.7, 10], [P1, 226, 47, 1.4, -12], [P1, 176, 47.4, 1.5, 4], [P2, 196, 48, 1.8, 6], [P2, 165, 53, 1.5, -8], [P2, 210, 78.4, 1.6, 8], [P3, 246, 64, 1.5, 6], [P1, 60, 88.6, 1.7, -6], [P1, 20, 88, 1.8, 7], [P1, -14, 89.6, 1.5, -10]] as const) onPost(k, x, deg, y, s, r);
}

/** The cubby hole, as its tenant left it. */
export function den(k: TrackKit, U: Plan, outwards = false): void {
  const s0 = U.at.p2a, leaf = (s: number, west: boolean): void => { const f = U.p(s), q = west ? -1 : 1, face = west ? 1 : -1; k.group({ at: [f[0] + q * 1.1, f[1] + 5, f[2] + 9.9], rot: west ? 191 : -11 }, () => k.deco(() => {
    k.cyl(9.5, 1, { mat: 'plushPlum', at: [10.2, 0, -0.5], rot: [90, 0, 0], sides: 34 }); k.torus(9.3, 0.62, { mat: 'plushCream', at: [10.2, 0, 0], rot: [90, 0, 0], seg: 34, sides: 7 }); for (const y of [-5, 5]) k.cyl(0.5, 2.2, { mat: 'gloss', tint: C.yellow, at: [0.1, y - 1.1, 0], sides: 8 });
    k.group({ at: [10.2, 0, face * 0.56], rot: west ? 0 : 180 }, () => { k.cyl(2.5, 0.12, { mat: 'pane', at: [0, 4.2, 0], rot: [90, 0, 0], sides: 18 }); k.torus(2.5, 0.3, { mat: 'plushCream', at: [0, 4.2, 0.1], rot: [90, 0, 0], seg: 18, sides: 6 }); k.box(4.6, 0.24, 0.2, { mat: 'plushCream', at: [0, 4.1, 0.16] }); k.box(0.24, 4.6, 0.2, { mat: 'plushCream', at: [0, 1.9, 0.16] }); k.sign({ at: [0, 0, 0.12], size: [11, 2.3], text: 'NO HUMANS', fg: C.cream, font: 'display' }); k.box(4.2, 4.6, 0.16, { mat: 'dark', at: [0, -7, 0], round: 0.08 }); k.box(3.5, 3.9, 0.16, { mat: 'paint', tint: C.rose, at: [0, -6.6, 0.3], rot: [-9, 0, 0], round: 0.08 }); k.ball(0.75, { mat: 'gloss', tint: C.yellow, at: [6.9, 0.4, 0.6], seg: 10 }); });
  })); };
  leaf(465, true); leaf(493.4, false);
  k.deco(() => {
    // on the wall: staff
    const y = U.h(s0) + 7.4; k.sign({ at: [0.6, y + 4.2, 28.62], rot: 180, size: [17, 2], text: 'EMPLOYEE OF THE MONTH', fg: C.cream, font: 'display' }); ['JAN', 'FEB', 'MAR'].forEach((m, i) => { const x = 7.4 - i * 6.6; F.pictureFrame(k, [x, y, 28.66], { rot: 180, w: 4.6, h: 4.6, art: 'loaf', frame: 'gold', straight: i !== 1, solid: false, seed: 3 }); k.sign({ at: [x, y - 3.4, 28.6], rot: 180, size: [2.6, 1.2], text: m, fg: C.cream, font: 'display' }); });
    F.catBed(k, U.p(s0 + 2, 9.6, 0), { scale: 0.62, cat: true, color: C.teal, solid: false }); F.cushion(k, U.p(s0 - 7, 9.6, 0.1), { scale: 0.62, cloth: 'cat', rot: 200, solid: false }); F.yarnBall(k, U.p(s0 + 9, 9.4, 0), { r: 1.2, color: C.rose, solid: false }); F.foodBowl(k, U.p(s0 - 2.6, -9, 0), { scale: 0.7, name: 'YOU', fill: 'kibble', solid: false }); F.floorLamp(k, U.p(s0 + 7, -9.4, 0), { scale: 0.72, light: false, color: C.rose, solid: false });
    // on the roof: where helicopters would land, if they were ever tired
    k.torus(7.2, 0.4, { mat: 'print', tint: C.cream, at: [2.4, 71.82, 18.8], scale: [1, 0.12, 1], seg: 32, sides: 4 }); k.sign({ at: [2.4, 71.88, 18.8], rot: [-90, 90, 0], size: [8, 9], text: 'Z', fg: C.cream, font: 'display' }); for (let i = 0; i < 8; i++) k.ball(0.34, { mat: 'lampglow', at: [2.4 + 8.4 * Math.cos(i * 0.7854), 71.9, 18.8 + 8.4 * Math.sin(i * 0.7854)], seg: 6 }); k.spectator([5.4, 71.84, 21.4], 300, { pose: 'sleep', coat: 3 });
    // and in front of the door
    k.group({ at: U.p(s0 - 23.6, 0, 0.03), rot: [-slope(U, s0 - 23.6), U.deg(s0 - 23.6), 0] }, () => { k.box(8.2, 0.07, 3.9, { mat: 'paint', tint: '#8a5a3c', round: 0.03 }); k.box(7.5, 0.09, 3.2, { mat: 'paint', tint: '#c48c58', round: 0.03 }); }); if (outwards) k.sign({ at: U.p(s0 - 23.6, 0, 0.17), rot: [-90 - slope(U, s0 - 23.6), U.deg(s0 - 23.6), 0], size: [7, 2.2], text: 'WIPE PAWS', fg: '#4a2f3c', font: 'display' }); else paintOn(k, U, s0 - 23.6, 0, [7, 2.2], { text: 'WIPE PAWS', fg: '#4a2f3c' });
    S.paperLantern(k, [-5, 70.3, 16], { scale: 0.62, kind: 'cat', solid: false }); S.paperLantern(k, [5.4, 70.3, 17], { scale: 0.62, kind: 'round', color: C.rose, solid: false });
    k.group({ at: [-13.9, 65.6, 14], rot: -90 }, () => { k.box(10, 2.6, 0.3, { mat: 'paint', tint: C.cream, at: [0, -1.3, 0], round: 0.12 }); k.sign({ at: [0, 0, 0.2], size: [9.4, 2.2], text: 'FLAT 1', fg: C.plum, font: 'display' }); });
  });
}

/** One of the wraps is hung so that whoever is inside can read which side is which. The text falls down with the sheet (see wrap). */
export function stencils(k: TrackKit, panel: number): void {
  const T: [string, number, number, number, number][][] = [[['NOT A TOY', 0, 57, 28, 7], ['yes it is', 5, 51.4, 15, 4]], [['THIS SIDE IN', 0, 58, 26, 6]], [['NICE SIDE OUT', 0, 70, 30, 7]], [['OTHER WAY ROUND', 0, 69, 32, 6]], [['CAT TREE', -10, 74, 26, 8], ['sorry: TOWER', -9, 66.6, 24, 5]]];
  for (const [text, x, y, w, h] of T[panel]) k.sign({ at: [x, y, -0.75], rot: 180, size: [w, h], text, fg: '#6f64a4', font: /^[a-z]/.test(text) ? 'hand' : 'display' }); if (panel === 4) k.box(24, 0.7, 0.05, { mat: 'print', tint: C.red, at: [-10, 73.6, -0.72], rot: [0, 0, 4], solid: false });
}

/** A waistcoat for workers with four legs. */
function vest(k: TrackKit, at: V3, rot: Rot, tint: Hex): void {
  k.group({ at, rot }, () => { const holes: [number, number][][] = [[-1.5, -0.9], [-1.5, -2.7], [1.5, -0.9], [1.5, -2.7]].map(([x, y]) => Array.from({ length: 10 }, (_, i) => [x + Math.cos((i / 10) * 6.2832) * 0.42, y + Math.sin((i / 10) * 6.2832) * 0.46])); k.extrude([[-2.3, 0], [-0.7, 0], [-0.5, -0.3], [0.5, -0.3], [0.7, 0], [2.3, 0], [2.4, -3.4], [1.9, -3.6], [-1.9, -3.6], [-2.4, -3.4]], 0.08, { mat: 'flag', tint, holes, solid: false }); k.box(0.42, 3.2, 0.12, { mat: 'flag', tint: '#eef2ff', at: [0, -3.55, 0.04], solid: false }); k.box(4.5, 0.42, 0.12, { mat: 'flag', tint: '#eef2ff', at: [0, -2, 0.04], solid: false }); });
}

/** Washing day between the second post and the first, high enough for everybody. */
export function laundry(k: TrackKit): void {
  const a: V3 = [P2 - POST_R, 100.4, -3], b: V3 = [P1 + POST_R, 99, -4], n = 11, at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 3.4 * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; const L = new Sticks(); L.line(Array.from({ length: n + 1 }, (_, i) => at(i / n)), 0.1, 4); L.done(k, 'white');
  const hang = (u: number, build: (p: V3) => void): void => { const p = at(u); build([p[0], p[1] - 0.1, p[2]]); };
  k.deco(() => { hang(0.13, (p) => vest(k, p, 184, '#ff8a3c')); hang(0.27, (p) => vest(k, p, 178, '#d8f04a')); hang(0.41, (p) => vest(k, p, 186, '#ff8a3c')); for (let i = 0; i < 4; i++) hang(0.53 + i * 0.035, (p) => { k.box(0.8, 2.5, 0.1, { mat: 'flag', tint: C.teal, at: [p[0], p[1] - 2.5, p[2]] }); k.box(1.4, 0.8, 0.2, { mat: 'flag', tint: C.cream, at: [p[0] - 0.3, p[1] - 3, p[2]] }); }); hang(0.74, (p) => vest(k, p, 182, '#d8f04a')); hang(0.87, (p) => k.cloth([p[0] - 3, p[1], p[2]], [p[0] + 3, p[1], p[2]], [p[0] + 3, p[1] - 4.6, p[2]], [p[0] - 3, p[1] - 4.6, p[2]], { mat: 'flag', tint: C.rose, folds: 2, wave: 0.16, seg: 8 })); });
}

/** Second corner and the wet ramp: canteen for the eleven on the girder, one signature, one perfectly good door. */
export function middle(k: TrackKit, U: Plan): void {
  const a = U.at; bendBoards(k, U, a.p3a + 4, a.p3b - 14, 6, -1, 2.5, -1.2);
  paintOn(k, U, a.p3b + 36, -3.7, [5.2, 5], { text: 'TIBBLES\nWOZ ERE', fg: '#5d5480', font: 'hand' });
  // the first step of the way over the girder is upholstered
  k.sign({ at: [57.08, H.p3 + 2.9, 32.4], rot: 90, size: [4.8, 4.8], icon: 'paw', fg: C.cream }); k.sign({ at: [52, H.p3 + 3.4, 27.93], rot: 180, size: [9.2, 2.6], text: 'MIND THE STEP', fg: C.cream, font: 'display' });
  // for those who had hoped that that was all
  paintOn(k, U, a.p2b + 33, 0, [7, 1.9], { text: 'STILL UP', fg: '#5b3f86' }); paintOn(k, U, a.p2b + 37.4, 0, [2.6, 3], { icon: 'arrowU', fg: '#5b3f86' });
  // the door in the plaster wall
  const s = a.p3b + 65, f = U.p(s, 0.5); k.group({ at: [f[0], f[1] - 0.3, f[2]], rot: U.deg(s) }, () => k.deco(() => {
    k.box(2.9, 6, 0.3, { mat: 'paint', tint: C.teal, at: [7.75, 0.35, -0.5], round: 0.08 }); for (const y of [0.9, 3.6]) k.box(1.9, 2.1, 0.1, { mat: 'paint', tint: '#267f80', at: [7.75, y + 0.2, -0.68] }); for (const x of [6.2, 9.3]) k.box(0.3, 6.4, 0.5, { mat: 'white', at: [x, 0.3, -0.5] }); k.box(3.4, 0.35, 0.5, { mat: 'white', at: [7.75, 6.4, -0.5] }); k.ball(0.22, { mat: 'gloss', tint: C.yellow, at: [6.75, 3.3, -0.85], seg: 8 });
    k.box(17, 2.5, 0.35, { mat: 'paint', tint: C.cream, at: [0.5, 13.7, 0], round: 0.1 }); k.sign({ at: [-0.9, 14.95, -0.22], rot: 180, size: [13, 2], text: 'PLEASE USE DOOR', fg: C.red, font: 'display' }); k.sign({ at: [7.1, 14.95, -0.22], rot: 180, size: [2.6, 2], icon: 'arrowL', fg: C.red });
    for (const [x, z, r, c] of [[-7.6, -1.6, 0.5, '#e4d8c8'], [-6.9, -2.2, 0.35, '#f3e7d8'], [6.6, -1.9, 0.42, '#e4d8c8'], [7.4, -2.4, 0.3, '#f3e7d8']] as const) k.ball(r, { mat: 'paint', tint: c, at: [x, 0.5, z], seg: 5 });
  }));
  // on the underside of the wet ramp, for those who pass below
  k.group({ at: U.p(a.p3b + 42), rot: [-slope(U, a.p3b + 42), U.deg(a.p3b + 42), 0] }, () => k.sign({ at: [0, -1.68, 0], rot: [90, 75.8, 0], size: [21, 4.4], text: 'MIND YOUR EARS', fg: '#6f64a4', font: 'display' }));
  // sparks: somebody is welding beside the bare steel
  k.group({ at: U.p(a.gap2 - 12, U.w(a.gap2 - 12) + 6.4, -0.4), rot: U.deg(a.gap2 - 12) }, () => k.deco(() => { k.box(8.4, 0.4, 6, { mat: 'plankEnd', at: [0.7, -0.4, 0] }); const T = new Sticks(); for (const z of [-2.6, 2.6]) { T.add([-3.4, -0.5, z], [5.2, -0.5, z], 0.16); T.add([-3, -0.5, z], [5, -4.4, z], 0.16); T.add([-3.3, -0.4, z], [-3.3, 3, z], 0.13); } for (const y of [1.6, 3]) T.add([-3.3, y, -2.6], [-3.3, y, 2.6], 0.13); T.done(k, 'tube'); k.box(1.2, 5.4, 1.2, { mat: 'oxide', at: [-2, 0, 1.6] }); k.box(2.6, 2.2, 0.14, { mat: 'dark', at: [-0.4, 0, 0.6], rot: [-8, 24, 0], round: 0.06 }); k.box(1.4, 0.5, 0.1, { mat: 'pane', at: [-0.4, 1.3, 0.52], rot: [-8, 24, 0] }); for (const [z, tint] of [[2.1, C.blue], [0.5, C.red]] as const) { k.lathe([[0.02, 0], [0.7, 0.02], [0.74, 0.2], [0.74, 2], [0.62, 2.5], [0.3, 2.8], [0.24, 3]], { mat: 'gloss', tint, at: [2.4, 0, z], sides: 14 }); k.cyl(0.32, 0.36, { mat: 'crane', at: [2.4, 2.95, z], sides: 8 }); k.torus(0.3, 0.08, { mat: 'dark', at: [2.4, 3.42, z], seg: 10, sides: 5 }); k.box(0.86, 0.5, 0.1, { mat: 'white', at: [2.4, 1.2, z - 0.7] }); } }));
  const w = U.p(a.gap2 - 12, U.w(a.gap2 - 12) + 6.4, 0); k.spectator([w[0], w[1] - 0.4, w[2]], U.deg(a.gap2 - 12) + 20, { pose: 'sit', coat: 5 }); const z = U.frame(a.gap2 - 12), tip: V3 = [w[0] + z.right.x * 1.4 + z.tan.x * 1.4, w[1] + 1.6, w[2] + z.right.z * 1.4 + z.tan.z * 1.4];
  k.mover('sparks', { solid: false, motion: (t, p, q) => { const on = Math.sin(t * 1.3) + 0.6 * Math.sin(t * 3.1) > -0.1; p.set(tip[0], on ? tip[1] : AWAY, tip[2]); q.setFromAxisAngle(Y, Math.floor(t * 18) * 2.1); }, build: () => { k.ball(0.42, { mat: 'flood', at: [0, 0, 0], seg: 6 }); for (let i = 0; i < 9; i++) { const b = i * 2.4, l = 0.9 + (i % 3) * 0.5; k.box(0.07, l, 0.07, { mat: 'lampglow', at: [Math.cos(b) * 0.3, 0, Math.sin(b) * 0.3], rot: [0, -b * 57.3, -55 - (i % 4) * 22] }); } k.light([0, 0.6, 0], '#bfe0ff', { intensity: 1.5, radius: 15, flicker: 'neon' }); } });
}

/** A swimming pool one hundred and ten deep, as far as the staff know. */
export function pool(k: TrackKit, U: Plan): void {
  const a = U.at, top = (x: number): number => U.h(a.jib + (x - P1)); paintOn(k, U, a.jib + 13, 0, [8.6, 2.4], { text: 'SHALLOW END', fg: '#f3fbff' }); paintOn(k, U, a.tip - 19, 0, [7.6, 2.4], { text: 'DEEP END', fg: '#f3fbff' });
  k.deco(() => {
    // on the slab: a chair for whoever is in charge, towels for the others
    k.group({ at: [-45, top(-45) + 0.02, -34.6], rot: 150 }, () => { const T = new Sticks(); for (const x of [-1.5, 1.5]) for (const q of [-1, 1]) T.add([x * 1.2, 0, q * 1.9], [x, 7, q * 0.9], 0.17); for (let i = 1; i < 6; i++) T.add([-1.6, i * 1.2, 1.9 - i * 0.17], [1.6, i * 1.2, 1.9 - i * 0.17], 0.1); T.done(k, 'white'); k.box(3.6, 0.4, 2.4, { mat: 'paint', tint: C.red, at: [0, 7, 0] }); k.box(3.6, 3, 0.4, { mat: 'paint', tint: C.red, at: [0, 7.2, -1.2], rot: [-10, 0, 0] }); k.sign({ at: [0, 5.6, 1.3], size: [3.4, 1], text: 'LIFEGUARD', fg: C.cream, bg: C.red, font: 'display' }); }); k.spectator([-45, top(-45) + 7.4, -34.6], 170, { pose: 'sleep' }); k.torus(1.1, 0.34, { mat: 'paint', tint: C.orange, at: [-43.1, top(-45) + 5.4, -36.4], rot: [80, 150, 0], seg: 16, sides: 6 });
    N.parasol(k, [-36.4, top(-36.4), -33.6], { scale: 0.36, colors: [C.teal, C.cream], tilt: 9, solid: false }); for (const [x, z, r, c] of [[-38.6, -36, 12, C.rose], [-34, -35.2, -8, C.yellow]] as const) { k.group({ at: [x, top(x) + 0.03, z], rot: [-9.2, 90, 0] }, () => k.group({ rot: r + 90 }, () => { k.box(2.2, 0.05, 4.2, { mat: 'paint', tint: c }); for (const u of [-1.4, 0, 1.4]) k.box(2.22, 0.06, 0.5, { mat: 'paint', tint: C.cream, at: [0, 0, u] }); })); } k.spectator([-38.6, top(-38.6), -36], 200, { pose: 'loaf' }); k.spectator([-34, top(-34), -35.4], 160, { pose: 'wave' });
    // handrails where one climbs in, and the house rules
    for (const q of [-1, 1]) k.tube([[TIP_X - 13.6, top(TIP_X - 13.6) - 1, -50 + q * 4.7], [TIP_X - 13.6, top(TIP_X - 13.6) + 2.7, -50 + q * 4.7], [TIP_X - 12.6, top(TIP_X - 12.6) + 3.1, -50 + q * 4.7], [TIP_X - 11.4, top(TIP_X - 11.4) + 2.6, -50 + q * 4.7], [TIP_X - 11.4, top(TIP_X - 11.4) - 0.8, -50 + q * 4.7]], 0.17, { mat: 'white', sides: 7 });
    const rule = (x: number, z: number, w: number, up: number, text: string): void => { const y = top(x) + up; k.group({ at: [x, y - 0.6, z], rot: z < -50 ? -64 : -104 }, () => { k.box(0.4, 6 + up, 0.4, { mat: 'white', at: [0, -1.6 - up, -0.3] }); k.box(w, 2.9, 0.25, { mat: 'paint', tint: C.cream, at: [0, 3.6, 0], round: 0.1 }); k.sign({ at: [0, 5.05, 0.18], size: [w - 0.6, 2.4], text, fg: C.blue, font: 'display' }); k.sign({ at: [0, 5.05, -0.18], rot: 180, size: [w - 1, 2], text: 'OTHER SIDE', fg: C.blue, font: 'hand' }); }); }; rule(-60, -60.6, 9.4, 0, 'NO RUNNING'); rule(-34, -60.6, 6.6, 1.6, 'NO FISH'); rule(-26.6, -36.4, 10.4, 5, 'NO BALL GAMES'); // and right under it
  });
  N.beachBall(k, [-30.4, top(-30.4) + 0.02, -36.8], { knock: true, r: 1.15, seed: 0 });
  // a feather on a string, out over the drop: whoever flies through it scores nothing at all
  const fx = 42, fy = 118.3, fz = -59.2; k.mover('teaser', { solid: false, motion: (t, p, q) => { p.set(fx, fy, fz); q.setFromAxisAngle(X, 0.3 * Math.sin(t * 0.9) - 0.22).multiply(q1.setFromAxisAngle(Y, t * 0.5)); }, build: () => { k.cyl(0.1, 12, { mat: 'rope', at: [0, -12, 0], sides: 4 }); k.ball(0.9, { mat: 'gloss', tint: C.yellow, at: [0, -12.4, 0], seg: 10 }); for (const [r, c, l, z] of [[-20, C.rose, 7, -0.18], [10, C.teal, 8, 0], [34, C.yellow, 6, 0.18]] as const) k.group({ at: [0, -12.8, z], rot: [0, 0, 180 + r] }, () => k.extrude([[0, 0], [1, 0.9], [1.4, l * 0.5], [0.8, l * 0.86], [0, l], [-0.8, l * 0.82], [-1.3, l * 0.45], [-0.9, 0.7]], 0.12, { mat: 'paint', tint: c })); } });
}

/** Tarpaulin corner: bulbs along the frame, a bed by the window, rules for the wind. */
export function corner(k: TrackKit, U: Plan): void {
  const a = U.at; bendBoards(k, U, a.p1b + 34, a.jib - 22, 5, -1); const from = a.p1b + 18, to = a.jib - 14; for (let i = 0; i < 8; i++) { const s = from + ((to - from) * i) / 8, e = s + (to - from) / 8, p = U.p(s, U.w(s) - 0.4), q = U.p(e, U.w(e) - 0.4); S.stringLights(k, [p[0], p[1] + 9.2, p[2]], [q[0], q[1] + 9.2, q[2]], { scale: 0.42, sag: 0.9, count: 4 }); }
  k.deco(() => { F.catBed(k, [-83.6, H.q1, -3.2], { scale: 0.7, cat: true, color: C.rose, solid: false }); F.foodBowl(k, [-80.4, H.q1, -9.2], { scale: 0.8, name: 'MINE', fill: 'milk', rot: 230, solid: false }); F.yarnBall(k, [-84.8, H.q1, 2.8], { r: 1.5, color: C.yellow, solid: false }); });
}

/** The upper floors. Finished first, obviously. */
export function penthouses(k: TrackKit): void {
  const T = POST_H + 1.4;
  k.deco(() => {
    // over post 3: somebody has moved in, and the price has been seen by all the neighbours
    F.sofa(k, [P3 + 9.4, 97.2, -8.6], { scale: 0.62, rot: 150, color: C.teal, solid: false }); F.floorLamp(k, [P3 + 13, 97.2, 2], { scale: 0.62, light: false, color: C.yellow, solid: false }); F.plant(k, [P3 - 11.6, 97.2, 5], { scale: 1, kind: 'monstera', solid: false }); k.spectator([P3 + 8, 100, -9.2], 160, { pose: 'sleep' }); F.television(k, [P3 - 4, 97.2, -12.4], { scale: 0.6, rot: 28, show: 'fish', light: false, solid: false });
    N.parasol(k, [P2 - 9.4, 108.2, -5.4], { scale: 0.4, colors: [C.rose, C.cream], tilt: 12, solid: false }); N.deckChair(k, [P2 - 7, 108.2, -9], { scale: 0.42, rot: 200, colors: [C.teal, C.cream], solid: false }); F.scratchingPost(k, [P1 - 9.2, 113.2, -4], { scale: 0.6, solid: false }); F.catBed(k, [P1 + 4, 113.2, -9.6], { scale: 0.62, cat: true, color: C.teal, solid: false });
    // topping out: a tree on the highest beam, for luck, as builders have always done
    const x = P2, y = POST_H + 7; k.cyl(0.6, 3, { mat: 'paint', tint: C.kraft2, at: [x, y, 32.4], sides: 8 }); for (const [h, r, l] of [[1.6, 4.4, 5], [4.6, 3.5, 4.4], [7.4, 2.5, 4]] as const) k.lathe([[0.02, 0.3], [r, -0.5], [r * 0.9, 0], [0.05, l]], { mat: 'paint', tint: '#2f7d5a', at: [x, y + h, 32.4], sides: 11 });
    for (let i = 0; i < 22; i++) { const u = i / 22, r = 4.5 * (1 - u) + 0.3, b = i * 1.9; k.ball(0.34, { mat: 'lampglow', tint: [C.cream, '#ff9fb4', '#a8fff0', '#ffb27a'][i % 4], at: [x + Math.cos(b) * r, y + 1.5 + u * 8.6, 32.4 + Math.sin(b) * r], seg: 6 }); } k.sign({ at: [x, y + 12.6, 32.4], rot: 180, size: [3.6, 3.6], icon: 'star', fg: '#ffe27a', glow: 1.4, double: true }); for (const [i, c] of [[0, C.rose], [1, C.yellow], [2, C.teal]] as const) k.cloth([x - 0.6 + i * 0.5, y + 2, 28.4], [x + 0.1 + i * 0.5, y + 2, 28.4], [x + 0.1 + i * 0.5, y - 9 + i, 28.4], [x - 0.6 + i * 0.5, y - 9 + i, 28.4], { mat: 'flag', tint: c, seg: 5 });
    // the driver is on his break
    k.group({ at: [-106.4, 98.6, -50.4], rot: 52 }, () => { k.sign({ at: [0, 1.7, 3.2], size: [5.4, 1.5], text: 'ON BREAK', fg: C.ink, bg: C.cream, font: 'display' }); k.extrude([[-1.9, 0], [-1.7, 0.9], [-1, 1.5], [0.2, 1.5], [0.7, 1.9], [0.8, 2.5], [1.1, 2.1], [1.6, 2.1], [1.9, 2.5], [2, 1.7], [1.7, 0.9], [1.9, 0]], 0.06, { mat: 'dark', at: [-0.2, 2.3, 3.24] }); });
    hat(k, [P1 + 1, T, 1.5], 20); hat(k, [P1 - 3, H.q1, 14], 70);
  });
  // price tag: it turns in the wind, and it is not getting any cheaper
  k.mover('price', { solid: false, motion: (t, p, q) => { p.set(P3 - 1, 96, -17); q.setFromAxisAngle(Y, Math.PI + 0.5 * Math.sin(t * 0.6)).multiply(q1.setFromAxisAngle(X, 0.07 * Math.sin(t * 1.3))); }, build: () => { k.cyl(0.08, 3, { mat: 'rope', at: [0, -3, 0], sides: 4 }); k.extrude([[-5, -9], [5, -9], [5, -4], [1.6, -2.4], [-1.6, -2.4], [-5, -4]], 0.2, { mat: 'paint', tint: C.yellow }); k.sign({ at: [0, -5.6, 0.24], size: [9, 2.8], text: '9 LIVES', fg: C.red, font: 'display' }); k.sign({ at: [0, -8, 0.24], size: [8, 1.5], text: 'or nearest offer', fg: C.ink, font: 'hand' }); } });
}

/** A cradle for cleaning windows that are only printed. It goes up and it comes down again, and the picture never gets any cleaner. */
export function cleaners(k: TrackKit): void {
  const x = 74, z = -37.4, top = 91; k.mover('cradle', { solid: false, motion: (t, p, q) => { p.set(x, 47 + 21 * Math.sin(t * 0.17), z); q.setFromAxisAngle(X, 0.02 * Math.sin(t * 1.7)); }, build: () => {
    k.box(13, 0.4, 3, { mat: 'paint', tint: C.orange, at: [0, -0.4, 0] }); const T = new Sticks(); for (const y of [1.2, 2.4]) { T.line([[-6.4, y, -1.4], [6.4, y, -1.4], [6.4, y, 1.4], [-6.4, y, 1.4], [-6.4, y, -1.4]], 0.12, 4); } for (const u of [-6.4, 0, 6.4]) for (const v of [-1.4, 1.4]) T.add([u, 0, v], [u, 2.5, v], 0.12, 4); T.done(k, 'tube'); const R = new Sticks(); for (const q of [-1, 1]) R.add([q * 6.2, 2.4, 0], [q * 6.2, 24, 0], 0.08, 4); R.done(k, 'cable');
    k.cyl(1, 1.5, { mat: 'gloss', tint: C.blue, at: [-3.6, 0, 0.3], sides: 10 }); k.ball(1, { mat: 'paint', tint: '#eef6ff', at: [-3.6, 1.5, 0.3], scale: [1, 0.5, 1], seg: 8 }); for (const [u, tint] of [[1.2, '#f0a04c'], [3.8, '#cfc6dc']] as const) k.group({ at: [u, 0, 0.2] }, () => { k.ball(0.8, { mat: 'paint', tint, at: [0, 0.7, 0], scale: [0.9, 1.1, 0.8], seg: 10 }); k.ball(0.66, { mat: 'paint', tint, at: [0, 2, 0], seg: 10 }); for (const q of [-1, 1]) k.cone(0.26, 0.5, { mat: 'paint', tint, at: [q * 0.38, 2.45, 0], sides: 4 }); k.cyl(0.07, 2.4, { mat: 'plankEnd', at: [0.7, 1.2, 0.5], rot: [30, 0, 0], sides: 4 }); k.ball(0.5, { mat: 'paint', tint: C.yellow, at: [0.7, 3.3, 1.7], scale: [1, 1, 0.5], seg: 7 }); });
  } });
  const R = new Sticks(); for (const q of [-6.2, 6.2]) { R.add([x + q, 24, z], [x + q, top, z], 0.05, 3); R.add([x + q, top, z], [x + q, 88.4, -32], 0.2); } R.done(k, 'cable');
}

/** What fell, and who found it comfortable. Both nets are full of it. */
export function lostThings(k: TrackKit): void {
  const net = (x: number, z: number, y: number): V3 => [x, y - 1.7, z]; k.deco(() => {
    for (const [x, z, y, r, c] of [[-44, 24, 29, 20, C.yellow], [-60, 34, 29, 160, C.orange], [-14, 36, 29, 70, C.yellow], [64, 30, 46, 10, C.teal], [94, -16, 46, 200, C.yellow]] as const) hat(k, net(x, z, y), [18, r, 24], c, 1.3); k.spectator(net(-34, 20, 29), 220, { pose: 'sleep' }); k.spectator(net(84, 34, 46), 200, { pose: 'sleep' }); N.kite(k, [-52, 34, 20], { scale: 0.7, rot: [70, 30, 0], colors: [C.rose, C.yellow], tail: 20 }); F.yarnBall(k, net(-20, 14, 29), { r: 2, color: C.rose, thread: 9, solid: false }); S.ladder(k, net(46, 34, 29), { scale: 0.5, rot: [78, 40, 0], length: 16, solid: false }); F.slippers(k, net(100, 30, 46), { scale: 1, rot: 50, solid: false });
  });
}
