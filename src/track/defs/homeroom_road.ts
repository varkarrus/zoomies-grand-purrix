// HOMEROOM STRETCH, part 2: the road, from the landing after the glide round to the roof, and the way everybody goes along it.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { arc, BENDS, HOME_X, LAND_X, LINE_Z, SCHOOL, SHOP_X, SPIN, W, Y } from './homeroom_plan.ts';

const U = 0.06; // the road lies this much above the ground
/** The town road, laid in one piece from the landing street to the crossing. */
export const TOWN: V3[] = [
  [LAND_X, U, 33], [LAND_X, U, 58], [LAND_X, U, 82], [LAND_X, U, 104], ...arc(BENDS.home.at, BENDS.home.r, 90, -90, U, U, 8), [HOME_X, U, 104], [HOME_X, U, 70], [HOME_X, U, 48],
  ...arc(BENDS.toast.at, BENDS.toast.r, -90, -180, U, U, 5), ...arc(BENDS.shops.at, BENDS.shops.r, 0, 90, U, U, 5), [SHOP_X, U, -44], [SHOP_X, U, -80], [SHOP_X, U, -112], [SHOP_X, U, -130],
];
/** From the crossing round the corner, along the river, and up round the hill to the school gate. */
export const BANK: V3[] = [
  [SHOP_X, U, -130], ...arc(BENDS.bank.at, BENDS.bank.r, 90, 180, 0.5, Y.bank, 5), [26, Y.bank, -172], [-4, Y.bank, -175], [-34, Y.bank, -183], [-66, Y.bank + 0.4, -182], [-100, Y.bank + 2.4, -177],
  ...arc(BENDS.hill.at, BENDS.hill.r, 180, 360, 7, Y.hill + 0.06, 10), [-120, Y.hill + 0.06, SCHOOL.lane1], [-104, Y.hill + 0.06, SCHOOL.lane1],
];
/** What the experiment does with whoever comes too near: once round the student and out through the skylight. */
export const LIFT: V3[] = [[-58, 42, -134], [-69, 44.6, -133], [-74, 48.4, -121], [-67, 53, -109], [-54, 60, -103], [-41, 68.5, -103.6], [-26, 65.6, -106]];
/** Where the roof ends, and the board one leaps from. */
export const LEAP: V3 = [LAND_X, Y.roof + 0.06, SCHOOL.z1 + 1];

/** `back`: laid from the crossing to the landing street and from the gate to the crossing, for a race that runs the other way: the paw prints in the paint go with it. */
export function roads(k: TrackKit, back = false): { town: Road; bank: Road } {
  const way = (line: V3[]): V3[] => (back ? [...line].reverse() : line), town = k.road(way(TOWN).map((p) => ({ p, w: W })), { mat: 'road', thick: 0.4 }), bank = k.road(way(BANK).map((p) => ({ p, w: W })), { mat: 'road', thick: 3, side: 'retain' });
  // the kerb is only there for the eye: met at a flat angle, a real one keeps people off the road for ten seconds
  for (const line of [TOWN, BANK]) for (const q of [-1, 1]) { const o: [number, number][] = [[W - 0.02, -0.1], [W + 0.04, 0.2], [W + 0.52, 0.2], [W + 0.7, -0.3]]; k.sweep(line.map((p) => ({ p })), q > 0 ? o : o.map(([x, y]): [number, number] => [-x, y]).reverse(), { mat: 'paint', tint: '#f4eef2', solid: false }); }
  return { town, bank };
}

export function mainRoute(town: Road, bank: Road): RouteNode[] {
  const { lane1, lane2, stairs, lab } = SCHOOL, h = Y.hill, u = Y.upper;
  const all = town.nodes(12, { w: W - 0.6 }), from = all.findIndex((n) => n.p[2] < LINE_Z && Math.abs(n.p[0] - HOME_X) < 0.5), late = all.slice(from), landing = all.slice(0, from);
  late[0] = { p: [HOME_X, U, LINE_Z], w: W - 0.6, tag: 'line' };
  const tag = (list: RouteNode[], name: string, near: V3): void => { let b = Infinity, n = list[0]; for (const q of list) { const d = (q.p[0] - near[0]) ** 2 + (q.p[1] - near[1]) ** 2 + (q.p[2] - near[2]) ** 2; if (d < b) { b = d; n = q; } } n.tag = name; };
  tag(late, 'home', [HOME_X, U, 74]); tag(late, 'corner', [54, U, 8]); tag(late, 'shops', [SHOP_X, U, -32]); tag(late, 'station', [SHOP_X, U, -84]); tag(late, 'crossing', [SHOP_X, U, -112]);
  const river = bank.nodes(12, { w: W - 0.6 }).slice(1); tag(river, 'river', [46, 3, -175]); tag(river, 'blossoms', [-46, 3, -183]); tag(river, 'steps', [-86, 4.6, -179]); tag(river, 'foot', [-106, 6, -176]);
  const inside: RouteNode[] = [
    { p: [-92, h, lane1], w: 7 }, { p: [SCHOOL.x0, h, lane1], w: 6, tag: 'door' }, { p: [-54, h, lane1], w: 7 }, { p: [stairs[0] - 2, h, lane1], w: 6.5 },
    { p: [stairs[1] + 1, u, lane1], w: 6.5, tag: 'landing' }, ...arc([17, (lane1 + lane2) / 2], 16, 0, 180, u, u, 4).map((p) => ({ p, w: 6.5, slow: 0.9 })),
    { p: [0, u, lane2], w: 6.5 }, { p: [-18, u, lane2], w: 6.5 }, { p: [lab, u, lane2], w: 6.5 }, { p: [-48, u, lane2 + 1], w: 6.5, tag: 'lab', air: true },
    ...LIFT.slice(0, -1).map((p) => ({ p, w: 5, air: true })), { p: LIFT[LIFT.length - 1], w: 7, tag: 'roof' },
  ];
  const y = Y.roof + 0.06;
  const roof: RouteNode[] = [{ p: [-8, y, -107], w: 7 }, { p: [10, y, -107], w: 7 }, { p: [24, y, -105], w: 7 }, { p: [36, y, -99], w: 6.5, tag: 'edge' }, { p: LEAP, w: 6, jump: 'glide' }, { p: [LAND_X, 66.5, -62], w: 8, air: true }, { p: [LAND_X, 62, -29], w: 8, air: true }, { p: [LAND_X, 51.5, 7], w: 8, air: true }, { p: [LAND_X, 41, 43], w: 8, air: true }, { p: [LAND_X, 25, 68], w: 8, air: true }];
  landing.splice(0, landing.findIndex((n) => n.p[2] > 84)); landing[0].tag = 'down';
  return [...late, ...river, ...inside, ...roof, ...landing];
}
export { SPIN };
