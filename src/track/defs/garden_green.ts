// BACKYARD BOLT, the gardener's part: hedges cut with nail scissors, the crown of the oak, flowers by the armful. All of it is scenery: what cats bump into stands,
// much simpler, in garden.ts. A plant is a few dozen triangles, so that there can be hundreds.
import { Rng } from '../../core/rng.ts';
import type { Hex, V3 } from '../../core/types.ts';
import { curve, shape, sphere, sweep, vert } from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, go = (a: V3, d: V3, t: number): V3 => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];

/** Lays the leaf texture onto a shape from whichever side each triangle faces, so that it never smears, however the shape bends. */
export function leafy(s: Shape): Shape {
  const t = shape(), seen = new Map<string, number>();
  for (let i = 0; i < s.i.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => s.i[i + j] * 3), e = (q: number, j: number): number => s.p[q + j] - s.p[a + j], n = cross([e(b, 0), e(b, 1), e(b, 2)], [e(c, 0), e(c, 1), e(c, 2)]).map(Math.abs), ax = n[1] > n[0] && n[1] > n[2] ? 1 : n[0] > n[2] ? 0 : 2;
    for (const q of [a, b, c]) { const key = `${ax} ${q}`; let v = seen.get(key); if (v === undefined) { v = vert(t, s.p[q], s.p[q + 1], s.p[q + 2], s.n[q], s.n[q + 1], s.n[q + 2], ax ? s.p[q] : s.p[q + 2], ax === 1 ? s.p[q + 2] : s.p[q + 1]); seen.set(key, v); } t.i.push(v); }
  }
  return t;
}

// ------------------------------------------------------------------------------------------------------ heaps of leaves

export interface Lump { p: V3; r: number; /** how flat, 1 = round */ sy?: number }
const within = (b: Lump, x: number, y: number, z: number, slack: number): boolean => Math.hypot(x - b.p[0], (y - b.p[1]) / (b.sy ?? 1), z - b.p[2]) < b.r * slack;

/** Overlapping lumps of leaves. What hides inside a neighbour is left out, so a whole crown costs little more than its skin. */
function lumps(k: TrackKit, list: Lump[], o: { mat: string; seg?: number; knob?: number; tint?: Hex; seed?: number }): void {
  const r = new Rng(`lumps ${o.seed ?? 0}`), knob = o.knob ?? 0.07;
  list.forEach((b, own) => {
    const w = Array.from({ length: 3 }, () => [r.range(-3, 3), r.range(-3, 3), r.range(-3, 3), r.range(0, TAU)]), s = sphere(b.r, { seg: o.seg ?? 12, squash: b.sy }), gone: boolean[] = [];
    for (let i = 0; i < s.p.length; i += 3) {
      const x = s.p[i] / b.r, y = s.p[i + 1] / (b.r * (b.sy ?? 1)), z = s.p[i + 2] / b.r, e = 1 + (knob / 3) * w.reduce((q, v) => q + Math.sin(x * v[0] + y * v[1] + z * v[2] + v[3]), 0); for (let j = 0; j < 3; j++) s.p[i + j] *= e;
      gone.push(list.some((q, j) => j !== own && within(q, s.p[i] + b.p[0], s.p[i + 1] + b.p[1], s.p[i + 2] + b.p[2], 0.92)));
    }
    const keep: number[] = []; for (let i = 0; i < s.i.length; i += 3) if (!(gone[s.i[i]] && gone[s.i[i + 1]] && gone[s.i[i + 2]])) keep.push(s.i[i], s.i[i + 1], s.i[i + 2]); s.i = keep; if (keep.length) k.add(leafy(s), { mat: o.mat, at: b.p, tint: o.tint, solid: false, uvAt: [b.p[0] * 1.7, b.p[1]] });
  });
}

/** Three leaves out of one point, standing off along `d`. They take the light of the crown they sit on. */
function spray(s: Shape, at: V3, d: V3, l: number, roll: number, w = 0.5): void {
  const u = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u);
  for (let j = 0; j < 3; j++) {
    const a = roll + (j * TAU) / 3, out: V3 = [u[0] * Math.cos(a) + v[0] * Math.sin(a), u[1] * Math.cos(a) + v[1] * Math.sin(a), u[2] * Math.cos(a) + v[2] * Math.sin(a)], dir = unit(go([d[0] * 0.6, d[1] * 0.6, d[2] * 0.6], out, 0.85)), side = unit(cross(dir, d)), m = go(at, dir, l * 0.45);
    const [e, f] = [at[0] * 3.1 + j * 2.3, at[2] * 3.1 + at[1]], b = vert(s, ...at, ...d, e, f); vert(s, ...go(m, side, l * w * 0.5), ...d, e + 0.4, f + 0.5); vert(s, ...go(at, dir, l), ...d, e, f + 1); vert(s, ...go(m, side, -l * w * 0.5), ...d, e - 0.4, f + 0.5); s.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
}
/** Loose leaves all over a heap of lumps: without them it is a pile of balls. `low`..`high` = which heights of a ball they grow on, -1..1. */
function sprigs(k: TrackKit, list: Lump[], n: number, l: number, mat: string, o: { low?: number; high?: number; seed?: number; w?: number } = {}): void {
  const r = new Rng(`sprigs ${o.seed ?? 0}`), s = shape(), area = list.map((b) => b.r * b.r);
  for (let i = 0, tries = 0; i < n && tries < n * 9; tries++) { const b = r.weighted(list, area), y = r.range(o.low ?? -0.3, o.high ?? 1), a = r.range(0, TAU), q = Math.sqrt(1 - y * y), d: V3 = [Math.sin(a) * q, y, Math.cos(a) * q], at: V3 = [b.p[0] + d[0] * b.r * 0.97, b.p[1] + y * b.r * (b.sy ?? 1) * 0.97, b.p[2] + d[2] * b.r * 0.97]; if (list.some((c) => c !== b && within(c, ...at, 1))) continue; i++; spray(s, at, d, l * r.range(0.75, 1.25), r.range(0, TAU), o.w); }
  if (s.i.length) k.add(s, { mat: loose(k, mat), solid: false });
}
/** The same leaves, seen from both sides. */
const loose = (k: TrackKit, mat: string): string => { const name = `${mat} loose`; if (!k.hasMat(name)) k.matLike(name, mat, { double: true, ink: 0.55 }); return name; };

// --------------------------------------------------------------------------------------------------------------- hedges

/** A clipped hedge along a line on the ground: a loaf with a wavering skin and a few shoots that got away. `h` = height, `t` = thickness. */
export function clipped(k: TrackKit, line: V3[], h: number, t: number, o: { mat?: string; seed?: number; step?: number; shoots?: number } = {}): void {
  const F = curve(line.map((p) => ({ p })), { step: o.step ?? 3.6 }), L = F[F.length - 1].s, n = o.seed ?? 0, wave = (s: number, j: number): number => 0.24 * Math.sin(s * 0.31 + j * 1.9 + n) + 0.16 * Math.sin(s * 0.83 + j * 2.7 + n * 2);
  const top = (s: number): number => h + 0.3 * Math.sin(s * 0.13 + n) + 0.22 * Math.sin(s * 0.47 + n * 3), at = (s: number): number => { const e = Math.min(s, L - s) / 2.4; return e < 1 ? 0.72 + 0.28 * Math.sqrt(1 - (1 - e) ** 2) : 1; }; // round at both ends
  const cut: [number, number][] = [[-1, 0], [-1.04, 0.35], [-0.99, 0.74], [-0.84, 0.94], [-0.42, 1.01], [0.42, 1.01], [0.84, 0.94], [0.99, 0.74], [1.04, 0.35], [1, 0]];
  const mat = o.mat ?? 'hedge', r = new Rng(`shoots ${n}`), S = shape(), m = Math.round(L * (o.shoots ?? 0.7)); k.add(leafy(sweep(F, (f) => cut.map(([x, y], j): [number, number] => [x * at(f.s) * (t / 2 + wave(f.s, j)), y * at(f.s) * top(f.s)]), { smooth: true, caps: true })), { mat, solid: false });
  for (let i = 0; i < m; i++) { const f = F[r.int(0, F.length - 1)], q = r.range(-1, 1), y = top(f.s) * at(f.s) * (1 - 0.1 * q ** 6), e = q * t * 0.46 * at(f.s); spray(S, [f.pos.x + f.right.x * e, f.pos.y + y, f.pos.z + f.right.z * e], unit([f.right.x * q * 0.9, 1, f.right.z * q * 0.9]), r.range(0.9, 1.7), r.range(0, TAU)); }
  k.add(S, { mat: loose(k, mat), solid: false });
}

/** A round hole in the leaves with somebody in it, who blinks. Faces +z of `rot`. */
export function eyes(k: TrackKit, at: V3, rot: number | V3, size = 1): void {
  const s = shape(), n = 12; vert(s, 0, 0, 0, 0, 0, 1, 0, 0); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, e = i % 2 ? 1.12 : 0.98; vert(s, Math.sin(a) * e * 1.12, Math.cos(a) * e, 0, 0, 0, 1, Math.sin(a) * e * 1.12, Math.cos(a) * e); if (i) s.i.push(0, i + 1, i); }
  k.add(s, { mat: 'eyes', at, rot, scale: size, solid: false, uvAt: [10 * (Math.abs(Math.round(at[0] * 3 + at[2] * 5)) % 7), 0] });
}

/** What came of an evening with the shears. All of them look along +z and stand on y = 0. */
export type Clip = 'cat' | 'mouse' | 'cheese' | 'fish' | 'ball' | 'snail' | 'bird' | 'spiral';
export function topiary(k: TrackKit, what: Clip, at: V3, o: { rot?: number; scale?: number; mat?: string } = {}): void {
  const mat = o.mat ?? 'hedge', ball = (x: number, y: number, z: number, r: number, sy?: number): Lump => ({ p: [x, y, z], r, sy }), heap = (l: Lump[], seg = 14): void => { lumps(k, l, { mat, seg, knob: 0.05, seed: what.length }); sprigs(k, l, 12, 1.1, mat, { low: -0.2, seed: what.length }); }, c = { mat, solid: false };
  k.group({ at, rot: o.rot, scale: o.scale }, () => k.deco(() => {
    if (what === 'cat') { heap([ball(0, 2, -0.6, 2.7, 0.95), ball(0, 5.4, 1, 2.1, 0.95)]); for (const s of [-1, 1]) k.cone(0.95, 2.2, { ...c, at: [s * 1.15, 6.7, 0.9], rot: [0, 0, -s * 16], sides: 5 }); k.tube([[0.6, 0.8, -2.8], [1.4, 0.7, -5], [1.2, 2.6, -6.2], [0.4, 4.6, -5.6]], (u) => 0.9 - 0.35 * u, { ...c, sides: 7, step: 1.6 }); }
    if (what === 'mouse') { heap([ball(0, 1.6, -0.6, 2.2, 0.9), ball(0, 2.2, 1.6, 1.5, 0.95)]); for (const s of [-1, 1]) k.cyl(1.05, 0.4, { ...c, at: [s * 1.3, 3.5, 0.9], rot: [80, 0, s * 14], sides: 9 }); k.tube([[0, 0.8, -2.6], [-0.8, 0.5, -4.6], [0.6, 0.9, -6.4], [0, 2, -7.6]], 0.3, { ...c, sides: 5, step: 1.6 }); }
    if (what === 'cheese') { k.extrude([[-3.4, 0], [3.4, 0], [3.4, 1.4], [-3.4, 4.4]], 4, { ...c, rot: 90 }); for (const [y, z, r] of [[1.2, 1.6, 0.6], [2.2, -1.6, 0.8], [1, -2.6, 0.4]]) for (const s of [-1, 1]) k.cyl(r, 0.12, { mat: 'flat', tint: '#2f5a35', at: [s * 2 - 0.06, y, z], rot: [0, 0, 90], sides: 9 }); }
    if (what === 'fish') { heap([{ p: [0, 3, 0.4], r: 2.3, sy: 1.05 }, { p: [0, 3, 2.4], r: 1.5 }]); k.extrude([[-1.2, 3], [-5, 5.6], [-4.4, 3], [-5, 0.4]], 1.1, { ...c, rot: -90 }); k.cyl(0.6, 1.6, { ...c, sides: 7 }); }
    if (what === 'ball') { k.cyl(0.5, 1.4, { mat: 'bark', sides: 6 }); heap([ball(0, 3, 0, 2.3)]); }
    if (what === 'bird') { heap([ball(0, 2, 0, 2.2, 0.85), ball(0, 4, 1.5, 1.35)]); k.cone(0.5, 1.5, { ...c, at: [0, 4, 2.6], rot: [90, 0, 0], sides: 5 }); k.box(1.8, 0.7, 2.8, { ...c, at: [0, 2.2, -2.8], rot: [28, 0, 0] }); }
    if (what === 'snail') { heap([ball(0, 2.6, -0.6, 2.4)]); k.tube([[0, 0.7, -3.2], [0, 0.6, 0], [0, 0.8, 2.4], [0, 2.6, 3.2]], (u) => 0.6 + 0.4 * Math.sin(u * 3), { ...c, sides: 7, step: 1.4 }); for (const s of [-1, 1]) k.cyl(0.16, 1.5, { ...c, at: [s * 0.4, 3.2, 3.2], rot: [14, 0, -s * 16], sides: 4 }); }
    if (what === 'spiral') { k.cyl(0.5, 2, { mat: 'bark', sides: 6 }); const P: V3[] = Array.from({ length: 22 }, (_, i) => { const u = i / 21, a = u * TAU * 3.2; return [Math.sin(a) * 2.1 * (1 - u), 2 + u * 9, Math.cos(a) * 2.1 * (1 - u)]; }); k.tube(P, (u) => 1.35 - 1 * u, { ...c, sides: 7, step: 1.5 }); }
  }));
}

/** The arch over the steps, in the road's own space: roses on it, holes in it. The opening is 19 wide and 15 high. */
export function arch(k: TrackKit): void {
  const mid = 12.5, P: { p: V3; up: V3 }[] = [[-mid, -2], [-mid, 4], ...Array.from({ length: 13 }, (_, i): [number, number] => { const a = Math.PI - (i / 12) * Math.PI; return [Math.cos(a) * mid, 8 + Math.sin(a) * 10]; }), [mid, 4], [mid, -2]].map(([x, y]) => ({ p: [x, y, 0], up: [0, 0, 1] }));
  const F = curve(P, { step: 2.6 }), wob = (s: number, j: number): number => 0.2 * Math.sin(s * 0.5 + j * 1.7) + 0.14 * Math.sin(s * 1.1 + j * 2.9), ring: [number, number][] = [[-1, -0.7], [-0.72, -0.95], [0, -1.02], [0.72, -0.95], [1, -0.7], [1.03, 0], [1, 0.7], [0.72, 0.95], [0, 1.02], [-0.72, 0.95], [-1, 0.7], [-1.03, 0], [-1, -0.7]];
  k.add(leafy(sweep(F, (f) => ring.map(([x, z], j): [number, number] => [x * (2.85 + wob(f.s, j % 12)), z * (4.3 + wob(f.s, (j % 12) + 5))]), { smooth: true })), { mat: 'rosehedge', solid: false });
  for (const s of [-1, 1]) clipped(k, [[s * 13, -2, 4.4], [s * 12.8, -2, -3.6], [s * 16.2, -2, -10], [s * 18.4, -2, -14]], 11.2, 7, { mat: 'rosehedge', seed: 4 + s, step: 2.4, shoots: 1.2 });
  const r = new Rng('arch'), S = shape(); for (let i = 0; i < 90; i++) { const f = F[r.int(3, F.length - 4)], d = unit([-(f.right.x) * 1, -(f.right.y) * 1, r.range(-0.8, 0.8)]), out = r.range(0, 1) < 0.8 ? 1 : -1; spray(S, [f.pos.x + f.right.x * -2.9 * out, f.pos.y + f.right.y * -2.9 * out, f.pos.z + r.range(-3.6, 3.6)], [d[0] * out, d[1] * out, d[2]], r.range(1, 1.8), r.range(0, TAU)); } k.add(S, { mat: loose(k, 'rosehedge'), solid: false });
  for (let i = 0; i < 40; i++) { const f = F[r.int(1, F.length - 2)], z = r.range(0, 1) < 0.62 ? -4.3 : r.range(-3, 3), side = z < -4 ? r.range(-2.2, 2.2) : r.pick([-2.9, 2.9]); rose(k, [f.pos.x + f.right.x * side, f.pos.y + f.right.y * side, z], z < -4 ? [0, 180, 0] : [-90 * Math.sign(-side * f.right.y || 1), 0, 0], r.range(0.8, 1.35), r.pick(ROSES)); }
}

/** Leaves up a cane, `h` high: tufts that stand off to all sides and get smaller towards the top. For inside k.prop. */
export function foliage(k: TrackKit, h: number, n: number, l: number, o: { mat?: string; seed?: number; wide?: number; from?: number } = {}): void {
  const r = new Rng(`foliage ${o.seed ?? 0}`), s = shape(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = i * 2.4 + r.range(-0.4, 0.4), y = (o.from ?? 0.12) * h + u * h * (1 - (o.from ?? 0.12)), e = (o.wide ?? 0.55) * r.range(0.6, 1), d = unit([Math.sin(a), 0.45, Math.cos(a)]); spray(s, [Math.sin(a) * e, y, Math.cos(a) * e], d, l * (1.15 - 0.5 * u) * r.range(0.85, 1.15), r.range(0, TAU), 0.6); } k.add(s, { mat: loose(k, o.mat ?? 'hedge'), solid: false });
}

/** Something that climbs: a woody stem along `line`, leaves on the side it looks to (`face`), and flowers. */
export function climber(k: TrackKit, line: V3[], face: V3, o: { roses?: number; leaves?: number; size?: number; spread?: number; hues?: Hex[]; seed?: number } = {}): void {
  const F = curve(line.map((p) => ({ p })), { step: 1 }), L = F[F.length - 1].s, r = new Rng(`climber ${o.seed ?? 0}`), s = shape(), d = unit(face), size = o.size ?? 1, wide = o.spread ?? 1.8; k.tube(line, (u) => 0.34 * size * (1 - 0.7 * u), { mat: 'bark', sides: 5, step: 3, solid: false });
  const spot = (): V3 => { const f = F[r.int(0, F.length - 1)], side = unit(cross(d, [f.tan.x, f.tan.y, f.tan.z])), e = r.range(-1, 1) * wide * (1 - 0.6 * (f.s / L)); return go([f.pos.x + side[0] * e, f.pos.y + side[1] * e, f.pos.z + side[2] * e], d, 0.15 + r.range(0, 0.3)); };
  for (let i = 0, n = o.leaves ?? Math.round(L * 1.6); i < n; i++) spray(s, spot(), unit([d[0] + r.range(-0.5, 0.5), d[1] + r.range(-0.3, 0.6), d[2] + r.range(-0.5, 0.5)]), size * r.range(1, 1.8), r.range(0, TAU), 0.62); k.add(s, { mat: loose(k, 'hedge'), solid: false });
  const yaw = Math.atan2(d[0], d[2]) / RAD, pitch = -Math.asin(d[1]) / RAD; for (let i = 0, n = o.roses ?? Math.round(L * 0.5); i < n; i++) rose(k, go(spot(), d, 0.25), [pitch + r.range(-24, 24), yaw + r.range(-26, 26), 0], size * r.range(0.6, 1.05), r.pick(o.hues ?? ROSES));
}

const ROSES: Hex[] = ['#ff8fba', '#ffc4da', '#fff0df', '#f9637f'];
/** One rose, seen from +z. The petals are painted (looks: 'rose'), all it needs is a shallow cup. */
export function rose(k: TrackKit, at: V3, rot: V3, size: number, tint: Hex): void {
  const s = shape(), n = 8, c = vert(s, 0, 0, 0.34, 0, 0, 1, 0, 0); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, x = Math.sin(a) * 1.06, y = Math.cos(a) * 1.06; vert(s, x, y, 0, x * 0.6, y * 0.6, 0.65, x, y); if (i) s.i.push(c, c + 1 + i, c + i); } k.add(s, { mat: 'rose', at, rot, scale: size, tint, solid: false });
}

// ---------------------------------------------------------------------------------------------------------- flowers

const GREENS: Hex[] = ['#6fae48', '#5a9a42', '#86c056'];
/** A stem or blade from a to b, one flat strip that is seen from both sides. */
function blade(s: Shape, a: V3, b: V3, w0: number, w1 = 0, yaw = 0): void { const x = Math.cos(yaw), z = -Math.sin(yaw), n: V3 = [Math.sin(yaw) * 0.7, 0.7, Math.cos(yaw) * 0.7], v = vert(s, a[0] - x * w0, a[1], a[2] - z * w0, ...n, 0, 0); vert(s, a[0] + x * w0, a[1], a[2] + z * w0, ...n, 1, 0); vert(s, b[0] + x * w1, b[1], b[2] + z * w1, ...n, 1, 1); if (w1) { vert(s, b[0] - x * w1, b[1], b[2] - z * w1, ...n, 0, 1); s.i.push(v, v + 1, v + 2, v, v + 2, v + 3); } else s.i.push(v, v + 1, v + 2); }
/** The dot in the middle of a flower. */
function dot(s: Shape, at: V3, d: V3, r: number): void { const u = unit(cross([0, 1, 0.01], d)), w = cross(d, u), c = s.p.length / 3; for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4, x = Math.sin(a) * r, y = Math.cos(a) * r; vert(s, at[0] + u[0] * x + w[0] * y, at[1] + u[1] * x + w[1] * y, at[2] + u[2] * x + w[2] * y, ...d, x, y); } s.i.push(c, c + 2, c + 1, c, c + 3, c + 2); }
/** A round flower with `n` petals looking along `d`. `cup` > 0 = its rim comes forward. */
function face(s: Shape, at: V3, d: V3, r: number, n: number, cup = 0, dent = 0.45): void {
  const u = unit(cross([0, 1, 0.01], d)), w = cross(d, u), c = vert(s, ...at, ...d, 0, 0); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * TAU, q = r * (i % 2 ? 1 : dent), x = Math.sin(a) * q, y = Math.cos(a) * q; vert(s, at[0] + u[0] * x + w[0] * y + d[0] * cup, at[1] + u[1] * x + w[1] * y + d[1] * cup, at[2] + u[2] * x + w[2] * y + d[2] * cup, ...unit([d[0] + u[0] * x * 0.4, d[1] + w[1] * y * 0.4 + 0.2, d[2] + u[2] * x * 0.4]), x, y); if (i) s.i.push(c, c + i, c + 1 + i); }
}

export type Plant = 'hollyhock' | 'lupin' | 'daisy' | 'poppy' | 'foxglove' | 'grass' | 'cornflower';
const HUES: Record<Plant, Hex[]> = { hollyhock: ['#ff7f9e', '#fff0dc', '#c9445e', '#ffb35a'], lupin: ['#8f7be0', '#ff8fb0', '#5f7fd8', '#ffd76a'], daisy: ['#fffaf0'], poppy: ['#f0503f', '#ff7a4a'], foxglove: ['#c77fd6', '#ffd9ee', '#ff9ec4'], grass: ['#a8c860', '#d3cf7c'], cornflower: ['#5f8ff0', '#8a7be8'] };
/** A clump of flowers, two or three steps wide. Built once per kind and colour, then put down as often as you like. */
export function plant(k: TrackKit, what: Plant, at: V3, o: { hue?: number; scale?: number; rot?: number } = {}): void {
  const hue = HUES[what][(o.hue ?? 0) % HUES[what].length], name = `plant ${what} ${hue}`;
  k.prop(name, () => {
    const r = new Rng(name), stem = GREENS.map(() => shape()), petal = shape(), heart = shape(), spot = (R: number): [number, number] => { const a = r.range(0, TAU), q = R * Math.sqrt(r.range(0, 1)); return [Math.sin(a) * q, Math.cos(a) * q]; };
    const tuft = (n: number, R: number, l: number, w: number): void => { for (let i = 0; i < n; i++) { const [x, z] = spot(R), a = r.range(0, TAU), e = r.range(0.5, 1) * l; blade(stem[i % 3], [x, 0, z], [x + Math.sin(a) * e * 0.5, e, z + Math.cos(a) * e * 0.5], w, 0, a + 1.57); } };
    if (what === 'hollyhock' || what === 'foxglove') for (let i = 0; i < 3; i++) {
      const [x, z] = spot(1.6), h = r.range(8.4, 11.6), top: V3 = [x + r.range(-0.8, 0.8), h, z + r.range(-0.8, 0.8)]; for (const q of [0, 1.57]) blade(stem[i], [x, 0, z], top, 0.13, 0.06, q); for (let j = 0; j < 4; j++) { const a = j * 1.7 + i; blade(stem[(i + j) % 3], [x, 0.6 + j * 0.5, z], [x + Math.sin(a) * 1.7, 1.4 + j * 0.7, z + Math.cos(a) * 1.7], 0.6, 0.16, a + 1.57); }
      for (let j = 0; j < 8; j++) { const u = 0.32 + j * 0.086, a = j * 2.4 + i, d = unit([Math.sin(a), what === 'foxglove' ? -0.35 : 0.25, Math.cos(a)]), c: V3 = [x + (top[0] - x) * u, h * u, z + (top[2] - z) * u], R = (what === 'foxglove' ? 0.42 : 0.86) * (1.12 - u * 0.62); if (what === 'foxglove') { face(petal, go(c, d, 0.6), d, R * 1.1, 4, 0.25, 0.8); } else { face(petal, go(c, d, 0.35), d, R, 5, 0.28, 0.72); dot(heart, go(c, d, 0.5), d, R * 0.28); } }
    }
    if (what === 'lupin') { for (let i = 0; i < 5; i++) { const [x, z] = spot(2), h = r.range(4.6, 6.8); blade(stem[i % 3], [x, 0, z], [x, h, z], 0.1, 0.05, i); for (let j = 0; j < 5; j++) { const y = h * (0.42 + j * 0.125), R = 0.76 * (1 - j * 0.15); face(petal, [x, y, z], unit([Math.sin(j) * 0.3, 1, Math.cos(j) * 0.3]), R, 4, -0.34, 0.62); } } tuft(12, 2.2, 2.6, 0.26); }
    if (what === 'daisy') { for (let i = 0; i < 9; i++) { const [x, z] = spot(2.3), h = r.range(1.8, 3.6), d = unit([r.range(0.1, 0.8), 1, r.range(-0.2, 0.6)]); blade(stem[i % 3], [x * 0.8, 0, z * 0.8], [x, h, z], 0.07, 0.05, i); face(petal, [x, h, z], d, 0.72, 7, 0.02, 0.5); dot(heart, go([x, h, z], d, 0.1), d, 0.25); } tuft(12, 2.2, 1.6, 0.16); }
    if (what === 'cornflower') { for (let i = 0; i < 9; i++) { const [x, z] = spot(2.2), h = r.range(2.4, 4.4), d = unit([r.range(-0.3, 0.7), 1, r.range(-0.2, 0.6)]); blade(stem[i % 3], [x * 0.8, 0, z * 0.8], [x, h, z], 0.06, 0.04, i); face(petal, [x, h, z], d, 0.58, 6, 0.22, 0.38); } tuft(14, 2.2, 2.4, 0.1); }
    if (what === 'poppy') { for (let i = 0; i < 7; i++) { const [x, z] = spot(2.3), h = r.range(2.4, 4.6), d = unit([r.range(0, 0.7), 1, r.range(-0.2, 0.5)]); blade(stem[i % 3], [x * 0.7, 0, z * 0.7], [x, h, z], 0.06, 0.05, i); face(petal, [x, h, z], d, 0.95, 4, 0.36, 0.84); dot(heart, go([x, h, z], d, 0.14), d, 0.27); } tuft(14, 2.2, 2.2, 0.13); }
    if (what === 'grass') { for (let i = 0; i < 22; i++) { const [x, z] = spot(1.5), a = r.range(0, TAU), h = r.range(2.4, 5); blade(i % 2 ? petal : stem[i % 3], [x, 0, z], [x + Math.sin(a) * h * 0.35, h, z + Math.cos(a) * h * 0.35], 0.16, 0, a + 1.57); } }
    stem.forEach((s, i) => k.add(s, { mat: 'petal', tint: GREENS[i] })); k.add(petal, { mat: 'petal', tint: hue }); if (heart.i.length) k.add(heart, { mat: 'petal', tint: what === 'poppy' ? '#3a2f4f' : '#ffb62e' });
  });
  k.place(name, { at, rot: o.rot ?? (at[0] * 37 + at[2] * 53) % 360, scale: o.scale, solid: false });
}

/** A border: clumps in a row from a to b on whatever `y` says, tall ones behind, `mix` by turns. */
export function bed(k: TrackKit, line: [number, number][], mix: Plant[], y: (x: number, z: number) => number, o: { gap?: number; scale?: number; seed?: number; wide?: number } = {}): void {
  const F = curve(line.map(([x, z]) => ({ p: [x, 0, z] as V3 })), { step: 1 }), gap = o.gap ?? 5, r = new Rng(`bed ${o.seed ?? 0}`), last = F.length - 1;
  for (let i = 0; i * gap <= F[last].s; i++) { const f = F[Math.min(last, Math.max(0, Math.round((i + r.range(-0.3, 0.3)) * gap)))], e = r.range(-0.5, 0.5) * (o.wide ?? 2), x = f.pos.x + f.right.x * e, z = f.pos.z + f.right.z * e; plant(k, mix[i % mix.length], [x, y(x, z) - 0.1, z], { hue: r.int(0, 3), scale: (o.scale ?? 1) * r.range(0.82, 1.15), rot: r.range(0, 360) }); }
}

// ---------------------------------------------------------------------------------------------------------------- the oak

/** Its crown: a ring of low clumps, dark from below, and a mountain of light on top of them. */
export function crown(k: TrackKit, [x, y, z]: V3): void {
  const L: Lump[] = [[0, 72, 0, 30, 0.82], [-33, 58, 6, 21, 0.78], [-24, 60, 26, 19, 0.8], [2, 57, 34, 21, 0.76], [27, 59, 22, 20, 0.8], [36, 63, -4, 20, 0.8], [22, 60, -28, 20, 0.78], [-6, 58, -31, 21, 0.78], [-28, 62, -20, 19, 0.82], [-20, 80, 12, 19, 0.85], [16, 86, 8, 20, 0.86], [2, 82, -18, 19, 0.85], [-4, 94, 2, 16, 0.9], [-43, 50, 16, 11, 0.85], [44, 53, 14, 11, 0.85], [12, 48, 46, 11, 0.8], [-14, 50, -44, 10, 0.8]].map(([a, b, c, r, sy]) => ({ p: [x + a, y + b, z + c], r, sy }));
  lumps(k, L, { mat: 'crown', seg: 14, knob: 0.12, seed: 3 }); sprigs(k, L, 300, 4, 'crown', { low: -0.6, seed: 5, w: 0.62 });
}
/** His trunk: flutes that run down into roots. Radius by height, 0 at the ground. */
export function trunk(k: TrackKit, at: V3, H: number, radius: (u: number) => number): void {
  const s = shape(), n = 22, m = 10, P = (i: number, j: number): V3 => { const u = (j / m) ** 1.5, a = (i / n) * TAU, toe = Math.exp(-u * 13), f = 1 + (0.07 + 0.42 * toe) * Math.cos(a * 5 + 0.8 + u * 1.2) + 0.05 * Math.cos(a * 11 + 2); return [Math.sin(a) * radius(u) * f, u * H, Math.cos(a) * radius(u) * f]; };
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = P(i, j), a = P(i - 0.4, j), b = P(i + 0.4, j), c = P(i, Math.max(0, j - 0.4)), d = P(i, Math.min(m, j + 0.4)), q = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]])); vert(s, ...p, ...q, (i / n) * 46, p[1]); if (i && j) { const e = s.p.length / 3 - 1, l = e - n - 1; s.i.push(l - 1, l, e, l - 1, e, e - 1); } }
  k.add(s, { mat: 'bark', at, solid: false });
}
/** Where a place on that trunk is: angle in degrees (0 = +z), height, how far off the bark. */
export const onTrunk = (at: V3, H: number, radius: (u: number) => number, angle: number, y: number, out = 0): V3 => { const r = radius(y / H) * (1 + 0.07 * Math.cos(angle * RAD * 5 + 0.8 + (y / H) * 1.2)) + out; return [at[0] + Math.sin(angle * RAD) * r, at[1] + y, at[2] + Math.cos(angle * RAD) * r]; };
