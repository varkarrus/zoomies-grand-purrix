// LAST BELL, the Backside of Homeroom Stretch: the same town at half past five, the other way round. In the morning everybody had to get into school; now everybody has to get out,
// and you have forgotten something on the second floor. So: up first. The parts are homeroom_back_*.ts, everything else is the front's, turned round by optional parameters.
//
//      s     what                                                                      ways
//      0     the start street, towards the sun over the sea, and round the houses      power (tied-down power line, up to the roof)
//    150     footbridge, bath house, the hatch over its boiler, playing field
//    310     the gym mat, and up the banner of the Napping Club
//    355     roof garden, 390 the hole and the evacuation slide                        drop (straight down past the one with the toast; the Fan Club does the rest)
//    510     second floor, round the landing, down the stairs against the clubs        banister (landing to gate)
//    745     out of the gate and down school hill, past what the dog has achieved      hedge (NOT AN EXIT: down the garden steps to the river)
//    950     river bank, towards the big screen: she sings the words, too              wire (parasol, tram wire), jetty (first laps), rocket (last lap: the big one)
//   1140     the crossing, the shopping street with its trucks                         sushi (with the belt)
//   1310     bakery bend, toast corner, home                                           walls (garden wall)
//
// Last lap: the sun goes, fireworks over the river and the sea, and the barge with the big one moors at the bank. Nobody has to stand back.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { DUSK, duskPaints, HOMEWORK, HOUR, IDLE, LANE, LINE_Z } from './homeroom_back_plan.ts';
import { bathHouse, footbridge, mainRoute, slide, under, wall } from './homeroom_back_road.ts';
import { ways } from './homeroom_back_ways.ts';
import { life } from './homeroom_back_life.ts';
import { dress } from './homeroom_dress.ts';
import { hill } from './homeroom_hill.ts';
import { further, land } from './homeroom_land.ts';
import { clutter, crowd } from './homeroom_life.ts';
import { park } from './homeroom_park.ts';
import { HOME_X, paints, ROSE } from './homeroom_plan.ts';
import { defineSakura, river } from './homeroom_river.ts';
import { roads } from './homeroom_road.ts';
import { school } from './homeroom_school.ts';
import { bigScreen, shops } from './homeroom_shops.ts';
import { town } from './homeroom_town.ts';

export const info = INFO['homeroom-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, DUSK); paints(k); duskPaints(k);
    const road = roads(k, true);
    defineSakura(k); land(k); town(k, { lit: true, corner: false }); further(k); shops(k, { lit: true, back: true, screen: false }); bigScreen(k, [100, 14, -176], -90, IDLE); for (const z of [-210, -142]) k.box(2.4, 52, 0.6, { mat: 'gloss', tint: ROSE, at: [118.4, 14, z] }); // one sees its flanks from up here
    river(k, { back: true }); hill(k, { gate: 'open', down: HOMEWORK, gap: [LANE - 9, LANE + 9] }); school(k, { lit: true, spins: false, down: true, hour: HOUR }); dress(k, { down: true }); park(k, LINE_Z, { back: true });
    footbridge(k); bathHouse(k); under(k); wall(k); const chute = slide(k);
    k.start([HOME_X, 0.06, LINE_Z], 0, { width: 10 });
    k.main(mainRoute(road.town, road.bank, chute)); ways(k); crowd(k); clutter(k); life(k);
    return k.killBelow(-20).finish();
  },
};
