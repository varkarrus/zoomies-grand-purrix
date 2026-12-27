// Good Mourning, part 1: the plan. Rooms, heights and clocks are the front's (manors_plan.ts); here is what lies between them now that one comes from the other side.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BALL, BALCONY, CLIMB, DANCE, HALL, LAND, LOFT, PIVOT, STEPS, TOWER, ZL } from './manors_plan.ts';
import type { Step } from './manors_plan.ts';

const RAD = Math.PI / 180;

/** The breakfast terrace between the conservatory and the loft: x0, x1, z0, z1. */
export const TERRACE = [-84, -12, -47, -10] as const;
/** The great vine: the middle of its stem, out of the terrace and up to the loft. One runs on its back. */
export const STEM: V3[] = [[-90, 11.8, -26], [-78, 11.9, -26], [-66, 14.2, -25], [-56, 21.4, -22.5], [-48, 29.6, -21.5], [-39, 36.6, -20.5], [-29, 41.2, -21], [-18, 43.9, -22.4], [-8, 44.05, -23]], RS = 6;
/** The trellis in front of the loft, for the quick: its foot, and how wide. */
export const TRELLIS = { x: -17.6, z: -34, w: 10 } as const;

/** The bell rope, tied to a hook at the end of the loft: past the landing, half way round the well above the parapet, and let go where the stair comes round below. */
export const ROPE: V3[] = [[66, LOFT - 1.1, -21.5], [77, LOFT - 3.2, -19.7], ...Array.from({ length: 14 }, (_, i): V3 => { const u = i / 13, a = (-75 + 204 * u) * RAD, r = 12 + 4.6 * u ** 3; return [TOWER[0] + r * Math.cos(a), LOFT - 5.4 - 10.6 * u, TOWER[2] + r * Math.sin(a)]; })];

/** The red carpet, carried across the ballroom because the floor has just been waxed: from the dining room door to the balcony with the picture. */
export const CARPET: Step[] = (() => {
  const P = DANCE.pts.slice(1).reverse(), n = P.length - 1, from = 4; const Q = P.map(({ p: [x, , z] }, i): Step => { const u = Math.min(1, Math.max(0, (i - from) / (n - from))); return { p: [x, BALL + 0.06 + (LAND - BALL - 1.3) * u * u * (3 - 2 * u), z], w: 5.6 }; });
  return [...Q.slice(2), { p: [70, LAND - 0.7, BALCONY[2]], w: 4.6 }, { p: [62, LAND - 0.06, BALCONY[2]], w: 4.6 }, { p: [BALCONY[0] + 13.4, LAND + 0.06, BALCONY[2]], w: 4.6 }];
})();

/** The breakfast tray that hangs in the air between the chandeliers. */
export const TRAY: V3 = [80.8, LAND + 0.66, 177.4];

/** Down the tower, the other way round. */
export const DESCENT: Step[] = [...CLIMB.pts].reverse();
/** The line one runs on it: nearer to the parapet than one climbs, because downhill everybody cuts the corner. */
export const INSIDE: Step[] = DESCENT.slice(6).map((q, i, all) => { const u = Math.min(1, i / 5, (all.length - 1 - i) / 5), dx = q.p[0] - TOWER[0], dz = q.p[2] - TOWER[2], f = 1 - (2.6 * u) / Math.hypot(dx, dz); return { ...q, p: [TOWER[0] + dx * f, q.p[1], TOWER[2] + dz * f] }; });
/** Where whoever lets go of the rope comes down on the stair. */
export const SPOT: V3 = (() => { const a = 164 * RAD, x = TOWER[0] + 22 * Math.cos(a), z = TOWER[2] + 22 * Math.sin(a); return DESCENT.map((q) => q.p).reduce((b, p) => { const d = (q: V3): number => Math.hypot(q[0] - x, q[2] - z) + (q[1] < 24 ? 99 : 0); return d(p) < d(b) ? p : b; }); })();
/** Over the edge of the landing, 17 down into the hall: s = +1 out of THE BALL, -1 out of the landscape. */
export const edge = (s: number): V3 => [PIVOT[0] + s * 14, LAND, 252.6];
export const FLOOR = (s: number): V3 => [s * 13, HALL, 220];
/** The middle line through the loft. */
export const RAFTERS: V3[] = [-9, 14, 38, 58].map((x): V3 => [x, LOFT, x < 0 ? -23.6 : ZL]);

/** Route nodes along a path, tagged where it comes nearest to the places in `tags`. */
export function along(k: TrackKit, P: readonly Step[], every = 8, tags: Record<string, V3> = {}): RouteNode[] {
  const N = k.curve(P as Step[]).nodes(every); for (const [tag, [x, y, z]] of Object.entries(tags)) { let b = 0, d = Infinity; N.forEach((q, i) => { const e = (q.p[0] - x) ** 2 + (q.p[1] - y) ** 2 + (q.p[2] - z) ** 2; if (e < d && !q.tag) { d = e; b = i; } }); N[b].tag = tag; } return N;
}
