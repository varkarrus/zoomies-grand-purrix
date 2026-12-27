// Behind the Scenes, the studio round the city: the cloth with the night on it, the backdrop with the gap, lamps, the gate made of a projector, stunt houses, and the people who work here. They are of ordinary size.
import { Quaternion, Vector3 } from 'three';
import type { CatLook, Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { paint } from './kaiju_beasts.ts';
import type { Ground } from './kaiju_city.ts';
import { dust, hinged, type Since } from './kaiju_fall.ts';
import { FINISH, GATE, SEA, WALL } from './kaiju_plan.ts';
import { FLAT, PIECE, SKY } from './kaiju_back_plan.ts';
import { rewind } from './kaiju_back_ways.ts';
import { line, sheet } from './kaiju_wall.ts';

const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), q2 = new Quaternion();

/** The cloth, all the way round. Two pieces of it are missing on the west side: the gate for the houses, and a hole that nobody has told the director about. */
export function cloth(k: TrackKit): void {
  const y0 = SEA - 1, y1 = WALL.h, P = line(), at: V3 = [WALL.west, 0, 0], a0 = SKY.z - SKY.w / 2, a1 = SKY.z + SKY.w / 2, g0 = GATE.z - GATE.w / 2, g1 = GATE.z + GATE.w / 2, o = { mat: 'sky', at, surf: 'slick' as const };
  for (const [a, b, c, d] of [[P[1][1], a0, y0, y1], [a0, a1, y0, 14], [a0, a1, SKY.h, y1], [a1, g0, y0, y1], [g0, g1, y0, -0.6], [g0, g1, GATE.h, y1], [g1, P[0][1], y0, y1]]) k.add(sheet(a, b, c, d), o);
  const s = G.shape(); let u = -P[1][1]; for (let i = 1; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 40)); for (let j = 0; j < n; j++) { const f = (t: number): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], a = f(j / n), b = f((j + 1) / n); G.quad(s, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [u + (L * j) / n, y0, u + (L * (j + 1)) / n, y1]); } u += L; }
  k.add(s, { mat: 'sky', surf: 'slick' });
  const [p, q] = [P[P.length - 1], P[0]], w = G.shape(); G.quad(w, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [u, y0, u + Math.hypot(q[0] - p[0], q[1] - p[1]), y1]); k.add(w, { mat: 'sky', surf: 'slick' });
  // the rail the cloth hangs from
  k.tube(P.map(([x, z]): V3 => [x, y1 + 0.6, z]), 0.8, { ...paint('#4d3a4a', [0, 0, 0]), sides: 5, closed: true, straight: true });
  for (const z of [g0, g1]) k.box(1.6, GATE.h + 1.6, 1.4, paint('#d3a06a', [WALL.west, -0.6, z])); k.box(1.6, 1.6, GATE.w + 1.4, paint('#d3a06a', [WALL.west, GATE.h - 0.2, GATE.z])); for (const z of [a0, a1]) k.box(1.6, SKY.h - 13, 1.4, paint('#d3a06a', [WALL.west, 13.6, z])); k.box(1.6, 1.6, SKY.w + 1.4, paint('#d3a06a', [WALL.west, SKY.h - 0.4, SKY.z]));
  k.sign({ at: [WALL.west + 1.1, GATE.h + 4.6, GATE.z], rot: 90, size: [26, 6], text: 'CATERING', font: 'display', fg: '#fff3b8', bg: '#d8346a', glow: 1.1 });
  k.sign({ at: [WALL.west - 1.1, 34, SKY.z + SKY.w / 2 + 14], rot: -90, size: [22, 6], text: 'PLEASE DO NOT\nWALK ON THE SKY', font: 'hand', fg: '#3a2342', bg: '#ffd23f' });
}

const WOOD: Hex = '#d3a06a';
/** A backdrop on wheels between the marina and the boulevard. For two laps it is a piece of night. Then two of the crew push its middle aside, and through the gap one sees how near home is. */
export function backdrop(k: TrackKit): void {
  const { at, rot, w, h, hole, high, low } = FLAT, y0 = SEA + 0.4, side = (w - hole) / 2;
  k.group({ at, rot }, () => {
    for (const s of [-1, 1]) { k.quad([s * (hole / 2 + side / 2) - side / 2, y0, 0], [s * (hole / 2 + side / 2) + side / 2, y0, 0], [s * (hole / 2 + side / 2) + side / 2, h, 0], [s * (hole / 2 + side / 2) - side / 2, h, 0], { mat: 'sky', surf: 'slick' }); }
    k.quad([-hole / 2, high, 0], [hole / 2, high, 0], [hole / 2, h, 0], [-hole / 2, h, 0], { mat: 'sky', surf: 'slick' }); k.quad([-hole / 2, y0, 0], [hole / 2, y0, 0], [hole / 2, low, 0], [-hole / 2, low, 0], { mat: 'sky', surf: 'slick' });
    // the wrong side of it is plain cloth
    for (const [a, b, c, d] of [[-w / 2, -hole / 2, y0, h], [hole / 2, w / 2, y0, h], [-hole / 2, hole / 2, high, h], [-hole / 2, hole / 2, y0, low]]) k.quad([b, c, -0.25], [a, c, -0.25], [a, d, -0.25], [b, d, -0.25], { mat: 'canvas', tint: '#d9c3a0', solid: false });
    for (const x of [-w / 2, -hole / 2, hole / 2, w / 2]) { k.box(1, h - y0 + 0.6, 1, paint(WOOD, [x, y0, -0.7])); k.box(0.9, h * 0.74, 0.9, paint(WOOD, [x, y0, -7], [14, 0, 0])); } for (const y of [low - 0.4, high, h]) k.box(w + 1, 1, 1, paint(WOOD, [0, y, -0.7]));
    for (const y of [low, high]) for (let i = 0; i <= 8; i++) k.ball(0.42, { mat: 'glow', tint: '#ffd76a', at: [-hole / 2 + (i * hole) / 8, y + 0.2, 0.5], seg: 7, solid: false }); for (const x of [-1, 1]) for (let i = 1; i < 8; i++) k.ball(0.42, { mat: 'glow', tint: '#ffd76a', at: [(x * hole) / 2, low + (i * (high - low)) / 8, 0.5], seg: 7, solid: false });
    k.sign({ at: [0, 36, -1.4], rot: 180, size: [40, 7], text: 'SKY No. 4  (NIGHT, WITH MOON)', font: 'display', fg: '#6b4a3a' }); k.sign({ at: [0, high + 4.4, 0.3], size: [20, 4.6], text: 'WAY HOME', font: 'display', fg: '#ffffff', bg: '#2f9e6f', glow: 0.9 });
  });
  const a = rot * RAD, away = (c: MotionContext): number => (hole + 1.5) * F.ease(0.6, 4.2, c.finalT);
  k.mover('piece of night', { castShadow: false, motion: (t, p, q, c) => { const x = away(c), go = c.finalT > 0.6 && c.finalT < 4.2 ? 0.25 * Math.abs(Math.sin(t * 9)) : 0; p.set(at[0] + Math.cos(a) * x - Math.sin(a) * 1.2, go, at[2] - Math.sin(a) * x - Math.cos(a) * 1.2); q.setFromAxisAngle(UP, a); }, build: () => {
    k.box(hole + 1.4, high - low + 0.8, 0.3, { mat: 'sky', at: [0, low - 0.2, 0], surf: 'slick' }); for (const s of [-1, 1]) k.box(0.8, high - low, 0.7, paint(WOOD, [(s * hole) / 2, low, -0.6])); k.box(hole, high - low, 0.12, { mat: 'canvas', tint: '#d9c3a0', at: [0, low, -0.32], solid: false }); k.sign({ at: [0, 13, -0.42], rot: 180, size: [14, 4], text: 'MOON, SPARE', font: 'hand', fg: '#6b4a3a' });
    // a spare moon, asleep, over the place where the gap will be
    k.group({ at: [0, 13, 0.2] }, () => { k.cyl(6.4, 0.5, { mat: 'glow', tint: '#fff0b4', at: [0, 0, 0], rot: [90, 0, 0], sides: 28, solid: false }); for (const s of [-1, 1]) { k.extrude([[s * 2.2, 5.2], [s * 5.6, 3], [s * 5.4, 8.6]], 0.5, { mat: 'glow', tint: '#fff0b4', at: [0, 0, 0.08], solid: false }); k.torus(1.1, 0.16, { ...paint('#8a6a3a', [s * 2.2, 0.2, 0.6], [90, 0, 0]), seg: 14, sides: 4 }); k.box(3.4, 1.4, 0.3, { mat: 'glow', tint: '#fff0b4', at: [s * 2.2, 0.3, 0.55], solid: false }); } k.cone(0.7, 0.6, { ...paint('#e08a9a', [0, -0.9, 0.7], [90, 0, 0]), sides: 3 }); });
  } });
  k.mover('light through the gap', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(at[0], c.finalT < 1 ? -900 : 0, at[2]); q.setFromAxisAngle(UP, a); }, build: () => { for (const x of [-8, -2.6, 2.6, 8]) k.quad([x, high, 0], [x + 1.4, 0, 46], [x + 1.4, 12, 46], [x, high, 0.1], { mat: 'dawn', solid: false }); } });
}

/** The floor behind the cloth is being painted, which is why one goes over the table. Whoever falls off gets washed and put back. */
export function wetPaint(k: TrackKit): void {
  const x = -229, z = 60, w = 43, d = 138; k.box(w, 0.12, d, { mat: 'paint', tint: '#e2628f', at: [x, -0.1, z], surf: 'kill' }); for (const s of [-1, 1]) { k.box(0.8, 0.17, d + 1.6, paint('#f6e7b8', [x + (s * (w + 0.8)) / 2, -0.1, z])); k.box(w, 0.17, 0.8, paint('#f6e7b8', [x, -0.1, z + (s * (d + 0.8)) / 2])); }
  k.sign({ at: [-228, 3.2, 130.4], size: [7, 3], text: 'WET FLOOR', font: 'display', fg: '#ffffff', bg: '#e2628f' }); for (const s of [-1, 1]) k.box(0.3, 3, 0.3, paint(WOOD, [-228 + s * 2.6, -0.1, 130.2]));
}

/** Film lamps on tall stands round the town, and more of them on chains; each has a pool of light on the street below. */
export function lamps(k: TrackKit): void {
  k.prop('big lamp', () => { for (let i = 0; i < 3; i++) k.box(0.5, 9, 0.5, paint('#4d4663', [2 * Math.sin(i * 2.09), 0, 2 * Math.cos(i * 2.09)], [Math.cos(i * 2.09) * -13, 0, Math.sin(i * 2.09) * 13])); k.cyl(0.4, 20, paint('#4d4663', [0, 6, 0])); k.cyl(3, 4.6, { ...paint('#38324a', [0, 26, -2.4], [118, 0, 0]), r2: 1.8, sides: 12 }); k.cyl(2.8, 0.3, { mat: 'glow', tint: '#ffdf9a', at: [0, 26, -2.5], rot: [118, 0, 0], sides: 14, solid: false }); for (const s of [-1, 1]) k.box(0.2, 5.4, 2.4, paint('#2b2744', [s * 3, 23.4, -3.6], [0, s * 24, 0])); });
  for (const [x, z, r] of [[-104, 203, 160], [22, 207, 185], [128, 180, 240], [140, 100, 285], [168, 20, 270], [170, -70, 290], [44, -180, 40], [40, -36, 90]] as const) k.place('big lamp', { at: [x, -0.1, z], rot: r, solid: false });
  const L: [number, number, number, number, number][] = [[-20, 60, 176, 0, 0], [70, 58, 120, 0, 0], [118, 60, 6, 0, 0], [70, 66, -88, 0, 0], [-60, 74, -86, 0, 0], [-150, 92, 60, 0, 36]];
  for (const [x, h, z] of L) k.group({ at: [x, h, z] }, () => { k.cyl(3.2, 4.4, { ...paint('#38324a', [0, 0, 0]), r2: 1.7, sides: 10 }); k.cyl(2.9, 0.3, { mat: 'glow', tint: '#ffdf9a', at: [0, -0.2, 0], sides: 12, solid: false }); k.box(0.3, 70, 0.3, paint('#38324a', [0, 4, 0])); });
  for (const [x, h, z, , y] of L) k.cyl(12, h - y, { mat: 'beam', at: [x, y, z], r2: 2.8, sides: 18, open: true, solid: false });
  for (const [x, y, z, i, r] of [[-20, 9, 178, 1.5, 34], [-116, 9, 178, 1.2, 30], [76, 9, 120, 1.4, 32], [118, 9, 8, 1.4, 34], [70, 10, -84, 1.3, 30], [-60, 23, -86, 1.3, 32], [-150, 34, 70, 1.3, 34], [-154, 68, -8, 1.3, 30], [-151, 48, 27, 1.2, 26], [-222, 18, 150, 1.6, 40], [-222, 26, 60, 1.6, 40], [110, 24, -126, 1.6, 40]] as const) k.light([x, y, z], '#ffb868', { intensity: i * 1.5, radius: r, look: '' }); // by day they would bleach the road
}

/** The finish: the projector, seen from inside. Two reels turn, the wrong way round, and the evening runs across the road from the one to the other. */
export function projector(k: TrackKit): void {
  const [x0, , z] = FINISH, x = x0 - 4.4; k.box(2.6, 0.05, 17, { mat: 'finish', at: [x0, 0.015, z], solid: false });
  for (const s of [-1, 1]) k.group({ at: [x, -0.1, z + s * 11.4] }, () => { k.box(1.6, 17, 1.6, { mat: 'steel', at: [0, 0, 0] }); k.box(2.8, 0.8, 2.8, paint('#fff4e8', [0, 0, 0])); k.box(2, 2, 2, paint('#ffd23f', [0, 16.6, 0])); });
  k.box(1.2, 4.6, 22, paint('#3a2f5a', [x, 9.8, z])); k.sweep([-10.4, -5, 0, 5, 10.4].map((u) => ({ p: [x + 1.1, 19.4 + (u * u) * 0.028, z + u] as V3, w: 1.6, up: [1, 0, 0] as V3 })), [[-1.6, 0], [1.6, 0]], { mat: 'film', solid: false });
  k.board({ at: [x + 0.66, 12.1, z], rot: 90, size: [20, 3.9], fg: '#fff3b8', bg: '#241a3e', small: '#8fe8d8', glow: 0.9, words: words(['TAKE 50', '<< rewinding'], ['TAKE 49', '<< still rewinding'], ['LAST TAKE', 'who opened the sky?']) });
  k.board({ at: [x - 0.66, 12.1, z], rot: -90, size: [20, 3.9], fg: '#fff3b8', bg: '#241a3e', small: '#8fe8d8', words: words(['BEHIND THE SCENES', 'please walk backwards'], ['BEHIND THE SCENES', 'please walk backwards'], ['THANK YOU, CITY', 'lunch!']) });
  for (const s of [-1, 1]) k.mover(`reel ${s}`, { solid: false, motion: (t, p, q, c) => { p.set(x, 21.6, z + s * 11.4); q.setFromAxisAngle(X, 1.9 * Math.min(t, t - Math.max(0, c.finalT - 1)) * 1); }, build: () => {
    const flat = { rot: [0, 0, 90] as V3 }; k.cyl(1.1, 1.8, { ...paint('#ffd23f', [0.9, 0, 0], flat.rot), sides: 12 }); k.cyl(4.6, 1, { ...paint('#2a2438', [0.5, 0, 0], flat.rot), sides: 22 }); for (const u of [-0.8, 0.8]) { k.torus(5.6, 0.42, { ...paint('#dfe6f4', [u, 0, 0], flat.rot), seg: 26, sides: 6 }); for (let i = 0; i < 5; i++) k.box(0.3, 5.2, 1.5, paint('#dfe6f4', [u, 0.6 * Math.cos(i * 1.2566), 0.6 * Math.sin(i * 1.2566)], [i * 72, 0, 0])); }
  } });
}
/** One line for each lap: the first, those in the middle, the last. */
export const words = (...W: [string, string][]): ((t: number, c: MotionContext) => { big: string; small: string }) => { const B = W.map(([big, small]) => ({ big, small })); return (_t, c) => (c.finalT >= 0 ? B[2] : c.leaderLap > 1 ? B[1] : B[0]); };

/** The missing piece of the bridge hangs where one can see it from the start, and says so. */
export function lost(k: TrackKit): void {
  const { x, from, to, y, w } = PIECE; for (const s of [-1, 1]) for (const z of [from - 3, to + 3]) k.cyl(0.22, 70, { mat: 'rope', at: [x + s * (w + 0.4), y - 1, z], sides: 5, open: true, solid: false });
  k.box(w * 2 + 6, 2, 2, { mat: 'steel', at: [x, y + 16, from - 3], solid: false }); k.sign({ at: [x, y + 13.4, from - 2.6], size: [20, 4.4], text: 'FOUND: 1 BRIDGE (piece)', font: 'display', fg: '#3a2342', bg: '#ffd23f', glow: 0.4 });
  k.sign({ at: [x, y - 4.6, from + 0.9], size: [13, 5], text: 'PLEASE WIPE\nYOUR PAWS', font: 'display', fg: '#6b3f1f' }); for (const v of [8.5, 15, 21.5]) k.sign({ at: [x, y - v - 3, from + 0.9], size: [4.6, 4.6], icon: 'paw', fg: '#6b3f1f' });
}

/**
 * Stunt houses. They lie on their backs beside the road and get up when the leader comes: on the first lap, or on the second if `late`. A sign says how they feel about it.
 * They have to be put up before the rows of houses, which then leave room.
 */
export function stuntHouses(k: TrackKit, ground: Ground, list: [Road, number, number, number, Hex, string, boolean][]): void {
  list.forEach(([road, s, side, h, hue, text, late], i) => {
    const w = 5.4, f = road.at(s), g = road.at(Math.max(1, s - 34)), out = f.w + 1, p = (d: number): V3 => [f.pos.x + f.right.x * side * d, -0.1, f.pos.z + f.right.z * side * d], yaw = Math.atan2(f.right.x * side, f.right.z * side) / RAD, mid = p(out + w / 2); if (!ground.take(mid[0], mid[2], yaw, w + 0.4, w)) throw new Error(`no room for the stunt house '${text}'`);
    const name = `stunt ${i}`, dur = 2.1, gate = Math.atan2(g.tan.x, g.tan.z) / RAD, woken: Since = (t, c) => F.since(t, c, name), since = rewind(woken, dur), size: V3 = [g.w * 2 + 4, 12, 8], at: V3 = [g.pos.x, 4, g.pos.z];
    k.zone('trigger', at, size, { rot: gate, name, keep: true, when: (_t, c) => !late || c.leaderLap > 1 }); k.zone('trigger', at, size, { rot: gate, name: 'sfx:topple', when: (t, c) => (!late || c.leaderLap > 1) && woken(t, c) < 0.3 });
    hinged(k, name, { at: p(out + w), yaw, angle: 80, since, delay: 0.05, dur: 1.3, sway: 1.1, build: () => {
      k.box(w, h - 1.4, w, { mat: 'tower', tint: hue, at: [0, 0, -w / 2] }); k.box(w + 0.3, 0.3, w + 0.3, paint('#fff4e8', [0, h - 1.5, -w / 2]));
      // a crash helmet, and a plaster from the last take
      k.ball(w * 0.56, { ...paint(i % 2 ? '#e2503f' : '#2f9e6f', [0, h - 1.3, -w / 2]), part: 0.5, seg: 14 }); k.box(w * 1.16, 0.5, w * 1.16, paint('#fff4e8', [0, h - 1.5, -w / 2])); for (const r of [38, -38]) k.box(2.4, 0.7, 0.1, paint('#ffd9b0', [w * 0.2, 6.9, -w - 0.07], [0, 0, r]));
      k.sign({ at: [0, 4.4, -w - 0.08], rot: 180, size: [w - 0.4, 2.6], text, font: 'hand', fg: '#3a2342', bg: '#ffd23f' });
      for (const e of [-1, 1]) { k.box(1.1, 1.4, 0.12, { mat: 'glow', tint: '#fffbe0', at: [e * 1.2, h - 4.2, -w - 0.04], solid: false }); k.box(0.45, 0.6, 0.14, paint('#3a2342', [e * 1.2, h - 4.4, -w - 0.08])); } k.box(1.4, 0.3, 0.12, paint('#3a2342', [0, h - 5.4, -w - 0.05]));
    } });
    const d = p(out + w + h * 0.5); dust(k, `dust ${name}`, { at: [d[0], 0, d[2]], since, delay: 0.2, size: 2.6, n: 6, spread: [5, 0, 5], life: 1.9 });
  });
}

const person = (base: Hex, second: Hex, pattern: CatLook['coat']['pattern'], eye: Hex, x: Partial<CatLook> = {}): CatLook => ({ size: 1, chonk: 1.05, legs: 1, head: 1, ears: 1, earFold: 0, snout: 1, tail: 1, tailFluff: 1.1, fluff: 0.5, coat: { pattern, base, second }, eyes: { left: eye }, nose: '#d9788a', ...x });
/** The crew. For them the city comes up to the knee, and they are careful where they step. */
export function crew(k: TrackKit): void {
  const stroke = (name: string, tool: () => void, at: V3, rot: number, swing: number): void => { k.mover(name, { solid: false, motion: (t, p, q) => { p.set(...at); q.setFromAxisAngle(UP, rot * RAD).multiply(q2.setFromAxisAngle(X, swing * Math.sin(t * 2.2))); }, build: tool }); };
  // one paints the stars. She has run out of black, and nobody has noticed that the sky is blue
  for (const s of [-1, 1]) k.box(0.7, 34, 0.7, paint(WOOD, [-187, SEA, 118 + s * 3.4], [0, 0, 9])); for (let i = 0; i < 9; i++) k.box(0.5, 0.5, 7, paint(WOOD, [-188.6 - i * 0.56, SEA + 2 + i * 3.6, 118])); k.box(9, 0.7, 11, paint(WOOD, [-197, 24.6, 118]));
  k.star('Painter', person('#f3e4d0', '#b8683a', 'calico', '#59b8ff', { accessory: 'bandana', accessoryColor: '#35d6d0' }), { at: [-196, 25.3, 116.5], rot: -90, scale: 3.4, act: 'wave' }); k.cyl(1, 1.8, { ...paint('#5fb8e8', [-194.4, 25.3, 122]), sides: 12 }); stroke('brush', () => { k.cyl(0.18, 6, { ...paint(WOOD, [0, 0, 0]), sides: 6 }); k.ball(0.8, { ...paint('#ffe45c', [0, 6.4, 0], 0, { scale: [0.8, 1.4, 0.8] }), seg: 8 }); }, [-198.4, 26.6, 118], -90, 0.3);
  // one sweeps the bay, where the tide has left some paper
  k.star('Sweeper', person('#6a6f86', '#3f4258', 'tabby', '#ffd23f', { accessory: 'scarf', accessoryColor: '#e2503f' }), { at: [8, SEA + 0.2, 92], rot: 60, scale: 4, act: 'walk', speed: 3, watch: false }); stroke('broom', () => { k.cyl(0.22, 11, { ...paint(WOOD, [0, 0.6, 0], [0, 0, 12]), sides: 6 }); k.box(3.4, 1.8, 1, paint('#e8c04a', [0, 0, 0])); }, [12, SEA + 0.2, 95], 60, 0.4);
  // the director's assistant shows where the bridge is, or was; and somebody who has fallen asleep on the breakwater
  k.star('Assistant', person('#fff4e8', '#8a8496', 'tuxedo', '#7fd07a', { accessory: 'goggles' }), { at: [-172, 34.1, -112], rot: 60, scale: 3.4, act: 'point' });
  k.star('Night shift', person('#ffb35c', '#d9782e', 'tabby', '#7fd07a', { chonk: 1.35, accessory: 'moon' }), { at: [-30, SEA - 0.2, 60], rot: 120, scale: 5, act: 'sleep' }); k.box(11, 1.6, 17, paint('#6b5a8a', [-30, SEA - 1.2, 60], 120));
}
