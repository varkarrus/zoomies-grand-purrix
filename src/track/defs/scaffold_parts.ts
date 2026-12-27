// Scaffold Scramble: the building kit of the building site. Decks, mesh, tubes, nets: whatever is needed in more than one place.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Rot, TrackKit } from '../kit.ts';
import type { Plan } from './scaffold_plan.ts';

const RAD = Math.PI / 180;

/** Many thin round bars in one shape: scaffolding tubes, cables, chains. Cheap, and never in anybody's way. */
export class Sticks {
  readonly s: Shape = G.shape(); private d = new Vector3(); private u = new Vector3(); private v = new Vector3();
  add(a: V3, b: V3, r = 0.2, n = 5): this {
    const { s, d, u, v } = this; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); if (L < 0.05) return this; d.divideScalar(L); u.set(Math.abs(d.y) > 0.8 ? 1 : 0, Math.abs(d.y) > 0.8 ? 0 : 1, 0).cross(d).normalize(); v.crossVectors(d, u);
    const o = s.p.length / 3; for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), x = u.x * c + v.x * q, y = u.y * c + v.y * q, z = u.z * c + v.z * q; G.vert(s, a[0] + x * r, a[1] + y * r, a[2] + z * r, x, y, z, t * r, 0); G.vert(s, b[0] + x * r, b[1] + y * r, b[2] + z * r, x, y, z, t * r, L); }
    for (let i = 0; i < n; i++) { const k = o + i * 2; s.i.push(k, k + 2, k + 3, k, k + 3, k + 1); } return this;
  }
  line(P: V3[], r = 0.2, n = 5): this { for (let i = 1; i < P.length; i++) this.add(P[i - 1], P[i], r, n); return this; }
  done(k: TrackKit, mat: string, tint?: Hex): void { if (this.s.i.length) k.add(this.s, { mat, tint, solid: false }); }
}

/** A board on two legs. Its face looks along the local +z; `extra` builds onto it, with the middle of its foot as origin. */
export function board(k: TrackKit, at: V3, rot: number, w: number, h: number, up: number, mat: string, extra: () => void, tint?: Hex): void { k.group({ at, rot }, () => { for (const q of [-1, 1]) k.box(0.6, up + h, 0.6, { mat: 'plankEnd', at: [q * (w / 2 - 1), 0, -0.4] }); k.box(w, h, 0.5, { mat, tint, at: [0, up, 0], round: 0.1 }); extra(); }); }
/** A hard hat that lies about and stays there. The ones that fly are knockables. */
export function hat(k: TrackKit, at: V3, rot: Rot = 0, tint?: Hex, scale = 1): void { k.group({ at, rot, scale }, () => k.deco(() => { k.lathe([[0.86, 0], [0.86, 0.1], [0.6, 0.16], [0.56, 0.42], [0.36, 0.68], [0, 0.76]], { mat: 'hat', tint, sides: 12 }); k.box(0.16, 0.5, 1.1, { mat: 'hat', tint, at: [0, 0.32, 0], round: 0.07 }); })); }

export interface DeckOpts { mat: string; side?: string; curb?: string; thick?: number; curbH?: number; /** Stretches without an edge, where another way leaves or joins. */ open?: [side: -1 | 1, from: number, to: number][]; /** Places where an edge would stick up out of another floor. */ clear?: (p: V3) => boolean }
/** Is this point on the given stretch of another road? */
export const on = (P: Plan, s0: number, s1: number) => (p: V3): boolean => { for (let s = s0; s <= s1; s += 1) { const q = P.pose(s); if (Math.hypot(q.x - p[0], q.z - p[2]) < P.w(s) + 0.4 && Math.abs(P.h(s) - p[1]) < 2) return true; } return false; };
/** Is it on a round platform? */
export const onDisc = (x: number, z: number, r: number, y: number) => (p: V3): boolean => Math.hypot(p[0] - x, p[2] - z) < r && Math.abs(p[1] - y) < 2;
/** A stretch of road cut out of the plan, with safety-orange edges: orange edge = this is the road. */
export function deck(k: TrackKit, P: Plan, s0: number, s1: number, o: DeckOpts): void {
  const F = P.frames(s0, s1), th = o.thick ?? 0.8, ch = o.curbH ?? 0.35;
  k.add(G.sweep(F, (f) => [[-f.w, 0], [f.w, 0]], { smooth: true }), { mat: o.mat });
  k.add(G.sweep(F, (f) => [[f.w, 0], [f.w, -th], [-f.w, -th], [-f.w, 0]], { caps: true }), { mat: o.side === 'plankEnd' ? 'under' : o.side ?? o.mat });
  if (o.curb) for (const q of [-1, 1]) {
    let at = s0; const piece = (a: number, b: number): void => { if (b - a > 0.6) k.add(G.sweep(P.frames(a, b), (f): [number, number][] => { const x = q * f.w, r: [number, number][] = [[x - q * 0.02, -0.1], [x - q * 0.02, ch], [x + q * 0.6, ch], [x + q * 0.6, -th]]; return q > 0 ? r : r.reverse(); }), { mat: o.curb!, surf: 'road' }); if (b - a > 0.6) { end(a, q > 0); end(b, q < 0); } };
    const end = (s: number, flip: boolean): void => { const w = P.w(s), p = (x: number, y: number): V3 => P.p(s, q * (w + x), y), A = p(-0.01, -th), B = p(-0.01, ch), D = p(0.6, ch), E = p(0.6, -th); k.quad(A, flip ? E : B, D, flip ? B : E, { mat: o.curb!, solid: false }); }; // not a hollow one
    const open = [...(o.open ?? [])]; if (o.clear) for (let s = s0; s < s1; s += 0.8) if (o.clear(P.p(s, q * (P.w(s) + 0.3)))) open.push([q as -1 | 1, s, Math.min(s1, s + 0.8)]);
    for (const [side, a, b] of open.sort((x, y) => x[1] - y[1])) if (side === q) { piece(at, a); at = b; } piece(at, s1);
  }
}
/** A boost pad that lies flat on any road, however it bends and leans. */
export function chevrons(k: TrackKit, P: Plan, s: number, w = 6, side = 0, l = 6.5, power = 1.1): void { k.add(G.sweep(P.frames(s - l / 2, s + l / 2, 0.8), () => [[side - w / 2, 0.06], [side + w / 2, 0.06]], { smooth: true }), { mat: 'boost', surf: { type: 'boost', power } }); }
/** Black and yellow: the road ends here, jump. Posts, because from a cat's height one hardly sees the edge itself; and the other side wears it on its face, so that one sees how far it is. */
export function lip(k: TrackKit, P: Plan, s: number, far?: number): void {
  k.add(G.sweep(P.frames(s - 1.7, s - 0.04), (f) => [[-f.w, 0.05], [f.w, 0.05]], { smooth: true }), { mat: 'hazard', solid: false });
  for (const q of [-1, 1]) { const p = P.p(s - 0.5, q * (P.w(s) + 0.3), 0); k.cyl(0.34, 2.7, { mat: 'hazard', at: p, sides: 10, solid: false }); k.ball(0.55, { mat: 'orange', at: [p[0], p[1] + 2.9, p[2]], seg: 10, solid: false }); }
  if (far === undefined) return; const w = P.w(far) + 0.6, at = far - 0.05; k.quad(P.p(at, -w, -1.1), P.p(at, w, -1.1), P.p(at, w, 0.02), P.p(at, -w, 0.02), { mat: 'hazard', solid: false });
}
/** Just the way across a wide platform: a runner laid on the carpet. */
export function runner(k: TrackKit, P: Plan, s0: number, s1: number, mat: string, trim: Hex, lift = 0.05, narrow = 0.6): void {
  const F = P.frames(s0, s1); k.add(G.sweep(F, (f) => [[-f.w + narrow, lift], [f.w - narrow, lift]], { smooth: true }), { mat, solid: false });
  for (const q of [-1, 1]) for (const [a, b] of [[0.55, 1.05], [1.4, 1.6]]) k.add(G.sweep(F, (f): [number, number][] => { const x = f.w - narrow; return q > 0 ? [[x - b, lift + 0.015], [x - a, lift + 0.015]] : [[a - x, lift + 0.015], [b - x, lift + 0.015]]; }, { smooth: true }), { mat: 'print', tint: trim, solid: false }); // woven border
}

/** Debris mesh on tubes along one side of a road (-1 left, 1 right). Slick, so nobody runs along it or climbs out. `rail`: how far the tubes are behind the net. */
export function fence(k: TrackKit, P: Plan, s0: number, s1: number, side: -1 | 1, h = 4.2, out = 0.9, mat = 'mesh', rail = 0.25): void {
  const F = P.frames(s0, s1); k.add(G.sweep(F, (f): [number, number][] => { const x = side * (f.w + out), r: [number, number][] = [[x, -0.6], [x, h], [x + side * 0.12, h], [x + side * 0.12, -0.6]]; return side > 0 ? r : r.reverse(); }), { mat });
  const T = new Sticks(), n = Math.max(1, Math.round((s1 - s0) / 7)); const at = (i: number, y: number): V3 => { const s = s0 + ((s1 - s0) * i) / n; return P.p(s, side * (P.w(s) + out + rail), y); };
  for (let i = 0; i <= n; i++) { T.add(at(i, -1.2), at(i, h + 0.5), 0.2); if (i) { T.add(at(i - 1, h), at(i, h), 0.16); T.add(at(i - 1, h * 0.5), at(i, h * 0.5), 0.13); } } T.done(k, 'tube');
}

/** A handrail on the inside of a bend, where a tight drift would end in the net. One looks over it, but nobody gets over it. `from`, `to`: how it grows out of something solid at either end, so that nobody runs into its end or slips round it. */
export function railing(k: TrackKit, P: Plan, s0: number, s1: number, side: -1 | 1, from: V3[] = [], to: V3[] = []): void {
  const n = Math.max(2, Math.round((s1 - s0) / 3)), foot = [...from, ...Array.from({ length: n + 1 }, (_, i): V3 => { const s = s0 + ((s1 - s0) * i) / n; return P.p(s, side * (P.w(s) + 0.75)); }), ...to], F = G.curve(foot.map((p) => ({ p })), { step: 1.5 });
  k.add(G.sweep(F, [[-0.06, -0.6], [-0.06, 4.4], [0.06, 4.4], [0.06, -0.6]]), { mat: '', only: 'collision', surf: 'slick' });
  const T = new Sticks(), posts = F.filter((_, i) => i % 3 === 0 || i === F.length - 1), at = (i: number, y: number): V3 => { const p = posts[i].pos; return [p.x, p.y + y, p.z]; }; for (let i = 0; i < posts.length; i++) { T.add(at(i, -1), at(i, 2.1), 0.17); if (i) for (const [y, r] of [[2.1, 0.22], [1.1, 0.14]]) T.add(at(i - 1, y), at(i, y), r); } T.done(k, 'orange');
}

/** Tube scaffolding under a road, down to whatever `ground` says is below. */
export function scaffolding(k: TrackKit, P: Plan, s0: number, s1: number, o: { ground: (x: number, z: number) => number; every?: number; lift?: number; mat?: string }): void {
  const T = new Sticks(), n = Math.max(1, Math.round((s1 - s0) / (o.every ?? 9))), L = o.lift ?? 7.5; const top = (i: number, q: number): V3 => { const s = s0 + ((s1 - s0) * i) / n; return P.p(s, q * (P.w(s) - 0.4), -0.7); };
  for (let i = 0; i <= n; i++) for (const q of [-1, 1]) {
    const t = top(i, q), g = o.ground(t[0], t[2]); T.add([t[0], g, t[2]], t, 0.24); const m = Math.max(1, Math.round((t[1] - g) / L));
    for (let j = 1; j <= m; j++) { // level j counts from the top, so neighbours meet even where the ground differs
      const y = t[1] - 0.6 - (j - 1) * L; if (y < g + 1.5) break; const o2 = top(i, -q); if (q < 0) T.add([t[0], y, t[2]], [o2[0], o2[1] - 0.6 - (j - 1) * L, o2[2]], 0.15); if (i) { const p = top(i - 1, q), py = p[1] - 0.6 - (j - 1) * L; T.add([p[0], py, p[2]], [t[0], y, t[2]], 0.17); if ((i + j) % 2) T.add([p[0], Math.max(o.ground(p[0], p[2]), py - L), p[2]], [t[0], y, t[2]], 0.13); }
    }
  }
  T.done(k, o.mat ?? 'tube');
}

/** Round a platform's edge from one compass direction to another (yaw degrees, 0 = +z, 90 = +x): piping, cushions, railings. */
export const arcPoints = (x: number, y: number, z: number, r: number, a0: number, a1: number, step = 6): V3[] => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step)); return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; }); };

/** The same mesh along any line of points: round the rim of a platform, for instance. Its inner side is on the right of the direction of the points. */
export function screen(k: TrackKit, P: V3[], h = 3.8, mat = 'mesh', posts = 1): void {
  const T = new Sticks(); for (let i = 0; i < P.length; i++) { const p = P[i]; if (i % posts === 0 || i === P.length - 1) T.add([p[0], p[1] - 1, p[2]], [p[0], p[1] + h + 0.4, p[2]], 0.18); if (!i) continue; const q = P[i - 1]; k.quad([q[0], q[1] - 0.3, q[2]], [p[0], p[1] - 0.3, p[2]], [p[0], p[1] + h, p[2]], [q[0], q[1] + h, q[2]], { mat, only: 'collision' }); k.quad(q, p, [p[0], p[1] + h, p[2]], [q[0], q[1] + h, q[2]], { mat, only: 'visual' }); /* drawn from the floor up: below it the edge of the boards is in the same plane */ T.add([q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], 0.15); T.add([q[0], q[1] + h * 0.5, q[2]], [p[0], p[1] + h * 0.5, p[2]], 0.12); }
  T.done(k, 'tube');
}

/** Boards in the wedge where two ways part, so that whoever cannot decide is led back to the road instead of into the depths. `line` is the far side of the wedge, from the fork on; it runs into the road's edge at s1. From its point number `from` on it carries a screen. */
export function wedgeFloor(k: TrackKit, P: Plan, s0: number, s1: number, side: -1 | 1, line: V3[], from: number, ground?: number): void {
  const n = 16, L = [...line, P.p(s1, side * P.w(s1))], d = [0]; for (let i = 1; i < L.length; i++) d.push(d[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2])); const D = d[d.length - 1];
  const far = (t: number, y = 0): V3 => { let i = 1; while (i < L.length - 1 && d[i] < t * D) i++; const u = (t * D - d[i - 1]) / (d[i] - d[i - 1]), a = L[i - 1], b = L[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + y, a[2] + (b[2] - a[2]) * u]; }, near = (t: number, y = 0): V3 => { const s = s0 + (s1 - s0) * t, p = P.p(s, side * P.w(s)); return [p[0], p[1] + y, p[2]]; };
  const top = G.shape(), rest = G.shape(), put = (s: Shape, a: V3, b: V3, c: V3, e: V3): void => { if (side < 0) G.quad(s, a, b, c, e); else G.quad(s, a, e, c, b); };
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; put(top, near(a), near(b), far(b), far(a)); put(rest, far(a, -0.6), far(b, -0.6), near(b, -0.6), near(a, -0.6)); put(rest, far(a), far(b), far(b, -0.6), far(a, -0.6)); }
  k.add(top, { mat: 'planks', world: true }); k.add(rest, { mat: 'plankEnd' }); const t0 = d[from] / D, m = Math.max(2, Math.round(((1 - t0) * D) / 5)); screen(k, Array.from({ length: m + 1 }, (_, i) => far(t0 + ((1 - t0) * i) / m)), 3.8);
  if (ground !== undefined) { const T = new Sticks(); for (const t of [0.3, 0.45, 0.6, 0.75, 0.9]) { const p = far(t, -0.4); T.add(p, [p[0], ground, p[2]], 0.22); if (t < 0.9) { const q = far(t + 0.15, -0.4); for (let y = 6; y < p[1] - 6; y += 6) T.add([p[0], p[1] - y, p[2]], [q[0], q[1] - y + 6, q[2]], 0.14); } } T.done(k, 'tube'); }
}

/** Debris net slung under the works: whoever falls into it is put back on the road at once. */
export function safetyNet(k: TrackKit, x0: number, z0: number, x1: number, z1: number, y: number, bay = 20, sag = 2.2): void {
  const nx = Math.max(1, Math.round((x1 - x0) / bay)), nz = Math.max(1, Math.round((z1 - z0) / bay)), wx = (x1 - x0) / nx, wz = (z1 - z0) / nz; const T = new Sticks();
  k.terrain(x0, z0, x1, z1, Math.min(wx, wz) / 4, (x, z) => y - sag * Math.abs(Math.sin(((x - x0) / wx) * Math.PI) * Math.sin(((z - z0) / wz) * Math.PI)) ** 0.7, { mat: 'net' });
  for (let i = 0; i <= nx; i++) T.add([x0 + wx * i, y, z0], [x0 + wx * i, y, z1], 0.14); for (let j = 0; j <= nz; j++) T.add([x0, y, z0 + wz * j], [x1, y, z0 + wz * j], 0.14); T.done(k, 'rope');
}

/** Lattice girder between two points, `h` high and `w` wide: what cranes and gantries are made of. `solid` where cats may run on it. */
export function truss(k: TrackKit, a: V3, b: V3, w: number, h: number, mat: string, o: { solid?: boolean; bay?: number; r?: number } = {}): void {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.divideScalar(L); const side = new Vector3(-d.z, 0, d.x); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize(); const up = new Vector3().crossVectors(side, d).normalize(); if (up.y < 0) up.negate(); if (Math.abs(d.y) > 0.98) up.set(0, 0, 1).cross(d).cross(d).negate().normalize();
  const at = (t: number, q: number, e: number): V3 => [a[0] + d.x * t + side.x * q * w * 0.5 + up.x * e * h, a[1] + d.y * t + side.y * q * w * 0.5 + up.y * e * h, a[2] + d.z * t + side.z * q * w * 0.5 + up.z * e * h];
  const T = new Sticks(), r = o.r ?? 0.32, n = Math.max(1, Math.round(L / (o.bay ?? h))); for (const q of [-1, 1]) for (const e of [0, 1]) T.add(at(0, q, e), at(L, q, e), r); for (let i = 0; i <= n; i++) { const t = (L * i) / n; for (const e of [0, 1]) T.add(at(t, -1, e), at(t, 1, e), r * 0.6); for (const q of [-1, 1]) { T.add(at(t, q, 0), at(t, q, 1), r * 0.6); if (i < n) T.add(at(t, q, i & 1), at((L * (i + 1)) / n, q, 1 - (i & 1)), r * 0.6); } } T.done(k, mat);
}
