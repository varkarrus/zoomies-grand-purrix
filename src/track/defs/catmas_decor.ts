// THE NIGHT BEFORE CATMAS, part 7: everything on the walls and under the ceiling. Nothing here can be touched; it is what one sees behind and above the race.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { bulb, glass, gloss, knot, paint, rope } from './catmas_look.ts';
import { C, RAD, ROOM, SILL, WINDOWS } from './catmas_plan.ts';

const UP = new Vector3(0, 1, 0), SIDE = new Vector3(0, 0, 1), { x0, x1, z0, z1, h } = ROOM, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;

/** A flat star with n points. */
const star = (R: number, n = 5, deep = 0.45): [number, number][] => Array.from({ length: n * 2 }, (_, i): [number, number] => { const a = (i * Math.PI) / n, r = i % 2 ? R * deep : R; return [Math.sin(a) * r, Math.cos(a) * r]; });
/** A sagging line between two hooks. */
export const swag = (a: V3, b: V3, sag: number, n = 8): V3[] => Array.from({ length: n + 1 }, (_, i): V3 => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });

/** Dark beams, midnight blue between them, and a gold star in every field: somebody did not want to wait for a clear night. */
export function ceiling(k: TrackKit): void {
  const X = Array.from({ length: 9 }, (_, i) => x0 + (W * i) / 8), Z = Array.from({ length: 6 }, (_, i) => z0 + (D * i) / 5);
  k.deco(() => {
    for (const x of X.slice(1, -1)) k.box(5, 6.5, D, { mat: 'polish', at: [x, h - 6.5, cz], id: 0.33 }); for (const z of Z.slice(1, -1)) k.box(W, 5, 4, { mat: 'polish', at: [cx, h - 5, z], id: 0.34 });
    for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const x = (X[i] + X[i + 1]) / 2, z = (Z[j] + Z[j + 1]) / 2, big = (i * 3 + j * 5) % 4 === 0; k.extrude(star(big ? 9 : 5.5, big ? 8 : 5, big ? 0.55 : 0.42), 0.4, { mat: 'warm', tint: '#ffcf6a', at: [x, h - 0.3, z], rot: [90, i * 37 + j * 61, 0], id: 0.35 }); }
    for (const x of X.slice(1, -1)) for (const z of Z.slice(1, -1)) k.cyl(3, 1.2, { ...gloss(C.gold), at: [x, h - 7.6, z], r2: 3.6, sides: 10 }); // a gilt knob on every crossing
  });
}

/** Brass, candles, a wreath, and a cat's worth of temptation hanging from it. Turns a little, as if somebody had just let go of it. */
export const LUSTRE: V3 = [-64, 97, 36];
export function chandelier(k: TrackKit): void {
  const R = 21, q = new Quaternion(); k.deco(() => { k.lathe([[0, 0], [5, 1], [9, 3.4], [12, 4]], { ...gloss(C.gold), at: [LUSTRE[0], h - 4.4, LUSTRE[2]], sides: 16 }); });
  k.mover('lustre', { solid: false, motion: (t, p, o) => { o.setFromAxisAngle(SIDE, Math.sin(t * 0.7) * 0.03).multiply(q.setFromAxisAngle(UP, t * 0.05)); p.set(LUSTRE[0], h - 3, LUSTRE[2]).add(DROP.set(0, LUSTRE[1] - h + 3, 0).applyQuaternion(o)); }, build: () => {
    for (let i = 0; i < 9; i++) k.torus(1.5, 0.42, { ...gloss('#d99a2e'), at: [0, 22 + i * 3, 0], rot: [90, i % 2 ? 90 : 0, 0], scale: [1, 1, 1.25], seg: 8, sides: 4 });
    k.lathe([[0.5, 23], [2.2, 19], [1.4, 15], [3.6, 9], [2, 4], [3.4, 0], [1.2, -3.4], [0, -5.4]], gloss(C.gold, { sides: 14 })); k.ball(3, glass(C.red, { at: [0, -8.2, 0], seg: 16 })); k.torus(R - 1.6, 1.1, gloss(C.gold, { seg: 36, sides: 6 }));
    rope(k, Array.from({ length: 24 }, (_, i): V3 => [Math.sin((i / 24) * Math.PI * 2) * R, 0.2, Math.cos((i / 24) * Math.PI * 2) * R]), 2.2, 'needles', { closed: true, step: 2.6 });
    for (let i = 0; i < 10; i++) k.group({ rot: i * 36 }, () => {
      k.tube([[0, 13, 1.4], [0, 16.6, 7], [0, 11, 14], [0, 1.4, R - 1]], 0.42, gloss(C.gold, { sides: 5, step: 2.4 })); k.cyl(1.5, 0.6, gloss(C.gold, { at: [0, 1.8, R], r2: 2.4, sides: 10 })); k.cyl(1, 6.6, { mat: 'milk', at: [0, 2.2, R], sides: 8 }); k.ball(0.95, { mat: 'lamp', tint: '#ffcf6a', at: [0, 10, R], squash: 1.9, seg: 7 });
      bulb(k, [Math.sin(0.31) * R, -1.5, Math.cos(0.31) * R], i, 0.9); if (i % 2) k.ball(1.7, glass([C.gold, C.blue, C.red, C.green, C.violet][i >> 1], { at: [0, -4.4, R], seg: 12 })); else knot(k, [0, -1.6, R + 1.4], 3.4, C.red);
    });
    k.light([0, 6, 0], '#ffbf6a', { intensity: 1.35, radius: 74 });
  } });
}
const DROP = new Vector3();

/** Rings of coloured paper, glued by small paws. One of them is upside down; nobody has told her. */
export function chains(k: TrackKit): void {
  const from: V3 = [LUSTRE[0], h - 5, LUSTRE[2]], ends: [V3, number][] = [[[x0 + 6, 139, z0 + 6], 13], [[x0 + 6, 139, z1 - 8], 9], [[x1 - 6, 139, z0 + 6], 20], [[x1 - 6, 139, z1 - 8], 18], [[30, 139, z0 + 4], 12], [[86, 139, z1 - 6], 13]], tint: Hex[] = [C.red, C.gold, C.green, C.cream, '#4a86d8'];
  k.deco(() => ends.forEach(([to, sag], e) => { const F = G.curve(swag(from, to, sag, 10).map((p) => ({ p })), { step: 4.1 }); F.forEach((f, i) => { if (i === 0) return; const yaw = Math.atan2(f.tan.x, f.tan.z) / RAD, pitch = -Math.asin(f.tan.y) / RAD; k.torus(2.45, 0.34, paint(tint[(i + e) % 5], { at: [f.pos.x, f.pos.y, f.pos.z], rot: [pitch, yaw, i % 2 ? 0 : 90], scale: [1, 2.6, 1], seg: 7, sides: 3 })); }); }));
}

/** Snowflakes cut out of paper, on threads. */
export function flakes(k: TrackKit): void {
  const P: [number, number, number, number][] = [[-20, 112, -56, 6.5], [6, 121, -88, 5], [-92, 116, 78, 6], [-122, 104, -78, 6.5], [-150, 118, -10, 5], [104, 112, -72, 6.5], [128, 121, 30, 5.5], [92, 118, 96, 6.5], [-8, 120, 92, 6], [172, 108, -108, 6]];
  P.forEach(([x, y, z, r], i) => k.mover(`paper${i}`, { solid: false, motion: (t, p, q) => { p.set(x + Math.sin(t * 0.5 + i) * 0.6, y, z); q.setFromAxisAngle(UP, Math.sin(t * 0.23 + i * 1.7) * 2.4 + i); }, build: () => {
    const arm = [[0.3, -28], [0.52, -8], [0.62, -21], [0.72, -17], [0.68, -5], [1, -3], [1, 3], [0.68, 5], [0.72, 17], [0.62, 21], [0.52, 8]], pts = Array.from({ length: 6 }, (_, a) => arm.map(([u, d]): [number, number] => { const g = (a * 60 + d) * RAD; return [Math.sin(g) * u * r, Math.cos(g) * u * r]; })).flat();
    k.extrude(pts, 0.16, { mat: 'cuff' }); k.box(0.1, h - y - r, 0.1, paint('#8d88b8', { at: [0, r, 0] }));
  } }));
}

/** A picture rail with fir along it, a frieze of cats who are late for something, and the family's own idea of art. */
export function walls(k: TrackKit): void {
  const RAIL = 116, cat: [number, number][] = [[-2.3, 1.95], [-3.1, 2.3], [-3.7, 3.1], [-3.7, 4], [-3.95, 4.5], [-4.35, 4.2], [-4.35, 3], [-3.7, 1.9], [-3, 1.2], [-3.5, 0.75], [-4.5, 0], [-4.35, -0.45], [-3.2, 0], [-2.2, 0.65], [-2.1, -0.25], [-1.55, -0.3], [-1.35, 0.8], [0, 0.95], [1.2, 0.75], [1.7, -0.25], [2.25, -0.15], [2.05, 0.85], [3, 0.45], [4.2, 0.35], [4.3, 0.8], [3.2, 1.15], [2.45, 1.65], [3, 1.95], [3.75, 2.3], [3.8, 2.75], [3.45, 3.2], [3.45, 4.15], [2.85, 3.65], [2.4, 3.65], [1.85, 4.2], [1.75, 3.1], [1.35, 2.35], [0, 2], [-1.2, 2.15]];
  // each wall in its own space: x to the right as one looks at it, z out of the wall into the room
  const side = (at: V3, rot: number, L: number, fn: (L: number) => void): void => k.group({ at, rot }, () => k.deco(() => {
    k.box(L, 1.5, 1.3, { ...gloss('#c9973c'), at: [0, RAIL, 0.6] }); k.quad([-L / 2, RAIL + 1.4, 0.25], [L / 2, RAIL + 1.4, 0.25], [L / 2, h - 5, 0.25], [-L / 2, h - 5, 0.25], paint('#5c2440', { id: 0.18 })); k.box(L, 0.7, 0.6, { ...gloss('#c9973c'), at: [0, h - 6.6, 0.5] });
    const n = Math.round(L / 27); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * L; if (i % 3 === 2) k.extrude(star(4.6, 8, 0.5), 0.3, { mat: 'gold', at: [x, RAIL + 14.6, 0.5], id: 0.19 }); else k.extrude(cat, 0.3, { mat: 'gold', at: [x, RAIL + 9, 0.5], scale: 2.55, id: 0.19 }); }
    const m = Math.max(2, Math.round(L / 52)); for (let i = 0; i < m; i++) { const a: V3 = [(i / m - 0.5) * L + (i ? 0 : 3), RAIL - 0.6, 2], b: V3 = [((i + 1) / m - 0.5) * L - (i === m - 1 ? 3 : 0), RAIL - 0.6, 2], S = swag(a, b, 9.5); rope(k, S, 2.1, 'needles', { step: 3.4, spikes: 4 }); S.forEach((p, j) => { if (j && j < S.length - 1) bulb(k, [p[0], p[1] - 1.7, p[2] + 1.4], j + i, 0.95); }); if (i) knot(k, [a[0], RAIL - 2.4, 3.4], 6, C.red); }
    fn(L);
  }));
  const art = (x: number, y: number, s: number, a: { art: H.Portrait; frame?: 'gold' | 'wood' | 'white' }, rot: V3 = [0, 0, 0]): void => H.pictureFrame(k, [x, y, 0.4], { ...a, scale: s, rot });
  // south: the chimney is in the middle (see portrait)
  side([cx, 0, z0], 0, W, () => { art(-150, 76, 7.4, { art: 'lady' }); art(144, 82, 7.6, { art: 'sailor' }); art(176, 66, 4.6, { art: 'fish', frame: 'wood' }, [0, 0, 5]); art(70, 80, 5, { art: 'mouse', frame: 'white' }); trophy(k, 92, 51); });
  // west: over the sofa, the door, a bookcase as tall as the wall
  side([x0, 0, cz], 90, D, () => { art(75, 80, 8.4, { art: 'king' }); art(110, 72, 4.6, { art: 'moon', frame: 'wood' }, [0, 0, -4]); door(k, 11); bookcase(k, -80, 92, 98); });
  // east: above the presents
  side([x1, 0, cz], -90, D, () => { art(-92, 84, 7, { art: 'gentleman' }); art(-46, 88, 8, { art: 'artist' }); art(2, 84, 6, { art: 'behind', frame: 'wood' }, [0, 0, 7]); art(48, 90, 8, { art: 'loaf' }); art(94, 82, 6.4, { art: 'moon', frame: 'white' }); });
  // north, left and right of the windows
  side([cx, 0, z1], 180, W, () => { art(-134, 86, 7.4, { art: 'lady', frame: 'wood' }); art(-172, 92, 5.6, { art: 'fish' }); art(142, 90, 7, { art: 'sailor' }); });
}

/** What hangs over the end of the mantelpiece in a house of hunters: a stuffed vacuum cleaner. Wall space, like all that hangs. */
function trophy(k: TrackKit, x: number, y: number): void {
  const grey = '#565268', shield: [number, number][] = [[-8.6, 8], [-5, 9.2], [0, 8.4], [5, 9.2], [8.6, 8], [8.8, 1.6], [6.4, -6], [0, -11.6], [-6.4, -6], [-8.8, 1.6]]; k.group({ at: [x, y, 0.3] }, () => {
    k.extrude(shield, 0.9, { mat: 'gold' }); k.extrude(shield.map(([a, b]): [number, number] => [a * 0.88, b * 0.88]), 1.7, { mat: 'polish' });
    k.cyl(5, 4.4, gloss('#d23a34', { at: [0, 0.6, 1.6], rot: [90, 0, 0], r2: 4.7, sides: 20 })); k.cyl(4.9, 0.9, gloss('#2c2a3c', { at: [0, 0.6, 5.9], rot: [90, 0, 0], sides: 20 })); k.ball(4.2, gloss('#d23a34', { at: [0, 0.6, 6.6], scale: [1, 1, 0.36], seg: 18 }));
    // glass eyes. They never get them quite right
    for (const s of [-1, 1]) { k.ball(1.5, gloss('#fffaf0', { at: [s * 1.7, 2.3, 7.7], seg: 12, scale: [1, 1.12, 0.5] })); k.ball(0.62, paint(C.ink, { at: [s * 1.7 + 0.35, 2.1 - s * 0.35, 8.35], seg: 8, scale: [1, 1, 0.4] })); }
    const H: V3[] = [[0, -0.9, 7.6], [0, -2.6, 9.4], [1.4, -5.2, 9.6], [4.6, -7, 8.4], [8.6, -6.4, 7], [11.4, -3, 6.2], [12, 0.6, 5.8]]; k.tube(H, 1, gloss(grey, { sides: 8, step: 1 })); k.curve(H.map((p) => ({ p })), { step: 1.15 }).frames.forEach((f, i) => { if (i % 2) k.ball(1.2, gloss('#77728c', { at: [f.pos.x, f.pos.y, f.pos.z], seg: 8 })); });
    k.group({ at: [12.1, 1.6, 5.8], rot: [0, 0, -8] }, () => { k.prism(6.6, 2, 2.8, gloss('#2c2a3c')); k.box(7.4, 0.9, 3.4, gloss('#d23a34', { at: [0, 1.1, 0] })); k.box(6.8, 0.6, 2.8, paint('#c9b48a', { at: [0, 1.9, 0] })); });
    // antlers: every tube that came with it
    for (const s of [-1, 1]) { k.tube([[s * 2.8, 4.6, 3.6], [s * 5, 7.2, 3.8], [s * 7.4, 8.6, 4], [s * 8.2, 12.6, 4]], 0.62, gloss('#c9cfe6', { sides: 7, step: 1.5 })); k.tube([[s * 5.6, 7.7, 3.9], [s * 5, 11.4, 4.2]], 0.5, gloss('#c9cfe6', { sides: 6, step: 4 })); k.cone(0.9, 2.6, gloss('#2c2a3c', { at: [s * 5, 11.2, 4.2], sides: 6 })); } k.cyl(1.4, 1.5, gloss('#2c2a3c', { at: [-8.2, 12.4, 4], r2: 1.8, sides: 10 })); k.box(3.4, 1.4, 1.6, gloss('#2c2a3c', { at: [8.2, 12.4, 4] }));
    k.tube([[-7.6, 9, 4.6], [-9.2, 6, 5.2], [-9.6, 1, 5.4], [-9.3, -2, 5.4]], 0.24, gloss('#2c2a3c', { sides: 5, step: 1.4 })); k.box(1.5, 1.7, 1.1, gloss('#2c2a3c', { at: [-9.3, -3.6, 5.4] })); for (const s of [-1, 1]) k.box(0.22, 1, 0.3, gloss('#c9cfe6', { at: [-9.3 + s * 0.4, -4.5, 5.4] })); }); k.sign({ at: [x + 25.5, y - 1.4, 0.8], size: [21, 6.4], text: 'VACUUM CLEANER\n(hallway, 2019)', font: 'serif', fg: C.dark, bg: '#f3dfb0', border: C.gold });
}

/** The door to the hall, ajar: somebody was sent to bed hours ago. `x` along the west wall. */
function door(k: TrackKit, x: number): void {
  const w = 40, H2 = 82; k.group({ at: [x, 0, 0] }, () => {
    k.quad([-w / 2, 0, 0.3], [w / 2, 0, 0.3], [w / 2, H2, 0.3], [-w / 2, H2, 0.3], { mat: 'warm', tint: '#ffb45a' }); for (const s of [-1, 1]) k.box(4, H2 + 2, 3, { mat: 'white', at: [s * (w / 2 + 2), 0, 1.2] }); k.box(w + 10, 5, 3.6, { mat: 'white', at: [0, H2, 1.4] }); k.box(w + 13, 1.6, 5, { mat: 'white', at: [0, H2 + 5, 1.8] });
    k.group({ at: [w / 2, 0, 1.6], rot: 62 }, () => { k.box(w, H2 - 0.6, 1.8, { mat: 'polish', at: [-w / 2, 0.3, 0] }); for (const [y, q] of [[7, 26], [38, 36]]) for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(13, q, 0.5, { mat: 'panel', at: [-w / 2 + s * 8.5, y, z * 1.05] }); for (const z of [-1, 1]) k.ball(1.5, gloss(C.gold, { at: [4 - w, 36, z * 2.4], seg: 10 })); k.torus(6, 2.1, { mat: 'needles', at: [-w / 2, 60, 2.2], rot: [90, 0, 0], seg: 18, sides: 6 }); knot(k, [-w / 2, 53.6, 3.6], 6.5, C.red); });
    // pyjamas, a candle, a mouse for company; the eyes are the only thing the light does not reach
    k.group({ at: [-6.5, 0, 6], rot: 14, scale: 2.6 }, () => { k.cone(2.3, 6.2, paint('#6f8fd8', { sides: 10 })); for (const y of [1, 2.4, 3.8]) k.torus(2.25 * (1 - y / 6.6), 0.14, paint(C.cream, { at: [0, y, 0], seg: 12, sides: 3 })); k.ball(2.1, paint('#4a4160', { at: [0, 6.6, 0.2], squash: 0.88, seg: 14 })); for (const s of [-1, 1]) { k.cone(0.8, 1.7, paint('#4a4160', { at: [s * 1.2, 7.8, 0.1], sides: 4, rot: [0, 0, -s * 12] })); k.ball(0.5, { mat: 'lamp', tint: '#ffe9a0', at: [s * 0.8, 6.9, 1.8], seg: 8 }); k.ball(0.24, paint(C.ink, { at: [s * 0.78, 6.9, 2.28], seg: 6, squash: 1.5 })); } k.ball(0.22, paint(C.pink, { at: [0, 6.3, 2.25], seg: 5 })); k.cone(1.9, 3, paint('#6f8fd8', { at: [0.3, 8, -0.2], rot: [-8, 0, -14], sides: 9 })); k.ball(0.6, paint(C.cream, { at: [1.1, 11, -0.6], seg: 6 })); k.ball(0.7, paint('#b9a7c9', { at: [-1.7, 2.6, 1.7], seg: 8 })); for (const s of [-1, 1]) k.ball(0.4, paint('#e7a8b8', { at: [-1.7 + s * 0.6, 3.3, 1.7], seg: 6, scale: [1, 1, 0.4] })); });
    k.light([4, 34, 14], '#ffb45a', { intensity: 1.5, radius: 62 });
    const s = G.shape(); G.quad(s, [-w / 2, 0.1, 2], [w / 2 - 8, 0.1, 2], [2, 0.1, 74], [-w / 2 - 26, 0.1, 74], [0, 0, 1, 1]); k.add(s, { mat: 'spill' }); // the light on the floor
  });
}
/** Books up to the picture rail, a ladder nobody uses, and a plant that knows better. */
function bookcase(k: TrackKit, x: number, w: number, H2: number): void {
  k.group({ at: [x, 0, 0] }, () => { k.box(w, H2, 9, { mat: 'wood', at: [0, 0, 4.5], world: true }); k.quad([-w / 2 + 3, 5, 9.2], [w / 2 - 3, 5, 9.2], [w / 2 - 3, H2 - 4, 9.2], [-w / 2 + 3, H2 - 4, 9.2], { mat: 'books', uvAt: [7, 0] }); k.box(w + 4, 3, 12, { mat: 'polish', at: [0, H2, 5.4] }); for (const s of [-1, 0, 1]) k.box(3, H2, 1.6, { mat: 'polish', at: [s * (w / 2 - 1), 0, 9.6] }); H.plant(k, [w * 0.3, H2 + 3, 6], { kind: 'trailing', scale: 5, drop: 5 }); H.figurine(k, [-w * 0.28, H2 + 3, 6], { scale: 6 }); });
}

// ------------------------------------------------------------------------------------------------- over the fire

/** The chimney breast, and on it the whole family in oil. It took the painter four days to get them to sit, and the dog never did look round. */
export function portrait(k: TrackKit): void {
  const Z = z0 + 5.4, w = 66, hh = 45, y = 57; k.deco(() => {
    k.box(92, h - 34, 5, { mat: 'brick', at: [0, 28, z0 + 2.4], world: true }); for (const s of [-1, 1]) k.box(4, h - 34, 6.4, { mat: 'polish', at: [s * 46, 28, z0 + 3] }); k.box(100, 3.2, 8, { mat: 'polish', at: [0, 115.8, z0 + 3.4] });
    k.group({ at: [0, y, Z] }, () => {
      for (const s of [-1, 1]) { k.box(5, hh + 8, 2.28, { mat: 'gold', at: [s * (w / 2 + 2), -4, 0], round: 0.8 }); k.box(w + 9, 5, 2.4, { mat: 'gold', at: [0, s > 0 ? hh - 1 : -4, 0], round: 0.8 }); for (const t of [-1, 1]) k.extrude(star(4.4, 8, 0.6), 1.2, { ...gloss('#e0a03a'), at: [s * (w / 2 + 2), t > 0 ? hh + 1.5 : -1.5, 1.6] }); }
      k.cone(5, 6, { mat: 'gold', at: [0, hh + 3.4, 0], sides: 3, scale: [1, 1, 0.3] }); k.quad([-w / 2, 0, 0.2], [w / 2, 0, 0.2], [w / 2, hh, 0.2], [-w / 2, hh, 0.2], paint('#4a3a2c')); k.ball(26, paint('#6d5a3a', { at: [-2, 24, 0.31], scale: [1.1, 0.8, 0.004], seg: 24 })); k.quad([-w / 2, 0, 0.5], [w / 2, 0, 0.5], [w / 2, 7, 0.5], [-w / 2, 7, 0.5], paint('#7c2432')); // backdrop, sofa
      const L: [number, number, number, Hex, Hex, Hex, string][] = [[-22, 12, 1.5, '#a7a3b4', '#7a7690', '#2e3658', 'moustache'], [-8.5, 13.4, 1.45, '#f3e6d4', '#d9b48a', '#7a5a8c', 'glasses'], [5.5, 14.6, 1.6, '#e59a4c', '#bf6a2c', '#2f5a44', 'tie'], [18.4, 12.2, 1.45, '#f0dcc2', '#5a4252', '#b8323f', 'pearls'], [-15.5, 3.4, 1.02, '#4a4358', '#2e283c', '#c9962e', 'hat'], [-1.4, 2.8, 0.95, '#e8a25a', '#c0702e', '#5a86c8', ''], [11.6, 3.2, 1, '#b9b4c6', '#8a86a0', '#d8697c', 'asleep']];
      for (const s of L) k.group({ at: [s[0], s[1], 1 + (s[1] < 6 ? 1.6 : 0)], scale: [s[2], s[2], s[2] * 0.42] }, () => sitter(k, s[3], s[4], s[5], s[6]));
      k.group({ at: [28.4, 8.6, 1.4], scale: [1.35, 1.35, 0.55] }, () => dogsBack(k));
    });
    k.sign({ at: [0, y - 6.6, Z + 1.4], size: [30, 4], text: 'THE FAMILY (and the dog)', font: 'serif', fg: C.ink, bg: '#e0b04a' });
  });
}
/** Head and shoulders of somebody who was told to sit still. */
function sitter(k: TrackKit, fur: Hex, dark: Hex, dress: Hex, what: string): void {
  k.ball(5.6, paint(dress, { at: [0, -1.6, -1], squash: 1.05, seg: 14 })); k.ball(4.1, paint(fur, { at: [0, 7, 1], squash: 0.86, seg: 16 })); for (const s of [-1, 1]) { k.cone(1.5, 3, paint(fur, { at: [s * 2.5, 9.2, 0.6], rot: [0, 0, -s * 14], sides: 4 })); k.cone(0.9, 1.9, paint('#f0a0ae', { at: [s * 2.5, 9.4, 1.4], rot: [0, 0, -s * 14], sides: 4 })); k.ball(1.2, paint(C.cream, { at: [s * 0.85, 5.7, 4], squash: 0.8, seg: 8 })); }
  for (const x of [-1.3, 0, 1.3]) k.box(0.6, 1.8, 0.6, paint(dark, { at: [x, 8.7 - Math.abs(x) * 0.3, 4] })); k.ball(0.5, paint('#e8788c', { at: [0, 6.4, 5.2], seg: 6 }));
  for (const s of [-1, 1]) if (what === 'asleep') k.torus(0.8, 0.18, paint(C.ink, { at: [s * 1.7, 7.6, 4.7], rot: [90, s > 0 ? 90 : 90, 0], arc: 180, seg: 6, sides: 3 })); else { k.ball(0.95, paint('#f6e9a8', { at: [s * 1.7, 7.5, 4.2], seg: 8 })); k.ball(0.45, paint(C.ink, { at: [s * 1.6, 7.5, 5.1], seg: 6, squash: 1.7 })); }
  if (what === 'moustache') { for (const s of [-1, 1]) k.cone(0.7, 3.2, paint(C.cream, { at: [s * 0.4, 5.6, 5.4], rot: [0, 0, s * -104], sides: 5 })); k.torus(1.3, 0.16, gloss(C.gold, { at: [1.7, 7.5, 5.4], rot: [90, 0, 0], seg: 12, sides: 4 })); } else if (what === 'glasses') { for (const s of [-1, 1]) k.torus(1.4, 0.2, gloss('#5a3a6a', { at: [s * 1.7, 7.4, 5.4], rot: [90, 0, 0], seg: 12, sides: 4 })); k.ball(4.3, paint(C.white, { at: [0, 8.4, 0.2], squash: 0.6, seg: 12, part: 0.45 })); } else if (what === 'tie') { for (const s of [-1, 1]) k.cone(1.2, 2.4, paint(C.red, { at: [s * 2.2, 2.6, 5], rot: [0, 0, s * 90], sides: 4 })); k.ball(0.7, paint(C.red, { at: [0, 2.6, 5.4], seg: 6 })); } else if (what === 'pearls') { for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.4; k.ball(0.55, paint('#fffaf0', { at: [Math.sin(a) * 3.6, 3.6 - Math.cos(a) * 1.7, 4.6], seg: 6 })); } } else if (what === 'hat') { k.cone(3, 5, paint(C.red, { at: [0.2, 9.4, 0.8], rot: [0, 0, -16], sides: 9 })); k.torus(2.7, 0.8, paint(C.white, { at: [0, 9.6, 0.8], seg: 12, sides: 5 })); k.ball(1, paint(C.white, { at: [1.7, 14.4, 0.8], seg: 7 })); }
}
/** The dog, painted from life. */
function dogsBack(k: TrackKit): void {
  k.ball(5.4, paint('#a9713f', { at: [0, -1, 0], squash: 1.15, seg: 14 })); k.ball(3.7, paint('#a9713f', { at: [0.6, 7.4, 1], squash: 0.9, seg: 14 })); k.ball(1.9, paint('#c08a58', { at: [3.8, 6.4, 1.2], squash: 0.8, seg: 10 })); k.ball(0.7, paint(C.ink, { at: [5.5, 6.9, 1.4], seg: 6 })); for (const s of [-1, 1]) k.ball(1.7, paint('#6f4426', { at: [0.6 + s * 2.7, 6.6, 2.4], scale: [0.7, 1.7, 0.7], seg: 8 })); k.torus(3, 0.6, paint(C.red, { at: [0.2, 4, 1], seg: 14, sides: 5 }));
}

// ------------------------------------------------------------------------------------------------- the windows

/** Moonlight one could walk up. Every pane throws a shaft along the way the light falls. */
export function beams(k: TrackKit): void {
  const d: V3 = [-0.17, -0.5, -0.85], top = SILL + 60, z = z1 - 1; k.deco(() => {
    for (const [a, b] of WINDOWS) {
      for (const x of [a + 3, (a + b) / 2 - 4, (a + b) / 2 + 4, b - 3]) { const s = G.shape(), fall = (y: number): V3 => { const t = y / -d[1]; return [x + d[0] * t, 0.2, z + d[2] * t]; }; G.quad(s, [x, SILL, z], fall(SILL), fall(top), [x, top, z], [0, 0, 1, 1]); s.uv = [0, 0, 0, 1, 1, 1, 1, 0]; k.add(s, { mat: 'beam' }); }
      for (const y of [SILL + 14, SILL + 34, SILL + 52]) { const s = G.shape(), t = y / -d[1]; G.quad(s, [a, y, z], [b, y, z], [b + d[0] * t, 0.2, z + d[2] * t], [a + d[0] * t, 0.2, z + d[2] * t]); s.uv = [0, 0, 1, 0, 1, 1, 0, 1]; k.add(s, { mat: 'beam' }); }
    }
  });
}
/** Pelmet, wreaths on the glazing bars, snow in the corners of the panes, candles that have seen worse draughts. */
export function dressing(k: TrackKit): void {
  k.deco(() => {
    k.box(176, 9, 5, { mat: 'curtain', at: [7, 88, z1 - 3.6] }); for (let i = 0; i < 16; i++) k.cone(5.4, 6, { mat: 'curtain', at: [7 + (i - 7.5) * 11, 88.2, z1 - 3.6], rot: [180, 0, 0], sides: 3, scale: [1, 1, 0.45] }); k.box(178, 1.6, 6.4, { mat: 'gold', at: [7, 97, z1 - 3.4] }); k.box(177, 0.9, 5.6, { mat: 'gold', at: [7, 87.6, z1 - 3.6] });
    rope(k, swag([95, 99, z1 - 3], [-81, 99, z1 - 3], -1, 16), 2.6, 'needles', { step: 3.4 }); for (let i = 0; i < 24; i++) bulb(k, [92 - i * 7.3, 100.4 + (i % 2) * 0.8, z1 - 5.4], i, 1);
    WINDOWS.forEach(([a, b], i) => {
      const c = (a + b) / 2; k.torus(5.6, 1.9, { mat: 'needles', at: [c, SILL + 45, z1 - 1.4], rot: [90, 0, 0], seg: 18, sides: 6 }); for (let j = 0; j < 7; j++) k.ball(0.75, glass([C.red, C.gold][j % 2], { at: [c + Math.sin(j * 0.9) * 5.6, SILL + 45 + Math.cos(j * 0.9) * 5.6, z1 - 3.2], seg: 8 })); knot(k, [c, SILL + 38.4, z1 - 3], 6, C.red);
      for (const [x, y, s] of [[a, SILL + 62, 1], [b, SILL + 62, -1]] as V3[]) { const F = G.shape(); G.vert(F, x, y, z1 - 0.3, 0, 0, -1, 0, 0); for (let j = 0; j <= 5; j++) { const u = j / 5, r = 5.5 + 1.8 * Math.sin(j * 2.3 + i); G.vert(F, x + s * r * Math.cos((u * Math.PI) / 2), y - r * Math.sin((u * Math.PI) / 2), z1 - 0.3, 0, 0, -1, j, 1); } for (let j = 1; j <= 5; j++) F.i.push(0, s > 0 ? j : j + 1, s > 0 ? j + 1 : j); k.add(F, { mat: 'cuff' }); }
      if (i === 1) for (let j = 0; j < 4; j++) k.extrude(star(1.9, 6, 0.36), 0.12, { mat: 'cuff', at: [a + 5 + ((j * 11) % 19), SILL + 9 + j * 11.5, z1 - 0.1], rot: [0, 0, j * 13] });
    });
  });
}
