// MIDNIGHT AQUARIUM: what one sees through the glass of the tunnel, and what was done to the glass.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { Rng } from '../../core/rng.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { sheet } from '../props/home.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { lay, onGlass, plate } from './aquarium_halls.ts';
import { turn } from './aquarium_life.ts';
import { fishy } from './aquarium_fish.ts';
import { SEABED } from './aquarium_plan.ts';

const RAD = Math.PI / 180;
type P2 = [number, number];

export function deep(k: TrackKit, tube: Road): void { prints(k, tube); march(k); catlantis(k); wreck(k); parlour(k); cleaner(k, tube); }

/** Up the right-hand wall, over the ceiling and down on the left: [way along the tunnel, angle on the glass]. The bots know it as route "glass"; everybody else can follow the paw prints. */
export const OVER: P2[] = [[21, -26], [31, -6], [42, 8], [56, 12], [70, 12], [84, 12], [98, 16], [109, 40], [119, 72], [129, 108], [139, 146], [150, 172], [160, 194]];

function prints(k: TrackKit, tube: Road): void {
  k.prop('paw print', () => { const p = flat('#dff8ff'); k.add(H.disc(0.38, 10), { ...p, at: [0, 0.05, -0.1], rot: H.up }); for (const [x, z] of [[-0.46, 0.2], [-0.17, 0.46], [0.17, 0.46], [0.46, 0.2]] as P2[]) k.add(H.disc(0.16, 7), { ...p, at: [x, 0.05, z], rot: H.up }); });
  const spot = (s: number, a: number): { p: V3; up: V3 } => { const f = tube.at(s), g = onGlass(a), P = ([x, y]: P2): V3 => [f.right.x * x, y, f.right.z * x], [x, y, z] = P(g.at), u = P(g.up), l = Math.hypot(...u); return { p: [f.pos.x + x + (u[0] / l) * 0.12, f.pos.y + y + (u[1] / l) * 0.12, f.pos.z + z + (u[2] / l) * 0.12], up: [u[0] / l, u[1] / l, u[2] / l] }; };
  const put = (s: number, a: number, ds: number, da: number, side: number, scale = 1): void => { const q = spot(s, a), r = spot(s + ds, a + da), d: V3 = [r.p[0] - q.p[0], r.p[1] - q.p[1], r.p[2] - q.p[2]], l = Math.hypot(...d) || 1, u = q.up, w: V3 = [(d[1] * u[2] - d[2] * u[1]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (d[0] * u[1] - d[1] * u[0]) / l]; k.place('paw print', { at: [q.p[0] + w[0] * side, q.p[1] + w[1] * side, q.p[2] + w[2] * side], rot: lay(d, u), scale, solid: false }); };
  const at = (s: number): number => { for (let i = 1; i < OVER.length; i++) if (s <= OVER[i][0]) { const [a, b] = [OVER[i - 1], OVER[i]], t = (s - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return OVER[OVER.length - 1][1]; };
  k.deco(() => {
    for (let s = 23, i = 0; s < 158; s += 1.75, i++) { const da = at(s + 1) - at(s); put(s, at(s), 1, da, i % 2 ? 0.62 : -0.62, 1.15); }
    const g = new Rng('tap tap'); for (let i = 0; i < 26; i++) put(g.range(7, 19), g.range(118, 176), g.range(-1, 1), g.range(-9, 9), 0, g.range(0.7, 1.35)); for (let i = 0; i < 12; i++) put(g.range(60, 74), g.range(140, 172), g.range(-1, 1), g.range(-9, 9), 0, g.range(0.8, 1.3)); for (let i = 0; i < 11; i++) put(g.range(157, 171), g.range(-6, 30), g.range(-1, 1), g.range(-9, 9), 0, g.range(0.9, 1.4));
    // read them in this order
    for (const [s, text, w, red] of [[27, 'DO NOT TAP\nTHE GLASS', 8.4, 1], [66, 'NOT EVEN\nA LITTLE', 8, 0], [108, 'WE HEARD THAT', 9, 0], [136, 'OTTO HEARD\nIT TOO', 8, 1]] as [number, string, number, number][]) { const f = tube.at(s), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD; k.group({ at: [f.pos.x, f.pos.y + 11, f.pos.z], rot: yaw + 180 }, () => { k.box(w + 0.5, 2.9, 0.3, flat(red ? '#a3283c' : C.navy, [0, 0, -0.2])); k.sign({ at: [0, 1.45, 0], size: [w, 2.5], text, fg: C.ink, bg: C.cream, border: red ? C.red : C.navy }); for (const x of [-w * 0.32, w * 0.32]) k.tube([[x, 2.8, -0.1], [x, 3.6, -0.1]], 0.08, { ...flat(C.steel), sides: 4, straight: true }); }); }
  });
}

/** The fish are on strike. Gerald knows nothing about it. */
function march(k: TrackKit): void {
  const who: { at: V3; text: string; c: Hex; f: Hex; s: number; bg?: Hex }[] = [
    { at: [18.5, -9.6, 115], text: 'FREE\nGERALD', c: '#ffa02e', f: '#ff7a2a', s: 1.15 }, { at: [27.5, -7.4, 121], text: 'TAP YOUR\nOWN GLASS', c: '#ff7fb4', f: '#c94f8e', s: 1.25, bg: '#ffe37a' }, { at: [36.5, -9.8, 118], text: 'NOT A\nSNACK', c: '#5fd6df', f: '#2f9fb0', s: 1.1 },
    { at: [34.5, -5.2, 131], text: 'LONGER\nLUNCHES', c: '#ffd24a', f: '#e39a2a', s: 1.2, bg: '#bff3ea' }, { at: [44, -7.6, 127], text: 'GLUG!', c: '#b48cff', f: '#7d5ad6', s: 1.3 }, { at: [40.5, -9.4, 142], text: 'WE ARE NOT\nA SCREENSAVER', c: '#ff8a6a', f: '#d9503f', s: 1.2, bg: '#ffd9e6' }];
  for (const j of [0, 1]) k.mover(`march${j}`, { solid: false, motion: (t, p) => { p.set(0, 0.7 * Math.abs(Math.sin(t * 2.3 + j * 1.57)), 0); }, build: () => who.forEach((w, i) => { if (i % 2 !== j) return; const yaw = Math.atan2(4 - w.at[0], 96 - w.at[2]) / RAD; k.group({ at: w.at, rot: yaw + (i % 3 - 1) * 9, scale: w.s }, () => { fishy(k, { L: 4.4, R: 1.35, slim: 0.62, top: w.c, fin: w.f, eye: 0.55, dorsal: 0.7, pec: 0.9, seg: 9 }); k.tube([[-0.9, -1.4, 1.1], [-0.9, 3.3, 1.1]], 0.13, { ...flat(C.wood), sides: 5, straight: true }); k.box(5.4, 3.3, 0.18, flat(w.bg ?? C.cream, [-0.9, 3.1, 1.1], { rot: [0, 0, i % 2 ? 4 : -5] })); k.sign({ at: [-0.9, 4.75, 1.26], rot: [0, 0, i % 2 ? 4 : -5], size: [5.2, 3.1], text: w.text, font: 'brush', fg: i % 2 ? '#8a2440' : C.ink, bg: w.bg ?? C.cream }); k.tube([[-0.75, -0.7, 2], [0, -1, 2.2], [0.75, -0.7, 2]], 0.09, { ...flat(w.f), sides: 4 }); }); }) });
}

/** Lost city. The inhabitants looked at it, found it wet, and left. */
function catlantis(k: TrackKit): void {
  const st: Hex = '#dfe3bd', dk: Hex = '#9fb59c', gl: Hex = '#8dffdf', S = (at?: V3, o = {}) => ({ mat: 'rock', tint: st, at, ...o });
  k.deco(() => {
    k.group({ at: [54, SEABED - 0.6, 191], rot: -139 }, () => {
      for (let i = 0; i < 3; i++) k.box(34 - i * 2.6, 1.3, 16 - i * 2.4, S([0, i * 1.2, -1], { tint: i % 2 ? dk : st }));
      const column = (x: number, z: number, h: number, cap = true): void => { k.cyl(1.1, h, { ...flat(st, [x, 3.6, z]), r2: 0.94, sides: 9, flat: true }); k.torus(1.15, 0.32, { ...flat(dk, [x, 3.9, z]), seg: 14, sides: 6 }); for (let y = 2.6; y < h - 0.6; y += 2.8) k.torus(1.04, 0.1, { ...flat(dk, [x, 3.6 + y, z]), seg: 12, sides: 4 }); if (cap) { k.box(2.9, 1.7, 2.4, flat(st, [x, 3.6 + h, z], { round: 0.4 })); for (const q of [-1, 1]) { k.cone(0.55, 1, { ...flat(st, [x + q * 0.95, 5.2 + h, z]), sides: 4 }); k.tube([[x + q * 0.95, 4.65 + h, z + 1.22], [x + q * 0.6, 4.45 + h, z + 1.24], [x + q * 0.28, 4.65 + h, z + 1.22]], 0.08, { ...flat('#54685e'), sides: 4 }); } } else k.cone(0.9, 0.9, { ...flat(dk, [x + 0.15, 3.4 + h, z]), sides: 5 }); };
      [[-14, 9.6], [-9, 9.6], [-4.4, 6.2], [4.4, 9.6], [9, 9.6], [14, 3.4]].forEach(([x, h], i) => { column(x, 4.4, h, h > 9); if (i % 5) column(x, -6, i === 3 ? 4 : 9.6, i !== 3); });
      for (const [x, z] of [[-11.5, 4.4], [6.7, 4.4]] as P2[]) k.box(8.6, 1.5, 2.6, flat(dk, [x, 15.9, z])); k.add(G.extrude([[-8.5, 0], [8.5, 0], [6.2, 1.3], [2, 3], [-0.6, 3.9], [-3.4, 2.9]], 2.2), flat(st, [-9, 17.4, 3.3])); k.add(G.extrude([[-2.6, 0], [-1.2, 0.95], [0.6, 1], [1.6, 0.3], [2.7, 1.1], [2.4, 0], [2.7, -1.1], [1.6, -0.3], [0.6, -1], [-1.2, -0.95]], 0.3), shine('#e2b34a', [-10, 18.9, 5.6])); k.box(9, 1.5, 2.6, flat(st, [17.4, 1.9, 9], { rot: [0, 24, 14] })); k.cyl(1.05, 8.4, { ...flat(st, [-3, 1.4, 12], { rot: [90, 66, 0] }), sides: 9, flat: true });
      // she is still in
      k.group({ at: [0, 3.4, -1.4] }, () => { const b: Hex = '#6fb7a2', au = shine('#e2b34a'); k.box(7, 1.6, 6.4, flat(dk)); k.lathe([[2.7, 0], [2.95, 1.2], [2.4, 4], [1.6, 6.6], [1.15, 7.8], [0, 8.2]], { ...shine(b, [0, 1.6, -0.4]), sides: 16 }); for (const q of [-1, 1]) { k.tube([[q * 0.95, 7, 0.6], [q * 1.05, 4.4, 1.9], [q * 1, 1.8, 2.1]], 0.68, { ...shine(b), sides: 8 }); k.ball(0.85, { ...shine(b), at: [q * 1, 2.1, 2.7], scale: [0.9, 0.6, 1.3], seg: 9 }); k.cone(0.85, 2.6, { ...shine(b), at: [q * 1.05, 11, -0.1], rot: [0, 45, q * -9], sides: 4 }); k.ball(0.55, { mat: 'eye', at: [q * 0.72, 10.35, 1.5], seg: 14 }); k.torus(0.62, 0.09, { ...au, at: [q * 0.72, 10.35, 1.56], rot: [90, 0, 0], seg: 14, sides: 4 }); } k.ball(1.75, { ...shine(b), at: [0, 10.2, 0.2], scale: [1.08, 0.98, 1], seg: 16 }); k.ball(0.7, { ...shine(b), at: [0, 9.6, 1.7], scale: [1.1, 0.7, 0.8], seg: 9 }); k.lathe([[1.5, 0], [2.3, -0.9], [2.1, -1.2], [1.4, -0.3]], { ...au, at: [0, 8.9, 0], sides: 16 }); k.tube([[2.2, 2.2, -1.6], [3.6, 2, 0.6], [2.6, 2, 3], [0.6, 2, 3.6]], (v) => 0.5 - 0.2 * v, { ...shine(b), sides: 7 }); });
      for (const q of [-1, 1]) { k.cyl(1.1, 1.2, { ...flat(dk, [q * 6.4, 3.4, 5.6]), r2: 1.5, sides: 10 }); k.ball(1.15, lamp(gl, [q * 6.4, 4.9, 5.6], { seg: 9 })); k.ball(0.6, lamp('#d5fff2', [q * 6.4, 6.3, 5.6], { seg: 7 })); }
      k.sign({ at: [0, 2.8, 7.6], size: [8, 1.7], text: 'CATLANTIS', font: 'serif', fg: C.ink, bg: '#dfe3bd', border: '#e2b34a' });
    });
    // half a sphinx, with somebody's towel on it
    k.group({ at: [50, SEABED - 1.2, 156], rot: -95 }, () => { const s = (o: object) => ({ ...flat('#e6d6a2'), ...o }); k.ball(4.6, s({ at: [0, 1.4, -7], scale: [1, 0.95, 2.1], seg: 14 })); for (const q of [-1, 1]) { k.box(2.5, 2.3, 9, s({ at: [q * 2.9, 0.6, 3], round: 0.8 })); for (const x of [-0.7, 0, 0.7]) k.box(0.12, 1, 0.3, flat('#b59f6a', [q * 2.9 + x, 1, 7.45])); k.add(G.extrude([[0, 0], [3.4, -1.2], [4.3, 5.4], [1.4, 8.4], [0, 8.8]].map(([x, y]): P2 => [q * x, y]), 1.4), flat(q > 0 ? '#4d86a8' : '#4d86a8', [0, 3.6, -1.4])); for (let i = 0; i < 4; i++) k.box(2, 0.42, 1.6, flat('#e2b34a', [q * (3.2 + i * 0.06), 4 + i * 1.35, -1.4], { rot: [0, 0, q * 16] })); k.cone(1.05, 2.7, s({ at: [q * 1.75, 11.6, -0.9], rot: [0, 45, q * -10], sides: 4 })); k.ball(0.62, { mat: 'eye', at: [q * 1.15, 9, 2.1], seg: 12 }); k.box(1.9, 0.35, 0.5, flat('#4d86a8', [q * 1.2, 9.75, 2.2], { rot: [0, 0, q * 8] })); } k.ball(2.9, s({ at: [0, 8.6, 0], scale: [1, 1.08, 0.9], seg: 16 })); k.ball(1.1, s({ at: [0, 7.4, 2.3], scale: [1.2, 0.75, 0.7], seg: 9 })); k.box(0.9, 0.7, 0.2, flat('#b59f6a', [0, 8, 2.9])); k.add(G.extrude([[-1.6, 0], [1.6, 0], [1.8, 5.6], [-1.7, 5.4]], 0.18), { mat: 'board', at: [-3.4, 2.9, 3.4], rot: [-86, 6, 0] }); });
    for (const [x, z, s, r] of [[36, 186, 1.5, 30], [44, 145, 1.2, 70], [41.5, 170.5, 1, 200]] as [number, number, number, number][]) k.lathe([[0.5, 0], [1.4, 1.1], [1.7, 2.5], [1.1, 3.9], [0.6, 4.5], [0.62, 5.2], [0.95, 5.5], [0.8, 5.6]], { ...flat('#d98a5a', [x, SEABED + 0.4, z], { rot: [58, r, 0], scale: s }), sides: 12 });
  });
}

/** She was called Unsinkable II. Today she is a guest house. */
function wreck(k: TrackKit): void {
  k.group({ at: [-55.5, SEABED + 2.6, 197], rot: [-9, 24, -17] }, () => {
    const L = 27, B = 5.2, Hh = 7.4, beam = (u: number) => B * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.72)) ** 0.75 * (u > 0.86 ? 1 - ((u - 0.86) / 0.14) ** 2 * 0.95 : 1), sheer = (u: number) => 1.6 * (2 * u - 0.9) ** 2, wall = (q: number, d = 0) => (u: number, v: number): V3 => { const b = beam(u) - d; return [q * b * Math.sin((v * Math.PI) / 2) ** 0.62, (Hh + sheer(u)) * v ** 1.25, (u - 0.5) * L + v * (u > 0.8 ? (u - 0.8) * 16 : 0)]; };
    k.deco(() => {
      const hull = { mat: 'plank', tint: '#8fb0b4', solid: false }; k.add(sheet(20, 7, (u, v) => wall(1)(1 - u, v), L, 9), hull); k.add(sheet(20, 7, wall(-1), L, 9), hull); k.add(sheet(16, 1, (u, v): V3 => { const b = beam(u) * 0.96; return [(v * 2 - 1) * -b, Hh + sheer(u) - 1.4, (u - 0.5) * L]; }, L, 9), { mat: 'plank', tint: '#6f8d90', solid: false }); k.box(B * 1.2, 7.6, 0.4, { mat: 'plank', tint: '#7d9ca0', at: [0, 1, -L / 2 + 0.1] });
      for (const q of [-1, 1]) k.tube(Array.from({ length: 13 }, (_, i): V3 => wall(q)(i / 12, 1)), 0.32, { ...flat('#e9dcb2'), sides: 6 }); for (const v of [0.72]) for (const q of [-1, 1]) k.tube(Array.from({ length: 13 }, (_, i): V3 => wall(q, -0.12)(i / 12, v)), 0.2, { ...flat(C.coral), sides: 5 });
      // holes, planks across them, and curtains
      for (const u of [0.2, 0.36, 0.52, 0.68]) for (const q of [-1, 1]) { const [x, y, z] = wall(q, -0.12)(u, 0.86); k.group({ at: [x, y, z], rot: [0, q * 90, 0] }, () => { k.cyl(0.95, 0.24, { ...lamp('#ffc868', undefined, { rot: [90, 0, 0] }), sides: 14 }); k.torus(0.98, 0.2, { ...shine('#ffb89a', [0, 0, 0.14], { rot: [90, 0, 0] }), seg: 16, sides: 5 }); k.box(0.14, 1.8, 0.14, flat('#7a5a30', [0, -0.9, 0.2])); }); }
      k.box(6.2, 5, 7.6, { mat: 'plank', tint: '#c9d6c9', at: [0, 6.3, -7.4] }); k.box(7, 0.6, 8.4, flat(C.coral, [0, 11.2, -7.4])); for (const q of [-1, 1]) for (const z of [-9.4, -5.6]) k.box(0.3, 1.8, 1.7, lamp('#ffc868', [q * 3.05, 8.2, z]));
      k.tube([[0, 5, 3], [0.8, 25, 1.6]], (v) => 0.55 - 0.2 * v, { mat: 'plank', sides: 8, step: 3 }); k.cyl(1.5, 1.7, { ...flat(C.wood, [0.6, 18.4, 2]), r2: 1.9, sides: 12, open: true }); k.tube([[-5.5, 14, 2.4], [6.8, 15.6, 2.2]], 0.26, { mat: 'plank', sides: 6 }); k.cloth([-4.8, 13.9, 2.6], [6.2, 15.3, 2.4], [4.4, 7.4, 4], [-3.2, 8.6, 4.2], { mat: 'flagcloth', wave: 0.6, sag: 1.2, folds: 2, seg: 8 }); k.ball(0.8, lamp('#ffdf9a', [0.8, 25.6, 1.6], { seg: 8 }));
      // the captain's bones, still on duty in the crow's nest: a fish, of course
      k.group({ at: [0.7, 20.6, 2.2], rot: [0, 60, 0] }, () => { const b = flat('#f4ead0'); k.tube([[-1.7, 0, 0], [1.4, 0.3, 0]], 0.13, { ...b, sides: 5 }); for (let i = 0; i < 4; i++) k.box(0.13, 1.6 - i * 0.24, 0.13, { ...b, at: [0.7 - i * 0.62, -0.62 + i * 0.1, 0] }); k.ball(0.75, { ...b, at: [1.7, 0.35, 0], scale: [1.15, 0.9, 0.6], seg: 9 }); k.ball(0.26, { mat: 'eye', at: [1.9, 0.55, 0.36], seg: 9 }); k.add(G.extrude([[0, 0], [-1, 0.9], [-0.8, 0], [-1, -0.9]], 0.14), { ...b, at: [-1.6, 0, 0] }); k.cone(0.7, 0.8, { ...flat(C.navy, [1.6, 1, 0]), sides: 10 }); });
    });
    // towards the tunnel
    k.group({ at: [6.9, 6.8, 1.2], rot: [8, 78, 17] }, () => k.deco(() => { k.box(12.6, 4.4, 0.4, flat('#3a1f52', [0, 0, -0.2])); k.sign({ at: [0, 2.2, 0.05], size: [12, 4], text: 'BED & BARNACLES', font: 'brush', fg: '#ffe3a0', bg: '#3a1f52', border: C.coral }); for (let i = 0; i < 9; i++) for (const y of [0.1, 4.3]) k.ball(0.24, lamp(i % 2 ? '#ffd98a' : C.pink, [-5.9 + i * 1.47, y, 0.2], { seg: 6 })); k.box(6.4, 1.7, 0.3, flat('#12233f', [0, -2.2, -0.2])); k.sign({ at: [0, -1.35, 0.05], size: [6, 1.4], text: 'VACANCY', fg: '#ff5a6e', glow: 1.4 }); }));
  });
  // his savings
  k.group({ at: [-43.5, SEABED + 0.6, 186], rot: [0, 60, 0], scale: 1.5 }, () => k.deco(() => { k.box(4.4, 2.2, 3, flat('#8a5a38')); for (const x of [-1.7, 0, 1.7]) k.box(0.4, 2.3, 3.2, shine('#ffb89a', [x, 0, 0])); k.cyl(1.5, 4.4, { ...flat('#8a5a38', [2.2, 3.4, -2.1], { rot: [0, 0, 90] }), sides: 14, arc: 180 }); k.ball(1.9, lamp('#ffcf5a', [0, 1.7, 0], { scale: [1.05, 0.5, 0.72], seg: 10 })); const g = new Rng('savings'); for (let i = 0; i < 26; i++) k.cyl(0.36, 0.1, { ...shine('#ffd24a', [g.range(-2.6, 2.6), g.range(0.05, 0.4) + (i < 12 ? 2.4 : 0), i < 12 ? g.range(-1, 1.2) : g.range(1.7, 4.2)], { rot: [g.range(-40, 40), 0, g.range(-40, 40)] }), sides: 9 }); k.sign({ at: [0, 1.1, 1.62], size: [2.2, 1.1], text: 'NOT GOLD', fg: C.ink }); }));
}

/** An evening in. There is only ever one thing on. */
function parlour(k: TrackKit): void {
  k.group({ at: [-13.5, SEABED + 5.4, 219.5], rot: 148 }, () => {
    k.deco(() => {
      k.ball(15, { mat: 'rock', tint: '#7fb3bd', at: [0, -7.9, 0], scale: [1, 0.52, 0.66], seg: 12 }); H.rug(k, [0, 0, 1.4], { scale: 0.95, seed: 1, color: '#d9546a' });
      H.armchair(k, [-6.4, 0, 0.4], { rot: 62, scale: 0.78, color: '#c9506a', seed: 2 }); H.television(k, [6.6, 0, 0.4], { rot: -52, scale: 1, show: 'off', color: '#e8a24a', seed: 1 }); H.floorLamp(k, [-11.6, 0, -2], { scale: 0.86, color: '#ffcf7a', seed: 1 });
      k.sign({ at: [4.42, 5.35, 2.12], rot: -52, size: [4.3, 3.2], icon: 'cat', fg: '#1b2a4a', bg: '#c9f6ff', glow: 0 }); k.box(4.5, 3.4, 0.05, lamp('#bff2ff', [4.5, 3.65, 2.05], { rot: -52 }));
      // their pet
      k.cyl(1.5, 3.4, { ...flat(C.woodDark, [0.4, 0, -4]), r2: 1.7, sides: 12 }); k.ball(2.1, { mat: 'tankglass', at: [0.4, 5.3, -4], seg: 16 }); k.ball(0.85, flat('#ff9d4a', [0.4, 4.3, -4], { scale: [1, 1.05, 0.9], seg: 10 })); k.ball(0.72, flat('#ffb066', [0.4, 5.5, -3.8], { seg: 10 })); for (const q of [-1, 1]) { k.cone(0.27, 0.6, { ...flat('#ff9d4a', [0.4 + q * 0.42, 5.98, -3.85]), sides: 4 }); k.ball(0.2, { mat: 'eye', at: [0.4 + q * 0.28, 5.6, -3.16], seg: 9 }); }
      k.box(3.4, 0.9, 0.2, flat(C.cream, [0.4, 2.3, -2.35])); k.sign({ at: [0.4, 2.75, -2.22], size: [3.2, 0.8], text: 'DO NOT TAP', fg: C.red });
    });
    k.mover('evening in', { solid: false, motion: (t, p, q) => { p.set(-13.5, SEABED + 5.4, 219.5); turn(q, 0, 148, 1.5 * Math.sin(t * 1.4)); }, build: () => { k.group({ at: [-5.7, 6.4, 0.9], rot: [-12, 66, 0] }, () => { fishy(k, { L: 5.6, R: 1.9, slim: 0.7, top: '#7fd0ff', belly: '#eafaff', fin: '#3f8fd6', eye: 0.72, dorsal: 0.6, pec: 0.8, seg: 10 }); k.tube([[-1.2, 1.7, 0.6], [0, 2.2, 0.9], [1.2, 1.7, 0.6]], 0.2, { ...flat('#ffd1e6'), sides: 6 }); for (let i = 0; i < 5; i++) k.cyl(0.42, 1, { ...flat(i % 2 ? '#ff9ccb' : '#8df0dc', [-1 + i * 0.5, 1.75 + 0.35 * Math.sin((i / 4) * Math.PI), -0.2], { rot: [90, 0, 0] }), sides: 8 }); }); } });
  });
}

/** The night cleaner, out in the water, scrubbing away at the paw prints. They are on the inside. */
function cleaner(k: TrackKit, tube: Road): void {
  const cv: Hex = '#ff8566', glove: Hex = '#fff0d8', lead: Hex = '#43507a', fur: Hex = '#ff9d4a', au = (at?: V3, o = {}) => shine('#ffd046', at, o), f = tube.at(165), P: V3 = [f.pos.x + f.right.x * 12.5, -10.6, f.pos.z + f.right.z * 12.5], glass = Math.atan2(-f.right.x, -f.right.z) / RAD, yaw = glass + 26, c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD);
  const world = (x: number, y: number, z: number): V3 => [P[0] + x * c + z * s, P[1] + y, P[2] - x * s + z * c];
  k.deco(() => k.group({ at: P, rot: yaw }, () => {
    // a step ladder, on the bottom of the sea
    for (const q of [-1, 1]) for (const z of [1, -1]) k.tube([[q * 2.6, -8.9, z * 3.2], [q * 1.6, -0.2, z * 1.1]], 0.26, { ...flat(C.wood), sides: 5, straight: true, step: 9 }); for (let i = 0; i < 5; i++) { const u = (i + 0.6) / 5.2, x = 2.6 - u, y = -8.9 + 8.7 * u; k.tube([[-x, y, 3.2 - 2.1 * u], [x, y, 3.2 - 2.1 * u]], 0.22, { ...flat(C.wood), sides: 5, step: 9 }); } k.box(4, 0.4, 3, flat(C.woodDark, [0, -0.4, 0]));
    // lead boots, canvas, a belt of weights, and room for a tail
    for (const q of [-1, 1]) { k.box(1.5, 1.1, 2.4, flat(lead, [q * 0.95, 0, 0.25], { round: 0.35 })); k.tube([[q * 0.95, 0.9, 0], [q * 0.85, 2.5, 0]], 0.8, { ...flat(cv), sides: 9 }); } k.lathe([[0, 1.7], [1.5, 1.8], [2.05, 3], [1.9, 4.4], [1.35, 5.2], [0, 5.4]], { ...flat(cv), sides: 14 });
    k.torus(2.04, 0.24, { ...flat('#7a4a2c', [0, 2.7, 0]), seg: 18, sides: 5 }); for (const a of [-66, -22, 22, 66]) k.box(0.9, 0.9, 0.4, flat(lead, [Math.sin(a * RAD) * 2.2, 2.25, Math.cos(a * RAD) * 2.2], { rot: a })); k.tube([[0, 2.2, -1.6], [0.8, 2.3, -3.1], [1.5, 3.9, -3.9], [0.8, 5.5, -3.7]], (v) => 0.5 - 0.12 * v, { ...flat(cv), sides: 8 });
    // the helmet has ears. Somebody thought of that
    k.lathe([[2.15, 4.2], [1.8, 5.05], [1.25, 5.45], [1.25, 5.9]], { ...au(), sides: 16 }); k.ball(2.05, au([0, 7.3, 0], { seg: 16 })); for (const q of [-1, 1]) { k.cone(0.95, 1.8, { ...au([q * 1.2, 8.6, 0], { rot: [0, 0, q * -20], scale: [1, 1, 0.55] }), sides: 4 }); k.torus(0.6, 0.18, { ...au([q * 1.95, 7.4, 0.2], { rot: [0, 0, 90] }), seg: 12, sides: 5 }); }
    k.ball(1.28, flat(fur, [0, 7.2, 1.5], { scale: [1, 1, 0.42], seg: 14 })); k.torus(1.32, 0.26, { ...au([0, 7.2, 1.66], { rot: [90, 0, 0] }), seg: 20, sides: 6 }); for (let i = 0; i < 6; i++) k.ball(0.17, flat('#a86f22', [Math.cos(i * 60 * RAD) * 1.32, 7.2 + Math.sin(i * 60 * RAD) * 1.32, 1.9], { seg: 6 }));
    for (const q of [-1, 1]) { k.ball(0.36, { mat: 'eye', at: [q * 0.46, 7.4, 1.86], seg: 12 }); k.ball(0.4, flat('#e8852f', [q * 0.46, 7.4, 1.85], { part: 0.5, seg: 10, rot: [16, 0, q * -9] })); k.ball(0.3, flat('#fff3df', [q * 0.2, 6.82, 1.95], { seg: 8 })); } k.ball(0.15, flat('#ff7f93', [0, 7, 2.2], { scale: [1.3, 0.8, 0.7], seg: 7 })); k.tube([[-1.02, 7.5, 2.02], [-0.72, 7.95, 2.05], [-0.25, 8.2, 2.02]], 0.08, { ...lamp('#ffffff'), sides: 4 });
    k.tube([[0.4, 9, -1.1], [1.9, 13, -3.2], [0.2, 23, -2], [1.4, 32, -3.6], [0.6, 40.6, -3]], 0.27, { ...flat(C.coral), sides: 7, step: 1.6 });
    // a bucket of water. Under water
    k.group({ at: [6.1, 0, 0] }, () => { k.tube([[-4.6, 4.7, 0.1], [-3.5, 4.1, 0.5], [-3.1, 3, 1]], 0.62, { ...flat(cv), sides: 8 }); k.ball(0.72, flat(glove, [-3.05, 2.6, 1.1], { seg: 9 })); k.cyl(0.95, 1.7, { ...flat('#5fd0c8', [-3.05, 0.1, 1.2]), r2: 1.25, sides: 14 }); k.tube([[-4.25, 1.8, 1.2], [-3.7, 2.8, 1.2], [-3.05, 3.05, 1.2], [-2.4, 2.8, 1.2], [-1.85, 1.8, 1.2]], 0.1, { ...flat(lead), sides: 5 }); k.sign({ at: [-3.05, 1, 2.42], rot: [-9, 0, 0], size: [1.7, 0.75], text: 'SOAP', fg: C.ink }); for (const [x, y, z, r] of [[-3.5, 1.9, 1.4, 0.5], [-2.7, 2, 1.5, 0.58], [-3.1, 1.9, 0.7, 0.55], [-3.9, 2, 0.9, 0.36]]) k.ball(r, flat('#f4feff', [x, y, z], { seg: 8 })); });
    // clean as a whistle, out here
    k.group({ at: [-3, 6.5, 1.75], rot: glass - yaw }, () => { for (let i = 0; i < 17; i++) { const a = i * 0.83, r = 0.45 + i * 0.105; k.ball(0.34 + (i % 4) * 0.1, flat('#f4feff', [Math.cos(a) * r, Math.sin(a) * r * 0.9, 0], { scale: [1, 1, 0.4], seg: 8 })); } });
  }));
  const sh = world(-1.5, 4.7, 0.3); k.mover('scrubbing', { solid: false, motion: (t, p, q) => { p.set(sh[0], sh[1], sh[2]); turn(q, 9 * Math.sin(t * 3.4), yaw + 10 * Math.cos(t * 3.4), 0); }, build: () => { k.tube([[0.4, 0, -0.2], [-0.9, 0.2, 0.2], [-1.5, 1.5, 0.8]], 0.6, { ...flat(cv), sides: 8 }); k.ball(0.74, flat(glove, [-1.6, 1.8, 0.95], { seg: 9 })); k.box(1.9, 1.3, 0.8, flat('#ffe15a', [-1.7, 1.3, 1.3], { rot: [0, -26, 8], round: 0.25 })); } });
  for (const j of [0, 1]) { const b = world(0.6, 9.2, -0.4); k.mover(`out of breath ${j}`, { solid: false, motion: (t, p) => { const u = (t * 0.21 + j * 0.5) % 1; p.set(b[0] + 0.7 * Math.sin(u * 17 + j), b[1] + u * 27, b[2] + 0.5 * Math.cos(u * 13)); }, build: () => { for (const [x, y, r] of [[0, 0, 0.46], [0.7, 1, 0.3], [-0.5, 1.7, 0.36], [0.3, 2.7, 0.24]]) k.ball(r, flat('#dff9ff', [x, y, x * 0.6], { seg: 8 })); } }); }
  // somebody has been trying to tell him
  const w = world(6.4, 10.4, -3.4); k.mover('told you', { solid: false, motion: (t, p, q) => { p.set(w[0], w[1] + 0.6 * Math.sin(t * 1.3), w[2]); turn(q, 0, yaw + 20 + 5 * Math.sin(t * 0.9), 4 * Math.sin(t * 1.3)); }, build: () => { k.group({ at: [0, 0, 0], scale: 1.15 }, () => { fishy(k, { L: 4.4, R: 1.35, slim: 0.62, top: '#ff7fb4', fin: '#c94f8e', eye: 0.55, dorsal: 0.7, pec: 0.9, seg: 9 }); k.tube([[-0.9, -1.4, 1.1], [-0.9, 3.3, 1.1]], 0.13, { ...flat(C.wood), sides: 5, straight: true, step: 9 }); k.box(5.6, 3.3, 0.18, flat(C.cream, [-0.9, 3.1, 1.1], { rot: [0, 0, 4] })); k.sign({ at: [-0.9, 4.75, 1.26], rot: [0, 0, 4], size: [5.4, 3.1], text: 'WRONG\nSIDE', font: 'brush', fg: '#8a2440', bg: C.cream }); }); } });
}
