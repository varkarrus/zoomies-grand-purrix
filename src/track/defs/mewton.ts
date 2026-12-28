// Planet Mewton. A world so small that one runs all the way round it, through it, and once over the top of its moon.
//
// The lap: over the red plain under the Department's flagship, past two craters that are litter trays, over the rim of a third, round the apple tree and into the mouth of a cave
// that is a cat. Down through the cavern to a hole in its floor, and in: down, still down, past the core of the world, and suddenly up from here. Out in the lobby of the Department
// of Cats, up its scratching post, through the tests (cats land on their feet) and off the ramp, over the saucer park, past the cucumbers and the cleft, and home from the other side.
//   mewton_plan   where everything is, in longitude and latitude        mewton_land    the ground          mewton_road  roads, the hole, the tube
//   mewton_cave   the cavern     mewton_lab   the Department, bare      mewton_moon    the moon, saucers, and what floats away on the last lap
//   mewton_ways   the lap and the ways beside it                        mewton_look    colours, materials, the four looks
//   mewton_shapes props          mewton_show  outdoors    mewton_deep   underground    mewton_dept  indoors        mewton_life  items, lights, sounds, cameras
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as C from './mewton_cave.ts';
import * as L from './mewton_land.ts';
import * as B from './mewton_lab.ts';
import * as M from './mewton_moon.ts';
import { STYLE, paints } from './mewton_look.ts';
import * as O from './mewton_road.ts';
import * as D from './mewton_deep.ts';
import * as I from './mewton_life.ts';
import * as T from './mewton_dept.ts';
import * as S from './mewton_show.ts';
import { props } from './mewton_shapes.ts';
import { ways } from './mewton_ways.ts';

export const track: TrackDef = {
  info: INFO.mewton, gate: 'line',
  build() {
    const k = new TrackKit(INFO.mewton, STYLE); paints(k); props(k);
    M.early(k); L.planet(k); O.outdoors(k); C.shell(k); C.road(k); B.lab(k); B.vents(k); M.moon(k); M.saucers(k); M.loose(k); M.slabs(k);
    S.mothership(k); S.wild(k); S.trays(k); S.tree(k); S.maw(k); S.ring(k); S.sky(k); S.parking(k); S.science(k); S.listening(k); S.homestretch(k); S.crowds(k); S.floaters(k);
    D.growths(k); D.ribs(k); D.vein(k); D.words(k); D.beacon(k); D.core(k); T.dome(k); T.lobby(k); T.tests(k); T.mouth(k);
    I.moonbus(k); I.test4(k); I.goodies(k); I.lamps(k); I.sounds(k); I.cameras(k); I.litterers(k); I.flight(k);
    ways(k);
    return k.killBelow(-420).finish();
  },
};
