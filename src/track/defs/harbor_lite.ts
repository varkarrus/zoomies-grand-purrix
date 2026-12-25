// FISHBONE HARBOR, thrift. The kit's round shapes are fit for a close-up; on a quay at full gallop half the triangles look the same.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';

const UVW: [V3, V3, V3][] = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]]];

/** Box standing on its base, edges cut once, with the light still running round them: 44 triangles where a round box takes 300. Collides as a plain box. */
export function soft(w: number, h: number, d: number, r: number): Shape {
  const H = [w / 2, h / 2, d / 2], c = Math.min(r * 0.78, ...H.map((x) => x - 1e-3)); if (c < 0.004) return G.box(w, h, d);
  const s = G.shape(), dot = (a: V3, b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (const [i, [U, V, N]] of UVW.entries()) {
    const hu = Math.abs(dot(U, H)), hv = Math.abs(dot(V, H)), hn = Math.abs(dot(N, H)), at = s.i.length;
    const p = (u: number, v: number): number => G.vert(s, U[0] * u + V[0] * v + N[0] * hn, U[1] * u + V[1] * v + N[1] * hn + H[1], U[2] * u + V[2] * v + N[2] * hn, N[0], N[1], N[2], u, v + (V[1] ? hv : 0));
    const a = p(c - hu, c - hv), b = p(hu - c, c - hv), e = p(hu - c, hv - c), f = p(c - hu, hv - c); s.i.push(a, b, e, a, e, f); if (i === 4) s.top = [at, at + 6]; if (i === 5) s.bottom = [at, at + 6];
  }
  // faces are given by axis and sign; a point of face (a, q) lies c inside its two other edges
  const P = (x: number, y: number, z: number, n: number, q: number): number => G.vert(s, x, y + H[1], z, n === 0 ? q : 0, n === 1 ? q : 0, n === 2 ? q : 0, n === 0 ? -z * q : x, n === 1 ? -z * q : y + H[1]);
  const tri = (a: number, b: number, e: number, out: number[]): void => { const v = (i: number, j: number): number => s.p[i * 3 + j], x = [0, 1, 2].map((j) => v(b, j) - v(a, j)), y = [0, 1, 2].map((j) => v(e, j) - v(a, j)); const n = (x[1] * y[2] - x[2] * y[1]) * out[0] + (x[2] * y[0] - x[0] * y[2]) * out[1] + (x[0] * y[1] - x[1] * y[0]) * out[2]; if (n > 0) s.i.push(a, b, e); else s.i.push(a, e, b); };
  for (const [a, b, t] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const qa of [-1, 1]) for (const qb of [-1, 1]) {
    const on = (face: number, qt: number): number => { const v = [0, 0, 0]; v[a] = qa * (H[a] - (face === a ? 0 : c)); v[b] = qb * (H[b] - (face === b ? 0 : c)); v[t] = qt * (H[t] - c); return P(v[0], v[1], v[2], face, face === a ? qa : qb); };
    const o = [0, 0, 0]; o[a] = qa; o[b] = qb; const p0 = on(a, -1), p1 = on(a, 1), p2 = on(b, 1), p3 = on(b, -1); tri(p0, p1, p2, o); tri(p0, p2, p3, o);
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const q = [x, y, z], on = (f: number): number => P(x * (H[0] - (f === 0 ? 0 : c)), y * (H[1] - (f === 1 ? 0 : c)), z * (H[2] - (f === 2 ? 0 : c)), f, q[f]); tri(on(0), on(1), on(2), q); }
  s.col = G.triangles(G.box(w, h, d)); return s;
}

/** Corners a circle of radius r (track units) needs before anybody could count them. */
const corners = (r: number): number => Math.max(5, Math.ceil(Math.PI * Math.sqrt(r / 0.052)));
const bar = (r: number): number => (r < 0.07 ? 3 : r < 0.17 ? 4 : r < 0.34 ? 5 : r < 0.62 ? 6 : 8);

/** The same kit, but round things get only the corners their size deserves. What cats can touch keeps the collision it had, so nothing changes for the racing. */
export function thrifty(k: TrackKit): TrackKit {
  let loose = 0; // inside a k.knockKind()
  const size = (o: Prim): number => { const s = o.scale ?? 1, name = k['building']; return k['m'].getMaxScaleOnAxis() * (typeof s === 'number' ? Math.abs(s) : Math.max(...s.map(Math.abs))) * (loose || /^(st |p-|home-)/.test(name) ? 0.4 : 1); }; // the catalogues build ten to a metre
  const put = (o: Prim, lean: () => Shape, full: () => Shape): TrackKit => {
    const solid = o.only === 'collision' || (o.only !== 'visual' && (o.solid ?? k['decoDepth'] === 0)); if (o.only === 'collision' || (solid && o.top)) return k.add(full(), o);
    const s = lean(); if (solid) { const f = full(); s.col = f.col ?? G.triangles(f); } return k.add(s, o);
  };
  const own: Partial<TrackKit> = {
    box: (w, h, d, o) => (o.round ? put(o, () => soft(w, h, d, o.round!), () => G.roundBox(w, h, d, o.round!)) : k.add(G.box(w, h, d), o)),
    ball: (r, o) => put(o, () => G.sphere(r, { ...o, seg: Math.min(o.seg ?? Math.min(36, Math.max(10, Math.round(9 + r * 4))), corners(r * size(o))) }), () => G.sphere(r, o)),
    cyl: (r, h, o) => { const R = Math.max(r, o.r2 ?? r); return put(o, () => G.cyl(r, h, { ...o, sides: Math.min(o.sides ?? Math.min(40, Math.max(10, Math.round(8 + R * 4))), Math.max(3, Math.round((corners(R * size(o)) * (o.arc ?? 360)) / 360))) }), () => G.cyl(r, h, o)); },
    cone: (r, h, o) => put(o, () => G.cyl(r, h, { ...o, r2: 0, sides: Math.min(o.sides ?? Math.min(40, Math.max(10, Math.round(8 + r * 4))), corners(r * size(o))) }), () => G.cyl(r, h, { ...o, r2: 0 })),
    torus: (R, r, o) => put(o, () => { const q = size(o), arc = (o.arc ?? 360) / 360; return G.torus(R, r, { ...o, seg: Math.min(o.seg ?? Math.max(8, Math.min(64, Math.round(R * 6 * arc + 8))), Math.max(3, Math.ceil(corners((R + r) * q) * arc * 1.15))), sides: Math.min(o.sides ?? 10, bar(r * q)) }); }, () => G.torus(R, r, o)),
    lathe: (p, o) => { const R = Math.max(...p.map((x) => x[0])); return put(o, () => G.lathe(p, { ...o, sides: Math.min(o.sides ?? Math.min(36, Math.max(10, Math.round(10 + R * 5))), Math.max(3, Math.round((corners(R * size(o)) * (o.arc ?? 360)) / 360))) }), () => G.lathe(p, o)); },
    tube: (p, r, o) => put(o, () => { const q = (typeof r === 'number' ? r : Math.max(r(0), r(0.5), r(1))) * size(o); let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); return G.tube(p, r, { ...o, sides: Math.min(o.sides ?? 8, bar(q)), step: o.straight && p.length === 2 ? L : Math.max(o.step ?? 0.8, Math.min(1.7, L / ((p.length - 1) * 3))) }); }, () => G.tube(p, r, o)),
    knockKind: (name, o) => { loose++; try { return k.knockKind(name, o); } finally { loose--; } },
  };
  return new Proxy(k, { get: (t, p) => { const f = (own as Record<PropertyKey, unknown>)[p] ?? Reflect.get(t, p, t); return typeof f === 'function' ? (Object.hasOwn(own, p) ? f : f.bind(t)) : f; } });
}
