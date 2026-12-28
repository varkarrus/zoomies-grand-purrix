// 3:00 AM, the bed. Somebody is trying to sleep in it. Eight cats have other plans.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { here } from './kitchen.ts';
import { N, runner } from './threeam_look.ts';
import { BED, dawn, ease, keys } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, { long: L, half: W } = BED;
/** How high the blanket lies over the mattress: `t` from the foot end, `q` to the side. There is a person under it. */
const quilt = (t: number, q: number): number => { const lie = ease((11 - Math.abs(q)) / 6); return 0.35 + keys([[0, 0.3], [5, 1.5], [12, 2.7], [17, 3.2], [21, 3.4], [28, 5.2], [35, 4.3], [41, 3.4], [50, 2.4]], t) * lie + 0.16 * Math.sin(q * 1.15 + 0.6 * Math.sin(t * 0.5)) * Math.sin(t * 0.37 + 1) * (1 - lie * 0.95); };
/** A place on the blanket in the world. */
export const onBed = (t: number, q = 0, y = 0): V3 => [BED.at[0] - t, BED.at[1] + quilt(t, q) + y, BED.at[2] + q];
/** Where the pillow's edge is first touched. It covers the Human's head, and it bounces. */
export const PILLOW = { t: 43.5, len: 6, wide: 13, power: 30 };

function mats(k: TrackKit): void {
  k.mat('quilt', { color: '#ffffff', scale: 1, foot: 'cloth', glsl: 'vec2 g = uv/5.4, id = floor(g), f = fract(g) - .5; float h = hash21(id), h2 = hash21(id + 4.); vec3 a = h < .22 ? vec3(.10,.03,.30) : h < .42 ? vec3(.22,.08,.60) : h < .6 ? vec3(.03,.24,.32) : h < .8 ? vec3(.45,.05,.30) : vec3(.42,.30,.78); vec3 b = mix(a, vec3(.85,.72,1.), .42); float e = max(abs(f.x), abs(f.y)), pat = h2 < .3 ? smoothstep(.13, .10, length(fract(f*3.) - .5)) : h2 < .55 ? step(.5, fract((f.x + f.y)*3.)) : h2 < .75 ? step(.5, fract(f.x*4.)) : 0.; albedo = mix(a, b, pat*.8); float al = abs(f.x) > abs(f.y) ? f.y : f.x; albedo = mix(albedo, vec3(.95,.80,1.), step(.40, e)*step(e, .425)*step(.45, fract(al*8.))); albedo *= mix(.45, 1., smoothstep(.5, .475, e)); emissive += albedo*.10;' });
  k.mat('ticking', { color: '#e6dcff', scale: 1, glsl: 'float s = fract((uv.x + uv.y)*.55); albedo = mix(albedo, vec3(.30,.16,.62), step(.62, s)*.75);' }); k.mat('skin', { color: '#f0a58f', spec: 0.15, foot: 'cloth' });
  k.mat('pillow', { color: '#f3ebff', scale: 1, glsl: 'vec2 g = uv/3.1, id = floor(g), f = fract(g) - .5; f.x *= mod(id.y, 2.)*2. - 1.; float moon = max(length(f) - .24, .21 - length(f - vec2(.10, .05))); albedo = mix(albedo, vec3(.42,.20,.85), smoothstep(.02, .0, moon)*.75); emissive += albedo*.08;' });
}

/** Mattress, frame, the two ends. Local z runs from the foot end to the head, y 0 is the top of the mattress. */
function frame(k: TrackKit): void {
  k.box(W * 2, 6.2, L, { mat: 'ticking', at: [0, -6.2, L / 2], round: 0.9, world: true }); k.box(W * 2 + 3, 2.6, L + 3, { mat: 'nightwood', at: [0, -8.6, L / 2], solid: false });
  k.deco(() => { for (const x of [-1, 1]) for (const z of [0, 1]) { k.lathe([[0.9, -20], [1.3, -18.6], [0.8, -17.4], [1.5, -14], [1.7, -8], [1.5, -5]], { mat: 'nightwood', at: [x * (W + 1.6), 0, z ? L + 1.4 : -1.4], sides: 12 }); k.ball(1.1, { mat: 'brass', at: [x * (W + 1.6), -20.4, z ? L + 1.4 : -1.4], seg: 10 }); } });
  k.extrude([[-W - 3, -8], [W + 3, -8], [W + 3, 13], [W + 1.2, 20], [W - 2.2, 14.6], [9, 9.6], [0, 8.2], [-9, 9.6], [-W + 2.2, 14.6], [-W - 1.2, 20], [-W - 3, 13]], 1.8, { mat: 'nightwood', at: [0, 0, L + 1.6] }); k.extrude([[-W - 3, -8], [W + 3, -8], [W + 3, 1.6], [W, 3], [0, 1.2], [-W, 3], [-W - 3, 1.6]], 1.6, { mat: 'nightwood', at: [0, 0, -1.6] });
  k.deco(() => { for (const q of [-1, 1]) { k.add(H.flat([[-1.7, 0], [1.7, 0], [0, 4.6]]), { mat: 'glowPink', at: [q * (W + 0.7), 13.2, L + 0.6], rot: 180 }); k.add(H.flat([[-1.7, 0], [1.7, 0], [0, 4.6]]), { mat: 'glowPink', at: [q * (W + 0.7), 13.2, L + 2.6] }); } }); // the bed has ears
  k.deco(() => { for (const [x, y, z, r] of [[-7, -13, 9, 0.8], [6, -14.5, 24, 1.2], [-4, -12.6, 39, 0.65]]) for (const q of [-1, 1]) k.ball(r, { mat: 'glowMint', at: [x + q * r * 1.6, y, z], seg: 10, scale: [1, 0.72, 0.6] }); }); // what lives under it
}

function blanket(k: TrackKit): void {
  const s = G.shape(), nt = 46, nq = 34, T = L - 4, V = (i: number, j: number): void => { const t = (j / nt) * T, q = (i / nq - 0.5) * 2 * W, e = 0.3, dx = quilt(t, q - e) - quilt(t, q + e), dz = quilt(t - e, q) - quilt(t + e, q), l = Math.hypot(dx, 2 * e, dz); G.vert(s, q, quilt(t, q), t, dx / l, (2 * e) / l, dz / l, q, t); };
  for (let i = 0; i <= nq; i++) for (let j = 0; j <= nt; j++) V(i, j); for (let i = 0; i < nq; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; s.i.push(a, a + 1, b + 1, a, b + 1, b); } k.add(s, { mat: 'quilt', surf: { type: 'road', foot: 'cloth' }, id: 0.41 });
  // it hangs over three sides
  const hem = G.shape(), out = (q: number, t: number, l: number): V3 => [q, -l, t], n = 46, sag = (u: number): number => 4.6 + 0.7 * Math.sin(u * 0.9); for (let j = 0; j < n; j++) { const a = (j / n) * T, b = ((j + 1) / n) * T; for (const q of [-1, 1]) { const w0 = W + 0.25 + 0.35 * Math.sin(a * 0.9), w1 = W + 0.25 + 0.35 * Math.sin(b * 0.9), A: V3 = [q * W, quilt(a, q * W), a], B: V3 = [q * W, quilt(b, q * W), b], C = out(q * w1, b, sag(b)), D = out(q * w0, a, sag(a)); if (q > 0) G.quad(hem, D, C, B, A, [a, 4.6, b, 0]); else G.quad(hem, C, D, A, B, [b, 4.6, a, 0]); } }
  for (let i = 0; i < 30; i++) { const a = (i / 30 - 0.5) * 2 * W, b = ((i + 1) / 30 - 0.5) * 2 * W; G.quad(hem, [b, -4 - 0.5 * Math.sin(b), -0.3], [a, -4 - 0.5 * Math.sin(a), -0.3], [a, quilt(0, a), 0], [b, quilt(0, b), 0], [b, 4, a, 0]); } k.add(hem, { mat: 'quilt', surf: 'slick', id: 0.42 });
  runner(k, Array.from({ length: 14 }, (_, i) => { const t = 14 + i * 1.92; return { p: [0, quilt(t, 0), t] as V3, w: 5.2 }; }), { ends: 1, lift: 0.1 });
  k.sign({ at: [0, quilt(8, 0) + 0.45, 8], rot: [-80, 180, 0], size: [17, 7], text: 'NO CATS\nON THE BED', fg: '#ffe9f2', font: 'display' });
}

/** Where the feet are, to the side, and how far they are kicked out just now (radians). */
export interface Legs { at?: [number, number]; y?: number; kick?: (t: number, foot: number) => number }
/** The Human, as far as anybody has ever seen: two bare feet, some hair, and a pillow over the rest. */
function sleeper(k: TrackKit, { at = [-4.6, 5], y = 3, kick }: Legs = {}): void {
  const put = here(k); for (const f of [0, 1]) { const x = at[f], lean = f ? 13 : -20, yaw = (lean * RAD) / 2; k.mover(`foot${f}`, { solid: false, motion: (t, p, q) => { const x0 = (t * 0.21 + f * 0.37) % 1, it = x0 > 0.86 ? Math.sin((x0 - 0.86) * 150) * 0.13 * Math.sin(((x0 - 0.86) / 0.14) * Math.PI) : 0, a = -0.06 + 0.05 * Math.sin(t * 0.8 + f) + it + (kick?.(t, f) ?? 0); p.set(x, y, -2.4); q.set(Math.sin(a) * Math.cos(yaw), Math.sin(a) * Math.sin(yaw), Math.sin(yaw) * Math.cos(a), Math.cos(yaw) * Math.cos(a)); put(p, q); }, build: () => {
    k.ball(1, { mat: 'skin', at: [0, 0.6, 0], scale: [2.3, 2.5, 2.4], seg: 16 }); k.ball(1, { mat: 'skin', at: [0, 4, -0.3], scale: [2, 4.4, 1.7], seg: 16 }); k.ball(1, { mat: 'skin', at: [0, 7.2, -0.2], scale: [2.7, 2.2, 1.6], seg: 16 }); k.ball(1, { mat: 'skin', at: [0, 1.4, 3], scale: [1.9, 1.9, 3.4], seg: 12 });
    const m = f ? 1 : -1; for (const [i, [tx, ty, r]] of ([[-1.9, 9.6, 1.05], [-0.5, 10, 0.78], [0.6, 9.8, 0.7], [1.55, 9.3, 0.63], [2.3, 8.5, 0.55]] as const).entries()) k.ball(r, { mat: 'skin', at: [m * tx, ty, -0.2 - (i ? 0 : 0.1)], scale: [1, 1.2, 1], seg: 12 });
    if (f) { k.box(2.6, 0.9, 0.2, { mat: 'p-home-paint', tint: '#ffd0a0', at: [1.6, 6.6, -1.75], rot: [0, 0, 28] }); k.box(0.9, 0.7, 0.24, { mat: 'p-home-paint', tint: '#ffe9d0', at: [1.6, 6.7, -1.78], rot: [0, 0, 28] }); }
  } }); }
  k.deco(() => { k.ball(4.2, { mat: 'skin', at: [0, 2.6, PILLOW.t + 1.6], seg: 18, scale: [1, 0.9, 1] }); for (let i = 0; i < 11; i++) { const a = -84 + i * 16.8; k.cone(1.5, 3.2 + (i % 3) * 0.7, { mat: 'p-home-paint', tint: '#5a2f86', at: [Math.sin(a * RAD) * 3.2, 1.9 + (i % 3) * 0.5, PILLOW.t + 3.6 + Math.cos(a * RAD) * 1.6], rot: [74 - (i % 3) * 8, a, 0], sides: 6 }); } k.ball(3.7, { mat: 'p-home-paint', tint: '#5a2f86', at: [0, 2.7, PILLOW.t + 3.4], seg: 14 }); });
  // the pillow: it goes up and down with the snoring
  k.mover('pillow', { motion: (t, p, q) => { p.set(0, 1.1 + 0.3 * Math.sin(t * 1.7), PILLOW.t); q.identity(); put(p, q); }, build: () => {
    const s = G.shape(), n = 22, m = 14, top = (u: number, v: number): number => Math.sqrt(Math.max(0, (1 - Math.abs(u) ** 3) * (1 - Math.abs(v) ** 3))), P = (i: number, j: number, d: 1 | -1): V3 => { const u = (i / n) * 2 - 1, v = (j / m) * 2 - 1, h = top(u, v); return [u * PILLOW.wide * (1 - 0.06 * (1 - v * v)), d > 0 ? 4.2 * h + 1.05 * Math.exp(-((u * 3.4) ** 2 + (v * 1.8) ** 2)) * h : -1.7 * h, v * PILLOW.len * (1 - 0.05 * (1 - u * u))]; };
    for (const d of [1, -1] as const) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = P(i, j, d), b = P(i, j + 1, d), c = P(i + 1, j + 1, d), e = P(i + 1, j, d); if (d > 0) G.quad(s, a, b, c, e, [a[0], a[2], c[0], c[2]]); else G.quad(s, a, e, c, b, [a[0], a[2], c[0], c[2]]); }
    k.add(s, { mat: 'pillow', surf: { type: 'bounce', power: PILLOW.power, foot: 'cloth' }, id: 0.44 }); for (const [y, z, a, w, text] of [[5.35, -1.5, -72, 9.2, 'DO NOT'], [4.3, -3.8, -44, 10, 'BOUNCE']] as const) k.sign({ at: [0, y, z], rot: [a, 180, 0], size: [w, 2.4], text, fg: '#5c0a78', font: 'display' }); // one line on its brow, one on its slope: it is read in the air
  } });
  // and the noise that goes with it
  for (let i = 0; i < 3; i++) k.mover(`zzz${i}`, { solid: false, motion: (t, p, q) => { const x = (t * 0.2 + i / 3) % 1, a = Math.PI + Math.sin(t * 1.1 + i * 2) * 0.25; p.set(-14 - x * 9 + Math.sin(x * 9 + i) * 1.6, 6 + x * 27, PILLOW.t + 1 - x * 5); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); put(p, q); }, build: () => k.sign({ at: [0, 0, 0], size: [4 + i * 1.9, 4 + i * 1.9], text: i ? 'Z' : 'z', fg: [N.mint, N.rose, '#ffe27a'][i] as Hex, font: 'display', glow: 0.8 }) });
}

/** Everything a person needs for a quiet night. At five in the morning it goes off. */
function bedside(k: TrackKit): void {
  const put = here(k), x = W + 13, z = L - 9; H.cabinet(k, [x, -13.4, z], { kind: 'drawers', w: 8, h: 9, d: 6, scale: 1.8, rot: 180, color: '#7a5ac0' }); H.tableLamp(k, [x + 4, 2.8, z + 1], { scale: 2.6, rot: 160, light: false }); k.light([x + 2, 14, z - 3], '#ffc27a', { intensity: 1.5, radius: 46 });
  k.mover('alarm', { solid: false, motion: (t, p, q, c) => { const r = dawn(c, 0, 0.4) * (t % 1.5 < 1 ? 1 : 0), a = Math.PI + r * 0.22 * Math.sin(t * 57), b = r * 0.12 * Math.sin(t * 71); p.set(x - 3.4 + r * 0.35 * Math.sin(t * 63), 2.8 + r * Math.abs(Math.sin(t * 31)) * 1.1, z - 1); q.set(0, Math.sin(a / 2) * Math.cos(b / 2), Math.cos(a / 2) * Math.sin(b / 2), Math.cos(a / 2) * Math.cos(b / 2)); put(p, q); }, build: () => H.alarmClock(k, [0, 0, 0], { scale: 4, color: '#e8265f' }) });
  k.mover('ring', { solid: false, motion: (t, p, q, c) => { const on = c.finalT >= 0 && t % 1.5 < 1; p.set(x - 3.4 + Math.sin(t * 41) * 0.5, on ? 15.6 + Math.sin(t * 33) * 0.4 : -400, z - 1); q.set(0, 1, 0, 0); put(p, q); }, build: () => k.sign({ at: [0, 0, 0], size: [15, 4.6], text: 'RRRING!', fg: N.gold, font: 'display', glow: 1 }) });
}

export function bed(k: TrackKit, legs?: Legs): void {
  mats(k); k.group({ at: BED.at, rot: -90 }, () => { frame(k); blanket(k); sleeper(k, legs); bedside(k); }); k.light(onBed(22, -6, 14), N.lilac, { intensity: 1.2, radius: 44 });
}
