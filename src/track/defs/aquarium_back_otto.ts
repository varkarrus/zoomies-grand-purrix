// FEEDING TIME, the last lap: Otto has had his breakfast and has to lie down. He does so where it is warmest, across the corner of the terrace.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ease } from './aquarium_life.ts';
import { body, pads, tip } from './aquarium_otto.ts';
import { DEN, SEABED } from './aquarium_plan.ts';
import { OTTO, OVER } from './aquarium_back_plan.ts';

const FAR = -3000, HERE = 7;
/** How far he has come up, 0..1. */
export const risen = (finalT: number): number => ease((finalT - 1) / HERE);

export function otto(k: TrackKit): void {
  const tilt = Math.PI * 0.86;
  k.mover('otto in bed', { solid: false, motion: (t, p, q, c) => { p.set(DEN[0], c.finalT > 0.2 ? FAR : SEABED + 0.3 * Math.sin(t * 0.9), DEN[2]); q.set(0, Math.sin(tilt / 2), 0, Math.cos(tilt / 2)); }, build: () => body(k, 'octo') });
  k.mover('otto in the sun', { motion: (t, p, _q, c) => { const u = risen(c.finalT); p.set(0, c.finalT > 0.2 ? -46 * (1 - u) + 0.12 * Math.sin(t * 0.9) * u : FAR, 0); }, build: () => sunbather(k) });
}

function sunbather(k: TrackKit): void {
  const skin = { mat: 'octo', solid: false } as const;
  k.group({ at: OTTO, rot: 225 }, () => { k.ball(12.5, { ...skin, at: [0, 17, 4], scale: [1, 1.1, 1.05], seg: 26 }); k.ball(10, { ...skin, at: [0, 11, -4], scale: [1.15, 0.9, 1], seg: 22 }); });
  // the way over him: an arm, the crown, another arm; what one steps on are suckers, and they do not let go gently
  k.road(OVER.map((p) => ({ p, w: 3.4 })), { mat: '', only: 'collision', thick: 1.4, dome: 0.4, step: 1.5 }); for (const i of [0, 2, 3, 5]) { const [a, b, c] = [OVER[Math.max(0, i - 1)], OVER[i + 1], OVER[i]], d = Math.hypot(b[0] - a[0], b[2] - a[2]); k.boostPad([c[0], c[1] + 0.12, c[2]], [(Math.atan2(a[1] - b[1], d) * 180) / Math.PI, (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI, 0], { w: [3.6, 0, 5, 5.2, 0, 4.4][i], l: 5, power: i < 5 ? 1.1 : 1.9 }); }
  const limb = (P: V3[], r0: number, r1: number): void => { const R = (v: number): number => r0 + (r1 - r0) * v, Q = P.map((p, i): V3 => [p[0], p[1] - R(i / (P.length - 1)) + 0.16, p[2]]); k.tube(Q, R, { ...skin, sides: 14, step: 1.8 }); tip(k, Q, R); pads(k, Q, R); };
  limb([...OVER.slice(0, 5).reverse(), [1, 34.3, 102.4]], 4.2, 1.4); limb([...OVER.slice(4), [68, 34.2, 172]], 4.2, 1.4);
  // and two that lie across the road, high enough for a cat
  limb([[51, 38, 124], [57, 43.6, 115.4], [64, 45.4, 106.4], [71, 41, 98.6], [74.4, 35.4, 94.6]], 2.9, 1.2); limb([[54, 38, 128], [62, 44, 126.4], [71.6, 45.8, 123.6], [80.6, 41.4, 120.6], [85.6, 35.4, 120]], 2.9, 1.2);
  // half an eye for the traffic, and the dishes
  for (const [x, z] of [[49.3, 118.6], [56.2, 125.4]]) k.group({ at: [x, 39.6, z], rot: 135 }, () => { k.ball(3.4, { ...skin, at: [0, 0, 0], seg: 24 }); k.ball(3.3, { mat: 'ottoEye', at: [0, 0.3, 1.5], seg: 24, solid: false }); k.ball(3.7, { ...skin, at: [0, 0.6, 1.3], rot: [-22, 0, 0], part: 0.5, seg: 24 }); });
  limb([[39, 26, 137], [33.6, 36, 143], [34.6, 44, 147], [38, 47.4, 146.4]], 2.4, 0.9); k.group({ at: [38.6, 47, 146.4], rot: [168, 0, 10] }, () => { k.cyl(1.7, 2.7, { mat: 'shine', tint: '#f5bd4f', at: [0, -2.4, 0], r2: 2.2, sides: 16, solid: false }); k.torus(2.2, 0.16, { mat: 'shine', tint: '#fff0d2', at: [0, 0.3, 0], seg: 18, sides: 5, solid: false }); });
  k.sign({ at: [63.4, 39.9, 107.2], rot: 232, size: [6.8, 2.6], text: 'FED. DO NOT WAKE', fg: '#0d1b36', bg: '#fff0d2' }); for (const q of [-2.6, 2.6]) k.tube([[63.4 + q * 0.61, 41, 107.2 - q * 0.79], [63.4 + q * 0.61, 43.4, 107.2 - q * 0.79]], 0.09, { mat: 'flat', tint: '#0d1b36', sides: 4, straight: true, solid: false });
}
