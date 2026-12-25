// THINGS TO KNOCK OFF OTHER THINGS. All stand on their base, 0.8 to 2.3 high, and fly when a cat touches them. They must stand on something solid.
//
//   knock(k, name, at, { look, color, rot, scale })          one thing; the place decides its look and colour unless you do. `rot`: yaw in degrees, 0 = front to +z
//   knockRow(k, names, from, to, count, { rot, scale })      a varied row along an edge, fronts to the right of the way from -> to (or to `rot`)
//
//   mug 0 stripes, 1 dots, 2 cat face, 3 heart, 4 plain      glass 0 milk, 1 juice and straw, 2 lemonade, 3 water       plate 0 fish, 1 cat (both on a stand), 2 with cake
//   bowl 0 cereal, 1 fish soup, 2 milk                       vase 0 tulips, 1 daisies, 2 asleep, empty                  bottle 0 wine, 1 milk, 2 soda, 3 oil
//   jar 0 jam, 1 honey and its dipper                        book 0..4 standing, one emblem each                        plant 0 cactus, hands up, 1 sprout, 2 succulent
//   candle 0 in a dish, 1 stub (both burning)                can 0 cat soup, 1 tuna, open                               clock 0 alarm clock
//   figurine 0 calm, 1 waving, 2 asleep                      fruit 0 apple, 1 orange, 2 pear, 3 lemon, 4 pineapple      pencils 0 in a cup
//   bauble 0 striped, 1 stars, 2 cat                         lantern 0 storm lantern, 1 paper lantern                   pot 0 amphora, 1 jug, 2 lidded, 3 cooking pot (only if asked for)
//   scroll 0 treasure map, open, 1 three with a bow          goblet 0 a cat with ears, 1 jewels, full of milk
//
// Their floor has to be solid and no more than 0.7 below them. A single plate, a rug or a bare k.deco() is not: use a table, a board, a box. Under 250 triangles each.
import type { Hex, KnockableModel, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import {
  BUTTER, CATHEAD, CLAY, COATS, COCOA, CREAM, FISH, GLAZES, GOLD, HEART, INK, LEAF, MOSS, MUSTARD, NAVY, OAK, PLUM, RED, ROSE, STAR, STEEL, TEAL, WALNUT, WHITE, WOOD,
  bar, bookShape, bottleShape, bowlShape, catFigure, clockShape, decals, disc, ears, face, flameShape, flat, fruitShape, glassShape, gloss, grow, inside, jamShape, lamp, leafShape, metal, mugShape, oval, paint, pipe, plateShape, potShape, ready, runny, seedOf, sheer, sheet, stroke, up, vary, vaseShape, warp, wax,
} from './home.ts';
import type { MugStyle, P2, Turned } from './home.ts';

export type KnockName = 'mug' | 'glass' | 'plate' | 'bowl' | 'vase' | 'bottle' | 'jar' | 'book' | 'plant' | 'candle' | 'can' | 'clock' | 'figurine' | 'fruit' | 'pencils' | 'bauble' | 'lantern' | 'pot' | 'scroll' | 'goblet';

/** One way a thing can look: how much room it takes, what it sounds like, the colours it comes in. Eight sides are enough for something that small and that fast. */
interface Look { r: number; h: number; sound: KnockableModel['sound']; colors: readonly Hex[]; build: (k: TrackKit, c: Hex) => void; rare?: true }
const N = 8;

const mug = (style: MugStyle): Look => ({ r: 0.5, h: style === 'face' ? 1.3 : 1, sound: 'ceramic', colors: style === 'face' ? COATS : GLAZES, build: (k, c) => mugShape(k, style, c, '#7a4526', N) });
const glass = (c: Hex, straw = false): Look => ({ r: 0.45, h: 1.45, sound: 'glass', colors: [c], build: (k, t) => glassShape(k, t, straw, N) });
const JEWELS: Hex[] = [RED, '#5e90dc', LEAF, PLUM];

/** A show plate leaning on its little stand. */
function showPlate(k: TrackKit, c: Hex, cat: boolean): void {
  for (const q of [-1, 1]) k.add(bar([q * 0.42, 0, 0.42], [q * 0.3, 1.0, -0.22], 0.07, 0.05, 4), paint(WALNUT)); k.add(bar([0, 0, -0.62], [0, 1.0, -0.22], 0.06, 0.05, 4), paint(WALNUT)); k.add(bar([-0.5, 0.2, 0.36], [0.5, 0.2, 0.36], 0.07, 0.07, 4), paint(WALNUT));
  k.group({ at: [0, 1.16, 0.04], rot: [72, 0, 0], scale: 0.74 }, () => { plateShape(k, cat ? 'plain' : 'fish', c, 12); if (cat) { k.lathe([[1.2, 0.27], [1.02, 0.2]], gloss(c, undefined, { sides: 12 })); k.add(flat(grow(CATHEAD, 0.6)), gloss(c, [0, 0.115, 0], { rot: up })); for (const q of [-1, 1]) k.add(flat(oval(0.08, 0.12, 6)), paint(CREAM, [q * 0.23, 0.128, -0.04], { rot: up })); k.add(flat([[-0.07, 0.05], [0.07, 0.05], [0, -0.04]]), paint(CREAM, [0, 0.128, 0.14], { rot: up })); } });
}
function cake(k: TrackKit, c: Hex): void {
  plateShape(k, 'rim', c, 10); const slice: P2[] = [[-0.62, -0.42], [0.72, 0], [-0.62, 0.42]];
  for (const [y, h, z, t] of [[0.1, 0.24, 1, '#f3c277'], [0.34, 0.1, 1.04, '#ffd9e0'], [0.44, 0.24, 1, '#f3c277'], [0.68, 0.14, 1.06, '#ff9fb4']] as [number, number, number, Hex][]) k.extrude(grow(slice, z), h, paint(t, [0, y + h / 2, 0], { rot: [-90, 0, 0] }));
  k.ball(0.15, gloss(RED, [-0.36, 0.92, 0], { seg: 6 }));
}

/** Two or three flowers in the neck of a vase that is `h` high. */
function bunch(k: TrackKit, h: number, daisy: boolean): void {
  for (const [x, z, y, c] of (daisy ? [[-0.16, 0.05, 0.62, WHITE], [0.24, 0.08, 0.36, '#ffb8c6']] : [[-0.2, 0, 0.5, RED], [0.18, 0.12, 0.62, '#ffb63f']]) as [number, number, number, Hex][]) {
    k.add(bar([x * 0.2, h - 0.5, z * 0.2], [x * 1.7, h + y, z * 1.7], 0.035, 0.035, 3), paint(MOSS));
    if (daisy) k.group({ at: [x * 1.7, h + y, z * 1.7], rot: [58, x * 60, 0] }, () => { k.add(flat(Array.from({ length: 14 }, (_, i): P2 => { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 0.36 : 0.2; return [Math.cos(a) * r, Math.sin(a) * r]; })), sheer(c, undefined, { rot: up })); k.ball(0.12, gloss(MUSTARD, [0, 0.02, 0], { seg: 6, part: 0.5, squash: 0.7 })); });
    else k.lathe([[0, 0], [0.22, 0.2], [0.11, 0.52], [0, 0.42]], gloss(c, [x * 1.7, h + y - 0.06, z * 1.7], { sides: 5, rot: [10, 0, -x * 70] }));
  }
}

const tin = (k: TrackKit, r: number, h: number, c: Hex): void => { k.lathe([[0, 0], [r * 1.05, 0], [r, 0.12], [r, h - 0.12], [r * 1.05, h], [r * 0.94, h - 0.04]], metal(STEEL, undefined, { sides: 9 })); k.lathe([[r * 1.02, 0.14], [r * 1.02, h - 0.14]], paint(c, undefined, { sides: 9 })); };
/** Soup of the kind they paint pictures of. */
function soup(k: TrackKit, c: Hex): void {
  tin(k, 0.52, 1.45, c); k.add(disc(0.48, 9), metal(STEEL, [0, 1.41, 0], { rot: up })); k.box(0.2, 0.04, 0.34, metal('#8fa6bd', [0.12, 1.41, 0.05], { rot: 30 })); const on: Turned = [[[0.535, 0], [0.535, 1.4]], 9];
  k.lathe([[0.538, 0.15], [0.538, 0.66]], paint(CREAM, undefined, { sides: 9 })); decals(k, [[disc(0.3, 10), MUSTARD], [flat(grow(CATHEAD, 0.19)), INK]], [0, 0.74, 0], { on, lift: 0.02 }); for (const a of [100, 140, 180, 220, 260]) decals(k, [[flat(grow(FISH, 0.16)), c]], [0, 0.38, 0], { on, rot: a, lift: 0.014 });
}
/** Tuna: the lid is rolled up, and somebody was quicker than you. */
function tuna(k: TrackKit, c: Hex): void {
  tin(k, 0.8, 0.62, c); k.add(disc(0.78, 9), gloss('#f4b892', [0, 0.5, 0], { rot: up })); for (const [x, z, a] of [[-0.3, 0.2, 20], [0.24, 0.3, -30], [0.05, -0.3, 70]]) k.box(0.5, 0.14, 0.26, paint('#ffd2b0', [x, 0.5, z], { rot: a }));
  const L = 1.5, curl = (d: number): P2 => { let z = -0.74, y = 0.6; for (let i = 0; i < 12; i++) { const a = 1.25 + ((i + 0.5) / 12) * d * 1.05; z += (Math.cos(a) * d) / 12; y += (Math.sin(a) * d) / 12; } return [z, y]; }; // stands up at the back and rolls over
  k.add(sheet(2, 6, (u, v) => { const [z, y] = curl(v * L), w = Math.sqrt(Math.max(0, 1 - (v * 1.86 - 0.86) ** 2)) * 0.74; return [(u * 2 - 1) * w, y, z]; }), sheer('#dfeaf3')); const [z, y] = curl(L * 0.8); k.torus(0.15, 0.035, metal('#8fa6bd', [0, y + 0.02, z + 0.05], { rot: [-60, 0, 0], seg: 6, sides: 3 }));
  decals(k, [[flat(grow(FISH, 0.27, 0.36)), CREAM]], [0, 0.31, 0], { on: [[[0.816, 0], [0.816, 0.62]], 9], lift: 0.02 });
}

const standing = (look: number): Look => ({ r: 0.62, h: 2.05, sound: 'paper', colors: ['#c94f3d', '#2f8086', '#e0a336', '#4a6fb3', '#7a4a86', '#5b8f4b'], build: (k, c) => {
  k.group({ at: [0, 1.02, -0.27], rot: [90, 0, 0] }, () => bookShape(k, 1.45, 2.04, 0.54, c, look)); const P: P2[] = [[1.98, 0.08], [2.12, 0.18], [2.06, 0.31], [1.62, 0.325]]; k.add(sheet(2, 3, (u, v) => { const [y, z] = P[3 - Math.round(v * 3)]; return [0.36 + u * 0.17, y + (v < 0.1 && u === 0.5 ? 0.08 : 0), z]; }), sheer(c === '#c94f3d' ? BUTTER : RED)); // the ribbon hangs out
} });

const potted = (k: TrackKit, c: Hex): void => potShape(k, 0.55, 0.85, c, true, N);
const LEAFY: Look[] = [
  { r: 0.65, h: 1.85, sound: 'plant', colors: [CLAY, TEAL, CREAM], build: (k, c) => { // hands up
    potted(k, c); const on: Turned = [[[0.3, 0.7], [0.4, 1.0], [0.36, 1.45], [0.18, 1.66], [0, 1.7]], 7], green = '#5fae5a'; k.lathe(on[0], paint(green, undefined, { sides: 7, id: 0.3 })); for (const q of [-1, 1]) k.add(pipe([[q * 0.3, 1.1 + q * 0.08, 0], [q * 0.62, 1.12 + q * 0.08, 0], [q * 0.66, 1.42 + q * 0.12, 0]], 0.12, { sides: 4, step: 0.5 }), paint(green, undefined, { id: 0.36 }));
    k.lathe([[0.05, 0], [0.22, 0.1], [0, 0.12]], paint('#ff7fa0', [0.06, 1.68, 0.04], { sides: 5, rot: [14, 0, -14] })); for (let i = 0; i < 7; i++) decals(k, [[flat([[-0.07, 0.05], [0, -0.03], [0.07, 0.05]]), CREAM]], [0, 1.0 + (i % 3) * 0.2, 0], { on, rot: (i * 2 + 0.5) * 51.43 });
  } },
  { r: 0.6, h: 1.8, sound: 'plant', colors: [CLAY, MUSTARD, '#5e90dc'], build: (k, c) => { potted(k, c); for (let i = 0; i < 3; i++) { const a = i * 120 + 30; k.group({ at: [0, 0.76, 0], rot: a }, () => { k.add(bar([0, 0, 0], [0, 0.42 + i * 0.12, 0.12], 0.04, 0.035, 3), paint(MOSS)); k.add(leafShape(0.85, 0.32, 0.34, 3), sheer(i % 2 ? LEAF : '#7cc257', [0, 0.42 + i * 0.12, 0.12], { rot: [-34, 0, 0] })); }); } } },
  { r: 0.6, h: 1.25, sound: 'plant', colors: [CLAY, ROSE, TEAL], build: (k, c) => { potted(k, c); for (let i = 0; i < 9; i++) k.add(warpedLeaf(i), sheer(i < 6 ? '#8fc7a0' : '#bfe0a8', [0, i < 6 ? 0.76 : 0.84, 0], { rot: [i < 6 ? -28 : -58, i * (i < 6 ? 60 : 120), 0] })); } },
];
const warpedLeaf = (i: number): G.Shape => leafShape(i < 6 ? 0.62 : 0.5, 0.2, -0.14, 2, (t) => (t < 0.7 ? 0.5 + 0.7 * t : (1 - t) * 3.3), 0.6);

function bauble(k: TrackKit, c: Hex, look: number): void {
  const at: V3 = [0, 0.6, 0]; k.ball(0.6, gloss(c, at, { seg: look === 1 ? 12 : 10, id: 0.3 })); k.cyl(0.17, 0.16, metal(GOLD, [0, 1.16, 0], { sides: 7 })); k.torus(0.1, 0.03, metal(GOLD, [0, 1.4, 0], { rot: [90, 0, 0], seg: 6, sides: 3 }));
  if (look === 1) for (let i = 0; i < 4; i++) decals(k, [[flat(grow(STAR, 0.27)), BUTTER]], at, { ball: [0.6, 0.6, 0.6], rot: [i % 2 ? 16 : -12, i * 90 + 10, 0], mat: gloss, lift: 0.018 });
  if (look === 0) for (const y of [-0.24, 0.16]) k.lathe([[Math.sqrt(0.36 - y * y) + 0.012, y], [Math.sqrt(0.36 - (y + 0.14) ** 2) + 0.012, y + 0.14]], gloss(CREAM, at, { sides: 10 }));

  if (look === 2) { ears(k, [0, 1.0, 0], 0.32, 0.4, c, { mat: gloss, id: 0.3, tilt: 24, lite: true }); decals(k, face('calm', { ink: c === INK ? BUTTER : INK }), at, { ball: [0.6, 0.6, 0.6], scale: 0.7, lift: 0.014 }); }
}

function stormLantern(k: TrackKit, c: Hex): void {
  k.lathe([[0, 0], [0.56, 0], [0.6, 0.14], [0.36, 0.3]], metal(c, undefined, { sides: N })); k.lathe([[0.3, 0.28], [0.42, 0.62], [0.3, 1.12]], lamp('#ffcf6a', undefined, { sides: N })); k.lathe([[0.28, 1.1], [0.5, 1.06], [0.44, 1.22], [0.2, 1.46], [0, 1.5]], metal(c, undefined, { sides: N }));
  for (const q of [-1, 1]) k.add(bar([q * 0.52, 0.12, 0], [q * 0.47, 1.14, 0], 0.045, 0.045, 4), metal(c)); k.add(pipe([[-0.5, 1.1, 0], [-0.44, 1.75, 0], [0, 2.02, 0], [0.44, 1.75, 0], [0.5, 1.1, 0]], 0.04, { sides: 3, step: 0.5 }), metal(STEEL));
}
function paperLantern(k: TrackKit, c: Hex): void {
  k.lathe([[0, 0], [0.3, 0], [0.34, 0.12]], paint(INK, undefined, { sides: N })); for (let i = 0; i < 5; i++) { const r = (j: number): number => 0.3 + 0.36 * Math.sin((j / 5) * Math.PI) ** 0.7; k.lathe([[r(i), 0.12 + i * 0.26], [r(i + 1), 0.12 + (i + 1) * 0.26]], lamp(c, undefined, { sides: 9, id: 0.2 + 0.12 * (i % 2) })); }
  k.lathe([[0.32, 1.4], [0.3, 1.54], [0.2, 1.54]], paint(INK, undefined, { sides: N })); k.add(disc(0.29, N), lamp('#ffe2a0', [0, 1.48, 0], { rot: up })); k.torus(0.16, 0.03, paint(INK, [0, 1.66, 0], { rot: [90, 0, 0], seg: 6, sides: 3 })); decals(k, [[flat(grow(CATHEAD, 0.27)), INK]], [0, 0.78, 0], { R: 0.67 });
}

/** Earthenware: a dark band painted round the belly, a cat's head on it. */
function clay(k: TrackKit, c: Hex, look: number): void {
  const dark = '#5a3040', P: P2[][] = [[[0, 0], [0.26, 0], [0.62, 0.62], [0.6, 1.05], [0.26, 1.42], [0.24, 1.66], [0.38, 1.8], [0.26, 1.78]], [[0, 0], [0.42, 0], [0.62, 0.36], [0.56, 0.86], [0.26, 1.28], [0.3, 1.62], [0.22, 1.6]], [[0, 0], [0.4, 0], [0.7, 0.4], [0.68, 0.8], [0.5, 1.08]]];
  const lip = look === 1 ? (x: number, y: number, z: number): V3 => (y > 1.55 && x > 0.2 ? [x + 0.2, y + 0.07, z] : [x, y, z]) : (x: number, y: number, z: number): V3 => [x, y, z]; // the jug has a spout
  k.add(warp(G.lathe(P[look], { sides: N }), lip), paint(c, undefined, { id: 0.3 })); const [y0, y1, r0, r1] = ([[0.62, 1.05, 0.62, 0.6], [0.36, 0.86, 0.62, 0.56], [0.4, 0.8, 0.7, 0.68]] as const)[look], R = Math.max(r0, r1);
  k.lathe([[r0 + 0.012, y0], [r1 + 0.012, y1]], paint(CREAM, undefined, { sides: N })); k.add(flat(grow(look === 1 ? FISH : CATHEAD, 0.2)), paint(dark, [0, (y0 + y1) / 2 - 0.02, R + 0.02])); for (const a of [70, 140, 220, 290]) k.group({ rot: a }, () => k.add(flat([[-0.16, -0.12], [0, 0.12], [0.16, -0.12]]), paint(dark, [0, (y0 + y1) / 2, R * 0.955 + 0.02])));
  if (look < 2) inside(k, look ? 0.24 : 0.28, look ? 1.575 : 1.755, N);
  if (look === 0) for (const q of [-1, 1]) k.add(pipe([[q * 0.24, 1.6, 0], [q * 0.62, 1.5, 0], [q * 0.56, 1.06, 0]], 0.07, { sides: 4, step: 0.35, caps: false }), paint(c));
  if (look === 1) { k.add(pipe([[-0.26, 1.54, 0], [-0.78, 1.44, 0], [-0.76, 0.86, 0], [-0.54, 0.72, 0]], 0.075, { sides: 4, step: 0.35, caps: false }), paint(c)); }
  if (look === 2) { k.lathe([[0.6, 1.06], [0.54, 1.18], [0, 1.34]], paint(dark, undefined, { sides: N })); ears(k, [0, 1.2, 0], 0.22, 0.32, dark, { inner: CLAY, lite: true }); }
}
/** Enamel, asleep until supper. */
function cookingPot(k: TrackKit, c: Hex): void {
  const on: Turned = [[[0, 0], [0.7, 0], [0.8, 0.12], [0.8, 0.84]], 10]; k.lathe(on[0], gloss(c, undefined, { sides: 10, id: 0.3 })); k.lathe([[0.87, 0.82], [0.87, 0.94], [0.4, 1.14], [0, 1.18]], gloss(c, undefined, { sides: 10, id: 0.6 })); k.lathe([[0.09, 1.14], [0.17, 1.3], [0, 1.36]], gloss(CREAM, undefined, { sides: 6 }));
  for (const q of [-1, 1]) k.box(0.34, 0.11, 0.5, gloss(CREAM, [q * 0.92, 0.6, 0])); ears(k, [0, 0.98, 0.1], 0.5, 0.42, c, { mat: gloss, id: 0.6, tilt: 20, lite: true }); decals(k, face('sleep', { ink: INK, whiskers: false }), [0, 0.44, 0], { on, scale: 0.7 });
}

const PAPER = '#f6e3b4', spiral: P2[] = Array.from({ length: 9 }, (_, i): P2 => { const a = i * 1.15, r = 0.05 + i * 0.018; return [Math.cos(a) * r, Math.sin(a) * r]; });
/** A roll of paper, h high, seen to be rolled up. */
const roll = (k: TrackKit, h: number, r = 0.24): void => { k.cyl(r, h, paint(PAPER, undefined, { sides: 7, id: 0.4 })); k.add(stroke(spiral, 0.04), paint('#a8763f', [0, h + 0.012, 0], { rot: up })); };
/** One: open enough to see that it is a treasure map. Three: tied up with a bow. */
function scrolls(k: TrackKit, c: Hex, n: number): void {
  if (n === 1) {
    for (const q of [-1, 1]) k.group({ at: [q * 0.56, 0, 0] }, () => { k.cyl(0.16, 1.4, paint(PAPER, [0, 0.16, 0], { sides: 7, id: 0.4 })); for (const [y, t] of [[0, 0], [1.72, 180]]) k.lathe([[0, 0], [0.14, 0.02], [0.17, 0.1], [0.07, 0.18]], paint(c, [0, y, 0], { sides: 6, rot: [t, 0, 0] })); });
    k.add(sheet(4, 1, (u, v) => [lerp1(-0.56, 0.56, u), 0.2 + v * 1.32, 0.15 - 0.13 * Math.sin(u * Math.PI)]), sheer('#fff1cc')); const at = (x: number): number => 0.15 - 0.13 * Math.sin((x / 1.12 + 0.5) * Math.PI) + 0.014; const lie = (s: G.Shape): G.Shape => warp(s, (x, y, z) => [x, y, at(x) + z]);
    for (const [x, y] of [[-0.34, 0.46], [-0.24, 0.66], [-0.05, 0.72]]) k.add(lie(flat([[x - 0.05, y - 0.03], [x + 0.04, y - 0.03], [x + 0.05, y + 0.03], [x - 0.04, y + 0.03]])), paint(COCOA)); k.add(lie(flat(grow(FISH, 0.2, 0.24, -0.16, 1.18))), paint('#4f9fb8')); for (const a of [0.8, -0.8]) k.add(lie(flat([[-0.17, -0.035], [0.17, -0.035], [0.17, 0.035], [-0.17, 0.035]].map(([x, y]): P2 => [0.22 + x * Math.cos(a) - y * Math.sin(a), 0.84 + x * Math.sin(a) + y * Math.cos(a)]))), paint(RED, undefined, { id: 0.9 })); return;
  }
  for (const [x, z, h, t] of [[-0.26, 0.12, 1.7, 5], [0.27, 0.14, 1.95, -5], [0.02, -0.3, 1.8, 2]]) k.group({ at: [x, 0, z], rot: [0, x * 100, t] }, () => roll(k, h));
  k.lathe([[0.55, 0.72], [0.57, 0.84], [0.55, 0.96]], gloss(c, [0, 0, -0.02], { sides: 9 })); for (const q of [-1, 1]) { k.extrude([[0, 0.05], [q * 0.18, 0.2], [q * 0.4, 0.2], [q * 0.44, 0.02], [q * 0.36, -0.12], [q * 0.14, -0.08], [0, -0.05]], 0.1, gloss(c, [0, 0.86, 0.6], { rot: [0, q * 10, 0] })); k.add(flat([[q * 0.02, 0], [q * 0.12, 0], [q * 0.34, -0.42], [q * 0.22, -0.4], [q * 0.18, -0.48]]), sheer(c, [0, 0.82, 0.59])); } k.ball(0.1, gloss(c, [0, 0.86, 0.64], { seg: 5 }));
}
const lerp1 = (a: number, b: number, t: number): number => a + (b - a) * t;

const goblet = (jewels: boolean): Look => ({ r: 0.55, h: jewels ? 1.7 : 2, sound: 'metal', colors: [GOLD, GOLD, STEEL], build: (k, c) => {
  const cup: P2[] = [[0, 0], [0.48, 0], [0.46, 0.1], [0.13, 0.26], [0.2, 0.46], [0.11, 0.66], [0.44, 0.96], [0.54, 1.3], [0.5, 1.7], [0.42, 1.68]], on: Turned = [cup.slice(5), N]; k.lathe(cup, metal(c, undefined, { sides: N, id: 0.3 })); k.add(disc(0.44, N), gloss(WHITE, [0, 1.655, 0], { rot: up })); // full of milk
  if (jewels) for (let i = 0; i < 8; i++) { const a = i * 45 + 22.5, big = i % 2 === 0, y = big ? 1.3 : 1.42, r = 0.492; k.group({ at: [Math.sin(a / 57.296) * r, y, Math.cos(a / 57.296) * r], rot: [0, a, 0] }, () => k.lathe([[big ? 0.15 : 0.08, 0], [big ? 0.09 : 0, big ? 0.07 : 0.06], ...(big ? [[0, 0.07]] : []) as P2[]], gloss(big ? JEWELS[(i / 2) % 4] : BUTTER, undefined, { sides: big ? 6 : 4, rot: [90, 0, 0] }))); }
  else { ears(k, [0, 1.6, 0.02], 0.36, 0.4, c, { mat: metal, id: 0.3, tilt: 10, lite: true }); decals(k, face('smug', { ink: COCOA }), [0, 1.24, 0], { on, scale: 0.56, lift: 0.012 }); }
} });

export const LOOKS: Record<KnockName, Look[]> = {
  mug: (['stripes', 'dots', 'face', 'heart', 'plain'] as const).map(mug),
  glass: [glass(WHITE), glass('#ffa42e', true), glass('#ffe57a'), glass('#8fd6f0')],
  plate: [{ r: 0.8, h: 2.05, sound: 'ceramic', colors: GLAZES, build: (k, c) => showPlate(k, c, false) }, { r: 0.8, h: 2.05, sound: 'ceramic', colors: ['#f39a4a', INK, TEAL], build: (k, c) => showPlate(k, c, true) }, { r: 1.2, h: 1.05, sound: 'ceramic', colors: GLAZES, build: cake }],
  bowl: (['cereal', 'soup', 'milk'] as const).map((fill): Look => ({ r: 0.95, h: 0.8, sound: 'ceramic', colors: GLAZES, build: (k, c) => bowlShape(k, c, fill, N) })),
  vase: [0, 1, 2].map((form): Look => ({ r: 0.75, h: [2.3, 2.3, 1.45][form], sound: 'ceramic', colors: form === 2 ? ['#7fb9c9', ROSE, MUSTARD, LEAF] : GLAZES, build: (k, c) => { const h = vaseShape(k, form, c, N); if (form < 2) bunch(k, h, form === 1); } })),
  bottle: ([['wine', 0.66, '#3f8050'], ['milk', 0.8, WHITE], ['soda', 0.85, '#ef7f35'], ['oil', 0.64, '#c9b42f']] as const).map(([kind, z, c]): Look => ({ r: 0.42, h: 2, sound: 'glass', colors: [c], build: (k, t) => k.group({ scale: z }, () => bottleShape(k, kind, t, N)) })),
  jar: [{ r: 0.65, h: 1.25, sound: 'glass', colors: ['#d8344f', '#f08a2c', '#7d3f98'], build: (k, c) => jamShape(k, c, N) }, { r: 0.75, h: 1.55, sound: 'ceramic', colors: ['#f6c65c', '#f0b872'], build: (k, c) => honey(k, c) }],
  book: [0, 1, 2, 3, 4].map(standing),
  plant: LEAFY,
  candle: [{ r: 0.75, h: 2, sound: 'metal', colors: [CREAM, '#ff9f8a', '#ffd06a'], build: (k, c) => { k.lathe([[0, 0], [0.55, 0], [0.85, 0.24], [0.32, 0.12], [0.26, 0.42]], metal(GOLD, undefined, { sides: 9 })); k.torus(0.22, 0.06, metal(GOLD, [1, 0.24, 0], { rot: [90, 0, 0], seg: 7, sides: 3 })); wax(k, [0, 0.2, 0], 0.24, 1.2, c, 6); flameShape(k, [0, 1.46, 0], 0.62, 5); } }, { r: 0.6, h: 1.75, sound: 'soft', colors: ['#e8694f', TEAL, PLUM, CREAM], build: (k, c) => { wax(k, [0, 0, 0], 0.52, 1.15, c, N); flameShape(k, [0, 1.14, 0], 0.68, 5); } }],
  can: [{ r: 0.55, h: 1.45, sound: 'metal', colors: [RED, TEAL, '#5e90dc', LEAF], build: soup }, { r: 0.85, h: 1.3, sound: 'metal', colors: ['#5e90dc', MUSTARD, ROSE], build: tuna }],
  clock: [{ r: 0.72, h: 1.8, sound: 'metal', colors: [RED, TEAL, '#e07f9b', MUSTARD], build: (k, c) => k.group({ scale: 0.74 }, () => clockShape(k, c, 9)) }],
  figurine: (['calm', 'grin', 'sleep'] as const).map((mood, i): Look => ({ r: 0.55, h: 1.6, sound: 'ceramic', colors: [WHITE, INK, '#f39a4a', '#7fb9c9'], build: (k, c) => catFigure(k, c, { size: 1.6, mood, wave: i === 1, collar: i === 1 ? undefined : RED, n: N }) })),
  fruit: ([['apple', [RED, '#a9c94a', '#f0b43c']], ['orange', ['#ff9a2e']], ['pear', ['#b9c93e', '#e3b04a']], ['lemon', ['#ffdc3c']], ['pineapple', ['#f0ac38']]] as const).map(([kind, colors], i): Look => ({ r: i === 4 ? 0.6 : 0.5, h: i === 4 ? 2.2 : 1, sound: 'soft', colors, build: (k, c) => fruitShape(k, kind, c, N) })),
  pencils: [{ r: 0.5, h: 2, sound: 'wood', colors: GLAZES, build: pencils }],
  bauble: [0, 1, 2].map((look): Look => ({ r: 0.6, h: 1.5, sound: 'glass', colors: look === 2 ? ['#f39a4a', INK, CREAM] : [RED, TEAL, PLUM, '#4f9a58', NAVY], build: (k, c) => bauble(k, c, look) })),
  lantern: [{ r: 0.6, h: 2, sound: 'metal', colors: [TEAL, RED, '#5a6480'], build: stormLantern }, { r: 0.66, h: 1.8, sound: 'paper', colors: ['#f25a3e', '#ffb03a', '#ff8fa0'], build: paperLantern }],
  pot: [...[0, 1, 2].map((look): Look => ({ r: 0.7, h: [1.8, 1.62, 1.5][look], sound: 'ceramic', colors: [CLAY, '#c96a3e', '#e0a25c'], build: (k, c) => clay(k, c, look) })), { r: 0.9, h: 1.4, sound: 'metal', colors: [TEAL, RED, MUSTARD], build: cookingPot, rare: true }],
  scroll: [{ r: 0.6, h: 1.72, sound: 'paper', colors: [RED, TEAL, PLUM], build: (k, c) => scrolls(k, c, 1) }, { r: 0.65, h: 1.9, sound: 'paper', colors: [RED, TEAL, PLUM], build: (k, c) => scrolls(k, c, 3) }],
  goblet: [goblet(false), goblet(true)],
};

/** Honey with a dipper in it and a piece of comb for a label. */
function honey(k: TrackKit, c: Hex): void {
  const on: Turned = [[[0, 0], [0.5, 0], [0.74, 0.32], [0.73, 0.76], [0.54, 1.06]], N], amber = '#f28c1c'; k.lathe(on[0], gloss(c, undefined, { sides: N })); k.add(runny(on, 1.03, 0.84, [[-34, 27, 0.32], [172, 30, 0.26]], 0.04), gloss(amber, undefined, { id: 0.4 })); k.lathe([[0.6, 1.0], [0.42, 1.17], [0, 1.2]], gloss(amber, undefined, { sides: N, id: 0.4 }));
  k.group({ at: [0.1, 1.1, 0], rot: [-12, 0, -20] }, () => { k.add(bar([0, -0.1, 0], [0, 0.42, 0], 0.045, 0.045, 4), paint(WOOD)); k.lathe([[0.05, 0.38], [0.17, 0.46], [0.17, 0.66], [0, 0.76]], paint(OAK, undefined, { sides: 6 })); });
  decals(k, [[0.15, 0.13], [-0.13, 0.13], [0.01, -0.11]].map(([x, y]): [G.Shape, Hex, number] => [flat(Array.from({ length: 6 }, (_, i): P2 => [x + 0.02 + Math.sin(i * 1.0472) * 0.145, y + Math.cos(i * 1.0472) * 0.145])), BUTTER, x + 0.5]), [0, 0.44, 0], { on, lift: 0.018 });
}
function pencils(k: TrackKit, c: Hex): void {
  k.lathe([[0, 0], [0.4, 0], [0.45, 0.96], [0.37, 0.96], [0.35, 0.5], [0, 0.5]], gloss(c, undefined, { sides: N })); k.lathe([[0.425, 0.3], [0.45, 0.62]], gloss(CREAM, undefined, { sides: N })); k.add(flat(grow(HEART, 0.13)), paint(c, [0, 0.46, 0.452]));
  for (const [x, z, h, t] of [[-0.22, 0.08, 1.75, RED], [0.2, 0.12, 1.55, '#ffc23a'], [0.05, -0.22, 1.95, '#4f9fd0'], [-0.04, 0.2, 1.4, LEAF]] as [number, number, number, Hex][]) {
    const tip: V3 = [x * 1.5, h, z * 1.5], b: V3 = [x * 0.6, 0.45, z * 0.6], d = (l: number): V3 => [tip[0] + (tip[0] - b[0]) * l, tip[1] + (tip[1] - b[1]) * l, tip[2] + (tip[2] - b[2]) * l]; k.add(bar(b, tip, 0.085, 0.085, 5, true), paint(t)); k.add(bar(tip, d(0.18), 0.085, 0.002, 5, true), paint(OAK)); k.add(bar(d(0.12), d(0.19), 0.036, 0.002, 4, true), paint(t));
  }
}

export interface KnockOpts { look?: number; color?: Hex; rot?: number; scale?: number; seed?: number }

/** Puts something on an edge, where it does not belong. See the list on top for the looks. */
export function knock(k: TrackKit, name: KnockName, at: V3, o: KnockOpts = {}): void {
  const s = seedOf(k, at, o), looks = LOOKS[name], common = looks.filter((l) => !l.rare).length, look = o.look === undefined ? s % common : o.look % looks.length, L = looks[look], c = o.color ?? vary(L.colors, s, 1), id = `${name}-${look}-${c}`;
  if (!k.hasKnock(id)) { ready(k); k.knockKind(id, { build: () => L.build(k, c), radius: L.r, height: L.h, sound: L.sound }); } k.knock(id, at, { rot: o.rot, scale: o.scale });
}

/** A row nobody could walk past: `count` things between two points, evenly but not neatly, never the same one twice running. */
export function knockRow(k: TrackKit, names: readonly KnockName[], from: V3, to: V3, count: number, o: { rot?: number; scale?: number; seed?: number } = {}): void {
  const r = new Rng(seedOf(k, from, o) + count), d: V3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], len = Math.hypot(d[0], d[2]) || 1, front = o.rot ?? (Math.atan2(-d[2], d[0]) * 180) / Math.PI; let last = -1;
  for (let i = 0; i < count; i++) {
    let n = r.int(0, names.length - 1); if (n === last && names.length > 1) n = (n + 1) % names.length; last = n; const t = (i + 0.5 + r.range(-0.2, 0.2)) / count, side = r.range(-0.14, 0.14);
    knock(k, names[n], [from[0] + d[0] * t - (d[2] / len) * side, from[1] + d[1] * t, from[2] + d[2] * t + (d[0] / len) * side], { rot: front + r.range(-24, 24), scale: (o.scale ?? 1) * r.range(0.92, 1.12), seed: r.int(0, 9999) });
  }
}
