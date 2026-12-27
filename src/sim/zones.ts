// What the box-shaped regions of a track do, as plain geometry: who is inside, which way is up there, and where a portal puts somebody.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, ZoneData } from '../core/types.ts';

const l = new Vector3(), lq = new Quaternion(), p0 = new Vector3(), d = new Vector3(), c = new Vector3(), seg = new Vector3();

export function inZone(z: ZoneData, p: Vector3): boolean {
  l.set(p.x - z.center[0], p.y - z.center[1], p.z - z.center[2]); lq.set(-z.quat[0], -z.quat[1], -z.quat[2], z.quat[3]); l.applyQuaternion(lq);
  return Math.abs(l.x) < z.half[0] && Math.abs(l.y) < z.half[1] && Math.abs(l.z) < z.half[2];
}

/** How far `p` has come through a zone along the way it faces (its own z): 0 where one enters, 1 at the far end. For faders. */
export function alongZone(z: ZoneData, p: Vector3): number {
  l.set(p.x - z.center[0], p.y - z.center[1], p.z - z.center[2]).applyQuaternion(lq.set(-z.quat[0], -z.quat[1], -z.quat[2], z.quat[3]));
  return Math.min(1, Math.max(0, 0.5 + l.z / (2 * z.half[2])));
}

/** The strength of a zone right now. */
export const powerOf = (z: ZoneData, ctx: MotionContext, usual: number): number => (typeof z.power === 'function' ? z.power(ctx) : z.power ?? usual);

/** Gravity that points a different way from spot to spot: round planets, pipes, poles. */
export const curved = (z: ZoneData): boolean => z.at !== undefined || z.axis !== undefined;

/** The point of a line nearest to `p`. Beyond its ends the line goes on, so that the mouth of a pipe pulls no other way than its middle. */
function onLine(P: readonly (readonly number[])[], p: Vector3, out: Vector3): Vector3 {
  let best = Infinity; const n = P.length - 1;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[i + 1]; p0.set(a[0], a[1], a[2]); d.set(b[0], b[1], b[2]).sub(p0); let k = c.copy(p).sub(p0).dot(d) / Math.max(1e-9, d.lengthSq());
    if (k < 0 && i > 0) k = 0; if (k > 1 && i < n - 1) k = 1; c.copy(p0).addScaledVector(d, k); const far = c.distanceToSquared(p); if (far < best) { best = far; out.copy(c); seg.copy(d); }
  }
  return out;
}

/** Which way is up at `p` in this gravity zone. In the very middle of a pipe or a planet there is no telling: `out` stays as it was, and so does the cat. */
export function upIn(z: ZoneData, p: Vector3, out: Vector3): Vector3 {
  if (!curved(z)) return z.dir ? out.fromArray(z.dir).normalize() : out;
  const m = z.axis ? onLine(z.axis, p, l) : l.fromArray(z.at!), x = p.x - m.x, y = p.y - m.y, w = p.z - m.z, far = Math.hypot(x, y, w); if (far < 1.2) return out;
  const s = (z.out ?? z.axis !== undefined ? -1 : 1) / far; return out.set(x * s, y * s, w * s);
}

/** The pull it takes to stay with the outside of something round at speed `v`: without it a fast cat would be in orbit there for good. 0 in pipes. */
export function orbit(z: ZoneData, p: Vector3, v: Vector3): number {
  if (!curved(z) || (z.out ?? z.axis !== undefined)) return 0; const m = z.axis ? onLine(z.axis, p, l) : l.fromArray(z.at!); d.copy(p).sub(m); const far = d.length(); if (far < 1.2) return 0;
  let s = v.lengthSq() - (v.dot(d) / far) ** 2; if (z.axis) s -= v.dot(seg) ** 2 / Math.max(1e-9, seg.lengthSq()); return Math.max(0, s) / far;
}

/** Has a portal got hold of something at `p` that moves with `v`? Only from its front. */
export const enters = (z: ZoneData, p: Vector3, v: Vector3): boolean => inZone(z, p) && l.set(0, 0, 1).applyQuaternion(lq.set(z.quat[0], z.quat[1], z.quat[2], z.quat[3])).dot(v) > 0;

/** The turn from one side of a portal to the other. */
export const turnOf = (z: ZoneData, out: Quaternion): Quaternion => out.set(...z.to!.quat).multiply(lq.set(-z.quat[0], -z.quat[1], -z.quat[2], z.quat[3]));
/** A point carried through a portal whose turn is `q`. */
export const through = (z: ZoneData, q: Quaternion, p: Vector3): Vector3 => p.sub(l.fromArray(z.center)).applyQuaternion(q).add(l.fromArray(z.to!.pos));
