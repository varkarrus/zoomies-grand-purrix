// MIDNIGHT AQUARIUM: what racers look for. Boost pads, item boxes, kibble along the lines worth finding, and the opening camera shots.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BOARD, CATWALK, CLIFF, SHELF, onGlass } from './aquarium_halls.ts';
import { JELLIES } from './aquarium_jelly.ts';
import { TURTLES, WHALE } from './aquarium_life.ts';
import { RIM } from './aquarium_plan.ts';
import { LUNCH } from './aquarium_rim.ts';

const yawOf = (r: Road, s: number): number => { const t = r.at(s).tan; return (Math.atan2(t.x, t.z) * 180) / Math.PI; };
/** A point on a road, `x` to the right of its middle. */
export const spot = (r: Road, s: number, x = 0): V3 => { const f = r.at(s); return [f.pos.x + f.right.x * x, f.pos.y + f.right.y * x, f.pos.z + f.right.z * x]; };

export function goodies(k: TrackKit, r: { tube: Road; ramp: Road; rim: Road; chute: Road; lane: Road; walk: Road }): void {
  // boost pads: after the slow bits, never before the hard ones
  const pitch = (q: Road, s: number): V3 => { const t = q.at(s).tan; return [(-Math.asin(t.y) * 180) / Math.PI, yawOf(q, s), 0]; };
  k.boostPad([-23, 0.16, 6], 180, { w: 5, l: 7 }); k.boostPad([-5.4, 0.04, -90.4], 120, { w: 5, l: 7 }); // the floor of the hall: the way down for those who fell off the whale
  { const p = spot(r.ramp, 158, -3.6); k.boostPad([p[0], p[1] + 0.15, p[2]], pitch(r.ramp, 158), { w: 4.4, l: 7 }); }
  k.boostPad(add(spot(r.walk, 44, 3.4), 0.02), pitch(r.walk, 44), { w: 5, l: 7 }); k.boostPad(add(spot(r.walk, r.walk.length - 16, -2), 0.02), 270, { w: 5, l: 7 }); k.boostPad([CLIFF[2].p[0] + 5.5, 13.8, CLIFF[2].p[2] - 3.4], [11, 120, 0], { w: 4.6, l: 6 });
  // item boxes: four rows on the road, two for those who took the high one
  k.items([0, 0.1, 34], 0, { count: 5, gap: 2.8 }); k.items(spot(r.ramp, 24, -1), yawOf(r.ramp, 24), { count: 4, gap: 3 }); k.items(spot(r.rim, 72, 0), yawOf(r.rim, 72), { count: 5, gap: 2.7 }); k.items([48, 3.85, -118], 90, { count: 5, gap: 2.6 }); k.items([64, 0.1, -51.4], 270, { count: 5, gap: 2.7 });
  k.items([0, WHALE.back0[1], -4], 180, { count: 2, gap: 2.4 }); // (two more ride on the catwalk, and two on the arm that replaces it)
  // kibble: along the glass, over the lanterns, off the board, down the whale, across the pool, along the shelf
  k.kibble([26, 36, 46, 62, 78, 94].map((s, i): V3 => { const f = r.tube.at(s), g = onGlass([-20, -4, 10, 12, 12, 14][i]).at, q = 0.93; return [f.pos.x + f.right.x * g[0] * q, f.pos.y + g[1] - 0.6, f.pos.z + f.right.z * g[0] * q]; }), 7, 0.2);
  for (const [i, h] of [[0, 8], [1, 8], [2, 7.4]] as [number, number][]) { const a = JELLIES[i], b = JELLIES[i + 1] ?? [70, RIM - 2, 233]; k.kibble([0.25, 0.5, 0.75].map((u): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h * 0.85, a[2] + (b[2] - a[2]) * u]), 3, 0); }
  k.kibble([[BOARD.at[0] - 3, RIM + 8, BOARD.at[2] - 7], [55, RIM + 10, 198], [50.5, RIM + 9, 188]], 4, 0); k.kibble(CATWALK.slice(3, 5).map((q) => q.p), 5, 1.7); k.kibble([[73, RIM + 3.6, 198], [73, RIM + 5.4, 189], [73, RIM + 3.8, 180]], 3, 0);
  k.kibble(LUNCH.slice(2, 7), 5, 1.3); k.kibble([WHALE.gang0, [0, 23.7, -12], WHALE.gang1, [0, 20.7, -46]], 6); k.kibble([[0, 35.7, -34], [0, 34.6, -42], [0, 32.2, -51]], 4); k.kibble(CLIFF.slice(1).map((q) => q.p), 4);
  k.kibble([[124.6, 5.6, -103], TURTLES[0].map((v, i) => (i === 1 ? 2.4 : v)) as V3, [129.8, 4, -76], TURTLES[1].map((v, i) => (i === 1 ? 2.4 : v)) as V3, [121.6, 6, -52]], 7, 0.4); k.kibble([[88, 8, -28], [80, 9.2, -26.6], [72, 7.4, -25.4]], 3, 0); k.kibble([[66, SHELF.y, SHELF.z + 0.4], [50, SHELF.y, SHELF.z + 0.8]], 3); k.boostPad([57.5, SHELF.y + 0.02, SHELF.z + 0.6], 270, { w: 4.4, l: 5 });
  // how it sounds: glass tube, rotunda, hall, ice cave, tiled pool room
  k.zone('reverb', [-18, -2, 164], [92, 24, 144], { power: 0.8, name: 'tunnel' }); k.zone('reverb', [13, 22, 271], [140, 72, 68], { power: 1, name: 'rotunda' }); k.zone('reverb', [0, 26, 11], [92, 74, 154], { power: 0.8, name: 'hall' }); k.zone('reverb', [31, 23, -105], [154, 46, 74], { power: 0.9, name: 'ice' }); k.zone('reverb', [144, 13, -83], [70, 30, 118], { power: 0.6, name: 'pool' });
  // the opening shots: over the tank to the hall, along the whale, and up from the jellyfish to the start
  k.flyover({ from: [88, 62, 236], to: [40, 48, 150], lookFrom: [0, 34, 150], lookTo: [0, 40, 80], dur: 3.6 }, { from: [20, 30, 268], to: [-8, 12, 262], lookFrom: [40, 24, 268], lookTo: [-20, 4, 250], dur: 3.2 }, { from: [15, 30, -58], to: [9, 6.5, -22], lookFrom: [0, 28, 0], lookTo: [0, 5, 60], dur: 3.8 });
}
const add = (p: V3, dy: number): V3 => [p[0], p[1] + dy, p[2]];
