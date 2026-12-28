// SECOND BREAKFAST, part 8: the back of the house, on which one runs down again. A dozen small chimneys, a washing line, windows in the grass, bees, and the gully the cheeses take.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { beside, fence, flat, ground, GULLY, RAD } from './second_plan.ts';
import { CREAM, DARK, gliding, HONEYED, INK, RED, roundWindow, wheel } from './second_parts.ts';
import { hedge, row, toastFence } from './second_garden.ts';
import type { Roads } from './second_road.ts';

const G0 = (x: number, z: number): number => ground(x, z);
/** Cheeses that roll down the gully, and what they do with a cat that gets on one. */
const ROLL = { every: 4.4, speed: 44, r: 3 } as const;

/** A chimney pot in the grass, smoking. */
function pot(k: TrackKit, x: number, z: number, s: number, i: number): void {
  const y = G0(x, z), c: Hex = ['#d9774a', '#e8b878', '#c9604a'][i % 3] as Hex; k.group({ at: [x, y - 1, z], scale: s }, () => { k.cyl(1.7, 5, { mat: 'brick', sides: 12, surf: 'slick' }); k.deco(() => { k.torus(1.8, 0.4, flat('#fff0d8', [0, 5, 0], { seg: 14, sides: 6 })); k.cyl(1.1, 2.4, flat(c, [0, 5, 0], { r2: 0.9, sides: 10 })); }); });
  k.mover(`puff${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = (((t / 4 + i * 0.37) % 1) + 1) % 1; p.set(x + u * 5, u > 0.96 ? -70 : y + 7 * s + u * 11, z - u * 1.5); q.set(0, Math.sin(i + t * 0.3), 0, Math.cos(i + t * 0.3)); }, build: () => { k.ball(1.5, { mat: 'steam', seg: 12 }); k.ball(1, { mat: 'steam', at: [1.2, 0.6, 0.3], seg: 10 }); k.ball(0.8, { mat: 'steam', at: [-1, 0.5, -0.4], seg: 7 }); } });
}
/** A round window lying in the turf; one looks down into something warm. */
function skylight(k: TrackKit, x: number, z: number, r: number): void { const y = G0(x, z), dx = (G0(x + 1, z) - G0(x - 1, z)) / 2, dz = (G0(x, z + 1) - G0(x, z - 1)) / 2; k.group({ at: [x, y + 0.1, z], rot: [-90 + Math.atan(dz) / RAD * -1, 0, 0] }, () => k.group({ rot: [0, Math.atan(dx) / RAD * -1, 0] }, () => roundWindow(k, [0, 0, 0.2], r, { deep: 1.4 }))); }

/** Aprons, napkins and one very long sock, hung across the road where one runs under them. */
function washing(k: TrackKit, a: V3, b: V3): void {
  const things: [number, Hex, number][] = [[0.14, '#fff6e4', 4], [0.27, '#5fa8d8', 3.2], [0.4, RED, 4.4], [0.54, '#ffd23a', 3], [0.68, '#fff6e4', 3.8], [0.83, '#8fc98f', 4.2]], at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.8 * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
  for (const p of [a, b]) k.cyl(0.5, 14, { mat: 'oak', at: [p[0], p[1] - 13.4, p[2]], sides: 8, surf: 'slick' }); k.deco(() => { k.tube(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.09, { ...flat(CREAM, [0, 0, 0]), sides: 4 }); for (const [u, c, w] of things) { const p = at(u - 0.045), q = at(u + 0.045); k.cloth(p, q, [q[0], q[1] - w, q[2]], [p[0], p[1] - w, p[2]], { mat: c === RED ? 'napkin' : 'thin', tint: c === RED ? undefined : c, wave: 0.5, folds: 2, seg: 6 }); } });
}

/** The cheeses. The wheel one sees rolls, the seat on top of it does not. */
function cheeses(k: TrackKit): void {
  const F = G.curve([...GULLY, [-169, 12.4, 20] as V3].map((p) => ({ p })), { step: 0.5 }), at = gliding(F), end = F[F.length - 1].s, { every, speed, r } = ROLL, turns = 3;
  const place = (t: number, i: number): { x: number; y: number; z: number; yaw: number; u: number } => { const u = ((((t / every + i) % turns) + turns) % turns) * every * speed, f = at(u), side = [-2.4, 2.2, 0][i], gone = u > end ? -90 : 0, hop = Math.abs(Math.sin(u * 0.13 + i)) * 0.7; return { x: f.pos.x + f.right.x * side, y: f.pos.y + r + hop + gone, z: f.pos.z + f.right.z * side, yaw: Math.atan2(f.tan.x, f.tan.z), u }; };
  for (let i = 0; i < turns; i++) {
    k.mover(`rolling cheese ${i}`, { solid: false, motion: (t, p, q) => { const w = place(t, i), yaw = w.yaw / 2, roll = w.u / r / 2, [sy, cy, sr, cr] = [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)]; p.set(w.x, w.y, w.z); q.set(cy * sr, sy * cr, -sy * sr, cy * cr); }, build: () => wheel(k, [0, 0, 0], r, { rind: ['#d8412f', HONEYED, '#7a9f4a'][i] as Hex, w: 3 }) });
    k.mover(`cheese seat ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const w = place(t, i); p.set(w.x, w.y, w.z); q.set(0, Math.sin(w.yaw / 2), 0, Math.cos(w.yaw / 2)); }, build: () => {}, carry: { seat: [0, r + 0.1, 0], hold: 1.2, radius: r + 1.1, offset: [0, -0.4, 0.6], when: (t) => place(t, i).u < end * 0.42 } });
  }
}

/** `back`: for those who come up, and where they leave the path at its end. Nothing rolls down the gully, the notice and the boosts beside it are left out, and so is the toast along the lower bend. */
export function meadow(k: TrackKit, r: Roads, o: { back?: readonly V3[] } = {}): void {
  const M = r.meadow, L = M.length; if (!o.back) cheeses(k);
  // pots and windows, where nobody runs
  ([o.back ? [34, -8, 1.3] : [62, -8, 1.3], [26, -34, 1.1], [10, -46, 0.9], [36, -76, 1.2], [6, -84, 1], [-20, -84, 1.3], [-34, -20, 1.2], [-72, -20, 1.1], [-92, -8, 1.3], [-104, -84, 1.1], [92, -44, 1.2], [-60, 10, 1.4]] as [number, number, number][]).forEach(([x, z, s], i) => pot(k, x, z, s, i));
  for (const [x, z, q] of [[o.back ? 35 : 52, o.back ? -26 : -30, 3.4], [-4, -48, 3], [-14, -84, 2.6], [-62, -62, 2.8], [-96, -46, 3], [-120, -40, 2.8], [-116, -76, 2.6]]) skylight(k, x, z, q);
  // stone walls and hedges: on the outside of the bends, and between the bends and the gully
  const side = (from: number, to: number, off: number): V3[] => { const out: V3[] = []; for (let s = from; s <= to; s += 7) { const [p] = beside(M, Math.min(L - 1, s), off); out.push(p); } return out; };
  const wall = (pts: V3[]): void => { k.sweep(pts.map((p) => ({ p })), [[-1, -1.6], [-0.9, 2.3], [0.9, 2.3], [1, -1.6]], { mat: 'stone', surf: 'slick', step: 4, caps: true }); };
  const end = o.back ? 52 : 0; /* there the planks begin (PLANKS.room) */ wall(side(6, 74, 13)); wall(side(end || 8, 62, -13.4)); hedge(k, side(92, 176, 13.4), 3.4, 1.3); if (!o.back) toastFence(k, side(178, 226, -13.6)); wall(side(244, 300, 13)); toastFence(k, side(82, 100, -13.6)); hedge(k, side(142, 176, -13), 3.2, 1.4);
  // the fences stand in the walls, not behind them: whoever hopped on to a wall used to drop into the crack between the two, and from there into the wall itself
  fence(k, side(2, 128, 13.9), 22); fence(k, side(end || 2, 118, -14.3), 22); fence(k, side(136, 300, 14.1), 22); fence(k, side(136, 228, -14), 20);
  for (const [q, x] of [[-1, -161.6], [1, -185.6]] as const) { const [p] = beside(M, L - (q > 0 ? 34 : 20), q * 12.6), [m] = beside(M, L - 13, q * 12); const w: V3[] = [p, m, [x, ground(x, 26), 26], [x, 4.4, 35]]; wall(w); fence(k, w, 26); } // the way in between the doors is a funnel, for those who come out of the gully too fast
  row(k, 'blooms', side(10, 80, 10.8), 5.4, { tint: ['#ff9ac0', '#ffd23a', '#fff4e0'], y: G0 }); row(k, 'daisies', side(end || 8, 120, -10.8), 3.6, { y: G0 }); row(k, 'blooms', side(100, 296, 10.9), 6.4, { tint: ['#ff6a5a', '#fff4e0', '#b58af0', '#ffd23a'], y: G0 }); row(k, 'daisies', side(140, 238, -10.7), 4.2, { y: G0 });
  // over the road
  const [a] = beside(M, 66, 12.6), [b] = beside(M, 66, -12.6), top = M.at(66).pos.y + 12; washing(k, [a[0], top, a[2]], [b[0], top, b[2]]); const [c] = beside(M, 152, 12.4), [d] = beside(M, 152, -12.4), t2 = M.at(152).pos.y + 12.4; washing(k, [c[0], t2, c[2]], [d[0], t2, d[2]]);
  // the notice at the gully
  if (!o.back) { k.group({ at: [-46.6, ground(-46.6, -31) - 0.4, -31], rot: 62 }, () => { k.deco(() => { for (const s of [-4.6, 4.6]) k.box(0.7, 7, 0.7, { mat: 'oak', at: [s, 0, 0] }); }); k.sign({ at: [0, 5.4, 0.45], size: [11, 4.4], text: 'CHEESE ROLLING\nhop on, everybody else fell', font: 'hand', fg: INK, bg: '#ffe08a', border: INK }); }); for (const s of [6, 38]) { const f = r.gully.at(s); k.boostPad([f.pos.x, f.pos.y + 0.12, f.pos.z], [(-Math.asin(f.tan.y)) / RAD, Math.atan2(f.tan.x, f.tan.z) / RAD, 0], { w: 4.4, l: 5 }); } }
  // bees, beehives, an apple tree on the very top and trees where the hill gets steep
  N.appleTree(k, [6, ground(6, -98), -98], { scale: 1.4 }); for (const [x, z] of [[-103, -45], [-108.5, -43], [-113, -40]]) { const y = ground(x, z); k.group({ at: [x, y - 0.2, z], rot: 200 }, () => { k.lathe([[2, 0], [2.3, 0.8], [2.1, 2.2], [1.5, 3.4], [0.5, 4.1], [0, 4.2]], { mat: 'straw', sides: 14, surf: 'slick' }); k.deco(() => { k.ball(0.5, flat(DARK, [0, 1, 2.05], { seg: 8 })); k.box(3.4, 0.4, 3.4, { mat: 'oak', at: [0, -0.4, 0] }); }); }); }
  for (const [x, z, s] of [[-128, -88, 1], [-60, -84, 1.2], [40, -100, 1.1], [92, -8, 1.3], [84, 18, 1], [54, 22, 1.2], [18, 6, 1.1], [-14, 18, 1.3], [-48, 32, 1], [-78, 42, 1.2], [-112, 20, 1.1], [-30, 58, 1], [104, -60, 1.2], [70, 48, 1], [-100, 62, 1.1]]) k.place('tree', { at: [x, ground(x, z) - 0.6, z], scale: s, rot: x * 7, tint: ['#7ab456', '#93c45c', '#5f9f4a'][Math.abs(Math.round(x)) % 3] });
  for (let i = 0; i < 90; i++) { const x = k.rng.range(-170, 140), z = k.rng.range(-130, 92), y = ground(x, z); if (y < 8 || o.back?.some((p) => Math.hypot(x - p[0], z - p[2]) < 14) || (x < -110 && z > 28) || Math.min(...M.frames.map((f) => Math.hypot(f.pos.x - x, f.pos.z - z))) < 15 || Math.min(...r.gully.frames.map((f) => Math.hypot(f.pos.x - x, f.pos.z - z))) < 11) continue; k.place(i % 3 ? 'daisies' : 'shrub', { at: [x, y - 0.2, z], scale: i % 3 ? 1.4 : k.rng.range(1, 1.8), rot: i * 41, tint: i % 3 ? undefined : '#6aa84f' }); }
}
