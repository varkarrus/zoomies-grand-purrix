// SCAFFOLD SCRAMBLE. Forty storeys up round something that is very obviously a cat tree, and all of it down again in one breath.
//
// The lap (s = distance, all in units; the drawing itself is in scaffold_plan.ts, everything is cut from that one curve):
//      0  west   yard, z -92, 18 wide: grid under the end of the diving board, boxes at 58, chevrons at 89
//     95  west   plank ramp 0 to 12.5 with an S, a hole over fresh cement (182, jumping sheet below), on up to 25
//    268  left   180 deg, R 37, round the yellow crane, 25 to 41, scaffolding
//    397  east   post 1, storey 1 (41, teal), boxes; planks with a gap (431), the cubby hole on post 2, red steel with a gap (518)
//    563  right  180 deg, R 22, round post 3 (60, rose)
//    632  west   wet cement with a dry board on its right, a cat-shaped hole in the plaster (697), past post 2 (74), plank bridge
//    798  right  180 deg, R 34, from post 1, storey 2 (84, plum) under the tarpaulins to 102.5, boxes at 859
//    905  east   out along the crane's arm, 11 wide, the last 14 are the diving board: 112.5
//    967  east   THE DROP, 110 down into a heap of litter (x 60 to 88)
//   1108  east   down the heap, under the target sheet, S to z -20, past the policeman (1191) and the pompom (1208), boxes at 1232
//   1258  left   180 deg, R 36, chevrons on the way out, 22 to the line. Lap 1393.
//
// What is faster, where it leaves and comes back, what it asks for, what it pays at 150 cc:
//   cabins  228-425   two vaults up the site cabins on the inside of the crane                    1.1 s, a boost, 2 boxes
//   hoist   402-576   run off the planks onto a rising tray and leap off that                     0.6 s
//   spin    543-680   round post 3 on its sisal instead of on the carpet                          1.1 s
//   beam    618-803   vault the plum block, leap onto the drifting girder and off it again        1.1 s
//   claw    723-959   a scratching board 40 high, kick back onto the crane's arm, no third corner 0.9 s, a boost, 2 boxes
//   arm     918-1384  the rail on the crane runs on beyond the board: into the jumping sheet      1.0 s
//   pipe    1120-1384 through the concrete pipe under the sheet, inside of the hairpin            1.4 s, no pompom
//   glide   968-110   ears out on the board, two columns of warm air, six hoops, the finish line   1.6 s, 3 boxes
//
// Final lap: the wraps come off the columns, floodlights on, the pompom swings across the way home (1208) - and when the first cat steps
// out on the crane's arm, the hill in the east opens its eyes. Nobody ever mentions it.
import type { RouteNode, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { flatpack, lake, startLine, stores } from './scaffold_dress_yard.ts';
import { craneBend, ramp, toys, wideLoad } from './scaffold_dress_climb.ts';
import { skyline } from './scaffold_dress_sky.ts';
import { cleaners, corner, den, laundry, lostThings, middle, penthouses, pool, wear } from './scaffold_dress_tower.ts';
import { conveniences, counter, echo, islands, litterworks, offices, policeman } from './scaffold_dress_works.ts';
import { boxPark, lawn } from './scaffold_dress_infield.ts';
import { materials, STYLE } from './scaffold_look.ts';
import { LANE_Z, LINE_X, planBack, planShort, planUp } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';
import { clutter, flyover, glide, goodies, zones } from './scaffold_race.ts';
import { arm, beam, cabins, claw, hoist, mainRoad, nets, spin } from './scaffold_road.ts';
import { city, floodlights, hill, lunch, plaster, pompom, tarps, wrap } from './scaffold_sights.ts';
import { noDiving, site, thermals } from './scaffold_site.ts';
import { tree } from './scaffold_tree.ts';
import { firstGap, towerCrane, yard } from './scaffold_yard.ts';

/** The lap everybody can run. Tags name the places where something faster leaves or comes back. */
function lap(k: TrackKit, U: Plan, B: Plan): void {
  const a = U.at, b = B.at, leap = (s: number): RouteNode => U.node(s, { jump: 'hold' }), side = (s: number, x: number, w: number, e: Partial<RouteNode> = {}): RouteNode => ({ p: U.p(s, x), w, ...e });
  k.main([
    ...U.nodes(0, a.ramp, 24), U.node(a.ramp + 14, { tag: 'ramp' }), ...U.nodes(a.ramp + 26, a.pool0 - 10, 12), leap(a.pool0 - 1.5), ...U.nodes(a.pool1 + 4, a.cab - 10, 10), U.node(a.cab, { tag: 'cabins' }), ...U.nodes(a.cab + 10, a.h1, 10), ...U.nodes(a.h1 + 9, a.p1a - 6, 9), U.node(a.p1a + 2, { tag: 'hoist' }), U.node(a.p1a + 12), U.node(a.p1a + 24, { tag: 'cabinsEnd' }), leap(a.gap0 - 1.2),
    ...U.nodes(a.gap1 + 4, a.p2a, 8), ...U.nodes(a.p2a + 8, a.gap2 - 9, 8), leap(a.gap2 - 1.2), U.node(a.gap3 + 4), U.node(a.gap3 + 7, { tag: 'spin' }), ...U.nodes(a.gap3 + 15, a.p3a, 8), U.node(a.p3a + 8, { tag: 'hoistEnd' }), ...U.nodes(a.p3a + 16, a.p3b - 26, 7), U.node(a.p3b - 18, { tag: 'beam' }), U.node(a.p3b - 9), U.node(a.p3b + 1), side(a.p3b + 12, 1, 6), side(a.p3b + 22, 2.8, 3.6), side(a.p3b + 32, 3.1, 3.2), side(a.p3b + 42, 3.1, 3.2, { tag: 'spinEnd' }),
    ...[52, 62, 70].map((d) => side(a.p3b + d, 3.1, 3.2)), U.node(a.p2b, { tag: 'claw' }), ...U.nodes(a.p2b + 8, a.p1b - 12, 8), U.node(a.p1b - 4, { tag: 'beamEnd' }), ...U.nodes(a.p1b + 4, a.jib - 6, 8), U.node(a.jib + 3, { tag: 'arm' }), U.node(a.jib + 14), U.node(a.jib + 26), U.node(a.jib + 36), U.node(a.jib + 44, { tag: 'clawEnd' }), U.node(a.tip - 10, { tag: 'glide' }), U.node(a.tip - 0.4, { air: true }),
    ...([[-2, 110.7], [6, 105.5], [14, 96.7], [24, 80.5]] as const).map(([x, y]): RouteNode => ({ p: [x, y, -50], w: 10, air: true })),
    B.node(0), B.node(12, { tag: 'pipe' }), B.node(24), B.node(34), ...B.nodes(44, b.pom, 10), ...B.nodes(b.pom + 12, b.h4 - 6, 12), ...B.nodes(b.h4 + 4, b.h4e, 9), B.node(b.h4e + 13, { tag: 'short' }),
  ]);
}

export const track: TrackDef = {
  info: INFO.scaffold,
  build() {
    const k = new TrackKit(INFO.scaffold, STYLE), U = planUp(), B = planBack(), S = planShort(); materials(k);
    yard(k, B, S); firstGap(k, U); mainRoad(k, U); tree(k, U); nets(k, U); towerCrane(k, U); site(k); noDiving(k); city(k); hill(k); wrap(k); pompom(k); floodlights(k); lunch(k); plaster(k, U); tarps(k, U);
    startLine(k); lake(k); flatpack(k); stores(k); litterworks(k, B); policeman(k, B); conveniences(k); counter(k); offices(k); echo(k, S); islands(k); boxPark(k); lawn(k);
    ramp(k, U); wideLoad(k); craneBend(k, U); toys(k, U);
    wear(k); den(k, U); laundry(k); middle(k, U); pool(k, U); corner(k, U); penthouses(k); cleaners(k); lostThings(k); skyline(k);
    k.start([LINE_X, 0, LANE_Z], -90, { width: 12 }); lap(k, U, B);
    cabins(k, U); hoist(k, U); spin(k); beam(k); claw(k, U); arm(k, U, S);
    k.alt('pipe', { from: 'pipe', to: 'short', weight: 0.4, skill: 0.4 }, [{ p: [84, 2.13, -52.2], w: 3.5 }, { p: [96, 0.1, -55.4], w: 3.5 }, { p: [105, 0, -57.2], w: 3.2 }, ...S.nodes(2, S.length - 9, 8)]);
    glide(k, U); thermals(k); goodies(k, U, B, S); zones(k, U, S); clutter(k, U, B); flyover(k); k.killBelow(-30);
    return k.finish();
  },
};
