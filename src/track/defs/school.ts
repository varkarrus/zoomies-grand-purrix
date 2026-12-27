// KITTEN SCHOOL. An attic playroom on a rainy afternoon, 10 units per metre: one lap that needs every move once, and then a nap.
//
// THE LAP, 1200 long (heights in brackets; +x is to the LEFT on the map). In school the kitten runs it alone, at 50 cc: 24 a second, about 45 s.
//   lane 1 (z -76, +x)   run ......... start, past the class, toward the blackboard and the teacher (asleep)
//   right, right (r 32)  drift ....... round the desk, IN at the wardrobe doors, out of its back into the snow and the room, round again
//   lane 2 (z 66, -x)    jump ........ toy bricks: hop (1.5), hop (3), hop (4.5), leap over the cushions
//                        trick ....... up a picture book (8.3) and over the moon; a pillow throws you back up to do it again
//   right-hand hairpin   vault ....... over the toy chest (5.5) in the inside of the bend                       | easy: round it
//   lane 3 (z 8, +x)     climb ....... the road goes straight up a cat tree: ramp and sisal to 8.5, ramp and sisal to 18
//                        wall-run .... along the back of the bookcase                                          | easy: through the hammock (11.5)
//                        wall-jump ... between bookcase and doll's house                                       | easy: through the ball pit (15.6)
//   left-hand bend       rail ........ the railing of the toy railway, up to the wardrobe roof (27); it ends on a suitcase, two higher | easy: between the rails
//   lane 4 (z -33, -x)   glide ....... off the wardrobe, across the whole room, onto the target; whoever does not glide just lands sooner
//                        items ....... boxes, and cardboard cats to try them on
//   right-hand hairpin   zoomies ..... back to lane 1, everything in the way can be knocked over; the sun comes out, the board over the finish turns
//
// THE FOUR SHORTER WAYS (seconds won over a whole solo lap at skill 0.95, 50 / 150 cc): chest 2.1 / 1.0, wall 2.4 / 1.7, kick 1.3 / 0.9, railing 1.2 / 0.7.
// Whoever never presses jump, or always at the wrong moment, still gets round in about 50 s at 50 cc: flat bricks before the hops, ramps before the sisal. Keep it that way.
// Set pieces wait for the kitten, not for the clock: `since()` in school_plan counts from the moment somebody enters a trigger zone.
//
// Files: school_plan (every number, and the routes), school_look (colours, carpet, crayons, light), school_room (the attic, the class, the sun, the arch), school_low
// (furniture on the floor), school_high (above it: cat tree, bookcase, hammock, judges), school_chalk (the drawings), school_toys (globe, planes, tent ...), school_joinery
// (mouldings and handles the furniture shares), school_wardrobe (and the snow in it), school_station (toy railway), school_house (doll's house), school_walls (what hangs on
// them), school_corners (what stands in them), school_antics (gags that wait for somebody), school_marks (paint and wear on the floor). Here: what is loose, the lessons, the order.
import type { Hex, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { CATHEAD, FISH, HEART, STAR, decals, face, flat, gloss, grow, mirror, oval, paint, stroke, type P2 } from '../props/home.ts';
import * as K from '../props/knockables.ts';
import { C, STYLE, TOYS, carpet, chalkRoad, materials } from './school_look.ts';
import { ACROSS, ALONG, BALANCE, BOOK, LANE1, LANE2, LANE4, LINE, LINK, MAIN, OVER, ROAD_A, ROAD_B, TREE, UP, WARDROBE } from './school_plan.ts';
import { alphabet, arch, attic, classroom, cloakroom, lamps, sunshine, teacher } from './school_room.ts';
import { boards, curved } from './school_chalk.ts';
import { walls } from './school_walls.ts';
import { corners } from './school_corners.ts';
import { antics } from './school_antics.ts';
import { marks } from './school_marks.ts';
import { drum, globe, planes, rockingFish, tent, train } from './school_toys.ts';
import { book, bricks, chest, fences, pillow } from './school_low.ts';
import { bookcase, catTree, hammock, landing } from './school_high.ts';
import { corridor } from './school_house.ts';
import { railway, station } from './school_station.ts';
import { takeoff, wardrobe } from './school_wardrobe.ts';

/** The lessons: a card appears where the kitten crosses one of these. */
function lessons(k: TrackKit): void {
  const at = (name: string, x: number, y: number, z: number, w: number, h: number, d: number): void => { k.zone('trigger', [x, y + h / 2, z], [w, h, d], { name: `lesson:${name}` }); };
  at('run', LINE + 6, -1, LANE1, 4, 16, 34); at('drift', 74, -1, LANE1, 4, 16, 34); at('jump', 106, -1, LANE2 - 1, 4, 16, 34); at('trick', 27, 3, LANE2, 4, 16, 30); at('vault', -60, -1, LANE2, 4, 16, 34); at('climb', -88, -1, 14, 4, 16, 28);
  at('wallrun', -57, 11.5, 10, 6, 18, 22); at('walljump', 9, 8, 10, 4, 26, 22); at('rail', 66, 12, 4.4, 4, 20, 9); at('glide', 108, WARDROBE.y - 1, -30, 4, 16, 24); at('items', 2, -1, LANE4, 4, 46, 50); at('zoomies', -76, -1, LANE1, 4, 16, 34); at('done', LINE - 16, -1, LANE1, 4, 16, 34);
}

/** Cardboard cats to throw things at, skittles, and other things that had it coming. */
function loose(k: TrackKit): void {
  // cut out and painted by the younger ones; three expressions, two of them on purpose
  const outline: P2[] = curved(mirror([[0, 2.2], [0.55, 2.1], [0.82, 1.5], [1.02, 0.85], [1.12, 0.3], [0.9, 0], [0, 0]]), 3); (['shock', 'grin', 'smug'] as const).forEach((mood, i) => k.knockKind(`dummy${i}`, { radius: 1, height: 3.6, sound: 'paper', build: () => {
    const coat = ['#f3a049', '#8f8bab', '#fff0d8'][i] as Hex, mark = ['#dd7c30', '#6f6a90', '#c98f63'][i] as Hex, card = '#d9a56b'; k.extrude(grow(outline, 1.12, 1.06), 0.16, paint(card)); k.extrude(grow(CATHEAD, 1.28, 1.2, 0, 2.62), 0.16, paint(card)); k.extrude(curved([[0.8, 0.3], [1.5, 0.35], [1.9, 1], [1.6, 1.8], [1.95, 1.9], [2.35, 1], [1.8, 0], [0.8, 0]], 3), 0.16, paint(card)); // the card, and on it the paint
    k.add(flat(grow(outline, 0.96, 0.96, 0, 0.07)), paint(coat, [0, 0, 0.09])); k.add(flat(grow(CATHEAD, 1.13, 1.05, 0, 2.62)), paint(coat, [0, 0, 0.11], { id: 0.45 })); for (const s of [-1, 1]) { k.add(flat([[s * 0.5, 3.36], [s * 0.86, 3.2], [s * 0.8, 3.62]]), paint('#ffb9a8', [0, 0, 0.13])); k.add(stroke([[s * 0.42, 0.62], [s * 0.45, 0.46], [s * 0.42, 0.3]], 0.12), paint(mark, [0, 0, 0.12])); } for (const x of [-0.3, 0, 0.3]) k.add(stroke([[x, 3.2], [x * 0.85, 3], [x * 0.7, 2.84]], 0.2), paint(mark, [0, 0, 0.13]));
    k.add(stroke(curved([[0.9, 0.17], [1.75, 0.3], [2.1, 1.05], [1.72, 1.72]], 4), 0.42), paint(coat, [0, 0, 0.1]));
    decals(k, face(mood), [0, 2.36, 0.13], { scale: 1.02 }); for (const [r, c, z] of [[0.62, C.rasp, 0.12], [0.42, C.cream, 0.14], [0.2, C.rasp, 0.16]] as const) k.add(flat(oval(r, r, 32)), paint(c, [0, 1.02, z])); k.box(1.9, 0.22, 1.5, paint(C.timber)); k.box(0.24, 2.4, 0.24, paint(C.timber, [0, 0.1, -0.2]));
  } }));
  // skittles, asleep on their feet: they have been through this before
  k.knockKind('skittle', { radius: 0.6, height: 2.7, sound: 'wood', build: () => {
    k.lathe([[0, 0], [0.4, 0], [0.48, 0.1], [0.6, 0.42], [0.65, 0.75], [0.6, 1.08], [0.46, 1.38], [0.33, 1.6], [0.3, 1.74], [0.37, 1.9], [0.45, 2.1], [0.46, 2.26], [0.38, 2.48], [0.2, 2.62], [0, 2.66]], gloss(C.white, undefined, { sides: 20 })); for (const [y, r] of [[1.52, 0.385], [1.72, 0.32]]) k.torus(r, 0.05, gloss(C.rasp, [0, y, 0], { seg: 20, sides: 6 }));
    for (const s of [-1, 1]) { k.cone(0.17, 0.4, gloss(C.white, [s * 0.25, 2.42, 0], { sides: 10, rot: [0, 0, -s * 14] })); k.cone(0.1, 0.27, gloss('#ffb9a8', [s * 0.25, 2.44, 0.09], { sides: 8, rot: [0, 0, -s * 14] })); } decals(k, face('sleep'), [0, 2.1, 0], { ball: [0.46, 0.5, 0.46], scale: 0.44 });
  } });
  TOYS.slice(0, 5).forEach((c, i) => k.knockKind(`cube${i}`, { radius: 0.85, height: 1.6, sound: 'wood', build: () => { k.box(1.6, 1.6, 1.6, paint(C.beech)); for (const r of [0, 90, 180, 270]) k.group({ rot: r }, () => { k.box(1.24, 1.24, 0.06, paint(c, [0, 0.18, 0.8])); k.add(flat(grow([FISH, STAR, HEART, CATHEAD, FISH][(i + r / 90) % 5], 0.46, 0.46, 0, 0.8)), paint(C.cream, [0, 0, 0.845])); }); } }));
  for (const [i, [x, z]] of [[-103, -47], [-100, -53.5], [-107, -58], [-101, -63], [-104, -69], [-93, -73], [-86, -79]].entries()) k.knock(`dummy${i % 3}`, [x, 0, z], { rot: 90 + (z + 33) * 4, scale: 1.25 });
  const pins = (x: number): void => { for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) k.knock('skittle', [x + r * 2.2, 0, LANE1 + (i - r / 2) * 2.5], { rot: -90 + (i - r / 2) * 9, scale: 1.15 }); }; pins(-68); pins(-22);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) k.knock(`cube${(i * 2 + r) % 5}`, [-48 + r * 3, 0, LANE1 + (i - 3) * 2.3 + r * 1.1], { rot: (i * 31) % 40 });
  (['vase', 'pot', 'bottle', 'jar', 'vase', 'pot', 'vase'] as const).forEach((n, i) => K.knock(k, n, [-34 + (i % 2) * 2.4, 0, LANE1 + (i - 3) * 2.4], { color: TOYS[(i * 2) % 7], scale: 1.5, rot: i * 50 }));
}

function goodies(k: TrackKit): void {
  k.start([LINE, 0, LANE1], 90, { width: 12 }); k.items([-38, 0, LANE4], -90, { count: 6, gap: 2.8 }); k.items([-60, 0, LANE4], -90, { count: 4, gap: 4 });
  k.boostPad([54, 0.1, LANE1], 90, { w: 7 }); k.boostPad([LINK, 0.1, 8], 0, { w: 7 });
  k.kibble([[24, 0, LANE1], [44, 0, LANE1]], 4); k.kibble([[112, 0, -70], [122, 0, -61], [128, 0, -50]], 4); k.kibble([[127, 0, 47], [119, 0, 58], [108, 0, 64]], 4); for (const [x, y] of [[76, 3.4], [62, 4.9], [49, 6.4]]) k.kibble([[x, y, LANE2], [x - 1, y, LANE2]], 1, 0.6);
  k.kibble([[41, 7.8, LANE2], [35.5, 8.6, LANE2], [30, 7.4, LANE2]], 3, 0.6); k.kibble([[BOOK.x0 - 4, 12, LANE2], [BOOK.x0 - 12, 14.4, LANE2], [BOOK.x0 - 20, 12, LANE2]], 4, 0.6); k.kibble([[-84, 5, 55.6], [-92, 5.5, 52.6], [-100, 5.5, 47.6]], 3); k.kibble([[-74.6, 2.4, 11], [-70.4, 4.4, 11], [TREE.x0 - 0.9, 7, 11]], 3, 0);
  k.kibble([[-24, 20.4, 1.2], [20, 20.4, 1.2]], 6, 0.6); k.kibble([[52, 21, 1.4], [62, 22, 4.6], [71, 22, 7.6]], 4, 0.6); k.kibble([[79, 22.4, 6.4], [87, 21, 4]], 2, 0.6); k.kibble([[111, 24.6, -0.6], [116.2, 26.4, -12.5], [112, 28.6, -23]], 4, 0.5);
  k.kibble([[74, 31, LANE4], [40, 26.4, LANE4], [4, 16, LANE4], [-22, 6, LANE4]], 8, 0.6); k.kibble([[-99, 0, -44], [-105, 0, -54], [-100, 0, -67]], 4);
}

export const track: TrackDef = {
  info: INFO.school,
  build() {
    const k = new TrackKit(INFO.school, STYLE);
    materials(k); attic(k); lamps(k); arch(k); teacher(k); classroom(k); wardrobe(k); bricks(k); book(k); pillow(k); chest(k); fences(k); catTree(k); bookcase(k); hammock(k); corridor(k); railway(k); station(k); takeoff(k); landing(k);
    boards(k); alphabet(k); cloakroom(k); walls(k); corners(k); antics(k); sunshine(k); globe(k); train(k); k.group({ at: [-85.2, 0, -54.5] }, () => drum(k)); tent(k); rockingFish(k); marks(k); planes(k);
    carpet(k, ROAD_A); carpet(k, ROAD_B); chalkRoad(k, [{ p: [TREE.x1, TREE.y2, 11], w: 7 }, { p: [-47, UP, 10.4], w: 7 }, { p: [TREE.x2, UP, 8.4], w: 7 }]); chalkRoad(k, [{ p: [32.4, UP, 8], w: 6 }, { p: [38, UP, 6.6], w: 4.8 }, { p: [43.8, UP, 4.9], w: 4 }]);
    lessons(k); loose(k); goodies(k);
    k.main(MAIN);
    k.alt('chest', { from: 'chest', to: 'den', weight: 0.5, skill: 0.2 }, OVER);
    k.alt('wall', { from: 'shelf', to: 'post', weight: 0.5, skill: 0.25 }, ALONG);
    k.alt('kick', { from: 'post', to: 'bridge', weight: 0.5, skill: 0.35 }, ACROSS);
    k.alt('railing', { from: 'porch', to: 'down', weight: 0.5, skill: 0.25 }, BALANCE);
    return k.killBelow(-14).flyover(
      { from: [138, 48, -20], to: [40, 30, -38], lookFrom: [60, 16, -26], lookTo: [-60, 2, -40], dur: 4 }, // off the wardrobe, across the room
      { from: [-124, 7, 22], to: [-78, 31, 13], lookFrom: [-60, 14, 10], lookTo: [40, 17, 9], dur: 4 }, // up the cat tree: hammock, doll's house, globe
      { from: [120, 12, -64], to: [-8, 7, LANE1], lookFrom: [148, 9, -78], lookTo: [60, 8, LANE1], dur: 3.6 }, // the teacher, then back to the start
    ).finish();
  },
};
