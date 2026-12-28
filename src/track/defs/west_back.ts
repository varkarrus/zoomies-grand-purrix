// THE TAIL END. The Backside of Once Upon a Tail: the old one tells it again from "they lived happily ever after" to "once there was a cat", and every time somebody asks "is that true?" it gets smaller.
// Lap one is the tallest telling, by moonlight; lap two is the evening before; the last lap is the truth, in plain morning light. 1373 units, 50 up and 50 down.
//
// The lap (distance, scene, heading and turns, height, half-width):
//      0  EVER AFTER         +x out of the last page, right round the fire they all sit at                      y 0          7
//    125  THE DUNE           up between lanterns                                                                y 0 -> 13    7
//    210  THE BOOKS          four leaps up the backs of the old one's books: HAPPILY / EVER / AFTER / THE END   y 13 -> 50   7
//    300  THE LION           left round the ogre's roof, then down his tiles                                    y 50 -> 38   6.4
//    405  THE YARD           left, over the top of the rock between his cheeses                                 y 38         6.4
//    476  THE LEAP           off the rim, a glide of 90 units into the bend of the corn                         y 38 -> 8
//    560  CARABAS' CORN      left R 36, 120 degrees, and down the bank                                          y 8 -> -2.7  6
//    685  THE FLOOD          on the raft, right R 36; on the last lap on the bed below it                       y -2.7       6.6
//    830  THE TROUSERS       up the ogre's corduroys, twelve on all fours, to the deck                          y -2.7 -> 9.6
//    885  THE TRAIN          along the roofs of wagons that run backwards, right R 70                           y 8.8        4.4
//   1027  THE STATION        off the last wagon, down the ramp                                                  y 11 -> 0    7
//   1115  BOOT STREET        right R 34, between houses that are a storey lower every lap                       y 0          7
//   1300  ONCE UPON A TIME   the mule, the mill, the cat, and in at the first page                              y 0          7
//
// Other ways (from -> to, what it asks):
//   garland   dune -> roof       boards over the sand and up a heap of presents, and along the lights over all three books
//   corn      tiles -> bank      straight on down the hay, along the ledge and through the field
//   county    edge -> bank       off the western side of the rock into the lane in the corn
//   coach     corn -> plank      the red carpet on the shelf, over the king's coach, up his luggage
//   tracks    deck -> street     beside the rails, for whoever has missed the train
//   wire      train -> mill      up the telegraph wire into the boot, and out over its rim
//   mouse     dune -> over       last lap: in at the hole in the first book, up through the rock, out at the ogre's front door
//   under     books -> roof      not a choice: for whoever comes off the garland and down on the right half of the books
//   ledge     tiles -> apex      not a choice: for whoever comes down the hay and misses the corn
//   bed       bank -> deck       last lap: not a choice, it is the road through the canyon once the river has run off
//
// Files: plan (the clock, where the new things are), road, look, ways, scene (pages, jokes, the small cat), life (items, crowd, noises). Everything else is the front's, with `back`.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { RETELLING, START, U, WALL, Y } from './west_plan.ts';
import { teller } from './west_book.ts';
import { rocks, sand, wilds } from './west_land.ts';
import { paints } from './west_look.ts';
import { river } from './west_river.ts';
import { roads } from './west_road.ts';
import { canyon } from './west_canyon.ts';
import { end } from './west_end.ts';
import { far } from './west_far.ts';
import { fields } from './west_fields.ts';
import { town } from './west_town.ts';
import { ranch } from './west_ranch.ts';
import { story } from './west_story.ts';
import { rails, train } from './west_train.ts';
import { ways as front } from './west_ways.ts';
import { LINE, LOST, Retold } from './west_back_plan.ts';
import { paints as more, STYLE } from './west_back_look.ts';
import { mainRoute, newRoads } from './west_back_road.ts';
import { ways } from './west_back_ways.ts';
import { retelling, scenes } from './west_back_scene.ts';
import { life } from './west_back_life.ts';

export const track: TrackDef = {
  info: INFO['west-b'],
  build() {
    const k = new Retold(INFO['west-b'], STYLE); paints(k); more(k); teller(k); RETELLING.set(k, retelling);
    sand(k); rocks(k); const r = roads(k);
    k.retell({ flip: true }, () => train(k, true)); k.retell({}, () => { river(k, 1.5); rails(k); town(k, true); canyon(k, true); fields(k, true); story(k, true); front(k, LINE); end(k); }); k.retell({ lag: 118, late: true }, () => ranch(k, true));
    k.box(WALL.deep, Y.yard + 0.05, WALL.half * 2 + 3, { mat: 'hay', at: [WALL.x + WALL.deep / 2, 0, WALL.z] });
    newRoads(k); k.start([START.line, U, START.z], 90, { width: 11 }); k.main(mainRoute(r)); ways(k); scenes(k); life(k); far(k, true); wilds(k, LOST); k.killBelow(-24);
    return k.finish();
  },
};
