// Who came to Yarnbow Road to watch: cats in fishbowls on little moons beside the road, their signs, and the sock an astronaut has lost.
import type { Hex, SpectatorData, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, HOOK_UP, LINK_Y, M, tilt } from './yarnbow_plan.ts';
import { add, cos, from, mix, sin } from './yarnbow_shapes.ts';
import { height } from './yarnbow_show.ts';
import { bar } from './yarnbow_sights.ts';

const DEG = 180 / Math.PI;

/** Helmets were too expensive: everybody got a fishbowl. */
export function bowlCat(k: TrackKit, p: V3, yaw: number, tint: Hex, pose: SpectatorData['pose']): void {
  k.ball(1.45, { mat: 'glass', at: add(p, [0, 1.2, 0]), seg: 22, solid: false }); k.torus(0.76, 0.09, { mat: 'thread', tint: '#dff3ff', at: add(p, [0, 2.44, 0]), seg: 20, sides: 6, solid: false }); k.torus(0.95, 0.27, { mat: 'strand', tint, at: add(p, [0, 0.05, 0]), seg: 18, sides: 7, solid: false }); k.spectator(add(p, [0, 0.12, 0]), yaw, { pose });
}
/** The moon alone, with its three craters: it is 3 high, 6.2 to either side and 5.2 deep. */
export function moonlet(k: TrackKit, p: V3, yaw: number, tint: Hex): void {
  const top = (x: number, z: number): V3 => [p[0] + x * cos(yaw) + z * sin(yaw), p[1] + 3 * Math.sqrt(1 - Math.min(0.9, (x / 6.2) ** 2 + (z / 5.2) ** 2)) - 0.12, p[2] - x * sin(yaw) + z * cos(yaw)];
  k.ball(5, { mat: 'dust', tint, at: p, scale: [1.24, 0.6, 1.04], rot: yaw, seg: 26, solid: false }); for (const [x, z, r] of [[-1, 3.2, 0.8], [4, 1.6, 0.6], [-4.4, 1, 0.55]]) k.torus(r, 0.16, { mat: 'moon', tint, at: top(x, z), rot: [16, yaw, 0], seg: 14, sides: 6, solid: false });
}
/** A little moon at plan distance `s`, `left` of the road, with cats that look towards those who come. */
export function outpost(k: TrackKit, s: number, left: number, up: number, tint: Hex, poses: SpectatorData['pose'][], more?: (top: (x: number, z: number) => V3, yaw: number) => void, back = false): void {
  const p = from(at(s), height(s) + up, 0, left, 0), see = from(at(back ? s + 15 : s - 15), 0, 0, 0, 0), yaw = Math.atan2(see[0] - p[0], see[2] - p[2]) * DEG, top = (x: number, z: number): V3 => [p[0] + x * cos(yaw) + z * sin(yaw), p[1] + 3 * Math.sqrt(1 - Math.min(0.9, (x / 6.2) ** 2 + (z / 5.2) ** 2)) - 0.12, p[2] - x * sin(yaw) + z * cos(yaw)];
  moonlet(k, p, yaw, tint);
  poses.forEach((pose, i) => bowlCat(k, top([[-1.7, 0.6], [1.7, 0.9], [0.1, -2.2]][i][0], [[-1.7, 0.6], [1.7, 0.9], [0.1, -2.2]][i][1]), yaw + (i - 1) * 9, YARN[(Math.abs(Math.round(s)) + i * 2) % 7] as Hex, pose)); more?.(top, yaw);
}
/** The flag stands stiff, because there is no wind up here. */
export const flag = (k: TrackKit, c: Hex, icon: 'paw' | 'fish') => (top: (x: number, z: number) => V3, yaw: number): void => { const p = top(-4.3, -0.6), q = add(p, [0, 5.4, 0]); bar(k, p, q, 0.11, 'metal', '#dfe6f5'); k.sign({ at: [q[0] - 1.55 * cos(yaw), q[1] - 1, q[2] + 1.55 * sin(yaw)], rot: yaw, size: [3, 1.9], icon, fg: '#fff6d8', bg: c, border: '#fff6d8', shape: 'rect', double: true }); };
/** A board on two sticks. */
export const board = (k: TrackKit, text: string, w: number, h: number, c: Hex) => (top: (x: number, z: number) => V3, yaw: number): void => { for (const x of [-2.6, 2.6]) { const p = top(x, -3); bar(k, p, add(p, [0, 4.6, 0]), 0.13, 'metal', '#dfe6f5'); } const p = top(0, -3); k.sign({ at: [p[0], p[1] + 3.8 + h / 2, p[2]], rot: yaw, size: [w, h], text, font: 'display', fg: '#fff6d8', bg: c, border: '#fff6d8', shape: 'round', double: true }); };

export function crowd(k: TrackKit): void {
  outpost(k, -112, 16.5, 0.6, '#ffe9c8', ['sit', 'wave', 'sit'], flag(k, '#ff5d6c', 'paw')); outpost(k, -58, -17, 0.2, '#e6dcff', ['wave', 'sit']); outpost(k, 60, 17, 2, '#d9f1ff', ['sit', 'wave', 'loaf'], flag(k, '#45bdf0', 'fish'));
  outpost(k, 468, 18, 4.6, '#ffe9c8', ['wave', 'sit'], board(k, 'LOST:\n1 SOCK', 10.6, 6.4, '#7a4fd0')); outpost(k, 530, -16, 0.4, '#ffd9ea', ['sleep', 'sit']); outpost(k, M.ring + 6, 19, 3.6, '#d9f1ff', ['sit', 'wave', 'sit'], flag(k, '#ff9a3d', 'paw'));
  outpost(k, M.cradle + 40, 21, 1.2, '#ffe9c8', ['wave', 'sit']); outpost(k, M.cradle + 104, -29, 1, '#e6dcff', ['sit', 'loaf', 'wave'], flag(k, '#6fd673', 'fish'));

  // SATURN. The gap between the rings has a name, and whoever misses the exit gets a nice tour
  const g = M.ring + 26, q = at(g), post = from(q, height(g), 0, -9.4, 0); bar(k, add(post, [0, -2, 0]), add(post, [0, 9.4, 0]), 0.24, 'metal', '#ffd3ea'); k.sign({ at: add(post, [0, 11.7, 0]), /* it hangs over both rings, so it has to be higher than any camera */ rot: q.yaw + 180, size: [11, 4.9], text: 'CATSINI\nDIVISION', font: 'display', fg: '#fff6d8', bg: '#c22c58', border: '#ffd98a', shape: 'round', double: true });
  const e = at(M.ringEnd), back = e.yaw + 157, [sx, , sz] = from(e, 0, 27.6, -11.5, 0), sy = tilt(sx, sz); for (const x of [-3, 3]) bar(k, [sx + x * cos(back), sy - 0.5, sz - x * sin(back)], [sx + x * cos(back), sy + 5.4, sz - x * sin(back)], 0.16, 'metal', '#ffd3ea'); k.sign({ at: [sx, sy + 7.2, sz], rot: back, size: [9.4, 4.4], text: 'SCENIC\nROUTE', font: 'display', fg: '#fff6d8', bg: '#3f8f5a', border: '#fff6d8', shape: 'round', double: true }); // in the fork, well beside the racing line

  // THE SOCK. Somebody has found it and put it to good use: a wind sock beside the ramp, because from here on the stars blow upwards
  const o = at(M.lip - 7), foot = from(o, LINK_Y + HOOK_UP + 1.4, 0, 9.2, 0), tip = add(foot, [0, 9.5, 0]); bar(k, add(foot, [0, -5, 0]), tip, 0.3, 'metal', '#dfe6f5'); bar(k, add(foot, [0, -4.6, 0]), from(o, LINK_Y + HOOK_UP + 0.9, 0, 5.8, 0), 0.24, 'metal', '#dfe6f5'); k.ball(0.55, { mat: 'metal', tint: '#ffd84a', at: tip, solid: false });
  k.mover('sock', { solid: false, motion: (t, pos, quat) => { pos.set(tip[0], tip[1] - 1.7, tip[2]); rotQuat([-20 + 6 * Math.sin(t * 3.3), o.yaw + 9 * Math.sin(t * 2.1), 5 * Math.sin(t * 2.7)], quat); }, build: () => {
    const P = (t: number): V3 => (t < 0.62 ? [0, 0.4 * sin(t * 290), 0.5 + 13 * t] : [0, 0.03 + (t - 0.62) * 4 + 26 * (t - 0.62) ** 2 * 1.5, 8.56 + 9 * (t - 0.62) - 13 * (t - 0.62) ** 2]), n = 11; k.torus(1.6, 0.24, { mat: 'metal', tint: '#dfe6f5', at: [0, 0, 0.4], rot: [90, 0, 0], seg: 20, sides: 6 });
    for (let i = 0; i < n; i++) k.tube([P(i / n), P((i + 0.5) / n), P((i + 1.03) / n)], (t) => (i === 0 ? 1.72 : mix(1.6, 1.42, (i + t) / n)), { mat: 'strand', tint: i === 0 || i === n - 1 ? '#45bdf0' : i % 2 ? '#fff3d6' : '#ff5d6c', sides: 14, step: 0.7 }); const e = P(1); k.ball(1.42, { mat: 'strand', tint: '#45bdf0', at: e, seg: 14 }); k.ball(0.55, { mat: 'paint', tint: '#2a1a4a', at: add(e, [0.5, 1.05, 0.35]), seg: 10 }); k.tube([add(e, [0.5, 1.4, 0.5]), add(e, [1.2, 2, 1]), add(e, [0.7, 2.8, 1.6]), add(e, [1.6, 3.3, 2])], 0.08, { mat: 'strand', tint: '#ff5d6c', sides: 5 });
  } });
  const w = at(M.lip - 15), sg = from(w, LINK_Y + HOOK_UP + 6.4, 0, -12, 0); for (const x of [-3.4, 3.4]) bar(k, from(w, LINK_Y + HOOK_UP - 3, 0, -12 + x, 0), from(w, LINK_Y + HOOK_UP + 5.4, 0, -12 + x, 0), 0.18, 'metal', '#dfe6f5'); k.sign({ at: sg, rot: w.yaw + 180, size: [10.5, 3], text: 'MILKY WAY', font: 'display', fg: '#fff6d8', bg: '#3d5fd0', border: '#fff6d8', shape: 'round', double: true });
}
