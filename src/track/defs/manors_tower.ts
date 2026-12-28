// Bad Manors, part 6: the bell tower, the chimney beside it, and the loft where the blades keep time.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import { mod } from '../../core/math.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { ghost, portrait } from './manors_folk.ts';
import { runner } from './manors_hall.ts';
import { AMBER, BONE, BRASS, CREAM, CRIMSON, GOLD, INK, IRON, PALE, STONE, WALNUT, gloss, lamp, matte } from './manors_look.ts';
import { BALL, BAR, CHIM, CLIMB, LEAP, LOFT, PANTRY, RW, STEPS, TERRACE, TOWER, ZL, beside, pendulum } from './manors_plan.ts';
import { arc, candles, flat, frame, gothic, loaf, post, sleeper, web } from './manors_things.ts';
import type { P2 } from './manors_things.ts';

const RAD = Math.PI / 180, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), TICK = new Quaternion();
/** A round wall with holes in it: `gaps` = [from, to (degrees, 0 = +x, 90 = +z, the first may be below 0), y0, y1]. */
export function drum(k: TrackKit, c: V3, r: number, t: number, y0: number, y1: number, gaps: [number, number, number, number][], inside: string, outside: string): void {
  const s = G.shape(), o = G.shape(), at = (a: number, q: number, y: number): V3 => [c[0] + q * Math.cos(a * RAD), y, c[2] + q * Math.sin(a * RAD)], cuts = [...new Set([...Array.from({ length: 37 }, (_, i) => i * 10), ...gaps.flatMap((g) => [mod(g[0], 360), mod(g[1], 360)])])].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], b = cuts[i], g = gaps.filter((q) => mod((a + b) / 2 - q[0], 360) < q[1] - q[0]).sort((p, q) => p[2] - q[2]); let y = y0; const u0 = a * RAD * r, u1 = b * RAD * r;
    const piece = (lo: number, hi: number): void => { if (hi - lo < 0.01) return; G.quad(s, at(a, r, lo), at(b, r, lo), at(b, r, hi), at(a, r, hi), [u0, lo, u1, hi]); G.quad(o, at(b, r + t, lo), at(a, r + t, lo), at(a, r + t, hi), at(b, r + t, hi), [u1, lo, u0, hi]); };
    for (const q of g) { piece(y, q[2]); G.quad(s, at(a, r + t, q[2]), at(b, r + t, q[2]), at(b, r, q[2]), at(a, r, q[2])); G.quad(s, at(a, r, q[3]), at(b, r, q[3]), at(b, r + t, q[3]), at(a, r + t, q[3])); y = q[3]; } piece(y, y1);
  }
  for (const [a, b, lo, hi] of gaps) { G.quad(s, at(a, r, lo), at(a, r + t, lo), at(a, r + t, hi), at(a, r, hi)); G.quad(s, at(b, r + t, lo), at(b, r, lo), at(b, r, hi), at(b, r + t, hi)); }
  k.add(s, { mat: inside }); k.add(o, { mat: outside, tint: STONE });
}

/** `back`: one comes down. The landing is open where the bell rope comes by, and he winds his wool up again. */
export function tower(k: TrackKit, back = false): void {
  const [x, , z] = TOWER; k.cyl(RW + 2.4, 20, { mat: 'stone', tint: STONE, top: 'flags', at: [x, BALL - (back ? 20.04 : 20), z], sides: 36 }); k.box(19, 2, 22, { mat: 'flags', at: [107, BALL - 2.01, 13] }); for (const s of [-1, 1]) k.box(1, 14, 26, { mat: 'paper', at: [107 + s * 8, BALL, 11.5 + s * -1.5 + (s < 0 ? 8 : 0)], ...(back ? { surf: 'slick' } : {}) }); // downhill one comes in so fast that one would run up them
  if (!back) k.group({ at: [0, BALL + 7, 0], rot: [-90, 0, 0] }, () => k.extrude([[98.6, -7.9], [98.6, -24], [90.4, -24]], 14, { mat: 'paper', surf: 'slick' })); // whoever fell into the well made straight for the stair and stood at the back of this wall: now he slides along it to the way in
  drum(k, TOWER, RW, 2.4, BALL, FLOOR2, [[8, 62, BALL, BALL + 12]], 'paper', 'stone'); drum(k, TOWER, RW, 2.4, FLOOR2, 62, [...(back ? [] : [[-32, 22, CHIM.top - 1, CHIM.top + 11] as [number, number, number, number]]), [209, 247, STEPS - 1.5, LOFT + 11]], 'claret', 'stone'); drum(k, TOWER, RW, 2.4, 62, 96, [], 'paper', 'stone');
  const up = CLIMB.part('foot', 'top').slice(4); k.road(up, { mat: 'flags', side: 'stone', thick: 1.4, curb: 'stone', curbH: 0.5, curbW: 0.7 }); k.box(20, 1.4, 14, { mat: 'flags', at: [x - 9.5, STEPS - 1.44, ZL] }); k.box(back ? 9 : 19, 2.8, 0.9, { mat: 'stone', tint: STONE, at: [x - (back ? 4.5 : 9.5), STEPS - 0.4, ZL + 7], surf: 'slick' }); // the landing touches the scratching board, and nobody walks off it into the well
  k.sweep(beside(up, 6.7).map(({ at }) => ({ p: at })), [[-0.35, -0.3], [0.35, -0.3], [0.35, 1.7], [0.55, 1.8], [0.55, 2.2], [-0.55, 2.2], [-0.55, 1.8], [-0.35, 1.7]], { mat: 'stone', tint: PALE, smooth: false, surf: 'slick' }); // a parapet: it is a long way down to the ringer
  k.road(([[1, 40.8], [-6, 41.3], [-12, 42], [-18, 42.4], [-22, 42.5]] as const).map(([a, h]) => ({ p: [x + 30.4 * Math.cos(a * RAD), h, z + 30.4 * Math.sin(a * RAD)] as V3, w: 1.7 })), { mat: 'flags', side: 'stone', thick: 4.6 }); // where the pantry roof comes in, the sill rises with the stair, or wide ones would slip in underneath
  // lanterns on the inside of the bend all the way up, the family on the outside
  beside(up, 6.7, 3, 2).forEach(({ at, yaw }, i) => { if (Math.hypot(at[0] - x, at[2] - z) < 17) post(k, at, { rot: yaw - 90, scale: 0.8 }); if (i % 3 === 1) k.light([at[0], at[1] + 5, at[2]], '#ffb45a', { intensity: 1.2, radius: 20, flicker: 'candle' }); });
  const free = (a: number, y: number): boolean => { const q = mod(a, 360); return !((q > 2 && q < 68 && y < BALL + 14) || ((q > 322 || q < 28) && y > CHIM.top - 9 && y < CHIM.top + 13) || (q > 203 && q < 253 && y > STEPS - 9)); };
  k.deco(() => {
    k.torus(RW - 0.1, 0.55, gloss(GOLD, [x, FLOOR2, z], { seg: 48, sides: 6 })); // above this ledge the wallpaper is red, and he collects clocks
    beside(up, -9.6, 4, 3).forEach(({ at }, i) => { const a = Math.atan2(at[2] - z, at[0] - x), y = at[1] + 4.6, r = RW - 0.3; if (!free(a / RAD, y)) return; const p: V3 = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], rot = 270 - a / RAD; if (y > FLOOR2 + 6 && i % 3 !== 2) { clock(k, [x + Math.cos(a) * (r - 0.6), at[1], z + Math.sin(a) * (r - 0.6)], rot, i); return; } if (i % 3 === 2) gothic(k, p, { rot, w: 5, h: 11, pane: '#5f70e0', cat: i % 2 === 0 }); else portrait(k, i, p, 5.6, { rot }); });
    if (back) { const a = -7 * RAD, r = RW - 0.6; frame(k, [x + Math.cos(a) * r, 39.6, z + Math.sin(a) * r], 9, 9, { rot: 277, tint: '#3a2a3a', crown: false }); k.sign({ at: [x + Math.cos(a) * r, 44.2, z + Math.sin(a) * r], rot: 277, size: [8.8, 8.6], text: 'CLOSED\nFOR\nMOURNING.', fg: '#e8dcff', bg: '#1a1024', font: 'serif' }); } // the window to the pantry roof
    if (!back) k.sign({ at: [x + 12, BALL + 9, z - 26.6], rot: -24, size: [12, 2.4], text: 'TO THE BELL. AND THE BREAD.', fg: '#ffe9b8', bg: '#3a2040', border: GOLD, font: 'serif', shape: 'arrow' });
    for (const [a, y] of [[20, 60], [80, 60], [140, 60]]) k.box(1.6, 1.8, RW * 2, { mat: 'planks', tint: '#5a3a4a', at: [x, y, z], rot: a }); for (let i = 0; i < 11; i++) { const a = [20, 80, 140][i % 3] * RAD, d = -22 + i * 4.3; sleeper(k, [x + Math.sin(a) * d, 60, z + Math.cos(a) * d], { rot: i * 50, scale: 1.7 + (i % 3) * 0.3 }); }
    for (const a of [50, 170, 290]) web(k, [x + Math.cos(a * RAD) * (RW - 3), 59, z + Math.sin(a * RAD) * (RW - 3)], 8, { rot: 270 - a });
    k.torus(15.5, 0.5, matte(CRIMSON, [x, BALL + 0.05, z], { seg: 32, sides: 4 })); k.cyl(6, 0.1, matte('#8a2a4a', [x, BALL, z], { sides: 28 }));
  });
  runner(k, [35.4, 28, 20, 13, 7].map((q) => ({ p: [107, BALL, q] as V3 })).concat(CLIMB.part('foot', 'high').slice(0, 6).map(({ p }) => ({ p })))[back ? 'reverse' : 'slice'](), 10, 0.05); bell(k); knitting(k, -4.2, back);
}

/** Up here the wall changes its colour. */
const FLOOR2 = 31;
/** A clock as tall as a cupboard, with a cat's face for a dial. Its pendulum keeps the waltz; the time on it is anybody's guess. */
function clock(k: TrackKit, at: V3, rot: number, i: number): void {
  k.deco(() => k.group({ at, rot }, () => {
    k.box(3.4, 1.2, 1.5, matte(WALNUT)); k.box(2.6, 5.6, 1.2, matte('#8a4f48', [0, 1.2, 0])); k.box(1.7, 4.4, 0.1, matte(INK, [0, 1.8, 0.62])); k.box(3.6, 3.6, 1.6, matte(WALNUT, [0, 6.6, 0.1], { round: 0.2 })); for (const s of [-1, 1]) k.cone(0.8, 1.6, matte(WALNUT, [s * 1.1, 10.1, 0.1], { sides: 4 }));
    k.cyl(1.5, 0.12, lamp('#fff0c0', [0, 8.4, 0.92], { rot: [90, 0, 0], sides: 20 })); k.torus(1.55, 0.16, gloss(GOLD, [0, 8.4, 0.98], { rot: [90, 0, 0], seg: 20, sides: 5 })); for (const s of [-1, 1]) k.ball(0.2, matte(INK, [s * 0.6, 8.8, 1.08], { seg: 6, scale: [0.7, 1.3, 0.4] })); for (const [l, q] of [[1.2, 37 * i + 20], [0.8, 101 * i]]) k.box(0.16, l, 0.06, matte(CRIMSON, [0, 8.4, 1.12], { rot: [0, 0, q] }));
  }));
  k.mover(`tick${i}`, { motion: (t, p, q) => { p.set(at[0], at[1] + 6.4, at[2]); q.setFromAxisAngle(Y, rot * RAD).multiply(TICK.setFromAxisAngle(Z, 0.2 * Math.sin((t * 2 * Math.PI) / BAR + i))); }, solid: false, castShadow: false, build: () => k.deco(() => { k.box(0.12, 3.4, 0.08, gloss(BRASS, [0, -3.4, 0.78])); k.cyl(0.62, 0.14, gloss(GOLD, [0, -3.6, 0.76], { rot: [90, 0, 0], sides: 14 })); }) });
}

/** He knits. Every eight bars he drops it at the top of the stairs. The thread on the floor shows where it always runs: along the wall. */
export function knitting(k: TrackKit, lane = -4.2, up = false): void {
  const F = k.curve(beside(CLIMB.part('foot', 'top'), lane).map(({ at }) => ({ p: at }))).frames, n = F.length, R = 2.1, basket: V3 = up ? [113.6, BALL, 18.6] : [112.9, BALL, 15.4], long = n - 1;
  k.mover('knitting', { motion: (t, p, q) => { const v = (t / (8 * BAR)) % 1, u = up ? 1 - v : v, s = Math.max(0, long * (1 - u * 1.12)), i = Math.min(long - 1, Math.floor(s)), f = F[i], g = F[i + 1]; p.copy(f.pos).lerp(g.pos, Math.min(1, s - i)); p.y += R + 0.5 * Math.abs(Math.sin(t * 5)); if (u > 0.893) { const e = (u - 0.893) / 0.107; p.x += (basket[0] - p.x) * e; p.z += (basket[2] - p.z) * e; p.y += 12 * e * (1 - e) - 4 * e * e; } else if (u < 0.05) p.y += 14 * (1 - u / 0.05) ** 2; q.setFromAxisAngle(f.right, (s * F[1].pos.distanceTo(F[0].pos)) / R); }, solid: false, hazard: { kind: 'spin', radius: R }, build: () => k.deco(() => {
    k.ball(R, matte('#e0304a', undefined, { seg: 16 })); for (const [a, b] of [[0, 0], [60, 20], [120, -20], [90, 90], [30, 70], [150, 50], [0, 60]]) k.torus(R + 0.02, 0.13, matte('#ff6a7a', undefined, { rot: [a, b, 0], seg: 18, sides: 4 })); for (const s of [-1, 1]) { k.cyl(0.12, 6.4, gloss('#ffe2a0', [s * -1.9, -2.4, s * 0.8], { rot: [0, 0, s * 38], sides: 5 })); k.ball(0.34, gloss(GOLD, [s * 2.1, 2.6, s * 0.8], { seg: 7 })); }
  }) });
  k.cyl(2.1, 2.3, { r2: 2.5, mat: 'sisal', at: basket, sides: 16, only: 'visual' }); k.box(0.6, 5, 8.6, { mat: 'paint', only: 'collision', at: up ? [112.9, BALL, 17.6] : [112.3, BALL, 18.4], rot: up ? -24 : 32, surf: 'slick' }); // whoever runs into it slides past
  k.deco(() => { k.tube(F.filter((_, i) => i % 4 === 0).map((f, i): V3 => [f.pos.x + 0.5 * Math.sin(i * 1.3) * f.right.x, f.pos.y + 0.1, f.pos.z + 0.5 * Math.sin(i * 1.3) * f.right.z]), 0.13, matte('#e0304a', undefined, { sides: 4, step: 2 })); for (const [a, b, c] of [[-0.9, -0.6, '#8a4ad0'], [1, 0.2, '#e0304a'], [-0.2, 1.1, '#f0a83a']] as [number, number, string][]) k.ball(1, matte(c, [basket[0] + a, BALL + 2.1, basket[2] + b], { seg: 9 })); k.torus(2.5, 0.3, matte('#a8744a', [basket[0], BALL + 2.3, basket[2]], { seg: 18, sides: 5 })); k.sign({ at: [114.3, BALL + 6, basket[2]], rot: -90, size: [6, 2.6], text: 'MIND THE\nKNITTING. N.', fg: '#3a2410', bg: CREAM, font: 'hand' }); });
}

/** Two tons of bronze in time with the waltz. The one who rings it goes up with the rope every time, and says whee. */
export function bell(k: TrackKit, rope = true): void {
  const [x, , z] = TOWER, w = (t: number): number => 0.36 * Math.sin((t * Math.PI) / (2 * BAR)); k.mover('bell', { motion: (t, p, q) => { p.set(x, 90, z); q.setFromAxisAngle(X, w(t)); }, solid: false, build: () => k.deco(() => {
    k.lathe([[11.5, -22], [11.8, -21], [9.4, -17.5], [7.8, -12], [6.8, -7], [4.6, -4.4], [0, -3.6]], gloss('#d89a4a', undefined, { sides: 32 })); k.lathe([[0, -8], [9, -20], [11.3, -22]], gloss('#6a4028', undefined, { sides: 24, scale: [1, 1, 1] })); for (const y of [-20.4, -9]) k.torus(y < -15 ? 11.6 : 7.4, 0.42, gloss(GOLD, [0, y, 0], { seg: 32, sides: 5 })); k.cyl(1, 5, gloss(BRASS, [0, -4, 0], { sides: 8 })); k.ball(2.4, gloss('#6a4028', [0, -23, 0], { seg: 12 }));
    for (const s of [-1, 1]) { k.ball(1.1, lamp(AMBER, [s * 3, -13, 7.2], { seg: 10, scale: [1, 1.3, 0.5] })); k.ball(0.5, matte(INK, [s * 3, -13, 7.8], { seg: 8, scale: [0.7, 2, 0.5] })); k.lathe([[2, -5], [0.1, 0]], gloss('#d89a4a', [s * 4.4, 0, 0], { sides: 4 })); } k.ball(0.6, matte('#ff8fb0', [0, -15, 8.2], { seg: 8 })); // it is a cat, like everything else here
  }) });
  if (rope) k.mover('ringer', { motion: (t, p, q) => { p.set(x, 27 + 7 * Math.sin((t * Math.PI) / (2 * BAR)), z); q.identity(); }, solid: false, castShadow: false, build: () => { k.deco(() => { k.cyl(0.24, 46, matte('#c9a070', [0, -4, 0], { sides: 6 })); k.ball(0.8, matte(CRIMSON, [0, -4.4, 0], { seg: 8, squash: 1.4 })); }); ghost(k, [0, -2, 0.7], { rot: 200, scale: 2, hat: 'night', arms: 'up' }); } });
}

export function loft(k: TrackKit, back = false): void {
  const x1 = 65, x0 = LEAP, L = x1 - x0, m = (x0 + x1) / 2, slots = BLADES.map((x) => x - x0 - 6);
  k.box(L, 3, 20, { mat: 'stone', tint: STONE, top: 'flags', at: [m, LOFT - 3, ZL] }); k.box(1.2, LOFT - STEPS + 3.95, 20, { mat: 'sisal', at: [x1 + 0.4, STEPS - 4, ZL] });
  const holes = (from: (x: number) => number): { at: number; w: number; y: number; h: number }[] => slots.map((x) => ({ at: from(x), w: 4.4, y: 5, h: 17 })), W = 56 - x0 - 6; // the blades swing further than the room is wide
  k.wall([x0 + 6, ZL - 10], [56, ZL - 10], { mat: 'stone', tint: STONE, y: LOFT, h: 24, t: 1.6, openings: holes((x) => x) }); k.wall([56, ZL + 10], [x0 + 6, ZL + 10], { mat: 'stone', tint: STONE, y: LOFT, h: 24, t: 1.6, openings: holes((x) => W - x) });
  k.box(L, 1.4, 23, { mat: 'planks', tint: '#4a3048', at: [m, LOFT + 24, ZL] });
  // it stands across the start on two legs
  for (const x of [-13.6, 14.6]) k.box(5, LOFT + 3, 17, { mat: 'stone', tint: STONE, at: [x, -6, ZL], grad: 0.4 });
  k.deco(() => {
    k.extrude([[-13, 0], [-13, 12], [13, 12], [13, 0], ...arc(0.5, -2, 11.2, 12, 168, 12)], 16, { mat: 'stone', tint: STONE, at: [0.5, LOFT - 15, ZL] }); k.prism(26, 15, L + 4, { mat: 'slate', at: [m, LOFT + 25.4, ZL], rot: 90 });
    k.sign({ at: [0.5, LOFT - 6.4, ZL + 8.2], size: [15, 3], text: 'NEVER QUITE THE END', fg: '#ffe9b8', font: 'serif' }); k.sign({ at: [0.5, LOFT - 6.4, ZL - 8.2], rot: 180, size: [15, 3], text: 'MIND THE HOUSE', fg: '#ffe9b8', font: 'serif' });
    for (const x of [31, 15.5, 48]) for (const s of [-1, 1]) gothic(k, [x, LOFT + 5, ZL - s * 9.1], { rot: s > 0 ? 0 : 180, w: 6, h: 14, pane: '#5f70e0' });
    for (const x of BLADES) for (const s of [-1, 1]) { loaf(k, [x + 1.4, LOFT, ZL + s * 6], 3.2, { rot: s > 0 ? 0 : 180, scale: 0.95, slices: 0 }); for (let i = 0; i < 7; i++) k.ball(0.16 + (i % 3) * 0.07, matte('#e0a860', [x + 2.6 * Math.sin(i * 2.4), LOFT + 0.1, ZL + s * (3.4 + (i % 4) * 0.5)], { seg: 5 })); }
    for (const x of BLADES) { k.box(1.1, 0.04, 18.4, matte('#6a4a6a', [x, LOFT + 0.02, ZL])); for (const s of [-1, 1]) k.box(0.16, 0.05, 18.4, lamp('#ff8a5a', [x + s * 3.1, LOFT + 0.02, ZL])); }
    k.sign({ at: [back ? x0 + 7 : 55.5, LOFT + 15, ZL], rot: back ? -90 : 90, size: [14, 3.4], text: 'MIND THE BREAD', fg: CRIMSON, bg: CREAM, border: CRIMSON, font: 'display' });
    for (const s of [-1, 1]) for (const x of [52, 30.5, 15.5, 1]) candles(k, [x, LOFT, ZL + s * 8.2], { scale: 1.2 });
  });
  for (const x of [46, 30.5, 15.5, 0]) k.light([x, LOFT + 9, ZL], '#ffb86a', { intensity: 1.2, radius: 20, flicker: 'candle' }); toasters(k, back ? 47.6 : LEAP + 3.4);
}
/** Where all that bread goes. It pops in time with the bell. */
function toasters(k: TrackKit, x: number): void {
  for (const s of [-1, 1]) { const at: V3 = [x, LOFT, ZL + s * 8.6]; k.box(6.4, 4.4, 3.2, { mat: 'gloss', tint: '#d8a0b8', at, round: 0.8 }); k.deco(() => { for (const q of [-0.7, 0.7]) k.box(4.6, 0.1, 0.8, lamp('#ff7a3a', [at[0], at[1] + 4.4, at[2] + q])); k.box(0.4, 0.8, 1, gloss(INK, [at[0] - 3.3, at[1] + 2.4, at[2]])); for (const q of [-1, 1]) { k.ball(0.3, matte(INK, [at[0] + q * 1.2, at[1] + 2.6, at[2] - s * 1.6], { seg: 7 })); k.cone(0.7, 1.4, gloss('#d8a0b8', [at[0] + q * 2.3, at[1] + 4.2, at[2]], { sides: 4 })); } k.ball(0.2, matte('#ff6a8a', [at[0], at[1] + 2.1, at[2] - s * 1.62], { seg: 6 })); }); }
  k.mover('toast', { motion: (t, p, q) => { const u = (t / (2 * BAR)) % 1; p.set(x, LOFT + (u < 0.55 ? 2.4 + 14 * (u / 0.55) * (1 - u / 0.55) : 1.6), ZL); q.setFromAxisAngle(X, u < 0.55 ? (u / 0.55) * 2 * Math.PI : 0); }, solid: false, castShadow: false, build: () => k.deco(() => { const P: P2[] = [[-1.5, 0], [1.5, 0], [1.5, 1.6], ...arc(0.85, 2, 1, -10, 100, 4), ...arc(-0.85, 2, 1, 80, 190, 4), [-1.5, 1.6]]; for (const s of [-1, 1]) for (const q of [-0.7, 0.7]) { k.extrude(P, 0.5, matte('#c98544', [0, 0, s * 8.6 + q])); for (const e of [-1, 1]) k.add(flat(P.map(([a, b]): P2 => [a * 0.84, b * 0.84 + 0.2]), 0.05), matte('#f0cf8a', [0, 0, s * 8.6 + q + e * 0.26])); } }) });
}

/** Three knives on three shafts. They were made for bread; so is he. */
export const BLADES = [38, 23, 8] as const;
/** `beat`: which place in the wave each has. On the way back one meets them in the other order. `radius`: how close is too close. */
export function blades(k: TrackKit, beat: readonly number[] = [0, 1, 2], radius = 2.6): void {
  BLADES.forEach((x, i) => k.mover(`blade${i}`, { motion: (t, p, q) => { p.set(x, LOFT + 22, ZL); q.setFromAxisAngle(X, pendulum(t, beat[i])); }, solid: false, hazard: { kind: 'spin', radius, offset: [0, -18.6, 0] }, build: () => k.deco(() => {
    k.cyl(1.5, 1.6, gloss(BRASS, [-0.8, 0, 0], { rot: [0, 0, -90], sides: 14 })); k.cyl(0.3, 7, gloss(IRON, [0, -6.6, 0], { sides: 6 })); k.box(1.3, 6.4, 1.8, matte(WALNUT, [0, -12, 0], { round: 0.4 })); for (const y of [-10.6, -8.8, -7]) k.cyl(0.24, 1.5, gloss(GOLD, [-0.75, y, 0], { rot: [0, 0, -90], sides: 7 })); k.box(1.5, 0.6, 2.4, gloss(GOLD, [0, -12.4, 0]));
    const teeth: P2[] = Array.from({ length: 15 }, (_, j): P2 => [1.5 + (j % 2 ? 0.34 : 0), -13 - j * 0.52]); k.extrude([[-1.5, -12.4], [1.5, -12.4], ...teeth, [0.4, -21.6], [-1.1, -20.6], [-1.5, -18]], 0.34, gloss('#e8ecff', undefined, { rot: 90 })); k.extrude([[-1.56, -12.6], [-0.7, -12.6], [-0.7, -19.6], [-1.1, -20.4], [-1.56, -18]], 0.4, gloss('#a8aed8', undefined, { rot: 90 }));
  }) }));
}

/** Out of the fire and up: five walls to kick off, soot on every one of them. */
export function chimney(k: TrackKit): void {
  const { x, back, breast, top } = CHIM; k.box(9, 2, breast - back + 1, { mat: 'planks', tint: '#3a2a3a', at: [x, BALL - 2.04, (back + breast) / 2] });
  k.box(12.5, top + 6, 12.7, { mat: 'stone', tint: '#8a7a98', top: 'flags', at: [x + 0.25, -6.05, back - 6.35] }); k.road(TERRACE.mid, { mat: 'flags', side: 'stone', thick: 2 }); // the back of it is the back of a pantry with a flat roof
  for (const s of [-1, 1]) k.box(1, top + 5 - BALL, breast - back + 2, { mat: 'stone', tint: '#6a5a78', at: [x + s * 4.5, BALL, (back + breast) / 2], surf: 'slick' });
  k.box(10, 7, 1, { mat: 'stone', tint: '#6a5a78', at: [x, 58, breast + 1], surf: 'slick' }); k.box(8, 17, 0.04, { mat: 'stone', tint: '#5a4a68', at: [x, 41, breast - 0.02], surf: 'slick' }); // no kick from higher up than that: it went clean over the roof
  const E = TERRACE.rim[9].p; k.box(2, 15, 4, { mat: 'stone', tint: '#8a7a98', at: [E[0] + 1.5, 37, E[2] - 1.55], rot: 46, surf: 'slick' }); k.sweep(TERRACE.rim, [[0, -4.6], [0, 7], [-0.25, 7], [-0.25, 7.7], [1.45, 7.7], [1.45, 7], [1.2, 7], [1.2, -4.6], [0, -4.6]], { mat: 'stone', tint: '#8a7a98', surf: 'slick', smooth: false, caps: true }); k.wall([x - 5.5, back - 0.5], [x - 5.5, 5.4], { h: 10.4, y: 37, mat: 'stone', tint: '#8a7a98', surf: 'slick' });
  k.zone('wind', [x, (BALL + top) / 2, (back + breast) / 2], [8, top - BALL, breast - back], { dir: [0, 60, 0], power: 13 }); // warm air: whoever misses a wall comes down slowly
  k.deco(() => { // where one should kick, somebody has already left prints
    const print = (y: number, far: boolean): void => { const z = far ? breast - 0.55 : back + 0.06, s = far ? -1 : 1; k.cyl(0.7, 0.05, lamp('#ffcf73', [x, y, z], { rot: [90, 0, 0], sides: 12 })); for (const [a, b] of [[-0.8, 0.7], [-0.3, 1.1], [0.3, 1.1], [0.8, 0.7]]) k.cyl(0.26, 0.05, lamp('#ffcf73', [x + a, y + b, z + s * 0.01], { rot: [90, 0, 0], sides: 8 })); }; for (const [y, f] of [[19, 0], [24.5, 1], [29, 0], [33.5, 1]]) print(y, !!f);
    for (let i = 0; i < 9; i++) { const a = i / 8; k.ball(0.55, matte(BONE, [x - 4.6, top + 6.6 - 1.8 * Math.sin(a * Math.PI), back - 1 - a * 8], { seg: 7, squash: 0.9 })); } k.sign({ at: [x - 4.9, top + 2.9, back - 5], rot: 90, size: [6, 2.6], text: 'GARLIC. NOT MINE.\nN.', fg: '#3a2410', bg: CREAM, font: 'hand' }); const lane = (z: number): number => { const P = PANTRY.pts, i = Math.max(1, P.findIndex(({ p }) => p[2] < z)), a = P[i - 1].p, b = P[i].p; return a[0] + ((b[0] - a[0]) * (a[2] - z)) / (a[2] - b[2]); }; runner(k, k.curve(TERRACE.mid).frames.filter((f) => f.pos.z > 4.6).map((f) => ({ p: [lane(f.pos.z), f.pos.y, f.pos.z] as V3 })), 3.4, 0.08);
    TERRACE.rim.slice(3, 9).forEach(({ p }) => k.box(1.5, 1.5, 1.5, { mat: 'stone', tint: '#6a5a78', at: [p[0] + 0.5, p[1] - 6, p[2] - 0.3], rot: 30 })); // stones it rests on
  });
  k.bouncePad([x, BALL - 0.04, 18.9], { r: 3.1, power: 34, mat: 'damask', rim: 'oak' }); // a footstool with good springs, for whoever has slipped down to the bottom
  k.light([x, BALL + 12, (back + breast) / 2], '#ffcf8a', { intensity: 1.4, radius: 16 }); k.light([x, top + 6, back - 7], '#ffcf8a', { intensity: 0.9, radius: 16 });
}
