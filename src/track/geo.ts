// Shapes as plain arrays, in local space. UVs are in world units: u runs across, v runs up walls / along +z on floors.
import { ShapeUtils, Vector2, Vector3 } from 'three';
import type { V3 } from '../core/types.ts';

export interface Shape {
  p: number[]; n: number[]; uv: number[]; i: number[];
  /** Simpler triangles for collision (positions, 9 per triangle). Default: the visible ones. */
  col?: number[];
  /** Triangle ranges that use the `top` / `bottom` material instead (index offsets into `i`). */
  top?: [number, number]; bottom?: [number, number];
}

export const shape = (): Shape => ({ p: [], n: [], uv: [], i: [] });

const A = new Vector3(), B = new Vector3(), C = new Vector3();

export function vert(s: Shape, x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number): number {
  s.p.push(x, y, z); s.n.push(nx, ny, nz); s.uv.push(u, v); return s.p.length / 3 - 1;
}

/** Flat quad, counter-clockwise seen from its front: a (bottom left), b (bottom right), c (top right), d (top left). */
export function quad(s: Shape, a: V3, b: V3, c: V3, d: V3, uv?: [number, number, number, number]): void {
  A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]); C.crossVectors(A, B); if (C.lengthSq() < 1e-12) C.set(c[0] - b[0], c[1] - b[1], c[2] - b[2]).cross(B).negate(); C.normalize();
  const w = A.length(), h = B.length(), [u0, v0, u1, v1] = uv ?? [0, 0, w, h];
  const i = vert(s, a[0], a[1], a[2], C.x, C.y, C.z, u0, v0); vert(s, b[0], b[1], b[2], C.x, C.y, C.z, u1, v0); vert(s, c[0], c[1], c[2], C.x, C.y, C.z, u1, v1); vert(s, d[0], d[1], d[2], C.x, C.y, C.z, u0, v1);
  s.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
}

/** Box standing on y = 0. */
export function box(w: number, h: number, d: number): Shape {
  const s = shape(), x = w / 2, z = d / 2;
  quad(s, [-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [-x, 0, x, h]);
  quad(s, [x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z], [-x, 0, x, h]);
  quad(s, [x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z], [-z, 0, z, h]);
  quad(s, [-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z], [-z, 0, z, h]);
  s.top = [s.i.length, s.i.length + 6]; quad(s, [-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z], [-x, -z, x, z]);
  s.bottom = [s.i.length, s.i.length + 6]; quad(s, [-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, -z, x, z]);
  return s;
}

/** Box with rounded edges and smooth normals; collides as a plain box. */
export function roundBox(w: number, h: number, d: number, r: number, seg = 2): Shape {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3); if (r <= 0.002) return box(w, h, d);
  const s = shape(), hx = w / 2, hy = h / 2, hz = d / 2;
  const line = (half: number): number[] => { const o: number[] = []; for (let i = 0; i <= seg; i++) o.push(-(half - r) - r * Math.tan((Math.PI / 4) * (1 - i / seg))); for (let i = 0; i <= seg; i++) o.push(half - r + r * Math.tan((Math.PI / 4) * (i / seg))); return o; };
  const face = (U: V3, V: V3, W: V3, hu: number, hv: number, hw: number) => {
    const lu = line(hu), lv = line(hv), base = s.p.length / 3, nu = lu.length;
    for (const v of lv) for (const u of lu) {
      A.set(U[0] * u + V[0] * v + W[0] * hw, U[1] * u + V[1] * v + W[1] * hw, U[2] * u + V[2] * v + W[2] * hw);
      B.set(Math.max(-(hx - r), Math.min(hx - r, A.x)), Math.max(-(hy - r), Math.min(hy - r, A.y)), Math.max(-(hz - r), Math.min(hz - r, A.z))); C.copy(A).sub(B).normalize();
      vert(s, B.x + C.x * r, B.y + C.y * r + hy, B.z + C.z * r, C.x, C.y, C.z, u, v + (V[1] ? hv : 0));
    }
    for (let j = 0; j < lv.length - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = base + j * nu + i; s.i.push(a, a + 1, a + nu + 1, a, a + nu + 1, a + nu); }
  };
  face([1, 0, 0], [0, 1, 0], [0, 0, 1], hx, hy, hz); face([-1, 0, 0], [0, 1, 0], [0, 0, -1], hx, hy, hz); face([0, 0, -1], [0, 1, 0], [1, 0, 0], hz, hy, hx); face([0, 0, 1], [0, 1, 0], [-1, 0, 0], hz, hy, hx);
  let t = s.i.length; face([1, 0, 0], [0, 0, -1], [0, 1, 0], hx, hz, hy); s.top = [t, s.i.length]; t = s.i.length; face([1, 0, 0], [0, 0, 1], [0, -1, 0], hx, hz, hy); s.bottom = [t, s.i.length];
  s.col = triangles(box(w, h, d)); return s;
}

/** Cylinder / cone / frustum on y = 0, optionally only an arc of it (degrees) or open-ended. */
export function cyl(r: number, h: number, o: { r2?: number; sides?: number; open?: boolean; arc?: number; flat?: boolean } = {}): Shape {
  const s = shape(), r2 = o.r2 ?? r, arc = ((o.arc ?? 360) * Math.PI) / 180, n = Math.max(3, o.sides ?? Math.min(40, Math.max(10, Math.round(8 + Math.max(r, r2) * 4)))); const sl = Math.atan2(r - r2, h), cy = Math.sin(sl), cr = Math.cos(sl), R = Math.max(r, r2);
  for (let i = 0; i < n; i++) { // u wraps around the girth
    const a0 = (i / n) * arc, a1 = ((i + 1) / n) * arc, am = (a0 + a1) / 2; const N = (x: number): V3 => (o.flat ? [Math.sin(am) * cr, cy, Math.cos(am) * cr] : [Math.sin(x) * cr, cy, Math.cos(x) * cr]); const n0 = N(a0), n1 = N(a1);
    const b = vert(s, Math.sin(a0) * r, 0, Math.cos(a0) * r, ...n0, a0 * R, 0); vert(s, Math.sin(a1) * r, 0, Math.cos(a1) * r, ...n1, a1 * R, 0); vert(s, Math.sin(a1) * r2, h, Math.cos(a1) * r2, ...n1, a1 * R, h); vert(s, Math.sin(a0) * r2, h, Math.cos(a0) * r2, ...n0, a0 * R, h); s.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  if (!o.open) {
    const cap = (y: number, rr: number, ny: number): [number, number] => { const t = s.i.length; if (rr < 1e-4) return [t, t]; const c0 = vert(s, 0, y, 0, 0, ny, 0, 0, 0); for (let i = 0; i <= n; i++) { const a = (i / n) * arc; vert(s, Math.sin(a) * rr, y, Math.cos(a) * rr, 0, ny, 0, Math.sin(a) * rr, -Math.cos(a) * rr * ny); } for (let i = 0; i < n; i++) { if (ny > 0) s.i.push(c0, c0 + 1 + i, c0 + 2 + i); else s.i.push(c0, c0 + 2 + i, c0 + 1 + i); } return [t, s.i.length]; };
    s.top = cap(h, r2, 1); s.bottom = cap(0, r, -1);
  }
  return s;
}

/** Ball centred on the origin; `part` 0..1 keeps only the top part (0.5 = dome). */
export function sphere(r: number, o: { seg?: number; part?: number; squash?: number } = {}): Shape {
  const s = shape(), nx = o.seg ?? Math.min(36, Math.max(10, Math.round(9 + r * 4))), part = o.part ?? 1, ny = Math.max(3, Math.round((nx / 2) * part)), q = o.squash ?? 1;
  for (let j = 0; j <= ny; j++) { const t = (j / ny) * Math.PI * part, y = Math.cos(t), k = Math.sin(t); for (let i = 0; i <= nx; i++) { const f = (i / nx) * Math.PI * 2, x = Math.sin(f) * k, z = Math.cos(f) * k; const l = Math.hypot(x, y / q, z); vert(s, x * r, y * r * q, z * r, x / l, y / q / l, z / l, f * r, (Math.PI - t) * r); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; if (j > 0) s.i.push(a, b + 1, a + 1); if (j < ny - 1 || part < 1) s.i.push(a, b, b + 1); }
  return s;
}

/** Ring lying flat, or an arc of it (degrees). */
export function torus(R: number, r: number, o: { seg?: number; sides?: number; arc?: number } = {}): Shape {
  const s = shape(), arc = ((o.arc ?? 360) * Math.PI) / 180, n = o.seg ?? Math.max(8, Math.min(64, Math.round(R * 6 * (arc / 6.28) + 8))), m = o.sides ?? 10;
  for (let i = 0; i <= n; i++) { const a = (i / n) * arc, sa = Math.sin(a), ca = Math.cos(a); for (let j = 0; j <= m; j++) { const b = (j / m) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b); vert(s, sa * (R + r * cb), r * sb, ca * (R + r * cb), sa * cb, sb, ca * cb, b * r, a * R); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; s.i.push(a, b, b + 1, a, b + 1, a + 1); }
  return s;
}

/** Turned object: profile of [radius, height] from bottom to top (outside), sharp where `hard` or where the profile bends more than ~40 degrees. */
export function lathe(profile: [number, number][], o: { sides?: number; arc?: number } = {}): Shape {
  const s = shape(), R = Math.max(...profile.map((p) => p[0])), n = o.sides ?? Math.min(36, Math.max(10, Math.round(10 + R * 5))), arc = ((o.arc ?? 360) * Math.PI) / 180, N = profile.length;
  const seg = profile.slice(1).map((p, i) => { const dr = p[0] - profile[i][0], dy = p[1] - profile[i][1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; }); let v = 0;
  for (let k = 0; k < N - 1; k++) {
    const nAt = (j: number, own: number): number[] => { const other = seg[j]; if (!other) return seg[own]; const dot = other[0] * seg[own][0] + other[1] * seg[own][1]; if (dot < 0.76) return seg[own]; const x = other[0] + seg[own][0], y = other[1] + seg[own][1], l = Math.hypot(x, y); return [x / l, y / l]; };
    const n0 = nAt(k - 1, k), n1 = nAt(k + 1, k), [r0, y0] = profile[k], [r1, y1] = profile[k + 1], len = Math.hypot(r1 - r0, y1 - y0), b = s.p.length / 3;
    for (let i = 0; i <= n; i++) { const a = (i / n) * arc, sa = Math.sin(a), ca = Math.cos(a); vert(s, sa * r0, y0, ca * r0, sa * n0[0], n0[1], ca * n0[0], a * R, v); vert(s, sa * r1, y1, ca * r1, sa * n1[0], n1[1], ca * n1[0], a * R, v + len); }
    for (let i = 0; i < n; i++) { const q = b + i * 2; if (r0 > 1e-4) s.i.push(q, q + 2, q + 3); if (r1 > 1e-4) s.i.push(q, q + 3, q + 1); if (r0 <= 1e-4 && r1 > 1e-4) { s.i.length -= 3; s.i.push(q, q + 3, q + 1); } }
    v += len;
  }
  return s;
}

/** Gable roof / tent: ridge along z, on y = 0. */
export function prism(w: number, h: number, d: number): Shape {
  const s = shape(), x = w / 2, z = d / 2, l = Math.hypot(x, h); quad(s, [x, 0, z], [x, 0, -z], [0, h, -z], [0, h, z], [-z, 0, z, l]); quad(s, [-x, 0, -z], [-x, 0, z], [0, h, z], [0, h, -z], [-z, 0, z, l]); s.top = [0, s.i.length];
  for (const q of [1, -1]) { const b = vert(s, -x * q, 0, z * q, 0, 0, q, -x, 0); vert(s, x * q, 0, z * q, 0, 0, q, x, 0); vert(s, 0, h, z * q, 0, 0, q, 0, h); s.i.push(b, b + 1, b + 2); }
  const t = s.i.length; quad(s, [-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, -z, x, z]); s.bottom = [t, s.i.length]; return s;
}

/** Ramp rising toward +z from height h0 to h. */
export function wedge(w: number, h: number, d: number, h0 = 0): Shape {
  const s = shape(), x = w / 2, z = d / 2, l = Math.hypot(d, h - h0); s.top = [0, 6]; quad(s, [x, h0, -z], [-x, h0, -z], [-x, h, z], [x, h, z], [-x, 0, x, l]);
  quad(s, [-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [-x, 0, x, h]); if (h0 > 0) quad(s, [x, 0, -z], [-x, 0, -z], [-x, h0, -z], [x, h0, -z], [-x, 0, x, h0]);
  quad(s, [x, 0, z], [x, 0, -z], [x, h0 + 1e-6, -z], [x, h, z], [0, 0, d, h]); quad(s, [-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h0 + 1e-6, -z], [0, 0, d, h]);
  const t = s.i.length; quad(s, [-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, -z, x, z]); s.bottom = [t, s.i.length]; return s;
}

/** Flat outline ([x, y] points, any winding, may be concave, holes allowed) extruded along z, centred on z = 0. */
export function extrude(outline: [number, number][], depth: number, holes: [number, number][][] = []): Shape {
  const s = shape(), z = depth / 2; const ring = (P: [number, number][], ccw: boolean): Vector2[] => { const v = P.map((p) => new Vector2(p[0], p[1])); if (ShapeUtils.area(v) > 0 !== ccw) v.reverse(); return v; };
  const out = ring(outline, true), hs = holes.map((h) => ring(h, false)), all = [out, ...hs].flat(), tris = ShapeUtils.triangulateShape(out, hs);
  for (const q of [1, -1]) { const b = s.p.length / 3; for (const p of all) vert(s, p.x, p.y, z * q, 0, 0, q, p.x * q, p.y); for (const t of tris) { if (q > 0) s.i.push(b + t[0], b + t[1], b + t[2]); else s.i.push(b + t[0], b + t[2], b + t[1]); } } s.top = [0, s.i.length];
  for (const R of [out, ...hs]) { let u = 0; for (let i = 0; i < R.length; i++) { const p = R[i], n = R[(i + 1) % R.length], l = p.distanceTo(n); quad(s, [p.x, p.y, z], [p.x, p.y, -z], [n.x, n.y, -z], [n.x, n.y, z], [0, u, depth, u + l]); u += l; } }
  return s;
}

export interface Frame { pos: Vector3; tan: Vector3; up: Vector3; right: Vector3; s: number; w: number }

/** Smooth curve through points (centripetal Catmull-Rom), as evenly spaced frames. `bank` in degrees (positive leans right), `up` overrides. */
export function curve(P: { p: V3; w?: number; bank?: number; up?: V3 }[], o: { closed?: boolean; step?: number; straight?: boolean } = {}): Frame[] {
  const n = P.length, closed = !!o.closed, step = o.step ?? 1.5; const V = P.map((q) => new Vector3(...q.p)); const at = (i: number): Vector3 => (closed ? V[((i % n) + n) % n] : i < 0 ? A.copy(V[0]).multiplyScalar(2).sub(V[1]).clone() : i >= n ? A.copy(V[n - 1]).multiplyScalar(2).sub(V[n - 2]).clone() : V[i]);
  const raw: { p: Vector3; k: number }[] = []; const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), d1 = Math.max(1e-3, Math.sqrt(p0.distanceTo(p1))), d2 = Math.max(1e-3, Math.sqrt(p1.distanceTo(p2))), d3 = Math.max(1e-3, Math.sqrt(p2.distanceTo(p3)));
    const m1 = p1.clone().sub(p0).divideScalar(d1).sub(p2.clone().sub(p0).divideScalar(d1 + d2)).add(p2.clone().sub(p1).divideScalar(d2)).multiplyScalar(d2), m2 = p2.clone().sub(p1).divideScalar(d2).sub(p3.clone().sub(p1).divideScalar(d2 + d3)).add(p3.clone().sub(p2).divideScalar(d3)).multiplyScalar(d2);
    const cnt = Math.max(2, Math.ceil(p1.distanceTo(p2) / 0.4)); for (let k = 0; k < cnt; k++) { const t = k / cnt, t2 = t * t, t3 = t2 * t; const q = new Vector3(); if (o.straight) q.copy(p1).lerp(p2, t); else q.addScaledVector(p1, 2 * t3 - 3 * t2 + 1).addScaledVector(m1, t3 - 2 * t2 + t).addScaledVector(p2, -2 * t3 + 3 * t2).addScaledVector(m2, t3 - t2); raw.push({ p: q, k: i + t }); }
  }
  raw.push({ p: at(segs).clone(), k: segs });
  const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + raw[i].p.distanceTo(raw[i - 1].p)); const L = len[len.length - 1], m = Math.max(2, Math.round(L / step)); const F: Frame[] = []; let j = 0;
  const val = (k: number, get: (q: (typeof P)[number]) => number): number => { const i = Math.floor(k), t = k - i, u = t * t * (3 - 2 * t), g = (x: number) => get(P[closed ? ((x % n) + n) % n : Math.min(n - 1, Math.max(0, x))]); return g(i) * (1 - u) + g(i + 1) * u; };
  const hasUp = P.some((q) => q.up); const cnt = closed ? m : m + 1; const ks: number[] = [];
  for (let i = 0; i < cnt; i++) { const s = (L * i) / m; while (j < len.length - 2 && len[j + 1] < s) j++; const t = len[j + 1] > len[j] ? (s - len[j]) / (len[j + 1] - len[j]) : 0; const k = raw[j].k + (raw[j + 1].k - raw[j].k) * t; ks.push(k); F.push({ pos: raw[j].p.clone().lerp(raw[j + 1].p, t), tan: new Vector3(), up: new Vector3(0, 1, 0), right: new Vector3(), s, w: val(k, (q) => q.w ?? 5) }); }
  for (let i = 0; i < F.length; i++) { const a = closed ? F[(i - 1 + F.length) % F.length] : F[Math.max(0, i - 1)], b = closed ? F[(i + 1) % F.length] : F[Math.min(F.length - 1, i + 1)]; F[i].tan.copy(b.pos).sub(a.pos).normalize(); }
  for (let i = 0; i < F.length; i++) {
    const f = F[i]; if (hasUp) f.up.set(val(ks[i], (q) => q.up?.[0] ?? 0), val(ks[i], (q) => q.up?.[1] ?? 1), val(ks[i], (q) => q.up?.[2] ?? 0)); f.right.crossVectors(f.tan, f.up); if (f.right.lengthSq() < 1e-6) f.right.set(1, 0, 0); f.right.normalize(); f.up.crossVectors(f.right, f.tan).normalize();
    const bank = (val(ks[i], (q) => q.bank ?? 0) * Math.PI) / 180; if (bank) { f.up.applyAxisAngle(f.tan, bank); f.right.applyAxisAngle(f.tan, bank); }
  }
  return F;
}

/** A place on a path between two of its frames, for what moves along it: from frame to frame it would go in jerks. It is the same object every time. */
export function gliding(F: Frame[]): (s: number) => Frame {
  const n = F.length - 1, step = F[n].s / n, o: Frame = { pos: F[0].pos.clone(), tan: F[0].tan.clone(), up: F[0].up.clone(), right: F[0].right.clone(), s: 0, w: F[0].w };
  return (s) => { const x = Math.min(n, Math.max(0, s / step)), i = Math.min(n - 1, Math.floor(x)), a = F[i], b = F[i + 1], u = x - i; for (const v of ['pos', 'tan', 'up', 'right'] as const) o[v].lerpVectors(a[v], b[v], u); o.s = x * step; o.w = a.w + (b.w - a.w) * u; return o; };
}

/** Sweeps a cross-section ([right, up] points, listed left to right as seen along the direction of travel for a road surface) along frames. */
export function sweep(F: Frame[], profile: [number, number][] | ((f: Frame) => [number, number][]), o: { closed?: boolean; smooth?: boolean; caps?: boolean } = {}): Shape {
  const s = shape(), rows = F.map((f) => (typeof profile === 'function' ? profile(f) : profile)), n = rows[0].length, cnt = F.length, segs = o.closed ? cnt : cnt - 1; const P = (f: Frame, q: [number, number]): V3 => [f.pos.x + f.right.x * q[0] + f.up.x * q[1], f.pos.y + f.right.y * q[0] + f.up.y * q[1], f.pos.z + f.right.z * q[0] + f.up.z * q[1]];
  const L = F.length > 1 ? F[1].s - F[0].s : 1;
  for (let k = 0; k < n - 1; k++) {
    const b = s.p.length / 3;
    for (let i = 0; i <= segs; i++) {
      const f = F[i % cnt], r = rows[i % cnt]; const nrm = (a: number, c: number): [number, number] => { const dx = r[c][0] - r[a][0], dy = r[c][1] - r[a][1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }; let n0 = nrm(k, k + 1), n1 = n0;
      if (o.smooth) { const mix = (p: [number, number], q: [number, number]): [number, number] => { const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y) || 1; return p[0] * q[0] + p[1] * q[1] > 0.5 ? [x / l, y / l] : p; }; if (k > 0) n0 = mix(n0, nrm(k - 1, k)); if (k < n - 2) n1 = mix(n1, nrm(k + 1, k + 2)); }
      const v = i * L, u0 = r.slice(0, k + 1).reduce((a, q, m) => (m ? a + Math.hypot(q[0] - r[m - 1][0], q[1] - r[m - 1][1]) : 0), 0) + r[0][0], u1 = u0 + Math.hypot(r[k + 1][0] - r[k][0], r[k + 1][1] - r[k][1]); const p0 = P(f, r[k]), p1 = P(f, r[k + 1]);
      vert(s, ...p0, f.right.x * n0[0] + f.up.x * n0[1], f.right.y * n0[0] + f.up.y * n0[1], f.right.z * n0[0] + f.up.z * n0[1], u0, v); vert(s, ...p1, f.right.x * n1[0] + f.up.x * n1[1], f.right.y * n1[0] + f.up.y * n1[1], f.right.z * n1[0] + f.up.z * n1[1], u1, v);
    }
    for (let i = 0; i < segs; i++) { const a = b + i * 2; s.i.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  if (o.caps && !o.closed && n > 3) for (const [f, r, q] of [[F[0], rows[0], -1], [F[cnt - 1], rows[cnt - 1], 1]] as const) { const pts = r.slice(0, Math.hypot(r[0][0] - r[n - 1][0], r[0][1] - r[n - 1][1]) < 1e-6 ? n - 1 : n), tr = ShapeUtils.triangulateShape(pts.map((p) => new Vector2(p[0], p[1])), []), b = s.p.length / 3; for (const p of pts) vert(s, ...P(f, p), f.tan.x * q, f.tan.y * q, f.tan.z * q, p[0], p[1]); for (const t of tr) { if (q < 0) s.i.push(b + t[0], b + t[1], b + t[2]); else s.i.push(b + t[0], b + t[2], b + t[1]); } } // the triangulator always answers counter-clockwise
  return s;
}

/** Round bar along points: pipes, cables, branches. */
export function tube(points: V3[], r: number | ((k: number) => number), o: { sides?: number; closed?: boolean; step?: number; straight?: boolean } = {}): Shape {
  const F = curve(points.map((p) => ({ p })), { closed: o.closed, step: o.step ?? 0.8, straight: o.straight }); // parallel transport keeps the tube from twisting
  for (let i = 1; i < F.length; i++) { F[i].right.copy(F[i - 1].right).addScaledVector(F[i].tan, -F[i - 1].right.dot(F[i].tan)).normalize(); F[i].up.crossVectors(F[i].right, F[i].tan).normalize(); }
  const m = o.sides ?? 8; const s = sweep(F, (f) => { const rr = typeof r === 'number' ? r : r(f.s / Math.max(1e-3, F[F.length - 1].s)); return Array.from({ length: m + 1 }, (_, i): [number, number] => { const a = -(i / m) * Math.PI * 2; return [Math.cos(a) * rr, Math.sin(a) * rr]; }); }, { closed: o.closed, smooth: true, caps: true }); return s;
}

/** Terrain over a rectangle: height = fn(x, z). */
export function heightfield(x0: number, z0: number, x1: number, z1: number, res: number, fn: (x: number, z: number) => number): Shape {
  const s = shape(), nx = Math.max(1, Math.round((x1 - x0) / res)), nz = Math.max(1, Math.round((z1 - z0) / res)), e = 0.05;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, y = fn(x, z); A.set(fn(x - e, z) - fn(x + e, z), 2 * e, fn(x, z - e) - fn(x, z + e)).normalize(); vert(s, x, y, z, A.x, A.y, A.z, x, z); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; s.i.push(a, b, b + 1, a, b + 1, a + 1); }
  return s;
}

/** Hanging or draped sheet between four corners (a-b top edge left to right, d-c bottom edge), sagging by `sag` and rippling by `wave`. Two-sided. */
export function cloth(a: V3, b: V3, c: V3, d: V3, o: { sag?: number; wave?: number; folds?: number; seg?: number } = {}): Shape {
  const s = shape(), n = o.seg ?? 10, sag = o.sag ?? 0, wave = o.wave ?? 0, fo = o.folds ?? 3; const P = (u: number, v: number): Vector3 => { const t = new Vector3(a[0], a[1], a[2]).lerp(new Vector3(b[0], b[1], b[2]), u), m = new Vector3(d[0], d[1], d[2]).lerp(new Vector3(c[0], c[1], c[2]), u), q = t.lerp(m, v); q.y -= sag * 4 * u * (1 - u) * (1 - v * 0.4); return q; };
  const nrm = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).negate().normalize(); const Q = (u: number, v: number) => P(u, v).addScaledVector(nrm, wave * Math.sin(u * Math.PI * 2 * fo) * (0.3 + 0.7 * v)); const W = new Vector3(...a).distanceTo(new Vector3(...b)), H = new Vector3(...a).distanceTo(new Vector3(...d));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n, p = Q(u, v), du = Q(u + 0.01, v).sub(Q(u - 0.01, v)), dv = Q(u, v + 0.01).sub(Q(u, v - 0.01)), m = dv.cross(du).normalize(); vert(s, p.x, p.y, p.z, m.x, m.y, m.z, u * W, (1 - v) * H); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i, r = q + n + 1; s.i.push(q, r, r + 1, q, r + 1, q + 1); }
  return s;
}

/** Expands indexed triangles into a flat position list. */
export function triangles(s: Shape): number[] { const o: number[] = []; for (const i of s.i) o.push(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]); return o; }
