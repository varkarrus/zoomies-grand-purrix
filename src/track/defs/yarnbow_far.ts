// What floats around Yarnbow Road without ever touching it: the Earth, the face that the lap draws from above, the saucer somebody knocked over, planets and comets.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { at, LAP, M } from './yarnbow_plan.ts';
import { add, cos, ease, from, mix, sin } from './yarnbow_shapes.ts';
import { height, leader } from './yarnbow_show.ts';
import { yarnBall } from './yarnbow_sights.ts';
import { milkyArm } from './yarnbow_sky.ts';

const DEG = 180 / Math.PI, times = (a: V3, n: number): V3 => [a[0] * n, a[1] * n, a[2] * n];

/** The Earth hangs exactly between the start hill and the strands: nobody can glide straight across and skip the first ear. Only the gap between it and the orange planet is open. */
export const EARTH: V3 = [111, 54, 61]; const EARTH_R = 24;
export function earth(k: TrackKit): void {
  k.ball(EARTH_R, { mat: 'earth', at: EARTH, seg: 48, solid: false }); k.ball(EARTH_R - 0.4, { mat: '', only: 'collision', at: EARTH, seg: 18, surf: 'kill' }); // whoever enters the atmosphere is out
}

// ------------------------------------------------------------------------------------------- from above the lap is a cat's head, and this is its face
const UP = new Vector3(0, 1, 0), d = new Vector3(), e = new Vector3(), LENS: V3 = [6, 420, -165];
/** Patch of a sphere around +Z with uv 0..1, for the eye material. */
function iris(r: number, deg: number): G.Shape {
  const s = G.shape(), n = 18; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n) * 2 - 1, y = (j / n) * 2 - 1, l = Math.hypot(x, y), a = l * deg, q = l < 1e-6 ? 0 : sin(a) / l, nx = x * q, ny = y * q, nz = cos(a); G.vert(s, nx * r, ny * r, nz * r, nx, ny, nz, i / n, j / n); if (i < n && j < n) { const b = j * (n + 1) + i; s.i.push(b, b + 1, b + n + 2, b, b + n + 2, b + n + 1); } } return s;
}
/** Two planets with eyes. Before the start they look into the camera that flies in; then they watch the race go round. */
export function face(k: TrackKit, back = false): void {
  const X = 13, R = 21; for (const s of [1, -1]) {
    const p: V3 = [X + s * 64, 22, -18]; k.mover(`${s > 0 ? 'left' : 'right'} eye planet`, { solid: false, motion: (t, pos, quat, ctx: MotionContext) => {
      pos.set(...p); d.set(...LENS).sub(pos).normalize(); if (t > 0) { const q = at(back ? (-LAP * t) / 48 : ctx.finalT < 0 ? (LAP * t) / 46.5 : leader(t, ctx)); d.lerp(e.set(q.x, 105, q.z).sub(pos).normalize(), ease(t / 3)).normalize(); } quat.setFromUnitVectors(UP, d);
    }, build: () => { yarnBall(k, R, '#a78bff', { dark: '#6f55c8', winds: 4, seg: 44 }); k.add(iris(R + 0.95, 54), { mat: 'eye', tint: '#fff0a8', rot: [-90, 180, 0] }); } });
    k.tube([[X, 16, -99], [X + s * 2, 15, -107], [X + s * 11, 15, -113], [X + s * 20, 15, -109], [X + s * 24, 16, -101]], 1.2, { mat: 'thread', tint: '#ffc2e0', sides: 7, solid: false });
    for (let i = 0; i < 3; i++) k.tube([[X + s * 42, 16, -84 - i * 10], [X + s * 86, 20, -82 - i * 17], [X + s * 134, 13, -72 - i * 27]], (t) => mix(1.1, 0.25, t), { mat: 'thread', tint: '#fff3d6', sides: 6, step: 4, solid: false });
  }
  k.ball(9, { mat: 'bean', at: [X, 17, -93], scale: [1.35, 0.7, 0.9], solid: false });
}

// ---------------------------------------------------------------------------------------------------------- the saucer
/** Euler angles that turn +Y into `up` and +X as nearly as possible into `x`. */
function facing(up: Vector3, x: Vector3): V3 { const y = up.clone().normalize(), a = x.clone().addScaledVector(y, -x.dot(y)).normalize(), z = new Vector3().crossVectors(a, y), r = new Euler().setFromQuaternion(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(a, y, z)), 'YXZ'); return [r.x * DEG, r.y * DEG, r.z * DEG]; }
/** Porcelain, blue rim, 240 wide, tipped over. Out of it runs what the sky paints on from there: a galaxy. Seen from the great glide. */
function saucer(k: TrackKit): void {
  const EYE = from(at(M.lip + 34), 86, 0, 0, 0), sky = (r: number, far: number, lift = 0): V3 => add(add(EYE, times(milkyArm(r), far)), [0, lift, 0]), lip = sky(1.45, 900, 26), next = sky(1.34, 940), view = new Vector3(EYE[0] - lip[0], EYE[1] - lip[1], EYE[2] - lip[2]).normalize(), flow = new Vector3(next[0] - lip[0], next[1] - lip[1], next[2] - lip[2]); flow.addScaledVector(view, -flow.dot(view)).normalize();
  const n = view.clone().multiplyScalar(cos(50)).addScaledVector(flow, sin(50)), m = flow.clone().addScaledVector(n, -flow.dot(n)).normalize(), R = 118;
  k.group({ at: [lip[0] - m.x * R - n.x * 26, lip[1] - m.y * R - n.y * 26, lip[2] - m.z * R - n.z * 26], rot: facing(n, m) }, () => {
    k.lathe([[0, -7], [54, -7], [58, 0], [116, 22], [121, 27], [117, 30], [62, 7], [54, 2], [0, 2]], { mat: 'china', tint: '#f3f0ff', sides: 64, solid: false }); k.torus(106, 2.4, { mat: 'china', tint: '#5a7cf0', at: [0, 26.4, 0], seg: 72, sides: 8, solid: false }); k.torus(97, 1, { mat: 'china', tint: '#5a7cf0', at: [0, 22.8, 0], seg: 72, sides: 6, solid: false });
    const slope = (a: number, r: number): V3 => [r * sin(a), 7 + ((r - 62) / 55) * 23 + 0.4, r * cos(a)]; for (let i = 0; i < 14; i++) { const a = i * 25.7; k.ball(4.6, { mat: 'china', tint: '#5a7cf0', at: slope(a, 78), scale: [1, 0.22, 1], seg: 10, solid: false }); for (const [q, r] of [[-4.6, 84], [-1.6, 87], [1.6, 87], [4.6, 84]]) k.ball(1.9, { mat: 'china', tint: '#5a7cf0', at: slope(a + q, r), scale: [1, 0.3, 1], seg: 8, solid: false }); }
    k.ball(44, { mat: 'milk', at: [44, 12, 0], scale: [1.42, 0.2, 0.92], rot: [0, 0, 9], seg: 36, solid: false }); k.ball(15, { mat: 'milk', at: [112, 30, 0], scale: [1.3, 0.8, 1.1], seg: 24, solid: false });
  });
  // the stream: thin at the rim, then as thick as the painted arm, into which it fades
  const line = [lip, sky(1.42, 925, 8), sky(1.36, 985), sky(1.28, 1065), sky(1.18, 1150), sky(1.06, 1230)], F = G.curve(line.map((p) => ({ p })), { step: 9 }), L = F[F.length - 1].s, s = G.sweep(F, (f) => { const t = f.s / L, r = mix(13, 50, ease(t * 1.5)); return Array.from({ length: 19 }, (_, i): [number, number] => [r * sin(-i * 20), r * cos(-i * 20)]); }, { smooth: true });
  for (let i = 0; i < s.p.length / 3; i++) { let b = 1e12, at0 = 0; for (const f of F) { const q = (f.pos.x - s.p[i * 3]) ** 2 + (f.pos.y - s.p[i * 3 + 1]) ** 2 + (f.pos.z - s.p[i * 3 + 2]) ** 2; if (q < b) { b = q; at0 = f.s; } } s.uv[i * 2] = at0 / L < 0.5 ? 0 : -mix(0.6, 1, at0 / L / 0.5 - 1); s.uv[i * 2 + 1] = at0; }
  k.add(s, { mat: 'milk', solid: false });
  // drops that the race flies between
  for (let i = 0; i < 26; i++) { const g = i < 12, u = g ? M.lip + 14 + i * 7 : M.land + (i - 12) * 9, x = g ? (i % 2 ? k.rng.range(17, 44) : -k.rng.range(30, 52)) : k.rng.range(17, 46); k.ball(k.rng.range(0.7, 3), { mat: 'milk', at: from(at(u), height(u) + k.rng.range(-15, 9), 0, x, 0), seg: 14, squash: k.rng.range(0.82, 1), solid: false }); }
}

// ------------------------------------------------------------------------------------------------------- planets and comets
export function planets(k: TrackKit): void {
  yarnBall(k, 85, '#ff8fc8', { at: [-330, 240, 640], dark: '#ffd0a0', winds: 6, seg: 40 }); k.torus(132, 7, { mat: 'thread', tint: '#e0b060', at: [-330, 240, 640], rot: [24, 0, 16], scale: [1, 0.22, 1], seg: 64, sides: 6, solid: false }); k.torus(150, 3, { mat: 'thread', tint: '#ff8f6a', at: [-330, 240, 640], rot: [24, 0, 16], scale: [1, 0.3, 1], seg: 64, sides: 6, solid: false });
  yarnBall(k, 44, '#57d6c0', { at: [430, 40, 540], dark: '#d8fff2', winds: 5, seg: 34, tail: [[0, 43, 8], [10, 56, 14], [28, 52, 6], [38, 66, -6], [60, 60, -10]] }); yarnBall(k, 26, '#ffe08a', { at: [60, 330, 860], winds: 4, seg: 26 });
  yarnBall(k, 38, '#8f7bff', { at: [-370, 6, 250], dark: '#ff9ad2', winds: 6, seg: 32, tail: [[0, -37, 6], [8, -52, 12], [-6, -66, 6], [4, -84, 0]] }); yarnBall(k, 50, '#ff8a5c', { at: [440, -20, -230], dark: '#ffd84a', winds: 6, seg: 36 });
}
/** A comet is a kitten made of yarn that somebody threw, with a scarf for a tail. It flies along its own +Z. */
export function comet(k: TrackKit, name: string, c: V3, rx: number, rz: number, lean: number, period: number, phase: number, size: number, a: Hex, b: Hex): void {
  const P = (t: number): V3 => { const w = (t / period + phase) * 360, x = rx * sin(w), z = rz * cos(w); return [c[0] + x, c[1] + (x / rx) * lean, c[2] + z]; };
  k.mover(name, { solid: false, motion: (t, pos, quat) => { const p = P(t), q = P(t + 0.05); pos.set(...p); rotQuat([-Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])) * DEG, Math.atan2(q[0] - p[0], q[2] - p[2]) * DEG, 16 * Math.sin(t * 1.7)], quat); }, build: () => k.group({ scale: size }, () => {
    k.ball(4, { mat: 'yarn', tint: a, seg: 20 }); for (const s of [-1, 1]) { k.cone(1.5, 3, { mat: 'strand', tint: a, at: [s * 2.1, 2.7, 0], rot: [0, 0, -s * 20], sides: 10 }); k.ball(0.62, { mat: 'paint', tint: '#1b0b3c', at: [s * 1.5, 0.9, 3.55], seg: 8 }); k.ball(0.22, { mat: 'thread', tint: '#ffffff', at: [s * 1.5 + 0.2, 1.2, 4.05], seg: 6 }); } k.ball(0.42, { mat: 'bean', at: [0, 0.1, 3.95], seg: 8 });
    const q = (t: number): V3 => [2.2 * Math.sin(t * 8) * Math.sqrt(t), 1.2 * Math.sin(t * 6 + 1) * t, -2.4 - 40 * t], n = 9; for (let i = 0; i < n; i++) k.tube([q(i / n), q((i + 0.5) / n), q((i + 1.04) / n)], (t) => mix(3.1, 1.1, (i + t) / n) * (i % 2 ? 0.97 : 1) /* where two pieces overlap, one is inside the other */, { mat: 'strand', tint: i % 2 ? a : b, sides: 9, step: 1.6 });
    for (let i = 0; i < 5; i++) { const o = q(1); k.tube([o, [o[0] + (i - 2) * 0.5, o[1] + k.rng.range(-0.6, 0.6), o[2] - 2.5], [o[0] + (i - 2) * 0.9, o[1] + k.rng.range(-1, 1), o[2] - 5]], 0.22, { mat: 'strand', tint: i % 2 ? a : b, sides: 4 }); } for (let i = 0; i < 12; i++) { const o = q(k.rng.range(0.1, 1.2)); k.ball(k.rng.range(0.25, 0.6), { mat: 'thread', tint: '#fff6d8', at: add(o, [k.rng.range(-4, 4), k.rng.range(-3, 3), 0]), seg: 6 }); }
  }) });
}

export function far(k: TrackKit): void {
  earth(k); face(k); saucer(k); planets(k);
  comet(k, 'comet red', [-75, 118, 20], 72, 88, 16, 29, 0.1, 1.5, '#ff5d6c', '#fff3d6'); comet(k, 'comet blue', [-70, 142, -5], -58, 100, -14, 37, 0.62, 1.2, '#45bdf0', '#d8f4ff'); comet(k, 'comet gold', [0, 96, -20], 330, 330, 40, 61, 0.42, 2.4, '#ffb52e', '#ff7fb0');
}
