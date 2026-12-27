// Scaffold Scramble: the way up. First the road everybody takes, then the five faster ones that leave it.
import { Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import type { DeckOpts } from './scaffold_parts.ts';
import { chevrons, deck, fence, lip, on, onDisc, railing, safetyNet, scaffolding, screen, Sticks, truss, wedgeFloor } from './scaffold_parts.ts';
import { H, LANE_Z, P1, P3, Plan, POST_R, TIP_X } from './scaffold_plan.ts';
import { gantry, R1B, R3, rims } from './scaffold_tree.ts';

const AXIS = new Vector3(1, 0, 0);
/** Ground level: the foundations stand in fresh cement. */
const ground = (): number => -0.8;
/** Riveted webs under both edges of a deck. */
function webs(k: TrackKit, P: Plan, s0: number, s1: number, h = 3.2): void { for (const q of [-1, 1]) k.add(G.sweep(P.frames(s0, s1), (f): [number, number][] => { const x = q * (f.w - 0.1), r: [number, number][] = [[x, -0.75], [x, -0.75 - h], [x - q * 0.35, -0.75 - h], [x - q * 0.35, -0.75]]; return q > 0 ? r : r.reverse(); }), { mat: 'lattice', uvRot: 90, solid: false }); }

/** How steep the road is here, in degrees, for things that lie on it. */
const pitch = (P: Plan, s: number): number => (Math.asin(P.frame(s).tan.y) * 180) / Math.PI;

/** `back`: only what both directions share. Ramp, gaps' lips and the crane's arm are different ones for those who come down. */
export function mainRoad(k: TrackKit, U: Plan, back?: Pick<DeckOpts, 'clear'>): void {
  const a = U.at, m = rims(U);
  deck(k, U, 0, a.ramp, { mat: 'lane', side: 'plankEnd', curb: 'kerb', thick: 0.3, curbH: 0.22 });
  // plank ramps over the fresh foundations, then up and round the crane
  if (!back) { deck(k, U, a.ramp, a.pool0, { mat: 'planks', side: 'plankEnd', curb: 'orange', thick: 0.5 }); deck(k, U, a.pool1, m.in1, { mat: 'planks', side: 'plankEnd', curb: 'orange', thick: 0.5, open: [[-1, a.cab + 11.6, a.cab + 49.3]] });
  scaffolding(k, U, a.ramp + 16, a.pool0 - 0.5, { ground }); scaffolding(k, U, a.pool1 + 0.5, m.in1 - 3, { ground }); } fence(k, U, a.h1 - 6, a.h1e - 16, 1); railing(k, U, a.h1 + 9, a.h1e - 4, -1);
  // first pass: planks (some are missing), the cubby hole, bare steel (some of it is missing)
  deck(k, U, m.out1, a.gap0, { mat: 'planks', side: 'plankEnd', curb: 'orange', ...back }); deck(k, U, a.gap1, a.p2a - 13, { mat: 'planks', side: 'plankEnd', curb: 'orange' }); k.add(G.sweep(U.frames(a.p2a - 13, a.p2a + 14), [[-9.8, 0], [8.6, 0], [8.6, -0.8], [-9.8, -0.8], [-9.8, 0]], { caps: true }), { mat: 'runner' }); deck(k, U, a.p2a + 14, a.gap2, { mat: 'steelroad', side: 'oxide', curb: 'orange', ...back });
  if (!back) for (const [s, far] of [[a.pool0, a.pool1], [a.gap0, a.gap1], [a.gap2, a.gap3]]) lip(k, U, s, far);
  webs(k, U, m.out1 + 6, a.gap0 - 0.3); webs(k, U, a.gap1 + 0.3, a.p2a - 14); webs(k, U, a.p2a + 15, a.gap2 - 0.3);
  // second pass: a ramp of wet cement with a dry board along it, then the plank bridge
  deck(k, U, m.out3, a.p2b - 5, { mat: 'wetcement', side: 'concrete', curb: 'plankEnd', thick: 1.6, curbH: 0.5, open: [[-1, m.out3, m.out3 + 34]] }); k.add(G.sweep(U.frames(m.out3 + 10, a.p2b - 5), [[0.3, 0], [0.3, 0.14], [6, 0.14], [6, 0]]), { mat: 'planks' });
  deck(k, U, a.p2b - 5, m.in1b, { mat: 'planks', side: 'plankEnd', curb: 'orange', thick: 0.5, open: back ? [] : [[1, a.p2b - 2, a.p2b + 16]] }); railing(k, U, a.gap0 - 9.5, a.gap0 - 1.4, -1); railing(k, U, a.p2a + 17, a.gap2 - 4, -1, [U.p(a.p2a + 14.3, -9.9)]); fence(k, U, m.out3 + 16, m.out3 + 62, 1, 3.8); fence(k, U, m.out3 + 34, m.out3 + 62, -1, 3.8, 0.9, 'mesh', back ? 0.33 : 0.25); wedgeFloor(k, U, m.out3 + 7, m.out3 + 34, -1, [[58.4, H.p3 - 0.04, 28], [44, 62.9, 28]], 1);
  // third corner and the crane's arm
  deck(k, U, m.out1b, a.jib - 2, { mat: 'planks', side: 'plankEnd', curb: 'orange' }); webs(k, U, m.out1b + 14, a.jib - 2); fence(k, U, m.out1b + 8, a.jib - 5, -1); const inner = (d: number): V3 => { const p = U.p(a.p1b + d, U.w(a.p1b + d) + 0.75); return [p[0], Math.max(p[1], H.q1), p[2]]; }; railing(k, U, a.p1b + (back ? 32 : 21), a.jib + 13, 1, back ? [] : [[P1 - 2.4, H.q1, 8], inner(9), inner(13), inner(17)]); if (back) return; deck(k, U, a.jib - 2, a.tip - 14, { mat: 'steelroad', side: 'crane', curb: 'orange', open: [[1, a.jib + 18, a.jib + 42]] });
  // the diving board
  deck(k, U, a.tip - 14, a.tip, { mat: 'ramp', side: 'boardblue', thick: 0.5 }); k.add(G.sweep(U.frames(a.tip - 2.6, a.tip - 0.05), [[-3.95, 0.03], [3.95, 0.03]]), { mat: 'red', surf: 'ramp' });
}

export function nets(k: TrackKit, U: Plan, back = false): void {
  const a = U.at; safetyNet(k, -104, -30, 56, 50, 29); safetyNet(k, 40, -30, 112, 50, 46); if (back) return;
  for (const [s0, s1, inner] of [[a.p1b + 16, a.jib - 14, -11], [a.jib - 14, a.tip - 14, 6]] as const) k.add(G.sweep(U.frames(s0, s1, 4), inner < 0 ? [[-17, -4], [-12, -8], [9, -8], [13, -5]] : [[-17, -4], [-12, -8], [inner, -8]]), { mat: 'net' });
}

/** The vault that every raised box asks for: a face to grab at, so many units up. */
const N = (p: V3, w: number, e: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...e });

/** Over the roofs of the site cabins, stacked on the inside of the first corner: two vaults instead of the long way round. */
export function cabins(k: TrackKit, U: Plan): void {
  const path = (): Plan => new Plan(-44, LANE_Z, -90).arc(26, 60).line(16).arc(26, 30).line(14).arc(20, 90), C = path(), s0 = U.h(U.at.cab); const h = (s: number): number => (s < 34 ? s0 + s * 0.14 : s < 62 ? s0 + 10.4 + (s - 34) * 0.1 : Math.min(H.p1, s0 + 18.8 + (s - 62) * 0.26));
  const roof = (a: number, b: number, mat: string, body: string | null, H0: number): Plan => {
    const D = path().heights([[a, h(a + 0.01)], [(a + b) / 2, h((a + b) / 2)], [b, h(b - 0.01)]]).widths([[0, 4.2]]); deck(k, D, a, b < 70 ? b + 2.4 : b, { mat, side: body ? 'hutTop' : 'plankEnd', thick: 0.7 }); // on under the next cabin: they lean, and a crack in front of a wall is a cat trap
    if (!body) { scaffolding(k, D, a, b, { ground }); return D; } const n = Math.max(1, Math.round((b - a) / 7.6)); // a bent row of straight cabins
    for (let i = 0; i < n; i++) { const s = a + ((b - a) * (i + 0.5)) / n, L = (b - a) / n, t = pitch(D, s); k.group({ at: D.p(s, 0, -0.65), rot: [-t, D.deg(s), 0] }, () => k.box(7.6, H0, L + (i === 0 || i === n - 1 ? 0 : 0.9), { mat: body, at: [0, -H0, 0], grad: 0.25 })); if (!i) k.group({ at: D.p(s, 0, -0.65), rot: [-t, D.deg(s), 0] }, () => k.sign({ at: [0, -3.1, -L / 2 - 0.06], rot: 180, size: [b < 70 ? 5.6 : 7, 2.9], text: b < 70 ? 'HOP' : 'HOP HOP', fg: '#fff3dc', font: 'display' })); }
    const T = path().heights([[a, h(a + 0.01) - H0 - 0.6], [b, h(b - 0.01) - H0 - 0.6]]).widths([[0, 4.6]]); deck(k, T, a, b, { mat: 'plankEnd', thick: 0.4 }); scaffolding(k, T, a, b, { ground }); return D;
  };
  const F = roof(15, 33.9, 'planks', null, 0), R = roof(34, 61.9, 'hutTop', 'hut', 7), c = U.at.cab + 10.8; // handrails from the kerb to the corners of the next cabin: whoever does not get up the wall stays in front of it and tries again
  railing(k, F, 15.5, 32.6, -1, [U.p(c, -U.w(c) - 0.4)], [F.p(34.4, -3.9)]); for (const q of [-1, 1] as const) railing(k, R, 35.5, 60.6, q, [], [R.p(62.4, q * 3.9)]); chevrons(k, roof(62, 84, 'hutTop', 'hut2', 7), 72, 5);
  const edge = (s: number): V3 => { const q = C.pose(s); return [q.x - Math.cos(q.yaw) * 4.2, h(s), q.z + Math.sin(q.yaw) * 4.2]; }; wedgeFloor(k, U, U.at.cab + 24.3, U.at.cab + 49.3, -1, [edge(23.8), edge(27), edge(30.5), edge(33.9)], 3, ground());
  const n = (s: number, e: Partial<RouteNode> = {}): RouteNode => { const q = C.pose(s); return N([q.x, h(s), q.z], 3.4, e); }; const q = C.pose(56); k.items([q.x, h(56), q.z], C.deg(56), { count: 2, gap: 2.6 });
  k.alt('cabins', { from: 'cabins', to: 'cabinsEnd', weight: 0.4, skill: 0.5 }, [n(10), n(18), n(22.5, { jump: 'hold' }), n(38), n(46), n(51, { jump: 'hold' }), n(66), n(76), n(86), n(95)]);
}

/** The builders' paternoster on the south side of the middle post: six trays on an endless chain, up on the inside and down on the outside. Run off the planks and a tray is just coming; leap off it and it throws you a storey and a half higher. Whoever misses it has the sisal. */
export function hoist(k: TrackKit, U: Plan): void {
  const V = 18.5, n = 6, gap = 0.631, r = 6.5, z0 = -18.8, y0 = 38, loop = V * n * gap, L = loop / 2 - Math.PI * r, y1 = y0 + L, zc = z0 - 4.3 - r;
  for (let i = 0; i < n; i++) k.mover(`tray${i}`, { motion: (t, p) => {
    const d = (((t + i * gap) * V) % loop + loop) % loop, a = d < L + Math.PI * r ? (d - L) / r : (d - 2 * L - Math.PI * r) / r;
    if (d < L) p.set(0, y0 + d, z0); else if (d < L + Math.PI * r) p.set(0, y1 + r * Math.sin(a), z0 - r + r * Math.cos(a)); else if (d < 2 * L + Math.PI * r) p.set(0, y1 - (d - L - Math.PI * r), z0 - 2 * r); else p.set(0, y0 - r * Math.sin(a), z0 - r - r * Math.cos(a));
  }, build: () => {
    k.box(14, 0.5, 8.6, { mat: 'crane', top: 'hazard', at: [1.5, -0.5, 0] }); k.quad([-8.8, -2.9, 4.3], [-5.5, 0, 4.3], [-5.5, 0, -4.3], [-8.8, -2.9, -4.3], { mat: 'crane' }); k.quad([-8.8, -3, -4.3], [-5.5, -0.5, -4.3], [-5.5, -0.5, 4.3], [-8.8, -3, 4.3], { mat: 'crane', solid: false }); // a lip in front, like a scoop: whoever is late runs up it instead of into it
    k.box(18.4, 0.5, 0.5, { mat: 'crane', at: [0, -0.9, -4.3], solid: false });
  } });
  const S = new Sticks(); for (const x of [-9.6, 9.4]) { const P: V3[] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; P.push([x, y1 + r * Math.sin(a), zc + r * Math.cos(a)]); } for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; P.push([x, y0 - r * Math.sin(a), zc - r * Math.cos(a)]); } P.push(P[0]); S.line(P, 0.17, 4); truss(k, [x * 1.13, -0.8, zc], [x * 1.13, y1 + 2, zc], 2, 2, 'crane', { bay: 4, r: 0.2 }); } S.done(k, 'cable');
  k.mover('wheels', { solid: false, motion: (t, p, q) => { p.set(0, y1, zc); q.setFromAxisAngle(AXIS, (-V / r) * t); }, build: () => { const W = new Sticks(); for (const x of [-9.6, 9.4]) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = a + Math.PI / 6; W.add([x, 5.9 * Math.cos(a), 5.9 * Math.sin(a)], [x, 5.9 * Math.cos(b), 5.9 * Math.sin(b)], 0.32, 4); if (i % 2) W.add([x, 0, 0], [x, 5.9 * Math.cos(a), 5.9 * Math.sin(a)], 0.2, 4); } W.add([-11.5, 0, 0], [11.5, 0, 0], 0.3, 5); W.done(k, 'red'); } });
  const lo = new Plan(-64, -18.5, 90).line(54.6).heights([[0, H.p1], [16, H.p1], [54.6, H.p1 + 3.6]]).widths([[0, 4.5]]); deck(k, lo, 11.5, 54.6, { mat: 'planks', side: 'plankEnd', curb: 'orange', clear: on(U, U.at.p1a, U.at.gap0 + 2) }); webs(k, lo, 13, 54, 2.6); lip(k, lo, 54.6);
  const l2 = new Plan(9, -20, 90).line(25.8).heights([[0, H.p1], [25.8, H.p1]]).widths([[0, 4.5]]); deck(k, l2, 0, 25.8, { mat: 'planks', side: 'plankEnd', curb: 'orange' }); webs(k, l2, 0.3, 25.6, 2.6);
  k.box(1.6, 20, 11, { mat: 'sisal', at: [35.6, H.p1 - 5, -20] }); const hi = new Plan(34.8, -20, 90).line(18).heights([[0, 56], [18, H.p3]]).widths([[0, 5]]); deck(k, hi, 0, 18, { mat: 'planks', side: 'plankEnd', curb: 'orange', clear: onDisc(P3, 0, R3, H.p3) }); webs(k, hi, 0.3, 16, 2.6); k.boostPad(hi.p(9, 0, 0.02), [-pitch(hi, 9), 90, 0], { w: 5, l: 6 });
  k.alt('hoist', { from: 'hoist', to: 'hoistEnd', weight: 0.4, skill: 0.3 }, [N([-60, H.p1, -18.4], 3.5), lo.node(22, { w: 3.5 }), lo.node(36, { w: 3.5 }), lo.node(46, { w: 3 }), lo.node(54.3, { w: 3, air: true }), N([-3, H.p1 + 3, -18.9], 3, { jump: 'hold', air: true }), N([4, 60, -19.2], 4, { air: true }), N([14, 62.5, -19.5], 4, { air: true }), N([24, 61.5, -19.8], 4, { air: true }), hi.node(3, { w: 4 }), N([54, H.p3, -20.4], 4)]);
}

/** Round the outside post on its sisal, while the others take the long way on the carpet. */
export function spin(k: TrackKit): void {
  const r = POST_R + 0.6, at = (deg: number, y: number, e: Partial<RouteNode> = {}): RouteNode => N([P3 + Math.sin(deg / 57.2958) * r, y, -Math.cos(deg / 57.2958) * r], 2, e), h = H.p3; // 0 = south side, 90 = east, 180 = north
  k.alt('spin', { from: 'spin', to: 'spinEnd', weight: 0.4, skill: 0.4 }, [N([53, h, -13.3], 3), N([59, h, -14.6], 3), N([64.5, h, -14.2], 3, { jump: 'hold' }), ...[5, 25, 50, 75, 100, 125, 150, 170].map((d) => at(d, h + 2.6, { wall: 'R' })), at(186, h + 2.6, { wall: 'R', jump: 'hold' }), N([52, 63.2, 10.2], 3.5), N([46.2, 64, 6], 3.2)]);
}

/** North side of the second pass: a girder on the crane's hook, drifting between two storeys. The plank bridge is for the others. */
export function beam(k: TrackKit, back = false): void {
  const h = H.p3, z = 32.4; k.box(46, 2.4, 19, { mat: 'plushRose', at: [64, h - 2.46, 28.6], round: 0.5 }); screen(k, [[86.6, h, 26], [86.6, h, 37.6], [58, h, 37.6]], 3.8); k.box(13, 6, 8.8, { mat: 'plushPlum', at: [50.5, h - 0.1, z], round: 0.5 }); // low enough to get up from a standstill as well
  const b1 = new Plan(57, z, -90).line(33).heights([[0, h + 6.2], [10, h + 8.2], [33, 74.2]]).widths([[0, 4]]); deck(k, b1, 0, 33, { mat: 'steelroad', side: 'oxide', curb: 'orange' }); webs(k, b1, 12.5, 32.8, 2.4); if (!back) lip(k, b1, 33);
  k.mover('beam', { motion: (t, p, q) => { p.set(-8 + 5.2 * Math.sin(t * 1.2), 74.4, z); q.identity(); }, build: () => {
    k.box(34, 0.5, 5, { mat: 'steelroad', at: [0, -0.5, 0] }); k.box(34, 1.6, 1, { mat: 'oxide', at: [0, -2.1, 0] }); k.box(34, 0.5, 5, { mat: 'oxide', at: [0, -2.6, 0] }); const S = new Sticks(); for (const x of [-13.5, 13.5]) for (const q of [-2.4, 2.4]) S.add([x, -0.2, q], [0, 13, 0], 0.13); S.add([-0.7, 13.5, 0], [-0.7, 44, 0], 0.16); S.add([0.7, 13.5, 0], [0.7, 44, 0], 0.16); S.done(k, 'cable'); k.box(2.4, 3, 1.6, { mat: 'crane', at: [0, 12.4, 0], solid: false }); k.box(5, 2, 5.4, { mat: 'crane', at: [0, 43.6, 0], solid: false });
  } });
  const b2 = new Plan(-32, z, -90).swing(28, -11, 20).widths([[0, 4]]); b2.heights([[0, 78.1], [4, 78.4], [24, 83.4], [28, H.q1], [b2.length, H.q1]]); deck(k, b2, 0, b2.length - 2, { mat: 'planks', side: 'plankEnd', curb: 'orange', clear: onDisc(P1, 0, R1B, H.q1) }); webs(k, b2, 0.3, b2.length - 4, 2.4); k.box(1.6, 7.9, 8, { mat: 'sisal', at: [-32.6, 69.6, z] });
  gantry(k, z); if (back) return; k.boostPad([79.5, h + 0.03, 25.2], [0, -58, 0], { w: 5, l: 6 }); chevrons(k, b1, 14, 4.4); chevrons(k, b2, 7, 4.4);
  k.alt('beam', { from: 'beam', to: 'beamEnd', weight: 0.4, skill: 0.4 }, [N([80, h, 24.4], 3), N([72.5, h, 29.8], 3), N([67, h, 32], 3, { jump: 'hold' }), N([53, h + 7, z], 3), N([42, h + 9.4, z], 3), N([25.2, 73.9, z], 3, { jump: 'hold' }), N([-7, 74.4, z], 1.6), N([-14, 74.4, z], 1.6, { jump: 'hold' }), b2.node(4, { w: 3 }), b2.node(13, { w: 3 }), b2.node(23, { w: 3 })]);
}

/** Straight up the biggest scratching board in town and a kick back onto the crane's arm, instead of the third corner. */
export function claw(k: TrackKit, U: Plan): void {
  const a = U.at, c = new Plan(-4, -18.6, -90).swing(40, -17, 26), h0 = U.h(a.p2b + 4) - 0.1; c.heights([[0, h0], [14, h0 + 2.2], [c.length, h0 + 3]]).widths([[0, 4]]); deck(k, c, 5, c.length, { mat: 'planks', side: 'plankEnd', curb: 'orange', clear: on(U, a.p2b - 12, a.p2b + 30) }); webs(k, c, 9, c.length - 0.3, 2.4); lip(k, c, c.length);
  k.group({ at: [-58, 68, -36.5], rot: 104 }, () => { k.box(13, 46, 1.6, { mat: 'sisal' }); for (const x of [-7, 7]) k.box(1.2, 47.5, 2.4, { mat: 'plankEnd', at: [x, -0.8, 0] }); for (const y of [-1.4, 46]) k.box(15.4, 1.8, 2.6, { mat: 'plankEnd', at: [0, y, 0] }); });
  // a mat of the same sisal shows the way to it, and covers the seam where the two decks cross
  const road = (x: number, z: number): number => { let d = 99, h = 0; for (let s = a.p2b - 8; s < a.p2b + 30; s += 0.5) { const q = U.pose(s), e = Math.hypot(q.x - x, q.z - z); if (e < d) { d = e; h = e < U.w(s) + 0.2 ? U.h(s) : -99; } } return h; };
  const mat = (l: (s: number) => number, r: (s: number) => number, m: string, tint: string | undefined, n: number): void => { k.add(G.sweep(c.frames(3.7, c.length - 16.4, 0.8), (f) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const u = l(f.s) + ((r(f.s) - l(f.s)) * i) / n, y = f.pos.y + f.right.y * u; return [u, Math.max(road(f.pos.x + f.right.x * u, f.pos.z + f.right.z * u), f.s < 4.9 ? -99 : y) - y + 0.08]; }), { smooth: true }), { mat: m, tint, solid: false }); };
  const left = (s: number): number => Math.max(-3.9, -1.1 - (s - 5) * 0.27); mat((s) => left(s) + 0.5, () => 3.3, 'sisal', undefined, 10); mat(left, (s) => left(s) + 0.5, 'print', '#fff3dc', 1); mat(() => 3.3, () => 3.8, 'print', '#fff3dc', 1);
  k.add(G.sweep(U.frames(a.jib + 18, a.jib + 42), (f) => [[f.w - 0.02, 0], [17, 0], [17, -1.2], [f.w - 0.02, -1.2]], { caps: true }), { mat: 'runner', only: 'collision' });
  k.add(G.sweep(U.frames(a.jib + 18, a.jib + 42), (f) => [[f.w - 0.02, -0.06], [f.w + 0.03, 0], [17, 0], [17, -1.2], [f.w - 0.02, -1.2]], { caps: true }), { mat: 'runner', only: 'visual' }); // tucked under the edge of the steel
  chevrons(k, c, c.length - 13, 5); k.boostPad([-39.6, 107.86, -42.2], [-9.2, 112, 0], { w: 5, l: 6 });
  k.alt('claw', { from: 'claw', to: 'clawEnd', weight: 0.35, skill: 0.5 }, [...c.nodes(4, c.length - 11, 9), c.node(c.length - 2, { jump: 'hold' }), N([-56.6, h0 + 6, -36], 3, { climb: true }), N([-56.6, 106.4, -36], 3, { jump: 'hold' }), N([-44, 107.2, -39.4], 3.5), N([-34, 108.7, -43.4], 3.5)]);
}

/** The crane's own arm runs on beyond the diving board: half as far again before the drop, straight into the jumping sheet. */
export function arm(k: TrackKit, U: Plan, short: Plan): void {
  const a = U.at, y = (x: number): number => U.h(a.jib) + ((x - P1) * (H.tip - H.jib)) / (TIP_X - P1) + 1.1; const z = -57.6; k.rail([[-54, y(-54), z + 0.9], [-46, y(-46), z], [-10, y(-10), z], [44, y(44), z]], { mat: 'crane', r: 0.34 });
  k.alt('arm', { from: 'arm', to: 'short', weight: 0.3, skill: 0.55 }, [N(U.p(a.jib + 10, -3.6), 2.5), N([-57.6, y(-57.6) - 1.1, -55.6], 2, { jump: 'tap' }), N([-49, y(-49), z + 0.2], 1, { rail: true }), N([-30, y(-30), z], 1, { rail: true }), N([0, y(0), z], 1, { rail: true }), N([24, y(24), z], 1, { rail: true }), N([43.6, y(43.6), z], 1, { air: true }),
    ...([[52, 123.4, -57], [65, 119.5, -56], [79, 107.5, -54.5], [91, 88.5, -53.5], [102, 68, -52.5], [113, 46, -51.5]] as V3[]).map((p) => N(p, 8, { air: true })), N([120, 15.4, -51], 8, { jump: 'hold' }), N([142, 28, -50], 8, { air: true }), N([176, 0.2, -50], 4), ...short.nodes(short.at.turn - 8, short.length - 9, 8)]);
}
