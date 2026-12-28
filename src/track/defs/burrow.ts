// BACKYARD BURROW. Backyard Bolt's dog has smelt something and dug. Under the lawn: his museum, an ants' nest, a catnip mine, lava, and at the very bottom the way out, which is up.
//
// THE LAP (1511 units, 146 of them straight up; heights of the road in brackets; s = distance from the finish line)
//      0  the garden's patio (5) ........................... 70  off its edge under the dog's nose, into the HOLE
//     95  the slide, left-hander, tennis balls on the way . 293  the MUSEUM: in at an old cat's hips, out between her teeth (-36)
//    385  hop down into the NURSERY, ants both sides ...... 507  the TUBE, whose ceiling is a road too
//    609  the PANTRY, one lump on the road is slippery .... 711  THE LEAP: over the edge into the mine, 21 deep, the whole cavern below
//    739  the TRESTLE, ore train beside it (-72) .......... 886  the bend with the VEIN, the canary at work
//   1052  the LAKE OF LAVA on stepping stones of basalt ... 1210 (-124) the GEYSER: shot up through every floor of the track, out over the lawn
//   1378  the garden's last corner and the patio
// OTHER WAYS (from .. to; seconds against the main road for a good bot at 150 cc)
//     48..404  mole      left off the patio, in at the moles' front door, out along the old cat's spine and over her skull (-1.2)
//    507..657  ceiling   up the wall of the tube, along its ceiling and down the awning at its end, round the bend and onto the road (-0.2; quiet, kibble)
//    690..886  carts     off the ledge onto the ore train, which runs along with whoever stands on it (-1.1)
//    739..1118 airshaft  up the post (claws), through the hole in the safety net, and a long glide down past everything (-0.8)
//    886..1052 vein      along the wall where the ore shows (+0.3)
//   1052..1210 crust     across the bend on three floating plates (-0.1). Early laps only
//   1052..1210 bridge    last lap only, where the crust was: ice lolly sticks on sugar cubes (-0.3)
//    On the belts at the ants' the floor runs along. KEEP RIGHT is meant as advice.
// LAST LAP  the lava rises to a hand below the causeway and the crust goes soft: the safe line stays. The ants move out along the race's own road, queen first; all their belts run at double speed,
//        and in the end they have laid a bridge.
//        The dog has gone down after whatever it was. The geyser finds him.
// FILES  burrow_plan: every lane, hall and number.  _look: light and colours.  _rock: tunnels, halls, beds, kerbs.
//        _lawn: turf with holes in it, fence, way home.  _dig: the dog, signs, the water column.  _bones: slide, molehole, museum.  _museum: what is in them.  _slide: fairy lights, a leak, snails.
//        _nest: nursery, tube, pantry.  _awning: what the tube's ceiling comes down on, on both sides of the track.  _ants: who lives there, the evacuation.  _mine: trestle, train, net, post, vein.  _moles: who works there, lamps, the barbecue.
//        _shaft: the geyser's tube, a straight round shaft 124 deep.  _lava: lake, causeway, crust.  _folk: ant, mole, ore cart, crystals, lantern.  _ways: routes, items, sounds, things to knock over.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { bridge, evacuation, larder, nurseryLife, sprouts, tubeLife } from './burrow_ants.ts';
import { awning } from './burrow_awning.ts';
import { bones, chute, ledge, molehole, spine } from './burrow_bones.ts';
import { bedSheet, borrowed, fence, heaps, homeward, lip, meadow, turf } from './burrow_lawn.ts';
import { crust, lake } from './burrow_lava.ts';
import { STYLE, burrowPaints } from './burrow_look.ts';
import { cavern, depths, net, oretrain, post, seam, sheds, trestle, vein } from './burrow_mine.ts';
import { hallOfOre, lakeLife, minersProps, seamLife } from './burrow_moles.ts';
import { belts, ceilingPads, nursery, pantry, sugar, tube } from './burrow_nest.ts';
import { floors, geyser, shaft } from './burrow_shaft.ts';
import { borrowedLights, leak, snailCup } from './burrow_slide.ts';
import { exhibition, fetch, lostThings, oldCat, worms } from './burrow_museum.ts';
import { clutter, exodus, goodies, sounds, spills, ways } from './burrow_ways.ts';
import { antProps } from './burrow_folk.ts';
import { dog, digSigns, spout } from './burrow_dig.ts';
import { fences, hedge, kennel, oak, patio, pool, shed } from './garden.ts';
import { beyond, furniture, house } from './garden_home.ts';
import { START } from './garden_plan.ts';

export const track: TrackDef = {
  info: INFO.burrow,
  build: () => {
    const k = new TrackKit(INFO.burrow, STYLE); burrowPaints(k); k.start([START[0], 5, START[1]], -90, { width: 11 });
    turf(k); patio(k); lip(k); heaps(k); fence(k); homeward(k);
    borrowed(k, () => { beyond(k); house(k); furniture(k); pool(k); fences(k); hedge(k); oak(k); shed(k); kennel(k); }); meadow(k); bedSheet(k); dog(k); digSigns(k); spout(k); lostThings(k); borrowedLights(k); leak(k); snailCup(k); worms(k); oldCat(k); exhibition(k); fetch(k);
    chute(k); molehole(k); bones(k); spine(k); ledge(k); nursery(k); const T = tube(k), roof = awning(k, false); pantry(k); depths(k); cavern(k); trestle(k); seam(k); belts(k); sugar(k); ceilingPads(k, T); oretrain(k); sheds(k); net(k); post(k); vein(k); lake(k); crust(k); shaft(k); geyser(k); floors(k);
    antProps(k); nurseryLife(k); tubeLife(k, T); larder(k); sprouts(k); evacuation(k, exodus()); bridge(k); minersProps(k); hallOfOre(k); seamLife(k); lakeLife(k);
    k.killBelow(-150); spills(k); ways(k, T, roof); goodies(k, T, roof); sounds(k); clutter(k); return k.finish();
  },
};
