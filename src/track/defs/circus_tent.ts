// CIRQUE DU SOMMEIL, part 3: the big top. Canvas on four king poles, the wall below it, the seats, and the audience, which is asleep.
// The canvas casts no shadow (k.prop with shadow: false), so inside it is as bright as under a sunshade; what little colour it takes from the light it gives back itself.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CATHEAD, STAR } from '../props/home.ts';
import { BALE, BLUE, canvas, CREAM, DOORS, GOLD, girth, HOLE, INK, P, POLES, RAD, RED, round, SEATS, SHOT, TEAL, TENT, WHITE, Y } from './circus_plan.ts';

/** The canvas in its own coordinates: `u` = units along the outside wall from the door westwards, `v` = 0 on the middle line .. 1 at the eaves. */
const on = (u: number, v: number): V3 => { const { p, out } = round(TENT.r, u), back = TENT.r * (1 - v), x = p[0] - out[0] * back, z = p[1] - out[1] * back; return [x, canvas(x, z), z]; };
/** The way up out of the canvas there. */
const facing = (u: number, v: number): V3 => {
  if (v < 0.01) return [0, 1, 0]; const e = 0.01, a = on(u, v - e), b = on(u, Math.min(1, v + e)), out = round(TENT.r, u).out, run = Math.hypot(b[0] - a[0], b[2] - a[2]), fall = a[1] - b[1], l = Math.hypot(run, fall); return [(out[0] * fall) / l, run / l, (out[1] * fall) / l];
};
/** Which `u` a place on the canvas has. */
const along = (x: number, z: number): number => { const a = TENT.axis, r = TENT.r, q = Math.PI * r; if (Math.abs(x) <= a) return z > 0 ? (-x + girth(r)) % girth(r) : a + q + (x + a); const t = x < 0 ? Math.atan2(-(x + a), z) : Math.atan2(x - a, -z); return x < 0 ? a + t * r : a + q + 2 * a + t * r; };

/** Red and cream together, all the way round. */
const STRIPES = 52;

/** A cat that has gone through a tent roof at speed: everything stretched out in front, nothing regretted. */
export const SPREAD: [number, number][] = [[0, 9], [2.2, 9.4], [3.6, 12.2], [4.8, 8.6], [5, 6], [3.8, 3.8], [7.6, 5.6], [10.4, 7.4], [11.6, 5.6], [9, 2.8], [5, 0], [4.6, -4], [8.2, -7.6], [9.6, -10.6], [7.4, -11.6], [3.4, -8], [1.4, -7.4], [2.4, -11], [5, -14.6], [3.6, -16], [0.4, -12.4], [-0.8, -7.4], [-3.4, -8], [-7.4, -11.6], [-9.6, -10.6], [-8.2, -7.6], [-4.6, -4], [-5, 0], [-9, 2.8], [-11.6, 5.6], [-10.4, 7.4], [-7.6, 5.6], [-3.8, 3.8], [-5, 6], [-4.8, 8.6], [-3.6, 12.2], [-2.2, 9.4]];

type Door = { u: number; w: number; h: number };
export function bigTop(k: TrackKit, doors: readonly Door[] = DOORS): void {
  const L = girth(TENT.r), n = 104, m = 24, du = L / n, s = G.shape(), stripe = L / STRIPES, hu = along(HOLE[0], HOLE[2]), hv = Math.hypot(Math.max(0, HOLE[0] - TENT.axis), HOLE[2]) / TENT.r;
  const put = (u: number, v: number): number => G.vert(s, ...on(u, v), ...facing(u, v), u / stripe, v * TENT.r), grid = Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_i, i) => put(i * du, j / m)));
  // the piece round the hole is left out of the grid and put in again as one polygon with a cat cut out of it
  const i0 = Math.floor(hu / du) - 4, i1 = i0 + 9, j0 = Math.round(hv * m) - 3, j1 = j0 + 6;
  const open = (i: number, j: number): boolean => { const p = on((i + 0.5) * du, (j + 0.5) / m); return Math.hypot(p[0] - POLES[3][0], p[2] - POLES[3][1]) < BALE; };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (open(i, j)) continue; if (i >= i0 && i < i1 && j >= j0 && j < j1) continue; const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i], d = grid[j + 1][i + 1]; if (j) s.i.push(a, b, d); s.i.push(a, d, c); }
  const rim: [number, number][] = []; for (let i = i0; i < i1; i++) rim.push([i * du, j0 / m]); for (let j = j0; j < j1; j++) rim.push([i1 * du, j / m]); for (let i = i1; i > i0; i--) rim.push([i * du, j1 / m]); for (let j = j1; j > j0; j--) rim.push([i0 * du, j / m]);
  const cu = ((i0 + i1) / 2) * du, cv = (j0 + j1) / 2 / m, patch = G.extrude(rim.map(([u, v]): [number, number] => [(u - cu) * hv, (v - cv) * TENT.r]), 0.01, [SPREAD.map(([x, y]): [number, number] => [x * 0.92, -y * 0.92])]), seen = new Map<number, number>();
  // of the slab that extrude makes only one face is wanted, bent to lie in the canvas
  for (let q = patch.top![0]; q < patch.top![1] / 2; q++) { const i = patch.i[q]; let j = seen.get(i); if (j === undefined) seen.set(i, (j = put(patch.p[i * 3] / hv + cu, patch.p[i * 3 + 1] / TENT.r + cv))); s.i.push(j); }
  k.prop('canvas', () => { k.add(s, { mat: 'canvas', id: 0.31 }); }, { shadow: false }); k.place('canvas', { at: [0, 0, 0] }); wallRound(k, doors); masts(k);
}

/** The wall of the tent, striped like the roof, with its doors, and the tongues along the eaves. */
function wallRound(k: TrackKit, doors: readonly Door[]): void {
  const L = girth(TENT.r), n = 260, du = L / n, stripe = L / STRIPES, open = (u: number): number => { for (const d of doors) if (Math.abs(((u - d.u + L * 1.5) % L) - L / 2) < d.w / 2) return d.h; return 0; };
  k.prop('tentwall', () => {
    const s = G.shape(), end = girth(TENT.r - 0.5); for (let i = 0; i < n; i++) { const a = round(TENT.r - 0.5, Math.min(i * du, end)), b = round(TENT.r - 0.5, Math.min((i + 1) * du, end)), y = open((i + 0.5) * du), row = (q: typeof a, h: number, u: number): number => G.vert(s, q.p[0], h, q.p[1], q.out[0], 0, q.out[1], u / stripe, h); if (y >= TENT.eaves) continue; const v = [row(a, y, i * du), row(b, y, (i + 1) * du), row(b, TENT.eaves + 0.3, (i + 1) * du), row(a, TENT.eaves + 0.3, i * du)]; s.i.push(v[0], v[2], v[1], v[0], v[3], v[2]); }
    k.add(s, { mat: 'canvas', id: 0.31 });
  }, { shadow: false }); k.place('tentwall', { at: [0, 0, 0] });
  k.prop('tongue', () => { k.extrude([[-2.9, 0], [2.9, 0], [2.9, -2.4], [1.6, -4], [0, -4.6], [-1.6, -4], [-2.9, -2.4]], 0.16, { mat: 'paint', id: 0.4 }); k.box(6, 0.5, 0.4, { mat: 'paint', tint: GOLD, at: [0, -0.1, 0.05] }); }, { shadow: false });
  k.prop('bulb', () => { k.ball(0.42, { mat: 'glow', tint: '#ffe9a0', seg: 7 }); }, { shadow: false });
  k.deco(() => { const m = 116; for (let i = 0; i < m; i++) { const q = round(TENT.r + 0.3, (i / m) * girth(TENT.r + 0.3)), yaw = Math.atan2(q.out[0], q.out[1]) / RAD; k.place('tongue', { at: [q.p[0], TENT.eaves + 0.4, q.p[1]], rot: yaw, scale: [1.03, 1, 1], tint: i % 2 ? WHITE : BLUE }); k.place('bulb', { at: [q.p[0] + q.out[0] * 0.6, TENT.eaves + 0.6, q.p[1] + q.out[1] * 0.6] }); } });
}

/** King poles with their collars, flags on top, and strings of bulbs from peak to peak. */
function masts(k: TrackKit): void {
  POLES.forEach(([x, z], i) => {
    const y0 = i === 0 ? 34 : i === 3 ? Y.crown : 0, top = canvas(x, z); if (i < 3) { k.cyl(1.5, top - y0 + 4, { mat: 'slick', tint: RED, at: [x, y0, z], sides: 12 }); for (let y = y0 + 6; y < top - 3; y += 9) k.torus(1.6, 0.35, P('gloss', GOLD, { at: [x, y, z], solid: false, seg: 12, sides: 5 })); }
    k.deco(() => { k.torus(i === 3 ? BALE + 0.6 : 4.2, i === 3 ? 1 : 0.5, P('gloss', GOLD, { at: [x, top - (i === 3 ? 0.4 : 0.6), z], rot: i === 3 ? [0, 0, 14] : 0, seg: 30, sides: 8 })); k.cyl(0.4, 16, P('gloss', GOLD, { at: [x - (i === 3 ? 6 : 0), top + 3, z], sides: 8 })); k.ball(1, P('gloss', GOLD, { at: [x - (i === 3 ? 6 : 0), top + 19.5, z], seg: 12 })); });
    k.mover(`flag${i}`, { solid: false, motion: (t, p, q) => { p.set(x - (i === 3 ? 6 : 0), top + 11.5, z); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, -1.2 + 0.25 * Math.sin(t * 1.3 + i * 2)); }, build: () => { k.cloth([0.4, 7, 0], [15, 5, 0], [15, 2.6, 0], [0.4, 0, 0], { mat: 'flag', tint: [GOLD, TEAL, RED, BLUE][i], wave: 0.8, folds: 1.3, seg: 9 }); k.group({ at: [5.4, 3.6, 0.6] }, () => k.extrude(CATHEAD.map(([a, b]): [number, number] => [a * 1.7, b * 1.7]), 1.6, P('paint', WHITE))); } });
  });
}

// ---------------------------------------------------------------------------------------------------------------- the seats

/** Is there an opening in the benches at `u` (units along the first row), or one nearer than `margin`? */
const aisle = (u: number, margin = 0, gaps = SEATS.gaps): boolean => { const L = girth(SEATS.r0); return gaps.some(([a, b]) => (((u - a + margin) % L) + L) % L < b - a + 2 * margin); };

/** Six rows of benches all the way round, open where somebody has to come through. Underneath they are as empty as such things are. */
export function seats(k: TrackKit, gaps: [number, number][] = SEATS.gaps): void {
  const { r0, y0, rows, deep, high } = SEATS, L = girth(r0), cuts = [...gaps].sort((a, b) => a[0] - b[0]);
  cuts.forEach(([, a], i) => {
    const b = i + 1 < cuts.length ? cuts[i + 1][0] : cuts[0][0] + L, N = Math.max(3, Math.round((b - a) / 5)), pts = Array.from({ length: N + 1 }, (_, j) => { const q = round(r0, b + ((a - b) * j) / N); return { p: [q.p[0], 0, q.p[1]] as V3 }; });
    const strip = (profile: [number, number][], mat: string, tint: Hex | number, surf: 'slick' | 'rough' = 'rough'): void => { k.sweep(pts, profile, { mat, tint, step: 6, smooth: false, surf }); };
    strip([[0, 0], [0, y0 + 0.9], [0.7, y0 + 0.9], [0.7, y0 - 0.6]], 'plush', RED, 'slick');
    for (let j = 0; j < rows; j++) { const x = 0.7 + j * deep, y = y0 + j * high; strip([[x, y - 0.5], [x, y], [x + 2.6, y], [x + 2.6, y - 0.4], [x, y - 0.5]], 'bench', 0.86); strip([[x + 2.6, y + 0.7], [x + 2.6, y + high - 0.7], [x + 5, y + high - 0.7], [x + 5, y + 0.7]], 'plush', j % 2 ? '#c42a48' : '#e2405a'); }
  });
  // the timber that holds them up
  k.prop('trestle', () => { k.box(0.5, y0 + rows * high - 2.4, 0.6, P('timber', undefined, { at: [0, 0, 32] })); k.box(0.5, y0 + 1.6 * high, 0.6, P('timber', undefined, { at: [0, 0, 9.5] })); k.box(0.45, 0.7, 34, P('timber', 0.9, { at: [0, y0 + 3 * high - 1.2, 16.6], rot: [-Math.atan2(high, deep) / RAD, 0, 0] })); }, { shadow: false });
  const M = Math.round(L / 15); for (let i = 0; i < M; i++) { const u = (i / M) * L; if (aisle(u, 2, gaps)) continue; const q = round(r0, u); k.place('trestle', { at: [q.p[0], 0, q.p[1]], rot: Math.atan2(q.out[0], q.out[1]) / RAD, solid: false }); }
}

/** Two thousand cats who have been told to sit still. Some of those in front are real spectators; the others, where nobody can see the difference, are loaves: each real one costs as much as fifteen. */
export function audience(k: TrackKit, o: { gaps?: [number, number][]; /** share of the seats that are empty; if given, nobody in the first row is real */ away?: number } = {}): void {
  const { r0, y0, rows, deep, high } = SEATS, L = girth(r0), rng = k.rng, coats: Hex[] = ['#f39a4a', '#8d8fae', '#40354f', '#fff3dc', '#c98a52', '#b9b2c8', '#ffd9a0', '#6a4a3c'], caps: Hex[] = [RED, BLUE, GOLD, TEAL, '#b06be0'];
  k.prop('loaf', () => { k.ball(0.95, P('paint', undefined, { at: [0, 0.52, -0.2], scale: [0.92, 0.62, 1.25], seg: 8 })); k.ball(0.62, P('paint', undefined, { at: [0, 1, 0.75], seg: 6, scale: [1.05, 0.9, 0.95] })); for (const s of [-1, 1]) { k.cone(0.24, 0.42, P('paint', undefined, { at: [s * 0.36, 1.42, 0.72], sides: 4 })); k.quad([s * 0.25 - 0.14, 1.02, 1.36], [s * 0.25 + 0.14, 1.02, 1.36], [s * 0.25 + 0.14, 1.09, 1.35], [s * 0.25 - 0.14, 1.09, 1.35], P('paint', INK)); } }, { shadow: false });
  k.prop('cap', () => { k.cone(0.5, 1, P('paint', undefined, { sides: 8 })); k.ball(0.18, P('paint', WHITE, { at: [0, 1.02, 0], seg: 6 })); }, { shadow: false });
  for (let j = 0; j < rows; j++) { const r = r0 + 0.7 + j * deep + 1.3, n = Math.round(girth(r) / 4.6); for (let i = 0; i < n; i++) {
    const u = ((i + (j % 2) / 2) / n) * L; if (rng.next() < (o.away ?? 0.2) || aisle(u, 3, o.gaps)) continue; const q = round(r, (u / L) * girth(r) + rng.range(-0.7, 0.7)), yaw = Math.atan2(-q.out[0], -q.out[1]) / RAD + rng.range(-14, 14), at: V3 = [q.p[0], y0 + j * high, q.p[1]];
    if (j === 0 && o.away === undefined && SHOT(q.p[0], q.p[1]) && rng.next() < 0.3) { k.spectator(at, yaw, { pose: rng.pick(['sleep', 'sleep', 'loaf', 'sleep', 'sit'] as const) }); continue; }
    k.place('loaf', { at, rot: yaw, scale: rng.range(0.85, 1.2), tint: rng.pick(coats), solid: false }); if (rng.next() < 0.14) k.place('cap', { at: [at[0] - q.out[0] * 0.75, at[1] + 1.45, at[2] - q.out[1] * 0.75], rot: [rng.range(-20, 20), 0, rng.range(-20, 20)], tint: rng.pick(caps), solid: false });
  } }
}

/** Over the door, over everything: the name, and below it what one gets. */
export function gate(k: TrackKit, name = 'CIRQUE DU SOMMEIL', motto = 'the greatest nap on earth'): void {
  const z = TENT.door + 0.6; k.deco(() => {
    for (const s of [-1, 1]) { k.box(3.4, 24, 3, P('gloss', RED, { at: [s * 14, 0, z] })); k.box(4.2, 1.4, 3.8, P('gloss', GOLD, { at: [s * 14, 24, z] })); k.box(4.2, 1.6, 3.8, P('gloss', GOLD, { at: [s * 14, 0, z] })); k.ball(2.2, P('gloss', GOLD, { at: [s * 14, 27.4, z] })); for (let y = 3.4; y < 23; y += 2.6) k.place('bulb', { at: [s * 14, y, z + 1.7] }); k.cloth([s * 12.4, 17, z - 0.5], [s * 5, 16.6, z - 0.5], [s * 11.4, 5, z - 0.4], [s * 12.4, 0.4, z - 0.4], { mat: 'sheen', tint: '#c21f3f', wave: 0.4, folds: 2.5, seg: 9 }); }
    const w = 17.6, arch: [number, number][] = [[-w, 0], [w, 0], [w, 5.5], [11, 8.2], [5, 10.4], [0, 11.2], [-5, 10.4], [-11, 8.2], [-w, 5.5]]; k.extrude(arch, 1.6, P('gloss', RED, { at: [0, 17, z + 0.6] })); k.extrude(arch.map(([x, y]): [number, number] => [x * 1.045, y * 1.09 - 0.5]), 1, P('gloss', GOLD, { at: [0, 17, z + 0.2] }));
    for (let i = 0; i <= 18; i++) { const x = -w + 0.8 + (i / 18) * (2 * w - 1.6); k.place('bulb', { at: [x, 17.7, z + 1.6] }); } k.extrude(STAR.map(([a, b]): [number, number] => [a * 2.6, b * 2.6]), 0.9, P('glow', GOLD, { at: [0, 29.8, z + 0.6] }));
  });
  k.sign({ at: [0, 23.1, z + 1.5], size: [29, 4.4], text: name, font: 'display', fg: CREAM, glow: 0.7 }); k.sign({ at: [0, 19.7, z + 1.5], size: [20, 1.7], text: motto, font: 'hand', fg: '#ffe08a', glow: 0.5 });
}
