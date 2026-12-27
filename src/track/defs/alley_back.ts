// NINE-VOLT ALLEY, BACKSIDE: UNPLUGGED. The whole quarter has blown a fuse. Moon, stars, paper lanterns, candles, and the neon fish is dark and asleep. The front's lap the other way round;
// map coordinates and heights as in alley.ts and alley_city.ts. Lap 1386, about 38 s at 150 cc.
//   s    0  market, finish line at v -72, south; right (r 30) into the taxi street v -150, west, with the taxis                                          [wide, dark, lanterns over it]
//   s  219  round the bend (r 32) to the kitchen yard: KNOCK SIX TIMES, six kicks up between two walls to the hatch of the noodle bar (y 0 to 20)           [the front has a drop here]
//   s  379  past the stove (it is a gas stove), right, along the counter between the guests and out of the window
//   s  548  THE FISH BREATHES IN: leap at its mouth and it does the rest; through it, uphill, over tongue and ribs, out at the tail (y 21 to 32)              [the front runs over its back]
//   s  704  tin roofs, a red springboard, the longest leap (y 32 to 33); round the roofs (r 28, r 28) at the moon                                          [wide]
//   s  995  down three flights of stairs, two leaps across the street (y 33 to 0), over a puddle
//   s 1155  hotel corner (r 26), red bridge under the fish, market
//
// Other ways. Gains between split and merge at 150 cc, skill 0.95:
//   roofs      start > bend              gallery, awning, in at one door of the karaoke bar and out at the other, a gangway, a pad at its foot              0.5 s
//   wire       stove > springboard       rice cake, three hats, and the power line, which is dead. Mostly.                                                 1.5 s
//   billboard  counter > tin roofs       serving board, two hoardings with a bed sheet between them, up the lean-to                                        0.4 s
//   dive       springboard > hotel       head first off the inside of the roofs, onto a mattress in the yard of the front's shaft                          1.4 s
//   washing    roofs > hotel             somebody's washing line, over all three flights                                                                   0.4 s
//   lap        second flight > bridge    past the lucky cat                                                                                                0.9 s
//   scratch    first flight > hotel      wall-run on the scratching board, over the puddle with dry feet                                                   0.2 s
//   fan        yard > stove              last lap only: the kitchen fan runs again and blows everybody up the shaft                                        1.7 s and more
//   floor      counter > window          no short cut: the way out for whoever falls off the counter; behind the chests there are mats up to the window
// Last lap: the lights come back one street at a time (`power` in alley_back_dark.ts), just ahead of the first cat; every sign that has fallen on the road lights up and is a boost pad.
//
// Files: alley_back_dark (a kit that switches everything off, and on again), alley_back_road (lap, yard, springboard, fences), alley_back_fish (the sleeping fish and its breath),
// alley_back_ways (the other ways, the fallen signs), alley_back_dress (lanterns, candles, notes, the lodger, items, kibble, tour).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { alleyMats, city, fireEscapes, ground, P, railway, S } from './alley_city.ts';
import { fishMats, luckyCat, pond } from './alley_fish.ts';
import { barMats, noodleBar } from './alley_bar.ts';
import { alley, gallery, karaoke, LINE, market, streetMats, taxis } from './alley_street.ts';
import { catRoof, dressMats, gantry, landing, square, taxiSide, trainRoofs } from './alley_dress.ts';
import { signMats } from './alley_signs.ts';
import { cabMats } from './alley_cab.ts';
import { clayMats } from './alley_clay.ts';
import { screen, screenMats } from './alley_screen.ts';
import { airship, train, trainMats } from './alley_train.ts';
import { cinema, showMats } from './alley_shows.ts';
import { pondLife, pushables, roofGarden, tinPaint } from './alley_life.ts';
import { DarkKit, OUTAGE } from './alley_back_dark.ts';
import { breath, fishPaints, sleeper } from './alley_back_fish.ts';
import { guard, lanes, lap, ramp, roadPaints, yard } from './alley_back_road.ts';
import { dressPaints, goodies, lights, lodger, rescue, SAYS } from './alley_back_dress.ts';
import { wayPaints, ways } from './alley_back_ways.ts';

export const info = INFO['alley-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new DarkKit(info, OUTAGE, SAYS);
    alleyMats(k); fishMats(k); barMats(k); streetMats(k); signMats(k); dressMats(k); clayMats(k); screenMats(k); cabMats(k); trainMats(k); showMats(k); k.mat('steelTrain', { color: '#c9d2ea', spec: 0.8 }); k.mat('trainGlass', { color: '#ffe9b0', emissive: 0.7 }); fishPaints(k); roadPaints(k); wayPaints(k); dressPaints(k);
    ground(k); city(k, true); fireEscapes(k); railway(k); pond(k, true); sleeper(k); breath(k); luckyCat(k); noodleBar(k); market(k); alley(k); taxis(k, true); gallery(k); karaoke(k);
    square(k); catRoof(k); landing(k); trainRoofs(k, true); taxiSide(k); gantry(k); screen(k); train(k, () => 60); airship(k); cinema(k); pondLife(k); tinPaint(k); pushables(k); roofGarden(k);
    yard(k); ramp(k); guard(k); lanes(k);
    k.start(P(0, 0, LINE), S, { width: 13 }); k.main(lap()); ways(k); rescue(k);
    lights(k); lodger(k); goodies(k);
    return k.relight().killBelow(-22).finish();
  },
};
