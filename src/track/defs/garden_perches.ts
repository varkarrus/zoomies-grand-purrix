// BACKYARD BOLT, the high ways: the landings on top of the fence, and the boards that lead over it onto the greenhouse. Whoever is up here can see where he could go next.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { BLUE, RED, SUNNY, WHITE, flat, gloss } from './garden_looks.ts';
import { FENCES, GLASS, PERCHES, SAND, at, ground } from './garden_plan.ts';
import { notice } from './garden_things.ts';

type Board = { p: V3; w: number }[];
const RAD = Math.PI / 180;

/** Legs under a board, down to the ground, wherever nobody runs. */
export function legs(k: TrackKit, P: Board, list: number[], drop = 0.4): void { for (const i of list) { const a = P[Math.max(0, i - 1)].p, b = P[Math.min(P.length - 1, i + 1)].p, { p, w } = P[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]), rx = -(b[2] - a[2]) / l, rz = (b[0] - a[0]) / l; for (const s of [-1, 1]) { const x = p[0] + rx * s * (w - 0.5), z = p[2] + rz * s * (w - 0.5), y = ground(x, z) - 0.4; k.cyl(0.42, p[1] - drop - y, { mat: 'post', at: [x, y, z], sides: 7, solid: false }); } } }

/** The five landings. Each is a different piece of furniture, and none was meant for this. */
export function perches(k: TrackKit): void {
  for (const [name, P] of Object.entries(PERCHES)) { k.road(P, { mat: 'deck', side: 'cap', thick: 0.6 }); if (name === 'table') legs(k, P, [3, 6]); else if (name !== 'arch') { legs(k, P, [3, 6]); const L = k.curve(P).length; k.sweep(P, (f) => { const d = f.pos.y - 0.5 - ground(f.pos.x, f.pos.z) + 1, x = f.w - 1.5 - 0.4 * Math.min(1, f.s / 5, (L - f.s) / 5); return [[x, -0.5], [x, -d]]; }, { mat: 'net', surf: 'slick', smooth: false }); } }  // a pea net on the boards below: nobody climbs up into the underside
  const spot = (P: Board, i: number, out: number, up = 0): V3 => { const a = P[i - 1].p, b = P[i + 1].p, l = Math.hypot(b[0] - a[0], b[2] - a[2]), { p } = P[i]; return [p[0] + (-(b[2] - a[2]) / l) * out, p[1] + up, p[2] + ((b[0] - a[0]) / l) * out]; }; // out: away from the garden
  const { arch, table, platform, shelf, post } = PERCHES;
  // over the gate between the two gardens: both of them are open from here
  for (const s of [-1, 1]) k.deco(() => { k.tube([[-63.5, 3.6, 250 + s * 3], [-63.5, 11.6, 250 + s * 3]], 0.5, { mat: 'post', straight: true, sides: 7 }); k.tube([[-44.6, 3.6, 250 + s * 3], [-44.6, 11.6, 250 + s * 3]], 0.5, { mat: 'post', straight: true, sides: 7 }); }); N.vines(k, [-59, 11.8, 253.4], { len: 4, w: 5, bloom: '#ffd0e0', scale: 0.8, seed: 2, solid: false }); N.vines(k, [-48, 11.8, 246.6], { len: 3.4, w: 5, bloom: '#fff0c8', scale: 0.8, seed: 3, solid: false });
  notice(k, { at: [arch[4].p[0], 5.4, 246.2], rot: 180, w: 9.4, tilt: -2, lines: [['NO THROUGH ROAD', 1.2], ['(over is fine)', 1]] });
  // a bird table. Self-service
  k.deco(() => { const [x, y, z] = spot(table, 5, 2.4); k.group({ at: [x, y, z], rot: 180 }, () => { k.cyl(0.35, 6, { mat: 'wood', sides: 6 }); k.prism(7, 2.6, 5, { mat: 'tomatoroof', at: [0, 6, 0] }); k.lathe([[0.5, 0], [1.5, 0.8], [1.4, 0.9], [0.6, 0.3]], gloss(BLUE, [2.6, 0, 1.4])); }); });
  notice(k, { at: spot(table, 4, -4.2, -4.3), rot: 180, w: 8.8, tilt: 2, lines: [['BIRD TABLE', 1.7, RED, 'display'], ['1 bird per cat, please', 1.1]] });
  // the only platform at Catflap Parkway
  { const a = platform[1].p, b = platform[8].p; k.deco(() => k.road(platform.slice(2, 8).map(({ p, w }, i) => { const q = spot(platform, i + 2, -w + 0.9, 0.06); return { p: q, w: 0.35 }; }), { mat: 'flat', tint: SUNNY, thick: 0 })); const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD; notice(k, { at: spot(platform, 4, 5.4, 0.4), rot: yaw + 118, w: 8.4, posts: 3.4, bg: WHITE, lines: [['PLATFORM 1', 1.6, '#2f4f8f', 'serif'], ['there is no 2', 1, '#2f4f8f', 'serif']] }); }
  // somebody's shelf, and what he keeps on it
  k.deco(() => { const c = [RED, SUNNY, '#6fc0a0', BLUE]; for (const [n, i] of [2, 4, 6].entries()) { const q = spot(shelf, i, 2.3); k.lathe([[0.9, 0], [1.2, 1.7], [1.35, 1.7], [1.35, 2.1], [1, 2.1]], { ...flat(c[n], q), sides: 10 }); k.ball(1.1, { mat: 'crown', at: [q[0], q[1] + 2.6, q[2]], seg: 8, solid: false }); } }); 
  notice(k, { at: spot(shelf, 5, -4.3, -4), rot: -90, w: 8, tilt: -2, lines: [['WAY OUT', 1.5, RED, 'display'], ['(any side)', 1]] });
  notice(k, { at: spot(post, 5, -4.4, -4.2), rot: -84, w: 8.6, tilt: 2, lines: [['FENCE PATROL', 1.5, BLUE, 'display'], ['nothing to report', 1.1]] });
}

/** How far out the fence is guarded at a place: just beyond its cap, and round the bird table just beyond that. */
export function brim(x: number, z: number): number { const T = PERCHES.table; if (z < 245) return 1.15; for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], u = (x - a.p[0]) / (b.p[0] - a.p[0]); if (u >= 0 && u <= 1) return Math.max(1.15, 2 * (a.w + (b.w - a.w) * u) - 0.9); } return 1.15 + 3 * Math.max(0, 1 - (x - FENCES.north3[0][0]) / 9); } // and it opens like a funnel at the start

/** Boards on trestles: up from the picnic, over the hedge, across the glass to its ridge. The greenhouse is locked at the top; the sky is not. */
export const LOFT = 24;
const roofSpot = (x: number, y: number, z: number): V3 => { const q = at((GLASS[0] + GLASS[1]) / 2), c = Math.cos(q.yaw * RAD), s = Math.sin(q.yaw * RAD); return [q.x + x * c + z * s, y, q.z - x * s + z * c]; };
export const BOARDS: Board = [
  ...([[270, 32.6, 0.14, 3.4], [281, 35.4, 1.5, 3.3], [293, 39.6, 3.6, 3.2], [308, 42.8, 5.8, 3.1], [324, 43.6, 8, 3], [340, 42.6, 10, 3], [354, 41.4, 11.9, 3]] as const).map(([yaw, r, y, w]) => ({ p: [SAND[0] - r * Math.cos(yaw * RAD), y, SAND[1] + r * Math.sin(yaw * RAD)] as V3, w })),
  { p: [-189, 13.8, 55], w: 3 }, { p: roofSpot(-19.5, 15.8, -31), w: 3 }, { p: roofSpot(-12.6, 19.4, -21.5), w: 3 }, { p: roofSpot(-5.4, 22.8, -11.5), w: 3 }, { p: roofSpot(-0.6, LOFT - 0.1, -1), w: 3 }, { p: roofSpot(0, LOFT, 11), w: 3 }, { p: roofSpot(0, LOFT + 0.1, 21), w: 3 }, { p: roofSpot(0, LOFT + 1.3, 30.5), w: 3 },
];
export function boards(k: TrackKit): void {
  k.road(BOARDS, { mat: 'deck', side: 'cap', thick: 0.5 }); legs(k, BOARDS, [2, 3, 4, 5, 6, 7], 0.5); const line = (s: number): V3[] => BOARDS.slice(1, 9).map(({ p, w }, i) => { const b = BOARDS[i + 2].p, l = Math.hypot(b[0] - p[0], b[2] - p[2]); return [p[0] - ((b[2] - p[2]) / l) * s * (w + 0.1), p[1] + 1.5, p[2] + ((b[0] - p[0]) / l) * s * (w + 0.1)]; });
  k.sweep(BOARDS.slice(3, 11), (f) => [[f.w - 0.1, 1.7], [f.w - 0.1, -0.2]], { mat: '', only: 'collision', surf: 'slick', smooth: false }); k.sweep(BOARDS.slice(3, 11), (f) => [[-f.w + 0.1, -0.2], [-f.w + 0.1, 1.7]], { mat: '', only: 'collision', surf: 'slick', smooth: false }); // the ropes hold
  k.deco(() => { for (const s of [-1, 1]) { const P = line(s); k.tube(P, 0.16, { mat: 'chalk', sides: 5, step: 3 }); for (const [x, y, z] of P) k.cyl(0.2, 1.7, { mat: 'post', at: [x, y - 1.7, z], sides: 5 }); } });
  k.road(HAY, { mat: 'hay', dome: 0.5, thick: 1.4 });
  notice(k, { at: roofSpot(7.6, LOFT - 3.4, 16), rot: at(GLASS[0]).yaw + 180, w: 7.6, posts: 2.6, tilt: 3, lines: [['PLEASE DO NOT', 1.1], ['THROW STONES', 1.1, RED]] });
}

/** Grass cuttings under the end of the roof, heaped up against the kerb. Soft to land on, and level with the lane. */
export const HAY: Board = [{ p: [-111.6, 4.1, 197.4], w: 5 }, { p: [-108.4, 4.7, 203], w: 6 }, { p: [-103, 4.7, 210.6], w: 6.4 }, { p: [-96, 4.4, 218], w: 5 }];

/** Route nodes along a board: every second point of it. The last one is where the paws leave it. */
export const along = (P: Board, o: Partial<RouteNode> = { air: true }): RouteNode[] => P.filter((_, i) => i % 2 === 1 || i === P.length - 1).map(({ p, w }, i, a) => ({ p, w: Math.max(1, w - 0.6), ...(i === a.length - 1 ? o : {}) }));
