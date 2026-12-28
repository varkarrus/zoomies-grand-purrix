// ANT MISBEHAVIN', the Backside of Backyard Burrow. Sunrise the next morning, and everything the other way about: in where the geyser came out, down its shaft head first, and all the way up again.
//
// THE LAP (1812 units; heights of the road in brackets; s = distance from the finish line)
//      0  the garden's patio at sunrise (5), down onto the lawn .... 141  over the LIP of the geyser's hole and down its inside: whichever wall one stands on is down
//    141..410  THE DIVE, 245 units of tube, six seconds at 150 cc. Boulders, roots, carts, a mole who waits for the lift, and in the tiled part what has floated up from the baths; always a gap, and all the way round is road.
//              Four lines of lamps run on ahead, kibble and boosts lie in the gaps, and at the bottom the wall turns into a floor over 60 units
//    410  the HOT SPRING where the geyser lives (-216) ............ 525  the LIFT: a boiler with a pad on it, up the flue and out over the lava
//    686  the LAKE OF LAVA, causeway (-117) ....................... 765  the bend with the VEIN, uphill
//    932  the TRESTLE, ore train beside it (-77) .................. 1090 the CLIMB up the wrapped wall (claws), into the PANTRY (-51)
//   1212  the TUBE ................................................ 1308 the NURSERY, a picnic hamper on its way home
//   1406  the PUDDING throws one up to the museum (-36) ........... 1428 in between the old cat's teeth, out at her hips
//   1519  the chute, uphill, tennis balls against one ............. 1709 out of the dog's hole while he looks in, up a plank and onto the patio
// OTHER WAYS (from .. to; seconds against the main road for a good bot at 150 cc)
//    690..1010 rope      off a pad, up the hawser through the hole in the safety net, along the gangway above the trestle (-1.8; +1.4 at 200 cc)
//    800..930  vein      along the wall where the ore shows (+0.6; kibble)
//    932..1115 carts     off a pad onto the ore train, which carries whoever stands on it into the wall; hop onto the claws in time (-1.8)
//   1215..1358 ceiling   round the tube's wall, along its ceiling and down the awning at its end, round the bend and onto the road (-0.1; six boosts and kibble for whoever steers well)
//   1390..1775 spine     off the pudding up the dog's rope toy, along the old cat's back, out at the moles' front door and off their springboard (-0.9)
//   1428..1790 hole      last lap only: into the museum's most valuable piece, the hole, and up with the water: out on the lawn, over the wall, home (-2.9)
//    On the belts at the ants' the floor runs along: KEEP LEFT is meant as advice.
// LAST LAP  the geyser means it. Lumps of water come up the middle of the shaft: whoever leaps across is thrown, the walls stay dry. The museum's hole spouts, and is a way out. The lava has risen,
//        and the bed sheet knows who it was.
// FILES  burrow_back_plan: every number.  _look: sunrise, the light of every storey, paints.  _dive: lip, tube, what is stuck in it.  _shaft: lamps, floor names, brink, geyser.  _spa: hot spring, boiler, flue.
//        _road: everything one runs on that the front has not got.  _ways: routes, items, kibble, sounds.  _life: notices, hamper, dog, sheet, things to knock over.  The rest is the front's own (burrow_*.ts).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { larder, nurseryLife, sprouts, tubeLife } from './burrow_ants.ts';
import { bones, chute, ledge, molehole, spine } from './burrow_bones.ts';
import { bathers, ceilingArrows, dive, stuck, wallArrows } from './burrow_back_dive.ts';
import { bedSheet, clutter, hamper, lookingIn, notices, pudding, wallwork } from './burrow_back_life.ts';
import { STYLE, backPaints } from './burrow_back_look.ts';
import { EYE, FORK, QUAY } from './burrow_back_plan.ts';
import { behind, bevel, bung, cot, jelly, lift, loan, mound, plank, rope, spring, step, toy, train, wall } from './burrow_back_road.ts';
import { brink, floorNames, runway, throat } from './burrow_back_shaft.ts';
import { boiler, steam, terraces, tubs } from './burrow_back_spa.ts';
import { arrows, goodies, sounds, ways } from './burrow_back_ways.ts';
import { awning } from './burrow_awning.ts';
import { antProps } from './burrow_folk.ts';
import { lake } from './burrow_lava.ts';
import { borrowed, fence, heaps, homeward, meadow, turf } from './burrow_lawn.ts';
import { cavern, depths, seam, sheds, trestle, vein } from './burrow_mine.ts';
import { hallOfOre, lakeLife, minersProps, seamLife } from './burrow_moles.ts';
import { exhibition, fetch, lostThings, oldCat, worms } from './burrow_museum.ts';
import { belts, nursery, pantry, sugar, tube } from './burrow_nest.ts';
import { SHAFT } from './burrow_plan.ts';
import { borrowedLights, leak, snailCup } from './burrow_slide.ts';
import { fences, hedge, kennel, oak, patio, pool, shed } from './garden.ts';
import { beyond, furniture, house } from './garden_home.ts';
import { hopscotch } from './garden_lane.ts';
import { START } from './garden_plan.ts';

export const info = INFO['burrow-b'];
export const track: TrackDef = {
  info,
  build: () => {
    const k = new TrackKit(info, STYLE); backPaints(k); k.start([START[0], 5, START[1]], 90, { width: 11 }); clutter(k); antProps(k);
    turf(k, false); patio(k); heaps(k); fence(k); homeward(k, 1037); borrowed(k, () => { beyond(k); house(k, true); furniture(k, true, [11.2]); pool(k); fences(k, true); hedge(k, true); oak(k, true); shed(k, true); kennel(k); }); meadow(k); hopscotch(k, true); mound(k); bedSheet(k); lookingIn(k);
    const P = dive(k); stuck(k, P); bathers(k, P); wallArrows(k, P); runway(k, P); floorNames(k, P); brink(k); throat(k, P); spring(k); terraces(k); tubs(k); steam(k); lift(k); boiler(k);
    depths(k, -262); cavern(k); lake(k, [EYE, SHAFT], QUAY, FORK); seam(k); vein(k); trestle(k); wall(k); rope(k); step(k); train(k); sheds(k, [-1]); minersProps(k); hallOfOre(k, true); seamLife(k, true); lakeLife(k, true); wallwork(k);
    pantry(k); belts(k, -1); sugar(k, -1); const T = tube(k), roof = awning(k, true); bung(k); cot(k); bevel(k); ceilingArrows(k, T); nursery(k); jelly(k); pudding(k); nurseryLife(k, true); tubeLife(k, T, true); larder(k, true); sprouts(k); hamper(k, roof);
    bones(k); oldCat(k); exhibition(k, true); toy(k); loan(k); behind(k); spine(k); ledge(k); molehole(k); chute(k); lostThings(k, true); borrowedLights(k, undefined, undefined, false); leak(k); snailCup(k, true); worms(k, true); fetch(k, 15, 1, 5.2); plank(k);
    k.killBelow(-275); ways(k, P, T, roof); arrows(k); goodies(k, P, T, roof); sounds(k, P); notices(k); return k.finish();
  },
};
