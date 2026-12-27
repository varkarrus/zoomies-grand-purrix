// ONCE UPON A TAIL, part 1: the plan. Where every scene of the story stands, its paints, its light, and the few shapes all the other parts are built from.
// Outdoors 4 units are a metre. +x is east, -z is north. Everything that has a place has it here, so that the Backside can run the same tale from its end.
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { smooth } from '../../core/math.ts';
import type { Prim, TrackKit } from '../kit.ts';

export type XZ = [number, number];
export const RAD = Math.PI / 180;

/** Points on part of a circle; 0 degrees = towards +z, 90 = towards +x. */
export const arc = (at: XZ, r: number, a0: number, a1: number, y0: number, y1: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (a0 + (a1 - a0) * t) * RAD; return [at[0] + r * Math.sin(a), y0 + (y1 - y0) * t, at[1] + r * Math.cos(a)]; });

/** Half the width of the road out of doors. */
export const W = 8;
/** Roads lie this much above the ground. */
export const U = 0.06;
/** Heights: the river bed, the town, the roofs of the wagons, the deck where one leaves them, the ogre's yard, the edge of his roof. */
export const Y = { bed: -10, town: 0, wagon: 8.8, deck: 9.6, yard: 38, roof: 50 } as const;

// ---------------------------------------------------------------------------------------------------------------- places

/** The straight with the finish line: its z, and the x of the line. One runs towards -x. */
export const START = { z: 195, line: 112, from: 168.5, to: 18 } as const;
/** Boot Street: from here to there, 110 units. `side` = across it, + = the right-hand (northern) side. */
export const STREET = { a: [3, 191] as XZ, b: [-92, 136.2] as XZ };
const sx = STREET.b[0] - STREET.a[0], sz = STREET.b[1] - STREET.a[1], sl = Math.hypot(sx, sz);
/** A place in Boot Street: `s` along it, `side` to the right of its middle; `rot` = the yaw of a house that stands there and looks at the street. */
export const street = (s: number, side = 0): { at: V3; rot: number } => { const dx = sx / sl, dz = sz / sl; return { at: [STREET.a[0] + dx * s - dz * side, 0, STREET.a[1] + dz * s + dx * side], rot: Math.atan2(side > 0 ? dz : -dz, side > 0 ? -dx : dx) / RAD }; };
export const STREET_YAW = Math.atan2(sx, sz) / RAD, STREET_LEN = sl;

/** The platform roof over the rails, and the ramp up to it. */
export const STATION = { x: -110, foot: 103, top: 62, edge: 30, y: 11 } as const;
/** The way of the king's train: out of one hill, round behind the station, round the bend, under the deck and into the next hill. */
export const RAILS: V3[] = [[-250, 0, 80], [-225, 0, 80], [-196, 0, 80], ...arc([-170, 20], 60, 0, 90, 0, 0, 6), [-110, 0, 0], ...arc([-40, -20], 70, 270, 180, 0, 0, 7), ...arc([-40, -125], 35, 0, 90, 0, 0, 4).slice(1), [-5, 0, -146], [-5, 0, -168]];
/** The curve one rides: middle and radius. */
export const BEND = { at: [-40, -20] as XZ, r: 70 } as const;
/** Boards over the rails. The train goes left underneath, cats go straight on. */
export const DECK = { x0: -47, x1: -7, z: -90, half: 10 } as const;
/** The river road from the foot of the drop to where it climbs out. */
export const RIVER: V3[] = [[3, Y.bed, -90], [22, Y.bed, -90], [45, Y.bed, -90], ...arc([45, -54], 36, 180, 90, Y.bed, Y.bed, 5).slice(1), [81, Y.bed, -42], [81, Y.bed, -30]];
/** Out of the canyon, round the marquis's fields and up along the ogre's rock to the foot of the hay wall. */
export const FIELDS: V3[] = [[81, Y.bed, -30], [81, -6.4, -16], [81, -2.4, 0], [81, 2, 18], [81, 4, 34], ...arc([117, 44], 36, 270, 450, 0, 0, 8).map((p): V3 => [p[0], 4.6 + (5 * (p[0] - 81)) / 72, p[2]]), [153, 11.4, 26], [153, 14.6, 4], [153, 18, -20], ...arc([177, -30], 24, 270, 180, 19.5, 24, 5), [186, 24, -54], [195, 24, -54]];
/** The last part of that road: it climbs along the rock, open on its left. */
export const RANCH_ROAD: V3[] = FIELDS.slice(FIELDS.findIndex((p) => p[0] === 153 && p[2] === 26), -2);
/** The wall of hay one climbs, and the ogre's yard on top of it. */
export const WALL = { x: 193, z: -54, foot: 24, half: 9, deep: 7 } as const;
/** Over his roofs, tile by tile. */
export const ROOF: V3[] = [[199, Y.yard, -54], [207, Y.yard, -54], [229, 46.4, -54], [236, 47, -53.4], ...arc([234, -18], 35, 170, 90, 47.2, 49, 5), [269, 49.6, -8], [267.6, Y.roof, 1]];
export const LEAP: V3 = [267.6, Y.roof, 1];
/** Where he comes down: the bend before the straight, and the lane down the dune. */
export const LANDING = { at: [168.5, 161] as XZ, r: 34, a: 70.6 };
const la = LANDING.a * RAD; const foot: XZ = [LANDING.at[0] + LANDING.r * Math.sin(la), LANDING.at[1] + LANDING.r * Math.cos(la)];
/** From the edge of the roof straight to the bend: x at a given z. */
export const laneX = (z: number): number => LEAP[0] + ((foot[0] - LEAP[0]) * (z - LEAP[2])) / (foot[1] - LEAP[2]);
/** Height of the dune under that lane. */
export const dune = (z: number): number => 13 * smooth(Math.min(1, Math.max(0, (150 - z) / 72)));
export const LANE: V3[] = [[laneX(70), 13.3, 70], ...[82, 94, 106, 118, 130, 142, 152, 162].map((z): V3 => [laneX(z), dune(z) + 0.3, z]), ...arc(LANDING.at, LANDING.r, LANDING.a, 0, 0.2, U, 5)];

// ------------------------------------------------------------------------------------------------------------ the other ways

/** Beside the rails, for whoever did not get up or fell off: round the inside of the train's bend and up to its deck. */
export const TRACKS: V3[] = [[-102.4, U, 124], [-97.4, U, 110], [-93.6, U, 95], [-92, U, 80], [-91.4, U, 50], [-91, U, 10], ...arc(BEND.at, 51, 270, 218, U, U, 4), ...arc(BEND.at, 51.5, 208, 188, 1.6, 6.4, 2), [-34, 8.3, -73.6], [-20, Y.deck, -75.6], [-7, Y.deck, -76]];
/** The boot: a shop one can climb. `s` along Boot Street, `side` off its middle, height of its rim. */
export const BOOT = { s: 70, side: 19, rim: 18 } as const;
/** The telegraph wire: from the boot over the bend to the train. */
export const WIRE: V3[] = (() => { const [x, , z] = street(BOOT.s + 5.6, BOOT.side).at; return [[x, 18.8, z], [x - 13, 19.2, z - 16], [-76, 18.8, 100], [-93, 17.4, 71], [-103, 15.4, 44], [-108.4, 13.4, 24], [-110, 11.8, 8]] as V3[]; })();
/** The king's road over the river, on a shelf of the rock: his coach stands in the middle of it. */
export const SHELF = 3.5;
export const COACH_ROAD: V3[] = [[5, SHELF + U, -73.4], [16, SHELF + U, -72.6], [32, SHELF + U, -72.5], [45, SHELF + U, -72.5], ...arc([45, -54], 18.5, 180, 90, SHELF + U, SHELF + U, 4).slice(1), [63.5, SHELF + U, -40], [63.5, SHELF + U, -20], [63.6, SHELF + U, 0], [65.4, SHELF + 0.15, 14], [70, SHELF + 0.3, 26], [75, 3.95, 36], [79.6, 4.3, 45]];
/** Through the corn, straight to the ogre's road. */
export const CORN: V3[] = [[82, 2.6, 21], [87, 4.4, 30], [98, 5.6, 34.6], [107, 6.2, 31], [117, 6.9, 26.5], [126, 7.6, 30], [134, 8.7, 36], [141.6, 9.8, 36.4], [148.6, 10.95, 30.6], [152.2, 12.2, 20]];
/** Last lap: in at the mouse hole and down through the rock. `door` = the hole in the wall of the house, `out` = where one comes out. */
export const HOLE: V3[] = [[221, Y.yard + U, -42], [225.4, Y.yard - 0.1, -39.6], [231, 35.4, -35.4], [236.2, 31.8, -31], [241, 28, -25.4], [247, 24, -12], [249.6, 20, 3], [248.4, 16.4, 17], [246.6, 14, 29], [247.6, 13.3, 44], [245, 13.3, 58]];

// ---------------------------------------------------------------------------------------------------------------- the tale

/** What the old one has told so far, in units of road (all laps together): the page that lies just ahead of the leader. Without a race (maps, pictures) the whole lap has been told. */
export const told = (c: MotionContext, lap: number): number => c.chase?.tale ?? c.leaderLap * lap;
/** 0 before the tale has come to `s` for the `lap`th time (1-based), 1 a little later. */
export const page = (c: MotionContext, length: number, s: number, lap = 1, over = 30): number => { const x = (told(c, length) - (lap - 1) * length - s) / over; return x <= 0 ? 0 : x >= 1 ? 1 : smooth(x); };

// ----------------------------------------------------------------------------------------------------------------- shapes

/** For whoever tells it from the other end: what a signpost or a page over the road becomes. Without an entry both stay as they are; null = it is left out. */
export interface Retelling { post(text: string): { text: string; turn?: number } | null; leaf(name: unknown): [big: string, small: string][] | null }
export const RETELLING = new WeakMap<TrackKit, Retelling>();

/** Plain paint, coloured by its tint. */
export const flat = <O extends object = object>(tint: Hex | number, at: V3, o?: O): Prim & O => ({ mat: 'paint', tint, at, ...o }) as Prim & O;
/** Route nodes along points, all alike. */
export const along = (points: V3[], o: Partial<RouteNode> = {}): RouteNode[] => points.map((p) => ({ p, w: W - 0.8, ...o }));
/** Ground of any outline ([x, z] points) from height y0 up to y1. */
export function slab(k: TrackKit, outline: XZ[], y0: number, y1: number, o: Prim): void { k.extrude(outline.map(([x, z]): XZ => [x, -z]), y1 - y0, { ...o, rot: [-90, 0, 0], at: [0, (y0 + y1) / 2, 0] }); }
/** An invisible fence along points of the ground, for places nobody should get out of. */
export function fence(k: TrackKit, points: V3[], h = 14, t = 1): void {
  for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]], dx = b[0] - a[0], dz = b[2] - a[2]; k.blocker(Math.hypot(dx, dz) + 0.6, h + Math.abs(b[1] - a[1]), t, { at: [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.5, (a[2] + b[2]) / 2], rot: Math.atan2(-dz, dx) / RAD }); }
}
