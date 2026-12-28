// ONCE UPON A TAIL. Puss in Boots, told by an old cat on a porch in the desert who was there himself, or nearly. Every section of the road is a scene, and the road is a page of it.
// About 4 units per metre; the grid looks towards -x, the ogre lives at +x. The lap is 1399 units long, 50 up and 50 down.
//
// The lap (distance, scene, heading and turns, height, half-width):
//      0  ONCE UPON A TIME   -x out of an open book; the mill, the mule, the cat                              y 0          8
//    100  BOOT STREET        the houses fold up out of the ground as the tale gets there                      y 0
//    180  THE KING'S TRAIN   right R 36 to the station, up the boards, on to the roof of a wagon              y 0 -> 11    7
//    330  THE BEND           on the train, left R 70, 90 degrees                                              y 9          4.4
//    492  THE DECK           off the train, and off the end of the boards                                     y 10         10
//    540  THE DROWNING       +x along the bed of the canyon on a raft, right R 36, 90 degrees                 y -10        6.6
//    697  CARABAS' CORN      +z, left R 36, 180 degrees, whose corn is this                                   y -2 -> 11   8
//    870  THE LEDGE          -z up along the rock, then right to a wall of hay, 14 up on all fours            y 11 -> 38   8
//    985  THE OGRE           +x across his yard, up his roof                                                  y 38 -> 47   6.4
//   1025  THE LION           right R 35, 80 degrees, between three paws                                       y 47 -> 50   6.4
//   1118  HAPPILY            +z, a glide of 130 units from the edge of the roof down to the fire they all sit at   y 50 -> 3
//   1300  EVER AFTER         right R 34, 71 degrees, back into the book                                       y 0          8
//
// Other ways (from -> to, what it asks, lap at 150 cc against 41.1 s on the road, one lap without anybody else, mean of four seeds):
//   tracks    bend -> plunge     nothing: beside the rails, for whoever has missed the train                          40.4 s
//   wire      mill -> train      up the shoe boxes, into the boot by its claw marks, balance down the telegraph wire  39.9 s, two boxes, 9 kibble
//   coach     deck -> fields     off the deck to the right, over the king's coach, dry along the canyon's edge        40.0 s, two boxes
//   corn      bank -> rock       a lane between fences through the field, over slow straw                             39.3 s, two boxes
//   mouse     haywall -> down    last lap: left of the roof, where the ogre went when he was a mouse                  39.3 s, but no glide, and a narrow door at 200 cc
//   dune      leap -> down       not a choice either: for whoever comes down short of the lane and runs on over the sand
//   flood     plunge -> bank     last lap: not a choice, it is the road through the canyon as it lies then
//
// Three tellings. The old one tells the tale once a lap, and it gets taller every time: the pages, the boards in the corn, a storey more on every house, a bigger boot on the rock, a fish, ten fish and a
// whale, an ogre as tall as a man, as a barn, and one who has to sit down. The marquis drowns in a puddle, in a stream, and on the last lap in a flood that lifts the road; the ogre turns into a mouse,
// and the hole he fled into is open. All of it hangs on the chaser `tale`, which runs 78 units ahead of the leader (west_book.ts): `telling(c, s)` says which telling place s is in.
// One lap is one day: dawn at the book, noon, gold in the corn, dusk under the ogre, night on his roof (HOURS in west_look.ts). The Cat with No Name Tag is in every scene; his tail cracks, he has no gun.
//
// Files: plan (where everything is), road, land, look, train, river, ways, book (the teller, pop-ups, pages), props, town (book, street, station), canyon, fields, ranch, story (what is told between the scenes), far, life, end.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { teller } from './west_book.ts';
import { ONWARD, rocks, sand, Trails, wilds } from './west_land.ts';
import { life } from './west_life.ts';
import { paints, STYLE } from './west_look.ts';
import { START, U, WALL, Y } from './west_plan.ts';
import { river } from './west_river.ts';
import { mainRoute, roads } from './west_road.ts';
import { canyon } from './west_canyon.ts';
import { end } from './west_end.ts';
import { far } from './west_far.ts';
import { fields } from './west_fields.ts';
import { town } from './west_town.ts';
import { ranch } from './west_ranch.ts';
import { story } from './west_story.ts';
import { rails, train } from './west_train.ts';
import { ways } from './west_ways.ts';

export const track: TrackDef = {
  info: INFO.west,
  build() {
    const k = new Trails(INFO.west, STYLE); paints(k); teller(k);
    sand(k); rocks(k); const r = roads(k); train(k); river(k); rails(k); town(k); canyon(k); fields(k); ranch(k); story(k);
    // wider than the way up, so that its ends are inside the rock and leave no crack to slip through
    k.box(WALL.deep, Y.yard + 0.05, WALL.half * 2 + 3, { mat: 'hay', at: [WALL.x + WALL.deep / 2, 0, WALL.z] });
    k.start([START.line, U, START.z], -90, { width: 11 });
    k.main(mainRoute(r)); ways(k); life(k); end(k); far(k); wilds(k, [], ONWARD); k.killBelow(-24);
    return k.finish();
  },
};
