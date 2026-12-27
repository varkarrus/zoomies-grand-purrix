// ONCE UPON A TAIL, part 15: what the race needs. Boxes, kibble, boots to fall over, cats who watch, noises, fences where the tale does not go on, and three looks at it before the start.
import { smooth } from '../../core/math.ts';
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { telling } from './west_book.ts';
import { GOLD, PURPLE, RED, RUST, TEAL } from './west_look.ts';
import { arc, BEND, BOOT, COACH_ROAD, CORN, fence, HOLE, LANDING, LANE, laneX, LEAP, ROOF, START, STATION, street, STREET_YAW, TRACKS, U, WALL, WIRE, Y } from './west_plan.ts';
import { cowboot } from './west_town.ts';
import { ground } from './west_land.ts';
import { COACH } from './west_ways.ts';

const S = (s: number, side: number, y = U): V3 => { const p = street(s, side).at; return [p[0], y, p[2]]; };
const lift = (p: V3[], y: number): V3[] => p.map(([a, b, c]) => [a, b + y, c]);

function race(k: TrackKit): void {
  const b = arc(BEND.at, BEND.r, 236, 236, 0, 0, 1)[0], c = arc([117, 44], 36, 352, 352, 0, 0, 1)[0], l = LANE[7];
  k.items(S(38, 0), STREET_YAW, { count: 5, gap: 2.9 }); k.items([b[0], Y.wagon, b[2]], 236 - 90, { count: 3, gap: 2.4 }); k.items([c[0], ground(c[0], c[2]) + 0.4, c[2]], 82, { count: 5, gap: 2.8 }); k.items([WALL.x + 11.6, Y.yard + U, WALL.z], 90, { count: 5, gap: 2.4 }); k.items([l[0], l[1], l[2]], -20, { count: 5, gap: 2.8 });
  // the other ways have a few of their own
  k.items(S(47, BOOT.side - 6, 5), STREET_YAW, { count: 2, gap: 2.4 }); k.items([COACH.front - 6, 3.5 + COACH.roof, COACH.z], 90, { count: 2, gap: 2.6 }); k.items([TRACKS[4][0], U, TRACKS[4][2] - 14], 180, { count: 3, gap: 2.6 }); k.items([CORN[4][0], CORN[4][1], CORN[4][2]], 90, { count: 2, gap: 2.6 }); k.items([HOLE[6][0], HOLE[6][1], HOLE[6][2]], 0, { count: 3, gap: 2.4 });
  k.kibble([[74, U, START.z], [56, U, START.z]], 4); k.kibble([S(58, BOOT.side - 5, 5), S(62, BOOT.side - 1.6, 9)], 2); k.kibble(lift(WIRE.slice(1, 6), 0.2), 9); k.kibble(TRACKS.slice(5, 9), 7); k.kibble([[COACH_ROAD[0][0], 5, COACH.z], [COACH.back - 1, 10.4, COACH.z]], 4); k.kibble(COACH_ROAD.slice(6, 11), 7); k.kibble(CORN.slice(1, 8), 4);
  k.kibble([[LEAP[0], 51.4, 10], [LEAP[0] - 3, 48.6, 30], [laneX(52), 42, 52]], 6); k.kibble(HOLE.slice(4, 10), 8); k.kibble([[STATION.x, STATION.y, 58], [STATION.x, STATION.y, 40]], 3);
}

function crowd(k: TrackKit): void {
  const s = (at: V3, yaw: number, pose?: 'sit' | 'loaf' | 'sleep' | 'wave', coat?: number) => k.spectator(at, yaw, { pose, coat }), y = STREET_YAW;
  for (const [a, d, p] of [[19, -10.8, 'sit'], [37, -10.6, 'wave'], [56, -11, 'loaf'], [75, -10.8, 'sit'], [86, 11, 'wave'], [98, 11.4, 'sit']] as const) s(S(a, d, 0.18), y + (d < 0 ? -90 : 90) + 180, p);
  s([STATION.x + 7.4, STATION.y + 0.05, 56], -100, 'sit'); s([-20, Y.deck + 0.05, -98.6], 20, 'loaf'); s([-30, Y.deck + 0.05, -98.4], -20, 'wave'); s([53, 3.6, -79.4], 160, 'wave'); s([209, Y.yard + 0.05, -44.4], 200, 'sleep');
}

/** What falls over: boots mostly. He tried on all of them. */
export function clutter(k: TrackKit): void {
  if (!k.hasKnock('boot')) k.knockKind('boot', { radius: 0.75, height: 2, sound: 'wood', build: () => cowboot(k, [0, 0.1, -0.5], 2.1, 0, '#ffffff', { spur: false }) });
  for (const [i, [a, d]] of ([[7, 7], [22, -7.2], [33, 7.2], [44, -7], [50, 7.4], [58, -7.2], [68, -6.8], [81, 7.3], [88, -7], [95, 7]] as const).entries()) for (const q of [0, 1]) k.knock('boot', S(a + q * 1.5, d + q * 0.3), { rot: STREET_YAW + 160 + i * 37 + q * 24, color: [RED, TEAL, GOLD, PURPLE, RUST][i % 5] });
  knockRow(k, ['bottle', 'can', 'bottle'], S(87, 9.4, 0.18), S(98, 9.4, 0.18), 5, { rot: STREET_YAW + 90 }); knockRow(k, ['pot', 'jar'], [STATION.x - 7, STATION.y, 58], [STATION.x - 7, STATION.y, 38], 4, { rot: 90 }); knockRow(k, ['lantern', 'bottle'], [-40, Y.deck, -98.4], [-14, Y.deck, -98.4], 4);
  knockRow(k, ['fruit'], [87, ground(87, 80), 76], [112, ground(112, 84), 87.6], 5); knockRow(k, ['bowl', 'mug', 'plate', 'bowl'], [205, Y.yard, -61], [214, Y.yard, -62.4], 5); for (const a of [150, 116]) { const p = arc([234, -18], 39.8, a, a, 0, 0, 1)[0]; knock(k, 'plant', [p[0], 47.2 + (1.8 * (170 - a)) / 80, p[2]]); }
  knockRow(k, ['pot', 'candle', 'book'], [92, 1.5, 172.6], [104, 1.5, 175], 4, { rot: 18 });
}

function sounds(k: TrackKit): void {
  const say = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean) => k.zone('trigger', at, size, { name: `sfx:${name}`, when });
  say('whipCrack', [START.line - 30, 5, START.z], [6, 12, 22]); say('creak', S(6, 0, 6), [22, 12, 22]); say('crowd', S(84, 0, 6), [22, 12, 22]); say('trainWhistle', [STATION.x, STATION.y + 4, 52], [18, 12, 8]); say('whipCrack', [STATION.x, STATION.y + 4, 36], [18, 12, 6]);
  say('splash', [27, Y.bed + 8, -90], [10, 26, 22], (_t, c) => c.leaderLap === 2); say('flood', [6, Y.bed + 12, -90], [14, 34, 22], (_t, c) => c.finalT >= 0); say('pad', [88, 6, 66], [12, 10, 10]); say('landHeavy', [WALL.x + 10, Y.yard + 5, WALL.z], [8, 14, 20], (_t, c) => telling(c, 986) > 1);
  say('giantStep', [214, Y.yard + 8, -54], [8, 22, 20]); say('monsterYawn', [240, 50, -52], [12, 14, 20]); say('whoosh', [LEAP[0], 51, 6], [22, 14, 8]); say('bell', [LANDING.at[0] + 20, 5, LANDING.at[1] + 20], [30, 14, 12]);
}

/** Where nobody has any business, there is nothing to be seen, but it is firm. */
export function limits(k: TrackKit): void {
  // behind the houses, between the boot and the saloon, and round behind the station
  fence(k, [S(-12, -14.4, 0), S(104, -14.4, 0), [-130, 0, 128], [-138, 0, 96], [-131, 0, 74]]); fence(k, [[84, 0, 170.6], [60, 0, 174], [30, 0, 176.4], S(4, 16.6, 0), S(20, 15.2, 0), S(22, 19, 0), S(62, 19.6, 0)], 22); fence(k, [S(75, 19, 0), S(83, 15, 0)], 9); fence(k, [S(83, 15, 0), S(105, 15, 0)], 22);
  // outside the rails, and beyond the bank one lands at
  const O = [274, 258, 242, 226, 210, 194].map((a): V3 => arc(BEND.at, 84, a, a, 0, 0, 1)[0]); fence(k, [[-128, 0, 34], ...O, [-50, 0, -106]], 10);
}

/** Whoever comes down too far out on the dune runs up a bank of sand and is turned round by it. */
export function soft(k: TrackKit): void {
  const A = arc(LANDING.at, LANDING.r, 88, 6, 0, 0, 9);
  const long = (LANDING.r * 82 * Math.PI) / 180, rise = (s: number): number => smooth(s / 16) * smooth((long - s) / 12);
  k.sweep(A.map((p) => ({ p })), (f) => { const h = rise(f.s); return [[-26, 6 * h - 0.6 * (1 - h)], [-22, 5.4 * h - 0.5 * (1 - h)], [-14.5, 1.8 * h - 0.3 * (1 - h)], [-10.5, 0.35 * h - 0.1 * (1 - h)], [-8, 0.02]]; }, { mat: 'cap', world: true, smooth: true });
}

export function life(k: TrackKit): void {
  race(k); crowd(k); clutter(k); sounds(k); limits(k); soft(k);
  const R = ROOF[ROOF.length - 1];
  k.flyover({ from: [30, 15, 206], to: [-44, 12, 164], lookFrom: [-20, 8, 168], lookTo: [-64, 14, 146], dur: 3.6 }, { from: [174, 66, -84], to: [203, 53, -72], lookFrom: [262, 54, -52], lookTo: [270, 56, -54], dur: 3.6 }, { from: [R[0] + 4, 58, -22], to: [150, 9, 192], lookFrom: [200, 20, 150], lookTo: [100, 9, 196], dur: 4 });
}
