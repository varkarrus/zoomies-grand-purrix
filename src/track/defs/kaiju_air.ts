// Fifty-Foot Kittens, the air over the town: what flies at the height of a cat's ears, lights that look for her, and boats on the bay that are no longer than a paw.
// Everything here is at the measure of the town (one unit is eleven metres): a helicopter is 1.1 long, a gull is a stroke of the pen.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { paint } from './kaiju_beasts.ts';
import { SEA } from './kaiju_plan.ts';

type Put = (t: number, p: { set(x: number, y: number, z: number): unknown }, q: { setFromAxisAngle(a: never, r: number): unknown }) => void;
/** Until "Cut!": from then on it hangs where it was, because it was always hanging. */
const played = (put: Put) => (t: number, p: never, q: never, c: { finalT: number }): void => put(c.finalT >= 0 ? t - c.finalT : t, p, q);
const UP = { x: 0, y: 1, z: 0 } as never, noise = (n: number): number => { const s = Math.sin(n * 91.7) * 9173.3; return s - Math.floor(s); };

/** A flock: a few dozen strokes that go round together. */
function flock(k: TrackKit, i: number, at: V3, r: number, speed: number, n = 26): void {
  k.mover(`birds ${i}`, { solid: false, castShadow: false, motion: played((t, p, q) => { const a = t * speed + i * 2; p.set(at[0] + r * Math.sin(a), at[1] + 1.2 * Math.sin(t * 0.6 + i), at[2] + r * Math.cos(a)); q.setFromAxisAngle(UP, a + (speed > 0 ? Math.PI / 2 : -Math.PI / 2)); }) as never, build: () => {
    for (let b = 0; b < n; b++) { const x = (noise(b + i * 40) - 0.5) * 5, y = (noise(b * 3 + i) - 0.5) * 1.8, z = (noise(b * 7 + i * 9) - 0.5) * 7; for (const s of [-1, 1]) k.box(0.13, 0.012, 0.045, paint(i % 2 ? '#fff6ea' : '#4a3a5e', [x + s * 0.055, y, z], [0, s * 14, s * (12 + 24 * noise(b))])); }
  } });
}
const machine = (k: TrackKit, hue: Hex): void => {
  k.ball(0.2, { ...paint(hue, [0, 0, 0.1], 0, { scale: [0.85, 0.9, 1.35] }), seg: 7 }); k.ball(0.15, { ...paint('#cfeeff', [0, 0.03, 0.26]), seg: 6 }); k.box(0.05, 0.06, 0.62, paint(hue, [0, 0.03, -0.44])); k.box(0.02, 0.2, 0.09, paint('#ffd23f', [0, 0.03, -0.74])); for (const s of [-1, 1]) k.box(0.02, 0.02, 0.46, paint('#33284a', [s * 0.14, -0.25, 0.08]));
  k.cyl(0.62, 0.012, { ...paint('#d9d0e8', [0, 0.23, 0.05]), sides: 12 }); k.box(1.2, 0.02, 0.05, paint('#33284a', [0, 0.24, 0.05], [0, 30, 0])); k.box(0.04, 0.04, 0.04, { mat: 'glow', tint: '#ff4a3a', at: [0, -0.2, -0.2], solid: false }); k.box(0.07, 0.05, 0.04, { mat: 'glow', tint: '#fff3c8', at: [0, -0.16, 0.36], solid: false });
};
/** Three or four machines that hang about together and shine a light on whoever comes past. */
function squad(k: TrackKit, i: number, at: V3, look: number, hues: Hex[]): void {
  k.mover(`squad ${i}`, { solid: false, castShadow: false, motion: played((t, p, q) => { p.set(at[0] + 1.6 * Math.sin(t * 0.5 + i), at[1] + 0.7 * Math.sin(t * 0.9 + i * 2), at[2] + 1.4 * Math.cos(t * 0.43 + i)); q.setFromAxisAngle(UP, look * Math.PI / 180 + 0.25 * Math.sin(t * 0.35 + i)); }) as never, build: () => {
    hues.forEach((hue, j) => k.group({ at: [(j - (hues.length - 1) / 2) * 2.2, (j % 2) * 0.9, -(j % 3) * 1.3], rot: (j - 1) * 16 }, () => { machine(k, hue); k.cone(0.9, 6.5, { mat: 'ray', at: [0, -5.4, 4.3], rot: [-38, 0, 0], sides: 10, open: true, solid: false } as never); }));
  } });
}
/** A light on a roof that goes to and fro over the sky. */
function searchlight(k: TrackKit, i: number, at: V3): void {
  k.mover(`light ${i}`, { solid: false, castShadow: false, motion: played((t, p, q) => { p.set(at[0], at[1], at[2]); q.setFromAxisAngle({ x: Math.sin(i * 2.1), y: 0, z: Math.cos(i * 2.1) } as never, 0.5 * Math.sin(t * (0.22 + 0.05 * (i % 3)) + i * 1.7)); }) as never, build: () => { k.cone(3.2, 46, { mat: 'ray', at: [0, 46, 0], rot: [180, 0, 0], sides: 12, open: true, solid: false } as never); } });
}
/** Ships at the measure of the town, each with its own wake. */
function vessel(k: TrackKit, i: number, from: V3, to: V3, speed: number, kind: 0 | 1): void {
  const L = Math.hypot(to[0] - from[0], to[2] - from[2]), yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  k.mover(`ship ${i}`, { solid: false, castShadow: false, motion: played((t, p, q) => { const d = (t * speed + i * 37) % (2 * L), back = d > L, u = (back ? 2 * L - d : d) / L; p.set(from[0] + (to[0] - from[0]) * u, SEA + 0.03 + 0.02 * Math.sin(t * 1.3 + i), from[2] + (to[2] - from[2]) * u); q.setFromAxisAngle(UP, back ? yaw + Math.PI : yaw); }) as never, build: () => {
    const l = kind ? 3 : 2; k.extrude([[-0.28, 0], [0.28, 0], [0.38, 0.3], [-0.38, 0.3]], l, { mat: 'paint', tint: kind ? '#ffffff' : '#c8432e', at: [0, -0.06, 0], solid: false }); k.cone(0.38, 0.6, { ...paint(kind ? '#ffffff' : '#c8432e', [0, 0.09, l / 2], [90, 0, 0], { scale: [1, 1, 0.42] }), sides: 4 }); k.box(0.6, 0.3, l * 0.7, { mat: 'liner', at: [0, 0.24, -0.1], solid: false }); if (kind) k.box(0.5, 0.2, l * 0.5, { mat: 'liner', at: [0, 0.54, -0.1], solid: false }); k.cyl(0.12, 0.4, { ...paint('#ffc24d', [0, kind ? 0.74 : 0.54, -0.5]), sides: 7 });
    for (const s of [-1, 1]) for (let j = 0; j < 5; j++) k.box(0.05 + j * 0.02, 0.012, 1.5, paint('#ffffff', [s * (0.45 + j * 0.36), 0.03, -l * 0.3 - j * 1.35], [0, s * -14, 0])); k.box(0.3, 0.012, 4.4, paint('#e8f2f6', [0, 0.028, -l / 2 - 2.2]));
  } });
}
export function overhead(k: TrackKit): void {
  const flocks: [V3, number, number][] = [[[-20, 11, 176], 16, 0.32], [[78, 13, 96], 14, -0.3], [[92, 9, 2], 15, 0.3], [[70, 19, -88], 13, -0.34], [[-60, 24, -100], 17, 0.28], [[-134, 50, 20], 18, -0.25]]; flocks.forEach(([at, r, s], i) => flock(k, i, at, r, s));
  squad(k, 0, [30, 9.5, 190], -96, ['#59b8ff', '#e2503f', '#fff4e8']); squad(k, 1, [103, 11, 66], -70, ['#8fa36a', '#8fa36a', '#8fa36a', '#8fa36a']); squad(k, 2, [20, 25, -74], 62, ['#59b8ff', '#ffd23f', '#fff4e8']);
  [[34, 7, 206], [112, 8, 108], [128, 9, -8], [40, 6, -140], [-52, 8, 214]].forEach((at, i) => searchlight(k, i, at as V3));
  // clouds that hang between the houses, no higher than her ears
  for (const [x, y, z, r] of [[-62, 5.5, 206, 20], [4, 6.4, 204, 80], [38, 7.2, 196, 200], [-20, 6, 152, 130], [122, 6.6, 92, 10], [120, 5.2, 62, 300], [126, 7.4, 26, 60], [112, 6, -28, 150], [54, 5.6, -40, 240], [56, 7, 116, 90], [30, 12, -60, 40], [-20, 15, -62, 170]] as const) k.place('cloud', { at: [x, y, z], rot: r, scale: [0.42, 0.24, 0.34], solid: false });
  vessel(k, 0, [-150, 0, 120], [40, 0, 70], 1.6, 1); vessel(k, 1, [-20, 0, 150], [-160, 0, -20], 1.9, 0); vessel(k, 2, [-100, 0, 60], [30, 0, 20], 1.4, 1); vessel(k, 3, [10, 0, 120], [-40, 0, -50], 2.1, 0); vessel(k, 4, [-190, 0, 60], [-150, 0, 260], 1.8, 1);
}
