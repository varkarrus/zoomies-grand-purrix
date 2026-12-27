// BAD MANORS. A haunted house that would love to have you to stay. Somewhere under it lies Lord Nosfuratu, a ghost and a vampire, and on the last lap he gets up.
//
// The big idea: nothing in here is out to hurt anybody, but everything keeps time to the waltz (212 beats a minute, three to a bar), and the house does as it likes: stairs swing, pictures are doors, the drawbridge claps.
// North = +z = from the graveyard into the house; whoever runs north has +x on the left. One loop: north through the hall, east through a picture, south through the east wing and up its tower, west over the start, down into the crypt and up again.
//
//     s        what                          where (x, y, z)                            wide   character
//     0-114    graveyard, up the causeway    (0, 0, 0) to z 118                          16     sun of a sort, a soft S, boxes, pad before the bridge
//   114-152    the drawbridge that claps     two leaves over the soup, z 118-152         12     up slowly for three bars, and clap: ride it up or run it flat; soup below
//   152-256    great hall, swinging stairs   (0, 3, 172) to a landing at y 20, z 254      13-8  the stairs lead to the ball (left) or to the landscape (right), three bars each
//   256-296    the picture called THE BALL   a portal to a balcony of the ballroom        8-14  leap down from the balcony, y 20 to 14
//   296-410    ballroom, right 90 round the band   x 40-124, z 144-228                   17-12 dancing couples that go round in time, boxes
//   410-505    dinner for thirteen           over the table, y 19.5, z 121-56             12     twelve guests, one chair marked YOU, up a ramp and off the end
//   505-765    the bell tower, left 385      round (85, -6), r 22, y 14 to 44.6           14     one long climb: portraits on violet, clocks on red; a ball of wool rolls down the outer lane, the bell swings at the top
//   765-838    the loft of the bread knives  west along z -28 at y 50, over the start     14     four pendulums, a rhythm; loaves and toasters
//   838-905    the leap                      from x -12 down to x -80, y 50 to 18         18     glide into the mouth of a flower
//   905-1045   conservatory, left 90, 90     x -86 to -134, y 18 to -12, S then E         18-15  drifts downhill past plants that snap
//  1045-1145   the crypt                     east along z -108 at y -12 to the casket     18     fast and straight at him, boxes
//  1145-1255   left 90 and up into the open  x 0, z -80 to 0                              16     between two walls to the line, pad
//
// Other ways (seconds against the main road, skill .95, 150 cc; median of a lap started at six different moments, because the stairs decide a good deal):
//   painting     s 213-463    stairs when they lean right, A WALK IN THE COUNTRY: over two painted hills, out of a frame above the dinner table        -0.3
//   chandeliers  s 295-463    from the balcony over two swinging chandeliers to the gallery of the dining room                                          -0.8
//   underTable   s 399-520    between the legs, past the children's table: calm, kibble                                                                                    -0.2
//   chimney      s 486-709    ROOF: four kicks up a warm chimney, over the pantry roof, in at the top of the tower; a footstool for whoever slips       -0.9
//   cape         s 1111-1225  last lap: up the Lord's cape, off his shoulder and over the trench                                                       +0.5, for beginners 0
//
// The three laps: he knocks; the casket stands open a crack and red eyes blink; out he comes (manors_plan `out`, set off by the first cat on the green stair, trigger sfx:coffinLid). He sings to the end of the race, holds out his
// cape for a road, stands on the roof of the house at the same time, forty-odd times a racer, for those who come out of the ground, and fetches the last cat home himself. Meanwhile the moon goes red and the eyes of the house with it.
//
// Files: manors_plan = rooms, clocks, paths; _look = paint; _things = furniture; _folk = who lives here; _grounds, _hall, _ball, _tower, _green, _crypt = the places in road order; _ways = the routes; _life = boxes, pads, crockery, spectators, sounds, flyover.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as B from './manors_ball.ts';
import * as C from './manors_crypt.ts';
import * as G from './manors_green.ts';
import * as O from './manors_grounds.ts';
import * as H from './manors_hall.ts';
import * as L from './manors_life.ts';
import { STYLE, paints } from './manors_look.ts';
import * as T from './manors_tower.ts';
import { ways } from './manors_ways.ts';

export const track: TrackDef = {
  info: INFO.manors,
  build() {
    const k = new TrackKit(INFO.manors, STYLE); paints(k);
    O.land(k); O.graveyard(k); O.drawbridge(k); O.front(k); O.shell(k);
    H.hall(k); H.landing(k); H.stairs(k); H.master(k); H.scene(k); B.ballroom(k); B.chandeliers(k); B.dining(k); B.table(k); T.tower(k); T.loft(k); T.blades(k); T.chimney(k); G.roof(k); G.glasshouse(k); C.crypt(k); C.casket(k); C.cape(k); C.lord(k);
    k.start([0, 0, 0], 0, { width: 11 });
    ways(k); L.goodies(k); L.crockery(k); L.audience(k); L.noises(k); L.cameras(k);
    return k.killBelow(-30).finish();
  },
};
