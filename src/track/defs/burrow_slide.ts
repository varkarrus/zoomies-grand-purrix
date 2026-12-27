// BACKYARD BURROW: what makes two hundred units of tunnel worth looking at. The dog has borrowed the fairy lights from the patio, the paddling pool leaks,
// and on the verge a race is going on that began in May.
import { Vector3 } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { flat, gloss } from './burrow_look.ts';
import { CHUTE } from './burrow_plan.ts';
import { dot, notice } from './garden_things.ts';

const UP = new Vector3(0, 1, 0), RAD = Math.PI / 180, BULBS: Hex[] = ['#ff7a8a', '#ffd23f', '#7fe08a', '#7fd4ff', '#ffa04a'];

/** From wall to wall and back again, all the way down: they show the bend before one is in it. */
export function borrowedLights(k: TrackKit, from = 52, to = CHUTE.len - 38, sign = true): void {
  const n = Math.round((to - from) / 15), peg = (i: number): V3 => CHUTE.off(from + ((to - from) * i) / n, i % 2 ? 9.3 : -9.3, 9.4);
  k.deco(() => { for (let i = 0; i < n; i++) {
    const a = peg(i), b = peg(i + 1), on = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 6.4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
    k.tube([0, 0.25, 0.5, 0.75, 1].map(on), 0.07, { ...flat('#3a3048'), sides: 3, step: 4 }); for (let j = 0; j < 8; j++) { const p = on((j + 0.5) / 8); k.ball(0.36, { mat: 'fairy', tint: BULBS[(i * 3 + j) % 5], at: [p[0], p[1] - 0.4, p[2]], scale: [0.85, 1.25, 0.85], seg: 7 }); }
  } });
  if (sign) notice(k, { at: CHUTE.off(from + 3, 11.2, 5.6), rot: CHUTE.yaw(from + 3) + 236, w: 7, mat: 'flat', bg: '#fff6e0', tilt: -5, lines: [['LIGHTS', 1.3], ['borrowed. signed: the dog', 0.8]] });
}

/** The bottom of the paddling pool, from below. */
export function leak(k: TrackKit): void {
  const s = 77; for (const [a, b, d] of [[3, 7.4, 0], [6.6, 10.2, 2.4]]) k.quad(CHUTE.off(s + d, a, -0.2), CHUTE.off(s + d, b, -0.2), CHUTE.off(s + d, b, 12), CHUTE.off(s + d, a, 12), { mat: 'leak', solid: false });
  for (let i = 0; i < 3; i++) { const at = CHUTE.off(s + i * 0.8, 4.4 + i * 2.2, 0.6); k.mover(`splash ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(at[0], at[1] + 0.25 * Math.sin(t * 7 + i * 2), at[2]); q.setFromAxisAngle(UP, t * 2 + i); }, build: () => k.ball(1.5, { mat: 'puff', seg: 10, squash: 0.6 }) }); }
}

/** A snail with a number on its house, 3 long, looking along +z. */
export function snail(k: TrackKit, shell: Hex, number: string): void {
  k.deco(() => {
    k.tube([[0, 0.28, -1.7], [0, 0.4, -0.6], [0, 0.45, 0.9], [0, 1, 1.7], [0, 1.5, 1.8]], (u) => 0.16 + 0.34 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)), { ...flat('#e8c79a'), sides: 8, step: 0.8 });
    k.ball(1.15, { ...gloss(shell, [0, 1.45, -0.35], { scale: [0.72, 1, 1] }), seg: 12 }); for (const e of [-1, 1]) { k.torus(0.62, 0.13, { ...flat('#fff6df', [e * 0.7, 1.5, -0.4], { rot: [0, 0, 90] }), seg: 12, sides: 4 }); k.cyl(0.05, 0.7, { ...flat('#e8c79a', [e * 0.2, 1.7, 1.85], { rot: [16, 0, -e * 14] }), sides: 4 }); k.ball(0.17, { ...flat('#fffaf0', [e * 0.36, 2.42, 2.03]), seg: 6 }); dot(k, [e * 0.36, 2.44, 2.18], 0.08, e * 8); }
  });
  for (const e of [-1, 1]) k.sign({ at: [e * 0.98, 1.5, -0.4], rot: e * 90, size: [0.9, 0.9], text: number, font: 'display', fg: '#6e2c34' });
}
/** The other race. It has the right of way. */
export function snailCup(k: TrackKit, back = false): void {
  const from = 137, len = 17; [['#ff8f6a', '1', 10.1, 0.21], ['#7fc4e8', '2', 11, 0.17]].forEach(([shell, number, right, v], i) => k.mover(`snail ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const s = from + 4 + mod(t * (v as number) + i, len - 5), w = CHUTE.off(s, right as number, 0.1); p.set(...w); q.setFromAxisAngle(UP, (CHUTE.yaw(s) + 4 * Math.sin(t * 0.8 + i)) * RAD); }, build: () => k.group({ scale: 1.25 }, () => snail(k, shell as Hex, number as string)) }));
  notice(k, { at: CHUTE.off(from + 4, 11.8, 2.6), rot: CHUTE.yaw(from + 4) + (back ? -46 : 226), w: 8.4, posts: 1, tilt: 3, lines: [['SNAIL CUP', 1.5], ['lap 1 of 3 (since May)', 0.85]] });
  const e = CHUTE.off(from + len + 1, 10.6, 0); k.group({ at: e, rot: CHUTE.yaw(from + len + 1) }, () => k.deco(() => { for (const x of [-1.5, 1.5]) k.cyl(0.08, 4, { ...flat('#b9784a', [x, 0, 0]), sides: 4 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) k.box(0.5, 0.5, 0.06, { ...flat((i + j) % 2 ? '#2c2036' : '#fffaf0', [-1.25 + i * 0.5, 3 + j * 0.5, 0]) }); }));
}
