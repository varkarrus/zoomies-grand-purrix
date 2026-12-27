// WASHDAY HEIGHTS, part 10: the top in its Sunday best. Gardens and a donkey under the ridge, the bell tower inside and out, what one sees from the air, and the Mayor himself. Nothing in here is solid.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { AXIS } from './washday_low.ts';
import { BELFRY, FORE, TOWER, onRidge, pantsPath } from './washday_top.ts';
import { CREAM, GOLD, GREEN, INK, IRON, RAD, RED, SKY, WHITE, YELLOW, arc, flat, pose, rind } from './washday_town.ts';
import { COBALT, MAGENTA, frieze, polar, round } from './washday_trim.ts';

export function dressTop(k: TrackKit): void { k.deco(() => { gardens(k); donkey(k); outside(k); inside(k); belfry(k); air(k); theMayor(k); }); }

const clamp = (x: number): number => Math.max(0, Math.min(1, x)), smooth = (x: number): number => { const u = clamp(x); return u * u * (3 - 2 * u); };
/** Height of the kitchen gardens (and of the mule track, `mule` = true) beside the ridge at heading d. */
const lev = (d: number, mule = false): number => 38.6 + clamp((d - 88) / 50) * 7.9 + (mule ? clamp((d - 130) / 9) * 4.3 + 0.3 : 0);
const spot = (az: number, r: number, y: number): V3 => polar(TOWER, az, r, y);

// ------------------------------------------------------------------------------------------------------------- gardens

export function gardens(k: TrackKit): void {
  k.prop('salad', () => { k.ball(0.78, { mat: 'leafy', tint: '#d8ffb0', at: [0, 0.3, 0], seg: 6, scale: [1, 0.72, 1] }); k.ball(0.42, { mat: 'leafy', tint: '#ffffc8', at: [0.05, 0.72, 0], seg: 5 }); }, { shadow: false });
  k.prop('radicchio', () => { k.ball(0.78, { mat: 'boug', tint: '#b478d8', at: [0, 0.3, 0], seg: 6, scale: [1, 0.72, 1] }); k.ball(0.42, { mat: 'boug', tint: '#ffc8ff', at: [0.05, 0.72, 0], seg: 5 }); }, { shadow: false });
  k.prop('sunny', () => { k.cone(0.13, 4.4, { ...flat('#5f9f4a', [0, 0, 0]), sides: 3 }); for (const q of [-1, 1]) k.quad([0, 1.5, 0], [q * 1.1, 2, 0.3], [q * 1.3, 2.6, 0.2], [0, 2.1, 0], { mat: 'feather', tint: '#6fb455' }); k.group({ at: [0, 4.5, 0.1], rot: [-8, 0, 0] }, () => { k.extrude(Array.from({ length: 16 }, (_, i): [number, number] => { const a = (i * Math.PI) / 8, r = i % 2 ? 0.86 : 1.3; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.12, flat('#ffc62e', [0, 0, 0])); k.cyl(0.62, 0.16, { ...flat('#6a4028', [0, 0, 0.02], { rot: [90, 0, 0] }), sides: 9 }); for (const q of [-0.2, 0.2]) k.ball(0.09, { ...flat(INK, [q, 0.12, 0.2]), seg: 5 }); }); }, { shadow: false });
  // rows, because Nonna's brother has a ruler
  for (const [r, a, b, step] of [[89, 92, 101, 1.7], [86, 92, 107, 1.7], [83, 91, 107, 1.8], [89, 111, 122, 1.7], [86, 110, 124, 1.7], [83, 110, 142, 1.8], [80, 112, 142, 1.8], [88.6, 126, 136, 1.7], [86, 126, 143, 1.7]]) for (let d = a; d < b; d += step) k.place(Math.round(r) % 2 ? 'salad' : 'radicchio', { at: onRidge(d, lev(d) - 0.05, r), rot: d * 31, scale: 0.9 + 0.2 * Math.abs(Math.sin(d * 3)), solid: false });
  for (let i = 0; i < 26; i++) { const d = 91 + (i % 13) * 1.32, r = 70.5 - 3 * Math.floor(i / 13); k.place('sunny', { at: onRidge(d, lev(d) - 0.1, r), rot: d - 90 + 14 * Math.sin(i * 5), scale: 0.86 + 0.24 * Math.abs(Math.sin(i * 2.3)), solid: false }); } // they turn to the race, not to the sun
  for (const [r, a, b] of [[73.4, 113, 141], [69, 113, 142], [64.6, 114, 143], [55, 113, 145], [50.6, 112, 146]]) { // vines
    const pts = Array.from({ length: 9 }, (_, i) => { const d = a + ((b - a) * i) / 8; return { p: onRidge(d, lev(d), r) }; }); k.sweep(pts, [[-0.35, 0.7], [-0.95, 1.6], [-0.6, 2.7], [0.6, 2.8], [0.95, 1.6], [0.35, 0.7]], { mat: 'leafy', smooth: true, caps: true });
    for (let i = 0; i <= 8; i++) { const d = a + ((b - a) * i) / 8, p = onRidge(d, lev(d), r); k.cone(0.2, 3.3, { mat: 'bark', at: p, sides: 4 }); const q = onRidge(d + 1.3, lev(d) + 1.5, r + 0.95); if (i < 8) for (const [x, y, s] of [[0, 0, 0.42], [0.3, -0.45, 0.34], [-0.1, -0.8, 0.26]]) k.ball(s, { ...flat(i % 3 ? '#7a4aa8' : '#a8c84a', [q[0] + x, q[1] + y, q[2]]), seg: 5 }); }
  }
  { // the Mayor's deputy
    const d = 109, p = onRidge(d, lev(d), 76.5); k.group({ at: p, rot: d - 90, scale: 1.25 }, () => { k.box(0.24, 6, 0.24, { mat: 'wood', at: [0, 0, 0] }); k.box(4.6, 0.22, 0.22, { mat: 'wood', at: [0, 4, 0] }); k.cone(1.15, 2.7, { ...flat('#3a3358', [0, 1.9, 0]), sides: 9 }); for (const q of [-1, 1]) { k.cyl(0.42, 1.9, { ...flat('#3a3358', [q * 0.35, 4.05, 0], { rot: [0, 0, q * -94] }), r2: 0.5, sides: 7 }); for (let i = 0; i < 4; i++) k.box(0.07, 0.7, 0.07, flat(YELLOW, [q * 2.35, 3.95, 0], { rot: [i * 40, 0, q * (-70 - i * 14)] })); }
      k.ball(0.75, { ...flat('#ffe2a8', [0, 5.1, 0]), seg: 9 }); for (const q of [-1, 1]) { k.box(0.34, 0.08, 0.06, flat(INK, [q * 0.28, 5.28, 0.7], { rot: [0, 0, 45] })); k.box(0.34, 0.08, 0.06, flat(INK, [q * 0.28, 5.28, 0.71], { rot: [0, 0, -45] })); k.cone(0.2, 0.95, { ...flat(INK, [q * 0.1, 4.84, 0.72], { rot: [0, 0, q * -104] }), sides: 5 }); } hat(k, 5.6, 0.82); for (const q of [-1.6, 1.7]) { k.ball(0.36, { ...flat(INK, [q, 4.5, 0], { scale: [0.8, 0.9, 1.3] }), seg: 7 }); k.ball(0.23, { ...flat(INK, [q, 4.92, 0.34]), seg: 6 }); k.cone(0.09, 0.34, { ...flat(YELLOW, [q, 4.9, 0.5], { rot: [95, 0, 0] }), sides: 4 }); }
    }); k.sign({ at: [p[0] - Math.cos(d * RAD) * 1.7, p[1] + 2.9, p[2] + Math.sin(d * RAD) * 1.7], rot: d - 90, size: [4.4, 1.4], text: 'DEPUTY', fg: INK, bg: '#fff6de', font: 'serif' }); }
  // the slope above the mule track: lavender in rows, bees
  for (const r of [119.4, 122.6, 125.8, 129]) k.sweep(Array.from({ length: 10 }, (_, i) => { const d = 98 + i * 3.4; return { p: onRidge(d, lev(d) + (r - 100 < 22 ? 1.4 + (r - 116) * 0.13 : 1.8 + (r - 122) * 0.088), r) }; }), [[-0.95, -0.4], [-0.75, 0.85], [0, 1.35], [0.75, 0.85], [0.95, -0.4]], { mat: 'boug', tint: '#9aa0ff', smooth: true, caps: true });
  for (const [d, r] of [[95.6, 119.6], [94, 122.6], [95.4, 125.6]]) { const p = onRidge(d, lev(d) + 1.5, r); k.lathe([[1.5, 0], [1.75, 0.5], [1.5, 1], [1.65, 1.4], [1.3, 1.9], [1.35, 2.2], [0.8, 2.8], [0, 3.1]], { mat: 'wicker', at: p, sides: 10 }); k.box(0.7, 0.6, 0.3, { ...flat(INK, [p[0] + Math.cos(d * RAD) * 1.55, p[1] + 0.3, p[2] - Math.sin(d * RAD) * 1.55]), rot: d - 90 }); }
  // where the ivy begins, and round the chimneys
  k.place('boug over', { at: [-103, 45.6, 235.4], rot: 270, scale: 0.9, solid: false }); /* none at the other end: cats leap in there from the baskets */ for (const [z, n] of [[214.8, 'geranium'], [233.4, 'testa']] as const) k.place(n, { at: [-104.8, 39.95, z], rot: 270, scale: 1.1, solid: false });
}

/** A hat for official use: brim, chimney, ribbon. */
const hat = (k: TrackKit, y: number, s = 1): void => { k.cyl(1.2 * s, 0.14 * s, { ...flat(INK, [0, y, 0]), sides: 14 }); k.cyl(0.74 * s, 1.5 * s, { ...flat(INK, [0, y, 0]), r2: 0.84 * s, sides: 12 }); k.cyl(0.8 * s, 0.34 * s, { ...flat(RED, [0, y + 0.13 * s, 0]), sides: 12 }); };

/** Goes up the mule track with the washing, and down with the washing. Has been overtaken by everything there is. */
export function donkey(k: TrackKit): void {
  k.mover('donkey', { solid: false, motion: (t, p, q) => {
    const c = (((t + 14) % 84) + 84) % 84, up = c < 42, u = (up ? c : c - 42) / 38, s = Math.min(1, u), d = up ? 86 + 48 * s : 134 - 48 * s, w = u > 1 ? smooth((u - 1) * 9.5) * 180 : 0, walk = u < 1 ? 1 : 0, P = onRidge(d, lev(d, true) + 0.12 * walk * Math.abs(Math.sin(t * 4.4)), 110.8), a = (d + (up ? 0 : 180) + w) * RAD;
    p.set(P[0], P[1], P[2]); pose(q, a, 0, 0.07 * walk * Math.sin(t * 4.4));
  }, build: () => {
    const D: Hex = '#a79dae', L: Hex = '#efe6e4'; k.ball(1.5, { ...flat(D, [0, 3.5, 0], { scale: [1, 1, 1.65] }), seg: 12 }); for (const x of [-0.75, 0.75]) for (const z of [-1.5, 1.5]) { k.cyl(0.26, 2.7, { ...flat(D, [x, 0.3, z]), r2: 0.4, sides: 7 }); k.cyl(0.33, 0.4, { ...flat(INK, [x, 0, z]), sides: 7 }); }
    k.tube([[0, 3.9, 1.9], [0, 5.2, 2.7], [0, 6, 3.3]], (t) => 0.8 - 0.25 * t, { ...flat(D, [0, 0, 0]), sides: 8, step: 0.8 }); k.ball(0.8, { ...flat(D, [0, 6.1, 3.7], { scale: [0.85, 0.9, 1.5], rot: [18, 0, 0] }), seg: 10 }); k.ball(0.62, { ...flat(L, [0, 5.7, 4.65], { scale: [0.95, 0.8, 0.9] }), seg: 9 }); k.tube([[0, 5, 2], [0, 6.1, 2.5], [0, 6.9, 3.2]], 0.24, { ...flat(INK, [0, 0, 0]), sides: 5, step: 0.8 });
    for (const q of [-1, 1]) { k.ball(0.24, { ...flat(WHITE, [q * 0.56, 6.35, 4.05]), seg: 7 }); k.ball(0.15, { ...flat(INK, [q * 0.66, 6.3, 4.18]), seg: 6 }); k.box(0.3, 0.1, 0.42, flat(D, [q * 0.58, 6.44, 4.08])); k.ball(0.07, { ...flat(INK, [q * 0.24, 5.86, 5.16]), seg: 5 }); k.ball(0.3, { ...flat(D, [q * 0.62, 7.4, 3], { scale: [0.75, 3.2, 0.55], rot: [-10, 0, q * -16] }), seg: 8 }); k.ball(0.2, { ...flat('#f3b7c4', [q * 0.64, 7.4, 3.12], { scale: [0.7, 3.4, 0.4], rot: [-10, 0, q * -16] }), seg: 6 });
      k.box(1.35, 1.7, 2.6, { mat: 'wicker', at: [q * 2, 2.3, 0], round: 0.2 }); [RED, WHITE, YELLOW, SKY].forEach((c, i) => k.ball(0.62, { ...flat(c, [q * 2 + 0.2 * Math.sin(i * 4), 4.05 + 0.2 * (i % 2), -0.9 + i * 0.6], { scale: [0.95, 0.7, 1] }), seg: 7 })); k.box(0.4, 1.1, 0.12, flat(q > 0 ? MAGENTA : '#7fc4dc', [q * 2.7, 3, 0.7])); }
    k.box(3.1, 0.18, 2.3, { mat: 'kilimA', at: [0, 4.85, -0.1], round: 0.08 }); k.tube([[0, 4.2, -2.4], [0, 3.6, -2.9], [0.1, 2.4, -3]], 0.1, { ...flat(D, [0, 0, 0]), sides: 5 }); k.ball(0.26, { ...flat(INK, [0.1, 2.2, -3]), seg: 6 });
    k.group({ at: [0, 5, -0.2] }, () => H.catFigure(k, '#f39a3d', { size: 2.5, mood: 'smug', n: 10 })); k.cone(0.9, 0.55, { mat: 'wicker', at: [0, 6.85, 3.35], rot: [14, 0, 0], sides: 10 }); k.ball(0.18, flat(MAGENTA, [0.55, 7, 3.8]));
  } });
}

// --------------------------------------------------------------------------------------------------------------- tower

export function outside(k: TrackKit): void {
  const y0 = FORE - 0.8; // skin panels stand every 15 degrees, their faces at 24.2
  for (const [a, c] of [[307.5, RED], [337.5, COBALT], [7.5, RED], [37.5, COBALT]] as [number, Hex][]) k.group({ at: spot(a, 24.3, 0), rot: a }, () => { // flags of the two parts of the town: those who wash and those who are washed
    k.cyl(0.13, 5.4, { mat: 'metal', tint: GOLD, at: [-2.7, BELFRY - 1.7, 0.4], rot: [0, 0, -90], sides: 6 }); k.cloth([-2.3, BELFRY - 1.8, 0.36], [2.3, BELFRY - 1.8, 0.36], [2.3, BELFRY - 7.4, 0.36], [-2.3, BELFRY - 7.4, 0.36], { mat: 'linen', tint: c, wave: 0.12, folds: 2, seg: 5 }); for (const q of [-1.15, 1.15]) k.extrude([[-1.15, 0], [1.15, 0], [0, -1.6]], 0.06, flat(c, [q, BELFRY - 7.38, 0.36])); k.box(4.6, 0.4, 0.08, { mat: 'metal', tint: GOLD, at: [0, BELFRY - 7, 0.42] });
    k.cyl(0.95, 0.1, { ...flat(WHITE, [0, BELFRY - 5, 0.5], { rot: [90, 0, 0], scale: [1.1, 1, 0.85] }), sides: 12 }); for (const [x, y] of [[-1.15, 0.95], [-0.42, 1.5], [0.42, 1.5], [1.15, 0.95]]) k.cyl(0.38, 0.1, { ...flat(WHITE, [x, BELFRY - 5 + y, 0.5], { rot: [90, 0, 0] }), sides: 9 }); });
  k.group({ at: spot(322.5, 24.24, FORE + 4), rot: 322.5 }, () => { // the sun is of the same opinion as the clock
    k.cyl(2.7, 0.12, { mat: 'curb', at: [0, 0, 0], rot: [90, 0, 0], sides: 24 }); k.cyl(2.4, 0.14, { ...flat('#fff6de', [0, 0, 0.02], { rot: [90, 0, 0] }), sides: 24 }); for (let i = 0; i < 9; i++) { const a = (180 + i * 22.5) * RAD; k.box(0.12, i % 4 ? 0.5 : 0.8, 0.05, flat(COBALT, [Math.cos(a) * 1.9, Math.sin(a) * 1.9 - 0.2, 0.18], { rot: [0, 0, 90 + i * 22.5] })); }
    k.extrude([[-0.09, 0.3], [0.09, 0.3], [-0.05, -1.75], [-0.2, -1.72]], 0.04, flat('#5a4a80', [0, 0, 0.18])); k.extrude([[0, 0.4], [0, -0.5], [1.5, -0.2]], 0.1, { mat: 'metal', tint: GOLD, at: [0, 0, 0.2], rot: [0, -90, 0] }); });
  k.sign({ at: spot(322.5, 24.3, FORE + 0.45), rot: 322.5, size: [4.4, 0.95], text: 'SUNDIAL. ALSO 11:55', fg: INK, bg: '#fff6de', font: 'serif' });
  rind(k, TOWER, 24.75, 23.4, 305, 600, [BELFRY - 1.35, BELFRY - 0.75], { mat: 'curb' }, { mat: 'curb' }); rind(k, TOWER, 24.75, 23.9, 305, 600, [FORE - 1.5, FORE - 0.7], { mat: 'curb' }, { mat: 'curb' });
  for (const [a, s] of [[352.5, 1], [22.5, 1.1], [50, 0.9], [80, 1.15], [112, 1], [160, 1.1], [318, 0.75]]) k.place('boug over', { at: spot(a, 24.5, BELFRY + 1.9), rot: a, scale: s, solid: false }); for (const [a, n] of [[312, 'testa'], [330, 'geranium'], [345, 'geranium pink'], [0, 'daisies'], [15, 'geranium'], [30, 'testa blue']] as [number, string][]) k.place(n, { at: spot(a, 26.4, y0 + 0.2), rot: a, scale: 1.1, solid: false });
  // on the forecourt and round the gatepost
  k.place('boug over', { at: [-20.9, FORE + 2.6, 178.4], rot: 325, scale: 0.6, solid: false }); for (const [x, z, n] of [[-17.2, 179.8, 'geranium'], [-13.4, 173.6, 'testa']] as const) k.place(n, { at: [x, FORE + 2.15, z], rot: 330, scale: 0.7, solid: false });
  k.mover('vane', { solid: false, motion: (t, p, q, ctx) => { const a = ctx.finalT < 0 ? 0.5 * Math.sin(t * 0.5) + 0.25 * Math.sin(t * 1.3) : t * 4; p.set(TOWER[0], BELFRY + 38, TOWER[1]); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { k.cyl(0.24, 5, { mat: 'metal', tint: IRON, at: [0, 0, 0], sides: 6 }); k.ball(1.9, { mat: 'metal', tint: GOLD, at: [0, 6, 0], scale: [0.4, 0.8, 1.6], seg: 12 }); k.extrude([[-4.6, 1.7], [-2.6, 0], [-4.6, -1.7], [-4, 0]], 0.5, { mat: 'metal', tint: GOLD, at: [0, 6, 0], rot: 270 }); } });
}

/** What the ramp climbs through: the chronicle of the town in four tiles, fish all the way up, and the bell-ringer at his rope. */
export function inside(k: TrackKit): void {
  const H0 = BELFRY - FORE, yRoad = (yaw: number): number => FORE + (H0 * (145 - yaw)) / 285;
  frieze(k, arc(TOWER, 17, 139, -30, yRoad(139), yRoad(-30), 5.4, 7), -1, 5.9, 0.4, 1.9); frieze(k, arc(TOWER, 17, -21, -108, yRoad(-21), yRoad(-108), 5.4, 7), -1, 5.94, 0.25, 1.5); frieze(k, [...arc(TOWER, 17, -108, -140, yRoad(-108), BELFRY, 5.4, 7), ...arc(TOWER, 17, -140, -180, BELFRY, BELFRY, 5.4, 7).slice(1)], -1, 6.1, 0.25, 1.5);
  (['1311:\nIT RAINED FISH', '1312:\nIT DID NOT', '1313:\nIT DID NOT', 'TODAY:\nSUNNY SPELLS'] as const).forEach((text, i) => { const a = 202.5 - i * 15, y = 56.75 + i * 0.22; k.sign({ at: spot(a, 22.86, y), rot: a + 180, size: [5.5, 2.7], text, fg: '#2a5cc0', bg: '#fffaf0', border: '#2a5cc0', font: 'serif' }); });
  for (const a of [217, 143, 128, 113]) k.place('lampion', { at: spot(a, 22.9, 57.4 + (210 - a) * 0.008), rot: a + 180, scale: 0.72, solid: false });
  // the cistern
  k.group({ at: spot(178, 7.6, FORE - 1), rot: 222 }, () => { for (const q of [-1, 1]) k.box(0.3, 5, 0.3, { mat: 'wood', at: [q * 2.4, 0, -0.2] }); k.box(6.4, 3, 0.24, { mat: 'wood', at: [0, 2.9, -0.1] }); }); k.sign({ at: [spot(178, 7.6, 0)[0] + Math.sin(222 * RAD) * 0.06, FORE + 3.4, spot(178, 7.6, 0)[2] + Math.cos(222 * RAD) * 0.06], rot: 222, size: [6, 2.6], text: 'NO SWIMMING.\nThe Mayor', fg: INK, bg: '#fff6de', border: '#c0405a', font: 'serif' });
  k.mover('swimmers', { castShadow: false, solid: false, motion: (t, p, q) => { const a = -t * 0.16; p.set(TOWER[0], FORE - 0.62 + 0.07 * Math.sin(t * 1.9), TOWER[1]); q.set(0.012 * Math.sin(t * 1.3), Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => {
    for (let i = 0; i < 6; i++) { const a = i * 0.42 + 0.3, r = 7.4 + 0.7 * Math.sin(i * 2), s = i ? 0.62 : 1; k.group({ at: [Math.sin(a) * r, 0.2, Math.cos(a) * r], rot: a * 57.3 - 90, scale: s }, () => { k.ball(0.85, { ...flat('#ffd02e', [0, 0.25, 0], { scale: [1, 0.75, 1.3] }), seg: 9 }); k.ball(0.55, { ...flat('#ffd02e', [0, 1.15, 0.65]), seg: 8 }); k.cone(0.24, 0.5, { ...flat('#ff7a2e', [0, 1.1, 1.05], { rot: [92, 0, 0] }), sides: 5 }); for (const q of [-1, 1]) k.ball(0.09, { ...flat(INK, [q * 0.28, 1.32, 1.06]), seg: 5 }); k.cone(0.3, 0.6, { ...flat('#ffd02e', [0, 0.4, -0.95], { rot: [-50, 0, 0] }), sides: 5 }); }); } // a mother and five
    k.group({ at: [-4.6, 0.05, -5.6], rot: 60 }, () => { for (let i = 0; i < 5; i++) k.box(3.4, 0.42, 0.98, { ...flat(i % 2 ? WHITE : MAGENTA, [0, 0, -2 + i * 1.02]), round: 0.18 }); k.box(3.4, 0.55, 0.9, { ...flat(YELLOW, [0, 0.25, -2.5]), round: 0.2 }); k.group({ at: [0, 0.4, 0.2] }, () => H.catFigure(k, '#8f8fa8', { size: 2.6, mood: 'sleep', n: 10 })); });
  } });
  k.mover('ringer', { castShadow: false, solid: false, motion: (t, p, q, ctx) => { const wild = ctx.finalT < 0 ? 0 : Math.min(1, ctx.finalT / 3), y = 1.1 * Math.sin(t * 1.7 + 0.6) * (1 - wild) + 3 * Math.sin(t * 3.1 + 0.6) * wild, s = 0.05 * Math.sin(t * 1.1) * (1 + 3 * wild); p.set(TOWER[0], 54.4 + y + wild, TOWER[1]); q.set(s, Math.sin(-0.9), s * 0.6, Math.cos(-0.9)); q.normalize(); }, build: () => {
    k.tube([[0, -1.6, -0.5], [0, 3, -0.5], [0, 7.4, -0.3]], 0.17, { ...flat('#e8cf9a', [0, 0, 0]), sides: 6 }); k.ball(0.55, { ...flat('#e8cf9a', [0, -0.5, -0.2]), seg: 8 }); H.catFigure(k, '#f4ecdf', { size: 3.6, mood: 'grin', n: 12, collar: RED }); for (const q of [-1, 1]) k.tube([[q * 0.75, 1.5, 0.3], [q * 0.7, 2.4, 0.4], [q * 0.12, 3, -0.3]], 0.26, { ...flat('#f4ecdf', [0, 0, 0]), sides: 6 }); k.lathe([[0.95, 0], [0.8, 0.7], [0.3, 1.15], [0, 1.2]], { ...flat('#8a5638', [0, 3.15, -0.12]), sides: 10 });
  } });
}

export function belfry(k: TrackKit, back = false): void { // `back`: everybody arrives here
  // columns get heads, and arches between them: it was a petrol station
  for (const a of [20, 60, 100, 140, 180, 340, 250]) k.lathe([[1.25, 0], [1.5, 0.3], [1.35, 0.7], [2.1, 2], [2.1, 2.7], [1.2, 2.7]], { mat: 'curb', at: spot(a, a === 250 ? 25.3 : 24.8, BELFRY + 6.2), sides: 10 });
  const span = (a: number, b: number, rise: number): void => { const m = (a + b) / 2, h = ((b - a) / 2) * RAD, r = 24.9 * Math.cos(h), w = 24.9 * Math.sin(h) - 0.9, y = BELFRY + 8.7, o: [number, number][] = [[w, y], [w, BELFRY + 12.4], [-w, BELFRY + 12.4], [-w, y]]; for (let i = 1; i < 14; i++) { const t = Math.PI * (1 - i / 14); o.push([Math.cos(t) * w, y + Math.sin(t) * rise]); } k.extrude(o, 1.1, { mat: 'wall', tint: CREAM, at: spot(m, r, 0), rot: m }); };
  for (const [a, b] of [[20, 60], [60, 100], [100, 140], [140, 180], [-20, 20]]) span(a, b, 3); span(180, 250, 3.1); span(250, 340, 3.1);
  rind(k, TOWER, 25.38, 23.4, 0, 360, [BELFRY + 12.2, BELFRY + 12.8], { mat: 'curb' }, { mat: 'curb' }); rind(k, TOWER, 26.7, 25.6, 0, 360, [BELFRY + 11.2, BELFRY + 11.75], { mat: 'curb' }, { mat: 'curb' });
  k.lathe([[0, BELFRY + 14.9], [25.3, BELFRY + 14.9]], { mat: 'heaven', at: [TOWER[0], 0, TOWER[1]], sides: 32 }); for (let i = 0; i < 16; i++) k.extrude([[-0.8, 7.6], [0.8, 7.6], [0, i % 2 ? 11.4 : 13.6]], 0.12, { mat: 'metal', tint: GOLD, at: [TOWER[0], BELFRY + 14.8, TOWER[1]], rot: [90, i * 22.5, 0] }); k.torus(7.3, 0.35, { mat: 'metal', tint: GOLD, at: [TOWER[0], BELFRY + 14.75, TOWER[1]], seg: 28, sides: 5 });
  for (const [a, n] of [[80, 'geranium'], [48, 'testa'], [32, 'geranium pink'], [6, 'daisies'], [-8, 'testa blue'], [-32, 'geranium'], [-56, 'geranium pink'], [112, 'daisies']] as [number, string][]) k.place(n, { at: spot(a, 23.9, BELFRY + (a > 70 ? 1.4 : a > 40 ? 1.75 : 2.12)), rot: a + 180, scale: 0.62, solid: false });
  { const L: V3[] = [20, 60, 100, 140].map((a) => spot(a, 23.4, BELFRY + 8)); for (let i = 0; i < 3; i++) S.bunting(k, L[i], L[i + 1], { scale: 0.42, kind: (['fish', 'flags', 'cats'] as const)[i], sag: 1.2 }); S.bunting(k, spot(-20, 23.4, BELFRY + 8), spot(20, 23.4, BELFRY + 8), { scale: 0.42, kind: 'flags', sag: 1.2 }); }
  // departures
  k.group(back ? { at: [-18.4, BELFRY, 152.6], rot: 180 } : { at: [-15.4, BELFRY, 152.4], rot: 14 }, () => { for (const q of [-1, 1]) k.box(0.36, 7.4, 0.36, { mat: 'metal', tint: IRON, at: [q * 3.4, 0, -0.3] }); k.box(8.6, 4.6, 0.4, { mat: 'metal', tint: IRON, at: [0, 2.9, -0.2] }); k.sign({ at: [0, 5.2, 0.05], size: [8, 4], text: back ? 'ARRIVALS\n11:55  CATS\n11:55  MORE CATS\n11:55  SOMEBODY\'S SHEETS' : 'DEPARTURES\n11:55  CATS\n11:55  MORE CATS\n11:55  LAUNDRY (LATE)', fg: '#ffd84a', bg: '#2a2440', font: 'display' }); });
  N.seagull(k, [back ? -16.2 : -12.4, BELFRY + 7.6, 152.8], { scale: 0.3, rot: 30 });
}

// ------------------------------------------------------------------------------------------------------------ in the air

function air(k: TrackKit): void {
  // written on the roofs, for those it concerns. Slopes: 4.5 over 13.2, 3.6 over 16.2
  const on = (x: number, z: number, y: number, slope: number, w: number, h: number, text: string): void => { k.sign({ at: [x, y, z], rot: [slope - 90, 0, 0], size: [w, h], text, fg: '#fffaf0', font: 'display' }); };
  on(21, 113.4, 46.95, 18.8, 24, 6.2, 'NO LANDING'); on(21, 118.6, 45.2, 18.8, 9, 2.4, 'The Mayor'); on(-29.6, 67.6, 34.45, 12.6, 18.6, 5.6, 'NOR HERE'); on(-29.6, 72.6, 33.35, 12.6, 9, 2.4, 'The Mayor'); k.sign({ at: [AXIS + 1.6, 0.12, -18.6], rot: [-90, -14, 0], size: [9, 2.5], text: 'OH, FINE.', fg: '#2f5fb0', font: 'display' });
  k.mover('gulls', { castShadow: false, solid: false, motion: (t, p, q) => { const a = t * 0.34; p.set(-44, 52 + 3 * Math.sin(t * 0.4), 46); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { for (let i = 0; i < 6; i++) { const a = i * 0.75 + 0.5 * Math.sin(i * 3), r = 15 + 4 * Math.sin(i * 1.9); k.group({ at: [Math.sin(a) * r, 4 * Math.sin(i * 1.7), Math.cos(a) * r], rot: [0, a * 57.3 + 90, 16] }, () => { k.ball(0.7, { ...flat(WHITE, [0, 0, 0], { scale: [0.85, 0.8, 2] }), seg: 8 }); k.ball(0.46, { ...flat(WHITE, [0, 0.35, 1.35]), seg: 7 }); k.cone(0.16, 0.6, { ...flat(YELLOW, [0, 0.3, 1.7], { rot: [96, 0, 0] }), sides: 5 }); for (const s of [-1, 1]) { k.quad([s * 0.4, 0.1, 0.7], [s * 2.2, 0.9, 0.9], [s * 2.2, 0.9, -0.4], [s * 0.4, 0.1, -0.5], { mat: 'feather' }); k.quad([s * 2.2, 0.9, 0.9], [s * 4.4, 0.6, 0], [s * 4.2, 0.6, -0.6], [s * 2.2, 0.9, -0.4], { mat: 'feather', tint: '#8fa0b8' }); } k.quad([-0.35, 0, -1.2], [0.35, 0, -1.2], [0.6, 0, -2.1], [-0.6, 0, -2.1], { mat: 'feather' }); }); } } });
  // somebody is up there on purpose. Hangs at the end of the first roofs, where there would be nothing but sky
  k.mover('balloon', { solid: false, castShadow: false, motion: (t, p, q, ctx) => { const a = t * 0.02 - 0.5; p.set(-176 + 14 * Math.sin(a), 60 + 2.5 * Math.sin(t * 0.33) + 8 * clamp(ctx.finalT / 20), 30 + 26 * Math.sin(a * 1.4)); pose(q, 1.5 + 0.2 * Math.sin(t * 0.17), 0, 0.04 * Math.sin(t * 0.5)); }, build: () => {
    const c = '#ffa24a', d = '#e0702c'; k.lathe([[1.7, -14], [4.4, -11.2], [8.6, -7], [10.8, -2], [10.7, 3], [8.4, 7.6], [4.6, 10.3], [0, 11.2]], { ...flat(c, [0, 0, 0]), sides: 18 }); for (const s of [-1, 1]) { k.cone(3.4, 6.4, { ...flat(c, [s * 6.6, 6.6, 0], { rot: [0, 0, s * -26] }), sides: 5 }); k.cone(2, 4.6, { ...flat('#ff9ab0', [s * 6.7, 6.9, 1.5], { rot: [0, 0, s * -26] }), sides: 4 }); k.ball(2.1, { ...flat(WHITE, [s * 3.9, 1.6, 9.7], { scale: [1, 1.25, 0.5], rot: [0, s * 22, 0] }), seg: 10 }); k.ball(1.15, { ...flat(INK, [s * 3.8, 1.5, 10.75], { scale: [1, 1.35, 0.4], rot: [0, s * 22, 0] }), seg: 8 }); k.ball(3, { ...flat(CREAM, [s * 2.1, -3.2, 9.2], { scale: [1, 0.78, 0.7] }), seg: 10 }); for (const e of [-1, 0, 1]) k.box(6.4, 0.24, 0.24, { ...flat(INK, [s * 7.6, -2.8 + e * 1.1, 8.6]), rot: [0, s * 34, e * s * 9] }); }
    k.ball(0.9, { ...flat('#ff7f98', [0, -1.7, 11], { scale: [1.3, 0.8, 0.8] }), seg: 7 }); for (const x of [-2.6, 0, 2.6]) k.box(1.1, 3.6 - Math.abs(x) * 0.4, 0.5, { ...flat(d, [x, 4.2, 9.95 - Math.abs(x) * 0.1]), rot: [-26.6, 0, 0] });
    for (const s of [-1, 1]) for (const e of [-1, 1]) k.tube([[s * 1.6, -13.6, e * 1.6], [s * 1.5, -19, e * 1.5]], 0.1, { ...flat(WHITE, [0, 0, 0]), sides: 3, straight: true }); k.cyl(1.7, 2.6, { mat: 'wicker', at: [0, -21.4, 0], r2: 2.2, sides: 10 }); k.group({ at: [0, -20.6, 0] }, () => H.catFigure(k, '#fff3e2', { size: 3.6, mood: 'grin', n: 7 })); k.ball(0.7, { mat: 'lamp', at: [0, -13.6, 0], seg: 6, scale: [0.7, 1.6, 0.7] });
  } });
  // the noon ferry, on time since nobody can say when noon is
  k.mover('ferry', { solid: false, castShadow: false, motion: (t, p, q) => { const x = ((((t + 60) * 7) % 1200) + 1200) % 1200; p.set(560 - x, -46.4 + 0.5 * Math.sin(t * 0.6), -430); const r = 0.008 * Math.sin(t * 0.5); q.set(0, 0, r, 1); q.normalize(); }, build: () => {
    k.extrude([[-46, 13], [-41, 0], [37, 0], [43, 13]], 19, flat('#2a4a8a', [0, 0, 0])); k.box(89, 1.6, 19.6, flat(RED, [-1.4, 0.6, 0], { scale: [0.93, 1, 1] })); k.box(70, 6.5, 16, { ...flat(WHITE, [2, 13, 0]) }); k.box(52, 5.5, 14, { ...flat(WHITE, [4, 19.5, 0]) }); k.box(12, 5, 12, { ...flat(WHITE, [-18, 25, 0]) }); for (const [w, x, y, d] of [[62, 2, 15.4, 16.3], [46, 4, 21.4, 14.3], [10, -18.6, 26.6, 12.3]]) k.box(w, 1.7, d, flat('#33406a', [x, y, 0]));
    k.cyl(4.2, 13, { ...flat('#ffb02e', [12, 25, 0]), sides: 14 }); k.cyl(4.3, 3, { ...flat(INK, [12, 36, 0]), sides: 14 }); for (let i = 0; i < 5; i++) k.ball(3 + i * 1.5, { ...flat('#ffffff', [16 + i * 9, 43 + i * 4 + Math.sin(i * 2), 0], { scale: [1.2, 0.8, 1] }), seg: 9 }); for (const x of [-34, 36]) k.box(0.7, 15, 0.7, flat(WHITE, [x, 13, 0])); k.sign({ at: [-22, 8.4, 9.62], size: [26, 5.5], text: 'SARDINA', fg: '#fffaf0', font: 'display' }); for (const s of [-1, 1]) k.quad([-60, 0.9, s * 4], [-45, 0.9, s * 9.8], [44, 0.9, s * 13], [44, 0.9, s * 10], flat(WHITE, [0, 0, 0], { mat: 'feather' }));
  } });
}

// ------------------------------------------------------------------------------------------------------------ His Honour

/** They are not his. He would merely like to have them back. Until the last lap he stands on the sea wall in a barrel; then the gulls come, and he does not let go. */
function theMayor(k: TrackKit): void {
  k.mover('mayor', { solid: false, motion: (t, p, q, ctx: MotionContext) => {
    const f = ctx.finalT, g = f < 0 ? 0 : smooth((f - 0.3) / 0.9), rage = Math.sin(t * 9) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.8))); pantsPath(t, p, q, ctx); const at = p.clone(), hem = p.set(17, -20.4, 0).applyQuaternion(q).add(at); // the corner of a leg
    hem.set(13.2 + (hem.x - 13.2) * g, 9.55 + 0.16 * Math.abs(rage) * (1 - g) + (hem.y - 9.55) * g, -51 + (hem.z + 51) * g);
    const yaw = 0.16 + 0.3 * Math.sin(t * 0.7) * (1 - g) + g * 0.5 * Math.sin(t * 1.3), swing = g * 0.34 * Math.sin(t * 2.3), roll = 0.07 * rage * (1 - g) + g * 0.22 * Math.sin(t * 1.7); pose(q, yaw, swing, roll);
  }, build: () => k.group({ at: [0, -6.66, 0] }, () => { // hands at the origin
    const Z: Hex = '#ffc2a2'; for (const q of [-1, 1]) { k.cyl(0.3, 1.5, { ...flat(Z, [q * 0.6, 0.3, 0]), sides: 8 }); k.cyl(0.35, 0.8, { ...flat(INK, [q * 0.6, 0.2, 0]), sides: 8 }); k.ball(0.42, { ...flat(INK, [q * 0.6, 0.2, 0.22], { scale: [0.85, 0.55, 1.45] }), seg: 8 }); k.torus(0.33, 0.07, flat(RED, [q * 0.6, 1.02, 0], { seg: 10, sides: 4 } as never)); }
    k.lathe([[1.12, 0], [1.46, 0.7], [1.56, 1.45], [1.46, 2.2], [1.16, 2.9], [0.9, 2.9]], { mat: 'wood', at: [0, 1.35, 0], sides: 16 }); for (const [y, r] of [[0.55, 1.42], [2.3, 1.45]]) k.torus(r, 0.1, { mat: 'metal', tint: IRON, at: [0, 1.35 + y, 0], seg: 18, sides: 5 }); k.ball(1.02, { ...flat(Z, [0, 4.5, 0], { scale: [1.12, 0.75, 0.82] }), seg: 12 });
    for (const q of [-1, 1]) { k.tube([[q * 0.85, 4.2, 0.95], [q * 0.8, 5.15, 0.4], [q * 0.85, 4.2, -0.95]], 0.13, { ...flat(GREEN, [0, 0, 0]), sides: 5, step: 0.6 }); k.tube([[q * 0.98, 4.75, 0], [q * 1.95, 5.35, 0.1], [q * 1.5, 6.55, 0.15]], 0.27, { ...flat(Z, [0, 0, 0]), sides: 7, step: 0.6 }); k.ball(0.42, { ...flat(Z, [q * 1.48, 6.72, 0.15]), seg: 9 }); k.cyl(0.36, 0.34, { ...flat(WHITE, [q * 1.62, 6.12, 0.13], { rot: [0, 0, q * 18] }), sides: 9 }); }
    for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; k.ball(0.15, { mat: 'metal', tint: GOLD, at: [Math.sin(a) * 0.95, 4.72 - 0.42 * Math.cos(a), 0.78 * Math.cos(a) + 0.12], seg: 6 }); } k.cyl(0.36, 0.1, { mat: 'metal', tint: GOLD, at: [0, 4.02, 0.98], rot: [80, 0, 0], sides: 10 });
    k.ball(0.98, { ...flat('#ff9c84', [0, 5.95, 0.05]), seg: 14 }); k.ball(0.3, { ...flat('#ff7a66', [0, 5.95, 1.05]), seg: 9 }); k.ball(0.3, { ...flat('#7a2a3a', [0, 5.38, 0.85], { scale: [1.15, 0.8, 0.5] }), seg: 8 }); for (const q of [-1, 1]) { k.ball(0.23, { ...flat(WHITE, [q * 0.36, 6.24, 0.84]), seg: 8 }); k.ball(0.11, { ...flat(INK, [q * 0.32, 6.22, 1.03]), seg: 6 }); k.box(0.6, 0.14, 0.14, flat(INK, [q * 0.4, 6.45, 0.92], { rot: [0, 0, q * 26] })); k.tube([[0.03 * q, 5.72, 1.02], [q * 0.55, 5.66, 0.98], [q * 1.05, 5.98, 0.72]], (t) => 0.24 - 0.2 * t, { ...flat(INK, [0, 0, 0]), sides: 6, step: 0.35 }); k.ball(0.24, { ...flat('#ff9c84', [q * 0.96, 5.95, 0]), seg: 7 }); }
    hat(k, 6.72);
  }) });
}
