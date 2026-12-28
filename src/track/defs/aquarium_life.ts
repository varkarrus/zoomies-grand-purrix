// MIDNIGHT AQUARIUM, everything that moves or once did: the whale, the lantern jellyfish, turtles, penguins, fish, and Otto.
import { Euler, Quaternion, Vector3 } from 'three';
import type { Hex, Motion, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import { C, bone, flat, lamp, shine } from './aquarium_look.ts';
import { DRUM, LANE } from './aquarium_plan.ts';
import { CATWALK } from './aquarium_halls.ts';

const RAD = Math.PI / 180, TAU = Math.PI * 2;
type P2 = [number, number];
const eu = new Euler();
/** Sets a rotation from degrees: pitch, yaw, roll. */
export const turn = (q: Quaternion, x: number, y: number, z: number): void => { q.setFromEuler(eu.set(x * RAD, y * RAD, z * RAD, 'YXZ')); };
export const ease = (x: number): number => { const t = x < 0 ? 0 : x > 1 ? 1 : x; return t * t * (3 - 2 * t); };

/** Builds a mover in world coordinates although it turns around `pivot`. */
export function hung(k: TrackKit, name: string, pivot: V3, motion: (t: number, q: Quaternion, p: Vector3, c: Parameters<Motion>[3]) => void, build: () => void): number {
  return k.mover(name, { motion: (t, p, q, c) => { p.set(...pivot); motion(t, q, p, c); }, build: () => k.group({ at: [-pivot[0], -pivot[1], -pivot[2]] }, build) });
}

// ------------------------------------------------------------------------------------------------------------ the whale

/** The skeleton hangs in two pieces (three vertebrae are "on loan": ask the dog). Tail z 56..19, then ribs and skull z 10..-61. */
export const WHALE = { tail0: [0, 33.4, 56.5] as V3, tail1: [0, 31.4, 19] as V3, back0: [0, 35.2, 12] as V3, back1: [0, 35.2, -27] as V3, gang0: [0, 25.4, 13] as V3, gang1: [0, 22.4, -31] as V3, tongue: [0, 21, -57] as V3 };

/** One vertebra: a knuckle of bone with two broad wings, which lie side by side like the planks of a bridge. Narrow at the waist, round at the tips, worn smooth on top by a hundred years of dusting. */
function vertebra(k: TrackKit, at: V3, w: number, s: number, tag?: string): void {
  const wing: P2[] = [[0, -1.28], [0.7, -1.34], [1.25, -1.02], [w * 0.5, -0.92], [w * 0.74, -1.18], [w * 0.9, -1.42], [w * 1.0, -1.3], [w * 1.05, -0.8], [w * 1.06, 0.2], [w * 1.02, 0.95], [w * 0.92, 1.3], [w * 0.76, 1.12], [w * 0.52, 0.86], [1.25, 0.98], [0.7, 1.34], [0, 1.28]], full = (q: number): P2[] => [...wing, ...wing.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])].map(([x, y]): P2 => [x * q, y * q]);
  k.group({ at }, () => {
    k.deco(() => {
      k.add(G.extrude(full(1), 0.5), bone([0, -0.3, 0], { rot: [90, 0, 0], tint: 0.86 })); k.add(G.extrude(full(0.88), 0.16), bone([0, 0, 0], { rot: [90, 0, 0] }));
      k.cyl(1.5 * s, 2.1, bone([0, -0.35 - 1.5 * s, -1.05], { rot: [90, 0, 0], sides: 14, tint: 0.94 })); k.cyl(1.24 * s, 1.5, bone([0, -0.35 - 1.24 * s - 0.26 * s, -1.9], { rot: [90, 0, 0], sides: 14, tint: '#c2a878' }));
      k.ball(1, bone([0, 0, -0.1], { scale: [0.42, 0.42, 1.15], seg: 8 })); for (const q of [-1, 1]) { k.ball(0.55, bone([q * w * 0.98, 0.02, -0.1], { seg: 9, scale: [0.8, 0.62, 2] })); if (!tag || q < 0) k.ball(1, bone([q * w * 0.5, -0.02, 0], { seg: 8, scale: [w * 0.42, 0.24, 0.42] })); }
    });
    if (tag) k.sign({ at: [w * 0.56, 0.12, 0.05], rot: [-90, 0, 0], size: [1.7, 0.9], text: tag, fg: C.ink, bg: '#fff6dc' });
  });
}

const rib = (z: number, r: number, q: number): V3[] => [[q * 1.4, 34.2, z], [q * r * 0.62, 34.5, z - 0.3], [q * r, 30.4, z - 1.2], [q * r * 1.02, 25, z - 2.2], [q * r * 0.8, 19.6, z - 2.8], [q * r * 0.42, 17.2, z - 2.6]];

/** On the last lap somebody is rocking it. */
const more = (finalT: number): number => 1 + 0.9 * ease((finalT - 6) / 8);
export const whaleSway = (t: number, finalT: number, q: Quaternion): void => { const a = more(finalT); turn(q, 0.5 * a * Math.sin(t * 0.8), 0.7 * a * Math.sin(t * 0.55), 1.3 * a * Math.sin(t * 0.95)); };

export function whale(k: TrackKit): void {
  const W = WHALE;
  hung(k, 'whale tail', [0, 62, 38], (t, q, _p, c) => whaleSway(t, c.finalT, q), () => {
    const [x0, y0, z0] = W.tail0, [, y1, z1] = W.tail1, n = 11; k.road([{ p: [x0, y0, z0], w: 3.4 }, { p: W.tail1, w: 4.6 }], { mat: 'bone', only: 'collision', thick: 1.6 });
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, z = z0 + (z1 - z0) * u, y = y0 + (y1 - y0) * u; vertebra(k, [0, y, z], 3.4 + 1.2 * u, 0.7 + 0.35 * u, i % 2 ? `No. ${i + 1}` : undefined); if (i > 1) k.cone(0.75, 3.4, bone([0, y - 2.4 - 1.1 * u, z], { rot: [180, 0, 0], sides: 5, solid: false })); }
    // the fluke: from the terrace it is what says "whale", and whoever jumps too short lands on it
    const half: P2[] = [[0, 1], [1.9, 2.9], [5, 3.3], [9, 3.6], [12.6, 4.6], [12.9, 4], [9.8, 0.4], [6.2, -2.2], [3.4, -4.8], [0, -4.8]], Y = y0 - 0.5, Z = z0 + 0.6; k.add(G.extrude([...half, ...half.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])], 0.7), bone([0, Y, Z], { rot: [90, 0, 0], tint: 0.9 }));
    for (const q of [-1, 1]) for (const [x, z] of [[11.6, 3.8], [8, 2.7], [4.6, 2.5]] as P2[]) k.tube([[q * 1.2, Y, Z - 4], [q * x * 0.5, Y + 0.12, Z - 1.6 + z * 0.3], [q * x, Y, Z + z]], (v) => 0.52 - 0.3 * v, { ...bone(), solid: false, sides: 6, step: 2 });
    for (const z of [50, 26]) for (const q of [-1, 1]) k.tube([[q * 3, 32, z], [q * 9, 62, z + 1]], 0.13, { ...flat(C.steel), sides: 4, straight: true, step: 40, solid: false });
  });
  hung(k, 'whale', [0, 62, -14], (t, q, _p, c) => { const a = more(c.finalT); turn(q, 0.4 * a * Math.sin(t * 0.7), 0.6 * a * Math.sin(t * 0.5), 1.1 * a * Math.sin(t * 0.85)); }, () => {
    // backbone: the high road
    const z0 = W.back0[2], z1 = W.back1[2], n = 11; k.road([{ p: W.back0, w: 2.9 }, { p: W.back1, w: 2.9 }], { mat: 'bone', only: 'collision', thick: 2.2 });
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, z = z0 + (z1 - z0) * u, r = 8.6 + 3.4 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05)); vertebra(k, [0, W.back0[1], z], 2.9, 1, i % 3 === 1 ? `No. ${i + 15}` : undefined); for (const q of [-1, 1]) k.tube(rib(z, r, q), (v) => 0.62 - 0.26 * v, { ...bone(), solid: false, sides: 7, step: 1.6 }); }
    k.boostPad([0, 35.22, -13], 180, { w: 4.2, l: 5, power: 0.7 });
    // the gangway inside, laid out with red carpet: the museum wants you to walk through
    const G0 = W.gang0, G1 = W.gang1; k.road([{ p: G0, w: 4.8 }, { p: [0, 24, -9], w: 4.8 }, { p: G1, w: 4.6 }, { p: [0, 20.6, -46], w: 4.6 }, { p: [0, 20.4, -52], w: 4.4 }], { mat: 'runner', thick: 0.5, side: 'plank', curb: 'flat', curbH: 0.25, curbW: 0.35 }); k.sign({ at: [0, 24.05, 1], rot: [86.4, 180, 0], size: [8.8, 5], text: 'HELLO\nDOWN THERE', fg: '#fff6dc', glow: 0.25 });
    k.road([{ p: [0, 20.4, -52], w: 4.4 }, { p: [0, 20.5, -54.5], w: 4.1 }, { p: W.tongue, w: 2.8 }], { mat: 'runner', thick: 0.5, surf: 'ramp', step: 0.8 });
    for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const z = 9 - i * 9; k.tube([[q * 4.9, 25.2 - i * 0.62, z], [q * 9.4, 31.4, z - 1]], 0.09, { ...flat(C.gold), sides: 4, straight: true, step: 20, solid: false }); }
    // skull: brain case, long upper jaw (you can run down its back), and two great curved bones below
    k.ball(7.6, bone([0, 32, -31.5], { scale: [1, 0.5, 0.95], seg: 20, solid: false })); k.ball(3.4, bone([0, 32.8, -26.6], { scale: [1.1, 0.8, 1], seg: 12, solid: false }));
    const top: { p: V3; w: number }[] = [{ p: [0, 35.2, -27], w: 3.2 }, { p: [0, 35.7, -33], w: 5.4 }, { p: [0, 34.6, -42], w: 4.4 }, { p: [0, 32.2, -51], w: 3.5 }, { p: [0, 29.4, -60], w: 2.7 }];
    k.sweep(top, (f) => [[-f.w, -1.3], [-f.w, -0.35], [-f.w * 0.55, 0], [f.w * 0.55, 0], [f.w, -0.35], [f.w, -1.3]], { mat: 'bone', step: 1.5 }); k.sweep(top, (f) => [[f.w, -1.3], [f.w * 0.3, -1.6], [-f.w * 0.3, -1.6], [-f.w, -1.3]], bone(undefined, { tint: 0.8 }));
    // what a hundred years do to a skull: seams, a crack, two blowholes, and a label for everything
    k.deco(() => { const seam = (P: V3[], r = 0.11): void => { k.tube(P, r, { mat: 'bone', tint: '#8f7750', sides: 4, step: 1 }); }; seam([[0, 35.62, -30.5], [0.35, 35.66, -33], [-0.3, 35.1, -37], [0.3, 34.55, -42], [-0.2, 33.3, -47], [0.1, 32.1, -51], [0, 30.7, -56]]); for (const q of [-1, 1]) { seam([[q * 0.2, 35.1, -37], [q * 1.7, 35.15, -36.2], [q * 3.1, 34.95, -37.4]]); seam([[q * 0.2, 33.6, -46], [q * 1.5, 33.65, -45], [q * 2.4, 33.3, -46.2]]); k.ball(0.5, { mat: 'bone', tint: '#4a3a2e', at: [q * 0.85, 34.97, -39.6], scale: [0.95, 0.3, 1.8], rot: [-9, q * 14, 0], seg: 10 }); } seam([[2.6, 35.1, -33], [1.8, 35.35, -34], [2.2, 35.2, -35], [1.3, 35.3, -35.8]], 0.08); });
    // two blowholes that somebody has found a use for
    k.deco(() => {
      for (const [x, text, tint] of [[-1, 'LETTERS', C.red], [1, 'OTHER', C.teal]] as [number, string, Hex][]) k.sign({ at: [x * 1.6, 35.36, -37.7], rot: [-97.5, x * 8, 0], size: [2.5, 1], text, fg: C.cream, bg: tint, border: C.cream });
      k.box(0.86, 0.05, 1.3, flat('#fff6dc', [-0.85, 34.95, -39.5], { rot: [66, -14, 10] })); k.box(0.6, 0.07, 0.2, flat(C.coral, [-0.92, 35.62, -39.2], { rot: [66, -14, 10] }));
      k.group({ at: [0.9, 34.9, -39.6], rot: [0, 24, 9] }, () => { k.cyl(0.42, 0.75, { ...shine(C.coral, undefined, { scale: [1, 1, 0.55] }), r2: 0.13, sides: 8 }); k.add(G.extrude([[-0.12, 0], [0.12, 0], [0.62, 0.72], [0.24, 0.66], [0, 0.5], [-0.24, 0.66], [-0.62, 0.72]], 0.12), shine(C.coral, [0, 0.62, -0.06])); });
    });
    k.sign({ at: [-3.6, 35.02, -31], rot: [-90, 0, 8], size: [2.6, 1.4], text: 'THIS WAY UP', fg: C.red, border: C.red }); k.sign({ at: [0, 30.06, -57.4], rot: [-72.5, 180, 0], size: [3, 1.4], text: 'NOSE', fg: C.ink, bg: '#fff6dc' });
    for (const q of [-1, 1]) {
      k.tube([[q * 7, 28.6, -29], [q * 10.6, 24, -38], [q * 9.6, 19.6, -48], [q * 5.4, 17.4, -56], [q * 1.1, 17, -61.5]], (v) => 1.25 - 0.45 * v, { ...bone(), solid: false, sides: 9, step: 1.6 }); k.ball(1.9, bone([q * 7, 28.4, -29.5], { seg: 10, solid: false }));
      k.ball(2.1, { mat: 'eye', at: [q * 6.9, 31.8, -34.4], seg: 18, solid: false }); // some school class could not resist
    }
    for (const z of [4, -22]) for (const q of [-1, 1]) k.tube([[q * 2.4, 35.4, z], [q * 10, 62, z]], 0.13, { ...flat(C.steel), sides: 4, straight: true, step: 40, solid: false });
  });
}

/** Why there is a gap to jump. */
export function missing(k: TrackKit): void { k.mover('bones missing', { solid: false, motion: (t, p, q) => { p.set(13.4, 45.4, 11); turn(q, 0, -14, 2.5 * Math.sin(t * 0.7)); }, build: () => { for (const x of [-4.4, 4.4]) k.tube([[x, 0, 0], [x * 0.8, 15, 0]], 0.09, { ...flat(C.steel), sides: 4, straight: true }); k.box(11, 5.6, 0.3, flat(C.cream, [0, -5.6, -0.2])); k.sign({ at: [0, -2.8, 0.02], size: [10.6, 5.2], text: 'ON LOAN: 3 BONES\n(ASK THE DOG)', fg: C.ink, border: C.coral, shape: 'round' }); } }); }

// ------------------------------------------------------------------------------------------------- turtles and penguins

/** Stepping stones of the touch pool: two elderly turtles, lying on the curve a cat flies anyway when it leaves the boardwalk turning right. Middle of the shell. */
export const TURTLES: V3[] = [[135, 1.3, -82.6], [132.6, 1.3, -63.4]];

function turtle(k: TrackKit): void {
  k.group({ scale: [1, 1, 1.32] }, () => { k.ball(5, { ...shine('#3f8f6a', [0, -1.75, 0]), seg: 20, part: 0.5, squash: 0.35 }); k.cyl(5.2, 0.6, { ...flat('#d9c27a', [0, -2.2, 0]), sides: 20 }); });
  k.ball(1.5, { ...flat('#7fbf86', [0, -1, 8]), scale: [1, 0.9, 1.25], solid: false, seg: 12 }); for (const q of [-1, 1]) { k.ball(0.5, { mat: 'eye', at: [q * 1, -0.5, 8.9], solid: false, seg: 10 }); k.box(1.9, 0.4, 5.6, flat('#7fbf86', [q * 5.6, -2, 3.4], { rot: [0, q * -50, q * 12], solid: false })); k.box(1.4, 0.35, 3, flat('#7fbf86', [q * 4.2, -2, -5.4], { rot: [0, q * 40, 0], solid: false })); }
  for (const [x, z] of [[0, 0], [2.4, 1.9], [-2.4, 1.9], [2.4, -1.9], [-2.4, -1.9], [0, 3.8], [0, -3.8]] as P2[]) { const r2 = (x * x) / 25 + (z * z) / 43.6; k.cyl(1.15, 0.12, { ...flat('#2f7455', [x, -1.78 + 1.75 * Math.sqrt(1 - r2), z], { rot: [z * 3.2, 0, -x * 6], solid: false }), sides: 6 }); }
}
export function turtles(k: TrackKit): void {
  TURTLES.forEach((p, i) => { k.mover(`turtle${i}`, { motion: (t, pos, q) => { const a = t * 0.7 + i * 2.2; pos.set(p[0] + 0.8 * Math.sin(a), p[1] + 0.12 * Math.sin(t * 1.9 + i), p[2] + 0.7 * Math.cos(a)); turn(q, 0, (i ? -10 : 8) + 5 * Math.sin(a), 2 * Math.sin(t * 1.3)); }, build: () => k.group({ scale: 1.14 }, () => turtle(k)) }); });
  // a third one does lengths next to the boardwalk. He has been at it since 1974
  k.mover('turtle lengths', { motion: (t, pos, q) => { const a = -t * 0.14; pos.set(143.4 + 0.2 * Math.sin(t), 1.1 + 0.1 * Math.sin(t * 2), -80); pos.x += 1.2 * Math.sin(a); pos.z += 15 * Math.cos(a); turn(q, 0, Math.atan2(-1.2 * Math.cos(a), 15 * Math.sin(a)) / RAD, 2 * Math.sin(t * 1.2)); }, build: () => k.group({ scale: 0.62 }, () => turtle(k)) });
}

/** Emperor of all he surveys. 3.6 high. */
export function penguin(k: TrackKit, o: { scarf?: Hex } = {}): void {
  k.lathe([[0.75, 0], [1.05, 0.35], [1.12, 1.3], [0.9, 2.3], [0.62, 2.8], [0.62, 3.2], [0.42, 3.55], [0, 3.68]], { ...flat('#1c2544'), sides: 12 }); k.lathe([[0.62, 0.12], [0.86, 0.45], [0.93, 1.3], [0.7, 2.2], [0.3, 2.6], [0, 2.65]], { ...flat(C.white, [0, 0, 0.3]), sides: 9, solid: false });
  k.cone(0.2, 0.75, { ...flat('#ff9b3d', [0, 3.1, 0.5], { rot: [96, 0, 0] }), sides: 6, solid: false }); for (const q of [-1, 1]) { k.ball(0.17, { mat: 'eye', at: [q * 0.33, 3.28, 0.5], seg: 8, solid: false }); k.box(0.22, 1.6, 0.7, flat('#1c2544', [q * 1.12, 0.95, 0], { rot: [0, 0, q * 14], solid: false })); k.box(0.62, 0.16, 0.95, flat('#ff9b3d', [q * 0.42, 0, 0.45], { solid: false })); k.ball(0.2, flat(C.gold, [q * 0.5, 2.9, 0.1], { solid: false, seg: 6, scale: [0.8, 1.4, 1.2] })); }
  if (o.scarf) k.torus(0.68, 0.2, { ...flat(o.scarf, [0, 2.62, 0]), seg: 14, sides: 6, solid: false });
}
/** A chick: fluff up to a cat's chest. Cats hop over it without thinking: its box stays below 1.05 even when it bobs, above that they would have to climb. */
export function chick(k: TrackKit): void {
  k.ball(0.64, { ...flat('#93a5bd', [0, 0.62, 0]), scale: [1, 1, 0.94], seg: 12, solid: false }); k.ball(0.47, { ...flat('#e6edf6', [0, 1.32, 0.05]), seg: 12, solid: false }); k.ball(0.5, { ...flat('#2a3353', [0, 1.4, -0.06]), scale: [1, 0.86, 0.94], seg: 12, solid: false });
  k.cone(0.1, 0.3, { ...flat('#ff9b3d', [0, 1.24, 0.46], { rot: [96, 0, 0] }), sides: 6, solid: false }); for (const q of [-1, 1]) { k.ball(0.1, { mat: 'eye', at: [q * 0.2, 1.36, 0.43], seg: 8, solid: false }); k.box(0.12, 0.66, 0.36, flat('#7c8fa9', [q * 0.62, 0.42, 0], { rot: [0, 0, q * 22], solid: false })); k.box(0.34, 0.1, 0.5, flat('#ff9b3d', [q * 0.24, 0, 0.26], { solid: false })); }
  k.blocker(1.4, 0.62, 2, { surf: 'road' }); // longer than the 1.75 they walk apart: a nose between two of them found nothing to hop on to, and stopped dead
}
/** The kindergarten crosses the lane: a grown-up in front, chicks behind, and at the second crossing a grown-up at the back as well. Dodge the tall ones; the small ones are for hopping over. */
export const ROWS = [{ x: LANE.pts[0].p[0] + 15, dir: 1, chicks: 5, back: false, start: 4 }, { x: LANE.pts[0].p[0] + 42, dir: -1, chicks: 4, back: true, start: 8 }];
export function penguins(k: TrackKit): void {
  ROWS.forEach((r, j) => {
    const walker = (i: number, behind: number, tall: boolean): void => { const pace = tall ? 5 : 8.5; k.mover(`penguin${j}${i}`, { ...(tall ? { avoid: 1.6 } : {}), motion: (t, p, q) => { const span = 36, u = (((t * 2.6 + r.start - behind) % span) + span) % span, z = (u - span / 2) * r.dir, d = Math.abs(z); p.set(r.x + (tall ? 0 : 0.35 * Math.sin(i * 1.7)), 3.3 + (tall ? 0.14 : 0.2) * Math.abs(Math.sin(t * pace + i)) - Math.max(0, d - 8.2) * 0.9, LANE.z + z); turn(q, 0, r.dir > 0 ? 0 : 180, (tall ? 9 : 13) * Math.sin(t * pace + i)); }, build: () => { if (tall) penguin(k, { scarf: i === 0 ? C.red : C.aqua }); else chick(k); } }); };
    walker(0, 0, true); for (let i = 1; i <= r.chicks; i++) walker(i, 0.9 + i * 1.75, false); if (r.back) walker(r.chicks + 1, 1.8 + (r.chicks + 1) * 1.75, true);
  });
}

// ------------------------------------------------------------------------------------------------- the last lap changes

/** The catwalk is a mover, because on the last lap somebody pulls it under. */
export function catwalk(k: TrackKit): void {
  const c = CATWALK[1].p; hung(k, 'catwalk', [c[0], 40, c[2]], (t, q, p, x) => { const u = ease((x.finalT - 5) / 5); p.y = 40 - 24 * u; turn(q, 9 * u, 0, 14 * u + 0.25 * Math.sin(t * 0.9)); }, () => {
    k.boostPad([33, 40.02, 153.4], 211, { w: 4.4, l: 6 }); k.items([22, 40, 135], 208, { count: 2, gap: 2.6 }); k.road(CATWALK, { mat: 'grate', thick: 0.4, curb: 'flat', curbH: 0.25, curbW: 0.25 }); for (const q of [-1, 1]) k.sweep(CATWALK, (f) => [[q * (f.w + 0.3) - 0.12, 0.25], [q * (f.w + 0.3) - 0.12, 0.4], [q * (f.w + 0.3) + 0.12, 0.4], [q * (f.w + 0.3) + 0.12, 0.25]], { ...lamp(C.gold), step: 3 });
    for (const q of CATWALK.slice(0, 4)) { k.cyl(0.55, 14, flat(C.steel, [q.p[0], q.p[1] - 14.4, q.p[2]], { solid: false })); for (const s of [-1, 1]) k.box(0.3, 0.3, 4.4, flat(C.steel, [q.p[0] + s * 1.6, q.p[1] - 1.6, q.p[2]], { rot: [s * 0, 90, s * 40], solid: false })); }
  });
}
