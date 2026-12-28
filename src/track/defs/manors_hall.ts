// Bad Manors, part 4: the great hall with the stairs that cannot make up their mind, the lord of the house in oil, and the landscape one can walk about in.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { armour, ghost, portrait, shade } from './manors_folk.ts';
import { BRASS, CREAM, CRIMSON, GOLD, INK, ON_CARPET, WALNUT, gloss, lamp, matte, wood } from './manors_look.ts';
import { BALL, HALL, LAND, PIVOT, REACH, ROOM, SCENE, SWING, beside, swing } from './manors_plan.ts';
import { candelabra, candles, column, drapes, flame, frame, gothic, web } from './manors_things.ts';

const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), FWD = new Vector3(0, 0, 1), LEAN = new Quaternion();
export const PORTRAIT = 14; // the two pictures one can jump into hang this far to either side of the middle

/** `back` = the Backside: one crosses it on the way out, and a door in the east wall (`DOOR`) leads down from the ballroom. */
export const DOOR = { z: 197, w: 10, h: 8 } as const;
export function hall(k: TrackKit, back = false): void {
  const [x0, x1, z0, z1] = ROOM.hall, h = 62;
  k.box(x1 - x0 + 4, 2, z1 - z0 + 3.9, { mat: 'planks', tint: WALNUT, at: [0, HALL - 2, (z0 + z1) / 2 + 0.05] });
  k.wall([x0, z1 + 1], [x0, z0 - 1], { mat: 'paper', y: HALL, h, t: 2 }); k.wall([x1, z0 - 1], [x1, z1 + 1], { mat: 'paper', y: HALL, h, t: 2, ...(back ? { openings: [{ at: DOOR.z - z0 + 1, w: DOOR.w, y: BALL - HALL, h: DOOR.h }] } : {}) }); k.wall([x1, z1 + 1], [x0, z1 + 1], { mat: 'paper', y: HALL, h, t: 2, surf: 'slick' /* or one hangs on the wallpaper beside the picture one has missed */, openings: [-PORTRAIT, PORTRAIT].map((x) => ({ at: x1 - x, w: 10, y: LAND - HALL, h: 10 })) });
  k.wall([x0, z0 - 1], [x1, z0 - 1], { mat: 'paper', y: HALL, h, t: 2, openings: [{ at: x1, w: 16, h: 15 }] });
  k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'planks', tint: '#4a3048', at: [0, HALL + h, (z0 + z1) / 2] });
  k.add(strip(12, 34), { mat: 'carpet', at: [0, HALL + 0.03, z0 + (back ? 35 : 1)], rot: back ? 180 : 0, surf: ON_CARPET, solid: false }); k.box(12, 0.06, 34, { mat: 'paint', only: 'collision', at: [0, HALL - 0.02, z0 + 18], surf: { type: 'road', foot: 'carpet' } });
  for (const s of [-1, 1]) { k.box(0.8, 9, z1 - z0, { mat: 'panel', at: [s * 33.7, HALL, (z0 + z1) / 2], surf: 'slick' }); for (const z of [182, 206, 230, 252]) column(k, [s * 23, HALL, z], h, { r: 1.7, cats: true }); }
  // the guard of honour, and light between the visors
  for (const [i, z] of [177, 189, 201].entries()) for (const s of [-1, 1]) if (!back || i === 0) armour(k, [s * 14.6, HALL, z], { rot: -s * 90, arm: s as 1 | -1, mouse: i === 1 && s > 0 }); for (const z of [183, 195, 207]) for (const s of [-1, 1]) if (!back || z < 190) candelabra(k, [s * 12.4, HALL, z], { rot: s * 90 });
  for (const s of [-1, 1]) for (const z of [184, 208]) k.light([s * 13, HALL + 7, z], '#ffb45a', { intensity: 1.2, radius: 19, flicker: 'candle' });
  k.deco(() => {
    for (const [i, z] of [194, 218, 241].entries()) { gothic(k, [x0 + 1.1, HALL + 12, z], { rot: 90, w: 10, h: 27, pane: '#5f70e0', cat: i === 1 }); drapes(k, [x0 + 1.3, HALL + 9, z], 17, 34, { rot: 90 }); } for (const [i, z] of [175, 262].entries()) portrait(k, 4 + i, [x0 + 1.2, HALL + 14, z], 9, { rot: 90 });
    for (const [i, z] of [175, 194, 218, 241, 262].entries()) if (!back || i !== 1) portrait(k, i, [x1 - 1.2, HALL + 14, z], [9, 11, 11, 11, 9][i], { rot: -90 }); lustre(k, [0, 46, 196], 9, 18);
    k.sign({ at: [0, HALL + 17.6, z0 + 0.15], size: [22, 3.4], text: 'LEAVING SO SOON?', fg: GOLD, font: 'serif' });
    for (const [x, z, q] of [[x0 + 0.4, z0 + 0.4, 45], [x1 - 0.4, z0 + 0.4, -45]]) web(k, [x, HALL + 40, z], 12, { rot: q });
  });
  if (!back) easel(k, [9.6, HALL, 205.5], 'MIND THE STAIRS.\nTHEY MIND YOU.', 196); else easel(k, [-9.6, HALL, 203], 'WAY OUT: JUMP.\nTHE STAIRS\nARE ASLEEP.', 12);
  k.mover('maids', { motion: (t, p, q) => { p.set(0, 0.5 * Math.sin(t * 1.3), 1.2 * Math.sin(t * 0.7)); q.identity(); }, solid: false, castShadow: false, build: () => { ghost(k, [-27.5, HALL + 1, 217], { rot: 130, scale: 1.7, hat: 'maid', arms: 'hug' }); ghost(k, [27.5, HALL + 1, 241], { rot: 230, scale: 1.7, hat: 'top', arms: 'up', mood: 'smile' }); k.cyl(0.14, 7, matte(WALNUT, [-25.6, HALL + 1.4, 215.4], { rot: [18, 0, -10], sides: 5 })); for (let i = 0; i < 7; i++) k.ball(0.55, matte(['#ff9ac0', '#ffd45a', '#8fd8ff'][i % 3], [-25.6 + Math.sin(i) * 0.6, HALL + 1.6 + (i % 3) * 0.4, 215.4 + Math.cos(i * 2) * 0.6], { seg: 6 })); } });
}
/** A wheel of candles from the ceiling: `r` across, `drop` of chain above it. */
export function lustre(k: TrackKit, at: V3, r: number, drop: number, n = 10): void {
  k.deco(() => k.group({ at }, () => { k.torus(r, 0.4, gloss(BRASS, undefined, { seg: 28, sides: 6 })); k.torus(r * 0.5, 0.3, gloss(BRASS, [0, 2.4, 0], { seg: 18, sides: 5 })); k.cyl(0.2, drop, gloss(BRASS, [0, 2, 0], { sides: 5 })); k.ball(0.9, gloss(BRASS, [0, 2, 0], { seg: 9 })); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, x = Math.sin(a) * r, z = Math.cos(a) * r; k.cyl(0.55, 0.2, gloss(BRASS, [x, 0.35, z], { sides: 8 })); k.cyl(0.26, 1.2, matte(CREAM, [x, 0.5, z], { sides: 6 })); flame(k, [x, 1.7, z], 1.5); if (i % 2 === 0) k.tube([[x, 0.3, z], [x * 0.7, 1.9, z * 0.7], [x * 0.1, 5.4, z * 0.1]], 0.14, gloss(BRASS, undefined, { sides: 4, step: 2 })); } }));
}
/** Words on a board on three legs. Runs with nobody's road. */
export function easel(k: TrackKit, at: V3, text: string, rot: number, w = 4.6): void { k.deco(() => k.group({ at, rot }, () => { for (const [x, q] of [[-1, 6], [1, -6]]) k.box(0.22, 5, 0.22, matte(WALNUT, [x, 0, 0], { rot: [-6, 0, q] })); k.box(w, w * 0.62, 0.24, matte('#3a2040', [0, 2.2, 0.3], { rot: [-6, 0, 0], round: 0.1 })); k.sign({ at: [0, 2.2 + w * 0.31, 0.3], rot: [-6, 0, 0], size: [w * 0.92, w * 0.5], text, fg: '#ffe9b8', font: 'serif' }); })); }

/** The landing is a piece of a ring round the foot of the stairs: wherever they swing, they arrive. */
export function landing(k: TrackKit, back = false): void {
  const [, x1, , z1] = ROOM.hall, top = G.shape(), face = G.shape(), n = 24, A = Math.asin(x1 / REACH);
  const at = (i: number, y: number, r = REACH): V3 => { const a = -A + (2 * A * i) / n; return [PIVOT[0] + r * Math.sin(a), y, PIVOT[2] + r * Math.cos(a)]; };
  for (let i = 0; i < n; i++) { const a = at(i, LAND), b = at(i + 1, LAND), c = at(i, HALL), d = at(i + 1, HALL); G.quad(top, [a[0], LAND, z1], [b[0], LAND, z1], b, a); G.quad(face, d, c, a, b, [(i + 1) * 3.1, 0, i * 3.1, LAND - HALL]); }
  const stand = (s: number, d: number): V3 => [PIVOT[0] + s * (REACH + d) * Math.sin(SWING * RAD), LAND, PIVOT[2] + (REACH + d) * Math.cos(SWING * RAD)];
  k.add(top, { mat: 'flags', world: true }); k.add(face, { mat: 'panel' });
  k.deco(() => { k.tube(Array.from({ length: n + 1 }, (_, i) => at(i, LAND - 0.35, REACH - 0.1)), 0.42, gloss(GOLD, undefined, { sides: 6, step: 2.4 })); for (const i of [2, 22]) candles(k, at(i, LAND, REACH + 2), { scale: 1.3 }); });
  if (!back) for (const s of [-1, 1]) { k.box(0.8, 3.6, 12, { mat: 'panel', at: [s * 20.9, LAND, z1 - 6], surf: 'slick' }); k.deco(() => k.box(1.5, 0.5, 12.4, { mat: 'gloss', tint: GOLD, at: [s * 20.9, LAND + 3.6, z1 - 6], round: 0.12 })); } // nobody needs the corners, and whoever misses a picture at full speed ends up in one. On the Backside the wide gates in front of the pictures let one out this far to the side: in the middle of the panel
  for (const s of [-1, 1]) runner(k, [stand(s, 0.8), stand(s, 6), stand(s, 11), [s * 13.6, LAND, 268], [s * PORTRAIT, LAND, z1 - 1.2]].map((p) => ({ p: p as V3 }))[back ? 'reverse' : 'slice'](), 8, 0.05); // wherever the stairs arrive, a carpet goes on to a picture
  // two pictures with a floor behind them. Whoever is a little off slides in: along the panelling on the outside, and past the frame on the side of the portrait. On the Backside one comes out of them, and whoever was a little off stood behind the panelling
  if (!back) for (const s of [-1, 1]) {
    k.group({ at: [s * (PORTRAIT + 5.4), LAND, z1 - 3.3], rot: s * -28 }, () => { k.box(0.6, 2.4, 4.2, { mat: 'panel', surf: 'slick' }); k.deco(() => k.box(1, 0.36, 4.5, { mat: 'gloss', tint: GOLD, at: [0, 2.4, 0], round: 0.1 })); });
    k.group({ at: [s * (PORTRAIT - 6.55), LAND, z1 - 0.33], rot: s * 19 }, () => { k.box(4.9, 2.4, 1, { mat: 'panel', surf: 'slick' }); k.deco(() => k.box(5, 0.36, 1.3, { mat: 'gloss', tint: GOLD, at: [0, 2.4, 0], round: 0.1 })); });
  }
  for (const s of [-1, 1]) { frame(k, [s * PORTRAIT, LAND, z1 - 0.7], 9.4, 9.4, { rot: 180, t: 1.3 }); k.sign({ at: [s * PORTRAIT, LAND + 14.6, z1 - 0.3], rot: 180, size: [12, 2.2], text: s > 0 ? 'THE BALL' : 'A WALK IN THE COUNTRY', fg: '#3a2410', bg: '#f0c04a', font: 'serif', shape: 'shield' }); k.light([s * PORTRAIT, LAND + 8, z1 - 7], s > 0 ? '#ff9a7a' : '#bfe08a', { intensity: 1.1, radius: 17 }); }
}

/**
 * The lord of the house, painted from life, or whatever one calls it. He follows the race with his eyes as long as he is in.
 * On the last lap he is out, and there is a note; what creeps along the wall by the stairs belongs to him, and nobody is standing in front of it.
 */
export function master(k: TrackKit, note = 'OUT FOR\nA BITE.\nN.', gone = (c: MotionContext): number => c.finalT): void {
  const z1 = ROOM.hall[3], y = LAND + 5.5, w = 11, h = 17, front = z1 - 0.8; k.box(w + 3.4, 40, 0.8, { mat: 'paint', only: 'collision', at: [0, LAND, z1 - 0.4], surf: 'slick' });
  k.deco(() => { k.box(w, h, 0.2, matte('#4a1238', [0, y, z1 - 0.3], { grad: 0.6 })); k.ball(1, lamp('#ffd9a0', [2.6, y + 12.4, z1 - 0.5], { seg: 16, scale: [2.3, 2.3, 0.06] })); for (const [x, s] of [[-3.6, 5], [3.8, 3.4]]) k.cone(1.6, s, matte('#2a0f30', [x, y, z1 - 0.7], { sides: 5 })); }); frame(k, [0, y, front], w, h, { rot: 180, t: 1.5 });
  k.sign({ at: [0, y - 2.6, front - 0.3], rot: 180, size: [10.4, 1.7], text: 'LORD NOSFURATU, AGED 595', fg: '#3a2410', bg: '#e8c25a', font: 'serif' });
  k.star('sitter', 'nosfuratu', { at: [0, y + 0.3, front + 0.2], rot: 180, act: 'sit', scale: 1.8, ghost: 0, when: (_t, c) => gone(c) < 0 }); k.light([0, y + 8, z1 - 9], '#ffb0a0', { intensity: 1.2, radius: 20 });
  k.mover('note', { motion: (_t, p, q, c) => { p.set(0, gone(c) < 0 ? -400 : 0, 0); q.identity(); }, solid: false, castShadow: false, build: () => k.deco(() => { k.box(7, 5.4, 0.1, matte(CREAM, [0, y + 5.4, front], { rot: [0, 0, 5] })); k.ball(0.35, gloss(CRIMSON, [0, y + 10.3, front - 0.2], { seg: 8 })); k.sign({ at: [0, y + 8.1, front - 0.1], rot: [0, 180, -5], size: [6.4, 4.6], text: note, fg: '#7a1030', font: 'hand' }); }) });
  k.mover('shadow', { motion: (t, p, q, c) => { const u = gone(c) < 0 ? -1 : (gone(c) * 0.075) % 1.25, step = Math.abs(Math.sin(t * 2.6)); p.set(ROOM.hall[1] - 2.2, u < 0 || u > 1 ? -400 : HALL + 0.4 * step, 172 + 84 * u); q.setFromAxisAngle(UP, -Math.PI / 2); q.multiply(LEAN.setFromAxisAngle(FWD, 0.05 * Math.sin(t * 2.6))); }, solid: false, castShadow: false, build: () => shade(k, 31) });
  for (const z of [186, 214, 242]) k.light([24, HALL + 8, z], '#ff8a5a', { intensity: 1.5, radius: 26, look: 'his' });
}

/** `asleep`: they hang in the middle and only sway a little, and the way down is on either side of them. */
export function stairs(k: TrackKit, asleep = false): void {
  const rise = LAND - HALL, slope = Math.atan2(rise, REACH) / RAD, L = Math.hypot(rise, REACH);
  k.mover('stairs', { motion: (t, p, q) => { p.set(...PIVOT); q.setFromAxisAngle(UP, (asleep ? 0.22 * Math.sin(t * 0.6) : swing(t)) * SWING * RAD); }, build: () => {
    k.add(G.wedge(12, (rise * 12) / REACH, 12), { mat: 'planks', tint: WALNUT, at: [0, -0.06, 6] });
    k.group({ rot: [-slope, 0, 0] }, () => {
      k.box(12, 1.2, L, { mat: 'planks', tint: '#a8685a', at: [0, -1.2, L / 2] }); k.add(strip(8, L), { mat: 'carpet', at: [0, 0.04, 0], surf: ON_CARPET, solid: false }); for (const s of [-1, 1]) k.box(0.9, 2.8, L, { ...wood('#c98a5a', [s * 6.4, -0.6, L / 2]), surf: 'slick' });
      k.deco(() => { for (const s of [-1, 1]) { k.box(1.3, 0.4, L + 0.6, gloss(GOLD, [s * 6.4, 2.2, L / 2])); k.box(0.6, 2, L - (asleep ? 0.12 : 0) /* or its end lies in one plane with the banister's */, matte('#5a2f3a', [s * 6.95, -1.4, L / 2])); } for (const z of [12, 24, 36]) for (const s of [-1, 1]) k.torus(1, 0.16, gloss(GOLD, [s * 6.9, 0.8, z], { rot: [0, 0, 90], seg: 12, sides: 4 })); });
    });
    // a cat sits on the end of each banister and shows where they are off to
    k.deco(() => { for (const s of [-1, 1]) k.group({ at: [s * 6.6, 0, -0.4], rot: 180 }, () => { k.box(1.8, 3.2, 1.8, matte(WALNUT, undefined, { round: 0.2 })); k.lathe([[0.8, 3.2], [0.85, 3.9], [0.5, 5]], gloss(GOLD, undefined, { sides: 10 })); k.ball(0.75, gloss(GOLD, [0, 5.4, 0.1], { seg: 10 })); for (const q of [-1, 1]) { k.cone(0.28, 0.7, gloss(GOLD, [q * 0.4, 5.9, 0.1], { sides: 5 })); k.ball(0.12, matte(INK, [q * 0.28, 5.5, 0.78], { seg: 5 })); } }); for (const z of [14, 28]) { const y = (rise * z) / REACH - 1.6; k.box(3, y, 1.4, matte('#5a2f3a', [0, 0, z])); k.ball(1.1, gloss(BRASS, [0, 0.7, z], { seg: 8 })); } });
  } });
  k.cyl(8.4, 0.5, { mat: 'flags', at: [PIVOT[0], HALL - 0.25, PIVOT[2]], sides: 32 }); k.deco(() => { k.torus(8.4, 0.3, gloss(BRASS, [PIVOT[0], HALL + 0.1, PIVOT[2]], { seg: 32, sides: 4 })); for (const a of [-SWING, SWING]) k.torus(REACH - 1, 0.24, gloss(BRASS, [PIVOT[0], HALL + 0.02, PIVOT[2]], { rot: a - 6, arc: 12, seg: 8, sides: 4 })); }); // the rails they swing on
}

/** A carpet lying along +z: U across it (-.5 .. .5), V along it, one tile of the pattern for each width. */
export function strip(w: number, l: number): G.Shape { const s = G.shape(); G.quad(s, [w / 2, 0, 0], [-w / 2, 0, 0], [-w / 2, 0, l], [w / 2, 0, l], [-0.5, 0, 0.5, l / w]); return s; }

/** The same carpet round a bend. It is what says where to go in a room as big as a square. */
export function runner(k: TrackKit, P: readonly { p: V3 }[], w: number, lift = 0.05): void {
  const s = G.shape(), side = (i: number): V3 => { const a = P[Math.max(0, i - 1)].p, b = P[Math.min(P.length - 1, i + 1)].p, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [((b[2] - a[2]) / l) * w / 2, 0, (-(b[0] - a[0]) / l) * w / 2]; }; let v = 0;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1].p, b = P[i].p, m = side(i - 1), n = side(i), d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / w; G.quad(s, [a[0] + m[0], a[1] + lift, a[2] + m[2]], [a[0] - m[0], a[1] + lift, a[2] - m[2]], [b[0] - n[0], b[1] + lift, b[2] - n[2]], [b[0] + n[0], b[1] + lift, b[2] + n[2]], [-0.5, v, 0.5, v + d]); v += d; }
  k.add(s, { mat: 'carpet', solid: false });
}

/** Inside the picture on the right: noon, for once. Everything is laid on with a knife, the sheep included, and the sky goes all the way round. */
export function scene(k: TrackKit, back = false): void {
  const c = (tint: string, at?: V3, o: object = {}) => ({ mat: 'canvas', tint, at, ...o }) as const, [cx, cz] = [-14, 338], R = 62; k.road([{ p: [-14, LAND, 295.4], w: 6 }, ...SCENE.pts], { mat: 'canvas', tint: '#ffe6a4', thick: 0.5 });
  k.box(130, 2, 130, { ...c('#7ac25a', [cx, LAND - 2.5, cz]), surf: { type: 'rough', foot: 'grass' } });
  const wall = (y0: number, y1: number, tint: string, r1 = R, r2 = R): void => { const s = G.shape(), n = 28; for (let i = 0; i < n; i++) { const p = (j: number, r: number, y: number): V3 => { const a = (j / n) * 2 * Math.PI; return [cx + r * Math.sin(a), y, cz + r * Math.cos(a) * 0.82]; }; G.quad(s, p(i + 1, r1, y0), p(i, r1, y0), p(i, r2, y1), p(i + 1, r2, y1), [((i + 1) / n) * 60, y0 * 0.16, (i / n) * 60, y1 * 0.16]); } k.add(s, { ...c(tint), surf: 'slick' }); }; // solid: whoever leaps over the way out drops down in front of it
  wall(LAND - 2, LAND + 9, '#ffe39a'); wall(LAND + 9, LAND + 20, '#ffcf9a'); wall(LAND + 20, LAND + 34, '#a8d4e8'); wall(LAND + 34, LAND + 50, '#6ab0e8', R, R * 0.8); wall(LAND + 50, LAND + 60, '#3f86d8', R * 0.8, 0.1); // four strokes with a wide brush, and a lid
  k.deco(() => {
    for (const [x, z, r, h, t] of [[-52, 352, 18, 12, '#8fd06a'], [-60, 326, 15, 9, '#6ab85a'], [24, 354, 17, 13, '#7ac25a'], [30, 322, 15, 9, '#9ad86a'], [-46, 378, 15, 12, '#5aa85a'], [18, 380, 14, 11, '#8fd06a']] as [number, number, number, number, string][]) k.ball(r, c(t, [x, LAND - 2, z], { seg: 16, part: 0.5, squash: h / r }));
    k.ball(8, c('#fff2a8', [18, LAND + 34, 374], { seg: 20, scale: [1, 1, 0.12] })); for (let i = 0; i < 3; i++) k.torus(10.5 + i * 3, 0.5, c(i % 2 ? '#ffd45a' : '#ffb84a', [18, LAND + 34, 375], { rot: [90, 0, 0], seg: 26, sides: 4 }));
    for (const [x, y, z, s] of [[-44, 26, 370, 1.4], [-60, 34, 344, 1], [-22, 38, 388, 1.7], [32, 28, 352, 1.1]]) for (const [a, b, r] of [[-3, 0, 2.6], [0, 1, 3.6], [3.4, 0, 2.8]]) k.ball(r * s, c('#ffffff', [x + a * s, LAND + y + b, z], { seg: 10, squash: 0.62, scale: [1, 1, 0.4] }));
    for (const [x, z, h] of [...beside(SCENE.pts, 10.5, 5, 2), ...beside(SCENE.pts, -10.5, 5, 4)].map(({ at }, i): V3 => [at[0], at[2], 10 + ((i * 5) % 8)])) { k.cyl(0.5, 2, c('#8a5a4a', [x, LAND - 0.6, z], { sides: 6 })); k.lathe([[0.4, 1], [2, 3], [1.7, h * 0.5], [0.9, h * 0.8], [0.05, h]], c(h > 13 ? '#2f7a5a' : '#3f8f5a', [x, LAND - 0.6, z], { sides: 9 })); }
    for (const [x, z, r, i] of [...beside(SCENE.pts, 9.4, 9, 5), ...beside(SCENE.pts, -9.4, 9, 7)].map(({ at, yaw }, i) => [at[0], at[2], yaw + (at[0] > cx ? 1 : -1) * -100 + i * 20, i])) k.group({ at: [x, LAND - 0.4, z], rot: r }, () => { for (const [a, b, d] of [[0, 1.6, 0], [0.7, 1.5, 0.5], [-0.7, 1.5, 0.5], [0.6, 1.5, -0.8], [-0.6, 1.5, -0.8], [0, 2.1, -0.2]]) k.ball(0.95, c('#fffaf0', [a, b, d], { seg: 8 })); k.ball(0.75, c('#5a4a5a', [0, 2, 1.5], { seg: 9 })); for (const q of [-1, 1]) { k.cone(0.26, 0.6, c('#5a4a5a', [q * 0.4, 2.5, 1.5], { sides: 4 })); k.ball(0.15, c('#ffe27a', [q * 0.28, 2.15, 2.18], { seg: 5 })); for (const d of [-0.7, 0.8]) k.cyl(0.16, 1, c('#5a4a5a', [q * 0.5, 0, d], { sides: 5 })); } if (i === 1) k.torus(0.6, 0.12, c('#e0506a', [0, 1.6, 1.3], { rot: [60, 0, 0], seg: 10, sides: 4 })); });
    k.group({ at: [-48, LAND - 0.6, 336], rot: 80 }, () => { k.box(8, 5, 6, c('#fff0d8')); k.prism(6.8, 4, 9, c('#d8604a', [0, 5, 0], { rot: 90 })); k.box(1.6, 3, 0.2, c('#4a7ab8', [0, 0, 3.05])); for (const x of [-2.6, 2.6]) k.box(1.4, 1.4, 0.2, c('#ffd45a', [x, 2, 3.05])); k.box(1.2, 4, 1.2, c('#b86a4a', [2.4, 6.4, 0], { rot: [0, 0, 8] })); for (let i = 0; i < 4; i++) k.ball(0.8 + i * 0.35, c('#ffffff', [2.4 + i * 1.1, 11 + i * 2, 0], { seg: 7 })); });
    for (const s of [-1, 1]) for (const d of [6.9, 7.8]) beside(SCENE.pts, s * d, 1).forEach(({ at: [x, , z] }, i) => { k.ball(0.42, c(['#ff6a5a', '#ffd45a', '#ff9ac0', '#ffffff'][(i + (s > 0 ? 2 : 0)) % 4], [x, LAND + 0.7, z + d - 7], { seg: 7 })); k.cyl(0.08, 1.1, c('#3f8f4a', [x, LAND - 0.5, z + d - 7], { sides: 4 })); });
  });
  if (back) for (const s of [-1, 1]) k.group({ at: [-14 + s * 18.2, LAND - 0.6, 302.7], rot: s * 66 }, () => { k.box(1.8, 6.5, 26, { ...c('#3f8f5a', undefined, { round: 0.5 }), surf: 'slick' }); k.deco(() => { for (let i = 0; i < 9; i++) k.ball(0.45, c(['#ff6a5a', '#ffd45a', '#ff9ac0'][i % 3], [-s * 0.95, 1.6 + ((i * 7) % 5) * 0.8, i * 2.8 - 11], { seg: 7 })); }); }); // home by the other end: long ones, because the sky is eight steps behind the frame, and who ran past it ran to and fro along the sky
  const end = SCENE.pts[SCENE.pts.length - 1].p; for (const s of [-1, 1]) k.group({ at: [end[0] + s * 9.2, LAND - 0.6, end[2] - 7], rot: s * -28 }, () => { k.box(1.8, 5, 15, { ...c('#3f8f5a', undefined, { round: 0.5 }), surf: 'slick' }); k.deco(() => { for (let i = 0; i < 6; i++) k.ball(0.45, c(['#ff6a5a', '#ffd45a', '#ff9ac0'][i % 3], [-s * 0.95, 1.6 + ((i * 7) % 5) * 0.6, i * 2.4 - 6], { seg: 7 })); }); }); // two hedges lead to the way out
  frame(k, [end[0], LAND, end[2]], 9.4, 9.4, { rot: 180, t: 1.1 }); k.sign({ at: [end[0] - 10, LAND + 0.8, end[2] - 3], rot: 200, size: [6, 2.4], text: 'N. ’31', fg: '#a02a3a', font: 'brush' }); k.sign({ at: [end[0], LAND + 13.8, end[2] - 0.5], rot: 180, size: [9, 2], text: 'DINNER IS SERVED', fg: '#3a2410', bg: '#f0c04a', font: 'serif', shape: 'arrow' });
}
