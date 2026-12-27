// BACKYARD BOLT, along the fence: everybody who lives here has written, painted or grown something on it. And the foot of the oak, where it is always evening.
import type { Hex, V3 } from '../../core/types.ts';
import { shape, vert } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { bed, climber, eyes, onTrunk, plant } from './garden_green.ts';
import { CREAM, RED, SUNNY, flat, gloss } from './garden_looks.ts';
import { FENCES, at, ground, heightAt, off, onFence, way } from './garden_plan.ts';
import { gnome, notice, toadstool } from './garden_things.ts';

const RAD = Math.PI / 180;

export function edges(k: TrackKit): void { mural(k); snailRace(k); posters(k); redDot(k); roses(k); strips(k); }

// ----------------------------------------------------------------------------------------------- things on the fence

/** Straight ahead of whoever comes out of the arch. The artist has gone for more blue. */
function mural(k: TrackKit): void {
  const A: V3 = [-196, 12, 196], L = Math.hypot(42, 57), rot = Math.atan2(57, -42) / RAD; k.group({ at: [A[0], 0, A[2]], rot }, () => { // local -x runs along the fence towards the lane, +z looks into the garden
    const s = shape(), n = 14, a = 5, b = 62, X = (i: number): number => a + ((b - a) * i) / n; for (let i = 0; i <= n; i++) { const top = 11.6 + (0.5 * X(i)) / L; vert(s, -X(i), 2.6, 0, 0, 0, 1, X(i), 0); vert(s, -X(i), top, 0, 0, 0, 1, X(i), top - 2.6); if (i) { const q = i * 2; s.i.push(q - 2, q - 1, q, q, q - 1, q + 1); } } k.add(s, { mat: 'mural', at: [0, 0, 0.46], solid: false });
    k.deco(() => {
      for (const [x, y, w, icon, fg, r] of [[13, 7.4, 6.4, 'fish', '#fff6df', 6], [22, 9.6, 3.4, 'star', SUNNY, 0], [49, 8.6, 5.2, 'fish', '#ff9a7a', -8], [55.5, 6, 3, 'fish', '#ffe27a', 5]] as [number, number, number, 'fish' | 'star', Hex, number][]) k.sign({ at: [-x, y, 0.62], rot: [0, 0, r], size: [w * 1.3, w], icon, fg }); k.sign({ at: [-60.6, 7.6, 0.62], size: [6, 4.4], icon: 'fish', fg: '#a5745a' }); // that one is only sketched
      notice(k, { at: [-64.6, 4.6, 1.6], rot: 0, w: 6.8, posts: 2.2, lines: [['THE SEA', 1.5, '#2f4f8f', 'serif'], ['please do not lick', 0.95]] });
      // two steps, the pot, and who trod in it
      k.group({ at: [-57.6, 3.7, 3], rot: 180 }, () => { for (const e of [-1, 1]) { k.tube([[e * 1.5, 0, -1.2], [e * 1.1, 7.4, 0.6]], 0.2, { ...flat(SUNNY), straight: true, sides: 4, step: 99 }); k.tube([[e * 1.5, 0, 2.6], [e * 1.1, 7.4, 0.9]], 0.16, { ...flat(SUNNY), straight: true, sides: 4, step: 99 }); } for (let i = 1; i < 5; i++) k.box(2.8 - i * 0.12, 0.25, 0.9, flat(CREAM, [0, i * 1.6 - 0.4, -1.2 + i * 0.38])); k.cyl(0.85, 1.4, gloss('#e9edf2', [0, 7.6, 0.7], { sides: 10 })); k.cyl(0.72, 0.1, gloss(BLUEPAINT, [0, 8.95, 0.7], { sides: 10 })); });
      k.cyl(1, 1.7, gloss('#e9edf2', [-53, 4.7, 5.6], { rot: [0, 40, 84], sides: 10 }));
    });
  });
  // from the fallen pot over the road and away. Nobody has asked whose they are
  const y = (x: number, z: number): number => ground(x, z) + 0.08; const P: [number, number][] = [[-160.4, 238.4], [-157.8, 236.4], [-155, 235.2]]; k.deco(() => {
    for (const [x, z, w] of [[-161.8, 239.6, 5.2], [-159.4, 238.8, 3]]) k.cyl(w / 2, 0.06, { mat: 'gloss', tint: BLUEPAINT, at: [x, y(x, z), z], rot: 30, scale: [1, 1, 0.66], sides: 12 }); for (const [i, [x, z]] of P.entries()) k.sign({ at: [x, y(x, z) + 0.12, z], rot: [-90, 100 + (i % 2 ? 9 : -9), 0], size: [1.7, 1.7], icon: 'paw', fg: BLUEPAINT });
    for (let i = 0; i < 9; i++) { const p = off(522 + i * 2.6, 5.4 - i * 1.55 + (i % 2 ? 0.9 : -0.9), 0.16); k.sign({ at: p, rot: [-90, at(522 + i * 2.6).yaw + 62, 0], size: [1.7, 1.7], icon: 'paw', fg: i < 7 ? BLUEPAINT : '#9fc4d4' }); }
  });
}
const BLUEPAINT: Hex = '#3f9fd0';

/** The other race. He is one post further every lap; the crowd is one ladybird. Along the west fence, before the greenhouse. */
function snailRace(k: TrackKit): void {
  const x = -196, y = 8.75, z0 = 66, gap = 15; k.deco(() => {
    k.group({ at: [x + 0.6, y, z0 + gap * 2 + 4] }, () => { for (const s of [-1, 1]) k.cyl(0.16, 4.6, { mat: 'wood', at: [0, 0, s * 1.3], sides: 5 }); k.box(0.12, 1.7, 3.4, { mat: 'flag', at: [0, 3.2, 0], scale: 1 }); }); notice(k, { at: [x + 0.5, 3.2, z0 + gap], rot: 90, w: 13, tilt: -2, lines: [['SNAIL GRAND PRIX', 2.2, RED, 'display'], ['lap 1 of 1', 1.5]] });
    k.ball(0.62, { ...gloss(RED, [x + 0.3, y + 0.1, z0 + gap * 2 + 8]), part: 0.5, seg: 9 }); k.ball(0.3, flat('#2c2036', [x + 0.3, y + 0.25, z0 + gap * 2 + 7.4], { seg: 6 }));
    for (let i = 0; i < 16; i++) k.quad([x - 0.3, y + 0.03, z0 - 8 + i * 0.5], [x + 0.3, y + 0.03, z0 - 8 + i * 0.5], [x + 0.3, y + 0.03, z0 - 7.6 + i * 0.5], [x - 0.3, y + 0.03, z0 - 7.6 + i * 0.5], { ...gloss('#dff4f0') }); // his lane
  });
  k.mover('snail', { solid: false, motion: (t, p, q, c) => { const lap = c.finalT >= 0 ? 2 : Math.min(1, Math.max(0, c.leaderLap - 1)); p.set(x + 0.1, y, z0 + lap * gap + 0.25 * Math.sin(t * 1.1)); q.set(0, 0, 0, 1); }, build: () => {
    k.tube([[0, 0.45, -3], [0, 0.55, -1], [0, 0.6, 1.4], [0, 1.6, 2.6], [0, 2.3, 2.9]], (u) => 0.25 + 0.42 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12)), { ...gloss('#ffd9a8'), sides: 7, step: 1 }); for (const [r, w, a] of [[1.7, 0.8, 0], [1.1, 1, 0.1], [0.55, 1.15, 0.2]]) k.cyl(r, w * 1.5, { ...gloss(a ? (a > 0.15 ? '#ffb070' : '#e8574a') : '#ff8f5a', [w * 0.75, 2.1 + a, -0.6], { rot: [0, 0, 90] }), sides: 12 });
    for (const s of [-1, 1]) { k.cyl(0.08, 1.1, { ...flat('#ffd9a8', [s * 0.2, 2.5, 3], { rot: [16, 0, -s * 16] }), sides: 4 }); k.ball(0.26, { ...gloss('#2c2036', [s * 0.5, 3.6, 3.3]), seg: 6 }); } k.sign({ at: [1.32, 2.1, -0.6], rot: 90, size: [1.7, 1.7], text: '1', fg: CREAM, font: 'display' }); k.torus(0.62, 0.2, { ...flat('#4f8fd0', [0, 1.75, 2.7], { rot: [60, 0, 0] }), seg: 9, sides: 5 });
  } });
}

/** Paper, one nail, no phone number. */
function posters(k: TrackKit): void {
  const put = (run: V3[], d: number, w: number, lines: [string, number, Hex?, ('display' | 'hand' | 'serif' | 'brush')?][], tilt: number, y = -7.4): void => { const { at: p, rot } = onFence(run, d, y); notice(k, { at: p, rot, w, tilt, mat: 'flat', bg: '#fff8e8', lines }); }; const n = FENCES.north3, w = FENCES.west, ink: Hex = '#3a2f4f';
  put(n, 99, 8.4, [['LOST', 2.6, RED, 'display'], ['RED DOT', 1.9, ink, 'serif'], ['last seen here', 1.2, ink]], 3, -7.6); put(n, 74, 8, [['WANTED', 1.9, ink, 'serif'], ['TABLE', 1.8, RED, 'display'], ['to push things off', 1.1, ink]], -4, -8.6); put(n, 153, 7.6, [['FOUND', 2, '#3f7f5a', 'display'], ['one dog. large.', 1.3, ink], ['please collect', 1.3, ink]], 2, -8.8);
  put(w, 71, 8.4, [['MISSING', 2, RED, 'display'], ['1 sausage', 1.5, ink], ['(have you tried', 1, ink], ['the dog?)', 1, ink]], -3, -9.2); put(FENCES.north2, 45, 7.4, [['PIANO LESSONS', 1.3, ink, 'serif'], ['walk up and down', 1.1, ink], ['as you please', 1.1, ink]], 3, -7);
}

/** It has been found, and lost again. */
function redDot(k: TrackKit): void {
  const spots = Array.from({ length: 9 }, (_, i) => onFence(FENCES.north3, 100 + 7 * ((i * 5) % 9), -2.4 - 1.5 * ((i * 4) % 5), 0.6).at); k.mover('red dot', { solid: false, castShadow: false, motion: (t, p, q) => { const T = t / 0.9, i = Math.floor(T), f = Math.min(1, (T - i) / 0.34), u = f * f * (3 - 2 * f), a = spots[((i % 9) + 9) % 9], b = spots[(((i + 1) % 9) + 9) % 9]; p.set(a[0] + (b[0] - a[0]) * u + 0.12 * Math.sin(t * 31), a[1] + (b[1] - a[1]) * u + 0.12 * Math.sin(t * 27 + 1), a[2] + (b[2] - a[2]) * u); q.set(0, 0, 0, 1); }, build: () => k.ball(0.5, { mat: 'laser', seg: 8 }) });
}

/** Roses that came over from next door, and stayed. */
function roses(k: TrackKit): void {
  const over = (run: V3[], a: number, b: number, o: { hues: Hex[]; seed: number }): void => { const P = [0, 0.12, 0.35, 0.6, 0.85, 1].map((u, i): V3 => { const { at: p } = onFence(run, a + (b - a) * u, i ? -1.7 - 1.1 * Math.abs(Math.sin(i * 2)) : -9, 1.1); return p; }), { rot } = onFence(run, (a + b) / 2, 0); climber(k, P, [Math.sin(rot * RAD), 0.25, Math.cos(rot * RAD)], { size: 1.35, spread: 2.3, roses: Math.round((b - a) * 0.8), leaves: Math.round((b - a) * 2.4), ...o }); };
  const pink: Hex[] = ['#ff8fba', '#ffc4da'], gold: Hex[] = ['#ffd76a', '#ffb35a', '#fff0df'], red: Hex[] = ['#f9637f', '#ff8fba']; over(FENCES.north3, 76, 94, { hues: gold, seed: 1 }); over(FENCES.north3, 152, 172, { hues: pink, seed: 2 }); over(FENCES.west, 42, 58, { hues: red, seed: 3 }); over(FENCES.west, 80, 92, { hues: gold, seed: 4 }); over(FENCES.north1, 14, 28, { hues: pink, seed: 5 }); over(FENCES.north3, 168, 184, { hues: red, seed: 6 });
}

/** Beds in front of the fence where the road leaves room for them. */
function strips(k: TrackKit): void {
  const y = (x: number, z: number): number => ground(x, z), soil = (P: [number, number][], w: number): void => { k.deco(() => k.road(P.map(([x, z], i) => ({ p: [x, y(x, z) + 0.14, z] as V3, w: i % (P.length - 1) ? w : w * 0.5 })), { mat: 'soil', thick: 0.4, step: 4 })); };
  const corner: [number, number][] = [[-191.6, 186], [-191.4, 197], [-184, 206.6], [-172, 222.4], [-160.6, 238]]; soil(corner, 1.7); bed(k, corner.slice(0, 3), ['daisy', 'cornflower', 'poppy', 'lupin'], y, { gap: 3.4, seed: 1, wide: 1.6 }); bed(k, corner.slice(2), ['daisy', 'cornflower', 'poppy'], y, { gap: 3, seed: 11, wide: 1.4, scale: 0.55 }); bed(k, [[-192, 150], [-192, 186]], ['hollyhock', 'lupin', 'hollyhock', 'daisy'], y, { gap: 4.4, seed: 2 });
  bed(k, [[-154, 248.8], [-147.4, 251.4]], ['hollyhock', 'foxglove', 'hollyhock'], y, { gap: 3, seed: 3 }); bed(k, [[-101, 246.9], [-62, 246.9]], ['foxglove', 'daisy', 'hollyhock', 'cornflower'], y, { gap: 5, seed: 4 });
  bed(k, [[164, 118], [164, 158]], ['hollyhock', 'daisy', 'lupin', 'hollyhock', 'cornflower'], y, { gap: 4.4, seed: 5 }); bed(k, [[164.2, 92], [163.8, 76]], ['lupin', 'hollyhock', 'daisy'], y, { gap: 4, seed: 6 }); bed(k, [[163.8, 54], [162.6, 47], [160.4, 40]], ['hollyhock', 'lupin', 'daisy', 'foxglove', 'poppy'], y, { gap: 3.8, seed: 7 });
  bed(k, [[-190, -39], [-120, -40], [-40, -40]], ['hollyhock', 'lupin', 'hollyhock'], y, { gap: 11, scale: 1.7, seed: 8, wide: 3 }); bed(k, [[-190.6, -30], [-191, -2]], ['lupin', 'hollyhock', 'foxglove', 'daisy'], y, { gap: 6, scale: 1.25, seed: 9 }); bed(k, [[-191, 74], [-191.4, 112]], ['daisy', 'cornflower', 'lupin'], y, { gap: 6, seed: 10 });
}

// ----------------------------------------------------------------------------------------------- at the foot of the oak

/** `foot` = where the trunk stands, `H` and `girth` its height and thickness. */
export function oakFoot(k: TrackKit, foot: V3, H: number, girth: (u: number) => number): void {
  const here = (a: number, y: number, fn: () => void, out = 0.1): void => k.group({ at: onTrunk(foot, H, girth, a, y, out), rot: a }, () => k.deco(fn)), wood: Hex = '#e2b07a';
  // the bank: open whenever it rains acorns
  here(-14, 7.2, () => {
    k.cyl(2.2, 0.5, flat(wood, [0, 2.1, -0.1], { rot: [90, 0, 0], sides: 16 })); k.cyl(1.8, 0.4, flat('#7a4a3a', [0, 2.1, 0.2], { rot: [90, 0, 0], sides: 14 })); for (let i = 0; i < 3; i++) k.box(0.16, 2.4, 0.16, { ...gloss(SUNNY, [0, 2.1, 0.7], { rot: [0, 0, i * 60] }), at: [Math.sin(i * 60 * RAD) * 1.2, 2.1 - Math.cos(i * 60 * RAD) * 1.2, 0.7] }); k.torus(0.62, 0.12, gloss(SUNNY, [0, 2.1, 0.72], { rot: [90, 0, 0], seg: 12 }));
    notice(k, { at: [0, 4.9, 0.6], w: 7.6, tilt: 2, lines: [['ACORN BANK', 1.5, '#4a3048', 'serif'], ['est. last autumn', 0.9]] });
  });
  for (const [a, y, s] of [[-34, 15.5, 1], [6, 19, 0.85], [28, 14, 0.9], [96, 18, 1], [122, 12.5, 0.8]]) here(a, y, () => { k.cyl(1.35 * s, 0.4, flat(wood, [0, 0, 0], { rot: [90, 0, 0], sides: 12 })); k.cyl(1.05 * s, 0.4, { mat: 'indoors', at: [0, 0, 0.14], rot: [90, 0, 0], sides: 12 }); for (const r of [0, 90]) k.box(0.18, 2.1 * s, 0.2, { ...flat(wood), at: r ? [-1.05 * s, 0, 0.6] : [0, -1.05 * s, 0.6], rot: [0, 0, -r] }); k.box(2.6 * s, 0.25, 0.9, flat(wood, [0, -1.5 * s, 0.4])); }); // someone is in
  here(62, 23, () => { k.torus(2, 0.6, { mat: 'bark', rot: [90, 0, 0], seg: 12, sides: 6 }); eyes(k, [0, 0, 0.5], 0, 1.75); }); // the owl does not think much of the hour
  here(84, 10, () => { k.sign({ at: [0, 1, 0.7], size: [4.8, 4.4], icon: 'heart', fg: '#f3cf98' }); k.sign({ at: [0, 1.2, 0.86], size: [2.9, 1.3], text: 'C + D', fg: '#7a4a3a', font: 'hand' }); });
  for (let i = 0; i < 9; i++) here(-112, 3 + i * 1.95, () => k.box(3.4, 0.45, 0.7, { mat: 'cap', at: [0, 0, 0.2], rot: [0, 0, i % 2 ? 4 : -3] })); // the way up for people
  // the bank's customers, and what grows where the sun does not come
  const spot = (a: number, r: number): V3 => { const x = foot[0] + Math.sin(a * RAD) * r, z = foot[2] + Math.cos(a * RAD) * r; return [x, ground(x, z) - 0.05, z]; };
  for (const [a, r, s, cap, door] of [[-26, 20.4, 1.5, RED, 1], [-32, 19, 0.9, RED, 0], [-20, 19.6, 0.75, '#ff9f3a', 0], [22, 20.6, 1.7, '#ff9f3a', 1], [28, 19.4, 1, RED, 0], [16, 19, 0.8, RED, 0], [72, 20.4, 1.4, RED, 0], [78, 19.6, 0.9, '#c77fd6', 1], [118, 20, 1.3, '#ff9f3a', 0], [124, 19.4, 0.8, RED, 0]] as [number, number, number, Hex, number][]) toadstool(k, { at: spot(a, r), rot: a, scale: s, cap, door: !!door });
  for (const [a, hue] of [[-8, 0], [6, 1], [40, 2], [54, 0], [64, 1], [92, 2], [104, 0], [134, 1]]) plant(k, 'foxglove', spot(a, 19.4), { hue, scale: 0.62 }); for (let i = 0; i < 12; i++) plant(k, 'grass', spot(-40 + i * 16.4, 18.4 + (i % 3)), { scale: 0.7 });
  for (const [a, r, h, c, arm] of [[-10, 20.8, '#6fbf5a', '#e8574a', 'up'], [-5, 21.4, '#e8574a', '#4f8fd0', undefined]] as [number, number, Hex, Hex, 'up' | undefined][]) gnome(k, { at: spot(a, r), rot: a + 150, scale: 0.62, hat: h, coat: c, arm });
  // sun that has found a way through, on the road and in the air
  k.deco(() => k.road(way(792, 896, 5).map((q) => ({ p: [q.p[0], q.p[1] + 0.08, q.p[2]] as V3, w: 9.2 })), { mat: 'dapple', thick: 0 })); for (const s of [803, 822, 838, 858, 876]) { const q = at(s); shaft(k, [q.x, heightAt(s), q.z], 5 + (s % 3) * 1.6, 40); }
  // lanterns under the roots
  for (const s of [803, 806.5, 829, 833, 871, 875]) { const p = off(s, s % 2 ? -5 : 3.5, 9.6 + (s % 4)); k.deco(() => { k.tube([[p[0], p[1] + 1.4, p[2]], [p[0], p[1] + 12, p[2]]], 0.06, { mat: 'dark', straight: true, sides: 3, step: 99 }); k.ball(0.95, { mat: 'indoors', at: p, seg: 8, scale: [1, 1.15, 1] }); for (const y of [1, -1.1]) k.cyl(0.5, 0.35, flat('#4a4560', [p[0], p[1] + y - 0.1, p[2]], { sides: 7 })); }); }
}

/** A beam of evening sun, `w` wide, standing on `foot` and coming from where the sun is. */
export function shaft(k: TrackKit, foot: V3, w: number, l: number): void {
  const d: V3 = [0.75, 0.51, 0.41], a = 0.5; for (const [ux, uz] of [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]]) { const s = shape(), P = (t: number, e: number): V3 => [foot[0] + d[0] * l * t + ux * e, foot[1] + d[1] * l * t, foot[2] + d[2] * l * t + uz * e]; for (const [t, e, u, v] of [[0, -w / 2, 0, 0], [0, w / 2, 1, 0], [1, w / 3, 1, 1], [1, -w / 3, 0, 1]]) vert(s, ...P(t, e), 0, 1, 0, u, v); s.i.push(0, 1, 2, 0, 2, 3); k.add(s, { mat: 'shaft', solid: false }); }
}
