// THE TAIL END, part 4: the other ways. Up the garland, down the hay and through the corn, over the king's coach, beside the rails, up the telegraph wire, and on the last lap in at the mouse's front door.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { COACH } from './west_ways.ts';
import { BOOT, COACH_ROAD, CORN, DECK, FIELDS, HOLE, RANCH_ROAD, RIVER, SHELF, STATION, street, TRACKS, U, WALL, Y } from './west_plan.ts';
import { BOARDS, EDGE, GARLAND, LINE, N, riser, sandy, stair, topOf, TROUSERS, TUNNEL } from './west_back_plan.ts';

const rail = (points: V3[]): RouteNode[] => points.map((p) => N(p, 2, { rail: true })), rev = <T>(a: readonly T[]): T[] => [...a].reverse();

function garland(k: TrackKit): void {
  const e = GARLAND[GARLAND.length - 1], end = BOARDS[BOARDS.length - 1]; k.alt('garland', { from: 'dune', to: 'roof', weight: 0.35, skill: 0.5 }, [...BOARDS.slice(0, -1).map((p) => N(p, 3)), N(end, 1.6, { air: true }) /* off the end of the boards, and there is the line */, ...rail(GARLAND.slice(1, -1)), N(e, 2, { air: true })]);
}

/** Not a choice either: the right-hand half of the books, for whoever drops off the garland. He runs straight on from where he lands, and is not sent slantwise along the next spine. */
function under(k: TrackKit): void {
  const n: RouteNode[] = [N(stair(7.2, 13, -4), 4, { jump: 'hold' }), N(stair(14.3, 17.4, -4.4), 4, { climb: true }), N(stair(18.4, topOf(0), -7), 4.4)];
  for (const [i, side, w] of [[1, -11.4, 4.4], [2, -8.8, 4.4], [3, -4.6, 2.8]] as const) { const s = riser(i), y = topOf(i - 1); n.push(N(stair(s - 7.8, y, side), w, { jump: 'hold' }), N(stair(s - 0.7, y + 4.2, side), w, { climb: true })); if (i < 3) n.push(N(stair(s + 3, topOf(i), side), w)); }
  k.alt('under', { from: 'books', to: 'roof', weight: 0 }, n);
}

/** Straight on at the foot of the tiles: down the wall of hay, along the ledge, and into the corn, which is still not a short cut. */
function ledge(k: TrackKit): void {
  const down: RouteNode[] = [N([229, 46.45, -54], 6), N([206, 38.06, -54], 6), N([198, 38.06, -54], 6), N([WALL.x + 0.4, 38.06, -54], 6, { air: true }), N([171, 24, -53.4], 6), N([160, 21, -47], 6)], road = rev(RANCH_ROAD).filter((p) => p[2] > -36).map((p) => N(p, 6.4));
  k.alt('corn', { from: 'tiles', to: 'bank', weight: 0.3, skill: 0.3 }, [...down, ...road.filter((n) => n.p[2] < 20), ...rev(CORN).slice(1).map((p) => N(p, 4.4))]);
  k.alt('ledge', { from: 'tiles', to: 'apex', weight: 0 }, [...down, ...road, ...rev(FIELDS.filter((p) => p[2] > 43 && p[0] > 119)).map((p) => N(p, 7))]);
}

/** Off the western edge instead of the southern one: shorter, and the lane one has to come down in is as wide as three cats. */
function county(k: TrackKit): void {
  const e = EDGE[EDGE.length - 1], to = CORN[6], air = (t: number, y: number): RouteNode => N([e[0] + (to[0] - e[0]) * t, y, e[2] + (to[2] - e[2]) * t], 5, { air: true });
  k.alt('county', { from: 'edge', to: 'bank', weight: 0.22, skill: 0.6 }, [...EDGE.slice(0, -1).map((p) => N(p, 3.6)), N(e, 3.6, { jump: 'glide' }), air(0.35, 37), air(0.65, 28), N(to, 6), ...rev(CORN).slice(4).map((p) => N(p, 4.4))]);
}

function coach(k: TrackKit): void {
  const { back, front, roof, z } = COACH, y = SHELF, road = rev(COACH_ROAD);
  k.wedge(7, roof, 12, { mat: 'planks', at: [front + 6, y, z], rot: -90 });
  k.road(COACH_ROAD.slice(0, -2).map(([a, b, c]) => ({ p: [a, b + 0.14, c] as V3, w: 4.9 })), { mat: 'cover', tint: '#d8483a', thick: 0.5 }); // a carpet, for the king
  // at the end of the shelf his luggage, piled up as high as the deck
  k.box(2.2, Y.deck - 0.02 - y + 0.4, 9.4, { mat: 'hay', at: [DECK.x1 + 1.1, y - 0.4, -76] });
  k.alt('coach', { from: 'corn', to: 'plank', weight: 0.35, skill: 0.35 }, [...road.slice(1, 11).map((p) => N(p, 4)), N([front + 12.5, y + U, z], 3.6), N([front - 1, y + roof, z], 3), N([back + 1.4, y + roof, z], 3), N([back - 11.4, y + 0.4, z - 0.6], 3.6), N([DECK.x1 + 9.5, y + U, z - 1.6], 3.6, { jump: 'hold' }), N([DECK.x1 + 2.8, y + 3.6, z - 2.6], 3.2, { climb: true }), N([DECK.x1 - 3, Y.deck, -76], 3.6), N([DECK.x1 - 14, Y.deck, -83], 4)]);
}

function tracks(k: TrackKit): void { k.alt('tracks', { from: 'deck', to: 'street', weight: 0.14, skill: 0 }, [N([-15, Y.deck, -81.6], 4), N([-23, 9.4, -75.4], 4), ...rev(TRACKS.slice(1, -2)).map((p) => N(p, 4.2))]); }

function wire(k: TrackKit): void {
  const P = (s: number, y: number, side: number): V3 => { const q = street(s, side).at; return [q[0], y, q[2]]; };
  k.alt('wire', { from: 'train', to: 'mill', weight: 0.35, skill: 0.5 }, [N([STATION.x + 2.8, Y.wagon, 3], 2.6, { jump: 'hold' }), ...rail(rev(LINE).slice(1, -1)), N(LINE[0], 2, { air: true }), N(P(BOOT.s + 1, BOOT.rim, BOOT.side), 2.4, { slow: 0.7 }), N(P(BOOT.s - 4.4, BOOT.rim, BOOT.side - 1), 2.4, { jump: 'hold' }), N(P(28, U, 2), 6)]);
}

/** Last lap: there never was an ogre. In at the hole down on the dune, up through the rock, and out at his front door, past the lion and his roof. */
function hole(k: TrackKit): void {
  k.alt('mouse', { from: 'dune', to: 'over', when: 'final', settle: 4, weight: 0.45, skill: 0.1 }, [N(sandy(-8, 3.6), 5), N(sandy(4, 6.6), 4), ...TUNNEL.slice(0, 3).map((p) => N(p, 3.4)), ...rev(HOLE.slice(1, 9)).map((p) => N(p, 3.8)), N(HOLE[0], 3), N([212.6, Y.yard + U, -38.6], 4), N([205, Y.yard + U, -31], 5)]);
}

/** The road through the canyon once the river has run off: down on its bed, where there are pads nobody could have known about, and up a longer pair of trousers. */
function bed(k: TrackKit): void {
  const y = Y.bed + 0.9; k.alt('bed', { from: 'bank', to: 'deck', when: 'final', instead: true, settle: 12 }, [N([81, -2.4, 0], 7), N([81, -5.8, -15], 6.4), N([81, y, -30], 6.4), ...rev(RIVER.slice(1, -1)).filter((p) => p[0] > 30).map(([x, , z]) => N([x, y, z], 6.6)), N([TROUSERS.x + 9, y, DECK.z], 6.4, { jump: 'hold' }), N([TROUSERS.x + 0.7, y + 4.2, DECK.z], 6, { climb: true })]);
}

export function ways(k: TrackKit): void { garland(k); ledge(k); county(k); coach(k); tracks(k); wire(k); hole(k); bed(k); under(k); }
