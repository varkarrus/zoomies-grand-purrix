// BACKYARD BURROW: the dig. Backyard Bolt's dog has smelt something, and nobody has been able to talk to him since. Everybody runs in underneath him.
// Laps 1 and 2 he digs. On the last lap he goes in himself, and comes out where everybody comes out: at the top of the geyser.
import { Euler, Vector3 } from 'three';
import { clamp01, lerp, mod } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { hound, stand } from './garden_dog.ts';
import type { Play } from './garden_dog.ts';
import { bone, gnome, notice, pennant, slipper } from './garden_things.ts';
import { mole } from './burrow_folk.ts';
import { flat, gloss } from './burrow_look.ts';
import { SHAFT } from './burrow_plan.ts';

const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), DOG = { x: -23, z: -11.5 };
/** When, in the last lap, he has had enough of digging, and when the geyser has found him. */
const DIVE = 0.3, GONE = 2.1, FOUND = 24;
const dig: Play = (t, T, b) => {
  b.t = t; b.leap = 0; b.up = 1; b.awake = 1; const paws = t * 11, sniff = ease(2.6, 3, mod(t, 7)) * (1 - ease(4.2, 4.6, mod(t, 7))); // now and then he stops and listens
  if (T < GONE) { const u = ease(DIVE, GONE, T); b.go = 0.46 * (1 - sniff) * (1 - u); b.phase = paws; b.shake = 0.24 * (1 - u) * (0.4 + 0.6 * sniff); stand(t, DOG.x - 20 * u, 0.4 * (1 - sniff) - 26 * u * u + 7 * Math.sin(Math.PI * u), DOG.z + 27 * u, 0, lerp(0.36 - 0.2 * sniff, 0.95, u)); return; }
  if (T < FOUND) { b.go = 0; b.phase = 0; b.shake = 0; stand(t, SHAFT.x, -400, SHAFT.z, 0, 0); return; }
  b.go = 0.44; b.phase = t * 9; b.shake = 0; const u = ease(FOUND, FOUND + 3, T); stand(t, SHAFT.x + 1.5 * Math.sin(t * 0.8), lerp(-30, 26, u) + 2.6 * Math.sin(t * 2.1) * u, SHAFT.z, t * 0.5, 0.16 * Math.sin(t * 1.7));
};
/** Height of the water he sits on, above the lawn. */
const jetTop = (t: number, T: number): number => (T < FOUND ? -3 + 5 * Math.max(0, Math.sin(t * 1.9)) : lerp(-20, 26, ease(FOUND, FOUND + 3, T)) + 2.6 * Math.sin(t * 2.1));

export function dog(k: TrackKit): void {
  hound(k, dig);
  // what he throws out behind him
  const E = new Euler(); for (let i = 0; i < 6; i++) k.mover(`clod ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => {
    const u = mod(t * 0.95 + i / 6, 1), stopped = c.finalT >= DIVE || (mod(t, 7) > 2.6 && mod(t - u, 7) > 2.6 && mod(t, 7) < 4.8); p.set(DOG.x + (i % 3 - 1) * 2.6 * (1 + u), stopped ? -80 : -2 + 30 * u - 31 * u * u, lerp(6, -36, u)); q.setFromEuler(E.set(t * 5 + i, i, t * 3));
  }, build: () => { k.ball(0.95 + (i % 3) * 0.35, { ...flat(i % 2 ? '#7d4a35' : '#a96a45', [0, 0, 0], { scale: [1.2, 0.9, 1] }), seg: 6 }); } });
  k.ball(1, { mat: 'earth', at: [DOG.x, -1, -37], scale: [13, 9, 7], part: 0.5, seg: 16, surf: 'rough' });
}

/** Whoever put up the fence has put up signs as well. It has made no difference. */
export function digSigns(k: TrackKit): void {
  notice(k, { at: [-2, 0.4, 40.5], rot: 62, w: 8.4, posts: 2.4, tilt: -4, scale: 1.25, lines: [['MIND', 1.7], ['THE HOLE', 1.9]] }); notice(k, { at: [-3, 0.4, 3], rot: 118, w: 8, posts: 2.2, tilt: 5, scale: 1.2, lines: [['DOG AT WORK', 1.5], ['do not ask him why', 0.95]] });
  notice(k, { at: [-22, 1.6, 65.4], rot: 118, w: 6.8, posts: 1.6, tilt: 3, lines: [['MOLE & SONS', 1.15], ['please knock', 0.95]] }); notice(k, { at: [-41.4, 9.2, 22], rot: 90, w: 9.6, posts: 1.4, tilt: -2, scale: 1.3, lines: [['CENTRE OF THE EARTH', 1.25], ['this way  (yard: 0.4 km)', 0.9]] });
  gnome(k, { at: [-35, 0.8, 1.5], rot: 60, arm: 'side', hat: '#ffd23f', coat: '#ff7a3c', scale: 1.1 }); gnome(k, { at: [-6, 1, 8.4], rot: 150, arm: 'up', hat: '#ffd23f', coat: '#ff7a3c', scale: 1.05, lean: 4 });
  mole(k, { at: [-19.5, 1, 64.6], rot: 128, arm: 'up', vest: '#ff7a3c', scale: 1.05 });
  k.knockKind('cone', { radius: 1, height: 2.4, sound: 'plastic', build: () => { k.box(1.7, 0.2, 1.7, flat('#ff6a3a')); k.cone(0.72, 2.3, { ...flat('#ff6a3a', [0, 0.2, 0]), sides: 10 }); k.cyl(0.52, 0.45, { ...flat('#fffaf0', [0, 0.95, 0]), r2: 0.4, sides: 10 }); } });
  for (const [x, z] of [[4.6, 11.5], [4.6, 33], [-0.5, 9.4], [-1, 35.4], [3.5, 47], [-2, 48.6], [-2.4, 62]]) k.knock('cone', [x, 0.3, z]);
  k.deco(() => { bone(k, { at: [-10, 1.5, 4], rot: [80, 30, 0], l: 6 }); bone(k, { at: [-33, 1.2, -4], rot: [0, 60, 20], l: 5 }); slipper(k, { at: [-39, 1.4, 2], rot: 30, scale: 1.5, tint: '#ff9fb2', pom: '#fff6e6' }); pennant(k, { at: [-50, 10.6, 22], h: 7, tint: '#63e58c' });
    for (const [x, z, s] of [[-12, 66.4, 1], [-46, 58, 1.1], [-54, 36, 0.9], [-52, 4, 1.2]]) k.ball(1, { mat: 'earth', at: [x, -0.4, z], scale: [3.4 * s, 2 * s, 3.2 * s], part: 0.5, seg: 12 }); });
  k.lathe([[1.2, 0], [1.9, 0.5], [2, 2.2], [2.3, 2.4]], { ...gloss('#4f8fd0', [-30, 0.8, 45.4], { rot: [0, 0, 10] }), sides: 14, solid: false }); k.deco(() => N.daisy(k, [-8, 0, 69], { scale: 0.5, seed: 1 }));
}

/** The hole he will come out of again. For two laps it only clears its throat. */
export function spout(k: TrackKit): void {
  const { x, z, r } = SHAFT; k.mover('water column', { solid: false, castShadow: false, motion: (t, p, q, c) => { const y = jetTop(t, c.finalT); p.set(x, y - 60, z); q.setFromAxisAngle(UP, t * 1.6); }, build: () => { k.lathe([[r * 0.52, 0], [r * 0.6, 40], [r * 0.7, 56], [r * 0.82, 60]], { mat: 'jet', sides: 24 }); k.lathe([[r * 0.82, 60], [r * 0.74, 62.2], [r * 0.4, 63.2], [0, 62.6]], { mat: 'puff', sides: 24 }); } });
  for (let i = 0; i < 5; i++) k.mover(`steam ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t * 0.23 + i / 5, 1), a = i * 2.1; p.set(x + Math.sin(a) * (4 + 7 * u), 1 + 24 * u, z + Math.cos(a) * (4 + 7 * u)); const s = Math.sin(Math.PI * clamp01(u * 1.02)); q.setFromAxisAngle(UP, a + u); p.y -= s > 0.03 ? 0 : 200; }, build: () => { for (const [a, b, c, q] of [[0, 0, 0, 1], [2, 0.5, 0.7, 0.75], [-1.7, 0.3, 1, 0.7], [0.3, 1.6, -0.9, 0.7]]) k.ball((3 + (i % 3) * 0.7) * q, { mat: 'puff', at: [a, b, c], seg: 12, squash: 0.85 }); } });
  const at = (deg: number, d: number, y = 0.6): V3 => [x + Math.sin(deg * RAD) * d, y, z + Math.cos(deg * RAD) * d]; notice(k, { at: at(150, 20), rot: 170, w: 9, posts: 2, tilt: 3, scale: 1.2, lines: [['OLD FAITHFUL', 1.4], ['(the dog)', 1]] }); notice(k, { at: at(40, 21), rot: 60, w: 7, posts: 1.8, tilt: -4, lines: [['WAY OUT', 1.4], ['stand clear', 0.9]] });
}
