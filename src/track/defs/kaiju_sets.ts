// Fifty-Foot Kittens, the sights: two towers in love, the fish market, harbour, marina, stadium, elevated line, Broadcasting House with its mast, and the bridge with a bite taken out of it.
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Prim, Road, TrackKit } from '../kit.ts';
import { slices } from './kaiju_city.ts';
import { paint } from './kaiju_beasts.ts';
import { dust, hinged, type Since } from './kaiju_fall.ts';
import { BAY, BRIDGE, DOCK, HOLE, HOUSE, KISS, POST, SEA, STADIUM } from './kaiju_plan.ts';

const RAD = Math.PI / 180;
/** A hoarding on two legs. `at` = its foot, it faces `rot`. */
export function hoarding(k: TrackKit, at: V3, rot: number, text: string, o: { w?: number; h?: number; up?: number; fg?: Hex; bg?: Hex; glow?: number; font?: 'display' | 'hand' | 'serif' | 'brush' } = {}): void {
  const w = o.w ?? 9, h = o.h ?? 4, up = o.up ?? 2; k.group({ at, rot }, () => { for (const s of [-1, 1]) k.box(0.3, up + 0.4, 0.3, paint('#5a4a6a', [s * w * 0.36, 0, -0.35])); k.box(w + 0.5, h + 0.5, 0.35, paint('#5a4a6a', [0, up - 0.25, -0.25])); k.sign({ at: [0, up + h / 2, 0], size: [w, h], text, font: o.font ?? 'display', fg: o.fg ?? '#3a2342', bg: o.bg ?? '#fff4dc', glow: o.glow }); });
}

/** Two towers who have waited long enough. The start wakes them up; they meet over the middle of the road, high enough for everybody. `from` = x of where they are woken, `turn` = another clock for the fall (the Backside runs it in reverse). */
export function kiss(k: TrackKit, o: { from?: number; turn?: (s: Since) => Since } = {}): void {
  const from = o.from ?? KISS.x - 46, woken: Since = (t, c) => F.since(t, c, 'kiss'); F.remember(k, 'kiss', [from, 3, KISS.z], [20, 14, 24]); const s = o.turn ? o.turn(woken) : woken, foot = 14.4, lean = Math.asin((foot - 0.4) / KISS.h) / RAD;
  for (const d of [-1, 1]) hinged(k, `kiss ${d < 0 ? 'right' : 'left'}`, { at: [KISS.x, -0.1, KISS.z + d * foot], yaw: d < 0 ? 0 : 180, angle: lean, since: s, delay: 0.15, dur: 1.9, sway: 0.5, build: () => { k.group({ at: [0, 0, -4] }, () => {
    k.box(8, KISS.h - 6, 8, { mat: 'tower', tint: d < 0 ? '#ffb3c4' : '#a9d3e2', at: [0, 0, 0] }); k.box(6.6, 6, 6.6, { mat: 'tower', tint: d < 0 ? '#ffb3c4' : '#a9d3e2', at: [0, KISS.h - 6, 0.7] }); k.box(8.4, 0.4, 8.4, paint('#fff4e8', [0, KISS.h - 6.2, 0])); for (const [x, z, r] of [[4, 0, 90], [-4, 0, -90], [0, -4, 180]]) slices(k, [x, 0, z], r, 7.8, KISS.h - 7, 31 + r + d, { out: 0.55, wide: 2.3, low: 0.4 }); slices(k, [0, 0, 4], 0, 7.8, KISS.h * 0.55, 77 + d, { out: 0.4, wide: 2, low: 0.35 }); k.box(6.9, 0.3, 6.9, paint('#fff4e8', [0, KISS.h - 0.3, 0.7]));
    for (const e of [-1, 1]) { k.box(1.5, 1.9, 0.14, { mat: 'glow', tint: '#fffbe0', at: [e * 1.7, KISS.h - 3.9, 4.04], solid: false }); k.box(0.7, 1.1, 0.2, paint('#3a2342', [e * 1.45, KISS.h - 3.7, 4.06])); k.box(1.2, 0.5, 0.2, paint('#ff7a94', [e * 2.5, KISS.h - 4.7, 4.04])); k.cone(1.2, 2, { ...paint(d < 0 ? '#ff8aa4' : '#7fb8d0', [e * 2.2, KISS.h, 0.7]), sides: 4 }); } }); } });
  k.mover('kiss heart', { solid: false, castShadow: false, motion: (t, p, q, c) => { const x = s(t, c) - 2.1, on = x > 0; p.set(KISS.x, on ? KISS.h + 1 + 3.4 * F.ease(0, 0.5, x) + 0.5 * Math.sin(t * 3) : -900, KISS.z); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, Math.PI / 2 + 0.5 * Math.sin(t * 1.4)); }, build: () => { for (const e of [-1, 1]) k.ball(1.5, { mat: 'glow', tint: '#ff4f7a', at: [e * 1.15, 1, 0], scale: [1, 1, 0.5], seg: 10, solid: false }); k.cone(2.5, 3.5, { mat: 'glow', tint: '#ff4f7a', at: [0, 0.65, 0], rot: [180, 0, 0], scale: [1, 1, 0.42], sides: 14, solid: false }); } });
  for (const d of [-1, 1]) dust(k, `dust kiss ${d}`, { at: [KISS.x, 0, KISS.z + d * 17], since: s, delay: 0.1, size: 1.9, n: 5, spread: [5, 0, 3], life: 4 });
  k.zone('trigger', [from, 3, KISS.z], [20, 14, 24], { name: 'sfx:topple', when: (t, c) => { const x = woken(t, c); return x < 0.3; } });
}

/** The fish market in the first corner: a hall like a cake tin, and on its roof a tuna that turns. */
export function market(k: TrackKit): void {
  const [x, z] = [46, 149]; k.cyl(14, 6, { mat: 'tower', tint: '#a9d3e2', at: [x, -0.12, z], sides: 20, surf: 'slick' }); k.cyl(14.8, 0.7, { ...paint('#fff4e8', [x, 5.8, z]), sides: 20 }); k.cyl(14.2, 4.4, { mat: 'tiles', tint: '#9fb4e0', at: [x, 6.4, z], r2: 6, sides: 20, solid: false }); k.cyl(6.2, 1, { ...paint('#ffffff', [x, 10.6, z]), sides: 16 });
  for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; k.box(4.6, 0.12, 2, paint(i % 2 ? '#ff7a5a' : '#fff4e8', [x + 15 * Math.sin(a), 2.4, z + 15 * Math.cos(a)], [16, i * 30, 0])); }
  k.mover('tuna', { solid: false, motion: (t, p, q) => { p.set(x, 15.6, z); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, t * 0.7); }, build: () => { k.ball(3, { ...paint('#5f8fd0', [0, 0, 0], 0, { scale: [0.55, 0.9, 2.1] }), seg: 14 }); k.ball(2.7, { ...paint('#eef4ff', [0, -0.5, 0.2], 0, { scale: [0.55, 0.8, 2.05] }), seg: 12 }); k.extrude([[0, 0], [-3.4, 3.4], [-2.4, 0], [-3.4, -3.4]], 0.4, paint('#4a72b8', [0, 0, -5], [0, -90, 0])); k.extrude([[-2, 0], [0.4, 2.4], [1.4, 0]], 0.4, paint('#4a72b8', [0, 2.2, 0], [0, -90, 0])); for (const s of [-1, 1]) { k.ball(0.55, { ...paint('#ffffff', [s * 1.25, 0.7, 4.2]), seg: 7 }); k.ball(0.3, { ...paint('#2b1b3a', [s * 1.6, 0.7, 4.4]), seg: 6 }); } k.cyl(0.4, 5, { ...paint('#5a4a6a', [0, -5.2, 0]), sides: 6 }); } });
  k.sign({ at: [x - 11, 9.4, z + 11.6], rot: -44, size: [11, 3], text: 'FISH MARKET', font: 'display', fg: '#ffffff', bg: '#e2503f', glow: 0.5 });
}

/** Containers, cranes, and a ship that has been in the dock since somebody sat on it. */
export function harbour(k: TrackKit): void {
  const C: Hex[] = ['#e8553c', '#3fa7a0', '#ffc24d', '#5f7fd0', '#d977a8', '#fff0dc']; k.prop('box', () => { k.box(2.3, 1.5, 5, { mat: 'cargo', at: [0, 0, 0] }); });
  const stack = (x: number, z: number, n: number, m: number, seed: number): void => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const h = 1 + ((i * 7 + j * 3 + seed) % 3); for (let y = 0; y < h; y++) k.place('box', { at: [x + i * 2.5, -0.12 + y * 1.5, z + j * 5.3], tint: C[(i * 5 + j * 2 + y * 3 + seed) % 6] }); } };
  stack(88.4, 86, 4, 3, 1); stack(88.4, 126, 4, 2, 3); stack(102, 86, 3, 3, 4); stack(103, 125, 4, 3, 2); stack(43, 125.8, 3, 2, 5);
  const crane = (x: number, z: number, rot: number, hue: Hex, load: Hex): void => k.group({ at: [x, -0.12, z], rot }, () => { const b = { mat: 'steel', tint: hue, solid: false }; for (const u of [-3, 3]) for (const w of [-3, 3]) k.box(0.8, 17, 0.8, { ...b, at: [u, 0, w], solid: true }); for (const w of [-3, 3]) { k.box(5.2, 0.7, 0.7, { ...b, at: [0, 8, w] }); k.box(5.2, 0.9, 0.7, { ...b, at: [0, 16, w] }); } k.box(1.5, 1.5, 34, { ...b, at: [0, 17, 6] }); k.box(3.4, 3, 4, { ...paint('#fff4e8', [0, 18.4, -4]) }); k.box(0.7, 7, 0.7, { ...b, at: [0, 18.4, 1] }); k.tube([[0, 25, 1], [0, 18.6, 21]], 0.12, { ...paint('#5a4a6a', [0, 0, 0]), sides: 4, straight: true }); k.tube([[0, 25, 1], [0, 18.6, -9]], 0.12, { ...paint('#5a4a6a', [0, 0, 0]), sides: 4, straight: true }); for (const u of [-1, 1]) k.cyl(0.06, 4.4, { ...paint('#5a4a6a', [u, 12.8, 18]), sides: 4, open: true }); k.box(5, 1.5, 2.3, { mat: 'cargo', tint: load, at: [0, 11.3, 18], solid: false }); });
  crane(101, 98, -90, '#ffffff', '#ffc24d'); crane(101, 131, -90, '#a9d3e2', '#5f7fd0');
  k.group({ at: [95, DOCK.floor, (DOCK.from + DOCK.to) / 2], rot: 90 }, () => { k.extrude([[-4, 0], [4, 0], [5, 6.8], [-5, 6.8]], 15, { mat: 'paint', tint: '#e8553c', at: [0, 0, 0], surf: 'slick' }); k.box(10.4, 0.5, 15.4, paint('#fff4e8', [0, 6.8, 0])); k.box(6, 3, 6, { mat: 'liner', at: [0, 7.3, -1.6] }); k.box(4.4, 1.8, 4, { mat: 'liner', at: [0, 10.3, -1.6] }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box(0.3, 0.16, 0.7, paint('#ff9a3c', [s * 4.6, 7.42, -5.6 + i * 1.3])); /* a boat for each corridor */ k.cyl(1.1, 4, { ...paint('#ffc24d', [0, 12, -2], [-8, 0, 0]), sides: 10 }); k.cyl(1.15, 0.9, { ...paint('#3a2342', [0, 15.2, -2.5], [-8, 0, 0]), sides: 10 }); });
  k.sign({ at: [87.4, 0.1, 114], rot: -90, size: [12, 1.7], text: 'S.S. CATATONIC', font: 'serif', fg: '#fff4e8', bg: '#c8432e' });
}

/** Boats, a lighthouse on a rock, and yellow buoys where the road goes round them. */
export function marina(k: TrackKit): void {
  const { x, z } = BAY; k.cone(6, 5, { ...paint('#8d82ab', [x + 5, SEA - 1, z]), sides: 8 }); k.cyl(1.7, 9, { ...paint('#fffaf0', [x + 5, SEA + 2, z]), r2: 1.1, sides: 12 }); for (const y of [3, 6]) k.cyl(1.62 - y * 0.05, 1.3, { ...paint('#e8553c', [x + 5, SEA + 2 + y, z]), sides: 12 }); k.cyl(1.5, 0.3, { ...paint('#5a4a6a', [x + 5, SEA + 11, z]), sides: 12 }); k.cyl(0.8, 1.3, { mat: 'glow', tint: '#fff3b8', at: [x + 5, SEA + 11.3, z], sides: 10, solid: false }); k.cone(1.3, 1.1, { ...paint('#e8553c', [x + 5, SEA + 12.6, z]), sides: 12 });
  k.prop('yacht', () => k.group({ scale: 0.42 }, () => { k.extrude([[-0.8, 0], [0.8, 0], [1.1, 0.8], [-1.1, 0.8]], 3.4, { mat: 'paint', at: [0, -0.2, 0], solid: false }); k.cone(1.1, 1.6, { ...paint('#ffffff', [0, 0.12, 1.7], [90, 0, 0], { scale: [1, 1, 0.45] }), sides: 4 }); k.cyl(0.06, 3.8, { ...paint('#8a6a5a', [0, 0.6, 0.2]), sides: 4 }); k.extrude([[0, 0], [2, 0], [0, 3.2]], 0.05, paint('#fffaf0', [0, 1, 0.1], [0, 90, 0])); }), { shadow: false });
  const B: [number, number, number, Hex][] = [[84, 18, 30, '#ffffff'], [98, 14, 200, '#ff9d8a'], [80, -6, 80, '#a9d3e2'], [92, -14, 140, '#ffe08a'], [104, -4, 320, '#ffffff'], [88, 2, 250, '#d3b2e6'], [46, -52, 60, '#ffe08a'], [18, -58, 210, '#ffffff'], [-6, -40, 130, '#ff9d8a'], [24, -30, 20, '#a9d3e2'], [-60, 120, 100, '#ffffff'], [-30, 128, 280, '#ffe08a'], [0, 110, 40, '#ff9d8a'], [-100, 90, 330, '#d3b2e6'], [-60, 60, 10, '#ffffff'], [-20, 30, 160, '#a9d3e2'], [20, 60, 220, '#ffffff']];
  k.mover('boats', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(0, SEA + 0.12 * Math.sin(t * 1.1), 0); q.identity(); }, build: () => { for (const [u, w, r, c] of B) k.group({ at: [u, 0, w], rot: r }, () => { k.extrude([[-0.8, 0], [0.8, 0], [1.1, 0.8], [-1.1, 0.8]], 3.4, paint(c, [0, -0.2, 0])); k.cone(1.1, 1.6, { ...paint(c, [0, 0.12, 1.7], [90, 0, 0], { scale: [1, 1, 0.45] }), sides: 4 }); k.cyl(0.06, 3.8, { ...paint('#8a6a5a', [0, 0.6, 0.2]), sides: 4 }); k.extrude([[0, 0], [2, 0], [0, 3.2]], 0.05, paint('#fffaf0', [0, 1, 0.1], [0, 90, 0])); }); } });
}

/** Stands round King Adorah. Everybody has kept their seat: they had paid for it. */
export function stadium(k: TrackKit): void {
  const { x, z } = STADIUM, ring = (r: number, y: number, a: number): V3 => [x + r * Math.sin(a * RAD), y, z + r * Math.cos(a * RAD)], N = 22, A0 = -122, A1 = -344; k.cyl(24.6, 0.2, { mat: 'field', at: [x, -0.12, z], sides: 40, solid: false });
  const s = (r0: number, y0: number, r1: number, y1: number, mat: string, tint: Hex): void => { for (let i = 0; i < N; i++) { const a = A0 + ((A1 - A0) * i) / N, b = A0 + ((A1 - A0) * (i + 1)) / N; k.quad(ring(r0, y0, b), ring(r1, y1, b), ring(r1, y1, a), ring(r0, y0, a), { mat, tint, surf: 'slick' }); } };
  s(44.6, 0, 44.6, 4.4, 'paint', '#fff4e8'); s(44.6, 4.4, 58, 20, 'stand', '#ffffff'); s(58, 20, 58, 22, 'paint', '#ff8a6a'); s(58, 22, 59, 22, 'paint', '#fff4e8'); s(59, 22, 59, 0, 'house', '#d3b2e6');
  for (const a of [A0, A1]) { const P = [ring(44.6, 0, a), ring(44.6, 4.4, a), ring(58, 20, a), ring(59, 22, a), ring(59, 0, a)]; const o: Prim = { mat: 'paint', tint: '#d3b2e6', surf: 'slick' }; if (a === A0) { k.quad(P[0], P[4], P[3], P[2], o); k.quad(P[0], P[2], P[1], P[1], o); } else { k.quad(P[0], P[2], P[3], P[4], o); k.quad(P[0], P[1], P[2], P[2], o); } }
  for (let i = 0; i <= 10; i++) { const a = A0 + ((A1 - A0) * i) / 10, p = ring(58.4, 22, a); k.box(0.2, 3, 0.2, paint('#5a4a6a', p)); k.box(2.2, 1.2, 0.08, paint(['#ff4f8a', '#35d6d0', '#ffd23f'][i % 3], [p[0], p[1] + 1.7, p[2]], a + 90)); }
  for (const a of [-140, -210, -270, -330]) { const p = ring(60.5, 0, a); k.box(1, 34, 1, { mat: 'steel', tint: '#e8e0f0', at: p, solid: false }); k.box(6, 4, 0.6, { ...paint('#5a4a6a', [p[0], 33, p[2]], a + 180) }); for (let i = 0; i < 6; i++) { const u = (i % 3) * 1.8 - 1.8, w = 33.6 + Math.floor(i / 3) * 1.8, c = Math.cos(a * RAD), d = Math.sin(a * RAD); k.box(1.4, 1.3, 0.3, { mat: 'glow', tint: '#fff6d0', at: [p[0] - u * c - 0.4 * d, w, p[2] + u * d - 0.4 * c], rot: a + 180, solid: false }); } }
  const b = ring(57, 0, -178); hoarding(k, [b[0], 21, b[2]], 2, 'KITTENS 8\nCITY 0', { w: 16, h: 7, fg: '#ffd23f', bg: '#2c1d42', glow: 0.7, up: 2.4 });
}

/** Pylons under the elevated line; and the place where somebody stepped. */
export function pylons(k: TrackKit, roads: Road[]): void {
  for (const r of roads) for (let s = 6; s < r.length; s += 21) { const f = r.at(s), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD; if (f.pos.x > 63) continue; k.group({ at: [f.pos.x, 0, f.pos.z], rot: yaw }, () => { for (const u of [-1, 1]) k.box(1.3, f.pos.y - SEA + 1, 1.3, { mat: 'steel', at: [u * 5, SEA - 2, 0], rot: [0, 0, u * 3], solid: false }); k.box(15, 1.2, 1.6, { mat: 'steel', at: [0, f.pos.y - 2.4, 0], solid: false }); }); }
  for (const [x, d] of [[HOLE.from, 1], [HOLE.to, -1]]) for (let i = 0; i < 6; i++) k.box(0.5, 0.3, 2 + (i % 3) * 0.9, { mat: 'steel', at: [x - d * 0.7, (d > 0 ? HOLE.y : HOLE.sunk) - 1.2 - (i % 2) * 0.4, -80.5 + i * 2.5], rot: [d * (10 + i * 6), 90, 0], solid: false });
}

/** The radio station. Its mast is the best scratching post in town, and it knows. `from` = the first of the brackets under the spiral, where there is less of it. */
export function station(k: TrackKit, from = 2): void {
  const { x0, x1, z0, z1, top } = HOUSE; k.box(0.3, 1.6, 20.4, paint('#fff4e8', [x0 + 1.05, top - 1.66, -92])); for (const s of [-1, 1]) k.box(0.9, 19.8, 1, paint('#e8553c', [x0 + 0.5, 14.1, -92 + s * 9.6]));
  k.sign({ at: [x0 + 0.9, 27, -66], rot: 90, size: [26, 8], text: 'PURR FM', font: 'display', fg: '#fff3b8', bg: '#d8346a', glow: 1.1 }); k.sign({ at: [x0 + 0.9, 20.4, -66], rot: 90, size: [24, 3], text: 'all purr, all day', font: 'hand', fg: '#ffffff', bg: '#4a2f6a', glow: 0.4 }); k.sign({ at: [x0 + 0.9, 26, -113], rot: 90, size: [15, 9], text: 'PLEASE\nSCRATCH', font: 'display', fg: '#3a2342', bg: '#ffd23f' });
  for (const [z, w] of [[z0, 0], [z1, 0]] as const) k.box(x0 - x1 + 0.8, 1, 0.8, paint('#fff4e8', [(x0 + x1) / 2, top - 0.6, z + w]));
  // brackets that hold the spiral, and a mast on four legs above the post: one runs through between them
  k.prop('bracket', () => { k.box(1, 1.1, 7, { mat: 'steel', at: [0, -1.1, 9], solid: false }); k.box(0.7, 0.8, 7.4, { mat: 'steel', at: [0, -4.4, 9.2], rot: [-34, 0, 0], solid: false }); });
  for (let i = from; i < 20; i++) { const a = 180 + i * 22.5; k.place('bracket', { at: [POST.x, 34 + 26 * (i / 20) - 0.5, POST.z], rot: a, solid: false }); }
  for (const a of [12, 78, 192, 258]) { const s = Math.sin(a * RAD), c = Math.cos(a * RAD); k.tube([[POST.x + s * 6, POST.top - 0.4, POST.z + c * 6], [POST.x + s * 3.4, 74, POST.z + c * 3.4], [POST.x + s * 1.2, 86, POST.z + c * 1.2]], 0.42, { mat: 'steel', sides: 5, solid: false }); }
  for (const [y, r] of [[74, 4], [80, 2.8]]) k.torus(r, 0.3, { mat: 'steel', at: [POST.x, y, POST.z], seg: 12, sides: 5, solid: false }); k.cyl(0.9, 22, { mat: 'steel', at: [POST.x, 85, POST.z], r2: 0.25, sides: 7, solid: false }); k.cyl(2.6, 0.5, { ...paint('#fff4e8', [POST.x, 86, POST.z]), sides: 12 });
  for (const [y, r] of [[107.4, 0.9], [86.8, 0.6]]) k.ball(r, { mat: 'glow', tint: '#ff4a3a', at: [POST.x, y, POST.z], seg: 8, solid: false });
  // rings that go out from the top, one per bar
  for (let i = 0; i < 2; i++) k.mover(`waves ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const x = F.beat(t, 32, i * 0.94).k, on = c.finalT < 0; q.identity(); p.set(POST.x, on ? 88 + x * 20 : -900, POST.z); }, build: () => { k.torus(3 + i * 2.4, 0.16, { mat: 'glow', tint: '#ff8ab0', at: [0, 0, 0], seg: 26, sides: 4, solid: false }); } });
}

/** A hanging bridge in the colours of a fire engine. Its far end is where it always was; the near one is in the bay. */
export function bigBridge(k: TrackKit): void {
  const X = BRIDGE.x, S = { mat: 'steel', solid: false } as const; for (const [z, top] of [[80, 60], [122, 40]] as const) { for (const s of [-1, 1]) { k.box(1.8, top - SEA + 1, 2.4, { ...S, at: [X + s * 11.4, SEA - 1, z], solid: true, surf: 'slick' }); k.box(2.4, 0.8, 3, paint('#fff4e8', [X + s * 11.4, top, z])); k.ball(0.6, { mat: 'glow', tint: '#ffd23f', at: [X + s * 11.4, top + 1.3, z], seg: 7, solid: false }); } for (const y of [top - 4, top - 11]) k.box(22, 1.6, 1.5, { ...S, at: [X, y, z] }); }
  for (const s of [-1, 1]) { const x = X + s * 10.8, C: V3[] = [[x, 60, 80], [x, 44, 100], [x, 40.4, 122]]; k.tube(C, 0.3, { ...S, mat: 'rope', sides: 5 }); k.tube([[x, 40.4, 122], [x, 20, 134], [x, 3, 146]], 0.3, { mat: 'rope', sides: 5, solid: false }); if (s < 0) k.tube([[x, 60, 80], [x, 48, 60], [x + 0.6, 41, 42], [x + 1.6, 30, 32], [x + 1.8, 20, 30]], 0.3, { mat: 'rope', sides: 5, solid: false });
    for (let z = 86; z < 120; z += 6) { const u = (z - 80) / 42, y = 60 - 19.6 * (1 - (1 - u) ** 2) - 1.2 * Math.sin(Math.PI * u), d = z < 114 ? 26 - ((z - 84) / 30) * 12.5 : 12; k.cyl(0.09, y - d, { ...paint('#ffcf6a', [x, d, z]), sides: 4, open: true }); } }
  for (let i = 0; i < 8; i++) k.box(0.5, 0.35, 2.2 + (i % 3) * 1.1, { ...S, at: [X - 8 + i * 2.3, BRIDGE.y - 1 - (i % 2) * 0.4, BRIDGE.head - 1.2], rot: [8 + ((i * 5) % 3) * 9, 0, 0] });
}
/** Two towers that have been leaning for a while. They go over backwards, away from the road, one in the first lap and one when the leaders come round again. */
export function topplers(k: TrackKit): void {
  const T: [string, V3, number, number, V3, Hex, boolean][] = [['corner', [83, -0.1, 189], 45, 19, [62, 3, 173], '#ffe0a0', false], ['marina', [142, -0.1, 2], 90, 24, [127, 3, 12], '#d3b2e6', true]];
  for (const [name, at, yaw, h, zone, hue, late] of T) {
    k.zone('trigger', zone, [22, 14, 14], { name: `lean ${name}`, keep: true, when: (_t, c) => !late || c.leaderLap > 1 }); const s = (t: number, c: Parameters<typeof F.since>[1]): number => F.since(t, c, `lean ${name}`), a = yaw * RAD;
    hinged(k, `leaning ${name}`, { at: [at[0] + 3 * Math.sin(a), at[1], at[2] + 3 * Math.cos(a)], yaw, angle: 86, since: s, delay: 0.3, dur: 1.5, sway: 1.3, sink: 0.6, build: () => { k.group({ at: [0, 0, -3] }, () => { k.box(6, h, 6, { mat: 'tower', tint: hue, at: [0, 0, 0] }); k.box(6.4, 0.3, 6.4, paint('#fff4e8', [0, h - 0.1, 0])); k.cone(4.4, 2.6, { ...paint('#8a5ab0', [0, h + 0.2, 0], 45), sides: 4 }); }); } });
    dust(k, `dust ${name}`, { at: [at[0] + h * 0.55 * Math.sin(a), 0, at[2] + h * 0.55 * Math.cos(a)], since: s, delay: 1.6, size: 3.2, n: 6, spread: [6, 0, 6] }); k.zone('trigger', zone, [22, 14, 14], { name: 'sfx:topple', when: (t, c) => { const x = s(t, c); return late ? c.leaderLap > 1 && x < 0.3 : x < 0.3; } });
  }
}
/** Traffic at eye level round the scratching post: an aeroplane that pulls a banner, on its thread like everything that flies here, and the helicopter of the television. */
export function airTraffic(k: TrackKit, o: { way?: number; r?: number; high?: number } = {}): void { // way -1 = everything flies backwards
  const R = o.r ?? 35, w = 0.42 * (o.way ?? 1), high = o.high ?? 49; k.mover('aeroplane', { solid: false, motion: (t, p, q) => { const a = 1.2 - t * w; p.set(POST.x + R * Math.sin(a), high + 1.6 * Math.sin(t * 0.9), POST.z + R * Math.cos(a)); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, a - Math.PI / 2); }, build: () => {
    k.group({ at: [0, 0, -1.4], rot: [0, 0, 16], scale: 0.34 }, () => { k.ball(0.9, { ...paint('#e2503f', [0, 0, 0], 0, { scale: [1, 0.95, 2.7] }), seg: 10 }); k.box(8, 0.22, 1.7, paint('#ffd23f', [0, -0.35, 0.5])); k.box(3, 0.16, 0.9, paint('#ffd23f', [0, 0.1, -2.2])); k.box(0.18, 1.5, 1, paint('#ffd23f', [0, 0.3, -2.2])); k.cyl(0.12, 0.5, { ...paint('#33284a', [0, 0, 2.3], [90, 0, 0]), sides: 6 }); k.cyl(1.3, 0.05, { ...paint('#fff4e8', [0, 0, 2.7], [90, 0, 0]), sides: 14 }); k.ball(0.55, { ...paint('#bfe6ff', [0, 0.65, 0.4]), seg: 8 }); });
    for (const s of [0, 1]) k.sign({ at: [0.06 - s * 0.12, 0, -11.5], rot: s ? -90 : 90, size: [13, 2.6], text: 'SORRY ABOUT YOUR CITY', font: 'display', fg: '#c8432e', bg: '#fff4e8' }); k.cyl(0.05, 2.4, { ...paint('#33284a', [0, 0, -2.8], [-90, 0, 0]), sides: 4 }); k.cyl(0.05, 50, { ...paint('#e8d9b0', [0, 0.6, 0]), sides: 4, open: true });
  } });
  const hover = (turn: number) => (t: number, p: { set(x: number, y: number, z: number): unknown }, q: { setFromAxisAngle(a: never, r: number): unknown }): void => { p.set(-174 + 1.5 * Math.sin(t * 0.7), 55 + 0.9 * Math.sin(t * 1.1), -88 + 1.2 * Math.cos(t * 0.6)); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, 1.15 + 0.2 * Math.sin(t * 0.5) + turn * t); };
  k.mover('helicopter', { solid: false, motion: hover(0), build: () => k.group({ scale: 0.36 }, () => {
    k.ball(1.6, { ...paint('#59b8ff', [0, 0, 0], 0, { scale: [1, 0.95, 1.35] }), seg: 10 }); k.ball(1.25, { ...paint('#dff4ff', [0, 0.25, 1.05]), seg: 9 }); k.box(0.45, 0.5, 4.4, paint('#59b8ff', [0, 0.1, -3.4])); k.box(0.2, 1.6, 0.8, paint('#ffd23f', [0, 0.2, -5.4])); k.cyl(0.12, 0.9, { ...paint('#33284a', [0, 1.4, 0]), sides: 6 }); for (const s of [-1, 1]) { k.box(0.16, 0.16, 3.4, paint('#33284a', [s * 1.1, -2.2, 0.2])); k.box(0.12, 1.1, 0.12, paint('#33284a', [s * 1, -2, 0.2])); k.sign({ at: [s * 1.64, 0, -0.2], rot: s * 90, size: [2.2, 1.1], text: 'CAT NEWS', font: 'display', fg: '#ffffff', bg: '#c8432e' }); }
  }) });
  k.mover('rotor', { solid: false, castShadow: false, motion: hover(17), build: () => { for (const r of [0, 90]) k.box(3.2, 0.03, 0.18, paint('#33284a', [0, 0.83, 0], r)); } });
}
/** Clouds at eye level, for whoever is fifty feet tall and up a mast. */
/** `off` = x of clouds that are left out. */
export function clouds(k: TrackKit, off: number[] = []): void { for (const [x, y, z, s] of [[-186, 44, -108, 1], [-190, 58, -52, 0.9], [-108, 49, -40, 0.8], [-96, 64, -96, 1.1], [-128, 71, -122, 1], [40, 46, -30, 1.2], [-40, 40, 20, 1], [120, 50, 40, 1.3], [180, 44, -20, 1.2], [20, 52, 90, 1.1], [-90, 66, 40, 1], [170, 56, 130, 1.2], [90, 48, -190, 1.2], [-20, 50, -150, 1.1]]) if (!off.includes(x)) k.place('cloud', { at: [x, y, z], rot: x * 3, scale: s, solid: false }); }

