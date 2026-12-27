// Silent Pill, part 5: the waiting room and the long corridor.
import { Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as H from '../props/home.ts';
import type { TrackKit } from '../kit.ts';
import { BLOOD_ORANGE, BOTTLE, CREAM, DARK, INK, JADE, lamp, matte, metal, MINT, RED, STEEL_, thin, WHITE, wood, YELLOW } from './vet_look.ts';
import type { Gap } from './vet_parts.ts';
import { band, floor, inTurn, plate, scrawl, shell, studs, tubes } from './vet_parts.ts';
import { BEAT, beat, DESK, DRIP, HALL, opened, WAITING, YARD } from './vet_plan.ts';

const M = YARD.marks;
/** Doors that change their minds on the last lap: the one to the corridor, and the other one. */
const CORRIDOR_DOOR = { x: 32, w: 24, h: 17 } as const, OTHER_DOOR = { z: 54, w: 22, h: 17 } as const;

/** `south` = other windows and doors in the wall towards the car park. */
export function waiting(k: TrackKit, o: { south?: Gap[] } = {}): void {
  const R = WAITING; floor(k, { ...R, x1: 50, z0: 18, z1: 116 });
  shell(k, R, { tint: '#e9edcf', n: [{ c: CORRIDOR_DOOR.x, w: CORRIDOR_DOOR.w, h: CORRIDOR_DOOR.h }], s: o.south ?? [{ c: -78, w: 20, h: 17, frame: null }, { c: -98, w: 14, h: 12, y: 12, frame: null }, { c: -42, w: 20, h: 13, y: 12, frame: null }, { c: -6, w: 20, h: 13, y: 12, frame: null }], e: [{ c: OTHER_DOOR.z, w: OTHER_DOOR.w, h: OTHER_DOOR.h, frame: null }] });
  band(k, YARD, 'line', M.get('door')!, M.get('corridor')!); k.road([{ p: [2, -0.05, 54], w: 9 }, { p: [51, -0.05, 54], w: 9 }], { mat: 'line', thick: 0.08, straight: true, step: 6 });
  tubes(k, [[-84, R.h, 84], [-48, R.h, 56], [-12, R.h, 56], [24, R.h, 56], [-30, R.h, 96], [12, R.h, 96]], 90, 18); for (const [x, z] of [[-76, 82], [-30, 56], [24, 50], [-8, 92]]) k.light([x, R.h - 5, z], '#eaffdc', { radius: 46, intensity: 0.95 });
}

/** A row of the chairs everybody knows: moulded, bolted together, and high enough to run under. */
function chairs(k: TrackKit, at: V3, rot: number, n: number, tint: string): void {
  k.group({ at, rot }, () => { const L = n * 8; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 8; k.box(7, 0.9, 7, { mat: 'gloss', tint, at: [x, 5.6, 0], round: 0.4 }); k.box(7, 8, 0.9, { mat: 'gloss', tint, at: [x, 6.6, -3.4], rot: [-9, 0, 0], round: 0.4 }); } k.box(L, 0.7, 1, { ...metal(STEEL_, [0, 4.9, 0]) }); for (const s of [-1, 1]) for (const z of [-2.6, 2.6]) k.box(0.7, 5, 0.7, { ...metal(STEEL_, [s * (L / 2 - 1), -0.14, z]) }); });
}
/** The straight line across the bend leads under them. Somebody is hiding there already. */
export const UNDER: V3[] = [[-71, 0, 100], [-54, 0, 91], [-36, 0, 79], [-19, 0, 68], [-7, 0, 59]];
/** `aside: true` = the table is gone, and half a row of chairs by the south wall. */
export function seats(k: TrackKit, o: { aside?: boolean } = {}): void {
  const yaw = 58; for (const [i, d] of [[0, 0], [1, 9.5]] as const) chairs(k, [-36 + d * 0.53, 0, 82 + d * 0.85], yaw + (i ? 0 : 180), 5, i ? '#e8a04a' : '#3f9f8f');
  chairs(k, [-104, 0, 109], 180, 4, '#3f9f8f'); chairs(k, o.aside ? [32, 0, 109] : [14, 0, 109], 180, o.aside ? 4 : 7, '#e8a04a'); chairs(k, [43, 0, 86], -90, 4, '#3f9f8f');
  H.toyMouse(k, [-40, 6.6, 85], { rot: 40 });
  k.deco(() => { for (const [a, b, c] of [[-46, 86, 0], [-28, 74, 1]] as const) for (const s of [-1, 1]) k.ball(0.5, { mat: 'eyes', at: [a - s * 0.45, 1.2, b + 4 + s * 0.6 + c], seg: 8 }); });
  k.zone('camera', [-33, 2.4, 77], [44, 5, 13], { rot: 58 - 90 + 90, cam: { dist: 0.72, height: 0.45 } });
  // magazines and a table for them
  if (!o.aside) { k.box(12, 0.8, 9, { ...wood('#b98a5a', [6, 5, 84]), round: 0.2 }); for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.8, 5.1, 0.8, { ...wood('#8a6038', [6 + s * 5, -0.14, 84 + z * 3.6]) }); H.bookStack(k, [3.6, 5.8, 84], { n: 5 }); H.book(k, [8.4, 5.8, 84], { pose: 'open', rot: 20 }); }
}

/** The reception: a long desk round the outside of the bend, with a hatch, a bell, and a queue number for everybody. */
export function desk(k: TrackKit, o: { back?: boolean } = {}): void {
  const P = DESK.pts.map((q) => ({ p: q.p, w: q.w }));
  k.matLike('desktop', 'line', { glsl: `float a = abs(uv.x), w = fwidth(uv.x) + .02; vec3 c = vec3(.93,.72,.44)*(.92 + .14*noise(vec2(uv.x*2.6, uv.y*.22))); c = mix(c, vec3(.16,.36,.30), smoothstep(-w, w, a - 3.9)); albedo *= c; emissive += albedo*.24; albedo = mix(albedo, albedo*vec3(.95,.5,.34), uWear.x*.8);` });
  k.road(P, { mat: 'desktop', thick: 0.9, side: 'gloss', tint: 1, step: 2 }); k.sweep(P, [[3.6, -8.1], [3.6, -0.9]], { mat: 'panel', step: 3, smooth: false }); k.sweep(P, [[-3.6, -0.9], [-3.6, -8.1]], { mat: 'panel', step: 3, smooth: false });
  const a = DESK.pts[0], b = DESK.pts[DESK.pts.length - 1]; k.box(8, 7.3, 0.9, { mat: 'gloss', tint: '#ffcf7a', at: [a.p[0], -0.14, a.p[2] - 0.3] }); k.box(7.2, 7.4, 0.8, { mat: o.back ? 'gloss' : 'panel', tint: o.back ? '#ffcf7a' : undefined, at: [b.p[0] - 0.8, -0.14, b.p[2] - 0.4], rot: 66 });
  k.boostPad([-93, 8.03, 66], o.back ? 0 : 180, { w: 5, l: 7 }); k.boostPad([-62, 8.03, 32], o.back ? -90 : 90, { w: 5, l: 7 });
  plate(k, 'RECEPTION', [-88.9, 4.4, 66], 90, [12, 2.6], { bg: CREAM }); plate(k, 'RING FOR SERVICE\n(service will hide)', [-70, 4.4, 36.4 + 4.2 - 5.7], 0, [15, 3.4], { bg: '#f2e6c0', fg: INK, font: 'hand' });
  // behind the desk: files on every wild animal in town
  H.shelf(k, [-118, -0.1, 62], { rot: 90, w: 22, h: 25, d: 5, n: 5, fill: 'books' }); H.shelf(k, [-60, -0.1, 23.4], { w: 26, h: 24, d: 4.4, n: 5, fill: 'mixed' }); H.shelf(k, [-28, -0.1, 23.4], { w: 20, h: 24, d: 4.4, n: 5, fill: 'books' });
  k.blocker(18, 36, 20, { at: [-112, 0, 30] });
  // the ticket machine
  k.group({ at: [-60, 0, 111], rot: 180 }, () => { k.cyl(1, 9, { ...metal(STEEL_, [0, -0.14, 0]), sides: 10 }); k.box(7, 8, 4, { mat: 'gloss', tint: RED, at: [0, 8, 0], round: 0.8 }); k.box(3.4, 0.5, 1.2, { ...matte(DARK, [0, 10, 2]), solid: false }); k.quad([-1.2, 6.8, 2.5], [1.2, 6.8, 2.9], [1.2, 10.2, 2.1], [-1.2, 10.2, 2.1], { ...thin(WHITE), solid: false }); });
  k.sign({ at: [-60, 8.3, 108.4], rot: 180, size: [2.3, 1.5], text: '4,444', fg: INK, font: 'pixel' }); plate(k, 'TAKE A NUMBER', [-60, 14, 108.85], 180, [6.4, 1.6], { fg: WHITE, bg: RED });
}

/** What hangs on the walls of a waiting room. */
export function walls(k: TrackKit, o: { exam?: string } = {}): void {
  const R = WAITING;
  k.board({ at: [-78, 28.6, R.z0 + 0.4], size: [32, 8.4], fg: '#ff5a48', bg: '#1a1214', small: '#ffb08a', glow: 1.2, words: (t) => inTurn(SERVING, t, 7) }); k.box(34, 10.4, 0.6, { ...matte(DARK, [-78, 23.4, R.z0 + 0.05]), solid: false });
  // the television. A meadow, a well, and no other channel
  k.group({ at: [-18, 21, R.z0 + 3.2], rot: [12, 0, 0] }, () => { k.box(20, 13.4, 1.4, { mat: 'gloss', tint: '#3a3a44', at: [0, -1.2, -2.6], round: 0.4 }); for (const [x, y, w, h] of [[0, 10.6, 20, 1.8], [0, -1.4, 20, 1.8], [-9.2, 0, 1.8, 11], [9.2, 0, 1.8, 11]]) k.box(w, h, 5, { mat: 'gloss', tint: '#3a3a44', at: [x, y, 0], round: 0.3 }); k.quad([-8.2, 0.2, -1.4], [8.2, 0.2, -1.4], [8.2, 10.8, -1.4], [-8.2, 10.8, -1.4], { mat: 'telly', solid: false }); k.box(2, 9, 2, { ...metal(STEEL_, [0, 11, -2.6]) }); }); k.light([-18, 26, R.z0 + 12], '#c8e0d8', { radius: 26, intensity: 0.8, flicker: 'neon' });
  plate(k, 'PLEASE DO NOT\nFEED THE TELEVISION', [6, 27, R.z0 + 0.15], 0, [14, 4.4], { fg: RED });
  // posters
  plate(k, 'HANG IN THERE\n(it takes four hours)', [R.x0 + 0.15, 20, 94], 90, [15, 7], { bg: '#f2d98a', fg: INK, font: 'hand' }); plate(k, 'DOGS: PLEASE\nBE ASHAMED OUTSIDE', [28, 25, R.z1 - 0.15], 180, [18, 5.6], { fg: BOTTLE, bg: MINT }); plate(k, 'NINE LIVES?\nASK ABOUT OUR\nTENTH-LIFE PLAN', [R.x1 - 0.15, 24, 92], -90, [15, 8], { fg: WHITE, bg: JADE });
  scrawl(k, 'it’s just a check-up it’s just a check-up it’s just\na check-up it’s just a check-up it’s just a check-up\nit’s just a check-up it’s JUST a check-up it’s just', [R.x1 - 0.1, 31.4, 54], -90, [33, 5], INK); H.wallClock(k, [R.x1 - 0.1, 26, 74], { rot: -90, r: 3.6, time: [4, 44] });
  scrawl(k, 'THEY’RE HEEERE\n(the fleas)', [R.x0 + 0.12, 28, 74], 90, [18, 5], RED, 'brush');
  plate(k, o.exam ?? 'EXAMINATION', [CORRIDOR_DOOR.x, 20.4, R.z0 + 0.5], 0, [18, 3.4], { fg: WHITE, bg: BOTTLE }); plate(k, 'THE OTHER DOOR', [R.x1 - 0.5, 20.4, OTHER_DOOR.z], -90, [18, 3.4], { fg: WHITE, bg: '#7a2a2a' });
  siren(k); k.sign({ at: [CORRIDOR_DOOR.x - 15.4, 12, R.z0 + 0.15], size: [5, 5], icon: 'arrowL', fg: '#e0554a' }); for (const [x, z, r] of [[-119, 104, 0], [44, 26, 1], [-14, 25, 2]] as const) H.plant(k, [x, -0.1, z], { kind: r === 1 ? 'snake' : 'monstera', scale: 2 });
}
/** What makes the noise, over the door to the corridor. It is only a drill. */
function siren(k: TrackKit): void {
  const x = 25.5, y = 26.4, z = WAITING.z0; k.deco(() => { k.box(3, 3, 1, { ...metal('#8f9a98', [x, y - 1.5, z + 0.5]) }); k.cyl(1.5, 1.4, { ...matte(DARK, [x, y + 1.5, z + 2.4]), sides: 14 }); for (const s of [-1, 1]) k.group({ at: [x, y, z + 2.2], rot: [0, 0, s * -90] }, () => k.lathe([[0.7, 0.6], [1, 2.4], [2.5, 4.6]], { mat: 'gloss', tint: YELLOW, sides: 16, solid: false })); });
  k.mover('beacon', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, y + 4, z + 2.4); q.setFromAxisAngle(UP, t * 5); }, build: () => { k.ball(1.25, { ...lamp('#ff3a2a', [0, 0, 0]), seg: 12 }); k.box(2.5, 2.1, 0.5, { ...metal(STEEL_, [0, -1, -0.95]) }); for (const s of [-1, 1]) k.cone(0.9, 5, { mat: 'lamp', tint: '#ff7a5a', at: [s * 6, 0, 0], rot: [0, 0, s * 90], sides: 8 }); } });
  plate(k, 'THIS IS ONLY A DRILL\n(for teeth)', [40, y + 0.6, z + 0.15], 0, [16, 4.6], { fg: WHITE, bg: '#b8352c' });
}
const SERVING = [{ big: 'NOW SERVING 4', small: 'your number: 4,444' }, { big: 'NOW SERVING 4', small: 'please stay calm' }, { big: 'NOW SERVING 4', small: 'number 3 is still under the sofa' }, { big: 'IT IS JUST A CHECK-UP', small: 'it is just a check-up. it is just a che' }];

/** The two doors that swap places when the last lap begins: the corridor closes, and behind the other door there is nothing for a while. */
export function doors(k: TrackKit, o: { swap?: boolean } = {}): void {
  const { x, w, h } = CORRIDOR_DOOR, z = WAITING.z0 - 1;
  const S = o.swap !== false, final = (c: MotionContext): number => (S ? c.finalT : -1); if (S) k.mover('shutter', { motion: (_t, p, q, c) => { p.set(x, h - 0.4 - (h - 0.4) * opened(c, 2.2, 3.4), z); q.identity(); }, build: () => { for (let i = 0; i < 9; i++) k.box(w + 1, h / 9 - 0.12, 0.9, { ...metal(i % 2 ? '#8f9a98' : '#7a8684', [0, (i * h) / 9, 0]), surf: 'slick' }); k.box(w + 1.2, 0.8, 1.6, { ...matte(YELLOW, [0, -0.06, 0]), surf: 'slick' }); } });
  k.box(w + 3, 3.4, 3, { ...metal('#6f7a78', [x, h + 0.4, z - 1.8]), solid: false });
  const X = WAITING.x1 + 1; // two wings, chained; on the last lap they are not
  for (const s of [-1, 1]) k.mover(`other${s}`, { motion: (t, p, q, c) => { const a = S ? opened(c, 1.4, 2.6) : 0, shake = final(c) < 0 && t % 9 > 7.6 ? 0.035 * Math.sin(t * 42) : 0; p.set(X, 0, OTHER_DOOR.z + s * (OTHER_DOOR.w / 2)); q.setFromAxisAngle(UP, s * (1.75 * a + Math.abs(shake))); }, build: () => {
    const L = OTHER_DOOR.w / 2 - 0.06; k.box(1.4, OTHER_DOOR.h - 0.1, L, { mat: 'gloss', tint: '#8a3a34', at: [0, 0, (-s * L) / 2], surf: 'slick' }); k.box(1.7, 6, L - 3.4, { mat: 'lamp', tint: BLOOD_ORANGE, at: [0, 9, (-s * L) / 2], solid: false }); for (let i = 0; i < 3; i++) k.box(1.9, 6.4, 0.5, { ...matte('#5a2622', [0, 8.8, -s * (2.6 + i * 2.9)]), solid: false }); k.box(2, 2.4, 1, { ...metal('#d8c89a', [0, 5.6, -s * (L - 1.2)]), solid: false });
  } });
  k.mover('chain', { solid: false, motion: (t, p, q, c) => { const f = Math.max(0, final(c) - 0.9); p.set(X - 1.2, 7 - 26 * f * f, OTHER_DOOR.z); q.setFromAxisAngle(UP, final(c) < 0 && t % 9 > 7.6 ? 0.03 * Math.sin(t * 40) : 0); }, build: () => { for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.torus(0.9, 0.26, { ...metal('#aeb4b0', [0, s * (i - 4) * 0.62, (i - 4) * 1.9]), rot: [i % 2 ? 0 : 90, 90, s * 18], seg: 8, sides: 5 }); k.box(1.2, 3, 2.6, { mat: 'gloss', tint: YELLOW, at: [-0.5, -1.5, 0], round: 0.4 }); } });
  k.light([X - 5, 2, OTHER_DOOR.z], '#ff4a2a', { radius: 17, intensity: 1.3, flicker: 'pulse' });
}
const UP = new Vector3(0, 1, 0);

// ---------------------------------------------------------------------------------------------- the corridor

/** `back: true` = the lift is empty, and it works; the rail for the drips is somebody else's; the pad pushes the other way. */
export function corridor(k: TrackKit, o: { back?: boolean } = {}): void {
  const R = HALL; floor(k, { ...R, x0: 19, x1: 48, z1: 14 });
  shell(k, { ...R, z1: 18 }, { tint: '#e6cf9a', t: 1, s: null, w: [{ c: -112, w: 28, h: 24, frame: null }], e: [{ c: -8, w: 15, h: 17 }, { c: BEAT.z, w: 15, h: 18 }], n: [{ c: 32, w: 13, h: 13 }] });
  band(k, YARD, 'carpet', M.get('corridor')!, YARD.pts.length - 1, { lift: 0.03 }); studs(k, YARD, { every: 12, off: 9.4, from: 0.735, to: 0.925, lift: -0.1 });
  tubes(k, [2, -26, -54, -82, -108].map((z): V3 => [32, R.h, z])); for (const z of [4, -34, -72, -106]) k.light([32, R.h - 4, z], '#f4ffd8', { radius: 40, intensity: 0.9, flicker: z === -34 ? 'neon' : undefined });
  k.deco(() => { for (const x of [R.x0, R.x1]) { const s = x === R.x0 ? 1 : -1; k.box(0.7, 1.4, 104, { ...wood('#a8744a', [x + s * 0.4, 8.6, -36]) }); } });
  // the lift. It is what everybody is afraid of: it has let go of something, and it is only dinner
  k.group({ at: [48.4, 0, -8], rot: -90 }, () => { if (!o.back) k.box(17, 19, 14, { ...matte('#2a1c20', [0, -0.2, -8]), solid: false }); if (!o.back) k.blocker(17, 19, 1, { at: [0, 0, -1.2] }); });
  const heap: V3[] = [[42, 7.2, -9.5], [42, 6.6, -5], [42, 3.4, 5], [42, 0.4, 14], [42, -0.3, 16]]; if (!o.back) { k.sweep(heap.map((p) => ({ p })), [[-5.9, 1.4], [-2.8, 0.2], [1.6, 0], [2.7, -0.5], [3.5, -2], [3.7, -10]], { mat: 'kibble', step: 2, surf: { type: 'ramp', foot: 'stone' } }); k.sweep([{ p: [42, 7.2, -9.5] }, { p: [42, 3, -13.5] }, { p: [42, -1.4, -16] }], [[-3.7, -10], [-3.5, -2], [-2.7, -0.5], [-1.6, 0], [2.8, 0.2], [5.9, 1.4]], { mat: 'kibble', step: 2 }); }
  for (const s of [-1, 1]) k.box(1.2, 16.6, 7.2, { ...metal('#d8b46a', [48.9, 0, -8 + s * (o.back ? 11 : 7.6)]), surf: 'slick' }); plate(k, 'LIFT', [47.85, 20.6, -8], -90, [8, 3], { fg: '#ffd84a', bg: '#3a2420' });
  plate(k, 'THE LIFT IS\nPERFECTLY SAFE', [47.9, 13, 12], -90, [10, 4], { fg: INK, bg: '#f2e6c0', font: 'hand' });
  // the rail for the drips
  if (!o.back) k.rail(DRIP.pts.map((q) => q.p), { mat: 'metal', tint: '#eef4ee', r: 0.32 }); k.deco(() => { for (let i = 0; i < 6; i++) { const z = -26 - i * 11; k.cyl(0.22, o.back ? 17.4 : 16.6, { ...metal(STEEL_, [o.back ? 45.2 : 42, o.back ? 9.6 : 10.4, z]), sides: 6 }); if (o.back) k.box(3.4, 0.3, 0.3, { ...metal(STEEL_, [43.6, 9.5, z]) }); /* beside whoever rides it, not through them */ if (i % 2) { k.box(1.9, 3, 0.8, { ...lamp(i % 4 === 1 ? '#a8f0d8' : '#ffd0a0', [42, 6.2, z]), round: 0.3 }); k.cyl(0.12, 1.4, { ...metal(STEEL_, [42, 9, z]), sides: 5 }); } } });
  // the board of cork: all the notices nobody has read, and a perfectly good wall
  k.box(0.9, 9, 82, { mat: 'cork', at: [R.x0 + 0.35, 2.2, -36] }); k.deco(() => { for (const y of [1.8, 11]) k.box(1.3, 0.7, 83.4, { ...wood('#a8744a', [R.x0 + 0.5, y, -36]) }); for (const z of [-77.6, 5.6]) k.box(1.2, 9.8, 0.8, { ...wood('#a8744a', [R.x0 + 0.5, 1.85, z]) }); });
  const notes = ['LOST:\none human', 'NO RUNNING\n(floor)', 'please stop\nreading this', 'FOUND:\nanother human', 'free kittens\n(they escaped)', 'it is behind\nyou (the bill)', 'WANTED:\nlap']; notes.forEach((t, i) => plate(k, t, [R.x0 + 0.95, 8.4 - (i % 3) * 1.9, 0 - i * 12], 90, [6.4, 3.4], { fg: INK, bg: ['#fff6c8', '#ffd0d8', '#d0f0ff'][i % 3], font: 'hand', shape: 'rect' }));
  k.boostPad([32, 0.06, -38], o.back ? 0 : 180, { w: 7, l: 8 });
}

/** A toy mouse on a shelf at the end of the board. The nearer he is, the more it trembles; everybody who has ever owned a certain kind of radio knows what that means. */
export function squeaker(k: TrackKit): void {
  const at: V3 = [HALL.x0 + 2.6, 7.4, -87]; k.box(4.4, 0.7, 11, { ...wood('#a8744a', [at[0] - 0.4, at[1] - 0.7, at[2]]), surf: 'slick' }); plate(k, 'SQUEAKS WHEN\nHE IS NEAR', [HALL.x0 + 0.15, 14.6, -87], 90, [12, 4.2], { fg: RED });
  k.mover('squeaker', { solid: false, motion: (t, p, q, c) => { const near = c.finalT >= 0 ? 0 : beat(t).k ** 2; p.set(at[0], at[1] + 0.5 * near * Math.abs(Math.sin(t * 34)), at[2] + 0.12 * near * Math.sin(t * 57)); q.setFromAxisAngle(UP, 1.1 + 0.28 * near * Math.sin(t * 41)); }, build: () => k.deco(() => {
    k.ball(1.5, { mat: 'wool', tint: '#c8b8d8', at: [0, 1.25, 0], scale: [0.95, 0.85, 1.55], seg: 16 }); for (const s of [-1, 1]) { k.ball(0.75, { mat: 'wool', tint: '#ff9ab0', at: [s * 0.95, 2.5, 1.1], scale: [1, 1, 0.35], seg: 12 }); k.ball(0.2, { ...matte(DARK, [s * 0.55, 1.75, 2.2]), seg: 7 }); } k.ball(0.3, { ...matte('#ff7f96', [0, 1.3, 2.4]), seg: 8 }); k.tube([[0, 1, -2], [0.5, 0.5, -3.4], [-0.4, 0.4, -4.6]], 0.2, { ...matte('#ff9ab0'), sides: 6 }); }) });
}

/** At the far end of it, in the middle: two of them. They only want to have a nap, and they want you to come too. */
export function nook(k: TrackKit): void {
  k.box(17, 1.2, 13, { mat: 'lino', at: [32, -1.34, -135.5] }); k.wall([24.5, -141], [39.5, -141], { mat: 'clinic', tint: '#c98a7a', h: 14, t: 1.4 }); for (const x of [24.8, 39.2]) k.wall([x, -141], [x, -130], { mat: 'clinic', tint: '#c98a7a', h: 14, t: 1 }); k.box(17, 1, 13, { mat: 'ceiling', at: [32, 13.4, -135.5] });
  k.cyl(6, 1.6, { mat: 'wool', tint: '#8fb8d8', at: [32, -0.1, -134], sides: 24, r2: 6.2 }); k.torus(6, 1.2, { mat: 'wool', tint: '#6f98c0', at: [32, 1.4, -134], seg: 24, sides: 8 }); k.light([32, 11, -132], '#d8ecff', { radius: 20, intensity: 1.3 });
  plate(k, 'COME AND NAP WITH US', [32, 16.4, -127.85], 0, [22, 2.8], { fg: INK, bg: '#d8ecff', font: 'serif' }); scrawl(k, 'for ever. and ever. and ever.\n(till five)', [32, 21, -127.85], 0, [22, 3.8], RED);
  k.blocker(12, 14, 1, { at: [32, 0, -128.6] });
}
