// BARLEY THERE, part 6: the low field. Fog, and what stands in it: a hay wagon, cows, a pond, straw men, and a great many sheep, some of which one takes for fog.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { shapes } from './barley_beasts.ts';
import { beside, flat, FLOCK, ground, POND, smooth, W, WATER_Y, yawTo } from './barley_plan.ts';

/** The wagon under the leap, and so much hay that one cannot miss it. `yaw` = the way one comes. */
export function wagon(k: TrackKit, at: V3, yaw: number): void {
  k.group({ at, rot: yaw }, () => {
    k.box(20.6, 1, 21, { mat: 'wood', at: [0, -1.05, -2] }); for (const [x, z] of [[-10.6, 5], [10.6, 5], [-10.6, -9], [10.6, -9]]) { k.torus(2.4, 0.36, { mat: 'wood', at: [x, -0.6, z], rot: [0, 0, 90], seg: 16, sides: 5, solid: false }); k.cyl(0.55, 0.9, { mat: 'wood', at: [x - 0.45, -0.6, z], rot: [0, 0, -90], sides: 8, solid: false }); for (const a of [0, 60, 120]) k.box(0.24, 4.6, 0.24, { mat: 'wood', at: [x, -0.6, z], rot: [a, 0, 0], solid: false }); }
    k.box(18.4, 0.5, 20.4, { mat: 'straw', at: [0, -0.46, -2.2], surf: { type: 'road', foot: 'leaves' } }); k.wedge(18.4, 1.4, 5, { mat: 'straw', at: [0, -1.36, 10.4], rot: 180, surf: { type: 'road', foot: 'leaves' } });
    for (let i = 0; i < 20; i++) k.ball(1, { mat: 'straw', at: [(i % 2 ? 1 : -1) * (9.6 + 0.5 * Math.sin(i * 2.1)), 0.35 + 0.5 * Math.sin(i * 1.7), -11.6 + i], scale: [1.7, 1.5, 1.9], seg: 8, id: 0.86, solid: false }); for (let i = 0; i < 7; i++) k.ball(1, { mat: 'straw', at: [-8.6 + i * 2.9, 0.1, -12.6 + 0.4 * Math.sin(i * 3)], scale: [2.1, 1.1 + 0.3 * Math.sin(i), 1.5], seg: 8, id: 0.86, solid: false });
    for (const s of [-1, 1]) for (const z of [-11, 0, 7]) k.box(0.4, 3.4, 0.4, { mat: 'wood', at: [s * 10.7, -0.4, z], rot: [0, 0, -s * 8], solid: false });
  });
}

/** How far a place is from the old main road: nothing may stand in the way of what nobody has noticed yet. */
const toFlock = (x: number, z: number): number => OLD.reduce((b, f) => Math.min(b, Math.hypot(f.pos.x - x, f.pos.z - z)), 1e9);
/** A fence with two rails, at a distance beside a road, open wherever `keep` says no. `floor` = where the ground is. */
export function railing(k: TrackKit, road: Road, s0: number, s1: number, off: number, keep: (x: number, z: number) => boolean = () => true, floor = ground): void {
  let was: V3 | null = null; for (let s = s0; s <= s1; s += 5) { const [p] = beside(road, s, off, 0), h = 2.7 + 0.3 * Math.sin(s); p[1] = floor(p[0], p[2]); if (!keep(p[0], p[2])) { was = null; continue; } k.box(0.42, h, 0.42, flat('#a57a5c', [p[0], p[1] - 0.2, p[2]], { id: 0.84, rot: [2 * Math.sin(s * 3), 0, 3 * Math.sin(s * 5)], solid: false })); if (was) for (const y of [1.1, 2.1]) k.tube([[was[0], was[1] + y, was[2]], [p[0], p[1] + y + 0.1 * Math.sin(s + y), p[2]]], 0.15, { mat: 'flat', tint: '#bb916c', id: 0.85, sides: 5, straight: true, step: 20, solid: false }); was = p; }
}

/** The big one. On the first lap she grazes behind the fence; after that she stands across the road and thinks, and one runs between her legs. */
function bigCow(k: TrackKit, road: Road, s: number, lap: number, kind: string, lit: boolean): void {
  const [a, y] = beside(road, s, 19), [b] = beside(road, s, -2.6, 0), z = 3.3, turn = (y - 90) * Math.PI / 180; k.mover(`big ${kind}`, { avoid: 0, build: () => {
    k.place(kind, { at: [0, 0, 0], scale: z, solid: false }); if (lit) { k.place('cow lamp', { at: [0, 0, 0], scale: z, solid: false }); k.light([0, 6, 13], '#ffc25a', { intensity: 1.6, radius: 26 }); } for (const [x, q] of [[-0.8, 1.7], [0.8, 1.7], [-0.8, -1.8], [0.8, -1.8]]) k.cyl(0.36 * z, 3 * z, { mat: 'flat', at: [x * z, 0, q * z], sides: 8, only: 'collision', surf: 'slick' });
  }, motion: (_t, p, q, c) => { const u = c.leaderLap >= lap || c.finalT >= 0 ? 1 : 0; p.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); q.set(0, Math.sin(turn / 2), 0, Math.cos(turn / 2)); } });
}

// ------------------------------------------------------------------------------------------------- the old main road

/** Where each of the twelve lies until the sun comes out ([along, across, turn]): in three heaps, now right, now left, so that one can run round them. Then how far it is from one to the next once they lie in line, and how high their backs are. */
const BEDS: readonly (readonly [number, number, number])[] = [[36, 3.2, 40], [40, 4.6, 100], [42.4, 2.6, -30], [46, 3.8, 170], [54, -3.4, 80], [57, -4.8, 20], [60, -2.8, -70], [64, -4, 140], [72, 3.4, 10], [75, 4.7, -120], [78, 2.8, 60], [81, 3.9, 200]], SIZE = 1.36, GAP = 4.1, FIRST = 32.6, BACK = 2.75, WIDE = 6.4;
const OLD = G.curve(FLOCK.map((p) => ({ p })), { step: 1 }), FAR = OLD[OLD.length - 1].s, spot = (s: number): G.Frame => OLD[Math.max(0, Math.min(OLD.length - 1, Math.round((s / FAR) * (OLD.length - 1))))], aim = (s: number): number => Math.atan2(spot(s).tan.x, spot(s).tan.z);
/** A place on the old main road: `s` along it, `off` to its right, `y` above it. */
const on = (s: number, off = 0, y = 0): V3 => { const f = spot(s); return [f.pos.x + f.right.x * off, f.pos.y + y, f.pos.z + f.right.z * off]; };
const S0 = FIRST - GAP / 2, S1 = S0 + BEDS.length * GAP;
/** How high the straw and the sheep behind it are on the last lap: up, along, down. `run` = how long the straw at the far end is. */
const high = (s: number, run = 7): number => Math.max(0, Math.min(BACK, 0.05 + ((BACK - 0.05) * (s - S0 + 8)) / 7.8, 0.05 + ((BACK - 0.05) * (S1 + run - s)) / (run - 0.2)));
/** How one gets through while they sleep, and over them once they do not. */
export const between = (): V3[] => [on(4), on(10), on(16), on(22), on(28, -0.6), on(36, -2.6), on(45, -2.6), on(54, 2.6), on(63, 2.6), on(72, -2.4), on(80, -1.6), on(87), on(94), on(101)];
export const backs = (run = 7): V3[] => [4, 10, 16, S0 - 8, S0 - 5, S0 - 2, S0 + 0.4, S0 + 12, S0 + 24, S0 + 36, S1 - 1.4, S1 + 1.2, S1 + 4, S1 + run, S1 + run + 6].map((s) => on(s, 0, high(s, run) + 0.1));

/** The road over the pond has been there all the time. It is only that twelve sheep sleep on it, and that a sheep asleep in the fog is more fog. On the last lap they lie down in a line, and their backs are the fastest road in the valley. */
export function flock(k: TrackKit, turned = false): void {
  k.road(FLOCK.map((p, i) => ({ p: turned && i === FLOCK.length - 1 ? [p[0], p[1] - 0.6, p[2]] as V3 : p, w: WIDE })), { mat: 'path', side: 'stone', thick: 2.4 }); const up = (c: MotionContext): number => F.ease(0.5, 3.5, c.finalT);
  BEDS.forEach(([s, off, turn], i) => {
    const t1 = FIRST + i * GAP, bed = on(s, off), row = on(t1), r1 = aim(t1) + (turned ? Math.PI : 0), r0 = r1 + turn * Math.PI / 180; k.mover(`sheep${i}`, { build: () => { k.place(i % 2 ? 'sheep right' : 'sheep left', { at: [0, 0, 0], scale: SIZE, solid: false }); }, solid: false, motion: (t, p, q, c) => { const v = F.ease(2.5, 5.5, c.finalT), r = r0 + (r1 - r0) * v; p.set(bed[0] + (row[0] - bed[0]) * v, bed[1] - 2.2 + up(c) + 0.05 * Math.sin(t * 2 + i) + 0.5 * Math.abs(Math.sin(t * 7 + i)) * (v > 0 && v < 1 ? 1 : 0), bed[2] + (row[2] - bed[2]) * v); q.set(0, Math.sin(r / 2), 0, Math.cos(r / 2)); } });
    const z = { rot: r1 * 180 / Math.PI }; k.zone('trigger', on(t1, 0, BACK + 1.6), [5, 4, GAP], { ...z, name: `sheep${i + 1}` }); if (i % 3 === 0) k.zone('trigger', on(t1, 0, BACK + 1.6), [5, 4, GAP], { ...z, name: 'sfx:bounce', when: (_t, c) => c.finalT > 5 });
  });
  // walls on both sides; on the side of the other road the mouth is wider, for those who make up their minds late
  const wide = (q: number, s: number): number => (q > 0 ? 4.6 * (1 - smooth(34, 56, s)) : 0), side = (s0: number, p: (e: number) => [number, number][], q: number, caps = false): G.Shape => G.sweep(OLD.filter((f) => f.s > s0 && f.s < 80), (f) => p(wide(q, f.s)), { caps });
  k.add(side(24, (e) => [[5.5, -0.03], [5.8 + e, -0.03]], 1), { mat: 'path' });
  k.add(side(26, (e) => [[5.7 + e, -0.5], [5.7 + e, 0.95], [6.6 + e, 0.95], [6.6 + e, -1]], 1, true), { mat: 'stone' }); k.add(side(26, () => [[-6.6, -1], [-6.6, 0.95], [-5.7, 0.95], [-5.7, -0.5]], -1, true), { mat: 'stone' });
  for (const q of [-1, 1]) for (const [y0, y1] of [[13, -1], [-1, 13]]) k.add(side(25, (e) => [[q * (6.8 + e), y0], [q * (6.8 + e), y1]], q), { mat: 'stone', only: 'collision', surf: 'slick' }); // whoever slips off a sheep lands on the road, not in the pond
  // what one feels of them: soft lumps to go round as long as they sleep, afterwards one long springy back with hay to run up and down
  k.mover('sleepers', { motion: (_t, p, _q, c) => { p.set(0, -4 * up(c), 0); }, build: () => { for (const [s, off] of BEDS) k.ball(1, { mat: 'wool', at: on(s, off, -0.6), scale: [2, 2.4, 2], seg: 8, only: 'collision', surf: 'soft' }); } });
  const run = turned ? 14 : 7, broad = turned ? 4 : 0, slab = (a: number, b: number, w: number, h: (s: number) => number): G.Shape => G.sweep(OLD.filter((f) => f.s >= a && f.s <= b), (f) => { const v = w + (turned ? wide(1, f.s) : 0); return [[-w, -0.5], [-w, h(f.s)], [v, h(f.s)], [v, -0.5]]; }, { caps: true }); // turned: as wide as the walls allow, for they come faster this way
  k.mover('backs', { motion: (_t, p, _q, c) => { p.set(0, -6 * (1 - F.ease(4, 5.5, c.finalT)), 0); }, castShadow: false, build: () => { k.add(slab(S0 - 0.1, S1 + 0.1, 2.6 + broad, () => BACK), { mat: 'wool', only: 'collision', surf: { type: 'boost', power: turned ? 0.4 : 0.75, foot: 'cloth' } }); if (turned) k.add(slab(S0 - 0.1, S1 + 0.1, 6.6, () => BACK - 0.5), { mat: 'straw', only: 'visual' }); k.add(slab(S0 - 8, S0 + 1.1, 3 + broad, high), { mat: 'straw' }); k.add(slab(S1 - 1.1, S1 + run, 2.6 + broad, (s) => high(s, run)), { mat: 'straw' }); } });
  // signposts nobody could read before
  const deg = 180 / Math.PI; for (const [q, r] of [[on(33, 13.2), aim(34) * deg + 180], [on(74, -8.6), aim(74) * deg]] as const) k.group({ at: [q[0], Math.max(ground(q[0], q[2]), WATER_Y - 1), q[2]], rot: r }, () => { k.cyl(0.26, 4.6, flat('#fff3dc', [0, -1, 0.3], { sides: 7 })); k.sign({ at: [0, 4.6, 0.3], size: [6.4, 2.2], text: 'MAIN ROAD', fg: '#ffffff', bg: '#2f6fae', border: '#ffffff', double: true }); });
}

function pond(k: TrackKit): void {
  const [x, z] = POND.at; k.cyl(POND.r + 1.5, 0.1, { mat: 'water', at: [x, WATER_Y - 0.1, z], sides: 32 });
  const { part } = shapes(k); part('#6f9a4a', 0.2, [x + 14.5, WATER_Y - 0.5, z + 6.5], [2.9, 1.3, 2.6]); N.birdhouse(k, [x + 14.5, WATER_Y + 0.7, z + 6.5], { scale: 0.42, seed: 1, rot: 200 });
  for (const [a, r, s] of [[20, 19, 0], [35, 20, 1], [62, 19.4, 2], [150, 19, 0], [172, 20, 1], [200, 19.6, 2], [232, 20, 0], [300, 19.4, 1], [330, 20.2, 2]] as const) { const p: V3 = [x + r * Math.sin(a * 0.01745), WATER_Y - 0.4, z + r * Math.cos(a * 0.01745)]; if (toFlock(p[0], p[2]) > 8.5) N.reeds(k, p, { scale: 0.42, seed: s, solid: false }); } for (const [a, r, s] of [[80, 13, 0], [95, 16, 1], [110, 12, 2], [260, 15, 0], [275, 11, 1]] as const) { const p: V3 = [x + r * Math.sin(a * 0.01745), WATER_Y, z + r * Math.cos(a * 0.01745)]; if (toFlock(p[0], p[2]) > 8.5) N.lilyPad(k, p, { scale: 0.45, seed: s }); }
  // a family of ducks on its round, and a boat in which somebody has been fishing since the day before yesterday
  k.mover('ducks', { solid: false, motion: (t, p, q) => { const a = t * 0.16; p.set(x + 14.5 + 6 * Math.sin(a), WATER_Y - 0.1 + 0.06 * Math.sin(t * 2.4), z + 6.5 + 5.6 * Math.cos(a)); const y = Math.atan2(6 * Math.cos(a), -5.6 * Math.sin(a)); q.set(0, Math.sin(y / 2), 0, Math.cos(y / 2)); }, build: () => { k.place('duck', { at: [0, 0, 0], scale: 1.2 }); for (let i = 1; i < 5; i++) k.place('duckling', { at: [0.3 * Math.sin(i * 2), 0, -0.6 - i * 1.3], scale: 0.62 }); } });
  S.rowBoat(k, [x - 17.6, WATER_Y - 0.7, z - 7], { scale: 0.4, rot: 60, tilt: 2, color: '#d8503f', text: 'NOT TODAY', solid: false }); k.spectator([x - 17.6, WATER_Y + 0.5, z - 7], 80, { pose: 'sleep' });
}

/** Rows of poplars where fields end. They stand out of the fog and say how thick it is. */
function poplars(k: TrackKit, road: Road): void {
  const free = (x: number, z: number, r: number): boolean => road.frames.every((f) => Math.hypot(f.pos.x - x, f.pos.z - z) > r) && FLOCK.every((q) => Math.hypot(q[0] - x, q[2] - z) > 12);
  for (let s = 8; s < 196; s += 19) for (const o of [25, 27]) { const [p] = beside(road, s + (o > 25 ? 6 : 0), (o + 3 * Math.sin(s)) * (o > 25 ? 1 : -1)); if (free(p[0], p[2], 18) && p[1] < 6) N.cypress(k, p, { scale: 0.34 + 0.06 * Math.sin(s * 2), seed: s & 1, solid: false }); }
}

/** `back` = everybody comes from the other side: no wagon, and the sheep of the old road look back over the other shoulder. `herd` = how many sheep stand about in the meadow. On that side the cows carry lamps: 'cow lamp' has to be a prop by then. */
export function field(k: TrackKit, road: Road, back = false, herd = 46): void {
  const f0 = road.at(12), y0 = yawTo([road.frames[0].pos.x, road.frames[0].pos.z], [f0.pos.x, f0.pos.z]); if (!back) wagon(k, [f0.pos.x, f0.pos.y + 0.2, f0.pos.z], y0); flock(k, back); pond(k); poplars(k, road);
  k.add(G.sweep(road.frames.filter((f) => f.s > 57 && f.s < 193).map((f) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, 0.05) })), [[-W, 0], [W, 0]], {}), { mat: 'mown', only: 'visual' });
  const put = (who: string, s: number, off: number, turn: number, scale: number, sink = 0): void => { const [p, y] = beside(road, s, off); if (toFlock(p[0], p[2]) > 11) for (const w of back && who.startsWith('cow') ? [who, 'cow lamp'] : [who]) k.place(w, { at: [p[0], p[1] - sink, p[2]], rot: y + turn, scale, solid: false }); };
  // one in every bend, on the outside, where the road would otherwise go on: off > 0 is to the right
  for (const [who, s, o, t, z] of [['cow', 26, -15, 80, 1.15], ['cow2', 70, -13, 60, 1.1], ['cow', 88, -13.4, 95, 1.2], ['cow2', 116, -13.2, 120, 1.15], ['cow', 142, -13, 90, 1.15], ['cow2', 170, -13.2, 80, 1.1], ['cow', 78, 14, -70, 1.05], ['cow', 150, 15, -60, 1.1]] as const) put(who, s, o, t, z);
  bigCow(k, road, 104, 2, 'cow', back); bigCow(k, road, back ? 144 : 158, 3, 'cow2', back);
  { const [p, y] = beside(road, 104, -2.6, 0.1); k.boostPad(p, back ? y + 180 : y, { w: 6, l: 5, power: 0.7 }); } // between the legs of the first one is the fast way, and on the first lap, before she stands there, already
  // half of the fog in the meadow has legs
  const mob: [number, number, number, number][] = []; for (let i = 0; i < herd; i++) { const s = 26 + ((i * 37.7) % 172), side = i % 5 < 3 ? -1 : 1, off = side * (16 + ((i * 7.3) % 13)); mob.push([s, off, (i * 83) % 360, 1 + 0.12 * Math.sin(i * 2.2)]); }
  const spots = mob.map(([s, off, t, z]) => ({ at: beside(road, s, off)[0], t, z })).filter(({ at }) => at[1] > 0.1 && at[1] < 5 && road.frames.every((f) => Math.hypot(f.pos.x - at[0], f.pos.z - at[2]) > 12.5) && FLOCK.every((q) => Math.hypot(q[0] - at[0], q[2] - at[2]) > 10) && Math.hypot(at[0] - POND.at[0], at[2] - POND.at[1]) > POND.r + 3);
  for (let g = 0; g < 3; g++) k.mover(`mob${g}`, { solid: false, motion: (t, p, _q, c) => { p.set(0, -1.12 * (1 - F.ease(1 + g, 3 + g, c.finalT)) + 0.03 * Math.sin(t * 1.6 + g * 2), 0); }, build: () => { spots.forEach((q, i) => { if (i % 3 === g) k.place('sheep', { at: q.at, rot: q.t, scale: q.z }); }); } });
  // straw men, all alike
  for (const [s, o, t] of [[52, 14.4, -80], [98, -15.4, 80], [128, 14.6, -100], [180, -14.4, 60]] as const) put('straw man', s, o, back ? Math.sign(t) * 45 : t, 1.15);
  for (const [s, o, t] of [[30, 15, 20], [34, 19, 70], [108, -19, 30], [146, -17, 100], [150, -20.4, 60], [192, -16, 40]] as const) put('bale', s, o, t, 1);
  const open = (x: number, z: number): boolean => toFlock(x, z) > 8; railing(k, road, 24, 74, -10.8, open); railing(k, road, 84, 100, -10.8); railing(k, road, 110, 152, -10.8); railing(k, road, 164, 206, -10.8, open); railing(k, road, 56, 100, 10.8); railing(k, road, 110, 128, 10.8);
  const [q, y] = beside(road, 71, 12.4); k.group({ at: q, rot: y + 180 }, () => { k.cyl(0.24, 5, flat('#8a6248', [0, -0.6, 0], { sides: 7 })); k.sign({ at: [0, 3.6, 0.3], size: [5.4, 2.1], text: 'FOG AHEAD\n(ALSO BEHIND)', fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52', double: true }); });
  N.meadow(k, [46, 0, 104], { w: 150, d: 130, n: 620, mix: ['grass', 'grass', 'daisy', 'grass', 'poppy', 'clover'], scale: 0.3, height: ground, keep: (x, z) => ground(x, z) < 4 && ground(x, z) > 0.4 && road.frames.every((f, i) => i % 3 > 0 || Math.hypot(f.pos.x - x, f.pos.z - z) > W + 0.9) && FLOCK.every((f) => Math.hypot(f[0] - x, f[2] - z) > 9) });
}
