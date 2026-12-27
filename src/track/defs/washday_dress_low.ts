// WASHDAY HEIGHTS, part 8: the lower town in its Sunday best. Sea front, golden fish, gelato, church bend, Santa Gatta, stairs, belvedere, washerwomen. Decoration only: nothing in here can be bumped into.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { AXIS, CHURCH, FOUNTAIN, WASH } from './washday_low.ts';
import { BLUE, CLAY, CREAM, GOLD, GREEN, INK, IRON, LEMON, MINT, PEACH, RAD, RED, ROSE, SKY, WHITE, YELLOW, arc, arch, flat, line, type XZ } from './washday_town.ts';
import { COBALT, LILAC, MAGENTA, frieze, polar, round, windows } from './washday_trim.ts';

export function dressLow(k: TrackKit): void { k.deco(() => { seafront(k); churchBend(k); santaGatta(k); stairway(k); arcadeLife(k); belvedereLife(k); washers(k); }); }

/** Height of the street round the church at an azimuth (180 = where it leaves the square, 0 = where it arrives at the stairs). */
const climb = (az: number): number => 8 * Math.min(1, Math.max(0, (180 - az) / 180));

// -------------------------------------------------------------------------------------------------------------- piazza

export function seafront(k: TrackKit): void {
  frieze(k, line([-44.6, 0, -50.33], [158.6, 0, -50.33], 1, 2), -1, 0, 0.3, 1.9, true);
  for (let x = -40; x < 156; x += 9.5) { if (x > -30 && x < 14) continue; k.place(['geranium', 'testa', 'geranium pink', 'daisies'][Math.round((x + 40) / 9.5) % 4], { at: [x + 4.5, 2.9, -51], rot: x * 3, scale: 0.8, solid: false }); }
  goldenFish(k, [FOUNTAIN[0], 13, FOUNTAIN[1]]); gelato(k, [64, 0, -9.5]);
  for (const [a, b] of [[[-44, 14.6, 6], [-31.4, 11.6, -8.5]], [[-31.4, 11.6, -8.5], [-44, 15, -24]], [[-44, 15, -24], [-38.9, 11, -1]]] as [V3, V3][]) S.stringLights(k, a, b, { scale: 0.36, count: 7, sag: 1.6 });
  for (const [x, z, n] of [[-43, 5.6, 'boug bush'], [-43.4, -26, 'cypress near'], [-43.6, -33.5, 'cypress near'], [55.2, 4.4, 'boug bush'], [82.5, 4.6, 'boug bush'], [-21, 5.8, 'geranium'], [-22.6, 6.4, 'geranium pink'], [44.6, 5.8, 'geranium'], [42.7, 6.3, 'daisies']] as [number, number, string][]) k.place(n, { at: [x, 0, z], rot: x * 5, scale: n === 'boug bush' ? 1.1 : 1, solid: false });
  // window sills and little awnings of the houses round the square, exactly on the painted windows
  for (const x of windows(56, 83.6)) { k.place('sill', { at: [x, 3.84, 5.95], rot: 180, solid: false }); k.place('hood awnBlue', { at: [x, 22.2, 5.9], rot: 180, solid: false }); k.place('sill', { at: [x, 15.84, 5.95], rot: 180, solid: false }); }
  for (const [i, x] of windows(32, 56).entries()) { k.place(i % 2 ? 'hood awnGold' : 'hood awnRed', { at: [x, 10.4, 7.85], rot: 180, solid: false }); if (i % 2 === 0) k.place('sill', { at: [x, 3.84, 7.85], rot: 180, solid: false }); } k.place('door blue', { at: [windows(32, 56)[1], 0, 7.85], rot: 180, solid: false });
  k.place('boug over', { at: [31.4, 13.6, 7.2], rot: 180, scale: 1.2, solid: false }); k.place('boug over', { at: [56, 13.4, 7.1], rot: 180, scale: 1.1, solid: false }); k.place('door green', { at: [windows(56, 83.6)[1], 0, 5.95], rot: 180, solid: false }); k.place('lampion', { at: [windows(56, 83.6)[1] + 3.4, 6.4, 5.95], rot: 180, solid: false });
  for (const [x, z] of [[-41, -40], [60, -23.4], [98, -47.8], [31.6, 6.2]]) k.place('petals', { at: [x, 0.03, z], rot: x * 9, scale: 1.4, solid: false });
}

/** Leaps out of the topmost bowl with its mouth open. Bronze, gilded, and polished by paws up to where they reach. */
function goldenFish(k: TrackKit, at: V3): void {
  const g = { mat: 'metal', tint: GOLD } as const, dark = { mat: 'metal', tint: '#d98f1f' } as const; k.group({ at, rot: 212, scale: 1.18 }, () => {
    k.group({ at: [0, 0, 0], scale: [0.78, 1, 1] }, () => k.tube([[0, -0.5, -2.2], [0, 0.4, -1.3], [0, 1.7, -0.5], [0, 3.1, 0.1], [0, 4.4, 0.9], [0, 5.1, 1.9]], (t) => 0.32 + 1.25 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.04)) ** 0.8 * (t > 0.9 ? 1 - (t - 0.9) * 3.4 : 1), { ...g, sides: 14, step: 0.42 }));
    k.torus(0.5, 0.2, { ...dark, at: [0, 5.2, 2.05], rot: [48, 0, 0], seg: 14, sides: 6 });
    for (const q of [-1, 1]) { k.ball(0.5, { ...flat(WHITE, [q * 0.92, 4.35, 0.9]), seg: 10 }); k.ball(0.3, { ...flat(INK, [q * 1.2, 4.45, 1.08]), seg: 8 }); k.extrude([[0, 0], [1.5, 0.5], [2.1, 1.6], [1, 1.3], [0.2, 0.9]], 0.16, { ...dark, at: [q * 1.05, 2.3, 0.1], rot: [0, q > 0 ? -28 : 208, 0] }); k.extrude([[0, 0], [0.7, 1.7], [0.2, 3.1], [-0.5, 1.6]], 0.22, { ...dark, at: [0, -0.4, -2.2], rot: [-62 + q * 34, 0, 0], scale: [1.5, 1, 1] }); }
    for (let i = 0; i < 6; i++) { const t = i / 5; k.cone(0.34, 1.5 - Math.abs(t - 0.45), { ...dark, at: [0, 1.6 + t * 3.1, -1.55 + t * 1.35], rot: [-62 + t * 14, 0, 0], scale: [0.4, 1, 1], sides: 5 }); }
    for (let i = 0; i < 5; i++) k.torus(1.02 - Math.abs(i - 1.6) * 0.1, 0.07, { ...dark, at: [0, 1.4 + i * 0.62, -0.6 + i * 0.32], rot: [-66 + i * 6, 0, 0], seg: 12, sides: 3, scale: [0.9, 1, 1.24] }); // scales, more or less
    k.tube([[0, 5.3, 2.1], [0, 7.2, 3.2], [0, 7.4, 4.6], [0, 5.2, 5.9], [0, 0.6, 7.1], [0, -5, 7.9], [0, -10.5, 8.4]], (t) => 0.2 + t * 0.26, { mat: 'water', sides: 6, step: 1.6 });
  });
  for (let i = 0; i < 8; i++) { const a = i * 45 + 22; k.ball(0.55, { mat: 'paint', tint: '#e8f8ff', at: polar(FOUNTAIN, a - 22, 12 + (i % 2) * 0.6, 0.5), seg: 7, squash: 0.6 }); k.ball(0.35, { mat: 'paint', tint: '#e8f8ff', at: polar(FOUNTAIN, a - 16, 12.8, 0.5), seg: 6, squash: 0.6 }); } // splashes
  for (const [a, r, c] of [[40, 15, YELLOW], [150, 13.8, YELLOW], [255, 15.6, '#ff9ccb'], [300, 10, YELLOW]] as [number, number, Hex][]) N.rubberDuck(k, polar(FOUNTAIN, a, r, 0.5), { scale: 0.5, rot: a, color: c });
}

/** Six flavours. They are all fish. */
function gelato(k: TrackKit, at: V3): void { k.group({ at, rot: 196 }, () => {
  k.box(6.4, 2.6, 2.8, { ...flat('#fff1d8', [0, 0.9, 0]), round: 0.25 }); for (let i = 0; i < 7; i++) k.box(0.46, 2.2, 0.06, flat(i % 2 ? '#ff9ccb' : '#7fd0dc', [-2.7 + i * 0.9, 1.1, 1.42])); k.box(6.8, 0.3, 3.2, flat('#7a4a34', [0, 3.5, 0]));
  ['#ff9ccb', '#bfe58a', '#fff3b0', '#9fd8ff', '#c9a2ff', '#ffb37a'].forEach((c, i) => { k.cyl(0.48, 0.2, { mat: 'metal', tint: '#dfe6ee', at: [-2.4 + i * 0.96, 3.76, 0.1], sides: 10 }); k.ball(0.45, { ...flat(c as Hex, [-2.4 + i * 0.96, 3.95, 0.1]), seg: 8 }); });
  for (const q of [-1, 1]) { k.cyl(0.95, 0.3, { mat: 'metal', tint: IRON, at: [q * 2.2 - 0.0, 0.95, 1.5], rot: [90, 0, 0], sides: 14 }); k.cyl(0.6, 0.36, { ...flat(CREAM, [q * 2.2, 0.95, 1.5], { rot: [90, 0, 0] }), sides: 10 }); k.cyl(0.11, 5.4, { mat: 'metal', tint: GOLD, at: [q * 2.9, 3.6, -1], sides: 6 }); }
  for (let i = 0; i < 6; i++) k.quad([-3.6 + i * 1.2, 7.7, 2.5], [-2.4 + i * 1.2, 7.7, 2.5], [-2.4 + i * 1.2, 9.4, -1], [-3.6 + i * 1.2, 9.4, -1], { mat: 'linen', tint: i % 2 ? WHITE : '#ff9ccb' }); for (let i = 0; i < 6; i++) k.quad([-3.6 + i * 1.2, 8.6, -2.6], [-2.4 + i * 1.2, 8.6, -2.6], [-2.4 + i * 1.2, 9.4, -1], [-3.6 + i * 1.2, 9.4, -1], { mat: 'linen', tint: i % 2 ? WHITE : '#ff9ccb' });
  k.sign({ at: [0, 6.6, 2.4], size: [6.6, 1.5], text: 'GELATO: 6 KINDS OF FISH', fg: '#c0405a', bg: '#fff6e4', font: 'hand', border: '#ff9ccb' }); k.cone(1.1, 3.4, { mat: 'wicker', at: [3.4, 14, -1], rot: [180, 0, 0], sides: 10 }); k.ball(1.25, { ...flat('#ff9ccb', [3.4, 14.3, -1]), seg: 12 }); k.ball(1, { ...flat('#fff3b0', [3.4, 15.8, -1]), seg: 11 }); for (const q of [-0.5, 0.5]) k.cone(0.34, 0.8, { ...flat('#fff3b0', [3.4 + q, 16.5, -1]), sides: 5 }); k.cyl(0.14, 7, { mat: 'metal', tint: GOLD, at: [3.4, 3.7, -1], sides: 6 }); // a cone with ears, so that nobody misses it
  k.cone(0.36, 1, { mat: 'wicker', at: [-4.6, 0.75, 3.8], rot: [160, 0, 30], sides: 7 }); k.ball(0.7, { ...flat('#ff9ccb', [-5, 0.12, 4.3]), seg: 8, squash: 0.35 }); // a tragedy
}); k.spectator([at[0] - 3.4, 0, at[2] - 5.4], 24, { pose: 'sit', coat: 4 }); k.spectator([at[0] + 0.6, 0, at[2] - 6.2], 8, { pose: 'wave', coat: 10 }); }

// ------------------------------------------------------------------------------------------------------------- church bend

function churchBend(k: TrackKit): void {
  const P = arc(CHURCH, 36, 90, -90, 0.06, 8, 8), top = (az: number) => climb(az) + 2.5, out = (az: number) => polar(CHURCH, az, 47.6, 0);
  frieze(k, [{ p: [104, 0.085, -34], w: 8 }, ...P, { p: [86, 8, 38], w: 8 }], -1, 8.75, 0.3, 1.85);
  k.sweep(P, [[8.73, 0.2], [8.73, 1.7]], { mat: 'paint', tint: '#d9674a', smooth: false }); k.sweep(P, [[8.7, 1.7], [8.7, 1.95]], { mat: 'paint', tint: COBALT, smooth: false }); // the painted foot of every wall south of here
  round(k, CHURCH, 45.6, [172, 163, 154, 145, 136, 127, 118, 109, 100, 91, 82, 73, 64, 55, 46], top, ['geranium', 'testa', 'geranium pink', '', 'daisies', 'geranium', 'testa blue', '', 'geranium pink'], { scale: 0.95 }); round(k, CHURCH, 44.75, [149.5, 113.5, 77.5, 41.5], (a) => top(a) + 0.1, ['boug over'], { scale: 0.62 });
  const L = [168, 146, 124, 102, 80, 58, 36].map((a) => ({ a, p: out(a), h: 14.4 + climb(a) * 0.86 })); for (const { a, p, h } of L) S.streetLamp(k, [p[0], 0, p[2]], { scale: h / 37, rot: a + 180, light: false, solid: false });
  for (let i = 0; i < L.length - 1; i++) { const u = L[i], v = L[i + 1]; S.bunting(k, [u.p[0], u.h - 2.6, u.p[2]], [v.p[0], v.h - 2.6, v.p[2]], { scale: 0.44, kind: i % 2 ? 'fish' : 'flags', sag: 1.7 }); }
  // the corner over the harbour: pines, a boat that has given up, nets, a gull with an opinion
  for (const [x, z, s, r] of [[148, -41, 1.15, 0], [155, -24, 0.92, 80], [139.5, -47.5, 0.8, 200], [154.6, 34.5, 0.95, 140]]) k.place('pinea', { at: [x, 0, z], rot: r, scale: s, solid: false });
  S.rowBoat(k, [151, 0.4, -34], { scale: 0.46, rot: 40, color: COBALT, text: 'THE CODFATHER', tilt: 8, solid: false }); S.fishingNet(k, [142, 0, -42], { scale: 0.4, rot: 130, solid: false }); N.seagull(k, [151, 3.2, -31.6], { scale: 0.34, rot: 300, loot: 'fish', solid: false }); S.barrel(k, [146.6, 0, -34.6], { scale: 0.4, solid: false }); for (const [x, z] of [[134.6, -45], [143, -37.6]]) k.place('boug bush', { at: [x, 0, z], rot: x, solid: false });
  k.spectator([polar(CHURCH, 131.5, 45.5, 0)[0], top(131.5) + 0.05, polar(CHURCH, 131.5, 45.5, 0)[2]], 312, { pose: 'wave', coat: 6 }); k.spectator([polar(CHURCH, 86.5, 45.5, 0)[0], top(86.5) + 0.05, polar(CHURCH, 86.5, 45.5, 0)[2]], 262, { pose: 'loaf', coat: 0 }); k.spectator([polar(CHURCH, 59.5, 45.5, 0)[0], top(59.5) + 0.05, polar(CHURCH, 59.5, 45.5, 0)[2]], 240, { pose: 'sit', coat: 8 });
  // peach house and lemon house look down on it all
  for (const [i, x] of windows(134, 156).entries()) { k.place('sill', { at: [x, 15.84, 39.95], rot: 180, solid: false }); k.place(['hood awnGold', 'hood awnBlue', 'hood awnRed'][i], { at: [x, 10.6, 39.9], rot: 180, solid: false }); }
  for (const [i, x] of windows(98, 134).entries()) { k.place(i === 3 ? 'ledge' : 'sill', { at: [x, 17.84, 48.35], rot: 180, solid: false }); k.place('hood awnRed', { at: [x, 12.6, 48.3], rot: 180, solid: false }); } k.spectator([windows(98, 134)[3], 17.9, 47.4], 180, { pose: 'sit', coat: 3 });
  k.place('boug over', { at: [134, 22.6, 48.2], rot: 180, scale: 1.3, solid: false }); k.place('boug over', { at: [155.4, 20, 39.8], rot: 180, scale: 1.2, solid: false });
}

/** What makes a church of a cheese: cornices, a band of tiles, round windows, a gallery with columns, ribs on the dome. */
export function santaGatta(k: TrackKit): void {
  const [x, z] = CHURCH, pane: Hex[] = ['#e8505b', '#f9c440', '#3f7fd0', '#49b38a', '#e98fc0', '#f28a3c'];
  k.lathe([[27.02, 22.1], [27.85, 22.5], [27.85, 22.95], [27.3, 23.3], [27.02, 23.3]], { mat: 'curb', at: [x, 0, z], sides: 56 }); k.cyl(27.14, 2.5, { mat: 'azulejo', tint: SKY, at: [x, 23.4, z], sides: 56, open: true });
  for (let i = 0; i < 28; i++) k.group({ at: polar(CHURCH, i * 12.857, 27.4, 25.2), rot: i * 12.857 }, () => k.box(1.1, 0.8, 0.9, { mat: 'curb', at: [0, 0, 0] })); // teeth under the gutter
  for (const a of [152.5, 125.5, 98.5, 71.5, 44.5, 184, 264, 290, 8]) k.group({ at: polar(CHURCH, a, 27.05, climb(Math.min(180, a)) + 13.4), rot: a }, () => { k.cyl(2.35, 0.5, { mat: 'curb', at: [0, 0, 0], rot: [90, 0, 0], sides: 14 }); k.cyl(1.9, 0.56, { ...flat('#3a3f78', [0, 0, 0], { rot: [90, 0, 0] }), sides: 10 }); for (let j = 0; j < 6; j++) k.cyl(0.62, 0.62, { ...flat(pane[j], [Math.sin(j * 1.047) * 1.12, Math.cos(j * 1.047) * 1.12, 0], { rot: [90, 0, 0] }), sides: 7 }); k.cyl(0.42, 0.62, { ...flat('#fff3c4', [0, 0, 0], { rot: [90, 0, 0] }), sides: 6 }); });
  // gallery
  for (let i = 0; i < 12; i++) { const a = i * 30 + 6; k.group({ at: polar(CHURCH, a, 18.95, 28), rot: a }, () => { k.box(3.2, 6.55, 0.24, flat('#3b4a86', [0, 0.2, 0])); arch(k, { at: [0, 0.2, 0.2], rot: 0, w: 3, h: 6, f: 0.6, t: 0.5 }); for (const y of [1.6, 3.2]) k.box(3, 0.16, 0.3, { mat: 'curb', at: [0, y, 0.05] }); k.box(0.16, 5.6, 0.3, { mat: 'curb', at: [0, 0.2, 0.05] }); }); k.group({ at: polar(CHURCH, a + 15, 19.7, 27.4), rot: a + 15 }, () => { k.cyl(0.62, 7.9, { mat: 'curb', at: [0, 0.6, 0], r2: 0.52, sides: 10 }); k.box(1.7, 0.6, 1.7, { mat: 'curb', at: [0, 0, 0] }); k.box(1.7, 0.6, 1.7, { mat: 'curb', at: [0, 8.4, 0] }); }); }
  // ribs, each with a brass knob
  for (let i = 0; i < 12; i++) { const a = i * 30, P = [0, 18, 36, 54, 72, 81].map((e): V3 => polar(CHURCH, a, Math.cos(e * RAD) * 19.1, 37 + Math.sin(e * RAD) * 19.1)); k.tube(P, 0.42, { mat: 'curb', sides: 5, step: 4 }); k.ball(0.75, { mat: 'metal', tint: GOLD, at: polar(CHURCH, a, 19.7, 37.8), seg: 8 }); }
  // lantern, and on top the holy fish, who is also the weather man
  k.lathe([[4.6, 55], [4.6, 55.9], [3.6, 56.2]], { mat: 'curb', at: [x, 0, z], sides: 20 }); for (let i = 0; i < 6; i++) k.cyl(0.4, 4.6, { mat: 'curb', at: polar(CHURCH, i * 60, 2.7, 56), sides: 8 }); k.cyl(3.6, 0.7, { mat: 'curb', at: [x, 60.5, z], sides: 20 }); k.ball(3, { mat: 'azulejo', tint: SKY, at: [x, 61.1, z], part: 0.5, seg: 18 }); k.ball(1.3, { mat: 'lamp', at: [x, 58, z], seg: 9 });
  k.cyl(0.18, 5, { mat: 'metal', tint: GOLD, at: [x, 63.6, z], sides: 6 });
  k.mover('weatherfish', { solid: false, motion: (t, p, q, ctx) => { const w = ctx.finalT < 0 ? 0 : Math.min(1, ctx.finalT / 3), a = 0.6 * Math.sin(t * 0.31) + 0.4 * Math.sin(t * 0.83) + 1.4 + w * 0.5 * Math.sin(t * 7); p.set(x, 68.4, z); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { const g = { mat: 'metal', tint: GOLD } as const; k.ball(1.6, { ...g, at: [0, 0, 0], scale: [0.36, 0.9, 1.7], seg: 12 }); for (const q of [-1, 1]) k.cone(1, 2.6, { ...g, at: [0, 0, -2], rot: [-90 + q * 32, 0, 0], scale: [0.24, 1, 1], sides: 6 }); k.cone(0.9, 1.5, { ...g, at: [0, 1, -0.3], rot: [-28, 0, 0], scale: [0.2, 1, 1], sides: 5 }); k.ball(0.32, { ...flat(INK, [0, 0.4, 1.5], { scale: [1.9, 1, 1] }), seg: 7 }); } });
  round(k, CHURCH, 28.05, [172, 139, 98, 62, 24, 236, 268, 304], () => 27.2, ['boug over'], { scale: 1.25, turn: 0 });
  // round the door and the apse window
  k.group({ at: polar(CHURCH, 330, 27.7, 8), rot: 330 }, () => { k.place('boug arch', { at: [-3, 0, 0.6], scale: 1.75, solid: false }); for (const q of [-1, 1]) k.place(q > 0 ? 'testa' : 'geranium pink', { at: [q * 9.4, 0, 1.6], scale: 1.1, solid: false }); }); k.place('boug over', { at: polar(CHURCH, 210, 28, 22), rot: 210, scale: 1.1, solid: false });
}

// ----------------------------------------------------------------------------------------------------------------- stairs

export function stairway(k: TrackKit, back = false): void { // `back`: they come down the stairs, and read the sign from the other side
  const W = windows(56, 98), y = (x: number) => 8 + (12 * Math.min(42, Math.max(0, 92 - x))) / 42, wall = 46.35;
  k.place('door blue', { at: [W[3], y(W[3]) - 0.2, wall], rot: 180, solid: false }); k.place('door red', { at: [73, y(73) - 0.2, wall], rot: 180, solid: false }); k.place('boug arch', { at: [73, y(73) - 0.1, wall - 0.2], rot: 180, scale: 0.95, solid: false }); k.place('boug arch', { at: [W[3], y(W[3]), wall - 0.2], rot: 180, scale: 0.9, solid: false });
  for (const [i, x] of W.entries()) { k.place(i === 2 ? 'ledge' : 'sill', { at: [x, 17.84, wall], rot: 180, solid: false }); if (i !== 0) k.place(i % 2 ? 'hood awnGold' : 'hood awnBlue', { at: [x, 24.4, wall], rot: 180, solid: false }); } k.spectator([W[2] + 0.4, 17.9, wall - 1], 190, { pose: 'loaf', coat: 1 }); k.spectator([W[2] - 1.3, 17.9, wall - 1], 150, { pose: 'sit', coat: 11 });
  for (const x of [89.6, 81.2, 64.4]) k.place('lampion', { at: [x, y(x) + 7.6, wall], rot: 180, scale: 1.1, solid: false });
  for (const [i, x] of [90.4, 80.2, 69.4, 66.2, 62.6].entries()) k.place(['geranium', 'testa', 'geranium pink', 'geranium', 'daisies'][i], { at: [x, y(x) + 0.05, 45.4], rot: x * 7, scale: 0.86, solid: false });
  // over the top step, high enough for a leap with a feather
  const X = 54.4; k.cyl(0.45, 17, { mat: 'curb', at: [X, 14, 28], sides: 10 }); k.cyl(0.45, 9, { mat: 'curb', at: [X, 22.6, 47.4], sides: 10 }); for (const q of [-0.5, 0.5]) k.box(0.4, 0.55, 23, { mat: 'wood', at: [X + q, 30.6, 37.7] }); for (let i = 0; i < 8; i++) k.box(2.6, 0.32, 0.3, { mat: 'wood', at: [X, 31.1, 28 + i * 2.8] });
  for (const [z, s, r] of [[28.4, 0.95, 90], [31.6, 0.7, 90], [44.2, 0.75, 90], [47.4, 1, 90], [29.6, 0.8, 270], [45.6, 0.85, 270]]) k.place('boug over', { at: [X + (r === 90 ? 0.8 : -0.8), 31.2, z], rot: r, scale: s, solid: false }); for (const q of [-3.4, 3.4]) k.box(0.1, 1, 0.1, { mat: 'metal', tint: IRON, at: [X + 0.5, 29.7, 37.8 + q] }); k.box(0.24, 2.2, 9.8, { ...flat(COBALT, [X + 0.5, 27.6, 37.8]) }); k.sign({ at: [X + (back ? 0.34 : 0.66), 28.7, 37.8], rot: back ? 270 : 90, size: [9.4, 1.9], text: 'PLEASE WIPE YOUR PAWS', fg: '#fffaf0', bg: '#2a5cc0', border: '#fffaf0', font: 'serif' });
  // the square at the foot of it: everything one needs, as long as it is for the left paw
  k.group({ at: [66.5, 7.95, 20.6], rot: 0 }, () => { k.box(7, 2.2, 2.2, { mat: 'wood', at: [0, 0, 0] }); for (const q of [-1, 1]) for (const e of [-1, 1]) k.box(0.24, 7, 0.24, { mat: 'wood', at: [q * 3.5, 0, e * 1.3] }); for (let i = 0; i < 7; i++) k.quad([-3.85 + i * 1.1, 6.2, 2.4], [-2.75 + i * 1.1, 6.2, 2.4], [-2.75 + i * 1.1, 7.6, -1.6], [-3.85 + i * 1.1, 7.6, -1.6], { mat: 'linen', tint: i % 2 ? WHITE : TEALISH }); for (let i = 0; i < 9; i++) { const c = [RED, SKY, YELLOW, MAGENTA, MINT, COBALT, PEACH, LILAC, GREEN][i], X = -3.2 + i * 0.8; k.box(0.42, 1.15, 0.2, flat(c, [X, 4.5, 1.35])); k.box(0.42, 0.36, 0.62, flat(c, [X, 4.2, 1.56])); k.box(0.44, 0.24, 0.24, flat(WHITE, [X, 5.5, 1.35])); } k.sign({ at: [0, 7, 2.42], rot: [-14, 0, 0], size: [6.6, 1.3], text: 'LEFT SOCKS ONLY', fg: INK, bg: '#fff6de', font: 'hand', border: '#c0405a' }); for (let i = 0; i < 6; i++) k.ball(0.42, { ...flat([RED, SKY, YELLOW, MINT, ROSE, COBALT][i], [-2.7 + i * 1.1, 2.45, 0.3]), seg: 7, squash: 0.7 }); }); k.spectator([66.5, 10.6, 19.9], 0, { pose: 'sit', coat: 9 });
  for (const [x, z, n] of [[86.8, 19.2, 'boug bush'], [63.6, 20, 'geranium pink'], [70.2, 19.4, 'geranium'], [105, 27, 'cypress near']] as [number, number, string][]) k.place(n, { at: [x, 7.95, z], rot: x * 3, scale: n === 'cypress near' ? 0.7 : 1, solid: false });
}
const TEALISH: Hex = '#2fa6a0';

// ------------------------------------------------------------------------------------------------- belvedere, wash-house

/** The shady way: a tiled ceiling, and on the wall the longest cat in town, painted in one go from the tail on. */
function arcadeLife(k: TrackKit): void {
  const C = '#f3a043', D = '#d9712a', z = 18.06, on = (o: [number, number][], tint: Hex, d = 0): void => { k.extrude(o, 0.08, flat(tint, [0, 0, z + d])); };
  k.quad([5.4, 13.45, 18], [31, 13.45, 18], [31, 13.45, 31], [5.4, 13.45, 31], { mat: 'azulejo' }); k.quad([32, 13.45, 18], [57, 13.45, 18], [57, 13.45, 31], [32, 13.45, 31], { mat: 'azulejo' }); for (const x of [5.8, 13, 20, 27, 36, 46, 56]) k.box(1.5, 0.12, 13, { mat: 'curb', at: [x, 13.37, 24.5] });
  k.box(49.6, 3.55, 0.1, flat(CREAM, [31, 9.9, 17.99])); frieze(k, line([55.8, 8.05, 18.1], [6.2, 8.05, 18.1], 1, 2), 1, 0, 0, 1.86, true); frieze(k, line([49.9, 8.05, 28.9], [36.2, 8.05, 28.9], 1, 2), -1, 0, 0, 1.86, true);
  on([[12.4, 10.85], [14.4, 10.72], [50.4, 10.6], [51.4, 11], [51.7, 11.7], [51.3, 12.4], [50.2, 12.75], [12.4, 12.55]], C); k.tube([[51, 11.9, z + 0.06], [53, 12.2, z + 0.06], [54.1, 11.4, z + 0.06], [55.2, 11.5, z + 0.06], [55.3, 12.7, z + 0.06]], 0.3, { ...flat(C, [0, 0, 0]), sides: 5, step: 0.5 }); for (const x of [14.6, 16.6, 47.9, 49.8]) { on([[x - 0.42, 9.96], [x + 0.42, 9.96], [x + 0.42, 11], [x - 0.42, 11]], C, -0.02); on([[x - 0.75, 9.94], [x + 0.42, 9.94], [x + 0.42, 10.28], [x - 0.5, 10.28]], WHITE, 0.03); }
  for (let x = 16.4; x < 50; x += 2.1) { const m = [[24.4, 3.4], [32.6, 4.9], [42.4, 5]].some(([c, w]) => Math.abs(x - c) < w); if (!m) on([[x - 0.42, 12.62], [x - 0.05, 11.5], [x + 0.4, 12.62]], D, 0.03); }
  k.cyl(1.42, 0.1, { ...flat(C, [12, 11.9, z], { rot: [90, 0, 0] }), sides: 18 }); for (const q of [-1, 1]) { on([[12 + q * 0.35, 13], [12 + q * 1.28, 12.3], [12 + q * 1.2, 13.42]].sort((a, b) => a[0] - b[0]).slice(0, 3) as [number, number][], C); k.cyl(0.24, 0.06, { ...flat(INK, [12 + q * 0.5, 12.1, z + 0.07], { rot: [90, 0, 0] }), sides: 9 }); k.ball(0.26, { ...flat('#ff9ab0', [12 + q * 0.95, 11.55, z + 0.08], { scale: [1.2, 0.8, 0.2] }), seg: 7 }); for (const e of [0, 1]) k.box(1.1, 0.06, 0.04, { ...flat(INK, [12 + q * 1.35, 11.5 + e * 0.28, z + 0.08]), rot: [0, 0, q * (e ? 8 : -6)] }); } k.cyl(0.62, 0.05, { ...flat(WHITE, [12, 11.4, z + 0.06], { rot: [90, 0, 0], scale: [1.2, 1, 0.8] }), sides: 12 }); on([[11.84, 11.72], [12, 11.55], [12.16, 11.72]], '#e0607a', 0.09); k.box(0.7, 0.07, 0.04, flat(INK, [12, 11.3, z + 0.1]));
  for (const [x, w, t] of [[42.4, 9, 'STILL CAT'], [32.6, 9, 'MORE CAT'], [24.4, 6, 'YES, CAT']] as [number, number, string][]) k.sign({ at: [x, 11.68, z + 0.12], rot: 0, size: [w, 1.7], text: t, fg: '#fffaf0', font: 'display' }); k.sign({ at: [8.1, 11.9, z + 0.08], rot: 0, size: [3.3, 1.5], text: 'END OF CAT', fg: '#8a4a2a', font: 'hand' });
  // along the wall, off the road: what a bar needs outside, and what sleeps on it
  for (const [x, r] of [[54.2, 20], [38.2, 60], [21.6, 10]]) S.barrel(k, [x, 8, 19], { scale: 0.36, rot: r }); S.crate(k, [52.6, 8, 19], { scale: 0.36, rot: 8, fill: 'oranges' }); S.sack(k, [36.7, 8, 19], { scale: 0.36, rot: 40 }); S.crate(k, [20, 8, 19], { scale: 0.36, rot: -6 }); k.place('testa blue', { at: [30.9, 8, 19], rot: 20, scale: 0.8, solid: false });
  for (const [a, b] of [[13, 20], [20, 27]]) S.stringLights(k, [a, 13.2, 29.3], [b, 13.2, 29.3], { scale: 0.36, count: 5, sag: 0.8 });
}

function belvedereLife(k: TrackKit): void {
  const y = 20.5; k.place('pinea', { at: [-87.6, y, 19], scale: 0.95, rot: 30, solid: false });
  for (const x of [-79.5, -70.5, -61.5]) k.group({ at: [x, y, 16.6], rot: 180 + (x + 70) * 1.6 }, () => { k.cyl(0.5, 0.4, { mat: 'curb', at: [0, 0, 0], sides: 10 }); k.cyl(0.22, 2.7, { mat: 'metal', tint: COBALT, at: [0, 0.3, 0], sides: 8 }); k.ball(0.42, { mat: 'metal', tint: GOLD, at: [0, 3.1, 0], seg: 8 }); k.cyl(0.42, 2.7, { mat: 'metal', tint: COBALT, at: [0, 3, -1.1], rot: [78, 0, 0], r2: 0.62, sides: 10 }); for (const q of [-1, 1]) k.cone(0.22, 0.5, { mat: 'metal', tint: COBALT, at: [q * 0.3, 3.5, 0.5], sides: 4 }); }); // threepenny telescopes, with ears
  k.sign({ at: [-66, y + 1.25, 15.24], rot: 0, size: [6.6, 1.6], text: 'THE SEA. DO NOT TOUCH.', fg: INK, bg: '#fff6de', border: '#c0405a', font: 'serif' }); k.sign({ at: [-82, y + 1.25, 15.24], rot: 0, size: [4.4, 1.5], text: 'NICE, ISN\'T IT', fg: '#fffaf0', bg: '#2a5cc0', font: 'hand' });
  k.spectator([-73.4, y, 17.4], 24, { pose: 'wave', coat: 7 }); k.spectator([-65, y, 17.2], 350, { pose: 'sit', coat: 2 }); S.bench(k, [-86, y, 26.5], { scale: 0.36, rot: 62, solid: false }); k.spectator([-86, y + 1.7, 26.5], 62, { pose: 'sleep', coat: 5 }); S.newspapers(k, [-83.4, y, 24], { scale: 0.4, rot: 20, solid: false });
  for (let z = 20; z < 56; z += 6) k.place(['geranium', 'testa blue', 'geranium pink', 'daisies'][(z / 6 | 0) % 4], { at: [-91.1, 23.2, z], rot: 90, scale: 0.9, solid: false }); for (const x of [-56.8, -50.4]) k.place('boug bush', { at: [x, y, 17], rot: x * 3, scale: 0.9, solid: false });
  k.place('boug over', { at: [-60, 22.9, 13.8], rot: 180, scale: 1.4, solid: false }); k.place('boug over', { at: [-80, 22.9, 13.8], rot: 180, scale: 1.6, solid: false }); // seen from the square and from the sea
  frieze(k, arc(WASH, 24, 352, 450, 20.72, 26, 8), 1, 8.84, 0.35, 1.9); round(k, WASH, 32.95, [268, 292, 316, 340, 356], () => 29.6, ['boug over'], { scale: 1.05 });
  for (const [a, n] of [[280, 'geranium'], [286, 'testa'], [304, 'geranium pink'], [328, 'daisies'], [334, 'geranium']] as [number, string][]) k.place(n, { at: polar(WASH, a, 34.2, 29.4), rot: a + 180, solid: false });
}

/** Monday to Sunday, eleven to one: four aunts, four tubs, and everything that is said about everybody. */
export function washers(k: TrackKit): void {
  const [x, z] = WASH, Y = 20.1, linen: Hex[] = [ROSE, SKY, LEMON, MINT, PEACH, WHITE];
  ([[180, '#f2a65a', RED], [225, '#8f8fa8', YELLOW], [270, '#fff3e0', COBALT], [315, '#6f5a78', MAGENTA]] as [number, Hex, Hex][]).forEach(([a, c, scarf], i) => {
    const at = polar(WASH, a, 9.4, Y + 1.5), yaw = a * RAD; k.mover(`aunt${i}`, { solid: false, motion: (t, p, q) => { const u = Math.sin(t * 3.4 + i * 1.7), b = 0.12 + 0.11 * u; p.set(at[0], at[1] - 0.6 + 0.12 * u, at[2]); q.set(Math.sin(b / 2) * Math.cos(yaw / 2), Math.sin(yaw / 2) * Math.cos(b / 2), -Math.sin(b / 2) * Math.sin(yaw / 2), Math.cos(yaw / 2) * Math.cos(b / 2)); }, build: () => {
      H.catFigure(k, c, { size: 4.9, mood: (['grin', 'smug', 'shock', 'calm'] as const)[i], n: 9 }); k.ball(1.5, { mat: 'linen', tint: scarf, at: [0, 3.62, -0.55], rot: [-16, 0, 0], scale: [1.12, 0.74, 1.04], seg: 10, part: 0.62 }); k.cone(0.55, 0.9, { mat: 'linenC', tint: scarf, at: [0, 3.3, -1.5], rot: [-120, 0, 0], sides: 5 }); k.box(1.9, 1.5, 0.14, { ...flat(WHITE, [0, 0.9, 1.52], { rot: [-18, 0, 0] }), round: 0.05 });
      for (const q of [-1, 1]) k.tube([[q * 1.05, 2.1, 0.7], [q * 1.25, 1.7, 1.7], [q * 0.5, 1.5, 2.6]], 0.34, { ...flat(c, [0, 0, 0]), sides: 7, step: 0.8 }); k.box(1.4, 0.34, 0.9, { ...flat(linen[i], [0, 1.2, 2.75]), round: 0.12 }); } });
    k.group({ at: polar(WASH, a, 12.6, Y + 1.5), rot: a }, () => { k.cyl(5, 1.6, { mat: 'curb', at: [0, -2, -2.4], sides: 18, id: 0.2 }); k.cyl(1.7, 1.5, { mat: 'wood', at: [0, -0.5, 0], r2: 2, sides: 14 }); k.torus(1.96, 0.13, { mat: 'metal', tint: GOLD, at: [0, 0.6, 0], seg: 16, sides: 4 }); k.ball(1.7, { mat: 'suds', at: [0, 0.95, 0], seg: 10, squash: 0.4 }); for (const [u, v, r] of [[0.9, 0.5, 0.6], [-0.8, 0.7, 0.5], [0.1, -0.8, 0.55]]) k.ball(r, { mat: 'suds', at: [u, 1.35, v], seg: 7 }); k.box(1.2, 1.9, 0.2, { mat: 'metal', tint: '#c9d6de', at: [0, 0.6, -1.1], rot: [24, 0, 0] }); });
  });
  // the good sheets hang between the pillars
  for (let i = 0; i < 8; i++) { if (i === 2 || i === 6) continue; const a = polar(WASH, i * 45 + 24.5, 11.2, 31.6), b = polar(WASH, i * 45 + 65.5, 11.2, 31.6); k.tube([a, [(a[0] + b[0]) / 2, 31.2, (a[2] + b[2]) / 2], b], 0.07, { mat: 'metal', tint: WHITE, sides: 4, step: 3 }); for (const [u0, u1] of [[0.06, 0.48], [0.54, 0.94]]) { const m = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, h, a[2] + (b[2] - a[2]) * t]; k.cloth(m(u0, 31.4), m(u1, 31.4), m(u1, 27.6 - (i % 3) * 0.5), m(u0, 27.6 - (i % 3) * 0.5), { mat: ['linenA', 'linenB', 'linenC'][(i + (u0 > 0.3 ? 1 : 0)) % 3], tint: linen[(i * 2 + (u0 > 0.3 ? 1 : 0)) % 6], wave: 0.25, folds: 2, seg: 6 }); } }
  for (const [a, r, s] of [[30, 6, 0.6], [150, 5, 0.5], [270, 7, 0.5]]) N.rubberDuck(k, polar(WASH, a, r, Y), { scale: s, rot: a * 2 }); for (let i = 0; i < 22; i++) { const a = i * 137.5, r = 3 + ((i * 7) % 12); k.ball(0.5 + 0.4 * Math.abs(Math.sin(i * 2.3)), { mat: 'suds', at: polar(WASH, a, r, Y + 0.1), seg: 7, squash: 0.65 }); }
  k.ball(0.9, { mat: 'metal', tint: GOLD, at: [x, 44.2, z], seg: 10 }); for (let i = 0; i < 8; i++) if (i % 2) k.place('boug over', { at: polar(WASH, i * 45 + 22.5, 13.2, 35.6), rot: i * 45 + 22.5, scale: 0.8, solid: false });
  k.sign({ at: polar(WASH, 180, 12.6, 34.6), rot: 180, size: [9.4, 1.2], text: 'PUBLIC WASH-HOUSE. GOSSIP FREE OF CHARGE', fg: INK, font: 'serif', bg: '#fff6de' }); for (const a of [203, 157]) k.sign({ at: polar(WASH, a, 12.5, 34.6), rot: a, size: [4, 1], text: a > 180 ? 'SUDS' : 'MORE SUDS', fg: '#2a5cc0', font: 'hand', bg: '#fff6de' });
}
export type { XZ };
