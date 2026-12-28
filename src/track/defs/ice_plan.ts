// PURRMAFROST, the plan: every place of the lap in one file, for the front and for the Backside. The lap is a flat eight on edge: out along +x over the snow, back
// along -x under it. Snow lies at about y = 6, the floor of the cavern at y = -72, and the submarine is the slide between them.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';

const RAD = Math.PI / 180;
const soft = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export interface Stop { p: V3; w?: number; bank?: number }
/** Heights: the stand, the foot and the top of the big waffle, the crest, the lake, the lip of the submarine, the cavern, the melted ice cream round the sundae. */
export const Y = { stand: 6, foot: 9, waffle: 21, crest: 37, top: 51, lake: 5.4, nose: 21, cave: -72, pool: 1.2, spine: -53 } as const;
/** The middle line of the start straight above and of the fish and the tunnel below. */
export const Z = 40;
export const LINE: V3 = [-118, Y.stand, Z];
/** Where the big waffle stands across the road (its front face), and how wide it is. */
export const WAFFLE = { x: -50, w: 19 };

export const STRAIGHT: Stop[] = [{ p: [-186, 6, Z], w: 11 }, { p: [-150, 6, Z], w: 10.5 }, { p: [-118, 6, Z], w: 10 }, { p: [-90, 6.2, Z], w: 9.5 }, { p: [-70, 8.8, Z], w: 9 }, { p: [WAFFLE.x, Y.foot, Z], w: 9 }];
/** From the top of the waffle round the raspberry scoop to the crest. */
export const TERRACE: Stop[] = [{ p: [-50, 21, 40], w: 9 }, { p: [-34, 21.6, 41], w: 8.5 }, { p: [-15, 24, 45], w: 8, bank: -4 }, { p: [5, 27.5, 45.5], w: 8, bank: -9 }, { p: [24, 31, 39], w: 8, bank: -9 }, { p: [38, 34, 24], w: 8, bank: -7 }, { p: [43.5, 36, 6], w: 8 }, { p: [49, 37, -9], w: 8, bank: 7 }, { p: [62, 37, -19.5], w: 8, bank: 2.5 }, { p: [71, 37, -21.6], w: 8 }, { p: [77, 37, -22], w: 8 }];
/** The cherry sauce, a chute with sides. */
export const SAUCE: Stop[] = [{ p: [80, 31.5, -22], w: 8 }, { p: [100, 25, -24], w: 7.5, bank: 4 }, { p: [121, 16.6, -20], w: 7.5, bank: 5 }, { p: [141, 9, -13], w: 7.5 }, { p: [153, 6.6, -10], w: 8 }, { p: [160, 6.2, -8.6], w: 8 }];
/** Raspberry sorbet between the fish on sticks. */
export const WOOD: Stop[] = [{ p: [158, 6.2, -9], w: 8 }, { p: [175, 6, -4], w: 7.5, bank: -4 }, { p: [194, 6, -7], w: 7.5, bank: -7 }, { p: [210, 5.9, -21], w: 7.5 }, { p: [226, 5.7, -32], w: 8, bank: 5 }, { p: [238, Y.lake + 0.1, -34], w: 9 }];
export const LAKE = { x0: 236, x1: 292, z: -34, half: 21 };
/** What has melted off the mint scoop and run down to the lake, below the flight from the cherry: whoever does not glide comes down in it, and it takes him back to the road. */
export const MELT: Stop[] = [{ p: [79.6, 28.6, -47.6], w: 5.5 }, { p: [87, 31, -47.8], w: 5.5 }, { p: [96, 31.4, -47.3], w: 6.2 }, { p: [106, 30.9, -46.6], w: 7 }, { p: [118, 30.4, -45.8], w: 7 }, { p: [129, 29.4, -45], w: 7 }, { p: [141, 26.2, -44.5], w: 7 }, { p: [153, 22.2, -44], w: 7 }, { p: [165, 18.4, -43.6], w: 7 }, { p: [177, 16.1, -43.6], w: 7 }, { p: [189, 15, -44], w: 7 }, { p: [201, 13.6, -45], w: 7 }, { p: [213, 10.6, -46.6], w: 7 }, { p: [224, 7.4, -48.6], w: 7 }, { p: [234, 5.8, -50], w: 7 }, { p: [243, Y.lake + 0.06, -50.6], w: 7 }];
/** The Backside's: off the raspberry scoop and down beside the start. It stands here because the snow has to make room. */
export const RUNNY: Stop[] = [{ p: [-7, 33.4, -7], w: 5 }, { p: [-16, 29.4, -2.4], w: 6 }, { p: [-27, 24.6, 3], w: 6.6 }, { p: [-39, 19.8, 9], w: 6.6 }, { p: [-51, 16.4, 14.4], w: 6.6 }, { p: [-61, 14.8, 18], w: 6.4 }, { p: [-71, 12.7, 21], w: 5.8 }, { p: [-79, 10.2, 23.6], w: 5 }, { p: [-86, 7.8, 25.8], w: 4.4 }];
/** Round the iceberg and up to the tongue. */
export const TURN = { x: 288, z: 3, r: 37 };
export const BEND: Stop[] = Array.from({ length: 10 }, (_, i) => { const a = (i / 9) * Math.PI, u = i / 9; return { p: [TURN.x + Math.sin(a) * TURN.r, Y.lake + 0.1 + (Y.nose - Y.lake) * (u * u * (3 - 2 * u)), TURN.z - Math.cos(a) * TURN.r] as V3, w: 8.5, bank: 9 * Math.sin(a) }; });

/** The penguins' slide: where one ends up who does not turn at the end of the lake. */
export const SLIDE: Stop[] = [{ p: [288, Y.lake + 0.05, -36], w: 5 }, { p: [306, Y.lake - 0.3, -41], w: 4.2 }, { p: [326, Y.lake, -39.5], w: 3.8, bank: 14 }, { p: [342, 5.8, -26], w: 3.8, bank: 20 }, { p: [350.5, 6.8, -4], w: 3.8, bank: 20 }, { p: [350, 8.2, 16], w: 3.8, bank: 18 }, { p: [344.5, 9.3, 31], w: 4.2, bank: 16 }, { p: [334, 10.2, 40.6], w: 5, bank: 6 }];
/** Asleep at the end of it, on his back. Very springy. */
export const WALRUS: V3 = [326, 10, 43];

/** The Naptilus: the threshold of its mouth, which way it points (0 = +z), how far its nose is up, and how long its floor is. Local z runs from nose to tail, y = 0 is the floor. */
export const SUB = { at: [268.8, Y.nose + 1.78, Z] as V3, yaw: -90, pitch: 23.5, l: 152, r: 9.4, hull: 15, axis: 4.8 };
/** A point of the submarine in the world: `f` along the floor from the mouth, `side` to the left, `up` off the floor. */
export const sub = (f: number, side = 0, up = 0): V3 => { const c = Math.cos(SUB.pitch * RAD), s = Math.sin(SUB.pitch * RAD), a = SUB.yaw * RAD, h = f * c + up * s; return [SUB.at[0] + Math.sin(a) * h + Math.cos(a) * side, SUB.at[1] - f * s + up * c, SUB.at[2] + Math.cos(a) * h - Math.sin(a) * side]; };
/** Height of its floor over the straight line: level with the tongue at first, and a kink upwards before the hole where the rudder was. */
export const subFloor = (f: number): number => { const dip = Math.max(0, 9 - f), kick = Math.max(0, f - (SUB.l - 16)); return -dip * dip * 0.024 + kick * kick * 0.0135; };
/** The torpedo slide: an open chute along her left side, level at first, so that the floor drops away below it. */
export const CHUTE = { from: 3, to: SUB.l - 7, side: 6.1, w: 2.5 };
export const chuteUp = (f: number): number => { const u = Math.min(1, Math.max(0, (f - CHUTE.from) / 22)); return subFloor(Math.min(f, SUB.l - 16)) * (1 - u) + 4.4 * u * u * (3 - 2 * u) + 0.12; };
/** Distance of a place from the middle line of the hull, and how far along it. */
export const inSub = (x: number, y: number, z: number): [number, number] => { const a = sub(0, 0, SUB.axis), b = sub(SUB.l, 0, SUB.axis), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = SUB.l, u = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / L, k = u / L; return [Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k, z - a[2] - dz * k), u]; };

/** The fish: from the root of its tail to the tip of its jaw, along z = Z. */
export const FISH = { tail: 72, neck: -8, jaw: -35, rib: 15 };
/** Height of its back: a hump behind the head, then the skull slopes down to the snout. */
export const spine = (x: number): number => (x < FISH.neck ? Y.spine + 0.5 - (FISH.neck - x) * 0.42 : Y.spine + 0.5 + 2.2 * Math.sin(((x - FISH.neck) / (FISH.tail - FISH.neck)) * Math.PI) - 1.5 * soft(50, 72, x));
/** Out of the jaws, past the things in the ice, to the blue chimney. */
export const GALLERY: Stop[] = [{ p: [96, Y.cave, Z], w: 11 }, { p: [70, Y.cave, Z], w: 9 }, { p: [30, Y.cave, Z], w: 8 }, { p: [-10, Y.cave, Z], w: 8 }, { p: [-46, Y.cave, Z], w: 8 }, { p: [-67, Y.cave, 31], w: 8 }, { p: [-76, Y.cave, 10], w: 8 }, { p: [-77, Y.cave + 0.4, -14], w: 8 }, { p: [-86, Y.cave + 1, -38], w: 8, bank: -5 }, { p: [-107, Y.cave + 1.6, -48], w: 8 }, { p: [-136, Y.cave + 2, -48], w: 8 }, { p: [-160, Y.cave + 2, -38], w: 8, bank: -5 }, { p: [-170, Y.cave + 2, -14], w: 8 }, { p: [-181, Y.cave + 2, 10], w: 8.5 }, { p: [-198, Y.cave + 2, 29], w: 9 }];
export const CHIMNEY = { x: -216, z: 37, r: 11, y: Y.cave + 2 };
/** Him: his block, the wall behind it with the shape of somebody in a hurry, and the way he takes. */
export const HIM = { x: -84, z: 47, wall: -101 };
/** The big one: an alcove in the wall one runs towards after the mouse. */
export const MOTH = { x: -84, z: -62 };
export const ESCAPE: Stop[] = [{ p: [HIM.wall + 9, Y.cave, Z], w: 7 }, { p: [HIM.wall - 8, Y.cave, Z], w: 5.5 }, { p: [-124, Y.cave + 0.4, 43], w: 6.5 }, { p: [-146, Y.cave + 1, 45], w: 6.5 }, { p: [-168, Y.cave + 1.6, 41], w: 6.5 }, { p: [-190, Y.cave + 1.96, 37], w: 7 }];

// ------------------------------------------------------------------------------------------------- the lie of the land

const hum = (x: number, z: number): number => Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.063) + 0.6 * Math.sin(x * 0.031 - z * 0.043 + 2) + 0.35 * Math.sin(x * 0.17 + z * 0.13);
/** Places where the ground is open: lines with a height and a half-width. */
interface Open { a: V3; b: V3; half: number }
const along = (stops: Stop[], extra: number): Open[] => { const F = G.curve(stops, { step: 7 }); return F.slice(1).map((f, i) => ({ a: [F[i].pos.x, F[i].pos.y, F[i].pos.z], b: [f.pos.x, f.pos.y, f.pos.z], half: f.w + extra })); };
/** [how far outside of all of them, the height of the nearest]. */
function nearest(list: Open[], x: number, z: number): [number, number] {
  let d = 1e9, y = 0; for (const o of list) { const dx = o.b[0] - o.a[0], dz = o.b[2] - o.a[2], u = Math.min(1, Math.max(0, ((x - o.a[0]) * dx + (z - o.a[2]) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(x - o.a[0] - dx * u, z - o.a[2] - dz * u) - o.half; if (e < d) { d = e; y = o.a[1] + (o.b[1] - o.a[1]) * u; } } return [d, y];
}
/** The hollow the sundae stands in, full of what has melted. */
export const POOL = { x: 20, z: 8, r: 72 };
/** The square in front of the ice-cream stand, seaward of the start straight. */
export const SQUARE = { x: -128, z: 62, half: 17 };
const ABOVE: Open[] = [...along(STRAIGHT, 3), { a: [-150, 6, SQUARE.z], b: [-104, 6, SQUARE.z], half: SQUARE.half }, ...along(SAUCE.slice(1).map((q, i) => ({ ...q, p: [q.p[0], q.p[1] - [3, 3, 1.6, 0.4, 0][i], q.p[2]] as V3 })), 4), ...along(WOOD, 3), { a: [331, 9, 42], b: [313, 9, 42.5], half: 7 }, { a: [LAKE.x0 + 14, Y.lake, LAKE.z], b: [LAKE.x1 - 12, Y.lake, LAKE.z], half: LAKE.half }, { a: [CHIMNEY.x, 5, CHIMNEY.z], b: [-186, 6, Z], half: 17 }];
const HIGH: Open[] = along([...BEND.map((q) => ({ ...q, bank: 0 })), { p: [270, Y.nose, Z], w: 8 }], 2.5);
const RUN: Open[] = along(MELT, 2.4), RUN_B: Open[] = along(RUNNY, 2.4);
const GULLY: Open[] = along(SLIDE.map((q) => ({ ...q, bank: 0 })), 2.2);
/** The snow. Dunes too steep to climb stand on both sides of everything one runs on. */
export function snow(x: number, z: number): number {
  const [d, y] = nearest(ABOVE, x, z), dune = 9.5 + 3.4 * hum(x, z) - (x < -40 && z < Z ? 4 + 1.6 * hum(x, z) : 0) /* the sundae should be seen from the start */, wide = soft(-1, 10.5, d); let h = y - 0.12 - 0.8 * soft(-1.6, -4.6, d) + wide * (dune + 0.4 * hum(x * 2.6, z * 2.4)) - 9 * soft(26, 90, d);
  { const q = Math.hypot(x - POOL.x, z - POOL.z) - POOL.r; if (x > WAFFLE.x - 26 && q < 14) h = Math.min(h, h * soft(-3, 13, q) - 3 * (1 - soft(-3, 13, q))); }
  { const e = Math.max(Math.abs(x - (LAKE.x0 + LAKE.x1) / 2) - (LAKE.x1 - LAKE.x0) / 2, Math.abs(z - LAKE.z) - LAKE.half); h -= 2.2 * soft(-0.5, -4, e); } // the lake has a bottom
  // the last bend climbs: a bank of snow under it, the iceberg inside, a gully outside
  { const [e, yy] = nearest(HIGH, x, z), k = soft(9, 0, e); if (k > 0) h = h * (1 - k) + (yy - 0.35 - 1.5 * soft(0.6, -1.4, e)) * k; }
  { const [e, yy] = nearest(GULLY, x, z), k = soft(6, 0.5, e); if (k > 0) h = h * (1 - k) + (yy - 1.6) * k; }
  if ((x > 80 && x < 250 && z < -30 && z > -66) || (x > -100 && x < -50 && z > 4 && z < 44)) { const [e, yy] = nearest(x > 0 ? RUN : RUN_B, x, z), k = soft(6, 0.5, e); if (k > 0) h = h * (1 - k) + Math.min(h, yy - 0.5) * k; } // they cut into the bank where they come down
  // out at sea there is no snow
  const edge = Math.max(Math.abs(x - 56) - 350, Math.abs(z - 8) - 150); return h - 26 * soft(-34, 22, edge + 10 * hum(x * 0.7, z * 0.7));
}
/** How far a place on the snow is from the edge of the nearest road, square or lake (below 0: on it). */
export const clear = (x: number, z: number): number => Math.min(nearest(ABOVE, x, z)[0], nearest(HIGH, x, z)[0], nearest(GULLY, x, z)[0]);
/** The same for a lane of melted ice cream, which only one side of the race has. */
export const beside = (stops: Stop[]): ((x: number, z: number) => number) => { const R = along(stops, 2.4); return (x, z) => nearest(R, x, z)[0]; };
const BELOW: Open[] = [...along(GALLERY.slice(5), 5), { a: [104, Y.cave, Z], b: [40, Y.cave, Z], half: 30 }, { a: [40, Y.cave, Z], b: [-44, Y.cave, Z], half: 27 }, { a: [-44, Y.cave, Z], b: [-76, Y.cave, 34], half: 17 }, { a: [-76, Y.cave, 38], b: [HIM.wall + 5, Y.cave, 41], half: 10 }, { a: [MOTH.x, Y.cave + 0.9, MOTH.z + 9], b: [MOTH.x, Y.cave + 0.9, MOTH.z - 2], half: 11.5 }, { a: [CHIMNEY.x, CHIMNEY.y, CHIMNEY.z], b: [-200, CHIMNEY.y, 33], half: 16 }];
const DUG: Open[] = along(ESCAPE.slice(1), 1.2);
const GALLERY_BED: Open[] = along(GALLERY.slice(5), 0);
/** The ground stays below a road, or its triangles come up through the edge. */
const dip = (x: number, z: number): number => 0.95 * soft(3.4, 0.6, nearest(GALLERY_BED, x, z)[0]) * soft(14, 24, Math.hypot(x + 76, z - 42)) /* but level where one runs off it towards the tunnel */;
/** The floor of the cavern, which becomes its walls. */
export function floor(x: number, z: number): number { const [d, y] = nearest(BELOW, x, z), [e, yy] = nearest(DUG, x, z), wall = Math.max(0, d) * 2.7 + 5 * soft(0, 5, d) + (d > 0 ? 1.8 * hum(x * 1.3, z * 1.4) * soft(2, 12, d) : 0), a = y - 0.12 - dip(x, z) + 0.5 * soft(-4, -1, d) + Math.min(62, wall), b = yy - 0.12 + Math.min(60, Math.max(0, e) * 6); return Math.min(a, b); }
/** How far a place is into the walls (below 0: on open ground). */
export const wallAt = (x: number, z: number): number => Math.min(nearest(BELOW, x, z)[0], nearest(DUG, x, z)[0]);
/** Its roof: low over the passages, a dome over the fish. */
export function roof(x: number, z: number): number { const big = soft(34, -14, Math.hypot(Math.max(0, Math.abs(x - 44) - 86), z - Z)); const [e, yy] = nearest(DUG, x, z), dug = soft(3, 1, e) * soft(-104, -110, x) * soft(-200, -186, x); const h = -46 + 33 * big + 2.6 * hum(x * 1.7, z * 1.9) + 0.9 * hum(x * 4.1, z * 3.7); return h * (1 - dug) + (yy + 11.5) * dug; }
