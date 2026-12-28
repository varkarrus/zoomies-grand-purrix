// Cardboard Kingdom, the city: Main Street and its houses, the roofs, the telephone wire, what is behind the scenery, and the kitchen-roll tubes.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { footing, round } from './tube_ends.ts';
import type { Footing } from './tube_ends.ts';
import { arc, BLUE, BROWN, CREAM, ease, GREEN, inRoll, INK, mix, NAVY, ORANGE, paint, patch, penned, PINK, type Pt, PURPLE, RAD, RED, sat, sticker, strut, tape, TEAL, tree, wayUp, WHITE, YELLOW } from './cardboard_set.ts';

// ------------------------------------------------------------------------------------------------------ Main Street

export function mainStreet(k: TrackKit): void {
  const line: Pt[] = [{ p: [0, 0, -122], w: 9 }, { p: [0, 0, -60], w: 9 }, { p: [0, 0, 0], w: 8.5 }, { p: [0, 0, 60], w: 8 }, ...arc(-30, 102, 30, 0, -90, 0, 0, 8, 8)];
  penned(k, k.road(line, { mat: 'road', side: 'flute', thick: 0.32, curb: 'tape', curbH: 0.06, curbW: 0.9 }).frames);
  // pavements, one box high enough to feel and low enough to hop
  for (const s of [-1, 1]) for (const [a, b] of s > 0 ? [[-102, 108]] : [[-16, 31]]) k.box(4.6, 0.55, b - a, { mat: 'pave', at: [s * 11, -0.4, (a + b) / 2] });
  k.deco(() => {
    for (let z = -112; z < 96; z += 9) if (Math.abs(z) > 6) tape(k, [0, 0.01, z], 0.75, 4.6);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) k.box(2.8, 0.09, 1.5, paint((i + j) & 1 ? INK : WHITE, [-7.1 + i * 2.84, 0.01, j * 1.5 - 0.75]));
    for (const z of [30, 34]) for (let i = 0; i < 6; i++) k.box(1.3, 0.05, 3.4, paint(CREAM, [-6.6 + i * 2.65, 0.01, z - 1])); // a zebra crossing. The zebra is on holiday
  });
}

/** Two pencils hold up the banner. Everybody passes it twice, so it says both. */
export function startArch(k: TrackKit, back = false): void {
  for (const s of [-1, 1]) k.group({ at: [s * 10.8, -0.4, 1.5], rot: [0, 0, s * 2.5] }, () => { k.cyl(1.15, 17, { mat: 'paint', tint: s > 0 ? RED : BLUE, sides: 6 }); k.cone(1.15, 2.6, paint('#f3d3a2', [0, 17, 0], { sides: 6 })); k.cone(0.45, 1.05, paint(s > 0 ? RED : BLUE, [0, 18.6, 0], { sides: 6 })); });
  k.box(20.6, 5, 0.3, { mat: 'paper', at: [0, 10.6, 1.5], solid: false }); for (const s of [-1, 1]) tape(k, [s * 9.9, 13.2, 1.3], 1.4, 5, [90, 0, s * 20]);
  if (back) { k.sign({ at: [0, 13.1, 1.7], size: [16.6, 4], text: 'HSINNIF dna TRATS', font: 'hand', fg: INK }); k.sign({ at: [0, 13.1, 1.3], rot: 180, size: [19, 4.4], text: 'THIS USED TO BE THE WAY', font: 'hand', fg: RED }); return; }
  k.sign({ at: [0, 13.1, 1.3], rot: 180, size: [19.4, 4.7], text: 'START and FINNISH', font: 'hand', fg: INK }); k.sign({ at: [0, 13.1, 1.7], size: [19, 4.4], text: 'YOO ARE GOWING RONG WAY', font: 'hand', fg: RED });
}

type Roof = 'carton' | 'flaps' | 'lid' | 'eggs' | 'tissue' | 'none';
export interface House { w: number; h: number; c: string; roof: Roof; name?: string; bg?: string; /** On the roof of a carton. */ note?: string; d?: number }
const flap = (k: TrackKit, w: number, l: number, at: V3, pitch: number, yaw: number, tint: string): void => k.group({ at, rot: yaw }, () => k.group({ rot: [pitch, 0, 0] }, () => { k.box(w, 0.35, l, { mat: 'cardPlain', tint, at: [0, 0, l / 2] }); }));

/** Any box will do for a house once it has windows. Front faces +z of its turn; the ground floor is a shop. */
export function house(k: TrackKit, at: V3, rot: number, o: House): void {
  const { w, h, c } = o, d = o.d ?? 15, f = d / 2;
  k.group({ at, rot }, () => {
    k.box(w, h + 0.4, d, { mat: 'house', tint: c, at: [0, -0.4, 0], top: 'card' });
    if (o.roof === 'carton') { k.prism(d, 5.4, w, { mat: 'paint', tint: CREAM, at: [0, h, 0], rot: 90 }); k.box(w, 1.7, 0.6, paint(CREAM, [0, h + 4.6, 0])); if (o.note) k.sign({ at: [0, h + 2.75, d / 4 + 0.08], rot: [Math.atan2(5.4, f) / RAD - 90, 0, 0], size: [w - 3, 6.4], text: o.note, font: 'hand', fg: BLUE }); }
    if (o.roof === 'flaps') { flap(k, w - 0.4, 5.6, [0, h - 0.1, f], 34, 0, '#ffe9c4'); flap(k, w - 0.4, 5.6, [0, h - 0.1, -f], 20, 180, '#ffe9c4'); flap(k, d - 0.4, 4.6, [w / 2, h - 0.1, 0], -24, 90, '#ffe9c4'); flap(k, d - 0.4, 4.6, [-w / 2, h - 0.1, 0], 50, -90, '#ffe9c4'); }
    if (o.roof === 'lid') k.box(w + 1.3, 3, d + 1.3, { mat: 'paint', tint: CREAM, at: [0, h - 2.4, 0] });
    if (o.roof === 'eggs') { k.box(w + 0.6, 0.6, d + 0.6, paint('#a79cb4', [0, h, 0])); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.cone(2.1, 3, paint('#b5abc2', [(i - 1.5) * (w / 4), h + 0.6, (j - 1) * (d / 3)], { sides: 7, r2: 0.5, flat: true })); }
    if (o.roof === 'tissue') { k.box(w * 0.5, 0.2, 3, paint(INK, [0, h + 0.02, 0])); k.cone(2.6, 5.4, { mat: 'sheet', at: [0.4, h - 0.6, 0], sides: 5, rot: [6, 20, 9] }); k.cone(2, 3.6, { mat: 'sheet', at: [-1.7, h - 0.3, 0.3], sides: 5, rot: [-8, 50, 26] }); }
    if (!o.name) return;
    k.deco(() => {
      k.box(w + 0.3, 0.5, 0.5, paint(CREAM, [0, 4.4, f + 0.1])); k.box(2.7, 3.9, 0.24, paint('#5a3b2a', [w * 0.27, 0, f])); k.cyl(0.24, 0.2, paint(YELLOW, [w * 0.27 - 0.9, 1.8, f + 0.15], { rot: [90, 0, 0], sides: 8 })); k.box(w * 0.42, 2.7, 0.2, paint('#bfe4f0', [-w * 0.18, 0.9, f])); k.box(w * 0.46, 0.4, 0.5, paint(CREAM, [-w * 0.18, 0.6, f + 0.1]));
      k.box(w * 0.5, 0.2, 2.6, { mat: 'stripes', at: [-w * 0.18, 3.5, f + 1.1], rot: [24, 0, 0] });
    });
    k.sign({ at: [0, 6.3, f + 0.35], size: [Math.min(w - 2, o.name.length * 1.45 + 2.4), 2.9], text: o.name, font: 'hand', fg: INK, bg: o.bg ?? CREAM, border: INK });
  });
}

const STREET: [number, number, House][] = [ // side, z
  [1, 98, { w: 18, h: 24, c: PURPLE, roof: 'flaps', name: 'LIBERY', bg: '#ffe27a' }], [1, 77, { w: 20, h: 28, c: PINK, roof: 'carton', name: 'MILK BAR' }], [1, 56, { w: 18, h: 19, c: GREEN, roof: 'eggs', name: 'HOSPITTLE', bg: '#ffd0d0' }], [1, 36, { w: 18, h: 26, c: YELLOW, roof: 'flaps', name: 'BANC' }], [1, 16, { w: 18, h: 17, c: BLUE, roof: 'lid', name: 'SHOO SHOP', bg: '#ffe27a' }], [1, -4, { w: 18, h: 22, c: RED, roof: 'tissue', name: 'POLEES', bg: '#bfe4f0' }],
  [1, -27, { w: 20, h: 15, c: TEAL, roof: 'lid', name: 'FISH AND FISH' }], [1, -50, { w: 20, h: 19, c: ORANGE, roof: 'carton', name: 'MILC 2', note: 'best befor\nyestiday' }], [1, -72, { w: 18, h: 12, c: '#f3c7d8', roof: 'eggs', name: 'SWEETYS', bg: '#ffe27a' }], [1, -93, { w: 18, h: 16, c: BLUE, roof: 'flaps', name: 'TOYS', bg: '#ffd0d0' }],
  [-1, -5, { w: 23, h: 24, c: YELLOW, roof: 'flaps', name: 'KORN FLEAS', bg: '#ffd0d0' }], [-1, 15, { w: 16, h: 18, c: ORANGE, roof: 'tissue', name: 'PIZZAA' }],
];
export function houses(k: TrackKit): void {
  for (const [s, z, o] of STREET) house(k, [s * 21, 0, z], s * -90, o);
  house(k, [-38, 0, 63], 82, { w: 17, h: 14, c: GREEN, roof: 'lid', name: 'KAT SKOOL' });
  sticker(k, [-21, 16.4, -16.9], 180, 5.4, 'NOW WITH\nMORE FLEAS', RED, WHITE); for (const [z, y, roll] of [[-13.25, 19.1, 180], [26.75, 21.6, 90], [66.75, 25.2, -90]]) wayUp(k, [21, y, z], 180, roll);
  // downtown, for looking at from the wire and from the air
  for (const [x, z, r, o] of [[-56, 74, 172, { w: 15, h: 21, c: TEAL, roof: 'carton' }], [-78, 78, 184, { w: 17, h: 15, c: RED, roof: 'eggs' }], [-101, 80, 176, { w: 14, h: 25, c: YELLOW, roof: 'flaps' }], [-122, 78, 190, { w: 16, h: 13, c: PURPLE, roof: 'lid' }], [-143, 74, 178, { w: 14, h: 18, c: PINK, roof: 'tissue' }], [-132, 60, 172, { w: 12, h: 8, c: ORANGE, roof: 'eggs' }]] as [number, number, number, House][]) house(k, [x, 0, z], r, o);
  // the two towers everybody can point at: a roll of toilet paper and two jam jars in a party hat
  k.group({ at: [-66, -0.4, 60] }, () => { k.cyl(5.6, 13, { mat: 'paper', sides: 20 }); k.cyl(2.2, 13.1, { mat: 'cardPlain', sides: 12 }); k.cone(5, 11, { mat: 'gift', at: [0, 13, 0], sides: 16 }); k.ball(1, { mat: 'cotton', at: [0, 24, 0], seg: 8 }); });
  // drinking-straw lamp posts, bottle-cap shades
  for (const s of [-1, 1]) for (const z of s > 0 ? [-84, -38, 6, 46, 88] : [4, 22]) k.group({ at: [s * 12.4, 0.1, z], rot: s > 0 ? -90 : 90 }, () => { k.add(G.tube([[0, 0, 0], [0, 7.4, 0], [0, 8.6, 0.8], [0, 9, 2.6]], 0.3, { sides: 6, step: 1.2 }), { mat: 'stripes' }); k.lathe([[1.15, 0], [0.95, 0.5], [0, 0.6]], paint(YELLOW, [0, 8.5, 2.7], { sides: 11 })); k.ball(0.5, { mat: 'lamp', at: [0, 8.45, 2.7], seg: 7, solid: false }); });
}

/** Paper flags across the street: they tell you how fast you are going. */
export function bunting(k: TrackKit): void {
  const C = [RED, YELLOW, BLUE, GREEN, PINK]; k.deco(() => { for (const [z, y] of [[-60, 15], [-20, 14], [25, 16], [46, 15], [67, 16], [88, 17]]) {
    const at = (u: number): V3 => [mix(-14, 14, u), y - 3.4 * (1 - (2 * u - 1) ** 2), z + Math.sin(u * 5) * 0.3]; k.add(G.tube([0, 0.25, 0.5, 0.75, 1].map(at), 0.06, { sides: 4 }), paint(CREAM, [0, 0, 0]));
    for (let i = 0; i < 11; i++) { const [a, b, c] = at((i + 0.5) / 11), [d, e] = at((i + 0.85) / 11); k.quad([a - 0.8, b, c], [a, b - 2.1, c + 0.1], [d, e, c], [a, b - 0.02, c], { mat: 'sheet', tint: C[i % 5] }); }
    if (z < 26) k.cyl(0.3, y + 0.4, { mat: 'stick', at: [-14, -0.4, z], sides: 6 });
  } });
}

// ------------------------------------------------------------------------------------------------------ up on the roofs, and the wire

/** Up from the street in two good leaps: the bus at the kerb, long enough for a cat with a flying start, then the bus station. Its far end is a springboard: run off it and the wire is under your paws. */
export const BUS = { x: -14.8, z: 56, yaw: -14, l: 24.6, top: 4.6 }, STATION = { x: -23, z: 83.5, yaw: -40, l: 17.4, top: 8.6 };
export const WIRE: V3[] = [[-33.6, 8.65, 95.7], [-40, 8.8, 101.6], [-47, 9.5, 107.6], [-56, 11.2, 112.4], [-67, 13.6, 115], [-84, 16, 115], [-103, 19.6, 114.6], [-117, 22.2, 119.6], [-129, 23.4, 128.6], [-138, 23.4, 135.6]];
/** `wire` = where the telephone wire hangs, if it hangs differently. */
export function roofs(k: TrackKit, wire = WIRE): void {
  k.wedge(5.2, 3.5, 11, { mat: 'card', at: [-11.4, -0.4, 35.5] }); k.sign({ at: [-8.7, 0.7, 37.4], rot: 90, size: [5, 1.5], text: wire === WIRE ? 'UP' : 'NOT UP', icon: wire === WIRE ? 'arrow' : undefined, font: 'hand', fg: RED }); // the flap of somebody's parcel
  k.group({ at: [BUS.x, 0, BUS.z], rot: BUS.yaw }, () => {
    const { l, top: t } = BUS; k.box(11, t, l, { mat: 'match', at: [0, 0, 0], top: 'card' }); k.box(11.1, 0.3, l + 0.1, paint(CREAM, [0, 2.2, 0], { solid: false }));
    k.deco(() => { for (const s of [-1, 1]) for (const z of [-8, 7.4]) { k.cyl(1.35, 0.5, paint('#4a4038', [s * 5.4, 0.95, z], { rot: [0, 0, 90], sides: 14 })); k.cyl(0.6, 0.6, paint(YELLOW, [s * 5.4, 0.95, z], { rot: [0, 0, 90], sides: 8 })); } for (let i = 0; i < 6; i++) k.box(0.2, 1.5, 2.9, paint('#bfe4f0', [5.5, 2.7, -9.6 + i * 3.8])); for (const x of [-3.6, 3.6]) k.cyl(0.55, 0.3, paint(YELLOW, [x, 1.4, l / 2], { rot: [90, 0, 0], sides: 10 })); });
    k.sign({ at: [5.6, 1.35, -0.4], rot: 90, size: [11, 1.7], text: 'BUS NUMBER 1', font: 'hand', fg: WHITE });
  });
  k.group({ at: [STATION.x, 0, STATION.z], rot: STATION.yaw }, () => {
    const { l, top: t } = STATION; k.box(16, 1.2, l, { mat: 'card', at: [0, t - 1.2, 0] }); for (const x of [-7.4, 7.4]) for (const z of [-8, 8]) k.box(1.1, t - 0.8, 1.1, { mat: 'stick', at: [x, -0.4, z] }); k.box(3.4, 0.4, 8.5, { mat: 'stick', at: [0, t - 0.36, l / 2 + 2.7] });
    k.sign({ at: [8.1, t - 0.4, 0], rot: 90, size: [15, 2.4], text: 'BUS STASHUN', font: 'hand', fg: WHITE, bg: NAVY, border: INK }); k.sign({ at: [0, t - 2.9, -l / 2 - 0.1], rot: 180, size: [9.5, 2.8], text: 'BEHIND THE SEENERY', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); for (const x of [-4, 4]) k.box(0.5, 1.6, 0.1, { mat: 'tape', at: [x, t - 1.9, -l / 2 - 0.14], rot: [0, 0, x], solid: false }); // below the edge: up there somebody is always landing
  });
  k.rail(wire, { mat: 'twine', r: 0.24 });
  // telephone poles stand beside the wire and hold it from below on a paper cup
  for (const [[x, y, z], s] of [[wire[4], -0.8], [wire[5], -1.15], [wire[6], 1]] as [V3, number][]) k.group({ at: [x, 0, z], scale: [1, 1, s] }, () => { k.box(1, y + 2, 1, { mat: 'stick', at: [0, -0.4, -5.6] }); k.box(0.7, 0.7, 7.4, { mat: 'stick', at: [0, y - 2.1, -2.8], solid: false }); for (const q of [0, -3.4]) k.cyl(0.85, 1.7, { mat: 'paint', tint: q ? BLUE : RED, at: [0, y - 1.75, q], r2: 0.6, sides: 10, solid: false }); });
  k.deco(() => k.add(G.tube([[-84, 16.1, 111.6], [-94, 16.6, 111.2], [-103, 19.7, 111.2], [-112, 15.4, 100], [-121, 13.3, 84.6]], 0.08, { sides: 4 }), paint(INK, [0, 0, 0]))); // the other line goes to a house downtown
}

// ------------------------------------------------------------------------------------------------------ behind the scenery

export const BACKWAY: Pt[] = [[-8.5, 70], [-13.5, 75.5], [-20, 82.3], [-26, 88], [-33.5, 95.6], [-42, 102.2], [-53, 107.4], [-66, 110.6], [-84, 114], [-98, 121], [-108, 130]].map(([x, z], i) => ({ p: [x, 0.02, z] as V3, w: i < 3 ? 4.4 : 5.6 }));
const BACK = G.curve(BACKWAY, { step: 1 }), backAt = (s: number): Frame => BACK.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
/** A spot `s` along that way and `d` beyond its right-hand edge. */
export const behind = (s: number, d: number, y: number): V3 => { const f = backAt(s), w = f.w + 0.35 + d; return [f.pos.x + f.right.x * w, y, f.pos.z + f.right.z * w]; };
/** From here to there stands the scratcher: after the bus station, up to where the kick off it leads into the cup. */
const SKRACH = [31, 77];
/** Half the town is one board thick. From in front it is a town; the short cut goes along the other side. */
/** `back` = the scratcher is announced at its other end, and there is no flat where the houses come down in the last lap. */
export function backstage(k: TrackKit, back = false): void {
  k.road(back ? [...BACKWAY].reverse() : BACKWAY, { mat: 'news', thick: 0.34 }); // the news is printed for whoever comes along
  // painted side away from the route; on the back it says what it is
  const flat = (o: [number, number][], tint: string, note: string, y: number): void => { k.extrude(o, 0.3, { mat: 'house', tint, at: [0, 0, 0.2] }); k.extrude(o, 0.35, { mat: 'card', at: [0, 0, -0.14] }); if (note) k.sign({ at: [0, y, -0.36], rot: 180, size: [9.5, 4.4], text: note, font: 'hand', fg: '#5a4636' }); };
  const flats = ([[-96, 106.5, 26, [[-8, 0], [8, 0], [8, 10], [-8, 16]], GREEN, 'THIS WAY UP\n(i think)'], [-111.5, 116, 42, [[-7, 0], [7, 0], [7, 14], [0, 20], [-7, 14]], RED, 'GLOO HEER']] as [number, number, number, [number, number][], string, string][]); (back ? flats.slice(0, 1) : flats).forEach(([x, z, yaw, o, tint, note], i) => k.group({ at: [x, -0.4, z], rot: 180 + yaw }, () => {
    flat(o, tint, note, 6.4); for (const s of [-1, 1]) { k.box(0.9, 11.6, 0.35, { mat: 'stick', at: [s * 4.4, 0, -5.4], rot: [27, 0, 0], solid: false }); tape(k, [s * 4.4, 10.2, -0.45], 2.6, 1.6, [90, 0, 12 * s]); } k.box(3, 1.6, 1.6, paint(i ? RED : YELLOW, [0, 0, -1.4], { round: 0.2, solid: false }));
  }));
  // the back of a whole terrace, where the paper has come off: the corrugation makes the best scratcher in town. Run along it, kick off at the end, and the cup is straight ahead
  const [s0, s1] = SKRACH, yaw = (s: number): number => { const f = backAt(s); return Math.atan2(f.right.x, f.right.z) / RAD; };
  k.sweep(Array.from({ length: 13 }, (_, i) => ({ p: behind(s0 + ((s1 - s0) * i) / 12, 0, 0) })), () => [[0, -0.4], [0, 8], [0.5, 8], [0.5, -0.4]], { mat: 'skratch', caps: true });
  const L = (s1 - s0) / 4, h = L / 2 + 0.1, roofs: [number, number][][] = [[[-h, 0], [h, 0], [h, 9.4], [-h, 9.4]], [[-h, 0], [h, 0], [h, 13.6], [0, 17], [-h, 13.6]], [[-h, 0], [h, 0], [h, 13.4], [3, 13.4], [3, 18.6], [-1.6, 18.6], [-1.6, 13.4], [-h, 13.4]], [[-h, 0], [h, 0], [h, 17.4], [-h, 13.6]]]; // the first is low, because over it hangs the string with everybody who comes that way
  roofs.forEach((o, i) => { const s = s0 + L * (i + 0.5); k.group({ at: behind(s, 1.05, -0.4), rot: yaw(s) }, () => { flat(o, [ORANGE, BLUE, PINK, YELLOW][i], ['', 'BAK of HOUS\n(NOT finnishd)', 'mums box\nDO NOT CUT', 'dont tell enywun'][i], 11); if (i) for (const e of [-1, 1]) tape(k, [e * (h - 1.2), 9.6, -0.42], 2.2, 1.4, [90, 0, 9 * e]); }); });
  { const f = backAt(back ? s1 + 3 : s0 + 13), w = -f.w - 4.4, at = (d: number, y: number): V3 => [f.pos.x + f.right.x * (w + d), y, f.pos.z + f.right.z * (w + d)]; k.sign({ at: at(0, 3.6), rot: Math.atan2(-f.tan.x, -f.tan.z) / RAD + (back ? 180 : 0), size: [7.8, 2.7], text: 'SKRACHER', icon: back ? 'arrowL' : 'arrowR', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, at(0.2, -0.4), at(-0.1, 4.8), 0.7, 0.3); }
  k.kibble([[9, 3.4], [17, 4.4], [25, 4.6], [33, 4.4]].map(([s, y]) => behind(s0 + s, -0.9, y)), 4, 0);
}

// ------------------------------------------------------------------------------------------------------ kitchen rolls

export const TUBE = { r: 8, z: 132, a0: -30, a1: -92, cup0: -103, cup1: -123, bend: [-170, 124.1, 28] as const, out: 88, y1: 5, y2: 9 };

/** Cross-section of a roll that is slit open and pressed flat (`k` = 0) or closed (`k` = 1), measured from its floor. `half` = width when flat. */
export function slit(R: number, k: number, half: number, n = 29): [number, number][] {
  const L = mix(half, Math.PI * R, k), c = Math.max(1e-4, k / R);
  return Array.from({ length: n + 1 }, (_, i) => { const l = ((i / n) * 2 - 1) * L; return k < 0.004 ? [l, 0] : [Math.sin(l * c) / c, (1 - Math.cos(l * c)) / c]; });
}
/** The same line, one board thickness further out. */
const outside = (P: [number, number][], t = 0.45): [number, number][] => P.map((p, i): [number, number] => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] + (dy / l) * t, p[1] - (dx / l) * t]; }).reverse();

/** One roll along `pts` (its floor). `shut(s)` says how closed it is along the way, `grip` where paws stick to the walls. */
export function roll(k: TrackKit, pts: Pt[], shut: (s: number, L: number) => number, grip: (s: number, L: number) => boolean, mat = 'tube', foot?: (L: number) => Footing): Road {
  const F = G.curve(pts, { step: 1.5 }), L = F[F.length - 1].s, P = (f: Frame) => slit(TUBE.r, shut(f.s, L), f.w);
  let i = 0; while (i < F.length - 1) { const g = grip((F[i].s + F[i + 1].s) / 2, L); let j = i + 1; while (j < F.length - 1 && grip((F[j].s + F[j + 1].s) / 2, L) === g) j++; k.add(G.sweep(F.slice(i, j + 1), P, { smooth: true }), { mat, surf: g ? 'sticky' : 'slick', id: 0.31 }); i = j; }
  k.add(G.sweep(F, (f) => outside(P(f)), { smooth: true }), { mat: 'roll', id: 0.52 }); if (foot) footing(k, round(F, TUBE.r), foot(L));
  return k.curve(pts);
}

/** `back` = without the cup (somebody has stepped on it, see cardboard_back_road.ts), and with everything there is to read turned round. */
export function tubes(k: TrackKit, back = false): { a: Road; b: Road } {
  const { r, z, a0, a1, cup0, cup1, bend: [cx, cz, cr], out, y1, y2 } = TUBE;
  const a = roll(k, [{ p: [a0, 0, z], w: 8 }, { p: [-44, 0, z], w: 8 }, { p: [-66, 2.2, z], w: 8 }, { p: [-84, y1 - 0.4, z], w: 8 }, { p: [a1, y1, z], w: 8 }], (s) => ease(s / 17), (s, L) => (back ? s > 34 : s > 9 && L - s > 32), 'tube', (L) => (back ? { from: 34, to: 3 } : { from: L - 32, to: L }));
  // a paper cup without a bottom catches whoever crosses the gap, at any height
  const mouth = 14, axis = y1 + r, prof = (R: number): [number, number][] => Array.from({ length: 30 }, (_, i) => { const t = ((i / 29) * 2 - 1) * Math.PI; return [Math.sin(t) * R, -Math.cos(t) * R]; }); const Rat = (f: Frame) => mix(mouth, r, sat(f.s / (cup0 - cup1)));
  const line: Pt[] = [{ p: [cup0, axis, z] }, { p: [(cup0 + cup1) / 2, axis, z] }, { p: [cup1, axis, z] }];
  if (!back) { k.sweep(line, (f) => prof(Rat(f)), { mat: 'cup', surf: 'sticky' }); k.sweep(line, (f) => prof(Rat(f) + 0.4).reverse(), { mat: 'cup', surf: 'slick' }); // its bead has been trodden flat where the way behind the houses comes in
  k.add(G.tube(Array.from({ length: 48 }, (_, i): V3 => { const t = (i / 48) * Math.PI * 2; return [cup0, axis - Math.cos(t) * (mouth + 0.2), z + Math.sin(t) * (mouth + 0.2)]; }), (u) => mix(0.09, 0.55, sat((Math.abs((u > 0.5 ? u - 1 : u) * 360 + 27) - 32) / 8)), { sides: 8, closed: true, step: 1.8 }), paint(WHITE, [0, 0, 0], { solid: false })); }
  const b = roll(k, [...arc(cup1, z + 30, 30, -90, -55, y1, 5.6, 8, 4), ...arc(cx, cz, cr, -55, -180, 6.2, y2, 8, 9), { p: [cx - cr, y2, out], w: 8 }], (s, L) => ease((L - s - 1) / 14), (s, L) => (back ? s > 50 : L - s > 50), 'sea', (L) => (back ? { from: 50, to: 1 } : { from: L - 50, to: L - 2 }));
  // stars and hearts cut out of the walls: daylight comes through
  const star = Array.from({ length: 10 }, (_, i): [number, number] => { const t = (i / 10) * Math.PI * 2, q = i & 1 ? 0.62 : 1.45; return [Math.sin(t) * q, Math.cos(t) * q]; });
  k.deco(() => { for (const [R, from, to] of [[a, 20, a.length - 4], [b, 4, b.length - 26]] as [Road, number, number][]) for (let s = from, i = 0; s < to; s += 6.5, i++) { const f = R.at(s), q = inRoll(f, r, [118, -142, 86, -96, 152, -118][i % 6], 0.06); k.group(q, () => { k.extrude(star, 0.05, { mat: 'lamp', rot: [-90, i * 25, 0], tint: i % 3 ? '#fff3c4' : '#ffd9e6' }); k.cyl(1.05, 9, { mat: 'beam', r2: 2.7, sides: 12, open: true, at: [0, 0.05, 0], rot: [((i * 5) % 3) * 9 - 9, 0, 0] }); }); } });
  // and somebody has hung up the lights from the tree
  k.deco(() => { const C = ['#ff7a6a', '#ffd45a', '#7fd0ff', '#9be27a', '#ff9ad0']; for (const [R, from, to] of [[a, 16, a.length - 2], [b, 2, b.length - 17]] as [Road, number, number][]) { const at = (s: number, i: number): V3 => inRoll(R.at(s), r, 180 + 34 * Math.sin(s * 0.16), i & 1 ? 1 : 0.25).at, P: V3[] = []; for (let s = from, i = 0; s < to; s += 2.4, i++) { P.push(at(s, i)); if (i & 1) { const [x, y, z2] = at(s, 1); k.ball(0.36, { mat: 'lamp', tint: C[((i - 1) / 2) % 5], at: [x, y - 0.3, z2], seg: 6 }); } } k.add(G.tube(P, 0.07, { sides: 4, step: 1.4 }), paint('#2f6a44')); } });
  for (const [R, s, c] of [[a, 40, '#ffc46a'], [b, 40, '#a8f0ff'], [b, 78, '#fff0c8']] as [Road, number, string][]) { const f = R.at(s); k.light([f.pos.x, f.pos.y + 11, f.pos.z], c, { intensity: 0.9, radius: 20 }); }
  // somebody came through here with wet feet: up one wall, over the ceiling, down the other
  k.prop('print', () => { k.cyl(0.62, 0.05, { mat: 'paint', tint: '#ee5f9c', sides: 10 }); for (const [x, y] of [[-0.78, 0.45], [-0.3, 0.98], [0.3, 0.98], [0.78, 0.45]]) k.cyl(0.27, 0.05, { mat: 'paint', tint: '#ee5f9c', at: [x, 0, y], sides: 7 }); }, { shadow: false });
  for (let i = 0; i < 40; i++) { const f = b.at(4 + i * 2.7), q = inRoll(f, r, 14 + i * 8.6 + (i & 1 ? 5 : -5), 0.02); k.place('print', { ...q, solid: false }); }
  k.deco(() => { for (const [R, from] of [[a, 15], [b, 3]] as [Road, number][]) for (let s = from; s < R.length - 12; s += 9) k.box(0.7, 0.05, 4.4, { mat: 'tape', ...inRoll(R.at(s), r, 0, 0.03) }); });
  // an echo, for those who cannot wait for one
  for (const [R, s, text, size] of (back ? [[a, 40, 'PLEEZ SHOWT', [9.6, 3]], [b, 106, 'SEE FOR SAIL', [10.4, 3]], [b, 76, '! OCE', [9, 4.4]], [b, 58, 'oce', [6.6, 3.3]], [b, 40, 'oce', [4.6, 2.3]], [b, 24, 'oce', [3, 1.5]]] : [[a, 24, 'NO SHOWTING', [9.6, 3]], [b, 7, 'UNDER THE SEE', [10.4, 3]], [b, 38, 'ECO !', [9, 4.4]], [b, 56, 'eco', [6.6, 3.3]], [b, 74, 'eco', [4.6, 2.3]], [b, 90, 'eco', [3, 1.5]]]) as [Road, number, string, [number, number]][]) { const f = R.at(s), y = f.pos.y + 11.4; k.sign({ at: [f.pos.x, y, f.pos.z], rot: Math.atan2(f.tan.x, f.tan.z) / RAD + (back ? 0 : 180), size, text, font: 'hand', fg: R === a ? RED : s < 9 ? BLUE : INK, bg: CREAM, border: INK }); k.cyl(0.05, 4.4 - size[1] / 2, { mat: 'paint', tint: CREAM, at: [f.pos.x, y + size[1] / 2, f.pos.z], sides: 4, solid: false }); }
  // what it says on the outside
  k.sign({ at: [-56, 9.6, z - r - 0.95], rot: 180, size: [27, 5.4], text: 'KICHIN ROLE', font: 'hand', fg: NAVY }); { const f = b.at(66), o = 8.95; sticker(k, [f.pos.x + f.right.x * o, f.pos.y + 9.4, f.pos.z + f.right.z * o], Math.atan2(f.right.x, f.right.z) / RAD, 5.3, '3 FOR 2'); }
  // trestles: pairs of sticks that cross underneath and only just touch the roll
  k.deco(() => { for (const [R, spots] of [[a, [31, 46, 58]], [b, [9, 28, 47, 66, 82]]] as [Road, number[]][]) for (const s of spots) {
    const f = R.at(s), Q = r + 0.66, foot = 6.6, h = f.pos.y + r + 0.4, D = Math.hypot(foot, h), t = Math.atan2(h, foot) - Math.asin(Q / D), l = Math.sqrt(D * D - Q * Q) + 2.6;
    for (const q of [-1, 1]) { const on = (x: number, y: number): V3 => [f.pos.x + f.right.x * q * x + f.tan.x * q * 0.5, y - 0.4, f.pos.z + f.right.z * q * x + f.tan.z * q * 0.5]; strut(k, on(foot, 0), on(foot - l * Math.cos(t), l * Math.sin(t))); }
  } });
  // and on top of it all, for whoever comes by wire: a strip of road along the back of the roll
  penned(k, k.road(b.frames.filter((f) => f.s > 8 && f.s < b.length - 17 && Math.round(f.s / b.frames[1].s) % 4 === 0).map((f) => ({ p: onRoll(f), w: 4.8 })), { mat: 'road', side: 'flute', thick: 0.5, curb: 'tape', curbH: 0.06, curbW: 0.7 }).frames, '#3f74c4', 0.9);
  { const f = b.at(13); k.sign({ at: [f.pos.x + f.right.x * 9.6, f.pos.y + 18.4, f.pos.z + f.right.z * 9.6], rot: Math.atan2(f.tan.x, f.tan.z) / RAD + 180, size: [7.6, 3.6], text: 'KEEP OF\nTHE ROOF', font: 'hand', fg: RED, bg: CREAM, border: INK, double: true }); }
  return { a, b };
}
/** The top of a roll, seen from its floor. */
export const onRoll = (f: Frame): V3 => [f.pos.x, f.pos.y + 2 * TUBE.r + 0.95, f.pos.z];

/** Whoever misses the cup, or falls off the roll, lands in wet paint and is fished out at once. `back` = the notice is to be read from the cup. */
export function spill(k: TrackKit, back = false): void {
  const rim: [number, number][] = [[-107, 122], [-101, 115], [-112, 107], [-134, 103], [-158, 101], [-178, 97], [-196, 96], [-208, 99], [-213, 114], [-214, 132], [-208, 150], [-195, 163], [-176, 170], [-152, 168], [-133, 160], [-118, 154], [-102, 152], [-99, 146], [-107, 141], [-108, 132]];
  k.extrude(G.curve(rim.map(([x, z]) => ({ p: [x, 0, z] as V3 })), { closed: true, step: 2.5 }).map((f): [number, number] => [f.pos.x, -f.pos.z]), 0.2, { mat: 'spill', at: [0, -0.3, 0], rot: [-90, 0, 0] });
  k.group({ at: [-146, 8, 176], rot: [84, 8, 0] }, () => { k.lathe([[0, 15], [7.6, 15], [8.1, 14.6], [7.6, 14.2], [7.6, 0.8], [8.1, 0.4], [7.8, -0.2], [7, 0], [7, 14], [0, 14]], { mat: 'tin', sides: 24, solid: false }); k.cyl(7.8, 9, { mat: 'paint', tint: '#ee5f9c', at: [0, 3, 0], sides: 24, open: true, solid: false }); });
  k.add(G.tube([[-146, 3.4, 175.4], [-146.4, 1.6, 172], [-147, 0.1, 167]], (t) => 5 - 1.8 * t, { sides: 9 }), { mat: 'spill', solid: false });
  k.sign({ at: [-97.6, 4.6, 147.4], rot: back ? 308 : 128, size: [9.6, 4.4], text: 'WET PANT', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); { const [x, z] = back ? [-97.1, 147] : [-97.6, 147.6]; strut(k, [x, -0.4, z], [x, 6.4, z], 0.7, 0.3); }
}

/** Crash barriers from the pencil case: felt pens round one bend, a chain of paper cats round the next. */
export function barriers(k: TrackKit): void {
  k.prop('pen', () => { const surf = 'slick'; k.cyl(1.35, 9, { mat: 'paint', sides: 9, surf }); k.cyl(1.5, 3.4, { mat: 'paint', tint: '#d8d8d8', at: [0, 8, 0], sides: 9, surf }); k.cyl(0.9, 0.7, { mat: 'paint', tint: '#bdbdbd', at: [0, 11.4, 0], sides: 9, surf }); k.cyl(1.4, 0.5, { mat: 'paint', tint: '#fffdf6', at: [0, 6, 0], sides: 9, solid: false }); });
  const C = [RED, ORANGE, YELLOW, GREEN, TEAL, BLUE, PURPLE, PINK]; for (let i = 0; i < 35; i++) { const t = (194 - i * 4.05) * RAD, h = (i * 5) % 7; k.place('pen', { at: [-170 + 42.4 * Math.cos(t), -0.9 - h * 0.62, -86 - 42.4 * Math.sin(t)], rot: [((i * 3) % 5) - 2, i * 40, ((i * 7) % 5) - 2], tint: C[(i * 3) % 8] }); }
  // and behind the pens the glue has been knocked over: whoever gets that far is stuck, and fetched
  patch(k, [[-208, -65], [-212.6, -73], [-213.9, -84], [-211, -98], [-203.5, -111], [-194, -121], [-182, -127], [-170, -128.8], [-157, -126.8], [-147.5, -122], [-145, -131], [-170, -133.4], [-205, -133.4], [-221, -131], [-222.5, -112], [-219.6, -96], [-219.4, -82], [-215, -68]], 'paint', { tint: '#f4f5ff', surf: 'kill', solid: true, at: [0, -0.28, 0] });
  k.group({ at: [-235, 3, -119.5], rot: [0, 8, -90] }, () => { k.lathe([[0, 0], [3.4, 0], [3.7, 0.5], [3.7, 9.4], [2.4, 11.4], [1.3, 11.8], [1.3, 12.6]], { mat: 'plastic', sides: 18 }); k.cone(1.5, 4.4, { mat: 'paint', tint: ORANGE, at: [0, 12.4, 0], sides: 12 }); k.cyl(3.78, 5.4, { mat: 'paint', tint: BLUE, at: [0, 2.4, 0], sides: 18, open: true, solid: false }); }); k.sign({ at: [-230, 6.86, -120.2], rot: [-90, 8, 0], size: [5.2, 3], text: 'GLOO', font: 'display', fg: WHITE });
  k.prop('doll', () => { const half: [number, number][] = [[0.35, 0], [1.1, 0], [1.15, 2.1], [2.25, 2.5], [2.25, 3.2], [1, 3.3], [1.45, 4], [1.55, 5.4], [1.3, 6.3], [0.7, 5.6]]; k.extrude([...half, ...[...half].reverse().map(([x, y]): [number, number] => [-x, y])], 0.16, { mat: 'paint' }); for (const s of [-1, 1]) { k.box(0.22, 0.42, 0.05, { mat: 'paint', tint: INK, at: [s * 0.55, 4.5, 0.09] }); k.box(0.6, 0.09, 0.05, { mat: 'paint', tint: INK, at: [s * 1.2, 4.15, 0.09], rot: [0, 0, s * 8] }); } k.box(0.34, 0.2, 0.05, { mat: 'paint', tint: '#e0607a', at: [0, 4.2, 0.09] }); k.box(0.12, 1.4, 0.05, { mat: 'paint', tint: '#e0607a', at: [0, 1.4, 0.09] }); });
  k.prop('hound', () => { const half: [number, number][] = [[0.35, 0], [1.1, 0], [1.15, 2.1], [2.25, 2.5], [2.25, 3.2], [1, 3.3], [1.5, 4], [1.45, 5.2], [0.8, 5.7]]; k.extrude([...half, ...[...half].reverse().map(([x, y]): [number, number] => [-x, y])], 0.16, paint('#c98d52')); for (const s of [-1, 1]) { k.extrude([[s * 0.9, 5.7], [s * 1.9, 5.3], [s * 2.3, 3.7], [s * 1.7, 3.5], [s * 1.2, 4.6]], 0.24, paint(BROWN)); k.box(0.22, 0.42, 0.05, paint(INK, [s * 0.55, 4.6, 0.09])); } k.cyl(0.34, 0.08, paint(INK, [0, 4.3, 0.08], { rot: [90, 0, 0], sides: 8 })); k.box(0.36, 0.7, 0.05, paint(PINK, [0.2, 3.4, 0.1])); });
  { const t = (127 - 10 * 6.45) * RAD, c = Math.cos(t), s = Math.sin(t), yaw = 270 + t / RAD; k.sign({ at: [-92 + 40.4 * c, 7.6, -93.2 - 40.4 * s], rot: yaw, size: [6.4, 2.2], text: 'also a cat', font: 'hand', fg: INK, bg: '#ffe27a', border: INK }); strut(k, [-92 + 40.8 * c, -0.4, -93.2 - 40.8 * s], [-92 + 40.8 * c, 7.4, -93.2 - 40.8 * s], 0.5, 0.2); }
  for (let i = 0; i < 19; i++) { const t = (127 - i * 6.45) * RAD; k.place(i === 10 ? 'hound' : 'doll', { at: [-92 + 39.7 * Math.cos(t), -0.4, -93.2 - 39.7 * Math.sin(t)], rot: 270 + t / RAD + (i & 1 ? 13 : -13), tint: i === 10 ? undefined : ['#fffdf6', '#ffd9e6', '#cfe8f7', '#fff0b8'][i % 4] }); }
}

/** Lawns, trees and a hedge or two around the houses. */
export function park(k: TrackKit): void {
  patch(k, [[-31, 26], [-34, -14], [-39, -34], [-43, -20], [-41, 4], [-42, 24], [-43, 46], [-40, 58], [-33, 48]]); patch(k, [[-206, 176], [-250, 168], [-254, 120], [-236, 96], [-222, 118], [-214, 150]]); patch(k, [[-60, 178], [-140, 176], [-150, 164], [-110, 152], [-60, 158]], 'lawn', { tint: 0.92 });
  patch(k, [[-214, -70], [-252, -58], [-256, -124], [-214, -128], [-206, -108]]); patch(k, [[-226, 78], [-254, 70], [-256, 24], [-246, 30], [-240, 62]]);
  for (const [x, z, s] of [[-37, 17, 1], [-39, 5, 1.2], [-37, -9, 0.9], [-40, -22, 1.1], [-36, 34, 1], [-39.4, 26, 1.2], [-33, 46, 1.1], [-40, 43, 0.9], [-230, 160, 1.4], [-244, 146, 1.2], [-226, 140, 1.1], [-240, 120, 1.5], [-248, 166, 1], [-216, 166, 1.2], [-70, 170, 1.2], [-88, 164, 1], [-104, 172, 1.4], [-124, 166, 1.1], [-140, 172, 1.2], [-222, -78, 1.3], [-236, -92, 1.5], [-226, -110, 1.1], [-246, -74, 1.2], [-250, -112, 1.4], [-240, -124, 1], [-242, 44, 1.1], [-250, 60, 1.3], [32, 124, 1.1], [38, 108, 1.3], [36, -112, 1.2]]) tree(k, x, z, s);
}
