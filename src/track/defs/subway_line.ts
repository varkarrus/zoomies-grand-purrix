// MIND THE CAT, part 2: the railway. One S-shaped double line, and the two endless cat-trains chasing their own tails on it.
//
// Everything beside the rails is placed with line(u, off, y): u = distance along track A (u = -z on the first straight), off = sideways, + = right = towards
// track B. Trains run toward -z, on the Backside toward +z: always the way the cats run. A carriage's own space: +z forward, +x = the platform side (left when looking forward), y = 0 the floor, ROOF its roof.
import type { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';

export const STREET = 54, HALL = 40, DECK = 14, ROOF = 8.4, BED = -4.6;
/** Track B lies this far to the right of track A. Between them runs a raised walkway, the canyon. EDGE = where everything to the right of track B ends. */
export const TB = 18, CANYON = TB / 2, EDGE = TB + 6.2;
/** Track A before and after the bend. */
export const AX = -30.5, SHIFT = 36, AX2 = AX + SHIFT;
/** Where the bend starts and ends (u), and the visible part of the line (start and end portals, u). */
export const U1 = 118, PORTAL0 = -62;
const R0 = 150, TH = Math.acos(1 - SHIFT / (2 * R0)), ARC = R0 * TH;
export const U2 = U1 + ARC * 2;
/** u of a place on the straight after the bend, from its z. */
export const uz = (z: number): number => -z + (U2 - U1 - 2 * R0 * Math.sin(TH));
export const PORTAL1 = uz(-470);

/** Heading of the line: 0 = toward -z, + = turned toward +x (radians). */
const phi = (u: number): number => (u < U1 || u > U2 ? 0 : u < U1 + ARC ? (u - U1) / R0 : TH - (u - U1 - ARC) / R0);
export function line(u: number, off = 0, y = 0): V3 {
  const f = phi(u), c = Math.cos(f), s = Math.sin(f); let x: number, z: number;
  if (u < U1) { x = AX; z = -u; } else if (u < U1 + ARC) { x = AX + R0 * (1 - c); z = -U1 - R0 * s; } else if (u < U2) { x = AX2 - R0 * (1 - c); z = -U1 - 2 * R0 * Math.sin(TH) + R0 * s; } else { x = AX2; z = -U1 - 2 * R0 * Math.sin(TH) - (u - U2); }
  return [x + off * c, y, z + off * s];
}
/** Yaw in degrees of something that looks along the line. */
export const yawAt = (u: number): number => 180 - (phi(u) * 180) / Math.PI;
/** Points along the line for sweeps, roads and routes. `off` and `y` may vary with u. */
export function along(u0: number, u1: number, off: number | ((u: number) => number) = 0, y: number | ((u: number) => number) = 0, step = 8): V3[] {
  const n = Math.max(1, Math.round((u1 - u0) / step)); return Array.from({ length: n + 1 }, (_, i) => { const u = u0 + ((u1 - u0) * i) / n; return line(u, typeof off === 'number' ? off : off(u), typeof y === 'number' ? y : y(u)); });
}
/** Builds something in the line's own space at u: +z along the line, +x to its left, origin on track A at floor height. */
export const onLine = (k: TrackKit, u: number, fn: () => void): void => k.group({ at: line(u), rot: yawAt(u) }, fn);

// ------------------------------------------------------------------------------------------------------------------ trains

export const PITCH = 37.5, CARS = 17, RING = PITCH * CARS; // the ring closes inside the end portals, where nobody sees a carriage jump back to the start
export const RING0 = PORTAL0 - 31, LEN = 36.6;
/** Speeds (units per second) before and during the last lap. */
export const SPEED = { A: [12, 18], B: [17, 26] } as const;

const twoPi = Math.PI * 2;
/** u of a place s units along track B itself: shorter than track A in the first bend, longer in the second, so that its carriages keep their distance. */
const onB = (s: number): number => { const m = U1 + (R0 - TB) * TH; return s < U1 || s > U2 ? s : s < m ? U1 + ((s - U1) * R0) / (R0 - TB) : U1 + ARC + ((s - m) * R0) / (R0 + TB); };
/** Carriage i of a line at time t. In the last lap the timetable goes out of the window: both lines run faster, without a jump. `home`: the other way down the line, toward +z. */
export const run = (track: 'A' | 'B', i: number, phase: number, [v0, v1]: readonly [number, number] = SPEED[track], home = false) => (t: number, p: Vector3, q: Quaternion, c: MotionContext): void => {
  const ft = Math.max(0, c.finalT), extra = (v1 - v0) * (ft < 3 ? (ft * ft) / 6 : ft - 1.5), nose = home ? -12 : 12; // eases in over three seconds
  let u = (v0 * t + extra + i * PITCH + phase) % RING; if (u < 0) u += RING; u = home ? RING0 + RING - u : u + RING0;
  const a = track === 'A' ? line(u + nose) : line(onB(u + nose), TB), b = track === 'A' ? line(u - nose) : line(onB(u - nose), TB); p.set((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2); q.set(0, Math.sin(Math.atan2(a[0] - b[0], a[2] - b[2]) / 2), 0, Math.cos(Math.atan2(a[0] - b[0], a[2] - b[2]) / 2));
};

export interface Livery { body: Hex; dark: Hex; stripe: Hex; roof: Hex; run: Hex; eye: Hex }
export const LIVERY: Record<'A' | 'B', Livery> = {
  A: { body: '#f7963c', dark: '#c9602a', stripe: '#d9692c', roof: '#ffd9a0', run: '#fff3d8', eye: '#fff2a6' }, // the Ginger Line
  B: { body: '#6f8fd0', dark: '#3f5590', stripe: '#4d67ab', roof: '#b9c8e6', run: '#eef4ff', eye: '#bff7ff' }, // the Russian Blue
};
/** Order of the carriages, front to back: H = head, c = carriage, T = flat wagon with the tail. */
export const KIND = 'HcccccccTHccccccT';

export function trains(k: TrackKit): void {
  for (const track of ['A', 'B'] as const) for (let i = 0; i < CARS; i++) {
    const kind = KIND[CARS - 1 - i]; // higher i = further ahead
    k.mover(`train${track}${i}`, { motion: run(track, i, track === 'A' ? 6 : 21), build: () => (track === 'A' ? open(k, kind, i) : closed(k, kind, i)) });
  }
}

const Z = LEN / 2;
/** Wheels, sleepers' worst enemy. Only to look at: nothing under a train can hurt a cat. */
function bogies(k: TrackKit): void {
  k.deco(() => { for (const z of [-12, 12]) { for (const x of [-4, 4]) { for (const d of [-2.3, 2.3]) k.cyl(1.35, 0.7, { mat: 'steel', tint: '#8f97ad', at: [x + (x > 0 ? 0.35 : -0.35), BED + 1.6, z + d], rot: [0, 0, x > 0 ? 90 : -90], sides: 12 }); k.box(0.6, 0.9, 7, { mat: 'paint', tint: '#3d3f66', at: [x, BED + 1.6, z] }); } } });
}
export function chassis(k: TrackKit, L: Livery, floor = true): void {
  k.box(11, 1, LEN, { mat: 'trainFloor', at: [0, -1, 0], uvRot: 90, solid: floor }); if (floor) { k.box(6.4, 0.06, 2.4, { mat: 'steel', tint: '#9aa3b8', at: [0, 0, Z + 0.4], solid: false }); k.blocker(9, 0.5, 2.6, { at: [0, -0.5, Z + 0.7], surf: { type: 'road', foot: 'metal' } }); } // the plate to the next carriage
  bogies(k); k.deco(() => { for (const x of [-5.55, 5.55]) k.box(0.2, 1.5, LEN - 0.1, { mat: 'paint', tint: L.dark, at: [x, -1.55, 0] }); k.box(7, 1.2, 9, { mat: 'paint', tint: '#3d3f66', at: [0, -2.2, 0] }); });
}
/** Roof with a light running strip down the middle: 8 wide and flat, sloping at the edges. */
export function roof(k: TrackKit, L: Livery): void {
  k.extrude([[-5.7, 7.6], [5.7, 7.6], [5.7, 7.95], [4.3, ROOF], [-4.3, ROOF], [-5.7, 7.95]], LEN, { mat: 'paint', tint: L.roof }); k.box(5.6, 0.05, LEN, { mat: 'roofRun', tint: L.run, at: [0, ROOF, 0] });
  k.blocker(8, 0.5, 3, { at: [0, ROOF - 0.5, Z + 0.9], surf: { type: 'road', foot: 'metal' } });
}

/** Car cards, above the windows. */
const CARDS = ['SEATS ARE FOR HUMANS CARRYING CATS', 'PLEASE OFFER YOUR LAP', 'IN AN EMERGENCY: MEOW', 'DO NOT WAKE THE DRIVER', 'NO SMOKING. NO BARKING.', 'THIS CARRIAGE HAS BEEN SAT ON', 'TICKETS WILL BE SNIFFED'];
/** Line A: open all along the platform side. Hop in, run through, hop out. */
function open(k: TrackKit, kind: string, i: number): void {
  const L = LIVERY.A; chassis(k, L); if (kind === 'T') { tail(k, L); return; } roof(k, L);
  // the closed side, with windows to see the other train
  const body = { mat: 'paint', tint: L.body, id: 0.43 }; // one id: walls, posts and door frames are one piece of sheet metal
  k.box(0.5, 2.9, LEN, { ...body, at: [-5.3, 0, 0] }); k.box(0.5, 1.5, LEN, { ...body, at: [-5.3, 6.2, 0], only: 'collision' }); k.box(0.5, 1.4, LEN, { ...body, at: [-5.3, 6.2, 0], only: 'visual' }); for (let j = 0; j <= 5; j++) k.box(0.5, 3.4, 0.9, { ...body, at: [-5.3, 2.85, -Z + 0.45 + (j * (LEN - 0.9)) / 5] });
  k.box(2, 1.7, LEN - 5, { mat: 'seat', at: [-4.1, 0, 0] });
  k.deco(() => {
    k.box(0.35, 1.7, LEN - 5, { mat: 'seat', at: [-5, 1.7, 0] }); for (const x of [-5.62, 5.62]) k.box(0.12, 0.55, LEN, { mat: 'paint', tint: L.stripe, at: [x, 7, 0] }); // line stripe
    k.box(1.4, 0.16, LEN - 4, { mat: 'glow', tint: '#fff0c4', at: [0.4, 7.44, 0] }); for (let j = 0; j < 5; j++) k.cyl(0.14, 7.6, { mat: 'gloss', tint: '#ffcf3a', at: [5.1, 0, -Z + 1 + (j * (LEN - 2)) / 4], sides: 7 });
    k.box(0.16, 0.16, LEN - 2, { mat: 'steel', at: [2.9, 6.9, 0] }); for (let j = 0; j < 7; j++) { const z = -13.5 + j * 4.5; k.box(0.1, 1, 0.1, { mat: 'paint', tint: '#5a4030', at: [2.9, 5.95, z] }); k.torus(0.42, 0.09, { mat: 'gloss', tint: '#f4f0e6', at: [2.9, 5.55, z], rot: [90, 0, 0], seg: 10, sides: 5 }); } // straps
    for (const z of [-Z + 0.2, Z - 0.2]) { for (const x of [-4.5, 4.75]) k.box(1.5, 7.6, 0.4, { ...body, at: [x, 0, z] }); k.box(11, 1.7, 0.36, { ...body, at: [0, 5.95, z] }); } // gangway frames
    for (let j = 0; j < 4; j++) { const z = -12.5 + j * 8.3 + ((i * 7 + j * 5) % 4) * 0.5; if ((i + j * 3) % 5 !== 0) k.place(`sitter${(i * 3 + j) % 4}`, { at: [-4, 1.7, z], rot: 90 }); }
  });
  k.deco(() => { k.box(0.05, 0.22, 13, { mat: 'paint', tint: '#2f6fd6', at: [-5.02, 6.85, 9.2] }); for (let j = 0; j < 6; j++) k.cyl(j === (i % 6) ? 0.46 : 0.32, 0.1, { mat: 'paint', tint: j === (i % 6) ? '#e2503f' : '#fffaf0', at: [-5.04, 6.96, 3.2 + j * 2.4], rot: [0, 0, -90], sides: 12 }); }); // the line map: you are here
  k.sign({ at: [-5, 6.95, -7.6], rot: 90, size: [15.5, 1.15], text: CARDS[i % CARDS.length], font: 'display', fg: '#28305e', bg: '#fff8e6' });
  if (kind === 'H') face(k, L); if (i % 2 === 0) k.light([0, 6, 0], '#ffdf9e', { intensity: 0.9, radius: 24 });
}

/** Line B, the express: nobody gets in, but nobody checks the roof. `s` = the side where line A is: 1 = left, -1 = right (on the way home; the kit of the Backside turns the arrows round by itself). */
export function closed(k: TrackKit, kind: string, i: number, s: 1 | -1 = 1): void {
  const L = LIVERY.B; chassis(k, L, kind === 'T'); if (kind === 'T') { // whoever drops onto the wagon is shown the way off, towards line A: the next carriage has no door
    tail(k, L); k.box(24.6, 4, 0.5, { mat: 'hazard', at: [0, 0, 5], rot: [0, -63.4 * s, 0], solid: false }); k.blocker(24.6, 7.7, 0.6, { at: [0, 0, 5], rot: [0, -63.4 * s, 0], surf: 'slick' }); k.group({ at: [-0.3 * s, 2, 4.8], rot: [0, 180 - 63.4 * s, 0] }, () => { for (const x of [-7.5, 0, 7.5]) k.sign({ at: [x, 0, 0.3], size: [4.4, 3], icon: 'arrowL', fg: '#fff8e6', bg: '#28305e' }); }); return;
  }
  roof(k, L);
  k.box(11, 7.6, LEN - 0.6, { mat: 'paint', tint: L.body, at: [0, 0, 0], solid: false }); k.blocker(11, 8.6, LEN - 0.6, { at: [0, -1, 0], surf: 'slick' }); k.blocker(11, 8.9, 2.4, { at: [0, -1, Z + 0.45], surf: 'slick' }); // one block, floor and all, so that nobody pops up inside from below; and no gap to slip into between two carriages
  k.deco(() => {
    for (const x of [-5.56, 5.56]) { for (const z of [-8.95, 0, 8.95]) { k.box(0.1, 5.9, 2.1, { mat: 'paint', tint: '#8fabe2', at: [x, 0.3, z] }); k.box(0.16, 5.9, 0.12, { mat: 'paint', tint: L.dark, at: [x, 0.3, z] }); for (const d of [-0.5, 0.5]) k.box(0.18, 2.2, 0.6, { mat: 'glow', tint: '#ffe08a', at: [x, 3.4, z + d] }); }
      k.box(0.12, 0.55, LEN - 0.6, { mat: 'paint', tint: '#f2c230', at: [x, 1.5, 0] }); for (let j = 0; j < 4; j++) { const z = -13.4 + j * 8.93; k.box(0.14, 3, 6.4, { mat: 'glow', tint: '#ffe08a', at: [x, 3, z] }); for (let n = 0; n < 2; n++) if ((i * 5 + j * 3 + n * 2) % 4 !== 1) { const q = z - 1.4 + n * 2.7; k.box(0.06, 1.26, 1.7, { mat: 'paint', tint: L.dark, at: [x + Math.sign(x) * 0.08, 3.04, q] }); k.ball(0.55, { mat: 'paint', tint: L.dark, at: [x, 4.75, q], scale: [0.4, 1, 1], seg: 8 }); } } }
  });
  if (i % 2) k.sign({ at: [5.6 * s, 6.95, 0], rot: 90 * s, size: [20, 1.05], text: i % 4 === 1 ? 'RUSSIAN BLUE LINE' : 'FAST TO MOST PLACES', font: 'display', fg: '#fff8e6' });
  if (kind === 'H') face(k, L);
}

/** The front of the first carriage: ears to run between, headlight eyes, and (line A) an open mouth to run out of. */
export function face(k: TrackKit, L: Livery): void {
  const z = Z + 0.15; k.deco(() => {
    const mouth: [number, number][] = [[-3.6, 0.05], [3.6, 0.05], [3.6, 4], [2.6, 5], [0, 4.55], [-2.6, 5], [-3.6, 4]]; k.extrude([[-6.1, -1.4], [6.1, -1.4], [6.5, 2.4], [6.1, 6], [4.6, 8.3], [-4.6, 8.3], [-6.1, 6], [-6.5, 2.4]], 0.7, { mat: 'paint', tint: L.body, at: [0, 0, z], holes: [mouth] });
    for (const x of [-1, 1]) {
      k.add(ear(), { mat: 'paint', tint: L.body, at: [x * 4.55, 7.6, z - 0.4] }); k.add(ear(), { mat: 'paint', tint: '#ff9db0', at: [x * 4.55, 7.9, z + 0.25], scale: [0.6, 0.62, 0.6] });
      k.cyl(1.25, 0.3, { mat: 'glow', tint: L.eye, at: [x * 3.1, 6.35, z + 0.3], rot: [90, 0, 0], sides: 20 }); k.cyl(0.32, 0.36, { mat: 'paint', tint: '#2b2140', at: [x * 3.1, 6.35, z + 0.32], rot: [90, 0, 0], scale: [1, 1, 3], sides: 10 });
      for (const y of [-0.5, 0.3, 1.1]) k.tube([[x * 4.6, 3.2 + y * 0.5, z + 0.3], [x * 6.6, 3.3 + y, z + 0.7], [x * 8.2, 3.1 + y * 1.5, z + 0.5]], 0.07, { mat: 'paint', tint: '#fffaf0', sides: 4, step: 1.5 });
      k.box(0.5, 0.35, 0.3, { mat: 'paint', tint: L.stripe, at: [x * 5.4, 1.2, z + 0.35], scale: [4, 1, 1] }); k.box(0.5, 0.35, 0.3, { mat: 'paint', tint: L.stripe, at: [x * 5.4, 2.4, z + 0.35], scale: [3.2, 1, 1] });
    }
    k.ball(0.62, { mat: 'gloss', tint: '#ff7f97', at: [0, 5.35, z + 0.4], scale: [1.35, 0.8, 0.8], seg: 12 }); for (const x of [-1.1, 0, 1.1]) k.box(0.45, 1.3, 0.2, { mat: 'paint', tint: L.stripe, at: [x, 7, z + 0.35] });
    if (L === LIVERY.B) k.box(7.4, 5, 0.3, { mat: 'paint', tint: '#5b2740', at: [0, 0.1, z - 0.1] });
  });
  k.light([0, 5, Z + 9], L.eye, { intensity: 1.1, radius: 26 });
}
const ear = () => { const h = 3.6; return { p: [-1.6, 0, 0.3, 1.6, 0, 0.3, 0.3, h, 0, -1.6, 0, -0.3, 1.6, 0, -0.3], n: [0, 0.1, 1, 0, 0.1, 1, 0, 0.1, 1, -0.6, 0.2, -1, 0.6, 0.2, -1], uv: [0, 0, 3, 0, 1.6, 3, 0, 0, 3, 0], i: [0, 1, 2, 4, 3, 2, 3, 0, 2, 1, 4, 2] }; };

/** The last wagon: flat, open, and carrying the rest of the cat. Its back is level with the roofs, so the way over the top never breaks off. */
export function tail(k: TrackKit, L: Livery): void {
  k.blocker(6.4, 0.6, LEN + 3, { at: [0, ROOF - 0.6, 1], surf: { type: 'road', foot: 'carpet' } });
  k.deco(() => {
    k.tube([[0, 6.75, Z + 0.6], [0.3, 6.8, 10], [-0.4, 6.75, 0], [0.4, 6.75, -9], [0, 6.8, -Z + 1]], (q) => 1.25 + 0.35 * Math.sin(q * Math.PI), { mat: 'paint', tint: L.body, sides: 12, step: 1.6 }); k.ball(1.35, { mat: 'paint', tint: L.dark, at: [0, 6.8, -Z + 0.8], seg: 14 });
    for (let j = 0; j < 9; j++) k.torus(1.42 + 0.24 * Math.sin(((j + 0.8) / 9.4) * Math.PI), 0.24, { mat: 'paint', tint: L.stripe, at: [Math.sin(j * 1.9) * 0.3, 6.78, 15 - j * 3.8], rot: [90, 0, 0], seg: 14, sides: 5, scale: [1, 1, 1] });
    for (const z of [-11, 0, 11]) { for (const x of [-2.6, 2.6]) k.tube([[x * 1.7, 0, z], [x, 5.8, z]], 0.22, { mat: 'steel', tint: '#aab4cc', sides: 6, straight: true, step: 4 }); k.box(6, 0.4, 0.9, { mat: 'gloss', tint: '#ff7f97', at: [0, 5.05, z] }); }
    // hindquarters: what everybody in this race sees most of the time
    for (const x of [-1, 1]) k.ball(2.6, { mat: 'paint', tint: L.body, at: [x * 2.9, 3.3, Z + 0.4], scale: [1, 1.15, 0.62], seg: 18 });
  });
}
/** Phase helper for things that should beat in time. */
export const beat = (t: number, period: number, phase = 0): number => Math.sin((t / period + phase) * twoPi);
