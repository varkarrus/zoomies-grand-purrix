// CATLANTIS RISING, the new things: the bank and the two who hold the wand, the mat one runs up, the cellar of the temple, planks, jellyfish, and the water that runs off everything in the end.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { jellyfish } from '../props/nature.ts';
import { C, flat, lamp, leaf, shine } from './catlantis_look.ts';
import * as B from './catlantis_parts.ts';
import * as P from './catlantis_plan.ts';
import { inFrame } from './catlantis_sea.ts';
import { BANK, d, e, height, JELLIES, LIFT, LIP, MAT, risen, WAND } from './catlantis_back_plan.ts';
const { E, EDGE, STREET, Y } = P, W = P.WALL, SHELLS: Hex[] = ['#ff9fb4', '#fff3da', '#ffb27a', '#b7a4f2'];

/** A board on two posts. */
const board = (k: TrackKit, at: V3, rot: number, text: string, o: { w?: number; h?: number; bg?: Hex; fg?: Hex; font?: 'hand' | 'display' | 'serif'; y?: number; double?: boolean } = {}): void => k.group({ at, rot }, () => {
  const w = o.w ?? 9, h = o.h ?? 3.4, y = o.y ?? 5; for (const q of [-1, 1]) k.cyl(0.26, y + h / 2 - 0.2, flat('#fff8ea', [q * w * 0.34, 0, -0.3], { sides: 7 }));
  k.sign({ at: [0, y, 0], size: [w, h], text, font: o.font ?? 'display', fg: o.fg ?? '#ffffff', bg: o.bg ?? '#2f7fd0', shape: 'round', double: o.double ?? true });
});

// ----------------------------------------------------------------------------------------------- above water

/** A bank of sand that runs out into the sea as far as the wand, lined with shells and paper lanterns. */
export function sandbank(k: TrackKit): void {
  const S = BANK.filter((q) => q.s > 82); k.sweep(S.map((q) => ({ p: P.p3(q), w: q.w })), (f) => { const w = f.w, y = Math.min(0, -f.pos.y - 1.5); return [[-w - 7 + y, y - 3], [-w - 1.4, -0.7], [-w, 0], [w, 0], [w + 1.4, -0.7], [w + 7 - y, y - 3]]; }, { mat: 'castle', id: 0.62, caps: true });
  if (!k.hasProp('shell')) k.prop('shell', () => { k.ball(0.7, flat('#ffffff', [0, 0, 0], { squash: 0.5, seg: 8, solid: false })); });
  for (let i = 2; i < S.length; i++) for (const q of [-1, 1]) for (const f of [-5.6, -1.9, 1.8, 5.5]) { if (i === S.length - 1 && f > 0) continue; /* that is beyond the lip */ const s = P.from(S[i], f, q * (S[i].w - 0.5)); k.place('shell', { at: [s.x, S[i].y + 0.05 + (i > S.length - 4 ? f * 0.2 : 0), s.z], rot: i * 50, scale: 0.8 + ((i * 7 + f) % 3) * 0.12, tint: SHELLS[Math.abs(i * 3 + Math.round(f)) % 4], solid: false }); }
  for (let i = 3; i < S.length - 3; i += 2) /* none in front of the two faces at the end */ for (const q of [-1, 1]) { const s = P.at(S[i], 0, q * (S[i].w + 1.6), S[i].y - 1.4); k.group({ at: s, rot: S[i].yaw }, () => { k.cyl(0.2, 6.4, flat(C.drift, [0, 0, 0], { sides: 6, solid: false })); k.box(0.2, 0.2, 1.6, flat(C.drift, [0, 6.1, 0.6], { solid: false })); k.ball(0.85, lamp(i % 4 === 3 ? '#ffc46a' : '#ff9a8a', [0, 5, 1.2], { seg: 10, squash: 1.2 })); }); }
  // the bend: a cat of sand lies round the outside of it, and does not mind
  B.sandCat(k, { at: [-236, P.ground(-236, -17) - 0.2, -17], rot: 40, size: 1.25 }); k.group({ at: [-262, P.ground(-262, 22), 22], rot: 90 }, () => { for (const q of [-1, 1]) k.box(0.5, 6, 0.5, flat('#fff8ea', [q * 6, 0, -0.4])); k.sign({ at: [0, 4.9, 0], size: [15, 3.4], icon: 'chevrons', fg: '#ffffff', bg: C.red }); });
  for (const [x, z, h] of [[-256, -8, 7], [-268, 2, 9], [-216, -28, 6]] as const) B.sandTower(k, [x, P.ground(x, z) - 0.4, z], { r: 2.4, h, roof: h > 6, flag: SHELLS[h % 4] });
  board(k, P.at(BANK[9], 6, -13, 2.4), 80, 'SAME WAND.\nBETTER VIEW.', { w: 9.4, bg: C.coral });
  B.wand(k, { at: P.at(LIP, WAND.z, 0, WAND.y), r: WAND.r, handle: 3 });
  // it used to stand at the end of the pier. These two had an idea
  for (const [q, who] of [[-1, 'mercat1'], [1, 'mercat3']] as const) { k.star(`bearer${q}`, who, { at: P.at(LIP, WAND.z + 1.5, q * 25, -4), rot: 180 + q * 40, scale: 15, act: 'sit', mood: 'happy', lod: 0 }); // each has a grip of it in the mouth, as with every stick
    const grip = (z: number, side: number, y: number): V3 => P.at(LIP, z, q * side, y); k.tube([grip(WAND.z, 11, 11), grip(WAND.z - 1.4, 15, 10.8), grip(WAND.z - 3.6, 22.4, 10.5)], 0.85, shine('#ff6fa8', [0, 0, 0], { sides: 10, solid: false })); k.ball(1.25, shine(C.gold, grip(WAND.z - 3.7, 22.8, 10.5), { seg: 10, solid: false })); }
}

/** An airbed under the wand: whoever is knocked off the lip, or leaps like a sack of litter, is thrown up through the film after all. */
export function airbed(k: TrackKit): void {
  k.group({ at: [LIP.x, 0, LIP.z + 6.4] }, () => {
    const w = 20, l = 8.4, n = 7; for (let i = 0; i < n; i++) k.group({ at: [0, 0.05, (i - (n - 1) / 2) * (l / n)], rot: [0, 0, 90] }, () => k.cyl(0.78, w, shine(i % 2 ? '#fff8ea' : '#ff7a5c', [0, -w / 2, 0], { sides: 10, solid: false })));
    k.box(w, 0.7, l + 0.6, { mat: '', only: 'collision', at: [0, 0.1, 0], surf: { type: 'bounce', power: 41, foot: 'cloth' } });
    k.group({ at: [0, 0.96, 0], rot: [-90, 0, 0] }, () => k.sign({ at: [0, 0, 0], rot: 180, size: [12, 5], text: 'IT HAPPENS', font: 'display', fg: '#ffffff', bg: '#2f7fd0', shape: 'round' }));
  });
}

/** Sand the wind has blown up against the promenade where the parasols end: whoever hops short of it walks up. */
export const drift = (k: TrackKit): void => k.group({ at: [29, 0, 0] }, () => { k.road([{ p: [0, Y.prom + 0.28, 14.7], w: 45 }, { p: [0, 5.2, 17], w: 45.4 }, { p: [0, 1.6, 25], w: 46 }], { mat: 'castle', thick: 1.4 }); });

/** The end of the pier: everything the front has there except for the wand. */
export function pierHead(k: TrackKit): void {
  B.pier(k, P.PIER, { depth: 24, open: 4, from: 38 });
  inFrame(k, E, () => {
    for (const q of [-1, 1]) { k.cyl(0.8, 7, shine('#ff6fa8', [q * 8.6, Y.pier - 2, 0.4], { sides: 12 })); k.torus(1.5, 0.45, shine('#ff8fbd', [q * 8.6, Y.pier + 5.6, 0.4], { rot: [90, 0, 0], seg: 18, sides: 8, solid: false })); k.group({ at: [q * 8.6, Y.pier - 0.4, -1.2] }, () => k.ball(0.95, lamp('#ffc46a', [0, 8.4, 0], { seg: 10 }))); } // the empty holder
    k.group({ at: [-26, -1, -14], rot: [4, 30, -6] }, () => { k.cyl(6.6, 17, shine('#4fd0dc', [0, 0, 0], { r2: 6.2, sides: 22 })); k.lathe([[6.2, 17], [4, 20], [3, 20.6], [3, 23.5], [0, 23.5]], shine('#ffd23f', [0, 0, 0], { sides: 18 })); for (const r of [0, 180]) k.sign({ at: [0, 9.4, r ? -6.62 : 6.62], rot: r, size: [9, 5.4], text: 'EMPTY\n(sorry)', font: 'display', fg: C.navy, bg: '#fff8ea', shape: 'round' }); });
  });
  k.group({ at: e(-31, -8.8, Y.pier - 3), rot: E.yaw - 14 }, () => { k.cyl(0.3, 9.4, flat('#fff8ea', [0, 0, -0.35], { sides: 7, solid: false })); k.sign({ at: [0, 7.4, 0], size: [7.8, 3.6], text: 'WAND IS OUT.\nBACK NEVER.', font: 'hand', fg: C.navy, bg: C.sun, shape: 'round', double: true }); });
}

/** The longest scratching mat there is: from the bottom of the sea to the pier. */
export function mat(k: TrackKit): void {
  k.road(MAT, { mat: 'climb', thick: 0.5, step: 1 }); for (const q of [-1, 1]) k.tube(MAT.map((m) => { const a = P.from({ ...E, x: m.p[0], z: m.p[2] }, 0, q * (m.w + 0.1)); return [a.x, m.p[1], a.z] as V3; }), 0.5, flat(q > 0 ? C.coral : '#4fc4d0', [0, 0, 0], { sides: 7, solid: false, step: 1.5 }));
  const face = 12, mark = (y: number, icon: 'paw' | 'arrowU', size: number, side = 0): void => { k.sign({ at: e(face + 0.07, side, y), rot: E.yaw, size: [size, size], icon, fg: '#fff3da' }); };
  mark(-29, 'paw', 6); mark(-12, 'arrowU', 6); for (const [y, s] of [[-21, 4.4], [-18, -4.4], [-6.5, 4.4], [-24, -4.4]] as const) mark(y, 'paw', 2.4, s);
  k.group({ at: e(face, 0, -20.4), rot: [0, E.yaw + 180, 0] }, () => k.boostPad([0, 0, -0.06], [-90, 0, 0], { w: 6, l: 6.4 }));
  // three hoops round the way up. The numbers are how wet one is
  for (const [y, text, color] of [[-37, '40: SOAKED', '#4fc4d0'], [-22, '20: DAMP', C.sun], [-7, '0: DRY. FINALLY.', C.coral]] as [number, string, Hex][]) {
    const R = 8.7, out = 10.6, arc: V3[] = []; for (let a = -90; a <= 90; a += 15) { const q = (a * Math.PI) / 180; arc.push(e(face + 0.2 + Math.cos(q) * out, Math.sin(q) * R, y)); }
    k.tube(arc, 0.55, shine(color, [0, 0, 0], { sides: 9, solid: false })); for (const i of [2, 10]) k.ball(0.85, lamp('#ffe6a8', [arc[i][0], y, arc[i][2]], { seg: 9, solid: false }));
    k.group({ at: e(face + out - 2.4, 0, y - 0.7), rot: E.yaw }, () => k.group({ rot: [62, 0, 0] }, () => k.sign({ at: [0, 0, 0], size: [text.length > 11 ? 11 : 8.6, 2.5], text, font: 'display', fg: C.navy, bg: '#fff3da', shape: 'round', double: true })));
  }
  for (const q of [-1, 1]) k.tube([e(face - 0.8, q * 6.4, -4), e(5, q * 6.9, 1), e(-2.6, q * 7.4, 6.6)], 0.32, flat(C.rope, [0, 0, 0], { sides: 6, solid: false })); // what it hangs from
}

/** Where the promenade is long and straight: boards somebody has left lying on their racks. */
export function boards(k: TrackKit): void {
  for (const [x, z, c] of [[30, -5.6, '#ff7a5c'], [-22, 5.4, '#4fb8d8'], [-60, -5.2, '#ffc93c']] as [number, number, Hex][]) k.group({ at: [x, Y.prom, z], rot: -90 }, () => {
    k.wedge(5.2, 1.5, 9.4, { mat: 'ramp', at: [0, 0.02, 0], rot: 0, tint: '#ffffff' }); const o: [number, number][] = []; for (let i = 0; i < 20; i++) { const a = i * 18 * Math.PI / 180; o.push([Math.sin(a) * 3.1, Math.cos(a) * 6.4]); } k.group({ at: [0, 0.86, 0.1], rot: [90 - 9.1, 0, 0] }, () => k.extrude(o, 0.24, shine(c, [0, 0, 0.12], { solid: false })));
  });
}

// ---------------------------------------------------------------------------------------------- under water

/** What the temple stands on, and what is in it: everything that has ever vanished behind a sofa. A door in the wall of the terrace, a flap in the front. */
export function cellar(k: TrackKit): void {
  const h = Y.hall - Y.bed, wall = (x0: number, x1: number, z0: number, z1: number, y0 = 0, y1 = h): void => { k.box(x1 - x0, y1 - y0, z1 - z0, { mat: 'marble', at: [(x0 + x1) / 2, Y.bed + y0, (z0 + z1) / 2], id: 0.33 }); };
  inFrame(k, E, () => {
    const front = W + 0.2; /* behind the lip of the platform, not in it */ wall(-28, -6.5, front, 202); wall(6.5, 28, front, 202); wall(-6.5, 6.5, front, 202, 9.6); wall(-28, -22, 202, 236); wall(14, 28, 202, 236); wall(-22, 14, 202, 236, h - 1.6);
    wall(-56, -22, 236, 242); wall(-56, -50, 242, 261); wall(-56, -50, 279, 326); wall(-56, -50, 261, 279, 11); wall(-50, 56, 284, 326); wall(14, 56, 236, 284); wall(-22, 14, 236, 242, h - 1.6); wall(-50, 14, 242, 284, h - 1.6);
    for (const [x, z] of [[-2, 262], [-34, 247.4], [6, 214], [-16, 214]] as const) B.column(k, [x, Y.bed, z], { h: h - 1.6, r: 1.3 });
    // gold, because he is a god; hair ties, because he is a cat
    const heap = (x: number, z: number, r: number): void => { k.ball(r, { mat: 'gold', at: [x, Y.bed - r * 0.14, z], squash: 0.52, seg: 16 }); for (let i = 0; i < 9; i++) { const a = i * 40 + r * 9, q = r * (0.7 + (i % 3) * 0.24); k.cyl(0.62, 0.2, { mat: 'gold', at: [x + Math.sin(a) * q, Y.bed + 0.1 + Math.max(0, r - q) * 0.5, z + Math.cos(a) * q], rot: [(i * 31) % 60, i * 50, 0], sides: 12, solid: false }); } };
    heap(5, 272, 7); heap(-44, 250, 4.6); heap(8.5, 243, 5); heap(-26, 279, 5.2); heap(-18, 206.5, 3.4);
    for (const [x, z, y, c] of [[2, 268, 3.6, '#ff6fa8'], [7, 275, 3.2, '#4fb8d8'], [-43, 252, 2.6, '#ffd23f'], [8, 240, 2.9, '#8f74e8'], [-25, 277, 3, '#4fb46a'], [10, 247, 1.4, '#ee4b4b']] as [number, number, number, Hex][]) k.torus(1.35, 0.42, flat(c, [x, Y.bed + y, z], { rot: [24, x * 9, 16], seg: 16, sides: 7, solid: false }));
    k.group({ at: [-22, Y.bed + 2.6, 276.4], rot: [0, 30, 62] }, () => { k.cyl(0.55, 9, shine('#2f7fd0', [0, 0, 0], { sides: 9, solid: false })); k.cone(0.55, 1.4, shine('#fff3da', [0, 9, 0], { sides: 9, solid: false })); }); // the pen you were looking for
    k.group({ at: [9.6, Y.bed + 3.4, 266], rot: [20, -60, 0] }, () => { k.tube([[0, 4.4, 0], [0, 1.4, 0], [0, 0.2, 1.4], [0, 0, 3.6]], 1.15, { mat: 'canvas', sides: 9, solid: false }); }); // and one sock
    k.sign({ at: [-18, Y.bed + 9.4, 283.9], rot: 180, size: [21, 4.4], text: 'LOST AND FOUND\n(MOSTLY FOUND)', font: 'serif', fg: '#7a4f16', bg: '#ffe6a0', shape: 'rect' }); k.sign({ at: [13.9, Y.bed + 8.6, 256], rot: -90, size: [11, 2.6], text: 'RED DOTS: SOLD OUT', font: 'hand', fg: '#ffffff', bg: C.red, shape: 'round' });
    for (const [x, z] of [[-48.6, 256], [-21.4, 226], [12.4, 226], [-20, 282.6]] as const) { k.lathe([[0.7, 0], [1.5, 0.6], [1.7, 1.4], [1.4, 1.7]], shine(C.gold, [x, Y.bed + 5.4, z], { sides: 12, solid: false })); k.ball(1, lamp('#ffd27a', [x, Y.bed + 7.5, z], { seg: 10 })); }
    for (const [x, z] of [[-34, 262], [-4, 250], [-4, 218]] as const) k.light([x, Y.bed + 9, z], '#ffc36a', { intensity: 1.5, radius: 34 });
    // the frames of both openings, and what a cat needs to know about them
    for (const q of [-1, 1]) { k.box(1.1, 9.6, 0.6, shine(C.gold, [q * 7, Y.bed, W - 0.05], { solid: false })); k.box(0.6, 11, 1.2, shine(C.gold, [-56.25, Y.bed, 270 + q * 9.5], { solid: false })); } k.box(15.1, 1.1, 0.7, shine(C.gold, [0, Y.bed + 9.6, W - 0.08], { solid: false })); k.box(0.7, 1.2, 20.2, shine(C.gold, [-56.28, Y.bed + 11, 270], { solid: false }));
    k.sign({ at: [0, Y.bed + 13.2, W + 0.08], rot: 180, size: [13, 2.4], text: 'SECRET EXIT', font: 'serif', fg: '#d99a2b' }); k.sign({ at: [-56.12, Y.bed + 13.9, 270], rot: -90, size: [15, 2.6], text: 'NOTHING IN HERE', font: 'serif', fg: '#d99a2b' });
  });
  k.road([{ p: d(1, 0, Y.bed + 0.05), w: 6 }, { p: e(266, -46, Y.bed + 0.05), w: 6 }, { p: e(256, -30, Y.bed + 0.05), w: 6 }, { p: e(243, -15, Y.bed + 0.05), w: 5.6 }, { p: e(226, -5, Y.bed + 0.05), w: 5.6 }, { p: e(210, -1, Y.bed + 0.05), w: 5.4 }, { p: e(196.6, 0, Y.bed + 0.05), w: 5.4 }], { mat: 'road', thick: 0.05, world: true });
}
/** The flap in the front of the temple swings when somebody has been through, and that is always. */
export function flap(k: TrackKit): void {
  const a = P.from(E, W + 1.4); k.mover('flap', { solid: false, build: () => { k.box(12.6, 9, 0.5, shine('#d9e8ee', [0, -9.2, 0], { round: 0.2 })); k.sign({ at: [0, -4.6, -0.3], rot: 180, size: [5.4, 5.4], icon: 'cat', fg: '#2f7f9c' }); k.sign({ at: [0, -4.6, 0.3], size: [5.4, 5.4], icon: 'cat', fg: '#2f7f9c' }); }, motion: (t, pos, quat, c) => { pos.set(a.x, Y.bed + 9.5 + height(c.finalT), a.z); const y = (E.yaw * Math.PI) / 360, s = (0.62 + 0.42 * Math.sin(t * 2.1)) * (c.finalT < 0 ? 1 : 0) / 2; quat.set(Math.sin(s) * Math.cos(y), Math.cos(s) * Math.sin(y), -Math.sin(s) * Math.sin(y), Math.cos(s) * Math.cos(y)); } });
}

/** From the sand up to her deck, beside the hole one can also run into. */
export function gangplank(k: TrackKit): void {
  const line: [number, number, number, number][] = [[121, 6.8, Y.bed - 0.2, 4.4], [114, 5.8, -50.4, 4.4], [104, 4.2, -46.7, 4.2], [95, 3, -43.2, 4], [89, 2.6, Y.deck + 0.08, 4]]; k.road(line.map(([f, s, y, w]) => ({ p: d(f, s, y), w })), { mat: 'deck', thick: 0.6 });
  for (const q of [-1, 1]) k.tube(line.map(([f, s, y, w]) => d(f, s + q * (w + 0.1), y + 0.1)), 0.34, flat(C.coral, [0, 0, 0], { sides: 6, solid: false }));
  for (const [f, s, y] of [[112, 5.4, -52], [102, 4, -52]] as const) for (const q of [-1, 1]) k.cyl(0.4, f > 110 ? 2 : 5.4, flat(C.drift, d(f, s + q * 3.2, y), { sides: 7, solid: false }));
  k.group({ at: d(121, -8, Y.bed), rot: EDGE.yaw - 14 }, () => { k.cyl(0.24, 6.6, flat('#fff8ea', [0, -0.1, -0.3], { sides: 7, solid: false })); k.sign({ at: [0, 5.7, 0], size: [6.8, 2.5], text: 'ALL ABOARD', font: 'display', fg: C.navy, bg: C.sun, shape: 'round', double: true }); k.sign({ at: [0, 3.2, 0], size: [6.8, 1.7], text: 'LITTER: BELOW', font: 'hand', fg: '#fff3da', bg: '#7a4f36', shape: 'rect', double: true }); });
  // fresh litter over the ribs of the hold: whoever takes the way below has a floor under the paws and the pad on top of it
  k.road(([[96, -9.45, 4], [90, -8.2, 4.2], [36, -8.2, 4.6], [27, -9.5, 5]] as const).map(([f, y, w]) => ({ p: d(f, 0, Y.deck + y), w })), { mat: 'sand', thick: 0.5, straight: true });
}

/** Two planks for the last lap, when nobody weighs half of what he should any more: from her stern on to the terrace. And who holds them. */
export function bridge(k: TrackKit): void {
  const rise = 6.1, run = 29.4, tilt = Math.atan2(rise, run), y0 = (EDGE.yaw * Math.PI) / 360 + Math.PI / 2, a = P.from(EDGE, 13.6), len = Math.hypot(rise, run) + 1.6;
  k.mover('bridge', { build: () => {
    k.box(12.4, 0.7, len, { mat: 'deck', at: [0, -0.7, 0] }); for (const q of [-1, 1]) k.box(0.5, 1.8, len, flat(C.coral, [q * 6.2, -0.7, 0])); k.boostPad([0, 0.03, -5], 0, { w: 7, l: 8 });
    for (const q of [-1, 1]) k.group({ at: [q * 7.6, 0, 8] }, () => k.cyl(0.24, 5, flat('#fff8ea', [0, -2, 0], { sides: 7, solid: false }))); k.sign({ at: [0, 9.6, 12], rot: 180, size: [17, 3], text: 'MIND THE GAP (IT IS GONE)', font: 'display', fg: '#ffffff', bg: '#2f7fd0', shape: 'round', double: true }); for (const q of [-1, 1]) k.cyl(0.3, 9.4, flat('#fff8ea', [q * 6.8, -0.6, 12.4], { sides: 7 }));
  }, motion: (_t, pos, quat, c) => { pos.set(a.x, c.finalT < 0 ? -400 : (Y.hall + Y.deck) / 2 + 0.06 + height(c.finalT), a.z); const s = -tilt / 2; quat.set(Math.sin(s) * Math.cos(y0), Math.cos(s) * Math.sin(y0), -Math.sin(s) * Math.sin(y0), Math.cos(s) * Math.cos(y0)); } });
  // and a plank as wide as her bow, or somebody runs through the hold and stands in front of a shut door
  risen(k, 'gangway', P.from(EDGE, 105), () => { k.road([{ p: d(123, 4.4, Y.bed - 0.3), w: 11 }, { p: d(114, 4.2, -50.3), w: 10.6 }, { p: d(102, 3.4, -45.7), w: 9 }, { p: d(91, 2, Y.deck + 0.2), w: 7 }, { p: d(85, 1.4, Y.deck + 0.12), w: 6 }], { mat: 'deck', thick: 0.7 }); }, { last: true });
  // the doormat of the city hangs out over its edge, and that is as well for whoever is slow
  risen(k, 'doormat', LIP, () => { const y = (v: number): number => v - LIFT, at = (z: number, v: number): V3 => [LIP.x, y(v), z], tilt = 23.6; k.road([{ p: at(97, 3.5), w: 10 }, { p: at(118.6, 12), w: 11 }, { p: at(131, 12.1), w: 11 }], { mat: 'climb', thick: 0.7 }); k.group({ at: [LIP.x, y(9.14) + 0.08, 110], rot: [-tilt, 0, 0] }, () => k.sign({ at: [0, 0, 0], rot: [-90, 180, 0], size: [17, 6.4], text: 'WIPE YOUR PAWS', font: 'display', fg: '#fff3da' })); k.boostPad([LIP.x, y(12.2), 128], 0, { w: 8, l: 6 }); }, { last: true });
  // what one ought to know about the one who lies here, and what one ought to have known
  for (const [name, text, awake] of [['hush', 'SHHH.\nHE IS ASLEEP.', false], ['heard', 'HE HEARD THAT.\nRUN NICELY.', true]] as const) k.mover(name, { build: () => k.group({ at: [0, -Y.hall, 0] }, () => board(k, [0, Y.hall, 0], -112, text, { w: 11, h: 4.4, y: 6.4, font: 'serif', bg: awake ? C.coral : '#2f5f86', fg: '#fff3da' })), motion: (_t, pos, quat, c) => { const on = (c.leaderLap >= 2) === awake; pos.set(-38, on ? Y.hall + height(c.finalT) : -400, 401); quat.identity(); } });
  // what is shut on the last lap: the cellar and the lower town, because they are busy being an island
  const shut = (name: string, at: V3, rot: number, w: number, h: number, words: string): void => void k.mover(name, { build: () => { k.box(w, h, 1, { mat: 'canvas', at: [0, 0, 0], tint: '#ff8f7a' }); k.sign({ at: [0, h * 0.56, 0.6], size: [w * 0.8, 2.6], text: words, font: 'display', fg: C.navy, bg: '#fff3da', shape: 'round' }); }, motion: (_t, pos, quat, c) => { pos.set(at[0], c.finalT < 0 ? -400 : at[1] + height(c.finalT), at[2]); quat.set(0, Math.sin((rot * Math.PI) / 360), 0, Math.cos((rot * Math.PI) / 360)); } });
  shut('shutter', d(0.6, 0, Y.bed - 0.2), EDGE.yaw, 18.4, 11.2, 'CLOSED FOR RISING'); const s = P.from(STREET[STREET.length - 5], 0); shut('fence', [s.x, Y.bed - 0.4, s.z], s.yaw, 22, 9, 'MARKET DAY: NEXT TIDE');
}

/** Jellyfish that do not mind, and the fishmonger's cushion at the end of the street. */
export function jellies(k: TrackKit): void {
  JELLIES.forEach((j, i) => { const a = P.from(EDGE, j.at[0], j.at[1]); k.mover(`hopper${i}`, { build: () => {
    jellyfish(k, [0, -0.6, 0], { scale: j.r / 3.7, color: j.color, len: i ? 8 : 1.2, seed: i, solid: false }); k.cyl(j.r + 1.3, 1.7, { mat: '', only: 'collision', at: [0, 0.1, 0], r2: j.r * 0.7, sides: 14, surf: { type: 'bounce', power: j.power, foot: 'cloth' } });
  }, motion: (t, pos, quat, c) => { pos.set(a.x, c.finalT < 0 ? j.y + (i ? 0.35 * Math.sin(t * 1.3 + i) : 0) : -400, a.z); quat.identity(); } }); });
  risen(k, 'cushion', STREET[1], () => { k.bouncePad(d(15, -30, Y.bed + 0.2), { r: 6, power: 31, rim: 'plush' }); board(k, d(23, -42.5, Y.bed), EDGE.yaw + 60, 'FRESH FISH\n(ONE FLOOR UP)', { w: 8, bg: '#2f7f9c', font: 'hand', y: 5.4 }); });
}

/** Whatever has been under water for two thousand years drips when it comes out. */
export function pours(k: TrackKit): void {
  const fall = (a: V3, b: V3, h: number, out = 1.2): void => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = ((b[2] - a[2]) / L) * out, nz = (-(b[0] - a[0]) / L) * out; k.add(B.sheet(1, 5, (u, v) => { const g = Math.sqrt(v); return [a[0] + (b[0] - a[0]) * u + nx * g, a[1] + 0.15 - h * v, a[2] + (b[2] - a[2]) * u + nz * g]; }, { size: [1, h] }), { mat: 'pour', solid: false }); };
  risen(k, 'pours', P.from(E, 240), () => {
    for (const q of [-1, 1]) { fall(e(W - 0.6, q * 9 - 3, Y.hall), e(W - 0.6, q * 9 + 3, Y.hall), 15.8); fall(e(W - 0.6, q * 21 - 5, Y.hall), e(W - 0.6, q * 21 + 5, Y.hall), 15.8); fall(e(W + 6 + q * 3, q * 15.6, Y.roof), e(W + 26 + q * 3, q * 15.6, Y.roof), 15.6, q * -1.4); }
    fall(d(0.3, 13, Y.hall), d(0.3, 24, Y.hall), 15.8, -1.2); fall(d(0.3, -20, Y.hall), d(0.3, -12, Y.hall), 15.8, -1.2);
    for (const q of [-1, 1]) fall([LIP.x + q * 18 - 6.5, Y.bed + 3.9, 118.9], [LIP.x + q * 18 + 6.5, Y.bed + 3.9, 118.9], 14, 1); // off the edge beside the doormat
  }, { castShadow: false });
}
