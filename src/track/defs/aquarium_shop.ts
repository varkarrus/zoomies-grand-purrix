// MIDNIGHT AQUARIUM: the gift shop. Everything in it can be knocked over, and by lap three it has been.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as S from '../props/street.ts';
import { C, flat, shine } from './aquarium_look.ts';
import { SHELF, TABLE } from './aquarium_halls.ts';
import { turn } from './aquarium_life.ts';

const RAD = Math.PI / 180, MILK: Hex = '#fff8ea', DARK: Hex = '#2a2140';
type P2 = [number, number];

/** A cat curled up, about 2.8 across, for places that move (the crowd's cats cannot leave the ground). Looks +z. */
export function napper(k: TrackKit, c: Hex, belly: Hex = MILK, at: V3 = [0, 0, 0], rot = 0, scale = 1): void {
  k.group({ at, rot, scale }, () => {
    const id = 0.31; k.ball(1, flat(c, [0, 0.64, -0.2], { scale: [1.3, 0.72, 1], seg: 14, id })); k.ball(0.62, flat(c, [0.78, 0.62, -0.3], { scale: [1, 0.95, 1.1], seg: 10, id }));
    k.ball(0.7, flat(c, [-0.5, 0.78, 0.74], { scale: [1.12, 0.88, 0.95], seg: 14, id: 0.36 })); for (const q of [-1, 1]) { k.cone(0.27, 0.5, { ...flat(c, [-0.5 + q * 0.42, 1.2, 0.66], { rot: [0, 45, q * -16], id: 0.36 }), sides: 4 }); k.ball(0.2, flat(belly, [-0.5 + q * 0.15, 0.62, 1.34], { seg: 7, id: 0.4 })); k.tube([[-0.5 + q * 0.46, 0.92, 1.26], [-0.5 + q * 0.31, 0.83, 1.37], [-0.5 + q * 0.17, 0.9, 1.4]], 0.045, { ...flat(DARK), sides: 4, step: 0.12 }); }
    k.ball(0.08, flat('#ff8f9c', [-0.5, 0.74, 1.46], { seg: 6 })); k.tube([[1.2, 0.35, -0.6], [1.62, 0.26, 0.2], [1.2, 0.24, 1], [0.3, 0.24, 1.3], [-0.1, 0.26, 1.5]], (v) => 0.22 - 0.05 * v, { ...flat(c, undefined, { id: 0.45 }), sides: 7 }); k.ball(0.2, flat(belly, [-0.12, 0.26, 1.5], { seg: 7 }));
  });
}

/** One plush toy, about 2 high, looking +z. The ones on the shelves have fewer triangles. */
function plush(k: TrackKit, kind: number, c: Hex, soft: Hex, fine = true): void {
  const B = (at?: V3, o = {}) => flat(c, at, o), n = (seg: number): number => (fine ? seg : Math.max(5, Math.round(seg * 0.68)));
  const eyes = (x: number, y: number, z: number, r = 0.3): void => { for (const q of [-1, 1]) { k.ball(r, flat(MILK, [q * x, y, z], { scale: [1, 1.1, 0.55], seg: n(9) })); k.ball(r * 0.62, flat(DARK, [q * x * 0.9, y - 0.02, z + r * 0.36], { scale: [1, 1.1, 0.5], seg: n(8) })); k.ball(r * 0.22, flat(MILK, [q * x * 0.9 + 0.07, y + r * 0.3, z + r * 0.68], { seg: 5 })); } }, smile = (y: number, z: number, w = 0.24): void => { k.tube([[-w, y + 0.1, z - 0.03], [0, y, z], [w, y + 0.1, z - 0.03]], 0.05, { ...flat(DARK), sides: 4, step: 0.14 }); }, blush = (x: number, y: number, z: number): void => { for (const q of [-1, 1]) k.ball(0.17, flat('#ff9db0', [q * x, y, z], { scale: [1, 0.7, 0.4], seg: 6 })); };
  // the tag in its ear says 9.99
  const tag = (x: number, y: number, z: number): void => { k.tube([[x, y, z], [x + 0.24, y + 0.16, z], [x + 0.36, y - 0.06, z + 0.1]], 0.025, { ...flat(MILK), sides: 3 }); k.box(0.44, 0.6, 0.05, flat('#ffe27a', [x + 0.38, y - 0.62, z + 0.12], { rot: [0, 10, 12] })); };
  if (kind === 0) { // otto
    k.ball(1.02, { ...B([0, 1.72, 0], { id: 0.3 }), scale: [1, 1.06, 0.96], seg: n(14) }); k.ball(0.72, { ...B([0, 0.8, 0], { id: 0.3 }), scale: [1.1, 0.8, 1.05], seg: n(10) });
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * 45 * RAD, s = Math.sin(a), z = Math.cos(a); k.tube([[s * 0.4, 0.75, z * 0.4], [s * 0.95, 0.3, z * 0.95], [s * 1.42, 0.24, z * 1.42], [s * 1.62, 0.56, z * 1.62]], (v) => 0.34 - 0.15 * v, { ...B(undefined, { id: 0.3 }), sides: fine ? 6 : 4, step: fine ? 0.42 : 0.8 }); k.ball(0.13, flat(soft, [s * 1.3, 0.12, z * 1.3], { seg: 5 })); }
    eyes(0.4, 1.8, 0.84, 0.33); smile(1.28, 1.02); blush(0.74, 1.42, 0.76); tag(0.7, 2.5, 0.2);
  } else if (kind === 1) { // a fish. any fish
    k.ball(1, { ...B([0, 1.05, 0], { id: 0.3 }), scale: [0.74, 0.98, 1.3], seg: n(14) }); k.ball(0.8, flat(soft, [0, 0.72, 0.28], { scale: [0.86, 0.84, 1.25], seg: n(11) })); for (const z of [-0.5, 0.12]) k.torus(0.9 - Math.abs(z + 0.1) * 0.12, 0.1, { ...flat(soft, [0, 1.07, z], { rot: [90, 0, 0], scale: [0.76, 0.8, 1] }), seg: n(14), sides: 4 });
    for (const q of [-1, 1]) { k.ball(0.62, { ...B([0, 1.1 + q * 0.42, -1.62], { rot: [q * 34, 0, 0], id: 0.42 }), scale: [0.24, 0.5, 1], seg: n(8) }); k.ball(0.42, { ...B([q * 0.82, 0.86, 0.2], { rot: [0, q * -24, q * -24], id: 0.42 }), scale: [1, 0.24, 0.62], seg: n(7) }); } k.ball(0.6, { ...B([0, 2, -0.2], { rot: [-14, 0, 0], id: 0.42 }), scale: [0.2, 0.56, 1.1], seg: n(8) }); eyes(0.42, 1.34, 0.98, 0.3); k.torus(0.17, 0.09, { ...flat('#ff8f9c', [0, 0.96, 1.3], { rot: [90, 0, 0] }), seg: n(9), sides: 5 });
  } else if (kind === 2) { // a penguin, dressed for the shop
    k.lathe([[0, 0.06], [0.78, 0.1], [1, 0.6], [0.92, 1.25], [0.72, 1.75], [0.62, 2.1], [0.36, 2.44], [0, 2.52]], { ...B(undefined, { id: 0.3 }), sides: n(14) }); k.ball(0.8, flat(MILK, [0, 0.9, 0.34], { scale: [0.88, 1.02, 0.82], seg: n(11) })); for (const q of [-1, 1]) { k.ball(0.36, flat(MILK, [q * 0.24, 1.95, 0.34], { scale: [0.9, 1, 0.8], seg: n(8) })); k.ball(0.6, { ...B([q * 0.98, 1.12, 0], { rot: [0, 0, q * 20], id: 0.42 }), scale: [0.24, 1, 0.55], seg: n(8) }); k.ball(0.3, flat('#ff9b3d', [q * 0.4, 0.12, 0.78], { scale: [1, 0.4, 1.3], seg: n(7) })); }
    eyes(0.24, 1.98, 0.54, 0.17); k.cone(0.17, 0.46, { ...flat('#ff9b3d', [0, 1.74, 0.62], { rot: [94, 0, 0] }), sides: 6 }); k.torus(0.72, 0.17, { ...flat(soft, [0, 1.5, 0]), seg: n(14), sides: 5 }); k.box(0.34, 0.8, 0.14, flat(soft, [0.4, 0.76, 0.98], { rot: [8, 20, 8] }));
  } else if (kind === 3) { // a shark, very friendly, all teeth
    k.ball(1, { ...B([0, 1.02, -0.1], { id: 0.3 }), scale: [0.86, 0.9, 1.5], seg: n(14) }); k.ball(0.86, flat(MILK, [0, 0.72, 0.12], { scale: [0.86, 0.72, 1.36], seg: n(11) })); k.ball(0.5, flat('#c4384a', [0, 0.74, 1.04], { scale: [1, 0.4, 0.5], seg: n(9) })); for (const q of [-1, 0, 1]) k.cone(0.12, 0.26, { ...flat(MILK, [q * 0.24, 0.98, 1.24 - Math.abs(q) * 0.06], { rot: [180, 0, 0] }), sides: 4 });
    k.cone(0.56, 1, { ...B([0, 1.7, -0.3], { rot: [-20, 0, 0], id: 0.42 }), scale: [0.3, 1, 1], sides: 8 }); for (const q of [-1, 1]) { k.ball(0.56, { ...B([q * 0.98, 0.62, 0], { rot: [0, q * 28, q * -26], id: 0.42 }), scale: [1.1, 0.22, 0.6], seg: n(7) }); k.ball(0.7, { ...B([0, 1.1 + q * 0.48, -1.72], { rot: [q * 52, 0, 0], id: 0.42 }), scale: [0.2, 0.42, 1], seg: n(7) }); } eyes(0.5, 1.36, 0.88, 0.25); tag(0.34, 2.2, -0.5);
  } else { // a turtle with somewhere to be
    k.ball(1.12, { ...B([0, 0.62, -0.15], { id: 0.3 }), scale: [1.05, 0.95, 1.15], part: 0.5, seg: n(14) }); k.torus(1.16, 0.17, { ...flat(soft, [0, 0.62, -0.15], { scale: [1.04, 1, 1.14] }), seg: n(16), sides: 5 }); for (const [x, z] of [[0, 0], [0.62, 0.3], [-0.62, 0.3], [0.5, -0.6], [-0.5, -0.6]] as P2[]) k.ball(0.32, flat(soft, [x, 0.62 + 1.02 * Math.sqrt(Math.max(0.1, 1 - (x * x + z * z) * 0.72)), z - 0.15], { scale: [1, 0.35, 1], seg: n(7) }));
    k.ball(0.62, flat('#a8dc8c', [0, 0.95, 1.36], { scale: [0.95, 0.95, 1], seg: n(11) })); for (const q of [-1, 1]) for (const z of [0.6, -0.9]) k.ball(0.5, flat('#a8dc8c', [q * 1.12, 0.32, z], { rot: [0, q * (z > 0 ? 40 : -30), q * -12], scale: [1.2, 0.3, 0.6], seg: n(7) })); eyes(0.28, 1.1, 1.8, 0.2); smile(0.72, 1.95, 0.18);
  }
}
/** What hangs in the shelves: kind, colour, second colour. */
const STOCK: [string, number, Hex, Hex][] = [['otto', 0, '#ff6f5c', '#ffd0b8'], ['violet otto', 0, '#9b7bf0', '#dccbff'], ['clown', 1, '#ff9430', '#fff3df'], ['tang', 1, '#3aa7e0', '#ffe066'], ['pinky', 1, '#ff7fb6', '#ffe0ee'], ['penguin plush', 2, '#2c3a66', C.coral], ['penguin plush b', 2, '#2c3a66', '#ffc94a'], ['sharky', 3, '#6f9cc4', MILK], ['turtle plush', 4, '#3f9e6e', '#ffd98a']];

export function shopSet(k: TrackKit): void {
  for (const [n, kind, a, b] of STOCK) { k.prop(n, () => plush(k, kind, a, b, false)); k.knockKind(n, { radius: 0.9, height: 2.2, sound: 'soft', build: () => plush(k, kind, a, b) }); }
  shelves(k); walls(k); till(k); tableau(k); island(k); ceiling(k);
  const row = (a: V3, b: V3, n: number, kinds: number[]): void => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; k.knock(STOCK[kinds[i % kinds.length]][0], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], { rot: k.rng.range(60, 130) }); } };
  row([89.6, 3.5, -31.4], [81.6, 3.5, -31.4], 4, [0, 5, 4, 6]); row([88, 3.5, -21.4], [84, 3.5, -21.4], 2, [7, 1]); row([70, 5.5, -27.6], [56, 5.5, -27.6], 5, [1, 2, 8, 0, 4]); row([72, 5.5, -20.6], [52, 5.5, -20.6], 7, [7, 0, 5, 4]); row([99.6, 0.02, -23.5], [99.6, 0.02, -17.5], 3, [5, 6, 5]); row([74, 0.06, -45], [66, 0.06, -44.4], 4, [0, 3, 1, 2]);
  // nobody gets out without having knocked something over
  for (let r = 0; r < 3; r++) for (let i = 0; i <= r; i++) k.knock(['otto', 'violet otto', 'sharky', 'clown', 'penguin plush b', 'turtle plush'][(r * (r + 1)) / 2 + i], [96 - r * 2.1, 0.07, -42.7 - r * 0.55 + (i - r / 2) * 2.3], { rot: 90 });
}

/** Two racks along the south wall, six departments. */
function shelves(k: TrackKit): void {
  const WOOD: Hex = '#fbe3c4', FRAME: Hex = '#e85d5a', BACK: Hex = '#2a7f8c', LV = [0.1, 4, 7.9], put = (n: string, x: number, y: number, z: number, s: number, yaw = 0): void => { k.place(n, { at: [x, y + 0.4, z], rot: yaw, scale: s, solid: false }); };
  k.prop('snow globe', () => { k.lathe([[0.86, 0], [0.92, 0.2], [0.74, 0.5], [0.8, 0.62], [0, 0.62]], { ...shine('#e0564f'), sides: 12 }); k.ball(0.86, { mat: 'tankglass', at: [0, 1.22, 0], seg: 12, solid: false }); k.ball(0.62, flat(MILK, [0, 0.72, 0], { scale: [1, 0.36, 1], seg: 9 })); k.ball(0.32, flat('#ff6f5c', [0, 1.12, 0], { scale: [1, 1.1, 0.9], seg: 9 })); for (const q of [-1, 1]) { k.ball(0.09, flat(DARK, [q * 0.12, 1.16, 0.27], { seg: 5 })); k.ball(0.14, flat('#ff6f5c', [q * 0.3, 0.88, 0.1], { seg: 5 })); } for (const [x, y, z] of [[0.4, 1.5, 0.3], [-0.45, 1.4, 0.35], [0.1, 1.78, 0.35], [-0.2, 1.68, 0.4], [0.5, 1.1, 0.4]] as V3[]) k.ball(0.06, flat(MILK, [x, y, z], { seg: 4 })); });
  k.prop('sea air', () => { k.cyl(0.62, 1.5, { ...shine('#4fc7c4'), sides: 14 }); for (const y of [0, 1.42]) k.cyl(0.67, 0.12, { ...shine('#e9eef2', [0, y, 0]), sides: 14 }); k.cyl(0.635, 0.62, { ...flat(MILK, [0, 0.44, 0]), sides: 14 }); k.ball(0.2, flat('#3a6fb0', [0, 0.76, 0.6], { scale: [1.3, 0.7, 0.4], seg: 7 })); k.cone(0.16, 0.26, { ...flat('#3a6fb0', [-0.3, 0.76, 0.55], { rot: [0, 0, -90] }), scale: [1, 1, 0.4], sides: 5 }); });
  k.deco(() => {
    for (const [cx, w] of [[64, 24], [92, 24]] as P2[]) { k.box(w, 11.8, 0.3, flat(BACK, [cx, 0, -63.8])); for (const y of LV) { k.box(w, 0.4, 3.2, flat(WOOD, [cx, y, -62.9])); k.box(w, 0.2, 0.2, flat('#fff3dc', [cx, y + 0.1, -61.24])); } for (let j = 0; j <= 3; j++) k.box(0.44, 11.8, 3.4, flat(FRAME, [cx - w / 2 + j * 8, 0, -62.9])); k.box(w + 1, 0.5, 3.8, flat(FRAME, [cx, 11.6, -62.8])); }
    ([['OTTOS', 100, FRAME], ['MUGS', 92, '#3a7fc4'], ['DRY FISH', 84, '#e88a2c'], ['SNOW (WARM)', 72, '#7a62d6'], ['PENGUINS', 64, '#2c3a66'], ['SEA AIR', 56, '#1f9a8c']] as [string, number, Hex][]).forEach(([t, x, c]) => { k.box(7.6, 1.9, 0.4, flat(c, [x, 12, -61.3])); for (let i = 0; i < 5; i++) k.cyl(0.76, 0.36, { ...flat(c, [x - 3.04 + i * 1.52, 12, -61.52], { rot: [90, 0, 0] }), sides: 12 }); k.sign({ at: [x, 13, -61.05], size: [7, 1.5], text: t, fg: MILK, bg: c }); });
    for (const [j, y] of LV.entries()) {
      for (let i = 0; i < 3; i++) { put(i + j === 2 ? 'violet otto' : 'otto', 97.5 + i * 2.5, y, -62.9, 0.96 + (i * j % 2) * 0.1, k.rng.range(-14, 14)); put(['clown', 'tang', 'pinky', 'sharky'][(i + j * 2) % 4], 81.6 + i * 2.5, y, -62.8, 0.95, 52 + k.rng.range(-12, 12)); put(i % 2 ? 'penguin plush b' : 'penguin plush', 61.5 + i * 2.5, y, -62.8, 1.08, (j === 1 && i === 1 ? 180 : 0) + k.rng.range(-8, 8)); }
      for (let i = 0; i < 4; i++) { H.mug(k, [89.2 + i * 1.86, y + 0.4, -62.4], { style: 'face', color: (['#ff6f5c', '#ffc94a', '#58c8d6', '#f39a4a', '#b79bff'] as Hex[])[(i + j * 2) % 5], scale: 1.5, rot: -18 + k.rng.range(-10, 10), solid: false }); put('snow globe', 69.3 + i * 1.8, y, -62.7, 0.96); }
      for (let i = 0; i < 5; i++) { put('sea air', 53.1 + i * 1.45, y, -62.8, 1, i * 6 - 12); if (i < 4 && j !== 1) put('sea air', 53.8 + i * 1.45, y + 1.5, -62.8, 1, 8 - i * 7); }
    }
    k.box(5.4, 1.3, 0.12, flat(MILK, [92, 5.8, -61.1], { rot: [0, 0, -4] })); k.sign({ at: [92, 6.45, -60.98], rot: [0, 0, -4], size: [5.1, 1.1], text: 'HANDLES EXTRA', font: 'hand', fg: DARK, bg: MILK });
  });
}

const shirt = (k: TrackKit, x: number, y: number, z: number, c: Hex, t: string, fg: Hex, s = 1): void => { k.group({ at: [x, y, z], rot: 180, scale: s }, () => { k.add(G.extrude([[-1.7, 0], [1.7, 0], [1.75, 3.3], [2.2, 2.9], [3.1, 4.2], [1.6, 5.4], [0.75, 5.7], [0, 5.25], [-0.75, 5.7], [-1.6, 5.4], [-3.1, 4.2], [-2.2, 2.9], [-1.75, 3.3]], 0.3), { mat: 'paper', tint: c }); k.tube([[-1.5, 5.5, 0.1], [0, 6.2, 0.1], [1.5, 5.5, 0.1]], 0.1, { ...flat(C.wood), sides: 4, straight: true }); k.tube([[0, 6.2, 0.1], [0, 6.7, 0.1], [0.3, 6.9, 0.1], [0.4, 6.6, 0.1]], 0.06, { ...flat('#b9c4d0'), sides: 4 }); k.sign({ at: [0, 2.7, 0.2], size: [3.1, 3], text: t, font: 'brush', fg }); }); };

function walls(k: TrackKit): void {
  // its own wallpaper over the back of the entrance hall's panelling
  k.wall([48.3, -9.2], [48.3, -64.9], { mat: 'shopwall', h: 17, t: 0.3, solid: false, openings: [{ at: 14.8, w: 13.4, y: 4.6, h: 10.8 }, { at: 32.8, w: 21, h: 14 }] });
  k.deco(() => {
    k.box(0.4, 2.7, 21, flat('#e85d5a', [48.5, 14.2, -42])); k.sign({ at: [48.75, 15.55, -42], rot: 90, size: [20.4, 2.2], text: 'YOU BREAK IT, WELL DONE', fg: MILK, bg: '#e85d5a' });
    for (const x of [61.5, 77, 97]) k.box(1, 0.8, 53, flat('#ff9d8a', [x, 16.2, -38])); for (const z of [-63.4, -11.6]) k.box(60, 0.9, 1, flat('#ff9d8a', [78, 16.1, z]));
    k.box(23, 0.24, 0.24, flat(C.wood, [90.5, 15.5, -11.6])); shirt(k, 82.4, 8.6, -11.5, '#ffc94a', 'MY OTHER\nSHIRT IS\nA FISH', DARK); shirt(k, 90, 8.6, -11.5, '#3aa7e0', 'I TAPPED\nTHE\nGLASS', MILK); shirt(k, 97.6, 8.6, -11.5, '#ff7fb6', 'I\nGOT\nWET', MILK);
    // staff of the month: the same employee, eight times
    k.group({ at: [48.4, 0, -58.6], rot: 90 }, () => { k.box(11.2, 2, 0.24, flat('#1f7f8a', [0, 13.6, 0.05])); k.sign({ at: [0, 14.6, 0.2], size: [10.8, 1.7], text: 'STAFF OF THE MONTH', fg: '#ffe066', bg: '#1f7f8a' });
      for (let i = 0; i < 8; i++) { const x = -4.05 + (i % 4) * 2.7, y = i < 4 ? 9.7 : 5.6, tilt = i === 5 ? 9 : 0, curl = [0.6, -0.8, 1.1, -0.5, 0.9, -1.1, 0.5, -0.9][i]; k.group({ at: [x, y, 0], rot: [0, 0, tilt] }, () => { k.box(2.4, 3.4, 0.24, shine('#e8b44a', [0, 0, 0.05])); k.box(2, 3, 0.1, flat((['#bfe8ea', '#ffe0ee', '#fff0b8', '#dccbff'] as Hex[])[i % 4], [0, 0.2, 0.15])); k.tube([[-curl * 0.4, 0.75, 0.32], [curl * 0.1, 1.4, 0.34], [-curl * 0.1, 2.1, 0.36], [curl * 0.45, 2.7, 0.34], [curl * 0.8, 2.3, 0.36], [curl * 0.5, 2, 0.38]], (v) => 0.36 - 0.22 * v, { ...flat('#ff6f5c'), sides: 6, step: 0.35 }); if (i === 2) k.tube([[-0.5, 1.7, 0.72], [-0.2, 1.84, 0.76], [0, 1.72, 0.76], [0.2, 1.84, 0.76], [0.5, 1.7, 0.72]], 0.07, { ...flat(DARK), sides: 4 }); if (i === 4) { k.cyl(0.5, 0.7, { ...flat(DARK, [0.2, 2.75, 0.4]), sides: 10 }); k.cyl(0.8, 0.12, { ...flat(DARK, [0.2, 2.7, 0.4]), sides: 12 }); } if (i === 7) for (const q of [-1, 1]) k.torus(0.26, 0.05, { ...flat(DARK, [-0.05 + q * 0.3, 1.85, 0.75], { rot: [90, 0, 0] }), seg: 10, sides: 4 }); k.sign({ at: [0, 0.48, 0.24], size: [1.7, 0.5], text: `ARM ${i + 1}`, fg: DARK, bg: '#e8b44a' }); }); }
    });
    for (const [z, y, w, h, t, c] of [[-58.4, 4, 9, 6, 'NO\nEXIT\nWITHOUT\nA MUG', '#ffc94a'], [-20, 5, 10, 4, 'DID YOU\nGET A MUG?', '#8ff4ee']] as [number, number, number, number, string, Hex][]) k.sign({ at: [106.9, y + h / 2, z], rot: -90, size: [w, h], text: t, font: 'brush', fg: DARK, bg: c });
  });
}

/** The cash desk leans against the shelves, clear of the road. */
function till(k: TrackKit): void {
  k.box(9, 3.6, 2.2, flat('#1f7f8a', [57.5, 0, -60])); k.box(9.6, 0.4, 2.8, flat('#fbe3c4', [57.5, 3.6, -60]));
  k.group({ at: [57.5, 0, -60] }, () => k.deco(() => {
    for (let i = 0; i < 6; i++) k.box(0.76, 3.5, 0.16, flat('#fbe3c4', [-3.75 + i * 1.5, 0.05, 1.12])); for (let i = 0; i < 2; i++) k.box(0.16, 3.5, 0.6, flat('#fbe3c4', [4.52, 0.05, -0.6 + i * 1.2]));
    k.box(6.4, 1.9, 0.2, flat('#ffe066', [0.3, 0.9, 1.26], { rot: [0, 0, -3] })); k.sign({ at: [0.3, 1.86, 1.4], rot: [0, 0, -3], size: [6, 1.6], text: 'BACK IN FIVE LIVES', font: 'hand', fg: DARK, bg: '#ffe066' });
    // the till. the drawer is full of fish
    k.group({ at: [2.4, 4, -0.3], rot: 14, scale: 0.8 }, () => { k.box(2.8, 0.9, 2.2, shine('#ff6f5c')); k.box(2.4, 0.6, 1, shine('#e85d5a', [0, 0.12, 1.4])); k.add(G.extrude([[-1.1, 0], [1.1, 0], [1.1, 1], [-0.5, 1.7], [-1.1, 1.7]], 2.5), shine('#ff6f5c', [0, 0.9, 0], { rot: [0, -90, 0] })); for (let i = 0; i < 9; i++) k.box(0.42, 0.18, 0.34, flat((['#fff8ea', '#ffe066', '#8ff4ee'] as Hex[])[i % 3], [-0.7 + (i % 3) * 0.7, 1.9 - Math.floor(i / 3) * 0.24, 0.42 + Math.floor(i / 3) * 0.36], { rot: [30, 0, 0] })); k.box(2, 1, 0.5, flat(DARK, [0, 2.6, -0.7])); k.sign({ at: [0, 3.1, -0.42], size: [1.8, 0.8], text: '1 FISH', font: 'pixel', fg: '#8dffb0', bg: DARK }); for (const x of [-0.6, 0.1, 0.7]) k.ball(0.3, shine('#9fc4d8', [x, 0.8, 1.5], { scale: [1.4, 0.6, 0.5], seg: 7 })); });
    k.place('snow globe', { at: [-3.6, 4, 0.5], scale: 0.8, solid: false }); H.mug(k, [-1.1, 4, 0.7], { style: 'heart', color: '#ff7fb6', scale: 1.1, rot: 30, solid: false });
  }));
  k.spectator([55.2, 4, -60.1], 60, { pose: 'wave' });
  // a slanted board from the desk to the door: whoever comes wide slides out instead of hitting the door post
  k.box(8.4, 3.6, 0.5, { mat: 'slick', tint: '#ff9d8a', at: [51.2, 0, -56.3], rot: 51.8 }); k.box(8.4, 0.3, 0.8, flat('#fbe3c4', [51.2, 3.6, -56.3], { rot: 51.8, solid: false }));
}

/** Up on the table and the shelf: one hill of toys with somebody in it, and somebody who is not Otto. */
function tableau(k: TrackKit): void {
  const [mx, mz] = [88, -15]; k.deco(() => {
    ([[4.3, 11, 0], [2.7, 7, 1.35], [1.1, 3, 2.6]] as V3[]).forEach(([r, n, y], j) => { for (let i = 0; i < n; i++) { const a = ((i + j * 0.5) / n) * Math.PI * 2; if (j === 0 && Math.cos(a) > 0.55) continue; k.place(STOCK[(i * 2 + j * 3) % 9][0], { at: [mx + Math.sin(a) * r, TABLE.y + y, mz + Math.cos(a) * r * 0.85], rot: [j * -8, a / RAD + k.rng.range(-26, 26), k.rng.range(-14, 14)], solid: false, scale: 1.1 }); } });
    k.box(3.6, 1.9, 0.1, flat('#ffe066', [mx - 0.6, TABLE.y + 4.6, mz - 2.5], { rot: [0, 180, 6] })); k.sign({ at: [mx - 0.6, TABLE.y + 5.55, mz - 2.58], rot: [0, 180, 6], size: [3.4, 1.7], text: 'NOT FOR SALE\n(ASLEEP)', font: 'hand', fg: DARK, bg: '#ffe066' });
    k.box(13.6, 2.2, 0.2, flat(MILK, [87.4, 0.8, TABLE.z - 6.6])); k.sign({ at: [87.4, 1.9, TABLE.z - 6.74], rot: 180, size: [13.2, 1.9], text: 'PLEASE DO NOT RUN ON THE TABLE', font: 'hand', fg: '#d9486a', bg: MILK }); for (let i = 0; i < 11; i++) k.cyl(0.68, 0.16, { ...flat(MILK, [80.9 + i * 1.36, TABLE.y - 0.1, TABLE.z - 6.62], { rot: [90, 0, 0] }), sides: 12 });
    // the shelf is stacked out of next year's presents
    const cs: Hex[] = ['#ff6f5c', '#58c8d6', '#ffc94a', '#ff7fb6', '#9b7bf0', '#7fcf8f']; for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const w = 2.5, x = 48.8 + i * 2.62 + (r ? 0 : 0.1), y = 0.1 + r * 2.62, c = cs[(i * 5 + r * 2 + (i >> 1)) % 6], rib = i % 3 === 1 ? '#ffe066' : MILK; if (x > 73) continue; k.group({ at: [x, y, SHELF.z - 3.65], rot: 180 }, () => { k.box(w, 2.5, 0.6, flat(c)); k.box(0.4, 2.52, 0.66, flat(rib)); k.box(w + 0.02, 0.4, 0.66, flat(rib, [0, 1, 0])); for (const q of [-1, 1]) k.ball(0.36, flat(rib, [q * 0.34, 1.42, 0.4], { rot: [0, 0, q * 28], scale: [1.2, 0.7, 0.6], seg: 7 })); }); }
    k.box(26.4, 0.34, 0.8, flat('#fbe3c4', [60.8, SHELF.y - 0.32, SHELF.z - 3.7]));
  });
  k.spectator([mx, TABLE.y + 4.3, mz], 200, { pose: 'sleep' });
  k.group({ at: [56.5, SHELF.y, -14.6], rot: 138 }, () => k.deco(() => {
    const O = (at?: V3, o = {}) => flat('#ff6f5c', at, { id: 0.3, ...o }); k.ball(3.5, { ...O([0, 5.6, 0]), scale: [1, 1.04, 0.92], seg: 22 }); k.ball(2.6, { ...O([0, 2.4, 0]), scale: [1.1, 0.8, 1], seg: 16 }); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * 45 * RAD, s = Math.sin(a), z = Math.cos(a), l = z < -0.3 ? 0.6 : 1; k.tube([[s * 1.6, 2.4, z * 1.6], [s * 3.4 * l, 1, z * 3.4 * l], [s * 5 * l, 0.85, z * 4.8 * l], [s * 5.7 * l, 2, z * 5.4 * l], [s * 5.1 * l, 2.7, z * 4.8 * l]], (v) => 1.15 - 0.55 * v, { ...O(), sides: 9 }); }
    for (const q of [-1, 1]) { k.ball(1.15, { mat: 'eye', at: [q * 1.35, 6, 2.85], seg: 16 }); k.ball(0.55, flat('#ff9db0', [q * 2.4, 4.5, 2.6], { scale: [1, 0.7, 0.4], seg: 9 })); } k.tube([[-0.8, 4.2, 3.1], [0, 3.8, 3.25], [0.8, 4.2, 3.1]], 0.16, { ...flat(DARK), sides: 6 }); for (let i = 0; i < 6; i++) k.box(0.12, 0.6, 0.12, flat('#c9463c', [-2.2 + i * 0.4, 7.9 + 0.16 * (i % 2), 1.55 + i * 0.12], { rot: [-40, 0, i % 2 ? 24 : -24] }));
    k.tube([[2.9, 6.6, 1.2], [3.9, 6.9, 1.8], [4.3, 5.8, 2.4]], 0.08, { ...flat(MILK), sides: 4 }); k.group({ at: [4.2, 3, 2.6], rot: [0, 8, -7] }, () => { k.box(4.4, 2.9, 0.16, flat('#ffe066')); k.sign({ at: [0, 1.4, 0.12], size: [4.1, 2.5], text: 'NOT THE\nREAL ONE', font: 'hand', fg: DARK, bg: '#ffe066' }); });
  }));
}

/** Between the road and the shelf: a snow globe with a complaint inside, postcards, and a ride for one fish. */
function island(k: TrackKit): void {
  const [x, z] = [68.6, -33.6]; k.add(G.extrude([[-7, 5.1], [-3.9, 0], [-1.8, -4], [1.8, -4], [3.9, 0], [7, 5.1]], 11), { mat: 'flat', only: 'collision', at: [x, 5.5, z], rot: [90, 0, 0] });
  k.deco(() => {
    k.lathe([[4.5, 0], [4.7, 0.7], [4.1, 1.3], [3.8, 2.1], [4.05, 2.5], [4.05, 2.9], [0, 2.9]], { ...shine('#e0564f', [x, 0, z]), sides: 26 }); k.torus(4.35, 0.24, { ...shine('#fff3dc', [x, 1.1, z]), seg: 26, sides: 6 }); k.ball(4.5, { mat: 'tankglass', at: [x, 6.3, z], seg: 24, solid: false });
    k.ball(3.7, flat('#f4fbff', [x, 2.9, z], { scale: [1, 0.28, 1], seg: 18 })); k.group({ at: [x - 1.4, 3.6, z + 1.2], rot: -120 }, () => { k.ball(1.4, { ...flat('#dff1fb'), part: 0.5, seg: 14 }); k.cyl(0.62, 0.9, { ...flat('#c3e2f2', [0, 0.1, 0.9], { rot: [90, 0, 0] }), sides: 12 }); k.cyl(0.44, 0.92, { ...flat(DARK, [0, 0.1, 0.92], { rot: [90, 0, 0] }), sides: 12 }); });
    for (const [px, pz, s] of [[1.9, 1.2, 1], [-2.5, -0.9, 0.7], [2.3, -0.6, 0.6]] as V3[]) for (let i = 0; i < 3; i++) k.cone((0.9 - i * 0.22) * s, 1.1 * s, { ...flat('#3f9e6e', [x + px, 3.6 + i * 0.6 * s, z + pz]), sides: 8 });
    k.box(6.6, 1.5, 0.3, flat('#ffe9b8', [x + 1.4, 0.5, z - 4.55], { rot: 163 })); k.sign({ at: [x + 1.35, 1.25, z - 4.74], rot: 163, size: [6.2, 1.2], text: 'DO NOT SHAKE THE CAT', fg: DARK, bg: '#ffe9b8' });
  });
  k.spectator([x + 0.5, 3.75, z - 0.9], 145, { pose: 'sit' });
  for (const j of [0, 1]) k.mover(`flurry${j}`, { solid: false, motion: (t, p, q) => { p.set(x, 6.3 + 0.3 * Math.sin(t * 0.8 + j), z); turn(q, 8 * Math.sin(t * 0.6 + j), t * (j ? -46 : 62), 10 * Math.cos(t * 0.5)); }, build: () => { for (let i = 0; i < 22; i++) { const a = i * 2.4 + j, u = ((i * 0.618 + j * 0.3) % 1) * 1.7 - 0.7, r = Math.sqrt(1 - Math.min(0.9, u * u)) * (2.4 + (i % 3) * 0.6); k.ball(0.11 + (i % 3) * 0.03, flat('#ffffff', [Math.sin(a) * r, u * 3.4, Math.cos(a) * r], { seg: 4, solid: false })); } } });
  // cards. "Weather wet, food excellent, food swam off"
  k.mover('postcards', { solid: false, motion: (t, p, q) => { p.set(60.4, 0, -33.2); turn(q, 0, t * 24, 0); }, build: () => {
    k.cyl(1.2, 0.3, { ...shine('#8b99ab'), sides: 12 }); k.cyl(0.16, 8.4, { ...shine('#8b99ab'), sides: 7 }); const seas: Hex[] = ['#3aa7e0', '#ff9430', '#58c8d6', '#9b7bf0', '#ff7fb6', '#3f9e6e'];
    for (let f = 0; f < 5; f++) k.group({ rot: f * 72 }, () => { for (let r = 0; r < 5; r++) { const c = seas[(f * 2 + r * 5) % 6], y = 1.2 + r * 1.32; k.box(1.7, 1.16, 0.06, flat(MILK, [0, y, 1.14], { rot: [-6, 0, 0] })); k.box(1.5, 0.96, 0.06, flat(c, [0, y + 0.1, 1.17], { rot: [-6, 0, 0] })); if ((f + r) % 3 === 0) k.ball(0.26, flat('#ffe066', [0.4, y + 0.76, 1.2], { scale: [1, 1, 0.2], seg: 8 })); else if ((f + r) % 3 === 1) { k.ball(0.28, flat('#ff6f5c', [-0.1, y + 0.55, 1.22], { scale: [1.5, 0.8, 0.2], seg: 8 })); k.cone(0.24, 0.34, { ...flat('#ff6f5c', [-0.42, y + 0.55, 1.22], { rot: [0, 0, -90] }), scale: [1, 1, 0.2], sides: 4 }); } else k.box(1.5, 0.36, 0.07, flat('#ffe9b8', [0, y + 0.1, 1.18], { rot: [-6, 0, 0] })); } });
    for (const q of [0, 180]) k.group({ rot: q }, () => { k.box(3.6, 1.6, 0.14, flat('#e85d5a', [0, 8, 0.1])); k.sign({ at: [0, 8.8, 0.2], size: [3.4, 1.4], text: 'WISH YOU\nWERE FISH', fg: MILK, bg: '#e85d5a' }); });
  } });
  // the ride. he has been on it since the doors closed
  k.deco(() => { k.box(4.6, 0.9, 3, shine('#ffc94a', [54, 0, -31.2], { rot: 8 })); k.box(1.1, 4.8, 0.9, shine('#e85d5a', [51.4, 0.4, -29.9])); k.box(3.6, 1.7, 0.3, flat('#e85d5a', [51.5, 5.1, -30.1], { rot: 150 })); k.sign({ at: [51.6, 5.95, -30.3], rot: 150, size: [3.3, 1.4], text: 'RIDES\n1 FISH', fg: '#ffe066', bg: '#e85d5a' }); });
  k.mover('kiddie ride', { solid: false, motion: (t, p, q) => { p.set(54.2, 2.1 + 0.16 * Math.sin(t * 5.2), -31.2); turn(q, 11 * Math.sin(t * 2.6), 118, 4 * Math.sin(t * 1.3)); }, build: () => {
    k.cyl(0.34, 1.6, { ...shine('#b9c4d0', [0, -1.5, 0]), sides: 8 }); const w = (at?: V3, o = {}) => shine('#4c8fe0', at, { id: 0.3, ...o }); k.ball(1.5, { ...w([0, 0.9, 0.2]), scale: [0.92, 0.86, 1.35], seg: 16 }); k.ball(1.3, flat(MILK, [0, 0.52, 0.42], { scale: [0.92, 0.72, 1.3], seg: 12 })); k.tube([[0, 1, -1.5], [0, 1.3, -2.4], [0, 2.1, -2.9]], (v) => 0.62 - 0.32 * v, { ...w(), sides: 8 }); for (const q of [-1, 1]) { k.ball(0.8, { ...w([q * 0.62, 2.3, -3], { rot: [0, q * 28, q * 24] }), scale: [1.1, 0.22, 0.6], seg: 8 }); k.ball(0.26, flat(MILK, [q * 0.92, 1.3, 1.5], { seg: 8 })); k.ball(0.16, flat(DARK, [q * 1.02, 1.32, 1.66], { seg: 6 })); k.tube([[q * 0.1, 2.1, 0.9], [q * 0.8, 2.5, 0.8]], 0.1, { ...shine('#ffc94a'), sides: 5 }); } k.tube([[-0.7, 0.55, 1.9], [0, 0.3, 2.15], [0.7, 0.55, 1.9]], 0.08, { ...flat(DARK), sides: 4 });
    k.group({ at: [0, 1.95, -0.35] }, () => H.catFigure(k, '#f39a4a', { size: 2.3, mood: 'grin', n: 12 }));
  } });
}

/** Stock that would not fit anywhere else. */
function ceiling(k: TrackKit): void {
  k.deco(() => { for (const x of [103, 88, 69]) S.bunting(k, [x, 15.6, -63], [x, 15.6, -12], { sag: 2.2, kind: 'fish', count: 16, scale: 0.55 }); for (const [x, z] of [[82.5, -47], [97, -40], [72, -44], [60, -49]] as P2[]) k.tube([[x, 17, z], [x, 13, z]], 0.05, { ...flat(MILK), sides: 3, straight: true, step: 99 }); });
  k.mover('inflatables', { solid: false, motion: (t, p, q) => { p.set(0, 0.2 * Math.sin(t * 0.9), 0); turn(q, 0, 0, 0); }, build: () => {
    k.group({ at: [82.5, 12.6, -47], rot: 62 }, () => { k.ball(2.4, { ...shine('#4c8fe0', [0, 0, 0], { id: 0.3 }), scale: [0.95, 0.85, 1.5], seg: 18 }); k.ball(2.1, { ...flat(MILK, [0, -0.45, 0.3]), scale: [0.95, 0.75, 1.45], seg: 14 }); for (const q of [-1, 1]) { k.ball(0.42, { mat: 'eye', at: [q * 1.7, 0.4, 2], seg: 10 }); k.ball(1.2, { ...shine('#4c8fe0', [q * 1, 1.3, -4.3], { rot: [0, q * 26, q * 26] }), scale: [1.1, 0.22, 0.6], seg: 9 }); k.ball(1.1, { ...shine('#4c8fe0', [q * 2.5, -0.7, 0.4], { rot: [0, q * 26, q * -30] }), scale: [1.1, 0.22, 0.6], seg: 9 }); } k.tube([[0, 0.1, -3], [0, 0.7, -4], [0, 1.4, -4.6]], (v) => 0.9 - 0.5 * v, { ...shine('#4c8fe0'), sides: 8 }); });
    k.group({ at: [97, 12.4, -39.6], rot: 96 }, () => { k.ball(1.9, { mat: 'paper', tint: '#ffd43b', seg: 16 }); for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - y * y), a = i * 2.4; if (Math.cos(a) * r > 0.72) continue; k.cone(0.2, 0.62, { ...flat('#ff9430', [Math.sin(a) * r * 1.8, y * 1.8, Math.cos(a) * r * 1.8], { rot: [Math.acos(y) / RAD, a / RAD, 0] }), sides: 5 }); } for (const q of [-1, 1]) k.ball(0.6, { mat: 'eye', at: [q * 0.72, 0.5, 1.45], seg: 12 }); k.torus(0.34, 0.15, { ...flat('#ff7fb6', [0, -0.45, 1.86], { rot: [90, 0, 0] }), seg: 12, sides: 6 }); });
    k.group({ at: [72, 12.2, -44], rot: 74 }, () => { k.torus(1.9, 0.72, { ...shine('#ff7fb6', [0, 0, 0], { rot: [64, 0, 0] }), seg: 22, sides: 9 }); for (let i = 0; i < 6; i++) { const a = i * 60 * RAD; k.ball(0.4, flat(MILK, [Math.sin(a) * 1.9, Math.cos(a) * 1.9 * 0.9, 0.55 + Math.cos(a) * -0.85], { scale: [1, 1, 0.5], seg: 7 })); } });
    k.group({ at: [60, 12.2, -49], rot: 70, scale: 1.7 }, () => plush(k, 3, '#58c8d6', MILK));
  } });
}
