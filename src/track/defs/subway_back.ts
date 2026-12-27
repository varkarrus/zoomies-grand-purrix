// RETURN TICKET, the Backside of MIND THE CAT. Half past eleven, the way home from work: the same station, run from the other end.
// Files: this one (order of building, road, race things, routes), subway_back_kit.ts (night, signs that turn round), subway_back_up.ts (kick shaft, picture house, dive),
// subway_back_lost.ts (Lost Property), subway_back_trains.ts (line A goes our way, end of the line), subway_back_dress.ts (who is still up). Everything else is the front's, built by its files.
//
// The lap (heights are floors; +z up, +x to the LEFT):
//   ticket hall (y 40, start z 0, heading -z) - CLIMB 14: four kicks up between two ticket machines, because the stairs are tired - street (y 54), right into the PICTURE HOUSE, down the aisle,
//   through the screen, left behind it, out at the back into Tabby Road - DIVE of 40 down the fan's shaft - works corridor (y 14, heading -z) - straight on into LOST PROPERTY (new hall behind the wall
//   of the junction: left R 22, a belt over the tunnels, left R 22, y 24), out of the hatch, down the slide and the ramp - platform 2 (y 0, heading +z) - tunnel - Litter Square - tunnel, LEAP over the
//   hole (u 164..148) - platform 1 - CLIMB 40: the three escalators - U-turn left round the milk bar - turnstiles - finish.
// Side routes: tabby (the old road round the corner), pipes (a cable down the shaft and along the hot-water main), rats (SMALL PARCELS: a chute out of Lost Property to the rats' cable),
// roof (ROOF PARCELS: onto line A, which goes our way tonight, and up the golden handrail into the hall), nine (over the old carriage), wall (the Scratch Line backwards),
// steps (the escalator that still works). LAST LAP: line A drops its shutters: run through the last train home, from platform 2 to platform 1.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { along, BED, DECK, HALL, line, ROOF, STREET, uz, yawAt } from './subway_line.ts';
import * as F from './subway_far.ts';
import * as L from './subway_life.ts';
import * as S from './subway_places.ts';
import * as T from './subway_street.ts';
import { people } from './subway_people.ts';
import { escalatorHall, hall, kiosk } from './subway_hall.ts';
import { partsBin } from './subway_parts.ts';
import { litter, purrsCross, tunnels } from './subway_down.ts';
import { kneading, works } from './subway_deep.ts';
import { patrons, tabbyRoad } from './subway_up.ts';
import { play } from './subway_play.ts';
import { HOLE, onBand, scratchLine, scratchMats } from './subway_scratch.ts';
import { hatch, speedCamel, sphinx } from './subway_sphinx.ts';
import { customerService, ratTown } from './subway_nooks.ts';
import { LINES, mats, NAVY, RED } from './subway_look.ts';
import { unshade } from './subway.ts';
import { BackKit, NIGHT } from './subway_back_kit.ts';
import { cinema, cinemaPath, dive, KICK, machinesUp, PIT } from './subway_back_up.ts';
import { CHUTE, LEDGE, lost, LOST, sorted, YARD } from './subway_back_lost.ts';
import { HOME, lastTrain, terminus } from './subway_back_trains.ts';
import { dress } from './subway_back_dress.ts';

const back = (pts: V3[]): V3[] => [...pts].reverse();
const N = (p: V3, w: number, extra: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...extra });
const nodes = (pts: V3[], w: number, extra: Partial<RouteNode> = {}): RouteNode[] => pts.map((p) => N(p, w, extra));
/** The camel lies further up the road tonight, facing us. */
const HUMP = { u0: 240, u1: 229, h: 2.8 };
/** The U-turn round the milk bar, the way we run it. */
const BEND: V3[] = [150, 120, 90, 60, 30].map((d) => { const a = (d * Math.PI) / 180; return [-25 + 25 * Math.cos(a), HALL, 70 + 25 * Math.sin(a)]; });
/** Slalom through the works, and the old road to Tabby Road, both from the far end. */
const WORKS = back(F.slalom()), TABBY = back(T.streetPath());
/** The rats' cable, from their yard to the end of platform 1. */
const CABLE: V3[] = [[45, BED + 1.75, -410.8], [40, BED + 1.5, -410.6], ...back(S.CABLE()).slice(1)];
/** The golden handrail begins low over the roofs of line A tonight. */
const HANDRAIL: V3[] = [[-30.5, ROOF + 0.35, -88], [-30.5, 9.4, -76], [-30.6, 10.4, -62], ...back(S.HANDRAIL)];
/** Cable down the shaft and over the machines. */
const WIRE: V3[] = [[70.4, STREET + 0.35, PIT + 0.4], [70.6, 50.4, -252], [70.8, 41, -264], [70.6, 32.6, -277], [69, 27, -290], ...back(F.PIPES).slice(1, -1), [79.4, DECK + 2.6, -343], [79.2, DECK + 0.9, -352]];

/** The road through a tunnel, laid from the far end: follows the rails, so that its light stays under the lamps. */
function laneHome(k: TrackKit, u0: number, u1: number, start: number): void {
  const w = LINES[2].w, pts = back(along(u0, u1, 0, 0.09, 10)).map((p) => ({ p })), at = (s: number) => -S.mainOff(u1 - s); k.sweep(pts, (f) => [[at(f.s) - w, 0], [at(f.s) + w, 0]], { mat: 'road', solid: false, step: 2.5, uvAt: [128 - at(0), 160 + start - u1] });
  for (const q of [-1, 1]) k.sweep(pts, (f) => { const a = at(f.s) + q * w, b = a + q * 0.28; return q < 0 ? [[b, -0.02], [a, -0.02]] : [[a, -0.02], [b, -0.02]]; }, { mat: 'paint', tint: NAVY, solid: false, step: 2.5 });
}

function roads(k: BackKit): void {
  const X = F.KJ.rx, id = 3, CX = LOST.slide[0][0];
  S.lane(k, [[-50, HALL, 60.5], [-50, HALL, 70], ...BEND, [0, HALL, 70], [0, HALL, 56], [0, HALL, 0], [0, HALL, -47]], 7.5, { id: 0 });
  S.lane(k, [[0, STREET, KICK.a - 1.5], ...cinemaPath().slice(0, -1), [62.4, STREET, PIT + 1.6]], 7.2, { mat: 'tabby', color: RED, lift: 0.1 }); S.lane(k, TABBY.slice(2, -3), 6, { mat: 'tabby', color: RED, lift: 0.025 });
  S.lane(k, [[61.6, DECK, -288], [60, DECK, -302], ...WORKS.slice(1), [F.RX, DECK, -409]], 5.6, { id: 4 });
  S.lane(k, [[CX, DECK, -436], [X, DECK, F.KJ.ramp1]], 7, { id }); S.lane(k, [[X, DECK, F.KJ.ramp1], [X, 0, F.KJ.ramp0]], 7, { id, straight: true, lift: 0.09 }); S.lane(k, [[X, 0, -375.4], [X, 0, -358], [-13.5, 0, -336], [-12.3, 0, -322]], 7, { id });
  laneHome(k, 296, uz(-322), 296); S.lane(k, back(along(184, 296, S.mainOff, 0.06, 7)), 6, { mat: 'boards', solid: true, color: '#f2c230' }); laneHome(k, HOLE[1] + 0.2, 184, 118); laneHome(k, 118, HOLE[0] - 0.4, 118);
  S.lane(k, [[-48.4, 0, -119], [-49.6, 0, -92], [-50, 0, -60], [-50, 0, -14]], 6.6, { id: 1 });
  k.wedge(5, 1.5, 7, { mat: 'boards', at: [48.4, BED, -410.8], rot: -90 }); for (const s of [-1, 1]) k.wall(s < 0 ? [45, -412.3] : [59, -406.6], s < 0 ? [59, -415] : [45, -409.3], { mat: 'boards', y: BED - 0.1, h: 3.2, t: 0.5, surf: 'slick' }); /* a chute like the ones for cattle: it ends at the cable */ for (const [p, q] of [[[81, -419], [77, -411]], [[77, -411], [71, -406.8]], [[71, -406.8], [65, -405.6]], [[65, -405.6], [58.8, -406.6]]] as [number, number][][]) k.wall(p, q, { mat: 'boards', y: BED - 0.1, h: 3.2, t: 0.5, surf: 'slick' }); /* and round the foot of the heap, for those who come down it too fast */ k.rail(HANDRAIL, { mat: 'gloss', tint: '#ffb52e', r: 0.34, sides: 9 }); k.rail(CABLE, { mat: 'gloss', tint: '#ffb52e', r: 0.3, sides: 7 }); k.rail(WIRE, { mat: 'gloss', tint: '#ffb52e', r: 0.42, sides: 9 });
}

function course(k: BackKit): void {
  const RX = F.RX, X = F.KJ.rx, sy = STREET, on = (u: number, off = S.mainOff(u), y = 0.05, o = {}) => k.boostPad(line(u, off, y), yawAt(u) + 180, { w: 6, l: 8, ...o });
  k.boostPad([26, sy + 0.1, -123], 90, { w: 7, l: 8 }); k.boostPad([63.5, sy + 0.1, -186], 180, { w: 7, l: 8 }); k.boostPad([RX, DECK + 0.05, -416], 180, { w: 7, l: 8 }); on(316); on(178); k.boostPad([-50, 0.05, -34], 0, { w: 7, l: 8 });
  on(284, S.SQ.off - 1); k.boostPad([68.6, sy + 0.1, -229], 175, { w: 4.4, l: 7 }); k.boostPad([26, sy + 0.12, -189], 90, { w: 6, l: 8 }); k.boostPad([50.9, sy + 0.12, -192.1], 120, { w: 5, l: 7 }); k.boostPad([-10.2, sy + 0.05, -143], 180, { w: 6, l: 8 }); k.boostPad([66, BED + 0.07, -412.6], -103, { w: 5, l: 6 }); k.boostPad([86.33, 12.97, -476], 0, { w: 5, l: 6 }); k.boostPad([-52, 0.05, -102], 0, { w: 4.4, l: 7 }); k.boostPad([5.9, 18.95, -471.4], 0, { w: 5, l: 4.6 }); k.items([0, HALL, -18], 180, { count: 5, gap: 2.8 }); k.items([63, sy, -204], 180, { count: 5, gap: 2.8 }); k.items([X, DECK, -430], 0, { count: 5, gap: 2.8 }); k.items([-50, 0, -56], 0, { count: 5, gap: 2.6 }); k.items([S.ESC.x[0], S.escY(30), 30], 0, { count: 2, gap: 3 }); k.items(line(238, S.SQ.off, S.SQ.roof), yawAt(238) + 180, { count: 2, gap: 2.6 });
  k.kibble([[0, HALL + 5, KICK.a + 1.2], [0, HALL + 13, KICK.a + 1.6]], 4, 0); k.kibble([[8, sy, -118], [22, sy, -123], [38, sy, -123]], 4); k.kibble([[62.2, 48, -262], [62, 34, -274], [61.6, 20, -286]], 5, 0); k.kibble([WORKS[2], WORKS[4], WORKS[6]], 4);
  k.kibble([[40, 15, -492], [22, 18, -492], [6, 21, -492]], 4); k.kibble([[X, 11, -412], [X, 2, -382]], 4); k.kibble([line(168, S.mainOff(168), 1), line(156, S.mainOff(156), 4), line(143, S.mainOff(143), 1)], 4); k.kibble([[-50, S.escY(4), 4], [-50, S.escY(46), 46]], 5);
  k.kibble([WIRE[1], WIRE[4], WIRE[7]], 4, 1); k.kibble([CHUTE[1], CHUTE[3], CHUTE[5]], 3); k.kibble([YARD[0], YARD[2], YARD[4]], 3); k.kibble([LEDGE[1], LEDGE[3], [5.5, 12, -456]], 4); k.kibble([HANDRAIL[1], HANDRAIL[4], HANDRAIL[8], HANDRAIL[11]], 5, 1); k.kibble([[S.ESC.x[0], S.escY(6), 6], [S.ESC.x[0], S.escY(46), 46]], 4);
  k.flyover({ from: [10, 50, 26], to: [6, 62, -30], lookFrom: [0, 46, -50], lookTo: [0, 54, -70], dur: 3.4 }, { from: [92, 40, -404], to: [52, 34, -424], lookFrom: [60, 18, -470], lookTo: [-14, 18, -470], dur: 3.8 }, { from: [-58, 9, -96], to: [-40, 20, -30], lookFrom: [-44, 3, -40], lookTo: [-50, 34, 50], dur: 3.6 });
}

function routes(k: BackKit): void {
  const { a, gap, kicks } = KICK, A = a + 0.6, B = a + gap - 0.6, H = HALL, sy = STREET, RX = F.RX, X = F.KJ.rx, cp = cinemaPath(), C = LOST.slide[0][0], M = (u: number, y = 0): V3 => line(u, S.mainOff(u), y), E = S.ESC;
  k.main([
    // up between the machines
    N([0, H, 0], 10.6) /* wide enough for the lap to count for those who run along the wall of the hall */, N([0, H, -14], 8), N([0, H, -30], 8), N([0, H, a + 13.5], 7.6, { jump: 'hold', tag: 'kick' }), N([0, H + 2, A], 7.6, { climb: true }), N([0, H + kicks[0], A], 3.6, { jump: 'hold' }), ...kicks.slice(1).flatMap((y, i) => [N([0, H + y - 1.2, i % 2 ? A : B], 3.6, { climb: true }), N([0, H + y, i % 2 ? A : B], 3.6, { jump: 'hold' })]),
    // the picture house
    N([0, sy, -71], 8), N([0, sy, -84], 8), N([0, sy, -96], 7.5, { tag: 'street' }), ...nodes(cp.slice(1, 5), 7.2), N(cp[5], 7, { tag: 'aisle' }), ...nodes(cp.slice(6, -1), 7), N([62.6, sy, -222], 7.6, { tag: 'edge' }), N([62.4, sy, PIT + 1.5], 7, { air: true }),
    // the dive, the works
    N([62, 40, -266], 7, { air: true }), N([61.4, DECK, -290], 7), N([60, DECK, -302], 7, { tag: 'fan' }), ...nodes(WORKS.slice(1, 6), 7), N(WORKS[6], 7, { tag: 'slalom' }), ...nodes(WORKS.slice(7, -1), 7), N([RX, DECK, -399], 7), N([RX, DECK, -425], 7.2), N([RX, DECK, -452], 7.2, { tag: 'desk' }),
    // Lost Property
    ...nodes(LOST.in.slice(0, -2), 7), N(LOST.in[4], 7, { tag: 'counter' }), N(LOST.in[5], 7), ...nodes(LOST.belt, 7), N(LOST.out[0], 7), ...nodes(LOST.out.slice(1), 7), N([C, 19, F.KJ.z1 + 17], 6.6), N([C, DECK, -434], 7), N([X, DECK, F.KJ.ramp1], 8), N([X, 7, -399], 8), N([X, 0, F.KJ.ramp0 + 1], 8, { tag: 'platform2' }),
    // platform 2, tunnel, Litter Square, the hole
    N([X + 1, 0, -355], 8, { tag: 'board' }), N([-13.5, 0, -336], 7.5), ...nodes(back(along(306, uz(-322), S.mainOff, 0, 12)), 6), N(M(296), 6.3, { tag: 'sand' }), ...nodes(back(along(250, 287, S.mainOff, 0, 11)), 6.3), N(M(HUMP.u0), 6), N(M(HUMP.u1 + 1.2, HUMP.h - 0.3), 5.2, { jump: 'tap' }), ...nodes([213, 204, 195].map((u) => M(u)), 6.3), N(M(186), 6.3, { tag: 'sandEnd' }), N(M(177), 6), N(M(HOLE[1] + 2.5), 5.6, { jump: 'hold' }), N(M(HOLE[0] - 10), 6), N(M(126), 6),
    // platform 1, the escalators, round the milk bar
    N([-48.4, 0, -119], 6.4), N([-49, 0, -98], 7.5, { tag: 'platform1' }), N([-50, 0, -76], 8), N([-50, 0, -52], 8, { tag: 'alight' }), N([-50, 0, -30], 8, { tag: 'foot' }), N([-50, 0, -16], 4), ...[-9, 6, 22, 38, 52].map((z) => N([-50, S.escY(z), z], 3.6)), N([-50, H, 60.5], 5), N([-50, H, 70], 9, { tag: 'top' }), ...nodes(BEND, 8.5), N([0, H, 70], 8), N([0, H, 56], 8), N([0, H, 42], 8), N([0, H, 22], 8),
  ]);

  // the old road: round the corner of Tabby Road, as everybody came this morning
  k.alt('tabby', { from: 'street', to: 'edge', weight: 0.35, skill: 0.1 }, nodes(TABBY.slice(2, -3), 6.6));
  // cable down the shaft and along the main
  k.alt('pipes', { from: 'edge', to: 'slalom', weight: 0.35, skill: 0.3 }, [N([68, sy, -230], 4), N([70.3, sy, PIT + 4], 1.8), ...nodes(WIRE.slice(0, -1), 1, { rail: true }), N(WIRE[WIRE.length - 1], 1, { air: true }), N([77.4, DECK, -362], 4)]);
  // small parcels
  k.alt('rats', { from: 'desk', to: 'alight', weight: 0.25, skill: 0.3 }, [...nodes(CHUTE, 3.4), ...nodes(YARD.slice(0, -1), 2.8), N([51, BED + 0.4, -410.8], 2.4), N([46.4, BED + 1.2, -410.8], 1.4), ...nodes(CABLE.slice(0, -1), 1, { rail: true }), N(CABLE[CABLE.length - 1], 1, { air: true }), N([-43, 0, -76], 4)]);
  // roof parcels: line A, the golden handrail, straight up into the hall
  k.alt('roof', { from: 'counter', to: 'top', weight: 0.25, skill: 0.35 }, [N(LOST.in[5], 6), N([33, LOST.belt[0][1] - 0.5, -491.6], 6), ...nodes(LEDGE.slice(0, -1), 3.4), N(LEDGE[4], 3.2, { air: true }), N([5.5, ROOF, -447], 3.2), ...nodes(back(along(104, uz(-430), 0, ROOF, 13)), 3), N([-30.5, ROOF, -92], 1.6, { jump: 'tap' }), ...nodes(HANDRAIL.slice(0, -1), 1, { rail: true }), N(HANDRAIL[HANDRAIL.length - 1], 1, { air: true }), N([-54.4, H, 65], 4)]);
  // over number nine, from its blunt end
  const o = S.SQ.off, top = S.SQ.roof; k.alt('nine', { from: 'sand', to: 'sandEnd', weight: 0.4, skill: 0.2 }, [N(line(284, o - 1), 4), N(line(270.5, o), 3.6, { jump: 'hold' }), N(line(256.5, o, top), 3.4), N(line(240, o, top), 3.6), N(line(224, o, top), 3.4), N(line(203, o - 0.4), 3.8), N(line(194, o - 0.8), 4)]);
  // the Scratch Line from its other end
  k.alt('wall', { from: 'sandEnd', to: 'platform1', weight: 0.3, skill: 0.25 }, [N(line(181, -22.4), 2.4, { jump: 'tap' }), N(onBand(172, 2.4), 1.6, { wall: 'R' }), ...[160, 148, 136].map((u) => N(onBand(u, 3.4), 1.6, { wall: 'R' })), N(onBand(125, 3.6), 1.6, { wall: 'R', jump: 'hold' }), N([-50.6, 0, -100], 5)]);
  // the escalator that still works
  k.alt('steps', { from: 'foot', to: 'top', weight: 0.4 }, [N([-58, 0, -18], 3), ...[-6, 10, 28, 46].map((z) => N([E.x[0], S.escY(z), z], 3)), N([E.x[0], H, 62], 3)]);
  // the last train home
  const u2 = uz(-338); k.alt('train', { from: 'board', to: 'alight', when: 'final', settle: HOME.open[1], weight: 0.65 }, [N([-7, 0, -346], 4), N(line(u2, -4.2), 3, { air: true }), N(line(u2 - 12, -0.7), 2.8), ...nodes(back(along(90, u2 - 26, -0.7, 0, 13)), 2.8), N(line(79, -2.6), 2.8), N([-38.5, 0, -68], 3, { air: true }), N([-44, 0, -60], 4)]);
}

export const track: TrackDef = {
  info: INFO['subway-b'],
  build() {
    const k = new BackKit(INFO['subway-b'], NIGHT), box = k.box.bind(k); mats(k); scratchMats(k);
    k.box = (w, h, d, o) => (o.round && o.round < 0.4 ? k.add(G.roundBox(w, h, d, o.round, 1), o) : box(w, h, d, o)); // as on the front: small round corners in one step
    people(k); partsBin(k); k.prop('sleeper', () => k.box(11, 0.35, 1.5, { mat: 'wood', at: [0, 0, 0], tint: '#8f86a0' }));
    S.ticketHall(k); hall(k); S.turnstiles(k, 42); S.bend(k); kiosk(k); escalatorHall(k); S.escalators(k); S.bigHall(k); S.tunnel(k, 118, S.SQ.u0, [-25, -11], HOLE, true); S.litterSquare(k); S.tunnel(k, S.SQ.u1, uz(F.KJ.z0), [-27, -11]); S.canyon(k);
    purrsCross(k); tunnels(k, [118, S.SQ.u0, -25], [S.SQ.u1, uz(F.KJ.z0), -27], HOLE); litter(k); L.ratRace(k, CABLE); L.furniture(k); L.posters(k); L.scoop(k); L.piano(k); L.numberNine(k); L.audience(k);
    F.junction(k, true); F.corridor(k, PIT, false); F.machines(k, false); S.block(k, F.RX + 8.5, F.COR.x1 - 0.05, DECK - 1.45, DECK, F.COR.z0, F.CLIMB.z, { mat: 'grate' }); // the rats have closed their climb: down there it is somebody else's way tonight
    T.city(k, { pit: PIT, stairs: false }); T.street(k, false); T.stationFront(k); patrons(k); tabbyRoad(k, true); kneading(k, [[-28.4, -9.6], [-1, 11.2], [55.4, 74.6]]); works(k); play(k); customerService(k); ratTown(k); scratchLine(k);
    k.still(() => { sphinx(k); hatch(k); }); speedCamel(k, HUMP);
    machinesUp(k); cinema(k); dive(k); lost(k); sorted(k); lastTrain(k); terminus(k); roads(k); dress(k);
    k.start([0, HALL, 0], 180, { width: 12 }); course(k); routes(k);
    return unshade(k.killBelow(-22).finish());
  },
};
