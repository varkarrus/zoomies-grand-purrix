// First half of PURRSPECTIVE, all on one folded sheet of paper: the terrace, the grand stair, the wall that is a town, the ceiling that is a garden.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { arcade, catWindow, ears, facade, highHedge, house, tower, tree, win } from './purrspective_house.ts';
import { guard, leaf, pool, target, totem, way } from './purrspective_parts.ts';
import type { House } from './purrspective_house.ts';
import { gardenLife } from './purrspective_life.ts';
import type { Edge, Pastel } from './purrspective_parts.ts';
import { pieces, RAD, spotAt } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import { paper } from './purrspective_plan.ts';
import type { Plan } from './purrspective_plan.ts';

/** Builds something that stands on the paper, whichever way the paper goes there. yaw 0 looks along the track, 90 toward +x. */
export const on = (k: TrackKit, x: number, t: number, yaw: number, fn: () => void, h = 0): void => k.group({ at: paper.on(x, t, h), rot: paper.rot(t, yaw) }, fn);

/** A low wall along a line of [x, t] on the paper, with a ball on it every `balls` units; `guard` = height up to which it holds cats without being seen. */
export function fence(k: TrackKit, pts: [number, number][], o: { h?: number; w?: number; mat?: string; balls?: number; guard?: number } = {}): void {
  const h = o.h ?? 1.2, w = o.w ?? 0.7, P: { p: V3; up: V3 }[] = []; let run = 0, next = 2;
  pts.forEach(([x, t], i) => {
    if (!i) { P.push({ p: paper.on(x, t), up: paper.up(t) }); return; }
    const [x0, t0] = pts[i - 1], L = Math.hypot(x - x0, t - t0), n = Math.max(1, Math.ceil(L / 2)); for (let j = 1; j <= n; j++) { const a = x0 + ((x - x0) * j) / n, b = t0 + ((t - t0) * j) / n; P.push({ p: paper.on(a, b), up: paper.up(b) }); }
    if (o.balls) for (; next < run + L; next += o.balls) { const q = (next - run) / L; k.ball(0.55, { mat: o.mat ?? 'milkW', at: paper.on(x0 + (x - x0) * q, t0 + (t - t0) * q, h + 0.3), seg: 10, part: 0.6, solid: false }); } run += L;
  });
  const F = G.curve(P, { step: 1.5 }); k.add(G.sweep(F, [[-w / 2, 0], [-w / 2, h], [w / 2, h], [w / 2, 0]], { caps: true }), { mat: o.mat ?? 'milkW' });
  if (o.guard) k.add(G.sweep(F, [[-0.2, h - 0.1], [-0.2, o.guard], [0.2, o.guard], [0.2, h - 0.1]], { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
}

/** Where the paper ends beside the road on the ceiling: x of its right and left edge at t. The garden on the left runs out before the road leaves the paper. */
function edges(L: Plan): { right: [number, number][]; left: [number, number][] } {
  const beside = (q: 1 | -1, x: Spot, d: number): [number, number] => [x.flat![1] + q * -Math.sin(x.flat![2] * RAD) * (x.w + d), x.flat![0] + q * Math.cos(x.flat![2] * RAD) * (x.w + d)], S = L.start.spots.filter((x) => x.flat![1] > 262);
  const wide = (x: Spot): number => { const t = Math.min(1, Math.max(0, (L.sillAt - x.s) / 34)); return 0.3 + 13.7 * t * t * (3 - 2 * t); }; return { right: S.map((x) => beside(-1, x, 0.3)).filter((q) => q[1] < -22), left: S.map((x) => beside(1, x, wide(x))).filter((q) => q[1] < 58 && q[0] > 330) };
}

/** The main road on the paper, piece by piece: from `rim` on there is no paper on its right any more, and beside `trap` hangs the trapdoor. */
function onPaper(L: Plan): Record<'straight' | 'stair' | 'wall' | 'garden' | 'rim' | 'trap', Spot[]> {
  const S = L.start.spots, bare = S.find((x) => x.flat![1] > edges(L).right[0][0] - 6)!.s, [straight, stair, wall, garden, rim, trap] = pieces(S, 96, 166, 322, bare, L.sillAt); return { straight, stair, wall, garden, rim, trap };
}

export function paperTown(k: TrackKit, L: Plan): void {
  terrace(k, L); grandStair(k, L); wallTown(k, L);
  // in this place ceilings let the light through: the garden is a prop, because only props can be told to throw no shadow, and below it lies the start
  k.prop('ceiling', () => { ceilingGarden(k, L); cityGate(k); }, { shadow: false }); k.place('ceiling', { at: [0, 0, 0] });
}

function terrace(k: TrackKit, L: Plan): void {
  leaf(k, paper, -76, 100, -24, 24, { mat: 'sand', th: 3 }); for (const [S, by] of [[onPaper(L).straight, 0.9], [L.finish.spots, 1.2]] as const) way(k, S.map((x) => ({ ...x, s: x.s + by }))); /* moved a little, so that no paw print is cut by the finishing line */ { const s = G.shape(); G.quad(s, [8.25, 0.26, -2.1], [-8.25, 0.26, -2.1], [-8.25, 0.26, 2.6], [8.25, 0.26, 2.6], [1000 - 8.25, 0, 1000 + 8.25, 4.7]); k.add(s, { mat: 'floor', solid: false }); } // the finishing line is a row of cats, too
  // it is the roof of a palace that stands in the clouds
  k.group({ at: [0, -60, 12] }, () => { k.box(45, 57.2, 173, { mat: 'sandW' }); k.box(47, 1.6, 175, { mat: 'milkW', at: [0, 49, 0] }); for (const q of [-1, 1]) k.group({ at: [q * 22.5, 0, 0], rot: q * 90 }, () => { facade(k, 160, 47, 17, 3, 3.2, 6.5, 26); }); k.group({ at: [0, 0, -86.5], rot: 180 }, () => { facade(k, 44, 47, 5, 1, 3.2, 6.5, 22); catWindow(k, [0, 41, 0.1], 4.2); }); });
  for (const q of [-1, 1]) fence(k, [[q * 23.5, -75], [q * 23.5, 98]], { balls: 9, guard: 6 });
  fence(k, [[-23, -75.5], [-5, -75.5]], { balls: 6, guard: 9 });
  // the back of the terrace: a hedge higher than a leap, because the first flight of the stair lies below that corner
  k.group({ at: [-14, 0, -74.2] }, () => highHedge(k, 18, 4.6, 'leafMint'));
  // two stone cats watch the start. They sleep until somebody comes near
  k.group({ at: [14.5, 0, 6], rot: 180 }, () => totem(k, 1.9, 'totem', { plinth: 'peach' })); k.group({ at: [-14.5, 0, 6], rot: 180 }, () => totem(k, 1.9, 'totemPeach', { plinth: 'milk' }));
  const line: V3[] = []; for (let i = 0; i <= 12; i++) { const x = i / 6 - 1; line.push([x * 13.6, 8.4 + 2.2 * x * x, 6]); } k.tube(line, 0.05, { mat: 'trunk', sides: 5, solid: false });
  for (let i = 1; i < 24; i++) { const x = i / 12 - 1; k.add(G.cyl(0.52, 0.12, { sides: 3, flat: true }), { mat: (['rose', 'mint', 'lilac', 'peach', 'skyb'] as const)[i % 5], at: [x * 13.6, 8.05 + 2.2 * x * x, 6], rot: [90, 0, 60], solid: false }); }
  // still water, single trees, a few houses to sit on
  k.group({ at: [16.5, 0, -28] }, () => pool(k, 9, 30, 'milk', { pads: 7 })); k.group({ at: [-16.5, 0, -28] }, () => pool(k, 9, 30, 'milk', { pads: 7 }));
  k.group({ at: [16.5, 0, -50] }, () => tree(k, 9, 'leafRose')); k.group({ at: [-16.5, 0, -50] }, () => tree(k, 8, 'leafMint')); k.group({ at: [17, 0, 26] }, () => tree(k, 7.5, 'leafGold')); k.group({ at: [-16, 0, 26] }, () => tree(k, 7, 'leafRose'));
  k.group({ at: [17.5, 0, 42], rot: 270 }, () => house(k, 11, 8, 5, 'mint', { roof: 'flat', door: true })); k.group({ at: [18.5, 0, 57], rot: 270 }, () => house(k, 8, 7, 7.5, 'peach', { roof: 'dome', door: true, trim: 'rose' }));
  k.group({ at: [-17.5, 0, 44], rot: 90 }, () => house(k, 9, 8, 7, 'skyb', { roof: 'gable', door: true, trim: 'rose' })); k.group({ at: [-17.5, 0, 57], rot: 90 }, () => house(k, 11, 8, 4.5, 'rose', { roof: 'court', door: true, trim: 'milk' })); k.group({ at: [-18, 0, 74] }, () => tower(k, 3, 15, 'lilac', { trim: 'peach' })); k.group({ at: [-17.5, 0, 90], rot: 90 }, () => house(k, 10, 8, 6, 'mint', { roof: 'step', door: true }));
  // the bounce that throws you onto the wall, on a dais beside the road
  k.cyl(4.6, 0.16, { mat: 'milk', at: [L.pad[0], 0, L.pad[2]], sides: 32 }); k.bouncePad(L.pad, { r: 3, power: 36 }); k.zone('gravity', [10, 40.5, 126], [60, 69, 60], { dir: [0, 0, -1] }); // high enough for nobody to leap into it
}

export function grandStair(k: TrackKit, L: Plan): void {
  leaf(k, paper, 100, 158, -12.5, 12.5, { mat: 'sand' }); way(k, onPaper(L).stair, { mat: 'stairs', rise: [0, 0.04] }); /* its end lies over the beginning of the wall */
  for (const q of [-1, 1]) { fence(k, [[q * 12, 99], [q * 12, 159]], { h: 1.6, w: 1, mat: 'peachW' }); k.group({ at: [q * 19.5, 0, 97.5] }, () => tower(k, 1.7, 9.5, 'peach', { trim: 'milk', windows: 1 })); }
}

type Lot = [x: number, t: number, w: number, d: number, h: number, mat: Pastel, yaw?: number, o?: House];
const LEAVES = ['leafRose', 'leafMint', 'leafGold', 'leafSky'] as const;

/** Seen from the start it is a picture on a wall. Then you run into it, and it is a town. */
export function wallTown(k: TrackKit, L: Plan, free: (x: number, t: number) => boolean = () => false): void {
  leaf(k, paper, 158, 212, -22, 58, { mat: 'lilac', th: 5 }); way(k, onPaper(L).wall, { hue: 'lilac' });
  fence(k, [[-9.6, 158.4], [-21.6, 158.4], [-21.6, 221]], { balls: 8, guard: 6 }); fence(k, [[9.6, 158.4], [57.6, 158.4], [57.6, 221]], { balls: 8, guard: 6 });
  // the roof terrace: one long house across the wall. Its front follows the outside of the bend: whoever misses that slides along it and is back on the road
  const bend = (a: number): [number, number] => [18 - 26.8 * Math.cos(a * RAD), 165 + 26.8 * Math.sin(a * RAD)], front = [54.6, 60, 66, 72, 78, 84, 90].map((a): [number, number] => [bend(a)[0], bend(a)[1] - 190]);
  leaf(k, paper, 192.5, 209, -12, 20, { mat: 'peach', th: 3.5, h: 3.5 }); on(k, 0, 190, 0, () => { for (const [z, only] of [[2.6, 'collision'], [2.5, 'visual']] as const) k.extrude([...front, [20, 1.8], [20, z], [front[0][0], z]], 3.5, { mat: 'peachW', top: 'peach', rot: [90, 0, 0], only }); }, 1.75);
  for (const a of [0, 60, 69, 78, 87]) { const [x, t] = a ? bend(a) : [-10, 192.5]; on(k, x, t, a ? 90 + a : 180, () => win(k, [0, 0.8, 0.02], 1.25, 1.9, { lit: a === 69 || !a, cat: a === 78 })); }
  target(k, paper.on(12, 201, 3.5), paper.rot(201, 0), 6); on(k, -2.5, 187.5, 0, () => { k.wedge(10, 3.5, 10, { mat: 'peachW', top: 'stairs' }); for (const q of [-1, 1]) k.extrude([[-5, 0], [5, 3.5], [5, 3.64], [-5, 0.14]], 0.8, { mat: 'coral', at: [q * 4.6, 0, 0], rot: -90 }); }); // steps up to it, for everybody who forgets to turn
  on(k, -9.5, 200, 0, () => { k.cyl(2, 0.7, { mat: 'roseW' }); k.ball(1.9, { mat: 'rose', at: [0, 0.7, 0], part: 0.5, seg: 16 }); ears(k, [0, 2.1, 0], 1.1, 1.9, 'rose'); }, 3.5);
  const town: Lot[] = [
    [37, 166.5, 8, 8, 5, 'mint', 0, { roof: 'court', trim: 'milk' }], [47, 167, 8, 10, 7, 'peach', 0, { roof: 'dome', trim: 'rose' }], [54.5, 166, 4.5, 9, 4, 'skyb', 0, { roof: 'gable', trim: 'rose' }], [48.5, 180, 8, 6, 4, 'rose', 0, { roof: 'step' }],
    [54, 193, 5.5, 11, 5.5, 'sand', 0, { roof: 'flat', trim: 'peach' }], [-15.5, 165.5, 8, 9, 6, 'skyb', 90, { roof: 'gable', trim: 'rose' }], [-17, 186, 7.5, 9, 5, 'mint', 0, { roof: 'step' }], [26.5, 202, 6.5, 9, 6.5, 'sand', 0, { roof: 'dome', trim: 'mint' }],
  ];
  for (const [x, t, w, d, h, mat, yaw, o] of town) if (!free(x, t)) on(k, x, t, yaw ?? 0, () => house(k, w, d, h, mat, o));
  on(k, 19, 163.6, 0, () => pool(k, 9, 6, 'milk', { pads: 3 })); [[28.5, 163, 7], [-14, 176, 8], [53, 204, 7], [55, 183, 6], [-18, 199, 6.5], [-16, 209, 6]].forEach(([x, t, h], i) => free(x, t) || on(k, x, t, i * 50, () => tree(k, h, LEAVES[i % 4])));
}

/** The city wall stands across the curl: through its gate and out onto the ceiling. */
export function cityGate(k: TrackKit): void {
  on(k, 18, 222, 0, () => { arcade(k, 80, 14, 2.4, [{ at: 22, w: 21, h: 12.5 }, { at: -11.5, w: 22, h: 12 }, { at: -31.5, w: 7, h: 7 }], { mat: 'peachW', peaks: 1.5, trim: 'milkW' }); for (const x of [8.5, 35.6]) k.group({ at: [x, 0, 0] }, () => tower(k, 2.4, 13, 'peach', { trim: 'rose', windows: 2 })); });
}

/** Everything grows downward here. Straight below, other cats are still at the start. */
export function ceilingGarden(k: TrackKit, L: Plan, o: { hatch?: false; edge?: false; free?: (x: number, t: number) => boolean; joins?: Spot[][] } = {}): void {
  const free = o.free ?? (() => false); // where the Backside needs room, nothing grows
  const { right, left } = edges(L), R: Edge = [[300, -22], [right[0][0], -22], ...right], F: Edge = [[left[0][0] - 1, 58], ...left];
  leaf(k, paper, 212, 410, R, F, { mat: 'mint' }); const { garden, rim, trap } = onPaper(L); way(k, L.high.spots, { joins: [garden, rim], hue: 'lilac', rise: [0.05, 0.05] }); way(k, garden, { joins: [L.high.spots], hue: 'lilac' }); way(k, rim, { edge: ['line', 'lip'], joins: [L.high.spots, ...(o.joins ?? [])], hue: 'lilac' }); way(k, trap, { edge: 'lip', joins: [L.sill, L.hatch], hue: 'lilac' }); guard(k, trap, -1, 5); guard(k, trap.filter((x) => x.s > L.sillAt + 24), 1, 5);
  if (o.edge !== false) fence(k, [[-21.6, 223.5], [-21.6, right[0][0] - 1]], { balls: 8, guard: 5 }); const along = left.filter((q, i) => i % 3 === 0 && q[0] < 384).map((q): [number, number] => [q[1] - 0.5, q[0]]); fence(k, [[57.6, 223.5], [57.6, left[0][0] - 2], ...along], { balls: 8, guard: 5 });
  const town: Lot[] = [
    [22, 238, 8, 8, 5, 'lilac', 0, { roof: 'gable', trim: 'rose' }], [-9, 237, 11, 8, 6, 'peach', 0, { roof: 'dome', trim: 'mint' }], [-13, 262, 9, 10, 7, 'sand', 0, { roof: 'step' }], [-12, 291, 10, 8, 5, 'lilac', 0, { roof: 'court', trim: 'milk' }], [22, 291, 7, 8, 6, 'rose', 0, { roof: 'dome', trim: 'peach' }],
    [-13, 316, 8, 8, 6, 'skyb', 90, { roof: 'gable', trim: 'rose' }],
  ];
  for (const [x, t, w, d, h, mat, yaw, o] of town) if (!free(x, t)) on(k, x, t, yaw ?? 0, () => house(k, w, d, h, mat, o));
  on(k, 23, 264, 0, () => pool(k, 9, 20, 'milk', { pads: 6 })); [[-5, 251, 9], [-14, 277, 8], [18, 249.5, 7], [27, 279, 7], [-3, 305, 7], [54, 246, 8], [54, 270, 7], [53, 296, 9], [47, 322, 7], [-15, 333, 6], [-7, 341, 5], [28, 343, 6], [2, 367, 4.5], [-20, 391, 4.5]].forEach(([x, t, h], i) => free(x, t) || on(k, x, t, i * 50, () => tree(k, h, LEAVES[(i + 1) % 4])));
  // the trapdoor, straight on where the road bends away: a target, and far below it the same target again. Slick, or cats run along it as if it were a wall while they turn over
  if (o.hatch !== false) { way(k, L.sill, { edge: ['none', 'lip'], body: 'lip', hue: 'rose' }); way(k, L.hatch, { mat: 'roseW', edge: 'none', body: 'lip' }); const h = spotAt(L.hatch, 4.5); target(k, h.at, h.rot, 3); }
  gardenLife(k, L, left);
}
