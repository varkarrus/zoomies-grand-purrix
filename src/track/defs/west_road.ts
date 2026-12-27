// ONCE UPON A TAIL, part 2: the road, from the lane down the dune round to the edge of the ogre's roof, and the way everybody goes along it.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { along, arc, BEND, DECK, FIELDS, LANE, LEAP, RIVER, ROOF, START, STATION, street, STREET_LEN, U, W, WALL, Y } from './west_plan.ts';

/** The town road, laid in one piece from the dune to the foot of the station. */
export const TOWN: V3[] = [
  ...LANE, [140, U, START.z], [START.line, U, START.z], [80, U, START.z], [50, U, START.z], [START.to, U, START.z - 0.4],
  ...[8, 30, 52, 74, 96, STREET_LEN - 2].map((s): V3 => { const p = street(s).at; return [p[0], U, p[2]]; }),
  ...arc([-74, 105], 36, -30, -90, U, U, 4).slice(1), [STATION.x, U, STATION.foot],
];

export interface Roads { town: Road; fields: Road; roof: Road }
export function roads(k: TrackKit): Roads {
  const lay = (P: V3[], o: { mat: string; thick: number; side?: string; w?: number }): Road => k.road(P.map((p) => ({ p, w: o.w ?? W })), o);
  const town = lay(TOWN, { mat: 'road', thick: 0.5, side: 'earth' }), fields = lay([[81, -2.6, -1.4], ...FIELDS.slice(3)], { mat: 'road', thick: 2.4, side: 'earth' }), roof = lay(ROOF, { mat: 'tiles', thick: 1.4, side: 'beam', w: 7 });
  k.road([[STATION.x, 0, STATION.foot + 1], [STATION.x, 0.1, STATION.foot], [STATION.x, STATION.y * 0.5, (STATION.foot + STATION.top) / 2], [STATION.x, STATION.y, STATION.top], [STATION.x, STATION.y, STATION.edge]].map((p) => ({ p: p as V3, w: W })), { mat: 'planks', side: 'beam', thick: 0.9, straight: true });
  k.box(DECK.x1 - DECK.x0, 0.7, DECK.half * 2, { mat: 'planks', at: [(DECK.x0 + DECK.x1) / 2, Y.deck - 0.7, DECK.z] });
  return { town, fields, roof };
}

export function mainRoute(r: Roads): RouteNode[] {
  const all = r.town.nodes(12, { w: W - 0.8 }), from = all.findIndex((n) => n.p[0] < START.line && n.p[2] > START.z - 1), late = all.slice(from), landing = all.slice(0, from);
  const tag = (list: RouteNode[], name: string, near: V3): void => { let b = Infinity, n = list[0]; for (const q of list) { const d = Math.hypot(q.p[0] - near[0], (q.p[1] - near[1]) * 0.5, q.p[2] - near[2]); if (d < b) { b = d; n = q; } } n.tag = name; };
  late[0] = { p: [START.line, U, START.z], w: W - 0.8, tag: 'line' }; tag(late, 'mill', [54, U, START.z]); tag(late, 'street', street(8).at); tag(late, 'saloon', street(72).at); tag(late, 'bend', [-102, U, 126]); late.pop();
  const s = STATION, e = 0.05, up: RouteNode[] = [
    { p: [s.x, 0.2, s.foot - 1], w: 7, tag: 'foot' }, { p: [s.x, s.y * 0.52, (s.foot + s.top) / 2], w: 7 }, { p: [s.x, s.y + e, s.top - 1], w: 7, tag: 'platform' }, { p: [s.x, s.y + e, s.edge + 8], w: 6 }, { p: [s.x, s.y + e, s.edge + 0.4], w: 5, air: true },
    { p: [s.x, Y.wagon, 15], w: 4.4 }, { p: [s.x, Y.wagon, 0], w: 4.4, tag: 'train' }, { p: [s.x, Y.wagon, -14], w: 4.4 },
    ...along(arc(BEND.at, BEND.r, 270, 184, Y.wagon, Y.wagon, 7), { w: 4.4 }).slice(1),
    { p: [DECK.x0 + 5, Y.deck, DECK.z], w: 7, tag: 'deck' }, { p: [DECK.x0 + 20, Y.deck, DECK.z], w: 7.5 }, { p: [DECK.x1 - 1.4, Y.deck, DECK.z], w: 7.5, jump: 'hold', tag: 'plunge' },
  ];
  const river: RouteNode[] = [...along(RIVER.slice(1), { w: 6.6 })]; river[0] = { p: [27, Y.bed + 0.9, -90], w: 7 }; river.forEach((n) => (n.p = [n.p[0], Y.bed + 0.9, n.p[2]])); tag(river, 'river', [45, Y.bed, -90]);
  const f = r.fields.nodes(12, { w: W - 0.8 }).filter((n) => n.p[2] > 4 || n.p[0] > 100); f.unshift({ p: [81, -8.7, -29], w: 6.4 }, { p: [81, -5.6, -15], w: 6.4 }, { p: [81, -2.5, -1.6], w: 7 }); tag(f, 'bank', [81, 0, 10]); tag(f, 'fields', [85, 4, 60]); tag(f, 'rock', [153, 14.6, 4]); f.pop();
  const w = WALL, climb: RouteNode[] = [{ p: [w.x - 9, w.foot + U, w.z], w: 6.5, tag: 'haywall', jump: 'hold' }, { p: [w.x - 0.7, w.foot + 4.4, w.z], w: 6, climb: true }, { p: [w.x + 4, Y.yard + U, w.z], w: 6.5, tag: 'yard' }];
  const tiles = r.roof.nodes(10, { w: 6.4 }).slice(1); tag(tiles, 'tiles', [236, 47, -53]); tiles.pop();
  const D = (t: number, y: number): RouteNode => ({ p: [LEAP[0] + (LANE[6][0] - LEAP[0]) * t, y, LEAP[2] + (LANE[6][2] - LEAP[2]) * t], w: 8, air: true });
  const fly: RouteNode[] = [{ p: [LEAP[0], LEAP[1], LEAP[2] - 0.8], w: 6, jump: 'glide', tag: 'leap' }, D(0.22, 50), D(0.42, 42), D(0.62, 32), D(0.82, 21)];
  landing.splice(0, landing.findIndex((n) => n.p[2] > LANE[6][2] - 6)); landing[0].tag = 'down';
  return [...late, ...up, ...river, ...f, ...climb, ...tiles, ...fly, ...landing];
}
