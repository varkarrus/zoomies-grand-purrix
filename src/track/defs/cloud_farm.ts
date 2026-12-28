// The bean farm: one hill that looks out of the sea of clouds, rows of beans, a farmer who has just made the deal of his life, and what came of it.
import { smooth } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import type { Pipe } from '../feats.ts';
import * as G from '../geo.ts';
import { C, flat, lamp, shine } from './cloud_look.ts';
import { pilot } from './cloud_planes.ts';
import * as P from './cloud_plan.ts';
import { cumulus, lane, type Puff } from './cloud_puffs.ts';
import { rotQuat } from '../kit.ts';

const Y = P.FARM, { TRUNK: T, CROWN, COIL } = P;
/** The middle of the hill and how far it is flat. */
const HILL = { x: 214, z: 252, r: 76 };
const ground = (x: number, z: number): number => { const dx = (x - HILL.x) / 1.06, dz = z - HILL.z, a = Math.atan2(dx, dz), d = Math.hypot(dx, dz) - (HILL.r + 6 * Math.sin(a * 3 + 1) + 4 * Math.sin(a * 5)); return Y - 0.05 - (d > 0 ? 34 * (1 - 1 / (1 + (d / 26) ** 2)) : 0); };

/** One leaf, its stem at the origin, `l` long towards +z and `w` wide, a rib down the middle; `droop` = how far the tip hangs. u = -1 .. 1 across, v = units along, as on a road. */
export function blade(l: number, w: number, droop = 0.15, cup = 0.12): G.Shape {
  const s = G.shape(), n = 9, m = 6; for (let i = 0; i <= n; i++) { const t = i / n, half = (w / 2) * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)) ** 0.62 * (1 - 0.25 * t) * (i === n ? 0.02 : 1); for (let j = 0; j <= m; j++) { const u = (j / m) * 2 - 1; G.vert(s, -u * half, l * (0.10 * Math.sin(t * 2.6) - droop * t * t) + Math.abs(u) * half * cup * 2, t * l, u * 0.25, 1, droop * t, u, t * l); if (i && j) { const a = (i - 1) * (m + 1) + j - 1, b = i * (m + 1) + j - 1; s.i.push(a, a + 1, b + 1, a, b + 1, b); } } } return s;
}
/** A curl at the end of a shoot: the beans use them to hold on to the sky. */
export function curl(k: TrackKit, at: V3, yaw: number, r: number, turns = 2.2): void { k.group({ at, rot: yaw }, () => k.tube(Array.from({ length: 26 }, (_, i): V3 => { const u = i / 25, a = u * turns * Math.PI * 2, R = r * (1 - u * 0.78); return [r * 0.35 * u, r + 0.4 - Math.cos(a) * R + u * r * 0.2, Math.sin(a) * R + u * r * 0.4]; }), (u) => r * 0.13 * (1 - u * 0.6), { mat: 'vine', tint: '#c2dfd0', solid: false, sides: 6 })); }

function props(k: TrackKit): void {
  k.prop('leaf', () => k.add(blade(6, 5), { mat: 'leaf', tint: '#dcefdc', solid: false })); k.prop('pod', () => { k.lathe([[0.02, 0], [0.34, 0.4], [0.42, 1.2], [0.36, 2], [0.42, 2.8], [0.3, 3.7], [0.02, 4.2]], flat('#8fe06a', [0, -4.2, 0], { sides: 9, solid: false })); });
  k.prop('beans', () => { // a pole with a bean on it, one of a hundred
    k.cyl(0.13, 4.4, flat(C.wood, [0, 0, 0], { sides: 5 })); k.tube(Array.from({ length: 14 }, (_, i): V3 => { const a = i * 1.15; return [Math.sin(a) * 0.34, i * 0.33, Math.cos(a) * 0.34]; }), 0.13, { mat: 'vine', tint: '#c2dfd0', solid: false, sides: 5 });
    for (let i = 0; i < 6; i++) k.add(blade(1.5, 1.3), { mat: 'leaf', tint: '#dcefdc', at: [0, 0.7 + i * 0.62, 0], rot: [-12, i * 137, 0], solid: false }); for (let i = 0; i < 3; i++) k.lathe([[0.01, 0], [0.13, 0.2], [0.15, 0.7], [0.01, 1.2]], flat('#a5ec7c', [Math.sin(i * 2.1) * 0.6, 1.1 + i * 0.8, Math.cos(i * 2.1) * 0.6], { sides: 6, solid: false }));
  });
  k.prop('fence', () => { for (const x of [-2, 0, 2]) { k.box(0.4, 1.7, 0.3, flat(C.white, [x, 0, 0])); k.cone(0.3, 0.4, flat(C.white, [x, 1.7, 0], { sides: 4, rot: 45, solid: false })); } for (const y of [0.5, 1.2]) k.box(4.4, 0.26, 0.18, flat(C.white, [0, y, -0.1], { solid: false })); });
  k.prop('bale', () => { k.cyl(1.7, 2.4, { mat: 'rope', tint: C.straw, rot: [90, 0, 0], at: [0, 1.7, -1.2], sides: 18, solid: true }); });
  k.prop('daisy', () => { k.cyl(0.05, 0.9, flat(C.green, [0, 0, 0], { sides: 4, solid: false })); k.ball(0.17, flat(C.sun, [0, 0.95, 0.05], { solid: false, seg: 6 })); for (let i = 0; i < 6; i++) k.box(0.16, 0.42, 0.05, flat(C.white, [0, 0.95, 0], { rot: [0, 0, i * 60], solid: false })); });
}

/** The way on the vine, worn pale by many paws: `way` = where it runs, in degrees round the vine. Without it nobody would know that one may run round the outside. */
export function worn(k: TrackKit, vine: Pipe, way: (s: number) => number, from: number, to: number): void {
  const s = G.shape(), m = 8 /* as round as the vine itself, or green shows through it from afar */; let row = 0; for (let q = from; q <= to; q += 1.5, row++) for (let j = 0; j <= m; j++) { const u = (j / m) * 2 - 1, a = vine.at(q, way(q) - u * 27, 0.12); G.vert(s, a.at[0], a.at[1], a.at[2], a.up[0], a.up[1], a.up[2], u, q); if (row && j) { const x = (row - 1) * (m + 1) + j - 1, y = row * (m + 1) + j - 1; s.i.push(x, y + 1, x + 1, x, y, y + 1); } }
  k.add(s, { mat: 'worn', solid: false });
}
/** Leaves, pods and curls round the vine; the side on which one runs (`way`, in degrees round it) stays free. `down` = for whoever comes from above: the signs hang the other way about. */
export function shoots(k: TrackKit, vine: Pipe, way: (s: number) => number, down = false): void {
  for (let s = 8; s < vine.length - 26; s += 5.5) { const i = Math.round(s / 5.5), d = way(s) + (i % 2 ? 105 : -105) + k.rng.range(-14, 14), q = vine.at(s, d, -0.3); k.place('leaf', { at: q.at, rot: [q.rot[0] - 38, q.rot[1] + (i % 2 ? 60 : -60), q.rot[2]], scale: k.rng.range(0.75, 1.35), solid: false }); if (i % 4 === 1) { const b = vine.at(s + 2, way(s) + 180, 0); k.place('pod', { at: b.at, scale: k.rng.range(0.9, 1.5), solid: false }); } }
  // tendrils that reach over the way and hold on to each other. Up here there is nothing but sky, and something has to say how far one has come
  [[62, 1], [108, -1], [152, 1]].forEach(([s, q], n) => {
    const over = (a: number): V3 => vine.at(s + a * 0.05 * q, way(s) + a, 13 * Math.cos(a * Math.PI / 180 * 0.86) ** 0.7).at; k.tube(Array.from({ length: 19 }, (_, i) => over(-96 + i * 10.6)), (u) => 0.95 - 0.45 * (q > 0 ? u : 1 - u), { mat: 'vine', tint: '#c2dfd0', solid: false, sides: 8 });
    for (const a of [-66, -34, 26, 58]) { const b = over(a), f = vine.at(s, way(s) + a); k.place('leaf', { at: b, rot: [f.rot[0] - 20, f.rot[1] + a * 1.4, f.rot[2]], scale: 0.8, solid: false }); k.place('pod', { at: over(a + 9), scale: 0.8, solid: false }); }
    const m = vine.at(s, way(s), 11.2), text = (down ? ['BEANS BELOW', 'STILL HALFWAY', 'GOOD NIGHT,\nLADYBIRDS'] : ['THIS WAY UP', 'HALFWAY.\nDO NOT LOOK DOWN', 'YOU LOOKED DOWN'])[n]; k.group({ at: m.at, rot: m.rot }, () => { k.sign({ at: [0, -0.9, 0], rot: down ? 0 : 180, size: [8.4, 2.8], fg: C.ink, bg: C.paper, border: C.leaf, shape: 'round', text, font: 'hand' }); for (const x of [-3, 3]) k.cyl(0.08, 2, flat(C.wood, [x, 0.3, 0], { sides: 4, solid: false })); });
  });
  ladybirds(k, vine, way); for (const s of [30, 74, 118, 160, 200]) { const q = vine.at(Math.min(vine.length - 30, s), way(s) + 140, 0); curl(k, q.at, k.rng.range(0, 360), k.rng.range(1.8, 3)); }
}

/** Two who climb the beanstalk as well, on foot, along the edge of the way. They set out yesterday. */
function ladybirds(k: TrackKit, vine: Pipe, way: (s: number) => number): void {
  [[48, 46, 0.9], [128, -48, 0.75]].forEach(([s0, side, size], n) => k.mover(`ladybird ${n}`, { solid: false, motion: (t, p, q) => { const s = s0 + ((t * 1.1 + n * 9) % 34), f = vine.at(s, way(s) + side + 5 * Math.sin(t * 0.7 + n), 0.05); p.set(...f.at); rotQuat(f.rot, q); }, build: () => {
    const r = 1.9 * size; k.ball(r, shine(C.red, [0, r * 0.5, 0], { scale: [0.95, 0.8, 1.1], seg: 18 })); k.ball(r * 0.55, flat(C.ink, [0, r * 0.55, r * 0.98], { seg: 12 })); k.box(0.12, 0.1, r * 1.7, flat(C.ink, [0, r * 1.25, -0.1], { solid: false }));
    for (const q of [-1, 1]) { for (const [x, y, z, w] of [[0.5, 1.12, 0.4, 0.24], [0.62, 0.98, -0.35, 0.28], [0.3, 1.1, -0.72, 0.18]]) k.ball(r * w, flat(C.ink, [q * r * x, r * y, r * z], { scale: [1, 0.5, 1], seg: 8 })); k.ball(r * 0.2, flat(C.white, [q * r * 0.24, r * 0.8, r * 1.38], { seg: 9 })); k.ball(r * 0.1, flat(C.ink, [q * r * 0.26, r * 0.82, r * 1.55], { seg: 6 })); k.tube([[q * r * 0.2, r * 0.95, r * 1.2], [q * r * 0.4, r * 1.5, r * 1.5]], 0.07, flat(C.ink, [0, 0, 0], { sides: 4 })); for (const z of [-0.5, 0.1, 0.65]) k.tube([[q * r * 0.7, r * 0.4, r * z], [q * r * 1.25, 0, r * z * 1.1]], 0.12, flat(C.ink, [0, 0, 0], { sides: 4 })); }
    k.box(r * 0.75, r * 0.8, r * 0.5, flat(C.sun, [0, r * 1.22, -r * 0.35], { round: 0.12 })); // a rucksack: it is a long way
  } }));
}

/** `night`: he has gone to sleep over his beans, the signs look at whoever comes from the stalk, the stalk is bare for whoever slides down it, and nothing grows on `paths`. */
export function farm(k: TrackKit, night = false, paths: V3[][] = []): void {
  props(k); const R = k.rng; embank(k, night); k.terrain(HILL.x - 156, HILL.z - 156, HILL.x + 156, HILL.z + 156, 5.2, ground, { mat: 'meadow' });
  // where the hill goes under
  const l: Puff[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, d = HILL.r + R.range(24, 40), r = R.range(9, 17); l.push([HILL.x + Math.sin(a) * d * 1.06, -5 + R.range(-4, 1), HILL.z + Math.cos(a) * d, r], [HILL.x + Math.sin(a + 0.1) * (d + 12) * 1.06, -6, HILL.z + Math.cos(a + 0.1) * (d + 12), r * 0.8]); } k.add(cumulus(l, { fine: 0.24 }), { mat: 'cloud', solid: false });
  lane(k, [...P.ROWS, { ...P.from(P.ROOT, 5), w: 6 }].map((q) => ({ ...q, y: Y + 0.14 })), { mat: 'soil', thick: 0 });
  // the pot at the end of the rainbow. It is a pot. Beans grow well in it
  { const c = P.at(P.POT, 0, 21, Y); /* well away from the bend: the fast ones that come off it too wide used to get stuck behind it */ k.lathe([[0.1, 0], [2.6, 0], [4.2, 1.6], [4.4, 3.4], [3.5, 4.8], [3.9, 5.5], [3.3, 5.5], [3, 4.8], [0.1, 4.6]], { mat: 'flat', tint: '#4b4a72', at: c, sides: 22 }); k.torus(3.8, 0.35, shine(C.gold, [c[0], c[1] + 5, c[2]], { solid: false, seg: 24, sides: 7 })); k.add(cumulus([[0, 0, 0, 2.4], [1.4, 0.2, 0.6, 1.4], [-1.2, 0.3, -0.8, 1.6], [0.2, 0.9, -0.3, 1.5]]), { mat: 'coins', at: [c[0], c[1] + 4.4, c[2]], solid: false }); for (let i = 0; i < 5; i++) k.ball(0.35, shine(C.gold, [c[0] + R.range(-5, 5), Y + 0.12, c[2] + R.range(-5, 5)], { scale: [1, 0.25, 1], solid: false, seg: 8 })); k.sign({ at: [c[0] + 1.6, Y + 2.9, c[2] - 4.4], rot: 160, size: [5, 2], fg: C.ink, bg: C.paper, border: C.gold, shape: 'round', text: 'POT, 1. RAINBOW\nNOT INCLUDED', font: 'hand' }); }
  const onPath = (x: number, z: number): boolean => [P.PATH, ...paths].some((path) => path.some((p, i) => { const o = path[Math.max(0, i - 1)], dx = p[0] - o[0], dz = p[2] - o[2], u = Math.max(0, Math.min(1, ((x - o[0]) * dx + (z - o[2]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - o[0] - dx * u, z - o[2] - dz * u) < 5.6; })); // nobody plants beans on a path
  // rows of beans on both sides of the way, more of them on the slope behind
  for (const side of [-1, 1]) for (let f = 1; f < 40; f += 3.4) for (const d of side < 0 ? [9.2, 12.6, 16] : [9.2, 12.6]) { const q = P.at(P.POT, f + R.range(-0.4, 0.4), side * d, Y); if (Math.hypot(q[0] - T.x, q[2] - T.z) < 40 && side < 0 && f > 24) continue; if (onPath(q[0], q[2])) continue; if (side < 0 && f < 34) continue; if (side > 0 && f < 17) continue; k.place('beans', { at: q, rot: R.range(0, 360), scale: R.range(0.9, 1.25), solid: false }); }
  for (let i = 0; i < 26; i++) { const a = R.range(0, 6.28), d = R.range(40, 70), x = HILL.x + Math.sin(a) * d, z = HILL.z + Math.cos(a) * d; if (Math.hypot(x - T.x, z - T.z) < 42 || (z < 262 && x > 188)) continue; k.place('beans', { at: [x, ground(x, z), z], rot: R.range(0, 360), scale: R.range(0.9, 1.3), solid: false }); }
  for (let i = 0; i < 90; i++) { const a = R.range(0, 6.28), d = R.range(6, 82), x = HILL.x + Math.sin(a) * d, z = HILL.z + Math.cos(a) * d; if (onPath(x, z) || [...P.RAINBOW, ...P.ROWS].some((q) => Math.hypot(q.x - x, q.z - z) < q.w + 2.5)) continue; k.place('daisy', { at: [x, ground(x, z), z], rot: R.range(0, 360), scale: R.range(0.8, 1.6), solid: false }); }
  // the house, the shed that has become too large, and the sign that says why
  k.group({ at: [272, Y, 214], rot: -52 }, () => {
    k.box(16, 8, 12, { mat: 'flat', tint: '#fff3e2', surf: 'slick' }); k.prism(19, 7, 14.4, { mat: 'roof', tint: C.brick, at: [0, 7.8, 0], surf: 'slick' }); k.box(2, 5, 2, { mat: 'flat', tint: C.brick, at: [5, 11, 1], solid: false }); k.box(3, 5, 0.4, flat(C.leaf, [0, 0, 6.05], { solid: false })); k.ball(0.25, shine(C.gold, [0.9, 2.4, 6.4], { solid: false, seg: 8 })); for (const x of [-5, 5]) { k.box(3.4, 3, 0.3, flat(C.white, [x, 2.8, 6], { solid: false })); k.box(2.8, 2.4, 0.4, flat('#8fc8f0', [x, 3.1, 6.02], { solid: false })); k.box(3.8, 0.7, 1.2, flat(C.wood, [x, 2.1, 6.4], { solid: false })); for (let i = 0; i < 4; i++) k.ball(0.45, flat([C.rose, C.sun, C.pink, C.orange][i], [x - 1.3 + i * 0.87, 3, 6.6], { solid: false, seg: 7 })); }
    k.sign({ at: [0, 6.7, 6.12], size: [6, 1.3], fg: C.cream, bg: C.bark, text: 'HAS BEANS', font: 'hand' });
  });
  k.group({ at: [257, Y, 197], rot: -30 }, () => { k.box(9, 5.6, 7, { mat: 'deck', tint: '#f0a59a', surf: 'slick' }); k.prism(10.6, 3.6, 8.4, { mat: 'roof', tint: C.sky, at: [0, 5.5, 0], solid: false }); k.box(4.6, 4.4, 0.3, flat('#4a3a55', [0, 0, 3.5], { solid: false })); k.torus(0.7, 0.12, shine(C.gold, [3.4, 2.8, 3.7], { rot: [90, 0, 0], solid: false, seg: 14, sides: 5 })); k.sign({ at: [0, 4.95, 3.62], size: [4.4, 1], fg: C.cream, bg: C.bark, text: 'COW', font: 'hand' }); });
  k.group({ at: night ? P.at(P.POT, -6, 14, Y) : P.at(P.POT, 9.5, 13, Y), rot: night ? 255 : 105 }, () => { for (const x of [-2.6, 2.6]) k.box(0.4, 5, 0.4, flat(C.wood, [x, 0, 0])); k.sign({ at: [0, 3.9, 0.3], size: [7.4, 3.6], fg: C.red, bg: C.paper, border: C.wood, text: 'SOLD: 1 COW\nBOUGHT: 5 BEANS', font: 'hand' }); });
  // he keeps away birds and, to be honest, visitors: he is stuffed with straw and shaped like a dog
  k.group({ at: P.at(P.POT, 45, -14.5, Y), rot: night ? -50 : 40 }, () => { k.cyl(0.2, 5, flat(C.wood, [0, 0, 0], { sides: 6 })); k.box(5, 0.3, 0.3, flat(C.wood, [0, 3.5, 0], { solid: false })); k.box(2, 2.6, 1.2, { mat: 'cloth', tint: C.red, at: [0, 1.7, 0], solid: false, round: 0.4 }); k.ball(1.15, { mat: 'rope', tint: C.straw, at: [0, 5.3, 0], solid: false, seg: 14 }); k.ball(0.6, { mat: 'rope', tint: C.straw, at: [0, 5, 1], solid: false, seg: 10 }); k.ball(0.22, flat(C.ink, [0, 5.2, 1.55], { solid: false, seg: 8 })); for (const q of [-1, 1]) { k.ball(0.5, { mat: 'flat', tint: C.bark, at: [q * 1.1, 5.1, 0], scale: [0.5, 1.5, 0.8], solid: false, seg: 8 }); k.ball(0.17, flat(C.ink, [q * 0.42, 5.6, 0.98], { solid: false, seg: 6 })); k.box(0.7, 0.7, 0.4, { mat: 'rope', tint: C.straw, at: [q * 2.6, 3.3, 0], solid: false }); } k.cone(1.5, 1.4, { mat: 'rope', tint: C.straw, at: [0, 6.1, 0], solid: false, sides: 12 }); k.sign({ at: [0, 1.1, 0.75], size: [2.4, 0.9], fg: C.ink, bg: C.paper, text: 'WOOF', font: 'hand' }); });
  k.star('farmer', { ...pilot('patches', C.red, 'scarf') }, { at: [262.5, Y + 0.05, 224], rot: 215, act: night ? 'sleep' : 'wave', scale: 1.9, mood: night ? 'sleepy' : 'smug' });
  for (const [x, z, r] of [[288, 222, 40], [252, 188, 10], [181, 210, 70], [176, 204, 20], [284, 204, 100]]) k.place('bale', { at: [x, ground(x, z), z], rot: r }); for (const [x0, z0, r, n] of [[196, 164, 10, 7]]) for (let i = 0; i < n; i++) k.place('fence', { at: [x0 + Math.cos(r * Math.PI / 180) * 4.4 * i, Y, z0 - Math.sin(r * Math.PI / 180) * 4.4 * i], rot: r, solid: false });
  // where the parcels come down: a bed for them, and a sign for whoever is in a hurry
  { const F = P.DROP.field; k.cyl(9, 0.06, { mat: 'flat', tint: C.white, at: [F.x, Y + 0.02, F.z], sides: 32 }); k.cyl(6.6, 0.07, { mat: 'flat', tint: C.red, at: [F.x, Y + 0.03, F.z], sides: 32 }); k.cyl(3.4, 0.08, { mat: 'flat', tint: C.white, at: [F.x, Y + 0.04, F.z], sides: 28 }); for (const [x, z, s] of night ? [[12, 8, 1.4], [15, 9, 1], [11, 12, 1.1]] : [[-13, 4, 1.4], [-12, 1, 1], [-14, 8, 1.1]]) k.box(3 * s, 2.6 * s, 3 * s, { mat: 'kraft', at: [F.x + x, Y, F.z + z], rot: x * 7 }); k.sign({ at: [F.x + 16, Y + 2.6, F.z - 7], rot: -40, size: [6, 2.2], fg: C.ink, bg: C.paper, border: C.red, text: night ? 'THIS WAY UP\n(AT LAST)' : 'THIS WAY UP\n(TOO LATE)', font: 'hand' }); }
  stalk(k, night);
}

/** Grass up to the edges of the rainbow where it comes down: it lies aslant there, and nobody shall run into the hollow under it. */
function embank(k: TrackKit, up: boolean): void { // `up` = one runs up it, and comes to the first bend with all the speed of the vine
  const F = k.curve(P.RAINBOW.slice(-8).map((q) => ({ p: P.p3(q), w: q.w, bank: q.bank })), { step: 3 }).frames;
  for (const side of [-1, 1]) { const s = G.shape(); F.forEach((f, i) => { const e = f.pos.clone().addScaledVector(f.right, side * f.w).addScaledVector(f.up, -0.45), h = Math.max(0.1, e.y - Y), d = Math.hypot(f.right.x, f.right.z), x = (f.right.x / d) * side, z = (f.right.z / d) * side, w = h * 1.7 + 0.6, m = Math.hypot(w, h); for (const [q, y] of [[-0.4, e.y], [w, Y - 0.2]] as const) G.vert(s, e.x + x * q, y, e.z + z * q, (x * h) / m, w / m, (z * h) / m, q, i); if (i) { const a = i * 2 - 2, b = i * 2; if (side > 0) s.i.push(a, a + 1, b + 1, a, b + 1, b); else s.i.push(a, b + 1, a + 1, a, b, b + 1); } }); k.add(s, { mat: 'meadow' }); }
  // clouds lie along the outside of both bends, and along the inside of the first: the fast ones fly over the brows here, and without something to lean on they landed on the grass below
  const edge: Puff[] = []; for (const [side, i0, i1, size] of [[1, 4, up ? P.RAINBOW.length - 2 : 27, 1], [-1, 5, up ? P.RAINBOW.length - 3 : 17, 0.8]]) { const hem: { p: V3 }[] = []; P.RAINBOW.slice(i0, i1).forEach((q, i) => {
    const y = q.y + side * q.w * Math.sin(q.bank! * Math.PI / 180), tip = size * (Math.min(i, i1 - i0 - 1 - i) < 2 ? 0.6 : 1); hem.push(...(i ? [0] : [-3.5, 0]).concat(i === i1 - i0 - 1 ? [3.5] : []).map((f) => ({ p: P.at(q, f, side * (q.w + 0.1), y) })));
    for (const f of [-1.6, 1.6]) { const r = k.rng.range(1.9, 2.7) * tip; edge.push([...P.at(q, f, side * (q.w + r * 0.75), y + r * 0.25), r]); }
  }); for (const [y0, y1] of [[-2, 7], [7, -2]]) k.sweep(hem, [[0, y0], [0, y1]], { mat: '', only: 'collision', surf: 'slick', straight: true }); } // one sheet: a row of boxes had seams, and every twentieth cat that leant on it ran on inside
  k.add(cumulus(edge), { mat: 'cloud', solid: false });
  // the hollow under the higher part is full of cloud, and whoever falls off the bend and runs into it is brought back up: there is no other way out of there
  const puffs: Puff[] = [], R = k.rng;
  for (const q of P.RAINBOW.slice(-14)) { const h = q.y - Y; if (h < 4 /* there the lower edge of the road is close to the ground */ || h > 9) continue; k.blocker(q.w * 1.6, 1, 6.4, { at: [q.x, Y - 0.6, q.z], rot: q.yaw, surf: 'kill' }); if (h > 5) for (const side of [-0.8, -0.3, 0.3, 0.8]) puffs.push([...P.at(q, R.range(-2, 2), side * q.w, Y + h * 0.3), Math.min(h * 0.52, 4) * R.range(0.8, 1)]); }
  k.add(cumulus(puffs, { floor: Y - 0.2 }), { mat: 'cloud', solid: false });
}

/** The stalk itself, the strip one may scratch, the leaves on top. */
function stalk(k: TrackKit, bare: boolean): void {
  const up = COIL.up; k.cyl(8.6, up, { mat: 'vine', at: [T.x, Y, T.z], r2: 7.2, sides: 24 }); const face = { ...T, yaw: P.PAWS };
  for (let j = 0; j < 4; j++) { const pts: V3[] = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = P.PAWS * Math.PI / 180 + (j + 0.5) * Math.PI / 2 + u * 5.2, r = 7.6 - u * 1.4 + (u < 0.14 ? (0.14 - u) * 60 : 0); const deg = ((a * 180 / Math.PI - P.PAWS) % 360 + 540) % 360 - 180; pts.push([T.x + Math.sin(a) * (r - (Math.abs(deg) < 40 ? 1.6 : 0)), Y - 1 + u * (up - 0.6), T.z + Math.cos(a) * (r - (Math.abs(deg) < 40 ? 1.6 : 0))]); } k.tube(pts, (u) => 2.5 - u * 0.9, { mat: 'vine', tint: '#c2dfd0', solid: false, sides: 10 }); }
  // rope, wound tight by somebody who expected cats
  lane(k, P.PATH.map((p) => ({ x: p[0], y: Y + 0.05, z: p[2], w: 4.4 })), { mat: 'soil', thick: 0 }); k.box(13, up, 2.4, { mat: 'rope', tint: '#e2b87e', at: P.at(face, 8.8), rot: P.PAWS }); for (let y = 6; y < up; y += 9) k.torus(9.3, 0.5, { mat: 'rope', tint: '#e2b87e', at: [T.x, Y + y, T.z], solid: false, seg: 30, sides: 7 }); k.sign({ at: P.at(face, 10.15, 0, Y + 9), rot: P.PAWS, size: [6.4, 6.4], fg: '#7a4a22', icon: 'paw' }); k.sign({ at: P.at(face, 10.4, 9, Y + 4), rot: P.PAWS - 20, size: [6, 2.6], fg: C.ink, bg: C.paper, border: C.leaf, shape: 'round', text: 'STAIRS:\nSEE ABOVE', font: 'hand' });
  if (!bare) for (let i = 0; i < 15; i++) { const y = 8 + i * 3.6, a = i * 137.5; const off = ((a - P.PAWS) % 360 + 540) % 360 - 180; if (Math.abs(off) < 48) continue; k.place('leaf', { at: [T.x + Math.sin(a * Math.PI / 180) * 7.6, Y + y, T.z + Math.cos(a * Math.PI / 180) * 7.6], rot: [-18, a, 0], scale: 1.1 + (i % 3) * 0.3, solid: false }); }
  // the crown: one leaf for those who came round the outside, one for those who came straight up
  const top = Y + up, on = (p: V3, w: number): { x: number; y: number; z: number; w: number } => ({ x: p[0], y: p[1], z: p[2], w });
  /* its root lies round the vine like a collar and rises: whoever runs on the vine's flank used to end up under the leaf */ lane(k, [on(P.at(CROWN, -1, 0, top - 6.4), 7), on(P.at(CROWN, 5, 0, top - 3.4), 7.4), on(P.at(CROWN, 11, 0, top - 1), 7.2), on(P.at(CROWN, 16, 0, top), 7), on(P.at(CROWN, 28, 0, top), 8.6), on(P.at(CROWN, 38, 0, top + 0.35), 8), on(P.at(CROWN, P.LEAF, 0, top + 1.5), 6.6)], { mat: 'leaf', thick: 0.7, under: 'vine' });
  const upper = lane(k, [on([208, top, 279], 7), ...P.TOP.map((p, i) => on(p, [8, 11.5, 11.5, 9.6, 8][i]))], { mat: 'leaf', thick: 0.7, under: 'vine' }); k.cyl(8.4, 0.9, { mat: 'leaf', at: [T.x, top - 0.98, T.z], sides: 26 });
  // its far edge is rolled up: the rope spits the cats out straight across it, and the fast ones ran on into the sky
  if (!bare) k.add(G.sweep(upper.frames.filter((f) => f.s > 10 && f.s < 62), (f): [number, number][] => { const t = smooth(Math.min(f.s - 10, 62 - f.s) / 9), h = 1.8 * t, w = -f.w; return [[w - 0.1, -0.95], [w - 0.75, 0.35 * h - 0.6 * (1 - t)], [w - 0.45, h - 0.2], [w - 0.2, h - 0.2], [w - 0.3, 0.35 * h - 0.1], [w + 0.5, -0.22]]; }, { caps: true }), { mat: 'leaf', surf: 'slick' });
  for (const [f, s, y, r, z] of [[22, -13, -3, -150, 2.2], [40, -10, -4, -120, 1.7], [30, 12, -4, -70, 2], [12, 9, -5, -40, 1.6]] as const) k.place('leaf', { at: P.at(CROWN, f - 6, s * 0.4, top + y), rot: [-8, r, 0], scale: z, solid: false });
  curl(k, [T.x + 5, top, T.z + 7], 30, 3.4); curl(k, [T.x + 9, top, T.z + 2], 120, 2.4); k.star('sleeper', pilot('bean', C.sun, 'propeller'), { at: [T.x + 3.4, top, T.z + 5], rot: -110, act: 'sleep', scale: 1.7, mood: 'sleepy' }); k.sign({ at: [T.x + 1, top + 2.2, T.z + 8.2], rot: -140, size: [5, 2], fg: C.ink, bg: C.paper, border: C.leaf, shape: 'round', text: 'GIANT: UP.\nCOW: GONE.', font: 'hand' });
  // the night has left some drops on the edge of the leaf, and there is a sign for whoever has come this far
  for (const [f, s, r] of [[19, 6.2, 0.9], [21, -6.4, 1.2], [25.5, 7.8, 1.3], [27, -7.9, 0.7], [33.5, 7.9, 0.8], [35, -7.6, 1.4], [37.5, -7.6, 0.6], [40, 7.2, 1.1]] as const) { k.ball(r, shine('#bfeaff', P.at(CROWN, f, s, top + 0.25), { scale: [1, 0.72, 1], solid: false, seg: 14 })); k.ball(r * 0.24, flat(C.white, P.at(CROWN, f - r * 0.5, s + r * 0.2, top + 0.25 + r * 0.55), { solid: false, seg: 6 })); }
  { const q = P.from(CROWN, P.LEAF - 5, 9.2); k.tube([[q.x, top - 1.5, q.z], [q.x, top + 3, q.z]], 0.25, { mat: 'vine', solid: false, sides: 7 }); k.sign({ at: [q.x, top + 4.4, q.z], rot: q.yaw + 168, size: [6.6, 2.8], fg: C.ink, bg: C.paper, border: C.leaf, shape: 'round', text: 'LAST LEAF.\nBEYOND: SKY', font: 'hand' }); }
  k.ball(0.5, lamp(C.sun, P.at(CROWN, P.LEAF - 1, 8.6, top + 1.9), { seg: 8 })); k.ball(0.5, lamp(C.sun, P.at(CROWN, P.LEAF - 1, -8.6, top + 1.9), { seg: 8 }));
}
