// Bad Manors, part 5: the ballroom, where one dances with whoever is left, and the dining room, where the table is laid for thirteen.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { GUESTS, couple, ghost, guest, portrait } from './manors_folk.ts';
import { DOOR, easel, lustre, runner, strip } from './manors_hall.ts';
import { AMBER, BRASS, CREAM, CRIMSON, GOLD, INK, ON_CARPET, WALNUT, WINE, gloss, lamp, matte } from './manors_look.ts';
import { BALCONY, BALL, BAND, BPM, CHIM, DANCE, LAMPS, LAND, OVER, OVERYAW, RL, ROOM, TABLE } from './manors_plan.ts';
import { candelabra, candles, chair, column, drapes, flame, frame, gothic, web } from './manors_things.ts';
import { beat } from '../feats.ts';

export const TOP = 58; // under the ceiling of the ballroom
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);

export function ballroom(k: TrackKit, back = false): void {
  const [x0, x1, z0, z1] = ROOM.ball, h = TOP - BALL;
  k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'dance', at: [(x0 + x1) / 2, BALL - 2, (z0 + z1) / 2] });
  k.wall([x0, z1 + 1], [x0, z0 - 1], { mat: 'damask', y: BALL, h, t: 2, ...(back ? { openings: [{ at: z1 + 1 - DOOR.z, w: DOOR.w, h: DOOR.h }] } : {}) }); k.wall([x1, z0 - 1], [x1, z1 + 1], { mat: 'damask', y: BALL, h, t: 2 }); k.wall([x1, z1 + 1], [x0, z1 + 1], { mat: 'damask', y: BALL, h, t: 2 });
  // the doors to the dining room: one for the feet, one for whoever comes by lamp
  k.wall([x0, z0 - 1], [x1, z0 - 1], { mat: 'damask', y: BALL, h, t: 2, openings: [{ at: 107 - x0, w: 15, h: 6.8 }, { at: 107 - x0, w: 13, y: 8, h: 9 }] });
  k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'panel', at: [(x0 + x1) / 2, TOP, (z0 + z1) / 2] });
  k.box(17, 1.2, 14, { mat: 'panel', top: 'flags', at: [BALCONY[0] + 6, LAND - 1.2, BALCONY[2]] }); // where one steps out of the picture
  runner(k, [42.8, 48, 55.6].map((x) => ({ p: [x, LAND, BALCONY[2]] as V3 }))[back ? 'reverse' : 'slice'](), 10, 0.05);
  k.box(16, 1.1, 13.8, { mat: 'panel', top: 'flags', at: [107, BALL + 6.94, z0 + 3.1] }); // the balcony over the door
  frame(k, [BALCONY[0] - 1, LAND, BALCONY[2]], 9.4, 9.4, { rot: 90, t: 1.2 });
  k.deco(() => {
    for (const [i, z] of [158, 176, 194, 212].entries()) { gothic(k, [x1 - 1.1, BALL + 6, z], { rot: -90, w: 9, h: 25, pane: '#5f70e0', cat: i === 2 }); drapes(k, [x1 - 1.4, BALL + 1, z], 15, 34, { rot: -90 }); }
    for (const [i, x] of [58, 78, 98, 116].entries()) { if (i !== 3) gothic(k, [x, BALL + 6, z1 - 1.1], { rot: 180, w: 9, h: 25, pane: i === 1 ? '#ffb0a0' : '#5f70e0' }); else portrait(k, 3, [x, BALL + 10, z1 - 1.2], 10, { rot: 180 }); drapes(k, [x, BALL + 1, z1 - 1.4], 15, 34, { rot: 180 }); }
    for (const [i, x] of [50, 66, 82].entries()) portrait(k, i + 5, [x, BALL + 12, z0 + 1.2], 10); for (const [i, z] of [158, 178].entries()) portrait(k, i + 1, [x0 + 1.2, BALL + 11, z], 11, { rot: 90 });
    for (const [x, z] of [[x0 + 1.4, z0 + 1.4], [x1 - 1.4, z0 + 1.4], [x0 + 1.4, z1 - 1.4], [x1 - 1.4, z1 - 1.4]]) column(k, [x, BALL, z], h, { r: 1.6, tint: '#d88a9a', cats: true });
    for (const s of [-1, 1]) column(k, [BALCONY[0] + 11, BALL, BALCONY[2] + s * 5.6], LAND - 1.2 - BALL, { r: 0.8, tint: '#e8c25a' }); for (const s of [-1, 1]) column(k, [107 + s * 8.4, BALL, z0 + 9], 6.9, { r: 0.8, tint: '#e8c25a' }); // what the balconies stand on
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) k.lathe([[0.3, 0], [0.18, 0.4], [0.36, 1.1], [0.2, 1.8]], gloss(GOLD, [BALCONY[0] + 1 + i * 2, LAND, BALCONY[2] + s * 6.7], { sides: 6 })); k.box(14, 0.4, 0.7, gloss(GOLD, [BALCONY[0] + 7, LAND + 1.8, BALCONY[2] + s * 6.7])); }
    k.sign({ at: [107, BALL + 18.6, z0 + 1.1], size: [13, 2.4], text: 'DINNER', fg: '#3a2410', bg: '#f0c04a', font: 'serif', shape: 'shield' });
  });
  for (const [x, z] of [[118, 160], [118, 196], [62, 222], [96, 222], [48, 152]]) candelabra(k, [x, BALL, z], { rot: x * 3, scale: 1.15 }); for (const [x, z] of [[116, 178], [100, 212], [56, 160]]) k.light([x, BALL + 10, z], '#ffb06a', { intensity: 1.2, radius: 24, flicker: 'candle' });
  if (!back) runner(k, [{ p: [57, BALL, BALCONY[2]] }, { p: [66, BALL, BALCONY[2]] }, ...DANCE.pts], 10); bandstand(k); dancers(k, !back); wallflowers(k);
}

/** The harpsichord plays what it feels like. The lid is up, the keys go down, and nobody is to blame. */
export function bandstand(k: TrackKit): void {
  const [x, y, z] = BAND; k.cyl(10, 2.4, { mat: 'panel', top: 'oak', at: BAND, sides: 40 }); k.cyl(3.4, 3.8, { mat: 'paint', only: 'collision', at: [x, y + 2.4, z], sides: 10, surf: 'slick' }); // lower than the first chandelier, whose rim hangs over it: that is where one leaps
  k.deco(() => k.group({ at: [x, y + 2.4, z], rot: 20 }, () => {
    k.torus(10, 0.3, gloss(GOLD, [0, 0, 0], { seg: 40, sides: 5 })); for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; candles(k, [Math.sin(a) * 9, 0, Math.cos(a) * 9], { scale: 0.7 }); }
    const P: [number, number][] = [[-3, -4], [-3, 3], [3, 3], [3, 0.6], [1.6, -1.6], [0.2, -4]]; k.extrude(P, 1.3, matte(WINE, [0, 3.2, 0], { rot: [90, 0, 0] })); for (const [a, b] of [[-2.4, 2.2], [2.4, 2.2], [-1.6, -3.2]]) k.lathe([[0.2, 0], [0.42, 1.2], [0.2, 2.6]], gloss(GOLD, [a, 0, b], { sides: 7 }));
    k.group({ at: [-3, 3.9, 0], rot: [0, 0, 52] }, () => k.extrude(P.map(([a, b]): [number, number] => [a + 3, b]), 0.2, gloss('#5a1f3a', undefined, { rot: [90, 0, 0] }))); k.box(5.4, 0.3, 1.5, matte(CREAM, [0, 3.2, 3.5])); k.box(3, 1.8, 0.1, matte(CREAM, [0, 4, 2.3], { rot: [-14, 0, 0] })); candelabra(k, [1.6, 3.9, 0.6], { scale: 0.42 }); k.cyl(1.2, 0.5, matte(CRIMSON, [0, 1.6, 6.4], { sides: 14 })); k.lathe([[0.9, 0], [0.3, 0.5], [0.3, 1.6]], gloss(GOLD, [0, 0, 6.4], { sides: 8 }));
    for (let i = 0; i < 9; i++) k.box(0.26, 0.2, 0.9, matte(INK, [-2.3 + i * 0.58, 3.46, 3.2])); k.box(0.1, 3.4, 5, gloss(GOLD, [3.06, 1.9, 1.7], { scale: [1, 0.06, 0.5] }));
  }));
  k.mover('keys', { motion: (t, p, q) => { p.set(0, 0.05 * Math.sin(t * 22) - 0.1, 0); q.identity(); }, solid: false, castShadow: false, build: () => { k.group({ at: [x, y + 2.4, z], rot: 20 }, () => k.deco(() => { for (let i = 0; i < 10; i += 1) if (i % 3 !== 1) k.box(0.46, 0.34, 1.1, matte('#ffffff', [-2.4 + i * 0.54, 3.5, 3.72])); })); } });
  k.mover('maestro', { motion: (t, p, q) => { p.set(x, y + 3.6 + 0.25 * Math.sin(t * 2.1), z); q.setFromAxisAngle(UP, 20 * RAD + 0.12 * Math.sin(t * 1.05)); }, solid: false, castShadow: false, build: () => ghost(k, [0, 0, 6.5], { rot: 180, scale: 1.35, hat: 'top', arms: 'out', mood: 'smile' }) });
}

/** Three quarters of the floor belong to couples who go round and round; one of them has strayed out to where the race is, and whoever runs into it is made to waltz. */
export function dancers(k: TrackKit, stray = true): void {
  const spin = (t: number): number => { const b = beat(t, BPM); return ((b.n + b.k) * Math.PI) / 3; };
  for (let i = 0; i < 5; i++) k.mover(`waltz${i}`, { motion: (t, p, q) => { const a = -t * 0.21 + (i * 2 * Math.PI) / 5; p.set(BAND[0] + Math.sin(a) * 14.6, BALL + 0.3 * Math.abs(Math.sin(spin(t) * 1.5)), BAND[2] + Math.cos(a) * 14.6); q.setFromAxisAngle(UP, spin(t) * 0.5 + i); }, solid: false, castShadow: false, build: () => { couple(k, i); } });
  if (stray) k.mover('waltzStray', { motion: (t, p, q) => { const a = 0.55 * Math.sin(t * 0.37) - 0.2, r = 27 + 3 * Math.sin(t * 0.61); p.set(BAND[0] + 0.6 + Math.cos(a) * r, BALL + 0.3 * Math.abs(Math.sin(spin(t) * 1.5)), BAND[2] + 3 + Math.sin(a) * r); q.setFromAxisAngle(UP, spin(t)); }, solid: false, castShadow: false, hazard: { kind: 'spin', radius: 1.9, offset: [0, 1.6, 0] }, build: () => { couple(k, 1); k.deco(() => k.torus(2.6, 0.09, lamp('#ffb0d8', [0, 0.25, 0], { seg: 24, sides: 4 }))); } });
}
/** The wallflowers. They come as flowers. */
function wallflowers(k: TrackKit): void {
  for (const [x, z, r] of [[120, 168, 270], [120, 186, 270], [106, 224, 180], [70, 224, 180], [58, 148, 0], [74, 148, 0], [88, 148, 0]]) chair(k, [x, BALL, z], { rot: r });
  k.mover('wallflowers', { motion: (t, p, q) => { p.set(0, 0.16 * Math.sin(t * 3.7), 0); q.identity(); }, solid: false, castShadow: false, build: () => { for (const [i, [x, z, r]] of [[120, 168, 270], [106, 224, 180], [70, 224, 180], [58, 148, 0], [88, 148, 0]].entries()) { ghost(k, [x, BALL + 2.9, z], { rot: r, scale: 0.95, arms: 'hug', mood: i % 2 ? 'o' : 'asleep' }); k.deco(() => k.group({ at: [x, BALL + 6, z], rot: r }, () => { for (let j = 0; j < 7; j++) k.ball(0.42, matte(['#ff9ac0', '#ffd45a', '#c8a0ff'][i % 3], [Math.cos(j * 51.4 * RAD) * 1.05, Math.sin(j * 51.4 * RAD) * 1.05, -0.1], { seg: 7, scale: [1.3, 1.3, 0.5] })); })); } } });
}

/** Two wheels of candles on long chains. They never hang quite still, because somebody has always just left. */
export function chandeliers(k: TrackKit): void {
  LAMPS.forEach(([x, y, z], i) => { k.mover(`lustre${i}`, { motion: (t, p, q) => { const a = 0.045 * Math.sin(t * 1.05 + i * 2); p.set(x + Math.sin(a) * 34, y, z + Math.sin(a) * (i ? -14 : 14)); q.identity(); }, build: () => {
    k.cyl(RL, 1.1, { mat: 'gloss', tint: '#c9923a', top: 'oak', at: [0, -1.1, 0], sides: 36 }); k.deco(() => {
      k.torus(RL + 0.2, 0.42, gloss(GOLD, [0, -0.3, 0], { seg: 36, sides: 6 })); k.lathe([[0.1, -4.4], [1.4, -3.2], [0.8, -2.2], [3, -1.1]], gloss(BRASS, undefined, { sides: 12 })); k.ball(0.8, lamp('#ff8fb0', [0, -4.8, 0], { seg: 8 }));
      for (let j = 0; j < 10; j++) { const a = (j * 36 + 18) * RAD, c = Math.cos(a), s = Math.sin(a); k.tube([[c * (RL + 0.1), -0.6, s * (RL + 0.1)], [c * (RL + 1.5), -1.4, s * (RL + 1.5)], [c * (RL + 2.1), -0.2, s * (RL + 2.1)]], 0.2, gloss(BRASS, undefined, { sides: 5, step: 0.8 })); k.cyl(0.5, 0.2, gloss(BRASS, [c * (RL + 2.1), -0.2, s * (RL + 2.1)], { sides: 8 })); k.cyl(0.26, 1.1, matte(CREAM, [c * (RL + 2.1), 0, s * (RL + 2.1)], { sides: 6 })); flame(k, [c * (RL + 2.1), 1.1, s * (RL + 2.1)], 1.3); k.ball(0.32, gloss('#ffd9ec', [c * (RL - 0.4), -1.9, s * (RL - 0.4)], { seg: 6, squash: 1.6 })); }
      for (let j = 0; j < 4; j++) { const a = j * 90 * RAD; k.tube([[Math.cos(a) * 7.6, 0, Math.sin(a) * 7.6], [Math.cos(a) * 0.4, 14, Math.sin(a) * 0.4]], 0.14, gloss(BRASS, undefined, { sides: 4, step: 20 })); } k.cyl(0.24, TOP - y - 14, gloss(BRASS, [0, 14, 0], { sides: 5 })); k.ball(1, gloss(BRASS, [0, 14, 0], { seg: 9 }));
    }); } }); k.light([x, y + 6, z], '#ffc070', { intensity: 1.4, radius: 30, flicker: 'candle' }); });
}

export function dining(k: TrackKit, back = false): void {
  const [x0, x1, z0, z1] = ROOM.dining, h = 44;
  k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'planks', tint: WALNUT, at: [(x0 + x1) / 2, BALL - 2, (z0 + z1) / 2] });
  k.wall([x1, z0 - 1], [x1, z1 + 1], { mat: 'paper', y: BALL, h, t: 2 }); k.wall([x0, z1 + 1], [x0, z0 - 1], { mat: 'paper', y: BALL, h, t: 2 });
  k.wall([x1, z1 + 1], [x0, z1 + 1], { mat: 'paper', y: BALL, h, t: 2, openings: [{ at: x1 - 107, w: 15, h: 6.8 }, { at: x1 - 107, w: 13, y: 8, h: 9 }] }); k.wall([97, z0 - 1], [x1, z0 - 1], { mat: 'paper', y: BALL, h, t: 2, openings: [{ at: 10, w: 15.1, h: 11 }, { at: CHIM.x - 97, w: 8.1, h: 7.6 }] }); if (back) k.box(8.1, 7.6, 0.8, { mat: 'stone', tint: '#4a3a4a', at: [CHIM.x, BALL, z0 - 1.5], surf: 'slick' }); /* no fire, no way up: it is morning */ k.box(17, h, 2, { mat: 'paper', at: [89.5, BALL, z0 + 1.05] }); // the corner steps back, or it would stick through the round wall of the tower
  k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'planks', tint: '#4a3048', at: [(x0 + x1) / 2, BALL + h, (z0 + z1) / 2] });
  for (const x of [x0 + 0.9, x1 - 0.9]) k.box(0.8, 8, z1 - z0, { mat: 'panel', at: [x, BALL, (z0 + z1) / 2] });
  k.deco(() => {
    for (const [i, z] of [44, 70, 96, 122].entries()) { portrait(k, i + 2, [x0 + 1.3, BALL + 12, z], 10, { rot: 90 }); if (i !== 3) { gothic(k, [x1 - 1.1, BALL + 11, z + 6], { rot: -90, w: 8, h: 21, pane: '#5f70e0', cat: i === 0 }); drapes(k, [x1 - 1.4, BALL + 8, z + 6], 14, 28, { rot: -90 }); } }
    for (const z of [62, 84, 106]) lustre(k, [107, BALL + 31, z], 5.4, 14, 8); web(k, [x0 + 1.2, BALL + h - 0.4, z0 + 2.4], 9, { rot: 45 }); web(k, [x1 - 1.2, BALL + h - 0.4, z0 + 1.2], 9, { rot: -45 });
    k.sign({ at: [107, BALL + 14.4, z0 + 1.15], size: [17, 2.6], text: 'BELL TOWER · MIND THE BELL', fg: '#3a2410', bg: '#f0c04a', font: 'serif', shape: 'shield' });
  });
  frame(k, [OVER[0], OVER[1] - 0.1, OVER[2]], 9.4, 9.4, { rot: OVERYAW, t: 1.1 }); fireplace(k); for (const z of [64, 84, 104]) k.light([107, BALL + 17, z], '#ffb86a', { intensity: 1.9, radius: 30, flicker: 'candle' });
  if (back) { runner(k, [ROOM.dining[2] + 0.4, 31, 36, 40.4].map((z) => ({ p: [107, BALL, z] as V3 })), 10, 0.04); runner(k, [136.2, 137.2, 141, 146, 154, 160].map((z) => ({ p: [107, BALL, z] as V3 })), 10, 0.05); return; }
  easel(k, [97.6, BALL, 136], 'TONIGHT\nSOUP', 10, 4);
  runner(k, [154, 146, 141, 137.2, 136.2].map((z) => ({ p: [107, BALL, z] as V3 })), 10, 0.05); runner(k, [136.2, 130, 125, 121.2].map((z) => ({ p: [107, BALL + ((136.3 - z) / 15.4) * (TABLE - BALL), z] as V3 })), 8.6, 0.06); // red from the ballroom door to the first plate
  runner(k, [LAID.z0 - 3, 42, 34, ROOM.dining[2] + 0.4].map((z) => ({ p: [107, BALL, z] as V3 })), 10, 0.04); // on to the tower
}
/** The fire has gone out for once, and there is a draught: up. */
function fireplace(k: TrackKit): void {
  const z = ROOM.dining[2] + 1; k.deco(() => k.group({ at: [CHIM.x, BALL, z] }, () => {
    for (const s of [-1, 1]) { k.box(1.8, 8.4, 2.4, matte('#c9b8e0', [s * 5, 0, 0.8], { round: 0.15 })); k.ball(1.3, matte('#c9b8e0', [s * 5, 6.4, 2.2], { seg: 10 })); for (const q of [-1, 1]) { k.cone(0.45, 1, matte('#c9b8e0', [s * 5 + q * 0.7, 7.3, 2.2], { sides: 4 })); k.ball(0.2, lamp(AMBER, [s * 5 + q * 0.45, 6.6, 3.36], { seg: 6 })); } }
    k.box(14, 1.4, 3.4, matte('#c9b8e0', [0, 8.2, 1.2], { round: 0.2 })); k.box(10, 5, 1, { mat: 'stone', tint: '#8a7a98', at: [0, 9.6, 0.4] }); k.sign({ at: [0, 12, 1], size: [8, 2.6], text: '↑  ROOF', fg: AMBER, font: 'serif', glow: 0.4 }); for (const x of [-5.4, -4, 4.4, 5.6]) candles(k, [x, 9.6, 1.6], { scale: 0.7 });
    for (const [x, r] of [[-2.4, 14], [2.2, -20]]) k.cyl(0.45, 4, matte('#5a3a3a', [x, 0.45, -1], { rot: [90, r, 0], sides: 7 }));
  }));
}

/** The table: sixty-five units of it, on turned legs. Up by the cheese board, off at the far end. */
export const LAID: { z0: number; z1: number; w: number } = { z0: 56, z1: 121, w: 16 };
export function table(k: TrackKit, back = false): void {
  const { z0, z1, w } = LAID, L = z1 - z0, m = (z0 + z1) / 2; k.box(w, 0.9, L, { mat: 'planks', tint: '#a8685a', at: [107, TABLE - 0.9, m] }); k.add(strip(11, L), { mat: 'carpet', at: [107, TABLE + 0.04, back ? z0 : z1], rot: back ? 0 : 180, surf: ON_CARPET, solid: false });
  k.box(11, 0.06, L, { mat: 'paint', only: 'collision', at: [107, TABLE, m], surf: { type: 'road', foot: 'carpet' } });
  for (const [z, x] of [[z0 + 3, 6.6], [m, 6.6], [z1 - 3, 2.6]]) for (const s of [-1, 1]) k.lathe([[1.1, 0], [0.8, 0.6], [0.6, 2], [1, 3], [0.7, 4], [1, 4.7]], { mat: 'planks', tint: '#7a4a44', at: [107 + s * x, BALL, z], sides: 10 }); // the last two behind the ramp: beside it one runs in to the children
  const ramp: V3 = [107, BALL, z1 + 7.6]; k.wedge(9, TABLE - BALL, 15.4, { mat: 'oak', at: ramp, rot: 180, surf: { type: 'ramp', foot: 'wood' } });
  k.deco(() => {
    for (const s of [-1, 1]) k.cloth([107 + s * 8.1, TABLE + 0.03, z1], [107 + s * 8.1, TABLE + 0.03, z0], [107 + s * 8.6, TABLE - 2.6, z0], [107 + s * 8.6, TABLE - 2.6, z1], { mat: 'thin', tint: CREAM, wave: 0.3, folds: 16, seg: 40 });
    // the ramp is the cheese board, so there is cheese, and somebody has been at it
    k.group({ at: [107, BALL, z1 + 7.6] }, () => { for (const s of [-1, 1]) { k.box(1.2, 0.5, 16, matte('#8a5a48', [s * 4.8, 2.9, 0], { rot: [-19.6, 180, 0] })); } k.extrude([[0, 0], [4, 0], [4, 2.6]], 3, matte('#ffc94a', [7.2, 0, -2], { rot: 60 })); for (const [a, b] of [[7.2, 1.2], [8, 0.8], [8.6, 1.7]]) k.ball(0.4, matte('#e09a2a', [a, b, -0.9 + (a - 7.2)], { seg: 7 })); });
  });
  if (!back) guests(k); children(k);
}
/** Whoever does not want to go over the table finds the children's table under it: fairy lights, candles, and everybody's feet. */
function children(k: TrackKit): void {
  const { z0, z1 } = LAID, tint = ['#ffd45a', '#ff8fb0', '#8fe0ff', '#b8ffb0'];
  k.deco(() => {
    for (const s of [-1, 1]) { const P = Array.from({ length: 17 }, (_, i): V3 => [107 + s * 6.9, TABLE - 1.25 - (i % 2 ? 0.45 : 0), z0 + 1 + (i * (z1 - z0 - 2)) / 16]); k.tube(P, 0.06, matte(WALNUT, undefined, { sides: 4, step: 2 })); P.forEach(([x, y, z], i) => k.ball(0.3, lamp(tint[(i + (s > 0 ? 2 : 0)) % 4], [x, y - 0.3, z], { seg: 7, squash: 1.3 }))); }
    SEATS.forEach(({ z, side }, i) => { if (i !== 7 && i < 13) for (const q of [-0.55, 0.55]) k.ball(0.5, matte(['#8a4ad0', '#e0506a', '#3f8f7a', '#f0a83a'][i % 4], [107 + side * 9.1, BALL + 0.55 + (i % 3) * 0.12, z + q], { seg: 8, scale: [1.5, 0.75, 0.8] })); }); // slippers, mostly
    k.sign({ at: [100.9, TABLE - 1.5, z1 + 0.12], size: [3.3, 1.5], text: 'CHILDREN’S\nTABLE', fg: '#3a2410', bg: CREAM, font: 'hand' });
  });
  k.mover('children', { motion: (t, p, q) => { p.set(0, 0.22 * Math.abs(Math.sin(t * 2.6)), 0); q.identity(); }, solid: false, castShadow: false, build: () => { for (const [i, [s, z]] of [[1, 106], [-1, 99], [1, 80], [-1, 73], [1, 66]].entries()) ghost(k, [107 + s * 6.3, BALL + 0.2, z], { rot: s * -90, scale: 0.6, tint: ['#ffffff', '#ffd9ec', '#d8e8ff'][i % 3], hat: (['bow', 'top', 'night'] as const)[i % 3], arms: i % 2 ? 'up' : 'out', mood: 'smile' }); } });
  for (const [s, z] of [[1, 102.6], [-1, 95.4], [1, 76.4], [-1, 69.6]]) candles(k, [107 + s * 6.6, BALL, z], { scale: 0.8 }); k.light([107, BALL + 3, 90], '#ffb86a', { intensity: 1.3, radius: 26, flicker: 'candle' });
}
/** Twelve of the thirteen have come. The place cards are at your left; yours is the one with nobody behind it. */
export const SEATS: { z: number; side: 1 | -1 }[] = Array.from({ length: 14 }, (_, i) => ({ z: LAID.z1 - 7 - Math.floor(i / 2) * 8.6, side: (i % 2 ? -1 : 1) as 1 | -1 }));
export function guests(k: TrackKit): void {
  const you = 7; SEATS.forEach(({ z, side }, i) => chair(k, [107 + side * 11.6, BALL + 0.6, z], { rot: side * -90, scale: 1.12, tint: i === you ? '#ffd9a0' : '#ffffff' }));
  for (const n of [0, 1]) k.mover(`guests${n}`, { motion: (t, p, q) => { const b = beat(t, BPM); p.set(0, 0.3 * Math.max(0, Math.sin(((b.n + b.k) / 3 + n * 0.5) * 2 * Math.PI)), 0); q.identity(); }, solid: false, castShadow: false, build: () => { SEATS.forEach(({ z, side }, i) => { const g = GUESTS[(i > you ? i - 1 : i) % 12]; if (i !== you && i < 13 && i % 4 < 2 === !n) guest(k, g, [107 + side * 11.4, BALL + 3.4, z], { rot: side * -90, scale: 1.25 }); }); } });
  k.deco(() => { const s = SEATS[you]; k.group({ at: [107 + s.side * 11.6, BALL + 0.6, s.z], rot: s.side * -90 }, () => { k.sign({ at: [0, 5.3, -1], size: [2.6, 1.6], text: 'YOU', fg: '#ffe9b8', font: 'hand' }); k.ball(0.9, matte(GOLD, [0, 3.7, 0.2], { seg: 10, squash: 0.6 })); });
    SEATS.forEach(({ z, side }, i) => { if (i >= 13) return; const x = 107 + side * 7.1; k.cyl(1, 0.12, matte(CREAM, [x, TABLE + 0.02, z], { sides: 16 })); k.torus(0.92, 0.07, gloss(GOLD, [x, TABLE + 0.14, z], { seg: 18, sides: 4 })); if (i % 3 === 0) k.ball(0.62, matte('#ff8a5a', [x, TABLE + 0.3, z], { seg: 8, squash: 0.5, scale: [1, 1, 1.4] })); else if (i % 3 === 1) k.ball(0.8, lamp('#c8402a', [x, TABLE + 0.1, z], { seg: 10, squash: 0.2 })); }); });
}
