// TOMB OF BASTET. A pharaoh's cat, buried by people who had the right idea about cats. About 4 units per metre, monumental.
//
// The big idea: gravity follows gold. Wherever there is a golden road you can run on it, up a wall, over the ceiling, down a goddess's nose.
// North = +z = into the pyramid; whoever runs north has +x on the left. One long hairpin: north along x = 0, round the goddess, south along x = -70. Indoors the floor lies at F = -45.
//
//     s        what                    where (x, y, z)                                     wide   character
//     0-84     avenue of sphinxes N    (0, 0, 0) to the door between the great paws, z 84  17     sun, start straight, boxes z 58
//    84-250    the sand slide N        S-bends down to (-2, F, 230), out to x -31          24     fast half-pipe, pad in the trough
//   250-335    the hall of blades N    x +-12, z 230-314, axes at z 250 266 282 298        24     rhythm, boxes z 319
//   335-450    the pillared hall N     x +-31, z 318-428, weaving 10 to each side          15     tricky
//   450-670    the goddess, left 180   chamber x -96..22, z 428-530; bend of radius 35     16     awe: one long drift round (-35, 480)
//   670-800    the treasury S          x -108..-34, z 302-424, over the coins (F + 5.5)    14     bumpy, boxes z 388
//   800-935    the well, a C of r 19   x -122..-46, z 222-299, round the scales            13     tight but forgiving: marble inside both corners, a bank like a bobsled's between them, pad on the way out, water at F - 9
//   935-1040   the golden wall S       up z 194 from F to the terrace at y 32              24-13  gravity turns, pad halfway
//  1040-1135   the great steps S       terrace z 172, boxes z 171, down to z 90            21     flying downhill, the whole desert in view
//  1135-1420   the dunes S, left 180   round the lake (-56, -12), bend of radius 47.5      17     scarabs s 1185 and 1252, boxes z 0, pad (-47, -81)
//
// Other ways (seconds won at 150 cc between fork and merge, median of 24 laps):
//   lotus     s 235-484    ramp beside the axes, along the tapestry, lotus top, fallen beam, lotus top; whoever slips is back on the road       -1.4
//   gold      s 430-802    up the wall, over the ceiling, between her ears, off her nose, in at the window, down the gallery; long, nine pads   -0.9
//   flap      s 474-667    the relief under her tail is a cat flap: straight through the plinth, narrow and soft underfoot                      -1.1
//   scales    s 810-946    leap onto the pan, leap off; water steps catch you                                                                   -0.9
//   barque    s 1137-1393  jetty, leap, over the boat of the sun, leap, pier; the lake is wet                                                   -1.3
//   banister  s 975-1168   a hop from the terrace onto the golden rail beside the great steps, a pad at its foot; the right one leads to the boat  -0.9
// and for style: the backs of the scarabs, which are trampolines.
//
// The last lap: WHO WAKES THE CAT SHALL FEED THE CAT. The great sphinx opens her eyes and coughs up balls of yarn made of stone (tomb_curse). They roll through slide, blades and columns at 30 u/s,
// knock the axes aside and break the false door behind the goddess's chamber, where everybody else turns left.
//
// Files: tomb_plan = numbers and paths, tomb_look = paint and light, tomb_outside, tomb_halls, tomb_goddess, tomb_treasury = the places, tomb_curse = last lap, tomb_scarabs, tomb_art = the jokes,
// tomb_dress = borders, inlays, servants, the famous weighings; tomb_desert = caravan, market, pennants, the horizon; tomb_life = spectators and things to knock over, tomb_ways = routes, pads, boxes, kibble, cameras, flyover.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as A from './tomb_art.ts';
import { desertLife } from './tomb_desert.ts';
import * as D from './tomb_dress.ts';
import { STYLE, SUN, tombMats } from './tomb_look.ts';
import * as T from './tomb_treasury.ts';
import * as G from './tomb_goddess.ts';
import * as I from './tomb_halls.ts';
import * as O from './tomb_outside.ts';
import { ways } from './tomb_ways.ts';
import { yarnBalls } from './tomb_curse.ts';
import { audience, offerings } from './tomb_life.ts';
import { scarabs } from './tomb_scarabs.ts';

export const track: TrackDef = {
  info: INFO.tomb,
  build() {
    const k = new TrackKit(INFO.tomb, STYLE); tombMats(k); D.dressMats(k); O.sphinxProp(k); A.judges(k);
    O.desert(k); O.horizon(k); O.avenue(k); O.greatSphinx(k); O.pyramid(k); O.greatSteps(k); O.lake(k); const dunes = O.duneRoad(k);
    const slide = I.slide(k); I.bladeHall(k); const hall = I.pillarHall(k);
    const chamber = G.chamber(k), sun = G.sunPath(k), flap = G.goddess(k); const { way: tre, gallery } = T.treasury(k), well = T.well(k), shaft = T.shaft(k); G.screen(k);
    A.curse(k); A.mirrors(k, SUN); A.procession(k); A.jars(k); A.mummy(k); A.ozymeowdias(k);
    D.roads(k, { hall, chamber, well, dunes }); D.people(k); D.court(k); D.rooms(k); desertLife(k);
    yarnBalls(k); scarabs(k); audience(k); offerings(k, { chamber, flap, gallery, tre });
    k.start([0, 0, 0], 0, { width: 11 });
    ways(k, { slide, hall, chamber, sun, flap, tre, gallery, well, shaft, dunes });
    return k.finish();
  },
};
