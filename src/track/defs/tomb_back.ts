// CURSE YOU LATER. The Backside of the Tomb of Bastet: somebody has taken the golden mouse, the great sphinx is awake and wants it back, and something with ears sits in front of the sun.
//
// THE LAP (heights in brackets)
//   avenue, left round the lake, past the scarabs, up the great steps (32), over the edge and straight down the golden wall (-45)
//   the well, the treasury, right round the goddess, the pillared hall, the blades (their wave runs with you again)
//   up the sand slide (0): the sand flows against you, stone yarn comes down its east side (she lets it fall from under her chin). Out between her paws, one of which is awake as well
// OTHER WAYS (from .. to)
//   barque    pier, boat of the sun, jetty
//   banister  up the golden rail beside the great steps
//   raft      the lost balls of yarn roll across the well one behind the other: run over their tops
//   flap      the cat flap through her plinth
//   gold      laps 1 and 2: up the EAST wall, over the ceiling, down her face, off her nose, in at the old window, by a hole in the wall down into the pillared hall
//   lotus     a flower with a spring in it, lotus top, slab, fallen beam, lotus top, tapestry
//   gilt, gilt2  strips of gold on the walls of the slide, where no sand flows
// LAST LAP  she turns her head. Her nose now points at a window that was shut: `gaze` leads along the priests' passage over the roof of the hall and comes out halfway up the slide.
// FILES  tomb_back_plan: numbers.  _road: what is new to drive on.  _ways: routes, pads, boxes, kibble, flyover.  _look: eclipse, paint, and what changes in the front's furniture.  _life: paw, stare, notices.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as A from './tomb_art.ts';
import { falseDoor } from './tomb_curse.ts';
import { desertLife } from './tomb_desert.ts';
import * as D from './tomb_dress.ts';
import * as G from './tomb_goddess.ts';
import * as I from './tomb_halls.ts';
import { audience, offerings } from './tomb_life.ts';
import { tombMats } from './tomb_look.ts';
import * as O from './tomb_outside.ts';
import { scarabs } from './tomb_scarabs.ts';
import * as T from './tomb_treasury.ts';
import * as B from './tomb_back_plan.ts';
import { gate, notices, paw, stare } from './tomb_back_life.ts';
import { ECLIPSE, curseMats, haunted } from './tomb_back_look.ts';
import { breach, climb, eastWall, loft, raft, strips, turningHead, yarn } from './tomb_back_road.ts';
import { ways } from './tomb_back_ways.ts';
import { F } from './tomb_plan.ts';

export const info = INFO['tomb-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, ECLIPSE); tombMats(k); D.dressMats(k); curseMats(k);
    haunted(k, () => {
      const hole = { at: B.BREACH.z, w: B.BREACH.w, y: B.BREACH.y, h: B.BREACH.h };
      O.sphinxProp(k); A.judges(k); O.desert(k); O.horizon(k); O.avenue(k); O.greatSphinx(k, { awake: true, paw: 1 }); O.pyramid(k, true); O.greatSteps(k, true); O.lake(k); const dunes = O.duneRoad(k);
      const slide = climb(k); I.bladeHall(k, { back: true, east: [{ at: B.DRAIN.z, w: B.DRAIN.w, h: B.DRAIN.h, frame: 'gold', frameW: 0.9 }] }); const hall = I.pillarHall(k, { east: [hole] });
      const chamber = G.chamber(k, { windows: [{ at: B.SILL, w: 14, y: B.LOFT - F, h: 12, frame: 'gold', frameW: 1.2 }] }), crown = eastWall(k), flap = G.goddess(k, (head) => turningHead(k, head));
      const { way: tre, gallery: spill } = T.treasury(k, { gallery: B.spillPts(), west: [hole] }), well = T.well(k, 0.1), shaft = T.shaft(k); G.screen(k); breach(k); const passage = loft(k);
      A.curse(k); A.procession(k); A.jars(k); A.mummy(k); A.ozymeowdias(k); falseDoor(k, 1e9);
      D.roads(k, { hall, chamber, well, dunes }, -1); D.people(k); D.court(k); D.rooms(k); desertLife(k);
      scarabs(k, { at: [-107, 0.2, -22], rot: 152 }); audience(k); offerings(k, { chamber, flap, tre });
      const gilt = strips(k, slide); yarn(k); raft(k); paw(k); stare(k); gate(k); notices(k);
      k.start([0, 0, 0], 180, { width: 11 });
      ways(k, { slide, strips: gilt, hall, chamber, crown, flap, tre, spill, loft: passage, well, shaft, dunes });
    });
    return k.finish();
  },
};
