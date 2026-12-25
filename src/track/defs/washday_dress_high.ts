// WASHDAY HEIGHTS, part 9: the upper town in its Sunday best. Washing lane, dovecote, market, Nonna's flat, terraces. Decoration only: nothing in here can be bumped into.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { DOVE, NONNA } from './washday_high.ts';
import { BLUE, CLAY, CREAM, GOLD, GREEN, INK, IRON, LEMON, MINT, OCHRE, PEACH, RAD, RED, ROSE, SKY, WHITE, YELLOW, arc, arch, flat, gale, line, pose } from './washday_town.ts';
import { COBALT, LILAC, MAGENTA, frieze, polar, round, windows } from './washday_trim.ts';

export function dressHigh(k: TrackKit): void { k.deco(() => { laneLife(k); dovecote(k); marketLife(k); nonnaMore(k); terraceMore(k); }); }

// ---------------------------------------------------------------------------------------------------------------- lane

/** Height of the washing lane. */
const laneY = (x: number): number => (x < -20 ? 26 + (1.2 * (x + 54)) / 34 : x < 16 ? 27.2 + (1.6 * (x + 20)) / 36 : 28.8 + (1.04 * (x - 16)) / 27.4);
const NORTH = 95.35, SOUTH = 77.25;

function laneLife(k: TrackKit): void {
  const at = (n: string, x: number, y: number, north = true, scale = 1): void => void k.place(n, { at: [x, y, north ? NORTH : SOUTH], rot: north ? 180 : 0, scale, solid: false });
  const W = windows(-58, -28), E = windows(5, 44), U = windows(-40, -19), V = windows(5, 49);
  // the painted foot of the walls
  k.sweep(line([-58, laneY(-58), 86], [-20, laneY(-20), 86], 1, 3), [[9.3, 0.1], [9.3, 1.9]], { mat: 'paint', tint: '#3f79c9', smooth: false, straight: true }); k.sweep(line([-20, laneY(-20), 86], [-19, laneY(-19), 86], 1), [[9.3, 0.1], [9.3, 1.9]], { mat: 'paint', tint: '#e0744f', smooth: false, straight: true });
  k.sweep(line([-19, laneY(-19), 86], [-40, laneY(-40), 86], 1), [[8.7, 0.1], [8.7, 1.7]], { mat: 'paint', tint: '#d9674a', smooth: false, straight: true }); k.sweep(line([49, laneY(43), 86], [16, laneY(16), 86], 1), [[8.7, 0.1], [8.7, 1.7]], { mat: 'paint', tint: '#3f79c9', smooth: false, straight: true }); k.sweep(line([16, laneY(16), 86], [5, laneY(5), 86], 1), [[8.7, 0.1], [8.7, 1.7]], { mat: 'paint', tint: '#3f79c9', smooth: false, straight: true });
  // front doors where the painted ground floor would drown in the street
  at('door sky', W[0], laneY(W[0])); at('door blue', W[1], laneY(W[1])); at('boug arch', W[1], laneY(W[1])); at('door red', W[3], laneY(W[3])); at('door green', -23.5, laneY(-23.5)); at('boug arch', E[0], laneY(E[0]), true, 0.9); at('door blue', E[0], laneY(E[0]));
  for (const [i, x] of [U[0], U[2], V[1], V[3], V[5]].entries()) at(['door green', 'door blue', 'door red', 'door sky', 'door green'][i], x, laneY(Math.min(43, x)) - 0.1, false, 0.72); for (const [i, x] of [U[1], V[0], V[2], V[4]].entries()) { at(['geranium', 'testa', 'geranium pink', 'daisies'][i], x - 1.2, laneY(x), false, 0.7); at(['geranium pink', 'daisies', 'geranium', 'testa blue'][i], x + 1.4, laneY(x), false, 0.66); }
  // Santa Gatta of the Clothes Pegs
  k.group({ at: [W[2], laneY(W[2]) + 2.2, NORTH], rot: 180 }, () => { k.box(4.6, 6, 0.24, { mat: 'azulejo', tint: SKY, at: [0, 0, 0.1] }); arch(k, { at: [0, 0, 0.45], rot: 0, w: 3.8, h: 5.6, f: 0.6, t: 0.9 }); k.box(5.4, 0.5, 1.7, { mat: 'curb', at: [0, -0.5, 0.75] }); k.group({ at: [0, 0, 0.7], scale: [1, 1, 0.6] }, () => { H.catFigure(k, '#8fb8f0', { size: 3, mood: 'calm', n: 10 }); k.cyl(1.2, 0.08, { mat: 'metal', tint: GOLD, at: [0, 2.3, -0.5], rot: [90, 0, 0], sides: 16 }); }); for (const q of [-1.6, 1.6]) { H.candle(k, [q, 0, 1.2], { scale: 0.7, kind: 'pillar', solid: false }); } });
  k.sign({ at: [W[2], laneY(W[2]) + 9.3, NORTH - 0.1], rot: 180, size: [5.6, 1.4], text: 'ST. PEG, PRAY FOR OUR SOCKS', fg: '#2a5cc0', bg: '#fff6de', font: 'serif' });
  // upstairs: balconies, sills, cats who have seen the race yesterday already
  for (const [i, x] of W.entries()) { if (i % 2) S.balcony(k, [x, 35.7, NORTH], { rot: 180, scale: 0.42, w: 17, d: 6, color: COBALT, solid: false }); else { at('sill', x, 36.84); at('hood awnRed', x, 43.3); } } S.balcony(k, [-23.5, 37.6, NORTH], { rot: 180, scale: 0.42, w: 15, d: 6, solid: false }); at('sill', windows(-28, -19)[0], 38.84);
  for (const [i, x] of E.entries()) { at(i % 2 || i === E.length - 1 /* no flowers in the faces of those on the second line */ ? 'ledge' : 'sill', x, 38.84); at(i % 2 ? 'hood awnBlue' : 'hood awnGold', x, 44.6); } k.spectator([E[1] + 0.8, 38.9, NORTH - 1], 172, { pose: 'sit', coat: 4 }); k.spectator([E[1] - 1, 38.9, NORTH - 1], 200, { pose: 'loaf', coat: 10 }); k.spectator([W[1] + 1.4, 35.8, NORTH - 1.5], 168, { pose: 'wave', coat: 6 });
  for (const x of [-50.4, -35.5, -27.4, 12.4, 28.4]) at('lampion', x, x > 10 ? 38.4 : laneY(x) + 8.2, true, 1.15); for (const [x, s, t] of [[-43, 'fish', 'SARTO'], [-28.6, 'plank', 'BATHS: NO']] as [number, 'fish' | 'plank', string][]) S.hangingSign(k, [x, laneY(x) + 6.4, NORTH], { rot: 180, scale: 0.4, shape: s, text: t, solid: false });
  for (const [x, y, s] of [[-57.6, 45.2, 1.5], [-29, 45.3, 1.3], [6, 44.2, 1.3], [21, 44.2, 1.1], [43.4, 45.4, 0.75] /* small and high: the second washing line runs right underneath */]) k.place('boug over', { at: [x, y, NORTH - 0.3], rot: 180, scale: s, solid: false }); for (const [x, y] of [[-19.4, 32.2], [48.6, 33.2], [28, 33.3], [5.4, 33.2]]) k.place('boug over', { at: [x, y, SOUTH + 0.4], rot: 0, scale: 0.62, solid: false });
  k.sign({ at: [16.7, 41.2, NORTH - 0.1], rot: 180, size: [3.2, 1.2], text: 'SHH.', fg: INK, bg: '#fff6de', font: 'hand' });
}

// ------------------------------------------------------------------------------------------------------------ dovecote

/** Whitewash, slate and holes: every village out here has one, and every village says theirs is the oldest. */
function dovecote(k: TrackKit): void {
  const [x, z] = DOVE, R = 13.42; for (const [y, h] of [[38.6, 0.5], [51.2, 0.8]]) k.lathe([[R, 0], [R + 0.7, 0.1], [R + 0.7, h - 0.1], [R, h]], { mat: 'curb', at: [x, y, z], sides: 36 });
  k.cyl(R + 0.03, 1.1, { mat: 'paint', tint: COBALT, at: [x, 50.1, z], sides: 36, open: true }); k.cyl(R + 0.03, 0.5, { mat: 'paint', tint: '#d9674a', at: [x, 49.6, z], sides: 36, open: true });
  for (let i = 0; i < 20; i++) for (const [j, y] of [40, 43.6, 47.2].entries()) { const a = (i + (j % 2) * 0.5) * 18; k.group({ at: polar(DOVE, a, R, y), rot: a }, () => { k.extrude([[-0.62, 0], [0.62, 0], [0.62, 1.1], [0.36, 1.6], [0, 1.78], [-0.36, 1.6], [-0.62, 1.1]], 0.1, flat('#4a4078', [0, 0, 0.03])); k.box(1.8, 0.22, 0.8, { mat: 'curb', at: [0, -0.22, 0.4] }); if (j < 2) for (const q of [-1, 1]) k.extrude([[-0.8, 0], [0.8, 0], [0, 1.3]], 0.08, flat(j ? '#e8a63c' : '#4f9fd6', [q * 0.01 + 2.02 * (q > 0 ? 1 : 0), 1.95 + (q > 0 ? 0 : 1.3), 0.03], { rot: [0, 0, q > 0 ? 0 : 180] })); }); }
  for (const [a, y] of [[170, 43.6], [186, 47.2], [150, 43.6], [131, 47.2], [112, 47.2], [94, 43.6], [78, 47.2], [40, 43.6], [22, 47.2], [6, 43.6]]) k.place('dove', { at: polar(DOVE, a, R + 0.45, y + 0.42), rot: a + 40 * Math.sin(a), scale: 0.95, solid: false });
  round(k, DOVE, 15.6, [205, 160, 100, 40], () => 52.4, ['boug over'], { scale: 0.9, turn: 0 }); k.ball(1, { mat: 'metal', tint: GOLD, at: [x, 63.4, z], seg: 10 });
  // they fly round it, always the same way; when the bells go they forget which
  k.mover('doves', { castShadow: false, solid: false, motion: (t, p, q, ctx) => { const a = t * 0.42 + gale(ctx, 6) * 0.9 * Math.sin(t * 0.9); p.set(x, 55 + 2 * Math.sin(t * 0.7) + gale(ctx, 5) * 9, z); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { for (let i = 0; i < 9; i++) { const a = i * 0.36 + 0.5 * Math.sin(i * 3), r = 19 + 3.4 * Math.sin(i * 2.2), y = 2.2 * Math.sin(i * 1.7); k.group({ at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, a * 57.3 + 90, 14 + 10 * Math.sin(i)] }, () => { k.ball(0.55, { ...flat(WHITE, [0, 0, 0], { scale: [0.8, 0.8, 1.6] }), seg: 7 }); k.ball(0.33, { ...flat(WHITE, [0, 0.3, 0.9]), seg: 6 }); for (const s of [-1, 1]) k.quad([s * 0.3, 0.1, 0.5], [s * 2.3, 0.7 + 0.4 * Math.sin(i * 2), 0.1], [s * 2, 0.6, -0.5], [s * 0.3, 0.1, -0.5], { mat: 'feather' }); k.quad([-0.3, 0, -0.7], [0.3, 0, -0.7], [0.55, 0, -1.7], [-0.55, 0, -1.7], { mat: 'feather' }); }); } } });
  // the parapet round the bend
  const P = arc(DOVE, 22, 90, -90, 30, 31, 8), top = (az: number) => 30 + (180 - az) / 180 + 2.5; frieze(k, [{ p: [43, 29.8, 86], w: 8 }, ...P, { p: [42, 31, 130], w: 8 }], -1, 8.75, 0.3, 1.85);
  round(k, DOVE, 31.5, [176, 164, 152, 140, 128, 116, 104, 92, 80], top, ['testa blue', 'geranium pink', 'geranium', 'testa', 'daisies', 'geranium', 'geranium pink']); round(k, DOVE, 30.75, [158, 122, 86], top, ['boug over'], { scale: 0.62 });
  k.spectator([polar(DOVE, 134, 31.4, 0)[0], top(134) + 0.05, polar(DOVE, 134, 31.4, 0)[2]], 314, { pose: 'sit', coat: 8 }); k.spectator([polar(DOVE, 98, 31.4, 0)[0], top(98) + 0.05, polar(DOVE, 98, 31.4, 0)[2]], 280, { pose: 'wave', coat: 2 });
  // kites over the edge of the town: a fish, a cat, a bird that knows better
  ([[118, 53, 47, RED, YELLOW, 0], [92, 60, 53, COBALT, '#ff9ccb', 1], [66, 52, 57, YELLOW, GREEN, 2]] as [number, number, number, Hex, Hex, number][]).forEach(([a, r, y, c, d, i]) => { const h = polar(DOVE, a, r, y); k.mover(`kite${i}`, { castShadow: false, solid: false, motion: (t, p, q, ctx) => { const w = 1 + gale(ctx, 4) * 1.8, u = t * (0.8 + i * 0.13) + i * 2; p.set(h[0] + 2.4 * w * Math.sin(u), h[1] + 1.8 * w * Math.sin(u * 2), h[2] + 1.6 * Math.cos(u)); pose(q, (a + 180) * RAD, 0, 0.44 * w * Math.sin(u + 0.6)); }, build: () => {
    k.extrude([[0, 5], [3, 1], [0, -4], [-3, 1]], 0.12, { ...flat(c, [0, 0, 0]) }); k.extrude([[0, 4.6], [2.7, 1], [0, 1]], 0.16, flat(d, [0, 0, 0])); k.extrude([[0, 1], [0, -3.6], [-2.7, 1]], 0.16, flat(d, [0, 0, 0])); for (const s of [-1, 1]) { k.cyl(0.62, 0.1, { ...flat(WHITE, [s * 1.05, 1.5, 0.1], { rot: [90, 0, 0] }), sides: 10 }); k.cyl(0.3, 0.1, { ...flat(INK, [s * 1.05, 1.5, 0.16], { rot: [90, 0, 0] }), sides: 8 }); k.extrude([[s * 0.6, 4.2], [s * 1.9, 2.6], [s * 1.8, 5]], 0.14, flat(c, [0, 0, 0.02])); } k.box(0.9, 0.16, 0.1, flat(INK, [0, 0.3, 0.14])); // a face, ears, and a tail with bows
    for (let j = 0; j < 6; j++) { const X = 0.7 * Math.sin(j * 1.3), Y = -5 - j * 1.5; k.tube([[0.7 * Math.sin((j - 1) * 1.3) * (j ? 1 : 0), Y + 1.5, 0], [X, Y, 0]], 0.05, { ...flat(WHITE, [0, 0, 0]), sides: 3, straight: true }); for (const s of [-1, 1]) k.extrude([[0, 0], [s * 0.85, 0.42], [s * 0.85, -0.42]], 0.08, flat([RED, YELLOW, SKY][j % 3], [X, Y, 0])); } } }); });
}

// --------------------------------------------------------------------------------------------------------------- market

/** Garlic, plaited: heads of it down both sides of a tail. */
const braid = (k: TrackKit, at: V3): void => k.group({ at }, () => { k.cyl(0.09, 2.6, flat('#d8c894', [0, -2.4, 0], { solid: false })); for (let i = 0; i < 7; i++) k.lathe([[0, -0.3], [0.34, -0.12], [0.36, 0.08], [0.1, 0.36], [0.05, 0.6]], { ...flat(i % 3 === 2 ? '#ecd6e6' : '#fff8ee', [0.26 * (i % 2 ? 1 : -1), -0.35 - i * 0.36, 0.1], { rot: [0, 0, i % 2 ? -38 : 38] }), sides: 7 }); });
const GOODS: Hex[] = ['#e2443a', '#f7a823', '#8fbf4d', '#f6e27a', '#b05fb0', '#ff8a5c'];
function marketLife(k: TrackKit): void {
  const NZ = 138.95, SZ = 121.05, P = windows(-28, 14), M = windows(14, 52), E = windows(5, 44), at = (n: string, x: number, y: number, north: boolean, scale = 1): void => void k.place(n, { at: [x, y, north ? NZ : SZ], rot: north ? 180 : 0, scale, solid: false });
  for (const [i, x] of P.entries()) { at(i % 2 ? 'sill' : 'ledge', x, 39.34, true); at(['hood awnRed', 'hood awnBlue', 'hood awnGold'][i % 3], x, 45.7, true); } for (const [i, x] of M.entries()) { at('sill', x, 39.34, true); at(['hood awnGold', 'hood awnRed', 'hood awnBlue'][i % 3], x, 45.7, true); } for (const [i, x] of E.entries()) { at(i % 2 ? 'sill' : 'ledge', x, 38.84, false); at(['hood awnBlue', 'hood awnGold', 'hood awnRed'][i % 3], x, 44.8, false); }
  k.spectator([P[2] + 0.3, 39.4, NZ - 1], 170, { pose: 'sit', coat: 5 }); k.spectator([P[4] - 0.3, 39.4, NZ - 1], 200, { pose: 'wave', coat: 0 }); k.spectator([E[2], 38.9, SZ + 1], 10, { pose: 'loaf', coat: 7 });
  // what hangs on the hooks: garlic, hams, peppers, fish that were in the race
  const hook = (x: number, y: number, north: boolean, kind: number): void => k.group({ at: [x, y, north ? NZ - 0.5 : SZ + 0.5], rot: north ? 180 : 0 }, () => { k.cyl(0.07, 0.8, { mat: 'metal', tint: IRON, at: [0, 0.1, -0.55], rot: [90, 0, 0], sides: 5 });
    if (kind === 0) braid(k, [0, -0.4, 0]);
    else if (kind === 1) { k.ball(0.72, { ...flat('#c25a48', [0, -1.7, 0], { scale: [1, 1.45, 0.8] }), seg: 8 }); k.ball(0.6, { ...flat('#ffe0c8', [0, -2.2, 0.14], { scale: [1, 0.9, 0.8] }), seg: 7 }); k.cyl(0.13, 0.9, flat('#fff3e0', [0, -0.8, 0])); } // ham
    else if (kind === 2) for (let i = 0; i < 9; i++) k.cone(0.2, 0.95, { ...flat(i % 4 ? RED : '#f7a823', [0.26 * Math.sin(i * 2.4), -0.3 - i * 0.26, 0.2 * Math.cos(i * 2.4)], { rot: [168, i * 80, 14] }), sides: 5 }); // peppers
    else { k.ball(0.55, { ...flat(kind === 3 ? '#7fb2d8' : '#ff9a7a', [0, -1.5, 0], { scale: [0.8, 1.9, 0.5] }), seg: 8 }); k.cone(0.5, 0.8, { ...flat(kind === 3 ? '#5f93c0' : '#e8785c', [0, -0.75, 0], { rot: [180, 0, 0], scale: [1, 1, 0.3] }), sides: 5 }); k.ball(0.13, flat(WHITE, [0.2, -2.1, 0.22])); } });
  for (let i = 0; i < 17; i++) { hook(39.5 - i * 3.9, (i < 4 ? 33.4 : i < 10 ? 35.6 : 38.2) + 0.5 * (i % 2), true, (i * 3 + (i >> 2)) % 5); if (i < 9) hook(40.6 - i * 3.9, (i < 4 ? 33.2 : 35.4) + 0.5 * (i % 2), false, (i * 2 + 1) % 5); }
  // shop boards
  for (const [x, y, n, t, c] of [[33, 36.2, true, 'FISH', COBALT], [17.4, 37.4, true, 'MORE FISH', '#c0405a'], [-3, 41.2, true, 'CHEESE (FISH)', '#2f8f5a'], [24.5, 36.6, false, 'YARN & SON', '#8a4fa8'], [8.6, 37.4, false, 'NO REFUNDS', '#c0405a']] as [number, number, boolean, string, Hex][]) k.sign({ at: [x, y, n ? NZ - 0.12 : SZ + 0.12], rot: n ? 180 : 0, size: [t.length * 0.62 + 2, 1.9], text: t, fg: '#fffaf0', bg: c, border: '#fffaf0', font: 'display' });
  // crates below, where one looks down between the bounces
  for (let i = 0; i < 9; i++) for (const n of [true, false]) { const x = 38 - i * 4.4, z = n ? 137.9 : 122.1; if (!n && i > 7) continue; k.group({ at: [x, (i < 4 ? 28.9 : i < 8 ? 31.4 : 35) - 0.1, z], rot: n ? 180 : 0 }, () => { k.box(3.3, 0.9, 1.5, { mat: 'wood', at: [0, 0, 0], rot: [18, 0, 0] }); for (let j = 0; j < 6; j++) k.ball(0.48, { ...flat(GOODS[(i * 2 + (n ? 1 : 0)) % 6], [-1.3 + (j % 4) * 0.86 + (j > 3 ? 0.4 : 0), 0.98 + (j > 3 ? 0.2 : 0), (j > 3 ? -0.3 : 0.32)]), seg: 6 }); }); }
  for (const [a, b] of [[[41, 48.6, NZ], [31, 45, SZ]], [[31, 45, SZ], [16, 48.8, NZ]], [[16, 48.8, NZ], [5.6, 45, SZ]], [[5.6, 45, SZ], [-8, 52.6, NZ]], [[-8, 52.6, NZ], [-20, 47.4, SZ]]] as [V3, V3][]) S.stringLights(k, a, b, { scale: 0.4, count: 7, sag: 1.2 });
  for (const [x, y, n, s] of [[13.9, 48.6, true, 1.5], [-27.4, 52, true, 1.3], [41, 48.2, true, 1.2], [5.2, 44.2, false, 1.2], [43.6, 44.2, false, 1.3]] as [number, number, boolean, number][]) k.place('boug over', { at: [x, y, n ? NZ - 0.2 : SZ + 0.2], rot: n ? 180 : 0, scale: s, solid: false });
  // her window: a striped hood, geraniums, two lamps. Everybody comes in this way
  const X = -27.35; for (let i = 0; i < 9; i++) { const z = 121.9 + i * 1.8; k.quad([X + 3.4, 52.4, z + 1.8], [X + 3.4, 52.4, z], [X, 54.6, z], [X, 54.6, z + 1.8], { mat: 'linen', tint: i % 2 ? WHITE : '#e2443a' }); k.extrude([[-0.9, 0], [0.9, 0], [0.9, -0.7], [0, -1.15], [-0.9, -0.7]], 0.07, { ...flat(i % 2 ? WHITE : '#e2443a', [X + 3.4, 52.4, z + 0.9]), rot: 90 }); }
  for (const z of [124, 128, 132, 136]) k.place('sill', { at: [X, 40.6, z], rot: 90, scale: 0.98, solid: false }); for (const z of [122, 138]) k.place('boug over', { at: [X - 0.1, 51.4, z], rot: 90, scale: 0.8, solid: false }); k.sign({ at: [X + 0.2, 60.4, 130], rot: 90, size: [12, 4.4], text: 'NONNA', fg: '#c0405a', font: 'hand', bg: '#fff6de', border: '#c0405a' });
}

// ---------------------------------------------------------------------------------------------------------------- Nonna

function nonnaMore(k: TrackKit): void {
  const y = NONNA, s = 0.5; for (let i = 0; i < 6; i++) k.box(1.1, 1.3, 30.6, { mat: 'wood', at: [-77 + i * 9, y + 12.7, 130] }); // beams
  for (const x of [-68, -41]) H.pendantLamp(k, [x, y + 14, 130], { scale: 0.72, drop: 4, solid: false, light: false });
  for (const [x, z] of [[-46.4, 144.6], [-45.2, 144.6], [-31.2, 144.6]]) braid(k, [x, y + 9.4, z]);
  H.wallShelf(k, [-36.4, y + 6.6, 145.2], { rot: 180, scale: s, solid: false }); H.radiator(k, [-60.4, y, 144.6], { rot: 180, scale: s, cat: true, solid: false }); H.recordPlayer(k, [-73.4, y + 2.6, 143.4], { rot: 180, scale: 0.7, playing: true, solid: false }); k.box(4.4, 2.6, 2.6, { mat: 'wood', at: [-73.4, y, 143.4] }); k.cyl(1.9, 0.05, { ...flat(WHITE, [-73.4, y + 2.6, 143.4], { scale: [1.15, 1, 0.8] }), sides: 14 });
  H.basket(k, [-48.6, y, 122.4], { scale: 0.8, fill: 'yarn', solid: false }); H.basket(k, [-45, y, 143], { scale: 0.7, fill: 'laundry', solid: false }); H.umbrellaStand(k, [-31, y, 116.2], { scale: s, solid: false }); H.slippers(k, [-49.4, y, 122.6], { scale: 0.7, rot: 160, solid: false });
  // crochet: what does not move gets a doily
  const doily = (at: V3, r: number, rot: V3 = [0, 0, 0]): void => k.group({ at, rot }, () => { k.cyl(r, 0.05, { ...flat(WHITE, [0, 0, 0]), sides: 18 }); for (let i = 0; i < 10; i++) k.cyl(r * 0.24, 0.04, { ...flat(WHITE, [Math.sin(i * 0.628) * r, 0, Math.cos(i * 0.628) * r]), sides: 8 }); for (let i = 0; i < 6; i++) k.cyl(r * 0.13, 0.07, { ...flat('#f3b7c4', [Math.sin(i * 1.047) * r * 0.55, 0, Math.cos(i * 1.047) * r * 0.55]), sides: 6 }); });
  doily([-37.6, y + 3.78, 118], 1.7); doily([-67, y + 3.2, 117.2], 1.2, [-70, 0, 0]); doily([-70.4, y + 3.3, 117.2], 1.1, [-70, 0, 0]); doily([-63.6, y + 3.3, 117.2], 1.1, [-70, 0, 0]);
  // her grandchildren: eleven, all of them in the washing trade
  for (let i = 0; i < 5; i++) k.group({ at: [-57.6 + i * 2.1, y + 7 + (i % 2) * 1.9, 145.24], rot: 180 }, () => { k.box(1.5, 1.7, 0.14, { mat: 'metal', tint: GOLD, at: [0, 0, 0.06] }); k.box(1.2, 1.4, 0.06, flat([SKY, LEMON, ROSE, MINT, PEACH][i], [0, 0.15, 0.14])); k.ball(0.36, { ...flat(['#f39a3d', WHITE, '#8f8fa8', INK, '#c98a52'][i] as Hex, [0, 0.62, 0.2], { scale: [1, 0.9, 0.3] }), seg: 8 }); for (const q of [-1, 1]) k.cone(0.13, 0.3, { ...flat(['#f39a3d', WHITE, '#8f8fa8', INK, '#c98a52'][i] as Hex, [q * 0.22, 0.86, 0.2]), sides: 4 }); });
  // round the balcony door
  for (const z of [118.4, 141.6]) k.place('boug over', { at: [-83.4, y + 12.6, z], rot: 270, scale: 1.3, solid: false }); for (const [z, n] of [[122.6, 'testa'], [137.2, 'geranium pink']] as [number, string][]) k.place(n, { at: [-88.8, y, z], rot: 90, solid: false });
}

// ------------------------------------------------------------------------------------------------------------ terraces

function terraceMore(k: TrackKit): void {
  const C1: [number, number] = [-116, 156], C2: [number, number] = [-116, 198];
  // lights and pots along the outside of both bends: they show the line long before one sees the road
  const poles = [186, 208, 230, 252, 274].map((a) => polar(C1, a, 36.4, 34.4)), Q = [276, 298, 320, 342].map((a) => polar(C2, a, 36.4, 35.6)); for (const L of [poles, Q]) { for (const p of L) { k.cyl(0.24, 14.6, { mat: 'metal', tint: IRON, at: p, sides: 6 }); k.ball(0.5, { mat: 'metal', tint: GOLD, at: [p[0], p[1] + 14.9, p[2]], seg: 8 }); } for (let i = 0; i < L.length - 1; i++) S.stringLights(k, [L[i][0], L[i][1] + 14.3, L[i][2]], [L[i + 1][0], L[i + 1][1] + 14.3, L[i + 1][2]], { scale: 0.42, count: 6, sag: 1.5 }); }
  round(k, C1, 34.6, [192, 201, 212, 222, 234, 244, 256, 266], (a) => 38.6 + (a - 180) / 90, ['testa', 'geranium', 'geranium pink', 'daisies', 'testa blue', 'geranium']); round(k, C2, 34.6, [282, 292, 304, 314, 326, 336, 348], (a) => 39.6 + (a - 270) / 90, ['geranium pink', 'testa', 'daisies', 'geranium']);
  // the mattress people advertise
  k.group({ at: [-160.5, 35.6, 191], rot: 168 }, () => { for (const q of [-8, 8]) k.cyl(0.4, 9, { mat: 'metal', tint: IRON, at: [q, 0, -0.6], sides: 6 }); k.box(24, 10.4, 0.5, { mat: 'wood', at: [0, 8.4, -0.3] }); k.sign({ at: [0, 14.8, 0.02], size: [22.6, 6], text: 'FALL FOR US', fg: '#fffaf0', bg: '#c0405a', border: '#fffaf0', font: 'display' }); k.sign({ at: [0, 10.4, 0.02], size: [22.6, 2.8], text: 'MATERASSI MORFEO. LANDED ON SINCE 1911', fg: INK, bg: '#fff6de', font: 'serif' }); H.catFigure(k, '#f39a4a', { size: 5, mood: 'sleep', n: 10 }); });
  // what people keep up here
  S.washingLine(k, [-165, 43.4, 118], [-140, 43.4, 116], { scale: 0.42, seed: 31, sag: 1.4 }); for (const p of [[-165, 118], [-140, 116]]) k.cyl(0.22, 9.2, { mat: 'metal', tint: IRON, at: [p[0], 34.4, p[1]], sides: 6 }); k.place('boug bush', { at: [-121, 34.4, 147], scale: 1.2, solid: false }); k.place('boug bush', { at: [-108.5, 34.4, 158], scale: 1, solid: false }); k.place('cypress near', { at: [-126.5, 34.4, 160], scale: 0.7, solid: false }); k.place('cypress near', { at: [-122.4, 34.4, 163.6], scale: 0.8, solid: false });
  N.paddlingPool(k, [-114.5, 34.4, 165], { scale: 0.42, solid: false }); k.spectator([-119.4, 34.4, 168.4], 300, { pose: 'wave', coat: 9 }); for (const [x, z, n] of [[-130.4, 206, 'cypress near'], [-122.6, 205.6, 'boug bush'], [-127, 214.6, 'boug bush'], [-166, 214, 'boug bush'], [-163.4, 238, 'cypress near']] as [number, number, string][]) k.place(n, { at: [x, 35.6, z], rot: x, scale: 0.85, solid: false });
  // a painter. He has been told that it is not like
  k.group({ at: [-158.5, 34.4, 148.6], rot: 250 }, () => { for (const q of [-1, 1]) k.box(0.2, 5, 0.2, { mat: 'wood', at: [q * 1, 0, 0.3], rot: [-8, 0, q * -6] }); k.box(4, 3, 0.2, { ...flat(WHITE, [0, 2, 0.6], { rot: [-8, 0, 0] }) }); k.box(3.6, 1.2, 0.06, flat('#3f8fd8', [0, 2.2, 0.76], { rot: [-8, 0, 0] })); k.ball(0.6, { ...flat('#f7a823', [0.6, 4, 0.55], { scale: [1.5, 0.8, 0.2] }), seg: 8 }); }); k.spectator([-155.4, 34.4, 147.4], 290, { pose: 'sit', coat: 3 });
}
