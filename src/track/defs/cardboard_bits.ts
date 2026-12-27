// Cardboard Kingdom, the small print: what hangs over the shop doors, stands on the pavement and sits on the roofs, and everything that moves for no reason.
// Nothing in here can be bumped into.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { onRoll } from './cardboard_city.ts';
import { BLUE, BROWN, CREAM, GREEN, GREY, INK, NAVY, ORANGE, paint, PINK, PURPLE, RAD, RED, sticker, strut, takes, WHITE, YELLOW } from './cardboard_set.ts';

export type Outline = [number, number][];
/** Points round a circle; every other one at `r2`, which makes stars and cogs. */
export const ring = (n: number, r: number, from = 0, r2 = r): Outline => Array.from({ length: n }, (_, i): [number, number] => { const a = (from + (i / n) * 360) * RAD, q = i & 1 ? r2 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
/** Flat piece of card standing up, seen from both ends of the street. */
export const flat = (k: TrackKit, o: Outline, tint: string, at: V3 = [0, 0, 0], d = 0.5, roll = 0): void => { k.extrude(o, d, paint(tint, at, { rot: [0, 0, roll] })); };
/** A round one. */
export const disc = (k: TrackKit, r: number, tint: string, x: number, y: number, d = 0.5, sides = 18, z = 0): void => { k.cyl(r, d, paint(tint, [x, y, z - d / 2], { rot: [90, 0, 0], sides })); };
/** Googly eye looking along -z. */
const googly = (k: TrackKit, x: number, y: number, z: number, r: number, look: [number, number] = [0, -0.3]): void => { k.cyl(r, 0.2, paint(WHITE, [x, y, z - 0.2], { rot: [90, 0, 0], sides: 12 })); k.cyl(r * 0.5, 0.1, paint(INK, [x + look[0] * r, y + look[1] * r, z - 0.3], { rot: [90, 0, 0], sides: 8 })); };

/** Small things from the button tin; everything the town is furnished with. */
export function smallParts(k: TrackKit): void {
  k.prop('button', () => { k.cyl(1, 0.34, paint(WHITE, [0, 0, 0], { sides: 14 })); k.torus(0.84, 0.16, paint('#e6e0d8', [0, 0.34, 0], { seg: 14, sides: 4 })); for (const x of [-0.28, 0.28]) for (const z of [-0.28, 0.28]) k.cyl(0.14, 0.05, paint(INK, [x, 0.34, z], { sides: 6 })); });
  k.prop('cap', () => { k.cyl(1, 0.42, paint(WHITE, [0, 0, 0], { r2: 0.84, sides: 15, flat: true })); k.cyl(0.62, 0.04, paint('#d8d2c6', [0, 0.42, 0], { sides: 12 })); });
  k.prop('pigeon', () => { k.extrude([[-1.9, 1.5], [-0.7, 1.15], [-0.1, 0.45], [0.9, 0.5], [1.4, 1.2], [1.5, 2], [1.2, 2.4], [0.8, 2.3], [0.5, 1.8], [-0.4, 1.9]], 0.3, paint('#c9cbd6')); k.extrude([[-1.7, 1.75], [0.4, 0.8], [0.5, 1.6]], 0.55, paint('#9fa3b5')); k.extrude([[1.4, 2.15], [1.95, 1.95], [1.4, 1.85]], 0.2, paint(ORANGE)); k.box(0.16, 0.16, 0.34, paint(INK, [1.12, 2.02, 0])); for (const x of [0, 0.35]) k.box(0.1, 0.6, 0.1, paint(ORANGE, [x, 0, 0])); });
}

// ------------------------------------------------------------------------------------------------------ Main Street

/** What a shop sells hangs over its door, for those who cannot spell either. */
function emblems(k: TrackKit): void {
  const faceSouth = { rot: 180 }, list: [number, number, () => void][] = [
    [1, 12, () => { flat(k, [[-1.8, -1.6], [1.8, -1.6], [1.9, -0.8], [1.2, -0.25], [0.2, 0.1], [-0.1, 1.8], [-1.8, 1.8]], RED, [0, 0, 0], 1.1); k.box(3.9, 0.45, 1.3, paint(CREAM, [0, -2, 0])); k.box(2, 0.45, 1.25, paint(CREAM, [-0.95, 1.45, 0])); for (const [x, y] of [[0.2, 0.9], [0.45, 0.35], [0.95, -0.05]]) k.box(0.75, 0.16, 1.2, paint(WHITE, [x - 0.2, y, 0], { rot: [0, 0, -30] })); k.sign({ at: [-0.3, -0.85, -0.58], ...faceSouth, size: [2.4, 0.9], text: 'Left', font: 'hand', fg: CREAM }); }],
    [1, 29.6, () => { disc(k, 1.95, '#e0a02c', 0, 0, 0.5, 22); disc(k, 1.6, YELLOW, 0, 0, 0.62, 22); k.sign({ at: [0, 0, -0.34], ...faceSouth, size: [2.4, 2.4], icon: 'paw', fg: '#a86a14' }); }],
    [1, 49.4, () => { disc(k, 1.95, WHITE, 0, 0, 0.5, 22); k.box(2.7, 0.9, 0.7, paint(RED, [0, -0.45, 0])); k.box(0.9, 2.7, 0.62, paint(RED, [0, -1.35, 0])); }],
    [1, 69.4, () => { k.cyl(1.05, 3.5, paint(WHITE, [0, -2, 0], { r2: 1.38, sides: 14 })); k.cyl(1.4, 0.5, paint('#bfe0ee', [0, 1.4, 0], { r2: 1.44, sides: 14 })); k.add(G.tube([[0, 0.6, 0], [0.35, 2.4, 0], [1.3, 2.9, 0]], 0.2, { sides: 6, step: 0.7 }), { mat: 'stripes' }); for (const s of [-1, 1]) k.box(0.22, 0.4, 0.1, paint(INK, [s * 0.45, 0, -1.3])); k.box(0.7, 0.16, 0.1, paint(PINK, [0, -0.5, -1.24])); }],
    [1, 91, () => { k.box(3.8, 3, 0.25, paint(BLUE, [0, -1.5, 0.25])); for (const s of [-1, 1]) { k.box(1.75, 2.7, 0.35, paint(CREAM, [s * 0.9, -1.35, -0.05], { rot: [0, s * 12, 0] })); for (let i = 0; i < 4; i++) k.box(1.2, 0.12, 0.05, paint('#8d8378', [s * 0.9, 0.8 - i * 0.55, -0.27], { rot: [0, s * 12, 0] })); } }],
    [1, -11, () => { flat(k, ring(10, 2.1, 90, 1.05), YELLOW, [0, 0, 0], 0.5); disc(k, 0.95, '#e0a02c', 0, 0, 0.7); k.sign({ at: [0, 0, -0.38], ...faceSouth, size: [1.4, 1.4], icon: 'cat', fg: NAVY }); }],
    [1, -34.6, () => { flat(k, [[-1.9, 0.1], [-1.1, 0.95], [0.2, 1.15], [1.05, 0.4], [1.95, 1.2], [1.65, 0], [1.95, -1.2], [1.05, -0.4], [0.2, -1.15], [-1.1, -0.95]], ORANGE, [0, 0, 0], 0.6); googly(k, -0.95, 0.35, -0.3, 0.42, [-0.3, 0]); for (const x of [-0.2, 0.4]) k.box(0.2, 1.1, 0.7, paint('#ffd7a0', [x, -0.55, 0])); }],
    [1, -57, () => { k.box(2.3, 2.6, 1.3, paint(WHITE, [0, -1, 0])); k.box(1.1, 1.3, 1.36, paint(BROWN, [0.62, 0.32, 0])); k.box(2.6, 1.15, 1.8, paint(PINK, [0, -1.7, 0])); for (const s of [-1, 1]) { k.box(0.32, 0.4, 0.1, paint(INK, [s * 0.6, -1.4, -0.95])); k.box(1.1, 0.6, 0.4, paint(s > 0 ? BROWN : WHITE, [s * 1.5, 0.75, 0], { rot: [0, 0, -s * 18] })); k.cone(0.28, 0.9, paint(CREAM, [s * 0.85, 1.55, 0], { sides: 6, rot: [0, 0, -s * 20] })); googly(k, s * 0.55, 0.55, -0.68, 0.36, [s * 0.3, -0.2]); } }],
    [1, -78.6, () => { k.box(0.34, 2.4, 0.34, { mat: 'stick', at: [0, -3.2, 0] }); disc(k, 1.85, PINK, 0, 0.2, 0.55, 22); for (const z of [-0.32, 0.32]) k.add(G.tube(Array.from({ length: 15 }, (_, i): V3 => { const a = i * 0.9, r = 0.2 + i * 0.105; return [Math.cos(a) * r, 0.2 + Math.sin(a) * r, z]; }), 0.17, { sides: 4, step: 0.6 }), paint(WHITE)); }],
    [1, -99.6, () => { k.lathe([[0, -2.1], [0.25, -1.7], [1.75, 0.2], [1.85, 0.7], [0.5, 1.1], [0.26, 1.3], [0.26, 2], [0, 2.1]], paint(RED, [0, 0, 0], { sides: 14 })); k.torus(1.75, 0.22, paint(YELLOW, [0, 0.45, 0], { seg: 14, sides: 5 })); k.torus(1.1, 0.16, paint(BLUE, [0, -0.6, 0], { seg: 12, sides: 5 })); }],
    [-1, 9, () => { flat(k, [[-1.85, 1.2], [1.85, 1.2], [0.2, -2.1], [-0.2, -2.1]], '#ffd25c', [0, 0, 0], 0.45); k.add(G.tube([[-2, 1.4, 0], [0, 1.75, 0], [2, 1.4, 0]], 0.42, { sides: 6, step: 0.9 }), paint('#c98d52')); for (const [x, y] of [[-0.7, 0.7], [0.75, 0.55], [0, -0.25], [0.1, -1.2]]) disc(k, y < -1 ? 0.24 : 0.42, RED, x, y, 0.62, 10); }],
    [-1, -14, () => { k.lathe([[0.7, -1.7], [1.5, -1.1], [1.95, 0.3], [1.75, 0.35], [0, 0.3]], paint(BLUE, [0, 0, 0], { sides: 14 })); for (let i = 0; i < 7; i++) k.ball(0.42, paint('#f0a63c', [Math.cos(i * 2.4) * (0.3 + i * 0.15), 0.45, Math.sin(i * 2.4) * (0.3 + i * 0.15)], { seg: 5, squash: 0.5 })); strut(k, [0.5, 0.2, 0], [1.7, 2.3, 0], 0.3, 0.2, { mat: 'tin' }); }],
  ];
  for (const [s, z, fn] of list) {
    strut(k, [s * 13.5, 13.3, z], [s * 9.9, 13.5, z], 0.7, 0.3); for (const x of [12.6, 10.8]) k.cyl(0.05, 1.6, paint(CREAM, [s * x, 11.8, z], { sides: 4 })); k.group({ at: [s * 11.7, 10.1, z] }, fn);
  }
}

/** Paper notices beside the doors. */
function notices(k: TrackKit): void {
  const N: [number, number, string, string, string][] = [[1, 18.2, 'BY 1\nGET 1', CREAM, RED], [1, 38.2, 'no munny\nonly\nbuttens', '#ffe27a', INK], [1, 58.2, 'docter\nPAWS\nis owt', WHITE, RED], [1, 79.4, 'warm 2p\ncold 2p\nspilt FREE', '#bfe4f0', INK], [1, 100.2, 'shhhh', CREAM, INK], [1, -1.8, 'WONTED\nred dot', '#ffe27a', INK], [1, -24.6, 'todays\nfish:\nFISH', WHITE, BLUE], [1, -47.6, 'HELP\nWONTED\n(ennythin)', CREAM, INK], [1, -69.8, 'no tooths\nno problum', '#ffc7d6', INK], [1, -90.8, 'all BOXES\nsold owt', '#ffe27a', RED], [-1, -7.4, 'free FLEA\nin evry box', CREAM, RED], [-1, 13.2, 'we deliver\nMICE', '#ffe27a', INK]];
  for (const [s, z, text, bg, fg] of N) k.sign({ at: [s * 13.42, 2.45, z], rot: [0, s * -90, ((z * 7) % 9) - 4], size: [2.7, 2.5], text, font: 'hand', fg, bg, border: '#cdbb98' });
  // big ones, on walls that look down on a lower roof
  k.sign({ at: [20.6, 16.8, -60.14], rot: 180, size: [12, 5.4], text: 'WONTED: red dot\nrewurd 1 fish', font: 'hand', fg: INK, bg: '#ffe27a', border: INK });
  k.sign({ at: [21, 7.2, -102.14], rot: 180, size: [13, 6.4], text: 'TOYS\nalso: TOY boxes', font: 'hand', fg: WHITE, bg: RED, border: CREAM });
}

/** Thimbles and caps with something growing in them. */
export function flowers(k: TrackKit, at: V3, n: number, r: number, s = 1, tub: string | null = RED): void {
  k.group({ at, scale: s }, () => {
    if (tub) { k.cyl(r * 0.9, 1.1, paint(tub, [0, 0, 0], { r2: r * 1.12, sides: 12, flat: true })); k.cyl(r * 1.02, 0.06, paint('#6b4630', [0, 1.08, 0], { sides: 12 })); }
    for (let i = 0; i < n; i++) { const a = i * 2.4 + at[2], q = r * 0.78 * Math.sqrt((i + 0.4) / n), h = 1.5 + ((i * 5) % 4) * 0.35, x = Math.cos(a) * q, z = Math.sin(a) * q, y = tub ? 1 : 0; k.box(0.12, h, 0.12, paint('#3f8a4c', [x, y, z])); k.extrude([[0, 0], [0.7, 0.35], [1.1, 0.1], [0.6, -0.15]], 0.05, paint('#58a552', [x, y + h * 0.35, z], { rot: i * 77 })); k.group({ at: [x, y + h, z], rot: [18 + (i % 3) * 16, i * 107, 0] }, () => { k.extrude(ring(10, 0.74, i * 13, 0.34), 0.12, paint([RED, YELLOW, PINK, WHITE, PURPLE, ORANGE][(i * 5 + Math.abs(Math.round(at[0]))) % 6], [0, 0.06, 0], { rot: [-90, 0, 0] })); k.ball(0.24, paint(i % 2 ? YELLOW : ORANGE, [0, 0.12, 0], { seg: 5, squash: 0.7 })); }); }
  });
}

/** Along the house fronts, where nobody runs into it. */
/** `back` = the traffic light looks the other way. */
export function pavement(k: TrackKit, back = false): void {
  // pillar box: a film tin
  k.group({ at: [12.5, 0.15, 28.4] }, () => { k.cyl(1.05, 0.5, paint(INK, [0, 0, 0], { sides: 14 })); k.cyl(0.95, 2.9, paint(RED, [0, 0.4, 0], { sides: 14 })); k.cyl(1.1, 0.3, paint(RED, [0, 3.2, 0], { sides: 14 })); k.ball(0.95, paint(RED, [0, 3.45, 0], { seg: 12, part: 0.5, squash: 0.45 })); for (const a of [180, -90]) { k.group({ rot: a }, () => { k.box(1.1, 0.22, 0.1, paint(INK, [0, 2.55, 0.92])); }); } k.sign({ at: [-0.98, 1.6, 0], rot: -90, size: [1.6, 1], text: 'POST', font: 'hand', fg: CREAM }); });
  // sweet machine: one glass ball, a hundred beads
  k.group({ at: [12.4, 0.15, -64.4], scale: 1.15 }, () => { k.cyl(1, 1.4, paint(RED, [0, 0, 0], { r2: 0.75, sides: 12, flat: true })); k.ball(1.25, { mat: 'plastic', tint: '#e8f4f8', at: [0, 2.4, 0], seg: 12 }); for (let i = 0; i < 22; i++) { const y = 1 - ((i + 0.5) / 22) * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; k.ball(0.33, paint([RED, YELLOW, BLUE, GREEN, PINK, ORANGE][i % 6], [Math.cos(a) * r * 1.05, 2.4 - y * 0.98, Math.sin(a) * r * 1.05], { seg: 5 })); } k.cone(0.9, 0.8, paint(RED, [0, 3.5, 0], { sides: 12 })); k.box(0.5, 0.5, 0.2, paint(INK, [-0.86, 0.4, 0], { rot: 90 })); });
  // traffic light with three buttons. All of them are on, to be safe
  k.group({ at: [12.4, 0.15, 24.2], rot: back ? 180 : 0 }, () => { k.add(G.tube([[0, 0, 0], [0, 5.2, 0]], 0.26, { sides: 6, step: 5 }), { mat: 'stripes' }); k.box(1.9, 4.9, 0.9, paint('#3f3a36', [-0.1, 5, 0], { round: 0.25 })); for (const [i, c] of [[0, '#4fe07a'], [1, '#ffc63a'], [2, '#ff5a48']] as [number, string][]) { k.cyl(0.62, 0.2, { mat: 'lamp', tint: c, at: [-0.1, 5.95 + i * 1.5, -0.62], rot: [90, 0, 0], sides: 12 }); k.cyl(0.8, 0.5, paint('#55504a', [-0.1, 5.95 + i * 1.5, -0.95], { rot: [90, 0, 0], sides: 12, open: true })); } k.sign({ at: [-1, 4.3, -0.36], rot: 180, size: [2.7, 1.1], text: 'all of them', font: 'hand', fg: INK, bg: '#ffe27a', border: INK }); });
  // bicycles: two buttons and a paper clip. The rack is a paper clip as well
  k.add(G.tube([[12.6, 0.2, -16.8], [12.6, 1.9, -16.8], [12.6, 2.2, -16.4], [12.6, 2.2, -13.4], [12.6, 1.9, -13], [12.6, 0.5, -13], [12.6, 0.3, -13.4], [12.6, 0.3, -15.9], [12.6, 0.5, -16.2], [12.6, 1.4, -16.2], [12.6, 1.6, -15.9], [12.6, 1.6, -14]], 0.1, { sides: 5, step: 0.7 }), { mat: 'tin' });
  for (const [x, z, c] of [[12, -15.6, RED], [11.7, -13.9, BLUE]] as [number, number, string][]) k.group({ at: [x, 0.95, z], rot: [0, 6, 0], scale: 0.9 }, () => { for (const s of [-1, 1]) k.place('button', { at: [0.1, 0, s * 1.15], rot: [0, 0, 90], scale: [0.86, 0.6, 0.86], tint: YELLOW }); k.add(G.tube([[0, 0, 1.15], [0, 1.5, 0.75], [0, 1.2, -0.5], [0, 0, 1.15]], 0.09, { sides: 4, straight: true, step: 2 }), paint(c)); k.add(G.tube([[0, 0, -1.15], [0, 1.3, -0.5], [0, 0, 0], [0, 0, -1.15]], 0.09, { sides: 4, straight: true, step: 2 }), paint(c)); k.box(1.2, 0.12, 0.12, paint(INK, [0, 1.7, 0.75])); k.box(0.36, 0.16, 0.7, paint(INK, [0, 1.4, -0.55])); });
  // tables outside: cotton reels under cocktail umbrellas
  for (const [x, z, c] of [[-12.2, 14.9, RED], [-12.2, 19.2, YELLOW], [12.3, 72.6, BLUE]] as [number, number, string][]) k.group({ at: [x, 0.15, z] }, () => { k.cyl(0.6, 1.5, paint(c, [0, 0, 0], { sides: 9 })); for (const y of [0, 1.4]) k.cyl(0.95, 0.22, { mat: 'stick', at: [0, y, 0], sides: 12 }); parasol(k, [0, 0, 0], 2, 4.2, c); for (const s of [-1, 1]) { k.cyl(0.42, 0.9, { mat: 'cardPlain', at: [0.2, 0, s * 1.55], sides: 8 }); k.place('cap', { at: [0.2, 0.9, s * 1.55], scale: 0.56, tint: c }); } k.cyl(0.24, 0.42, paint(WHITE, [0.35, 1.62, 0.2], { sides: 8 })); });
  flowers(k, [12.6, 0.15, 65.8], 6, 0.8, 1, BLUE); flowers(k, [12.5, 0.15, -38.9 - 1.6], 6, 0.8, 1, RED); flowers(k, [12.6, 0.15, -82], 7, 0.8, 1, GREEN); flowers(k, [-12.6, 0.15, 5.9], 6, 0.8, 1, YELLOW); flowers(k, [-12.6, 0.15, -15.8], 5, 0.75, 1, RED); flowers(k, [12.6, 0.15, 6.1], 5, 0.75, 1, ORANGE);
  k.group({ at: [12.5, 0.15, -26] }, () => { k.cyl(0.75, 1.9, paint(GREEN, [0, 0, 0], { r2: 1, sides: 12 })); for (const [x, y, z, r] of [[0, 2, 0, 0.6], [0.4, 2.3, 0.4, 0.4], [-0.45, 2.1, 0.2, 0.42], [-1.2, 0.35, 0.8, 0.4]]) k.ball(r, { mat: 'paper', at: [x, y, z], seg: 6 }); k.sign({ at: [-0.92, 1, 0], rot: -90, size: [1.6, 0.8], text: 'LITTUR', font: 'hand', fg: CREAM }); });
}

// ------------------------------------------------------------------------------------------------------ roofs

const CHIMNEYS: [number, number, number, number][] = [[24.6, 17.6, 21, 1], [24.4, 15.6, -33.4, 1.05], [25.4, 22, -9.6, 1], [-25.6, 18, 19.4, 1], [-126, 13.6, 81, 0.9], [-42.6, 14.6, 67.2, 0.95], [-147, 18, 77, 0.9]];
function roofscape(k: TrackKit): void {
  for (const [x, y, z, s] of CHIMNEYS) { k.cyl(1.25 * s, 3.8 * s, { mat: 'cardPlain', at: [x, y - 0.2, z], sides: 10 }); k.cyl(1.45 * s, 0.7 * s, paint(RED, [x, y + 3.2 * s, z], { sides: 10 })); }
  // water tower: a pot that had strawberry in it
  k.group({ at: [18.6, 17.6, 10.6] }, () => { for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) { strut(k, [x * 1.15, 0, z * 1.15], [x * 0.9, 4.6, z * 0.9], 0.45, 0.45); k.ball(0.42, paint(RED, [x * 0.9, 4.6, z * 0.9], { seg: 6 })); } k.cyl(3.1, 5, paint(WHITE, [0, 4.4, 0], { r2: 2.6, sides: 16 })); k.cyl(3.2, 1.9, paint(PINK, [0, 5.4, 0], { r2: 2.95, sides: 16 })); k.cone(3, 1.9, { mat: 'foil', at: [0, 9.4, 0], sides: 10 }); k.sign({ at: [-2.6, 6.5, -1.9], rot: -126, size: [4.4, 1.7], text: 'YOGGURT', font: 'hand', fg: RED }); });
  // the hospital has a helicopter: a clothes peg
  k.group({ at: [18.4, 22.6, 51], rot: 164 }, () => { for (const s of [-1, 1]) { k.box(0.9, 1.5, 7, { mat: 'stick', at: [s * 0.55, 0.9, 0], rot: [0, s * 2.4, 0] }); k.box(0.3, 0.3, 5, { mat: 'stick', at: [s * 1.5, 0, 1] }); for (const z of [-0.6, 2.4]) k.box(0.2, 1, 0.2, { mat: 'stick', at: [s * 1.2, 0.2, z] }); } k.torus(0.7, 0.16, { mat: 'tin', at: [0, 1.7, 0.4], rot: [0, 0, 90], seg: 10, sides: 5 }); k.ball(1.25, { mat: 'plastic', tint: '#bfe4f0', at: [0, 1.7, 3.3], seg: 10 }); k.cyl(0.14, 1.4, { mat: 'tin', at: [0, 2.3, 1], sides: 5 }); k.box(0.2, 1.8, 0.9, paint(RED, [0, 1.6, -3.4])); for (const s of [-1, 1]) { k.box(0.1, 0.35, 1.2, paint(RED, [s * 1.12, 1.55, 1.4])); k.box(0.1, 1.1, 0.4, paint(RED, [s * 1.12, 1.18, 1.4])); } });
  // the bank keeps its savings where everybody can see them; the library is full
  for (const [x, z, c, h, a] of [[16.8, 31.4, ORANGE, 17, 9], [19, 40, GREEN, 14, -11]] as [number, number, string, number, number][]) k.group({ at: [x, 20, z], rot: [a * 0.7, 20, a] }, () => { k.cyl(0.95, h, paint(c, [0, 0, 0], { sides: 6, flat: true })); k.cone(0.95, 2.2, paint('#f3d3a2', [0, h, 0], { sides: 6 })); k.cone(0.36, 0.84, paint(c, [0, h + 1.38, 0], { sides: 6 })); });
  for (let i = 0; i < 9; i++) k.cyl(1.9, 0.45, paint(i % 2 ? YELLOW : '#e8b23c', [20 + ((i * 5) % 7) * 0.7 - 2, 24.8 + i * 0.42, 35 + ((i * 3) % 5) * 0.8], { sides: 14, rot: [((i * 7) % 5) * 5 - 10, 0, ((i * 3) % 5) * 5 - 10] }));
  for (const [x, z, w, h, c, a] of [[16.4, 93.4, 1.4, 9, RED, 6], [17.4, 97, 1.8, 8, BLUE, -5], [16.6, 101, 1.3, 10, GREEN, 3], [20, 95.4, 2, 9.5, ORANGE, 8]] as [number, number, number, number, string, number][]) k.group({ at: [x, 19.6, z], rot: [a, 0, a * 0.8] }, () => { k.box(5.4, h, w, paint(c)); k.box(5, h - 0.4, w - 0.4, paint(CREAM, [-0.4, 0.5, 0])); });
  // giant flakes, and the spoon somebody left in
  for (let i = 0; i < 12; i++) k.ball(1.9 + (i % 3) * 0.4, paint(i % 3 ? '#f0a63c' : '#e08a2c', [-21 + (((i * 7) % 11) - 5) * 1.05, 23 + (i % 4) * 0.55, -5 + (((i * 5) % 9) - 4) * 1.9], { seg: 6, squash: 0.45, rot: [i * 23, i * 50, i * 17] })); k.group({ at: [-18.6, 21, -11], rot: [-26, 20, -14] }, () => { k.box(0.9, 15, 0.35, { mat: 'tin' }); k.ball(1.9, { mat: 'tin', at: [0, 16, 0], seg: 10, squash: 1.35, scale: [1, 1, 0.3] }); });
  // sweets grow on the roof of the sweet shop
  for (const [x, z, r, c, d] of [[24, -68.4, 2.6, RED, 10], [25.4, -74.4, 3.2, PURPLE, 12.4], [21.4, -78.6, 2.2, ORANGE, 8.4]] as [number, number, number, string, number][]) { k.box(0.6, d, 0.6, { mat: 'stick', at: [x, 12.4, z] }); disc(k, r, c, x, 12.4 + d + r * 0.7, 0.9, 20, z); disc(k, r * 0.68, WHITE, x, 12.4 + d + r * 0.7, 1.05, 18, z); disc(k, r * 0.38, c, x, 12.4 + d + r * 0.7, 1.2, 14, z); }
  k.group({ at: [23.4, 16.4, -68], rot: [0, 30, 24] }, () => { k.ball(2, { mat: 'stripes', at: [0, 0, 0], seg: 12 }); for (const s of [-1, 1]) k.cone(1.6, 2.4, paint(PINK, [s * 3.6, 0, 0], { rot: [0, 0, s * 90], sides: 7 })); });
  // the school bell, the police lamp, aerials out of paper clips
  k.group({ at: [-34.4, 14.6, 60.6], rot: 82 }, () => { for (const s of [-1, 1]) strut(k, [s * 1.8, 0, 0], [s * 1.8, 5, 0], 0.5, 0.4); k.box(4.8, 0.5, 0.6, { mat: 'stick', at: [0, 4.8, 0] }); k.lathe([[0, 4.2], [0.7, 4], [1, 2.6], [1.5, 1.7], [1.35, 1.7], [0, 2]], paint(YELLOW, [0, 0, 0], { sides: 12 })); k.ball(0.36, paint(INK, [0.3, 1.6, 0], { seg: 6 })); });
  k.cyl(1.3, 0.6, paint(INK, [15.2, 22, -11], { sides: 12 })); k.cyl(1, 1.5, { mat: 'lamp', tint: '#5aa8ff', at: [15.2, 22.6, -11], r2: 0.8, sides: 12 });
  for (const [x, y, z, r] of [[17, 22, 1.6, 20], [-24, 18, 11, 60], [17, 15.6, -20.4, -15], [-78, 18, 82, 10]] as [number, number, number, number][]) k.group({ at: [x, y, z], rot: r }, () => { k.cyl(0.1, 5.4, { mat: 'tin', sides: 5 }); k.add(G.tube([[-2.2, 5.6, 0], [2.2, 5.6, 0], [2.5, 5, 0], [2.2, 4.4, 0], [-1.6, 4.4, 0], [-1.9, 4.8, 0], [-1.6, 5.1, 0], [1.4, 5.1, 0]], 0.11, { sides: 4, step: 1 }), { mat: 'tin' }); });
  // a pool on a lid
  k.cyl(4.6, 0.7, paint(CREAM, [-119, 13.4, 78.6], { sides: 22 })); k.cyl(4, 0.75, { mat: 'river', at: [-119, 13.4, 78.6], sides: 20 }); k.torus(1.2, 0.42, { mat: 'stripes', at: [-118, 14.3, 79.6], seg: 14, sides: 6 });
  // pigeons know where there is something to eat
  for (const [x, y, z, r, s] of [[13.9, 17.6, 14, 80, 0.95], [13.9, 17.6, 11.6, 100, 0.85], [14.2, 19.8, 60, 70, 1], [-13.9, 18, 9.6, -80, 0.9], [-13.6, 18, 12.2, -110, 1], [13.9, 15.6, -24.6, 95, 1], [13.8, 15.6, -27.2, 60, 0.9], [-13.6, 8.6, 83.4, 150, 1], [-15.4, 8.6, 85.6, 130, 0.85], [-30.2, 14.6, 57, -30, 1], [-60, 21, 67, 20, 1], [-128, 13.6, 71, 15, 1], [-114.4, 13.6, 71.4, -20, 0.9], [4.4, 14.05, 1.5, 0, 0.9], [-6.2, 14.05, 1.5, 180, 0.9]] as [number, number, number, number, number][]) k.place('pigeon', { at: [x, y, z], rot: r, scale: s });
}

// ------------------------------------------------------------------------------------------------------ things that move for no reason

const N = 12;
/** The middle of the roundabout: as close to the first bend as the clockwork mice going round it allow. */
const ISLE = [-18.9, 111.2];
/** One second of town, over and over, in twelve pictures: windmills, smoke, ducks, washing, fleas. All of it is one or two draw calls. */
function busy(k: TrackKit): void {
  const swallow: Outline = [[0, 1.4], [0.35, 0.3], [2.6, 0.7], [0.5, -0.5], [0.8, -1.7], [0, -1], [-0.8, -1.7], [-0.5, -0.5], [-2.6, 0.7], [-0.35, 0.3]];
  const M: [number, number, number, number, number, string, string][] = [[14.4, 22.6, 23.4, 2.4, 0, RED, YELLOW], [14.4, 20.4, -19, 2.4, 0, PINK, WHITE], [-14.6, 22.8, 21.8, 2.3, 0, BLUE, YELLOW], [14.6, 21, -101, 2.6, 0, GREEN, WHITE], [ISLE[0], 7.4, ISLE[1], 2.3, 24, RED, WHITE], [-46.4, 10.4, 60, 2.3, 40, PINK, YELLOW], [-226, 8, 70, 3, 150, RED, YELLOW], [-93.6, 29.6, 74, 2.6, 160, BLUE, WHITE], [-214, 13, -66, 3, 60, ORANGE, YELLOW]];
  k.deco(() => { for (const [x, y, z, , yaw] of M) { const d = Math.sin(yaw * RAD), c = Math.cos(yaw * RAD); k.cyl(0.18, y < 14 ? y + 0.6 : 6.4, { mat: 'stick', at: [x + d * 0.5, y < 14 ? -0.4 : y - 6.2, z + c * 0.5], sides: 5 }); k.ball(0.3, paint(YELLOW, [x - d * 0.35, y, z - c * 0.35], { seg: 6 })); } });
  // the washing hangs over the hospital: gowns, mostly
  k.deco(() => { strut(k, [15.4, 19, 48.2], [15.4, 27, 48.2], 0.5, 0.4); k.add(G.tube([[15.4, 26.6, 48.2], [15.4, 25.6, 57], [15.2, 26.6, 67]], 0.07, { sides: 4, step: 5 }), paint(CREAM)); });
  takes(k, 'busy', N, (t) => ((Math.floor(t * 12) % N) + N) % N, (i) => {
    const u = i / N, a = u * Math.PI * 2;
    for (const [x, y, z, r, yaw, c1, c2] of M) k.group({ at: [x, y, z], rot: [0, yaw, i * 15] }, () => { for (let j = 0; j < 4; j++) k.extrude([[0, 0], [r, 0], [r * 0.74, r * 0.62], [r * 0.14, r * 0.3]], 0.14, paint(j & 1 ? c1 : c2, [0, 0, 0], { rot: [0, 0, j * 90] })); });
    for (const [x, y, z, s] of CHIMNEYS) for (let j = 0; j < 5; j++) { const v = (j + u) / 5, r = s * (0.7 + 1.7 * v) * Math.min(1, (1 - v) / 0.16); k.ball(r, { mat: 'cotton', at: [x + 2.6 * v * v + 0.4 * Math.sin(j * 2.1), y + 4.6 * s + 9 * v * s, z + 0.5 * Math.cos(j * 1.7)], seg: 6 }); }
    k.box(8.4, 0.16, 0.8, paint(ORANGE, [18.7, 26.2, 50], { rot: i * 15 })); // the peg is always about to take off
    // jack in the box, on the roof of the toy shop
    { const h = 6 + 2.2 * Math.sin(a), w = 0.7 * Math.sin(a + 1); k.add(G.tube(Array.from({ length: 19 }, (_, j): V3 => { const b = j * 1.05, q = j / 18; return [22.4 + Math.cos(b) * 1.3 + w * q, 15 + h * q, -90 + Math.sin(b) * 1.3]; }), 0.2, { sides: 4, step: 1.1 }), paint(GREY)); k.group({ at: [22.4 + w, 16.8 + h, -90], rot: [0, 0, -w * 9] }, () => { k.ball(2.5, paint(CREAM, [0, 0, 0], { seg: 10 })); for (const s of [-1, 1]) { k.extrude([[-1, 0], [1, 0], [0, 2]], 0.6, paint(CREAM, [s * 1.6, 1.6, 0], { rot: [0, 0, -s * 24] })); googly(k, s * 0.95, 0.5, -2.2, 0.72, [0, Math.sin(a) * 0.4]); k.cyl(0.5, 0.1, paint(PINK, [s * 1.6, -0.5, -1.95], { rot: [90, 0, 0], sides: 8 })); } k.ball(0.45, paint(RED, [0, -0.2, -2.5], { seg: 6 })); k.box(1.4, 0.24, 0.2, paint(INK, [0, -1.1, -2.35])); k.cone(1.3, 3, paint(BLUE, [0, 2.1, 0], { sides: 8 })); k.cyl(2.2, 0.5, paint(RED, [0, -2.6, 0], { r2: 1.4, sides: 10, flat: true })); }); }
    // fleas, on what they are named after
    for (let j = 0; j < 3; j++) { const v = (u + j / 3) % 1, y = 25.6 + 6.4 * 4 * v * (1 - v) * (1 - j * 0.16), x = -21 + (j - 1) * 3.2, z = -13 + j * 4; k.ball(0.95, paint(BROWN, [x, y, z], { seg: 7, squash: 0.85 })); for (const s of [-1, 1]) { k.ball(0.4, paint(WHITE, [x + s * 0.4, y + 0.5, z - 0.7], { seg: 5 })); k.box(0.16, 0.16, 0.1, paint(INK, [x + s * 0.4, y + 0.42, z - 1.08])); k.box(0.14, 1.3, 0.14, paint(BROWN, [x + s * 0.8, y - 1.4, z], { rot: [0, 0, s * 26] })); } }
    // ducks
    for (const [j, [x, z, s, r]] of ([[-134, -87, 1.35, 60], [-139.4, -90, 0.8, 50], [-142.8, -92.6, 0.7, 66], [-127, -117, 1.2, 100], [-132, -118.4, 0.75, 84], [-214, 54, 1.2, -80], [-219.6, 53, 0.75, -96]] as [number, number, number, number][]).entries()) k.group({ at: [x + 0.4 * Math.sin(a + j), 0.55 * s + 0.35 * Math.sin(a + j * 1.3), z], rot: [4 * Math.sin(a + j), r, 6 * Math.cos(a + j)], scale: s }, () => { k.ball(1.9, paint(YELLOW, [0, 0.6, 0], { seg: 8, squash: 0.72 })); k.extrude([[0, 0.8], [-2.6, 2.4], [-1.4, 0]], 0.8, paint(YELLOW, [0, 0, -0.6], { rot: -90 })); k.ball(1.15, paint(YELLOW, [0, 2.6, 1.1], { seg: 7 })); k.cone(0.5, 1.1, paint(ORANGE, [0, 2.45, 2], { rot: [90, 0, 0], sides: 5 })); for (const q of [-1, 1]) k.ball(0.2, paint(INK, [q * 0.6, 2.95, 1.95], { seg: 4 })); });
    // clockwork mice, round and round the flower bed
    for (let j = 0; j < 3; j++) { const b = -a / 3 - (j * Math.PI * 2) / 3; k.group({ at: [ISLE[0] + Math.cos(b) * 6.2, -0.36, ISLE[1] + Math.sin(b) * 6.2], rot: -b / RAD + 180, scale: 0.8 }, () => { k.ball(1.1, paint(j === 1 ? WHITE : '#9a93a6', [0, 0.5, 0], { seg: 7, squash: 0.9 })); k.cone(0.75, 1.5, paint(j === 1 ? WHITE : '#9a93a6', [0, 0.55, 0.5], { rot: [90, 0, 0], sides: 7 })); k.ball(0.22, paint(PINK, [0, 0.55, 2], { seg: 4 })); for (const s of [-1, 1]) k.cyl(0.5, 0.12, paint(PINK, [s * 0.6, 1.4, 0.4], { rot: [90, 0, 0], sides: 7 })); k.box(0.12, 0.7, 0.12, paint(YELLOW, [0, 1.3, -0.3])); k.box(1.1, 0.5, 0.1, paint(YELLOW, [0, 1.9, -0.3], { rot: i * 30 })); k.box(0.12, 0.12, 2, paint(PINK, [0.2 * Math.sin(a * 2), 0.4, -1.9])); }); }
    // swallows on a ring of wire
    for (let j = 0; j < 4; j++) { const b = -(u + j) * (Math.PI / 2), x = -36 + Math.cos(b) * 8, z = 74 + Math.sin(b) * 8; k.extrude(swallow, 0.12, paint(j & 1 ? NAVY : '#e2604e', [x, 40 + 0.5 * Math.sin(a + j * 2), z], { rot: [90, -b / RAD + 180, 0], scale: 1.1 })); k.box(0.07, 8, 0.07, paint(CREAM, [x, 40, z])); }
    for (let j = 0; j < 6; j++) { const z = 50 + j * 2.9, w = 0.5 * Math.sin(a + j * 1.1), y = 26.2 - 0.7 * Math.sin(((z - 48) / 19) * Math.PI); k.quad([15.2, y, z - 1.1], [15.2 + w, y - 3.6 - (j % 3) * 0.5, z - 1.3], [15.2 + w * 0.8, y - 3.6 - (j % 3) * 0.5, z + 1.3], [15.2, y, z + 1.1], { mat: 'sheet', tint: [WHITE, '#bfe4f0', WHITE, '#ffc7d6', WHITE, '#d7f0c4'][j] }); if (j === 2) for (const [p, q] of [[0.3, 1.2], [1.2, 0.3]]) k.box(0.12, p, q, paint(RED, [15 + w * 0.5, y - 2.1 - p / 2, z])); }
  });
  k.deco(() => { k.torus(8, 0.16, { mat: 'tin', at: [-36, 48, 74], seg: 20, sides: 4 }); k.cyl(0.06, 18.6, paint('#fff6e6', [-36, 48, 74], { sides: 4 })); for (const r of [0, 90]) k.box(16, 0.2, 0.2, { mat: 'tin', at: [-36, 47.9, 74], rot: r }); });
}

/** A cocktail umbrella, open. */
const parasol = (k: TrackKit, at: V3, r: number, h: number, c: string): void => { k.group({ at }, () => { k.cyl(0.08, h, { mat: 'stick', sides: 4 }); for (let i = 0; i < 8; i++) k.cyl(r, r * 0.5, { mat: 'paint', tint: i & 1 ? CREAM : c, r2: 0, arc: 45, sides: 2, open: true, flat: true, at: [0, h - r * 0.36, 0], rot: i * 45 }); }); };

/** On top of the second roll, beside the road that should not be there. Somebody got here first, and brought a towel. */
export function aloft(k: TrackKit, b: Road): void {
  const P = (f: Frame, d: number, y: number): V3 => { const [x, h, z] = onRoll(f); return [x + f.right.x * d, h + y, z + f.right.z * d]; }, yaw = (f: Frame): number => Math.atan2(f.tan.x, f.tan.z) / RAD, C = [RED, YELLOW, BLUE, GREEN, PINK];
  k.deco(() => {
    for (let s = 32, i = 0; s < b.length - 18; s += 9.5, i++) { const f = b.at(s), d = i & 1 ? -5.9 : 5.9; if (i !== 1) k.group({ at: P(f, d, -3), rot: yaw(f) }, () => { k.cyl(0.13, 5.8, { mat: 'stick', sides: 5 }); k.extrude([[0, 0], [-d * 0.42, 0.8], [0, 1.6]], 0.1, paint(C[i % 5], [0, 4.1, 0])); }); }
    { const f = b.at(43); k.group({ at: P(f, -9.6, -1.2), rot: yaw(f) }, () => { // local +x points away from the road
      k.box(7.4, 0.7, 9, { mat: 'match' }); k.box(7, 0.1, 8.6, { mat: 'cardPlain', at: [0, 0.66, 0] }); for (const z of [-3.4, 3.4]) strut(k, [3, 0.1, z], [-1, -6.4, z], 0.7, 0.4); k.box(3, 0.1, 4.8, { mat: 'stripes', at: [0.2, 0.76, 0.6] }); k.spectator([0.2, 0.86, 0.4], yaw(f) + 60, { coat: 8, pose: 'sleep' });
      parasol(k, [2.4, 0.7, 2.6], 2.8, 5.4, ORANGE); k.box(1.6, 1.1, 0.6, paint(BLUE, [2, 0.76, -1.6], { rot: 200 })); k.cyl(0.36, 0.1, paint(INK, [1.86, 1.3, -1.95], { rot: [90, 200, 0], sides: 8 })); k.box(0.06, 1.6, 0.06, { mat: 'tin', at: [2.6, 1.8, -1.6], rot: [0, 0, -20] }); k.cyl(0.42, 1, paint('#ffb8d0', [-1.9, 0.76, 2.4], { r2: 0.55, sides: 8 })); k.box(0.1, 1.5, 0.1, paint(WHITE, [-1.8, 0.9, 2.4], { rot: [0, 0, -14] }));
    }); k.sign({ at: P(f, -12.8, 2.2), rot: yaw(f) + 214, size: [5.4, 2.2], text: 'SUN DEK', font: 'hand', fg: INK, bg: '#ffe27a', border: INK }); }
    // the outside of the bend is where everybody used to run on into the sky: drawing pins, stuck in from above
    for (let s = 63.2, i = 0; s < 89; s += 2.5, i++) k.group({ at: P(b.at(s), -5.8, -0.3), rot: [0, i * 40, 0] }, () => { k.cyl(0.13, 2.6, { mat: 'tin', at: [0, -2.5, 0], sides: 5 }); k.lathe([[0, 0], [0.86, 0], [0.86, 0.26], [0.46, 0.5], [0.4, 1.35], [0.74, 1.62], [0.74, 2.05], [0, 2.12]], paint([RED, YELLOW, BLUE, GREEN][i % 4], [0, 0, 0], { sides: 10 })); });
    for (const [s, d] of [[73, 7], [100, -7]]) { const f = b.at(s); k.group({ at: P(f, d, -3.8), rot: yaw(f) }, () => { k.cyl(0.18, 6.6, { mat: 'stick', sides: 5 }); k.box(3.4, 0.3, 0.3, { mat: 'stick', at: [0, 6.2, 0] }); k.place('pigeon', { at: [-0.9, 6.5, 0], rot: 20, scale: 0.85 }); k.place('pigeon', { at: [1.1, 6.5, 0], rot: 200, scale: 0.75 }); }); }
  });
  k.add(G.sweep(b.frames.filter((f) => f.s > 61.5 && f.s < 90.5), (f) => { const y = onRoll(f)[1] - f.pos.y, x = -4.92 - Math.max(0, 63.5 - f.s, f.s - 88.5) * 0.4; return [[x - 0.9, y - 0.8], [x - 0.9, y - 0.1], [x, y + 1.6], [x, y - 0.8]]; }, { caps: true }), { mat: '', only: 'collision', surf: 'slick' }); // the wall behind the pins
}

/** Behind the scenery, against the first roll: what a sky is made of, with spares. */
export function stores(k: TrackKit): void {
  k.deco(() => {
    k.group({ at: [-43.6, -0.4, 116.6], rot: 134 }, () => { k.box(6.4, 5.2, 4.8, { mat: 'card' }); for (const s of [-1, 1]) k.box(0.3, 2.4, 4.8, { mat: 'cardPlain', at: [s * 3.2, 5.1, 0], rot: [0, 0, -s * 48] }); for (const [x, y, z, r] of [[-1.8, 5.6, 0.4, 1.7], [0.2, 6.4, -0.4, 2], [1.9, 5.7, 0.5, 1.6], [0, 5.4, 1.6, 1.2], [4.6, 0.8, 2.4, 1.1]]) k.ball(r, { mat: 'cotton', at: [x, y, z], seg: 8 }); k.sign({ at: [0, 2.6, 2.44], size: [5.8, 3.4], text: 'KLOWDS\n1 dozen', font: 'hand', fg: INK }); });
    k.group({ at: [-57.6, 4.7, 120.6], rot: [-15, 150, -14] }, () => { k.cyl(3.9, 0.5, { mat: 'sun', at: [0, 0, -0.25], rot: [90, 0, 0], sides: 22 }); for (let i = 0; i < 12; i++) if (i !== 4) k.extrude([[-0.8, 4.2], [0.8, 4.2], [0, 6.4]], 0.3, { mat: 'sun', at: [0, 0, 0], rot: [0, 0, i * 30] }); for (const s of [-1, 1]) k.add(G.tube([[s * 0.8, 0.7, 0.3], [s * 1.5, 0.3, 0.3], [s * 2.2, 0.7, 0.3]], 0.14, { sides: 4, step: 0.6 }), paint(INK)); k.add(G.tube([[-1.1, -1.5, 0.3], [0, -1.3, 0.3], [1.1, -1.6, 0.3]], 0.14, { sides: 4, step: 0.7 }), paint(INK)); });
    k.sign({ at: [-60.2, 1.5, 117.6], rot: 140, size: [5, 2.6], text: 'SUN 2\n(for wen 1 runs owt)', font: 'hand', fg: INK, bg: '#ffe27a', border: INK });
    k.group({ at: [-76.4, -0.4, 120.4], rot: 136 }, () => { k.box(7, 3.4, 4, { mat: 'card' }); k.sign({ at: [0, 1.7, 2.04], size: [6.2, 2.4], text: 'MOONS (used)', font: 'hand', fg: INK }); disc(k, 2.3, '#ffeaa8', -2, 4.6, 0.3, 18, 0.6); k.extrude([...ring(9, 2.2, -90).slice(0, 5), [0.5, 1.5], [-0.1, 0], [0.5, -1.5]], 0.3, paint('#ffeaa8', [1.6, 4.8, -0.4], { rot: [0, 0, 24] })); k.extrude([[-2.1, 0], [2.1, 0], [1.5, 1.5], [0, 2.1], [-1.5, 1.5]], 0.3, paint('#d9dde8', [0.8, 3.2, 1.2], { rot: [0, 0, -30] })); });
  });
}

/** Inside the first bend: the only roundabout in town. */
export function roundabout(k: TrackKit): void {
  k.group({ at: [ISLE[0], -0.4, ISLE[1]] }, () => { k.cyl(5, 0.7, paint(CREAM, [0, 0, 0], { sides: 24 })); k.cyl(4.5, 0.8, { mat: 'lawn', at: [0, 0, 0], sides: 24 }); });
  flowers(k, [ISLE[0], 0.35, ISLE[1]], 16, 4.6, 1, null); k.sign({ at: [ISLE[0] + 3.4, 2.7, ISLE[1] - 3.6], rot: 140, size: [5.4, 1.8], text: 'ROWNDABOWT', font: 'hand', fg: WHITE, bg: BLUE, border: CREAM }); strut(k, [ISLE[0] + 3.4, 0, ISLE[1] - 3.5], [ISLE[0] + 3.4, 3, ISLE[1] - 3.5], 0.4, 0.2);
}

export function town(k: TrackKit): void {
  smallParts(k); k.deco(() => { emblems(k); notices(k); pavement(k); roofscape(k); roundabout(k); });
  sticker(k, [-13.4, 17, -5], [0, 90, -8], 3.4, 'FULL OF\nHOLES', '#8fd0e8', NAVY); // the cereal, from the street
  busy(k);
}
