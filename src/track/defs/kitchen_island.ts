// Breakfast Dash, the island between lanes A and B: cupboards, a butcher's block to race on, and a plate rack so tall that cats run along it.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CLOTH, CORAL, CREAM, DEEP, STEEL, TEAL, TOMATO, TOP, WHITE, matte, runnerRug, steel, thin } from './kitchen_room.ts';
import { bulk, fan, front } from './kitchen_things.ts';

/** A copper pan on its hook, 3.9 long at scale 1, bottom toward +z. `at` = the hook. */
export function copper(k: TrackKit, at: V3, scale: number, turn = 0): void {
  k.prop('k-copper', () => {
    k.box(0.24, 2.6, 0.12, steel('#e08a52', [0, -2.8, 0])); k.torus(0.16, 0.05, steel('#b8683a', [0, -0.1, 0], { rot: [90, 0, 0], seg: 8, sides: 4 }));
    k.lathe([[0, 0], [1.1, 0.12], [1.3, 0.9], [1.14, 0.9], [0.95, 0.25], [0, 0.18]], steel('#e8925a', [0, -3.9, 0.1], { rot: [90, 0, 0], sides: 16 })); k.add(H.flat(H.oval(0.8, 0.8, 14)), steel('#f4ab74', [0, -3.9, 1.015], { rot: [0, 180, 0], id: 0.2 }));
  });
  k.place('k-copper', { at, scale, rot: [0, 0, turn] });
}
/** Ladle, skimmer and whisk: `kind` 0, 1, 2. They hang from `at`, 4 long. */
export function tool(k: TrackKit, at: V3, scale: number, kind: number, turn = 0): void {
  k.prop(`k-tool${kind}`, () => {
    k.cyl(0.09, kind === 2 ? 1.7 : 2.9, steel(STEEL, [0, kind === 2 ? -1.8 : -3, 0], { sides: 6 })); if (kind === 0) k.ball(0.62, steel(STEEL, [0, -3.2, 0.3], { seg: 12, squash: 0.8 })); if (kind === 1) k.cyl(0.78, 0.1, steel(STEEL, [0, -3.6, 0], { rot: [90, 0, 0], sides: 14 }));
    if (kind === 2) { k.cyl(0.17, 1.3, matte(TOMATO, [0, -1.5, 0], { sides: 7 })); for (const r of [0, 60, 120]) k.add(H.pipe([[0, -1.7, 0], [0.62, -3, 0], [0.36, -3.9, 0], [0, -4.05, 0], [-0.36, -3.9, 0], [-0.62, -3, 0], [0, -1.7, 0]], 0.045, { sides: 4, step: 0.5 }), steel(STEEL, undefined, { rot: r })); }
  });
  k.place(`k-tool${kind}`, { at, scale, rot: [0, 0, turn] });
}

/** Plates in a row on a shelf, leaning back, faces toward +z (`side` 1) or -z (-1). */
function plates(k: TrackKit, x: number, y: number, z: number, n: number, gap: number, scale: number, side: number, seed: number): void {
  const looks = ['rim', 'fish', 'flower', 'rim', 'plain'] as const, glaze: Hex[] = [BLUE, '#2f5fa8', TOMATO, BLUE, TEAL];
  for (let i = 0; i < n; i++) { const q = (i * 3 + seed) % 5; H.plate(k, [x + (i - (n - 1) / 2) * gap, y + 1.29 * scale, z + side * ((i % 2) * 0.35 - 0.2)], { style: looks[q], color: glaze[(q + seed) % 5], scale, rot: [78, side > 0 ? 0 : 180, 0] }); }
}

/** The rack along the back of the island, x -85 .. 5: sisal for the claws below, open shelves above. Solid up to 30, whatever it looks like. */
function rack(k: TrackKit, back: boolean): void {
  const cx = -40, L = 90, Z = -5.4, D = 2.6, bay = 14.8, X = (i: number): number => cx + (i - 2.5) * bay; k.blocker(L, 30, D, { at: [cx, 0, Z] }); k.box(L, 11.6, D, { mat: 'timber', at: [cx, 0, Z], surf: 'road' });
  k.box(66, 9, 0.5, { mat: 'sisal', at: [-38, 1, -3.9] });
  k.deco(() => {
    for (const y of [0, 10]) k.box(L, 1.1, 0.9, matte(CREAM, [cx, y - 0.1, -3.8])); for (const x of [-71.6, -4.4]) k.box(1, 9, 0.9, matte(CREAM, [x, 1, -3.8])); // frame of the scratching board
    k.box(L, 2.6, 0.3, matte(CREAM, [cx, 9, -6.8])); // back board over the block
    for (let i = 0; i <= 6; i++) { k.box(1.3, 18.6, D + 0.5, matte(CREAM, [cx + (i - 3) * bay, 11.4, Z])); if (i % 6 === 0) k.box(1.7, 30.05, D + 0.9, matte(CREAM, [cx + (i - 3) * bay, -0.05, Z])); /* on another track one sees it from below */ }
    for (const y of [11.2, 17.4, 23.6]) k.box(L, 0.7, D + 1.3, { mat: 'block', at: [cx, y, Z] }); k.box(L + 1.5, 1, D + 2, { mat: 'block', at: [cx, 29.6, Z] }); for (const y of [13.6, 19.8]) for (const z of [-0.9, 0.9]) k.box(L, 0.22, 0.22, steel(BRASS, [cx, y, Z + z])); // rails that keep the plates in
    // first floor: the good plates, half of them for each lane
    for (let i = 0; i < 6; i++) if (i !== 3) plates(k, X(i), 11.9, Z, 4, 3.3, 1.95, i % 2 ? -1 : 1, i); H.bowl(k, [X(3) - 3.4, 11.9, Z], { color: TOMATO, fill: 'empty', scale: 1.9 }); H.bowl(k, [X(3) - 3.4, 13, Z], { color: BUTTER, fill: 'empty', scale: 1.9 }); H.bowl(k, [X(3) - 3.4, 14.1, Z], { color: BLUE, fill: 'empty', scale: 1.9 }); H.teapot(k, [X(3) + 2.4, 11.9, Z], { style: 'cat', color: CORAL, scale: 2, rot: 20 });
    // second floor: cups on hooks, jars, and whatever was on offer
    for (const i of [1, 4]) for (let j = 0; j < 5; j++) H.mug(k, [X(i) + (j - 2) * 2.6, 21.6, Z], { style: (['stripes', 'plain', 'dots', 'heart', 'plain'] as const)[j], color: ([TOMATO, TEAL, BUTTER, BLUE, CORAL] as const)[(j + i) % 5], fill: 'empty', scale: 1.7, rot: [0, 90, 74] });
    plates(k, X(0), 18.1, Z, 4, 3.3, 1.95, -1, 2); plates(k, X(3), 18.1, Z, 4, 3.3, 1.95, 1, 4); (['honey', 'jam', 'cookies', 'pickles'] as const).forEach((q, j) => H.jar(k, [X(2) + (j - 1.5) * 3.3, 18.1, Z], { kind: q, color: q === 'jam' ? '#c2395a' : undefined, scale: 1.8, rot: j * 20 })); H.pot(k, [X(5) - 2.8, 18.1, Z], { style: 'lid', color: TOMATO, scale: 1.55 }); H.kettle(k, [X(5) + 3.2, 18.1, Z], { color: BLUE, scale: 1.7, rot: 150 });
    // third floor and roof
    H.basket(k, [X(0), 24.3, Z], { fill: 'empty', r: 2.3 }); H.pot(k, [X(1) + 2, 24.3, Z], { style: 'lid', color: BUTTER, scale: 1.8 }); H.plant(k, [X(2), 24.3, Z + 0.6], { kind: 'trailing', drop: 8, scale: 1.6 }); H.bookRow(k, [X(3), 24.3, Z], { length: 7.4, height: 3.2, depth: 1.8, seed: 3, scale: 1.4 }); H.basket(k, [X(4), 24.3, Z], { fill: 'laundry', r: 2.2 }); H.vase(k, [X(5) - 2, 24.3, Z], { flowers: 'none', scale: 1.7 }); H.jar(k, [X(5) + 3, 24.3, Z], { kind: 'cat', scale: 1.8 });
    H.basket(k, [-70, 30.6, Z], { fill: 'yarn', r: 2.8 }); H.plant(k, [-52, 30.6, Z], { kind: 'monstera', scale: 1.25 }); H.plant(k, [-24, 30.6, Z + 0.5], { kind: 'trailing', drop: 10, scale: 2 }); H.pot(k, [-9, 30.6, Z], { style: 'lid', color: TEAL, scale: 2 }); H.plant(k, [0, 30.6, Z - 0.4], { kind: 'trailing', drop: 9, scale: 1.7 });
    // over the block: copper, steel and drying herbs on a long rail
    for (const x of [-80, -60, -40, -20, 0]) k.box(0.4, 0.4, 2.4, steel(BRASS, [x, 22.6, -7.7])); k.cyl(0.2, 86, steel(BRASS, [3, 22.8, -8.8], { rot: [0, 0, 90], sides: 6 }));
    for (let i = 0; i < 15; i++) { const x = -79 + i * 5.4, q = i % 5; if (q === 0 || q === 3) copper(k, [x, 22.6, -8.9], [1.7, 1.35, 1.55][i % 3], (i % 3) * 3 - 3); else if (q === 1 || q === 4) tool(k, [x, 22.6, -8.9], 1.5, i % 3, (i % 2) * 5 - 2); else k.group({ at: [x, 22.5, -8.9], rot: [0, 0, (i % 3) * 4 - 4] }, () => { for (let j = 0; j < 7; j++) k.add(H.leafShape(2.4, 0.9), { mat: 'p-home-leaf', tint: ['#7fae5a', '#a7bf6a', '#8f9a5e'][(i + j) % 3], at: [0, -1.2 - (j % 3) * 0.3, 0], rot: [180 + ((j * 37) % 30) - 15, j * 51, 0] }); k.cyl(0.3, 0.8, matte('#c98a5a', [0, -1.5, 0], { sides: 6 })); }); }
  });
  for (let i = 0; i < 6; i++) k.sign({ at: [-64 + i * 9.5, 5.6 + (i % 2) * 1.3, -3.6], rot: [0, 0, back ? 90 : -90], size: [3, 3], icon: 'paw', fg: '#fff1d0' }); k.sign({ at: [back ? 0.4 : -84.2 + 4.6, 5.6, -4.02], size: [6.6, 6.6], text: 'YES,\nHERE', fg: WHITE, font: 'display' }); if (!back) k.sign({ at: [0.2, 5.4, -4.02], size: [6, 5], text: 'thank\nyou', fg: WHITE, font: 'hand' });
}

/** The island between lanes A and B, with a tall plate rack along its back. Its top is 9 high, x -85 .. 5, z -24 .. -7. `back`: signs and rug for traffic toward +x. */
export function island(k: TrackKit, back = false): void {
  const cx = -40, L = 90, bay = 14.5; bulk(k, L - 3, 8, 15, [cx, 0, -15]); k.box(L, 1, 17.5, { mat: 'block', at: [cx, 8, -15.5], world: true, uvRot: 90 }); rack(k, back);
  k.box(0.5, 7.4, 14, { mat: 'sisal', at: [3.8, 0.6, -15] }); // the end that faces the U-turn is for climbing
  k.deco(() => {
    k.box(L - 5, 1, 13.6, { mat: 'kick', at: [cx, 0, -15] }); k.box(L + 0.3, 0.5, 17.8, { mat: 'blockEdge', at: [cx, 7.7, -15.5] });
    for (let i = 0; i < 6; i++) {
      const x = cx + (i - 2.5) * bay, open = i === 1 || i === 4; if (!open) { k.box(bay, 7, 15, matte(TEAL, [x, 1, -15], { grad: 0.12 })); continue; }
      k.box(bay, 7, 9, matte(DEEP, [x, 1, -12])); k.box(bay, 0.8, 6.4, { mat: 'woodFlat', at: [x, 1, -19.2] }); for (const s of [-1, 1]) k.box(0.8, 7, 6.2, matte(TEAL, [x + s * (bay / 2 - 0.4), 1, -19.4])); k.box(bay, 0.8, 0.7, matte(TEAL, [x, 7.2, -22.1]));
      if (i === 1) { H.basket(k, [x + 3.6, 1.8, -19.2], { fill: 'laundry', r: 2.6 }); H.basket(k, [x - 2.8, 1.8, -19.2], { fill: 'empty', r: 2.8 }); } else { H.bookStack(k, [x + 4, 1.8, -19.4], { n: 4, scale: 1.3, rot: 180 }); H.pot(k, [x - 1.4, 1.8, -19.4], { style: 'lid', color: TOMATO, scale: 1.7 }); H.pot(k, [x - 1.4, 4.9, -19.4], { style: 'lid', color: BUTTER, scale: 1.3 }); }
    }
    k.group({ at: [cx, 0, -22.4], rot: 180 }, () => { for (const i of [0, 2, 3, 5]) { const x = -(i - 2.5) * bay; if (i % 5) { for (const y of [1.4, 3.6, 5.8]) front(k, x, y, 0, bay - 1.2, 1.9, TEAL, 0, '#48aeb0'); } else for (const s of [-1, 1]) front(k, x + s * 3.5, 1.4, 0, 6.5, 6.2, TEAL, -s, '#48aeb0'); } });
    // breakfast was made here: everything along the rack, the road stays clear
    H.bottle(k, [-81.5, TOP, -8.8], { kind: 'oil', scale: 2.1 }); H.bottle(k, [-78.6, TOP, -9.4], { kind: 'wine', scale: 2 }); H.utensils(k, [-74.6, TOP, -8.8], { color: BLUE, scale: 1.7 }); H.cuttingBoard(k, [-61, TOP, -9.2], { food: 'bread', scale: 1.8, rot: 8 }); H.bread(k, [-51, TOP, -9.2], { kind: 'round', scale: 1.9 }); H.saltPepper(k, [-44.5, TOP, -8.7], { scale: 2 }); H.fruit(k, [-32, TOP, -8.8], { kind: 'pineapple', scale: 2 }); H.fruit(k, [-28.6, TOP, -9.2], { kind: 'orange', scale: 1.9 }); H.fruit(k, [-26.4, TOP, -8.4], { kind: 'lemon', scale: 1.8 }); H.cheese(k, [-15.6, TOP, -9.2], { scale: 1.8, rot: 160 }); H.vase(k, [2, TOP, -8.8], { flowers: 'daisies', scale: 2.1 });
    // the tea towel at the end shows where everybody jumps off
    if (back) return; const c = Math.cos(0.4), s = Math.sin(0.4), at = (a: number, y: number, out = 0): V3 => [-68.9 + a * c - out * s, y, -24.5 - out * c]; k.cloth(at(-5.4, TOP + 0.05), at(5.4, TOP + 0.05), at(5, 3.6, 0.3), at(-5, 3, 0.3), { ...thin(WHITE), wave: 0.14, folds: 2, seg: 10 }); for (const z of [0.05, -0.05]) k.cloth(at(-5.3, 4.6, 0.26 + z), at(5.3, 5, 0.26 + z), at(5.2, 4.3, 0.29 + z), at(-5.2, 3.9, 0.29 + z), { ...thin(BLUE), wave: 0.14, folds: 2, seg: 10 });
  });
  if (!back) runnerRug(k, CLOTH, 5, [[4.6, TOP, -14], [-10, TOP, -13.9], [-22, TOP, -13.8], [-38, TOP, -14.6], [-54, TOP, -17.8], [-68, TOP, -23.4]], { fringe: false });
  fan(k, [-12, 30.6, -5.4], 0, 0, 'loaf'); fan(k, [-80, 30.6, -5.4], 60, 3, 'sit'); fan(k, [-37.6, 3.4, -19.6], 180, 7, 'sleep');
  // enamel lamps; somebody left them on
  for (const [x, c] of [[-70, TOMATO], [-40, CREAM], [-10, TOMATO]] as const) { H.pendantLamp(k, [x, 48, -15.5], { drop: 9.4, style: 'enamel', color: c, scale: 2.4, light: false }); k.light([x, 20.5, -15.5], '#ffcf7a', { intensity: 0.9, radius: 22 }); }
}
