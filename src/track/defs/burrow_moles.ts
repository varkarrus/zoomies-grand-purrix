// BACKYARD BURROW: how things are run at Mole & Sons, purveyors of catnip ore since the time of great-grandmother Mole. Timber, lamps, a net, and seven signs about safety.
// Further down, where the ore runs out and the lava begins, the family has its barbecue.
import { Quaternion, Vector3 } from 'three';
import { clamp01, mod, smooth } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { crystals, lantern, mole } from './burrow_folk.ts';
import { HOT, flat, gloss } from './burrow_look.ts';
import { CARTS, CAVERN, CRUST, ISLE, LAKE, LAVA, NET, POST, SEAM, SHAFT, TRESTLE } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';
import { level } from './burrow_lava.ts';
import { DOOR } from './burrow_shaft.ts';
import { skin } from './burrow_rock.ts';
import { notice } from './garden_things.ts';

const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);
const stick = (k: TrackKit, a: V3, b: V3, r = 0.5, mat = 'beamwood'): void => { k.tube([a, b], r, { mat, sides: 4, straight: true }); };
/** Two legs with a wide stance, and crosses between them, from `top` down into the lava. `yaw` = the way the road on it goes. */
function pier(k: TrackKit, top: V3, yaw: number, half: number, foot = LAVA - 2): void {
  const s = Math.sin(yaw * RAD), c = Math.cos(yaw * RAD), at = (side: number, y: number): V3 => { const w = side * (half + (top[1] - y) * 0.13); return [top[0] - c * w, y, top[2] + s * w]; }; for (const q of [-1, 1]) stick(k, at(q, top[1]), at(q, foot), 0.75); stick(k, at(-1.1, top[1] - 0.4), at(1.1, top[1] - 0.4), 0.6);
  for (let y = top[1] - 1; y - 12 > foot; y -= 13) { stick(k, at(-1, y - 13), at(1, y - 13), 0.42); stick(k, at(-1, y), at(1, y - 13), 0.34); }
}
/** Lamps, crystals and rock that hangs down: whatever there are many of. */
export function minersProps(k: TrackKit): void {
  k.prop('ore', () => crystals(k, { at: [0, 0, 0], n: 7, seed: 0.7 }), { shadow: false }); k.prop('ore thin', () => crystals(k, { at: [0, 0, 0], n: 4, seed: 2.1 }), { shadow: false }); k.prop('lamp', () => lantern(k, { at: [0, 0, 0] }), { shadow: false }); k.prop('dripstone', () => { k.lathe([[0, -9], [0.5, -7], [0.8, -4.4], [1.5, -2], [2.4, 0]], { mat: 'rockface', sides: 7 }); }, { shadow: false });
  k.prop('basalt', () => { k.cyl(1.9, 12, { mat: 'crust', sides: 6 }); }); k.prop('lamp post', () => { k.cyl(0.22, 4.6, { mat: 'beamwood', sides: 5 }); lantern(k, { at: [0, 4.5, 0] }); });
}
const lampAt = (k: TrackKit, L: Lane, s: number, right: number, up: number, lit = true, power = 1.15, radius = 26): void => { k.place('lamp', { at: L.off(s, right, up), rot: L.yaw(s) + (right > 0 ? 0 : 180), scale: 1.5, solid: false }); if (lit) k.light(L.off(s, right * 0.86, up - 1), '#ffc06a', { intensity: power, radius, flicker: 'candle' }); };

/** `back`: for whoever comes over the trestle the other way: the firm's name hangs at the other end, and he brings his own signs. */
export function hallOfOre(k: TrackKit, back = false): void {
  const { x0, x1, z0, z1, top } = CAVERN; k.deco(() => {
    for (let s = 8; s < TRESTLE.len; s += 16.5) pier(k, TRESTLE.off(s, 0, -1.1), TRESTLE.yaw(s), 7.6); for (let x = 68; x > -88; x -= 26) pier(k, [x, CARTS.y - 4.3, CARTS.z], 90, 2.4);
    for (const q of [-1, 1]) stick(k, [78, CARTS.y - 4.1, CARTS.z + q * 1.9], [-90, CARTS.y - 4.1, CARTS.z + q * 1.9], 0.3, 'iron'); for (let x = 76; x > -88; x -= 7) k.box(0.9, 0.35, 5.4, { mat: 'beamwood', at: [x, CARTS.y - 4.7, CARTS.z] });
    // posts and rope at the edge of the road. The rope has gone on one side: that is where the carts are
    for (let s = 6; s < TRESTLE.len; s += 11) stick(k, TRESTLE.off(s, -8.9, -0.6), TRESTLE.off(s, -8.9, 2.4), 0.24);
  });
  for (const s of [14, 44, 74, 104, 134]) { k.place('lamp post', { at: TRESTLE.off(s, -9.2, 0), rot: TRESTLE.yaw(s) + 180, solid: false }); k.light(TRESTLE.off(s, -8, 3.4), '#ffc06a', { intensity: 1.15, radius: 25, flicker: 'candle' }); }
  // ore wherever it is wanted, and some where it is not
  const wall: [number, number, number, V3, number][] = []; for (let i = 0; i < 15; i++) wall.push([x1 - 24 - i * 11, -36 - ((i * 37) % 60), z0 + 1.5, [62, 0, (i % 3) * 12 - 12], 1.5 + (i % 4) * 0.5]); for (let i = 0; i < 12; i++) wall.push([x1 - 38 - i * 10, -58 - ((i * 29) % 50), z1 - 1.5, [-62, 0, (i % 3) * 12 - 12], 1.5 + (i % 3) * 0.6]); for (let i = 0; i < 7; i++) wall.push([x0 + 2, -44 - ((i * 23) % 56), -56 + i * 11, [0, 0, -64], 1.6 + (i % 3) * 0.6]);
  for (const [x, y, z, rot, s] of wall) k.place(x % 2 ? 'ore' : 'ore thin', { at: [x, y, z], rot, scale: s, solid: false }); for (const p of [[20, -58, -60], [-30, -72, -62], [-60, -60, 80], [10, -84, 88]] as V3[]) k.light(p, '#7dff9a', { intensity: 1.1, radius: 34 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i * 41) % 62; k.place('dripstone', { at: [-6 + Math.sin(a) * r * 1.08, top + 0.5 - (r / 76) ** 2 * 7, 14 + Math.cos(a) * r * 0.9], rot: i * 40, scale: 0.8 + ((i * 7) % 5) * 0.32, solid: false }); }
  // the firm's name, where nobody who jumps can miss it
  k.group(back ? { at: [50, -41, -49], rot: -62 } : { at: [-62, -47, -52], rot: 78 }, () => { k.deco(() => { k.box(46, 13, 1, { mat: 'trestle', at: [0, -6.5, 0] }); k.box(47.4, 0.9, 1.5, { mat: 'beamwood', at: [0, 6.2, 0] }); k.box(47.4, 0.9, 1.5, { mat: 'beamwood', at: [0, -7, 0] }); for (const s of [-1, 1]) { stick(k, [s * 18, 6, 0], [s * 15, 26, 0], 0.22, 'sisal'); k.group({ at: [s * (back ? 23 : 20), back ? -7 : -1, 0.7], rot: [84, 0, s * 8] }, () => crystals(k, { at: [0, 0, 0], n: 5, seed: 1.3 })); } }); k.sign({ at: [0, 1.6, 0.6], size: [36, 7.4], text: 'MOLE & SONS', font: 'display', fg: '#ffd98a', glow: 0.8 }); k.sign({ at: [0, -4, 0.6], size: [36, 3.2], text: 'CATNIP ORE. FRESH FROM THE ROCK', font: 'display', fg: '#a5ff9a', glow: 0.6 }); }); k.light(back ? [38, -45, -52] : [-52, -46, -46], '#ffd98a', { intensity: 1.3, radius: 34 });
  if (!back) notice(k, { at: TRESTLE.off(6, -11.6, -1), rot: 62, w: 7.4, posts: 2.4, tilt: 3, lines: [['TRESTLE', 1.4], ['tested on Saturday', 0.85]] }); if (!back) notice(k, { at: TRESTLE.off(66.5, -11.6, -1), rot: 74, w: 8.6, posts: 2.4, tilt: -3, lines: [['0', 2.1, '#a5432f'], ['days since a cat fell in', 0.8]] });
  mole(k, { at: TRESTLE.off(3, -7.2, 0), rot: 74, arm: 'up', tool: 'flag', vest: '#ff7a3c', scale: 1.25 }); mole(k, { at: TRESTLE.off(TRESTLE.len - 3, -9.6, 0), rot: 100, arm: 'out', vest: '#8fce58', scale: 1.2 }); if (!back) mole(k, { at: [POST.x + 14, POST.y0 + 0.6, -18.4], rot: 60, arm: 'up', vest: '#ff7a3c', scale: 1.1 }); netting(k, !back); oreman(k, back ? -1 : 1);
}
/** The net: a wall of rope right across the hall, so that nobody who falls off the trestle falls into the barbecue. It has a hole. Nobody says how it got there. */
function netting(k: TrackKit, sign: boolean): void {
  const { x0, x1, y0, y1 } = NET.hole, z = NET.z, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 1, ry = (y1 - y0) / 2 + 1; k.deco(() => {
    const L = CAVERN.x0 - 4, R = CAVERN.x1 + 4, bottom = LAVA - 1, top = CAVERN.top + 2; for (const [a, b, c, d] of [[x1, R, bottom, top], [L, x1, bottom, y0], [L, x1, y1, top]]) k.quad([a, c, z], [b, c, z], [b, d, z], [a, d, z], { mat: 'net' });
    k.tube(Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * 2 * Math.PI, w = 1 + 0.07 * Math.sin(a * 5 + 1); return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w, z]; }), 0.55, { mat: 'sisal', sides: 6, step: 3 }); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; k.tube([[cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z], [cx + Math.cos(a) * rx * 0.84, cy + Math.sin(a) * ry * 0.84 - 1.2, z + 0.8], [cx + Math.cos(a) * rx * 0.82, cy + Math.sin(a) * ry * 0.8 - 3, z + 0.6]], (u) => 0.2 - 0.08 * u, { mat: 'sisal', sides: 4, step: 1.6 }); }
  }); if (sign) notice(k, { at: [POST.x - 6, POST.top + 0.2, POST.z - 5.4], rot: 78, w: 7.6, posts: 1.4, tilt: 4, lines: [['SAFETY NET', 1.2], ['(mostly)', 1.1]] });
}
/** Somebody rides on the train all day and calls it work. */
function oreman(k: TrackKit, way: number): void { const { x0, n, gap, speed, y, z } = CARTS, L = n * gap; k.mover('ore man', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x0 - mod(5 * gap + way * speed * t, L), y - 0.2, z - 1.4); q.setFromAxisAngle(UP, 0.4 + 0.2 * Math.sin(t)); }, build: () => mole(k, { at: [0, 0, 0], arm: 'up', vest: '#ff7a3c', scale: 1.1 }) }); }

/** The bend: props every few steps, a seam of ore on the left for the picks, the vein on the right for whoever can run on walls. */
export function seamLife(k: TrackKit, back = false): void {
  k.deco(() => { for (let s = 14; s < 148; s += 15) { const wide = smooth(clamp01((s - 18) / 14)) * smooth(clamp01((136 - s) / 14)), w = 11 + 1.9 * wide, h = 12 + 3.6 * wide; for (const q of [-1, 1]) if (q < 0 || s < 28 || s > 124) stick(k, SEAM.off(s, q * w, -0.6), SEAM.off(s, q * (w - 0.7), h), 0.6); stick(k, SEAM.off(s, -w - 0.6, h), SEAM.off(s, w + 1.4, h), 0.65); stick(k, SEAM.off(s, -w + 0.2, h - 4), SEAM.off(s, -w + 4.4, h), 0.4); } });
  for (let i = 0; i < 17; i++) { const s = 18 + i * 7.4, up = 1 + ((i * 17) % 9); k.place(i % 3 ? 'ore thin' : 'ore', { at: SEAM.off(s, -12.6 - (i % 2), up), rot: [0, SEAM.yaw(s), 0], scale: 1.1 + (i % 4) * 0.4, solid: false }); } for (const s of [29, 59, 89, 119]) lampAt(k, SEAM, s, -10.6, 10); for (const s of [44, 74, 104]) k.light(SEAM.off(s, 8, 6), '#7dff9a', { intensity: 1.15, radius: 24 });
  for (const [s, r, a] of [[36, 26, 'pick'], [41, -20, 'pick'], [68, 30, 'pick'], [97, -10, 'pick']] as [number, number, 'pick'][]) mole(k, { at: SEAM.off(s, -10.6, 0), rot: SEAM.yaw(s) - 90 + r + 180, arm: 'up', tool: a, scale: 1.15, vest: s > 60 ? '#8fce58' : '#ff7a3c' });
  // the canary. Birds would not take the job. She goes ahead, and if she starts rolling about on the floor, the ore is good
  const c = SEAM.off(54, -9.9, 0.1); k.star('canary', 'sesame', { at: c, rot: SEAM.yaw(54) + 60, act: 'wiggle', scale: 1.5, motion: (t, p, q) => { const u = mod(t, 5.4), roll = 2 * Math.PI * (ease(0.8, 2.2, u) - ease(3.2, 4.6, u)); p.set(c[0], c[1] + 1.1 * Math.abs(Math.sin(roll / 2)), c[2]); q.setFromAxisAngle(UP, (SEAM.yaw(54) + 60) * RAD).multiply(qr.setFromAxisAngle(FWD, roll)); } }); notice(k, { at: SEAM.off(back ? 60 : 49, -11.4, 0), rot: SEAM.yaw(49) + (back ? 10 : 166), w: 6.4, posts: 1.6, tilt: -3, lines: [['CANARY', 1.4], ['on duty', 1]] });
  if (!back) { notice(k, { at: SEAM.off(4, -10.8, 0), rot: SEAM.yaw(4) + 168, w: 7.4, posts: 1.8, tilt: 3, lines: [['HARD HATS', 1.3], ['also for ears', 0.9]] }); notice(k, { at: SEAM.off(112, -11.2, 0), rot: SEAM.yaw(112) + 166, w: 7.6, posts: 1.8, tilt: -4, lines: [['DO NOT SNIFF', 1.1], ['THE WALLS', 1.2]] }); }
}
const FWD = new Vector3(0, 0, 1), qr = new Quaternion();

/** The lake: six-sided stones along the road, fire falling out of the walls, bubbles, and the family at lunch. */
export function lakeLife(k: TrackKit, back = false): void {
  const free = (x: number, z: number): boolean => !CRUST.some(([cx, , cz]) => Math.hypot(x - cx, z - cz) < 13) && ISLE.near(x, z).d > 15 && LAKE.near(x, z).d > 11.6 && Math.hypot(x - SHAFT.x, z - SHAFT.z) > 27;
  for (let i = 0; i < 60; i++) { const s = 6 + ((i * 2.45) % (LAKE.len - 26)), side = i % 2 ? 1 : -1, p = LAKE.off(s, side * (12 + ((i * 7) % 5) * 1.5), 0); if (!free(p[0], p[2])) continue; const h = 1.5 + ((i * 13) % 7) * 0.9 + ((i * 7) % 5) * 0.5; k.place('basalt', { at: [p[0], p[1] - 12 + h - 1.2, p[2]], rot: i * 20, scale: 0.8 + ((i * 3) % 4) * 0.12, solid: false }); }
  for (const [x, z, n] of [[-70, 92, 7], [70, 30, 8], [30, 20, 6], [-40, 20, 5], [62, -14, 6]] as [number, number, number][]) for (let i = 0; i < n; i++) { const a = i * 2.4, r = 2.4 * Math.sqrt(i); k.place('basalt', { at: [x + Math.sin(a) * r * 1.5, LAVA - 6 + ((i * 5) % 7) + (n - i) * 1.4, z + Math.cos(a) * r * 1.5], rot: 12, scale: 1.25, solid: false }); }
  // fire falling: out of the wall behind the lake, and out of the one beside the bend
  k.deco(() => { for (const [x, z, y, w, yaw] of [[79, 34, -52, 15, -90], [-30, 95, -78, 13, 180], [22, -65, -88, 14, 0]] as [number, number, number, number, number][]) k.group({ at: [x, LAVA, z], rot: yaw }, () => { const h = y - LAVA; k.add(skin([[0, 4.6], [h * 0.25, 3.8], [h * 0.5, 3.2], [h - 9, 2.7], [h - 4, 2], [h, 0], [h + 1, -5]].map(([up, out]) => Array.from({ length: 9 }, (_, i): V3 => { const u = i / 4 - 1; return [u * w * 0.5, up, out + 2.2 * (1 - u * u) + 0.5 * Math.sin(i * 2.1)]; }))), { mat: 'lavaflow' }); }); });
  for (const [p, r] of [[[74, -116, 34], 46], [[-30, -112, 88], 40], [[-10, -118, 30], 44], [[30, -119, 50], 36], [[-60, -112, 50], 38]] as [V3, number][]) k.light(p, HOT, { intensity: 1.6, radius: r, flicker: 'candle' });
  // bubbles: they rise, they grow, they go. Beside the road only, but close enough to make one's whiskers curl
  [[8, 11.6], [30, -12], [64, -11.4], [92, 12.2], [120, -12.6], [136, 12]].forEach(([s, r], i) => { const p = LAKE.off(s, r, 0), T = 2.6 + (i % 3) * 0.7; k.mover(`bubble ${i}`, { solid: false, castShadow: false, motion: (t, pos, q, c) => { const u = mod(t / T + i * 0.37, 1); pos.set(p[0], u > 0.86 ? -400 : level(t, c) - 3.4 + 3.6 * smooth(clamp01(u / 0.8)), p[2]); q.setFromAxisAngle(UP, i); }, build: () => k.ball(3.1, { mat: 'lavaflow', part: 0.55, seg: 14 }) }); });
  // lunch
  const B = ISLE.off(26, 9.6, 0.2); k.group({ at: B, rot: 120 }, () => { k.deco(() => { for (const s of [-1, 1]) { stick(k, [s * 2.4, 0, 0], [s * 2.4, 2.4, 0], 0.16, 'iron'); } stick(k, [-3, 2.3, 0], [3, 2.3, 0], 0.12, 'iron'); for (let i = 0; i < 4; i++) k.ball(0.42, { ...gloss('#d8603f', [-1.7 + i * 1.1, 2.3, 0], { scale: [1.15, 0.9, 0.9] }), seg: 7 }); k.ball(1, { mat: 'lavaflow', at: [0, 0, 0], scale: [2.4, 0.5, 1.5], part: 0.5, seg: 10, surf: 'rough' }); }); mole(k, { at: [-4.2, 0, 0.4], rot: 80, arm: 'up', tool: 'sausage', vest: '#fffaf0', hat: null, scale: 1.2 }); mole(k, { at: [4, 0, 0.8], rot: -70, arm: 'out', tool: 'sausage', scale: 1 }); mole(k, { at: [0.6, 0, -3.4], rot: 0, specs: true, scale: 0.8, vest: '#ff9fb2' }); });
  if (!back) { notice(k, { at: ISLE.off(40, 12.8, 0), rot: 140, w: 7, posts: 1.6, tilt: 3, lines: [['BARBECUE', 1.3], ['bring your own bun', 0.8]] }); notice(k, { at: LAKE.off(20, -10.4, -0.5), rot: LAKE.yaw(20) + 170, w: 7, posts: 2, tilt: -4, lines: [['NO', 1.5], ['SWIMMING', 1.3]] }); notice(k, { at: LAKE.off(66, 10.8, -0.5), rot: LAKE.yaw(66) + 192, w: 8, posts: 2, tilt: 4, lines: [['THE FLOOR', 1.2], ['IS LAVA', 1.7, '#d8431f']] }); notice(k, { at: LAKE.off(122, -10.6, -0.5), rot: LAKE.yaw(122) + 168, w: 8, posts: 2, tilt: -2, lines: [['LIFT', 1.8], ['next: any moment', 0.9]] });
  for (const [s, r, w] of [[20, -10.4, 1.9], [66, 10.8, 2], [122, -10.6, 2], [118, 10.8, 1.2]]) k.place('basalt', { at: LAKE.off(s, r, -12.45), rot: LAKE.yaw(s) + 30, scale: [w, 1, w], solid: false }); // what the signs and the liftmole stand on
  mole(k, { at: LAKE.off(118, 10.8, -0.45), rot: LAKE.yaw(118) + 206, arm: 'out', vest: '#ff7a3c', scale: 1.25 }); chimney(k); } parapet(k); bath(k);
}
/** Grandfather does not swim. He takes a bath, as the sign says nothing about baths. The tub drifts along the outside of the bend, where one looks when one is drifting oneself. */
function bath(k: TrackKit): void {
  const a = LAKE.off(82, -23, 0); k.mover('bath', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(a[0] + 5 * Math.sin(t * 0.23), level(t, c) - 0.4 + 0.25 * Math.sin(t * 1.3), a[2] + 2.4 * Math.sin(t * 0.31)); q.setFromAxisAngle(UP, (LAKE.yaw(82) + 150) * RAD + 0.35 * Math.sin(t * 0.4)).multiply(qr.setFromAxisAngle(FWD, 0.06 * Math.sin(t * 1.1))); }, build: () => k.group({ scale: 1.7 }, () => {
    k.deco(() => { k.lathe([[1.7, 0], [2.1, 0.8], [2.2, 2.2], [2.45, 2.3], [2.05, 2.35], [1.95, 1.9], [0, 1.9]], { ...gloss('#f2f0ff', [0, 0, 0], { scale: [1, 1, 1.5] }), sides: 18 }); for (const [x, z, r] of [[-1, 1.6, 0.6], [0.7, 2, 0.75], [1.2, 0.8, 0.5], [-1.2, -0.6, 0.55], [0.1, 1.2, 0.5]]) k.ball(r, { ...flat('#fffaff', [x, 2.05, z]), seg: 8 }); k.ball(0.42, { ...gloss('#ffd23f', [0.2, 2.75, 2.4]), seg: 8 }); k.ball(0.27, { ...gloss('#ffd23f', [0.2, 3.2, 2.6]), seg: 7 }); k.cone(0.13, 0.32, { ...flat('#ff7a2c', [0.2, 3.18, 2.84], { rot: [90, 0, 0] }), sides: 5 }); });
    mole(k, { at: [0, 0.9, -0.9], arm: 'up', hat: '#7fd4ea', specs: true });
  }) });
}
/** Columns that stand close enough to lean on, along the inside of the bend: whoever cuts it finds stone there, and not the soup. They leave off where the crust and the ants' bridge come back to the road. */
function parapet(k: TrackKit): void {
  for (let s = 71; s <= 113; s += 3.05) { const i = Math.round(s), p = LAKE.off(s, LAKE.at(s).w + 1.9, 0), h = 1.5 + ((i * 7) % 5) * 0.28; k.place('basalt', { at: [p[0], p[1] - 12 + h, p[2]], rot: LAKE.yaw(s) + 30, solid: false }); k.blocker(1.6, 14.6, 3.5, { at: [p[0], p[1] - 12, p[2]], rot: LAKE.yaw(s) }); }
}
/** The way in under the geyser: an arch of fire-red stones, warning lamps, and the water. */
function chimney(k: TrackKit): void {
  const { x, z, r, foot } = SHAFT, R = r + 2.6, w = DOOR.w + 0.8, H = DOOR.h + 0.6, N = 15; k.deco(() => { for (let i = 0; i <= N; i++) { const a = Math.PI * (i / N), px = -Math.cos(a) * w, py = Math.sin(a) ** 0.72 * H, yaw = Math.asin(Math.max(-0.95, Math.min(0.95, px / R))) / RAD; k.group({ at: [x, foot, z], rot: DOOR.deg }, () => k.group({ rot: yaw }, () => k.box(3.4, 3, 5.6, { ...flat(i % 2 ? '#8a4a52' : '#a85a52', [0, py - 1.5, R + 0.8]), mat: 'crust', tint: i % 2 ? '#ffc0a8' : '#ff9a80', rot: [0, 0, -Math.cos(a) * -70] }))); } });
  k.group({ at: [x, foot, z], rot: DOOR.deg }, () => { k.sign({ at: [0, H + 5.6, R + 4.2], rot: [4, 0, 0], size: [17, 4.4], text: 'LAWN', font: 'display', fg: '#ffe9b0', glow: 0.9 }); k.deco(() => { k.box(19, 5.6, 0.8, { mat: 'trestle', at: [0, H + 2.8, R + 3.6] }); }); }); k.sign({ at: [x + Math.sin(DOOR.deg * RAD) * (R + 4.6), foot + H + 11, z + Math.cos(DOOR.deg * RAD) * (R + 4.6)], rot: DOOR.deg, size: [5, 4], icon: 'arrowU', fg: '#a5ff9a', glow: 0.9 });
  k.mover('jet', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, foot + 0.4, z); q.setFromAxisAngle(UP, t * 1.7); }, build: () => { for (const [a, b] of [[4.6, 6], [8, 9.6]]) k.lathe([[a, 0], [a + 0.6, 30], [b, 70], [b, 116]], { mat: 'jet', sides: 18 }); } }); for (let i = 0; i < 6; i++) k.light([x, foot + 8 + i * 20, z], i < 2 ? HOT : i < 4 ? '#ffb070' : '#fff0d0', { intensity: 1.2, radius: 24 });
}
