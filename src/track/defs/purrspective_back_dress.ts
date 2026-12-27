// What stands about on VANISHING POINT: the staircase as a drawing, the page in the margin, the desk things of whoever is drawing, and whoever lives here.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { house, kitty, lamp, tower, tree } from './purrspective_house.ts';
import { pool, totem } from './purrspective_parts.ts';
import { last, RAD, spotAt } from './purrspective_path.ts';
import { eastLife, plazaLife, westLife } from './purrspective_life.ts';
import { planets } from './purrspective_wonders.ts';
import { hill } from './purrspective_sky.ts';
import { EYE, MARK, PAGE_X } from './purrspective_back_plan.ts';
import type { Back } from './purrspective_back_plan.ts';

export function dress(k: TrackKit, B: Back): void {
  sketch(k, B); mark(k); terrace(k); page(k, B); k.prop('hill', () => hill(k), { shadow: false }); k.place('hill', { at: [0, 0, 0], solid: false }); planets(k); westLife(k); plazaLife(k, B.L); eastLife(k, B.L);
}

/** A bar between two points. uv.y = z of the place in the picture that it belongs to, so that it goes out when that place has become a step. */
function bar(s: G.Shape, a: Vector3, b: Vector3, r: number, own: number): void {
  const d = b.clone().sub(a).normalize(), u = new Vector3(0, 1, 0).cross(d); if (u.lengthSq() < 0.01) u.set(1, 0, 0); u.normalize(); const v = d.clone().cross(u), at = (p: Vector3, i: number): V3 => { const c = i * 90 * RAD + 45 * RAD; return [p.x + (u.x * Math.cos(c) + v.x * Math.sin(c)) * r, p.y + (u.y * Math.cos(c) + v.y * Math.sin(c)) * r, p.z + (u.z * Math.cos(c) + v.z * Math.sin(c)) * r]; };
  for (let i = 0; i < 4; i++) { const q = s.p.length / 3, c = (i * 90 + 90) * RAD, n: V3 = [u.x * Math.cos(c) + v.x * Math.sin(c), u.y * Math.cos(c) + v.y * Math.sin(c), u.z * Math.cos(c) + v.z * Math.sin(c)]; for (const [p, j] of [[a, i], [b, i], [b, i + 1], [a, i + 1]] as const) G.vert(s, ...at(p, j), ...n, 0, own); s.i.push(q, q + 2, q + 1, q, q + 3, q + 2); }
}

/** The staircase as somebody sees it from the mark. Every line is cut into pieces, and every piece is pushed nearer to that eye or further away from it: from there nothing changes, from anywhere else it is a heap of sticks. */
function sketch(k: TrackKit, B: Back): void {
  const s = G.shape(), E = new Vector3(...EYE), S = B.stair, len = S[S.length - 1].s - S[0].s;
  const piece = (a: V3, b: V3): void => { const f = k.rng.pick([0.62, 0.78, 0.9, 1.12, 1.3, 1.55]), P = new Vector3(...a), Q = new Vector3(...b), z = (P.z + Q.z) / 2, d = P.distanceTo(E), g = d * f < 13 ? 13 / d : f; bar(s, P.sub(E).multiplyScalar(g).add(E), Q.sub(E).multiplyScalar(g).add(E), 0.0032 * d * g + 0.02, z); };
  const at = (d: number, q: number, h = 0): V3 => { const w = S.reduce((p, x) => (Math.abs(x.s - S[0].s - d) < Math.abs(p.s - S[0].s - d) ? x : p)).w; return spotAt(S, Math.min(len - 0.1, Math.max(0.05, d)), q * w, h).at; };
  for (let d = 0; d < len - 1; d += 2.4) { const e = Math.min(len - 0.1, d + 2.4); for (const q of [-1, 1]) piece(at(d, q), at(e, q)); piece(at(d, -1), at(d, 0)); piece(at(d, 0), at(d, 1)); piece(at(d, -1), at(d, -1, -0.8)); piece(at(d, 1), at(d, 1, -0.8)); }
  k.prop('sketch', () => k.add(s, { mat: 'sketch', solid: false }), { shadow: false }); k.place('sketch', { at: [0, 0, 0], solid: false });
}

/** Two paws painted on the ground, and a sign for tourists. */
function mark(k: TrackKit): void {
  const z = MARK; k.deco(() => { k.lathe([[2.5, 0.3], [2.2, 0.3]], { mat: 'chalk', at: [0, 0, z], sides: 40 }); for (const q of [-1, 1]) { k.cyl(0.5, 0.05, { mat: 'chalk', at: [q * 0.8, 0.26, z + 0.2], sides: 18 }); for (let i = 0; i < 4; i++) k.cyl(0.2, 0.05, { mat: 'chalk', at: [q * 0.8 + (i - 1.5) * 0.36, 0.26, z - 0.6 - (i % 3 ? 0.14 : 0)], sides: 12 }); } });
  k.group({ at: [11.4, 0, -10], rot: -28 }, () => { k.cyl(0.14, 3, { mat: 'milkW', sides: 10 }); k.box(6.4, 3, 0.24, { mat: 'milkW', at: [0, 2.6, 0] }); k.sign({ at: [0, 4.6, 0.15], size: [5.6, 1.2], fg: '#1b2f86', text: 'VIEWPOINT', font: 'display' }); k.sign({ at: [0, 3.4, 0.15], size: [5.4, 0.8], fg: '#1b2f86', text: 'stairs included', font: 'hand' }); });
}

function terrace(k: TrackKit): void {
  for (const q of [-1, 1]) k.group({ at: [q * 14.5, 0, 6], rot: 180 }, () => totem(k, 1.9, q > 0 ? 'totem' : 'totemPeach', { plinth: 'peach' }));
  k.group({ at: [17.5, 0, -30] }, () => pool(k, 8, 26, 'milk', { pads: 6 })); k.group({ at: [-18, 0, -28] }, () => pool(k, 7, 26, 'milk', { pads: 5 })); k.group({ at: [18.5, 0, -50] }, () => tree(k, 9, 'leafRose')); k.group({ at: [-18.5, 0, -47] }, () => tree(k, 8, 'leafMint'));
  k.group({ at: [17, 0, 26] }, () => tree(k, 7.5, 'leafGold')); k.group({ at: [17.5, 0, 42], rot: 270 }, () => house(k, 11, 8, 5, 'mint', { roof: 'flat', door: true })); k.group({ at: [18.5, 0, 57], rot: 270 }, () => house(k, 8, 7, 7.5, 'peach', { roof: 'dome', door: true, trim: 'rose' })); k.group({ at: [18, 0, 76] }, () => tower(k, 3, 15, 'lilac', { trim: 'peach' }));
  for (const [x, z] of [[-11.4, 26], [11.4, 14], [11.4, 34], [11.4, 66], [-11.4, 82], [11.4, 88]] as const) lamp(k, [x, 0, z], 3.8);
  k.light([11.4, 4.2, 14], '#ffcf8a', { intensity: 1.1, radius: 14 }); k.light([-11.4, 4.2, 26], '#ffcf8a', { intensity: 1.1, radius: 14 }); k.light([11.4, 4.2, 66], '#ffcf8a', { intensity: 1.1, radius: 14 }); k.light([8.9, 24, -74], '#ffdca0', { intensity: 1.3, radius: 20 });
  // the desk of whoever draws: what is lying about is about the size of a house
  k.group({ at: [-18, 0, 11], rot: 9 }, () => pencil(k, 15, 0.75)); k.group({ at: [-18.6, 0, -5], rot: 20 }, () => { k.box(5.4, 2.1, 3.2, { mat: 'gum', solid: true }); k.box(3, 2.2, 3.3, { mat: 'skybW', at: [1.25, -0.05, 0] }); k.group({ at: [-1.6, 2.1, 0], rot: 200 }, () => kitty(k, 'loaf', 'milkW')); });
}
function pencil(k: TrackKit, L: number, r: number): void {
  k.group({ at: [0, r, 0], rot: [90, 0, 0] }, () => { k.cyl(r, L, { mat: 'pencil', sides: 6 }); k.cone(r, 2, { mat: 'milkW', at: [0, L, 0], sides: 6 }); k.cone(r * 0.4, 0.82, { mat: 'graphite', at: [0, L + 1.22, 0], sides: 6 }); k.cyl(r * 1.05, 0.7, { mat: 'gum', at: [0, -0.7, 0], sides: 12 }); });
}

/** The page in the margin. For two laps it is only a plan. */
function page(k: TrackKit, B: Back): void {
  const x = PAGE_X - 1.6, z0 = 30, z1 = 168, y0 = -26, y1 = 64;
  k.prop('page', () => { k.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], { mat: 'sheet', solid: false }); for (const [a, b] of [[[x, y0, z0], [x, y1, z0]], [[x, y1, z0], [x, y1, z1]], [[x, y1, z1], [x, y0, z1]], [[x, y0, z1], [x, y0, z0]]] as [V3, V3][]) k.tube([a, b], 0.35, { mat: 'chalk', sides: 4, solid: false }); }, { shadow: false }); k.place('page', { at: [0, 0, 0], solid: false });
  const face = (at: V3, size: [number, number], text: string, font: 'display' | 'hand') => k.sign({ at, rot: 90, size, fg: '#dce8ff', text, font });
  face([x + 0.12, 15.5, 45], [25, 4.6], 'FIG. 2', 'display'); face([x + 0.12, 10.6, 47], [30, 3], 'please do not race in the margin', 'hand');
  // where the road is going to be: its two edges, dashed
  k.prop('plan', () => { for (const q of [-1, 1]) for (let d = 1; d < last(B.page).s - 3; d += 4.4) { const a = spotAt(B.page, d, q * 7).at, b = spotAt(B.page, d + 2.6, q * 7).at; k.tube([[x + 0.15, a[1], a[2]], [x + 0.15, b[1], b[2]]], 0.13, { mat: 'chalk', sides: 4, solid: false }); } }, { shadow: false }); k.place('plan', { at: [0, 0, 0], solid: false });
}
