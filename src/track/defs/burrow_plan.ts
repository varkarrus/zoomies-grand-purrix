// BACKYARD BURROW, the plan: where everything lies. Numbers only, no geometry. The Backside runs through the same places the other way round.
//
// Seen from above the places lie side by side, and each floor is deeper than the one before (y of the road):
//   lawn 0 > chute > the dog's bone collection -36 > ants: nursery -43, tube, pantry -51 > the great cavern -72 (trestle) > seam, a bend outside it > the bottom of the same cavern -124 > the shaft, straight up
import { clamp, lerp, smooth } from '../../core/math.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import { curve } from '../geo.ts';
import type { Frame } from '../geo.ts';

const RAD = Math.PI / 180;

/** A stretch of road by its middle line: `s` counts from its own beginning, `right` as seen by whoever runs along. */
export interface Lane {
  F: Frame[]; len: number;
  at(s: number): Frame; yaw(s: number): number;
  off(s: number, right?: number, up?: number): V3;
  /** Points of a part of it, for roads and routes. */
  way(from?: number, to?: number, every?: number, w?: number, right?: number): { p: V3; w: number }[];
  /** The nearest point of it on the map: how far away, how far along, how high. */
  near(x: number, z: number): { d: number; s: number; y: number; w: number };
}
export function lane(points: [number, number, number, number?][]): Lane {
  const F = curve(points.map(([x, y, z, w]) => ({ p: [x, y, z] as V3, w: w ?? 8 })), { step: 1.5, straight: points.length < 3 }), step = F[1].s - F[0].s, len = F[F.length - 1].s, at = (s: number): Frame => F[clamp(Math.round(s / step), 0, F.length - 1)];
  const off = (s: number, right = 0, up = 0): V3 => { const i = clamp(s / step, 0, F.length - 1), a = F[Math.floor(i)], b = F[Math.min(F.length - 1, Math.floor(i) + 1)], k = i - Math.floor(i), l = Math.hypot(a.right.x, a.right.z) || 1; return [lerp(a.pos.x, b.pos.x, k) + (a.right.x / l) * right, lerp(a.pos.y, b.pos.y, k) + up, lerp(a.pos.z, b.pos.z, k) + (a.right.z / l) * right]; };
  return {
    F, len, at, off, yaw: (s) => { const t = at(s).tan; return Math.atan2(t.x, t.z) / RAD; },
    way: (from = 0, to = len, every = 9, w, right = 0) => { const n = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: n + 1 }, (_, i) => { const s = from + ((to - from) * i) / n; return { p: off(s, right), w: w ?? at(s).w }; }); },
    near: (x, z) => { let d = Infinity, g = F[0]; for (const f of F) { const q = (f.pos.x - x) ** 2 + (f.pos.z - z) ** 2; if (q < d) { d = q; g = f; } } return { d: Math.sqrt(d), s: g.s, y: g.pos.y, w: g.w }; },
  };
}
/** The same as nodes of a route, a little narrower than the road. */
export const nodes = (L: Lane, from = 0, to = L.len, o: { every?: number; w?: number; right?: number } & Partial<RouteNode> = {}): RouteNode[] => { const { every = 11, w, right = 0, ...more } = o; return L.way(from, to, every, undefined, right).map((q) => ({ p: q.p, w: w ?? q.w - 1, ...more })); };

// ------------------------------------------------------------------------------------------------------ the floors

/** End of the patio (garden_plan's EDGE): from here one drops into the hole. */
export const PATIO_X = 8;
/** The dog's hole: an open cut from its rim to the mouth of the tunnel (`cut` along the chute), then a slide under the paddling pool. */
export const CHUTE = lane([[2, -0.25, 22, 9], [-12, -3.4, 22, 9], [-28, -8, 22, 8.5], [-44, -12.6, 22, 8], [-60, -16.5, 24, 8], [-76, -20, 33, 8], [-87, -23.5, 50, 8], [-91, -27, 70, 8], [-88, -30.3, 92, 8], [-76, -33, 111, 8], [-56, -35, 123, 8], [-34, -36, 126, 8]]);
export const CUT = 47.8;
/** His collection: a hall, and an old cat of stone lying in it, tail first. The road runs through her ribs and out between her teeth. */
export const BONES = { x0: -44, x1: 66, z0: 98, z1: 156, y: -36, top: -7 };
export const FOSSIL = lane([[-34, -36, 126, 8], [-10, -36, 126, 7.5], [20, -36, 126, 7.5], [44, -36, 126, 7], [61, -35.2, 126, 6]]);
/** The ants: a hall full of eggs, a round tube one may run in all the way round, a hall full of sugar. */
export const NURSERY = lane([[75, -42.5, 126, 9], [98, -42.8, 128.5, 9], [122, -43, 130, 9], [144, -43.6, 121, 9], [153, -43.9, 105, 8], [154, -44, 95.4, 7]]);
export const NURSERY_HALL = { x0: 80, x1: 180, z0: 90, z1: 164, y: -44, top: -9 };
export const TUBE = { a: [154, -33, 96] as V3, b: [154, -39.4, -4] as V3, r: 11 };
export const PANTRY = lane([[154, -50.4, 0, 8], [152.6, -50.5, -12, 8.5], [142.6, -50.7, -28.6, 9], [122, -51, -37, 9], [104, -51, -38, 8.5], [74, -51, -38, 8.5]]);
export const PANTRY_HALL = { x0: 98, x1: 182, z0: -66, z1: 6, y: -51, top: -20 };
/** One huge cavern: one leaps into it under its roof, leaves it half way down and comes back at the bottom. */
export const CAVERN = { x0: -96, x1: 90, z0: -72, z1: 108, y: -130, top: -22 };
export const TRESTLE = lane([[58, -72, -36, 10], [36, -72, -36, 9.5], [8, -73, -30, 8], [-26, -74.4, -28, 8], [-60, -76, -30, 8], [-88, -76.6, -32, 8]]);
export const SEAM = lane([[-88, -76.6, -32, 8], [-104, -78.5, -32, 8], [-124, -82.6, -24.5, 8.5], [-135, -87.4, -5, 8.5], [-137, -92, 16, 8.5], [-132, -97, 38, 8.5], [-118, -103, 57, 8.5], [-100, -108.6, 66, 8], [-86, -112.6, 66, 8]]);
export const LAKE = lane([[-86, -112.6, 66, 8], [-64, -117.5, 66, 9.4], [-46, -121, 64, 9.4], [-26, -123, 57, 9.6], [0, -124, 55, 9.8], [24, -124, 66, 9.4], [44, -124, 79, 8], [62, -124, 84, 8]]);
/** Two stretches that are no road, for those who walk all the way: the floor of the tube, and the way down from the ledge to the trestle. */
export const TUBEWAY = lane([[TUBE.a[0], TUBE.a[1] - TUBE.r, TUBE.a[2]], [TUBE.b[0], TUBE.b[1] - TUBE.r, TUBE.b[2]]]), FALL = lane([[74, -51, -38], [66, -61, -37], [58, -72, -36]]);
/** Height of the lava, and how far it has risen when the last lap is ten seconds old. */
export const LAVA = -128, RISE = 3.3;
/**
 * The geyser: a round shaft, straight up from the bottom to the lawn. `r` = its inside, `rock` = how thick its wall is where it stands free in the cavern.
 * It is as long and as smooth as a road needs to be, for whoever wants to run down inside it (burrow_shaft.ts).
 */
export const SHAFT = { x: 62, z: 84, r: 14, rock: 3.5, foot: -124, top: 0 };
/** From where on, on the way home, the road is Backyard Bolt's own (distance on that lap). */
export const HOME = 1026;

/** Roughly where on the lap everything begins (units from the finish line; the air between two places included). */
export const SCHEDULE = ((): Record<'chute' | 'bones' | 'nursery' | 'tube' | 'pantry' | 'leap' | 'trestle' | 'seam' | 'lake' | 'geyser' | 'home', number> => {
  const chute = 77, bones = chute + CHUTE.len, nursery = bones + FOSSIL.len + 16, tube = nursery + NURSERY.len, pantry = tube + 105, leap = pantry + PANTRY.len, trestle = leap + 28, seam = trestle + TRESTLE.len, lake = seam + SEAM.len, geyser = lake + LAKE.len; return { chute, bones, nursery, tube, pantry, leap, trestle, seam, lake, geyser, home: geyser + 168 };
})();

// --------------------------------------------------------------------------------------------------- other places

/** Somebody else's front door: a molehill beside the big hole, his hall, his living room, and out on the back of the old cat. */
export const MOLE_CUT = 18;
export const MOLE = lane([[-10, -0.3, 56, 7.5], [-28, -4.6, 56, 7], [-42, -8, 58, 5.5], [-58, -11.5, 66, 4.4], [-68, -14.4, 82, 5], [-67, -16, 100, 5], [-56, -17, 114, 4], [-42, -17.8, 122, 3.4], [-27, -18.6, 126, 2.8]]);
/** Between the old cat's teeth and the eggs one is in the air: the hole in the wall between the two halls, and the one between the sugar and the cavern. */
export const THROAT = lane([[60, -42.4, 126, 13], [88, -42.6, 126, 13]]), LEAP = lane([[102, -51, -38, 10], [72, -51, -38, 10]]);
/** The top of the spine, from the tail to the skull. */
export const SPINE = lane([[-27, -18.6, 126, 2.6], [-8, -19, 126, 2.6], [12, -18.4, 126, 2.6], [32, -19.6, 126, 2.6], [44, -21.4, 126, 2.6]]);
/** Carts of ore on their own track beside the trestle: one long moving floor. */
export const CARTS = { z: -51, y: -70.6, x0: 92, n: 16, gap: 12.5, speed: 11, l: 10.4, w: 7.4 };
/** Where the crust floats on the early laps: straight across the bend of the lake road. */
export const CRUST: V3[] = [[-32, -122.3, 75], [-7, -122.6, 81], [18, -122.9, 84]];
/** The same way on the last lap, when the crust has gone: what the ants have laid across, for the queen and for anybody else in a hurry. */
export const BRIDGE = lane([[-49, -120.9, 70, 5], [-34, -120.4, 75, 4.6], [-10, -120.4, 81, 4.4], [16, -121.4, 83.4, 4.4], [34, -123, 82, 4.8], [44, -123.85, 80, 5]]);

/** The air shaft beside the trestle: up a post wrapped in rope, and through the hole in the net. Nothing else gets past that net alive. */
export const POST = { x: -42, z: -18, y0: -75.4, top: -54.5, w: 7 };
export const NET = { z: -3, hole: { x0: -96, x1: -58, y0: -63, y1: -34 } };
/** A landing place in the lake, right under the hole in the net. */
export const ISLE = lane([[-75, -116.6, 6, 11], [-74, -116.9, 28, 13], [-62, -118, 47, 12], [-44, -121.3, 52, 9], [-24, -123, 55, 6]]);
/** Which part of the seam's outer wall is one long vein, and how far from the middle of the road it stands. */
export const VEIN = { from: 32, to: 120, right: 9.8, h: 15 };
/** The ants' conveyor belts lie in the right-hand lane. */
export const BELTS: { on: Lane; from: number; to: number }[] = [{ on: NURSERY, from: 22, to: 84 }, { on: PANTRY, from: 26, to: 68 }];
/** Where the awning comes down (for the front in the pantry, for the Backside in the nursery) there is no room for one: there it begins further on. */
export const LATE_BELT = { front: { on: PANTRY, from: 60, to: 74 }, back: { on: NURSERY, from: 22, to: 57 } };

/** Value noise in space, 0 to 1. */
export function grain(x: number, y: number, z: number): number {
  const h = (a: number, b: number, c: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const e = (c: number): number => lerp(lerp(h(i, j, c), h(i + 1, j, c), u), lerp(h(i, j + 1, c), h(i + 1, j + 1, c), u), v); return lerp(e(k), e(k + 1), w);
}
