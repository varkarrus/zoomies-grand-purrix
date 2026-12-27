// KITTEN SCHOOL, part 3: the attic itself, and the classroom around the start.
import type { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, oval, paint, pipe } from '../props/home.ts';
import { curved, line } from './school_chalk.ts';
import { C, TOYS, brick } from './school_look.ts';
import { LANE1, LANE4, LINE, ROOM, ease, since } from './school_plan.ts';

const { x0, x1, z: Z, low: LOW, ridge: TOP } = ROOM, W = x1 - x0, CX = (x0 + x1) / 2, RISE = TOP - LOW, SLOPE = Math.hypot(Z, RISE), PITCH = (Math.atan2(RISE, Z) * 180) / Math.PI;
/** Height of the roof above a point on the floor. */
export const roofAt = (z: number): number => LOW + ((Z - Math.abs(z)) * RISE) / Z;
const RAFTERS = Array.from({ length: 9 }, (_, i) => x0 + 19 + i * 34);
/** Roof windows, each between two rafters: x of the middle, and the side of the roof. */
const PANES: [number, 1 | -1][] = [[-76, -1], [-8, -1], [60, -1], [128, -1], [-110, 1], [-42, 1], [26, 1], [94, 1]];
const PANE = { w: 27, u0: 40, u1: 86 };

export function attic(k: TrackKit): void {
  k.box(W, 2, Z * 2, { mat: 'floor', at: [CX, -2, 0], world: true });
  // walls have only an inside, so that they never get in the way of a camera; what stops the cats stands behind them
  const wall = (a: [number, number], b: [number, number], h: number, dado: number): void => { const p = (q: [number, number], y: number): V3 => [q[0], y, q[1]]; k.quad(p(a, 0), p(b, 0), p(b, dado), p(a, dado), { mat: 'panel', world: true, solid: false, id: 0.12 }); if (h > dado) k.quad(p(a, dado), p(b, dado), p(b, h), p(a, h), { mat: 'wall', world: true, solid: false, id: 0.16 }); };
  wall([x0, -Z], [x1, -Z], LOW, 12); wall([x1, Z], [x0, Z], LOW, 12); wall([x1, -Z], [x1, Z], 13, 13); wall([x0, Z], [x0, -Z], 13, 13);
  for (const [x, z, w, d] of [[CX, -Z - 2, W + 8, 4], [CX, Z + 2, W + 8, 4], [x0 - 2, 0, 4, Z * 2], [x1 + 2, 0, 4, Z * 2]]) k.blocker(w, 44, d, { at: [x, 0, z], surf: 'road' });
  for (const s of [-1, 1]) {
    const X = s > 0 ? x1 : x0, hole = grow(oval(13.4, 13.4, 28), 1, 1, 0, 62);
    k.group({ at: [X, 0, 0], rot: s > 0 ? -90 : 90 }, () => { // a gable: the front of the group looks into the room
      k.extrude([[-Z, 13], [Z, 13], [Z, LOW], [0, TOP], [-Z, LOW]], 0.5, { mat: 'wall', at: [0, 0, -0.25], holes: [hole], solid: false, id: 0.16 });
      k.deco(() => { k.cyl(13.8, 0.3, { mat: 'rain', at: [0, 62, -2.5], rot: [90, 0, 0], sides: 28 }); k.torus(13.6, 1.1, paint(C.cream, [0, 62, 0], { rot: [90, 0, 0], seg: 36, sides: 6 })); k.box(1, 27, 1, paint(C.cream, [0, 48.5, -0.6])); k.box(27, 1, 1, paint(C.cream, [0, 61.5, -0.6])); for (const [w, h, d, y] of [[Z * 2, 1.7, 1, 0], [Z * 2, 1, 1.3, 13]]) k.box(w, h, d, paint(C.cream, [0, y, d / 2])); });
    });
    k.deco(() => { for (const [h, d, y] of [[1.7, 1, 0], [1, 1.3, 12]]) k.box(W, h, d, paint(C.cream, [CX, y, s * (Z - d / 2)])); k.box(W, 3.4, 3, { mat: 'timber', at: [CX, LOW - 2, s * (Z - 1.5)], uvRot: 0 }); });
    roof(k, s as 1 | -1);
  }
  k.deco(() => { k.box(W, 4, 4, { mat: 'timber', at: [CX, TOP - 6, 0] }); for (const x of RAFTERS) { k.box(66, 4.4, 3.2, { mat: 'timber', at: [x, 70, 0], rot: 90 }); k.box(3, 22, 3, { mat: 'timber', at: [x, 74, 0] }); } });
}

const bar = (at: V3): ReturnType<typeof paint> => ({ mat: 'frame', at, id: 0.41 }); // window frames against the light: flat, no shadow frays on them
/** One side of the roof: boards with holes for the windows, and the rafters under them. */
function roof(k: TrackKit, s: 1 | -1): void {
  const mine = PANES.filter((p) => p[1] === s).map(([x]) => (x - CX) * -s).sort((a, b) => a - b), { w, u0, u1 } = PANE;
  k.group({ at: [CX, LOW, s * Z], rot: [-PITCH, s > 0 ? 180 : 0, 0] }, () => k.deco(() => {
    const board = (a: number, b: number, c: number, d: number): void => { k.box(b - a, 1.4, d - c, { mat: 'boards', at: [(a + b) / 2, 0, (c + d) / 2], uvAt: [(a + b) / 2, -(c + d) / 2], id: 0.4 }); };
    board(-W / 2, W / 2, 0, u0); board(-W / 2, W / 2, u1, SLOPE); let x = -W / 2; for (const m of mine) { board(x, m - w / 2, u0, u1); x = m + w / 2; } board(x, W / 2, u0, u1);
    for (const X of RAFTERS) k.box(3.4, 4.4, SLOPE, { mat: 'timber', at: [(X - CX) * -s, -4.4, SLOPE / 2], uvRot: 90 });
    for (const m of mine) {
      k.box(w, 0.3, u1 - u0, { mat: 'rain', at: [m, 1.6, (u0 + u1) / 2], uvAt: [m, 0] }); for (const q of [-1, 1]) { k.box(1.6, 3, u1 - u0 + 3.2, bar([m + q * (w / 2 + 0.4), -1, (u0 + u1) / 2])); k.box(w, 3, 1.6, bar([m, -1, q > 0 ? u1 + 0.6 : u0 - 0.6])); }
      k.box(0.8, 1.2, u1 - u0, bar([m, 0.4, (u0 + u1) / 2])); for (const t of [1 / 3, 2 / 3]) k.box(w, 1.2, 0.8, bar([m, 0.4, u0 + (u1 - u0) * t]));
    }
  }));
}

/** Warm lamps against the grey afternoon. */
export function lamps(k: TrackKit): void {
  const hang = (x: number, z: number, y: number, color: string, scale = 2.4): void => { const top = Math.abs(z) < 32 ? 70 : roofAt(z) - 4.6, drop = (top - y) / scale; H.pendantLamp(k, [x, top, z], { drop: Math.round(drop * 4) / 4, color: color as '#ffffff', scale, light: false, solid: false }); k.deco(() => k.cyl(scale * 6.6, 20, { mat: 'light', at: [x, y - 19.4, z], r2: scale * 2.1, sides: 28, open: true })); k.light([x, y - 1.4, z], '#ffcf90', { intensity: y > 38 ? 3.4 : 2.9, radius: y > 38 ? 86 : 62 }); };
  hang(43, -68, 27, C.teal); hang(-59, -66, 27, C.rasp); hang(9, LANE4 + 2, 50, C.sun, 3); hang(-93, -30, 40, C.teal); hang(77, 70, 28, C.rasp); hang(-25, 70, 28, C.sun); hang(-93, 50, 34, C.teal); hang(9, 31, 44, C.rasp, 3);
}

// ------------------------------------------------------------------------------------------------ the classroom

/** Pencil on its end. */
function pencil(k: TrackKit, at: V3, h: number, r: number, c: string): void {
  k.group({ at }, () => { k.cyl(r, 1.6, paint('#f59aa8', undefined, { sides: 12 })); k.cyl(r * 1.05, 1.5, H.metal(H.GOLD, [0, 1.6, 0], { sides: 12 })); k.cyl(r, h, gloss(c as '#ffffff', [0, 3.1, 0], { sides: 6, flat: true })); k.cyl(r, r * 2.3, paint(C.beech, [0, 3.1 + h, 0], { sides: 6, r2: r * 0.3, flat: true })); k.cyl(r * 0.3, r * 0.75, paint(c as '#ffffff', [0, 3.1 + h + r * 2.3, 0], { sides: 6, r2: 0.05 })); });
}
/** Start and finish: two pencils and a blackboard on a swivel. It turns round when somebody comes out of the last bend. */
export function arch(k: TrackKit): void {
  k.zone('trigger', [-101, 7, -52], [34, 16, 4], { name: 'finale' }); // in the middle of the last bend: the board must have turned before the card about the zoomies covers it
  k.zone('trigger', [LINE + 20, 7, LANE1], [4, 16, 34], { name: 'sfx:bell', when: (t) => t < 4 }); // school begins, once
  k.group({ at: [LINE, 0, LANE1] }, () => { pencil(k, [0, 0, -14], 21, 1.7, C.sun); pencil(k, [0, 0, 14], 21, 1.7, C.rasp); });
  const say = (q: 1 | -1, big: string, small: string): void => { k.group({ rot: [0, 0, q > 0 ? 0 : 180] }, () => { k.sign({ at: [-0.75, small ? 1.1 : 0, 0], rot: -90, size: [21.5, small ? 5.2 : 7.6], text: big, font: 'hand', fg: C.chalk }); if (small) k.sign({ at: [-0.75, -3, 0], rot: -90, size: [17, 1.9], text: small, font: 'hand', fg: C.sun }); }); };
  // On the back is something for those who glide in from behind. The praise would be upside down for them: it waits under the floor until the board starts to turn, and then they swap.
  const swing = (when: 'always' | 'before' | 'after') => (t: number, p: Vector3, q: Quaternion, ctx: MotionContext): void => { const d = since(t, ctx, 'finale', 25) - 0.85, a = Math.PI * ease(d / 1.3) + 0.03 * Math.sin(t * 1.3) + (d > 1.3 ? 0.16 * Math.exp(-(d - 1.3) * 1.6) * Math.sin((d - 1.3) * 7) : 0); p.set(LINE, when === 'always' || (d < 0.02) === (when === 'before') ? 20.4 : -60, LANE1); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); };
  k.mover('blackboard', { solid: false, motion: swing('always'), build: () => { k.box(1, 9.4, 24, { mat: 'slate', at: [0, -4.7, 0] }); for (const s of [-1, 1]) { k.box(1.5, 0.9, 25.4, paint(C.timber, [0, s * 4.9 - 0.45, 0], { id: 0.41 })); k.box(1.5, 10.4, 0.9, paint(C.timber, [0, -5.2, s * 12.4], { id: 0.41 })); } say(1, 'KITTEN SCHOOL', 'come in and break something'); } });
  k.mover('praise', { solid: false, motion: swing('after'), build: () => say(-1, 'WELL DONE.\nHAVE A NAP.', '') });
  k.mover('small-print', { solid: false, motion: swing('before'), build: () => { k.sign({ at: [0.75, 1, 0], rot: 90, size: [21, 5.2], text: 'If you can read this,\nyou are flying.', font: 'hand', fg: C.chalk }); k.sign({ at: [0.75, -3.1, 0], rot: 90, size: [16, 1.7], text: '(see school rule 3)', font: 'hand', fg: C.sun }); } });
  k.deco(() => { for (let i = 0; i < 4; i++) for (let j = 0; j < 17; j++) if ((i + j) & 1) k.box(1, 0.05, 1, paint(C.white, [LINE - 1.5 + i, 0.09, LANE1 - 8 + j], { id: 0.33 })); k.box(4.1, 0.04, 17.1, paint(C.ink, [LINE, 0.07, LANE1], { id: 0.33 })); });
}

/** The front of the class: the big blackboard, and the teacher, who has seen it all. */
export function teacher(k: TrackKit): void {
  k.group({ at: [x1 - 0.4, 9, -68], rot: -90 }, () => {
    k.box(37, 22, 0.8, { mat: 'slate', at: [0, 0, 0], solid: false }); k.deco(() => { for (const [w, h, x, y] of [[39, 1.3, 0, -1], [39, 1.3, 0, 21.8], [1.3, 24, -18.9, -1], [1.3, 24, 18.9, -1]]) k.box(w, h, 1.8, paint(C.timber, [x, y, 0.3], { id: 0.41 })); k.box(30, 0.5, 2.4, paint(C.beech, [0, 0.2, 1.4])); for (const [x, c] of [[-9, C.white], [-6.6, C.sun], [8, '#ff9bb0']] as const) k.cyl(0.28, 1.8, paint(c, [x, 1, 1.8], { rot: [0, 0, 84], sides: 6 })); });
    k.sign({ at: [0, 16.8, 0.5], size: [31, 5.4], text: 'Today: everything', font: 'hand', fg: C.chalk }); k.sign({ at: [8.6, 9.3, 0.5], size: [17, 8.8], text: '1. run\n2. jump\n3. look innocent', font: 'hand', fg: C.sun });
    k.deco(() => k.group({ at: [-11, 7.2, 0.5], scale: [1.7, 1.7, 1] }, () => { const cat: H.P2[] = [[-2.2, -1.5], [-2.6, 0], [-1.7, 1.2], [-1.6, 2.4], [-0.8, 1.7], [0.6, 1.7], [1.4, 2.4], [1.5, 1.1], [2.2, 0], [1.9, -1.5], [-2.2, -1.5]]; line(k, cat, 0.3); for (const s of [-1, 1]) line(k, [[s * 0.9 - 0.4 - 0.1, 0.6], [s * 0.9 - 0.1, 0.35], [s * 0.9 + 0.3, 0.6]], 0.22); line(k, [[-0.5, -0.1], [-0.1, -0.4], [0.3, -0.1]], 0.22); }));
  });
  // when the last bend is done, the next lesson is pinned over it: it hangs straight ahead of whoever crosses the line
  k.mover('tomorrow', { solid: false, motion: (t, p, q, ctx) => { const d = since(t, ctx, 'finale', 25) - 1, u = ease(d / 0.6), a = 0.05 + 0.03 * Math.sin(t * 0.9) + (d > 0.6 ? 0.12 * Math.exp(-(d - 0.6) * 2) * Math.sin((d - 0.6) * 8) : 0), c = Math.cos(a / 2) * Math.SQRT1_2, s = Math.sin(a / 2) * Math.SQRT1_2; p.set(x1 - 1.5, d < 0 ? -60 : 43 - 17.2 * u, -68); q.set(-s, -c, s, c); }, build: () => { k.sign({ at: [0, 0, 0], size: [32.6, 6.8], text: 'Tomorrow: nap', font: 'hand', fg: C.ink, bg: '#fff8e2' }); k.deco(() => { for (const s of [-1, 1]) k.ball(0.55, gloss(C.rasp, [s * 14.6, 2.3, 0.3], { seg: 9 })); }); } });
  // the wing chair with the old gentleman in it
  k.group({ at: [148, 0, -78], rot: -72, scale: 1.25 }, () => {
    k.box(13, 4.4, 10, { mat: 'p-home-tufted', tint: '#4f9a94', at: [0, 1.4, 0], round: 1 }); k.box(13, 15, 3.4, { mat: 'p-home-tufted', tint: '#4f9a94', at: [0, 1.4, -5], round: 1.4 }); for (const s of [-1, 1]) { k.box(3, 8, 11, { mat: 'p-home-tufted', tint: '#458c87', at: [s * 6.6, 1.4, -0.4], round: 1.3 }); k.cyl(0.6, 1.6, paint(C.timber, [s * 5.4, 0, 3.6], { r2: 0.8 })); }
    k.box(9.6, 1.2, 8, { mat: 'p-home-dots', tint: '#ffd9a0', at: [0, 5.4, 0.4], round: 0.55 });
  });
  k.group({ at: [153.5, 0, -54.6], rot: -90 }, () => { k.box(12, 1, 7, paint(C.timber, [0, 7.4, 0])); for (const s of [-1, 1]) k.box(3.4, 7.4, 6, paint('#b97a4a', [s * 4, 0, 0])); H.bookStack(k, [-3.4, 8.4, 0.4], { scale: 1.5, seed: 3 }); H.fruit(k, [2.4, 8.4, 1.4], { kind: 'apple', scale: 1.8 }); H.tableLamp(k, [4.3, 8.4, -1.4], { color: C.sun, scale: 1.1, light: false }); });
  const old = { at: [148, 8.5, -78] as V3, yaw: (-72 * Math.PI) / 180 };
  k.mover('teacher', { solid: false, motion: (t, p, q) => { p.set(old.at[0], old.at[1] + 0.16 * Math.sin(t * 1.5), old.at[2]); q.set(0, Math.sin(old.yaw / 2), 0, Math.cos(old.yaw / 2)); }, build: () => oldCat(k) });
  k.mover('zzz', { solid: false, motion: (t, p, q) => { const u = (t * 0.22) % 1; p.set(144.6 - u * 3, 15 + u * 10, -79.5 - u * 9 + Math.sin(u * 7) * 1.2); q.set(0, Math.sin(-Math.PI / 4), 0, Math.cos(-Math.PI / 4)); }, build: () => { k.sign({ at: [0, 0, 0], size: [3.4, 3.4], text: 'Z', font: 'hand', fg: C.white }); k.sign({ at: [2.6, -2.6, 0], size: [2.2, 2.2], text: 'z', font: 'hand', fg: C.white }); } });
}
/** Asleep since the first bell of some other term. Faces +z. */
function oldCat(k: TrackKit): void {
  const fur = '#a7a3bd', pale = '#efe6e0'; k.group({ scale: 1.25 }, () => {
    k.ball(4, gloss(fur, [0, 2.1, -0.6], { squash: 0.62, id: 0.3, seg: 26 })); k.ball(2.1, gloss(fur, [0, 2.7, 2.3], { squash: 0.86, id: 0.36, seg: 22 })); for (const s of [-1, 1]) { k.cone(0.72, 1.3, gloss(fur, [s * 1.2, 4, 2.1], { rot: [0, 0, -s * 16], sides: 6, id: 0.36 })); k.ball(0.75, gloss(pale, [s * 1.15, 0.55, 3.3], { squash: 0.7, seg: 14 })); for (const q of [-0.24, 0.14]) k.add(H.stroke([[0, 0.24], [0.03, 0], [0, -0.22]], 0.09), paint('#9d8f9f', [s * 1.15 + q, 0.5, 4.06])); k.ball(0.62, paint(pale, [s * 0.5, 2.25, 4.05], { squash: 0.8, id: 0.4, seg: 14 })); for (const q of [0, 1]) k.add(H.bar([s * 0.9, 2.2 + q * 0.2, 4.2], [s * 2.6, 2 + q * 0.7, 4.3], 0.045, 0.03, 4), paint(C.white)); }
    k.ball(0.2, paint('#ff9d94', [0, 2.72, 4.5], { seg: 6 })); k.add(pipe([[2.6, 0.7, -2.4], [3.9, 0.7, 0], [3.2, 0.7, 2.4], [1.7, 0.8, 3.6]], 0.55, { sides: 7 }), gloss(fur, undefined, { id: 0.5 }));
    // half-moon glasses, and a cap with a tassel
    for (const s of [-1, 1]) k.torus(0.62, 0.07, H.metal(H.GOLD, [s * 0.86, 3.02, 4.35], { rot: [90, 0, 0], seg: 22, sides: 5 })); k.box(3.6, 0.22, 3.6, paint(C.ink, [0, 4.75, 1.7], { rot: [-9, 30, 0] })); k.cyl(1.25, 0.8, paint(C.ink, [0, 4.1, 1.8], { sides: 12 })); k.add(pipe([[0, 5, 1.7], [1.3, 5, 2.6], [1.9, 4.2, 3.1], [1.9, 3.4, 3.2]], 0.07, { sides: 4 }), paint(C.sun));
    // somebody has been here with a crayon
    const head = (x: number, y: number): number => 2.34 + Math.sqrt(Math.max(0.15, 4.41 - x * x - ((y - 2.7) / 0.86) ** 2)), onFace = (x: number, y: number): number => { const t = ease((Math.abs(x) - 0.55) / 0.75); return 4.74 * (1 - t) + (head(x, y) + 0.1) * t; };
    for (const s of [-1, 1]) { k.add(H.warp(H.stroke(curved([[s * 0.42, 3.24], [s * 0.66, 3.03], [s * 1, 2.99], [s * 1.3, 3.2]], 4), 0.2), (x, y) => [x, y, head(x, y) + 0.04]), paint(C.ink)); k.add(H.warp(H.stroke(curved([[s * 0.4, 3.72], [s * 0.95, 3.92], [s * 1.5, 3.66], [s * 1.86, 3.16]], 4), 0.32), (x, y) => [x, y, head(x, y) + 0.07]), paint(pale)); }
    for (const s of [-1, 1]) k.add(H.warp(H.stroke(curved([[s * 0.05, 2.42], [s * 0.6, 2.14], [s * 1.2, 2.2], [s * 1.62, 2.62], [s * 1.5, 2.98], [s * 1.26, 2.76]], 5), 0.27), (x, y) => [x, y, onFace(x, y)]), paint('#ffd940', undefined, { id: 0.47 }));
  });
}

/** Two rows of desks, and the class on top of them. */
export function classroom(k: TrackKit): void {
  k.prop('desk', () => { // faces +z
    k.box(6.2, 0.5, 3.8, { mat: 'chestwood', at: [0, 3.1, 0.4], rot: [6, 0, 0] }); for (const s of [-1, 1]) { k.box(0.6, 3.1, 3, paint(C.teal, [s * 2.6, 0, 0.3])); k.box(0.6, 1.5, 1.8, paint(C.teal, [s * 2.1, 0, -4])); } k.box(5.2, 0.5, 2.6, { mat: 'chestwood', at: [0, 1.5, -4] });
  });
  const poses = ['sit', 'wave', 'loaf', 'sit', 'sleep', 'sit', 'wave'] as const; let n = 0;
  for (const z of [-59.2, -50.2]) for (let i = 0; i < 5; i++) { const x = 34 + i * 11, road = z < -55; k.place('desk', { at: [x, 0, z], rot: 90 }); for (const q of [-1.4, 1.5]) if ((n * 5) % 7 !== 3) k.spectator([x + 0.5, 3.68, z + q], road ? 180 - q * 8 : q * 8, { pose: poses[n++ % 7] }); else n++; }
  k.deco(() => { k.box(66, 0.12, 19, { mat: 'p-home-rug', at: [52, 0, -55] }); });
  for (const z of [LANE1 + 12.8, LANE4 - 12.8]) { let x = 20; for (const [n, c] of [[14, C.sun], [18, C.teal], [16, C.rasp], [18, C.blue]] as const) { brick(k, x, x + n, z - 1.2, z + 1.2, 0, 1.9, c); x += n; } k.blocker(66, 12, 2, { at: [53, 0, z] }); }
  k.blocker(3, 12, 19, { at: [21, 0, -54.5] });
  // what the school thinks of you
  k.group({ at: [-34, 5.6, -Z + 1.7] }, () => { k.sign({ at: [0, 9, 0.1], rot: [0, 0, -2], size: [21, 17], text: 'REPORT CARD\n\nsitting ........ A\nnapping ..... A+\nlistening ...... F\ngravity ... see me', font: 'hand', fg: C.ink, bg: '#fff8e2', border: C.rasp }); k.deco(() => { k.cyl(0.5, 0.5, gloss(C.rasp, [0, 17, 0.2], { rot: [90, 0, 0], sides: 10 })); }); });
  k.sign({ at: [37, 6.6, -Z + 0.5], size: [15, 5.4], text: 'NO RUNNING', font: 'display', fg: '#ffffff', bg: C.rasp, border: '#ffffff' });
}

const WORDS = 'Ambush Box Crash Dinner Escape Fish Gravity Hiss Innocent Jar Kitchen Lap Mine Nap Oops Purr Quilt Red-dot Sunbeam Tail Upstairs Vase Why Xmas-tree Yarn Zoomies'.split(' ');
/** The alphabet, as it is taught here: A to I along lane 1, the rest along lane 2, always in driving order. */
export function alphabet(k: TrackKit): void {
  WORDS.forEach((w, i) => {
    const low = i < 9, x = low ? 24 + i * 13 : 110 - (i - 9) * 13, c = TOYS[(i * 2) % 7]; k.group({ at: [x, 14.4, low ? -Z + 0.3 : Z - 0.3], rot: low ? 0 : 180 }, () => {
      k.deco(() => { k.box(10.2, 10.2, 0.12, { ...gloss(c), round: 0.05 }); k.box(9.2, 9.2, 0.12, paint('#fff9e8', [0, 0.5, 0.08])); }); /* card and letter: never two signs on top of each other, they are sorted by distance */ k.sign({ at: [0, 6.1, 0.3], size: [7, 5.6], text: w[0], font: 'display', fg: c }); k.sign({ at: [0, 1.9, 0.3], size: [8.4, 1.9], text: w.replace('-', ' '), font: 'hand', fg: C.ink });
    });
  });
}

/** Four corners, UV from 0 to 1: across a-b, along a-d. */
function light(k: TrackKit, v0: number, a: V3, b: V3, c: V3, d: V3): void {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]), N = n.map((q) => q / l);
  k.add({ p: [...a, ...b, ...c, ...d], n: [...N, ...N, ...N, ...N], uv: [0, v0, 1, v0, 1, v0 + 1, 0, v0 + 1], i: [0, 1, 2, 0, 2, 3] }, { mat: 'light', solid: false });
}
/** On the last straight the sun comes through the roof windows behind lane 2, right across the room: shafts, warm patches on lane 1, and a rainbow in the round window. */
export function sunshine(k: TrackKit): void {
  const a = (PITCH * Math.PI) / 180, y0 = LOW + 63 * Math.sin(a), z0 = Z - 63 * Math.cos(a), z1 = LANE1 + 1, cue = (t: number, ctx: MotionContext): number => since(t, ctx, 'finale', 25);
  for (const [i, x] of [-42, 26, 94, -110].entries()) {
    k.mover(`ray${i}`, { solid: false, motion: (t, p, q, ctx) => { const u = 1.05 * (1 - ease((cue(t, ctx) - 0.2 - i * 0.3) / 1.1)); p.set(x, y0 * u, (z0 - z1) * u); q.set(0, 0, 0, 1); }, build: () => { light(k, 100, [-12, y0, z0], [12, y0, z0], [12, 0, z1], [-12, 0, z1]); for (const s of [-12, -4, 4, 12]) light(k, 100, [s, y0 + 8, z0 - 6], [s, y0 - 8, z0 + 6], [s, 0, z1 + 9], [s, 0, z1 - 9]); } });
    k.mover(`spot${i}`, { solid: false, motion: (t, p, q, ctx) => { p.set(x, 0.18 - 0.9 * (1 - ease((cue(t, ctx) - 1.05 - i * 0.3) / 0.25)), z1); q.set(0, 0, 0, 1); }, build: () => light(k, 200, [-11.5, 0, -9], [11.5, 0, -9], [11.5, 0, 9], [-11.5, 0, 9]) });
  }
  // the rainbow and a very pleased sun wait below the round window, between the wall and the pane
  k.mover('rainbow', { solid: false, motion: (t, p, q, ctx) => { p.set(x1 + 1.2, 62 - 30 * (1 - ease((cue(t, ctx) - 0.8) / 2)), 0); q.set(0, Math.sin(-Math.PI / 4), 0, Math.cos(-Math.PI / 4)); }, build: () => {
    for (const [i, c] of ['#ef5b6b', '#f79a3e', '#ffd94f', '#73c86a', '#5a9be6', '#a07ad8'].entries()) k.add(H.stroke(H.arc(0, -8, 17 - i * 1.7, 17 - i * 1.7, 0, 180, 22), 1.8), { ...H.lamp(c as '#ffffff'), at: [0, 0, 0.1 + i * 0.02] });
    k.cyl(4, 0.3, H.lamp('#ffd23f', [6.4, -2, 0.4], { rot: [90, 0, 0], sides: 22 })); for (const s of [-1, 1]) k.add(H.stroke([[5.8 + s * 1.3, -1.5], [6.4 + s * 1.3, -1.1], [7 + s * 1.3, -1.5]], 0.32), paint(C.ink, [0, 0, 0.8])); k.add(H.stroke([[5.2, -3], [6.4, -3.7], [7.6, -3]], 0.32), paint(C.ink, [0, 0, 0.8]));
  } });
}

const PUPILS = ['Muffin', 'Biscuit', 'Socks', 'Pickle', 'Noodle', 'Waffles', 'Beans', 'Mochi', 'Pumpkin', 'Toast'];
/** The cloakroom, on the wall that the second hairpin runs along: a peg and a bag for everybody, and four boots each. */
export function cloakroom(k: TrackKit): void {
  k.prop('satchel', () => { k.box(4, 4.2, 1.5, { ...paint('#ffffff', [0, 0, 0.9]), round: 0.4 }); k.box(4.2, 2.6, 0.4, { ...paint('#e8e0d4', [0, 1.8, 1.7]), round: 0.15 }); k.box(0.8, 1, 0.5, H.metal(H.GOLD, [0, 1.3, 1.8])); k.add(pipe([[-1.6, 4, 0.8], [-1.1, 6, 0.5], [0, 6.7, 0.6], [1.1, 6, 0.5], [1.6, 4, 0.8]], 0.2, { sides: 5 }), paint('#8a5a3a')); });
  k.prop('welly', () => { k.cyl(0.62, 1.9, gloss('#ffffff', undefined, { sides: 10, solid: false })); k.ball(0.72, gloss('#ffffff', [0, 0.5, 0.6], { squash: 0.72, seg: 9, solid: false })); k.cyl(0.7, 0.3, paint(C.white, [0, 1.75, 0], { sides: 10, solid: false })); });
  k.group({ at: [x0 + 0.3, 0, 38], rot: 90 }, () => {
    k.deco(() => { k.box(66, 1.4, 0.7, paint(C.timber, [0, 10.6, 0.3])); k.box(66, 0.7, 4.4, paint(C.timber, [0, 2.4, 2.2])); for (let i = 0; i < 6; i++) k.box(0.8, 2.4, 4, paint(C.timber, [-32.4 + i * 12.96, 0, 2.1])); });
    PUPILS.forEach((n, i) => { const x = -29 + i * 6.45, c = TOYS[(i * 3 + 1) % 7]; k.sign({ at: [x, 15.6, 0.3], size: [5.8, 1.9], text: n, font: 'hand', fg: C.ink, bg: '#fff8e2', border: c }); k.deco(() => k.cyl(0.25, 1.2, H.metal(H.GOLD, [x, 11.2, 0.6], { rot: [90, 0, 0], sides: 7 }))); if (i !== 6) k.place('satchel', { at: [x, 4.6, 0.8], rot: [0, 0, ((i * 13) % 9) - 4], tint: c, solid: false }); for (let j = 0; j < 4; j++) k.place('welly', { at: [x - 1.9 + j * 1.25, 3.1, 1.6 + (j % 2) * 1.1], rot: ((i * 7 + j * 11) % 30) - 15, scale: 0.8, tint: c, solid: false }); });
  });
}
