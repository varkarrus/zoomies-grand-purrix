// Dark Side of the Mew, part 1: the plan. The same world the other way round, so everything here runs towards SMALLER longitudes; latitude + is now to the right of whoever runs along.
import { Vector3 } from 'three';
import type { MotionContext, RouteNode } from '../../core/types.ts';
import * as G from '../geo.ts';
import { DUCT, PATHS } from './mewton_land.ts';
import * as P from './mewton_plan.ts';

/** A road of the front as it looks to whoever comes from its other end. */
export const turned = (p: P.Path): P.Path => P.trail(p.frames.slice().reverse().map((f) => ({ ...f, s: p.length - f.s, tan: f.tan.clone().negate(), right: f.right.clone().negate() })));
/** A new road, drawn from where one comes to where one goes. */
export const west = (pts: P.Pt[]): P.Path => turned(P.path(pts.slice().reverse()));
/** A place looking the way one runs here. */
export const on = (lon: number, lat: number, h = 0, turn = 0): P.Spot => P.on(lon, lat, h, 180 + turn);
/** Distance along a road at which it passes a longitude. */
export const at = (p: P.Path, lon: number): number => { let b = 0, d = 1e9; for (const f of p.frames) { const x = Math.abs(((P.lonLat(f.pos)[0] - lon + 540) % 360) - 180); if (x < d) { d = x; b = f.s; } } return b; };
export const slice = (p: P.Path, a: number, b: number): G.Frame[] => p.frames.filter((f) => f.s >= a - 0.8 && f.s <= b + 0.8);
export const node = (q: { at: P.Spot['at']; up: P.Spot['up'] }, extra: Partial<RouteNode> = {}): RouteNode => ({ p: q.at, up: q.up, ...extra });

// ------------------------------------------------------------------------------------------------- who weighs what

/** The gravity is out of order: half on the first lap, three quarters on the second, and on the last one somebody finds the switch. */
export const PULL = (c: MotionContext): number => (c.finalT >= 0 ? 0.75 + 0.25 * P.ease(0, 2.5, c.finalT) : c.leaderLap > 1 ? 0.75 : 0.5);
/** How much of everything that is not nailed down still floats, 1..0. */
export const adrift = (c: MotionContext): number => 1 - P.ease(0.5, 4.5, c.finalT);

// ------------------------------------------------------------------------------------------------------ the roads

const plain = turned(PATHS.plain), home = turned(PATHS.home);
/** In the order in which one comes along them. `plain` runs on past the line under the ship. */
export const WAY = { home, span: turned(PATHS.span), park: turned(PATHS.park), gallery: turned(PATHS.gallery), lobby: turned(PATHS.lobby), cavern: turned(PATHS.cavern), orchard: turned(PATHS.orchard), leap: turned(PATHS.leap), duct: turned(DUCT), plain };

/** The pieces of the bridge over the cleft: the ends are where they were, the middle has gone. */
export const STUMP = 13.5;
/** Slabs of road that float over the first stretch: longitude, latitude, height. */
export const SLABS: P.Pt[] = [[272.4, -32, 9.6], [281.5, -24.5, 12], [291.5, -17.4, 13], [302, -11.8, 12], [312.6, -9.4, 9.4]];
/** The two piers at the crater: from its edge one leaps off a plank that points up. */
export const JETTY = 15, PIER = 20;

/** The root of Mewton's apple tree. It has grown right through the back of the big cat's head and hangs down into the cavern: first one runs up it, then one claws up it, and on top it is a road. */
export const RISE = west([[218, 9.8, -37.6, 8], [212, 8.5, -36, 6.4], [207, 6.7, -31.4, 6], [203, 5.8, -27, 6.4], [199.6, 5.4, -23.6, 7], [196.9, 5.4, -22, 7.2]]);
/** After a leap at half weight one comes down further out in the bend than one meant to: there the road is as wide as a car park. */
export const APRON = P.trail(G.curve([239, 234, 229, 224, 219, 215, 212].map((lon, i) => { const s = WAY.park.at(at(WAY.park, lon), [7, 10, 12, 12.5, 12, 10, 7][i], -0.07); return { p: s.at, up: s.up, w: [2, 4.6, 6, 6.4, 6, 4.4, 2][i] }; }), { step: 1 }));
export const BARK = { lon: 196.6, lat: 5.4, foot: -40, top: 2.4, half: 7.4 } as const;
export const SHAFT = { lon: 199.4, lat: 5.4, r: 10.5 } as const;
export const HEAD = west([[196.4, 5.4, 2.4, 7.4], [190, 6.4, 2.8, 7.4], [183, 9.4, 5, 7.6], [176, 13.4, 8.8, 7.8], [168, 17, 12.8, 8], [160.9, 19.8, 15.3, 8]]);
/** Where in the cavern the old road is blocked until the big cat opens its mouth. */
export const PLUG = 203.6;

/** The beam that takes one up to the Department: where it stands (units to the left of the road), and the way it takes one, always over whatever one has come along. */
export const BEAM = { lon: 172.4, side: 7.4, w: 10.8, ship: 36 } as const;
export const UP: P.Spot['at'][] = [P.on(170.6, -24.6, 13).at, P.on(168.8, -24.2, 23).at, P.on(165.6, -23.7, 28.5).at, P.on(161.5, -23.3, 28.5).at, P.on(157.6, -23.1, 24).at];

/** The saucers over the park, as on the front, but closer together and level: tonight they are a road one runs along, down a little step each time. */
export const HOPS = P.SAUCERS.map((q, i) => ({ ...q, h: [12.2, 13.2, 13.7, 14.2][i], r: i ? 14.2 : 11 }));

/** Two smaller ones at the right edge of the road: onto the slabs, and onto the first saucer. */
export const LIFTS: { at: P.Spot; w: number; path: P.Spot['at'][]; time: number }[] = [
  { at: WAY.home.at(at(WAY.home, 325), 5), w: 7.2, path: [P.on(322.4, -10.6, 9).at, P.on(319.6, -10.2, 15).at, P.on(316.6, -9.8, 15).at, P.on(314, -9.5, 11).at], time: 0.72 },
  { at: WAY.park.at(at(WAY.park, 228.5), 4.6), w: 6.2, path: [P.on(227, -20.6, 9).at, P.on(225, -20, 18).at, P.on(223, -19.3, 19).at, P.on(220.6, -18.8, 15.6).at], time: 0.8 },
];
/** The other end of the moon: from the ramp behind the tree to its eastern side, over the top, and down again before the line. */
export const RAMP = west([[126.4, 36.6, 0.7, 6.4], [121.4, 38.9, 1.2, 6], [116.6, 40.2, 2.6, 5.8], [113, 40.6, 4.6, 5.8]]);
/** A place on the moon, looking the way one runs here; `a` counts as on the front, so it goes down from 180. */
export const onMoon = (a: number, side = 0, lift = 0, turn = 0): P.Spot => P.onMoon(a, side, lift, 180 + turn);
export const MOON_ON = 150, MOON_OFF = 28, BACK = P.on(30, 5.8, 3.4, 180 + 40);
const START = RAMP.at(RAMP.length, 0, 0.6), OFF = onMoon(MOON_OFF, 0, 0.6);
export const TO_MOON: P.Spot['at'][] = P.swoop(START, onMoon(MOON_ON, 0, 0.6), 52, 0, [0.5, 0.36]), FROM_MOON: P.Spot['at'][] = P.swoop(OFF, BACK, 0, 18);
export const FLIGHTS: typeof P.FLIGHTS = [[[START.at, ...TO_MOON], START.up, onMoon(MOON_ON).up], [[OFF.at, ...FROM_MOON], OFF.up, BACK.up]];

/** On the last lap they hover in a row from the rim right to the line, landing lights on. */
export const RUNWAY: { lon: number; lat: number; h: number; r: number }[] = [[86.8, 23.8, 5.2], [76.2, 21.4, 5.6], [66.5, 18.8, 6.2], [56.8, 15.7, 6.8], [47, 12.1, 7.5], [37.2, 8.2, 8.2]].map(([lon, lat, h], i) => ({ lon, lat, h, r: i ? 10.4 : 12 }));
/** The ground below them, where nobody should stand. */
export const LANDING = P.trail(G.curve(RUNWAY.map((q) => ({ p: P.on(q.lon, q.lat, 1).at, w: q.r + 1.4 })), { step: 3 }));

/** A place one flies past, with `up` pointing away from the ground. */
export const aloft = (p: P.Spot['at'], w: number): RouteNode => ({ p, up: P.arr(vec(p).normalize()), w, air: true });
export const vec = (p: readonly number[]): Vector3 => new Vector3(p[0], p[1], p[2]);
