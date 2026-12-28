// Unplugged, part 5: what people do when the lights go out. Every paper lantern of the quarter is hung over the road, there are candles on everything that is flat, and
// somebody has written new signs by hand. Also: item boxes, kibble and the tour before the race.
import type { V3 } from '../../core/types.ts';
import * as H from '../props/home.ts';
import * as S from '../props/street.ts';
import { arc, block, BLOCK, climb, E, FLIGHTS, N, node, P, ROOF, S as SOUTH, TOP, W } from './alley_city.ts';
import { backV, backY, bridgeY, netY } from './alley_fish.ts';
import { BENCH, HAT, HATS } from './alley_bar.ts';
import { DECK, GALLERY, LINE } from './alley_street.ts';
import { floorY } from './alley_back_fish.ts';
import { DEAD, GANG, LINEN } from './alley_back_ways.ts';
import { YARD } from './alley_back_road.ts';
import type { DarkKit } from './alley_back_dark.ts';

/** Signs whose text is only true with electricity. The lit one, on the last lap, has the old text again. */
export const SAYS: Record<string, string> = {
  'NINE-VOLT ALLEY': 'NO-VOLT ALLEY', 'THE RED DOT 9': 'FILM CANCELLED', 'THIS TIME HE GETS IT': 'PLEASE LOOK UP', '(he does not)': '(also free)', 'NEXT LAST TRAIN: 14 SEC.': 'NEXT LAST TRAIN: TOMORROW', '(YOWLING ONLY)': '(TONIGHT: UNPLUGGED)', 'NOW IN 9D': 'NOW IN 0D', 'LASER TAG': 'CANDLE TAG', 'the dot always wins': 'please do not',
};

const WARM = ['#ff7a4d', '#ffb03a', '#ffd98a', '#ff9f8a'] as const;
/** A line with paper lanterns between two hooks. One light for the lot. */
function garland(k: DarkKit, a: V3, b: V3, n: number, o: { sag?: number; scale?: number; light?: boolean } = {}): void {
  const at = (x: number): V3 => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x - (o.sag ?? 2.2) * 4 * x * (1 - x), a[2] + (b[2] - a[2]) * x];
  k.deco(() => k.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(at), 0.07, { mat: 'dark', sides: 4 })); for (let i = 0; i < n; i++) S.paperLantern(k, at((i + 0.7) / (n + 0.4)), { scale: o.scale ?? 0.42, kind: i % 3 === 1 ? 'cat' : i % 3 ? 'long' : 'round', color: WARM[(i + n) % 4] });
  if (o.light !== false) { const m = at(0.5); k.flame([m[0], m[1] - 2.5, m[2]], { radius: 38, intensity: 1.7 }); }
}
/** A lantern on a bamboo pole. */
function pole(k: DarkKit, at: V3, h = 6.5, i = 0, light = true): void { k.deco(() => { k.cyl(0.13, h, { mat: 'boards', at, sides: 6 }); k.tube([[at[0], at[1] + h, at[2]], [at[0], at[1] + h + 0.5, at[2] + 0.6], [at[0], at[1] + h + 0.2, at[2] + 1.1]], 0.08, { mat: 'boards', sides: 4 }); }); S.paperLantern(k, [at[0], at[1] + h + 0.2, at[2] + 1.1], { scale: 0.42, kind: (['round', 'cat', 'long'] as const)[i % 3], color: WARM[i % 4] }); if (light) k.flame([at[0], at[1] + h - 1, at[2] + 1.1], { radius: 24, intensity: 1.3 }); }
/** Candles standing about in twos and threes. */
function candles(k: DarkKit, at: V3, n: number, seed: number, light = true): void { for (let i = 0; i < n; i++) { const a = seed * 1.7 + i * 2.2, r = i ? 0.9 + (i % 2) * 0.5 : 0; H.candle(k, [at[0] + Math.cos(a) * r, at[1], at[2] + Math.sin(a) * r], { kind: i % 2 ? 'stick' : 'pillar', scale: 0.95 + ((seed + i) % 3) * 0.2, solid: false }); } if (light) k.flame([at[0], at[1] + 2.6, at[2]], { radius: 15, intensity: 1.1 }); }
/** Chevrons in chalk on a board with a lantern: which way it goes, without electricity. `yaw` = where it looks. */
function chalk(k: DarkKit, at: V3, yaw: number, left: boolean, legs = 2): void {
  k.group({ at, rot: yaw }, () => { k.deco(() => { k.box(9.4, 3.4, 0.3, { mat: 'boards', at: [0, legs, -0.2] }); if (legs) for (const q of [-1, 1]) k.box(0.35, legs + 0.4, 0.35, { mat: 'boards', at: [q * 3.6, 0, -0.45] }); }); k.own({ at: [0, legs + 1.7, 0.02], rot: left ? [0, 0, 180] : 0, size: [9, 3], icon: 'chevrons', fg: '#ffe9b8', bg: '#33262e', border: '#ffb35c' }); }); k.flame([at[0] + Math.sin((yaw * Math.PI) / 180) * 3, at[1] + legs + 4, at[2] + Math.cos((yaw * Math.PI) / 180) * 3], { radius: 16, intensity: 1.4 });
}
/** Something written by hand on a piece of cardboard. */
const note = (k: DarkKit, at: V3, rot: number, size: [number, number], text: string): void => { k.own({ at, rot, size, text, font: 'brush', fg: '#3a2430', bg: '#d9b98a', border: '#8a6238' }); };

export function lights(k: DarkKit): void {
  k.sign({ at: P(0, 29, -96.3), rot: N, size: [32, 7], text: 'NINE-VOLT ALLEY', font: 'display', fg: '#ff4f9a', bg: '#1a1038', border: '#2fe6ee', glow: 2 }); // the front's only looks south
  // market and gate
  garland(k, P(-14, 13, LINE + 13), P(14, 13, LINE + 13), 5); garland(k, P(-14, 17, -101), P(14, 17, -101), 5); garland(k, P(-10, 14, -158), P(19, 14, -126), 5); chalk(k, P(1, 0, -157), N + 32, false); chalk(k, P(16, 0, -143), N + 60, false);
  // taxi street, from the front doors over to the gallery
  for (const [i, u] of [-52, -78, -104, -134].entries()) garland(k, P(u, 14.5, -159.4), P(u - 6, i === 3 ? 15 : 10.6, i === 3 ? -132.4 : -139.4), 4, { sag: 1.6 });
  for (const [i, u] of [-60, -92, -121, -150].entries()) candles(k, P(u, 0, -159), 3, i, false);
  chalk(k, P(-196.6, 0, -148.6), N - 45, false); chalk(k, P(-210, 0, -130), E, false); garland(k, P(-211, 14, -122), P(-183, 15, -114), 4);
  // the yard: six knocks
  const { u, a, gap } = YARD; for (const q of [-1, 1]) { candles(k, P(u + q * 11.3, 16, a - 2.6), 3, q + 2, false); pole(k, P(u + q * 12.8, 0, a - gap - 8), 8, q + 1); } k.flame(P(u, 7, a - 4), { radius: 14, intensity: 1.6 }); k.flame(P(u, 18, a - 3), { radius: 15, intensity: 1.6 }); note(k, P(u - 11.3, 4.4, a - gap - 1.68), SOUTH, [2.1, 3.4], 'BELL\nOUT OF\nORDER'); k.spectator(P(u + 11.4, 16, a - 1.2), SOUTH - 30, { pose: 'wave', coat: 4 });
  // the bar has always cooked by fire; the guests got candles
  k.flame(P(-198, TOP + 5, -38), { radius: 24, intensity: 1.5 }); for (const [i, x] of [-168, -149, -131, -120, -95, -81].entries()) candles(k, P(x, TOP, i % 2 ? -6.7 : 7.2), 2, i, i % 2 === 0); note(k, P(-78.4, TOP + 2.2, 7.1), W, [3, 1.7], 'PLEASE DO NOT\nTELL THE FISH');
  // tin roofs
  for (const [i, [x, v]] of ([[96, -9.6], [112, 10.4], [130, -12.6], [147, 9.6]] as const).entries()) pole(k, P(x, 32, v), 6.5, i); garland(k, P(156, 45.5, -11), P(156, 45.5, 9.6), 4, { sag: 0.8 }); for (const q of [-11, 9.6]) k.deco(() => k.cyl(0.16, 13.6, { mat: 'boards', at: P(156, 32, q), sides: 6 }));
  // the high roofs
  for (const [i, d] of [172, 150, 128, 106].entries()) { const r = (d * Math.PI) / 180; pole(k, P(232 + Math.sin(r) * 38, ROOF, 28 + Math.cos(r) * 38), 7, i); } chalk(k, P(258.6, ROOF, 0.4), W - 26, true, 1.4); chalk(k, P(269, ROOF, 14), W - 20, true, 1.4); chalk(k, P(262, ROOF, 91), SOUTH - 38, true, 1.4); for (const [i, d] of [80, 48, 20].entries()) { const r = (d * Math.PI) / 180; pole(k, P(232 + Math.sin(r) * 37.4, ROOF, 66.5 + Math.cos(r) * 37.4), 7, i + 1); }
  // the edge above the courtyard, and the street below the stairs
  pole(k, P(210, ROOF, 26.6), 6.5, 1); pole(k, P(234, ROOF, 27), 6.5, 2); note(k, P(228.6, ROOF + 3.4, 27.7), W + 50, [5, 3], 'DIVING ONLY\nABOVE THE BED'); k.deco(() => k.box(0.4, 3, 0.4, { mat: 'boards', at: P(228.8, ROOF, 27.9) })); k.flame(P(214, 7, 56), { radius: 30, intensity: 1.5 }); candles(k, P(213, 0, 66), 3, 5, false); candles(k, P(231, 0, 74), 3, 6);
  for (const [i, x] of [186, 158, 126, 100].entries()) { S.paperLantern(k, P(x, 10.4, 80.2), { scale: 0.42, kind: i % 2 ? 'cat' : 'round', color: WARM[i] }); k.flame(P(x, 7.4, 82), { radius: 26, intensity: 1.4 }); }
  // karaoke without a machine
  candles(k, P(-127, DECK + 1, -104.4), 3, 1, false); candles(k, P(-114.6, DECK + 1, -104.4), 3, 2, false); k.flame(P(-121, DECK + 4, -107), { radius: 26, intensity: 1.8 });
  // down the stairs
  for (const [i, f] of FLIGHTS.entries()) { const q = i === 1 ? -5.5 : 5.5; for (const d of [4, 24]) candles(k, P(f.u + d, f.y + climb(d), f.v + q), 2, i + d, d === 24); garland(k, P(f.u + 12, f.y + 17, 100.6), P(f.u + 16, f.y + 17, 80), 4, { sag: 1.6 }); }
  // hotel corner, bridge and pond
  chalk(k, P(-1, 0, 97), E - 36, true); chalk(k, P(-10, 0, 84), E - 24, true); garland(k, P(30, 13, 99.6), P(34, 13, 80), 4, { sag: 1.4 }); garland(k, P(-11, 12, 56), P(11, 12, 54), 4); garland(k, P(-9.4, 9, 24), P(9.4, 9, 24), 4, { sag: 1.4 });
  for (const [i, [x, v]] of ([[-28, 14], [-46, -13], [-61, 8], [27, -15], [44, 10], [60, -11], [-20, -17], [70, 14]] as const).entries()) k.mover(`boat${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-x + Math.sin(t * 0.21 + i) * 1.6, -1.52 + Math.sin(t * 1.3 + i * 2) * 0.08, v + Math.cos(t * 0.17 + i * 2) * 1.4); const g = Math.sin(t * 0.3 + i) * 0.5 + i; q.set(0, Math.sin(g / 2), 0, Math.cos(g / 2)); }, build: () => { const s: [number, number][] = [[-2.6, 0], [0, 1.1], [2.6, 0], [0, -1.1]]; for (let j = 0; j < 4; j++) { const [a0, b0] = s[j], [a1, b1] = s[(j + 1) % 4], up = (z: number): number => 0.9 + Math.abs(z) * 0.28; k.quad([a0 * 0.6, 0, b0 * 0.6], [a1 * 0.6, 0, b1 * 0.6], [a1, up(a1), b1], [a0, up(a0), b0], { mat: 'boatPaper', solid: false }); } k.cone(0.9, 1.7, { mat: 'boatPaper', at: [0, 0.2, 0], sides: 4 }); H.candle(k, [0, 1.6, 0], { kind: 'pillar', scale: 0.8, solid: false }); if (i % 2) k.flame([0, 3.4, 0], { radius: 17, intensity: 1.2 }); } });
}

/** Somebody lives in there. */
export function lodger(k: DarkKit): void {
  const u = -14, v = backV(u) - 4.1, y = floorY(u); k.deco(() => { k.box(4.2, 1, 2.6, { mat: 'pillow', at: P(u, y, v), round: 0.4 }); k.box(4.2, 2.6, 0.8, { mat: 'pillow', at: P(u, y + 0.6, v - 1.1), round: 0.35 }); k.box(1.5, 1.6, 1.5, { mat: 'boards', at: P(u + 4, y, v - 0.3) }); }); k.spectator(P(u, y + 1, v + 0.1), N + 20, { pose: 'loaf', coat: 9 }); H.candle(k, P(u + 4, y + 1.6, v - 0.3), { kind: 'stick', scale: 1.1, solid: false }); k.flame(P(u + 3, y + 5, v + 1.4), { radius: 18, intensity: 1.5 });
  note(k, P(u - 4.6, y + 4.3, v - 0.35), N + 10, [3.8, 2.4], 'FLAT TAKEN.\nIT BREATHES,\nBUT IT IS QUIET.'); for (const [i, x] of [-52, -34, 6, 24].entries()) { S.paperLantern(k, P(x, backY(x) - 0.9, backV(x)), { scale: 0.36, kind: i % 2 ? 'cat' : 'round', color: WARM[i] }); k.flame(P(x, backY(x) - 4, backV(x)), { radius: 22, intensity: 1.5 }); }
  // what else went down well
  k.deco(() => { const w = -33, s = backV(w) + 4.2, z = floorY(w); k.cyl(1.5, 0.3, { mat: 'gold', at: P(w, z + 1.4, s), rot: [70, 0, 0], sides: 16 }); k.box(2.8, 1.6, 1.7, { mat: 'lacquer', at: P(w - 5, z, s - 0.1), rot: 20 }); k.tube([P(14, floorY(14), backV(14) + 3.9), P(14.6, floorY(14) + 3, backV(14) + 4.4), P(15.6, floorY(14) + 3.9, backV(14) + 4), P(16.3, floorY(14) + 3, backV(14) + 3.7)], 0.16, { mat: 'coral', sides: 5 }); });
}

export function goodies(k: DarkKit): void {
  const line = (n: number, lift: number, ...p: V3[]) => k.kibble(p.map(([u, y, v]) => P(u, y, v)), n, lift), { u, a, gap, kicks } = YARD;
  k.items(P(-1.5, 0, -106), SOUTH, { gap: 2.8 }); k.items(P(-150, 0, -150.2), W, { gap: 2.8 }); k.items(P(-139, TOP, 0), E, { count: 4, gap: 2.4 }); k.items(P(136, 32, -1), E, { count: 4, gap: 2.8 }); k.items(P(260, ROOF, 48), N, { gap: 2.7 }); k.items(P(-2.8, 0, 42), SOUTH, { gap: 2.8 });
  k.items(P(-65, 10.5, -136), W, { count: 2, gap: 2.4 }); k.items(P(HATS[1], HAT, -15.5), E, { count: 1, lift: 1.4 }); k.items(P(-92, BENCH, 16.6), E, { count: 1 }); k.items(P(150, 0, 83.5), W, { count: 2, gap: 3 }); k.items(P(80, BLOCK, 66), W, { count: 2, gap: 3 });
  // the race: where to run, where to leap
  line(5, 0.8, [0, 0, LINE - 12], [0, 0, LINE - 26]); k.kibble(arc(-30, -120, 27, 100, 170, 0, 1, 5).map((n) => n.p), 5); k.kibble(arc(-166, -118, 29, 200, 250, 0, 1, 3).map((n) => n.p), 3); for (const [i, y] of kicks.entries()) k.kibble([P(u, y, i % 2 ? a - gap + 1.5 : a - 1.5), P(u, y + 0.5, i % 2 ? a - gap + 1.5 : a - 1.5)], 1, 0);
  line(4, 0.8, [-198.2, TOP, -46], [-198, TOP, -30]); line(5, 0.8, [-128, TOP, -1.2], [-108, TOP, 2.4], [-94, TOP, 0.6]); line(4, 0, [-76, 23.4, 0], [-70, 25.8, 0], [-64, 26, 0]); line(6, 0.8, ...[-36, -26, -14, -2, 10].map((x): V3 => [x, floorY(x), backV(x)])); line(3, 0, [77, 34.4, 0.2], [82, 36, 0], [88, 35, 0]); line(4, 0.8, [104, 32, 0], [122, 32, 0]); line(4, 0, [175, 38.6, -0.4], [183, 41.6, -0.2], [192, 41, -0.2]); k.kibble(arc(232, 28, 24.5, 165, 100, ROOF, 1, 5).map((n) => n.p), 5);
  for (const i of [2, 1, 0]) line(3, 0.8, ...[26, 16, 6].map((d): V3 => [FLIGHTS[i].u + d, FLIGHTS[i].y + climb(d), [94.5, 86, 94.4][i]])); line(3, 0, [190, 25.2, 90.6], [183, 25.4, 88.4]); line(3, 0, [131.6, 14, 88.6], [126, 14.6, 90.6]); k.kibble(arc(23, 64, 23.5, 350, 290, 0, 1, 5).map((n) => n.p), 5); line(3, 0.8, [0, bridgeY(8), 8], [0, bridgeY(-8), -8]);
  // the other ways
  k.kibble(arc(-42, -118, 18, 100, 170, 2, 1, 4).map((n, i) => [n.p[0], [2.2, 3.4, 4.8, 6.2, 7.2][i], n.p[2]] as V3), 5, 0.9); line(4, 0, [-76, 19, -134], [-86, 24.4, -129.4], [-96, 24, -123.6]); k.kibble(GANG.slice(1, 6).map((n) => n.p), 4, 0.9); k.kibble(DEAD.slice(2), 12, 0.9);
  line(5, 0, [-68, 15.4, 24.2], [-52, 16.2, 24.2], [-38, 15.4, 24.2]); line(4, 0, [2, netY(22) + 2, 22], [10, 17.4, 22.6], [18, 19.6, 23]); line(5, 0, [36, 18.6, 24.2], [56, 19.8, 24.2], [74, 18.8, 24.2]); line(4, 0, [217.6, 34.6, 32], [219.6, 28, 41], [221, 17, 49]); line(5, 0.8, [176, 0, 83.5], [116, 0, 83.5]); k.kibble(LINEN.slice(1, -1), 9, 0.9); line(6, 0.8, [116, BLOCK, 71.6], [92, BLOCK, 66], [58, BLOCK, 64]); line(3, 0, [13, 15.4, 18], [8, 12, 5]); line(4, 0.4, [70, 4.8, 98.9], [48, 5.4, 98.9]);
  k.flyover(
    { from: P(150, 66, 34), to: P(76, 50, 22), lookFrom: P(20, 30, 0), lookTo: P(-20, 26, 0), dur: 4.2 }, // a dark town, and in the middle of it something asleep
    { from: P(-96, 30, 4), to: P(-68, 26.4, 0), lookFrom: P(-60, 25, 0), lookTo: P(-20, 20, -3), dur: 3.8 },
    { from: P(-196, 9, -128), to: P(-198, 17, -94), lookFrom: P(-198, 6, -90), lookTo: P(-198, 15, -68), dur: 3.6 },
    { from: P(-7, 17, 6), to: P(-3, 9, -44), lookFrom: P(0, 5, -40), lookTo: P(0, 3, -110), dur: 3.8 },
  );
}

/** Whoever falls off the counter finds, at the end of the aisle, a stack of tea chests with a mat on it, and at the top of that the counter again. */
export function rescue(k: DarkKit): void {
  block(k, -107.4, -92, 0.6, TOP - 0.05, -11.9, -7.7, { mat: 'boards', world: true }); block(k, -107.7, -107.4, 0.6, TOP - 0.1, -11.7, -7.9, { mat: 'sisal' });
  k.box(9.6, 6, 0.6, { mat: 'panel', surf: 'slick', at: P(-112, 0.6, -6.3), rot: -28 }); /* no higher: whoever flies off the counter at the mat would meet it */ // the mat ends under the edge of the counter on that side: whoever ran along below it clawed his way up to the underside, again and again. This board leads him round the edge
  block(k, -77.4, -77, 0.6, 18.9, -20, -9.2, { mat: 'sisal' }); // and for whoever lands behind the chests, a mat up to the window sill, where the fish takes over
  block(k, -107.4, -92, 0.6, TOP - 2.4, -7.7, -4.1, { mat: 'boards', world: true }); block(k, -92, -79.1, 0.6, TOP - 2.4, -8.6, -4.1, { mat: 'boards', world: true }); block(k, -88, -77.5, 0.6, TOP - 0.1, -9.2, -8.6, { mat: 'sisal' }); // no hollow under the counter to run into: more chests, and a mat on those as well
  k.alt('floor', { from: 'bar0', to: 'window', weight: 0 }, [node(-160.4, TOP, 0.6, 3), node(-146, TOP, 1, 3), node(-139, TOP, -2.4, 3), node(-130, TOP, -6.6, 2, { air: true }), node(-121, 0.6, -9, 4), node(-114, 0.6, -9.2, 3), node(-108.3, 3, -9.8, 3, { climb: true }), node(-105, TOP, -9.8, 3), node(-98.4, TOP, -9.2, 3), node(-95.4, TOP, -4.4, 3)]);
}

export function dressPaints(k: DarkKit): void { k.mat('boatPaper', { color: '#fff3d8', double: true, emissive: 0.25 }); }
