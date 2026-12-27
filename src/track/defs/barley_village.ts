// BARLEY THERE, part 8: the village. Houses with their feet in the brook, a green that belongs to a goose, a cheese market, a church one can climb by the bell rope, and a lane so old that it has sunk.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { shapes } from './barley_beasts.ts';
import { beside, BUNTING, flat, from, ground, HOLLOW, RUNG, toLow, TOWER, W, yawTo } from './barley_plan.ts';

const CREAM: Hex = '#fff0d8', HONEY: Hex = '#ffe0b0', ROSE: Hex = '#f7cbb4', MINT: Hex = '#d6e6c8', SKY: Hex = '#cfe0ec', RED: Hex = '#d8643f', RUST: Hex = '#c4553f', SLATE: Hex = '#6f7f9a', WOOD: Hex = '#8a6248';

// ---------------------------------------------------------------------------------------------------------- the church

/** Seconds since somebody last rang, or -1. A trigger is remembered only once, so there is one for each lap of the leader. */
const rung = (t: number, c: MotionContext): number => { const x = Math.max(F.since(t, c, 'ring1'), -1), y = F.since(t, c, 'ring2'), z = F.since(t, c, 'ring3'); return z >= 0 ? z : y >= 0 ? y : x; };
/** 0, and 1 for the ten seconds after the bell in which even a goose keeps off the road. */
const cleared = (t: number, c: MotionContext): number => { const s = rung(t, c); return s < 0 ? 0 : F.ease(0.2, 1.4, s) * (1 - F.ease(10, 12, s)); };

/** A bell tower one can climb: a mat of rope up the side that looks to +z, a floor under the bell, a roof on four posts, clock faces that are right twice a day. The bell answers whoever comes by. */
export function tower(k: TrackKit, x: number, z: number, half: number, floor: number, open = true): void {
  const y = ground(x, z) - 1, h = floor - y, { part } = shapes(k); k.box(2 * half, h - 0.5, 2 * half, { mat: 'wall', tint: '#f6e2c6', at: [x, y, z], surf: 'slick' }); k.box(2 * half + 1.6, 0.9, 2 * half + 1.6, { mat: 'stone', at: [x, floor - 0.9, z] });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(1.5, h - 1, 1.5, { mat: 'stone', at: [x + a * half, y, z + b * half], solid: false }); k.box(1, 9.4, 1, flat(CREAM, [x + a * (half - 0.2), floor, z + b * (half - 0.2)], { solid: false })); } for (const q of [0.34, 0.68]) k.box(2 * half + 0.8, 0.7, 2 * half + 0.8, { mat: 'stone', at: [x, y + h * q, z], solid: false });
  k.box(5.6, h - 0.02, 0.5, { mat: 'sisal', at: [x, y, z + half + 0.4], surf: open ? 'scratch' : 'slick' }); for (const s of [-1, 1]) { k.cyl(0.32, h + 9, { mat: 'sisal', at: [x + s * 2.8, y, z + half + 0.55], sides: 7, solid: false }); k.box(1.1, h - 3, 1.6, { mat: 'stone', at: [x + s * 3.5, y, z + half + 0.4], surf: 'slick' }); } // whoever climbs stays on the mat
  for (const r of [90, 180, 270]) k.group({ at: [x, floor - 7.6, z], rot: r }, () => { k.cyl(3.1, 0.4, flat('#fff8e8', [0, 0, half + 0.02], { rot: [90, 0, 0], sides: 24, solid: false })); k.torus(3.1, 0.3, flat('#b98a4a', [0, 0, half + 0.4], { rot: [90, 0, 0], seg: 24, sides: 5, solid: false })); for (const [a, l] of [[38, 2.1], [-64, 1.5]] as const) k.box(0.34, l, 0.12, flat('#4a3b52', [0, 0, half + 0.44], { rot: [0, 0, a], solid: false })); });
  k.cyl(half * 1.75, 11.5, { mat: 'tiles', tint: '#8fa6b4', at: [x, floor + 9.2, z], r2: 0.1, sides: 4, flat: true, rot: 45, solid: false }); k.box(2 * half + 1.8, 0.7, 2 * half + 1.8, { mat: 'wood', at: [x, floor + 8.9, z], solid: false });
  k.cyl(0.16, 4, flat('#4a3b52', [x, floor + 20, z], { solid: false })); S.weatherVane(k, [x, floor + 22, z], { scale: 0.6, solid: false });
  k.mover('bell', { solid: false, motion: (t, p, q, c) => { p.set(x, floor + 8.2, z); const s = rung(t, c); const a = 0.06 * Math.sin(t * 1.3) + (s > 0 && s < 7 ? 0.75 * Math.exp(-s * 0.5) * Math.sin(s * 5.4) : 0); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => { k.lathe([[0, 0], [0.5, -0.1], [0.95, -0.8], [1.15, -2.2], [1.7, -3.2], [1.75, -3.5], [1.4, -3.5], [0, -2.6]], { mat: 'gloss', tint: '#e0ab3c', at: [0, 0, 0], sides: 14 }); part('#8a6248', 0.3, [0, -3.5, 0], [0.4, 0.45, 0.4]); } });
  k.zone('trigger', [x, floor + 3, z], [2 * half + 2, 7, 2 * half + 2], { name: 'sfx:bell' }); for (const n of [1, 2, 3]) k.zone('trigger', [x, floor + 3, z], [2 * half + 2, 7, 2 * half + 2], { name: `ring${n}`, keep: true, when: (_t, c) => Math.min(3, c.leaderLap) === n });
}

/** The church: tower and nave, and who sleeps on the ridge of it. */
function church(k: TrackKit, open: boolean): void {
  const [x, z] = TOWER.at; tower(k, x, z, TOWER.half, TOWER.floor, open); const z1 = z - TOWER.half, len = 14, y = ground(x, z1 - len / 2) - 0.6; k.box(9.6, 11, len, { mat: 'wall', tint: '#f6e2c6', at: [x, y, z1 - len / 2] }); k.prism(12, 7, len + 1.6, { mat: 'tiles', tint: '#8fa6b4', at: [x, y + 10.8, z1 - len / 2 - 0.4], surf: 'slick' });
  for (const s of [-1, 1]) for (const d of [3, 7, 11]) k.group({ at: [x + s * 4.84, y + 3, z1 - d], rot: s * 90 }, () => { k.box(1.7, 4.4, 0.14, { mat: 'glow', tint: d === 7 ? '#ffd68a' : '#ffb98a', at: [0, 0, 0], solid: false }); k.box(2.2, 0.4, 0.5, { mat: 'stone', at: [0, -0.4, 0], solid: false }); }); k.box(3, 5.4, 0.3, { mat: 'wood', at: [x, y, z1 - len - 0.1], solid: false }); k.spectator([x, y + 17.4, z1 - 8], 200, { pose: 'loaf' });
  k.sign({ at: [x + 5.4, ground(x + 5.4, z + 9) + 3.2, z + 9.4], rot: 14, size: [5.6, 2.2], text: open ? 'PLEASE RING\n(WITH CLAWS)' : 'BELL ASLEEP\nPLEASE WHISPER', fg: '#5a3a2c', bg: '#fff3dc', border: '#5a3a2c', double: true }); k.cyl(0.2, 3.4, flat(WOOD, [x + 5.4, ground(x + 5.4, z + 9) - 0.4, z + 9.2], { sides: 6, solid: false }));
}

// ---------------------------------------------------------------------------------------------------------- the houses

type Home = readonly [x: number, z: number, rot: number, w: number, d: number, floors: number, wall: Hex, roof: Hex, shop?: string];
const HOMES: readonly Home[] = [
  // along the brook, their backs in the water
  [28, 47, 66, 14, 12, 2, ROSE, RUST], [25, 32, 84, 13, 12, 2, CREAM, RED, 'BAKERY'], [24.6, 17.4, 92, 13.5, 12, 3, MINT, SLATE, 'THE COUNTING SHEEP'], [26.4, 2, 106, 14, 12, 2, HONEY, RED],
  // the south side
  [36, -14.4, 44, 14, 12, 2, SKY, RUST, 'WOOL'], [51.6, -24.6, 18, 14, 12, 3, CREAM, RED], [67.4, -27.6, 0, 14, 12, 2, ROSE, SLATE, 'MORE WOOL'], [83.6, -25, -12, 14, 12, 2, HONEY, RUST],
  // on the bank above the sunken lane
  [101, 50, -96, 13, 11, 2, MINT, RED],
];

function homes(k: TrackKit, lit: number): void {
  for (const [i, [x, z, rot, w, d, floors, color, roofColor, shop]] of HOMES.entries()) {
    const front = from([x, 0, z], rot, d / 2 + 1), y = Math.max(ground(front[0], front[2]), 0.6) - 0.1; S.house(k, [x, y, z], { rot, w, d, base: 6, floors, roof: 'gable', ridge: i % 4 === 1 ? 'z' : 'x', color, roofColor, timber: i % 2 === 0 && i > 2, mural: false, lit, seed: i + 2, shop });
    if (i % 2) for (const s of [-1, 1]) { const p = from([x, y, z], rot, d / 2 + 0.7, s * w * 0.34); N.flowerPot(k, p, { scale: 0.42, plant: s > 0 ? 'tulip' : 'daisy' }); }
  }
  // hedges between the last house, the lane and the barn: the gardens behind are not a road, and somebody has had to say so
  for (const [x, z, w, r] of [[91.6, 47, 10, 6], [109.6, 48.4, 7.4, 20]] as const) k.box(w, 11, 2.6, { mat: 'hedge', at: [x, ground(x, z) - 2, z], rot: r, round: 0.7, surf: 'slick' }); k.sign({ at: [91.8, ground(91.6, 47) + 4.4, 48.5], rot: 6, size: [6, 2.6], text: 'HEDGE CLOSED\n(PERMANENTLY)', fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52' });
  // washing between them, over everybody's heads, and flags for no reason anybody remembers
  S.washingLine(k, [31.4, 12.6, 25], [31.6, 12.4, 38.6], { scale: 0.36, seed: 2 }); S.bunting(k, [34.5, 13, 45], [57, 13.4, 28], { scale: 0.5, kind: 'flags' }); S.bunting(k, [31, 13, 16], [57, 12.4, 15], { scale: 0.5, kind: 'flags' }); S.bunting(k, [41, 13.4, -10], [57.4, 12, 8], { scale: 0.5, kind: 'fish' }); S.stringLights(k, [52, 14, -18.6], [66, 11.6, 6], { scale: 0.45, light: false });
}

// ---------------------------------------------------------------------------------------------------------- the market

/** A round of cheese on its edge, 2.2 in radius: from Friday's race, it says. On the second lap one of them has got loose and rolls through the market. */
function wheelOfCheese(k: TrackKit): void { k.cyl(2.2, 1.6, { mat: 'flat', tint: '#ffcf4a', at: [0.8, 2.2, 0], rot: [0, 0, 90], sides: 20, id: 0.61 }); for (const s of [-1, 1]) k.cyl(2.24, 0.24, { mat: 'flat', tint: '#d8503f', at: [s * 0.72 + 0.12, 2.2, 0], rot: [0, 0, 90], sides: 20, id: 0.62, solid: false }); for (const [a, r] of [[0, 1.2], [1.4, 0.8], [2.7, 1.4], [4, 0.9], [5.2, 1.5]] as const) for (const s of [-1, 1]) k.ball(0.32, { mat: 'flat', tint: '#e8a92f', at: [s * 0.84, 2.2 + r * Math.sin(a), r * Math.cos(a)], scale: [0.3, 1, 1], seg: 7, id: 0.63, solid: false }); }

function market(k: TrackKit, road: Road): void {
  k.prop('cheese', () => wheelOfCheese(k)); const stall = (x: number, z: number, rot: number, goods: 'cheese' | 'fruit' | 'yarn' | 'fish', colors: Hex[], text: string): void => { S.foodStall(k, [x, ground(x, z), z], { goods, colors, text, scale: 0.44, rot, light: false }); };
  stall(52.2, 34, -76, 'fruit', ['#6fae5a', '#fff3d9'], 'APPLES'); stall(51.6, 21, -90, 'cheese', ['#ffcf4a', '#fff3d9'], 'CHEESE'); stall(53, 10, -112, 'cheese', ['#d8503f', '#fff3d9'], 'OLD CHEESE'); stall(65.4, 3, 172, 'cheese', ['#ff9a4a', '#fff3d9'], 'VERY OLD CHEESE'); stall(75.6, -19.4, 6, 'yarn', ['#8a7fc8', '#fff3d9'], 'NOT CHEESE');
  for (const [x, z, r] of [[50.2, 27.6, 20], [57.4, 4.6, 70], [60.4, 3, 100]] as const) k.place('cheese', { at: [x, ground(x, z), z], rot: r, scale: 0.8 }); knockRow(k, ['jar', 'bowl', 'jar', 'bottle'], [49.6, ground(49.6, 25.4), 25.4], [49.6, ground(49.6, 25.4), 28], 2, { rot: -90 }); knockRow(k, ['bottle', 'jar', 'bottle', 'pot'], [58, ground(58, 1.6), 1.6], [62, ground(62, -0.2), -0.2], 4, { rot: 180 });
  // the loose one: along the kerb, from the well to the bakery and back, as if it had forgotten something
  const at = (s: number, o: number): V3 => beside(road, s, o, 0)[0]; const a = at(284, 5.4), b = at(330, 5), L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = yawTo(a, b) / 2 * Math.PI / 180;
  k.mover('loose cheese', { avoid: 3, solid: false, build: () => k.group({ at: [0, -2.2, 0] }, () => { k.place('cheese', { at: [0, 0, 0] }); }), hazard: { kind: 'bonk', radius: 2.1, when: (_t, c) => c.leaderLap === 2 && c.finalT < 0 }, motion: (t, p, q, c) => {
    if (c.leaderLap !== 2 || c.finalT >= 0) { p.set(a[0], -9000, a[2]); return; } const u = (0.5 - 0.5 * Math.cos(t * 0.5)) * (1 - cleared(t, c)), r = (u * L) / 2.2 / 2; p.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 2.2, a[2] + (b[2] - a[2]) * u); const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(r), sr = Math.sin(r); q.set(cy * sr, sy * cr, -sy * sr, cy * cr); } });
}

// ------------------------------------------------------------------------------------------------------- goose and green

/** The goose. The green is hers. She walks up and down on it as far as the middle of the road, and is not to be discussed with. */
function goose(k: TrackKit, road: Road): void {
  const [a, y0] = beside(road, 228, -12), b = beside(road, 228, -1.5)[0], T = 9;
  k.mover('goose', { avoid: 2.4, solid: false, build: () => { k.place('goose', { at: [0, 0, 0], scale: 1.5 }); }, hazard: { kind: 'bonk', radius: 1.5, offset: [0, 2, 0] }, motion: (t, p, q, c) => {
    const u = ((t / T) % 1 + 1) % 1, out = u < 0.5, v = (out ? F.ease(0.05, 0.42, u) : 1 - F.ease(0.55, 0.92, u)) * (1 - cleared(t, c)), yaw = (yawTo(a, b) + (out ? 0 : 180)) * Math.PI / 180, w = 0.09 * Math.sin(t * 9); p.set(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + 0.06 * Math.abs(Math.sin(t * 9)), a[2] + (b[2] - a[2]) * v); const cy = Math.cos(yaw / 2), s = Math.sin(yaw / 2), cw = Math.cos(w / 2), sw = Math.sin(w / 2); q.set(s * sw, s * cw, cy * sw, cy * cw); } });
  k.zone('trigger', [b[0], b[1] + 3, b[2]], [20, 8, 14], { rot: y0, name: 'sfx:goose' });
  const [p, y] = beside(road, 218, -11.4); k.group({ at: p, rot: y + 168 }, () => { k.cyl(0.22, 4.4, flat(WOOD, [0, -0.6, 0], { sides: 6, solid: false })); k.sign({ at: [0, 3.5, 0.3], size: [6, 2.6], text: 'HER GREEN.\nHER RULES.', fg: '#5a3a2c', bg: '#fff3dc', border: '#d8503f', double: true }); });
  // what she has taken off people who did not read the sign
  const [n, ny] = beside(road, 226.5, -16); k.group({ at: n, rot: ny + 90 }, () => { k.torus(2.5, 0.62, { mat: 'straw', at: [0, 0.35, 0], seg: 16, sides: 6, solid: false }); k.cyl(2.4, 0.3, { mat: 'straw', at: [0, 0, 0], sides: 14, solid: false });
    for (const [bx, bz, r, y] of [[-0.9, -0.5, 14, 0.3], [0.95, -0.7, -22, 0.3], [0, -0.55, 8, 1.75]] as const) k.group({ at: [bx, y, bz], rot: r }, () => { k.box(1.6, 1.4, 1.6, flat('#c98f52', [0, 0, 0], { solid: false, id: 0.33 })); k.box(0.34, 1.44, 1.64, flat('#f0d9a8', [0, 0, 0], { solid: false, id: 0.34 })); });
    k.ball(0.62, flat('#e8638f', [0.6, 0.8, 1.05], { solid: false, seg: 10 })); k.ball(0.5, flat('#6fae5a', [-0.7, 0.7, 1.15], { solid: false, seg: 10 }));
    for (const s of [-3.1, 3.1]) k.cyl(0.16, 4.6, flat(WOOD, [s, -0.4, -1.8], { sides: 6, solid: false })); k.sign({ at: [0, 4.3, -1.7], size: [7, 2], text: 'LOST PROPERTY\n(HERS NOW)', fg: '#5a3a2c', bg: '#fff3dc', border: '#d8503f', double: true }); });
  // the green itself: a tree with a bench round it, a well
  const g = (x: number, z: number): V3 => [x, ground(x, z), z]; N.appleTree(k, g(70.6, 47.6), { scale: 0.4, seed: 1 }); S.bench(k, g(72, 54.6), { scale: 0.42, rot: -45 }); k.spectator([72, ground(72, 54.6) + 0.86, 54.6], -40, { pose: 'loaf' }); well(k, g(57.4, 38.4), 20); for (const [x, z] of [[68, 52.4], [66, 50]] as const) k.place('duckling', { at: g(x, z), rot: x * 40, solid: false });
}

/** A village well with a roof. */
export function well(k: TrackKit, at: V3, rot: number): void { k.group({ at, rot }, () => { k.cyl(1.9, 2, { mat: 'stone', at: [0, -0.3, 0], sides: 14 }); k.cyl(1.45, 0.1, { mat: 'flat', tint: '#3a3350', at: [0, 1.68, 0], sides: 14, solid: false }); for (const s of [-1, 1]) k.box(0.3, 4.6, 0.3, flat(WOOD, [s * 1.7, 0, 0], { solid: false })); k.prism(4.8, 1.6, 3.4, { mat: 'tiles', tint: RED, at: [0, 4.5, 0], rot: 90, solid: false }); k.cyl(0.2, 3.2, flat(WOOD, [-1.6, 3.6, 0], { rot: [0, 0, -90], sides: 6, solid: false })); }); }

// ------------------------------------------------------------------------------------------------------ the sunken lane

/** The lane everybody took until it had been walked so deep that nobody could see out. Roots hold the banks, hedges meet over it, and the fog that cannot get out lies in it. */
function hollow(k: TrackKit): void {
  const road = k.road(HOLLOW.map((p) => ({ p, w: 5 })), { mat: 'path', side: 'soil', thick: 1 });
  // its banks. At both ends the lane lies on the road through the village, and there they stay underneath
  for (const q of [-1, 1]) k.sweep(road.frames.filter((f, i) => i % 3 === 0).map((f): { p: V3 } => ({ p: [f.pos.x, f.pos.y, f.pos.z] })), (f) => {
    const X = (x: number): [number, number] => [f.pos.x + f.right.x * x * q, f.pos.z + f.right.z * x * q], h = Math.max(0.02, ground(...X(11), false) + 0.12 - f.pos.y);
    const p = ([[5, 0], [6.6, h * 0.72], [8.2, h + 0.05], [13.4, h - 0.5]] as [number, number][]).map(([x, y]): [number, number] => [q * x, toLow(...X(x)) < W + 0.6 ? Math.min(y, -1) : y]); return q > 0 ? p : p.reverse();
  }, { mat: 'bank' });
  // the hedges on both banks are real ones: one goes into the lane at its beginning or not at all, and out of it at its end
  for (const [a, b, p] of [[44, 112, [[8.4, 0], [8.4, 15]]], [34, 85, [[-8.4, 15], [-8.4, 0]]], [34, 85, [[-8.5, 0], [-8.5, 15]]]] as [number, number, [number, number][]][]) k.add(G.sweep(road.frames.filter((f) => f.s > a && f.s < b), p, {}), { mat: 'hedge', only: 'collision', surf: 'slick' });
  k.deco(() => {
    for (let s = 34.6, n = 0; s < road.length - 22; s += 5.4, n++) { const f = road.at(s), yaw = Math.atan2(f.tan.x, f.tan.z) * 180 / Math.PI; for (const q of s < 84 ? [-1, 1] : [1]) { const x = f.pos.x + f.right.x * q * 9.4, z = f.pos.z + f.right.z * q * 9.4; k.ball(1, { mat: 'hedge', at: [x, ground(x, z, false) + 1.4, z], scale: [2.6, 2.4 + 0.5 * Math.sin(n * 2.3 + q), 3.3], rot: yaw, seg: 8, id: 0.47 }); }
      // where the hedges have met: roots as thick as a cat, and birds
      if (n % 2 === 0) k.tube([[f.pos.x - f.right.x * 8, f.pos.y + 4.6, f.pos.z - f.right.z * 8], [f.pos.x - f.right.x * 3, f.pos.y + 7.4, f.pos.z - f.right.z * 3], [f.pos.x + f.right.x * 3, f.pos.y + 7.2, f.pos.z + f.right.z * 3], [f.pos.x + f.right.x * 8, f.pos.y + 4.8, f.pos.z + f.right.z * 8]], 0.42, { mat: 'wood', sides: 6 }); else if (s < 84) k.ball(1, { mat: 'hedge', at: [f.pos.x, f.pos.y + 8.4, f.pos.z], scale: [6.4, 1.3, 2.8], rot: yaw, seg: 8, id: 0.47 }); }
  });
  for (const s of [46, 66]) { const f = road.at(s); k.light([f.pos.x + f.right.x * 4, f.pos.y + 4.6, f.pos.z + f.right.z * 4], '#ffb45a', { intensity: 1, radius: 13, flicker: 'candle' }); N.lantern(k, [f.pos.x + f.right.x * 4.6, f.pos.y + 0.1, f.pos.z + f.right.z * 4.6], { scale: 0.42, light: 0 }); }
  const e = road.at(18), yaw = Math.atan2(e.tan.x, e.tan.z) * 180 / Math.PI, p: V3 = [e.pos.x + e.right.x * 8, 0, e.pos.z + e.right.z * 8]; p[1] = ground(p[0], p[2]); k.group({ at: p, rot: yaw + 180 }, () => { k.cyl(0.24, 5, flat(WOOD, [0, -0.6, 0], { sides: 7 })); k.sign({ at: [0, 3.9, 0.3], size: [6, 2.3], text: 'OLD LANE\n(VERY)', fg: '#fff3d0', bg: '#4b6b3c', border: '#fff3d0', double: true }); });
}

/** The bell that throws, and flags from the belfry over the roofs to the other barn. */
function flags(k: TrackKit): void {
  k.tube(BUNTING, 0.13, { mat: 'flat', tint: '#fff3dc', sides: 5, solid: false }); { const [x, z] = TOWER.at, h = TOWER.floor; k.zone('cannon', [x, h + 2, z - 0.6], [9.4, 6, 8.4], { path: RUNG, power: 3.1 }); k.sign({ at: [x, h + 8.2, z + TOWER.half + 0.2], rot: 0, size: [4.6, 1.5], text: 'MIND THE BELL', fg: '#5a3a2c', bg: '#fff3dc', border: '#5a3a2c' }); } const hues: Hex[] = ['#e0503f', '#ffd24a', '#5b8fd0', '#6fae5a', '#f3a0b8']; for (let i = 1, n = 0; i < BUNTING.length; i++) { const [a, b] = [BUNTING[i - 1], BUNTING[i]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180 / Math.PI; for (let s = 1.2; s < L; s += 2.4, n++) { const u = s / L; k.deco(() => k.extrude([[-0.85, 0], [0, -1.9], [0.85, 0]], 0.08, { mat: 'flat', tint: hues[n % 5], at: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.35, a[2] + (b[2] - a[2]) * u], rot: yaw })); } }
  { const [x, y, z] = BUNTING[BUNTING.length - 1]; k.cyl(0.24, 6, flat(WOOD, [x, y - 5.6, z], { sides: 7, solid: false })); }
}

/** `back` = in the evening, the other way round: nobody climbs the tower, and the flags are not hung up here (barley_back_ways). */
export function village(k: TrackKit, road: Road, back = false): void {
  k.add(G.sweep(road.frames.filter((f) => f.s > 236 && f.s < 356).map((f) => ({ ...f, pos: f.pos.clone().addScaledVector(f.up, 0.05) })), [[-W, 0], [W, 0]], {}), { mat: 'cobbles', only: 'visual' });
  church(k, !back); homes(k, back ? 0.9 : 0.5); market(k, road); goose(k, road); hollow(k);
  if (!back) flags(k);
  // where one comes in and where one goes out
  const [p, y] = beside(road, 196, 12.4); k.group({ at: p, rot: y + 192 }, () => { for (const s of [-2.8, 2.8]) k.cyl(0.24, 5.4, flat(WOOD, [s, -0.6, 0], { sides: 7 })); k.sign({ at: [0, 3.8, 0.3], size: [8.2, 2.7], text: 'LITTLE BLEATING', fg: '#fff3d0', bg: '#a8473c', border: '#fff3d0', double: true }); k.sign({ at: [0, 1.7, 0.3], size: [6.4, 1.1], text: 'TWINNED WITH GREAT BLEATING', fg: '#5a3a2c', bg: '#fff3dc' }); });
  for (const s of [292, 300, 338]) { const [q, r] = beside(road, s, 10.2); S.barrel(k, q, { scale: 0.42, rot: r }); }
}
