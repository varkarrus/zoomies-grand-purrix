// Quiet, Please!, part 1: the measurements of the hall, the walker that lays out the road, and the lap in numbers.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';

// ---------------------------------------------------------------------------------------------- measurements

/** Three storeys: the marble, the table tops, the gallery (with the bridge and the clock), and the tops of the shelves just below it. */
export const GAL = 26, TOPS = 24, TABLE = 8, DESK = 9;
/** Inner faces of the outer walls, the arcades at z = -NAVE and +NAVE, the bays the walls are divided into, the ceilings of the aisles. */
export const X0 = -127.5, X1 = 126.5, ZS = -78, ZN = 96, NAVE = 38, BAY = 31.75, CEIL = 76;
/** Low sun from the south-west: every shaft, patch and shadow follows from this. */
export const SUN: V3 = [-0.42, 0.55, -0.8];
export const bay = (i: number): number => X0 + BAY * (i + 0.5);
/** Two of the south windows stand open: the road leaves by one and comes back by the other. */
export const OUT = 4, IN = 6;

// ------------------------------------------------------------------------------------------------ the walker

export interface Step { p: V3; w: number }
/** Lays out a path like a turtle: so far ahead, so many degrees round a corner of such a radius. Keeps every length and radius a number one can read. */
export class Walk {
  readonly pts: Step[] = []; private marks = new Map<string, number>(); private x: number; private y: number; private z: number; private yaw: number; private w: number; length = 0;
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.yaw = (yaw * Math.PI) / 180; this.w = w; this.put(); }
  private put(): void { this.pts.push({ p: [this.x, this.y, this.z], w: this.w }); }
  private walk(len: number, turn: number, dy: number, w: number): this {
    const n = Math.max(1, Math.round(len / 3)), dw = (w - this.w) / n, d = turn ? (2 * Math.sin(Math.abs(turn) / n / 2) * len) / Math.abs(turn) : len / n;
    for (let i = 0; i < n; i++) { this.yaw -= turn / n / 2; this.x += Math.sin(this.yaw) * d; this.z += Math.cos(this.yaw) * d; this.y += dy / n; this.w += dw; this.yaw -= turn / n / 2; this.put(); } this.length += len; return this;
  }
  go(len: number, o: { dy?: number; w?: number } = {}): this { return this.walk(len, 0, o.dy ?? 0, o.w ?? this.w); }
  /** Positive degrees turn right. */
  turn(deg: number, r: number, o: { dy?: number; w?: number } = {}): this { const a = (deg * Math.PI) / 180; return this.walk(Math.abs(a) * r, a, o.dy ?? 0, o.w ?? this.w); }
  /** Remembers this spot, for pieces of the building and for the places where other ways branch off. */
  mark(name: string): this { this.marks.set(name, this.pts.length - 1); return this; }
  at(name: string): V3 { return this.pts[this.marks.get(name)!].p; }
  part(a: string, b: string, w?: number): Step[] { return this.pts.slice(this.marks.get(a)!, this.marks.get(b)! + 1).map((q) => ({ p: q.p, w: w ?? q.w })); }
  /** Rounds off the edges of every slope, so that nobody is thrown off the top of a ramp by accident. */
  soften(reach = 6): this { const y = this.pts.map((q) => q.p[1]), k = Math.round(reach / 3), n = y.length; this.pts.forEach((q, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k); j++) { s += y[j]; c++; } if (i >= k && i < n - k) q.p[1] = s / c; }); return this; }
  /** The racing line, with the marks as tags. */
  nodes(k: TrackKit, every = 6): RouteNode[] {
    const N = k.curve(this.pts).nodes(every); for (const [tag, i] of this.marks) { const [x, y, z] = this.pts[i].p; let b = 0, d = Infinity; N.forEach((q, j) => { const e = (q.p[0] - x) ** 2 + (q.p[1] - y) ** 2 + (q.p[2] - z) ** 2; if (e < d && !q.tag) { d = e; b = j; } }); N[b].tag = tag; } return N;
  }
}

// ----------------------------------------------------------------------------------------- the lap in numbers

/** From the start line round the globe, through the stacks, up the spiral, across the bridge, out of a window and in again, through the clock and down the stairs. */
export const UP = new Walk([-45, 0, 0], 90, 9).mark('line')
  .go(12).mark('desk').go(115).mark('globe').turn(95, 36.25, { w: 7 }).mark('mice').turn(50, 36.25, { w: 6.4 }).mark('spines').turn(35, 36.25, { w: 6 }).mark('stacks')
  .go(28.41, { w: 6.5 }).mark('drawers').go(9).mark('gap').turn(50, 25).go(8.67).turn(-50, 25, { w: 5.8 }).mark('canyon').go(55.73, { w: 6 })
  .mark('foot').go(10, { dy: 2.5 }).turn(-245, 20, { dy: TOPS - 2.5 }).turn(-25, 20).mark('top')
  .go(16, { dy: GAL - TOPS }).mark('bridge').go(6, { w: 6.5 }).mark('arm').go(14).mark('merge').go(68).mark('gallery').turn(90, 26)
  .go(3).mark('out').turn(-50, 26, { w: 5 }).go(8.83).turn(50, 34, { w: 5 }).mark('ledge').go(21.24).mark('ledge2').turn(50, 26, { w: 5.6 }).go(8.83).turn(-50, 34).mark('in').go(17.94, { w: 6.5 })
  .mark('door').go(41.5, { w: 6 }).mark('wheel').turn(135, 31).mark('spring').turn(45, 31).mark('wheel2').go(41.5, { w: 7 }).mark('front')
  .go(12.5, { w: 8 }).mark('landing').turn(70.6, 41.9, { dy: -7.5, w: 6.6 }).turn(-70.6, 41.9, { dy: -7.5 }).mark('half').go(4).mark('edge').soften();
/** The reading table; then round the bust and home. */
export const TOP = new Walk([12, TABLE, -56], -90, 7).mark('table').go(22).mark('lamps').go(42).mark('tableEnd');
export const HOME = new Walk([-80, 0, -56], -90, 8).mark('floor').go(8).mark('bust').turn(-50, 28).mark('bend').turn(-130, 28).mark('home').go(43, { w: 9 });
/** The gangway from the bridge to the chandelier, and where that hangs when it is at rest. */
export const ARM = new Walk([-43, GAL, 44], 180, 4).mark('arm').turn(53, 22, { w: 3.6 }).go(9.4).mark('tip').go(2.4).mark('end');
export const LUSTRE: V3 = [0, GAL + 0.5, 3], LR = 17;
