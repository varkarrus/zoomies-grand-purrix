// BARLEY THERE, part 10: the other ways, from low to high. Sunken lane, old main road, round by the yard, hop strings, milk run, bell rope.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { backs, between } from './barley_field.ts';
import { CABLE, ELEVATOR, from, ground, HOLLOW, LINK, ROUND, RUNG, STATION, TERRACES, TOWER } from './barley_plan.ts';

const rail = (points: V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true }));

export function ways(k: TrackKit): void {
  // the sunken lane: narrow, thick with fog, 66 units shorter
  k.alt('hollow', { from: 'green', to: 'yard', weight: 0.3, skill: 0.35 }, HOLLOW.slice(1, -1).map((p) => ({ p, w: 3.6 })));
  // the old main road over the pond. While everybody sleeps on it one picks one's way between them
  k.alt('flock', { from: 'pond', to: 'shore', weight: 0.1, skill: 0.6, when: 'early' }, between().map((p) => ({ p, w: 2.4 }))); k.alt('main road', { from: 'pond', to: 'shore', weight: 0.5, skill: 0.1, when: 'final', settle: 7 }, backs().map((p) => ({ p, w: 1.8 })));
  // past the barn door, round the yard, up with the hay. Also where those end up who miss a roof
  const [a, b] = ELEVATOR; k.alt('hay lift', { from: 'corner', to: 'hops', weight: 0.2, skill: 0 }, [...ROUND.map((p): RouteNode => ({ p, w: 4.8 })), ...[0, 0.12, 0.5, 0.88, 1].map((u): RouteNode => ({ p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], w: 3.4, air: u === 1 }))]);
  // straight up the walls between the terraces
  const [t0, t1, t2] = TERRACES; k.alt('strings', { from: 'strings', to: 'poles', weight: 0.3, skill: 0.4 }, [{ p: [198.6, 31.8, 92.4], w: 4.4 }, { p: [203.4, 33.4, 84.2], w: 4, air: true }, { p: [204, t0.y, 75], w: 4 }, { p: [202.6, t0.y, t1.z0 + 0.6], w: 4, climb: true }, { p: [201.8, t1.y, t1.z0 - 3.4], w: 4 }, { p: [199.4, t1.y, 48], w: 4 }, { p: [196.4, t1.y, t2.z0 + 0.6], w: 4, climb: true }, { p: [193.4, t2.y, t2.z0 - 2.6], w: 3.2 }, { p: [187.6, t2.y, 30], w: 3.6 }, ...LINK.slice(1).map((p): RouteNode => ({ p, w: 4 }))]);
  // over it all on the milk cable
  k.alt('milk run', { from: 'brow', to: 'well', weight: 0.25, skill: 0.4 }, [{ p: [-41.4, 38.6, 41], w: 2.6 }, { p: from(STATION.at, STATION.yaw, -3), w: 2 }, { p: from(STATION.at, STATION.yaw, 5), w: 2, jump: 'tap' }, ...rail(CABLE.slice(1, -1)), { p: CABLE[CABLE.length - 1], w: 2, air: true }]);
  // up the bell rope. Whoever has rung is rung: the bell swings back, and the next thing one stands on is a barn
  const [x, z] = TOWER.at, h = TOWER.floor; k.alt('bell rope', { from: 'square', to: 'slope', weight: 0.25, skill: 0.5 }, [{ p: [67, 1.9, 55], w: 4 }, { p: [62.6, ground(62.6, 42), 42], w: 3.4 }, { p: [x, ground(x, z + TOWER.half + 2), z + TOWER.half + 0.6], w: 2.6, climb: true }, { p: [x, h, z + 3], w: 2.4, air: true }, ...RUNG.map((p): RouteNode => ({ p, w: 4, air: true }))]);
}
