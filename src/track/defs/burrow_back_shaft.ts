// ANT MISBEHAVIN': what one sees while one runs down a geyser. Two lines of lamps that run on ahead, the floors by name, and on the last lap the owner.
import { Vector3 } from 'three';
import { mod, smooth, clamp01 } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { LIP, LOAN } from './burrow_back_plan.ts';
import { ant, crystals, mole } from './burrow_folk.ts';
import { HOT, flat } from './burrow_look.ts';
import { FOSSIL, SHAFT } from './burrow_plan.ts';
import { bone, notice, slipper } from './garden_things.ts';

const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);
const on = (k: TrackKit, P: Pipe, s: number, deg: number, lift: number, fn: () => void): void => { const q = P.at(s, deg, lift); k.group({ at: q.at, rot: q.rot }, fn); };

/** Which way is on: lamps in four lines, and their light runs down them. The two beside the main line are close enough to steer by. */
export function runway(k: TrackKit, P: Pipe): void {
  k.deco(() => { for (let s = 6; s < P.length - 2; s += 6.5) for (const deg of [-42, 42, 138, 222]) on(k, P, s, deg, 0, () => { k.cyl(0.7, 0.3, { mat: 'iron', sides: 7 }); k.ball(0.5, { mat: 'runway', at: [0, 0.25, 0], part: 0.5, seg: 7 }); }); });
  const tint = (y: number): Hex => (y > -30 ? '#ffd6b0' : y > -58 ? '#ffc870' : y > -104 ? '#b8a8ff' : y > -150 ? HOT : '#8ff0ff'); for (let s = 14; s < P.length; s += 21) { const q = P.at(s, 0, 8); k.light(q.at, tint(q.at[1]), { intensity: 1.35, radius: 30 }); }
}
/** The floors, and what other people have written on the wall. To be read on the run, head first. */
export function floorNames(k: TrackKit, P: Pipe): void {
  const say = (s: number, deg: number, text: string, w: number, h: number, fg: Hex, font: 'display' | 'hand' = 'display'): void => { const c = [...text], step = w / c.length; c.forEach((t, i) => { if (t !== ' ') on(k, P, s, deg + ((i - (c.length - 1) / 2) * step) / (P.r * RAD), 0.1, () => k.sign({ at: [0, 0, 0], rot: [-90, 180, 0], size: [step * 1.25, h], text: t, fg, font })); }); }; // letter by letter: the wall is round
  say(13, 0, 'MIND YOUR HEAD', 14, 3.4, '#7a3440'); [[37, '-1  OLD CAT'], [54, '-2  ANTS'], [77, '-3  CATNIP'], [94, '-4  LAVA'], [137, '-5  BATHS']].forEach(([s, t]) => say(s as number, 0, t as string, 15, 4, (s as number) < 50 ? '#7a3440' : '#fffaf0'));
  say(166, 0, 'NO RUNNING', 18.5, 4, '#1f6f88'); say(214, 0, 'NO DIVING', 15.5, 3.6, '#1f6f88'); say(84, 62, 'DOWN IS WHERE YOU PUT IT', 17, 2.4, '#ffd98a', 'hand'); say(44, 62, 'up: see behind you', 12, 2.2, '#ffd98a', 'hand'); say(64, 206, 'YOU ARE HERE', 13, 3, '#ffd98a'); say(96, 172, 'SO AM I', 9, 3, '#ffd98a'); say(152, 180, 'CEILING AHEAD', 15, 3.6, '#ffd98a'); say(174, 180, 'COME DOWN', 13, 3.6, '#1f6f88'); say(122, -62, 'why run? it is DOWN', 13, 2.3, '#ffd98a', 'hand');
  // windows of those who live along the shaft: they look out as from a train
  const window_ = (s: number, deg: number, who: () => void): void => on(k, P, s, deg, 0.05, () => { k.deco(() => { k.cyl(3, 0.12, { mat: 'nightlight', sides: 18 }); k.torus(3.1, 0.45, { mat: 'fossil', seg: 18, sides: 6 }); }); k.group({ at: [0, 0.1, 0] }, who); });
  window_(33, 72, () => bone(k, { at: [0, 0.6, 0], rot: [0, 40, 90], l: 5 })); window_(40, -74, () => k.deco(() => slipper(k, { at: [0, 0.2, 0], rot: 160, scale: 1.7, tint: '#ff8fba', pom: '#fffaf0' }))); window_(57, 78, () => ant(k, { at: [0, 0, 0], rot: 200, load: 'egg', scale: 1.7 })); window_(74, -78, () => ant(k, { at: [0, 0, 0], rot: 150, load: 'leaf', scale: 1.7 })); window_(100, 74, () => mole(k, { at: [0, 0, 0], rot: 190, arm: 'up', vest: '#8fce58', scale: 1.2 })); window_(126, -86, () => crystals(k, { at: [0, 0, 0], n: 7, scale: 1.1 })); window_(142, 60, () => mole(k, { at: [0, 0, 0], rot: 170, arm: 'up', hat: '#7fd4ea', specs: true, scale: 1.2 })); window_(172, -76, () => mole(k, { at: [0, 0, 0], rot: 160, arm: 'out', hat: '#8fce58', scale: 1.2 }));
  on(k, P, 55, -34, 0, () => notice(k, { at: [-1.6, 0, 0], rot: 180, w: 6.6, posts: 1.2, tilt: 4, scale: 0.95, lines: [['LIFT', 1.5], ['any moment now', 0.85], ['(since Tuesday)', 0.75]] }));
}
/** The rim on the lawn, with whatever one puts round a hole. */
export function brink(k: TrackKit): void {
  const { x, z, r } = SHAFT, R = r + LIP + 7, at = (deg: number, d = R): V3 => [x + Math.sin(deg * RAD) * d, 0, z + Math.cos(deg * RAD) * d];
  k.group({ at: at(-90, R + 3), rot: 90 }, () => { k.deco(() => { for (const s of [-1, 1]) k.box(0.9, 13, 0.9, { mat: 'wood', at: [s * 9, -0.5, 0] }); k.box(21, 6.4, 0.7, { mat: 'trestle', at: [0, 5.6, 0.5] }); }); k.sign({ at: [-3.6, 9.6, 0.95], size: [12.4, 3.6], text: 'WAY DOWN', font: 'display', fg: '#6e2c34' }); k.sign({ at: [6.8, 8.8, 0.95], rot: [0, 0, 180], size: [4.6, 4.6], icon: 'arrowU', fg: '#d8431f' }); k.sign({ at: [-3.6, 6.9, 0.95], size: [12.4, 1.7], text: 'keep one paw on the wall', font: 'hand', fg: '#6e2c34' }); });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 90 + s * (42 + i * 24); k.knock('cone', at(a, r + LIP + 4.4)); } // they stand where the road does not go
  notice(k, { at: at(42, R + 1), rot: 78, w: 8.6, posts: 2, tilt: -4, scale: 1.2, lines: [['OLD FAITHFUL', 1.4], ['next: on the last lap', 0.95]] });
  mole(k, { at: at(140, R - 2), rot: 80, arm: 'out', tool: 'flag', vest: '#ff7a3c', scale: 1.3 });
}
/** It clears its throat for two laps. On the third it means it: lumps of water come up the middle, one after the other, and the wall is the only dry place. */
export function throat(k: TrackKit, P: Pipe): void {
  const { x, z, r } = SHAFT, axis = (s: number): V3 => P.at(s, 0, r).at, len = P.length, late = (_t: number, c: { finalT: number }): boolean => c.finalT > 1;
  for (let i = 0; i < 4; i++) k.mover(`steam ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t * 0.16 + i / 4, 1), a = i * 2.1; p.set(x + Math.sin(a) * 4 * u, u > 0.97 ? -900 : -16 + 34 * u, z + Math.cos(a) * 4 * u); q.setFromAxisAngle(UP, a + u); }, build: () => { for (const [a, b, c, w] of [[0, 0, 0, 1], [2, 0.5, 0.7, 0.75], [-1.7, 0.3, 1, 0.7]]) k.ball((2.8 + (i % 3) * 0.6) * w, { mat: 'puff', at: [a, b, c], seg: 11, squash: 0.85 }); } });
  k.mover('geyser', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(x, c.finalT < 0 ? -900 : -172 - 190 * (1 - smooth(clamp01(c.finalT / 2.2))), z); q.setFromAxisAngle(UP, t * 1.6); }, build: () => k.lathe([[3.4, 0], [3.8, 60], [4.2, 130], [4.8, 172], [6, 196], [5, 200], [0, 199]], { mat: 'jet', sides: 20 }) });
  const N = 5, V = 46; for (let i = 0; i < N; i++) k.mover(`gulp ${i}`, { solid: false, castShadow: false, hazard: { kind: 'launch', radius: 4.6, when: late }, motion: (t, p, q, c) => { const s = len - mod(t * V + (i * len) / N, len); if (c.finalT < 1) { p.set(x, -900, z); return; } p.set(...axis(s)); q.setFromAxisAngle(UP, t * 2 + i); }, build: () => { for (const [a, b, c, w] of [[0, 0, 0, 1], [1.6, -2.4, 0.8, 0.8], [-1.4, -3.4, -0.6, 0.7], [0.2, -5.6, 0.3, 0.5]]) k.ball(4.4 * w, { mat: 'gulp', at: [a, b, c], seg: 12 }); } });
  // the museum's own hole: on loan from here, and connected
  k.mover('loan', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(LOAN.x, c.finalT < 0 ? -900 : FOSSIL.at(0).pos.y - 60 * (1 - smooth(clamp01((c.finalT - 1) / 2))), LOAN.z); q.setFromAxisAngle(UP, t * 2.2); }, build: () => { k.lathe([[1.4, 3.6], [1.9, 14], [2.5, 34], [3.4, 50], [4.6, 57], [3.4, 60], [0, 59]], { mat: 'jet', sides: 16 }); for (let i = 0; i < 6; i++) k.ball(2, { mat: 'puff', at: [Math.sin(i) * 3, 56 + (i % 2) * 2, Math.cos(i) * 3], seg: 9 }); for (let i = 0; i < 5; i++) k.ball(1.6, { mat: 'puff', at: [Math.sin(i * 1.26) * 3.4, 1, Math.cos(i * 1.26) * 3.4], seg: 9 }); } });
  k.lathe([[5.7, -17], [5.7, -1], [4.4, -1], [4.4, -17], [5.7, -17]], { mat: 'earth', at: [LOAN.x, 0, LOAN.z], sides: 18, solid: false }); k.deco(() => { for (const y of [-1.3, -16.9]) k.cyl(4.4, 0.1, { mat: 'nightlight', at: [LOAN.x, y, LOAN.z], rot: [180, 0, 0], sides: 18 }); }); // daylight at the end of it, and what of it reaches the museum
  k.lathe([[7, -0.6], [4.6, 0.8], [3.4, 1.1], [2.6, 0.3], [2.4, -2]], { mat: 'earth', at: [LOAN.x, 0, LOAN.z], sides: 20, solid: false }); k.deco(() => k.cyl(2.5, 0.05, { ...flat('#241828', [LOAN.x, 0.25, LOAN.z]), sides: 18 }));
}
