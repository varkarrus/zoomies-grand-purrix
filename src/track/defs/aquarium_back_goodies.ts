// FEEDING TIME: boost pads, item boxes, kibble, how the rooms sound, and the opening shots.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BELT, SHELF, lay, onGlass } from './aquarium_halls.ts';
import { TURTLES } from './aquarium_life.ts';
import { RAMP, RIM, TUNNEL } from './aquarium_plan.ts';
import { spot } from './aquarium_goodies.ts';
import { FLUME_B, LANTERNS, LINE_ENDS, NET, OUT, PIER } from './aquarium_back_plan.ts';

const RAD = Math.PI / 180, X = RAMP.x;

export function goodies(k: TrackKit): void {
  const road = Object.fromEntries(Object.entries({ ...OUT, pier: PIER.pts, low: FLUME_B }).map(([n, p]) => [n, k.curve(p)])) as Record<keyof typeof OUT | 'pier' | 'low', Road>;
  const way = (r: Road, s: number): V3 => { const t = r.at(s).tan; return [-Math.asin(t.y) / RAD, Math.atan2(t.x, t.z) / RAD, 0]; };
  const pad = (r: Road, s: number, x: number, l = 7): void => { const p = spot(r, s, x); k.boostPad([p[0], p[1] + 0.16, p[2]], way(r, s), { w: 5, l }); };
  const row = (r: Road, s: number, count: number, gap = 2.8, up = 0): void => { const p = spot(r, s); k.items([p[0], p[1] + up, p[2]], way(r, s)[1], { count, gap }); };
  // boost pads: where a climb begins, and where nothing hard follows
  pad(road.pier, 34, 2.6, 6); pad(road.lane, 44, 3); pad(road.terrace, 120, -3); pad(road.tunnel, 44, 2.6);
  k.boostPad([-4, 0.05, -92.6], 286, { w: 5, l: 7 }); k.boostPad([57.5, SHELF.y + 0.04, SHELF.z + 0.4], 90, { w: 4.4, l: 5 });
  const tube = k.curve(TUNNEL.pts); for (const s of [58, 98]) for (const a of [-7.5, 7.5, 22.5]) { const f = tube.at(s), g = onGlass(a), P = (x: number, y: number): V3 => [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x], u = P(...g.up); k.boostPad(P(...g.at), lay([-f.tan.x, 0, -f.tan.z], [u[0] - f.pos.x, u[1] - f.pos.y, u[2] - f.pos.z]), { w: 2.4, l: 6 }); }
  // item boxes: five rows on the road, and something for those who take the high one, the wet one and the window
  row(road.shop, 74, 5); row(road.lane, 38, 5); row(road.terrace, 88, 5); row(road.low, 78, 5); row(road.home, 6, 4); k.items([0, 35.25, -16], 0, { count: 2, gap: 2.4 }); k.items([68, SHELF.y, SHELF.z + 0.2], 90, { count: 2, gap: 2.4 }); k.items([BELT.x, 0.1, 34], 0, { count: 3, gap: 2.8 });
  // kibble: along every line worth finding
  k.kibble([spot(road.pier, 60, -2), spot(road.pier, 76, 0), spot(road.pier, 92, 2)], 6); k.kibble([[116, 12.4, -118], [106, 12, -118], [97, 8, -118]], 4, 0); k.kibble([[0, NET.at[1] + 5, -68], [0, 25.4, -60], [0, 25.2, -53]], 4, 0);
  k.kibble([[0, 26.4, 7], [0, 29, 14], [0, 31.7, 21]], 4); k.kibble([[X, RIM + 3, 186], [X, RIM + 4.6, 194], [X, RIM + 3, 202]], 3, 0);
  const L = LINE_ENDS; k.kibble([0.3, 0.5, 0.7].map((u): V3 => [L.from[0] + (L.to[0] - L.from[0]) * u, 36.6, L.from[2] + (L.to[2] - L.from[2]) * u]), 5, 0.4);
  k.kibble([[64, RIM + 1, 245], ...LANTERNS.flatMap((q, i): V3[] => { const b = LANTERNS[i + 1]?.at ?? [-41, -10, 248]; return [q.at, [(q.at[0] + b[0]) / 2, (q.at[1] + b[1]) / 2 + 8, (q.at[2] + b[2]) / 2]]; })], 9, 0.8);
  k.kibble([TURTLES[1], [134, 5, -73], TURTLES[0], [132.6, 4.6, -92]].map((p) => [p[0], Math.max(p[1], 2), p[2]] as V3), 5, 0.6); k.kibble([[0, 35.4, 4], [2.4, 37.6, 18], [5.6, 38.6, 38], [7, 39.9, 62]], 5, 0.5); k.kibble([150, 128, 106, 84, 62, 40].map((s, i): V3 => { const f = tube.at(s), g = onGlass([172, 108, 34, 12, 12, 6][i]).at; return [f.pos.x + f.right.x * g[0] * 0.92, f.pos.y + 5.3 + (g[1] - 5.3) * 0.92, f.pos.z + f.right.z * g[0] * 0.92]; }), 8, 0);
  // how it sounds: glass tube, rotunda, hall, ice cave, tiled pool room
  k.zone('reverb', [-18, -2, 164], [92, 24, 144], { power: 0.8, name: 'tunnel' }); k.zone('reverb', [13, 22, 271], [140, 72, 68], { power: 1, name: 'rotunda' }); k.zone('reverb', [0, 26, 11], [92, 74, 154], { power: 0.8, name: 'hall' }); k.zone('reverb', [31, 23, -105], [154, 46, 74], { power: 0.9, name: 'ice' }); k.zone('reverb', [144, 13, -83], [70, 30, 118], { power: 0.6, name: 'pool' });
  // the opening shots: a bucket sets off across the tank, down the slide, and in at the whale's mouth towards the start
  k.flyover({ from: [-14, 44, 98], to: [30, 45, 150], lookFrom: [20, 36, 140], lookTo: [66, 34, 205], dur: 3.6 }, { from: [60, 40, 262], to: [6, 16, 268], lookFrom: [40, 20, 280], lookTo: [-40, -8, 262], dur: 3.2 }, { from: [15, 32, 48], to: [9, 6.5, 24], lookFrom: [0, 26, -30], lookTo: [0, 3, -30], dur: 3.8 });
}
