// The sewing box: a geometry builder for things worn by (or put on) a cat, and the one shader that paints all of them.
// Everything a cat wears is a single skinned mesh on the cat's own skeleton: one draw call, one shader program for the whole
// cast. Parts either follow the skin underneath, are fixed to one bone, or hang from extra bones (`Dangle` in visual.ts).
import * as THREE from 'three';
import type { V3 } from '../core/types.ts';
import { createToonMaterial } from '../gfx/toon.ts';
import type { PuppetMaker } from './angel.ts';
import { Builder, strongest, vadd, vcross, vdot, vmix, vnorm, vsub, type CatBody } from './mesh.ts';
import { BONE_NAMES, type Anatomy } from './rig.ts';
import { REGION, type Field } from './sdf.ts';

/** What a surface is made of; what the three numbers in `kit` mean depends on it (see the shader below). */
export const STUFF = { cloth: 0, print: 1, knit: 2, metal: 3, gloss: 4, pearl: 5, leather: 6, bread: 7, lens: 8, tape: 9, glow: 10, sweater: 11, gores: 12, label: 13, card: 14, yarn: 15, ring: 16, feather: 17, halo: 18, hair: 19, sole: 20, care: 21, skin: 22 } as const;
export type Stuff = keyof typeof STUFF;

export type Skin = number[]; // bone, weight, bone, weight...
export type Kit = [number, number, number];
export interface Frame { o: V3; x: V3; y: V3; z: V3 }
export const place = (f: Frame, x: number, y: number, z: number): V3 => vadd(vadd(vadd(f.o, f.x, x), f.y, y), f.z, z);
/** A frame at `o` whose z axis looks along `z`, with y as close to `up` as possible. */
export const frame = (o: V3, z: V3, up: V3 = [0, 1, 0]): Frame => { const Z = vnorm(z), X = vnorm(vcross(up, Z)); return { o, x: X, y: vcross(Z, X), z: Z }; };
export const spin = (f: Frame, a: number): Frame => { const c = Math.cos(a), s = Math.sin(a); return { o: f.o, z: f.z, x: vadd([f.x[0] * c, f.x[1] * c, f.x[2] * c], f.y, s), y: vadd([f.y[0] * c, f.y[1] * c, f.y[2] * c], f.x, -s) }; };

/** Loose ends. Each chain is a row of extra bones; the last entry of `rest` is the free tip. Those that come to lie on the cat's back know where that is: how high above the chest joint, and how steeply it rises toward the front (`lies`). Unscaled units until it reaches CatVisual. */
export interface ChainSpec { name: string; first: number; count: number; rest: V3[]; loose: number; lies?: [number, number] }
export interface ExtraBone { name: string; parent: number; rest: V3 }

/** A closed line on the body: points and the directions they were found in (outward). */
export type Ring = { p: V3; d: V3 }[];

export interface SheetOpts { wrap?: boolean; close?: boolean; flip?: boolean; kit?: (u: number, v: number) => Kit; skin?: (u: number, v: number, p: V3) => Skin }

export class Sewing extends Builder {
  readonly col: number[] = [];
  readonly extra: ExtraBone[] = [];
  readonly chains: ChainSpec[] = [];
  /** Index of a bone that wants to turn round its y axis (propeller, planetary ring), or -1. */
  spinner = -1;
  /** Gives life to bones that move by themselves (wings, halo). */
  puppet: PuppetMaker | null = null;
  /** A cape: so much cloth that a see-through wearer must not show through it, nor one fold through the other. */
  cape = false;
  /** From where to where in `idx`: what is no clothing but the wearer's own hands and feet. It stays when a box goes over all the rest. */
  readonly limbs: [number, number][] = [];
  readonly body: CatBody; readonly a: Anatomy; readonly f: Field; readonly k: number;
  /** Fixed skin for the next parts; null = follow the body underneath. */
  skin: Skin | null = null;
  private c = new THREE.Color(); private stuff = 0; private ink = 0.7;
  private acc = new Float64Array(BONE_NAMES.length); private list: number[] | undefined;

  constructor(body: CatBody, lod: 0 | 1) { super(); this.body = body; this.a = body.anatomy; this.f = body.field; this.k = lod ? 0.6 : 1; }

  /** Starts a new part: its own colour, material and outline. */
  paint(color: THREE.ColorRepresentation, stuff: Stuff = 'cloth', skin: Skin | null = this.skin): this {
    this.c.set(color); this.stuff = STUFF[stuff]; this.skin = skin; this.ink = 0.78 + ((this.ink - 0.78 + 0.0573) % 0.2); return this;
  }
  /** Fewer segments at lod 1. */
  n(x: number): number { return Math.max(3, Math.round(x * this.k)); }
  /** Head space to body space. */
  h(x: number, y: number, z: number): V3 { const { head, headK: H } = this.a; return [head[0] + x * H, head[1] + y * H, head[2] + z * H]; }
  bodySkin(p: V3): Skin { this.f.weights(p[0], p[1], p[2], 0.05, this.acc); return strongest(this.acc); }
  v(p: V3, kit: Kit = [0, 0, 0], skin: Skin = this.skin ?? this.bodySkin(p)): number {
    this.col.push(this.c.r, this.c.g, this.c.b); return this.vert(p, [0, 1, 0], this.ink, [this.stuff, ...kit], skin);
  }

  /** A grid of points. `wrap` joins the last column to the first; `close` only makes their normals agree. */
  sheet(nu: number, nv: number, at: (u: number, v: number) => V3, o: SheetOpts = {}): number {
    const v0 = this.count, i0 = this.idx.length, cols = o.wrap ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { const u = i / nu, v = j / nv, p = at(u, v); this.v(p, o.kit?.(u, v), o.skin?.(u, v, p)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = v0 + j * cols + i, b = v0 + j * cols + ((i + 1) % cols), c = b + cols, d = a + cols;
      if (o.flip) this.quad(a, d, c, b); else this.quad(a, b, c, d);
    }
    this.smoothNormals(v0, i0);
    if (o.close) for (let j = 0; j <= nv; j++) this.weld(v0 + j * cols, v0 + j * cols + nu);
    return v0;
  }
  private weld(a: number, b: number): void {
    const n = this.nrm, m = vnorm([n[a * 3] + n[b * 3], n[a * 3 + 1] + n[b * 3 + 1], n[a * 3 + 2] + n[b * 3 + 2]]);
    for (const v of [a, b]) for (let k = 0; k < 3; k++) n[v * 3 + k] = m[k];
  }

  /** An elliptical tube along a path. radii(t) = [along `side`, across it]; kit(t, u) with u round the tube. Ends are closed. */
  sweep(path: V3[], side: V3 | ((t: number) => V3), radii: (t: number) => [number, number], sides = 8, o: { loop?: boolean; kit?: (t: number, u: number) => Kit; skin?: (t: number, p: V3) => Skin } = {}): void {
    const n = path.length, rings: { c: V3; s: V3; up: V3; r: [number, number] }[] = [];
    for (let j = 0; j < n; j++) {
      const t = o.loop ? j / n : j / (n - 1), prev = path[o.loop ? (j + n - 1) % n : Math.max(0, j - 1)], next = path[o.loop ? (j + 1) % n : Math.min(n - 1, j + 1)];
      const tan = vnorm(vsub(next, prev)), s0 = typeof side === 'function' ? side(t) : side, s = vnorm(vadd(s0, tan, -vdot(s0, tan)));
      rings.push({ c: path[j], s, up: vcross(tan, s), r: radii(t) });
    }
    const m = o.loop ? n : n - 1;
    this.sheet(sides, m, (u, v) => {
      const R = rings[Math.round(v * m) % n], an = u * Math.PI * 2; return vadd(vadd(R.c, R.s, Math.cos(an) * R.r[0]), R.up, Math.sin(an) * R.r[1]);
    }, { wrap: true, kit: o.kit && ((u, v) => o.kit!(v, u)), skin: o.skin && ((_u, v, p) => o.skin!(v, p)) });
    if (!o.loop) for (const end of [0, 1]) { // caps
      const R = rings[end ? n - 1 : 0]; if (R.r[0] < 1e-4) continue;
      const i0 = this.idx.length, c = this.v(R.c, o.kit?.(end, 0), o.skin?.(end, R.c)), ring: number[] = [];
      for (let i = 0; i < sides; i++) { const an = (i / sides) * Math.PI * 2, p = vadd(vadd(R.c, R.s, Math.cos(an) * R.r[0]), R.up, Math.sin(an) * R.r[1]); ring.push(this.v(p, o.kit?.(end, i / sides), o.skin?.(end, p))); }
      for (let i = 0; i < sides; i++) { if (end) this.tri(c, ring[i], ring[(i + 1) % sides]); else this.tri(c, ring[(i + 1) % sides], ring[i]); }
      this.smoothNormals(c, i0);
    }
  }

  /** Turned on a lathe: profile = [radius, height along the frame's z]. */
  lathe(F: Frame, profile: [number, number][], sides = 12, kit?: (u: number, v: number) => Kit): void {
    const n = profile.length - 1;
    this.sheet(sides, n, (u, v) => { const [r, h] = profile[Math.round(v * n)], an = u * Math.PI * 2; return place(F, Math.cos(an) * r, Math.sin(an) * r, h); }, { wrap: true, kit });
  }

  ball(o: V3, r: number | V3, sides = 10, kit?: (u: number, v: number) => Kit): void {
    const R: V3 = typeof r === 'number' ? [r, r, r] : r, rows = Math.max(4, Math.round(sides * 0.6));
    this.sheet(sides, rows, (u, v) => { const an = u * Math.PI * 2, t = v * Math.PI; return [o[0] + Math.cos(an) * Math.sin(t) * R[0], o[1] - Math.cos(t) * R[1], o[2] - Math.sin(an) * Math.sin(t) * R[2]]; }, { wrap: true, kit });
  }

  /** A cut-out with bevelled edges in the xy plane of a frame, `depth` thick; kit = local x, y and which side (1 front, -1 back, 0 rim). */
  slab(F: Frame, pts: [number, number][], depth: number, bevel: number, kit?: (x: number, y: number, face: number) => Kit): void {
    const n = pts.length, inset = pts.map((p, i): [number, number] => { // points move inward along the corner's bisector
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] - (ty / l) * bevel, p[1] + (tx / l) * bevel];
    });
    const K = kit ?? ((x, y, face): Kit => [x, y, face]), rings: [[number, number][], number][] = [[inset, depth / 2], [pts, depth / 2 - bevel], [pts, -depth / 2 + bevel], [inset, -depth / 2]];
    this.sheet(n, 3, (u, v) => { const [ring, z] = rings[Math.round(v * 3)], p = ring[Math.round(u * n) % n]; return place(F, p[0], p[1], z); }, { wrap: true, flip: true, kit: (u, v) => { const p = rings[Math.round(v * 3)][0][Math.round(u * n) % n]; return K(p[0], p[1], 0); } });
    const tris = THREE.ShapeUtils.triangulateShape(inset.map((p) => new THREE.Vector2(p[0], p[1])), []);
    for (const face of [1, -1]) {
      const v0 = this.count, i0 = this.idx.length; for (const p of inset) this.v(place(F, p[0], p[1], (face * depth) / 2), K(p[0], p[1], face));
      for (const [a, b, c] of tris) if (face > 0) this.tri(v0 + a, v0 + b, v0 + c); else this.tri(v0 + a, v0 + c, v0 + b);
      this.smoothNormals(v0, i0);
    }
  }

  /** Fits the following parts to one region alone, as if the rest of the cat were not there (null = all of it). */
  fitTo(region: keyof typeof REGION | null): this { this.list = region ? this.f.inRegion(REGION[region]) : undefined; return this; }
  private dist(p: V3): number { return this.list ? this.f.eval(p[0], p[1], p[2], this.list, this.list.length) : this.f.eval(p[0], p[1], p[2]); }
  private grad(p: V3, e: number): V3 { const g: V3 = [0, 0, 0]; this.f.normal(p[0], p[1], p[2], e, g, this.list, this.list?.length); return g; }

  /** Where a ray from inside the body leaves it, `off` above the skin. */
  exit(c: V3, d: V3, off: number): V3 {
    let t = 0.02; for (let s = 0; s < 48; s++) { const e = this.dist(vadd(c, d, t)) - off; if (e > -0.0008) break; t += Math.max(0.003, -e * 0.9); }
    return vadd(c, d, t);
  }
  /** The outline of the body in the plane of e1, e2 (angle 0 = e1), `off` above the skin, seen from `c`. */
  loop(c: V3, e1: V3, e2: V3, off: number, n: number): Ring {
    return Array.from({ length: n }, (_, i) => { const an = (i / n) * Math.PI * 2, d = vadd([e1[0] * Math.cos(an), e1[1] * Math.cos(an), e1[2] * Math.cos(an)], e2, Math.sin(an)); return { p: this.exit(c, d, off), d }; });
  }
  /** A line round the skull; angle 0 = the brow, pi/2 = the cat's left. `rise(angle)` = how far above the horizon it runs, in radians. */
  brow(rise: (a: number) => number, off: number, n: number): Ring {
    const c = this.h(0, 0.01, 0); this.fitTo('head');
    const r = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, e = rise(a), d: V3 = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; return { p: this.exit(c, d, off), d }; });
    this.fitTo(null); return r;
  }
  /** A taut string round the body in the plane of e1, e2: like `loop`, but it spans every hollow. */
  lasso(c: V3, e1: V3, e2: V3, off: number, n: number): V3[] {
    const at = (x: number, y: number): V3 => vadd(vadd(c, e1, x), e2, y), pts: [number, number][] = [], m = 72;
    for (let i = 0; i < m; i++) { // from outside in, so that gaps between the legs do not matter
      const a = (i / m) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); let t = 0.9;
      while (t > 0) { const d = this.dist(at(x * t, y * t)) - off; if (d < 0.002) break; t -= Math.max(0.004, d * 0.7); }
      if (t > 0) pts.push([x * t, y * t]);
    }
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const half = (list: [number, number][]) => { const h: [number, number][] = []; for (const p of list) { while (h.length > 1) { const [a, b] = [h[h.length - 2], h[h.length - 1]]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; h.pop(); } h.push(p); } h.pop(); return h; };
    const hull = [...half(pts), ...half(pts.slice().reverse())], len = hull.map((p, i) => { const q = hull[(i + 1) % hull.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), total = len.reduce((a, b) => a + b, 0), out: V3[] = [];
    for (let k = 0, i = 0, run = 0; k < n; k++) { const want = (k / n) * total; while (i < hull.length - 1 && run + len[i] < want) run += len[i++]; const p = hull[i], q = hull[(i + 1) % hull.length], f = (want - run) / len[i]; out.push(at(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f)); }
    return out;
  }
  /** Pushes a point out (or in) along `d` until it floats `off` above the skin. */
  onto(p: V3, d: V3, off: number): V3 { let q = p; for (let i = 0; i < 4; i++) q = vadd(q, d, off - this.dist(q)); return q; }
  /** The nearest point `off` above the skin. */
  drape(p: V3, off: number): V3 { let q = p; for (let i = 0; i < 4; i++) q = vadd(q, this.grad(q, 0.006), off - this.dist(q)); return q; }
  normalAt(p: V3): V3 { return this.grad(p, 0.03); }

  /** A flat band of half width `w` along a ring, hugging the body. kit = across (-1..1), distance along it, `tag`. */
  strap(ring: Ring, w: number, th: number, tag = 0): Ring {
    const n = ring.length, prof: [number, number][] = [[-1, -0.012], [-1, th * 0.55], [-0.6, th], [0.6, th], [1, th * 0.55], [1, -0.012]];
    const along = [0]; for (let i = 0; i < n; i++) along.push(along[i] + Math.hypot(...vsub(ring[(i + 1) % n].p, ring[i].p)));
    const across = ring.map((r, i) => vnorm(vcross(r.d, vsub(ring[(i + 1) % n].p, ring[(i + n - 1) % n].p))));
    this.sheet(n, 5, (u, v) => { const i = Math.round(u * n) % n, q = prof[Math.round(v * 5)]; return this.onto(vadd(ring[i].p, across[i], q[0] * w), ring[i].d, q[1]); }, { close: true, kit: (u, v) => [prof[Math.round(v * 5)][0], along[Math.round(u * n)], tag] });
    return ring;
  }

  /** The plane across the neck, `t` = 0 at the shoulders, 1 at the skull. Angle 0 is the throat, pi/2 the cat's left, pi the nape. */
  neck(t: number): { c: V3; throat: V3; left: V3; axis: V3 } {
    const { joints: J, head, headK: H } = this.a, base: V3 = vadd(J.neck, [0, -0.02, -0.02]), top: V3 = [0, head[1] - 0.05 * H, head[2] - 0.11 * H], axis = vnorm(vsub(top, base));
    return { c: vmix(base, top, t), throat: [0, -axis[2], axis[1]], left: [1, 0, 0], axis };
  }
  /** One of the neck's rays: where it leaves the skin. */
  neckPoint(t: number, angle: number, off: number): V3 {
    const N = this.neck(t), d = vadd([N.throat[0] * Math.cos(angle), N.throat[1] * Math.cos(angle), N.throat[2] * Math.cos(angle)], N.left, Math.sin(angle));
    return this.loop(N.c, d, N.axis, off, 1)[0].p;
  }

  /** Adds a row of bones along `rest` (its last point is the free end) and returns the skin for a spot t = 0..1 along it. */
  chain(name: string, parent: number, rest: V3[], loose: number, onBack = false): (t: number) => Skin {
    const count = rest.length - 1, first = BONE_NAMES.length + this.extra.length;
    for (let i = 0; i < count; i++) this.extra.push({ name: `${name}${i}`, parent: i ? first + i - 1 : parent, rest: rest[i] });
    const { trunkY: Y, joints: { chest } } = this.a, top = (z: number): number => this.exit([0, Y, z], [0, 1, 0], 0)[1], rise = onBack ? (top(0.16) - top(-0.16)) / 0.32 : 0;
    this.chains.push({ name, first, count, rest, loose, lies: onBack ? [top(0.16) + rise * (chest[2] - 0.16) - chest[1], rise] : undefined });
    return (t) => {
      const s = Math.min(count - 1e-4, Math.max(0, t * count)), i = Math.floor(s), fr = s - i, self = first + i, soft = 0.4;
      if (fr < soft) { const w = 0.5 * (1 - fr / soft); return [self, 1 - w, i ? self - 1 : parent, w]; }
      if (fr > 1 - soft && i < count - 1) { const w = 0.5 * (1 - (1 - fr) / soft); return [self, 1 - w, self + 1, w]; }
      return [self, 1];
    };
  }

  build(scale: number): THREE.BufferGeometry {
    const g = this.finish(scale); g.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(this.col), 3)); return g;
  }
}

// ---------------------------------------------------------------------------------------------------- paint

/** Last lines of every surface hook on a cat. uFx = wet, golden tuna, ghost, shade. */
export const GHOST = /* glsl */ `
  if(uFx.z > .001){ // a ghost: a blueprint of the cat, see-through inside and drawn round with a blue line, so that it shows on snow as well as at night
    float ge = 1. - max(dot(N, V), 0.), line_ = smoothstep(.52, .74, ge), gl = dot(albedo, vec3(.30, .55, .15)); vec3 gc = mix(vec3(.06, .22, .60), vec3(.56, .84, 1.), smoothstep(.02, .85, gl));
    albedo = mix(albedo, mix(gc, vec3(.05, .28, .78), line_), uFx.z*.86); emissive += vec3(.10, .34, .80)*(.16 + .34*line_)*uFx.z; alpha *= 1. - uFx.z*mix(.50, .06, line_); }
`;

/** Somebody you have not met yet: a dark shape. The eyes stay as they are (face.ts leaves this line out). */
export const SHADE = /* glsl */ `if(uFx.w > .001){ albedo = mix(albedo, vec3(.040, .026, .078), uFx.w); emissive *= 1. - uFx.w; }`;

/** Letters as strokes of a fat marker, in a box 0.8 wide and 1.4 tall. */
const GLYPHS: Record<string, number[][]> = {
  F: [[0, 0, 0, 1.4], [0, 1.4, 0.75, 1.4], [0, 0.75, 0.6, 0.75]], R: [[0, 0, 0, 1.4], [0, 1.4, 0.55, 1.4], [0.55, 1.4, 0.75, 1.2], [0.75, 1.2, 0.75, 0.95], [0.75, 0.95, 0.55, 0.72], [0.55, 0.72, 0, 0.72], [0.4, 0.72, 0.78, 0]],
  A: [[0, 0, 0.4, 1.4], [0.4, 1.4, 0.8, 0], [0.16, 0.45, 0.64, 0.45]], G: [[0.78, 1.15, 0.58, 1.4], [0.58, 1.4, 0.25, 1.4], [0.25, 1.4, 0, 1.1], [0, 1.1, 0, 0.3], [0, 0.3, 0.25, 0], [0.25, 0, 0.78, 0], [0.78, 0, 0.78, 0.62], [0.78, 0.62, 0.45, 0.62]],
  I: [[0.4, 0, 0.4, 1.4]], L: [[0, 1.4, 0, 0], [0, 0, 0.72, 0]], E: [[0.75, 1.4, 0, 1.4], [0, 1.4, 0, 0], [0, 0, 0.75, 0], [0, 0.72, 0.62, 0.72]],
  N: [[0, 0, 0, 1.4], [0, 1.4, 0.78, 0], [0.78, 0, 0.78, 1.4]], O: [[0.22, 0, 0.58, 0], [0.58, 0, 0.8, 0.35], [0.8, 0.35, 0.8, 1.05], [0.8, 1.05, 0.58, 1.4], [0.58, 1.4, 0.22, 1.4], [0.22, 1.4, 0, 1.05], [0, 1.05, 0, 0.35], [0, 0.35, 0.22, 0]],
  T: [[0.4, 0, 0.4, 1.4], [0, 1.4, 0.8, 1.4]], C: [[0.78, 1.15, 0.58, 1.4], [0.58, 1.4, 0.22, 1.4], [0.22, 1.4, 0, 1.05], [0, 1.05, 0, 0.35], [0, 0.35, 0.22, 0], [0.22, 0, 0.58, 0], [0.58, 0, 0.78, 0.25]], ' ': [],
};
/** GLSL: distance from p to the text, in letter units, with the first letter's foot at the origin. */
function lettering(name: string, text: string): string {
  const parts = [...text].map((ch) => GLYPHS[ch]), all = parts.flat(), first = parts.reduce((n, l) => [...n, n[n.length - 1] + l.length], [0]);
  return `const vec4 ${name}_S[${all.length}] = vec4[${all.length}](${all.map((q) => `vec4(${q.map((x) => x.toFixed(2)).join(',')})`).join(',')});
const int ${name}_F[${first.length}] = int[${first.length}](${first.join(',')});
float ${name}(vec2 p){ int i = int(floor((p.x + .19)/1.18)); float d = 9.; if(i < 0 || i >= ${parts.length}) return d; p.x -= float(i)*1.18; for(int k=${name}_F[i];k<${name}_F[i+1];k++) d = min(d, seg_(p, ${name}_S[k].xy, ${name}_S[k].zw)); return d; }
`;
}

const PARS = /* glsl */ `
in vec4 vKit; const vec3 uKC_ = vec3(.74, .115, .045); uniform vec3 uK1, uK2; uniform vec4 uKitA, uFx;
float seg_(vec2 p, vec2 a, vec2 b){ vec2 q = p-a, d = b-a; return length(q - d*clamp(dot(q,d)/dot(d,d), 0., 1.)); }
${lettering('fragile', 'FRAGILE')}${lettering('notACat', 'NOT A CAT')}/** Colour of a knitted stitch (columns, rows); pat: 0 plain, 1 broad stripes, 2 ribbing, 3 fair isle. */
vec3 knit(vec2 s, vec3 a, vec3 b, float pat){
  float x = fract(s.x) - .5, y = s.y + abs(x)*.8, row = floor(y), r = fract(y), col = floor(s.x); vec2 fw = fwidth(s); float fade = smoothstep(1.1, .30, max(fw.x, fw.y)); vec3 c = a;
  if(pat > .5 && pat < 1.5) c = mod(row, 11.) < 3. ? b : a;
  else if(pat > 2.5){ float m = mod(row, 16.), k = abs(mod(col, 6.) - 3.); c = m < 1. || (m >= 9. && m < 10.) ? b : m >= 2. && m < 8. && abs(k - abs(m - 4.5) + .5) < .8 ? b : a; }
  float st = smoothstep(.0, .28, r)*smoothstep(1., .72, r)*smoothstep(.5, .36, abs(x)); if(pat > 1.5 && pat < 2.5) st *= .55 + .45*step(.5, fract(s.x*.5));
  return c*mix(.90, .60 + .46*st, fade);
}
`;

const HOOK = /* glsl */ `
{
  int kind = int(vKit.x + .5); vec3 c = vTint, k = vKit.yzw; float br_ = albedo.g/max(vTint.g*uColor.g, .001), dist = distance(vWorld, cameraPosition), brushy = 1.;
  if(kind == 0){ // plain cloth: k.z > 0 = distance to a hem with a trim; k.z < 0 = gathered at a knot (k.x = 0 there .. 1, k.y = across)
    c *= .97 + .05*noise(k.xy*70.); if(k.z > 0.){ float w = fwidth(k.z) + 1e-5; c = mix(c, uK2, smoothstep(.022 + w, .022 - w, k.z)); }
    if(k.z < 0.){ float w = fwidth(k.y) + 1e-4, g = min(abs(k.y - .10 - .22*k.x), abs(k.y + .16 + .30*k.x)) - .055*(1. - k.x*1.5); c *= mix(.72, 1., smoothstep(.0, .30, k.x)); c = mix(c, c*vec3(.45, .30, .42), smoothstep(w, -w, g)*step(k.x, .62)); } }
  else if(kind == 1){ // cotton print: staggered dots, and a pale stitched line k.z away from the hem
    vec2 q = k.xy/.070; q.x += .5*mod(floor(q.y), 2.); float w = fwidth(q.y) + 1e-4; c = mix(c, uK2, smoothstep(.20 + w, .20 - w, length(fract(q) - .5))*min(1., .45/w));
    float hw = fwidth(k.z) + 1e-5; c = mix(c, uK2, smoothstep(.0065 + hw, .0065 - hw, abs(k.z - .026))*min(1., .012/hw)); }
  else if(kind == 2){ c = knit(k.xy, vTint, uK2, k.z); }
  else if(kind == 3){ // polished metal: a painted studio reflection
    vec3 R = reflect(-V, N); float e = R.y + .15*sin(R.x*5. + R.z*3.); vec3 dk = c*vec3(.62, .42, .30); c = mix(dk, c*vec3(.92, .74, .50), smoothstep(-.7, -.4, e)); c = mix(c, vTint, smoothstep(-.2, -.1, e)); c = mix(c, mix(vTint, vec3(1., .98, .84), .75), smoothstep(.38, .46, e)); c = mix(c, vTint*1.05, smoothstep(.66, .74, e)); spec = 1.; ndlBias = .15;
    if(k.z > .5 && k.z < 1.5){ // engraved koban: a rim, hammered bars and the stamp of the mint
      vec2 q = k.xy, t = vec2(abs(q.x), q.y); float w = fwidth(q.x) + 1e-5, ink_ = abs(length(q*vec2(1.22, .86)) - .068) - .0022; ink_ = min(ink_, max(max(abs(q.x) - .026, abs(mod(abs(q.y), .013) - .0065) - .0014), max(.040 - abs(q.y), abs(q.y) - .066)));
      float paw = min(length((q - vec2(0., -.009))*vec2(.85, 1.)) - .0135, min(length(t - vec2(.0085, .021)) - .0060, length(t - vec2(.0225, .009)) - .0055)); c = mix(c, c*vec3(.42, .22, .12), smoothstep(w, -w, min(ink_, paw))); }
    if(k.z > 1.5){ // jingle bell: equator line and the slit
      float w = fwidth(k.y) + 1e-5; float ink_ = min(abs(abs(k.y) - .045) - .012, 9.); ink_ = min(ink_, k.y < -.25 ? min(abs(k.x) - .05, length(vec2(abs(k.x) - .45, (k.y + .30)*1.)) - .12) : 9.); c = mix(c, vec3(.16, .08, .05), smoothstep(w, -w, ink_)); } }
  else if(kind == 4){ spec = 1.; ndlBias = .05; }
  else if(kind == 5){ float f = max(dot(N, V), 0.); c = mix(mix(vec3(.80, .74, .95), vec3(1., .80, .86), smoothstep(-.4, .4, N.x)), vec3(1., .985, .96), smoothstep(.25, .75, f)); vec3 h_ = normalize(uSunDir + V); emissive += vec3(1.)*smoothstep(.955, .975, dot(N, h_))*.6; ndlBias = .16; brushy = .2; }
  else if(kind == 6){ // leather: stitches along both edges; k.z = 1 carries the emblem of the fish that was kept
    c *= .90 + .16*noise(k.xy*vec2(9., 60.)); float e = abs(abs(k.x) - .72), w = fwidth(k.x) + 1e-4, st = smoothstep(.09 + w, .09 - w, e)*step(.35, fract(k.y*26.))*min(1., .16/w); if(k.z < .5) c = mix(c, uK2, st*.85);
    else { vec2 q = k.xy; float w2 = fwidth(q.x) + 1e-4, d = seg_(q, vec2(-.42, 0.), vec2(.34, 0.)) - .035; for(int i=0;i<3;i++){ float x = -.20 + .19*float(i); d = min(d, seg_(q, vec2(x, -.17 + .03*float(i)), vec2(x + .05, .17 - .03*float(i))) - .030); }
      vec2 hq = q - vec2(-.42, 0.); d = min(d, max(max(abs(hq.y) - .19 - hq.x*.2, -hq.x - .22 + abs(hq.y)*.7), hq.x - .05)); d = max(d, .045 - length(hq - vec2(-.06, .05))); d = min(d, max(abs(abs(q.y) - (q.x - .32)*.75) - .035, max(q.x - .56, .32 - q.x))); c = mix(c, vec3(.93, .88, .80), smoothstep(w2, -w2, d));
      float rim_ = length(q*vec2(.92, .92)); c = mix(c, uK2, smoothstep(.03 + w2, .03 - w2, abs(rim_ - .86))*step(.4, fract(atan(q.y, q.x)*4.2))*.9); } }
  else if(kind == 7){ // toast: k.x = 0 at the hole .. 1 at the crust
    vec2 q = vObj.xy/uKitA.x; float t = k.x + (noise(q*16.) - .5)*.18, w = fwidth(k.x) + 1e-4; vec3 crumb = mix(vTint, vec3(1., .94, .78), .35); c = mix(crumb, vTint*vec3(1., .86, .66), smoothstep(.35, .80, t)*.8);
    float hole = noise(q*42.)*.7 + noise(q*88.)*.3; c = mix(c, c*vec3(.80, .66, .48), smoothstep(.70, .76, hole)); c = mix(c, uK2, smoothstep(.86, .90, k.x + (noise(q*22.) - .5)*.05)); c = mix(c, uK2*.72, k.z*smoothstep(.3, .7, noise(vObj.xy*9.))); }
  else if(kind == 8){ float d = k.x*.7 + k.y; c = mix(vTint*vec3(.55, .30, .25), vTint*1.15, smoothstep(-.8, .8, k.y + .3*k.x)); float w = fwidth(d) + 1e-4; c = mix(c, vec3(1., .98, .90), (smoothstep(.10 + w, .10 - w, abs(d - .22)) + smoothstep(.035 + w, .035 - w, abs(d - .44)))*.85); emissive += c*.25; brushy = 0.; }
  else if(kind == 9){ // packing tape, FRAGILE FRAGILE FRAGILE; k.z = half the width of the strip
    vec2 q = vec2(k.y, k.x*k.z)/.0400; float w = fwidth(q.y) + 1e-4, d = fragile(vec2(mod(q.x, 9.4) - .19, q.y + .70)) - .125;
    d = min(d, abs(abs(q.y) - k.z/.0400 + .20) - .05); c *= .95 + .08*noise(k.yx*vec2(60., 3.)); c = mix(c, uK2, smoothstep(w, -w, d)*min(1., .5/w)*.92); spec = .9; }
  else if(kind == 10){ emissive += c*(.75 + .25*sin(uTime*2.5 + k.x*3.)); c *= .8; brushy = 0.; }
  else if(kind == 11){ // jumper: stitches follow the body, k.x = distance from the nearest hem
    if(k.x < 0.) discard; vec3 p = vObj/uKitA.x; bool sleeve = k.y > .5; vec2 s; if(sleeve) s = vec2(atan(p.x*sign(p.x) - uKitA.z, p.z - uKitA.w)*2.6, p.y/.030); else s = vec2(atan(p.x, p.y - uKitA.y)*8.6, p.z/.030);
    float rib = 1. - smoothstep(.046, .050, k.x); c = knit(s, vTint, uK2, sleeve ? 0. : 3.); if(rib > .5) c = knit(sleeve ? s*vec2(1.6, 1.) : s*vec2(1.3, 1.), uK2, uK2, 2.); id += k.y > .5 ? .02 : 0.; id += rib > .5 ? .035 : 0.; }
  else if(kind == 12){ float g = fract(k.x*4.), w = fwidth(k.x*4.) + 1e-4; w = min(w, .2); c = mix(uK1, uK2, smoothstep(-w, w, abs(g - .5) - .25)); float seam = abs(fract(k.x*8.) - .5); c *= 1. - .25*smoothstep(.46, .49, seam); }
  else if(kind == 13){ // shipping label: barcode, address, a red stripe
    vec2 q = k.xy; float w = fwidth(q.x) + 1e-4; c = vec3(.97, .95, .90); float bars = step(.45, hash11(floor(q.x*22.) + 3.)); if(abs(q.x) < .74 && q.y > -.70 && q.y < -.12) c = mix(c, vec3(.10, .09, .11), bars*min(1., .06/w)); if(q.y > .46) c = uK2; float ln = step(abs(fract(q.y*7.) - .5), .2)*step(0., q.y)*step(q.y, .42)*step(-.74, q.x)*step(q.x, .2 + .5*hash11(floor(q.y*7.))); c = mix(c, vec3(.35, .33, .38), ln*.8); }
  else if(kind == 14){ // corrugated card: k.xy = position on the panel, k.z = 1 cut edge, 2 inside, 3 plain, 4 back, 5 side, 6 lid
    float w = length(fwidth(k.xy)) + 1e-5, rib = sin(k.x*190.), t = k.z, px = w*.7; c *= 1. + .04*rib*smoothstep(.016, .005, w) + (noise(k.xy*vec2(50., 4.)) - .5)*.09; c = mix(c, c*vec3(.80, .72, .64), .5*smoothstep(.62, .78, noise(k.xy*vec2(7., 5.) + t*3.)));
    if(t > .5 && t < 1.5) c = mix(c*.62, c*1.18, .5 + .5*sin(k.x*150.)); if(t > 1.5 && t < 2.5) c *= vec3(.62, .52, .50);
    float pr = 9., pen = 9.; vec2 q = k.xy;
    if(t > 3.5 && t < 4.5) pen = (notACat((q - vec2(-.385, uKitA.z))/.0740 + (noise(q*30.) - .5)*.10) - .15)*.0740; // a disguise
    if(t > 4.5 && t < 5.5){ // printed: this side up, and the maker's mark
      vec2 s = vec2(abs(q.x + .30) - .062, q.y + .02); pr = min(max(abs(s.x) - .017, abs(s.y + .045) - .055), max(abs(s.x)*1.15 + s.y - .072, .006 - s.y)); pr = min(pr, max(abs(q.x + .30) - .115, abs(q.y + .145) - .009));
      vec2 v = q - vec2(.26, -.03), a = vec2(abs(v.x), v.y); pr = min(pr, min(length(v*vec2(.80, 1.) - vec2(0., -.035)) - .062, min(length((a - vec2(.034, .078))*vec2(1.15, .85)) - .026, length((a - vec2(.092, .032))*vec2(1.1, .9)) - .024))); }
    if(t > 5.5){ // lid: the two flaps meet under a strip of tape; dark round the ears
      float tp = abs(q.x) - .075; c = mix(c, c*.45, smoothstep(px, -px, abs(q.x) - .004)); c = mix(c, vec3(.86, .66, .36), smoothstep(px, -px, tp)*.75); c = mix(c, c*.7, smoothstep(px, -px, abs(tp + .004) - .0022)); }
    c = mix(c, vec3(.62, .13, .10), smoothstep(px, -px, pr)*.80); c = mix(c, vec3(.12, .09, .14), smoothstep(px, -px, pen)*.92); }
  else if(kind == 15){ if(k.z > uKitA.y) discard; float a = k.y*26. + k.x*6.2831853; float w = fwidth(a); c *= mix(.92, .70 + .40*smoothstep(-.6, .5, sin(a)), smoothstep(3., 1., w)); }
  else if(kind == 16){ // a planet's ring: bands of ice and light going round
    float r = k.x, a = k.y + uTime*.35, w = fwidth(r) + 1e-4, gap = min(abs(r - .30) - .035, abs(r - .74) - .022); if(gap < 0.) discard;
    c = mix(uK1, uK2, smoothstep(.15, .85, r)); float gr = noise(vec2(r*46., 3.))*.6 + noise(vec2(r*19., 8.))*.4; c = mix(c, vec3(1., .98, .90), smoothstep(.52, .70, gr)*.7); c *= mix(1., .62, smoothstep(.42, .28, gr));
    vec2 q = vec2(a*18., r*9.), i = floor(q), o = fract(q) - .5; float st = step(.72, hash21(i)); c = mix(c, vec3(1.), st*smoothstep(.30, .12, length(o*vec2(1., 1.3)))); emissive += c*.55; c *= .75; brushy = 0.; }
  else if(kind == 17){ // a feather: k.x = along it, k.y = across, k.z = 0 long, 1 middling, 2 short. The long ones are dipped in the second colour
    float w = fwidth(k.y) + 1e-4, near_ = smoothstep(.55, .12, w), dip = k.z < .5 ? .76 : k.z < 1.5 ? .84 : 9., e = k.x + .05*k.y*k.y + (noise(vec2(k.y*6. + k.z*9., k.x*30.)) - .5)*.08*near_, ew = fwidth(k.x) + .012;
    c = mix(c, uK2, smoothstep(dip - ew, dip + ew, e)); c *= 1. - .16*smoothstep(.085 + w, .085 - w, abs(k.y))*step(k.x, .90)*near_; c *= 1. - .13*smoothstep(.12, .0, abs(fract((k.x - .10*abs(k.y))*11.) - .5))*smoothstep(.15, .5, abs(k.y))*near_; ndlBias = .10; }
  else if(kind == 18){ float a = k.x*6.2831853; emissive += c*(.62 + .10*sin(uTime*1.9)) + vec3(1., .93, .70)*.55*pow(.5 + .5*cos(a - uTime*.9), 18.); c *= .9; brushy = 0.; ndlBias = .3; }
  else if(kind == 19){ // hair: k.x = along the strands, k.y = across them, one unit each, k.z = how much light lies across it
    float i = floor(k.y), fr = fract(k.y) - .5, w = min(fwidth(k.y), .5) + 1e-4, g = hash11(i*7.31 + 2.), near_ = smoothstep(.45, .12, w), fine = noise(vec2(k.y*7., k.x*4.5 + i*3.)); c *= .90 + .18*g;
    c = mix(c, uK2, .55*smoothstep(.60, .80, fine)*near_); c = mix(c, c*vec3(.50, .58, .74), .75*smoothstep(.62, .84, noise(vec2(k.y*5. + 31., k.x*3.)))*near_);
    c = mix(c, vTint*vec3(.36, .44, .62), smoothstep(.5 - .075 - w, .5, abs(fr))*near_*(.45 + .45*smoothstep(.0, .25, k.x)));
    float b = abs(k.x - .34 - .07*(g - .5) - .16*fr*fr); c = mix(c, mix(uK2, vec3(1.), .18), k.z*smoothstep(.070, .040, b + .03*(noise(vec2(k.y*11., 4.)) - .5))*.66); ndlBias = .06; }
  else if(kind == 20){ // a rubber sole: k.x = across, k.y = from heel to toe, k.z < 0 underneath. What it prints on the ground is the paw of a cat
    float w = fwidth(k.x) + 1e-4; if(k.z < -.35){ vec2 q = vec2(k.x, (k.y - .60)*4.6), t = vec2(abs(q.x), q.y);
      float pad = length((q - vec2(0., -.20))/vec2(.50, .40)) - 1.; pad = min(pad, length((t - vec2(.30, -.42))/vec2(.27, .24)) - 1.); float toe = min(length((t - vec2(.20, .52))/vec2(.165, .245)) - 1., length((t - vec2(.58, .24))/vec2(.155, .230)) - 1.);
      c = mix(c, uKC_, smoothstep(w*2.4, -w*2.4, min(pad, toe))); c = mix(c, c*.80, smoothstep(w, -w, abs(abs(k.x) - .90) - .025)); float hl_ = abs(fract(k.y*34.) - .5); c = mix(c, c*.84, step(k.y, .24)*smoothstep(.12 + w*3., .12 - w*3., hl_)); }
    else c = mix(c, uKC_, smoothstep(w, -w, abs(k.z - .05) - .10)*.9); }
  else if(kind == 21){ // hand wash only; and in the corner the five squares of the painter who invented her. k.x = 0..5 across, k.y = 0 at the seam .. 1
    float w = fwidth(k.x) + 1e-4, h_ = fwidth(k.y) + 1e-4; c = vec3(.99, .98, .95); float i = floor(k.x); vec3 sq = i < .5 ? vec3(1., 1., .13) : i < 1.5 ? vec3(.055, 1., 1.) : i < 2.5 ? vec3(.083, .70, .073) : i < 3.5 ? vec3(1., .155, .045) : vec3(.045, .060, 1.);
    if(k.z > -.5){ c = mix(c, sq, smoothstep(-h_, h_, k.y - .46)); float tx = step(abs(fract(k.y*8.) - .5), .20)*step(.08, k.y)*step(k.y, .38)*step(.4, k.x)*step(k.x, 2.2 + 2.2*hash11(floor(k.y*8.))); c = mix(c, vec3(.45, .47, .55), tx*.8*smoothstep(.5, .1, h_*8.)); } brushy = 0.; }
  else if(kind == 22){ c *= mix(.86, 1.04, smoothstep(-.6, .7, N.y)); brushy = .3; if(k.z > .5) spec = .8; }
  if(uFx.y > .001){ vec3 R = reflect(-V, N); float e = R.y + .2*sin(R.x*4. + uTime*4.); c = mix(c, mix(vec3(.98, .50, .03), vec3(1., .84, .34), smoothstep(.2, .4, e)), uFx.y*.55); emissive += vec3(1., .6, .15)*.06*uFx.y; }
  c *= 1. - .25*uFx.x; albedo = c*mix(1., br_, brushy*.7);
${GHOST}${SHADE}}`;

/** To paint with: "the first / second colour of whoever wears this". The material puts in the real ones, so that changing them takes no new clothes. */
export const OWN = [new THREE.Color(-1, 0, 0), new THREE.Color(-2, 0, 0)] as const;

/** The material of everything made here. `fx` is shared with the coat, so wet and golden cats wear wet and golden clothes. */
export function createKitMaterial(c1: string, c2: string, kitA: THREE.Vector4, fx: { value: THREE.Vector4 }): THREE.ShaderMaterial {
  return createToonMaterial({
    name: 'cat-kit', cel: 'cloth', color: '#ffffff', tint: true, ids: true, side: THREE.DoubleSide, rim: 0.6, uniforms: { uK1: { value: new THREE.Color(c1) }, uK2: { value: new THREE.Color(c2) }, uKitA: { value: kitA }, uFx: fx },
    vertexPars: 'in vec4 aPart; out vec4 vKit; uniform vec3 uK1, uK2;', vertexHook: 'vKit = aPart; if(vTint.r < 0.) vTint = vTint.r < -1.5 ? uK2 : uK1;', fragmentPars: PARS, surfaceHook: HOOK,
  });
}
