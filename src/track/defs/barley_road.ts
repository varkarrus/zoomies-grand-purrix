// BARLEY THERE, part 3: the road and the way everybody goes along it.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BARLEY, BARN, from, HOPS, LANE, LIFT, LINE, LOW, RACE, ROOF, W } from './barley_plan.ts';

export interface Roads { barley: Road; low: Road; hops: Road; race: Road }
export function roads(k: TrackKit): Roads {
  const lay = (p: V3[], mat: string, side: string, thick = 0.8): Road => k.road(p.map((q) => ({ p: q, w: W })), { mat, side, thick });
  return { barley: lay(BARLEY, 'lane', 'soil', 1.4), low: lay(LOW, 'path', 'soil'), hops: lay(HOPS, 'lane', 'soil', 1.4), race: lay(RACE, 'stone', 'stone', 1.6) };
}

/** Puts a name on the node nearest to a place. */
function tag(list: RouteNode[], name: string, near: readonly number[]): void {
  let b = Infinity, n = list[0]; for (const q of list) { const d = (q.p[0] - near[0]) ** 2 + (q.p[2] - near[near.length - 1]) ** 2; if (d < b && !q.tag) { b = d; n = q; } } n.tag = name;
}

export function mainRoute(r: Roads): RouteNode[] {
  const o = { w: LANE }, hill = r.barley.nodes(10, o), at = hill.reduce((b, n, i) => (Math.abs(n.p[0] - LINE[0]) + Math.abs(n.p[2] - LINE[2]) < Math.abs(hill[b].p[0] - LINE[0]) + Math.abs(hill[b].p[2] - LINE[2]) ? i : b), 0);
  const down = hill.slice(at), back = hill.slice(0, at).filter((n) => n.p[0] > LIFT[LIFT.length - 1][0] + 4); down[0] = { p: LINE, w: LANE, tag: 'line' };
  Object.assign(down[down.length - 1], { jump: 'glide', tag: 'leap' }); tag(down, 'brow', [-37, 30]);
  const low = r.low.nodes(10, o).slice(1).filter((n) => n.p[2] < BARN.at[2] + 28 || n.p[0] < 110); low[0].tag = 'wagon'; tag(low, 'field', [11, 121]); tag(low, 'green', [94, 88]); tag(low, 'square', [72, 67]); tag(low, 'market', [46, 3]); tag(low, 'corner', [92, -4]); tag(low, 'yard', [103, 8]); tag(low, 'well', [42.4, 36]); tag(low, 'pond', [8, 116]); tag(low, 'shore', [56, 57]);
  const foot = from(BARN.at, BARN.yaw, BARN.len - 0.6), top = BARN.top - BARN.floor, edge = from(BARN.at, BARN.yaw, BARN.len + BARN.porch - 0.5, 0, top);
  const barn: RouteNode[] = [{ p: from(BARN.at, BARN.yaw, BARN.len - 9), w: 7 }, { p: foot, w: 6, climb: true, tag: 'net' }, { p: from(BARN.at, BARN.yaw, BARN.len + 3, 0, top), w: 6 }, { p: edge, w: 6, jump: 'tap', tag: 'hatch' }];
  const up = (s: number): V3 => from(ROOF.at, ROOF.yaw, s - ROOF.len / 2, 0, (ROOF.rise * s) / ROOF.ridge), roof: RouteNode[] = [{ p: up(4.5), w: 7, tag: 'roof' }, { p: up(13), w: 7, tag: 'slope' }, { p: up(ROOF.ridge - 0.5), w: 7, jump: 'tap', tag: 'ridge' }];
  const hops = r.hops.nodes(10, o).slice(1); hops[0].tag = 'hops'; tag(hops, 'strings', [190, 96]); tag(hops, 'poles', [184, 0]); tag(hops, 'spring', [159, -94]);
  const race = r.race.nodes(10, o).slice(1); tag(race, 'weir', [84, -104]); tag(race, 'last weir', [-96, -104]); Object.assign(race[race.length - 1], { air: true, tag: 'wheel', w: 6 });
  return [...down, ...low, ...barn, ...roof, ...hops, ...race, ...LIFT.slice(0, -1).map((p): RouteNode => ({ p, w: 5, air: true })), { p: LIFT[LIFT.length - 1], w: LANE, tag: 'home' }, ...back];
}
