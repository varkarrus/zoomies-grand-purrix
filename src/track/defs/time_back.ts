// LONG, LONG AGO: the Backside of Time Flies. The museum in the morning, then forward to the day after tomorrow, back to a Sunday in the park, and back again to where something bright is coming down.
import type { RouteNode, TrackDef } from '../../core/types.ts';
import * as F from '../feats.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { AT, ERAS, FUTURE, GATE, HALL, PARK, STONE, beds } from './time_plan.ts';
import { futureBack, hallBack, parkBack, stoneBack } from './time_back_road.ts';
import { land } from './time_land.ts';
import { paints } from './time_look.ts';
import { STYLE, bounds } from './time_back_look.ts';
import { catRock, gate as arch, oldTree, threeSitters } from './time_shapes.ts';
import { futureAge, parkAge, stoneAgeBack } from './time_back_ages.ts';
import { breakables, flight, pickups, sounds } from './time_back_goodies.ts';
import { bones } from './time_back_museum.ts';
import { life } from './time_back_life.ts';
import { sky } from './time_back_sky.ts';
import { build, routes } from './time_back_ways.ts';

const THREE = { ...INFO['time-b'], laps: 3 };

export const track: TrackDef = {
  info: THREE,
  build() {
    const k = new TrackKit(THREE, STYLE); paints(k); k.mat('thread', { tex: 'knit', color: '#ff4f9a', color2: '#d02a78', scale: 3, foot: 'cloth' }); for (const b of beds) b.length = 0;
    const inside = <R>(era: number, fn: () => R): R => { let r!: R; k.group({ at: AT[era] }, () => { r = fn(); }); return r; };
    const hall = hallBack(k), future = inside(FUTURE, () => futureBack(k)), park = inside(PARK, () => parkBack(k)), stone = inside(STONE, () => stoneBack(k));
    build(k, inside); for (const e of ERAS) inside(e, () => { land(k, e); catRock(k, e, 7); arch(k, e); oldTree(k, e); threeSitters(k, e); });
    inside(FUTURE, () => futureAge(k, future.lift)); inside(PARK, () => parkAge(k)); inside(STONE, () => stoneAgeBack(k, stone.neck)); bones(k); sky(k); life(k); routes(k); pickups(k); breakables(k); sounds(k); k.flyover(...flight());

    // the same four holes in time, the other way through
    const gate = (era: number, side: 1 | -1): F.Door => ({ at: [AT[era][0] + GATE.x + side, AT[era][1], AT[era][2] + GATE.z], rot: 90 }), hole = { w: GATE.w - 1, h: GATE.h - 1, round: true };
    const p1 = F.portal(k, { at: [0, 0, HALL.back + 3], rot: 180 }, gate(FUTURE, 1), hole), p2 = F.portal(k, gate(FUTURE, -1), gate(PARK, 1), hole), p3 = F.portal(k, gate(PARK, -1), gate(STONE, 1), hole), p4 = F.portal(k, gate(STONE, -1), { at: [0, 0, HALL.end], rot: 180 }, hole);
    const lap = (n: RouteNode[]): RouteNode[] => n.slice(1, -1);
    k.start([0, 0, 0], 180);
    k.main([...hall.out, ...p1, ...lap(future.nodes), p2[0], { ...p2[1], tag: 'today' }, ...lap(park), p3[0], { ...p3[1], tag: 'long ago' }, ...lap(stone.nodes), ...p4, ...hall.home]); k.laps('today', 'long ago', 1);
    k.killBelow(-20); const t = k.finish(), [, two] = t.laps!; bounds.out = 84; t.runUp = 82; bounds.home = t.routes[0].length - two - 286; return t;
  },
};
