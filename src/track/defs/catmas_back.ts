// BOXING DAY: the Backside of The Night Before Catmas. Noon, new snow, white light through the windows, the fire is out, and everything is unwrapped.
// The start is where it was and faces the other way. Up two flights of empty boxes to the sofa, round the cat who sleeps there, over the settle, and up the trunk
// of the tree, which fell in the night and lies across the fireplace; along the shelf, down the skis and the blanket, over more boxes onto the coffee table, down the
// scarf, along the window, up the slide, a leap, the tunnel, home. 1348 units, 36.4 s at 150 cc.
//   cattree    the present itself, a wall of sisal: up to the west end of the shelf, past the guards, who leave a lane along the wall, and through the snow globe: about even at 50 and 100 cc, 0.3 to 0.9 s quicker above
//   lights     the fairy lights from the skis to the table: 0.5 to 0.8 s quicker, at 50 cc a little slower
//   train      under the table on the rails, through wrapping paper that slows everybody who has not caught the train: 0.6 to 2.5 s quicker
//   window     a bubble-wrap leap to the window seat, out through the snow and down the books: costs nothing, and there are boxes out there
//   satin      the ribbon at the end of the lane, uphill now, over the tops of the boxes: about even
//   story      the last page of the book on the hearth: a leap and a trick
//   garland    LAST LAP ONLY: a very large cat is let down on the other end of the rope, and the tree goes back to where it was. The shelf is then reached over the garland
//              that lay under the trunk, and from the lane one can run up the tree itself and take a cable to the finish: 1.3 to 1.8 s quicker
//
// catmas_back_plan.ts   measurements, the tree's way from floor to stand, the rails, the lap      catmas_back_look.ts   noon, and boxes in place of presents
// catmas_back_road.ts   boxes to climb, the cat tree, what stands between the ways                catmas_back_tree.ts   the tree, lying and standing, and what is wound round it
// catmas_back_ways.ts   the side ways and the train                                               catmas_back_life.ts   signs, jokes, rope and counterweight, kibble, crowd
import type { TrackData, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { MANTEL, TABLE } from './catmas_plan.ts';
import { calendar, canyon, cards, clock, nutcrackers, row, shelfLife, stockings, supper } from './catmas_things.ts';
import { armchair, fireplace, scarf, settle, shell, skis, socket, sofa, table, windows } from './catmas_room.ts';
import { beams, ceiling, chains, chandelier, dressing, flakes, portrait, walls } from './catmas_decor.ts';
import { floorLife, mantelTrim, robot, rocker, seatLife, settleBack, teddy } from './catmas_toys.ts';
import { outside } from './catmas_outside.ts';
import { globe } from './catmas_globe.ts';
import { lap, SEATS, TOP } from './catmas_back_plan.ts';
import { carton, mats, STYLE } from './catmas_back_look.ts';
import { between, catTree, funnel, roads, steps } from './catmas_back_road.ts';
import { tree } from './catmas_back_tree.ts';
import { helps, train, ways } from './catmas_back_ways.ts';
import { boxes, clutter, crowd, crumbs, gate, guides, library, puddle, sea, tale, weight } from './catmas_back_life.ts';

export const info = INFO['catmas-b'];
export const track: TrackDef = {
  info,
  build(): TrackData {
    const k = new TrackKit(info, STYLE); mats(k);
    shell(k); windows(k); outside(k, false); fireplace(k); sofa(k, SEATS.slice(0, -5)); settle(k); armchair(k); skis(k); table(k, TOP); scarf(k, true); roads(k); socket(k); cards(k);
    ceiling(k); chandelier(k); chains(k); flakes(k); walls(k); portrait(k); beams(k); dressing(k); teddy(k); robot(k); rocker(k); settleBack(k); floorLife(k); seatLife(k); mantelTrim(k);
    canyon(k, carton); row(k, carton, -24); calendar(k); stockings(k); nutcrackers(k, { x: -55, turned: true, reach: 5 }); globe(k); clock(k); shelfLife(k); supper(k);
    steps(k); funnel(k); catTree(k); between(k); tree(k); train(k); helps(k); gate(k); guides(k); boxes(k); puddle(k); weight(k); sea(k); tale(k); library(k);
    k.main(lap()); ways(k); k.start([-62, 0, -62], 270, { width: 12 });
    k.items([12, 0, -62], -90, { count: 6 }); k.items([-20, 0, 95], 90, { count: 6 }); k.items([-84, 14.1, -89], 90, { count: 4 }); k.items([62, MANTEL.y, MANTEL.lane], 90, { count: 5 }); k.items([14, 15, 140.4], 90, { count: 3 }); k.items([-44, TABLE.y, 5.6], -70, { count: 5 });
    k.boostPad([100, 0, -62], -90, { w: 7 }); k.boostPad([56, 0, 95], 90, { w: 7 }); k.boostPad([-26, TABLE.y + 0.08, -3], -62, { w: 6 });
    clutter(k); crumbs(k); crowd(k); k.killBelow(-24);
    k.flyover({ from: [-20, 40, 20], to: [-84, 30, -40], lookFrom: [0, 32, -96], lookTo: [-40, 16, -90], dur: 4 }, { from: [20, 34, 104], to: [-70, 30, 78], lookFrom: [-28, 12, 40], lookTo: [-14, 62, 56], dur: 3.6 }, { from: [96, 22, -40], to: [20, 9, -57], lookFrom: [150, 6, -40], lookTo: [-90, 10, -62], dur: 3.8 });
    return k.finish();
  },
};
