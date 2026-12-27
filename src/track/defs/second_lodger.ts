// SECOND BREAKFAST, part 10: the lodger. He took the cellar a long time ago, pays in golden sardines and sleeps on the deposit. He is as long as the garden, he has fish scales, a cat's face and the keys of a hundred tins along his back,
// and on the last lap he smells breakfast. He is not angry. He would like some too.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CAP, flat, HOLE, PANTRY, smooth, SPINE } from './second_plan.ts';
import { INK } from './second_parts.ts';

const HIDE: Hex = '#2fa39a', BELLY: Hex = '#ffe3ac', PINK: Hex = '#ff9aa2';

/** The key of a sardine tin, 3.4 high: what other monsters have for spines. */
function keys(k: TrackKit): void { k.prop('key', () => k.deco(() => { k.cyl(0.3, 2, { mat: 'gold', sides: 6 }); k.torus(0.75, 0.24, { mat: 'gold', at: [0, 2.7, 0], rot: [90, 0, 0], seg: 12, sides: 5 }); k.box(0.24, 1.5, 0.5, { mat: 'gold', at: [0, 0.2, 0.2] }); })); }

/** A body along the line of its back. `w` = half its width, `deep` how far down it goes, `road` = with a stripe one can run on, half as wide as this. */
function body(k: TrackKit, back: V3[], w: (s: number) => number, deep: (s: number) => number, o: { road?: number; every?: number; keysFrom?: number }): G.Frame[] {
  const F = G.curve(back.map((p) => ({ p })), { step: 2 }), L = F[F.length - 1].s;
  k.add(G.sweep(F, (f) => { const r = w(f.s), d = deep(f.s), t = Math.min(0.72, ((o.road ?? 0) + 0.8) / r); return [[-r, -d * 0.42], [-r * 0.93, -d * 0.16], [-r * t, 0], [r * t, 0], [r * 0.93, -d * 0.16], [r, -d * 0.42]]; }, { smooth: true, caps: true }), { mat: 'hide', surf: 'slick' });
  k.add(G.sweep(F, (f) => { const r = w(f.s), d = deep(f.s); return [[r, -d * 0.42], [r * 0.86, -d * 0.76], [r * 0.4, -d], [-r * 0.4, -d], [-r * 0.86, -d * 0.76], [-r, -d * 0.42]]; }, { smooth: true, caps: true }), { mat: 'flat', tint: BELLY, surf: 'slick' });
  if (o.road) k.add(G.sweep(F, () => [[-o.road!, 0.12], [o.road!, 0.12]], { smooth: true }), { mat: 'stripe' });
  const every = o.every ?? 6; for (let s = o.keysFrom ?? 5; s < L - 2; s += every) { const f = F[Math.round(s / F[1].s)], yaw = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, pitch = (-Math.asin(f.tan.y) * 180) / Math.PI, size = 0.7 + 0.5 * Math.min(1, w(s) / 9); for (const d of o.road ? [-1, 1] : [0]) { const q = d * ((o.road ?? 0) + 0.7); k.place('key', { at: [f.pos.x + f.right.x * q, f.pos.y - 0.2, f.pos.z + f.right.z * q], rot: [pitch - 22, yaw, d * -10], scale: size }); } }
  return F;
}

/** His head, looking towards +z; its flat top is at y 9.2, his chin at -4. */
export function head(k: TrackKit, awake: boolean): void {
  k.box(19, 13.2, 18, { mat: 'hide', at: [0, -4, 0], round: 5.4, surf: 'slick' });
  k.deco(() => {
    for (const s of [-1, 1]) {
      k.ball(4.6, { ...flat(BELLY, [s * 2.9, -0.2, 9]), squash: 0.74, seg: 18, scale: 0.86 }); for (const [x, y] of [[5.4, 0.6], [6, -0.8], [4.6, -1.4]]) k.ball(0.22, flat(INK, [s * x, y, 12.2 - (x - 4.6) * 0.9], { seg: 5 }));
      for (const [y, t] of [[1.4, 10], [0.2, 0], [-1, -10]]) k.tube([[s * 6.4, y, 11], [s * 12, y + t * 0.12, 11.5], [s * 17.5, y + t * 0.18 - 0.6, 9.6]], (u) => 0.16 * (1 - u * 0.8), { ...flat('#fffaf0', [0, 0, 0]), sides: 4, step: 2 });
      // ears: a cat's, with a bite out of one
      k.group({ at: [s * 6.8, 8.2, -2.4], rot: [-8, s * 18, s * -16] }, () => { k.cone(3.6, 7.6, { mat: 'hide', scale: [1, 1, 0.42], sides: 14 }); k.cone(2.5, 5.6, { ...flat(PINK, [0, 0.5, 0.75]), scale: [1, 1, 0.34], sides: 12 }); });
      if (awake) { k.ball(3.1, { ...flat('#ffd23a', [s * 5, 5.2, 7.4]), seg: 18 }); k.ball(1.9, { mat: 'gloss', tint: INK, at: [s * 4.9, 5.4, 9.2], scale: [0.62, 1, 0.75], seg: 14 }); k.ball(0.6, { mat: 'glow', tint: '#ffffff', at: [s * 4.9 - 0.8, 6.8, 10.3], seg: 7 }); k.ball(3.3, { mat: 'hide', at: [s * 5, 5.4, 7.3], rot: [-14, 0, s * 9], part: 0.36, seg: 16 }); }
      else { k.ball(3.1, { mat: 'hide', at: [s * 5, 4.4, 7], squash: 0.86, seg: 16 }); k.tube([[s * 2.4, 3.9, 9.4], [s * 5, 2.9, 10.3], [s * 7.6, 3.9, 9]], 0.26, { ...flat(INK, [0, 0, 0]), sides: 5 }); }
    }
    k.ball(1.5, { ...flat(PINK, [0, 3.2, 12.4]), scale: [1.25, 0.8, 0.8], seg: 12 });
    if (awake) { k.ball(4.2, { ...flat('#a8304e', [0, -2.6, 8.2]), squash: 0.72, seg: 16 }); k.ball(2.4, { ...flat('#ff7f92', [0, -4.4, 10.6]), scale: [1, 0.42, 1.25], seg: 12 }); for (const s of [-1, 1]) k.cone(0.7, 2, { ...flat('#ffffff', [s * 2.4, -1.4, 11]), rot: [180, 0, 0], sides: 7 }); k.box(12, 2.6, 9, { ...flat(BELLY, [0, -7.6, 5.2]), round: 1.2 }); }
    else k.tube([[-3.6, -1.6, 12.4], [-1.6, -2.4, 13], [0, -1.6, 13], [1.6, -2.4, 13], [3.6, -1.6, 12.4]], 0.2, { ...flat(INK, [0, 0, 0]), sides: 4, step: 0.5 });
  });
}
/** One of his paws, flat on the ground, toes towards +z. */
function paw(k: TrackKit, at: V3, rot: number, s: number, solid = true): void { k.group({ at, rot, scale: s }, () => { k.ball(4, { mat: 'hide', at: [0, 1.4, 0], squash: 0.62, seg: 16, solid }); k.deco(() => { for (const x of [-2.4, 0, 2.4]) { k.ball(1.5, { ...flat(BELLY, [x, 1, 2.9 - Math.abs(x) * 0.25]), squash: 0.8, seg: 10 }); k.cone(0.34, 1, { mat: 'gold', at: [x, 0.9, 4.1 - Math.abs(x) * 0.25], rot: [80, 0, 0], sides: 6 }); } }); }); }

/** Laps one and two: asleep on the hoard, where one looks him in the face through the arch; tail round his toes like any cat. */
export const BED = { at: [-42, -24, 166] as V3, yaw: 192 } as const;
const up = (c: MotionContext): number => (c.finalT < 0 ? 0 : ease(0.2, 2.8, c.finalT));
function sleeper(k: TrackKit, still: boolean): void {
  k.mover('lodger', { castShadow: false, motion: (t, p, q, c) => { const gone = still || c.finalT < 0 ? 0 : ease(0, 1.6, c.finalT); p.set(BED.at[0], BED.at[1] + 0.35 * Math.sin(t * 1.25) - 60 * gone, BED.at[2]); q.set(0, Math.sin((BED.yaw * Math.PI) / 360), 0, Math.cos((BED.yaw * Math.PI) / 360)); }, build: () => {
    body(k, [[0, 9.2, -7], [2, 12.6, -15], [8, 14, -21], [17, 13, -22], [25, 10.6, -18], [29, 8, -10], [27, 6, -1], [21, 4.6, 5], [14, 3.8, 8]], (s) => 9 + 2.6 * smooth(4, 22, s) - 10.2 * smooth(28, 78, s), (s) => 14 + 3 * smooth(4, 22, s) - 14 * smooth(28, 78, s), { every: 5, keysFrom: 8 });
    k.group({ at: [0, 4.2, 4], rot: [6, 0, 5] }, () => head(k, false)); paw(k, [8.4, 0.6, 12], 8, 1); paw(k, [-6, 0.6, 14.5], -10, 0.94);
  } });
  // zzz, in fish
  for (let i = 0; i < 3; i++) k.mover(`snore${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = (((t / 5 + i / 3) % 1) + 1) % 1; p.set(BED.at[0] + 6 + 5 * u + 1.2 * Math.sin(t * 2 + i), still || c.finalT < 0 ? BED.at[1] + 12 + 8 * u : -80, BED.at[2] - 14); q.set(0, 1, 0, 0); }, build: () => k.sign({ at: [0, 0, 0], size: [3 - i * 0.5, 3 - i * 0.5], text: 'Z', font: 'display', fg: '#ffe9a8', glow: 0.8, double: true }) });
}

/** The last lap. His back is the way out, the lawn over it is his cap. */
function riser(k: TrackKit): void {
  const lift = (c: MotionContext): number => -46 * (1 - up(c)), sway = (t: number, c: MotionContext): number => (c.finalT > 5 ? 0.25 * Math.sin(t * 1.3) : 0);
  k.mover('lodger awake', { motion: (t, p, _q, c) => { p.set(0, (c.finalT < 0 ? -90 : lift(c)) + sway(t, c), 0); }, build: () => {
    const w = (s: number): number => 7.2 + 5.6 * smooth(20, 52, s) - 4 * smooth(66, 88, s), F = body(k, SPINE, w, (s) => 6 + 14 * smooth(6, 50, s) - 5 * smooth(66, 88, s), { road: 5.2, every: 6.2, keysFrom: 3 });
    for (const s of [-1, 1]) k.add(G.sweep(F, () => (s > 0 ? [[6, 3], [6, -1.5]] : [[-6, -1.5], [-6, 3]]), { smooth: true }), { mat: 'hide', only: 'collision', surf: 'slick' }); // the keys are close together: nobody falls between them
    k.group({ at: [54.4, 0, 161], rot: 90 }, () => {
      head(k, true);
      for (const s of [-1, 1]) { k.tube([[s * 9, -9, -9], [s * 14, -1, -4], [s * 17, 3.4, 4], [s * 16.6, 2.4, 11]], (u) => 3.6 - 0.8 * u, { mat: 'hide', sides: 12, step: 2, surf: 'slick' }); paw(k, [s * 16.6, 0, 13], 0, 1.05); }
      // he has brought his own spoon
      k.deco(() => { k.group({ at: [-18, 1, 17], rot: [6, 0, 8] }, () => { k.cyl(0.55, 15, { mat: 'gloss', tint: '#dfe6f2', sides: 8 }); k.ball(2.8, { mat: 'gloss', tint: '#eef3fb', at: [0, 18, 0], scale: [1, 1.4, 0.4], seg: 16 }); }); });
    });
  } });
}

/** When he gets up, what he slept on slides after him: heaps on both sides of his tail, so that the only way on is up. */
function slide(k: TrackKit): void {
  k.mover('hoard slides', { castShadow: false, motion: (_t, p, _q, c) => { p.set(0, -24.4 - 16 * (1 - up(c)), 0); }, build: () => {
    for (const [x, z, rot, a, h, l] of [[-20.8, 134.4, 22, 6.8, 9.6, 12.5], [-35.4, 154.4, 45, 6, 7.6, 11], [-9, 174.6, 70, 7.6, 10, 11]] as const) {
      k.ball(1, { mat: 'heap', at: [x, 0, z], rot, scale: [a, h, l], seg: 20, part: 0.5, surf: 'slick' });
      for (let i = 0; i < 13; i++) { const t = i * 2.4, r = 0.2 + 0.055 * i, u = Math.sin(t) * r, v = Math.cos(t) * r, q = (rot * Math.PI) / 180; k.place(i % 4 ? 'tin' : 'open tin', { at: [x + u * a * Math.cos(q) + v * l * Math.sin(q), h * Math.sqrt(1 - r * r) - 0.2, z - u * a * Math.sin(q) + v * l * Math.cos(q)], rot: [u * 40, i * 77, v * -40], scale: 1.1, solid: false }); }
    }
    k.blocker(14, 22, 1.4, { at: [-26.7, 0, 132.5], rot: -77.6 }); // the edge of the left heap as a straight wall: it leads onto the tail, and nobody hops over it into the corner behind
  } });
}

/** The rockery in the front garden. Under it the road comes out of the cellar, under that somebody is asleep. */
function rockery(k: TrackKit, still: boolean): void {
  const wide = HOLE.z1 - HOLE.z0, z = (HOLE.z0 + HOLE.z1) / 2, cx = (CAP.x0 + CAP.x1) / 2, long = CAP.x1 - CAP.x0, rest = HOLE.x1 - HOLE.x0 - long;
  // it is a vegetable bed as well, seen from below on the way out: nobody up there knows how large they have grown
  k.prop('carrot', () => k.deco(() => { k.cone(0.85, 4.4, { mat: 'gloss', tint: '#ff8a2a', at: [0, 0.2, 0], rot: [180, 0, 0], sides: 9 }); for (const y of [-0.8, -1.7, -2.6]) k.torus(0.86 + y * 0.17, 0.05, { ...flat('#d9601a', [0, y, 0]), seg: 9, sides: 3 }); }));
  k.prop('radish', () => k.deco(() => { k.ball(1.15, { mat: 'gloss', tint: '#ff4f86', at: [0, -0.7, 0], scale: [1, 1.1, 1], seg: 10 }); k.cone(0.4, 1.9, { ...flat('#fff0f2', [0, -1.6, 0]), rot: [180, 0, 0], sides: 6 }); }));
  const bed = (l: number, clear: number): void => { for (let i = 0; i < Math.round(l * 0.95); i++) { const x = ((i + 0.5) / Math.round(l * 0.95) - 0.5) * (l - 2), side = i % 2 ? 1 : -1, z = side * (x > clear ? 9.6 + ((i * 7) % 5) * 0.6 : 2.2 + ((i * 5) % 11)); k.place(i % 3 === 1 ? 'radish' : 'carrot', { at: [x, -1.6, z], rot: [((i * 13) % 17) - 8, i * 50, ((i * 11) % 15) - 7], scale: x > clear ? 0.8 : 0.95 + ((i * 3) % 5) * 0.12 }); } };
  const slab = (l: number): void => { k.box(l, 0.8, wide, { mat: 'turf', at: [0, -0.8, 0], world: true, surf: 'road' }); k.box(l - 0.3, 0.85, wide - 0.3, { mat: 'soil', at: [0, -1.65, 0] }); };
  // the front half goes up with his head: from then on it is a cap
  k.mover('lawn cap', { castShadow: !still, motion: (t, p, _q, c) => { const h = still ? 0 : up(c), top = CAP.y - 46 * (1 - h), y = Math.max(0, top); p.set(HOLE.x1 - long / 2 + (cx - HOLE.x1 + long / 2) * smooth(0, CAP.y, y), y + (!still && c.finalT > 5 ? 0.25 * Math.sin(t * 1.3) : 0), z); }, build: () => { slab(long); bed(long, -4); k.deco(() => { for (const [x, q, r] of [[-7, -10.5, 1.4], [7, 10, 1.6], [6.6, -10.6, 1.1], [-7.4, 9.6, 1.8]]) k.ball(r, { ...flat('#d9cbb4', [x, 0, q]), squash: 0.7, seg: 9 }); k.place('blooms #ff6a5a', { at: [2, 0, -10] }); k.place('blooms #ffd23a', { at: [-3, 0, 10.4] }); k.place('blooms #fff4e0', { at: [-6.4, 0, -11.4], scale: 0.8 }); }); } });
  // the back half falls over sideways
  k.mover('lawn lid', { castShadow: !still, motion: (_t, p, q, c) => { const h = still || c.finalT < 0 ? 0 : ease(0.4, 1.8, c.finalT), a = h * 2.95; p.set(HOLE.x0 + rest / 2, 0.02, HOLE.z1 - 0.2); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => k.group({ at: [0, 0, -wide / 2] }, () => { slab(rest); bed(rest, 99); k.deco(() => { k.ball(2.4, { ...flat('#cdbfa8', [-4, 0, 3]), squash: 0.75, seg: 10 }); k.ball(1.6, { ...flat('#e2d6c0', [-1.6, 0, 5]), squash: 0.8, seg: 9 }); k.place('blooms #ff9ac0', { at: [4, 0, -4], scale: 1.3 }); k.place('blooms #ffd23a', { at: [-6, 0, -7] }); }); }) });
}

/** The last lap, upstairs: while his head is in the garden, one of his arms has found the pantry from outside. It feels about on the floor of the right-hand side, always in the same slow time. */
function arm(k: TrackKit): void {
  const road = k.curve(PANTRY.map((p) => ({ p }))), f = road.at(52), yaw = Math.atan2(-f.right.x, -f.right.z) / 2, reach = (t: number): number => { const u = (((t / 4.4) % 1) + 1) % 1; return u < 0.18 ? ease(0, 0.18, u) : u < 0.55 ? 1 : 1 - ease(0.55, 0.75, u); };
  k.mover('arm in the pantry', { castShadow: false, solid: false, hazard: { kind: 'spin', radius: 3.4, offset: [0, 1.6, 0], when: (_t, c) => c.finalT > 4 }, avoid: 4, motion: (t, p, q, c) => { const off = 16.5 - 11.5 * reach(t); p.set(f.pos.x + f.right.x * off, c.finalT > 3 ? f.pos.y + 1.1 * Math.abs(Math.sin(t * 2.8)) * reach(t) : -90, f.pos.z + f.right.z * off); q.set(0, Math.sin(yaw), 0, Math.cos(yaw)); }, build: () => { k.tube([[0, 2, -1], [0.4, 3.6, -7], [0, 4, -16]], 2.7, { mat: 'hide', sides: 14, step: 2 }); paw(k, [0, 0, 1.4], 0, 1); } });
}

/** `still`: he sleeps through the last lap as well, and the lawn stays where it is. */
export function lodger(k: TrackKit, still = false): void {
  k.mat('hide', { tex: 'scales', color: HIDE, color2: '#176f74', color3: '#5fd0b4', scale: 7, spec: 0.35, foot: 'tile' }); k.mat('stripe', { tex: 'scales', color: '#ffd98a', color2: '#e08a3a', color3: '#fff3c8', scale: 5, foot: 'tile', glsl: 'emissive += albedo*vec3(.26, .19, .07);' });
  keys(k); sleeper(k, still); if (!still) { riser(k); slide(k); } rockery(k, still); if (!still) arm(k);
}
