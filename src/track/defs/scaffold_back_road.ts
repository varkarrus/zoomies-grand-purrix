// Going Up: the road, which is the front's from the arm of the crane down to its first corner, and everything that had to be put in place of a fall or a climb.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { deck, fence, lip, screen, Sticks, scaffolding, arcPoints } from './scaffold_parts.ts';
import type { Plan } from './scaffold_plan.ts';
import { H, P1, P3, TIP_X } from './scaffold_plan.ts';
import { LIFT, POST, SILL, sillY } from './scaffold_back_plan.ts';

export interface TroughOpts { rim?: number; /** Stretches where one side (-1 left, 1 right, 0 both) is flat, because another road joins. */ open?: [side: -1 | 0 | 1, from: number, to: number][] }
/** A trough of cement on its way down: flat for the paws, rounded up at both sides, orange along the rim. */
export function trough(k: TrackKit, P: Plan, s0: number, s1: number, o: TroughOpts = {}): void {
  const F = P.frames(s0, s1), high = (s: number, q: -1 | 1): number => { let t = 1; for (const [side, a, b] of o.open ?? []) if (side === 0 || side === q) t = Math.min(t, soft(Math.max(a - s, s - b, 0) / 5)); return (o.rim ?? 1.5) * t; };
  const inside = (f: G.Frame): [number, number][] => { const a = high(f.s, -1), b = high(f.s, 1), w = f.w; return [[-w - 1.1, a], [-w - 0.55, a * 0.45], [-w, 0], [w, 0], [w + 0.55, b * 0.45], [w + 1.1, b]]; };
  const outside = (f: G.Frame): [number, number][] => { const a = high(f.s, -1), b = high(f.s, 1), w = f.w; return [[w + 1.1, b], [w + 1.45, b], [w + 1, -0.3], [w - 0.4, -0.9], [-w + 0.4, -0.9], [-w - 1, -0.3], [-w - 1.45, a], [-w - 1.1, a]]; };
  k.add(G.sweep(F, inside, { smooth: true }), { mat: 'flow' }); k.add(G.sweep(F, outside), { mat: 'orange', surf: 'road' });
  for (const f of [F[0], F[F.length - 1]]) k.add(G.sweep([f, { ...f, pos: f.pos.clone().addScaledVector(f.tan, 0.01) }], () => [...outside(f), ...inside(f), outside(f)[0]], { caps: true }), { mat: 'orange', solid: false });
}

/** Where the lift's floor is, `u` seconds into its round: in from the side, a moment to get on, up, a moment to get off, away and down again. */
export const CALL = 2, LIFTS = 5;
const RISE = LIFT.top - LIFT.y - 0.6, V = 29, A = 44, RAMP = V / A, UP = RISE / V + RAMP;
const T0 = 0.45, T1 = 1.3, T2 = T1 + UP, T3 = T2 + 1.8, T4 = T3 + 0.7, T5 = T4 + 2, ROUND = CALL * LIFTS;
const soft = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const climbed = (u: number): number => (u < RAMP ? (A * u * u) / 2 : u < UP - RAMP ? (V * V) / (2 * A) + V * (u - RAMP) : RISE - (A * (UP - u) ** 2) / 2);
function floorAt(u: number, p: Vector3): void {
  const lo = LIFT.y + 0.6, x = (LIFT.x0 + LIFT.x1) / 2;
  if (u < T0) p.set(x, lo, LIFT.park + (LIFT.z - LIFT.park) * (1 - (1 - u / T0) ** 2)); else if (u < T1) p.set(x, lo, LIFT.z); else if (u < T2) p.set(x, lo + climbed(u - T1), LIFT.z); else if (u < T3) p.set(x, LIFT.top, LIFT.z);
  else if (u < T4) p.set(x, LIFT.top, LIFT.z + (LIFT.park - LIFT.z) * soft((u - T3) / (T4 - T3))); else p.set(x, LIFT.top - RISE * soft((u - T4) / (T5 - T4)), LIFT.park);
}

/** Pallets on the crane's hook. One takes the whole field; the next is never far behind. The walls are safety mesh, so that everybody who is in stays in. */
export function hoist(k: TrackKit): void {
  const { x0, x1, z, half, y, top } = LIFT, w = x1 - x0, xm = (x0 + x1) / 2, id = new Quaternion();
  for (let i = 0; i < LIFTS; i++) k.mover(`pallet${i}`, { motion: (t, p, q) => { floorAt((((t - i * CALL) % ROUND) + ROUND) % ROUND, p); q.copy(id); }, build: () => {
    // one can only stand on it, not bump one's head: at this speed the camera trails below the boards for a moment, and must be able to see through them
    const a = w / 2 - 0.25, b = half - 0.25; k.box(a * 2, 0.25, b * 2, { mat: 'planks', at: [0, -0.25, 0], solid: false }); for (const u of [-1, 0, 1]) k.box(a * 2, 0.35, 1.2, { mat: 'plankEnd', at: [0, -0.6, u * (half - 1.1)], solid: false });
    const lip = -a - 5, far = -b - 4; // reaches in over the sill, so that nobody has to hop off, and out behind the net: bots leap where they see no floor ahead
    k.quad([lip, 0, b], [a, 0, b], [a, 0, far], [lip, 0, far], { mat: '', only: 'collision', surf: { type: 'road', foot: 'wood', oneWay: true } });
    const S = new Sticks(); for (const u of [-1, 1]) for (const v of [-1, 1]) S.add([u * (w / 2 - 1), 0, v * (half - 1)], [0, 13, 0], 0.14); S.done(k, 'cable'); k.cyl(0.18, 124, { mat: 'hoistrope', at: [0, 15.6, 0], sides: 5, solid: false });
    k.box(2.6, 2.8, 1.4, { mat: 'crane', at: [0, 13, 0], solid: false, round: 0.3 });
  } });
  k.box(w, 1.2, half * 2, { mat: 'hutTop', at: [xm, y - 1.2, z], surf: 'road' });
  // the pallets come up through this and leave from under it: whoever has not got off yet is not taken along, through the net and into the yard
  k.quad([x0 - 5, top + 0.05, z + half], [x1, top + 0.05, z + half], [x1, top + 0.05, z - half], [x0 - 5, top + 0.05, z - half], { mat: '', only: 'collision', surf: { type: 'road', foot: 'wood', oneWay: true } });
  const wall = (a: V3, b: V3, h: number, mat = 'mesh'): void => { const P: [V3, V3, V3, V3] = [a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]]; if (mat) k.quad(...P, { mat, solid: false }); for (const Q of [P, [...P].reverse() as typeof P]) k.quad(...Q, { mat: '', only: 'collision', surf: 'slick' }); };
  const n = z - half, s = z + half, hi = top + 9; // n = the side of the return, s = the side of the post
  wall([x0, y, n], [x0, y, s], SILL - y - 0.6); wall([x0, y, s], [x1, y, s], hi - y); wall([x0, y, n], [x1, y, n], hi - y, ''); wall([x1, y + 9, n], [x1, y + 9, s], hi - y - 9);
  const T = new Sticks(); for (const x of [x0, x1]) for (const v of [n, s]) T.add([x, 0, v], [x, hi, v], 0.42, 6); for (let v = y + 9; v < hi; v += 9.1) T.line([[x0, v, s], [x1, v, s], [x1, v, n]], 0.2); for (let v = y + 9; v < SILL - 2; v += 9.1) T.add([x0, v, n], [x0, v, s], 0.2); T.done(k, 'crane');
}

/** From the sill of the lift, and from the top of the post, to the diving board. */
export function landing(k: TrackKit): void {
  const n = 11, x0 = LIFT.x0 - 0.08 /* not in one plane with the net and the post */, X = (i: number): number => x0 + ((TIP_X - x0) * i) / n, mix = (a: number, b: number, i: number, straight = 0.12): number => a + (b - a) * Math.max(0, (i / n - straight) / (1 - straight)); // room for those who come over the top of the post at full speed
  const L = (i: number): V3 => [X(i), sillY(X(i)), mix(LIFT.z - LIFT.half, -54, i)], R = (i: number): V3 => [X(i), sillY(X(i)), mix(POST.z + POST.w / 2 + 0.3, -46, i, 0.24)], top = G.shape(), under = G.shape(), d = (p: V3): V3 => [p[0], p[1] - 0.8, p[2]];
  for (let i = 0; i < n; i++) { G.quad(top, L(i), L(i + 1), R(i + 1), R(i)); G.quad(under, d(R(i)), d(R(i + 1)), d(L(i + 1)), d(L(i))); G.quad(under, R(i), R(i + 1), d(R(i + 1)), d(R(i))); G.quad(under, d(L(i)), d(L(i + 1)), L(i + 1), L(i)); } G.quad(under, d(L(0)), L(0), R(0), d(R(0)));
  k.add(top, { mat: 'planks', world: true }); k.add(under, { mat: 'plankEnd' }); const line = (f: (i: number) => V3): V3[] => Array.from({ length: n / 2 + 1 }, (_, i) => f(Math.min(n, i * 2 + (i * 2 > n - 2 ? 1 : 0))));
  const roof = SILL + 9.4; screen(k, line(L), 5); screen(k, line(R).reverse(), 5);
  // under a canopy, or whoever leaps while the lift is still coming up goes over the fence and into the yard
  for (const f of [L, R]) for (let i = 0; i < n; i++) { const a = f(i), b = f(i + 1), Q: [V3, V3, V3, V3] = [a, b, [b[0], roof, b[2]], [a[0], roof, a[2]]]; k.quad(...Q, { mat: '', only: 'collision', surf: 'slick' }); k.quad(Q[3], Q[2], Q[1], Q[0], { mat: '', only: 'collision', surf: 'slick' }); }
  k.box(LIFT.x1 - TIP_X, 0.4, 28, { mat: '', only: 'collision', surf: 'slick', at: [(LIFT.x1 + TIP_X) / 2, roof, -47] });
  // whoever misses the post stays in the yard
  screen(k, [[36, LIFT.y, -30.4], [LIFT.x0, LIFT.y, POST.z + POST.w / 2 + 0.6], [LIFT.x0 - 1.6, LIFT.y, POST.z]], 5); screen(k, [[LIFT.x0 - 0.4, LIFT.y, POST.z - POST.w / 2], [LIFT.x0, LIFT.y, LIFT.z + LIFT.half]], 9);
  // the post: a scratching board as high as the lift
  const h = SILL - 6; k.box(1.6, h, POST.w, { mat: 'sisal', at: [POST.x - 0.72, 6, POST.z] }); for (const [z, w] of [[POST.z + POST.w / 2 + 0.2, 0.8], [POST.z - POST.w / 2 - 0.7, 1.6]]) k.box(2.4, h - 0.4, w, { mat: 'plankEnd', at: [POST.x - 0.8, 6, z], surf: 'scratch' }); // one can climb the frame as well, right up to the lift's net: whoever comes in crooked must not end up in a corner
}

/** The crane's arm the other way: board first, then steel, with a gate on the left where the first chute begins. */
export function boom(k: TrackKit, D: Plan, gate: [number, number]): void {
  const a = D.at; deck(k, D, 0, 14, { mat: 'boardroad', side: 'boardblue', thick: 0.5 }); deck(k, D, 14, a.jib + 2, { mat: 'steelroad', side: 'crane', curb: 'orange', open: [[-1, ...gate]] });
  fence(k, D, 0.4, gate[0] - 1, -1, 5); fence(k, D, 0.4, a.jib + 4, 1, 5);
  k.add(G.sweep(D.frames(0, a.jib + 20, 4), [[2, -8], [12, -8], [17, -4]]), { mat: 'net' }); k.add(G.sweep(D.frames(a.jib + 20, a.p1b - 16, 4), [[-2, -8], [12, -8], [17, -4]]), { mat: 'net' });
}

/** Corner and slide at the end: the old curve round the crane, then cement. */
export function cement(k: TrackKit, D: Plan, F: Plan, rimIn: number, join: number): void {
  const a = D.at, ground = (): number => -0.8; deck(k, D, rimIn, a.h1, { mat: 'planks', side: 'plankEnd', curb: 'orange', thick: 0.5 }); scaffolding(k, D, rimIn + 3, a.h1 - 1, { ground });
  trough(k, F, 0, F.at.lip, { open: [[0, -9, 1], [1, join - 31, join + 1]] }); trough(k, F, F.at.far, F.at.end - 3, { open: [[0, F.at.end - 5, 999]] }); lip(k, F, F.at.lip, F.at.far); scaffolding(k, F, 4, F.at.lip - 0.5, { ground }); scaffolding(k, F, F.at.far + 0.5, F.at.flat - 18, { ground });
}

/** A fence whose upper edge stays level while the road beside it goes down. */
export function curtain(k: TrackKit, P: Plan, s0: number, s1: number, side: -1 | 1, top: number, out: number): void {
  const F = P.frames(s0, s1), T = new Sticks(), at = (f: G.Frame, y: number): V3 => { const p = f.pos.clone().addScaledVector(f.right, side * (f.w + out)); return [p.x, y, p.z]; };
  k.add(G.sweep(F, (f): [number, number][] => { const x = side * (f.w + out), h = top - f.pos.y, r: [number, number][] = [[x, -0.6], [x, h], [x + side * 0.12, h], [x + side * 0.12, -0.6]]; return side > 0 ? r : r.reverse(); }), { mat: 'mesh' });
  for (let i = 0; i < F.length; i += 7) T.add(at(F[i], F[i].pos.y - 1), at(F[i], top), 0.2); T.line(F.map((f) => at(f, top)), 0.16); T.done(k, 'tube');
}

/** Where the front's road is interrupted, the posts and stripes stand on the other side now. */
export function gaps(k: TrackKit, D: Plan): void {
  const a = D.at; lip(k, D, a.gap1, a.gap0);
  // the wet cement runs right above the first one, and whoever leaps there bumps into it and drops: planks across
  k.add(G.sweep(D.frames(a.gap3 - 1.6, a.gap2 + 1.6), [[-3.6, 0.03], [3.6, 0.03], [3.6, -0.45], [-3.6, -0.45], [-3.6, 0.03]], { caps: true }), { mat: 'planks', surf: 'road' });
}

/** Mesh wherever the way down would be shorter without the road. */
export function guards(k: TrackKit, D: Plan): void {
  const a = D.at; screen(k, arcPoints(P1, H.q1, 0, 25.6, 92, 198, 9), 4.4); screen(k, arcPoints(P1, H.q1, 0, 25.6, 226, 286, 9), 3); fence(k, D, a.h1e + 3, a.h1e + 34, 1, 9); /* well behind the first planks: its end stood in the mouth of the third chute */ fence(k, D, a.h1e + 10, a.h1 - 6, -1, 4.2); fence(k, D, a.p1b + 21, a.p2b + 8, -1, 5); fence(k, D, a.p1b + 25, a.p2b + 4, 1, 5);
  // the parting of bridge and girder: boards in the fork, mesh across its end
  const nose: V3[] = [[-55.6, 83.9, 18.6], [-52, 83.9, 18.9], [-47.6, 83.9, 20.9], [-46.4, 83.9, 13.6], [-50.5, 83.9, 16.2]], fork = G.shape(); for (const i of [2, 3]) G.quad(fork, nose[0], nose[i - 1], nose[i], nose[i + 1]); k.add(fork, { mat: 'planks', world: true, surf: 'road' }); screen(k, [nose[2], nose[3]], 4.4);
  screen(k, arcPoints(P3, H.p3, 0, 29.4, 150, 204, 8), 8);
  // where the chute runs out beside the round storey: boards in the corner, and mesh as far as the bay of the mice
  k.quad([-49, H.p1 - 0.03, -24], [-62.4, H.p1 - 0.03, -23.9], [-59, H.p1 - 0.03, -17], [-49, H.p1 - 0.03, -17], { mat: 'planks', world: true, surf: 'road' }); screen(k, [[-49, H.p1, -23.8], [-59, H.p1, -23.8]], 4);
}
