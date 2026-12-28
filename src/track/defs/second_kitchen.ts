// SECOND BREAKFAST, part 7: the kitchen, from the bread trough to the kettle, and the chimney. Everything in it is placed in the coordinates of the room (KITCHEN in second_plan.ts): +z along it, +x on the left.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { DOUGH, flat, FLIGHT, FLUE, inKitchen, KITCHEN, RANGE, SHAFT, smooth } from './second_plan.ts';
import { BRASS, CREAM, INK, lamp, roundWindow } from './second_parts.ts';

const { len, half, h } = KITCHEN, LOW = 15.6, HOOD = 148; // the ceiling is pitched, 15.6 at the walls; from z 148 on there is the hood of the chimney
/** How far the dough has come: a third of a hill, two thirds, all of it. */
const RISE = [-7.2, -4.4, 0] as const, HIGH = 8.6;

function room(k: TrackKit): void {
  k.box(2 * half, 1, 116, { mat: 'tiles', at: [0, -1, 54], world: true }); const { gate } = SHAFT, wide = 4.4; // on the left there is the hatch of the dumb waiter
  k.box(1.4, LOW, HOOD + 5, { mat: 'plaster', at: [-half - 0.7, 0, (HOOD - 5) / 2], surf: 'slick' }); for (const [z0, z1, y] of [[-5, gate - wide, 0], [gate - wide, gate + wide, 9.5], [gate + wide, HOOD, 0]]) k.box(1.4, LOW - y, z1 - z0, { mat: 'plaster', at: [half + 0.7, y, (z0 + z1) / 2], surf: 'slick' });
  for (const s of [-1, 1]) { const a: V3 = [s * half, LOW, -5], b: V3 = [0, h, -5], c: V3 = [0, h, HOOD], d: V3 = [s * half, LOW, HOOD]; if (s > 0) k.quad(d, c, b, a, { mat: 'boards' }); else k.quad(a, b, c, d, { mat: 'boards' }); }
  k.deco(() => { for (let z = 4; z < HOOD; z += 16) { for (const s of [-1, 1]) k.box(24.8, 1.2, 1.4, { mat: 'oak', at: [s * 12, (h + LOW) / 2 - 1.5, z], rot: [0, 0, s * -12.7] }); k.box(17, 0.9, 1, { mat: 'oak', at: [0, 17.2, z] }); } });
  // the wall one comes in through, with the end of the honey shelf in it
  for (const s of [-1, 1]) k.box(half - 11.6, h, 1.2, { mat: 'plaster', at: [s * (half + 11.6) / 2, 0, -4.6], surf: 'slick' }); k.box(24, 5, 1.2, { mat: 'plaster', at: [0, 16.4, -4.6] }); k.box(23.4, 3.3, 1.2, { mat: 'oak', at: [0, -0.1, -5.4], surf: 'slick' });
}

/** The range, with the kettle at its end; and over that the hood and the way up. */
function range(k: TrackKit, back = false): void {
  const { z0, z1, top } = RANGE, far = z1 + 12; k.box(2 * half, top, far - z0, { mat: 'iron', at: [0, 0, (z0 + far) / 2] }); k.wedge(20, top, 14, { mat: 'shelf', at: [0, 0, z0 - 7] });
  k.box(2 * half, h, 1.4, { mat: 'brick', at: [0, 0, len], ...(back ? { surf: 'slick' as const } : {}) }); for (const s of [-1, 1]) k.box(1.4, h, len - HOOD + (back ? 0 : 1), { mat: 'brick', at: [s * (half + 0.7), 0, (len + HOOD) / 2], surf: 'slick' });
  const n = 26, v = 158.4 - (HOOD + len) / 2, w = (len - HOOD) / 2 + 0.7; k.extrude([[-half - 1, -w], [half + 1, -w], [half + 1, w], [-half - 1, w]], 0.8, { mat: 'brick', at: [0, h, (HOOD + len) / 2], rot: [90, 0, 0], holes: [Array.from({ length: n }, (_, i): [number, number] => { const a = (i / n) * 2 * Math.PI; return [Math.cos(a) * FLUE.r, v + Math.sin(a) * FLUE.r]; })] });
  k.extrude([[-half - 1, LOW - 3], [half + 1, LOW - 3], [half + 1, h + 0.4], [-half - 1, h + 0.4]], 1.6, { mat: 'brick', at: [0, 0, HOOD], surf: 'slick' }); k.deco(() => k.box(2 * half + 2, 1.3, 3, { mat: 'oak', at: [0, LOW - 4, HOOD - 0.6] }));
  k.sign({ at: [0, LOW + 1.4, HOOD - 0.95], rot: 180, size: [26, 3.2], text: 'MIND THE KETTLE', font: 'display', fg: CREAM });
  // what glows: the rings one runs over (they make paws quick) and the doors of the ovens
  k.deco(() => { for (const [x, z, c] of [[0, 128, '#ff7a2a'], [0, 141, '#ff9a3a']] as [number, number, Hex][]) for (const r of [4.6, 3.2]) k.torus(r, 0.24, { mat: 'glow', tint: c, at: [x, top + 0.02, z], seg: 26, sides: 5 }); for (const s of [-1, 1]) { k.box(11, 4.2, 0.5, { mat: 'gloss', tint: '#5a5464', at: [s * 15.6, 0.9, z0 - 0.1] }); k.box(8, 2.2, 0.3, { mat: 'glow', tint: '#ffa03a', at: [s * 15.6, 1.5, z0 - 0.4] }); k.cyl(0.24, 9, { mat: 'gloss', tint: BRASS, at: [s * 15.6 - 4.5, 4.7, z0 - 0.8], rot: [0, 0, -90], sides: 8 }); } });
  for (const z of [128, 141]) k.boostPad([0, top + 0.1, z], back ? 180 : 0, { w: 5, l: 4.4, color: '#ff8a2a', color2: '#ffe07a' });
  for (const s of [-1, 1]) k.light([s * 15.6, 3, z0 - 5], '#ff9a3a', { intensity: 1.2, radius: 18, flicker: 'candle' });
  // pots on both sides, all of them at it; their lids hop
  const pots: [number, number, number, Hex, string][] = [[15.4, 124, 5, '#d8412f', 'PORRIDGE'], [-15.6, 129, 5.6, '#3f8fb0', 'SOUP'], [16.6, 141, 5.4, '#e8a02a', 'MORE\nPORRIDGE'], [-17, 144.5, 4.4, '#6a9f4a', 'EGGS']];
  pots.forEach(([x, z, r, c, name], i) => {
    k.lathe([[r * 0.8, 0], [r, 0.7], [r, 5.4], [r + 0.3, 5.8], [r * 0.9, 5.8]], { mat: 'gloss', tint: c, at: [x, top, z], sides: 20, surf: 'slick' }); k.deco(() => { for (const s of [-1, 1]) k.torus(1.1, 0.3, { mat: 'gloss', tint: c, at: [x, top + 4, z + s * (r + 0.3)], rot: [0, 90, 0], seg: 12, sides: 6 }); }); k.sign({ at: [x - Math.sign(x) * (r + 0.1), top + 2.8, z], rot: x > 0 ? -90 : 90, size: [5.4, 2.4], text: name, font: 'hand', fg: CREAM });
    const lid = inKitchen([x, top + 5.8, z]); k.mover(`lid${i}`, { solid: false, motion: (t, p, q) => { const b = Math.abs(Math.sin(t * (5 + i * 0.6) + i)), on = Math.sin(t * 0.9 + i * 1.7) > -0.3 ? 1 : 0; p.set(lid[0], lid[1] + 0.9 * b * on, lid[2]); q.set(Math.sin(0.07 * b * on), 0, Math.sin(0.05 * b * on * (i % 2 ? 1 : -1)), 1).normalize(); }, build: () => { k.lathe([[r + 0.2, 0], [r * 0.7, 0.8], [0.6, 1.3], [0, 1.3]], { mat: 'gloss', tint: c, sides: 20 }); k.ball(0.8, { mat: 'gloss', tint: BRASS, at: [0, 1.8, 0], seg: 10 }); } });
  });
  // the kettle, as large as a shed, at the boil since nobody knows when
  k.group({ at: [0, top, 166] }, () => { k.lathe([[0, 0], [4.4, 0], [5.3, 1.4], [5, 4], [3.4, 6.2], [2, 6.8], [0, 6.8]], { mat: 'copper', sides: 24, surf: 'slick' }); k.deco(() => { k.lathe([[2.2, 0], [1.8, 0.5], [0.5, 0.9], [0, 0.9]], { mat: 'copper', at: [0, 6.7, 0], sides: 18 }); k.ball(0.7, { mat: 'gloss', tint: INK, at: [0, 8.2, 0], seg: 10 }); k.tube([[-4.2, 4.8, 0], [-3.6, 10.4, 0], [3.6, 10.4, 0], [4.2, 4.8, 0]], 0.5, { mat: 'gloss', tint: INK, sides: 8 }); k.tube([[0, 2.4, -4.4], [0, 3.6, -7.4], [0, 6.2, -8.8]], (u) => 1.5 - 0.6 * u, { mat: 'copper', sides: 12 }); for (const s of [-1, 1]) { k.ball(0.75, { mat: 'gloss', tint: INK, at: [s * 2.7, 4.3, -3.75], scale: [0.8, 1.1, 0.5], seg: 10 }); k.ball(0.22, flat('#ffffff', [s * 2.7 - 0.2, 4.7, -4.15], { seg: 5 })); k.ball(0.8, { ...flat('#ff8f7a', [s * 3.7, 3.1, -3.55]), scale: [1, 0.6, 0.4], seg: 8 }); } }); });
  if (back) return; // at night it is off, and cats come down
  const spout = inKitchen([0, top + 6.4, 158]); for (let i = 0; i < 9; i++) k.mover(`steam${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = (((t / 1.7 + i / 9) % 1) + 1) % 1; const wide = 0.6 + 4.9 * Math.min(1, u * 2.2); /* out to the bricks at once: the middle belongs to the cats */ p.set(spout[0] + Math.sin(i * 2.4 + u * 3) * wide, u > 0.985 || u < 0.015 ? -60 : spout[1] + 26 * u, spout[2] + Math.cos(i * 2.4 + u * 3) * wide); q.set(0, Math.sin(i + t), 0, Math.cos(i + t)); }, build: () => k.ball(1.1 + 0.26 * (i % 4), { mat: 'steam', seg: 12 }) });
  k.zone('cannon', [0, top + 4.4, 156], [24, 11, 8], { path: FLIGHT, power: 2.1 }); k.zone('trigger', [0, top + 4.4, 151], [24, 11, 3], { name: 'sfx:steam' });
}

/** Along the walls: on the left dresser and sink, on the right a table laid for nine. All nine are the owner. */
function furniture(k: TrackKit, night?: Hex): void {
  const table: [number, number] = [22, 96]; k.box(8, 0.9, table[1] - table[0], { mat: 'boards', at: [-19.4, 5.2, (table[0] + table[1]) / 2], surf: 'slick' }); k.box(7, 5.2, table[1] - table[0] - 2, { mat: 'oak', tint: 0.75, at: [-19.8, 0, (table[0] + table[1]) / 2], surf: 'slick' });
  k.deco(() => { for (let i = 0; i < 6; i++) k.cloth([-15.3, 6.16, 25 + i * 12], [-15.3, 6.16, 36 + i * 12], [-15, 2.2, 35.6 + i * 12], [-15, 2.2, 25.4 + i * 12], { mat: 'napkin', wave: 0.3, folds: 3, seg: 6 }); k.box(8.2, 0.08, table[1] - table[0] - 1, { mat: 'napkin', at: [-19.4, 6.1, (table[0] + table[1]) / 2] }); });
  const course = ['pie', 'cake', 'loaf', 'ham', 'jam', 'eggs', 'marmalade', 'cheese'] as const; for (let i = 0; i < 9; i++) { const z = 26 + i * 8; k.place('plate', { at: [-17.3, 6.2, z], scale: 1.05 }); k.place(course[i % 8], { at: [-21.4, 6.2, z + 2.6], rot: 90 + i * 37, scale: 1.1 }); if (i % 2 === 0) k.sign({ at: [-15.2, 5.1, z], rot: 90, size: [3.2, 1.5], text: ['ME', 'ME AGAIN', 'ALSO ME', 'ME (LATER)', 'GUEST: ME'][i / 2], font: 'hand', fg: INK, bg: CREAM, border: INK }); }
  // behind the hatch the dresser, and behind that the sideboard
  k.box(5, 6.4, 30, { mat: 'panel', at: [21.5, 0, 42], surf: 'slick', top: 'shelf' }); k.box(6, 6, 38, { mat: 'panel', at: [21, 0, 80], surf: 'slick', top: 'shelf' });
  k.deco(() => { for (const y of [9.6, 13]) k.box(2.4, 0.4, 30, { mat: 'shelf', at: [22.8, y, 42] }); for (const [z, z1] of [[27.4, 56.6], [61.6, 98.4]]) for (let q = z + 3.6; q < z1 - 1; q += 7.2) { k.box(0.2, 4.6, 6, { mat: 'oak', at: [z < 50 ? 18.9 : 17.9, 0.8, q] }); k.ball(0.4, { mat: 'gloss', tint: BRASS, at: [z < 50 ? 18.7 : 17.7, 3.2, q + 2.2], seg: 8 }); } k.box(3.4, 0.3, 9, { mat: 'gloss', tint: '#dfe6f2', at: [20.6, 5.9, 86] }); k.tube([[23, 6, 86], [23, 9.6, 86], [20.6, 9.8, 86], [20.4, 8.6, 86]], 0.4, { mat: 'copper', sides: 8 }); });
  for (let i = 0; i < 8; i++) { k.place('plate', { at: [23.2, i % 2 ? 11.4 : 14.8, 29 + i * 3.7], rot: [0, 0, 84], scale: 1 }); k.place((['crock', 'jam', 'pickles', 'plums'] as const)[i % 4], { at: [21.4, 6.4, 29.4 + i * 3.6], scale: 0.95, rot: -90 }); }
  for (const [z, name] of [[64, 'loaf'], [68, 'loaf'], [72, 'eggs'], [76, 'crock'], [94, 'pie'], [97, 'marmalade']] as const) k.place(name, { at: [21, 6, z], scale: 1.2, rot: z * 31 });
  // copper on hooks over the way, spoons, garlic
  k.deco(() => { for (const x of [-9, 9]) k.cyl(0.2, 62, { mat: 'gloss', tint: BRASS, at: [x, 14.6, 34], rot: [90, 0, 0], sides: 6 }); }); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; k.place('pan', { at: [s * 9, 11.2, 37 + i * 4.3], rot: [0, 90, 90], scale: 0.9 }); }
  for (const [x, z] of [[-1, 14], [0, 60], [0, 104]]) lamp(k, [x, 20, z], 4.8, { r: 1.9, light: 30 });
  for (const [x, z, r] of [[-23.4, 34, 3.4], [-23.4, 60, 3.4], [-23.4, 86, 3.4], [23.4, 68, 3], [23.4, 92, 3]]) roundWindow(k, [x, 11.4, z], r, { rot: x > 0 ? -90 : 90, glass: night });
}

/** Dough in the middle of the floor. It is a little larger every lap, and in the last one it is a hill to leap from. */
function dough(k: TrackKit): void {
  const [x, , z] = DOUGH.at, R = 20, at = inKitchen(DOUGH.at), profile = Array.from({ length: 15 }, (_, i): [number, number] => { const r = R * (1 - i / 14); return [r, (HIGH * (Math.cos((Math.PI * r) / R) + 1)) / 2 - 0.05]; });
  k.deco(() => { k.torus(R * 0.86, 0.3, { mat: 'flat', tint: '#fff8e8', at: [x, -0.18, z], seg: 40, sides: 5 }); }); // a ring of flour shows how large it means to be
  k.mover('dough', { motion: (t, p, _q, c) => { const lap = c.finalT >= 0 ? 2 : (c.leaderLap ?? 1) >= 2 ? 1 : 0, since = c.finalT >= 0 ? smooth(1, 6, c.finalT) : 1; p.set(at[0], at[1] + (lap === 2 ? RISE[1] + (RISE[2] - RISE[1]) * since : RISE[lap]) + 0.12 * Math.sin(t * 1.6), at[2]); }, build: () => k.lathe(profile, { mat: 'dough', sides: 34 }) });
}

/** `back`: for those who fall down the chimney: the kettle is off, boosts look round, dough and notices are somebody else's business. */
export function kitchen(k: TrackKit, o: { back?: boolean } = {}): void {
  k.group({ at: KITCHEN.at, rot: KITCHEN.yaw }, () => { room(k); range(k, o.back); furniture(k, o.back ? '#4a66c0' : undefined); if (!o.back) dough(k); });
  // the flue, from inside, and the stack on the roof
  const { x, z, r, y0, y1 } = FLUE, a = KITCHEN.yaw * Math.PI / 180; if (!o.back) for (const [y, text] of [[61, 'LEAVING ALREADY?'], [78, 'BACK BY ELEVENSES']] as const) k.sign({ at: [x + Math.sin(a) * (r - 1.9), y, z + Math.cos(a) * (r - 1.9)], rot: [58, KITCHEN.yaw + 180, 0], size: [9.6, 2.9], text, font: 'hand', fg: INK, bg: CREAM, border: INK }); // tipped towards those who come up from below
  const s = G.shape(), n = 28; for (const y of [y0, y1]) for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI; G.vert(s, x + Math.sin(a) * r, y, z + Math.cos(a) * r, -Math.sin(a), 0, -Math.cos(a), a * r, y); }
  for (let i = 0; i < n; i++) s.i.push(i, i + n + 2, i + 1, i, i + n + 1, i + n + 2); const bare = o.back ? { surf: 'slick' as const } : {}; /* nobody is to hang on to it, inside or out */ k.add(s, { mat: 'brick', ...bare }); k.cyl(r + 1.6, y1 - 64, { mat: 'brick', at: [x, 64, z], open: true, sides: n, ...bare }); k.deco(() => k.torus(r + 0.9, 1.3, { mat: 'stone', at: [x, y1, z], seg: 30, sides: 8 }));
  // the steam also takes whoever is in the flue already, put off the way up or fallen in at the top: there is turf across it, and they ran round the bricks until the paw came. Three boxes make it nearly round; their corners end inside the bricks
  if (!o.back) for (const rot of [0, 30, 60]) k.zone('cannon', [x, 69, z], [14.2, 42, 14.2], { path: FLIGHT.slice(2), power: 1.6, rot });
}
