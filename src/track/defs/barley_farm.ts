// BARLEY THERE, part 5: the hill farm and the barley. A gate with a cat on it who counts sheep, a farm where everybody is up already, and a field through which the race goes.
import type { CatLook, Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { beside, flat, from, ground, LINE, SPUR, W } from './barley_plan.ts';

/** How many sheep of the old main road somebody has run over in the last lap, one after the other. Twelve of them have a bell of their own (barley_field). */
export const counted = (c: MotionContext): number => { let n = 0; if (c.fired) for (let i = 1; i <= 12; i++) if (c.fired[`sheep${i}`] !== undefined) n++; return n; };

// ------------------------------------------------------------------------------------------------------ counting sheep

const BEAT = 1.5, NAP = 5, ROUND = 11 * BEAT + NAP;
const NUMBERS = Array.from({ length: 13 }, (_, i) => ({ big: i ? String(i) : '...', small: 'SHEEP' })), ASLEEP = { big: 'zzZ', small: 'WHERE WAS I' }, DONE = { big: '12 !!', small: 'A NEW RECORD' };
/** The counter: a night cat with rings round the eyes. */
const COUNTER: CatLook = { size: 1, chonk: 1.15, legs: 0.95, head: 1.08, ears: 1, earFold: 0, snout: 1, tail: 1, tailFluff: 1, fluff: 0.35, coat: { pattern: 'solid', base: '#8d93b8', second: '#6f7499', belly: '#d9dcee', socks: '#d9dcee' }, eyes: { left: '#ffd76a', sleepy: 0.6 }, nose: '#c77f92', accessory: 'scarf', accessoryColor: '#5b7fd0', accessoryColor2: '#fff3dc' };

/** Sheep come out of one hut, leap over the gate and go into the other. He counts them, and never gets past eleven, because then he is asleep. `at` = the foot of the gate, `rot` = the way he and the board look. */
export function counting(k: TrackKit, at: V3, rot: number): void {
  const T: Hex = '#a5714c', run = 9.6; k.group({ at, rot }, () => {
    for (const s of [-1, 1]) { k.box(0.6, 3.6, 0.6, flat(T, [0, 0, s * 2.6], { id: 0.11 })); k.box(0.8, 0.3, 0.8, flat('#d8b088', [0, 3.6, s * 2.6], { id: 0.12 })); } for (const y of [0.7, 1.7, 2.7]) k.box(0.22, 0.42, 5, flat('#c98f62', [0, y, 0], { id: 0.13 })); k.box(0.2, 0.36, 5.3, flat('#b57c54', [0.02, 1.7, 0], { rot: [22, 0, 0], id: 0.14 }));
    for (const s of [-1, 1]) k.group({ at: [s * run, 0, 0], rot: s > 0 ? -90 : 90 }, () => { k.box(5, 3.6, 4.4, { mat: 'planks', at: [0, -0.4, -1.4], solid: false }); k.box(2.8, 2.7, 0.2, flat('#3a2b3f', [0, 0, 0.82], { solid: false, id: 0.15 })); k.prism(6, 2.2, 5.6, { mat: 'straw', at: [0, 3.1, -1.4], solid: false }); k.sign({ at: [0, 3.05, 1], size: [2.4, 0.8], text: s > 0 ? 'SHEEP' : 'ALSO SHEEP', fg: '#4a3b52', bg: '#fff0d8', border: '#4a3b52' }); });
    for (const x of [-4.4, 4.4]) k.box(0.4, 9.6, 0.4, flat(T, [x, -0.4, -3.4], { solid: false, id: 0.11 })); k.box(10.2, 4.6, 0.3, flat('#5a4038', [0, 5, -3.5], { solid: false, id: 0.16 })); k.box(11, 0.5, 1.1, flat('#d8b088', [0, 9.6, -3.4], { solid: false, id: 0.17 }));
    k.board({ at: [0, 7.3, -3.3], size: [9.4, 4], fg: '#fff3d0', bg: '#3f4a5c', small: '#ffd36a', words: (t, c) => (counted(c) >= 12 ? DONE : ((x) => (x < 11 * BEAT ? NUMBERS[Math.floor(x / BEAT) + 1] : ASLEEP))(F.ease(0, 1, t) * (((t % ROUND) + ROUND) % ROUND))) });
    k.star('counter', COUNTER, { at: [0, 3.9, 2.6], rot: 0, scale: 1.5, watch: false, act: (t, c) => (counted(c) >= 12 ? 'win' : (((t % ROUND) + ROUND) % ROUND) < 11 * BEAT ? 'sit' : 'sleep') });
  });
  const p = at, a = rot * Math.PI / 180, ax = Math.cos(a), az = -Math.sin(a); // along the way the sheep run
  for (let i = 0; i < 3; i++) k.mover(`counted${i}`, { solid: false, build: () => k.place('sheep', { at: [0, 0, 0] }), motion: (t, pos, q) => {
    const x = (((t % ROUND) + ROUND) % ROUND) / BEAT - 0.5, n = Math.floor((x - i) / 3) * 3 + i, u = n >= 0 && n < 11 ? (x - n) / 1 : -9, s = run - 0.5 - u * run * 0.72; // one leaps on every beat, each of the three on every third
    if (u < 0 || s < -run) { pos.set(0, -9000, 0); return; } const hop = Math.max(0, 1 - (s / 5) ** 2) * 4.6 + 0.35 * Math.abs(Math.sin(s * 1.1)); pos.set(p[0] + ax * s, p[1] + hop, p[2] + az * s); const y = Math.atan2(-ax, -az); q.set(0, Math.sin(y / 2), 0, Math.cos(y / 2)); } });
}

// ----------------------------------------------------------------------------------------------------------- the farm

/** Two posts, a beam with the name of the place on it, and a line to cross. `yaw` = the way one runs through. */
export function gate(k: TrackKit, at: V3, yaw: number, name: string, below: string): void {
  k.box(18, 0.05, 3.4, { mat: 'checks', at: [at[0], at[1] + 0.03, at[2]], rot: yaw, solid: false }); k.group({ at, rot: yaw }, () => {
    for (const s of [-1, 1]) { k.cyl(0.85, 13.4, { mat: 'wood', at: [s * 10.6, -1, 0], sides: 9, r2: 0.7 }); k.box(3, 0.9, 3, { mat: 'stone', at: [s * 10.6, -0.7, 0] }); k.tube([[s * 10.4, 8.6, 0], [s * 7, 11.4, 0]], 0.36, { mat: 'wood', sides: 6, solid: false }); k.place('churn', { at: [s * 12.9, 0, -1.4], solid: false }); k.place('block', { at: [s * 13, 0, 1.8], rot: 20 * s, solid: false }); }
    k.box(24, 1.1, 1.1, { mat: 'wood', at: [0, 11.6, 0], solid: false }); k.box(15, 3.6, 0.4, flat('#4b6b3c', [0, 12.5, 0], { solid: false })); k.sign({ at: [0, 14.3, -0.24], rot: 180, size: [14.4, 3.1], text: name, fg: '#fff3d0', bg: '#4b6b3c', border: '#ffd877' }); k.sign({ at: [0, 11, -0.62], rot: 180, size: [8.6, 1.2], text: below, fg: '#5a3a2c', bg: '#f7dba6', border: '#5a3a2c' });
    k.sign({ at: [0, 14.3, 0.24], size: [14.4, 3.1], text: 'COME BACK SOON', fg: '#fff3d0', bg: '#4b6b3c', border: '#ffd877' });
  });
}

/** House, hens, bales, tractor. `wall` = the low one on the side of the view. */
export function yard(k: TrackKit, wall = true, lit = 0.5): void {
  // the house, awake, with the cow who likes the view
  const hx = -124, hz = -44, hy = ground(hx, hz); S.house(k, [hx, hy, hz], { rot: 180, w: 26, d: 17, base: 2, scale: 0.5, floors: 2, roof: 'gable', ridge: 'x', color: '#fff0d8', roofColor: '#d0784a', timber: true, mural: false, lit, seed: 3 });
  k.place('cow2', { at: [hx + 6, hy + 19.6, hz], rot: 100, scale: 1, solid: false }); k.sign({ at: [hx - 7.6, hy + 9.4, hz - 8.8], rot: 180, size: [6.4, 1.8], text: 'NO COWS\nON THE ROOF', fg: '#fff3d0', bg: '#a8473c', border: '#fff3d0' });
  k.deco(() => { S.washingLine(k, [hx + 16, hy + 7, hz - 4], [hx + 34, hy + 6.4, hz + 2], { scale: 0.42, seed: 4 }); for (const x of [16, 34]) k.cyl(0.25, 7.6, flat('#8a6248', [hx + x, hy - 0.5, hz + (x > 20 ? 2 : -4)], { sides: 6 })); });
  const at = (x: number, z: number): V3 => [x, ground(x, z), z]; for (const [x, z, r, m] of [[-108, -58, 30, 'hen'], [-104, -56, 200, 'hen2'], [-101, -60.4, 80, 'hen'], [-136, -60, 140, 'hen2'], [-83, -60, -60, 'hen'], [-80, -62, 20, 'hen2']] as const) k.place(m, { at: at(x, z), rot: r, scale: 1.25, solid: false });
  for (const [x, z, r] of [[-98, -48, 20], [-93.4, -46, 60], [-95.6, -51, 100]] as const) k.place('bale', { at: at(x, z), rot: r, solid: false }); k.place('bale', { at: [-95.6, ground(-95.6, -48) + 4.1, -48], rot: 30, solid: false });
  S.barrel(k, at(-139, -61), { scale: 0.42 }); N.wheelbarrow(k, at(-112, -61.5), { scale: 0.4, rot: 50, load: 'pumpkins' }); N.tree(k, at(-146, -36), { scale: 0.52, seed: 2 }); N.tree(k, at(-86, -30), { scale: 0.5, seed: 0 }); N.tree(k, at(-104, -28), { scale: 0.44, seed: 1 });
  // milk for the cable, and a tractor that has been asleep since Tuesday
  tractor(k, at(-74, -56), -30);
  // a low wall on the side of the view, with whoever has nothing to do sitting on it
  if (wall) for (let x = -138; x < -96; x += 7) { const z = -87.4, y = ground(x, z); k.box(7.2, 2.4 + 0.2 * Math.sin(x), 1.5, { mat: 'stone', at: [x, y - 0.8, z], rot: 1.6 * Math.sin(x * 3) }); if (Math.floor(x) % 3 === 0) k.spectator([x, y + 1.62, z], 20 + 30 * Math.sin(x)); }
}

/** An old tractor, 7 long. */
export function tractor(k: TrackKit, at: V3, rot: number, body: Hex = '#d8503f'): void {
  k.group({ at, rot }, () => { k.box(2.3, 1.7, 3.6, { mat: 'gloss', tint: body, at: [0, 1.5, 1.5], round: 0.3 }); k.box(3, 0.5, 3, { mat: 'gloss', tint: body, at: [0, 1.6, -1.6] }); k.box(2.2, 0.4, 0.2, flat('#fff3d0', [0, 2.2, 3.32], { solid: false })); for (const s of [-1, 1]) { k.torus(1.45, 0.55, { mat: 'flat', tint: '#3d3448', at: [s * 1.95, 2, -1.6], rot: [0, 0, 90], seg: 16, sides: 7 }); k.cyl(0.9, 0.4, { mat: 'gloss', tint: '#ffd24a', at: [s * 1.75, 2, -1.6], rot: [0, 0, s * -90], sides: 12, solid: false }); k.torus(0.72, 0.34, { mat: 'flat', tint: '#3d3448', at: [s * 1.4, 1.05, 2.4], rot: [0, 0, 90], seg: 12, sides: 6 }); k.ball(0.3, { mat: 'glow', tint: '#fff0b0', at: [s * 0.75, 2.7, 3.3], solid: false, seg: 8 }); }
    k.cyl(0.16, 2.2, { mat: 'gloss', tint: '#8f94a8', at: [0.6, 3.1, 1.8], sides: 6, solid: false }); k.torus(0.55, 0.09, { mat: 'flat', tint: '#3d3448', at: [0, 3.3, -0.4], rot: [60, 0, 0], seg: 12, sides: 4, solid: false }); k.box(1.4, 0.3, 1.2, flat('#4a3b52', [0, 2.2, -1.8])); }); k.spectator(from(at, rot, -1.8, 0, 2.5), rot, { pose: 'sleep' });
}

// ---------------------------------------------------------------------------------------------------------- the barley

/** Barley stands along both sides of the road between `s0` and `s1`: a wall of it, and single ears in front. */
export function standing(k: TrackKit, road: Road, s0: number, s1: number, side: 1 | -1, o: { deep?: number; every?: number } = {}): void {
  const deep = o.deep ?? 6, near = W + 1.4, frames = road.frames.filter((f, i) => f.s >= s0 && f.s <= s1 && i % 3 === 0); const y = (f: (typeof frames)[number], x: number): number => ground(f.pos.x + f.right.x * x * side, f.pos.z + f.right.z * x * side) - f.pos.y;
  k.sweep(frames.map((f): { p: V3 } => ({ p: [f.pos.x, f.pos.y, f.pos.z] })), (f) => { const p: [number, number][] = [[near, y(f, near) - 0.4], [near + 0.35, y(f, near) + 1.75], [near + deep * 0.5, y(f, near + deep * 0.5) + 2.15], [near + deep, y(f, near + deep) + 1.7], [near + deep + 0.3, y(f, near + deep) - 0.6]]; return side > 0 ? p : p.map(([a, b]): [number, number] => [-a, b]).reverse(); }, { mat: 'grain', smooth: false, solid: false });
  k.deco(() => { const e = o.every ?? 2.1; let n = 0; for (let s = s0 + 1; s < s1 - 1; s += e) { const [p, yaw] = beside(road, s, side * (near + 0.1 + 0.5 * Math.sin(s * 7.3))); k.place('ears', { at: p, rot: yaw + 70 * Math.sin(s * 3.7), scale: 1.05 + 0.18 * Math.sin(s * 5.1), tint: n % 5 ? 1 : 1.12 }); if (n++ % 2) { const [q] = beside(road, s, side * (near + 2.4 + Math.sin(s * 2.3))); k.place('ears', { at: [q[0], q[1] + 0.75, q[2]], rot: s * 40, scale: 1.1 }); } } });
}

/** Where barley stands in the road: from, to (counted from the beginning of the road, 60 before the line), from and to across it (+ = right), and the lap by which it has been trodden flat. */
const PATCHES = [[112, 134, 2.6, 8.4, 2], [152, 172, -8.4, -2.4, 2], [184, 204, 2.6, 8.4, 3], [220, 240, -8.4, -2.4, 3]] as const;

/** Whatever has been trodden flat stays flat: the first lap goes round these, the second through half of them, the last one straight. */
function trodden(k: TrackKit, road: Road): void {
  for (const [i, [s0, s1, a, b, lap]] of PATCHES.entries()) {
    const frames = road.frames.filter((f) => f.s >= s0 && f.s <= s1), P = (s: number, x: number, y = 0): V3 => { const [p] = beside(road, s, x, y); return p; };
    const m = (a + b) / 2, half = (b - a) / 2; k.add(G.sweep(frames.map((f) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, 0.04) })), (f) => { const w = half * Math.min(1, 0.12 + 1.1 * Math.sqrt(Math.sin((Math.PI * (f.s - s0)) / (s1 - s0 + 0.5)))) * (1 + 0.09 * Math.sin(f.s * 2.9)); return [[m - w, 0], [m + w, 0]]; }, {}), { mat: 'trodden', only: 'visual' });
    k.deco(() => { for (let n = 0; n < 9; n++) { const s = s0 + 2 + (n * (s1 - s0 - 4)) / 8; k.place('ears', { at: P(s, m + half * 0.95 * Math.sin(n * 2.6), 0.14), rot: [86, n * 97, 0], scale: 0.9 }); } }); // what lies flat already
    k.mover(`standing${i}`, { castShadow: false, motion: (_t, p, _q, c) => { p.set(0, c.leaderLap >= lap || (lap === 3 && c.finalT >= 0) ? -4 : 0, 0); }, build: () => {
      k.add(strip(frames, a, b), { mat: 'trodden', surf: 'soft', only: 'collision' });
      for (let s = s0 + 0.8, n = 0; s < s1; s += 1.5) for (let x = a + 0.7; x < b; x += 1.7, n++) { const q = P(s + 0.6 * Math.sin(n * 2.7), x + 0.5 * Math.sin(n * 4.1)); k.place('ears', { at: q, rot: n * 77, scale: 0.92 + 0.14 * Math.sin(n * 1.7), solid: false }); }
    } });
  }
}
const strip = (frames: G.Frame[], a: number, b: number): G.Shape => G.sweep(frames.map((f) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, 0.1) })), [[a, 0], [b, 0]], {});

export function farm(k: TrackKit, road: Road): void {
  counting(k, [SPUR.at[0], ground(SPUR.at[0], SPUR.at[1]) + 0.1, SPUR.at[1]], -90); gate(k, LINE, 90, 'BARLEY THERE', 'POPULATION 42 (31 ARE SHEEP)'); yard(k);
  const L = road.length, at = (s: number): number => s + 60; // the road begins 60 before the line
  standing(k, road, at(40), L - 33, 1); standing(k, road, at(86), L - 6, -1, { deep: 3.4 });
  trodden(k, road);
  // whoever comes to the edge ought to know what is below: a wagon, allegedly
  const [s, y] = beside(road, L - 27, 12.6); k.group({ at: [s[0], s[1], s[2]], rot: y + 180 }, () => { k.cyl(0.24, 6, flat('#8a6248', [0, -0.6, 0], { sides: 7 })); k.sign({ at: [0, 4.4, 0.3], size: [6.4, 2.4], text: 'HAY WAGON BELOW', fg: '#5a3a2c', bg: '#f7dba6', border: '#5a3a2c', double: true }); k.sign({ at: [0, 2.6, 0.3], size: [4.6, 1.1], text: 'BELIEVE IT', fg: '#fff3d0', bg: '#a8473c', border: '#fff3d0', double: true }); });
}
