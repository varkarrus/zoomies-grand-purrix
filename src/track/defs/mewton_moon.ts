// Planet Mewton, part 7: everything one runs on that does not lie still. The cheese moon, the saucers, and the bits of road that come loose on the last lap.
import { Quaternion, Vector3 } from 'three';
import type { Motion } from '../../core/types.ts';
import * as G from '../geo.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import * as P from './mewton_plan.ts';
import { PATHS } from './mewton_land.ts';
import { pave } from './mewton_road.ts';
import { LILAC, MINT } from './mewton_look.ts';
import { saucer } from './mewton_shapes.ts';

const { MOON, R } = P;

/** The pull of the moon counts twice. Of all pulls at a place the last one built is the one that holds, but whoever is still being shot through the sky turns by the first: this one has to stand before the planet's, so that one arrives at the moon feet first. */
export function early(k: TrackKit): void { const o = P.on(MOON.lon, MOON.lat, MOON.h), s = 2 * (MOON.r + 15); k.zone('gravity', o.at, [s, s, s], { rot: o.rot, at: o.at, power: 1 }); }
export function moon(k: TrackKit): void {
  const o = P.on(MOON.lon, MOON.lat, MOON.h), s = 2 * (MOON.r + 8); k.zone('gravity', o.at, [s, s, s], { rot: o.rot, at: o.at, power: 1 });
  k.group({ at: o.at, rot: o.rot }, () => { k.ball(MOON.r, { mat: 'cheese', seg: 72, surf: 'sticky', id: 0.35 }); });
  const a = P.on(P.LAUNCH[0], P.LAUNCH[1], P.LAUNCH[2]); k.zone('cannon', P.on(P.LAUNCH[0], P.LAUNCH[1], P.LAUNCH[2] + 3).at, [19, 11, 4], { rot: a.rot, path: P.TO_MOON, power: 1.8 });
  const b = P.onMoon(P.MOON_OFF, 0, 3); k.zone('cannon', b.at, [30, 9, 4], { rot: b.rot, path: P.FROM_MOON, power: 2.2 });
  // the ramp up to the launcher
  pave(k, P.path(P.RAMP).frames, { mat: 'lane', kerb: 'kerb', side: 'bank', deep: 3, ends: true });
}

/** `row`: others than the front's. Those only sway instead of turning, so that what `on` puts on them keeps pointing the right way (the Backside). */
export function saucers(k: TrackKit, row?: typeof P.SAUCERS, on?: (i: number) => void): void {
  (row ?? P.SAUCERS).forEach((q, i) => { const o = P.on(q.lon, q.lat, 0), rot = rotQuat(o.rot, new Quaternion()).clone(), u = P.up(q.lon, q.lat), spin = new Quaternion(), y = new Vector3(0, 1, 0); k.mover(`hop${i}`, { motion: (t, p, r) => { p.copy(u).multiplyScalar(R + q.h + (row ? 0.3 : 1) * P.bob(t, i)); r.copy(rot).multiply(spin.setFromAxisAngle(y, row ? 0.08 * Math.sin(t * 0.4 + i) : t * 0.25)); }, build: () => { saucer(k, q.r, i); on?.(i); } }); });
}

/** Floats up and away once the last lap has begun: `wait` seconds in, `high` units, `aside` of the way (the leaps there are high and long now, and nobody should bump into it), turning a little. Then it stays up there and drifts. */
export function adrift(at: Vector3, o: { wait: number; high: number; aside: Vector3; spin?: number; seed?: number }): Motion {
  const u = at.clone().normalize(), ax = new Vector3(Math.sin((o.seed ?? 1) * 3.1), 0.4, Math.cos((o.seed ?? 1) * 2.3)).normalize();
  return (t, p, q, c) => { const x = c.finalT < 0 ? 0 : P.ease(o.wait, o.wait + 9, c.finalT), f = c.finalT < o.wait ? 0 : c.finalT - o.wait; p.copy(at).addScaledVector(u, o.high * x + x * Math.sin(t * 0.5 + (o.seed ?? 0)) * 1.2).addScaledVector(o.aside, x); q.setFromAxisAngle(ax, x * (o.spin ?? 0.4) + 0.05 * Math.sin(f * 0.3) * x); };
}
/** The way over the crater and over the cleft: pieces at both edges, and a bridge. */
export const PIER = 8, JETTY = 5;
const { leap, span } = PATHS;
export const LEAP = leap, SPAN = span;
export function loose(k: TrackKit): void {
  const piece = (name: string, F: G.Frame[], o: { wait: number; high: number; aside: number; spin?: number; seed?: number; mat: string }): void => { const m = F[F.length >> 1], c = m.pos.clone(); k.mover(name, { motion: adrift(c, { ...o, aside: m.right.clone().multiplyScalar(o.aside) }), build: () => { const Q = F.map((f) => ({ ...f, pos: f.pos.clone().sub(c) })), under = (x0: number, x1: number, y: number): ((f: G.Frame) => [number, number][]) => (f) => [[x1 * (f.w + 1.55), y], [x0 * (f.w + 1.55), y]]; pave(k, Q, { mat: o.mat, kerb: 'kerb', side: 'gloss', deep: 0.9, ends: true });
    k.add(G.sweep(Q, under(-1, 1, -0.9)), { mat: 'gloss', tint: LILAC, solid: false }); for (const q of [-0.6, 0.6]) k.add(G.sweep(Q, under(q - 0.08, q + 0.08, -0.96)), { mat: 'glow', tint: MINT, solid: false }); } }); };
  piece('pier', leap.frames.filter((f) => f.s <= PIER + 0.5), { wait: 2.5, high: 24, aside: -42, seed: 1, mat: 'floor' }); piece('jetty', leap.frames.filter((f) => f.s >= leap.length - JETTY - 0.5), { wait: 2.8, high: 30, aside: 38, seed: 2, mat: 'floor' });
  const n = 3, L = span.length; for (let i = 0; i < n; i++) piece(`bridge${i}`, span.frames.filter((f) => f.s >= (L * i) / n - 0.8 && f.s <= (L * (i + 1)) / n + 0.8), { wait: 2.6 + i * 0.5, high: 16 + 7 * i, aside: i % 2 ? 40 : -36, spin: 0.5, seed: 3 + i, mat: 'floor' });
}
/** Slabs of road that come up out of the ground when nothing holds them down any more. */
export function slabs(k: TrackKit): void {
  P.SLABS.forEach((s, i) => { const o = P.on(s[0], s[1], 0), rot = rotQuat(o.rot, new Quaternion()).clone(), u = P.up(s[0], s[1]), yaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 26 * P.RAD), tilt = new Quaternion(), x = new Vector3(1, 0, 0);
    k.mover(`slab${i}`, { motion: (t, p, q, c) => { const y = c.finalT < 0 ? 0 : P.ease(1.5 + i * 0.5, 8 + i * 0.5, c.finalT); p.copy(u).multiplyScalar(R - 9 + (s[2] + 9) * y + y * 0.5 * Math.sin(t * 0.7 + i * 2)); q.copy(rot).multiply(yaw).multiply(tilt.setFromAxisAngle(x, 0.02 * Math.sin(t * 0.6 + i))); }, build: () => { k.box(13, 1, 17, { mat: 'lane2', at: [0, -1, 0] }); k.cone(6.5, 6, { mat: 'bank', at: [0, -1, 0], rot: [180, 0, 0], sides: 7 }); } }); });
}
