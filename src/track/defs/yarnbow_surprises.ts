// Small surprises on Yarnbow Road: a parcel that is not to be opened before the final lap, fish made of stars for the star cats to run after, and the last row of the road.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, LAP } from './yarnbow_plan.ts';
import { clamp, cos, ease, frames, from, mix, off, sin, star } from './yarnbow_shapes.ts';
import { height, leader } from './yarnbow_show.ts';
import { letters } from './yarnbow_sights.ts';
import { lastWool } from './yarnbow_space.ts';

const DARK = '#1b0b3c', AWAY = -4000;

// ---------------------------------------------------------------------------------------------------------------- the parcel
/** Where it floats: up on the left, in front of everybody who stands on the grid. `H`: half its edge. */
const BOX: V3 = [181, 77.5, 66], FACE = 193, H = 4;
const q0 = new Quaternion(), v0 = new Vector3();
function pose(t: number, pos: Vector3, quat: Quaternion): void { pos.set(BOX[0], BOX[1] + 0.9 * Math.sin(t * 0.6), BOX[2]); rotQuat([9 + 4 * Math.sin(t * 0.7), FACE + 11 * Math.sin(t * 0.43), 5 * Math.sin(t * 0.9)], quat); }
/** Moves to a place inside the parcel. */
function inside(pos: Vector3, quat: Quaternion, x: number, y: number, z: number): void { pos.add(v0.set(x, y, z).applyQuaternion(quat)); }
/** Seconds since it sprang open; below zero while it is shut. */
const sprung = (ctx: MotionContext): number => (ctx.finalT < 0 ? -1 : ctx.finalT - 0.7);
/** Whoever is in there keeps lifting the lid a little, to see whether it is time yet. */
const peek = (t: number): number => ease(Math.sin(t * 0.8) * 2.6 - 0.7);

/** To whoever is playing this. It says when to open it, and it keeps its word. */
export function parcel(k: TrackKit): void {
  const RIBBON = '#ffd84a';
  k.mover('parcel', { solid: false, motion: (t, pos, quat) => pose(t, pos, quat), build: () => {
    k.box(2 * H, 2 * H, 2 * H, { mat: 'gift', at: [0, -H, 0], round: 0.16 }); k.box(2 * H - 0.7, 0.08, 2 * H - 0.7, { mat: 'paint', tint: DARK, at: [0, H, 0] });
    k.box(1.6, 2 * H + 0.04, 2 * H + 0.18, { mat: 'strand', tint: RIBBON, at: [0, -H - 0.07, 0] }); k.box(2 * H + 0.18, 2 * H + 0.04, 1.6, { mat: 'strand', tint: RIBBON, at: [0, -H - 0.07, 0] });
    k.tube([[0, -H + 0.2, H + 0.1], [0.5, -H - 0.8, H + 0.7], [0.3, -H - 1.7, H + 0.5]], 0.13, { mat: 'strand', tint: RIBBON, sides: 5 });
    k.sign({ at: [0.3, -H - 4.2, H + 0.5], rot: [0, 0, -4], size: [10.6, 5], text: 'TO: YOU\nOPEN ON FINAL LAP', font: 'display', fg: '#4a2f8a', bg: '#e9dcc4', border: '#c22c58', shape: 'round', double: true });
  } });
  k.mover('parcel lid', { solid: false, motion: (t, pos, quat, ctx) => { pose(t, pos, quat); inside(pos, quat, 0, H + 0.1, -H - 0.2); const d = sprung(ctx), a = d < 0 ? 4 + 21 * peek(t) : 4 + 118 * (1 - Math.exp(-d * 5) * Math.cos(d * 13)); quat.multiply(rotQuat([-a, 0, 0], q0)); }, build: () => {
    const z = H + 0.2; k.box(2 * H + 0.8, 1.6, 2 * H + 0.8, { mat: 'gift', at: [0, 0, z], round: 0.16 }); k.box(1.6, 1.74, 2 * H + 0.98, { mat: 'strand', tint: RIBBON, at: [0, -0.06, z] }); k.box(2 * H + 0.98, 1.74, 1.6, { mat: 'strand', tint: RIBBON, at: [0, -0.06, z] });
    for (let i = 0; i < 6; i++) { const a = 30 + i * 60, p = (r: number, y: number, w: number): V3 => [r * sin(a) + w * cos(a), 1.7 + y, z + r * cos(a) - w * sin(a)]; k.tube([p(0.1, 0.1, 0), p(1.5, 1.5, 0.75), p(3, 1.7, 0.3), p(3, 1.2, -0.4), p(1.4, 0.8, -0.6), p(0.1, 0.1, 0)], 0.36, { mat: 'strand', tint: YARN[i + (i > 2 ? 1 : 0)] as Hex, sides: 7, step: 0.6 }); } k.ball(0.85, { mat: 'strand', tint: RIBBON, at: [0, 2, z], seg: 12 });
  } });
  // the reason why the lid does not stay shut
  k.mover('jack in the box', { solid: false, motion: (t, pos, quat, ctx) => { pose(t, pos, quat); const d = sprung(ctx), y = d < 0 ? 1.8 * peek(t) : 1.8 * peek(t) * Math.exp(-d * 6) + 6.8 * (1 - Math.exp(-d * 3) * Math.cos(d * 9)) + 0.35 * ease(d) * Math.sin(t * 3); inside(pos, quat, 0, H - 2.7 + y, 0.5); const w = d < 0 ? 0 : ease(d); quat.multiply(rotQuat([d < 0 ? 0 : 9 * w * Math.sin(t * 2.3) + 26 * Math.exp(-d * 1.6) * Math.sin(d * 8), 14 * Math.sin(t * 1.1), w * 15 * Math.sin(t * 1.9)], q0)); }, build: () => {
    k.ball(2.4, { mat: 'yarn', tint: '#ffb45e', seg: 26 }); k.ball(1.1, { mat: 'strand', tint: '#fff8ec', at: [0, -0.75, 1.7], scale: [1.25, 0.8, 0.8], seg: 14 }); k.ball(0.34, { mat: 'bean', at: [0, -0.3, 2.62], scale: [1.3, 0.85, 0.7], seg: 10 });
    for (const s of [-1, 1]) {
      k.cone(1, 1.9, { mat: 'strand', tint: '#ffb45e', at: [s * 1.35, 1.55, 0], rot: [0, 0, -s * 24], sides: 12 }); k.cone(0.62, 1.25, { mat: 'bean', at: [s * 1.4, 1.62, 0.42], rot: [-6, 0, -s * 24], sides: 10 });
      k.ball(0.82, { mat: 'thread', tint: '#c8ff7a', at: [s * 1.02, 0.4, 1.86], scale: [1, 1.12, 0.55], seg: 14 }); k.ball(0.54, { mat: 'paint', tint: DARK, at: [s * 0.98, 0.38, 2.2], scale: [0.95, 1.12, 0.36], seg: 12 }); k.ball(0.2, { mat: 'thread', tint: '#ffffff', at: [s * 0.98 + 0.18, 0.66, 2.38], seg: 8 });
      k.tube([[0, -0.6, 2.5], [s * 0.35, -1.05, 2.42], [s * 0.85, -0.95, 2.3]], 0.09, { mat: 'paint', tint: '#5a2a5c', sides: 5 }); for (let i = 0; i < 3; i++) k.tube([[s * 1.1, -0.6 - i * 0.25, 2.2], [s * 2.6, -0.3 - i * 0.45, 2], [s * 3.9, 0 - i * 0.8, 1.5]], 0.055, { mat: 'thread', tint: '#fff3d6', sides: 4 });
      k.tube([[0, 2.35, 0.7], [s * 0.75, 2.95, 0.8], [s * 1.35, 2.55, 0.8], [s * 0.7, 2.2, 0.8], [0, 2.35, 0.7]], 0.2, { mat: 'strand', tint: '#ff5d6c', sides: 6, step: 0.4 });
    } k.ball(0.32, { mat: 'strand', tint: '#ff5d6c', at: [0, 2.4, 0.8], seg: 8 });
    k.tube(Array.from({ length: 33 }, (_, i): V3 => [0.95 * sin(i * 45), -2.1 - i * 0.094, 0.95 * cos(i * 45)]), 0.15, { mat: 'metal', tint: '#cfd6ea', sides: 6, step: 0.35 }); // the spring
  } });
  // and everything that was packed around it
  k.mover('parcel streamers', { solid: false, motion: (t, pos, quat, ctx) => { pose(t, pos, quat); const d = sprung(ctx); if (d < 0.06) pos.y = AWAY; else pos.y += 0.6 * Math.sin(d * 2) - 1.2 * Math.exp(-d * 5); quat.multiply(rotQuat([0, 9 * Math.sin(d * 0.9) - 40 * Math.exp(-d * 2.5), 0], q0)); }, build: () => {
    for (let i = 0; i < 7; i++) { const a = 48 + i * 44, r = 1 + 0.16 * (i % 3), p = (x: number, y: number, w = 0): V3 => [x * r * sin(a) + w * cos(a), H + y, x * r * cos(a) - w * sin(a)]; k.tube([p(0.7, -0.4), p(1.8, 4.8, 0.4), p(4.2, 8, -0.3), p(7, 7.6, 0.6), p(8.6, 4.4, -0.4), p(8.2, 1.4, 0.7), p(9.4, -1.4, -0.7), p(8.9, -4.2, 0.5)], (t) => mix(0.34, 0.16, t), { mat: 'strand', tint: YARN[i] as Hex, sides: 6, step: 1 }); }
    const s = G.shape(); for (let i = 0; i < 12; i++) { const a = i * 137.5, r = 5 + (i % 4) * 2.1, n = new Vector3(sin(a + 40), 0.4, cos(a + 40)).normalize(); star(s, new Vector3(r * sin(a), H + 2 + ((i * 5) % 12), r * cos(a)), n, new Vector3(sin(i * 50), 1.4, cos(i * 50)).normalize(), 0.62 + 0.1 * (i % 3), 0.2, i * 9); } k.add(s, { mat: 'stud' });
  } });
}

// ------------------------------------------------------------------------------------------------- what the star cats run after
/** A fish of stars and thin lines, like the cats, swimming along its own +X. */
export function starfish(k: TrackKit): void {
  const RIM: [number, number][] = [[13, 0.4], [8.5, 4.6], [1.5, 6.2], [-5.5, 3.6], [-10, 0.6], [-16.5, 6.4], [-14, 0], [-16.5, -6.4], [-10, -0.6], [-5.5, -3.6], [1.5, -5.6], [8.5, -3.8]], C: Hex[] = ['#ffd98a', '#8fe6ff', '#ffb0dc'];
  ([[82, 41, 1], [-14, 54, 1.1], [-66, 62, 1.15]] as [number, number, number][]).forEach(([ahead, out, size], n) => k.mover(`star fish ${n + 1}`, { solid: false, castShadow: false, motion: (t, pos, quat, ctx) => {
    if (ctx.finalT < 0) { pos.set(0, AWAY, 0); quat.identity(); return; }
    const s = leader(t, ctx) + ahead + 5 * Math.sin(t * 0.9 + n * 2), m = ((s % LAP) + LAP) % LAP, q = at(m), g = ease(ctx.finalT / 3), p = from(q, height(m) + 24 + 5 * Math.sin(t * 2.1 + n), 0, out, 0); // it leaps along, always just too fast
    pos.set(p[0], mix(p[1] - 160, p[1], g), p[2]); rotQuat([0, q.yaw - 118 + 9 * Math.sin(t * 11 + n), 20 * Math.cos(t * 2.1 + n)], quat);
  }, build: () => k.group({ scale: size }, () => {
    const P = RIM.map(([x, y]): V3 => [x, y, 0]); k.tube(P, 0.2, { mat: 'thread', tint: C[n], closed: true, straight: true, sides: 5, step: 3 }); k.tube([P[2], [-2.5, 9.6, 0], P[3]], 0.16, { mat: 'thread', tint: C[n], straight: true, sides: 5, step: 3 }); k.tube([[4.6, 4.4, 0], [3.2, 0.4, 0], [4.8, -3.6, 0]], 0.13, { mat: 'thread', tint: C[n], sides: 5, step: 2 });
    for (const p of [...P, [-2.5, 9.6, 0] as V3]) k.ball(0.62, { mat: 'thread', tint: '#fffaf0', at: p, seg: 8 }); k.ball(0.95, { mat: 'thread', tint: '#ffffff', at: [8, 1.3, 0], seg: 10 });
  }) }));
}

// ------------------------------------------------------------------------------------------------------------- the last row
/** Somebody has embroidered it into the road where it curls up, a few steps before the wool ends. */
export function lastRow(k: TrackKit): void {
  const F = frames(lastWool, 9.5, 18.5, 0.75), n = F.length - 1;
  letters(k, 'END OF ROW', 11.6, 0.24, (left, up) => { const x = clamp(up, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), p = off(F[i], -left, 0.12), q = off(F[i + 1], -left, 0.12), t = x - i; return [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)]; }, () => '#fff3d6');
}
