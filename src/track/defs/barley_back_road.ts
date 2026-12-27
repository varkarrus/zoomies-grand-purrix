// MIST OPPORTUNITY, part 3: the road and the way everybody goes along it. Roads are laid in the direction of the front, so that whatever counts along them still stands where it stood; only the route runs the other way.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BARN, from, LANE, LINE, ROOF, W } from './barley_plan.ts';
import { BED, GARDEN, HILL, JETTY, onStairs, ROUNDABOUT, STAIRS, VALLEY } from './barley_back_plan.ts';
import type { Roads } from './barley_road.ts';

export interface BackRoads extends Roads { mill: Road }
export function roads(k: TrackKit): BackRoads {
  const lay = (p: V3[], mat: string, side: string, thick = 0.8): Road => k.road(p.map((q) => ({ p: q, w: W })), { mat, side, thick });
  return { barley: lay(HILL, 'lane', 'soil', 1.4), low: lay(VALLEY, 'path', 'soil'), hops: lay(GARDEN, 'lane', 'soil', 1.4), race: lay(BED, 'stone', 'stone', 1.6), mill: lay(ROUNDABOUT, 'lane', 'soil', 1.4) };
}

function tag(list: RouteNode[], name: string, near: readonly number[]): void {
  let b = Infinity, n = list[0]; for (const q of list) { const d = (q.p[0] - near[0]) ** 2 + (q.p[2] - near[near.length - 1]) ** 2; if (d < b && !q.tag) { b = d; n = q; } } n.tag = name;
}

/** A place on the roof of the other barn: `s` = 0 at the eaves towards the yard, 23 on the ridge; `off` to the right of whoever comes from the hops. */
export const onRoof = (s: number, off = 0): V3 => from(ROOF.at, ROOF.yaw, s - ROOF.len / 2, -off, s > ROOF.ridge ? ROOF.rise * (ROOF.len - s) / (ROOF.len - ROOF.ridge) : (ROOF.rise * s) / ROOF.ridge);

export function mainRoute(r: BackRoads): RouteNode[] {
  const o = { w: LANE }, back = (road: Road): RouteNode[] => road.nodes(10, o).reverse(), hill = back(r.barley), at = hill.reduce((b, n, i) => (Math.hypot(n.p[0] - LINE[0], n.p[2] - LINE[2]) < Math.hypot(hill[b].p[0] - LINE[0], hill[b].p[2] - LINE[2]) ? i : b), 0);
  const out = hill.slice(at), home = hill.slice(1, at); out[0] = { p: LINE, w: LANE, tag: 'line' }; tag(out, 'planks', [-101, -76]); tag(home, 'top', [-37, 14]);
  const mill = r.mill.nodes(10, o).slice(1); tag(mill, 'bed', [-117, -105.6]);
  const race = back(r.race).slice(1); tag(race, 'weir', [-74, -104]);
  const hops = back(r.hops).slice(1); tag(hops, 'spring', [159, -94]); tag(hops, 'poles', [181, -18]); tag(hops, 'belt', [207, 88]); tag(hops, 'strings', [185, 96.4]); hops[hops.length - 1] = { p: JETTY[0], w: 7 }; hops.push({ p: JETTY[1], w: 6.4, air: true, tag: 'gap' });
  const roof: RouteNode[] = [{ p: onRoof(20, 1), w: 7, tag: 'roof' }, { p: onRoof(12, 2.6), w: 7, tag: 'slates' }, { p: onRoof(0.9, 6), w: 6, jump: 'tap', tag: 'eaves' }];
  const top = BARN.top - BARN.floor, L = (s: number, y = 0): V3 => from(BARN.at, BARN.yaw, s, 0, y), barn: RouteNode[] = [{ p: L(BARN.len + BARN.porch + 1, top), w: 6, tag: 'porch' }, { p: L(BARN.len + 1.2, top), w: 6, air: true, tag: 'hatch' }, { p: L(8), w: 7, tag: 'hay' }];
  const low = back(r.low).filter(({ p: [x, , z] }) => !(x > 106 && z > 18) && !(x < 7 && z < 116));
  tag(low, 'corner', [92, -4]); tag(low, 'yard', [103, 8]); tag(low, 'market', [46, 3]); tag(low, 'well', [42.4, 36]); tag(low, 'square', [72, 67]); tag(low, 'green', [93, 88]); tag(low, 'shore', [56, 57]); tag(low, 'dock', [79, 72]); tag(low, 'field', [51, 148]); tag(low, 'pond', [9, 117]);
  const { faces, tops, pad } = STAIRS, bales: RouteNode[] = [{ p: onStairs(faces[0] - pad + 1.4, 0, 3.2), w: 7, air: true, tag: 'bales' }, { p: onStairs(faces[1] - pad + 1.4, 0, tops[0] + 0.6), w: 7, air: true, tag: 'step' }, { p: onStairs(faces[2] - pad + 1.4, 0, tops[1] + 0.6), w: 7, air: true, tag: 'second step' }, { p: onStairs(faces[2] + 9, 0, 40.2), w: 7, tag: 'brow' }];
  return [...out, ...mill, ...race, ...hops, ...roof, ...barn, ...low, ...bales, ...home.filter((n) => n.p[2] < 24)];
}
