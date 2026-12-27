// Where everything is in Fifty-Foot Kittens: pure numbers, nothing is built here. +x is left of +z. One unit is about eleven metres: a storey is a quarter of a unit, a bus is half as long as a cat.
import type { V3 } from '../../core/types.ts';

const RAD = Math.PI / 180;
export interface Pt { p: V3; w?: number; bank?: number }
/** Points on a circle round (cx, cz): `from` and `to` are compass angles of the place, 0 = +z of the middle, 90 = +x. */
export const arc = (cx: number, cz: number, r: number, from: number, to: number, y0: number, y1: number, w: number, o: { n?: number; bank?: number } = {}): Pt[] => {
  const n = o.n ?? Math.max(2, Math.round(Math.abs(to - from) / 18)); return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = (from + (to - from) * u) * RAD; return { p: [cx + r * Math.sin(a), y0 + (y1 - y0) * u, cz + r * Math.cos(a)] as V3, w, ...(o.bank ? { bank: o.bank * Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.0))) ** 0.5 } : {}) }; });
};

export const FINISH: V3 = [-62, 0, 180];
/** How far down the water is. */
export const SEA = -6.4;
/** The two towers that fall into each other's arms over the boulevard. */
export const KISS = { x: 14, z: 180, off: 17, h: 34 };
/** Somebody dug a dock through the harbour road. */
export const DOCK = { x: 76, from: 122, to: 106, floor: -5.4 };
/** The marina that the downtown road goes round, and the skyscraper that becomes a bridge over it. */
export const BAY = { x: 89.5, z: 4.5, r: 38 };
export const TOWER = { x: 65, foot: 8, tip: -42, thick: 7, w: 12, h: 50 };
/** Dominoes: the slope their backs make once they lie, from the street up to the tower's back. */
export const PILE = { from: 45, to: 13 };
export const STADIUM = { x: 110, z: -126, r: 34 };
/** The hole in the elevated line. Somebody stepped there, and the far side has sunk by as much as a late leap needs. */
export const HOLE = { from: 4, to: -5.6, y: 14, sunk: 13 };
/** Broadcasting House, and the scratching post on its roof. */
export const HOUSE = { x0: -108, x1: -178, z0: -126, z1: -40, y: 14, top: 34 };
export const POST = { x: -140, z: -74, r: 7, ring: 18, top: 60 };
export const RUNWAY = { x: -158, edge: -46, y: 60 };
export const BRIDGE = { x: -150, head: 32, y: 36 };
/** The end of the world, seen from inside. It is made of canvas. */
export const WALL = { west: -206, east: 262, north: -262, south: 300, h: 96, round: 60 };
/** The door in the sky, and the gate they carry the houses in by. */
export const DOOR = { z: 33, w: 70, y0: 0, y1: 66 };
/** The small door of the crew, for whoever lands on the bridge out of habit, and where that ends on the last lap. */
export const CREW = { z: 131, w: 18, h: 17, stop: 107 };
/** Seconds the leader has been on the last lap when the bridge is closed for good. Those who were on it have to get home first, at 50 cc too. */
export const CLOSED = 8.5;
export const GATE = { z: 178, w: 34, h: 24 };

/** The boulevard along the bay, round the fish market, through the harbour to the edge of the dock. */
export const boulevard: Pt[] = [{ p: [-116, 0, 180], w: 9 }, { p: [-90, 0, 180], w: 9 }, { p: [-40, 0, 180], w: 9 }, { p: [10, 0, 180], w: 9 }, ...arc(44, 148, 32, 0, 90, 0, 0, 8.5), { p: [76, 0, 136], w: 8.5 }, { p: [76, 0, 122.5], w: 8.5 }];
/** On from the other side of the dock, round the marina and up to the stadium. */
export const downtown: Pt[] = [{ p: [76, 0, 105.9], w: 8.5 }, { p: [76, 0, 88], w: 8.5 }, ...arc(102, 68, 26, -90, -160, 0, 0, 8.5, { n: 4 }), ...arc(BAY.x, BAY.z, BAY.r, 20, 160, 0, 0, 8.5, { n: 8 }), ...arc(102, -59, 26, -20, -90, 0, 0, 8.5, { n: 4 }), { p: [76, 0, -80], w: 8.5 }, { p: [76, 0, -104], w: 8.5 }];
/** Once round King Adorah, on the terraces, clockwise and up to the railway. */
export const terraces: Pt[] = [{ p: [76, 0, -104], w: 8.5 }, ...arc(STADIUM.x, STADIUM.z, STADIUM.r, -90, -360, 0, 14, 8.5, { n: 14 }).map((q, i): Pt => ({ ...q, p: [q.p[0], 14 * smoother((i - 2.5) / 11) + (1 - smoother((i - 2.5) / 11)) * Math.max(0.35, lean(i) * 0.155), q.p[2]], bank: lean(i) })), { p: [106, 14, -92], w: 8.5 }];
/** How far the terraces are banked at their point `i`; where the road is still low it is lifted by as much as its inner edge goes down. */
function lean(i: number): number { return i === 0 || i === 14 ? 0 : i === 1 || i === 13 ? 8 : 13; }
function smoother(x: number): number { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); }
export const lineA: Pt[] = [{ p: [106, 14, -92], w: 8.5 }, { p: [84, 14, -92], w: 8 }, { p: [56, 14, -88], w: 8 }, { p: [30, 14, -78], w: 8 }, { p: [HOLE.from, 14, -74], w: 8 }];
export const lineB: Pt[] = [{ p: [HOLE.to, HOLE.sunk, -74], w: 8 }, { p: [-20, 14, -75], w: 8 }, { p: [-32, 14, -76], w: 8 }, { p: [-58, 14, -86], w: 8 }, { p: [-82, 14, -92], w: 8 }, { p: [HOUSE.x0, 14, -92], w: 8 }];
/** From the roof of Broadcasting House once and a quarter round the post. */
const climb: Pt[] = [...arc(POST.x, POST.z, POST.ring, 180, 180 + 450, 34.05, 60, 6.5, { n: 20 }).map((q, i): Pt => ({ p: [q.p[0], i ? q.p[1] : 34.18, q.p[2]], w: i < 15 ? q.w : 6.5 + 0.3 * (i - 14), bank: i === 0 || i > 18 ? 0 : -7 })), { p: [RUNWAY.x, 60, -58], w: 7.5 }];
/** Beside the road round the post: `out` units from its middle, as far as its point `to`. */
export const beside = (out: number, to: number): Pt[] => climb.slice(1, to).map((q): Pt => { const x = q.p[0] - POST.x, z = q.p[2] - POST.z, u = 1 + (out + Math.sign(out) * ((q.w ?? 6.5) - 6.5)) / Math.hypot(x, z); return { p: [POST.x + x * u, q.p[1] - 0.6, POST.z + z * u], w: 1 }; });
export const spiral: Pt[] = [{ p: [-109.5, 34.05, -92], w: 8 }, { p: [-125, 34.1, -92], w: 7.6 }, { p: [-133, 34.13, -92], w: 7 }, ...climb, { p: [RUNWAY.x, 60, RUNWAY.edge], w: 8.5 }];
export const bridge: Pt[] = [{ p: [BRIDGE.x, 36, BRIDGE.head], w: 9 }, { p: [BRIDGE.x, 33.4, 56], w: 9 }, { p: [BRIDGE.x, 26, 84], w: 9 }, { p: [BRIDGE.x, 13.5, 114], w: 9 }, { p: [BRIDGE.x, 3.6, 138], w: 9 }, ...arc(-120, 150, 30, -90, 0, 0.4, 0, 9, { n: 5 }), { p: [-116, 0, 180], w: 9 }];
/** From the bridge to the door of the crew. */
export const gangway: Pt[] = [{ p: [BRIDGE.x, 25.3, 86.5], w: 6 }, { p: [BRIDGE.x - 3, 22.2, 95], w: 6 }, { p: [-162, 18, 105], w: 5.5 }, { p: [-175, 13.2, 114.5], w: 5.5 }, { p: [-189, 8.1, 123], w: 5.5 }, { p: [-204, 2.9, 130.5], w: 5.5 }, { p: [-211, 0.1, 136.5], w: 5.5 }];
/** The way home on the last lap: through the sky, down the green cloth, over the buffet and in by the gate. */
export const cloth: Pt[] = [{ p: [WALL.west - 9.5, 24.6, 20], w: 9.5 }, { p: [WALL.west - 13, 22.6, 36], w: 10 }, { p: [-226, 17, 57], w: 9 }, { p: [-235, 10, 80], w: 8 }, { p: [-238, 7.6, 96], w: 7.5 }];
export const buffet: Pt[] = [{ p: [-238, 7.5, 96], w: 6 }, { p: [-238, 7.5, 128], w: 6 }];
export const studioFloor: Pt[] = [{ p: [-236, 0, 146], w: 9 }, { p: [-229, 0, 164], w: 9 }, { p: [-213, 0, 177], w: 9 }, { p: [-196, 0, 180], w: 9 }, { p: [-172, 0.04, 180], w: 9 }, { p: [-154, 0.14, 180], w: 9 }, { p: [-138, 0.02, 180], w: 9 }, { p: [-122, -0.1, 180], w: 9 }];
