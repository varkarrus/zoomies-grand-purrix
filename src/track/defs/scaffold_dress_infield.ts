// Scaffold Scramble, dressing: inside the last bend. Where the boxes are parked, and a lawn that will not last.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { C } from './scaffold_dress_yard.ts';
import { Sticks } from './scaffold_parts.ts';

const GROUND = -0.06, TURF = '#6c9a55', SOIL = '#74483c';

/** Nobody here drives. Everybody parks. */
export function boxPark(k: TrackKit): void {
  k.deco(() => {
    const line = (x0: number, z0: number, x1: number, z1: number): void => { k.box(Math.abs(x1 - x0) + 0.3, 0.05, Math.abs(z1 - z0) + 0.3, { mat: 'print', tint: C.cream, at: [(x0 + x1) / 2, GROUND + 0.02, (z0 + z1) / 2] }); };
    const bay = (i: number): number => -76.1 + i * 4.6; for (let i = 0; i <= 4; i++) line(195.6, bay(i) - 2.3, 202, bay(i) - 2.3); line(202, bay(0) - 2.3, 202, bay(4) - 2.3);
    k.sign({ at: [191, GROUND + 0.08, -69.2], rot: [-90, 270, 0], size: [15, 4.4], text: 'BOX PARK', fg: C.cream, font: 'display' }); // meant for those who fall past it
    // the family model
    H.cardboardBox(k, [198.7, GROUND, bay(0)], { w: 5.4, h: 2, d: 5, pose: 'open', scale: 0.66, rot: 94, seed: 1 }); k.spectator([198.6, 0.3, bay(0) - 0.7], 262, { pose: 'sit', coat: 5 }); k.spectator([198.8, 0.1, bay(0) + 0.8], 285, { pose: 'wave', coat: 2 });
    // compact, sporty, one size too small
    H.cardboardBox(k, [198.4, GROUND, bay(1)], { w: 2.4, h: 1.7, d: 2.4, pose: 'closed', scale: 0.62, rot: 80, seed: 2 }); k.spectator([198.4, 1.02, bay(1)], 268, { pose: 'loaf', coat: 7 });
    // this bay is for boxes, not for cats
    k.sign({ at: [198.6, GROUND + 0.08, bay(2)], rot: [-90, 270, 0], size: [4, 1.5], text: 'BOXES', fg: C.cream, font: 'display' }); k.spectator([199.4, GROUND + 0.05, bay(2) + 0.3], 240, { pose: 'sleep', coat: 0 });
    // stayed nineteen hours
    H.cardboardBox(k, [198.7, GROUND, bay(3)], { w: 5, h: 2.6, d: 4.4, pose: 'closed', scale: 0.62, rot: 86, seed: 0 }); k.cyl(1.35, 0.4, { mat: 'paint', tint: C.yellow, at: [196.7, 0.75, bay(3) + 0.6], rot: [0, 0, 90], sides: 3 }); k.sign({ at: [196.22, 0.8, bay(3) + 0.6], rot: 270, size: [1.5, 0.6], text: 'CLAMPED', fg: C.ink, font: 'display' }); k.box(0.7, 0.04, 0.5, { mat: 'paint', tint: C.cream, at: [198.2, 1.66, bay(3) - 0.5], rot: 20 });
    for (const i of [0, 2]) S.parkingMeter(k, [194.6, GROUND, bay(i) + 2.3], { scale: 0.36, rot: 270 });
    k.group({ at: [187.4, GROUND, -60.6], rot: -70 }, () => {
      for (const q of [-1, 1]) k.box(0.4, 3.7, 0.36, { mat: 'tube', at: [q * 3.6, 0, 0] }); k.box(10, 4, 0.3, { mat: 'paint', tint: C.blue, at: [0, 3.6, 0], round: 0.1 }); k.box(9.5, 3.5, 0.34, { mat: 'paint', tint: '#2f62a8', at: [0, 3.85, 0] });
      for (const r of [0, 180]) k.group({ at: [0, 5.6, r ? -0.24 : 0.24], rot: r }, () => { k.sign({ at: [-3.2, 0, 0], size: [3, 3.2], text: 'P', fg: C.cream, font: 'display' }); k.sign({ at: [1.5, 0.75, 0], size: [5.8, 1.5], text: 'BOXES ONLY', fg: C.cream, font: 'display' }); k.sign({ at: [1.5, -0.85, 0], size: [5.4, 1.2], text: 'max. stay 18 h', fg: C.yellow, font: 'hand' }); });
    });
  });
}

/** Delivered on Monday. There was more of it on Monday. */
export function lawn(k: TrackKit): void {
  const W = 4, L = 7.6, P: [number, number][] = [], BITE = [[-0.9, 0], [-0.85, 0.45], [-0.6, 0.62], [-0.4, 0.55], [-0.3, 0.88], [0, 1], [0.3, 0.88], [0.4, 0.55], [0.6, 0.62], [0.85, 0.45], [0.9, 0]];
  const edge = (x0: number, y0: number, x1: number, y1: number, bites: number[]): void => { const n = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / n, v = (y1 - y0) / n; P.push([x0, y0]); for (const t of bites) for (const [a, d] of BITE) P.push([x0 + u * (t + a) - v * d, y0 + v * (t + a) + u * d]); };
  edge(-W, -L, W, -L, [2, 5.4]); edge(W, -L, W, L, [3, 8.6, 10.6]); edge(W, L, -W, L, [3.4]); edge(-W, L, -W, -L, [2.2, 6, 7.9, 12.4]);
  const turf = '#8bb46a', tuft = 'scaffold-tuft'; k.prop(tuft, () => k.deco(() => { for (const [x, z, h, a] of [[0, 0, 0.75, 6], [0.16, 0.08, 0.5, -16], [-0.15, 0.05, 0.55, 18], [0.02, -0.15, 0.42, 2]] as const) k.cone(0.09, h, { mat: 'paint', tint: turf, at: [x, 0, z], rot: [a * 0.6, 0, a], sides: 3 }); }), { shadow: false });
  k.group({ at: [220.4, GROUND, -50], rot: 4 }, () => k.deco(() => {
    k.extrude(P, 0.16, { mat: 'paint', tint: SOIL, rot: [-90, 0, 0] }); k.extrude(P, 0.12, { mat: 'paint', tint: TURF, at: [0, 0.16, 0], rot: [-90, 0, 0] }); for (let i = -2; i <= 2; i += 2) k.box(1.1, 0.02, L * 2 - 2.6, { mat: 'paint', tint: '#7dab62', at: [i * 1.1, 0.28, 0] });
    for (let i = 0; i < 26; i++) k.place(tuft, { at: [k.rng.range(-2.8, 2.8), 0.28, k.rng.range(-6.4, 6.4)], rot: k.rng.range(0, 360), scale: k.rng.range(0.7, 1.25) });
    // the rest of the order, still rolled up
    for (const [x, z, r] of [[-1.6, 9.4, 8], [1.2, 9.8, -6]] as const) k.group({ at: [x, 0.95, z], rot: r }, () => { k.cyl(0.95, 2.4, { mat: 'paint', tint: TURF, at: [-1.2, 0, 0], rot: [0, 0, -90], sides: 16 }); for (const q of [-1.22, 1.22]) k.tube(Array.from({ length: 15 }, (_, i): V3 => { const a = i * 0.95, s = 0.12 + i * 0.053; return [q, Math.cos(a) * s, Math.sin(a) * s]; }), 0.055, { mat: 'paint', tint: SOIL, sides: 4 }); });
    // stakes and string: that will stop them
    const T = new Sticks(), R = new Sticks(), at: [number, number][] = [[-5, -8.6], [5, -8.6], [5, 0], [5, 7.8], [-5, 7.8], [-5, 0]]; at.forEach(([x, z], i) => { T.add([x, 0, z], [x, 1.5, z], 0.13); if (i !== 5) { const [u, v] = at[(i + 1) % 6]; R.add([x, 1.25, z], [u, 1.25, v], 0.05); } }); T.done(k, 'plankEnd'); R.done(k, 'rope');
    k.group({ at: [1.6, 0, -9.4], rot: 26 }, () => { k.box(0.4, 4.6, 0.36, { mat: 'plankEnd', at: [0, 0, -0.3] }); k.box(7.2, 3, 0.3, { mat: 'paint', tint: C.cream, at: [0, 2.2, 0], round: 0.1 }); k.sign({ at: [0, 3.7, 0.2], size: [6.6, 2.6], text: 'DO NOT EAT\nTHE GRASS', fg: '#3f6b3c', font: 'display' }); k.sign({ at: [0, 3.7, -0.52], rot: 180, size: [6, 1.6], text: 'we know', fg: C.red, font: 'hand' }); });
    N.gnome(k, [3.3, 0.28, -6], { scale: 0.25, rot: 30, seed: 2, solid: false });
  }));
  k.spectator([218.6, 0.22, -46.4], 300, { pose: 'loaf', coat: 6 }); k.spectator([221.9, 0.22, -51.6], 60, { pose: 'sit', coat: 1 });
}
