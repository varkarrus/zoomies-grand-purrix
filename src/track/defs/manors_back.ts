// GOOD MOURNING, the Backside of Bad Manors. It is seven in the morning, the party is over, and the Lord of the house, a very large ghost and vampire, is still up.
//
// The big idea: he hunts whoever is in front, and he is a gentleman about it. Where the sun falls through a window he cannot go, and one is faster there besides; the sun rises over the race and there are more beams every lap.
// On the last lap he has to be home before the light is: he runs beside the leader under the lid of his casket, holds two doors open that were shut until then, and goes to bed beside the finishing line.
// The house is the front's, run through the other way (its rooms take `back` = true). New are the terrace, the great vine, the trellis, the bell rope, the ramps to and from breakfast, the carpet, the tray, the lift shaft and the door.
//
//     s        what                          where (x, y, z)                            wide   character
//     0-105    down past his empty casket    (0, 0, 0) to z -108, y -12                 14     wide drift right round the casket, boxes
//   105-190    crypt nave                    west along z -108                          22     FIRST HUNT: he on the left, three sunbeams on the right. Last lap: the lift door on the right
//   190-330    conservatory                  up to (-82, 18, -28)                       15-18  two drifts uphill between plants that have eaten
//   330-435    terrace and great vine        x -80 to -14, y 18 to 50                   12     THE CLIMB: round the back of the stem, the house in front of the sunrise. Trellis on the left
//   435-500    the loft of the bread knives  east along z -28 at y 50                   14     four pendulums, now towards the tower; then a step down on to the landing
//   500-690    the bell tower                round (85, -6), y 44.6 to 14               14     385 degrees downhill, a ball of wool comes up; the bell rope goes down the middle
//   690-820    breakfast                     the table, y 19.5, z 40-121                12     SECOND HUNT; pad of jam for the landscape, ramp up, leap off the far end
//   820-945    ballroom                      a carpet carried from y 14 up to 20        11     just waxed: over it on the carpet, by chandelier and tray, or on foot and off the sofa
//   945-1065   out of the picture, the leap  (14, 20, 274) to y 3, then the hall        10     17 down beside the sleeping stairs, boxes
//  1065-1130   drawbridge that claps         z 152-118                                  12     as on the front
//  1130-1240   graveyard                     home                                       16     THIRD HUNT, sunbeams on the other side; last lap: the bed
//
// Side ways: trellis (landing to loft, a steep climb and a good vault), rope (the middle of the tower), country (table, landscape, hall), chandeliers, waxed (for whoever comes off the carpet),
// and on the last lap lift (crypt straight up to the terrace) and held door (ballroom straight into the hall).
// Files: plan (where things are), road (what is new), ways (routes), look (light, paints), lord, life (sunbeams, goodies, small things).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as B from './manors_ball.ts';
import * as C from './manors_crypt.ts';
import * as G from './manors_green.ts';
import * as O from './manors_grounds.ts';
import * as H from './manors_hall.ts';
import * as T from './manors_tower.ts';
import { DAWN, paint } from './manors_back_look.ts';
import * as L from './manors_back_life.ts';
import * as N from './manors_back_lord.ts';
import * as R from './manors_back_road.ts';
import { ways } from './manors_back_ways.ts';

export const info = INFO['manors-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, DAWN); paint(k);
    O.land(k, true); O.graveyard(k, true); O.drawbridge(k); O.front(k); O.shell(k);
    H.hall(k, true); H.landing(k, true); H.stairs(k, true); H.master(k, 'BACK BEFORE\nSUNRISE.\nPROBABLY. N.', () => 1); H.scene(k, true); B.ballroom(k, true); B.chandeliers(k); B.dining(k, true); B.table(k, true); T.tower(k, true); T.loft(k, true); T.blades(k, [6, 5, 4], 2.2 /* a graze at the end of a long climb would spoil it */); G.glasshouse(k, true); C.crypt(k, true); C.casket(k, true);
    R.terrace(k); const stem = R.vine(k); R.rope(k); R.wool(k); R.breakfast(k); R.carpet(k); R.welcome(k); R.tray(k); R.door(k); R.lift(k);
    k.start([0, 0, 0], 180, { width: 11 });
    ways(k, stem); N.lord(k); L.sunbeams(k); L.goodies(k); L.crockery(k); L.household(k); L.noises(k); L.audience(k); L.cameras(k);
    return k.killBelow(-30).finish();
  },
};
