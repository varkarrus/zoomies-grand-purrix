// TOMB OF BASTET, the last lap: WHO WAKES THE CAT SHALL FEED THE CAT. The great sphinx opens her eyes and coughs up balls of yarn, twice as high as a door and made of stone.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, paint } from './tomb_look.ts';
import * as P from './tomb_plan.ts';

const { F, DOOR, ROOM } = P;
/** Seconds into the last lap at which the first ball falls out of her mouth, seconds between two balls, how many there are, their size and speed. */
export const BALL = { first: 3.2, every: 7.5, count: 3, r: 5.4, speed: 30 };
const AIR = 0.85, SPIN = 0.7, LAND = 60; // falls for AIR seconds, lands at z = LAND, needs SPIN seconds to get going
const rolled = (u: number): number => { const t = u - AIR; return t <= 0 ? 0 : t < SPIN ? (BALL.speed * t * t) / (2 * SPIN) : BALL.speed * (t - SPIN / 2); };
/** Time (last lap) at which the first ball has rolled `d` units beyond the door. */
export const ballAt = (d: number): number => BALL.first + AIR + SPIN / 2 + (DOOR - LAND + d) / BALL.speed;

/** Her mouth in the world, and how far it is open at time u after a cough (0..1). */
export const MOUTH: V3 = [0, 21.5, 71];
/** 0 = asleep, 1 = wide awake. */
export const awake = (c: MotionContext): number => (c.finalT < 0 ? 0 : P.smooth((c.finalT - 0.3) / 0.5));
export const gape = (c: MotionContext): number => { if (c.finalT < 0) return 0; const period = BALL.every, u = c.finalT - BALL.first, v = u < -2 ? -2 : ((((u + 1.4) % period) + period) % period) - 1.4; return P.smooth((v + 0.9) / 0.5) * (1 - P.smooth((v - 0.7) / 0.6)); };

/** A ball of yarn as the pharaohs knew it: stone, with the thread laid round it. */
export function ballOfYarn(k: TrackKit, r: number): void { k.ball(r, { mat: 'yarnStone', seg: 26 }); k.deco(() => { for (const [x, y, z, s] of [[1, 0.2, 0, 1.012], [0, 0.4, 1, 1.02], [0.5, -0.8, 0.4, 1.016]] as const) { const n = new Vector3(x, y, z).normalize(), e = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), n), u = new Vector3(), pts: V3[] = []; for (let j = 0; j < 14; j++) { const w = (j / 14) * Math.PI * 2; u.set(Math.cos(w) * r * s, Math.sin(w) * r * s, 0).applyQuaternion(e); pts.push([u.x, u.y, u.z]); } k.tube(pts, 0.34, { mat: 'yarnDark', closed: true, sides: 6, step: 2 }); } }); }

/** The way the balls take: through the door, down the slide, through the blades and the columns, and straight on where everybody else turns right. */
export function yarnBalls(k: TrackKit): void {
  const slide = P.slidePts().map((q) => q.p), hall = P.hallPts().map((q) => q.p).filter((p) => p[2] < 432);
  const path = k.curve([[0, 0, LAND], [0, 0, 72], ...slide, [-1, F, 246], [-2, F, 268], [-2, F, 292], ...hall, [0, F, 446], [0, F, 480], [0, F, 530], [0, F, 552]].map((p) => ({ p: p as V3 })), { step: 1 });
  const pos = path.frames.map((f) => f.pos), L = path.length, r = BALL.r, lap = BALL.every * BALL.count, side = new Vector3(), a = new Vector3(), qa = new Quaternion(), Y = new Vector3(0, 1, 0);
  const place = (s: number, p: Vector3): number => { const x = (s / L) * (pos.length - 1), j = Math.min(pos.length - 2, Math.floor(x)); p.lerpVectors(pos[j], pos[j + 1], x - j); return j; };
  for (let i = 0; i < BALL.count; i++) k.mover(`yarn${i}`, {
    solid: false, hazard: { kind: 'squash', radius: 5, offset: [0, 0, 0] },
    motion: (_t, p, q, c) => {
      const u0 = c.finalT < 0 ? -1 : c.finalT - BALL.first - i * BALL.every; if (u0 < 0) { p.set(0, F - 90, 80); q.identity(); return; } // not yet: under the sand
      const u = u0 % lap; const s = rolled(u);
      if (u < AIR) { const t = u / AIR; p.set(0, P.mix(MOUTH[1], r, t * t), P.mix(MOUTH[2] + 4, LAND, Math.min(1, t * 1.25))); q.setFromAxisAngle(a.set(1, 0, 0), -t * 1.4); return; }
      if (s >= L) { p.set(0, F - 90, 80); q.identity(); return; }
      const j = place(s, p), A = pos[j], B = pos[j + 1]; const hop = u < AIR + 0.42 ? Math.sin(((u - AIR) / 0.42) * Math.PI) * 1.7 : 0;
      p.y += r + hop; side.set(B.z - A.z, 0, A.x - B.x).normalize(); q.setFromAxisAngle(side, s / r); qa.setFromAxisAngle(a.set(0, 0, 1), 0.5 + i); q.multiply(qa);
    },
    build: () => ballOfYarn(k, r),
  });
  // their shadows, there from the cough on: this is where it will land
  for (let i = 0; i < BALL.count; i++) k.mover(`yarnShade${i}`, {
    solid: false, build: () => { k.cyl(4.3, 0.03, { mat: 'shade', at: [0, 0, 0], sides: 22 }); },
    motion: (_t, p, q, c) => { const u0 = c.finalT < 0 ? -1 : c.finalT - BALL.first - i * BALL.every, s = u0 < 0 ? L : rolled(u0 % lap); if (s >= L) { p.set(0, F - 90, 80); q.identity(); return; } const j = place(s, p); a.copy(pos[j + 1]).sub(pos[j]).normalize(); q.setFromUnitVectors(Y, a.multiplyScalar(-a.y).add(Y).normalize()); p.y += 0.2; },
  });
  falseDoor(k, ballAt(path.length - (DOOR - LAND) - 22));
}

/** Every tomb has a false door. This one stays false until the first ball gets there. */
export function falseDoor(k: TrackKit, hit: number): void {
  const z = ROOM[1], x1 = new Vector3(1, 0, 0);
  k.mover('falseDoor', { motion: (_t, p, q, c) => { const u = c.finalT - hit; const a = u <= 0 ? 0 : Math.min(1, u / 0.42) ** 2 * 1.5 + (u > 0.42 ? 0.05 * Math.exp(-(u - 0.42) * 6) * Math.sin((u - 0.42) * 30) : 0); p.set(0, F, z + 1.4); q.setFromAxisAngle(x1, a); }, build: () => { k.box(15.2, 13.6, 1.4, { mat: 'relief', at: [0, 0, 0] }); k.box(9, 10.5, 0.5, { mat: 'reliefBlue', at: [0, 0, -0.8] }); k.box(2.2, 9.6, 0.5, { mat: 'dark', at: [0, 0, -1.1] }); k.deco(() => k.box(11, 2.2, 0.3, { ...paint(CREAM, [0, 10.9, -0.85]) })); k.sign({ at: [0, 12, -1.02], rot: 180, size: [10.4, 1.9], text: 'NOT A DOOR', fg: '#7a2a1c', font: 'serif' }); } });
  // behind it: a few steps of passage, then the well where all lost balls of yarn are
  k.box(17, 1.5, 16, { mat: 'floor', at: [0, F - 1.6, z + 10], world: true }); for (const s of [-1, 1]) k.box(2, 16, 42, { mat: 'dark', at: [s * 8.5, F - 1.5, z + 23] }); k.box(19, 2, 42, { mat: 'dark', at: [0, F + 13.5, z + 23] }); k.box(19, 40, 2, { mat: 'black', at: [0, F - 24, z + 44] });
}
