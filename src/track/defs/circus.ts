// CIRQUE DU SOMMEIL. "The greatest nap on earth." A travelling circus where the artists are wide awake and the audience never is: in by popcorn alley, up through the big top, over the
// wire, out of the cannon, through a magician's hat and home by the hall of mirrors. About 4 units per metre; +x is east, -z is north. The lap is 1341 units, 69 up and 69 down.
//
// The lap (distance, place, heading and turns, height, half-width):
//      0  POPCORN ALLEY     -z through the stalls to the big top, a very small car on the right      y 0          8.5
//     95  THE CURTAIN       in under the canvas, left into ring one                                  y 0
//    180  RING ONE          once round it, left R 35, up the podiums past the sleeping lions         y 0 -> 15    7
//    300  THE ELEPHANT      four cats in a suit; between its legs, or over it (elephant)             y 15
//    350  THE LADDER        paws up the scaffold to the wire                                         y 15 -> 36
//    390  THE HIGH WIRE     three wires side by side, a unicyclist on the way, a net below           y 36         3 wires
//    460  THE PAPER HOOP    a leap through it onto the west deck                                     y 38 -> 34
//    505  THE BANDSTAND     left R 16, 180 degrees, round the band, the outer edge banked            y 34         6.5
//    585  THE CANNON        shoots everybody the length of the tent and out through its wall         y 34 -> 69 -> 0
//    900  THE MAGICIAN      right R 40, over his stage; he has just sawn his assistant in half       y 0          8
//   1040  THE HAT           into one hat, out of another 400 units away                              y 0
//   1092  KICK ONE          the first mirror wall: leap off it, 90 degrees to the left               y 0          5
//   1140  KICK TWO          the second one, 90 degrees back to the right, and out of the cat's mouth y 0
//   1175  THE ROAD HOME     right R 34 twice, along the empty street of the parade                   y 0          8.5
//
// Other ways (from -> to, what it asks, what it pays against 31.3 s at 150 cc, one lap without anybody else):
//   elephant  trunk -> platform     up his trunk and along his back                                              1.0 s
//   net       platform -> perch     for those who fall off the wire: bounced back up to a rope                   0.0 s
//   roof      platform -> mirrors   the blue wire, a trapeze, the last pole, and down the canvas on a quilt      2.8 s; 2.1 at 50 cc, 2.3 at 100, 1.9 at 200
//   seats     plaza -> stage        in under the canvas and all the way round under the audience, eight pads     1.5 s; -2.7 at 50 cc, 2.2 at 200
//   behind    kick1 -> home         forgot to kick: round behind the glass                                       0.1 s, without the kibble and the kick
//   past      between -> home       forgot the second one                                                       -0.4 s
//   parade    out -> plaza          last lap only: over the backs of the parade, across the line                -1.2 s, but nobody throws anything up there
//
// Matinee, evening show, gala: the light goes with the laps. On the second one the halves of the assistant run about by themselves, on the last one all three rings play at once, the
// confetti comes down, the four paper hoops burn (crepe paper) and the parade marches (it starts when the leader begins the lap).
//
// Files: circus_plan (places, paints, shapes), _road (the lap), _ways (the seven above), _tent (canvas, seats, audience, gate), _rings (ring one, wire, band, cannon), _magic (hats, stage,
// halves), _mirrors (the hall), _parade (floats, their street), _fair (stalls, small car, rides, outskirts), _life (under the seats, artists, boxes, kibble, sounds, flyover).
// What the Backside can call is exported there and takes its places as parameters.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { balloon, outskirts, popcornAlley, rides } from './circus_fair.ts';
import { company, flights, gala, goodies, sounds, underSeats } from './circus_life.ts';
import { backLot } from './circus_magic.ts';
import { hallOfMirrors } from './circus_mirrors.ts';
import { parade } from './circus_parade.ts';
import { LINE_Z, paints, STYLE } from './circus_plan.ts';
import { elephant, flightHoops, lions, paperHoop, pyramid, spiralRails, tentFloor, westDeck, wireAct } from './circus_rings.ts';
import { decks, mainRoute, roads } from './circus_road.ts';
import { audience, bigTop, gate, seats } from './circus_tent.ts';
import { behindTheGlass, intoTheNet, overElephant, overTheRoof, underTheSeats } from './circus_ways.ts';

export const track: TrackDef = {
  info: INFO.circus,
  build() {
    const k = new TrackKit(INFO.circus, STYLE); paints(k);
    k.box(900, 2, 700, { mat: 'grass', at: [0, -2.12, 0] });
    bigTop(k); gate(k); seats(k); audience(k); roads(k); decks(k);
    tentFloor(k); wireAct(k); spiralRails(k); pyramid(k); lions(k); flightHoops(k); elephant(k); paperHoop(k); westDeck(k);
    k.start([0, 0, LINE_Z], 180, { width: 10 });
    const { main, kick } = mainRoute(k); hallOfMirrors(k, kick); backLot(k); k.main(main); overElephant(k); intoTheNet(k); overTheRoof(k); underTheSeats(k); behindTheGlass(k); parade(k); popcornAlley(k); rides(k); balloon(k); outskirts(k);
    underSeats(k); company(k); goodies(k); sounds(k); gala(k); flights(k);
    k.killBelow(-20);
    return k.finish();
  },
};
