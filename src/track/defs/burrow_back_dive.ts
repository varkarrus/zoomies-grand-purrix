// ANT MISBEHAVIN': the geyser's shaft, which is a straight road if one takes it from the right side. Down is whichever wall one is standing on, for 160 units and round a bend.
// Things have been falling into it all summer. Whatever has got stuck leaves a gap beside it, and the whole wall round is road.
import type { V3 } from '../../core/types.ts';
import { pipe } from '../feats.ts';
import type { Pipe } from '../feats.ts';
import { shape, vert } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { DIVE, LIP, weave } from './burrow_back_plan.ts';
import { footing } from './tube_ends.ts';
import { mole, orecart } from './burrow_folk.ts';
import { flat, gloss } from './burrow_look.ts';
import { SHAFT, grain } from './burrow_plan.ts';
import { shaft } from './burrow_shaft.ts';

const RAD = Math.PI / 180;
/** The lip and the pipe. The lip is as round as a road that curls over an edge needs to be, on every side: whoever comes at it from the lawn arrives on the wall. */
export function dive(k: TrackKit): Pipe {
  const { x, z, r } = SHAFT, s = shape(), N = 72, M = 10; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (j / M) * Math.PI / 2, b = (i / N) * 2 * Math.PI, q = r + LIP - LIP * Math.sin(a); vert(s, x + Math.sin(b) * q, LIP * Math.cos(a) - LIP, z + Math.cos(b) * q, -Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b), b * 19, j * 1.57); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, q = p + N + 1; s.i.push(p, p + 1, q + 1, p, q + 1, q); }
  k.add(s, { mat: 'lipstone' }); k.lathe([[r + LIP + 13, -0.5], [r + LIP + 8.6, 0.08], [r + LIP + 3, 0.12], [r + LIP, 0]], { mat: 'earth', at: [x, 0, z], sides: 48, surf: 'rough' });
  shaft(k, { door: false, skin: false }); const P = pipe(k, { along: DIVE, r, mat: 'throat', up: [-1, 0, 0], sides: 40, surf: 'slick' }); footing(k, P, { from: P.length - 100, to: P.length + 17, turn: 0.4 }); return P;
}
/** Points of the main line over the lip: `deg` = how far round one has tipped. */
export const lipNode = (deg: number): { p: V3; up: V3 } => { const a = deg * RAD; return { p: [SHAFT.x + SHAFT.r + LIP - LIP * Math.sin(a), LIP * Math.cos(a) - LIP, SHAFT.z], up: [-Math.sin(a), Math.cos(a), 0] }; };

/** Builds something on the wall: local +y is up there, +z the way down. */
const on = (k: TrackKit, P: Pipe, s: number, deg: number, lift: number, fn: () => void): void => { const q = P.at(s, deg, lift); k.group({ at: q.at, rot: q.rot }, fn); };
/** A stone that has not fallen any further. Lumpy to look at; what one runs into is a drum with a slanting side, so that nobody hangs on it. */
function boulder(k: TrackKit, r: number, seed: number): void {
  const s = shape(), n = 12, m = 7; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const b = ((i % n) / n) * 2 * Math.PI, a = (j / m) * Math.PI * 0.62, y = Math.cos(a), h = Math.sin(a), e = r * (0.86 + 0.34 * grain(h * Math.cos(b) * 1.6 + seed * 3.1, y * 1.6 + seed, h * Math.sin(b) * 1.6)); vert(s, h * Math.sin(b) * e, y * e * 1.05, h * Math.cos(b) * e, h * Math.sin(b), y, h * Math.cos(b), b * r, a * r); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; s.i.push(p, q + 1, p + 1, p, q, q + 1); } k.add(s, { mat: 'boulder', solid: false }); k.add(shapeOfDrum(r), { mat: 'boulder', only: 'collision', surf: 'slick' });
}
function shapeOfDrum(r: number): ReturnType<typeof shape> { const s = shape(), n = 10, P: [number, number][] = [[r * 0.98, -0.6], [r * 0.9, r * 0.6], [r * 0.3, r * 1.02], [0, r * 1.04]]; P.forEach(([q, y]) => { for (let i = 0; i <= n; i++) { const b = (i / n) * 2 * Math.PI; vert(s, Math.sin(b) * q, y, Math.cos(b) * q, Math.sin(b), 0.3, Math.cos(b), 0, 0); } }); for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; s.i.push(p, p + 1, q + 1, p, q + 1, q); } return s; }

/** [how far down, degrees round]: chosen so that the main line (`weave`) passes every one of them with a cat's length to spare. */
const STONES: [number, number, number][] = [[48, -19, 3.3], [104, -20, 3.3], [118, 45, 3], [36, 104, 3.4], [54, -118, 3], [92, -96, 3.6], [110, 142, 3.2], [131, -148, 3.4], [148, 92, 3], [156, -44, 2.8], [72, 168, 3.2], [22, -160, 2.8]], CARTS: [number, number, number][] = [[76, 38, 8], [133, 38, -14], [88, 128, 30], [104, -164, -20]];
/** Roots: [from there, first and last degree, thickness]. Low enough to leap over, and they end somewhere. */
const ROOTS: [number, number, number, number][] = [[90, 34, 96, 0.85], [30, -84, -30, 0.7], [66, -78, -46, 0.8], [116, 72, 128, 0.8], [44, 136, 214, 0.75], [140, -108, -66, 0.8]];
export function stuck(k: TrackKit, P: Pipe): void {
  STONES.forEach(([s, deg, r], i) => on(k, P, s, deg, -0.5, () => boulder(k, r, i + 1)));
  CARTS.forEach(([s, deg, turn], i) => on(k, P, s, deg, 0, () => k.group({ at: [0, 3.1, 0], rot: [i % 2 ? 9 : -8, 90 + turn, i % 2 ? 0 : 7] }, () => { orecart(k, 8.4, 6, i); k.box(8.6, 4.4, 6.2, { mat: '', only: 'collision', surf: 'slick', at: [0, -4.2, 0] }); })));
  for (const [s, a, b, w] of ROOTS) { const n = 8, p = (u: number, up: number): V3 => P.at(s + 5 * u + 1.6 * Math.sin(u * 7 + s), a + (b - a) * u, up).at; k.tube(Array.from({ length: n + 1 }, (_, i) => p(i / n, i === 0 || i === n ? -0.9 : 0.35 + 0.25 * Math.sin(i * 2.3 + s))), (u) => w * (1.15 - 0.55 * u), { mat: 'root', sides: 8, step: 2, surf: 'road' }); k.deco(() => k.tube([p(0.45, 0.4), P.at(s + 7, a + (b - a) * 0.5, 0.9).at, P.at(s + 11, a + (b - a) * 0.4, -0.4).at], (u) => w * 0.5 * (1 - 0.6 * u), { mat: 'root', sides: 6, step: 2 })); }
  waiting(k, P);
}
/** He has been waiting for the lift since the shift before last. It is his platform one has to go round. */
function waiting(k: TrackKit, P: Pipe): void {
  on(k, P, 62, -32, 0, () => { k.box(6.6, 1.5, 6.6, { mat: 'beamwood', at: [0, -0.4, 0], surf: 'slick' }); mole(k, { at: [-0.6, 1.1, 0.4], rot: 200, arm: 'down', vest: '#ff7a3c', scale: 1.2 }); k.blocker(3.4, 5, 3.4, { at: [-0.6, 1, 0.4] }); });
}
/** Where the pipe is tiled one is nearly in the bath, and that is where the moles lose their ducks: the water brings them up, and here they stick. [how far down, degrees round, size, which way it looks] */
const DUCKS: [number, number, number, number][] = [[179, -21, 3, 150], [203, 22, 3, -150], [170, 118, 3.4, 170], [192, -128, 3.2, 60], [210, 164, 3, -110]], TUB = { s: 190, deg: 58, r: 3.6 };
export function bathers(k: TrackKit, P: Pipe): void {
  for (const [s, deg, r, look] of DUCKS) on(k, P, s, deg, -0.4, () => { k.add(shapeOfDrum(r), { mat: 'boulder', only: 'collision', surf: 'slick' }); k.deco(() => k.group({ rot: [0, look, 6], scale: r }, () => {
    k.ball(0.95, { ...gloss('#ffd23f', [0, 0.55, 0], { scale: [1, 0.72, 1.2] }), seg: 14 }); k.cone(0.5, 0.75, { ...gloss('#ffd23f', [0, 0.75, -0.85], { rot: [-52, 0, 0] }), sides: 8 }); k.ball(0.55, { ...gloss('#ffd23f', [0, 1.5, 0.5]), seg: 12 }); k.cone(0.24, 0.5, { ...flat('#ff7a2c', [0, 1.42, 0.95], { rot: [90, 0, 0] }), sides: 7 });
    for (const q of [-1, 1]) { k.ball(0.45, { ...gloss('#ffbe2e', [q * 0.82, 0.68, -0.1], { scale: [0.35, 0.7, 1.1] }), seg: 8 }); k.ball(0.1, { ...flat('#3a2030', [q * 0.27, 1.66, 0.94]), seg: 6 }); }
  })); });
  on(k, P, TUB.s, TUB.deg, -0.3, () => { const { r } = TUB; k.add(shapeOfDrum(r), { mat: 'boulder', only: 'collision', surf: 'slick' }); k.lathe([[r * 0.7, 0], [r * 0.95, 1.4], [r, 3], [r + 0.3, 3.1], [r - 0.2, 3.2], [r - 0.3, 2.6], [0, 2.6]], { ...gloss('#fff6ee'), sides: 20, solid: false }); k.deco(() => { for (let i = 0; i < 9; i++) { const a = i * 0.7; k.ball(0.75 + 0.25 * (i % 3), { mat: 'puff', at: [Math.sin(a) * (r - 0.9), 3, Math.cos(a) * (r - 0.9)], seg: 8 }); } }); mole(k, { at: [0, 1.7, 0], rot: 190, arm: 'up', hat: '#ff9fb2', specs: true, scale: 1.2 }); });
}
/** Arrows on the wall. They lie where the main line is anyhow, and there are two on the far side, for whoever likes to be alone. No third one there: from 145 on the ceiling rolls everybody down to the floor (`footing` in `dive`), and an arrow would shoot them past it. */
export function wallArrows(k: TrackKit, P: Pipe): void {
  for (const [s, deg] of [[24, 0], [62, weave(62)], [104, weave(104)], [150, 0], [190, 0], [66, 176], [126, 184]]) k.add(sheet(P, s, deg, 22), { mat: 'boost', surf: { type: 'boost', power: 1.1 } });
}
/** The ants' tube has some on its ceiling, against the front's direction. */
export function ceilingArrows(k: TrackKit, P: Pipe): void { for (const s of [78, 65, 52, 39]) k.add(sheet(P, s, 180, 26, -1), { mat: 'boost', surf: { type: 'boost', power: 1.35 } }); }
function sheet(P: Pipe, s: number, deg: number, wide: number, way = 1): ReturnType<typeof shape> { const q = shape(), n = 6, m = 4; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = P.at(s + way * (-5 + (10 * j) / m), deg + way * (i / n - 0.5) * wide, 0.12); vert(q, ...a.at, ...a.up, (i / n - 0.5) * 5.4, (10 * j) / m); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, r = p + n + 1; q.i.push(p, r + 1, r, p, p + 1, r + 1); } return q; }
