// Getaway Cat: all the other ways out. One function per road: what it is built of, its pads and kibble, and the line for the bots.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CELLAR, SECRET, TOWER } from './dojo_castle.ts';
import { ease, flight, kerb, MAT, mix, taiko, Y } from './dojo_kit.ts';
import { LILY, SHORE, TURTLE } from './dojo_ways.ts';
import { dive, ONSTAGE } from './dojo_back_plan.ts';

const w = (pts: V3[], half: number): RouteNode[] => pts.map((p) => ({ p, w: half })), along = (p: V3, yaw: number, d: number): V3 => [p[0] + Math.sin((yaw * Math.PI) / 180) * d, p[1], p[2] + Math.cos((yaw * Math.PI) / 180) * d];

/** Lily pad, turtle, bank: out of the bend before the bridge, and past the red gates. */
export function pondWay(k: TrackKit): void {
  const L = LILY.at, T = TURTLE.at, hops: [V3, V3, number][] = [[[36.2, 0.13, -195], along(L, LILY.yaw, 3), 32], [along(L, LILY.yaw, -6.4), along(T, TURTLE.yaw, 4), 40], [along(T, TURTLE.yaw, -6.4), [118, 0.5, -193.4], 32]];
  k.alt('turtles', { from: 'banners', to: 'grove', weight: 0.26, skill: 0.25 }, [...w([SHORE[2], SHORE[1], [27.5, 0.13, -188.6]], 3), ...hops.flatMap(([a, b, speed]) => [{ p: a, w: 2.4, jump: 'hold' as const }, ...flight(a, b, 22, { speed }), { p: b, w: 2.6 }]), { p: [124, 0.4, -186], w: 3 }, { p: [128.4, 0.22, -178], w: 3 }]);
}

/** Somebody has laid a plank from the guard house up to the long roof, for the painters. The painters are cats, and it has been there since spring. */
const PLANK: { p: V3; w: number }[] = [{ p: [-70, 18.36, -13.3], w: 3.2 }, { p: [-80, 19.3, -12.6], w: 3.2 }, { p: [-90, 22.2, -9.2], w: 3.2 }, { p: [-99, 25.6, -3.2], w: 3.2 }, { p: [-107, 27.5, 3], w: 3.2 }];
/** THE WHISKERS. If you do not care to be thrown: over the drum at the end of the garden path onto the guard house, along one whisker, boop, along the other, and up the tiles. */
export function whiskers(k: TrackKit): void {
  const D: V3 = [98.4, 0.7, -38.6], top: V3 = [60.5, 17, -12]; taiko(k, D, 4.8, 52, { rot: -58 });
  k.kibble([[125, 0.9, -82], [116, 0.9, -63], [106, 0.9, -48]], 5); k.kibble([[36, 16.6, -9.2], [20, 14.8, -6.4]], 3); k.kibble([[-4, 18.4, -5.4], [-12, 21.6, -5.8], [-22, 19, -6.6]], 4); k.kibble([[-36, 16.6, -9.2], [-50, 17.8, -11.4]], 3);
  k.road(PLANK, { mat: 'springboard', thick: 0.4, side: 'timber' }); kerb(k, PLANK.slice(1, -1), 'timberLight', 0.4, 0.3);
  k.boostPad([-61.4, 17.68, -12.95], [-3.4, -94.5, 0], { w: 4 });
  k.alt('whiskers', { from: 'fork', to: 'ridge', weight: 0.28, skill: 0.3 }, [
    ...w([[129.6, 0.8, -101], [126.4, 0.7, -87], [120, 0.7, -71], [112, 0.8, -56], [104.6, 0.9, -45.4]], 3.4), { p: [98.6, 1.6, -38.8], w: 2.6, air: true }, ...flight([98.4, 1.6, -38.6], top, 52), { p: top, w: 3 }, { p: [51, 16.9, -11.5], w: 2, air: true }, { p: [46, 16.8, -10.8], w: 8, rail: true }, { p: [27, 14.8, -7.4], w: 10, rail: true }, { p: [14.4, 13.6, -5.7], w: 8, air: true },
    { p: [3, 14.6, -5.2], w: 2, air: true }, ...flight([3, 14.6, -5.2], [-30, 15.2, -7.9], 27), { p: [-30, 15.2, -7.9], w: 10, rail: true }, { p: [-40, 16.2, -9.8], w: 10, rail: true }, { p: [-51.5, 17.2, -11.6], w: 1, air: true }, { p: [-59, 17.5, -12.7], w: 3 }, ...PLANK.map((q) => ({ p: q.p, w: 2.8 })), { p: [-114, 28.5, 6], w: 5 }]);
}

const FLOOR: RouteNode[] = w([[-122, 4, 184], [-104, 4, 183], [-86, 4, 183], [-66, 4, 184]], 5);
/** THE DRUMS, and what one can do in the corridor at the bottom: run on over the floor, along the wall, through the hatch, or behind the stage into the ninja's own corridor. */
export function drumWays(k: TrackKit): void {
  const { x0, x1, z } = MAT, run = z - 0.55; const D = { from: 'terrace', to: 'stage' };
  k.kibble([[TOWER, 33, 66], [TOWER, 29, 74]], 3, 0); k.kibble([[TOWER, 27.6, 90], [TOWER, 25, 98], [TOWER, 20, 105]], 4, 0); k.kibble([[TOWER, 17.6, 121], [TOWER, 15, 129], [TOWER, 10, 136]], 4, 0);
  k.alt('drums', { ...D, weight: 0.5, skill: 0.1 }, [...dive(), ...FLOOR, { p: [-44, 4, 186], w: 5 }, { p: [-30, 4.1, 187], w: 6 }]);
  k.kibble([[-112, 8.2, run], [-94, 8.5, run], [-78, 8.5, run]], 6);
  k.alt('wall', { ...D, weight: 0.4, skill: 0.15 }, [...dive(), { p: [-134, 4, 189.6], w: 3 }, { p: [x1 + 1, 4, 191.4], w: 2.4, jump: 'hold' }, ...[-113, -100, -87, -74].map((x, i): RouteNode => ({ p: [x, i ? 7.6 : 7.4, run], w: 1.6, wall: 'R' })), { p: [x0 - 3, 7.4, run], w: 1.6, wall: 'R', jump: 'hold' }, { p: [-34, 4.1, 188], w: 4 }]);
  k.boostPad([-14.4, Y.cellar + 0.09, 158], 140, { w: 6 }); k.kibble([[-88, 4.9, 187.6], [-78, 1, 187.6], [-70, -6, 187]], 4); k.kibble([[16, -4, 80], [16, 3, 73], [16, 8, 66]], 4); k.kibble([[-51, -11.1, 184], [-35, -11.1, 176], [-3.5, -11.1, 145]], 5);
  k.alt('cellar', { from: 'terrace', to: 'gate', weight: 0.3, skill: 0.1 }, [...dive(), { p: [-108, 4, 186], w: 4 }, { p: [-85, 4, 187.8], w: 3, air: true }, ...flight([-85, 4, 187.8], [-62, -12, 186], 0), ...w([...CELLAR].reverse().slice(0, -1), 4.4), { p: [16, -11.2, 85], w: 3, air: true }, ...flight([16, -11.2, 85], [15.4, 4, 45], 50), { p: [15.4, 4, 45], w: 4 }, { p: [9, 4, 25], w: 5 }]);
  const S = [...SECRET].reverse(); k.kibble([[-33.1, 7.6, 102], [-33.1, 7.9, 92], [-33.1, 7.7, 82]], 5); k.kibble([[-66, 4.1, 176], [-51, 4.1, 156], [-36, 4.1, 133]], 4);
  k.alt('scrolls', { from: 'terrace', to: 'gate', weight: 0.3, skill: 0.25 }, [...dive(), ...FLOOR.slice(0, 1), ...w(S.slice(0, 5), 4), ...w([[-37, 4, 137], [-31.4, 4, 126]], 3.4), { p: [-29.6, 4, 116.5], w: 2.4 }, { p: [-30, 4, 109.6], w: 2.4, jump: 'hold' }, ...[[99, 6.8], [87, 7]].map(([az, y]): RouteNode => ({ p: [-33.2, y, az], w: 10, wall: 'L' })), { p: [-33.2, 6.8, 80], w: 6, wall: 'L', jump: 'hold' }, ...w([[-28.8, 4, 66], [-26, 4, 61], [-21, 4, 53], [-15.5, 4, 45], [-12.4, 4, 37], [-10.6, 4, 27], [-5, 4, 13]], 3.2)]);
}

/** Straight beams, planed flat on top. */
function log(k: TrackKit, pts: V3[], half: number): void { k.sweep(pts.map((p) => ({ p })), [[-half, 0], [-half, -0.7], [-half * 0.7, -2], [half * 0.7, -2], [half, -0.7], [half, 0]].reverse() as [number, number][], { mat: 'trunk', caps: true, smooth: false, step: 4 }); k.sweep(pts.map((p) => ({ p: [p[0], p[1] + 0.03, p[2]] as V3 })), [[-half, 0], [half, 0]], { mat: 'trunkTop', id: 0.61, step: 3 }); }
const ropes = (k: TrackKit, at: [number, number][]): void => { for (const [x, z] of at) for (const s of [-1, 1]) k.tube([[x + s * 3.1, 13.2, z], [x + s * 2.4, 24.4, z]], 0.24, { mat: 'rope', sides: 5, straight: true, solid: false, step: 20 }); };
const OUT = (s: number): RouteNode[] => { const a: V3 = [s * 10.6, 13.3, -8.4], b: V3 = [s * 5.4, 0.15, -57]; /* nearly at the line: whoever is fast flies that far, and must not brake */ return [{ p: [s * 13.3, 14.1, 6], w: 2.4 }, { p: [s * 13, 14.8, -0.4], w: 2.4 }, { p: a, w: 2.4, jump: 'hold' }, ...flight(a, b, 22), { p: b, w: 5 }]; };

/** THE EYE. A drum beside the way into the hall, one long beam under the roof, and out through the eye that never shuts, over everybody's heads. */
export function eyeWay(k: TrackKit): void {
  const beam: V3[] = [[7.4, 14.2, 112], [7.8, 14, 84], [8.6, 14, 50], [10.8, 14, 26], [13.4, 14, 1.4]], hit: V3 = [7.6, 14.1, 90]; taiko(k, [7, Y.hall, 132], 4.2, 44, { rot: 180 }); log(k, beam, 2.7); ropes(k, [[13, 6], [11, 24], [9.4, 42], [8.4, 58], [8, 74], [7.6, 90], [7.5, 106]]);
  k.boostPad([8.1, 14.05, 72], 179, { w: 4 }); k.kibble([[7.8, 14.9, 84], [8.6, 14.9, 50], [10.8, 14.9, 26]], 7); k.kibble([[10, 17.6, -16], [8, 13, -34]], 3, 0);
  k.alt('eye', { from: 'stage', to: 'line', weight: 0.34, skill: 0.3 }, [...w([[-4.4, 4.1, 173], [2.6, 4.1, 158], [6, 4, 145]], 3.4), { p: [7, 4.8, 133], w: 2.4, air: true }, ...flight([7, 4.8, 133], hit, 44), { p: hit, w: 2.2 }, ...w([[8.1, 14, 72], [8.6, 14, 50], [10.8, 14, 26]], 2.2), ...OUT(1)]);
}

/** THE OTHER EYE, final lap only. The castle is awake: its right eye opens, and a drum rises out of the floor of the hall, right on the way to it. */
export function secondEye(k: TrackKit): void {
  const D: V3 = [-9, Y.hall, 109], beam: V3[] = [[-9.4, 14.3, 92], [-11.4, 14.2, 74], [-13.4, 14.24, 58], [-13.6, 14.24, 33.6], [-13.6, 14, 1.4]], hit: V3 = [-11.4, 14.2, 74];
  k.mover('drum2', { motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? -60 : -1.6 * (1 - ease(c.finalT * 0.8)), 0); q.identity(); }, build: () => { taiko(k, D, 4.4, 38, { rot: 180 }); k.boostPad([-6.6, Y.hall + 0.06, 122.6], 194, { w: 5, power: 2 }); k.boostPad([-6.2, 0.25, -50], 170, { w: 4.4, l: 10, power: 1.5 }); } }); log(k, beam, 2.7); ropes(k, [[-13.6, 6], [-13.6, 26], [-11.8, 71], [-9.6, 90]]);
  k.boostPad([-11.2, 14.28, 76], 174, { w: 4, l: 9, power: 2 }); k.boostPad([-13.6, 14.28, 44], 180, { w: 4, power: 2 }); k.boostPad([-13.6, 14.14, 20], 180, { w: 4, power: 2 }); k.kibble([[-10.4, 15.1, 84], [-13.4, 15.1, 55], [-13.6, 14.9, 14]], 7);
  k.alt('eye2', { from: 'hall', to: 'line', when: 'final', settle: 2, weight: 0.6, skill: 0.2 }, [{ p: [-5, 4, 124], w: 3.4 }, { p: [-9, 4.8, 110], w: 2.4, air: true }, ...flight([-9, 4.8, 110], hit, 38), { p: hit, w: 2.2 }, ...w([[-13.2, 14.24, 58], [-13.6, 14.24, 34]], 2.2), ...OUT(-1)]);
}

/** THE GOLDEN BRIDGE, final lap only: from the first drum straight down across the moat, past the keep, in at the golden screens. */
export function goldWay(k: TrackKit): void {
  const line: V3[] = [[-158, 24.05, 89.6], [-149.6, 24.05, 97.4], [-137, 23.4, 111.8], [-122, 19.6, 129], [-107, 14.6, 146.2], [-93, 9, 162.6], [-80.4, 4.05, 177.4]];
  k.alt('gold', { from: 'terrace', to: 'stage', when: 'final', settle: 2.6, weight: 0.6, skill: 0.1 }, [...dive().slice(0, 5).map((n) => ({ ...n, p: [n.p[0] + (n.p[2] > 34 ? 3 : 0), n.p[1], n.p[2]] as V3 })), { p: [-160, 31, 70], w: 3, air: true }, { p: [-157, 24, 82], w: 4 }, ...line.slice(1).map((p) => ({ p, w: 3.6 })), { p: [-70, 4, 184.6], w: 4 }, { p: [-50, 4, 186.8], w: 5 }, { p: [mix(-50, ONSTAGE[0], 0.6), 4.1, 187], w: 6 }]);
}
