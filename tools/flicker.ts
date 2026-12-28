// Where does the picture flicker? Two surfaces in (almost) the same plane fight for the same pixels, and with every step of the camera somebody else wins.
//   node tools/flicker.ts <track|all> [--more] [--look]     Backsides as well (<track>-b). Worst first; exit code 1 if there is anything to mend
//                              --more: every find, also the faint ones     --look: with a camera for tools/look.mjs that sees it
//   node tools/flicker.ts --test                             a tiny room with quarrels and harmless neighbours: are the right ones found?
//
// How far apart is far enough? The depth buffers have 24 bits between NEAR and 3000 units, and depth is stored as 1/distance: one step of it is distance^2 / (NEAR * 2^24) units
// long. That is 0.0005 at 30 units, 0.005 at 100, 0.02 at 200, along the line of sight; a floor seen from low down gets by with much less than a wall seen face on. A bot drives every route,
// the race camera behind it is asked ten times a second how large a quarrel is on the screen, and rays find out whether anything is in front of it.
//
// Harmless, and left out: things drawn one after the other without writing depth (glass on glass), the same paint in the same place, backs of one-sided faces, blades of grass, and paint of k.sign
// without a board, which is pulled towards the camera (polygonOffset). Boost pads that have sunk half into a slope are not flicker, but nobody else looks for them, so they are listed here.
// Light that jumps on something that moves is none of this: how to measure that is at the end of docs/issues/garden.md.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import * as THREE from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import type { GeoData, MatSpec, MotionContext, RaceConfig, SignData, TrackData, V3 } from '../src/core/types.ts';
import { Rng } from '../src/core/rng.ts';
import { ChaseCam } from '../src/game/camera.ts';
import { classify, inkOf, scaleOf, type MatClass } from '../src/gfx/materials.ts';
import { boardOutline, hangsFree } from '../src/gfx/signpaint.ts';
import { RaceSim } from '../src/sim/race.ts';
import { defFile, INFO } from '../src/track/infos.ts';
import { TrackKit } from '../src/track/kit.ts';

const RAD = Math.PI / 180, NEAR = new ChaseCam().camera.near, STEP = 1 / (NEAR * 2 ** 24);
/** Steps of depth between two surfaces that are safe. Measured: one step apart, a third of the pixels are wrong, at one and a half hardly any. */
const SAFE = 1.6;
/** The most two surfaces may be apart to be looked at, units; how far from parallel; and from how far away. */
const APART = 0.07, TILT = Math.cos(2.5 * RAD), REACH = 260;
/** Pixels (of 1080 lines) and seconds from which somebody notices, and how different two paints must be (black and white: 1). */
const PIXELS = 60, SECONDS = 0.2, CONTRAST = 0.035;
/** What a quarrel between two outline ids counts as. The inker overlooks single pixels, so all that is left are scribbles where whole patches change hands. */
const SCRIBBLE = 0.035;
const EVERY = 0.1;
/** More than the roundings that do not come from the depth buffer ever add up to: a quick way to say no. */
const SLACK = 0.004;

// ------------------------------------------------------------------------------------------------------- who built what

/**
 * Which line of the track built which triangles: [end of the stretch in the index, where]. The kit is watched from outside while the track is built.
 * Tracks that cut up what the kit gave them (subway) lose that; the outline ids still tell, because nearly every shape has one of its own ('' = more than one has it).
 */
const makers = new WeakMap<GeoData, [number, string][]>(), byId = new Map<number, string>(), names = new WeakMap<object, string>();
type Heap = { i: number[]; id: number[]; data(): GeoData }; type Raw = { sink: { bucket(m: string, x: number, y: number, z: number): Heap }; props: Map<string, { m: number[] }> };
function watchTheKit(): void {
  const P = TrackKit.prototype, add = P.add, finish = P.finish, raw = new TrackKit(INFO.kitchen, {}) as unknown as Raw;
  const sink = Object.getPrototypeOf(raw.sink) as Raw['sink'], bucket = sink.bucket, heap = Object.getPrototypeOf(raw.sink.bucket('', 0, 0, 0)) as Heap, data = heap.data, touched = new Set<Heap>(), spans = new WeakMap<Heap, [number, string][]>();
  sink.bucket = function (this: Raw['sink'], ...a) { const b = bucket.apply(this, a); touched.add(b); return b; };
  heap.data = function (this: Heap) { const g = data.call(this); makers.set(g, spans.get(this) ?? []); return g; };
  P.add = function (this: TrackKit, ...a) {
    touched.clear(); add.apply(this, a); const from = caller();
    for (const b of touched) { let l = spans.get(b); if (!l) spans.set(b, (l = [])); if (b.i.length > (l.at(-1)?.[0] ?? 0)) { l.push([b.i.length, from]); const id = Math.fround(b.id.at(-1)!), had = byId.get(id); byId.set(id, had === undefined || had === from ? from : ''); } } return this;
  };
  P.finish = function (this: TrackKit) { const T = finish.call(this); let i = 0; for (const [name, p] of (this as unknown as Raw).props) if (p.m.length) names.set(T.instanced[i++].parts, name); return T; };
}
/** The line in the track's own files, and for shared props also the line that asked for them. A track may put a wrapper of its own round k.box and the like: that is nobody's line. */
function caller(): string {
  const was = Error.prepareStackTrace, limit = Error.stackTraceLimit; Error.stackTraceLimit = 16; Error.prepareStackTrace = (_, s) => s; const sites = new Error().stack as unknown as NodeJS.CallSite[]; Error.prepareStackTrace = was; Error.stackTraceLimit = limit;
  let out = '';
  for (const s of sites) {
    const file = s.getFileName() ?? ''; if (!/src\/track\//.test(file) || /track\/(kit|geo|defs\/harbor_lite)\.ts/.test(file) || /^k\.\w+$/.test(s.getFunctionName() ?? '')) continue;
    const short = file.slice(file.lastIndexOf('/') + 1), at = `${short}:${s.getLineNumber()}:${s.getColumnNumber()}`; if (!/track\/props\/|\/_props/.test(file)) return out ? `${out} < ${at}` : at; out ||= at;
  }
  return out || '?';
}
const makerOf = (g: GeoData, tri: number): string => { const l = makers.get(g); if (!l) return byId.get(g.id[g.index[tri * 3]]) ?? ''; let a = 0, b = l.length - 1; while (a < b) { const m = (a + b) >> 1; if (l[m][0] > tri * 3) b = m; else a = m + 1; } return l[a]?.[1] ?? ''; };

// ------------------------------------------------------------------------------------------------------- what is drawn

interface Piece { name: string; geo: GeoData; mat: string; spec: MatSpec; cls: MatClass; matrix?: THREE.Matrix4; tint?: ArrayLike<number>; shift: number; /** 0 = the world, i + 1 = mover i */ row: number; /** Steps (and slopes) it is pulled towards the camera. */ pull: number }
/** A heap of triangles: nine numbers each, and whose they are. */
class Tris {
  pos = new Float32Array(9 * 4096); who = new Int32Array(4096); nth = new Int32Array(4096); n = 0; pieces: Piece[] = [];
  put(p: Piece): void {
    const I = p.geo.index, P = p.geo.position, m = I.length / 3, e = p.matrix?.elements, turned = !!p.matrix && p.matrix.determinant() < 0, w = this.pieces.push(p) - 1;
    if (this.n + m > this.who.length) { const size = Math.max(this.n + m, this.who.length * 2), pos = new Float32Array(size * 9), who = new Int32Array(size), nth = new Int32Array(size); pos.set(this.pos); who.set(this.who); nth.set(this.nth); this.pos = pos; this.who = who; this.nth = nth; }
    for (let t = 0; t < m; t++) {
      const o = this.n * 9;
      for (let k = 0; k < 3; k++) { const a = I[t * 3 + (turned && k ? 3 - k : k)] * 3, x = P[a], y = P[a + 1], z = P[a + 2], q = o + k * 3; if (e) { this.pos[q] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.pos[q + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.pos[q + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } else { this.pos[q] = x; this.pos[q + 1] = y; this.pos[q + 2] = z; } }
      this.who[this.n] = w; this.nth[this.n++] = t;
    }
  }
}

/** Boards as signs.ts builds them, without the bevel. Bare paint never writes depth and is pulled in front of its wall; letters sawn out of metal hang in the air. So only boards can quarrel. */
function board(s: SignData): GeoData | null {
  if (!s.bg || hangsFree(s)) return null;
  const [w, h] = s.size, depth = Math.max(0.07, Math.min(0.34, Math.min(w, h) * 0.055)), out = boardOutline(s, new Rng(JSON.stringify([s.text, s.icon, s.font, s.shape, w, h]))), n = out.length;
  const tris = THREE.ShapeUtils.triangulateShape(out.map((p) => new THREE.Vector2(p[0], -p[1])), []), pos: number[] = [], index: number[] = [], q = new THREE.Quaternion(...s.quat), v = new THREE.Vector3();
  for (const z of s.double ? [depth / 2, -depth / 2] : [depth, 0]) for (const p of out) { v.set(p[0], -p[1], z).applyQuaternion(q); pos.push(v.x + s.pos[0], v.y + s.pos[1], v.z + s.pos[2]); }
  for (const [a, b, c] of tris) index.push(a, b, c, n + a, n + c, n + b); for (let a = 0; a < n; a++) { const b = (a + 1) % n; index.push(a, n + b, b, a, n + a, n + b); }
  return { position: new Float32Array(pos), normal: new Float32Array(n * 6), uv: new Float32Array(n * 4), color: new Float32Array(n * 6).fill(1), id: new Float32Array(n * 2), index: new Uint32Array(index) };
}

function collect(T: TrackData): { still: Tris; moving: Tris } {
  const still = new Tris(), moving = new Tris(), classes = new Map<string, MatClass>(); let ids = 0.21;
  const put = (name: string, mat: string, geo: GeoData, o: Partial<Piece> = {}, spec = T.materials[mat] ?? { color: '#ff00ff' }): void => {
    let cls = classes.get(mat); if (!cls) classes.set(mat, (cls = classify(spec))); if (cls.leafy) return; // blades of grass cross each other everywhere, and the wind moves them
    (o.row ? moving : still).put({ name, geo, mat, spec, cls, shift: 0, row: 0, pull: 0, ...o });
  };
  for (const p of T.parts) put('', p.mat, p.geo);
  for (const prop of T.instanced) for (let i = 0, n = prop.matrices.length / 16; i < n; i++) for (const p of prop.parts) put(`prop ${names.get(prop.parts) ?? '?'}`, p.mat, p.geo, { matrix: new THREE.Matrix4().fromArray(prop.matrices, i * 16), tint: prop.tints?.subarray(i * 3, i * 3 + 3), shift: i * 0.381966 });
  T.movers.forEach((m, i) => { for (const p of m.parts) put(`mover ${m.name}`, p.mat, p.geo, { row: i + 1 }); });
  for (const k of T.knockables) { const matrix = new THREE.Matrix4().compose(new THREE.Vector3(...k.pos), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), k.yaw), new THREE.Vector3().setScalar(k.scale)); for (const p of T.knockModels[k.kind]?.parts ?? []) put(`thing ${k.kind}`, p.mat, p.geo, { matrix }); }
  for (const s of T.signs) { const geo = board(s); ids = (ids + 0.381966) % 1; if (geo) { const name = `sign '${(s.text ?? s.icon ?? '').replace(/\n/g, ' ').slice(0, 24)}'`; put(name, `board ${s.bg}`, geo, { shift: ids, row: s.mover === undefined ? 0 : s.mover + 1 }, { color: s.bg!, color2: s.fg }); } }
  return { still, moving };
}

// ------------------------------------------------------------------------------------------------------- finding neighbours

/** Boxes in boxes over a heap of triangles, each cut in two where that makes the smallest boxes. */
class Tree {
  readonly pos: Float32Array; readonly order: Uint32Array; readonly n: number; /** Of every triangle in the heap, unit length. */ readonly normal: Float32Array;
  private box: Float32Array; /** Where the second child is (the first comes right after its parent), 0 for a leaf; and which triangles are inside. */ private next: Int32Array; private from: Int32Array; private to: Int32Array;
  constructor(pos: Float32Array, pick: Uint32Array, normal: Float32Array) {
    const n = (this.n = pick.length), O = (this.order = pick), C = new Float32Array(pos.length / 3), size = Math.max(2, n * 2), B = (this.box = new Float32Array(size * 6)); this.pos = pos; this.normal = normal; this.next = new Int32Array(size); this.from = new Int32Array(size); this.to = new Int32Array(size);
    const L = new Float32Array(pos.length / 3), H = new Float32Array(pos.length / 3); for (const t of pick) for (let a = 0; a < 3; a++) { const o = t * 9 + a, i = t * 3 + a; L[i] = Math.min(pos[o], pos[o + 3], pos[o + 6]); H[i] = Math.max(pos[o], pos[o + 3], pos[o + 6]); C[i] = (L[i] + H[i]) / 2; }
    const BINS = 12, count = new Int32Array(BINS), bin = new Float64Array(BINS * 6), right = new Float64Array(BINS), wide = new Float64Array(6), low = [0, 0, 0], high = [0, 0, 0]; let used = 0;
    const half = (b: Float64Array): number => { const x = b[3] - b[0], y = b[4] - b[1], z = b[5] - b[2]; return x < 0 ? 0 : x * y + y * z + z * x; };
    const grow = (j: number): void => { for (let m = 0; m < 3; m++) { wide[m] = Math.min(wide[m], bin[j * 6 + m]); wide[3 + m] = Math.max(wide[3 + m], bin[j * 6 + 3 + m]); } }, start = (): void => { wide.fill(Infinity, 0, 3); wide.fill(-Infinity, 3); };
    const build = (a: number, b: number): void => {
      const me = used++, o = me * 6; this.from[me] = a; this.to[me] = b;
      for (let k = 0; k < 3; k++) { let lo = Infinity, hi = -Infinity, cl = Infinity, ch = -Infinity; for (let i = a; i < b; i++) { const q = O[i] * 3 + k; if (L[q] < lo) lo = L[q]; if (H[q] > hi) hi = H[q]; if (C[q] < cl) cl = C[q]; if (C[q] > ch) ch = C[q]; } B[o + k] = lo; B[o + 3 + k] = hi; low[k] = cl; high[k] = ch; }
      if (b - a <= 4) return; const k = high[0] - low[0] > high[1] - low[1] ? (high[0] - low[0] > high[2] - low[2] ? 0 : 2) : high[1] - low[1] > high[2] - low[2] ? 1 : 2, c0 = low[k], w = BINS / (high[k] - c0); let cut = a + ((b - a) >> 1);
      if (w < Infinity) {
        count.fill(0); for (let i = 0; i < BINS * 6; i++) bin[i] = i % 6 < 3 ? Infinity : -Infinity;
        for (let i = a; i < b; i++) { const q = O[i] * 3, j = Math.min(BINS - 1, Math.floor((C[q + k] - c0) * w)), e = j * 6; count[j]++; for (let m = 0; m < 3; m++) { if (L[q + m] < bin[e + m]) bin[e + m] = L[q + m]; if (H[q + m] > bin[e + 3 + m]) bin[e + 3 + m] = H[q + m]; } }
        start(); for (let j = BINS - 1, m = 0; j > 0; j--) { grow(j); m += count[j]; right[j] = m * half(wide); }
        start(); let best = Infinity, at = 0; for (let j = 0, m = 0; j < BINS - 1; j++) { grow(j); m += count[j]; const cost = m * half(wide) + right[j + 1]; if (m && m < b - a && cost < best) { best = cost; at = j; } }
        let i = a, j = b - 1; while (i <= j) { if (Math.min(BINS - 1, Math.floor((C[O[i] * 3 + k] - c0) * w)) <= at) i++; else { const t = O[i]; O[i] = O[j]; O[j--] = t; } } if (i > a && i < b) cut = i;
      }
      build(a, cut); this.next[me] = used; build(cut, b);
    };
    if (n) build(0, n);
  }
  /** Calls `on` for all triangles whose box touches this one and which come after place `after`. */
  near(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, after: number, on: (t: number) => void): void {
    const B = this.box, S = stack; let s = this.n ? 1 : 0; S[0] = 0;
    while (s) {
      const i = S[--s], o = i * 6; if (this.to[i] <= after + 1 || B[o] > x1 || B[o + 3] < x0 || B[o + 1] > y1 || B[o + 4] < y0 || B[o + 2] > z1 || B[o + 5] < z0) continue;
      if (this.next[i]) { S[s++] = this.next[i]; S[s++] = i + 1; continue; } for (let k = Math.max(this.from[i], after + 1); k < this.to[i]; k++) on(this.order[k]);
    }
  }
  /**
   * Which triangle that the camera sees lies on the way from e to p? -1: none. `shows` is told the triangle and the share of the way, negative if it is hit from behind.
   * `guess` is asked first: what was in the way a moment ago often still is.
   */
  ray(e: ArrayLike<number>, p: ArrayLike<number>, shows: (t: number, k: number) => boolean, guess = -1): number {
    const B = this.box, S = stack, dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2], ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); if (guess >= 0) { const k = this.meet(guess, e, dx, dy, dz); if (k && shows(guess, k)) return guess; }
    let s = this.n ? 1 : 0; S[0] = 0;
    while (s) {
      const i = S[--s], o = i * 6; let a = (B[o] - e[0]) * ix, b = (B[o + 3] - e[0]) * ix, near = a < b ? a : b, far = a < b ? b : a, u: number;
      a = (B[o + 1] - e[1]) * iy; b = (B[o + 4] - e[1]) * iy; if (a > b) { u = a; a = b; b = u; } if (a > near) near = a; if (b < far) far = b; a = (B[o + 2] - e[2]) * iz; b = (B[o + 5] - e[2]) * iz; if (a > b) { u = a; a = b; b = u; } if (a > near) near = a; if (b < far) far = b;
      if (near > far + 1e-5 || far < 0 || near > 1) continue; if (this.next[i]) { S[s++] = this.next[i]; S[s++] = i + 1; continue; }
      for (let k = this.from[i]; k < this.to[i]; k++) { const t = this.order[k], at = this.meet(t, e, dx, dy, dz); if (at && shows(t, at)) return t; }
    }
    return -1;
  }
  private meet(t: number, e: ArrayLike<number>, dx: number, dy: number, dz: number): number {
    const P = this.pos, q = t * 9, ax = P[q + 3] - P[q], ay = P[q + 4] - P[q + 1], az = P[q + 5] - P[q + 2], bx = P[q + 6] - P[q], by = P[q + 7] - P[q + 1], bz = P[q + 8] - P[q + 2], hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, det = ax * hx + ay * hy + az * hz; if (det < 1e-12 && det > -1e-12) return 0;
    const f = 1 / det, sx = e[0] - P[q], sy = e[1] - P[q + 1], sz = e[2] - P[q + 2], u = (sx * hx + sy * hy + sz * hz) * f; if (u < 0 || u > 1) return 0; const jx = sy * az - sz * ay, jy = sz * ax - sx * az, jz = sx * ay - sy * ax, v = (dx * jx + dy * jy + dz * jz) * f; if (v < 0 || u + v > 1) return 0;
    const at = (bx * jx + by * jy + bz * jz) * f; return at > 1e-6 && at < 1 ? (det > 0 ? at : -at) : 0;
  }
}
const stack = new Int32Array(4096);

/** The part of triangle a that lies over triangle b, seen along axis `k`; the result is in `poly`. */
const poly: number[][] = [];
function overlap(A: Float32Array, a: number, B: Float32Array, b: number, n: number[]): number {
  const k = Math.abs(n[0]) > Math.abs(n[1]) ? (Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2) : Math.abs(n[1]) > Math.abs(n[2]) ? 1 : 2, u = (k + 1) % 3, v = (k + 2) % 3; let P: number[][] = [0, 3, 6].map((i) => [A[a + i], A[a + i + 1], A[a + i + 2]]);
  const w = Math.sign((B[b + 3 + u] - B[b + u]) * (B[b + 6 + v] - B[b + v]) - (B[b + 3 + v] - B[b + v]) * (B[b + 6 + u] - B[b + u]));
  for (let i = 0; i < 3 && P.length; i++) {
    const p = b + i * 3, q = b + ((i + 1) % 3) * 3, eu = B[q + u] - B[p + u], ev = B[q + v] - B[p + v], side = (x: number[]): number => (eu * (x[v] - B[p + v]) - ev * (x[u] - B[p + u])) * w, out: number[][] = [];
    for (let j = 0; j < P.length; j++) { const x = P[j], y = P[(j + 1) % P.length], f = side(x), g = side(y); if (f >= 0) out.push(x); if (f * g < 0) { const t = f / (f - g); out.push([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); } } P = out;
  }
  poly.length = 0; if (P.length < 3) return 0; let area = 0; for (let i = 0; i < P.length; i++) { const x = P[i], y = P[(i + 1) % P.length]; poly.push(x); area += x[u] * y[v] - x[v] * y[u]; } return Math.abs(area / 2 / n[k]);
}

// ------------------------------------------------------------------------------------------------------- who minds

const colours = new Map<string, V3>(), col = new THREE.Color();
/** Oklab: distances in it are what the eye says. */
const lab = (r: number, g: number, b: number): V3 => { const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const between = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const linear = (hex: string): V3 => { let c = colours.get(hex); if (!c) { col.set(hex); colours.set(hex, (c = [col.r, col.g, col.b])); } return c; };
interface Skin { p: Piece; paint: V3; second: V3; id: number; uv: [number, number] }
/** What piece p looks like at a point of its triangle. */
function skin(T: Tris, t: number, at: number[]): Skin {
  const p = T.pieces[T.who[t]], g = p.geo, i = T.nth[t] * 3, P = T.pos, o = t * 9, w = bary(P, o, at), flip = !!p.matrix && p.matrix.determinant() < 0, v = [g.index[i], g.index[i + (flip ? 2 : 1)], g.index[i + (flip ? 1 : 2)]];
  const mix = (a: Float32Array, size: number, k: number): number => w[0] * a[v[0] * size + k] + w[1] * a[v[1] * size + k] + w[2] * a[v[2] * size + k], a = linear(p.spec.color), b = p.spec.tex && p.spec.color2 ? linear(p.spec.color2) : a, s = p.spec, light = s.shade === 'glow' ? 1 + Math.min(s.emissive ?? 0, 1) : 1;
  const tint = [0, 1, 2].map((k) => mix(g.color, 3, k) * (p.tint?.[k] ?? 1) * light), share = s.tex ? 0.35 : 0;
  return { p, paint: lab((a[0] * (1 - share) + b[0] * share) * tint[0], (a[1] * (1 - share) + b[1] * share) * tint[1], (a[2] * (1 - share) + b[2] * share) * tint[2]), second: lab(b[0] * tint[0], b[1] * tint[1], b[2] * tint[2]), id: (g.id[v[0]] + p.shift) % 1, uv: [mix(g.uv, 2, 0), mix(g.uv, 2, 1)] };
}
function bary(P: Float32Array, o: number, x: number[]): V3 {
  const a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]], c = [x[0] - P[o], x[1] - P[o + 1], x[2] - P[o + 2]], dot = (p: number[], q: number[]): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const aa = dot(a, a), ab = dot(a, b), bb = dot(b, b), ca = dot(c, a), cb = dot(c, b), d = aa * bb - ab * ab || 1, u = (bb * ca - ab * cb) / d, v = (aa * cb - ab * ca) / d; return [1 - u - v, u, v];
}
const off = (x: number): number => Math.abs(x - Math.round(x));
/** Lettering that is there twice, once for each way round (yarnbow_sights.ts adds 6000 or 8000 to uv.y): 1 or 2, else 0. Only one of the two is ever drawn. */
const reads = (a: Skin): number => (a.uv[1] > 7000 ? 2 : a.uv[1] > 5000 ? 1 : 0);
/** How much two skins differ, 0..1: in paint, and in the ink lines that run along every change of outline id. */
function differ(a: Skin, b: Skin): { paint: number; ink: number } {
  if (reads(a) + reads(b) === 3) return { paint: 0, ink: 0 };
  const A = a.p.spec, B = b.p.spec, same = a.p.mat === b.p.mat || (A.tex === B.tex && A.color === B.color && A.color2 === B.color2 && A.color3 === B.color3 && A.scale === B.scale && A.glsl === B.glsl && A.shade === B.shade); let paint = between(a.paint, b.paint);
  if (same) { const s = scaleOf(A), move = Math.max(off((a.uv[0] - b.uv[0]) / s), off((a.uv[1] - b.uv[1]) / s)); if (A.tex && move > 0.02) paint += between(a.paint, a.second) * 0.6; else if (A.glsl && /\buv\b/.test(A.glsl) && Math.hypot(a.uv[0] - b.uv[0], a.uv[1] - b.uv[1]) > 0.02 * s) paint += 0.06; }
  else paint += (A.tex !== B.tex ? 0.4 * Math.max(between(a.paint, a.second), between(b.paint, b.second)) : 0) + (A.glsl !== B.glsl ? 0.08 : 0) + ((A.shade ?? 'toon') !== (B.shade ?? 'toon') ? 0.08 : 0);
  const clear = Math.min(A.shade === 'glass' ? A.alpha ?? 0.3 : A.alpha ?? 1, B.shade === 'glass' ? B.alpha ?? 0.3 : B.alpha ?? 1), lines = a.p.cls.outlined && b.p.cls.outlined && Math.min(inkOf(A), inkOf(B)) > 0.1 && off(a.id - b.id) > 0.006; return { paint: Math.min(1, paint * clear), ink: lines ? 1 : 0 };
}

// ------------------------------------------------------------------------------------------------------- the quarrels

/** A bit of overlap, a few units wide at most. */
interface Patch { x: V3; n: V3; area: number; gap: number; tilt: number; a: Piece; b: Piece; same: number; paint: number; ink: number }
interface Place { key: string; a: string; b: string; patches: Patch[]; take: number; mid: V3; r: number }
interface View { eye: V3; f: V3; fov: number; r: V3; u: V3; tan: number; lap: number; s: number; where: string }

const nrm = (P: Float32Array, o: number): V3 => { const a = P[o + 3] - P[o], b = P[o + 4] - P[o + 1], c = P[o + 5] - P[o + 2], d = P[o + 6] - P[o], e = P[o + 7] - P[o + 1], f = P[o + 8] - P[o + 2], x = b * f - c * e, y = c * d - a * f, z = a * e - b * d, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
/** The normals of a whole heap, three numbers each; 0 0 0 for what has no area. */
const normals = (T: Tris): Float32Array => { const N = new Float32Array(T.n * 3); for (let t = 0; t < T.n; t++) N.set(nrm(T.pos, t * 9), t * 3); return N; };
const tag = (T: Tris, t: number): string => { const p = T.pieces[T.who[t]], from = makerOf(p.geo, T.nth[t]); return `${p.mat}${p.name ? ` (${p.name})` : ''}${from ? ` ${from}` : ''}`; };

/** Compares two triangles and leaves patches in `out`, by who is quarrelling. */
function compare(A: Tris, a: number, B: Tris, b: number, out: Map<string, Patch[]>): void {
  const p = A.pieces[A.who[a]], q = B.pieces[B.who[b]]; if (p.cls.transparent && q.cls.transparent) return; const oa = a * 9, ob = b * 9, n = nrm(A.pos, oa), m = nrm(B.pos, ob), dot = n[0] * m[0] + n[1] * m[1] + n[2] * m[2];
  if ((dot < 0 && !p.cls.double && !q.cls.double) || p.cls.sway !== q.cls.sway || p.cls.cloth !== q.cls.cloth) return;
  const P = A.pos, Q = B.pos, side = Math.sign(dot), gap = (x: number[]): number => ((x[0] - Q[ob]) * m[0] + (x[1] - Q[ob + 1]) * m[1] + (x[2] - Q[ob + 2]) * m[2]) * side; let lo = Infinity, hi = -Infinity; for (let i = 0; i < 9; i += 3) { const g = gap([P[oa + i], P[oa + i + 1], P[oa + i + 2]]); lo = Math.min(lo, g); hi = Math.max(hi, g); }
  if (lo > APART || hi < -APART) return; const area = overlap(P, oa, Q, ob, n); if (area < 0.002) return;
  if (hi - lo < 1e-7 && p.row === q.row && [0, 3, 6].some((s) => [0, 1, 2, 3, 4, 5, 6, 7, 8].every((i) => P[oa + i] === Q[ob + (i + s) % 9]))) return; // the same triangle twice: the same depth to the last bit, and always the same one is drawn last
  const mid = [0, 1, 2].map((k) => poly.reduce((s, x) => s + x[k], 0) / poly.length), d = differ(skin(A, a, mid), skin(B, b, mid)); if (d.paint < CONTRAST && !d.ink) return;
  const ta = tag(A, a), tb = tag(B, b), key = ta < tb ? `${ta}\n${tb}` : `${tb}\n${ta}`, tilt = Math.sqrt(Math.max(0, 1 - dot * dot)); let list = out.get(key); if (!list) out.set(key, (list = []));
  const cut = (x: number[], y: number[], z: number[], deep: number): void => {
    const s = 0.5 * Math.hypot((y[1] - x[1]) * (z[2] - x[2]) - (y[2] - x[2]) * (z[1] - x[1]), (y[2] - x[2]) * (z[0] - x[0]) - (y[0] - x[0]) * (z[2] - x[2]), (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]));
    if (s > 9 && deep < 9) { const xy = Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]), yz = Math.hypot(y[0] - z[0], y[1] - z[1], y[2] - z[2]), zx = Math.hypot(z[0] - x[0], z[1] - x[1], z[2] - x[2]); if (yz >= xy && yz >= zx) { [x, y, z] = [y, z, x]; } else if (zx >= xy) { [x, y, z] = [z, x, y]; } const h = [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2, (x[2] + y[2]) / 2]; cut(x, h, z, deep + 1); cut(h, y, z, deep + 1); return; }
    const c: V3 = [(x[0] + y[0] + z[0]) / 3, (x[1] + y[1] + z[1]) / 3, (x[2] + y[2] + z[2]) / 3], g = gap(c); if (s > 1e-4 && Math.abs(g) < APART + tilt * Math.sqrt(s)) list!.push({ x: c, n, area: s, gap: g, tilt, a: p, b: q, same: side, paint: d.paint, ink: d.ink });
  };
  for (let i = 1; i + 1 < poly.length; i++) cut(poly[0], poly[i], poly[i + 1], 0);
}

/** Everything in `T` against itself, and against `other`. Nearly all neighbours stand at an angle or lie in another plane: they are sent away here, before anything is measured. */
function search(T: Tris, tree: Tree, out: Map<string, Patch[]>, other?: { T: Tris; tree: Tree }): void {
  const P = T.pos, N = tree.normal;
  for (let i = 0; i < tree.n; i++) {
    const t = tree.order[i], o = t * 9, nx = N[t * 3], ny = N[t * 3 + 1], nz = N[t * 3 + 2], x0 = Math.min(P[o], P[o + 3], P[o + 6]), y0 = Math.min(P[o + 1], P[o + 4], P[o + 7]), z0 = Math.min(P[o + 2], P[o + 5], P[o + 8]), x1 = Math.max(P[o], P[o + 3], P[o + 6]), y1 = Math.max(P[o + 1], P[o + 4], P[o + 7]), z1 = Math.max(P[o + 2], P[o + 5], P[o + 8]);
    const ask = (O: Tris, U: Tree, after: number): void => {
      const Q = O.pos, M = U.normal; U.near(x0 - APART, y0 - APART, z0 - APART, x1 + APART, y1 + APART, z1 + APART, after, (u) => {
        const mx = M[u * 3], my = M[u * 3 + 1], mz = M[u * 3 + 2], dot = nx * mx + ny * my + nz * mz; if (dot < TILT && dot > -TILT) return; const q = u * 9, d = Q[q] * mx + Q[q + 1] * my + Q[q + 2] * mz, a = P[o] * mx + P[o + 1] * my + P[o + 2] * mz - d, b = P[o + 3] * mx + P[o + 4] * my + P[o + 5] * mz - d, c = P[o + 6] * mx + P[o + 7] * my + P[o + 8] * mz - d;
        if ((a > APART && b > APART && c > APART) || (a < -APART && b < -APART && c < -APART)) return; compare(T, t, O, u, out);
      });
    };
    ask(T, tree, i); if (other) ask(other.T, other.tree, -1);
  }
}

/** Splits what the same two lines of code quarrel about into places a few steps apart. */
function places(found: Map<string, Patch[]>, take: number): Place[] {
  const out: Place[] = [], C = 8;
  for (const [key, all] of found) {
    const cells = new Map<string, Patch[]>(); for (const p of all) { const k = p.x.map((v) => Math.floor(v / C)).join(); const l = cells.get(k); if (l) l.push(p); else cells.set(k, [p]); }
    for (const [start] of cells) {
      const todo = [start], patches: Patch[] = []; while (todo.length) { const k = todo.pop()!, l = cells.get(k); if (!l) continue; cells.delete(k); patches.push(...l); const [x, y, z] = k.split(',').map(Number); for (let i = 0; i < 27; i++) todo.push(`${x + (i % 3) - 1},${y + (Math.floor(i / 3) % 3) - 1},${z + Math.floor(i / 9) - 1}`); }
      if (!patches.length) continue; const area = patches.reduce((s, p) => s + p.area, 0), mid = [0, 1, 2].map((k) => patches.reduce((s, p) => s + p.x[k] * p.area, 0) / area) as V3, [a, b] = key.split('\n');
      out.push({ key, a, b, patches, take, mid, r: Math.max(...patches.map((p) => Math.hypot(p.x[0] - mid[0], p.x[1] - mid[1], p.x[2] - mid[2]))) + 2 });
    }
  }
  return out;
}

// ------------------------------------------------------------------------------------------------------- the race camera

function drive(T: TrackData): View[] {
  const out: View[] = [], id = T.info.id;
  T.routes.forEach((route, force) => {
    const keep = (C: THREE.PerspectiveCamera, s: number, where: string): void => { const e = C.matrixWorld.elements; out.push({ eye: [e[12], e[13], e[14]], f: [-e[8], -e[9], -e[10]], fov: C.fov, r: [e[0], e[1], e[2]], u: [e[4], e[5], e[6]], tan: Math.tan(C.fov * RAD / 2), lap: force, s, where }); };
    if (route.when === 'final') { // no bot gets there on the first lap: the camera drives alone
      const cam = new THREE.PerspectiveCamera(66, 16 / 9), v = new THREE.Vector3(); for (let i = 0; i < route.samples.length; i += 2) { const q = route.samples[i]; cam.position.copy(q.pos).addScaledVector(q.tan, -6.2).addScaledVector(q.up, 3.2); cam.up.copy(q.up); cam.lookAt(v.copy(q.pos).addScaledVector(q.tan, 4.4).addScaledVector(q.up, 2)); cam.updateMatrixWorld(); keep(cam, q.s, route.id); } return;
    }
    const R = new RaceSim(T, { mode: 'timetrial', trackId: id, cc: 150, laps: T.laps?.length ?? 1, mirror: false, cats: [ROSTER[0].id], players: [], items: 'none', seed: 3 } as unknown as RaceConfig), bot = R.bots[0]!; (bot as unknown as { skill: number }).skill = 0.9; bot.force = force; const cam = new ChaseCam(), c = R.cats[0], tr = R.trackers[0]; cam.shakeScale = 0;
    const long = T.laps ? 200 : 75; for (let i = 0; i < 60 * long && !R.finished[0]; i++) {
      for (let k = 0; k < 2; k++) { R.step([]); R.events.length = 0; } cam.update(1 / 60, c, c.pos, R.world, T.zones, 16 / 9); if (i % Math.round(EVERY * 60) || c.state === 'respawn') continue;
      if (force && tr.route !== force && out.length && i % 60) continue; keep(cam.camera, tr.s, T.routes[tr.route]?.id ?? 'main'); // the main road has been seen already
    }
  });
  return out;
}

interface Find { a: string; b: string; places: number; at: V3; s: number; where: string; area: number; gap: number; px: number; secs: number; paint: number; ink: boolean; score: number; /** Of the worst place alone. */ worst: number; cam: string }

/** Something that can stand in the way. */
interface Screen { T: Tris; tree: Tree; last: number }
/** What a quarrel is about, no matter how often: a shared prop looks the same wherever it stands and whatever it was told to look like. */
const cause = (side: string): string => side.replace(/ < .*/, '').replace(/\((\w+ [a-z-]+)[^)]*\)/i, '($1)');

/** How much of each place each view sees, and what comes of it. */
function judge(T: TrackData, all: Place[], views: View[], screens: Screen[], takes: number, bodies: Screen[] = []): Find[] {
  const out = new Map<string, Find>(), { fog, ink } = T.style, laps = T.routes.length, step = takes > 1 ? 3 : 1, each = EVERY * step; // moving things are looked at several times over: a third of the views does
  const blocked = (v: View, p: Patch, up: number, side: number, take: number): boolean => {
    const h = ((v.eye[0] - p.x[0]) * p.n[0] + (v.eye[1] - p.x[1]) * p.n[1] + (v.eye[2] - p.x[2]) * p.n[2]) * side;
    const row = Math.max(p.a.row, p.b.row), hides = (s: Screen, only: number): boolean => { const by = s.tree.ray(v.eye, p.x, (t, k) => { const q = s.T.pieces[s.T.who[t]]; if ((only && q.row !== only) || q.cls.transparent || (k < 0 && !q.cls.double) || (q.spec.glsl && !q.cls.outlined)) return false; return h * (1 - Math.abs(k)) > up + 0.004; }, s.last); if (by >= 0) s.last = by; return by >= 0; };
    return screens.some((s) => hides(s, 0)) || (row > 0 && !!bodies[take] && hides(bodies[take], row)); // what is in the way travels along: the floor of a carriage hides the feet of its seats
  };
  for (const place of all) {
    const area = place.patches.reduce((s, p) => s + p.area, 0), least = Math.min(...place.patches.map((p) => Math.abs(p.gap) - p.tilt * Math.sqrt(p.area) / 2)), secs = new Float64Array(laps), score = new Float64Array(laps); let best = 0, seen: View | null = null, at: Patch | null = null;
    for (let i = 0; i < views.length; i += step) {
      const v = views[i], dx = place.mid[0] - v.eye[0], dy = place.mid[1] - v.eye[1], dz = place.mid[2] - v.eye[2], far = Math.hypot(dx, dy, dz); if (far - place.r > REACH || (far > place.r + 1 && area * (540 / v.tan / (far - place.r)) ** 2 < PIXELS) || least > SLACK + SAFE * STEP * (far + place.r) ** 2 || dx * v.f[0] + dy * v.f[1] + dz * v.f[2] < -place.r) continue;
      const focus = 540 / v.tan, seenBy: { p: Patch; px: number; loud: number; side: number; up: number }[] = []; let px = 0;
      for (const p of place.patches) {
        const x = p.x[0] - v.eye[0], y = p.x[1] - v.eye[1], z = p.x[2] - v.eye[2], deep = x * v.f[0] + y * v.f[1] + z * v.f[2]; if (deep < 0.5 || Math.abs(x * v.r[0] + y * v.r[1] + z * v.r[2]) > deep * v.tan * 16 / 9 || Math.abs(x * v.u[0] + y * v.u[1] + z * v.u[2]) > deep * v.tan) continue;
        const l = Math.hypot(x, y, z), face = -(x * p.n[0] + y * p.n[1] + z * p.n[2]) / l, side = Math.sign(face), c = Math.abs(face); if (c < 0.01 || (side < 0 && !p.a.cls.double) || (side * p.same < 0 && !p.b.cls.double)) continue;
        // rounding of depth; rounding of the corners on the screen, which counts on a floor that rises steeply in depth; and of the arithmetic in the vertex shader
        const need = SAFE * STEP * deep * deep * c + deep * Math.sqrt(1 - c * c) / (focus * 256) + 2.4e-7 * Math.max(50, Math.abs(p.x[0]), Math.abs(p.x[1]), Math.abs(p.x[2])), half = p.tilt * Math.sqrt(p.area) / 2; let share = Math.max(0, Math.min(1, 1.5 * (1 - Math.abs(p.gap) / need)));
        if (half > need * 0.1) { share = Math.max(0, Math.min(p.gap + half, need) - Math.max(p.gap - half, -need)) / (2 * half); if ((2 * need / p.tilt) * focus / deep < 2) share = 0; /* they cross in a clean line */ } if (share <= 0) continue;
        const mist = Math.min(1, Math.max(0, (l - fog.near) / Math.max(fog.far - fog.near, 0.01))), veil = 1 - Math.min(1 - (1 - mist) ** 2, fog.max ?? 1), lines = p.ink && ink.strength > 0 && deep < (ink.fadeNear ?? 60) * 1.6 ? SCRIBBLE : 0, loud = Math.max(p.paint, lines) * veil; if (loud < CONTRAST) continue;
        const s = p.area * c * (focus / deep) ** 2 * share; seenBy.push({ p, px: s, loud, side, up: Math.max(0, -p.gap * side) }); px += s;
      }
      if (px < PIXELS) continue; seenBy.sort((a, b) => b.px * b.loud - a.px * a.loud); let open = 0, asked = 0, loud = 0, first: Patch | null = null; for (const q of seenBy.slice(0, 6)) { asked += q.px; if (blocked(v, q.p, q.up, q.side, place.take)) continue; open += q.px; loud += q.px * q.loud; first ??= q.p; }
      px *= open / asked; if (px < PIXELS) continue; loud /= open; secs[v.lap] += each; score[v.lap] += each * Math.min(px, 20000) * loud / 100; if (px > best) { best = px; seen = v; at = first; }
    }
    if (!at || !seen) continue; const key = [cause(place.a), cause(place.b)].sort().join('\n'), time = Math.max(...secs) / takes, had = out.get(key);
    if (time < SECONDS / takes) continue; const total = Math.max(...score) / takes, f: Find = { a: place.a, b: place.b, places: 1, at: at.x, s: seen.s, where: seen.where, area, gap: at.gap, px: best, secs: time, paint: at.paint, ink: !!at.ink, score: total, worst: total, cam: `cam:${[...seen.eye, ...at.x].map((v) => v.toFixed(1)).join()},${seen.fov.toFixed(0)}` };
    if (!had) { out.set(key, f); continue; } const n = had.places + (place.take === 0 || takes === 1 ? 1 : 0), sum = had.score + total, longest = takes > 1 ? had.secs + time : Math.max(had.secs, time); if (f.worst > had.worst) Object.assign(had, f); had.places = n; had.score = sum; had.secs = longest;
  }
  return [...out.values()].sort((a, b) => b.score - a.score);
}

// ------------------------------------------------------------------------------------------------------- a whole track

/** Moments at which moving things are looked at: laps in the middle of the race, and the last one. */
const TIMES: [number, MotionContext][] = [[2, { leaderLap: 1, finalT: -1 }], [7.3, { leaderLap: 1, finalT: -1 }], [16.1, { leaderLap: 1, finalT: -1 }], [41.7, { leaderLap: 2, finalT: -1 }], [84.4, { leaderLap: 3, finalT: 4.4 }], [103, { leaderLap: 3, finalT: 23 }]];

function check(T: TrackData, views = drive(T)): { finds: Find[]; pads: string[] } {
  const { still, moving } = collect(T), eyes = views.filter((_, i) => i % 3 === 0), all: Place[] = [];
  const visible = (H: Tris, N: Float32Array): Uint32Array => { // only what some camera sees from the front, not too far away
    const out: number[] = [], P = H.pos; let last = 0;
    for (let t = 0; t < H.n; t++) { const o = t * 9, n = [N[t * 3], N[t * 3 + 1], N[t * 3 + 2]], two = H.pieces[H.who[t]].cls.double, big = Math.max(Math.abs(P[o] - P[o + 3]), Math.abs(P[o + 1] - P[o + 4]), Math.abs(P[o + 2] - P[o + 5]), Math.abs(P[o] - P[o + 6]), Math.abs(P[o + 1] - P[o + 7]), Math.abs(P[o + 2] - P[o + 8])), far = (REACH + big) ** 2; if (n[0] === 0 && n[1] === 0 && n[2] === 0) continue;
      for (let i = 0; i < eyes.length; i++) { const k = (last + i) % eyes.length, e = eyes[k].eye, x = e[0] - P[o], y = e[1] - P[o + 1], z = e[2] - P[o + 2]; if (x * x + y * y + z * z < far && (two || x * n[0] + y * n[1] + z * n[2] > 0)) { last = k; out.push(t); break; } } }
    return Uint32Array.from(out);
  };
  const flat = normals(still), tree = new Tree(still.pos, visible(still, flat), flat), found = new Map<string, Patch[]>(), screens: Screen[] = [{ T: still, tree, last: -1 }], local = moving.pos.slice(), M = TIMES.map(() => T.movers.map(() => new THREE.Matrix4())), p = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  TIMES.forEach(([t, ctx], take) => T.movers.forEach((m, i) => { m.motion(t, p.set(0, 0, 0), q.identity(), ctx); M[take][i].compose(p, q, one); }));
  const move = (take: number): void => { for (let i = 0; i < moving.n; i++) { const e = M[take][moving.pieces[moving.who[i]].row - 1].elements; for (let k = i * 9; k < i * 9 + 9; k += 3) { const x = local[k], y = local[k + 1], z = local[k + 2]; moving.pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; moving.pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; moving.pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } } };
  // what only sways or nods hides what is behind it as well as any wall
  const stays = T.movers.map((_, i) => M.every((m) => m[i].elements.every((e, k) => Math.abs(e - M[1][i].elements[k]) < 0.6))), rest = Uint32Array.from({ length: moving.n }, (_, i) => i).filter((i) => stays[moving.pieces[moving.who[i]].row - 1]);
  if (rest.length) { move(1); screens.push({ T: moving, tree: new Tree(moving.pos.slice(), rest, normals(moving)), last: -1 }); }
  search(still, tree, found); all.push(...places(found, 0)); const finds = judge(T, all, views, screens, 1);
  if (moving.n) {
    const later: Place[] = [], bodies: Screen[] = []; TIMES.forEach((_, take) => { move(take); const N = normals(moving), pick = visible(moving, N); if (!pick.length) return; const met = new Map<string, Patch[]>(), body = new Tree(moving.pos.slice(), pick, N); bodies[take] = { T: moving, tree: body, last: -1 }; search(moving, body, met, { T: still, tree }); later.push(...places(met, take)); });
    const often = new Map<string, Set<number>>(); for (const l of later) { let s = often.get(l.key); if (!s) often.set(l.key, (s = new Set())); s.add(l.take); } // what merely flies through a wall touches it once
    finds.push(...judge(T, later.filter((l) => often.get(l.key)!.size > 1), views, screens, TIMES.length, bodies)); finds.sort((a, b) => b.score - a.score);
  }
  return { finds, pads: sunk(still, tree, views) };
}

/** Boost pads of which only a corner looks out of the road. Gravity may point anywhere: the upper face of a pad is the one that the nearest camera sees. */
function sunk(H: Tris, tree: Tree, views: View[]): string[] {
  const pads = new Map<string, { from: string; in: number; all: number; at: V3; cam: string }>(), arrows = (t: number): boolean => { const p = H.pieces[H.who[t]]; return /^boost/.test(p.mat) && p.spec.tex === 'arrows'; };
  for (let t = 0; t < H.n; t++) {
    if (!arrows(t)) continue; const p = H.pieces[H.who[t]], o = t * 9, P = H.pos, n = nrm(P, o), edge = [[0, 3], [3, 6], [6, 0]].map(([a, b]) => Math.hypot(P[o + a] - P[o + b], P[o + a + 1] - P[o + b + 1], P[o + a + 2] - P[o + b + 2])); if (Math.min(...edge) < 1) continue; // the thin sides
    const at = [0, 1, 2].map((k) => (P[o + k] + P[o + 3 + k] + P[o + 6 + k]) / 3) as V3; let near = Infinity, nice = Infinity, eye = at, from = at;
    for (const v of views) { const x = at[0] - v.eye[0], y = at[1] - v.eye[1], z = at[2] - v.eye[2], d = Math.hypot(x, y, z); if (d < near) { near = d; eye = v.eye; } if (Math.abs(d - 11) < nice && x * v.f[0] + y * v.f[1] + z * v.f[2] > 0) { nice = Math.abs(d - 11); from = v.eye; } }
    if ((eye[0] - at[0]) * n[0] + (eye[1] - at[1]) * n[1] + (eye[2] - at[2]) * n[2] <= 0) continue;
    const key = `${H.who[t]} ${p.geo.id[p.geo.index[H.nth[t] * 3]]}`, c = pads.get(key) ?? { from: makerOf(p.geo, H.nth[t]), in: 0, all: 0, at, cam: `cam:${[...from, ...at].map((v) => v.toFixed(1)).join()}` }; pads.set(key, c);
    // whatever is higher than a paw above the pad stands on it, or hangs over it
    for (let i = 0; i < 36; i++) { let u = ((i % 6) + 0.5) / 6, v = (Math.floor(i / 6) + 0.5) / 6; if (u + v > 1) { u = 1 - u; v = 1 - v; } const x = [0, 1, 2].map((k) => P[o + k] + (P[o + 3 + k] - P[o + k]) * u + (P[o + 6 + k] - P[o + k]) * v), up = x.map((w, k) => w + n[k] * 0.3); c.all++; if (tree.ray(up, x, (q, k) => k > 0 && k < 0.999 && !arrows(q) && !H.pieces[H.who[q]].cls.transparent) >= 0 && tree.ray(x.map((w, k) => w + n[k]), x, (q, k) => k > 0 && k < 0.999 && arrows(q)) < 0) c.in++; /* or its stripes go on higher up */ }
  }
  return [...pads.values()].filter((c) => c.in / c.all > 0.25 /* paws have been printed on them, and sand blows over a corner */).map((c) => `${c.from}: ${Math.round((100 * c.in) / c.all)} % of the boost pad at ${c.at.map((v) => v.toFixed(1)).join(' ')} is under the road${look ? `\n          ${c.cam}` : ''}`);
}

// ------------------------------------------------------------------------------------------------------- telling

const args = process.argv.slice(2), what = args.find((a) => !a.startsWith('--')), more = args.includes('--more'), look = args.includes('--look');
const FAINT = 1;
function tell(id: string, r: { finds: Find[]; pads: string[] }, ms: number): boolean {
  const loud = r.finds.filter((f) => f.score >= FAINT), list = more ? r.finds : loud; console.log(`${id}: ${loud.length} to mend in ${loud.reduce((s, f) => s + f.places, 0)} places, ${r.finds.length - loud.length} faint${r.pads.length ? `, ${r.pads.length} sunken pads` : ''} (${(ms / 1000).toFixed(1)} s)`);
  for (const f of list) console.log(`  ${f.score.toFixed(1).padStart(6)}  ${f.where} s ${f.s.toFixed(0)}, at ${f.at.map((v) => v.toFixed(1)).join(' ')}: ${f.places > 1 ? `${f.places} places, the worst ` : ''}${f.area.toFixed(1)} square units, gap ${Math.abs(f.gap) < 5e-5 ? '0' : Math.abs(f.gap).toFixed(4)}, up to ${Math.round(f.px)} pixels, ${f.secs.toFixed(1)} s, ${f.paint >= CONTRAST ? `paint ${f.paint.toFixed(2)}` : 'ink lines only'}\n          ${f.a}\n          ${f.b}${look ? `\n          ${f.cam}` : ''}`);
  for (const p of r.pads) console.log(`  pad     ${p}`); return loud.length + r.pads.length > 0;
}

/** Walls side by side, 30 units each, and somebody who walks past them. Every pair of materials is called after its wall. */
function test(): boolean {
  const k = new TrackKit(INFO.kitchen, {}), bad: string[] = [], good: string[] = [], RED = '#d8342c', BLUE = '#2f6fd8'; let x = 0; k.mat('front', { color: '#8a8a8a' });
  const wall = (list: string[], name: string, build: (a: string, b: string) => void, a: Partial<MatSpec> = {}, b: Partial<MatSpec> = {}): void => { list.push(name); k.mat(`${name}-a`, { color: RED, ...a }); k.mat(`${name}-b`, { color: BLUE, ...b }); k.group({ at: [x, 0, 0] }, () => build(`${name}-a`, `${name}-b`)); x += 30; };
  const box = (mat: string, w: number, h: number, z: number, y = 0): unknown => k.box(w, h, 2, { mat, at: [0, y, z - 1] }), slide = (name: string, mat: string, at: number, z: (t: number) => number): unknown => k.mover(name, { motion: (t, pos) => { pos.set(at, 2, z(t)); }, build: () => k.box(5, 5, 2, { mat, at: [0, 0, -1] }) });
  wall(bad, 'same-plane', (a, b) => { box(a, 12, 10, 0); box(b, 6, 5, 0, 2); });
  wall(bad, 'hair-apart', (a, b) => { box(a, 12, 10, 0); box(b, 6, 5, 0.0004, 2); });
  wall(bad, 'two-sided', (a, b) => { k.add({ p: [-5, 0, 0, 5, 0, 0, 5, 8, 0, -5, 8, 0], n: [0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1], uv: [0, 0, 1, 0, 1, 1, 0, 1], i: [0, 2, 1, 0, 3, 2] }, { mat: a, solid: false }); box(b, 8, 6, 0, 1); }, { double: true });
  wall(bad, 'sliding', (a, b) => { box(a, 20, 10, 0); const at = x; slide('slider', b, at, () => 0); });
  wall(bad, 'pattern', (a, b) => { box(a, 12, 10, 0); box(b, 6, 5, 0, 2.4); }, { tex: 'stripes', color2: '#ffffff' }, { tex: 'stripes', color: RED, color2: '#ffffff' });
  wall(good, 'finger-apart', (a, b) => { box(a, 12, 10, 0); box(b, 6, 5, 0.05, 2); });
  wall(good, 'back-to-back', (a, b) => { box(a, 12, 5, 0); box(b, 12, 5, 0, 5); });
  wall(good, 'glass', (a, b) => { box(a, 12, 10, 0); box(b, 6, 5, 0, 2); }, { shade: 'glass', alpha: 0.3 }, { shade: 'glass', alpha: 0.3 });
  wall(good, 'buried', (a, b) => { box(a, 12, 10, -3); box(b, 6, 5, -3, 2); k.box(20, 14, 1, { mat: 'front', at: [0, 0, 0] }); });
  wall(good, 'crossing', (a, b) => { box(a, 12, 10, 0); k.box(6, 5, 2, { mat: b, at: [0, 2, -1], rot: [0, 20, 0] }); });
  wall(good, 'same-paint', (a, b) => { box(a, 12, 10, 0); box(b, 6, 5, 0, 2); }, { ink: 0 }, { color: RED, ink: 0 });
  wall(good, 'passing', (a, b) => { box(a, 20, 10, 0); const at = x; slide('passer', b, at, (t) => 4 - t); });
  wall(good, 'bare-paint', (a) => { box(a, 12, 10, 0); k.sign({ at: [0, 5, 0], size: [8, 4], text: 'PAINT', fg: BLUE }); });
  k.mat('floor', { color: '#c8b48a' }); k.box(x + 60, 1, 60, { mat: 'floor', at: [x / 2, -1, 24] });
  k.boostPad([20, -0.15, 18], [2, 0, 0]); k.boostPad([60, 0.02, 18], 0);
  k.main([{ p: [0, 0, 20] }, { p: [x, 0, 20] }, { p: [x, 0, 45] }, { p: [0, 0, 45] }]); k.start([10, 0, 20], 90);
  const views: View[] = []; for (let at = -10; at < x; at += 1) { const roll = 0.03 * Math.sin(at), r: V3 = [Math.cos(roll), Math.sin(roll), 0], u: V3 = [-Math.sin(roll), Math.cos(roll), 0]; views.push({ eye: [at, 6, 34], f: [0, 0, -1], r, u, fov: 66, tan: Math.tan(33 * RAD), lap: 0, s: at, where: 'test' }); }
  const { finds, pads: low } = check(k.finish(), views), hit = (name: string): boolean => finds.some((f) => f.score > 0 && (f.a + f.b).includes(`${name}-`)); let ok = true;
  const say = (fine: boolean, text: string): void => { if (!fine) ok = false; console.log(`  ${fine ? 'ok   ' : 'WRONG'} ${text}`); };
  for (const n of bad) say(hit(n), `${n} flickers`); for (const n of good) say(!hit(n), `${n} is harmless`); say(low.length === 1, 'one of two boost pads is sunk'); return ok;
}

if (!what && !args.includes('--test')) { console.log('Which track? node tools/flicker.ts <track|all> [--more] [--look], or --test'); process.exit(1); }
if (what === 'all') {
  const ids = Object.keys(INFO).filter((i) => existsSync(new URL(`../src/track/defs/${defFile(i)}.ts`, import.meta.url))); let bad = 0;
  const run = (id: string): Promise<void> => new Promise((done) => { const p = spawn(process.execPath, [process.argv[1], id, ...args.filter((a) => a.startsWith('--'))], { stdio: ['ignore', 'pipe', 'pipe'] }); let text = ''; p.stdout.on('data', (d) => (text += d)); p.stderr.on('data', (d) => (text += d)); p.on('exit', (code) => { if (code) bad++; console.log(text.trimEnd()); done(); }); });
  await Promise.all([0, 1].map(async () => { for (let id = ids.shift(); id; id = ids.shift()) await run(id); })); process.exit(bad ? 1 : 0);
} else if (what) {
  watchTheKit(); const t0 = performance.now(), { track } = (await import(`../src/track/defs/${defFile(what)}.ts`)) as { track: { build(): TrackData } }; const r = check(track.build()); process.exit(tell(what, r, performance.now() - t0) ? 1 : 0);
} else { watchTheKit(); process.exit(test() ? 0 : 1); }
