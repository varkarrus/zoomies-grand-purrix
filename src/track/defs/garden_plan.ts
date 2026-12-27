// BACKYARD BOLT, the plan: where the road runs, how high it lies, how wide it is, and the shape of the ground. No geometry in here.
//
// The lap is a belt running over pulleys: every landmark is a circle that the road goes round, so it always closes and no corner is tighter than its circle.
// Change a pulley and everything that is placed by distance (`at`, `off`, `way`) moves along. Distances are in units from the finish line.
import { clamp01, lerp, mod, smooth } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import { curve as path } from '../geo.ts';

const RAD = Math.PI / 180;

/** Centre [x, z], radius of the road's centre line, 1 = left-hander, -1 = right-hander. In driving order. */
const PULLEYS = {
  lawn: { c: [-18, 60], r: 38, d: 1 }, pool: { c: [-86, 18], r: 40, d: -1 }, sandpit: { c: [-150, 42], r: 28, d: 1 }, bend: { c: [-180, 138], r: 40, d: -1 }, arch: { c: [-134, 200], r: 32, d: 1 },
  beds: { c: [-56, 236], r: 36, d: -1 }, beans: { c: [6, 204], r: 32, d: 1 }, fork: { c: [60, 250], r: 36, d: -1 }, oak: { c: [118, 204], r: 34, d: 1 }, kennel: { c: [96, 112], r: 30, d: -1 }, last: { c: [108, 50], r: 28, d: 1 },
} satisfies Record<string, { c: [number, number]; r: number; d: 1 | -1 }>;
type Name = keyof typeof PULLEYS;
export const POOL = PULLEYS.pool.c, SAND = PULLEYS.sandpit.c, OAK = PULLEYS.oak.c, KENNEL = PULLEYS.kennel.c;
export const START = [78, 22] as const;

export interface Spot { x: number; z: number; yaw: number; s: number }

function belt(): { spots: Spot[]; length: number; arcs: Record<Name, [number, number]> } {
  const names = Object.keys(PULLEYS) as Name[], W = names.map((n) => PULLEYS[n]), n = W.length, left = (y: number): [number, number] => [Math.cos(y * RAD), -Math.sin(y * RAD)], yaws: number[] = [];
  for (let i = 0; i < n; i++) { const A = W[i], B = W[(i + 1) % n], dx = B.c[0] - A.c[0], dz = B.c[1] - A.c[1], k = B.d * B.r - A.d * A.r; if (k * k >= dx * dx + dz * dz) throw new Error(`garden: '${names[i]}' and '${names[(i + 1) % n]}' are too close together`); yaws.push((Math.atan2(dx, dz) - Math.atan2(k, Math.sqrt(dx * dx + dz * dz - k * k))) / RAD); }
  const P: Spot[] = [], arcs = {} as Record<Name, [number, number]>; const add = (x: number, z: number, yaw: number) => { const q = P[P.length - 1]; P.push({ x, z, yaw, s: q ? q.s + Math.hypot(x - q.x, z - q.z) : 0 }); };
  for (let i = 0; i < n; i++) {
    const A = W[i], B = W[(i + 1) % n], y0 = yaws[mod(i - 1, n)], turn = mod(A.d * (yaws[i] - y0), 360), m = Math.ceil((turn * RAD * A.r) / 1.5), first = P.length;
    for (let q = 0; q <= m; q++) { const y = y0 + (A.d * turn * q) / m, l = left(y); add(A.c[0] - A.d * A.r * l[0], A.c[1] - A.d * A.r * l[1], y); }
    const e = P[P.length - 1], l = left(yaws[i]), ex = B.c[0] - B.d * B.r * l[0], ez = B.c[1] - B.d * B.r * l[1], c = Math.ceil(Math.hypot(ex - e.x, ez - e.z) / 1.5); arcs[names[i]] = [P[first].s, e.s]; for (let q = 1; q < c; q++) add(lerp(e.x, ex, q / c), lerp(e.z, ez, q / c), yaws[i]);
  }
  const L = P[P.length - 1].s + Math.hypot(P[0].x - P[P.length - 1].x, P[0].z - P[P.length - 1].z); let b = 0; P.forEach((p, i) => { if (Math.hypot(p.x - START[0], p.z - START[1]) < Math.hypot(P[b].x - START[0], P[b].z - START[1])) b = i; });
  const s0 = P[b].s; for (const k of names) arcs[k] = [mod(arcs[k][0] - s0, L), mod(arcs[k][1] - s0, L)]; return { spots: [...P.slice(b), ...P.slice(0, b)].map((p) => ({ ...p, s: mod(p.s - s0, L) })), length: L, arcs };
}
const { spots, length, arcs } = belt();
export const LENGTH = length;
export const LAP: readonly Spot[] = spots;
/** Where the road goes round each landmark: [from, to]. */
const ARC = arcs;

/** The centre line `s` units after the finish line. */
export function at(s: number): Spot {
  s = mod(s, LENGTH); let a = 0, b = LAP.length; while (b - a > 1) { const m = (a + b) >> 1; if (LAP[m].s <= s) a = m; else b = m; }
  const p = LAP[a], q = LAP[(a + 1) % LAP.length], t = (s - p.s) / (mod(q.s - p.s, LENGTH) || 1), dy = mod(q.yaw - p.yaw + 180, 360) - 180; return { x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t), yaw: p.yaw + dy * t, s };
}

/** Values given at some distances, eased in between. Two entries at the same distance make a step. */
const curve = (keys: [number, number][]) => (s: number): number => { s = mod(s, LENGTH); let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= s) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; return b[0] > a[0] ? lerp(a[1], b[1], smooth(clamp01((s - a[0]) / (b[0] - a[0])))) : a[1]; };

/** Where the road leaves the ground on purpose: the end of the patio, and the big root below the oak. */
export const EDGE = 70, LEDGE = ARC.oak[1] + 1;
/** The greenhouse, the steps under the hedge arch, the bean tunnel, and the ramp up to the patio. */
export const GLASS: [number, number] = [337, 392], STEPS: [number, number] = [430, 480], BEANS: [number, number] = [ARC.beans[0] - 2, ARC.beans[1] + 4], RAMP: [number, number] = [ARC.last[0] - 2, ARC.last[1] - 6];
/** Height of the road: patio 5, lawn 0, up the steps to the kitchen garden 4, round the oak 10, off the root, home up the ramp. */
export const heightAt = curve([[0, 5], [EDGE, 5], [EDGE, 0], [STEPS[0], 0], [STEPS[1], 4], [ARC.fork[1] - 4, 4], [ARC.oak[0] + 28, 10], [ARC.oak[1] - 20, 10], [LEDGE, 9], [LEDGE, 4.4], [LEDGE + 72, 0], [RAMP[0], 0], [RAMP[1], 5], [LENGTH, 5]]);
/** Half-width of the road. */
export const widthAt = curve([[0, 8.5], [GLASS[0] - 20, 8.5], [GLASS[0], 7], [GLASS[1], 7], [GLASS[1] + 20, 8.5], [LENGTH, 8.5]]);

/** Points along the road, for k.road() and k.main(). */
export function way(from: number, to: number, every = 6): { p: V3; w: number }[] { const n = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: n + 1 }, (_, i) => { const s = from + ((to - from) * i) / n, q = at(s), e = i === n ? s - 0.01 : s; return { p: [q.x, heightAt(e), q.z], w: widthAt(e) }; }); }
/** A place beside the road: `right` units to the right of its centre line, `up` above it. */
export function off(s: number, right: number, up = 0): V3 { const q = at(s); return [q.x - Math.cos(q.yaw * RAD) * right, heightAt(s) + up, q.z + Math.sin(q.yaw * RAD) * right]; }

// ---------------------------------------------------------------------------------------------- the ground

/** Where the dog sleeps (the middle of his body, nose towards +x and the road), and the hollow he has worked on for years. */
export const NAP = { x: 27, z: 107 }, BED = { x: 25, z: 107, rx: 33, rz: 20 };
/** Middle line of the big hedge between lawn and kitchen garden; the ground steps up 4 underneath it. */
export const HEDGE_Z = 178;
/** The tall piece of that hedge, clipped like a cat. On the last lap the dog goes through it, and so can we. */
export const HOLE = { x: 70, w: 30 };
const patio = (x: number, z: number): boolean => x > 6 && x < 110 && z < 46; // stops short of the slab's east end: no ditch beside the ramp

/** The garden without its road. */
function base(x: number, z: number): number {
  const terrace = 4 * smooth(clamp01((z - (HEDGE_Z - 2)) / 4)), dx = x - OAK[0], d = Math.hypot(dx, z - OAK[1]) || 1, knoll = 10 * smooth(clamp01((66 - d * (1 - Math.min(0, dx / d))) / 34)); // steeper on the side of the lane
  const bank = z < 20 && x > 100 ? 4.6 * smooth(clamp01((158 - x) / 42)) : 0; // outside the last bend, along the house: whoever runs wide there comes out on the patio all the same
  const e = Math.hypot((x - BED.x) / BED.rx, (z - BED.z) / BED.rz); return Math.max(terrace, knoll, bank) - 1.7 * smooth(clamp01((1.15 - e) / 0.5));
}

const X0 = -240, Z0 = -90, RES = 4, NX = 120, NZ = 100; let grid: Float32Array | null = null;
/** Height of the ground: the garden, drawn up or down to the road wherever that passes. */
export function ground(x: number, z: number): number {
  if (!grid) {
    grid = new Float32Array((NX + 1) * (NZ + 1));
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const px = X0 + i * RES, pz = Z0 + j * RES; let b = Infinity, s = 0; for (const q of LAP) { const d = (q.x - px) ** 2 + (q.z - pz) ** 2; if (d < b) { b = d; s = q.s; } } b = Math.sqrt(b);
      const h = base(px, pz), y = heightAt(s), w = widthAt(s); grid[j * (NX + 1) + i] = patio(px, pz) ? -0.4 : lerp(y - 0.4, h, smooth(clamp01((b - w - 2) / (6 + Math.abs(y - h) * 1.6))));
    }
  }
  const u = Math.min(NX - 1e-3, Math.max(0, (x - X0) / RES)), v = Math.min(NZ - 1e-3, Math.max(0, (z - Z0) / RES)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = (m: number, n: number): number => grid![(j + n) * (NX + 1) + i + m];
  return lerp(lerp(g(0, 0), g(1, 0), a), lerp(g(0, 1), g(1, 1), a), b);
}
export const GROUND = { x0: X0, z0: Z0, x1: X0 + NX * RES, z1: Z0 + NZ * RES, res: RES };

// ---------------------------------------------------------------------------------------------- the fence

/** Runs of board fence, each given by its top edge. The gaps between them are gates: hop. */
export const FENCES: Record<string, V3[]> = {
  south: [[-15, 8.5, -45], [-196, 8.5, -45], [-196, 8.5, 60], [-196, 9, 150], [-196, 12, 196], [-154, 12.5, 253], [-138, 12.5, 256], [-109, 12.5, 256], [-105.4, 12.3, 250.7]], // the last bit closes the corner behind the compost heap
  north1: [[-105, 12.2, 250], [-60, 12.2, 250]], north2: [[-45, 12.2, 250], [12, 12.2, 250]],
  north3: [[61, 12.2, 250], [100, 12.4, 250], [126, 13.4, 250], [146, 15.6, 247], [161, 17.2, 236], [167, 17.4, 220], [167, 16, 196], [167, 12, 168], [167, 9, 140], [167, 8.7, 112]],
  west: [[167, 8.7, 97], [167, 9, 70], [166, 10.5, 48], [161, 12.6, 30], [150, 14.8, 18], [137, 16.4, 14.5]],
};
const RING: [number, number][] = [...Object.values(FENCES).flat().map(([x, , z]): [number, number] => [x, z]), [137, -45]]; // the house closes it
/** On our side of the fence? */
export function inside(x: number, z: number): boolean { let yes = false; for (let i = 0, j = RING.length - 1; i < RING.length; j = i++) { const [a, b] = RING[i], [c, d] = RING[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes; } return yes; }
/** A stretch of a run, from `a` to `b` along it. */
export function stretch(run: V3[], a: number, b: number, every = 9): V3[] { const F = path(run.map((p) => ({ p })), { step: 1 }), h = F[1].s - F[0].s, n = Math.max(1, Math.round((b - a) / every)); return Array.from({ length: n + 1 }, (_, i) => { const f = F[Math.min(F.length - 1, Math.max(0, Math.round((a + ((b - a) * i) / n) / h)))]; return [f.pos.x, f.pos.y, f.pos.z] as V3; }); }
/**
 * What of the fence can be ridden. No piece is longer than 60: that is a second and a half in which one cannot steer, and after each of them comes a perch, where one chooses again.
 * The rest is a fence, and a cat who gets up there has to walk.
 */
export const RAILS = {
  heap: stretch(FENCES.north1, 0, 40), beans: stretch(FENCES.north2, 3, 57), // over the compost, behind the sunflowers
  barrow: stretch(FENCES.north3, 0, 45), corner: stretch(FENCES.north3, 70, 126), station: stretch(FENCES.north3, 150, 205), gnomes: stretch(FENCES.west, 0, 48), house: stretch(FENCES.west, 71, 98),
};
/** The landings between them: a deck on top of the fence, as wide as a table. Where the road comes close to the fence (`table`) it hangs over to the other side. */
export const PERCHES: Record<'arch' | 'table' | 'platform' | 'shelf' | 'post', { p: V3; w: number }[]> = {
  arch: Array.from({ length: 9 }, (_, i) => ({ p: [-66.5 + 3.125 * i, 12.24 + 0.004 * i * i, 250] as V3, w: 1.3 + 2.3 * smooth(clamp01(Math.min(i, 8 - i) / 2.4)) })), table: perch(FENCES.north3, 45, 70, 3.6, -1), platform: perch(FENCES.north3, 126, 150, 3.4), shelf: perch(FENCES.north3, 205, 228.6, 4), post: perch(FENCES.west, 48, 71, 4),
};
function perch(run: V3[], a: number, b: number, W: number, side = 1): { p: V3; w: number }[] {
  const F = path(run.map((p) => ({ p })), { step: 1 }), h = F[1].s - F[0].s, n = 9; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, f = F[Math.min(F.length - 1, Math.max(0, Math.round((a - 1.5 + (b - a + 2.5) * u) / h)))], w = 0.85 + (W - 0.85) * smooth(clamp01(Math.min(u * 2.8, (1 - u) * 1.9))), o = side * (w - 1); return { p: [f.pos.x - f.right.x * o, f.pos.y + 0.04 + 0.26 * u * u, f.pos.z - f.right.z * o] as V3, w }; });
}

/** The neighbours' garden, on the other side of the north fence. Flat, bright, and somebody has hoovered it. */
export const NEXT = { x0: -138, x1: 38, z0: 250, z1: 296 };
export const nextDoor = (x: number, z: number): boolean => x > NEXT.x0 && x < NEXT.x1 && z > NEXT.z0 - 4 && z < NEXT.z1;

/** A place on the garden side of a run: `d` along it, `y` below its top edge (negative = down). `rot` looks into the garden. */
export function onFence(run: V3[], d: number, y: number, out = 0.42): { at: V3; rot: number } { const F = path(run.map((p) => ({ p })), { step: 1 }), f = F[Math.min(F.length - 1, Math.round(d / (F[1].s - F[0].s)))]; return { at: [f.pos.x - f.right.x * out, f.pos.y + y, f.pos.z - f.right.z * out], rot: Math.atan2(-f.right.x, -f.right.z) / RAD }; }

// ------------------------------------------------------------------------------------- the paths of the dog and the mower

export type P2 = [number, number];
/** A path on the ground, looked up by distance. */
export function trail(points: P2[], closed = false): { len: number; at: (d: number) => { x: number; z: number; yaw: number }; where: (i: number) => number } {
  const F = path(points.map(([x, z]) => ({ p: [x, 0, z] as V3 })), { closed, step: 1 }), step = F[1].s - F[0].s, len = F[F.length - 1].s + (closed ? step : 0);
  return {
    len, at: (d) => { const u = (closed ? mod(d, len) : Math.min(len, Math.max(0, d))) / step, i = Math.min(F.length - 1, Math.floor(u)), f = F[i], g = F[closed ? (i + 1) % F.length : Math.min(F.length - 1, i + 1)], k = u - i; return { x: lerp(f.pos.x, g.pos.x, k), z: lerp(f.pos.z, g.pos.z, k), yaw: Math.atan2(lerp(f.tan.x, g.tan.x, k), lerp(f.tan.z, g.tan.z, k)) }; },
    where: (i) => { let b = Infinity, s = 0; for (const f of F) { const d = (f.pos.x - points[i][0]) ** 2 + (f.pos.z - points[i][1]) ** 2; if (d < b) { b = d; s = f.s; } } return s; },
  };
}
