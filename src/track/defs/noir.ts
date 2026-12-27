// Raining Cats. A film of 1941 in which it rains harder with every lap: the gutters start to run, the lowest street of the town fills up, and in the last lap the water opens a gate and the race goes over whatever floats.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { harbour as basin } from './noir_basin.ts';
import { climb } from './noir_climb.ts';
import { club } from './noir_club.ts';
import { lane, wave } from './noir_lane.ts';
import { life } from './noir_life.ts';
import { paints, STYLE } from './noir_look.ts';
import { AFLOAT, ALLEY, ARROW, CLUB, FLIGHT, HARD, LANE, LINE, QUAY, STREET, WASHING, YARD } from './noir_plan.ts';
import { casting } from './noir_sam.ts';
import { night } from './noir_night.ts';
import { mainStreet, quay } from './noir_street.ts';
import { fill } from './noir_town.ts';
import { ways } from './noir_ways.ts';

export const track: TrackDef = {
  info: INFO.noir,
  build() {
    const k = new TrackKit(INFO.noir, STYLE); paints(k); mainStreet(k); quay(k); lane(k); basin(k); wave(k); climb(k); club(k);
    // the rest of the town, wherever the race is not
    const wire = WASHING.slice(1).flatMap((q, i) => [0.2, 0.4, 0.6, 0.8, 1].map((t) => ({ p: [WASHING[i][0] + (q[0] - WASHING[i][0]) * t, 0, WASHING[i][2] + (q[2] - WASHING[i][2]) * t] as [number, number, number], w: 4 })));
    const keep = [{ P: STREET.pts, d: 30 }, { P: LANE.pts, d: 31 }, { P: QUAY.pts, d: 30 }, { P: ALLEY.pts, d: 30 }, { P: HARD.pts, d: 28 }, { P: FLIGHT.pts, d: 24 }, { P: ARROW.pts, d: 22 }, { P: CLUB.pts, d: 26 }, { P: YARD.pts, d: 24 }, { P: wire, d: 9 }, { P: AFLOAT.pts, d: 10 }], inside = (x: number, z: number): boolean => x > -130 && x < 190 && z > -98 && z < 46, harbour = (x: number, z: number): boolean => x > -140 && x < 266 && z > 70 && z < 200;
    fill(k, [-270, -250, 330, 280], keep, { except: (x, z) => inside(x, z) || harbour(x, z) || z > 200, low: 44, high: 72 }); fill(k, [-130, -98, 194, 46], keep, { cell: 25, low: 22, high: 34 }); fill(k, [-270, 200, 330, 280], keep, { low: 14, high: 34 });
    life(k); casting(k); night(k); k.start(LINE, 90, { width: 11 }); ways(k); return k.killBelow(-26).finish();
  },
};
