// BREAKFAST DASH. One sunny, gigantic kitchen; 10 units per metre. The reference track: read this to see how a track is organised.
//
// The lap (clockwise, seen from above with +z up and +x to the LEFT):
//   start straight (z -78, heading +x) -> under or over the dining table (x 113, heading +z) -> cat ramp to the worktop (z 92, y 9, heading -x)
//   -> out of the window, along the flower box -> back in, bounce on the washing-up foam, down to the floor -> lane A (z 8, heading +x) past the
//   Human's slippers -> U-turn -> lane B (z -34, heading -x) beside or over the island -> hairpin -> start.
//   On the final lap his coffee begins to work, and he walks half as fast again.
// Ways up: the table (chair, then the top), the island (vault!), the toaster (launches you to the shelf, then a cable down to lane A), the Cereal
// Crossing (loops floating in the spilled milk), and the belly flop: off the breadboard instead of out of the window, right across the milk. Whoever falls off the worktop lands in the milk: slow, wet, white.
//
// The road is always a rug, a towel or a trail, and it always has paw prints on it. Rugs that carry straight on have a border, corners are round rugs.
//
// How it is organised: here is only where everything stands, what is loose, and the routes. Each piece is a function that builds around its own origin
// and brings its own clutter, so that it works inside any k.group(...):
//   kitchen_room      palette, brushes (matte, shiny, steel, ...), materials, the shell of the room, sunbeams, rugs
//   kitchen_worktop   worktop and cat ramp, toaster, sink, shelf, the milk and its cereal    kitchen_table    table, chairs, cookbook, ironing board, newspaper
//   kitchen_island    the island and its rack                                                kitchen_garden   flower box, front of the house, garden and village
//   kitchen_things    fridge, dresser, range, egg-box grandstand, start arch, big shelf      kitchen_walls    door, pantry, laundry, pictures, presents, a fish
//   kitchen_life      the Human, bunting; most other things that move live in the piece they belong to
//   kitchen_middle    buffet and pews: what one has to go round in the two round bends; and the lids of the egg boxes
//   kitchen_edges     sausage dog, garland, cheese, cat gate, towels: soft things on the outside of the bends, for everybody who brakes too late
// Order of work, if you want to copy it: routes with boxes -> light and palette -> big shapes -> road -> clutter -> loose things, cats, signs -> movement.
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as K from '../props/knockables.ts';
import { BLUE, BUTTER, CORAL, INK, SAGE, SHELF, SILL, SUN, TABLE, TEAL, TOMATO, TOP, WALNUT, chequers, kitchenMats, matte, room, roundRug, runnerRug, sunbeams } from './kitchen_room.ts';
import { catGate, cheese, draughtDog, garland, towels } from './kitchen_edges.ts';
import { facade, flowerbox, garden } from './kitchen_garden.ts';
import { island } from './kitchen_island.ts';
import { bunting, human } from './kitchen_life.ts';
import { buffet, helping, lids, pews } from './kitchen_middle.ts';
import { chair, cookbook, ironing, newspaper, table } from './kitchen_table.ts';
import { backDoor, laundry, mousehole, noticeboard, pantry, portraits, presents, sacks, trophy, vacuum } from './kitchen_walls.ts';
import { LOOPS, milk, shelf, toaster, worktop } from './kitchen_worktop.ts';
import { arch, clothesHorse, dresser, etagere, fan, fridge, grandstand, here, menu, note, range, spareRoad } from './kitchen_things.ts';

export { SHELF, TABLE, TOP, kitchenMats, room, roundRug, runnerRug, sunbeams };
export { bunting, chair, cookbook, facade, flowerbox, garden, human, ironing, island, milk, newspaper, shelf, table, toaster, worktop };
export { backDoor, cheese, draughtDog, garland, laundry, mousehole, noticeboard, pantry, portraits, presents, sacks, towels, trophy, vacuum };
export { arch, clothesHorse, dresser, etagere, fan, fridge, grandstand, here, menu, note, range, spareRoad };

// --------------------------------------------------------------------------------------------- where it all stands

/** The jump up to the island: a breadboard on two cookbooks. */
function rampForTheYoung(k: TrackKit): void {
  const a = (-Math.atan2(3.2, 10.5) * 180) / Math.PI; k.wedge(9, 3.2, 10.5, { mat: 'block', only: 'collision', surf: 'ramp' });
  k.deco(() => { k.group({ at: [0, 1.6, 0], rot: [a, 0, 0] }, () => { k.box(9, 0.7, 11, { mat: 'block', at: [0, -0.7, 0], round: 0.3 }); for (const s of [-1, 1]) k.box(0.5, 0.3, 10.4, matte(TOMATO, [s * 4, -0.12, 0])); k.cyl(0.5, 0.06, matte(WALNUT, [3, 0.01, -4.6], { sides: 14 })); }); k.box(7.6, 0.9, 4.4, matte(TEAL, [0.3, 0, 2.8], { rot: 4 })); k.box(7, 0.8, 2.1, matte(TOMATO, [0, 0.9, 4], { rot: -5 })); });
  k.group({ at: [0, 1.6, 0], rot: [a, 0, 0] }, () => k.sign({ at: [0, 0.06, 0.4], rot: [-90, 180, 90], size: [7, 6.4], icon: 'chevrons', fg: TOMATO }));
}

/** Kibble shows the way, above all the ways up. */
function kibbles(k: TrackKit, cable: V3[]): void {
  k.kibble([[40, 0, -78], [58, 0, -78]], 4); k.kibble([[107.4, 0, -10], [112, 0, 4], [118, 0, 17]], 4); k.kibble([[76, 0.9, 76], [44, 8.4, 76.6]], 4); k.kibble([[34, TOP, 79.6], [20, TOP, 86], [6, TOP, 92.4]], 4); k.kibble([[-78, SILL, 109.6], [-90, SILL, 109], [-101, SILL, 106.5]], 4);
  k.kibble([[-118.6, 12.6, 88], [-120.4, 10.6, 76], [-121.8, 6, 65]], 3); k.kibble([[-46, 0, 7.4], [-20, 0, 1.6]], 4); k.kibble([[-52, 3.4, -2.4], [-34, 4.4, -2.4], [-16, 3.8, -2.4]], 4); k.kibble([[58, 0, 0], [63.6, 0, -13], [58, 0, -27]], 4); k.kibble([[-14, TOP, -14], [-32, TOP, -14.2]], 3); k.kibble([[-4, 0, -37], [-30, 0, -33.4]], 4);
  k.kibble([[118.6, TABLE, -16], [114.4, TABLE, -6]], 2); k.kibble([[106, TABLE, 18], [101, TABLE, 32], [96, 7.5, 46]], 3); k.kibble([[-52, SHELF, 95], [-64, SHELF, 95.3]], 2); k.kibble(cable.slice(3, 8), 5, 1); for (const [x, , z] of LOOPS) k.kibble([[x, 1.6, z], [x - 1, 1.6, z]], 1);
}

/** Things on edges, asking for it. */
function loose(k: TrackKit): void {
  const put = (n: K.KnockName, at: V3, look?: number, rot = 0, scale = 1.25): void => K.knock(k, n, at, { look, rot, scale });
  for (let i = 0; i < 6; i++) put((['mug', 'glass', 'mug', 'plate', 'mug', 'vase'] as const)[i], [2 + i * 4.4, 0, -86.4 + (i % 2) * 0.8], [3, 0, 2, 0, 0, 1][i], 20 - i * 9, 1.4); // fell off the dresser. Fell
  put('bowl', [88.4, 0, -82], 1, 30, 1.5); put('can', [104.6, 0, -68.6], 1, 0, 1.5); put('can', [107.4, 0, -57], 0, 40, 1.5); put('fruit', [98.8, 0, -28], 0, 0, 1.4); put('fruit', [111.4, 0, -14], 1, 0, 1.4); put('book', [118.6, 0, 8.6], 2, 200, 1.3);
  put('mug', [116.4, TABLE, -26.6], 2, 170); put('glass', [125, TABLE, -20], 2); put('candle', [111, TABLE, -8], 0); put('glass', [117.8, TABLE, 4], 1); put('mug', [104, TABLE, 9], 4, 200); put('jar', [110.4, TABLE, 20.4], 1); put('fruit', [100.4, TABLE, 28.6], 3); put('mug', [104.4, TABLE, 39.4], 1);
  put('jar', [33, TOP, 97], 0, 190, 1.4); put('mug', [27.4, TOP, 97.6], 3, 180); put('glass', [22, TOP, 97.8], 3); put('mug', [7.4, TOP, 85.8], 0, 200, 1.4); put('mug', [5.8, TOP, 88], 2, 190, 1.4); put('mug', [7, TOP, 90.2], 1, 170, 1.4); put('figurine', [-41.6, SILL, 98.6], 1, 120, 1.3);
  for (let i = 0; i < 6; i++) put('plant', [-54.4 - i * 8.4, SILL, i % 2 ? 106.6 - (i > 4 ? 1 : 0) : 113], [1, 0, 2, 1, 2, 0][i], 90 + i * 20, 1.15); put('candle', [-104, TOP, 86], 1);
  for (const [i, [x, z]] of [[0, 0], [2.4, -1.5], [2.4, 1.5], [4.8, -3], [4.8, 0], [4.8, 3]].entries()) put('bottle', [-66 + x, 0, 9.4 + z], i % 3 === 2 ? 2 : 1, i * 50, 1.35); // nine pins, minus three
  for (let i = 0; i < 6; i++) put((['mug', 'bowl', 'mug', 'glass', 'mug', 'jar'] as const)[i], [-6 - i * 8.2, TOP, -22.6 + (i % 2) * 0.5], [2, 0, 3, 1, 1, 0][i], 180, 1.35);
  put('vase', [-117.4, 0, -47], 0, 60, 1.5); put('vase', [-119.8, 0, -57.4], 2, 90, 1.5); put('vase', [-116.6, 0, -67.6], 1, 120, 1.5); put('clock', [-64.4, SHELF, 92.4], 0, 180); put('figurine', [-88, SHELF, 92.6], 0, 180, 1.4);
}

/** The furniture, with its back to the walls. */
function furnish(k: TrackKit): void {
  k.group({ at: [112.8, 0, -67], rot: 27 }, () => cookbook(k)); k.group({ at: [121.8, 0, -48.6], rot: 27 - 90 }, () => chair(k, TOMATO, { soft: true })); ([[86.4, -19, 90, BUTTER], [86.2, 9, 86, BLUE], [86.4, 33, 95, CORAL], [140.6, -10, -92, SAGE], [140.4, 24, -84, BUTTER]] as const).forEach(([x, z, r, c]) => k.group({ at: [x, 0, z], rot: r }, () => chair(k, c, { w: 11 }))); k.group({ at: [96.6, 0, 45.4], rot: -36.9 }, () => ironing(k));
  k.group({ at: [23, 0, -19.5], rot: -73.7 }, () => rampForTheYoung(k));
  k.group({ at: [-45, 0, -78], rot: 90 }, () => arch(k)); k.group({ at: [141.6, 0, -83], rot: -90 }, () => fridge(k)); k.group({ at: [4, 0, -95] }, () => dresser(k)); k.group({ at: [-110, 0, -94] }, () => range(k));
  k.group({ at: [8, 0, -67], rot: 180 }, () => grandstand(k)); k.group({ at: [8, 0, -67], rot: 180 }, () => lids(k)); k.group({ at: [43.7, 0, -52], rot: 11 }, () => spareRoad(k)); k.group({ at: [66.1, 0, -45.8], rot: -34 }, () => spareRoad(k, 30, 'ROAD, LONG\n(the short one is a rumour)', 'not a tunnel')); k.group({ at: [42, 0, -13], rot: 180 }, () => garland(k)); k.group({ at: [-109.5, 0, -59.5] }, () => draughtDog(k)); k.group({ at: [-85.2, 0, -12.3] }, () => cheese(k)); catGate(k, [[-85.9, -7], [-85.9, -17.6], [-114, -12.6], [-131, -1], [-142, 15.4]]);
  catGate(k, [112, 91.2, 70.5, 49.8, 29].map((a) => [42 + 37.6 * Math.cos((a * Math.PI) / 180), -13 + 37.6 * Math.sin((a * Math.PI) / 180)]), { h: 7, over: 2, free: true, words: ['SPILT MILK\n(no crying)', 'NO WAY THROUGH\n(wet paws)'] }); // behind the garland, or whoever comes off the cereal walks straight into the last bend
  k.group({ at: [-149.4, 0, 93.1], rot: 90 }, () => towels(k));
  k.group({ at: [77, 0, 2], rot: 90 }, () => { etagere(k); k.blocker(78.1, 41, 5.1, { at: [0, 0, 0] }); }); /* seven coats of varnish: nobody gets over the roads by way of the cupboards */ k.group({ at: [55, 17, -99.4] }, () => menu(k)); k.group({ at: [-136, 0, -36], rot: 62 }, () => clothesHorse(k));
  H.wallClock(k, [149.6, 30, -48], { r: 7, time: [7, 0], color: TEAL, rot: -90 }); k.group({ at: [-149.4, 0, -78], rot: 90 }, () => backDoor(k)); H.catTree(k, [-90, 0, -56], { color: TEAL, accent: BUTTER, cat: true, scale: 1.25, rot: 200 });
  k.group({ at: [-149.4, 0, 34], rot: 90 }, () => pantry(k)); k.group({ at: [127, 0, 99.6], rot: 180 }, () => laundry(k)); k.group({ at: [149.4, 0, 6], rot: -90 }, () => portraits(k)); k.group({ at: [-66, 20, -99.4] }, () => noticeboard(k)); k.group({ at: [-33.4, 0.2, -98.3] }, () => mousehole(k));
  k.group({ at: [-149.4, 31.6, -19], rot: 90 }, () => trophy(k)); H.pictureFrame(k, [-149, 33, 5], { art: 'sailor', scale: 2.2, rot: [0, 90, 2] }); H.pictureFrame(k, [-149, 33.6, -45], { art: 'loaf', scale: 2, rot: [0, 90, -2] });
  k.group({ at: [-26, 0, -91], rot: -16 }, () => presents(k)); k.group({ at: [84, 0, -55] }, () => vacuum(k)); k.group({ at: [86, 0, -99.4] }, () => sacks(k));
  k.group({ at: [-36, 0, 14.4], rot: 90 }, () => human(k));
  k.sign({ at: [-28.4, SILL + 0.06, 87.4], rot: [-90, 50, 0], size: [3.6, 4.4], icon: 'arrowU', fg: TOMATO }); k.sign({ at: [-24.2, SILL + 0.06, 90.6], rot: [-90, 50, 0], size: [4.6, 2.2], text: 'FLOP', fg: TOMATO, font: 'display' }); // off the breadboard, all in one go
  k.blocker(1.6, 7, 8.4, { at: [-47.8, SILL, 95.4] }); H.jar(k, [-47, SILL, 97.4], { kind: 'pickles', scale: 2.9, rot: 80 }); H.jar(k, [-47.2, SILL, 93.4], { kind: 'jam', color: '#c2395a', scale: 2.7, rot: 100 }); // who has gone as far as the window goes out of it
  H.cutlery(k, [66, 0.02, -59], { kind: 'fork', scale: 2.6, rot: 38 }); H.toyMouse(k, [-57.4, 0, -47], { color: '#8fc8c0', windup: true, scale: 1.7, rot: 118 }); // dropped
  H.foodBowl(k, [43, 0, -11], { color: TOMATO, name: 'CHAMPION', fill: 'kibble', scale: 6.6, rot: -30 }); k.group({ at: [43, 0, -11] }, () => helping(k)); k.group({ at: [20.4, 0, -7.2] }, () => buffet(k)); k.group({ at: [-51.5, 0, -56] }, () => pews(k)); // the middles of the round bends, and what closes them
}

/** The road: a rug for every stretch, a round one for every turn. */
function rugs(k: TrackKit): void {
  runnerRug(k, TOMATO, 8.5, [[-75, -78], [-40, -78], [-10, -78], [30, -78], [72, -77.6]], { lift: 0.1 });
  runnerRug(k, '#f0a63a', 5.5, [[69, -77.7], [78, -76.6], [87, -73.2], [98, -62], [103, -44], [104.5, -20], [112, 3], [120, 22], [119, 42], [110, 60], [98, 70.5], [88, 75], [82.4, 76]]);
  runnerRug(k, '#ef7a62', 7.4, [[-122, 60], [-122, 38], [-114, 18.5], [-96, 9.4], [-80, 6.2], [-48, 4.8], [-10, 4.8], [9, 5]]); roundRug(k, '#ef7a62', [42, 0, -13], 32);
  runnerRug(k, '#ee9e2f', 7.4, [[8, -34.6], [-10, -35], [-40, -35], [-57, -35]]); roundRug(k, '#ee9e2f', [-90, 0, -56], 31, -1);
}

export const track: TrackDef = {
  info: INFO.kitchen,
  build() {
    const k = new TrackKit(INFO.kitchen, {
      sky: { top: '#59b7ee', mid: '#d8f1f8', bottom: '#f7efdc', clouds: { color: '#ffffff', shadow: '#c5dff0', amount: 0.45 } }, fog: { color: '#fdeecb', near: 220, far: 900, max: 0.38 },
      // Indoors nearly everything stands in the shade, so the shade decides what white looks like: neutral, and well below 1. The sun is butter.
      sun: { dir: SUN, color: '#ffefc8', intensity: 1.06, shadow: '#8a99ba', shadowStrength: 0.61 }, ambient: { sky: '#fff1de', ground: '#e6b48c', intensity: 0.45 }, ambientFx: [{ kind: 'dust', amount: 0.6, color: '#fff2c0' }],
      grade: { contrast: 1.09, saturation: 1.13 }, bloom: { strength: 0.3 },
    });
    kitchenMats(k); room(k); sunbeams(k); garden(k); worktop(k); toaster(k); shelf(k); flowerbox(k); island(k); table(k); milk(k); furnish(k); rugs(k);

    // cable from the shelf down to lane A. It passes over the heads of everybody down there, and somebody has tied its end to the rack
    const cable: V3[] = [[-96, SHELF + 0.15, 95.4], [-104, SHELF + 0.1, 95.4], [-112, SHELF - 0.2, 94.6], [-121, 23, 89], [-127, 21.8, 78], [-127.5, 19.8, 62], [-122, 16.8, 45], [-111, 13, 26], [-93, 9.9, 12.2], [-74, 8.2, 6.6]], tied: V3[] = [[-74, 8.2, 6.6], [-65, 8.2, 3.6], [-58, 9.8, -0.4], [-54.8, 12.6, -3.8]];
    k.rail(cable, { mat: 'dark', r: 0.11 }); bunting(k, cable); k.deco(() => { k.tube(tied, 0.11, matte(INK, undefined, { sides: 7 })); k.torus(0.5, 0.14, matte(INK, tied[3], { rot: [90, 0, 0], seg: 12, sides: 5 })); }); bunting(k, tied.slice(0, 3));

    k.boostPad([34, 0.1, -24.7], -73, { w: 7.4 }); k.boostPad([-20, TOP + 0.07, -14], -91, { power: 1.4, w: 6.6 }); k.boostPad([-48, TOP + 0.07, -16.4], -104, { power: 1.9, w: 6.6 }); k.boostPad([43, TOP + 0.08, 92.4], -89, { w: 7 }); k.boostPad([118.4, TABLE + 0.07, -16.8], -19.4, { w: 6 }); k.boostPad([107, TABLE + 0.07, 15.5], -19.4, { w: 6 }); k.boostPad([-70, SHELF, 95.5], -90, { w: 5 }); k.boostPad([-101.6, 0.02, 35], -146, { power: 1.5, w: 7 });

    k.start([-45, 0, -78], 90, { width: 12 }); chequers(k, [-45, 0.13, -78], 4, 17); kibbles(k, cable); loose(k);
    k.items([22, 0, -78], 90, { count: 6 }); k.items([113, 0, 2], 0, { count: 4 }); k.items([112.3, TABLE, 0.6], -19.4, { count: 3 }); k.items([-66, SILL, 109.5], -90, { count: 4, gap: 2.4 }); k.items([-80, SHELF, 95.5], -90, { count: 2 }); k.items([-84, 0, 7], 97, { count: 5 }); k.items([10, 0, -36], -90, { count: 5 });

    k.main([
      { p: [-45, 0, -78], w: 9 }, { p: [-10, 0, -78], w: 9 }, { p: [30, 0, -78], w: 9 }, { p: [66, 0, -77.8], w: 9, tag: 'dining' }, { p: [85, 0, -74], w: 8 }, { p: [98, 0, -62], w: 7 },
      { p: [103, 0, -44], w: 6 }, { p: [104.5, 0, -20], w: 5 }, { p: [112, 0, 3], w: 5 }, { p: [120, 0, 22], w: 5 }, { p: [119, 0, 42], w: 6 }, { p: [110, 0, 60], w: 7, tag: 'corner' }, { p: [95, 0, 73], w: 7 }, { p: [80, 0, 76], w: 7 },
      { p: [61, 4.5, 76], w: 7, tag: 'ramp' }, { p: [41, TOP, 77], w: 7 }, { p: [24, TOP, 84], w: 6, tag: 'worktop' }, { p: [4, TOP, 93], w: 4, tag: 'bench' }, { p: [-14, 9.95, 95], w: 4 }, { p: [-25, SILL, 97], w: 4 }, { p: [-36, SILL, 103], w: 4 }, { p: [-50, SILL, 108.5], w: 4.5 },
      { p: [-70, SILL, 109.7], w: 5 }, { p: [-90, SILL, 109], w: 5 }, { p: [-104, SILL, 105.5], w: 4.5 }, { p: [-111, SILL, 101.5], w: 4, air: true }, { p: [-117, TOP + 1.6, 93], w: 4, air: true }, { p: [-122, 0, 57], w: 7 },
      { p: [-122, 0, 38], w: 8 }, { p: [-114, 0, 18.5], w: 8 }, { p: [-96, 0, 9.4], w: 8, tag: 'laneA' }, { p: [-80, 0, 6.2], w: 7.5, tag: 'rack' }, { p: [-48, 0, 4.8], w: 7.4 }, { p: [-32, 0, 4.8], w: 7.4, tag: 'cable' }, { p: [-15, 0, 4.8], w: 7.4 }, { p: [10, 0, 5], w: 7.6 }, { p: [42, 0, 7.6], w: 8, tag: 'rackEnd' },
      { p: [57, 0, 2], w: 8, tag: 'uturn' }, { p: [63, 0, -13], w: 8 }, { p: [57, 0, -28], w: 8 }, { p: [42, 0, -34], w: 8 }, { p: [10, 0, -35], w: 8 }, { p: [-40, 0, -35], w: 8 }, { p: [-90, 0, -34], w: 8 }, { p: [-105.5, 0, -40.5], w: 8, tag: 'hairpin' },
      { p: [-112, 0, -56], w: 8 }, { p: [-105.5, 0, -71.5], w: 8 }, { p: [-90, 0, -78], w: 9 },
    ]);
    k.alt('table', { from: 'dining', to: 'bench', weight: 0.5, skill: 0.35 }, [
      { p: [84, 0, -79.5], w: 5 }, { p: [98, 0, -76.5], w: 4 }, { p: [107.5, 0, -71.5], w: 4 }, { p: [113, 0, -66], w: 3 }, { p: [119.3, 4, -53.8], w: 3 }, { p: [121.8, 4.42, -47.6], w: 3, jump: 'hold' }, { p: [121, TABLE, -24], w: 4 }, { p: [116.7, TABLE, -12], w: 4 }, { p: [111, TABLE, 4], w: 4 }, { p: [104.5, TABLE, 22.7], w: 4 }, { p: [98.5, TABLE, 39.7], w: 3 },
      { p: [93, 7.5, 50.2], w: 2.5 }, { p: [84, 7.5, 62.2], w: 2.5 }, { p: [77.4, 7.5, 71], w: 2, jump: 'hold' }, { p: [64, TOP, 87], w: 5 }, { p: [52, TOP, 92], w: 5 }, { p: [36, TOP, 93], w: 5 }, { p: [20, TOP, 93], w: 4 },
    ]);
    k.alt('cereal', { from: 'corner', to: 'laneA', weight: 0.25, skill: 0.6 }, [
      { p: [96, 0, 63], w: 5 }, { p: [82, 0, 56], w: 4 }, { p: [66, 0, 53], w: 4, jump: 'hold' }, ...LOOPS.map(([x, , z]): { p: V3; w: number; jump: 'hold' } => ({ p: [x - 1, 1.5, z], w: 3, jump: 'hold' })), { p: [-100, 0, 37], w: 5 }, { p: [-108, 0, 25], w: 5 }, { p: [-105.6, 0, 13.6], w: 5 },
    ]);
    k.alt('toaster', { from: 'worktop', to: 'cable', weight: 0.4, skill: 0.45 }, [
      { p: [16, TOP, 86.5], w: 3 }, { p: [2, TOP, 87], w: 2.5, jump: 'hold' }, { p: [-13, TOP + 4.6, 87.6], w: 2.5, air: true }, { p: [-56, SHELF, 95], w: 3 }, { p: [-80, SHELF, 95.4], w: 3 }, { p: [-90, SHELF, 95.4], w: 2 }, { p: [-99.4, SHELF + 0.2, 95.35], w: 1, rail: true }, ...cable.slice(1, -1).map(([x, y, z]): { p: V3; w: number; rail: true } => ({ p: [x, y + 0.2, z], w: 1, rail: true })), { p: [-64, 7.4, 5.2], w: 2, air: true }, { p: [-46, 0, 4.8], w: 5 },
    ]);
    // stay indoors, past the loaf, and off the corner of the breadboard: the last loop is as far as a good leap goes
    k.alt('flop', { from: 'bench', to: 'laneA', weight: 0.1, skill: 0.75 }, [
      { p: [-14, 9.95, 95], w: 4 }, { p: [-27, SILL, 95.4], w: 4 }, { p: [-36, SILL, 86], w: 4, jump: 'hold' }, { p: [-54, SILL, 67], w: 4, air: true }, { p: [-74, 1.5, 48], w: 4 }, { p: [-88, 0, 43], w: 5 }, { p: [-100, 0, 36], w: 5 }, { p: [-107, 0, 25], w: 5 }, { p: [-105.6, 0, 13.6], w: 5 },
    ]);
    k.alt('rack', { from: 'rack', to: 'rackEnd', weight: 0.4, skill: 0.3 }, [{ p: [-74.5, 0, 3.3], w: 3, jump: 'hold' }, { p: [-59.5, 3.4, -3], w: 2, wall: 'L' }, { p: [-8, 4, -3], w: 2, jump: 'hold' }, { p: [7, 4, 1.6], w: 4, air: true }, { p: [20, 0, 4.8], w: 5.5 }, { p: [30, 0, 5.7], w: 7 }]);
    k.alt('island', { from: 'uturn', to: 'hairpin', weight: 0.6, skill: 0.4 }, [
      { p: [61.1, 0, -6.5], w: 11 }, { p: [59.8, 0, -16], w: 9 }, { p: [53.4, 0, -23.2], w: 5 }, { p: [45.3, 0, -25.3], w: 4 }, { p: [36, 0, -23.3], w: 3.5 }, { p: [28.1, 0.1, -21], w: 3 }, { p: [18.7, 3, -18.2], w: 3, jump: 'hold' }, { p: [-6, TOP, -13.8], w: 4 }, { p: [-20, TOP, -14], w: 5 }, { p: [-38, TOP, -14.6], w: 5 }, { p: [-54, TOP, -17.8], w: 4 }, { p: [-67.6, TOP, -23.6], w: 4, air: true }, { p: [-83.5, 0, -31], w: 6 }, { p: [-96, 0, -35.6], w: 7 },
    ]);
    return k.killBelow(-20).flyover(
      { from: [-37, 27.5, 134], to: [-29, 19, 58], lookFrom: [-32.6, 17.6, 90], lookTo: [-10, 4, -30], dur: 4 }, // in through the window
      { from: [84, 13, 58], to: [-58, 6, 27], lookFrom: [-10, 4, 44], lookTo: [-128, 9, 40], dur: 4 }, // across the lake, past the slippers
      { from: [-78, 36, -34], to: [-87, 7, -79], lookFrom: [30, 2, -70], lookTo: [20, 11, -78], dur: 3.6 }, // down from the ceiling to the grid
    ).finish();
  },
};
