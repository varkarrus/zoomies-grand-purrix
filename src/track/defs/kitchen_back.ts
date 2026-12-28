// LEFTOVERS, the Backside of Breakfast Dash: the same kitchen after dinner and before the washing-up, the other way round.
//
// The lap (anticlockwise, seen from above with +z up and +x to the LEFT), numbers = main road:
//   start straight (z -78, heading -x) -> hairpin round the cat tree -> lane B (z -35, heading +x), beside or over the island -> U-turn -> lane A (z 5, heading -x) past the slippers
//   -> THE WAY UP: roasting tin, three stacks of dirty plates, off the last one onto the foam, bounce, bounce, into the sink -> out of its window, flower box in the dusk, in again
//   -> the whole length of the worktop and over the hob, which is still hot -> off the edge onto the tea trolley, bounce on the pudding, along the dining table, down chair and cookbook -> home.
// What was a drop in the morning: 12 from the sink (now tin, plates, foam), 9 from the island's end (now the dishwasher), 13 from the shelf (gone). What was a climb: the cat ramp and the vault,
// now the leap off the hob, the ramp for the sleepy (under: the morning's road below the table), and the island's far end.
// Other ways: island (up the mat on the dishwasher; on the last lap its tray is a ramp: dishwasher), rack (the wall over lane A), steam (up the towel on the borrowed cooker, then on the
// steam of its kettle over the milk, straight to the sink), drawers (stairs beside the foam, for careful people), toaster, under, ironing.
// The milk has turned, so the crossing of the front is closed: whoever falls in is fished out.
//
// The furniture is the front's, mostly by the same functions with `back` set. New: kitchen_back_foam (the way up, drawers), _lake (milk, cooker, steam), _dish (the last lap), _foil (lane B), _dinner (table, hob), _trolley (pudding), _tubs (what keeps a lap a lap), _goodies, _look.
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { arch, backDoor, chair, cookbook, dresser, etagere, fridge, grandstand, garden, garland, human, ironing, island, laundry, menu, mousehole, noticeboard, pantry, portraits, presents, range, room, sacks, shelf, sunbeams, table, toaster, towels, trophy, vacuum, worktop, flowerbox, draughtDog, clothesHorse } from './kitchen.ts';
import { BLUE, BUTTER, CLOTH, CORAL, SAGE, SILL, TABLE, TEAL, TOMATO, TOP, chequers, matte, roundRug, runnerRug } from './kitchen_room.ts';
import { hotHob, leftovers } from './kitchen_back_dinner.ts';
import { dishwasher, pans } from './kitchen_back_dish.ts';
import { DRAWERS, STACK, dirtyPlates, foamOver, openDrawers, overTheSill, tailBoard, trellis } from './kitchen_back_foam.ts';
import { foil } from './kitchen_back_foil.ts';
import { flights, goodies } from './kitchen_back_goodies.ts';
import { HOBTOP, PLUME, cooker, plume, turnedMilk } from './kitchen_back_lake.ts';
import { DUSK, EVENING, eveningMats } from './kitchen_back_look.ts';
import { TRAY, TROLLEY, trolley } from './kitchen_back_trolley.ts';
import { tubs } from './kitchen_back_tubs.ts';

/** The furniture, with its back to the walls. */
function furnish(k: TrackKit): void {
  k.group({ at: [112.8, 0, -67], rot: 27 }, () => cookbook(k, true)); k.group({ at: [121.8, 0, -48.6], rot: 27 - 90 }, () => { chair(k, TOMATO, { soft: true }); k.box(9, 2.9, 8.4, { ...matte(SAGE, [0, 0, 0], { round: 0.2 }) }); }); // a box under the seat: nobody is to get lost behind the book
  ([[84.4, -19, 90, BUTTER], [85.4, 11, 70, BLUE], [86.4, 33, 95, CORAL], [140.6, -12, -78, SAGE], [141.4, 24, -98, BUTTER]] as const).forEach(([x, z, r, c]) => k.group({ at: [x, 0, z], rot: r }, () => chair(k, c, { w: 11 }))); k.group({ at: [96.6, 0, 45.4], rot: -36.9 }, () => ironing(k, true));
  k.group({ at: [-28, 0, -78], rot: -90 }, () => arch(k, 25, 'LEFT\nOVERS')); k.group({ at: [141.6, 0, -83], rot: -90 }, () => fridge(k)); k.group({ at: [4, 0, -95] }, () => dresser(k)); k.group({ at: [-110, 0, -94] }, () => range(k)); k.group({ at: [10, 0, -67], rot: 180 }, () => grandstand(k));
  k.group({ at: [42, 0, -13], rot: -90 }, () => garland(k)); k.group({ at: [-109.5, 0, -59.5] }, () => draughtDog(k)); k.group({ at: [-149.4, 0, 93.1], rot: 90 }, () => towels(k));
  k.group({ at: [77, 0, 2], rot: 90 }, () => etagere(k)); k.group({ at: [55, 17, -99.4] }, () => menu(k)); k.group({ at: [-139, 0, -36], rot: 118 }, () => clothesHorse(k, -1));
  H.wallClock(k, [149.6, 30, -48], { r: 7, time: [20, 30], color: TEAL, rot: -90 }); k.group({ at: [-149.4, 0, -78], rot: 90 }, () => backDoor(k)); H.catTree(k, [-90, 0, -56], { color: TEAL, accent: BUTTER, cat: true, scale: 1.25, rot: 200 });
  k.group({ at: [-149.4, 0, 34], rot: 90 }, () => pantry(k)); k.group({ at: [127, 0, 99.6], rot: 180 }, () => laundry(k)); k.group({ at: [149.4, 0, 6], rot: -90 }, () => portraits(k)); k.group({ at: [-66, 20, -99.4] }, () => noticeboard(k)); k.group({ at: [-33.4, 0.2, -98.3] }, () => mousehole(k));
  k.group({ at: [-149.4, 31.6, -19], rot: 90 }, () => trophy(k)); H.pictureFrame(k, [-149, 33, 5], { art: 'sailor', scale: 2.2, rot: [0, 90, 2] }); H.pictureFrame(k, [-149, 33.6, -45], { art: 'loaf', scale: 2, rot: [0, 90, -2] });
  k.group({ at: [-64, 0, -91], rot: 16 }, () => presents(k)); k.group({ at: [80, 0, -49] }, () => vacuum(k)); k.group({ at: [86, 0, -99.4] }, () => sacks(k));
  k.group({ at: [-56, 0, 14.4], rot: 90 }, () => human(k, { pause: 'burp', last: 'RIGHT.\nDISHES.' }));
  H.foodBowl(k, [42, 0, -13], { color: TOMATO, name: 'CHAMPION', fill: 'empty', scale: 5, rot: -60 });
}

/** The road: a rug for every stretch, a round one for every turn, all turned round. */
function rugs(k: TrackKit): void {
  runnerRug(k, TOMATO, 8.5, [[72, -77.6], [30, -78], [-10, -78], [-40, -78], [-75, -78]], { lift: 0.1 }); roundRug(k, '#ee9e2f', [-90, 0, -56], 31, 1);
  roundRug(k, '#ef7a62', [42, 0, -13], 32, -1); runnerRug(k, '#ef7a62', 7.4, [[9, 5], [-10, 4.8], [-48, 4.8], [-72, 5.2], [-84, 6.8]]);
  runnerRug(k, CLOTH, 5, [[-7.4, TOP, 94.4], [4, TOP, 93.4], [18, TOP, 93], [38, TOP, 92.4], [60, TOP, 91.8], [78, TOP, 91.6]], { fringe: false }); runnerRug(k, CLOTH, 5, [[-82, TOP, -15], [-54, TOP, -15.6], [-38, TOP, -14.6], [-22, TOP, -13.8], [4.4, TOP, -14]], { fringe: false });
  runnerRug(k, '#f0a63a', 5.5, [[82.4, 76], [88, 75], [98, 70.5], [110, 61], [120.6, 46], [124, 33], [123.4, 20], [117.4, 7], [109, -6], [104.5, -20], [103, -44], [98, -62], [87, -73.2], [78, -76.6], [69, -77.7]]);
}

export const track: TrackDef = {
  info: INFO['kitchen-b'],
  build() {
    const k = new TrackKit(INFO['kitchen-b'], EVENING);
    eveningMats(k); room(k); sunbeams(k, DUSK); garden(k, true); worktop(k, true); toaster(k, true); shelf(k); flowerbox(k, true); island(k, true); table(k, leftovers); turnedMilk(k); furnish(k); rugs(k);
    dirtyPlates(k); foamOver(k); openDrawers(k); trellis(k); overTheSill(k); tailBoard(k); cooker(k); plume(k); dishwasher(k); pans(k); hotHob(k); trolley(k);
    foil(k); tubs(k); goodies(k); flights(k);
    k.start([-28, 0, -78], -90, { width: 12 }); chequers(k, [-28, 0.13, -78], 4, 17);

    k.main([
      { p: [-28, 0, -78], w: 9 }, { p: [-60, 0, -78], w: 9 }, { p: [-90, 0, -78], w: 9, tag: 'hairpin' }, { p: [-105.5, 0, -71.5], w: 8 }, { p: [-112, 0, -56], w: 8, tag: 'mat' }, { p: [-105.5, 0, -40.5], w: 8 }, { p: [-90, 0, -34], w: 8 }, { p: [-40, 0, -35], w: 8 }, { p: [10, 0, -35], w: 8 },
      { p: [42, 0, -34], w: 8, tag: 'uturn' }, { p: [57, 0, -28], w: 8 }, { p: [63, 0, -13], w: 8, tag: 'cooker' }, { p: [57, 0, 2], w: 8 }, { p: [42, 0, 7.6], w: 8, tag: 'laneA' }, { p: [10, 0, 5], w: 7.6, tag: 'rack' }, { p: [-15, 0, 4.8], w: 7.4 }, { p: [-48, 0, 4.8], w: 7.4 }, { p: [-72, 0, 5.2], w: 7.4, tag: 'dishes' },
      { p: [-86, 0, 7], w: 6.5 }, { p: [-103.4, STACK, 14.5], w: 6.5 }, { p: [-112, STACK, 23], w: 6 }, { p: [-117.6, STACK, 32], w: 6 }, { p: [-119.6, STACK, 40.6], w: 6, air: true }, { p: [-121, 2, 52], w: 7, air: true }, { p: [-119.8, STACK, 72], w: 7, air: true }, { p: [-115, TOP + 1.6, 88], w: 5.5, tag: 'sink' },
      { p: [-107, SILL + 0.1, 99.4], w: 4.5 }, { p: [-98.6, SILL, 106], w: 4.5 }, { p: [-88, SILL, 109.4], w: 5 }, { p: [-74, SILL, 109.7], w: 5, tag: 'flowers2' }, { p: [-50, SILL, 108.5], w: 4.5, tag: 'window' }, { p: [-36, SILL, 103], w: 4 }, { p: [-25, SILL, 97], w: 4 }, { p: [-14, 9.95, 95], w: 4 },
      { p: [4, TOP, 93.4], w: 4.5, tag: 'bench' }, { p: [24, TOP, 92.8], w: 5.5 }, { p: [54, TOP, 91.8], w: 5.5, tag: 'board' }, { p: [76, TOP, 91.6], w: 5.5 }, { p: [87, TOP + 0.35, 90.4], w: 5 }, { p: [96, TOP, 85.6], w: 5, air: true }, { p: [102.6, TRAY, 74], w: 5, air: true, tag: 'pudding' }, { p: [TROLLEY[0], TRAY + 2, TROLLEY[1]], w: 5, air: true },
      { p: [105, TABLE, 33], w: 4.5, tag: 'dinner' }, { p: [106.6, TABLE, 17], w: 4.5 }, { p: [111, TABLE, 4], w: 4.5 }, { p: [116.7, TABLE, -12], w: 4.5 }, { p: [120.6, TABLE, -25], w: 4.5 }, { p: [122, TABLE, -35.4], w: 4, air: true }, { p: [121.8, 4.42, -48], w: 4 }, { p: [119.3, 4, -53.8], w: 4 }, { p: [113, 0, -66], w: 5 }, { p: [106, 0, -72.6], w: 6 }, { p: [94, 0, -77], w: 7 },
      { p: [66, 0, -77.8], w: 9, tag: 'home' }, { p: [30, 0, -78], w: 9 }, { p: [0, 0, -78], w: 9 },
    ]);
    const over = [{ p: [-66, TOP, -15.4] as V3, w: 5 }, { p: [-38, TOP, -14.6] as V3, w: 5 }, { p: [-20, TOP, -14] as V3, w: 5 }, { p: [3.4, TOP, -14] as V3, w: 5, air: true }, { p: [24, 0, -18.6] as V3, w: 6 }, { p: [37, 0, -24] as V3, w: 4 }, { p: [48, 0, -26] as V3, w: 5 }, { p: [57.4, 0, -19.6] as V3, w: 6 }, { p: [60.6, 0, -7] as V3, w: 7 }, { p: [54, 0, 3.6] as V3, w: 7 }];
    k.alt('island', { from: 'mat', to: 'laneA', weight: 0.5, skill: 0.4, when: 'early' }, [{ p: [-111, 0, -40], w: 7 }, { p: [-106, 0, -25], w: 6 }, { p: [-97, 0, -16.6], w: 5 }, { p: [-86.2, 0, -15], w: 5, climb: true }, { p: [-80, TOP, -15], w: 5 }, ...over]);
    k.alt('dishwasher', { from: 'mat', to: 'laneA', weight: 0.7, skill: 0.2, when: 'final', settle: 2.4 }, [{ p: [-114, 0, -40], w: 7 }, { p: [-114, 0, -26], w: 6 }, { p: [-108, 0, -17], w: 5 }, { p: [-85, TOP, -15], w: 5 }, ...over]);
    k.alt('steam', { from: 'cooker', to: 'sink', weight: 0.35, skill: 0.5 }, [
      { p: [59.5, 0, 0], w: 6 }, { p: [50, 0, 11], w: 5 }, { p: [38, 0, 18.4], w: 4 }, { p: [24.4, 0, 22.4], w: 3, climb: true }, { p: [20, HOBTOP, 22.8], w: 3 }, { p: [12, HOBTOP, 23], w: 3, jump: 'glide' }, ...PLUME.slice(1, -1).map((p): { p: V3; w: number; air: true } => ({ p, w: 5, air: true })), { p: [-114.6, TOP + 1.6, 88], w: 5 },
    ]);
    k.alt('rack', { from: 'rack', to: 'dishes', weight: 0.4, skill: 0.3 }, [{ p: [3, 0, 3.3], w: 3, jump: 'hold' }, { p: [-12, 3.4, -3], w: 2, wall: 'R' }, { p: [-52, 4, -3], w: 2, jump: 'hold' }, { p: [-67, 4, 1.6], w: 4, air: true }, { p: [-79, 0, 5.4], w: 5.5 }]);
    k.alt('drawers', { from: 'dishes', to: 'flowers2', weight: 0.25, skill: 0 }, [
      { p: [-81, 0, 16.6], w: 4 }, { p: [-90, 0, 24], w: 4 }, { p: [-98, 0, 32], w: 5 }, { p: [-101, 0, 43], w: 5 }, { p: [-100, 0, 54], w: 4 }, { p: [DRAWERS, 0, 63], w: 4, jump: 'hold' }, { p: [DRAWERS, 5.4, 78], w: 4, jump: 'hold' }, { p: [DRAWERS, TOP, 90], w: 4 }, { p: [-97.4, SILL, 101], w: 4 }, { p: [-90, SILL, 107.4], w: 4 },
    ]);
    k.alt('toaster', { from: 'window', to: 'board', weight: 0.35, skill: 0.4 }, [{ p: [-40, SILL, 98], w: 3 }, { p: [-29, SILL, 90], w: 3, jump: 'hold' }, { p: [-15, TOP + 4.65, 87.6], w: 2.5, air: true }, { p: [30, TOP, 92], w: 5.5 }]);
    k.alt('under', { from: 'bench', to: 'home', weight: 0.35, skill: 0 }, [
      { p: [24, TOP, 85], w: 5 }, { p: [41, TOP, 77], w: 7 }, { p: [61, 4.5, 76], w: 7 }, { p: [80, 0, 75.4], w: 7 }, { p: [91, 0, 71.6], w: 6 }, { p: [101, 0, 65.4], w: 6 }, { p: [111, 0, 58], w: 6 }, { p: [120.4, 0, 46], w: 6 },
      { p: [124, 0, 33], w: 5 }, { p: [123.4, 0, 20], w: 5 }, { p: [117.4, 0, 7], w: 5 }, { p: [109, 0, -6], w: 5 }, { p: [104.5, 0, -20], w: 5 }, { p: [103, 0, -44], w: 6 }, { p: [98, 0, -62], w: 7 }, { p: [85, 0, -74], w: 8 },
    ]);
    k.alt('ironing', { from: 'board', to: 'dinner', weight: 0.4, skill: 0.35 }, [{ p: [62.4, TOP, 87.4], w: 5, jump: 'hold' }, { p: [77.4, 7.5, 71], w: 2 }, { p: [84, 7.5, 62.2], w: 2.5 }, { p: [93, 7.5, 50.2], w: 2.5 }, { p: [98.5, TABLE, 40.4], w: 3 }]);
    return k.killBelow(-20).finish();
  },
};
