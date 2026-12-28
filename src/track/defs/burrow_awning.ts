// BACKYARD BURROW and ANT MISBEHAVIN': the awning at the end of the ants' tube. Whoever has run up the wall and along the ceiling used to come off the end of it upside down, seven metres up and straight on, while the
// road bends away. Now the ceiling goes on: it dips, rolls over the outside of the bend, and is the road by the time it gets there. Nobody is set upright in mid-air.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { clamp, lerp, smooth, clamp01 } from '../../core/math.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import { toRot } from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { flat } from './burrow_look.ts';
import { NURSERY, PANTRY, TUBE } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';

const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), A = (p: Vector3): V3 => [p.x, p.y, p.z];
/** How long the line down its middle is, and in how many steps it is built. */
const LEN = 56, N = 40, DS = LEN / N;
/**
 * That line is the way a cat takes who does not steer at all: it only ever bends towards the cat's own up. `bend` = how sharply, `roll` = how fast up turns round the line (both per unit, at even distances along it).
 * The numbers were searched for, not chosen: with them one arrives on the road, two to the outside of its middle, on the level, upright and looking along it. Another lane or tube needs others.
 */
const LINES = {
  back: { bend: [0.03653, 0.03299, 0.03105, 0.07535, 0.04284, -0.00014], roll: [0.02886, -0.03179, -0.07297, -0.0745, -0.0498, 0.02154] },
  front: { bend: [0.04757, 0.0214, 0.03573, 0.07516, 0.03015, 0.00094], roll: [-0.01246, 0.04159, 0.06984, 0.0709, 0.03656, -0.01439] },
};
/** How deep it goes into the road, so that nobody trips over where it begins; and how much further its outer wall goes on beside it. */
const SUNK = 0.12, WAKE = { back: 32, front: 20 };
/** Where the arrows on it are, and for how many seconds they push. High up, or whoever only takes the bend too wide would get one as well, and shoot across the road. */
const ARROWS: [number, number][] = [[8, 1.35], [20, 1.7]];
const step = (a: number, b: number, x: number): number => smooth(clamp01((x - a) / (b - a)));
const even = (a: number[], u: number): number => { const x = clamp(u, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)); return lerp(a[i], a[i + 1], smooth(x - i)); };
/** A place on the lane between two of its frames, and its level right hand. */
function on(L: Lane, s: number): { p: Vector3; r: Vector3; t: Vector3 } { const F = L.F, x = clamp(s / (F[1].s - F[0].s), 0, F.length - 1), i = Math.min(F.length - 2, Math.floor(x)), k = x - i, a = F[i], b = F[i + 1]; return { p: a.pos.clone().lerp(b.pos, k), r: a.right.clone().lerp(b.right, k).setY(0).normalize(), t: a.tan.clone().lerp(b.tan, k).normalize() }; }

export interface Awning {
  /** How long it is, and how much further its outer wall goes on. */ len: number; wake: number; /** From the middle line to the free edge. */ free(s: number): number;
  /** A point on it: `s` along the middle line, `a` across it (+ = down towards the road, - = towards the free edge), `lift` off the surface. */
  at(s: number, a?: number, lift?: number): { at: V3; rot: V3; up: V3 };
  /** Its middle line as part of a route; `low`: that much nearer to the road, once it is past the bend. */ nodes(o?: { from?: number; to?: number; every?: number; w?: number; low?: number }): RouteNode[];
}
/** `back`: at the nursery's end, for those who run up from the pantry. Otherwise at the pantry's. */
export function awning(k: TrackKit, back: boolean): Awning {
  const L = back ? NURSERY : PANTRY, wake = WAKE[back ? 'back' : 'front'], a = new Vector3(...TUBE.a), b = new Vector3(...TUBE.b), end = back ? a : b, dir = end.clone().sub(back ? b : a).normalize(), up0 = UP.clone().addScaledVector(dir, -dir.y).normalize(), R = TUBE.r, { bend, roll } = LINES[back ? 'back' : 'front'];
  // the middle line
  const p = end.clone().addScaledVector(up0, R), t = dir.clone(), n = up0.clone().negate(), P: { p: Vector3; t: Vector3; n: Vector3 }[] = [{ p: p.clone(), t: t.clone(), n: n.clone() }], h = 0.35, side = new Vector3(), was = new Vector3();
  for (let i = 1; i <= Math.round(LEN / h); i++) { const u = ((i - 0.5) * h) / LEN, c = even(bend, u), w = even(roll, u); side.crossVectors(t, n); was.copy(t); t.addScaledVector(n, c * h).normalize(); n.addScaledVector(was, -c * h).addScaledVector(side, w * h); n.addScaledVector(t, -n.dot(t)).normalize(); p.addScaledVector(was.add(t), h / 2); if (i % 4 === 0) P.push({ p: p.clone(), t: t.clone(), n: n.clone() }); }
  // across it: upright cuts at right angles to the road, each a piece of a ring that lies on the road's outer half and holds the line. `turn` = how far round the ring the line is (0 = on the road, 180 = overhead).
  // Beyond the line, towards the free edge, the ring gets narrower the further on one is, so that what is left of the awning in the end leans over like a wave and sends down whoever still runs along the wall
  let lane = back ? L.len : 0; const cut = P.map((q, i) => {
    let lo = lane - 7, hi = lane + 7; const ahead = (s: number): number => { const f = on(L, s); return q.p.clone().sub(f.p).setY(0).dot(f.t); }; for (let m = 0; m < 24; m++) { const mid = (lo + hi) / 2; if (ahead(mid) > 0) lo = mid; else hi = mid; } lane = clamp((lo + hi) / 2, 0, L.len);
    const f = on(L, lane), s = i * DS, d = q.p.clone().sub(f.p).dot(f.r), h = q.p.y - f.p.y, flat = step(42, LEN, s); let turn = Math.atan2(-q.n.dot(f.r), q.n.y); if (turn < -1.5) turn += 2 * Math.PI; turn = Math.max(0, turn);
    const r = clamp((h + SUNK) / Math.max(1e-3, 1 - Math.cos(turn)), 6.5, 26); return { s, f, d, y: lerp(h, -SUNK, flat), turn: turn * (1 - flat), r, tight: lerp(r, 6.5, step(22, 40, s)), free: lerp(13, 9.6, step(26, 46, s)), flat };
  });
  // and on along the outside of the bend, lower and lower, until it is the kerb
  const last = cut[cut.length - 1], more = Math.round(wake / DS); for (let i = 1; i <= more; i++) { const u = i / more; cut.push({ s: LEN + i * DS, f: on(L, lane + (back ? -1 : 1) * i * DS), d: lerp(last.d, 7.2, smooth(u * 1.2)), y: -SUNK - 0.5 * step(0.8, 1, u), turn: 0, r: 26, tight: 6.5, free: lerp(last.free, 2.4, u), flat: 1 }); }
  const O = new Vector3().crossVectors(UP, dir).normalize().multiplyScalar(back ? 1 : -1); // the outside of the bend, at the tube's own end
  const point = (i: number, a: number): Vector3 => {
    const c = cut[i], r = a < 0 ? c.tight : c.r, w = c.turn - a / r; let d: number, y: number;
    if (w >= 0) { d = c.d + r * (Math.sin(w) - Math.sin(c.turn)); y = c.y + r * (Math.cos(c.turn) - Math.cos(w)); } else { d = c.d - r * Math.sin(c.turn) + r * w; y = c.y + r * (Math.cos(c.turn) - 1); y = lerp(y, Math.min(y, -SUNK), smooth(clamp01((-w * r) / 4))); }
    if (a > 0) y = lerp(y, -SUNK, c.flat); if (w < 0.12) y -= 0.7 * smooth(clamp01((0.12 - w) * r / 5)); const v = c.f.p.clone().addScaledVector(c.f.r, d).addScaledVector(UP, y);
    if (c.s < 5) { const e = end.clone().addScaledVector(dir, c.s).addScaledVector(up0, -Math.cos(w) * R).addScaledVector(O, Math.sin(w) * R); v.lerpVectors(e, v, smooth(c.s / 5)); } return v;
  };
  // from the free edge (j = 0) to the road
  const M = 28, across = (i: number, j: number): number => { const c = cut[i]; return lerp(-c.free, c.turn * c.r + 4, j / M); }, rows = cut.map((_, i) => Array.from({ length: M + 1 }, (_, j) => point(i, across(i, j))));
  const get = (i: number, j: number): Vector3 => rows[clamp(i, 0, rows.length - 1)][clamp(j, 0, M)], x = new Vector3(), z = new Vector3(), norms = rows.map((r, i) => r.map((_, j) => { x.subVectors(get(i, j + 1), get(i, j - 1)); z.subVectors(get(i + 1, j), get(i - 1, j)); return (back ? new Vector3().crossVectors(x, z) : new Vector3().crossVectors(z, x)).normalize(); }));
  const sheet = (lift: number, inside: boolean): G.Shape => { const S = G.shape(); rows.forEach((r, i) => { const c = cut[i]; r.forEach((v, j) => { const m = norms[i][j], q = inside ? 1 : -1; G.vert(S, v.x + m.x * lift, v.y + m.y * lift, v.z + m.z * lift, m.x * q, m.y * q, m.z * q, (back ? -1 : 1) * ((Math.PI - c.turn) * R + across(i, j)), back ? -c.s : 100.2 + c.s); }); });
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j, e = q + M + 1; if (back === inside) S.i.push(q, q + 1, e + 1, q, e + 1, e); else S.i.push(q, e + 1, q + 1, q, e, e + 1); } return S; };
  k.add(sheet(0, true), { mat: 'tube', surf: 'sticky' }); k.add(sheet(-0.7, false), { mat: 'amber', surf: 'slick' });
  // the free edge is a root, thick enough that nobody claws his way over it: it grows out of the wall (whoever comes along there must not run into the end of it) and at last goes into the ground beside the kerb
  const t0 = (i: number): Vector3 => rows[Math.min(n0, i + 1)][4].clone().sub(rows[Math.max(0, i - 1)][4]).normalize(), thick = (u: number): number => lerp(0.2, 1.6, step(0.02, 0.17, u)) - 0.85 * u, n0 = rows.length - 1; k.tube(rows.map((r, i) => A(r[0].clone().addScaledVector(norms[i][0], thick(i / n0) * 1.1 - 0.15))).filter((_, i) => i % 2 === 0 || i === n0), thick, { mat: 'root', sides: 9, step: 1.4, surf: 'slick' });
  k.deco(() => { // more roots hold it from outside, and leaves hang over the edge
    for (const [s, r] of [[7, 0.55], [21, 0.7], [35, 0.6], [49, 0.5], [63, 0.4]]) { const i = Math.round(s / DS); if (i < rows.length - 4) k.tube(rows[i].slice(1, Math.round(M * 0.72)).map((v, j) => A(v.clone().addScaledVector(norms[i][1 + j], -0.75 - r).addScaledVector(t0(i), 0.9 * Math.sin(j * 0.45 + s)))), (u) => r * (1.1 - 0.5 * u), { mat: 'root', sides: 6, step: 1.8 }); }
    for (let i = 3, q = 0; i < rows.length - 3; i += 2, q++) { const m = norms[i][0], v = rows[i][0].clone().addScaledVector(m, thick(i / n0) * 1.6), w = 0.8 + 0.5 * ((q * 7) % 5) / 4, yaw = (Math.atan2(m.x, m.z) / RAD) + ((q * 53) % 70) - 35; k.ball(1, { ...flat(['#7cc24a', '#5fa83c', '#9ad05a'][q % 3], [v.x, v.y - 0.1, v.z], { rot: [28 + ((q * 31) % 40), yaw, 0], scale: [0.72 * w, 0.12, 1.5 * w] }), seg: 9 }); }
  });
  // whoever leaps off it, or off the very end of the tube, comes down on it again and not on the road seven metres below
  const axis = cut.filter((c) => c.s <= 30).filter((_, i) => i % 3 === 0).map((c) => k.toWorld(A(c.f.p.clone().addScaledVector(c.f.r, c.d - c.r * Math.sin(c.turn)).addScaledVector(UP, c.y + c.r * Math.cos(c.turn))))), far = 31, zs = back ? 1 : -1; k.zone('gravity', [end.x + 4, end.y + 5.4, end.z + (zs * far) / 2 - zs * 0.75], [20, 14, far], { axis, out: true });
  const at = (s: number, a = 0, lift = 0): { at: V3; rot: V3; up: V3 } => { const u = clamp(s / DS, 0, cut.length - 1.001), i = Math.floor(u), f = u - i, v = point(i, a).lerp(point(i + 1, a), f), e = 0.6, ta = point(i + 1, a).sub(point(i, a)).normalize(), ac = point(i, a + e).lerp(point(i + 1, a + e), f).sub(v), up = (back ? new Vector3().crossVectors(ac, ta) : new Vector3().crossVectors(ta, ac)).normalize(); v.addScaledVector(up, lift); return { at: A(v), up: A(up), rot: toRot(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(up, ta), up, ta))) }; };
  // arrows: the way down is ten longer than the road below, and that has to be worth something
  for (const [s, power] of ARROWS) { const S = G.shape(), n = 6, m = 6; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const q = at(s - 5 + (10 * j) / m, (i / n - 0.5) * 5.4, 0.12); G.vert(S, ...q.at, ...q.up, (back ? 1 : -1) * (i / n - 0.5) * 5.4, (10 * j) / m); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i, e = q + n + 1; if (back) S.i.push(q, q + 1, e + 1, q, e + 1, e); else S.i.push(q, e + 1, q + 1, q, e, e + 1); } k.add(S, { mat: 'boost', surf: { type: 'boost', power } }); }
  return { len: LEN, wake, free: (s) => cut[clamp(Math.round(s / DS), 0, cut.length - 1)].free, at, nodes: ({ from = 0, to = LEN, every = 7, w = 3.4, low = 0 } = {}) => { const c = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: c + 1 }, (_, i) => { const s = from + ((to - from) * i) / c, q = at(s, low * step(10, 30, s)); return { p: q.at, up: q.up, w }; }); } };
}
