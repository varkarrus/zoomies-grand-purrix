// CARDBOARD KINGDOM. A child's cardboard city on a cutting mat, filmed in stop motion; the bedroom it stands in is ten times as big.
//
// The lap (1367 units, clockwise on a map with +z up and +x to the LEFT; R/L = right/left, r = radius):
//    0   Main Street, heading +z along x 0, y 0 (z -122..102): nine skittles, snail, bus, and a robot whose arm points right    fast, wide
//   87   C1 R90 r30 into the kitchen rolls, heading -x along z 132, y 0 -> 5; a gap over wet paint into a paper cup; L35, R125 r28   round inside: run up the walls. The first is a cave, the second the bottom of the sea
//  375   shoe box y 9, the ruler that bends, heading -z along x -198, y 9 -> 7             calm: look at the castle
//  443   the pop-up book y 7: an S through the arches of a castle that folds up in time     tricky sight, easy road
//  520   bookmark down to y 0; R130 r28 round the felt pens (cotton reels to hit), L80 r26 over the pond on lolly sticks, R130 r28 round the paper cats    the drifting part
//  740   the dragon, heading +z along x -64: tongue, jaw, neck; U-turn R180 r26 round its heart; an S down the tail to (-134, 2, -23)   torchlight
//  970   the washing-up rocket (cannon, 2.5 s): past the foil moon, through a hole in the painted sky
// 1115   the shelf y 44, heading +x along z -150; twelve dominoes, R90 r28 past somebody asleep; runway edge (0, 44, -105)      breathe
// 1250   a glide home among paper planes, down to Main Street
//
// Other ways, with what they cost and what they pay at skill 0.95, 150 cc:
//   rooftops   line -> tower   up the ramp on the bus, station, telephone wire, then on TOP of the rolls         narrow, no railing      2.0 s and three item boxes
//   backstage  alley -> cup    under the station and behind the houses: 46 units of scratcher to run along, kick off into the cup    easy to find    1.7 s, 0.6 of it the wall
//   castle     cm -> pond      the page curls up; in by an open window, wall walk, out by the next, a string of flags over the bend     narrow, ends on a wire  1.1 s
//   boats      gate -> face    out through the postern along a treasure map, three paper boats                    three hops over water   0.9 s
//   back       fork -> pad     the dragon's own fire (fans) lifts you onto its back, down over the tail           needs a good landing    0.6 s and three item boxes
//   marbles    shelf -> line   down the marble run between two marbles instead of the glide                       leaves two boost pads   0.6 s
//
// Final lap: the kitten whose city this is wants to play (its paw slaps the outside of C1, the inside is always free) and the robot gets up and walks
// down Main Street against the traffic. There is room between his legs.
//
// Who wanders off lands in something: wet paint under the cup, the pond, glue behind the pens, and the floor round the dragon is LARVA.
// Where tools/human.ts used to fall there are barriers now: crayons at the pond, matches at the rocket, drawing pins on top of the second roll (hidden walls, steep on top, so nobody climbs over).
//
// How it is organised: here are only the light, the order of building and the routes.
//   cardboard_set      colours, helpers, materials, cutting mat, painted sky      cardboard_room     the bedroom around it
//   cardboard_city     Main Street, station, wires, kitchen rolls, backstage      cardboard_sights   ruler, book, castle, pond, boats
//   cardboard_dragon   dragon, fans, lava, mountains, moon, rocket                cardboard_shelf    shelf, airport, planes, marble run
//   cardboard_giants   the sleeping cat, the kitten, the robot                    cardboard_race     pads, boxes, kibble, loose things, audience, opening film
//   cardboard_paint    everything drawn and not built (GLSL)                      cardboard_bits     shop emblems, pavements, roofs, sun deck, stores backstage
//   cardboard_desk     tools on the mat, toy theatre, the plan, the film crew
import type { DeepPartial, RouteNode, StyleSpec, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { aloft, stores, town } from './cardboard_bits.ts';
import { backstage, BACKWAY, barriers, behind, bunting, BUS, houses, mainStreet, onRoll, park, roofs, spill, startArch, STATION, tubes, WIRE } from './cardboard_city.ts';
import { desk } from './cardboard_desk.ts';
import { dragon, fire, FLIGHT, hollow, lava, moon, mountains, rocket } from './cardboard_dragon.ts';
import { playtime, robot, tiddles } from './cardboard_giants.ts';
import { audience, finish, goodies, loose, pads, snail } from './cardboard_race.ts';
import { bedroom } from './cardboard_room.ts';
import { arc, hangings, paperSky, setMats, table } from './cardboard_set.ts';
import { marbleRun, planes, shelf, SHELF } from './cardboard_shelf.ts';
import { aboard, boats, book, castle, causeway, FLAGS, LANDING, LEAP, MAP_LINE, PAGE_WAY, popUp, river, ruler, WALL } from './cardboard_sights.ts';

/** Flat light from the craft-table lamp, paper grain, ink that is redrawn twelve times a second. */
const STYLE: DeepPartial<StyleSpec> = {
  onTwos: 12,
  sky: { top: '#f6e6cd', mid: '#f3dfc2', bottom: '#d9bd98' }, fog: { color: '#e6cfd6', near: 260, far: 1300, max: 0.5 },
  sun: { dir: [0.3, 0.88, 0.36], color: '#fff2d6', intensity: 0.84, shadow: '#7a5f8e', shadowStrength: 0.5 }, ambient: { sky: '#fff3e0', ground: '#dcb088', intensity: 0.56 },
  shade: { steps: 2, softness: 0.05, wobble: 0.22, hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.16, rim: 0.16, ao: 0.7, brush: 0.6 },
  ink: { color: '#2c1d18', width: 1.9, strength: 0.92, wobble: 1.5, boil: 12, fadeNear: 110, fadeFar: 460 }, bloom: { strength: 0.28 }, grade: { saturation: 1.1, contrast: 1.05, temperature: 0.04, vignette: 0.2, paper: 0.6, grain: 0.03 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#fff6df' }],
};

const S = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });

/** Names the node nearest to a spot, so that an alternative can leave or join there. */
const tagged = (nodes: RouteNode[], at: [string, number, number][]): RouteNode[] => { for (const [tag, x, z] of at) { let b = 0; nodes.forEach((n, i) => { if (Math.hypot(n.p[0] - x, n.p[2] - z) < Math.hypot(nodes[b].p[0] - x, nodes[b].p[2] - z)) b = i; }); nodes[b] = { ...nodes[b], tag }; } return nodes; };

export const track: TrackDef = {
  info: INFO.cardboard,
  build() {
    const k = new TrackKit(INFO.cardboard, STYLE);
    setMats(k); table(k); paperSky(k); hangings(k); bedroom(k);
    town(k); desk(k); mainStreet(k); startArch(k); houses(k); bunting(k); park(k); barriers(k); const { a, b } = tubes(k); aloft(k, b); spill(k); roofs(k); backstage(k); stores(k); ruler(k); book(k); popUp(k); castle(k); river(k); const cw = causeway(k); boats(k); const dr = dragon(k); fire(k); lava(k); mountains(k); moon(k); rocket(k); shelf(k); const mr = marbleRun(k); planes(k); tiddles(k); robot(k); playtime(k); const roads = { a, b, dragon: dr, marbles: mr }; pads(k, roads); goodies(k, roads); loose(k); audience(k); snail(k);
    k.start([0, 0, 0], 0);
    const Y = SHELF.y;
    k.main([S([0, 0, 0], 8, { tag: 'line' }), S([0, 0, 16], 8), S([0, 0, 32], 8), S([0, 0, 50], 8, { tag: 'alley' }), S([0, 0, 68], 8), S([0, 0, 87], 8), ...arc(-30, 102, 30, 0, -90, 0, 0, 8, 5), ...a.nodes(9, { w: 6 }).slice(1, -1), S([-91, 5, 132], 5, { jump: 'tap' }), S([-111, 1.6, 132], 5, { tag: 'cup' }), S([-122, 4.8, 132], 6), ...b.nodes(9, { w: 6 }).slice(1),
      S([-198, 9, 78], 7, { tag: 'tower' }), S([-198, 8.8, 62], 5), S([-198, 8.4, 48], 5, { tag: 'cm' }), S([-198, 7.8, 34], 5), ...PAGE_WAY.filter((_, i) => i % 2 === 1).map((q, i) => S(q.p, 7.5, i === 4 ? { tag: 'gate' } : {})), ...tagged(cw.nodes(9).slice(1), [['pond', -128, -102.5], ['fork', -108, -115], ['face', -64, -72]]), ...dr.nodes(9).slice(1, -1),
      S([-134.2, 2, -30], 6, { air: true, tag: 'pad' }), ...FLIGHT.slice(0, -1).map((p) => S(p, 6, { air: true })), S([-88, Y, -150], 8), S([-70, Y, -150], 8), S([-50, Y, -150], 8, { tag: 'shelf' }), ...arc(-28, -122, 28, 90, 0, Y, Y, 8, 5), S([0, Y, -110], 7, { jump: 'glide', tag: 'edge' }), S([0, 0, -24], 9, { tag: 'home' }), S([0, 0, -7], 9)]);
    k.alt('rooftops', { from: 'line', to: 'tower', weight: 0.35, skill: 0.4 }, [S([-2, 0, 8], 6), S([-8, 0, 21], 4), S([-11.4, 0, 31], 3), S([-11.6, 2.8, 40.2], 2.6, { jump: 'tap' }), S([-14, BUS.top, 53], 4), S([-17.2, BUS.top, 66], 4, { jump: 'hold' }), S([-20.6, STATION.top, 80.4], 4), S([-28, STATION.top, 89.4], 2.4), S([-33.3, STATION.top, 95.3], 2, { air: true }), ...WIRE.slice(1).map((p) => S(p, 2, { rail: true })), ...b.frames.filter((f) => f.s > 26 && f.s < b.length - 18).filter((_, i) => i % 6 === 0).map((f) => S(onRoll(f), 4)), S(onRoll(b.at(b.length - 18.4)), 4, { air: true }), S([-198, 9, 81.5], 6)]);
    k.alt('backstage', { from: 'alley', to: 'cup', weight: 0.3, skill: 0.2 }, [S([-4, 0, 63], 5), ...BACKWAY.slice(0, 4).map((q) => S(q.p, 4)), S(behind(34, -3, 0.02), 3, { jump: 'hold' }), ...[40, 57].map((s) => S(behind(s, -0.6, 4), 2, { wall: 'R' })), S(behind(74, -0.6, 4), 2, { wall: 'R', jump: 'hold' }), ...BACKWAY.slice(-2).map((q) => S(q.p, 4))]);
    k.alt('castle', { from: 'cm', to: 'pond', weight: 0.35, skill: 0.3 }, [S([-196.5, 7.9, 36], 4), S([-194, 7.4, 25], 4), S([-190, 7, 14], 4), S([-187.6, 8.6, 6], 3), S([-187, 13.4, -9], 3, { jump: 'tap' }), S([-185, WALL.y, -21], 3.2), S([-185, WALL.y, -36], 3.2), S([-185, WALL.y, -50], 2), S([-185, WALL.y, -56], 2, { air: true }), ...FLAGS.slice(1).map((p) => S(p, 2, { rail: true }))]);
    k.alt('boats', { from: 'gate', to: 'face', weight: 0.3, skill: 0.5 }, [...MAP_LINE.slice(1, -1).map((p) => S(p, 4)), S(LEAP, 4, { air: true }), S(aboard(0, -7), 3.4), S(aboard(0, 6), 3.4, { jump: 'tap' }), S(aboard(1, -7), 3.4), S(aboard(1, 6), 3.4, { jump: 'tap' }), S(aboard(2, -7), 3.4), S(aboard(2, 7), 3.4), ...LANDING.map((q) => S(q.p, 4))]);
    const roof = dr.frames.filter((f) => f.s > 118 && f.s < dr.length - 9).filter((_, i) => i % 6 === 0).map((f) => S([f.pos.x, f.pos.y + hollow(f.s)[1] + 0.8, f.pos.z], 5));
    k.alt('back', { from: 'fork', to: 'pad', weight: 0.35, skill: 0.5 }, [S([-88, 0, -106], 4), S([-82.5, 0, -98], 4), S([-81, 0, -86], 4), S([-81, 0, -70], 4), S([-81, 2.2, -58], 4, { jump: 'glide' }), S([-82, 18.2, 43], 5), ...roof.slice(1, -1), { ...roof[roof.length - 1], air: true }]);
    k.alt('marbles', { from: 'shelf', to: 'line', weight: 0.35, skill: 0.4 }, [...mr.nodes(9), S([-6, 0, -15], 5)]);
    finish(k); return k.killBelow(-20).finish();
  },
};
