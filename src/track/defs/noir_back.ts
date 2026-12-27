// CASE CLOSED, the Backside of Raining Cats. The rain has stopped, and the race goes the other way round, through a town that gets drier and more colourful with every lap.
//
// THE LAP (1228 units; heights of the road in brackets; s = distance from the finish line; the last lap, which is the longest road)
//      0  the line on Main Street (4) ............................. 30  in at the front door of THE BLUE MEW, past the bar, over the keys (10), out at the back
//     90  UP THE SIGN: B, L, U, E, four blocks on top of each other, claws on every one (35)
//    160  onto THE UMBRELLA, which throws one onto the highest roof (44); over the parapet
//    215  down the fire escape, once round (17) ................... 395  leap off the rope merchant's edge into the alley (3)
//    470  THE STORM DRAIN, last lap only: down, 300 units under Gutter Lane (-25), up again (1); all the way round is road
//    ...  before that GUTTER LANE instead: on lap one over whatever floats (-4), on lap two the same line six units lower, over puddles
//    945  Main Street, northwards ................................. 1077 the taxi wash ........... 1125 the pictures, and home
// OTHER WAYS (from .. to; seconds against the main road for a good bot at 150 cc)
//    155..425  washing   off the sign's roof along the washing line, over the next roof and down between the walls (-1.4)
//     30..205  kitchen   with the fish through the kitchen, over the yard, up the carpet (0; no letters to climb)
//    605..830  spiral    last lap only: once round the drain, from pad to pad (-1.7)
//   1040..1210 marquee   up the waiting taxi and over the door of the pictures (0; a pad)
// THE CLOCK  is no clock at all: `tide` is the leader's distance (noir_back_plan.ts). The water falls while he runs his second lap, and nobody sees it jump.
// FILES  noir_back_plan: every number.  _look: weather, paints, which lap may see which colour.  _climb: letters, umbrella, gangway.  _lane: rafts, puddles, switch, drain.  _ways: routes, items, pads, sounds of water.
//        _life: Sam, the birds, sunbathers, signs, what lies in the drain.  The rest is the front's own (noir_*.ts), built with `back`.
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { letterStairs, overTheEdge, umbrella } from './noir_back_climb.ts';
import { afloat, drain, junction, outlet } from './noir_back_lane.ts';
import { BACK_STYLE, BLUE, backPaints } from './noir_back_look.ts';
import { CHUTE, DRAIN, STAIRS, WIRE } from './noir_back_plan.ts';
import { morning } from './noir_back_life.ts';
import { ways } from './noir_back_ways.ts';
import { alley, flight, roofs, slot, YARDS, yard } from './noir_climb.ts';
import { club } from './noir_club.ts';
import { lane } from './noir_lane.ts';
import { ALLEY, CLUB, FLIGHT, HARD, LANE, LINE, STREET, YARD } from './noir_plan.ts';
import { mainStreet } from './noir_street.ts';
import { fill } from './noir_town.ts';

export const info = INFO['noir-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, BACK_STYLE); backPaints(k); k.more.chasers.push({ name: 'tide', who: 'leader', lead: 0, speed: 90, den: 0 });
    mainStreet(k, {
      back: true, reel: [{ big: 'CASE CLOSED', small: 'a film with a dry ending' }, { big: 'REEL TWO', small: 'in which it stops' }, { big: 'LAST REEL', small: 'now in colour. all of them' }], showing: [{ big: 'RAIN:  LAST SHOW', small: 'it had a good run' }, { big: 'COMING SOON:  SUN', small: 'nobody has seen it yet' }, { big: 'TONIGHT:  BLUE SKY', small: 'please bring sunglasses' }],
      subs: { UMBRELLAS: 'closing down', SUNGLASSES: 'queue here', 'UMBRELLA REPAIRS': 'gone fishing', 'TRENCH & COAT': 'and bathing suits', 'LOST PROPERTY': 'found: some', 'THE LONG BATH': 'is over' },
    }); club(k, { back: { fg: BLUE, motto: 'it was blue. she told you.' } }); lane(k, { back: true, lift: 4 }); afloat(k); junction(k); outlet(k); const D = drain(k);
    alley(k); slot(k, { down: true, wire: [...WIRE].reverse(), rail: [...WIRE, ...CHUTE] }); flight(k, STAIRS, true); roofs(k, true); yard(k, true); letterStairs(k); umbrella(k); overTheEdge(k);
    k.quad([-190, YARDS, -18], [34, YARDS, -18], [34, YARDS, -196], [-190, YARDS, -196], { mat: 'water', surf: 'water' });
    const keep = [{ P: STREET.pts, d: 30 }, { P: LANE.pts, d: 31 }, { P: ALLEY.pts, d: 30 }, { P: HARD.part('sandbags', 'top'), d: 28 }, { P: FLIGHT.pts, d: 24 }, { P: CLUB.pts, d: 26 }, { P: YARD.pts, d: 24 }, { P: [...DRAIN.fall, ...DRAIN.dive, ...DRAIN.long.slice(0, 3), ...DRAIN.long.slice(-3), ...DRAIN.rise, ...DRAIN.vent].map((p) => ({ p, w: 8 })), d: 20 }, { P: k.curve(WIRE.map((p) => ({ p }))).nodes(8).map(({ p }) => ({ p, w: 8 })), d: 19 }, { P: [{ p: [221, 1, 48] as V3, w: 8 }], d: 30 }], inside = (x: number, z: number): boolean => x > -130 && x < 190 && z > -98 && z < 46;
    fill(k, [-270, -250, 330, 220], keep, { except: (x, z) => inside(x, z), low: 38, high: 64 }); fill(k, [-130, -98, 194, 46], keep, { cell: 25, low: 22, high: 34 });
    morning(k, D); k.start(LINE, -90, { width: 11 }); ways(k, D); k.killBelow(-60); return k.finish();
  },
};
