// SECOND BREAKFAST, part 4b: the front garden, laid out by somebody who thinks of food. A knife and a fork to start between, a fence of toast, a pond, a rockery nobody has ever wondered about, and hills all round where the neighbours live.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { fence, flat, ground, LINE, RAD, yawTo } from './second_plan.ts';
import { BLOOM, CREAM, DARK, GREEN, INK, RED, roundDoor, roundWindow } from './second_parts.ts';

/** A clipped hedge along points, `h` high. One can run beside it, not over it. */
export function hedge(k: TrackKit, pts: V3[], h = 5, w = 1.5): void {
  k.sweep(pts.map((p) => ({ p })), [[-w * 0.9, -1.4], [-w, h * 0.75], [-w * 0.55, h], [w * 0.55, h], [w, h * 0.75], [w * 0.9, -1.4]], { mat: 'hedge', surf: 'slick', step: 3, caps: true });
}
/** Things in a row, every `step` units along points, a little out of line. */
export function row(k: TrackKit, name: string, pts: V3[], step: number, o: { tint?: readonly Hex[]; scale?: number; off?: number; rot?: number; solid?: boolean; y?: (x: number, z: number) => number } = {}): void {
  const F = G.curve(pts.map((p) => ({ p })), { step: 0.5 }); for (let s = step / 2, i = 0; s < F[F.length - 1].s; s += step, i++) { const f = F[Math.round(s / 0.5)] ?? F[F.length - 1], d = (o.off ?? 0) + k.rng.range(-0.5, 0.5), x = f.pos.x + f.right.x * d, z = f.pos.z + f.right.z * d; k.place(name === 'blooms' ? `blooms ${o.tint![i % o.tint!.length]}` : name, { at: [x, o.y ? o.y(x, z) : f.pos.y, z], rot: Math.atan2(f.tan.x, f.tan.z) / RAD + (o.rot ?? k.rng.range(0, 360)), scale: (o.scale ?? 1) * k.rng.range(0.85, 1.15), ...(name === 'blooms' ? {} : { tint: o.tint?.[i % o.tint.length] }), solid: o.solid }); }
}

/** The start: between a fork and a knife, under a napkin. */
function start(k: TrackKit, title: string): void {
  const [x, , z] = LINE, h = 17; k.group({ at: [x, 0, z], rot: 90 }, () => {
    for (const s of [-1, 1]) k.cyl(1, h, { mat: 'gloss', tint: '#e4eaf4', at: [s * 12.4, -0.5, 0], r2: 0.75, sides: 12, surf: 'slick' });
    k.deco(() => {
      k.ball(2.4, { mat: 'gloss', tint: '#e4eaf4', at: [-12.4, h + 0.6, 0], scale: [1.25, 0.8, 0.4], seg: 14 }); for (const q of [-2.1, -0.7, 0.7, 2.1]) k.cyl(0.4, 6, { mat: 'gloss', tint: '#e4eaf4', at: [-12.4 + q, h + 0.8, 0], r2: 0.2, sides: 7 }); // the fork
      k.extrude([[-1.1, 0], [1.3, 0], [1.9, 4], [1.5, 7.4], [-1.1, 9]], 0.5, { mat: 'gloss', tint: '#e4eaf4', at: [12.4, h - 0.6, 0] }); // the knife
      k.cloth([-11.6, 16.6, 0], [11.6, 16.6, 0], [11.4, 11.4, 0], [-11.4, 11.4, 0], { mat: 'napkin', wave: 0.35, folds: 4, sag: 0.3, seg: 14 }); for (const s of [-1, 1]) k.ball(0.8, flat(RED, [s * 11.8, 16.7, 0], { seg: 8 }));
    });
    for (const s of [0, 180]) k.sign({ at: [0, 14.1, s ? -0.9 : 0.9], rot: s, size: [18, 3.4], text: title, font: 'display', fg: CREAM, bg: '#8a2f24', border: CREAM, shape: 'round' });
    for (let i = -4; i < 4; i++) for (const j of [0, 1]) k.box(2.1, 0.08, 1.4, { mat: 'flat', tint: (i + j) % 2 ? '#4a2a20' : '#fff6e2', at: [i * 2.2 + 1.1, 0.02, j * 1.5 - 0.7], only: 'visual' });
  });
}

/** Slices of toast, as high as three cats, in the rack that is the garden fence. */
function toast(k: TrackKit, night = false): void {
  k.prop('toast', () => { const o: [number, number][] = [[-3, 0], [3, 0], [3, 4.6], [3.5, 5.4], [3.3, 6.8], [2, 7.5], [-2, 7.5], [-3.3, 6.8], [-3.5, 5.4], [-3, 4.6]]; k.extrude(o, 0.9, { mat: 'flat', tint: '#b8702f', at: [0, 0, 0], surf: 'slick' }); k.deco(() => k.extrude(o.map(([x, y]): [number, number] => [x * 0.86, 0.5 + y * 0.87]), 1.04, flat('#ffd896', [0, 0, 0]))); });
  k.prop('rack', () => k.deco(() => { k.tube([[-3.6, -0.5, 0.8], [-3.6, 5.6, 0.8], [0, 8.6, 0.8], [3.6, 5.6, 0.8], [3.6, -0.5, 0.8]], 0.22, { mat: 'gloss', tint: '#dfe6f2', sides: 6, step: 1.4 }); }), { shadow: !night });
}
/** A row of it along points, facing across. */
export function toastFence(k: TrackKit, pts: V3[]): void { const F = G.curve(pts.map((p) => ({ p })), { step: 0.5 }); for (let s = 3; s < F[F.length - 1].s; s += 6.6) { const f = F[Math.round(s / 0.5)], rot = Math.atan2(f.right.x, f.right.z) / RAD; k.place('toast', { at: [f.pos.x, f.pos.y - 0.4, f.pos.z], rot: rot + k.rng.range(-4, 4), tint: k.rng.range(0.9, 1.06) }); k.place('rack', { at: [f.pos.x, f.pos.y, f.pos.z], rot }); } }

/** Breakfast itself, on the grass behind the toast: a stack of pancakes, an egg that is up already, and the tea. As large as houses, so that one comes out of the cellar and sees at once where one is. */
function laid(k: TrackKit): void {
  k.deco(() => {
    k.group({ at: [170, 1.6, 150] }, () => { k.lathe([[0, 0], [17, 0], [21, 2.6], [20, 2.8], [16.6, 1], [0, 1]], { mat: 'gloss', tint: '#fffaf0', sides: 30 }); k.torus(20.4, 0.35, { mat: 'gloss', tint: '#5f8fd8', at: [0, 2.7, 0], seg: 30, sides: 4 });
      for (let i = 0; i < 6; i++) { const r = 13.4 - (i % 2) * 0.7, at: V3 = [Math.sin(i * 2.2) * 0.8, 1 + i * 2.7, Math.cos(i * 2.2) * 0.8]; k.lathe([[0, 0], [r - 0.8, 0], [r, 0.9], [r, 1.7], [r - 0.8, 2.6], [0, 2.6]], { ...flat('#f2c070', at), sides: 26 }); k.lathe([[0, 2.62], [r - 1.7, 2.62], [r - 1.7, 2.3]], { ...flat('#b8682a', [at[0], at[1] + 0.08, at[2]]), sides: 26 }); }
      k.lathe([[0, 0], [8.4, 0], [9.6, -0.5]], { mat: 'amber', at: [0, 17.7, 0], sides: 22 }); for (const [a, l] of [[-100, 9], [-62, 13], [-140, 6.4], [-20, 10], [-180, 11]] as const) { const x = Math.sin(a * RAD), z = Math.cos(a * RAD); k.tube([[x * 8, 17.6, z * 8], [x * 12.6, 17.4, z * 12.6], [x * 14, 15.6, z * 14], [x * 14.1, 17 - l, z * 14.1]], 1.15, { mat: 'amber', sides: 8, step: 2 }); } k.box(6, 3, 6, { ...flat('#ffe67a', [0, 17.6, 0], { rot: 24 }), round: 0.8 }); });
    k.group({ at: [158, 1.6, 103], rot: -70 }, () => { k.lathe([[0, 0], [7, 0], [6.4, 1.2], [2.4, 3], [2.2, 6], [7, 9], [8.6, 14], [7.8, 14], [0, 11]], { mat: 'gloss', tint: '#5fb0a0', sides: 24 }); k.ball(8, { mat: 'gloss', tint: '#ffe2c0', at: [0, 17, 0], scale: [1, 1.32, 1], seg: 22 }); for (const s of [-1, 1]) { k.ball(0.95, { ...flat(INK, [s * 3, 19.4, 7]), scale: [1, 1.3, 0.5], seg: 10 }); k.ball(1.2, { ...flat('#ff9a8a', [s * 4.8, 17, 6.3]), scale: [1, 0.6, 0.4], seg: 8 }); } k.tube([[-1.3, 17.6, 7.9], [0, 16.7, 8.1], [1.3, 17.6, 7.9]], 0.24, { ...flat(INK, [0, 0, 0]), sides: 5, step: 0.5 }); });
    k.group({ at: [118, 1.6, 204], rot: -140 }, () => { k.lathe([[0, 0], [7.4, 0], [11.4, 4], [12, 9], [9.4, 14.4], [5.4, 16.4], [0, 16.4]], { mat: 'gloss', tint: '#5f8fd8', sides: 26 }); k.lathe([[5.8, 0], [4.8, 1.6], [1, 2.8], [0, 2.8]], { mat: 'gloss', tint: '#fffaf0', at: [0, 16.3, 0], sides: 20 }); k.ball(1.4, { mat: 'gloss', tint: RED, at: [0, 20, 0], seg: 10 }); k.tube([[10, 6, 0], [16, 8, 0], [18.6, 14.6, 0], [21.6, 16.4, 0]], (u) => 2.4 - 1.2 * u, { mat: 'gloss', tint: '#5f8fd8', sides: 12 }); k.tube([[-9.8, 13, 0], [-17, 13.4, 0], [-17.4, 6.4, 0], [-11, 4.4, 0]], 1.1, { mat: 'gloss', tint: '#fffaf0', sides: 9 }); });
  });
}

/** `night`: what the arch at the start says after dark; the table on the lawn has been cleared by then. */
export function garden(k: TrackKit, o: { night?: string } = {}): void {
  start(k, o.night ?? 'SECOND BREAKFAST'); toast(k, !!o.night); if (!o.night) laid(k);
  // the pond in the bend, with a hedge behind it: nobody goes across
  k.cyl(1, 0.3, { mat: 'pond', at: [93, -0.16, 147], scale: [15, 1, 5.6], sides: 30 }); row(k, 'kerb', Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * 2 * Math.PI; return [93 + Math.cos(a) * 15.6, -0.15, 147 + Math.sin(a) * 6.2]; }), 2.6, { tint: ['#e2d6c0', '#cdbfa8', '#f0e6d2'], scale: 1.05 });
  for (const [x, z] of [[86, 146], [99, 149], [91, 149.4], [103, 146]]) N.lilyPad(k, [x, 0.16, z], { scale: 1, flower: x > 90 }); for (const x of [90, 96]) N.rubberDuck(k, [x, 0.1, 145.5], { scale: 1.1 }); N.frog(k, [79.6, 0, 142.6], { scale: 1, rot: 30, crown: true });
  hedge(k, [[43, 0, 142], [48, 0, 137.6], [60, 0, 136], [80, 0, 136], [97, 0, 135.4], [106, 0, 136]], 6.4, 1.7); fence(k, [[0, 0, 146.6], [42, 0, 146.6], [46, 0, 138], [60, 0, 136], [80, 0, 136], [97, 0, 135.4], [106, 0, 136]], 34, 1.4);
  row(k, 'blooms', [[46, 0, 133.8], [60, 0, 132.6], [96, 0, 132.4]], 3.4, { tint: BLOOM }); row(k, 'daisies', [[48, 0, 131.6], [60, 0, 130.9], [94, 0, 130.6]], 4.2, {});
  // the outer side of the bend: toast, as far as it goes, then hedge
  toastFence(k, [[78, -0.2, 174.6], [96, -0.2, 174.4], [116, -0.2, 170], [132, -0.2, 158], [137, -0.2, 144], [136, -0.2, 130], [127, -0.2, 118], [113, -0.2, 111]]); fence(k, [[74, 0, 175.6], [98, 0, 175.6], [118, 0, 171], [133.4, 0, 159], [138.4, 0, 144], [137.4, 0, 129], [128, 0, 116.6], [113, 0, 109.6], [80, 0, 107.6], [40, 0, 107.6], [21, 0, 104], [11, 0, 92], [9, 1, 79]], 30);
  row(k, 'blooms', [[80, 0, 171.6], [96, 0, 171.4], [114, 0, 167.4], [128.6, 0, 156.4], [133.6, 0, 144], [132.6, 0, 131], [124.6, 0, 121], [112, 0, 114.6]], 4.6, { tint: BLOOM });
  // along the foot of the hill: hedges, sunflowers, a bench for the guests; on the other side the lawn with the breakfast on it
  hedge(k, [[112, 0, 110], [96, 0, 108.4], [70, 0, 108], [42, 0, 108], [26, 0, 106], [17, 0, 99], [13.6, 0.8, 88]], 4.2, 1.6); row(k, 'blooms', [[104, 0, 111.4], [70, 0, 111], [42, 0, 111], [27, 0, 109]], 3.2, { tint: BLOOM }); for (let i = 0; i < 4; i++) N.sunflower(k, [82 + i * 9, 0, 106.4 - (i % 2)], { scale: 0.8 + 0.1 * (i % 3), rot: 0 });
  hedge(k, [[-21, 3, 84], [-19, 2, 97], [-14, 0, 112], [-6, 0, 124], [6, 0, 131.4], [20, 0, 134], [34, 0, 134.6], [42, 0, 142]], 5, 1.6); fence(k, [[-15, 2, 78], [-20, 2, 84], [-19, 1, 97], [-14, 0, 112], [-6, 0, 124], [6, 0, 132], [20, 0, 134.4], [34, 0, 135], [42, 0, 142]], 30);
  row(k, 'blooms', [[-15.4, 2.2, 88], [-14.4, 1.2, 98], [-9.6, 0, 111], [-2, 0, 121], [8, 0, 128], [20, 0, 130.8], [40, 0, 131.4]], 3.2, { tint: BLOOM }); row(k, 'kerb', [[-13.4, 1.8, 91], [-11, 0.6, 102], [-3, 0, 116], [9, 0, 126], [22, 0, 128.6], [46, 0, 129.4]], 2.7, { tint: ['#e2d6c0', '#cdbfa8', '#f0e6d2'], scale: 0.9 });
  // the rockery's surroundings: it keeps rising and falling a little, which is odd for a rockery
  k.sign({ at: [22, 3.4, 147.4], rot: 180, size: [9, 3.4], text: 'ROCKERY\nplease do not snore', font: 'hand', fg: INK, bg: CREAM, border: INK }); k.deco(() => { for (const x of [18.6, 25.4]) k.box(0.5, 4, 0.5, flat(DARK, [x, -0.4, 147.7])); });
  k.group({ at: [-16.4, 1.4, 101], rot: 110 }, () => { k.deco(() => { k.box(0.8, 5, 0.8, flat(DARK, [0, -1, 0])); k.box(3.4, 2.4, 4.4, { ...flat(RED, [0, 4, 0]), round: 0.5 }); k.box(2, 0.3, 0.2, flat(INK, [0, 5.4, 2.25])); }); k.sign({ at: [0, 4.6, 2.3], size: [2.9, 1], text: 'MILK ONLY', font: 'hand', fg: CREAM }); });
  // bushes where the hill comes out of the lawn, so that it does not look like a tent: all along its southern and eastern foot
  const foot = (cx: number, cz: number, from: number, to: number, step: number): void => { for (let a = from; a < to; a += step) { const [s, c] = [Math.sin(a * RAD), Math.cos(a * RAD)]; let r = 160; while (r > 60 && ground(cx + s * r, cz + c * r) < 4.6) r -= 0.5; const [x, z] = [cx + s * (r + 1), cz + c * (r + 1)]; if ((Math.abs(x + 4) < 27 && z > 60) || (x < -150 && z > 40)) continue; /* the front door, and the vault of the cellar: they would grow through it */ k.place('shrub', { at: [x, Math.min(3, ground(x, z)) - 0.5, z], scale: k.rng.range(1.5, 2.6), rot: a * 50, tint: (a / step) % 3 < 1 ? '#7ab456' : '#5f9f4a' }); } };
  foot(34, -34, -14, 122, 2.1); foot(-62, 16, -80, 40, 2.6);
}

/** What lies round about: fields, a stream, and hills with doors in them. `plain`: none of it throws a shadow on anything, which saves drawing it three times over. */
export function country(k: TrackKit, plain = false): void {
  const all = (): void => {
    for (const [x0, z0, x1, z1] of [[-1500, -1500, 1500, -168], [-1500, 232, 1500, 1500], [-1500, -168, -228, 232], [208, -168, 1500, 232]]) k.box(x1 - x0, 0.5, z1 - z0, { mat: 'far', tint: '#9ccf6a', at: [(x0 + x1) / 2, 1.8, (z0 + z1) / 2] }); // the turf of the hill lies in the hole in the middle
    const hills: [number, number, number, number, Hex][] = [[-20, 330, 90, 58, '#8cc864'], [130, 350, 110, 74, '#7dbb5c'], [270, 270, 100, 60, '#93cf6c'], [330, 120, 120, 80, '#80be60'], [310, -80, 130, 92, '#74b45c'], [190, -280, 150, 88, '#8cc86c'], [0, -340, 150, 104, '#79b862'], [-190, -290, 130, 82, '#90cc70'], [-340, -150, 130, 96, '#7cbc62'], [-370, 40, 110, 70, '#94d070'], [-320, 220, 120, 84, '#80c062'], [-170, 330, 110, 62, '#8ecb68'], [430, -260, 200, 150, '#8abfa0'], [-440, -320, 220, 160, '#8abfa8'], [60, 640, 260, 150, '#94c8a8'], [-560, 200, 230, 150, '#90c4aa'], [560, 240, 230, 150, '#8cc0a6']];
    for (const [x, z, r, h, c] of hills) k.ball(r, { mat: 'far', tint: c, at: [x, -h * 0.12, z], scale: [1, h / r, 1], seg: 22, part: 0.5 });
    // the neighbours: a door, two windows, smoke
    for (const [x, z, r, h] of hills.slice(0, 12)) { const yaw = yawTo([x, z], [0, 30]), d = r * 0.985, a: V3 = [x + Math.sin(yaw * RAD) * d, -h * 0.12 + 1.6, z + Math.cos(yaw * RAD) * d]; k.group({ at: a, rot: yaw }, () => { roundDoor(k, [0, 0, 1.4], 7, { color: [RED, '#3f7fc0', '#e8a02a', '#8a6fc0', GREEN][Math.abs(Math.round(x)) % 5] }); for (const s of [-1, 1]) roundWindow(k, [s * 16, 9, 1], 4); }); k.cyl(3, 14, { mat: 'flat', tint: '#c9805a', at: [x + r * 0.2, h * 0.84, z], sides: 9 }); }
    // a stream between the fields, and stripes of the fields themselves
    k.sweep([{ p: [-620, 2.4, 420] }, { p: [-380, 2.4, 330] }, { p: [-240, 2.4, 262] }, { p: [-60, 2.4, 262] }, { p: [90, 2.4, 268] }, { p: [240, 2.4, 190] }, { p: [262, 2.4, 40] }, { p: [420, 2.4, 0] }, { p: [700, 2.4, 60] }], [[-9, 0], [9, 0]], { mat: 'pond', step: 12 });
    for (const [x, z, w, d, c, r] of [[-300, 118, 60, 40, '#e8cf6a', 20], [-288, -44, 50, 60, '#d9b85a', 5], [250, 10, 60, 54, '#e8cf6a', -12], [150, 262, 60, 30, '#c9d86a', 10], [-90, 290, 70, 34, '#e0c860', -8]] as [number, number, number, number, Hex, number][]) k.group({ at: [x, 2.2, z], rot: r }, () => { for (let i = 0; i < 7; i++) k.box(w / 8, 0.8 + (i % 2) * 0.5, d, { mat: 'far', tint: i % 2 ? c : '#b9b84a', at: [(i - 3) * (w / 7), 0, 0] }); });
  };
  if (plain) k.prop('country', () => k.deco(all), { shadow: false }).place('country', { at: [0, 0, 0] }); else k.deco(all);

  for (let i = 0; i < 74; i++) { const a = i * 2.399, r = 236 + 34 * Math.sqrt(i) * 0.9, x = Math.sin(a) * r, z = 30 + Math.cos(a) * r; if (x > -232 && x < 212 && z > -172 && z < 236) continue; k.place('tree', { at: [x, 1.6, z], scale: k.rng.range(1.2, 2.2), rot: i * 77, tint: ['#7ab456', '#93c45c', '#5f9f4a', '#c9c04e'][i % 4] }); }
}
