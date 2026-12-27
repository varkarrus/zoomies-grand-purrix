// Where everything is in Needle Drop: pure numbers, nothing is built here. The booth stands on y = 0, the crowd is at +z, the DJ at -z; seen from the crowd +x is right.
// Seen from above both records turn clockwise, as records do: on deck one that is the way the road goes, on deck two it is not.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';

export const RAD = Math.PI / 180;
/** The song (src/audio/songs/needle.ts), and how much faster everything is once the last lap has put it from 33 to 45. */
export const BPM = 110, RUSH = 2 ** (5 / 12), RPM = -1.3;
/** Beats since GO. On the last lap they come faster, without a jump. */
export const beats = (t: number, c: MotionContext): number => (BPM / 60) * (t + Math.max(0, c.finalT) * (RUSH - 1));
export const frac = (x: number): number => x - Math.floor(x);
/** 1 on the beat, gone before the next one. `every` = beats between two hits, `on` = which of them. */
export const hit = (b: number, every = 1, on = 0, fade = 3.2): number => Math.exp(-frac((b - on) / every) * every * fade);

/** Points on a circle round (cx, cz); `a` = compass angle of the place, 0 = +z of the middle, 90 = +x. */
export const at = (cx: number, cz: number, r: number, a: number, y: number): V3 => [cx + r * Math.sin(a * RAD), y, cz + r * Math.cos(a * RAD)];
export const arc = (cx: number, cz: number, r: number, from: number, to: number, y0: number, y1 = y0, step = 18): V3[] => { const n = Math.max(1, Math.round(Math.abs(to - from) / step)); return Array.from({ length: n + 1 }, (_, i) => at(cx, cz, r, from + ((to - from) * i) / n, y0 + ((y1 - y0) * i) / n)); };
export const node = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });

/** `z2`: right of the mixer the desk goes on a little, because that is where people come flying down. */
export const DESK = { x: 188, z0: -128, z1: 114, z2: 139 };
export interface Deck { x: number; z: number; r: number; /** Middle of the road on it. */ road: number; y: number; puck: number }
export const ONE: Deck = { x: -104, z: 0, r: 68, road: 52, y: 0.9, puck: 34 }, TWO: Deck = { ...ONE, x: 104 };
/** The mixer between the decks: a table twelve high, with a hole in it where the faders run. */
export const MIXER = { x: 32, z0: -95.9, z1: 114, y: 12, wall: 29, top: 25, wallEnd: 67 };
export const PADS = { x: -6, z0: -36, size: 15.4, y: 0.5, power: 14 };
export const GAP = { z0: 17, z1: 66, y: 3 };
/** The two fader caps in it: where they stand from left to right. The second one stands further out, so that the turn behind them can be a wide one. */
export const CAP = { a: -11.5, b: -17.5 };
/** That turn: over the front of the mixer to the edge from which one leaps down to deck two. */
export const SLAB: V3[] = [[-19.5, 12, 67.4], [-17.6, 12, 76], [-12, 12, 84.5], [-3.5, 12, 91], [7, 12, 95], [19, 12, 96.4], [31.6, 12, 96.2]];
/** The runway over the crowd: where one lands, where one turns, and the line. */
export const RUNWAY = { y: 5, w: 9, turn: 29, x: -58, land: 184, back: 248, line: 225, bend: 171, r: 34 };
export const SPEAKER = { at: [44, 0, -98] as V3, yaw: 80, w: 44, d: 18, h: 26 };
export const EQ = { x0: 15, w: 21, z: -106, d: 20, y0: 26, step: 5, n: 4 };
export const BUTTON = { x: -78.5, y: EQ.y0 + EQ.step * EQ.n, z: EQ.z };
/** Three seconds over everything. */
export const FLIGHT: V3[] = [[-100, 62, -92], [-120, 76, -56], [-126, 82, 0], [-116, 78, 62], [-94, 58, 112], [-72, 32, 154], [-60, 13, 181], [-58, RUNWAY.y + 0.8, 195]];
/** What hangs in the way of it, and is not in the way. */
export const HOOPS: { at: V3; yaw: number; r: number; tint: string }[] = [{ at: [-119.5, 76.5, -56], yaw: -14, r: 15, tint: '#ff4565' }, { at: [-125.5, 82.5, 20], yaw: 4, r: 16, tint: '#27d3d9' }, { at: [-101, 65.5, 99], yaw: 22, r: 17, tint: '#ff3dc4' }];
export const ARM_ONE: V3[] = [[-97, ONE.y + 0.06, -52], [-86, 3.4, -52.6], [-74, 6, -54], [-60, 9.4, -57], [-47, 12, -60.2], [-43, 12.05, -61], [-36, 12.05, -62]];
export const ARM_TWO: V3[] = [[165.5, TWO.y + 0.06, -2], [166.5, 3, -15], [164, 7, -31], [156, 11.4, -48], [142, 16, -64], [123, 20.4, -78], [102, 24, -92], [80, 26, -104], [60, 26.4, -110.8], [43, 26.08, -110]];
/** Up the crate of records, over the headband. */
export const CANS: V3[] = [[-156.4, 0, -49], [-156.9, 4.2, -60], [-156.4, 8.2, -70.5], [-151.5, 12.8, -82], [-142, 17.6, -90], [-130, 23.6, -93.4], [-116, 29.4, -92], [-101, 32.4, -89], [-85, 31.5, -86.4], [-70, 27.2, -84.6], [-56, 20.4, -82.4], [-45, 14.2, -80], [-38, 12.1, -77.5], [-31, 12.06, -74]];
export const LASER: V3[] = [[157, 3.6, -8], [153, 7, -28], [134, 13, -40], [109, 20, -34], [82, 27, -26], [55, 33, -34], [36, 37, -60], [26, 39, -86], [14, 39.8, -99.5], [1, 40, -104]];
/** Where the crowd holds up its paws for whoever comes flying: [x0, x1, z0, z1], and how high. */
export const PAWS = { x0: -128, x1: -13, z0: 114.4, z1: 183, y: -4, power: 30 };

/** Paws, lamps and lids that hang from a motion: puts `q` to turn by yaw, pitch, roll (degrees). */
const E = new Vector3(), Q = new Quaternion();
export const turn = (q: Quaternion, yaw: number, pitch = 0, roll = 0): Quaternion => { q.setFromAxisAngle(E.set(0, 1, 0), yaw * RAD); if (pitch) q.multiply(Q.setFromAxisAngle(E.set(1, 0, 0), pitch * RAD)); if (roll) q.multiply(Q.setFromAxisAngle(E.set(0, 0, 1), roll * RAD)); return q; };
