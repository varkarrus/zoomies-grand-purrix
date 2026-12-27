// WALKIES, the other ways: along the hedge, over the fence, up the shed, on the arm of the sprinkler. And who goes for a walk here.
import { Euler } from 'three';
import { clamp01, lerp, mod, smooth } from '../../core/math.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import { curve, sweep } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { DECK, RIDGE, boost } from './garden.ts';
import { hound, stand } from './garden_dog.ts';
import type { Play } from './garden_dog.ts';
import { SLIDE } from './garden_greener.ts';
import { RED, SUNNY, flat, gloss } from './garden_looks.ts';
import { ground, off, trail } from './garden_plan.ts';
import type { P2 } from './garden_plan.ts';
import { DRIFTS, FORK, HOME, NAP, PLANK, RING, ROUND, TOP, beside } from './garden_back_plan.ts';
import type { Strip } from './garden_back_plan.ts';
import { slide } from './garden_back_road.ts';
import { notice } from './garden_things.ts';
import { legs } from './garden_perches.ts';

const RAD = Math.PI / 180, E = new Euler();

/** Every pirate ship needs one. Below it nobody has clipped the long hedge for years; boards lie on it. */
export function hedgeTop(k: TrackKit): void {
  k.road(PLANK, { mat: 'deck', side: 'cap', thick: 0.5 }); legs(k, PLANK, [1], 0.5); k.road(TOP, { mat: 'deck', side: 'cap', thick: 0.6 }); legs(k, TOP, [7], 0.5);
  // young shoots on both sides: not high, but one notices them before one is in the flower bed
  const long = curve(TOP, { step: 3 }).filter((f) => f.pos.x < 2); for (const s of [-1, 1]) k.add(sweep(long, (f) => [[s * f.w - 0.4, -0.3], [s * f.w - 0.4, 1], [s * f.w, 1.3], [s * f.w + 0.4, 1], [s * f.w + 0.4, -0.3]]), { mat: 'hedge', surf: 'slick' });
  notice(k, { at: [76.6, DECK - 1.6, 213.4], rot: 96, w: 5.4, posts: 3.4, tilt: -3, lines: [['THE PLANK', 1.4, '#4a3048', 'display'], ['(off you go)', 1]] }); k.cyl(0.4, DECK - 5, { mat: 'post', at: [76.6, 3.6, 213.4], sides: 7, solid: false }); notice(k, { at: [-113, 14.6, 180.4], rot: 90, w: 8, posts: 3, tilt: 2, lines: [['HEDGE FUND', 1.5, '#2f6f4a', 'serif'], ['we only go up', 1, '#2f6f4a', 'serif']] });
}

/** The second slide, and the trampoline that brings one back from the plastic lawn. */
export function overTheFence(k: TrackKit): void {
  slide(k, FORK, { left: [0, 0.62], right: [0, 0.1] }); legs(k, FORK, [1, 2, 3], 0.5); const [x, y, z] = HOME;
  k.lathe([[8.6, -0.7], [7, 0.1], [6.8, 0.5], [6, 0.5]], { ...flat('#3f6fc0', [x, y, z]), sides: 26, surf: { type: 'bounce', power: 47 } }); k.cyl(6.1, 0.4, { mat: 'dark', at: [x, y, z], sides: 26, surf: { type: 'bounce', power: 47 } });
}

/** A sisal mat nailed to the gable, right up to the ridge. */
export function gable(k: TrackKit): void {
  k.box(8, RIDGE - 0.02, 3.6, { mat: 'sisal', top: 'cap', at: [134, 0, 84] }); for (const y of [4.6, 9.4]) k.sign({ at: [134, y, 82.1], rot: 180, size: [3.8, 3.4], icon: 'arrowU', fg: '#7a4a2a' }); notice(k, { at: [142.6, 1, 80.4], rot: 184, w: 7, posts: 2, tilt: 2, lines: [['ROOF BAR', 1.6, RED, 'display'], ['open all night', 1]] });
}

// ------------------------------------------------------------------------------------------------ the sprinkler

/** Where one is grabbed: just inside the bend, on the grass. */
const SPIN = 2.9, REACH = 27, HEAD = 12, GRAB = 28;
/** Five arms with a grip at each end, going round over the pond as if somebody had promised them something. One grip is always on its way past. */
export function whirligig(k: TrackKit): void {
  const [x, z] = RING.at; k.cyl(1.3, HEAD, { ...gloss('#ffb63f', [x, 0.2, z]), r2: 0.7, sides: 12 }); k.cyl(3, 0.9, { ...flat('#4a8f5a', [x, 0, z]), sides: 14 });
  k.mover('whirligig', { solid: false, motion: (t, p, q) => { p.set(x, HEAD + 0.6, z); q.setFromEuler(E.set(0, (t / SPIN) * ((150 / 360) * 2 * Math.PI), 0)); }, build: () => {
    k.ball(1.5, gloss(RED, [0, 0, 0])); for (let i = 0; i < 5; i++) k.group({ rot: i * 72 }, () => { k.tube([[0, 0, 0], [0, 1.6, REACH * 0.5], [0, 0.4, REACH]], (u) => 0.42 - 0.18 * u, { ...gloss('#ffb63f'), sides: 6, step: 3 }); k.torus(1.1, 0.26, { ...gloss(SUNNY, [0, -1, REACH]), rot: [0, 0, 90], seg: 14, sides: 6 });
      k.tube([[0, 0.6, REACH], [-2.6, 0, REACH + 0.6], [-5.4, -2.6, REACH - 0.4], [-7.4, -6, REACH - 2.4]], (u) => 0.16 + 0.5 * u * u, { mat: 'spray', sides: 6, step: 1.6 }); });
  } });
  const P = [57, 77, 97, 117, 137, 157, 177, 197].map((a, i, l) => beside(RING.at, a, [28.4, 28, 28, 28, 28, 29, 31, 33][i], 1 + 9.4 * Math.sin((Math.PI * (i + 1)) / (l.length + 0.4)))); P.push(beside(RING.at, 213, RING.r - 1.4, 0.5));
  k.zone('cannon', beside(RING.at, 42, GRAB, 3), [6, 8, 8], { rot: 42, power: 1.5, path: P }); k.zone('trigger', beside(RING.at, 42, GRAB, 3), [6.4, 8, 10], { rot: 42, name: 'sfx:splash' });
  notice(k, { at: beside(RING.at, 34, 19), rot: 214, w: 8.4, posts: 2, tilt: 2, lines: [['GRAB AN ARM', 1.5, '#2f6fa8', 'display'], ['(he does not bite)', 1]] });
  k.sign({ at: beside(RING.at, 30, GRAB + 0.4, 0.4), rot: [-90, 212, 0], size: [5.4, 5.4], icon: 'arrowU', fg: '#fff6df' });
}

// ------------------------------------------------------------------------------------------------ the dog

/** He goes round the pond against the traffic, with the water on his right, and leaves us the outer half of the road. In the last lap he has had enough: he finishes this round, wades in and lies down. */
const PATH = RING.r - 5.5, PACE = 13, WALK = 9.5, IN = 13.2, DOWN = 14.4;
export const ASLEEP = DOWN + 0.2;
const circle = trail(Array.from({ length: 18 }, (_, i): P2 => { const p = beside(RING.at, -i * 20, PATH); return [p[0], p[2]]; }), true);
/** From his round through the reeds to where he wants to be; his head ends up on the far bank. */
const leave = (() => { let b = Infinity, at = 0; for (let d = 0; d < circle.len; d += 1) { const q = circle.at(d), e = Math.hypot(q.x + 85, q.z - 93); if (e < b) { b = e; at = d; } } return at; })(), step = (d: number): P2 => { const q = circle.at(leave + d); return [q.x, q.z]; }, bed = trail([step(0), step(4.5), [-81, 85], [-75, 82.3], [-68, 79.4], [...NAP.at]]);
const rounds: Play = (t, T, b) => {
  const begun = T < 0 ? t : t - T, there = mod(PACE * begun, circle.len), rest = mod(leave - there, circle.len), way = rest < 40 ? rest + circle.len : rest; let q = circle.at(PACE * t), go = 1, d = PACE * t;
  if (T >= 0 && T < WALK) { d = there + way * lerp(T / WALK, smooth(T / WALK), 0.2); q = circle.at(d); } else if (T >= WALK) { const u = clamp01((T - WALK) / (IN - WALK)); d = bed.len * (1 - (1 - u) ** 1.4); q = bed.at(d); go = 1 - smooth(clamp01((u - 0.75) / 0.25)); }
  // when the race starts he is having a drink; then he comes out onto the road and never leaves it again
  const thirst = T < 0 ? 19 * (1 - smooth(clamp01((t - 1.5) / 5))) : 0; b.T = 99; b.shake = 0; b.leap = 0; b.go = go; b.phase = (d / 21) * 2 * Math.PI; b.up = 1 - smooth(clamp01((T - IN) / (DOWN - IN))); b.awake = 1 - smooth(clamp01((T - DOWN) / 0.8)); const y = T > WALK ? 0.2 : 0.14; stand(t, q.x - thirst * Math.cos(q.yaw), y, q.z + thirst * Math.sin(q.yaw), q.yaw);
};
/** What stands on the outer side of the ramp, so that whoever comes much too fast still ends up on the dog and not beside him. */
const REEDS: Strip = [{ p: [-16.4, -5.6, -31.4], w: 1 }, { p: [-13.9, -4.4, -26.4], w: 1 }, { p: [-11.8, -2.4, -22.2], w: 1 }, { p: [-9, 1.6, -16], w: 1 }, { p: [-7.4, 5.4, -9], w: 1 }];
const FENCE: [number, number][] = [[-0.3, -4], [-0.3, 7], [0.3, 7], [0.3, -4]];
/** Whoever wades past him slides along his side: no legs to run into, no corner to be stuck in. */
const SKIRT: Strip = [{ p: [15, -5.6, -31], w: 1 }, { p: [14, -5.6, -18], w: 1 }, { p: [13.4, -5.6, -4], w: 1 }, { p: [10.6, -5.6, 8], w: 1 }, { p: [8.8, -5.6, 16], w: 1 }, { p: [8, -5.6, 21.6], w: 1 }, { p: [3, -5.6, 25.4], w: 1 }];
/** His back, for as long as he lies there: a carpet from the tail to the tip of the nose. */
const SPINE: Strip = [{ p: [-3, -5.3, -31], w: 11 }, { p: [-2.4, -3.7, -26.4], w: 10 }, { p: [-1.4, -0.3, -20.4], w: 7.4 }, { p: [-0.4, 4.6, -14.4], w: 5 }, { p: [0, 7.7, -8.6], w: 4 }, { p: [0, 7.6, 0], w: 4 }, { p: [0, 8.1, 8], w: 4 }, { p: [0, 8.8, 14], w: 3.6 }, { p: [0, 10.2, 19], w: 3.6 }, { p: [0, 7.9, 25], w: 3.2 }, { p: [0, 4.9, 29.6], w: 2.4 }, { p: [0.6, 2.7, 33.6], w: 2.3 }, { p: [1.4, 0.7, 38.4], w: 2.6 }, { p: [2.4, -1.2, 43], w: 2.7 }, { p: [3.2, -2.2, 46], w: 2.5 }];
export function walkies(k: TrackKit): void {
  hound(k, rounds, true); const lie = bed.at(bed.len);
  k.mover('dog bridge', { motion: (_t, p, q, c) => { p.set(lie.x, c.finalT > DOWN ? 5.6 : -60, lie.z); q.setFromEuler(E.set(0, lie.yaw, 0)); }, build: () => { k.road(SPINE.slice(0, 11), { mat: 'fur', only: 'collision', thick: 5, surf: 'road' }); k.sweep(REEDS, () => FENCE, { mat: '', only: 'collision', surf: 'slick' }); for (const s of [-1, 1]) k.sweep(SKIRT.map(({ p, w }) => ({ p: [s * p[0], p[1], p[2]] as V3, w })), () => FENCE, { mat: '', only: 'collision', surf: 'slick' }); k.road([{ p: [0, 0.4, 25], w: 1.8 }, { p: [0.1, 2.9, 28.6], w: 2.1 }, ...SPINE.slice(11)], { mat: 'tongue', side: 'tongue', thick: 0.5, dome: 0.3 }); } });
  // he is heavy: the lawn behind him has given way and come up as a ramp
  k.mover('turf', { solid: false, motion: (_t, p, q, c) => { p.set(lie.x, c.finalT < IN ? -60 : 5.6 - 6 * (1 - smooth(clamp01((c.finalT - IN) / (DOWN - IN)))), lie.z); q.setFromEuler(E.set(0, lie.yaw, 0)); }, build: () => { k.road(SPINE.slice(0, 4).map(({ p, w }) => ({ p: [p[0], p[1] - 0.04, p[2]], w })), { mat: 'mown', side: 'soil', thick: 6 }); k.deco(() => curve(REEDS, { step: 1.1 }).forEach((f, i) => { const h = 6 + 2 * ((i * 0.618) % 1), at: V3 = [f.pos.x + 0.6 * Math.sin(i * 2.3), f.pos.y - 3, f.pos.z]; k.cyl(0.16, h, { ...flat('#5f9a4a', at, { rot: [3 - (i % 3) * 3, i * 40, 0] }), sides: 4 }); if (i % 2) k.cyl(0.44, 1.9, { ...flat('#7a4a30', [at[0], at[1] + h - 0.4, at[2]]), sides: 7 }); })); } });
  for (const a of [40, 120, 200]) k.zone('trigger', beside(RING.at, a, RING.r, 5), [18, 14, 14], { rot: a, name: 'sfx:dogBark', when: (_t, c) => c.finalT < 0 });
}

// ------------------------------------------------------------------------------------------------ for bots and progress

export function ways(k: TrackKit, alt: (name: string, from: V3, to: V3, nodes: RouteNode[], o?: { weight?: number; skill?: number; when?: 'early' | 'final'; settle?: number }) => void): void {
  const on = (P: Strip, last: Partial<RouteNode> = {}, less = 0.6): RouteNode[] => P.map(({ p, w }, i) => ({ p, w: Math.max(1, w - less), ...(i === P.length - 1 ? last : {}) })), lawn = ROUND.map(({ p }) => p), yard = off(690, 0), Y = 4.1;
  alt('root', off(968, 0), yard, [...[950, 934, 920].map((s) => ({ p: off(s, 0), w: 6 })), { p: off(910, 0), w: 5.6, jump: 'hold' }, ...[888, 876, 860, 844, 828, 812, 796, 780, 764, 748, 732, 716].map((s) => ({ p: off(s, 0), w: 6.6 }))], { skill: 0.1, weight: 0.5 });
  alt('shed', off(1112, 0), yard, [{ p: off(1100, 1), w: 5 }, { p: [135, ground(135, 62), 62], w: 4 }, { p: [134, ground(134, 74), 74], w: 3.4 }, { p: [134, ground(134, 80), 80], w: 2.6, climb: true }, { p: [134, RIDGE, 87], w: 1.6 }, { p: [134, RIDGE, 104], w: 1.6 }, { p: [134, RIDGE, 117.4], w: 1.6, jump: 'glide' }, { p: [148, 10, 184], w: 4 }, { p: off(866, 0), w: 6 }, ...[850, 834, 818, 802, 786, 770, 754, 738, 722, 708].map((s) => ({ p: off(s, 0), w: 6.6 }))], { skill: 0.5 });
  alt('hedge', [96.6, DECK, 197], off(392, 0), [{ p: [95.2, DECK, 203], w: 2.6 }, { p: [92.9, DECK, 206.4], w: 2.6 }, { p: [89.6, DECK, 208.6], w: 2.6 }, ...on(PLANK, { air: true }), ...on(TOP.slice(1), { air: true }), { p: [-137, 0, 137], w: 5 }], { skill: 0.35 });
  alt('greener', [74.6, 20.6, 223], off(486, 0), [...on(FORK), ...on([...SLIDE].reverse().slice(1)), { p: [-26, Y, 271.4], w: 7 }, { p: [-48, Y, 273], w: 7 }, { p: [-72, Y, 274.4], w: 7 }, { p: [-92, Y, 273.6], w: 6 }, { p: [-103, Y, 271.8], w: 3, air: true }, { p: HOME, w: 3, jump: 'tap' }, { p: [-128, 21, 254], w: 4, air: true }, { p: [-146, 4, 237], w: 4 }], { skill: 0.25 });
  alt('mud', [-119, 0, 41], [-13, 0, 22], [[204, 0], ...DRIFTS.map(([s, right]) => [s, -right * 0.62] as const), [112, 0]].map(([s, right]) => ({ p: off(s, right, 0.42), w: 3 })), { weight: 0.15 });
  alt('arm', beside(RING.at, 20, RING.r), beside([-13, 46], 212, -24), [{ p: beside(RING.at, 30, GRAB + 2), w: 2.6 }, { p: beside(RING.at, 42, GRAB), w: 2.4, air: true }, ...([[62, 28.4, 4], [84, 28, 7.6], [108, 28, 10], [134, 28, 10], [160, 29, 8], [188, 32, 4]] as const).map(([a, r, y]) => ({ p: beside(RING.at, a, r, y), w: 3, air: true })), { p: beside(RING.at, 215, RING.r - 1), w: 4 }], { skill: 0.2 });
  const [nx, nz] = NAP.at, along = (d: number, y: number): V3 => [nx + d * Math.sin(NAP.yaw * RAD), y, nz + d * Math.cos(NAP.yaw * RAD)];
  alt('nap', lawn[0], [46, 5, 22], [{ p: [-117, 0.14, 50], w: 4 }, { p: [-112.6, 0.14, 65], w: 4 }, ...[40, 58, 76, 94].map((a) => ({ p: beside([-94, 71.4], a, 17), w: 3.6 })), ...SPINE.map(({ p, w }): RouteNode => { const [x, y, z] = along(p[2], p[1] + 5.6); const left = Math.max(0, p[0]); return { p: [x - 0.42 * left, y, z - 0.91 * left], w: Math.min(w, 5.4) - 1 }; }).map((n, i, a) => (i === a.length - 1 ? { ...n, air: true } : n)), { p: [-16.4, 0.2, 43], w: 4 }, { p: [-12.4, 0.2, 33.4], w: 4 }, { p: [-6.8, 0.6, 26.6], w: 4, air: true }, { p: [22, 5, 20], w: 5 }], { when: 'final', settle: ASLEEP, skill: 0.1 });
}
