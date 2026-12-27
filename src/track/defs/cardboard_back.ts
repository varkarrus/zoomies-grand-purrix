// REDUCE, REUSE, REVERSE: the Backside of Cardboard Kingdom. The evening before recycling day. The lamp is on, there is light in the paper windows, and the town is being packed away.
// The start is where it was and faces the other way (1365 units, 33.5 s at 150 cc):
//    0   Main Street, heading -z along x 0; at its end a ramp into a rubber band, which throws everybody up to the shelf. Whoever runs past the ramp takes the marble lift (1.4 to 2.8 s slower)
//  130   the shelf y 44, past the dominoes and the runway, L through the hole in the painted sky
//  215   five plastic bottles without bottoms, with loo paper unrolled through them: down to (-135, 2, -37)      round inside
//  385   in under the dragon's tail, L round its heart, out between its teeth                                    torchlight
//  600   L130 round the paper cats, R over the pond on lolly sticks, L130 round the felt pens, up the bookmark into the castle book, which opens and shuts as before
//  940   the ruler, the shoe box, the second roll; a hop off a paper cup that has been trodden on; the first roll, and L home
//
// Other ways, with what they pay at skill 0.95, at 50 and at 150 cc:
//   dive       shelf -> pad     straight on at the end of the runway, off a ramp and through a stripy hoop: a cannon past the foil moon          1.7 and 1.4 s
//   back       spout -> fork    a washing-up sponge onto the dragon's tail, up its back, a glide down its own fire, the plank inside the bend    2.1 and 1.4 s, even at 200 cc; item boxes
//   boats      face -> gate     three paper boats, the last with a spring in it, up into the book by the postern                                 2.9 and 2.2 s
//   castle     pond -> cm       up the string of flags, in by one window, along the wall, out by the other                                       2.4 and 0.9 s
//   rooftops   tower -> steps   a sponge on the shoe box: on top of the second roll, the telephone wire, station, bus                            2.7 and 0.6 s, narrow
//   backstage  cup -> alley     off the cup to the left, along the paper road behind the houses                                                  0.9 and 0.7 s
//   flat       cm -> alley      LAST LAP ONLY: when the first cat comes through the castle, four houses in front of it on the shore of the paint fold flat one after the other, and what is flat is road. They fall
//                               on nobody: nothing drivable leads there before they lie. 3.2 and 1.6 s, 1.5 s at 200 cc. Main Street folds as well, behind whoever is in the lead: more road for those who come after
//
// Bales of flattened houses stand wherever one could leave the road and come back to it much later.
//
// cardboard_back_plan.ts     measurements, lines of roads and flights                 cardboard_back_look.ts   night, lamps, the sky with a side rolled up
// cardboard_back_road.ts     sling, lift, bottles, dive, sponges, the cup, bales      cardboard_back_street.ts   houses that fold, houses that are a road
// cardboard_back_life.ts     pads and boxes, signs, lorry, somebody in a box, crowd   the rest is the front's own scenery, asked for its `back`
import type { RouteNode, TrackData, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { aloft, pavement, roundabout, smallParts, stores } from './cardboard_bits.ts';
import { backstage, BACKWAY, barriers, bunting, BUS, mainStreet, onRoll, park, roofs, spill, startArch, STATION, tubes } from './cardboard_city.ts';
import { colouring, crocodile, dinosaur, mug, pots, theatre } from './cardboard_desk.ts';
import { dragon, fire, hollow, lava, mountains } from './cardboard_dragon.ts';
import { bedroom } from './cardboard_room.ts';
import { arc, hangings, table } from './cardboard_set.ts';
import { RUNWAY, shelf } from './cardboard_shelf.ts';
import { aboard, boats, book, castle, causeway, FLAGS, LANDING, LEAP, MAP_LINE, PAGE_WAY, popUp, river, ruler, WALL } from './cardboard_sights.ts';
import { lamps, mats, paperSky, STYLE, universe } from './cardboard_back_look.ts';
import { crowd, finish, goodies, loose, lorry, notices, notThisBox, pads, putOut, sponges, springBoat } from './cardboard_back_life.ts';
import { CHUTE, DIVE, DIVE_GATE, LEG_UP, LIFT_WAY, onRaft, PLANK, RAFT, RAMP, reversed, S, SETTLED, SHOT, SPONGE, TURN, UP, WIRE_DOWN } from './cardboard_back_plan.ts';
import { arrows, bottles, dive, fences, lift, pad, plank, sling, squashed, turnOff } from './cardboard_back_road.ts';
import { corner, rafts, street } from './cardboard_back_street.ts';

export const info = INFO['cardboard-b'];

/** Names the node nearest to a spot, so that a side way can leave or join there. */
const tagged = (nodes: RouteNode[], at: [string, number, number][]): RouteNode[] => { for (const [tag, x, z] of at) { let b = 0; nodes.forEach((n, i) => { if (Math.hypot(n.p[0] - x, n.p[2] - z) < Math.hypot(nodes[b].p[0] - x, nodes[b].p[2] - z)) b = i; }); nodes[b] = { ...nodes[b], tag }; } return nodes; };

export const track: TrackDef = {
  info,
  build(): TrackData {
    const k = new TrackKit(info, STYLE); mats(k);
    table(k); paperSky(k); hangings(k); bedroom(k, true); universe(k); lamps(k); smallParts(k); k.deco(() => { pavement(k, true); roundabout(k); crocodile(k); dinosaur(k); mug(k); pots(k); colouring(k); }); theatre(k);
    mainStreet(k); startArch(k, true); bunting(k); park(k); barriers(k); const { a, b } = tubes(k, true); aloft(k, b); spill(k, true); roofs(k, WIRE_DOWN); backstage(k, true); stores(k); ruler(k, true); book(k, true); popUp(k, true); castle(k, true); river(k); const cw = causeway(k); boats(k, (i) => springBoat(k, i), true); const dr = dragon(k, true); fire(k, true); lava(k); mountains(k); shelf(k, true);
    sling(k); lift(k); turnOff(k); bottles(k); dive(k); pad(k); plank(k); squashed(k); fences(k); arrows(k); street(k); rafts(k); corner(k); lorry(k); notThisBox(k); putOut(k); notices(k); sponges(k); const roads = { a, b, dragon: dr }; pads(k, roads); goodies(k, roads); loose(k); crowd(k);
    k.start([0, 0, 0], 180);
    const ends = arc(-30, 102, 30, 0, -90, 0, 0, 8, 5), up = RAMP.top;
    k.main([S([0, 0, 0], 8, { tag: 'line' }), S([0, 0, -16], 8), S([0, 0, -32], 8, { tag: 'aim' }), S([0, 0, -46], 5), S([0, up, -61.6], 5, { air: true }), ...SHOT.slice(0, -1).map((p) => S(p, 6, { air: true })), S([0, UP, -115], 8, { tag: 'up' }), ...reversed(RUNWAY.slice(2, -1).map((q) => S(q.p, 8))), S([-42, UP, -150], 8), S([-60, UP, -150], 8, { tag: 'shelf' }), ...TURN.map((q) => S(q.p, 7)), ...CHUTE.map((q, i) => S(q.p, 6, i === CHUTE.length - 3 ? { tag: 'spout' } : i === CHUTE.length - 1 ? { tag: 'pad' } : {})),
      ...reversed(dr.nodes(9).slice(1, -1)), ...tagged(reversed(cw.nodes(9).slice(1)), [['pond', -128, -102.4], ['fork', -118, -107.8], ['face', -64, -72]]), ...reversed(PAGE_WAY.filter((_, i) => i % 2 === 1).map((q, i) => S(q.p, 7.5, i === 4 ? { tag: 'gate' } : {}))), S([-198, 7.8, 34], 5, { tag: 'cm' }), S([-198, 8.4, 48], 5), S([-198, 8.8, 60], 5, { tag: 'tower' }), S([-198, 9, 76], 6.5),
      ...reversed(b.nodes(9, { w: 6 }).slice(1)), S([-114, 5, 132], 6, { tag: 'cup' }), S([-106, 6, 132], 6, { jump: 'tap' }), S([-90, 5, 132], 5), ...reversed(a.nodes(9, { w: 6 }).slice(1, -1)), ...reversed(ends), S([0, 0, 87], 8), S([0, 0, 68], 7), S([-1, 0, 50], 6, { tag: 'alley' }), S([-1, 0, 32], 6), S([0, 0, 14], 8, { tag: 'steps' })]);

    k.alt('lift', { from: 'aim', to: 'up', weight: 0.12, skill: 0 }, [S([7.6, 0, -46], 2), S([7.6, 0, -58], 2), S([3, 0, -67], 4), S([0.6, 0, -80], 6), ...LIFT_WAY.filter((_, i) => i % 2 === 0).slice(0, -1).map((p) => S(p, 5, { air: true }))]);
    k.alt('dive', { from: 'shelf', to: 'pad', weight: 0.5, skill: 0.3 }, [S([-74, UP, -151], 5), S([-92, UP, -152.4], 4), S([-103, UP + 1.8, -152.4], 4, { air: true }), S(DIVE_GATE, 4, { air: true }), ...DIVE.slice(0, -1).map((p) => S(p, 5, { air: true }))]);
    const roof = reversed(dr.frames.filter((f) => f.s > 88 && f.s < dr.length - 16).filter((_, i) => i % 6 === 0).map((f) => S([f.pos.x, f.pos.y + hollow(f.s)[1] + 0.8, f.pos.z], 5)));
    k.alt('back', { from: 'spout', to: 'fork', weight: 0.35, skill: 0.5 }, [S([-130.4, 2.4, -49], 3.4), S([-126.6, 2.05, -44], 3.4), S([SPONGE.x, 2.3, SPONGE.z], 3.4, { air: true }), ...roof.slice(0, -1), { ...roof[roof.length - 1], jump: 'glide' }, S([-75, 15, -14], 5, { air: true }), S([-79.5, 9, -48], 5, { air: true }), S([-81.2, 0, -84], 5), ...PLANK.slice(1).map((q) => S(q.p, 4.6))]);
    k.alt('boats', { from: 'face', to: 'gate', weight: 0.3, skill: 0.5 }, [...reversed(LANDING.map((q) => S(q.p, 4))), S(aboard(2, 7), 3.4), S(aboard(2, -6), 3.4, { jump: 'tap' }), S(aboard(1, 7), 3.4), S(aboard(1, -6), 3.4, { jump: 'tap' }), S(aboard(0, 7), 3.4), S(aboard(0, -5.8), 3, { air: true }), S(LEAP, 4, { air: true }), ...reversed(MAP_LINE.slice(1, -1).map((p) => S(p, 4)))]);
    k.alt('castle', { from: 'pond', to: 'cm', weight: 0.35, skill: 0.3 }, [S([-130.4, 1.1, -101.8], 3, { jump: 'tap' }), ...reversed(FLAGS.slice(1, -1).map((p) => S(p, 2, { rail: true }))), S([WALL.x, WALL.y, -50], 2), S([WALL.x, WALL.y, -36], 3.2), S([WALL.x, WALL.y, -21], 3.2), S([WALL.x, WALL.y, -17.6], 3.2, { air: true }), S([-187, 13.4, -9], 3, { jump: 'glide' }), S([-194, 8, 24], 4)]);
    const over = b.frames.filter((f) => f.s > 10 && f.s < b.length - 18).filter((_, i) => i % 6 === 0);
    k.alt('rooftops', { from: 'tower', to: 'steps', weight: 0.35, skill: 0.4 }, [S([-193, 9, 74], 3), S([LEG_UP.x, 9.3, LEG_UP.z], 3, { air: true }), ...reversed(over.map((f) => S(onRoll(f), 4))), ...reversed(WIRE_DOWN.slice(1).map((p) => S(p, 2, { rail: true }))), S([-33.3, STATION.top, 95.3], 2, { air: true }), S([-28, STATION.top, 89.4], 2.4), S([-20.6, STATION.top, 80.4], 4, { jump: 'tap' }), S([-17.2, BUS.top, 66], 4), S([-13.4, BUS.top, 49], 4, { air: true }), S([-11.6, 2.8, 40], 2.6), S([-11.4, 0.1, 31], 3), S([-7, 0, 23], 5)]);
    const home = reversed(BACKWAY.slice(0, 4).map((q) => S(q.p, 4)));
    k.alt('backstage', { from: 'cup', to: 'alley', weight: 0.3, skill: 0.2 }, [S([-109, 5.6, 130], 5, { air: true }), S([-97, 0.02, 121.4], 4), S([-86, 0.02, 114.6], 4), S([-66, 0.02, 110.6], 4), S([-53, 0.02, 107.4], 4), S([-42, 0.02, 102.2], 4), ...home]);
    k.alt('flat', { from: 'cm', to: 'alley', weight: 0.6, skill: 0, when: 'final', settle: SETTLED }, [S([-197.4, 8.7, 58], 5), S([-191, 8.95, 67], 5), S([-185, 9, 75], 5), S([-180, 9, 84.6], 5), S(RAFT.a, 5.5), S([-165, 4.7, 93.8], 6), S(RAFT.b, 6), S(onRaft(0.33), 6), S(onRaft(0.66), 6), S(RAFT.c, 6), S([-84, 0.02, 114], 5), S([-66, 0.02, 110.6], 5), S([-53, 0.02, 107.4], 5), S([-42, 0.02, 102.2], 5), ...home]);
    finish(k); return k.killBelow(-20).finish();
  },
};
