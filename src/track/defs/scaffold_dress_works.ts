// Scaffold Scramble, dressing: the works round the start straight. A digger with a paw, a scoop of the matching size, conveniences, offices, an echo.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as S from '../props/street.ts';
import { paintOn } from './scaffold_dress_climb.ts';
import { C } from './scaffold_dress_yard.ts';
import { board, hat, Sticks } from './scaffold_parts.ts';
import type { Plan } from './scaffold_plan.ts';

const RAD = Math.PI / 180, GROUND = -0.06, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), q1 = new Quaternion();

/** A paw as big as a bucket, toes along +z, claws out. */
export function paw(k: TrackKit, at: V3, rot: V3, s: number, fur: Hex, toes: Hex): void {
  k.group({ at, rot, scale: s }, () => { k.ball(1.5, { mat: 'paint', tint: fur, at: [0, 0, 0], scale: [1.05, 0.8, 1.15], seg: 14 }); for (const [x, z] of [[-1.15, 1], [-0.42, 1.55], [0.42, 1.55], [1.15, 1]] as const) { k.ball(0.62, { mat: 'paint', tint: toes, at: [x, -0.1, z], scale: [0.95, 0.95, 1.15], seg: 10 }); k.cone(0.16, 0.7, { mat: 'paint', tint: C.ink, at: [x * 1.08, -0.3, z + 0.5], rot: [116, 0, 0], sides: 5 }); } });
}

/** Digger with ears. It does what paws do in litter. */
function digger(k: TrackKit, name: string, at: V3, yaw: number, tint: Hex): void {
  k.group({ at, rot: yaw }, () => k.deco(() => {
    for (const q of [-1, 1]) { k.box(1.8, 2, 7.8, { mat: 'dark', at: [q * 2.4, -0.2, 0], round: 0.8 }); for (const i of [-1, 0, 1]) k.cyl(0.62, 0.16, { mat: 'paint', tint: C.steel, at: [q * 3.28, 0.8, i * 2.2], rot: [0, 0, 90], sides: 10 }); }
    k.cyl(2, 0.9, { mat: 'dark', at: [0, 1.6, 0], sides: 14 }); k.box(6, 2.5, 6.4, { mat: 'gloss', tint, at: [0, 2.4, -0.8], round: 0.7 }); k.box(3, 3.9, 3.4, { mat: 'gloss', tint, at: [-1.4, 4.4, 0.2], round: 0.5 }); k.box(2.3, 2.1, 0.2, { mat: 'pane', at: [-1.4, 5.4, 1.88] }); for (const q of [-1, 1]) k.box(0.2, 2.1, 2.3, { mat: 'pane', at: [-1.4 + q * 1.48, 5.4, 0.2] });
    for (const q of [-1, 1]) k.cone(0.8, 1.5, { mat: 'gloss', tint, at: [-1.4 + q * 0.92, 8.1, 0.2], rot: [0, 45, 0], sides: 4 }); k.cyl(0.24, 1.8, { mat: 'dark', at: [2, 4.8, -2.6], sides: 6 }); k.extrude([[-0.7, 0], [-0.62, 1], [-0.72, 1.7], [-0.3, 1.36], [0.3, 1.36], [0.72, 1.7], [0.62, 1], [0.7, 0]], 0.1, { mat: 'dark', at: [-1.4, 5.4, 1.96] });
  }));
  const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD), p0: V3 = [at[0] + 1.4 * c + 1.6 * s, at[1] + 4.2, at[2] - 1.4 * s + 1.6 * c];
  k.mover(`${name}Arm`, { solid: false, motion: (t, p, q) => { // reach out, down, rake it home, up again
    const u = t * 2.3, reach = 0.16 * Math.sin(u), lift = 0.13 * Math.cos(u); p.set(p0[0] + s * reach * 9, p0[1] + reach * 1.2, p0[2] + c * reach * 9); q.setFromAxisAngle(Y, yaw * RAD + 0.05 * Math.sin(u * 0.31)).multiply(q1.setFromAxisAngle(X, -lift)); }, build: () => {
    k.box(1.1, 1.3, 7, { mat: 'gloss', tint, at: [0, 0, 2.4], rot: [-42, 0, 0], round: 0.3 }); k.box(0.9, 1.1, 6, { mat: 'gloss', tint, at: [0, 1.2, 7.4], rot: [58, 0, 0], round: 0.3 }); k.cyl(0.5, 1.8, { mat: 'dark', at: [0.9, 4.9, 5.4], rot: [0, 0, 90], sides: 8 }); const T = new Sticks(); T.add([0, 0.2, 1.6], [0, 4.2, 4.4], 0.22); T.done(k, 'tube'); paw(k, [0, -1.6, 9.2], [58, 0, 0], 1.25, '#f2a24e', C.cream);
  } });
}

/** The speed bump is asleep, as they are. What lies on the road is paint: nobody is slowed down on the way home. */
export function policeman(k: TrackKit, B: Plan, turn = 0): void { // `turn` = 180 if they come from the other side: his notice looks at them
  const s0 = B.at.pom - 17, w = B.w(s0), up = 3.4, NAVY = '#2b3a78'; // his desk lifts him over the fence, or nobody would see him
  k.add(G.sweep(B.frames(s0 - 1.5, s0 + 1.5, 0.3), (f) => { const y = 0.03 + 0.1 * Math.cos(((f.s - s0) / 1.5) * 1.5708); return [[0.8 - f.w, y], [f.w - 0.8, y]]; }, { smooth: true }), { mat: 'hazard', solid: false });
  k.group({ at: B.p(s0 + 1, w + 8.8, up), rot: B.deg(s0) + 14 }, () => k.deco(() => {
    k.box(8.4, up + 0.06, 12.8, { mat: 'paint', tint: NAVY, at: [0.6, -up - 0.06, -0.4], round: 0.2 }); k.box(8.6, 1.1, 13, { mat: 'chequer', at: [0.6, -1.5, -0.4] });
    k.ball(2.6, { mat: 'plushPlum', at: [0, 1.5, 0.6], scale: [1, 0.72, 1.6], seg: 18 }); k.ball(1.9, { mat: 'plushPlum', at: [-0.3, 1.7, -4.2], scale: [1.15, 0.92, 1], seg: 16 }); k.ball(0.8, { mat: 'plushCream', at: [-0.3, 1.1, -5.7], scale: [1.4, 0.8, 0.7], seg: 10 }); k.ball(0.22, { mat: 'paint', tint: C.rose, at: [-0.3, 1.55, -6.25], seg: 6 });
    for (const q of [-1, 1]) { k.cone(0.8, 1.6, { mat: 'plushPlum', at: [-0.3 + q * 1.5, 2.7, -4.1], rot: [0, 45, -q * 16], sides: 4 }); k.tube([[-0.3 + q * 0.45, 2.2, -5.95], [-0.3 + q * 0.85, 2, -5.98], [-0.3 + q * 1.3, 2.25, -5.7]], 0.09, { mat: 'paint', tint: C.ink, sides: 5 }); k.ball(0.75, { mat: 'plushCream', at: [-0.3 + q * 1.5, 0.5, -5.2], scale: [0.9, 0.7, 1.5], seg: 10 }); }
    k.tube([[0.4, 0.7, 4.4], [2.6, 0.6, 4.4], [3.6, 0.6, 2], [3.2, 0.7, -0.6]], 0.55, { mat: 'plushPlum', sides: 8 }); k.ball(0.62, { mat: 'plushCream', at: [3.2, 0.72, -0.8], seg: 8 });
    k.group({ at: [-0.3, 3.15, -4.5], rot: [-10, 0, 9] }, () => { k.cyl(1.05, 0.55, { mat: 'paint', tint: C.ink, sides: 16 }); k.cyl(1.2, 0.6, { mat: 'paint', tint: NAVY, at: [0, 0.5, 0], r2: 1.6, sides: 16 }); k.cyl(1.1, 0.14, { mat: 'gloss', tint: C.ink, at: [0, 0.05, -0.6], scale: [1, 1, 0.9], sides: 16 }); k.ball(0.36, { mat: 'gloss', tint: C.yellow, at: [0, 0.8, -1.4], scale: [1, 1, 0.4], seg: 8 }); });
  }));
  k.deco(() => board(k, B.p(s0 + 8.6, w + 8.2), B.deg(s0) + 194 + turn, 12, 5.4, 7.4, 'paint', () => { k.sign({ at: [0, 11, 0.3], size: [11, 3.2], text: 'SLEEPING\nPOLICEMAN', fg: C.ink, font: 'display' }); k.sign({ at: [0, 8.4, 0.3], size: [8, 1.4], text: 'since Tuesday', fg: C.red, font: 'hand' }); }, C.yellow));
}

/** THIS IS SAND, says the sign. */
export function litterworks(k: TrackKit, B: Plan): void {
  digger(k, 'burier', [3, 23.4, -50], 118, C.teal);
  k.deco(() => {
    k.group({ at: [37.4, 12.4, -72.8], rot: [-50, 160, 5] }, () => { // the scoop, where somebody left it
      const m = { mat: 'gloss', tint: C.rose }; for (let i = -3; i <= 3; i++) k.box(0.95, 0.7, 13, { ...m, at: [i * 1.62, 0, -6.5] }); k.box(11.6, 0.7, 1.7, { ...m, at: [0, 0, -13] }); k.box(11, 0.7, 1, { ...m, at: [0, 0, -6.5] }); k.box(12.4, 4, 1, { ...m, at: [0, 0, 0], round: 0.4 });
      for (const q of [-1, 1]) k.extrude([[0, 0], [13.6, 0], [13.6, 0.9], [0, 3.8]], 0.8, { ...m, at: [q * 5.9, 0, 0], rot: 90 }); k.box(3.2, 1.6, 15, { ...m, at: [0, 1.2, 7.6], round: 0.7 }); k.torus(1.7, 0.6, { ...m, at: [0, 2, 16.4], seg: 16, sides: 7 });
    });
    board(k, [60, GROUND, -78.6], 112, 11, 6.6, 3.2, 'paint', () => { k.sign({ at: [0, 7.6, 0.3], size: [10, 2.6], text: 'THIS IS SAND', fg: C.ink, font: 'display' }); k.sign({ at: [0, 4.9, 0.3], size: [6.4, 2], text: 'please', fg: C.red, font: 'hand' }); k.sign({ at: [0, 6.6, -0.3], rot: 180, size: [8, 2], text: 'STILL SAND', fg: C.ink, font: 'display' }); }, C.yellow);
    // it gets everywhere, and everybody who comes down carries some of it along
    const spill = (x: number, z: number, a: number, b: number, heap = true): void => { const n = 22, P = Array.from({ length: n }, (_, i): [number, number] => { const t = (i / n) * Math.PI * 2, r = 1 + 0.2 * Math.sin(t * 3 + x) + 0.13 * Math.sin(t * 5 + z * 2) + 0.07 * Math.sin(t * 9 + x); return [Math.cos(t) * r * a, Math.sin(t) * r * b]; }); if (heap) k.extrude(P, 0.07, { mat: 'litter', at: [x, 0.02, z], rot: [-90, 0, 0] }); for (let i = 0; i < 9; i++) { const t = i * 2.4 + x, r = (heap ? 1.25 : 0.5) + (i % 4) * 0.22; k.ball(0.11 + (i % 3) * 0.06, { mat: 'paint', tint: '#eee3dc', at: [x + Math.cos(t) * r * a, 0.12, z + Math.sin(t) * r * b], seg: 4 }); } };
    spill(95.4, -46.6, 3.6, 2.4, false); spill(96.6, -55.4, 2.6, 1.9, false); spill(101.6, -40.6, 2.5, 1.6, false); spill(70, -79.4, 3, 1.3); spill(84, -76.4, 3.4, 1.9);
    for (const [side, gait, from, to] of [[-2.6, 2.4, 33, 84], [2.2, 2.7, 34, 108], [5, 2.2, 36, 62]] as const) for (let s = from, i = 0; s < to; s += gait, i++) { const q = i % 2 ? 1 : -1, w = 1.9 - (0.9 * (s - from)) / (to - from); paintOn(k, B, s, side + q * 0.7 + 0.7 * Math.sin(s * 0.13), [w, w], { icon: 'paw', fg: '#fff3e8', turn: -q * 9 }); }
  });
}

/** Three cabins, one of them occupied, and those who would like it to be free. */
export function conveniences(k: TrackKit): void {
  const [x, z, r] = [140, -113, -3], q0 = r * RAD; k.mover('occupied', { solid: false, motion: (t, p, q) => { const u = t % 6.4, a = u < 1.5 ? 0.07 * Math.sin(u * 34) * Math.sin((u / 1.5) * Math.PI) : 0; p.set(x, GROUND + Math.abs(a) * 3, z); q.setFromAxisAngle(Y, q0 + a * 0.6).multiply(q1.setFromAxisAngle(Z, a)); }, build: () => {
    k.box(4.6, 8.6, 4.6, { mat: 'boardblue', round: 0.3 }); k.box(4.9, 0.9, 4.9, { mat: 'white', at: [0, 8.4, 0], round: 0.4 }); k.box(3.5, 7, 0.2, { mat: 'white', at: [0, 0.5, 2.3] }); k.cyl(0.28, 2, { mat: 'dark', at: [1.5, 9, -1.5], sides: 6 }); k.sign({ at: [0, 5.9, 2.46], size: [1.8, 1.8], icon: 'paw', fg: C.blue }); k.sign({ at: [0, 8.05, 2.5], size: [4.4, 1], text: 'PAWTALOO', fg: C.cream, bg: '#2c6f9e', font: 'display' }); k.sign({ at: [0.9, 3.7, 2.46], size: [1.5, 0.8], text: 'ENGAGED', fg: C.cream, bg: C.red, font: 'display' });
  } });
  k.blocker(4.6, 9, 4.6, { at: [x, GROUND, z], rot: r }); k.deco(() => { for (const [dx, dz, yaw, pose] of [[0.4, 5, 176, 'sit'], [1.6, 7.4, 184, 'wave'], [0.6, 9.6, 170, 'sit']] as const) k.spectator([x + dx, GROUND, z + dz], yaw, { pose }); k.cyl(2.6, 0.12, { mat: 'print', tint: '#eee3dc', at: [146, 0, -110.6], scale: [1.3, 1, 0.8], sides: 14 }); });
}

/** The state of affairs changes now and then. Never for long. */
export function counter(k: TrackKit): void {
  const [x, y, z, r] = [160, GROUND, -109, 66], c = Math.cos(r * RAD), s = Math.sin(r * RAD), at = (u: number, v: number, w: number): V3 => [x + u * c + w * s, y + v, z - u * s + w * c], P = at(3.9, 7.7, 0.62);
  k.mover('counter', { solid: false, motion: (t, p, q) => { const u = t % 12.5, up = 9.6, a = u < up ? (u < 0.5 ? 0.16 * Math.sin(u * 30) * (1 - u * 2) : 0) : u < up + 0.3 ? ((u - up) / 0.3) * Math.PI : u < 12.3 ? Math.PI : Math.PI * (1 - (u - 12.3) / 0.2); p.set(P[0], P[1], P[2]); q.setFromAxisAngle(Y, r * RAD).multiply(q1.setFromAxisAngle(X, -a)); }, build: () => { k.box(3.6, 4.6, 0.16, { mat: 'dark', at: [0, -2.3, -0.08], round: 0.07 }); k.sign({ at: [0, 0, 0.1], size: [3.4, 4.4], text: '0', fg: C.yellow, font: 'display' }); k.sign({ at: [0, 0, -0.1], rot: [180, 0, 0], size: [3.4, 4.4], text: '1', fg: '#9fe0a0', font: 'display' }); } });
  // noughts wear out
  k.deco(() => { ([[2.6, 0, 1.6, 74, 8], [4.6, 0, 1.4, 70, -14], [3.4, 0.4, 2.4, 82, 40], [6, 0, 2.6, 84, -50], [1, 0, 3, 86, 24]] as const).forEach(([u, v, w, lean, roll]) => { k.group({ at: at(u, v + 0.5, w), rot: [0, r + roll, 0] }, () => k.group({ rot: [-lean, 0, 0] }, () => { k.box(3.4, 4.4, 0.16, { mat: 'dark', at: [0, -1, 0], round: 0.07 }); k.sign({ at: [0, 1.2, 0.18], size: [3.2, 4.2], text: '0', fg: C.yellow, font: 'display' }); })); }); k.spectator(at(-3.4, 0, 1.8), 74, { pose: 'loaf' }); hat(k, at(-1.5, 0, 2.2), 40); });
}

/** Somebody at a window, as a shadow against the light. */
function peeper(k: TrackKit, x: number, y: number, z: number, s = 1): void { k.extrude([[-1.5, 0], [-1.3, 1.1], [-0.95, 1.5], [-0.98, 2.3], [-0.85, 3.1], [-0.35, 2.7], [0.35, 2.7], [0.85, 3.1], [0.98, 2.3], [0.95, 1.5], [1.3, 1.1], [1.5, 0]], 0.06, { mat: 'dark', at: [x, y, z], scale: [s, s, 1] }); }

/** What makes three boxes offices. */
export function offices(k: TrackKit): void {
  k.deco(() => {
    k.group({ at: [104, -0.1, -121], rot: 4 }, () => { peeper(k, -7.2, 3.6, 4.62); peeper(k, 1.6, 3.6, 4.62, 0.8); }); k.group({ at: [107, 9.3, -121.6], rot: -2 }, () => { peeper(k, -5.6, 3.6, 4.62, 0.62); S.satelliteDish(k, [7.6, 9.3, 0], { scale: 0.42, rot: 30, solid: false }); S.airCon(k, [-7.6, 9.3, -1.6], { mount: 'roof', scale: 0.42, solid: false }); });
    k.group({ at: [76, -0.1, -123], rot: -7 }, () => { peeper(k, -6, 3.6, 4.62); S.ventPipe(k, [6.6, 9.3, -1.4], { kind: 'turbine', scale: 0.5, solid: false }); S.tvAntenna(k, [-8, 9.3, -2], { scale: 0.42, perch: true, solid: false }); for (let i = 0; i < 6; i++) k.box(1.9, 0.12, 3, { mat: 'paint', tint: i % 2 ? C.cream : C.red, at: [-7.9 + i * 1.9, 7.4, 5.9], rot: [18, 0, 0] }); });
    // today's menu
    k.group({ at: [82, GROUND, -115.6], rot: 34 }, () => { for (const q of [-1, 1]) k.box(4.4, 5.6, 0.25, { mat: 'paint', tint: q > 0 ? '#3c4a58' : C.kraft2, at: [0, 0, q * 0.9], rot: [-q * 9, 0, 0] }); k.sign({ at: [0, 4.5, 0.84], rot: [-9, 0, 0], size: [4, 1.2], text: 'TODAY: TUNA', fg: C.cream, font: 'hand' }); k.sign({ at: [0, 2.6, 1.14], rot: [-9, 0, 0], size: [4, 1.8], text: 'TOMORROW:\nTUNA', fg: C.cream, font: 'hand' }); });
    S.stringLights(k, [93, 18.6, -117.6], [87, 9.4, -118.6], { scale: 0.5, sag: 1.2 }); S.stringLights(k, [65.4, 9.2, -117.6], [46, 11, -114], { scale: 0.5, sag: 1.8 }); k.cyl(0.2, 11.4, { mat: 'tube', at: [46, GROUND, -114], sides: 6 });
    // four boots a worker, neatly paired
    for (let i = 0; i < 12; i++) { const g = Math.floor(i / 4), c: Hex = [C.yellow, C.teal, C.rose][g], u = 85.4 + i * 0.95 + g * 0.9; k.box(0.62, 1.5, 0.7, { mat: 'gloss', tint: c, at: [u, GROUND, -112.6], round: 0.2 }); k.box(0.62, 0.62, 1.25, { mat: 'gloss', tint: c, at: [u, GROUND, -112.3], round: 0.22 }); }
    // the noticeboard with the working hours
    board(k, [206, GROUND, -107.4], 44, 12, 9.4, 4.7, 'paint', () => { k.box(12, 2.3, 0.12, { mat: 'paint', tint: C.orange, at: [0, 11.9, 0.24] }); k.sign({ at: [0, 13.05, 0.34], size: [11, 1.9], text: 'WORKING HOURS', fg: C.cream, font: 'display' }); (['MON  NAP', 'TUE  NAP', 'WED  LUNCH', 'THU  NAP', 'FRI  OFF'] as const).forEach((l, i) => k.sign({ at: [0, 10.8 - i * 1.28, 0.3], size: [10, 1.2], text: l, fg: C.ink, font: 'hand' })); }, C.cream);
    S.bench(k, [214, GROUND, -106.6], { scale: 0.42, rot: 14, solid: false }); k.spectator([212.6, 1.9, -106.4], 20, { pose: 'sleep' }); S.vendingMachine(k, [221.6, GROUND, -107.6], { scale: 0.4, rot: 24, solid: false }); S.crate(k, [198, GROUND, -108.6], { scale: 0.5, rot: 10, fill: 'fish', solid: false }); S.crate(k, [192.6, GROUND, -110.6], { scale: 0.5, rot: -14, icon: 'fish', solid: false }); S.crate(k, [193, 4.1, -110.4], { scale: 0.44, rot: 20, solid: false });
  });
}

/** The big pipe answers. */
export function echo(k: TrackKit, short: Plan): void {
  for (const [s, w] of [[8, 8.6], [17.5, 6], [25, 4], [30.6, 2.5], [34.6, 1.5]] as const) { const a = 16 * RAD, p = short.p(s, Math.cos(a) * 5.9, 6 + Math.sin(a) * 5.9); k.sign({ at: p, rot: [16, short.deg(s) + 90, 0], size: [w, w * 0.42], text: 'MEOW', fg: C.orange, font: 'brush' }); }
  k.group({ at: [111.2, 12.7, -57.5], rot: -90 }, () => k.deco(() => { k.box(9.6, 1.7, 0.3, { mat: 'paint', tint: C.cream, rot: [0, 0, 2.4] }); k.sign({ at: [0, 0.86, 0.2], rot: [0, 0, 2.4], size: [9, 1.5], text: 'NOT A SHORT CUT', fg: C.ink, font: 'display' }); }));
}

/** Between the two ways home: a generator, somebody's supper, tools that are resting. Low, because those who sail in overhead need the room. */
export function islands(k: TrackKit): void {
  k.deco(() => {
    // north island: the night shift has its lamps out already
    for (const [x, z, r] of [[166, -36, 20], [193, -37.4, -30]] as const) { const T = new Sticks(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + r * RAD; T.add([x + Math.sin(a) * 1.7, GROUND, z + Math.cos(a) * 1.7], [x, 5.4, z], 0.12); } T.done(k, 'tube'); k.group({ at: [x, 5.6, z], rot: [14, r + 150, 0] }, () => { for (const q of [-1, 1]) { k.box(2, 1.5, 0.7, { mat: 'paint', tint: C.yellow, at: [q * 1.15, -0.7, 0], round: 0.2 }); k.box(1.6, 1.1, 0.1, { mat: 'lampglow', at: [q * 1.15, -0.5, 0.36] }); } }); }
    k.box(6.4, 3.4, 3.6, { mat: 'gloss', tint: C.teal, at: [174.6, GROUND + 0.6, -36.6], rot: 8, round: 0.4 }); for (const q of [-1, 1]) k.cyl(0.8, 0.5, { mat: 'dark', at: [174.6 + q * 2, 0.7, -34.6], rot: [90, 8, 0], sides: 10 }); k.sign({ at: [174.35, 2.4, -38.46], rot: 188, size: [5, 1.5], text: 'PURR 3000', fg: C.cream, font: 'display' }); k.spectator([174.4, 3.94, -36.6], 200, { pose: 'sleep' });
    S.cableDrum(k, [184, GROUND, -36.8], { scale: 0.42, color: C.rose, solid: false }); k.spectator([180.8, GROUND, -36], 100, { pose: 'sit' }); k.spectator([187, GROUND, -35.4], 245, { pose: 'loaf' }); H.mug(k, [183.2, 3.1, -36.4], { scale: 0.7, solid: false }); S.toolBox(k, [159.6, GROUND, -35.4], { scale: 0.42, rot: 160, solid: false }); S.brickStack(k, [203, GROUND, -35.6], { scale: 0.44, rot: 24, solid: false });
    // south island, inside the short way home
    S.dumpster(k, [168, GROUND, -72.6], { scale: 0.46, rot: 62, color: C.plum, open: true, solid: false }); S.binBags(k, [161.6, GROUND, -70.4], { scale: 0.44, rot: 30, solid: false }); S.wheelbarrow(k, [178, GROUND, -76], { scale: 0.46, rot: -40, load: 'bricks', solid: false }); S.barrel(k, [163.4, GROUND, -61.6], { scale: 0.46, kind: 'oil', solid: false }); S.barrel(k, [166.6, GROUND, -62.4], { scale: 0.46, kind: 'oil', color: C.teal, solid: false }); S.barrel(k, [164.4, GROUND, -65], { scale: 0.46, kind: 'wood', solid: false }); S.pallet(k, [179.6, GROUND, -66], { scale: 0.5, n: 3, rot: 12, solid: false });
  });
}
