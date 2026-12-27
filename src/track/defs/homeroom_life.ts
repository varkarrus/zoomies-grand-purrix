// HOMEROOM STRETCH, part 13: what the race needs. Boxes, kibble, things to knock over, cats who watch, sounds, and three looks at the town before the start.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import * as S from '../props/street.ts';
import { gateShut } from './homeroom_hill.ts';
import { GATE_X, LAND_X, RED, SCHOOL, SHOP_X, SKY, SPIN, WHITE, WOOD, Y } from './homeroom_plan.ts';
import { JETTY, WIRE } from './homeroom_river.ts';
import { LANDING_X } from './homeroom_school.ts';
import { LEAP, LIFT } from './homeroom_road.ts';
import { SUSHI } from './homeroom_shops.ts';
import { LINE, WALL, WALL_H } from './homeroom_ways.ts';

const { lane1, lane2 } = SCHOOL, H = Y.hill, U = Y.upper, R = Y.roof;

function race(k: TrackKit): void {
  k.items([40, 0.06, 8], 90); k.items([-20, 3, -179.2], -77); k.items([2, U, lane2], 90); k.items([12, R, -109], 90, { count: 5, gap: 2.9 }); k.items([SUSHI.x, SUSHI.top, SUSHI.belt[0] - 3], 180, { count: 2, gap: 2.4 });
  k.items([-100, 20.6, -127.6], 0, { count: 2, gap: 3.4 }); // what one climbs the hedge steps for when the gate is still open
  const lift = (p: V3[], y: number): V3[] => p.map(([a, b, c]) => [a, b + y, c]);
  k.kibble([[0, 0.06, 66], [0, 0.06, 44]], 4); k.kibble(WALL.slice(1).map(([x, z]): V3 => [x, WALL_H + 0.5, z]), 7); k.kibble([[SUSHI.x, SUSHI.top, SUSHI.belt[0] - 7], [SUSHI.x, SUSHI.top, SUSHI.belt[1] + 2]], 4); k.kibble(lift(WIRE.slice(2, 9), 0.2), 9); k.kibble(JETTY.points.slice(1, 5), 6);
  k.kibble([[-100, 10, -161], [-100, 10, -156]], 2); k.kibble([[-100, 15.3, -147], [-100, 15.3, -142]], 2); k.kibble([[-100, 20.6, -132], [-100, 20.6, -127]], 2); k.kibble(LIFT.slice(1, 5), 7, 0.4); k.kibble([[LEAP[0], 67, -58], [LEAP[0], 61.4, -29], [LEAP[0], 51, 7]], 6); k.kibble(LINE.slice(3, 7), 6, 0.5);
}

export function crowd(k: TrackKit): void {
  const s = (at: V3, yaw: number, pose?: 'sit' | 'loaf' | 'sleep' | 'wave', coat?: number) => k.spectator(at, yaw, { pose, coat });
  for (const [z, y] of [[112, 4.4], [87, 4.4], [80, 4.4], [58, 4.4]] as const) s([-10.4, y, z], 90); s([10.4, 4.4, 110], -90, 'wave'); s([10.4, 4.4, 90], -90, 'loaf'); s([LAND_X + 8.2, 13.2, 44], -90, 'sleep');
  // in the sushi bar, waiting for a fish that suits them
  for (const [i, z] of [-60.4, -65, -70, -74.4].entries()) { k.cyl(0.9, 1.7, { mat: 'gloss', tint: i % 2 ? RED : SKY, at: [74.6, 0, z], sides: 10 }); s([74.6, 1.7, z], -90, 'sit'); }
  s([98.4, 19, -66], -90, 'wave'); s([68, 8.4, -111], 90, 'wave'); s([64.6, 8.4, -114], 60, 'loaf'); s([90, 26.1, -48], 0); s([-46, 4.4 + 0.1, 5.4], 60);
  // flower viewing: a blanket, a box each, nobody looks at the flowers
  for (const [x, z, r] of [[34, -157.4, 10], [-4, -161.6, -8], [70, -152, 20]] as const) { k.group({ at: [x, 0.06, z], rot: r }, () => { k.box(9, 0.08, 6, { mat: r > 15 ? 'awnRed' : 'awnBlue', surf: 'road' }); k.box(1.8, 0.7, 1.3, { mat: 'gloss', tint: RED, at: [0.4, 0.08, 0.4], rot: 20 }); }); s([x - 2.8, 0.16, z + 0.6], 150, 'loaf'); s([x + 2.6, 0.16, z - 0.8], 210, 'sit'); knock(k, 'bottle', [x - 0.6, 0.16, z - 1.4], { look: 2 }); knock(k, 'mug', [x + 1.6, 0.16, z + 1.6]); }
  s([GATE_X + 1.4, H + 0.1, lane1 + 15], 200, 'wave'); s([-46, R + 0.1, -90.4], 150, 'wave'); s([-22, R + 0.1, -92], 150);
  // the baseball club, warming its bench
  k.box(14, 1, 1.6, { mat: 'wood', tint: WOOD, at: [-26, H, -52] }); for (let i = 0; i < 4; i++) s([-31 + i * 3.4, H + 1, -52], 180 + i * 6, 'sit');
}

export function clutter(k: TrackKit): void {
  knockRow(k, ['plant', 'plant', 'figurine'], [-9.3, 0, 88], [-9.3, 0, 76], 4, { rot: 90 }); knockRow(k, ['can', 'bottle', 'can'], [9.2, 0, 107], [9.2, 0, 103], 3, { rot: -90 }); knockRow(k, ['plant'], [92.6, 0, -47.6], [92.6, 0, -43], 2, { rot: -90 });
  knockRow(k, ['bowl', 'bottle', 'bowl', 'plate', 'bowl'], [72.4, 3.4, -60], [72.4, 3.4, -74.6], 7, { rot: 90 }); knockRow(k, ['fruit'], [91.4, 0, -64], [91.4, 0, -75], 4);
  for (const [x, z] of [[-64, 1.6], [-57, -2.4], [-46.6, 2.2], [-40, -1.8]] as const) knock(k, 'book', [x, H + 0.05, lane1 + z], { rot: x * 7 }); knockRow(k, ['book', 'pencils', 'mug'], [-24, U, lane2 - 6.6], [4, U, lane2 - 6.6], 6, { rot: 0 }); knockRow(k, ['plant'], [x1In, U, -121], [x1In, U, -128], 3, { rot: -90 });
  S.trafficCone(k, [90.6, 0.06, -101], { scale: 0.4, knock: true }); knockRow(k, ['can', 'bottle'], [54.4, 0, 57.4], [54.4, 0, 60], 2, { rot: -90 }); knockRow(k, ['plant', 'figurine', 'plant'], [53.4, 0, 86], [53.4, 0, 98], 4, { rot: -90 });
}
const x1In = LANDING_X - 1.6;

/** The breeze from the sea keeps those who glide over the street they are to land in, and not over the one they started from. */
function breeze(k: TrackKit): void {
  // the bath house: whoever comes too low is carried over the wall by its warm air, and whoever does not will never notice
  k.zone('wind', [46, 23, -4], [15, 14, 36], { dir: [0, 90, 12], power: 4, name: 'updraft' });
  k.deco(() => { k.cyl(2, 27, { r2: 1.5, mat: 'gloss', tint: '#c9604a', at: [29.4, 0, -21], sides: 12 }); k.cyl(1.7, 1.2, { mat: 'gloss', tint: WHITE, at: [29.4, 26.4, -21], sides: 12 }); k.cyl(1.8, 15, { r2: 6, mat: 'steam', at: [29.4, 27.4, -21], sides: 12, open: true }); }); k.sign({ at: [31.6, 16, -21], rot: 90, size: [3, 14], text: 'B\nA\nT\nH', fg: WHITE, bg: '#2f6aa8', border: WHITE });
  k.zone('wind', [6, 40, 40], [50, 50, 150], { dir: [30, 0, 0] }); }

function sounds(k: TrackKit): void {
  const say = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean) => k.zone('trigger', at, size, { name: `sfx:${name}`, when });
  say('schoolBell', [GATE_X, H + 6, lane1], [6, 14, 22]); say('schoolBell', [0, 5, 60], [18, 10, 6], (_t, c) => c.leaderLap === 1); say('whoosh', [SPIN[0], U + 14, SPIN[2]], [36, 10, 40]); say('toaster', [-40, U + 4, lane2], [6, 10, 18]); say('dogBark', [0, 4, 100], [18, 8, 6], (_t, c) => c.leaderLap === 2);
  say('carHorn', [SHOP_X, 4, -52], [16, 8, 6]); say('crowd', [LAND_X, 5, 100], [18, 10, 8]); say('bell', [10, 6, 62], [6, 6, 8]); say('hiss', [GATE_X - 6, H + 6, lane1], [6, 14, 22], (_t, c) => gateShut(c) > 0.1);
  k.zone('reverb', [-8, H + 12, -114], [134, 25, 50], { power: 0.55, name: 'corridors' }); k.zone('reverb', [66, 5, -72], [14, 9, 54], { power: 0.25, name: 'sushi bar' });
}

export function life(k: TrackKit): void {
  race(k); breeze(k); crowd(k); clutter(k); sounds(k);
  k.flyover({ from: [96, 30, -44], to: [84, 14, -112], lookFrom: [84, 26, -190], lookTo: [84, 34, -190], dur: 3.6 }, { from: [6, 45.4, -130.6], to: [-37, 46.4, -127], lookFrom: [-60, 45, -126], lookTo: SPIN, dur: 3.6 }, { from: [70, 84, -92], to: [8, 7, 122], lookFrom: [30, 20, 60], lookTo: [0, 9, 60], dur: 3.8 });
}
