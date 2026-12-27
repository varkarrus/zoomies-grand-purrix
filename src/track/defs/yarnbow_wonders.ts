// Company for Yarnbow Road: the International Snooze Station above the Earth, a moth at work on the planet with the hole, a small prince and his rose on top of it,
// button moons and a thimble satellite along the last straight. Nothing here can be touched; whatever moves keeps clear of the road.
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, CHIN_Y, HOLE, LAP, M, POLE_L, POLE_R, POLE_UP } from './yarnbow_plan.ts';
import { add, bare, cos, ease, from, mix, sin, stand, turn } from './yarnbow_shapes.ts';
import { height } from './yarnbow_show.ts';
import { bar, MOON } from './yarnbow_sights.ts';

const DARK = '#1b0b3c';

/** Somebody is asleep: three letters that float up, one behind the other, and dissolve into nothing by being small again. */
export function zzz(k: TrackKit, name: string, p: V3, yaw: number, size: number, tint: Hex): void {
  for (let i = 0; i < 3; i++) k.mover(`${name} ${i + 1}`, { solid: false, castShadow: false, motion: (t, pos, quat) => { const u = (((t * 0.16 + i / 3) % 1) + 1) % 1, a = 0.7 * Math.sin(u * 7); pos.set(p[0] + size * (cos(yaw) * (1.5 * u + 0.5 * a)), p[1] + size * 5.5 * u, p[2] - size * (sin(yaw) * (1.5 * u + 0.5 * a))); rotQuat([0, yaw + 180 * (u > 0.94 ? (u - 0.94) / 0.06 : u < 0.06 ? 1 - u / 0.06 : 0) * 0.5, -12 + 14 * Math.sin(u * 9)], quat); }, build: () => {
    const h = size * [0.62, 0.85, 1.1][i]; for (const q of [1, -1]) k.tube([[-h * 0.7 * q, h, 0], [h * 0.7 * q, h, 0], [-h * 0.7 * q, -h, 0], [h * 0.7 * q, -h, 0]].map((v) => (q > 0 ? v : [v[0], v[1], v[2]])) as V3[], h * 0.17, { mat: 'thread', tint, straight: true, sides: 6, step: h * 0.5 }); // q = -1 lies exactly on top for whoever sees it from behind
  } });
}

// ------------------------------------------------------------------------------------------- the International Snooze Station
/** Cat trees, bolted together. The solar panels are cushions, because somebody has to test them. */
export function station(k: TrackKit): void {
  const C: V3 = [122, 81, 43], yaw = 148; k.group({ at: C, rot: [0, yaw, 9] }, () => {
    const P = '#d9b98c', soft = (w: number, h: number, d: number, tint: Hex, p: V3, rot?: V3): void => { k.box(w, h, d, { mat: 'strand', tint, at: p, rot, round: Math.min(w, h, d) * 0.42, solid: false }); };
    bar(k, [-17, 0, 0], [17, 0, 0], 1.05, 'cord', '#e9c79c'); for (const x of [-15.5, -8, 8, 15.5]) k.torus(1.12, 0.3, { mat: 'metal', tint: '#ffd27a', at: [x, 0, 0], rot: [0, 0, 90], seg: 16, sides: 6, solid: false });
    // living quarters: carpeted boxes with a round door, and somebody at home in two of them
    ([[-4.6, 0, 6.4, '#8fd8ff', 1], [2.2, 0.3, 6.8, '#ffb3d6', 0]] as [number, number, number, Hex, number][]).forEach(([x, y, w, c, lit]) => {
      soft(w, 6.2, 6, c, [x, y - 3.1, 0]); for (const q of [1, -1]) { k.torus(1.75, 0.3, { mat: 'cord', at: [x, y, q * 3.05], rot: [90, 0, 0], seg: 20, sides: 6, solid: false }); k.cyl(1.75, 0.1, { mat: 'paint', tint: DARK, at: [x, y, q * 2.98 - 0.05], rot: [90, 0, 0], sides: 20, solid: false }); for (const e of [-1, 1]) if (lit || q > 0) k.ball(0.36, { mat: 'thread', tint: '#ffe27a', at: [x + e * 0.62, y + 0.2, q * 3.1], scale: [0.8, 1.15, 0.4], seg: 8, solid: false }); }
    });
    k.ball(2.6, { mat: 'strand', tint: '#ffd84a', at: [-9.4, 0, 0], seg: 16, solid: false }); k.ball(2.2, { mat: 'strand', tint: '#b794ff', at: [7.4, 0, 0], seg: 16, solid: false });
    // four cushions that turn towards the sun; quilted, with a button in every square
    for (const x of [-13.2, 12.4]) for (const q of [-1, 1]) { bar(k, [x, 0, 0], [x, 0, q * 5], 0.3, 'metal', '#dfe6f5'); k.group({ at: [x, 0, q * 10.2], rot: [0, 0, -24] }, () => { soft(6.6, 1.1, 10.8, '#4a6cf0', [0, -0.55, 0]); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) k.ball(0.42, { mat: 'metal', tint: '#ffd27a', at: [-1.5 + i * 3, 0.42, -3.3 + j * 3.3], scale: [1, 0.5, 1], seg: 6, solid: false }); for (const z of [-1.7, 1.7]) k.box(6, 0.1, 0.16, { mat: 'thread', tint: '#a8c4ff', at: [0, 0.5, z], solid: false }); k.box(0.16, 0.1, 10, { mat: 'thread', tint: '#a8c4ff', at: [0, 0.5, 0], solid: false }); }); }
    // a trunk goes up to the sun deck, where two of the crew are testing a rug
    bar(k, [-1.2, 2, 0], [-1.2, 8.4, 0], 0.8, 'cord', '#e9c79c'); k.lathe([[0, 8.2], [4.4, 8.2], [4.9, 8.6], [4.4, 9], [0, 8.9]], { mat: 'strand', tint: '#ffe9c8', at: [-1.2, 0, 0], sides: 28, solid: false }); k.torus(4.4, 0.55, { mat: 'strand', tint: '#ff8fc4', at: [-1.2, 9, 0], seg: 28, sides: 8, solid: false });
    bar(k, [5.6, 1.5, 0], [5.6, 11.4, 0], 0.7, 'cord', '#e9c79c'); k.lathe([[0, 11.2], [2.5, 11.2], [2.9, 11.5], [2.5, 11.8], [0, 11.7]], { mat: 'strand', tint: P, at: [5.6, 0, 0], sides: 22, solid: false });
    // the antenna is a fishing rod
    k.tube([[5.6, 11.6, 0], [6.6, 15.4, 0], [9.4, 18.6, 0.4], [13.4, 19.8, 0.8]], (t) => mix(0.26, 0.1, t), { mat: 'metal', tint: '#ff5d6c', sides: 6, solid: false });
    k.sign({ at: [0, -6.4, 0.6], rot: 0, size: [23, 5.6], text: 'INTERNATIONAL\nSNOOZE STATION', font: 'display', fg: '#fff6d8', bg: '#2c3f9e', border: '#ffd98a', shape: 'round', double: true });
  });
  const w = (x: number, y: number, z: number): V3 => { const a = x * cos(9) - y * sin(9), b = x * sin(9) + y * cos(9); return [C[0] + a * cos(yaw) + z * sin(yaw), C[1] + b, C[2] - a * sin(yaw) + z * cos(yaw)]; };
  k.spectator(w(-2.6, 9, 0.8), yaw - 24, { pose: 'sleep', coat: 3 }); k.spectator(w(1.2, 9, -0.4), yaw + 30, { pose: 'loaf', coat: 8 }); k.spectator(w(5.6, 11.8, 0), yaw + 8, { pose: 'sit', coat: 1 });
  const lure = w(13.4, 19.8, 0.8); k.mover('lure', { solid: false, castShadow: false, motion: (t, pos, quat) => { pos.set(...lure); rotQuat([26 * Math.sin(t * 1.1), t * 40, 26 * Math.cos(t * 0.9)], quat); }, build: () => { k.tube([[0, 0, 0], [0, -6.4, 0]], 0.06, { mat: 'thread', tint: '#fff3d6', straight: true, sides: 4, step: 3 }); k.ball(0.95, { mat: 'strand', tint: '#c9c4e6', at: [0, -7, 0], scale: [0.8, 0.8, 1.35], seg: 10 }); for (const q of [-1, 1]) k.ball(0.42, { mat: 'bean', at: [q * 0.5, -6.4, 0.7], scale: [1, 1, 0.35], seg: 8 }); k.tube([[0, -7, -1.2], [0.4, -7.4, -2.2], [-0.2, -7, -3.2]], 0.1, { mat: 'bean', sides: 4 }); } });
  zzz(k, 'station snore', w(-3.4, 12, 1), yaw, 1.25, '#bfe6ff');
}

// ------------------------------------------------------------------------------------------------------------------ the moth
/** It is responsible for the hole, it is not sorry, and there is still a thread hanging out of its mouth. */
export function moth(k: TrackKit, says = 'ALL YOU\nCAN EAT'): void {
  const o = at(M.pole), c = from(o, CHIN_Y, POLE_L / 2, 0, POLE_UP), n = (x: number, y: number): V3 => { const z = -Math.sqrt(POLE_R ** 2 - x * x - y * y), d = turn(o, z, x, y); return [d[0] / POLE_R, d[1] / POLE_R, d[2] / POLE_R]; };
  const N = n(19.4, 1.2), H = n(HOLE.left + 3.4, HOLE.up - POLE_UP + 1.5), p: V3 = [c[0] + N[0] * (POLE_R + 1.6), c[1] + N[1] * (POLE_R + 1.6), c[2] + N[2] * (POLE_R + 1.6)], z = new Vector3(...N), y = new Vector3(N[0] - H[0], N[1] - H[1], N[2] - H[2]); y.addScaledVector(z, -y.dot(z)).normalize(); // head down, towards its dinner; +Z is away from the planet
  const base = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(y, z), y, z)), q = new Quaternion(), S = 1.35, bite = (t: number): number => Math.max(0, Math.sin(t * 7)) * ease(Math.sin(t * 0.8) * 3 + 1.2);
  k.mover('moth', { solid: false, motion: (t, pos, quat) => { pos.set(p[0] - y.x * 0.35 * bite(t), p[1] - y.y * 0.35 * bite(t), p[2] - y.z * 0.35 * bite(t)); quat.copy(base).multiply(rotQuat([5 * bite(t), 0, 2.5 * Math.sin(t * 1.7)], q)); }, build: () => k.group({ scale: S }, () => {
    for (let i = 0; i < 5; i++) k.ball(1.35 - i * 0.17, { mat: 'strand', tint: i % 2 ? '#fff3d6' : '#d9a066', at: [0, 1.1 + i * 0.95, 0.1 - i * 0.05], scale: [1, 0.8, 0.95], seg: 14 }); k.ball(1.55, { mat: 'strand', tint: '#fff3d6', at: [0, -0.3, 0.25], seg: 16 }); // striped behind, fluffy in front
    k.ball(1.28, { mat: 'strand', tint: '#e8b98a', at: [0, -2.05, 0.75], seg: 16 }); for (const s of [-1, 1]) { k.ball(0.74, { mat: 'thread', tint: '#fff0a0', at: [s * 0.72, -2.3, 1.62], seg: 14 }); k.ball(0.36, { mat: 'paint', tint: DARK, at: [s * 0.66, -2.62, 2.2], seg: 10 }); k.ball(0.13, { mat: 'thread', tint: '#ffffff', at: [s * 0.62 + 0.14, -2.52, 2.5], seg: 6 });
      const A: V3[] = [[s * 0.5, -2.9, 1.2], [s * 1.5, -4.1, 1.9], [s * 3.1, -4.6, 2.2], [s * 4.4, -4.1, 2]]; k.tube(A, 0.11, { mat: 'cord', sides: 5 }); for (let i = 1; i < 8; i++) { const t = 0.2 + i * 0.1, a = Math.min(2, Math.floor(t * 3)), f = t * 3 - a, m = A[a].map((v, j) => mix(v, A[a + 1][j], f)) as V3; k.tube([[m[0], m[1] - 0.75, m[2]], [m[0] + s * 0.25, m[1] + 0.75, m[2]]], 0.075, { mat: 'cord', sides: 3, straight: true, step: 1 }); }
      for (let i = 0; i < 3; i++) k.tube([[s * 0.9, -1 + i * 0.7, 0], [s * 1.9, -1.5 + i * 0.9, -0.3], [s * 2.3, -1.8 + i * 1.1, -1.1]], 0.13, { mat: 'paint', tint: DARK, sides: 4 }); }
    k.group({ at: [0, -1.55, 1.62], rot: [62, 0, 0] }, () => { k.extrude([[-0.95, 0.5], [0.95, 0.5], [0.8, -0.5], [0, -1.3], [-0.8, -0.5]], 0.08, { mat: 'china' }); }); // a bib
    k.tube([[0.1, -3.05, 1.5], [0.5, -3.9, 1.2], [0.1, -4.9, 0.3], [0.8, -6, -0.6], [0.4, -7.2, -1.6]], 0.17, { mat: 'strand', tint: '#1fa79c', sides: 5 }); // slurp
  }) });
  for (const s of [-1, 1]) k.mover(`moth wing ${s > 0 ? 'left' : 'right'}`, { solid: false, motion: (t, pos, quat) => { pos.set(p[0], p[1], p[2]); const f = 14 + 13 * Math.sin(t * 2.2) + 26 * Math.max(0, Math.sin(t * 0.63 + 1) - 0.8) * Math.sin(t * 26); quat.copy(base).multiply(rotQuat([0, -s * f, 0], q)); }, build: () => k.group({ scale: S }, () => {
    const W = (P: [number, number][], tint: Hex, z: number): void => { k.extrude(P.map(([x, y]) => [s * x, y] as [number, number]), 0.16, { mat: 'strand', tint, at: [0, 0, z] }); };
    W([[0.7, 0.4], [1.6, -1.3], [3.6, -2.6], [5.6, -2.8], [6.4, -1.9], [6, 0.2], [4.6, 1.7], [2.2, 2]], '#b58ae8', 0.5); W([[0.6, 0.8], [2.6, 0.9], [4.4, 2.2], [4.8, 3.9], [3.7, 5.2], [2, 4.6], [0.9, 2.8]], '#8fd8c8', 0.2);
    for (const [x, y, r, z] of [[4.5, -0.9, 1, 0.7], [3.3, 3.2, 0.8, 0.4]]) { k.cyl(r, 0.1, { mat: 'thread', tint: '#ffd98a', at: [s * x, y, z - 0.05], rot: [90, 0, 0], sides: 16 }); k.cyl(r * 0.62, 0.1, { mat: 'paint', tint: DARK, at: [s * x, y, z + 0.02], rot: [90, 0, 0], sides: 14 }); k.cyl(r * 0.2, 0.1, { mat: 'thread', tint: '#ffffff', at: [s * (x - 0.2 * r), y + 0.25 * r, z + 0.09], rot: [90, 0, 0], sides: 8 }); }
    for (let i = 0; i < 5; i++) k.ball(0.2, { mat: 'thread', tint: '#fff0cf', at: [s * (5.9 - i * 0.55), -2.3 + i * 0.1 + (i > 2 ? -0.2 : 0), 0.72], seg: 6 }); // the holes along the edge are decoration, honestly
  }) });
  // and its cousins are waiting inside: nothing but eyes, high up under the ceiling
  for (const [f, l, u] of [[-19, 1.7, 3.5], [-13, -2.1, 3.3], [3, 0.4, 3.9], [14, 2, 3.3]]) for (const s of [-1, 1]) { const e = from(o, CHIN_Y, POLE_L / 2 + f, HOLE.left + l + s * 0.42, HOLE.up + u); k.ball(0.33, { mat: 'thread', tint: '#ffe27a', at: e, scale: [1, 1.2, 0.6], rot: o.yaw, seg: 8, solid: false }); k.ball(0.14, { mat: 'paint', tint: DARK, at: add(e, turn(o, -0.22, 0, -0.06)), seg: 6, solid: false }); }
  const b = from(o, CHIN_Y, -7, 14.6, 4.8); for (const x of [-2.6, 2.6]) bar(k, from(o, CHIN_Y, -7, 14.6 + x, -4), from(o, CHIN_Y, -7, 14.6 + x, 2.9), 0.16, 'metal', '#ffd3ea'); k.sign({ at: b, rot: o.yaw + 180, size: [10.4, 4.2], text: says, font: 'display', fg: '#fff6d8', bg: '#7a4fd0', border: '#ffd98a', shape: 'round', double: true });
}

// ----------------------------------------------------------------------------------------------------------------- the prince
/** On the highest point of the planet, beside the road: one cat, one rose, three volcanoes, a street lamp. */
export function prince(k: TrackKit, back = false): void {
  bare.push([from(at(M.pole), CHIN_Y + POLE_UP + POLE_R, POLE_L / 2, 0, 0), 23]);
  const o = at(M.pole), c = from(o, CHIN_Y, POLE_L / 2, 0, POLE_UP); k.group({ at: c, rot: o.yaw }, () => {
    /** Something that stands on the ball, `x` left of the road and `z` past the top, looking at whoever comes. */
    const on = (x: number, z: number, build: () => void, face = back ? 0 : 180): void => { const y = Math.sqrt(POLE_R ** 2 - x * x - z * z), up = new Vector3(x, y, z).normalize(); k.group({ at: [x - up.x * 0.15, y - up.y * 0.15, z - up.z * 0.15], rot: stand(up, new Vector3(sin(face), 0, cos(face))) }, build); };
    // the rose has caught a cold before: she stands under glass
    on(-11.2, -3.4, () => k.group({ scale: 1.75 }, () => {
      k.lathe([[0, 0], [1.9, 0], [2, 0.3], [1.7, 0.5], [0, 0.5]], { mat: 'paint', tint: '#eebd86', sides: 22, solid: false }); k.lathe([[1.55, 0.5], [1.6, 2.6], [1.3, 3.9], [0.7, 4.6], [0, 4.8]], { mat: 'glass', sides: 22, solid: false }); k.ball(0.26, { mat: 'metal', tint: '#ffd27a', at: [0, 5, 0], seg: 8, solid: false });
      k.tube([[0, 0.5, 0], [0.14, 1.4, 0], [-0.04, 2.5, 0]], 0.1, { mat: 'strand', tint: '#5fc46a', sides: 5, solid: false }); for (const s of [-1, 1]) k.ball(0.42, { mat: 'strand', tint: '#5fc46a', at: [s * 0.45, 1.3 + s * 0.18, 0], scale: [1, 0.35, 0.6], rot: [0, 0, s * 30], seg: 8, solid: false });
      k.ball(0.62, { mat: 'strand', tint: '#ff3d5c', at: [-0.04, 2.95, 0], seg: 12, solid: false }); for (let i = 0; i < 5; i++) k.ball(0.44, { mat: 'strand', tint: i % 2 ? '#ff5d6c' : '#ff3d5c', at: [-0.04 + 0.46 * sin(i * 72), 2.72, 0.46 * cos(i * 72)], scale: [1, 0.9, 1], seg: 8, solid: false });
    }));
    // he watches over her, in his scarf
    on(-9.4, 2.6, () => { k.spectator([0, 0.1, 0], 14, { pose: 'sit', coat: 1 }); k.torus(0.62, 0.2, { mat: 'strand', tint: '#ffd84a', at: [0, 1.28, 0.1], seg: 14, sides: 6, solid: false }); });
    // two volcanoes that work and one that does not; you never know
    for (const [x, z, s, live] of [[9.6, -9.6, 1.25, 1], [13.6, -4.8, 0.95, 1], [-13.6, -10, 1.1, 0]]) on(x, z, () => k.group({ scale: s }, () => { k.lathe([[2.3, 0], [1.7, 0.7], [1.15, 1.8], [0.95, 2.4], [0.72, 2.4], [0.5, 1.9], [0, 1.9]], { mat: 'strand', tint: live ? '#a78bff' : '#8a7fb8', sides: 16, solid: false }); if (live) { k.cyl(0.6, 0.1, { mat: 'thread', tint: '#ff8a3d', at: [0, 1.98, 0], sides: 12, solid: false }); for (let i = 0; i < 5; i++) { const a = i * 72; k.tube([[0.7 * sin(a), 2.4, 0.7 * cos(a)], [1.02 * sin(a), 2.25, 1.02 * cos(a)], [1.3 * sin(a), 1.5 - (i % 2) * 0.5, 1.3 * cos(a)]], 0.13, { mat: 'thread', tint: '#ff8a3d', sides: 5, solid: false }); } } else { k.lathe([[0.2, 2.4], [1.1, 2.45], [1.25, 2.8], [1.1, 2.8], [0.9, 2.55], [0, 2.55]], { mat: 'paint', tint: '#45536e', sides: 14, solid: false }); k.ball(0.55, { mat: 'paint', tint: '#ff9a3d', at: [0, 2.75, 0], scale: [1.2, 0.35, 0.6], seg: 8, solid: false }); k.extrude([[0.5, 0], [1.05, 0.35], [1.05, -0.35]], 0.16, { mat: 'paint', tint: '#ff9a3d', at: [0, 2.76, 0], rot: [90, 0, 0], solid: false }); } }));
    // the lamplighter has gone to bed
    on(9.2, 9.4, () => k.group({ scale: 1.3 }, () => { k.lathe([[0.7, 0], [0.7, 0.3], [0.32, 0.6], [0.2, 1], [0.2, 6], [0.34, 6.2]], { mat: 'metal', tint: '#5a4a8c', sides: 10, solid: false }); k.ball(0.72, { mat: 'thread', tint: '#ffe9a8', at: [0, 6.9, 0], seg: 12, solid: false }); k.lathe([[0.9, 7.5], [0.95, 7.62], [0.3, 8.1], [0, 8.3]], { mat: 'metal', tint: '#5a4a8c', sides: 10, solid: false }); }));
  });
  // sparks over the two that work
  for (const [i, x, z, h] of [[1, 9.6, -9.6, 2.9], [2, 13.6, -4.8, 2.3]]) { const y = Math.sqrt(POLE_R ** 2 - x * x - z * z), a = turn(o, z, x, y).map((v) => v * (1 + h / POLE_R)) as V3, b = add(c, a), up = new Vector3(...a).normalize(); for (let j = 0; j < 3; j++) k.mover(`spark ${i}${j}`, { solid: false, castShadow: false, motion: (t, pos, quat) => { const u = (((t * 0.45 + j / 3 + i * 0.4) % 1) + 1) % 1, w = 1.5 * u; pos.set(b[0] + up.x * (6 * u - 5 * u * u) + w * Math.sin(j * 2.1 + i), b[1] + up.y * (6 * u - 5 * u * u) - (u > 0.97 || u < 0.02 ? 3 : 0), b[2] + up.z * (6 * u - 5 * u * u) + w * Math.cos(j * 2.1 + i)); rotQuat([t * 200, t * 130, 0], quat); }, build: () => { k.ball(j ? 0.19 : 0.26, { mat: 'thread', tint: j ? '#ff9a4a' : '#ffe27a', seg: 10 }); } }); }
}

// ------------------------------------------------------------------------------------------------------------ the last straight
/** Buttons that have come off something very large. They turn. */
export function buttons(k: TrackKit): void {
  ([[-104, -35, 23, 6.4, '#ff9ac4', '#c25a8f', 0], [-34, 33, 17, 5.4, '#8ff0dc', '#3fa898', 1.6], [84, 34, 12, 5, '#ffd84a', '#c98a1e', 3.1]] as [number, number, number, number, Hex, Hex, number][]).forEach(([s, left, up, r, c, e, ph], i) => {
    const p = from(at(s), height((s + LAP) % LAP) + up, 0, left, 0), yaw = at(s).yaw + 180 + (left > 0 ? 38 : -38);
    k.mover(`button moon ${i + 1}`, { solid: false, motion: (t, pos, quat) => { pos.set(p[0], p[1] + 0.8 * Math.sin(t * 0.7 + ph), p[2]); rotQuat([80 + 9 * Math.sin(t * 0.5 + ph), yaw, t * 9 * (i % 2 ? -1 : 1)], quat); }, build: () => {
      k.lathe([[0, -0.7], [r * 0.9, -0.7], [r, -0.2], [r, 0.5], [r * 0.93, 1], [r * 0.82, 1], [r * 0.74, 0.55], [0, 0.55]], { mat: 'paint', tint: c, sides: 36 }); k.torus(r * 0.86, 0.16, { mat: 'paint', tint: e, at: [0, 1.0, 0], seg: 36, sides: 5 });
      for (let j = 0; j < 4; j++) { const x = r * 0.25 * (j % 2 ? 1 : -1), z = r * 0.25 * (j > 1 ? 1 : -1); for (const y of [0.56, -0.76]) k.cyl(r * 0.125, 0.06, { mat: 'paint', tint: DARK, at: [x, y, z], sides: 14 }); k.torus(r * 0.14, 0.12, { mat: 'paint', tint: e, at: [x, 0.6, z], seg: 14, sides: 5 }); }
      for (const q of [-1, 1]) k.tube([[-r * 0.25, 0.4, -q * r * 0.25], [-r * 0.12, 1.05, -q * r * 0.12], [r * 0.12, 1.05, q * r * 0.12], [r * 0.25, 0.4, q * r * 0.25]], r * 0.055, { mat: 'strand', tint: '#fff3d6', sides: 6 });
      k.tube([[r * 0.2, -0.8, 0], [r * 0.5, -2.6, r * 0.2], [r * 0.3, -4.8, 0], [r * 0.9, -6.6, -r * 0.2]], 0.24, { mat: 'strand', tint: '#fff3d6', sides: 5 }); // what it used to hang on
    } });
  });
  // the thimble satellite. It has been listening to one dripping tap for eleven years
  const s = -66, p = from(at(s), height((s + LAP) % LAP) + 15, 0, -38, 0), yaw = at(s).yaw + 180; k.mover('thimble satellite', { solid: false, motion: (t, pos, quat) => { pos.set(p[0], p[1] + 1.2 * Math.sin(t * 0.5), p[2]); rotQuat([18 + 5 * Math.sin(t * 0.8), yaw - 30 + 16 * Math.sin(t * 0.33), 14], quat); }, build: () => {
    k.lathe([[0, 2.9], [1.9, 2.1], [2.4, 0.3], [2.8, -2.7], [3.3, -3.4], [3.4, -2.8], [3, -2.6], [2.7, 0.4], [2.2, 2.4], [1.2, 3.2], [0, 3.3]], { mat: 'metal', tint: '#ffd27a', sides: 26 }); for (let i = 0; i < 34; i++) { const a = i * 137.5, y = -2.1 + (i / 34) * 4.3, r = y < 0.4 ? mix(3, 2.7, (y + 2.6) / 3) : mix(2.7, 2.2, (y - 0.4) / 2); k.ball(0.23, { mat: 'paint', tint: '#b9823a', at: [r * sin(a), y, r * cos(a)], scale: [1, 1, 1], seg: 5 }); }
    for (const q of [-1, 1]) { bar(k, [q * 2.6, 0, 0], [q * 5, 0, 0], 0.22, 'metal', '#dfe6f5'); k.box(6.4, 3.8, 0.3, { mat: 'strand', tint: '#4a6cf0', at: [q * 8.2, -1.9, 0], round: 0.14 }); for (let i = 0; i < 3; i++) k.box(0.13, 3.7, 0.4, { mat: 'thread', tint: '#a8c4ff', at: [q * (6.6 + i * 1.6), -1.85, 0] }); k.box(6.3, 0.13, 0.4, { mat: 'thread', tint: '#a8c4ff', at: [q * 8.2, 0, 0] }); }
    bar(k, [0, 3.2, 0], [0, 5.4, 0], 0.13, 'metal', '#dfe6f5'); k.lathe([[0.2, 5.3], [1.3, 5.9], [1.7, 6.7], [1.55, 6.7], [1.2, 6.1], [0, 5.7]], { mat: 'paint', tint: '#fff3d6', sides: 18 }); k.ball(0.3, { mat: 'thread', tint: '#ff5d6c', at: [0, 7, 0], seg: 8 });
  } });
  { const q = at(M.loop).yaw + 180; zzz(k, 'moon snore', [MOON[0] + 5 * cos(q) + 8.5 * sin(q), MOON[1] + 2.5, MOON[2] - 5 * sin(q) + 8.5 * cos(q)], q, 1.35, '#ffe9a8'); } // in front of its face, and never as high as the road that runs overhead
}
