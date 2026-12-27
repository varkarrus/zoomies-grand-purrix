// THE TAIL END, part 6: what the race needs. Boxes, kibble, pads, cats who watch, noises, and three looks at it before the start.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { clutter, limits, soft } from './west_life.ts';
import { ground } from './west_land.ts';
import { arc, BOOT, COACH_ROAD, CORN, DECK, HOLE, LANDING, LANE, RAD, RANCH_ROAD, RIVER, ROOF, START, STATION, street, STREET_YAW, TRACKS, U, Y } from './west_plan.ts';
import { BOARDS, BOOKS, GARLAND, LINE, RIM, RIM_END, riser, stair, topOf, TROUSERS } from './west_back_plan.ts';
import { COACH } from './west_ways.ts';

const S = (s: number, side: number, y = U): V3 => { const p = street(s, side).at; return [p[0], y, p[2]]; };
const lift = (p: V3[], y: number): V3[] => p.map(([a, b, c]) => [a, b + y, c]);

function race(k: TrackKit): void {
  const c = arc([117, 44], 36, 352, 352, 0, 0, 1)[0], l = LANE[4];
  k.items([l[0], l[1], l[2]], BOOKS.yaw, { count: 5, gap: 2.8 }); k.items(RIM[4], 188, { count: 5, gap: 2.5 }); k.items([c[0], ground(c[0], c[2]) + 0.4, c[2]], -98, { count: 5, gap: 2.8 }); k.items([-24, Y.deck, DECK.z], -90, { count: 5, gap: 2.8 }); k.items(S(40, 0), STREET_YAW + 180, { count: 5, gap: 2.9 });
  // the other ways have a few of their own
  k.items(stair(-6, 15.7, -17.4), BOOKS.yaw, { count: 2, gap: 2.4 }); k.items(RANCH_ROAD[2], 180, { count: 3, gap: 2.6 }); k.items(CORN[4], -90, { count: 2, gap: 2.6 }); k.items([COACH.front - 6, 3.5 + COACH.roof, COACH.z], -90, { count: 2, gap: 2.6 }); k.items([TRACKS[4][0], U, TRACKS[4][2] - 14], 0, { count: 3, gap: 2.6 }); k.items(HOLE[6], 180, { count: 3, gap: 2.4 });
  k.kibble(lift(GARLAND.slice(1, 5), 0.2), 7); k.kibble([[RIM_END[0] - 6, 40.6, 28], [172, 36, 38], [156, 27, 54]], 6); k.kibble([...CORN].reverse().slice(2, 8), 5); k.kibble(COACH_ROAD.slice(6, 11), 5); k.kibble([[COACH.back - 1, 11, COACH.z], [COACH.back - 9, 7.4, COACH.z]], 3); k.kibble(TRACKS.slice(5, 9), 6); k.kibble(lift([...LINE].reverse().slice(1, 6), 0.2), 8); k.kibble(HOLE.slice(3, 8), 6); k.kibble([S(52, BOOT.side - 10, 9), S(38, 4, 2)], 3); k.kibble([[36, U, START.z], [58, U, START.z]], 4);
  // speed, where one leaves the lane for the garland, and at the foot of the ledge
  k.boostPad(stair(-5.6, 15.79, -17.4), BOOKS.yaw, { w: 4.4, l: 4 }); k.boostPad(stair(33, 13.46, 6.55), BOOKS.yaw, { w: 4.4, l: 6 });
  { const [a, b] = [BOARDS[0], BOARDS[1]], [c2, d] = [BOARDS[2], BOARDS[3]]; for (const [p, q, t] of [[a, b, 0.55], [c2, d, 0.5]] as const) { const L = Math.hypot(q[0] - p[0], q[2] - p[2]); k.boostPad([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.09, p[2] + (q[2] - p[2]) * t], [-Math.atan2(q[1] - p[1], L) / RAD, Math.atan2(q[0] - p[0], q[2] - p[2]) / RAD, 0], { w: 4.4, l: 6 }); } }
}

function crowd(k: TrackKit): void {
  const s = (at: V3, yaw: number, pose?: 'sit' | 'loaf' | 'sleep' | 'wave', coat?: number) => k.spectator(at, yaw, { pose, coat }), y = STREET_YAW;
  for (const [a, d, p] of [[19, -10.8, 'sit'], [37, -10.6, 'wave'], [56, -11, 'loaf'], [75, -10.8, 'sit'], [86, 11, 'wave'], [98, 11.4, 'sit']] as const) s(S(a, d, 0.18), y + (d < 0 ? -90 : 90) + 180 + (d < 0 ? -30 : 30), p);
  // up on the books sits whoever could not be got to bed
  for (const [i, side, pose] of [[0, -11.6, 'wave'], [1, 8, 'sit'], [2, -7, 'loaf']] as const) { const p = stair(riser(i) + 17, topOf(i) + 0.03, side); s(p, BOOKS.yaw + 180, pose); }
  s([STATION.x - 7, STATION.y + 0.05, 36], 150, 'sit'); s([-20, Y.deck + 0.05, -98.6], 30, 'loaf'); s([-30, Y.deck + 0.05, -98.4], 60, 'wave'); s([53, 3.6, -79.4], 100, 'wave'); s([211, Y.yard + 0.05, -29], -60, 'sleep'); s([RIM_END[0] + 19, Y.yard + 0.05, RIM_END[2] - 4], -120, 'wave');
}

function sounds(k: TrackKit): void {
  const say = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean) => k.zone('trigger', at, size, { name: `sfx:${name}`, when }), early = (_t: number, c: MotionContext): boolean => c.finalT < 0;
  say('bell', [START.line + 30, 5, START.z], [6, 12, 22]); for (let i = 0; i < 3; i++) say('pageTurn', stair(riser(i) + 7, topOf(i) + 3), [20, 7, 8]);
  say('monsterYawn', [ROOF[ROOF.length - 1][0], 54, -8], [20, 12, 10], early); say('giantStep', [214, Y.yard + 6, -54], [8, 16, 20], early); say('whoosh', [RIM_END[0], Y.yard + 3, RIM_END[2] + 5], [24, 12, 8]);
  say('splash', [81, 0, -24], [18, 12, 8], early); say('whipCrack', [DECK.x1 - 8, Y.deck + 4, DECK.z], [6, 10, 20]); say('trainWhistle', [STATION.x, Y.wagon + 4, 2], [12, 10, 8]);
  say('creak', S(90, 0, 6), [22, 12, 22]); say('crowd', S(20, 0, 6), [22, 12, 22]); say('pageTurn', [START.line - 30, 5, START.z], [6, 12, 22]);
}

export function life(k: TrackKit): void {
  race(k); crowd(k); clutter(k); sounds(k); limits(k); soft(k);
  k.flyover({ from: [150, 16, 176], to: [214, 26, 128], lookFrom: [226, 20, 110], lookTo: [258, 36, 30], dur: 3.8 }, { from: [208, 56, -40], to: [191, 45, 27], lookFrom: [150, 20, 60], lookTo: [96, 8, 60], dur: 3.6 }, { from: [34, -1, -98], to: [16, 5, -88], lookFrom: [-8, 1, -90], lookTo: [-20, 10, -90], dur: 3 }, { from: [30, 12, 208], to: [84, 7, 199], lookFrom: [100, 6, 195], lookTo: [150, 6, 195], dur: 3.6 });
}
