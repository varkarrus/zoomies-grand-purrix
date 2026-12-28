// Dark Side of the Mew, the Backside of Planet Mewton: at night, the other way round, and the gravity is out of order.
//
// LAP      (s = distance from the line; longitudes in brackets run down from 360)
//      0   HOME, under the prism, with slabs of loose road overhead (350 to 268); 215 the CLEFT, whose middle piece hangs in the sky
//    250   SAUCER PARK and floating cucumbers (252 to 172); 430 a BEAM lifts one onto the gallery
//    480   the DEPARTMENT the wrong way round (155 to 100), its hall, and down the TUBE through the core
//    850   the CAVERN; 900 up ROOT 9, a wall to claw up, out through the back of the big cat's head and over its nose
//   1075   the ORCHARD and the apples that fall up; 1160 the bent plank over the CRATER; 1200 the PLAIN and home
// LAST LAP everything weighs what it should: the bridge comes down, the big cat opens its mouth (the old road, `mouth`), six saucers hover over the craters (`runway`), and the lights go on.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as I from './mewton_back_life.ts';
import { STYLE, backPaints } from './mewton_back_look.ts';
import * as B from './mewton_back_plan.ts';
import * as O from './mewton_back_road.ts';
import * as N from './mewton_back_show.ts';
import { ways } from './mewton_back_ways.ts';
import * as C from './mewton_cave.ts';
import * as D from './mewton_deep.ts';
import * as T from './mewton_dept.ts';
import * as A from './mewton_lab.ts';
import * as L from './mewton_land.ts';
import { litterers } from './mewton_life.ts';
import * as M from './mewton_moon.ts';
import * as P from './mewton_plan.ts';
import { props } from './mewton_shapes.ts';
import * as S from './mewton_show.ts';

const info = INFO['mewton-b'];
export const track: TrackDef = {
  info, gate: 'line',
  build: () => P.otherSide({
    beds: [{ frames: B.APRON.frames, lead: false, tail: false }, { frames: B.HEAD.frames, lead: false, tail: false }, { frames: B.RAMP.frames, lead: true, tail: false }], shaft: { u: P.up(B.SHAFT.lon, B.SHAFT.lat), r: B.SHAFT.r + 3.4 },
    room: [0, 0.35, 0.7, 1].map((x) => B.vec(B.RISE.at(B.RISE.length * x).at).normalize()).concat(P.up(B.BARK.lon, B.BARK.lat)), pull: B.PULL, light: B.adrift, backs: N.BACKS, clear: [B.RISE, B.LANDING],
  }, () => {
    const k = new TrackKit(info, STYLE); backPaints(k); N.nightProps(k); props(k); // whatever exists already the front leaves alone
    M.early(k, B.FLIGHTS); L.planet(k); O.roads(k); O.gaps(k); C.shell(k); O.deepRoad(k); O.root(k); A.lab(k); A.vents(k, B.WAY.duct); O.moon(k); M.saucers(k, B.HOPS, (i) => O.hopPad(k, i)); O.slabs(k); O.draught(k); O.mended(k); O.beam(k); O.horn(k); O.runway(k);
    S.mothership(k); S.wild(k); S.trays(k); S.tree(k); S.maw(k); S.ring(k); S.sky(k); S.parking(k); S.listening(k); S.homestretch(k); S.crowds(k); S.floaters(k);
    D.growths(k); D.words(k); D.beacon(k); D.core(k); T.dome(k); T.lobby(k); T.tests(k); T.mouth(k);
    N.prism(k); N.repairs(k); N.onStrings(k); N.rootwork(k); N.yawn(k); N.pillars(k); N.nightbus(k); N.boards(k); N.ridge(k);
    I.goodies(k); I.lamps(k); I.sounds(k); I.cameras(k); litterers(k); I.flight(k); ways(k); return k.killBelow(-420).finish();
  }),
};
