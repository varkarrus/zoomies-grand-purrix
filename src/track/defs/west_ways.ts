// ONCE UPON A TAIL, part 7: the other ways, from low to high. Beside the rails, through the corn, over the king's coach, along the telegraph wire, and the mouse hole.
import { smooth } from '../../core/math.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BOOT, COACH_ROAD, CORN, DECK, fence, HOLE, LANE, laneX, LEAP, RIVER, SHELF, street, TRACKS, U, WALL, WIRE, Y } from './west_plan.ts';
import { poles } from './west_props.ts';
import { LIFT } from './west_river.ts';

const rail = (points: V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true })), N = (p: V3, w = 4, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });

function tracks(k: TrackKit): void {
  k.road(TRACKS.slice(0, 10).map(([x, y, z], i) => ({ p: [x, i < 2 ? y - 0.07 : y, z] as V3, w: 5.4 })), { mat: 'bed', thick: 0.4 }); k.road(TRACKS.slice(9, 14).map((p) => ({ p, w: 4.6 })), { mat: 'planks', side: 'beam', thick: 0.7 }); k.road(TRACKS.slice(13).map((p) => ({ p, w: 4.6 })), { mat: 'planks', side: 'beam', thick: 0.7 });
  k.alt('tracks', { from: 'bend', to: 'plunge', weight: 0.16, skill: 0 }, [...TRACKS.slice(1, -1).map((p) => N(p, 4.2)), N([DECK.x1 - 6.4, Y.deck, -81], 4)]);
}

function corn(k: TrackKit): void { k.alt('corn', { from: 'bank', to: 'rock', weight: 0.3, skill: 0.3 }, CORN.map((p) => N(p, 4.4))); }

/** Where the coach stands: distance to its back and to its front along x. */
export const COACH = { back: 17, front: 35, roof: 7.4, z: -72.5 } as const;
function coach(k: TrackKit): void {
  k.road(COACH_ROAD.map((p) => ({ p, w: 4.8 })), { mat: 'road', thick: 3.6, side: 'earth' });
  const rim: V3[] = [[61.6, SHELF, -68.6], [67.2, SHELF, -63.4], [69.6, SHELF, -56], [69.6, SHELF, -30], [69.6, SHELF, -8]]; for (let i = 1; i < rim.length; i++) poles(k, rim[i - 1], rim[i], { h: 2.6 }); fence(k, rim, 7, 0.6); // whoever takes the bend too wide would be in the river
  const { back, front, roof, z } = COACH; k.wedge(6.4, roof, 12, { mat: 'planks', at: [back - 6, SHELF, z], rot: 90, surf: 'ramp' });
  k.alt('coach', { from: 'deck', to: 'fields', weight: 0.35, skill: 0.35 }, [N([-22, Y.deck, -84.6], 4), N([-10, Y.deck, -80.6], 3.6), N([-7.6, Y.deck, -79.6], 3.6, { air: true }), N([10, SHELF + 2, z], 3), N([back + 1, SHELF + roof, z], 3), N([front - 0.6, SHELF + roof, z], 3, { jump: 'tap' }), ...COACH_ROAD.slice(6).map((p) => N(p, 4))]);
}

function wire(k: TrackKit, line: V3[]): void {
  const P = (s: number, y: number, side = BOOT.side - 6): V3 => { const q = street(s, side).at; return [q[0], y, q[2]]; };
  k.rail(line, { r: 0.16, mat: 'paint', tint: '#4a3038' });
  k.alt('wire', { from: 'mill', to: 'train', weight: 0.35, skill: 0.5 }, [N(P(20, 0.2, 11), 2.4), N(P(35.6, 5), 2.6), N(P(54.6, 5, BOOT.side - 4), 2.6, { jump: 'hold' }), N(P(BOOT.s - 6, 9, BOOT.side), 2.4, { climb: true }), N(P(BOOT.s - 2, BOOT.rim, BOOT.side), 2.4), N(P(BOOT.s + 3, BOOT.rim, BOOT.side), 2.2, { jump: 'tap' }), ...rail(WIRE.slice(1, -1)), { p: WIRE[WIRE.length - 1], w: 2, air: true }, N([-110, Y.wagon, -2], 4)]);
}

function hole(k: TrackKit): void {
  // a pipe from the first step on: whoever comes in fast would fly right across the barn, and is sent down by its ceiling instead
  k.sweep(HOLE.slice(1, 9).map((p) => ({ p })), (f) => { const y = 5.5 + 2 * (1 - smooth(f.s / 13)) + 1.1 * smooth((f.s - 18) / 10); /* high at its mouth: from the wall one still flies as one comes in */ return [[-3.6, y], [-5.4, 4.4], [-5.6, 1.6], [-4, 0.2], [0, 0], [4, 0.2], [5.6, 1.6], [5.4, 4.4], [3.6, y], [0, y + 0.8], [-3.6, y]]; }, { mat: 'planks' }); k.road([...HOLE.slice(7, 9).map((p) => ({ p, w: 6 })), { p: [HOLE[9][0], 13.26, HOLE[9][2]] as V3, w: 7.4 }, { p: [LANE[0][0] - 0.6, 13.24, LANE[0][2] + 1.5] as V3, w: 8 }], { mat: 'road', thick: 1, side: 'earth' });
  k.alt('mouse', { from: 'haywall', to: 'down', when: 'final', settle: 4, weight: 0.45, skill: 0.1 }, [N([WALL.x - 9, WALL.foot + U, -52], 5, { jump: 'hold' }), N([WALL.x - 0.7, WALL.foot + 4.4, -50], 3.4, { climb: true }), N([WALL.x + 4, Y.yard + U, -48.6], 3.6), N([203.6, Y.yard + U, -46.6], 3.4), N([209.6, Y.yard + U, -44.8], 3), N([215, Y.yard + U, -43.6], 3.6), N(HOLE[0], 3), ...HOLE.slice(1).map((p) => N(p, 3.8)), ...LANE.slice(1, 6).map((p) => N(p, 6))]);
}

/** Whoever comes down short of the lane runs on over the dune below the others. Nobody chooses it; without it the race takes him for lost, because the way through the air is 25 units above him. */
function dune(k: TrackKit): void { k.alt('dune', { from: 'leap', to: 'down', weight: 0 }, [N([LEAP[0], LEAP[1], LEAP[2]], 6, { air: true }), N([264, 36, 13], 5, { air: true }), N([256, 16, 29], 6, { air: true }), ...[37, 48, 59].map((z) => N([laneX(z), 13.3, z], 7)), ...LANE.slice(0, 6).map((p) => N(p, 7))]); }

/** The road through the canyon once the raft swims: the same one, only that much higher. Without it whoever rides home or is fetched would be taken along the bed, under the boards. */
function flood(k: TrackKit): void {
  const y = Y.bed + 0.9 + LIFT; k.alt('flood', { from: 'plunge', to: 'bank', when: 'final', instead: true, settle: 11 }, [N([DECK.x1 - 0.9, Y.deck, DECK.z], 7, { jump: 'hold' }), N([26, y, DECK.z], 7), ...RIVER.slice(2).map(([x, , z]) => N([x, y, z], 6.6)), N([81, -2.5, -1.6], 7)]);
}

/** `line`: where the telegraph wire hangs. */
export function ways(k: TrackKit, line = WIRE): void { tracks(k); corn(k); coach(k); wire(k, line); hole(k); dune(k); flood(k); }
