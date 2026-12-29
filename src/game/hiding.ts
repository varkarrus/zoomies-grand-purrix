// Where the golden sardines hide: on each side route, at the spot that lies furthest from every other way. Pure arithmetic, so the tools
// can ask too, and the same on every machine.
import { Vector3 } from 'three';
import { RF, type RouteData, type TrackData } from '../core/types.ts';

export interface HidingPlace { id: string; pos: Vector3; up: Vector3; when?: RouteData['when']; settle?: number; /** How far away the main road is. */ off: number;
  /** Number of its way. How near a cat has to come that is on this way: anywhere on it will do, and high over it too. And how near everybody else, so that nobody gets it from the road next door. */
  way: number; wide: number; reach: number }

/** Has a cat that is on way number `way` come near enough between these two moments? A slow computer shows few pictures, and at full speed a cat is a long way further on in each. */
export function caught(h: HidingPlace, way: number, from: Vector3, to: Vector3): boolean {
  const x = to.x - from.x, y = to.y - from.y, z = to.z - from.z, l = x * x + y * y + z * z, k = l > 1e-6 && l < 144 /* else somebody has carried it there */ ? Math.max(0, Math.min(1, ((h.pos.x - from.x) * x + (h.pos.y - from.y) * y + (h.pos.z - from.z) * z) / l)) : 1;
  return (from.x + x * k - h.pos.x) ** 2 + (from.y + y * k - h.pos.y) ** 2 + (from.z + z * k - h.pos.z) ** 2 < (way === h.way ? h.wide : h.reach) ** 2;
}

const cache = new WeakMap<TrackData, HidingPlace[]>();
export function hidingPlaces(track: TrackData): HidingPlace[] {
  const known = cache.get(track); if (known) return known;
  const main = track.routes[0].samples.filter((_, i) => i % 2 === 0), alts = track.routes.slice(1).filter((r) => !r.instead), /* those are the main road of another lap */ out: HidingPlace[] = [], a = new Vector3();
  const near = (p: Vector3, list: readonly { pos: Vector3 }[]): number => { let m = Infinity; for (const s of list) { const d = s.pos.distanceToSquared(p); if (d < m) m = d; } return Math.sqrt(m); };
  for (const r of alts) {
    const others = alts.filter((x) => x !== r).map((x) => x.samples.filter((_, i) => i % 2 === 0)); let best = -Infinity, at = -1, off = 0; const n = r.samples.length;
    r.samples.forEach((s, i) => {
      const k = i / Math.max(1, n - 1); if (k < 0.1 || k > 0.92) return; const d = near(s.pos, main); let o = 30; for (const x of others) o = Math.min(o, near(s.pos, x));
      const taken = out.length ? near(s.pos, out) : 99; if (taken < 7) return;
      // well away from all else, in the middle, where the way is narrow and nobody is in the middle of a leap
      const score = Math.min(d, 16) + Math.min(o, 10) * 0.7 - Math.abs(k - 0.55) * 7 - Math.min(s.halfWidth, 8) * 0.35 - (s.flags & RF.AIR ? 5 : 0) - (s.flags & (RF.WALL_L | RF.WALL_R) ? 2.5 : 0) - (s.flags & RF.CLIMB ? 3 : 0);
      if (score > best) { best = score; at = i; off = d; }
    });
    if (at < 0) continue; const s = r.samples[at]; a.copy(s.up); const pos = s.pos.clone().addScaledVector(s.up, s.flags & RF.AIR ? 0.4 : s.flags & (RF.WALL_L | RF.WALL_R) ? 0.6 : 1.35); let edge = Infinity; for (const x of track.routes) if (x !== r) for (const o of x.samples) edge = Math.min(edge, o.pos.distanceTo(pos) - o.halfWidth);
    out.push({ id: r.id, pos, up: a.clone(), when: r.when, settle: r.settle, off, way: track.routes.indexOf(r), wide: s.flags & RF.AIR ? 12 /* nobody steers much up there */ : 8.5, reach: Math.max(2.7, Math.min(5, edge - 0.5)) });
  }
  cache.set(track, out); return out;
}
