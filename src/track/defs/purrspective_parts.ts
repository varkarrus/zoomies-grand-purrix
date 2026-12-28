// What PURRSPECTIVE is made of: roads, sheets of paper, and a small vocabulary of dream architecture (everything has cat ears).
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { PASTELS } from './purrspective_look.ts';
import type { Pastel } from './purrspective_look.ts';
import { arr } from './purrspective_path.ts';
import type { Sheet, Spot } from './purrspective_path.ts';

export { PAD, PASTELS } from './purrspective_look.ts';
export type { Pastel } from './purrspective_look.ts';

/** Is a point on (or right above) one of these roads, seen with the same up? */
export const inside = (x: Vector3, up: Vector3, roads: Spot[][]): boolean => roads.some((S) => {
  let b: Spot | null = null, d = 1e9; for (const s of S) { const e = (s.p[0] - x.x) ** 2 + (s.p[1] - x.y) ** 2 + (s.p[2] - x.z) ** 2; if (e < d) { d = e; b = s; } }
  if (!b || b.up[0] * up.x + b.up[1] * up.y + b.up[2] * up.z < 0.5) return false; const h = (x.x - b.p[0]) * b.up[0] + (x.y - b.p[1]) * b.up[1] + (x.z - b.p[2]) * b.up[2];
  return Math.abs(h) < 1.8 && Math.sqrt(Math.max(0, d - h * h)) < b.w - 0.2;
});
/** Moves a road along its own up. */
export const lift = (S: Spot[], d: number): Spot[] => S.map((x) => ({ ...x, p: [x.p[0] + x.up[0] * d, x.p[1] + x.up[1] * d, x.p[2] + x.up[2] * d] as V3 }));

/** Frames along spots. The ends point where the road is really going, not along the last chord: pieces that share a spot then share an edge, too. */
export function frames(spots: Spot[], step = 1.5): Frame[] {
  const F = G.curve(spots.map((s) => ({ p: s.p, w: s.w, up: s.up })), { step }), n = F.length; if (n < 3) return F;
  for (const [a, b] of [[F[0], F[1]], [F[n - 1], F[n - 2]]]) { a.tan.multiplyScalar(2 * a.tan.dot(b.tan)).sub(b.tan).normalize(); a.right.crossVectors(a.tan, a.up).normalize(); a.up.crossVectors(a.right, a.tan).normalize(); }
  return F;
}

/** The Backside runs along the same roads the other way. While it is being built, whatever is painted on a road is turned round with it. */
let round = false;
export const turnRound = (on: boolean): void => { round = on; };
export const turned = (): boolean => round;

type Rim = 'line' | 'lip' | 'none';
/** Colours of the inlay in a road, one per neighbourhood (see `inlay` in purrspective_look.ts). */
export const HUES = ['apricot', 'lilac', 'mint', 'sky', 'rose', 'gold'] as const;
export type Hue = (typeof HUES)[number];
export interface Way { mat?: string; edge?: Rim | [Rim, Rim]; thick?: number; body?: string; both?: boolean; joins?: Spot[][]; hue?: Hue | [Hue, Hue]; /** Draws the upper face this much higher than it is at its beginning and at its end, where two roads share a place. */ rise?: [number, number]; /** Water: carries cats along the road at this speed, round its bends too (below 0: back to where it begins). */ flow?: number }

/** One face of a road, cut lengthwise into two borders and a middle. uv.x tells the shader where it is: distance from the middle, or 50 + distance from the edge; 40 = leave plain (two roads share this place); plus 1000 per hue. */
function face(F: Frame[], y: number, up: 1 | -1, hue: number, joins: Spot[][], s0: number): G.Shape {
  const s = G.shape(), n = F.length, c = new Vector3(), at = (f: Frame, x: number): V3 => [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y];
  const slim = F.some((f) => f.w < 5.65); // no room for the row of cats, only for its line
  // is there room for a whole paw print (rim 0) or a whole cat in the border (rim -1, 1) around here? Half a one is worse than none
  const known = new Map<number, boolean>(), clear = (v: number, rim: -1 | 0 | 1): boolean => {
    const len = rim ? 3.6 : 4.4, cell = Math.floor(v / len), key = cell * 3 + rim; let yes = known.get(key);
    if (yes === undefined) {
      const m = (cell + 0.5) * len - s0; yes = !!rim || (m > 1 && m < F[n - 1].s - 1);
      for (const [ds, dx] of rim ? [[-1.7, 0], [1.7, 0]] : [[-1.7, 0], [1.7, -0.9], [1.7, 0.9]]) {
        const f = F.reduce((a, b) => (Math.abs(b.s - m - ds) < Math.abs(a.s - m - ds) ? b : a)), x = rim ? rim * (f.w - 1.98) : (((cell % 2) + 2) % 2 * 2 - 1) * 1.35;
        yes &&= !inside(c.set(...at(f, (x + dx) * up)), f.up.clone().multiplyScalar(up), joins);
      } known.set(key, yes);
    } return yes;
  };
  const cuts = (w: number): number[] => { const b = slim ? 1.3 : Math.min(3, w * 0.45), m = w - b; return [-w, -m, -m / 3, m / 3, m, w].map((x) => x * up); };
  for (let i = 1; i < n; i++) {
    const a = F[i - 1], b = F[i], A = cuts(a.w), B = cuts(b.w), ua = [a.up.x * up, a.up.y * up, a.up.z * up] as const, ub = [b.up.x * up, b.up.y * up, b.up.z * up] as const;
    for (let j = 0; j < 5; j++) {
      const P = at(a, A[j]), Q = at(a, A[j + 1]), R = at(b, B[j + 1]), S = at(b, B[j]), rim = j === 0 || j === 4;
      const shared = joins.length > 0 && inside(c.set((P[0] + R[0]) / 2, (P[1] + R[1]) / 2, (P[2] + R[2]) / 2), a.up.clone().multiplyScalar(up), joins);
      const u = (x: number, w: number) => hue * 1000 + ((rim && shared) || !clear(s0 + (a.s + b.s) / 2, rim ? (j ? 1 : -1) : 0) ? 40 : rim ? 50 + w - Math.abs(x) : x * up), v = [s0 + a.s, s0 + b.s];
      const q = G.vert(s, ...P, ...ua, u(A[j], a.w), v[0]); G.vert(s, ...Q, ...ua, u(A[j + 1], a.w), v[0]); G.vert(s, ...R, ...ub, u(B[j + 1], b.w), v[1]); G.vert(s, ...S, ...ub, u(B[j], b.w), v[1]); s.i.push(q, q + 1, q + 2, q, q + 2, q + 3);
    }
  }
  return s;
}

/** The racing road: cream, with coral edges. 'line' edges can be run over, 'lip' edges keep cats in. `both` = a road on either face. A pair of edges = [left, right], a pair of hues = [top, bottom]. Edges stop where the road meets one of `joins`. */
export function way(k: TrackKit, spots: Spot[], o: Way = {}): void {
  const F = frames(spots), th = o.thick ?? 1, mat = o.mat ?? 'way', hue = (i: number): number => HUES.indexOf(Array.isArray(o.hue) ? o.hue[i] : o.hue ?? 'apricot'), inlaid = mat === 'way' || mat === 'plain' || mat === 'stairs';
  const across = [-1, -0.6, -0.2, 0.2, 0.6, 1]; // several strips side by side, or twisted roads get creases
  const [r0, r1] = o.rise ?? [0, 0], drawn = o.rise ? F.map((f, i) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, r0 + ((r1 - r0) * i) / (F.length - 1)) })) : F;
  const top = G.sweep(F, (f) => across.map((x): [number, number] => [x * f.w, 0]), { smooth: true }); for (let i = 1; i < top.uv.length; i += 2) top.uv[i] += spots[0].s; // water runs on from one piece into the next
  k.add(top, { mat, only: inlaid ? 'collision' : o.flow ? 'visual' : undefined });
  if (o.flow) for (let i = 0; i < F.length - 1; i += 2) { const P = F.slice(i, i + 3), t = P[P.length - 1].pos.clone().sub(P[0].pos).setLength(o.flow); k.add(G.sweep(P, (f) => across.map((x): [number, number] => [x * f.w, 0]), { smooth: true }), { mat, only: 'collision', surf: { type: 'sticky', push: arr(t).map((x) => Math.round(x * 10) / 10) as V3, foot: 'water' } }); }
  const painted = (E: Frame[], y: number, up: 1 | -1, h: number): G.Shape => (round ? face(frames([...spots].reverse()).map((f, i, all) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, E === drawn ? r1 + ((r0 - r1) * i) / (all.length - 1) : 0) })), y, up, h, o.joins ?? [], 2000 - spots[spots.length - 1].s) : face(E, y, up, h, o.joins ?? [], spots[0].s));
  if (inlaid) k.add(painted(drawn, 0, 1, hue(0)), { mat, only: 'visual' });
  if (o.both) { k.add(G.sweep(F, (f) => across.map((x): [number, number] => [-x * f.w, -th]), { smooth: true }), { mat, only: inlaid ? 'collision' : undefined }); if (inlaid) k.add(painted(F, -th, -1, hue(1)), { mat, only: 'visual' }); }
  else if (th > 0) k.add(G.sweep(F, (f) => [[f.w, 0], [f.w, -th], [-f.w, -th], [-f.w, 0]], { caps: true }), { mat: o.body ?? 'body' });
  const joins = o.joins ?? [];
  for (const q of [-1, 1]) for (const face of o.both ? [1, -1] : [1]) { // roads with two faces have a rim on each, so a junction on one side leaves the other alone
    const e = Array.isArray(o.edge) ? o.edge[q < 0 ? 0 : 1] : o.edge ?? 'line'; if (e === 'none') continue; const hgt = e === 'lip' ? 1.1 : 0.14, wd = e === 'lip' ? 0.6 : 0.8, low = o.both ? -th / 2 : -Math.min(th, 0.5);
    const y = (h: number): number => (face > 0 ? h : -th - h), rim = (f: Frame): [number, number][] => { const x = q * f.w, r: [number, number][] = [[x - q * wd, y(0)], [x - q * wd, y(hgt)], [x + q * 0.05, y(hgt)], [x + q * 0.05, y(low)]]; return q * face > 0 ? r : r.reverse(); };
    let run: Frame[] = []; const flush = () => { const n = run.length - 1; if (n > 0) k.add(G.sweep(run.map((f, i) => (i % n ? f : { ...f, pos: f.pos.clone().addScaledVector(f.tan, i ? 0.03 : -0.03) })), rim, { caps: true }), { mat: e === 'lip' ? 'lip' : 'coral' }); run = []; }; // a hair longer than the road, or the ends of both flicker
    for (const f of F) { const up = f.up.clone().multiplyScalar(face); if (joins.length && inside(f.pos.clone().addScaledVector(f.right, q * f.w).addScaledVector(f.up, face > 0 ? 0 : -th), up, joins)) flush(); else run.push(f); } flush();
  }
}

/** An invisible wall along one edge of a road (1 = right, -1 = left), for places where only the eye may leave. It stands flush with the inside of the lip: a cat would climb onto a lip in front of it. */
export function guard(k: TrackKit, spots: Spot[], q: 1 | -1, h: number, y0 = 0): void {
  const F = frames(spots, 3);
  k.add(G.sweep(F, (f) => { const x = q * (f.w - 0.62), r: [number, number][] = [[x, y0], [x, h], [x + q * 0.4, h], [x + q * 0.4, y0]]; return q > 0 ? r : r.reverse(); }, { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
}

/** An edge of a piece of paper: a fixed x, or corners [t, x]. */
export type Edge = number | [number, number][];
const edgeAt = (e: Edge, t: number): number => { if (typeof e === 'number') return e; let i = 0; while (i < e.length - 2 && e[i + 1][0] < t) i++; const [t0, x0] = e[i], [t1, x1] = e[i + 1]; return x0 + (x1 - x0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))); };
/** A piece of the folded sheet between two edges (`right` = toward -x), `th` thick, its face `h` above the paper. */
export function leaf(k: TrackKit, paper: Sheet, t0: number, t1: number, right: Edge, left: Edge, o: { mat: Pastel; body?: string; th?: number; h?: number; surf?: 'slick'; plain?: boolean }): void {
  const cuts = new Set([t0, t1]); for (const e of [right, left]) if (typeof e !== 'number') for (const [t] of e) if (t > t0 && t < t1) cuts.add(t);
  const marks = [...cuts].sort((a, b) => a - b), T: number[] = []; marks.slice(1).forEach((b, i) => { const a = marks[i], bent = Math.abs(paper.pitch(a) - paper.pitch(b)) > 0.5 || Math.abs(paper.pitch((a + b) / 2) - paper.pitch(a)) > 0.5, n = Math.max(1, Math.ceil((b - a) / (bent ? 1.5 : 12))); for (let j = 0; j < n; j++) T.push(a + ((b - a) * j) / n); }); T.push(t1);
  const h = o.h ?? 0, th = o.th ?? 2, face = G.shape(), body = G.shape(), at = (e: Edge, t: number, y: number): V3 => paper.on(edgeAt(e, t), t, y);
  T.forEach((t, i) => { const u = paper.up(t), a = at(left, t, h), b = at(right, t, h); G.vert(face, ...a, ...u, a[0], t); G.vert(face, ...b, ...u, b[0], t); if (i) { const q = i * 2; face.i.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } });
  for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], y = h - th; G.quad(body, at(right, a, y), at(left, a, y), at(left, b, y), at(right, b, y)); G.quad(body, at(left, a, y), at(left, a, h), at(left, b, h), at(left, b, y)); G.quad(body, at(right, a, h), at(right, a, y), at(right, b, y), at(right, b, h)); }
  G.quad(body, at(left, t0, h), at(left, t0, h - th), at(right, t0, h - th), at(right, t0, h)); G.quad(body, at(right, t1, h), at(right, t1, h - th), at(left, t1, h - th), at(left, t1, h));
  k.add(face, o.plain ? { mat: o.mat, surf: o.surf } : { mat: 'floor', tint: PASTELS[o.mat], surf: o.surf }); k.add(body, { mat: o.body ?? `${o.mat}W` });
}

// ------------------------------------------------------------------------------------------------ furniture of the place
// Everything stands on y = 0 of the current group and faces its +z.

/** Rings to aim at. */
export function target(k: TrackKit, at: V3, rot: V3, r: number): void {
  k.group({ at, rot }, () => k.deco(() => { k.cyl(r, 0.05, { mat: 'coral', sides: 48 }); k.cyl(r * 0.78, 0.07, { mat: 'way', sides: 48 }); k.cyl(r * 0.54, 0.09, { mat: 'coral', sides: 40 }); k.cyl(r * 0.3, 0.11, { mat: 'way', sides: 32 }); }));
}

/** Still water in a low rim. */
export function pool(k: TrackKit, w: number, d: number, mat: Pastel, o: { pads?: number } = {}): void {
  for (const q of [-1, 1]) { k.box(w + 1.2, 0.45, 0.6, { mat, at: [0, 0, q * (d / 2 + 0.3)] }); k.box(0.6, 0.45, d, { mat, at: [q * (w / 2 + 0.3), 0, 0] }); }
  k.box(w, 0.22, d, { mat: 'still' }); for (let i = 0; i < (o.pads ?? 0); i++) k.cyl(k.rng.range(0.4, 0.8), 0.05, { mat: 'leafMint', at: [k.rng.range(-0.38, 0.38) * w, 0.22, k.rng.range(-0.38, 0.38) * d], arc: 320, rot: k.rng.range(0, 360), sides: 12, solid: false });
}
/** Every vertex gets the same (or a computed) texture coordinate: that is how shapes pass a number to their shader. */
export const tag = (s: G.Shape, fn: (x: number, y: number, z: number) => [number, number]): G.Shape => { for (let i = 0; i < s.p.length / 3; i++) { const [u, w] = fn(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]); s.uv[i * 2] = u; s.uv[i * 2 + 1] = w; } return s; };
/**
 * The head of a stone cat. Its shader paints the face wherever the camera is and cuts the ears out of a ring, so it sleeps from afar,
 * and as you come near it opens its eyes and never stops looking at you.
 */
export function head(k: TrackKit, at: V3, r: number, mat: 'totem' | 'totemPeach' | 'totemMint', flip = false): void {
  k.add(tag(G.sphere(r, { seg: 32 }), () => [r, flip ? 1 : 0]), { mat, at }); const ring = G.cyl(r * 0.9, r, { r2: r * 0.62, sides: 48, open: true });
  k.add(tag(ring, (x, y, z) => [Math.hypot(x, z), y / r]), { mat: `${mat}Ears`, at: [at[0], at[1] + r * 0.42, at[2]], solid: false });
}
/** A stone cat sitting very straight. `r` = radius of its head; it is about 4.4 r high. */
export function totem(k: TrackKit, r: number, mat: 'totem' | 'totemPeach' | 'totemMint', o: { plinth?: Pastel; flip?: boolean } = {}): void {
  const y = o.plinth ? r * 0.8 : 0, body = mat === 'totem' ? 'milk' : mat === 'totemPeach' ? 'peach' : 'mint'; if (o.plinth) k.box(r * 3.4, y, r * 3.4, { mat: `${o.plinth}W`, top: o.plinth });
  k.lathe([[0, 0], [r * 1.35, 0], [r * 1.42, r * 0.5], [r * 1.2, r * 1.35], [r * 0.82, r * 2.2], [r * 0.66, r * 2.75], [0, r * 2.9]], { mat: `${body}W`, at: [0, y, 0], sides: 24 });
  for (const q of [-1, 1]) k.ball(r * 0.36, { mat: `${body}W`, at: [q * r * 0.42, y + r * 0.2, r * 1.3], squash: 0.6, seg: 12, solid: false });
  k.tube([[r * 0.9, y + 0.12 * r, -r * 0.9], [r * 1.9, y + 0.14 * r, -r * 0.2], [r * 1.75, y + 0.14 * r, r * 1.05], [r * 0.95, y + 0.16 * r, r * 1.6]], r * 0.17, { mat: `${body}W`, sides: 8, step: r * 0.3, solid: false }); head(k, [0, y + r * 3.35, 0], r, mat, o.flip);
}
