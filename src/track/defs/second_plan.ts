// SECOND BREAKFAST, part 1: the plan. Where everything is, how high the hill stands, and the few shapes the other parts are built from.
// +x is east, +z is south, where the garden lies and the round door looks. The house is a hill: one runs in at the door (y 3), winds up through hall, pantry and kitchen inside it, leaves by the chimney,
// runs down its back over the grass (from y 81), dives into the cellar at its western foot (y -24) and comes up again under the rockery in the front garden. Inside, ten units are a metre, as in Breakfast Dash:
// the furniture was made for somebody larger, and its owner has never minded.
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, Road, TrackKit } from '../kit.ts';

export const RAD = Math.PI / 180;

// ------------------------------------------------------------------------------------------------------------ the roads

/** From the mouth of the cellar round the pond and past the line to the doorstep. */
export const LANE: V3[] = [[74, 0, 161], [94, 0, 161], [111, 0, 157], [122, 0, 146.5], [123, 0, 134], [114, 0, 125], [98, 0, 121.6], [70, 0, 121.5], [40, 0, 121.5], [22, 0, 119], [8, 0.4, 111.5], [-1.5, 1.4, 99], [-4, 2.6, 86], [-4, 3, 78]];
export const LINE: V3 = [58, 0, 121.5];
/** The front door: the middle of its threshold. */
export const DOOR = { at: [-4, 3, 76] as V3, r: 9.6, wall: 28 } as const;
export const HALL: V3[] = [[-4, 3, 76], [-4, 3, 50], [-4, 3, 24], [-5, 3, 2], [-10, 3, -18], [-22, 3.4, -33], [-38, 4.2, -41], [-55, 5.4, -43]];
export const PANTRY: V3[] = [[-55, 5.4, -43], [-74, 7.4, -41], [-92, 9.6, -32], [-104, 12, -17], [-109, 14.4, -2], [-110, 15, 9.6]];
/** The sacks at the end of the pantry: the face one climbs, and how high they are stacked. */
export const SACKS = { z: 10, top: 27, half: 11 } as const;
export const HONEY: V3[] = [[-110, 27, 10], [-110, 27.2, 22], [-106, 27.8, 35], [-96, 28.8, 44], [-82, 30, 47.4], [-70, 30.4, 47]];

/** The kitchen: a long room, turned so that it points at the chimney. In its own coordinates one comes in at z 0 and runs towards +z; +x is on the left. */
export const KITCHEN = { at: [-66, 27, 46] as V3, yaw: Math.atan2(152, -80) / RAD, len: 172, half: 24, h: 21 } as const;
/** The way through it, in its own coordinates. The range stands from z 112 to 162, its top is 6 high. */
export const RUN: V3[] = [[0, 0, -4], [0.6, 0, 10], [4.4, 0.4, 26], [4.6, 1.2, 44], [-1, 0.8, 62], [-5.6, 0, 80], [-4, 0, 95], [-1, 0, 100]];
export const RANGE = { z0: 112, z1: 160, top: 6, half: 13 } as const;
/** The dough trough in the middle of it. */
export const DOUGH = { at: [3.4, 0, 48] as V3, r: 17 } as const;
/** The chimney over the end of the range, in the world. */
export const FLUE = { x: 74, z: -28, r: 8.5, y0: 48, y1: 93 } as const;
/** What the steam does with a cat. */
export const FLIGHT: V3[] = [[74, 37, -28], [74.4, 62, -28], [74, 92, -28.4], [68, 102, -33], [57, 98, -42], [44, 88, -51]];

export const MEADOW: V3[] = [[46, 81, -52], [30, 80, -58], [12, 78.4, -65], [-8, 76, -66], [-25, 73, -57], [-39, 69.6, -45], [-56, 65.6, -42], [-73, 61, -50], [-90, 55.6, -62], [-108, 49.6, -66], [-124, 43.6, -58], [-136, 37.4, -44], [-147, 30.6, -28], [-158, 23, -13], [-167, 15.4, 3], [-172, 9, 19], [-173.6, 5, 31]];
/** Down through the hatch, along the barrels, past the pool and the hoard, up into the garden. */
export const CELLAR: V3[] = [[-173.6, 5, 31], [-173.8, 0, 46], [-172, -8, 66], [-165, -16, 84], [-151, -21.6, 100], [-133, -24, 109], [-113, -24, 110], [-94, -24, 104], [-76, -24, 102], [-59, -24, 109], [-46, -24, 122], [-34, -24, 139], [-19, -23.6, 152], [0, -22, 159], [20, -18, 161], [40, -10.6, 161], [58, -3.6, 161], [74, 0, 161]];
/** Up its tail, along its back to the nape of its neck: where one runs in the last lap. Then over the piece of lawn it wears, and off the brim. */
export const SPINE: V3[] = [[-31, -24, 142], [-25, -22, 148], [-16, -18.6, 153.6], [-4, -13.6, 158], [9, -8, 160.4], [22, -2, 161], [33, 3.6, 161], [41, 8, 161], [46, 10.1, 161]];
export const CAP = { x0: 45.4, x1: 64, y: 10.6 } as const;
/** The way out over its back begins where the hoard is; the hole it makes in the garden when it gets up is as long and as wide as this. */
export const HOLE = { x0: 3, x1: 44, z0: 148, z1: 174 } as const;
/** The cave it sleeps in, up to that hole. */
export const CAVE: V3[] = [...CELLAR.slice(10, 14), [HOLE.x0, -21.5, 159.5]];
export const caveRight = (s: number): number => 12 + 40 * smooth(1, 17, s) * smooth(62, 40, s);
/** The dumb waiter: from the last bend of the hall through the flour store to the foot of the shaft, and what is left to do in the kitchen. The shaft goes from y 3.4 to the kitchen floor. */
export const STORE: V3[] = [[-17, 3.3, -26.4], [-25.2, 3.4, -20.2], [-39, 3.5, -13.6], [-50, 3.5, -10.8], [-58, 3.5, -10], [-65.6, 3.5, -7], [-70.4, 3.5, -0.6], [-71, 3.5, 5], [-69.7, 3.5, 10]];
/** Where the inner wall of the hall is open towards the flour store, along the hall. Wide at the far side, for those who come round the bend too fast. */
export const STORE_DOOR = [99, 126] as const;
export const SHAFT = { at: [-67.8, 3.5, 13.5] as V3, yaw: 27.8, half: 4.8, deep: 8.4, top: 27, gate: 13.5 } as const;
/** The jelly in the pantry, and the string of sausages one catches from it, over the sacks and past the honey. */
export const JELLY: V3 = [-75, 7.4, -46.6];
export const SAUSAGES: V3[] = [[-92, 18.6, -38], [-99, 19.8, -29], [-104.6, 22.6, -16], [-107.6, 27, -3], [-108.6, 31.4, 9], [-107.6, 34, 22], [-102, 35, 34], [-92, 35.4, 42], [-80, 35, 45.4], [-68, 34, 44.6], [-57, 32.6, 39.4]];
/** The gully the cheeses take, straight down where the path swings out. */
export const GULLY: V3[] = [[-50, 66.4, -42.6], [-62, 63.7, -39.6], [-76, 60.4, -34.6], [-92, 55.4, -29.4], [-108, 49, -25.6], [-124, 41.6, -22.4], [-137, 33.4, -18], [-147.6, 25.4, -10], [-156.4, 17.7, 0], [-163, 13.2, 9]];
/** The tuns along the cellar wall: how far along the cellar, how far from its middle, how high. */
export const TUNS = { s: [97, 110, 123], off: 15.4, r: 4.6, len: 13.7, deck: [44, 88.6] } as const;
export const cellarRight = (s: number): number => 11 + 11 * smooth(38, 52, s) * smooth(182, 168, s) + 15 * smooth(138, 146, s) * smooth(178, 168, s);

// ------------------------------------------------------------------------------------------------------------ the land

type P5 = readonly [x: number, y: number, z: number, tx: number, tz: number];
const line = (list: V3[], step = 3): P5[] => G.curve(list.map((p) => ({ p })), { step }).map((f) => [f.pos.x, f.pos.y, f.pos.z, f.tan.x, f.tan.z] as const);
const lane = line(LANE), meadow = line(MEADOW), gully = line(GULLY), slide = line(CELLAR.slice(0, 6));
export const smooth = (a: number, b: number, x: number): number => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const nearest = (Q: P5[], x: number, z: number): { q: P5; d: number } => { let b = 1e9, i = 0; for (let j = 0; j < Q.length; j++) { const d = (Q[j][0] - x) ** 2 + (Q[j][2] - z) ** 2; if (d < b) { b = d; i = j; } } return { q: Q[i], d: Math.sqrt(b) }; };
/** Steep at its foot, broad on top: a loaf. */
const loaf = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number): number => { const r = Math.hypot((x - cx) / rx, (z - cz) / rz); return r >= 1 ? 0 : h * (1 - r ** 2.6) ** 0.86; };
const wave = (x: number, z: number): number => 0.5 * Math.sin(x * 0.043 + 1) + 0.4 * Math.sin(z * 0.051 + x * 0.013) + 0.3 * Math.sin(x * 0.11 + z * 0.09);

/** Where the ground is. The same function lays the land and sets everything that stands on it. */
export function ground(x: number, z: number): number {
  const a = loaf(x, z, 34, -34, 130, 114, 81), b = loaf(x, z, -62, 16, 100, 100, 56), c = loaf(x, z, -74, -58, 118, 60, 66), top = Math.max(a, b, c), mid = a + b + c - top - Math.min(a, b, c), k = Math.max(0, 14 - (top - mid));
  let y = wave(x, z) + top + (k * k) / 56;
  // the way down over the grass lies in it as if it had always been there
  const m = nearest(meadow, x, z); y += (m.q[1] - 0.35 - 0.7 * smooth(12, 8.5, m.d) - y) * (1 - smooth(11, 34, m.d)) * smooth(38, 20, z);
  const u = nearest(gully, x, z); if (m.d > 6 && u.d < 24) y += (u.q[1] - 0.3 - 0.6 * smooth(7.5, 4.5, u.d) - y) * (1 - smooth(6, 20, u.d)) * smooth(8, 15, m.d);
  // the cellar: a long green hump with doors in it, over the first bit of the stairs
  if (z > 34 && z < 112 && x < -120) { const s = nearest(slide, x, z), h = Math.min(17.4, s.q[1] + 15.5); if (h > 0) y = Math.max(y, h * (1 - smooth(11, 25, s.d)) * smooth(34, 37, z)); }
  // the front garden is flat, and the ground in front of the door as high as its step
  const l = nearest(lane, x, z), g = l.q[1] - 0.35, near = 1 - smooth(11, x < 14 ? 17 : 26, l.d); if (z > DOOR.at[2]) { y += (0 - y) * smooth(-14, 6, x) * smooth(152, 138, x) * smooth(104, 114, z) * smooth(192, 180, z); y += (g - y) * near; }
  return y;
}

// ----------------------------------------------------------------------------------------------------------------- shapes

/** Plain paint, coloured by its tint. */
export const flat = <O extends object = object>(tint: Hex | number, at: V3, o?: O): Prim & O => ({ mat: 'flat', tint, at, ...o }) as Prim & O;
export const yawTo = (a: readonly number[], b: readonly number[]): number => Math.atan2(b[0] - a[0], b[b.length - 1] - a[a.length - 1]) / RAD;
/** A point `s` along and `off` to the right of a heading (degrees) from `at`. */
export const from = (at: readonly [number, number, number], yaw: number, s: number, off = 0, y = 0): V3 => { const a = yaw * RAD; return [at[0] + Math.sin(a) * s - Math.cos(a) * off, at[1] + y, at[2] + Math.cos(a) * s + Math.sin(a) * off]; };
/** A place of the kitchen in the world. */
export const inKitchen = (p: V3): V3 => from(KITCHEN.at, KITCHEN.yaw, p[2], -p[0], p[1]);
/** Beside a swept road: `s` along it, `off` to its right, `y` above it; and the way the road runs there. */
export function beside(road: { at(s: number): G.Frame }, s: number, off: number, y?: number): [V3, number] {
  const f = road.at(s), g = road.at(s + 1.5), dx = g.pos.x - f.pos.x, dz = g.pos.z - f.pos.z, l = Math.hypot(dx, dz) || 1, x = f.pos.x - (dz / l) * off, z = f.pos.z + (dx / l) * off; return [[x, y === undefined ? ground(x, z) : f.pos.y + y, z], Math.atan2(dx, dz) / RAD];
}
export const along = (points: V3[], o: Partial<RouteNode> = {}): RouteNode[] => points.map((p) => ({ p, w: 7, ...o }));
/** An invisible fence along points, for places nobody should get out of. */
export function fence(k: TrackKit, points: V3[], h = 14, t = 1): void {
  for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]], dx = b[0] - a[0], dz = b[2] - a[2]; k.blocker(Math.hypot(dx, dz) + 0.6, h + Math.abs(b[1] - a[1]), t, { at: [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.5, (a[2] + b[2]) / 2], rot: Math.atan2(-dz, dx) / RAD }); }
}

/** `skin`: how far behind the wall one runs into the wall one sees stands (room for shelves). `mouth`: the vault begins this far in, because the room one comes from has its own there. `sink`: how far the floor lies lower beyond 13 to the right: on the inside of a bend a wide floor folds over itself, and must not do so in one plane. `gaps`: where one of the walls is left out, [side, from, to]. */
export interface Shell { floor?: string | null; wall?: string; ceil?: string; half: number | ((s: number) => number); right?: number | ((s: number) => number); h: number | ((s: number) => number); vault: number; step?: number; surf?: 'slick' | 'road'; skin?: number; mouth?: number; sink?: (s: number) => number; gaps?: readonly (readonly ['L' | 'R', number, number])[]; /** Between these two distances there is no floor: somebody else lays one. */ bare?: readonly [number, number] }
/** A passage: floor, two walls and a vault, seen from inside, along points. `h` = the height of the walls, `vault` = how much higher its middle is. Returns its path. */
export function shell(k: TrackKit, points: V3[], o: Shell): Road {
  const P = points.map((p) => ({ p })), f = (x: number | ((s: number) => number), s: number): number => (typeof x === 'number' ? x : x(s)), L = (s: number): number => f(o.half, s), R = (s: number): number => f(o.right ?? o.half, s), step = o.step ?? 3, surf = o.surf ?? 'slick', wall = o.wall ?? 'plaster', path = k.curve(P, { step }), F = path.frames, skin = o.skin ?? 0, H = (s: number): number => f(o.h, s);
  const lay = (frames: G.Frame[], profile: (q: G.Frame) => [number, number][], p: Partial<Prim> & { mat: string }): void => { if (frames.length > 1) k.add(G.sweep(frames, profile, { smooth: true }), p); };
  const { sink } = o; if (o.floor !== null) for (const G0 of o.bare ? [F.filter((q) => q.s <= o.bare![0]), F.filter((q) => q.s >= o.bare![1])] : [F]) lay(G0, (q) => [[-L(q.s) - 0.5 - skin, 0], [sink ? Math.min(13, R(q.s) + 0.5 + skin) : R(q.s) + 0.5 + skin, sink && q === F[F.length - 1] ? -0.04 : 0]], { mat: o.floor ?? 'boards' }); /* its last corner dips under the floor that begins there at another angle */
  if (sink) lay(F.filter((q) => R(q.s) + skin > 13), (q) => [[13, 0], [13.01, -sink(q.s)], [R(q.s) + 0.5 + skin, -sink(q.s)]], { mat: o.floor ?? 'boards' });
  for (const side of ['R', 'L'] as const) {
    const gaps = (o.gaps ?? []).filter((g) => g[0] === side), runs: G.Frame[][] = [[]]; for (const q of F) { if (gaps.some((g) => q.s > g[1] && q.s < g[2])) { if (runs[runs.length - 1].length) runs.push([]); } else runs[runs.length - 1].push(q); }
    // the wall one runs into goes on up to the vault: over the top of it one would get in behind
    const over = (q: G.Frame, x: number): number => { const l = L(q.s) + skin, r = R(q.s) + skin; return o.vault * Math.sqrt(Math.max(0, 1 - ((x - (r - l) / 2) / ((r + l) / 2)) ** 2)) + 0.4; };
    const face = (d: number) => (q: G.Frame): [number, number][] => { const x = side === 'R' ? R(q.s) + d : -L(q.s) - d, y = H(q.s) + (d < skin ? over(q, x) : 0); return side === 'R' ? [[x, -0.6], [x, y]] : [[x, y], [x, -0.6]]; };
    for (const run of runs) { lay(run, face(skin), { mat: wall, surf, ...(skin ? { only: 'visual' as const } : {}) }); if (skin) lay(run, face(0), { mat: wall, surf, only: 'collision' }); }
  }
  lay(F.filter((q) => q.s >= (o.mouth ?? 0)), (q) => { const l = L(q.s) + skin, r = R(q.s) + skin, m = (r - l) / 2, w = (r + l) / 2; return Array.from({ length: 9 }, (_, i): [number, number] => { const a = (i / 8) * Math.PI; return [m + Math.cos(a) * w, H(q.s) + Math.sin(a) * o.vault]; }); }, { mat: o.ceil ?? wall, surf });
  return path;
}
