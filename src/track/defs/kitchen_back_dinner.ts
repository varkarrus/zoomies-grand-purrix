// Leftovers, what dinner has left behind: the table, the hob that is still hot, lamps and candles.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BUTTER, CORAL, CREAM, INK, STEEL, TEAL, TOMATO, TOP, WHITE, lamp, matte, shiny, steel } from './kitchen_room.ts';

type P2 = [number, number];
/** Half a circle and a bit: the outline of a fish's head, mouth toward +x. */
const HEAD: P2[] = [[-2.6, -2.5], [0.6, -2.7], [2.6, -1.5], [3.9, -0.25], [2.4, 0.15], [3.8, 0.9], [2.4, 2.1], [0.4, 2.7], [-2.6, 2.5], [-1.9, 0]];

/** THE FISH. It was this big. Head, bones and tail on a silver platter, 26 long, along x. */
function bigFish(k: TrackKit): void {
  k.lathe([[0, 0], [7.6, 0], [9.2, 0.6], [9.2, 0.85], [8.6, 0.8], [7.4, 0.2], [0, 0.2]], steel(STEEL, undefined, { scale: [1.62, 1, 0.92], sides: 36 }));
  const up: V3 = [-90, 0, 0]; k.extrude(HEAD, 1.6, shiny(BLUE, [8.6, 1.4, 0], { rot: up })); k.ball(0.85, matte(WHITE, [9, 2.2, -0.9], { seg: 14, squash: 0.6 })); for (const r of [45, -45]) k.box(0.95, 0.12, 0.26, matte(INK, [9, 2.68, -0.9], { rot: r })); // it has seen the menu
  k.cyl(0.42, 17, matte(CREAM, [-9.4, 1.2, 0], { rot: [0, 0, -90], sides: 8 })); for (let i = 0; i < 9; i++) { const h = 4.6 - Math.abs(i - 6) * 0.42; for (const s of [-1, 1]) k.box(0.42, 0.42, h, matte(CREAM, [-7.4 + i * 1.7, 1, (s * h) / 2], { rot: [0, s * 14, 0], round: 0.12 })); }
  k.extrude([[0, 0.7], [-3.6, 3.6], [-2.5, 0], [-3.6, -3.6], [0, -0.7]], 0.9, shiny(TEAL, [-9.2, 1.2, 0], { rot: up })); for (const [x, z, r] of [[-3, 5.4, 20], [3.6, 5.6, 80], [-6, -5.2, 140]]) H.fruit(k, [x, 0.9, z], { kind: 'lemon', scale: 1.7, rot: r });
}

/** A place at the table that has been left: plate, cutlery at twenty past four, napkin. */
function place(k: TrackKit, x: number, z: number, yaw: number, c: Hex, seed: number): void {
  k.group({ at: [x, 0, z], rot: yaw }, () => {
    k.box(13, 0.12, 9, { mat: 'p-home-gingham', tint: c }); H.plate(k, [0, 0.12, 0], { style: 'rim', color: c, scale: 3.1 }); H.cutlery(k, [0.7, 0.75, 0.4], { kind: 'fork', scale: 2.4, rot: 24 }); H.cutlery(k, [-0.9, 0.75, 0.2], { kind: 'knife', scale: 2.4, rot: 6 });
    for (let i = 0; i < 6; i++) k.ball(0.2 + (i % 3) * 0.1, matte(['#c98a4a', '#8fce4a', '#e8b878'][(i + seed) % 3], [Math.cos(i * 2.4 + seed) * 2.1, 0.75, Math.sin(i * 2.4 + seed) * 2], { seg: 6 })); k.box(3, 0.5, 2.4, matte(WHITE, [5.6, 0.1, 1.6], { rot: 20 + seed * 30, round: 0.2 }));
  });
}

/** The table after eleven people; `y` 0 is its top. The road across is the same as at breakfast. */
export function leftovers(k: TrackKit): void {
  k.deco(() => {
    k.group({ at: [124, 0, 24], rot: 62 }, () => bigFish(k));
    for (const [x, z, y, c, s] of [[99, -20, 6, TOMATO, 0], [96.6, 14, 90, BLUE, 1], [129, -9, -90, TEAL, 2]] as [number, number, number, Hex, number][]) place(k, x, z, y, c, s);
    H.candle(k, [129, 0, 8], { kind: 'candelabra', scale: 2.3, light: false }); H.bottle(k, [131, 0, -21], { kind: 'wine', scale: 2.5 }); H.bottle(k, [127.6, 0, -23.4], { kind: 'wine', scale: 2.3, rot: 40 }); H.glass(k, [95, 0, -9], { fill: 'juice', scale: 2.5 }); H.glass(k, [131.6, 0, -1.6], { fill: 'empty', scale: 2.5 }); H.glass(k, [94.4, 0, 24], { fill: 'water', scale: 2.4 });
    H.plate(k, [130.4, 0, 38.6], { style: 'flower', color: CORAL, stack: 7, scale: 2.4 }); H.bowl(k, [96, 0, 1.6], { color: BUTTER, fill: 'empty', scale: 2.6 }); H.saltPepper(k, [112.5, 0, -33.4], { scale: 2.6, rot: 200 });
    // the leftovers themselves, packed for the morning
    for (const [y, r, c] of [[0, -10, '#bfe6e0'], [3.1, 14, '#ffd9c8']] as [number, number, Hex][]) { k.box(5.6, 2.6, 4, matte(c, [114, y, 42], { rot: r, round: 0.4 })); k.box(6, 0.6, 4.4, matte(TOMATO, [114, y + 2.5, 42], { rot: r, round: 0.2 })); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3 + ((i * 7) % 5) * 1.7; k.ball(0.17 + (i % 3) * 0.08, matte(i % 2 ? '#c98a4a' : '#e8b878', [104 + Math.cos(a) * r * 1.4, 0.1, 30 + Math.sin(a) * r], { seg: 5 })); }
  });
  k.sign({ at: [113.64, 1.3, 44.03], rot: -10, size: [4.8, 1.4], text: 'NOT FOR\nTHE CAT', fg: INK, bg: WHITE, font: 'hand' }); k.sign({ at: [114.5, 4.4, 43.99], rot: 14, size: [4.8, 1.4], text: 'FOR THE CAT\n(signed: the cat)', fg: INK, bg: WHITE, font: 'hand' });
  k.group({ at: [126.4, 0, -3.6], rot: 196 }, () => { k.deco(() => k.box(6.4, 0.1, 9.4, matte(WHITE))); k.sign({ at: [0, 0.14, 0], rot: [-90, 0, 0], size: [6, 9], text: 'THE BILL\n1 fish 9.00\n1 fish (cat)\n9 lives OFF\nTHANK MEOW', fg: INK, font: 'hand' }); });
  for (const [x, z] of [[126.8, 8], [131.2, 8]]) k.light([x, 11, z], '#ffb45a', { intensity: 0.8, radius: 24, flicker: 'candle' });
}

/** The hob, still hot: two rings that nobody walks over slowly. x 80 .. 102 on the worktop. */
export function hotHob(k: TrackKit): void {
  k.deco(() => {
    for (const [x, z] of [[85.8, 94.4], [96.4, 94.2], [86.2, 88.2]]) for (const r of [2.3, 1.5, 0.7]) k.torus(r, 0.17, lamp('#ff5a2c', [x, TOP + 0.42, z], { seg: 20, sides: 3 }));
    H.pan(k, [100, TOP + 0.4, 96.6], { food: 'fish', scale: 1.7, rot: 60 }); H.pot(k, [74.4, TOP, 97.4], { style: 'lid', color: TEAL, scale: 1.7, rot: 30 });
    k.box(9, 3.4, 0.3, matte(CREAM, [91, 12.4, 99.3], { round: 0.1 }));
  });
  k.sign({ at: [91, 14.1, 99.1], rot: 180, size: [8.4, 2.8], text: 'STILL HOT\n(run)', fg: TOMATO, font: 'display' });
  k.light([90, 12, 91], '#ff6a34', { intensity: 1.3, radius: 20 });
}
