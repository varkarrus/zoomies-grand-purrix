// Breakfast Dash, along the walls: back door, pantry, laundry corner, family portraits, the notice board. Every piece stands with its back to z 0 and looks at +z.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as S from '../props/street.ts';
import { BLUE, BRASS, BUTTER, CORAL, CREAM, DEEP, INK, OAK, SAGE, STEEL, TEAL, TOMATO, WALNUT, WHITE, matte, shiny, steel } from './kitchen_room.ts';
import { bulk, catFace, fan, here, note } from './kitchen_things.ts';

type P2 = [number, number];

/** Rubber boot, 5.6 high. */
function boot(k: TrackKit, at: V3, turn: number, c: Hex): void {
  k.group({ at, rot: turn }, () => { k.lathe([[1.25, 0.9], [1.1, 2.6], [1.35, 5.2], [1.5, 5.6], [1.2, 5.6], [1, 3]], shiny(c, undefined, { sides: 12 })); k.ball(1, shiny(c, [0, 1.05, 1.1], { seg: 10, scale: [1.25, 1.05, 2.1] })); k.box(2.7, 0.5, 5, matte(INK, [0, 0, 0.8], { round: 0.24 })); k.lathe([[1.42, 0], [1.56, 0.2], [1.56, 0.6], [1.42, 0.7]], matte(CREAM, [0, 4.7, 0], { sides: 12 })); });
}

/** The back door, 19 wide, and what gathers round one. The flap is right behind the starting grid. */
export function backDoor(k: TrackKit): void {
  H.door(k, [0, 0, 0.6], { color: BLUE, w: 11, scale: 1.75 });
  k.deco(() => {
    H.doormat(k, [0, 0, 10], { text: 'IN. OUT.\nIN. DECIDE.', scale: 2.7 }); H.umbrellaStand(k, [13.4, 0, 3.4], { color: BUTTER, scale: 1.9 }); boot(k, [-12.6, 0, 3.6], 14, TOMATO); boot(k, [-15.8, 0, 3.2], -8, TOMATO); boot(k, [-20.2, 0, 3.4], 20, BLUE); k.group({ at: [-23.4, 1.3, 3.6], rot: [0, 0, 84] }, () => boot(k, [0, 0, 0], 30, BLUE));
    // coats, for people who cannot decide either
    k.box(30, 1.8, 0.7, matte(CREAM, [30, 23, 0.4], { round: 0.2 })); for (let i = 0; i < 5; i++) { k.cyl(0.32, 2, steel(BRASS, [18 + i * 6, 23.6, 0.7], { rot: [80, 0, 0], sides: 7 })); k.ball(0.55, steel(BRASS, [18 + i * 6, 23.95, 2.7], { seg: 8 })); }
    const half: P2[] = [[0.9, 0], [2.4, -0.8], [5.2, -8.6], [3.6, -9.4], [2.7, -5.4], [3.6, -15.4]], coat = [...half, ...half.slice().reverse().map(([x, y]): P2 => [-x, y])]; k.group({ at: [24, 23.4, 1.7], rot: [0, 4, -2] }, () => { k.extrude(coat, 1.3, matte(BUTTER, undefined)); k.box(0.25, 14, 0.2, matte('#d99a2c', [0, -14.8, 0.66])); for (let i = 0; i < 4; i++) k.cyl(0.34, 0.2, matte(CREAM, [0.8, -3.4 - i * 3, 0.66], { rot: [90, 0, 0], sides: 8 })); for (const s of [-1, 1]) k.box(1.9, 1.7, 0.3, matte('#f0b63c', [s * 1.9, -11.4, 0.66], { round: 0.1 })); k.ball(1.7, matte(BUTTER, [0, 0.2, 0.2], { seg: 9, scale: [1, 0.8, 0.8] })); });
    k.add(H.sheet(3, 16, (u, v) => [36 + (u - 0.5) * 2.6 + 0.5 * Math.sin(v * 5), 23.6 - 15 * v, 1.9 + 0.4 * Math.sin(v * 7 + u * 2)]), { mat: 'p-home-stripes' }); H.basket(k, [42, 0, 5.4], { fill: 'yarn', r: 2.4, scale: 1.4 });
    // how everybody has grown
    k.box(3.6, 21, 0.4, { mat: 'woodFlat', at: [-32, 1.4, 0.7] }); for (let i = 0; i < 20; i++) k.box(i % 5 ? 0.9 : 1.8, 0.16, 0.1, matte(INK, [-33.8 + (i % 5 ? 0.45 : 0.9), 2.2 + i, 0.92]));
  });
  ([['TOM, 9', 17.6], ['TOM, 7', 14.4], ['ANNA, 5', 11.6], ['CAT (sitting)', 4.6], ['CAT (stretched)', 8.8], ['CAT (on fridge)', 20.4]] as const).forEach(([s, y], i) => k.sign({ at: [-31.4, y + 0.5, 0.94], rot: [0, 0, (i % 3) * 3 - 3], size: [2.3, 1], text: s, fg: i > 2 ? TOMATO : INK, font: 'hand' }));
}

/** Pantry rack, 40 long, 26 high: everything a household of two and a half needs. */
export function pantry(k: TrackKit): void {
  bulk(k, 40, 26, 10.2, [0, 0, 4.4]); k.deco(() => { // solid right into the wall: a cat on a wall run fits through any slot
    for (const x of [-20, -0.2, 20]) for (const z of [1, 9.4]) k.box(0.9, 27, 0.9, { mat: 'timber', at: [x, 0, z] }); for (const y of [9.4, 18, 25.6]) k.box(42, 0.8, 10, { mat: 'wood', at: [0, y, 5.2] });
    S.sack(k, [-14.6, 0, 5.2], { open: 'kibble', scale: 1.15, rot: 10, seed: 0 }); S.sack(k, [-7, 0, 4.4], { scale: 1.05, rot: -14, seed: 1 }); S.crate(k, [5.4, 0, 5], { fill: 'oranges', scale: 0.95, rot: 4 }); S.crate(k, [14.6, 0, 5], { fill: 'bottles', scale: 0.95, rot: -5 });
    H.jar(k, [-17, 10.2, 5.4], { kind: 'pickles', scale: 2.6, rot: 12 }); H.jar(k, [-12.2, 10.2, 5], { kind: 'jam', color: '#c2395a', scale: 2.4, rot: -6 }); H.jar(k, [-7.8, 10.2, 5.6], { kind: 'jam', color: '#d9663a', scale: 2.4, rot: 14 }); H.jar(k, [-3.4, 10.2, 5], { kind: 'honey', scale: 2.4 }); H.cerealBox(k, [4, 10.2, 5], { scale: 2.1, rot: 8 }); H.cerealBox(k, [9, 10.2, 5.4], { scale: 2.1, rot: -6, color: SAGE }); H.bottle(k, [13.4, 10.2, 5], { kind: 'oil', scale: 1.9 }); H.bottle(k, [16.6, 10.2, 5.4], { kind: 'catsup', scale: 1.9, rot: 10 });
    H.basket(k, [-14.4, 18.8, 5.2], { fill: 'empty', r: 2.8, scale: 1.3 }); for (let i = 0; i < 4; i++) H.fruit(k, [-15.6 + i * 1.1, 20.4 + (i % 2) * 0.7, 4.8 + (i % 2)], { kind: i % 2 ? 'pear' : 'apple', scale: 2, rot: i * 80 }); H.pot(k, [-3, 18.8, 5.2], { style: 'lid', color: TOMATO, scale: 2.1, rot: 20 }); H.teapot(k, [6.4, 18.8, 5], { style: 'cat', color: TEAL, scale: 2, rot: -30 });
    for (let i = 0; i < 4; i++) H.bowl(k, [14.6, 18.8 + i * 1.05, 5], { color: [BLUE, TOMATO, BUTTER, TEAL][i], fill: 'empty', scale: 2 }); H.cardboardBox(k, [-13, 26.4, 5], { w: 9, h: 6, d: 7, rot: 6 }); H.plant(k, [15, 26.4, 5], { kind: 'trailing', drop: 6, scale: 1.7 });
  });
  k.sign({ at: [-13, 29.6, 8.6], rot: 6, size: [7.6, 3.4], text: 'XMAS LIGHTS\n(see table)', fg: INK, font: 'hand' }); for (const [x, s, c] of [[-10.6, 'CAT FOOD', TOMATO], [10, 'PEOPLE FOOD (also cat)', INK]] as const) { k.deco(() => k.box(13, 1.7, 0.2, matte(CREAM, [x, 8.95, 10.3], { round: 0.09 }))); k.sign({ at: [x, 9.8, 10.42], size: [12, 1.4], text: s, fg: c, font: 'hand' }); }
  fan(k, [0.6, 26.4, 5], -10, 7, 'loaf');
  // The free wall before the shelf invites a wall run. The spare leaf of the table bends it round the shelf, back to the road.
  k.group({ at: [-31.1, 0, 4.5], rot: -25.5 }, () => {
    bulk(k, 23.7, 16, 9.4, [0, 0, -4.3]); /* and nothing to fall into behind it */ k.deco(() => { k.box(23.7, 16, 0.8, { mat: 'wood' }); k.extrude([[-11.85, -0.3], [11.85, -0.3], [7.5, 9]], 0.5, { mat: 'wood', at: [0, 15.76, 0], rot: [-90, 0, 0] }); H.plant(k, [6.2, 16, -3.4], { kind: 'trailing', drop: 5, scale: 1.5 }); for (const x of [-11.4, 11.4]) k.box(0.5, 16, 0.2, matte(WALNUT, [x, 0, 0.45])); k.box(9.4, 3.6, 0.12, matte(CREAM, [0, 9.4, 0.46], { rot: [0, 0, -2], round: 0.05 })); });
    k.sign({ at: [0, 11.2, 0.56], rot: [0, 0, -2], size: [8.6, 3], text: 'REST OF THE TABLE\n(if guests come)', fg: INK, font: 'hand' }); for (const [x, y] of [[-7, 5.8], [0.4, 4.8], [7.8, 5.8]]) k.sign({ at: [x, y, 0.44], rot: [0, 0, -90], size: [3, 3], icon: 'paw', fg: CREAM });
  });
  k.sign({ at: [-46.8, 6.6, 0.34], rot: [0, 0, -90], size: [3, 3], icon: 'paw', fg: CREAM });
}

/** The laundry corner, 40 wide. The drum never stops. */
export function laundry(k: TrackKit): void {
  bulk(k, 13.6, 13.2, 12, [0, 0, 5.5]); bulk(k, 11, 7, 12.5, [14, 0, 5.75]);
  k.deco(() => {
    k.box(13.6, 12.6, 11, shiny(WHITE, [0, 0.6, 6], { round: 0.9 })); k.box(13, 0.8, 10, matte(INK, [0, 0, 6])); k.box(12.8, 2.3, 0.3, shiny('#cfe3ee', [0, 10.4, 11.5], { round: 0.14 })); for (const [x, r] of [[2.4, 0.7], [4.8, 0.7]]) { k.cyl(r, 0.7, steel(STEEL, [x, 11.5, 11.7], { rot: [90, 0, 0], sides: 14 })); k.box(0.2, 1, 0.2, matte(TOMATO, [x, 11.05, 12.35], { rot: [0, 0, x * 20] })); }
    k.cyl(4.5, 0.5, matte('#2e2850', [0, 5.7, 11.42], { rot: [90, 0, 0], sides: 30 })); k.torus(4.35, 0.62, steel(STEEL, [0, 5.7, 11.7], { rot: [90, 0, 0], seg: 30, sides: 8 })); k.cyl(3.9, 0.12, { mat: 'p-home-glass', surf: 'slick', at: [0, 5.7, 12.5], rot: [90, 0, 0], sides: 26 });
    for (let i = 0; i < 4; i++) k.box(8 - i * 0.4, 1.1, 6, matte([CORAL, CREAM, TEAL, BUTTER][i], [-1.4, 13.2 + i * 1.1, 6], { round: 0.5, rot: i * 4 - 6 })); H.basket(k, [14.4, 0, 8], { fill: 'laundry', r: 4, scale: 1.45, rot: 20 }); H.basket(k, [-14.6, 0, 8.6], { fill: 'yarn', r: 3, scale: 1.5, rot: -20 });
    k.box(5, 6.6, 2.6, matte(TEAL, [5, 13.2, 7], { rot: -14 })); H.bucket(k, [-10.4, 0, 14.4], { fill: 'foam', color: TOMATO, scale: 1.7 }); H.broom(k, [22.6, 0, 3], { scale: 1.6, lean: 7 }); for (const [x, z, c] of [[8.4, 15.4, TOMATO], [3, 17.4, BLUE], [-4.6, 15.8, BUTTER]] as [number, number, Hex][]) { k.add(H.pipe([[x, 0.4, z], [x + 1.6, 0.45, z + 0.4], [x + 2.2, 0.4, z + 2]], 0.5, { sides: 9 }), matte(c)); k.torus(0.5, 0.16, matte(CREAM, [x - 0.1, 0.42, z], { rot: [0, 0, 84], seg: 8, sides: 4 })); } // socks. Never two of a kind
  });
  k.sign({ at: [-3.2, 11.6, 11.7], size: [5.4, 1.8], text: 'SPOTLESS', fg: BLUE, font: 'display' }); note(k, [4.7, 8.1, 12.5], 4.4, 3.7, -5, BUTTER, TOMATO, 'do not wash\nthe cat\n(again)', INK, { size: [3.8, 2.6] }); k.sign({ at: [4.68, 17.4, 8.36], rot: -14, size: [4.6, 3], text: 'PAWSIL', fg: CREAM, font: 'display' }); k.sign({ at: [4.68, 14.8, 8.36], rot: -14, size: [4.4, 1.6], text: 'removes spots\n(sorry, leopards)', fg: BUTTER, font: 'hand' });
  const put = here(k); k.mover('drum', { solid: false, motion: (t, pos, q) => { const a = -t * 2.6 + 0.5 * Math.sin(t * 0.7); pos.set(0, 5.7, 11.7); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); put(pos, q); }, build: () => { ([[TOMATO, 1.7, -1.9, 2.1, 1.2, 20], [CREAM, -1.5, -2.2, 1.9, 1.3, -30], [TEAL, -2.6, 0.2, 1.3, 1.7, 10], [BUTTER, 0.2, -1.1, 1.7, 1, 65], ['#ff9cab', 2.7, 0.3, 0.9, 1.4, -12], [BLUE, -1.2, 1.9, 1.1, 0.7, 40]] as [Hex, number, number, number, number, number][]).forEach(([c, x, y, w, h, r], i) => k.ball(1, matte(c, [x, y, i * 0.05], { seg: 11, scale: [w, h, 0.35], rot: [0, 0, r] }))); k.add(H.stroke([[-0.6, 3], [0.5, 2.6], [0.7, 1.7]], 0.8), matte(TOMATO, [1, 0.2, 0.5])); for (const [x, y, r] of [[-3, 1.9, 0.4], [2.2, 2, 0.3], [0.2, 0.7, 0.35], [-0.4, -3.2, 0.3], [3.3, -0.9, 0.25]]) k.ball(r, shiny('#dff2ff', [x, y, 0.45], { seg: 8 })); } });
}

/** A wall of family, over a warm radiator with somebody on it. 90 wide. */
export function portraits(k: TrackKit): void {
  k.deco(() => {
    H.radiator(k, [0, 1.4, 1.6], { w: 15, h: 6.4, cat: true, color: CREAM, scale: 1.75 }); for (const [x, y, art, s, r] of [[-30, 32, 'lady', 2.7, 2], [-13.5, 34.5, 'moon', 2.1, -2], [4, 32, 'gentleman', 3.1, 0], [25, 35, 'long', 2.2, -2], [24, 24.6, 'behind', 1.7, 2], [36.5, 25.4, 'mouse', 1.5, -3]] as [number, number, 'lady', number, number][]) H.pictureFrame(k, [x, y, 0.5], { art, scale: s, rot: [0, 0, r] });
    k.box(16, 0.8, 4.4, { mat: 'wood', at: [-24, 19.4, 2.4] }); for (const x of [-30, -18]) k.box(0.6, 2.4, 3.4, matte(CREAM, [x, 17, 2])); for (const [x, c, s] of [[-29, BRASS, 1], [-24, STEEL, 0.8], [-19.4, BRASS, 0.9]] as [number, Hex, number][]) k.group({ at: [x, 20.2, 2.6], scale: s * 1.2 }, () => { k.lathe([[0, 0], [1.3, 0], [1.3, 0.7], [0.4, 1], [0.3, 1.8], [1.2, 2.6], [1.5, 4.4], [1.3, 4.4], [0, 3]], steel(c, undefined, { sides: 14 })); for (const q of [-1, 1]) k.torus(0.7, 0.16, steel(c, [q * 1.6, 3.6, 0], { rot: [90, 0, 0], seg: 10, sides: 5 })); });
    H.plant(k, [40, 0, 8], { kind: 'monstera', scale: 2.4, pot: TOMATO });
  });
  ([['SLEEPING', -29], ['EATING', -24], ['SLEEPING', -19.4]] as const).forEach(([s, x]) => { k.deco(() => k.box(4.2, 1.2, 0.2, matte(CREAM, [x, 19.1, 4.6], { round: 0.08 }))); k.sign({ at: [x, 19.7, 4.72], size: [3.9, 0.9], text: s, fg: INK, font: 'serif' }); });
}

/** A fish on a plank, 26 wide; every few seconds it remembers. `at` is its middle. */
export function trophy(k: TrackKit): void {
  k.deco(() => {
    k.extrude(H.oval(13, 6.9, 32), 1, matte(WALNUT, [0, 0, 0.5])); k.extrude(H.oval(11.9, 5.9, 32), 0.6, matte(OAK, [0, 0, 1])); k.box(15, 3.2, 0.4, steel(BRASS, [0, -10.8, 0.3], { round: 0.15 }));
    k.ball(1, shiny(BLUE, [0.8, 0.5, 1.9], { scale: [7.2, 3.4, 2], seg: 24 })); k.ball(1, shiny(CREAM, [1.4, -0.7, 2.05], { scale: [6.1, 2.35, 1.98], seg: 20 })); k.extrude([[-3.4, 2.6], [-1.6, 5.3], [0.6, 5.5], [2.6, 4.6], [3.6, 3]], 0.5, shiny(TEAL, [0, 0, 1.9])); k.extrude([[0, 0.7], [-3, 1.9], [-3.6, 0.2], [-2.2, -1.3], [0, -0.7]], 0.35, shiny(TEAL, [2, -0.5, 4.1], { rot: [0, -24, -14] }));
    k.add(H.stroke([[4, 2.3], [3.35, 1.4], [3.2, 0.5]], 0.28), matte(DEEP, [0, 0.3, 3.86])); k.ball(1.15, shiny(WHITE, [5.6, 1.7, 2.9], { seg: 16 })); k.ball(0.52, matte(INK, [6, 1.8, 3.72], { seg: 10 })); k.ball(1, shiny(CORAL, [7.9, -0.2, 2], { scale: [0.62, 1.25, 1.1], seg: 14 })); k.ball(1, matte(INK, [8.25, -0.2, 2], { scale: [0.36, 0.8, 0.7], seg: 12 }));
    for (const [x, y, s] of [[1.6, 2, 0.8], [-0.4, 1.7, 0.75], [0.6, 0.7, 0.8], [-1.6, 0.6, 0.7], [-2.5, 1.7, 0.6]] as V3[]) k.add(H.stroke([[-s, s * 0.6], [-s * 0.5, -s * 0.25], [s * 0.5, -s * 0.25], [s, s * 0.6]], 0.17), matte(DEEP, [x, y + 0.2, 1.94 + 2 * Math.sqrt(Math.max(0, 1 - ((x - 0.8) / 7.2) ** 2 - ((y - 0.3) / 3.4) ** 2)) + 0.05]));
  });
  k.sign({ at: [0, -9.2, 0.55], size: [14, 2.7], text: 'THE ONE THAT DID NOT\nGET AWAY', fg: INK, font: 'serif' });
  const put = here(k); k.mover('bass', { solid: false, motion: (t, pos, q) => { const u = ((t % 6.5) + 6.5) % 6.5, a = u < 1.3 ? Math.sin(t * 26) * 0.5 * Math.sin((u / 1.3) * Math.PI) : 0; pos.set(-5.6, 0.5, 2.2); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); put(pos, q); }, build: () => k.extrude([[0.6, 1.1], [-2.4, 3.8], [-4.4, 4.2], [-3.3, 0], [-4.4, -4.2], [-2.4, -3.8], [0.6, -1.1]], 0.7, shiny(TEAL)) });
}

/** Cork, paper, opinions. 22 x 14. */
export function noticeboard(k: TrackKit): void {
  k.deco(() => { k.box(22, 14, 0.7, matte('#d9a566', [0, 0, 0.3])); for (const s of [-1, 1]) { k.box(0.9, 15.6, 1.1, { mat: 'woodFlat', at: [s * 11.2, -0.8, 0.5] }); k.box(23.2, 0.9, 1.1, { mat: 'woodFlat', at: [0, s > 0 ? 13.9 : -0.8, 0.5] }); }
    k.box(8.6, 11, 0.12, matte(WHITE, [-5.4, 1.4, 0.74], { rot: [0, 0, 2] })); k.box(8, 5.2, 0.12, matte(BUTTER, [5.2, 7.4, 0.74], { rot: [0, 0, -3] })); k.box(5.2, 5.4, 0.12, matte('#bfe0ea', [3.4, 1, 0.74], { rot: [0, 0, 4] })); k.box(3.4, 4.2, 0.12, matte('#ffc6d0', [8.4, 1.4, 0.74], { rot: [0, 0, -5] })); catFace(k, [8.3, 3.8, 0.9], 1.1, '#9a9ac0'); for (const [x, y, c] of [[-5.4, 12, TOMATO], [5.2, 12.2, TEAL], [3.2, 6, BLUE], [8.5, 5.4, BUTTER]] as [number, number, Hex][]) k.ball(0.42, shiny(c, [x, y, 1], { seg: 8 })); });
  k.sign({ at: [-5.4, 6.6, 0.88], rot: [0, 0, 2], size: [7.8, 10], text: 'CHORES\nMon: feed cat\nTue: feed cat\nWed: feed cat\nThu: feed cat\nagain, he says', fg: INK, font: 'hand' }); k.sign({ at: [5.2, 9.9, 0.88], rot: [0, 0, -3], size: [7.4, 4.4], text: 'LOST:\n1 sausage', fg: TOMATO, font: 'display' }); k.sign({ at: [3.3, 3.6, 0.88], rot: [0, 0, 4], size: [4.6, 4.6], text: 'vet, 9:00\ndo NOT\ntell him', fg: BLUE, font: 'hand' });
}

/** Somebody small lives here, and has post. */
export function mousehole(k: TrackKit): void {
  k.deco(() => {
    const arc: P2[] = [[-1.7, 0], ...Array.from({ length: 11 }, (_, i): P2 => [-Math.cos((i / 10) * Math.PI) * 1.7, 1.7 + Math.sin((i / 10) * Math.PI) * 1.7]), [1.7, 0]]; k.add(H.flat(arc.map(([x, y]): P2 => [x * 1.24, y * 1.12])), matte(CREAM, [0, 0, 0.05])); k.add(H.flat(arc), matte('#ffcf6a', [0, 0, 0.1])); k.add(H.flat(arc.map(([x, y]): P2 => [x * 0.42 + 0.7, y * 0.62])), matte('#b9683a', [0, 0, 0.13])); k.box(3.4, 0.14, 2, { mat: 'p-home-stripes', at: [0, 0, 1.5] }); k.cyl(0.12, 2.6, { mat: 'woodFlat', at: [3.4, 0, 0.8], sides: 6 }); k.box(1.5, 1, 1.1, matte(TOMATO, [3.4, 2.5, 0.8], { round: 0.2 })); k.box(0.9, 0.12, 0.1, matte(INK, [3.4, 3.1, 1.36]));
    H.cheese(k, [-3.6, 0, 1.4], { scale: 0.7, rot: 30 });
  });
  k.sign({ at: [0, 4.75, 0.12], rot: [0, 0, -2], size: [5.5, 1.3], text: 'by appointment only', fg: INK, bg: CREAM, border: INK, shape: 'round', font: 'serif' });
}

/** Presents. The big one has a name on it. */
export function presents(k: TrackKit): void {
  k.deco(() => { H.gift(k, [0, 0, 0], { w: 7, h: 6, d: 7, color: TEAL, ribbon: BUTTER, rot: 12 }); H.gift(k, [7.6, 0, -0.6], { w: 4.4, h: 3.6, d: 4.4, color: TOMATO, ribbon: CREAM, rot: -20 }); H.gift(k, [-5.6, 0, 1.6], { w: 4, h: 5.4, d: 3.4, color: BUTTER, ribbon: TOMATO, rot: 26 }); H.gift(k, [0.8, 6, -0.2], { w: 4, h: 2.6, d: 4, color: CREAM, ribbon: DEEP, rot: 38 }); k.box(6.8, 3.9, 0.16, matte(CREAM, [0.6, 0.5, 4.7], { rot: [-9, 4, 3], round: 0.07 })); });
  k.sign({ at: [0.52, 2.45, 4.5], rot: [-9, 4, 3], size: [6.2, 3.4], text: 'for YOU\nfrom: the cat', fg: TOMATO, font: 'hand' });
}

/** A robot that cleans in circles, and its captain. */
export function vacuum(k: TrackKit, r = 7): void {
  const put = here(k); k.mover('vacuum', { solid: false, motion: (t, pos, q) => { const a = t * 0.55, w = r * (0.8 + 0.2 * Math.sin(t * 0.31)); pos.set(Math.cos(a) * w, 0, Math.sin(a) * w); const y = -a + 0.25 * Math.sin(t * 1.7); q.set(0, Math.sin(y / 2), 0, Math.cos(y / 2)); put(pos, q); }, build: () => {
    k.cyl(3.4, 1.1, shiny(WHITE, [0, 0.3, 0], { sides: 26 })); k.cyl(3.5, 0.5, matte(INK, [0, 0.2, 0], { sides: 26 })); k.cyl(1, 0.12, shiny(TEAL, [0, 1.4, -2], { sides: 16 })); k.lathe([[3.5, 0.5], [3.62, 0.7], [3.5, 0.95]], matte(TOMATO, undefined, { sides: 26 })); k.group({ at: [0, 1.4, 0.2], scale: 0.9 }, () => H.figurine(k, [0, 0, 0], { solid: false })); k.sign({ at: [0, 0.86, 3.55], size: [3, 0.7], text: 'CAPTAIN', fg: WHITE, font: 'display' });
  } });
}

/** Under the wall shelves of the world: sacks, a crate, a broom. 26 wide. */
export function sacks(k: TrackKit): void {
  bulk(k, 24, 8, 9.1, [0, 0, 3.95]); k.deco(() => { S.sack(k, [-8, 0, 5], { open: 'kibble', scale: 1.5, rot: 14, seed: 0 }); S.sack(k, [1.6, 0, 4.6], { scale: 1.45, rot: -10, seed: 1 }); S.crate(k, [11, 0, 5.4], { fill: 'yarn', scale: 1.1, rot: 8 }); H.broom(k, [18.6, 0, 2.6], { scale: 1.9, lean: 6, color: TOMATO }); });
  for (let i = 0; i < 12; i++) k.deco(() => k.ball(0.42, matte(i % 2 ? '#c4803e' : '#a9642e', [-9 + ((i * 17) % 11), 0.25, 10 + ((i * 7) % 6) * 0.7], { seg: 5, scale: [1, 0.6, 1] })));
}
