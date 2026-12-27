// Quiet, Please!, part 6: what stands along the walls. Bookcases, the fire, the new arrivals, the quiet room.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { armchair, floorLamp, pictureFrame, plant, ready, roundTable, rug } from '../props/home.ts';
import { BRASS, CREAM, DARK, GOLD, INK, LIGHTSTONE, PAPER, WALNUT, WINE, bank, gloss, lamp, lancet, matte, metal, notice, runner, shelf } from './library_hall.ts';
import { GAL, X0, X1, ZN, ZS } from './library_plan.ts';

/** No wall without books, as far as the ladders reach. */
export function bookcases(k: TrackKit): void {
  // the last corner: slantwise, so that whoever runs wide is led along the books and not into them
  shelf(k, -97, -63, ZS, ZS + 5, 34, { books: 'booksR' }); bank(k, [[-127.4, -56.2], [-116.4, -56.72], [-97, ZS + 5]], 34.6, { books: ['booksB'], d: 4.5, fill: [[X0, ZS], [-96.4, ZS], [-96.4, ZS + 3.3]] });
  bank(k, [[-127.2, -33.5], [-122.6, -48.1], [-119.5, -54.06], [-116.4, -56.66]], 7.2, { books: ['booksG', 'booksR', 'booksB'], fill: [[X0, -37.5], [X0, -57.4], [-117, -57.4]] }); // low, for her portrait hangs above
  // and the first one: under the clock, and where it lets go of the globe
  bank(k, [[95.2, -16.8], [106, -11.7], [114.5, -4.65], [120.2, 3.54], [123.3, 12]], 7.2, { books: ['booksB', 'booksG', 'booksR'], fill: [[97, -21.9], [123.4, -21.9]] }); bank(k, [[X1 - 1.4, 62], [121, 71.5], [114.8, 79.2], [108.9, 84]], 7.2, { books: ['booksR', 'booksB'], fill: [[126.4, 84.4], [113, 84.4]] });
  shelf(k, -61, X1 - 0.6, ZS, ZS + 4, 22.6, { books: 'booksG' }); // under the gallery, behind the reading table
  shelf(k, X1 - 1.4, X1, 23, 83, 23, { books: 'booksB', back: 'booksG', along: 'z' }); // the outside of the first corner
  shelf(k, X0, X0 + 4.5, 88, ZN, 34, { books: 'booksG', along: 'z' }); shelf(k, X0 + 5, -81, ZN - 4.5, ZN, 34, { books: 'booksR', back: 'booksB' }); shelf(k, -49, -37, ZN - 4.5, ZN, 34, { books: 'booksG', back: 'booksG' }); // beyond the spiral
}

/** Gentlemen of learning, somewhat crooked, and the founder over the fire. */
export function portraits(k: TrackKit): void {
  ready(k); const hang = (x: number, y: number, z: number, rot: number, scale: number, art: 'gentleman' | 'lady' | 'king' | 'sailor' | 'artist' | 'mouse' | 'behind' | 'loaf' | 'fish' | 'moon') => pictureFrame(k, [x, y, z], { rot, scale, art, frame: 'gold', solid: false });
  hang(X0 + 0.1, 30, 41, 90, 4.4, 'gentleman'); hang(X1 - 0.1, 44, -47.5, -90, 2.1, 'king'); hang(X1 - 0.1, 41, 29.8, -90, 2.9, 'behind'); hang(X1 - 0.1, 42, 52, -90, 3.4, 'artist'); hang(X1 - 0.1, 40, 71, -90, 3.6, 'loaf');
  // the Librarian. The painter was a cat, and painted what he could see
  const rect = (w: number, h: number): [number, number][] => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; k.deco(() => k.group({ at: [X0 + 0.2, 34.3, -41], rot: 90 }, () => {
    k.extrude(rect(22, 27), 1.4, { ...metal(GOLD, [0, 0, 0.7]), holes: [rect(17.6, 22.6)] }); k.extrude(rect(18.2, 23.2), 1, { ...matte('#a8652c', [0, 0, 0.5]), holes: [rect(16.8, 21.8)] }); for (const x of [-10.6, 10.6]) for (const y of [-13.1, 13.1]) k.ball(1.6, metal(GOLD, [x, y, 0.9], { squash: 0.8, seg: 9 })); k.box(18, 23, 0.2, matte('#4f7f74', [0, -11.5, 0])); k.box(18, 6.4, 0.1, matte('#8a5636', [0, -11.5, 0.2])); k.box(18, 0.5, 0.1, matte('#5a3a3c', [0, -5.2, 0.22]));
    for (const q of [-1, 1]) { k.extrude([[q * 3.6 - 1.7, 4], [q * 3.4 - 1.15, -6.6], [q * 3.4 + 1.15, -6.6], [q * 3.6 + 1.7, 4]], 0.16, matte('#e3bd92', [0, 0, 0.36])); k.box(0.16, 9, 0.1, matte('#a87a55', [q * 3.5 + 0.9, -6, 0.42])); k.ball(2.5, gloss('#5b3a33', [q * 3.9, -7.4, 0.5], { scale: [1.06, 0.72, 0.14], seg: 16 })); k.box(5, 0.8, 0.5, gloss('#2c1a1f', [q * 3.9, -9.4, 0.4], { round: 0.2 })); for (const y of [-6.4, -7.1, -7.8]) k.box(1.9, 0.22, 0.2, matte(CREAM, [q * 3.9, y, 0.86], { rot: [0, 0, q * 7] })); }
    k.extrude([[-7.9, 3], [7.9, 3], [7.2, 11.2], [-7.2, 11.2]], 0.24, matte('#71406f', [0, 0, 0.52])); for (const x of [-5.2, -2.6, 0, 2.6, 5.2]) k.box(0.18, 8, 0.1, matte('#4a2a50', [x, 3, 0.62])); k.box(16.2, 0.8, 0.3, matte('#8f2f45', [0, 2.6, 0.54]));
  }));
}

/** A fire big enough to roast a mammoth, and a chair for whoever is supposed to be watching the door. */
export function fireside(k: TrackKit): void {
  ready(k); k.group({ at: [X0, 0, 66], rot: 90 }, () => {
    k.box(27, 23, 4, { mat: 'paint', only: 'collision', at: [0, 0, 2] }); const hole = lancet(15, 12, 7, 0, 1.2);
    k.deco(() => {
      k.extrude([[-13, 0], [13, 0], [13, 17], [-13, 17]], 4, { mat: 'slab', at: [0, 0, 2], world: true, holes: [hole] }); k.box(16, 13, 0.4, matte('#2a1420', [0, 1, 0.2])); k.box(16, 1.26, 8, matte('#4a2a2a', [0, 0, 3.4])); k.box(30, 1.6, 6.4, matte(LIGHTSTONE, [0, 17, 3])); k.box(28, 0.8, 5.4, metal(BRASS, [0, 16.3, 2.6])); k.extrude([[-12, 18.6], [12, 18.6], [8.5, 40], [-8.5, 40]], 2.4, { mat: 'panel', at: [0, 0, 1.2], world: true }); k.box(19, 1.4, 4, gloss(WALNUT, [0, 40, 1.8]));
      for (const x of [-11.6, 11.6]) k.lathe([[1.7, 0], [1.7, 1.2], [1.1, 2], [1, 13], [1.7, 15], [1.7, 16.3]], matte(LIGHTSTONE, [x, 0, 4.4], { sides: 12 }));
      for (const [x, y, r, t] of [[-0.6, 1.5, 0, 0], [0.8, 1.5, 24, 1.4], [0, 2.9, -14, 0.8]]) k.cyl(0.95, 10, matte('#6b3b2c', [x - 5 * Math.cos((r * Math.PI) / 180), y + 0.6, t + 1.6 - 5 * Math.sin((r * Math.PI) / 180)], { rot: [0, r, -90], sides: 8 }));
      for (const [x, h, r] of [[-4, 4.6, 1.3], [-1.8, 7, 1.7], [0.6, 8.4, 1.9], [2.8, 6.2, 1.6], [4.6, 4, 1.1]]) { k.lathe([[r * 0.7, 0], [r, h * 0.22], [r * 0.62, h * 0.55], [r * 0.2, h * 0.85], [0, h]], lamp('#ff8a3c', [x, 2.6, 2.4], { sides: 9 })); k.lathe([[r * 0.4, 0], [r * 0.6, h * 0.16], [r * 0.34, h * 0.42], [0, h * 0.62]], lamp('#ffe08a', [x, 2.7, 3.2], { sides: 8 })); }
      for (const x of [-7.4, 7.4]) k.lathe([[1, 0], [0.5, 0.6], [0.35, 3], [0.9, 3.7], [0.3, 4.6]], metal(BRASS, [x, 1.2, 6.6], { sides: 10 })); k.box(15, 0.5, 0.4, metal(BRASS, [0, 3, 6.6]));
      k.sign({ at: [0, 17.8, 6.26], size: [16, 1.2], text: 'NO SLEEPING BY THE FIRE', fg: INK, font: 'serif' });
    });
    k.light([0, 7, 10], '#ff9a4c', { intensity: 1.7, radius: 40, flicker: 'candle' });
    pictureFrame(k, [0, 29, 2.5], { scale: 3.3, art: 'mouse', frame: 'gold', straight: true, solid: false }); k.deco(() => { k.box(7.4, 1.5, 0.3, metal(BRASS, [0, 18.9, 2.6])); k.sign({ at: [0, 19.65, 2.8], size: [7, 1.2], text: 'OUR FOUNDER', fg: INK, font: 'serif' }); });
    rug(k, [0, 0.02, 17], { w: 24, d: 14, style: 'kilim' }); armchair(k, [10.5, 0.1, 19], { rot: -142, scale: 1.35, color: '#7d2b3f', cloth: 'plaid' }); floorLamp(k, [18, 0, 13], { color: '#1f8f68', light: false, scale: 1.2 }); plant(k, [-18.5, 0, 6], { kind: 'monstera', scale: 2 });
  });
}

/** This month's new arrivals, set up where the whole starting grid can read them. */
export function arrivals(k: TrackKit, at: V3, rot: number, label = 'NEW ARRIVALS'): void {
  const L: [string, number, number, Hex][] = [['PURRIDE AND PREJUDICE', 4.3, 15, '#a83a3c'], ['WAR AND PIECE OF FISH', 5.6, 16.6, '#3f5a92'], ['OF MICE', 1.9, 12.4, '#c8903c'], ['CRIME AND PUNISHMENT\n(you know what you did)', 4.8, 14.6, '#2f7463'], ['WUTHERING BITES', 3.2, 13.4, '#71406f']], W = L.reduce((s, b) => s + b[1] + 0.25, 0);
  k.group({ at, rot }, () => {
    k.box(W + 3, 17, 9, { mat: 'paint', only: 'collision', at: [0, 0, 0] });
    k.deco(() => {
      k.box(W + 3.4, 0.7, 11, matte(DARK)); k.box(W + 2.4, 2, 10, { mat: 'panel', at: [0, 0.7, 0], world: true }); k.box(W + 3.4, 0.6, 11, gloss(WALNUT, [0, 2.7, 0])); let x = -W / 2;
      for (const [title, w, h, c] of L) {
        const cx = x + w / 2, D = 7.6, y = 3.3; x += w + 0.25;
        k.box(w - 0.7, h - 0.5, D - 0.8, matte('#f4e3bd', [cx, y + 0.25, -0.5])); for (const s of [-1, 1]) k.box(0.36, h, D, gloss(c, [cx + s * (w / 2 - 0.18), y, 0], { id: 0.35 }));
        k.cyl(w / 2, h, gloss(c, [cx, y, D / 2 - 0.5], { sides: 18, scale: [1, 1, 0.42], id: 0.35 })); for (const f of [0.06, 0.13, 0.87, 0.94]) k.cyl(w / 2 + 0.07, 0.24, metal(GOLD, [cx, y + h * f, D / 2 - 0.5], { sides: 18, scale: [1, 1, 0.42], id: 0.6 }));
        const two = title.includes('\n'); k.sign({ at: [cx, y + h * 0.5, D / 2 - 0.5 + w * 0.21 + 0.12], rot: [0, 0, -90], size: [h * 0.7, w * (two ? 0.86 : 0.62)], text: title, fg: '#ffd98a', font: 'serif' });
      }
    });
    notice(k, [0, 2.04, 5.35], 0, label, [9, 1.5], { fg: INK, bg: PAPER });
  });
}

/** Deep chairs of the quiet room, x, z and where they look; every one of them is taken. */
export const CHAIRS: readonly (readonly [number, number, number, Hex])[] = [[62, -45.8, 160, '#2f7463'], [77, -45.8, 200, '#7d2b3f'], [3.5, -44.6, 140, '#3f5a92'], [47, -69.4, 20, '#c8903c'], [62.5, -69.4, -22, '#71406f'], [33, -66.5, 36, '#a83a3c']]; // none where cats come in through the window too fast
/** Behind the balcony: green carpet, deep chairs, and half the town asleep in them. The way through is not on any plan. */
export function quietRoom(k: TrackKit, way = true): void {
  ready(k); if (way) runner(k, [[17, GAL, -28.5], [18.6, GAL, -33], [23, GAL, -40], [30, GAL, -49.6], [40, GAL, -55.4], [52, GAL, -57.4], [76, GAL, -58.4], [88, GAL, -59.6], [95.4, GAL, -60.7]].map((p) => ({ p: p as V3, w: 4.5 })), { mat: 'green4.5', w: 4.5, lift: 0.13 });
  // the gate over the balcony
  k.deco(() => { for (const x of [5, 29]) { k.box(1.6, 15, 1.6, gloss(DARK, [x, GAL, -41.4])); k.ball(1.1, metal(BRASS, [x, GAL + 16, -41.4], { seg: 10 })); } k.box(25.6, 1, 1.2, gloss(DARK, [17, GAL + 13.6, -41.4])); }); notice(k, [17, GAL + 10.8, -41.4], 0, 'QUIET ROOM', [15, 4], { chain: 0.8, bg: '#1d5a48' }); k.sign({ at: [17, GAL + 10.8, -41.8], rot: 180, size: [15, 4], text: 'LOUD ROOM', fg: CREAM, bg: WINE, font: 'serif' });
  // reading corners on both sides of the way
  for (const [x, z, r, c] of CHAIRS) armchair(k, [x, GAL, z], { rot: r, color: c, scale: 1.05, cloth: 'plaid' });
  for (const [x, z] of [[69.5, -45], [54.7, -70.2]] as const) roundTable(k, [x, GAL, z], { r: 3.2, h: 4.8, cloth: 'none' }); if (way) rug(k, [62, GAL + 0.03, -57.6], { w: 38, d: 15, style: 'kilim' });
  floorLamp(k, [86, GAL, -44.6], { color: '#1f8f68' }); floorLamp(k, [38.6, GAL, -71], { color: '#1f8f68' }); plant(k, [52, GAL, -44], { kind: 'monstera', scale: 1.5 }); plant(k, [31.8, GAL, -74.8], { kind: 'snake', scale: 1.6 });
  k.deco(() => { for (const [x, z] of [[69.5, -45], [54.7, -70.2]] as const) { k.box(2.4, 0.5, 1.8, gloss('#a83a3c', [x - 0.6, GAL + 4.8, z], { rot: 24 })); k.box(2.1, 0.45, 1.6, gloss('#2f7463', [x - 0.5, GAL + 5.3, z], { rot: 6 })); } });
  notice(k, [123.6, GAL + 7.4, -46.4], -90, 'NO PURRING', [6.4, 2.6], { post: 5, bg: '#1d5a48' });
}
