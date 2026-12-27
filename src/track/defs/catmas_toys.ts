// THE NIGHT BEFORE CATMAS, part 8: toys that nobody has put away, and what the Human left lying about. Only to look at: nothing here is ever in anybody's way.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { bulb, cane, glass, gloss, knot, paint, rope } from './catmas_look.ts';
import { BULBS, C, MANTEL, RAD, SEAT, SETTLE, SOFA, T, TABLE } from './catmas_plan.ts';
import { player } from './catmas_things.ts';

const UP = new Vector3(0, 1, 0), RIGHT = new Vector3(1, 0, 0), AHEAD = new Vector3(0, 0, 1), turn = new Quaternion(), lean = new Quaternion();
const mod = (a: number, b: number): number => ((a % b) + b) % b;
/** A mover that stands somewhere and nods, sways or turns on the spot: `fn` gives pitch, yaw and roll in degrees. */
const alive = (k: TrackKit, name: string, at: V3, yaw: number, fn: (t: number) => V3, build: () => void): void => {
  k.mover(name, { solid: false, motion: (t, p, q) => { const [a, b, c] = fn(t); p.set(...at); q.setFromAxisAngle(UP, (yaw + b) * RAD).multiply(turn.setFromAxisAngle(RIGHT, a * RAD)).multiply(lean.setFromAxisAngle(AHEAD, c * RAD)); }, build });
};

// ------------------------------------------------------------------------------------------------- those who stayed up

/** Grandfather Bear has the best chair in the house and a book about staying awake. */
export function teddy(k: TrackKit): void {
  const fur: Hex = '#c5853f', pale: Hex = '#efcb93', seat: V3 = [108, 8.2, -22];
  k.group({ at: seat, rot: -90 }, () => k.deco(() => {
    k.ball(7.2, paint(fur, { at: [0, 6.2, 0], squash: 1.04, seg: 18 })); k.ball(5.6, paint(pale, { at: [0, 6, 2.7], squash: 1.02, seg: 14, scale: [1, 1, 0.84] }));
    for (const s of [-1, 1]) { k.ball(3.3, paint(fur, { at: [s * 5.3, 2.9, 7], seg: 13, scale: [1, 1, 1.35] })); k.ball(2.5, paint(pale, { at: [s * 5.5, 3, 10.4], seg: 10, scale: [1, 1.1, 0.5] })); for (const x of [-1, 0, 1]) k.ball(0.5, paint('#8a5a2c', { at: [s * 5.5 + x * 1.1, 4.2 + (x ? 0 : 0.5), 11.5], seg: 5, scale: [1, 1, 0.5] })); k.ball(1, paint('#8a5a2c', { at: [s * 5.5, 2.7, 11.5], seg: 7, scale: [1, 0.8, 0.4] })); k.ball(2.6, paint(fur, { at: [s * 6.6, 8.2, 4], rot: [24, -s * 34, 0], seg: 11, scale: [1, 1, 2] })); }
    for (const s of [-1, 1]) k.box(5, 6.6, 0.6, { mat: 'letter', at: [s * 2.4, 4.6, 8.6], rot: [-24, -s * 14, 0] }); k.box(10.8, 7, 0.4, { mat: 'wrap0', at: [0, 4.3, 9.4], rot: [-24, 0, 0] });
  }));
  k.sign({ at: [seat[0] - 9.1, 15.8, -22], rot: [-24, -90, 0], size: [9, 4.6], text: 'HOW TO\nSTAY AWAKE', font: 'serif', fg: C.gold, bg: C.wine });
  // the head sinks, and sinks, and is up again at once: he was not asleep, he was thinking
  alive(k, 'bear', [seat[0], seat[1] + 12.4, seat[2]], -90, (t) => { const u = mod(t, 5.4) / 5.4; return [u < 0.86 ? 26 * (u / 0.86) ** 2.2 : 26 * (1 - (u - 0.86) / 0.05 > 0 ? 1 - (u - 0.86) / 0.05 : 0), Math.sin(t * 0.5) * 4, 0]; }, () => {
    k.ball(5.9, paint(fur, { at: [0, 3.6, 0.6], squash: 0.94, seg: 18 })); k.ball(3, paint(pale, { at: [0, 2.3, 5.2], squash: 0.8, seg: 12 })); k.ball(0.95, paint(C.ink, { at: [0, 3.6, 7.7], squash: 0.7, seg: 8 }));
    for (const s of [-1, 1]) { k.ball(2.2, paint(fur, { at: [s * 4.6, 8.2, 0], seg: 10, scale: [1, 1, 0.6] })); k.ball(1.4, paint(pale, { at: [s * 4.6, 8.2, 0.9], seg: 8, scale: [1, 1, 0.5] })); k.torus(0.95, 0.2, paint(C.ink, { at: [s * 2.4, 4.8, 5.7], rot: [84, 90, 0], arc: 180, seg: 8, sides: 4 })); k.torus(1.6, 0.18, gloss(C.gold, { at: [s * 2.1, 4.4, 6.4], rot: [90, 0, 0], seg: 14, sides: 4 })); }
    k.group({ at: [0.4, 8.2, -0.6], rot: [-14, 0, -12] }, () => { k.cone(4.4, 8, { mat: 'stocking', sides: 12 }); k.torus(4.1, 1.2, { mat: 'cuff', at: [0, 0.4, 0], seg: 16, sides: 6 }); k.ball(1.5, { mat: 'cuff', at: [0, 8.2, 0], seg: 8 }); });
  });
}

/** Tin, clockwork, on guard at the end of the canyon. He has seen everything, twice, at the same speed. */
export function robot(k: TrackKit): void {
  const at: V3 = [160, 22, 114], tin: Hex = '#4fa9a6', dark: Hex = '#2b6a72', yaw = 184;
  k.group({ at, rot: yaw }, () => k.deco(() => {
    k.box(12, 11.6, 7.6, gloss(tin, { at: [0, 6.6, 0], round: 0.9 })); for (const s of [-1, 1]) { k.box(4, 5.6, 5.4, gloss(dark, { at: [s * 3, 1.2, 0] })); k.box(4.8, 1.8, 7.6, gloss(C.red, { at: [s * 3, 0, 0.6], round: 0.6 })); }
    k.box(8.4, 6.4, 0.5, gloss(C.cream, { at: [0, 9.8, 3.8], round: 0.2 })); k.cyl(1.9, 0.5, gloss(C.red, { at: [-1.8, 13, 4], rot: [90, 0, 0], sides: 14 })); k.box(0.3, 1.7, 0.4, paint(C.cream, { at: [-1.8, 13, 4.5], rot: [0, 0, -40] })); for (let i = 0; i < 3; i++) k.ball(0.62, { mat: 'lamp', tint: BULBS[i], at: [2.2, 11.2 + i * 1.8, 4.2], seg: 7 });
    k.cyl(0.6, 2.6, gloss(C.gold, { at: [0, 12.4, -3.8], rot: [-90, 0, 0], sides: 6 })); for (const s of [-1, 1]) k.torus(1.4, 0.42, gloss(C.gold, { at: [s * 1.4, 12.4, -6.8], rot: [90, 0, 0], seg: 12, sides: 5 })); knot(k, [0, 17.4, 4.1], 2.6, C.red);
  }));
  // he looks left, he looks right, he looks left
  alive(k, 'robohead', [at[0], at[1] + 18.2, at[2]], yaw, (t) => { const u = mod(t, 6) / 6, s = (a: number): number => Math.min(1, Math.max(0, (u - a) / 0.03)); return [0, 32 * (s(0.1) - s(0.35) - s(0.6) + s(0.85)), 0]; }, () => {
    k.cyl(1.6, 1.2, gloss(dark, { sides: 10 })); k.box(9.4, 7, 7, gloss(tin, { at: [0, 1.2, 0], round: 0.8 })); for (const s of [-1, 1]) { k.cyl(1.55, 0.6, gloss(C.cream, { at: [s * 2.2, 5.2, 3.4], rot: [90, 0, 0], sides: 14 })); k.ball(1.05, { mat: 'lamp', tint: '#8ff0ff', at: [s * 2.2, 5.2, 4], seg: 8 }); k.cone(1.5, 2.6, gloss(C.red, { at: [s * 3.1, 8.1, 0], sides: 4 })); k.cyl(1.1, 0.9, gloss(C.gold, { at: [s * 4.6, 4.6, 0], rot: [0, 0, -s * 90], sides: 8 })); }
    k.box(5, 1.4, 0.5, paint(C.ink, { at: [0, 2.1, 3.5] })); for (let i = 0; i < 4; i++) k.box(0.3, 1.4, 0.3, gloss(C.cream, { at: [(i - 1.5) * 1.1, 2.1, 3.8] })); k.cyl(0.24, 2.6, gloss(C.gold, { at: [0, 8, 0], sides: 5 })); k.ball(0.8, { mat: 'lamp', tint: BULBS[0], at: [0, 11, 0], seg: 7 });
  });
  for (const s of [-1, 1]) { const w = (yaw * Math.PI) / 180, X = s * 7.2; alive(k, `roboarm${s > 0 ? 1 : 0}`, [at[0] + X * Math.cos(w), at[1] + 16.4, at[2] - X * Math.sin(w)], yaw, (t) => [-52 * (s > 0 ? Math.max(0, Math.sin(t * 1.05)) : Math.max(0, -Math.sin(t * 1.05))) - 6, 0, 0], () => { k.ball(1.7, gloss(dark, { seg: 9 })); k.cyl(0.95, 7.6, gloss(tin, { at: [0, -8, 0], sides: 8 })); k.cyl(1.5, 1.4, gloss(C.gold, { at: [0, -9, 0], sides: 10 })); for (const e of [-1, 1]) k.box(0.8, 2.6, 1.8, gloss(C.red, { at: [e * 1.1, -11, 0], rot: [0, 0, e * 14] })); }); }
}

/** A rocking mouse, from before the cats could read. Nobody is on it. It rocks. */
export function rocker(k: TrackKit): void {
  const R = 27, at: V3 = [164, 0, -106], yaw = -24, grey: Hex = '#d9d3e6', pink: Hex = '#ff9fb4'; k.mover('rocker', { solid: false, motion: (t, p, q) => { const a = 0.16 * Math.sin(t * 1.9), w = yaw * RAD; q.setFromAxisAngle(UP, w).multiply(turn.setFromAxisAngle(RIGHT, a)); p.set(at[0] + Math.sin(w) * a * R - Math.sin(w) * Math.sin(a) * R, R * (1 - Math.cos(a)), at[2] + Math.cos(w) * a * R - Math.cos(w) * Math.sin(a) * R); }, build: () => {
    for (const s of [-1, 1]) { k.tube(Array.from({ length: 13 }, (_, i): V3 => { const g = (i / 12 - 0.5) * 82 * RAD; return [s * 5, R + 0.5 - Math.cos(g) * R, Math.sin(g) * R]; }), 0.85, gloss(C.red, { sides: 6 })); for (const z of [-6.6, 7]) { const f: V3 = [s * 5, 1.6, z * 1.25], t: V3 = [s * 3.4, 13, z * 0.8]; k.tube([f, t], 1.25, gloss(grey, { sides: 8 })); k.ball(1.7, gloss(pink, { at: [f[0], f[1] + 0.9, f[2] + 0.5], squash: 0.7, seg: 8 })); } }
    for (const z of [-12, 12]) k.cyl(0.6, 10, gloss(C.gold, { at: [5, R + 0.5 - Math.sqrt(R * R - z * z), z], rot: [0, 0, 90], sides: 6 }));
    k.ball(7, gloss(grey, { at: [0, 17, -1], seg: 18, scale: [0.92, 0.95, 1.55] })); k.ball(5.4, gloss(grey, { at: [0, 23, 11], seg: 16, scale: [0.95, 0.9, 1.25] })); k.cone(3.6, 6, gloss(grey, { at: [0, 21.6, 15], rot: [84, 0, 0], sides: 12 })); k.ball(1.2, gloss(pink, { at: [0, 22.1, 21], seg: 8 }));
    for (const s of [-1, 1]) { k.group({ at: [s * 5.2, 28.4, 8.6], rot: [0, s * 24, 0] }, () => { k.ball(4.4, gloss(grey, { seg: 14, scale: [1, 1, 0.24] })); k.ball(3.2, gloss(pink, { at: [0, 0, 0.7], seg: 12, scale: [1, 1, 0.2] })); }); k.ball(0.95, paint(C.ink, { at: [s * 2.9, 24.4, 16], seg: 8, squash: 1.25 })); k.ball(0.3, paint(C.white, { at: [s * 3, 24.9, 16.8], seg: 5 })); for (const j of [-1, 0, 1]) k.tube([[s * 1.4, 22, 19], [s * 7, 22.4 + j * 1.6, 18.4]], 0.09, paint(C.ink, { sides: 3 })); k.cyl(0.55, 4.6, gloss(C.red, { at: [s * 3.4, 25.4, 9.4], rot: [0, 0, -s * 90], sides: 7 })); }
    k.box(10, 1.8, 9, gloss(C.red, { at: [0, 22.6, -3], round: 0.8 })); k.box(10.4, 2.6, 1.8, gloss(C.red, { at: [0, 23, -7.2], round: 0.8, rot: [-14, 0, 0] })); for (const z of [-5.4, -0.6]) k.torus(6.8, 0.45, gloss(C.gold, { at: [0, 17, z], rot: [90, 0, 0], scale: [0.98, 1, 1], seg: 20, sides: 4 }));
    k.tube([[0, 17.4, -11.4], [0, 20, -15.4], [0, 26, -17.6], [1.5, 30, -15.6], [2.4, 32, -18.6]], (u) => 0.95 - 0.65 * u, gloss(pink, { sides: 6, step: 2 }));
  } });
}

/** He came in to warm his hands. That was at ten. */
export function snowman(k: TrackKit): void {
  const at: V3 = [-43, 0, -82.6]; k.deco(() => { k.cyl(9.6, 0.14, gloss('#a9c8f2', { at: [at[0], 0, at[2]], sides: 26, scale: [1.15, 1, 0.78], id: 0.52 })); k.cyl(3.4, 0.14, gloss('#a9c8f2', { at: [at[0] + 11, 0, at[2] + 3], sides: 14, scale: [1.4, 1, 1], id: 0.52 })); });
  // he sinks into his own puddle, a hand's breadth a lap
  k.mover('snowman', { solid: false, motion: (t, p, q) => { p.set(at[0], -9.5 * (1 - Math.exp(-Math.max(0, t) / 85)), at[2]); q.setFromAxisAngle(UP, -52 * RAD).multiply(turn.setFromAxisAngle(AHEAD, Math.sin(t * 0.8) * 0.03)); }, build: () => {
    const snow = (r: number, y: number): void => { k.ball(r, { mat: 'cuff', at: [0, y, 0], squash: 0.9, seg: 16 }); }; snow(8, 5.4); snow(5.8, 14); snow(4.4, 21);
    for (const [x, y, r] of [[-6.6, 6.2, 1.5], [5.4, 9.6, 1.1], [4.4, 14.6, 1], [-3.4, 18.6, 0.9]]) k.ball(r, { mat: 'cuff', at: [x, y, 4.2], seg: 7, squash: 1.7 }); // drips
    for (const s of [-1, 1]) { k.ball(0.62, paint(C.ink, { at: [s * 1.5, 22, 4], seg: 7 })); k.box(1.6, 0.4, 0.4, paint(C.ink, { at: [s * 1.6, 23.2, 3.9], rot: [0, 0, -s * 22] })); k.tube([[s * 5, 15, 0], [s * 9, 17.4, 1.4], [s * 11.6, 21, 2.6]], 0.34, { mat: 'bark', sides: 5, step: 3 }); k.tube([[s * 10, 18.6, 1.8], [s * 12.6, 18.8, 2.8]], 0.24, { mat: 'bark', sides: 4 }); } // brows that have doubts
    k.cone(0.8, 4.2, paint('#ff8a3c', { at: [0, 20.9, 3.8], rot: [96, 0, 0], sides: 8 })); k.torus(0.8, 0.22, paint(C.ink, { at: [0, 19.2, 4], rot: [90, 0, 0], seg: 10, sides: 4 })); for (const y of [12, 14.6]) k.ball(0.6, paint(C.ink, { at: [0, y, 5.6], seg: 6 }));
    k.torus(4.1, 1, { mat: 'scarf', at: [0, 17.6, 0], seg: 18, sides: 6 }); k.box(2.4, 6.6, 0.8, { mat: 'scarf', at: [2.6, 11.2, 4.7], rot: [-10, 20, 8] }); k.group({ at: [0.3, 24.2, -0.2], rot: [-4, 0, -9] }, () => { k.cyl(4.6, 0.6, paint(C.ink, { sides: 18 })); k.cyl(3, 4.8, paint(C.ink, { r2: 3.3, sides: 16 })); k.cyl(3.15, 1.1, paint(C.red, { at: [0, 0.6, 0], sides: 16 })); for (const s of [-1, 1]) k.ball(1.1, paint('#2f8a4e', { at: [2.6 + s * 0.8, 1.4, 2.2], seg: 6, scale: [1, 0.6, 0.4], rot: [0, 40, s * 30] })); });
    for (const [x, y] of [[-2.7, 22.6], [3.2, 20.4]]) k.ball(0.42, { mat: 'lamp', tint: '#8fc8ff', at: [x, y, 3.6], squash: 1.5, seg: 6 });
  } });
  k.deco(() => k.cyl(0.35, 8, { mat: 'wood', at: [at[0] + 9.4, 0, at[2] + 6], sides: 5 })); k.sign({ at: [at[0] + 9.4, 9.6, at[2] + 6.3], rot: [0, -50, 4], size: [8.6, 4.4], text: 'I\'m fine.', font: 'hand', fg: C.ink, bg: C.cream, border: C.blue });
}

/** Round and round the star with a banner, until the string is wound up. Then round and round the other way, but nobody has ever stayed up that long. */
export function plane(k: TrackKit): void {
  const R = 63, y = 106, w = 0.24; k.mover('plane', { solid: false, motion: (t, p, q) => { const a = -t * w; p.set(T[0] + Math.cos(a) * R, y + Math.sin(t * 0.7) * 2.4, T[2] + Math.sin(a) * R); q.setFromAxisAngle(UP, Math.PI - a).multiply(turn.setFromAxisAngle(AHEAD, -0.2)); }, build: () => {
    k.lathe([[0.7, -8.4], [1.9, -4], [2.5, 1], [2.3, 4], [1.5, 5.2], [0, 5.4]], gloss(C.red, { rot: [90, 0, 0], sides: 14 })); for (const h of [-0.9, 3.9]) k.box(21, 0.5, 4.2, gloss(h > 0 ? C.gold : C.cream, { at: [0, h, 1.2], round: 0.22 })); for (const x of [-7.4, 7.4]) for (const z of [0, 2.6]) k.cyl(0.2, 4.6, gloss(C.wine, { at: [x, -0.6, z], sides: 4 }));
    k.box(7.6, 0.4, 2.6, gloss(C.cream, { at: [0, 0.2, -7.6] })); k.box(0.4, 3.6, 3, gloss(C.gold, { at: [0, 0.4, -7.8] })); k.ball(0.9, gloss(C.gold, { at: [0, 0, 5.8], seg: 8 })); k.cyl(3.6, 0.12, { mat: 'glass', at: [0, 0, 6], rot: [90, 0, 0], sides: 18 }); for (const s of [-1, 1]) k.cyl(0.9, 0.5, paint(C.ink, { at: [s * 2 + 0.25, -3.2, 1.8], rot: [0, 0, 90], sides: 10 }));
    k.ball(1.5, paint('#b9a7c9', { at: [0, 3.2, -1.6], seg: 10 })); for (const s of [-1, 1]) { k.ball(0.95, paint('#e7a8b8', { at: [s * 1.3, 4.7, -1.8], seg: 7, scale: [1, 1, 0.4] })); k.ball(0.5, gloss(C.blue, { at: [s * 0.6, 3.5, -0.3], seg: 6 })); } k.tube([[0, 2.2, -2.6], [0.6, 2.8, -5.4], [-0.4, 3.4, -8]], 0.42, { mat: 'felt', sides: 5, step: 1.6 }); // the pilot is a mouse, and that is why nobody can catch her
    for (const [i, s] of [[0, 'MERRY'], [1, 'CATMAS']] as [number, string][]) { const b = (20 + i * 19) / R; k.sign({ at: [R - Math.cos(b) * R, -0.4, -Math.sin(b) * R], rot: [0, 90 - b / RAD, 0], size: [18.4, 7], text: s, font: 'display', fg: C.cream, bg: C.red, border: C.gold, double: true }); }
    const L: V3[] = [9.4 / R, 13.6 / R].map((b): V3 => [R - Math.cos(b) * R, -0.3, -Math.sin(b) * R]); for (const s of [-1, 1]) k.tube([[0, 0, -8.6], L[0], [L[1][0], L[1][1] + s * 3.2, L[1][2] + 2.4]], 0.12, paint(C.cream, { sides: 3 }));
  } });
}

/** Wound up in the afternoon, and still going. */
export function clockwork(k: TrackKit): void {
  const x0 = -22, x1 = 20, z = -31.6; k.mover('windup', { solid: false, motion: (t, p, q) => { const u = mod(t * 0.13, 2), f = u < 1 ? u : 2 - u, s = f * f * (3 - 2 * f), turnAt = Math.min(1, Math.max(0, (Math.abs(f - 0.5) - 0.44) / 0.06)); p.set(x0 + (x1 - x0) * s, 0.2 + Math.abs(Math.sin(t * 13)) * 0.16, z + turnAt * 1.5); q.setFromAxisAngle(UP, (u < 1 ? Math.PI / 2 : -Math.PI / 2) + (turnAt * Math.PI) / 2 * (u < 1 ? (f > 0.5 ? 1 : -1) : f > 0.5 ? -1 : 1) + Math.sin(t * 9) * 0.05); }, build: () => {
    k.ball(3.2, gloss('#9a8fc4', { at: [0, 2.6, 0], seg: 16, scale: [0.95, 0.88, 1.5] })); for (const s of [-1, 1]) { k.ball(1.7, gloss('#e7a8b8', { at: [s * 2, 5.4, 2], seg: 10, scale: [1, 1, 0.3] })); k.ball(0.5, gloss(C.ink, { at: [s * 1.3, 3.6, 4.1], seg: 6 })); k.cyl(1.1, 0.7, gloss(C.gold, { at: [s * 2.6 + 0.35, 1, -1.6], rot: [0, 0, 90], sides: 10 })); } k.ball(0.7, gloss(C.pink, { at: [0, 2.7, 5], seg: 7 }));
    k.cyl(0.4, 2.6, gloss(C.gold, { at: [0, 4.6, -1], sides: 6 })); for (const s of [-1, 1]) k.torus(1, 0.32, gloss(C.gold, { at: [s, 7.8, -1], rot: [90, 0, 0], seg: 10, sides: 5 })); k.tube([[0, 2, -4.4], [1.4, 1.4, -7], [-0.6, 1.8, -9.6], [1, 2.6, -11.6]], 0.3, gloss('#e7a8b8', { sides: 5, step: 1.4 }));
  } });
}

/** The engine's smoke: every puff is always the same size and always in the same place behind the chimney, so it looks as if it grew. Each cloud drifts its own way for as long as it lives, or a waiting engine would wear a cone of ice cream. */
export function smoke(k: TrackKit, where: (t: number, ctx: MotionContext, age: number, p: Vector3) => void): void {
  const N = 6, life = 0.36, past = new Vector3(); for (let i = 0; i < N; i++) k.mover(`puff${i}`, { solid: false, motion: (t, p, _q, ctx) => { const age = (i + mod(t / life, 1)) * life, own = (Math.floor(t / life) - i) * 2.4; where(t, ctx, age, past); p.set(past.x + age * (0.9 + 1.5 * Math.sin(own)), past.y + 1 + age * 6.2 - age * age * 0.9, past.z + age * 1.5 * Math.cos(own)); }, build: () => { const r = 0.9 + i * 0.3, c = i > 3 ? '#a59cc4' : '#d8cfe4'; for (const [x, y, z, s, n] of [[0, 0, 0, 1, 10], [0.7, 0.2, 0.3, 0.7, 9], [-0.6, -0.1, 0.4, 0.62, 8]]) k.ball(r * s, paint(c, { at: [r * x, r * y, r * z], seg: n, id: 0.36 })); } });
}

// ------------------------------------------------------------------------------------------------- what stands about

/** The back of the settle. It is the first thing one sees at the start, so somebody has hung a quilt over it. */
export function settleBack(k: TrackKit): void {
  const { x0, x1, z1, back } = SETTLE, w = x1 - x0, cx = (x0 + x1) / 2, z = z1 + 0.15; k.deco(() => {
    k.box(w + 1, 4, 1.6, { mat: 'polish', at: [cx, 0, z1 + 0.5] }); for (let i = 0; i < 6; i++) k.box(1.8, back - 2, 1, { mat: 'polish', at: [x0 + 1 + i * 12.8, 2, z1 + 0.3] }); for (let i = 0; i < 5; i++) { const x = x0 + 7.4 + i * 12.8; k.box(9.6, 9.6, 0.4, { mat: 'panel', at: [x, 5.2, z] }); k.extrude([[0, -2.4], [2.6, 0.4], [2.5, 2], [1.4, 2.7], [0, 1.6], [-1.4, 2.7], [-2.5, 2], [-2.6, 0.4]], 0.4, gloss('#e0a03a', { at: [x, 9.8, z + 0.4] })); } // hearts
    // quilt, over the back and down to where the kittens can reach it
    const mats = ['wrap3', 'plaid', 'throw', 'wrap4', 'scarf', 'wrap1', 'stocking', 'wrap0'], cell = 5.2; for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) { const sag = Math.sin((c / 5) * Math.PI) * 0.7 + (r === 3 ? ((c * 5) % 3) * 0.3 : 0), X = x0 + 13 + c * cell, Y = back + 1.6 - r * cell, q = z + 1.1 + (c % 2) * 0.25; k.quad([X, Y - cell - sag, q], [X + cell, Y - cell - sag, q + 0.1], [X + cell, Y - (r ? sag : 0), q + 0.1], [X, Y - (r ? sag : 0), q], { mat: mats[(c * 3 + r * 5) % 8], id: 0.2 + ((c + r) % 2) * 0.05 }); }
    k.box(cell * 6, 0.4, 4.4, { mat: 'plaid', at: [x0 + 13 + cell * 3, back + 1.5, z1 - 1.2] });
    const S = Array.from({ length: 9 }, (_, i): V3 => [x1 - 27 + i * 3.3, back + 1 - 2.6 * Math.sin((i / 8) * Math.PI * 2) ** 2, z + 1]); rope(k, S, 1.3, 'needles', { step: 2.4 }); S.forEach((p, i) => bulb(k, [p[0], p[1] - 1.2, p[2] + 0.9], i, 0.6)); knot(k, [x1 - 13.6, back + 0.4, z + 2], 4, C.red);
    for (const x of [x0 + 0.6, x1 - 0.6]) { k.ball(2.4, gloss('#7a4530', { at: [x, back + 3.4, z1 - 1.2], seg: 12 })); for (const s of [-1, 1]) k.cone(0.9, 1.9, gloss('#7a4530', { at: [x + s * 1.3, back + 4.9, z1 - 1.2], sides: 4 })); }
    // at its foot: a drum, a trumpet, a ball
    k.cyl(3.4, 4.2, gloss(C.red, { at: [-63, 0, z1 + 3.8 - 1.4], sides: 16, scale: [1, 1, 0.62] })); for (const y of [0, 3.9]) k.cyl(3.6, 0.5, gloss(C.gold, { at: [-63, y, z1 + 2.4], sides: 16, scale: [1, 1, 0.62] }));
  });
  k.sign({ at: [x1 - 5.4, back + 6.6, z1 + 5.6], rot: -90, size: [17, 9.4], text: 'DAYS SINCE LAST\nTREE INCIDENT', font: 'display', fg: C.ink, bg: '#ffe9a8', border: C.ink, double: true }); k.sign({ at: [x1 - 5.9, back + 13.6, z1 + 5.6], rot: [0, -90, -4], size: [6.4, 6.4], text: '0', font: 'hand', fg: C.cream, bg: C.red, border: C.cream, double: true });
}

/** Whose turn it is to tidy up here was never decided. */
export function floorLife(k: TrackKit): void {
  // slippers beside the sofa, one of them taken
  H.slippers(k, [-104, 0, -21], { rot: 150, scale: 4.6, color: '#c8434f', solid: false });
  // three blocks that spell the obvious
  const cube = (at: V3, r: number, s: string, c: Hex): void => { k.group({ at, rot: r }, () => { k.deco(() => { k.box(9, 9, 9, paint('#e8b873', { round: 0.5 })); for (const [x, z, q] of [[0, 4.6, 0], [4.6, 0, 90], [-4.6, 0, -90]] as V3[]) k.box(7.4, 7.4, 0.2, paint(c, { at: [x, 0.8, z], rot: q })); }); k.sign({ at: [0, 4.5, 4.76], size: [7, 7], text: s, font: 'display', fg: C.cream, bg: c }); k.sign({ at: [4.76, 4.5, 0], rot: 90, size: [7, 7], text: s, font: 'display', fg: C.cream, bg: c }); }); };
  cube([-140, 0, 8], 70, 'C', C.red); cube([-138, 0, 20], 98, 'A', C.blue); cube([-139, 0, 31.6], 84, 'T', C.green); cube([-139.4, 9, 13.6], 104, 'I', C.violet);
  // the doll's house has a lodger on every floor
  k.group({ at: [-164, 0, 74], rot: 118 }, () => { k.deco(() => {
    const W = 40, D = 20, F = 16; for (let f = 0; f < 3; f++) { k.box(W, 1, D, { mat: 'white', at: [0, f * F, 0] }); for (const x of [-1, 0, 1]) k.box(1, F, D - (x ? 0 : 1), { mat: 'white', at: [(x * (W - 1)) / 2, f * F, 0] }); for (const s of [-1, 1]) { k.box(W / 2 - 1, F, 0.6, paint(['#c8566a', '#5a86c8', '#e0a548', '#5aa07a', '#8a6fc4', '#d98a5a'][f * 2 + (s > 0 ? 1 : 0)], { at: [(s * W) / 4, f * F, -D / 2 + 0.6] })); k.box(4.4, 5, 0.3, { mat: 'warm', at: [(s * W) / 4 + 3, f * F + 6, -D / 2 + 1] }); } }
    k.prism(W + 5, 17, D + 4, { mat: 'stocking', at: [0, 3 * F, 0], tint: '#c86a5a' }); k.box(5, 12, 5, { mat: 'brick', at: [11, 3 * F + 7, -2] }); k.box(W + 6, 1, D + 5, { mat: 'white', at: [0, 3 * F - 0.4, 0] });
    k.box(9, 3, 6, paint(C.blue, { at: [-10, 1, -3], round: 0.8 })); k.cyl(3, 4, { mat: 'wood', at: [10, 1, 0], sides: 10 }); k.box(12, 3, 7, paint(C.cream, { at: [-9, F + 1, -3], round: 0.8 })); k.box(12, 1, 7.4, { mat: 'plaid', at: [-9, F + 3.8, -2.6], round: 0.4 }); k.box(9, 4, 4, { mat: 'white', at: [10, F + 1, -5], round: 1.4 });
  }); player(k, [13, 1, 5], '#e0914a', C.green, { rot: -20 }); player(k, [-14, 17, 4], '#3a3048', C.pink, { rot: 24 }); player(k, [9, 21, -5], C.cream, '#8fc8ff', { scale: 0.9 }); player(k, [-8, 33, 3], '#9a8fb0', C.gold, { rot: 10 }); player(k, [8, 33, 4], '#c9a27a', C.violet, { rot: -30 }); k.light([0, 20, 16], '#ffc77a', { intensity: 1.3, radius: 46 }); });
}

/** Two dozen little signs of a long evening on the coffee table, and the things that are always under it. */
export function tableTop(k: TrackKit): void {
  const { x0, x1, z0, z1, y } = TABLE; k.deco(() => {
    // a cloth, corner to the front, holly all round
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, Y = y + 0.03, W = 30, D = 25; k.quad([cx - W, Y, cz + D], [cx + W, Y, cz + D], [cx + W, Y, cz - D], [cx - W, Y, cz - D], { mat: 'wrap3', tint: '#e9dccb', id: 0.24 }); k.quad([cx - W + 2, Y + 0.03, cz + D - 2], [cx + W - 2, Y + 0.03, cz + D - 2], [cx + W - 2, Y + 0.03, cz - D + 2], [cx - W + 2, Y + 0.03, cz - D + 2], { mat: 'wrap1', tint: '#8fa79a', id: 0.25 });
    for (let i = 0; i < 22; i++) { const u = i / 22, a = u * Math.PI * 2, x = cx + Math.sin(a) * (W - 5), z = cz + Math.cos(a) * (D - 5); if (z > cz - 21 && Math.abs(z - (8.6 - (x + 50) * 0.21)) < 11) continue; for (const s of [-1, 1]) k.ball(1.2, paint('#2f8a4e', { at: [x + s * 1.1 * Math.cos(a), Y + 0.12, z - s * 1.1 * Math.sin(a)], rot: (a / RAD) + s * 24, seg: 6, scale: [1.2, 0.14, 0.6] })); k.ball(0.42, gloss(C.red, { at: [x, Y + 0.3, z], seg: 6 })); }
    // the pen the letter was written with, its ink, and the envelope
    k.cyl(2.1, 2.6, gloss('#2b3a7a', { at: [-58, y, -8], sides: 10, r2: 1.6 })); k.cyl(1.2, 0.9, gloss('#2b3a7a', { at: [-58, y + 2.6, -8], sides: 10 })); k.tube([[-58, y + 3, -8], [-56.6, y + 8, -8.6], [-53, y + 13, -9.4]], 0.16, paint(C.cream, { sides: 4, step: 2 })); k.extrude([[0, 0], [1.4, 2], [1.7, 5], [0.5, 8.4], [-0.3, 9], [-1.2, 5], [-0.9, 2]], 0.1, paint('#f7ead8', { at: [-57, y + 5.4, -8.5], rot: [0, 10, -34] }));
    // crumbs of a biscuit that was only being tested
    for (let i = 0; i < 16; i++) k.ball(0.3 + (i % 3) * 0.12, paint(C.ginger, { at: [-22 + ((i * 37) % 24) * 0.72, y + 0.2, 17.6 + ((i * 53) % 17) * 0.36], seg: 5 }));
    // the carrots are for the reindeer
    for (const [x, z, r] of [[-47.6, 24.4, 8], [-45, 26, -14]]) k.group({ at: [x, y + 0.95, z], rot: r }, () => { k.cone(0.9, 6.6, paint('#ff8a3c', { rot: [90, 0, 0], sides: 8 })); for (const s of [-1, 0, 1]) k.cone(0.4, 2.8, paint('#4fa35a', { at: [0, 0, 0], rot: [-90 + s * 16, s * 22, 0], sides: 4 })); });
    // under the table, where it has been since March
    k.box(4.6, 1.3, 13, paint('#2a2540', { at: [-48, 0, -10], rot: 38, round: 0.5 })); k.group({ at: [-48, 1.3, -10], rot: 38 }, () => { for (let i = 0; i < 9; i++) k.box(0.9, 0.3, 0.8, gloss(i ? '#8f8ab0' : C.red, { at: [((i % 3) - 1) * 1.3, 0, 3.6 - Math.floor(i / 3) * 1.5 - (i ? 0.6 : 0)] })); });
    k.extrude([[-2, 9], [-2, 3], [-5.4, 1], [-5.2, -1.6], [-2.4, -2.6], [1.6, -1.6], [2.4, 1], [2.4, 9]], 1, { mat: 'knitsock', at: [-22, 0.6, -13], rot: [-90, 30, 0] }); k.ball(2.4, glass(C.blue, { at: [-10, 2.4, 24], seg: 14 })); k.cyl(0.6, 0.8, gloss(C.gold, { at: [-10, 4.6, 24], sides: 6 }));
  });
  // both lie so that whoever comes up the scarf can read them
  k.group({ at: [-49.6, y + 0.06, -11.6], rot: 283 }, () => { k.deco(() => { k.box(13, 0.3, 8, { mat: 'milk' }); k.box(1.9, 0.1, 2.3, { mat: 'cuff', at: [4.7, 0.36, -2.2] }); k.box(1.5, 0.12, 1.9, paint(C.red, { at: [4.7, 0.38, -2.2] })); k.ball(0.5, paint(C.cream, { at: [4.7, 0.5, -2.1], squash: 0.2, seg: 8 })); for (const s of [-1, 1]) k.cone(0.2, 0.42, paint(C.cream, { at: [4.7 + s * 0.3, 0.52, -2.4], rot: [-90, 0, 0], sides: 3, scale: [1, 1, 0.3] })); }); k.sign({ at: [0, 0.36, 0], rot: [-90, 0, 0], size: [12, 7], text: 'Santa, North Pole\n(use the cat flap)', font: 'hand', fg: C.ink, bg: '#fff6e2' }); });
  k.sign({ at: [-41.4, y + 0.2, 23.4], rot: [-90, 283, 0], size: [9, 3], text: 'for the reindeer', font: 'hand', fg: C.ink, bg: '#fff6e2' });
}

/** The runner on the sofa is not finished: it still hangs on the wool. In the corner that nobody races through, needles leaning on the back. */
export function knitting(k: TrackKit): void {
  const y = SOFA.y, R: [V3, number, Hex, Hex][] = [[[-166.6, y + 4.4, -49.6], 4.7, '#c9303c', '#e2525a'], [[-157.8, y + 2.7, -46.8], 2.9, '#2f8a55', '#4fae74'], [[-151.6, y + 2.1, -48.6], 2.3, '#e9dcc4', '#fff6e6']];
  k.deco(() => {
    for (const [at, r, a, b] of R) { k.ball(r, paint(a, { at, seg: 14, id: 0.5 })); for (let i = 0; i < 9; i++) k.torus(r * (0.99 - (i % 3) * 0.012), r * 0.075, paint(i % 2 ? b : a, { at: [at[0], at[1], at[2]], rot: [i * 47 + 20, i * 83, 0], seg: 18, sides: 4, id: 0.5 + (i % 4) * 0.02 })); }
    for (const [a, b, c] of [[[-163.4, y + 1.2, -53.4], [-174.6, y + 17.4, -45.4], C.red], [[-164.6, y + 2.6, -44.6], [-175.4, y + 15.6, -53.6], C.green]] as [V3, V3, Hex][]) { k.tube([a, b], 0.42, gloss('#d9a45e', { sides: 7, step: 40 })); k.ball(1.05, gloss(c, { at: b, seg: 10 })); }
    k.tube([[-164, y + 0.3, -54], [-159.4, y + 0.25, -52.6], [-157.4, y + 0.25, -55.6], [-160.6, y + 0.25, -57.4], [-161.6, y + 0.25, -54.6], [-156, y + 0.25, -53.6], [-151.4, y + 0.25, -56.6]], 0.26, paint('#c9303c', { sides: 5, step: 0.8 }));
  });
}

/** Poinsettias and cushions on the window seat, and in the snow outside the tracks of somebody who did not turn round. */
export function seatLife(k: TrackKit): void {
  const y = SEAT.y; k.deco(() => {
    for (const [x, z, s] of [[-52, 122, 1.1], [66, 125, 1], [84, 121, 0.85]]) k.group({ at: [x, y, z], scale: s }, () => { k.cyl(3, 4.6, gloss('#d8a23a', { r2: 3.7, sides: 12 })); for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) { const a = (i / (7 - r)) * Math.PI * 2 + r * 0.6; k.extrude([[0, 0], [1.15, 2.2], [0, 5.4 - r * 0.6], [-1.15, 2.2]], 0.12, paint(r === 0 ? '#2f8a4e' : r === 1 ? '#c21f30' : '#e8404a', { at: [Math.sin(a) * 0.6, 6 + r * 1.3, Math.cos(a) * 0.6], rot: [-(100 - r * 14), a / RAD + 180, 0] })); } k.ball(0.8, gloss(C.gold, { at: [0, 9.4, 0], seg: 6 })); });
    // one, two, one, two, and then the edge
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 50 - u * 1.4, z = 135 + u * 11.5, s = i % 2 ? 0.8 : -0.8; k.cyl(0.62, 0.08, paint('#8ea4dc', { at: [x + s, 15.02, z], sides: 8 })); for (const e of [-1, 0, 1]) k.cyl(0.24, 0.08, paint('#8ea4dc', { at: [x + s + e * 0.55, 15.02, z + 0.95 - Math.abs(e) * 0.2], sides: 6 })); }
  });
  H.cushion(k, [-60, y, 126], { cloth: 'cat', size: 9, rot: 160, color: '#d8584f', solid: false }); H.cushion(k, [-42, y, 127], { cloth: 'knit', size: 8, rot: 200, color: '#3f8f6a', solid: false });
}

/** Fir along the front of the mantelpiece, with bows and glass between the stockings. */
export function mantelTrim(k: TrackKit): void {
  const { x0, y, front } = MANTEL; k.deco(() => {
    const P = Array.from({ length: 34 }, (_, i): V3 => [x0 + 2 + (i / 33) * (76 - x0 - 2), y + 0.75 + 0.35 * Math.sin(i * 1.7), front - 0.4]); rope(k, P, 1.35, 'needles', { step: 2.8 }); // all of it above and behind the stockings: people run along those
    for (let i = 0; i < 9; i++) { const x = 70.7 - i * 15.4; if (x < x0 + 4) break; knot(k, [x, y + 0.9, front + 0.7], 2.1, i % 2 ? C.gold : C.red); k.ball(1.1, glass([C.red, C.gold, C.blue, C.green][i % 4], { at: [x + 7.7, y + 1.5, front], seg: 10 })); }
    // the end of the shelf is where people ask themselves whether to jump. It says yes
    k.box(1.4, 1.2, 38, { mat: 'gold', at: [x0 - 0.9, y - 1.6, front - 20] });
  });
}

// ------------------------------------------------------------------------------------------------- what helps

const post = (k: TrackKit, at: V3, h: number, r = 0.55): void => cane(k, [[at[0], at[1], at[2]], [at[0], at[1] + h, at[2]]], r, 3);
/** Chequers across the start, chevrons on candy sticks outside the bends, and a signpost where the way divides into three. */
export function guides(k: TrackKit): void {
  const s = [G.shape(), G.shape()]; for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { const x = -62 + (r - 1.5) * 1.5, z = -69.5 + c * 1.5; G.quad(s[(r + c) % 2], [x, 0.09, z + 1.5], [x + 1.5, 0.09, z + 1.5], [x + 1.5, 0.09, z], [x, 0.09, z]); } k.add(s[0], paint(C.wine, { solid: false, id: 0.44 })); k.add(s[1], paint(C.icing, { solid: false, id: 0.44 }));
  const arrow = (x: number, y: number, z: number, rot: number, left = false): void => { k.deco(() => post(k, [x, y, z], 6)); k.sign({ at: [x + Math.sin(rot * RAD) * 0.7, y + 6.4, z + Math.cos(rot * RAD) * 0.7], rot: [0, rot, left ? 180 : 0], size: [7, 5], icon: 'chevrons', fg: C.cream, bg: C.red, border: C.gold, shape: 'round' }); };
  // outside the bends, looking at whoever is coming (the first two leave the cat in the box to be seen)
  for (const [x, z, r] of [[160, -80, -82], [167, -41.6, -108], [-74.7, 105.4, 100], [-90.4, 95.4, 118], [-100.4, 79.7, 140]] as V3[]) arrow(x, 0, z, r); for (const [x, y, z, r, s] of [[90.4, 28, -120.6, 9, 1], [109.6, 28, -109.4, -11, 1], [-184, 37.8, -105, 90, 1.7], [57, 28, -129, 0, 1.5]]) k.group({ at: [x, y, z], scale: s }, () => arrow(0, 0, 0, r, true));
  // the way under the table has a signpost, because it looks like none
  k.deco(() => { cane(k, [[-35, 0, 82.6], [-35, 12.4, 82.6], [-35, 15, 83.8], [-35, 15.8, 86.4], [-35, 15.8, 91.6]], 0.62, 2.4); k.ball(1.1, { mat: 'gold', at: [-35, 15.8, 92], seg: 12 }); k.cyl(2.4, 0.8, { mat: 'cuff', at: [-35, 0, 82.6], sides: 12 }); for (const z of [84.6, 90]) k.cyl(0.13, 5.6, { mat: 'gold', at: [-34.6, 10.2, z], sides: 4 }); });
  k.sign({ at: [-34.2, 9.2, 87.3], rot: 90, size: [9.6, 4], text: 'SHORT CUT\nfor short cats', font: 'display', fg: C.cream, bg: C.wine, border: C.gold, shape: 'round' }); k.sign({ at: [-34.2, 13.2, 87.3], rot: 90, size: [3.9, 3.9], icon: 'arrowR', fg: C.wine, bg: C.cream, border: C.gold, shape: 'circle' });
  // a gantry over the fork, one sign above each way and high enough for everybody's camera; the third way has a sign of its own
  const [x, , z]: V3 = [79.4, 0, 86.7], top = 15.2; k.deco(() => { cane(k, [[x, 0, z], [x, 11.6, z], [x, 14.4, z + 1.3], [x, top, z + 4], [x, top, z + 14.6]], 0.62, 2.4); k.ball(1.1, { mat: 'gold', at: [x, top, z + 15], seg: 12 }); k.cyl(2.4, 0.8, { mat: 'cuff', at: [x, 0, z], sides: 12 }); k.group({ at: [x + 0.7, 5.4, z], rot: 90 }, () => knot(k, [0, 0, 0], 2.6, C.green)); });
  for (const [side, text, icon, bg] of [[89.4, 'FLOOR', 'arrowU', C.green], [97.6, 'WINDOW', 'arrowL', C.blue]] as [number, string, 'arrowU' | 'arrowL', Hex][]) {
    k.deco(() => { for (const q of [-2.6, 2.6]) k.cyl(0.13, top - 9.6, { mat: 'gold', at: [x + 0.5, 9.6, side + q], sides: 4 }); });
    k.sign({ at: [x + 1, 8.8, side], rot: 90, size: [7.7, 3.2], text, font: 'display', fg: C.cream, bg, border: C.gold, shape: 'round' }); k.sign({ at: [x + 1, 12.5, side], rot: 90, size: [3.9, 3.9], icon, fg: bg, bg: C.cream, border: C.gold, shape: 'circle' });
  }
}
