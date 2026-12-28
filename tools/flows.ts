// Does everything that pushes push the way it looks? Belts, escalators, currents, wind, water, boost pads and whatever has arrows on it.
//   node tools/flows.ts <track|all|a,b> [--mirror] [--all]     Backsides as <track>-b. Without --all only what is wrong or worth a look; exit code 1 if something is WRONG
//   node tools/flows.ts --test                                 a tiny course with honest and lying belts: does the tool tell them apart?
//
// A picture says where it goes in four ways, and all of them are read here: `scroll` in the material, arrows in the texture (they point toward +V), `time` in its GLSL, and chevrons in its GLSL. For the last two every sum in the code is
// taken out and worked out by a small calculator: one with the time in it (`uv.y*.09 - time*2.7`) is asked which way its pattern travels, and one that bends in the middle of the road (`uv.y/6. - abs(uv.x)*.12`) which way its tips point.
// All of it is laid on the triangle that is really seen on top of the place, through its texture coordinates, so uvRot, uvAt, a turned group, a Backside or a mirror cannot fool anybody. The push is what the simulation adds: SurfSpec.push, and
// zones of wind and current. The road is the route nearest to it. Signs are not looked at.
//
//   WRONG   the picture runs, or its arrows point, against the push; arrows that run backwards; arrows of a boost pad, or on a road that pushes nobody, against the road
//   HIDDEN  it pushes against the road and nothing in the picture says so
//   look    it pushes and its picture stands still; it pushes against the road and says so (an obstacle: is there a way past?); the picture runs against the road and nobody is pushed
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { RF } from '../src/core/types.ts';
import type { GeoData, MatSpec, MotionContext, RouteSample, SurfSpec, TrackData, TrackDef, V3, ZoneData } from '../src/core/types.ts';
import { TEX_INFO } from '../src/gfx/texinfo.ts';
import { defFile, INFO, TRACK_IDS } from '../src/track/infos.ts';
import { TrackKit } from '../src/track/kit.ts';
import { mirrorTrack } from '../src/track/mirror.ts';

/** Slower than this (units/s) nobody sees a picture run, or feels a push. */
const SLOW = 0.6;
/** How far the picture may be above the ground that pushes, or below it. */
const OVER = 1.4, UNDER = 0.7;
const CELL = 6;

// ------------------------------------------------------------------------------------------------- a calculator for sums in GLSL

type Val = number[]; type Env = (name: string) => Val;
const each = (a: Val, b: Val, f: (x: number, y: number) => number): Val => (a.length === 1 ? b.map((y) => f(a[0], y)) : b.length === 1 ? a.map((x) => f(x, b[0])) : a.map((x, i) => f(x, b[i])));
const F1: Record<string, (x: number) => number> = { sin: Math.sin, cos: Math.cos, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, sqrt: Math.sqrt, exp: Math.exp, sign: Math.sign, fract: (x) => x - Math.floor(x), log: Math.log, radians: (x) => (x * Math.PI) / 180, tan: Math.tan, asin: Math.asin, acos: Math.acos };
const F2: Record<string, (x: number, y: number) => number> = { min: Math.min, max: Math.max, mod: (x, y) => x - y * Math.floor(x / y), pow: (x, y) => Math.max(0, x) ** y, step: (e, x) => (x < e ? 0 : 1), atan: Math.atan2 };
/** Not the real noise, only something that stands still when what goes into it does. */
const still = (a: Val): Val => [0.5 + a.reduce((s, x, i) => s + Math.sin(x * 0.9 + i * 1.7 + 0.4), 0) / (2 * a.length)];
function call(name: string, A: Val[]): Val {
  if (name === 'float') return [A[0][0]]; const vec = /^i?vec([234])$/.exec(name); if (vec) { const l = A.flat(), n = +vec[1]; return l.length === 1 ? Array.from({ length: n }, () => l[0]) : l.slice(0, n); }
  if (name === 'atan' && A.length === 1) return A[0].map(Math.atan); if (F1[name] && A.length === 1) return A[0].map(F1[name]); if (F2[name] && A.length === 2) return each(A[0], A[1], F2[name]);
  if (name === 'length') return [Math.hypot(...A[0])]; if (name === 'dot') return [A[0].reduce((s, x, i) => s + x * A[1][i], 0)]; if (name === 'normalize') { const l = Math.hypot(...A[0]) || 1; return A[0].map((x) => x / l); } if (name === 'distance') return [Math.hypot(...each(A[0], A[1], (x, y) => x - y))];
  if (name === 'clamp') return each(each(A[0], A[1], Math.max), A[2], Math.min); if (name === 'mix') { const d = each(A[1], A[0], (y, x) => y - x); return each(A[0], each(d, A[2], (x, y) => x * y), (x, y) => x + y); }
  if (name === 'smoothstep') { const t = each(each(A[2], A[0], (x, a) => x - a), each(A[1], A[0], (b, a) => b - a), (x, y) => Math.min(1, Math.max(0, x / y))); return t.map((x) => x * x * (3 - 2 * x)); }
  if (/^(hash|noise|fbm|vnoise)/.test(name)) return still(A.flat()); if (name === 'fwidth') return A[0].map(() => 0.01);
  throw new Error(`? ${name}()`);
}
const AXES = 'xyzwrgbastpq';
function work(src: string, env: Env): Val {
  const T = src.match(/\d+\.?\d*(?:e-?\d+)?|\.\d+|[A-Za-z_]\w*|[<>=!]=|&&|\|\||\S/g) ?? []; let i = 0;
  const need = (c: string): void => { if (T[i++] !== c) throw new Error(`? ${T[i - 1]}`); };
  const pick = (): Val => { const c = or(); if (T[i] !== '?') return c; i++; const a = pick(); need(':'); const b = pick(); return c[0] ? a : b; };
  const or = (): Val => { let a = and(); while (T[i] === '||') { i++; const b = and(); a = [a[0] || b[0] ? 1 : 0]; } return a; }, and = (): Val => { let a = less(); while (T[i] === '&&') { i++; const b = less(); a = [a[0] && b[0] ? 1 : 0]; } return a; };
  const less = (): Val => { const a = sum(), c = T[i]; if (!/^(<|>|<=|>=|==|!=)$/.test(c ?? '')) return a; i++; const b = sum(); return [(c === '<' ? a[0] < b[0] : c === '>' ? a[0] > b[0] : c === '<=' ? a[0] <= b[0] : c === '>=' ? a[0] >= b[0] : c === '==' ? a[0] === b[0] : a[0] !== b[0]) ? 1 : 0]; };
  const sum = (): Val => { let a = prod(); while (T[i] === '+' || T[i] === '-') { const p = T[i++] === '+'; a = each(a, prod(), (x, y) => (p ? x + y : x - y)); } return a; };
  const prod = (): Val => { let a = one(); while (T[i] === '*' || T[i] === '/') { const p = T[i++] === '*'; a = each(a, one(), (x, y) => (p ? x * y : x / y)); } return a; };
  const one = (): Val => {
    const t = T[i++]; if (t === undefined) throw new Error('? end'); let a: Val;
    if (t === '-') return one().map((x) => -x); if (t === '+') return one();
    if (t === '(') { a = pick(); need(')'); } else if (/^[\d.]/.test(t)) a = [parseFloat(t)];
    else if (/^\w/.test(t)) { if (T[i] === '(') { i++; const A: Val[] = []; if (T[i] !== ')') { A.push(pick()); while (T[i] === ',') { i++; A.push(pick()); } } need(')'); a = call(t, A); } else a = env(t); } else throw new Error(`? ${t}`);
    while (T[i] === '.' || T[i] === '[') { if (T[i++] === '.') { const from = a; a = [...T[i++]].map((c) => from[AXES.indexOf(c) & 3]); } else { a = [a[sum()[0]]]; need(']'); } }
    if (a.some((x) => x === undefined)) throw new Error('? swizzle'); return a;
  };
  const r = pick(); if (i < T.length) throw new Error(`? ${T[i]}`); return r;
}

// ------------------------------------------------------------------------------------------------------- which way does a paint run

/** One pattern: what the sum is worth at this texture coordinate, this place and this time. */
interface Run { text: string; at: (u: number, v: number, p: Vector3, t: number, wear: number) => Val }
interface Paint { spec: MatSpec; arrows: boolean; scale: number; scroll: [number, number]; runs: Run[]; /** Sums that may bend in the middle of the road. */ bends: Run[]; /** Sums with the time in them that the calculator does not understand. */ unread: string[] }
const paints = new WeakMap<MatSpec, Paint>();
function read(spec: MatSpec): Paint {
  const had = paints.get(spec); if (had) return had;
  const scale = spec.scale ?? (spec.tex ? TEX_INFO[spec.tex].scale : 1), scroll = spec.scroll ?? [0, 0], out: Paint = { spec, arrows: spec.tex === 'arrows', scale, scroll, runs: [], bends: [], unread: [] }; paints.set(spec, out);
  const code = (spec.glsl ?? '').replace(/\/\/.*$/gm, '').replace(/^#.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''); if (!/\b(time|uv)\b/.test(code)) return out;
  // names given to things on the way: the last one before it counts
  const given: { name: string; expr: string; at: number }[] = [];
  for (const m of code.matchAll(/\b(?:const )?(float|vec2|vec3|vec4)\s+(?=\w+\s*=)/g)) {
    let a = m.index + m[0].length; for (;;) { const n = /^\s*(\w+)\s*=?/.exec(code.slice(a)); if (!n) break; let b = a + n[0].length, deep = 0; const from = b; while (b < code.length && !(deep === 0 && /[,;)]/.test(code[b]))) { if (/[([]/.test(code[b])) deep++; else if (/[)\]]/.test(code[b])) deep--; b++; } if (n[0].endsWith('=')) given.push({ name: n[1], expr: code.slice(from, b), at: b }); if (code[b] !== ',') break; a = b + 1; }
  }
  const about = (word: string): RegExp => { const L = new Set([word]); for (const g of given) if (new RegExp(`\\b(${[...L].join('|')})\\b`).test(g.expr)) L.add(g.name); return new RegExp(`\\b(?:${[...L].join('|')})\\b`, 'g'); };
  const seen = new Set<string>(), P = new Vector3();
  for (const word of ['time', 'uv']) for (const m of code.matchAll(about(word))) {
    let a = m.index, b = m.index, deep = 0; while (a > 0) { const c = code[a - 1]; if (/[)\]]/.test(c)) deep++; else if (/[([]/.test(c)) { if (!deep) break; deep--; } else if (!deep && /[,;=<>?:{}&|]/.test(c)) break; a--; }
    deep = 0; while (b < code.length) { const c = code[b]; if (/[([]/.test(c)) deep++; else if (/[)\]]/.test(c)) { if (!deep) break; deep--; } else if (!deep && /[,;<>?:{}&|]/.test(c)) break; b++; }
    const text = code.slice(a, b).trim(); if (seen.has(word + text) || /^(float|vec\d)\s/.test(text)) continue; seen.add(word + text);
    const env = (u: number, v: number, p: Vector3, t: number, wear: number, before: number, deep = 0): Env => (name) => {
      if (name === 'time') return [t]; if (name === 'uv') return [u / scale + scroll[0] * t, v / scale + scroll[1] * t]; if (name === 'wpos') return [p.x, p.y, p.z]; if (name === 'n') return [0, 1, 0]; if (name === 'uWear') return [wear, wear, wear, wear]; if (name === 'cameraPosition') return [0, 0, 0]; if (/^(albedo|emissive|uColor)$/.test(name)) return [0.5, 0.5, 0.5]; if (name === 'alpha') return [1];
      let g; for (const q of given) if (q.name === name && q.at < before) g = q; if (!g || deep > 12) throw new Error(`? ${name}`); return work(g.expr, env(u, v, p, t, wear, g.at - g.expr.length, deep + 1));
    };
    const at: Run['at'] = (u, v, p, t, wear) => work(text, env(u, v, p, t, wear, a)); try { at(3.3, 4.7, P.set(1, 2, 3), 5, 0); (word === 'time' ? out.runs : out.bends).push({ text, at }); } catch (e) { if (word === 'time') out.unread.push(`${text} (${(e as Error).message})`); }
  }
  return out;
}

// ------------------------------------------------------------------------------------------------------- what is seen where

const names = new WeakMap<object, string>();
interface Tri { a: Vector3; b: Vector3; c: Vector3; n: Vector3; uv: number[]; mat: string; from: string; /** Speed of the thing it belongs to. */ v?: Vector3 }
const key = (x: number, y: number, z: number): number => (Math.floor(x / CELL) + 512) * 1048576 + (Math.floor(y / CELL) + 512) * 1024 + Math.floor(z / CELL) + 512;
class Seen {
  readonly want = new Set<number>(); private cells = new Map<number, Tri[]>(); private T: TrackData; private ctx: MotionContext; private t: number;
  constructor(T: TrackData, t: number, ctx: MotionContext) { this.T = T; this.t = t; this.ctx = ctx; }
  ask(p: Vector3, r = 3): void { for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) this.want.add(key(p.x + x * r, p.y + y * r, p.z + z * r)); }
  private put(g: GeoData, mat: string, from: string, M?: Matrix4, v?: Vector3): void {
    const I = g.index, P = g.position, U = g.uv, flip = !!M && M.determinant() < 0;
    for (let q = 0; q < I.length; q += 3) {
      const k = [I[q], I[q + (flip ? 2 : 1)], I[q + (flip ? 1 : 2)]], [a, b, c] = k.map((i) => { const x = new Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); return M ? x.applyMatrix4(M) : x; });
      const lo = [Math.min(a.x, b.x, c.x), Math.min(a.y, b.y, c.y), Math.min(a.z, b.z, c.z)].map((x) => Math.floor(x / CELL)), hi = [Math.max(a.x, b.x, c.x), Math.max(a.y, b.y, c.y), Math.max(a.z, b.z, c.z)].map((x) => Math.floor(x / CELL));
      let tri: Tri | null = null;
      for (let x = Math.max(lo[0], -400); x <= Math.min(hi[0], 400); x++) for (let y = Math.max(lo[1], -400); y <= Math.min(hi[1], 400); y++) for (let z = Math.max(lo[2], -400); z <= Math.min(hi[2], 400); z++) {
        const w = (x + 512) * 1048576 + (y + 512) * 1024 + z + 512; if (!this.want.has(w)) continue;
        tri ??= { a, b, c, n: b.clone().sub(a).cross(c.clone().sub(a)).normalize(), uv: k.flatMap((i) => [U[i * 2], U[i * 2 + 1]]), mat, from, v }; const l = this.cells.get(w); if (l) l.push(tri); else this.cells.set(w, [tri]);
      }
    }
  }
  build(): void {
    const { T, t, ctx } = this; for (const p of T.parts) this.put(p.geo, p.mat, '');
    for (const i of T.instanced) for (let m = 0; m < i.matrices.length; m += 16) { const M = new Matrix4().fromArray(i.matrices, m); for (const p of i.parts) this.put(p.geo, p.mat, `prop ${names.get(i.parts) ?? ''}`, M); }
    const a = new Vector3(), b = new Vector3(), q = new Quaternion(), r = new Quaternion(), one = new Vector3(1, 1, 1);
    for (const m of T.movers) { m.motion(t + 0.02, b.set(0, 0, 0), r.identity(), ctx); m.motion(t, a.set(0, 0, 0), q.identity(), ctx); const v = b.clone().sub(a).divideScalar(0.02); if (v.length() > 80) v.set(0, 0, 0); const M = new Matrix4().compose(a, q, one); for (const p of m.parts) this.put(p.geo, p.mat, `mover ${m.name}`, M, v); }
  }
  /** What a cat at `p` with this `up` has under its paws, the uppermost first, with the texture coordinates of the place. */
  under(p: Vector3, up: Vector3, over = OVER, below = UNDER): { tri: Tri; h: number; uv: [number, number] }[] {
    const out: { tri: Tri; h: number; uv: [number, number] }[] = [], e1 = new Vector3(), e2 = new Vector3(), s = new Vector3(), h = new Vector3(), q = new Vector3(), done = new Set<Tri>(); const from = p.clone().addScaledVector(up, over), d = up.clone().negate();
    for (const at of [0, 0.5, 1]) for (const tri of this.cells.get(key(from.x + d.x * (over + below) * at, from.y + d.y * (over + below) * at, from.z + d.z * (over + below) * at)) ?? []) {
      if (done.has(tri) || tri.n.dot(up) < 0.35) continue; done.add(tri); e1.subVectors(tri.b, tri.a); e2.subVectors(tri.c, tri.a); h.crossVectors(d, e2); const det = e1.dot(h); if (Math.abs(det) < 1e-9) continue;
      s.subVectors(from, tri.a); const u = s.dot(h) / det; if (u < -1e-4 || u > 1.0001) continue; q.crossVectors(s, e1); const v = d.dot(q) / det; if (v < -1e-4 || u + v > 1.0001) continue; const t = e2.dot(q) / det; if (t < 0 || t > over + below) continue;
      const U = tri.uv; out.push({ tri, h: over - t, uv: [U[0] + (U[2] - U[0]) * u + (U[4] - U[0]) * v, U[1] + (U[3] - U[1]) * u + (U[5] - U[1]) * v] });
    }
    return out.sort((a, b) => b.h - a.h);
  }
}

/** Pictures that have a tip and mean nothing by it: joints, tyre tracks, crowns, veins of a leaf, grooves, a carpet, painted fish. */
const PAVING: Record<string, string[]> = { purrspective: ['way', 'plain', 'floor', 'stairs'], scaffold: ['lane'], cardboard: ['ribbon'], cloud: ['leaf'], needle: ['vinyl', 'button'], vet: ['carpet'], aquarium: ['walkway'] };
/** Only light wanders over it, or it churns on the spot: it does not flow. */
const LIGHT: Record<string, string[]> = { catlantis: ['sand', 'bed'], barley: ['foam'] };
/** Which way chevrons drawn by hand point: 1 = toward +V, -1 = toward -V, 0 = there are none. A line of the pattern has one bend near here and runs away from it equally steep on both sides. */
const tips = new Map<Run, Map<number, number>>();
function tip(r: Run, u: number, v: number, p: Vector3, wear: number): number {
  let M = tips.get(r); if (!M) tips.set(r, (M = new Map())); const cell = Math.round(u / 4), had = M.get(cell); if (had !== undefined) return had; let out = 0;
  try {
    const at = (x: number, y: number): number => r.at(x, y, p, 7.3, wear)[0], h = 0.2, W = 9, D: number[] = []; for (let x = u - W; x < u + W; x += h) D.push((at(x + h * 0.98, v) - at(x + h * 0.02, v)) / (h * 0.96));
    const along = [0.13, 1.7, 3.9, 7.1].map((y) => (at(u + 0.31, v + y + 0.01) - at(u + 0.31, v + y)) / 0.01).sort((a, b) => a - b), g = (along[1] + along[2]) / 2;
    if (Math.abs(g) > 1e-4 && along[0] * along[3] > 0 && Math.abs(along[1] - along[2]) < 0.05 * Math.abs(g)) for (let i = 6; i < D.length - 6; i++) { const a = D.slice(i - 5, i), b = D.slice(i + 1, i + 6), m = b.reduce((x, y) => x + y) / 5; if (Math.abs(m / g) > 0.1 && b.every((x) => Math.abs(x - m) < 0.03 * Math.abs(m)) && a.every((x) => Math.abs(x + m) < 0.03 * Math.abs(m))) { const here = m / g > 0 ? 1 : -1; if (out && out !== here) { out = 0; break; } out = here; } }
  } catch { out = 0; }
  M.set(cell, out); return out;
}

/** How a paint moves on this triangle, in the world: every pattern in it, and where its arrows point. */
function motionOf(P: Paint, x: { tri: Tri; uv: [number, number] }, p: Vector3, mirrored: boolean, wear: number): { runs: { v: Vector3; text: string; own: boolean }[]; arrow: Vector3 | null } {
  const { a, b, c, n, uv: U } = x.tri, e1 = b.clone().sub(a), e2 = c.clone().sub(a), du1 = U[2] - U[0], dv1 = U[3] - U[1], du2 = U[4] - U[0], dv2 = U[5] - U[1], out: { v: Vector3; text: string; own: boolean }[] = [];
  // gradients of u and v in the plane of the triangle
  const inv = 1 / (e1.dot(e1) * e2.dot(e2) - e1.dot(e2) ** 2), grad = (d1: number, d2: number): Vector3 => { const A = (d1 * e2.dot(e2) - d2 * e1.dot(e2)) * inv, B = (d2 * e1.dot(e1) - d1 * e1.dot(e2)) * inv; return e1.clone().multiplyScalar(A).addScaledVector(e2, B); };
  const gu = grad(du1, du2), gv = grad(dv1, dv2);
  const det = gu.lengthSq() * gv.lengthSq() - gu.dot(gv) ** 2, ride = x.tri.v, flat = (v: Vector3): Vector3 => v.addScaledVector(n, -v.dot(n));
  const go = (su: number, sv: number): Vector3 | null => (det > 1e-12 ? gu.clone().multiplyScalar((su * gv.lengthSq() - sv * gu.dot(gv)) / det).addScaledVector(gv, (sv * gu.lengthSq() - su * gu.dot(gv)) / det) : null); // the way that changes u and v by this much
  if ((P.spec.tex || /\buv\b/.test(P.spec.glsl ?? '')) && (P.scroll[0] || P.scroll[1])) { const v = go(-P.scroll[0] * P.scale, -P.scroll[1] * P.scale); if (v) out.push({ v, text: 'scroll', own: true }); }
  const q = p.clone(), at = (r: Run, du: number, dv: number, d: V3, dt: number): Val => { q.set(p.x + d[0], p.y + d[1], p.z + d[2]); if (mirrored) q.x = -q.x; return r.at(x.uv[0] + du, x.uv[1] + dv, q, 7.3 + dt, wear); };
  for (const r of P.runs) {
    const e = 1e-3, z: V3 = [0, 0, 0], o = at(r, 0, 0, z, 0), D = (du: number, dv: number, d: V3, dt: number): number[] => at(r, du, dv, d, dt).map((y, i) => (y - o[i]) / e);
    const T = D(0, 0, z, e), Gu = D(e, 0, z, 0), Gv = D(0, e, z, 0), Gx = D(0, 0, [e, 0, 0], 0), Gy = D(0, 0, [0, e, 0], 0), Gz = D(0, 0, [0, 0, e], 0), v = new Vector3(); let n2 = 0, own = false;
    for (let i = 0; i < o.length; i++) { const g = gu.clone().multiplyScalar(Gu[i]).addScaledVector(gv, Gv[i]).add(new Vector3(Gx[i], Gy[i], Gz[i])); flat(g); const l = g.lengthSq(); if (l < 1e-9 || Math.abs(T[i]) < 1e-6) continue; v.addScaledVector(g, -T[i] / l); n2++; own ||= Math.abs(Gu[i]) + Math.abs(Gv[i]) > 1e-6; }
    // one contour of a noise only tells how it moves across itself: ask its neighbours too, what they agree on is the way of the whole
    if (n2 === 1 && o.length === 1 && own && !Gx[0] && !Gy[0] && !Gz[0]) {
      let uu = 0, uv = 0, vv = 0, ut = 0, vt = 0; for (const [du, dv] of [[0, 0], [0.37, 3.1], [-0.23, -2.4], [0.53, 7.3], [-0.47, -6.1], [0.71, 11.3], [-0.67, -9.7]]) { const y = at(r, du, dv, z, 0)[0], [t, U1, V1] = [at(r, du, dv, z, e)[0], at(r, du + e, dv, z, 0)[0], at(r, du, dv + e, z, 0)[0]].map((w) => (w - y) / e); if (Math.abs(t) + Math.abs(U1) + Math.abs(V1) > 200) continue; uu += U1 * U1; uv += U1 * V1; vv += V1 * V1; ut += U1 * t; vt += V1 * t; }
      const m = uu * vv - uv * uv, w = m > 1e-3 * (uu + vv) ** 2 ? go((-ut * vv + vt * uv) / m, (-vt * uu + ut * uv) / m) : null; if (w) v.copy(w);
    }
    if (n2 && v.length() < 400) out.push({ v, text: r.text, own });
  }
  const top = Math.max(0, ...out.map((r) => r.v.length())); for (let i = out.length; i--;) if (out[i].v.length() < top / 10) out.splice(i, 1); // the edge of a long streak that glides past seems to creep sideways
  if (ride && ride.length() > SLOW) { for (const r of out) r.v.add(ride); if (!out.length) out.push({ v: flat(ride.clone()), text: x.tri.from, own: false }); }
  let point = P.arrows ? 1 : 0; if (!point) for (const r of P.bends) if ((point = tip(r, x.uv[0], x.uv[1], p, wear))) break;
  const arrow = point && gv.lengthSq() > 1e-12 ? (go(0, 1) ?? gv.clone()).normalize().multiplyScalar(point) : null; return { runs: out, arrow };
}

// ------------------------------------------------------------------------------------------------------- the look at one course

interface Look { mat: string; paint: Paint; m: ReturnType<typeof motionOf> }
type Word = 'WRONG' | 'HIDDEN' | 'look' | 'ok';
interface Find { word: Word; what: string; why: string; push: Vector3 | null; picture: string; pic: Vector3 | null; road: number | null; road0: string; at: Vector3; n: number; far: number; when: string }
const cosine = (a: Vector3, b: Vector3): number => a.dot(b) / (a.length() * b.length() || 1);
const compass = (v: Vector3): string => `[${v.x.toFixed(0)}, ${v.y.toFixed(0)}, ${v.z.toFixed(0)}]`;

function check(T: TrackData, mirrored: boolean): Find[] {
  const finds: Find[] = [], up = new Vector3(), q = new Vector3(), all = T.routes.flatMap((r) => r.samples.map((s, i) => ({ s, r, i })));
  // the road at a place: its samples close by, seen with the same up
  const grid = new Map<number, typeof all>(); for (const e of all) { const w = key(e.s.pos.x, e.s.pos.y, e.s.pos.z), l = grid.get(w); if (l) l.push(e); else grid.set(w, [e]); }
  const roads = (p: Vector3, u: Vector3 | null, slack = 2.5, high = 4): { s: RouteSample; r: TrackData['routes'][0] }[] => {
    const best = new Map<string, { s: RouteSample; r: TrackData['routes'][0]; d: number }>();
    for (let x = -2; x < 3; x++) for (let y = -1; y < 2; y++) for (let z = -2; z < 3; z++) for (const e of grid.get(key(p.x + x * CELL, p.y + y * CELL, p.z + z * CELL)) ?? []) {
      if (u && e.s.up.dot(u) < 0.5) continue; q.subVectors(p, e.s.pos); const h = q.dot(e.s.up), d = Math.sqrt(Math.max(0, q.lengthSq() - h * h)); if (Math.abs(h) > high || d > e.s.halfWidth + slack) continue; const b = best.get(e.r.id); if (!b || d < b.d) best.set(e.r.id, { s: e.s, r: e.r, d });
    } return [...best.values()].sort((a, b) => a.d - b.d);
  };
  /** How the push stands to the roads that lead over the place: 1 = with all of them, -1 = against. Both, where one of them comes the other way: null then. */
  const against = (v: Vector3, R: { s: RouteSample }[]): number | null => { if (!R.length) return null; const C = R.map((r) => cosine(v, r.s.tan)); return Math.max(...C) > 0.35 && Math.min(...C) < -0.35 ? null : C[0]; };
  const label = (R: { s: RouteSample; r: { id: string } }[]): string => R.slice(0, 3).map((r) => `${r.r.id} s ${r.s.s.toFixed(0)}`).join(', ');
  const say = (f: Omit<Find, 'n' | 'far'>): void => { // neighbours that say the same are one find
    const old = finds.find((o) => o.word === f.word && o.what === f.what && o.why === f.why && o.picture === f.picture && o.when === f.when && o.at.distanceTo(f.at) < 26 + o.far && (!f.push || !o.push || cosine(f.push, o.push) > 0.6)); if (!old) { finds.push({ ...f, at: f.at.clone(), n: 1, far: 0 }); return; }
    old.at.multiplyScalar(old.n).add(f.at).divideScalar(old.n + 1); old.n++; old.far = Math.max(old.far, old.at.distanceTo(f.at)); if (f.road !== null && (old.road === null || f.road < old.road)) { old.road = f.road; old.road0 = f.road0; }
  };
  for (const [when, t, ctx, wear] of [['', 20, { leaderLap: 1, finalT: -1 }, 0], ['last lap: ', 150, { leaderLap: 9, finalT: 60 }, 1]] as [string, number, MotionContext, number][]) {
    const seen = new Seen(T, t, ctx), paint = (m: string): Paint => { const P = read(T.materials[m] ?? { color: '#ffffff' }); const id = T.info.id.replace(/-b$/, ''); if (PAVING[id]?.includes(m)) P.bends = []; if (LIGHT[id]?.includes(m)) P.runs = []; return P; }, M = new Matrix4(), a = new Vector3(), r = new Quaternion(), one = new Vector3(1, 1, 1);
    // everything one can stand on that pushes, or has arrows for it
    const spots: { p: Vector3; n: Vector3; surf: SurfSpec }[] = [];
    const heap = (P: Float32Array, S: Uint16Array, m?: Matrix4): void => { for (let i = 0; i < S.length; i++) {
      const surf = T.surfaces[S[i]]; if (!(surf.push && Math.hypot(...surf.push) > 0.2) && surf.type !== 'boost') continue; const v = [0, 3, 6].map((o) => { const x = new Vector3(P[i * 9 + o], P[i * 9 + o + 1], P[i * 9 + o + 2]); return m ? x.applyMatrix4(m) : x; }), n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])), area = n.length() / 2; n.normalize(); if (area < 0.3) continue;
      const k = Math.min(12, Math.ceil(Math.sqrt(area / 6))); for (let x = 0; x < k; x++) for (let y = 0; y < k - x; y++) { const u = (x + 1 / 3) / k, w = (y + 1 / 3) / k; spots.push({ p: v[0].clone().multiplyScalar(1 - u - w).addScaledVector(v[1], u).addScaledVector(v[2], w), n, surf }); }
    } };
    heap(T.collision.position, T.collision.surf); for (const m of T.movers) if (m.collision) { m.motion(t, a.set(0, 0, 0), r.identity(), ctx); heap(m.collision.position, m.collision.surf, M.compose(a, r, one).clone()); }
    for (const s of spots) seen.ask(s.p); for (const e of all) if (e.i % 2 === 0) seen.ask(e.s.pos, 6); seen.build();
    /** The first paint from above that runs or points. What lies on it and stands still, a shadow that slides over it or light in the air above it only count where there is nothing else. */
    const look = (p: Vector3, u: Vector3): Look | null => {
      let top: Look | null = null, rides: Look | null = null, lid = -Infinity;
      for (const h of seen.under(p, u)) {
        if (h.h < lid - 0.3) break; const P = paint(h.tri.mat), spec = T.materials[h.tri.mat], res = { mat: h.tri.mat, paint: P, m: motionOf(P, h, p, mirrored, wear) }; if (spec?.shade === 'holo') continue;
        if (h.tri.v === undefined && (spec?.alpha ?? 1) === 1 && !/glass|water/.test(spec?.shade ?? '')) lid = Math.max(lid, h.h);
        if (h.tri.v && h.tri.v.length() > SLOW) { rides ??= res; continue; } if (res.m.arrow || res.m.runs.some((x) => x.v.length() > SLOW)) return res; top ??= res;
      } return top ?? rides;
    };
    /** The picture as one direction: what most of its patterns do. */
    const drift = (m: ReturnType<typeof motionOf>, d: Vector3): { v: Vector3 | null; split: boolean } => { const R = m.runs.filter((x) => x.v.length() > SLOW); if (!R.length) return { v: null, split: false }; const C = R.map((x) => cosine(x.v, d)), v = R.reduce((x, y) => (Math.abs(cosine(y.v, d)) > Math.abs(cosine(x.v, d)) + 0.2 ? y : x)).v; return { v, split: Math.max(...C) > 0.4 && Math.min(...C) < -0.4 }; };
    const pads = spots.filter((s) => s.surf.type === 'boost' && !s.surf.push);
    for (const s of spots) {
      if (s.surf.push && pads.some((b) => b.p.distanceToSquared(s.p) < 9)) continue;
      if (roads(s.p, null).length ? !roads(s.p, s.n).length : s.n.y < 0.3) continue; // the sides of a belt, and its belly
      if (s.surf.type === 'boost' && !s.surf.push) { // a pad does not care which way one crosses it, but whoever painted it did
        if (s.surf.vein) continue; const L = look(s.p, s.n); if (!L?.m.arrow) continue; const R = roads(s.p, s.n), c = against(L.m.arrow, R), run = L.m.runs[0]?.v ?? null, back = !!run && cosine(run, L.m.arrow) < 0; if (!R.length) continue;
        say({ word: back || (c !== null && c < -0.2) ? 'WRONG' : 'ok', what: 'boost pad', why: back ? 'its arrows run backwards' : c !== null && c < -0.2 ? 'points against the road' : '', push: null, picture: L.mat, pic: L.m.arrow, road: c, road0: label(R), at: s.p, when }); continue;
      }
      const push = new Vector3(...s.surf.push!), L = look(s.p, s.n), R = roads(s.p, s.n), slip = push.clone().addScaledVector(s.n, -push.dot(s.n)), c = against(push, R); if (slip.length() < 0.2) slip.copy(push);
      const base = { what: `ground that pushes ${push.length().toFixed(0)}`, push, picture: L?.mat ?? '(nothing)', road: c, road0: label(R), at: s.p, when }; if (!L) { say({ ...base, word: c !== null && c < -0.3 ? 'HIDDEN' : 'look', why: 'nothing is drawn there', pic: null }); continue; }
      const { v, split } = drift(L.m, slip), k = v ? cosine(v, slip) : 0, w = L.m.arrow ? cosine(L.m.arrow, slip) : null, pic = v ?? L.m.arrow;
      if (w !== null && w < -0.2) say({ ...base, word: 'WRONG', why: 'its arrows point against the push', pic: L.m.arrow }); else if (v && k < -0.5 && !split) say({ ...base, word: 'WRONG', why: 'its picture runs against the push', pic: v }); else if (split) say({ ...base, word: 'look', why: 'its picture runs both ways', pic: v });
      else if (v && w !== null && cosine(v, L.m.arrow!) < 0) say({ ...base, word: 'WRONG', why: 'its arrows run backwards', pic: v });
      else if (!v && w === null) say({ ...base, word: c !== null && c < -0.3 ? 'HIDDEN' : 'look', why: `its picture stands still${L.paint.unread.length ? ' (or I cannot read it)' : ''}`, pic: null });
      else if (v && k < 0.5) say({ ...base, word: 'look', why: 'its picture runs across the push', pic }); else if (c !== null && c < -0.3) say({ ...base, word: 'look', why: 'pushes against the road, and looks like it', pic });
      else say({ ...base, word: 'ok', why: '', pic });
    }
    // wind and currents
    const inZone = (z: ZoneData, p: Vector3): boolean => { const d = p.clone().sub(q.set(...z.center)).applyQuaternion(new Quaternion(...z.quat).invert()); return Math.abs(d.x) < z.half[0] && Math.abs(d.y) < z.half[1] && Math.abs(d.z) < z.half[2] && (!z.level || p.y < z.level(t, ctx)); };
    const open = (z: ZoneData): boolean => { if (!z.when) return true; for (let i = 0; i < 40; i++) if (z.when(t + i * 0.37, ctx)) return true; return false; };
    const Z = T.zones.filter((z) => (z.kind === 'wind' || z.kind === 'current') && open(z)), flow = (z: ZoneData, p: Vector3): Vector3 => { if (!z.path) return new Vector3(...z.dir!); let best = 1e9, k = 0; const P = z.path; P.forEach((x, i) => { const d = p.distanceToSquared(q.set(...x)); if (d < best) { best = d; k = i; } }); k = Math.min(k, P.length - 2); const w = typeof z.power === 'function' ? z.power(ctx) : z.power ?? 1; return new Vector3(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1], P[k + 1][2] - P[k][2]).normalize().multiplyScalar(w); };
    for (const z of Z) for (const e of all) {
      if (e.i % 3 || !inZone(z, q.copy(e.s.pos).addScaledVector(e.s.up, 0.5).clone())) continue; const v = flow(z, e.s.pos); if (z.kind === 'wind') v.y = 0; if (v.length() < 2) continue;
      const c = cosine(v, e.s.tan), L = z.kind === 'current' ? look(e.s.pos, e.s.up) : null, D = L ? drift(L.m, v) : null, k = D?.v ? cosine(D.v, v) : null, bad = !!D?.v && !D.split && k! < -0.5 && !/^mover/.test(L!.m.runs[0]?.text ?? '');
      say({ word: bad ? 'WRONG' : c < -0.4 ? (z.kind === 'current' && !D?.v ? 'HIDDEN' : 'look') : 'ok', what: `${z.kind}${z.name ? ` '${z.name}'` : ''} ${v.length().toFixed(0)}`, why: bad ? 'the picture under it runs the other way' : c < -0.4 ? `against the road${D?.v ? ', and looks like it' : ''}` : '', push: v, picture: L?.mat ?? 'air', pic: D?.v ?? null, road: c, road0: label([e]), at: e.s.pos, when });
    }
    // and the other way round: things that look as if they pushed
    for (const e of all) {
      if (e.i % 2 || e.s.flags & (RF.AIR | RF.RAIL | RF.CLIMB)) continue; const wall = e.s.flags & RF.WALL_L ? 1 : e.s.flags & RF.WALL_R ? -1 : 0, right = new Vector3().crossVectors(e.s.tan, e.s.up).normalize();
      for (const x of wall ? [0] : [0, -0.5, 0.5]) {
        up.copy(e.s.up); const p = e.s.pos.clone().addScaledVector(right, x * e.s.halfWidth); if (wall) { up.copy(right).multiplyScalar(wall); p.addScaledVector(up, -0.6).addScaledVector(e.s.up, 0.7); }
        const L = look(p, up); if (!L || (!L.m.arrow && !L.m.runs.length)) continue; if (spots.some((s) => s.p.distanceToSquared(p) < 9) || Z.some((z) => z.kind === 'current' && inZone(z, p))) continue;
        const arrow = L.m.arrow, D = drift(L.m, e.s.tan), R = roads(p, e.s.up); if (arrow) { const c = against(arrow, R), back = !!D.v && cosine(D.v, arrow) < 0; say({ word: back || (c !== null && c < -0.5) ? 'WRONG' : 'ok', what: wall ? 'arrows on a wall' : 'arrows on the road', why: back ? 'they run backwards' : c !== null && c < -0.5 ? 'point against the road' : '', push: null, picture: L.mat, pic: arrow, road: c, road0: label([e]), at: p, when }); }
        else if (D.v && !D.split && L.m.runs.some((r) => r.v === D.v && r.own)) { const c = against(D.v, R); if (c !== null && c < -0.5 && D.v.length() > 2) say({ word: 'look', what: 'a picture that runs', why: 'against the road, and pushes nobody', push: null, picture: L.mat, pic: D.v, road: c, road0: label([e]), at: p, when }); }
      }
    }
  }
  // the last lap says the same as the others about most things
  const crumb = (f: Find): boolean => !!f.push && /stands still|both ways|across/.test(f.why) && finds.some((o) => o !== f && o.what === f.what && o.n > f.n * 3 && cosine(o.push!, f.push!) > 0.5 && o.at.distanceTo(f.at) < 40 + o.far + f.far);
  return finds.filter((f) => !crumb(f)).filter((f) => !f.when || !finds.some((o) => !o.when && o.word === f.word && o.what === f.what && o.why === f.why && o.picture === f.picture && o.at.distanceTo(f.at) < 12 + o.far));
}

const RANK: Record<Word, number> = { WRONG: 0, HIDDEN: 1, look: 2, ok: 3 };
function tell(id: string, F: Find[], more: boolean): number {
  const bad = F.filter((f) => f.word === 'WRONG').length, dark = F.filter((f) => f.word === 'HIDDEN').length, ok = F.filter((f) => f.word === 'ok').length, eye = F.length - bad - dark - ok;
  console.log(`${id.padEnd(16)} ${bad ? `${bad} WRONG` : 'fine'}${dark ? `, ${dark} hidden` : ''}${eye ? `, ${eye} to look at` : ''}, ${ok} ok`);
  for (const f of F.filter((x) => more || x.word !== 'ok').sort((a, b) => RANK[a.word] - RANK[b.word] || b.n - a.n)) console.log(`   ${f.word.padEnd(6)} ${f.when}${f.what}${f.push ? ` ${compass(f.push)}` : ''}, picture '${f.picture}'${f.pic ? ` ${f.pic.length() > 1.01 ? `runs ${f.pic.length().toFixed(0)}` : 'points'} ${compass(f.pic.length() > 1.01 ? f.pic : f.pic.clone().multiplyScalar(9))}` : ''}${f.why ? `: ${f.why}` : ''}; at ${compass(f.at)}${f.far > 6 ? ` +-${f.far.toFixed(0)}` : ''}, ${f.road0 ? `${f.road0}${f.road === null ? ' (both ways)' : ` (${f.road.toFixed(2)} along it)`}` : 'no road there'}`);
  return bad;
}

/** Belts that are honest, and belts that are not, in rows of their own. */
function test(): boolean {
  const k = new TrackKit(INFO.kitchen, {}); k.mat('floor', { color: '#c8b48a' }); k.mat('go', { tex: 'arrows', color: '#208080', scale: 4, scroll: [0, -2] }); k.mat('odd', { tex: 'arrows', color: '#802020', scale: 4, scroll: [0, 2] });
  const hand = (q: string): string => `float d = abs(uv.x), q = fract((uv.y - time*9.)/5. ${q} d*.1); albedo = mix(albedo, vec3(1.), step(q, .2)*step(d, 6.));`; k.mat('hand', { color: '#5a4a72', glsl: hand('+') }); k.mat('tail', { color: '#5a4a72', glsl: hand('-') });
  k.mat('brook', { color: '#4aa4ee', glsl: 'float a = noise(vec2(uv.x*1.1, uv.y*.09 - time*.9)); albedo = mix(albedo, vec3(1.), smoothstep(.56, .6, a));' });
  const GAP = 90, row = (x: number, mat: string, turn: number, push: number | null): void => { k.box(8, 0.1, 40, { mat, at: [x, 0, 40], uvRot: turn, surf: push === null ? undefined : { type: 'road', push: [0, 0, push] } }); };
  k.box(GAP * 12, 1, 160, { mat: 'floor', at: [GAP * 4.5, -1.02, 40] }); const nodes: { p: V3 }[] = [], W: [string, Word | null, string, number, number | null][] = [['honest belt', 'ok', 'go', 180, 10], ['belt against the road', 'look', 'go', 0, -10], ['arrows against the push', 'WRONG', 'go', 0, 10], ['arrows that run backwards', 'WRONG', 'odd', 180, 10], ['brook that flows along', 'ok', 'brook', 180, 6], ['brook that flows uphill', 'WRONG', 'brook', 0, 6], ['plain floor that holds back', 'HIDDEN', 'floor', 0, -6], ['arrows against the road', 'WRONG', 'go', 0, null], ['chevrons by hand', 'ok', 'hand', 180, 9], ['chevrons by hand, tips behind', 'WRONG', 'tail', 180, 9]];
  W.forEach(([, , mat, turn, push], i) => { row(i * GAP, mat, turn, push); nodes.push({ p: [i * GAP, 0.1, 10] }, { p: [i * GAP, 0.1, 70] }, { p: [i * GAP + 30, 0, 100] }); if (i < W.length - 1) nodes.push({ p: [i * GAP + 60, 0, -20] }); });
  k.main([...nodes, { p: [GAP * (W.length - 1), 0, 115] }, { p: [-30, 0, 115] }, { p: [-30, 0, -20] }]); k.start([0, 0.1, 10], 0); const T = k.finish(); let ok = true;
  for (const m of [false, true]) { const F = check(m ? mirrorTrack(T) : T, m); W.forEach(([name, want], i) => { const x = (m ? -1 : 1) * i * GAP, l = F.filter((f) => Math.abs(f.at.x - x) < 5 && Math.abs(f.at.z - 40) < 15).sort((a, b) => RANK[a.word] - RANK[b.word]), fine = l[0]?.word === want; if (!fine) ok = false; console.log(`  ${fine ? 'ok   ' : 'WRONG'} ${m ? 'mirrored: ' : ''}${name}${fine ? '' : ` (said ${l[0]?.word ?? 'nothing'}, wanted ${want})`}`); }); }
  return ok;
}

const args = process.argv.slice(2), what = args.find((a) => !a.startsWith('--')), more = args.includes('--all'), mirrored = args.includes('--mirror'), exists = (id: string): boolean => existsSync(new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url));
{ const P = TrackKit.prototype, finish = P.finish; P.finish = function (this: TrackKit) { const T = finish.call(this); let i = 0; for (const [name, p] of (this as unknown as { props: Map<string, { m: number[] }> }).props) if (p.m.length) names.set(T.instanced[i++].parts, name); return T; }; }
if (args.includes('--test')) process.exit(test() ? 0 : 1);
if (!what) { console.log('Which track? node tools/flows.ts <track|all|a,b> [--mirror] [--all], or --test'); process.exit(1); }
const ids = (what === 'all' ? [...TRACK_IDS] : what.split(',')).filter((id) => exists(id) || (what !== 'all' && (console.log(`There is no track called '${id}'`), false)));
if (ids.length > 1) { // every course in a process of its own, two at a time
  let bad = 0; const run = (id: string): Promise<void> => new Promise((done) => { const p = spawn(process.execPath, [process.argv[1], id, ...args.filter((a) => a.startsWith('--'))], { stdio: ['ignore', 'pipe', 'pipe'] }); let text = ''; p.stdout.on('data', (d) => (text += d)); p.stderr.on('data', (d) => (text += d)); p.on('exit', (code) => { if (code) bad++; console.log(text.trimEnd()); done(); }); });
  await Promise.all([0, 1].map(async () => { for (let id = ids.shift(); id; id = ids.shift()) await run(id); })); process.exit(bad ? 1 : 0);
} else if (ids.length) { const { track } = (await import(`../src/track/defs/${defFile(ids[0])}.ts`)) as { track: TrackDef }, T = track.build(); process.exit(tell(ids[0], check(mirrored ? mirrorTrack(T) : T, mirrored), more) ? 1 : 0); } else process.exit(1);
