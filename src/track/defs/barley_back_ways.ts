// MIST OPPORTUNITY, part 6: the other ways, in the order of the lap. Down the wheel, down the terraces, along the flags, down with the hay, sunken lane, up with the empties, old main road.
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ELEVATOR, flat, from, HOLLOW, ROUND, TERRACES, yawTo } from './barley_plan.ts';
import { backs, between } from './barley_field.ts';
import { CHUTE, DOWN, EMPTIES, FLAGS, LEDGE, lie, onStairs, PLANKS } from './barley_back_plan.ts';
import { onRoof } from './barley_back_road.ts';

const WOOD: Hex = '#8a6248', HUES: Hex[] = ['#e0503f', '#ffd24a', '#5b8fd0', '#6fae5a', '#f3a0b8'], rail = (points: readonly V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true })), last = <T,>(l: readonly T[]): T => l[l.length - 1];
/** The dock the empty churns leave from: [foot, lip]. */
const DOCK: [V3, V3] = [[82.6, 1.2, 81], [86.2, 3.7, 90.4]];

/** The rope for the empties: a dock beside the road, posts on one side of it, and churns on their way home. */
function empties(k: TrackKit): void {
  const [a, b] = DOCK, yaw = yawTo(a, b), run = Math.hypot(b[0] - a[0], b[2] - a[2]); k.wedge(5.6, b[1] - a[1], run, { mat: 'wood', at: [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], rot: yaw }); k.rail(EMPTIES, { r: 0.2, mat: 'gloss', tint: '#e8c36a' });
  for (const s of [-1, 1]) { const p = from(b, yaw, -0.6, s * 3.2); k.cyl(0.3, 9, { mat: 'wood', at: [p[0], 0, p[2]], sides: 7, solid: false }); k.ball(0.62, { mat: 'lamp', tint: '#ffd27a', at: [p[0], 9.3, p[2]], seg: 8, solid: false }); } k.sign({ at: from(b, yaw, -0.6, 0, 4.2), rot: yaw + 180, size: [6.6, 2.2], text: 'EMPTIES GO HOME', fg: '#fff3d0', bg: '#2f6fae', border: '#fff3d0', double: true });
  const old = between(), free = (x: number, z: number): boolean => old.every((q) => Math.hypot(q[0] - x, q[2] - z) > 9.5); k.deco(() => { for (const i of [3, 4, 5, 6, 7]) { const p = EMPTIES[i], n = EMPTIES[i + 1], q = EMPTIES[i - 1], d = Math.hypot(n[0] - q[0], n[2] - q[2]), rx = -(n[2] - q[2]) / d, rz = (n[0] - q[0]) / d, off = [4.4, -4.4, 7.5, -7.5].find((o) => free(p[0] + rx * o, p[2] + rz * o) && Math.abs(lie(p[0] + rx * o, p[2] + rz * o)) < 9); if (off === undefined) continue; const x = p[0] + rx * off, z = p[2] + rz * off, y = lie(x, z); k.cyl(0.5, p[1] - y + 1.6, { mat: 'wood', at: [x, y - 0.5, z], sides: 8, r2: 0.36 }); k.tube([[x, p[1] + 0.8, z], [p[0] + rx * 0.6, p[1] + 0.9, p[2] + rz * 0.6], [p[0], p[1] - 0.24, p[2]]], 0.16, { mat: 'gloss', tint: '#6d6a80', sides: 6 }); } });
  for (const [x, z, r] of [[80.6, 87, 20], [79.4, 89.2, 80], [81.4, 90.6, 130]] as const) k.place('churn', { at: [x, lie(x, z), z], rot: r, scale: 0.9, solid: false });
}

/** Flags from the roof through the belfry and down to the green: the only ones in the valley one can run along. */
function flags(k: TrackKit): void {
  k.rail(FLAGS, { r: 0.16, mat: 'flat', tint: '#fff3dc', sides: 6 }); k.deco(() => { for (let i = 1, n = 0; i < FLAGS.length; i++) { const [a, b] = [FLAGS[i - 1], FLAGS[i]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180 / Math.PI; for (let s = 1.2; s < L; s += 2.6, n++) { const u = s / L; k.extrude([[-0.85, 0], [0, -1.9], [0.85, 0]], 0.08, { mat: n % 4 ? 'flat' : 'lamp', tint: HUES[n % 5], at: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.35, a[2] + (b[2] - a[2]) * u], rot: yaw }); } } });
  { const [x, y, z] = FLAGS[0]; k.cyl(0.26, 1.6, flat(WOOD, [x, y - 0.8, z], { sides: 7, solid: false })); } { const b: V3 = [98.6, 8, 74], a = last(FLAGS), c = 1.5; k.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - c / 4, (a[2] + b[2]) / 2], b], 0.16, { mat: 'flat', tint: '#fff3dc', sides: 6, solid: false }); k.cyl(0.4, 9.4, { mat: 'wood', at: [b[0], -0.4, b[2]], sides: 7 }); }
  // two boards on the tiles lead to the first flag: whoever is a little beside it slides along them
  for (const [a, b] of [[-1.8, -5.1], [-10, -7.7]]) { const p = [onRoof(11, a), onRoof(6, (a + b) / 2), onRoof(0.4, b)].map((q) => ({ p: q })); k.sweep(p, [[-0.22, -0.6], [-0.22, 0.8], [0.22, 0.8], [0.22, -0.6]], { mat: 'wood', only: 'visual' }); for (const [lo, hi] of [[-0.6, 3.4], [3.4, -0.6]]) k.sweep(p, [[0, lo], [0, hi]], { mat: 'wood', only: 'collision', surf: 'slick' }); }
  const [x, y, z] = onRoof(1.2, -9.9); k.sign({ at: [x, y + 4.4, z], rot: 82, size: [4.6, 1.9], text: 'TO THE BELL', fg: '#5a3a2c', bg: '#fff3dc', border: '#5a3a2c', double: true }); k.cyl(0.2, 4, flat(WOOD, [x, y - 0.4, z], { sides: 6, solid: false }));
}

export function ways(k: TrackKit): void {
  empties(k); flags(k);
  { const f = between()[1]; k.boostPad([f[0], f[1] + 0.05, f[2]], yawTo(f, onStairs(-4.5)), { w: 6, l: 5, power: 1 }); } // where the old road comes in: it points at the stairs, whichever road one is on
  k.alt('wheel', { from: 'planks', to: 'bed', weight: 0.35, skill: 0.4 }, [...PLANKS.slice(1).map((p, i): RouteNode => ({ p, w: 2.6, ...(i === 2 ? { jump: 'tap' as const } : {}) })), ...DOWN.slice(0, -1).map((p): RouteNode => ({ p, w: 4, air: true })), { p: last(DOWN), w: 6 }]);
  const [t0, t1, t2] = TERRACES; k.alt('strings', { from: 'poles', to: 'strings', weight: 0.3, skill: 0.3 }, [{ p: [183.8, 53.4, 9.4], w: 4 }, { p: [184, 52.9, 18], w: 4 }, { p: [187, t2.y, 28], w: 3.6 }, { p: [190.4, t2.y, t2.z0 - 0.8], w: 3.6, air: true }, { p: [197, t1.y, 54], w: 4 }, { p: [199.6, t1.y, t1.z0 - 0.8], w: 4, air: true }, ...LEDGE.slice(2, -1).map((p): RouteNode => ({ p, w: 3.4 }))]);
  k.alt('flags', { from: 'roof', to: 'green', weight: 0.35, skill: 0.5 }, [{ p: onRoof(14, -4.4), w: 3 }, { p: onRoof(6, -5.8), w: 2 }, { p: onRoof(1, -6.4), w: 1.6, air: true }, ...rail(FLAGS.slice(1, -1)), { p: last(FLAGS), w: 2, air: true }]);
  // down with the hay and round the yard: also where those end up who miss a roof
  const [a, b] = ELEVATOR; k.alt('hay lift', { from: 'belt', to: 'corner', weight: 0.2, skill: 0 }, [{ p: CHUTE[1], w: 3.4 }, ...[0.97, 0.7, 0.35, 0].map((u): RouteNode => ({ p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], w: 3.4 })), ...[...ROUND].reverse().slice(1).map((p): RouteNode => ({ p, w: 4.8 }))]);
  k.alt('hollow', { from: 'yard', to: 'green', weight: 0.3, skill: 0.35 }, HOLLOW.slice(1, -1).reverse().map((p) => ({ p, w: 3.6 })));
  k.alt('empties', { from: 'dock', to: 'top', weight: 0.3, skill: 0.4 }, [{ p: DOCK[0], w: 3 }, { p: DOCK[1], w: 2.4, jump: 'tap' }, ...rail(EMPTIES.slice(1, -1)), { p: last(EMPTIES), w: 2, air: true }]);
  k.alt('flock', { from: 'shore', to: 'pond', weight: 0.1, skill: 0.6, when: 'early' }, between().reverse().map((p) => ({ p, w: 2.4 }))); k.alt('main road', { from: 'shore', to: 'pond', weight: 0.5, skill: 0.1, when: 'final', settle: 7 }, backs(14).reverse().map((p) => ({ p, w: 1.8 })));
}
