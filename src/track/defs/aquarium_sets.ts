// MIDNIGHT AQUARIUM: the furniture. One function per place; everything stands clear of the road and of every other way through.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as N from '../props/nature.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { HALL, POLAR, exitSign, plate } from './aquarium_halls.ts';
import { jelly } from './aquarium_jelly.ts';
import { penguin } from './aquarium_life.ts';
import { gerald, shark } from './aquarium_fish.ts';
import { DRUM, DRUM_R, LANDINGS, LANE, POOL, RIM, rampY } from './aquarium_plan.ts';

const RAD = Math.PI / 180;
type P2 = [number, number];
const UP = new Vector3(0, 1, 0);
const at = (c: V3, deg: number, r: number, y: number): V3 => [c[0] + r * Math.sin(deg * RAD), y, c[2] + r * Math.cos(deg * RAD)];

/** A lit tank set into a wall: middle of its lower edge, the way it faces, and its size. */
export function tankWindow(k: TrackKit, p: V3, yaw: number, w: number, h: number, frame: Hex = C.steel): void {
  k.group({ at: p, rot: yaw }, () => { k.box(w, h, 0.3, { mat: 'swim', at: [0, 0, 0.05] }); for (const q of [-1, 1]) k.box(0.9, h + 1.8, 1, flat(frame, [q * (w / 2 + 0.45), -0.9, 0.3])); for (const y of [-0.9, h]) k.box(w, 0.9, 1, flat(frame, [0, y, 0.3])); k.box(w * 0.94, 0.16, 0.3, lamp('#bdf4ff', [0, h - 0.18, 0.5])); });
}
/** A pillar of water with bubbles in it. */
export function bubbleTube(k: TrackKit, p: V3, r: number, h: number, solid = true): void {
  k.cyl(r, h, { mat: 'bubbles', at: p, sides: 18, solid, surf: 'slick' }); for (const [y, s, t] of [[-0.05, 1.35, 1], [h - 0.5, 1.3, 0.9]]) k.cyl(r * s, t, { ...flat(C.navy, [p[0], p[1] + y, p[2]]), sides: 18, solid, surf: 'slick' }); k.torus(r * 1.18, 0.16, { ...lamp(C.aqua, [p[0], p[1] + 1.05, p[2]]), seg: 20, sides: 6 }); k.torus(r * 1.16, 0.16, { ...lamp(C.aqua, [p[0], p[1] + h - 0.6, p[2]]), seg: 20, sides: 6 });
}

// ------------------------------------------------------------------------------------------------------ entrance hall

/** The night watchman. `awake` is how the last lap finds him. */
export function watchdog(k: TrackKit, awake: boolean): void {
  const fur = '#c9a074', dark = '#7d5a42', S = { solid: false };
  k.box(5, 0.6, 4.6, flat('#7a3f52', [0, 2, 0])); k.box(5, 5.4, 0.7, flat('#7a3f52', [0, 2.4, -2.2])); for (const x of [-2, 2]) for (const z of [-1.8, 1.8]) k.box(0.45, 2, 0.45, flat(C.woodDark, [x, 0, z]));
  k.ball(2.35, flat('#33518c', [0, 4.3, -0.2], { scale: [1, 1.05, 0.9], seg: 14, ...S })); k.ball(0.28, lamp(C.gold, [0.9, 5.2, 1.75], { seg: 6 })); for (const q of [-1, 1]) { k.ball(0.8, flat(fur, [q * 1.15, 2.7, 2.2], { scale: [0.9, 0.8, 1.5], seg: 9, ...S })); k.tube([[q * 2, 5, 0.2], [q * 2.6, 3.8, 1.2], [q * 1.2, 3.5, 2]], 0.55, { ...flat('#33518c'), sides: 7, ...S }); k.ball(0.55, flat(fur, [q * 1.1, 3.5, 2.1], { seg: 8, ...S })); }
  k.group({ at: [0, 7.3, 0.5], rot: awake ? [-6, 0, 0] : [16, 0, 9] }, () => {
    k.ball(1.75, flat(fur, [0, 0, 0], { scale: [1.12, 0.95, 1], seg: 14, ...S })); for (const q of [-1, 1]) { k.ball(0.95, flat('#ecd0a8', [q * 0.62, -0.62, 1.25], { scale: [1, 0.85, 0.9], seg: 10, ...S })); k.ball(0.62, flat(dark, [q * 1.75, 0.35, -0.1], { scale: [0.55, 1.35, 0.9], rot: [0, 0, q * 18], seg: 9, ...S })); if (awake) k.ball(0.52, { mat: 'eye', at: [q * 0.7, 0.42, 1.3], seg: 14, ...S }); else k.tube([[q * 0.35, 0.36, 1.62], [q * 0.72, 0.2, 1.62], [q * 1.08, 0.34, 1.4]], 0.09, { ...flat('#3d2a26'), sides: 5, ...S }); }
    k.ball(0.42, shine('#2a1c22', [0, 0.02, 1.95], { scale: [1.2, 0.8, 0.8], seg: 9, ...S })); if (awake) k.ball(0.6, flat('#5a1d2b', [0, -1.25, 1.15], { scale: [1, 1.1, 0.7], seg: 9, ...S })); else k.ball(0.4, flat('#ff8fa0', [0.35, -1.25, 1.7], { scale: [0.8, 1.5, 0.4], seg: 7, ...S }));
    k.group({ at: [0, 1.25, -0.1], rot: awake ? [-14, 0, 0] : [10, 0, -8] }, () => { k.cyl(1.55, 0.85, { ...flat('#22355f'), r2: 1.8, sides: 14, ...S }); k.cyl(1.35, 0.14, { ...flat('#141d38', [0, -0.05, 1.1]), sides: 12, ...S }); k.sign({ at: [0, 0.45, 1.72], size: [0.9, 0.7], icon: 'fish', fg: C.gold }); });
  });
  k.sign({ at: [3.6, awake ? 12 : 11, 1], rot: 0, size: awake ? [3, 4.4] : [6.4, 3.4], text: awake ? '!' : 'zzz', fg: awake ? C.red : C.moon, glow: 0.9, font: 'hand' });
}

export function hallSet(k: TrackKit, { gates = [-29, -24, -19, -14, 14, 19] } = {}): void {
  const { x: X } = HALL;
  // the finish: chequers on the carpet, and overhead what the aquarium thinks about that
  k.box(17.2, 0.03, 2.8, { mat: 'finish', at: [0, 0.11, 0] }); for (const q of [-1, 1]) { bubbleTube(k, [q * 16.6, 0, 0], 1.5, 14); for (const z of [-0.7, 0.7]) k.sign({ at: [q * 12.6, 12.3, z], rot: z < 0 ? 180 : 0, size: [3, 2.5], icon: 'paw', fg: C.aqua }); } k.box(36.6, 3.4, 1.3, { ...flat(C.navy, [0, 10.6, 0]) }); for (const y of [10.45, 14]) k.box(36.6, 0.22, 1.5, lamp(C.aqua, [0, y, 0]));
  k.sign({ at: [0, 12.3, -0.7], rot: 180, size: [19.6, 2.9], text: 'NO RUNNING, PLEASE', fg: C.cream }); k.sign({ at: [0, 12.3, 0.7], size: [19.6, 2.9], text: 'THANK YOU FOR WALKING', fg: C.cream });
  // ticket desk: an island with a lamp for a roof
  k.group({ at: [29, 0, 30] }, () => { k.cyl(6.8, 4, { ...flat(C.teal), r2: 6.4, sides: 22, grad: 0.35 }); k.cyl(7.3, 0.5, { ...flat(C.wood, [0, 4, 0]), sides: 22 }); k.cyl(1.1, 13, { ...flat(C.navy), sides: 10 }); k.cyl(7.6, 1.6, { ...flat(C.coral, [0, 12.4, 0]), r2: 8.2, sides: 22 }); k.cyl(7.2, 0.2, { ...lamp('#ffe2b0', [0, 12.2, 0]), sides: 22 }); k.torus(8, 0.18, { ...lamp(C.gold, [0, 12.5, 0]), seg: 26, sides: 6 });
    for (const r of [208, 298, 118]) k.group({ rot: r }, () => { k.sign({ at: [0, 15.4, 6.6], size: [10, 3], text: 'TICKETS', fg: C.gold }); }); k.sign({ at: [-5.1, 2.4, -4.6], rot: 228, size: [6.4, 3], text: 'CATS 2 FISH\nFISH: STAY IN TANK', fg: C.cream, bg: C.ink, shape: 'round' }); k.light([0, 10, 0], '#ffcf8f', { intensity: 1.3, radius: 30 });
    k.torus(1, 0.46, { ...flat('#e9a657', [-4.6, 5, -3.2]), seg: 18, sides: 9, solid: false }); k.torus(1, 0.42, { ...shine('#ff86b4', [-4.6, 5.2, -3.2]), seg: 18, sides: 8, solid: false }); for (let i = 0; i < 9; i++) k.box(0.1, 0.08, 0.32, flat([C.white, C.aqua, C.gold][i % 3], [-4.6 + Math.sin(i * 0.7) * 1.02, 5.6, -3.2 + Math.cos(i * 0.7) * 1.02], { rot: i * 71, solid: false })); });
  // Gerald: a very small fish in a very large tank
  const g: V3 = [-37.6, 0, -21]; k.cyl(6.6, 2.2, { ...flat(C.navy, g), sides: 26 }); k.cyl(6, 30, { mat: 'tankglass', at: [g[0], 2.2, g[2]], sides: 26, open: true, surf: 'slick' }); k.cyl(5.85, 27.5, { mat: 'tankwater', at: [g[0], 2.2, g[2]], sides: 24, solid: false }); k.cyl(6.6, 1.6, { ...flat(C.navy, [g[0], 32.2, g[2]]), sides: 26 }); for (const y of [2.3, 32]) k.torus(6.3, 0.2, { ...lamp(C.aqua, [g[0], y, g[2]]), seg: 30, sides: 6 }); k.cyl(5.8, 0.8, { mat: 'sand', at: [g[0], 2.2, g[2]], sides: 20, solid: false });
  gerald(k, g, 4.6); k.light([g[0], 16, g[2]], C.aqua, { intensity: 1.2, radius: 26 }); plate(k, [g[0] + 6.9, 6.6, g[2]], 90, [7.6, 3], 'GERALD\n(ACTUAL SIZE)', C.ink, C.cream);
  // the night watchman. Two laps he dreams of bones (there is one right above him)
  for (const awake of [false, true]) k.mover(awake ? 'watchdog' : 'watchdog asleep', { solid: false, motion: (t, p, q, c) => { const T = c.finalT, up = T > 0.9; p.set(-14, up === awake ? (awake ? 0.8 * Math.max(0, 1 - (T - 0.9) * 2.5) * Math.abs(Math.sin((T - 0.9) * 9)) : 0) : -3000, 37); q.setFromAxisAngle(UP, (awake ? 150 + 26 * Math.sin(T * 5) : 146) * RAD); void t; }, build: () => k.group({ scale: 0.82 }, () => watchdog(k, awake)) });
  k.box(4.4, 5, 4, { mat: 'flat', only: 'collision', at: [-14, 0, 37], rot: 146 });
  // tanks in the side walls
  for (const z of [4, 28, 52]) { tankWindow(k, [-X + 0.1, 4.6, z], 90, 18, 11); tankWindow(k, [X - 0.1, 4.6, z], -90, 18, 11); }
  // a model shark on wires: the one everybody's nephew has touched
  k.mover('model shark', { solid: false, motion: (t, p, q) => { p.set(26, 24, 58); q.setFromAxisAngle(UP, (208 + 5 * Math.sin(t * 0.45)) * RAD); }, build: () => { shark(k, 21, '#58789c'); for (const z of [-5, 5]) k.tube([[0, 2.2, z], [0, 38, z * 0.8]], 0.1, { ...flat(C.steel), sides: 4, straight: true, step: 40, solid: false }); k.group({ at: [2.6, -2.6, 1], rot: 90 }, () => { k.box(3, 2, 0.12, flat(C.cream, [0, -2.6, 0])); k.sign({ at: [0, -1.6, 0.1], size: [2.8, 1.8], text: 'NOT\nFOR SALE', fg: C.red }); }); } });
  // turnstiles left and right of the road; the staff gate in the middle stands open, as always
  for (const x of gates) { k.box(1.6, 3.6, 4.4, flat(C.steel, [x, 0, 47])); k.cyl(0.5, 0.5, { ...lamp(Math.abs(x) < 15 ? C.exit : C.red, [x, 3.6, 45.6]), sides: 8 }); for (const a of [0, 120, 240]) k.tube([[x + 0.8, 2.6, 47], [x + 3, 2.6 + 1.5 * Math.sin((a + 20) * RAD), 47 + 1.7 * Math.cos((a + 20) * RAD)]], 0.14, { ...flat(C.moon), sides: 5 }); }
  exitSign(k, [-23, 13, HALL.z0 + 0.9], 0, 1.1); exitSign(k, [X - 1, 16.4, -42], -90, 1.1);
  k.sign({ at: [15.2, RIM + 4.4, 65.6], size: [6.4, 4.4], text: 'DO NOT CLIMB\nON THE WHALE', fg: C.cream, bg: C.red, border: C.cream, shape: 'round' }); k.box(0.35, 2.4, 0.35, flat(C.steel, [15.2, RIM - 0.1, 65.4]));
  k.spectator([15, RIM, 78], 235); k.spectator([15.6, RIM, 83], 250); k.spectator([28, 4.5, 24.8], 215); k.spectator([34, 4.5, 28], 200, { pose: 'sleep' });
}

// ----------------------------------------------------------------------------------------------- jellyfish hall

/** Two columns of water split the road on the landings: left is shorter, right pays. */
export const COLUMNS = LANDINGS;
export function jellySet(k: TrackKit, ramp: Road): void {
  const s = (deg: number) => (ramp.length * deg) / 180; COLUMNS.forEach((deg, i) => { const f = ramp.at(s(deg)), p: V3 = [f.pos.x + f.right.x, f.pos.y, f.pos.z + f.right.z]; k.mover(`column${i}`, { avoid: 2, motion: (_t, q) => { q.set(...p); }, build: () => { bubbleTube(k, [0, 0, 0], 1.9, 17); k.cyl(3, 0.5, { ...lamp(i ? C.violet : C.pink, [0, 17, 0]), sides: 18 }); } }); k.light([p[0], p[1] + 8, p[2]], C.aqua, { intensity: 1.2, radius: 26 }); });
  // portholes along the round wall
  for (let i = 0; i < 7; i++) { const deg = 17 + i * 22.4, y = rampY(deg) + 9.2; k.group({ at: at(DRUM, deg - 90, DRUM_R - 0.35, y), rot: deg + 90 }, () => { k.cyl(5.6, 0.25, { mat: 'swim', rot: [90, 0, 0], sides: 28, solid: false }); k.torus(5.8, 0.75, { ...shine('#ffae96', [0, 0, 0.2], { rot: [90, 0, 0], solid: false }), seg: 30, sides: 8 }); for (let j = 0; j < 8; j++) k.ball(0.34, flat('#c9693f', [Math.cos(j * 0.785) * 5.8, Math.sin(j * 0.785) * 5.8, 0.85], { seg: 6, solid: false })); }); }
  // small lanterns float over the road, two choirs breathing in turn
  for (const j of [0, 1]) k.mover(`lamps${j}`, { solid: false, motion: (t, p) => { p.set(0, 0.7 * Math.sin(t * 1.1 + j * 3.1), 0); }, build: () => { for (let i = j; i < 11; i += 2) { const deg = 8 + i * 16.2; k.group({ at: at(DRUM, deg - 90, 60 + (i % 3 - 1) * 4.6, rampY(deg) + 12.5 + (i % 2) * 2.2) }, () => jelly(k, i % 2 ? 'jellyViolet' : 'jellyPink', 1.9 + 0.5 * (i % 3), { arms: 5 })); } } });
  plate(k, [DRUM[0] - 59, TUBE_SIGN, DRUM[2] + 1.4], 0, [11, 3.4], 'JELLYFISH: BOUNCE\nAT YOUR OWN RISK', C.pink, C.ink, { glow: 0.8 });
}
const TUBE_SIGN = 12;

// ---------------------------------------------------------------------------------------------------------- terrace

export function terraceSet(k: TrackKit): void {
  // stands for the seal show, tonight mostly asleep
  for (const [z0, z1] of [[146, 178], [200, 228]] as P2[]) for (let i = 0; i < 3; i++) k.box(3.1, 1.7 * (i + 1), z1 - z0, flat(['#2f6f8f', '#285d7d', '#214c6a'][i], [86.8 + i * 3.1, RIM - 0.05, (z0 + z1) / 2])); for (const [x, y, z] of [[87, 1.7, 150], [90, 3.4, 153], [87, 1.7, 158], [93, 5.1, 157], [90, 3.4, 164], [93, 5.1, 170], [87, 1.7, 172], [90, 3.4, 204], [87, 1.7, 210], [93, 5.1, 208], [87, 1.7, 218], [90, 3.4, 223]] as V3[]) k.spectator([x, RIM + y - 0.05, z], 270 + k.rng.range(-20, 20));
  // lamps like moon jellies
  for (const [x, z] of [[83.6, 231], [83.6, 198.5], [83.6, 180], [83.6, 160], [80, 124], [66, 104], [44, 93.4], [24, 92.8]] as P2[]) { k.cyl(0.32, 9.6, { ...flat(C.navy, [x, RIM - 0.1, z]), sides: 8 }); k.cyl(0.7, 0.7, { ...flat(C.navy, [x, RIM - 0.1, z]), sides: 8 }); k.ball(1.7, lamp('#ffe6b0', [x, RIM + 9.6, z], { part: 0.5, squash: 0.8, seg: 14 })); k.cyl(1.7, 0.3, { ...flat(C.gold, [x, RIM + 9.35, z]), sides: 14, solid: false }); }
  plate(k, [89, RIM + 7, 234.6], 0, [11.5, 5.6], 'NO RUNNING\nNO DIVING\nNO CATS', C.cream, '#a8323f'); for (const q of [-4, 4]) k.box(0.4, 5, 0.4, flat(C.steel, [89 + q, RIM - 0.1, 234.3]));
  // the lifeguard, off duty since six
  k.group({ at: [89.5, RIM - 0.05, 114], rot: 215 }, () => { for (const x of [-1.8, 1.8]) for (const z of [-1.6, 1.6]) k.tube([[x * 1.25, 0, z * 1.3], [x, 8.4, z]], 0.24, { ...flat(C.white), sides: 6 }); k.box(4.4, 0.4, 3.8, flat(C.coral, [0, 8.4, 0])); k.box(4.4, 3.6, 0.4, flat(C.coral, [0, 8.8, -1.7])); for (const y of [2.4, 4.8]) k.box(4.2, 0.3, 0.3, flat(C.white, [0, y, 1.9])); k.torus(1.3, 0.42, { ...flat(C.red, [0, 6.4, 2.3], { rot: [90, 0, 0], solid: false }), seg: 18, sides: 8 }); k.spectator([0, 8.8, 0], 0, { pose: 'sleep' }); });
  // the wall one drives towards
  k.sign({ at: [33, 47, HALL.z1 + 2.3], size: [19, 10], text: 'TONIGHT:\nCLOSED', fg: C.cream, bg: '#7a2f63', border: C.pink, shape: 'round' }); k.sign({ at: [33, 39, HALL.z1 + 2.3], size: [12, 5], icon: 'fish', fg: C.aqua, glow: 2 }); k.sign({ at: [-29, 46, HALL.z1 + 2.3], size: [20, 7], text: 'SEAL SHOW 3 PM\n(HE IS TIRED)', fg: C.ink, bg: C.gold, border: C.cream, shape: 'round' });
  // harbour lights
  const T = (x: number, z: number, w: number, d: number, top: number, yaw = 0): void => { k.box(w, top + 60, d, { mat: 'town', at: [x, -60, z], rot: yaw, solid: false }); }; for (const [x, z, w, d, h] of [[214, 150, 26, 24, 41], [236, 116, 22, 30, 58], [208, 100, 20, 20, 47], [262, 70, 30, 26, 66], [226, 58, 24, 22, 44], [250, 20, 26, 30, 72], [214, 12, 22, 20, 50], [282, 128, 30, 30, 50], [276, -30, 34, 28, 60], [232, -44, 24, 26, 48], [226, 190, 26, 26, 46], [262, 226, 34, 26, 56], [214, 236, 20, 22, 40], [196, 62, 14, 16, 39]]) T(x, z, w, d, h, (x * 7 + z * 3) % 24 - 12);
  // and the lighthouse
  k.cyl(5, 118, { ...flat('#d9e2f2', [176, -60, 128], { grad: 0.5, solid: false }), r2: 3, sides: 16 }); for (const y of [18, 40]) k.cyl(4, 6, { ...flat(C.red, [176, y, 128], { solid: false }), r2: 3.8, sides: 16 }); k.cyl(3.6, 0.8, { ...flat(C.navy, [176, 58, 128], { solid: false }), sides: 16 }); k.cyl(2.2, 4.6, { ...lamp('#fff2c4', [176, 58.8, 128]), sides: 12 }); k.cone(3.2, 3, { ...flat(C.red, [176, 63.4, 128], { solid: false }), sides: 14 });
  k.mover('lighthouse beam', { solid: false, motion: (t, p, q) => { p.set(176, 61, 128); q.setFromAxisAngle(UP, t * 0.8); }, build: () => { for (const r of [0, 180]) k.group({ rot: r }, () => k.cyl(1.6, 74, { mat: 'beam', rot: [90, 0, 0], r2: 9, sides: 14, open: true, solid: false })); } });
}

// ------------------------------------------------------------------------------------------------------ penguin bowl

export function bowlSet(k: TrackKit): void {
  k.prop('penguin', () => penguin(k)); k.prop('penguin scarf', () => penguin(k, { scarf: C.red })); const P = (x: number, y: number, z: number, yaw: number, s = 1): void => { k.place(k.rng.chance(0.2) ? 'penguin scarf' : 'penguin', { at: [x, y, z], rot: yaw + k.rng.range(-16, 16), scale: s * k.rng.range(0.82, 1.08), solid: false }); };
  for (let i = 0; i < 13; i++) P(69.5 + i * 3, 5.4, LANE.z + 11.6 + (i % 2) * 2.6, 180); for (let i = 0; i < 6; i++) P(73 + i * 6, 5.4, LANE.z + 18, 180); for (const x of [66, 73, 90, 101]) P(x, 3.2, LANE.z - 9.4, 0, 0.9);
  // scoreboard over the way out
  k.group({ at: [POLAR.x1 - 0.7, 25, LANE.z], rot: -90 }, () => { k.box(25, 6.6, 0.8, flat(C.ink, [0, -3.3, -0.2])); for (const y of [-3.4, 3.2]) k.box(25, 0.3, 1, lamp(C.exit, [0, y, 0])); k.sign({ at: [0, 1.1, 0.3], size: [22, 3], text: 'PENGUIN BOWL', fg: '#7dffc9', glow: 1.3 }); k.sign({ at: [0, -1.8, 0.3], size: [22, 2.2], text: 'STRIKE!   CATS 300   PENGUINS 12', fg: C.gold }); });
  // skittles in evening dress
  k.knockKind('skittle', { radius: 0.62, height: 2.6, sound: 'wood', build: () => { k.lathe([[0.42, 0], [0.62, 0.35], [0.68, 0.9], [0.5, 1.5], [0.32, 1.85], [0.42, 2.12], [0.36, 2.4], [0.2, 2.58], [0, 2.63]], { ...flat('#1c2544'), sides: 14 }); k.ball(0.55, flat(C.white, [0, 0.85, 0.22], { scale: [0.9, 1.25, 0.95], seg: 12 })); for (const q of [-1, 1]) { k.ball(0.1, flat(C.white, [q * 0.17, 2.3, 0.33], { seg: 6 })); k.ball(0.05, flat('#10142a', [q * 0.17, 2.3, 0.42], { seg: 5 })); } k.cone(0.12, 0.4, { ...flat('#ff9b3d', [0, 2.1, 0.32], { rot: [96, 0, 0] }), sides: 5 }); k.torus(0.4, 0.09, { ...flat(C.red, [0, 1.72, 0]), seg: 10, sides: 5 }); } });
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) k.knock('skittle', [102.4 + r * 1.7, 3.06, LANE.z + 2.2 + (i - r / 2) * 1.9], { rot: -90 });
}

// --------------------------------------------------------------------------------------------- touch pool, gift shop

export function poolSet(k: TrackKit): void {
  const x0 = 109, x1 = 180, z0 = -142, z1 = -24; for (const [a, b, w, yaw] of [[x1 - 1.1, (z0 + z1) / 2, z1 - z0 - 2, -90], [(x0 + x1) / 2, z1 - 1.1, x1 - x0 - 2, 180], [(x0 + x1) / 2, z0 + 1.1, x1 - x0 - 2, 0]] as [number, number, number, number][]) k.box(w, 28, 0.2, { mat: 'beach', at: [a, 0.2, b], rot: yaw });
  // an island for whoever does not want to be touched
  const x = POOL[0] - 7.5, z = POOL[2] - 2; k.ball(5.4, { mat: 'sand', at: [x - 2, -0.4, z + 1], scale: [1, 0.3, 0.9], seg: 14 }); k.cyl(0.7, 9, { mat: 'flat', only: 'collision', at: [x - 2, 0, z + 1], sides: 8 }); k.deco(() => N.palm(k, [x - 2, 0.7, z + 1], { scale: 0.34, seed: 1, rot: 250 }));
  plate(k, [112.4, 11, -92], 90, [12, 4.4], 'TOUCH POOL\nPAWS GENTLY', C.ink, C.gold);
  k.box(0.5, 4.8, 28, flat('#a3283c', [110.3, 17.7, -42])); k.sign({ at: [110.62, 20.1, -42], rot: 90, size: [27, 4], text: 'EXIT THROUGH THE GIFT SHOP', fg: C.cream, bg: '#c93a50' });
  for (const [px, pz, c] of [[173, -104, C.coral], [174, -82, C.gold], [172.5, -58, C.pink]] as [number, number, Hex][]) { k.cyl(0.22, 8, { ...flat(C.white, [px, 0.2, pz]), sides: 6 }); k.cone(4.6, 2, { ...flat(c, [px, 7.2, pz]), sides: 10, solid: false }); k.cone(4.7, 1.9, { ...flat(C.cream, [px, 7.05, pz]), sides: 10, solid: false }); k.group({ at: [px - 2, 0.3, pz + 3.4], rot: 255 }, () => { k.box(2.2, 0.25, 4.6, flat(c, [0, 0.9, 0.3])); k.box(2.2, 0.25, 3, flat(c, [0, 1, -2.4], { rot: [52, 0, 0] })); }); k.spectator([px - 2, 1.5, pz + 3.4], 262, { pose: 'loaf' }); }
  k.ball(2.3, { mat: 'beachball', at: [171.4, 3.2, -65], rot: [24, 0, 32], seg: 16, solid: false });
}
