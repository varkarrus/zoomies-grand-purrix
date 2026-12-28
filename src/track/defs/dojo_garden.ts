// Shadowpaw Keep, outdoors: the raked gravel court before the gate, the bamboo grove below the moon tower, the koi pond.
import type { V3 } from '../../core/types.ts';
import { Quaternion, Vector3 } from 'three';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { arc, polar } from './dojo_castle.ts';
import { EYE_PATH, TIPS } from './dojo_ways.ts';
import { bamboo, bambooKind, cherry, CREAM, ease, INK, kerb, lilyLeaf, mix, nobori, pine, RED, stoneLantern, STONES } from './dojo_kit.ts';
import { tri } from './dojo_roofs.ts';

type P2 = [number, number];
type Line = { p: V3; w: number; bank?: number }[];

// ------------------------------------------------------------------------------------------------------ lines

/** Slalom between the stems, from the landing under the moon tower to the pond. */
export const GROVE: Line = [[134, 0.6, -52, 9], [134, 0.6, -70, 9], [133.4, 0.6, -84, 8], [129.4, 0.8, -99, 7], [131.4, 1.2, -113, 7], [138.2, 1.2, -131, 7], [136.6, 0.8, -147, 7], [130, 0.5, -164, 7], [130.6, 0.3, -178, 7.5]].map(([x, y, z, w]) => ({ p: [x, y, z] as V3, w }));
export const BEND1: Line = arc(102, -191, 29, 0, -90, 5, 0.2).map((p) => ({ p, w: 7.8 }));
export const BRIDGE: Line = [[95, 0.5, -220], [83, 3.1, -220], [67, 5.4, -220], [51, 3.1, -220], [39, 0.5, -220]].map((p) => ({ p: p as V3, w: 7 }));
export const BEND2: Line = arc(30, -190, 30, -90, -180, 5, 0.15).map((p) => ({ p, w: 8 }));
export const COURT: Line = [[0, 0.15, -176], [0, 0.15, -150], [0, 0.15, -120], [0, 0.15, -75], [0, 0.15, -38], [0, 0.15, -21]].map((p) => ({ p: p as V3, w: 9 }));

export const POND = { x: 67, z: -190, rx: 41, rz: 48, y: -1.1 } as const;
const pondAt = (x: number, z: number): number => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) + 0.05 * Math.sin(Math.atan2(z - POND.z, x - POND.x) * 5);

/** Down off the roof of the left guard house: where the whisker road joins the grove. */
export const GARDEN: Line = [[94, 0.9, -34, 5], [104, 0.9, -45, 5], [113, 0.8, -57, 5], [121, 0.7, -72, 5], [127.4, 0.7, -88, 5], [130, 0.8, -102, 5]].map(([x, y, z, w]) => ({ p: [x, y, z] as V3, w }));

/** From the last gate of the slalom to the water's edge, where the first turtle sleeps. */
export const BANK: Line = [[130.4, 0.2, -170], [128, 0.22, -180], [122.6, 0.4, -189], [117.4, 0.5, -194], [114, 0.5, -196.6]].map((p) => ({ p: p as V3, w: 4.4 })); // starts underneath the main path: no ink line across it

let way: Road[] | null = null;
/** Height of the garden's ground. Hollow for the pond, level under the road. */
export function ground(k: TrackKit, x: number, z: number): number {
  way ??= [k.curve([...GROVE, ...BEND1, ...BRIDGE, ...BEND2, ...COURT.slice(0, 2)], { step: 5 }), k.curve(GARDEN, { step: 5 }), k.curve(BANK, { step: 4 })];
  let h = 1.6 + 1.5 * Math.sin(x * 0.047 + 1.3) * Math.cos(z * 0.039) + 0.8 * Math.sin(x * 0.11 + z * 0.083); if (x > 158) h += (x - 158) * 0.35; if (z < -240) h += (-240 - z) * 0.3;
  const q = pondAt(x, z); h = mix(-5, h, smooth(0.86, 1.12, q)); let d = 1e9, y = 0; for (const f of way.flatMap((r) => r.frames)) { const e = Math.hypot(f.pos.x - x, f.pos.z - z) - f.w; if (e < d) { d = e; y = f.pos.y; } }
  if (y < 1.5) h = mix(Math.min(h, y - 0.35), h, smooth(1.5, 11, d)); if (x < 44) h = mix(-0.4, h, smooth(38, 52, x)); return h;
}
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------------------------------------------ places

/** Raked gravel, a path of pale stone, and the castle's tongue: the carpet that rolls out of its mouth. */
export function court(k: TrackKit): void {
  k.box(80, 1, 258, { mat: 'raked', at: [0, -1, -127] });
  const path: Line = [...COURT, { p: [0, 0.15, -16], w: 9 }]; k.road(path, { mat: 'path', thick: 0.4, id: 0.61 }); kerb(k, path, 'kerb', 0.14, 0.8, [1]); // the left kerb is open where the way to the eye turns off
  for (const [a, b] of [[-176, -66], [-37, -16]]) kerb(k, [a, (a + b) / 2, b].map((z) => ({ p: [0, 0.15, z] as V3, w: 9 })), 'kerb', 0.14, 0.8, [-1]);
  kerb(k, k.curve(EYE_PATH(1), { step: 1 }).frames.filter((f, i) => i % 3 === 0 && f.pos.x - f.right.x * f.w > 9.6).map((f) => ({ p: f.pos.toArray() as V3, w: f.w })), 'kerb', 0.14, 0.7, [-1]);
  for (const [x, z, r] of STONES) { k.ball(r * 0.3, { mat: 'rock', at: [x, 0.1, z], squash: 0.75, seg: 9 }); if (r > 9) k.ball(r * 0.17, { mat: 'rock', at: [x + r * 0.33, 0.1, z + 1.5], squash: 0.7, seg: 8 }); }
  // steps with the tongue down the middle
  k.wedge(17, 4, 16, { mat: 'stone', at: [0, 0, -12] }); for (const s of [-1, 1]) k.stairs({ at: [s * 11, 0, -20], w: 5, rise: 4, run: 16, mat: 'path' }); k.box(27, 1, 5, { mat: 'boards', at: [0, 3, -2.2], only: 'collision' }); k.box(27, 1, 3.2, { mat: 'boards', at: [0, 3, -3.1], only: 'visual' }); // drawn up to the floor of the hall
  for (const s of [-1, 1]) k.group({ scale: [s, 1, 1] }, () => { const f = G.shape(), A: V3 = [13.4, 0, -20.4], B: V3 = [13.4, 4, -4.4], C: V3 = [21, 0, -4.4], D: V3 = [13.4, 4, 0.2], E: V3 = [21, 0, 0.2]; tri(f, A, B, C); tri(f, B, E, C); tri(f, B, D, E); k.add(f, { mat: 'stone', world: true }); }); // whoever drops off a whisker runs up here, back onto the tongue
  k.road([[0, 0.24, -38], [0, 0.24, -21.5], [0, 0.4, -20], [0, 4.06, -4], [0, 4.08, 3]].map((p) => ({ p: p as V3, w: 8 })), { mat: 'tongue', thick: 0.05, solid: false, straight: true, step: 1, id: 0.37 }); k.cyl(8, 0.24, { mat: 'tongue', at: [0, 0, -38], arc: 180, rot: 90, solid: false, sides: 20, id: 0.37 });
  for (const z of [-60, -104, -132, -160]) for (const s of [-1, 1]) stoneLantern(k, [s * 13.5, 0, z], s * 90, 1.2);
  for (const [x, z, r, s] of [[-29, -34, 20, 1.2], [-30, -88, 130, 1.1], [-28, -128, 250, 1.25], [33, -78, 60, 1.05], [-31, -176, 10, 1.3]]) pine(k, [x, 0, z], r, s); for (const [x, z, r] of [[-26, -70, 40], [31, -44, 200], [25, -153, 90], [-27, -156, 300]]) cherry(k, [x, 0, z], r, 1.15);
}

/** Bamboo as tall as houses. The road slaloms between the thickest stems. */
export function grove(k: TrackKit): void {
  k.terrain(38, -292, 206, 12, 5, (x, z) => ground(k, x, z), { mat: 'moss' }); k.road([...GROVE, ...BEND1, { p: [97, 0.3, -220], w: 7.4 }], { mat: 'earth', thick: 0.5, id: 0.61 }); for (const w of [GARDEN, BANK]) k.road(w, { mat: 'earth', thick: 0.5, id: 0.61 });
  k.cyl(7.4, 0.16, { mat: 'tatami', at: [133.6, 0.56, -82], sides: 28, id: 0.61 }); k.sign({ at: [133.6, 0.8, -82], rot: [-90, 180, 0], size: [9, 9], icon: 'paw', fg: RED }); // land here
  bambooKind(k); const path = [...k.curve([...GROVE, ...BEND1], { step: 3 }).frames, ...k.curve(GARDEN, { step: 3 }).frames, ...k.curve([{ p: [130, 0, -40], w: 5 }, ...TIPS.map((p) => ({ p, w: 5.4 })), { p: [94, 0, -171], w: 10 }], { step: 3 }).frames]; const r = k.rng;
  const free = (x: number, z: number): number => Math.min(...path.map((f) => Math.hypot(f.pos.x - x, f.pos.z - z) - f.w));
  for (let z = -46; z > -196; z -= 7.5) for (let x = 104; x < 172; x += 7) { const X = x + r.range(-2.6, 2.6), Z = z + r.range(-2.8, 2.8), d = free(X, Z); if (d < 3 || pondAt(X, Z) < 1.2 || (Z > -40 && Math.abs(X - 130) < 26)) continue; if (d > 26 && r.chance(0.5)) continue; const kind = r.int(0, 2), a = r.range(0, 360), s = r.range(0.8, 1.08); if (BANK.every(({ p }) => Math.hypot(p[0] - X, p[2] - Z) > 9)) bamboo(k, X, Z, ground(k, X, Z), kind, a, s); } // none in front of the turtle
  // the gates of the slalom: New Year's bamboo, three fat stems cut on the slant, right on the inside of every bend
  for (const [x, z, a] of [[121.2, -99, 180], [146.8, -132, 0], [121.6, -166, 180]]) k.group({ at: [x, 0, z], rot: a }, () => {
    for (const [dx, dz, h] of [[0.6, 0, 12.6], [-0.2, -3.5, 9.6], [-0.2, 3.4, 7.4]]) { k.cyl(1.75, h + 1, { mat: 'stem', at: [dx, -1, dz], sides: 12 }); const y = h; k.cyl(1.75, 0.01, { mat: 'cut', at: [dx, y + 1, dz], rot: [0, 0, 38], scale: [1.27, 1, 1], sides: 14, solid: false }); k.wedge(3.3, 2.7, 3.3, { mat: 'stem', at: [dx, y - 0.1, dz], rot: 90, solid: false }); for (const ry of [0.35, 0.72]) k.cyl(1.92, 0.5, { mat: 'stemRing', at: [dx, h * ry, dz], sides: 12, solid: false }); }
    k.cyl(4.4, 2.2, { mat: 'rope', at: [0, -0.2, 0], sides: 16, scale: [0.72, 1, 1.35] }); for (const q of [-3.6, 0, 3.6]) k.ball(1.9, { mat: 'needle', at: [-1.6, 2.2, q], squash: 0.6, seg: 8, solid: false });
  });
}

/** The yard below the whiskers and the kite string, at the foot of the castle, and the strip behind the moon tower: nothing leads out of them but a long walk, so whoever falls in there is fetched. The net lies on the moss, clear of the court, of the roads,
 *  and of the ground in front of the scratching wall under the end of the whiskers (x 49, z -16 to -7): there one is up again in three seconds. */
export function yard(k: TrackKit): void {
  const surf = { type: 'kill', oneWay: true } as const, road = [GARDEN, GROVE].flatMap((l) => k.curve(l, { step: 2 }).frames), s = G.heightfield(38, -292, 206, 12, 5, (x, z) => ground(k, x, z) + 0.2); // the very cells of the moss
  const net = (i: number): boolean => { const x = s.p[i * 3], z = s.p[i * 3 + 2]; return (x < 112 ? z > -80 && z < 4 : x > 145 && z > -92) && !claws(x, z) && road.every((f) => Math.hypot(f.pos.x - x, f.pos.z - z) > f.w + 10); }, claws = (x: number, z: number): boolean => x < 49 && z > -21 && z < -4;
  s.i = s.i.filter((_, n) => [0, 1, 2].every((q) => net(s.i[n - (n % 3) + q]))); k.add(s, { mat: '', only: 'collision', surf, world: true }); k.box(9, 0.2, 59, { mat: '', only: 'collision', surf, at: [34.5, 0, -50.5] });
}

/** Pond with an arched bridge. */
export function pond(k: TrackKit): void {
  k.box(96, 0.2, 112, { mat: 'water', at: [POND.x, POND.y - 0.2, POND.z] });
  const pts: Line = [{ p: [97.5, 0.25, -220], w: 7 }, ...BRIDGE, { p: [36.5, 0.2, -220], w: 7.4 }]; k.road(pts, { mat: 'hinoki', thick: 0.7, side: 'lacquerDark', curb: 'lacquer', curbH: 0.35, curbW: 0.6 });
  const path = k.curve(pts, { step: 1 }); for (const s of [-1, 1]) { const rail: V3[] = []; for (let i = 0; i <= 10; i++) { const f = path.at((path.length * i) / 10), p: V3 = [f.pos.x, f.pos.y, f.pos.z + s * 7.5]; k.cyl(0.42, 3, { mat: 'lacquer', at: p, sides: 8 }); if (i % 5 === 0) k.lathe([[0.6, 0], [0.62, 0.3], [0.35, 0.5], [0.6, 0.9], [0.3, 1.5], [0, 1.9]], { mat: 'gold', at: [p[0], p[1] + 3, p[2]], sides: 10, solid: false }); rail.push([p[0], p[1] + 2.4, p[2]]); } k.tube(rail, 0.3, { mat: 'lacquer', sides: 6, step: 2 }); k.blocker(60, 3, 0.4, { at: [67, 3.2, -220 + s * 7.7] }); }
  k.sweep(path.frames.filter((_, i) => i % 3 === 0).map((f) => ({ p: f.pos.toArray() as V3 })), (f) => { const b = -f.pos.y - 1.7; return [[6.7, -0.6], [7.3, -0.6], [7.3, b], [6.7, b], [6.7, -0.6]]; }, { mat: 'stone', surf: 'slick', smooth: false, step: 3 }); // nobody runs under it from the shore side
  k.road([{ p: [37.6, 0.15, -220] as V3, w: 8 }, ...BEND2, COURT[0]], { mat: 'path', thick: 0.45, curb: 'kerb', curbH: 0.14, curbW: 0.8, id: 0.61 });
  // a tunnel of vermilion gates round the bend before the bridge
  k.prop('senbon', () => { for (const s of [-1, 1]) { k.cyl(0.75, 12.4, { mat: 'lacquer', at: [s * 9.6, 0, 0], sides: 10 }); k.cyl(1.05, 1.3, { mat: 'black', at: [s * 9.6, -0.3, 0], sides: 10 }); } k.box(23.4, 1.2, 1, { mat: 'lacquer', at: [0, 12.2, 0], solid: false }); k.box(24.6, 0.6, 1.5, { mat: 'black', at: [0, 13.4, 0], solid: false }); k.box(20, 0.8, 0.7, { mat: 'lacquer', at: [0, 9.8, 0], solid: false }); });
  for (let i = 0; i < 9; i++) { const a = -22 - i * 9.4, [x, , z] = arc(102, -191, 29, a, a, 1)[0]; k.place('senbon', { at: [x, ground(k, x, z) - 0.1, z], rot: a < -90 ? 90 : -a, scale: 1 + 0.03 * (i % 3) }); }
  // rails between its outer posts, from the grove right up to the bridge: whoever runs wide slides along them, and over the bridge
  const outer = [...([[-3, 12.6], [-11, 10.2], [-20, 8.7], [-32, 8.6], [-44, 8.6], [-56, 8.6], [-68, 8.5], [-79, 8.2], [-90, 7.8]] as const).map(([a, o]) => polar(102, -191, 29 + o, a, 0.2)), [97.6, 0.25, -227.7] as V3], post = (p: V3) => { k.cyl(0.42, 3, { mat: 'lacquer', at: p, sides: 8, solid: false }); };
  for (const h of [1.2, 2.5]) k.tube(outer.map(([x, y, z]): V3 => [x, y + h, z]), 0.3, { mat: 'lacquer', sides: 6, step: 2.5, solid: false }); outer.slice(0, 3).forEach(post);
  k.sweep(outer.map((p) => ({ p })), [[-0.25, 3], [0.25, 3], [0.25, -0.8], [-0.25, -0.8], [-0.25, 3]], { mat: 'lacquer', only: 'collision', surf: 'slick', smooth: false, step: 3 });
  // leaves of the giant water lily, and lotus: only the biggest carry a cat. Four of them lie beside the bridge, for those who run wide in the bend before it
  k.prop('lily', () => lilyLeaf(k, 1.2));
  for (const [x, z, a] of [[85, -231.8, 150], [73.8, -232.8, 20], [62.6, -232.6, 250], [51.4, -231.6, 100]]) { k.place('lily', { at: [x, -0.6, z], rot: a, scale: 0.75 }); k.cyl(6.2, 1.2, { mat: 'lily', only: 'collision', surf: 'soft', at: [x, -1.8, z], sides: 18 }); } k.box(46, 1.2, 5.8, { mat: 'lily', only: 'collision', surf: 'soft', at: [68.2, -1.8, -229.8] });
  k.prop('lotus', () => { for (const [n, r, y, tilt, h] of [[8, 1.05, 0.5, 58, 1.15], [7, 0.62, 0.95, 32, 1.2], [4, 0.24, 1.2, 12, 1.05]]) for (let i = 0; i < n; i++) { const a = ((i + (n % 2) * 0.5) / n) * Math.PI * 2; k.group({ at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: (a * 180) / Math.PI }, () => { k.ball(1, { mat: n === 4 ? 'lotusIn' : 'lotus', scale: [0.46, h, 0.14], rot: [tilt, 0, 0], seg: 8, solid: false }); }); } });
  for (const [x, z, s, a] of [[45.6, -211.4, 0.26, 40], [66.6, -211, 0.22, 170], [48, -190.4, 0.3, 100], [53.6, -186.6, 0.2, 250], [44, -183, 0.36, 20], [52, -176, 0.27, 310], [60.6, -171, 0.4, 120], [70, -165, 0.25, 60], [47.4, -167, 0.3, 200], [79, -160, 0.33, 330], [104.6, -206, 0.26, 80], [103, -198.6, 0.2, 10], [78.4, -211.4, 0.28, 220]]) k.place('lily', { at: [x, POND.y + 0.2, z], rot: a, scale: s });
  for (const [x, z, s] of [[50, -211.8, 1.1], [48.4, -186.8, 1.3], [57, -174.4, 1.5], [65, -167.4, 1.1], [104, -202.4, 1], [68.4, -238, 1.3], [43.6, -179.6, 1]]) k.place('lotus', { at: [x, POND.y + 0.1, z], rot: x * 40, scale: s });
  for (const [x, z, w, h] of [[106, -180, 7, 3], [30, -164, 6, 3], [36, -236, 7, 3.4], [97, -241, 8, 3.6], [64, -147, 6, 2.6]]) k.ball(w * 0.6, { mat: 'rock', at: [x, 0, z], squash: h / w, seg: 9 });
}

/** NEMURI. A stone cat the size of a house has been asleep in this garden for four hundred years; moss grows on its back. It breathes. On the final lap it opens one eye. */
export function sleeper(k: TrackKit): void {
  const x0 = 62, z0 = -64, yaw = -143, at: V3 = [x0, Math.min(...[[0, 0], [-14, -14], [6, -20], [-22, 2], [14, 8]].map(([dx, dz]) => ground(k, x0 + dx, z0 + dz))) - 0.4, z0], blob = (c: V3, r: V3, mat = 'oldstone', seg = 22) => k.ball(1, { mat, at: c, scale: r, seg });
  const head: V3 = [-13, 8.8, 10.5], hr: V3 = [8.8, 7.3, 7.8], face = (x: number, y: number, out = 0.1): V3 => [head[0] + x, head[1] + y, head[2] + hr[2] * Math.sqrt(Math.max(0, 1 - (x / hr[0]) ** 2 - (y / hr[1]) ** 2)) + out];
  k.group({ at, rot: yaw }, () => {
    blob([15.5, 4, 5.4], [9.6, 8.6, 7.2]); blob(head, hr); for (const s of [-1, 1]) blob([head[0] + s * 2.4, 6.2, 17.4], [3, 2.3, 2], 'oldstone', 14); // haunch, head, cheeks
    for (const s of [-1, 1]) k.cone(3.4, 7, { mat: 'oldstone', at: [head[0] + s * 5.2, 13, 9.4], rot: [-6, 0, s * -17], scale: [1, 1, 0.55], sides: 10 });
    for (const x of [-18.6, -8.4]) blob([x, 1.4, 17.4], [3.2, 2.4, 4.6], 'oldstone', 14); blob([17, 1.3, 13.4], [5.4, 2.2, 2.9], 'oldstone', 14);
    k.tube([[22, 5, -4], [28, 3, 5], [25.4, 1.6, 15], [15, 1.4, 21], [5, 1.7, 21.6], [-2, 3, 20]], (t) => 2.7 - 0.6 * t, { mat: 'oldstone', sides: 12, step: 1.8 }); k.ball(2.15, { mat: 'oldstone', at: [-2, 3, 20], seg: 12 });
    k.deco(() => {
      const lid = (x: number) => k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = Math.PI * (1 + i / 8); return face(x + 1.9 * Math.cos(a), 1.7 + 1.35 * Math.sin(a), 0.05); }), 0.3, { mat: 'timber', sides: 6, step: 0.6 }); lid(-3.3); lid(3.3);
      k.ball(0.95, { mat: 'nose', at: face(0, -1.1, 1.1), squash: 0.7, seg: 10 }); for (const s of [-1, 1]) k.tube(Array.from({ length: 6 }, (_, i): V3 => { const a = Math.PI * (1 + i / 5); return [head[0] + s * 1.15 + 1.15 * Math.cos(a), 5.9 + 0.9 * Math.sin(a), 19.3]; }), 0.2, { mat: 'timber', sides: 5, step: 0.6 });
      k.ball(1, { mat: 'moss', at: [head[0], head[1] + 0.15, head[2] - 0.2], scale: [hr[0] + 0.1, hr[1] + 0.12, hr[2]], part: 0.2, seg: 18 }); k.ball(1, { mat: 'moss', at: [15.5, 4.15, 5.4], scale: [9.7, 8.7, 7.3], part: 0.22, seg: 18 });
    });
    pine(k, [18.6, 11.2, 4], 70, 0.42); // a seed that fell on its haunch when nobody was looking
  });
  // the flank goes up and down, with a sacred rope round it
  k.group({ at, rot: yaw }, () => { k.ball(1, { mat: 'oldstone', only: 'collision', at: [4, 5, -2], scale: [19, 12, 11], seg: 14 }); });
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), (yaw * Math.PI) / 180);
  k.mover('nemuri', { solid: false, motion: (t, p, q) => { p.set(at[0], at[1] + 0.45 * Math.sin(t * 1.05), at[2]); q.copy(turn); }, build: () => {
    blob([4, 5, -2], [19, 12, 11], 'oldstone', 30); blob([-8.5, 4.6, 4], [8.6, 8, 7.2]); k.ball(1, { mat: 'moss', at: [4, 5.1, -2], scale: [19.15, 12.2, 11.15], part: 0.3, seg: 28 });
    k.torus(11.9, 0.85, { mat: 'rope', at: [5, 5, -2], rot: [0, 0, 90], scale: [1.02, 1, 0.94], sides: 8, seg: 40 });
    for (const a of [20, 40, 60]) { const y = 5 + 12.6 * Math.sin((a * Math.PI) / 180), z = -2 + 12 * Math.cos((a * Math.PI) / 180); for (let i = 0; i < 3; i++) k.box(1.3, 1.5, 0.1, { mat: 'muzzle', at: [5 + 0.75 * i, y - 1.5 - i * 1.25, z + 1 + i * (0.2 + 0.0085 * a)], rot: [-0.35 * a, 0, 0] }); }
  } });
  k.mover('nemuriEye', { solid: false, motion: (_t, p, q, c) => { const e = ease(c.finalT * 0.5 - 0.5), f = -2.6 * (1 - e); p.set(at[0] + Math.sin((yaw * Math.PI) / 180) * f, at[1], at[2] + Math.cos((yaw * Math.PI) / 180) * f); q.copy(turn); }, build: () => {
    const e = face(3.3, 1.9, -0.75); k.group({ at: e, rot: [-6, 20, 0] }, () => { k.lathe([[2.3, 0], [2.15, 0.6], [1.6, 1.05], [0.8, 1.28], [0, 1.34]], { mat: 'lamp', rot: [90, 0, 0], sides: 20 }); k.ball(1, { mat: 'pupil', at: [0, 0, 1.12], scale: [0.55, 1.75, 0.34], seg: 12 }); });
  } });
  for (let i = 0; i < 3; i++) k.mover(`z${i}`, { solid: false, motion: (t, p, q, c) => { const f = (t * 0.17 + i / 3) % 1, w = c.finalT > 0.6 ? -400 : 0; p.set(at[0] - 6 + 9 * f + 1.2 * Math.sin(f * 9), at[1] + 12 + 15 * f + w, at[2] - 6 + 2 * f); q.copy(turn); }, build: () => { k.sign({ at: [0, 0, 0], size: [1.6 + i * 0.7, 1.9 + i * 0.7], text: 'Z', font: 'brush', fg: CREAM, bg: INK, shape: 'cloud', double: true }); } });
}

/** The castle's outer wall, white with a tiled coping, and hills behind it. */
export function bounds(k: TrackKit): void {
  const line: P2[] = [[-41, 2], [-41, -198], [-30, -234], [-2, -258], [60, -268], [128, -264], [176, -240], [196, -190], [196, -20], [168, 8], [150, 10]];
  for (let i = 0; i < 7; i++) { const a = -98 - i * 13, p = arc(30, -190, 43.5, a, a, 1)[0]; nobori(k, p, (Math.atan2(30 - p[0], -190 - p[2]) * 180) / Math.PI + 45, i, 1.15); } // the last bend
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), rot = (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI, at: V3 = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], y = a[0] > 150 && b[0] > 150 ? 6 : 0;
    k.wall(a, b, { mat: 'plaster', h: 11, t: 1.6, y: y - 1, surf: 'slick' }); k.wall(a, b, { mat: 'stone', h: 4, t: 2.4, y: y - 1, surf: 'slick' }); k.group({ at: [at[0], y + 10, at[2]], rot }, () => { k.prism(5, 2.2, L + 2, { mat: 'tile', uvRot: 0 }); k.box(1, 0.7, L + 2, { mat: 'tileDark', at: [0, 1.9, 0] }); });
  }
}
