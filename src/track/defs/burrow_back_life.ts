// ANT MISBEHAVIN': signs that face us, a dog who looks in, and what hangs, stands and walks about because somebody comes from the other side.
import { Euler, Quaternion, Vector3 } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { GANGWAY, JELLY, PLANK, ROPE, SILL, SPRINGBOARD, TOY, WALL } from './burrow_back_plan.ts';
import type { Awning } from './burrow_awning.ts';
import { ant, antAt, mole } from './burrow_folk.ts';
import { HAT, flat, gloss } from './burrow_look.ts';
import { CARTS, CHUTE, FOSSIL, ISLE, LAKE, MOLE, NURSERY, PANTRY, SEAM, TRESTLE } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';
import { hound, stand } from './garden_dog.ts';
import type { Play } from './garden_dog.ts';
import { bone, gnome, notice } from './garden_things.ts';

type Lines = Parameters<typeof notice>[1]['lines'];
/** A notice beside a lane of the front, for whoever runs against it. `right` = our right hand. */
const post = (k: TrackKit, L: Lane, s: number, right: number, w: number, lines: Lines, o: { up?: number; tilt?: number; scale?: number; posts?: number } = {}): void => { notice(k, { at: L.off(s, -right, o.up ?? 0), rot: L.yaw(s) + (right > 0 ? 10 : -10), w, posts: o.posts ?? 1.9, tilt: o.tilt ?? 3, scale: o.scale ?? 1.1, lines }); };
export function notices(k: TrackKit): void {
  post(k, LAKE, 62, 11, 8.6, [['THE FLOOR', 1.2], ['IS STILL LAVA', 1.5, '#d8431f']], { up: -0.4 }); post(k, LAKE, 26, -11, 7.4, [['EXIT', 1.7], ['keep running', 1]], { up: -0.4, tilt: -4 }); post(k, ISLE, 52, 13.4, 8, [['AIR SHAFT', 1.4], ['no lift. claws.', 1]], { tilt: -3 });
  post(k, SEAM, 146, 11, 7.6, [['HARD HATS', 1.3], ['for soft heads', 0.9]]); post(k, SEAM, 96, 11.2, 8, [['VEIN', 1.6], ['lick on the left', 1]], { tilt: -4 }); post(k, SEAM, 12, -11, 7.4, [['TRESTLE', 1.4], ['tested on Sunday', 0.85]], { tilt: -2 });
  post(k, TRESTLE, 128, -11.6, 8.4, [['TRAIN', 1.6], ['does not stop. hop.', 1]], { up: -1, posts: 2.4 }); post(k, TRESTLE, 74, 11.6, 8.6, [['1', 2.1, '#1f9a5a'], ['day since a cat fell in', 0.8]], { up: -1, posts: 2.4, tilt: -3 });
  post(k, PANTRY, 84, 11, 8, [['PANTRY', 1.6], ['back entrance', 1]]); post(k, PANTRY, 50, -11.6, 7.6, [['STILL', 1.2], ['sweet', 1.4]], { tilt: 4 }); post(k, PANTRY, 8, 11, 7.4, [['TUBE', 1.8], ['bring own gravity', 0.9]], { tilt: -3 });
  post(k, NURSERY, 90, 12, 8.6, [['NURSERY', 1.6], ['40 000 asleep. again.', 1]]); post(k, NURSERY, 58, 12.8, 6.6, [['KEEP', 1.5], ['LEFT', 1.6]], { tilt: -3 }); post(k, NURSERY, 20, 12, 8.4, [['JELLY', 1.8, '#d8344a'], ['is the way up', 1]], { tilt: 3 });
  notice(k, { at: [-25.4, -25.6, 126], rot: 90, w: 14, mat: 'cap', tilt: 0, scale: 0.95, lines: [['EXIT THROUGH THE DOG', 1.9], ['(he does not know yet)', 1]] });
  post(k, MOLE, 112, 5.4, 6, [['MOLE & SONS', 1.1], ['private. wipe paws', 0.85]], { posts: 1.2, scale: 0.9 }); post(k, CHUTE, 118, 11.4, 7, [['DAYLIGHT', 1.3], ['0.1 km', 1.1]], { tilt: -5 });
  notice(k, { at: [WALL.x - 3, -60.4, WALL.z1 + 2.8], rot: -84, w: 7.8, tilt: -4, lines: [['STAIRS', 1.2], ['cancelled. climb.', 1]] }); notice(k, { at: GANGWAY.off(22, -8.4, 0), rot: GANGWAY.yaw(22) + 172, w: 7.6, posts: 1.6, tilt: 4, lines: [['SAFETY NET', 1.2], ['mind the hole', 1]] });
}
/** The way into the ore train's tunnel, under the wrapped wall; and what makes a wall into a post. */
export function wallwork(k: TrackKit): void {
  const { x, y0, y1, z0, z1 } = WALL, { z, y, w } = CARTS; k.deco(() => {
    k.box(0.3, 8.4, w + 2.4, { mat: 'gloom', at: [x - 0.02, y - 4.4, z - 0.6] }); for (const s of [-1, 1]) k.box(1.4, 9, 1, { mat: 'beamwood', at: [x - 0.4, y - 4.6, z - 0.6 + s * (w / 2 + 1.6)] }); k.box(1.6, 1.2, w + 5, { mat: 'beamwood', at: [x - 0.4, y + 4, z - 0.6] });
    for (const q of [z0 - 0.3, z1 + 0.3]) k.box(2.6, y1 - y0 + 1, 0.9, { mat: 'beamwood', at: [x + 0.8, y0, q] }); k.box(2.4, 0.9, z1 - z0 + 2, { mat: 'beamwood', at: [x + 1.5, y1 - 1.2, (z0 + z1) / 2] });
    // the hawser: it hangs from a beam, and it has been spliced where the net begins
    const R = ROPE, m = (R.x0 + R.x1) / 2; k.cyl(1.1, R.x1 - R.x0 + 5, { mat: 'beamwood', at: [R.x0 - 2.5, R.y1 + 0.2, R.z - 1.2], rot: [0, 0, -90], sides: 9 }); for (const u of [0.02, 0.36, 0.7]) k.box(R.x1 - R.x0 + 0.8, 1.4, 1.9, { ...flat('#c8503f'), at: [m, R.y0 + (R.y1 - R.y0) * u, R.z - 0.72] });
    for (const q of [R.x0 + 0.8, R.x1 - 0.8]) k.cyl(0.35, 26, { mat: 'sisal', at: [q, R.y1, R.z - 1.2], sides: 6 });
    // the dog's rope toy: a knot at either end, and what is left of the tassels
    const T = TOY, c = (T.z0 + T.z1) / 2; for (const h of [T.y0 + 1.2, T.y1 - 2.4]) k.ball(1, { ...flat('#4f8fd0', [T.x - 1.4, h, c], { scale: [1.5, 1.9, 5.2] }), seg: 14 }); for (let i = 0; i < 9; i++) k.tube([[T.x - 1.2, T.y0 + 0.8, T.z0 + 0.6 + i * 0.8], [T.x + 0.6, T.y0 + 0.3, T.z0 - 0.4 + i * 1.05], [T.x + 2.2, T.y0 + 0.2, T.z0 - 0.8 + i * 1.15]], 0.32, { ...flat(i % 2 ? '#fff6df' : '#4f8fd0'), sides: 5, step: 2 });
  });
}
/** Raspberry, by the smell. The picnic was on Sunday, and nobody has dared to throw it away. */
export function pudding(k: TrackKit): void {
  const { x0, x1, y, z } = JELLY, m = (x0 + x1) / 2; k.lathe([[14, -0.6], [13, -0.1], [12, 0], [0, 0]], { ...gloss('#fff6df', [m - 0.6, y - 0.45, z], { scale: [0.62, 1, 1] }), sides: 28, solid: false }); k.deco(() => { for (const [dx, dz] of [[-2, -8.6], [1.8, -5], [-1.4, 0.4], [2, 4.6], [-1.8, 8.4]]) k.ball(0.8, { ...gloss('#c81f3a', [m + dx, y + 0.28, z + dz], { scale: [1, 0.35, 1] }), seg: 8 }); });
  k.mover('spoon', { solid: false, motion: (t, p, q) => { p.set(m, y + 0.1, z + 11.4); q.setFromEuler(new Euler(-0.32 + 0.03 * Math.sin(t * 5), 0.2, 0)); }, build: () => { k.tube([[0, 0, 0], [0, 7, 0.4], [0, 13, 0]], (u) => 0.45 - 0.15 * u, { ...gloss('#d8dcec'), sides: 7, step: 2 }); k.ball(1.6, { ...gloss('#d8dcec', [0, 14.4, 0], { scale: [1, 1.4, 0.3] }), seg: 10 }); } });
  k.sign({ at: [SILL + 0.95, y + 3.6, z + 2.8], rot: 90, size: [10, 2.6], text: 'MUSEUM', font: 'display', fg: '#7a3440' }); k.sign({ at: [SILL + 0.95, y + 1.5, z + 2.8], rot: 90, size: [9, 1.4], text: 'mind her teeth', font: 'hand', fg: '#7a3440' }); k.sign({ at: [SILL + 0.95, y + 5, z - 7.5], rot: 90, size: [6, 3.2], text: 'UP!', font: 'display', fg: '#c8412f' }); antAt(k, 'none', [x1 + 3, y - 0.6, z + 14], 200, 1.6);
}

const UP = new Vector3(0, 1, 0), q0 = new Quaternion(), FWD = new Vector3(0, 0, 1);
/** A picnic hamper goes home on twelve backs, along the edge of the awning and in our direction: first overhead, then up the wall, then on the ground. To them it is all the same. */
export function hamper(k: TrackKit, roof: Awning): void {
  const V = 5, len = roof.len + roof.wake - 3, e = new Euler();
  k.mover('hamper', { solid: false, castShadow: false, motion: (t, p, q) => { const d = mod(t * V, len + 10), s = Math.min(d, len), w = roof.at(s, 4.6 - roof.free(s), 0.14 * Math.abs(Math.sin(t * 11))); if (d > len) p.set(0, -400, 0); else p.set(...w.at); q.setFromEuler(e.set((w.rot[0] * Math.PI) / 180, (w.rot[1] * Math.PI) / 180, (w.rot[2] * Math.PI) / 180, 'YXZ')).multiply(q0.setFromAxisAngle(FWD, 0.03 * Math.sin(t * 6))); }, build: () => {
    for (const x of [-1.7, 1.7]) for (const z of [-2.6, 0, 2.6]) ant(k, { at: [x, 0, z], scale: 1.15 }); k.deco(() => { k.box(5, 2.8, 7, { mat: 'wicker', at: [0, 1.9, 0] }); k.box(5.3, 0.5, 7.3, { mat: 'wicker', at: [0, 4.6, 0] }); k.cloth([-1.8, 5.2, -3.9], [1.8, 5.2, -3.9], [1.6, 2.4, -4.1], [-1.6, 2.4, -4.1], { mat: 'picnic', folds: 3, wave: 0.2, seg: 6 }); k.torus(2.2, 0.22, { mat: 'wicker', at: [0, 5, 0], rot: [90, 0, 0], seg: 14, sides: 5 }); }); k.sign({ at: [0, 3.4, -4.3], rot: 180, size: [3, 1.2], text: 'ours now', font: 'hand', fg: '#6e2c34' });
  } });
}

/** He has dug, and now things come out. He looks in, first with one eye, then with the other. On the last lap the hole answers. */
const DOG = { x: -26, z: -10.5 };
const peek: Play = (t, T, b) => {
  b.t = t; b.leap = 0; b.up = 1; b.awake = 1; b.phase = t * 5; const cycle = mod(t, 6.4), tilt = ease(0.4, 1, cycle) * (1 - ease(3, 3.6, cycle)) - ease(3.8, 4.4, cycle) * (1 - ease(5.6, 6.2, cycle)); b.go = 0; b.shake = T >= 0 ? 0.3 : 0.05;
  const back = T >= 0 ? 3 * Math.abs(Math.sin(t * 3)) : 0; stand(t, DOG.x + 2 * tilt, 0.2 + back * 0.5, DOG.z - back, 0.24 * tilt, 0.42 - (T >= 0 ? 0.14 : 0));
};
export function lookingIn(k: TrackKit): void {
  hound(k, peek); k.ball(1, { mat: 'earth', at: [DOG.x + 2, -1, -36], scale: [13, 8, 7], part: 0.5, seg: 16, surf: 'rough' });
  notice(k, { at: PLANK.off(PLANK.len - 9, 10.4, 0.2), rot: PLANK.yaw(PLANK.len - 9) + 188, w: 7.6, posts: 2.4, tilt: -3, scale: 1.15, lines: [['HOME', 1.7], ['act natural', 1]] }); notice(k, { at: [-9.5, 0.6, 1.5], rot: -112, w: 8.4, posts: 2.2, tilt: 4, scale: 1.2, lines: [['DOG ON BREAK', 1.5], ['please feed him gravel', 0.9]] });
  notice(k, { at: SPRINGBOARD.off(4, 8, 0.4), rot: SPRINGBOARD.yaw(4) + 186, w: 6.8, posts: 1.6, tilt: 3, lines: [['MOLE & SONS', 1.15], ['sorry about your lawn', 0.85]] }); mole(k, { at: [-21, 1, 65], rot: -60, arm: 'up', vest: '#ff7a3c', scale: 1.05 });
  gnome(k, { at: [-35, 0.8, 1.5], rot: -40, arm: 'side', hat: HAT, coat: '#ff7a3c', scale: 1.1 }); gnome(k, { at: [-2, 0.8, 6.4], rot: -110, arm: 'up', hat: HAT, coat: '#ff7a3c', scale: 1.05, lean: 4 }); k.deco(() => { bone(k, { at: [-10, 1.5, 4], rot: [80, 30, 0], l: 6 }); bone(k, { at: [-40, 1.2, -4], rot: [0, 60, 20], l: 5 }); });
}
/** The bed sheet over the patio, written on the side one sees from here. */
export function bedSheet(k: TrackKit): void {
  const x = 35.2, y = 27.3, z = 14.6, E = new Euler(), swing = (t: number): number => -0.06 - 0.05 * Math.sin(t * 1.3) - 0.03 * Math.sin(t * 2.1);
  const say = (name: string, up: (c: MotionContext) => boolean, lines: [string, number, number, Hex][]): void => { k.mover(`sheet says ${name}`, { solid: false, motion: (t, p, q, c) => { p.set(x, up(c) ? y : -400, z); q.setFromEuler(E.set(swing(t), -Math.PI / 2, 0, 'YXZ')); }, build: () => { for (const [text, at, h, fg] of lines) k.sign({ at: [0, at, 0.42], size: [15.6, h], text, fg, font: 'brush' }); } }); };
  say('one', (c) => c.finalT < 0 && c.leaderLap < 2, [['GOOD MORNING.', -3.2, 2.9, '#e8574a'], ['WHO DUG THIS?', -6.8, 3, '#4a3048']]); say('two', (c) => c.finalT < 0 && c.leaderLap >= 2, [['IT WAS NOT', -3, 3, '#4a3048'], ['THE DOG', -6.8, 3.8, '#3f8fd0']]); say('three', (c) => c.finalT >= 0, [['IT WAS ALL', -3, 3, '#4a3048'], ['OF YOU', -6.8, 3.8, '#e8574a']]);
}

/** What stands about loose, a paw's width from the best line. */
export function clutter(k: TrackKit): void {
  k.knockKind('cone', { radius: 1, height: 2.4, sound: 'plastic', build: () => { k.box(1.7, 0.2, 1.7, flat('#ff6a3a')); k.cone(0.72, 2.3, { ...flat('#ff6a3a', [0, 0.2, 0]), sides: 10 }); k.cyl(0.52, 0.45, { ...flat('#fffaf0', [0, 0.95, 0]), r2: 0.4, sides: 10 }); } }); k.knockKind('lump', { radius: 1.05, height: 1.9, sound: 'ceramic', build: () => { k.box(1.9, 1.9, 1.9, { mat: 'lump' }); } });
  k.knockKind('hard hat', { radius: 1, height: 1.1, sound: 'plastic', build: () => { k.cyl(1.15, 0.14, { ...gloss(HAT), sides: 12 }); k.ball(0.88, { ...gloss(HAT, [0, 0.08, 0]), part: 0.5, seg: 10 }); } }); k.knockKind('bucket', { radius: 0.9, height: 1.7, sound: 'metal', build: () => { k.lathe([[0.62, 0], [0.86, 1.5], [0.95, 1.55]], { mat: 'iron', sides: 11 }); k.ball(0.74, { mat: 'nip', at: [0, 1.15, 0], part: 0.5, seg: 6 }); } });
  k.knockKind('exhibit', { radius: 0.8, height: 3.2, sound: 'wood', build: () => { k.cyl(0.9, 0.35, { mat: 'fossil', sides: 9 }); k.cyl(0.26, 2.4, { mat: 'fossil', at: [0, 0.3, 0], sides: 6 }); for (const y of [0.6, 2.7]) for (const s of [-1, 1]) k.ball(0.36, { mat: 'fossil', at: [s * 0.3, y, 0], seg: 7 }); } });
  const row = (kind: string, L: Lane, list: [number, number][]): void => { for (const [s, r] of list) k.knock(kind, L.off(s, -r, 0.04), { rot: s * 37 }); };
  row('hard hat', SEAM, [[142, -6.4], [138, -6.8], [96, 6.8], [66, 6.3], [30, 6.6], [26, 6.8]]); row('bucket', TRESTLE, [[126, -6.2], [98, 6.4], [62, -6.6], [58, -6.2], [24, 7]]); row('lump', PANTRY, [[70, -6.4], [62, 6.8], [46, 7.2], [42, 6.6], [18, 6.4]]); row('exhibit', FOSSIL, [[68, 5.8], [62, -6.2], [48, -6], [44, 6.4], [30, -6.4], [24, 6]]);
  for (const [x, z] of [[4.6, 11.5], [4.6, 33]]) k.knock('cone', [x, 0.3, z]);
}
