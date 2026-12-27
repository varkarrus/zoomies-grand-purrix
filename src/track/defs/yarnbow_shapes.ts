// Drawing tools for Yarnbow Road: a pen that lays out the plan, smooth height curves, and the knitted ribbon everything runs on.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { RouteNode, SurfSpec, SurfType, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';

const RAD = Math.PI / 180;
export const sin = (d: number): number => Math.sin(d * RAD), cos = (d: number): number => Math.cos(d * RAD);
export const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** 0..1 with soft ends. */
export const ease = (x: number): number => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
/** 0..1 that starts and stops softly over the share `e` at either end and runs evenly between. */
export const glide = (x: number, e = 0.25): number => { x = clamp(x, 0, 1); const v = 1 / (1 - e); return x < e ? (v * x * x) / (2 * e) : x > 1 - e ? 1 - (v * (1 - x) ** 2) / (2 * e) : v * (x - e / 2); };
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** A smooth curve through [distance, value] keys that never overshoots them. */
export function keys(K: [number, number][]): (s: number) => number {
  const n = K.length, d = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])); const m = K.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (s) => { if (s <= K[0][0]) return K[0][1]; if (s >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (s > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (s - K[i][0]) / h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * K[i][1] + (w - 2 * u + t) * h * m[i] + (-2 * w + 3 * u) * K[i + 1][1] + (w - u) * h * m[i + 1]; };
}

export interface Spot { x: number; z: number; yaw: number; s: number }
/** Walks over the map like a turtle and remembers where it was. */
export class Pen {
  readonly spots: Spot[] = []; x: number; z: number; yaw: number; s = 0;
  constructor(x: number, z: number, yaw: number) { this.x = x; this.z = z; this.yaw = yaw; this.mark(); }
  private mark(): void { this.spots.push({ x: this.x, z: this.z, yaw: this.yaw, s: this.s }); }
  private step(l: number, yaw: number): void { this.x += Math.sin(yaw * RAD) * l; this.z += Math.cos(yaw * RAD) * l; }
  line(l: number, every = 7): this { const n = Math.max(1, Math.round(l / every)); for (let i = 0; i < n; i++) { this.step(l / n, this.yaw); this.s += l / n; this.mark(); } return this; }
  /** Bend of radius R through `deg` degrees: positive turns right. */
  arc(R: number, deg: number, every = 5): this { const L = Math.abs(deg) * RAD * R, n = Math.max(1, Math.round(L / every)), a = deg / n; for (let i = 0; i < n; i++) { this.step(2 * R * Math.sin((Math.abs(a) * RAD) / 2), this.yaw - a / 2); this.yaw -= a; this.s += L / n; this.mark(); } return this; }
  /** A hop to the left without any length: loops and other places that drift sideways. */
  shift(left: number): this { this.x += Math.cos(this.yaw * RAD) * left; this.z -= Math.sin(this.yaw * RAD) * left; this.s += 0.01; this.mark(); return this; }
  /** Position and heading at a distance. */
  at(s: number): Spot { const P = this.spots; let i = 0; while (i < P.length - 2 && P[i + 1].s < s) i++; const a = P[i], b = P[i + 1], t = clamp((s - a.s) / (b.s - a.s), 0, 1); let d = b.yaw - a.yaw; d -= Math.round(d / 360) * 360; const yaw = a.yaw + d * t; // along the arc, not the chord
    const u = d * RAD, k = Math.abs(u) < 1e-4 ? 0 : 1; if (!k) return { x: mix(a.x, b.x, t), z: mix(a.z, b.z, t), yaw, s }; const R = (b.s - a.s) / u, y0 = a.yaw * RAD, y1 = yaw * RAD; return { x: a.x + R * (-Math.cos(y1) + Math.cos(y0)), z: a.z + R * (Math.sin(y1) - Math.sin(y0)), yaw, s }; }
}

export interface Pt { p: V3; w?: number; bank?: number; up?: V3 }
export interface Course { frames: Frame[]; length: number; at(s: number): Frame; nodes(from: number, to: number, every: number, extra?: Partial<RouteNode>): RouteNode[] }

/** Wraps frames so that routes, pads and props can be placed by distance. */
export function course(frames: Frame[]): Course {
  const length = frames[frames.length - 1].s, step = frames[1].s - frames[0].s; const at = (s: number): Frame => frames[clamp(Math.round(s / step), 0, frames.length - 1)];
  return { frames, length, at, nodes: (from, to, every, extra = {}) => { const n = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: n + 1 }, (_, i) => { const f = at(from + ((to - from) * i) / n); return { p: [f.pos.x, f.pos.y, f.pos.z] as V3, w: f.w, ...(f.up.y < 0.98 ? { up: [f.up.x, f.up.y, f.up.z] as V3 } : {}), ...extra }; }); } };
}
/** World coordinates of something `f` ahead, `l` to the left and `u` above a spot on the plan. */
export const from = (q: Spot, y: number, f: number, l: number, u: number): V3 => [q.x + Math.sin(q.yaw * RAD) * f + Math.cos(q.yaw * RAD) * l, y + u, q.z + Math.cos(q.yaw * RAD) * f - Math.sin(q.yaw * RAD) * l];
/** The same for directions. */
export const turn = (q: Spot, f: number, l: number, u: number): V3 => [Math.sin(q.yaw * RAD) * f + Math.cos(q.yaw * RAD) * l, u, Math.cos(q.yaw * RAD) * f - Math.sin(q.yaw * RAD) * l];
/** A point beside / above a frame: `side` to the right, `lift` along the road's own up. */
export const off = (f: Frame, side: number, lift = 0): V3 => [f.pos.x + f.right.x * side + f.up.x * lift, f.pos.y + f.right.y * side + f.up.y * lift, f.pos.z + f.right.z * side + f.up.z * lift];
/** [pitch, yaw, roll] that lays a box flat on the road at a frame. */
export function lie(f: Frame): V3 { const yaw = Math.atan2(f.tan.x, f.tan.z), pitch = -Math.asin(clamp(f.tan.y, -1, 1)), r0x = -Math.cos(yaw), r0z = Math.sin(yaw); const roll = Math.atan2(-f.right.y / Math.max(0.05, Math.cos(pitch)), f.right.x * r0x + f.right.z * r0z); return [pitch / RAD, yaw / RAD, roll / RAD]; }

/** [pitch, yaw, roll] of a thing whose +Y points along `up` and whose +Z looks as nearly as possible along `front`. */
export function stand(up: Vector3, front: Vector3): V3 { const y = up.clone().normalize(), z = front.clone().addScaledVector(y, -front.dot(y)).normalize(), x = new Vector3().crossVectors(y, z), e = new Euler().setFromQuaternion(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z)), 'YXZ'); return [e.x / RAD, e.y / RAD, e.z / RAD]; }

export interface RibbonOptions {
  mat: string; under: string; cord?: string | null; cordR?: number;
  surf?: SurfType | SurfSpec; step?: number; thick?: number;
  /** Which of the seven bands (0 = red on the left): the whole rainbow if left out. */
  band?: number;
  /** Stitch columns when a single band is used (each repeats the band's three stitches). */
  repeat?: number;
  tint?: number; solid?: boolean;
  /** Draws the first row of stitches this much lower: where a piece begins under the end of another one. Paws do not notice. */
  tuck?: number;
  /** Which ends are seen: a road that goes on in another piece must not show an edge there. Default both. */
  ends?: 'both' | 'start' | 'end' | 'none';
}

/** A knitted road: rainbow (or one colour of it) on top, purl side underneath, a round cord along each edge. Collides as a flat ribbon. */
export function ribbon(k: TrackKit, pts: Pt[], o: RibbonOptions): Course {
  const F = G.curve(pts, { step: o.step ?? 1.5 }); knit(k, F, o); return course(F);
}

/**
 * Evenly spaced frames straight from a formula. Wide roads need this: interpolating banking and width between points leaves waves along the edges.
 * `up` may turn all the way over (loops); otherwise `bank` leans the road, positive to the right.
 */
export function frames(fn: (u: number) => Pt, a: number, b: number, step = 1.5): Frame[] {
  const n = Math.max(8, Math.ceil(Math.abs(b - a) / 0.25)), U: number[] = [], L = [0]; let q: V3 | null = null; for (let i = 0; i <= n; i++) { const u = mix(a, b, i / n), p = fn(u).p; if (q) L.push(L[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); U.push(u); q = p; }
  const m = Math.max(2, Math.round(L[n] / step)), h = 0.05 * Math.sign(b - a), F: Frame[] = []; let j = 0;
  for (let i = 0; i <= m; i++) {
    const s = (L[n] * i) / m; while (j < n - 1 && L[j + 1] < s) j++; const u = mix(U[j], U[j + 1], clamp((s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]), 0, 1)), c = fn(u), p0 = fn(u - h).p, p1 = fn(u + h).p;
    const tan = new Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize(), up = new Vector3(...(c.up ?? [0, 1, 0])), right = new Vector3().crossVectors(tan, up).normalize(); up.crossVectors(right, tan).normalize(); if (c.bank) { up.applyAxisAngle(tan, c.bank * RAD); right.applyAxisAngle(tan, c.bank * RAD); }
    F.push({ pos: new Vector3(...c.p), tan, up, right, s, w: c.w ?? 5 });
  }
  return F;
}
/** A ribbon along a formula. */
export function path(k: TrackKit, fn: (u: number) => Pt, a: number, b: number, o: RibbonOptions): Course { const F = frames(fn, a, b, o.step ?? 1.5); knit(k, F, o); return course(F); }

/** Stitches of the rainbow road so far: every piece goes on counting where the one before ended, so the lights that run along it never jump at a joint. */
export const count = { v: 0 };
/** Edges of the road that stars can sit on, and what is rolled up or stands on an edge, so that no star sits there. */
const edges: { F: Frame[]; V: number[] }[] = [];
export const rolled: V3[] = [], bare: [V3, number][] = []; // `bare`: places with something better to look at, and how far that reaches
export function restart(): void { count.v = 0; edges.length = 0; rolled.length = 0; bare.length = 0; }

/** The wrong side of the road is a calm purple. A single strand is its own colour on both sides, only deeper: whoever runs below has to see which one is passing over. */
export const PURL = '#7650cf'; const BACK = ['#d63a50', '#ea7420', '#e0ac20', '#37a552', '#1f8fd6', '#4a55dc', '#ab46cc'] as const;

/** The same for ready-made frames. */
export function knit(k: TrackKit, F: Frame[], o: RibbonOptions): void {
  const th = o.thick ?? 0.7, rep = o.band === undefined ? 7 : o.repeat ?? 3, surf = o.surf ?? 'road', TILE = 14;
  // top: one column per band, so that the texture never swims when the road changes its width; rows stretch with it, like loosened knitting
  const top = G.sweep(F, (f) => Array.from({ length: rep + 1 }, (_, i): [number, number] => [-f.w + (2 * f.w * i) / rep, f === F[0] ? -(o.tuck ?? 0) : 0]), { smooth: true }); let v = o.mat === 'rainbow' ? count.v : 0; const V = [v]; for (let i = 1; i < F.length; i++) { const w = o.band === undefined ? F[i].w / 8 : (F[i].w * 7) / rep / 8; v += (F[i].s - F[i - 1].s) / clamp(w, 0.6, 2.2); V.push(v); } if (o.mat === 'rainbow' && o.band === undefined) count.v = v; if (o.band === undefined && o.cord === undefined && o.surf !== 'ramp') edges.push({ F, V });
  const n = F.length; for (let c = 0; c < rep; c++) for (let i = 0; i < n; i++) { const b = c * n * 2 + i * 2, u0 = o.band === undefined ? c / 7 : o.band / 7, e = o.band === undefined ? 0.004 : 0.011; top.uv[b * 2] = (u0 + e) * TILE; top.uv[b * 2 + 1] = V[i]; top.uv[b * 2 + 2] = (u0 + 1 / 7 - e) * TILE; top.uv[b * 2 + 3] = V[i]; }
  k.add(top, { mat: o.mat, only: 'visual', id: 0.31, tint: o.tint });
  if (o.solid !== false) k.add(G.sweep(F, (f) => [-1, -0.5, 0, 0.5, 1].map((x): [number, number] => [x * f.w, 0])), { mat: '', only: 'collision', surf }); // several columns: a twisting road must not have kinks
  // underside and edges
  const back = G.sweep(F, (f) => [[f.w, -0.02], [f.w - 0.25, -th], [-f.w + 0.25, -th], [-f.w, -0.02]]); const wrong = o.band === undefined ? PURL : BACK[o.band]; k.add(back, { mat: o.under, tint: wrong, id: 0.36, surf: 'slick', solid: o.solid });
  const E = o.ends ?? 'both', cap = G.shape(); if (E === 'both' || E === 'start') G.quad(cap, off(F[0], F[0].w - 0.25, -th), off(F[0], -F[0].w + 0.25, -th), off(F[0], -F[0].w, -0.02), off(F[0], F[0].w, -0.02)); if (E === 'both' || E === 'end') { const f = F[n - 1]; G.quad(cap, off(f, -f.w + 0.25, -th), off(f, f.w - 0.25, -th), off(f, f.w, -0.02), off(f, -f.w, -0.02)); } if (cap.i.length) k.add(cap, { mat: o.under, tint: wrong, id: 0.36, solid: false });
  if (o.cord !== null) { const r = o.cordR ?? 0.34; for (const q of [-1, 1]) k.add(G.sweep(F, (f) => Array.from({ length: 8 }, (_, i): [number, number] => { const a = -(i / 7) * Math.PI * 2; return [q * (f.w + r * 0.35) + Math.cos(a) * r, -0.08 + Math.sin(a) * r]; }), { smooth: true, caps: E === 'both' }), { mat: o.cord ?? 'cord', only: 'visual', id: 0.52 }); }
}

/** The same place for somebody who comes the other way. */
export const flip = (f: Frame): Frame => ({ ...f, tan: f.tan.clone().negate(), right: f.right.clone().negate() });
/** Glowing arrows lying on the road at distance `s` of a course; `back`: for those who run towards its beginning. */
export function pad(k: TrackKit, c: Course, s: number, side: number, o: { w?: number; l?: number; power?: number; back?: boolean } = {}): void { const f = c.at(s); k.boostPad(off(f, side, 0.08), lie(o.back ? flip(f) : f), { w: o.w ?? 4, l: o.l ?? 6, power: o.power }); }

/** Round bar beside a course (its own up, so it never twists). */
export function along(k: TrackKit, F: Frame[], side: (f: Frame) => number, lift: number, r: number, mat: string, tint?: string): void { k.add(G.sweep(F, (f) => Array.from({ length: 7 }, (_, i): [number, number] => { const a = -(i / 6) * Math.PI * 2; return [side(f) + Math.cos(a) * r, lift + Math.sin(a) * r]; }), { smooth: true, caps: true }), { mat, only: 'visual', tint }); }

/**
 * A rolled hem: the edge of a course curls up into a kerb between two distances and lies down again, within `up` and `down` units (0 = it begins or ends inside something else).
 * `side` 1 = right, -1 = left. For the few places where everybody is carried the same way. Like a crash barrier it comes in from outside, so that nobody meets its end head-on.
 */
export function hem(k: TrackKit, c: Course, a: number, b: number, side: 1 | -1, tint: string, { r = 0.8, up = 10, down = 10, flare = 0.9 } = {}): void {
  const n = Math.max(6, Math.round((b - a) / 3)), lift = (s: number): number => mix(-r - 0.2, 0.35, Math.min(up ? ease((s - a) / up) : 1, down ? ease((b - s) / down) : 1)), out = (s: number): number => (up ? flare * (1 - ease((s - a) / up)) : 0);
  const P = Array.from({ length: n + 1 }, (_, i): V3 => { const s = mix(a, b, i / n), f = c.at(s); return off(f, side * (f.w + r / 2 + out(s)), lift(s)); }); rolled.push(...P);
  k.tube(P, (t) => r * mix(0.35, 1, ease(Math.min(up ? t * (b - a) : 9, down ? (1 - t) * (b - a) : 9) / 4)), { mat: 'strand', tint, sides: 9, solid: false }); for (const [e, p] of [[up, P[0]], [down, P[n]]] as [number, V3][]) if (e > 3) k.ball(r * 1.15, { mat: 'strand', tint, at: p, seg: 10, solid: false }); // each end is finished off with a pompom
  kerb(k, c.frames.filter((f) => f.s >= a && f.s <= b), side, (f) => side * (f.w + 0.1 - r / 2 + out(f.s)), (f) => lift(f.s) + r + 0.1);
}
/** What cats feel of it: an upright strip without a top. A round top would be a ledge, and whoever ran into it head-on would haul himself over it, out into space. */
export function kerb(k: TrackKit, F: Frame[], side: 1 | -1, x: (f: Frame) => number, top: (f: Frame) => number): void {
  k.add(G.sweep(F, (f) => { const lo: [number, number] = [x(f), -0.5], hi: [number, number] = [x(f), Math.max(-0.4, top(f))]; return side > 0 ? [lo, hi] : [hi, lo]; }), { mat: '', only: 'collision', surf: 'slick' });
}

/**
 * Wool between two neighbouring courses (`l` on the left), from edge to edge, up to `high(t)` above the lower one: nobody slides under the edge of the other and falls through a gap no wider than a paw.
 * Two sheets back to back, because it is seen and felt from both sides.
 */
export function web(k: TrackKit, l: Course, r: Course, high: (t: number) => number, tint: string): void {
  const n = Math.round(l.length / 1.5), s = G.shape(), row = Array.from({ length: n + 1 }, (_, i): [V3, V3] => {
    const t = i / n, f = l.at(t * l.length), g = r.at(t * r.length), a = off(f, f.w - 0.05, -0.08), b = off(g, -g.w + 0.05, -0.08), d = a[1] - b[1], q = Math.min(1, high(t) / Math.max(0.01, Math.abs(d))), m = (x: V3, y: V3): V3 => [mix(x[0], y[0], q), mix(x[1], y[1], q), mix(x[2], y[2], q)]; return d > 0 ? [m(b, a), b] : [a, m(a, b)]; });
  for (let i = 0; i < n; i++) { const [a, b] = row[i], [d, c] = row[i + 1]; G.quad(s, a, b, c, d); G.quad(s, b, a, d, c); } k.add(s, { mat: 'strand', tint, surf: 'slick' });
}

/** Joins formulas end to end; every piece runs from t = 0 to 1 and is about `len` long. */
export function chain(pieces: { len: number; fn: (t: number) => Pt }[]): { fn: (u: number) => Pt; length: number } {
  const length = pieces.reduce((n, p) => n + p.len, 0); return { length, fn: (u) => { let i = 0; while (i < pieces.length - 1 && u > pieces[i].len) u -= pieces[i++].len; return pieces[i].fn(clamp(u / pieces[i].len, 0, 1)); } };
}

/** Another way through, collected while the places are built and handed to the kit at the end. */
export type Alt = { name: string; from: string; to: string; weight: number; skill?: number; needs?: 'feather'; when?: 'early' | 'final'; settle?: number; nodes: RouteNode[] };
/** Points of a flight, so that the line in the air is where the cats are: `rise` above the straight connection. */
export function arc(a: V3, b: V3, rise: number, n: number, w = 4): RouteNode[] { return Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1); return { p: [mix(a[0], b[0], t), mix(a[1], b[1], t) + rise * 4 * t * (1 - t), mix(a[2], b[2], t)] as V3, w, air: true }; }); }
/** The racing line keeps away from the edges: there is no railing. */
export const slim = (n: RouteNode[], by: number): RouteNode[] => { for (const q of n) q.w = Math.max(2.2, (q.w ?? 5) - by); return n; };
/** Kibble along a course, floating above the road's own up, so also upside down in a loop. */
export const crumbs = (k: TrackKit, c: Course, a: number, b: number, n: number, side = 0): void => { k.kibble(Array.from({ length: Math.max(2, n) }, (_, i) => off(c.at(mix(a, b, i / (n - 1))), side, 0.9)), n, 0); };

/** A star with five points, a little fatter in the middle. `n` is where it looks, `u` where its first point shows, `v` how many stitches the lights have run when they reach it. */
export function star(s: G.Shape, c: Vector3, n: Vector3, u: Vector3, r: number, thick: number, v: number): void {
  const side = new Vector3().crossVectors(u, n).normalize(), up = new Vector3().crossVectors(n, side).normalize(), ring = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, q = i % 2 ? r * 0.47 : r; return c.clone().addScaledVector(side, Math.sin(a) * q).addScaledVector(up, Math.cos(a) * q); }), A = new Vector3(), B = new Vector3();
  for (const q of [1, -1]) { const m = c.clone().addScaledVector(n, q * thick); for (let i = 0; i < 10; i++) { const a = ring[q > 0 ? (i + 1) % 10 : i], b = ring[q > 0 ? i : (i + 1) % 10]; const N = A.subVectors(a, m).cross(B.subVectors(b, m)).normalize(); const t = [m, a, b].map((p) => G.vert(s, p.x, p.y, p.z, N.x, N.y, N.z, 0, v)); s.i.push(...t); } }
}
/** The piece of road nearest to a point: where things have to stand. */
export function ground(p: V3): Frame { let b = 1e9, r = edges[0].F[0]; for (const e of edges) for (const f of e.F) { const d = Math.hypot(f.pos.x - p[0], f.pos.y - p[1], f.pos.z - p[2]); if (d < b) { b = d; r = f; } } return r; }
/** Stars along both edges of the road. They flash when the arrow of light passes, so that a bend can be read long before anybody is in it. */
export function studs(k: TrackKit, alts: Alt[], every = 7.6): void {
  // no star where somebody leaves the road or comes back to it: the gap in the row also shows where that is
  const ways = alts.flatMap((a) => a.nodes.slice(1).map((n, i): [Vector3, Vector3] => [new Vector3(...a.nodes[i].p), new Vector3(...n.p)])), m0 = new Vector3(), m1 = new Vector3(), busy = (p: Vector3): boolean => ways.some(([a, b]) => { m0.subVectors(b, a); const t = clamp(m1.subVectors(p, a).dot(m0) / Math.max(1e-6, m0.lengthSq()), 0, 1); return m1.addScaledVector(m0, -t).lengthSq() < 7.3; });
  for (const { F, V } of edges) { const L = F[F.length - 1].s, n = Math.max(1, Math.round(L / every)); let s = G.shape(), m = 0;
    for (let j = 0; j < n; j++) { const f = F[clamp(Math.round(((j + 0.5) / n) * (F.length - 1)), 0, F.length - 1)], i = F.indexOf(f); for (const q of [-1, 1]) { if (f.w < 5 && q < 0) continue; /* the narrow inner ring runs close beside the wide one: two rows there would be a crowd */ const p = new Vector3(...off(f, q * (f.w + 0.25), 0.72)); if (rolled.some((r) => Math.hypot(r[0] - p.x, r[1] - p.y, r[2] - p.z) < 2.4) || busy(p) || bare.some(([c, r]) => Math.hypot(c[0] - p.x, c[1] - p.y, c[2] - p.z) < r)) continue; star(s, p, f.up.clone().multiplyScalar(0.55).addScaledVector(f.tan, -0.85).addScaledVector(f.right, -q * 0.25).normalize(), f.up, 0.92, 0.26, V[i]); m++; } if (m >= 12 || j === n - 1) { if (m) k.add(s, { mat: 'stud', only: 'visual' }); s = G.shape(); m = 0; } } }
}
