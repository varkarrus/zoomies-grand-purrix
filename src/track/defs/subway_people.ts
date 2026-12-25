// MIND THE CAT, part 8: the humans. Seven units tall, always in the way, never awake before the second coffee. One of them is not a human at all, and one is three cats in a coat.
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { BLUE, CREAM, GINGER, INK, NAVY, PINK, RED, TEAL, YELLOW } from './subway_look.ts';

const P = (tint: Hex | number, o: Partial<Prim> = {}): Prim => ({ mat: 'paint', tint, ...o });
const SKIN: Hex[] = ['#f0c29a', '#c98f66', '#8a5a40', '#f3cfae'], darker: Record<Hex, Hex> = { '#f0c29a': '#dd9a78', '#c98f66': '#a86c4c', '#8a5a40': '#6c4230', '#f3cfae': '#e8a98c' };

/** A cat's head, facing +z, about 1.1 across. Commuters keep them in bags, in coats and behind newspapers. */
export function catHead(k: TrackKit, at: V3, r: number, fur: Hex, o: { rot?: number | V3; eye?: Hex; muzzle?: Hex; asleep?: boolean } = {}): void {
  k.group({ at, rot: o.rot, scale: r }, () => {
    k.ball(1, { ...P(fur), scale: [1.1, 0.92, 0.9], seg: 12 }); k.ball(0.42, { ...P(o.muzzle ?? CREAM), at: [0, -0.3, 0.72], scale: [1.35, 0.8, 0.7], seg: 9 }); k.ball(0.13, { ...P('#ff8fa3'), at: [0, -0.12, 1.02], scale: [1.3, 0.9, 0.8], seg: 6 });
    for (const x of [-1, 1]) {
      k.cone(0.44, 0.85, { ...P(fur), at: [x * 0.62, 0.55, 0], rot: [0, 45, -x * 16], sides: 4 }); k.cone(0.24, 0.5, { ...P(PINK), at: [x * 0.62, 0.62, 0.17], rot: [0, 45, -x * 16], sides: 4 });
      if (o.asleep) k.box(0.36, 0.07, 0.08, { ...P(INK), at: [x * 0.42, 0.08, 0.84], rot: [0, x * 22, x * 8] }); else { k.ball(0.24, { mat: 'glow', tint: o.eye ?? '#d9ffb0', at: [x * 0.42, 0.12, 0.74], scale: [0.9, 1.05, 0.6], seg: 8 }); k.box(0.08, 0.32, 0.08, { ...P(INK), at: [x * 0.43, -0.03, 0.86] }); }
      for (const y of [-0.26, -0.42]) k.box(0.75, 0.035, 0.035, { ...P('#fffaf0'), at: [x * 0.86, y, 0.76], rot: [0, x * 14, x * (y < -0.3 ? -9 : 5)] });
    }
  });
}

interface Body { coat: Hex; legs: Hex; skin: Hex; shoe?: Hex; sock?: Hex; step?: number; hem?: number; wide?: number; h?: number }
/** Shoes, socks, trousers and a coat; the neck ends at `h` (6.1). Legs are solid, everything above is not. */
function body(k: TrackKit, b: Body): void {
  const st = b.step ?? 0.15, w = b.wide ?? 1, hem = b.hem ?? 2.5, h = b.h ?? 6.1;
  for (const x of [-1, 1]) { const z = x * st, X = x * 0.56 * w; k.cyl(0.55, 3.2, { ...P(b.legs), at: [X, 0.4, z * 0.6], sides: 8, only: 'collision' }); k.deco(() => k.tube([[X, 3.7, 0], [X, 0.45, z]], (t) => 0.64 - t * 0.13, { ...P(b.legs), sides: 9, straight: true, step: 1.6 })); k.box(0.86, 0.52, 1.75, { ...P(b.shoe ?? INK), at: [X, 0, z + 0.32], round: 0.2 }); if (b.sock) k.deco(() => k.cyl(0.44, 0.5, { ...P(b.sock!), at: [X, 0.36, z], sides: 9 })); }
  k.deco(() => { k.lathe([[1.42 * w, hem], [1.3 * w, hem + 0.7], [1.12 * w, 4.1], [1.22 * w, h - 1.15], [1.05 * w, h - 0.55], [0.6, h - 0.12], [0.38, h + 0.02]], { ...P(b.coat), sides: 14, scale: [1, 1, 0.84] }); k.cyl(0.36, 0.5, { ...P(b.skin), at: [0, h - 0.1, 0], sides: 9 }); });
}
interface Face { /** Cheaper by a third: for the fifty passengers. */ low?: boolean; skin: Hex; h?: number; hair?: Hex; bald?: boolean; brow?: Hex; mouth?: 'flat' | 'smile' | 'none'; nose?: number; tired?: boolean; ears?: boolean }
/** Head with a face that has not had its coffee yet. */
function head(k: TrackKit, f: Face): void {
  const y = (f.h ?? 6.1) + 0.85, d = darker[f.skin] ?? f.skin, L = f.low ? 2 : 0; k.ball(0.8, { ...P(f.skin), at: [0, y, 0.05], scale: [0.92, 1.08, 0.94], seg: 14 - L }); k.ball(f.nose ?? 0.2, { ...P(d), at: [0, y - 0.06, 0.82], scale: [0.85, 1.1, 1], seg: 8 - L });
  for (const x of [-1, 1]) {
    if (f.ears !== false) k.ball(0.2, { ...P(d), at: [x * 0.76, y - 0.02, 0], scale: [0.5, 1, 0.8], seg: 7 - L });
    k.ball(0.17, { ...P('#ffffff'), at: [x * 0.29, y + 0.14, 0.7], scale: [1, 1, 0.5], seg: 8 - L }); k.ball(0.085, { ...P(INK), at: [x * 0.27, y + 0.1, 0.79], scale: [1, 1, 0.5], seg: 6 - L / 2 }); if (f.tired) { k.ball(0.19, { ...P(d), at: [x * 0.29, y + 0.2, 0.695], scale: [1.02, 0.62, 0.56], seg: 8 - L }); k.box(0.3, 0.05, 0.05, { ...P(d), at: [x * 0.3, y - 0.1, 0.735], rot: [0, x * 18, x * 6] }); }
    k.box(0.36, 0.09, 0.1, { ...P(f.brow ?? f.hair ?? '#3b2a2a'), at: [x * 0.31, y + 0.36, 0.73], rot: [0, x * 18, x * (f.tired ? -10 : 6)] });
  }
  if (f.mouth === 'smile') k.tube([[-0.28, y - 0.4, 0.68], [0, y - 0.52, 0.72], [0.28, y - 0.4, 0.68]], 0.05, { ...P(INK), sides: 5, step: 0.15 }); else if (f.mouth !== 'none') k.box(0.36, 0.06, 0.06, { ...P(INK), at: [0, y - 0.45, 0.72] });
  if (f.hair && !f.bald) k.ball(0.86, { ...P(f.hair), at: [0, y + 0.1, -0.1], part: 0.52, scale: [0.96, 1.06, 0.98], rot: [-14, 0, 0], seg: 12 - L });
}
/** Sleeve and hand from the shoulder on side s to `hand`, bent at `elbow`. */
function arm(k: TrackKit, c: Hex, skin: Hex, s: number, elbow: V3, hand: V3, h = 6.1, low = false): void {
  k.tube([[s * 0.72, h - 0.62, 0], [s * 1.12, h - 0.82, 0.04], elbow, [elbow[0] + (hand[0] - elbow[0]) * 0.86, elbow[1] + (hand[1] - elbow[1]) * 0.86, elbow[2] + (hand[2] - elbow[2]) * 0.86]], (t) => 0.4 - t * 0.12, { ...P(c), sides: low ? 6 : 8, step: low ? 0.8 : 0.5 }); k.ball(0.27, { ...P(skin), at: hand, seg: low ? 6 : 8 });
}
const paperOpen = (k: TrackKit, y: number, z: number, tilt = 0): void => { for (const x of [-1, 1]) k.box(1.75, 2.5, 0.07, { mat: 'news', at: [x * 0.84, y, z], rot: [tilt, x * 17, 0] }); };
const cup = (k: TrackKit, at: V3): void => k.group({ at }, () => { k.cyl(0.2, 0.62, { ...P(CREAM), r2: 0.27, sides: 10 }); k.cyl(0.25, 0.26, { ...P('#a8612f'), at: [0, 0.18, 0], sides: 10 }); k.cyl(0.3, 0.09, { ...P(INK), at: [0, 0.62, 0], sides: 10 }); });

/** commuter0 .. commuter7 and sitter0 .. sitter3. */
export const HUMANS = 8;
export function people(k: TrackKit): void {
  const who: (() => void)[] = [
    () => { // the banker: bowler, moustache, umbrella, bad news
      const s = SKIN[0], c: Hex = '#33427f'; body(k, { coat: c, legs: '#6d6f8a', skin: s, sock: RED, step: 0.55 }); k.deco(() => {
        head(k, { skin: s, hair: '#5b5b6b', tired: true, mouth: 'none' }); for (const x of [-1, 1]) k.tube([[0, 6.68, 0.86], [x * 0.34, 6.6, 0.84], [x * 0.62, 6.78, 0.66]], (t) => 0.13 - t * 0.09, { ...P('#5b5b6b'), sides: 6, step: 0.2 });
        k.cyl(1.12, 0.12, { ...P(INK), at: [0, 7.42, 0], sides: 18 }); k.ball(0.82, { ...P(INK), at: [0, 7.44, 0], part: 0.5, scale: [1, 0.95, 1], seg: 14 }); k.cyl(0.84, 0.2, { ...P(RED), at: [0, 7.5, 0], sides: 18 }); k.extrude([[-0.2, 0], [0.2, 0], [0.12, -1.5], [0, -1.7], [-0.12, -1.5]], 0.1, { ...P(RED), at: [0, 6, 0.72], rot: [-12, 0, 0] });
        for (const x of [-1, 1]) arm(k, c, s, x, [x * 1.7, 4.7, 0.6], [x * 1.55, 4.9, 1.75]); paperOpen(k, 3.9, 1.95); k.tube([[1.5, 4.9, 0.5], [1.55, 1.4, 0.4]], (t) => 0.05 + 0.2 * Math.sin(Math.min(1, t * 1.3) * Math.PI), { ...P(INK), sides: 6, step: 0.5, straight: true });
      });
    },
    () => { // no time, no eye contact
      const s = SKIN[1], c: Hex = '#8f3f66'; body(k, { coat: c, legs: '#3a3a5c', skin: s, hem: 1.9, sock: YELLOW }); k.deco(() => {
        head(k, { skin: s, hair: '#3b2a2a' }); for (const x of [-1, 1]) k.box(0.5, 0.32, 0.1, { ...P(INK), at: [x * 0.3, 6.95, 0.8], round: 0.1 }); k.box(1.2, 0.08, 0.08, { ...P(INK), at: [0, 7.18, 0.78] });
        k.cyl(1.4, 0.1, { ...P('#4d2140'), at: [0, 7.42, 0], sides: 20, rot: [-4, 0, 3] }); k.cyl(0.86, 0.72, { ...P('#4d2140'), at: [0, 7.44, 0], r2: 0.72, sides: 14 }); k.cyl(0.88, 0.2, { ...P(YELLOW), at: [0, 7.5, 0], sides: 14 });
        arm(k, c, s, 1, [1.7, 4.4, 0.1], [1.62, 3.1, 0.35]); k.box(0.62, 1.6, 2.4, { ...P('#a8612f'), at: [1.75, 1.3, 0.35], round: 0.16 }); k.box(0.66, 0.28, 0.4, { ...P(YELLOW), at: [1.75, 2.2, 0.35] }); arm(k, c, s, -1, [-1.75, 4.6, 0.3], [-0.95, 5, 1.35]); k.cyl(0.34, 0.12, { ...P(CREAM), at: [-1.08, 4.9, 1.15], rot: [40, 0, 30], sides: 10 }); // the watch. The watch says no
        for (let i = 0; i < 4; i++) k.ball(0.11, { ...P(YELLOW), at: [0, 5.2 - i * 0.8, 0.95 + i * 0.03], seg: 6 });
      });
    },
    () => { // nobody has ever seen this gentleman's face
      const s = '#e9965a' as Hex, c: Hex = '#3f8068'; body(k, { coat: c, legs: '#6b5a52', skin: s, sock: '#ffffff', step: 0.1 }); k.deco(() => {
        catHead(k, [0, 6.95, 0.1], 0.86, GINGER); for (const x of [-1, 1]) { arm(k, c, CREAM, x, [x * 1.75, 5, 0.6], [x * 1.62, 5.7, 1.7]); k.ball(0.32, { ...P(CREAM), at: [x * 1.62, 5.72, 1.72], seg: 8 }); } paperOpen(k, 4.75, 1.85, -6);
        k.tube([[0, 2.9, -0.9], [0.3, 2.2, -1.7], [1, 2.4, -2.3], [1.3, 3.4, -2.2]], (t) => 0.26 - t * 0.08, { ...P(GINGER), sides: 8, step: 0.4 });
      });
    },
    () => { // expects rain, underground
      const s = SKIN[3], c: Hex = YELLOW; body(k, { coat: c, legs: '#4a6f9a', skin: s, shoe: RED, sock: RED, hem: 2.2, wide: 1.08, step: 0.45 }); k.deco(() => {
        for (const x of [-0.6, 0.6]) k.cyl(0.74, 1.5, { ...P(RED), at: [x * 1.02, 0.25, x * 0.62], r2: 0.78, sides: 10 }); k.ball(0.98, { ...P(c), at: [0, 6.95, -0.16], part: 0.62, rot: [-38, 0, 0], seg: 14 }); head(k, { skin: s, hair: '#e0b060', mouth: 'smile', ears: false });
        k.box(2.3, 2.9, 1.5, { ...P(TEAL), at: [0, 3.2, -1.45], round: 0.4 }); k.box(1.7, 1.1, 0.5, { ...P(NAVY), at: [0, 3.5, -2.2], round: 0.2 }); for (const x of [-1, 1]) { k.tube([[x * 0.7, 5.8, 0.4], [x * 0.85, 4.8, 0.95], [x * 0.95, 3.7, 0.5]], 0.13, { ...P(NAVY), sides: 5, step: 0.5 }); arm(k, c, s, x, [x * 1.7, 4.6, 0.5], [x * 0.95, 4.5, 1.15]); }
        catHead(k, [0.1, 6.5, -1.6], 0.72, '#8d8aa0', { rot: 24 }); for (const x of [-0.55, 0.65]) k.ball(0.22, { ...P(CREAM), at: [x, 6.02, -1.25], seg: 7 });
      });
    },
    () => { // cannot hear the announcements either
      const s = SKIN[2], c: Hex = TEAL; body(k, { coat: c, legs: '#3f4f8a', skin: s, shoe: CREAM, sock: GINGER, hem: 3.3, wide: 1.05 }); k.deco(() => {
        k.cyl(1.32, 0.42, { ...P(NAVY), at: [0, 3.2, 0], sides: 14, scale: [1.05, 1, 0.78] }); head(k, { skin: s, tired: true }); k.ball(0.88, { ...P(RED), at: [0, 7.05, -0.06], part: 0.5, scale: [1, 1.2, 1], seg: 12 }); k.cyl(0.9, 0.3, { ...P('#b53c30'), at: [0, 7.02, -0.02], sides: 14 }); k.ball(0.24, { ...P(CREAM), at: [0, 8.16, -0.06], seg: 8 });
        k.torus(0.92, 0.09, { ...P(INK), at: [0, 6.98, -0.05], rot: [90, 0, 0], arc: 180, seg: 14, sides: 5 }); for (const x of [-1, 1]) k.cyl(0.36, 0.34, { ...P(INK), at: [x * 0.7, 6.95, 0], rot: [0, 0, -x * 90], sides: 12 });
        arm(k, c, s, -1, [-1.7, 4.4, 0.5], [-0.75, 5, 1.5]); k.box(0.52, 0.95, 0.09, { ...P(INK), at: [-0.68, 5, 1.6], rot: [-28, 0, 0], round: 0.05 }); k.box(0.42, 0.78, 0.05, { mat: 'glow', tint: '#bfe6ff', at: [-0.68, 5.1, 1.52], rot: [-28, 0, 0] }); arm(k, c, s, 1, [1.65, 4.4, 0.4], [1.3, 4.3, 1.5]); cup(k, [1.3, 4.2, 1.75]);
      });
    },
    () => { // three cats in a trench coat. Ticket, please
      const c: Hex = '#d8a868', f = ['#3d3a55', GINGER, '#f4efe6'] as Hex[]; for (const x of [-1, 1]) { k.cyl(0.34, 2.2, { ...P(f[0]), at: [x * 0.55, 0.1, x * 0.2], sides: 8 }); k.deco(() => k.ball(0.42, { ...P(CREAM), at: [x * 0.55, 0.26, x * 0.2 + 0.2], scale: [1, 0.7, 1.3], seg: 9 })); }
      k.deco(() => {
        k.lathe([[1.5, 1.5], [1.36, 2.4], [1.18, 3.6], [1.3, 4.6], [1.12, 5.6], [0.7, 6.05], [0.45, 6.2]], { ...P(c), sides: 14, scale: [1, 1, 0.82] }); k.cyl(1.25, 0.36, { ...P('#a8763c'), at: [0, 3.5, 0], sides: 14, scale: [1, 1, 0.82] }); k.box(0.5, 0.5, 0.14, { ...P(YELLOW), at: [0, 3.42, 1] }); for (const x of [-1, 1]) k.extrude([[0, 0], [0.75, -0.1], [0.5, 1], [0.05, 1.15]].map(([a, b]): [number, number] => [a * x, b]), 0.14, { ...P('#e8bd80'), at: [x * 0.06, 5, 0.86], rot: [-10, 0, 0] });
        catHead(k, [0, 2.5, 0.85], 0.55, f[0], { eye: '#ffe08a' }); for (const x of [-1, 1]) k.ball(0.2, { ...P(CREAM), at: [x * 0.5, 2.05, 1.25], seg: 7 }); // the one in the middle is losing his grip
        catHead(k, [0, 6.95, 0.1], 0.88, f[2]); for (const x of [-1, 1]) k.tube([[0, 6.68, 1], [x * 0.36, 6.58, 0.98], [x * 0.7, 6.8, 0.8]], (t) => 0.15 - t * 0.1, { ...P(INK), sides: 6, step: 0.2 });
        k.cyl(1.35, 0.1, { ...P('#7d5a34'), at: [0, 7.5, 0], sides: 20, rot: [0, 0, -7] }); k.cyl(0.84, 0.66, { ...P('#7d5a34'), at: [0, 7.52, 0], r2: 0.68, sides: 14, rot: [0, 0, -7] }); k.cyl(0.87, 0.2, { ...P(INK), at: [0, 7.58, 0], sides: 14, rot: [0, 0, -7] });
        for (const [x, e, h, col] of [[-1, [-1.85, 4.9, 0.3], [-2.1, 4.1, 1], f[1]], [1, [1.8, 5, 0.6], [1.5, 5.6, 1.5], f[1]]] as [number, V3, V3, Hex][]) { arm(k, c, col, x, e, h); k.ball(0.36, { ...P(CREAM), at: h, seg: 8 }); } k.box(0.7, 0.42, 0.05, { ...P(YELLOW), at: [1.5, 5.8, 1.72], rot: [0, 0, 12] });
        k.tube([[0.3, 2.2, -1], [0.7, 1.5, -1.9], [1.6, 1.6, -2.4], [2, 2.6, -2.3]], (t) => 0.24 - t * 0.07, { ...P(f[1]), sides: 8, step: 0.4 }); k.tube([[-0.4, 4.4, -0.9], [-1, 4.2, -1.8], [-1.2, 5, -2.3]], (t) => 0.22 - t * 0.07, { ...P(f[2]), sides: 8, step: 0.4 });
      });
    },
    () => { // knows where the fish is cheapest
      const s = SKIN[3], c: Hex = '#8a4a9e'; body(k, { coat: c, legs: '#c98f66', skin: s, shoe: '#5a4030', hem: 1.5, wide: 1.16, h: 5 }); k.deco(() => {
        head(k, { skin: s, h: 5, mouth: 'smile', brow: '#cfcad6', nose: 0.24 }); k.ball(0.92, { ...P(RED), at: [0, 5.93, -0.12], part: 0.6, rot: [-30, 0, 0], seg: 12 }); k.extrude([[-0.3, 0], [0.3, 0], [0.18, -0.6], [-0.18, -0.6]], 0.2, { ...P(RED), at: [0, 5.12, 0.6] }); for (const x of [-1, 1]) k.torus(0.3, 0.05, { ...P(YELLOW), at: [x * 0.31, 5.98, 0.84], rot: [90, 0, 0], seg: 14, sides: 4 });
        for (let i = 0; i < 5; i++) k.ball(0.1, { ...P(YELLOW), at: [0, 4.2 - i * 0.6, 1.02 + i * 0.03], seg: 6 }); arm(k, c, s, -1, [-1.75, 3.4, 0.2], [-1.6, 2.6, 0.7], 5); arm(k, c, s, 1, [1.7, 3.5, 0.3], [1.5, 3, 1.1], 5);
        k.box(1.7, 1.8, 0.9, { ...P(CREAM), at: [-1.75, 0.9, 0.8], round: 0.2 }); k.box(1.72, 0.3, 0.92, { ...P(RED), at: [-1.75, 1.6, 0.8] }); k.group({ at: [-2.05, 2.6, 0.75], rot: [0, 0, 14] }, () => { k.ball(0.4, { ...P('#7fa8d9'), at: [0, 0.2, 0], scale: [0.8, 2, 0.5], seg: 9 }); k.extrude([[0, 0.7], [0.55, 1.6], [0, 1.35], [-0.55, 1.6]], 0.14, { ...P('#5f86bd') }); }); k.cyl(0.18, 2.2, { ...P('#e0a050'), at: [-1.4, 2, 0.8], rot: [0, 0, -12], sides: 7 }); // supper
      });
    },
    () => { // plays the double bass. Travels with the double bass
      const s = SKIN[1], c: Hex = '#4d5fa8'; body(k, { coat: c, legs: '#3b3350', skin: s, sock: GINGER, hem: 2.8 }); k.deco(() => {
        head(k, { skin: s, hair: '#c98a3c', tired: true }); k.torus(0.66, 0.28, { ...P(GINGER), at: [0, 6.02, 0], seg: 16, sides: 7 }); k.box(0.5, 2, 0.2, { ...P(GINGER), at: [0.4, 4.1, 0.95], rot: [-6, 0, -5], round: 0.08 }); for (const x of [-1, 1]) arm(k, c, s, x, [x * 1.65, 4.7, 0.7], [x * 0.8, 5.2, 1.1]);
        const o: [number, number][] = [[-1.7, 1.6], [-1.75, 3], [-1.15, 4.1], [-1.35, 5.3], [-0.75, 6.4], [-0.5, 8], [-0.6, 9.3], [0.6, 9.3], [0.5, 8], [0.75, 6.4], [1.35, 5.3], [1.15, 4.1], [1.75, 3], [1.7, 1.6], [0.9, 0.9], [-0.9, 0.9]]; k.group({ at: [0, 0.3, -1.6], rot: [4, 0, 5] }, () => { k.extrude(o, 1.4, { ...P('#6d3b2c') }); k.extrude(o.map(([x, y]): [number, number] => [x * 0.8, 0.5 + y * 0.9]), 1.5, { ...P('#8a5038') }); catHead(k, [0.1, 10, 0], 0.75, '#f4efe6', { rot: 20, asleep: true }); k.ball(0.8, { ...P('#f4efe6'), at: [0, 9.6, -0.5], scale: [0.9, 0.7, 1.2], seg: 10 }); });
      });
    },
  ];
  who.forEach((f, i) => k.prop(`commuter${i}`, f));
  const seated = (c: Hex, legs: Hex, skin: Hex, shoe: Hex = INK) => { for (const x of [-0.5, 0.5]) { k.tube([[x, 0.45, 0], [x, 0.5, 1.35], [x, -1.35, 1.6]], 0.4, { ...P(legs), sides: 7, step: 0.8, straight: true }); k.box(0.76, 0.44, 1.5, { ...P(shoe), at: [x, -1.72, 1.85] }); } k.lathe([[1.02, 0], [1.1, 0.8], [1.02, 1.9], [0.86, 2.5], [0.36, 2.9]], { ...P(c), sides: 12, scale: [1, 1, 0.78] }); k.cyl(0.3, 0.4, { ...P(skin), at: [0, 2.8, 0], sides: 8 }); };
  const ride: (() => void)[] = [
    () => { const s = SKIN[1]; seated('#8a4a5e', '#4a4a6e', s); k.group({ at: [0, 2.8, 0] }, () => head(k, { low: true, h: 0, skin: s, hair: '#3b2a2a', tired: true })); k.group({ at: [0, 1.45, 1.4], rot: [-12, 0, 0] }, () => { for (const x of [-1, 1]) k.box(1.45, 1.95, 0.07, { mat: 'news', at: [x * 0.7, 0, 0], rot: [0, x * 15, 0] }); }); for (const x of [-1, 1]) k.ball(0.24, { ...P(s), at: [x * 1.35, 2.1, 1.35], seg: 7 }); },
    () => { const s = SKIN[2]; seated(TEAL, '#3b3350', s, CREAM); k.group({ at: [0.08, 2.75, 0.15], rot: [20, 0, -16] }, () => head(k, { low: true, h: 0, skin: s, tired: true, mouth: 'none', hair: '#2b2030' })); for (const x of [-1, 1]) arm(k, TEAL, s, x, [x * 1.3, 1.4, 0.4], [x * 0.35, 0.95, 1.1], 2.9, true); }, // sleeping past his stop since Tuesday
    () => { const s = SKIN[0]; seated(NAVY, '#6d6f8a', s); k.group({ at: [0, 2.8, 0] }, () => { head(k, { low: true, h: 0, skin: s, hair: '#7a4a2a' }); k.cyl(1.05, 0.1, { ...P(INK), at: [0, 1.35, 0], sides: 16 }); k.ball(0.78, { ...P(INK), at: [0, 1.36, 0], part: 0.5, seg: 12 }); }); k.group({ at: [0, 1.7, 1.35], rot: [-14, 0, 0] }, () => { for (const x of [-1, 1]) k.box(1.45, 1.95, 0.07, { mat: 'news', at: [x * 0.7, 0, 0], rot: [0, x * 15, 0] }); }); },
    () => { const s = SKIN[3]; seated('#9b86c9', '#5f7f6a', s, '#a8612f'); k.group({ at: [0, 2.8, 0] }, () => head(k, { low: true, h: 0, skin: s, hair: '#e0b060', mouth: 'smile' })); k.ball(0.8, { ...P(GINGER), at: [0, 1, 1.15], scale: [1.2, 0.72, 1], seg: 11 }); catHead(k, [0.55, 1.5, 1.6], 0.5, GINGER, { asleep: true }); k.tube([[-0.8, 0.8, 1], [-1.2, 0.3, 1.5], [-1, -0.3, 1.8]], (t) => 0.2 - t * 0.06, { ...P(GINGER), sides: 7, step: 0.4 }); for (const x of [-1, 1]) arm(k, '#9b86c9', s, x, [x * 1.35, 1.5, 0.4], [x * 0.55, 1.5, 1.15], 2.9, true); }, // carrying a cat, as required
  ];
  ride.forEach((f, i) => k.prop(`sitter${i}`, () => k.deco(f)));
}
