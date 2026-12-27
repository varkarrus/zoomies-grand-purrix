// Fifty-Foot Kittens, "Cut!": what happens to the city when the leader begins the last lap, and what is behind the sky. It was a model all along, and the kittens were as tiny as everybody had said.
// In the studio everything has its real size again: ten units to the metre, so a doughnut is a doughnut and the crew are grown-up cats.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { paint } from './kaiju_beasts.ts';
import { edge } from './kaiju_road.ts';
import { BRIDGE, CREW, DOOR, FINISH, gangway, GATE, WALL } from './kaiju_plan.ts';

const FAR = -900;
/** 0 before the last lap, 1 when it has come down from the ceiling (or up out of the floor). */
const enter = (c: MotionContext, a: number, b: number): number => (c.finalT < a ? 0 : F.ease(a, b, c.finalT));
const flat = (q: { identity(): unknown }): void => { q.identity(); };

/** Things that are let down into the city: the slate, the lamps, a microphone, a stop where the bridge ends now, and a sign that says how one gets home. */
export function lightsOn(k: TrackKit): void {
  const X = FINISH[0] + 40, Z = FINISH[2], clap = (c: MotionContext): number => (c.finalT < 1.25 ? 0.5 * F.ease(0.4, 1, c.finalT) : 0.5 * (1 - F.ease(1.25, 1.33, c.finalT))), y = (c: MotionContext): number => (c.finalT < 0 ? FAR : 90 - 80.5 * F.ease(0, 0.8, c.finalT) + 26 * F.ease(3.4, 5.6, c.finalT));
  k.mover('slate', { solid: false, motion: (_t, p, q, c) => { p.set(X, y(c), Z); flat(q); }, build: () => { k.box(0.7, 11, 17, paint('#2b2744', [0, 0, 0])); k.sign({ at: [-0.42, 5.2, 0], rot: -90, size: [16, 9.6], text: 'FIFTY-FOOT KITTENS\nSCENE 8   TAKE 50', font: 'hand', fg: '#ffffff', bg: '#2b2744' }); for (const z of [-7, 7]) k.cyl(0.1, 90, { ...paint('#e8d9b0', [0, 11, z]), sides: 4, open: true }); for (let i = 0; i < 6; i++) k.box(0.8, 1.6, 1.45, paint('#ffffff', [0, 11.1, -7 + i * 2.8], [22, 0, 0])); } });
  k.mover('slate arm', { solid: false, motion: (_t, p, q, c) => { p.set(X, y(c) + 12.8, Z - 8.4); q.setFromAxisAngle({ x: 1, y: 0, z: 0 } as never, -clap(c)); }, build: () => { k.box(0.7, 1.7, 17, paint('#2b2744', [0, 0, 8.4])); for (let i = 0; i < 6; i++) k.box(0.8, 1.62, 1.45, paint('#ffffff', [0, 0.04, 1.4 + i * 2.8], [-22, 0, 0])); } });
  k.mover('cut', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(X - 3, c.finalT > 1.3 && c.finalT < 4.4 ? 1.9 + 0.5 * Math.sin(t * 30) * Math.max(0, 1.8 - c.finalT) : FAR, Z); flat(q); }, build: () => { k.sign({ at: [0, 4, 0], rot: -90, size: [15, 6], text: 'CUT!', font: 'brush', fg: '#ffffff', bg: '#e2503f', border: '#ffffff', shape: 'cloud' }); } });
  // lamps on chains, all over town
  const L: V3[] = [[-20, 66, 150], [60, 60, 170], [100, 62, 60], [40, 58, 20], [120, 64, -80], [20, 66, -110], [-60, 62, -40], [-110, 78, 60], [-170, 92, -120], [-60, 60, 120]];
  k.mover('hall lamps', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(0, c.finalT < 0 ? FAR : 60 * (1 - enter(c, 0.2, 2.6)), 0); q.setFromAxisAngle({ x: 1, y: 0, z: 0 } as never, 0.004 * Math.sin(t * 1.3)); }, build: () => { for (const [x, h, z] of L) k.group({ at: [x, h, z], rot: x * 7 }, () => { k.cyl(3.2, 5, { ...paint('#38324a', [0, 0, 0], [24, 0, 0]), r2: 1.6, sides: 10 }); k.cyl(2.8, 0.3, { mat: 'glow', tint: '#fff6dc', at: [0, -0.2, -0.1], rot: [24, 0, 0], sides: 12, solid: false }); k.box(0.3, 70, 0.3, paint('#38324a', [0, 5, 2])); }); } });
  k.mover('microphone', { solid: false, motion: (t, p, q, c) => { p.set(108, 26 + 50 * (1 - enter(c, 6, 9)) + 0.4 * Math.sin(t * 1.7) - (c.finalT < 0 ? 950 : 0), -126); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, 0.3 * Math.sin(t * 0.6)); }, build: () => { k.ball(3, { ...paint('#8a8496', [0, 6, 0], 0, { scale: [0.8, 0.8, 1.7] }), seg: 10 }); k.tube([[0, 6, 4], [0, 12, 14], [0, 30, 40]], 0.45, { ...paint('#38324a', [0, 0, 0]), sides: 6 }); } });
  // the way on: the end of the bridge is needed elsewhere, and whoever is on it goes with the crew
  k.mover('gangway', { motion: (_t, p, q, c) => { p.set(c.finalT < 0 ? FAR : -76 * (1 - F.ease(1, 2.8, c.finalT)), 0, 0); flat(q); }, build: () => { const g = k.road(gangway, { mat: 'wood', side: 'wood', thick: 0.45 }); edge(k, g, 1, (f) => f.s > 7 && f.pos.x > WALL.west + 1); } });
  k.mover('on loan', { motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? FAR : 70 * (1 - F.ease(1.6, 2.6, c.finalT)), 0); flat(q); }, build: () => { k.group({ at: [BRIDGE.x, 16.6, CREW.stop], rot: [0, 158, 0] }, () => { k.box(19, 15, 0.8, { ...paint('#ffd23f', [0, 0, 0]), surf: 'slick' }); /* as high as anybody leaps from the slope above */ k.sign({ at: [0, 11.4, 0.46], size: [17, 5.4], text: 'BRIDGE ON LOAN\nTO ANOTHER FILM', font: 'display', fg: '#3a2342', bg: '#fff4dc' }); k.sign({ at: [-3.4, 5.6, 0.46], size: [10.2, 4.6], text: 'PLEASE GO\nWITH THE CREW', font: 'hand', fg: '#3a2342', bg: '#ffe0ea' }); k.sign({ at: [5.6, 5.6, 0.46], size: [5, 5], icon: 'arrowR', fg: '#ffffff', bg: '#2f9e6f', glow: 0.6 }); for (const u of [-8, 8]) k.cyl(0.1, 80, { ...paint('#e8d9b0', [u, 15, 0]), sides: 4, open: true }); }); } });
  k.mover('way out', { solid: false, motion: (t, p, q, c) => { p.set(0, c.finalT < 0 ? FAR : -14 * (1 - enter(c, 2, 4)) + 0.25 * Math.sin(t * 5), 0); flat(q); }, build: () => { k.sign({ at: [-168.6, 64.6, -46.5], rot: 215, size: [7, 5], icon: 'arrowR', fg: '#ffffff', bg: '#2f9e6f', glow: 0.7 }); k.box(0.3, 5, 0.3, paint('#38324a', [-168.6, 57.6, -46.2])); k.sign({ at: [WALL.west + 1.2, DOOR.y1 + 6, DOOR.z], rot: 90, size: [24, 7], text: 'EXIT', font: 'display', fg: '#ffffff', bg: '#2f9e6f', glow: 1.1 }); k.sign({ at: [WALL.west + 1.2, CREW.h + 3, CREW.z], rot: 90, size: [15, 4.4], text: 'CREW', font: 'display', fg: '#ffffff', bg: '#2f9e6f', glow: 1.1 }); } });
}

/** Behind the canvas: timber, cables, a green cloth to land on, and the buffet. */
export function studio(k: TrackKit, o: { doors?: [number, number][]; back?: boolean } = {}): void { // `doors` = where the timber leaves room; `back` = one runs through it the other way
  const W = WALL.west, y = -0.1, wood = (w: number, h: number, d: number, at: V3, rot: V3 | number = 0, tint: Hex = '#d3a06a'): void => { k.box(w, h, d, paint(tint, at, rot)); };
  k.box(150, 1, 290, { mat: 'wood', tint: '#b99a86', at: [W - 76, y - 1, 90] }); // the floor of the hall
  const holes = o.doors ?? [DOOR, CREW, GATE].map((d): [number, number] => [d.z - d.w / 2 - 1, d.z + d.w / 2 + 1]);
  for (let z = -40; z <= 230; z += 15) if (!holes.some(([a, b]) => z > a && z < b)) { wood(1, WALL.h, 1, [W - 1.4, y, z]); wood(0.9, 37, 0.9, [W - 15, y, z], [0, 0, -20]); } for (const h of [60, 88]) wood(0.8, 1.2, 270, [W - 1.3, h, 95]);
  let from = -40; for (const [a, b] of [...holes, [230, 230]]) { for (const h of [11, 32]) wood(0.8, 1.2, a - from, [W - 1.3, h, (a + from) / 2]); from = b; }
  k.sign({ at: [W - 0.7, 74, 100], rot: -90, size: [60, 9], text: o.back ? 'SKY No. 4  (NIGHT)  THIS SIDE OUT' : 'SKY No. 3  (EVENING)  THIS SIDE OUT', font: 'display', fg: '#6b4a3a' });
  // the end walls of the hall, with a number one can read from the other end
  for (const [w, at, r] of [[290, [-356, y, 90], 90], [148, [-282, y, -55], 0], [148, [-282, y, 235], 180]] as [number, V3, number][]) k.group({ at, rot: r }, () => { k.box(w, 70, 1, paint('#6f6682', [0, 0, -0.5])); k.box(w, 8, 0.4, paint('#e8c04a', [0, 0, 0.3])); });
  k.sign({ at: [-355, 44, 110], rot: 90, size: [70, 30], text: 'STAGE 8', font: 'display', fg: '#fff4dc' }); k.sign({ at: [-355, 20, 40], rot: 90, size: [44, 8], text: 'QUIET PLEASE  (impossible)', font: 'hand', fg: '#ffffff', bg: '#c8432e' });
  // the green cloth hangs from a frame
  for (const [x, z, h] of [[-224, 36, 21], [-230, 88, 8]] as const) k.box(0.7, h, 0.7, paint('#4d4663', [x, y, z]));
  if (!o.back) k.sign({ at: [-248.6, 13, 92], rot: 150, size: [9, 4], text: 'PLEASE WIPE\nYOUR PAWS', font: 'hand', fg: '#3a2342', bg: '#fff4dc' });
  buffetThings(k, o.back); lampsAndPeople(k);
}

/** Lunch. The middle is kept free, for the cast. */
function buffetThings(k: TrackKit, back = false): void {
  const T = 7.5, P = (x: number, z: number, h = 0): V3 => [-238 + x, T + h, z], C: Hex[] = ['#ff9db0', '#6b3f2f', '#ffd46a', '#a9d3e2'];
  for (const x of [-5, 5]) for (const z of [96, 113, 130]) k.box(0.7, 7, 0.7, { mat: 'wood', at: [-238 + x, -0.1, z] }); k.cloth(P(-6.05, 94.2, -0.1), P(-6.05, 131.8, -0.1), P(-6.05, 131.8, -3.4), P(-6.05, 94.2, -3.4), { mat: 'canvas', folds: 18, wave: 0.25, solid: false }); k.cloth(P(6.05, 131.8, -0.1), P(6.05, 94.2, -0.1), P(6.05, 94.2, -3.4), P(6.05, 131.8, -3.4), { mat: 'canvas', folds: 18, wave: 0.25, solid: false });
  k.knockKind('doughnut', { build: () => { k.torus(0.52, 0.3, { ...paint('#d99a55', [0, 0.32, 0]), seg: 14, sides: 7 }); k.torus(0.52, 0.28, { mat: 'paint', at: [0, 0.4, 0], seg: 14, sides: 6, solid: false }); }, radius: 0.8, height: 0.7, sound: 'soft' }).knockKind('sandwich', { build: () => { for (const [h, c, w] of [[0, '#f1d3a0', 1.3], [0.24, '#7cc46a', 1.4], [0.34, '#ff8a7a', 1.34], [0.44, '#ffd46a', 1.4], [0.54, '#f1d3a0', 1.3]] as const) k.prism(w, h > 0.2 && h < 0.5 ? 0.1 : 0.22, w, paint(c, [0, h, 0])); }, radius: 0.75, height: 0.8, sound: 'paper' }).knockKind('mug of the crew', { build: () => { k.cyl(0.42, 0.95, { mat: 'paint', at: [0, 0, 0], sides: 12, solid: false }); k.cyl(0.36, 0.03, { ...paint('#6b3f2f', [0, 0.94, 0]), sides: 12 }); k.torus(0.26, 0.07, { mat: 'paint', at: [0.48, 0.5, 0], rot: [90, 0, 0], seg: 10, sides: 5, solid: false }); }, radius: 0.55, height: 1, sound: 'ceramic' });
  for (let i = 0; i < 7; i++) k.knock('doughnut', P(i % 2 ? -4.6 : 4.5, 97.5 + i * 2.1), { color: C[i % 4] }); for (let i = 0; i < 5; i++) k.knock('sandwich', P(i % 2 ? 4.7 : -4.6, 113 + i * 2.2), { rot: i * 70 }); for (let i = 0; i < 6; i++) k.knock('mug of the crew', P(i % 2 ? -4.9 : -3.9, 124 + i * 1.1), { color: ['#ffffff', '#ff9db0', '#a9d3e2'][i % 3], rot: i * 50 });
  const tea = back ? 6.4 : 4.2; // coming up over the cheese one lands just here
  k.cyl(1.7, 5.4, { ...paint('#c9ccd8', P(tea, 127)), sides: 14, surf: 'slick', solid: true }); k.cyl(1.8, 0.4, { ...paint('#8c90a6', P(tea, 127, 5.4)), sides: 14 }); k.ball(0.35, { ...paint('#33284a', P(tea, 127, 6)), seg: 7 }); k.cyl(0.25, 0.8, { ...paint('#33284a', P(tea - 1.5, 127, 1.1), [0, 0, 90]), sides: 6 }); k.sign({ at: P(tea - 1.78, 127, 3.4), rot: -90, size: [2.2, 1.2], text: 'TEA', font: 'hand', fg: '#3a2342', bg: '#ffffff' });
  k.group({ at: P(0, 131.6), rot: back ? 0 : 180 }, () => { for (const s of [-1, 1]) k.box(0.4, 9.4, 0.4, paint('#4d4663', [s * 7, 0, -0.4])); k.sign({ at: [0, 8, 0], size: [15, 3.6], text: 'CATERING  (cast first)', font: 'display', fg: '#ffffff', bg: '#c8432e' }); });
}
/** Lamps on stands, a chair with a name on it, and grown-up cats with jobs. */
function lampsAndPeople(k: TrackKit): void {
  k.prop('film lamp', () => { for (let i = 0; i < 3; i++) k.box(0.5, 9, 0.5, paint('#4d4663', [2 * Math.sin(i * 2.09), 0, 2 * Math.cos(i * 2.09)], [Math.cos(i * 2.09) * -13, 0, Math.sin(i * 2.09) * 13])); k.cyl(0.4, 15, paint('#4d4663', [0, 6, 0])); k.cyl(3, 4.6, { ...paint('#38324a', [0, 21, -2.4], [104, 0, 0]), r2: 1.8, sides: 12 }); k.cyl(2.7, 0.3, { mat: 'glow', tint: '#fff6dc', at: [0, 21, -2.5], rot: [104, 0, 0], sides: 12, solid: false }); });
  for (const [x, z, r] of [[-262, 60, 40], [-262, 150, 130], [-214, 96, -70], [-258, 20, 70]]) k.place('film lamp', { at: [x, -0.1, z], rot: r + 180 });
  k.group({ at: [-258, -0.1, 176], rot: 100 }, () => { for (const s of [-1, 1]) { k.box(0.5, 8.6, 0.5, paint('#d9a566', [s * 2.9, 0, 0], [28, 0, 0])); k.box(0.5, 8.6, 0.5, paint('#d9a566', [s * 2.9, 0, 0], [-28, 0, 0])); k.box(0.5, 0.4, 5, paint('#d9a566', [s * 2.9, 7.4, 0])); k.box(0.5, 7, 0.5, paint('#d9a566', [s * 2.9, 4.4, -2.2])); } k.box(5.6, 0.3, 4.4, paint('#c8432e', [0, 4.6, 0])); k.box(5.8, 2.6, 0.3, paint('#c8432e', [0, 8.4, -2.2])); k.sign({ at: [0, 9.7, -2.4], rot: 180, size: [5.4, 2], text: 'DIRECTOR', font: 'display', fg: '#ffffff' }); });
  // the camera, on a trolley
  k.group({ at: [-226, -0.1, 142], rot: -40 }, () => { k.box(6, 0.8, 9, paint('#4d4663', [0, 0.8, 0])); for (const u of [-2.4, 2.4]) for (const z of [-3.4, 3.4]) k.cyl(0.9, 0.6, { ...paint('#2b2744', [u + 0.3, 0.9, z], [0, 0, 90]), sides: 10 }); k.cyl(0.7, 8, paint('#8c90a6', [0, 1.4, 0])); k.box(3, 3.4, 5.4, { ...paint('#38324a', [0, 9.2, 0]), round: 0.3 }); k.cyl(1.2, 2, { ...paint('#2b2744', [0, 10.9, 2.6], [90, 0, 0]), sides: 10 }); for (const z of [-1.4, 1.6]) k.cyl(1.7, 0.7, { ...paint('#e8c04a', [0.35, 14, z], [0, 0, 90]), sides: 12 }); });
  k.star('Director', { size: 1, chonk: 1.2, legs: 1, head: 1.05, ears: 0.95, earFold: 0, snout: 1, tail: 1, tailFluff: 1.2, fluff: 0.7, coat: { pattern: 'tuxedo', base: '#3a3650', second: '#fff4e8' }, eyes: { left: '#ffc83d' }, nose: '#d9788a', accessory: 'scarf', accessoryColor: '#c8432e' }, { at: [-258, 4.8, 176], rot: 100, scale: 3.4, act: 'shout' });
  k.star('Camera', { size: 1, chonk: 1, legs: 1.05, head: 1, ears: 1, earFold: 0, snout: 1, tail: 1, tailFluff: 1, fluff: 0.4, coat: { pattern: 'tabby', base: '#d99a55', second: '#8c5a34', belly: '#fff4e8' }, eyes: { left: '#7fd07a' }, nose: '#d9788a', accessory: 'goggles' }, { at: [-222, -0.1, 135], rot: -40, scale: 3, act: 'point' });
  k.star('Make-up', { size: 1, chonk: 0.95, legs: 1, head: 1, ears: 1.05, earFold: 0, snout: 0.95, tail: 1.1, tailFluff: 1.3, fluff: 0.8, coat: { pattern: 'points', base: '#f3e4d0', second: '#6b4a4a' }, eyes: { left: '#59b8ff' }, nose: '#8c5a5a' }, { at: [-252, -0.1, 112], rot: 90, scale: 3.1, act: 'wave' });
}

/** The gate of the city: one starts under it. */
export function startGate(k: TrackKit): void {
  const [x, , z] = FINISH; k.box(2.6, 0.05, 17, { mat: 'finish', at: [x, 0.015, z], solid: false });
  for (const s of [-1, 1]) k.group({ at: [x + 3.4, -0.1, z + s * 10.9] }, () => { k.box(1.1, 14.6, 1.1, { mat: 'steel', at: [0, 0, 0] }); k.box(2.2, 0.7, 2.2, paint('#fff4e8', [0, 0, 0])); k.ball(0.8, { mat: 'glow', tint: '#ffd23f', at: [0, 15.2, 0], seg: 8, solid: false }); });
  k.box(1, 3.6, 21.4, paint('#e8553c', [x + 3.4, 10.4, z])); k.sign({ at: [x + 2.8, 12.2, z], rot: -90, size: [20, 3], text: 'SMALL TOWN  please wipe your paws', font: 'display', fg: '#fff3b8', bg: '#4a2f6a', glow: 0.6 }); for (const s of [-1, 1]) k.cone(1.5, 2, { ...paint('#e8553c', [x + 3.4, 13.9, z + s * 4.6]), sides: 4 });
}
