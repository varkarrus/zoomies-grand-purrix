// BARLEY THERE, part 4: everybody and everything that is there more than once. Cows, sheep, geese, hens, ducks, straw men, bales, churns, ears of barley, hop poles. All stand on y = 0 and look at +z.
import type { Hex, V3 } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';

const HIDE: Hex = '#fff6ea', PATCH: Hex = '#5a4038', WOOL: Hex = '#fffaf0', FACE: Hex = '#4a3b52', INK: Hex = '#2a1f3d', BEAK: Hex = '#ff9a2b', STRAW: Hex = '#e8bd55';

type Ball = (tint: Hex, id: number, p: V3, s: V3, rot?: Rot, mat?: string, seg?: number) => void;
/** Short words for round things and for sticks. */
export function shapes(k: TrackKit): { part: Ball; rod: (tint: Hex, id: number, p: V3, r: number, h: number, rot?: Rot, sides?: number) => void } {
  return { part: (tint, id, p, s, rot, mat = 'flat', seg = 10) => { k.ball(1, { mat, tint, id, at: p, scale: s, rot, seg, solid: false }); }, rod: (tint, id, p, r, h, rot, sides = 7) => { k.cyl(r, h, { mat: 'flat', tint, id, at: p, rot, sides, solid: false }); } };
}

/** A cow, 7 long, 6.4 high, her belly 2.2 above the grass. `hat` is for those who dress up. */
function cow(k: TrackKit, hide: Hex, patch: Hex): void {
  const { part, rod } = shapes(k); part(hide, 0.51, [0, 3.6, 0], [1.45, 1.4, 2.9], undefined, 'flat', 14);
  for (const [x, z] of [[-0.8, 1.7], [0.8, 1.7], [-0.8, -1.8], [0.8, -1.8]]) { rod(hide, 0.51, [x, 0.5, z], 0.34, 2.5); rod(INK, 0.52, [x, 0, z], 0.4, 0.55); }
  part(patch, 0.53, [1.02, 3.9, 0.6], [0.62, 0.85, 1.1]); part(patch, 0.53, [0.95, 3.5, -1.5], [0.6, 0.6, 0.75]); part(patch, 0.53, [-1.02, 3.9, -0.4], [0.62, 0.8, 1.2]); part(hide, 0.51, [0, 4.5, 2.7], [0.66, 0.8, 1]); rod(patch, 0.53, [0, 1.9, -2.9], 0.12, 2, [-14, 0, 0], 5); part('#ffb3b0', 0.55, [0, 2.3, -1.2], [0.6, 0.45, 0.6]);
  k.group({ at: [0, 5.2, 3.7], rot: [6, 22, 0] }, () => {
    part(hide, 0.51, [0, 0, 0], [0.8, 0.8, 1]); part('#f2a9a0', 0.55, [0, -0.3, 0.85], [0.66, 0.5, 0.5]); for (const s of [-1, 1]) { part(INK, 0.57, [s * 0.62, 0.22, 0.55], [0.12, 0.17, 0.14], undefined, 'gloss', 7); part('#a8606a', 0.56, [s * 0.26, -0.22, 1.3], [0.1, 0.13, 0.08], undefined, 'flat', 6); part(patch, 0.53, [s * 1.02, 0.25, -0.2], [0.5, 0.24, 0.16], [0, 0, s * 12], 'flat', 7); k.cone(0.15, 0.7, { mat: 'flat', tint: '#f0dfb8', id: 0.59, at: [s * 0.5, 0.65, -0.2], rot: [0, 0, -s * 20], sides: 6, solid: false }); }
    k.tube([[-0.5, -0.42, 1.2], [-1.3, -0.5, 1.5], [-1.9, -0.1, 1.6]], 0.05, { mat: 'flat', tint: '#7fae4e', sides: 4, solid: false }); // breakfast
  });
  k.torus(0.78, 0.17, { mat: 'flat', tint: '#c4204a', id: 0.61, at: [0, 4.1, 3], rot: [38, 0, 0], seg: 12, sides: 6, solid: false }); k.cone(0.42, 0.8, { mat: 'gloss', tint: '#e8b53a', id: 0.63, at: [0, 2.7, 3.5], sides: 9, solid: false });
  k.box(2.3, 2.6, 5.4, { mat: 'flat', at: [0, 2.4, 0], only: 'collision', surf: 'soft' }); // one may stand on her
}

/** `side` = 0 looks where it is going. 1 or -1: the head lies over that shoulder and looks back at whoever comes from behind. */
function sheep(k: TrackKit, side: 0 | 1 | -1 = 0): void {
  const { part, rod } = shapes(k); for (const [a, b, c, s] of [[0, 1.75, 0, 1], [0.42, 1.9, 0.62, 0.72], [-0.42, 1.95, 0.55, 0.72], [0.45, 1.85, -0.6, 0.76], [-0.45, 1.9, -0.65, 0.74], [0, 2.25, 0.1, 0.72], [0, 2.1, -0.95, 0.6], [0, 2.15, 0.9, 0.6]]) part(WOOL, 0.65, [a, b, c], [s, s, s], undefined, 'wool', 8);
  for (const [a, c] of [[-0.45, 0.7], [0.45, 0.7], [-0.45, -0.7], [0.45, -0.7]]) rod(FACE, 0.67, [a, 0, c], 0.15, 1.2, undefined, 5);
  k.group(side ? { at: [side * 1.2, 2.5, 0.8], rot: [6, side * 152, 0], scale: 1.12 } : { at: [0, 2.35, 1.62], rot: [20, 0, 0] }, () => { part(FACE, 0.67, [0, 0, 0], [0.36, 0.42, 0.55], undefined, 'flat', 8); part(WOOL, 0.65, [0, 0.38, -0.12], [0.38, 0.25, 0.36], undefined, 'wool', 6); for (const s of [-1, 1]) { part(FACE, 0.67, [s * 0.5, 0.16, -0.12], [0.3, 0.13, 0.12], undefined, 'flat', 6); part('#ffffff', 0.69, [s * 0.2, 0.12, 0.4], [0.1, 0.12, 0.08], undefined, 'flat', 6); part(INK, 0.7, [s * 0.2, 0.12, 0.47], [0.05, 0.07, 0.04], undefined, 'flat', 5); } });
}

function goose(k: TrackKit): void {
  const { part, rod } = shapes(k), W: Hex = '#ffffff'; part(W, 0.71, [0, 1, -0.1], [0.72, 0.56, 1]); for (const s of [-1, 1]) part('#e6e2ee', 0.72, [s * 0.46, 1.16, -0.25], [0.34, 0.42, 0.86], undefined, 'flat', 8); k.cone(0.3, 0.9, { mat: 'flat', tint: W, id: 0.71, at: [0, 1.1, -0.85], rot: [-50, 0, 0], sides: 7, solid: false });
  k.tube([[0, 1, 0.55], [0, 1.35, 0.85], [0, 1.85, 0.82], [0, 2.35, 0.78]], 0.17, { mat: 'flat', tint: W, id: 0.71, sides: 7, solid: false }); part(W, 0.71, [0, 2.5, 0.84], [0.3, 0.29, 0.38]); k.cone(0.17, 0.62, { mat: 'flat', tint: BEAK, id: 0.73, at: [0, 2.45, 1.1], rot: [90, 0, 0], sides: 7, solid: false });
  for (const s of [-1, 1]) { part(INK, 0.74, [s * 0.24, 2.6, 1], [0.06, 0.08, 0.06], undefined, 'flat', 5); k.box(0.34, 0.07, 0.03, { mat: 'flat', tint: INK, id: 0.74, at: [s * 0.2, 2.72, 1.06], rot: [0, s * 40, -s * 26], solid: false }); rod(BEAK, 0.73, [s * 0.25, 0, 0], 0.07, 0.6, undefined, 5); }
}

function hen(k: TrackKit, c: Hex): void {
  const { part, rod } = shapes(k); part(c, 0.21, [0, 0.72, 0], [0.42, 0.42, 0.58], undefined, 'flat', 8); part(c, 0.21, [0, 0.95, -0.52], [0.2, 0.34, 0.24], [-30, 0, 0], 'flat', 6); part(c, 0.21, [0, 1.25, 0.42], [0.2, 0.3, 0.2], undefined, 'flat', 7); part('#e0383e', 0.23, [0, 1.58, 0.42], [0.06, 0.15, 0.2], undefined, 'flat', 6); part('#e0383e', 0.23, [0, 1.1, 0.64], [0.06, 0.13, 0.07], undefined, 'flat', 5);
  k.cone(0.07, 0.26, { mat: 'flat', tint: BEAK, id: 0.24, at: [0, 1.3, 0.58], rot: [90, 0, 0], sides: 5, solid: false }); for (const s of [-1, 1]) { rod(BEAK, 0.24, [s * 0.14, 0, 0.05], 0.04, 0.4, undefined, 4); part(INK, 0.25, [s * 0.17, 1.33, 0.52], [0.04, 0.05, 0.04], undefined, 'flat', 4); }
}

function duck(k: TrackKit, c: Hex, head: Hex): void {
  const { part } = shapes(k); part(c, 0.31, [0, 0.42, 0], [0.5, 0.42, 0.8], undefined, 'flat', 8); part(c, 0.31, [0, 0.68, -0.72], [0.2, 0.16, 0.3], [30, 0, 0], 'flat', 6); part(head, 0.33, [0, 1.12, 0.5], [0.28, 0.3, 0.32], undefined, 'flat', 8); part(BEAK, 0.34, [0, 1.06, 0.86], [0.16, 0.07, 0.2], undefined, 'flat', 6); for (const s of [-1, 1]) part(INK, 0.35, [s * 0.22, 1.2, 0.66], [0.05, 0.07, 0.05], undefined, 'flat', 5);
}

/** A straw man on his pole, arms out. The real ones do not move. */
function strawMan(k: TrackKit): void {
  const { part, rod } = shapes(k), c: Hex = '#4b7fb8'; rod('#8a6248', 0.78, [0, 0, -0.3], 0.16, 5.4); k.box(5.2, 0.22, 0.22, { mat: 'flat', tint: '#8a6248', id: 0.78, at: [0, 4, -0.2], solid: false }); k.box(1.7, 2, 0.7, { mat: 'flat', tint: c, id: 0.79, at: [0, 2.6, 0], solid: false }); k.box(0.7, 0.7, 0.05, { mat: 'flat', tint: '#d8503f', id: 0.83, at: [-0.4, 3, 0.36], rot: [0, 0, 12], solid: false });
  for (const s of [-1, 1]) { k.box(1.6, 0.75, 0.6, { mat: 'flat', tint: c, id: 0.79, at: [s * 1.5, 3.72, 0], solid: false }); for (const a of [-24, 0, 24]) k.box(0.7, 0.08, 0.08, { mat: 'flat', tint: STRAW, id: 0.82, at: [s * 2.55, 4.05, 0], rot: [0, 0, a], solid: false }); part(INK, 0.8, [s * 0.27, 5.6, 0.72], [0.1, 0.13, 0.08], undefined, 'flat', 6); k.box(0.6, 1.6, 0.6, { mat: 'flat', tint: '#7d5a48', id: 0.79, at: [s * 0.44, 1.2, 0], solid: false }); }
  part('#f0d39a', 0.81, [0, 5.5, 0], [0.78, 0.82, 0.78]); k.tube([[-0.35, 5.25, 0.72], [0, 5.15, 0.78], [0.35, 5.25, 0.72]], 0.04, { mat: 'flat', tint: INK, sides: 4, solid: false }); rod('#c99a3f', 0.82, [0, 6.05, 0], 1.45, 0.12, [4, 0, 5], 14); k.cone(0.85, 1.4, { mat: 'flat', tint: '#d8ab4c', id: 0.82, at: [0, 6.1, 0], rot: [4, 0, 5], sides: 10, solid: false });
}

/** A clump of barley with its beards: 2.3 high. */
function ears(k: TrackKit): void {
  for (let i = 0; i < 5; i++) { const a = i * 2.4, r = 0.28 + 0.14 * i, x = r * Math.cos(a), z = r * Math.sin(a), h = 1.35 + 0.3 * Math.sin(i * 3.1), l = 7 + 5 * Math.sin(i * 1.9), c = i % 2 ? '#ffe08a' : '#f9cf63'; k.group({ at: [x, 0, z], rot: [l, a * 57, 0] }, () => { k.cyl(0.06, h, { mat: 'ears', tint: '#e6cb78', at: [0, 0, 0], sides: 3, open: true, solid: false, id: 0.4 }); k.ball(1, { mat: 'ears', tint: c, at: [0, h + 0.34, 0.07], scale: [0.2, 0.5, 0.17], rot: [16, 0, 0], seg: 5, solid: false, id: 0.4 }); for (const q of [-1, 1]) k.cone(0.07, 0.8, { mat: 'ears', tint: '#fff0b8', at: [q * 0.08, h + 0.6, 0.16], rot: [20, 0, -q * 13], sides: 3, solid: false, id: 0.4 }); }); }
}

/** A hop bine on its string, 13 high: green, with paper lanterns no larger than a thumb. `far` = for the rows further up the hill, with half the triangles. */
function bine(k: TrackKit, far = false): void {
  k.cyl(0.12, 13.4, { mat: 'flat', tint: '#d9b27a', sides: 5, solid: false, id: 0.43 });
  for (let i = 0; i < 9; i++) { const y = 0.9 + i * 1.4, a = i * 2.1, r = 1 - 0.35 * Math.abs(i / 9 - 0.45); k.ball(1, { mat: 'leaf', tint: i % 3 ? '#6fb04a' : '#8cc65a', at: [0.35 * Math.cos(a), y, 0.35 * Math.sin(a)], scale: [r, 0.86, r], rot: [18 * Math.sin(a), a * 57, 12], seg: far ? 5 : 6, solid: false, id: 0.44 }); if (!far && i > 2 && i % 3) k.ball(0.27, { mat: 'flat', tint: '#d6e88a', at: [0.95 * Math.cos(a + 0.9), y - 0.5, 0.95 * Math.sin(a + 0.9)], scale: [1, 1.35, 1], seg: 4, solid: false, id: 0.45 }); }
}

function churn(k: TrackKit): void { k.lathe([[0, 0], [0.8, 0], [0.86, 0.2], [0.86, 1.7], [0.5, 2.3], [0.5, 2.6], [0.68, 2.75], [0.68, 2.95], [0, 3.05]], { mat: 'gloss', tint: '#aeb8cc', sides: 12, id: 0.36 }); for (const y of [0.45, 1.5]) k.torus(0.87, 0.06, { mat: 'gloss', tint: '#7f8aa8', at: [0, y, 0], seg: 12, sides: 4, solid: false, id: 0.37 }); for (const s of [-1, 1]) k.torus(0.28, 0.07, { mat: 'gloss', tint: '#7f8aa8', at: [s * 0.72, 2.35, 0], rot: [90, 0, 0], seg: 8, sides: 4, solid: false, id: 0.37 }); }

export function beasts(k: TrackKit): void {
  k.prop('cow', () => cow(k, HIDE, PATCH)); k.prop('cow2', () => cow(k, '#c98a5c', HIDE)); k.prop('sheep', () => sheep(k)); k.prop('sheep left', () => sheep(k, 1)); k.prop('sheep right', () => sheep(k, -1)); k.prop('goose', () => goose(k)); k.prop('hen', () => hen(k, '#c9703c')); k.prop('hen2', () => hen(k, '#fff1dc')); k.prop('duck', () => duck(k, '#c9b8a4', '#2f8f6a')); k.prop('duckling', () => duck(k, '#ffd95a', '#ffe27a')); k.prop('straw man', () => strawMan(k));
  k.prop('bale', () => { k.cyl(2.2, 3.6, { mat: 'straw', at: [1.8, 2.2, 0], rot: [0, 0, 90], sides: 16, id: 0.75 }); for (const s of [-1, 1]) k.torus(1.5, 0.09, { mat: 'flat', tint: '#c99a3f', at: [s * 1.82, 2.2, 0], rot: [0, 0, 90], seg: 16, sides: 4, id: 0.77, solid: false }); });
  k.prop('block', () => { k.box(3.4, 2, 2.2, { mat: 'straw', id: 0.75 }); for (const x of [-0.9, 0.9]) k.box(0.12, 2.06, 2.26, { mat: 'flat', tint: '#b8503f', at: [x, -0.02, 0], id: 0.76, solid: false }); });
  k.prop('ears', () => ears(k), { shadow: false }); k.prop('bine', () => bine(k)); k.prop('bine far', () => bine(k, true)); k.prop('churn', () => churn(k));
}
