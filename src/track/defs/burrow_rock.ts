// BACKYARD BURROW: how holes in the ground are made. Galleries (a vault along a lane), halls (a dome over a rectangle), rims round their mouths, floors that rise and fall with the road, roads.
// Rock is lumpy to look at and smooth to run against: what one sees always lies a little behind what one touches.
import { clamp01, lerp, smooth } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame, Shape } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { grain } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';

type P2 = [number, number];
const step = (a: number, b: number, x: number): number => smooth(clamp01((x - a) / (b - a)));

/** A skin over rows of points, smoothly shaded. Rows run along, points across, as in geo.sweep: seen from the side of right x along. `skip` leaves squares out. */
export function skin(rows: V3[][], skip?: (a: V3, b: V3, c: V3, d: V3) => boolean): Shape {
  const s = G.shape(), n = rows[0].length, m = rows.length, get = (i: number, j: number): V3 => rows[Math.min(m - 1, Math.max(0, i))][Math.min(n - 1, Math.max(0, j))];
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = get(i, j - 1), b = get(i, j + 1), c = get(i - 1, j), d = get(i + 1, j), x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], N = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...N) || 1, p = rows[i][j]; G.vert(s, ...p, N[0] / l, N[1] / l, N[2] / l, j, i); }
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n - 1; j++) { if (skip?.(rows[i][j], rows[i][j + 1], rows[i + 1][j], rows[i + 1][j + 1])) continue; const a = i * n + j; s.i.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); }
  return s;
}

/**
 * Paint laid on from three sides by world position, like the kit's `world`. Where the corners of a triangle look different ways, the triangle gets corners of its own:
 * sharing them, it would have its picture from two sides at once and drawn out into stripes.
 */
export function papered(s: Shape): Shape {
  const n = s.p.length / 3, side = (x: number, y: number, z: number): number => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); return b > a && b > c ? 0 : a > c ? 2 * Math.sign(x) : Math.sign(z); }, of = Array.from({ length: n }, (_, v) => side(s.n[v * 3], s.n[v * 3 + 1], s.n[v * 3 + 2]));
  const paint = (v: number, q: number): [number, number] => { const x = s.p[v * 3], y = s.p[v * 3 + 1], z = s.p[v * 3 + 2]; return q === 0 ? [x, z] : Math.abs(q) === 2 ? [(-z * q) / 2, y] : [x * q, y]; }; for (let v = 0; v < n; v++) { const [a, b] = paint(v, of[v]); s.uv[v * 2] = a; s.uv[v * 2 + 1] = b; }
  for (let i = 0; i < s.i.length; i += 3) { const T = [s.i[i], s.i[i + 1], s.i[i + 2]]; if (of[T[0]] === of[T[1]] && of[T[1]] === of[T[2]]) continue; const N = [0, 1, 2].map((c) => T.reduce((sum, v) => sum + s.n[v * 3 + c], 0)), q = side(N[0], N[1], N[2]); T.forEach((v, j) => { if (of[v] !== q) s.i[i + j] = G.vert(s, s.p[v * 3], s.p[v * 3 + 1], s.p[v * 3 + 2], s.n[v * 3], s.n[v * 3 + 1], s.n[v * 3 + 2], ...paint(v, q)); }); }
  return s;
}

/** A vault: from overhead down the left wall to its foot, `w` wide at half height, and up the right one. */
const vault = (w: number, h: number, foot = 0.92, n = 7): P2[] => { const one = Array.from({ length: n + 1 }, (_, i): P2 => { const a = (i / n) * (Math.PI / 2), x = Math.sin(a) ** 0.72 * w, y = Math.cos(a) ** 0.72 * h; return [x * (y < h * 0.4 ? lerp(foot, 1, y / (h * 0.4)) : 1), y]; }); return [...one.map(([x, y]): P2 => [-x, y]), ...one.reverse()]; };
/** The two halves of a vault: left of the floor, right of the floor. */
const halves = (P: P2[]): [P2[], P2[]] => [P.slice(0, P.length / 2), P.slice(P.length / 2)];

export interface GalleryOptions { mat: string; floor?: string; w?: number | ((s: number) => number); h?: number | ((s: number) => number); rough?: number; from?: number; to?: number; /** Its floor ends here already: where a gallery comes out high up in a hall, its roof goes on for longer. */ floorTo?: number; lift?: number; surf?: Prim['surf'] }
const val = (v: number | ((s: number) => number) | undefined, s: number, or: number): number => (typeof v === 'function' ? v(s) : v ?? or);
/** A tunnel along a lane: `w` half its width at the walls, `h` its height. Its floor lies a hand below the road. */
export function gallery(k: TrackKit, L: Lane, o: GalleryOptions): void {
  const { mat, rough = 1.6, from = 0, to = L.len } = o, F = L.F.filter((f) => f.s >= from - 0.01 && f.s <= to + 0.01), pick = (every: number): Frame[] => { const n = Math.max(1, Math.round((F.length - 1) / every)); return Array.from({ length: n + 1 }, (_, i) => F[Math.round(((F.length - 1) * i) / n)]); };
  const at = (f: Frame, [x, y]: P2): V3 => { const l = Math.hypot(f.right.x, f.right.z) || 1; return [f.pos.x + (f.right.x / l) * x, f.pos.y - 0.25 + y, f.pos.z + (f.right.z / l) * x]; }, W = (s: number): number => val(o.w, s, 12), H = (s: number): number => val(o.h, s, 13);
  const look = pick(2), feel = pick(3), base = (o.lift ?? 0);
  for (const side of [0, 1]) {
    const lump = (f: Frame, q: P2): V3 => { const p = at(f, q), n = (grain(p[0] * 0.16, p[1] * 0.2, p[2] * 0.16) * 0.65 + grain(p[0] * 0.42, p[1] * 0.42, p[2] * 0.42) * 0.35) * rough * (0.25 + 0.75 * step(0.5, 5, q[1])), l = Math.hypot(q[0], q[1] * 0.8) || 1; return at(f, [q[0] + (q[0] / l) * n, q[1] + ((q[1] * 0.8) / l) * n]); };
    k.add(papered(skin(look.map((f) => halves(vault(W(f.s), H(f.s)))[side].map((q) => lump(f, q))))), { mat, solid: false, id: 0.61 });
    k.add(skin(feel.map((f) => halves(vault(W(f.s), H(f.s), 0.92, 4))[side].map((q) => at(f, q)))), { mat, only: 'collision', surf: o.surf });
  }
  if (o.floor) k.add(skin(look.filter((f) => f.s <= (o.floorTo ?? to)).map((f) => { const w = W(f.s) + 1.5; return [-w, -w * 0.5, 0, w * 0.5, w].map((x) => at(f, [x, base + (Math.abs(x) > w * 0.9 ? 0.5 : 0)])); })), { mat: o.floor, world: true, id: 0.61 });
}

/** The face of the rock round the mouth of a gallery: a wall across its lane at `s` with an opening of the size of the vault, looking back at whoever comes (`face` 1) or after whoever leaves (-1). */
export function mouth(k: TrackKit, L: Lane, s: number, o: { mat: string; w: number; h: number; out?: number; face?: 1 | -1; bulge?: number; below?: number; /** The outer rim bends back this far to the wall behind: for a mouth that stands out into its hall. */ back?: number }): void {
  const f = L.at(s), face = o.face ?? 1, V = vault(o.w, o.h, 0.92, 8), out = o.out ?? 9, l = Math.hypot(f.right.x, f.right.z) || 1, tl = Math.hypot(f.tan.x, f.tan.z) || 1, low = o.below ?? 1.5;
  const rows = [0, 0.18, 0.55, 1, ...(o.back ? [1.2] : [])].map((u, r) => V.map(([x, y], i): V3 => { const m = Math.hypot(x, y) || 1, d = u * out * (0.85 + 0.3 * grain((i === V.length - 1 ? 0 : i) * 0.9, r * 1.7, s)) /* both halves end in the same point overhead */, X = x + (x / m) * d, Y = i === V.length / 2 - 1 || i === V.length / 2 ? -low * Math.min(1, u * 4) : y + (y / m) * d, z = face * (r === 4 ? o.back! : -(o.bulge ?? 1.6) * Math.sin(Math.min(1, u * 1.6) * Math.PI) * (r ? 1 : 0) + 0.2); return [f.pos.x + (f.right.x / l) * X + (f.tan.x / tl) * z, f.pos.y - 0.25 + Y, f.pos.z + (f.right.z / l) * X + (f.tan.z / tl) * z]; }));
  for (const [a, b] of [[0, V.length / 2], [V.length / 2, V.length]]) { const part = (face > 0 ? [...rows].reverse() : rows).map((r) => r.slice(a, b)); k.add(papered(skin(part)), { mat: o.mat, id: 0.61 }); }
}

export interface Hall { x0: number; x1: number; z0: number; z1: number; y: number; top: number }
/** A dome over a rectangle with round corners. `open` says where galleries go through it. */
export function hall(k: TrackKit, B: Hall, o: { mat: string; rough?: number; cell?: number; square?: number; /** How long its walls stay upright: 0.4 = a dome, 0.15 = a room. */ wall?: number; open?: (x: number, y: number, z: number) => boolean; /** Pushes its walls in where another place needs the room. */ clip?: (p: V3) => V3; below?: number; surf?: Prim['surf'] }): void {
  const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, rx = (B.x1 - B.x0) / 2, rz = (B.z1 - B.z0) / 2, H = B.top - B.y, cell = o.cell ?? 7, pow = o.square ?? 0.55, low = o.below ?? 3;
  const n = Math.max(20, Math.round((2 * Math.PI * Math.max(rx, rz) * 0.95) / cell)), m = Math.max(6, Math.round((H + Math.min(rx, rz)) / cell)), sg = (v: number, p: number): number => Math.sign(v) * Math.abs(v) ** p;
  const point = (j: number, i: number, lump: number): V3 => { // j up: the wall first, then in over the roof; i round
    const a = -(i / n) * Math.PI * 2, u = j / m, b = u * (Math.PI / 2), wide = Math.cos(b) ** (o.wall ?? 0.42), up = Math.sin(b) ** 0.85, raw: V3 = [cx + sg(Math.sin(a), pow) * rx * wide, B.y - low + (H + low) * up, cz + sg(Math.cos(a), pow) * rz * wide], [x, y, z] = o.clip ? o.clip(raw) : raw;
    if (!lump) return [x, y, z]; const e = (grain(x * 0.09, y * 0.09, z * 0.09) * 0.7 + grain(x * 0.27, y * 0.27, z * 0.27) * 0.3) * lump * (0.4 + 0.6 * step(B.y, B.y + 6, y)), l = Math.hypot(x - cx, (y - B.y) * 0.7, z - cz) || 1; return [x + ((x - cx) / l) * e, y + (((y - B.y) * 0.7) / l) * e, z + ((z - cz) / l) * e]; };
  const rows = (lump: number): V3[][] => Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => point(j, i === n ? 0 : i, lump))), feel = rows(0), cut = o.open ? (a: V3, b: V3, c: V3, d: V3): boolean => o.open!((a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4) : undefined;
  k.add(papered(skin(rows(o.rough ?? 2.4), cut)), { mat: o.mat, solid: false, id: 0.61 }); k.add(skin(feel, cut), { mat: o.mat, only: 'collision', surf: o.surf });
}
/** Is this point inside a gallery of that size along the lane? For `open`. */
export const within = (L: Lane, w: number, h: number, more = 0): ((x: number, y: number, z: number) => boolean) => (x, y, z) => { let best = Infinity, g = L.F[0]; for (const f of L.F) { const d = (f.pos.x - x) ** 2 + (f.pos.z - z) ** 2 + ((f.pos.y - y) * 0.5) ** 2; if (d < best) { best = d; g = f; } } const dx = x - g.pos.x, dz = z - g.pos.z, side = Math.abs(dx * g.right.x + dz * g.right.z), along = Math.abs(dx * g.tan.x + dz * g.tan.z); return along < 9 && side < w + more && y > g.pos.y - 3 && y < g.pos.y + h + more; };

/** The ground of a hall: level with its roads where they pass, lumpy elsewhere. */
export function ground(k: TrackKit, B: Hall, lanes: Lane[], o: { mat: string; res?: number; bumps?: number; down?: number; /** How much deeper it lies here than it would: where something round is let into it. */ dip?: (x: number, z: number) => number; only?: Prim['only']; surf?: Prim['surf'] }): (x: number, z: number) => number {
  const fn = (x: number, z: number): number => { let d = Infinity, y = B.y; for (const L of lanes) { const q = L.near(x, z), e = q.d - q.w; if (e < d) { d = e; y = q.y; } } return y - 0.3 - (o.dip?.(x, z) ?? 0) - (o.down ?? 0) * step(1, 9, d) + (o.bumps ?? 1.6) * (grain(x * 0.11, 3, z * 0.11) * 1.4 - 0.4) * step(3, 14, d); };
  k.terrain(B.x0 - 2, B.z0 - 2, B.x1 + 2, B.z1 + 2, o.res ?? 5, fn, { mat: o.mat, surf: o.surf, only: o.only }); return fn;
}

/** A road along a lane, a kerb on either side. */
export function bed(k: TrackKit, L: Lane, o: { mat: string; edge?: string; side?: string; from?: number; to?: number; thick?: number; curbH?: number; curbW?: number; w?: number; surf?: Prim['surf']; right?: number; lift?: number; step?: number }): void {
  const P = L.way(o.from ?? 0, o.to ?? L.len, 6, o.w, o.right); if (o.lift) for (const q of P) q.p[1] += o.lift; k.road(P, { mat: o.mat, side: o.side, thick: o.thick ?? 0.5, curb: o.edge, curbH: o.curbH ?? 0.28, curbW: o.curbW ?? 0.8, step: o.step ?? 2, surf: o.surf });
}
/** Two roads that run into one another: beds without kerbs, then kerbs along both, except where one lies on the other. */
export function meeting(k: TrackKit, A: Lane, B: Lane, o: { mat: string; edge: string; thick: number; curbH: number; /** Where else the kerb is left out. */ gaps?: Lane[] }): void {
  const W = 0.8, open = (M: Lane, p: V3): boolean => { const m = M.near(p[0], p[2]); return m.d < m.w + 0.3 && m.s > 1 && m.s < M.len - 1; }; for (const [L, M] of [[A, B], [B, A]]) { k.road(L.way(0, L.len, 6), { mat: o.mat, side: o.edge, thick: o.thick, step: 2 });
    for (const q of [-1, 1]) { let run: { p: V3 }[] = []; const lay = (): void => { if (run.length > 2) k.sweep(run, [[-W / 2, -o.thick], [-W / 2, o.curbH], [W / 2, o.curbH], [W / 2, -o.thick]], { mat: o.edge, surf: 'road', step: 2, smooth: false, caps: true }); run = []; }; for (let s = 0; s <= L.len; s += 2) { const p = L.off(s, q * (L.at(s).w + W / 2 - 0.02)); if ([M, ...(o.gaps ?? [])].some((g) => open(g, p))) lay(); else run.push({ p }); } lay(); } }
}
/** What one sees through a crack between two walls: dark earth, instead of the sky. A box with its inside painted, under the whole garden. */
export function darkness(k: TrackKit, B: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }, mat: string, open: (x: number, z: number) => boolean): void {
  const { x0, x1, z0, z1, y0, y1 } = B, C = 11, n = Math.round((x1 - x0) / C), m = Math.round((z1 - z0) / C); k.deco(() => {
    k.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], { mat }); k.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], { mat }); k.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], { mat }); k.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], { mat });
    k.add(skin(Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i): V3 => [x0 + ((x1 - x0) * i) / n, y1, z0 + ((z1 - z0) * j) / m])), (a, _b, _c, d) => open((a[0] + d[0]) / 2, (a[2] + d[2]) / 2)), { mat });
  });
}
