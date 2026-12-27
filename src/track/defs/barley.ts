// BARLEY THERE. Early morning in a farming valley, and the fog has come in on little cat feet: down through the barley into the white, through the village, over two barns, up through the hops and home along the mill race.
// About 4 units per metre; +x is east, the barley hill is in the west, the hops are in the east, the mill race runs along the north (-z). The lap is 1400 units long and 72 up and down.
//
// The lap (distance, place, heading and turns, height):
//      0  THE FARM         +x and right, through the gate; whoever counts sheep sits on the other one       y 64
//     45  THE BARLEY       left and right down the hill, four patches of it stand in the road                y 55 -> 38
//    225  THE LEAP         off the brow into the white, onto a hay wagon                                     y 34 -> 3
//    265  THE POND         right round it; what looks like fog in the middle is sheep                        y 1
//    390  THE GREEN        -z, past the duck pond into the village                                           y 1
//    470  LITTLE BLEATING  right through the cheese market, left R 30 out of it                              y 2 -> 4
//    560  THE BARN         left through the door, up a net full of hay, out at the hay door                  y 4 -> 25
//    684  THE OTHER BARN   over its roof                                                                     y 25 -> 29
//    730  THE HOPS         right, then left up the hill between the poles                                    y 29 -> 72
//    960  THE SPRING       left R 40, into the race
//   1010  THE MILL RACE    -x, 280 units straight, two weirs and ducks                                       y 72 -> 47
//   1290  THE WHEEL        up on the inside, like a hamster                                             y 47 -> 70
//   1340  HOME             +x, down to the line                                                              y 70 -> 64
//
// Other ways (from -> to, what it asks, what it pays against 36.8 s at 150 cc, one lap without anybody else, the average of ten drivers: a single lap differs by up to 2 s):
//   milk run   brow -> well        onto the milk cable, over pond and village                               -0.9 s; 1.4 s at 50 cc
//   flock      pond -> shore       the stone road between the sleeping sheep, laps 1 and 2                  0.3 s; 1.6 s at 100 cc
//   main road  pond -> shore       the same road over their backs, last lap                                 1.5 s; 2.9 s at 50 cc
//   hollow     green -> yard       the sunken lane, where the fog is thickest                               1.0 s; 2.6 s at 50 cc
//   bell rope  square -> slope     up the tower; the bell throws whoever rings it onto the other barn       0.7 s; 2.9 s at 50 cc
//   hay lift   corner -> hops      past the barn door, round the yard and up with the hay; two boxes        -1.9 s; -2.5 s at 50 cc
//   strings    strings -> poles    straight up the walls between the terraces, on the hop strings          -0.3 s, and the fish
//
// What changes: lap 2 half of the barley is flat, a cow stands in the road, the scarecrow hangs somewhere else; lap 3 more cow, less barley; last lap the sun is out, the fog sinks, and half of it was sheep.
//
// Files: barley_plan (places, ground), _road (the lap), _look (paints, fog), _beasts (sheep, cows, ducks, churns), _farm (gate, counting, tractor, barley, hives), _field (fences, big cows, flock, pond),
// _village (homes, tower, market, lane), _barn (barn, roof, yard, lift), _hops (poles, terraces, oast house, the picker on stilts), _mill (race, weirs, wheel, arches), _land (hills, windmill, cable), _life (boxes, kibble, scarecrow, sounds, flyover), _ways (the seven above).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { barn, roof, yard } from './barley_barn.ts';
import { beasts } from './barley_beasts.ts';
import { farm } from './barley_farm.ts';
import { field } from './barley_field.ts';
import { hops } from './barley_hops.ts';
import { land } from './barley_land.ts';
import { life } from './barley_life.ts';
import { paints, STYLE } from './barley_look.ts';
import { water } from './barley_mill.ts';
import { LINE } from './barley_plan.ts';
import { mainRoute, roads } from './barley_road.ts';
import { village } from './barley_village.ts';
import { ways } from './barley_ways.ts';

export const track: TrackDef = {
  info: INFO.barley,
  build() {
    const k = new TrackKit(INFO.barley, STYLE); paints(k); beasts(k);
    const r = roads(k); land(k, r.low); farm(k, r.barley); field(k, r.low); village(k, r.low); barn(k); roof(k); yard(k); hops(k, r.hops); water(k, r.race); life(k, r);
    k.start(LINE, 90, { width: 10 }); k.main(mainRoute(r)); ways(k); k.killBelow(-20);
    return k.finish();
  },
};
