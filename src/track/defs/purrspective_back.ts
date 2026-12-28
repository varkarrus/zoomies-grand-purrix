// VANISHING POINT: the Backside of Purrspective. Gravity is a suggestion, and this time it is somebody else's.
//
// THE LAP. You start on the ceiling: the clouds and the far towers hang overhead. A staircase that is only lines until one stands in the right spot (or a trampoline) leads up through the cat flap,
// and beyond it everybody falls up, onto the underside of the bridge. Ribbon, hub, sinking blocks, over the lip of the waterfall and down the cliff beside it, along its foot, over the turning tower,
// up the avenue, out of the yawning cat, round the endless stair, up the west house, over the ceiling garden, down the wall and the grand stair, home.
// OTHER WAYS
//   spring    the trampoline throws you through the upper half of the flap: right side up on the wrong side of the bridge, the ribbon and the hub, and into the waterfall from the side
//   fall      down the waterfall: in the morning it fell up, by the evening it has thought better of it
//   banister  the rail of the slender tower, now that it goes down, and once more round
//   doubt     off the target on the landing court: the ceiling is where it always was
//   roofs     straight over the ceiling, up onto the long roof on the wall and down its steps
// LAST LAP: a paw turns the drawing by a quarter while the leader is on the bridge. What was left is now down: off the ceiling to the left, onto the page in the margin, and round it onto the home straight.
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import type { TrackDef } from '../../core/types.ts';
import { evening, PANES } from './purrspective_house.ts';
import { faceTones, materials, PASTELS } from './purrspective_look.ts';
import { paints, reprint, STYLE } from './purrspective_back_look.ts';
import { backPlan } from './purrspective_back_plan.ts';
import { dress } from './purrspective_back_dress.ts';
import { play } from './purrspective_back_play.ts';
import { roads } from './purrspective_back_road.ts';
import { sky } from './purrspective_back_sky.ts';

export const track: TrackDef = {
  info: INFO['purrspective-b'],
  build() {
    const k = new TrackKit(INFO['purrspective-b'], STYLE), B = backPlan();
    PANES.length = 0; materials(k); paints(k); roads(k, B); dress(k, B); sky(k); evening(k, true); play(k, B);
    k.start([0, 0.2, 0], 180, { width: 11 }); k.main(B.main); for (const a of B.alts) k.alt(a.name, a.o, a.nodes); k.killBelow(-60);
    return faceTones(reprint(k.finish(), PASTELS));
  },
};
