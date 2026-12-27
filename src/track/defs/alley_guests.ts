// Nine-Volt Alley: the people in the noodle bar, seen from the counter. Twenty units to the metre, so a guest is a landscape with an elbow. Their solid shapes are in alley_bar.ts; these are what one sees.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { arch, clay } from './alley_clay.ts';
import { P } from './alley_city.ts';
import { INK } from './alley_signs.ts';

const X = new Vector3(1, 0, 0), sway = new Quaternion(), SIZE = 10;

export function guests(k: TrackKit, seats: number[], v: number): void {
  const d = { solid: false } as const;
  k.prop('guestCoat', () => { k.add(clay((f) => { f.ellipsoid([0, 1.2, 0], [0.56, 0.32, 0.42]).ellipsoid([0, 1.75, 0.02], [0.56, 0.6, 0.4], { k: 0.25 }).ellipsoid([0, 2.16, 0], [0.62, 0.26, 0.33], { k: 0.2 }).cone([0, 2.3, 0.03], [0, 2.6, 0.07], 0.27, 0.23, { k: 0.12 }); for (const q of [-1, 1]) f.cone([q * 0.28, 1.12, 0.1], [q * 0.3, 1.14, 0.4], 0.27, 0.23, { k: 0.12 }).cone([q * 0.3, 1.08, 0.4], [q * 0.26, 0.1, 0.24], 0.2, 0.13, { k: 0.06 }); }, [-0.9, -0.1, -0.7], [0.9, 2.8, 0.9], 0.1), { mat: 'guest', scale: SIZE, ...d }); });
  k.prop('guestHead', () => {
    k.add(clay((f) => { f.cone([0, 2.42, 0.06], [0, 2.8, 0.1], 0.17, 0.17, {}).ellipsoid([0, 3.06, 0.14], [0.38, 0.43, 0.42], { k: 0.08 }).ellipsoid([0, 2.84, 0.25], [0.28, 0.23, 0.28], { k: 0.15 }).ellipsoid([0, 2.99, 0.6], [0.075, 0.1, 0.1], { k: 0.05 }); for (const q of [-1, 1]) f.ellipsoid([q * 0.39, 3, 0.12], [0.06, 0.13, 0.08], { k: 0.04 }).ellipsoid([q * 0.22, 2.9, 0.46], [0.1, 0.09, 0.08], { k: 0.08 }); }, [-0.6, 2.2, -0.45], [0.6, 3.6, 0.85], 0.085), { mat: 'guest', scale: SIZE, ...d });
    for (const q of [-1, 1]) { arch(k, [q * 1.75, 30.2, 5.45], 0.8, 0.2, { yaw: q * 18 }); k.box(1.9, 0.42, 0.4, { mat: 'dark', at: [q * 1.75, 32.1, 5.1], rot: [-16, q * 18, q * -7], ...d }); }
    arch(k, [0, 28.5, 5.5], 1.05, 0.18, { turn: 180, deep: 0.35 });
  });
  k.prop('guestHair', () => k.add(clay((f) => { f.ellipsoid([0, 3.18, 0.04], [0.45, 0.42, 0.44]).ellipsoid([0, 2.86, -0.16], [0.4, 0.36, 0.26], { k: 0.12 }); for (const q of [-1, 1]) f.ellipsoid([q * 0.4, 3.02, 0.02], [0.09, 0.26, 0.17], { k: 0.08 }); }, [-0.7, 2.3, -0.6], [0.7, 3.8, 0.7], 0.11), { mat: 'guest', scale: SIZE, ...d }), { shadow: false });
  const who = [{ coat: '#3c2168', skin: '#a5615a', hair: '#1c1030' }, { coat: '#17405e', skin: '#7d4648', hair: '#2a1a3a' }, { coat: '#5e1d3c', skin: '#b87464', hair: '#8d86a8' }];
  for (const [i, u] of seats.entries()) { const o = { at: P(u, 0, v), rot: 0, solid: false }, w = who[i]; k.place('guestCoat', { ...o, tint: w.coat as '#fff' }); k.place('guestHead', { ...o, tint: w.skin as '#fff' }); k.place('guestHair', { ...o, tint: w.hair as '#fff' }); }

  // one eats: up, down, up, down, and the noodles never end
  const arm: V3 = [-(seats[0]) + 5.4, 23, v + 1];
  k.mover('slurp', { ...d, motion: (t, p, q) => { p.set(...arm); q.copy(sway.setFromAxisAngle(X, -0.15 + 0.15 * Math.cos(t * 1.9) - 0.02 * Math.sin(t * 5.7))); }, build: () => {
    k.tube([[0, 0, 0], [3.4, -2.6, 4], [2.4, 1.8, 7.8]], (x) => 1.75 - 0.35 * x, { mat: 'guest', tint: who[0].coat as '#fff', sides: 10 }); k.ball(1.7, { mat: 'guest', tint: who[0].coat as '#fff', at: [3.35, -2.4, 4.1], seg: 10 }); k.ball(1.45, { mat: 'guest', tint: who[0].skin as '#fff', at: [2.4, 2.4, 8.5], scale: [1, 0.85, 1.15], seg: 12 });
    for (const q of [-0.35, 0.35]) k.tube([[2.4 + q, 5.6, 6.4], [2.4 + q * 0.5, -0.9, 10.6]], 0.17, { mat: 'boards', sides: 6, straight: true, step: 20 });
    for (let j = 0; j < 7; j++) { const x = 1.9 + ((j * 5) % 7) * 0.16, z = 9.9 + ((j * 3) % 7) * 0.11; k.tube([[x, -0.2, z], [x + 0.2 * Math.sin(j * 2), -2.4, z + 0.2 * Math.cos(j)], [x, -4.6, z]], 0.15, { mat: 'noodles', sides: 5, step: 1.1 }); } k.ball(0.75, { mat: 'noodles', at: [2.4, -0.3, 10.2], scale: [1, 0.55, 0.8], seg: 8 });
  } });
  // one reads something on his telephone, under headphones with ears
  k.group({ at: P(seats[1], 0, v) }, () => k.deco(() => {
    for (const q of [-1, 1]) { k.cyl(1.7, 1.3, { mat: 'steelTrain', at: [q * 3.7, 30, 1.2], rot: [0, 0, q * -90], sides: 14 }); k.torus(1.5, 0.3, { mat: 'cyan', at: [q * 5.05, 30, 1.2], rot: [0, 0, 90], sides: 6, seg: 14 }); }
    k.box(3.4, 5.6, 0.6, { mat: 'dark', at: [-1, 17.6, 9.3], rot: [-30, 180, 0], round: 0.25 }); k.box(3, 5, 0.1, { mat: 'lamp', tint: '#a8e8ff', at: [-1, 17.95, 8.95], rot: [-30, 180, 0] }); k.ball(1.4, { mat: 'guest', tint: who[1].skin as '#fff', at: [-1.7, 18, 10], scale: [1.3, 0.9, 0.7], seg: 12 });
    k.sign({ at: [-1, 20.35, 10.3], rot: [-30, 0, 0], size: [2.4, 2.4], icon: 'paw', fg: '#ff4fa8', glow: 0.9 });
  }));
  // and one has the evening paper
  k.group({ at: P(seats[2], 0, v) }, () => k.deco(() => {
    k.group({ at: [4.6, 20.4, 7.6], rot: [-8, -30, 0] }, () => {
      for (const q of [-1, 1]) k.box(6, 8.6, 0.16, { mat: 'paint', tint: '#d9cfd6', at: [q * 2.95, 0, 0.55], rot: [0, q * 14, 0] });
      k.sign({ at: [2.95, 6.1, 0.72], rot: [0, 14, 0], size: [5.4, 3.4], text: 'CAT WINS\nAGAIN', font: 'serif', fg: INK }); k.sign({ at: [2.95, 2.4, 0.72], rot: [0, 14, 0], size: [5, 3], text: 'DOG: "I LET HIM"', font: 'serif', fg: INK }); k.sign({ at: [-2.95, 6.7, 0.72], rot: [0, -14, 0], size: [5.2, 2], text: 'THE DAILY NAP', font: 'serif', fg: '#7a2038' }); k.sign({ at: [-2.95, 2.8, 0.72], rot: [0, -14, 0], size: [4.6, 5], icon: 'cat', fg: INK });
      k.ball(1.25, { mat: 'guest', tint: who[2].skin as '#fff', at: [5.4, 1.6, 0.4], scale: [0.7, 1, 1], seg: 10 });
    });
    k.tube([[5.5, 22.6, 0.6], [9, 18.6, 4], [9.4, 21.4, 9.4]], (x) => 1.75 - 0.3 * x, { mat: 'guest', tint: who[2].coat as '#fff', sides: 10 });
    for (const q of [-1, 1]) k.torus(1.15, 0.16, { mat: 'gold', at: [q * 1.75, 30.5, 5.55], rot: [82, q * 12, 0], sides: 5, seg: 14 }); k.box(0.9, 0.2, 0.2, { mat: 'gold', at: [0, 30.6, 5.85] });
  }));
  for (const i of [0, 2]) { const o = { mat: 'guest', tint: who[i].coat as '#fff', ...d }; k.ball(1.62, { ...o, at: P(seats[i] + 7, 21.4, v + 9.4), seg: 10 }); k.ball(1.62, { ...o, at: P(seats[i] + 7.4, 21.4, v + 6.4), seg: 10 }); }
  // the waiter: moustache, bow tie, no hurry. The cook: whites, and a red scarf
  k.group({ at: P(-167, 0, v) }, () => { k.place('guestHead', { at: [-1.2, -4.4, -0.8], tint: '#9a5a56', solid: false }); k.deco(() => {
    for (const q of [-1, 1]) { k.tube([[-1.2, 23.9, 5.1], [-1.2 + q * 1.5, 23.5, 5], [-1.2 + q * 2.8, 24.5, 4.2]], (x) => 0.42 - 0.3 * x, { mat: 'dark', sides: 6 }); k.cone(1, 1.6, { mat: 'coral', at: [-1.2 + q * 1.7, 20.2, 3.7], rot: [0, 0, q * 90], sides: 6 }); }
    k.ball(3.85, { mat: 'dark', at: [-1.2, 27.4, -0.4], scale: [1, 0.8, 1], seg: 16 }); k.box(5.2, 8.5, 0.5, { mat: 'chef', at: [0, 10, 3.9], round: 0.2 }); for (const y of [13.4, 15.6]) k.ball(0.35, { mat: 'gold', at: [0, y, 4.5], seg: 6 });
  }); });
  k.group({ at: P(-172, 0, -46), rot: 90 }, () => { k.place('guestCoat', { at: [0, 2.2, 0.4], scale: [1.16, 0.94, 1.12], tint: '#e8ddea', solid: false }); k.place('guestHead', { at: [0, 0.6, 0], scale: 1.02, tint: '#b87464', solid: false }); k.deco(() => { k.torus(2.9, 0.9, { mat: 'lacquer', at: [0, 24.7, 0.8], rot: [12, 0, 0] }); for (const q of [-1, 1]) for (const y of [14, 17, 20]) k.ball(0.42, { mat: 'gold', at: [q * 1.7, y, 5.2 - (y - 14) * 0.05], seg: 6 }); }); });
}

/** The kitchen's side of the wall, in the bend: pans, ladles, garlic and papers. */
export function kitchenWall(k: TrackKit): void {
  const u = -209.4; k.deco(() => {
    k.tube([P(u, 30.6, -24.5), P(u, 30.6, -11.5)], 0.22, { mat: 'steelTrain', sides: 6, straight: true, step: 20 }); for (const v of [-24, -18, -12]) k.box(1.6, 0.3, 0.3, { mat: 'steelTrain', at: P(u - 0.8, 30.5, v) });
    for (const [i, v] of [-23, -20, -16.6, -13.4].entries()) { const r = [1.3, 1.9, 1.55, 1.1][i], y = 26.6; k.box(0.24, 3.4, 0.36, { mat: 'dark', at: P(u, y + r * 0.8, v) }); k.cyl(r, 0.7, { mat: i % 2 ? 'gold' : 'iron', at: P(u - 0.2 + (i % 2) * 0.05, y - r * 0.2, v), rot: [0, 0, 90], sides: 18 }); k.cyl(r * 0.8, 0.1, { mat: 'dark', at: P(u + 0.62, y - r * 0.2, v), rot: [0, 0, 90], sides: 18 }); }
  });
  for (const [v, y, w, h, r, text] of [[16, 31.5, 6, 4.4, 3, 'HYGIENE: 9/9\n(LIVES)'], [23, 31.2, 5, 5.4, -4, 'EMPLOYEE OF THE\nMONTH: THE CAT\n(AGAIN)']] as const) k.sign({ at: P(-210.8, y, v), rot: [0, -90, r], size: [w, h], text, font: 'hand', fg: INK, bg: '#fff1dc', border: '#ffbe3d' });
  // somebody stepped in the soy sauce, and somebody else put down a wet glass
  for (let i = 0; i < 13; i++) { const a = (i / 12) * 1.9 - 0.28, r = 22.6 + (i % 2 ? 0.75 : -0.75), y = 20.09, out = Math.max(0, -a) * r; k.sign({ at: P(-176 - Math.sin(Math.max(0, Math.min(a, 1.5))) * r + out, y, -22 + Math.cos(Math.max(0, Math.min(a, 1.5))) * r - Math.max(0, a - 1.5) * r), rot: [-90, 90 + Math.min(1.5, Math.max(0, a)) * 57.3 + 180, 0], size: [1.5, 1.5], icon: 'paw', fg: '#7a3322' }); }
  k.deco(() => { for (const [u, v, r] of [[-183, -4.2, 1.5], [-181.4, -2.6, 1.2], [-196, -14, 1.5]]) k.torus(r, 0.09, { mat: 'counterEdge', at: P(u, 20.03, v), sides: 4, seg: 20, scale: [1, 0.4, 1] }); });
  k.lathe([[1.74, 1.4], [1.76, 3.9]], { mat: 'paint', tint: '#fff1dc', at: P(-151, 20, 6.2), sides: 14, ...{ solid: false } }); k.sign({ at: P(-149.2, 22.7, 5.9), rot: -84, size: [2.2, 2.2], text: 'SOY\nNOT MILK', font: 'hand', fg: '#7a2038' });
}

/** On the wall behind the bend: a clock that has seen it all, eyes left, eyes right, and a tail for a pendulum. */
export function catClock(k: TrackKit): void {
  const at = P(-210.6, 47.4, 20.4), face = (fn: () => void) => k.group({ rot: -90 }, fn);
  k.group({ at, rot: -90 }, () => k.deco(() => {
    k.ball(4.6, { mat: 'dark', at: [0, 0, 0.4], scale: [1, 1, 0.32], seg: 22 }); k.ball(3.1, { mat: 'dark', at: [0, 5.7, 0.5], scale: [1.12, 0.92, 0.42], seg: 18 }); for (const q of [-1, 1]) { k.cone(1.35, 2.6, { mat: 'dark', at: [q * 2.1, 7.6, 0.5], rot: [0, 0, q * -18], sides: 8 }); k.ball(1.02, { mat: 'paint', tint: '#fff1dc', at: [q * 1.25, 6.1, 1.65], scale: [0.85, 1.05, 0.4], seg: 14 }); k.cone(0.9, 1.3, { mat: 'coral', at: [q * 0.95, 1.55 + 1.7, 1.9], rot: [0, 0, q * 90], sides: 6 }); for (const y of [0, 0.5]) k.tube([[q * 0.8, 4.7 + y * 0.3, 1.8], [q * 4, 4.4 + y * 1.4, 1.6]], 0.07, { mat: 'white', sides: 4, step: 4 }); }
    k.ball(0.38, { mat: 'coral', at: [0, 5.1, 1.95], seg: 8 }); k.cyl(3.6, 0.3, { mat: 'paint', tint: '#fff1dc', at: [0, 0, 1.5], rot: [90, 0, 0], sides: 26 }); k.torus(3.65, 0.25, { mat: 'gold', at: [0, 0, 1.75], rot: [90, 0, 0], sides: 6, seg: 26 });
    for (let h = 0; h < 12; h++) { const a = (h * Math.PI) / 6; k.box(h % 3 ? 0.16 : 0.32, 0.7, 0.1, { mat: 'dark', at: [Math.sin(a) * 2.9 - 0, Math.cos(a) * 2.9 - 0.35, 1.8] }); }
    k.box(0.36, 2.1, 0.12, { mat: 'dark', at: [0, 0, 1.92], rot: [0, 0, 33] }); k.box(0.26, 2.9, 0.12, { mat: 'dark', at: [0, 0, 2], rot: [0, 0, 0] }); k.sign({ at: [0, -1.3, 1.86], size: [3.4, 0.9], text: 'DINNER O\'CLOCK', font: 'hand', fg: '#7a2038' });
  }));
  const [x, y, z] = at;
  k.mover('clockEyes', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, y, z + 0.42 * Math.tanh(3 * Math.sin(t * Math.PI))); q.identity(); }, build: () => face(() => { for (const s of [-1, 1]) k.ball(0.5, { mat: 'dark', at: [s * 1.25, 6.05, 2], scale: [0.6, 1.25, 0.3], seg: 10 }); }) });
  k.mover('clockTail', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x + 0.4, y - 3.9, z); q.setFromAxisAngle(X, 0.42 * Math.sin(t * Math.PI + 0.5)); }, build: () => face(() => k.tube([[0, 0, 0], [0.2, -3, 0], [-0.4, -5.6, 0], [0.9, -7.2, 0], [2, -6.2, 0]], (s) => 0.62 - 0.12 * s, { mat: 'dark', sides: 8, step: 0.8 })) });
}

export function guestMats(k: TrackKit): void {
  // shapes against the light: dark, with the neon of the street along their edges
  k.mat('guest', { color: '#ffffff', scale: 1, spec: 0.15, glsl: 'float f = pow(1. - abs(dot(normalize(cameraPosition - wpos), n)), 2.4); vec3 rim = mix(vec3(1., .24, .5), vec3(1., .62, .25), smoothstep(-.2, .7, n.y)); emissive = albedo*.25 + rim*f*.75*smoothstep(-.7, .3, n.y + n.x*.4);' });
}
