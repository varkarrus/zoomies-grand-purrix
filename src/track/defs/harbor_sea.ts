// FISHBONE HARBOR, the water: its white edge, the ships that wait in the mist, and a tug with somebody's toy.
import { Vector3 } from 'three';
import { lerp, mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { puss } from './harbor_cast.ts';
import { C, W, ease, flat, shiny } from './harbor_paint.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0);

export function sea(k: TrackKit): void {
  // foam: walk along the wall with the water on your right
  const lip = (pts: [number, number][]): void => { k.sweep(pts.map(([x, z]) => ({ p: [x, W + 0.12, z] as V3 })), [[0, 0], [2.3, 0]], { mat: 'foam', solid: false, step: 12 }); };
  for (const [a, b] of [[[-114, 13], [86, 13]], [[86, 13], [86, 28.5]], [[86, 28.5], [128, 28.5]], [[128, 28.5], [128, 10]], [[128, 10], [136, 10]], [[136, 10], [136, -13]], [[-49, 200], [-49, 167]], [[-49, 167], [-193, 167]], [[-193, 167], [-193, 193]], [[-49, 255], [-49, 236]], [[-244, 193], [-244, 150]], [[-244, 150], [-262, 150]], [[-262, 150], [-262, 58]], [[-262, 58], [-322, 58]], [[-170, 7.5], [-114, 7.5]], [[-114, -7.5], [-170, -7.5]], [[122, 235.5], [122, 157.5]], [[122, 157.5], [90, 157.5]], [[90, 157.5], [90, 195]], [[62, 235.5], [122, 235.5]], [[82, 202.5], [62, 202.5]], [[17, 205.9], [-25, 205.9]]] as [number, number][][]) lip([a, b]);
  const N = 40; lip(Array.from({ length: N + 1 }, (_, i): [number, number] => { const j = (i / N) * 44, a = (i / N) * Math.PI * 2, s = 1.125 * (1 + 0.05 * Math.sin((j % 44) * 1.7) + 0.035 * Math.sin((j % 44) * 3.1 + 1)); return [-206 + Math.sin(a) * 47 * s, -20 + Math.cos(a) * 44 * s]; })); // the lighthouse rock
  // out in the mist
  tall(k, [262, W, 304], 58, 1.45, '#bca2ac', '#d9bdb9'); tall(k, [-128, W, 424], 82, 1.3, '#c9adb0', '#e2c6be'); tall(k, [338, W, 64], 24, 1.35, '#cdaeaf', '#e4c8be'); steamer(k, [52, W, 470], 96, 1.7, '#cfb0b0', '#e6cabf');
  tug(k); leapers(k);
}

/** Three masts, all her sails out to dry. Flat paint: the mist has taken the rest. */
function tall(k: TrackKit, at: V3, yaw: number, s: number, hull: Hex, sail: Hex): void {
  k.group({ at, rot: yaw, scale: s }, () => k.deco(() => {
    k.extrude([[-34, 10], [-33, 4], [-27, -1], [24, -1], [31, 3], [38, 10], [27, 7.6], [2, 6], [-20, 7.8], [-21, 10.4]], 7, flat(hull, [0, 0, 0])); k.box(48, 0.7, 7.4, flat(sail, [0, 4.2, 0])); k.tube([[34, 8.6, 0], [53, 15.6, 0]], 0.42, flat(hull, [0, 0, 0], { sides: 5, straight: true })); for (let i = 0; i < 7; i++) k.box(1.1, 1.1, 7.2, { mat: 'lamp', tint: '#ffd9a8', at: [-18 + i * 6, 2, 0] });
    for (const [x, h, w] of [[20, 43, 17], [0, 50, 20], [-20, 38, 14]] as const) {
      k.cyl(0.5, h, flat(hull, [x, 5, 0], { r2: 0.22, sides: 5 })); k.ball(0.7, { mat: 'lamp', tint: '#ffcf8a', at: [x, 5.4 + h, 0], seg: 6 }); k.box(3, 0.6, 3, flat(hull, [x, 5 + h * 0.56, 0]));
      for (let j = 0; j < 4; j++) { const y = 5 + h * (0.24 + j * 0.2), W0 = w * (1 - j * 0.2), W1 = w * (0.86 - j * 0.2), d = h * 0.16; k.group({ at: [x + 0.7, y, 0], rot: 32 }, () => { k.box(W0 * 1.12, 0.36, 0.36, flat(hull, [0, 0, 0])); if (j < 3) k.extrude([[-W0 / 2, 0.3], [0, 1.2], [W0 / 2, 0.3], [W1 / 2, d], [-W1 / 2, d]], 0.24, flat(sail, [0, 0, 0.2 + j * 0.1])); }); }
      for (const q of LR) k.tube([[x - 5, 6.2, q * 3.3], [x, 5 + h * 0.6, 0]], 0.13, flat(hull, [0, 0, 0], { sides: 3, straight: true })); k.tube([[x, 5 + h * 0.96, 0], [x + 20, 7 + h * 0.18, 0]], 0.11, flat(hull, [0, 0, 0], { sides: 3, straight: true }));
    }
    k.extrude([[-34, 0], [-41, 1.6], [-41, -1.6]], 0.2, flat(sail, [0, 16, 0])); k.cyl(0.24, 9, flat(hull, [-33.6, 9, 0], { sides: 4 }));
  }));
}

/** Two funnels, and on each of them two ears. */
function steamer(k: TrackKit, at: V3, yaw: number, s: number, hull: Hex, light: Hex): void {
  k.group({ at, rot: yaw, scale: s }, () => k.deco(() => {
    k.extrude([[-44, 8], [-41, -1], [38, -1], [47, 10], [30, 7.4], [-30, 7.4]], 9, flat(hull, [0, 0, 0])); k.box(58, 4, 8, flat(light, [-3, 7, 0], { round: 0.8 })); k.box(44, 3.6, 7, flat(hull, [-4, 11, 0], { round: 0.8 })); k.box(12, 3.4, 6.4, flat(light, [14, 14.6, 0], { round: 0.6 }));
    for (let i = 0; i < 15; i++) for (const y of [8.6, 12.4]) if ((i * 7 + y) % 5 > 1.2) k.box(1.5, 1, 8.3 - (y > 9 ? 1 : 0), { mat: 'lamp', tint: '#ffdba8', at: [-24 + i * 3 - (y > 9 ? 1.5 : 0), y, 0] });
    for (const x of [-14, 2]) { k.cyl(3, 12, flat(light, [x, 14, 0], { sides: 12, rot: [0, 0, 5] })); k.cyl(3.1, 2.4, flat(hull, [x - 0.8, 23.2, 0], { sides: 12, rot: [0, 0, 5] })); for (const q of LR) k.cone(1.5, 3.4, flat(hull, [x - 1 + q * 1.7, 25.4, 0], { sides: 4, rot: [0, 0, 5 - q * 12] })); k.group({ at: [x - 1, 26, 0], rot: -yaw + 180, scale: [3.4, 3, 1] }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint: '#f6dcd0' })); }
    for (const [x, h] of [[30, 26], [-32, 22]] as const) { k.cyl(0.4, h, flat(hull, [x, 7, 0], { r2: 0.2, sides: 5 })); k.ball(0.7, { mat: 'lamp', tint: '#ffcf8a', at: [x, 7.4 + h, 0], seg: 6 }); }
  }));
}

/** TUG OF WAR brings back a ball of wool. It is not said where from. */
function tug(k: TrackKit): void {
  const cx = -46, cz = 107, A = 38, B = 19, w = 0.085; k.mover('tug', { solid: false, castShadow: false, motion: (t, p, q) => { const a = t * w + 1; p.set(cx + Math.sin(a) * A, W + Math.sin(t * 1.3) * 0.16, cz + Math.cos(a) * B); q.setFromAxisAngle(UP, Math.atan2(Math.cos(a) * A, -Math.sin(a) * B)); }, build: () => {
    const plan = (s: number): [number, number][] => [[-2.6 * s, -5 * s], [2.6 * s, -5 * s], [3.1 * s, -1], [2.7 * s, 3 * s], [1.2 * s, 5.6 * s], [-1.2 * s, 5.6 * s], [-2.7 * s, 3 * s], [-3.1 * s, -1]]; for (const [s, d, y, c] of [[1, 3, 0.4, C.red], [1.05, 0.7, 1.9, C.dark]] as const) k.extrude(plan(s), d, { ...flat(c, [0, y, 0]), rot: [90, 0, 0] });
    k.extrude(plan(0.92), 0.1, { mat: 'deck', at: [0, 2.28, 0], rot: [90, 0, 0] }); k.box(3.6, 3, 4, flat(C.cream, [0, 2.2, 0.4], { round: 0.2 })); k.box(3.7, 1.1, 3, shiny('#5f93a6', [0, 3.6, 0.9])); k.box(4.2, 0.4, 4.6, flat(C.teal, [0, 5.2, 0.4])); k.cyl(0.85, 3, flat(C.rope, [0, 5.4, -0.8], { sides: 11 })); k.cyl(0.9, 0.7, flat(C.dark, [0, 7.8, -0.8], { sides: 11 })); for (const q of LR) k.torus(0.9, 0.34, flat(C.dark, [q * 3.1, 1.5, 1.6], { rot: [0, 0, 90], seg: 12, sides: 6 }));
    k.group({ at: [0, 8.4, -0.8], rot: 70, scale: [1.1, 1, 1] }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint: '#fff2e4' })); for (const q of LR) k.sign({ at: [q * 3, 0.55, -2.2], rot: q * 90 + q * 4, size: [4.2, 1], text: 'TUG OF WAR', fg: C.cream }); puss(k, [0, 1.5, -3.6], { scale: 0.42, rot: 180, hat: 'sou', fur: '#b9b3c4', pale: '#f4f1f6', dark: '#7a7388', eyes: 'shut' });
    // the wool, half under water, a good deal of it already behind them
    const z = -19, R = 5.4; k.tube([[0, 2.8, -4.4], [0.3, 1.1, -9], [0.4, 2.2, z + R * 0.9]], 0.24, flat('#d9546a', [0, 0, 0], { sides: 5 })); k.ball(R, flat('#d9546a', [0, 1.7, z], { seg: 16 })); for (const [x, y, r] of [[20, 0, 1.01], [80, 40, 1.012], [140, -30, 1.014], [-40, 60, 1.012], [50, -60, 1.01]] as const) for (const o of [-0.34, -0.12, 0.1, 0.32]) k.torus(R * Math.sqrt(1 - o * o) * r, 0.2, flat(o > 0 ? '#ef7c8c' : '#b93f56', [0, 1.7, z], { rot: [x, y, 0], seg: 20, sides: 3 }));
    k.tube([[0, 0.1, z - R + 0.6], [1.6, 0.1, z - 9], [-1.4, 0.1, z - 13], [1, 0.1, z - 17], [0, 0.1, z - 21]], 0.22, flat('#d9546a', [0, 0, 0], { sides: 4 })); k.sweep([{ p: [3.1, 0.1, 4] }, { p: [3.6, 0.1, -4] }, { p: [6, 0.1, -12] }], [[-2, 0], [0, 0]], { mat: 'foam', solid: false, step: 4 }); k.sweep([{ p: [-6, 0.1, -12] }, { p: [-3.6, 0.1, -4] }, { p: [-3.1, 0.1, 4] }], [[-2, 0], [0, 0]], { mat: 'foam', solid: false, step: 4 });
  } });
}

/** They want to see what is going on. */
function leapers(k: TrackKit): void {
  for (const [x, z, yaw, T, ph, c] of [[16, 34, 1.9, 4.3, 0, '#5f8fb8'], [-86, 26, 1.2, 5.1, 2, '#ef7430'], [70, 122, -2.4, 6.2, 1, '#5f8fb8'], [-30, 178, -1.5, 5.6, 3.3, '#ef7430']] as const) {
    k.mover('leaper', { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t + ph, T) / 1.1, s = Math.min(1, u), y = 4 * s * (1 - s) * 5.4; p.set(x + Math.sin(yaw) * (s - 0.5) * 8, u < 1 ? W - 1 + y : W - 9, z + Math.cos(yaw) * (s - 0.5) * 8); q.setFromAxisAngle(UP, yaw); const a = lerp(-1.1, 1.1, s) * 0.5, sy = Math.sin(a), cy = Math.cos(a), { x: qx, y: qy, z: qz, w: qw } = q; q.set(qw * sy + qx * cy, qy * cy + qz * sy, qz * cy - qy * sy, qw * cy - qx * sy); }, build: () => { k.ball(1, flat(c, [0, 0, 0], { scale: [0.62, 0.8, 1.9], seg: 11 })); k.ball(0.8, flat('#f4ece4', [0, -0.22, 0.2], { scale: [0.6, 0.72, 1.8], seg: 9 })); k.extrude([[0, 0], [1.3, 1.2], [1, 0], [1.3, -1.2]], 0.2, flat(c, [0, 0, -1.7], { rot: 90 })); k.extrude([[-0.8, 0.6], [0.6, 0.7], [-0.4, 1.6]], 0.14, flat('#40688e', [0, 0, 0], { rot: 90 })); for (const q of LR) { k.ball(0.26, flat(C.white, [q * 0.5, 0.24, 1.2], { seg: 7 })); k.ball(0.13, flat(C.dark, [q * 0.66, 0.26, 1.28], { seg: 5 })); } } });
    k.mover('ring', { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t + ph, T), on = u > 1 && u < 2.6; p.set(x + Math.sin(yaw) * 4, on ? W - 0.62 + ease(1, 1.12, u) * 0.7 - ease(1.8, 2.6, u) * 0.3 : W - 4, z + Math.cos(yaw) * 4); q.identity(); }, build: () => { for (const r of [1.3, 2.4]) k.torus(r, 0.16, flat('#fffaf0', [0, 0, 0], { seg: 18, sides: 4 })); for (let i = 0; i < 6; i++) k.ball(0.22, flat('#fffaf0', [Math.sin(i) * 1.7, 0.7 + (i % 3) * 0.5, Math.cos(i * 1.4) * 1.5], { seg: 5 })); } });
  }
}
