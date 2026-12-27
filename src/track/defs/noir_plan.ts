// Raining Cats, part 1: the plan. The clocks of the weather, the lap in numbers, every place. Everybody else reads their measurements here.
// +x is east, -z is north. The lap runs clockwise: Main Street east and south, Gutter Lane west, the alley and the roofs north, down the neon arrow and through the club back to the line.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';

export const RAD = Math.PI / 180;

// ---------------------------------------------------------------------------------------------------- weather

/** The clock of this class: everything the weather does takes as long as the cats do. */
const hour = (t: number, c: MotionContext): number => t * (c.pace ?? 1);
/** Seconds of the final lap in the same measure, or -1. */
export const late = (c: MotionContext): number => (c.finalT < 0 ? -1 : c.finalT * (c.pace ?? 1));
/** How hard it rains: 0 = drizzle (lap one), 1 = cats and dogs (from lap two on). */
export const rain = (t: number, c: MotionContext): number => Math.max(ease(24, 40, hour(t, c)), ease(0, 2, late(c)));
/** The last lap: 0 .. 1 within a few seconds. */
export const storm = (_t: number, c: MotionContext): number => ease(0, 4, late(c));
/** Water in the basin behind the gate: a puddle, then up and up, and at the brim when the last lap begins. It never waits for anybody. */
export const BRIM = -0.4, FLOOR = -9;
export const basin = (t: number, c: MotionContext): number => { const h = hour(t, c), y = -8 + 4.4 * ease(16, 36, h) + 2.4 * ease(38, 56, h); return y + (BRIM - y) * ease(0, 1.6, late(c)); };
/** The gate: 0 = shut (into the lane), 1 = pushed open (out onto the water). The water does it, all at once. */
export const gate = (_t: number, c: MotionContext): number => { const x = Math.max(0, Math.min(1, late(c) / 1.1)); return x * x * (3 - 2 * x); };
/** Water in the lane once everybody has had time to get out: the wave has long gone by when it comes up to the kerb. */
export const drowned = (_t: number, c: MotionContext): number => -14 + 14.2 * ease(16, 30, late(c));

// ------------------------------------------------------------------------------------------------- the walker

export interface Step { p: V3; w: number }
/** Lays out a path the way one would walk it: so far ahead, so many degrees round a bend of such a radius (+ = to the right). */
export class Walk {
  readonly pts: Step[] = []; private tags = new Map<string, number>(); private x: number; private y: number; private z: number; private a: number; private w: number;
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.a = yaw * RAD; this.w = w; this.put(); }
  private put(): void { this.pts.push({ p: [this.x, this.y, this.z], w: this.w }); }
  private walk(len: number, bend: number, dy: number, w: number): this {
    const n = Math.max(1, Math.round(len / 3)), dw = (w - this.w) / n, d = bend ? (2 * Math.sin(Math.abs(bend) / n / 2) * len) / Math.abs(bend) : len / n;
    for (let i = 0; i < n; i++) { this.a -= bend / n / 2; this.x += Math.sin(this.a) * d; this.z += Math.cos(this.a) * d; this.y += dy / n; this.w += dw; this.a -= bend / n / 2; this.put(); }
    return this;
  }
  go(len: number, o: { dy?: number; w?: number } = {}): this { return this.walk(len, 0, o.dy ?? 0, o.w ?? this.w); }
  turn(deg: number, r: number, o: { dy?: number; w?: number } = {}): this { return this.walk(Math.abs(deg) * RAD * r, deg * RAD, o.dy ?? 0, o.w ?? this.w); }
  mark(name: string): this { this.tags.set(name, this.pts.length - 1); return this; }
  at(name: string): V3 { return this.pts[this.tags.get(name)!].p; }
  /** The piece between two marks, wider or narrower and higher or lower if wanted. */
  part(a: string, b: string, o: { w?: number; dy?: number } = {}): Step[] { return this.pts.slice(this.tags.get(a)!, this.tags.get(b)! + 1).map((q) => ({ p: [q.p[0], q.p[1] + (o.dy ?? 0), q.p[2]], w: o.w ?? q.w })); }
  /** Rounds off the tops and feet of the slopes: nobody shall take off by accident. */
  soften(reach = 6): this { const y = this.pts.map((q) => q.p[1]), k = Math.round(reach / 3), n = y.length; this.pts.forEach((q, i) => { if (i < k || i >= n - k) return; let s = 0; for (let j = i - k; j <= i + k; j++) s += y[j]; q.p[1] = s / (2 * k + 1); }); return this; }
  /** The racing line, narrower than the paving by `edge`, with the marks as tags. */
  nodes(k: TrackKit, every = 9, edge = 1.2): RouteNode[] {
    const N = k.curve(this.pts).nodes(every); for (const q of N) q.w = (q.w ?? 8) - edge;
    for (const [tag, i] of this.tags) { const [x, y, z] = this.pts[i].p; let b = 0, d = Infinity; N.forEach((q, j) => { const e = (q.p[0] - x) ** 2 + (q.p[1] - y) ** 2 + (q.p[2] - z) ** 2; if (e < d && !q.tag) { d = e; b = j; } }); N[b].tag = tag; }
    return N;
  }
}
/** Places `d` to the left (+) or right (-) of a path, every so many of its steps. */
export function beside(P: readonly Step[], d: number, every = 1, from = 0): { at: V3; yaw: number }[] {
  return P.flatMap((q, i) => { if (i < from || (i - from) % every) return []; const a = P[Math.max(0, i - 1)].p, b = P[Math.min(P.length - 1, i + 1)].p, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [{ at: [q.p[0] + ((b[2] - a[2]) / l) * d, q.p[1], q.p[2] - ((b[0] - a[0]) / l) * d] as V3, yaw: Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD }]; });
}

// ------------------------------------------------------------------------------------------ the lap in numbers

/** The street door of the club, and the finish line in front of it. */
export const DOOR: V3 = [88, 4, -122], LINE: V3 = [118, 4, -122];
/** Out of the club, along Main Street, round the corner by the pictures, over the crossing, down to the gate. */
export const STREET = new Walk(DOOR, 90, 8).go(30).mark('line').go(58).mark('corner').turn(90, 36).mark('south').go(24).mark('crossing').go(28, { dy: -1 }).turn(-22, 60, { dy: -0.5 }).turn(22, 60, { dy: -0.5 }).go(10, { dy: -1 }).mark('gate').soften();
export const GATE = STREET.at('gate');
/** Gutter Lane: round the corner and down, past the fish market, under the railway, and up again at the far end. */
export const LANE = new Walk(GATE, 0, 8).go(8).mark('mouth').turn(60, 30).turn(30, 30, { dy: -2 }).go(34, { dy: -8.6 }).mark('low').go(14).mark('market').turn(32, 46).turn(-64, 46).turn(32, 46).mark('fish').go(36).mark('arch').go(14).turn(-18, 60).turn(18, 60).go(34).mark('rise').go(52, { dy: 11.5 }).turn(90, 34, { dy: 0.1 }).mark('top').soften();
export const TOP = LANE.at('top');
/** Over the water: a stone quay, then whatever floats, then a slipway up to the same alley. */
export const QUAY = new Walk(GATE, 0, 8).go(45).mark('quay').turn(45, 36).go(6).mark('edge');
export const EDGE = QUAY.at('edge');
export const SLIP: V3 = [-96, -1.6, 128];
export const AFLOAT = new Walk(EDGE, -45, 7.5).mark('edge').turn(45, 110).go(EDGE[0] - 110 * Math.SQRT1_2 - SLIP[0]).mark('slip');
export const HARD = new Walk(SLIP, -90, 9).go(24, { dy: 3.2 }).go(12).mark('hard').turn(90, SLIP[0] - 36 - TOP[0]).go(20, { dy: 0.4 }).mark('sandbags').go(40, { w: 8 }).mark('top');

/** The alley, the wall of the rope merchant, his roof, and the yard one leaps over. */
export const ALLEY = new Walk(TOP, 180, 7.5).mark('alley').go(38, { dy: 1.5 }).mark('foot');
export const ROPE = { z: TOP[2] - 47, top: 17, back: TOP[2] - 81, x: TOP[0] } as const;
/** The fire escape: two flights with a bend between them. It begins so much lower than the roof that one also gets there by forgetting to jump. Then the highest roof, and the leap. */
export const FLIGHT = new Walk([ROPE.x, ROPE.top - 3.4, ROPE.back - 11], 180, 7).mark('bell').go(8, { dy: 0.4 }).go(35, { dy: 15 }).turn(90, 30, { dy: 3.5, w: 7.5 }).mark('landing').go(32, { dy: 11.5 }).mark('roofs').go(26).mark('leap').soften();
export const LEAP = FLIGHT.at('leap');
/** The roof across the street, nine lower; the arrow of red light that hangs from it; and the club it points into. */
export const NEXT = { x0: LEAP[0] + 26, x1: LEAP[0] + 46, y: LEAP[1] - 9, z: LEAP[2] } as const;
const S = Math.acos(1 - (DOOR[2] - NEXT.z) / 104) / RAD;
export const ARROW = new Walk([NEXT.x1, NEXT.y, NEXT.z], 90, 7).mark('tail').go(5).turn(S, 52, { dy: -11 }).turn(-S, 52, { dy: -11 }).mark('head').go(10, { dy: -4 }).mark('in').soften();
export const IN = ARROW.at('in');
/** Through the club: over the keys, past the band, down to the door and out into the rain. */
export const CLUB = new Walk(IN, 90, 7.5).mark('in').go(10).mark('keys').go(30, { dy: -2 }).mark('band').go(DOOR[0] - IN[0] - 40, { dy: DOOR[1] - IN[1] + 2 }).mark('out').soften();
/** The yard behind the kitchen: whoever does not make the leap comes down here, and goes in through the back door like the fish. */
export const YARD = new Walk([LEAP[0] + 13, 22, LEAP[2] - 4], 128, 6).mark('yard').go(16, { dy: -1 }).turn(38, 26).mark('bins').go(22, { dy: -6 }).go(47, { dy: -6, w: 5 }).mark('kitchen').go(8).turn(60, 20, { dy: -1 }).go(14, { dy: -1 }).mark('pass').soften();
/** Between the walls: a slot in the row of houses, up which one kicks from side to side; then the clothes line over the roofs. */
export const SLOT = { x0: TOP[0] + 17, x1: TOP[0] + 23.4, z: TOP[2] - 34, y: 3.5, top: 36.5 } as const;
export const LINE_A: V3 = [SLOT.x1 + 15.4, SLOT.top + 1.1, SLOT.z - 12.6], LINE_B: V3 = [NEXT.x0 + 5, NEXT.y + 2.4, NEXT.z + 3.5];
/** All of it: at the end it bends towards the neon sign, so that nobody is thrown past it. */
export const WASHING: V3[] = [LINE_A, [(LINE_A[0] + LINE_B[0]) / 2 - 4, (LINE_A[1] + LINE_B[1]) / 2 - 3.6, (LINE_A[2] + LINE_B[2]) / 2 + 6], [NEXT.x0 - 10, NEXT.y + 2, NEXT.z + 15], LINE_B];
