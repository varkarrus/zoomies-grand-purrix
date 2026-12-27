// HOMEROOM STRETCH. The bell goes at 8:30 and it is 8:29: a mad dash through a small town by the sea, up to school, straight through it, off its roof and home again.
// Sunbeam Cup 2. About 4 units per metre; the sea is at +z, the school hill at -z, east is +x. The lap is 1432 units long, 65 up and 65 down in one go.
//
// The lap (distance, place, heading and turns, height, half-width):
//      0  HOME STREET       -z, garden walls, the clock of the school at the end of it         y 0          9
//     70  TOAST CORNER      right R 26, 90 degrees; pupils with breakfast cross it, a mirror warns of them
//    130  BAKERY BEND       left R 28, into the shopping street
//    191  NYANKO GINZA      -z towards the big screen; three trucks and two learners, up the ramp of each       y 0          9
//    263  THE CROSSING      a mat lifts with the barrier and throws everybody over the tram    y 0
//    300  SCREEN BEND       left R 30, 90 degrees, under Catsune Myew                          y 0 -> 3
//    359  THE BLOSSOMS      -x along the river                                                 y 3 -> 5
//    491  EXCUSE HILL       left R 39, 180 degrees, pupils on the inside, two pads, excuses   y 5 -> 26
//    670  THE GATE          +x; on the last lap it shuts at 8:30 and a vaulting board waits    y 26         8
//    712  NEKO HIGH         shoe lockers, 32 units of stairs, U-turn on the landing            y 26 -> 39   6.5
//    870  THE CORRIDOR      -x, past those who stand outside with a bucket                     y 39
//    930  THE EXPERIMENT    round the pupil with the buttered toast on her back, up through the hole in the roof   y 39 -> 65
//   1031  THE ROOF          +x, then right to the board                                        y 65         8
//   1110  THE GLIDE         +z, 200 units over everything                                      y 65 -> 0
//   1307  THE SEA           right R 22, 180 degrees, home                                      y 0          9
//
// Other ways (from -> to, what it asks, what it pays against 38.0 s at 150 cc, one lap without anybody else):
//   walls     line -> shops         up the wedge, balance along the garden wall round the inside of Toast Corner          1.4 s
//   sushi     shops -> crossing     in at the door of the sushi bar and round with the belt                              -1.2 s, but there is sushi
//   wire      station -> steps      over the station roof and along the tram's wire above the blossoms                    1.3 s
//   jetty     river -> foot         down to the water, and a rubber ring throws you back up; for those who slip          -0.2 s
//   hedge     steps -> door         four terraces of sisal straight up, comes out behind the gate whatever the clock says -0.7 s, two boxes on the third; 1.2 s at 100 cc and 3.0 s at 50
//   power     roof -> landing       the power line all the way down                                                       0.0 s
//
// Clock and last lap: 8:24, 8:27, then the long hand walks to 8:30. The leader slips through the gate, everybody later goes over it from the board or the mat behind it, or takes the hedge.
//
// Files: homeroom_plan (places, paints, shapes), _road (the lap), _town (houses, poles, mirrors), _shops (street, sushi, trucks, screen), _river (crossing, tram, station,
// blossoms, jetty), _hill (steps, gate, field), _school (shell, experiment, roof, clock), _dress (what is inside it), _folk (pupils), _ways (the six above), _land (sea, hills),
// _park (behind the wall, streets, sea front), _life (boxes, kibble, sounds, flyover). What the Backside can call is exported there and takes its places as parameters.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { dress } from './homeroom_dress.ts';
import { folk } from './homeroom_folk.ts';
import { hill } from './homeroom_hill.ts';
import { further, land } from './homeroom_land.ts';
import { life } from './homeroom_life.ts';
import { park } from './homeroom_park.ts';
import { HOME_X, LINE_Z, paints, STYLE } from './homeroom_plan.ts';
import { defineSakura, river } from './homeroom_river.ts';
import { mainRoute, roads } from './homeroom_road.ts';
import { school } from './homeroom_school.ts';
import { shops } from './homeroom_shops.ts';
import { town } from './homeroom_town.ts';
import { ways } from './homeroom_ways.ts';

export const track: TrackDef = {
  info: INFO.homeroom,
  build() {
    const k = new TrackKit(INFO.homeroom, STYLE); paints(k);
    const road = roads(k);
    defineSakura(k); land(k); town(k); further(k); shops(k); river(k); hill(k); school(k); dress(k); folk(k); park(k);
    k.start([HOME_X, 0.06, LINE_Z], 180, { width: 10 });
    k.main(mainRoute(road.town, road.bank)); ways(k); life(k);
    k.killBelow(-20);
    return k.finish();
  },
};
