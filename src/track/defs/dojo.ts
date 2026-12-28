// SHADOWPAW KEEP. A moonlit castle, printed from wood blocks; about 4 units per metre. The castle is a black cat asleep with one eye open.
//
// Every room has three ways through, at three heights, and they cross. Whoever falls off a high road lands on a lower one, or in the pond. The lap is a figure of eight of 1382
// units: three right turns through the castle, over the gate in front of everybody, three left turns through the garden. Fast, tricky and calm take turns.
//
//   from s  place, heading, floor height, width of the road
//        0  court, +Z, y 0 and up the castle's tongue to 4, 18 wide               441  drum tower, -Z at x -164: three drums, y 4, 14, 24, and out at 34
//       72  great hall, +Z in an S, y 4, 15; trapdoors at z 65 and 92             568  terrace under five banners, right R26, y 34 down to 27, 14
//      220  revolving stage, right R28 round (-28, 158), 14                       648  the long roof, +X at z 7, y 26 to 29, 13; leap into the right ear
//      313  paper corridor, -X at z 186, 14                                       760  attic, y 28; leap out of the left ear; west wing, y 26
//      369  veranda corner, right R24 round (-140, 162), 14                       858  moon tower, left R26 round (108, -19), y 27 up to 32, 14
//      918  the big leap, -Z, from y 32 down onto the paw mark at (134, -80)     1150  arched bridge, -X at z -220, 14
//     1006  bamboo slalom, -Z, three gates, 14                                   1230  seven banners, left R30 round (30, -190), 16
//     1075  tunnel of red gates, left R29 round (102, -191), 15                  1307  home straight, +Z at x 0, 18
//
//   way        from - to    what it is, what it asks                                                                          pays (150 cc, good bot)
//   eye          10 - 369   drum in the court, in through the castle's open eye, along the trunks, glide over the stage: aim       1.0 s
//   scrolls      72 - 369   through the painted scroll, ninja's corridor, along the wall over a pit: knowing that it is there       2.3 s
//   cellar      102 - 369   any trapdoor, or the open hatch on the left: sake vats, a vat to run through, drum back up             1.0 s
//   paper       265 - 568   the wrong door off the stage: outside the paper wall, up round the corner, in above two drums; easy    0.9 s
//   wall        281 - 441   the mat on the paper wall, for everybody: a hop, a run beside the shadows, a kick into the corner        1.2 s
//   handrail    313 - 441   the rail of the veranda on the inside of the corner: a good leap                                       1.1 s
//   crest       283 - 478   only with a feather: up onto the corridor's own roof, off a springboard over the corner, first drum    0.9 s
//   kite        516 - 858   off the third drum into the wind, up along the kite and down its string: nerve                         1.0 s
//   whiskers    648 - 1006  off the roof to the guard house, whisker, boop the nose, whisker, down into the grove: balance         1.2 s
//   tips        918 - 1307  crown to crown over the bamboo, mill roof, water wheel, landing stage: five leaps in a row             2.0 s
//   turtles    1075 - 1307  turtle, lily pad, shore: three leaps over water                                                        1.2 s
//   eye2         10 - 369   final lap: the gong wakes the castle, the other eye opens, a second drum rises                         0.8 s
//   gold        313 - 568   final lap: golden screens slide open and a bridge rises from the moat, straight to the third drum      1.7 s
//
// Who misses is caught, and never far from the road: the castle's eyes are funnels, its white blaze is only cloth and its palate leads leaps down through the gate; cushions round
// every drum; a gallery under the pit behind the scrolls; a fence round the outside of the veranda corner; a gangway and a big umbrella under the third drum and the kite; sisal under
// ears and whiskers; a rail along the outer red gates; lily pads that carry beside the bridge and in front of the turtle. Dressing this place must leave those free.
//
// Files: dojo_look (sky, light), dojo_kit (paint box, building blocks), dojo_castle (below the roofs), dojo_roofs, dojo_garden, dojo_ways (all but the main road),
// dojo_folk (who lives here), dojo_dress (town, theatre boxes, lanterns, tail, fireworks), dojo_life (things to knock over, stone kittens, pond, cellar, head office).
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { cellar, CORNER, CORRIDOR, drumTower, floors, greatHall, HALL, keep, paperCorridor, RING, secretWay, theatre, TOWER, trapdoors } from './dojo_castle.ts';
import { BEND1, BEND2, bounds, BRIDGE, COURT, court, grove, GROVE, pond, sleeper, yard } from './dojo_garden.ts';
import { dress, dressMats } from './dojo_dress.ts';
import { finish, folk } from './dojo_folk.ts';
import { life } from './dojo_life.ts';
import { dojoMats, flight, lanternSpots, Y } from './dojo_kit.ts';
import { STYLE } from './dojo_look.ts';
import { attic, face, kitchen, longRoof, LONG_ROOF, MOON_ROAD, moonTower, paperRoof, sideRoof, valleys } from './dojo_roofs.ts';
import { cellarWay, crestWay, eyeWay, finalLap, goldWay, handrail, kiteWay, paperWay, scrollWay, secondEye, tipsWay, turtleWay, voices, wallWay, whiskerWay } from './dojo_ways.ts';

export const track: TrackDef = {
  info: INFO.dojo,
  build() {
    const k = new TrackKit(INFO.dojo, STYLE);
    dojoMats(k); dressMats(k); lanternSpots.length = 0;
    court(k); face(k); floors(k); greatHall(k); secretWay(k); cellar(k); trapdoors(k); theatre(k); paperCorridor(k); drumTower(k); longRoof(k); kitchen(k); sideRoof(k); valleys(k); paperRoof(k); attic(k); moonTower(k); grove(k); yard(k); pond(k); sleeper(k); bounds(k); keep(k); finish(k); folk(k); dress(k); life(k);
    eyeWay(k); goldWay(k); scrollWay(k); cellarWay(k); paperWay(k); wallWay(k); handrail(k); crestWay(k); kiteWay(k); whiskerWay(k); tipsWay(k); turtleWay(k); secondEye(k); finalLap(k, lanternSpots); voices(k);

    k.start([0, 0.15, -75], 0, { width: 14 });
    const run = (pts: { p: V3; w: number }[], w = 0) => pts.map((q) => ({ p: q.p, w: w || q.w }));
    k.main([
      { p: [0, 0.15, -75], w: 9 }, { p: [0, 0.15, -64], w: 9, tag: 'court' }, { p: [0, 0.15, -48], w: 9 }, { p: [0, 0.15, -22], w: 8.5 }, { p: [0, 4, -3], w: 8, tag: 'gate' }, { p: HALL[1], w: 7.4 }, { p: HALL[2], w: 7.4, tag: 'hall' }, ...HALL.slice(3).map((p) => ({ p, w: p[2] > 64 && p[2] < 105 ? 10 : 7.4 })),
      ...RING.slice(0, 4).map((p) => ({ p, w: 7 })), { p: RING[4], w: 7, tag: 'stage' }, { p: RING[5], w: 7 }, { p: RING[6], w: 7, tag: 'leap' }, { p: CORRIDOR[0], w: 7, tag: 'corridor' }, { p: [-84, 4, 186], w: 7 }, { p: [-116, 4, 186], w: 7, tag: 'veranda' }, { p: CORRIDOR[3], w: 7 }, ...CORNER.map((p) => ({ p, w: 7 })),
      { p: [TOWER, 4.8, 152], w: 5, air: true, tag: 'drum1' }, ...flight([TOWER, 4.8, 153], [TOWER, 14.8, 120.2], 40), { p: [TOWER, Y.two + 0.8, 120.2], w: 5, jump: 'hold', tag: 'drum2' }, ...flight([TOWER, 14.8, 118.6], [TOWER, 24.8, 86.7], 40), { p: [TOWER, Y.three + 0.8, 86.7], w: 5, jump: 'hold', tag: 'drum3' }, ...flight([TOWER, 24.8, 83], [TOWER, 34, 49], 40), { p: [TOWER, Y.roof, 49], w: 7 }, { p: LONG_ROOF[2].p, w: 7, tag: 'terrace' }, ...run(LONG_ROOF.slice(3, 9)),
      { p: [-106, 27.2, 7], w: 6.5, tag: 'roof' }, ...run(LONG_ROOF.slice(10, -1)), { p: [-59, 29.4, 7], w: 5.5, jump: 'hold' }, ...flight([-59, 29.4, 7], [-30, 28, 7.4], 23), { p: [-30, Y.attic, 7.4], w: 5 }, { p: [-8, Y.attic, 7.4], w: 5 }, { p: [16, Y.attic, 7.4], w: 5 }, { p: [35.5, Y.attic, 7.4], w: 5, jump: 'hold' }, ...flight([35.5, 28, 7.4], [66, 26, 7], 22), { p: [66, 26, 7], w: 7 }, ...run(MOON_ROAD.slice(2, 3)), { p: [98, 27.2, 7], w: 6.8, tag: 'wing' }, ...run(MOON_ROAD.slice(4, -2)),
      { p: [134, 31.2, -28], w: 7, tag: 'tower' }, { p: [134, 32, -33.5], w: 6, jump: 'hold' }, ...flight([134, 32, -33.5], [134, 0.6, -80], 22), { p: [134, 0.6, -80], w: 8 }, { p: GROVE[3].p, w: 7, tag: 'slalom' }, ...run(GROVE.slice(4, 7)), { p: GROVE[7].p, w: 7, tag: 'grove' }, { p: GROVE[8].p, w: 7.5 }, ...run(BEND1), ...run(BRIDGE.slice(0, 3)), { p: BRIDGE[3].p, w: 7 }, { p: BRIDGE[4].p, w: 7, tag: 'shore' }, ...run(BEND2), { p: COURT[0].p, w: 9 }, { p: [0, 0.15, -150], w: 9, tag: 'home' }, { p: [0, 0.15, -120], w: 9 },
    ]);

    k.boostPad([0, 0.2, -141], 0, { w: 9 }); k.boostPad([0, Y.attic + 0.06, 7.4], 90); k.boostPad([-100, 26.82, 7], 90, { w: 8 }); k.boostPad([99.4, 0.31, -220], -90, { w: 8 });
    k.items([0, 0.15, -118], 0); k.items([-113, 4, 186], -90); k.items([84, 26.4, 7], 90, { count: 4 }); k.items([110, 0.3, -218], -100);
    // a trail along the racing line of the main road, so that nobody who stays on it goes hungry
    const trail = (n: number, ...p: V3[]) => k.kibble(p, n, 0.9);
    trail(4, [0, 0.4, -33], [0, 0.5, -21], [0, 4, -5]); trail(5, [2.2, 4, 18], [6.4, 4, 38], [6.6, 4, 50]); trail(4, [-59, 4, 188.4], [-76, 4, 189], [-94, 4, 188]); trail(3, [-151, 4, 181], [-158.6, 4, 174], [-161, 4, 167]);
    trail(3, [TOWER, 14.6, 139], [TOWER, 19, 131], [TOWER, 19.6, 125]); trail(3, [TOWER, 24.6, 105], [TOWER, 29, 97.5], [TOWER, 29.6, 91]); trail(4, [-138, 32.4, 9], [-122, 29.8, 9], [-108, 27.4, 8]); trail(3, [-51, 33, 7.1], [-45, 33.4, 7.2], [-39, 32.2, 7.3]); trail(3, [44, 31, 7.3], [50, 30.8, 7.2], [56, 29.2, 7.1]);
    trail(7, [131, 0.8, -93], [129.8, 0.9, -100], [131.4, 1.2, -113], [136.6, 1.2, -129], [136, 0.8, -145]); trail(3, [73, 6.2, -220], [66, 7.6, -220], [58, 6.8, -220]);
    return k.killBelow(-44).flyover(
      { from: [66, 34, -262], to: [5, 7.5, -146], lookFrom: [20, 34, 0], lookTo: [0, 23, 0], dur: 4 },
      { from: [2, 11, 6], to: [-4, 9, 104], lookFrom: [4, 6, 60], lookTo: [-34, 9, 164], dur: 3.6 },
      { from: [-158, 74, 74], to: [28, 24, -96], lookFrom: [-52, 38, 24], lookTo: [0, 14, -20], dur: 4 }).finish();
  },
};
