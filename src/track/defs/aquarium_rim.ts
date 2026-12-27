// MIDNIGHT AQUARIUM: what happens along the edge of the open tank. A rail over the water with the sharks' supper on it, and somebody large who wants to see the sea.
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { fishy, shark } from './aquarium_fish.ts';
import { turn } from './aquarium_life.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { RIM, TUBE, WATER } from './aquarium_plan.ts';

const RAD = Math.PI / 180, FAR = -3000, BRASS: Hex = '#ffd98a';

/** An arrow painted on the floor. */
export const arrow = (k: TrackKit, at: V3, yaw: number, tint: Hex = C.gold, s = 1): void => { k.add(G.extrude([[-1.7, -1], [0, -0.2], [1.7, -1], [1.7, 0.2], [0, 1.4], [-1.7, 0.2]].map(([x, y]): [number, number] => [x * s, y * s]), 0.06), lamp(tint, at, { rot: [90, yaw, 0] })); };

/** The lunch line: from the deck out over the water and back, cutting the corner. Its first steps run beside the road, so that a tap is enough to catch it. */
export const LUNCH: V3[] = [[66.4, RIM + 1.7, 155], [64.3, RIM + 1.9, 148.8], [60.2, RIM + 2.5, 142.3], [54, RIM + 3.4, 135], [45, RIM + 4, 127.6], [35.5, RIM + 3.8, 120.8], [27, RIM + 2.9, 114.6], [20, RIM + 2, 108.4]];

export function lunchLine(k: TrackKit): void {
  const c = k.curve(LUNCH.map((p) => ({ p }))), end = LUNCH[LUNCH.length - 1]; k.rail(LUNCH, { r: 0.24, mat: 'lamp', tint: BRASS });
  // supper hangs by the tail
  k.prop('supper', () => { k.tube([[0, 0, 0], [0, -1.3, 0]], 0.05, { ...flat(C.cream), sides: 4, straight: true, solid: false }); k.group({ at: [0, -2.5, 0], rot: [90, 0, 0] }, () => fishy(k, { L: 2.7, R: 0.56, slim: 0.6, top: '#7fc3e6', belly: '#f1fbff', fin: '#4f93c4', eye: 0.2, dorsal: 0.8, seg: 6 })); });
  for (let s = 15, i = 0; s < c.length - 9; s += 4.6, i++) { const f = c.at(s); k.place('supper', { at: [f.pos.x, f.pos.y - 0.1, f.pos.z], rot: i * 77, scale: 0.9 + (i % 3) * 0.12, solid: false }); }
  k.deco(() => {
    for (let s = 12.7; s < c.length - 2; s += 4.6) { const f = c.at(s); k.ball(0.34, lamp(C.coral, [f.pos.x, f.pos.y - 0.32, f.pos.z], { seg: 6 })); }
    // it stands on buoys
    for (const s of [17, 29.5, 42, 54]) { const { x, y, z } = c.at(s).pos; k.ball(1.9, shine(C.red, [x, WATER + 0.1, z], { seg: 12 })); k.cyl(1.96, 0.7, { ...flat(C.white, [x, WATER - 0.1, z]), sides: 16 }); k.cyl(0.24, y - WATER - 1.2, { ...flat(C.white, [x, WATER + 1.2, z]), sides: 7 }); k.cyl(0.5, 0.5, { ...shine('#e8ac45', [x, y - 0.55, z]), sides: 9 }); }
    // both ends grow out of the deck
    k.tube([[67.2, RIM - 0.1, 158.4], [67, RIM + 0.8, 157.5], LUNCH[0]], 0.24, { ...lamp(BRASS), sides: 7 }); k.cyl(0.22, 2, { ...flat(C.white, [end[0], RIM - 0.06, end[2]]), sides: 7 }); k.ball(0.55, shine('#e8ac45', [...end], { seg: 9 })); k.cyl(0.22, 1.9, { ...flat(C.white, [64.3, RIM - 0.06, 148.8]), sides: 7 });
    for (const [x, z, a] of [[70.4, 170, 194], [69.3, 165.4, 194], [68.2, 160.8, 194]] as V3[]) arrow(k, [x, RIM + 0.07, z], a);
    // whose line it is
    k.group({ at: [57.4, WATER, 150], rot: 14 }, () => { for (const x of [-4.4, 4.4]) k.cyl(0.26, 14, { ...flat(C.white, [x, -1, 0]), sides: 7 }); k.box(12, 5, 0.6, flat('#a8326a', [0, 8.6, 0])); for (const y of [8.5, 13.5]) k.box(12.4, 0.3, 0.9, lamp(C.pink, [0, y, 0])); k.sign({ at: [0, 12, 0.34], size: [11, 2.3], text: 'LUNCH LINE', fg: C.cream }); k.sign({ at: [0, 9.9, 0.34], size: [11, 1.5], text: 'TRY NOT TO BE LUNCH', fg: C.gold }); });
  });
  // one of the guests cannot wait
  { const { x, y, z } = c.at(35.7).pos; k.mover('impatient guest', { solid: false, motion: (t, p, q, o) => { const u = ((t % 3.4) + 3.4) % 3.4 / 1.5; if (u > 1 || o.finalT > 12) { p.set(x, FAR, z); return; } p.set(x, WATER - 7 + (y - WATER + 0.2) * Math.sin(u * Math.PI), z); turn(q, -88 + 40 * Math.max(0, u - 0.6), 200, 0); }, build: () => shark(k, 9.5) }); }
}

/** Where a second way begins, said early enough to choose it. */
export function signposts(k: TrackKit, tube: Road): void {
  k.deco(() => {
    // the end of the tunnel: up the ramp, or from lantern to lantern
    const f = tube.at(158), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD; k.group({ at: [f.pos.x, f.pos.y + 10, f.pos.z], rot: yaw + 180 }, () => { for (const [x, w, text, icon, c] of [[-3, 6.6, 'BOUNCE', 'arrowL', C.pink], [3.5, 5.6, 'WALK', 'arrowR', '#9fb4d8']] as [number, number, string, 'arrowL' | 'arrowR', Hex][]) { const q = Math.sign(x); k.box(w, 2.3, 0.3, flat(c, [x, 0, -0.2])); k.sign({ at: [x + q * (w / 2 - 1), 1.15, 0], size: [1.7, 1.7], icon, fg: C.ink }); k.sign({ at: [x - q * 0.75, 1.15, 0], size: [w - 2.2, 1.6], text, fg: C.ink }); k.tube([[x, 2.2, -0.1], [x, 4.6, -0.1]], 0.08, { ...flat(C.steel), sides: 4, straight: true }); } });
    for (const [x, z, a] of [[-38.8, 218.2, -24], [-41.6, 224.1, -14], [-43.3, 230.4, 0]] as V3[]) arrow(k, [x, TUBE + 0.09, z], a, C.pink);
    // the springboard
    for (const [x, z, a] of [[69.6, 227.6, 206], [67.7, 223.6, 206], [65.8, 219.6, 206], [63.9, 215.6, 206]] as V3[]) arrow(k, [x, RIM + 0.07, z], a);
    k.group({ at: [56.2, WATER, 199.4], rot: 26 }, () => { for (const x of [-3.6, 3.6]) k.cyl(0.24, 7.4, { ...flat(C.white, [x, -1, 0]), sides: 7 }); k.box(9.8, 3.4, 0.4, flat(C.navy, [0, 3.4, 0])); for (const y of [3.3, 6.7]) k.box(10.1, 0.24, 0.7, lamp(C.gold, [0, y, 0])); for (const x of [-3.7, 3.7]) k.sign({ at: [x, 5.1, 0.24], size: [2, 2.4], icon: 'arrowU', fg: C.gold }); k.sign({ at: [0, 5.1, 0.24], size: [5.2, 2.6], text: 'STAFF ONLY.\nOH, GO ON THEN', fg: C.cream }); });
  });
}

/** Bruno has read that the sea is much bigger than this. Every few seconds he goes and has a look; every few seconds he comes back for supper. When the octopus is out, he stays there. */
export function bruno(k: TrackKit): void {
  const A: V3 = [36, 22, 147], B: V3 = [130, -10, 98], HIGH = 50, P = 8, FLY = 3.1, dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz) / RAD;
  k.mover('bruno', { solid: false, castShadow: true, motion: (t, p, q, c) => {
    const h = ((t % P) + P) % P, back = h >= P / 2, since = back ? h - P / 2 : h, u = since / FLY; if (u > 1 || c.finalT - since > 8) { p.set(A[0], FAR, A[2]); return; }
    const v = back ? 1 - u : u, up = B[1] - A[1] + HIGH * 4 * (1 - 2 * v); p.set(A[0] + dx * v, A[1] + (B[1] - A[1]) * v + HIGH * 4 * v * (1 - v), A[2] + dz * v); turn(q, ((back ? 1 : -1) * Math.atan2(up, L)) / RAD, yaw + (back ? 180 : 0), 22 * Math.sin(u * 6.3));
  }, build: () => {
    const ink = '#1b2440', S = { solid: false }; fishy(k, { L: 22, R: 3.7, slim: 0.96, top: ink, belly: '#f4f9fd', fin: ink, dorsal: 1.5, pec: 1.3, tail: 1.25, flat: true, eye: 0, seg: 13 });
    for (const q of [-1, 1]) { k.ball(1.2, flat('#f4f9fd', [q * 2.3, 1.5, 5.2], { scale: [0.5, 0.6, 1.35], rot: [16, q * 12, 0], seg: 10, ...S })); k.ball(0.62, { mat: 'eye', at: [q * 2.3, 0.85, 7.1], seg: 12, ...S }); }
    k.tube([[-1.9, -0.7, 8], [-1, -1.25, 9.3], [0, -1.35, 9.8], [1, -1.25, 9.3], [1.9, -0.7, 8]], 0.13, { ...flat('#0d1428'), sides: 5, ...S });
    // he never goes alone
    k.group({ at: [0, 3.3, 2.4], rot: [-8, 0, 0] }, () => H.catFigure(k, '#f39a4a', { size: 3, mood: 'grin', wave: true, n: 10 })); k.torus(1.75, 0.62, { ...shine(C.red, [0, 4.1, 2.4]), seg: 16, sides: 7, ...S });
  } });
  // where he leaves the tank, and where he comes back
  const s = 0.0574, X = A[0] + dx * s, Z = A[2] + dz * s, T = FLY * s; k.mover('splash', { solid: false, motion: (t, p, _q, c) => { const m = (a: number): number => (((t - a) % P) + P) % P, w = Math.min(m(T), m(P / 2 + FLY - T)); if (w > 1.2 || c.finalT > 13) { p.set(X, FAR, Z); return; } p.set(X, WATER - 7 + 7.2 * Math.sin((w / 1.2) * Math.PI), Z); }, build: () => { const foam = (at?: V3, o = {}) => lamp('#9fd9f2', at, o); k.torus(3.6, 1, { ...foam([0, 0, 0], { scale: [1, 0.6, 1] }), seg: 20, sides: 6 }); for (const [r, n, h, a] of [[2.6, 9, 7.4, 0.24], [3.8, 12, 4.6, 0.62]] as [number, number, number, number][]) for (let i = 0; i < n; i++) k.group({ rot: (i * 360) / n + r * 9 }, () => { const l = h * (1 - 0.22 * (i % 3)), z = r + l * a; k.tube([[0, 0, r], [0, l * 0.6, r + l * a * 0.45], [0, l, z]], (v) => 0.95 - 0.6 * v, { ...foam(), sides: 6, step: 2 }); k.ball(0.6, foam([0, l + 0.2, z], { seg: 7 })); k.ball(0.32, foam([0.5, l + 1.5, z + 0.7], { seg: 5 })); }); } });
  k.deco(() => {
    // the deck knows about him, too
    for (const [x, z, r] of [[70.4, 131.6, 2.6], [74.6, 128, 3.3], [68, 126.4, 1.5], [78.2, 131.4, 1.7], [73.2, 134.6, 1.1]] as V3[]) k.cyl(r, 0.03, { mat: 'pondwater', at: [x, RIM + 0.02, z], scale: [1, 1, 0.8], sides: 20, solid: false });
    k.group({ at: [83, RIM - 0.06, 142.5], rot: -10 }, () => { k.cyl(0.26, 6, { ...flat(C.white, [0, 0, -0.3]), sides: 7 }); k.add(G.extrude([[0, 3.7], [3.7, 0], [0, -3.7], [-3.7, 0]], 0.3), shine('#ffc94a', [0, 7.4, 0])); k.sign({ at: [0, 7.4, 0.2], size: [4.2, 3], icon: 'fish', fg: C.ink }); k.box(7.4, 2.8, 0.3, flat(C.cream, [0, 1.6, 0.1])); k.sign({ at: [0, 3, 0.28], size: [7, 2.4], text: 'PLEASE DO NOT\nENCOURAGE BRUNO', fg: C.red }); });
  });
}
