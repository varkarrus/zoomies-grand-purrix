// Leftovers, the way up: twelve units that were a fall in the morning. A roasting tin leans on the dirty plates, the plates end over a heap of foam, and the sink has boiled over:
// tin, plates, bounce, bounce, bath. Beside it, for people who like to know where their feet are, three drawers have been left open.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CORAL, CREAM, INK, SAGE, SILL, STEEL, TEAL, TOMATO, TOP, WHITE, matte, shiny, steel } from './kitchen_room.ts';
import { bulk, fan } from './kitchen_things.ts';

/** A sign that lies on the road and is read by whoever runs in the direction of `yaw`; chevrons and arrows to the right are drawn on their side. */
export const lying = (yaw: number, sideways = false): V3 => [-90, 180 + yaw, sideways ? 90 : 0];

/** How high the plates are. */
export const STACK = 5;
const PLATES: V3[] = [[-107, 17.4, 8.4], [-113, 24.6, 8.6], [-117.6, 33, 9]]; // x, z, radius

/** Eleven people had dinner, and one of them washes up: a tin for a ramp, and three stacks of plates, five high. */
export function dirtyPlates(k: TrackKit): void {
  const L = 18, turn = -67.4, a = (Math.atan2(STACK, L) * 180) / Math.PI, len = Math.hypot(L, STACK);
  k.group({ at: [-90.75, 0, 9.2], rot: turn }, () => {
    k.box(14, STACK, 6, { mat: 'ramp', at: [0, 0, L / 2 + 3], only: 'collision' }); k.deco(() => k.box(14.6, 0.5, 6, steel('#8d93ad', [0, STACK - 0.55, L / 2 + 2.8], { round: 0.2 }))); // level before the first plate, whose round edge would else be a kerb
    k.wedge(14, STACK, L, { mat: 'ramp', only: 'collision' });
    k.group({ at: [0, STACK / 2, 0], rot: [-a, 0, 0] }, () => {
      k.deco(() => { k.box(14.6, 0.5, len + 0.4, steel('#8d93ad', [0, -0.5, 0], { round: 0.2 })); for (const s of [-1, 1]) k.box(0.7, 1.1, len + 0.6, steel(STEEL, [s * 7.4, -0.55, 0], { round: 0.25 })); for (const [x, z, r] of [[-4.6, 5, 1.3], [5, -3, 0.9], [4.2, 6, 0.6], [-5.2, -5.6, 0.7]]) k.cyl(r, 0.03, matte('#7a4a3a', [x, 0.01, z], { sides: 14, scale: [1, 1, 1.3] })); });
      k.cyl(0.9, 18, { mat: 'woodFlat', at: [-7.4, 0.9, -8.2], rot: [90, 0, 0], sides: 10, solid: false }); k.blocker(0.5, 1.8, 17.8, { at: [-7.4, 0, 0.8], surf: 'slick' }); // the rolling pin lies along the outer edge: nobody drifts over it and ends up behind the plates. What one feels is a board: into the round pin one could creep
      for (const z of [-5, 1, 7]) k.sign({ at: [0, 0.07, z], rot: lying(0, true), size: [6.4, 6.4], icon: 'chevrons', fg: BUTTER });
    });
    k.deco(() => { k.box(9, 2.6, 5, matte(TEAL, [0.4, 0, 5.4], { rot: 5 })); for (const s of [-1, 1]) k.box(0.7, 2, 3, steel(STEEL, [s * 7.6, STACK - 1.2, L / 2 - 1.2], { round: 0.3 })); }); // its handles
  });
  const glaze: Hex[] = [WHITE, CREAM, '#e7eefc', WHITE, '#ffe9dc'], rim: Hex[] = [BLUE, TOMATO, TEAL, BUTTER, CORAL];
  PLATES.forEach(([x, z, r], i) => {
    k.cyl(r, STACK, { mat: 'trim', at: [x, 0, z], sides: 22, only: 'collision' });
    const low = i % 2 ? -0.08 : 0; // the stacks overlap: two plates at the same height would flicker
    k.deco(() => { for (let j = 0; j < 8; j++) { const y = j * 0.625 + low, d = ((j * 5 + i * 3) % 7) * 0.07 - 0.2, n = (j + i * 2) % 5; k.cyl(r * 0.8, 0.625, shiny(glaze[n], [x + d, y, z - d], { r2: r + 0.05, sides: 22, id: 0.2 + (j % 2) * 0.12 })); k.torus(r - 0.05, 0.13, matte(rim[n], [x + d, y + 0.56, z - d], { seg: 22, sides: 3 })); } k.cyl(r * 0.72, 0.03, matte('#f1e6d4', [x, STACK + low, z], { sides: 22 })); });
  });
  // gravy, one pea that got away, and the way to go
  k.deco(() => { for (const [x, z, r, c] of [[-103.4, 21.6, 1.5, '#b9713e'], [-117.4, 21, 1.1, '#d9553f'], [-112, 34, 1.4, '#b9713e'], [-122.6, 28.4, 0.9, '#7fae4a']] as [number, number, number, Hex][]) k.cyl(r, 0.05, matte(c, [x, STACK + 0.01, z], { sides: 14, scale: [1.3, 1, 0.8] })); k.ball(0.55, shiny('#8fce4a', [-122.4, STACK + 0.5, 34.6], { seg: 10 })); H.cutlery(k, [-101.4, STACK + 0.1, 16.8], { kind: 'fork', scale: 2.4, rot: 14 }); H.cutlery(k, [-123.4, STACK + 0.1, 31], { kind: 'knife', scale: 2.4, rot: 190 }); });
  for (const [x, z, r] of [[-108.4, 18.4, -48], [-114, 26.4, -30], [-117.8, 35, -12]]) k.sign({ at: [x, STACK + 0.07, z], rot: lying(r, true), size: [5.6, 5.6], icon: 'chevrons', fg: TOMATO });
  k.sign({ at: [-94.2, 2.4, 17.4], rot: 112.6 - 180, size: [9, 2.6], text: 'SOAKING\n(since Sunday)', fg: INK, bg: CREAM, border: INK, shape: 'round', font: 'hand' });
}

/** The heap on the floor (first bounce), the bank against the cupboards (second bounce), and all the bubbles that belong to it. */
export function foamOver(k: TrackKit): void {
  const X = -121; k.ball(1, { mat: 'suds', at: [X, -0.6, 51], scale: [9.4, 3, 8.6], seg: 26, part: 0.5, surf: { type: 'bounce', power: 22.5 } });
  k.box(21, 5, 24, { mat: 'suds', at: [X, 0, 75], id: 0.42 }); k.wedge(21, 5, 4, { mat: 'suds', at: [X, 0, 61], id: 0.42 }); k.wedge(8.2, 8.9, 21, { mat: 'foam', at: [X + 14.6, 0, 73.6], id: 0.42 }); k.wedge(24, 5, 6, { mat: 'foam', at: [X - 13.5, 0, 75], rot: 90, id: 0.42 }); k.wedge(7.6, 5, 4, { mat: 'foam', at: [X - 14.2, 0, 61], id: 0.42 }); // at both sides, for whoever lands beside it
  k.sweep([{ p: [X + 10.5, 5, 74.8] }, { p: [X + 10.5, 5, 84] }], (f) => { const u = Math.max(0.04, f.s / 9.2); return [[0, 3.9 * u], [6 * u, 0]]; }, { mat: 'foam', smooth: false }); // a drift in the corner between the two: whoever comes slantwise runs up it instead of into it
  k.box(37, 8.9, 3, { mat: 'trim', at: [-120.9, 0, 85.5], only: 'collision', surf: 'road' }); // foam under the edge of the worktop, where a cat could get wedged
  k.wedge(20, 1.62, 2.8, { mat: 'foam', at: [X + 0.5, TOP, 85.2] }); // from the edge of the worktop into the bath: one ledge to climb, not two
  k.deco(() => {
    const puff = (x: number, y: number, z: number, r: number): void => { k.ball(r, { mat: 'suds', at: [x, y, z], seg: r > 1.6 ? 11 : 8, id: 0.42 }); };
    // round the heap and the bank: never on top, that is where one bounces
    for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.1; puff(X + Math.cos(a) * 9.6, 0.3, 51 + Math.sin(a) * 8.8, 0.9 + ((i * 5) % 4) * 0.35); }
    for (let i = 0; i < 9; i++) puff(X - 10.8 + i * 2.7, 0.4, 58.8 - (i % 2) * 0.5, 1 + (i % 3) * 0.4); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) puff(X + s * (10.6 + (s > 0 ? 3 : 0)), 0.6 + (i % 2) * (s > 0 ? 0.4 : 2.4), 62 + i * 2.8, 1.3 + ((i * 7) % 4) * 0.4);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) puff(X + s * 10.6, 5, 64 + i * 3.4, 0.8 + ((i * 3) % 4) * 0.3);
    // over the edge of the sink, in the middle low enough to fly over
    for (let i = 0; i < 22; i++) { const x = X - 9.6 + i * 1.02, out = Math.abs(x - X - 1) / 10; if (Math.abs(x + 117.6) < 7.4) puff(x, 5.2 + (i % 3) * 1.2, 85 + (i % 2) * 0.5, 1.1 + ((i * 5) % 3) * 0.3); else puff(x, 7 + (i % 3) * 1.1 + out, 84.6 + (i % 2) * 0.7, 1.5 + ((i * 5) % 3) * 0.4); }
  });
  for (let i = 0; i < 6; i++) k.mover(`suds${i}`, { solid: false, castShadow: false, motion: (t, pos, q) => { const u = (((t * 0.13 + i * 0.171) % 1) + 1) % 1; pos.set(X - 8 + i * 3.4 + Math.sin(t * 0.8 + i * 2) * 1.4, 2 + u * 20, 54 + ((i * 11) % 25) + Math.cos(t * 0.6 + i) * 1.5); q.set(0, 0, 0, 1); }, build: () => k.ball(0.6 + (i % 3) * 0.3, { mat: 'bubble', seg: 16 }) });
  k.group({ at: [X - 14.6, 0, 57], rot: 158 }, () => { k.deco(() => { k.box(7.6, 5.4, 0.4, matte(BUTTER, [0, 0, 0], { rot: [-12, 0, 0], round: 0.15 })); }); k.sign({ at: [0, 2.9, 0.42 - 0.56], rot: [-12, 0, 0], size: [6.8, 4], text: 'ONE DROP\nIS ENOUGH', fg: INK, font: 'display' }); }); // from the back of the bottle
  k.deco(() => k.group({ at: [X - 13.4, 1.5, 65], rot: [0, 20, 82] }, () => { k.cyl(1.7, 8, shiny('#8fd66a', undefined, { r2: 1.5, sides: 14 })); k.cyl(0.7, 2.2, matte(WHITE, [0, 8, 0], { sides: 9 })); }));
}

/** Beans on a trellis along the outer side of the flower box, where everybody comes flying out of the bath: whoever is too fast runs along it instead of into the garden. */
export function trellis(k: TrackKit): void {
  const x0 = -131.6, x1 = -82, z = 115.9, h = 7, at = (x: number): V3 => [x, SILL, z]; k.box(x1 - x0, h, 0.5, { mat: 'trim', at: at((x0 + x1) / 2), only: 'collision' }); k.box(0.5, h, 13, { mat: 'trim', at: [x0, SILL, 109.4], only: 'collision' });
  k.blocker(x1 - x0, 14, 0.5, { at: at((x0 + x1) / 2).map((v, i) => (i === 1 ? v + h : v)) as V3 }); // its beans go on up, for those who climb
  k.deco(() => {
    const lath = matte(CREAM); for (let i = 0; i <= 12; i++) k.box(0.35, h, 0.3, { ...lath, at: at(x0 + 0.2 + (i * (x1 - x0 - 0.4)) / 12) }); for (const y of [1.6, 4.2, h - 0.35]) { k.box(x1 - x0, 0.35, 0.3, { ...lath, at: [(x0 + x1) / 2, SILL + y, z - 0.15] }); k.box(0.3, 0.35, 13, { ...lath, at: [x0, SILL + y, 109.4] }); } for (let i = 1; i < 4; i++) k.box(0.3, h, 0.35, { ...lath, at: [x0, SILL, 103 + i * 3.2] });
    for (let i = 0; i < 46; i++) { const x = x0 + 1 + ((i * 29) % 48), y = SILL + 0.6 + ((i * 17) % 13) * 0.5; k.add(H.leafShape(1.7, 1.2), { mat: 'p-home-leaf', tint: (['#5f9a4a', '#7fb457', '#4c8450'] as const)[i % 3], at: [x, y, z - 0.4], rot: [18, 180 + ((i * 41) % 50) - 25, ((i * 73) % 360)] }); if (i % 4 === 0) k.ball(0.42, matte(i % 8 ? '#ff8f9c' : '#ffe08a', [x + 0.8, y + 0.4, z - 0.55], { seg: 7 })); }
  });
}
/** A bath mat from the tub up to the sill. Without it whoever is slow bumps his nose and slides along the wall. And a slice of bread up to the board, for whoever stayed indoors. */
export function overTheSill(k: TrackKit): void {
  k.wedge(34, 1.6, 4.6, { mat: 'towel', at: [-111.6, SILL - 1.55, 97.7] }); k.wedge(13.6, SILL - TOP, 7, { mat: 'block', tint: 1.25, at: [-52.4, TOP, 93.2], rot: 90 });
}
/** The end of the rack's wall, turned outward a little: whoever is still hanging there slides back onto the lane instead of climbing up and down for ever. */
export function tailBoard(k: TrackKit): void {
  k.group({ at: [-66.8, 0, -3.1], rot: 7 }, () => { k.box(9.6, 11, 0.7, { mat: 'woodFlat', surf: 'slick', round: 0.2 }); k.sign({ at: [0, 6, 0.4], size: [6.4, 5], text: 'thank\nyou', fg: WHITE, font: 'hand' }); });
}

/** Three drawers under the worktop, pulled out like stairs. `x` = their middle, 11 wide, 2.7 a step. */
export const DRAWERS = -97;
export function openDrawers(k: TrackKit): void {
  const W = 11, z0 = 86; ([[0.4, 16, SAGE], [3, 10.5, CREAM], [5.6, 5, SAGE]] as const).forEach(([y, d, c], i) => {
    const z = z0 - d / 2; bulk(k, W, 2.4, d, [DRAWERS, y, z]); if (i < 2) k.wedge(W - 1.2, 0.8, 2.2, { mat: 'towel', at: [DRAWERS, y + 2.4, z0 - d + 4.05] }); // the towel is pushed up at the back: half a step, so that nobody runs his nose into the next drawer
    k.deco(() => {
      k.box(W - 0.4, 2, d, matte(WHITE, [DRAWERS, y, z])); k.box(W - 1.2, 0.5, d - 0.6, { mat: 'towel', at: [DRAWERS, y + 1.92, z + 0.2], uvRot: 90 }); k.box(W, 2.5, 0.6, matte(c, [DRAWERS, y, z0 - d], { round: 0.15 })); k.box(W - 2, 1.2, 0.2, matte(i % 2 ? SAGE : CREAM, [DRAWERS, y + 0.6, z0 - d - 0.32])); k.box(2.6, 0.5, 0.7, steel(BRASS, [DRAWERS, y + 1.1, z0 - d - 0.6]));
    });
  });
  k.sign({ at: [DRAWERS, 2.42, z0 - 16.33], rot: 180, size: [8, 0.8], text: 'SOCKS (kitchen)', fg: INK, font: 'hand' }); fan(k, [DRAWERS + 4.2, 5.4, 78.4], 215, 5, 'sleep');
}
