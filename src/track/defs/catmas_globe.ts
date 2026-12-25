// THE NIGHT BEFORE CATMAS, part 10: the snow globe on the mantelpiece and the village that lives in it.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { bulb, gloss, paint } from './catmas_look.ts';
import { C, MANTEL } from './catmas_plan.ts';

export const GLOBE = { x: -30, z: MANTEL.lane, R: 15.5, lift: 8 };
const UP = new Vector3(0, 1, 0), DEG = 180 / Math.PI, BEAM = '#5b2d1a', STRAP = '#ff8a1f';

/** Two slabs of snow on boards, ridge along z over walls `w` wide; icicles hang from the eaves, coloured lights along the gable. */
function roof(k: TrackKit, w: number, h: number, up: number, d: number, light = 0): void {
  const a = Math.atan2(up, w / 2), L = Math.hypot(w / 2, up) + 0.55, c = Math.cos(a), s = Math.sin(a);
  for (const q of [1, -1]) {
    const at = (l: number, n: number, z = 0): V3 => [q * (c * l + s * n), h + up - s * l + c * n, z];
    k.box(L, 0.16, d + 0.8, paint(BEAM, { at: at(L / 2, 0), rot: [0, 0, -q * a * DEG] })); k.box(L + 0.12, 0.42, d + 1.1, { mat: 'snow', at: at(L / 2 - 0.02, 0.16), rot: [0, 0, -q * a * DEG], round: 0.16 });
    for (let i = 0; i < 5; i++) k.cone(0.13, 0.45 + 0.35 * ((i * 5 + (q > 0 ? 1 : 3)) % 4) / 3, { mat: 'snow', tint: '#cfe4ff', at: at(L - 0.06, 0.05, (i / 4 - 0.5) * (d + 0.4)), rot: [180, 0, 0], sides: 4 });
    if (light) for (let i = 1; i < 5; i++) bulb(k, at((i * L) / 4.6, -0.12, d / 2 + 0.52), i + (q > 0 ? 0 : 3) + light, 0.15, 4);
  }
}
/** Warm window with a cross in it and snow on the sill, on a wall that looks along +z. */
function pane(k: TrackKit, x: number, y: number, z: number, w = 0.8, h = 1): void {
  k.box(w + 0.24, h + 0.24, 0.1, paint(C.cream, { at: [x, y - 0.12, z] })); k.box(w, h, 0.1, { mat: 'warm', at: [x, y, z + 0.05] }); k.box(0.09, h, 0.08, paint(C.cream, { at: [x, y, z + 0.1] })); k.box(w, 0.09, 0.08, paint(C.cream, { at: [x, y + h * 0.5, z + 0.1] })); k.box(w + 0.4, 0.16, 0.32, { mat: 'snow', at: [x, y - 0.22, z + 0.12] });
}
/** One front door with a wreath. */
function door(k: TrackKit, x: number, z: number, colour: Hex): void {
  k.box(1.3, 1.9, 0.12, paint(C.cream, { at: [x, 0, z] })); k.box(1, 1.75, 0.14, paint(colour, { at: [x, 0, z + 0.05] })); k.ball(0.09, gloss(C.gold, { at: [x + 0.34, 0.85, z + 0.2], seg: 5 })); k.torus(0.24, 0.09, paint('#2f8f4e', { at: [x, 1.3, z + 0.2], rot: [90, 0, 0], seg: 9, sides: 4 })); k.ball(0.09, paint(C.red, { at: [x, 1.06, z + 0.28], seg: 5 })); k.box(1.5, 0.22, 0.7, { mat: 'snow', at: [x, 0, z + 0.4] });
}
interface House { w: number; h: number; d: number; up: number; wall: Hex; door: Hex; beams?: boolean; light?: number; chimney?: number }
/** Gable to the street, as wide as a cat is long. */
function house(k: TrackKit, o: House): void {
  const { w, h, d, up } = o, f = d / 2; k.box(w, h, d, paint(o.wall)); k.box(w + 0.2, 0.4, d + 0.2, paint('#8d86a8', { at: [0, -0.06, 0] })); k.prism(w, up, d, paint(o.wall, { at: [0, h, 0] })); roof(k, w, h, up, d, o.light ?? 0);
  if (o.beams) for (const s of [1, -1]) k.group({ rot: s > 0 ? 0 : 180 }, () => { for (const y of [h * 0.52, h - 0.12]) k.box(w + 0.1, 0.24, 0.12, paint(BEAM, { at: [0, y, f] })); for (const q of [-1, 1]) { k.box(0.26, h, 0.14, paint(BEAM, { at: [q * (w / 2 - 0.1), 0, f] })); k.box(0.18, h * 0.4, 0.1, paint(BEAM, { at: [q * (w / 2 - 0.42), h * 0.55, f + 0.01], rot: [0, 0, q * 14] })); } k.box(0.24, up * 0.8, 0.12, paint(BEAM, { at: [0, h, f] })); });
  door(k, -w * 0.2, f, o.door); if (w > 2.9) pane(k, w * 0.24, 0.75, f, 0.75, 0.9); if (h > 3.2) for (const q of o.beams ? [0] : [-1, 1]) pane(k, q * w * 0.22, h * 0.62, f, 0.75, 0.95); else pane(k, 0, h + 0.15, f, 0.6, 0.7);
  k.group({ rot: 180 }, () => { for (const q of [-1, 1]) pane(k, q * w * 0.22, h > 3.2 ? h * 0.6 : 0.9, f, 0.75, 0.95); }); for (const q of [-1, 1]) k.group({ rot: q * 90 }, () => pane(k, 0, h > 3.2 ? h * 0.58 : 0.9, w / 2, 0.75, 0.9));
  const q = o.chimney ?? 1, x = q * w * 0.27, y = h + up * 0.3; k.box(0.75, up * 0.95 + 0.5, 0.75, paint('#a5452f', { at: [x, y, -d * 0.2] })); k.box(0.95, 0.3, 0.95, { mat: 'snow', at: [x, y + up * 0.95 + 0.5, -d * 0.2], round: 0.1 });
  for (const [a, b, r] of [[0.1, 1.2, 0.3], [0.45, 1.85, 0.42], [1.05, 2.5, 0.56]]) k.ball(r, paint('#d9d4ea', { at: [x + a * q, y + up * 0.95 + b - 0.1, -d * 0.2], seg: 7 }));
}
/** Saint Mackerel's: the spire has not been straight since last year. */
function church(k: TrackKit): void {
  const wall = '#f0dfc4', w = 4, h = 3.6, d = 3.8, up = 3; k.box(w, h, d, paint(wall)); k.box(w + 0.2, 0.46, d + 0.2, paint('#8d86a8', { at: [0, -0.06, 0] })); k.prism(w, up, d, paint(wall, { at: [0, h, 0] })); roof(k, w, h, up, d, 2);
  k.box(1.9, 2, 0.14, paint(BEAM, { at: [0, 0, d / 2] })); k.cyl(0.95, 0.14, paint(BEAM, { at: [0, 2, d / 2], rot: [90, 0, 0], sides: 16 })); k.box(0.06, 2.8, 0.1, paint(C.gold, { at: [0, 0, d / 2 + 0.14] })); k.box(2.3, 0.24, 0.9, { mat: 'snow', at: [0, 0, d / 2 + 0.5] });
  k.cyl(0.95, 0.1, paint('#8d86a8', { at: [0, 4.1, d / 2 - 0.02], rot: [90, 0, 0], sides: 16 })); k.cyl(0.76, 0.16, { mat: 'warm', at: [0, 4.1, d / 2], rot: [90, 0, 0], sides: 16 }); for (const a of [0, 60, 120]) k.box(1.52, 0.1, 0.1, paint(BEAM, { at: [0, 4.05, d / 2 + 0.17], rot: [0, 0, a] }));
  for (const q of [-1, 1]) k.group({ rot: q * 90 }, () => { for (const x of [-0.95, 0.95]) pane(k, x, 1.1, w / 2, 0.55, 1.5); }); k.group({ rot: 180 }, () => { for (const x of [-0.9, 0.9]) pane(k, x, 1.1, d / 2, 0.6, 1.6); });
  k.group({ at: [-3, 0, -0.3], rot: [0, 0, 3] }, () => {
    k.box(2.1, 7.6, 2.1, paint(wall)); k.box(2.4, 0.5, 2.4, paint('#8d86a8')); for (const y of [4.6, 7.4]) k.box(2.4, 0.26, 2.4, paint(BEAM, { at: [0, y, 0] })); for (const r of [0, 90, 180, 270]) k.group({ rot: r }, () => { k.box(1.1, 1.5, 0.1, paint(C.ink, { at: [0, 5.4, 1.05] })); for (const y of [5.55, 5.95, 6.35]) k.box(1.1, 0.14, 0.2, paint(BEAM, { at: [0, y, 1.08], rot: [28, 0, 0] })); pane(k, 0, 2.4, 1.05, 0.6, 1.2); });
    k.cyl(2, 0.42, { mat: 'snow', at: [0, 7.6, 0], r2: 1.86, sides: 4, rot: 45, flat: true }); k.group({ at: [0, 8, 0], rot: [0, 45, 0] }, () => { k.cyl(1.72, 1.7, paint('#1f7a6b', { r2: 1, sides: 4, flat: true })); k.group({ at: [0, 1.66, 0], rot: [7, 0, 6] }, () => k.cone(1.02, 3.1, paint('#1f7a6b', { sides: 4, flat: true }))); });
    // weathercock, in a manner of speaking
    k.group({ at: [-0.6, 12.4, 0.1], rot: [0, 24, 0] }, () => { k.cyl(0.07, 1, gloss(C.gold, { at: [0, -0.5, 0], sides: 5 })); k.ball(0.55, gloss(C.gold, { at: [0, 0.75, 0], scale: [1.25, 0.72, 0.4], seg: 9 })); k.prism(0.8, 0.62, 0.16, gloss(C.gold, { at: [1.08, 0.75, 0], rot: [0, 0, 90] })); });
  });
}
const lamp = (k: TrackKit, x: number, z: number): void => { k.cyl(0.3, 0.4, paint(C.ink, { at: [x, 0, z], sides: 7 })); k.cyl(0.11, 2.7, paint(C.ink, { at: [x, 0, z], sides: 6 })); k.ball(0.36, { mat: 'lamp', tint: '#ffd27a', at: [x, 3, z], seg: 8 }); k.cone(0.5, 0.42, { mat: 'snow', at: [x, 3.24, z], sides: 7 }); };
const fir = (k: TrackKit, x: number, z: number, h: number): void => { k.cyl(0.22, 0.7, paint(BEAM, { at: [x, 0, z], sides: 6 })); for (let i = 0; i < 3; i++) { const r = h * (0.36 - i * 0.09), y = 0.5 + h * i * 0.26; k.cone(r, h * 0.46, paint(['#1d6a4b', '#237a55', '#2a8a5f'][i], { at: [x, y, z], sides: 8, rot: i * 22 })); k.cone(r * 0.62, h * 0.3, { mat: 'snow', at: [x, y + h * 0.18, z], sides: 8, rot: i * 22 }); } };
/** Ratchet straps. The village has had enough. */
const strap = (k: TrackKit, x: number, z: number, w: number, h: number, up: number, rot = 0): void => k.group({ at: [x, 0, z], rot }, () => { const e = w / 2 + 0.62; k.tube([[-e - 0.5, 0, 0], [-e, h - 0.1, 0], [0, h + up + 0.72, 0], [e, h - 0.1, 0], [e + 0.5, 0, 0]].map((p) => p as V3), 0.1, paint(STRAP, { sides: 4, step: 0.9 })); for (const q of [-1, 1]) k.box(0.3, 0.6, 0.3, gloss('#c9cfe6', { at: [q * (e + 0.24), h * 0.42, 0] })); });

/** Snow globe with its two doors open. The road leads through the main street. */
export function globe(k: TrackKit): void {
  const { x, z, R, lift } = GLOBE, y = MANTEL.y; k.group({ at: [x, y, z] }, () => {
    const s = G.shape(), nu = 40, nv = 18, P = (i: number, j: number): V3 => { const a = (i / nu) * Math.PI * 2, b = (j / nv) * Math.PI; return [Math.sin(a) * Math.sin(b) * R, lift + Math.cos(b) * R, Math.cos(a) * Math.sin(b) * R]; };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]; if (m[1] < 0 || (Math.abs(m[2]) < 7.4 && m[1] < 9.4)) continue; G.quad(s, b, c, d, a); }
    k.add(s, { mat: 'glass', surf: 'slick' }); for (const q of [-1, 1]) k.blocker(21, 9, 0.5, { at: [-0.1, 0, q * 8], rot: q * -3.4 }); // keeps cats out of the front gardens and leads them to the far door
    k.deco(() => {
      // foot: turned wood in two halves, for the road has to get in somewhere
      for (const q of [0, 180]) k.group({ rot: q }, () => { k.lathe([[15.6, 0], [15.6, 0.3], [15.3, 0.55], [14.4, 0.8], [14.4, 1.3], [14, 1.7], [13.4, 1.7], [13.1, 1.5]], { mat: 'polish', arc: 112, sides: 30, rot: -56 }); k.torus(14.45, 0.16, { mat: 'gold', at: [0, 0.95, 0], rot: -56, arc: 112, seg: 30, sides: 5 }); for (const e of [-1, 1]) k.ball(1.15, { mat: 'gold', at: [e * 12.2, 0.75, 7.9], seg: 12 }); });
      for (const q of [-1, 1]) { for (const e of [-1, 1]) { k.box(1.2, 9.4, 1.2, { mat: 'gold', at: [q * 13.2, 0, e * 7.6] }); k.box(1.7, 0.5, 1.7, { mat: 'gold', at: [q * 13.2, 0, e * 7.6] }); } k.box(1.2, 1.2, 16.4, { mat: 'gold', at: [q * 13.2, 9.4, 0] }); k.box(1.5, 0.5, 16.8, { mat: 'snow', at: [q * 13.2, 10.6, 0], round: 0.2 }); }
      k.sign({ at: [15.7, 12.6, 0], rot: 90, size: [12.4, 2.7], text: 'PLEASE DO NOT SHAKE', font: 'serif', fg: C.cream, bg: C.wine, border: C.gold });
      k.cyl(12.8, 0.14, { mat: 'snow', sides: 34 });
      // north side, by the chimney: tall things. South side, towards the room: low ones, so that everybody sees the church
      k.group({ at: [7.1, 0.1, -9.6], rot: -14 }, () => house(k, { w: 3, h: 4.6, d: 2.7, up: 2.4, wall: '#efb95a', door: C.green, beams: true, light: 1 }));
      k.group({ at: [0.6, 0.1, -10.6] }, () => church(k)); strap(k, 0.6, -10.9, 4, 3.6, 3);
      k.group({ at: [-7.7, 0.1, -9.3], rot: 18 }, () => { house(k, { w: 3.1, h: 3.5, d: 2.7, up: 2.1, wall: '#d8483f', door: C.cream, light: 4, chimney: -1 }); k.sign({ at: [0.1, 2.35, 1.62], size: [2.5, 0.72], text: 'TUNA', font: 'serif', fg: C.cream, bg: C.dark, border: C.gold }); });
      k.group({ at: [7, 0.1, 9.3], rot: 194, scale: 0.94 }, () => house(k, { w: 3, h: 2.5, d: 2.7, up: 2, wall: '#3f9c86', door: C.red, light: 2 })); strap(k, 7, 9.3, 2.82, 2.4, 1.9, 194);
      k.group({ at: [0.4, 0.1, 10.8], rot: 180 }, () => { house(k, { w: 4.4, h: 2.7, d: 3, up: 2.2, wall: '#f3e6cf', door: '#7a4fb5', beams: true, light: 3 }); k.sign({ at: [0.9, 3.3, 1.75], size: [2.5, 1.15], text: 'INN\nfull. sorry.', font: 'serif', fg: C.dark, bg: '#f3cf73', border: C.gold }); });
      // this one had not been strapped down
      k.group({ at: [-7, 4.6, 9.3], rot: [168, 12, 9], scale: 0.92 }, () => house(k, { w: 2.9, h: 2.4, d: 2.7, up: 2, wall: '#9a78d6', door: C.gold, light: 5 }));
      for (const [a, b] of [[3.9, -8.5], [-4.6, -8.4], [3.6, 8.5], [-3.6, 8.5]]) lamp(k, a, b); for (const [a, b, h] of [[4, -11.6, 4.6], [-5.3, -11.4, 3.8], [3.9, 11.7, 3.4], [-3.6, 11.4, 4.2], [-9.9, 7.9, 2.2], [10, -7.7, 2.4]]) fir(k, a, b, h);
      for (const [a, b, r] of [[9.6, 8.4, 1.3], [5.4, 11.4, 1.5], [-5, 9, 1.4], [-9.2, 9.2, 1.6], [2.6, -12.2, 1.5], [-9.9, -7.9, 1.1], [9.3, -9.3, 1.4]]) k.ball(r, { mat: 'snow', at: [a, 0, b], squash: 0.42, seg: 9 });
      // a snowman, also strapped down
      k.group({ at: [-1.9, 0.1, 8.9], rot: 190 }, () => { for (const [h, r] of [[0.5, 0.66], [1.4, 0.48], [2.1, 0.34]]) k.ball(r, { mat: 'snow', at: [0, h, 0], seg: 9 }); k.cone(0.08, 0.5, paint('#ff8a1f', { at: [0, 2.1, 0.3], rot: [90, 0, 0], sides: 5 })); for (const q of [-1, 1]) k.ball(0.06, paint(C.ink, { at: [q * 0.13, 2.22, 0.3], seg: 4 })); k.cyl(0.36, 0.07, paint(C.ink, { at: [0, 2.36, 0], sides: 9 })); k.cyl(0.24, 0.42, paint(C.ink, { at: [0, 2.4, 0], sides: 9 })); k.torus(0.36, 0.11, paint(C.red, { at: [0, 1.84, 0], seg: 10, sides: 5 })); k.tube([[-1.2, 0, 0], [0, 1.66, 0.42], [1.2, 0, 0]], 0.06, paint(STRAP, { sides: 4, step: 0.5 })); });
    });
    k.light([0, 9, 0], '#bfe0ff', { intensity: 1.8, radius: 30 });
  });
  k.mover('flurry', { solid: false, motion: (t, p, q) => { p.set(x, y + 8, z); q.setFromAxisAngle(UP, t * 0.7); }, build: () => { for (let i = 0; i < 70; i++) { const b = Math.acos(1 - 2 * k.rng.next()), a = i * 2.4, r = R * 0.9 * Math.cbrt(k.rng.next()), Y = Math.cos(b) * r; if (Y < 0) continue; /* none at eye level */ k.ball(0.22, { mat: 'lamp', tint: '#e6f0ff', at: [Math.sin(a) * Math.sin(b) * r, Y, Math.cos(a) * Math.sin(b) * r], seg: 4 }); } } });
}
