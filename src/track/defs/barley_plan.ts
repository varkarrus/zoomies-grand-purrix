// BARLEY THERE, part 1: the plan. Where everything is, how high the land lies, and the few shapes all other parts are built from.
// About 4 units are a metre. +x is east, where the sun comes up; the farm stands on the western hill, the hops on the eastern one, and between them lies the valley with last night's fog in it.
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';

export type XZ = [number, number];
export const RAD = Math.PI / 180;
/** Half the width of the road, and of what the route calls the road. */
export const W = 9, LANE = 7.5;

/** From where the mill wheel sets one down, past the line, down the barley to the edge of the hill. */
export const BARLEY: V3[] = [[-152, 64, -76], [-128, 64, -76], [-104, 64, -76], [-88, 63.8, -76], [-76, 61.6, -76], [-62, 57.8, -75.6], [-44, 53.6, -68], [-30, 51, -50], [-26, 48.6, -28], [-31, 46, -5], [-37, 43.2, 17], [-36, 40, 37], [-25, 36, 56]];
export const LINE: V3 = [-92, 64, -76];
/** From the hay wagon round the low field, through the village and up to the back wall of the barn. */
export const LOW: V3[] = [[-5, 4, 91], [2, 3.6, 103], [11, 2.2, 121], [27, 1, 139], [51, 1, 148], [76, 1, 141], [93, 1, 121], [96, 1, 96], [84, 1.3, 75], [63, 1.8, 62], [46, 2.5, 45], [39, 3, 24], [46, 3, 3], [65, 3.2, -9], [87, 4.2, -6], [103, 6.4, 8], [112, 8, 24], [119.6, 8, 40.3], [127.2, 8, 56.6]];
/** Up through the hops and round to where the water begins. */
export const HOPS: V3[] = [[178, 27.6, 97.4], [200, 31.6, 93.6], [216, 36, 78], [221, 41, 55], [211, 46.5, 32], [192, 52, 13], [180, 58, -10], [181, 64, -34], [185, 69, -57], [178, 72, -79], [159, 72.4, -94], [134, 72, -101]];
/** The mill race: four weirs, then the wheel. */
export const RACE: V3[] = [[134, 72, -101], [112, 71.4, -103], [84, 70.8, -103.6], [70, 70.4, -103.8], [62, 65.6, -104], [48, 65.2, -104], [22, 64.6, -104], [14, 59.8, -104], [0, 59.4, -104], [-26, 58.8, -104], [-34, 54, -104], [-48, 53.6, -104], [-74, 53, -104], [-82, 48.2, -104], [-96, 47.6, -104], [-124, 46.4, -104], [-140, 46, -104]];
/** The barn: its door, which way one runs through it (degrees), how long it is inside, floor and hay door. */
export const BARN = { at: [112, 8, 24] as V3, yaw: 25, len: 36, half: 12, floor: 8, top: 25, porch: 14 } as const;
/** The roof one leaps to next: a long slope up to the ridge, from where one leaps on. The middle of it at the height of the eaves, the way one crosses it, how long that way is, where on it the ridge is, how long the ridge. */
export const ROOF = { at: [154.6, 24.4, 89] as V3, yaw: 68, len: 27, ridge: 23, wide: 28, rise: 4.2 } as const;
/** The mill wheel: its axle, its radius to the middle of the paddles. */
export const WHEEL = { at: [-160, 57, -104] as V3, r: 11 } as const;
/** What the wheel does with a cat, from the end of the race to the farm: in between the paddles at the bottom, round on the inside like a hamster, out at the top. */
export const LIFT: V3[] = [[-151, 46.6, -104], [-161, 47.8, -104], [-167.6, 51.6, -104], [-169.4, 58, -103.8], [-165.6, 64.6, -103], [-157, 68.2, -101.4], [-146, 69.6, -93], [-135, 67, -81.6], [-122, 64.1, -76]];

/** The pond in the low field, the mill pond under the barley, the brook between them. */
export const POND = { at: [57, 104] as XZ, r: 21 }, MILLPOND = { at: [0, -22] as XZ, rx: 15, rz: 36 };
export const BROOK: XZ[] = [[44, 88], [36, 76], [28, 64], [24, 50], [21, 34], [14, 18], [6, 4]];
export const WATER_Y = 0.15;
/** The hill with the windmill on it. */
export const KNOLL = { at: [0, 56] as XZ, r: 25, h: 31 } as const;
/** The old main road, straight over the pond. */
export const FLOCK: V3[] = [[11.6, 2.15, 121.6], [15.7, 1.9, 125.2], [21.5, 1.6, 127.5], [27.7, 1.4, 127.7], [33.7, 1.27, 125.8], [39, 1.2, 121.5], [51, 1.2, 107], [63.3, 1.2, 92.2], [66.6, 1.25, 86], [67.3, 1.35, 78.8], [65.2, 1.52, 72.1], [60.8, 1.76, 66.8], [54.6, 2.08, 62.4]];
/** The sunken lane. */
export const HOLLOW: V3[] = [[95, 0.85, 92], [92.4, 0.98, 80], [90.2, 0.95, 68], [87.6, 0.3, 58], [82, -2.6, 46], [75.8, -4, 34.6], [72.8, -2.6, 24], [72.6, -0.5, 14.7], [74.1, 1.4, 8], [78.3, 3.2, 2.4], [84.5, 3.86, -0.7], [91.4, 4.2, -1], [97.8, 4.6, 1.6]];
/** The milk cable: from the end of the barley round over the low field, down to the well in the village. */
export const CABLE: V3[] = [[-34.6, 38.6, 62], [-29, 37.6, 73], [-17, 34.8, 89], [-4, 32, 106], [8, 29, 126], [26, 26.6, 146], [51, 24.6, 154], [78, 22.6, 146], [97, 20.6, 123], [100.5, 18.4, 97], [88, 15.4, 73.4], [67, 11.4, 60], [52, 8.4, 49]];
/** The deck it leaves from: beside the last of the barley, on the right. */
export const STATION = { at: [-37.6, 36.6, 55.4] as V3, yaw: 30, wide: 5.6, len: 15 } as const;
/** From under the bell to the roof behind the barn. */
/** The way of whoever stands under the bell when it rings: out over the church, round over the green, onto the roof of the other barn. */
export const RUNG: V3[] = [[60.4, 35, 21.6], [66.4, 38.2, 17.4], [76, 40.8, 23], [90, 42.2, 38], [108, 41, 55.4], [128, 36.4, 71.6], [141, 29.6, 81.6], [146.4, 25.7, 85.8]];
/** Flags from the tower to a pole on the near corner of the other barn, beside where everybody lands. */
export const BUNTING: V3[] = [[65.2, 33.8, 30.4], [84, 31.6, 41], [106, 30.4, 56.6], [124, 29.9, 78], [139.1, 29.8, 96.7]];
/** The terraces one can take instead of the road through the hops: floors as [x, z] of their middle, half width, from z to z, height. The walls between them are hung with hop strings. */
export const TERRACES = [{ x: 201.4, half: 8.4, z0: 89, z1: 61, y: 31 }, { x: 197, half: 12.8, z0: 61, z1: 39, y: 41.6 }, { x: 185, half: 7, z0: 39, z1: 24, y: 52 }] as const;
/** From the last of them back to the road. */
export const LINK: V3[] = [[185, 52.05, 26], [183.7, 52.9, 18], [183.8, 53.3, 9.4]];
/** The hay elevator: foot and head. */
export const ELEVATOR: [V3, V3] = [[149, 5.2, 120], [181, 29.2, 104.6]];
/** The path from the corner past the barn door and round the yard to the lift. */
export const ROUND: V3[] = [[103, 4.8, -3.4], [114, 5.9, 1], [124.6, 6.1, 8.4], [133.6, 5.8, 18], [140.4, 5.5, 30], [146.6, 5.3, 45], [146, 5.2, 64], [136.6, 5.2, 84], [133, 5.2, 103], [138.6, 5.12, 115.6], [145.6, 5.02, 119]];
export const YARD = { at: [148, 92] as XZ, r: 34, y: 5 } as const;
/** The spur in the first bend where the sheep are counted. */
export const SPUR = { at: [-27, -80.5] as XZ, r: 13, y: 53.6 } as const;
/** The church tower of the village: its middle, half its width, the height of the floor under the bell. */
export const TOWER = { at: [59.5, 26] as XZ, half: 5, floor: 32 } as const;

// ------------------------------------------------------------------------------------------------------------------- land

type P5 = readonly [x: number, y: number, z: number, tx: number, tz: number];
const line = (list: V3[], step = 3): P5[] => G.curve(list.map((p) => ({ p })), { step }).map((f) => [f.pos.x, f.pos.y, f.pos.z, f.tan.x, f.tan.z] as const);
const low = line(LOW), farm = line(BARLEY), hops = line(HOPS), hollow = line(HOLLOW), hay = line(ELEVATOR), round = line(ROUND), brook = line(BROOK.map(([x, z]): V3 => [x, 0, z]));
export const smooth = (a: number, b: number, x: number): number => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const nearest = (Q: P5[], x: number, z: number): { q: P5; d: number; i: number } => { let b = 1e9, i = 0; for (let j = 0; j < Q.length; j++) { const d = (Q[j][0] - x) ** 2 + (Q[j][2] - z) ** 2; if (d < b) { b = d; i = j; } } return { q: Q[i], d: Math.sqrt(b), i }; };

/** How far it is to the middle of the low road. */
export const toLow = (x: number, z: number): number => nearest(low, x, z).d;

/** A hill that carries a road: it rises on the right of the road and falls away steeply on its left, and at the ends where the road leaves it. */
function hill(Q: P5[], x: number, z: number, o: { verge: number; steep: number; rise: number; most: number; before: number; after: number }): number {
  const { q, d } = nearest(Q, x, z), first = Q[0], last = Q[Q.length - 1], right = -(x - q[0]) * q[4] + (z - q[2]) * q[3];
  const past = (x - last[0]) * last[3] + (z - last[2]) * last[4] - o.after, ahead = (first[0] - x) * first[3] + (first[2] - z) * first[4] - o.before;
  const off = Math.max(0, d - W - o.verge); let h = q[1] - 0.5 + (right > 0 ? Math.min(o.most, o.rise * Math.max(0, d - W - 2)) : -o.steep * off);
  h -= o.steep * (Math.max(0, past) + Math.max(0, ahead)); return h;
}
const wave = (x: number, z: number): number => 0.6 * Math.sin(x * 0.043 + 1) + 0.5 * Math.sin(z * 0.051 + x * 0.013) + 0.3 * Math.sin(x * 0.11 + z * 0.09);

/** Where the ground is. The same function lays the land and sets everything that stands on it. */
export function ground(x: number, z: number, lane = true): number {
  // the floor of the valley, drawn towards the low road wherever that runs
  const r = nearest(low, x, z), base = wave(x, z) - 0.1; let y = base + (r.q[1] - 0.3 - base) * (1 - smooth(10, r.q[1] > 5 ? 40 : 24, r.d));
  // what lies in it: a pond, a mill pond, a brook, a sunken lane
  const p = Math.hypot(x - POND.at[0], z - POND.at[1]) - POND.r, m = (Math.hypot((x - MILLPOND.at[0]) / MILLPOND.rx, (z - MILLPOND.at[1]) / MILLPOND.rz) - 1) * MILLPOND.rx, b = nearest(brook, x, z).d - 6.5;
  const wet = Math.min(p, m, b); y = y + (0.7 - y) * (1 - smooth(1, 9, wet)) * (r.d > 12 ? 1 : 0); y -= 3.6 * (1 - smooth(-3.5, 0.6, wet));
  const s = nearest(hollow, x, z); if (lane && s.d < 12) y = Math.min(y, s.q[1] - 1.2 + Math.max(0, s.d - 8.5) * 1.6);
  const yd = Math.hypot(x - YARD.at[0], z - YARD.at[1]) - YARD.r; if (yd < 14) y = y + (YARD.y - y) * (1 - smooth(0, 14, yd)) * smooth(10, 18, r.d) * smooth(8, 16, Math.hypot(x - 120, z - 41));
  const w = nearest(round, x, z); if (w.d < 12) y += (w.q[1] - 0.25 - y) * (1 - smooth(6, 12, w.d)) * smooth(13, 18, r.d); // a level shelf for the path round the barn
  const k = Math.hypot(x - KNOLL.at[0], z - KNOLL.at[1]) / KNOLL.r; if (k < 1) y += KNOLL.h * (1 - smooth(0.24, 1, k));
  const f = x < 45 ? hill(farm, x, z, { verge: z < -60 ? 3 : 2, steep: 1.7, rise: 0.12, most: 9, before: 90, after: 3 }) : -99, h = x > 95 ? hill(hops, x, z, { verge: 1.5, steep: 1.6, rise: 0.34, most: 16, before: 4, after: 2 }) : -99;
  let top = Math.max(f, h); if (x < -110 && z < -84) top = Math.min(top, 44.6 + Math.max(0, z + 92) * 2.2); // the ledge the water mill stands on
  top = Math.max(top, SPUR.y - 1.7 * Math.max(0, Math.hypot(x - SPUR.at[0], z - SPUR.at[1]) - SPUR.r));
  const t = TERRACES[0]; if (x > t.x - t.half && x < 210 && z > t.z1 + 1 && z < 83) top = Math.min(top, t.y - 0.8); // room for the first of the terraces
  const e = nearest(hay, x, z); if (e.d < 7) top = Math.min(top, e.q[1] - 1.4);
  // where a hill meets the valley: a soft foot instead of a crease, except under the road
  const soft = 7 * smooth(12, 22, r.d), k2 = Math.max(0, soft - Math.abs(y - top)); return Math.max(y, top) + (soft > 0 ? (k2 * k2) / (4 * soft) : 0);
}

// ----------------------------------------------------------------------------------------------------------------- shapes

/** Plain paint, coloured by its tint. */
export const flat = <O extends object = object>(tint: Hex | number, at: V3, o?: O): Prim & O => ({ mat: 'flat', tint, at, ...o }) as Prim & O;
/** The way one looks from a to b, in degrees. */
export const yawTo = (a: readonly number[], b: readonly number[]): number => Math.atan2(b[0] - a[0], b[b.length - 1] - a[a.length - 1]) / RAD;
/** A point `s` along and `off` to the right of a heading (degrees) from `at`. */
export const from = (at: V3, yaw: number, s: number, off = 0, y = 0): V3 => { const a = yaw * RAD; return [at[0] + Math.sin(a) * s - Math.cos(a) * off, at[1] + y, at[2] + Math.cos(a) * s + Math.sin(a) * off]; };
/** Beside a swept road: `s` along it, `off` to its right, standing on the ground; and the way the road runs there. */
export function beside(road: { at(s: number): G.Frame }, s: number, off: number, y?: number): [V3, number] {
  const f = road.at(s), g = road.at(s + 1.5), dx = g.pos.x - f.pos.x, dz = g.pos.z - f.pos.z, l = Math.hypot(dx, dz) || 1, x = f.pos.x - (dz / l) * off, z = f.pos.z + (dx / l) * off; return [[x, y === undefined ? ground(x, z) : f.pos.y + y, z], Math.atan2(dx, dz) / RAD];
}
