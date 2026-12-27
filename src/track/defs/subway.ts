// MIND THE CAT. Rush hour under the city; 4 units per metre. Railway and trains: subway_line.ts. Places: subway_places.ts (first half), subway_far.ts (junction, works, fan),
// subway_street.ts (above ground), subway_life.ts (everybody and everything that makes it rush hour). Dressing: subway_look.ts (colours, materials), subway_people.ts, subway_parts.ts,
// subway_hall.ts, subway_down.ts (platform 1, tunnel, Litter Square), subway_deep.ts (junction, works, fan), subway_up.ts (street), subway_play.ts (what falls over), subway_rush.ts (last lap), subway_nooks.ts,
// subway_scratch.ts (walls to run along), subway_sphinx.ts (sphinx, corridor, camel).
//
// The lap, 1287 units (heights are floors; seen from above with +z up, +x is to the LEFT):
//   ticket hall 'Purrs Cross' (y 40, start z 0 heading +z, turnstiles z 42) - U-turn right round the kiosk (R 25) - three escalators down (z 60..-10, y 40..0, heading -z)
//   - platform 1 (z -10..-118) - tunnel walkway, the line bends right (R 150), LEAP where the floor is missing (u 148..164) - 'Litter Square', the ghost station full of litter
//   (u 184..296, the road swings round old number nine and over a camel) - tunnel - 'Kneading Junction' (platform 2 from z -322, ramp up to y 14, bridge at z -445 with THE GAP
//   over the express, R 20 and R 22) - works corridor (y 14, x 65, heading +z, slalom round boiler and pump) - the fan (z -291) blows cats up 40 units and out of a pavement
//   grating - Tabby Road (y 54, right R 23, left R 25) - LEAP down the stairs (z -90..-52) - ticket hall.
// Beside, over and under it run line A (open carriages, floor y 0, roof y 8.4) and, 18 to its right, line B (the express, closed). Side routes, with how hard they are to find
// (1 = nearly every cat, 3 = ask a rat) and what they save against the road at 150 cc; at 50 and 200 cc all of them still pay:
//   roof (2, 2.5 s)     the golden handrail throws you onto line A, leap across to line B, hop the brushes, into The Tube, out in the works
//   canyon (2, 1.3 s)   a tap to the right off line A's roof instead: the walkway between two moving trains, three drifts to hop, on with the rats
//   carriage (1, 1.2 s) step aboard at platform 1, run through, step off at platform 2
//   ginger (1, 1.2 s)   stay on line A's roof instead of leaping, and hop off to the left where the ramp of the junction is as high as the train
//   missed (3, 1.4 s)   stay on: you are sorted, and handed out again by Lost Property, past the clock and over the gap
//   ratrun (3, 1.6 s)   the slope at the platform's end, a cable along the track bed and under line A, the rats' station, up the sisal
//   scratch (1, 1.0 s)  the Scratch Line: run along the wall where the floor ends, kick off, onto number nine        card (1, 0.4 s) the same along a scratch card, and down the stairs
//   dune (1, 0.9 s)     straight over number nine.   pipes (2, 0.4 s) over the machines, through the fan's upper half.   bus (2, 0.3 s) over the replacement bus, in through the fanlight
// LAST LAP: rush hour proper. Both lines speed up by half, every board turns over (DELAYS (CAT ON LINE)), late commuters run, the Calico Line opens behind the bridge, number nine
// is back in service, and the sphinx opens its eyes and its door: sphinx (1, 0.9 s), a painted corridor under the sand to platform 2.
import type { GeoData, InstancedProp, MeshPart, RouteNode, TrackData, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import * as G from '../geo.ts';
import { TrackKit } from '../kit.ts';
import { along, BED, CANYON, DECK, HALL, line, ROOF, STREET, TB, trains, uz, yawAt } from './subway_line.ts';
import * as F from './subway_far.ts';
import * as L from './subway_life.ts';
import * as S from './subway_places.ts';
import * as T from './subway_street.ts';
import { people } from './subway_people.ts';
import { escalatorHall, hall, kiosk } from './subway_hall.ts';
import { partsBin } from './subway_parts.ts';
import { litter, purrsCross, tunnels } from './subway_down.ts';
import { kneading, shaft, works } from './subway_deep.ts';
import { busBody, patrons, portal, tabbyRoad } from './subway_up.ts';
import { play } from './subway_play.ts';
import { rush } from './subway_rush.ts';
import { CARD, HOLE, onBand, scratchCard, scratchLine, scratchMats } from './subway_scratch.ts';
import { hatch, HUMP, PASSAGE, sph, speedCamel, sphinx } from './subway_sphinx.ts';
import { chalk, customerService, ratTown, thresholds, fanClub, oneByOne } from './subway_nooks.ts';
import { mats, RED, STYLE } from './subway_look.ts';

/** The bands of road surface: warm terrazzo indoors, boards over the sand, light flagstones in the street. */
function roads(k: TrackKit): void {
  const turn: V3[] = [[0, HALL, 56], [0, HALL, 70], ...[30, 60, 90, 120, 150].map((d): V3 => { const a = (d * Math.PI) / 180; return [-25 + 25 * Math.cos(a), HALL, 70 + 25 * Math.sin(a)]; }), [-50, HALL, 70], [-50, HALL, 60.5]];
  S.lane(k, [[0, HALL, -50], [0, HALL, 0], ...turn], 7.5, { id: 0 }); S.lane(k, [[-50, 0, -14], [-50, 0, -60], [-49.6, 0, -92], [-48.4, 0, -119]], 6.6, { id: 1 });
  S.laneAlong(k, 118, HOLE[0] - 0.2, S.mainOff, 118); S.laneAlong(k, HOLE[1] + 0.4, 184, S.mainOff, 118); S.lane(k, along(184, 296, S.mainOff, 0.06, 7), 6, { mat: 'boards', solid: true, color: '#f2c230' }); S.laneAlong(k, 296, uz(-322), S.mainOff, 296);
  const X = F.KJ.rx, B = F.bridge(), id = 3; S.lane(k, [[-12.3, 0, -322], [-13.5, 0, -336], [X, 0, -358], [X, 0, -375.4]], 7, { id }); S.lane(k, [[X, 0, F.KJ.ramp0], [X, DECK, F.KJ.ramp1]], 7, { id, straight: true, lift: 0.09 }); S.lane(k, B.a, 7, { id }); S.lane(k, B.b.slice(0, -1), 7, { id });
  S.lane(k, [[F.RX, DECK, -411], ...F.slalom().map(([x, y, z]): V3 => [x - (z > -385 && z < -365 ? (z < -375 ? 2.4 : 1) : z === -389 ? 1.2 : 0), y, z]), [F.RX, DECK, -297]], 5.6, { id: 4 }); S.lane(k, T.streetPath(), 7.2, { mat: 'tabby', color: RED });
}

/** Boost pads, item boxes, kibble: what the racing hangs on. */
function course(k: TrackKit): void {
  const RX = F.RX, onRoad = (u: number, power?: number) => k.boostPad(line(u, S.mainOff(u), 0.05), yawAt(u), { w: 6, l: 8, power }), o = S.SQ.off;
  onRoad(134); onRoad(306); k.boostPad([F.KJ.rx, 0.05, -368], 180, { w: 7, l: 8 }); k.boostPad([-10, STREET + 0.05, -152], 0, { w: 6, l: 8 }); // main
  k.boostPad(line(198, o, 0.06), yawAt(198), { w: 6, l: 7 }); k.boostPad(line(236, o, S.SQ.roof + 0.03), yawAt(236), { w: 6, l: 8 }); // dune
  k.boostPad([-52.7, 0.06, -105.5], 180, { w: 3.8, l: 7 }); k.boostPad([-14.7, STREET + 0.06, -156.5], 0, { w: 3.6, l: 7 }); // the two walls
  k.boostPad([45, BED + 0.06, -411], 90, { w: 5, l: 7, power: 0.8 }); // the rats
  k.boostPad([T.BUS.x + 0.15, STREET + 2.98, T.BUS.taxi - 12.2], [-18.5, -1, 0], { w: 5.6, l: 8 }); /* the planks run up a little askew */ k.boostPad([T.BUS.x, STREET + T.BUS.h + 0.07, T.BUS.z0 + 20], 0, { w: 6, l: 9, power: 2.4 }); // bus
  // item boxes: four rows everybody passes, and a few for those who look elsewhere
  k.items([-50, HALL, 66], 180, { count: 6, gap: 3 }); k.items(line(197, S.mainOff(197)), yawAt(197), { count: 4, gap: 2.8 }); k.items([RX, DECK, -404], 0, { count: 5, gap: 2.8 }); k.items([50, STREET, -192], -72, { count: 5, gap: 2.8 });
  k.items([S.ESC.x[0], S.escY(28), 28], 180, { count: 2, gap: 3 }); k.items([58, BED, -411.2], 90, { count: 2, gap: 2.8 }); k.items([T.BUS.x, STREET + T.BUS.h, T.BUS.z1 - 7], 0, { count: 1 });
  // kibble marks the ways that are not the road; the road gets its share early, so that nobody starts hungry
  k.kibble([[-50, S.escY(46), 46], [-50, S.escY(14), 14]], 5); k.kibble([[-52, 0, -56], [-49, 0, -72], [-50.5, 0, -92]], 5);
  const H = S.HANDRAIL, C = S.CABLE(), b = T.BUS, sy = STREET, at = (o: number, dy = 0) => (u: number): V3 => line(u, o, dy);
  k.kibble([[-49.5, HALL, 83], [-53, HALL, 76], [-54.5, HALL, 68.5]], 3); k.kibble([H[2], H[4], H[6], H[8]], 5, 1); // up onto the handrail
  k.kibble([[S.ESC.x[0], S.escY(44), 44], [S.ESC.x[0], S.escY(12), 12]], 4); // against the stream
  k.kibble([[-46, 0, -31], [-43, 0, -40], [-39.4, 0, -49]], 4); k.kibble([[-45.2, 0, -81], [-41, 0, -90], C[0], C[2]], 4); // aboard; down to the rats
  k.kibble([at(S.SQ.off)(206), at(S.SQ.off, S.SQ.roof)(223), at(S.SQ.off, S.SQ.roof)(246)], 4); k.kibble([[13.5, DECK + 1.5, F.KJ.zb], [21, DECK + 4.6, F.KJ.zb], [29.5, DECK + 3.6, F.KJ.zb], [36, DECK, F.KJ.zb]], 4); // the old carriage; the gap
  k.kibble([onBand(132, 3.2, 0.9), onBand(150, 3.8, 0.9), onBand(170, 3.8, 0.9)], 5, 0); k.kibble([[CARD.x + 1.3, sy + 3, -138], [CARD.x + 1.3, sy + 3.6, -114]], 4, 0); // along the walls
  for (const u of S.DRIFTS) k.kibble([at(CANYON, 1.1)(u - 5), at(CANYON, 2.2)(u), at(CANYON, 1.1)(u + 5)], 3, 0.6);
  k.kibble([[RX + 12.4, DECK, -365], [RX + 14.4, DECK + 1.6, -355], [RX + 14.4, DECK + 3.4, -348]], 3); k.kibble([F.PIPES[2], F.PIPES[4], F.PIPES[6]], 3, 1.2); // the hot-water main
  k.kibble([[8.6, sy, -180.4], [4.6, sy, -170.5], [b.x, sy + 2.6, b.taxi - 12.5]], 3); k.kibble([[b.x, sy + 13.2, b.z1 - 2], [b.x - 1.6, sy + 15, b.z1 + 16], [b.x - 3, sy + 12.4, b.z1 + 38]], 4); // the replacement bus, and out through the fanlight
  // before the race: into the mouth of the thing, over the junction, and home along Tabby Road
  k.flyover({ from: [-57, 46, 49], to: [-46, 7.6, -17], lookFrom: [-42, 35, -15], lookTo: [-34, 6, -120], dur: 3.6 }, { from: [-15, 24, -331], to: [2, 33, -414], lookFrom: [14, 22, -452], lookTo: [44, 21, -450], dur: 3.6 }, { from: [36, 72, -205], to: [-11.5, 61, -130], lookFrom: [4, 56, -160], lookTo: [0, 60.5, -52], dur: 3.8 });
}

/** Height of the ramp of the junction. It climbs past the roofs of the trains. */
const RAMP = (z: number): number => (DECK * (F.KJ.ramp0 - z)) / (F.KJ.ramp0 - F.KJ.ramp1);
const N = (p: V3, w: number, extra: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...extra });
const nodes = (pts: V3[], w: number, extra: Partial<RouteNode> = {}): RouteNode[] => pts.map((p) => N(p, w, extra));

function routes(k: TrackKit): void {
  // ---- main
  const bend: V3[] = [30, 60, 90, 120, 150].map((d) => { const a = (d * Math.PI) / 180; return [-25 + 25 * Math.cos(a), HALL, 70 + 25 * Math.sin(a)]; });
  const st = T.streetPath(), sl = F.slalom(), B = F.bridge(), X = F.KJ.rx, zb = F.KJ.zb, RX = F.RX;
  k.main([
    // Purrs Cross
    N([0, HALL, 0], 8), N([0, HALL, 20], 8), N([0, HALL, 42], 8), N([0, HALL, 58], 8), N([0, HALL, 70], 8), ...nodes(bend.slice(0, 3), 8.5), N(bend[3], 8.5, { tag: 'turn' }), N(bend[4], 8.5), N([-50, HALL, 70], 9, { tag: 'top' }),
    // escalators, platform 1
    N([-50, HALL, 60], 11.5), N([-50, S.escY(50), 50], 12), N([-50, S.escY(35), 35], 12), N([-50, S.escY(15), 15], 12), N([-50, S.escY(0), 0], 12), N([-50, 0, -10], 11), N([-50, 0, -22], 9, { tag: 'platform' }), N([-50, 0, -45], 8), N([-50, 0, -70], 8, { tag: 'end' }), N([-49, 0, -95], 7.5, { tag: 'dark' }), N(line(118, -17.75), 6),
    // tunnel, Litter Square, tunnel
    N(line(132, S.mainOff(132)), 6), N(line(HOLE[0] - 2.5, S.mainOff(145)), 5.6, { jump: 'hold' }), N(line(HOLE[1] + 9, S.mainOff(173)), 6), N(line(187, S.mainOff(187)), 6.3, { tag: 'sand' }), ...nodes(along(197, 246, S.mainOff, 0, 10), 6.5), N(line(HUMP.u0, S.mainOff(HUMP.u0)), 6), N(line(HUMP.u1 - 1.2, S.mainOff(HUMP.u1 - 1), HUMP.h - 0.3), 5.2, { jump: 'tap' }), N(line(289, S.mainOff(289)), 6.3), N(line(296, S.mainOff(296)), 6.3, { tag: 'sandEnd' }), ...nodes(along(306, uz(-322), S.mainOff, 0, 12), 6),
    // Kneading Junction, the gap
    N([-13.5, 0, -336], 7.5), N([X + 1, 0, -355], 8, { tag: 'alight' }), N([X, 0, F.KJ.ramp0], 8), N([X, 5.85, -395], 8), N([X, 11.7, -415], 8, { tag: 'ramp' }), ...nodes(B.a.slice(1, -2), 8), N([F.KJ.gap[0] - 2.5, DECK, zb], 7.5, { jump: 'hold', tag: 'gap' }), N([39, DECK, zb], 8), ...nodes(B.b.slice(3, 7), 8), N(B.b[7], 8, { tag: 'office' }),
    // the works
    N(sl[0], 7.5), N(sl[1], 7.5, { tag: 'tubeEnd' }), N(sl[2], 7.5, { tag: 'slalom' }), N(sl[3], 7), N(sl[4], 7, { tag: 'corridor' }), ...nodes(sl.slice(5, 9), 7), N(sl[9], 7.5, { tag: 'fan' }), N([RX, DECK, -297], 7, { air: true }), ...F.FAN.path.slice(0, -1).map((p) => N(p, 4, { air: true })),
    // Tabby Road and back down
    ...nodes(st.slice(0, 8), 8), N(st[8], 8, { tag: 'busStop' }), ...nodes(st.slice(9, 14), 7.5), N(st[14], 7.5, { tag: 'card' }), ...nodes(st.slice(15, -1), 6.3), N([-4, STREET, T.STAIRS.z0 - 0.8], 6, { jump: 'hold' }), N([-0.4, HALL, -46], 7.5), N([0, HALL, -28], 8, { tag: 'home' }), N([0, HALL, -14], 8),
  ]);

  // ---- the roof: golden handrail, line A, leap to line B, The Tube
  const uT = uz(-394), H = S.HANDRAIL, rail = [N([-47.5, HALL, 85.5], 4), N([-53, HALL, 76], 3), N([-54.5, HALL, 65.5], 1.6, { jump: 'tap' }), N([-54.5, H[0][1], 57.4], 1, { rail: true }), ...nodes(H.slice(1, -1), 1, { rail: true }), N(H[H.length - 1], 1, { air: true })];
  k.alt('roof', { from: 'turn', to: 'corridor', weight: 0.2, skill: 0.4 }, [...rail,
    N(line(60, -0.15, ROOF), 3), N(line(74, 0, ROOF), 3), N(line(85, 0.7, ROOF), 3), N(line(97, 2.8, ROOF), 3, { jump: 'hold' }), N(line(131, TB - 2, ROOF), 3.2), N(line(150, TB, ROOF), 2.9), ...L.HOP.flatMap((u, i) => [N(line(u - 32, TB, ROOF), 2.9), N(line(u - 13, TB, ROOF), 2.9, { jump: 'tap' }), N(line(u + 4.5, TB, ROOF), 2.9), N(line(u + 18, TB, ROOF), 2.9), ...(i === 1 ? [N(line(u + 38, TB, ROOF), 2.9)] : [])]), N(line(uT - 14, TB, ROOF), 2.9), N(line(uT, TB, ROOF), 2.5, { air: true }), ...F.TUBE.path.slice(0, -1).map((p) => N(p, 2, { air: true })), N([RX + 2.4, DECK, -388], 5), N([RX + 6.4, DECK, -377], 6)]);

  // ---- through the open carriages of line A
  const u2 = uz(-331);
  k.alt('carriage', { from: 'platform', to: 'alight', weight: 0.5 }, [N([-44, 0, -36], 3.5), N([-38.5, 0, -50], 3, { air: true }), N(line(64, -2.5), 2.8), N(line(76, -0.5), 2.8), ...nodes(along(88, u2 - 16, -0.5, 0, 13), 2.8), N(line(u2, -4), 2.6), N([-7, 0, -344], 4)]);

  // ---- you missed your stop: stay on, and be handed out again at Lost Property
  k.alt('missed', { from: 'platform', to: 'office', weight: 0.2, skill: 0.1 }, [N([-44, 0, -36], 3.5), N([-38.5, 0, -50], 3, { air: true }), N(line(64, -2.5), 2.8), N(line(76, -0.5), 2.8), ...nodes(along(88, uz(-464), -0.4, 0, 13), 2.8), N(line(uz(-476), 0), 2.8, { air: true }), ...L.MISSED.path.slice(1, -1).map((p) => N(p, 2.5, { air: true })), N(L.MISSED.path[L.MISSED.path.length - 1], 6)]);

  // ---- the rats' run: down to the track bed, along the cable, under both trains, up the sisal
  const C = S.CABLE(), cx = F.CLIMB.x, cellar = [N([63, BED, -411], 3.5), N([74, BED, -408], 3.5), N([80.5, BED, -400], 3.5), N([81.5, BED, -390], 3.5), N([cx, BED, F.CLIMB.z - 1.4], 2.5, { climb: true }), N([cx, DECK, F.CLIMB.z + 4], 3.5, { climb: true }), N([RX + 11, DECK, -362], 4)]; // flagged on past the edge: a cat on the vacuum trails 5 behind the line and must not be let go inside the wall
  k.alt('ratrun', { from: 'end', to: 'corridor', weight: 0.25, skill: 0.2 }, [N([-45.5, 0, -80], 3), N([-40.4, 0, -91], 2), N([-39.1, 0, -99.8], 1, { rail: true }), ...nodes(C.slice(1, -1), 1, { rail: true }), N(C[C.length - 1], 1, { air: true }),
    N([42, BED, -410.8], 3.5), N([52, BED, -411.3], 3.5), ...cellar]);

  // ---- the canyon between the trains: off line A's roof to the right (or: missed the leap), then join the rats
  k.alt('canyon', { from: 'turn', to: 'corridor', weight: 0.14, skill: 0.3 }, [...rail, N(line(60, -0.15, ROOF), 3), N(line(74, 0.2, ROOF), 3), N(line(86, 1.8, ROOF), 3), N(line(99, 4.1, ROOF), 3, { jump: 'tap' }), N(line(112, 6.3, ROOF + 1.4), 3, { air: true }), N(line(123, 7.9, 5), 3, { air: true }), N(line(133, CANYON, 0), 2.6), N(line(150, CANYON, 0), 2.4), N(line(172, CANYON, 0), 2.4),
    ...S.DRIFTS.flatMap((u) => [N(line(u - 20, CANYON, 0), 2.4), N(line(u - 8, CANYON, 0), 2.4, { jump: 'tap' }), N(line(u + 3, CANYON, 0), 2.4)]), ...nodes(along(294, S.CAN.u1 - 4, CANYON, 0, 13), 2.4), N(line(S.CAN.u1 + S.CAN.len + 1, CANYON + 0.4, BED), 2.6), N([19.5, BED, -404.5], 3), N([29, BED, -410], 3.5), N([44, BED, -411.5], 3.5), ...cellar]);

  // ---- over the old carriage
  const o = S.SQ.off, top = S.SQ.roof;
  k.alt('dune', { from: 'sand', to: 'sandEnd', weight: 0.45, skill: 0.1 }, [N(line(193, o, 0), 4), N(line(203, o, 0), 3.6), N(line(224, o, top), 3.4), N(line(240, o, top), 3.6), N(line(257, o, top), 3.6, { air: true }), N(line(280, o - 0.4, 0), 5)]);

  // ---- the Scratch Line: along the wall where the floor ends, kick off, over everybody's heads and onto the ramp to number nine
  k.alt('scratch', { from: 'dark', to: 'sandEnd', weight: 0.35, skill: 0.25 }, [N([-52.4, 0, -106], 3), N(line(121, -22.6), 2.4, { jump: 'tap' }), N(onBand(130, 2.4), 1.6, { wall: 'L' }), ...[142, 154, 166].map((u) => N(onBand(u, 3.4), 1.6, { wall: 'L' })), N(onBand(176.5, 3.6), 1.6, { wall: 'L', jump: 'hold' }), N(line(212, o - 0.2, 2.7), 3), N(line(224, o, top), 3.4), N(line(240, o, top), 3.6), N(line(257, o, top), 3.6, { air: true }), N(line(280, o - 0.4, 0), 5)]);

  // ---- last lap: in at the sphinx, out at the pharaohs' door
  k.alt('sphinx', { from: 'sand', to: 'alight', when: 'final', settle: PASSAGE.open, weight: 0.6, skill: 0.1 }, [N(line(196, -24.5), 5), ...[29, 20, 11.5].map((z, i) => N([sph(0, 0, z)[0], 0, sph(0, 0, z)[2]], 3.4 - i * 0.5)), ...PASSAGE.path.map((p) => N(p, 2.4, { air: true })), N([-22, 0, -347], 5)]);

  // ---- stay on the Ginger Line: whoever does not dare the leap rides on, and steps off to the left where the ramp of the junction is as high as the roof
  k.alt('ginger', { from: 'turn', to: 'ramp', weight: 0.12, skill: 0.1 }, [...rail, N(line(60, -0.15, ROOF), 3), ...nodes(along(74, uz(-358), 0, ROOF, 13), 3), N([4.7, ROOF, -369], 3), N([2.2, ROOF, -379.5], 3, { jump: 'tap' }), N([-2.4, 8.6, -390], 3.5, { air: true }), N([-6.6, RAMP(-401), -401], 5), N([-11, RAMP(-412), -412], 6)]);

  // ---- pipes over the machines
  k.alt('pipes', { from: 'slalom', to: 'fan', weight: 0.4, skill: 0.3 }, [N([RX + 10.4, DECK, -370], 3.2), N([RX + 13.6, DECK, -360], 2.6), N([RX + 14.4, DECK + 3.4, -350], 2.2), N([RX + 14.4, DECK + 3.4, -346.4], 1, { rail: true }), ...nodes(F.PIPES.slice(1, -1), 1, { rail: true }), N(F.PIPES[F.PIPES.length - 1], 1, { air: true })]);

  // ---- the scratch card: along the houses, and off the wall down the stairs in one go
  k.alt('card', { from: 'card', to: 'home', weight: 0.35, skill: 0.25 }, [N([-13.4, STREET, -153], 3), N([-14.6, STREET, -147.5], 2.4, { jump: 'tap' }), ...[-139, -128, -117].map((z, i) => N([CARD.x + 1, STREET + 2.4 + i * 0.7, z], 1.6, { wall: 'R' })), N([CARD.x + 1, STREET + 4.2, -108.5], 1.6, { wall: 'R', jump: 'hold' }), N([-6.5, 60.5, -84], 3, { air: true }), N([-1, HALL + 1, -55], 4, { air: true }), N([0, HALL, -44], 6)]);

  // ---- the rail replacement bus
  const b = T.BUS, tz = b.taxi;
  k.alt('bus', { from: 'busStop', to: 'home', weight: 0.4, skill: 0.25 }, [N([17, STREET, -186.8], 4), N([9.2, STREET, -181.4], 3.6), N([4.8, STREET, -173], 3.4), N([b.x, STREET, tz - 20.4], 3.2), N([b.x, STREET + 5.4, tz - 5], 2.6, { jump: 'hold' }), N([b.x, STREET + b.h, b.z0 + 15.5], 3), N([b.x - 0.5, STREET + b.h, b.z1 - 12], 3), N([b.x - 1.2, STREET + b.h, b.z1 - 1.5], 3, { jump: 'glide' }), N([3, 68, -86], 3, { air: true }), N([2, 67, -68], 3, { air: true }), N([1, 59.5, -43], 4, { air: true }), N([0.5, HALL, -28.5], 5)]);
}

/** Below the street only the walls and ceilings throw shadows: they keep the sun out, and what it cannot reach need not ask. Saves a tenth of what is drawn. */
export function unshade(t: TrackData): TrackData {
  const dark = (y: number, z: number): boolean => y < 37 && z < -30;
  for (const m of t.movers) if (/^(train|dot|calico|rats|small|busker|hurry|knead|dough|loaf|lids|litter|board-(one|two|way)|late-(one|two|way))/.test(m.name)) m.castShadow = false;
  const take = (g: GeoData, tris: number[]): GeoData => { const at = new Map<number, number>(), from: number[] = [], index = new Uint32Array(tris.length); tris.forEach((v, i) => { let n = at.get(v); if (n === undefined) { n = from.length; at.set(v, n); from.push(v); } index[i] = n; }); const of = (a: Float32Array, w: number): Float32Array => { const o = new Float32Array(from.length * w); from.forEach((v, i) => { for (let c = 0; c < w; c++) o[i * w + c] = a[v * w + c]; }); return o; }; return { position: of(g.position, 3), normal: of(g.normal, 3), uv: of(g.uv, 2), color: of(g.color, 3), id: of(g.id, 1), index }; };
  const below: MeshPart[] = [], above: MeshPart[] = [];
  for (const p of t.parts) { if (/^(tunnel|ghost|metro|works|plaster|stone|mural|slates|grate)/.test(p.mat)) { above.push(p); continue; } const g = p.geo, lo: number[] = [], hi: number[] = []; for (let i = 0; i < g.index.length; i += 3) { const v = [g.index[i], g.index[i + 1], g.index[i + 2]]; (v.every((a) => dark(g.position[a * 3 + 1], g.position[a * 3 + 2])) ? lo : hi).push(...v); } if (lo.length) below.push({ mat: p.mat, geo: take(g, lo) }); if (hi.length) above.push({ mat: p.mat, geo: take(g, hi) }); }
  const split = (p: InstancedProp): InstancedProp[] => [true, false].flatMap((low) => { const n = p.matrices.length / 16, ids = Array.from({ length: n }, (_, i) => i).filter((i) => dark(p.matrices[i * 16 + 13], p.matrices[i * 16 + 14]) === low), pick = (a: Float32Array, w: number): Float32Array => new Float32Array(ids.flatMap((i) => [...a.subarray(i * w, i * w + w)])); return ids.length ? [{ ...p, castShadow: !low && p.castShadow !== false, matrices: pick(p.matrices, 16), tints: p.tints && pick(p.tints, 3) }] : []; });
  t.parts = above; t.instanced = [...t.instanced.flatMap(split), { parts: below, matrices: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), castShadow: false }]; return t;
}

export const track: TrackDef = {
  info: INFO.subway,
  build() {
    const k = new TrackKit(INFO.subway, STYLE), box = k.box.bind(k); mats(k); scratchMats(k);
    k.box = (w, h, d, o) => (o.round && o.round < 0.4 ? k.add(G.roundBox(w, h, d, o.round, 1), o) : box(w, h, d, o)); // small round corners in one step: a third of the triangles, and nobody will ever know
    people(k); partsBin(k); k.prop('sleeper', () => k.box(11, 0.35, 1.5, { mat: 'wood', at: [0, 0, 0], tint: '#8f86a0' }));
    S.ticketHall(k); hall(k); S.turnstiles(k, 42); S.bend(k); kiosk(k); escalatorHall(k); S.escalators(k); S.bigHall(k); S.tunnel(k, 118, S.SQ.u0, [-25, -11], HOLE); S.litterSquare(k); S.tunnel(k, S.SQ.u1, uz(F.KJ.z0), [-27, -11]); S.ratRun(k); S.canyon(k);
    purrsCross(k); tunnels(k, [118, S.SQ.u0, -25], [S.SQ.u1, uz(F.KJ.z0), -27], HOLE); litter(k);
    L.gantries(k); L.lostProperty(k); L.ratRace(k); L.calico(k); L.boards(k); L.crowd(k); L.furniture(k); L.posters(k); L.scoop(k); L.piano(k); L.numberNine(k); L.audience(k);
    F.junction(k); F.theTube(k); F.corridor(k); F.machines(k); F.fanShaft(k); T.city(k); T.street(k); T.bus(k); T.stationFront(k); patrons(k); tabbyRoad(k); busBody(k); portal(k); kneading(k); works(k); shaft(k); trains(k); roads(k); play(k); rush(k); customerService(k); ratTown(k); thresholds(k); chalk(k); oneByOne(k); fanClub(k); scratchLine(k); scratchCard(k); sphinx(k); hatch(k); speedCamel(k);
    k.rail(S.HANDRAIL, { mat: 'gloss', tint: '#ffb52e', r: 0.34, sides: 9 });
    k.start([0, HALL, 0], 0, { width: 12 }); course(k); routes(k);
    return unshade(k.killBelow(-22).finish());
  },
};
