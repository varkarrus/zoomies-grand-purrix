// MIDNIGHT SNACK, part 4: the way round and the other ways. Backwards where the road is the front's, with shelves, terraces and the dive where it is not.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BEHIND, BOARD, DISHES, DIVE, inShaft, LADDER, LINK, LINKS, MOONJELLY, POST, RAMP, TERRACES, WINCH } from './second_back_plan.ts';
import { DOOR, FLUE, inKitchen, LINE, RAD, SACKS, SHAFT } from './second_plan.ts';
import { deckAt, tunAt } from './second_cellar.ts';
import type { Roads } from './second_road.ts';

/** The nodes of a road between two distances, against its direction. */
const back = (r: Road, from: number, to: number, w: number, step = 10, y?: number): RouteNode[] => { const n = Math.max(1, Math.round((from - to) / step)); return Array.from({ length: n + 1 }, (_, i) => { const p = r.at(from - ((from - to) * i) / n).pos; return { p: [p.x, y ?? p.y, p.z], w }; }); };
const tagged = (list: RouteNode[], tag: string, i = 0): RouteNode[] => { list[i < 0 ? list.length + i : i].tag = tag; return list; };
const at = (r: Road, s: number, off = 0, y = 0): V3 => { const f = r.at(s); return [f.pos.x + f.right.x * off, f.pos.y + y, f.pos.z + f.right.z * off]; };
/** A place on the hill, `d` from the cellar doors, `off` to the left of whoever comes up. */
export const uphill = (r: Roads, d: number, off = 0, y?: number): V3 => { const p = at(r.meadow, r.meadow.length - d, off); return y === undefined ? p : [p[0], y, p[2]]; };

export function mainRoute(r: Roads): RouteNode[] {
  const lineAt = r.lane.frames.reduce((b, f) => (Math.abs(f.pos.x - LINE[0]) < Math.abs(b.pos.x - LINE[0]) ? f : b)).s, { one, two, bare, floor } = LADDER, C = r.cellar, M = r.meadow, L = M.length;
  const garden = back(r.lane, lineAt, 0, 7.4); garden[0] = { p: LINE, w: 7.4, tag: 'line' }; garden[garden.length - 1].tag = 'brink';
  const down = back(C, C.length - 8, 156, 6.6); tagged(down, 'hoard', 10); tagged(down, 'tub', 14); const vault = tagged(back(C, 146, 74, 6.4), 'pool'); vault.forEach((n, i) => { if (146 - i * (72 / (vault.length - 1)) < bare[1]) n.p[1] = floor; }); vault[3].tag = 'vault';
  const step = (s: number, y0: number, y1: number, tag: string, o: Partial<RouteNode> = { jump: 'hold' }): RouteNode[] => { const a = at(C, s + (o.climb ? 0.8 : 7.4)), b = at(C, s - 3.4); return [{ p: [a[0], y0, a[2]], w: 6, tag, ...o }, { p: [b[0], y1, b[2]], w: 6 }]; };
  const hatch = [...step(one.at, floor, one.y, 'crates'), ...step(two.at, one.y, two.y, 'crates 2'), ...step(bare[0], two.y, C.at(3).pos.y, 'sacks', { climb: true })];
  const [T1, T2] = TERRACES, node = (d: number, y?: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: uphill(r, d, 0, y), w: 7, ...o });
  const hill = [node(T1.d - 7.4, undefined, { jump: 'hold', tag: 'terrace' }), node(T1.d + 3.6, T1.y, { tag: 'jelly' }), { p: uphill(r, MOONJELLY.d, MOONJELLY.off * 0.6, T1.y + 0.6), air: true, w: 5 }, node(56, T2.y, { tag: 'upper' }), node(66)];
  const roof = back(M, L - 76, 43, 7.4); tagged(roof, 'swing', Math.round((L - 76 - 88) / 10)); roof[roof.length - 1].tag = 'fork';
  const planks = RAMP.map((p, i): RouteNode => ({ p, w: i ? 6.2 : 7, ...(i === RAMP.length - 1 ? { air: true, tag: 'brim' } : {}) })), dive = tagged(DIVE.slice(0, -1).map((p): RouteNode => ({ p, w: 4, air: true })), 'flue', 1);
  const kit = (list: [number, number, number, Partial<RouteNode>?][]): RouteNode[] => list.map(([x, y, z, o]) => ({ p: inKitchen([x, y, z]), w: 6.4, ...o }));
  const kitchen = kit([[0, 6, 134, { tag: 'rings', w: 5 }], [0, 6, 122, { w: 5.4 }], [-1, 6, 113, { w: 5.4 }], [-3, 0.4, 98], [-5.4, 0, 82, { tag: 'peel' }], [-2, 0, 64, { tag: 'trough' }], [3, 0, 46], [3.4, 0, 28, { tag: 'board' }], [0.6, 0, BOARD.z0 + 1], [0, BOARD.h, BOARD.z1 - 1.4, { w: 6, tag: 'honey' }]]);
  const honey = back(r.honey, 58, 3, 6.2); Object.assign(honey[honey.length - 1], { p: [-109.6, SACKS.top, SACKS.z + 0.8], air: true, tag: 'edge' });
  const pantry = tagged(back(r.pantry, 58, 6, 6.4), 'landing'); tagged(pantry, 'aisle', 4);
  const hall = back(r.hall, r.hall.length, 5, 6.6); tagged(hall, 'bend', 5); tagged(hall, 'home', 11);
  const out: RouteNode[] = [{ p: [DOOR.at[0], 3, DOOR.at[2] + 3], w: 7, tag: 'step' }, ...back(r.lane, r.lane.length - 12, lineAt + 9, 7.4)];
  return [...garden, ...down, ...vault, ...hatch, ...hill, ...roof, ...planks, ...dive, ...kitchen, ...honey, ...pantry, ...hall, ...out];
}

const rail = (points: V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true }));
export function ways(k: TrackKit, r: Roads): void {
  // over the tuns: a cork throws one up, the loading deck leads on, and a leap over the corner saves the first shelf
  const over = [2, 1, 0].flatMap((i): RouteNode[] => [{ p: tunAt(r.cellar, i, 0.7), w: 2 }, { p: tunAt(r.cellar, i, 0), w: 2 }, { p: tunAt(r.cellar, i, -0.9), w: 2, jump: 'tap' }]); over[0] = { p: tunAt(r.cellar, 2, 0.3), w: 2 };
  const edge = (s: number, off: number): V3 => { const p = at(r.cellar, s, off); return [p[0], deckAt(r.cellar, s)[1], p[2]]; };
  k.alt('tuns', { from: 'tub', to: 'sacks', weight: 0.35, skill: 0.4 }, [{ p: at(r.cellar, 174, 3), w: 4 }, { p: at(r.cellar, 160, 8.6), w: 3.4 }, { p: at(r.cellar, CORK.s, CORK.off, 0.6), w: 3, air: true }, ...over.slice(0, 1), ...over.slice(2), ...[84, 74, 64].map((s): RouteNode => ({ p: deckAt(r.cellar, s), w: 3 })), { p: edge(56, 13.4), w: 3 }, { p: edge(49, 11.8), w: 3, jump: 'hold' }, { p: at(r.cellar, LADDER.two.at - 5, 5, LADDER.two.y - r.cellar.at(LADDER.two.at - 5).pos.y), w: 4 }]);
  k.alt('winch', { from: 'terrace', to: 'swing', weight: 0.35, skill: 0.4 }, [{ p: uphill(r, 7.4, -5), w: 4, jump: 'hold' }, { p: [-168.8, TERRACES[0].y, 18.6], w: 3, jump: 'tap' }, ...rail(WINCH.slice(0, -1)), { p: WINCH[WINCH.length - 1], w: 2, air: true }]);
  // the rope down the front of the chimney: straight on where the planks swing out
  const a = POST.yaw * RAD, up = (u: number, y: number): V3 => [FLUE.x - Math.sin(a) * u, y, FLUE.z - Math.cos(a) * u];
  k.alt('rope', { from: 'fork', to: 'flue', weight: 0.3, skill: 0.5 }, [...back(r.meadow, 26, 6, 6), { p: [LINK[1][0] + 1, LINK[1][1], LINK[1][2] - 2.6] /* the post with the notice is on the right */, w: 5 }, { p: [LINK[2][0] + 0.5, LINK[2][1], LINK[2][2] - 1], w: 5 }, { p: LINK[3], w: 5 }, { p: up(POST.face + 0.7, LINK[4][1]), w: 5, climb: true }, { p: up(POST.face - 2, POST.top), w: 5, air: true }, { p: DIVE[0], w: 4, air: true }]);
  k.alt('sausages', { from: 'board', to: 'aisle', weight: 0.35, skill: 0.4 }, [{ p: inKitchen([-5, 0, BOARD.z0 + 1]), w: 3 }, { p: inKitchen([-5.4, BOARD.h - 1, BOARD.z1 + 3.4]), w: 3, jump: 'tap' }, ...rail(LINKS.slice(0, -1)), { p: LINKS[LINKS.length - 1], w: 2, air: true }]);
  const late = BEHIND.slice(5).map((p): RouteNode => ({ p, w: 4.6 }));
  k.alt('dumb waiter', { from: 'trough', to: 'home', weight: 0.3, skill: 0.3 }, [{ p: inKitchen([8, 0.2, 34]), w: 4 }, { p: inKitchen([14.6, 0, 19]), w: 3.6, slow: 0.45 }, { p: inShaft(5.6, SHAFT.top), w: 3, air: true }, ...DISHES.slice(0, -1).map((p): RouteNode => ({ p, w: 3, air: true })), { p: [-61, 3.5, -9], w: 3.6 }, ...late.slice(0, -1)]);
  k.alt('the Big One\'s hole', { from: 'landing', to: 'home', when: 'final', weight: 0.6, skill: 0.2, settle: 1 }, [...BEHIND.slice(0, -1).map((p): RouteNode => ({ p, w: 4 }))]);
}
export const CORK = { s: 147, off: 12.5, power: 36 } as const;
