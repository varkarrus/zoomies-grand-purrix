// KITTEN SCHOOL, part 1: the plan. Every place as numbers; road, routes and furniture are all built from these. 10 units per metre.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';

export interface Pt { p: V3; w: number }

/** The attic: the ridge of the roof runs along x, gables at x0 and x1, low walls at z = -94 and 94. */
export const ROOM = { x0: -146, x1: 164, z: 94, low: 26, ridge: 100 } as const;
/** A place on the inside of the roof: x, side of the ridge, distance up the boards from the wall, and how far outward. In its frame z runs up the roof, y out of it. */
export const onRoof = (x: number, s: 1 | -1, u: number, out = 0): { p: V3; rot: V3 } => { const a = Math.atan2(ROOM.ridge - ROOM.low, ROOM.z); return { p: [x, ROOM.low + u * Math.sin(a) + out * Math.cos(a), s * (ROOM.z - u * Math.cos(a) + out * Math.sin(a))], rot: [(-a * 180) / Math.PI, s > 0 ? 180 : 0, 0] }; };
/** The four lanes (z), the way between lane 1 and lane 2 (x), and the finish line on lane 1 (x). */
export const LANE1 = -76, LANE2 = 66, LANE3 = 8, LANE4 = -33, LINK = 132, LINE = 14;

/** Points round a bend. Compass angles: 0 is the +z side of the centre, 90 the +x side; falling angles turn right. */
export const bend = (cx: number, cz: number, r: number, a0: number, a1: number, n: number, w: number, y: (a: number) => number = () => 0): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n, q = (a * Math.PI) / 180; return { p: [cx + r * Math.sin(q), y(a), cz + r * Math.cos(q)] as V3, w }; });
const straight = (w: number, ...p: V3[]): Pt[] => p.map((q) => ({ p: q, w }));

/** Seconds since somebody first drove into the trigger zone of that name (negative: not yet). `t0`: when it happens by the clock, before the final lap of a race. */
export const since = (t: number, ctx: MotionContext, zone: string, t0: number): number => (ctx.finalT < 0 ? t - t0 : ctx.fired?.[zone] === undefined ? -1 : t - ctx.fired[zone]);
export const ease = (x: number): number => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------------------------------------ furniture

/** Toy bricks to hop up, a gap full of cushions, the brick behind it, the picture book, the pillow that gives the kitten back. */
export const STEPS = [{ x0: 68, x1: 82, y: 1.5 }, { x0: 54, x1: 68, y: 3 }, { x0: 42, x1: 54, y: 4.5 }] as const;
export const BRICK = { x0: 12, x1: 29, y: 3.9 } as const, BOOK = { x0: -4, x1: 12, y: 8.3 } as const, PILLOW = { x0: -46, x1: -22, y: 1.8 } as const;
export const CHEST = { x0: -113, x1: -86, z0: 28, z1: 63, y: 5.5 } as const;
/** The cat tree: two storeys of sisal, met head-on from the -x side. A ramp leads up to each: from its end the edge is in sight at once, and a leap pressed too late nearly always becomes a vault instead of a somersault backwards. */
export const TREE = { x0: -66, x1: -57, x2: -34, z0: 0, z1: 20, y1: 8.5, y2: 18, foot: -79, foot2: -64.2, up1: 3.4, up2: 3.2 } as const;
export const UP = TREE.y2; // the height of lane 3
export const HAMMOCK = { x0: -34, x1: 32, z0: 0.4, z1: 20 } as const;
export const hammockY = (x: number, z: number): number => { const u = (x + 1) / 33, d = 1 - u * u, e = (z - LANE3) / 10; return UP - 6.5 * d + 2.6 * e * e * Math.sqrt(Math.max(0, d)); };
export const POST = { x0: 32, x1: 44, z0: 0, z1: 20 } as const;
export const HOUSE = { x0: 44, x1: 90, z0: 8.8, z1: 30, h: 32 } as const;
export const PIT = { x0: 44, x1: 84, y: 15.6, ramp: 79 } as const;
export const WARDROBE = { x0: 82, x1: 150, z0: -51, z1: -19, y: 27, door: 117 } as const;

// ------------------------------------------------------------------------------------------------ the road

/** Lane 4 from the foot of the wardrobe, the hairpin, and lane 1 up to the finish line. */
const BACK: Pt[] = [...straight(9, [79, 0, LANE4], [50, 0, LANE4], [20, 0, LANE4], [-10, 0, LANE4], [-34, 0, LANE4], [-52, 0, LANE4], [-70, 0, LANE4]), ...bend(-84, -54.5, 21.5, 0, -180, 6, 8.5), ...straight(9, [-68, 0, LANE1], [-50, 0, LANE1], [-30, 0, LANE1], [-8, 0, LANE1])];
/** From the finish line through the wardrobe to the first toy brick. */
const AWAY: Pt[] = [...straight(9, [LINE, 0, LANE1], [32, 0, LANE1], [50, 0, LANE1], [68, 0, LANE1], [85, 0, LANE1]), ...bend(100, -44, 32, 180, 90, 5, 9), ...straight(8, [LINK, 0, -31], [LINK, 0, -14], [LINK, 0, 4], [LINK, 0, 21]), ...bend(100, 34, 32, 90, 0, 5, 9), { p: [92, 0, LANE2], w: 9 }, { p: [82.2, 0, LANE2], w: 9 }];
export const ROAD_A: Pt[] = [...BACK, ...AWAY];
/** From the pillow round the toy chest to the foot of the cat tree. */
export const ROAD_B: Pt[] = [
  ...straight(9, [-46, 0, LANE2], [-62, 0, LANE2]), { p: [-75, 0, 70.2], w: 9 }, { p: [-85.5, 0, 76], w: 8.6 }, ...bend(-96, 45, 34, 0, -180, 10, 8.5), ...straight(8, [-83, 0, 11], [-73, 0, 11], [TREE.x0, 0, 11]),
];
const climbY = (a: number): number => 20 + 7 * Math.min(1, a / 112);
/** The railway viaduct, from the ball pit up to the top of the wardrobe. */
export const TRACK: Pt[] = [{ p: [PIT.x1, UP, 4.6], w: 5.5 }, { p: [89, UP + 0.2, 5.4], w: 5.5 }, { p: [94.5, 18.9, 7.3], w: 5.5 }, ...bend(100, -12.5, 20.5, 0, 112, 7, 5.5, climbY)];
export const ROOF: Pt[] = [...bend(100, -12.5, 20.5, 112, 180, 4, 6.5, () => WARDROBE.y), { p: [91, WARDROBE.y, LANE4], w: 6.5 }, { p: [WARDROBE.x0, WARDROBE.y, LANE4], w: 6.5 }];
/** The fan on the wardrobe blows along lane 4: whoever glides gets there first. */
export const BREEZE = { x0: 48, x1: 82, y0: 5, y1: 46, push: 11 } as const;
/** The railing of the viaduct, on the inside of the bend. It ends on a suitcase, two units above the roof: a runway for those who can balance. */
export const CASE = { x0: 84.4, x1: 98.8, z: -26.8, y: WARDROBE.y + 2 } as const;
export const RAILING: V3[] = [[93.5, 20.2, 2.9], [97, 21, 3.6], ...bend(100, -12.5, 16.2, 0, 120, 6, 1, (a) => climbY(a) + 1.9).map((q) => q.p), [110, 29.1, -24.4], [105, 29.3, -26.3], [100.2, 29.4, -26.8]];

// ------------------------------------------------------------------------------------------------ the routes

const hang = (x: number): Pt => ({ p: [x, hammockY(x, LANE3), LANE3], w: 6 });
export const MAIN: RouteNode[] = [
  ...AWAY.slice(0, -1),
  { p: [86.4, 0, LANE2], w: 8, jump: 'tap' }, { p: [77, 1.5, LANE2], w: 8 }, { p: [72, 1.5, LANE2], w: 8, jump: 'tap' }, { p: [62.6, 3, LANE2], w: 8 }, { p: [58, 3, LANE2], w: 8, jump: 'tap' }, { p: [49.4, 4.5, LANE2], w: 8 }, { p: [44.6, 4.5, LANE2], w: 7, jump: 'hold' },
  { p: [23, BRICK.y, LANE2], w: 7 }, { p: [12, BRICK.y, LANE2], w: 6.5 }, { p: [-1.6, 7.7, LANE2], w: 6, jump: 'hold' }, { p: [-25.4, PILLOW.y, LANE2], w: 7, air: true }, { p: [-60, 0, LANE2], w: 8.5, tag: 'chest' },
  ...ROAD_B.slice(2, -3), { p: [-84, 0, 11], w: 8, tag: 'den' }, { p: [TREE.foot, 0, 11], w: 7 },
  { p: [-71.4, 2, 11], w: 6, jump: 'hold' }, { p: [-66.6, 5, 11], w: 5, climb: true }, { p: [-64.4, TREE.y1, 11], w: 5 }, { p: [-62, 9.5, 11], w: 5, jump: 'hold' }, { p: [-57.6, 13, 11], w: 5, climb: true }, { p: [-55, UP, 11], w: 5 },
  { p: [-48, UP, 10.4], w: 6, tag: 'shelf' }, { p: [-40, UP, 9], w: 6 }, hang(-33), hang(-20), hang(-8), hang(4), hang(18), hang(30), { p: [36.4, UP, 7], w: 5, tag: 'post' },
  { p: [43.4, UP, 5], w: 3.8, air: true }, { p: [52, PIT.y, 4.4], w: 3.4 }, { p: [62, PIT.y, 4.4], w: 3.4 }, { p: [PIT.ramp, PIT.y, 4.4], w: 3.4 }, { p: [PIT.x1, UP, 4.6], w: 4 }, { ...TRACK[1], tag: 'porch' }, TRACK[2], { ...TRACK[3], tag: 'bridge' }, ...TRACK.slice(4), ...ROOF.slice(1, -2), { p: [91, WARDROBE.y, LANE4], w: 6, tag: 'roof' },
  { p: [WARDROBE.x0 + 1.6, WARDROBE.y, LANE4], w: 6, jump: 'glide' }, { p: [-22, 0, LANE4], w: 9, tag: 'down' }, ...BACK.slice(4),
];
/** The toy chest: over it instead of round it. */
export const OVER: RouteNode[] = [{ p: [-69, 0, 62.6], w: 4 }, { p: [-77.4, 0, 58.2], w: 4, jump: 'hold' }, { p: [-90, CHEST.y, 53.6], w: 4 }, { p: [-100, CHEST.y, 47.6], w: 4 }, { p: [-104.6, CHEST.y, 38], w: 4 }, { p: [-103, CHEST.y, 30], w: 4, air: true }, { p: [-97, 0, 20], w: 4.5 }, { p: [-90, 0, 13.4], w: 5 }];
/** Along the sisal back of the bookcase, above the hammock. */
export const ALONG: RouteNode[] = [{ p: [-43, UP, 6.6], w: 3 }, { p: [-37, UP, 3.6], w: 3, jump: 'hold' }, { p: [-26, 20.4, 0.7], w: 2, wall: 'L' }, { p: [25, 20.6, 0.7], w: 2, jump: 'hold' }];
/** From wall to wall over the ball pit. */
export const ACROSS: RouteNode[] = [{ p: [39.6, UP, 4.8], w: 3 }, { p: [42.6, UP, 3], w: 3, jump: 'hold' }, { p: [53, 20.8, 0.4], w: 2, wall: 'L' }, { p: [59, 21, 0.4], w: 2, jump: 'hold' }, { p: [72, 22, 8.1], w: 2, wall: 'R' }, { p: [86, 21, 7.9], w: 2.4, air: true }];
/** On the railing instead of between the rails, and off the suitcase. */
export const BALANCE: RouteNode[] = [{ p: [90.8, 18.4, 3.4], w: 2.5, jump: 'tap' }, ...RAILING.slice(1, -1).map(([x, y, z]): RouteNode => ({ p: [x, y + 0.25, z], w: 1, rail: true })), { p: [100.2, 29.6, CASE.z], w: 1, air: true }, { p: [95.6, CASE.y, CASE.z], w: 1.8 }, { p: [CASE.x0 + 1.4, CASE.y, CASE.z], w: 1.8, jump: 'glide' }];
