// Fifty-Foot Kittens, things that fall over. Every one of them falls once per race and stays down.
import { Quaternion, Vector3 } from 'three';
import type { Motion, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';

const RAD = Math.PI / 180, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), q1 = new Quaternion();
export type Since = (t: number, c: MotionContext) => number;
/** How far over something has gone, 0 to 1, `x` seconds after it began: it thinks about it, goes slowly, then not slowly at all, and settles. */
export function tipping(x: number, dur: number): number {
  if (x <= 0) return 0; const u = x / dur; if (u < 1) return u ** 2.6 + 0.012 * Math.sin(x * 14) * (1 - u); const y = x - dur; return 1 - 0.045 * Math.abs(Math.sin(y * 9)) * Math.exp(-y * 4.5);
}
/**
 * A house with a hinge: built round the middle of its lower front edge (front = +z, the house behind it, standing on y = 0), it falls on its face by `angle` degrees,
 * `delay` seconds after `since` says so. `sway` = degrees it moves in the wind before that; `sink` = how far it goes down on the way.
 */
export function hinged(k: TrackKit, name: string, o: { at: V3; yaw: number; angle: number; since: Since; delay?: number; dur?: number; sway?: number; sink?: number; build: () => void; solid?: boolean; roll?: number }): number {
  const p0 = k.toWorld(o.at), turn = new Quaternion().setFromAxisAngle(Y, o.yaw * RAD), dur = o.dur ?? 1.2, seed = p0[0] * 0.31 + p0[2] * 0.17;
  const motion: Motion = (t, p, q, c) => {
    const x = o.since(t, c), u = x < 0 ? 0 : tipping(x - (o.delay ?? 0), dur), nervous = x >= 0 && u < 1 ? 0.9 * Math.sin(t * 21 + seed) * (1 - u) : 0;
    p.set(p0[0], p0[1] - (o.sink ?? 0) * u, p0[2]); q.copy(turn).multiply(q1.setFromAxisAngle(X, (o.angle * u + (o.sway ?? 0) * (1 - u) * Math.sin(t * 0.9 + seed) + nervous) * RAD));
  };
  return k.mover(name, { motion, build: o.build, solid: o.solid });
}
/** Slow heavy dust: comes up out of the ground `delay` seconds after `since`, hangs there, and goes back to being a street. */
export function dust(k: TrackKit, name: string, o: { at: V3; since: Since; delay?: number; size?: number; n?: number; spread?: V3; life?: number }): void {
  const s = o.size ?? 3, n = o.n ?? 5, w = o.spread ?? [s * 1.6, 0, s * 1.6], p0 = k.toWorld(o.at), life = o.life ?? 5;
  k.mover(name, { solid: false, castShadow: false, motion: (t, p, q, c) => { const x = o.since(t, c) - (o.delay ?? 0); if (o.since(t, c) < 0 || x < 0 || x > life) { p.set(p0[0], -900, p0[2]); q.identity(); return; } const u = x / life; p.set(p0[0], p0[1] - s * 1.7 + s * 1.9 * Math.min(1, x / 0.35) ** 0.5 - s * 1.9 * F.ease(0.45, 1, u), p0[2]); q.setFromAxisAngle(Y, x * 0.12); }, build: () => {
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / n); k.ball(s * (0.55 + 0.45 * ((i * 0.618) % 1)), { mat: 'dust', at: [w[0] * r * Math.sin(a), (i % 3) * s * 0.28, w[2] * r * Math.cos(a)], seg: 9, id: 0.4 }); }
  } });
}
/** Since somebody first came through the zone of this name; in the final lap at the latest after `patience` seconds. */
export const after = (name: string, patience = 1e9): Since => (t, c) => { const x = F.since(t, c, name); return x >= 0 ? x : c.finalT >= patience ? c.finalT - patience : -1; };
/** In the final lap, `wait` seconds after the leader has begun it. */
export const cut = (wait = 0): Since => (_t, c) => (c.finalT < wait ? -1 : c.finalT - wait);
