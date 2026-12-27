// THE SHOW MUST GO WRONG: the Backside of Cirque du Sommeil. After midnight nobody leaves, the great Purrsto has sawn somebody in half once too often, and the theremin player is missing since lap one.
// The lap (units on the way):
//      0  popcorn alley, shut; the bend round the cancelled parade; into the mouth of the hall of mirrors
//    160  two kick turns the other way round, whose glass kicks first; out of the hat onto the stage: chalk, numbers, a detective                     bend: 'under' the seats, or the 'cannon'
//    440  over the mattress to the stage door, up the sword cabinet, across the lighting bridge, which is missing a piece
//    760  round the western deck, through the hoop, over the wires (or the 'net'), the empty elephant and down ring one                             ring one: 'coats'
//   1150  the sawdust, the way out (if you think so)
// Lap one is moonlit, lap two is dark but for the limelight on the leader. On the last the lamps come on, the police line falls, and one runs behind the hay ('hay'), where the victim sleeps, to be levitated.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { LAMP, NIGHT, NIGHT_DOORS, NIGHT_GAPS } from './circus_back_plan.ts';
import { backDecks, backRoute } from './circus_back_road.ts';
import { dark, fair, flights, limelight, noises, things } from './circus_back_life.ts';
import { bridge, cabinet, crimeScene, hall, nightPaints, organ, rings, sheetParade, victim, yard } from './circus_back_show.ts';
import { LINE_Z, paints } from './circus_plan.ts';
import { coats, floor, intoTheNets, nightGoodies, nightRoads, shotBack, underTheSeatsBack } from './circus_back_ways.ts';
import { elephant, paperHoop, spiralRails, tentFloor, westDeck, wireAct } from './circus_rings.ts';
import { roads } from './circus_road.ts';
import { bigTop, gate, seats } from './circus_tent.ts';

export const info = INFO['circus-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, NIGHT); paints(k, LAMP); nightPaints(k);
    k.box(900, 2, 700, { mat: 'grass', at: [0, -2.12, 0] });
    bigTop(k, NIGHT_DOORS); gate(k, 'CIRQUE DU SOMMEIL', 'closed. you may leave. nobody has'); seats(k, NIGHT_GAPS); roads(k, 'line'); nightRoads(k); backDecks(k); tentFloor(k, false);
    wireAct(k, true); spiralRails(k, ([x, , z]) => x > 111 && z > 31 && z < 47); elephant(k, true); paperHoop(k); westDeck(k, true); cabinet(k); bridge(k);
    k.start([0, 0, LINE_Z], 0, { width: 10 });
    const { main, kick } = backRoute(k); hall(k, kick); k.main(main); shotBack(k); underTheSeatsBack(k); coats(k); intoTheNets(k); floor(k); nightGoodies(k); crimeScene(k); yard(k); organ(k); rings(k); sheetParade(k); victim(k); fair(k); dark(k); things(k); limelight(k); noises(k); flights(k);
    k.killBelow(-20);
    return k.finish();
  },
};
