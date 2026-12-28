// Getaway Cat: Shadowpaw Keep the other way round. Dawn. You have the loot, and now you have to get out again.
//
//   s     where          what
//   0     court          the gate again, facing the garden; raked gravel, somebody's paw prints, a wanted poster
//   74    banners        right-hand bend round the pond                                       > turtles: pad, turtle, bank
//   155   bridge         arched bridge, red gates, grove
//   380   catapult       31 up: six bamboos bow to the paw mark in turn; one takes you along and lets go at the top   > whiskers: drum, guard house, whisker, nose, whisker, plank
//   470   moon tower     west wing, in at one ear, through the attic, out at the other, long roof up to the terrace
//   765   terrace        the slide: down the outside of the drum tower and along the wrong side of the paper wall
//                        > drums: straight on, off the edge; DON, DON, DOOON. From the last one > wall, > cellar (hatch in the corridor), > scrolls (behind the wall)
//   1134  stage          turns against you now; the hall's trapdoors are kickers       > eye: over the hall on a beam and out through the left eye
//   1330  gate           over the tongue and home
//   Final lap: the right eye opens and a drum comes up under the way to it (> eye2), the golden bridge rises from the first drum to the corridor (> gold), lanterns, fireworks, and the shadows wake up.
//
// Files: _plan (the lap as numbers), _road (bamboo, kickers, slide, drums, flaps), _ways (the other ways), _dress (pads, loot, notices, sounds, nets, flyover), _look (the dawn). Everything else is the front's: most of its functions take `back`.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { cellar, drumTower, floors, greatHall, keep, paperCorridor, secretWay, SPIN, theatre } from './dojo_castle.ts';
import { bounds, court, grove, pond, sleeper, yard } from './dojo_garden.ts';
import { dress, dressMats } from './dojo_dress.ts';
import { finish, folk } from './dojo_folk.ts';
import { life } from './dojo_life.ts';
import { dojoMats, lanternSpots } from './dojo_kit.ts';
import { attic, face, kitchen, longRoof, moonTower, paperRoof, sideRoof, valleys } from './dojo_roofs.ts';
import { cellarWay, eyeWay as eyePath, finalLap, goldWay as goldBridge, handrail, kiteWay, tipsWay, turtleWay, wallWay, whiskerWay } from './dojo_ways.ts';
import { lap } from './dojo_back_plan.ts';
import { catapult, drums, flaps, kickers, slide } from './dojo_back_road.ts';
import { drumWays, eyeWay, goldWay, pondWay, secondEye, whiskers } from './dojo_back_ways.ts';
import { flyover, nets, notices, onRoad, voices } from './dojo_back_dress.ts';
import { DAWN, dawnMats } from './dojo_back_look.ts';

export const info = INFO['dojo-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, DAWN);
    dojoMats(k); dressMats(k); dawnMats(k); lanternSpots.length = 0;
    court(k); face(k); floors(k); greatHall(k, true); secretWay(k, true); cellar(k, true); theatre(k, -SPIN); paperCorridor(k, true); drumTower(k, false); longRoof(k, true); kitchen(k); sideRoof(k); valleys(k); paperRoof(k); attic(k); moonTower(k); grove(k); yard(k); pond(k); sleeper(k); bounds(k); keep(k); finish(k, true); folk(k, true); dress(k, true); life(k, true);
    eyePath(k, true); goldBridge(k, true); cellarWay(k, true); wallWay(k, true); handrail(k, true); kiteWay(k, true); whiskerWay(k, true); tipsWay(k, true); turtleWay(k, true); finalLap(k, lanternSpots);
    catapult(k); kickers(k); slide(k); drums(k); flaps(k);
    k.start([0, 0.15, -75], 180, { width: 14 }); k.main(lap());
    pondWay(k); whiskers(k); drumWays(k); eyeWay(k); secondEye(k); goldWay(k);
    onRoad(k); notices(k); voices(k); nets(k); flyover(k);
    return k.killBelow(-44).finish();
  },
};
