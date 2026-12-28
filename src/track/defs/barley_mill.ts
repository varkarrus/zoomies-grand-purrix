// BARLEY THERE, part 11: the water. A mill race on arches right across the valley, four weirs, and at the end of it a wheel which lifts whoever arrives back up to the farm.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { flat, ground, LIFT, WHEEL } from './barley_plan.ts';

const STONE = 'arch', OAK: Hex = '#8f6040';

/** An aqueduct under a road that runs along x: piers from the ground, arches between them. `gap` = how far apart the piers stand. */
export function arches(k: TrackKit, road: Road, x0: number, x1: number, gap: number): void {
  const at = (x: number): { y: number; z: number } => { let b = road.frames[0]; for (const f of road.frames) if (Math.abs(f.pos.x - x) < Math.abs(b.pos.x - x)) b = f; return { y: b.pos.y, z: b.pos.z }; };
  const low = (x: number): number => Math.min(at(x).y, at(x + 3.5).y, at(x - 3.5).y), P: { x: number; top: number }[] = []; // under a weir the road falls within the width of a pier
  for (let x = x1, n = 0; x >= x0; x -= gap, n++) {
    const a = at(x), b = at(x - gap), top = Math.min(a.y, b.y) - 1.7, y0 = ground(x, a.z) - 2, r = (gap - 7) / 2, crown = Math.min(a.y, b.y) - 5; if (x > x1 - 1 || a.y - y0 > 8) k.box(7, low(x) - 1.62 - y0, 15, { mat: STONE, at: [x, y0, a.z] }); k.box(8.4, 1.6, 17, { mat: 'stone', at: [x, crown - r - 1.6, a.z], solid: false });
    if (x - gap < x0) break; const Q: [number, number][] = [[-r - 0.2, top]]; for (let i = 0; i <= 12; i++) { const t = Math.PI * (1 - i / 12); Q.push([r * Math.cos(t), crown - r + r * Math.sin(t)]); } Q.push([r + 0.2, top]); k.extrude(Q.reverse(), 13.6, { mat: STONE, at: [x - gap / 2, 0, (a.z + b.z) / 2], solid: false }); P.push({ x, top });
  }
  // what is between the arches and the road follows the road down the weirs, and stays under it: no brick may stand in the water
  const F = road.frames.filter((f, i) => i % 2 === 0 && f.pos.x <= x1 && f.pos.x >= P[P.length - 1].x - gap); k.sweep(F.map((f): { p: V3; up: V3 } => ({ p: [f.pos.x, f.pos.y, f.pos.z], up: [0, 1, 0] })), (f) => { const q = P.find((c) => f.pos.x <= c.x && f.pos.x >= c.x - gap) ?? P[0], d = q.top - 0.1 - f.pos.y; return [[6.75, -1.5], [6.75, Math.min(d, -1.55)], [-6.75, Math.min(d, -1.55)], [-6.75, -1.5]]; }, { mat: STONE, solid: false, smooth: false, caps: true });
}

/** Water in the race: a stream down the middle that helps, parapets with moss, reeds where it is slow, white water at the weirs. */
function race(k: TrackKit, road: Road): void {
  const F = road.frames.filter((f) => f.s > 22), V = (f: (typeof F)[number], x: number, y: number): V3 => [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x];
  k.add(G.sweep(F.map((f) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, 0.07) })), [[-8, 0], [8, 0]], {}), { mat: 'stream', surf: { type: 'road', push: [-3, 0, 0], foot: 'water' } });
  for (const s of [-1, 1]) { k.sweep(F.filter((f, i) => i % 3 === 0).map((f, i): { p: V3; w: number } => ({ p: [f.pos.x, f.pos.y, f.pos.z], w: i ? 1.5 : -0.1 })), (f) => (s > 0 ? [[8, -1], [8, f.w], [9.6, f.w], [9.6, -2]] : [[-9.6, -2], [-9.6, f.w], [-8, f.w], [-8, -1]]), { mat: 'stone', caps: true }); } // they rise out of the paving: with an open end, whoever ran along the edge ran on inside them
  for (let i = 1; i < F.length - 1; i++) { const drop = F[i - 1].tan.y < -0.25, was = i > 1 && F[i - 2].tan.y < -0.25; if (drop && !was) { let j = i; while (j < F.length - 1 && F[j].tan.y < -0.25) j++; weir(k, V(F[Math.max(0, i - 2)], 0, 0), V(F[Math.min(F.length - 1, j + 2)], 0, 0)); k.add(G.sweep(F.slice(Math.max(0, i - 1), j + 2).map((f) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, 0.12) })), [[-8, 0], [8, 0]], {}), { mat: 'foam', only: 'visual' }); i = j; } }
}

/** A railing on the parapet where the farm lies just below on the left: it looks like a short cut and is none. Above it nobody gets over either. */
export function rails(k: TrackKit, road: Road, x0: number, x1: number, side = 1): void {
  const F = road.frames.filter((f) => f.pos.x <= x0 && f.pos.x >= x1), P = (f: (typeof F)[number], y: number): V3 => [f.pos.x, f.pos.y + y, f.pos.z + 8.8 * side];
  k.deco(() => { for (let i = 0; i < F.length; i += 3) k.box(0.4, 3, 0.4, flat('#fff3dc', P(F[i], 1.4))); }); for (const y of [2.8, 4]) k.tube(F.filter((f, i) => i % 3 === 0).map((f) => P(f, y)), 0.16, { mat: 'flat', tint: '#fff3dc', sides: 5, straight: true, step: 20, solid: false });
  for (const [a, b] of [[1.4, 15], [15, 1.4]]) k.sweep(F.map((f): { p: V3 } => ({ p: [f.pos.x, f.pos.y, f.pos.z + 8.4 * side] })), [[0, a], [0, b]], { mat: 'stone', only: 'collision', surf: 'slick' });
}

/** A weir: foam down it and a gate over it, standing open. */
export function weir(k: TrackKit, a: V3, b: V3, dry = false): void {
  for (const s of [-1, 1]) { k.box(1.2, 11.4, 1.2, { mat: 'wood', at: [a[0] + 1, a[1] - 0.6, a[2] + s * 8.8] }); if (!dry) k.ball(1, { mat: 'foam', at: [b[0], b[1], b[2] + s * 4], scale: [2.2, 0.42, 2.7], seg: 14, solid: false }); } k.box(1, 1.2, 20, { mat: 'wood', at: [a[0] + 1, a[1] + 10, a[2]], solid: false }); k.box(0.6, 3, 15.4, { mat: 'planks', at: [a[0] + 1, a[1] + 7.4, a[2]], solid: false }); k.cyl(0.9, 0.3, flat('#4a3b52', [a[0] + 0.2, a[1] + 11.4, a[2] + 3], { rot: [0, 0, 90], sides: 10, solid: false }));
}

/** The wheel, with a cow on one of the paddles. `turn` = radians a second: the water runs to the west and takes its foot along; below 0 it turns the other way. `treads` = flat steps instead of the paddles: whoever runs down the inside and the camera behind see past them. */
export function wheel(k: TrackKit, turn = 0.8, treads = false): void {
  const [wx, wy, wz] = WHEEL.at, R = WHEEL.r, paddles = 12;
  k.mover('wheel', { solid: false, motion: (t, p, q) => { p.set(wx, wy, wz); const a = -t * turn; q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => {
    for (const s of [-1, 1]) { k.torus(R, 0.5, { mat: 'wood', at: [0, 0, s * 4.6], rot: [90, 0, 0], seg: 30, sides: 5 }); k.torus(R * 0.55, 0.36, { mat: 'wood', at: [0, 0, s * 4.6], rot: [90, 0, 0], seg: 20, sides: 5 }); for (let i = 0; i < paddles / 2; i++) k.box(0.7, 2 * R, 0.5, { mat: 'wood', at: [0, 0, s * 4.6], rot: [0, 0, (i * 360) / paddles], solid: false }); }
    for (let i = 0; i < paddles; i++) { const a = (i / paddles) * Math.PI * 2; k.group({ at: [R * Math.sin(a), R * Math.cos(a), 0], rot: [0, 0, (-a * 180) / Math.PI] }, () => (treads ? k.box(1.5, 0.45, 8.86, { mat: 'wood', at: [0, 0.1, 0] }) : k.box(0.45, 3.6, 8.86, { mat: 'wood', at: [0, -1.2, 0] }))); // paddles and nothing between them: whoever is inside sees out, and so does the camera
    } k.cyl(1.4, 13, { mat: 'wood', at: [0, 0, -6.5], rot: [90, 0, 0], sides: 10 });
  } });
  k.mover('rider', { solid: false, motion: (t, p) => { const a = -t * turn; p.set(wx - (R + 0.6) * Math.sin(a), wy + (R + 0.6) * Math.cos(a), wz); }, build: () => { k.place('cow', { at: [0, 0, 0], rot: 30, scale: 0.8 }); } });
}

/** The mill: a house, a wheel that turns all by itself, and a cow on top of one of the paddles who has understood what it is for. */
export function mill(k: TrackKit): void {
  const [wx, wy, wz] = WHEEL.at;
  k.zone('cannon', [-146, 49, -104], [10, 9, 22], { path: LIFT, power: 1.9 });
  wheel(k);
  // the house beside it
  const hx = -150, hz = -125, y = ground(hx, hz); S.house(k, [hx, y, hz], { rot: 24, w: 20, d: 15, base: 12, floors: 3, roof: 'gable', ridge: 'x', color: '#fff0d8', roofColor: '#c4553f', timber: true, mural: false, lit: 0.7, seed: 5, shop: 'THE MILL' }); for (const s of [-1, 1]) k.box(2.4, wy - 34, 2.4, { mat: 'wood', at: [wx, 34, wz + s * 7.4] });
  k.box(26, 1.6, 20, { mat: 'stone', at: [-151, 44.4, -104], solid: false }); N.tree(k, [-172, ground(-172, -122), -122], { scale: 0.5, seed: 1 }); N.tree(k, [-128, ground(-128, -128), -128], { scale: 0.46, seed: 2 });
  k.sign({ at: [-139.4, 56, -114.2], rot: 74, size: [7.4, 3], text: 'LIFT\n(STEP IN, SIT DOWN)', fg: '#fff3d0', bg: '#2f6fae', border: '#fff3d0', double: true }); k.box(0.6, 8.6, 0.6, flat(OAK, [-139.4, 46, -114.2], { solid: false }));
  // where it lets one out: a landing stage above, so that nobody is put down on nothing
  k.sign({ at: [-133, 72.4, -88], rot: 100, size: [5, 2], text: 'THIS WAY', fg: '#5a3a2c', bg: '#fff3dc', border: '#5a3a2c', double: true }); k.box(0.5, 10.5, 0.5, flat(OAK, [-133, 61, -88], { solid: false }));
}

/** Ducks on the water, going the other way as a matter of principle. */
function ducks(k: TrackKit, road: Road): void {
  const level = (x: number): number => { let b = road.frames[0]; for (const f of road.frames) if (Math.abs(f.pos.x - x) < Math.abs(b.pos.x - x)) b = f; return b.pos.y + 0.05; };
  for (const [i, [x0, x1, z]] of ([[108, 88, -100], [46, 26, -107.4], [-6, -22, -100.6], [-52, -72, -107.6], [-100, -122, -100.8]] as const).entries()) { const y = level(x0), y1 = level(x1); k.mover(`race ducks${i}`, { solid: false, motion: (t, p, q) => { const T = 16, u = ((t / T + i * 0.31) % 1 + 1) % 1, out = u < 0.5, v = out ? u * 2 : 2 - u * 2, x = x0 + (x1 - x0) * v; p.set(x, y + (y1 - y) * v + 0.06 * Math.sin(t * 3 + i), z); q.set(0, Math.sin((out ? -1 : 1) * Math.PI / 4), 0, Math.cos(Math.PI / 4)); }, build: () => { k.place('duck', { at: [0, 0, 0], scale: 1.15 }); for (let j = 1; j < 4; j++) k.place('duckling', { at: [0.25 * Math.sin(j * 2.2), 0, -0.4 - j * 1.35], scale: 0.62 }); } }); }
}

export function water(k: TrackKit, road: Road): void {
  race(k, road); rails(k, road, -2, -80); arches(k, road, -112, 104, 27); mill(k); ducks(k, road);
  // the spring it all comes from, and a sign for the ducks
  k.sign({ at: [106, 75.4, -112.6], rot: 60, size: [6, 2.4], text: 'DUCKS HAVE\nRIGHT OF WAY', fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52', double: true }); k.cyl(0.22, 5, flat(OAK, [106, 71, -112.8], { sides: 6, solid: false }));
}
