// Cardboard Kingdom, whoever made it: the tools that were left lying on the mat (some of them have turned into animals), the toy theatre, the plan pinned to the wall,
// and the film crew that looks in over the edge of the sky.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { disc, flat, type Outline, ring } from './cardboard_bits.ts';
import { BLUE, BROWN, crayon, CREAM, ease, GREEN, GREY, INK, lean, NAVY, ORANGE, paint, PINK, PURPLE, RAD, RED, sticker, strut, TEAL, WHITE, X, Y, YELLOW, Z } from './cardboard_set.ts';

/** Any number between 0 and 1, but always the same one. */
const rnd = (i: number, s = 0): number => { let x = Math.imul(i + 1, 374761393) ^ Math.imul(s + 1, 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const v1 = new Vector3(), q1 = new Quaternion();

/** Pencil from its flat end `a` to its point `b`. */
function pencil(k: TrackKit, a: V3, b: V3, r: number, tint: string): void {
  const d = new Vector3(...b).sub(v1.set(...a)), L = d.length(), tip = r * 2.6; k.group({ at: a, rot: lean(d) }, () => { k.cyl(r, L - tip - r * 1.6, paint(tint, [0, r * 1.6, 0], { sides: 6, flat: true })); k.cyl(r * 1.02, r * 0.7, { mat: 'tin', at: [0, r, 0], sides: 10 }); k.cyl(r * 0.94, r, paint(PINK, [0, 0, 0], { sides: 10 })); k.cone(r, tip, paint('#f3d3a2', [0, L - tip, 0], { sides: 6 })); k.cone(r * 0.38, tip * 0.4, paint(tint, [0, L - tip * 0.39, 0], { sides: 6 })); });
}
/** Googly eye on a surface, looking along +z. */
const eye = (k: TrackKit, at: V3, r: number, look: [number, number], yaw = 0): void => { k.group({ at, rot: yaw }, () => { k.cyl(r * 1.12, 0.3 * r, paint(INK, [0, 0, -0.3 * r], { rot: [90, 0, 0], sides: 16 })); k.cyl(r, 0.4 * r, paint(WHITE, [0, 0, -0.2 * r], { rot: [90, 0, 0], sides: 16 })); k.cyl(r * 0.5, 0.12 * r, paint(INK, [look[0] * r, look[1] * r, 0.2 * r], { rot: [90, 0, 0], sides: 12 })); k.cyl(r * 0.16, 0.08 * r, paint(WHITE, [(look[0] - 0.16) * r, (look[1] + 0.18) * r, 0.32 * r], { rot: [90, 0, 0], sides: 8 })); }); };

// ------------------------------------------------------------------------------------------------------ the toy theatre

/** The cinema of this town is a box with a curtain, and it shows the track next door. */
const SHOW = { at: [-34.5, -0.4, -35] as V3, yaw: 152 };
const PUSS: Outline = [[-1.7, 0.95], [-3.1, 2.3], [-2.7, 2.7], [-1.5, 1.75], [0.6, 1.85], [0.75, 2.95], [1.15, 2.55], [1.55, 2.55], [1.95, 2.95], [2.15, 1.9], [1.8, 1.35], [1.45, 1.1], [2.5, 0.2], [2.15, -0.1], [0.9, 0.7], [-0.7, 0.7], [-2.3, -0.1], [-2.6, 0.2]];
export function theatre(k: TrackKit): void {
  const { at, yaw } = SHOW;
  k.group({ at, rot: yaw }, () => {
    k.box(22, 14, 9, { mat: 'card', at: [0, 0, -4.6], only: 'collision', surf: 'slick' });
    k.deco(() => {
      k.box(21, 1.8, 8.3, { mat: 'card', at: [0, 0, -4.35] }); k.box(21, 14, 0.6, { mat: 'card', at: [0, 0, -8.8] }); k.box(21, 0.6, 8.3, { mat: 'card', at: [0, 13.4, -4.35] }); for (const s of [-1, 1]) k.box(0.6, 11.6, 8.3, { mat: 'card', at: [s * 10.2, 1.8, -4.35] });
      // the kitchen: worktop, sink, hob with a pan, fridge, a window with a moon, a cheese that is far too big
      k.box(19.8, 11.6, 0.2, paint('#ffe0a8', [0, 1.8, -8.4])); for (let i = 0; i < 6; i++) k.box(0.7, 11.6, 0.24, paint('#ffd08a', [-8.4 + i * 3.3, 1.8, -8.36])); k.box(14, 2.8, 2.2, paint(TEAL, [-2.6, 1.8, -7.2])); k.box(14.4, 0.4, 2.6, paint(CREAM, [-2.6, 4.6, -7.1])); for (let i = 0; i < 4; i++) k.box(2.8, 2, 0.1, paint('#47c0b8', [-7.6 + i * 3.4, 2.1, -6.05]));
      k.box(3.2, 7.4, 2.2, paint(WHITE, [7.6, 1.8, -7])); k.box(0.2, 1.6, 0.2, paint(GREY, [6.4, 6, -5.8])); k.box(3.3, 0.12, 2.3, paint(GREY, [7.6, 5.6, -7])); k.box(4.4, 3.4, 0.2, paint(NAVY, [-1.8, 7.4, -8.2])); disc(k, 0.8, '#ffe9a0', -0.8, 9.4, 0.3, 12, -8.05); for (const [w, h, x, y] of [[4.8, 0.3, -1.8, 7.2], [4.8, 0.3, -1.8, 10.7], [0.24, 3.6, -1.8, 7.2]]) k.box(w, h, 0.4, paint(CREAM, [x, y, -8.1]));
      k.add(G.tube([[-5.8, 5, -7.6], [-5.8, 6.8, -7.6], [-5.5, 7.3, -7.2], [-5.3, 6.8, -6.8]], 0.18, { sides: 5, step: 0.6 }), { mat: 'tin' }); k.cyl(0.9, 0.7, paint(INK, [2.2, 5, -7], { sides: 10 })); k.box(1.8, 0.2, 0.3, paint(INK, [3.6, 5.4, -7])); k.prism(1.7, 1.8, 2.6, paint(YELLOW, [-8.2, 5, -7], { rot: 90 }));
      // the front: plum and gold, curtains drawn aside, footlights
      const hole: Outline = [[-8.2, 2.3], [8.2, 2.3], [8.2, 9.2], [6.8, 11], [3.6, 12.1], [0, 12.4], [-3.6, 12.1], [-6.8, 11], [-8.2, 9.2]]; k.extrude([[-12.2, 0], [12.2, 0], [12.2, 13.6], [9.4, 14.2], [7, 16.6], [3.4, 18.4], [0, 19], [-3.4, 18.4], [-7, 16.6], [-9.4, 14.2], [-12.2, 13.6]], 0.7, { mat: 'paint', tint: '#7d2a58', at: [0, 0, 0], holes: [hole] });
      const rim = hole.map(([x, y]): V3 => [x, y, 0.4]); k.add(G.tube([...rim, rim[0]], 0.34, { sides: 5, step: 1.6, straight: true }), paint(YELLOW)); for (const s of [-1, 1]) { k.box(1, 13.6, 0.5, paint(YELLOW, [s * 11.6, 0, 0.3])); flat(k, ring(10, 1.1, 90, 0.5), YELLOW, [s * 10, 12.4, 0.4], 0.3); for (let j = 0; j < 4; j++) k.cyl(0.95, 9.8 - j * 0.3, paint(j & 1 ? '#c22f2c' : RED, [s * (8.6 - j * 1.15), 2, -1.3 + (j & 1) * 0.35], { sides: 8, r2: 1.1 })); }
      for (let i = 0; i < 9; i++) k.cyl(1.15, 0.5, paint(i & 1 ? '#c22f2c' : RED, [-8 + i * 2, 11.7, -1.1], { rot: [90, 0, 0], sides: 12 })); k.box(17.4, 0.8, 2.4, paint(YELLOW, [0, 1.3, 1])); for (let i = 0; i < 7; i++) k.ball(0.42, { mat: 'lamp', at: [-7.2 + i * 2.4, 2.4, 1.7], seg: 7 });
      for (let i = 0; i < 13; i++) { const a = (18 + i * 12) * RAD; k.ball(0.34, { mat: 'lamp', tint: i & 1 ? '#ffd45a' : '#ff9a8a', at: [Math.cos(a) * 9.4, 13 + Math.sin(a) * 5, 0.5], seg: 6 }); }
    });
    k.sign({ at: [0, 15.2, 0.42], size: [12, 3.4], text: 'SINEMA', font: 'display', fg: '#ffe27a' }); k.sign({ at: [-10.6, 7.2, 0.5], rot: [0, 0, 4], size: [3.4, 4], text: 'seets\n1 fish\nflor\nFREE', font: 'hand', fg: INK, bg: CREAM, border: INK });
    k.sign({ at: [14.6, 3.6, 3.4], rot: 14, size: [7, 5.2], text: 'TONITE\nTHE KICHIN', font: 'hand', fg: RED, bg: '#ffe27a', border: INK }); strut(k, [14.6, 0, 3.2], [14.6, 2, 3.2], 0.6, 0.3); k.sign({ at: [0, 1, 2.3], size: [9, 1.1], text: 'no tawking', font: 'hand', fg: INK });
    for (const [x, z] of [[-4.8, 9], [0.3, 10.4], [5.2, 8.8]]) k.place('cap', { at: [x, 0, z], scale: [1.7, 1.5, 1.7], tint: x > 0 ? BLUE : RED, solid: false });
    for (const [x, z, coat, pose] of [[-4.8, 9, 4, 'sit'], [0.3, 10.4, 10, 'loaf'], [5.2, 8.8, 6, 'sit']] as [number, number, number, 'sit' | 'loaf'][]) k.spectator([x, 0.65, z], yaw + 180, { coat, pose });
  });
  // the stars of the show run to and fro, and turn round where the curtain hides them
  const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD);
  k.mover('stars', { solid: false, motion: (t, p, q) => { const w = t * 0.62, u = 6.2 * Math.sin(w), z = -3.4; p.set(at[0] + c * u + s * z, at[1] + 4.6 + 0.55 * Math.abs(Math.sin(t * 7)), at[2] - s * u + c * z); q.setFromAxisAngle(Y, yaw * RAD + (Math.cos(w) > 0 ? 0 : Math.PI)); }, build: () => { for (const [x, tint] of [[1.9, ORANGE], [-2.4, '#8a86a8']] as [number, string][]) k.group({ at: [x, 0, x * 0.1], scale: 0.86 }, () => { k.extrude(PUSS, 0.2, paint(tint)); for (const z of [-0.13, 0.13]) { k.box(0.24, 0.3, 0.04, paint(INK, [1.6, 1.9, z])); for (const q of [-0.9, 0]) k.box(0.22, 0.8, 0.04, paint(INK, [q, 1.1, z])); } k.box(0.2, 3, 0.1, { mat: 'stick', at: [0, -2.6, 0] }); }); } });
}

// ------------------------------------------------------------------------------------------------------ animals from the drawer

/** Scissors, if you ask a grown-up. */
export function crocodile(k: TrackKit): void {
  k.group({ at: [-27, -0.35, -76], rot: 24 }, () => {
    for (const s of [-1, 1]) k.group({ rot: s * 12 }, () => { // lying flat, points along +z
      k.extrude([[-1.7 * s, -3], [1.4 * s, -3], [1.2 * s, 12], [-1.1 * s, 19], [-1.7 * s, 13]], 0.5, { mat: 'tin', at: [0, 0.3 + (s > 0 ? 0.5 : 0), 0], rot: [90, 0, 0] });
      for (let i = 0; i < 6; i++) k.extrude([[-1.6 * s, 3 + i * 2], [-3.1 * s, 4 + i * 2], [-1.6 * s, 5 + i * 2]], 0.4, paint(WHITE, [0, 0.4 + (s > 0 ? 0.5 : 0), 0], { rot: [90, 0, 0] }));
      k.box(2.2, 1.1, 7, paint(GREEN, [s * 0.4, 0.1, -5.4], { rot: s * -8 })); k.group({ at: [s * 2.4, 0.9, -12.4], rot: s * -14, scale: [1, 1, 1.4] }, () => k.torus(3.1, 0.95, paint(GREEN, [0, 0, 0], { seg: 18, sides: 7 })));
    });
    k.cyl(1.6, 1.8, paint(YELLOW, [0, 0, 0], { sides: 14 })); for (const s of [-1, 1]) { k.ball(1.7, paint(GREEN, [s * 2, 1.7, 0.4], { seg: 10 })); eye(k, [s * 2, 2.1, 1.7], 1.5, [s * -0.2, -0.15]); }
  });
  k.sign({ at: [-15.6, 3.6, -70], rot: 150, size: [9, 4.6], text: 'KROKODILE\n(do not run with)', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [-15.4, -0.4, -69.6], [-15.4, 5.4, -69.6]);
}

/** A stapler. It is having a drink. */
export function dinosaur(k: TrackKit): void {
  k.group({ at: [-249, -0.4, 16], rot: 14, scale: 1.12 }, () => {
    k.box(6.4, 1.6, 27, paint('#3f7fae', [0, 0, 11], { round: 0.5 })); k.box(3.4, 0.5, 5, { mat: 'tin', at: [0, 1.5, 21] }); for (const s of [-1, 1]) for (const z of [0.6, 9]) { k.cyl(1.7, 2.4, paint('#3f7fae', [s * 3.4, 0, z], { sides: 10 })); for (const c of [-0.8, 0, 0.8]) k.cone(0.42, 1, paint(WHITE, [s * 3.4 + c, 0.4, z + 1.5], { rot: [90, 0, 0], sides: 5 })); }
    k.group({ at: [0, 2.6, 1], rot: [-24, 0, 0] }, () => { k.box(5.6, 3.6, 24.5, paint('#4b96cc', [0, 0, 12], { round: 1 })); k.box(3.4, 0.7, 23, { mat: 'tin', at: [0, -0.6, 12.4] }); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) k.cone(0.5, 1.5, paint(WHITE, [s * 2.2, 0.1, 13 + i * 2.5], { rot: [180, 0, 0], sides: 5 })); k.box(1.4, 1.1, 1.8, paint('#4b96cc', [s * 1.8, 3.4, 17], { round: 0.3 })); eye(k, [s * 1.8, 5.4, 18.4], 1.7, [0, -0.2]); k.cyl(0.4, 0.2, paint(INK, [s * 1.2, 2.4, 24.2], { rot: [90, 0, 0], sides: 8 })); } for (let i = 0; i < 6; i++) k.extrude([[-1.5, 0], [1.5, 0], [0, 2.6 - Math.abs(i - 2.5) * 0.3]], 0.4, paint(i & 1 ? YELLOW : ORANGE, [0, 3.5, 0.8 + i * 2.6], { rot: 90 })); });
    k.add(G.tube([[0, 2.2, 1], [0, 3, -4], [1.6, 2.2, -8], [3.8, 1, -10.6]], (u) => 2 - 1.8 * u, { sides: 8, step: 1.4 }), paint('#4b96cc'));
  });
  k.sign({ at: [-236.4, 4.2, 28], rot: 60, size: [11, 5], text: 'STAPLASORUS\nplease do not feed', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [-236.8, -0.4, 27.8], [-236.8, 6, 27.8]);
}

// ------------------------------------------------------------------------------------------------------ on the mat

/** The good mug, borrowed for the pencils. */
export function mug(k: TrackKit): void {
  k.group({ at: [31, -0.4, 164] }, () => {
    k.lathe([[0, 0], [8.4, 0], [9, 0.7], [9, 17], [8.5, 17.6], [8.1, 17], [8.1, 1.6], [0, 1.6]], { mat: 'plastic', tint: '#f2c14a', sides: 26 }); for (const y of [2.4, 14.4]) k.cyl(9.06, 0.9, paint(WHITE, [0, y, 0], { sides: 26, open: true })); k.torus(4.6, 1.1, { mat: 'plastic', tint: '#f2c14a', at: [9.4, 9, 0], rot: [90, 0, 0], seg: 18, sides: 8 });
    for (let i = 0; i < 7; i++) { const a = i * 51 * RAD, h = 27 + ((i * 5) % 4) * 2.6; pencil(k, [Math.cos(a) * 4, 2, Math.sin(a) * 4], [Math.cos(a) * 11, h, Math.sin(a) * 11], 1.05, [RED, GREEN, BLUE, ORANGE, PURPLE, TEAL, PINK][i]); }
    k.group({ at: [-1, 2, 1], rot: [-6, 30, 8] }, () => { k.cyl(0.8, 24, { mat: 'stick', sides: 8 }); k.cyl(1.3, 4, { mat: 'tin', at: [0, 23, 0], sides: 10 }); k.lathe([[1.3, 0], [1.7, 1.6], [1.2, 4], [0, 6.2]], paint(BLUE, [0, 27, 0], { sides: 10 })); }); k.sign({ at: [-6.44, 9, -6.44], rot: 225, size: [7.4, 5], text: 'mums mug\nDO NOT\nBORRO', font: 'hand', fg: INK });
  });
}

/** Three pots of poster paint, one brush each, and what was wiped off on the way. */
export function pots(k: TrackKit): void {
  for (const [x, z, c, a] of [[-46, 167, GREEN, 20], [-58.6, 161, ORANGE, -30], [-34.6, 158, PURPLE, 70]] as [number, number, string, number][]) k.group({ at: [x, -0.4, z], rot: a }, () => {
    k.lathe([[0, 0], [5, 0], [5.3, 0.5], [5.3, 7.4], [5.6, 7.7], [5.3, 8], [4.9, 7.7], [4.9, 6.6], [0, 6.6]], { mat: 'tin', sides: 22 }); k.cyl(4.95, 0.3, paint(c, [0, 6.5, 0], { sides: 22 })); k.cyl(5.36, 3.6, paint(CREAM, [0, 1.8, 0], { sides: 22, open: true })); for (let i = 0; i < 6; i++) { const q = i * 61 * RAD, l = 1.6 + ((i * 3) % 4); k.box(0.9 + (i % 3) * 0.4, l, 0.3, paint(c, [Math.sin(q) * 5.4, 7.8 - l, Math.cos(q) * 5.4], { rot: q / RAD, round: 0.12 })); }
    strut(k, [-2, 5, 0], [7.6, 13, 1], 0.7, 0.7); k.group({ at: [-2, 5.4, 0] }, () => k.ball(1.2, paint(c, [0, 0.6, 0], { seg: 7 })));
  });
}

/** Clippings, crayons, buttons: whatever a morning's work leaves behind. */
function litter(k: TrackKit): void {
  const C = [RED, YELLOW, BLUE, GREEN, PINK, ORANGE, CREAM, PURPLE, TEAL];
  const free = (x: number, z: number): boolean => x < -11.5 && Math.hypot(x + 64, z + 60) > 14; // not on the street, not in the dragon's mouth
  for (let i = 0, n = 0; i < 90 && n < 46; i++) { const x = -48 + rnd(i) * 38, z = -118 + rnd(i, 1) * 96, s = 0.8 + rnd(i, 2) * 2.2; if (!free(x, z)) continue; n++; k.extrude([[-s, -s * 0.6 * rnd(i, 3)], [s * rnd(i, 4), -s * 0.8], [s, s * 0.3], [s * 0.2, s * (0.5 + rnd(i, 5) * 0.6)], [-s * 0.7, s * 0.6]], 0.06, paint(C[(i * 5) % 9], [x, -0.36 + (n % 5) * 0.012, z], { rot: [-90 + (n % 3) * 3, i * 47, 0] })); }
  for (let i = 0; i < 26; i++) { const x = -46 + rnd(i, 6) * 33, z = -116 + rnd(i, 7) * 92; if (free(x, z)) k.place(i % 3 ? 'button' : 'cap', { at: [x, -0.38, z], rot: [i % 4 ? 0 : 16, i * 40, 0], scale: 0.9 + rnd(i, 8) * 0.9, tint: C[(i * 4) % 9] }); }
  // the ones that got away: north side, round the robot, along the pond
  for (const [x, z, s, i] of [[13, 118, 1.3, 0], [19, 124, 1, 1], [24, 116, 1.6, 2], [-20, 146, 1.2, 3], [-9, 158, 1.4, 4], [22, 150, 1.1, 5], [-26, 121, 0.9, 6], [-9.5, 107, 0.9, 7], [-158, 34, 1.2, 0], [-160, 26, 0.9, 2], [-212, 88, 1.2, 4], [-216, 80, 1, 1], [-100, -132, 1.3, 3], [-76, -131, 1.1, 5]]) k.place(i % 2 ? 'button' : 'cap', { at: [x, -0.38, z], rot: x * 9, scale: s, tint: C[i] });
  crayon(k, [-17.4, -0.4, -97], 64, RED, 1.05); crayon(k, [-21, -0.4, -103], 100, BLUE); crayon(k, [-40.6, -0.4, -58], -28, YELLOW, 1.1); crayon(k, [-43, -0.4, -100], 12, GREEN, 1.15); crayon(k, [18, -0.4, 119], 118, PURPLE, 1); crayon(k, [-226, -0.4, 86], 60, ORANGE, 1.3);
  pencil(k, [-13.4, 0.6, -122], [-12.8, 0.6, -88], 1, GREEN); k.sign({ at: [-12.04, 0.75, -104], rot: 90, size: [6, 0.9], text: 'HB (very sharp)', font: 'hand', fg: CREAM });
  // sharpener with a curl still in it, rubber, tape, and the sheet the paper cats came out of
  k.group({ at: [-19, -0.4, -88], rot: 34 }, () => { k.box(4.4, 3.6, 6.4, { mat: 'tin' }); k.box(3.4, 0.2, 4.6, { mat: 'tin', tint: 0.8, at: [0, 3.5, 0], rot: [8, 0, 0] }); k.cyl(1.3, 0.2, paint(INK, [0, 1.8, 3.15], { rot: [90, 0, 0], sides: 12 })); for (let i = 0; i < 6; i++) k.cyl(1.5 + (i % 3) * 0.4, 1.1, { mat: 'paint', tint: i & 1 ? '#f3d3a2' : GREEN, at: [3.6 + i * 1.1, 0, 4 + ((i * 5) % 4) * 1.2], r2: 0.5, arc: 250, sides: 9, open: true, rot: [i * 31, i * 70, 0] }); });
  k.group({ at: [-39.4, -0.4, -112], rot: -20 }, () => { k.box(5, 3, 9, paint(WHITE, [0, 0, 0], { round: 0.5 })); k.box(5.2, 3.2, 5.6, paint(BLUE, [0, -0.1, -1.8], { round: 0.2 })); k.sign({ at: [0, 3.12, -1.8], rot: [-90, 90, 0], size: [5, 2], text: 'RUBBA', font: 'display', fg: WHITE }); });
  k.group({ at: [-30, 5.6, -114], rot: 62 }, () => { k.lathe([[4, -1.5], [6, -1.5], [6, 1.5], [4, 1.5], [4, -1.5]], { mat: 'tape', rot: [90, 0, 0], sides: 26 }); k.lathe([[3.3, -1.5], [4, -1.5], [4, 1.5], [3.3, 1.5], [3.3, -1.5]], { mat: 'cardPlain', rot: [90, 0, 0], sides: 26 }); k.quad([6, 0.4, 1.5], [6, 0.4, -1.5], [9.6, -5.8, -1.5], [9.6, -5.8, 1.5], { mat: 'tape' }); k.quad([9.6, -5.8, 1.5], [9.6, -5.8, -1.5], [16, -5.9, -1.5], [16, -5.9, 1.5], { mat: 'tape' }); });
  const half: Outline = [[0.35, 0], [1.1, 0], [1.15, 2.1], [2.25, 2.5], [2.25, 3.2], [1, 3.3], [1.45, 4], [1.55, 5.4], [1.3, 6.3], [0.7, 5.6]], doll: Outline = [...half, ...[...half].reverse().map(([x, y]): [number, number] => [-x, y])]; k.extrude([[-9, -5], [9, -5.4], [9.3, 5], [-8.8, 5.2]], 0.08, { mat: 'paint', tint: '#ffd9e6', at: [-41, -0.3, -84], rot: [-90, 68, 0], holes: [-5.8, 0, 5.8].map((c) => doll.map(([x, y]): [number, number] => [x + c, y - 3.2])) });
}

/** Colouring by numbers, inside the bend with the pens: at a slant from the road, from above for whoever walks the string of flags. */
export function colouring(k: TrackKit): void {
  k.group({ at: [-169.6, -0.34, -83.4], rot: [-90, 5, 0] }, () => { // lying down: x to the right, y away from the castle, z up
    const pen = (P: Outline, r = 0.15, tint = INK): void => { k.add(G.tube(P.map(([x, y]): V3 => [x, y, 0.05]), r, { sides: 4, step: 1 }), paint(tint)); };
    k.box(31, 23, 0.06, { mat: 'paper', at: [0, -11.5, 0] }); k.extrude([[-11.6, 2.4], [-11.4, 6], [-11.1, 9.1], [-8.4, 7.2], [-6.2, 8.8], [-5.5, 4.4], [-6.4, 0.3], [-9.2, 0.8]], 0.04, paint(ORANGE, [0, 0, 0.04]));
    pen(Array.from({ length: 13 }, (_, i): [number, number] => [i & 1 ? -2.6 + (i % 4) * 0.5 : -10.2 - (i % 3) * 0.6, -0.6 - i * 0.55]), 0.34, ORANGE);
    pen([[-10.6, 3], [-11, 5.6], [-10.6, 9.8], [-8.2, 7.9], [-6, 8.1], [-3.8, 7.9], [-1.4, 9.8], [-1, 5.6], [-1.4, 3], [-3.4, 1.3], [-6, 0.8], [-8.6, 1.3], [-10.6, 3]]); pen([[-8.8, 1.1], [-10.6, -3], [-10.9, -7.4], [-9, -9.7], [-6, -10], [-3, -9.7], [-1.1, -7.4], [-1.4, -3], [-3.2, 1.1]]); pen([[-1.6, -9], [2, -9.6], [4.8, -7.8], [4.6, -4.4], [2.6, -4], [2.3, -6], [1, -7.3], [-1.1, -7]]);
    for (const s of [-1, 1]) { k.cyl(0.6, 0.06, paint(INK, [-6 + s * 1.9, 5, 0.04], { rot: [90, 0, 0], sides: 10 })); pen([[-6, 3.4], [-6 + s * 0.8, 2.6], [-6 + s * 1.7, 3]], 0.11); for (const h of [0, 1.1]) pen([[-6 + s * 3.2, 3.6 + h * 0.6], [-6 + s * 6.6, 3 + h * 1.4]], 0.09); pen([[-6 + s * 1.5, -9.8], [-6 + s * 1.5, -7.6]], 0.11); }
    for (const [x, y, t] of [[-3.6, 6.3, '1'], [-6.1, -8.4, '2'], [3.4, -8.2, '3']] as [number, number, string][]) k.sign({ at: [x, y, 0.14], size: [1.9, 1.9], text: t, font: 'hand', fg: BLUE });
    k.sign({ at: [8.6, 4.2, 0.1], size: [13.4, 12.4], text: 'KULLER ME IN\n1 = orinj\n2 = orinj\n3 = orinj too', font: 'hand', fg: INK }); sticker(k, [10.4, -6.6, 0.1], [0, 0, 14], 3.3, 'GUD !');
  });
  crayon(k, [-163.5, -0.3, -69.6], 62, ORANGE, 1.2);
}

// ------------------------------------------------------------------------------------------------------ the plan

/** Pinned to the wall over the shelf, where the rocket flies towards it: the whole lap, drawn before any of it was built. */
export function plan(k: TrackKit): void {
  const S = 0.186, at = (x: number, z: number, d = 0.5): V3 => [(x + 108) * S, -(z - 34) * S, d], pen = (P: V3[], r: number, tint: string): void => { k.add(G.tube(P, r, { sides: 4, step: 2.2 }), paint(tint)); };
  k.group({ at: [-127, 119, -166.4], rot: [0, 0, 2], scale: 0.94 }, () => {
    k.box(70, 68, 0.5, { mat: 'paper', at: [0, -34, 0] }); for (let i = 0; i < 9; i++) k.box(70, 0.16, 0.1, paint('#bcd6ea', [0, -28 + i * 7, 0.25])); k.box(0.2, 68, 0.1, paint('#f0a0a0', [-29, -34, 0.27])); k.extrude([[35, -34], [35, -26], [27, -34]], 0.2, paint('#d9cbb0', [0, 0, 0.6]));
    pen([[-58, -8], [-52, -30], [-60, -60], [-90, -60], [-106, -70], [-100, -110], [-140, -124], [-152, -100], [-148, -60], [-120, -48], [-80, -50], [-58, -8]].map(([x, z]) => at(x, z, 0.2)), 0.6, BLUE);
    pen([[0, -122], [0, -60], [0, 87], [-9, 123], [-30, 132], [-92, 132], [-122, 132], [-150, 144], [-175, 151], [-196, 134], [-198, 100], [-198, 20], [-188, 2], [-201, -20], [-207, -38], [-198, -58], [-198, -84], [-187, -106], [-163, -113], [-135, -101], [-118, -108], [-98, -121], [-75, -116], [-64, -94], [-64, -40], [-64, 16], [-73, 40], [-90, 47], [-108, 39], [-116, 20], [-125, -2], [-134, -24]].map(([x, z]) => at(x, z)), 1, RED);
    for (let i = 0; i < 9; i++) { const u = i / 9; k.group({ at: at(-134 + 24 * u * u, -32 - 118 * u, 0.6) }, () => k.box(0.8, 1.7, 0.2, paint(ORANGE, [0, -0.8, 0], { rot: [0, 0, -u * 24] }))); }
    // houses, book, dragon, robot: one felt pen each
    for (let i = 0; i < 7; i++) { const [x, y] = at(24, -96 + i * 30); k.box(3.4, 3.4, 0.3, paint([BLUE, PINK, ORANGE, TEAL, RED, YELLOW, GREEN][i], [x, y - 1.7, 0.5])); k.extrude([[-2.2, 0], [2.2, 0], [0, 2]], 0.3, paint(INK, [x, y + 1.7, 0.5])); }
    { const [x, y] = at(-198, -18); flat(k, [[-8, -5], [8, -5], [8, 3], [6, 3], [6, 1.4], [4, 1.4], [4, 3], [2, 3], [2, 1.4], [-2, 1.4], [-2, 3], [-4, 3], [-4, 1.4], [-6, 1.4], [-6, 3], [-8, 3]], '#f3a6c4', [x - 6, y + 1, 0.3], 0.2); flat(k, [[-1.4, 0], [0, 4], [1.4, 0]], PURPLE, [x - 11, y + 4, 0.3], 0.2); flat(k, [[-1.4, 0], [0, 4], [1.4, 0]], BLUE, [x - 2, y + 4, 0.3], 0.2); }
    pen([[-50, -44], [-50, 18], [-62, 52], [-92, 62], [-122, 50], [-130, 22], [-138, -6]].map(([x, z]) => at(x, z, 0.4)), 0.7, GREEN); for (let i = 0; i < 6; i++) { const [x, y] = at(-54 - i * 12, 44 + Math.min(i, 5 - i) * 9); flat(k, [[-1.6, 0], [1.6, 0], [0, 3]], GREEN, [x, y - 1.6, 0.4], 0.2, 180); } { const [x, y] = at(-64, -56); disc(k, 3.4, GREEN, x, y, 0.4, 14, 0.5); for (const s of [-1, 1]) { disc(k, 1.3, WHITE, x + s * 1.6, y + 1.2, 0.5, 10, 0.6); disc(k, 0.5, INK, x + s * 1.6, y + 1, 0.6, 8, 0.7); } }
    { const [x, y] = at(6, 156); k.box(6, 6, 0.3, paint(BROWN, [x, y - 3, 0.4])); for (const s of [-1, 1]) disc(k, 0.9, WHITE, x + s * 1.5, y + 0.8, 0.5, 8, 0.6); k.box(3, 0.6, 0.5, paint(WHITE, [x, y - 1.8, 0.5])); } disc(k, 4, '#c9cdd6', ...((): [number, number] => { const [x, y] = at(-92, -98); return [x, y]; })(), 0.3, 16, 0.4);
    k.torus(6.4, 0.5, paint('#c99b66', [-24, 24, 0.3], { rot: [90, 0, 0], seg: 26, sides: 4, scale: [1, 0.2, 1] })); for (const [x, y] of [[-33, 32], [33, 32], [-33, -32]]) k.ball(1.4, { mat: 'plastic', tint: RED, at: [x, y, 1], seg: 9 });
    const say = (text: string, x: number, y: number, w: number, h: number, fg = INK, roll = 0): void => { k.sign({ at: [x, y, 1.6], rot: [0, 0, roll], size: [w, h], text, font: 'hand', fg }); };
    say('THE PLAN', 0, -28.6, 40, 9, INK, 1); say('TOPP SEECRIT', 15, -3, 24, 4.6, RED, 18); say('strat', 13.4, 8, 8, 3, INK); say('TOOBS', -4, -22.4, 11, 4); say('boom !', 3, 22, 10, 3.6, ORANGE, -12); say('DRAGIN', -1, 9.6, 12, 4, '#2f7a45'); say('MUM CANT SEE THIS', 4, 29.6, 44, 5.4, BLUE);
  });
}

// ------------------------------------------------------------------------------------------------------ the film crew

/** Somebody has to press the button twelve times a second. */
function crew(k: TrackKit): void {
  const dark = '#4d4757', C: V3 = [152, 126, 62], to = new Vector3(-40, 10, 20).sub(v1.set(...C)).normalize(), yaw = Math.atan2(to.x, to.z) / RAD, pitch = -Math.asin(to.y) / RAD;
  k.deco(() => {
    for (const a of [20, 140, 260]) strut(k, [C[0] + Math.sin(a * RAD) * 34, -2, C[2] + Math.cos(a * RAD) * 34], [C[0], C[1] - 17, C[2]], 4, 4, { mat: 'paint', tint: dark }); k.cyl(8, 6, paint('#6b6478', [C[0], C[1] - 20, C[2]], { sides: 14 }));
    k.group({ at: C, rot: [pitch, yaw, 0] }, () => {
      k.box(26, 28, 38, paint(dark, [0, -14, -8], { round: 3 })); k.box(26.4, 4, 38.4, paint('#e2604e', [0, 4, -8], { round: 1 })); k.cyl(10.5, 10, paint('#6b6478', [0, 0, 10], { rot: [90, 0, 0], sides: 22 })); k.cyl(12, 5, paint(dark, [0, 0, 19], { rot: [90, 0, 0], sides: 22 })); k.cyl(10, 0.6, { mat: 'plastic', tint: '#6fb7e8', at: [0, 0, 24], rot: [90, 0, 0], sides: 22 }); k.cyl(3.4, 0.4, paint(WHITE, [3.4, 3.6, 24.5], { rot: [90, 0, 0], sides: 12 })); for (const s of [-1, 1]) k.box(0.8, 9, 20, paint(dark, [s * 12, 6, 26], { rot: [0, s * 12, 0] }));
      k.ball(2.8, { mat: 'lamp', tint: '#ff4a3a', at: [-13.4, 8.6, 6], seg: 10 }); k.sign({ at: [-13.3, 8.8, -8], rot: -90, size: [20, 7], text: 'REC', font: 'display', fg: '#ff8a78' }); k.sign({ at: [-13.3, -5, -8], rot: -90, size: [30, 7], text: 'dont look at me', font: 'hand', fg: CREAM });
    });
  });
  // two reels turn, a notch at a time
  k.mover('reels', { solid: false, motion: (_t, p, q) => { p.set(...C); q.setFromAxisAngle(Y, yaw * RAD).multiply(q1.setFromAxisAngle(X, pitch * RAD)); }, build: () => { for (const z of [-20, 3]) k.group({ at: [0, 27, z] }, () => { k.cyl(11, 1, paint(GREY, [-3, 0, 0], { rot: [0, 0, 90], sides: 20 })); k.cyl(9.4, 4, paint('#2f2a36', [2, 0, 0], { rot: [0, 0, 90], sides: 20 })); k.cyl(11, 1, paint(GREY, [3, 0, 0], { rot: [0, 0, 90], sides: 20 })); for (let i = 0; i < 5; i++) k.cyl(2.2, 0.2, paint(dark, [3.2, Math.cos(i * 1.257) * 6.4, Math.sin(i * 1.257) * 6.4], { rot: [0, 0, 90], sides: 10 })); }); } });
  // the microphone always dips into the picture
  const hold: V3 = [70, 74, 124], tip: V3 = [17, 41, 104];
  k.mover('boom', { solid: false, motion: (t, p, q) => { p.set(...hold); q.setFromAxisAngle(Z, 0.02 * Math.sin(t * 0.9)).multiply(q1.setFromAxisAngle(Y, 0.03 * Math.sin(t * 0.53))); }, build: () => { const d: V3 = [tip[0] - hold[0], tip[1] - hold[1], tip[2] - hold[2]]; k.add(G.tube([[0, 0, 0], d], 0.55, { sides: 6, step: 20, straight: true }), paint(dark)); k.group({ at: [d[0], d[1] - 3.4, d[2]], rot: [8, 196, 0] }, () => { k.cyl(0.3, 3.4, paint(dark, [0, 0, 0], { sides: 5 })); k.ball(2.7, { mat: 'fur', tint: '#8f8a99', at: [0, -1.4, 0], seg: 12, scale: [1, 1, 2] }); for (let i = 0; i < 26; i++) { const a = i * 2.4, z = -4.4 + (i / 25) * 8.8, r = 2.6 * Math.sqrt(Math.max(0.1, 1 - (z / 5.4) ** 2)); k.cone(0.55, 1.7, { mat: 'fur', tint: i % 2 ? '#a5a0ad' : '#7d7888', at: [Math.cos(a) * r, -1.4 + Math.sin(a) * r, z], rot: lean(v1.set(Math.cos(a), Math.sin(a) - 0.3, 0.2)), sides: 4 }); } }); } });
  clapper(k);
}
/** Take four thousand and something. */
function clapper(k: TrackKit): void {
  const at: V3 = [32, -0.4, 129], yaw = 214;
  const bars = (y: number): void => { for (let i = 0; i < 6; i++) k.extrude([[-8 + i * 2.7, 0], [-6.7 + i * 2.7, 0], [-5.9 + i * 2.7, 1.82], [-7.2 + i * 2.7, 1.82]], 0.82, paint(WHITE, [0, y + 0.04, 0])); };
  k.group({ at, rot: yaw }, () => { k.box(17, 11, 0.7, paint('#3a3540', [0, 0, 0], { solid: false })); k.deco(() => { k.box(17, 1.9, 0.72, paint('#3a3540', [0, 11, 0])); bars(11); strut(k, [-5, 9, -0.6], [-6, 0, -5], 0.8, 0.4); strut(k, [5, 9, -0.6], [6, 0, -5], 0.8, 0.4); }); k.sign({ at: [0, 5.6, 0.4], size: [16, 10], text: 'KARDBORD KINGDUM\nseen 1    take 4037\nno blinking', font: 'hand', fg: WHITE }); });
  k.mover('clap', { solid: false, motion: (t, p, q) => { const u = ((t / 6) % 1 + 1) % 1, a = u < 0.8 ? 0.42 : u < 0.86 ? 0.42 * (1 - ((u - 0.8) / 0.06) ** 2) : u < 0.93 ? 0 : 0.42 * ease((u - 0.93) / 0.07); const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD); p.set(at[0] + c * 8.5, at[1] + 13, at[2] - s * 8.5); q.setFromAxisAngle(Y, yaw * RAD).multiply(q1.setFromAxisAngle(Z, -a)); }, build: () => k.group({ at: [-8.5, 0, 0] }, () => { k.box(17, 1.9, 0.72, paint('#3a3540', [0, 0, 0])); bars(0); }) });
}

export function desk(k: TrackKit): void {
  theatre(k); k.deco(() => { crocodile(k); dinosaur(k); mug(k); pots(k); litter(k); colouring(k); plan(k); }); crew(k);
}
