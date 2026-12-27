// Scaffold Scramble, dressing: what the town has built for itself, far below and all round, and who is out for an airing this evening.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C } from './scaffold_dress_yard.ts';
import { Sticks } from './scaffold_parts.ts';
import { HOOPS } from './scaffold_race.ts';

const BASE = -80, RAD = Math.PI / 180, Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), q1 = new Quaternion();
const TOWER: [number, number] = [-328, -233], BONES: [number, number] = [-262, 338], WHEEL: [number, number] = [-186, 348], MILK: [number, number] = [170, 335], CAN: [number, number] = [-44, 355], WORKS: [number, number] = [-66, -390];
/** Ground that the ordinary houses leave free: x, z, how far around. */
export const LANDMARKS: [number, number, number][] = [[...TOWER, 66], [...BONES, 44], [...WHEEL, 64], [...MILK, 40], [...CAN, 52], [...WORKS, 78], [-20, -330, 40]];

/** One landmark, seen from half a mile away: no shadows to pay for. Its front (+z) is turned towards us by `yaw`. */
const far = (k: TrackKit, name: string, [x, z]: [number, number], yaw: number, build: () => void): void => { k.prop(name, () => k.deco(build), { shadow: false }); k.place(name, { at: [x, BASE, z], rot: yaw }); };
/** Lettering for a landmark: signs do not travel along with a prop. */
const label = (k: TrackKit, [x, z]: [number, number], yaw: number, at: V3, size: [number, number], text: string, fg: Hex, font: 'display' | 'hand' = 'display'): void => { k.group({ at: [x, BASE, z], rot: yaw }, () => k.sign({ at, size, text, fg, font })); };
const arch = (k: TrackKit, x: number, y: number, z: number, r: number, t: number, tint: Hex, up = 1): void => { k.tube([0, 1, 2, 3, 4].map((i): V3 => [x + Math.cos((i / 4) * Math.PI) * r, y + up * Math.sin((i / 4) * Math.PI) * r * 0.8, z]), t, { mat: 'print', tint, sides: 4 }); };

/** Stands exactly where the sun goes down for whoever waits on the grid. The architect kept cats. */
function rival(k: TrackKit): void {
  const fur: Hex = '#7a5388'; far(k, 'rival', TOWER, 72, () => {
    k.box(58, 66, 50, { mat: 'city', top: 'cityTop' }); k.box(46, 44, 40, { mat: 'city2', top: 'cityTop', at: [0, 66, 0] }); k.box(30, 9, 28, { mat: 'cityTop', at: [0, 110, 0] }); k.box(34, 4, 32, { mat: 'paint', tint: C.red, at: [0, 111, 0], round: 1.5 }); k.ball(5, { mat: 'gloss', tint: C.yellow, at: [0, 108, 17], seg: 10 });
    k.box(50, 36, 38, { mat: 'paint', tint: fur, at: [0, 117, 0], round: 10 }); const W = new Sticks();
    for (const q of [-1, 1]) {
      k.cone(12.5, 28, { mat: 'paint', tint: fur, at: [q * 15, 147, 0], rot: [0, 45, 0], sides: 4 }); k.cone(7, 18, { mat: 'paint', tint: '#e58aa0', at: [q * 15, 149, 5.2], rot: [0, 45, 0], sides: 4 });
      k.cyl(5.8, 0.8, { mat: 'lampglow', at: [q * 11.5, 137, 18.6], rot: [90, 0, 0], sides: 18 }); k.box(2.2, 8.6, 0.6, { mat: 'dark', at: [q * 11.5, 132.7, 19.4], round: 0.25 }); for (const v of [-1, 0, 1]) W.add([q * 12, 128 + v * 1.4, 19], [q * 38, 128 + v * 6, 22], 0.45, 3);
    }
    W.done(k, 'white'); k.extrude([[-2.8, 1.6], [2.8, 1.6], [0, -1.8]], 1, { mat: 'paint', tint: '#e58aa0', at: [0, 129.4, 18.6] }); k.tube([[27, 4, -14], [46, 8, -14], [55, 34, -12], [47, 66, -10], [55, 92, -8], [66, 100, -8]], 5, { mat: 'paint', tint: fur, sides: 8, step: 9 });
  });
}

/** Television tower. Head up, tail down, meat long gone. */
function bones(k: TrackKit): void {
  const bone: Hex = '#ffeedd'; far(k, 'bones', BONES, 146, () => k.group({ at: [0, 62, 0] }, () => {
    k.extrude([[0, 40], [-36, -62], [-24, -62], [0, 14], [24, -62], [36, -62]], 5, { mat: 'paint', tint: bone, at: [0, 0, -2.5] }); const T = new Sticks(); T.add([0, 20, 0], [0, 184, 0], 1.3, 6);
    for (let i = 0; i < 13; i++) { const y = 42 + i * 10.6, L = 6 + 25 * Math.sin(((i + 0.8) / 14) * Math.PI * 0.72); k.box(5.4, 6.4, 4.4, { mat: 'paint', tint: bone, at: [0, y - 3, 0], round: 1.2 }); for (const q of [-1, 1]) T.line([[0, y, 0], [q * L * 0.62, y - 1.4, 0], [q * L, y - 9, 0]], 1, 4); }
    T.done(k, 'paint', bone); k.extrude([[-20, -9], [-22, 6], [-17, 22], [-8, 38], [-3, 50], [1, 38], [6, 34], [12, 47], [17, 26], [21, 8], [19, -9], [11, 0], [5, -8], [-5, -8], [-11, 0]], 9, { mat: 'paint', tint: bone, at: [0, 184, -4.5] }); for (const q of [-45, 45]) k.box(12.5, 2.6, 0.8, { mat: 'dark', at: [-6 + (q > 0 ? 0.9 : -0.9), 196.7, 4.7], rot: [0, 0, q] }); for (let i = 0; i < 5; i++) k.box(2.6, 3, 0.8, { mat: 'lampglow', at: [-12 + i * 6, 185.4, 4.7] });
    k.cyl(0.8, 24, { mat: 'paint', tint: bone, at: [-3, 232, 0], sides: 5 }); k.ball(2.2, { mat: 'signal', at: [-3, 257, 0], seg: 6 });
  }));
}

/** The big wheel on the fairground. Cats have not been let off since ten. */
function wheel(k: TrackKit): void {
  const cy = 122, R = 56, yaw = 154 * RAD; far(k, 'wheelStand', WHEEL, 154, () => { const T = new Sticks(); for (const z of [-7, 7]) for (const q of [-1, 1]) T.add([q * 40, 0, z * 1.8], [0, cy, z], 1.8, 5); T.done(k, 'paint', C.cream); k.box(70, 5, 30, { mat: 'paint', tint: C.teal, at: [0, 0, 0] }); k.box(20, 9, 16, { mat: 'paint', tint: C.rose, at: [-24, 5, 10] }); });
  k.mover('bigWheel', { solid: false, motion: (t, p, q) => { p.set(WHEEL[0], BASE + cy, WHEEL[1]); q.setFromAxisAngle(Y, yaw).multiply(q1.setFromAxisAngle(Z, t * 0.06)); }, build: () => {
    const T = new Sticks(), P = (i: number, r: number, z: number): V3 => [Math.cos((i / 24) * Math.PI * 2) * r, Math.sin((i / 24) * Math.PI * 2) * r, z]; for (const z of [-4, 4]) for (let i = 0; i < 24; i++) { T.add(P(i, R, z), P(i + 1, R, z), 0.7, 3); if (i % 2 === 0) T.add([0, 0, z], P(i, R, z), 0.4, 3); } T.done(k, 'white');
    for (let i = 0; i < 24; i++) k.ball(1.2, { mat: 'lampglow', at: P(i, R + 1, 4), seg: 4 }); for (let i = 0; i < 12; i++) k.ball(4.2, { mat: 'paint', tint: [C.rose, C.yellow, C.teal, C.orange][i % 4], at: P(i * 2 + 1, R, 0), seg: 8 }); k.ball(8, { mat: 'skein', tint: C.rose, at: [0, 0, 0], seg: 14 });
  } });
}

/** Water? Who would want water. */
function milk(k: TrackKit): void { far(k, 'milk', MILK, -168, () => {
  const T = new Sticks(), h = 92; for (const a of [-1, 1]) for (const b of [-1, 1]) { T.add([a * 17, 0, b * 17], [a * 11, h, b * 11], 1.3, 5); for (const [u, v] of [[0, 46], [46, h]] as const) { const w = (y: number): number => 17 - (6 * y) / h; T.add([a * w(u), u, b * w(u)], [-a * w(v), v, b * w(v)], 0.5, 3); T.add([a * w(u), u, b * w(u)], [a * w(v), v, -b * w(v)], 0.5, 3); } } T.done(k, 'oxide');
  k.lathe([[0.02, h - 1], [17, h - 1], [19, h + 3], [19, h + 38], [16, h + 48], [9, h + 58], [8, h + 69], [9.6, h + 70], [9.6, h + 74]], { mat: 'gloss', tint: '#fff8ee', sides: 18 }); k.lathe([[10.4, h + 73], [10.6, h + 76], [8, h + 80], [0.02, h + 81]], { mat: 'paint', tint: C.red, sides: 14 }); k.torus(19.2, 1, { mat: 'paint', tint: C.blue, at: [0, h + 9, 0], seg: 20, sides: 4 });
}); label(k, MILK, -168, [0, 114, 19.6], [31, 15], 'MILK', C.blue); }

/** Best view in town from the restaurant on the roof, if one does not mind the smell. */
function can(k: TrackKit): void { far(k, 'can', CAN, 165, () => {
  k.box(66, 130, 60, { mat: 'city2', top: 'cityTop' }); k.group({ at: [0, 42, 0] }, () => { const blue: Hex = '#3f86b8'; k.cyl(33, 34, { mat: 'paint', tint: blue, at: [0, 88, 0], sides: 26 }); for (const y of [89.5, 120.5]) k.torus(33.4, 1.3, { mat: 'paint', tint: C.cream, at: [0, y, 0], seg: 26, sides: 5 }); k.ball(31, { mat: 'paint', tint: '#e79a86', at: [0, 119, 0], scale: [1, 0.22, 1], seg: 12 }); k.group({ at: [0, 121, -32], rot: [-52, 0, 0] }, () => { k.cyl(32, 1.2, { mat: 'paint', tint: C.cream, at: [0, 0, 32], sides: 24 }); k.torus(6, 1.4, { mat: 'paint', tint: C.yellow, at: [0, -1.6, 54], seg: 12, sides: 5 }); }); });
}); label(k, CAN, 165, [0, 149, 34], [50, 20], 'TUNA', C.cream); label(k, CAN, 165, [0, 135.6, 34], [32, 6], 'open late', C.yellow, 'hand'); }

/** The porcelain works, on its back as usual, with four chimneys in the air. */
function works(k: TrackKit): void { far(k, 'works', WORKS, 2, () => {
  const fur: Hex = '#c07a58', dark: Hex = '#84485a'; k.box(104, 38, 50, { mat: 'paint', tint: fur, round: 15 }); for (const x of [-30, -12, 6, 24]) k.box(6, 37.6, 50.8, { mat: 'paint', tint: dark, at: [x, 0.4, 0], round: 14 }); for (let i = 0; i < 9; i++) k.box(5, 6, 1, { mat: 'lampglow', at: [-40 + i * 10, 12, 24.6] });
  k.ball(23, { mat: 'paint', tint: fur, at: [-64, 22, 4], seg: 16 }); for (const q of [-1, 1]) { k.group({ at: [-80, 26, 4 + q * 12], rot: [q * 14, 0, 64] }, () => k.cone(9, 20, { mat: 'paint', tint: fur, sides: 4, rot: 45 })); arch(k, -61 + q * 8, 30, 26.2, 3.4, 0.9, C.ink, -1); }
  k.tube([[50, 14, 0], [70, 10, 4], [86, 22, 8], [90, 44, 8], [80, 56, 8]], 5.4, { mat: 'paint', tint: fur, sides: 7, step: 9 });
  for (const [x, z, h, lean] of [[-34, 8, 62, 3], [-18, -10, 70, -2], [22, 8, 66, 2], [38, -10, 58, -4]] as const) k.group({ at: [x, 30, z], rot: [0, 0, lean] }, () => { k.cyl(6.4, h, { r2: 4.8, mat: 'paint', tint: fur, sides: 12 }); k.cyl(6, 6, { mat: 'paint', tint: dark, at: [0, h * 0.55, 0], sides: 12 }); k.ball(8, { mat: 'paint', tint: '#fff0e0', at: [0, h + 3, 0], seg: 12 }); for (const [u, v] of [[-4, 5], [-1.4, 7.4], [1.4, 7.4], [4, 5]] as const) k.ball(1.7, { mat: 'paint', tint: '#e58aa0', at: [u, h + v - 1, 6.6], seg: 6 }); k.ball(2.9, { mat: 'paint', tint: '#e58aa0', at: [0, h + 1, 6.9], seg: 8 }); });
  for (const [x, z, h, s] of [[-37, 8, 104, 1], [20, 8, 108, 0.86]] as const) k.group({ at: [x, h, z], rot: [0, 0, -34], scale: s }, () => k.cyl(4, 74, { r2: 17, open: true, sides: 14, mat: 'smoke' }));
}); }

/** The bridge over the river in the north, with its lamps on. */
function bridge(k: TrackKit): void {
  const W = 236, S = new Sticks(), sag = (u: number): number => 66 - 60 * 4 * u * (1 - u); k.prop('bridge', () => k.deco(() => {
    k.box(W * 1.9, 3, 12, { mat: 'cityTop', at: [0, 52, 0] }); for (const q of [-1, 1]) { const x = (q * W) / 2; for (const z of [-8, 8]) k.box(8, 134, 5, { mat: 'paint', tint: '#8c5f96', at: [x, 0, z] }); for (const y of [30, 80, 118]) k.box(7, 7, 18, { mat: 'paint', tint: '#8c5f96', at: [x, y, 0] }); for (const z of [-6, 6]) k.cone(6.4, 20, { mat: 'paint', tint: '#8c5f96', at: [x, 132, z], rot: 45, sides: 4 }); k.ball(1.5, { mat: 'signal', at: [x, 137, 0], seg: 6 }); }
    for (const z of [-7, 7]) { const P = Array.from({ length: 19 }, (_, i): V3 => [(i / 18 - 0.5) * W, 56 + sag(i / 18), z]); S.line(P, 0.7, 3); for (const [x, y] of P.slice(1, -1)) if (z > 0) S.add([x, 54, z], [x, y, z], 0.3, 3); for (const q of [-1, 1]) S.line([[(q * W) / 2, 122, z], [q * W * 0.68, 80, z], [q * W * 0.92, 55, z]], 0.7, 3); if (z > 0) for (const [x, y] of P) k.ball(1.5, { mat: 'lampglow', at: [x, y + 1, z], seg: 4 }); } S.done(k, 'paint', '#c9a0b4');
  }), { shadow: false }); k.place('bridge', { at: [60, BASE + 6, 446], rot: 176 });
}

/** Loaf Air. No legroom needed. */
function airship(k: TrackKit): void {
  const fur: Hex = '#fff2e2', tabby: Hex = '#d9925c'; k.mover('airship', { solid: false, motion: (t, p, q) => { const a = 0.5 - t * 0.026; p.set(-296 + 64 * Math.cos(a), 140 + 3 * Math.sin(t * 0.31), -124 + 104 * Math.sin(a)); q.setFromAxisAngle(Y, Math.atan2(64 * Math.sin(a), -104 * Math.cos(a))).multiply(q1.setFromAxisAngle(Z, 0.03 * Math.sin(t * 0.43))); }, build: () => {
    k.ball(1, { mat: 'paint', tint: fur, scale: [12, 11, 25], seg: 18 }); for (const [z, w] of [[-15, 9.4], [-8, 11.2], [-1, 11.9]] as const) k.torus(1, 0.09, { mat: 'paint', tint: tabby, at: [0, 0.4, z], rot: [90, 0, 0], scale: [w * 0.985, 9, w * 0.92], seg: 18, sides: 4 });
    k.ball(9.4, { mat: 'paint', tint: fur, at: [0, 5, 22], seg: 14 }); for (const q of [-1, 1]) { k.cone(3.8, 7.6, { mat: 'paint', tint: tabby, at: [q * 5, 11.6, 21], rot: [0, 45, -q * 12], sides: 4 }); arch(k, q * 3.7, 7, 30.2, 1.8, 0.36, C.ink, -1); k.ball(3.6, { mat: 'paint', tint: fur, at: [q * 5, -8, 17], scale: [1, 0.8, 1.6], seg: 8 }); k.sign({ at: [q * 12.2, 1.4, -4], rot: q * 90, size: [27, 8.4], text: 'LOAF AIR', fg: C.red, font: 'display' }); k.extrude([[0, 0], [9, 3], [11, 8], [4, 7]], 0.6, { mat: 'paint', tint: C.red, at: [q * 6, 1, -22], rot: [0, q > 0 ? 0 : 180, 0] }); }
    k.ball(1.1, { mat: 'paint', tint: '#e58aa0', at: [0, 5, 31.2], seg: 6 }); k.tube([[0, 0, -24], [2, 4, -30], [0, 11, -32], [-3, 15, -28]], 2, { mat: 'paint', tint: tabby, sides: 7, step: 3 }); k.box(5, 4, 13, { mat: 'paint', tint: C.kraft, at: [0, -16.4, 2], round: 0.8 }); k.box(5.2, 1.3, 11, { mat: 'lampglow', at: [0, -14.9, 2] }); const T = new Sticks(); for (const x of [-2, 2]) for (const z of [-3, 7]) T.add([x, -13, z], [x * 2.4, -8, z], 0.2, 3); T.line([[0, 0, -24], [0, -3, -44]], 0.16, 3); T.done(k, 'cable');
    k.box(0.3, 7.6, 46, { mat: 'paint', tint: C.cream, at: [0, -7, -67] }); for (const q of [-1, 1]) k.sign({ at: [q * 0.24, -3.2, -67], rot: q * 90, size: [44, 6.6], text: 'NO LEGROOM NEEDED', fg: C.plum, font: 'display' });
  } });
}

/** Balls of wool, filled with warm air. Somebody has let go of the end of the thread. */
function balloons(k: TrackKit): void {
  const B: [number, number, number, number, Hex, Hex][] = [[-212, 126, 84, 10, C.rose, '#f0a04c'], [150, 122, 128, 9, C.teal, '#cfc6dc'], [-46, 66, -214, 10, C.yellow, '#8a6f9c'], [330, 96, 150, 9, C.orange, '#f3e2d0']];
  B.forEach(([x, y, z, r, tint, cat], i) => k.mover(`wool${i}`, { solid: false, motion: (t, p, q) => { const a = t * 0.05 + i * 2; p.set(x + 14 * Math.sin(a), y + 4 * Math.sin(t * 0.21 + i * 1.7), z + 14 * Math.cos(a)); q.setFromAxisAngle(Y, t * 0.07 + i); }, build: () => {
    k.ball(r, { mat: 'skein', tint, seg: 16 }); const T = new Sticks(); for (const a of [-1, 1]) for (const b of [-1, 1]) T.add([a * r * 0.62, -r * 0.6, b * r * 0.62], [a * 1.7, -r - 8, b * 1.7], 0.11, 3); T.done(k, 'rope'); T.line([[0, 0, 0]], 0.1);
    k.tube([[r * 0.9, -1, 0], [r * 1.12, -7, 1], [r * 0.7, -15, 3], [r * 1.2, -23, 0], [r * 0.8, -31, -2]], 0.24, { mat: 'paint', tint, sides: 4, step: 3 }); k.box(4.4, 3, 4.4, { mat: 'paint', tint: C.kraft2, at: [0, -r - 11, 0], round: 0.6 }); k.box(4.8, 0.7, 4.8, { mat: 'paint', tint: C.kraft, at: [0, -r - 8.4, 0], round: 0.3 });
    k.ball(1.5, { mat: 'paint', tint: cat, at: [0, -r - 7, 0], seg: 8 }); for (const q of [-1, 1]) k.cone(0.6, 1.2, { mat: 'paint', tint: cat, at: [q * 0.85, -r - 5.9, 0], sides: 4 });
  } }));
}

/** Hoops with ears, each on its ball of wool, and a bell for whoever gets through. The board on the crane's hook says the rest. */
function hoops(k: TrackKit): void {
  const R = 10.4, wool: Hex[] = [C.rose, C.teal, C.yellow, C.orange], S = new Sticks();
  k.mover('hoops', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(0, 0.6 * Math.sin(t * 0.7), 0); q.identity(); }, build: () => {
    HOOPS.forEach(([x, y, z, yaw], i) => k.group({ at: [x, y, z], rot: yaw }, () => {
      k.torus(R, 0.62, { mat: 'kerb', rot: [90, 0, 0], sides: 7, seg: 36 }); k.ball(1.1, { mat: 'gloss', tint: C.yellow, at: [0, -R - 1.3, 0], seg: 9 });
      for (const q of [-1, 1]) k.group({ at: [q * R * 0.6, R * 0.8, 0], rot: [0, 0, -q * 34] }, () => { k.extrude([[-3.3, -0.4], [3.3, -0.4], [q * 0.9, 5.4]], 1, { mat: 'orange' }); k.extrude([[-1.9, 0.5], [1.9, 0.5], [q * 0.6, 4]], 1.2, { mat: 'paint', tint: '#e58aa0' }); });
      k.ball(4.6, { mat: 'skein', tint: wool[i % 4], at: [0, R + 12, 0], seg: 14 }); const up = k.toWorld([0, R + 8, 0]); for (const q of [-1, 1]) S.add(up, k.toWorld([q * 3.4, R * 0.95, 0]), 0.13, 3);
    })); S.done(k, 'rope');
  } });
  k.group({ at: [181.6, 79, -13], rot: -90 }, () => k.deco(() => {
    k.box(27, 10, 0.5, { mat: 'paint', tint: C.yellow, round: 0.2 }); k.box(26, 9, 0.1, { mat: 'paint', tint: C.plum, at: [0, 0.5, 0.25] }); k.sign({ at: [4, 5, 0.4], size: [16.6, 8], text: 'THIS WAY\nDOWN', fg: C.cream, font: 'display' }); k.sign({ at: [-8.4, 5, 0.4], size: [7.4, 7.4], icon: 'arrowL', fg: C.yellow });
  })); const T = new Sticks(); for (const z of [-25, -1]) T.add([181.6, 88.8, z], [184.6, 96, -20], 0.16, 4); T.done(k, 'cable');
}

export function skyline(k: TrackKit, fly = true): void { rival(k); bones(k); wheel(k); milk(k); can(k); works(k); bridge(k); airship(k); balloons(k); if (fly) hoops(k); }
