// A tiny signed-distance-field modeller. Shapes are smooth unions of ellipsoids and rounded cones; every shape also
// knows which bones move it, so skin weights fall out of the same field that makes the surface.
// The field is polygonised once with surface nets on a rectilinear (non-uniform) grid, then the vertices are relaxed and
// projected back onto the exact surface: few vertices, smooth silhouettes, normals straight from the field.
import type { V3 } from '../core/types.ts';

/** Adds this shape's bone influences for the bind-pose point (x, y, z), scaled by `w`, to `acc` (one slot per bone). */
export type SkinFn = (x: number, y: number, z: number, w: number, acc: Float64Array) => void;

export interface ShapeOpts {
  k?: number; // blend radius with everything added before it
  rot?: V3; // euler XYZ, radians (ellipsoids)
  sub?: boolean; // carve instead of add
  skin?: SkinFn;
  gain?: number; // how strongly it claims the skin around it
}

/** Which region a shape belongs to, so that hats can be fitted to the head and wool to the trunk alone. */
export const REGION = { trunk: 0, leg: 1, tail: 2, head: 3 } as const;

const S = 24; // numbers per shape
const MAX = 160;

/** Smooth minimum with a cubic kernel: C2, so cel-shaded terminators stay free of kinks. */
const smin = (a: number, b: number, k: number): number => {
  const h = k - Math.abs(a - b);
  if (h <= 0) return a < b ? a : b;
  const t = h / k;
  return (a < b ? a : b) - t * t * t * k * (1 / 6);
};

export class Field {
  n = 0;
  /** Region given to the shapes added next. */
  region: number = REGION.trunk;
  readonly kind = new Uint8Array(MAX);
  readonly k = new Float64Array(MAX);
  readonly sub = new Uint8Array(MAX);
  readonly gain = new Float64Array(MAX);
  readonly regions = new Uint8Array(MAX);
  readonly d = new Float64Array(MAX * S);
  readonly skin: (SkinFn | null)[] = [];
  private kMax = 0;
  private tmp = new Float64Array(MAX);
  private one = new Float64Array(1);
  private all = Uint8Array.from({ length: MAX }, (_, i) => i);

  private add(kind: number, o: ShapeOpts): number {
    const i = this.n++;
    if (i >= MAX) throw new Error('cat field: too many shapes');
    this.kind[i] = kind; this.k[i] = o.k ?? 0.06; this.sub[i] = o.sub ? 1 : 0; this.gain[i] = o.gain ?? 1; this.skin[i] = o.skin ?? null; this.regions[i] = this.region;
    this.kMax = Math.max(this.kMax, this.k[i]);
    return i * S;
  }

  ellipsoid(c: V3, r: V3, o: ShapeOpts = {}): this {
    const d = this.d, i = this.add(o.rot ? 1 : 0, o);
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
    d[i + 3] = 1 / r[0]; d[i + 4] = 1 / r[1]; d[i + 5] = 1 / r[2];
    d[i + 6] = Math.min(r[0], r[1], r[2]);
    if (o.rot) { // rows of the inverse rotation (Rz * Ry * Rx applied to the shape)
      const [cx, cy, cz] = o.rot.map(Math.cos), [sx, sy, sz] = o.rot.map(Math.sin);
      d[i + 7] = cy * cz; d[i + 8] = cy * sz; d[i + 9] = -sy;
      d[i + 10] = sx * sy * cz - cx * sz; d[i + 11] = sx * sy * sz + cx * cz; d[i + 12] = sx * cy;
      d[i + 13] = cx * sy * cz + sx * sz; d[i + 14] = cx * sy * sz - sx * cz; d[i + 15] = cx * cy;
    }
    return this;
  }

  /** A box with half extents `r`, its edges rounded off by `round`. */
  box(c: V3, r: V3, round: number, o: ShapeOpts = {}): this {
    const d = this.d, i = this.add(3, o); for (let k = 0; k < 3; k++) { d[i + k] = c[k]; d[i + 3 + k] = r[k] - round; } d[i + 6] = round; return this;
  }

  /** A cone with rounded ends from a (radius ra) to b (radius rb). `flat` squeezes it along x (1 = round). */
  cone(a: V3, b: V3, ra: number, rb: number, o: ShapeOpts & { flat?: number } = {}): this {
    const d = this.d, i = this.add(2, o), f = 1 / (o.flat ?? 1);
    d[i] = a[0] * f; d[i + 1] = a[1]; d[i + 2] = a[2];
    const bx = (b[0] - a[0]) * f, by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz, rr = ra - rb;
    d[i + 3] = bx; d[i + 4] = by; d[i + 5] = bz; d[i + 6] = l2; d[i + 7] = 1 / l2; d[i + 8] = l2 - rr * rr; d[i + 9] = rr; d[i + 10] = ra; d[i + 11] = rb;
    d[i + 12] = f; d[i + 13] = Math.min(1, 1 / f);
    return this;
  }

  /** Indices of the shapes in a region. */
  inRegion(r: number): number[] { return Array.from({ length: this.n }, (_, i) => i).filter((i) => this.regions[i] === r); }

  /** Signed distance (approximate but smooth) to shape `i`. */
  shape(i: number, x: number, y: number, z: number): number {
    const d = this.d, o = i * S, kind = this.kind[i];
    if (kind === 2) {
      const pax = x * d[o + 12] - d[o], pay = y - d[o + 1], paz = z - d[o + 2];
      const bx = d[o + 3], by = d[o + 4], bz = d[o + 5], l2 = d[o + 6], il2 = d[o + 7], a2 = d[o + 8], rr = d[o + 9];
      const yy = pax * bx + pay * by + paz * bz, zz = yy - l2;
      const ex = pax * l2 - bx * yy, ey = pay * l2 - by * yy, ez = paz * l2 - bz * yy;
      const x2 = ex * ex + ey * ey + ez * ez, y2 = yy * yy * l2, z2 = zz * zz * l2;
      const k = Math.sign(rr) * rr * rr * x2;
      let r: number;
      if (Math.sign(zz) * a2 * z2 > k) r = Math.sqrt(x2 + z2) * il2 - d[o + 11];
      else if (Math.sign(yy) * a2 * y2 < k) r = Math.sqrt(x2 + y2) * il2 - d[o + 10];
      else r = (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - d[o + 10];
      return r * d[o + 13];
    }
    let px = x - d[o], py = y - d[o + 1], pz = z - d[o + 2];
    if (kind === 3) {
      const qx = Math.abs(px) - d[o + 3], qy = Math.abs(py) - d[o + 4], qz = Math.abs(pz) - d[o + 5], ux = Math.max(qx, 0), uy = Math.max(qy, 0), uz = Math.max(qz, 0);
      return Math.sqrt(ux * ux + uy * uy + uz * uz) + Math.min(Math.max(qx, qy, qz), 0) - d[o + 6];
    }
    if (kind === 1) {
      const a = d[o + 7] * px + d[o + 8] * py + d[o + 9] * pz, b = d[o + 10] * px + d[o + 11] * py + d[o + 12] * pz;
      pz = d[o + 13] * px + d[o + 14] * py + d[o + 15] * pz; px = a; py = b;
    }
    const ix = d[o + 3], iy = d[o + 4], iz = d[o + 5];
    const ax = px * ix, ay = py * iy, az = pz * iz, bx = ax * ix, by = ay * iy, bz = az * iz;
    const k0 = Math.sqrt(ax * ax + ay * ay + az * az), k1 = Math.sqrt(bx * bx + by * by + bz * bz);
    return k1 < 1e-6 ? -d[o + 6] : (k0 * (k0 - 1)) / k1;
  }

  /** The whole field, or only the shapes in `list`. */
  eval(x: number, y: number, z: number, list: ArrayLike<number> = this.all, n = this.n): number {
    let r = 1e3;
    for (let j = 0; j < n; j++) {
      const i = list[j], s = this.shape(i, x, y, z);
      r = this.sub[i] ? -smin(-r, s, this.k[i]) : smin(r, s, this.k[i]);
    }
    return r;
  }

  /** Shapes that can influence the field within `rad` of a point. Returns how many were written to `out`; `outD[0]` = field there. */
  cull(x: number, y: number, z: number, rad: number, out: Uint8Array, outD: Float64Array): number {
    const t = this.tmp; let r = 1e3;
    for (let i = 0; i < this.n; i++) { t[i] = this.shape(i, x, y, z); if (!this.sub[i]) r = Math.min(r, t[i]); }
    outD[0] = r;
    let m = 0;
    const lim = Math.max(r, 0) + rad * 2.4;
    for (let i = 0; i < this.n; i++) if (t[i] < lim + this.k[i]) out[m++] = i;
    return m;
  }

  /** Unit gradient by central differences over `e`; a larger `e` gives a softer normal. Returns the field at the point. */
  normal(x: number, y: number, z: number, e: number, out: V3, list?: ArrayLike<number>, n?: number): void {
    const gx = this.eval(x + e, y, z, list, n) - this.eval(x - e, y, z, list, n);
    const gy = this.eval(x, y + e, z, list, n) - this.eval(x, y - e, z, list, n);
    const gz = this.eval(x, y, z + e, list, n) - this.eval(x, y, z - e, list, n);
    const l = 1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1);
    out[0] = gx * l; out[1] = gy * l; out[2] = gz * l;
  }

  /** The same from four taps instead of six: cheaper, not quite mirror-symmetric, good enough to walk along. */
  slope(x: number, y: number, z: number, e: number, out: V3, list?: ArrayLike<number>, n?: number): void {
    const a = this.eval(x + e, y - e, z - e, list, n), b = this.eval(x - e, y - e, z + e, list, n), c = this.eval(x - e, y + e, z - e, list, n), d = this.eval(x + e, y + e, z + e, list, n);
    const gx = a - b - c + d, gy = c + d - a - b, gz = b + d - a - c, l = 1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1);
    out[0] = gx * l; out[1] = gy * l; out[2] = gz * l;
  }

  /** Moves a point onto the surface along the gradient. */
  project(p: V3, steps = 3, list?: ArrayLike<number>): V3 {
    const g: V3 = [0, 0, 0], n = list?.length;
    for (let i = 0; i < steps; i++) {
      const d = this.eval(p[0], p[1], p[2], list, n);
      this.slope(p[0], p[1], p[2], 0.004, g, list, n);
      p[0] -= g[0] * d; p[1] -= g[1] * d; p[2] -= g[2] * d;
    }
    return p;
  }

  /** The shapes that matter within `rad` of a point: most work near one spot only needs a handful. */
  near(p: V3, rad: number): Uint8Array {
    const out = new Uint8Array(this.n); return out.slice(0, this.cull(p[0], p[1], p[2], rad, out, this.one));
  }

  /** First hit of a ray with the surface pushed outward by `offset` (sphere tracing), or null. */
  raycast(o: V3, dir: V3, offset = 0, maxT = 4, list?: ArrayLike<number>): V3 | null {
    const l = 1 / Math.hypot(...dir), n = list?.length; let t = 0;
    for (let i = 0; i < 96 && t < maxT; i++) {
      const x = o[0] + dir[0] * l * t, y = o[1] + dir[1] * l * t, z = o[2] + dir[2] * l * t, d = this.eval(x, y, z, list, n) - offset;
      if (d < 0.0006) return [x, y, z];
      t += d * 0.8;
    }
    return null;
  }

  /** Accumulates bone weights at a point: a soft-min over the shapes' distances, `sigma` = width of the hand-over. */
  weights(x: number, y: number, z: number, sigma: number, acc: Float64Array, list: ArrayLike<number> = this.all, n = this.n): void {
    const t = this.tmp; acc.fill(0); let m = 1e9;
    for (let j = 0; j < n; j++) { const i = list[j]; if (!this.skin[i]) continue; t[i] = this.shape(i, x, y, z); if (t[i] < m) m = t[i]; }
    for (let j = 0; j < n; j++) { const i = list[j], f = this.skin[i]; if (!f) continue; const e = (t[i] - m) / sigma; if (e < 7) f(x, y, z, Math.exp(-e) * this.gain[i], acc); }
  }
}

export interface NetMesh {
  pos: Float32Array; nrm: Float32Array; index: Uint32Array; count: number;
  /** The vertex on the other side of the mirror plane (itself in the middle). */
  mirror: Int32Array;
  /** Shapes that matter around each vertex with x >= 0. */
  near: Uint8Array[];
}

/** Work that comes in small steps, so that the game can go on in between. */
export type Steps<T> = Generator<void, T>;
/** All of it at once. */
export function rush<T>(work: Steps<T>): T { for (;;) { const r = work.next(); if (r.done) return r.value; } }

/**
 * Polygonises `f` on the grid lines xs, ys, zs. The shape must be mirror-symmetric in x and `xs` symmetric around 0:
 * only the +x half is evaluated.
 */
export const surfaceNets = (...o: Parameters<typeof netSteps>): NetMesh => rush(netSteps(...o));
export function* netSteps(f: Field, xs: Float64Array, ys: Float64Array, zs: Float64Array, relax = 2, normalEps = 0.02): Steps<NetMesh> {
  const nx = xs.length, ny = ys.length, nz = zs.length, B = 5;
  const F = new Float32Array(nx * ny * nz).fill(1);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const half = nx >> 1; // first index with x > 0 (nx is even, so no grid line sits on the plane)
  const lists: Uint8Array[] = [], bx = Math.ceil(nx / B), by = Math.ceil(ny / B), bz = Math.ceil(nz / B);
  const list = new Uint8Array(MAX), dOut = new Float64Array(1), empty = new Uint8Array(0);
  for (let c = 0; c < bz; c++, yield) for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) {
    const i1 = Math.min(nx, (a + 1) * B) - 1; lists.push(empty);
    if (i1 < half) continue;
    const i0 = Math.max(half, a * B), j0 = b * B, k0 = c * B, j1 = Math.min(ny, j0 + B) - 1, k1 = Math.min(nz, k0 + B) - 1;
    const cx = (xs[i0] + xs[i1]) / 2, cy = (ys[j0] + ys[j1]) / 2, cz = (zs[k0] + zs[k1]) / 2;
    const rad = Math.hypot(xs[i1] - cx, ys[j1] - cy, zs[k1] - cz) + 0.02;
    const n = f.cull(cx, cy, cz, rad, list, dOut);
    const far = Math.abs(dOut[0]) > rad * 1.5 + 0.05;
    const own = far && dOut[0] > 0 ? empty : list.slice(0, n);
    lists[lists.length - 1] = own;
    if (far && dOut[0] > 0) continue;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = far ? -1 : f.eval(xs[i], ys[j], zs[k], own, n);
      F[at(i, j, k)] = v; F[at(nx - 1 - i, j, k)] = v;
    }
  }
  // one vertex per cell the surface passes through, at the mean of its edge crossings
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const P: number[] = []; let count = 0;
  const cv = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k); let mask = 0;
    for (let c = 0; c < 8; c++) { const v = F[o + (c & 1) + (c & 2 ? nx : 0) + (c & 4 ? nx * ny : 0)]; cv[c] = v; if (v < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (let c = 0; c < 8; c++) for (let ax = 1; ax < 8; ax <<= 1) {
      if (c & ax) continue; const e = c | ax;
      if (cv[c] < 0 === cv[e] < 0) continue;
      const t = cv[c] / (cv[c] - cv[e]);
      sx += (c & 1) + (ax === 1 ? t : 0); sy += ((c >> 1) & 1) + (ax === 2 ? t : 0); sz += ((c >> 2) & 1) + (ax === 4 ? t : 0); m++;
    }
    vid[o] = count++;
    P.push(xs[i] + (xs[i + 1] - xs[i]) * (sx / m), ys[j] + (ys[j + 1] - ys[j]) * (sy / m), zs[k] + (zs[k + 1] - zs[k]) * (sz / m));
  }
  yield;
  // one quad per grid edge the surface crosses
  const Q: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) Q.push(a, d, c, b); else Q.push(a, b, c, d); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { // an edge that starts on the border still has four cells around it
    const o = at(i, j, k), s = F[o] < 0;
    if (j && k && s !== F[o + 1] < 0) quad(vid[o - nx - nx * ny], vid[o - nx * ny], vid[o], vid[o - nx], !s);
    if (i && k && s !== F[o + nx] < 0) quad(vid[o - 1 - nx * ny], vid[o - 1], vid[o], vid[o - nx * ny], !s);
    if (i && j && s !== F[o + nx * ny] < 0) quad(vid[o - 1 - nx], vid[o - nx], vid[o], vid[o - 1], !s);
  }
  const pos = new Float32Array(P), nrm = new Float32Array(count * 3);
  // everything below is worked out for x >= 0 only and copied to the other side
  const mirror = new Int32Array(count), own: number[] = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = half - 1; i < nx - 1; i++) { const v = vid[at(i, j, k)]; if (v < 0) continue; const m = vid[at(nx - 2 - i, j, k)]; own.push(v); mirror[v] = m; mirror[m] = v; }
  yield;
  // relax tangentially (even triangles) and snap back to the exact surface
  const acc = new Float32Array(count * 3), num = new Uint8Array(count), g: V3 = [0, 0, 0];
  const minStep = Math.min(xs[half + 1] - xs[half], 0.05);
  const vlist = vertexLists(pos, count, xs, ys, zs, lists, B, bx, by, half, nx, f.n);
  for (let it = 0; it <= relax; it++) {
    if (it > 0) {
      acc.fill(0); num.fill(0);
      for (let q = 0; q < Q.length; q += 4) for (let e = 0; e < 4; e++) {
        const a = Q[q + e], b = Q[q + ((e + 1) & 3)];
        acc[a * 3] += pos[b * 3]; acc[a * 3 + 1] += pos[b * 3 + 1]; acc[a * 3 + 2] += pos[b * 3 + 2]; num[a]++;
        acc[b * 3] += pos[a * 3]; acc[b * 3 + 1] += pos[a * 3 + 1]; acc[b * 3 + 2] += pos[a * 3 + 2]; num[b]++;
      }
    }
    let done = 0;
    for (const v of own) {
      if ((++done & 511) === 0) yield;
      const l = vlist[v], n = l.length, o = v * 3, m = mirror[v] * 3; let x = pos[o], y = pos[o + 1], z = pos[o + 2];
      if (it > 0 && num[v] > 0) { x += (acc[o] / num[v] - x) * 0.55; y += (acc[o + 1] / num[v] - y) * 0.55; z += (acc[o + 2] / num[v] - z) * 0.55; }
      if (m === o) x = 0;
      f.slope(x, y, z, 0.004, g, l, n); // one gradient serves both steps: the second is a tiny correction
      for (let r = it === relax ? 2 : 1; r > 0; r--) { const d = Math.max(-minStep, Math.min(minStep, f.eval(x, y, z, l, n))); if (m !== o) x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; }
      pos[o] = x; pos[m] = -x; pos[o + 1] = pos[m + 1] = y; pos[o + 2] = pos[m + 2] = z;
      if (it === relax) { f.normal(x, y, z, normalEps, g, l, n); nrm[o] = g[0]; nrm[m] = -g[0]; nrm[o + 1] = nrm[m + 1] = g[1]; nrm[o + 2] = nrm[m + 2] = g[2]; if (m === o) nrm[o] = 0; }
    }
  }
  // split quads along the shorter diagonal
  const index = new Uint32Array((Q.length / 4) * 6);
  const d2 = (a: number, b: number) => (pos[a * 3] - pos[b * 3]) ** 2 + (pos[a * 3 + 1] - pos[b * 3 + 1]) ** 2 + (pos[a * 3 + 2] - pos[b * 3 + 2]) ** 2;
  for (let q = 0, w = 0; q < Q.length; q += 4, w += 6) {
    const a = Q[q], b = Q[q + 1], c = Q[q + 2], d = Q[q + 3];
    if (d2(a, c) <= d2(b, d)) { index[w] = a; index[w + 1] = b; index[w + 2] = c; index[w + 3] = a; index[w + 4] = c; index[w + 5] = d; }
    else { index[w] = b; index[w + 1] = c; index[w + 2] = d; index[w + 3] = b; index[w + 4] = d; index[w + 5] = a; }
  }
  return { pos, nrm, index, count, mirror, near: vlist };
}

/** The culled shape list of the grid block each vertex lives in (looked up on the +x side). */
function vertexLists(pos: Float32Array, count: number, xs: Float64Array, ys: Float64Array, zs: Float64Array, lists: Uint8Array[], B: number, bx: number, by: number, half: number, nx: number, nShapes: number): Uint8Array[] {
  const find = (a: Float64Array, v: number) => { let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= v) lo = m; else hi = m; } return lo; };
  const out: Uint8Array[] = new Array(count), whole = Uint8Array.from({ length: nShapes }, (_, i) => i);
  for (let v = 0; v < count; v++) {
    const i = Math.min(nx - 1, Math.max(half, find(xs, Math.abs(pos[v * 3])))), j = find(ys, pos[v * 3 + 1]), k = find(zs, pos[v * 3 + 2]);
    const l = lists[Math.floor(i / B) + bx * (Math.floor(j / B) + by * Math.floor(k / B))];
    out[v] = l.length ? l : whole;
  }
  return out;
}

/** Grid lines from a to b whose spacing follows `step(position)`. */
export function gridLines(a: number, b: number, step: (v: number) => number): Float64Array {
  const out = [a]; let v = a;
  while (v < b) { v += step(v); out.push(v); }
  return Float64Array.from(out);
}

/** Symmetric grid lines around 0 with no line on 0 itself. */
export function mirrorLines(half: number, step: (v: number) => number): Float64Array {
  const pos: number[] = []; let v = step(0) / 2;
  while (v < half) { pos.push(v); v += step(v); }
  pos.push(v);
  return Float64Array.from([...pos.map((x) => -x).reverse(), ...pos]);
}
