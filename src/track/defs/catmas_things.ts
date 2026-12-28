// THE NIGHT BEFORE CATMAS, part 5: presents, a paper tunnel, an advent calendar, a stable, a sheep, nutcrackers, stockings and boots.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { board, bow, bulb, cane, dozer, glass, gloss, hem, paint, present, strip } from './catmas_look.ts';
import { BOOK, C, CHUTE, CRASH, gone, LIDS, MANTEL, RAD, ROOM, T } from './catmas_plan.ts';

type Box = [x: number, z: number, w: number, h: number, d: number, wrap: number, rot?: number];
const RIBBONS: Hex[] = [C.gold, C.red, C.cream, C.green, C.gold, C.red];
/** Who puts a present there: the Backside has unwrapped them all. */
export type Put = typeof present;
const heap = (k: TrackKit, L: Box[], y = 0, bow = true, put: Put = present): void => L.forEach(([x, z, w, h, d, m, r]) => put(k, [x, y, z], [w, h, d], { wrap: m, ribbon: RIBBONS[m], rot: r ?? 0, bow })), pile = heap;

/** A box full of baubles: the bottom of every gap that somebody might miss. It gives them back. */
function balls(k: TrackKit, at: V3, w: number, d: number, power: number): void {
  k.group({ at }, () => { k.box(w, 2.4, d, { mat: 'wrap5', surf: { type: 'bounce', power } }); k.deco(() => { const nx = Math.round(w / 2.55), nz = Math.round(d / 2.6); for (let i = 0; i < nx * nz; i++) { const c = i % nx, r = Math.floor(i / nx); k.ball(1.7 + ((i * 7) % 5) * 0.12, glass([C.red, C.gold, C.blue, C.green, C.violet, C.cream][(i * 5 + r) % 6], { at: [(c - (nx - 1) / 2) * 2.55, 1.9 + ((i * 11) % 4) * 0.2, (r - (nz - 1) / 2) * 2.5 + (c % 2) * 0.6], seg: 14 })); } }); });
}

/** The canyon between the towers of presents: through one, over the lids of others, a leap, a slide. */
export function canyon(k: TrackKit, put: Put = present): void {
  const pile = (k: TrackKit, L: Box[], y = 0, bow = true): void => heap(k, L, y, bow, put), present = put;
  // the box to run through lies on its side, open at both ends
  for (const x of [146.4, 167.6]) k.box(1.6, 13, 20, { mat: 'wrap0', at: [x, 0, -4], surf: 'slick' }); k.box(22.8, 1.6, 20, { mat: 'wrap0', at: [157, 13, -4], surf: 'slick' });
  k.deco(() => { for (const z of [-14.3, 6.3]) { for (const x of [146.4, 167.6]) k.box(2, 12.8, 0.6, { mat: 'wrap5', at: [x, 0, z] }); k.box(23.2, 2, 0.6, { mat: 'wrap5', at: [157, 12.8, z] }); } for (const x of [145.4, 168.6]) k.box(0.4, 14.8, 3, gloss(C.gold, { at: [x, 0, -4], id: 0.7 })); k.box(23.6, 0.4, 3, gloss(C.gold, { at: [157, 14.6, -4], id: 0.7 })); });
  k.deco(() => { k.quad([165.7, 0.1, 6], [165.7, 0.1, -14], [165.7, 12.9, -14], [165.7, 12.9, 6], { mat: 'wrap3' }); k.quad([148.3, 0.1, -14], [148.3, 0.1, 6], [148.3, 12.9, 6], [148.3, 12.9, -14], { mat: 'wrap3' }); k.quad([148.3, 12.9, -14], [148.3, 12.9, 6], [165.7, 12.9, 6], [165.7, 12.9, -14], { mat: 'wrap3' }); });
  // lids to run up, the gap, and the big flat one to land on
  board(k, [{ p: [157, 0.05, 7], w: 8 }, ...LIDS, { p: [152.5, 8.4, 36.6], w: 8 }], 1.1); pile(k, [[154, 21, 17, 2.4, 6, 1], [153, 31, 18, 5.2, 9, 4]], 0, false);
  present(k, [155.6, 0, 54], [23, 5.3, 15], { wrap: 2, surf: 'road', bow: false }); board(k, CHUTE, 0.9); hem(k, CHUTE, -1, 'cuff', ([, y, z]) => z > 71 && y > 2.2); pile(k, [[157, 74, 14, 2.2, 8, 0], [150, 84, 12, 1.2, 8, 3, 30]], 0, false);
  // whoever does not leap lands in a box of baubles, and is out again before anybody has finished laughing
  balls(k, [155, 0, 41.1], 23, 10.6, 27);
  present(k, [171.3, 0, 62], [8.4, 5.3, 20.6], { wrap: 1, surf: 'road', bow: false }); pile(k, [[172.8, 78.2, 11, 15.3, 12, 4]]); // no hole beside the slide either
  // west side
  pile(k, [[137, 12, 17, 24, 20, 1], [135, 32, 18, 17, 18, 3], [134, 49, 18, 31, 15, 4], [117, 22, 22, 13, 24, 2], [116, 44, 17, 22, 18, 0], [122, 62, 17, 9, 11, 1], [98, 18, 15, 19, 18, 5], [100, 37, 15, 27, 17, 1], [103, 55, 20, 15, 17, 3], [112, 71, 20, 18, 13, 2]]);
  pile(k, [[137, 11, 12, 13, 13, 0]], 24); pile(k, [[116, 44, 12, 12, 12, 3]], 22); pile(k, [[100, 37, 10, 9, 11, 4]], 27);
  // east side: the jack-in-the-box has thrown its lid open next to the tunnel; its neighbour is the way up
  present(k, [176, 0, 34.5], [19, 11, 35], { wrap: 4, surf: 'road', bow: false, ribbon: C.gold }); pile(k, [[196, -36, 22, 30, 24, 2], [197, -10, 20, 44, 26, 1], [197, 18, 21, 34, 28, 0], [197, 46, 20, 52, 26, 3], [195, 73, 24, 30, 26, 4], [183, 65, 15, 22, 24, 1], [181, 92, 24, 15, 20, 5], [192, 113, 28, 40, 24, 2], [160, 115, 30, 22, 18, 0], [132, 118, 22, 34, 20, 4], [111, 121, 16, 20, 14, 3]]);
  pile(k, [[197, -10, 13, 14, 14, 3]], 44); pile(k, [[195, 73, 15, 16, 15, 0]], 30); pile(k, [[183, 65, 10, 9, 13, 2]], 22);
}
export const JACK: V3 = [175.2, 1, -6];
export function jack(k: TrackKit): void {
  const [x, y, z] = JACK; k.box(13, y, 13, { mat: 'wrap3', at: [x, 0, z] }); k.bouncePad([x, y, z], { r: 5.6, power: 40 }); // springy
  k.deco(() => k.group({ at: [x + 6.8, 0.4, z], rot: [0, 90, -14] }, () => { // it says so on the lid, and for once it is true
    k.box(13, 13, 0.8, { mat: 'wrap3' }); const on = { fg: '#4a2c1c', bg: '#dcae74', rot: 180 }; k.sign({ ...on, at: [0, 6.6, -0.55], size: [10.6, 9.6], text: '', border: '#4a2c1c' }); k.sign({ ...on, at: [0, 4, -0.95], size: [9.6, 3.2], text: 'THIS WAY UP', font: 'display' }); for (const d of [-2.3, 2.3]) k.sign({ ...on, at: [d, 7.9, -0.72], size: [4, 4.6], icon: 'arrowU' });
  })); balls(k, [x + 1.6, 0, 8.8], 15.6, 16, 38);
}
/** Satin ribbon from the box tops down to the window lane. It lets go before the fork: nothing may hang in the air where one has to decide. */
export const SATIN: V3[] = [[173, 10.9, 49], [171.4, 10.9, 57], [167, 10.6, 66.4], [159.4, 9.4, 75.4], [149.4, 6.8, 82.6], [139.6, 3.7, 87.4]];

/** Presents round the foot of the tree and along the window lane. They hide the way through on purpose. */
export function presents(k: TrackKit): void {
  pile(k, [[44, 77, 15.9, 13, 8, 3], [28, 77, 15.9, 18, 8, 0], [12, 76.75, 15.9, 11, 8.5, 2], [-4.9, 76, 17, 20, 10, 4], [-21, 75.75, 15, 13, 10.5, 1], [-31.3, 67.7, 8.4, 8.8, 4.6, 0, -45]]); // one straight front without gaps, people run along it. The last one stands in the slot beside the stable
  present(k, [76.9, 0, 83.8], [7.4, 4.4, 2.6], { wrap: 1, ribbon: C.red, rot: -37 }); // closes the slot between the rope and the paper roll: behind it there is nothing but a way back
  // a slice of something in front of it, point first: on its blunt end one came to a dead stop who took the fork late and ran along beside the garland. All of them are too high to haul oneself up
  // a flat one from there along the lane right into the roll: through that gap one ran in under the climb instead of up it. And another slice from the big box to the beginning of the right rope: beside that there is only a corner
  present(k, [66.9, 0, 84.9], [23.4, 4.6, 2.4], { wrap: 0, ribbon: C.gold, rot: -2.95 });
  const slice = (P: [number, number][], h: number, mat: string, band: Hex): void => { // corners from its point round by the north
    const n = P.map(([x, z], i): [number, number] => { const [a, b] = P[(i + 1) % P.length], l = Math.hypot(a - x, b - z); return [(b - z) / l, (x - a) / l]; }), out = (e: number): [number, number][] => P.map(([x, z], i) => { const [a, b] = n[i], [c, d] = n[(i + P.length - 1) % P.length], f = e / (1 + a * c + b * d); return [x + (a + c) * f, -z - (b + d) * f]; });
    k.extrude(out(0), h, { mat, at: [0, h / 2, 0], rot: [-90, 0, 0], surf: 'slick' }); k.deco(() => k.extrude(out(0.15), 0.5, gloss(band, { at: [0, h * 0.49, 0], rot: [-90, 0, 0], id: 0.7 })));
  };
  slice([[87.4, 87.9], [79, 88], [77.6, 84.6], [79.1, 82.95]], 3.9, 'wrap1', C.red); slice([[109, 77.2], [99.7, 80.9], [96.4, 79.7], [93.5, 76.5], [93.5, 72], [109, 72]], 4.6, 'wrap4', C.gold);
  // under the climb and in the corner beside it nobody finds a way back by himself, and there is none. West of the roll the sheet ends inside the presents: people run along the front of them
  for (const [x0, x1, z0, z1] of [[-10, 51, 47.2, 80.4], [51, 80, 47.2, 82.5], [80, 102, 52, 72]]) k.blocker(x1 - x0, 0.1, z1 - z0, { at: [(x0 + x1) / 2, 0.05, (z0 + z1) / 2], surf: 'kill' });
  // a closed ring behind the train, so that nobody gets past the tree by accident; low where the garland passes over it
  pile(k, [[45, 49.5, 15, 14, 7, 1], [-3.5, 43.5, 17, 15, 16, 0], [57.6, 47.5, 10, 12, 9, 5], [70, 52, 14.6, 10, 13, 3], [86, 60, 15, 17, 18, 0], [86, 38, 9, 12, 25, 3]]); pile(k, [[29, 47, 16, 8.2, 8, 4], [13, 40.5, 15, 9.6, 13, 2]], 0, false); pile(k, [[44, 49.5, 9, 6, 6, 0]], 14); pile(k, [[86, 61, 10, 9, 11, 1]], 17);
}
/** A long low row between the floor of the tree and the straight in front of the fire: two roads half a lap apart must not run into each other. Nobody gets over it from below. */
/** `high`: from this x on there is a second layer, too high to leap over, and nobody sits up there. */
export function row(k: TrackKit, put: Put = present, high = Infinity): void {
  let x = -113; for (let i = 0; x < 84; i++) { const w = 11 + ((i * 37) % 6), h = 7.8 + ((i * 53) % 4) * 0.9, d = 7 + ((i * 29) % 4) * 0.8, m = (i * 5 + (i >> 2)) % 6; put(k, [x + w / 2, 0, -45.5 + ((i * 17) % 3) * 0.8], [w - 0.2, h, d], { wrap: m, ribbon: RIBBONS[m], bow: i % 3 === 1, rot: ((i * 13) % 5) - 2 }); if (x >= high) put(k, [x + w / 2, h, -45.5 + ((i * 17) % 3) * 0.8], [w - 1.6 - (i % 2), 9.2 - ((i * 7) % 3) * 1.1, d - 0.9], { wrap: (m + 2) % 6, ribbon: RIBBONS[(m + 2) % 6], bow: false, rot: 3 - ((i * 11) % 7) }); else if (i % 3 === 2 && x < 40) k.spectator([x + w / 2, h, -46.6], 180 + ((i * 31) % 40) - 20); x += w; }
  if (high < 84) k.blocker(84 - high, 19, 4, { at: [(84 + high) / 2, 0, -44.7], surf: 'slick' });
  k.blocker(200, 7.8, 4, { at: [-14, 0, -44.7], surf: 'slick' });
  // bubble wrap: whoever was knocked off the zip line ends up behind the row and bounces back over it, whoever slid off the blanket bounces back onto it
  if (!k.hasMat('bubbles')) k.mat('bubbles', { tex: 'dots', color: '#a9c6ea', color2: '#e8f4ff', color3: '#7f9fd0', scale: 7, spec: 0.7 }); k.box(50, 0.6, 9, { mat: 'bubbles', at: [-99, 0, -35.4], rot: 1, surf: { type: 'bounce', power: 36 } }); k.box(27, 0.6, 11, { mat: 'bubbles', at: [76, 0, -34.6], rot: -2, surf: { type: 'bounce', power: 40 } });
}
/** The biggest present of all stands beside the trunk. On the last lap it is the step up to the bridge. */
export const BIG = { x0: 19.5, x1: 40.4, z0: -1, z1: 26, h: 13 };
export function bigPresent(k: TrackKit): void {
  const { x0, x1, z0, z1, h } = BIG; present(k, [(x0 + x1) / 2, 0, (z0 + z1) / 2], [x1 - x0, h, z1 - z0], { wrap: 2, ribbon: C.red, bow: false, surf: 'road' }); k.sign({ at: [x0 - 0.1, 7, (z0 + z1) / 2 - 3], rot: -90, size: [13, 5.5], text: 'To: THE CATS\nDo not open before Catmas', font: 'hand', fg: C.ink, bg: C.cream, border: C.red });
  k.wedge(16, 0.62, 4.4, { mat: 'wrap5', at: [38.2, h, 6.9], rot: 90, h0: 0.05 }); // a corner of cardboard, so that nobody stubs a toe on the edge of the trunk's bow
}

/** A roll of wrapping paper that rolled away. */
export function paperRoll(k: TrackKit): void {
  const L = 44, x = 34, R = 13, y = 8.8, z = 95; k.group({ at: [x + L / 2, y, z], rot: [0, 0, 90] }, () => { k.cyl(R, L, { mat: 'wrapRoll', open: true, arc: 318, rot: 200, sides: 34, surf: { type: 'road', foot: 'paper' } }); k.deco(() => { for (const h of [0, L]) k.torus(R, 0.45, { mat: 'gold', at: [0, h, 0], arc: 318, rot: 200, seg: 40, sides: 5 }); }); });
}

/** Advent calendar, twenty-four doors, some of them ajar. Folds round the outside of the west corner. */
export function calendar(k: TrackKit): void {
  if (!k.hasMat('advent')) k.mat('advent', { tex: 'stars', color: '#1b2c6b', color2: '#ffe7a8', color3: '#3a3f9a', scale: 40, emissive: 0.12 });
  const H = 74, open = new Set([2, 5, 7, 8, 10, 13, 16, 18, 21, 23]); let n = 0, day = 0; const panel = (at: V3, rot: number, w: number, cols: number) => k.group({ at, rot }, () => {
    k.box(w, H, 2, { mat: 'advent', at: [0, 0, -1], surf: 'slick' }); k.deco(() => { k.box(w + 2, 3, 2.6, { mat: 'gold', at: [0, H, -1] }); k.box(w + 1, 6 - cols * 0.04, 2.6, { mat: 'snow', at: [0, 0, -0.6] }); for (let c = 0; c < cols; c++) for (let r = 0; r < 4; r++) {
      const i = n++, X = (c - (cols - 1) / 2) * 15.6, Y = 9 + r * 16, date = i % 3 === 1 ? 0 : ((day++ * 7 + 12) % 24) + 1; // two doors in three have a number, that makes 24
      if (open.has(i)) { k.box(11, 13, 0.3, { mat: 'warm', at: [X, Y, 0.05] }); const q = date === 24 ? -1 : 1; k.group({ at: [X - q * 5.5, Y, 0.2], rot: -q * 62 }, () => k.box(11, 13, 0.5, { mat: i % 2 ? 'wrap0' : 'wrap1', at: [q * 5.5, 0, 0] })); if (date === 24) { k.sign({ at: [X, Y + 6.4, 0.5], rot: [0, 0, 5], size: [8.4, 6.4], text: 'IOU\n1 chocolate', font: 'hand', fg: C.ink, bg: '#fff3b0' }); k.sign({ at: [X + 3.6, Y + 14.4, 0.75], size: [5, 5], text: '24', font: 'display', fg: C.cream, bg: C.red, shape: 'circle' }); continue; }
      const fur = [C.ginger, '#3a3048', C.cream][i % 3]; k.ball(2.9, paint(fur, { at: [X, Y + 2.8, 1], seg: 12 })); k.ball(2.3, paint(fur, { at: [X, Y + 7, 1.4], squash: 0.86, seg: 12 })); for (const s of [-1, 1]) { k.cone(0.9, 1.9, paint(fur, { at: [X + s * 1.4, Y + 8.2, 1.4], rot: [0, 0, -s * 14], sides: 4 })); k.ball(0.42, i % 3 === 1 ? { mat: 'warm', at: [X + s * 0.9, Y + 7.3, 3.4], seg: 6 } : paint(C.ink, { at: [X + s * 0.9, Y + 7.3, 3.4], seg: 6, squash: 1.4 })); } k.ball(0.28, paint(C.pink, { at: [X, Y + 6.6, 3.7], seg: 5 })); }
      else k.box(11, 13, 0.5, { mat: ['wrap0', 'wrap1', 'wrap2', 'wrap3', 'wrap4'][i % 5], at: [X, Y, 0.1] }); if (date) k.sign({ at: [X + (open.has(i) ? 3.6 : 0), Y + (open.has(i) ? 14.4 : 6.5), 0.75], size: [5, 5], text: `${date}`, font: 'display', fg: C.cream, bg: C.red, shape: 'circle' });
    } }); });
  panel([-109, 0, 51], 90, 64, 4); panel([-93.6, 0, 99.4], 135, 45, 3); panel([-97.6, 0, 4.6], 50, 34, 2);
  k.deco(() => { for (const [x, z] of [[-109.7, 18.3], [-110, 83.3]]) k.cyl(1.2, H + 3, { mat: 'gold', at: [x, 0, z], sides: 8 }); }); // hinges
}

/** One small cat in a dressing gown, for crowd scenes. */
export function player(k: TrackKit, at: V3, fur: Hex, robe: Hex, o: { rot?: number; scale?: number; hat?: Hex } = {}): void {
  k.group({ at, rot: o.rot ?? 0, scale: o.scale ?? 1 }, () => k.deco(() => { k.cone(2.2, 5.4, paint(robe, { r2: 0.9, sides: 10 } as object)); k.ball(1.65, paint(fur, { at: [0, 5.8, 0], squash: 0.88, seg: 10 })); for (const s of [-1, 1]) { k.cone(0.62, 1.4, paint(fur, { at: [s * 0.95, 6.7, 0], sides: 4 })); k.ball(0.22, paint(C.ink, { at: [s * 0.6, 5.95, 1.5], seg: 6 })); } if (o.hat) k.cyl(1.1, 1.3, gloss(o.hat, { at: [0, 7, 0], r2: 1.4, sides: 8 })); }));
}
/** The stable: everybody has a part, and the smallest one has the leading part. */
export function stable(k: TrackKit): void {
  k.group({ at: [-45, 0, 54], rot: -80 }, () => {
    for (const x of [-11, 11]) for (const z of [-7, 7]) k.cyl(0.9, 14, { mat: 'wood', at: [x, 0, z], sides: 7 }); k.box(24, 13, 0.8, { mat: 'wood', at: [0, 0, -8] }); k.prism(28, 8, 20, { mat: 'wood', at: [0, 14, 0], solid: false }); k.blocker(28, 9, 20, { at: [0, 13.5, 0], surf: 'road' });
    k.deco(() => { k.box(26, 0.5, 18, paint('#e3b54f', { at: [0, 0, 0] })); k.box(4.4, 1.6, 2.6, { mat: 'wrap5', at: [0, 1.4, 1] }); k.ball(0.9, paint(C.cream, { at: [0, 3.3, 1] })); k.extrude(Array.from({ length: 10 }, (_, i): [number, number] => { const a = (i * Math.PI) / 5, r = i % 2 ? 1.5 : 3.6; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.8, { mat: 'warm', at: [0, 25.6, 9] }); for (const [x, l] of [[-1.2, 9], [0, 12], [1.2, 8]]) k.cone(0.5, l, { mat: 'warm', at: [x * 0.6 + 1.6, 26.6 + x * 0.6, 9], rot: [0, 0, -72 + x * 6], sides: 4 }); });
    player(k, [-4.6, 0.4, 0], '#8c8ca6', '#3f6fc4', { rot: 60 }); player(k, [4.6, 0.4, 0], '#d98b45', '#8a5a34', { rot: -60 }); player(k, [-9, 0.4, 5.4], C.cream, C.violet, { rot: 50, hat: C.gold }); player(k, [-7, 0.4, 9.4], '#3a3048', C.red, { rot: 30, hat: C.gold }); player(k, [8.6, 0.4, 7.4], '#c9a27a', C.green, { rot: -40, hat: C.gold }); k.light([0, 7, 3], '#ffcf7a', { intensity: 1.8, radius: 30 });
  });
  k.blocker(24, 14, 17, { at: [-44, 0, 54], rot: -80 });
  // The sheep. It was going to be a long night, so it has lain down in front, and now it is a rug. Drawn the way one runs over it, and as long as everything that is painted on roads
  k.group({ at: [-64, 0, 60], rot: 14 }, () => k.deco(() => {
    const DARK = '#7a5b62', oval = (w: number, h: number, n: number, puff = 0): [number, number][] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, q = 1 + puff * (Math.abs(Math.sin(a * 9)) - 0.6); return [Math.sin(a) * w * q, Math.cos(a) * h * q]; }), lay = (P: [number, number][], y: number, o: ReturnType<typeof paint>, at: [number, number] = [0, 0], turn = 0): void => { k.extrude(P, 0.24, { ...o, at: [at[0], y, -at[1]], rot: [-90, turn, 0] }); };
    for (const s of [-1, 1]) lay(oval(2.1, 4.4, 14), 0.02, paint(DARK), [s * 6, -21.4], s * 6); lay(oval(15, 23, 108, 0.1), 0.1, { mat: 'fleece' });
    for (const s of [-1, 1]) { lay(oval(2.2, 4.6, 14), 0.16, paint(DARK), [s * 8.7, 7.8], s * -52); lay(oval(1.2, 3, 12), 0.2, paint('#e58a9c'), [s * 8.7, 7.6], s * -52); } lay(oval(6.7, 14.6, 30), 0.24, paint(DARK), [0, -0.6]);
    for (const s of [-1, 1]) { k.torus(1.5, 0.28, paint(C.cream, { at: [s * 2.8, 0.46, -4.6], rot: s > 0 ? -86 : -94, arc: 172, seg: 12, sides: 5, scale: [1.1, 0.5, 2.9] })); k.torus(0.9, 0.2, paint(C.cream, { at: [s * 0.95, 0.46, 8.4], rot: -90, arc: 180, seg: 9, sides: 4, scale: [1.05, 0.5, 2.6] })); } lay([[-1.5, 1.9], [1.5, 1.9], [0, -2]], 0.36, paint('#ff9fb4'), [0, -6.6]);
    for (const [x, z, r] of [[-3.6, -12.6, 2.7], [0, -14.4, 3.2], [3.6, -12.6, 2.7]]) k.ball(r, { mat: 'fleece', at: [x, 0.3, z], squash: 0.24, seg: 12 });
  }));
}

const DOUBLET: Hex[] = [C.red, C.blue, C.green], PELT: Hex[] = ['#e8a860', '#a79cc0', '#f3dcb8'];
/** A nutcracker, turned on a lathe and painted by somebody who loved his job. Looks along +z; the lower jaw is a part of its own. */
function guardsman(k: TrackKit, i: number): void {
  const coat = DOUBLET[i % 3], fur = PELT[i % 3], gold = (o: object): ReturnType<typeof gloss> => gloss(C.gold, o), ink = (o: object): ReturnType<typeof gloss> => gloss(C.ink, o), flat: V3 = [1, 1, 0.88]; k.group({ scale: 1.15 }, () => {
    for (const s of [-1, 1]) {
      const x = s * 0.86; k.cyl(0.62, 2.4, paint(C.cream, { at: [x, 1.4, 0], r2: 0.74, sides: 10 })); k.cyl(0.8, 1.7, ink({ at: [x, 0.16, 0], r2: 0.9, sides: 10 })); k.ball(0.84, ink({ at: [x, 0.5, 0.7], scale: [1, 0.62, 1.42], seg: 10 })); k.cyl(0.97, 0.26, gold({ at: [x, 1.74, 0], sides: 10 }));
      k.tube([[s * 1.62, 6.5, 0], [s * 2.12, 5.4, 0.05], [s * 2.1, 4.1, 0.42]], (u) => 0.56 - 0.12 * u, gloss(coat, { sides: 8, step: 1.2 })); k.ball(0.74, gold({ at: [s * 1.66, 6.72, 0], squash: 0.5, seg: 9 })); k.cyl(0.6, 0.42, gold({ at: [s * 1.72, 6.32, 0], r2: 0.74, sides: 9 })); k.cyl(0.54, 0.4, gold({ at: [s * 2.1, 3.84, 0.42], sides: 8 })); k.ball(0.54, paint(C.cream, { at: [s * 2.1, 3.5, 0.48], seg: 8 }));
      k.cone(0.6, 1.25, paint(fur, { at: [s * 1.24, 8.85, 0], rot: [0, 0, -s * 24], sides: 5 })); k.cone(0.34, 0.8, paint('#ef9aa6', { at: [s * 1.24, 8.98, 0.24], rot: [0, 0, -s * 24], sides: 4 }));
      k.ball(0.46, paint('#fffaf0', { at: [s * 0.58, 8.36, 1.1], scale: [1, 1.2, 0.62], seg: 10 })); k.ball(0.25, ink({ at: [s * 0.54, 8.32, 1.36], scale: [1, 1.2, 0.6], seg: 8 })); k.box(0.76, 0.17, 0.2, paint(C.ink, { at: [s * 0.62, 8.86, 1.2], rot: [0, 0, s * 18] })); k.ball(0.32, paint('#e8606a', { at: [s * 1.06, 7.72, 0.92], scale: [1, 0.8, 0.5], seg: 7 }));
      k.tube([[0, 7.72, 1.5], [s * 0.6, 7.56, 1.5], [s * 1.12, 7.84, 1.12]], (u) => 0.2 - 0.12 * u, paint(i % 3 === 1 ? '#fffaf0' : '#5a2e1c', { sides: 5, step: 0.5 }));
    }
    // coat, belt, buttons; the lever that makes him bite is at the back
    k.lathe([[0, 2.72], [1.98, 2.72], [1.96, 3], [1.6, 4.1], [1.42, 4.7], [1.52, 5.4], [1.68, 6.1], [1.5, 6.7], [0.9, 7.04], [0, 7.1]], gloss(coat, { scale: flat, sides: 16 })); k.cyl(2.04, 0.24, gold({ at: [0, 2.74, 0], scale: flat, sides: 16 })); k.cyl(1.56, 0.46, ink({ at: [0, 4.32, 0], scale: flat, sides: 16 })); k.box(0.86, 0.66, 0.2, gold({ at: [0, 4.22, 1.36] })); k.box(0.46, 0.3, 0.22, ink({ at: [0, 4.4, 1.38] }));
    for (const [y, z] of [[5.06, 1.32], [5.58, 1.4], [6.1, 1.48]]) { k.box(1.2, 0.15, 0.12, gold({ at: [0, y, z] })); for (const s of [-1, 1]) k.ball(0.18, gold({ at: [s * 0.62, y + 0.07, z - 0.04], seg: 6 })); }
    k.box(0.62, 4, 0.26, gloss(coat, { at: [0, 3.3, -2.5], rot: [19, 0, 0] })); k.ball(0.4, gold({ at: [0, 3.3, -2.5], seg: 7 }));
    // head: the mouth stands open as wide as his jaw will let it
    k.ball(1.52, paint(fur, { at: [0, 8.1, 0], squash: 0.93, seg: 14 })); k.ball(0.22, paint('#ef7f92', { at: [0, 7.98, 1.5], seg: 7 })); k.box(1.24, 1.1, 0.3, paint('#6d1f2c', { at: [0, 6.5, 1.12] })); k.box(1.04, 0.3, 0.24, paint('#fffaf0', { at: [0, 7.26, 1.28] }));
    // shako, and instead of a musket a candy cane
    k.cyl(1.38, 2.7, ink({ at: [0, 9.16, 0], r2: 1.62, sides: 16 })); k.cyl(1.46, 0.3, gold({ at: [0, 9.2, 0], sides: 16 })); k.cyl(1.68, 0.26, gold({ at: [0, 11.64, 0], sides: 16 })); k.cyl(1.5, 0.14, ink({ at: [0, 9.1, 0.42], sides: 14 })); k.extrude(Array.from({ length: 10 }, (_, j): [number, number] => { const a = (j * Math.PI) / 5, r = j % 2 ? 0.27 : 0.66; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.16, gold({ at: [0, 10.6, 1.52] }));
    k.ball(0.44, paint(C.cream, { at: [0, 12.1, 1.24], seg: 8 })); k.ball(0.46, paint(i % 3 ? C.red : C.green, { at: [0, 12.8, 1.24], scale: [1, 1.5, 1], seg: 8 })); cane(k, [[2.12, 2.9, 0.9], [2.12, 8, 0.72], [2.12, 10, 0.6], [2.12, 10.7, 0.1], [2.12, 10.4, -0.7]], 0.32, 2.6);
  });
}
/** Changing of the guard on the mantelpiece: they step from side to side, one after the other, and their teeth clack. When the tree comes down on their shelf, the two nearest to it fall over backwards, open-mouthed. */
export function nutcrackers(k: TrackKit, o: { x: number; /** They look the other way, and no tree has ever fallen on them. */ turned: boolean; /** How far they go to either side of the middle of the shelf. */ reach?: number } = { x: 31, turned: false }): void {
  const reach = o.reach ?? 6.4; for (let i = 0; i < 4; i++) {
    const fell = (t: number, ctx: MotionContext): number => (o.turned || i > 1 ? -1 : gone(t, ctx) - CRASH - i * 0.12), march = (t: number, p: Vector3, q: Quaternion, ctx: MotionContext): void => {
      const s = fell(t, ctx), a = (s > 0 ? t - s : t) * 1.1 - i * 0.75, u = Math.min(1, Math.max(0, s / 0.55)), step = Math.sin(a), hop = s > 0 ? 9 * u * (1 - u) : Math.abs(Math.sin(t * 9)) * 0.5 * Math.min(1, Math.abs(Math.cos(a)) * 2);
      p.set(o.x - i * 12, MANTEL.y + hop + u * 1.6, MANTEL.lane + step * reach + (-127 + i * 1.5 - MANTEL.lane - step * reach) * u); q.setFromAxisAngle(UP, (o.turned ? -1 : 1) * (Math.PI / 2 + Math.cos(a) * -0.6)); if (u > 0) q.slerp(FLAT, u);
    };
    k.mover(`guard${i}`, { solid: false, hazard: { kind: 'bonk', radius: 1.8, offset: [0, 1.6, 0], when: (t, ctx) => o.turned || i > 1 || gone(t, ctx) < CRASH }, motion: march, build: () => guardsman(k, i) });
    k.mover(`jaw${i}`, { solid: false, motion: (t, p, q, ctx) => { march(t, p, q, ctx); p.add(bite.set(0, fell(t, ctx) > 0 ? -0.62 : -0.56 * Math.abs(Math.sin(t * 9)), 0).applyQuaternion(q)); }, build: () => k.group({ scale: 1.15 }, () => { k.box(1.16, 0.62, 0.42, paint(PELT[i % 3], { at: [0, 6.42, 1.24] })); k.box(1, 0.26, 0.26, paint('#fffaf0', { at: [0, 7.02, 1.3] })); k.cone(0.66, 1.5, { mat: 'cuff', at: [0, 6.56, 1.36], rot: [180, 0, 0], sides: 7, scale: [1, 1, 0.6] }); }) });
  }
}
const bite = new Vector3();
const UP = new Vector3(0, 1, 0), FLAT = new Quaternion(-0.5, 0.5, 0.5, 0.5).normalize();

/** Two minutes to twelve; then one; then it strikes. */
export function clock(k: TrackKit): void {
  const at: V3 = [-66, 56, ROOM.z0 + 2.2], R = 12; k.group({ at, rot: [90, 0, 0] }, () => k.deco(() => { k.cyl(R + 1.6, 2, { mat: 'polish', at: [0, -1.4, 0] }); k.cyl(R, 0.4, { mat: 'white', at: [0, 0.6, 0] }); for (let i = 0; i < 12; i++) k.box(i % 3 ? 0.6 : 1, 0.3, i % 3 ? 1.6 : 2.6, paint(C.ink, { at: [Math.sin(i * 30 * RAD) * (R - 2), 1, Math.cos(i * 30 * RAD) * (R - 2)], rot: i * 30 })); }));
  const hand = (name: string, len: number, w: number, deg: (lap: number, f: number) => number) => k.mover(name, { solid: false, motion: (_t, p, q, ctx) => { p.set(at[0], at[1], at[2] + (w > 0.8 ? 1.3 : 1.6)); q.setFromAxisAngle(FRONT, -deg(ctx.leaderLap, ctx.finalT) * RAD); }, build: () => k.box(w, len, 0.3, paint(C.ink)) });
  const min = (l: number, f: number): number => (f >= 0 ? Math.min(0, -6 + f) : l >= 2 ? -6 : -12); hand('minute', 9.6, 0.7, min); hand('hour', 6.4, 1.1, (l, f) => min(l, f) / 12);
}
const FRONT = new Vector3(0, 0, 1);

/** Stockings under the edge of the mantelpiece, one for every cat in the house: eight large ones, four small ones in the gaps between them, and something for the dog. Knitted: claws hold. */
export const STOCK = { x0: -46, x1: 78, y0: 12, y1: 26, z: -95.2 };
export function stockings(k: TrackKit): void {
  const { x0, x1, y0, y1, z } = STOCK; k.box(x1 - x0, y1 - y0, 1, { mat: '', only: 'collision', at: [(x0 + x1) / 2, y0, z - 0.5], surf: { type: 'scratch', foot: 'yarn' } });
  const O: [number, number][] = [[-4.6, 12], [-4.6, 4], [-7.6, 1.6], [-7.4, -2], [-4, -3.4], [1.6, -2.2], [4.8, 1.4], [4.8, 12]]; const knit = ['#ffffff', '#6fd08f', '#7fb2ff', '#ffd36b'];
  const label = (x: number, y: number, h: number, text: string): void => { k.sign({ at: [x, y, h], size: text.length < 5 ? [3.2, 1.1] : [8, 2], text, font: 'serif', fg: C.wine, bg: C.cream, border: C.gold }); };
  k.deco(() => {
    ['Biscuit', 'Domino', 'Duchess', 'Bjorn', 'Noodle', 'Sesame', 'Saffron', 'Patches'].forEach((name, i) => { const x = x1 - 8 - i * 15.4; k.extrude(O, 1.9, { mat: 'stocking', at: [x, y0 + 1.6, z - 0.9], tint: knit[i % 4] }); k.box(11.4, 3.4, 2.4, { mat: 'fleece', at: [x, y1 - 2.4, z - 0.8], round: 0.8 }); label(x, y1 - 0.7, z + 0.5, name); });
    k.box(3.4, 3, 0.2, { mat: 'plaid', at: [x1 - 8 - 7 * 15.4 - 2, y0 + 1.2, z + 0.06], rot: [0, 0, 12] }); // Captain Patches has had his mended
    for (const [name, i, s, wide, tint] of [['Miso', 0, 0.4, 0.8, '#ffd36b'], ['Bean', 2, 0.25, 1.1, '#6fd08f'], ['Void', 4, 0.42, 0.76, '#2b2740'], ['Loaf', 6, 0.34, 1.05, '#ffffff']] as [string, number, number, number, Hex][]) { const x = x1 - 15.7 - i * 15.4; k.extrude(O.map(([a, b]) => [a * s * wide, b * s] as [number, number]), 1.2, { mat: 'stocking', at: [x, y1 - 1.6 - 12 * s, z - 0.4], tint }); k.box(3.8, 1.5, 1.5, { mat: 'fleece', at: [x, y1 - 1.9, z - 0.3], round: 0.4 }); label(x, y1 - 1.15, z + 0.56, name); k.tube([[x, y1 - 0.5, z], [x, y1 + 1.4, z + 0.2]], 0.1, paint(C.red, { sides: 4, step: 3 })); }
    k.group({ at: [x0 - 4, y1 - 9.6, z + 0.2], rot: [0, 0, -4] }, () => { k.box(6, 7, 1.6, paint('#c4c9e6', { round: 0.5 })); for (const s of [-1, 1]) k.torus(1.1, 0.22, paint('#c4c9e6', { at: [s * 0.9, 7.2, 0], rot: [90, 0, 0], seg: 10, sides: 4, scale: [0.8, 1, 1.5] })); k.sign({ at: [0, 3.9, 0.92], size: [4.6, 2.4], text: 'the dog', font: 'hand', fg: C.ink, bg: '#f4f2ff', border: '#8f94bd' }); });
  });
}
/** Down the chimney, on the last lap. */
export function boots(k: TrackKit): void {
  k.mover('boots', { solid: false, motion: (t, p, q, ctx) => { const u = Math.min(1, Math.max(0, (ctx.finalT - 24) / 0.5)); p.set(0, u > 0 ? 1.2 + 7 * (1 - u * u) : -60, -112); q.setFromAxisAngle(FRONT, u >= 1 ? Math.sin(t * 5) * 0.035 : 0); }, build: () => { for (const s of [-1, 1]) { k.box(6, 6.5, 6.4, gloss('#241d30', { at: [s * 5, 0, -0.5], round: 1.4 })); k.box(6, 3.8, 6, gloss('#241d30', { at: [s * 5, 0, 4], round: 1.6 })); k.cyl(3.5, 2.4, { mat: 'cuff', at: [s * 5, 6.2, -0.7], sides: 14 }); k.cyl(3.1, 9, { mat: 'sofa', tint: '#ff4a4a', at: [s * 5, 8.4, -0.7], sides: 12 }); } } });
}

export function shelfLife(k: TrackKit): void { // candles along the wall, and a row of books behind them
  const y = MANTEL.y; for (const [x, h, r] of [[70, 9, 1.6], [64, 6, 1.5], [2, 11, 1.7], [-52, 8, 1.7], [-88, 10, 1.6], [-82, 6.5, 1.5]]) { k.cyl(r, h, { mat: 'milk', at: [x, y, -131], sides: 10 }); k.deco(() => k.ball(0.8, { mat: 'lamp', tint: '#ffcf6a', at: [x, y + h + 1.1, -131], squash: 1.8, seg: 6 })); if (h > 7) k.light([x, y + h + 2, -129], '#ffb45a', { intensity: 1.5, radius: 34, flicker: 'candle' }); }
  k.box(17, 6.2, 4.6, { mat: 'wrap0', at: [57.4, y, -99.7], surf: 'slick' }); k.deco(() => { k.box(17.4, 1.4, 5, { mat: 'gold', at: [57.4, y + 4.6, -99.7] }); }); k.sign({ at: [57.4, y + 2.2, -102.1], rot: 180, size: [13, 3.6], text: 'Assorted Mice', font: 'serif', fg: C.gold, bg: C.wine }); // chocolates, and on the last lap the tree's pillow
}
/** The present was a cat tree. The cat likes the box. */
export function openBox(k: TrackKit): void {
  const W = 31, D = 27, H = 12, m = { mat: 'wrap5' as const, surf: 'slick' as const }; k.group({ at: [185, 0, -61], rot: -90 }, () => {
    k.box(W - 0.6, 0.6, D - 0.6, m); k.box(W - 0.9, H, 0.9, { ...m, at: [0, 0, -D / 2] }); for (const s of [-1, 1]) { k.box(0.9, H, D + 0.9, { ...m, at: [(s * W) / 2, 0, 0] }); k.box(9, 0.6, D - 0.3, { ...m, solid: false, at: [s * (W / 2 + 4), H - 2.4, 0], rot: [0, 0, -s * 32] }); } k.box(W - 0.3, 0.6, 9, { ...m, solid: false, at: [0, H + 2, -D / 2 - 2.6], rot: [52, 0, 0] });
    k.box(W - 0.9, 4.4, 0.9, { ...m, at: [0, 0, D / 2] }); k.sign({ at: [-3.4, 2.3, D / 2 + 0.6], size: [22, 3.9], text: 'DE LUXE CAT TREE', font: 'display', fg: C.ink, bg: '#c99a62' }); k.blocker(W, 14, D, { at: [0, 0, 0] });
  }); dozer(k, 'boxcat', [186, 0.8, -61], -90, 1, '#f2dcc0', '#c98a50', { bow: C.red });
}
/** The story itself lies open on the hearth. Whoever runs up its page begins the lap with a leap and a somersault. */
export function book(k: TrackKit): void {
  const { x, z, w, h, L } = BOOK; k.wedge(w, h, L, { mat: 'letter', at: [x, 0, z], rot: 90, h0: 0.1, surf: 'road' });
  k.deco(() => { k.wedge(w + 1.4, h - 0.5, L + 1.2, { mat: 'chair', at: [x + 0.2, 0, z], rot: 90, h0: 0.02 }); k.box(0.8, h - 0.1, w + 1.4, { mat: 'chair', at: [x + L / 2 + 0.5, 0, z] }); for (const s of [-1, 1]) { k.box(1.3, h + 0.15, 1.3, { mat: 'gold', at: [x + L / 2 + 0.3, 0, z + s * (w / 2 + 0.2)] }); } });
  k.group({ at: [x, h / 2 + 0.1, z], rot: [-Math.atan2(h - 0.1, L) / RAD, 90, 0] }, () => k.sign({ at: [0, 0.03, 0], rot: [-90, 180, 0], size: [w - 0.9, 14], text: 'NOT A\nCREATURE\nWAS\nSTIRRING', font: 'serif', fg: C.wine, bg: '#fff3dc' }));
}
/** Cards from everybody, on the quiet end of the shelf. */
export function cards(k: TrackKit): void {
  const L: [number, string, Hex, Hex, number][] = [[-50, 'MEOWY\nCATMAS', C.red, C.cream, 14], [-68.6, 'Fleece\nNavidad', C.green, C.gold, -8], [-86, 'Season\'s\nGrowlings\n(the dog)', C.blue, C.cream, 10]]; for (const [x, text, bg, fg, r] of L) k.group({ at: [x, MANTEL.y, -129.6], rot: r }, () => { k.deco(() => k.box(13, 17, 0.4, { mat: 'white', at: [-5.6, 0, -3.4], rot: 60 })); k.sign({ at: [0, 8.6, 0], rot: [-5, 0, 0], size: [13, 17], text, font: 'brush', fg, bg, border: C.gold }); });
}
/** What Santa gets. */
export function supper(k: TrackKit): void {
  k.lathe([[3.8, 0], [4.4, 0.4], [4.9, 14], [4.5, 14], [4.1, 0.9]], { mat: 'glass', at: [-55, 13, 26], solid: true }); k.cyl(4.1, 10.5, { mat: 'milk', at: [-55, 13.8, 26], solid: false }); k.cyl(7.5, 1, { mat: 'white', at: [-13, 13, 24.6], r2: 9 });
  // one of them has been tested. It was fine
  const whole = Array.from({ length: 18 }, (_, i): [number, number] => [4.6 * Math.sin((i / 18) * Math.PI * 2), 4.6 * Math.cos((i / 18) * Math.PI * 2)]), bitten = [...Array.from({ length: 15 }, (_, i): [number, number] => { const a = (38 + (i / 14) * 284) * RAD; return [4.6 * Math.sin(a), 4.6 * Math.cos(a)]; }), ...[-52, -20, 0, 20, 52].map((d): [number, number] => [2.5 * Math.sin(d * RAD), 4.5 - 2.5 * Math.cos(d * RAD)])];
  k.deco(() => { for (const [x, z, y, r, bite] of [[-15.8, 22.6, 14.6, 0, 0], [-9.6, 25.8, 14.6, 40, 0], [-15.2, 29, 14.6, 80, 0], [-13, 25, 16.4, 150, 1]]) k.group({ at: [x, y, z], rot: [-90, 0, r] }, () => { k.extrude(bite ? bitten : whole, 1.6, paint('#c98443')); k.extrude((bite ? bitten : whole).map(([a, b]): [number, number] => [a * 0.86, b * 0.86]), 2, paint('#dba05c')); for (let i = 0; i < 7; i++) { const a = i * 2.4 + 2.2, q = 0.9 + i * 0.36; k.ball(0.55, paint('#4a2620', { at: [Math.sin(a) * q, -Math.abs(Math.cos(a) * q), 1], seg: 6, scale: [1, 1, 0.6] })); } }); });
  k.sign({ at: [-47.4, 16, 31], rot: [-12, 168, 4], size: [7, 5], text: 'The dog\ndid it.', font: 'hand', fg: C.ink, bg: '#fff3b0', double: true });
}
export function sign(k: TrackKit): void {
  // When the tree goes, it comes down on its strings and shuts the way in from the present to the rope, where everybody can see it. Whoever is still behind it is fetched: up there is nothing any more
  const from: V3 = [82.6, 14.8, 77.4], to: V3 = [94.2, 4.6, 84.75], down = 0.5, dur = 0.9; k.mover('notice', { solid: false, motion: (t, p, o, ctx) => { const s = gone(t, ctx) - down, u = Math.min(1, Math.max(0, s / dur)), b = Math.max(0, s - dur); p.set(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u * u + 1.6 * Math.exp(-4 * b) * Math.abs(Math.sin(b * 8)), from[2] + (to[2] - from[2]) * u); o.setFromAxisAngle(UP, (65 - 34.4 * u) * RAD); }, build: () => {
    k.deco(() => { for (const x of [-6.6, 6.6]) k.tube([[x, 4.2, 0], [x, 146, 0]], 0.14, { mat: 'gold', sides: 4, step: 60 }); }); k.sign({ at: [0, 0, 0], size: [17, 9], text: 'DO NOT CLIMB\nTHE TREE.\nWe mean it this year.', font: 'hand', fg: C.ink, bg: C.cream, border: C.red, shape: 'round', double: true });
  } });
  k.mover('shut', { motion: (t, p, o, ctx) => { p.set(to[0], gone(t, ctx) > down + dur ? 0 : -60, to[2]); o.setFromAxisAngle(UP, 30.6 * RAD); }, build: () => { k.blocker(15, 9, 0.8, {}); k.blocker(15, 0.1, 10, { at: [0, 0.05, -7.2], surf: 'kill' }); k.blocker(13, 0.1, 1.8, { at: [1, 0.05, -1.3], surf: 'kill' }); /* nothing of it beside the end of the notice */ } });
}

export { bow, bulb, strip, Quaternion, T };
