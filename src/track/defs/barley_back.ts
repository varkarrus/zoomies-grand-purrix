// MIST OPPORTUNITY, the Backside of Barley There. Evening, the fog comes in again, and with every lap there is more of it. Every cow carries a lantern. The scarecrow has not moved. We think.
// The same farm and the same valley the other way round: the leap off the brow is a flight of bales now, the mill race has run dry and has to be climbed, and the net full of hay is a dive.
//
// The lap (distance, place, heading and turns, height), 1466 units:
//      0  THE FARM         -x from the line, past the old water wheel, left round the mill                     y 64 -> 47
//    222  THE MILL RACE    +x, up the dry bed, four weirs with red planks on them                             y 47 -> 72
//    513  THE HOPS         right, down the hill between the poles                                             y 72 -> 29
//    746  THE JETTY        right, off the end of it on to the roof of the other barn                          y 29
//    810  THE BARN         in at the hay door, over the edge, out at the front                                y 25 -> 7
//    900  LITTLE BLEATING  through the cheese market the other way, right past the well, over the green       y 5 -> 2
//   1061  THE LOW FIELD    left round the pond, between the lanterns; two big cows                            y 1
//   1205  THE BALES        three mattresses, three steps, up beside the windmill                              y 3 -> 40
//   1306  THE BARLEY       cut; up the hill and home                                                          y 40 -> 64
//
// Other ways (from -> to, what it asks, what it pays against 39.7 s at 150 cc, a robot of skill .95 alone on the road; then at 50 cc):
//   wheel      planks -> bed       down the inside of the old wheel, paddle to paddle, instead of round the mill   2.2 s; 2.5 s
//   strings    poles -> strings    down the terraces and along the ledge                                           1.0 s; 1.9 s
//   flags      roof -> green       off the eaves on to the flags, through the belfry, down to the green            0.1 to 1.7 s, as cleanly as one meets the first flag; 2.4 s
//   hay lift   belt -> corner      down with the hay and round the yard: the way for whoever misses a roof        -2.9 s; -3.1 s
//   hollow     yard -> green       the sunken lane; two boxes                                                      1.1 s; 2.6 s
//   empties    dock -> top         up the milk cable with the empty churns, over the bales                         2.3 s; 2.8 s
//   flock      shore -> pond       the stone road between the sleeping sheep, laps 1 and 2                         2.1 s; 2.5 s
//   main road  shore -> pond       the same road over their backs, last lap: it is laid out wide and has straw on  1.6 s; 3.1 s (1.3 at 100 cc, 0.9 at 200)
//
// From lap to lap: evening, dusk, moonlight; the fog rises from the pond to the roofs and stays thin enough to see the next lantern. The big cows walk on to the road, one steps down from his pole.
// The places themselves are built by the front's functions with `back`, `lie`, `cut`, `open` or `dry` set. Numbers and the ground: barley_back_plan. Light: _look. Roads: _road. Round the mill and up the race: _mill.
// Bales, jetty, barn: _stairs. Other ways: _ways. What lies about, sits about and is written: _life. What is odd on purpose and what is delicate: docs/issues/barley-b.md.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { barn, roof, yard } from './barley_barn.ts';
import { beasts } from './barley_beasts.ts';
import { gate, yard as farmyard } from './barley_farm.ts';
import { field } from './barley_field.ts';
import { hops } from './barley_hops.ts';
import { land } from './barley_land.ts';
import { paints } from './barley_look.ts';
import { LINE } from './barley_plan.ts';
import { village } from './barley_village.ts';
import { dusk, STYLE } from './barley_back_look.ts';
import { water } from './barley_back_mill.ts';
import { lie } from './barley_back_plan.ts';
import { mainRoute, roads } from './barley_back_road.ts';
import { life } from './barley_back_life.ts';
import { boards, dive, stairs } from './barley_back_stairs.ts';
import { ways } from './barley_back_ways.ts';

export const info = INFO['barley-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STYLE); paints(k, true); dusk(k); beasts(k);
    const r = roads(k); land(k, r.low, lie, -280, false); gate(k, LINE, 270, 'MIST OPPORTUNITY', 'POPULATION 42 (AND ONE OF STRAW)'); farmyard(k, false, 0.9); field(k, r.low, true, 24); village(k, r.low, true); barn(k, true); dive(k); roof(k, true); yard(k, true); hops(k, r.hops, true, 15); water(k, r.race, r.mill); stairs(k); boards(k, r.low);
    k.start(LINE, 270, { width: 10 }); k.main(mainRoute(r)); ways(k); life(k, r); k.killBelow(-20);
    return k.finish();
  },
};
