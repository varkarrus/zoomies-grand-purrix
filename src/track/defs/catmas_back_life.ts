// BOXING DAY, part 6: signs, jokes, kibble, clutter and the people in the boxes.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock } from '../props/knockables.ts';
import { bulb, cane, dozer, gloss, knot, paint, present } from './catmas_look.ts';
import { C, MANTEL, RAD, ROOM, SOFA, TABLE } from './catmas_plan.ts';
import { toys } from './catmas_life.ts';
import { BIG_BOX, garlandAt, lane, standing, sunk, TALE, WEIGHT } from './catmas_back_plan.ts';
import { pose, upper } from './catmas_back_tree.ts';

/** Chevrons on a candy stick, looking at whoever is coming. */
function arrow(k: TrackKit, x: number, y: number, z: number, rot: number, left: boolean, up = 6.4): void {
  k.deco(() => cane(k, [[x, y, z], [x, y + up, z]], 0.5, 2.2)); k.sign({ at: [x + Math.sin(rot * RAD) * 0.7, y + up, z + Math.cos(rot * RAD) * 0.7], rot: [0, rot, left ? 180 : 0], size: [7, 5], icon: 'chevrons', fg: C.cream, bg: C.red, border: C.gold, shape: 'round' });
}
export function guides(k: TrackKit): void {
  for (const [x, y, z, r, l] of [[-175, 13, -70, 80, 0], [-174, 13, -98, 55, 0], [108, 28, -121, -66, 0], [110.6, 28, -105, -82, 0], [-96.6, 0, 24, 62, 1], [-101, 0, 46, 100, 1], [-97.4, 0, 90, 150, 1], [157, 0, 103, -100, 1], [166, 0, 84, -140, 1], [167, 0, -44, 8, 1], [159, 0, -73, 30, 1]]) arrow(k, x, y, z, r, !!l);
  const post = (at: V3, rot: number, text: string, bg: Hex, size: [number, number] = [11, 4.6]): void => { k.deco(() => cane(k, [at, [at[0], at[1] + 7.4, at[2]]], 0.5, 2.2)); k.sign({ at: [at[0] + Math.sin(rot * RAD) * 0.7, at[1] + 9, at[2] + Math.cos(rot * RAD) * 0.7], rot, size, text, font: 'display', fg: C.cream, bg, border: C.gold, shape: 'round' }); };
  post([44.6, 0, -11.4], 100, 'TRAIN\nnow with batteries', C.blue); post([-55, 0, 105.4], -110, 'FRESH SNOW', C.blue); post([-128, 13, -119], -70, 'SOME ASSEMBLY\nWAS REQUIRED', C.green, [12, 5.4]);
}
/** The gate. Behind it everybody has something to bring back. */
export function gate(k: TrackKit): void {
  k.deco(() => { for (const z of [-75, -49.6]) { k.box(4.4, 14, 4.4, { mat: 'kraft', at: [-62, 0, z], rot: 8 }); k.box(3.6, 9, 3.6, { mat: 'kraft', at: [-62, 14, z], rot: -9 }); k.box(0.9, 23.1, 4.5, { mat: 'tape', at: [-62, 0, z], rot: 2, id: 0.5 }); k.group({ at: [-59.6, 9, z], rot: [0, 90, 0] }, () => knot(k, [0, 0, 0], 2.8, C.red)); } k.box(3, 7, 28, { mat: 'kraft', at: [-62, 21.4, -62.3], rot: [0, 1.4, 0] }); for (let i = 0; i < 11; i++) bulb(k, [-60.2, 20.8 + Math.sin(i * 1.9) * 0.3, -74 + i * 2.4], i, 0.6); });
  k.sign({ at: [-60.4, 25, -62.2], rot: 90, size: [22, 5.2], text: 'RETURNS THIS WAY', font: 'display', fg: C.cream, bg: C.red, border: C.gold }); k.sign({ at: [-63.6, 25, -62.2], rot: -90, size: [22, 5.2], text: 'NO REFUNDS ON SOCKS', font: 'hand', fg: C.ink, bg: '#fff3b0' });
}
/** The big box, inside and out. What came in it stands between sofa and shelf, and nobody has looked at it twice. */
export function boxes(k: TrackKit): void {
  const { x0, x1, z0, z1, h } = BIG_BOX, x = (x0 + x1) / 2; k.sign({ at: [x + 6, 15.4, z1 + 0.12], size: [44, 9.6], text: '1 CAT TREE, DE LUXE', font: 'display', fg: '#4a2c1c', bg: '#dcae74' }); k.sign({ at: [x + 6, 7.4, z1 + 0.12], size: [34, 4.6], text: '(cat will prefer this box)', font: 'hand', fg: '#4a2c1c', bg: '#dcae74' }); k.sign({ at: [x + 14, 18, z0 - 0.12], rot: 180, size: [20, 5], text: 'THIS SIDE TOWARDS CAT', font: 'display', fg: '#4a2c1c', bg: '#dcae74' });
  k.deco(() => { for (const s of [-1, 1]) k.group({ at: [x, h, s > 0 ? z1 : z0], rot: [s * 38, 0, 0] }, () => k.box(x1 - x0 - 1, 0.4, 5, { mat: 'kraft', at: [0, 0, s * 2.5] })); k.quad([x0 + 0.8, h + 0.06, z1 - 0.8], [x1 - 0.8, h + 0.06, z1 - 0.8], [x1 - 0.8, h + 0.06, z0 + 0.8], [x0 + 0.8, h + 0.06, z0 + 0.8], { mat: 'dark' }); });
  for (const [i, a] of [[0, -50], [1, -31], [2, -9], [3, -4]]) k.spectator([a, h, 40.4], [10, -14, 6, 30][i], { pose: (['sit', 'wave', 'sit', 'loaf'] as const)[i] });
  // the box on the sofa is taken as well
  k.deco(() => { for (const s of [-1, 1]) k.group({ at: [-123 + s * 4.5, SOFA.y + 9, -84], rot: [0, 0, -s * 30] }, () => k.box(4, 0.3, 11.6, { mat: 'kraft', at: [s * 2, 0, 0] })); }); k.spectator([-123, SOFA.y + 9, -84], 20, { pose: 'sit' });
  // the cat tree: a platform for every mood, and a mouse on a spring that nobody has hit yet
  k.deco(() => { k.box(18, 1.4, 12, { mat: 'plush', at: [-111, 47, -101], rot: 6 }); k.cyl(2.2, 21, { mat: 'sisal', at: [-105.4, 47, -103] }); k.cyl(7.6, 1.6, { mat: 'plush', at: [-106, 67.6, -104], sides: 16 }); k.torus(7.4, 1, { mat: 'plush', at: [-106, 69.2, -104], seg: 18, sides: 6 }); k.tube([[-113, 47, -96], [-113.4, 41, -95.6], [-113, 36, -96]], 0.16, paint(C.ink, { sides: 4 })); k.ball(1.5, gloss('#d9d3e6', { at: [-113, 34.6, -96], seg: 9, scale: [0.8, 0.8, 1.3] })); });
  k.sign({ at: [-106.2, 23.6, -98.6], rot: [0, 20, -6], size: [5.4, 3.4], text: 'UNUSED', font: 'display', fg: C.cream, bg: C.red, border: C.cream });
}
/** All that is left of a gentleman who came in to warm his hands. */
export function puddle(k: TrackKit): void {
  const [x, z] = [-30, -80]; k.deco(() => { k.cyl(9.6, 0.14, gloss('#bcd9f6', { at: [x, 0, z], sides: 26, scale: [1.3, 1, 0.8], id: 0.52 })); k.cyl(3.4, 0.14, gloss('#bcd9f6', { at: [x + 14, 0, z + 3], sides: 14, scale: [1.4, 1, 1], id: 0.52 }));
    k.group({ at: [x - 1, 0.2, z], rot: [-5, 0, -7] }, () => { k.cyl(4.6, 0.6, paint(C.ink, { sides: 18 })); k.cyl(3, 4.8, paint(C.ink, { r2: 3.3, sides: 16 })); k.cyl(3.2, 1.1, paint(C.red, { at: [0, 0.6, 0], sides: 16 })); }); k.cone(0.8, 4.2, paint('#ff8a3c', { at: [x + 5, 0.7, z + 3], rot: [90, 40, 0], sides: 8 })); for (const s of [-1, 1]) k.ball(0.62, paint(C.ink, { at: [x + 6 + s, 0.5, z - 2 + s], seg: 7 })); k.torus(4, 0.8, { mat: 'scarf', at: [x - 6, 0.5, z + 3], seg: 18, sides: 5 }); k.cyl(0.35, 8, { mat: 'wood', at: [x + 10, 0, z + 6], sides: 5 }); });
  k.sign({ at: [x + 10, 9.6, z + 6.4], rot: [0, 30, 4], size: [8.6, 4.4], text: 'I\'m fine.', font: 'hand', fg: C.ink, bg: C.cream, border: C.blue });
}
const UP = new Vector3(0, 1, 0), ring = new Vector3(), way = new Vector3(), HOOK = new Vector3(45, ROOM.h, 22);
/** One rope over two pulleys: at one end the tree, at the other His Roundness, who has had his Catmas dinner and does not wake up for this either. */
export function weight(k: TrackKit): void {
  const { x, z, up } = WEIGHT, S = 0.82; k.deco(() => { for (const [a, b] of [[45, 22], [x, z]]) { k.box(3, 5, 5, gloss(C.gold, { at: [a, ROOM.h - 5, b] })); k.cyl(3.4, 1.6, gloss('#b9743a', { at: [a - 0.8, ROOM.h - 7, b], rot: [0, 0, 90], sides: 18 })); } k.tube([[45, ROOM.h - 4, 22], [x, ROOM.h - 4, z]], 0.42, { mat: 'sisal', sides: 5, step: 30 }); });
  k.mover('line', { solid: false, motion: (t, p, q: Quaternion, c) => { pose(t, c); ring.set(0, 104.4, 0).applyQuaternion(upper.q).add(upper.p); way.copy(HOOK).sub(ring); q.setFromUnitVectors(UP, way.normalize()); p.copy(HOOK).addScaledVector(way, -200); const L = HOOK.distanceTo(ring); p.addScaledVector(way, 200 - L); }, build: () => k.cyl(0.42, 200, { mat: 'sisal', sides: 5 }) });
  k.mover('crate', { solid: false, motion: (t, p, _q, c) => { p.set(x, up + sunk(t, c), z); }, build: () => { const W = 26, D = 28, H = 7; k.box(W - 0.6, 0.6, D - 0.6, { mat: 'kraft', at: [0, 0.1, 0] }); for (const s of [-1, 1]) { k.box(0.7, H, D + 0.7, { mat: 'kraft', at: [(s * W) / 2, 0, 0] }); k.box(W - 0.7, H, 0.7, { mat: 'kraft', at: [0, 0, (s * D) / 2] }); for (const e of [-1, 1]) k.tube([[(s * W) / 2, H, (e * D) / 2], [0, 34, 0]], 0.3, { mat: 'sisal', sides: 5, step: 40 }); } k.cyl(0.42, 170, { mat: 'sisal', at: [0, 34, 0], sides: 5 }); k.torus(1.6, 0.4, gloss(C.gold, { at: [0, 34, 0], rot: [90, 0, 0], seg: 12, sides: 5 }));
    // a paper crown, out of a cracker
    k.group({ at: [3.2 * S, 5.4 + 9.6 * S, 9 * S], rot: [4, 14, -9] }, () => { for (let i = 0; i < 9; i++) { const a = i * 40 * RAD, b = (i + 1) * 40 * RAD, r = 3.4, m = (a + b) / 2, P = (q: number, y: number): V3 => [Math.sin(q) * r, y, Math.cos(q) * r]; k.quad(P(a, 0), P(b, 0), P(b, 1.8), P(a, 1.8), { mat: 'torn' }); k.quad(P(a, 1.8), P(b, 1.8), P(m, 4), P(m, 4), { mat: 'torn' }); } });
    k.sign({ at: [0, 3.5, D / 2 + 0.5], size: [17, 5], text: 'DO NOT DROP', font: 'display', fg: '#4a2c1c', bg: '#dcae74' }); } });
  dozer(k, 'roundness', [x, up + 5.4, z], 0, S, '#e8a24e', '#b9692c', { bow: C.red, lift: sunk });
}
/** Wrapping paper up to the ankles under the table: the reason to take the train. */
export function sea(k: TrackKit): void {
  const { x0, x1, z0, z1 } = TABLE; k.terrain(x0 + 1, z0 + 1, x1 - 1, z1 - 1, 2.6, (x, z) => { const e = Math.min(x - x0 - 1, x1 - 1 - x, z - z0 - 1, z1 - 1 - z); return 0.08 + Math.min(1, e / 4) * 0.56 * (Math.abs(Math.sin(Math.round(x * 5) * 12.9898 + Math.round(z * 5) * 78.233) * 437.58) % 1); }, { mat: 'tissue', surf: { type: 'rough', foot: 'paper' } });
  k.deco(() => { for (let i = 0; i < 34; i++) { const x = x0 + 4 + ((i * 37) % 58), z = z0 + 3 + ((i * 23) % 50); if (Math.abs(z - (3 - (x + 10) * 0.16)) < 8) continue; k.ball(1.2 + (i % 4) * 0.5, { mat: `wrap${i % 5}`, at: [x, 1, z], seg: 5, squash: 0.8, rot: [i * 40, i * 70, 0] }); } });
}
/** The story is over; this is the last page of it. */
export function tale(k: TrackKit): void {
  const { x, z, w, h, L } = TALE; k.deco(() => { k.wedge(w + 1.4, h - 0.5, L + 1.2, { mat: 'chair', at: [x - 0.2, 0, z], rot: -90, h0: 0.02 }); k.box(0.8, h - 0.1, w + 1.4, { mat: 'chair', at: [x - L / 2 - 0.5, 0, z] }); });
  k.group({ at: [x, h / 2 + 0.12, z], rot: [-Math.atan2(h - 0.1, L) / RAD, -90, 0] }, () => k.sign({ at: [0, 0.03, 0], rot: [-90, 180, 0], size: [w - 0.9, 14], text: 'THE END.\n(please\nturn over)', font: 'serif', fg: C.wine, bg: '#fff3dc' }));
}
/** Books, a carton and a tin of mice along the front of the shelf: this is no place to step off it. */
export function library(k: TrackKit): void {
  const y = MANTEL.y, T: Hex[] = [C.wine, C.green, C.blue, '#8a5a2c', C.violet]; for (let i = 0, x = 67; x < 85; i++) { const w = 2.2 + ((i * 7) % 4) * 0.6, h = 9.4 + ((i * 5) % 3) * 1.1; k.box(w - 0.1, h, 5.4, { ...gloss(T[i % 5]), at: [x + w / 2, y, -99.9], surf: 'slick' }); k.deco(() => k.box(w, 0.5, 5.6, { mat: 'gold', at: [x + w / 2, y + h * 0.72, -99.9] })); x += w; }
  present(k, [58, y + 6.2, -99.8], [13, 5, 4.4], { wrap: 4, ribbon: C.gold });
}
export function clutter(k: TrackKit): void {
  toys(k); const block = ['blockR', 'blockB', 'blockG'], drop = ['dropR', 'dropG', 'dropV'];
  for (const [x, z] of [[16, -55.6], [8, -68.8], [102, -55], [118, -69], [-28, -55.4]]) k.knock('jingle', [x, 0.06, z]);
  for (let row = 0; row < 3; row++) for (let i = 0; i <= row; i++) k.knock('pin', [40 + row * 2.6, 0.06, 95 + (i - row / 2) * 3], { rot: -90 }); // the bowling alley again, from the other end
  for (const [x, y, z, c] of [[149.6, 0.06, -8, 0], [163.6, 0.06, -9, 1], [112, 0.06, 88.8, 2], [84, 0.06, 101.6, 1], [12, 0.06, 88.6, 0], [-52, 0.06, 88.4, 2], [-82, 0.06, 76, 1], [-97.6, 0.06, 60, 0]]) k.knock(drop[c], [x, y, z]); [[139.6, -42, 0], [143, -37, 1], [146, -31, 2]].forEach(([x, z, c], i) => k.knock(block[c], [x, 0, z], { rot: 20 + i * 24 }));
  const t = TABLE.y; knock(k, 'mug', [-57, t, -4], { look: 2, scale: 1.7 }); knock(k, 'fruit', [-16, t, 0.4], { look: 1, scale: 1.8 }); knock(k, 'fruit', [-12.6, t, 2], { look: 0, scale: 1.8 }); knock(k, 'candle', [-40, t, 14], { scale: 1.7 }); k.knock('dropV', [-30, t, 11]); k.knock('dropR', [-28, t, -12.6]);
  const y = MANTEL.y; knock(k, 'bauble', [52, y, -120.6], { scale: 1.5 }); knock(k, 'figurine', [59, y, -121.4], { scale: 1.6, look: 1, rot: 180 }); for (const [x, z] of [[-64, -119.4], [-78, -107.4], [2, -110]]) k.knock('jingle', [x, y, z]);
  for (const [x, z] of [[4, 135.6], [14, 144.2]]) k.knock('pin', [x, 15, z], { rot: 180 }); k.knock('blockG', [52, 14.4, 124]); k.knock('blockR', [-40, 14.4, 124.6]);
}
/** Dotted lines for people who wonder where one might go. */
export function crumbs(k: TrackKit): void {
  const up = (h: number): V3 => lane(h, 0.1), on = (a: number): V3 => { const p = standing(garlandAt(a)); return [p[0], p[1] + 0.3, p[2]]; };
  k.kibble([[-103, 7, -62], [-111, 11, -62], [-120, 14.4, -62]], 4); k.kibble([up(6), up(30), up(54)], 6); k.kibble([[-118, 14, -114], [-110, 19.6, -114.4], [-102, 29.4, -114.4]], 4); k.kibble([[-88, 28.3, -119.6], [-70, 28.3, -118.6], [-50, 28.3, -118]], 5);
  k.kibble([[100, 26.6, -52], [88, 23, -30], [60, 17.6, -17]], 5); k.kibble([[30, 0.4, -4], [10, 0.6, 2.4], [-24, 0.9, 7], [-52, 0.9, 18]], 7); k.kibble([[-58, 8, 104], [-48, 18, 111], [-38, 18, 117]], 4); k.kibble([[-10, 15.4, 139.4], [8, 15.4, 140.4], [28, 15.4, 139]], 5);
  k.kibble([[153.8, 6.4, 52], [153, 10.4, 43], [152.8, 9, 35]], 4); k.kibble([[173.6, 11.4, 42], [174.8, 11.4, 30], [174.8, 13.6, 14], [173.6, 8, -4]], 5); k.kibble([[44, 0.6, -67], [36, 2.4, -67], [28, 4.6, -67], [18, 5.4, -66]], 4); k.kibble([on(60), on(150), on(240)], 5);
}
/** Whoever is not in a box is waiting for one. */
export function crowd(k: TrackKit): void {
  const y = MANTEL.y, L: [number, number, number, number, ('sit' | 'loaf' | 'sleep' | 'wave')?][] = [[-66, 34.5, -77.2, 0, 'wave'], [-92, 34.5, -77.2, 10, 'sit'], [-83, 34.5, -77.2, -8, 'loaf'], [-150, 21, -37, 200, 'sit'], [-141, 21, -36, 190, 'wave'], [72, 14.4, 117, 200, 'wave'], [6, 14.4, 116.6, 180, 'sit'], [16, 14.4, 117.6, 190, 'loaf'], [-13, y, -122, 10, 'sleep'], [104, 12.6, -1.4, 200, 'sleep'], [-62.9, TABLE.y + 11, 26.4, 200, 'sit'], [173, 15, 78, 250, 'sit'], [78, y, -122.4, 0, 'sit']];
  for (const [a, b, c, r, pose] of L) k.spectator([a, b, c], r, { pose });
}
