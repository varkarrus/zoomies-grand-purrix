// 3:00 AM, the numbers: where everything is, and the line through it. No shapes here.
import { Euler, Matrix4, Vector3 } from 'three';
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';

const RAD = Math.PI / 180;
export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const ease = (x: number): number => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** Smooth curve through [x, y] keys, flat at every key. */
export const keys = (K: [number, number][], x: number): number => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return mix(K[i - 1][1], K[i][1], ease((x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
/** Straight lines through [x, y] keys. */
export const line = (K: [number, number][], x: number): number => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return mix(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };

/** Rotation (degrees, as the kit wants it) that lays the local x, y and z axes along these directions. */
export function basis(x: V3, y: V3, z: V3): V3 { const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); return [e.x / RAD, e.y / RAD, e.z / RAD]; }
/** Rotation for something that looks along `z` and stands on `y`. */
export function facing(z: V3, y: V3): V3 { const Z = new Vector3(...z).normalize(), X = new Vector3(...y).cross(Z).normalize(), Y = Z.clone().cross(X); return basis([X.x, X.y, X.z], [Y.x, Y.y, Y.z], [Z.x, Z.y, Z.z]); }

/** 0 = the kitchen is whole, 1 = it is not. It comes apart right after GO (`delay` later for this piece) and drifts together again on the last lap. */
export const apart = (t: number, c: MotionContext, delay = 0, dur = 2.6): number => { const x = clamp01((t - 0.35 - delay) / dur); return x * x * (1.6 - 0.6 * x) * (c.finalT < 0 ? 1 : 1 - ease((c.finalT - 0.5 - delay * 1.5) / 8)); };
/** 0 before the last lap, 1 when it has settled in. */
export const dawn = (c: MotionContext, from = 0, dur = 8): number => (c.finalT < 0 ? 0 : ease((c.finalT - from) / dur));

export interface Spot { p: V3; w: number; yaw: number; s: number; up?: V3 }

/** Draws the lap on the floor plan: yaw 0 = +z, 90 = +x; a positive turn goes left. */
export class Pen {
  x: number; y: number; z: number; yaw: number; w: number; s = 0; readonly spots: Spot[] = [];
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.yaw = yaw; this.w = w; this.mark(); }
  private mark(): void { this.spots.push({ p: [this.x, this.y, this.z], w: this.w, yaw: this.yaw, s: this.s }); }
  /** Straight on for `L`, to height `y`, to half-width `w`. */
  go(L: number, y = this.y, w = this.w, every = 8): this { const n = Math.max(1, Math.round(L / every)), y0 = this.y, w0 = this.w, x0 = this.x, z0 = this.z, s0 = this.s, a = this.yaw * RAD; for (let i = 1; i <= n; i++) { const k = i / n; this.x = x0 + Math.sin(a) * L * k; this.z = z0 + Math.cos(a) * L * k; this.y = mix(y0, y, k); this.w = mix(w0, w, k); this.s = s0 + L * k; this.mark(); } return this; }
  /** Round a bend of radius `R` by `deg` (left positive). */
  turn(R: number, deg: number, y = this.y, w = this.w, every = 8): this {
    const d = Math.sign(deg), L = Math.abs(deg) * RAD * R, n = Math.max(2, Math.round(L / every)), y0 = this.y, w0 = this.w, a0 = this.yaw, s0 = this.s, cx = this.x + d * R * Math.cos(a0 * RAD), cz = this.z - d * R * Math.sin(a0 * RAD);
    for (let i = 1; i <= n; i++) { const k = i / n, a = (a0 + deg * k) * RAD; this.x = cx - d * R * Math.cos(a); this.z = cz + d * R * Math.sin(a); this.yaw = a0 + deg * k; this.y = mix(y0, y, k); this.w = mix(w0, w, k); this.s = s0 + L * k; this.mark(); } return this;
  }
}
export const node = (p: V3, w: number, x: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...x });
export const nodesOf = (S: Spot[], x: Partial<RouteNode> = {}): RouteNode[] => S.map((q) => ({ p: q.p, w: q.w, ...(q.up ? { up: q.up } : {}), ...x }));

// ---------------------------------------------------------------------------------------------------------------- 1. the kitchen, as we knew it
export const KITCHEN: [V3, number][] = [[[-45, 0, -78], 9], [[-10, 0, -78], 9], [[30, 0, -78], 9], [[66, 0, -77.8], 9], [[85, 0, -74], 8], [[98, 0, -62], 7], [[103, 0, -44], 6.5]];
/** The floor comes in squares of 7. It stops at EDGE beyond the first corner, and at SIDE all along the start straight. */
export const EDGE = -21, SIDE = -56;

// ---------------------------------------------------------------------------------------------------------------- 2. squares
/** Two plates of 3 x 4 and 3 x 3 squares between the kitchen and the hallway: middle of the top, size, tilt. */
export const PLATES = [{ at: [106.4, 1.5, 1.5] as V3, w: 21, l: 28, rot: [-3, 0, -3] as V3 }, { at: [111, 3.8, 34.5] as V3, w: 21, l: 21, rot: [-1.2, 0, 0] as V3 }];

// ---------------------------------------------------------------------------------------------------------------- 3. the hallway with no end
export const HALL = { at: [112, 4, 44] as V3, half: 9.5, cove: 2.5, end: 20 };
export const hallPen = (): Pen => new Pen(HALL.at, 0, 6.5).go(12, 5.4).turn(40, 30, 7.6).turn(40, -120, 18.4).go(18, HALL.end);
/** How far the corridor has rolled over (degrees, clockwise seen from behind) after `s` units. */
export const hallRoll = (s: number): number => keys([[0, 0], [40, 0], [64, 90], [89, 90], [114, 180], [300, 180]], s);

// ---------------------------------------------------------------------------------------------------------------- 4. the fridge
export const FRIDGE = { y: 20, z: 136, x0: 42, x1: -45, lip: -47, half: 20, top: 74, gallery: 30, eye: 35.5 };

// ---------------------------------------------------------------------------------------------------------------- 5. the clock
export const DIAL = { c: [-90, 12, 164] as V3, R: 28, inner: 19.5, outer: 39, hub: 9.5, from: -38, to: 282 };
/** The outer edge of the dial. At VI, where the tail is fixed, it is broad enough to come off the hour hand at full speed. */
export const brim = (a: number): number => DIAL.outer + 11 * ease(1 - Math.abs(a - 184) / 50);
/** A point of the dial: `a` degrees from XII, counted the way we run (XII 0, IX 90, VI 180, III 270). */
export const dial = (a: number, r = DIAL.R, y = 0): V3 => [DIAL.c[0] - Math.sin(a * RAD) * r, DIAL.c[1] + y, DIAL.c[2] - Math.cos(a * RAD) * r];
/** The numerals that are still standing. The II is not. */
export const HOURS: [number, string][] = [[0, 'XII'], [30, 'XI'], [60, 'X'], [90, 'IX'], [120, 'VIII'], [150, 'VII'], [180, 'VI'], [210, 'V'], [240, 'IV'], [270, 'III'], [330, 'I']];
/** A collar bell, much too large, under the jump from the fridge to the clock. The road runs through it; whoever falls short bounces off it. */
export const BELL = { at: [-56.6, 4, 135] as V3, r: 11.8 };

// ---------------------------------------------------------------------------------------------------------------- 6. sideways
/** The island floats on its side: its top faces west (-x), its cupboard doors face the sky. We enter at its x = 5 and run toward its x = -85. */
const TILT = 6 * RAD, S6 = Math.sin(TILT), C6 = Math.cos(TILT);
export const ISLAND = { at: [-48, -0.4, 81.6] as V3, rot: basis([0, -S6, C6], [-1, 0, 0], [0, -C6, -S6]) };
export const onIsland = (x: number, y: number, z: number): V3 => [ISLAND.at[0] - y, ISLAND.at[1] - x * S6 - z * C6, ISLAND.at[2] + x * C6 - z * S6];
const islandUp = (a: number): V3 => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [-c, s * C6, s * S6]; }; // 0 = standing on the worktop, 90 = on the doors
/** The way over the island in its own coordinates: along the rug, then over the front edge, round a towel of radius 5, onto the doors. */
const EDGE_R = 5, OVER = 1.72, CY = 9 + OVER - EDGE_R, CZ = -24.25 - OVER + EDGE_R;
export function islandSpot(x: number, a = keys([[-70, 90], [-42, 0]], x), flat = -42, middle = -8): { p: V3; up: V3 } { // `a` = how far over the edge it is there; from `flat` on it lies on the worktop, from `middle` on in its middle
  const ry = CY + EDGE_R * Math.cos(a * RAD), rz = CZ - EDGE_R * Math.sin(a * RAD), k = ease((x - middle) / (flat - middle));
  const y = x > flat ? mix(9.08, CY + EDGE_R, ease((x - flat - 10) / -10)) : ry, z = x > flat ? mix(-14.2, CZ, k) : rz;
  return { p: onIsland(x, y, z), up: islandUp(a) };
}
/** From the clock to the toaster: under the bell, up on edge, along the island, over its edge. Points for a road that is sticky from z 116 on. */
export const LINE_X = -57;
export const outPts = (): { p: V3; w: number; up?: V3 }[] => ([[165.4, 12.1, 6, 5.3], [156.6, 12.1, 6, 4.2], [149.5, 10.3, 6, 2.5], [142, 7.4, 5.8, 0.7], [134, 5.8, 5.6, 0], [126, 5.6, 5.8, 0], [118, 6.6, 6, 0]]).map(([z, y, w, x]) => ({ p: [LINE_X - x, y, z] as V3, w }));
export const twistPts = (): { p: V3; w: number; up: V3 }[] => {
  const o: { p: V3; w: number; up: V3 }[] = [], end = islandSpot(5), n = 8;
  for (let i = 0; i <= n; i++) { const k = i / n, a = 90 * ease(k) * RAD, z = mix(118, end.p[2], k); o.push({ p: [LINE_X, mix(6.6, end.p[1], k * k * (2 - k)), z], w: 6, up: [-Math.sin(a), Math.cos(a), 0] }); } return o;
};
export const islandPts = (from: number, to: number, every = 4, w = 5.4): { p: V3; w: number; up: V3 }[] => { const n = Math.max(1, Math.round((from - to) / every)); return Array.from({ length: n + 1 }, (_, i) => ({ ...islandSpot(mix(from, to, i / n)), w })); };
/** The toaster. Its slots are the muzzle; TOAST.path is where it sends you, TOAST.from how it gets there if you drop in from above. */
export const TOAST = { at: [-53.5, 33.6, -19.5] as V3, l: 22, w: 15, path: [[-53.5, 34, -19.5], [-55.2, 45.5, -20], [-62, 51.6, -17.4], [-73, 48, -13], [-84, 37.6, -9.8], [-94, 26.8, -9]] as V3[], time: 1.5, from: [[-53.5, 47, -17], [-57, 50.4, -18], [-64, 51.4, -16.6]] as V3[] };
/** A flight that leaves `p` the way `u` points and arrives at `q` the way `v` points (their lengths: how long it keeps to it), without the first `skip` of its `n` points: whoever comes from somewhere beside `p` is led in gently. */
export const flight = (p: V3, u: V3, q: V3, v: V3, skip = 2, n = 10): V3[] => Array.from({ length: n - skip }, (_, i): V3 => { const t = (i + skip + 1) / n, s = 1 - t, a = 3 * s * s * t, b = 3 * s * t * t; return [0, 1, 2].map((j) => p[j] * (s ** 3 + a) + u[j] * a + q[j] * (t ** 3 + b) - v[j] * b) as V3; });
/** Up, `a` degrees into a roll that begins with up = `from` * y, over the left (1) or the right (-1) shoulder of whoever flies along `t`. */
export const rolled = (t: V3, from: 1 | -1, side: 1 | -1, a: number): V3 => { const s = (Math.sin(a * RAD) * side) / Math.hypot(t[0], t[2]); return [s * t[2], from * Math.cos(a * RAD), -s * t[0]]; };
/** Off the end of the worktop overhead: down in a bend to the left, over the left shoulder, and onto the bed as steeply as everybody else: whoever comes in flatter is too fast for the pillow and flies over it against the head of the bed. */
export const TUMBLE = { from: [-58.7, 54, 11.6] as V3, path: flight([-58.7, 54, 11.6], [2.9, -1.6, -15.6], [-94, 26.8, -9], [-9, -12.5, 0.5]), time: 1.45 };
/** The bed it sends you to, on the way to the food bowl: middle of the mattress' foot end. The Human lies along -x under the blanket. */
export const BED = { at: [-73, 21, -9] as V3, long: 50, half: 16 };

// ---------------------------------------------------------------------------------------------------------------- 7. the cupboard
export const BOWL = { at: [-152, 22, -9] as V3, r: 17 };
/** How far the kibble has been carried out of the bowl and over the cupboard's floor. Low: at 200 cc every hump is a ramp. */
export const SPILL: [number, number][] = [[170.4, 23.5], [173.4, 23.5], [179, 22.9], [187, 21.9]];
export const cupPen = (): Pen => { const P = new Pen([-150, 22.8, -9], -90, 8).go(20, 23.5, 8).go(4, 23.4, 7).turn(22, -90, 22, 7).go(34, 22, 7); for (const q of P.spots) if (q.s > 18) q.p[1] = Math.max(22, line(SPILL, -q.p[0])); return P; };

// ---------------------------------------------------------------------------------------------------------------- 8. the sink
/** The whirl begins where the cupboard ends and goes 270 degrees round to the left. */
export const SINK = { r0: 46, r1: 20.5, y0: 19.5, y1: -12 };
export const sinkAt = (): { x: number; z: number; from: Spot } => { const S = cupPen().spots, e = S[S.length - 1]; return { x: e.p[0] - SINK.r0, z: e.p[2] - 28, from: e }; };
export const whirl = (k: number): { p: V3; r: number } => { const c = sinkAt(), a = k * 270 * RAD, r = mix(SINK.r0, SINK.r1, ease(k)), y = mix(SINK.y0, SINK.y1, k); return { p: [c.x + Math.cos(a) * r, y, c.z - Math.sin(a) * r], r }; };
export const sinkPts = (): { p: V3; w: number; bank: number }[] => {
  const c = sinkAt(), e = c.from, o: { p: V3; w: number; bank: number }[] = [0, 8, 17].map((d) => ({ p: [e.p[0], mix(e.p[1], SINK.y0, d / 28), e.p[2] - d] as V3, w: 7, bank: 0 }));
  for (let i = 0; i <= 24; i++) { const k = i / 24; o.push({ p: whirl(k).p, w: 7, bank: -20 * Math.sin(Math.PI * clamp01(k * 1.02)) ** 0.7 }); } return o;
};
/** The waste pipe, home. */
export const PIPE = { end: -176, y: -0.4 };
export const pipePts = (): { p: V3; w: number }[] => { const e = whirl(1).p; return [0, 0.25, 0.5, 0.75, 1].map((k) => ({ p: [mix(e[0], PIPE.end, k), mix(e[1], PIPE.y, k < 0.12 ? k * 0.5 : k), mix(e[2], -78, ease(k))] as V3, w: 6 })); };
