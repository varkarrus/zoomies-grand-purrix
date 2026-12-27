// Going Up on squared paper: the front's own curve read from the far end, and the few new curves that leave it.
import type { V3 } from '../../core/types.ts';
import type { Frame } from '../geo.ts';
import { H, LANE_Z, Plan, TIP_X } from './scaffold_plan.ts';

/** A plan driven the other way: s = 0 is its end, right is what used to be left. Decks, paint, signs and nodes made from it point along the new direction. */
export class Turned extends Plan {
  private src: Plan; private lift: number;
  /** `lift`: that much higher, for paint that has to lie on top of other paint. */
  constructor(src: Plan, lift = 0) { super(0, 0, 0); this.src = src; this.lift = lift; this.length = src.length; for (const n of Object.keys(src.at)) this.at[n] = src.length - src.at[n]; }
  pose(s: number): { x: number; z: number; yaw: number } { const p = this.src.pose(this.length - s); return { x: p.x, z: p.z, yaw: p.yaw + Math.PI }; }
  h(s: number): number { return this.src.h(this.length - s) + this.lift; }
  w(s: number): number { return this.src.w(this.length - s); }
  frame(s: number): Frame { const f = this.src.frame(this.length - s); f.tan.negate(); f.right.negate(); f.pos.y += this.lift; return { ...f, s }; }
}

/** The lift: its floor, its walls, and how high it goes. The yard's sand has been levelled for it. */
export const LIFT = { x0: 12, x1: 32, z: -51.6, half: 8, y: 16, top: 116.4, park: -72 } as const;
/** The scratching post beside it, for the impatient. */
export const POST = { x: 12, z: -37.3, w: 9 } as const;
/** The way off the lift: from its sill to the end of the diving board. */
export const SILL = 116;
export const sillY = (x: number): number => H.tip + ((x - TIP_X) * (SILL - H.tip)) / (LIFT.x0 - TIP_X);

/** The hill of litter, levelled to a loading ramp and a yard on top. */
export const heapB = (x: number, z: number): number => {
  const up = x > 50 ? (92 - x) * 0.381 : x < 7 ? 16 - (7 - x) * 1.3 : 16, side = Math.max(0, Math.abs(z + 48) - 16);
  return Math.max(-0.5, Math.min(16, Math.max(0, up)) - side * 1.9 + (side > 1 ? Math.sin(x * 0.7) * Math.cos(z * 0.9) * 0.5 : 0) - 0.02);
};

/** The last stretch: down over the fresh foundations in a trough of cement, with a leap in the middle. */
export function planSlide(y0: number): Plan {
  const p = new Plan(-85, LANE_Z, 90), { at } = p;
  p.line(8).swing(40, -8, 28).swing(46, 14, 28).line(5).mark('lip').line(15).mark('far').line(6).swing(38, -6, 30).mark('flat').line(12).mark('end');
  return p.heights([[0, y0], [10, y0 - 1], [at.lip - 8, 11.2], [at.lip, 11.6], [at.far, 7.4], [at.flat - 4, 0.9], [at.end, 0]]).widths([[0, 7.5], [20, 6.8], [at.lip, 6.8], [at.far, 7.6], [at.flat, 8], [at.end, 9]]);
}
/** The chute straight through the tree, from storey 3 to storey 1. */
export function planTrough(): Plan {
  const p = new Plan(57, -21.6, -90); p.line(9).swing(44, -4.6, 26).swing(48, 8.2, 26).line(12).mark('end');
  return p.heights([[0, H.p3 + 0.06], [6, H.p3 + 0.06], [16, 58], [p.length - 20, 42.6], [p.length - 11, H.p1 + 0.06], [p.length, H.p1 + 0.06]]).widths([[0, 4.6]]);
}
/** The chute inside the corner with the tarpaulins, from the crane's arm to storey 2. */
export function planDrop(y0: number): Plan {
  const p = new Plan(-27, -42.6, -90); p.line(12).arc(24, 35).line(31).arc(20, 80).mark('end');
  return p.heights([[0, y0], [11, y0 - 1.8], [20, y0 - 4.6], [p.length - 29, H.q1 + 2.6], [p.length - 20, H.q1 + 0.06], [p.length, H.q1 + 0.06]]).widths([[0, 3.6]]);
}
/** The chute inside the crane's corner, from storey 1 to the cement. */
export function planInner(y1: number): Plan {
  const p = new Plan(-59, -20, -90); p.swing(17, -4.4, 15).line(1).mark('rim').arc(17, -180).line(4).swing(52, 28, 24).mark('end');
  return p.heights([[0, H.p1 + 0.06], [p.at.rim - 1, H.p1 + 0.06], [p.at.rim + 10, 37], [p.at.rim + 26, 30.6], [p.at.rim + 66, 23.6], [p.length - 14, y1 + 1.6], [p.length, y1 + 0.06]]).widths([[0, 3.8]]);
}

/** On the last lap the finished tree has its toy: five mice on elastic from the crane's arm, going round and round. One passes storey 1 every `every` seconds, takes a cat across the whole corner and lets go over the cement. */
export const MICE = { n: 5, every: 0.9, over: 1.8, pivot: [-50, 101, -59] as V3, from: [-64.6, 42.4, -29] as V3, to: [-31, 18.6, -84] as V3, ready: 4 } as const;
const bend = (a: V3, m: V3, b: V3, u: number): V3 => [0, 1, 2].map((i) => a[i] * (1 - u) ** 2 + 2 * m[i] * u * (1 - u) + b[i] * u * u) as V3;
/** Where a mouse is and which way it looks (degrees), `u` seconds after it has left storey 1. The way back is quicker, higher up and tail first. */
export function mouseAt(u: number): { p: V3; yaw: number } {
  const { over, from, to } = MICE, rest = MICE.n * MICE.every - over; if (u < over) { const t = u / over, q = 0.3 * t + 0.7 * t * t; return { p: bend(from, [-64.6, 27, -72], to, q), yaw: 180 - 65 * q }; }
  const t = (u - over) / rest, q = t * t * (3 - 2 * t); return { p: bend(to, [-66, 74, -76], from, q), yaw: 115 + 65 * q };
}
