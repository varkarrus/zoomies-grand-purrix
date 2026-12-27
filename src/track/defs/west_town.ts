// ONCE UPON A TAIL, part 10: chapters one and two. The book lies open at the start line, the miller leaves his son a cat, the old one tells it on his porch, and Boot Street unfolds.
// Every house in it is a front with nothing behind: they come up out of the ground as the tale gets to them, and grow a storey with every telling.
import { Euler } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { LAP, leaf, popup, spring, TALE, telling } from './west_book.ts';
import { BLUE, CREAM, DARK, GOLD, GREEN, INK, PURPLE, RED, RUST, TEAL, WOOD } from './west_look.ts';
import { BOOT, flat, page, START, STATION, street, STREET_YAW, U, W } from './west_plan.ts';
import { cactus, lantern, poles, post, stone, tuft } from './west_props.ts';

const S0 = 105; /* where Boot Street begins, in units of the lap */

// ---------------------------------------------------------------------------------------------------- once upon a time

/** The book itself, open where the grid stands. The road is the fold between its pages. */
function book(k: TrackKit, back: boolean): void {
  const { z } = START, x0 = 84, x1 = 158;
  for (const q of [-1, 1]) {
    // a page: up a little from the fold, and down again to its edge
    const P: [number, number][] = [[8.2, 0], [11, 0.55], [16, 1.15], [23, 1.3], [31, 1.0], [38, 0.55]], n = P.length;
    for (let i = 1; i < n; i++) { const [a, ya] = P[i - 1], [b, yb] = P[i], za = z + q * a, zb = z + q * b; if (q > 0) k.quad([x1, ya, za], [x0, ya, za], [x0, yb, zb], [x1, yb, zb], { mat: 'page', world: true }); else k.quad([x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], { mat: 'page', world: true }); }
    // more pages under it, and the cover
    k.box(x1 - x0, 0.75, 30.5, { ...flat('#efdcb4', [(x0 + x1) / 2, -0.25, z + q * 23]) }); for (const x of [x0 - 0.16, x1 + 0.16]) k.deco(() => k.extrude([[8.2, -0.2], ...P, [38, -0.2]].map(([a, b]): [number, number] => [a, b]), 0.3, { ...flat('#e6cf9e', [x, 0, z]), rot: q > 0 ? -90 : 90 }));
    k.box(x1 - x0 + 5, 0.5, 33, { ...flat(RED, [(x0 + x1) / 2, -0.32, z + q * 24.5]) }); k.deco(() => { for (const x of [x0 - 1.7, x1 + 1.7]) for (const d of [40, 9.6]) k.box(1.7, 0.6, 1.7, flat(GOLD, [x, -0.3, z + q * d])); });
  }
  // the ribbon that marks the place, across the road and away over the page
  k.deco(() => { for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, f = (t: number): V3 => [152 + 4 * Math.sin(t * 5), 1.45 - t * t * 1.0 + 0.06, z + 12 + t * 30]; const p = f(a), r = f(b); k.quad([p[0] + 1.3, p[1], p[2]], [p[0] - 1.3, p[1], p[2]], [r[0] - 1.3, r[1], r[2]], [r[0] + 1.3, r[1], r[2]], flat(PURPLE, [0, 0, 0])); } });
  const say = (text: string, x: number, d: number, w: number, h: number, fg: Hex = INK): void => { k.sign({ at: [x, 1.36, z + d], rot: [-90, back ? -90 : 90, 0], size: [w, h], text, fg }); };
  if (back) { say('CHAPTER THE LAST', 112, 24, 21, 4.4, RED); say('IN WHICH EVERYBODY\nIS ALREADY HAPPY', 119.4, 24, 21, 6); say('THE CAT\nWITH NO NAME TAG', 112, -22, 22, 7, RED); say('AS ADMITTED BY ONE\nWHO WAS THERE', 122, -22, 21, 5.4); }
  else { say('CHAPTER ONE', 122, 24, 20, 4.4, RED); say('IN WHICH\nSOMEBODY GETS A CAT', 114.6, 24, 21, 6); say('THE CAT\nWITH NO NAME TAG', 121, -22, 22, 7, RED); say('AS TOLD BY ONE\nWHO WAS THERE', 111, -22, 20, 5.4); }
}

/** The gate over the finish line: a sheet with the title, held by two boots as tall as a door. */
function gate(k: TrackKit, back: boolean): void {
  const { z, line } = START, x = line + (back ? 3 : -3);
  k.group({ at: [x, 0, z], rot: 90 }, () => {
    for (const q of [-1, 1]) { cowboot(k, [q * 11.6, 0, 0], 11, q > 0 ? -28 : 28, q > 0 ? RED : TEAL, { solid: true }); k.cyl(0.7, 21.6, { ...flat(DARK, [q * 11.6, 0, 0.2], { sides: 8, r2: 0.55 }) }); k.deco(() => k.ball(1.1, flat(GOLD, [q * 11.6, 22, 0.2], { seg: 8 }))); }
    k.deco(() => { k.extrude([[-14, 13], [14, 13], [15.4, 16.6], [14, 20.4], [6.5, 21.4], [0, 23.4], [-6.5, 21.4], [-14, 20.4], [-15.4, 16.6]], 0.6, flat(CREAM, [0, 0, 0.6])); k.extrude([[-14.5, 12.5], [14.5, 12.5], [16, 16.6], [14.5, 20.9], [6.7, 21.9], [0, 24], [-6.7, 21.9], [-14.5, 20.9], [-16, 16.6]], 0.4, flat(RUST, [0, 0, 0.2])); });
    for (const [q, r] of [[1, 0], [-1, 180]] as const) k.sign({ at: [0, 17, q * 0.96 + (q < 0 ? (back ? 0.9 : 0.98) : 0)], rot: r, size: [back ? 20 : 25, 6.2], text: q > 0 ? (back ? 'NOW THE TRUTH' : 'ONCE UPON A TAIL') : back ? 'THE TAIL END' : 'TELL IT AGAIN', fg: back && q < 0 ? CREAM : RUST });
  });
  // the line: a chequered one, printed
  k.deco(() => { for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) k.box(1.5, 0.03, 2, { ...flat((i + j) % 2 ? CREAM : INK, [line + 0.75 - j * 1.5, U + 0.02, z - 7 + i * 2]) }); });
}

/** A riding boot of any height, its heel at the back, its toe towards +z. The base of the shaft stands over the origin. */
export function cowboot(k: TrackKit, at: V3, h: number, rot: number, c: Hex, o: { solid?: boolean; mat?: string; trim?: Hex; spur?: boolean; shaft?: boolean } = {}): void {
  const s = h / 11, solid = o.solid ?? false, mat = o.mat ?? 'paint', trim = o.trim ?? GOLD;
  k.group({ at, rot, scale: s }, () => {
    if (o.shaft ?? true) k.lathe([[2.5, 1], [2.55, 4], [2.75, 7], [3.3, 11], [2.95, 11], [2.4, 7.4], [0, 7]], { mat, tint: c, at: [0, 0, 0], sides: 18, solid });
    k.tube([[0, 3, -1.1], [0, 2.7, 1.6], [0, 2.1, 4.6], [0, 1.7, 7]], (t) => 2.55 - 1.25 * t * t, { mat, tint: c, at: [0, 0, 0], sides: 12, solid }); k.ball(1.32, { mat, tint: c, at: [0, 1.7, 7], seg: 10, solid });
    // sole and heel
    k.extrude([[-1.8, -2.4], [1.8, -2.4], [2.5, 0.4], [2.6, 3.6], [1.5, 7.6], [0, 9], [-1.5, 7.6], [-2.6, 3.6], [-2.5, 0.4]].map(([x, y]): [number, number] => [x, -y]), 0.62, { ...flat('#4a2a24', [0, 0.75, 0]), rot: [-90, 0, 0], solid }); k.box(3.5, 1.3, 2.6, { ...flat('#4a2a24', [0, -0.4, -1.3]), solid });
    k.deco(() => {
      k.torus(3.12, 0.3, flat(trim, [0, 11, 0], { seg: 18, sides: 6 })); for (const q of [-1, 1]) { k.tube([[q * 1.2, 10.4, 2.9], [q * 2.2, 8.8, 1.9], [q * 0.5, 7, 2.6], [q * 1.9, 5.2, 1.9]], 0.17, { ...flat(trim, [0, 0, 0]), sides: 4 }); k.box(0.35, 2.4, 1.1, flat(trim, [q * 3.3, 9.6, 0])); }
      k.tube([[-2.2, 1.9, 2.4], [-1.4, 3.6, 3.4], [0, 4.4, 3.2], [1.4, 3.6, 3.4], [2.2, 1.9, 2.4]], 0.18, { ...flat(trim, [0, 0, 0]), sides: 4 });
      if (o.spur ?? true) { k.tube([[-2.6, 2.4, 0], [0, 2.4, -2.9], [2.6, 2.4, 0]], 0.24, { ...flat('#d8dfe8', [0, 0, 0]), sides: 5 }); k.extrude(star(1.35, 0.6, 8), 0.24, { ...flat(GOLD, [0, 2.4, -4]), rot: 90 }); }
    });
  });
}
export const star = (R: number, r: number, n: number): [number, number][] => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n; return [Math.sin(a) * (i % 2 ? r : R), Math.cos(a) * (i % 2 ? r : R)]; });

/** The mill, with ears. The inheritance: the eldest gets the mill, the second one the mule, and the youngest looks at a cat. */
function mill(k: TrackKit): void {
  const e = new Euler(), at: V3 = [50, 0, 229];
  k.group({ at, rot: 152 }, () => {
    k.cyl(9.5, 21, { ...flat('#fff0d4', [0, 0, 0], { sides: 14, r2: 6.8 }) }); k.cyl(9.9, 3, { mat: 'rock', at: [0, -0.4, 0], r2: 9.5, sides: 14, solid: false }); k.deco(() => {
      k.lathe([[7.9, 0], [7.4, 2.4], [5.2, 5.4], [0, 7.4]], { mat: 'tiles', at: [0, 20.8, 0], sides: 14 }); k.torus(7.3, 0.4, flat(WOOD, [0, 20.8, 0], { seg: 16, sides: 5 }));
      for (const q of [-1, 1]) { k.cone(2.3, 4.6, { ...flat(RUST, [q * 4.4, 24.6, 1.4], { sides: 6 }), rot: [0, 0, -q * 16] }); k.cone(1.4, 3, { ...flat('#ffb9a0', [q * 4.45, 25, 2.5], { sides: 6 }), rot: [8, 0, -q * 16] }); }
      for (const [x, y, w] of [[-3.4, 9.6, 1.9], [3.4, 9.6, 1.9], [0, 15.4, 1.6]] as const) { const r = 9.1 - y * 0.13; k.box(w + 0.8, w + 1.4, 0.4, flat(WOOD, [x, y - 0.4, Math.sqrt(r * r - x * x)])); k.box(w, w + 0.6, 0.3, { mat: 'glow', tint: '#ffd98a', at: [x, y, Math.sqrt(r * r - x * x) + 0.15] }); }
      k.box(4.4, 6.6, 0.8, flat(DARK, [0, 0, 9])); k.box(3.6, 5.8, 0.4, flat(TEAL, [0, 0, 9.4]));
    });
  });
  const dir = ((152 * Math.PI) / 180), hub: V3 = [at[0] + Math.sin(dir) * 8.6, 21.6, at[2] + Math.cos(dir) * 8.6];
  k.mover('sails', { solid: false, motion: (t, p, q) => { p.set(...hub); q.setFromEuler(e.set(0, dir, t * 0.55, 'YXZ')); }, build: () => {
    k.cyl(0.9, 2.6, { ...flat(DARK, [0, 0, -1.4], { sides: 8 }), rot: [90, 0, 0] }); for (let i = 0; i < 4; i++) k.group({ rot: [0, 0, i * 90] }, () => { k.box(0.5, 17, 0.4, flat(DARK, [0, 0, 0.6])); k.box(3.6, 13.2, 0.16, { ...flat(i % 2 ? CREAM : '#ff9a76', [2, 3.2, 0.7]) }); for (let j = 0; j < 5; j++) k.box(4, 0.28, 0.3, flat(DARK, [1.9, 3.4 + j * 3.1, 0.75])); });
  } });
  // three brothers, one mule, one cat
  const son = (n: string, x: number, z: number, rot: number, size: number, base: Hex, second: Hex, scarf: Hex, act: 'talk' | 'point' | 'stand'): void => void k.star(n, { size: 1, chonk: 1.1, legs: 1, head: 1.1, ears: 1, earFold: 0, snout: 0.95, tail: 0.9, tailFluff: 1, fluff: 0.3, coat: { pattern: 'tabby', base, second, belly: '#fff0d8' }, eyes: { left: '#6fc26a' }, nose: '#d9788a', quirks: ['upright'], accessory: 'scarf', accessoryColor: scarf }, { at: [x, 0.05, z], rot, scale: size, act });
  son('eldest', 57, 210.6, 160, 2.7, '#e8a04a', '#b8621e', BLUE, 'talk'); son('second', 66, 211.6, 175, 2.4, '#c9a27a', '#7a4a34', GREEN, 'point'); son('youngest', 74.4, 208.6, 205, 2.0, '#f2d0a0', '#c98a5a', RED, 'stand');
  mule(k, [64.6, 0, 217.4], 205);
  k.star('cat1', 'noname', { at: [78.6, 0.05, 206.4], rot: 235, scale: 2.0, act: 'tiphat' });
  leaf(k, TALE.mill, { at: [64, 0, START.z], rot: -90, s: 48 });
  poles(k, [40, 0, 208.4], [22, 0, 209.6]); poles(k, [84, 0, 212], [76, 0, 222]); post(k, [36, 0, 206.2], 90, 'MILL (taken)\nMULE (taken)\nCAT', { w: 7.6, h: 4.4, up: 3 });
}

/** The second son's share. He holds an opinion. */
function mule(k: TrackKit, at: V3, rot: number): void {
  const c: Hex = '#a5877a', d: Hex = '#6e564f'; k.group({ at, rot, scale: 1.25 }, () => k.deco(() => {
    k.ball(2.3, { ...flat(c, [0, 4.6, 0], { seg: 11 }), scale: [0.86, 0.88, 1.45] }); for (const [x, z] of [[-1, 2], [1, 2], [-1, -2], [1, -2]] as const) { k.cyl(0.42, 3.6, flat(c, [x, 0.4, z], { sides: 7 })); k.cyl(0.5, 0.7, flat(d, [x, 0, z], { sides: 7 })); }
    k.tube([[0, 5.4, 2.4], [0, 7, 3.8], [0, 7.8, 4.6]], (t) => 1.15 - 0.2 * t, { ...flat(c, [0, 0, 0]), sides: 8 }); k.ball(1.25, { ...flat(c, [0, 8, 5.4], { seg: 9 }), scale: [0.85, 0.85, 1.35] }); k.ball(0.95, flat('#e2cfc0', [0, 7.4, 6.8], { seg: 8 }));
    for (const q of [-1, 1]) { k.cone(0.42, 2.6, { ...flat(c, [q * 0.6, 8.7, 4.7], { sides: 6 }), rot: [-8, 0, -q * 22] }); k.ball(0.34, flat('#ffffff', [q * 0.9, 8.4, 6], { seg: 7 })); k.box(0.7, 0.22, 0.4, flat(d, [q * 0.92, 8.6, 6.05])); k.ball(0.17, flat(INK, [q * 1.12, 8.32, 6.2], { seg: 5 })); }
    k.tube([[0, 5.4, -3], [0, 4.4, -3.9], [0.4, 2.8, -4.1]], 0.2, { ...flat(d, [0, 0, 0]), sides: 5 }); k.ball(0.5, flat(d, [0.4, 2.6, -4.1], { seg: 6 })); k.box(3, 0.4, 2.6, flat(RED, [0, 6.4, 0])); for (const q of [-1, 1]) k.box(0.3, 2, 2.6, flat(RED, [q * 1.85, 4.7, 0]));
  })); k.blocker(4, 8, 7, { at, rot });
}

/** Where it is told: a porch, a rocking chair, a lamp, three kittens who know it by heart, and a pair of boots that nobody asks about. */
function porch(k: TrackKit): void {
  const e = new Euler(), P: V3 = [98, 0, 168.4], rot = 18;
  k.group({ at: P, rot }, () => {
    k.box(24, 1.5, 11, { mat: 'planks' }); k.box(24, 13, 1.2, { ...flat('#e8b06a', [0, 1.5, -5.4]) });
    k.deco(() => {
      for (let i = 0; i < 6; i++) k.box(24.1, 0.2, 0.16, flat('#b97f44', [0, 3.2 + i * 2, -4.8])); for (const x of [-11.2, -3.8, 3.8, 11.2]) k.cyl(0.42, 11.2, flat(CREAM, [x, 1.5, 5], { sides: 7 })); k.box(24.6, 0.7, 0.8, flat(CREAM, [0, 12.2, 5]));
      k.box(27, 0.5, 13.6, { mat: 'tiles', at: [0, 13.2, 0.4], rot: [12, 0, 0] }); k.box(4, 7.6, 0.3, flat(TEAL, [7.4, 1.5, -4.7])); k.ball(0.25, flat(GOLD, [8.8, 5, -4.4], { seg: 6 })); k.box(5, 4.4, 0.3, { mat: 'glow', tint: '#ffd98a', at: [-7.4, 5, -4.7] }); k.box(5.8, 0.4, 0.5, flat(CREAM, [-7.4, 4.6, -4.6])); k.box(0.3, 4.4, 0.4, flat(CREAM, [-7.4, 5, -4.6]));
      k.box(6, 0.8, 2.2, flat(WOOD, [0, 0, 6.6]));
    });
    // his boots, his hat on a nail. He says they belong to somebody he knew
    cowboot(k, [5.2, 1.6, 2.6], 3.4, 30, RUST); cowboot(k, [7.6, 1.6, 2.3], 3.4, 12, RUST); k.deco(() => k.group({ at: [2.8, 8.2, -4.4], rot: [68, 0, 0], scale: 1.5 }, () => hat(k, RUST)));
    k.sign({ at: [0, 11, 5.5], size: [12, 1.7], text: 'TOLD DAILY. ALL TRUE', fg: RUST });
    for (const [x, z, y, c] of [[-6.4, 4, 190, 2], [-2.6, 4.2, 178, 6], [0.4, 3.6, 170, 9]] as const) k.spectator([x, 1.52, z], y, { coat: c, pose: c === 6 ? 'loaf' : 'sit' });
  });
  const r = (rot * Math.PI) / 180, w: V3 = [P[0] + Math.sin(r) * -0.8 - Math.cos(r) * 3, 1.5, P[2] + Math.cos(r) * -0.8 + Math.sin(r) * 3];
  k.mover('rocker', { solid: false, motion: (t, p, q) => { const a = 0.17 * Math.sin(t * 1.9); p.set(w[0], w[1], w[2]); q.setFromEuler(e.set(a, r, 0, 'YXZ')); }, build: () => {
    for (const q of [-1, 1]) { k.tube([[q * 1.7, 0.75, -2.7], [q * 1.7, 0.18, -1], [q * 1.7, 0.18, 1], [q * 1.7, 0.75, 2.7]], 0.2, { ...flat(DARK, [0, 0, 0]), sides: 5 }); for (const z of [-1.5, 1.5]) k.cyl(0.18, 3.4, flat(DARK, [q * 1.7, 0.2, z], { sides: 5 })); k.box(0.5, 0.25, 3.8, flat(WOOD, [q * 1.7, 3.5, 0])); }
    k.box(3.8, 0.35, 3.4, flat(WOOD, [0, 1.6, 0])); k.box(3.8, 6.2, 0.3, { ...flat(WOOD, [0, 1.8, -1.7]), rot: [-10, 0, 0] }); k.box(3.5, 0.3, 3, flat(PURPLE, [0, 1.95, 0.1]));
    k.star('oldtimer', { size: 1.02, chonk: 1.06, legs: 0.95, head: 1.2, ears: 1.35, earFold: 0, snout: 0.98, tail: 1.2, tailFluff: 0.8, fluff: 0.5, coat: { pattern: 'ticked', base: '#cfc3b4', second: '#8f8478', belly: '#f7f2e8', socks: '#f7f2e8', third: '#a89c8e' }, eyes: { left: '#8fd06a', sleepy: 0.55 }, nose: '#a8604c', quirks: ['cowlick'], accessory: 'glasses', accessoryColor: '#8a6a3a' }, { at: [0, 2.25, 0], scale: 2.3, act: 'talk' });
  } });
}

/** A hat with holes for the ears; its brim lies on the origin. */
export function hat(k: TrackKit, c: Hex, band: Hex = GOLD): void { k.lathe([[0, 0], [2.1, 0.02], [2.5, 0.35], [2.2, 0.3], [1.2, 0.2], [1.05, 1.4], [0.7, 1.75], [0, 1.45]], { ...flat(c, [0, 0, 0]), sides: 14 }); k.cyl(1.2, 0.36, flat(band, [0, 0.22, 0], { sides: 12 })); }

// --------------------------------------------------------------------------------------------------------- boot street

type Top = 'step' | 'arch' | 'ears' | 'gable' | 'flat' | 'scroll';
/** The outline of a false front, w wide and h high to its shoulders. */
const parapet = (w: number, h: number, top: Top): [number, number][] => {
  const a = w / 2, up: [number, number][] = { step: [[a, h], [a * 0.6, h], [a * 0.6, h + 2.4], [-a * 0.6, h + 2.4], [-a * 0.6, h], [-a, h]], arch: [[a, h], ...Array.from({ length: 9 }, (_, i): [number, number] => { const t = (i / 8) * Math.PI; return [Math.cos(t) * a * 0.72, h + 0.4 + Math.sin(t) * 3.4]; }), [-a, h]], ears: [[a, h], [a, h + 4.2], [a * 0.5, h + 0.7], [-a * 0.5, h + 0.7], [-a, h + 4.2], [-a, h]], gable: [[a, h], [0, h + 4.6], [-a, h]], flat: [[a, h + 1], [-a, h + 1]], scroll: [[a, h], [a, h + 1.6], [a * 0.7, h + 1.8], [a * 0.5, h + 0.9], [a * 0.36, h + 2.9], [0, h + 3.8], [-a * 0.36, h + 2.9], [-a * 0.5, h + 0.9], [-a * 0.7, h + 1.8], [-a, h + 1.6], [-a, h]] }[top] as [number, number][];
  return [[-a, 0], [a, 0], ...up];
};
interface House { s: number; side: number; w: number; h: number; c: Hex; trim: Hex; top: Top; sign: string; note?: string; more: [string, string]; fg?: Hex }
const HOUSES: House[] = [
  { s: 9, side: -15.6, w: 17, h: 12, c: '#7fc4c0', trim: CREAM, top: 'arch', sign: 'SHERIFF', note: 'NAPPING', more: ['DEPUTY SHERIFFS', 'ALSO NAPPING'] },
  { s: 27.4, side: -15.6, w: 17.4, h: 14, c: '#f2c45a', trim: RUST, top: 'ears', sign: 'HATS', note: 'EAR HOLES INCLUDED', more: ['TALL HATS', 'HATS FOR HATS'] },
  { s: 45.6, side: -15.6, w: 17, h: 12.6, c: '#e8866a', trim: CREAM, top: 'step', sign: 'DOCTOR', note: '9 VISITS PER CUSTOMER', more: ['UNDERTAKER', 'DOCTOR AGAIN'] },
  { s: 64, side: -15.6, w: 18, h: 15, c: '#8a78c8', trim: GOLD, top: 'scroll', sign: 'GRAND HOTEL', note: 'BOXES WITH BATH', more: ['GRANDER HOTEL', 'GRANDEST'] },
  { s: 82.6, side: -15.6, w: 17, h: 12, c: '#9fc07a', trim: CREAM, top: 'gable', sign: 'BANK', note: 'WE BURY IT FOR YOU', more: ['BIGGER BANK', 'IT IS ALL TREATS'] },
  { s: 11, side: 16, w: 15.4, h: 13, c: '#ffd9a0', trim: TEAL, top: 'step', sign: 'TELEGRAPH', note: 'WALK YOUR OWN MESSAGE', more: ['LONG MESSAGES', 'VERY LONG ONES'] },
  { s: 29, side: 20.4, w: 17, h: 14, c: '#d8695a', trim: CREAM, top: 'gable', sign: 'LACES', note: 'NOT FOR EATING', more: ['STRING', 'MORE STRING'] },
  { s: 47.6, side: 20.4, w: 17, h: 16, c: '#6fa8d8', trim: CREAM, top: 'arch', sign: 'LEFT BOOTS', note: 'RIGHT ONES THURSDAY', more: ['BOOTS', 'STILL ONLY LEFT'] },
  { s: 93, side: 16, w: 21, h: 14, c: '#c4552f', trim: GOLD, top: 'scroll', sign: 'SALOON', note: 'MILK. ONLY MILK', more: ['BIG MILK', 'ALL THE MILK'], fg: CREAM },
];

function house(k: TrackKit, h: House, i: number): void {
  const p = street(h.s, h.side), a = h.w / 2, s = S0 + h.s;
  popup(k, `front${i}`, { at: p.at, rot: p.rot, s: s - 14, delay: (i % 3) * 3, build: () => {
    k.extrude(parapet(h.w, h.h, h.top), 0.7, flat(h.c, [0, 0, 0])); k.extrude(parapet(h.w + 0.9, h.h + 0.5, h.top), 0.3, flat(h.trim, [0, 0, -0.45]));
    for (let y = 1.2; y < h.h - 4.6; y += 1.5) k.box(h.w - 0.1, 0.16, 0.1, { mat: 'paint', tint: h.trim, at: [0, y, 0.36] });
    const door = i % 2 ? -a * 0.45 : a * 0.42; k.box(4.2, 7.2, 0.3, flat(h.trim, [door, 0, 0.42])); if (h.sign === 'SALOON') for (const q of [-1, 1]) k.box(1.6, 3.4, 0.25, { ...flat(WOOD, [door + q * 0.9, 1.8, 0.75]), rot: q * 14 }); else k.box(3.2, 6.4, 0.3, flat(DARK, [door, 0, 0.5]));
    for (const x of [door > 0 ? -a * 0.55 : a * 0.5]) { k.box(5.4, 4.6, 0.3, flat(h.trim, [x, 2.3, 0.42])); k.box(4.6, 3.8, 0.3, { mat: 'glow', tint: '#ffe2a0', at: [x, 2.7, 0.5] }); k.box(0.24, 3.8, 0.3, flat(h.trim, [x, 2.7, 0.6])); k.box(4.6, 0.24, 0.3, flat(h.trim, [x, 4.5, 0.6])); }
    k.box(h.w - 0.4, 0.3, 3.2, { ...flat(h.trim, [0, 7.9, 1.7]), rot: [10, 0, 0] }); for (const q of [-1, 1]) k.cyl(0.24, 7.9, flat(h.trim, [q * (a - 0.7), 0, 3], { sides: 6 }));
    k.box(h.w - 2.4, 3.3, 0.24, flat(h.fg ? DARK : CREAM, [0, h.h - 3.5, 0.44])); k.sign({ at: [0, h.h - 1.85, 0.6], size: [h.w - 3.4, 2.6], text: h.sign, fg: h.fg ?? INK }); if (h.note) k.sign({ at: [door > 0 ? -a * 0.55 : a * 0.5, 7.2 + 1.7, 0.42], size: [Math.min(9, h.w * 0.6), 0.9], text: h.note, fg: h.fg ?? INK });
    // the other side: card, a prop, and what the carpenter wrote on it
    for (const q of [-1, 1]) { k.box(0.4, h.h, 0.3, flat(WOOD, [q * a * 0.6, 0, -0.75])); k.box(0.4, h.h * 0.85, 0.4, { ...flat(WOOD, [q * a * 0.6, 0, -3.4]), rot: [21, 0, 0] }); } k.sign({ at: [0, h.h * 0.55, -0.62], rot: 180, size: [h.w - 5, 2.4], text: i % 2 ? 'THIS SIDE BACK' : `HOUSE ${i + 1}. DO NOT LEAN`, fg: WOOD });
  } });
  // what grows out of it the second and the third time it is told
  const at = p.at, yaw = (p.rot * Math.PI) / 180, e = new Euler(), g = [7.5, 8.5];
  k.mover(`more${i}`, { solid: false, motion: (_t, q, r, c) => { const x = spring(page(c, LAP, s - 20, 2, 26)), y = spring(page(c, LAP, s - 20, 3, 26)); q.set(at[0] - Math.sin(yaw) * 0.95, x <= 0 ? -60 : h.h - 17.6 + x * g[0] + y * g[1], at[2] - Math.cos(yaw) * 0.95); r.setFromEuler(e.set(0, yaw, 0)); }, build: () => {
    const w = h.w * 0.82, b = w / 2; k.box(w, 17, 0.5, flat(h.trim, [0, 0, 0])); k.extrude([[-b, 0], [b, 0], [b + 0.6, 0.5], [0, 2.8], [-b - 0.6, 0.5]], 0.6, flat(h.c, [0, 17, 0]));
    for (const [y, text] of [[12.2, h.more[0]], [4, h.more[1]]] as const) { k.box(w - 1, 4.6, 0.2, flat(h.c, [0, y - 1.6, 0.28])); for (const q of [-1, 1]) { k.box(2.2, 3, 0.2, { mat: 'glow', tint: '#ffe2a0', at: [q * b * 0.6, y - 1, 0.42] }); } k.box(w - 1.4, 1.9, 0.2, flat(CREAM, [0, y + 2.7, 0.3])); k.sign({ at: [0, y + 3.65, 0.44], size: [w - 2, 1.5], text, fg: INK }); }
  } });
}

/** The shop where he got them. One climbs it at the back, looks down into it from the rim, and leaves by wire. */
function bootShop(k: TrackKit): void {
  const { at, rot } = street(BOOT.s, BOOT.side);
  k.group({ at, rot }, () => {
    k.cyl(5.4, BOOT.rim, { mat: 'leather', sides: 20, r2: 5.4 }); k.group({ scale: 1.64 }, () => cowboot(k, [0, 0, 0], 11, 0, '#d8492e', { shaft: false, solid: true, mat: 'leather' }));
    k.deco(() => {
      k.torus(5.45, 0.55, flat(GOLD, [0, BOOT.rim - 0.2, 0], { seg: 22, sides: 6 })); k.cyl(4.6, 0.1, flat(INK, [0, BOOT.rim + 0.02, 0], { sides: 18 }));
      for (const q of [-1, 1]) k.tube([[q * 1.6, 17, 5.3], [q * 3.6, 14.4, 4.4], [q * 0.8, 11.6, 5.5], [q * 3.2, 8.6, 4.6]], 0.28, { ...flat(GOLD, [0, 0, 0]), sides: 5 });
      k.box(3.6, 5.2, 0.8, { ...flat(DARK, [-3.2, 0, 7.4]), rot: -28 }); k.box(2.8, 4.4, 0.4, { mat: 'glow', tint: '#ffd98a', at: [-3.35, 0, 7.75], rot: -28 }); k.box(12.6, 3.4, 0.5, { ...flat(CREAM, [0, 12.4, 6.4]) }); k.box(13.2, 0.4, 0.8, flat(DARK, [0, 15.8, 6.4])); k.box(13.2, 0.4, 0.8, flat(DARK, [0, 12.1, 6.4]));
    });
    k.sign({ at: [0, 14.1, 6.7], size: [11.6, 2.8], text: 'BOOTS', fg: RUST });
    k.board({ at: [0, 10.6, 6.2], size: [8.4, 1.7], fg: CREAM, bg: DARK, words: (_t, c) => SIZES[telling(c, S0 + BOOT.s) - 1] }); k.deco(() => k.box(8.8, 2, 0.3, flat(DARK, [0, 9.6, 6])));
  });
  // four shoe boxes with the lid of one for a ramp
  { const a = street(46, BOOT.side - 6); k.group({ at: a.at, rot: STREET_YAW }, () => {
    for (const [i, c] of [TEAL, '#f2a03a', '#7a5ab8'].entries()) { const z = -7.34 + i * 7.33; k.box(7, 5, 7.33, { ...flat(c, [0, 0, z]) }); k.deco(() => { for (const q of [-1, 1]) k.box(0.2, 1.3, 7.4, flat(CREAM, [q * 3.52, 3.8, z])); }); k.sign({ at: [3.6, 2.1, z], rot: 90, size: [6, 2], text: ['LEFT', 'LEFT', 'LEFT'][i], fg: CREAM }); k.sign({ at: [-3.6, 2.1, z], rot: -90, size: [6, 2], text: `SIZE ${4 * 10 ** (i + 1)}`, fg: CREAM }); }
    k.wedge(7, 5, 13, { mat: 'planks', at: [0, 0, -17.5], surf: 'ramp' });
  }); }
}
const SIZES = [{ big: 'SIZE 4' }, { big: 'SIZE 40' }, { big: 'SIZE 4000' }];

/** What the second and the third telling put on the rock behind the shop: larger ones. */
function bigger(k: TrackKit): void {
  for (const [i, s, side, h, c] of [[2, 44, 66, 34, TEAL], [3, 90, 92, 62, '#f2a03a']] as const) { const p = street(s, side); popup(k, `boot${i}`, { at: [p.at[0], 26.6, p.at[2]], rot: p.rot + (i === 2 ? 50 : 66), s: 60 + (i - 1) * LAP, build: () => cowboot(k, [0, 0, 0], h, 0, c, { trim: CREAM }) }); }
}

/** Everything in the street that is not a house. */
function clutter(k: TrackKit): void {
  const P = (s: number, side: number, y = 0): V3 => { const q = street(s, side).at; return [q[0], y, q[2]]; };
  for (const q of [-1, 1]) for (const s of [16, 52, 88]) if (q < 0 || s === 88) lantern(k, P(s, q * 9.6), { rot: STREET_YAW + (q > 0 ? 180 : 0) + 90, light: s === 88 });
  // the boardwalk: drawn on, so that nobody trips
  for (const [side, a, b] of [[-11.4, 0, 92], [11.2, 0, 20], [11.8, 82, 104]] as const) { const m = P((a + b) / 2, side), l = b - a; k.deco(() => k.group({ at: m, rot: STREET_YAW }, () => k.box(5, 0.16, l, { mat: 'planks' }))); }
  for (const s of [20, 55, 74]) { const a = P(s - 3, -9), b = P(s + 3, -9); poles(k, a, b, { h: 2.4, tint: DARK }); }
  leaf(k, TALE.boots, { at: P(24, 3.2), rot: STREET_YAW, s: S0 + 24, w: 24, clear: 11.5 });
  k.star('cat2', 'noname', { at: P(60, 9.4, 0.05), rot: STREET_YAW + 200, scale: 2.4, act: 'point' });
  post(k, P(-2, -12), STREET_YAW + 180 - 14, 'BOOT STREET', { w: 9, bg: TEAL, fg: CREAM }); post(k, P(101, -12), STREET_YAW + 200, 'TRAIN\nTHIS WAY UP', { w: 8, h: 3.4, bg: RED, fg: CREAM });
}

// ------------------------------------------------------------------------------------------------------------- station

function station(k: TrackKit): void {
  const { x, foot, top, edge, y } = STATION;
  k.deco(() => {
    // what carries the ramp and the roof, and the house on the left
    for (let z = foot - 8; z > edge; z -= 9) { const h = z > top ? (y * (foot - z)) / (foot - top) : y; if (h < 2) continue; for (const q of [-1, 1]) k.cyl(0.6, h - 0.6, flat(CREAM, [x + q * 7, 0, z], { sides: 7 })); if (h > 6) for (const q of [-1, 1]) k.box(0.4, 0.4, 5.6, { ...flat(CREAM, [x + q * 7, h - 3, z + 2]), rot: [-40, 0, 0] }); }
    for (const q of [-1, 1]) { k.box(0.5, 0.9, top - edge + 1, flat(CREAM, [x + q * (W + 0.1), y - 0.75, (top + edge) / 2])); for (let i = 0; i < 9; i++) k.extrude([[-1.6, 0], [1.6, 0], [0, -1.7]], 0.3, { ...flat(i % 2 ? RED : CREAM, [x + q * (W + 0.45), y - 0.7, edge + 2 + i * 3.6]), rot: 90 }); }
  });
  k.group({ at: [x - 21, 0, 58], rot: 90 }, () => {
    k.box(30, 15, 14, { ...flat('#e8a04a', [0, 0, 0]) }); k.deco(() => {
      k.prism(33, 7, 17, { mat: 'tiles', at: [0, 15, 0], rot: 0 }); k.box(30.4, 1, 14.4, flat(CREAM, [0, 7.6, 0])); for (const q of [-1, 0, 1]) { k.box(5, 5, 0.4, flat(CREAM, [q * 9, 9.4, 7])); k.box(4, 4, 0.4, { mat: 'glow', tint: '#ffe2a0', at: [q * 9, 9.9, 7.1] }); }
      k.box(7, 7, 7, flat('#e8a04a', [0, 19, 1])); k.prism(9, 4, 9, { mat: 'tiles', at: [0, 26, 1] }); k.cyl(2.7, 0.4, { ...flat(CREAM, [0, 22.6, 4.7], { sides: 18 }), rot: [90, 0, 0] }); k.box(0.35, 2.1, 0.3, flat(INK, [0, 22.6, 5.2])); k.box(0.45, 1.5, 0.3, flat(INK, [0, 22.6, 5.3]));
    });
    k.sign({ at: [0, 13.6, 7.3], size: [22, 2.4], text: 'NOWHERE IN PARTICULAR', fg: INK }); k.sign({ at: [0, 20, 4.6], size: [6.4, 1.2], text: 'HIGH NOON (ALWAYS)', fg: INK });
  });
  leaf(k, TALE.train, { at: [x, y, 46], rot: 180, s: 280, w: 22, h: 6.4, clear: 9 });
  k.star('cat3', 'noname', { at: [x + 6, y + 0.05, 34], rot: 24, scale: 2.4, act: 'whip' });
  post(k, [x + 23, 0, 118], 70, 'LATE? FELL OFF?\nWALK BESIDE IT', { w: 9.6, h: 3.4, bg: '#8a5a3a', fg: CREAM }); post(k, [x - 12, 0, 101], -14, 'NOBODY HAS EVER\nSEEN THE ENGINE', { w: 10, h: 3.4 });
}

/** `back`: the book and the gate are read from the other side. */
export function town(k: TrackKit, back = false): void {
  book(k, back); gate(k, back); mill(k); porch(k); HOUSES.forEach((h, i) => house(k, h, i)); bootShop(k); bigger(k); clutter(k); station(k);
  for (const [x, z, kind, scale] of [[30, 172, 0, 1.1], [12, 166, 2, 1], [22, 216, 1, 1.2], [-14, 214, 0, 1.3], [-60, 196, 1, 1.2], [-98, 158, 0, 1.2], [-124, 122, 2, 1.1], [-82, 106, 1, 1], [146, 158, 1, 0.9], [78, 170, 2, 0.8], [206, 226, 0, 1.3]] as const) cactus(k, [x, 0, z], { kind, scale });
  for (const [x, z] of [[40, 166], [-20, 204], [-112, 134], [-122, 96], [-70, 118], [150, 150], [72, 160]] as const) { stone(k, [x, 0, z], { scale: k.rng.range(0.7, 1.4) }); tuft(k, [x + 4, 0, z + 3]); tuft(k, [x - 3, 0, z + 4]); }
}
