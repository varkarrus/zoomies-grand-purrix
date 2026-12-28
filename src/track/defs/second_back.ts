// MIDNIGHT SNACK, the Backside of Second Breakfast. The same house by moonlight, for people who are hungry and ought to be in bed: in through the cellar, up the hill, round the chimney and down it, through everything there is to eat, and out by the front door.
//
// THE LAP (1562 units; heights of the road in brackets; s = distance from the finish line)
//      0  the garden at night (0), past the pond .................. 122  down into the LODGER's cave (-24). He is asleep and stays so: this is his night off
//    240  the cellar with its tuns and the hoard ................. 414  the CRATES, two shelves to claw up, then the sacks (-24 to 3), out of the cellar doors
//    496  the TERRACES, two of them, each with a doormat ......... 560  the path over the ROOF (28 to 78), the night shift in his treadwheel
//    753  the PLANKS: past the CHIMNEY, once round the east side of the hill (79 to 94) and in from behind ... 945 down the flue with one's head first onto the cold range (33)
//   1023  the KITCHEN: the dough is asleep too ................... 1170 the breadboard up to the HONEY shelf, 1229 off the flour sacks
//   1263  the PANTRY. The cheeses have ears ...................... 1315 the HALL, bedroom doors and creaking boards, 1476 out of the round door
// OTHER WAYS (from .. to; seconds against the main road for a good bot at 150 cc)
//    283..465  tuns         off a cork onto the tuns, along the loading deck, past the first shelf (-1.9)
//    486..696  winch        a hop onto the cable that takes the cheeses home (-2.9)
//    742..950  rope         straight on at the planks and up the front of the chimney, for claws (-2.4)
//   1094..1434 dumb waiter  in at the hatch, down with the dishes to the lost property, out through the wall of the hall (-2.3)
//   1131..1304 sausages     round the pantry on its ceiling (-0.8)
//   1263..1434 the Big One's hole   last lap only: where the largest cheese stood there is a hole in the wall (-1.8)
// LAST LAP  somebody has breathed on the Big One. It rolls out of the pantry, down the hall and home, and whoever leads runs behind it; behind that run the owner and two who only wanted to know what the noise was.
//        Every door in the hall is open, the lamps are on (until then there are only candles), and what the cheese stood before is a way.
// FILES  second_back_plan: every number.  _look: moonlight, candles, paints.  _road: ladder, terraces, breadboard, the passage behind the pantry, and what closes the seams one only sees from this side.
//        _chimney: planks, rope, the mouth, and what the chimney thinks of it.  _ways: the route and the others.  _cheese: the Big One, the listeners.  _house: candles and lamps, bedrooms, owner, winch.  _life: boxes, kibble, things to knock over, sounds, flight.  The rest is the front's own (second_*.ts).
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { chimney } from './second_back_chimney.ts';
import { behind, breadboard, ladder, patches, terraces } from './second_back_road.ts';
import { BEHIND, BIG, DISHES, inShaft, LADDER, LINK, LINKS, MOONJELLY, OUTLET, RAMP, WINCH } from './second_back_plan.ts';
import { bigOne, listeners } from './second_back_cheese.ts';
import { bedrooms, lights, lost, owner, winch } from './second_back_house.ts';
import { life } from './second_back_life.ts';
import { backPaints, STYLE } from './second_back_look.ts';
import { CORK, mainRoute, uphill, ways } from './second_back_ways.ts';
import { cellar } from './second_cellar.ts';
import { country, garden } from './second_garden.ts';
import { hall } from './second_hall.ts';
import { land } from './second_hill.ts';
import { kitchen } from './second_kitchen.ts';
import { lodger } from './second_lodger.ts';
import { pantry } from './second_pantry.ts';
import { lampsOut, props } from './second_parts.ts';
import { inKitchen, KITCHEN, LINE, SHAFT } from './second_plan.ts';
import { meadow } from './second_meadow.ts';
import { roads } from './second_road.ts';
import { hangSausages, shaft } from './second_ways.ts';

export const info = INFO['second-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STYLE); backPaints(k); props(k, true); const things: [string, V3, number][] = [];
    const r = roads(k); land(k, true); garden(k, { night: 'MIDNIGHT SNACK' }); country(k, true); lampsOut(k, true); hall(k, { door: OUTLET, title: 'MIDNIGHT SNACK', back: true, things, words: [{ big: 'SHHHH', small: 'it is midnight' }, { big: 'WHO WAS THAT?', small: 'a board creaked' }, { big: 'STOP THAT CHEESE', small: 'everybody' }] }); pantry(k, { back: { door: BIG.door } }); kitchen(k, { back: true }); lights(k, r, lampsOut(k, false)); cellar(k, r.cellar, { back: { bare: LADDER.bare } }); lodger(k, true); meadow(k, r, { back: [...RAMP, ...LINK] });
    ladder(k, r.cellar); terraces(k, r.meadow); chimney(k, r.meadow); breadboard(k); behind(k); patches(k, r); shaft(k, true); hangSausages(k, LINKS, 40, [1, 2, 4, 6, 8, 9]); k.rail(WINCH, { mat: 'gloss', tint: '#f0c65a', r: 0.24 });
    k.bouncePad(uphill(r, MOONJELLY.d, MOONJELLY.off, 15.5), { r: 5, power: MOONJELLY.power }); { const f = r.cellar.at(CORK.s); k.bouncePad([f.pos.x + f.right.x * CORK.off, -24, f.pos.z + f.right.z * CORK.off], { r: 3, power: CORK.power }); }
    for (const i of [3, 4, 5, 7]) { const [a, b] = [BEHIND[i], BEHIND[i + 1]]; k.boostPad([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.14, (a[2] + b[2]) / 2], [Math.atan2(a[1] - b[1], Math.hypot(b[0] - a[0], b[2] - a[2])) * 57.3, Math.atan2(b[0] - a[0], b[2] - a[2]) * 57.3, 0], { w: 5, l: 6, power: 1.4 }); }
    k.zone('cannon', inShaft(0.4, 28.4), [8.6, 5, 6.6], { rot: SHAFT.yaw, path: DISHES, power: 3.5 });
    for (const d of [97, 124]) { const f = r.meadow.at(r.meadow.length - d); k.boostPad([f.pos.x, f.pos.y + 0.12, f.pos.z], [Math.asin(f.tan.y) * 57.3, Math.atan2(f.tan.x, f.tan.z) * 57.3 + 180, 0], { w: 5, l: 6 }); }
    k.boostPad(inKitchen([-4.6, 0.12, 13]), KITCHEN.yaw + 180, { w: 4, l: 5 }); // towards the sausages
    k.start(LINE, 90, { width: 10 }); k.main(mainRoute(r)); ways(k, r); bigOne(k, r); listeners(k, r); bedrooms(k, r); owner(k, r); winch(k); lost(k); life(k, r, things); k.killBelow(-60);
    return k.finish();
  },
};
