// Cardboard Kingdom, two giants. One is a robot made of boxes that cannot get up, because the batteries are not included. The other is Tiddles, who is asleep on the shelf,
// and real: nothing about her is craft, and she moves smoothly while the whole set moves in twelfths of a second. On the last lap she comes to play, and the robot finds that it can run after all.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { BLUE, CREAM, ease, INK, mix, paint, RAD, RED, sat, sticker, WHITE, X, Y, YELLOW, Z } from './cardboard_set.ts';

const q1 = new Quaternion(), q2 = new Quaternion(), v1 = new Vector3();
const AWAY = -900;

// ------------------------------------------------------------------------------------------------------ Tiddles

export const FUR = '#f4a552', STRIPE = '#cf7030', MILK = '#fff3e2', NOSE = '#f0909e', R = 24, SQ = 0.88;
export const fur = (tint: string, at: V3 = [0, 0, 0], o: object = {}) => ({ mat: 'fur', tint, at, solid: false, ...o });
/** A point on her head: degrees round (0 = nose) and up. */
const skull = (az: number, el: number, r = R + 0.2): V3 => [Math.sin(az * RAD) * Math.cos(el * RAD) * r, Math.sin(el * RAD) * r * SQ, Math.cos(az * RAD) * Math.cos(el * RAD) * r];
const slim = (r: number) => (t: number): number => r * (0.25 + 0.75 * Math.sin(Math.PI * mix(0.08, 0.92, t)));

/** Her head, centred, looking along +z, 48 wide. */
export function head(k: TrackKit, awake: boolean): void {
  k.add(G.sphere(R, { seg: 30, squash: SQ }), fur(FUR));
  for (const s of [-1, 1]) {
    k.ball(10.5, fur(FUR, [s * 9.5, -8, 13.4], { seg: 16, squash: 0.8 })); k.ball(6.8, fur(MILK, [s * 5, -9, 20.6], { seg: 16, squash: 0.78 }));
    k.group({ at: [s * 13.6, 14, -1], rot: [-6, s * 14, -s * 19] }, () => { k.extrude([[-9.4, -4], [9.4, -4], [6.6, 6], [3, 13.4], [0.8, 16.6], [-0.8, 16.6], [-3, 13.4], [-6.6, 6]], 4, fur(FUR)); k.extrude([[-6.2, -2], [6.2, -2], [4.2, 5.4], [1.6, 11.2], [0, 13.2], [-1.6, 11.2], [-4.2, 5.4]], 0.6, fur(NOSE, [0, 0.4, 2.1])); });
    for (const [a, b, l] of [[-4, -6, 25], [-9, -7.4, 27], [-14, -8.6, 23]]) k.add(G.tube([[s * 9, b, 21.4], [s * (9 + l * 0.5), b + 1.6, 22], [s * (9 + l), a, 17]], (t) => 0.24 - 0.16 * t, { sides: 5, step: 6 }), { mat: 'paint', tint: WHITE, solid: false });
    for (const el of [-2, 12]) k.add(G.tube([skull(s * 62, el), skull(s * 78, el - 2), skull(s * 96, el - 1)], slim(1.5), { sides: 6, step: 3 }), fur(STRIPE));
    k.add(G.tube([skull(s * 12, 34), skull(s * 14, 54), skull(s * 20, 74)], slim(1.7), { sides: 6, step: 3 }), fur(STRIPE));
    if (awake) { k.ball(7.4, { mat: 'plastic', tint: '#ffd23e', at: [s * 9.2, 2.6, 16.4], seg: 26, solid: false }); k.ball(6.1, { mat: 'plastic', tint: '#1c1420', at: [s * 9, 2.4, 18.4], seg: 26, solid: false }); k.ball(1.5, { mat: 'lamp', tint: WHITE, at: [s * 9 + 2.4, 5.4, 23.2], seg: 8, solid: false }); }
    else k.add(G.tube([skull(s * 12, 4, R + 0.5), skull(s * 17, -1, R + 0.5), skull(s * 24, -2.5, R + 0.5), skull(s * 31, 1, R + 0.4), skull(s * 35, 6, R + 0.4)], 0.6, { sides: 5, step: 1.5 }), paint(INK, [0, 0, 0], { solid: false }));
    k.add(G.tube([[0, -8.4, 27.2], [s * 1.6, -10.4, 27], [s * 4.4, -10.8, 26.2], [s * 6.6, -9, 25.4]], 0.45, { sides: 5, step: 1.2 }), paint(INK, [0, 0, 0], { solid: false }));
  }
  k.add(G.tube([skull(0, 27), skull(0, 50), skull(0, 76)], slim(1.9), { sides: 6, step: 3 }), fur(STRIPE)); k.ball(5.4, fur(MILK, [0, -14.4, 17.4], { seg: 12 })); k.ball(2.7, { mat: 'plastic', tint: NOSE, at: [0, -5.2, 26.6], seg: 12, squash: 0.72, solid: false });
}
/** Something alive: a crumb of collision in it is what tells the view to move it smoothly instead of twelve times a second. */
export const alive = (k: TrackKit): void => { k.box(0.4, 0.4, 0.4, { mat: 'paint', only: 'collision', at: [0, 0, 0] }); };

/** Where she sleeps: at the end of the shelf, exactly where everybody is looking. */
export const BED: V3 = [35, 43.4, -151];
export function tiddles(k: TrackKit): void {
  const S = 0.47, turn = new Quaternion().setFromAxisAngle(Y, -Math.PI / 2);
  /** Asleep on lap one, all eyes on lap two, and on the last lap she jumps down. */
  const pose = (c: MotionContext, p: Vector3, q: Quaternion): boolean => { q.copy(turn); p.set(...BED); if (c.finalT < 0) return true; const u = c.finalT / 0.9; if (u > 1) { p.set(0, AWAY, 0); return false; } p.x += 60 * u; p.z += 70 * u; p.y += 60 * u - 220 * u * u; q.premultiply(q2.setFromAxisAngle(Y, 0.8 * u)); return true; };
  k.mover('tiddles', { motion: (t, p, q, c) => { if (pose(c, p, q)) p.y += 0.28 * Math.sin(t * 1.5); }, build: () => k.group({ scale: S }, () => {
    k.group({ at: [0, 20, -36], scale: [0.98, 0.84, 1.5] }, () => k.add(G.sphere(25, { seg: 26 }), { mat: 'fur', tint: FUR, surf: 'bounce' })); for (const s of [-1, 1]) { k.ball(17, fur(FUR, [s * 13, 13, -56], { seg: 16, squash: 0.84 })); k.ball(7.4, fur(MILK, [s * 9, 5, 21], { seg: 14, squash: 0.72 })); }
    for (let i = 0; i < 5; i++) { const z = -8 - i * 12.5, w = Math.sqrt(1 - ((z + 36) / 38) ** 2); k.add(G.tube([-62, -38, -14, 14, 38, 62].map((a): V3 => [Math.sin(a * RAD) * 24.9 * w, 20 + Math.cos(a * RAD) * 21.4 * w, z + Math.abs(a) * 0.05]), slim(1.8), { sides: 6, step: 5 }), fur(STRIPE)); }
  }) });
  k.mover('tiddlesAsleep', { motion: (t, p, q, c) => { if (c.leaderLap > 1 || !pose(c, p, q)) { p.set(0, AWAY, 0); return; } p.add(v1.set(-6.2, 9.4 + 0.18 * Math.sin(t * 1.5 - 0.6), 0)); }, build: () => { alive(k); k.group({ scale: S }, () => head(k, false)); } });
  k.mover('tiddlesAwake', { motion: (t, p, q, c) => { if (c.leaderLap < 2 || !pose(c, p, q)) { p.set(0, AWAY, 0); return; } p.add(v1.set(-5, 14.6 + 0.3 * Math.sin(t * 1.5), 0)); q.multiply(q1.setFromAxisAngle(Y, 0.55 * Math.sin(t * 0.8))).multiply(q1.setFromAxisAngle(Z, 0.16 * Math.sin(t * 1.3))); }, build: () => { alive(k); k.group({ scale: S }, () => head(k, true)); } });
  // the tail hangs over the edge and has a mind of its own
  k.mover('tiddlesTail', { motion: (t, p, q, c) => { if (!pose(c, p, q)) return; p.add(v1.set(24, 3, 13)); q.multiply(q1.setFromAxisAngle(X, 0.22 * Math.sin(t * (c.leaderLap > 1 ? 3.1 : 1.2)))); }, build: () => { alive(k); const P: V3[] = [[-9, 2, 6], [-4, 1.6, 3], [1.5, 0.6, 0], [3.4, -4, 0.4], [3.2, -11, 1.6], [2.6, -17, 0.6], [4.4, -21, -2]]; k.add(G.tube(P, (u) => 2.7 - 0.9 * u, { sides: 10, step: 1.6 }), fur(FUR)); for (const u of [1, 2, 3, 4, 5]) { const a = P[u], b = P[u + 1]; k.add(G.tube([a, [mix(a[0], b[0], 0.35), mix(a[1], b[1], 0.35), mix(a[2], b[2], 0.35)]], 2.75 - u * 0.12, { sides: 10, step: 1 }), fur(STRIPE)); } } });
  // her bed stays, warm and empty
  k.group({ at: BED, rot: -90 }, () => { k.group({ at: [0, 0, -13], scale: [1, 0.8, 1.36] }, () => { k.torus(15.4, 2.6, { mat: 'quilt', at: [0, 1.6, 0], seg: 26, sides: 8 }); k.cyl(15.4, 1.6, { mat: 'fur', tint: CREAM, sides: 22 }); }); });
}

/** The last lap. Seconds after the leader starts it: she puts her head through the sky, and a paw to the ground. */
const ENTER = 1.1;
export function playtime(k: TrackKit): void {
  const HEAD: V3 = [-7, 29, 171], out = (T: number): number => { const u = sat((T - ENTER) / 0.45), v = u - 1; return 1 + 2.4 * v * v * v + 1.4 * v * v; };
  k.mover('giant', { motion: (t, p, q, c) => { const T = c.finalT; if (T < ENTER) { p.set(HEAD[0], AWAY, 300); return; } p.set(HEAD[0] + 3 * Math.sin(T * 0.7), HEAD[1] + 1.6 * Math.sin(T * 1.1), mix(262, HEAD[2], out(T))); q.setFromAxisAngle(Y, Math.PI + 0.3 * Math.sin(T * 0.9 + 0.6)).multiply(q1.setFromAxisAngle(X, 0.12)).multiply(q1.setFromAxisAngle(Z, 0.18 * Math.sin(T * 0.65))); },
    build: () => { alive(k); head(k, true); k.ball(21, fur(FUR, [0, -8, -20], { seg: 18 })); } });
  // the sky gives way in petals of torn paper
  k.mover('tear', { solid: false, motion: (t, p, q, c) => { p.set(HEAD[0], c.finalT < ENTER ? AWAY : HEAD[1], 183.6); }, build: () => { k.cyl(25, 0.2, paint('#5a4234', [0, 0, 0.3], { rot: [90, 0, 0], sides: 18 })); for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2, b = a + 0.44, m = a + 0.2, r = 36 + ((i * 5) % 4) * 2.2; k.quad([Math.cos(a) * 24, Math.sin(a) * 24, 0], [Math.cos(m) * r, Math.sin(m) * r, -9 - (i % 3) * 2.4], [Math.cos(b) * 24, Math.sin(b) * 24, 0], [Math.cos(m) * 23, Math.sin(m) * 23, 0], { mat: 'sheet', tint: i % 2 ? '#8fc4ea' : '#fff8ea' }); } } });
  // one paw rests on the first tunnel, the other pats the outside of the bend: up (count her toes), down, up
  const reach = 68, slam = (t: number): number => { const u = ((t / 2.7) % 1 + 1) % 1; return u < 0.5 ? 1 + 0.05 * Math.sin(u * 60) : u < 0.58 ? 1 - ((u - 0.5) / 0.08) ** 2 : u < 0.74 ? 0 : ease((u - 0.74) / 0.2); };
  const arm = (k: TrackKit, L: number): void => { alive(k); k.add(G.tube([[0, 0, 0], [0, 2, L * 0.45], [0, 0, L - 6]], (u) => 9.4 - 2.6 * u, { sides: 14, step: 6 }), fur(FUR)); for (const u of [0.35, 0.5, 0.65, 0.8]) k.torus(8.2 - u * 1.4, 1.1, fur(STRIPE, [0, 2 - u * 1.6, L * u], { rot: [90, 0, 0], seg: 16, sides: 5 })); k.ball(8.2, fur(MILK, [0, -0.4, L], { seg: 16, squash: 0.8 })); for (const x of [-5.4, 0, 5.4]) k.ball(3.5, fur(MILK, [x, -1.2, L + 6.4 - Math.abs(x) * 0.25], { seg: 10 })); k.ball(4, fur(NOSE, [0, -4.4, L + 0.4], { seg: 10, squash: 0.7 })); for (const x of [-5, 0, 5]) k.ball(1.7, fur(NOSE, [x, -4, L + 6 - Math.abs(x) * 0.2], { seg: 8, squash: 0.8 })); };
  k.mover('paw', { motion: (t, p, q, c) => { if (c.finalT < ENTER + 0.5) { p.set(0, AWAY, 0); return; } const u = slam(t); p.set(15, 12 + 3 * u, 189); q.setFromAxisAngle(Y, Math.PI + 0.22).multiply(q1.setFromAxisAngle(X, mix(0.09, -0.3, u))); }, hazard: { kind: 'squash', radius: 6.4, offset: [0, -1, reach], when: (t, c) => { const u = ((t / 2.7) % 1 + 1) % 1; return !!c && c.finalT > ENTER + 0.5 && u > 0.52 && u < 0.76; } }, avoid: 7, build: () => arm(k, reach) });
  k.mover('restingPaw', { motion: (t, p, q, c) => { if (c.finalT < ENTER + 0.3) { p.set(0, AWAY, 0); return; } p.set(-27, 23, 190); q.setFromAxisAngle(Y, Math.PI + 0.3).multiply(q1.setFromAxisAngle(X, -0.04 + 0.03 * Math.sin(t * 1.3))); }, build: () => arm(k, 56) });
}

// ------------------------------------------------------------------------------------------------------ the robot

const HIP = 14.6, SEAT: V3 = [5, 0, 151];
/** Its way out: past the bend, down Main Street, over the banner, and under the shelf. */
const FLEE: [number, number][] = [[SEAT[0], SEAT[2]], [5, 134], [2, 112], [0, 92], [0, -116]], PACE = 17, START = 2;
const LEGS = FLEE.map(([x, z], i) => (i ? Math.hypot(x - FLEE[i - 1][0], z - FLEE[i - 1][1]) : 0)), FAR = LEGS.reduce((a, b) => a + b, 0);
interface Pose { up: number; go: number; x: number; z: number; yaw: number; hip: number; phase: number }
function flight(finalT: number): Pose {
  const T = finalT < 0 ? -1 : Math.floor(finalT * 12) / 12, up = ease((T - 1.35) / 0.45), go = T < START ? 0 : Math.min(FAR, (T - START) * PACE); let d = go, i = 1; while (i < LEGS.length - 1 && d > LEGS[i]) d -= LEGS[i++];
  const u = sat(d / LEGS[i]), [x0, z0] = FLEE[i - 1], [x1, z1] = FLEE[i], z = mix(z0, z1, u), running = go > 0 && go < FAR ? 1 : 0, phase = go * 0.42;
  return { up, go: running, x: mix(x0, x1, u), z, yaw: go >= FAR ? 0 : up > 0.5 || go > 0 ? Math.atan2(x1 - x0, z1 - z0) : Math.PI, hip: mix(3.4, HIP, up) + running * (0.9 * Math.abs(Math.sin(phase)) + 21 * Math.max(0, 1 - ((z - 1) / 15) ** 2)) + (up > 0 && up < 1 ? 5 * Math.sin(Math.PI * up) : 0), phase };
}
/** Taped to its arm, which somebody has propped up with a lolly stick: the first bend turns right, and this can be seen from the start. */
function arrow(k: TrackKit): void {
  const o = (e: number): [number, number][] => [[-2.3 - e, -7 + e], [-2.3 - e, -16.4 + e], [-4.9 - e * 1.6, -16.4 + e], [0, -23.4 - e * 1.6], [4.9 + e * 1.6, -16.4 + e], [2.3 + e, -16.4 + e], [2.3 + e, -7 + e]];
  k.extrude(o(0.55), 0.3, paint(INK, [0, 0, 2.2])); k.extrude(o(0), 0.4, paint('#ffd23e', [0, 0, 2.36])); k.sign({ at: [0, -13.2, 2.62], rot: [0, 0, -90], size: [11.4, 4], text: 'TOOBS', font: 'hand', fg: INK });
}
export function robot(k: TrackKit): void {
  k.mover('robotProp', { solid: false, motion: (t, p, q, c) => { const u = flight(c.finalT).up; p.set(SEAT[0] - 17.5, -0.4, SEAT[2] - 0.6); q.setFromAxisAngle(X, -1.5 * u); }, build: () => { k.box(1.5, 15.4, 0.5, { mat: 'stick' }); k.box(3.4, 0.9, 0.7, { mat: 'tape', at: [0, 14.6, 0] }); } });
  const place = (s: Pose, p: Vector3, q: Quaternion, x: number, y: number, z: number): void => { q.setFromAxisAngle(Y, s.yaw); p.set(x, y, z).applyQuaternion(q); p.x += s.x; p.y += s.hip - 0.4; p.z += s.z; }, tint = '#d9b27c', cap = (at: V3, r: number, c: string): void => { k.cyl(r, 0.5, paint(c, at, { rot: [90, 0, 0], sides: 12, flat: true })); };
  k.mover('robotBody', { solid: false, motion: (t, p, q, c) => { const s = flight(c.finalT); place(s, p, q, 0, 0, 0); q.multiply(q1.setFromAxisAngle(X, s.go * 0.16)).multiply(q1.setFromAxisAngle(Z, s.go * 0.08 * Math.sin(s.phase))); }, build: () => {
    k.box(18, 15, 11, { mat: 'card', at: [0, 0, 0] }); k.box(18.3, 1.8, 11.3, { mat: 'tape', tint: '#dcb987', at: [0, 11, 0] }); k.box(11, 6.4, 0.4, { mat: 'foil', at: [0, 3, 5.6] }); for (const [x, c] of [[-3.4, RED], [0, YELLOW], [3.4, BLUE]] as [number, string][]) cap([x, 7.4, 5.8], 1.25, c); k.sign({ at: [0, 4.6, 5.95], size: [9.6, 2], text: 'ROBOT', font: 'hand', fg: INK }); sticker(k, [6.4, 2, 5.75], [0, 0, 14], 2.3, 'HALF\nPRICE');
    k.cyl(2, 1.6, { mat: 'cardPlain', at: [0, 15, 0], sides: 12 }); for (const s of [-1, 1]) k.cyl(2.2, 2, { mat: 'cardPlain', at: [s * 9, 12.4, 0], rot: [0, 0, -s * 90], sides: 12 });
  } });
  k.mover('robotHead', { solid: false, motion: (t, p, q, c) => { const s = flight(c.finalT), scared = s.up > 0 ? 1 : 0; place(s, p, q, 0, 16.4, 0.6); q.multiply(q1.setFromAxisAngle(X, mix(0.55, s.go * 0.12, scared))).multiply(q1.setFromAxisAngle(Y, scared * (s.go ? 0.9 * Math.sin(t * 2.4) : 0.35 * Math.sin(t * 19)))); }, build: () => {
    k.box(12, 9.4, 9.6, { mat: 'cardPlain', tint: '#e6c493' }); for (const x of [-3, 3]) { cap([x, 5.6, 4.9], 1.9, '#7d8794'); } k.box(6.4, 1.5, 0.3, paint(INK, [0, 1.6, 4.9])); for (let i = 0; i < 5; i++) k.box(0.9, 1.1, 0.35, paint(WHITE, [-2.6 + i * 1.3, 1.8, 4.95]));
    for (const s of [-1, 1]) k.cone(1.6, 3, paint(RED, [s * 6, 5, 0], { rot: [0, 0, -s * 90], sides: 10 })); k.cyl(0.16, 1.4, { mat: 'stick', at: [0, 9.4, 0], sides: 5 }); k.ball(1, paint(RED, [0, 10.9, 0], { seg: 8 })); // no longer: it has to fit under the shelf
  } });
  k.mover('robotEyes', { solid: false, motion: (t, p, q, c) => { const s = flight(c.finalT); if (c.finalT < ENTER + 0.1) { p.set(0, AWAY, 0); return; } place(s, p, q, 0, 16.4, 0.6); q.multiply(q1.setFromAxisAngle(X, s.go * 0.12)).multiply(q1.setFromAxisAngle(Y, s.go ? 0.9 * Math.sin(t * 2.4) : 0.35 * Math.sin(t * 19))); }, build: () => { for (const x of [-3, 3]) { k.cyl(2.3, 0.4, { mat: 'lamp', at: [x, 5.6, 5.4], rot: [90, 0, 0], sides: 14 }); cap([x, 5.6, 5.8], 0.7, INK); } } });
  for (const s of [-1, 1]) {
    k.mover(`robotArm${s}`, { solid: false, motion: (t, p, q, c) => { const f = flight(c.finalT); place(f, p, q, s * 10.4, 12.4, 0); q.multiply(q1.setFromAxisAngle(X, mix(-0.3, -2.7 + 0.4 * f.go * Math.sin(f.phase * 1.5 + s), f.up))).multiply(q1.setFromAxisAngle(Z, s * mix(s > 0 ? 1.52 : 0.12, 0.35 + 0.35 * f.go * Math.sin(f.phase * 2 + s * 2), f.up))); }, build: () => { if (s > 0) arrow(k); for (let i = 0; i < 6; i++) k.cyl(1.5 + (i & 1) * 0.3, 1.9, paint(i & 1 ? '#c3cad2' : '#e8ecf0', [0, -2 - i * 1.9, 0], { sides: 10 })); k.box(3.4, 3.6, 3, { mat: 'card', at: [0, -15.4, 0] }); k.box(1.2, 2.6, 2.6, { mat: 'cardPlain', at: [-s * 1.8, -17.6, 0], rot: [0, 0, s * 16] }); k.box(1.2, 2.6, 2.6, { mat: 'cardPlain', at: [s * 1.8, -17.6, 0], rot: [0, 0, -s * 16] }); } });
    const stride = (f: Pose): number => f.go * 0.7 * Math.sin(f.phase + (s > 0 ? 0 : Math.PI));
    k.mover(`robotLeg${s}`, { solid: false, motion: (t, p, q, c) => { const f = flight(c.finalT); place(f, p, q, s * 6.6, 0.6, 0); q.multiply(q1.setFromAxisAngle(X, mix(-1.5, 0, f.up) + stride(f))); }, hazard: { kind: 'squash', radius: 2.6, offset: [0, -13.4, 1.4], when: (t, c) => !!c && flight(c.finalT).go > 0 }, avoid: 3.4, build: () => { k.cyl(2.7, 12, { mat: 'card', tint, at: [0, -11.6, 0], sides: 14 }); k.box(6.4, 3.4, 9.4, { mat: 'match', tint: s > 0 ? '#ffffff' : '#9fc4ff', at: [0, -15.2, 1.6] }); k.sign({ at: [0, -15.24, 1.6], rot: [90, 0, 0], size: [5.8, 3], icon: 'arrowR', fg: CREAM }); k.sign({ at: [s * 3.24, -13.4, 1.4], rot: [0, s * 90, 0], size: [7, 2.6], text: 'LEFT', font: 'hand', fg: CREAM }); } });
  }
  k.sign({ at: [18.5, 5.6, 140], rot: 190, size: [13, 7], text: 'ROBOT\nbatterys not\ninklooded', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); k.box(0.9, 9, 0.4, { mat: 'stick', at: [18.5, -0.4, 140.4], solid: false });
}
