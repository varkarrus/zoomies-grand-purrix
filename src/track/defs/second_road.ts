// SECOND BREAKFAST, part 3: the road and the way everybody goes along it.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { CELLAR, DOOR, FLIGHT, GULLY, HALL, HONEY, inKitchen, LANE, LINE, MEADOW, PANTRY, RANGE, RUN, SACKS } from './second_plan.ts';

export interface Roads { lane: Road; hall: Road; pantry: Road; honey: Road; meadow: Road; gully: Road; cellar: Road }
export function roads(k: TrackKit): Roads {
  const lay = (p: V3[], w: number, mat: string, side: string, thick = 0.8): Road => k.road(p.map((q) => ({ p: q, w })), { mat, side, thick });
  return { lane: lay(LANE, 9, 'path', 'soil', 1.4), hall: k.curve(HALL.map((p) => ({ p, w: 8 }))), pantry: k.curve(PANTRY.map((p) => ({ p, w: 8 }))), honey: k.curve(HONEY.map((p) => ({ p, w: 8 }))), meadow: lay(MEADOW, 9, 'mown', 'soil', 1.4), gully: lay(GULLY.slice(1, -1), 5, 'track', 'soil', 1), cellar: k.curve(CELLAR.map((p) => ({ p, w: 8 }))) };
}

/** Puts a name on the node nearest to a place. */
function tag(list: RouteNode[], name: string, near: readonly number[]): void {
  let b = Infinity, n = list[0]; for (const q of list) { const d = (q.p[0] - near[0]) ** 2 + (q.p[2] - near[near.length - 1]) ** 2; if (d < b && !q.tag) { b = d; n = q; } } n.tag = name;
}

export function mainRoute(r: Roads): RouteNode[] {
  const o = { w: 7.4 }, lane = r.lane.nodes(10, o), at = lane.reduce((b, n, i) => (Math.abs(n.p[0] - LINE[0]) + Math.abs(n.p[2] - LINE[2]) < Math.abs(lane[b].p[0] - LINE[0]) + Math.abs(lane[b].p[2] - LINE[2]) ? i : b), 0);
  const out = lane.slice(at), back = lane.slice(1, at); out[0] = { p: LINE, w: 7.4, tag: 'line' }; tag(out, 'step', DOOR.at); out[out.length - 1].p = [DOOR.at[0], 3, DOOR.at[2] + 3];
  const hall = r.hall.nodes(10, { w: 6.6 }).slice(1); tag(hall, 'bend', [-10, -18]); tag(hall, 'aisle', [-38, -41]);
  const pantry = r.pantry.nodes(10, { w: 6.4 }).slice(1, -1); tag(pantry, 'jelly', [-58, -43]); tag(pantry, 'cheese', [-104, -17]);
  const climb: RouteNode[] = [{ p: [-110, 15, SACKS.z - 0.7], w: 6, climb: true, tag: 'sacks' }, { p: [-110, SACKS.top, SACKS.z + 3], w: 6, tag: 'shelf' }];
  const honey = r.honey.nodes(10, { w: 6.4 }).slice(1); Object.assign(honey[honey.length - 1], { p: HONEY[HONEY.length - 1], jump: 'tap', tag: 'drop' });
  const run = k(RUN.slice(2).map((p) => inKitchen(p)), 7); run[0].tag = 'kitchen'; run[2].tag = 'trough'; run[run.length - 1].tag = 'peel';
  const stove = k([[-0.6, RANGE.top, 114], [0, RANGE.top, 126], [0, RANGE.top, 140]].map((p) => inKitchen(p as V3)), 6); stove[1].tag = 'rings';
  const steam: RouteNode[] = [{ p: inKitchen([0, RANGE.top, 151]), w: 5, air: true, tag: 'steam' }, ...FLIGHT.slice(1).map((p): RouteNode => ({ p, w: 5, air: true }))];
  const meadow = r.meadow.nodes(10, o); meadow[0].tag = 'roof'; tag(meadow, 'swing', [-46, -43]); tag(meadow, 'fence', [-90, -62]); tag(meadow, 'gate', [-150, -24]); tag(meadow, 'stile', [-169, 9]); tag(meadow, 'hatch', [-172, 19]);
  const cellar = r.cellar.nodes(10, { w: 6.6 }).slice(1); tag(cellar, 'landing', [-173.4, 52]); tag(cellar, 'pool', [-85, 103]); tag(cellar, 'cave', [-50, 118]); tag(cellar, 'hoard', [-38, 133]); tag(cellar, 'trench', [48, 161]); tag(back, 'out', [96, 161]);
  return [...out, ...hall, ...pantry, ...climb, ...honey, ...run, ...stove, ...steam, ...meadow, ...cellar, ...back];
}
const k = (points: V3[], w: number): RouteNode[] => points.map((p) => ({ p, w }));
