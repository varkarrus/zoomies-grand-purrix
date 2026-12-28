// FEEDING TIME. The Backside of Midnight Aquarium: eleven in the morning, the doors are open, the visitors are fish in bowls with rubber boots, and the road runs the other way.
//
// THE LAP (heights in brackets)
//   hall (0), in through the gift shop, the touch pool and up its PIER (10), a leap down onto the bowling lane (3), up the ice chute (14)
//   the NET over the penguin bowl throws you into the whale's mouth (21), rib to rib along the BONES and up the tail to the balcony (34)
//   terrace, a leap over the channel, down the SLIDE through the jellyfish hall with a gap in it (-10), glass tunnel, out of the Megalodon and home (0)
// OTHER WAYS (from .. to)
//   shelves    through the window of the shop and along its mezzanine
//   turtles    over the pool on two turtles and an air bed
//   backbone   up the penguins' cliff, onto the whale's nose, along its back and down the fairy lights to the terrace
//   floor      for whoever does not trust the net: staff door, moving walkway, up the scratching post
//   bucket     the feeding line over the open tank
//   lanterns   three jellyfish down the middle of their hall
//   glass      round the wall and over the ceiling of the tunnel
// LAST LAP  Otto has eaten and lies down across the terrace. The road goes under his arms, 'head' goes over him.
// FILES  aquarium_back_plan: numbers, the feeding line.  _road: what is new to drive on.  _ways: the other ways.  _face: turns round what the front puts up.
//        _look: day, water, slide.  _life: visitors, signs, what the front leaves behind.  _otto: the last lap.  _goodies: pads, boxes, kibble, flyover.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import type { Road } from '../kit.ts';
import { mats } from './aquarium_look.ts';
import { STYLE, day } from './aquarium_back_look.ts';
import { CHANNEL, bowl, hall, pool, rotunda, shop, tank, terrace, tunnel } from './aquarium_halls.ts';
import { turtles, whale } from './aquarium_life.ts';
import { RAMP, RIM } from './aquarium_plan.ts';
import { FLUME_A, FLUME_B, LEDGE, NET, OUT, PIER, SLIDE, named, nodes, onSlide } from './aquarium_back_plan.ts';
import { bones, catcher, feedingLine, lanterns, net, pier, post, slide, tipOfTheCliff } from './aquarium_back_road.ts';
import { dress, life } from './aquarium_back_life.ts';
import { goodies } from './aquarium_back_goodies.ts';
import { otto } from './aquarium_back_otto.ts';
import { hops, ways } from './aquarium_back_ways.ts';
import { aboutFace } from './aquarium_back_face.ts';

export const info = INFO['aquarium-b'];
const X = RAMP.x;

function main(k: TrackKit): void {
  k.main([
    { p: [0, 0.1, 0], w: 7 }, { p: [0, 0.1, -9], w: 7 }, ...named(named(nodes(OUT.shop, 1.4), 'hall', () => true), 'door', (p) => p[0] > 100),
    ...named(named(nodes(PIER.pts, 1.2).slice(0, -1), 'pier', (p) => p[0] > 116), 'crest', (p) => p[2] < -100), { p: [119, 10, -118], w: 4.6, air: true }, { p: [91, 3.4, -118], w: 6 },
    ...named(nodes(OUT.lane, 1.6, (p) => p[0] < 84), 'lane', () => true), ...named(nodes(OUT.chute, 1.8, (p) => p[2] < -80 && p[0] < 53), 'ice', () => true),
    { p: [0, 13.6, -78.4], w: 4.6 }, { p: [0, NET.at[1] + 0.1, NET.at[2]], w: 4, air: true, tag: 'net' }, { p: [0, 21, -44], w: 3.2 }, { p: [0, 22.4, -31], w: 3.2, tag: 'mouth' }, { p: [0, 23.7, -14], w: 3.4 }, { p: [0, 24.4, -1], w: 3.4 },
    { p: [0, 26.2, 7], w: 2.8 }, { p: [0, 28.8, 13.6], w: 2.8 }, { p: [0, 31.6, 21], w: 2.8, tag: 'tail' }, { p: [0, 32.4, 38], w: 2.8 }, { p: [0, 33.3, 55.4], w: 2.4, jump: 'tap' },
    { p: [0, RIM, 69], w: 4, tag: 'balcony' }, ...named(named(nodes(OUT.terrace, 1.6, (p) => p[2] > 74 && p[2] < 172), 'deck', (p) => p[0] > 20), 'corner', (p) => p[2] > 116), { p: [X, RIM + 0.9, CHANNEL.z0 - 1.2], w: 6, jump: 'hold', tag: 'channel' }, { p: [X, RIM, 206], w: 6 }, { p: [X, RIM, 216], w: 6, tag: 'landed' }, { p: [X, RIM, 226], w: 6 },
    ...named(nodes(LEDGE, 2.4).slice(0, -1), 'ledge', (p) => p[2] > 233 && p[2] < 246), ...named(nodes(FLUME_A, 2.4).slice(0, -1), 'slide', () => true), { p: onSlide(SLIDE.kick - 0.8, 20.4), w: 4.4, air: true }, { p: onSlide(SLIDE.land + 11, 12, 59), w: 6 },
    ...named(nodes(FLUME_B, 2.4).filter((n) => n.p[1] < 10), 'low', (p) => p[1] < -9.9), ...named(named(nodes(OUT.tunnel, 1.4).slice(1), 'glass', () => true), 'jaws', (p) => p[2] < 100), ...nodes(OUT.home, 1.4).slice(1, -2),
  ]);
}

export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STYLE); mats(k); day(k);
    let tube!: Road; aboutFace(k, () => { hall(k); tank(k); tube = tunnel(k); rotunda(k); terrace(k); bowl(k); pool(k); shop(k); whale(k); turtles(k); dress(k, tube); });
    pier(k); net(k); catcher(k); bones(k); slide(k); post(k); feedingLine(k); lanterns(k); hops(k); tipOfTheCliff(k); otto(k); life(k); goodies(k);
    k.start([0, 0.1, 0], 180, { width: 10 });
    main(k); ways(k, tube);
    k.killBelow(-40);
    return k.finish();
  },
};
