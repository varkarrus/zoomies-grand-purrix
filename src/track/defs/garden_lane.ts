// BACKYARD BOLT, along the road: the cold frames everybody races across, chalk on the lawn, and the people at the roadside who would rather not be watched at work.
import { Euler } from 'three';
import { clamp01, mod, smooth } from '../../core/math.ts';
import { Rng } from '../../core/rng.ts';
import type { Hex, V3 } from '../../core/types.ts';
import { curve, sweep } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { plant } from './garden_green.ts';
import { BLUE, CREAM, RED, SUNNY, TERRA, flat, gloss } from './garden_looks.ts';
import { at, ground, heightAt, off } from './garden_plan.ts';
import { gnome, notice, slipper } from './garden_things.ts';

const RAD = Math.PI / 180, E = new Euler(), CHALK: Hex = '#fffdf2';
/** Paint on the road, readable for whoever comes along it. */
const onRoad = (s: number, right: number, lean = 0): { at: V3; rot: V3 } => ({ at: off(s, right, 0.07), rot: [-90, at(s).yaw + 180 + lean, 0] });

export function laneLife(k: TrackKit): void { chalked(k); hopscotch(k); angler(k); burglar(k); patrol(k); }

// ------------------------------------------------------------------------------------------------- the cold frames

/** Where they begin, and how high they end. */
export const FRAMES = [545, 589], HIGH = 3;
const LONG = 20.5;
/** A cold frame right across the road: one long slanted pane with the salad under it, smallest first. Up and off the end. */
export function coldFrame(k: TrackKit, s: number): void {
  const y = heightAt(s), rise = (d: number): number => 0.05 + (HIGH * d) / 20, on = (d: number, right: number, up: number): V3 => { const p = off(s + d, right); return [p[0], y + up, p[2]]; };
  const P = [0, 5, 10, 15, LONG].map((d) => ({ p: on(d, 0, rise(d)), w: 8 })); k.road(P, { mat: 'lid', side: 'sleeper', thick: HIGH + 0.4, only: 'collision' });
  k.deco(() => {
    k.road(P, { mat: 'lid', thick: 0 }); k.road([1.8, 8, 14, LONG - 0.2].map((d) => ({ p: on(d, 0, 0.2), w: 7.9 })), { mat: 'soil', thick: 0 }); const F = curve(P, { step: 3 });
    for (const x of [-7.9, -4, 0, 4, 7.9]) k.add(sweep(F, () => [[x - 0.2, 0.02], [x - 0.2, 0.15], [x + 0.2, 0.15], [x + 0.2, 0.02]], { smooth: false }), flat(CREAM)); for (const d of [0.1, 5, 10, 15, LONG - 0.2]) k.box(16, 0.14, 0.42, flat(CREAM, on(d, 0, rise(d)), { rot: [-8.5, at(s + d).yaw, 0] }));
    for (const q of [-1, 1]) k.add(sweep(F, (f) => { const h = f.pos.y - y + 0.4, r: [number, number][] = [[7.9, -h], [7.95, 0.12], [8.55, 0.12], [8.55, -h]]; return q > 0 ? r : r.map(([a, b]): [number, number] => [-a, b]).reverse(); }, { smooth: false }), { mat: 'sleeper' }); k.box(17.4, HIGH + 0.45, 0.5, { mat: 'sleeper', at: on(LONG, 0, -0.35), rot: at(s + LONG).yaw });
  });
  salad(k);
  const r = new Rng(`salad ${s}`), spa = s > 580; for (let d = 2.6; d < 19.4;) { const size = Math.min(0.3 + (1.15 * d) / 19.6, (rise(d) - 0.3) / 0.95), n = Math.floor(15 / (2.2 * size)); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (15 / n); if (spa && d > 12 && x < -1) continue; k.place(size > 0.6 ? 'lettuce' : 'seedling', { at: on(d, x + r.range(-0.15, 0.15), 0.18), rot: r.range(0, 360), scale: size, tint: (i + Math.floor(d)) % 5 === 0 ? '#ffb7c4' : undefined, solid: false }); } d += 2.15 * Math.max(0.35, size); }
  if (spa) k.group({ at: on(17.6, -4.4, 0.85), rot: [-90, at(s + 17).yaw + 16, 0], scale: 0.56 }, () => { gnome(k, { at: [0, 0, 0], hat: SUNNY, coat: '#ff9a7a' }); k.deco(() => { k.box(4.4, 7.6, 0.12, { mat: 'towel', at: [0, -0.8, -1.25] }); for (const e of [-1, 1]) k.cyl(0.34, 0.12, flat('#cfe89a', [e * 0.38, 3.2, 0.86], { rot: [90, 0, 0], sides: 9 })); }); }); // cucumber, on the eyes
}
/** Two sizes of salad, one unit across. */
function salad(k: TrackKit): void {
  k.prop('lettuce', () => { for (const [n, r0, r1, h, c, o] of [[7, 0.12, 1, 0.42, '#7fbf45', 0], [6, 0.1, 0.72, 0.72, '#a5d65c', 0.4]] as [number, number, number, number, Hex, number][]) for (let i = 0; i < n; i++) { const a = ((i + o) / n) * Math.PI * 2, P = (r: number, y: number, w: number): V3 => [Math.sin(a) * r + Math.cos(a) * w, y, Math.cos(a) * r - Math.sin(a) * w], m = (r0 + r1) / 2; k.quad(P(r0, 0.08, -0.1), P(r0, 0.08, 0.1), P(m, h * 0.55, 0.36), P(m, h * 0.55, -0.36), { mat: 'petal', tint: c, solid: false }); k.quad(P(m, h * 0.55, -0.36), P(m, h * 0.55, 0.36), P(r1, h, 0.24), P(r1, h, -0.24), { mat: 'petal', tint: c, solid: false }); } k.ball(0.42, { ...flat('#d5ec8e', [0, 0.34, 0]), seg: 5 }); }, { shadow: false });
  k.prop('seedling', () => { for (let i = 0; i < 4; i++) { const a = i * 1.57, d: V3 = [Math.sin(a), 0, Math.cos(a)]; k.quad([0, 0.1, 0], [d[0] * 0.5 + d[2] * 0.3, 0.42, d[2] * 0.5 - d[0] * 0.3], [d[0] * 0.95, 0.6, d[2] * 0.95], [d[0] * 0.5 - d[2] * 0.3, 0.42, d[2] * 0.5 + d[0] * 0.3], { mat: 'petal', tint: '#a5d65c', solid: false }); } }, { shadow: false });
}

// -------------------------------------------------------------------------------------------------- chalk on the lawn

/** What everybody thinks on the way round the pool, one letter at a time; and a crossing for those who take longer. */
function chalked(k: TrackKit): void {
  for (const [i, c] of [...'WHEEEEEE!'].entries()) k.sign({ ...onRoad(159 + i * 6.6, -3.4 - 1.3 * Math.sin(i * 0.8), (i % 2 ? 7 : -8) + i * 2), size: [4.6, 4.6 + i * 0.12], text: c, fg: CHALK, font: 'hand' });
  k.deco(() => { for (let i = -3; i <= 3; i++) { const p = onRoad(254, i * 2.3); k.box(1.15, 0.05, 5.4, { mat: 'chalk', at: p.at, rot: at(254).yaw }); } });
  const p = off(249, 12.6), q = off(255, 13.8); N.snail(k, [q[0], ground(q[0], q[2]) + 0.05, q[2]], { rot: at(254).yaw + 90, scale: 0.9 }); notice(k, { at: [p[0], ground(p[0], p[2]), p[2]], rot: at(249).yaw + 196, w: 8.6, posts: 1.7, tilt: -2, lines: [['SNAIL CROSSING', 1.3], ['allow 40 minutes', 1.05, RED]] });
}

/** And up the ramp home: a hopscotch with nine squares, one for each life. */
/** `back`: written for those who leave. */
export function hopscotch(k: TrackKit, back = false): void {
  const hues: Hex[] = [CHALK, '#ffb3cf', '#ffe27a', '#a8dcff'], on = (s: number, x: number, fn: () => void): void => { const slope = Math.atan2(heightAt(s + 2) - heightAt(s - 2), 4) / RAD; k.group({ at: off(s, -x, 0.08), rot: [-slope, at(s).yaw, 0] }, () => k.deco(fn)); };
  const text = (t: string, w: number, h: number, fg: Hex): void => { k.sign({ at: [0, 0.03, 0], rot: [-90, back ? 0 : 180, 0], size: [w, h], text: t, fg, font: 'hand' }); }, W = 4.9;
  [[0], [0], [0], [1, -1], [0], [1, -1], [0]].flatMap((row, r) => row.map((x) => [1069 + r * 5.6, x * 2.6])).forEach(([s, x], i) => on(s, x, () => { const o = { mat: 'chalk', tint: hues[i % 4] }; for (const e of [-1, 1]) { k.box(W, 0.03, 0.26, { ...o, at: [0, 0, (e * W) / 2] }); k.box(0.26, 0.03, W, { ...o, at: [(e * W) / 2, 0, 0] }); } text(String(back ? 9 - i : i + 1), 3.2, 3.6, hues[i % 4]); }));
  on(1112, 0, () => { const a = Array.from({ length: 13 }, (_, i): V3 => { const w = (i / 12) * Math.PI; return [Math.cos(w) * 6, 0, Math.sin(w) * 5 - 2.6]; }); for (let i = 0; i < 12; i++) k.quad(...band(a[i], a[i + 1], 0.13), { mat: 'chalk' }); k.box(12, 0.03, 0.26, { mat: 'chalk', at: [0, 0, -2.6] }); text(back ? 'AWAY' : 'HOME', 8.4, 3.4, CHALK); });
}
/** A chalk line from a to b, as a flat strip that shows upwards. */
const band = (a: V3, b: V3, w: number): [V3, V3, V3, V3] => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = ((b[2] - a[2]) / l) * w, z = (-(b[0] - a[0]) / l) * w; return [[a[0] - x, a[1], a[2] - z], [b[0] - x, b[1], b[2] - z], [b[0] + x, b[1], b[2] + z], [a[0] + x, a[1], a[2] + z]]; };

// ------------------------------------------------------------------------------------------------------ the roadside

/** He has been sitting here since spring. Last week something bit. */
export function angler(k: TrackKit): void {
  const x = -143, z = 211, y = ground(x, z), r = new Rng('angler'); k.group({ at: [x, y, z], rot: 214 }, () => {
    k.deco(() => {
      k.cyl(1, 0.1, { mat: 'pond', at: [0, 0.05, 0], sides: 22, scale: [7, 1, 5] }); for (let i = 0; i < 19; i++) { const a = (i / 19) * Math.PI * 2; k.ball(0.95 + r.range(-0.2, 0.3), { ...flat((['#cfc4b8', '#b9aea8', '#ddd0bd'] as const)[i % 3], [Math.sin(a) * 7.2, 0.1, Math.cos(a) * 5.2], { scale: [1.15, 0.6, 1], rot: r.range(0, 360) }), seg: 6 }); }
      for (const [px, pz, s] of [[2.6, 1.4, 1], [3.9, 0.2, 0.7], [-3.8, 2.2, 0.8]]) { k.cyl(s, 0.06, { ...flat('#6db04a', [px, 0.18, pz]), sides: 10 }); } k.ball(0.42, flat('#ffb3cf', [2.6, 0.42, 1.4], { seg: 6, scale: [1, 0.8, 1] }));
      k.lathe([[1.7, 0], [1.7, 0.6], [1.45, 0.6], [1.1, 2.2]], { ...flat(TERRA, [-6.4, 0, -1.2]), sides: 11 }); k.cyl(1.1, 0.1, flat('#c8754a', [-6.4, 2.15, -1.2], { sides: 11 }));
      k.tube([[-5.2, 4, -0.2], [-2.4, 6.6, 0.3], [0.4, 7.9, 0.6]], (u) => 0.13 - 0.07 * u, { mat: 'wood', sides: 5, step: 1.5 });
    });
    gnome(k, { at: [-6.4, 2.2, -1.2], rot: 74, scale: 0.86, hat: '#6fbf5a', coat: '#c98a4a', arm: 'side' }); notice(k, { at: [4.2, 0, -5.2], rot: 6, w: 6.6, posts: 1.5, tilt: 3, lines: [['NO FISH', 1.6, RED], ['(we looked)', 1.05]] }); for (const [px, pz] of [[8, -1.6], [-7.4, 3.6], [-5.6, -4.6]]) plant(k, 'grass', [px, 0, pz], { scale: 1.1 });
  });
  const c = Math.cos(214 * RAD), s = Math.sin(214 * RAD), tip: V3 = [x + 0.4 * c + 0.6 * s, y + 7.9, z - 0.4 * s + 0.6 * c]; k.mover('the catch', { solid: false, motion: (t, p, q) => { p.set(...tip); q.setFromEuler(E.set(0.16 * Math.sin(t * 1.7), 214 * RAD + 0.5 * Math.sin(t * 0.6), 0.12 * Math.sin(t * 1.3 + 1))); }, build: () => { k.box(0.06, 4.2, 0.06, flat(CREAM, [0, -4.2, 0])); slipper(k, { at: [0, -5.4, 0], rot: [76, 0, 0], scale: 1.1, tint: '#a98be0', pom: CREAM }); } });
}

/** Please do not pull. (Nobody said anything about pulling from below.) */
export function burglar(k: TrackKit): void {
  const x = -50, z = 221, y = ground(x, z), spot = (i: number): number => (i - 2) * 2.9; const carrot = (): void => { k.cone(0.62, 2.7, { ...flat('#ff8d2e', [0, 0.55, 0], { rot: [180, 0, 0] }), sides: 8 }); k.ball(0.6, { ...flat('#ff8d2e', [0, 0.5, 0], { scale: [1, 0.4, 1] }), seg: 8 }); for (let i = 0; i < 5; i++) k.cone(0.2, 1.7, { ...flat(i % 2 ? '#5fae4a' : '#79c455', [0, 0.6, 0], { rot: [i ? 24 : 0, i * 90, 0] }), sides: 4 }); };
  k.group({ at: [x, y, z], rot: 38 }, () => { k.deco(() => { k.ball(1, { mat: 'soil', at: [0, -0.1, 0], scale: [8.6, 0.8, 2.1], seg: 14, part: 0.5 }); for (let i = 0; i < 5; i++) if (i !== 2) k.group({ at: [spot(i), 0.55, 0], rot: [0, i * 70, i % 2 ? 7 : -5] }, carrot); k.cyl(1.25, 0.14, { mat: 'dark', at: [0, 0.62, 0], sides: 12 }); }); notice(k, { at: [0.8, 0, 3.4], rot: 176, w: 7.6, posts: 3.3, tilt: -3, lines: [['PLEASE DO', 1.3], ['NOT PULL', 1.3]] }); });
  const T = 8.5, at0 = (up: number): V3 => [x, y + up, z]; // wiggle, gone; somebody has a look round; and in the next row there is always another one
  k.mover('the carrot', { solid: false, motion: (t, p, q) => { const u = mod(t, T), w = u > 2.4 && u < 3.5 ? 1 : 0; p.set(...at0(0.62 - 0.22 * w * clamp01(u - 2.4) - 4.5 * smooth((u - 3.5) / 0.14) * (1 - smooth((u - 8) / 0.3)))); q.setFromEuler(E.set(0.1 * w * Math.sin(u * 31), 0, 0.16 * w * Math.sin(u * 37))); }, build: () => k.deco(carrot) });
  k.mover('carrot thief', { solid: false, motion: (t, p, q) => { const u = mod(t, T); p.set(...at0(-3.4 + 3.3 * smooth((u - 4.1) / 0.25) * (1 - smooth((u - 7.2) / 0.2)) + (u > 4.5 && u < 7 ? 0.07 * Math.sin(u * 22) : 0))); q.setFromEuler(E.set(0, 218 * RAD + 0.9 * smooth((u - 4.9) / 0.2) - 1.7 * smooth((u - 5.8) / 0.25) + 0.8 * smooth((u - 6.7) / 0.2), 0)); }, build: () => k.deco(() => {
    k.ball(1.1, { ...flat('#6a5872', [0, 0.9, 0], { scale: [1, 1.35, 0.95] }), seg: 10 }); k.cone(0.55, 0.9, { ...flat('#8a7592', [0, 1.35, 0.75], { rot: [96, 0, 0] }), sides: 8 }); k.ball(0.26, gloss('#ff8fa8', [0, 1.28, 1.66], { seg: 7 })); for (const e of [-1, 1]) { k.torus(0.3, 0.07, { ...gloss('#3a2f4f', [e * 0.4, 1.8, 0.93], { rot: [78, 0, 0] }), seg: 10, sides: 4 }); k.ball(0.46, { ...flat('#ffb3a8', [e * 0.95, 0.72, 0.75], { scale: [0.7, 0.6, 1] }), seg: 6 }); }
    k.ball(0.98, { ...gloss(SUNNY, [0, 2, -0.08], { scale: [1, 0.85, 1.05] }), part: 0.5, seg: 10 }); k.cyl(1.16, 0.1, { ...gloss(SUNNY, [0, 1.98, 0]), sides: 12 }); k.cyl(0.26, 0.24, { mat: 'bulb', at: [0, 2.4, 0.86], rot: [72, 0, 0], sides: 8 }); k.group({ at: [0.15, 1, 1.5], rot: [0, 20, 82], scale: 0.62 }, carrot); }) });
}

/** The gnomes have borrowed a hair dryer. */
export function patrol(k: TrackKit): void {
  const x = 104, z = 62.5, y = ground(x, z); k.group({ at: [x, y, z], rot: -34 }, () => {
    gnome(k, { at: [-3.6, 0, 0], rot: 4, hat: BLUE, coat: '#3f5f9f', arm: 'side' }); gnome(k, { at: [5.8, 0, -1.6], rot: -14, scale: 0.88, hat: BLUE, coat: '#3f5f9f', arm: 'up' }); notice(k, { at: [1.4, 0, -0.4], w: 7.2, posts: 1.6, tilt: 2, lines: [['SPEED CHECK', 1.3, '#2f4f8f', 'display'], ['faster, please', 1.15]] });
    k.deco(() => { k.group({ at: [-6, 2.6, 0.7], rot: [-6, 0, 0] }, () => { k.cyl(0.72, 1.9, { ...gloss('#ff8fb4', [0, 0.6, -0.8], { rot: [90, 0, 0] }), r2: 0.55, sides: 10 }); k.cyl(0.62, 0.2, { ...gloss('#3a2f4f', [0, 0.6, 1.05], { rot: [90, 0, 0] }), sides: 10 }); k.box(0.5, 1.4, 0.6, gloss('#ff8fb4', [0, -0.9, -0.3], { rot: [12, 0, 0] })); k.ball(0.74, gloss('#ff8fb4', [0, 0.6, -0.85], { seg: 9 })); }); });
  });
}
