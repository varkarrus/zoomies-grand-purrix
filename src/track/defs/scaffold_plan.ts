// Scaffold Scramble on squared paper: the lap as straight bits and arcs, with heights, widths and banking laid over its length.
// Everything that follows the road (decks, nets, route nodes) is cut from this one curve, so nothing can drift apart.
import { Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Frame } from '../geo.ts';

const RAD = Math.PI / 180;
interface Seg { s: number; len: number; k: number; x: number; z: number; yaw: number }
type Knot = [s: number, v: number];

export class Plan {
  /** Named places along the way, as distances. */
  readonly at: Record<string, number> = {};
  private segs: Seg[] = []; private x: number; private z: number; private yaw: number; private hs: Knot[] = [[0, 0]]; private ws: Knot[] = [[0, 7]]; private bs: Knot[] = [[0, 0]]; private slopes: number[] | null = null;
  length = 0;

  /** Starts at (x, z) heading `yaw` degrees (0 = +z, 90 = +x; growing = turning left). */
  constructor(x: number, z: number, yaw: number) { this.x = x; this.z = z; this.yaw = yaw * RAD; }

  private seg(len: number, k: number): this { const q = { s: this.length, len, k, x: this.x, z: this.z, yaw: this.yaw }; this.segs.push(q); this.length += len; const e = this.pose(this.length); this.x = e.x; this.z = e.z; this.yaw = e.yaw; return this; }
  line(len: number): this { return this.seg(len, 0); }
  /** `deg` > 0 turns left. */
  arc(R: number, deg: number): this { return this.seg(R * Math.abs(deg) * RAD, Math.sign(deg) / R); }
  /** Sideways swing: ends `ahead` further on and `left` to the side, heading as before. */
  swing(ahead: number, left: number, R: number): this {
    const side = Math.abs(left); let lo = 0, hi = Math.PI / 2; const rest = (t: number) => (side - 2 * R * (1 - Math.cos(t))) / Math.sin(t); // the straight between the two arcs, for the right sideways shift
    for (let i = 0; i < 60; i++) { const t = (lo + hi) / 2, L = rest(t); if (2 * R * Math.sin(t) + L * Math.cos(t) > ahead) lo = t; else hi = t; }
    const t = (lo + hi) / 2, L = rest(t); if (L < 0) throw new Error(`swing(${ahead}, ${left}, ${R}): too tight`); const d = (t / RAD) * Math.sign(left); return this.arc(R, d).line(L).arc(R, -d);
  }
  mark(name: string): this { this.at[name] = this.length; return this; }
  heights(k: Knot[]): this { this.hs = k; this.slopes = null; return this; }
  widths(k: Knot[]): this { this.ws = k; return this; }
  banks(k: Knot[]): this { this.bs = k; return this; }

  pose(s: number): { x: number; z: number; yaw: number } {
    let q = this.segs[0]; for (const g of this.segs) if (s >= g.s) q = g; const d = s - q.s; if (q.k === 0) return { x: q.x + Math.sin(q.yaw) * d, z: q.z + Math.cos(q.yaw) * d, yaw: q.yaw };
    const y = q.yaw + q.k * d; return { x: q.x - (Math.cos(y) - Math.cos(q.yaw)) / q.k, z: q.z + (Math.sin(y) - Math.sin(q.yaw)) / q.k, yaw: y };
  }
  /** Height at s: a cubic through the knots that never overshoots, so flat stays flat. */
  h(s: number): number {
    const K = this.hs, n = K.length; if (n < 2) return K[0][1]; if (!this.slopes) { const d = K.slice(1).map((q, i) => (q[1] - K[i][1]) / (q[0] - K[i][0])); this.slopes = K.map((_, i) => { if (i === 0) return d[0]; if (i === n - 1) return d[n - 2]; const a = d[i - 1], b = d[i]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }); }
    let i = 0; while (i < n - 2 && s > K[i + 1][0]) i++; const L = K[i + 1][0] - K[i][0], t = Math.min(1, Math.max(0, (s - K[i][0]) / L)), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * L * this.slopes[i] + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * L * this.slopes[i + 1];
  }
  private soft(K: Knot[], s: number): number { let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; if (K.length < 2) return K[0][1]; const t = Math.min(1, Math.max(0, (s - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[i][1] + (K[i + 1][1] - K[i][1]) * t * t * (3 - 2 * t); }
  w(s: number): number { return this.soft(this.ws, s); }

  frame(s: number): Frame {
    const p = this.pose(s), e = 0.4, tan = new Vector3(Math.sin(p.yaw), (this.h(s + e) - this.h(s - e)) / (2 * e), Math.cos(p.yaw)).normalize(), up = new Vector3(0, 1, 0), right = new Vector3().crossVectors(tan, up).normalize(); up.crossVectors(right, tan).normalize();
    const b = this.soft(this.bs, s) * RAD; if (b) { up.applyAxisAngle(tan, b); right.applyAxisAngle(tan, b); } return { pos: new Vector3(p.x, this.h(s), p.z), tan, up, right, s, w: this.w(s) };
  }
  frames(s0: number, s1: number, step = 1.5): Frame[] { const n = Math.max(2, Math.round((s1 - s0) / step)); return Array.from({ length: n + 1 }, (_, i) => this.frame(s0 + ((s1 - s0) * i) / n)); }
  /** A point `side` to the right of the road and `lift` above it. */
  p(s: number, side = 0, lift = 0): V3 { const f = this.frame(s); return [f.pos.x + f.right.x * side + f.up.x * lift, f.pos.y + f.right.y * side + f.up.y * lift, f.pos.z + f.right.z * side + f.up.z * lift]; }
  deg(s: number): number { return this.pose(s).yaw / RAD; }
  node(s: number, extra: Partial<RouteNode> = {}): RouteNode { return { p: this.p(s), w: this.w(s), ...extra }; }
  nodes(s0: number, s1: number, every = 9): RouteNode[] { const n = Math.max(1, Math.round((s1 - s0) / every)); return Array.from({ length: n + 1 }, (_, i) => this.node(s0 + ((s1 - s0) * i) / n)); }
}

export const LINE_X = 180, LANE_Z = -92; // the start straight runs west along the whole front of the building
/** The three sisal posts, west to east. */
export const POST_R = 8.5, POST_H = 118, P1 = -72, P2 = 0, P3 = 72;
/** Storeys: the platforms on the way up, in the order they are reached. */
export const H = { p1: 41, p3: 60, q1: 84, jib: 102.5, tip: 112.5 } as const;
export const TIP_X = -10;

/** The way up: from the finish line, round the crane, east through the tree, back west, round once more and out to the tip of the diving board. */
export function planUp(): Plan {
  const p = new Plan(LINE_X, LANE_Z, -90), { at } = p;
  p.mark('line').line(95).mark('ramp').swing(36, -9, 30).swing(36, 9, 30).line(12).mark('pool0').line(15).mark('pool1').line(71).mark('h1').arc(37, 180).mark('h1e').line(13).mark('p1a');
  p.swing(72, -36, 30).mark('p2a').swing(72, 40, 30).mark('p3a').arc(22, -180).mark('p3b');
  p.swing(72, -40, 30).mark('p2b').swing(72, 36, 30).mark('p1b').arc(34, -180).mark('jib').line(TIP_X - P1).mark('tip');
  at.cab = at.pool1 + 30; at.gap0 = at.p1a + 34; at.gap1 = at.gap0 + 12; at.gap2 = at.p2a + 39; at.gap3 = at.gap2 + 14; // where the road is missing
  return p.heights([[0, 0], [at.ramp - 6, 0], [at.ramp + 8, 0.9], [at.pool0 - 8, 11.5], [at.pool0, 12.5], [at.pool1, 11.5], [at.pool1 + 8, 12.6], [at.h1 + 6, 25.2], [at.h1e - 18, 39.6], [at.h1e - 7, H.p1], [at.p1a + 16, H.p1], [at.gap0 - 1, 43.2], [at.gap1 + 1, 43.9], [at.gap2 - 10, 57.2], [at.gap2 - 1, 58.6], [at.gap3 - 2, H.p3], [at.p3b + 3, H.p3], [at.p3b + 13, 61.4], [at.p1b - 36, 82.8], [at.p1b - 27, H.q1], [at.p1b + 11, H.q1], [at.p1b + 21, 85.4], [at.jib - 12, 100.4], [at.jib, H.jib], [at.tip, H.tip]])
    .widths([[0, 9], [at.ramp - 10, 9], [at.ramp + 20, 7.5], [at.h1e, 7.5], [at.p1a + 20, 6.2], [at.p2a - 14, 6.4], [at.p2a, 7.8], [at.p2a + 15, 7.8], [at.gap2 - 5, 5.6], [at.p3a - 14, 5.8], [at.p3a + 8, 7.5], [at.p3b, 7.5], [at.p3b + 24, 6.5], [at.p2b, 6.5], [at.p2b + 20, 5.2], [at.p1b - 16, 5.2], [at.p1b + 10, 7.5], [at.jib - 12, 7.5], [at.jib + 10, 5.6], [at.tip - 24, 5], [at.tip - 16, 4]])
    .banks([[0, 0], [at.h1 - 5, 0], [at.h1 + 25, -7], [at.h1e - 25, -7], [at.h1e, 0], [at.p3a - 6, 0], [at.p1b + 11, 0], [at.p1b + 42, 9], [at.jib - 25, 9], [at.jib, 0]]);
}
/** The landing slope: a hill of builder's sand that is quite obviously cat litter. */
export const heapY = (x: number): number => (x < 2 ? 24 - (2 - x) * 1.2 : Math.max(0, (24 * (92 - x)) / 90));
/** The way back: from the cat litter round the excavation to the finish line. */
export function planBack(): Plan {
  const p = new Plan(60, -50, 90), { at } = p;
  p.mark('land').line(28).swing(64, -30, 26).mark('pom').line(50).mark('h4').arc(36, 180).mark('h4e').line(202 - LINE_X).mark('line');
  return p.heights([[0, heapY(60)], [24, heapY(84)], [30, 0.65], [38, 0], [p.length, 0]]).widths([[0, 11], [26, 10], [50, 8.5], [at.h4e, 9], [p.length, 9]]);
}
/** The short way home, across the excavation and round the inside of the hairpin. */
export function planShort(): Plan { const p = new Plan(112, -57.5, 90), { at } = p; p.mark('mouth').line(3).swing(39, -7.5, 32).mark('out').line(42).mark('turn').arc(19.5, 180).mark('end'); return p.heights([[0, 0.06]]).widths([[0, 4.6]]); }

/** Where a path crosses the rim of a round platform. */
export function crossing(P: Plan, x: number, z: number, r: number, s0: number, s1: number): number { const out = (s: number): boolean => { const q = P.pose(s); return Math.hypot(q.x - x, q.z - z) > r; }; const was = out(s0); let s = s0; while (s < s1 && out(s) === was) s += 0.1; return s; }
