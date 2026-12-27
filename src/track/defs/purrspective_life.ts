// Who lives on PURRSPECTIVE, and what they have left lying about: everything small, in the order of the lap. Nothing here is solid.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { catWindow, chimney, ears, facade, kitty, lamp, pane, plate, pot, steps, tree, washing, win } from './purrspective_house.ts';
import type { Pastel } from './purrspective_look.ts';
import { PASTELS } from './purrspective_look.ts';
import { on } from './purrspective_paper.ts';
import { last, RAD, spotAt, stance } from './purrspective_path.ts';
import type { Plan } from './purrspective_plan.ts';
import { paper } from './purrspective_plan.ts';

type P2 = [number, number];
const LIGHT = '#ffd39a';
const oval = (rx: number, ry: number, x = 0, y = 0, n = 14): P2[] => Array.from({ length: n }, (_, i): P2 => [x + Math.cos((i / n) * 6.2832) * rx, y + Math.sin((i / n) * 6.2832) * ry]);

/** A paw print as a relief on a wall (facing +z). */
export function paw(k: TrackKit, at: V3, s: number, mat: string, tint?: string, small = false): void {
  const cut = small ? pane : plate; k.group({ at, scale: [s, s, 1] }, () => k.deco(() => { k.add(cut(oval(0.62, 0.48, 0, -0.32, small ? 10 : 14), 0.05), { mat, tint }); for (const i of [-1.5, -0.5, 0.5, 1.5]) k.add(cut(oval(0.21, 0.29, i * 0.48, 0.52 - Math.abs(i) * 0.17, small ? 7 : 10), 0.05), { mat, tint }); }));
}
/** The outline of a fish that swims along +x, two units long. */
const FISH: P2[] = [[1, 0], [0.55, 0.34], [0, 0.42], [-0.5, 0.22], [-1, 0.46], [-0.86, 0], [-1, -0.46], [-0.5, -0.22], [0, -0.4], [0.55, -0.3]];
export const fish = (k: TrackKit, mat: string, o: { at?: V3; rot?: V3; scale?: number } = {}): void => { k.group(o, () => k.deco(() => { k.extrude(FISH, 0.3, { mat }); for (const q of [-1, 1]) k.ball(0.08, { mat: 'dusk', at: [0.62, 0.08, q * 0.15], seg: 6 }); })); };
/** A long banner on a wall, with a tail and a paw. It hangs from y = 0. */
function banner(k: TrackKit, at: V3, w: number, h: number, mat: Pastel, sign: Pastel): void {
  k.group({ at }, () => k.deco(() => { k.cyl(0.14, w + 0.9, { mat: 'milkW', at: [-w / 2 - 0.45, 0, 0.35], rot: [0, 0, -90], sides: 6 }); k.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [0, -h + w * 0.5], [-w / 2, -h]], 0.1, { mat: `${mat}W`, at: [0, 0, 0.35] }); paw(k, [0, -h * 0.3, 0.4], w * 0.42, `${sign}W`); k.box(w, 0.5, 0.05, { mat: `${sign}W`, at: [0, -h * 0.62, 0.41] }); }));
}
/** A clipped hedge along x. Every now and then the gardener could not resist. */
function hedge(k: TrackKit, L: number, mat = 'leafMint'): void {
  k.deco(() => { k.box(L, 1.35, 1.2, { mat }); const n = Math.max(1, Math.round(L / 5.5)); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * L; k.ball(0.8, { mat, at: [x, 1.75, 0], seg: 12, squash: 0.92 }); ears(k, [x, 2.2, 0], 0.62, 0.8, mat, mat); } });
}

/** Everything that has its feet on the ground, or thinks so. (The people of the ceiling are built with it, see `gardenLife`.) */
export function life(k: TrackKit, L: Plan): void { terraceLife(k); wallLife(k); westLife(k); plazaLife(k, L); fallLife(k, L); eastLife(k, L); doorLife(k, L); skyLife(k); }

export function terraceLife(k: TrackKit, free: (x: number, z: number) => boolean = () => false): void {
  for (const [x, z] of [[-11.3, -64], [11.3, -64], [-11.3, -7], [11.3, -7], [-11.3, 34], [11.3, 34], [-11.3, 68]] as const) if (!free(x, z)) { lamp(k, [x, 0, z], 4.4); }
  for (const x of [-11.3, 11.3]) { k.light([x, 5, -7], LIGHT, { intensity: 0.9, radius: 13 }); k.light([x, 5, 34], LIGHT, { intensity: 0.9, radius: 13 }); }
  for (const q of [-1, 1]) {
    k.group({ at: [q * 21.6, 0, 16], rot: 90 }, () => hedge(k, 22)); k.group({ at: [q * 21.8, 0, -66], rot: 90 }, () => hedge(k, 11, 'leafRose')); pot(k, [q * 11, 0, 11.4], 1.7, q > 0 ? 'leafRose' : 'leafMint'); pot(k, [q * 11, 0, 0.6], 1.7, q > 0 ? 'leafRose' : 'leafMint');
    // the pedestals of the two that watch the start, as seen by whoever comes home
    k.group({ at: [q * 14.5, 0.1, 2.77], rot: 180 }, () => { paw(k, [0, 0.68, 0], 0.72, q > 0 ? 'milkW' : 'roseW'); }); k.deco(() => { k.box(7.4, 0.3, 7.4, { mat: 'milkW', at: [q * 14.5, 0, 6] }); });
    // a boat in one pool, a bridge over the other
    if (q > 0) { k.group({ at: [16.5, 0.24, -31], rot: 24 }, () => k.deco(() => { k.extrude([[-1.5, 0.6], [-1, 0], [1, 0], [1.5, 0.6]], 1, { mat: 'roseW' }); k.cyl(0.05, 2.6, { mat: 'trunk', at: [0, 0.4, 0], sides: 5 }); k.extrude([[0.1, 1], [1.4, 1], [0.1, 2.9]], 0.05, { mat: 'milkW' }); k.group({ at: [-0.7, 0.5, 0], rot: 90, scale: 0.62 }, () => kitty(k, 'loaf', 'milkW')); })); }
    else k.group({ at: [-16.5, 0, -30] }, () => k.deco(() => { const P: P2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([-6 + 12 * u, 0.3 + 2.1 * Math.sin(u * Math.PI)]); } k.extrude([...P, ...P.slice().reverse().map(([x, y]): P2 => [x * 0.94, y - 0.5])], 1.8, { mat: 'peachW' }); for (const z of [-0.85, 0.85]) k.tube(P.filter((_, i) => i % 2 === 0).map(([x, y]): V3 => [x, y + 0.8, z]), 0.09, { mat: 'milkW', sides: 5, step: 1 }); k.group({ at: [0, 2.4, 0], rot: 90, scale: 0.9 }, () => kitty(k, 'loaf', 'dark')); }));
  }
  // petals fall from the trees down here, too: up to the ceiling, which to them is down
  k.mover('petals', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(Math.sin(t * 0.3) * 0.8, (t * 0.9) % 17, Math.cos(t * 0.23) * 0.8); q.identity(); }, build: () => {
    for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * k.rng.range(10.5, 21), y = k.rng.range(-17, 0), z = k.rng.range(-58, 44), r: V3 = [k.rng.range(0, 90), k.rng.range(0, 360), 0]; for (const h of [0, 17, 34]) k.cyl(0.2, 0.03, { mat: 'leafRose', at: [x, y + h, z], rot: r, sides: 5 }); }
  } });
}

export function wallLife(k: TrackKit): void {
  on(k, 39.5, 174.6, 0, () => washing(k, [-4, 0, 0], [4.4, 0, 0.6], 3.1, 5)); for (const [x, t] of [[30.6, 169.5], [-13.2, 171.6], [-13.4, 193], [50, 189], [25, 211]] as const) on(k, x, t, 0, () => lamp(k, [0, 0, 0], 3.6));
  for (const [x, t, yaw, h] of [[47, 189.5, 220, 0], [-13.6, 180, 60, 0], [31.6, 210, 200, 0], [12.5, 171.5, 250, 0]] as const) on(k, x, t, yaw, () => k.group({ scale: 1.15 }, () => kitty(k, yaw % 40 ? 'curl' : 'sit', yaw % 40 ? 'peachW' : 'milkW')), h);
  on(k, 56, 172.5, 90, () => hedge(k, 9)); on(k, -20.2, 206, 90, () => hedge(k, 9, 'leafRose')); for (const [x, t] of [[33.6, 173.2], [-10.6, 159.8], [12.2, 159.8]] as const) on(k, x, t, 0, () => pot(k, [0, 0, 0], 1.5, x > 20 ? 'leafRose' : 'leafGold'));
  // the pool hangs on the wall like a picture, and its fish do not see the problem
  const c = paper.on(19, 163.6, 0.3); for (let i = 0; i < 2; i++) k.mover(`fish ${i}`, { solid: false, motion: (t, p, q) => { const n = t / 2.6 + i * 0.5, u = (n % 1) * 1.7, s = Math.floor(n) % 2 ? 1 : -1, a = (Math.PI * u - Math.PI / 2) / 2; p.set(c[0] + s * (u - 0.5) * 4.4, c[1] + (i ? 1.1 : -0.8), c[2] + (u < 1 ? 0.6 - 3.4 * Math.sin(Math.PI * u) : 3)); q.set(0, Math.sin(-a), 0, Math.cos(a)); if (s < 0) q.set(Math.cos(a), 0, Math.sin(a), 0); }, build: () => fish(k, i ? 'coral' : 'leafGold', { rot: [90, 0, 0] }) });
}

/** On the ceiling. It is only a ceiling for those below. */
export function gardenLife(k: TrackKit, L: Plan, left: P2[]): void {
  // the reception: a desk, a bell, keys that hang upward for you and me, and nobody in a hurry
  on(k, 27.6, 245, 90, () => k.deco(() => {
    k.box(5.4, 1.35, 1.3, { mat: 'peachW' }); k.box(6, 0.22, 1.8, { mat: 'milkW', at: [0, 1.35, 0] }); paw(k, [0, 0.72, 0.65], 0.5, 'milkW'); k.box(9, 0.06, 3.4, { mat: 'roseW', at: [0, 0.02, 2.2] }); k.lathe([[0.42, 0], [0.38, 0.22], [0.2, 0.38], [0, 0.42]], { mat: 'sand', at: [1.4, 1.57, 0.2], sides: 14 }); k.ball(0.09, { mat: 'sand', at: [1.4, 2.03, 0.2], seg: 8 });
    k.group({ at: [-0.3, 0.5, -1.1], scale: 1.15 }, () => { kitty(k, 'sit', 'milkW'); k.cyl(0.3, 0.3, { mat: 'roseW', at: [0, 1.62, 0.05], sides: 12 }); }); k.box(5.4, 3.6, 0.3, { mat: 'lilacW', at: [0, 0, -2.6] }); ears(k, [0, 3.55, -2.6], 1.1, 3.6, 'lilacW'); for (let i = 0; i < 10; i++) { const x = ((i % 5) - 2) * 0.95, y = 2.2 + Math.floor(i / 5) * 0.9; k.cyl(0.05, 0.16, { mat: 'milkW', at: [x, y, -2.45], rot: [90, 0, 0], sides: 5 }); if (i !== 3 && i !== 5) { k.torus(0.12, 0.035, { mat: 'sand', at: [x, y - 0.14, -2.36], rot: [90, 0, 0], seg: 8, sides: 4 }); k.box(0.07, 0.4, 0.06, { mat: 'sand', at: [x, y - 0.64, -2.36] }); } }
    lamp(k, [-3.6, 0, 0], 2.7); pot(k, [3.7, 0, 0], 1.5, 'leafGold'); k.group({ at: [2.6, 0, -1.4] }, () => { k.box(0.9, 1, 0.5, { mat: 'skybW' }); k.box(0.5, 0.2, 0.12, { mat: 'milkW', at: [0, 1, 0] }); }); k.group({ at: [3.5, 0, -1.2] }, () => k.box(0.7, 0.7, 0.45, { mat: 'mintW' }));
  }));
  for (const [x, t] of [[30.6, 234], [30.6, 262], [30.6, 283], [49.6, 240], [49.6, 262], [49.6, 284], [49.8, 304], [13.8, 246], [13.8, 272], [13.8, 298], [2.4, 262], [2.4, 288], [2.2, 318]] as const) on(k, x, t, 0, () => lamp(k, [0, 0, 0], 3.8));
  on(k, -19.4, 249, 90, () => hedge(k, 16)); on(k, -19.4, 304, 90, () => hedge(k, 14, 'leafGold')); on(k, 55.4, 258, 90, () => hedge(k, 15, 'leafRose')); on(k, 22, 280, 0, () => hedge(k, 9)); on(k, 55, 284, 90, () => hedge(k, 11));
  // a picnic. The cake is on the ceiling; from here it looks right
  on(k, -7.5, 271, 25, () => k.deco(() => { k.box(5, 0.06, 4, { mat: 'milkW' }); for (let i = 0; i < 6; i++) k.box(0.8, 0.07, 0.8, { mat: 'roseW', at: [(i % 3) * 1.6 - 1.6, 0, Math.floor(i / 3) * 1.6 - 0.8] }); k.cyl(0.6, 0.45, { mat: 'milk', at: [0.2, 0.08, 0.2], sides: 14 }); k.cyl(0.62, 0.14, { mat: 'rose', at: [0.2, 0.5, 0.2], sides: 14 }); k.ball(0.13, { mat: 'coral', at: [0.2, 0.72, 0.2], seg: 8 }); k.group({ at: [-1.7, 0.05, -0.3], rot: 80 }, () => kitty(k, 'sit', 'dark')); k.group({ at: [1.7, 0.05, 0.9], rot: 250 }, () => kitty(k, 'loaf', 'peachW')); }));
  for (const [x, t, yaw, pose, c] of [[18.4, 283.5, 200, 'curl', 'milkW'], [29.5, 270, 90, 'loaf', 'dark'], [51.6, 249, 250, 'curl', 'peachW'], [0, 334, 180, 'sit', 'milkW'], [51.4, 292, 270, 'sit', 'dark']] as const) on(k, x, t, yaw, () => k.group({ scale: 1.2 }, () => kitty(k, pose, c)));
  for (const [x, t, c] of [[51.2, 231, 'leafRose'], [29, 231, 'leafGold'], [13.6, 230, 'leafMint'], [30, 300, 'leafRose'], [13.6, 318, 'leafGold']] as const) on(k, x, t, 0, () => pot(k, [0, 0, 0], 1.7, c));
  // somebody fishes. The water is a little far down, the fish think so, too
  const t = 389, x = left.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1] - 1, p = paper.on(x, t), tip: V3 = [-17.4, 14.2, -16.5]; on(k, x, t, 140, () => k.group({ scale: 1.35 }, () => kitty(k, 'sit', 'milkW', { hood: 'roseW' }))); on(k, x + 1.7, t - 1, 0, () => k.deco(() => { k.cyl(0.4, 0.7, { mat: 'skybW', r2: 0.52, sides: 12 }); k.group({ at: [0, 1.05, 0], rot: [0, 40, 70] }, () => fish(k, 'leafGold', { scale: 0.5 })); }));
  k.deco(() => { k.tube([[p[0] + 0.3, p[1] - 1, p[2] - 0.4], [(p[0] + tip[0]) / 2 + 0.2, 14.6, (p[2] + tip[2]) / 2], tip], (u) => 0.1 - 0.06 * u, { mat: 'trunk', sides: 5, step: 1 }); k.cyl(0.025, 13.6, { mat: 'milkW', at: [tip[0], 0.6, tip[2]], sides: 4 }); k.ball(0.28, { mat: 'coral', at: [tip[0], 0.45, tip[2]], seg: 10 }); });
}

export function westLife(k: TrackKit): void {
  // the west house is a floor while you run on it, so somebody has put things on it
  const wall = (y: number, z: number, yaw: number, fn: () => void) => { const a = yaw * RAD; k.group({ at: [-34.2, y, z], rot: stance([-1, 0, 0], [0, -Math.cos(a), Math.sin(a)]) }, fn); };
  wall(-1, -71.6, 0, () => tree(k, 9, 'leafRose', { solid: false, kind: 'cat' })); wall(-22, -71.8, 0, () => tree(k, 7, 'leafGold', { solid: false, kind: 'flame' })); wall(-12, -44, 0, () => tree(k, 7.5, 'leafMint', { solid: false, kind: 'cloud' }));
  for (const [y, z] of [[-7, -67.4], [-18, -45.6], [-17, -67.4], [0, -45.6]] as const) wall(y, z, 0, () => lamp(k, [0, 0, 0], 3.4)); wall(-8.6, -69.6, 40, () => k.group({ scale: 1.3 }, () => kitty(k, 'curl', 'milkW'))); wall(-6.5, -44, 160, () => k.group({ scale: 1.2 }, () => kitty(k, 'sit', 'peachW'))); wall(-13.6, -71.4, 90, () => washing(k, [-3, 0, 0], [3, 0, 0.4], 2.8, 4));
  k.light([-37.5, -7, -67.4], LIGHT, { intensity: 1, radius: 12 }); k.light([-37.5, -18, -45.6], LIGHT, { intensity: 1, radius: 12 });
  // the long side of the palace over the stairs
  k.group({ at: [-22.5, -60, 12], rot: 270 }, () => { const gaps = [-51.8, -23.5, 4.7, 33]; gaps.forEach((x, i) => banner(k, [x, 47.6, 0.1], 3.6, 17 - (i % 2) * 3, (['rose', 'skyb', 'mint', 'lilac'] as const)[i], 'milk')); for (const x of [-37.6, 18.8]) k.group({ at: [x, 25.4, 0] }, () => k.deco(() => { k.box(17, 0.6, 2.4, { mat: 'milkW', at: [0, -0.6, 1.2] }); for (let i = 0; i < 13; i++) k.cyl(0.13, 1.2, { mat: 'milkW', at: [(i - 6) * 1.35, 0, 2.2], sides: 6 }); k.box(17, 0.25, 0.4, { mat: 'milkW', at: [0, 1.2, 2.2] }); for (const e of [-1, 1]) k.extrude([[0, -0.6], [2.2, -0.6], [0, -3]], 0.7, { mat: 'milkW', at: [e * 6.5, 0, 0], rot: -90 }); pot(k, [-7.4, 0, 1.3], 1.8, 'leafRose'); pot(k, [7.4, 0, 1.3], 1.8, 'leafMint'); })); });
  // inside the yawning cat it is night: the way through leads under stars
  k.deco(() => { k.quad([-53.6, -26.05, -49.5], [-68, -26.05, -49.5], [-68, -26.05, -24.9], [-53.6, -26.05, -24.9], { mat: 'dusk' }); for (let i = 0; i < 30; i++) { const s = 0.2 + 0.32 * k.rng.next() ** 2, P: P2[] = Array.from({ length: 8 }, (_, j): P2 => { const a = (j / 8) * 6.2832, r = j % 2 ? s * 0.34 : s; return [Math.cos(a) * r, Math.sin(a) * r]; }); k.extrude(P, 0.04, { mat: 'lit', at: [k.rng.range(-67.4, -54.2), -26.09, k.rng.range(-49, -25.6)], rot: [90, 0, 0] }); } k.cyl(1.7, 0.03, { mat: 'lit', at: [-57, -26.1, -44], sides: 28 }); k.cyl(1.5, 0.04, { mat: 'dusk', at: [-56.2, -26.12, -43.7], sides: 28 }); });
  k.light([-60.6, -28.4, -31], LIGHT, { intensity: 1, radius: 13 }); k.light([-60.4, -28.4, -44], '#d9b8ff', { intensity: 1, radius: 13 });
  // on the landing court: a deck chair, for whoever arrives by air
  k.group({ at: [-84.6, -25, -34], rot: 100 }, () => k.deco(() => { k.box(1.9, 0.12, 3.2, { mat: 'skybW', at: [0, 0.55, 0] }); k.group({ at: [0, 0.6, -1.5], rot: [-42, 0, 0] }, () => k.box(1.9, 1.9, 0.12, { mat: 'skybW' })); for (const x of [-0.8, 0.8]) for (const z of [-1.3, 1.3]) k.cyl(0.07, 0.6, { mat: 'trunk', at: [x, 0, z], sides: 5 }); k.group({ at: [0, 0.62, 0.1], scale: 1.1 }, () => kitty(k, 'curl', 'peachW')); k.cyl(0.08, 4, { mat: 'trunk', at: [1.5, 0, -0.8], sides: 6 }); k.lathe([[2.3, 0], [1.4, 0.6], [0, 0.95]], { mat: 'roseW', at: [1.5, 3.4, -0.8], sides: 12 }); }));
}

/** The plaza is the face of a clock. The cat in the middle is the only one who can read it. */
export function plazaLife(k: TrackKit, L: Plan): void {
  const [x, y, z] = L.T; k.group({ at: L.T }, () => k.deco(() => {
    for (let i = 0; i < 12; i++) { const a = i * 30 + 15; k.group({ rot: [0, a, 0] }, () => k.group({ at: [0, 0.035, 16.3], rot: [-90, 0, 0] }, () => paw(k, [0, 0, -0.045], i % 3 ? 0.75 : 1.25, i % 3 ? 'mint' : 'lilac'))); }
    for (const [h, r] of [[1.15, 3.05], [7.6, 2.5]] as const) k.torus(r, 0.2, { mat: 'roseW', at: [0, h, 0], seg: 28, sides: 6 }); k.torus(3.05, 0.42, { mat: 'skybW', at: [0, 8.75, 0], seg: 32, sides: 8 }); for (const a of [0, 90, 180, 270]) k.ball(0.62, { mat: 'sand', at: [Math.sin(a * RAD) * 3.4, 8.3, Math.cos(a * RAD) * 3.4], seg: 18 });
    for (let i = 0; i < 14; i++) { const a = i * 51.4, h = 1.9 + i * 0.4; k.group({ rot: [0, a, 0] }, () => fish(k, (['skybW', 'roseW', 'milkW', 'sandW'] as const)[i % 4], { at: [0, h, 3.1 - (0.8 * h) / 8.6], rot: [0, 0, 24], scale: 0.72 })); } // they swim up the column, round and round
    for (let i = 0; i < 6; i++) pot(k, [Math.sin(i * 60 * RAD + 0.5) * 4.55, 0.02, Math.cos(i * 60 * RAD + 0.5) * 4.55], 1.35, i % 2 ? 'leafRose' : 'leafGold');
  }));
  k.light([x + 5, y + 4, z + 5], LIGHT, { intensity: 0.8, radius: 14 });
  for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { const g = spotAt(L.quay, 15.5 + i * 13, q * 8.6); k.group({ at: g.at, rot: g.rot[1] }, () => { k.deco(() => k.cyl(0.5, 4, { mat: 'sandW', at: [0, -4, 0], sides: 10 })); lamp(k, [0, 0, 0], 3.4); }); } // between the stone cats
}

export function fallLife(k: TrackKit, L: Plan, free: (x: number, y: number) => boolean = () => false): void {
  // where the pool turns into the fall the water foams, right across the road
  { const g = spotAt(L.fall, 0, 0), w = L.fall[0].w + 0.05, f = G.shape(), n = 30; for (let i = 0; i <= n; i++) { const x = -w + (2 * w * i) / n, a = 0.62 + 0.3 * Math.sin(i * 1.9) + 0.16 * Math.sin(i * 4.3), b = 0.7 + 0.34 * Math.sin(i * 1.3 + 2) + 0.18 * Math.sin(i * 3.7); G.vert(f, x, 0.06, -a, 0, 1, 0, x, 0); G.vert(f, x, 0.12, b, 0, 1, 0, x, 1); if (i) f.i.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } k.group({ at: g.at, rot: g.rot }, () => k.add(f, { mat: 'puff', solid: false })); }
  // people live in the cliffs, on both sides of the noise
  k.group({ at: [-44, 0, -204.5] }, () => { for (const [x, y, n] of [[-17.4, -27, 0], [-12.6, -23, 1], [-17.4, -15, 2], [-12.6, -9, 3], [-17.4, -2, 4], [-12.6, 5, 5], [-17.4, 13, 6], [-12.6, 19, 7], [12.4, -29, 8], [16.8, -25, 9], [12.6, 10, 2]] as const) if (!free(x - 44, y)) win(k, [x, y, 0], 2, 3.8, { lit: n % 3 === 0, cat: n % 4 === 1, box: n % 3 === 1 ? 'leafRose' : undefined, balcony: n % 3 === 2 ? 'milkW' : undefined }); });
  k.group({ at: [-13, 0, -212] }, () => { for (let i = 0; i < 12; i++) win(k, [-9 + (i % 4) * 6.4, -24 + Math.floor(i / 4) * 11, 0], 2.2, 4.4, { lit: i % 5 === 2, cat: i === 5 || i === 8, balcony: i % 4 === 1 ? 'milkW' : undefined, box: i % 4 === 3 ? 'leafGold' : undefined }); });
  k.deco(() => {
    if (!free(-63.4, 14)) k.group({ at: [-63.4, 6, -204.8] }, () => { steps(k, 7, 9, 2.6, 8, 'peachW', { at: [0, 0, 1.4], hang: 2.4 }); }); for (const [x, y, z, s] of [[-31, -32.9, -199, 1.6], [-57.6, -32.9, -199.4, 1.8], [-29.4, -32.9, -194, 1.2], [-59.4, -32.9, -193, 1.3]] as const) pot(k, [x, y, z], s * 1.2, s > 1.5 ? 'leafMint' : 'leafRose');
    for (let i = 0; i < 18; i++) { const q = i % 2 ? 1 : -1, u = Math.floor(i / 2) / 8; k.ball(1.5 - 0.75 * u, { mat: 'puff', at: [-44 + q * (9.6 + (i % 3) * 0.7), -33 + u * 9 * (i % 3 === 1 ? 0.4 : 1), -193.6 - u * 8.6], seg: 20 }); } // foam
  });
  // koi. One day one of them will reach the lake
  for (let i = 0; i < 4; i++) k.mover(`koi ${i}`, { solid: false, motion: (t, p, q) => { const n = t / 3.1 + i * 0.27, u = (n % 1) * 2.2, a = Math.PI / 4, tilt = u < 1 ? (0.5 - u) * 1.1 : 0, up = Math.sin(a), c = Math.cos(a), s2 = Math.sin(tilt / 2), c2 = Math.cos(tilt / 2); p.set(-44 + [5.9, -5.8, 6.4, -6.3][i], -21 + ((Math.floor(n) * 7 + i * 9) % 22) + 11 * Math.min(1, u), u < 1 ? -202.9 + 3.6 * Math.sin(Math.PI * u) : -209); q.set(s2 * c, s2 * up, up * c2, c * c2).normalize(); }, build: () => fish(k, ['coral', 'milk', 'leafGold', 'coral'][i], { rot: [90, 0, 0], scale: 1.15 }) });
}

export function eastLife(k: TrackKit, L: Plan): void {
  for (const s of [5, 13]) { const g = spotAt(L.hub, s, -7.2, 1.1); k.group({ at: g.at, rot: g.rot[1] }, () => lamp(k, [0, 0, 0], 2.6)); } const h = spotAt(L.hub, 20, 0, 13.4); k.group({ at: h.at, rot: L.inYaw }, () => { for (const r of [0, 180]) k.group({ rot: r }, () => { catWindow(k, [0, 0.35, 1.3], 1.05, 'lit'); for (const x of [-7, 7]) win(k, [x, -0.6, 1.25], 1.1, 2, { frame: 'milkW', cat: x < 0 }); }); });
  // more columns that come up out of the clouds when they hear you. These have ears
  const sides: Pastel[] = ['mint', 'peach', 'lilac', 'sand', 'skyb']; ([[36, -198, 14, 2], [41, -188, 17.5, 1.5], [37, -178, 11, 1.8], [45, -200, 9, 1.6], [48, -181, 13, 1.3], [16, -214, 16, 1.7], [28, -211, 12, 1.4]] as const).forEach(([x, z, y, r], i) => k.deco(() => { const own = (s: G.Shape): G.Shape => { for (let j = 0; j < s.uv.length; j += 2) { s.uv[j] = x; s.uv[j + 1] = z; } return s; }, mat = 'rise', tint = PASTELS[sides[i % 5]]; k.add(own(G.cyl(r, y + 64, { sides: 20 })), { mat, tint, at: [x, -64, z] }); k.add(own(G.sphere(r, { seg: 20, part: 0.5 })), { mat, tint, at: [x, y, z] }); for (const q of [-1, 1]) k.add(own(G.cyl(r * 0.36, r * 0.85, { r2: 0, sides: 10 })), { mat, tint, at: [x + q * r * 0.55, y + r * 0.66, z], rot: [0, 0, q * -12] }); }));
  // the island in the ribbon has a tenant on each side
  k.group({ at: L.isle }, () => {
    k.group({ rot: [0, 0, 180] }, () => { lamp(k, [0.4, 2.25, 4.8], 2.8); k.group({ at: [0.8, 2.2, -4], rot: 200, scale: 1.2 }, () => kitty(k, 'curl', 'dark')); pot(k, [6.4, 1.9, 2.6], 1.4, 'leafGold'); });
    lamp(k, [-6.4, 1.7, 4.6], 2.8); pot(k, [6, 1.45, -6.2], 1.5, 'leafGold'); k.group({ at: [-7.9, 1.5, -0.6], rot: 60, scale: 1.2 }, () => kitty(k, 'curl', 'peachW'));
  });
  // lanterns on the gantries of the bridge. They stand on their heads, like everybody here
  for (const s of [56, 70, 84]) { const g = spotAt(L.bridge, s), y = g.at[1]; k.group({ at: [g.at[0], y - 1.4, g.at[2]], rot: [0, L.outYaw, 0] }, () => { for (const q of [-1, 1]) k.group({ at: [q * 9, 0, 0], rot: [180, 0, 0] }, () => lamp(k, [0, 0, 0], 2.4)); }); }
}

/** The front door in mid-air. Somebody still delivers here. */
export function doorLife(k: TrackKit, L: Plan): void {
  const e = last(L.brink).p, a = L.outYaw * RAD; k.group({ at: [e[0] + Math.sin(a) * 1.6, 0, e[2] + Math.cos(a) * 1.6], rot: L.outYaw }, () => k.deco(() => {
    for (const z of [-1, 1]) k.group({ rot: z > 0 ? 0 : 180 }, () => {
      for (const q of [-1, 1]) { k.box(7.4, 5.2, 0.12, { mat: 'lilacW', at: [q * 5.6, 30.15, 0.98] }); k.box(0.7, 3.4, 0.5, { mat: 'sand', at: [-11.9, 17.3 + q * 13, 0.9] }); } k.box(5.4, 1.5, 0.3, { mat: 'sand', at: [0, 27.4, 0.95] }); k.box(4.4, 0.55, 0.34, { mat: 'dusk', at: [0, 27.9, 0.96] }); // letterbox, hinges
      // a closed door, as seen by a cat
      for (const [x, y, r] of [[-4.6, 5.1, 13], [2.2, 5.5, -9], [5.6, 4.9, 17]] as const) for (let i = 0; i < 4; i++) k.box(0.11, 1.8 + 0.5 * Math.sin(i * 2.1 + x), 0.05, { mat: 'lilacW', at: [x + i * 0.44, y, 0.96], rot: [0, 0, r] });
      // the mice have a door of their own
      k.add(plate([[1.1, 0], ...Array.from({ length: 9 }, (_, i): P2 => [1.1 * Math.cos((i / 8) * Math.PI), 1.3 + 1.1 * Math.sin((i / 8) * Math.PI)]), [-1.1, 0]], 0.06), { mat: 'dusk', at: [-10.4, 3, 0.82] }); for (const q of [-1, 1]) k.ball(0.13, { mat: 'lit', at: [-10.4 + q * 0.32, 4.1, 0.9], seg: 6 });
    });
    k.group({ at: [1.6, 27.7, 1.3], rot: [14, 0, 6] }, () => { k.box(2.6, 1.7, 0.08, { mat: 'milk', at: [0, -0.2, 0] }); k.box(0.4, 0.4, 0.1, { mat: 'coral', at: [0.9, 0.95, 0] }); }); // a letter
    for (const [x, z] of [[9.4, 3], [10.6, 3.5]] as const) { k.cyl(0.42, 1.2, { mat: 'milk', at: [x, 3, z], sides: 12 }); k.cyl(0.42, 0.5, { mat: 'milk', r2: 0.22, at: [x, 4.2, z], sides: 12 }); k.cyl(0.26, 0.3, { mat: 'skybW', at: [x, 4.7, z], sides: 10 }); } for (const q of [-1, 1]) pot(k, [q * 13.4, 3, 1.6], 2.6, q > 0 ? 'leafRose' : 'leafMint'); k.group({ at: [-7.6, 2.95, 5.6], rot: 30, scale: 1.5 }, () => kitty(k, 'curl', 'dark')); chimney(k, [8.6, 39.4, 0], 2.6, 'lilacW');
  }));
}

/** Paper birds. They glide in circles, because nobody has told them which way is south. */
export function skyLife(k: TrackKit): void {
  const list: [V3, number, number, number][] = [[[-4, 34, -20], 62, 0.12, 5], [[-88, 4, -34], 46, -0.15, 4], [[62, 48, -170], 58, 0.13, 5]];
  list.forEach(([c, r, w, n], i) => k.mover(`birds ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const a = t * w * 2 + i * 2, yaw = -a / 2 + (w > 0 ? 0 : Math.PI / 2), roll = w > 0 ? -0.13 : 0.13, s = Math.sin(yaw), d = Math.cos(yaw); p.set(c[0] + Math.cos(a) * r, c[1] + 5 * Math.sin(t * 0.35 + i), c[2] + Math.sin(a) * r); q.set(s * Math.sin(roll), s * Math.cos(roll), d * Math.sin(roll), d * Math.cos(roll)); }, build: () => {
    for (let j = 0; j < n; j++) { const side = j % 2 ? 1 : -1, m = Math.ceil(j / 2), s = G.shape(); for (const e of [-1, 1]) for (const f of [1, -1]) { const A: V3 = [0, 0, 0.9], B: V3 = [e * 1.9, 0.62, -0.5], C: V3 = [0, 0.05, -0.45], T = f * e > 0 ? [A, B, C] : [A, C, B], b = s.p.length / 3; for (const q of T) G.vert(s, q[0], q[1], q[2], -e * 0.3 * f, 0.95 * f, 0, 0, 0); s.i.push(b, b + 1, b + 2); } k.add(s, { mat: 'puff', at: [side * m * 3.1, j * 0.35, -m * 2.6], scale: 1.25 }); }
  } }));
}
