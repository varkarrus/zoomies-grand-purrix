// The track kit: everything a track author needs, producing plain data (TrackData). DOM-free and deterministic.
// Read docs/TRACK_GUIDE.md for how to use it well.
import { Euler, Matrix3, Matrix4, Quaternion, Vector3 } from 'three';
import { Rng } from '../core/rng.ts';
import { clamp, mod } from '../core/math.ts';
import { RF } from '../core/types.ts';
import type { BoardData, ChaserData, DeepPartial, FloodData, FlyoverShot, GeoData, Hex, InstancedProp, KnockableModel, LightData, MatSpec, MeshPart, MirrorData, Motion, MotionContext, MoverData, RailData, RouteData, RouteNode, RouteSample, SignData, StunKind, StarData, StyleSpec, SurfSpec, SurfType, TrackData, TrackInfo, V3, ZoneData } from '../core/types.ts';
import { makeStyle } from '../gfx/style.ts';
import { TEX_INFO } from '../gfx/texinfo.ts';
import * as G from './geo.ts';
import type { Frame, Shape } from './geo.ts';
import { makeHit, World } from '../sim/world.ts';

const RAD = Math.PI / 180;
export type Rot = number | V3; // degrees: yaw, or [pitch, yaw, roll] (applied yaw first, then pitch, then roll)

export interface Prim {
  mat: string; // a material declared with k.mat(...)
  at?: V3; // where the base centre goes (centre for balls)
  rot?: Rot;
  scale?: number | V3;
  tint?: Hex | number; // multiplies the material colour; a number is a brightness (0.8 darker, 1.2 lighter)
  surf?: SurfType | SurfSpec; // default 'road', or whatever the material was declared with
  solid?: boolean; // default true (false inside k.deco)
  only?: 'collision' | 'visual';
  top?: string; bottom?: string; // different materials for the top / bottom faces of boxes, cylinders, wedges, prisms
  id?: number; // outline id 0..1; same id = no ink line between touching shapes
  grad?: number; // 0..1 darkens toward the bottom: cheap grounding for walls and furniture
  uvRot?: number; // turn the texture by 90 / 180 / 270 degrees
  uvAt?: [number, number]; // shift the texture (world units)
  world?: boolean; // texture coordinates from world position, so neighbouring pieces continue the same pattern
}

export interface Opening { at: number; w: number; y?: number; h: number; frame?: string; frameW?: number } // `at` = distance of its centre along the wall

class Bucket {
  p: number[] = []; n: number[] = []; uv: number[] = []; c: number[] = []; id: number[] = []; i: number[] = [];
  data(): GeoData { return { position: new Float32Array(this.p), normal: new Float32Array(this.n), uv: new Float32Array(this.uv), color: new Float32Array(this.c), id: new Float32Array(this.id), index: new Uint32Array(this.i) }; }
}

/** Collects geometry: the static world, one mover, or one prop. */
class Sink {
  buckets = new Map<string, Bucket>(); col: number[] = []; colSurf: number[] = []; min = new Vector3(Infinity, Infinity, Infinity); max = new Vector3(-Infinity, -Infinity, -Infinity);
  readonly chunk: number;
  constructor(chunk = 0) { this.chunk = chunk; }
  bucket(mat: string, x: number, y: number, z: number): Bucket { const k = this.chunk ? `${mat}|${Math.floor(x / this.chunk)}|${Math.floor(y / this.chunk)}|${Math.floor(z / this.chunk)}` : mat; let b = this.buckets.get(k); if (!b) this.buckets.set(k, (b = new Bucket())); return b; }
  parts(): MeshPart[] { return [...this.buckets].filter(([, b]) => b.i.length).map(([k, b]) => ({ mat: k.split('|')[0], geo: b.data() })); }
  get radius(): number { return this.min.x > this.max.x ? 0 : Math.sqrt(Math.max(this.min.x ** 2, this.max.x ** 2) + Math.max(this.min.y ** 2, this.max.y ** 2) + Math.max(this.min.z ** 2, this.max.z ** 2)); }
}

const hexToRgb = (h: Hex): V3 => { const n = parseInt(h.slice(1), 16); const f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)]; };
const euler = new Euler(), v = new Vector3(), w = new Vector3(), nm = new Matrix3(), m4 = new Matrix4(), quat = new Quaternion(), one = new Vector3(1, 1, 1);
export const rotQuat = (r: Rot | undefined, out = new Quaternion()): Quaternion => (r === undefined ? out.identity() : typeof r === 'number' ? out.setFromAxisAngle(w.set(0, 1, 0), r * RAD) : out.setFromEuler(euler.set(r[0] * RAD, r[1] * RAD, r[2] * RAD, 'YXZ')));

export interface Road { frames: Frame[]; closed: boolean; length: number; nodes(every?: number, extra?: Partial<RouteNode>): RouteNode[]; at(s: number): Frame }
export interface AltOptions { from: string | number; to: string | number; weight?: number; skill?: number; needs?: 'feather'; when?: 'early' | 'final'; settle?: number; /** While it is open the main road beside it is closed: nobody has a choice. */ instead?: boolean; /** On a later lap its floor is up to this much lower than the nodes say, and that is the road as well. Without it the big paw takes whoever runs down there for fallen. */ ebb?: number }

export class TrackKit {
  readonly info: TrackInfo; readonly rng: Rng;
  private style: StyleSpec; private mats: Record<string, MatSpec & { surf?: SurfType | SurfSpec }> = {};
  private world = new Sink(70); private sink: Sink; private m = new Matrix4(); private stack: Matrix4[] = []; private decoDepth = 0;
  private surfaces: SurfSpec[] = [{ type: 'road', foot: 'stone' }]; private surfKey = new Map<string, number>(); private ids = 0.11;
  private movers: MoverData[] = []; private rails: { data: RailData }[] = []; private lights: LightData[] = []; private signs: SignData[] = []; private zones: ZoneData[] = [];
  private props = new Map<string, { sink: Sink; m: number[]; tint: number[]; shadow: boolean }>(); private knockModels: Record<string, KnockableModel> = {}; private knocks: TrackData['knockables'] = [];
  private boxes: TrackData['itemBoxes'] = []; private kibbles: TrackData['kibbles'] = []; private specs: TrackData['spectators'] = []; private grid: TrackData['grid'] = []; private shots: FlyoverShot[] = [];
  private mainNodes: RouteNode[] = []; private alts: { name: string; o: AltOptions; nodes: RouteNode[] }[] = []; private kill: number | null = null; private moverIndex = -1; private lapEnds: (string | number)[] = [];
  /** Waves, chasers and mirrors (src/track/feats.ts puts them here). */
  readonly more: { floods: FloodData[]; chasers: ChaserData[]; mirrors: MirrorData[]; stars: StarData[]; boards: BoardData[] } = { floods: [], chasers: [], mirrors: [], stars: [], boards: [] };
  /** The routes once k.finish() has laid them, for things that move along the road. */
  roads: RouteData[] = [];

  constructor(info: TrackInfo, style: DeepPartial<StyleSpec>) { this.info = info; this.rng = new Rng(info.id); this.style = makeStyle(style); this.sink = this.world; }

  // ---------------------------------------------------------------------------------- materials & transforms

  /** Declares a material. `surf` sets how it behaves underfoot wherever it is used. */
  mat(name: string, spec: MatSpec & { surf?: SurfType | SurfSpec }): string {
    if (spec.tex && !(spec.tex in TEX_INFO)) { console.warn(`! ${this.info.id}: material '${name}' asks for the texture '${spec.tex}', which does not exist (see gfx/texinfo.ts); it gets plain paint`); spec = { ...spec, tex: undefined }; }
    this.mats[name] = spec; return name;
  }
  /** A copy of an existing material with changes. */
  matLike(name: string, base: string, change: Partial<MatSpec & { surf?: SurfType | SurfSpec }>): string { return this.mat(name, { ...this.mats[base], ...change }); }
  hasMat(name: string): boolean { return name in this.mats; }

  /** Everything inside `fn` is built in a moved / turned / scaled local space. */
  group(o: { at?: V3; rot?: Rot; scale?: number | V3 }, fn: () => void): void {
    this.stack.push(this.m.clone()); const s = o.scale ?? 1; m4.compose(v.set(...(o.at ?? [0, 0, 0])), rotQuat(o.rot, quat), typeof s === 'number' ? w.set(s, s, s) : w.set(...s)); this.m.multiply(m4);
    try { fn(); } finally { this.m = this.stack.pop()!; }
  }
  /** Everything inside is scenery: drawn, never collided with. */
  deco(fn: () => void): void { this.decoDepth++; try { fn(); } finally { this.decoDepth--; } }
  /** Where a local point ends up in the space currently being built (world, or the mover's own space). */
  toWorld(p: V3): V3 { v.set(...p).applyMatrix4(this.m); return [v.x, v.y, v.z]; }
  private worldQuat(r: Rot | undefined): Quaternion { const q = new Quaternion(), p = new Vector3(), s = new Vector3(); this.m.decompose(p, q, s); return q.multiply(rotQuat(r, quat)); }

  // -------------------------------------------------------------------------------------------------- shapes

  private surfIndex(s: SurfType | SurfSpec | undefined, mat: string): number {
    const spec = this.mats[mat]; const base = s ?? spec?.surf ?? 'road'; const o: SurfSpec = typeof base === 'string' ? { type: base } : { ...base }; o.foot ??= spec?.foot ?? (spec?.tex ? TEX_INFO[spec.tex]?.foot ?? 'stone' : 'stone');
    const k = JSON.stringify(o); let i = this.surfKey.get(k); if (i === undefined) { i = this.surfaces.push(o) - 1; this.surfKey.set(k, i); } return i;
  }

  /** Adds any Shape (see geo.ts). All the methods below end up here. */
  add(s: Shape, o: Prim): this {
    if (o.only !== 'collision' && !this.mats[o.mat]) throw new Error(`Track '${this.info.id}': material '${o.mat}' was never declared with k.mat()`);
    const sc = o.scale ?? 1; m4.compose(v.set(...(o.at ?? [0, 0, 0])), rotQuat(o.rot, quat), typeof sc === 'number' ? w.set(sc, sc, sc) : w.set(...sc)); const M = new Matrix4().multiplyMatrices(this.m, m4); nm.getNormalMatrix(M); const flip = M.determinant() < 0; const sink = this.sink;
    const n = s.p.length / 3; const P = new Float32Array(s.p.length); let y0 = Infinity, y1 = -Infinity; const cen = new Vector3();
    for (let i = 0; i < n; i++) { v.set(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]).applyMatrix4(M); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); cen.add(v); sink.min.min(v); sink.max.max(v); } cen.multiplyScalar(1 / Math.max(1, n));
    if (o.only !== 'collision') {
      const t = o.tint, base: V3 = typeof t === 'string' ? hexToRgb(t) : [t ?? 1, t ?? 1, t ?? 1]; const id = o.id ?? (this.ids = (this.ids + 0.381966) % 1); const g = o.grad ?? 0, span = Math.max(1e-3, y1 - y0), rot = Math.round((o.uvRot ?? 0) / 90) & 3, [ou, ov] = o.uvAt ?? [0, 0];
      const emit = (mat: string, from: number, to: number) => {
        if (from >= to) return; const big = sink.chunk > 0 && s.i.length > 1500; const map = new Map<string, number>(); let bk = sink.bucket(mat, cen.x, cen.y, cen.z); let tag = '';
        for (let q = from; q < to; q += 3) {
          if (big) { const a = s.i[q]; const x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2]; bk = sink.bucket(mat, x, y, z); tag = `${Math.floor(x / 70)},${Math.floor(y / 70)},${Math.floor(z / 70)}:`; }
          const tri = flip ? [s.i[q], s.i[q + 2], s.i[q + 1]] : [s.i[q], s.i[q + 1], s.i[q + 2]];
          for (const a of tri) {
            const key = tag + a; let j = map.get(key);
            if (j === undefined) {
              j = bk.p.length / 3; map.set(key, j); bk.p.push(P[a * 3], P[a * 3 + 1], P[a * 3 + 2]); v.set(s.n[a * 3], s.n[a * 3 + 1], s.n[a * 3 + 2]).applyMatrix3(nm).normalize(); bk.n.push(v.x, v.y, v.z);
              let U = s.uv[a * 2], V = s.uv[a * 2 + 1]; if (o.world) { const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z); if (ay > ax && ay > az) { U = P[a * 3]; V = P[a * 3 + 2]; } else if (ax > az) { U = -P[a * 3 + 2] * Math.sign(v.x); V = P[a * 3 + 1]; } else { U = P[a * 3] * Math.sign(v.z); V = P[a * 3 + 1]; } }
              for (let r = 0; r < rot; r++) { const x = U; U = -V; V = x; } bk.uv.push(U + ou, V + ov); const k = 1 - g * (1 - clamp((P[a * 3 + 1] - y0) / span, 0, 1)); bk.c.push(base[0] * k, base[1] * k, base[2] * k); bk.id.push(id);
            }
            bk.i.push(j);
          }
        }
      };
      const special: { r: [number, number]; m: string }[] = []; if (o.top && s.top) special.push({ r: s.top, m: o.top }); if (o.bottom && s.bottom) special.push({ r: s.bottom, m: o.bottom }); special.sort((a, b) => a.r[0] - b.r[0]);
      for (const x of special) if (!this.mats[x.m]) throw new Error(`Track '${this.info.id}': material '${x.m}' was never declared with k.mat()`);
      let at = 0; for (const x of special) { emit(o.mat, at, x.r[0]); emit(x.m, x.r[0], x.r[1]); at = x.r[1]; } emit(o.mat, at, s.i.length);
    }
    const solid = o.only === 'collision' || (o.only !== 'visual' && (o.solid ?? this.decoDepth === 0)); const su = o.surf ?? this.mats[o.mat]?.surf, ty = typeof su === 'string' ? su : su?.type;
    if (solid && ty !== 'ghost') {
      const si = this.surfIndex(o.surf, o.mat), ti = o.top && s.top && !s.col ? this.surfIndex(undefined, o.top) : si; const push = (a: number, b: number, c: number, sf: number) => { for (const q of flip ? [a, c, b] : [a, b, c]) sink.col.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); sink.colSurf.push(sf); };
      if (s.col) { for (let q = 0; q < s.col.length; q += 9) { for (const k of flip ? [0, 6, 3] : [0, 3, 6]) { v.set(s.col[q + k], s.col[q + k + 1], s.col[q + k + 2]).applyMatrix4(M); sink.col.push(v.x, v.y, v.z); } sink.colSurf.push(si); } }
      else for (let q = 0; q < s.i.length; q += 3) push(s.i[q], s.i[q + 1], s.i[q + 2], s.top && q >= s.top[0] && q < s.top[1] ? ti : si);
    }
    return this;
  }

  /** Box standing on its base. `round` softens the edges (furniture, food, cushions). */
  box(w: number, h: number, d: number, o: Prim & { round?: number }): this { return this.add(o.round ? G.roundBox(w, h, d, o.round) : G.box(w, h, d), o); }
  cyl(r: number, h: number, o: Prim & { r2?: number; sides?: number; open?: boolean; arc?: number; flat?: boolean }): this { return this.add(G.cyl(r, h, o), o); }
  cone(r: number, h: number, o: Prim & { sides?: number }): this { return this.add(G.cyl(r, h, { ...o, r2: 0 }), o); }
  ball(r: number, o: Prim & { seg?: number; part?: number; squash?: number }): this { return this.add(G.sphere(r, o), o); }
  torus(R: number, r: number, o: Prim & { seg?: number; sides?: number; arc?: number }): this { return this.add(G.torus(R, r, o), o); }
  /** Turned shapes from a [radius, height] profile: mugs, vases, lamps, balusters. */
  lathe(profile: [number, number][], o: Prim & { sides?: number; arc?: number }): this { return this.add(G.lathe(profile, o), o); }
  /** Gable roof. */
  prism(w: number, h: number, d: number, o: Prim): this { return this.add(G.prism(w, h, d), o); }
  /** Ramp rising toward its +z from h0 to h. */
  wedge(w: number, h: number, d: number, o: Prim & { h0?: number }): this { return this.add(G.wedge(w, h, d, o.h0), o); }
  /** Flat outline in x/y, pulled along z. */
  extrude(outline: [number, number][], depth: number, o: Prim & { holes?: [number, number][][] }): this { return this.add(G.extrude(outline, depth, o.holes), o); }
  tube(points: V3[], r: number | ((k: number) => number), o: Prim & { sides?: number; closed?: boolean; step?: number; straight?: boolean }): this { return this.add(G.tube(points, r, o), o); }
  quad(a: V3, b: V3, c: V3, d: V3, o: Prim): this { const s = G.shape(); G.quad(s, a, b, c, d); return this.add(s, o); }
  terrain(x0: number, z0: number, x1: number, z1: number, res: number, fn: (x: number, z: number) => number, o: Prim): this { return this.add(G.heightfield(x0, z0, x1, z1, res, fn), { world: true, ...o }); }
  /** Sheet between corners a-b (top) and d-c (bottom). The material should have `double: true`. */
  cloth(a: V3, b: V3, c: V3, d: V3, o: Prim & { sag?: number; wave?: number; folds?: number; seg?: number }): this { return this.add(G.cloth(a, b, c, d, o), o); }
  /** Invisible wall / floor. */
  blocker(w: number, h: number, d: number, o: Omit<Prim, 'mat'> & { surf?: SurfType | SurfSpec }): this { return this.add(G.box(w, h, d), { ...o, mat: '', only: 'collision', surf: o.surf ?? 'slick' }); }

  // ------------------------------------------------------------------------------------------- architecture

  /**
   * Straight wall from a to b ([x, z]) standing on `y`, with windows and doors cut out. Frames are drawn around openings that name a frame material.
   * The outside face is to the right when looking from a to b.
   */
  wall(a: [number, number], b: [number, number], o: Prim & { h: number; t?: number; y?: number; openings?: Opening[] }): this {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = o.t ?? 1, y = o.y ?? 0, yaw = (Math.atan2(-dz, dx) * 180) / Math.PI; const p: Prim = { ...o, at: undefined, rot: undefined, world: o.world ?? true };
    this.group({ at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: yaw }, () => {
      const piece = (x0: number, x1: number, y0: number, y1: number) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) this.add(G.box(x1 - x0, y1 - y0, t), { ...p, at: [(x0 + x1) / 2 - L / 2, y0, 0], id: p.id ?? 0.5 }); };
      // column by column, so that windows may sit above each other
      const Q = o.openings ?? [], cuts = [0, L, ...Q.flatMap((q) => [q.at - q.w / 2, q.at + q.w / 2])].filter((c) => c >= 0 && c <= L).sort((m, n) => m - n);
      for (let i = 1; i < cuts.length; i++) {
        const c = (cuts[i - 1] + cuts[i]) / 2; let y0 = 0; for (const q of Q.filter((m) => Math.abs(m.at - c) < m.w / 2).sort((m, n) => (m.y ?? 0) - (n.y ?? 0))) { piece(cuts[i - 1], cuts[i], y0, q.y ?? 0); y0 = Math.max(y0, (q.y ?? 0) + q.h); }
        piece(cuts[i - 1], cuts[i], y0, o.h);
      }
      for (const q of Q) {
        const y0 = q.y ?? 0;
        if (q.frame) { const f = q.frameW ?? 0.5, d = t + 0.35, c = q.at - L / 2, post = q.h - 0.05 + (y0 > 0 ? f / 2 : 0) /* up to the lintel: side by side they would share a face */, fr: Prim = { mat: q.frame, solid: false }; this.box(f, post, d, { ...fr, at: [c - q.w / 2 - f / 2 + 0.05, y0 - (y0 > 0 ? f / 2 : 0), 0] }); this.box(f, post, d, { ...fr, at: [c + q.w / 2 + f / 2 - 0.05, y0 - (y0 > 0 ? f / 2 : 0), 0] }); this.box(q.w + f * 2, f, d, { ...fr, at: [c, y0 + q.h - 0.05, 0] }); if (y0 > 0) this.box(q.w + f * 2.4, f * 0.7, d + 0.5, { ...fr, at: [c, y0 - f * 0.7 + 0.02, 0] }); }
      }
    });
    return this;
  }

  /** Steps that look like steps but run like a ramp. Climbs toward +z from the origin of `at`. */
  stairs(o: Prim & { w: number; rise: number; run: number; steps?: number }): this {
    const n = o.steps ?? Math.max(2, Math.round(o.rise / 0.7)), h = o.rise / n, d = o.run / n; this.group({ at: o.at, rot: o.rot }, () => { const p: Prim = { ...o, at: undefined, rot: undefined }; const id = this.nextId(); for (let i = 0; i < n; i++) this.box(o.w, h * (i + 1), d, { ...p, solid: false, id: (id + i * 0.05) % 1, at: [0, -Math.max(h / 2, h - 0.35) /* the ramp the cat runs on cuts through the middle of every step */, d * (i + 0.5)] }); this.add(G.wedge(o.w, o.rise, o.run), { ...p, only: 'collision', at: [0, 0, o.run / 2] }); }); return this;
  }
  private nextId(): number { return (this.ids = (this.ids + 0.381966) % 1); }

  /**
   * A road swept along smooth points. Each point: position, half-width `w`, `bank` in degrees (positive leans to the right), or an explicit `up` for loops and
   * wall-roads (use surf 'sticky' there). Returns the path, so the route can follow it: k.main(road.nodes()).
   */
  road(points: { p: V3; w?: number; bank?: number; up?: V3 }[], o: Prim & { closed?: boolean; thick?: number; side?: string; curb?: string; curbH?: number; curbW?: number; dome?: number; step?: number; straight?: boolean }): Road {
    const F = G.curve(points, { closed: o.closed, step: o.step ?? 1.5, straight: o.straight }), th = o.thick ?? 0.8, dome = o.dome ?? 0;
    this.add(G.sweep(F, dome ? (f) => Array.from({ length: 7 }, (_, i): [number, number] => { const x = i / 3 - 1; return [x * f.w, -dome * x * x]; }) : (f) => [[-f.w, 0], [f.w, 0]], { closed: o.closed, smooth: true }), o);
    if (th > 0) this.add(G.sweep(F, (f) => [[f.w, -dome], [f.w, -dome - th], [-f.w, -dome - th], [-f.w, -dome]], { closed: o.closed, caps: true }), { ...o, mat: o.side ?? o.mat, top: undefined, surf: o.surf === 'sticky' ? 'slick' : o.side ? undefined : o.surf });
    if (o.curb) { const ch = o.curbH ?? 0.3, cw = o.curbW ?? 0.7; for (const q of [-1, 1]) this.add(G.sweep(F, (f): [number, number][] => { const x = q * f.w, r: [number, number][] = [[x - q * 0.02, -dome - 0.1], [x - q * 0.02, ch - dome], [x + q * cw, ch - dome], [x + q * cw, -dome - th]]; return q > 0 ? r : r.reverse(); }, { closed: o.closed }), { mat: o.curb, solid: true, surf: 'road' }); }
    return this.path(F, !!o.closed);
  }
  /** Any cross-section ([right, up] points, left to right) swept along points: half-pipes, gutters, slides, mouldings. */
  sweep(points: { p: V3; w?: number; bank?: number; up?: V3 }[], profile: [number, number][] | ((f: Frame) => [number, number][]), o: Prim & { closed?: boolean; step?: number; smooth?: boolean; caps?: boolean; straight?: boolean }): Road { const F = G.curve(points, { closed: o.closed, step: o.step ?? 1.5, straight: o.straight }); this.add(G.sweep(F, profile, { closed: o.closed, smooth: o.smooth ?? true, caps: o.caps }), o); return this.path(F, !!o.closed); }
  /** Just the smooth path, without building anything. */
  curve(points: { p: V3; w?: number; bank?: number; up?: V3 }[], o: { closed?: boolean; step?: number } = {}): Road { return this.path(G.curve(points, o), !!o.closed); }
  private path(frames: Frame[], closed: boolean): Road {
    const step = frames.length > 1 ? frames[1].s - frames[0].s : 1, length = frames[frames.length - 1].s + (closed ? step : 0), M = this.m.clone(); const at = (s: number) => frames[clamp(Math.round((closed ? mod(s, length) : s) / step), 0, frames.length - 1)];
    return { frames, closed, length, at, nodes: (every = 8, extra = {}) => { const n = Math.max(2, Math.round(length / every)), o: RouteNode[] = []; for (let i = 0; i < (closed ? n : n + 1); i++) { const f = at((length * i) / n); v.copy(f.pos).applyMatrix4(M); w.copy(f.up).transformDirection(M); o.push({ p: [v.x, v.y, v.z], w: f.w, ...(Math.abs(w.y - 1) > 0.02 ? { up: [w.x, w.y, w.z] as V3 } : {}), ...extra }); } return o; } };
  }

  // -------------------------------------------------------------------------------------------- racing things

  /** Something to run along: fence tops, wires, branches, banisters. Drawn as a round bar unless `mat` is omitted. */
  rail(points: V3[], o: { r?: number; mat?: string; closed?: boolean; straight?: boolean; tint?: Hex | number; sides?: number } = {}): this {
    if (o.mat) this.add(G.tube(points, o.r ?? 0.22, { closed: o.closed, straight: o.straight, sides: o.sides ?? 7 }), { mat: o.mat, tint: o.tint, solid: false });
    const F = G.curve(points.map((p) => ({ p })), { closed: o.closed, straight: o.straight, step: 1 }); const pts = F.map((f) => f.pos.clone().addScaledVector(f.up, o.mat ? (o.r ?? 0.22) : 0).applyMatrix4(this.m)); const tan = pts.map((_, i) => { const n = pts.length, x = o.closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)], y = o.closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)]; return x.clone().sub(y).normalize(); }); const sp = pts.length > 1 ? pts[0].distanceTo(pts[1]) : 1;
    this.rails.push({ data: { id: this.rails.length, points: pts, tangents: tan, length: sp * (o.closed ? pts.length : pts.length - 1), spacing: sp, closed: !!o.closed, ...(this.moverIndex >= 0 ? { mover: this.moverIndex } : {}) } }); return this;
  }
  /** Chevron strip that makes cats go fast. `dir` = yaw in degrees (0 = +z). */
  boostPad(at: V3, dir: Rot, o: { w?: number; l?: number; power?: number; color?: Hex; color2?: Hex } = {}): this {
    const key = `boost${o.color ?? ''}${o.color2 ?? ''}`; if (!this.mats[key]) this.mat(key, { tex: 'arrows', color: o.color ?? '#2fd37a', color2: o.color2 ?? '#f4ffd6', scale: 4, shade: 'glow', emissive: 0.55, scroll: [0, -1.6], ink: 1 });
    return this.add(G.box(o.w ?? 5, 0.07, o.l ?? 7), { mat: key, at, rot: dir, uvRot: 180, uvAt: [2, 0] /* one whole chevron in the middle, pointing where the cat is going */, surf: { type: 'boost', power: o.power ?? 1.1 } });
  }
  /** Round striped trampoline-ish pad. `power` = launch speed (30 lifts a cat 8 units, 40 about 14). */
  bouncePad(at: V3, o: { r?: number; power?: number; mat?: string; rim?: string; rot?: Rot } = {}): this {
    if (!this.mats.bounceTop) { this.mat('bounceTop', { tex: 'dots', color: '#ff5d8f', color2: '#fff2c9', scale: 2.4, spec: 0.2 }); this.mat('bounceRim', { color: '#3a2c6b', spec: 0.4 }); }
    const r = o.r ?? 3; this.group({ at, rot: o.rot }, () => { this.add(G.cyl(r, 0.35, { r2: r * 0.94 }), { mat: o.rim ?? 'bounceRim', surf: { type: 'bounce', power: o.power ?? 30 } }); this.add(G.sphere(r * 0.92, { part: 0.5, squash: 0.22 }), { mat: o.mat ?? 'bounceTop', at: [0, 0.3, 0], surf: { type: 'bounce', power: o.power ?? 30, foot: 'cloth' } }); }); return this;
  }
  /** A row of item boxes across the road. `dir` = yaw of the driving direction in degrees. */
  items(at: V3, dir = 0, o: { count?: number; gap?: number; lift?: number } = {}): this { this.alone('k.items'); const n = o.count ?? 5, g = o.gap ?? 2.6; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * g; const p = this.toWorld([at[0] + Math.cos(dir * RAD) * x, at[1] + (o.lift ?? 1.1), at[2] - Math.sin(dir * RAD) * x]); this.boxes.push(this.moverIndex >= 0 ? { pos: p, mover: this.moverIndex } : { pos: p }); } return this; }
  /** Kibble along a line (or an arc through three or more points). */
  kibble(points: V3[], count = 6, lift = 0.8): this { this.alone('k.kibble'); if (points.length < 2) throw new Error('k.kibble needs a line of two points or more'); const F = G.curve(points.map((p) => ({ p })), { step: 0.5 }); for (let i = 0; i < count; i++) { const f = F[Math.round(((F.length - 1) * i) / Math.max(1, count - 1))]; this.kibbles.push({ pos: this.toWorld([f.pos.x, f.pos.y + lift, f.pos.z]) }); } return this; }
  /** Start line: eight staggered slots behind `at`, facing `yaw` degrees, plus nothing visible (build your own arch). */
  start(at: V3, yaw: number, o: { width?: number; gap?: number } = {}): this { const W = o.width ?? 9, gp = o.gap ?? 3.4, f: V3 = [Math.sin(yaw * RAD), 0, Math.cos(yaw * RAD)], r: V3 = [-Math.cos(yaw * RAD), 0, Math.sin(yaw * RAD)]; this.grid = Array.from({ length: 8 }, (_, i) => { const row = 2.5 + i * gp * 0.55 + (i & 1) * 0.4, x = (i % 4) / 3 - 0.5; return { pos: this.toWorld([at[0] - f[0] * row + r[0] * x * W, at[1], at[2] - f[2] * row + r[2] * x * W]), yaw: yaw * RAD }; }); return this; }

  /** A moving solid. Build its parts around the local origin inside `build`; `motion` places it at time t. */
  mover(name: string, o: { motion: Motion; build: () => void; solid?: boolean; hazard?: { kind: StunKind; radius: number; offset?: V3; when?: (t: number, ctx: MotionContext) => boolean }; avoid?: number; carry?: MoverData['carry']; castShadow?: boolean }): number {
    const saved = [this.sink, this.m, this.stack, this.moverIndex] as const; const s = new Sink(); this.sink = s; this.m = new Matrix4(); this.stack = []; this.moverIndex = this.movers.length; const slot = this.movers.length; this.movers.push(null as unknown as MoverData); const dd = this.decoDepth; this.decoDepth = 0;
    try { o.build(); } finally { [this.sink, this.m, this.stack, this.moverIndex] = saved; this.decoDepth = dd; }
    this.movers[slot] = { name, parts: s.parts(), collision: o.solid === false || !s.colSurf.length ? null : { position: new Float32Array(s.col), surf: new Uint16Array(s.colSurf) }, motion: o.motion, hazard: o.hazard, avoid: o.avoid, ...(o.carry ? { carry: o.carry } : {}), castShadow: o.castShadow, radius: Math.max(s.radius, o.hazard ? o.hazard.radius + Math.hypot(...(o.hazard.offset ?? [0, 0, 0])) : 0) }; return slot;
  }

  /** The prop that is being defined. Signs, lights, cats and the like go straight to the track, so inside a prop they would stay behind at the centre of the world. */
  private building = '';
  private alone(what: string): void { if (this.building) console.warn(`Track '${this.info.id}': ${what} inside k.prop('${this.building}') does not travel with it; put it beside k.place()`); }

  /** Defines a reusable prop, built around the local origin. Place it many times cheaply with k.place(). */
  prop(name: string, build: () => void, o: { shadow?: boolean } = {}): this {
    if (this.props.has(name)) return this; const inside = this.building; this.building = name; const saved = [this.sink, this.m, this.stack] as const; const s = new Sink(); this.sink = s; this.m = new Matrix4(); this.stack = []; const dd = this.decoDepth; this.decoDepth = 0; try { build(); } finally { this.building = inside; [this.sink, this.m, this.stack] = saved; this.decoDepth = dd; }
    this.props.set(name, { sink: s, m: [], tint: [], shadow: o.shadow ?? true }); return this;
  }
  hasProp(name: string): boolean { return this.props.has(name); }
  /** Puts a prop in the world (its collision included unless solid: false). */
  place(name: string, o: { at: V3; rot?: Rot; scale?: number | V3; tint?: Hex | number; solid?: boolean }): this {
    const p = this.props.get(name); if (!p) throw new Error(`Track '${this.info.id}': no prop called '${name}'`); const sc = o.scale ?? 1; m4.compose(v.set(...o.at), rotQuat(o.rot, quat), typeof sc === 'number' ? w.set(sc, sc, sc) : w.set(...sc)); const M = new Matrix4().multiplyMatrices(this.m, m4); const t = o.tint, c: V3 = typeof t === 'string' ? hexToRgb(t) : [t ?? 1, t ?? 1, t ?? 1];
    const direct = this.sink !== this.world; if (!direct) { p.m.push(...M.elements); p.tint.push(...c); } else for (const [mat, b] of p.sink.buckets) { const t2 = this.sink.bucket(mat, 0, 0, 0), base = t2.p.length / 3; nm.getNormalMatrix(M); for (let i = 0; i < b.p.length; i += 3) { v.set(b.p[i], b.p[i + 1], b.p[i + 2]).applyMatrix4(M); t2.p.push(v.x, v.y, v.z); this.sink.min.min(v); this.sink.max.max(v); v.set(b.n[i], b.n[i + 1], b.n[i + 2]).applyMatrix3(nm).normalize(); t2.n.push(v.x, v.y, v.z); t2.c.push(b.c[i] * c[0], b.c[i + 1] * c[1], b.c[i + 2] * c[2]); } t2.uv.push(...b.uv); t2.id.push(...b.id); for (const i of b.i) t2.i.push(base + i); }
    if (o.solid ?? this.decoDepth === 0) { const C = p.sink.col, flip = M.determinant() < 0; for (let i = 0; i < C.length; i += 9) for (const k of flip ? [0, 6, 3] : [0, 3, 6]) { v.set(C[i + k], C[i + k + 1], C[i + k + 2]).applyMatrix4(M); this.sink.col.push(v.x, v.y, v.z); this.sink.min.min(v); this.sink.max.max(v); } for (const q of p.sink.colSurf) this.sink.colSurf.push(q); }
    return this;
  }

  /** Defines a kind of thing cats can knock over: small, standing on its base at the local origin. */
  knockKind(name: string, o: { build: () => void; radius: number; height: number; sound: KnockableModel['sound'] }): this { if (this.knockModels[name]) return this; const saved = [this.sink, this.m, this.stack] as const; const s = new Sink(); this.sink = s; this.m = new Matrix4(); this.stack = []; this.decoDepth++; try { o.build(); } finally { [this.sink, this.m, this.stack] = saved; this.decoDepth--; } this.knockModels[name] = { parts: s.parts(), radius: o.radius, height: o.height, sound: o.sound }; return this; }
  hasKnock(name: string): boolean { return name in this.knockModels; }
  knock(kind: string, at: V3, o: { rot?: number; scale?: number; color?: Hex } = {}): this { this.alone('k.knock'); if (!this.knockModels[kind]) throw new Error(`Track '${this.info.id}': no knockable called '${kind}'`); this.knocks.push({ kind, pos: this.toWorld(at), yaw: (o.rot ?? this.rng.range(0, 360)) * RAD, scale: o.scale ?? 1, color: o.color }); return this; }

  light(at: V3, color: Hex, o: { intensity?: number; radius?: number; flicker?: LightData['flicker']; look?: string } = {}): this { this.alone('k.light'); this.lights.push({ pos: this.toWorld(at), color, intensity: o.intensity ?? 1.2, radius: o.radius ?? 16, flicker: o.flicker, ...(o.look !== undefined ? { look: o.look } : {}), ...(this.moverIndex >= 0 ? { mover: this.moverIndex } : {}) }); return this; }
  /** Text or an icon. Faces +z of its rotation. Lift it a little (0.05) off the surface it sits on. */
  sign(o: { at: V3; rot?: Rot; size: [number, number]; fg: Hex } & Omit<SignData, 'pos' | 'quat' | 'size' | 'fg' | 'mover'>): this { this.alone('k.sign'); const { at, rot, ...r } = o, q = this.worldQuat(rot); this.signs.push({ ...r, pos: this.toWorld(at), quat: [q.x, q.y, q.z, q.w], ...(this.moverIndex >= 0 ? { mover: this.moverIndex } : {}) }); return this; }
  /** A board whose words change: `words: 'song'` shows what Catsune Myew is singing, a function says anything else. Faces +z of its rotation, `at` = its middle. */
  board(o: { at: V3; rot?: Rot } & Omit<BoardData, 'pos' | 'quat' | 'mover'>): this { this.alone('k.board'); const { at, rot, ...r } = o, q = this.worldQuat(rot); this.more.boards.push({ ...r, pos: this.toWorld(at), quat: [q.x, q.y, q.z, q.w], ...(this.moverIndex >= 0 ? { mover: this.moverIndex } : {}) }); return this; }
  spectator(at: V3, yaw: number, o: { coat?: number; pose?: 'sit' | 'loaf' | 'sleep' | 'wave' } = {}): this { this.alone('k.spectator'); this.specs.push({ pos: this.toWorld(at), yaw: yaw * RAD, coat: o.coat ?? this.rng.int(0, 11), pose: o.pose ?? this.rng.pick(['sit', 'sit', 'sit', 'loaf', 'loaf', 'sleep', 'wave'] as const) }); return this; }
  /** Box region with an effect. `dir` for wind is an acceleration: [0, 45, 0] lifts gliding cats at up to `power` units/s (default 15); for gravity it is the new up. */
  /**
   * Puts a character on stage: anybody from src/cats/stars.ts, any cat of the roster, or a look of your own. One line each; for crowds there is `spectator`.
   * `path` = runs round through these points at `speed` (`closed: false`: there and back), `start` seconds ahead of the others. `motion` = whatever else, like a mover's, except that it finds pos and quat as `at` and `rot` say.
   */
  star(name: string, who: StarData['who'], o: { at?: V3; rot?: Rot; path?: V3[]; closed?: boolean; speed?: number; start?: number } & Partial<Omit<StarData, 'name' | 'who' | 'pos' | 'quat' | 'mover' | 'pace'>>): this {
    this.alone('k.star'); const { at, rot, path, closed = true, speed, start = 0, ...r } = o, q = this.worldQuat(rot), star: StarData = { ...(path ? { act: 'run' } : {}), scale: 1, ...r, name, who, pos: this.toWorld(at ?? path?.[0] ?? [0, 0, 0]), quat: [q.x, q.y, q.z, q.w] };
    if (this.moverIndex >= 0) star.mover = this.moverIndex; if (path) star.motion = walkAlong(path.map((p) => this.toWorld(p)), closed, speed ?? 14, start, o.motion); else if (speed !== undefined) star.pace = speed;
    this.more.stars.push(star); return this;
  }
  zone(kind: ZoneData['kind'], center: V3, size: V3, o: Partial<Omit<ZoneData, 'kind' | 'center' | 'half' | 'quat'>> & { rot?: Rot } = {}): this { const { rot, ...r } = o, q = this.worldQuat(rot); this.zones.push({ ...r, kind, center: this.toWorld(center), half: [size[0] / 2, size[1] / 2, size[2] / 2], quat: [q.x, q.y, q.z, q.w] }); return this; }
  flyover(...s: FlyoverShot[]): this { this.shots.push(...s); return this; }
  killBelow(y: number): this { this.kill = y; return this; }

  // -------------------------------------------------------------------------------------------------- routes

  /** The main lap: a closed loop of nodes in driving order. Node 0 is the finish line. */
  main(nodes: RouteNode[]): this { this.mainNodes = nodes.map((n) => ({ ...n, p: this.toWorld(n.p) })); return this; }
  /** Laps that are roads of their own: the main route holds them one after the other, and a lap ends at each of these tags (or shares of the route). The race is over at the last one. */
  laps(...ends: (string | number)[]): this { this.lapEnds = ends; return this; }
  /** Another way through. `from` / `to` name tags on the main route (or fractions of the lap) where it splits off and rejoins. */
  alt(name: string, o: AltOptions, nodes: RouteNode[]): this { this.alts.push({ name, o, nodes: nodes.map((n) => ({ ...n, p: this.toWorld(n.p) })) }); return this; }

  finish(): TrackData {
    const warn = (s: string) => { throw new Error(`Track '${this.info.id}': ${s}`); }; if (this.mainNodes.length < 4) warn('the main route needs at least 4 nodes'); if (!this.grid.length) warn('call k.start(...)');
    const W = this.world; const instanced: InstancedProp[] = []; for (const p of this.props.values()) if (p.m.length) instanced.push({ parts: p.sink.parts(), matrices: new Float32Array(p.m), tints: new Float32Array(p.tint), castShadow: p.shadow });
    const collision = { position: new Float32Array(W.col), surf: new Uint16Array(W.colSurf) }; const killY = this.kill ?? W.min.y - 25;
    const track: TrackData = { info: this.info, style: this.style, materials: this.mats, parts: W.parts(), instanced, movers: this.movers, collision, surfaces: this.surfaces, rails: this.rails.map((r) => r.data), routes: [], itemBoxes: this.boxes, kibbles: this.kibbles, knockables: this.knocks, knockModels: this.knockModels, lights: this.lights, signs: this.signs, zones: this.zones, spectators: this.specs, grid: this.grid, finishS: 0, flyover: this.shots, killY, bounds: { min: [W.min.x, W.min.y, W.min.z], max: [W.max.x, W.max.y, W.max.z] } };
    const world = new World(track); world.step(0, 1 / 120, { leaderLap: 1, finalT: -1 });
    const main = buildRoute('main', this.mainNodes, true, world); track.routes.push(main);
    const tagS = new Map<string, number>(); this.mainNodes.forEach((n) => { if (n.tag) tagS.set(n.tag, nearestS(main, v.set(...n.p))); });
    const where = (x: string | number, name: string): number => { if (typeof x === 'number') return mod(x, 1) * main.length; const s = tagS.get(x); if (s === undefined) warn(`alternative '${name}' refers to unknown tag '${x}'`); return s!; };
    if (this.lapEnds.length) track.laps = this.lapEnds.map((x) => (x === 1 ? main.length : where(x, 'k.laps')));
    for (const a of this.alts) { const from = where(a.o.from, a.name), to = where(a.o.to, a.name), S = (s: number): RouteNode => { const q = main.samples[Math.round(s / main.spacing) % main.samples.length]; return { p: [q.pos.x, q.pos.y, q.pos.z], w: Math.min(3, q.halfWidth), ...(q.flags & RF.AIR ? { air: true } : {}), ...(q.up.y < 0.9 ? { up: [q.up.x, q.up.y, q.up.z] as [number, number, number] } : {}) }; }; world.step(0, 1 / 120, a.o.when === 'final' ? { leaderLap: 3, finalT: 60 } : { leaderLap: 1, finalT: -1 }); const r = buildRoute(a.name, [S(from), ...a.nodes, S(to)], false, world); r.from = from; r.to = to; r.weight = a.o.weight ?? 0.35; r.skill = a.o.skill ?? 0; r.needs = a.o.needs; r.when = a.o.when; r.settle = a.o.settle; if (a.o.instead) r.instead = true; if (a.o.ebb) r.ebb = a.o.ebb; track.routes.push(r);
      if (a.o.instead && a.o.when === 'early') { world.step(0, 1 / 120, { leaderLap: 3, finalT: 60 }); const late = buildRoute('main', this.mainNodes, true, world); main.samples.forEach((q, i) => { if (from < to ? q.s >= from && q.s <= to : q.s >= from || q.s <= to) { q.pos.copy(late.samples[i].pos); q.safe = late.samples[i].safe; } }); } } // the road of the last lap is only there then
    for (const s of [this.style, ...Object.values(this.style.looks ?? {})]) if (s.mist && !s.mist.box) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const r of track.routes) for (const q of r.samples) { x0 = Math.min(x0, q.pos.x); x1 = Math.max(x1, q.pos.x); z0 = Math.min(z0, q.pos.z); z1 = Math.max(z1, q.pos.z); } s.mist.box = [x0 - 25, z0 - 25, x1 - x0 + 50, z1 - z0 + 50]; } // cats leave lanes wherever a road goes
    const X = this.more; if (X.floods.length) track.floods = X.floods; if (X.chasers.length) track.chasers = X.chasers; if (X.mirrors.length) track.mirrors = X.mirrors; if (X.stars.length) track.stars = X.stars; if (X.boards.length) track.boards = X.boards; this.roads = track.routes;
    return track;
  }
}

/** The motion of somebody who follows a line, at the same pace all the time; `more` is done on top. */
function walkAlong(points: V3[], closed: boolean, speed: number, start: number, more?: Motion): Motion {
  const F = G.curve(points.map((p) => ({ p })), { closed, step: 1 }), Q = F.map((f) => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(f.up, f.tan), f.up, f.tan))), n = F.length, turned = new Quaternion(0, 1, 0, 0), L = closed ? n : n - 1, step = F[1].s;
  return (t, pos, quat, ctx) => {
    let x = ((t + start) * speed) / step, back = false; if (closed) x = mod(x, L); else { x = mod(x, 2 * L); back = x > L; if (back) x = 2 * L - x; }
    const i = Math.min(L - 1, Math.floor(x)), j = (i + 1) % n, k = x - i; pos.lerpVectors(F[i].pos, F[j].pos, k); quat.slerpQuaternions(Q[i], Q[j], k); if (back) quat.multiply(turned); more?.(t, pos, quat, ctx);
  };
}

export function nearestS(r: RouteData, p: Vector3): number { let b = Infinity, s = 0; for (const q of r.samples) { const d = q.pos.distanceToSquared(p); if (d < b) { b = d; s = q.s; } } return s; }

/** Turns authored nodes into evenly spaced samples with curvature, flags and safe respawn spots. */
function buildRoute(id: string, nodes: RouteNode[], closed: boolean, world: World): RouteData {
  const n = nodes.length, segs = closed ? n : n - 1; const flagOf = (q: RouteNode): number => (q.jump || q.air || q.kick ? RF.AIR : 0) | (q.wall === 'L' ? RF.WALL_L : q.wall === 'R' ? RF.WALL_R : 0) | (q.climb ? RF.CLIMB : 0) | (q.rail ? RF.RAIL : 0);
  // smooth between ordinary nodes, straight across jumps, walls and climbs: split into runs
  const hops = new Set<number>() /* what lies between the two sides of a portal is one step long */, cuts: number[] = []; const pts: { p: V3; w: number; up?: V3; f: number; pace: number }[] = []; const special = (i: number) => (flagOf(nodes[((i % n) + n) % n]) & ~RF.RAIL) !== 0 || !!nodes[((i % n) + n) % n].portal;
  for (let i = 0; i < segs; i++) { const a = nodes[i], b = nodes[(i + 1) % n], f = flagOf(a); const at = (j: number): RouteNode => (closed ? nodes[mod(j, n)] : nodes[clamp(j, 0, n - 1)]); const p0 = special(i - 1) && (closed || i > 0) ? a : at(i - 1), p3 = special(i + 1) ? b : at(i + 2); const L = v.set(...a.p).distanceTo(w.set(...b.p)), cnt = a.portal ? 1 : Math.max(1, Math.ceil(L / 0.5)); if (a.portal) hops.add(pts.length); if (a.portal || a.kick) cuts.push(pts.length); for (let k = 0; k < cnt; k++) { const t = k / cnt, t2 = t * t, t3 = t2 * t, u = t2 * (3 - 2 * t); const c = (j: 0 | 1 | 2): number => { if (f & ~RF.RAIL) return a.p[j] + (b.p[j] - a.p[j]) * t; const m1 = (b.p[j] - p0.p[j]) * 0.5, m2 = (p3.p[j] - a.p[j]) * 0.5; return (2 * t3 - 3 * t2 + 1) * a.p[j] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b.p[j] + (t3 - t2) * m2; }; const ua = a.up ?? [0, 1, 0], ub = b.up ?? [0, 1, 0]; pts.push({ p: [c(0), c(1), c(2)], w: (a.w ?? 5) + ((b.w ?? 5) - (a.w ?? 5)) * u, pace: (a.slow ?? 1) + ((b.slow ?? 1) - (a.slow ?? 1)) * t, up: a.up || b.up ? [ua[0] + (ub[0] - ua[0]) * u, ua[1] + (ub[1] - ua[1]) * u, ua[2] + (ub[2] - ua[2]) * u] : undefined, f: f | (k === 0 && a.jump ? (a.jump === 'tap' ? RF.JUMP_TAP : a.jump === 'glide' ? RF.JUMP_GLIDE : RF.JUMP_HOLD) : 0) }); } }
  const last = closed ? pts[0] : { p: nodes[n - 1].p, w: nodes[n - 1].w ?? 5, up: nodes[n - 1].up, f: 0, pace: nodes[n - 1].slow ?? 1 }; const len = [0]; const P = [...pts, last]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + (hops.has(i - 1) ? 1.5 : v.set(...P[i].p).distanceTo(w.set(...P[i - 1].p)))); const L = len[len.length - 1], cnt = Math.max(4, Math.round(L / 1.5)), spacing = L / cnt; const S: RouteSample[] = [], gates = cuts.map(() => 0); let j = 0;
  for (let i = 0; i < (closed ? cnt : cnt + 1); i++) { const s = i * spacing; let jf = 0; while (j < len.length - 2 && len[j + 1] <= s + 1e-6) { j++; jf |= P[j].f & (RF.JUMP_TAP | RF.JUMP_HOLD | RF.JUMP_GLIDE); } if (i === 0) jf |= P[0].f & (RF.JUMP_TAP | RF.JUMP_HOLD | RF.JUMP_GLIDE); const a = P[j], b = P[Math.min(P.length - 1, j + 1)], u = len[j + 1] > len[j] ? (s - len[j]) / (len[j + 1] - len[j]) : 0, t = hops.has(j) ? Math.round(u) : u; cuts.forEach((c, k) => { if (j < c || (j === c && (hops.has(c) ? t < 1 : u === 0))) gates[k] = i; }); const up = new Vector3(0, 1, 0); if (a.up || b.up) { const x = a.up ?? [0, 1, 0], y = b.up ?? [0, 1, 0]; up.set(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t).normalize(); } S.push({ pos: new Vector3(...a.p).lerp(v.set(...b.p), t), tan: new Vector3(), up, s, halfWidth: a.w + (b.w - a.w) * t, curv: 0, flags: (a.f & 31) | jf, safe: false, pace: a.pace + (b.pace - a.pace) * t }); }
  const m = S.length, idx = (i: number) => (closed ? mod(i, m) : clamp(i, 0, m - 1)); /** `d` samples on, but not across a portal or a wall one kicks off. */ const near = (i: number, d: number): number => { const st = Math.sign(d); for (let k = 0; k !== d; k += st) { const g = idx(i + k + (st > 0 ? 0 : -1)); if (gates.includes(g)) return idx(i + k); } return idx(i + d); }; for (let i = 0; i < m; i++) S[i].tan.copy(S[near(i, 1)].pos).sub(S[near(i, -1)].pos).normalize();
  for (let i = 0; i < m; i++) { const a = S[near(i, -3)].tan, b = S[near(i, 3)].tan, u = S[i].up; v.crossVectors(a, b); S[i].curv = -Math.asin(clamp(v.dot(u), -1, 1)) / (6 * spacing); }
  const h = makeHit(), d = new Vector3(); for (let i = 0; i < m; i++) { const q = S[i]; if (q.flags & 31) continue; let ahead = true; for (let k = 1; k <= 7; k++) if (S[idx(i + k)].flags & (RF.AIR | RF.CLIMB | RF.WALL_L | RF.WALL_R)) ahead = false; d.copy(q.up).negate(); v.copy(q.pos).addScaledVector(q.up, 1.5); if (world.ray(v, d, 4, h) && h.mover < 0 && h.n.dot(q.up) > 0.85 && !['water', 'kill', 'bounce', 'boost'].includes(h.surf.type)) { q.safe = ahead; q.pos.copy(h.p); } }
  return { id, closed, length: closed ? L : L, samples: S, spacing, from: 0, to: 0, weight: 1, skill: 0, ...(gates.length ? { gates } : {}) };
}
