// PURRMAFROST: the Naptilus. She came for the fish, stayed for a nap, and the ice closed. Nose in the sun, tail in the cavern, and everybody on board asleep.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, lamp, shine } from './ice_look.ts';
import * as P from './ice_plan.ts';

const { l: L, r: R, hull: H, axis: A } = P.SUB, RAD = Math.PI / 180;
/** Out of the tube and into the ribs. */
export const FIRE: V3[] = [P.sub(L - 1, P.CHUTE.side, 5), [104, -44, P.Z + 3], [74, -59, P.Z], [38, P.Y.cave, P.Z]];
/** A circle round the axis as a cross-section seen from inside. */
const ring = (r: number, n = 24): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [-Math.sin(a) * r, Math.cos(a) * r + A]; });
/** A place on the wall: `deg` from straight up, + = to the left, at `z`. */
const wall = (deg: number, z: number, r = R): V3 => [Math.sin(deg * RAD) * r, A + Math.cos(deg * RAD) * r, z];
const LAMP: Hex = '#ffd98a', LEVEL = new Vector3(0, 0, 1);

/** Everything on board, in the submarine's own space: z from the mouth to the tail, y = 0 the floor, +x = left of whoever runs in at the mouth. `open` = both ends are a way through. */
export function naptilus(k: TrackKit, o: { at: V3; yaw: number; pitch: number; /** one runs from the tail to the mouth */ back?: boolean }): void {
  k.group({ at: o.at, rot: [o.pitch, o.yaw, 0] }, () => { shell(k); face(k); k.deco(() => { tower(k); fittings(k, o.back); }); mouth(k, o.back); quarters(k); bridge(k); engine(k); stern(k); });
}

/** The sides of the torpedo slide grow out of the deck: whoever comes in crooked runs up them instead of into them. */
const rim = (s: number): number => 0.05 + 0.95 * Math.min(1, s / 12);
function shell(k: TrackKit): void {
  const steps = (n: number, f: (z: number) => V3): { p: V3 }[] => Array.from({ length: n }, (_, i) => ({ p: f((i / (n - 1)) * L) }));
  const part = (z0: number, z1: number, tint: Hex): void => { k.sweep([{ p: [0, 0, z0] }, { p: [0, 0, z1] }], ring(R), { mat: 'inside', tint, step: 6, straight: true, id: 0.21 }); };
  part(0, 20, '#ff9fb0'); part(20, 62, '#9fc6d8'); part(62, 100, '#c9d49a'); part(100, L, '#e2a86a');
  k.group({ at: [0, A, 0], rot: [90, 0, 0] }, () => k.lathe([[R, 0], [R + 1.6, -1.3], [H - 2.2, -1.2], [H - 0.5, 0.8], [H, 4.5], [H + 0.5, 40], [H, L - 26], [H - 1.4, L - 8], [R + 1, L + 0.5], [R, L]], { mat: 'hull', sides: 40, id: 0.33 }));
  k.sweep(steps(44, (z) => [0, P.subFloor(z), z]), [[-8.2, 0], [8.2, 0]], { mat: 'deck', step: 2 }); k.deco(() => k.sweep(steps(44, (z) => [0, P.subFloor(z) + 0.05, z]), [[-3.6, 0], [3.6, 0]], { mat: 'carpet', step: 2, id: 0.7 }));
  // the torpedo slide, on brackets
  const f = (i: number): number => P.CHUTE.from + (i / 39) * (P.CHUTE.to - P.CHUTE.from); k.sweep(Array.from({ length: 40 }, (_, i) => ({ p: [P.CHUTE.side, P.chuteUp(f(i)), f(i)] as V3 })), (q) => { const u = rim(q.s); return [[-3.1, 1.9 * u], [-2.6, 0.7 * u], [-1.5, 0.05], [0, -0.1 * u], [1.5, 0.05], [2.6, 0.7 * u], [3.1, 1.9 * u]]; }, { mat: 'chute', step: 2 });
  k.deco(() => { for (const q of [-1, 1]) k.tube(Array.from({ length: 24 }, (_, i): V3 => { const z = P.CHUTE.from + (i / 23) * (P.CHUTE.to - P.CHUTE.from); return [P.CHUTE.side + q * 3.1, P.chuteUp(z) + 1.95 * rim(z - P.CHUTE.from), z]; }), 0.2, { ...shine(C.red), sides: 6, step: 3 }); });
}

/** Two eyes, two ears, a nose, whiskers: whoever built her had one thing on their mind. The mouth is the way in. */
function face(k: TrackKit): void {
  k.deco(() => {
    for (const q of [-1, 1]) {
      const e = wall(q * 33, 1.2, H - 1.5); k.group({ at: e, rot: [0, 0, -q * 16] }, () => { k.ball(3.5, { ...shine('#fff8ea'), scale: [1, 1.1, 0.75], seg: 20 }); k.ball(1.9, { ...shine('#22386e', [-q * 0.5, -0.5, -2.1]), scale: [0.95, 1.15, 0.5], seg: 14 }); k.ball(0.55, lamp(C.white, [-q * 0.1, 0.4, -3], { seg: 8 })); k.ball(3.7, { mat: 'hull', part: 0.5, at: [0, 0.35, 0.05], scale: [1.03, 1.1, 0.86], rot: [20, 0, q * 8], seg: 20, id: 0.33 }); }); // the lids have been that heavy for forty years
      k.group({ at: wall(q * 30, 12, H - 1.5), rot: [6, 0, -q * 24] }, () => { k.extrude([[-4.4, 0], [4.4, 0], [q * 1.4, 9]], 2.2, { mat: 'hull', at: [0, 0, 0], id: 0.33 }); k.extrude([[-2.7, 0.9], [2.7, 0.9], [q * 0.9, 6.6]], 0.2, { ...flat('#ff9fb0', [0, 0, -1.2]) }); });
      for (let i = 0; i < 3; i++) { const a = wall(q * (78 + i * 14), 0.6, H - 1.6); k.tube([a, [a[0] + q * 7, a[1] + 1.4 - i * 1.7, -2], [a[0] + q * 15, a[1] + 0.6 - i * 3, -1]], (u) => 0.26 - 0.16 * u, { ...shine('#fff8ea'), sides: 5, step: 2 }); }
    }
    k.ball(2, { ...shine('#ff7f98', [0, A + R + 1.9, -1.6]), scale: [1.3, 0.85, 0.7], seg: 14 }); // the nose
    for (const q of [-1, 1]) for (let i = 0; i < 2; i++) k.cone(0.9, 2.6 + i * 0.6, { mat: 'cream', at: [q * (3.1 + i * 2.5), A + Math.sqrt(R * R - (3.1 + i * 2.5) ** 2) + 0.4, -0.5], rot: [180, 0, 0], sides: 8 });
    for (const q of [-1, 1]) k.sign({ at: [q * (H + 0.62), A + 2.4, 31], rot: q * 90, size: [26, 5.4], text: 'NAPTILUS', fg: C.navy, font: 'display' });
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { k.cyl(2, 0.5, { ...shine(C.brass, [q * (H + 0.1), A + 8.5 - i * 0.01, 14 + i * 9], { rot: [0, 0, -q * 90] }), sides: 18 }); k.cyl(1.45, 0.62, { ...lamp(LAMP, [q * (H + 0.1), A + 8.5, 14 + i * 9], { rot: [0, 0, -q * 90] }), sides: 18 }); }
  });
}

/** The tower sticks out of the snow a good way behind the nose; somebody uses it to dry socks. */
function tower(k: TrackKit): void {
  const z = 47, y = A + H - 1.5; k.extrude([[-3.6, -9], [0, -12], [3.6, -9], [3.6, 7], [0, 10.5], [-3.6, 7]], 15, { mat: 'hull', at: [0, y + 7.5, z], rot: [-90, 0, 0], id: 0.33 }); k.extrude([[-4.2, -9.6], [0, -13], [4.2, -9.6], [4.2, 7.4], [0, 11.2], [-4.2, 7.4]], 0.9, { ...shine(C.yellowDark), at: [0, y + 15, z], rot: [-90, 0, 0] });
  for (const q of [-1, 1]) { k.sign({ at: [q * 3.68, y + 9, z], rot: q * 90, size: [6, 6], icon: 'fish', fg: C.navy }); k.box(13, 0.7, 6, { mat: 'hull', at: [q * 9, y + 6, z + 1], rot: [0, q * 8, q * 4], round: 0.3, id: 0.33 }); }
  k.cyl(0.7, 11, { ...shine(C.brass, [0.6, y + 15.6, z - 3]), sides: 10 }); k.group({ at: [0.6, y + 26, z - 3], rot: [0, 160, 0] }, () => { k.box(2, 2.2, 3.4, shine(C.brass, [0, 0, 0.6], { round: 0.5 })); k.ball(0.95, shine('#fff8ea', [0, 1.1, 2.4], { seg: 12 })); k.ball(0.5, shine(C.navy, [0, 1.1, 3.1], { seg: 9 })); });
  k.cyl(0.18, 12, { ...flat(C.stick, [-1.6, y + 15.6, z + 5]), sides: 6 }); k.cloth([-1.6, y + 27, z + 5], [-1.6, y + 27, z + 13], [-1.6, y + 22, z + 13], [-1.6, y + 22, z + 5], { mat: 'cloth', tint: C.red, wave: 0.5, folds: 1.5, seg: 7 }); k.sign({ at: [-1.1, y + 24.5, z + 9], rot: 90, size: [4, 4], icon: 'moon', fg: C.white, double: true });
}

/** Rings, pipes and lamps from end to end. */
function fittings(k: TrackKit, back = false): void {
  for (let z = 10; z < L - 4; z += 13) k.group({ at: [0, A, z], rot: [90, 0, 0] }, () => k.torus(R - 0.05, 0.42, { ...shine(z < 20 ? '#e87f95' : z < 62 ? '#7fa8c0' : z < 100 ? '#a8b478' : '#c08448'), seg: 28, sides: 6 }));
  for (const [deg, r, c] of [[-30, 0.42, C.brass], [-37, 0.28, C.red], [24, 0.5, C.steel], [33, 0.3, C.brass]] as [number, number, Hex][]) k.tube(Array.from({ length: 13 }, (_, i) => wall(deg + (i % 4 === 3 ? 4 : 0), 6 + ((L - 12) * i) / 12, R - 0.8)), r, { ...shine(c), sides: 7, step: 4 });
  for (let z = 17, i = 0; z < L - 6; z += 13, i++) { const p = wall(i % 2 ? -9 : 9, z, R - 1.2); k.cyl(0.9, 0.7, { ...shine(C.brass, p), sides: 10 }); k.ball(0.85, lamp(LAMP, [p[0], p[1] - 0.1, p[2]], { seg: 10 })); if (i % 2 === 0) k.light([p[0], p[1] - 1.5, p[2]], LAMP, { radius: 20, intensity: 1.1 }); }
  for (const z of back ? [34, 44, 74, 84, 119, 137] /* between the pads */ : Array.from({ length: 8 }, (_, i) => 24 + i * 15)) k.sign({ at: [0, P.subFloor(z) + 0.12, z], rot: [-90, back ? 90 : 180, 0], size: [3, 3], icon: 'chevrons', fg: '#fff3c9', glow: 0.3 });
}

const sign = (k: TrackKit, z: number, deg: number, text: string, size: [number, number], o: { fg?: Hex; bg?: Hex; glow?: number } = {}): void => { const p = wall(deg, z, R - 0.75), side = Math.sign(deg); k.group({ at: p, rot: [0, -side * 118, 0] }, () => { k.box(size[0] + 0.4, size[1] + 0.4, 0.2, { ...flat(C.navy, [0, -size[1] / 2 - 0.2, -0.16]), solid: false }); k.sign({ at: [0, 0, 0], size, text, fg: o.fg ?? C.ink, bg: o.bg ?? C.cream, glow: o.glow }); }); };

function mouth(k: TrackKit, back = false): void {
  k.deco(() => { sign(k, 14, -62, 'WIPE YOUR PAWS\nBOTH PAIRS', [6.4, 3]); sign(k, 13.6, 50, 'TORPEDO\nSLIDE', [4.6, 2.8], { fg: C.white, bg: C.red }); k.sign({ at: [P.CHUTE.side, P.chuteUp(9) + 0.12, 9], rot: [-90, back ? 0 : 180, 0], size: [3, 3.4], icon: 'arrowU', fg: C.white, glow: 0.6 }); });
}

/** Three storeys of bunks. Forty years of sleep, and still five more minutes. */
function quarters(k: TrackKit): void {
  const quilts: Hex[] = [C.rasp, C.teal, C.mango, C.plum, C.green, '#5f8fe0']; k.deco(() => {
    for (let b = 0; b < 3; b++) { const z = 26 + b * 12.4; for (const q of [-4.4, 4.4]) k.box(0.5, 9.6, 0.5, shine(C.brass, [-5.5, 0, z + q])); for (let s = 0; s < 3; s++) { const y = 0.9 + s * 3.1, x = -7.1 + (s === 1 ? 0.35 : 0); k.box(3.2, 0.45, 9.2, shine(C.brass, [x, y, z])); k.box(3, 0.6, 8.8, flat('#fff6e4', [x, y + 0.4, z], { round: 0.2 })); k.ball(1.1, flat(C.white, [x, y + 1.1, z - 3.6], { scale: [1.1, 0.45, 0.8], seg: 10 })); k.box(3.1, 0.9, 5, { mat: 'quilt', tint: quilts[(b * 2 + s) % 6], at: [x, y + 0.75, z + 1.6], round: 0.35 }); } }
    sign(k, 57, -52, 'QUIET SHIFT\n1983 – TODAY', [6, 3.2]);
  });
  for (let b = 0; b < 3; b++) for (let s = 0; s < 3; s++) k.spectator([-6.9, 2.0 + s * 3.1, 26 + b * 12.4 - 2.6], k.rng.pick([-70, 60, 100]), { pose: 'sleep' });
  // one of them walks in his sleep, on the ceiling side of things: his slippers are still by the bed
  k.deco(() => { for (const q of [0, 0.9]) k.ball(0.6, flat(C.rasp, [-4.6 + q, 0.25, 30.5], { scale: [0.7, 0.5, 1.3], seg: 8 })); });
}

/** Sonar on the left wall, below the slide the wheel, on the right the captain's organ. */
function bridge(k: TrackKit): void {
  k.deco(() => {
    // the scope looks at the road from the right-hand wall, big enough to read while running past
    k.group({ at: [-6.6, 5, 70], rot: [0, 122, 0] }, () => { k.box(8.4, 9.4, 2, shine('#5c7a74', [0, -5, -1.4], { round: 0.5 })); k.cyl(3.5, 0.6, { ...shine(C.brass, [0, 0.6, -0.5], { rot: [90, 0, 0] }), sides: 28 }); k.cyl(3.1, 0.7, { mat: 'sonar', at: [0, 0.6, -0.5], rot: [90, 0, 0], sides: 28 }); for (let i = 0; i < 6; i++) k.ball(0.34, lamp([C.red, C.mango, '#7dff9a'][i % 3], [-2.6 + i * 1.04, -3.6, -0.3], { seg: 7 })); k.sign({ at: [0, -4.7, -0.32], size: [5.4, 1.3], text: 'SONAR SAYS: MEW', fg: C.cream }); });
    // organ
    k.group({ at: [-5.9, 0, 85], rot: [0, 100, 0] }, () => { k.box(8.6, 4.2, 2.6, { ...flat('#7a4630', [0, 0, -1.6]), round: 0.3 }); k.box(7.6, 0.4, 1.8, flat(C.cream, [0, 3.1, 0.3])); for (let i = 0; i < 9; i++) k.box(0.34, 0.2, 1, flat(C.ink, [-3.2 + i * 0.8, 3.5, 0])); for (let i = 0; i < 9; i++) { const h = 4.6 + 2.2 * Math.abs(i - 4) * 0.42; k.cyl(0.42, h, { ...shine(C.brass, [-3.6 + i * 0.9, 4.1, -1.9]), sides: 9 }); k.cone(0.42, 0.9, { ...shine(C.brass, [-3.6 + i * 0.9, 4.1 + h, -1.9]), sides: 9 }); } k.box(3, 1.5, 1.4, flat('#7a4630', [0, 0, 3.2], { round: 0.2 })); });
    // the wheel, and the periscope with nobody at it
    k.group({ at: [-6.4, 4.6, 95.5], rot: [0, 90, 0] }, () => { k.torus(2.2, 0.28, { ...shine('#9a5a34'), rot: [90, 0, 0], seg: 20, sides: 6 }); for (let i = 0; i < 4; i++) k.box(0.3, 5.8, 0.3, shine('#9a5a34', [Math.sin(i * 45 * RAD) * -2.9, Math.cos(i * 45 * RAD) * -2.9, 0], { rot: [0, 0, -i * 45] })); k.ball(0.6, shine(C.brass, [0, 0, 0], { seg: 10 })); });
    sign(k, 97.6, 46, 'DO NOT TOUCH\n(THIS MEANS YOU)', [5.6, 2.4], { fg: C.white, bg: C.red });
  });
  k.star('captain', { size: 1.1, chonk: 1.25, legs: 0.95, head: 1.15, ears: 0.9, earFold: 0, snout: 1, tail: 1, tailFluff: 1.3, fluff: 1, coat: { pattern: 'solid', base: '#e9edf4', second: '#b8c2d4', belly: '#ffffff' }, eyes: { left: '#3f9ae0', sleepy: 0.55 }, nose: '#e58a94', accessory: 'scarf', accessoryColor: '#22386e', accessoryColor2: '#ffd23f' }, { at: [-3.5, 1.5, 85.7], rot: -80, act: 'dance', scale: 1.3, bpm: 60 });
}

/** She runs on what everything here runs on. */
function engine(k: TrackKit): void {
  const z = 118, c: V3 = [-6.9, 4.8, z]; k.deco(() => {
    k.box(2.4, 5, 0.9, shine(C.steel, [-7.4, 0, z - 5])); k.box(2.4, 5, 0.9, shine(C.steel, [-7.4, 0, z + 5])); sign(k, 107, -58, 'ENGINE:\n1 CAT POWER', [6, 3]); sign(k, 131, -58, 'OUT OF ORDER\nSINCE LUNCH', [6, 3], { fg: C.white, bg: C.red });
    for (const [x, y, zz, s, h] of [[-6.6, 0, 135, 1.5, C.red], [-6.2, 0, 139, 1.1, C.teal], [-7, 2.4, 137, 1, C.mango], [-5.6, 0, 142.5, 1.3, C.brass], [-7.1, 1.9, 141.6, 0.9, C.rasp]] as [number, number, number, number, Hex][]) k.box(s * 1.9, s * 1.6, s * 1.9, { ...flat(h, [x, y, zz], { rot: [0, zz * 23, 0] }), round: 0.15 }); // everything that was not screwed down has slid to this end
  });
  k.mover('cat wheel', { solid: false, motion: (t, p, q) => { const w = P.sub(z, c[0], c[1]); p.set(...w); q.setFromAxisAngle(LEVEL, -0.5 * Math.sin(t * 0.7)); }, build: () => { for (const x of [-1.2, 1.2]) k.torus(4.1, 0.26, { ...shine(C.brass, [0, 0, x]), rot: [90, 0, 0], seg: 26, sides: 6 }); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; k.box(1.1, 0.16, 2.6, flat('#c98f5a', [Math.sin(a) * 4.1, Math.cos(a) * 4.1, 0], { rot: [0, 0, -a / RAD] })); } } });
  k.star('engine', 'loaf', { at: [-6.4, 0.95, z], rot: 90, act: 'sleep', watch: false });
}

/** Where the rudder was there is a hole now, and a cold draught. */
function stern(k: TrackKit): void {
  k.deco(() => {
    for (let i = 0; i < 15; i++) { const a = i * 24 + k.rng.range(-6, 6), p = wall(a, L + 0.4, R + 0.5); if (Math.abs(a - 180) < 40) continue; k.group({ at: p, rot: [0, 0, -a] }, () => k.extrude([[-1.7, 0], [1.6, 0], [k.rng.range(-1, 1), k.rng.range(-1.2, -2.6)]], 0.5, { mat: 'hull', rot: [k.rng.range(-30, 25), 0, 0], id: 0.33 })); }
    // what is left of the propeller, frozen in mid-turn, and the fins
    k.group({ at: [0, A + H + 1.5, L - 12] }, () => { k.cyl(1.4, 7, { ...shine(C.brass, [0, 0, 0], { rot: [90, 0, 0] }), sides: 12 }); for (let i = 0; i < 4; i++) k.group({ at: [0, 0, 7.4], rot: [0, 0, i * 90 + 24] }, () => k.ball(2.6, { ...shine(C.brass, [0, 3.2, 0]), scale: [0.62, 1.25, 0.16], rot: [0, 28, 0], seg: 12 })); k.ball(1.6, shine(C.brass, [0, 0, 8], { seg: 12 })); });
    for (const q of [-1, 1]) k.extrude([[0, -7], [11, 1], [11, 6], [0, 7]], 1, { mat: 'hull', at: [q * (H - 1.5), A, L - 13], rot: [-90, 0, q < 0 ? 180 : 0], id: 0.33 });
    k.group({ at: [P.CHUTE.side, P.chuteUp(P.CHUTE.to) + 2.1, P.CHUTE.to - 1], rot: [90, 0, 0] }, () => { k.torus(3.3, 0.5, { ...shine(C.red), seg: 22, sides: 7 }); k.lathe([[3.2, 0], [3.2, 9]], { mat: 'chute', sides: 20 }); }); sign(k, L - 13, 34, 'FIRE!', [4, 1.8], { fg: C.white, bg: C.red });
  });
}
