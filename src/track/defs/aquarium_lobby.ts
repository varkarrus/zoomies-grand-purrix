// MIDNIGHT AQUARIUM: the great hall's finery, by the same architect who did the opera house and was never paid. Nothing in here stands on or near the road.
import { Euler, Matrix4, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as S from '../props/street.ts';
import * as N from '../props/nature.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { HALL, plate } from './aquarium_halls.ts';
import { turn } from './aquarium_life.ts';

const RAD = Math.PI / 180, TAU = Math.PI * 2, FREE = { solid: false }, BRASS: Hex = '#e8ac45', OLD: Hex = '#b9822f';
type P2 = [number, number];
/** Builds against a side wall: local x runs along it, z points into the hall. */
const against = (k: TrackKit, s: number, z: number, y: number, fn: () => void): void => k.group({ at: [s * HALL.x, y, z], rot: s > 0 ? -90 : 90 }, fn);

// -------------------------------------------------------------------------------------------------------- architecture

/** A brass seahorse, balancing a lamp on its nose. Stands out from the wall like a bracket, nose to +z. */
function seahorse(k: TrackKit): void {
  const b = shine(BRASS, undefined, FREE), P = (a: P2[]): V3[] => a.map(([z, y]) => [0, y, z]);
  k.tube(P([[0.1, 5.5], [-0.55, 4.7], [-0.45, 3.8], [0.15, 2.9], [0.1, 1.8], [-0.35, 0.9], [-0.25, 0], [0.5, -0.5], [1.15, -0.1], [1, 0.55], [0.5, 0.5]]), (v) => (v < 0.36 ? 0.4 + 0.45 * Math.sin((v / 0.36) * 2.2) : Math.max(0.1, 0.79 - (v - 0.36) * 1.15)), { ...b, sides: 7, step: 0.7 });
  k.ball(0.72, { ...b, at: [0, 5.6, 0.25], scale: [0.8, 0.9, 1.1], seg: 10 }); k.tube(P([[0.7, 5.5], [1.5, 5.75], [2.1, 6.1]]), (v) => 0.3 - 0.06 * v, { ...b, sides: 7 }); k.cyl(0.36, 0.2, { ...b, at: [0, 6.05, 2.1], sides: 8 });
  for (let i = 0; i < 4; i++) k.cone(0.2, 0.8, { ...b, at: [0, 6.05 - i * 0.18, 0.2 - i * 0.28], rot: [-i * 24, 0, 0], sides: 5 }); for (let i = 0; i < 5; i++) k.box(0.12, 0.8, 0.22, { ...b, at: [0, 2.5 + i * 0.32, -0.75 - 0.3 * Math.sin(i * 0.8)], rot: [-70 + i * 18, 0, 0] });
  for (const q of [-1, 1]) k.ball(0.2, { mat: 'eye', at: [q * 0.5, 5.75, 0.5], seg: 8, solid: false }); k.ball(1.35, lamp('#d8f4ff', [0, 7.5, 2.1], { seg: 10 })); k.torus(0.55, 0.12, { ...b, at: [0, 6.24, 2.1], seg: 10, sides: 5 }); k.box(0.5, 0.5, 2, { ...b, at: [0, 2.6, -1.6] });
}
/** Half a scallop, opening upward. */
export function shell(k: TrackKit): void { for (let i = -4; i <= 4; i++) { const a = i * 19, l = 5.4 - Math.abs(i) * 0.24; k.ball(1, { ...shine(i % 2 ? BRASS : '#ffe2a6', [Math.sin(a * RAD) * l * 0.5, 0.4 + Math.cos(a * RAD) * l * 0.5, 0.5], { rot: [14, 0, -a], ...FREE }), scale: [0.86, l * 0.54, 0.5], seg: 6 }); } k.ball(1, { ...shine(OLD, [0, 0.2, 0.4], FREE), scale: [1.7, 0.7, 0.8], seg: 8 }); }

export function lobby(k: TrackKit): void {
  const { x: X, z0, z1, h: H } = HALL; k.prop('seahorse', () => seahorse(k)); k.prop('shell', () => shell(k));
  k.deco(() => {
    for (const s of [-1, 1]) for (const z of [-56, -32, -8, 16, 40, 64]) { if (s > 0 && z === -32) continue; against(k, s, z, 0, () => {
      k.box(4.6, 3.3, 3.6, flat('#123256', [0, 0, 0.6])); k.box(5, 0.4, 4, shine(BRASS, [0, 3.3, 0.6])); k.cyl(1.75, 38, { ...flat('#1f4a7c', [0, 3.7, 0.7], { grad: 0.25 }), r2: 1.5, sides: 12, flat: true }); for (const y of [4, 16.8, 19.4, 40.6]) k.torus(1.85, 0.22, { ...shine(BRASS, [0, y, 0.7]), seg: 16, sides: 5 });
      k.place('seahorse', { at: [0, 8.4, 4.2], solid: false }); k.place('shell', { at: [0, 41, 1.4], solid: false }); k.tube([[0, 45, 1.2], [0, 51, 3], [0, 56.4, 7.6], [0, 60, 15]], 0.7, { ...flat('#1f4a7c'), sides: 6, step: 2.4 }); }); }
    // the roof: arched iron, like the inside of a very large umbrella
    for (let i = 0; i < 11; i++) { const z = z0 + 6 + i * 14.2; k.box(X * 2, 1.2, 0.8, flat('#173a63', [0, H - 1.4, z])); k.tube([[-X, 47, z], [-42, 54.5, z], [-33, 58.4, z], [-17, 60.2, z], [0, 60.6, z], [17, 60.2, z], [33, 58.4, z], [42, 54.5, z], [X, 47, z]], 0.45, { ...flat('#2a5b8e'), sides: 5, step: 5 }); for (const q of [-1, 1]) k.torus(1.5, 0.3, { ...shine(BRASS, [q * 38.4, 58, z], { rot: [90, 0, 0] }), seg: 14, sides: 5 }); }
    for (const x of [-16, 16]) k.box(1, 1.2, z1 - z0, flat('#173a63', [x, H - 2.6, (z0 + z1) / 2]));
    // handrail under the tanks, polished by generations of noses
    for (const s of [-1, 1]) for (const [a, b] of s < 0 ? [[z0 + 38, 86]] : [[-12, 86]] as P2[]) k.tube([[s * (X - 1.1), 3.9, a], [s * (X - 1.1), 3.9, b]], 0.2, { ...shine(BRASS), sides: 6, straight: true, step: 99 });
  });
  shoalRound(k); clock(k); theatre(k); furniture(k);
}

// ------------------------------------------------------------------------------------------------------ things that move

const FISH: P2[] = [[1.12, 0.2], [0.62, 0.62], [-0.2, 0.6], [-0.74, 0.17], [-1.42, 0.78], [-1.2, 0], [-1.42, -0.78], [-0.74, -0.17], [-0.2, -0.6], [0.62, -0.62], [1.12, -0.2]];
const X3 = new Vector3(), Y3 = new Vector3(), Z3 = new Vector3(), M4 = new Matrix4(), E3 = new Euler();
/** Rotation for a flat fish: nose (its +x) along `go`, back along `up`. */
function noseUp(go: V3, up: V3): V3 { X3.set(...go).normalize(); Z3.crossVectors(X3, Y3.set(...up)).normalize(); Y3.crossVectors(Z3, X3); E3.setFromRotationMatrix(M4.makeBasis(X3, Y3, Z3), 'YXZ'); return [E3.x / RAD, E3.y / RAD, E3.z / RAD]; }
/** Two hundred paper fish, folded by every school in town, swirl round the whale: what he would have had for lunch. Never closer than 15 to his middle: that is where we run. */
function shoalRound(k: TrackKit): void {
  const g = new Rng('paper fish'), axis = new Vector3(0, 0, 1), hues: Hex[] = ['#ffc45c', '#ff9a5c', '#ff7f7f', '#ff86bd', '#c99bff', '#8fb4ff', '#6fe3e0', '#fff1d6'];
  k.mover('paper shoal', { solid: false, motion: (t, p, q) => { p.set(0, 31.5, 0); q.setFromAxisAngle(axis, t * 0.24); }, build: () => {
    for (let i = 0; i < 210; i++) { const u = i / 210, lane = i % 3, a = (lane / 3 + u * 1.9 + g.range(-0.045, 0.045)) * TAU, r = 16.6 + g.range(-1, 1.6), z = 30 - 86 * u + g.range(-2, 2), s = g.range(0.75, 1.25); const up: V3 = [Math.cos(a), Math.sin(a), 0], go: V3 = [-Math.sin(a), Math.cos(a), -0.35];
      k.add(G.extrude(FISH.map(([x, y]): P2 => [x * s, y * s]), 0.12), shine(hues[(Math.floor(u * 7.99) + (g.chance(0.25) ? 1 : 0)) % 8], [up[0] * r, up[1] * r, z], { rot: noseUp(go, up), ...FREE })); }
  } });
}
/** The clock over the balcony stairs. It has said five to midnight for years; when the last lap begins it strikes. */
function clock(k: TrackKit): void {
  const at: V3 = [-31, 45.6, HALL.z1 - 0.2]; k.group({ at, rot: 180 }, () => k.deco(() => {
    k.cyl(8.6, 0.6, { ...lamp('#f2dca6', [0, 0, 0], { rot: [90, 0, 0] }), sides: 36 }); k.torus(8.9, 0.85, { ...shine(BRASS, [0, 0, 0.3], { rot: [90, 0, 0] }), seg: 36, sides: 8 }); k.torus(6.3, 0.12, { ...flat(OLD, [0, 0, 0.62], { rot: [90, 0, 0] }), seg: 32, sides: 4 });
    for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; if (i % 3) k.sign({ at: [Math.sin(a) * 7.4, Math.cos(a) * 7.4, 0.68], rot: [0, 0, -i * 30], size: [1.5, 1.5], icon: 'fish', fg: '#3a2c4a' }); else k.sign({ at: [Math.sin(a) * 7.2, Math.cos(a) * 7.2, 0.68], size: [2.8, 2.2], text: ['XII', 'III', 'VI', 'IX'][i / 3], fg: '#2a1f3d', font: 'serif' }); }
    for (let i = 0; i < 9; i++) { const a = (-60 + i * 15) * RAD; k.cone(0.55, 2.6 - Math.abs(i - 4) * 0.22, { ...shine(i % 2 ? BRASS : '#ffe2a6', [Math.sin(a) * 9.6, Math.cos(a) * 9.6, 0.1], { rot: [0, 0, -a / RAD] }), sides: 4 }); }
    k.sign({ at: [0, -3.4, 0.68], size: [5.4, 1.5], text: 'TOO LATE', fg: '#7a4b3a', font: 'serif' });
  }));
  const hand = (l: number): void => { k.box(0.34, l, 0.16, flat('#1b1430')); for (let i = 0; i < 4; i++) k.box(1.9 - i * 0.36, 0.26, 0.16, flat('#1b1430', [0, l * (0.34 + i * 0.13), 0])); k.cone(0.66, 1.2, { ...flat('#1b1430', [0, l - 0.3, 0.05], { scale: [1, 1, 0.3] }), sides: 4 }); k.extrude([[0, 0.3], [0.9, -0.8], [0, -0.35], [-0.9, -0.8]], 0.16, flat('#1b1430')); };
  for (const [name, l, before, z] of [['clock minute', 6, -30, 0.95], ['clock hour', 4, -2.5, 0.75]] as [string, number, number, number][]) k.mover(name, { solid: false, motion: (t, p, q, c) => { const T = c.finalT, u = T <= 0 ? 0 : 1 - Math.exp(-T * 3) * Math.cos(T * 8), tick = Math.max(0, Math.sin(t * TAU)) ** 12 * 1.2; p.set(at[0], at[1], at[2] - z); turn(q, 0, 180, -(before * (1 - u) + (T <= 0 ? tick : 0))); }, build: () => hand(l) });
}

/** Players for the painted sea: a galley with a fine crew, and somebody the fishermen never mention. They ride the painted waves. */
function theatre(k: TrackKit): void {
  const S1 = -1, wave = (t: number, i: number): number => 1.9 * Math.sin(t * 0.32 + i * 2.4);
  k.mover('toy ship', { solid: false, motion: (t, p, q) => { p.set(S1 * (HALL.x - 1), 41.4 + 0.5 * Math.sin(t * 0.5), 26 + 2.4 * wave(t, 0)); turn(q, 0, 90, 5 * Math.sin(t * 0.5 + 0.8)); }, build: () => {
    k.extrude([[-6.4, 2.2], [-5, -1], [4.6, -1], [7, 3], [5.2, 2], [-4.8, 1.5]], 0.5, shine(BRASS)); k.extrude([[-5.6, 0.8], [5.6, 1.4], [5.4, 0.9], [-5.4, 0.3]], 0.6, flat(C.red)); for (const [x, h] of [[-2.6, 7.4], [1.8, 9]] as P2[]) { k.box(0.3, h, 0.3, shine(OLD, [x, 1, 0])); k.extrude([[-2.1, 0], [2.1, 0], [1.6, h * 0.62], [-1.6, h * 0.62]], 0.3, flat('#fff0d2', [x + 0.4, 2.6, 0.1])); k.extrude([[0, 0], [2.4, 0.5], [0, 1]], 0.2, flat(C.coral, [x, h + 0.8, 0])); }
    k.sign({ at: [2.2, 5.6, 0.32], size: [2.6, 2.6], icon: 'cat', fg: '#c0503f' }); for (const x of [-4, 4.4]) { k.ball(0.6, flat('#2a2238', [x, 2.6, 0.1], { seg: 8 })); for (const q of [-1, 1]) k.cone(0.22, 0.45, { ...flat('#2a2238', [x + q * 0.34, 3, 0.1]), sides: 4 }); }
  } });
  k.mover('sea serpent', { solid: false, motion: (t, p, q) => { p.set(HALL.x - 1, 38.2 + 0.7 * Math.sin(t * 0.4), 34 - 2.4 * wave(t, 1)); turn(q, 0, -90, 0); }, build: () => {
    const g = '#3f9f86', back = (x: number, r: number): void => { k.torus(r, r * 0.36, { ...shine(g, [x, 0, 0], { rot: [90, 0, 0] }), seg: 18, sides: 8 }); for (let i = -2; i <= 2; i++) k.cone(0.5, 1.3, { ...shine(C.gold, [x + Math.sin(i * 0.5) * r * 1.32, Math.cos(i * 0.5) * r * 1.32, 0], { rot: [0, 0, -i * 28] }), sides: 4 }); };
    back(6.6, 3); back(-0.6, 3.6); k.tube([[-8.4, -3, 0], [-8, 2, 0], [-8.8, 7, 0], [-10.4, 10.2, 0]], (v) => 1.6 - 0.5 * v, { ...shine(g), sides: 9, step: 1.2 }); k.ball(2, { ...shine(g, [-11.4, 11.2, 0.2]), scale: [1.15, 0.9, 0.9], seg: 14 }); for (const q of [-1, 1]) { k.cone(0.7, 1.5, { ...shine(g, [-11.2 + q * 1.1, 12.3, 0], { rot: [0, 0, q * -14] }), sides: 4 }); k.ball(0.5, { mat: 'eye', at: [-11.7 + q * 0.78, 11.6, 1.5], seg: 12 }); for (const y of [-0.15, 0.25]) k.tube([[-11.6 + q * 0.7, 10.8 + y, 1.6], [-11.6 + q * 2.9, 10.7 + y * 3, 1.5]], 0.06, { ...flat(C.cream), sides: 4, straight: true }); } k.ball(0.28, flat('#ffb0b0', [-11.7, 11.1, 2], { seg: 7 })); k.tube([[10.2, -2, 0], [11.4, 2.4, 0], [10.8, 5.2, 0], [12.4, 6.4, 0]], (v) => 1 - 0.6 * v, { ...shine(g), sides: 7, step: 1 });
  } });
}

// ----------------------------------------------------------------------------------------------------------- furniture

const post = (k: TrackKit): void => { k.cyl(0.62, 0.22, { ...shine(BRASS), sides: 12 }); k.cyl(0.13, 2.2, { ...shine(BRASS), sides: 7 }); k.ball(0.27, shine(BRASS, [0, 2.35, 0], { seg: 8 })); };

function furniture(k: TrackKit): void {
  k.prop('rope post', () => post(k)); k.knockKind('rope post', { radius: 0.4, height: 2.6, sound: 'metal', build: () => post(k) });
  const rope = (a: P2, b: P2): void => { k.tube([[a[0], 2.05, a[1]], [(a[0] + b[0]) / 2, 1.35, (a[1] + b[1]) / 2], [b[0], 2.05, b[1]]], 0.13, { ...flat('#c23a55'), sides: 5, step: 0.9, solid: false }); };
  k.deco(() => {
    // the queue for tickets, exactly as they left it. Its last member has not noticed yet
    const Q: P2[][] = [[[16, 6], [21, 6], [26, 6], [31, 6], [36, 6]], [[19, 10], [24, 10], [29, 10], [34, 10], [39, 10]], [[16, 14], [21, 14], [26, 14], [31, 14], [36, 14]]]; for (const row of Q) row.forEach((p, i) => { k.place('rope post', { at: [p[0], 0, p[1]] }); if (i) rope(row[i - 1], p); }); rope([36, 6], [39, 10]); rope([19, 10], [16, 14]);
    snail(k, [27.6, 0, 12.2], 76); k.group({ at: [14.6, 0, 9.4], rot: 200 }, () => { k.cyl(0.8, 0.3, { ...shine(BRASS), sides: 12 }); k.cyl(0.18, 4.6, { ...shine(BRASS), sides: 7 }); k.sign({ at: [0, 6, 0.1], size: [5.4, 3], text: 'QUEUE FROM HERE:\n3 HOURS', fg: C.ink, bg: C.cream, border: C.coral, shape: 'round', double: true }); });
    founder(k); submarine(k); faces(k); map(k);
    // whoever mopped here went home at six
    k.group({ at: [-33, 0, 31], rot: 65 }, () => { k.cyl(1.2, 1.9, { ...shine('#4f8fbf'), r2: 1.45, sides: 14, open: true }); k.cyl(1.36, 0.1, { ...flat('#bfe6ee', [0, 1.5, 0]), sides: 14 }); k.tube([[0.4, 0.8, 0], [2, 6.8, 0.6]], 0.12, { ...flat(C.wood), sides: 6, straight: true }); k.ball(0.7, flat('#e8e2d2', [0.35, 0.7, 0], { scale: [1.1, 0.7, 1.1], seg: 8 })); });
    for (const [x, z, a] of [[-28.6, 38, 150], [13.6, -56, 20]] as V3[]) k.group({ at: [x, 0, z], rot: a }, () => { for (const q of [-1, 1]) k.box(2.4, 3.5, 0.14, flat('#ffd23f', [0, -0.05, q * 0.62], { rot: [q * -20, 0, 0] })); k.sign({ at: [0, 2, 0.72], rot: [-20, 0, 0], size: [1.9, 2.4], text: 'CAUTION\nDRY FLOOR', fg: '#26304a' }); });
    for (const [x, z, y] of [[-42.6, 4, 90], [-42.6, 52, 90], [42.6, 52, -90]] as V3[]) S.bench(k, [x, 0, z], { rot: y, scale: 0.44 }); for (const [x, z] of [[-42.4, 17.6], [42.2, 66], [42.4, -58]] as P2[]) S.litterBin(k, [x, 0, z], { rot: x < 0 ? 90 : -90, scale: 0.42 });
    for (const [x, z, y] of [[-42.8, -44, 90], [-42.8, -38.6, 90]] as V3[]) S.vendingMachine(k, [x, 0, z], { rot: y, scale: 0.44, seed: z < -40 ? 0 : 1, text: z < -40 ? 'FLAKES' : 'PLANKTON' });
    for (const [x, z, y] of [[-41, 80, 0], [41, 80, 40], [-41.4, -60, 90], [41, -4, 200]] as V3[]) { k.cyl(1.7, 1.9, { ...shine('#c9573f', [x, 0, z]), r2: 2.1, sides: 14 }); k.torus(2.1, 0.22, { ...shine(BRASS, [x, 1.9, z]), seg: 18, sides: 5 }); N.palm(k, [x, 1.4, z], { rot: y, scale: 0.36, solid: false }); }
  });
  // a rope for the outside of the last corner. It has never held anybody
  for (let i = 0; i < 8; i++) { const a = (14 + i * 9.6) * RAD, r = 35.7; k.knock('rope post', [26 - r * Math.sin(a), 0, -16 - r * Math.cos(a)], { rot: 0 }); }
}

/** Next, please. */
function snail(k: TrackKit, at: V3, yaw: number): void {
  k.group({ at, rot: yaw }, () => { k.tube([[0, 0.35, -2.2], [0, 0.42, 0], [0, 0.5, 1.6], [0, 1.2, 2.5], [0, 1.9, 2.7]], (v) => 0.2 + 0.36 * Math.sin(Math.min(1, v * 1.5 + 0.1) * 1.5), { ...shine('#f1c9a4'), sides: 8, step: 0.6 }); k.torus(1.05, 0.72, { ...shine('#d8706b', [0, 1.9, -0.4], { rot: [0, 0, 90] }), seg: 18, sides: 9 }); k.torus(0.45, 0.6, { ...shine('#f3b56b', [0, 1.9, -0.4], { rot: [0, 0, 90], scale: [1, 1.25, 1] }), seg: 14, sides: 8 }); for (const q of [-1, 1]) { k.tube([[q * 0.2, 2, 2.8], [q * 0.5, 3, 3]], 0.09, { ...shine('#f1c9a4'), sides: 5, straight: true }); k.ball(0.32, { mat: 'eye', at: [q * 0.52, 3.15, 3.05], seg: 10 }); } k.sign({ at: [0.76, 1.2, 2.4], rot: 70, size: [1.4, 0.9], text: 'No. 2', fg: C.ink, bg: '#ffb4c8' }); });
}

/** The founder, in the suit he never came back in. */
function founder(k: TrackKit): void {
  const b = '#d99a3f', d = '#9a6a2c'; k.group({ at: [-33.5, 0, 68], rot: 158 }, () => {
    k.box(7.4, 1, 7.4, flat('#1a3f68')); k.box(6.2, 4.6, 6.2, flat('#24588a', [0, 1, 0], { grad: 0.3 })); k.box(7, 0.6, 7, shine(BRASS, [0, 5.6, 0])); plate(k, [0, 3.4, 3.16], 0, [5.6, 3.4], 'CAPT. BOLLARD\nFOUNDER, 1869\nCOULD NOT SWIM', C.gold, C.ink, { font: 'serif' });
    k.group({ at: [0, 6.2, 0] }, () => {
      for (const q of [-1, 1]) { k.cyl(0.95, 0.7, { ...shine(d, [q * 1.05, 0, 0.3]), r2: 0.8, sides: 10 }); k.cyl(0.78, 2.6, { ...shine(b, [q * 0.95, 0.6, 0]), sides: 10 }); k.tube(q > 0 ? [[1.5, 6, 0], [2.9, 5, 0.6], [2.5, 3.9, 1.8]] : [[-1.5, 6, 0], [-3.1, 6.6, 0.3], [-3.7, 8.8, 0.7]], 0.62, { ...shine(b), sides: 8 }); k.ball(0.75, shine(d, q > 0 ? [2.45, 3.8, 1.9] : [-3.75, 9.1, 0.75], { seg: 9 })); }
      k.ball(2.1, { ...shine(b, [0, 4.6, 0]), scale: [1, 1.1, 0.85], seg: 14 }); k.cyl(1.9, 0.7, { ...shine(d, [0, 6.3, 0]), r2: 1.6, sides: 16 }); k.ball(1.95, { ...shine(BRASS, [0, 8.2, 0]), seg: 18 }); for (const [x, z, r] of [[0, 1.7, 1.05], [1.7, 0, 0.7], [-1.7, 0, 0.7]] as V3[]) { k.torus(r, 0.2, { ...shine(d, [x, 8.3, z], { rot: x ? [0, 0, 90] : [90, 0, 0] }), seg: 16, sides: 6 }); } k.cyl(0.98, 0.2, { ...flat('#16294d', [0, 8.3, 1.72], { rot: [90, 0, 0] }), sides: 16 });
      for (const q of [-1, 1]) { k.ball(0.27, { mat: 'eye', at: [q * 0.38, 8.4, 1.9], seg: 10 }); k.cone(0.62, 1.3, { ...shine(BRASS, [q * 1.15, 9.6, 0], { rot: [0, 0, q * -24] }), sides: 5 }); } k.cyl(0.4, 0.5, { ...shine(d, [0, 10, -0.4]), sides: 8 }); k.box(1.5, 1.7, 1, shine(d, [0, 3.8, -1.9])); k.tube([[-3.75, 9.8, 0.75], [-3.75, 12.6, 0.75]], 0.1, { ...shine(d), sides: 5, straight: true }); k.group({ at: [-3.75, 12.8, 0.75], rot: [0, -20, 0] }, () => k.sign({ at: [0, 0.9, 0], size: [2.6, 2.2], icon: 'fish', fg: '#ffe2a6', double: true }));
    });
  });
}

/** A ride for one kitten and one fish (coin). It never quite stops. */
function submarine(k: TrackKit): void {
  const at: V3 = [31, 0, -58]; k.group({ at, rot: 20 }, () => { k.cyl(3.4, 1.4, { ...shine('#d9414b'), sides: 20 }); k.cyl(0.6, 2.4, { ...shine(C.moon), sides: 10 }); k.box(1.5, 3.2, 1.2, shine(C.teal, [4.4, 0, 0.6])); k.sign({ at: [4.4, 2.4, 1.25], size: [1.3, 1.1], text: '1 FISH', fg: C.gold }); });
  k.mover('submarine ride', { solid: false, motion: (t, p, q) => { p.set(at[0], 4.6 + 0.25 * Math.sin(t * 2), at[2]); turn(q, 9 * Math.sin(t * 1.3), 20, 6 * Math.sin(t * 0.9)); }, build: () => {
    k.ball(2.4, { ...shine('#ffc93d'), scale: [1, 1, 1.75], seg: 18 }); k.cyl(1.1, 1.7, { ...shine('#ffc93d', [0, 2, -0.2]), r2: 0.95, sides: 14 }); k.torus(1.06, 0.18, { ...shine(C.red, [0, 3.7, -0.2]), seg: 16, sides: 5 }); k.tube([[0.4, 3.4, 0.1], [0.4, 5.4, 0.1], [0.4, 5.6, 0.9]], 0.18, { ...shine(C.moon), sides: 6 }); for (const q of [-1, 1]) for (const z of [-1.7, 0.2, 2]) { k.torus(0.55, 0.13, { ...shine(C.red, [q * (2.38 - Math.abs(z) * 0.13), 0.3, z], { rot: [0, 0, 90] }), seg: 12, sides: 5 }); k.ball(0.5, { mat: 'eye', at: [q * (2.18 - Math.abs(z) * 0.13), 0.3, z], seg: 10 }); }
    for (let i = 0; i < 3; i++) k.group({ at: [0, 0, -4.3], rot: [0, 0, i * 120] }, () => k.box(0.5, 1.5, 0.16, shine(C.red, [0, 0.1, 0]))); for (const q of [-1, 1]) k.sign({ at: [q * 2.42, -0.92, 0], rot: [18, q * 90, 0], size: [2.8, 0.8], text: 'NAUTIPUSS', fg: C.navy });
  } });
}

/** Put your face here. Somebody has. */
function faces(k: TrackKit): void {
  k.group({ at: [38, 0, 72], rot: 205 }, () => {
    k.extrude([[-5, 0], [5, 0], [5, 7.4], [3.6, 8.8], [1, 8], [-1.4, 9.2], [-3.8, 8.4], [-5, 7]], 0.3, flat('#5fc6d6'), ); k.extrude([[-5, 0], [5, 0], [5, 2.2], [3, 1.5], [0.6, 2.3], [-2, 1.4], [-5, 2.1]], 0.1, flat('#f0d49a', [0, 0, 0.2]));
    // a mermaid and a pirate, both about to meet a cat
    k.extrude([[-3.4, 5.2], [-1.6, 5.2], [-1.3, 3.4], [-1.9, 2.2], [-0.9, 0.9], [-0.4, 1.6], [-0.2, 0.7], [-1.6, 0.5], [-2.9, 2.2], [-3.7, 3.4]], 0.1, flat('#46b98a', [0, 0, 0.26])); k.extrude([[1.2, 0.8], [3.8, 0.8], [4, 5.2], [1, 5.2]], 0.1, flat('#d9414b', [0, 0, 0.26])); k.extrude([[0.7, 7.3], [4.3, 7.3], [3.4, 8.3], [2.5, 8.7], [1.6, 8.3]], 0.1, flat('#26304a', [0, 0, 0.3])); k.sign({ at: [2.5, 7.8, 0.4], size: [0.9, 0.9], icon: 'skull', fg: C.cream });
    for (const [x, c] of [[-2.5, '#e8623f'], [2.5, '#7d5236']] as [number, Hex][]) { k.torus(1.05, 0.26, { ...flat(c, [x, 6.1, 0.3], { rot: [90, 0, 0] }), seg: 18, sides: 6 }); k.cyl(0.98, 0.06, { ...flat('#0d1b36', [x, 6.1, 0.18], { rot: [90, 0, 0] }), sides: 18 }); }
    k.ball(0.86, flat('#f39a4a', [-2.5, 6, 0.3], { seg: 14 })); for (const q of [-1, 1]) { k.cone(0.3, 0.6, { ...flat('#f39a4a', [-2.5 + q * 0.5, 6.7, 0.4]), sides: 4 }); k.ball(0.2, { mat: 'eye', at: [-2.5 + q * 0.32, 6.15, 1.05], seg: 9 }); } k.ball(0.13, flat('#ff8f9f', [-2.5, 5.85, 1.16], { seg: 6 })); k.sign({ at: [0.2, 0.9, 0.36], size: [6, 1], text: 'YOUR FACE HERE', fg: C.ink, font: 'hand' });
  });
}

/** A plan of the building, for those who still believe in plans. */
function map(k: TrackKit): void {
  k.group({ at: [-33.6, 0, -58], rot: 62 }, () => { for (const x of [-4.4, 4.4]) k.cyl(0.24, 8.8, { ...shine(BRASS, [x, 0, 0]), sides: 7 }); k.box(9.6, 6, 0.4, flat(C.ink, [0, 2.6, 0])); const line = (P: P2[], c: Hex, r = 0.22): void => { k.tube(P.map(([x, y]): V3 => [x, y, 0.3]), r, { ...flat(c), sides: 4, step: 0.6 }); }; line([[-3.6, 4], [-3.4, 6.6], [-1.6, 7.6], [0.6, 7], [0.4, 5.4], [-1, 4.9], [-0.4, 3.6], [1.8, 3.6], [3, 4.8], [2.6, 6.6], [3.9, 7.4]], '#58e6d6'); line([[-3.6, 4], [-2.2, 3.2], [0.8, 3.1], [3.7, 3.5], [3.9, 7.4]], C.coral, 0.16); k.sign({ at: [-2.5, 5.6, 0.32], size: [1.6, 1.4], icon: 'paw', fg: C.gold }); k.sign({ at: [1.2, 9.6, 0.1], size: [7.6, 1.8], text: 'YOU ARE HERE. WHY?', fg: C.ink, bg: C.gold, shape: 'round', double: true }); });
}
