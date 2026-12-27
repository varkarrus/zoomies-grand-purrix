// BACKYARD BURROW: what is in the ground between the lawn and the ants. Above all the dog's collection, which he shows to anybody who will look. The biggest piece in it he has not buried, and she is not amused.
import { Quaternion, Vector3 } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { mole } from './burrow_folk.ts';
import { flat, gloss } from './burrow_look.ts';
import { BONES, CHUTE, FOSSIL, MOLE, SPINE } from './burrow_plan.ts';
import { bone, notice, slipper } from './garden_things.ts';

const RAD = Math.PI / 180, Z = 126, FLOOR = BONES.y;
const fossil = (at: V3, o: object = {}): { mat: string; at: V3 } => ({ mat: 'fossil', at, ...o });

/** An old cat of stone, asleep on her elbows: everybody runs in at her hips and out between her teeth. Her ribs stand beside the road, her spine carries a road of its own. */
export function oldCat(k: TrackKit): void {
  // ribs: from the spine out and down to the floor either side, thickest in the middle of her
  for (let i = 0; i < 9; i++) { const x = -20 + i * 6.8, big = 1 - Math.abs(i - 4.2) * 0.055, w = 13.4 * big, top = SPINE.near(x, Z).y - 1.1; for (const s of [-1, 1]) { k.deco(() => k.tube([[x, top, Z + s * 0.6], [x + 0.4, top + 0.6, Z + s * w * 0.45], [x + 0.2, top - 3.2, Z + s * w * 0.88], [x - 0.6, top - 9, Z + s * w], [x - 1.6, FLOOR - 0.6, Z + s * w * 0.9]], (u) => 0.95 - 0.35 * u, { ...fossil([0, 0, 0]), at: undefined, sides: 7, step: 2.2 })); k.blocker(1.4, 12, 1.4, { at: [x - 1, FLOOR, Z + s * w * 0.95] }); } }
  // vertebrae: under the way along the top, so that it is a spine and not a plank
  for (let s = 2; s < SPINE.len; s += 5.2) { const p = SPINE.off(s, 0, -1.7); k.deco(() => { k.ball(1.5, { ...fossil(p, { scale: [1.05, 0.9, 1.3] }), seg: 8 }); for (const q of [-1, 1]) k.cone(0.55, 2.6, { ...fossil([p[0], p[1] + 0.6, p[2] + q * 1.6], { rot: [q * 74, 0, 0] }), sides: 5 }); }); }
  // hips, shoulders, paws
  k.deco(() => { for (const s of [-1, 1]) { k.ball(4.4, { ...fossil([-26, FLOOR + 9.6, Z + s * 11], { scale: [1.2, 1.3, 0.55] }), seg: 14 }); k.tube([[-25, FLOOR + 9, Z + s * 12.6], [-14, FLOOR + 4.4, Z + s * 16], [-22, FLOOR + 0.8, Z + s * 17], [-13, FLOOR + 0.7, Z + s * 18]], (u) => 1.6 - 0.5 * u, { mat: 'fossil', sides: 8, step: 2.4 }); k.tube([[37, FLOOR + 10.5, Z + s * 12.4], [42, FLOOR + 4.6, Z + s * 16.4], [36, FLOOR + 0.9, Z + s * 17.4], [50, FLOOR + 0.9, Z + s * 17.6]], (u) => 1.5 - 0.45 * u, { mat: 'fossil', sides: 8, step: 2.4 }); for (const q of [-1.6, 0, 1.6]) { k.ball(1, { ...fossil([51.5, FLOOR + 0.8, Z + s * 17.6 + q], { scale: [1.5, 0.8, 0.75] }), seg: 7 }); k.cone(0.34, 1.5, { ...fossil([52.8, FLOOR + 0.7, Z + s * 17.6 + q], { rot: [0, 0, -100] }), sides: 5 }); } } });
  skull(k);
}
/** Seen from behind at first, then from inside, then from in front by whoever looks back. Her lower jaw is the floor. */
function skull(k: TrackKit): void {
  const x = 52, y = FLOOR; for (const s of [-1, 1]) { // cheekbones, and what one does not want to run into
    k.deco(() => { k.tube([[41, y + 13.2, Z + s * 6], [46, y + 11, Z + s * 11.4], [54, y + 9.2, Z + s * 11.6], [60.5, y + 9.6, Z + s * 7.6]], 1.35, { mat: 'fossil', sides: 8, step: 2.2 }); k.tube([[43, y + 10, Z + s * 11.4], [45, y + 4.6, Z + s * 11], [51, y + 0.4, Z + s * 9.8], [60.5, y - 0.4, Z + s * 7.2]], 1.15, { mat: 'fossil', sides: 8, step: 2.2 });
      k.ball(3.6, { ...fossil([42.6, y + 16.8, Z + s * 8.2], { scale: [0.5, 1.5, 0.85], rot: [s * 22, 0, 0] }), seg: 10 }); k.torus(3.1, 0.75, { ...fossil([56.6, y + 14.4, Z + s * 5.4], { rot: [0, 0, 74] }), seg: 16, sides: 6 }); });
    k.blocker(16, 14, 1.4, { at: [52, y - 1, Z + s * 11.4] });
  }
  k.ball(1, { ...fossil([x - 2.5, y + 12.4, Z], { scale: [11, 3, 9.6] }), seg: 20, surf: 'road' }); k.deco(() => { k.ball(1, { ...fossil([60, y + 12.6, Z], { scale: [6, 2.6, 5.6] }), seg: 14 }); k.cone(1.1, 1.4, { ...flat('#7a4a5a', [65.3, y + 13.4, Z], { rot: [0, 0, -104], scale: [1.4, 1, 0.7] }), sides: 3 });
    // teeth: four long ones, and the small ones in between
    for (const s of [-1, 1]) { k.cone(1.05, 5.6, { ...fossil([63.6, y + 11.6, Z + s * 4.7], { rot: [180, 0, s * -4] }), sides: 7 }); k.cone(0.75, 2.4, { ...fossil([62.4, y - 0.4, Z + s * 6.6], { rot: [0, 0, 6] }), sides: 6 }); for (let i = 0; i < 4; i++) k.cone(0.5, 1.5, { ...fossil([60.5 - i * 2.2, y + 11.2, Z + s * (6 + i * 0.5)], { rot: [180, 0, 0] }), sides: 5 }); } for (let i = -2; i <= 2; i++) k.cone(0.42, 1.2, { ...fossil([65.2 - Math.abs(i) * 0.3, y + 11.4, Z + i * 1.35], { rot: [180, 0, 0] }), sides: 5 }); });
}

interface Exhibit { x: number; z: number; what: string; more?: string; build: (k: TrackKit) => void }
const ball = (k: TrackKit, at: V3, r: number, c: Hex = '#c9e24a'): void => { k.ball(r, { ...flat(c, at), seg: 12 }); for (const q of [0, 1]) k.torus(r * 0.92, r * 0.07, { ...flat('#fffaf0', [at[0], at[1], at[2] + (q ? 1 : -1) * r * 0.42], { rot: [90, 0, 0] }), seg: 14, sides: 4 }); };
/** Everything on its own pedestal, with a label by somebody who has thought about it. */
const SHOW: Exhibit[] = [
  { x: -28, z: 147, what: 'BONE', build: (k) => bone(k, { at: [0, 1.4, 0], rot: [0, 0, 24], l: 5 }) }, { x: -13, z: 149, what: 'ANOTHER BONE', build: (k) => bone(k, { at: [0, 1.4, 0], rot: [0, 0, -16], l: 5 }) }, { x: 2, z: 149.6, what: 'THE BONE', more: 'please do not lick', build: (k) => { bone(k, { at: [0, 2.6, 0], rot: [0, 0, 60], l: 8, tint: '#ffd35a' }); } },
  { x: 17, z: 149, what: 'SLIPPER, LEFT', more: 'ca. last Tuesday', build: (k) => slipper(k, { at: [0, 0.2, 0], rot: 30, scale: 1.7, tint: '#ff8fba', pom: '#fffaf0' }) }, { x: 32, z: 148, what: 'BALL', more: 'the good one', build: (k) => ball(k, [0, 1.5, 0], 1.5) },
  { x: -26, z: 105.6, what: 'POSTMAN', more: '(trouser leg only)', build: (k) => { k.cyl(1.1, 3.4, { ...flat('#3f5f9a', [0, 0, 0]), r2: 0.8, sides: 9, open: true }); k.box(0.25, 3.2, 0.12, flat('#e8574a', [0, 0.1, 1])); } }, { x: -11, z: 103.4, what: 'REMOTE CONTROL', more: 'they are still looking', build: (k) => { k.box(1.3, 3.6, 0.6, { ...gloss('#3a3048', [0, 0.3, 0], { rot: [-12, 0, 0] }) }); for (let i = 0; i < 9; i++) k.ball(0.17, { ...flat(['#e8574a', '#fffaf0', '#7fd4ea'][i % 3], [((i % 3) - 1) * 0.36, 1 + Math.floor(i / 3) * 0.6, 0.46 - Math.floor(i / 3) * 0.13]), seg: 5 }); } },
  { x: 4, z: 103, what: 'SOCK', more: 'one of one', build: (k) => k.tube([[0, 3.4, 0], [0, 1.4, 0], [0.1, 0.6, 0.4], [0.2, 0.5, 1.7]], 0.62, { ...flat('#8fce58'), sides: 9, step: 1.4 }) }, { x: 19, z: 103.6, what: 'HOLE', more: 'on loan', build: (k) => k.cyl(1.5, 0.06, { ...flat('#241828', [0, 0.02, 0]), sides: 18 }) }, { x: 33, z: 105, what: 'STICK', more: 'he will not say from where', build: (k) => k.tube([[-2.2, 0.6, 0], [0, 1.5, 0.3], [1, 1.7, 0], [2.4, 2.8, 0]], 0.3, { ...flat('#9a6a48'), sides: 6, step: 2 }) },
];
export function exhibition(k: TrackKit, back = false): void {
  k.prop('pedestal', () => { k.box(4.2, 0.5, 4.2, { mat: 'fossil' }); k.box(3.2, 2.6, 3.2, { mat: 'fossil', at: [0, 0.5, 0] }); k.box(4, 0.5, 4, { mat: 'fossil', at: [0, 3.1, 0] }); }); k.prop('spot', () => { k.cone(3.6, 11, { mat: 'spotbeam', at: [0, 0, 0], sides: 16 }); k.cyl(0.7, 1.1, { ...flat('#3a3048', [0, 10.4, 0]), r2: 0.4, sides: 9 }); }, { shadow: false }); k.prop('post', () => { k.cyl(0.55, 0.2, { ...gloss('#ffd35a'), sides: 9 }); k.cyl(0.14, 2.3, { ...gloss('#ffd35a'), sides: 6 }); k.ball(0.32, { ...gloss('#ffd35a', [0, 2.4, 0]), seg: 7 }); });
  for (const e of SHOW) { const s = e.z > Z ? 180 : 0; k.group({ at: [e.x, FLOOR - 0.25, e.z], rot: s }, () => { k.place('pedestal', { at: [0, 0, 0] }); k.place('spot', { at: [0, 3.4, 0], solid: false }); k.group({ at: [0, 3.6, 0] }, () => k.deco(() => e.build(k))); notice(k, { at: [0, 0.7, 1.75], rot: [-6, 0, 0], w: 4.6, mat: 'flat', bg: '#fff6e0', lines: [[e.what, 1], ...(e.more ? [[e.more, 0.62] as [string, number]] : [])] }); }); }
  // red ropes along the carpet: thirty posts, none of which has ever stopped anybody
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -24 + i * 13, a = FOSSIL.near(x, Z), z = Z + s * 20.4; k.place('post', { at: [x, a.y - 0.25, z], solid: false }); if (i < 5) k.deco(() => k.tube([[x, a.y + 1.9, z], [x + 6.5, a.y + 1, z], [x + 13, a.y + 1.9, z]], 0.13, { ...flat('#c8412f'), sides: 5, step: 2.6 })); }
  if (!back) notice(k, { at: CHUTE.off(CHUTE.len - 33, 0, 7.5), rot: CHUTE.yaw(CHUTE.len - 33) + 180, w: 13, mat: 'cap', tilt: 0, scale: 0.95, lines: [['THE COLLECTION', 1.9], ['free entry. exit through the cat', 1]] }); notice(k, { at: [36.5, FLOOR - 0.2, 141.6], rot: back ? 146 : 214, w: 7.4, posts: 1.4, tilt: -3, lines: [['OLD CAT', 1.4], ['fell asleep 9000 years ago', 0.8], ['please do not wake', 0.8]] });
  k.star('guard', 'biscuit', { at: [-37.5, FLOOR, 140], rot: 118, act: 'sleep', scale: 1.5 }); for (const [x, z, r] of [[24, 144.6, 20], [27.2, 145, -10], [-20, 108.4, 200]]) mole(k, { at: [x, FLOOR - 0.2, z], rot: r, specs: true, hat: null, scale: 0.8, vest: x > 25 ? '#8fce58' : '#ff9a7a' });
}

/** Lost since the garden was a building site: it sticks out of the walls of the slide. */
export function lostThings(k: TrackKit, back = false): void {
  const wall = (L: typeof CHUTE, s: number, side: number, up: number, out: number, fn: (k: TrackKit) => void, turn = 0): void => { k.group({ at: L.off(s, side * out, up), rot: [0, L.yaw(s) + side * 90 + turn, 0] }, () => k.deco(() => fn(k))); };
  // roots of everything that grows up there
  for (const [s, side, r] of [[70, 1, 0.9], [96, -1, 0.8], [118, 1, 1], [140, -1, 0.7], [164, 1, 0.8], [188, -1, 0.9]]) k.deco(() => { const p = (o: number, u: number, d = 0): V3 => CHUTE.off(s + d, side * o, u); k.tube([p(1, 13.6, -4), p(5, 11.4), p(9, 9.6, 2), p(12, 6, 3), p(13.4, 1, 1)], (u) => r * (1.1 - 0.5 * u), { mat: 'root', sides: 7, step: 2.4 }); k.tube([p(5, 11.4), p(3.6, 9.4, 3), p(4, 7.6, 5)], (u) => r * 0.45 * (1 - 0.75 * u), { mat: 'root', sides: 5, step: 1.8 }); });
  wall(CHUTE, 62, -1, 5.5, 11.6, (q) => ball(q, [0, 0, 0], 1.5)); wall(CHUTE, 84, 1, 6, 11.9, (q) => bone(q, { at: [0, 0, 0.4], rot: [0, 30, 40], l: 7 })); wall(CHUTE, 104, 1, 4.6, 11.8, (q) => slipper(q, { at: [0, 0, 0.2], rot: [-70, 20, 0], scale: 2.2, tint: '#4f8fd0', pom: '#ffd23f' })); wall(CHUTE, 128, 1, 6.2, 12, (q) => { q.lathe([[1.5, 0], [1.9, 1.8], [2.1, 3.6]], { ...flat('#d9774f', [0, -1, 0], { rot: [70, 0, 24] }), sides: 14 }); }); wall(CHUTE, 150, 1, 5, 12, (q) => { q.cyl(2.2, 0.5, { ...gloss('#8fd0e8', [0, 0, 0.3], { rot: [76, 0, 0] }), sides: 18 }); q.torus(1.5, 0.2, { ...flat('#fffaf0', [0, 0, 0.75], { rot: [76, 0, 0] }), seg: 16, sides: 4 }); }); wall(CHUTE, 176, 1, 5.4, 11.8, (q) => bone(q, { at: [0, 0, 0.4], rot: [0, -20, -30], l: 6 }));
  // under the pool it drips, and somebody has left a bucket
  const P = CHUTE.off(72, 8.2, 0.1), top = 11.5; k.lathe([[0.95, 0], [1.3, 1.9], [1.42, 1.95], [1.3, 2.1]], { ...gloss('#e8574a', P), sides: 14 }); k.deco(() => k.cyl(1.2, 0.1, { mat: 'pond', at: [P[0], P[1] + 1.6, P[2]], sides: 14 })); k.sign({ at: [...CHUTE.off(66, 10.2, 6.4)], rot: [0, CHUTE.yaw(66) + (back ? 58 : 122), 0], size: [6.4, 2.6], text: 'POOL: LEAKS', font: 'hand', fg: '#a5432f', bg: '#fff6df', border: '#c98f5a' });
  for (let i = 0; i < 3; i++) k.mover(`drip ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t * 0.9 + i / 3, 1); p.set(P[0], P[1] + top * (1 - u * u) + 1.4, P[2]); q.identity(); }, build: () => k.ball(0.26, { ...gloss('#9fe4ff', [0, 0, 0], { scale: [0.8, 1.4, 0.8] }), seg: 6 }) });
  // light: whoever goes to and fro down here a lot has hung up jam jars full of glow-worms
  k.prop('glowjar', () => { k.cyl(0.05, 1.6, { ...flat('#6e4640', [0, 1.5, 0]), sides: 3 }); k.cyl(0.62, 1.3, { mat: 'lampglass', sides: 9 }); k.cyl(0.66, 0.25, { ...flat('#e8574a', [0, 1.3, 0]), sides: 9 }); }, { shadow: false }); for (const [s, r] of [[56, 6], [92, -6], [128, 6], [160, -6], [190, 5]]) { const p = CHUTE.off(s, r, 9.8); k.place('glowjar', { at: p, solid: false }); k.light(p, '#ffc27a', { intensity: 1.1, radius: 24 }); }
  for (const s of [30, 62, 96]) { const p = MOLE.off(s, 2.6, 6.8); k.place('glowjar', { at: p, solid: false, scale: 0.8 }); k.light(p, '#ffc27a', { intensity: 0.9, radius: 17 }); }
}

/** The worms. They live in the walls, they have never seen a race before this summer, and now they have flags. Out they come when there is something to see, one after the other, and in again. */
export function worms(k: TrackKit, back = false): void {
  const list: [number, number, number, Hex, string][] = [[80, -1, 4.6, '#ff9a8a', 'GO!'], [112, 1, 4, '#ffb09a', 'YOU'], [134, -1, 5.2, '#ff8f8f', 'GO!'], [158, 1, 4.4, '#ffa58f', 'HIM TOO'], [184, -1, 4.6, '#ff9a8a', 'AGAIN!']];
  list.forEach(([s, side, up, tint, text], i) => { const yaw = (CHUTE.yaw(s) + side * (back ? 58 : 122)) * RAD; k.group({ at: CHUTE.off(s, side * 11.7, up - 0.2), rot: yaw / RAD }, () => k.deco(() => k.torus(1.5, 0.55, { mat: 'burrowfloor', rot: [90, 0, 0], seg: 12, sides: 6 })));
    k.mover(`worm ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t * 0.4 + i * 0.31, 2), out = ease(0.1, 0.35, u) * (1 - ease(1.6, 1.85, u)), at = CHUTE.off(s, side * (12.6 + 4.6 * (1 - out)), up); p.set(at[0], at[1] + 0.25 * Math.abs(Math.sin(t * 9 + i)) * out, at[2]); q.setFromAxisAngle(UP, yaw + 0.22 * Math.sin(t * 5 + i) * out); }, build: () => {
      k.tube([[0, -0.4, -1.4], [0, 0, 1.4], [0, 0.9, 2.9], [0, 2.4, 3.3]], (v) => 0.98 - 0.12 * v, { ...flat(tint), sides: 10, step: 0.7 }); k.ball(0.95, { ...flat(tint, [0, 2.8, 3.35]), seg: 10 }); k.torus(0.9, 0.24, { ...flat('#ffc9ba', [0, 1.7, 3.15], { rot: [-12, 0, 0] }), seg: 12, sides: 5 }); for (const e of [-1, 1]) { k.ball(0.32, { ...flat('#fffaf0', [e * 0.38, 3.15, 4.05]), seg: 7 }); k.ball(0.16, { ...flat('#2c2036', [e * 0.38, 3.15, 4.32]), seg: 6 }); } k.tube([[-0.32, 2.62, 4.2], [0, 2.46, 4.32], [0.32, 2.62, 4.2]], 0.07, { ...flat('#7a3040'), sides: 4 });
      k.cyl(0.07, 3.4, { ...flat('#b9784a', [-side * 1.3, 1.4, 3.6], { rot: [0, 0, side * 14] }), sides: 4 }); k.box(3, 1.5, 0.08, { ...flat('#fff6df', [-side * 2.4, 3.7, 3.6]) }); k.sign({ at: [-side * 2.4, 4.45, 3.66], size: [2.8, 1.3], text, font: 'hand', fg: '#a5432f' }); } }); });
}
/** A tennis ball every seven seconds: it rolls down the hole, from one side to the other, through the museum, and out of the old cat's mouth. He will want it back. */
/** `V`: how fast. Uphill cats meet it head-on, so theirs is slower, there is one of it, and it keeps to one side of the road (`lane`). */
export function fetch(k: TrackKit, V = 31, balls = 2, lane?: number): void {
  const A = CHUTE.len, B = A + FOSSIL.len, ALL = B + 40, r = 1.8; for (let i = 0; i < balls; i++) k.mover(`tennis ball ${i}`, { hazard: { kind: 'spin', radius: r }, solid: false, motion: (t, p, q, c) => {
    const s = mod(t * V + (i * ALL) / 2, ALL); if (c.finalT >= 0) { p.set(0, -400, 0); return; } const hop = Math.abs(Math.sin(s * 0.09)) * 2.4 * (1 - ease(0, 130, s)), fall = Math.max(0, (s - B) / V);
    const L = s < A ? CHUTE : FOSSIL, u = Math.min(s < A ? s : s - A, L.len), side = lane ?? 4.4 * Math.sin(s * 0.055) * (1 - ease(A - 30, A + 20, s)), at = L.off(u, side, r + hop); p.set(at[0] + fall * V, at[1] - 28 * fall * fall, at[2]); q.setFromAxisAngle(UP, L.yaw(u) * RAD).multiply(roll.setFromAxisAngle(ACROSS, s / r));
  }, build: () => ball(k, [0, 0, 0], r) });
}
const UP = new Vector3(0, 1, 0), ACROSS = new Vector3(1, 0, 0), roll = new Quaternion();
