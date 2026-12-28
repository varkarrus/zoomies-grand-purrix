// Scaffold Scramble: ground level. Mud, fresh foundations, the hill the divers land on, the excavation and what hangs over it, two cranes.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { deck, fence, Sticks, truss } from './scaffold_parts.ts';
import { heapY, H, P1, TIP_X } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';

export function yard(k: TrackKit, B: Plan, S: Plan, heap?: (x: number, z: number) => number): void { // another shape for the hill, if somebody has been digging
  const b = B.at, slab = (x0: number, x1: number, z0: number, z1: number, y = -0.06, mat = 'mud'): void => { k.box(x1 - x0, 9, z1 - z0, { mat, at: [(x0 + x1) / 2, y - 9, (z0 + z1) / 2], world: true }); };
  // solid ground, with two holes in it: the fresh foundations in the west, the excavation in the middle
  slab(76, 280, -130, -82.5); slab(152, 280, -82.5, 100); slab(113, 152, -30, 100); slab(-20, 113, -82.5, 100); slab(-170, 76, -130, -112); slab(-170, -20, -8, 100); slab(-170, -152, -112, -8); slab(120, 152, -42, -30);
  k.box(452, 60, 232, { mat: 'wall', at: [55, -69, -15], grad: 0.6 });
  k.quad([-152, -0.8, -82.5], [76, -0.8, -82.5], [76, -0.8, -112], [-152, -0.8, -112], { mat: 'cement' }); k.quad([-152, -0.8, -8], [-20, -0.8, -8], [-20, -0.8, -82.5], [-152, -0.8, -82.5], { mat: 'cement' }); k.quad([113, -5.5, -30], [152, -5.5, -30], [152, -5.5, -82.5], [113, -5.5, -82.5], { mat: 'puddle' });
  deck(k, B, 33, b.line, { mat: 'lane', side: 'plankEnd', curb: 'kerb', thick: 0.3, curbH: 0.22, open: [[-1, 33, 48], [-1, b.h4e - 12, b.line]] });
  fence(k, B, 47, b.h4 - 40, -1, 4.2, 0.9, 'barrier'); fence(k, B, b.h4 - 4, b.h4e + 4, 1, 4.2, 1.6, 'barrier'); fence(k, B, 58, b.h4 - 4, 1, 4.2, 1.6, 'barrier'); k.box(7, 5, 1.4, { mat: 'hoarding', at: [109, -0.2, -29.6], rot: 12 });
  hill(k, heap); sheet(k); pipe(k, S, !!heap); deck(k, S, S.at.out - 3, S.at.turn + 44, { mat: 'planks', side: 'plankEnd', thick: 0.3 });
}

/** SAND, says the sign. */
function hill(k: TrackKit, heap?: (x: number, z: number) => number): void {
  const side = (z: number): number => Math.max(0, Math.abs(z + 50) - 13); k.terrain(-20, -80, 96, -20, 3, heap ?? ((x, z) => Math.max(-0.5, heapY(x) - side(z) * 1.9 + (side(z) > 1 ? Math.sin(x * 0.7) * Math.cos(z * 0.9) * 0.5 : 0) - 0.02)), { mat: 'litter' });
}

/** The jumping sheet over the excavation. From the top of the tower it is a target. */
function sheet(k: TrackKit): void {
  const y = 15, x0 = 92, x1 = 142, z0 = -64, z1 = -36; k.box(x1 - x0, 0.5, z1 - z0, { mat: 'sheet', at: [(x0 + x1) / 2, y - 0.5, (z0 + z1) / 2] }); const rim: V3[] = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]; k.tube(rim, 0.7, { mat: 'boardblue', closed: true, straight: true, sides: 8, step: 4, surf: { type: 'bounce', power: 34 } });
  const S = new Sticks(); for (const [x, z, dx, dz] of [[x0, z0, -3, -3], [x1, z0, 3, -3], [x1, z1, 3, 3], [x0, z1, -3, 3], [(x0 + x1) / 2, z0, 0, -3]] as const) { k.cyl(0.7, y + 9, { mat: 'crane', at: [x + dx, -6, z + dz], sides: 8 }); S.add([x + dx, y + 2.4, z + dz], [x, y, z], 0.18); S.add([x + dx, y - 3, z + dz], [x, y, z], 0.14); } S.done(k, 'rope');
}

/** A small one hangs under the first gap: nobody pays for the very first leap, and everybody learns what orange rings are for. */
export function firstGap(k: TrackKit, U: Plan): void {
  const a = U.at, p = U.p(a.pool0 - 0.6), q = U.p(a.pool1 + 0.6), y = p[1] - 4.6, z = (p[2] + q[2]) / 2, w = U.w(a.pool0) + 1.2, x0 = q[0], x1 = p[0]; k.box(x1 - x0, 0.4, w * 2, { mat: 'sheetlet', at: [(x0 + x1) / 2, y - 0.4, z] });
  k.tube([[x0, y, z - w], [x1, y, z - w], [x1, y, z + w], [x0, y, z + w]], 0.5, { mat: 'boardblue', closed: true, straight: true, sides: 8, step: 4, surf: { type: 'bounce', power: 31 } }); k.box(0.3, q[1] - y + 0.4, w * 2, { mat: '', only: 'collision', surf: 'slick', at: [x0 + 0.45, y - 0.5, z] }); k.quad([x0 + 0.62, y, z + w], [x0 + 0.62, y, z - w], [x0 + 0.62, q[1] - 1, z - w], [x0 + 0.62, q[1] - 1, z + w], { mat: 'net', solid: false }); /* nobody bounces in under the far side */ const S = new Sticks(); for (const e of [x0, x1]) for (const s of [-1, 1]) S.add([e, y, z + s * w], [e + (e === x0 ? -2 : 2), p[1] - 0.6, z + s * (w - 1.4)], 0.16); S.done(k, 'rope');
}

/** Concrete pipe across the excavation: hit it straight off the hill and you save the whole hairpin. */
function pipe(k: TrackKit, S: Plan, back: boolean): void {
  const F = S.frames(0, S.at.out - 1.5, 2), R = 6, N = 22, ring = (r: number, dir: 1 | -1): [number, number][] => Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI + dir * (i / N) * Math.PI * 2; return [Math.cos(t) * r, Math.sin(t) * r + R]; });
  k.add(G.sweep(F, ring(R, 1), { smooth: true }), { mat: 'concrete' }); k.add(G.sweep(F, ring(R + 0.8, -1), { smooth: true }), { mat: 'concrete', surf: 'slick' }); for (const f of [F[0], F[F.length - 1]]) k.add(G.sweep([f, { ...f, pos: f.pos.clone().addScaledVector(f.tan, 0.01) }], (): [number, number][] => ring(R + 0.4, 1)), { mat: 'concrete', solid: false });
  // it lies in a concrete saddle. For the paws the inside goes on a little past the rim: whoever clips it slides in, not past the fence into the pit
  const under = (q: number, r: number, x0: number, x1: number): [number, number][] => [...Array.from({ length: 9 }, (_, i): [number, number] => { const x = x0 + ((x1 - x0) * i) / 8; return [q * x, R - Math.sqrt(r * r - x * x)]; }), [q * x1, -0.4], [q * x0, -0.4]];
  for (const q of [1, -1]) { k.extrude(under(q, R + 0.8, 3, 6.1), 2, { mat: 'concrete', at: S.p(-0.8, 0), rot: S.deg(0), solid: false }); k.extrude(under(q, R, 0.6, 5.75), 2, { mat: '', only: 'collision', surf: 'slick', at: S.p(-0.8, 0), rot: S.deg(0) }); }
  if (back) { const e = S.at.out, A = S.frames(e - 1.52, e + 3.6, 1.1); for (const q of [1, -1]) k.add(G.sweep(A, (f) => { const t = Math.min(1, (e + 3.6 - f.s) / 5.1), P = under(q, R, 1.2, 5.9).map(([x, y]): [number, number] => [x, y < 0 ? y : y * t - 0.06 * (1 - t)]); return q > 0 ? P : P.reverse(); }, { caps: true }), { mat: 'concrete' }); } // the Backside comes in at this end: whoever clips the rim runs up a lip of concrete and slides in, not in between the pipe's two skins
  for (let s = 0; s <= S.at.out - 1.5; s += 12.4) { const p = S.p(s, 0, R); k.torus(R + 0.65, 0.55, { mat: 'orange', at: p, rot: [90, S.deg(s), 0], sides: 6, seg: 26, solid: false }); }
}

/** The tower crane inside the first corner. Its arm carries the last stretch of road, and then goes on by itself. */
export function towerCrane(k: TrackKit, U: Plan, reach = 46): void {
  const x = -103, z = -56, a = U.at, top = 99, slope = (H.tip - H.jib) / (TIP_X - P1), y = (q: number): number => U.h(a.jib) + (q - P1) * slope + 1.1, zz = -59.2; truss(k, [x, -1, z], [x, top, z], 6, 6, 'crane', { bay: 6, r: 0.5 }); k.box(9, 2, 9, { mat: 'concrete', at: [x, -1.2, z] }); k.cyl(4.6, 2.2, { mat: 'dark', at: [x, top - 1, z] });
  truss(k, [x + 2, y(x + 2) - 3.4, zz], [reach, y(reach) - 3.4, zz], 3.2, 3.4, 'crane', { bay: 3.6, r: 0.34 }); truss(k, [x, top + 1.5, z], [x - 38, top + 3, z], 4, 3, 'crane', { bay: 4, r: 0.3 }); for (let i = 0; i < 4; i++) k.box(3.4, 9, 6.4, { mat: 'concrete', at: [x - 24 - i * 3.6, top - 4, z] });
  const S = new Sticks(), t: V3 = [x + 1, 131, z - 1]; for (const [u, v] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) S.add([x + u, top, z + v], t, 0.4); S.add(t, [-30, y(-30), zz], 0.2); if (reach > 30) S.add(t, [30, y(30), zz], 0.2); S.add(t, [x - 36, top + 5.5, z], 0.2); S.done(k, 'cable'); k.group({ at: [x - 3.4, top - 0.4, z + 5.6], rot: 52 }, () => { k.box(6, 6, 6, { mat: 'crane', round: 0.6 }); k.box(4.6, 3.2, 0.3, { mat: 'pane', at: [0, 2.2, 3.05], solid: false }); }); // the driver has the best seat of all
}
