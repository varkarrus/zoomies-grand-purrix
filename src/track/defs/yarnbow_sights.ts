// The big things of Yarnbow Road: needles, planets, dish, moon, hook, threads, star rings, paws. All of it is scenery around the road; what cats run on is in yarnbow.ts.
// "Left" is always the runner's left. Inside a place (see `here`) +Z is ahead, +X is left, +Y is up.
import { CatmullRomCurve3, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, BAND, CHIN_Y, FAN, flight, HIGH, HOOK, HOOK_UP, KNIT, LINK_Y, LIP_Y, LOOP_Y, M, POLE_L, POLE_R, POLE_UP, SAT, SPLIT, tilt } from './yarnbow_plan.ts';
import { add, clamp, cos, ease, from, frames, keys, knit, mix, sin, turn } from './yarnbow_shapes.ts';
import type { Pt } from './yarnbow_shapes.ts';

export const here = (k: TrackKit, s: number, y: number, fn: () => void): void => k.group({ at: from(at(s), y, 0, 0, 0), rot: at(s).yaw }, fn);
/** Straight round bar between two points; `tip` = radius at the far end. */
export const bar = (k: TrackKit, a: V3, b: V3, r: number, mat: string, tint?: Hex, tip = r): void => { k.tube([a, b], (t) => mix(r, tip, t), { mat, tint, straight: true, step: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 6, sides: 12, solid: false }); };
/** Knitting needle from its knob to its point. */
export function needle(k: TrackKit, a: V3, b: V3, r: number, tint: Hex): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), e = (t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  bar(k, a, e(1 - (r * 5) / L), r, 'metal', tint); bar(k, e(1 - (r * 5) / L), b, r, 'metal', tint, 0.12); k.ball(r * 2.6, { mat: 'metal', tint, at: a, solid: false }); k.ball(r * 1.6, { mat: 'metal', tint: '#fff3d6', at: add(a, [(a[0] - b[0]) / L * r * 1.5, (a[1] - b[1]) / L * r * 1.5, (a[2] - b[2]) / L * r * 1.5]), solid: false });
}
/** A ball of yarn with a few loose windings, and a thread that has come off (`tail`: how far it trails). */
export function yarnBall(k: TrackKit, r: number, tint: Hex, o: { at?: V3; dark?: Hex; tail?: V3[]; seg?: number; winds?: number; core?: boolean } = {}): void {
  k.group({ at: o.at }, () => {
    if (o.core !== false) k.ball(r, { mat: 'yarn', tint, seg: o.seg ?? Math.round(clamp(16 + r * 1.2, 20, 52)), solid: false });
    const n = o.winds ?? 5, t = clamp(r * 0.032, 0.12, 0.8); for (let i = 0; i < n; i++) k.torus(r + t * 0.2, t, { mat: 'strand', tint: i % 2 ? tint : o.dark ?? tint, rot: [k.rng.range(-80, 80), k.rng.range(0, 360), 0], seg: Math.round(clamp(20 + r * 2, 30, 72)), sides: 6, solid: false });
    if (o.tail) k.tube(o.tail, t, { mat: 'strand', tint: o.dark ?? tint, sides: 6, step: Math.max(0.8, r * 0.12), solid: false });
  });
}

// Letters laid out with one thread each: strokes as rows of corners (x, y) in a cell of 1 x 1.
const PEN: Record<string, number[][]> = {
  Y: [[0, 1, 0.5, 0.48, 1, 1], [0.5, 0.48, 0.5, 0]], A: [[0, 0, 0.5, 1, 1, 0], [0.19, 0.36, 0.81, 0.36]], R: [[0, 0, 0, 1, 0.62, 1, 0.95, 0.77, 0.62, 0.52, 0, 0.52], [0.5, 0.52, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]],
  B: [[0, 0.52, 0, 1, 0.58, 1, 0.88, 0.77, 0.58, 0.52, 0, 0.52, 0, 0, 0.62, 0, 1, 0.27, 0.58, 0.52]], O: [[0.5, 1, 0.1, 0.8, 0, 0.5, 0.1, 0.2, 0.5, 0, 0.9, 0.2, 1, 0.5, 0.9, 0.8, 0.5, 1]], W: [[0, 1, 0.24, 0, 0.5, 0.72, 0.76, 0, 1, 1]], D: [[0, 0, 0, 1, 0.5, 1, 0.92, 0.78, 1, 0.5, 0.92, 0.22, 0.5, 0, 0, 0]],
  U: [[0, 1, 0, 0.3, 0.2, 0, 0.8, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], L: [[0, 1, 0, 0, 1, 0]],
  E: [[1, 1, 0, 1, 0, 0, 1, 0], [0, 0.52, 0.8, 0.52]], F: [[1, 1, 0, 1, 0, 0], [0, 0.52, 0.8, 0.52]],
};
/** Words in glowing yarn, for whoever comes along the road. `put` turns (left of the middle, 0..1 from the foot to the top of the letters) into a place, `r`: how thick the yarn is. */
export function letters(k: TrackKit, text: string, width: number, r: number, put: (left: number, up: number) => V3, tint: (i: number) => Hex): void {
  const wide = (c: string): number => (c === ' ' ? 0.75 : c === 'W' ? 1.4 : 'OA'.includes(c) ? 1.12 : 1) + 0.42, q = width / ([...text].reduce((n, c) => n + wide(c), 0) - 0.42);
  for (const side of [1, -1]) { let x = 0; // twice: in mirrored races the backwards one is the one to read, and the material leaves out the other (uv.y says which is which)
    [...text].forEach((c, i) => { const w = (wide(c) - 0.42) * q; for (const t of PEN[c] ?? []) { const at = (j: number, f: number): V3 => put(side * (width / 2 - x - mix(t[j * 2 - 2], t[j * 2], f) * w), mix(t[j * 2 - 1], t[j * 2 + 1], f)), P: V3[] = [at(1, 0)]; for (let j = 1; j < t.length / 2; j++) for (const f of [0.2, 0.5, 0.8, 1]) P.push(at(j, f)); // tight corners
      const g = G.tube(P, r, { sides: 6, step: 0.35 }); for (let j = 1; j < g.uv.length; j += 2) g.uv[j] += side > 0 ? 6000 : 8000; k.add(g, { mat: 'thread', tint: tint(i), solid: false }); } x += wide(c) * q; }); }
}

// ------------------------------------------------------------------------------------------------ the gate, and the needles the road hangs from
/** `word`: what is embroidered on the banner; with `back` it is hung for those who come the other way. */
export function gate(k: TrackKit, word = 'YARNBOW ROAD', back = false): void {
  k.group({ at: from(at(0), HIGH(0), 0, 0, 0), rot: at(0).yaw + (back ? 180 : 0) }, () => {
    const X = 17, t = Math.tan((40 * Math.PI) / 180), p = (y: number, q: number): V3 => [q * (X - y) * t, y, q * 1.1]; // they cross 17 above the line
    needle(k, p(-17, 1), p(39, 1), 1.15, '#ff8fc4'); needle(k, p(-17, -1), p(39, -1), 1.15, '#6fdcff');
    k.box(17, 4.2, 0.5, { mat: 'purl', tint: '#271474', at: [0, 6.8, -2.6], round: 0.25, solid: false }); for (const q of [-1, 1]) k.torus(1.5, 0.22, { mat: 'cord', at: [q * 6.6, 10.3, -1.3], rot: [80, 0, 0], solid: false });
    letters(k, word, 15.9, 0.2, (left, up) => [left, 7.65 + 2.5 * up, -2.95], (i) => (i < 7 ? YARN[i] : '#fff0cf') as Hex);
    // the seven yarns come from seven balls that hang beside the road
    YARN.forEach((c, i) => { const q = i < 4 ? 1 : -1, j = i < 4 ? i : i - 4, b: V3 = [q * (21 + j * 5.5), -5 + (j % 2) * 7 + j * 2.2, 9 + j * 7.5], r = 3 + (j % 2) * 0.7; yarnBall(k, r, c as Hex, { at: b, winds: 3 }); k.tube([[0, 17.6, 0], [q * 3.5, 16.2, 1], [mix(0, b[0], 0.5), mix(17, b[1], 0.75), b[2] * 0.5], [b[0], b[1] + r, b[2]]], 0.2, { mat: 'strand', tint: c as Hex, sides: 5, solid: false }); });
    for (let i = 0; i < 7; i++) k.torus(1.35, 0.2, { mat: 'strand', tint: YARN[i] as Hex, at: [(i - 3) * 0.34, 17 + (i - 3) * 0.2, 0], rot: [90, 0, (i - 3) * 14], solid: false });
  });
  // where the road comes undone and where it is knitted together again it lies on a needle, bound off in cream
  for (const [s, c] of [[SPLIT, '#ffd84a'], [KNIT, '#ff9ad2']] as [number, Hex][]) here(k, s, HIGH(s), () => {
    needle(k, [FAN + 12, -1.7, 0], [-FAN - 15, -1.7, 0], 1.05, c); const n = 42; for (let i = 0; i < n; i++) k.ball(0.62, { mat: 'cord', at: [-FAN + ((i + 0.5) * 2 * FAN) / n, 0, i % 2 ? 0.28 : -0.28], scale: [0.85, 0.34, 1.25], rot: i % 2 ? 32 : -32, seg: 8, solid: false });
    for (let i = 0; i < 14; i++) k.torus(1.35, 0.26, { mat: 'strand', tint: YARN[6 - Math.floor(i / 2)] as Hex, at: [-FAN + (i + 0.5) * (BAND / 2), -1.3, 0], rot: [90, 90, 0], seg: 14, sides: 6, solid: false });
  });
}

// ------------------------------------------------------------------------------------------------------------- inside the second ear
/** NYASA listens for life in space: the dish is somebody's food bowl. It turns, so it is a mover. */
export function dish(k: TrackKit): void {
  const c = from(at(M.ear2), 47, 0, -32, 0); yarnBall(k, 13, '#f2e3c6', { at: c, dark: '#d9b98c', tail: [[0, -12, 4], [5, -19, 9], [-3, -26, 14], [6, -33, 10], [2, -42, 4]] });
  k.group({ at: add(c, [0, 11, 0]) }, () => { for (let i = 0; i < 4; i++) bar(k, [3 * sin(i * 90), 0, 3 * cos(i * 90)], [1.1 * sin(i * 90), 8, 1.1 * cos(i * 90)], 0.35, 'metal', '#cfd6ea'); k.cyl(1.6, 1.4, { mat: 'metal', tint: '#cfd6ea', at: [0, 7.6, 0], solid: false }); });
  k.mover('dish', { solid: false, motion: (t, pos, quat) => { pos.set(c[0], c[1] + 20, c[2]); rotQuat([-52 + 6 * Math.sin(t * 0.5), 150 + 62 * Math.sin(t * 0.23), 0], quat); }, build: () => k.group({ rot: [90, 0, 0], at: [0, 0, 0] }, () => {
    k.lathe([[3, -0.6], [9.6, -0.6], [10.2, 0], [9, 5.6], [8.1, 5.6], [7.4, 1.6], [5, 0.5], [0, 0.3]], { mat: 'paint', tint: '#ff5d7c', sides: 40 }); k.torus(8.55, 0.5, { mat: 'paint', tint: '#fff3d6', at: [0, 5.7, 0], seg: 44, sides: 8 }); k.cyl(7.2, 0.3, { mat: 'paint', tint: '#fff3d6', at: [0, 1.4, 0], sides: 36 });
    for (let i = 0; i < 3; i++) bar(k, [7.6 * sin(i * 120), 5.4, 7.6 * cos(i * 120)], [0.4 * sin(i * 120), 11.5, 0.4 * cos(i * 120)], 0.2, 'metal', '#cfd6ea');
    k.group({ at: [0, 12.2, 0], rot: [0, 0, 90], scale: 1.25 }, () => { k.ball(1, { mat: 'paint', tint: '#fff3d6', scale: [0.8, 1, 0.5], at: [1.8, 0, 0] }); bar(k, [1.4, 0, 0], [-2, 0, 0], 0.16, 'paint', '#fff3d6'); for (let i = 0; i < 4; i++) bar(k, [0.8 - i * 0.7, -0.9 + i * 0.14, 0], [0.8 - i * 0.7, 0.9 - i * 0.14, 0], 0.12, 'paint', '#fff3d6'); k.extrude([[-1.8, 0], [-3, 1], [-2.7, 0], [-3, -1]], 0.2, { mat: 'paint', tint: '#fff3d6' }); });
    for (const q of [0, 180]) k.sign({ at: [10.1 * sin(q), 2.4, 10.1 * cos(q)], rot: [7, q, 0], size: [9, 3.4], text: 'NYASA', font: 'display', fg: '#fff6d8' });
  }) });
}

// ----------------------------------------------------------------------------------------------------- moon in the loop, crochet hook, lip
/** Where the moon hangs: as far as possible from the road that runs around it. */
export const MOON: V3 = from(at(M.loop), LOOP_Y, 3.6, 5, 20.4);
/** With `back` the moon looks the other way and has been woken by the noise, and the road has no loose threads at its end. */
export function moonAndHook(k: TrackKit, back = false): void {
  const q = at(M.loop); k.group({ at: MOON, rot: [back ? -4 : 8, q.yaw + (back ? 0 : 180), 0], scale: 1.22 }, () => { // it faces the cats that come up the straight, and it is fast asleep
    if (back) for (const s of [-1, 1]) { k.ball(1.25, { mat: 'thread', tint: '#fff8e6', at: [s * 2.35, 1.5, 5.6], scale: [1, 1.1, 0.5], seg: 16, solid: false }); k.ball(0.5, { mat: 'paint', tint: '#2a1a4a', at: [s * 2.05, 1.3, 6.2], seg: 10, solid: false }); k.ball(1.36, { mat: 'moon', at: [s * 2.35, 2.35, 5.55], scale: [1, 0.62, 0.56], seg: 14, solid: false }); }
    k.ball(6.6, { mat: 'moon', seg: 36, solid: false }); for (const s of [-1, 1]) { if (!back) k.torus(1.25, 0.2, { mat: 'paint', tint: '#6a4a8c', at: [s * 2.35, 0.9, 5.98], rot: [68, s * 21, 0], arc: 170, seg: 14, solid: false }); k.cone(1.9, 3.2, { mat: 'moon', at: [s * 3.9, 5, 0], rot: [0, 0, -s * 30], sides: 14, solid: false }); k.ball(1, { mat: 'bean', at: [s * 3.5, -1.2, 5.1], scale: [1, 0.6, 0.3], solid: false }); for (let i = 0; i < 2; i++) bar(k, [s * 2.6, -1.2 - i * 0.7, 5.9], [s * 5.3, -0.9 - i * 1.2, 5.6], 0.07, 'thread', '#fff3d6'); }
    k.ball(0.55, { mat: 'bean', at: [0, -0.7, 6.5], scale: [1.3, 0.8, 0.6], solid: false });
    // night cap, striped, because everybody sees it from above, upside down, at the top of the loop. It hangs down over one ear: standing up it would be in front of the road there
    { const c = new CatmullRomCurve3([[-1.2, 5, 0], [-4, 6.5, -0.5], [-7.2, 5, -0.8], [-8.6, 1.6, -0.4]].map((p) => new Vector3(...p))), q = (t: number): V3 => { const p = c.getPoint(Math.min(1, t)); return [p.x, p.y, p.z]; }, n = 9; for (let i = 0; i < n; i++) k.tube([q(i / n), q((i + 0.5) / n), q((i + 1.03) / n)], (t) => mix(3.7, 0.4, Math.sqrt((i + t) / n)), { mat: 'strand', tint: i % 2 ? '#ffe9b0' : '#6f7df2', sides: 16, step: 0.5, solid: false }); } k.torus(3.8, 0.75, { mat: 'cord', at: [-1.2, 5.1, 0], rot: [0, 0, 14], solid: false }); k.ball(1.1, { mat: 'cord', at: [-8.7, 0.7, -0.4], solid: false });
  });
  // the crochet hook the road winds around
  here(k, M.hook, LINK_Y, () => { const y = (z: number): number => 9 + (HOOK_UP * z) / HOOK, a: V3 = [0, y(-3), -3], b: V3 = [0, y(HOOK - 9), HOOK - 9]; bar(k, a, b, 1.15, 'metal', '#ff7fc0'); k.ball(1.15, { mat: 'metal', tint: '#ff7fc0', at: a, solid: false }); k.torus(1.2, 0.3, { mat: 'metal', tint: '#ffd3ea', at: [0, y(-1.6), -1.6], rot: [80.3, 0, 0], solid: false });
    k.tube([b, [0.4, b[1] + 0.8, HOOK - 5], [2, b[1] + 1.2, HOOK - 2.4], [4.4, b[1] + 0.6, HOOK - 2.6], [5.2, b[1] - 0.2, HOOK - 5.6]], (t) => mix(1.15, 0.35, t * t), { mat: 'metal', tint: '#ff7fc0', sides: 12, solid: false }); k.ball(0.36, { mat: 'metal', tint: '#ff7fc0', at: [5.2, b[1] - 0.2, HOOK - 5.6], seg: 8, solid: false }); k.box(1.5, 5, 13, { mat: 'metal', tint: '#ffd3ea', at: [0, y(22) - 2.5, 22], rot: [-9.7, 0, 0], round: 0.7, solid: false }); });
  if (back) return;
  // the end of the road: loose threads that reach out over the Milky Way
  here(k, M.lip, LIP_Y, () => { for (let i = 0; i < 28; i++) { const x = 6.5 - (i * 13) / 27, c = YARN[clamp(Math.floor((i * 7) / 28), 0, 6)] as Hex, l = k.rng.range(5, 15), w = k.rng.range(-2, 2), d = k.rng.range(0.25, 0.9); k.tube([[x, -0.25, -0.8], [x, -0.1, 1], [x + w * 0.3, -l * d * 0.4 - 0.3, 1 + l * 0.35], [x + w, -l * d - 0.6, 1 + l * 0.72], [x + w * 0.4, -l * d - 0.4 + k.rng.range(-1, 2), 1 + l]], (t) => mix(0.3, 0.12, t), { mat: 'strand', tint: c, sides: 5, solid: false }); } });
}

// ---------------------------------------------------------------------------------------------------------------- the glide
export function starRings(k: TrackKit): void {
  ([[24, 0], [42, 1.5], [60, -1.5], [78, 0]] as [number, number][]).forEach(([d, side], i) => {
    const p = flight(d), q = at(M.lip + d), c = [YARN[2], YARN[0], YARN[4], YARN[6]][i] as Hex, pts = Array.from({ length: 10 }, (_, j): V3 => { const r = j % 2 ? 5.9 : 9.6; return [r * sin(j * 36), r * cos(j * 36), 0]; });
    k.mover(`star ring ${i + 1}`, { solid: false, motion: (t, pos, quat) => { pos.set(p[0] + cos(q.yaw) * side, p[1] + 0.5 * Math.sin(t * 1.1 + i), p[2] - sin(q.yaw) * side); rotQuat([-8, q.yaw, t * (i % 2 ? -26 : 26)], quat); }, build: () => { for (let j = 0; j < 10; j += 2) { k.tube([pts[j], pts[j + 1], pts[(j + 2) % 10]], 0.42, { mat: 'thread', tint: c, straight: true, step: 1, sides: 8 }); k.ball(1.05, { mat: 'thread', tint: '#fff6d8', at: pts[j], seg: 20 }); } } }); // from tip to tip: a closed star has points like chisels
  });
  // whoever flies too low is lifted by the stars; and the camera shows a little more of what lies below
  const p = flight(58), q = at(M.lip + 58); k.zone('camera', flight(46), [46, 40, 88], { rot: q.yaw, cam: { pitch: 4, fov: 1.1, dist: 1.12 } }); k.zone('wind', [p[0], 70, p[2]], [20, 15, 62], { rot: q.yaw, dir: [0, 70, 0], power: 11 });
  // THE GEYSER. Farther down stars stream upwards under the whole glide: whoever was hit, or came off the lip too slowly, spreads the paws again and is carried back up. Near the landing it reaches higher and holds them back a little, so that they come over the edge and not under it
  const u = at(M.lip + 30), v = at(M.lip + 71); k.zone('wind', from(u, 36, 0, 0, 0), [52, 55, 60], { rot: u.yaw, dir: [0, 110, 0], power: 32, name: 'geyser' }); k.zone('wind', from(v, 40, 0, 0, 0), [52, 64, 26], { rot: v.yaw, dir: turn(v, -12, 0, 110), power: 32, name: 'geyser' });
  { const s = G.shape(), n = 46, H = 58; for (let i = 0; i < n; i++) { const o = at(M.lip + 2 + (i * 84) / n), high = i % 3 === 2, b = from(o, (high ? 46 : 22) + k.rng.range(-5, 5), 0, (i % 2 ? 1 : -1) * (high ? k.rng.range(13, 25) : k.rng.range(2, 24)), 0), turned = o.yaw + k.rng.range(-20, 20); for (const y of [turned, turned + 90]) { const x = 1.3 * cos(y), z = -1.3 * sin(y); G.quad(s, [b[0] - x, b[1], b[2] - z], [b[0] + x, b[1], b[2] + z], [b[0] + x, b[1] + H, b[2] + z], [b[0] - x, b[1] + H, b[2] - z], [i + 0.001, 0, i + 0.999, H]); } } k.add(s, { mat: 'geyser', solid: false }); } // every third ribbon reaches up beside the flying cats, so that everybody has seen the stream before they need it
}

// ------------------------------------------------------------------------------------------------------------------ Saturn
/** The planet, and thin rings farther out and in. The wide one belongs to the road and to the scenic route; of the rest of it only a few threads are left. */
export function saturn(k: TrackKit): void {
  yarnBall(k, 26, '#ff7fae', { at: SAT, dark: '#ffd0a0', winds: 7, seg: 48, tail: [[-6, 24, 8], [-10, 33, 14], [-2, 40, 10], [6, 36, 2], [2, 46, -8], [-12, 52, -14]] });
  const a0 = Math.atan2(at(M.ring).x - SAT[0], at(M.ring).z - SAT[2]) / (Math.PI / 180), P = (R: number, deg: number, drop = 0): V3 => { const x = SAT[0] + R * sin(a0 + deg), z = SAT[2] + R * cos(a0 + deg); return [x, tilt(x, z) - drop, z]; };
  // the lap covers the first 86 degrees (clockwise from above, so angles grow downwards here)
  const band = (R: number, w: number, d0: number, d1: number, solid: boolean, drop: (d: number) => number): void => knit(k, frames((d): Pt => ({ p: P(R, -d, drop(d)), w }), d0, d1, 2), { mat: 'ring', under: 'purl', solid, cord: solid ? 'cord' : null, thick: solid ? 0.7 : 0.3 });
  for (const [r, w] of [[47, 0.5], [51, 1], [55.5, 0.6]]) band(r, w, 196, 338, false, () => 0.4); band(66.5, 1.5, 118, 322, false, () => 0); band(71, 0.7, 126, 312, false, () => 0);
}

/** Things around the yarn planet with the pole: threads and the sign everybody wants to pass first. */
export function poleSights(k: TrackKit): void {
  const o = at(M.pole), c = from(o, CHIN_Y + POLE_UP, POLE_L / 2, 0, 0); k.group({ at: c, rot: o.yaw }, () => {
    // loose windings: small circles on both sides of the road, tilted a little. A full circle around the middle would have to cross the road somewhere, or the moth hole
    for (const [d, pitch, lean, t] of [[21, 0, 8, '#7ff0dc'], [24, 24, -10, '#1fa79c'], [-13, 0, 9, '#7ff0dc'], [-16.5, 30, -12, '#1fa79c'], [-22, -20, 6, '#7ff0dc']] as [number, number, number, Hex][]) { const r = -90 + lean, n: V3 = [-sin(r), cos(r) * cos(pitch), cos(r) * sin(pitch)]; k.torus(Math.sqrt(POLE_R ** 2 - d * d) + 0.1, 0.7, { mat: 'strand', tint: t, at: [n[0] * d, n[1] * d, n[2] * d], rot: [pitch, 0, r], seg: 64, sides: 6, solid: false }); }
    k.group({ at: [10.5, POLE_R - 2.2, 0], rot: [0, 0, -19] }, () => { for (let i = 0; i < 6; i++) k.cyl(0.55, 1.5, { mat: 'paint', tint: i % 2 ? '#fff6e6' : '#ff5d6c', at: [0, i * 1.5, 0], solid: false }); k.ball(0.95, { mat: 'metal', tint: '#ffd84a', at: [0, 9.6, 0], seg: 24, solid: false }); });
    k.sign({ at: [11.2, POLE_R + 9.2, -0.4], rot: 180, size: [9.5, 2.9], text: 'POLE POSITION', font: 'display', fg: '#fff6d8', bg: '#ff5d6c', border: '#fff6d8', shape: 'round', double: true });
  });
}

// ------------------------------------------------------------------------------------------------------------- cat's cradle
/** One colossal paw of the night, fingers up, the road between its middle toes. The strings hang on its claws. */
const CLAWS: V3[] = [[-30.5, 13, 0], [-15.4, 21, 0], [15.4, 21, 0], [30.5, 13, 0]];
function paw(k: TrackKit): void {
  k.ball(23, { mat: 'starfur', at: [0, -27, -3], scale: [1.12, 0.92, 0.8], seg: 40, solid: false }); k.tube([[0, -30, -6], [1, -44, -9], [2, -58, -14]], (t) => mix(18, 20, t), { mat: 'starfur', sides: 18, step: 4, solid: false }); k.tube([[2, -57.5, -13.8], [10, -92, -34], [30, -130, -60]], (t) => mix(20, 26, t), { mat: 'starfade', sides: 18, step: 5, solid: false });
  k.group({ at: [2, -57, -13.6], rot: [29, 0, 12] }, () => { for (const [y, c] of [[-4.4, '#ff9ad2'], [0, '#fff3d6'], [4.4, '#8ff0ff']] as [number, Hex][]) k.torus(19.6 - y * 0.05, 2.5, { mat: 'strand', tint: c, at: [0, y, 0], seg: 48, sides: 10, solid: false }); }); // friendship bracelets, home-made
  CLAWS.forEach(([x, y], i) => { const out = Math.sign(x), far = i === 0 || i === 3; k.tube([[x * 0.62, -22, -2], [x * 0.95 + out * 1.5, -6, -2], [x + out * 0.6, y - 9, -1]], (t) => mix(far ? 8 : 7.4, far ? 6.2 : 5.9, t), { mat: 'starfur', sides: 16, step: 1.6, solid: false }); k.ball(far ? 6.7 : 6.4, { mat: 'starfur', at: [x + out * 0.6, y - 8.6, -0.8], solid: false }); k.ball(3.3, { mat: 'bean', at: [x + out * 0.5, y - 9.4, 4.4], scale: [1, 1.25, 0.62], solid: false });
    k.tube([[x, y - 5, 0], [x, y - 0.6, 0.9], [x, y + 1.6, 3.6]], (t) => mix(1.6, 0.25, t), { mat: 'thread', tint: '#fff3d6', sides: 8, solid: false }); });
  for (const [x, y, r] of [[0, -18.5, 7.4], [-7, -23.5, 6.2], [7, -23.5, 6.2]]) k.ball(r, { mat: 'bean', at: [x, y, 12.2], scale: [1, 0.85, 0.5], solid: false });
}
/** Both paws and the strings that are only to look at. `string` gives the points of the one cats can run along. */
export function cradle(k: TrackKit): void {
  const a = M.cradle - 9, b = M.jowl + 3, ya = CHIN_Y + 0.5, yb = 57.8; here(k, a, ya, () => paw(k)); k.group({ at: from(at(b), yb, 0, 0, 0), rot: at(b).yaw + 180 }, () => paw(k));
  const A = (i: number): V3 => { const c = CLAWS[i]; return from(at(a), ya, 1.2, c[0], c[1] - 0.6); }, B = (i: number): V3 => { const c = CLAWS[i]; return from(at(b), yb, -1.2, c[0], c[1] - 0.6); };
  const line = (p: V3, q: V3, sag: number, c: Hex, r = 0.24): void => { k.tube(Array.from({ length: 7 }, (_, i): V3 => { const t = i / 6; return [mix(p[0], q[0], t), mix(p[1], q[1], t) - sag * 4 * t * (1 - t), mix(p[2], q[2], t)]; }), r, { mat: 'string', tint: c, sides: 6, step: 4, solid: false }); }; // light runs along them, as along the one that can be ridden
  // the figure: outer strings straight, inner ones crossed, a diamond in the middle
  line(A(0), B(0), 3, '#ff9ad2'); line(A(3), B(3), 3, '#ff9ad2'); line(A(1), B(2), 1.5, '#ffd84a'); line(A(2), B(1), 1, '#ffd84a'); line(A(0), B(2), 5, '#8ff0ff'); line(A(3), B(1), 5.5, '#8ff0ff'); line(A(1), B(3), 4, '#c9a2ff'); line(A(2), B(0), 4.5, '#c9a2ff');
}
