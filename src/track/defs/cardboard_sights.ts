// Cardboard Kingdom, the west side: the bending ruler, the pop-up book and its castle, the paint river and pond, the lolly-stick causeway, the paper boats.
import { Quaternion } from 'three';
import type { Motion, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { arc, BLUE, crayon, CREAM, ease, GREEN, INK, mix, NAVY, ORANGE, paint, penned, PINK, type Pt, PURPLE, RAD, RED, strut, WHITE, X, Y, YELLOW, Z } from './cardboard_set.ts';

const q1 = new Quaternion();

// ------------------------------------------------------------------------------------------------------ the ruler

export const RULER = { x: -198, z0: 76, z1: 20, y0: 9, y1: 7, half: 5.8, n: 8 };
/** Height of the ruler at `u` (0 = shoe box, 1 = book): it hums like one held over the edge of a desk. */
export const rulerY = (u: number, t: number): number => mix(RULER.y0, RULER.y1, u) + Math.sin(Math.PI * u) * (0.4 + 1.5 * Math.sin(t * 2.6));
/** `back` = its numbers are to be read from the book. */
export function ruler(k: TrackKit, back = false): void {
  const { x, z0, z1, half, n } = RULER, dz = (z0 - z1) / n;
  for (const [h, only] of [[9.4, 'collision'], [9.35, 'visual']] as const) k.box(35, h, 17, { mat: 'card', at: [x + 4.5, -0.4, 84], world: true, only }); /* the end of the roll lies flat on it */ k.sign({ at: [x + 4.5, 4.4, 75.4], rot: 180, size: [26, 5], text: 'SHOOS. size 2.\nboth left', font: 'hand', fg: INK, bg: CREAM, border: INK });
  for (let i = 0; i < n; i++) {
    const motion: Motion = (t, p, q) => { const a = rulerY(i / n, t), b = rulerY((i + 1) / n, t); p.set(x, (a + b) / 2, z0 - (i + 0.5) * dz); q.setFromAxisAngle(X, -Math.atan2(a - b, dz)); };
    k.mover(`ruler${i}`, { motion, build: () => {
      k.box(half * 2, 0.55, dz + 0.12, { mat: 'ruler', at: [0, -0.55, 0], id: 0.7 });
      k.deco(() => { for (let j = 0; j < 10; j++) k.box(j === 0 ? 3 : j === 5 ? 2 : 1.2, 0.04, 0.13, paint(INK, [half - (j === 0 ? 1.5 : j === 5 ? 1 : 0.6), 0, dz / 2 - j * (dz / 10)])); });
      k.sign({ at: [1.6, 0.06, dz / 2 - 1.2], rot: [-90, back ? 180 : 0, 0], size: [2.6, 2.6], text: ['0', '1', '2', '3', '4', '5', '6', '8'][i], font: 'hand', fg: INK }); // there was no room for the 7
    } });
  }
}

// ------------------------------------------------------------------------------------------------------ the book

export const BOOK = { x: -198, z0: 20, z1: -56, y: 7, w: 84 };
/** The gutter between the two pages runs across the road. */
const pageY = (z: number): number => BOOK.y - 0.8 * Math.exp(-(((z + 18) / 4.5) ** 2));
/** The road drawn on the pages swings out to the left, through the castle, and back. */
const SWAY = 29.5, SR = 38.6;
export const PAGE_WAY: Pt[] = [...arc(-236.6, 20, SR, 180, 180 + SWAY, 0, 0, 8, 5), ...arc(-169.4, -18, SR, 180 + SWAY, 180 - SWAY, 0, 0, 8, 10).slice(1), ...arc(-236.6, -56, SR, 180 - SWAY, 180, 0, 0, 8, 5).slice(1)].map((q) => ({ p: [q.p[0], pageY(q.p[2]) + 0.05, q.p[2]], w: 8 }));
const wayX = (z: number): number => (z > 1 ? -236.6 + Math.sqrt(SR * SR - (20 - z) ** 2) : z > -37 ? -169.4 - Math.sqrt(SR * SR - (z + 18) ** 2) : -236.6 + Math.sqrt(SR * SR - (z + 56) ** 2));

/** `back` = it is read from the last page to the first. */
export function book(k: TrackKit, back = false): void {
  const { x, z0, z1, w } = BOOK, zc = (z0 + z1) / 2, d = z0 - z1; k.box(w + 5, 1.4, d + 5, { mat: 'paint', tint: '#a3323c', at: [x, -0.4, zc] });
  const line: [number, number][] = [[-d / 2, 1]]; for (let i = 0; i <= 38; i++) { const s = -d / 2 + (d * i) / 38; line.push([s, pageY(zc - s)]); } line.push([d / 2, 1]);
  k.extrude(line, w, { mat: 'paint', tint: '#fbf1da', top: 'paper', at: [x, 0, zc], rot: 90 });
  for (const [i, y] of [1.7, 2.5, 3.1, 3.9, 4.6, 5.2].entries()) k.box(w + 0.12, 0.09, d + 0.12, paint('#c9b48c', [x + (i & 1 ? 0.03 : -0.03), y, zc], { solid: false })); // a great many pages
  k.sweep(PAGE_WAY, (f) => [[-f.w, 0], [f.w, 0]], { mat: 'road', only: 'visual' }); for (const s of [-1, 1]) k.sweep(PAGE_WAY, () => [[s * 8.4 - 0.4, 0.02], [s * 8.4 + 0.4, 0.02]], { mat: 'paint', tint: BLUE, only: 'visual' });
  if (back) for (const [px, w2, text] of [[-172, 24, 'dne eht\nNIGARD a dna'], [-225, 25, 'LESSAK a saw eraht\nemit a nopu snow']] as [number, number, string][]) k.sign({ at: [px, 7.08, -47], rot: [-90, 180, 0], size: [w2, 8], text, font: 'hand', fg: NAVY });
  else { k.sign({ at: [-223, 7.08, 12], rot: [-90, 0, 0], size: [25, 8], text: 'wons upon a time\nthare was a KASSEL', font: 'hand', fg: NAVY }); k.sign({ at: [-172, 7.08, 11], rot: [-90, 0, 0], size: [24, 8], text: 'and a DRAGIN\nthe end', font: 'hand', fg: NAVY }); }
  // paper trees that never lie down again
  const T: [number, number][] = [[-0.6, 0], [0.6, 0], [0.6, 2], [3.2, 2], [1.6, 5], [2.5, 5], [0, 9.5], [-2.5, 5], [-1.6, 5], [-3.2, 2], [-0.6, 2]];
  k.deco(() => { for (const [tx, tz, s, c] of [[-180.4, 6, 1, GREEN], [-215, 2, 1.2, GREEN], [-229, 14, 1, '#8fc46a'], [-194.5, -14, 0.9, '#8fc46a'], [-171, -6, 1.3, GREEN], [-164, 6, 1, '#8fc46a'], [-168, -30, 1.1, GREEN], [-222, -51, 1.1, GREEN], [-233, -40, 1.3, '#8fc46a'], [-162, -20, 0.9, GREEN]] as [number, number, number, string][]) { k.extrude(T, 0.25, paint(c, [tx, 7, tz], { scale: s, rot: (tx * 13) % 24 })); strut(k, [tx, 7, tz - 3 * s], [tx, 7 + 5 * s, tz - 0.2], 0.5, 0.15); } });
}

/** Outline of one storey of the castle: bottom edge with an arch for the road, then the skyline [x0, x1, height, battlements?] from right to left. */
function skyline(ax: number, parts: [number, number, number, boolean][]): [number, number][] {
  const o: [number, number][] = [[parts[0][0], 0]]; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10); o.push([ax + Math.cos(a) * 9.6, i === 0 || i === 10 ? 0 : 5 + Math.sin(a) * 8.6]); if (i === 0) o.push([ax - 9.6, 5]); if (i === 9) o.push([ax + 9.6, 5]); }
  o.push([parts[parts.length - 1][1], 0]);
  for (const [a, b, h, crown] of [...parts].reverse()) { if (!crown) { o.push([b, h], [a, h]); continue; } const n = Math.max(1, Math.round((b - a) / 3.2)) * 2 + 1, s = (b - a) / n; for (let i = 0; i < n; i++) { const y = i & 1 ? h - 1.7 : h; o.push([b - i * s, y], [b - (i + 1) * s, y]); } }
  return o;
}
/** Folds up, stands, folds down again; 0 = leaning far back, 1 = upright. It rises as the first cats reach the ruler. */
const pop = (t: number): number => { const u = (((t - 10.2) / 7) % 1 + 1) % 1; if (u < 0.14) { const v = u / 0.14 - 1; return 1 + 2.7 * v ** 3 + 1.7 * v * v; } return u < 0.68 ? 1 : 1 - ease((u - 0.68) / 0.14); };

/** `back` = what is written on the storeys is on their other side. */
export function popUp(k: TrackKit, back = false): void {
  if (!back) guards(k);
  const roofs: [number, number, number][][] = [[[-222, -212, 19]], [[-236, -226, 22], [-197.5, -190.5, 25]], [[-226, -219, 28], [-196, -190.5, 24]], [[-214, -206, 25]]];
  const L: [number, string, [number, number, number, boolean][]][] = [
    [7, '#f3b6cc', [[-236, -222, 9, true], [-222, -212, 19, false], [-212, -190.5, 16.6, true]]],
    [-10, '#c9b3ea', [[-236, -226, 22, false], [-226, -217, 13, true], [-217, -197.5, 18.4, true], [-197.5, -190.5, 25, false]]],
    [-27, '#ffd9a0', [[-226, -219, 28, false], [-219, -196, 34, true], [-196, -190.5, 24, false]]],
    [-43, '#a9cfee', [[-236, -214, 12, true], [-214, -206, 25, false], [-206, -190.5, 16.6, true]]],
  ];
  L.forEach(([z, tint, parts], i) => k.mover(`popup${i}`, { solid: false, motion: (t, p, q) => { p.set(-198, pageY(z), z); q.setFromAxisAngle(X, -62 * RAD * (1 - pop(t - i * 0.28))); }, build: () => k.group({ at: [198, 0, 0] }, () => {
    k.extrude(skyline(wayX(z), parts), 0.45, { mat: 'stone', tint });
    for (const [a, b, h] of roofs[i]) { k.extrude([[a - 1, h], [b + 1, h], [(a + b) / 2, h + (b - a) * 1.15]], 0.6, paint(i & 1 ? BLUE : PURPLE)); k.cyl(0.12, 4, { mat: 'stick', at: [(a + b) / 2, h + (b - a) * 1.1, 0], sides: 4 }); k.extrude([[0, 0], [3.4, 0.9], [0, 1.8]], 0.12, paint(RED, [(a + b) / 2, h + (b - a) * 1.1 + 2, 0])); }
    const slits: [number, number][] = i === 0 ? [[-217, 11], [-228, 4.6]] : i === 1 ? [[-231, 8], [-231, 15], [-194, 9], [-194, 17]] : i === 2 ? [[-222.5, 12], [-222.5, 20], [-193.3, 15], [-213, 23], [-201.4, 23]] : [[-210, 17], [-226, 5]];
    for (const [sx, sy] of slits) k.extrude([[-0.9, 0], [0.9, 0], [0.9, 2.4], [0, 3.5], [-0.9, 2.4]], 0.62, paint(INK, [sx, sy, 0]));
    if (back && i === 3) k.sign({ at: [wayX(z), 14.7, -0.3], rot: 180, size: [16, 2.6], text: 'KASSEL. foled heer', font: 'hand', fg: INK, bg: CREAM, border: INK });
    if (back && i === 2) k.sign({ at: [-200.5, 25.8, -0.3], rot: 180, size: [13, 6], text: 'FOR SAIL\n1 kareful king', font: 'hand', fg: INK, bg: '#ffd9e6', border: INK });
    if (back) return;
    if (i === 0) k.sign({ at: [wayX(z), 14.6, 0.3], size: [16, 2.6], text: 'KASSEL. knok pleez', font: 'hand', fg: INK, bg: CREAM, border: INK });
    if (i === 1) k.sign({ at: [wayX(z), 14.9, 0.3], size: [16.4, 2.5], text: 'NO GURLS exsept cats', font: 'hand', fg: INK, bg: '#ffd9e6', border: INK });
    if (i === 2) { k.extrude([[0, -3.4], [3.6, 0.4], [3.2, 2.6], [1.6, 3.2], [0, 2], [-1.6, 3.2], [-3.2, 2.6], [-3.6, 0.4]], 0.7, paint(RED, [-207.2, 26.6, 0])); k.sign({ at: [-207.2, 18.6, 0.3], size: [14, 3], text: 'KEEP OWT', font: 'hand', fg: INK }); }
  }) }));
}

/** Paper knights beside the gates. A teaspoon is a perfectly good spear. */
function guards(k: TrackKit): void {
  k.prop('guard', () => {
    k.cyl(1.25, 0.5, { mat: 'cardPlain', sides: 10 }); k.extrude([[-1.35, 0.4], [1.35, 0.4], [1.05, 3.2], [-1.05, 3.2]], 0.5, { mat: 'foil' }); k.extrude([[-1.25, 3], [1.25, 3], [1.4, 4.3], [1.3, 5.9], [0.6, 5.2], [-0.6, 5.2], [-1.3, 5.9], [-1.4, 4.3]], 0.42, paint('#f0a64e')); k.lathe([[1.05, 4.7], [0.82, 5.8], [0.45, 6.3], [0, 6.4]], { mat: 'tin', sides: 10 }); k.box(0.16, 1.3, 0.5, paint(RED, [0, 6.2, 0]));
    for (const s of [-1, 1]) { k.box(0.24, 0.5, 0.06, paint(INK, [s * 0.52, 3.95, 0.24])); k.box(0.62, 0.12, 0.06, paint(INK, [s * 0.52, 4.52, 0.24], { rot: [0, 0, s * 16] })); } k.box(0.8, 0.12, 0.06, paint(INK, [0, 3.5, 0.24]));
    k.cyl(1.15, 0.3, paint(RED, [0.95, 2, 0.35], { rot: [90, 0, 0], sides: 14 })); k.cyl(0.62, 0.1, paint(YELLOW, [0.95, 2, 0.65], { rot: [90, 0, 0], sides: 5 })); k.box(0.28, 6.4, 0.14, { mat: 'tin', at: [-1.9, 0.2, 0.3] }); k.ball(0.8, { mat: 'tin', at: [-1.9, 7.2, 0.3], seg: 8, scale: [1, 1.45, 0.35] });
  });
  k.deco(() => { for (const [dx, z] of [[-11.6, 9.4], [-11.4, -7.4], [11.2, -7.4], [-11.4, -24.6], [-11.6, -40.6]]) k.place('guard', { at: [wayX(z) + dx, 7, z], rot: dx > 0 ? -14 : 16 }); });
  k.sign({ at: [wayX(-7.4) - 11.8, 16.6, -7], size: [8, 3.4], text: 'HALT!\n(or dont)', font: 'hand', fg: INK, bg: WHITE, border: INK, shape: 'cloud' });
}

/** The half of the castle that always stands: a page curls up to its wall, and a string of flags leads down from it. */
export const WALL = { x: -185, y: 14, z0: -17, z1: -50 };
export const FLAGS: V3[] = [[-185, 14.05, -55.6], [-184.8, 13.8, -64], [-182.6, 13, -74], [-176, 11.4, -84.6], [-165, 8.8, -92.6], [-152, 5.8, -97.6], [-139, 3.4, -100.4]];
/** `back` = up the string of flags, along the wall and off the end of the page. */
export function castle(k: TrackKit, back = false): void {
  const { x, y, z0, z1 } = WALL, C = '#f3b6cc'; k.wedge(8, y, 22, { mat: 'page', h0: 7, at: [x - 2.5, 0, 0], rot: 180 }); for (const [z, c] of [[7.4, RED], [1.2, ORANGE], [-5, RED]] as [number, string][]) k.sign({ at: [x - 2.5, 7.07 + ((11 - z) * (y - 7)) / 22, z], rot: [Math.atan2(y - 7, 22) / RAD - 90, 0, back ? 180 : 0], size: [5, 4.4], icon: 'arrowU', fg: c });
  k.add(G.tube([[x - 6.4, y - 0.62, -11.1], [x + 1.4, y - 0.62, -11.1]], 0.7, { sides: 8, straight: true }), { mat: 'paper', solid: false }); // the curl
  // in the gap behind it lies a paper spring, folded from two strips, for those who hop too short
  k.box(10.4, 2, 5, { mat: 'paint', tint: YELLOW, at: [x - 1.3, 7, -13.9], only: 'collision', surf: { type: 'bounce', power: 31 } }); k.deco(() => { for (const s of [-1.35, 0, 1.35]) for (let i = 0; i < 5; i++) for (const e of [-1, 1]) k.box(3.1, 0.07, 2.5, paint((i + (e > 0 ? 1 : 0)) & 1 ? RED : YELLOW, [x - 1.3 + s * 2.6, 7.2 + i * 0.4, -13.9 + e * 1.22], { rot: [e * (i & 1 ? 8 : -8), 0, 0] })); });
  // a postern big enough for a short cut leaves the south half standing on two legs
  k.box(8, y + 0.4, 17, { mat: 'stone', tint: C, top: 'card', at: [x, -0.4, z0 - 8.5] }); k.box(8, 1.5, z0 - z1 - 17.1, { mat: 'stone', tint: C, top: 'card', at: [x, y - 1.5, (z0 - 17 + z1 + 0.1) / 2] }); k.box(8, y + 0.4, 3, { mat: 'stone', tint: C, top: 'card', at: [x, -0.4, z1 - 1.4] }); k.box(3.6, 0.4, 5.6, { mat: 'stick', at: [x, y - 0.38, -53.4] });
  for (const s of [-1, 1]) k.box(0.36, 0.95, 11.8, { mat: 'stick', at: [x + s * 2.2, y, -50.3], rot: s * 10.8 }); // two lolly sticks lead the paws to the string
  k.deco(() => { for (const s of [-1, 1]) for (let z = z0 - 4; z > z1; z -= 3.4) k.box(0.7, 1.2, 1.7, { mat: 'stone', tint: C, at: [x + s * 3.7, y, z] }); });
  for (const s of [-1, 1]) for (const [z, h] of [[z0 + 0.6, 27], [z1 - 1, 29]]) k.group({ at: [x + s * 6.5, -0.4, z] }, () => { k.cyl(3, h, { mat: 'stone', tint: '#e9a3bd', sides: 14 }); k.cone(3.8, 7, paint(s > 0 ? BLUE : PURPLE, [0, h, 0], { sides: 14 })); k.cyl(0.12, 3.6, { mat: 'stick', at: [0, h + 6.6, 0], sides: 4, solid: false }); k.extrude([[0, 0], [3.2, 0.8], [0, 1.6]], 0.12, paint(YELLOW, [0, h + 8.4, 0], { solid: false })); });
  if (!back) { k.sign({ at: [x + 5.4, 12, 11.2], size: [6.4, 2.4], text: 'UPP', icon: 'arrowU', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [x + 5.7, 7, 10.9], [x + 5.2, 13.6, 10.9], 0.7, 0.3); }
  if (!back) { for (const [bx, by, bz, rot] of [[x - 4.5, 14.6, -38.3, -90], [x - 11.8, 12, -21.6, 6]]) k.sign({ at: [bx, by, bz], rot, size: rot < 0 ? [8, 2.6] : [6.4, 2.4], text: 'BOTES', icon: 'arrowR', font: 'hand', fg: INK, bg: '#bfe4f0', border: INK }); strut(k, [x - 11.6, 7, -22.2], [x - 11.8, 13.8, -22.1], 0.7, 0.3); }
  // in by one window and out by the other
  const top: [number, number][] = [[-4.3, 8], [-3.1, 8], ...Array.from({ length: 9 }, (_, i): [number, number] => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * 3.1, 8 + Math.sin(a) * 2.5]; }), [3.1, 8], [4.3, 8], [4.3, 14.4], [0, 17.6], [-4.3, 14.4]];
  for (const [z, d, text, c] of [[z0 + 0.6, 1, 'SHUT THE\nWINDO', '#f7d58a'], [z1 - 1, -1, 'BYE', '#bfe4f0']] as [number, number, string, string][]) k.group({ at: [x, y, z] }, () => {
    k.deco(() => {
      k.extrude(top, 0.7, paint(c)); k.add(G.tube([[-3.2, 0, 0], [-3.2, 8, 0], ...top.slice(2, 11).map(([a, b]): V3 => [a, b, 0]), [3.2, 8, 0], [3.2, 0, 0]], 0.42, { sides: 6, step: 1.2 }), paint(WHITE));
      for (const s of [-1, 1]) { k.group({ at: [s * 3.4, 0.5, d * 0.4], rot: Math.atan2(-d * 0.95, s * 0.3) / RAD }, () => { for (const h of [0, 3.6, 7.2]) k.box(3.1, 0.34, 0.22, paint(WHITE, [1.55, h, 0])); for (const w of [0.1, 1.55, 3]) k.box(0.3, 7.5, 0.3, paint(WHITE, [w, 0, 0])); });
        k.quad([s * 3, 7.9, -0.7 * d], [s * 1.7, 7.9, -1.1 * d], [s * 2.7, 3.2, -0.9 * d], [s * 3, 0.6, -0.6 * d], { mat: 'sheet', tint: d > 0 ? '#ef6f6a' : '#ffd45a' }); }
      if (d > 0) { k.box(7, 0.9, 0.9, paint('#c96b3c', [0, -1.1, 1.3])); for (let i = 0; i < 7; i++) { k.cyl(0.07, 0.9, paint(GREEN, [i - 3, -0.3, 1.3], { sides: 4 })); k.ball(0.38, paint([RED, YELLOW, PINK, WHITE][i % 4], [i - 3, 0.6 - (i % 2) * 0.2, 1.3], { seg: 6 })); } }
    });
    if (back) k.sign({ at: [0, 13, -0.08], rot: 180, size: [7.4, 3.6], text: d > 0 ? 'mind the\nGAPP' : 'OPEN\nWINDO', font: 'hand', fg: INK }); else k.sign({ at: [0, 13, 0.42], size: [7.4, 3.6], text, font: 'hand', fg: INK });
  });
  k.rail(FLAGS, { mat: 'twine', r: 0.2 }); const F = G.curve(FLAGS.map((p) => ({ p })), { step: 4.2 }), col = [RED, YELLOW, BLUE, GREEN, PINK]; k.deco(() => F.slice(1, -1).forEach((f, i) => { const p = f.pos, t = f.tan; k.quad([p.x - t.x * 1.5, p.y - 0.1, p.z - t.z * 1.5], [p.x, p.y - 3.2, p.z], [p.x + t.x * 1.5, p.y - 0.1, p.z + t.z * 1.5], [p.x, p.y - 0.12, p.z], { mat: 'sheet', tint: col[i % 5] }); }));
}

// ------------------------------------------------------------------------------------------------------ river, pond, causeway

export const POND: [number, number][] = [[-152, -60], [-146, -50], [-132, -48], [-114, -50], [-99, -57], [-93, -68], [-92, -82], [-95, -94], [-101, -102], [-104, -109], [-104, -121], [-112, -128], [-134, -127], [-152, -123], [-156, -112], [-151, -100], [-149, -86], [-153, -72]];
export function river(k: TrackKit): void {
  const R = (x: number, z: number, w: number): Pt => ({ p: [x, 0, z], w }); const run = [R(-240, 52, 6), R(-226, 51, 9), R(-206, 49, 14), R(-186, 48, 14), R(-168, 43, 11), R(-154, 31, 7), R(-149, 12, 5), R(-149, -10, 4.4), R(-149, -32, 4.6), R(-146, -52, 8)];
  k.sweep(run, (f) => [[-f.w - 0.7, -0.4], [-f.w - 0.2, 0.2], [-f.w + 0.6, 0.36], [f.w - 0.6, 0.36], [f.w + 0.2, 0.2], [f.w + 0.7, -0.4]], { mat: 'river' });
  const F = G.curve(POND.map(([x, z]) => ({ p: [x, 0, z] as V3 })), { closed: true, step: 2 }); k.extrude(F.map((f): [number, number] => [f.pos.x, -f.pos.z]), 0.7, { mat: 'river', at: [0, -0.05, 0], rot: [-90, 0, 0] });
  // where it all comes from: somebody knocked over the blue
  k.group({ at: [-240, 9.4, 53], rot: [0, 8, 92] }, () => { k.lathe([[0, 18], [9, 18], [9.6, 17.6], [9, 17.2], [9, 0.8], [9.6, 0.4], [9.2, -0.2], [8.2, 0], [8.2, 16.8], [0, 16.8]], { mat: 'tin', sides: 26 }); k.cyl(9.25, 11, { mat: 'paint', tint: '#2f86d6', at: [0, 3.4, 0], sides: 26, open: true }); }); k.sign({ at: [-245, 10, 62.4], rot: 8, size: [11, 6], text: 'BLOO', font: 'hand', fg: WHITE });
  k.add(G.tube([[-240, 5, 53], [-237, 2.2, 52.6], [-233, 0.6, 52]], (t) => 5.6 - 2.2 * t, { sides: 10 }), { mat: 'river', solid: false });
}

/** A ribbon bookmark hangs down from the page; then lolly sticks, laid side by side across the pond. */
export function causeway(k: TrackKit): Road {
  const down: Pt[] = [{ p: [-198, 7, -56], w: 8 }, { p: [-198, 5.6, -63], w: 8 }, { p: [-198, 2.6, -74], w: 8 }, { p: [-198, 0.3, -84], w: 8 }];
  const pts: Pt[] = [...down, ...arc(-170, -86, 28, 180, 50, 0, 0.9, 8, 9).slice(1), ...arc(-135.3, -127.3, 26, 50, 130, 1.1, 1.1, 7, 7).slice(1), ...arc(-92, -93.2, 28, 130, 0, 0.9, 0, 8, 9), { p: [-64, 0, -78], w: 8 }, { p: [-64, 0, -62], w: 8 }];
  const r = k.road(pts, { mat: 'road', side: 'flute', thick: 0.4, curb: 'tape', curbH: 0.06, curbW: 0.9 });
  penned(k, r.frames.filter((f) => f.s > 46 && f.s < 91)); penned(k, r.frames.filter((f) => f.s > 151));
  const F = r.frames, cut = (a: number, b: number) => F.filter((f) => f.s >= a && f.s <= b); const flat = (a: number, b: number, w: number, y: number, mat: string, tint?: string): void => { k.add(G.sweep(cut(a, b), (f) => [[-(f.w + w), y], [f.w + w, y]]), { mat, tint, solid: false }); };
  // on the inside its edge is taped down to the mat, so that whoever falls off the string of flags runs straight back up; the ribbon's end lies on a rubber
  k.add(G.sweep(cut(13, 106), (f) => { const w = 3.2 * Math.min(1, Math.max(0, (f.s - 15) / 13), Math.max(0.15, (106 - f.s) / 5)); return [[f.w + 0.6, 0.03], [f.w + 0.7 + w, -0.42 - f.pos.y]]; }), { mat: 'card' });
  k.add(G.sweep(cut(13, 31), (f) => [[-f.w - 0.4, -0.42 - f.pos.y], [-f.w - 0.4, -0.34], [f.w + 0.4, -0.34], [f.w + 0.4, -0.42 - f.pos.y]], { caps: true }), { mat: 'paint', tint: '#f08a9c' });
  // the outside of the felt-pen bend is taped down as well, and before the pond two crayons send whoever ran wide back up
  k.add(G.sweep(cut(30, 88.5), (f) => { const w = 3.2 * Math.min(1, Math.max(0.1, (f.s - 31) / 9), Math.max(0.1, (89 - f.s) / 5)); return [[-f.w - 0.7 - w, -0.42 - f.pos.y], [-f.w - 0.6, 0.03]]; }), { mat: 'card' });
  { const A: V3 = [-167.6, -0.42, -127.6], B: V3 = [-152.9, 0.82, -117.7], L = Math.hypot(B[0] - A[0], B[2] - A[2]), yaw = Math.atan2(B[0] - A[0], B[2] - A[2]) / RAD, tilt = Math.atan2(B[1] - A[1], L) / RAD, at = (u: number): V3 => [mix(A[0], B[0], u), mix(A[1], B[1], u), mix(A[2], B[2], u)];
    k.add(G.sweep(G.curve([A, at(0.5), B].map((p) => ({ p })), { step: 1.5 }), () => [[-0.9, -1], [-0.9, -0.1], [0, 1.6], [0, -1]], { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
    k.deco(() => [PURPLE, GREEN].forEach((c, i) => k.group({ at: at(0.2 + i * 0.42), rot: [-tilt, yaw, 0] }, () => crayon(k, [0.6, 0, 0], 0, c, 0.62)))); }
  flat(0, 44, 1, 0.1, 'ribbon'); for (const s of [-1, 1]) k.add(G.sweep(cut(0, 44), (f) => [[s * (f.w - 0.6) - 0.35, 0.13], [s * (f.w - 0.6) + 0.35, 0.13]]), { mat: 'paint', tint: YELLOW, solid: false });
  // outside of the left-hand bend: crayons as a crash barrier, pointing the way round; behind them one smooth wall
  k.deco(() => [111, 120, 129, 138].forEach((s, i) => { const f = r.at(s - 4.4), g = r.at(s + 4.4), P = (h: typeof f): V3 => [h.pos.x + h.right.x * (h.w + 0.95), h.pos.y + 0.12, h.pos.z + h.right.z * (h.w + 0.95)], a = P(f), b = P(g); crayon(k, a, Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD, [BLUE, RED, YELLOW, GREEN][i], 0.74); }));
  k.add(G.sweep(cut(104, 143.5), (f) => { const x = f.w + 0.22 + Math.max(0, 108 - f.s, f.s - 141) * 0.35; return [[x, -0.5], [x, 1.6], [x + 0.9, -0.1], [x + 0.9, -0.5]]; /* steep on top: a barrier and not a ledge */ }, { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
  k.prop('lolly', () => { const e = (s: number) => Array.from({ length: 5 }, (_, i): [number, number] => { const a = (-90 + i * 45) * RAD; return [s * (7.7 + Math.cos(a) * 0.76), s * Math.sin(a) * 0.76]; }); k.extrude([...e(1), ...e(-1)], 0.3, { mat: 'stick', rot: [-90, 0, 0], at: [0, 0.05, 0] }); });
  for (let s = 92, i = 0; s < 150; s += 1.62, i++) { const f = r.at(s), n = (i * 7919) % 11; k.place('lolly', { at: [f.pos.x, f.pos.y - 0.12 + (n % 3) * 0.012, f.pos.z], rot: Math.atan2(f.tan.x, f.tan.z) / RAD + (n - 5) * 0.35, scale: [(f.w + 1.1) / 8.4 + (n % 4) * 0.014, 1, 1], tint: 0.9 + (n % 5) * 0.035, solid: false }); }
  return r;
}

export const LEAP: V3 = [-157.2, 7, -55.4];
/** From the road through the postern to the corner of the page, dashed in red like on any good treasure map. */
export const MAP_LINE: V3[] = [[-205, 7, -27.5], [-199, 7, -32], [-189, 7, -37.8], [-175, 7, -45.2], LEAP];
/** Folded from the sports page and moored in a line from the corner of the book to the far shore. */
const DX = 0.863, DZ = -0.505;
export const BOATS: V3[] = [18, 42.4, 66.8].map((d) => [LEAP[0] + DX * d, 0.95, LEAP[2] + DZ * d]);
/** A point on boat `i`, `d` along its deck. */
export const aboard = (i: number, d: number): V3 => [BOATS[i][0] + DX * d, BOATS[i][1], BOATS[i][2] + DZ * d];
export const LANDING: Pt[] = arc(-83.5, -80, 16, 122, 20, 0.15, 0.02, 4.4, 7);
/** `extra` = what else rides on boat i (local: +z towards the far shore); `back` = to be read by those who come from there. */
export function boats(k: TrackKit, extra?: (i: number) => void, back = false): void {
  const yaw = Math.atan2(DX, DZ);
  BOATS.forEach(([x, y, z], i) => k.mover(`boat${i}`, { motion: (t, p, q) => { p.set(x + Math.sin(t * 0.7 + i * 2) * 0.22, y + Math.sin(t * 1.5 + i * 1.7) * 0.22, z); q.setFromAxisAngle(Y, yaw).multiply(q1.setFromAxisAngle(Z, Math.sin(t * 1.2 + i) * 0.035)); }, build: () => {
    // bow and stern are ramps and touch the next boat, so that you bounce from one to the other; the last one has its stern folded down
    k.box(9.6, 0.7, 16.8, { mat: 'news', at: [0, -0.7, 0], uvRot: back ? 0 : 180, uvAt: [4.5, 0] }); // the headline in the middle
    const page = (a: V3, b: V3, c: V3, d: V3, u: number, v: number, w: number, h: number): void => { const q = G.shape(); G.quad(q, a, b, c, d, [u, v, u + w, v + h]); k.add(q, { mat: 'sheetnews' }); };
    for (const s of [-1, 1]) page([s * 4.8, 0, s * -8.4], [s * 4.8, 0, s * 8.4], [s * 6.6, 1.7, s * 10.9], [s * 6.6, 1.7, s * -10.9], s * 3, i * 2, 16.8, 3.1);
    for (const e of [-1, 1]) { const flat = i === 2 && e > 0, P = (out: boolean): V3[] => [1, 0, -1].map((s): V3 => out ? [s * (flat ? 5.4 : 6.6), flat ? -0.8 : s ? 1.6 : 1.5, e * (s && !flat ? 11.2 : 12.1)] : [s * 4.8, 0, e * 8.4]), near = P(e < 0), far = P(e > 0); for (const j of [0, 1]) page(near[j], near[j + 1], far[j + 1], far[j], j * 5.7 - 1.2, 5.6, 5.7, 4); }
    k.group({ at: [-5.6, 0, 0] }, () => { k.cyl(0.14, 9, { mat: 'stick', sides: 5, solid: false }); k.extrude([[0, 0], [4.4, 1.6], [0, 5]], 0.12, paint([RED, YELLOW, PINK][i], [0, 3.6, 0], { rot: 90, solid: false })); }); extra?.(i);
  } }));
  k.road(LANDING, { mat: 'stick', thick: 0.5 });
  const F = G.curve(MAP_LINE.map((p) => ({ p })), { step: 1 }), ink = (x: number, z: number, w: number, l: number, yaw: number, y = 7.03): void => { k.box(w, 0.05, l, paint(RED, [x, y, z], { rot: yaw })); };
  k.deco(() => { for (let s = 3; s < F.length - 8; s += 5) { const { pos, tan } = F[s]; ink(pos.x, pos.z, 0.8, 2.8, Math.atan2(tan.x, tan.z) / RAD); } for (const a of [-45, 45]) ink(LEAP[0] - DX * 3.4, LEAP[2] - DZ * 3.4, 1.1, 5.6, yaw / RAD + a, a > 0 ? 7.07 : 7.03); });
}
