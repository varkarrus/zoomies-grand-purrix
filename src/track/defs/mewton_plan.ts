// Planet Mewton, part 1: the plan. The size of the world, the paths of the road, the shape of the ground, and who weighs how much when.
//
// Places are longitude, latitude and height above the ground. Longitude 0 is the top of the world, where everybody starts, and it grows the way one runs; latitude + is to the left of whoever runs along.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { clamp, lerp, mod, smooth } from '../../core/math.ts';
import { basis } from '../../sim/cat.ts';
import { ease, toRot } from '../feats.ts';
import * as G from '../geo.ts';
import { rotQuat } from '../kit.ts';

export const RAD = Math.PI / 180, R = 120;
export const arr = (v: Vector3): V3 => [v.x, v.y, v.z];
/** Straight up at a place, and the way along the road (east) there. */
export const up = (lon: number, lat: number): Vector3 => { const a = lon * RAD, b = lat * RAD, c = Math.cos(b); return new Vector3(Math.sin(b), c * Math.cos(a), c * Math.sin(a)); };
export const east = (lon: number): Vector3 => new Vector3(0, -Math.sin(lon * RAD), Math.cos(lon * RAD));
/** A place to build at with k.group: +y is up there, +z along the road, +x to its left; `turn` degrees to the left. */
export interface Spot { at: V3; rot: V3; up: V3 }
export const spot = (pos: Vector3, fwd: Vector3, u: Vector3, turn = 0): Spot => { const f = fwd.clone(); if (turn) f.applyAxisAngle(u, turn * RAD); return { at: arr(pos), rot: toRot(basis(f, u, new Quaternion())), up: arr(u) }; };
export const on = (lon: number, lat: number, h = 0, turn = 0): Spot => { const u = up(lon, lat); return spot(u.clone().multiplyScalar(R + h), east(lon), u, turn); };
/** Back from a point in space to longitude, latitude and height. */
export const lonLat = (p: Vector3): [lon: number, lat: number, h: number] => { const l = p.length(); return [mod(Math.atan2(p.z, p.y) / RAD, 360), Math.asin(clamp(p.x / l, -1, 1)) / RAD, l - R]; };

/** Half the weight on the last lap. It goes gently: nobody should notice in the middle of a leap. */
export const PULL = (c: MotionContext): number => 1 - 0.5 * ease(0.5, 3, c.finalT);
export const LIGHT = (c: MotionContext): number => ease(0.5, 3, c.finalT);

// ------------------------------------------------------------------------------------------------------ paths

export type Pt = [lon: number, lat: number, h: number, w?: number, bank?: number];
export interface Path { frames: G.Frame[]; length: number; at(s: number, side?: number, lift?: number, turn?: number): Spot; nodes(every?: number, from?: number, to?: number): RouteNode[]; frame(s: number): G.Frame }
export function trail(F: G.Frame[]): Path {
  const L = F[F.length - 1].s, step = L / (F.length - 1), frame = (s: number): G.Frame => F[clamp(Math.round(s / step), 0, F.length - 1)];
  return { frames: F, length: L, frame,
    at: (s, side = 0, lift = 0, turn = 0) => { const f = frame(s); return spot(f.pos.clone().addScaledVector(f.right, side).addScaledVector(f.up, lift), f.tan, f.up, turn); }, // side + = right
    nodes: (every = 10, from = 0, to = L) => { const n = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: n + 1 }, (_, i) => { const f = frame(from + ((to - from) * i) / n); return { p: arr(f.pos), up: arr(f.up), w: f.w }; }); } };
}
/** A road over the ground: smooth in longitude and latitude, always level across (but for `bank`). */
export function path(P: Pt[]): Path {
  // smooth first as a line on the map, so that a few points are enough, then bent round the world
  const flat = G.curve(P.map((q) => ({ p: [q[1] * RAD * R, q[2], q[0] * RAD * R * 0.92] as V3, w: q[3] ?? 8, bank: q[4] ?? 0 })), { step: 1 }), near = (x: number): number => { let b = 0, d = 1e9; P.forEach((q, i) => { const e = Math.abs(q[0] - x); if (e < d) { d = e; b = i; } }); return b; };
  const pts = flat.filter((_, i) => i % 5 === 0 || i === flat.length - 1).map((f) => { const lon = f.pos.z / RAD / R / 0.92, lat = f.pos.x / RAD / R, u = up(lon, lat); return { p: arr(u.clone().multiplyScalar(R + f.pos.y)), up: arr(u), w: f.w, bank: P[near(lon)][4] ?? 0 }; });
  return trail(G.curve(pts, { step: 1.5 }));
}

/** Two roads with a gap between them, drawn as one line, so that whatever bridges the gap fits both edges. */
export function joined(a: Pt[], between: Pt[], b: Pt[]): [a: Path, gap: Path, b: Path] {
  const F = path([...a, ...between, ...b]).frames, nearest = (q: Pt): number => { const p = up(q[0], q[1]).multiplyScalar(R + q[2]); let n = 0; F.forEach((f, i) => { if (f.pos.distanceToSquared(p) < F[n].pos.distanceToSquared(p)) n = i; }); return n; }, i = nearest(a[a.length - 1]), j = nearest(b[0]);
  const part = (from: number, to: number): Path => trail(F.slice(from, to + 1).map((f) => ({ ...f, s: f.s - F[from].s }))); return [part(0, i), part(i, j), part(j, F.length - 1)];
}

/** A: over the red plain, round two craters full of litter, up to the rim of the third. */
export const PLAIN: Pt[] = [[-24, -1, 0, 10], [-10, 0, 0, 10], [0, 0, 0, 10], [14, 0, 0, 10], [23, 2, 0, 9], [30, 8, 0.4, 8.5], [35, 17, 0.8, 8.5], [41, 26, 1.2, 8.5], [50, 30.5, 1.6, 8.5], [59, 28, 1.2, 8.5], [65, 20, 0.8, 8.5], [71, 12.5, 0.8, 8.5], [79, 10.5, 1.2, 8.5], [87, 14.5, 2.4, 8.5], [93, 19.5, 4, 8.5], [97.5, 23.3, 5.4, 8.5]];
/** The other side of the rim, round Mewton's tree and down into the mouth of the cave. */
export const ORCHARD: Pt[] = [[109.4, 32.8, 3.4, 9.5], [115, 35.4, 2, 9.5], [122, 36, 1, 9], [130, 34, 0.4, 8.5], [138, 28, 0, 8.5], [145, 22.4, -1.6, 8.5], [152, 20.2, -6, 8.5], [160, 20, -12, 8.5], [165, 20.2, -15.4, 8.5]];
export const MOUTH = 160;
/** B: down through the cavern, terrace by terrace. No bend here or in the park is tighter than 22: one drifts through them. */
export const CAVERN: Pt[] = [[160, 20, -12, 8.5], [167, 20.6, -16.4, 8.5], [175, 24, -20, 8.5], [182.1, 29.1, -23, 8.5], [190.8, 30.2, -26, 8.5], [199, 26.3, -29.5, 8.5], [205.9, 15.1, -33, 8.5], [212.7, 10.6, -36, 8.5], [220, 9.6, -38.2, 8.5], [226.7, 11.4, -39.8, 8.5], [230.5, 13.7, -40.7, 9], [235, 14, -41, 9]];
/** Where one goes in, down the middle, and comes out again on the other side of the world. */
export const IN = up(250, 14), OUT = IN.clone().negate(), WEST = east(250).negate();
export const TUBE = { r: 12, lip: 10, floor: 76, core: 26, half: 46, bend: 30, turn: 106.4, up: 101 } as const;
/** The middle line of the tube: from just below the lip, straight through the middle of the world, and bent over until it lies on the ground of the other side. */
export const BORE: Vector3[] = [...Array.from({ length: 34 }, (_, i) => IN.clone().multiplyScalar(lerp(TUBE.floor - TUBE.lip, -TUBE.up, i / 33))), ...Array.from({ length: 11 }, (_, i) => { const a = ((i + 1) / 11) * TUBE.turn * RAD; return OUT.clone().multiplyScalar(TUBE.up + TUBE.bend * Math.sin(a)).addScaledVector(WEST, TUBE.bend * (1 - Math.cos(a))); })];
/** How wide it is `z` units before (-) or after (+) the middle: a lemon round the core. */
export const girth = (z: number): number => TUBE.r + (TUBE.core - TUBE.r) * (Math.abs(z) < TUBE.half ? Math.cos((z / TUBE.half) * (Math.PI / 2)) ** 2 : 0);
/** D: the lobby, the gallery on the first floor, and the ramp at its end. */
export const LOBBY: Pt[] = [[86.4, -13.4, 3.2, 9], [92, -14.2, 3, 10], [98, -16, 3, 10], [104, -18, 3, 9]];
export const GALLERY: Pt[] = [[107.4, -19, 19, 7.5], [113, -20.9, 19, 7.5], [118.5, -23.2, 19, 7.5], [125, -28, 19.2, 7.5], [132, -31, 19.5, 7.5], [139, -30.5, 20, 7.5], [147, -26, 20, 7.5], [154, -23.4, 20.4, 8], [161, -23, 23.6, 8]];
/** The middle of the dome over the lobby, and its radius. */
export const DOME = { lon: 90, lat: -14, r: 42 } as const;
/** Three craters: two trays of litter to run round, and one to leap over. The cleft is the crack in the ground behind the cucumbers. */
export const CRATERS: { lon: number; lat: number; r: number; deep: number; rim: number }[] = [{ lon: 48.5, lat: 18.5, r: 15, deep: 5, rim: 1.8 }, { lon: 77.5, lat: 24.5, r: 16, deep: 5, rim: 1.8 }, { lon: 103.4, lat: 28.2, r: 18, deep: 8, rim: 1 }, { lon: 158, lat: -58, r: 30, deep: 9, rim: 4 }, { lon: 207, lat: -26, r: 15.5, deep: 4.5, rim: 0.7 }, { lon: 222, lat: -2, r: 15, deep: 5, rim: 2.5 }, { lon: 300, lat: -42, r: 22, deep: 7, rim: 3 }, { lon: 328, lat: 24, r: 24, deep: 7, rim: 3.5 }, { lon: 18, lat: -34, r: 20, deep: 6, rim: 3 }, { lon: 20, lat: 40, r: 13, deep: 4, rim: 2 }, { lon: 96, lat: 62, r: 26, deep: 8, rim: 4 }];
export const POND = { lon: 207, lat: -26, r: 16, h: -1.1 } as const;
export const CLEFT = { lon: 260, lat: -35, long: 60, wide: 15, deep: 9 } as const;
/** E: the saucer park, the cucumber field, the canyon, and home. */
export const PARK: Pt[] = [[170, -24, 0, 12], [180, -25.5, 0, 11], [186.5, -29.5, 0, 9.5], [193.1, -37.8, 0, 9], [204.5, -41.7, 0, 9], [214.8, -39, 0, 8.5], [221, -31.9, 0, 8.5], [227.4, -24.5, 0, 8.5], [235.6, -22, 0, 8.5], [245, -25, 1, 8.5], [252, -32, 2.6, 8.5]];
export const HOME: Pt[] = [[268, -38, 1.6, 10], [276, -36, 0.6, 9.5], [285, -29, 0, 9], [293, -20, 0, 9], [302, -14.5, 0, 9], [312, -14.5, 0, 9], [322, -13, 0, 9], [331, -8, 0, 9.5], [340, -3, 0, 10], [350, -0.3, 0, 10], [360, 0, 0, 10]];
export { ease, lerp, smooth };

// ------------------------------------------------------------------------------------------------------ the other side

/** What the Backside (mewton_back*.ts) changes about the world while it is being built: more roads the ground makes room for, more room in the cavern, a shaft through both, other weights,
 *  and what is written on the backs of the boards. The front never sets it, and it is empty again as soon as the Backside stands. */
export interface OtherSide { beds: { frames: G.Frame[]; lead: boolean; tail: boolean }[]; room: Vector3[]; shaft: { u: Vector3; r: number }; pull: (c: MotionContext) => number; light: (c: MotionContext) => number; backs: Record<string, string>; clear: { frames: G.Frame[] }[] }
export const SIDE: { back: OtherSide | null } = { back: null };
/** What a sign that is read from both sides says today. */
export const says = (front: string): string => SIDE.back?.backs[front] ?? front;
export function otherSide<T>(o: OtherSide, build: () => T): T { SIDE.back = o; try { return build(); } finally { SIDE.back = null; } }

// ----------------------------------------------------------------------------------------------- what flies about

/** The moon hangs low over the canal. It is made of cheese, and one runs over the top of it: up its near side and down the far one, never the other way up or the other way round. `tilt` = how far to the left of east that way points. */
export const MOON = { lon: 70, lat: 2, h: 47, r: 20, tilt: 22 } as const;
export const MOON_AT = up(MOON.lon, MOON.lat).multiplyScalar(R + MOON.h);
const MU = up(MOON.lon, MOON.lat), MF = east(MOON.lon).applyAxisAngle(MU, MOON.tilt * RAD), ML = new Vector3().crossVectors(MU, MF);
/** A place on the moon: `a` degrees round it from its western side (0) over the top (90) to the eastern side (180), `side` units to the left. */
export const onMoon = (a: number, side = 0, lift = 0, turn = 0): Spot => { const x = a * RAD, b = side / MOON.r, u = MF.clone().multiplyScalar(-Math.cos(x)).addScaledVector(MU, Math.sin(x)).multiplyScalar(Math.cos(b)).addScaledVector(ML, Math.sin(b)), f = MF.clone().multiplyScalar(Math.sin(x)).addScaledVector(MU, Math.cos(x)); return spot(MOON_AT.clone().addScaledVector(u, MOON.r + lift), f, u, turn); };
/** A flight that takes off the way `a` points and comes down the way `b` points, so that nobody is turned round on the way: the points of a smooth curve, without the first ones (whoever leaves the ramp at its edge is led to the middle gently).
 *  `rise` and `dive` = how many degrees above the way `a` points it begins and below the way `b` points it ends, `bow` = how long it keeps to either direction, as a share of the distance. */
export function swoop(a: Spot, b: Spot, rise = 0, dive = 0, bow: [number, number] = [0.3, 0.3]): V3[] {
  const nose = (s: Spot, x: number): Vector3 => new Vector3(0, 0, 1).applyQuaternion(rotQuat(s.rot, new Quaternion())).multiplyScalar(Math.cos(x * RAD)).addScaledVector(new Vector3(...s.up), Math.sin(x * RAD)), p = new Vector3(...a.at), q = new Vector3(...b.at), l = p.distanceTo(q), p1 = p.clone().addScaledVector(nose(a, rise), l * bow[0]), q1 = q.clone().addScaledVector(nose(b, -dive), -l * bow[1]), n = 12;
  return Array.from({ length: n - 1 }, (_, i) => { const t = (i + 2) / n, s = 1 - t; return arr(p.clone().multiplyScalar(s ** 3).addScaledVector(p1, 3 * s * s * t).addScaledVector(q1, 3 * s * t * t).addScaledVector(q, t ** 3)); });
}
/** The ramp up to the launcher. */
export const RAMP: Pt[] = [[19.5, -0.6, 0.02, 5.5], [25, -0.3, 0.2, 5.5], [30, 0, 1.1, 5.5], [34.4, 0.2, 2.6, 5.5]];
/** Where one takes off, where on the moon one comes down and leaves it again, and where one is back: the road runs that way there. */
export const LAUNCH: Pt = [34, 0.2, 2.4], MOON_ON = 30, MOON_OFF = 152, BACK = on(113.8, 34.6, 3.4, 18);
const ramp = path(RAMP), START = ramp.at(ramp.length, 0, 0.6), OFF = onMoon(MOON_OFF, 0, 0.6);
/** The flights there and back. */
export const TO_MOON: V3[] = swoop(START, onMoon(MOON_ON, 0, 0.6), 20), FROM_MOON: V3[] = swoop(OFF, BACK, 0, 18);
/** Both, with the "up" at their beginning and at their end. */
export const FLIGHTS: [path: V3[], from: V3, to: V3][] = [[[START.at, ...TO_MOON], START.up, onMoon(MOON_ON).up], [[OFF.at, ...FROM_MOON], OFF.up, BACK.up]];
/** A flight as a stretch of a way. It has to know its "up": whoever flies along the other way up is not on it, says the list of chores. */
export const flying = ([path, from, to]: (typeof FLIGHTS)[number]): RouteNode[] => path.flatMap((p, i, all): RouteNode[] => (i % 2 === 0 || i === all.length - 1 ? [] : [{ p, up: arr(new Vector3(...from).lerp(new Vector3(...to), i / (all.length - 1)).normalize()), w: 5, air: true }]));

/** The saucers one can hop along: height goes with time. */
export const SAUCERS: { lon: number; lat: number; h: number; r: number }[] = [{ lon: 178, lat: -20.5, h: 16.5, r: 11 }, { lon: 192.2, lat: -18.8, h: 15.5, r: 12 }, { lon: 206.6, lat: -18.2, h: 14, r: 12 }, { lon: 220.8, lat: -18.6, h: 12, r: 12 }];
export const bob = (t: number, i: number): number => 0.9 * Math.sin(t * 0.9 + i * 1.9);
/** The air ducts of the Department. */
export const VENT: Pt[] = [[100, -26.2, 8.4], [103.8, -29.6, 8.4], [108.6, -32.2, 8.2], [114.4, -35.2, 7.6], [121, -38.4, 7], [128, -40, 7], [136, -38, 7.4], [142, -30, 8], [148, -24, 8], [155, -22.4, 7.4], [162, -23.6, 7]];
export const VENT_R = 5.4;
/** The slabs of road that rise on the last lap. */
export const SLABS: Pt[] = [[272, -31, 9], [282, -24, 13], [292, -17, 15], [303, -11, 14], [314, -8, 10]];
/** The rail through the cavern: a vein of crystal that never heard of bends. */
export const RAIL: Pt[] = [[180, 18.5, -17.3], [185, 17.6, -17.8], [191, 15.8, -21], [197, 13.6, -25], [203, 11.4, -29.4]];
