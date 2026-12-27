// BARLEY THERE, part 9: the hop garden. Poles, wires and a great deal of string, which is to say: nobody has got any hops out of it for years. Terraces one can climb by the strings, and the cat who likes string best.
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { knock } from '../props/knockables.ts';
import * as F from '../feats.ts';
import * as S from '../props/street.ts';
import { beside, flat, from, ground, LINK, TERRACES, W } from './barley_plan.ts';

const POLE: Hex = '#8f6a4c', STRING: Hex = '#ffe9c4';

/** A trellis across the road: two poles, a wire over it, and bines hanging from it left and right of whoever runs through. */
function gateOfBines(k: TrackKit, road: Road, s: number, n: number): void {
  const f = road.at(s), g = road.at(s + 1), yaw = Math.atan2(g.pos.x - f.pos.x, g.pos.z - f.pos.z) * 180 / Math.PI, H = 14; k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: yaw }, () => {
    for (const q of [-1, 1]) { k.cyl(0.42, H + 3, flat(POLE, [q * (W + 1.6), -3, 0], { sides: 7, surf: 'slick' })); k.place('bine', { at: [q * (W + 1.5), 0.2, 0], rot: n * 60, solid: false }); k.tube([[q * (W + 1.6), H - 0.4, 0], [q * (W + 7), -2, 0]], 0.09, { mat: 'flat', tint: STRING, sides: 4, solid: false }); }
    k.tube([[-W - 1.6, H, 0], [-4, H - 0.7, 0], [4, H - 0.7, 0], [W + 1.6, H, 0]], 0.12, { mat: 'flat', tint: STRING, sides: 4, solid: false }); for (const x of [-6.6, -3.2, 0.4, 3.6, 7]) k.group({ at: [x, H - 0.8, 0.2 * Math.sin(x + n)] }, () => { k.ball(1, { mat: 'leaf', tint: x > 2 ? '#8cc65a' : '#6fb04a', scale: [1.2, 0.9 + 0.3 * Math.sin(x * 3 + n), 0.9], seg: 6, solid: false, id: 0.44 }); k.cyl(0.05, 1.4 + 0.6 * Math.sin(x * 2.3 + n), flat(STRING, [0.3, -2.2, 0], { sides: 3, solid: false })); });
  });
}

/** Three steps of stone up the hill, one behind the other, with strings to climb by. On the side of the drop a wall, and a buttress where the strings end: whoever runs along them runs into that and not into the valley. */
function terraces(k: TrackKit, back: boolean): void {
  k.road(LINK.map((p) => ({ p, w: 4.2 })), { mat: 'lane', side: 'stone', thick: 5 });
  const step = (x0: number, x1: number, z1: number, z0: number, y: number, deep: number): void => { k.box(x1 - x0, deep, z0 - z1, { mat: 'stone', top: 'lane', at: [(x0 + x1) / 2, y - deep, (z0 + z1) / 2] }); };
  for (const [i, q] of TERRACES.entries()) {
    const x0 = q.x - q.half, wall = i ? q.z0 - q.z1 - 0.6 : 18, wide = 2 * q.half + (i > 1 ? 9 : 0); step(x0, q.x + q.half, q.z1, q.z0, q.y, i ? 24 : 13); if (i > 1) step(q.x + q.half, q.x + q.half + 9, q.z0 - 5.4, q.z0, q.y, 16);
    k.box(0.9, 3.3, wall, { mat: 'stone', at: [x0 + 0.38, q.y - 1.7, q.z1 + wall / 2 + (i ? 0 : 0.3)] });
    if (!i) continue; const p = TERRACES[i - 1], h = q.y - p.y, mid = x0 + wide / 2, left = Math.max(x0, p.x - p.half);
    k.box(wide, h, 0.3, { mat: 'strings', at: [mid, p.y, q.z0 + 0.14], surf: 'scratch' }); k.box(1.4, 9, 3.4, { mat: 'stone', at: [left + 0.7, p.y - 0.4, q.z0 + 1.7], surf: 'slick' });
    for (const x of [left + 1.7, x0 + wide - 0.6]) { k.cyl(0.34, h + 4.4, flat(POLE, [x, p.y - 0.4, q.z0 + 0.3], { sides: 7, solid: false })); k.place('bine', { at: [x, p.y, q.z0 + 0.2], rot: i * 90 + x * 40, scale: [1, h / 13.4, 1], solid: false }); }
    if (!back) k.sign({ at: [i > 1 ? 198.8 : mid - 1, p.y + 4, q.z0 + 0.5], size: [2.6, 3.2], icon: 'arrowU', fg: '#ffffff', bg: '#6fae5a', border: '#ffffff' });
  }
  const [, t, u] = TERRACES; if (!back) k.boostPad([t.x + 2.8, t.y + 0.05, 50], 195, { w: 5, l: 5, power: 1.2 }); if (!back) k.boostPad([u.x + 1.8, u.y + 0.05, 29], 196, { w: 5, l: 5, power: 1.1 });
}

/** She has got hold of an end of it. The rest of the field follows whenever she pulls. */
function player(k: TrackKit, road: Road): void {
  const [p, y] = beside(road, 176, 15.5), at: V3 = [p[0], p[1] + 0.1, p[2]]; k.star('stringer', { size: 0.95, chonk: 1, legs: 1, head: 1.05, ears: 1.1, earFold: 0, snout: 1, tail: 1.1, tailFluff: 1.2, fluff: 0.4, coat: { pattern: 'tabby', base: '#f0a860', second: '#c9713a', belly: '#ffe9cf', socks: '#ffe9cf' }, eyes: { left: '#8fd06a', sleepy: 0 }, nose: '#d9788a', accessory: 'bandana', accessoryColor: '#6fae5a', accessoryColor2: '#fff3dc' }, { at, rot: y - 90, act: 'juggle' });
  k.deco(() => { for (let i = 0; i < 5; i++) { const a = i * 1.26, q = from(at, a * 57, 3.4 + (i % 2)); k.torus(1 + 0.3 * (i % 3), 0.16, { mat: 'flat', tint: i % 2 ? STRING : '#f3a0b8', at: [q[0], ground(q[0], q[2]) + 0.24, q[2]], rot: [8 * Math.sin(i), a * 40, 6], seg: 14, sides: 5 }); } }); k.sign({ at: [at[0], at[1] + 6.4, at[2]], rot: y - 90, size: [6.6, 2], text: 'HOPS (IN THEORY)', fg: '#fff3d0', bg: '#4b6b3c', border: '#fff3d0' }); for (const s of [-1, 1]) { const q = from(at, y - 90, -0.3, s * 3.6); k.cyl(0.26, 8, flat(POLE, [q[0], q[1] - 0.6, q[2]], { sides: 6, solid: false })); }
}

/** An oast house, where hops are dried: two round kilns under white cowls that turn with the wind, and the barn between them and the road. Looks at +z; 30 high. */
export function oast(k: TrackKit, at: V3, rot: number): void {
  k.group({ at, rot }, () => {
    k.box(22, 11, 11, { mat: 'arch', at: [0, -3, 5.5], solid: false }); k.prism(24, 6.6, 13, { mat: 'tiles', tint: '#c4604a', at: [0, 7.9, 5.5], solid: false }); k.box(4.4, 6.4, 0.3, { mat: 'wood', at: [-5, 0, 11.1], solid: false }); for (const x of [1.6, 7]) k.box(2.4, 2.6, 0.2, { mat: 'glow', tint: '#ffd68a', at: [x, 3, 11.05], solid: false });
    for (const x of [-6.4, 6.4]) { k.cyl(5.8, 17, { mat: 'arch', at: [x, -3, -4], sides: 20, solid: false }); k.cyl(6.4, 11, { mat: 'tiles', tint: '#b8553f', at: [x, 13.8, -4], r2: 1.5, sides: 20, solid: false }); k.torus(5.9, 0.4, flat('#fff3dc', [x, 13.7, -4], { seg: 20, sides: 5, solid: false })); }
  });
  for (const [i, x] of [-6.4, 6.4].entries()) { const hub = from(at, rot, -4, -x, 24.4); k.mover(`cowl${i}`, { solid: false, motion: (t, p, q) => { p.set(...hub); const a = 0.5 * Math.sin(t * 0.32 + i) + 0.3 * Math.sin(t * 0.83 + i * 2) + 1.2; q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => {
    k.cone(1.9, 6, flat('#fffaf0', [0, 0, -0.3], { rot: [-9, 0, 0], sides: 12 })); k.box(1.7, 2.9, 0.3, flat('#4a3b52', [0, 0.5, 1.2], { rot: [-24, 0, 0] })); k.box(0.2, 0.2, 5, flat('#fffaf0', [0, 5, -2.6])); k.extrude([[-1.5, 0], [-0.2, 0.8], [1.1, 0], [1.9, 0.75], [1.9, -0.75], [1.1, 0], [-0.2, -0.8]].reverse() as [number, number][], 0.16, flat('#d8503f', [0, 5.1, -5.2], { rot: 90 }));
  } }); }
  k.sign({ at: from(at, rot, 11.6, 0, 6.9), rot, size: [11, 2.6], text: 'OAST HOUSE (NOT A TYPO)', fg: '#fff3d0', bg: '#4b6b3c', border: '#fff3d0' });
}

/** Hops grow higher than cats. Whoever picks them walks on stilts, up and down beside the road, and has not been down since August. */
function picker(k: TrackKit, road: Road): void {
  const H = 6.6, way = Array.from({ length: 14 }, (_, i) => beside(road, 96 + i * 4, 12.9)), T = 26; k.mover('picker', { solid: false, motion: (t, p, q) => {
    const u = ((t / T) % 1 + 1) % 1, out = u < 0.5, v = (out ? F.ease(0.02, 0.46, u) : 1 - F.ease(0.52, 0.96, u)) * (way.length - 1), i = Math.min(way.length - 2, Math.floor(v)), f = v - i, [a, y] = way[i], [b] = way[i + 1], yaw = (y * Math.PI) / 180 + (out ? 0 : Math.PI), w = 0.07 * Math.sin(t * 5.2);
    p.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 0.16 * Math.abs(Math.sin(t * 5.2)), a[2] + (b[2] - a[2]) * f); const c = Math.cos(yaw / 2), s = Math.sin(yaw / 2), cw = Math.cos(w / 2), sw = Math.sin(w / 2); q.set(s * sw, s * cw, c * sw, c * cw);
  }, build: () => {
    for (const x of [-0.5, 0.5]) { k.cyl(0.17, H + 0.6, flat('#d8a070', [x, -0.5, 0.2 * x], { sides: 6 })); k.box(0.5, 0.24, 0.9, flat('#8a6248', [x, H - 0.3, 0.2])); } k.cyl(0.8, 1.3, { mat: 'straw', at: [0, H + 0.7, -1.3], sides: 10, r2: 1 }); for (const [x, z] of [[-0.3, -1.5], [0.35, -1.1], [0, -1.7]]) k.ball(0.5, flat('#a9cf5e', [x, H + 2.1, z], { seg: 6 }));
    k.star('picker', 'biscuit', { at: [0, H, 0], act: 'walk', speed: 5, watch: false });
  } });
}

/** `back` = one comes down the hill: no arrows up the strings. `every` = how far apart the rows up the hill are. */
export function hops(k: TrackKit, road: Road, back = false, every = 8.4): void {
  oast(k, [202, ground(202, -92) + 0.6, -92], -62); picker(k, road);
  if (!back) { const [p, y] = beside(road, 16, -9.6), f = road.at(16); k.group({ at: [p[0], f.pos.y, p[2]], rot: y + 160 }, () => { k.cyl(0.24, 5.4, flat(POLE, [0, -1, 0], { sides: 6 })); k.sign({ at: [0, 4, 0.3], size: [7, 2.8], text: 'SHORTCUT\n(STRINGS ATTACHED)', fg: '#fff3d0', bg: '#4b6b3c', border: '#fff3d0', double: true }); }); }
  terraces(k, back); player(k, road); const L = road.length; const inTheWay = (x: number, z: number): boolean => TERRACES.some((t) => Math.abs(x - t.x) < t.half + 1.5 && z < t.z0 + 3 && z > t.z1 - 3) || LINK.some((q) => Math.hypot(x - q[0], z - q[2]) < 8.5);
  for (let s = 30, n = 0; s < 236; s += 17, n++) { const [q] = beside(road, s, -W - 1.6); if (!inTheWay(q[0], q[2])) gateOfBines(k, road, s, n); }
  // rows and rows of it up the hill on the right, and a few below the road on the left
  const free = (x: number, z: number): boolean => road.frames.every((f, i) => i % 4 > 0 || Math.hypot(f.pos.x - x, f.pos.z - z) > W + 4) && TERRACES.every((t) => Math.abs(x - t.x) > t.half + 3 || z > t.z0 + 5 || z < t.z1 - 5);
  // over every row runs the wire it hangs from, and from row to row another one: without them it is only a lot of bushes standing on each other
  const tops: (V3 | null)[][] = []; let n = 0; for (let s = 14; s < 262; s += every) { const row: (V3 | null)[] = []; for (const o of [15.5, 23, 30.5, 38]) { const [p] = beside(road, s, o + 1.4 * Math.sin(s)); if (!free(p[0], p[2]) || p[1] <= 24) { row.push(null); continue; } const z = 1 + 0.08 * Math.sin(n); k.place(o > 16 ? 'bine far' : 'bine', { at: [p[0], p[1] - 0.3, p[2]], rot: n * 47, scale: z, solid: false }); row.push([p[0], p[1] - 0.3 + 13.2 * z, p[2]]); n++; } tops.push(row); }
  const wire = (a: V3 | null | undefined, b: V3 | null | undefined): void => { if (a && b && Math.hypot(a[0] - b[0], a[2] - b[2]) < 15) k.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.5, (a[2] + b[2]) / 2], b], 0.13, { mat: 'flat', tint: STRING, sides: 4, straight: true, solid: false }); };
  k.deco(() => tops.forEach((row, i) => row.forEach((p, j) => { wire(p, tops[i + 1]?.[j]); if (i % 2 === 0) wire(p, row[j + 1]); })));
  // a verge one sees the edge of, and a wall along the drop
  for (let s = 26; s < L - 3; s += 6.2) { const [p, y] = beside(road, s, -10.4), f = road.at(s); if (TERRACES.some((t) => Math.abs(p[0] - t.x) < t.half + 4.6 && p[2] < t.z0 + 4 && p[2] > t.z1 - 7) || LINK.some((q) => Math.hypot(p[0] - q[0], p[2] - q[2]) < 9)) continue; k.box(1.4, 2.6, 6.5, { mat: 'stone', at: [p[0], f.pos.y - 1.1 + 0.14 * Math.sin(s), p[2]], rot: y }); } for (let s = 34, n = 0; s < 240; s += 34, n++) { const [q, y] = beside(road, s, -10.4), f = road.at(s); k.spectator([q[0], f.pos.y + 1.6, q[2]], y - 80 + 20 * Math.sin(s)); }
  for (const s of [52, 128, 206]) { const [q, r] = beside(road, s, 11.6); S.sack(k, q, { scale: 0.42, rot: r }); knock(k, 'pot', beside(road, s + 3, 8.2, 0.04)[0]); }
}
