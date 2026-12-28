// BACKYARD BURROW: what goes on at the ants'. Everybody is busy, everybody is polite, and everything has once been part of a picnic.
// On the last lap the lava rises and they move out: along the race's own road, in the same direction, queen first.
import { Quaternion, Vector3 } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { ant, antAt, crystals } from './burrow_folk.ts';
import { HOT, flat, gloss } from './burrow_look.ts';
import { BRIDGE, LAKE, NURSERY, NURSERY_HALL, PANTRY, PANTRY_HALL, SHAFT, TUBE } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';
import { boost } from './garden.ts';
import { notice, toadstool } from './garden_things.ts';

type Load = Parameters<typeof antAt>[1];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), q0 = new Quaternion();
/**
 * A column of ants along a lane, `right` of its middle. Each mover is a handful of them on a stretch short enough to be straight; they walk on by one gap and start again where the one in front of them has been,
 * so all of them have to be carrying the same thing in turns of `loads.length`.
 */
function column(k: TrackKit, name: string, L: Lane, o: { from: number; to: number; right: number; gap?: number; speed?: number; loads: Load[]; back?: boolean; scale?: number; when?: 'before' | 'last' }): void {
  const gap = o.gap ?? 5, v = o.speed ?? 6, turn = o.loads.length, n = Math.floor((o.to - o.from) / gap), per = gap * turn, each = turn; for (let g = 0; g * each < n; g++) {
    const a = o.from + g * per, mid = a + per / 2; if (a + per > o.to + 1) break;
    k.mover(`${name} ${g}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { if (o.when && (c.finalT >= 0) !== (o.when === 'last')) { p.set(0, -400, 0); return; } const s = mid + (o.back ? -1 : 1) * mod(t * v, per) - (o.back ? -per / 2 : per / 2), w = L.off(s, o.right, -0.05); p.set(w[0], w[1] + 0.09 * Math.abs(Math.sin(t * 13 + g)), w[2]); q.setFromAxisAngle(UP, (L.yaw(s) + (o.back ? 180 : 0)) * RAD).multiply(q0.setFromAxisAngle(FWD, 0.05 * Math.sin(t * 13 + g))); },
      build: () => { for (let i = 0; i < each; i++) k.group({ at: [0, 0, (i - (each - 1) / 2) * gap] }, () => antAt(k, o.loads[i], [0, 0, 0], 0, o.scale ?? 1)); } });
  }
}
const FWD = new Vector3(0, 0, 1);

/** Eggs in heaps, each heap tucked in. Whoever leaps into one leaves it again at once. */
function eggs(k: TrackKit, at: V3, n: number, seed: number): void {
  k.group({ at, rot: seed * 50 }, () => { k.lathe([[4.6, -0.3], [4.3, 0.7], [3.4, 0.5], [0, 0.4]], { mat: 'nestfloor', sides: 14 }); for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, r = i ? 2.4 : 0; k.ball(1.35, { mat: 'egg', at: [Math.cos(a) * r, 1.5 + (i ? 0 : 1.2), Math.sin(a) * r], scale: [1, 1.32, 1], rot: [12 * Math.sin(a), 0, 14 * Math.cos(a)], seg: 12 }); } });
  k.group({ at, rot: seed * 50 }, () => k.deco(() => k.torus(3.9, 0.6, { ...flat(['#ff9fb2', '#8fd0e8', '#ffd23f'][seed % 3], [0, 0.7, 0]), seg: 18, sides: 6 })));
}
/** `back`: for whoever comes through the other way. The signs are left out, since their backs are all he would see. */
export function nurseryLife(k: TrackKit, back = false): void {
  const H = NURSERY_HALL, f = H.y - 0.3; for (const [x, z, n, s] of [[92, 106, 5, 0], [105, 101, 6, 1], [118, 106, 5, 2], [130, 98, 6, 3], [97, 148, 6, 4], [112, 151, 5, 5], [127, 150, 6, 6], [141, 145, 6, 7], [155, 138, 5, 8], [166, 125, 6, 9], [168, 110, 5, 10], [139, 104, 4, 11]]) eggs(k, [x, f + 0.4, z], n, s);
  // the geyser goes by behind the wall: they have cut a window into it and hung the washing in front
  const w: V3 = [84.5, f + 7, 101]; k.group({ at: w, rot: Math.atan2(118 - SHAFT.x, 118 - SHAFT.z) / RAD }, () => { k.deco(() => { k.torus(5.4, 0.9, { mat: 'fossil', at: [0, 0, 0], rot: [90, 0, 0], seg: 22, sides: 7 }); k.cyl(5.2, 0.2, { ...flat(HOT), mat: 'nightlight', rot: [90, 0, 0], sides: 22 }); for (const a of [0, 90]) k.box(0.5, 10.4, 0.4, { mat: 'fossil', at: [a ? 5.2 : 0, a ? 0 : -5.2, 0.2], rot: [0, 0, a] }); }); }); k.light([92, f + 8, 108], '#ff9a4a', { intensity: 1.5, radius: 34, flicker: 'candle' });
  // night lights on strings, and a mobile that goes round over the cradles
  k.prop('nightlamp', () => { k.cyl(0.06, 5, { ...flat('#7a4a34', [0, 1, 0]), sides: 3 }); k.ball(1.1, { mat: 'nightlight', seg: 10 }); k.cone(1.4, 0.9, { ...flat('#7a3040', [0, 0.5, 0]), sides: 10 }); }, { shadow: false }); for (const [x, y, z] of [[104, 17, 118], [121, 19, 113], [138, 17, 130], [112, 18, 142], [158, 16, 118]]) { k.place('nightlamp', { at: [x, f + y, z], solid: false }); k.light([x, f + y - 1, z], '#ffd98a', { intensity: 1, radius: 26 }); }
  k.mover('mobile', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(128, f + 23, 122); q.setFromAxisAngle(UP, t * 0.5); }, build: () => { k.box(17, 0.3, 0.3, flat('#7a4a34')); k.box(0.3, 0.3, 17, flat('#7a4a34')); (['#ff9fb2', '#8fce58', '#ffd23f', '#8fd0e8'] as Hex[]).forEach((c, i) => { const a = i * 90 * RAD, x = Math.sin(a) * 8.2, z = Math.cos(a) * 8.2; k.cyl(0.05, 5, { ...flat('#7a4a34', [x, -5, z]), sides: 3 }); ant(k, { at: [x, -7, z], rot: i * 90 + 90, scale: 1.3, tint: c }); }); } });
  // the night shift: watering, tucking in, reading aloud
  for (const [x, z, r, l] of [[99, 110, 60, 'egg'], [124, 109, -40, 'none'], [135, 107, 150, 'egg'], [104, 144, 200, 'none'], [120, 146, 160, 'egg'], [148, 137, 230, 'none'], [161, 131, 250, 'egg'], [162, 104, 300, 'none']] as [number, number, number, Load][]) antAt(k, l, [x, f + 0.2, z], r, 1.35);
  k.group({ at: [111, f + 0.3, 109.6], rot: 20 }, () => { antAt(k, 'none', [0, 0, 0], 0, 1.5); k.deco(() => { for (const s of [-1, 1]) k.box(1.3, 1.7, 0.14, { ...flat('#c8412f', [s * 0.64, 1.6, 2.5]), rot: [-20, s * 24, 0] }); }); }); k.sign({ at: [111.8, f + 5.6, 111.6], rot: [0, 20, 0], size: [9.6, 1.8], text: '...and then it rained.', font: 'hand', fg: '#6e2c34', bg: '#fff6df', border: '#c98f5a' });
  if (!back) { notice(k, { at: NURSERY.off(4, -13.4, 0), rot: NURSERY.yaw(4) + 160, w: 8.6, posts: 2, tilt: 2, lines: [['NURSERY', 1.6], ['40 000 asleep. tiptoe!', 1]] }); notice(k, { at: NURSERY.off(20, 11.6, 0), rot: NURSERY.yaw(20) + 196, w: 6.6, posts: 2, tilt: -3, lines: [['KEEP', 1.5], ['RIGHT', 1.6]] }); notice(k, { at: NURSERY.off(60, 11.4, 0), rot: NURSERY.yaw(60) + 190, w: 7.4, posts: 1.8, tilt: 3, lines: [['TUBE', 1.8], ['mind the ceiling', 1]] }); }
  bunks(k);
  column(k, 'ants out', NURSERY, { from: 2, to: back ? 81 : 96, right: back ? 12 : 10.9, loads: ['crumb', 'leaf', 'none'], when: back ? undefined : 'before' }); column(k, 'ants in', NURSERY, { from: 4, to: 94, right: -10.6, loads: ['egg', 'none', 'sugar'], back: true, when: back ? undefined : 'before' });
}

/** Those who have been carrying things all night. Fifteen beds, and somebody in every one of them. */
function bunks(k: TrackKit): void {
  const quilts: Hex[] = ['#8fd0e8', '#ff9fb2', '#ffd23f', '#8fce58', '#c9a0e8']; k.group({ at: [174, NURSERY_HALL.y - 0.3, 119], rot: -98 }, () => {
    for (let i = 0; i < 15; i++) { const x = ((i % 5) - 2) * 7.4, y = 4.4 + Math.floor(i / 5) * 5.4; antAt(k, 'none', [x - 0.6, y + 0.35, 0], 90, 1.3); k.deco(() => { k.box(6.8, 0.4, 3.6, { mat: 'beamwood', at: [x, y, 0] }); k.ball(1, { ...flat(quilts[(i * 2) % 5], [x - 1.4, y + 0.5, 0.1], { scale: [2.4, 1.75, 1.8] }), part: 0.5, seg: 9 }); k.ball(1, { ...flat('#fff6e6', [x + 1.9, y + 0.6, 0], { scale: [0.9, 0.45, 1.3] }), seg: 7 }); }); }
    k.deco(() => { for (let i = 0; i < 6; i++) k.box(0.5, 18.6, 0.5, { mat: 'beamwood', at: [(i - 2.5) * 7.4, 0, 1.7] }); }); for (const [x, y, s] of [[-13, 18.6, 1.4], [-11.4, 20.4, 1.9], [9, 19, 1.5], [10.8, 20.8, 2]]) k.sign({ at: [x, y, 1], size: [s, s], text: 'z', font: 'hand', fg: '#fff6e6' }); notice(k, { at: [0, 18.2, 2], w: 13, lines: [['DAY SHIFT', 1.7], ['back at dusk. mind the eggs', 0.95]], tilt: -2 });
  });
}
/** Ants do not care which way is down. A column of them goes round the tube in a long screw, and there are signs for those who do. */
export function tubeLife(k: TrackKit, P: Pipe, back = false): void {
  for (let i = 0; i < 9; i++) { const V = 9, load: Load = (['leaf', 'crumb', 'none'] as Load[])[i % 3]; k.mover(`tube ant ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const s = mod((back ? -1 : 1) * t * V + (i * P.length) / 9, P.length), w = P.at(s, 96 + Math.sin(s * 0.03) * 12, 0); p.set(...w.at); q.copy(turn(w.up)); }, build: () => antAt(k, load, [0, 0, 0], back ? 0 : 180, 1.15) }); }
  const say = (s: number, deg: number, text: string, w: number): void => { const a = P.at(s, deg, 0.15); k.group({ at: a.at, rot: a.rot }, () => k.sign({ at: [0, 0, 0], rot: [-90, back ? 0 : 180, 0], size: [w, 2.4], text, font: 'display', fg: '#a5432f' })); }; say(20, -62, 'THIS WAY UP', 12); say(38, -150, 'SO IS THIS', 11); say(60, 62, 'UP IS A FEELING', 14); say(84, 178, 'HELLO', 7);
  // two boards that lead into it: who takes the bend too wide slides along them, and in
  for (const s of [-1, 1]) k.box(1, 3.6, 16, { mat: 'fossil', at: back ? [TUBE.b[0] + s * 10.4, TUBE.b[1] - TUBE.r - 0.4, TUBE.b[2] - 6.4] : [TUBE.a[0] + s * 10.4, TUBE.a[1] - TUBE.r - 0.4, TUBE.a[2] + 6.4], rot: s * (back ? -18 : 18) });
  for (const s of [12, 50, 90]) k.light(P.at(s, 180, 4).at, '#ffd98a', { intensity: 1, radius: 22 }); k.deco(() => { for (const [z, y] of [[TUBE.a[2] - 0.6, TUBE.a[1]], [TUBE.b[2] + 0.6, TUBE.b[1]]]) k.torus(TUBE.r + 0.3, 0.7, { mat: 'fossil', at: [TUBE.a[0], y, z], rot: [90, 0, 0], seg: 34, sides: 7 }); });
}
const M = new Vector3(), Qt = new Quaternion();
/** Standing on `up` and looking along -z, which is the way the tube goes. */
function turn(up: V3): Quaternion { M.set(...up); return Qt.setFromUnitVectors(UP, M); }

/** Ninety summers of picnics, sorted by date. */
export function larder(k: TrackKit, back = false): void {
  const [mx, mz] = back ? [0, 0] : [36, 5], /* the front's awning would hide the queen: there she and the heap have changed places */ H = PANTRY_HALL, f = H.y - 0.3, cube = (x: number, y: number, z: number, r = 0, s = 3.2): void => { k.place('sugarcube', { at: [x, f + y, z], rot: r, scale: s / 3.2 }); }; k.prop('sugarcube', () => { k.box(3.2, 3.2, 3.2, { mat: 'lump' }); });
  // the pyramid. The ant on top of it has been told to stop
  k.group({ at: [160, 0, -46], rot: 24 }, () => { for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) for (let j = 0; j < 4 - l; j++) if (l === 0 || i === 0 || j === 0 || i === 3 - l || j === 3 - l) cube((i - (3 - l) / 2) * 3.4, l * 3.2, (j - (3 - l) / 2) * 3.4, ((i * 7 + j * 5 + l) % 5) * 2 - 4); antAt(k, 'sugar', [0, f + 12.8, 0], 200, 1.4); });
  for (const [x, z, r] of [[136 + mx, -14 + mz, 20], [140 + mx, -11.4 + mz, 50], [133 + mx, -10.6 + mz, 70], [128, -57, 10], [110, -55, 30]]) cube(x, 0, z, r); cube(136.4 + mx, 3.2, -12.8 + mz, 40);
  k.ball(1, { mat: 'sugarheap', at: [137 + mx, f - 0.4, -13 + mz], scale: [9, 2.2, 7.6], part: 0.5, seg: 16, surf: 'rough' }); k.ball(1, { mat: 'sugarheap', at: [161, f - 0.4, -46], scale: [13, 1.8, 11], part: 0.5, seg: 18, surf: 'rough' });
  k.deco(() => {
    // a jam jar with something still in it, a strawberry, half a sandwich, cake
    k.group({ at: [118, f, -56.6], rot: 14 }, () => { k.lathe([[4, 0], [4.4, 0.8], [4.4, 7], [3.7, 8.2], [3.7, 9.2]], { ...gloss('#e0405a'), sides: 18 }); k.cyl(4, 1.4, { ...flat('#ffd23f', [0, 9, 0]), sides: 18 }); k.box(5.6, 4, 0.2, { ...flat('#fff6df', [0, 2, 4.35]) }); k.sign({ at: [0, 4, 4.55], size: [5.2, 3.4], text: 'JAM 1987', font: 'hand', fg: '#a5432f' }); });
    k.group({ at: [106, f, -57], rot: 30 }, () => { k.lathe([[0, 0], [2.2, 1.4], [3.2, 3.4], [2.8, 5.2], [0, 6]], { ...gloss('#e8475a'), sides: 14 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1.6 + (i % 5) * 0.75, r = 1.55 + y * 0.42; k.ball(0.17, { ...flat('#ffe08a', [Math.sin(a) * r, y, Math.cos(a) * r]), seg: 4 }); } for (let i = 0; i < 6; i++) k.cone(0.7, 2.4, { ...flat('#6fae4a', [0, 5.9, 0], { rot: [78, i * 60, 0], scale: [1, 1, 0.3] }), sides: 4 }); });
    k.group({ at: [122, f, -13], rot: -28 }, () => { for (const [y, c, h, w] of [[0, '#f0cf9a', 1.6, 12], [1.6, '#8fce58', 0.4, 12.8], [2, '#ffc0b0', 0.7, 12.2], [2.7, '#ffd23f', 0.4, 12.6], [3.1, '#f0cf9a', 1.6, 12]] as [number, Hex, number, number][]) k.group({ at: [0, y, 0], scale: [w / 12, 1, w / 12] }, () => k.extrude([[-6, 0], [6, 0], [6, 8]], h, flat(c, [0, h / 2, 0], { rot: [90, 0, 0] }))); });
    k.group({ at: [150, f, -60], rot: 8 }, () => { for (const [y, c, h] of [[0, '#e0a868', 2], [2, '#fff6ea', 0.8], [2.8, '#e0a868', 2], [4.8, '#ff9fb2', 1]] as [number, Hex, number][]) k.group({ at: [0, y, 0] }, () => k.extrude([[-5, 0], [5, 0], [0, 11]], h, flat(c, [0, h / 2, 0], { rot: [90, 0, 0] }))); k.ball(1.2, { ...gloss('#e0304a', [0, 6.6, -2]), seg: 10 }); k.cyl(0.35, 3, { ...flat('#8fd0e8', [0, 5.8, -6]), sides: 7 }); });
    // the good cloth, pinned to the wall
    k.cloth([176, f + 17, -44], [176, f + 17, -20], [174, f + 1, -22], [174, f + 1, -42], { mat: 'picnic', folds: 5, wave: 0.7, sag: 0.8, seg: 14 });
  });
  for (const [x, z, y] of [[124, -28, 19], [146, -36, 18], back ? [152, -14, 17] : [130, -7, 17], [108, -44, 18]]) { k.place('nightlamp', { at: [x, f + y, z], solid: false }); k.light([x, f + y - 1, z], '#ffe6b0', { intensity: 1.05, radius: 28 }); }
  for (const [x, z, r, l] of [[back ? 133 : 124, -18, 200, 'sugar'], [back ? 127 : 146, back ? -14 : -4, 120, 'none'], [151, -45, 90, 'sugar'], [155, -54, 40, 'none'], [113.4, -53.8, 190, 'crumb'], [124, -53, 170, 'none'], [140, -52, 210, 'crumb']] as [number, number, number, Load][]) antAt(k, l, [x, f + 0.3, z], r, 1.35);
  if (!back) { notice(k, { at: PANTRY.off(7, -12.6, 0), rot: PANTRY.yaw(7) + 164, w: 7.6, posts: 2, tilt: 2, lines: [['PANTRY', 1.6], ['take one (1) each', 0.95]] }); notice(k, { at: PANTRY.off(46, -11.6, 0), rot: PANTRY.yaw(46) + 158, w: 7.6, posts: 1.8, tilt: -4, lines: [['CAUTION', 1.3], ['sweet', 1.3]] }); notice(k, { at: PANTRY.off(82, 9.8, 0), rot: PANTRY.yaw(82) + 194, w: 7, posts: 1.8, tilt: 3, lines: [['EDGE', 1.6], ['of our map', 1]] }); }
  column(k, 'pantry in', PANTRY, { from: 8, to: 84, right: back ? 10.6 : 11.8, loads: ['sugar', 'crumb', 'leaf'], back: true, when: back ? undefined : 'before' });
  throne(k, back);
}
/** Her Majesty. She has a sweet tooth, and she is not used to being passed on the inside. */
function queen(k: TrackKit): void { ant(k, { at: [0, 0, 0], scale: 2.6, tint: '#c04a6a' }); k.deco(() => { k.ball(2.1, { ...gloss('#c04a6a', [0, 2.6, -4.6], { scale: [1, 0.95, 1.6] }), seg: 14 }); for (const z of [-3, -4.6, -6.2]) k.torus(1.95, 0.2, { ...flat('#ffd9a0', [0, 2.6, z], { rot: [90, 0, 0] }), seg: 14, sides: 4 }); k.lathe([[0.75, 0], [0.8, 0.5], [0.95, 0.9]], { ...gloss('#ffd23f', [0, 3.95, 2.5]), sides: 10 }); for (let i = 0; i < 5; i++) { const a = i * 72 * RAD; k.cone(0.2, 0.7, { ...gloss('#ffd23f', [Math.sin(a) * 0.86, 4.75, 2.5 + Math.cos(a) * 0.86]), sides: 4 }); } }); }
function throne(k: TrackKit, stays = false): void {
  const f = PANTRY_HALL.y - 0.3, at: V3 = stays ? [172, f, -8] : [134, f, -13], board: V3 = stays ? [163, f, -4] : [137.6, f + 0.9, -15.6]; k.lathe([[7, -0.4], [6.4, 1.4], [5.6, 2], [0, 2]], { mat: 'lump', at, sides: 18 }); k.deco(() => { k.torus(6.6, 0.4, { ...gloss('#ffd23f', [at[0], f + 0.9, at[2]]), seg: 22, sides: 5 }); }); notice(k, { at: board, rot: stays ? 238 : 52, w: 7, posts: 1.6, tilt: -2, lines: [['HER MAJESTY', 1.1], ['is having a little something', 0.75]] });
  k.mover('queen at home', { solid: false, motion: (t, p, q, c) => { p.set(at[0], c.finalT >= 0 && !stays ? -400 : f + 2 + 0.12 * Math.sin(t * 2), at[2]); q.setFromAxisAngle(UP, ((stays ? 232 : 62) + 8 * Math.sin(t * 0.7)) * RAD); }, build: () => queen(k) });
}

/** The way out, on the last lap: down the middle of the road, high enough up for a cat to run through underneath. Six carry her, everybody else carries a suitcase. */
export function evacuation(k: TrackKit, road: { at(s: number): { p: V3; yaw: number }; len: number }): void {
  k.mover('litter', { solid: false, motion: (t, p, q, c) => { if (c.finalT < 0) { p.set(0, -400, 0); return; } const s = Math.min(road.len - 1, 4 + c.finalT * 17), w = road.at(s); p.set(w.p[0], w.p[1] + 0.16 * Math.abs(Math.sin(t * 11)), w.p[2]); q.setFromAxisAngle(UP, w.yaw * RAD); }, build: () => {
    for (const x of [-4.4, 4.4]) for (const z of [-5, 0, 5]) { ant(k, { at: [x, 0, z], scale: 1.6 }); k.deco(() => k.cyl(0.24, 2.6, { ...gloss('#ffd23f', [x, 2.6, z]), sides: 6 })); } k.deco(() => { for (const x of [-4.4, 4.4]) k.box(0.6, 0.5, 15, { ...gloss('#ffd23f', [x, 5.2, 0]) }); k.box(9.1, 0.5, 9, { ...flat('#c8412f', [0, 5.62, -0.6]) }); for (const x of [-3.9, 3.9]) for (const z of [-4.4, 3.2]) k.cyl(0.2, 7, { ...gloss('#ffd23f', [x, 6, z]), sides: 6 }); k.cone(7.4, 3.4, { ...flat('#c8412f', [0, 13, -0.6]), sides: 4, rot: [0, 45, 0] }); }); k.group({ at: [0, 6.1, 0], scale: 0.86 }, () => queen(k)); k.sign({ at: [0, 12.2, -5.4], rot: [0, 180, 0], size: [8.4, 1.7], text: 'MOVING HOUSE', font: 'hand', fg: '#6e2c34', bg: '#fff6df', border: '#c98f5a' });
  } });
  column(k, 'flight a', NURSERY, { from: 2, to: 96, right: 10.7, speed: 13, loads: ['case', 'egg', 'case'], when: 'last' }); column(k, 'flight b', NURSERY, { from: 4, to: 96, right: -10.4, speed: 13, loads: ['egg', 'case', 'leaf'], when: 'last' });
  column(k, 'flight c', PANTRY, { from: 6, to: 84, right: 11.8, speed: 13, loads: ['case', 'sugar', 'egg'], when: 'last' }); column(k, 'flight d', PANTRY, { from: 30, to: 84, right: -10.4, speed: 13, loads: ['sugar', 'case', 'egg'], when: 'last' });
}
/** A quarter of a minute into the last lap there is a bridge where the crust was: ice lolly sticks from the pantry on piers of sugar, and at every pier somebody who hopes that sugar does not melt. */
export function bridge(k: TrackKit): void {
  k.mover('bridge', { castShadow: false, motion: (t, p, q, c) => { p.set(0, c.finalT < 0 ? -400 : -16 * (1 - ease(7, 11, c.finalT)) + 0.06 * Math.sin(t * 3), 0); q.identity(); }, build: () => {
    k.road(BRIDGE.way(0, BRIDGE.len, 6), { mat: 'trestle', side: 'beamwood', thick: 0.7, step: 2 }); boost(k, BRIDGE.way(16, 25, 3), 2.4); boost(k, BRIDGE.way(58, 67, 3), 2.4); k.deco(() => { for (let s = 3; s < BRIDGE.len; s += 3.6) for (const e of [-1, 1]) k.ball(BRIDGE.at(s).w * 0.24, { ...flat(s % 7 < 3.6 ? '#ffb0b8' : '#ffe08a', BRIDGE.off(s, e * BRIDGE.at(s).w, -0.42), { scale: [1, 0.3, 1.5] }), seg: 8 }); });
    for (let s = 21; s < BRIDGE.len - 14; s += 13) { const r = BRIDGE.yaw(s); for (let i = 0; i < 3; i++) k.box(3.4 - (i % 2) * 0.3, 3, 3.4, { mat: 'lump', at: BRIDGE.off(s, (i % 2) * 0.4, -3.7 - i * 3), rot: r + i * 11, solid: false }); for (const e of [-1, 1]) k.group({ at: BRIDGE.off(s + 4 * e, e * (BRIDGE.at(s).w + 1.1), -0.5), rot: r + 180 + e * 40 }, () => ant(k, { at: [0, 0, 0], scale: 1.2, load: s % 2 ? 'case' : 'none' })); }
  } });
  const a = LAKE.off(27, 10.6, -0.4); k.mover('bridge sign', { solid: false, motion: (_t, p, q, c) => { p.set(a[0], c.finalT < 0 ? -400 : a[1] - 12 * (1 - ease(6, 9, c.finalT)), a[2]); q.setFromAxisAngle(UP, (LAKE.yaw(27) + 196) * RAD); }, build: () => notice(k, { at: [0, 0, 0], w: 8, posts: 2, tilt: 3, lines: [['BRIDGE', 1.6], ['hold your tail', 0.9]] }) });
}
/** What grows between the cracks. */
export function sprouts(k: TrackKit): void { const f = NURSERY_HALL.y - 0.2; for (const [x, z, s, c] of [[88, 140, 1.5, '#e0705a'], [91, 143, 1, '#e0a05a'], [172, 134, 1.6, '#e0705a'], [150, 151, 1.2, '#e0a05a']] as [number, number, number, Hex][]) toadstool(k, { at: [x, f, z], scale: s, cap: c }); crystals(k, { at: [103, PANTRY_HALL.y - 0.4, -58], scale: 1.3, n: 5, seed: 2 }); }
