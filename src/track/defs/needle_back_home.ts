// The B-Side, the way home on the last lap: the first arm has swung round, and where one ran straight on twice one now turns back on oneself. Everything here says so.
// A padded wall with arrows takes the place of the old way, the lamps lead round with it, a second brush shuts off the half of the record that was the road until now, and from the arm to the line a light runs ahead along both edges.
import type { V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road } from '../kit.ts';
import { HOT, ICE, SUN } from './needle_gear.ts';
import { aged, type BackKit } from './needle_back_look.ts';
import { lamps } from './needle_road.ts';
import { MIXER, ONE, RUNWAY, turn } from './needle_plan.ts';

const M = MIXER.y, RED = '#d8264f';
/** Something that is only there on the last lap (or only until then): `by` = seconds of it in which it comes, `from` = where it waits. */
const comes = (k: BackKit, name: string, by: [number, number], from: number, build: () => void, o: { solid?: boolean; early?: boolean } = {}): number => k.mover(name, { solid: o.solid ?? false, castShadow: false, build: () => k.plain(build), motion: (_t, p, q, c) => { const x = F.ease(by[0], by[1], c.finalT); p.set(0, from * (o.early ? x : 1 - x), 0); q.identity(); } });
/** A wall one runs along, on one's right. */
function padded(k: BackKit, P: V3[], h: number, thick: number): void {
  P.slice(1).forEach((b, i) => { const a = P[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]), o = { at: [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2] as V3, rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }; k.box(thick, h, L + 0.5, { ...o, mat: 'cushion', tint: RED, surf: 'slick' }); k.box(thick + 0.2, 0.4, L + 0.3, { ...o, at: [o.at[0], a[1] + h, o.at[2]], mat: 'lamp', tint: SUN, solid: false }); });
}
/** And the arrows on it; `q` = 1: on the other side as well one is told which way it goes. */
function arrows(k: BackKit, P: V3[], h: number, thick: number, q = -1): void {
  const x = q * (thick / 2 + 0.16); k.sweep(P.map((p): { p: V3 } => ({ p: [p[0], p[1] + (Math.min(h, 7) - 4.4) / 2, p[2]] })), q < 0 ? [[x, 0], [x, 4.4]] : [[x, 4.4], [x, 0]], { mat: 'this way', uvAt: [-x, 0], straight: true, solid: false });
}
/** Lights that run ahead of one along a line. */
const ahead = (k: BackKit, P: V3[]): void => { k.road(P.map((p) => ({ p: [p[0], p[1] + 0.12, p[2]] as V3, w: 0.36 })), { mat: 'homeward', thick: 0.12, solid: false }); };
/** Both edges of a road, `w` from its middle. */
const edges = (k: BackKit, R: Road, w: number): void => { for (const q of [-1, 1]) ahead(k, R.frames.filter((_, i, A) => i % 3 === 0 || i === A.length - 1).map((f): V3 => [f.pos.x + f.right.x * q * w, f.pos.y, f.pos.z + f.right.z * q * w])); };

/** Where the arm lies on the last lap: the corner of the mixer is filled up, and a rail keeps those on it who turn too early. Until then another one stands across that corner, because there one falls down beside the arm. */
export function corner(k: BackKit): void {
  k.road([{ p: [-35.7, M - 0.03, -57], w: 3.8 }, { p: [-35.9, M - 0.05, -53], w: 3.9 }, { p: [-36.6, 10.02, -43.9], w: 4.8 }], { mat: 'panel', thick: 1, surf: 'road' });
  const x = -MIXER.x + 0.3, rail = (a: V3, b: V3, n: number, first = 1) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (const y of [1.6, 3.4]) k.tube([[a[0], a[1] + y, a[2]], [b[0], b[1] + y, b[2]]], 0.28, { mat: 'lamp', tint: aged(y < 2 ? ICE : HOT), sides: 6, solid: false }); for (let i = first; i <= n; i++) k.cyl(0.42, 4, { mat: 'metal', at: [a[0] + ((b[0] - a[0]) * i) / n, Math.min(a[1], b[1]) - 0.2, a[2] + ((b[2] - a[2]) * i) / n], sides: 8, solid: false }); k.blocker(0.8, 10, L + 0.6, { at: [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.5, (a[2] + b[2]) / 2], rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }); };
  rail([x, M, 14], [x, M, -46.6], 9, 0); rail([x, M, -46.6], [-41.4, 9.7, -43.4], 2);
  const E: V3[] = [[x, M, -47], [-36.6, M, -54.6], [-44, M, -55.2], [-51.4, M, -53.4], [-59.4, 10, -51]]; comes(k, 'rail before', [0.4, 1.4], -60, () => E.slice(1).forEach((b, i) => rail(E[i], b, 1, i ? 1 : 0)), { early: true, solid: true });
}

export function home(k: BackKit, run: Road): void {
  // the plaza: the lamps used to run on to where the arm lay
  comes(k, 'lamps before', [4.6, 5.6], -0.4, () => lamps(k, [[-6, M, -37.5], [-8, M, -46], [-15, M, -55], [-26, M, -61], [-38, M, -62.4]], 8), { early: true });
  comes(k, 'lamps now', [5, 6], -0.4, () => k.road([[-6, -37.5, 8], [-7.4, -46, 8], [-13, -54.4, 8], [-22, -60, 7.4], [-31, -60.8, 6.4], [-37.4, -58.6, 5]].map(([x, z, w]) => ({ p: [x, M + 0.05, z] as V3, w })), { mat: 'runway', thick: 0.06, solid: false }));
  const wall: V3[] = [[11, M, -80], [-6, M, -79], [-19, M, -75.6], [-30.4, M, -69.6], [-36, M, -69.6], [-42, M, -68.6], [-46.4, M, -65.6], [-49.4, M, -61.4]];
  comes(k, 'this way round', [4.6, 6.4], -5.4, () => { padded(k, wall, 4.6, 1); arrows(k, wall, 4.6, 1); }, { solid: true });
  comes(k, 'nor there', [1.2, 3], -5.4, () => { const P: V3[] = [[-31.2, M, -95.7], [-31.2, M, -83.4]]; padded(k, P, 4.6, 1); arrows(k, P, 4.6, 1); }, { solid: true });
  comes(k, 'nobody over it', [5.4, 6.4], -60, () => wall.slice(1).forEach((b, i) => { const a = wall[i]; k.blocker(0.6, 14, Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.4, { at: [(a[0] + b[0]) / 2 - 0.1, M + 4.4, (a[2] + b[2]) / 2 - 0.2], rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }); }), { solid: true });
  // deck one: a brush lies across the record where one has to leave it, so that nobody runs round in circles. On the last lap one comes from the other side, and it swings over
  k.mover('brush three', { castShadow: false, motion: (_t, p, q, c) => { const x = F.ease(1.2, 5, c.finalT); p.set(-89 + 3 * x, ONE.y + 0.15, 53.5 - 7.5 * x); turn(q, 34 - 59 * x); }, build: () => k.plain(() => { const P: V3[] = [[0, 0, -26.6], [0, 0, 16]] /* as far as the cushion, wherever it lies: one slipped through behind it and ran round once more */; padded(k, P, 9, 4); for (const q of [-1, 1]) arrows(k, P, 9, 4, q); padded(k, [[0.8, 0, 15.4], [6, 0, 23.6]], 9, 3.2); /* bent at the end: at 200 cc one slid round it */ }) });
  const way: V3[] = [[-59.2, 0.98, -4], [-62.4, ONE.y, 4], [-65, ONE.y, 18], [-69.5, ONE.y, 35], [-74.6, ONE.y, 50], [-77.4, ONE.y, 61]], on: V3[] = [[-78.4, 0.5, 69], [-77.6, 0, 78], [-73.4, 0, 88.6], [-65, 0, 99.4], [-54.4, 0, 109.4]];
  comes(k, 'the way out', [5, 6], -1.4, () => { k.road(way.map((p) => ({ p: [p[0], p[1] + 0.05, p[2]] as V3, w: 6 })), { mat: 'runway', thick: 0.06, solid: false }); edges(k, k.curve([...way, ...on].map((p) => ({ p }))), 7.6); });
  // the ramp and the bridge over the crowd, as far as the line
  const N = [...run.frames].reverse(), line = N.findIndex((f) => Math.abs(f.pos.x) < 2 && f.pos.z >= RUNWAY.line); k.plain(() => { for (const q of [-1, 1]) ahead(k, N.slice(0, line).filter((_, i, A) => i % 4 === 0 || i === A.length - 1).map((f): V3 => [f.pos.x + f.right.x * q * (f.w - 0.5), f.pos.y, f.pos.z + f.right.z * q * (f.w - 0.5)])); });
  k.group({ at: [-49, 0, 114.4], rot: 230 }, () => { k.box(21, 5.4, 0.7, { mat: 'gloss', tint: '#5a1420', at: [0, 9.4, 0], round: 0.3, solid: false }); for (const y of [9.2, 14.9]) k.box(21.4, 0.4, 0.9, { mat: 'lamp', tint: SUN, at: [0, y, 0], solid: false }); for (const q of [-1, 1]) k.cyl(0.2, 60, { mat: 'metal', at: [q * 9.6, 14, 0], sides: 6, solid: false }); k.sign({ at: [0, 12.1, 0.42], size: [19, 4.4], text: 'LAST ORDERS', font: 'display', fg: '#fff0da' }); });
}
