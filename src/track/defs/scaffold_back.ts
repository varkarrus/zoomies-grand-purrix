// GOING UP. Scaffold Scramble the other way round, on Monday morning: the drop is a goods lift now, and everything that was a climb is a chute.
//
// The lap (s = distance; the drawing is the front's own, read backwards by `Turned`, and what is new lies in scaffold_back_plan.ts):
//      0  east   yard, the old way home: 22 to the hairpin (180 deg right, R 36), boxes at 170, pompom, policeman
//    240  west   between heap and concrete pipe, up the heap that was sand and is cement now, boxes at 299
//    320  west   THE LIFT: a pallet every two seconds, 100 up in four seconds. BRAKE is written on a mattress
//    430  west   from the sill onto the diving board, in along the crane's arm, 112 down to 102
//    530  left   180 deg, R 34, down under the tarpaulins to storey 2 (84), plank bridge past post 2
//    690  east   wet cement, down to post 3 (60)
//    770  right  180 deg, R 22, round post 3 on its carpet, boxes on the way in
//    860  west   chute 2, straight through the middle of the tree, 60 to 41
//    995  right  storey 1, 180 deg round the yellow crane on planks, 41 to 23
//   1215  east   the last chute, over the gap, boxes on the flat, down the ramp into the yard. Lap 1411.
//
// What is faster, where it leaves and comes back, what it asks for, what it pays at 150 cc:
//   pipe    6-273     through the concrete pipe, inside of the hairpin                               1.9 s
//   post    299-447   the scratching board beside the lift: always 6.1 to 6.8 s, the lift anything from 5.5 to 8.5   0.2 s
//   drop    467-647   chute 1, off the crane's arm to the left, no first corner                     0.7 s
//   girder  621-858   leap onto the drifting girder and off it again, two boxes                      0.8 s
//   spin    755-891   round post 3 on its sisal instead of on the carpet                             1.0 s
//   den     858-995   planks across the first gap, the cubby hole, a leap, instead of chute 2          0.3 s
//   inner   995-1214  chute 3, inside of the crane                                                  1.2 s
//   mouse   995-1214  last lap only: a toy mouse on elastic, from storey 1 across the whole corner   2.2 s
//
// Final lap: the tarpaulins fall, GRAND OPENING rolls down, the cat tree is finished, and five toy mice swing from the crane's arm.
import type { RouteNode, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { fence, on } from './scaffold_parts.ts';
import { heapB, LIFT, planInner, planSlide, planTrough, sillY, Turned } from './scaffold_back_plan.ts';
import { boom, cement, gaps, guards, hoist, landing } from './scaffold_back_road.ts';
import { drop, girder, impatient, inner, meets, mice, middle, spin } from './scaffold_back_ways.ts';
import { materials, STYLE } from './scaffold_back_look.ts';
import { clutter, flyover, goodies, zones } from './scaffold_back_race.ts';
import { LANE_Z, LINE_X, planBack, planShort, planUp } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';
import { atWork, lift, notices, opening } from './scaffold_back_dress.ts';
import { boxPark, lawn } from './scaffold_dress_infield.ts';
import { toys, wideLoad } from './scaffold_dress_climb.ts';
import { skyline } from './scaffold_dress_sky.ts';
import { cleaners, den, laundry, penthouses } from './scaffold_dress_tower.ts';
import { conveniences, counter, echo, islands, offices, policeman } from './scaffold_dress_works.ts';
import { flatpack, lake, startLine, stores } from './scaffold_dress_yard.ts';
import { city, floodlights, hill, lunch, plaster, pompom, tarps, wrap } from './scaffold_sights.ts';
import { site } from './scaffold_site.ts';
import { beam, mainRoad, nets } from './scaffold_road.ts';
import { rims, tree } from './scaffold_tree.ts';
import { towerCrane, yard } from './scaffold_yard.ts';

export const info = INFO['scaffold-b'];

function lap(k: TrackKit, E: Plan, D: Plan, C: Plan, F: Plan): void {
  const e = E.at, d = D.at, f = F.at, flat = (x: number, y: number, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, -50], w, ...o }), sand = (x: number, o: Partial<RouteNode> = {}): RouteNode => flat(x, heapB(x, -50) + 0.02, 9, o);
  let slide = 0; while (F.pose(slide).x < -14) slide += 0.5;
  k.main([
    E.node(0), E.node(6, { tag: 'pipe' }), E.node(14), ...E.nodes(e.h4e, e.h4, 9), ...E.nodes(e.h4 + 12, e.pom - 6, 12), ...E.nodes(e.pom + 4, E.length - 34, 10),
    sand(84), sand(73, { tag: 'sand' }), sand(61), sand(49, { tag: 'bay' }), sand(41, { w: 6 }), { p: [33, 16, LIFT.z], w: 5, slow: 0.5 }, { p: [22, 16, LIFT.z], w: 5, air: true, slow: 0.25 }, ...[21, 40, 60, 80, 100, 112].map((y, i): RouteNode => ({ p: [LIFT.x0 + 1.4 - i * 0.2, y, LIFT.z], w: 6, air: true, slow: 0.25 })), flat(10, sillY(10), 7), flat(2, sillY(2), 6), flat(-5, sillY(-5), 4.5, { tag: 'board' }),
    D.node(6), D.node(15, { tag: 'gate' }), ...D.nodes(24, d.jib, 9), ...D.nodes(d.jib + 9, d.p1b - 10, 9), D.node(d.p1b - 2, { tag: 'storey2' }), ...D.nodes(d.p1b + 7, d.p1b + 17, 8), D.node(d.p1b + 24, { tag: 'bridge' }), ...D.nodes(d.p1b + 32, d.p2b, 8), ...D.nodes(d.p2b + 8, d.p3b - 44, 8), D.node(d.p3b - 36, { tag: 'wet' }), ...D.nodes(d.p3b - 28, d.p3b, 9), ...D.nodes(d.p3b + 8, d.p3a - 10, 8), D.node(d.p3a - 2, { tag: 'storey3' }), D.node(d.p3a + 6),
    C.node(6), C.node(16, { tag: 'chute' }), ...C.nodes(25, C.length - 2, 9), ...[-14, -6, 3, 12].map((s, i): RouteNode => ({ p: D.p(d.p1a + s, -1.6 * Math.min(2, i)), w: i > 1 ? 4.6 : 6, ...(i ? {} : { tag: 'storey1' }) })), ...D.nodes(d.h1e + 10, d.h1 - 4, 9),
    ...F.nodes(5, slide - 8, 9), F.node(slide, { tag: 'slide' }), ...F.nodes(slide + 8, f.lip - 8, 8), F.node(f.lip - 1.4, { jump: 'hold' }), F.node(f.far + 6), ...F.nodes(f.far + 15, f.end, 9), ...D.nodes(d.ramp + 10, D.length - 12, 22),
  ]);
}

export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STYLE), U = planUp(), B = planBack(), S = planShort(), D = new Turned(U), E = new Turned(B), T = new Turned(S), F = planSlide(D.h(D.at.h1)); materials(k);
    yard(k, B, S, heapB); fence(k, E, E.at.h4e + 22, E.at.h4 + 46, 1, 6, 1.2, 'barrier'); mainRoad(k, U, { clear: on(planTrough(), 0, 200) }); tree(k, U); nets(k, U, true); towerCrane(k, U, -8);
    hoist(k); landing(k); boom(k, D, [16, 32]); cement(k, D, F, D.length - rims(U).in1, meets(F)); gaps(k, new Turned(U, 0.05)); guards(k, D);
    const C = middle(k); beam(k, true); k.start([LINE_X, 0, LANE_Z], 90, { width: 12 }); lap(k, E, D, C, F);
    impatient(k); drop(k, D); spin(k); girder(k); inner(k, F); mice(k); goodies(k, E, D, F, T); zones(k, T); clutter(k, E, D, F); flyover(k);
    k.alt('pipe', { from: 'pipe', to: 'sand', weight: 0.4, skill: 0.4 }, [...T.nodes(6, T.length - 2, 8), { p: [105, 0, -56.6], w: 3.2 }, { p: [94, 0, -54], w: 4 }, { p: [84, heapB(84, -52), -52], w: 5 }]);
    k.alt('den', { from: 'storey3', to: 'storey1', weight: 0.3, skill: 0.1 }, [...D.nodes(D.at.p3a + 7, D.at.gap3 - 4, 8), ...D.nodes(D.at.gap3 + 2, D.at.gap2 - 2, 5).map((n) => ({ ...n, w: 3 })), ...D.nodes(D.at.gap2 + 4, D.at.gap1 - 8, 8), D.node(D.at.gap1 - 1.2, { jump: 'hold' }), ...D.nodes(D.at.gap0 + 5, D.at.p1a - 20, 7)]);
    site(k); city(k); hill(k); wrap(k, true); pompom(k); floodlights(k); lunch(k); plaster(k, U); tarps(k, U); k.group({ at: [LINE_X * 2, 0, LANE_Z * 2], rot: 180 }, () => startLine(k, 180));
    lake(k); flatpack(k); stores(k); policeman(k, B, 180); conveniences(k); counter(k); offices(k); echo(k, S); islands(k); boxPark(k); lawn(k); wideLoad(k); toys(k, U); den(k, U, true); laundry(k); penthouses(k); cleaners(k); skyline(k, false);
    lift(k); notices(k, E, D, F, planInner(16)); atWork(k, D, F); opening(k);
    k.killBelow(-30); return k.finish();
  },
};
