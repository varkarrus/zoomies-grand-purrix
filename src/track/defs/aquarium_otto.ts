// MIDNIGHT AQUARIUM: Otto. Asleep round the glass tunnel for two laps, awake for the third.
import type { Quaternion, Vector3 } from 'three';
import type { StunKind, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ease, hung, turn, whaleSway } from './aquarium_life.ts';
import { C, flat, lamp } from './aquarium_look.ts';
import * as G from '../geo.ts';
import { DEN, RIM, SEABED, WATER } from './aquarium_plan.ts';

const RAD = Math.PI / 180;
type Skin = 'octo' | 'octoPale';
const FAR = -3000; // where things wait until they are needed: out of every camera's reach
const ID = 0.62; // one outline id for all of his skin: no ink where links and limbs meet

/** Suckers along the underside (local -y) of something that runs along +z. */
function suckers(k: TrackKit, l: number, r0: number, r1: number, n: number): void {
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, r = r0 + (r1 - r0) * u; for (const q of [-1, 1]) k.group({ at: [q * r * 0.42, -r * 0.9, l * u], rot: [180, 0, q * -26] }, () => { k.cyl(r * 0.3, r * 0.14, { ...flat('#ffd9cf'), r2: r * 0.24, sides: 8, solid: false }); k.cyl(r * 0.13, r * 0.02, { ...flat('#c94f5b', [0, r * 0.14, 0]), sides: 6, solid: false }); }); }
}

export interface Pose { /** how far out of the water (0 = hidden) */ out: number; /** angle at the shoulder, degrees above the horizon */ up: number; /** bend at joint i, degrees, negative = curls down */ bend: (i: number) => number; yaw?: number }
/** An arm of `n` links that can bend in its own upright plane. Every link is a mover; together they look like one arm. */
export function arm(k: TrackKit, name: string, o: { base: V3; yaw: number; n: number; len: number; r0: number; r1: number; skin?: Skin; sink?: number; pose: (t: number, finalT: number) => Pose; hazard?: { link: number; radius: number; kind: StunKind; when?: (t: number) => boolean }[]; tip?: () => void }): void {
  const n = o.n, L = o.len / n, R = (i: number) => o.r0 + (o.r1 - o.r0) * (i / n);
  for (let i = 0; i < n; i++) {
    const h = o.hazard?.find((x) => x.link === i);
    k.mover(`${name}${i}`, {
      solid: false, ...(h ? { hazard: { kind: h.kind, radius: h.radius, offset: [0, 0, L / 2] as V3, when: h.when } } : {}),
      motion: (t, p, q, c) => { const s = o.pose(t, c.finalT); if (s.out <= 0) { p.set(o.base[0], FAR, o.base[2]); return; } let a = s.up, d = 0, y = 0; for (let j = 0; j < i; j++) { d += Math.cos(a * RAD) * L; y += Math.sin(a * RAD) * L; a += s.bend(j + 1); } const w = (o.yaw + (s.yaw ?? 0)) * RAD; p.set(o.base[0] + Math.sin(w) * d, o.base[1] - (o.sink ?? 24) * (1 - s.out) + y, o.base[2] + Math.cos(w) * d); turn(q, -a, w / RAD, 0); },
      build: () => { const a = R(i), b = R(i + 1), m = o.skin ?? 'octo'; k.cyl(a, L, { mat: m, r2: b, rot: [90, 0, 0], sides: 16, open: true, id: ID }); k.ball(a * 0.995, { mat: m, seg: 16, id: ID }); suckers(k, L, a, b, Math.max(1, Math.round(L / (a * 0.75)))); if (i === n - 1) { k.ball(b, { mat: m, at: [0, 0, L], seg: 12, scale: [1, 1, 1.6], id: ID }); if (o.tip) k.group({ at: [0, 0, L] }, o.tip); } },
    });
  }
}

/** Tubes end flat; arms do not. */
export const tip = (k: TrackKit, P: V3[], R: (v: number) => number, mat: Skin = 'octo'): void => { k.ball(R(1) * 1.02, { mat, at: P[P.length - 1], seg: 12, solid: false, id: ID }); };

/** Head, eyes and eight arms lying about. Origin = middle of his seat on the sand. */
export function body(k: TrackKit, skin: Skin): void {
  const awake = skin === 'octo'; k.ball(12.5, { mat: skin, at: [0, 17, -5], scale: [1, 1.12, 1.08], seg: 26, id: ID }); k.ball(9.5, { mat: skin, at: [0, 8.5, 3], scale: [1.12, 0.92, 1], seg: 22, id: ID }); k.torus(8.6, 4.2, { mat: skin, at: [0, 3.6, 1], seg: 24, sides: 10, id: ID });
  for (const q of [-1, 1]) {
    k.ball(3.7, { mat: skin, at: [q * 6.6, 13.2, 7.2], seg: 16 }); if (awake) k.ball(3.2, { mat: 'ottoEye', at: [q * 7, 13.7, 8.5], seg: 22 }); else { k.tube([[q * 4.6, 13.4, 10.4], [q * 6.8, 12.2, 11], [q * 9, 13.2, 9.8]], 0.32, { ...flat('#3a2468'), sides: 6 }); }
    k.torus(1.5, 0.55, { mat: skin, at: [q * 9.4, 8.4, 2], rot: [0, 0, 90], seg: 14, sides: 7 });
  }
  if (!awake) k.sign({ at: [0, 34, 2], rot: 0, size: [9, 5], text: 'zzz', fg: C.lilac, glow: 0.8, font: 'hand' });
  // the arms: three of them hug the tunnel, which bends round him at a distance of 44 (and later point across the tank, away from the terrace)
  const at = (a: number, r: number, y: number): V3 => [Math.sin(a * RAD) * r, y, Math.cos(a * RAD) * r], R = (v: number) => 3.1 - 2.5 * v;
  for (const a of [-116, -80, -44]) { const P: V3[] = [at(a, 7, 5), at(a + 3, 20, 4), at(a + 4, 31, 13), at(a + 2, 38, 23.4), at(a, 45, 26.6), at(a - 3, 52, 22.5), at(a - 6, 57, 12), at(a - 9, 55, 2)]; k.tube(P, R, { mat: skin, sides: 12, step: 1.6, id: ID }); tip(k, P, R, skin); pads(k, P, R); }
  for (const a of [8, 52, 96, 140, 186]) { const P: V3[] = [at(a, 7, 5), at(a + 5, 17, 3), at(a - 4, 27, 2.2), at(a + 9, 34, 1.7), at(a + 22, 34, 1.2), at(a + 27, 28, 2.2)]; k.tube(P, (v) => 2.8 - 2.2 * v, { mat: skin, sides: 10, step: 2.2, id: ID }); tip(k, P, () => 0.6, skin); }
}
/** Suckers on the side of a curved arm that faces the glass: we run underneath them. */
export function pads(k: TrackKit, P: V3[], R: (v: number) => number): void {
  const c = k.curve(P.map((p) => ({ p }))); for (let s = 22; s < c.length - 8; s += 2.7) { const f = c.at(s), r = R(s / c.length); for (const q of [-1, 1]) { const w = (j: 'x' | 'y' | 'z') => -f.up[j] * 0.9 + f.right[j] * q * 0.44, d: V3 = [w('x'), w('y'), w('z')], e = r * 0.93; k.group({ at: [f.pos.x + d[0] * e, f.pos.y + d[1] * e, f.pos.z + d[2] * e], rot: [Math.acos(Math.max(-1, Math.min(1, d[1]))) / RAD, Math.atan2(d[0], d[2]) / RAD, 0] }, () => { k.lathe([[0.3, -0.06], [0.42, 0.08], [0.33, 0.2], [0.2, 0.08]].map(([x, y]): [number, number] => [x * r, y * r]), { ...flat('#ffe3ee'), sides: 9 }); k.cyl(r * 0.24, r * 0.09, { ...flat('#b05ab8'), sides: 7 }); }); } }
}

export function otto(k: TrackKit): void {
  const bob = (t: number) => 0.5 * Math.sin(t * 0.8);
  k.mover('otto asleep', { solid: false, motion: (t, p, q, c) => { p.set(DEN[0], c.finalT > 0.5 ? FAR : SEABED + 0.3 * Math.sin(t * 0.9), DEN[2]); turn(q, 0, 156, 0); }, build: () => body(k, 'octoPale') });
  // awake: he looks up, turns red, and comes to the surface to see what the noise is about
  k.mover('otto', { solid: false, motion: (t, p, q, c) => { const T = c.finalT, u = ease((T - 2.2) / 8); if (T <= 0.5) { p.set(DEN[0], FAR, DEN[2]); return; } p.set(DEN[0] + 14 * u, SEABED + (WATER - 5 - SEABED) * u + bob(t) * u, DEN[2] + 4 * u); turn(q, 0, 156 - 30 * u + 5 * u * Math.sin(t * 0.4), 2 * u * Math.sin(t * 0.7)); }, build: () => { body(k, 'octo'); k.light([0, 24, 12], C.coral, { intensity: 1.6, radius: 60 }); } });

  // two arms slap the terrace, one after the other: keep right, or wait until they get up. When they are down they lie on the deck, over the edge of the pool
  const beat = (t: number, P: number, f: number) => ((t / P + f) % 1 + 1) % 1, down = (u: number) => (u < 0.5 ? 0 : u < 0.58 ? -0.12 * ease((u - 0.5) / 0.08) : u < 0.66 ? -0.12 + 1.12 * ease((u - 0.58) / 0.08) : u < 0.82 ? 1 : 1 - ease((u - 0.82) / 0.18)), hot = (P: number, f: number) => (t: number) => { const u = beat(t, P, f); return u > 0.59 && u < 0.87; };
  const out = (T: number, at: number) => ease((T - at) / 2.5);
  const thump = (name: string, base: V3, yaw: number, P: number, f: number, at: number) => arm(k, name, { base, yaw, n: 6, len: 20.6, r0: 2.6, r1: 0.9, pose: (t, T) => { const s = down(beat(t, P, f)); return { out: out(T, at), up: 78 - 10 * s, bend: (i) => (i < 3 ? -4 - (i === 1 ? 6 : 46) * s : 8 + 4 * Math.sin(t * 2 + i) * (1 - s) - (i === 3 ? 30 : 2) * s), yaw: 3 * Math.sin(t * 0.7) }; }, hazard: [{ link: 2, radius: 2.4, kind: 'squash', when: hot(P, f) }, { link: 4, radius: 2, kind: 'squash', when: hot(P, f) }] });
  thump('thump', [60.6, RIM - 4.4, 158], 90, 4.4, 0, 11); thump('slap', [44, RIM - 4.4, 118], 180, 4.4, 0.52, 11); // whoever gets past the one gets past the other
}

/** The arm that lies across the tank instead of the catwalk. A road, for those who dare. It ends at the edge of the water (over the terrace it would hang in everybody's view), the tip rolled up like a fern. */
export const BRIDGE: V3[] = [[47.6, 40.2, 181], [39.5, 41.4, 165], [30, 40.6, 149], [21, 41.6, 134.5], [13.6, 41, 119.8]];
export function bridge(k: TrackKit): void {
  hung(k, 'bridge', [30, 0, 150], (t: number, q: Quaternion, p: Vector3, c) => { const u = ease((c.finalT - 8) / 4.5); p.y = u <= 0 ? FAR : -34 * (1 - u) + 0.18 * Math.sin(t * 1.1); turn(q, 0.5 * Math.sin(t * 0.8), 0, 0.6 * Math.sin(t * 0.9)); }, () => {
    const R = (v: number) => 4.1 - 3.2 * v ** 1.15, P: V3[] = [[57, 20, 199], [52.6, 32, 190], ...BRIDGE, [12.6, 41.6, 115.6], [15.6, 44, 112.6], [20.4, 47, 112.8], [22.4, 50.4, 115.4], [20.2, 53, 117.8], [17, 52, 117.2], [17.2, 49.8, 116]], n = P.length - 1, Q = P.map((p, i): V3 => [p[0], p[1] - (i < 2 ? 0 : i > n - 6 ? 1.2 : R(i / n) - 0.12), p[2]]);
    k.tube(Q, R, { mat: 'octo', sides: 14, step: 1.8, solid: false, id: ID }); tip(k, Q, R); pads(k, Q, R); k.road([[50.4, 38.6, 186.4] as V3, ...BRIDGE].map((p, i) => ({ p, w: 2.9 - i * 0.07 })), { mat: '', only: 'collision', thick: 1.2, dome: 0.7 });
    k.items([25.6, 41.2, 142], 212, { count: 2, gap: 2.3 });
    // spots along his back, as if painted there for us
    const c = k.curve(BRIDGE.map((p) => ({ p }))); for (let s = 4; s < c.length; s += 7) { const f = c.at(s); k.cyl(0.95, 0.1, { ...lamp('#ffd36b', [f.pos.x, f.pos.y + 0.02, f.pos.z]), sides: 14 }); }
  });
}

// ------------------------------------------------------------------------------------------------ the rest of the escape

/** What the last lap changes before anybody has even reached the tunnel, and what waits at the end of it. */
export function escape(k: TrackKit): void {
  const skin = { mat: 'octo', solid: false, id: ID };
  // he taps the glass
  hung(k, 'window arm', [-54, 2, 92], (t, q, p, c) => { const T = c.finalT, u = ease((T - 0.15) / 0.4); if (T <= 0 || T > 12) { p.y = FAR; return; } const tap = Math.max(0, Math.sin((T - 1.2) * 5)) * (T > 1.2 && T < 5 ? 1 : 0); turn(q, 0, 0, 78 * (1 - u) - 2.4 * Math.sin(Math.min(1, u) * Math.PI) - 5 * tap + 90 * ease((T - 7.5) / 3) + 0.4 * Math.sin(t * 2)); }, () => {
    const R = (v: number) => 3.7 - 3 * v, P: V3[] = [[-58, 0, 0], [-45, 8.5, 0], [-32, 16.5, 0], [-16, 22, 0], [0, 23, 0], [12, 20.5, 0], [18.6, 15.4, 0], [17, 11.2, 0], [12.4, 11, 0], [11.4, 14, 0], [13.6, 15.4, 0]].map(([x, y], i, a): V3 => [x, y, 89.5 + R(i / (a.length - 1))]);
    k.tube(P, R, { ...skin, sides: 14, step: 1.6 }); tip(k, P, R); const c = k.curve(P.map((p) => ({ p }))); for (let s = 14; s < c.length - 3; s += 4.6 - (s / c.length) * 3.1) { const f = c.at(s), r = R(s / c.length); for (const q of [-1, 1]) k.group({ at: [f.pos.x + -f.tan.y * q * r * 0.45, f.pos.y + f.tan.x * q * r * 0.45, 89.35], rot: [-90, 0, 0] }, () => { k.cyl(r * 0.4, 0.25, { ...flat('#ffd9cf'), sides: 14, solid: false }); k.cyl(r * 0.2, 0.06, { ...flat('#c94f5b', [0, 0.25, 0]), sides: 10, solid: false }); }); }
  });
  // the board every workplace has
  k.group({ at: [23.5, 0, 63], rot: 180 }, () => { for (const x of [-7.6, 7.6]) k.box(0.5, 13.4, 0.5, flat(C.steel, [x, 0, -0.3])); k.box(16.6, 6.2, 0.6, flat(C.cream, [0, 7.4, -0.2])); k.sign({ at: [2.9, 10.5, 0.14], size: [10, 5.4], text: 'DAYS SINCE\nTHE LAST\nOCTOPUS ESCAPE', fg: C.ink }); k.box(5, 4.8, 0.3, flat(C.ink, [-5.4, 8.1, 0.05])); });
  k.mover('days', { solid: false, motion: (_t, p, q, c) => { const T = c.finalT, u = T <= 0.3 ? 0 : 1 - Math.exp(-(T - 0.3) * 3.2) * Math.cos((T - 0.3) * 9); p.set(28.9, 10.5, 62.3); turn(q, 180 * u, 180, 0); }, build: () => { k.box(4.6, 4.4, 0.24, flat('#26345c', [0, -2.2, 0])); k.sign({ at: [0, 0, 0.15], size: [4.4, 3.4], text: '412', fg: C.cream }); k.sign({ at: [0, 0, -0.15], rot: [180, 0, 0], size: [4.4, 3.8], text: '0', fg: '#ff5a4d' }); } });
  // beacons
  for (const [i, x, z] of [[0, 43.6, 40], [1, -43.6, 40], [2, 43.6, -8], [3, -43.6, -8]] as V3[]) k.mover(`beacon${i}`, { solid: false, motion: (t, p, q, c) => { p.set(x, c.finalT > 0 ? 25 : FAR, z); turn(q, 0, t * 330 + i * 90, 0); }, build: () => { k.cyl(1.5, 0.8, { ...flat(C.navy, [0, -1.6, 0]), sides: 12 }); k.ball(1.3, lamp('#ff3b30', [0, -0.8, 0], { part: 0.5, seg: 12 })); k.cyl(1, 46, { mat: 'beam', tint: '#ff3520', rot: [90, 0, 0], r2: 11, sides: 14, open: true, solid: false }); if (i < 2) k.light([0, 0, 9], '#ff3a2c', { intensity: 2.6, radius: 44 }); } });
  // somebody has got hold of the whale by the tail: out of the tank, over the road, through the big window
  hung(k, 'tail arm', [0, 62, 38], (t, q, p, c) => { whaleSway(t, c.finalT, q); p.z += 46 * (1 - ease((c.finalT - 7) / 2.5)); if (c.finalT < 6.9) p.y = FAR; }, () => { const R = (v: number) => 3.3 - 2.6 * v, P: V3[] = [[-16, 20, 129], [-15.4, 35, 120.5], [-10, 46, 109], [1, 50.4, 98], [10.4, 50.6, 87], [13.4, 51.6, 75], [7, 53, 65], [0.6, 50.6, 58], [-3.4, 46.4, 54], [-2, 42.8, 50.6], [2, 43, 51.4], [3, 45.6, 54]]; k.tube(P, R, { ...skin, sides: 14, step: 1.6 }); tip(k, P, R); pads(k, P, R); });
  // and he has read the rules: there has to be a flag
  const wave = (t: number, i: number): number => 11 * Math.sin(t * 3.1 - i * 0.55);
  arm(k, 'flag', { base: [8.4, -9, 77], yaw: 180, n: 6, len: 30, r0: 2.4, r1: 0.8, sink: 34, pose: (t, T) => ({ out: ease((T - 24) / 2.5), up: 82, bend: (i) => 3 + 0.8 * wave(t, i), yaw: 10 * Math.sin(t * 1.55) }), tip: () => { k.tube([[0, 0, -1.4], [0, 0, 10.6]], 0.24, { ...flat(C.wood), sides: 6, straight: true, solid: false }); k.cloth([-0.1, 0, 10.4], [-13.4, 0, 10.4], [-13.4, 0, 1.8], [-0.1, 0, 1.8], { mat: 'flagcloth', wave: 0.9, folds: 2, seg: 12, solid: false }); } });
  // meanwhile, at the seaside
  arm(k, 'cone', { base: [121, -1.6, -65], yaw: 250, n: 6, len: 17, r0: 1.7, r1: 0.6, sink: 20, pose: (t, T) => ({ out: ease((T - 19) / 2), up: 80, bend: (i) => (i < 3 ? 9 : -14) + 4 * Math.sin(t * 2.2 - i * 0.7), yaw: 14 * Math.sin(t * 0.9) }), tip: () => k.group({ at: [0, 1.6, 0.8] }, () => { k.cone(1, 3, { ...flat('#d99a55', [0, 0.6, 0], { rot: [180, 0, 0] }), sides: 10, solid: false }); k.ball(1.15, flat('#ffd9ec', [0, 1, 0], { seg: 10, solid: false })); k.ball(0.95, flat('#bff3df', [0.1, 2.3, 0], { seg: 10, solid: false })); k.ball(0.32, flat(C.red, [0.1, 3.4, 0], { seg: 8, solid: false })); }) });
}
