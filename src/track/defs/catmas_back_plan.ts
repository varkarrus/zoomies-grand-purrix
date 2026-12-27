// BOXING DAY, part 1: every measurement that the front does not have. Axes and compass as in catmas_plan.ts.
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { BLANKET, CUSHIONS, FALL, garland, HEARTH, LANE, LIDS, MANTEL, RAD, SCARF, SETTLE, SKIS, SLIDE, SOFA, T, TABLE, trunkR, type Pt } from './catmas_plan.ts';

export const pt = (x: number, y: number, z: number, w = 8): Pt => ({ p: [x, y, z], w });
export const back = (P: Pt[]): Pt[] => [...P].reverse();
const smooth = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------------------------------------- the main road

/** Boxes in front of the sofa: a flap to run up, lids, and a leap onto the cushions. */
export const PORCH = { x0: -71, x1: -97, y: 6.6, end: SOFA.x1, z: -62, w: 9 };
/** The same from the rails up to the coffee table, a box pushed under its edge. */
export const DOCK = { x0: 40, x1: 10, y: 6.6, end: TABLE.x1, z: -15.4, w: 6.5 };
export const TOP: Pt[] = [pt(-0.6, 13, -15.2, 6.4), pt(-10, 13, -13, 7), pt(-22, 13, -6, 8), pt(-36, 13, 3.4, 8), pt(-50, 13, 8, 8)];
/** On the sofa: round the sleeping cat, then over to the settle by the fire. */
export const SEATS: Pt[] = [...back(CUSHIONS).slice(0, -2), pt(-138.6, 13, -110, 6.6), pt(-127, 13.1, -103, 5.4), pt(-117, 13.8, -95.6, 4.8), pt(-104, 14, -90.8, 4.8), pt(-84, 14, -88.6, 4.8), pt(-66, 14, -87.4, 4.8), pt(-54, 14, -87.2, 4.6)];

// ---------------------------------------------------------------------------------------------- the tree, fallen

/** Where the foot of the trunk lies, how steeply it rises, and which way it points: over the fireplace, onto the front edge of the shelf. */
export const LIE = { foot: [SETTLE.x1 + 2.2, 8.75, -86.6] as V3, rise: 19.6, way: 9.4 };
const c = Math.cos(LIE.rise * RAD), DIR = new Vector3(c * Math.cos(LIE.way * RAD), Math.sin(LIE.rise * RAD), -c * Math.sin(LIE.way * RAD)), OVER = new Vector3(0, 1, 0).addScaledVector(DIR, -DIR.y).normalize();
/** The tree of the front, its left hand for its right: the way up now begins for those who come from the west. The gold ribbon still runs down its back. */
export const RB = new Vector3(FALL.x, 0, -FALL.z);
export const mirror = (p: V3): V3 => [-p[0], p[1], p[2]];
const basis = (x: Vector3, y: Vector3): Matrix4 => new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y));
const LYING = new Quaternion().setFromRotationMatrix(basis(OVER, DIR).multiply(basis(RB, new Vector3(0, 1, 0)).transpose()));
/** The lane on the upper side of the trunk, `h` from its foot, `off` above it. World. */
export function lane(h: number, off = 0): V3 { const r = trunkR(h) + 0.5 + off; return [LIE.foot[0] + DIR.x * h + OVER.x * r, LIE.foot[1] + DIR.y * h + OVER.y * r, LIE.foot[2] + DIR.z * h + OVER.z * r]; }
/** Its half-width, and how far up it goes before it leaves the trunk for the shelf. */
export const LANE_W = 4.9, LANE_H = 60;
/** The garland: it lies under the trunk like a hammock, comes out at the top and hangs down to the shelf. When the trunk is gone one simply runs on it. */
export const UNDER_TRUNK: Pt[] = [pt(-53, 13.96, -86.9, LANE_W), ...[0.5, 12, 24, 36, 48, LANE_H].map((h, i) => { const p = lane(h); return { p: [p[0], p[1] - [0.2, 1.6, 2.2, 2.2, 1.6, 0.25][i], p[2]] as V3, w: LANE_W }; })];
const [lx, ly, lz] = lane(LANE_H);
export const HANG: Pt[] = [pt(lx, ly - 0.25, lz, LANE_W), pt(lx + 8, ly - 0.6, lz - 2.6, 5), pt(lx + 17, ly - 2.2, lz - 7.4, 5.4), pt(lx + 27, ly - 4, lz - 12, 6), pt(lx + 38, MANTEL.y + 0.12, MANTEL.lane, 6.6)];

// ---------------------------------------------------------------------------------- the last lap: up it goes again

/** Seconds into the final lap: the ropes tighten; the trunk lets go of the lane; it hangs over its stand; it stands. */
export const PULL = { creak: 0.4, off: 1.5, over: 6.4, up: 7.6, coil: 8.6 };
const q1 = new Quaternion(), q2 = new Quaternion(), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1);
/** Foot and lean of the tree at `t`. Returns seconds since they began to pull (below zero: it lies). */
export function treePose(t: number, ctx: MotionContext, pos: Vector3, quat: Quaternion): number {
  const s = ctx.finalT < 0 ? -1 : ctx.finalT - PULL.creak, [fx, fy, fz] = LIE.foot; quat.copy(LYING); pos.set(fx, fy, fz); if (s <= 0) return s;
  const u = smooth(PULL.off - 0.7, PULL.over, s), d = smooth(PULL.over - 0.3, PULL.up, s), h = 46 * Math.sin(Math.PI * Math.min(1, u * 0.82)) / Math.sin(Math.PI * 0.82);
  pos.set(fx + (T[0] - fx) * u, u < 1 ? fy * (1 - u) + Math.max(0, Math.min(h, 46 * Math.sin(Math.PI * Math.min(1, u * 0.82)))) : 24.65, fz + (T[2] - fz) * u); pos.y += (0 - pos.y) * d * d;
  quat.slerp(q1.identity(), smooth(PULL.off - 0.7, PULL.over - 0.8, s)); // it swings on its rope, less and less
  const sway = s < PULL.off ? 0.012 * Math.sin(s * 30) * smooth(0, 0.4, s) : 0.09 * smooth(1.5, 4, s) * (1 - smooth(5, PULL.up + 1.4, s)); quat.premultiply(q1.setFromAxisAngle(Z, sway * Math.sin(s * 2.1))).premultiply(q2.setFromAxisAngle(X, sway * 0.7 * Math.sin(s * 1.7 + 1)));
  if (s > PULL.up) quat.premultiply(q1.setFromAxisAngle(Z, 0.05 * Math.exp(-(s - PULL.up) * 2.4) * Math.sin((s - PULL.up) * 11))); return s;
}
/** It broke in the middle: the thin half has bent away over the hearth and hangs on the rope. The pose of everything above the crack, from that of the foot. */
export const CRACK = { h: 61, bend: 44 };
export function above(s: number, pos: Vector3, quat: Quaternion, outPos: Vector3, outQuat: Quaternion): void {
  const a = CRACK.bend * RAD * (1 - smooth(PULL.off - 0.6, PULL.over, s)); joint.set(0, CRACK.h, 0).applyQuaternion(quat).add(pos); q1.setFromAxisAngle(Y, a); outPos.copy(pos).sub(joint).applyQuaternion(q1).add(joint); outQuat.copy(q1).multiply(quat);
}
const joint = new Vector3(), Y = new Vector3(0, 1, 0);
/** A very large cat in a box is the other end of the rope. Where it hangs, and how high at first and at last. */
export const WEIGHT = { x: -14, z: 56, up: 86, down: 26 };
export const sunk = (t: number, ctx: MotionContext): number => { const s = ctx.finalT - PULL.creak, u = ctx.finalT < 0 ? 0 : smooth(PULL.off - 0.7, PULL.up, s); return (WEIGHT.down - WEIGHT.up) * u + Math.sin(t * 0.9) * 0.5 + (u >= 1 ? -2.4 * Math.exp(-(s - PULL.up) * 1.6) * Math.sin((s - PULL.up) * 7) : 0); };
/** The box that the cat tree came in: it lies between the coffee table and the rails, longer than the table. */
export const BIG_BOX = { x0: -60, x1: 3, z0: 35.4, z1: 45, h: 23 };
/** The tree once it stands again: turns a point of the front's tree into the world. */
export const standing = (p: V3): V3 => [T[0] - p[0], T[1] + p[1], T[2] + p[2]];
/** How far up the garland one goes on the last lap, degrees: once round and a third. Then straight off it, and down a cable to the finish. */
export const COIL = 480;
export const garlandAt = (a: number): V3 => garland(a);
/** `d` units past the end of the way up, straight on (the front's tree space). */
export function leave(d: number, up = 0): V3 { const [x, y, z] = garland(COIL), a = (270 - COIL) * RAD; return [x + Math.sin(a) * d, y + 0.8 * Math.min(1, d / 6) + up, z + Math.cos(a) * d]; }
export const HOME: V3[] = [standing(leave(14.4, 0.1)), [54, 50.4, -14], [45, 43.6, -27.6], [33, 35, -40.4], [17, 25.6, -51.6], [-2, 16.6, -59.4], [-19, 9.4, -62], [-33, 4.6, -62]];

/** The last page of a book on the hearth: a ramp. */
export const TALE = { x: 36, z: -67, w: 7.4, h: 3.5, L: 18 };

// ------------------------------------------------------------------------------------------------ the toy train

/** Round the tree stand, under the coffee table, round the corner behind it and back. */
export const LOOP: V3[] = [[48, 0, -8], [34, 0, -5], [20, 0, -0.6], [6, 0, 3], [-10, 0, 5], [-26, 0, 7.4], [-42, 0, 12], [-55, 0, 21], [-62.4, 0, 34], [-63.6, 0, 49], [-57, 0, 61], [-44, 0, 67], [-28, 0, 65.6], [-10, 0, 59], [8, 0, 51], [26, 0, 45], [46, 0, 41.6], [62, 0, 36], [71.4, 0, 24], [71, 0, 9], [62, 0, -3]];
export const RIDE = { speed: 8.5 };
let track: G.Frame[] | null = null;
/** The rails, a frame for every unit. */
export const rails = (): G.Frame[] => (track ??= G.curve(LOOP.map((p) => ({ p })), { closed: true, step: 1 }));
/** A place on the rails, `s` units along (any number), and the heading there. */
export function onRails(s: number, p: Vector3): number { const F = rails(), n = F.length, x = (((s % n) + n) % n), i = Math.floor(x), a = F[i], b = F[(i + 1) % n]; p.copy(a.pos).lerp(b.pos, x - i); return Math.atan2(a.tan.x + (b.tan.x - a.tan.x) * (x - i), a.tan.z + (b.tan.z - a.tan.z) * (x - i)); }

// ------------------------------------------------------------------------------------------------------- the lap

/** The node nearest to a place on the floor plan (and to a height, if two roads cross) gets a name. */
const name = (N: RouteNode[], tag: string, x: number, z: number, y = 0): void => { const d = (q: RouteNode): number => Math.hypot(q.p[0] - x, q.p[2] - z, (q.p[1] - y) * 3); N.reduce((a, b) => (d(b) < d(a) ? b : a)).tag = tag; };
export function lap(): RouteNode[] {
  const plain = (P: Pt[], by = 0): RouteNode[] => P.map((q) => ({ p: q.p, w: q.w - by })), { x1, y, end, z } = PORCH;
  const N: RouteNode[] = [pt(-62, 0, z, 9), pt(PORCH.x0 + 1, 0, z, 8), pt(-82, 4.1, z, 8), pt(x1, y, z, 8), { ...pt(end + 7.4, y, z, 8), jump: 'hold' }, pt(end - 6, 13, z, 8), ...plain(SEATS.slice(1)),
    ...[2, 14, 26, 38, 50].map((h): RouteNode => ({ p: lane(h), w: LANE_W - 1 })), ...plain(HANG, 1.2), pt(60, 28, -113, 7.4), ...plain(back(SKIS), 0.6), ...plain(back(BLANKET), 1.3), pt(57, 0, -23, 6.6), pt(47, 0, -20.4, 6.4),
    pt(DOCK.x0, 0.2, DOCK.z - 1.4, 6), pt(24, 4.3, DOCK.z - 0.4, 6), pt(DOCK.x1, DOCK.y, DOCK.z, 6), { ...pt(DOCK.end + 6.6, DOCK.y, DOCK.z, 6), jump: 'hold' }, ...plain(TOP.slice(1)), ...plain(back(SCARF), 1.3), ...plain(back(LANE)),
    ...plain(back(SLIDE)).slice(0, -1), { ...pt(154, 5.6, 51, 7), jump: 'hold' }, pt(152.7, 7.6, 32.6, 7), ...plain(back(LIDS).slice(1)), ...plain(back(HEARTH)).slice(0, -1)];
  for (const [tag, x, ze, h] of [['post', -139, -110, 13], ['shelf', 60, -113, 28], ['skis', 100, -91, 28], ['chair', 47, -20, 0], ['table', -22, -6, 13], ['bend', -78, 91, 0], ['open', -42, 95, 0], ['east', 8, 95, 0], ['fork', 108, 95, 0], ['bay', 142, 92, 1], ['mouth', 157, -12, 0], ['curl', 139, -57, 0], ['straight', 90, -62, 0], ['page', 60, -62, 0], ['home', 0, -62, 0], ['line', -30, -62, 0]] as [string, number, number, number][]) name(N, tag, x, ze, h); return N;
}
/** On the last lap one turns off the lane here (the front's carpet to the tree, seen in a mirror). */
export const twin = (P: Pt[]): Pt[] => P.map((q) => ({ p: [2 * T[0] - q.p[0], q.p[1], q.p[2]] as V3, w: q.w }));
export type { Pt };
