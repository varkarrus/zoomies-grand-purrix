// Nine-Volt Alley: what makes every stretch a place of its own. Signs, shops, bins, roofs full of junk, and the power surge of the last lap.
// Solid things stand clear of the lanes; whatever hangs over a route is only there to be looked at.
import type { V3 } from '../../core/types.ts';
import * as Nt from '../props/nature.ts';
import * as S from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { arc, block, E, N, neon, node, P, RAILS, ROOF, S as SOUTH, W } from './alley_city.ts';
import { blade, board, chevrons, CREAM, gate, HOT, ICE, INK, LILA, LIME, shop, SUN } from './alley_signs.ts';
import { lane, LINE } from './alley_street.ts';

const K = 0.4;

/** North side of the square: HOTEL NINE LIVES at the end of the view, the human cafe on the left. */
export function square(k: TrackKit): void {
  board(k, 2, 27, 101, 's', [32, 12.5], 'HOTEL\nNINE LIVES', HOT, { bg: INK, border: ICE, glow: 2 }); board(k, 2, 18.6, 101, 's', [17, 2.3], 'ROOMS BY THE NAP', CREAM, { font: 'hand', glow: 1.2 }); board(k, 11, 12.6, 101, 's', [13, 5.4], '', HOT, { icon: 'arrowR', bg: INK, border: HOT });
  S.doorSteps(k, P(-4, 0, 101), { rot: SOUTH, scale: K, mat: 'KNOCK 9 X' }); S.awning(k, P(-4, 9.6, 101), { rot: SOUTH, scale: K, w: 22, d: 9, colors: ['#d8344f', '#ffbe3d'] }); for (const u of [-7.6, -0.4]) k.spectator(P(u, 0, 99), SOUTH, { pose: 'sit', coat: 3 });
  chevrons(k, [[-13, 3.4, 90, 'e'], [8, 3.4, 101, 's'], [20, 3.4, 101, 's']]);
  // the cafe: for once they are the ones who get petted
  shop(k, -13, -13, 57, 78.6, 1.4, 9, 'e', 'humans'); board(k, -13, 13.2, 67.8, 'e', [22, 5], 'HUMAN CAFE', '#ff8fb0', { bg: INK, border: SUN, glow: 1.9 }); board(k, -13, 10.1, 72, 'e', [13, 1.7], 'pet a human: 5 fish', CREAM, { font: 'hand', glow: 1.1 }); board(k, -13, 10.1, 61, 'e', [8, 1.7], 'they bite!', SUN, { font: 'hand', glow: 1.1 });
  for (const [v, pose] of [[61, 'sit'], [64.4, 'sit'], [73, 'wave']] as const) k.spectator(P(-10.6, 0, v), W, { pose });
  blade(k, -13, 15, 84, 'e', 'BOX INN', SUN); blade(k, 15, 3.4, 60, 'w', 'BATHS', '#ff6a4a'); board(k, 15, 6, 69, 'w', [13, 4], 'BATHS\nCLOSED FOREVER', CREAM, { font: 'hand', bg: INK, border: '#ff6a4a', glow: 1 });
  S.streetLamp(k, P(-10.5, 0, 50), { rot: E, scale: K, style: 'swan', poster: 'LOST: HUMAN' }); S.bench(k, P(12.8, 0, 50), { rot: W, scale: K }); S.binBags(k, P(12.4, 0, 72), { scale: K }); S.fireHydrant(k, P(-11, 0, 45), { scale: K });
  k.light(P(-4, 14, 92), '#ff4f9a', { radius: 34, intensity: 1.5 }); k.light(P(-6, 6, 68), '#ffb066', { radius: 22, intensity: 1.2 });
}

/** The narrow street: pawn shop, bins, and too many signs. */
export function alleySide(k: TrackKit): void {
  shop(k, 41, 57.2, 79, 79, 1.4, 7.6, 'n', 'cats', 'lacquer'); board(k, 48.6, 11, 79, 'n', [18, 4.6], 'PAWN SHOP', SUN, { bg: INK, border: HOT, glow: 1.9 }); board(k, 48.6, 8.7, 79, 'n', [15, 1.6], 'WE BUY LIVES (MAX. 8)', CREAM, { font: 'hand', glow: 1.1 });
  k.deco(() => { k.box(0.3, 0.3, 3, { mat: 'iron', at: P(60, 11.4, 80.5) }); for (const [q, y] of [[0.4, 9.4], [2.4, 9.4], [1.4, 8]]) k.ball(0.85, { mat: 'gold', at: P(60, y, 79.6 + q) }); });
  S.vendingMachine(k, P(66, 0, 80.9), { rot: N, scale: K, text: 'FISH', light: true }); S.dumpster(k, P(32.5, 0, 81), { rot: N, scale: 0.3, open: true }); S.binBags(k, P(37.4, 0, 80.7), { scale: K }); S.crate(k, P(24.4, 0, 80.5), { rot: 8, scale: K * 0.7, icon: 'fish' }); S.crate(k, P(27.4, 0, 80.6), { rot: -12, scale: K * 0.7, icon: 'milk' }); S.manhole(k, P(41, 0.03, 86.6), { scale: K, solid: false });
  blade(k, 31, 13.5, 101, 's', 'YARN', LIME); blade(k, 60, 14.5, 101, 's', 'NOODLES', HOT); blade(k, 80, 15, 101, 's', 'NAPS', LILA); blade(k, 37, 8.6, 79, 'n', 'SUSHI', '#ff6a4a'); blade(k, 63.2, 10.4, 79, 'n', 'MILK', CREAM);
  S.stringLights(k, P(44, 15, 79.4), P(46, 21, 100.6), { scale: K }); S.washingLine(k, P(70, 16.5, 79.4), P(68, 23, 100.6), { scale: K, seed: 3 }); S.paperLantern(k, P(24, 13, 82), { scale: K * 1.4, kind: 'cat', color: '#ff5a4d', light: true });
  for (const u of [50, 53, 64, 88]) k.spectator(P(u, 15, 79.8), N, {}); k.light(P(50, 8, 85), '#ffb45c', { radius: 24, intensity: 1.2 });
  // the way to the shaft, under the stairs
  lane(k, [node(83.2, 0, 85.3, 4.6), node(91, 0, 84.1, 4.6), node(104, 0, 83.5, 4.6), node(150, 0, 83.5, 4.6), node(190, 0, 83.5, 4.6), ...arc(202, 63.5, 20, 0, 90, 0, 4.6, 6), node(222, 0, 52, 4.6), node(222, 0, 41, 4.6)], 'laneSide');
  gate(k, 86, 83.4, 3.9, 0, 6.6, 'w', 'THE SHAFT'); neon(k, [P(90, 6.4, 79.3), P(140, 6.4, 79.3)], 'cyan', 0.16); neon(k, [P(140, 6.4, 79.3), P(207, 6.4, 79.3)], 'cyan', 0.16);
  board(k, 118, 3.6, 79, 'n', [15, 2.8], 'TO THE ROOFS', ICE, { icon: 'arrowL', bg: INK, glow: 1.1 }); board(k, 176, 3.6, 79, 'n', [17, 2.8], 'NO STAIRS. NO MERCY.', ICE, { bg: INK, glow: 1.1 }); board(k, 232, 4.6, 84, 'w', [8, 4], '', ICE, { icon: 'arrowR', bg: INK });
  board(k, 222, 16.5, 35, 'n', [22, 5], 'KICK! KICK! KICK!', ICE, { font: 'brush', glow: 1.9 }); for (const [u, r] of [[112, 10], [168, -20]]) S.dumpster(k, P(u, 0, 98.6), { rot: SOUTH, scale: 0.34, solid: true, seed: r }); S.scooter(k, P(136, 0, 98.4), { rot: 120, scale: K }); S.crate(k, P(182, 0, 98), { scale: K, icon: 'fish' }); S.crate(k, P(186.4, 0, 98.6), { rot: 20, scale: K }); S.litterBin(k, P(150, 0, 99), { scale: K, full: true });
  for (const u of [120, 172]) k.light(P(u, 7, 85), ICE, { radius: 26, intensity: 1.1, flicker: 'neon' }); k.light(P(222, 13, 44), ICE, { radius: 26, intensity: 1.4 });
}

/** Between the flights of the fire escape: which way to leap, and who watches. */
export function escapes(k: TrackKit): void {
  for (const [u, y, v, q] of [[131, 15.4, 97.9, 1], [191, 26.4, 82.1, -1]] as const) { k.deco(() => k.box(0.4, 0.4, 7, { mat: 'iron', at: P(u + 0.5, y + 1.9, v) })); chevrons(k, [[u, y, v, 'w']], q < 0, [5.6, 3.4]); } // on a bracket at the side: the line of flight stays free
  gate(k, 134.3, 85.5, 6.4, 11, 9.4, 'w', '', 'pink'); gate(k, 194.3, 94.5, 6.4, 22, 9.4, 'w', '', 'pink'); // jump through here
  for (const [u, y, lit] of [[153, 15.6, 1], [166.5, 21, 0], [180, 26.2, 1]] as const) S.shutters(k, P(u, y, 79), { rot: N, scale: K, lit: !!lit, cat: !!lit, flowers: !lit }); for (const [u, y] of [[96, 13], [113, 19], [206, 31.5], [220, 38]]) S.shutters(k, P(u, y, 101), { rot: SOUTH, scale: K, lit: true, cat: u > 100, seed: 1 });
  blade(k, 90, 20, 101, 's', 'FISH BAR', '#ff6a4a'); blade(k, 133, 17, 101, 's', 'CATNIP', LIME, { w: 4 }); blade(k, 155, 18, 101, 's', '9 LIVES', HOT, { w: 4 }); blade(k, 178, 25, 101, 's', 'PURR', SUN, { w: 4 }); blade(k, 147, 33, 79, 'n', 'DISCO', LILA, { w: 4 }); blade(k, 199, 38, 79, 'n', 'OPEN 25H', ICE, { w: 3.6 });
  S.airCon(k, P(104, 24, 101), { rot: SOUTH, scale: K }); S.airCon(k, P(168, 31, 79), { rot: N, scale: K }); S.airCon(k, P(215, 45, 101), { rot: SOUTH, scale: K }); S.washingLine(k, P(129, 27, 100.6), P(141, 29, 79.4), { scale: K, seed: 5 }); S.washingLine(k, P(196, 41, 100.6), P(190, 40, 79.4), { scale: K, seed: 8 }); S.stringLights(k, P(112, 25, 100.6), P(124, 16, 79.4), { scale: K });
  k.light(P(126, 15, 92), HOT, { radius: 26, intensity: 1.4 }); k.light(P(160, 24, 84), '#ffb45c', { radius: 26, intensity: 1 }); k.light(P(196, 28, 90), HOT, { radius: 26, intensity: 1.3 }); k.light(P(222, 38, 94), LILA, { radius: 28, intensity: 1.1 });
}

/** Roof of the world: the city opens up, the moon looks back. */
export function moonRoofs(k: TrackKit): void {
  // the choir on the ridge, right in front of the moon
  for (const [i, v] of [82, 86, 90, 94.5, 98.5, 103].entries()) k.spectator(P(292.4, 44, v), W, { pose: i % 3 === 2 ? 'wave' : 'sit', coat: i * 2 });
  chevrons(k, [[290, 35.8, 84, 'w'], [290, 35.8, 70, 'w'], [290, 35.8, 56, 'w']]); block(k, 230, 290, ROOF, ROOF + 2.4, -14, -13.3, { mat: 'plain', world: true }); neon(k, [P(230, ROOF + 2.5, -13.6), P(290, ROOF + 2.5, -13.6)], 'pink', 0.18); chevrons(k, [[266, 36.4, -13.6, 'n'], [252, 36.4, -13.6, 'n'], [238, 36.4, -13.6, 'n']]);
  k.deco(() => { for (const v of [30, 38, 46, 54, 62]) { k.box(0.6, 15, 0.6, { mat: 'steel', at: P(293, 38, v) }); k.box(8, 0.5, 0.5, { mat: 'steel', at: P(297, 41, v), rot: [0, 0, -30] }); } }); board(k, 292.6, 47, 46, 'w', [36, 13], 'TUNA COLA', HOT, { bg: INK, border: ICE, glow: 2.2, icon: 'fish' }); board(k, 292.4, 39.4, 46, 'w', [20, 2.2], 'NOW WITH EXTRA TUNA', CREAM, { font: 'hand', glow: 1.2 });
  S.waterTank(k, P(280, ROOF, 14), { rot: 120, scale: K, legs: 14, text: '9 LIVES\nWATER CO.' }); S.skylight(k, P(277, ROOF, 62), { rot: 90, scale: K, lit: true }); S.skylight(k, P(278, ROOF, 40), { rot: 90, scale: K, lit: true }); S.ventPipe(k, P(284, ROOF, 76), { rot: 200, scale: K, kind: 'cowl' }); S.ventPipe(k, P(264, ROOF, 98.6), { scale: K, kind: 'turbine' }); S.airCon(k, P(246, ROOF, -11), { rot: 0, scale: K, mount: 'roof' });
  for (const [u, y, v] of [[299, 38, 70], [300, 38, 20], [297, 38, -20]]) S.tvAntenna(k, P(u, y, v), { rot: v * 3, scale: K * 1.2 }); for (const v of [36, 47, 58, 69]) S.airCon(k, P(246, 37 + ((v * 7) % 5), v), { rot: E, scale: K }); S.washingLine(k, P(246.4, 47, 40), P(291, 45, 44), { scale: K * 1.1, seed: 11 }); S.washingLine(k, P(246.4, 48, 72), P(291, 44, 74), { scale: K * 1.1, seed: 12 });
  // draw a circle on the ground, and look who sits in it
  k.deco(() => { k.torus(7.4, 0.34, { mat: 'dim', tint: SUN, at: P(277, ROOF + 0.02, 89), scale: [1, 0.35, 1], sides: 6, seg: 40 }); for (let i = 0; i < 8; i++) k.ball(0.42, { mat: 'lamp', tint: HOT, at: P(277 + Math.cos(i * 0.785) * 8.6, ROOF + 0.15, 89 + Math.sin(i * 0.785) * 8.6), scale: [1, 0.7, 1], seg: 8 }); for (const q of [-5.4, 5.4]) k.box(0.4, 5, 0.4, { mat: 'iron', at: P(288, ROOF, 90 + q) }); });
  k.sign({ at: P(277, ROOF + 0.08, 89), rot: [-90, E, 0], size: [9.6, 9.6], text: 'H', font: 'display', fg: CREAM, glow: 0.3 }); board(k, 288, 39.4, 90, 'w', [15, 4.6], 'HELICOPTERS ONLY!\nDO NOT SIT IN THE CIRCLE', SUN, { font: 'hand', bg: INK, border: SUN, glow: 1.2 });
  for (const [i, [u, v]] of [[277, 89], [272.4, 92], [274, 84.6], [281, 92.6], [280.6, 85.2]].entries()) k.spectator(P(u, ROOF + 0.1, v), W + i * 23 - 40, { pose: (['sit', 'loaf', 'sit', 'sleep', 'loaf'] as const)[i], coat: (i * 5 + 1) % 12 });
  blade(k, 246, 41, 52, 'e', 'MILK BAR', CREAM, { w: 4 }); blade(k, 246, 40, 31, 'e', 'YOWL', HOT, { w: 4 });
  k.light(P(284, 42, 46), HOT, { radius: 40, intensity: 1.5, flicker: 'neon' }); k.light(P(276, 38, 66), '#ffc07a', { radius: 26, intensity: 0.9 }); k.light(P(244, 41, -4), LILA, { radius: 30, intensity: 1 });
}

/** The tin roofs: junk, and the mouths of the low road and the high road. */
export function tinRoofs(k: TrackKit): void {
  board(k, 182, 42, -26, 'n', [24, 5], 'MIND THE GAP', SUN, { font: 'display', bg: INK, border: SUN }); board(k, 182, 38.4, -26, 'n', [12, 1.8], '(or do not)', CREAM, { font: 'hand', glow: 1.1 }); board(k, 140, 45, -26, 'n', [30, 6], 'ZOOMIES: 3 AM DAILY', HOT, { bg: INK, border: ICE }); blade(k, 205, 38, 28, 's', 'BOXES', SUN, { w: 4 }); blade(k, 170, 39, 28, 's', 'FLEA CIRCUS', LIME, { w: 3.6 });
  gate(k, 123.6, 18.5, 6.6, 32, 7, 'e', 'SCRATCH & WIN'); k.road([[132, 32], [124.2, 32], [122, 31.58], [110, 29.05], [98, 26.53], [87, 24.21]].map(([u, y]) => ({ p: P(u, y + 0.08, 18.5), w: 5.2 })), { mat: 'laneDeck', thick: 0, solid: false });
  gate(k, 107, -10, 3.4, 32, 6, 'e', 'HIGH ROAD');
  S.airCon(k, P(164, 32, 22), { rot: 0, scale: K, mount: 'roof' }); S.airCon(k, P(146, 32, 23), { rot: 180, scale: K, mount: 'roof' }); S.ventPipe(k, P(160, 32, -11.6), { rot: 90, scale: K, kind: 'cowl' }); S.ventPipe(k, P(130, 32, -11.4), { scale: K }); S.tvAntenna(k, P(170, 32, -11), { scale: K, rot: 30 }); S.satelliteDish(k, P(155, 32, 21), { rot: 200, scale: K }); S.skylight(k, P(172, 32, 17), { scale: K, lit: true });
  for (const [u, v] of [[137, 24.6], [140, 24.4]]) k.spectator(P(u, 32, v), SOUTH, {}); S.cable(k, P(176, 50, -25), P(140, 57, 27.6), { birds: 3, scale: K, sag: 3 }); /* above whoever comes off the ramp */ k.light(P(116, 35, 17), ICE, { radius: 26, intensity: 1.2 }); k.light(P(152, 40, -14), HOT, { radius: 32, intensity: 1.1 });
}

/** The roof the lucky cat lives on. */
export function catRoof(k: TrackKit): void {
  k.road([[24, 47], [29, 54], [42, 61.5], [76, 66], [104, 67], [116, 70.6], [125, 75.8], [129, 78.6]].map(([u, v]) => ({ p: P(u, 15.08, v), w: 5 })), { mat: 'laneDeck', thick: 0, solid: false });
  S.waterTank(k, P(74, 15, 40), { rot: 20, scale: K, text: 'CREAM' }); S.airCon(k, P(90, 15, 48), { scale: K, mount: 'roof' }); S.airCon(k, P(97, 15, 48), { scale: K, mount: 'roof' }); S.skylight(k, P(88, 15, 58), { scale: K, lit: true }); S.ventPipe(k, P(108, 15, 52), { scale: K }); S.ventPipe(k, P(112, 15, 55), { scale: K, h: 11 }); S.pallet(k, P(64, 15, 75), { scale: K, n: 3 });
  for (const [u, v] of [[66, 52], [58, 74], [98, 74]]) k.spectator(P(u, 15, v), v > 60 ? SOUTH : N, {}); board(k, 125, 21, 44, 'w', [22, 5], 'PETTING ZOO (HUMANS)', LIME, { bg: INK, border: LIME }); neon(k, [P(140, 17, 60.2), P(125.2, 17, 60.2)], 'cyan', 0.18);
  board(k, 33, 17, 40, 'w', [15, 2.6], 'TAP PAW FOR LUCK', SUN, { font: 'hand', bg: INK, border: SUN, glow: 1.1 }); board(k, 46, 17, 51, 'n', [22, 2.6], 'DO NOT KNOCK HIM OFF THE SHELF', CREAM, { font: 'hand', bg: INK, border: HOT, glow: 1.1 });
  k.light(P(80, 21, 60), '#ff9a6a', { radius: 30, intensity: 1 });
}

/** Under the hatch, down to the bend. */
export function landing(k: TrackKit): void {
  board(k, -212, 15, -92, 'e', [22, 6], 'DRY CLEANING\n(BY TONGUE)', LIME, { bg: INK, border: LIME }); shop(k, -212, -212, -104, -82, 1.4, 8.4, 'e', 'cats'); blade(k, -212, 13, -74, 'e', 'HISS HOP', HOT); board(k, -182, 13.4, -94, 'w', [16, 5], 'BARBER\nWHISKERS ONLY', CREAM, { bg: INK, border: HOT }); blade(k, -182, 4.5, -84, 'w', 'TOYS', SUN);
  chevrons(k, [[-212, 3.6, -112, 'e'], [-212, 3.6, -128, 'e'], [-194, 3.6, -160, 'n'], [-178, 3.6, -160, 'n']], true);
  S.scooter(k, P(-186.4, 0, -72), { rot: 200, scale: K }); S.crate(k, P(-185, 0, -78), { scale: K, icon: 'fish' }); S.crate(k, P(-185.2, 3.4, -78.2), { rot: 20, scale: K * 0.9 }); S.binBags(k, P(-209, 0, -110), { scale: K }); S.litterBin(k, P(-209.6, 0, -80), { scale: K });
  k.light(P(-198, 14, -78), HOT, { radius: 30, intensity: 1.3 }); k.light(P(-206, 9, -124), SUN, { radius: 30, intensity: 1.1 });
}

/** The roofs beside the railway, for whoever comes flying out of the wok, and the tracks themselves, where cats have no business. */
export function trainRoofs(k: TrackKit, back = false): void {
  const y = 18; if (!back) k.road([[-176.6, -80], [-175.6, -88], [-170, -99], [-159, -108.6], [-143, -113]].map(([u, v]) => ({ p: P(u, y + 0.08, v), w: 5 })), { mat: 'laneDeck', thick: 0, solid: false }); k.road([[-99, -117.5], [-90, -121.5], [-80, -128.6]].map(([u, v]) => ({ p: P(u, y + 0.08, v), w: 5 })), { mat: 'laneDeck', thick: 0, solid: false });
  Nt.topiaryCat(k, P(-146, y, -101.6), { rot: E, scale: K }); Nt.topiaryCat(k, P(-146, y, -129.4), { rot: E, scale: K }); for (const [i, v] of [-98, -95.4, -92.8, -90].entries()) k.spectator(P(-144.6 - i * 0.3, y, v), N, { pose: i === 1 ? 'wave' : 'sit', coat: i * 3 + 1 }); // the queue
  S.waterTank(k, P(-162, y, -76), { rot: 40, scale: K, text: 'MILK' }); S.airCon(k, P(-171, y, -78), { rot: 90, scale: K, mount: 'roof' }); S.ventPipe(k, P(-160, y, -94), { rot: 160, scale: K, kind: 'cowl' }); S.skylight(k, P(-153, y, -98), { scale: K, lit: true }); S.satelliteDish(k, P(-66, y, -98), { rot: 220, scale: K }); S.airCon(k, P(-72, y, -104), { scale: K, mount: 'roof' }); S.chimneyPots(k, P(-88, y, -104), { scale: K, h: 8 }); S.tvAntenna(k, P(-61, y, -124), { scale: K, rot: 30 }); S.crate(k, P(-96, y, -128), { rot: 12, scale: K, icon: 'fish' });
  S.bunting(k, P(-150, 27, -92), P(-142.5, 29.5, -104), { scale: K, kind: 'fish' }); S.washingLine(k, P(-110, 25, -87.4), P(-72, 25, -87.4), { scale: K, seed: 21 }); board(k, -150, 25, -92.5, 's', [15, 3.4], 'DUCK! (TRAIN)', SUN, { bg: INK, border: SUN, glow: 1.2 });
  k.sign({ at: P(-85, y + 0.12, -125), rot: [-90, 55, 0], size: [5, 4], icon: 'arrowU', fg: ICE, glow: 1 }); k.light(P(-166, 25, -96), ICE, { radius: 26, intensity: 1 });
  const t = RAILS + 3.5; k.deco(() => { for (let u = -210.5; u < -120; u += 3) k.box(1, 0.18, 9, { mat: 'dark', at: P(u, t, -90) }); for (const v of [-93, -87]) k.box(92, 0.45, 0.35, { mat: 'iron', at: P(-166, t, v) }); }); board(k, -207, t + 4.4, -96, 'n', [9.4, 4], 'NO CATS ON\nTHE TRACKS', SUN, { bg: INK, border: HOT, glow: 1.2 }); for (const u of [-210.6, -203.4]) k.cyl(0.18, 3, { mat: 'iron', at: P(u, t, -96), solid: false });
  for (const [i, u] of [-207.8, -192.4, -189.6, -185.2].entries()) Nt.pigeon(k, P(u, t + 1.5, -84), { rot: N + (i - 1.5) * 14, scale: 0.42, solid: false, seed: i }); k.light(P(-88, 24, -120), LILA, { radius: 26, intensity: 1 });
}

/** Taxi street: shops on the right, the gallery on the left. */
export function taxiSide(k: TrackKit): void {
  const names: [number, string, string, string, 'cats' | 'humans'][] = [[-158, 'LASER TAG', 'the dot always wins', LIME, 'cats'], [-128, 'CAT NAP HOTEL', '22 hours a day', LILA, 'cats'], [-98, 'BIRD WATCHING', 'please do not eat the birds', SUN, 'cats'], [-68, 'THERAPY', 'for humans who say no', '#ff8fb0', 'humans'], [-38, 'GLASS & CHINA', 'last day!', ICE, 'cats']];
  for (const [u, a, b, c, who] of names) { shop(k, u - 8.1, u + 8.1, -160, -160, 1.4, 8, 'n', who); board(k, u, 12, -160, 'n', [20, 4.4], a, c, { bg: INK, border: c, glow: 1.8 }); board(k, u, 9.3, -160, 'n', [15, 1.6], b, CREAM, { font: 'hand', glow: 1 }); }
  blade(k, -143, 16, -160, 'n', 'CATNAP', HOT, { w: 4 }); blade(k, -113, 15, -160, 'n', 'BUBBLE FISH', ICE); blade(k, -83, 16, -160, 'n', 'MEOW', SUN, { w: 4 }); blade(k, -53, 15, -160, 'n', 'NO DOGS', '#ff6a4a'); blade(k, 30, 13, -88, 'w', 'KEBAB?', LIME);
  for (const u of [-150, -90]) S.streetLamp(k, P(u, 0, -159.3), { rot: N, scale: K, style: 'old', solid: false }); for (const [a, b] of [[-160, -166], [-112, -106]]) S.stringLights(k, P(a, 22, -159.6), P(b, 20, -132.6), { scale: K * 1.1 });
  // the corner house carries the name of the place: turn left here
  k.sign({ at: P(-35.5, 33, -133.4), rot: W, size: [7, 31], text: 'N\nI\nN\nE\nV\nO\nL\nT', font: 'display', fg: SUN, bg: INK, border: HOT, glow: 2 }); k.deco(() => { k.box(0.8, 32, 7.6, { mat: 'signBox', at: P(-34.9, 17, -133.4) }); k.box(0.5, 0.5, 5, { mat: 'iron', at: P(-35, 22, -130) }); k.box(0.5, 0.5, 5, { mat: 'iron', at: P(-35, 44, -130) }); }); chevrons(k, [[20, 3.8, -131, 'w'], [30, 11, -117, 'w']], true);
  k.light(P(-120, 9, -156), HOT, { radius: 28, intensity: 1.2 }); k.light(P(-66, 9, -155), ICE, { radius: 28, intensity: 1.1 }); k.light(P(4, 9, -130), SUN, { radius: 30, intensity: 1.1 });
}

/** Two nine-volt batteries hold up the start line. PURRACELL: lasts nine lives. */
export function gantry(k: TrackKit): void {
  for (const q of [-1, 1]) {
    const u = q * 15.2, v = LINE - 1; k.box(8.4, 10, 5.2, { mat: 'signBox', at: P(u, 0, v), round: 0.5 }); k.box(8.5, 3.4, 5.3, { mat: 'copper', at: P(u, 9.8, v), round: 0.5 }); k.cyl(1.15, 1.2, { mat: 'steelTrain', at: P(u - 2.1, 13.1, v), sides: 14 }); k.cyl(1.55, 1.1, { mat: 'steelTrain', at: P(u + 2.1, 13.1, v), sides: 6 });
    for (const looks of ['s', 'n'] as const) { const w = v + (looks === 's' ? -2.62 : 2.62); board(k, u, 11.5, w, looks, [7.2, 2], 'PURRACELL', INK, { glow: 0 }); board(k, u, 5.6, w, looks, [6.6, 5], '9 V', SUN, { glow: 1.6 }); board(k, u, 1.8, w, looks, [6.6, 1.1], 'LASTS NINE LIVES', CREAM, { glow: 0 }); }
  }
  k.deco(() => k.tube([P(-15.2, 15.2, LINE - 1), P(-8, 18.4, LINE - 1), P(8, 18.4, LINE - 1), P(15.2, 15.2, LINE - 1)], 0.35, { mat: 'iron', sides: 6 })); k.sign({ at: P(0, 17.6, LINE - 1.4), rot: SOUTH, size: [15, 3.6], text: 'START', fg: HOT, bg: INK, border: ICE, glow: 2, double: true });
}

// ------------------------------------------------------------------------------------------- the power surge

/** Cat-eared hoop over a street that runs along u (or v). */
function hoop(k: TrackKit, at: V3, half: number, h: number, alongU: boolean, mat: string): void {
  const p: [number, number][] = [[-1, 0], [-1, h * 0.66], [-0.86, h * 1.18], [-0.42, h * 0.92], [0.42, h * 0.92], [0.86, h * 1.18], [1, h * 0.66], [1, 0]]; neon(k, p.map(([x, y]): V3 => (alongU ? [at[0], at[1] + y, at[2] + x * half] : [at[0] + x * half, at[1] + y, at[2]])), mat, 0.3);
}
const HIDE = -900;
/** Everything that only lights up when the leader starts the last lap: hoops that run ahead of you, bolts between the batteries, 9000 volts. */
export function powerSurge(k: TrackKit): void {
  const on = (t: number, f: number): boolean => f >= 0 && (f > 1.4 || Math.sin(t * 31) + Math.sin(t * 17) > 0.2); // it stutters first
  for (let j = 0; j < 3; j++) k.mover(`hoops${j}`, { solid: false, motion: (t, p, q, c) => { p.set(0, on(t, c.finalT) && (((Math.floor(t * 7) - j) % 3) + 3) % 3 !== 0 ? 0 : HIDE, 0); q.identity(); }, build: () => {
    const mat = ['pink', 'amber', 'cyan'][j]; for (let i = j; i < 9; i += 3) hoop(k, P(-160 + i * 12.5, 0.1, -150.1), 8.8, 11, true, mat); for (let i = j; i < 9; i += 3) hoop(k, P(0, i < 4 ? 0.1 : 0.1, -104 + i * 9.5 + (i > 2 ? 6 : 0)), 9.2, 11, false, mat);
  } });
  // lightning between the terminals, over the bridge, and up the fire escape
  for (let j = 0; j < 3; j++) k.mover(`bolt${j}`, { solid: false, motion: (t, p, q, c) => { p.set(0, c.finalT >= 0 && Math.floor(t * 13) % 4 === j ? 0 : HIDE, 0); q.identity(); }, build: () => {
    const zap = (a: V3, b: V3, wild: number, seed: number) => { const n = 9, r = (i: number) => Math.sin((i + 1) * (12.9 + j * 7.1) + seed * 3.7) * wild; neon(k, Array.from({ length: n + 1 }, (_, i): V3 => { const x = i / n, e = i && i < n ? 1 : 0; return [a[0] + (b[0] - a[0]) * x + r(i + 20) * e * 0.5, a[1] + (b[1] - a[1]) * x + r(i) * e, a[2] + (b[2] - a[2]) * x + r(i + 40) * e * 0.6]; }), 'spark', 0.16); };
    zap(P(-13.1, 14.5, LINE - 1), P(13.1, 14.5, LINE - 1), 2.2, 1); zap(P(26, 57, 26), P(26, 38, 3), 2, 2); zap(P(-24, 57, -26), P(-24, 36, -4), 2, 3); zap(P(125, 40, 101), P(140, 30, 79), 2.4, 4); zap(P(-76, 50, 14), P(-62, 32, 2), 1.6, 5); zap(P(292, 58, 30), P(292, 58, 62), 3, 6);
  } });
  k.mover('surge', { solid: false, motion: (t, p, q, c) => { p.set(0, on(t, c.finalT) ? 0 : HIDE, 0); q.identity(); }, build: () => {
    k.sign({ at: P(0, 30, -97.4), rot: SOUTH, size: [38, 9], text: '9000 VOLT ALLEY', font: 'display', fg: SUN, bg: INK, border: HOT, glow: 2.6 });
    for (const [u, y, v, looks] of [[-13, 34, 60, 'e'], [2, 45, 101, 's'], [-60, 42, -46, 'e'], [60, 42, -46, 'w'], [160, 46, 101, 's'], [-100, 34, -160, 'n'], [-160, 34, -160, 'n'], [-40, 34, -160, 'n']] as const) { // bolts on the houses
      const along = looks === 'e' || looks === 'w', s = looks === 'n' || looks === 'e' ? 0.6 : -0.6, B: [number, number][] = [[1.6, 7], [-3.4, -0.6], [-0.2, -0.6], [-1.6, -7], [3.4, 1.2], [0.4, 1.2], [1.6, 7]]; neon(k, B.map(([x, z]) => (along ? P(u + s, y + z, v + x) : P(u + x, y + z, v + s))), 'amber', 0.4);
    }
    for (const [u, y, v, c] of [[0, 14, -80, SUN], [0, 16, -20, HOT], [2, 14, 60, SUN], [60, 14, 90, ICE], [160, 30, 88, SUN], [262, 42, 40, ICE], [130, 40, 0, HOT], [-150, 12, -150, HOT], [-100, 12, -150, SUN], [-50, 12, -146, ICE]] as const) k.light(P(u, y, v), c, { radius: 40, intensity: 1.7, flicker: 'neon' });
  } });
}

export function dressMats(k: TrackKit): void { k.mat('copper', { color: '#d98a4a', spec: 0.9, emissive: 0.15 }); k.mat('spark', { color: '#e8fbff', shade: 'glow', emissive: 2.6, ink: 0 }); }
