// THE NIGHT BEFORE CATMAS, part 4: THE TREE. A trunk, a gold ribbon down its back, a garland road round it, six dozen boughs, a star. And how all of that comes down.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { bow, bulb, cane, glass, gloss, paint, rope, tinsel } from './catmas_look.ts';
import { smoke } from './catmas_toys.ts';
import { BULBS, C, CRASH, FAIRY, FALL, fallen, garland, garlandR, garlandW, garlandY, gone, exit, KNIT, lap, RAD, RIBBON, ribbon, STEEP, T, tilt, TRAIN, treePose, trunkR, TURNS, type Pt } from './catmas_plan.ts';

const smooth = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const wrap = (a: number): number => ((((a + 180) % 360) + 360) % 360) - 180;

// All the pieces ask for the same pose in the same instant: work it out once.
const P0 = new Vector3(), Q0 = new Quaternion(); let when = NaN, clock = NaN, lead = 0, since = -1;
function pose(t: number, ctx: MotionContext): number { if (t !== when || ctx.finalT !== clock || ctx.leaderLap !== lead) { since = treePose(t, ctx, P0, Q0); when = t; clock = ctx.finalT; lead = ctx.leaderLap; } return since; }
const v = new Vector3(), q = new Quaternion(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
/** Rides along with the tree, hinged at `at` (in the tree's space). */
function hinge(p: Vector3, o: Quaternion, at: V3, yaw: number, fold: number): void { p.set(...at).applyQuaternion(Q0).add(P0); o.copy(Q0).multiply(q.setFromAxisAngle(Y, yaw * RAD)).multiply(q.setFromAxisAngle(X, fold * RAD)); }

// ------------------------------------------------------------------------------------------------- boughs

/** One flat triangle, seen from above, whichever way round its corners come. */
function leaf(s: G.Shape, a: V3, b: V3, c: V3, ua: [number, number], ub: [number, number], uc: [number, number]): void {
  n0.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(n1.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); const up = n0.y >= 0, q = up ? n0 : n0.negate(), i = s.p.length / 3;
  for (const [p, u] of up ? [[a, ua], [b, ub], [c, uc]] as const : [[a, ua], [c, uc], [b, ub]] as const) G.vert(s, p[0], p[1], p[2], q.x, q.y, q.z, u[0], u[1]); s.i.push(i, i + 1, i + 2);
}
const n0 = new Vector3(), n1 = new Vector3();
/** `inner`: short, close to the trunk; when the tree goes, it closes like an umbrella. */
export interface Bough { a: number; h: number; L: number; W: number; drop: number; ball: number; inner?: boolean }
/** A pointed twig from B in the direction `yaw`, folded along the middle, `l` long, `hw` to either side. `u` is how far out on the bough. */
interface Spray { B: V3; yaw: number; l: number; hw: number; sag: number; deep: boolean }
/** No twigs inside the trunk: they would come out on the other side, where the ribbon is. */
const ROOT = 5;
/** All the twigs of a fir bough along +z: on both sides of a drooping spine, a dark layer below to give it depth, one at the end. */
export function sprays(b: Bough, r: { range(a: number, b: number): number }): Spray[] {
  const { L, W, drop } = b, n = Math.max(3, Math.round((L - ROOT) / 4.2)), hw = (L / n) * 0.62, out: Spray[] = [], spine = (u: number): V3 => [0, -drop * u ** 1.7, u * L];
  for (const q of [-1, 1]) for (let i = 0; i < n; i++) {
    const u = ROOT / L + (1 - ROOT / L) * ((i + 0.3) / n), B = spine(u), l = W * Math.max(0, Math.sin(Math.PI * Math.min(1, 0.2 + Math.min(1, u + 0.12) * 0.8))) ** 0.75 * r.range(1.12, 1.4), yaw = q * (62 - 26 * u + r.range(-5, 5)) * RAD;
    out.push({ B, yaw, l, hw, sag: 0.62, deep: false }, { B: [0, B[1] - 1.3, B[2] + 0.4 * hw], yaw: yaw * 0.86, l: l * 0.86, hw: hw * 1.1, sag: 0.8, deep: true });
  }
  out.push({ B: spine(0.86), yaw: 0, l: L * 0.17, hw: W * 0.24, sag: 0.4, deep: false }); return out;
}
/** A place on a twig: t along it, x across, y above. */
const onSpray = (s: Spray, t: number, x: number, y: number): V3 => { const dx = Math.sin(s.yaw), dz = Math.cos(s.yaw); return [s.B[0] + dx * s.l * t + dz * x, s.B[1] - s.sag * s.l * t * t + y, s.B[2] + dz * s.l * t - dx * x]; };
/** Builds them, with this year's bright tips. Returns where lights may hang. */
export function bough(k: TrackKit, S: Spray[], tint: Hex): V3[] {
  const tips: V3[] = [], old = G.shape(), fresh = G.shape(), deep = G.shape();
  S.forEach((e, i) => {
    if (e.l < 0.3) return; // the last pair has no length left: folded flat, all its leaves would lie in one plane
    const { l, hw } = e, s = e.deep ? deep : old, tip = e.deep ? deep : fresh, T = onSpray(e, 1.04, 0, 0), M = onSpray(e, 0.6, 0, 0.16 * hw);
    for (const q of [-1, 1]) { const b = onSpray(e, -0.04, q * hw * 0.5, -0.2 * hw), m = onSpray(e, 0.52, q * hw, -0.42 * hw); leaf(s, e.B, b, m, [0, 0], [q * hw * 0.5, 0], [q * hw, -0.52 * l]); leaf(s, e.B, m, M, [0, 0], [q * hw, -0.52 * l], [0, -0.6 * l]); leaf(tip, M, m, T, [0, -0.6 * l], [q * hw, -0.52 * l], [0, -l]); }
    if (i % 4 === 2 && i < S.length - 1 && l > 1) tips.push([T[0], T[1] - 0.5, T[2]]);
  });
  k.add(old, { mat: 'needles', tint, solid: false, id: 0.45 }); k.add(fresh, { mat: 'tips', tint, solid: false, id: 0.45 }); k.add(deep, { mat: 'needles', tint: '#5f7f86', solid: false, id: 0.45 });
  return tips;
}

type Run = (P: { p: V3; w?: number }[], w?: number) => void;
/** The ways of the lap on which it falls. */
function front(run: Run): void {
  const L = lap(), i0 = L.findIndex((q) => q.tag === 'table'), i1 = L.findIndex((q) => q.tag === 'guards'); run(L.slice(i0, i1 + 1)); run(L.slice(0, 7)); run([{ p: [6, 0, -8.6] }, { p: [26, 0, -14.6] }, { p: [45, 0, -22] }], 4.4); run(FAIRY.map((p) => ({ p })), 1.6); run([...KNIT, { p: [58, 21.4, -94], w: 2 }, { p: [-30, 21, -94.6], w: 2 }]);
  run([{ p: [-3, 13, 12.4] }, { p: [23, 13, 13] }, { p: [39, 13, 6.6] }, { p: [46.6, 13, -0.5] }], 5); run([4, 40, 80, 122].map((h) => ({ p: fallen(ribbon(h)) })), 4.2);
}
/** A map of all the ways that must be free once the tree lies, in patches of two by two: how high somebody runs there. */
const X0 = -200, Z0 = -150, COLS = 210;
export function ways(mark: (run: Run) => void = front): number[][] {
  const M: number[][] = [], run: Run = (P, w) => { for (let i = 0; i < P.length - 1; i++) { const a = P[i].p, b = P[i + 1].p, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2)), r = (w ?? P[i].w!) + 1.4; for (let j = 0; j < n; j++) {
    const x = a[0] + ((b[0] - a[0]) * j) / n - X0, y = a[1] + ((b[1] - a[1]) * j) / n, z = a[2] + ((b[2] - a[2]) * j) / n - Z0;
    for (let c = Math.floor((x - r) / 2); c <= (x + r) / 2; c++) for (let d = Math.floor((z - r) / 2); d <= (z + r) / 2; d++) if (Math.hypot(c * 2 + 1 - x, d * 2 + 1 - z) < r) { const H = (M[c + d * COLS] ??= []); if (!H.some((h) => Math.abs(h - y) < 0.8)) H.push(y); }
  } } };
  mark(run); return M;
}
/** Where a bough ends up when the tree lies. It tries every way of being bent and takes the one that keeps out of everybody's way. If there is none it is `lost`: it goes through the floor. */
export function rest(b: Bough, S: Spray[], M: number[][], at: Vector3, o: Quaternion, RIB = RIBBON): { a: number; f: number; lost: boolean } {
  const P = S.flatMap((s) => [onSpray(s, 1.04, 0, 0), onSpray(s, 0.78, 0, 0), onSpray(s, 0.52, -s.hw, -0.42 * s.hw), onSpray(s, 0.52, s.hw, -0.42 * s.hw), s.B]); if (b.ball) for (const [x, y, z] of [[0, 0, 0], [3, 0, 0], [-3, 0, 0], [0, 3, 0], [0, -3, 0], [0, 0, 3], [0, 0, -3]]) P.push([x, y - b.drop - 4.5, z + b.L * 0.97]);
  const root = new Vector3(0, b.h, 0).applyQuaternion(o).add(at), p = new Vector3(), turn = new Quaternion(), beside = wrap(b.a - RIB), from = b.inner ? RIB + Math.sign(beside || 1) * Math.max(84, Math.abs(beside)) : b.a, natural = b.inner ? -80 : 0; let best = 1e9, pick = { a: b.a, f: 0 };
  const attempt = (a: number, f: number): void => {
    let cost = Math.abs(wrap(a - from)) * 0.05 + Math.abs(f - natural) * 0.04; turn.copy(o).multiply(q.setFromAxisAngle(Y, -a * RAD)).multiply(q.setFromAxisAngle(X, f * RAD));
    for (const c of P) { if (cost >= best) return; p.set(...c).applyQuaternion(turn).add(root); if (p.y < 0) continue; const H = M[Math.floor((p.x - X0) / 2) + Math.floor((p.z - Z0) / 2) * COLS]; if (H) for (const h of H) { const y = p.y - h; if (y > -0.5 && y < 9.5) { cost += y < 7 ? 8 : 3; break; } } }
    if (cost < best) { best = cost; pick = { a, f }; }
  };
  for (let da = -90; da <= 90; da += 15) for (let f = -84; f <= 78; f += 18) attempt(from + da, f); const { a, f } = pick; for (const da of [-7.5, 0, 7.5]) for (const df of [-9, 0, 9]) attempt(a + da, Math.max(-86, f + df));
  return { ...pick, lost: best >= 11 };
}

export function boughs(): Bough[] {
  const out: Bough[] = []; let s = 0;
  // one under the road every fifteen steps
  for (let a = 20; a < TURNS; a += (15 / garlandR(a)) / RAD) {
    const R = garlandR(a), off = Math.abs(wrap(a - RIBBON)), L = R + garlandW(a) + 5.5, drop = 0.15 * L; if (off < (R > 24 ? 19 : 30)) continue;
    const y = garlandY(a) - 1.9; if (y < 7) continue; out.push({ a, h: y + drop * (R / L) ** 1.7, L, W: 3.4 + R * 0.115, drop, ball: s++ % 2 ? 1 : 0 });
  }
  // and the rest of the tree in between: a body of short boughs that nobody can see through, longer ones where there is room above the heads of those who run on the garland
  let n = 0; for (let h = 9; h < 99; h += 1.3) {
    const a = n++ * 137.5, off = Math.abs(wrap(a - RIBBON)); if (off < 36) continue; const R = 44 - ((h - 5.5) * 30) / 90.5; let gap = 1e9, inside = R - 2;
    for (let g = ((a % 360) + 360) % 360; g < TURNS + 30; g += 360) { const d = h - garlandY(g); if (d > -4 && d < gap) { gap = d; inside = garlandR(g) - garlandW(g) - 2.6; } }
    const tuck = gap < 17, L = tuck ? Math.min(R - 2, inside) : R - 2; if (L < 6) continue; out.push({ a, h, L, W: (tuck ? 4.2 : 3.2) + R * 0.11, drop: tuck ? L * 0.12 : R * 0.17, ball: 0, inner: tuck });
  }
  return out;
}

// --------------------------------------------------------------------------------------------------- the tree

/** The garland in pieces: a piece that would lie in somebody's way when the tree is down drops through the floor instead, the arches over the ribbon stay. Between 262 and 283 it is torn, and patched with baubles. */
export const TORN: [number, number] = [262, 283];
const PIECES: [number, number, boolean][] = [[0, 45, false], [45, 135, false], [135, 225, false], [225, TORN[0], false], [TORN[1], 318, false], [318, 402, true], [402, 495, false], [495, 585, false], [585, 672, false], [672, 768, true], [768, 855, false], [855, 945, false], [945, 1034, false], [1034, TURNS, true]];
/** Eight baubles are stuck in the tear, and one hops across on them. Their size. */
const HOP = 2.75;
/** On the way from the lane to where the spiral proper begins: a red tongue on the right half of the lane, so that whoever stays on the floor never meets its edge. World coordinates. */
export const ENTRY: Pt[] = [{ p: [125, 0.14, 91.2], w: 0.5 }, { p: [121.4, 0.14, 91.2], w: 2.2 }, { p: [115.6, 0.14, 90.9], w: 3.5 }, { p: [107.4, 0.14, 90], w: 4.4 }, { p: [96.4, 0.25, 87], w: 5.1 }, { p: [84, 1, 79.8], w: 5.6 }, { p: [71.7, 2.5, 69.3], w: 5.5 }, { p: [58.8, 4.2, 60.6], w: 5.4 }];
/** Where its edges are still open (tree space): the right rope begins where it leaves the lane, the left one at the post of the gantry. */
const mouth = (q: number, p: V3): boolean => p[2] > 30 && p[0] > (q > 0 ? 54 : 34.6);
export const spiral = (from: number, to: number, w?: number, every = 7): Pt[] => { const out: Pt[] = []; for (let a = from; a < to - 2; a += every / garlandR(a) / RAD) out.push({ p: garland(a), w: w ?? garlandW(a) }); out.push({ p: garland(to), w: w ?? garlandW(to) }); return out; };
/** Off the tree top, straight ahead, to where the zip line starts. Tree space. */
export const LEAVE: Pt[] = [{ p: exit(5), w: 4.1 }, { p: exit(10), w: 4 }, { p: exit(14.6), w: 3.6 }];

const local = (P: Pt[]): Pt[] => P.map((e) => ({ p: [e.p[0] - T[0], e.p[1] - T[1], e.p[2] - T[2]], w: e.w }));
/** Outside, the climb is closed by a net of fairy lights (one could glide off anywhere otherwise), with streets of gingerbread houses in it. The top is open. */
const netted = (a: number): boolean => a > 96 && a < 1000, STREETS: [number, number][] = [[148, 214], [440, 612], [790, 905]], street = (a: number): boolean => STREETS.some(([p, q]) => a > p - 6 && a < q + 6);
export function rims(k: TrackKit, P: Pt[]): void {
  const F = k.curve(P.map((p) => ({ ...p, bank: 5 }))).frames, s = G.shape(), cone = (p: Vector3): number => Math.atan2(-p.x, p.z) / RAD; let last = cone(F[0].pos), a = last;
  const edge = F.map((f) => { const c = cone(f.pos); a += wrap(c - last); last = c; return [a, f] as const; });
  const first = edge.findIndex(([, f]) => !mouth(1, [f.pos.x + f.right.x * f.w, 0, f.pos.z + f.right.z * f.w])), wide = (j: number, q: number): number => (q > 0 && j - first < 3 ? 1.8 - (j - first) * 0.6 : 0); // the right rope opens like a funnel behind the ball on its end: whoever cuts the corner there is led in and not stopped dead
  for (let i = 0; i < edge.length - 1; i++) for (const q of [-1, 1]) { // right of the road (1) is the side of the trunk, left (-1) the drop
    const at = (j: number, x: number, y: number): V3 => { const f = edge[j][1]; x += wide(j, q); return [f.pos.x + f.right.x * q * (f.w + x) + f.up.x * y, f.pos.y + f.right.y * q * (f.w + x) + f.up.y * y, f.pos.z + f.right.z * q * (f.w + x) + f.up.z * y]; }, A = edge[i][0];
    if (q > 0 ? i < first : mouth(q, at(i, 0, 0))) continue; const h = A < 2 ? 2.7 /* lower, and whoever drifts against it hauls himself up on it */ : q < 0 || netted(A) ? 11 : 3.2, face = (x0: number, y0: number, x1: number, y1: number): void => { const p = [at(i, x0, y0), at(i + 1, x0, y0), at(i + 1, x1, y1), at(i, x1, y1)]; if (q > 0) G.quad(s, p[1], p[0], p[3], p[2]); else G.quad(s, p[0], p[1], p[2], p[3]); };
    face(0, -0.3, 0.2, h); face(0.2, h, 1.2, h); face(1.2, h, 1.2, -0.9);
  }
  k.add(s, { mat: 'gold', surf: 'slick', only: 'collision' });
}
export function garlandRoad(k: TrackKit, P: Pt[], look: boolean, near = false): void {
  const road = P.map((p) => ({ ...p, bank: 5 })); if (!look) { k.road(road, { mat: 'tinsel', thick: 0.9, only: 'collision' }); return; }
  k.road(road, { mat: 'tinsel', side: 'needles', thick: 0.9, solid: false }); const F = k.curve(road).frames, side = (x: (w: number) => number, y: number, every: number): V3[] => F.filter((_, i) => i % every === 0 || i === F.length - 1).map((f): V3 => [f.pos.x + f.right.x * x(f.w) + f.up.x * y, f.pos.y + f.right.y * x(f.w) + f.up.y * y, f.pos.z + f.right.z * x(f.w) + f.up.z * y]);
  for (const q of [-1, 1]) { // two fat ropes of fir carry it, two of tinsel lie on its edges, and there are lights on everything
    const under = side((w) => q * w * 0.66, -2.9, 2); if (under.length > 1) rope(k, under, 1.75, 'needles', { spikes: 5, step: 2.6, deep: 0.55, id: 0.46, tint: q > 0 ? '#ffffff' : '#b9d6c6' });
    under.forEach((p, i) => { if (i % 4 === 1) bulb(k, [p[0], p[1] - 1.8, p[2]], i + (q > 0 ? 1 : 3), 0.55); });
    const L = side((w) => q * (w + 0.9), 0.85, 2).filter((p) => !mouth(q, p)); if (L.length > 1) tinsel(k, L, 1.05); L.forEach((p, i) => { if (i % 2 === 0 && (i || !near)) bulb(k, [p[0], p[1] + 1.45, p[2]], i / 2 + (q > 0 ? 2 : 0), 0.62, near ? 12 : 8); }); if (near) { k.ball(1.75, glass(q > 0 ? C.blue : C.gold, { at: [L[0][0], L[0][1] + 0.7, L[0][2]], seg: 18, solid: false })); k.torus(1.74, 0.16, { mat: 'gold', at: [L[0][0], L[0][1] + 0.7, L[0][2]], seg: 20, sides: 4, solid: false }); }
  }
}

/** Somewhere on the garland: local +z points away from the trunk, +x back down the road. */
const spot = (k: TrackKit, a: number, out: number, up: number, fn: () => void): void => k.group({ at: garland(a, out, up), rot: -a }, fn);
const DOUGH: Hex[] = ['#c9803f', '#b06a34', '#d6934f', '#9e5a2c'];
/** Gingerbread houses, one storey or two. Icing on the roof, icicles on the eaves, a candy cane round the door, somebody at home. The road is at -z. */
function house(k: TrackKit, i: number): void {
  const w = 5.2 + (i % 3) * 0.5, h = 4.4 + ((i * 7) % 4) * 0.8, d = 4.6, rh = 3.2 + (i % 2) * 0.5, tall = h > 5.8, ice = (o: object): Parameters<typeof k.box>[3] => paint(C.icing, { id: 0.52, ...o }), slope = Math.atan2(rh, w / 2 + 0.7) / RAD;
  k.box(w + 2.6, 0.5, d + 2.4, { mat: 'cuff', at: [0, -0.45, 0] }); k.cyl(1.2, 2.6, { mat: 'needles', at: [0, -3, 0], r2: 5, sides: 8, scale: [1, 1, 0.82] }); k.box(w, h, d, paint(DOUGH[i % 4], { grad: 0.25 })); k.prism(w, rh, d - 0.1, paint(DOUGH[i % 4], { at: [0, h, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.42, h, 0.42, ice({ at: [(x * w) / 2, 0, (z * d) / 2] }));
  for (const x of [-1, 1]) { // the roof: two slabs of icing, smarties on them, icicles below
    k.group({ at: [x * (w / 4 + 0.28), h + rh / 2 + 0.05, 0], rot: [0, 0, -x * slope] }, () => { k.box(Math.hypot(w / 2 + 0.7, rh) + 0.5, 0.55, d + 1.5, { mat: 'cuff', at: [0, -0.1, 0] }); for (const [u, z] of [[-1.1, -1.6], [0.4, 0], [-1.1, 1.6]]) k.ball(0.44, gloss(BULBS[(i + (u > 0 ? 2 : 0) + (z > 0 ? 1 : 0) + 5) % 5], { at: [u, 0.5, z], squash: 0.55, seg: 6 })); });
    for (let j = 0; j < 4; j++) k.cone(0.26, 0.9 + ((i + j) % 3) * 0.4, ice({ at: [x * (w / 2 + 0.75), h - 0.1, (j - 1.5) * 1.5], rot: [180, 0, 0], sides: 4 }));
  }
  k.box(0.9, 2.6, 0.9, paint(DOUGH[(i + 1) % 4], { at: [w * 0.24, h + rh * 0.55, 0.7] })); k.box(1.3, 0.45, 1.3, { mat: 'cuff', at: [w * 0.24, h + rh * 0.55 + 2.5, 0.7] });
  // the front
  const dx = i % 2 ? 1.25 : -1.25; k.box(1.5, 2.7, 0.24, paint(['#7c2a2a', '#2c6b4a', '#35528f'][i % 3], { at: [dx, 0, -d / 2 - 0.05] })); k.ball(0.14, gloss(C.gold, { at: [dx + 0.45, 1.3, -d / 2 - 0.25], seg: 5 })); cane(k, [[dx - 1, 0, -d / 2 - 0.2], [dx - 1, 2.6, -d / 2 - 0.2], [dx, 3.4, -d / 2 - 0.2], [dx + 1, 2.6, -d / 2 - 0.2], [dx + 1, 0, -d / 2 - 0.2]], 0.2, 0.7);
  const pane = (x: number, y: number, z: number, big: number, cat: boolean): void => { const q = Math.sign(z); k.box(big, big, 0.2, { mat: 'warm', at: [x, y, z] }); for (const e of [-1, 1]) k.box(0.2, big + 0.3, 0.3, ice({ at: [x + (e * big) / 2, y - 0.1, z] })); for (const e of [0, 1]) k.box(big + 0.4, 0.2 + (1 - e) * 0.12, 0.34 + (1 - e) * 0.3, ice({ at: [x, y - 0.1 + e * big, z] })); if (!cat) { k.box(0.13, big, 0.26, ice({ at: [x, y, z] })); k.box(big, 0.13, 0.26, ice({ at: [x, y + big * 0.45, z] })); } else { k.ball(0.55, paint(['#3a3048', '#e0914a', '#9a8fb0'][i % 3], { at: [x, y + 0.42, z + q * 0.1], seg: 8, scale: [1, 0.9, 0.5] })); for (const e of [-1, 1]) k.cone(0.2, 0.42, paint(['#3a3048', '#e0914a', '#9a8fb0'][i % 3], { at: [x + e * 0.32, y + 0.76, z + q * 0.1], sides: 4 })); } };
  pane(-dx * 1.05, 1.5, -d / 2 - 0.04, 1.5, i % 3 === 0); for (const x of [-1.3, 1.3]) pane(x, 1.5, d / 2 + 0.04, 1.4, i % 4 === 1 && x > 0); if (tall) { pane(0, 4.3, -d / 2 - 0.04, 1.1, false); pane(0, 4.3, d / 2 + 0.04, 1.1, i % 3 === 1); }
  // and the garden: a lollipop, two gumdrops
  k.cyl(0.13, 2.8, paint(C.icing, { at: [w / 2 + 0.9, 0, -1.6], sides: 5 })); k.cyl(1, 0.42, gloss(BULBS[(i * 2) % 5], { at: [w / 2 + 0.9, 3.5, -1.8], rot: [90, 0, 0], sides: 14 })); k.cyl(0.5, 0.52, paint(C.icing, { at: [w / 2 + 0.9, 3.5, -1.85], rot: [90, 0, 0], sides: 8 })); for (const [x, c] of [[-w / 2 - 0.8, 2], [w / 2 + 0.7, 0]]) k.cone(0.62, 1.05, gloss(BULBS[(i + c) % 5], { at: [x, 0, 1.2], sides: 7 }));
}
/** One string of the light net. */
function strand(k: TrackKit, j: number): void { k.tube([[0, 0, 0], [0, 10.5, 0.6]], 0.09, paint('#1c4a38', { sides: 3, step: 6 })); for (let i = 0; i < 4; i++) bulb(k, [0, 1.6 + i * 2.7 + (j % 2) * 1.3, 0.1 + i * 0.15], i + j * 2, 0.5, 8); if (j % 3 === 1) k.torus(0.9, 0.26, { mat: 'needles', at: [0, 10.4, 0.7], rot: [90, 0, 0], seg: 8, sides: 4 }); }
/** Gingerbread men, holding hands. They catch whoever leaps too far. Both sides are iced: the whole room can see them. */
function man(k: TrackKit, i: number): void {
  const O: [number, number][] = [[0.6, 2], [1.5, 0], [2.6, 0.2], [1.5, 3.4], [1.4, 4.4], [2.7, 4.7], [2.7, 5.9], [1, 5.7], [1.4, 6.6], [1.4, 7.8], [0.6, 8.7]], body = (f: number): [number, number][] => [...O, ...O.map(([x, y]): [number, number] => [-x, y]).reverse()].map(([x, y]) => [x * f, 4.3 + (y - 4.3) * f]); k.extrude(body(1), 0.9, paint(DOUGH[i % 3])); k.extrude(body(0.9), 1.02, paint(C.icing)); k.extrude(body(0.84), 1.12, paint(DOUGH[i % 3]));
  for (const z of [-1, 1]) { for (const s of [-1, 1]) { k.ball(0.26, paint(C.ink, { at: [s * 0.55, 7.5, z * 0.6], seg: 6 })); k.ball(0.24, paint(C.pink, { at: [s * 0.95, 7, z * 0.5], seg: 6 })); k.box(0.9, 0.3, 0.3, { mat: 'cuff', at: [s * 1.9, 0.7, z * 0.55] }); } k.torus(0.5, 0.1, paint(C.icing, { at: [0, 7.05, z * 0.62], rot: [90, z > 0 ? 90 : -90, 0], arc: 180, seg: 6, sides: 4 })); for (const y of [3.4, 4.4]) k.ball(0.34, gloss(BULBS[(i + (y > 4 ? 2 : 0)) % 5], { at: [0, y, z * 0.62], seg: 6 })); } k.torus(1.05, 0.3, paint([C.red, C.green, C.blue][i % 3], { at: [0, 6, 0], seg: 10, sides: 5 }));
}
/** Two candy canes leaning towards each other over the road, with mistletoe where they meet. */
function canes(k: TrackKit, a: number): void { const w = garlandW(a) + 0.9; for (const s of [-1, 1]) spot(k, a, s * w, 0, () => { cane(k, [[0, 0, 0], [0, 6, 0], [0, 9.4, -s * 0.8], [0, 11, -s * 3], [0, 9.8, -s * 5]], 0.75, 3.4); k.group({ at: [0, 6.2, 0] }, () => bow(k, [0, -0.6, 0], 2.1, C.red)); }); }
/** What hangs and stands along the way up: only to look at, the edges do the holding. */
export function treats(k: TrackKit, from: number, to: number): void {
  const here = (a: number): boolean => a >= from && a < to; for (const [a0, a1] of STREETS) for (let a = a0 - 1.8; a <= a1 + 2; a += 15.2 / garlandR(a) / RAD) if (here(a)) spot(k, a + 3.8 / garlandR(a) / RAD, garlandW(a) + 1.6, 0, () => { cane(k, [[0, -0.5, 0], [0, 4.4, 0]], 0.2, 0.8); k.ball(0.85, { mat: 'lamp', tint: '#ffd68a', at: [0, 5, 0], seg: 7 }); k.cone(0.9, 0.7, paint(C.icing, { at: [0, 5.6, 0], sides: 6 })); }); let i = 0; for (const [a0, a1] of STREETS) for (let a = a0; a <= a1; a += 7.6 / garlandR(a) / RAD) { i++; if (here(a)) spot(k, a, garlandW(a) + 4.2, 0, () => house(k, i)); }
  for (const a of [28, 345, 640, 760, 1012]) if (here(a)) canes(k, a); for (let a = 100, j = 0; a < 1000; a += 5.2 / garlandR(a) / RAD, j++) if (here(a) && !street(a) && !(a > 284 && a < 330)) spot(k, a, garlandW(a) + 1.3, 1.6, () => strand(k, j)); for (let a = 287, j = 0; a < 328; a += 8.6, j++) if (here(a)) spot(k, a, garlandW(a) + 2.6, 0.2, () => man(k, j));
}

/** Two candy canes bring everybody to the start of the zip line, however fast. Tree space. */
function funnel(k: TrackKit): void { for (const s of [-1, 1]) { const at = (t: number, side: number): V3 => { const [x, y, z] = exit(t, 0.7), yaw = (270 - TURNS) * RAD; return [x + Math.cos(yaw) * s * side, y, z - Math.sin(yaw) * s * side]; }; k.tube([at(15.8, 1.75), at(13, 1.85), at(3, 5)], 0.65, { mat: 'wrap3', sides: 7, step: 2, surf: 'slick', only: 'collision' }); cane(k, [at(15.8, 1.75), at(13, 1.85), at(3, 5)], 0.65, 3); } }

export function tree(k: TrackKit): void {
  // the ribbon down its back: a strip a little wider than the trunk, flat enough to run on
  const w = 3.9, yaw = Math.atan2(-FALL.x, -FALL.z), cx = Math.cos(yaw), cz = -Math.sin(yaw), at = (h: number, x: number, d: number): V3 => { const [px, , pz] = ribbon(h, d); return [px + cx * x, h, pz + cz * x]; };
  const satin = (H: number[], e = w): void => { const s = G.shape(); for (let i = 0; i < H.length - 1; i++) { const a = H[i], b = H[i + 1]; G.quad(s, at(a, -e, 0), at(a, e, 0), at(b, e, 0), at(b, -e, 0), [-e, a, e, b]); G.quad(s, at(a, e, 0), at(a, e, -1), at(b, e, -1), at(b, e, 0)); G.quad(s, at(a, -e, -1), at(a, -e, 0), at(b, -e, 0), at(b, -e, -1)); }
    k.add(s, { mat: 'satin', surf: 'slick', id: 0.8 }); const n = H.length - 1; for (const x of [-e, e]) k.tube([at(H[0], x, 0.05), at((H[0] + H[n]) / 2, x, 0.05), at(H[n], x, 0.05)], 0.24, { mat: 'felt', sides: 5, step: 8, solid: false, id: 0.7 }); };
  // the trunk, solid for good: standing it is a landmark, lying it is a bridge. The light that comes out of the tree sits in here
  k.mover('trunk', { motion: (t, p, o, ctx) => { pose(t, ctx); p.copy(P0); o.copy(Q0); }, build: () => {
    k.cyl(trunkR(0), 98, { mat: 'bark', r2: trunkR(98), sides: 14, surf: 'slick' }); satin([1, 20, 40, 60, 80, 98]); for (const [h, r] of [[17, 66], [50, 58], [84, 52]]) k.light([0, h, 0], '#ffb552', { intensity: 1.55, radius: r });
    for (const h of [44, 88]) k.group({ at: [at(h, 0, 0.06)[0], h, at(h, 0, 0.06)[2]], rot: [-90, yaw / RAD + 180, 0] }, () => k.boostPad([0, 0, 0], 0, { w: 5.6 })); // and a big flat bow at its foot: once the tree lies, that is where one steps on
    k.group({ at: [at(15.5, 0, 0)[0], 0, at(15.5, 0, 0)[2]], rot: yaw / RAD }, () => { k.box(15.4, 15, 1.1, { mat: 'gold', at: [0, 8, -0.75], surf: 'slick', id: 0.83 }); k.deco(() => { for (const x of [-1, 1]) k.box(5.6, 13, 0.2, { mat: 'felt', at: [x * 4.4, 9, -0.12], id: 0.84 }); k.box(3, 15.6, 1.4, { mat: 'gold', at: [0, 7.7, -0.6], id: 0.85 }); }); });
  } });
  // the thin end would stick out in front of the star: it stays in the trunk like a telescope until the tree goes
  k.mover('top', { motion: (t, p, o, ctx) => { const s = pose(t, ctx); p.set(0, -27 * (1 - smooth(1.4, CRASH - 0.7, s)), 0).applyQuaternion(Q0).add(P0); o.copy(Q0); }, build: () => { k.cyl(trunkR(98), 24, { mat: 'bark', at: [0, 98, 0], r2: trunkR(122), sides: 10, surf: 'slick' }); k.ball(trunkR(122) + 0.2, glass(C.gold, { at: [0, 122, 0], seg: 12, solid: false })); satin([98, 110, 122.6], w - 0.05); } });

  // what one runs on. It lets go of everybody the moment the tree does
  k.mover('garland', { motion: (t, p, o, ctx) => { const s = pose(t, ctx); p.copy(P0); o.copy(Q0); if (s > 1.9) p.y -= 400; }, build: () => {
    garlandRoad(k, spiral(0, TORN[0]), false); garlandRoad(k, [...spiral(TORN[1], TURNS), ...LEAVE], false); rims(k, [...local(ENTRY), ...spiral(0, TURNS), ...LEAVE]); funnel(k);
    k.road(spiral(TORN[0] - 1.5, TORN[1] + 1.5).map((q) => ({ p: [q.p[0], q.p[1] - 0.45, q.p[2]] as V3, w: q.w, bank: 5 })), { mat: 'tinsel', thick: 0.9, only: 'collision', surf: { type: 'bounce', power: 13 } });
    for (const a of [16, 650, 1108]) k.group({ at: garland(a, 0, 0.06), rot: [-STEEP, 270 - a, 0] }, () => k.boostPad([0, 0, 0], 0, { w: 6 }));
  } });
  // the carpet in front of it. When the tree goes, whoever stands here is let down gently: a floor that is simply gone would take its cats along
  k.mover('mat', { motion: (t, p, o, ctx) => { const s = pose(t, ctx); if (s < 0) { p.copy(P0); o.copy(Q0); return; } p.set(...T); p.y -= Math.max(0, s - 1) * 6; o.identity(); }, build: () => { const P = [...local(ENTRY), { p: garland(0), w: garlandW(0) }]; garlandRoad(k, P, false); garlandRoad(k, P, true, true); } });
  PIECES.forEach(([a, b, stays], i) => k.mover(`garland${i}`, { solid: false, motion: (t, p, o, ctx) => {
    const s = pose(t, ctx); p.copy(P0); o.copy(Q0); if (!stays && s > CRASH - 0.9) { const d = s - CRASH + 0.9 - (i % 4) * 0.12; if (d > 0) { p.y -= Math.min(90, 26 * d * d); p.x += Math.min(2, d) * (i % 2 ? 3 : -3); } }
  }, build: () => { const lap = a > 0 && a !== TORN[1], way = spiral(lap ? a - 2 : a, b); if (lap) way[0].p[1] -= 0.17 + a / 1e4; /* tucked under the piece before it, like a roof tile */ garlandRoad(k, [...way, ...(b === TURNS ? LEAVE : [])], true); k.deco(() => { treats(k, a, b); if (b === TORN[0]) for (let j = 0; j < 8; j++) { const at = garland(TORN[0] + (j < 4 ? 5.2 : 15.8), ((j % 4) - 1.5) * 2.75, -HOP - 0.25 + (j % 3) * 0.12); k.ball(HOP, glass([C.gold, C.red, C.violet, C.blue, C.cream][(j * 3) % 5], { at, seg: 16 })); k.torus(HOP * 0.99, 0.2, { mat: 'gold', at, seg: 18, sides: 4 }); } }); if (a <= 700 && b > 700) k.group({ at: garland(700, 0, 0.1), rot: [-STEEP, 270 - 700, 0] }, () => k.items([0, 0, 0], 0, { count: 3, gap: 2.8 })); } }));

  const list = boughs(), free = ways(), foot = new Vector3(), lying = new Quaternion(); treePose(0, { leaderLap: 3, finalT: 999 }, foot, lying); const green: Hex[] = ['#ffffff', '#dff5e0', '#c4e8cf', '#f0fff0'];
  list.forEach((b, i) => {
    const S = sprays(b, k.rng), end = rest(b, S, free, foot, lying), lag = (i * 0.37) % 0.35; k.mover(`bough${i}`, { solid: false, motion: (t, p, o, ctx) => {
      const s = pose(t, ctx); let a = b.a, f = Math.sin(t * 1.1 + i * 1.7) * 0.8; if (s > 0) { const u = smooth(2 + lag, CRASH + 0.25 + lag, s), late = Math.max(0, s - CRASH); a += wrap(end.a - b.a) * u; f = f * (1 - u) + end.f * u - Math.min(14, tilt(s) * 0.25) * (1 - u) * Math.cos(wrap(b.a - RIBBON) * RAD) + (late > 0 ? 15 * Math.exp(-late * 2.6) * Math.sin(late * 15 + i) : 0); }
      hinge(p, o, [0, b.h, 0], -a, f); if (end.lost && s > CRASH - 0.5) p.y -= Math.min(90, 26 * (s - CRASH + 0.5) ** 2);
    }, build: () => {
      const tips = bough(k, S, green[i % 4]); tips.forEach((p, j) => { if (j % 2 === i % 2) bulb(k, p, i + j, 0.6); });
      if (b.ball) { const r = 2 + (i % 3) * 0.7, at: V3 = [0, -b.drop - r - 1.4, b.L * 0.97]; k.ball(r, glass([C.red, C.gold, C.blue, C.violet, C.cream][i % 5], { at, seg: 16, solid: false })); k.cyl(0.5, 0.8, gloss(C.gold, { at: [at[0], at[1] + r - 0.1, at[2]], sides: 6, solid: false })); }
    } });
  });
  crown(k); ornaments(k);
}

/** The star. When the tree goes, it goes its own way. */
function crown(k: TrackKit): void {
  const e = new Quaternion(), a = new Vector3(), w = new Vector3(1, 0.3, 0.2).normalize(), from: V3 = [0, 101, 0], to = new Vector3(108, 28, -128), start = CRASH - 0.9, dur = 1.5;
  k.mover('star', { solid: false, motion: (t, p, o, ctx) => {
    const s = pose(t, ctx); p.set(...from).applyQuaternion(Q0).add(P0); o.copy(Q0).multiply(q.setFromAxisAngle(Y, (s < 0 ? 0.95 * Math.sin(t * 0.42) : 0) + 52 * RAD)); if (s < start) return; const u = Math.min(1, (s - start) / dur), b = Math.min(1, Math.max(0, (s - start - dur) / 0.9)); p.lerp(a.copy(to), u); p.y += 96 * u * (1 - u) + 20 * b * (1 - b); e.setFromAxisAngle(w, 0); o.slerp(e, u);
  }, build: () => k.group({}, () => {
    const R = 18.5, pts: [number, number][] = Array.from({ length: 10 }, (_, i) => { const g = (i * Math.PI) / 5, r = i % 2 ? R * 0.47 : R; return [Math.sin(g) * r, Math.cos(g) * r + R * 0.81]; }); k.extrude(pts, 4.6, { mat: 'warm', id: 0.9 }); k.extrude(pts.map(([x, y]): [number, number] => [x * 0.8, (y - R * 0.81) * 0.8 + R * 0.81]), 5.6, { mat: 'gold', id: 0.92 });
    for (const s of [-1, 1]) for (const z of [-3, 3]) { k.ball(1.1, paint(C.ink, { at: [s * 3.4, R * 0.95, z], squash: 1.3 })); k.ball(1, paint(C.pink, { at: [s * 5.6, R * 0.76, z * 0.95], squash: 0.6 })); }
    for (const s of [-1, 1]) k.torus(1.5, 0.3, paint(C.ink, { at: [0, R * 0.8, s * 2.9], rot: [90, s > 0 ? 90 : -90, 0], arc: 180, seg: 10, sides: 4 })); k.cone(4.4, 8.6, { mat: 'gold', sides: 12 }); k.light([0, 14, 0], '#ffd873', { intensity: 2.6, radius: 58 });
    const s = G.shape(); G.quad(s, [-48, R * 0.81 - 48, 0], [48, R * 0.81 - 48, 0], [48, R * 0.81 + 48, 0], [-48, R * 0.81 + 48, 0], [-1, -1, 1, 1]); k.add(s, { mat: 'halo', solid: false }); // its own weather
  }) });
  // a ruff of tinsel under it
  k.mover('ruff', { solid: false, motion: (t, p, o, ctx) => { const s = pose(t, ctx); p.copy(P0); o.copy(Q0); if (s > CRASH) p.y -= Math.min(90, 26 * (s - CRASH) ** 2); }, build: () => { k.torus(6.4, 1.7, { mat: 'fringe', at: [0, 100, 0], seg: 22, sides: 7 }); k.torus(8.4, 1.3, { mat: 'needles', at: [0, 98.4, 0], seg: 22, sides: 6 }); } });
}

/** Loose baubles: they come down with the tree and then see something of the world. A solid ball at this speed would throw a cat right across the room, so what rolls is only a hazard. */
function ornaments(k: TrackKit): void {
  // where on the garland each hangs, where it ends up, its size, and which part of the way it falls before it rolls (some must clear the row of presents)
  const B: [number, V3, number, Hex, number][] = [[262, [94, 0, 10], 4.4, C.red, 0.35], [118, [-34, 0, -35], 4, C.gold, 0.35], [408, [-34, 0, -78], 4.6, C.blue, 0.72], [640, [104, 0, -80], 4.2, C.violet, 0.75], [752, [-98, 0, -34], 3.8, C.red, 0.35], [955, [-9, 28, -129], 3, C.gold, 0.6], [466, [-58, 0, -33], 5, C.cream, 0.4]];
  B.forEach(([a0, to, r, tint, drop], i) => { const from = garland(a0, garlandW(a0) + 3.4 + r, -r - 0.5); const a = new Vector3(), b = new Vector3(...to), d = new Vector3(), ax = new Vector3(), at = CRASH - 0.7 + i * 0.09; k.mover(`bauble${i}`, { solid: false, hazard: { kind: 'bonk', radius: r + 0.3, when: (t, ctx) => { const s = gone(t, ctx) - at; return s > 0.2 && s < 4; } }, motion: (t, p, o, ctx) => {
    const s = pose(t, ctx); a.set(...from).applyQuaternion(Q0).add(P0); if (s < at) { p.copy(a); o.copy(Q0); return; }
    const u = s - at, fall = 0.75, x = u < fall ? drop * (u / fall) : drop + (1 - drop) * (1 - Math.exp(-(u - fall) * 0.75)); p.copy(a).lerp(b, x); const hop = u - fall, h = hop < 0 ? 0 : 7 * Math.exp(-hop * 1.25) * Math.abs(Math.sin(hop * 4.6 * (1 + hop * 0.25))); const ground = to[1] + r; p.y = u < fall ? a.y + (ground - a.y) * (u / fall) ** 2 : ground + h;
    d.copy(b).sub(a).setY(0); const L = d.length(); d.normalize(); ax.set(d.z, 0, -d.x); o.setFromAxisAngle(ax, (L * x) / r);
  }, build: () => { k.ball(r, glass(tint, { seg: 22, solid: false })); k.torus(r * 0.99, 0.22, { mat: 'gold', seg: 24, sides: 5, solid: false }); k.cyl(0.8, 1.1, { mat: 'gold', at: [0, r - 0.2, 0], sides: 8, solid: false }); } });
    // rolling, it knocks one over; lying, it is in the way like any other ball
    k.mover(`ball${i}`, { motion: (t, p, _o, ctx) => { p.set(to[0], gone(t, ctx) > at + 5 ? to[1] + r : -70, to[2]); }, build: () => k.ball(r, { mat: '', only: 'collision', seg: 10 }) });
  });
}

/** The zip line flies a landing pattern: west over the coffee table, round above the sofa, final approach onto the runway in front of the gate. */
export const ZIP: V3[] = [((q: V3): V3 => [q[0] + T[0], q[1] + 0.1, q[2] + T[2]])(exit(14.4)), [9, 93.6, 13.6], [-20, 84.6, -4], [-58, 71.6, -15.4], [-98, 57.6, -18.4], [-136, 44.4, -18], [-153.6, 37.4, -24.6], [-160, 31, -40], [-155, 24.8, -54.6], [-146, 19, -61]];
export function zip(k: TrackKit): void { k.rail(ZIP, { mat: 'gold', r: 0.3, sides: 6 }); const F = k.curve(ZIP.map((p) => ({ p })), { step: 6 }).frames; k.deco(() => { F.forEach((f, i) => { if (i) bulb(k, [f.pos.x, f.pos.y - 1, f.pos.z], i, 0.7); }); }); }

// --------------------------------------------------------------------------------------------------- the train

/** Once round the tree in nine seconds, whether or not there is a cat on the line. Flat cars are for passengers. */
export function train(k: TrackKit): void {
  const { x, z, R, speed } = TRAIN, w = speed / R, TAU = Math.PI * 2;
  // the driver sees the tree coming: the engine gets through before it lands on the line, or stops short of it; either way the lane stays clear
  const angle = (t: number, s: number): number => { const a = Math.max(0, t - Math.max(0, s)) * w; if (s <= 0) return t * w; const south = (((Math.PI - a) % TAU) + TAU) % TAU, way = south * R < 62 ? south + 3.72 : south - 1.08, T1 = (2 * way) / w, u = Math.min(1, s / T1); return a + way * u * (2 - u); }; k.deco(() => { for (const r of [R - 2, R + 2]) k.torus(r, 0.22, gloss('#8d8aa8', { at: [x, 0.42, z], seg: 72, sides: 5, id: 0.3 })); for (let i = 0; i < 48; i++) k.box(6, 0.3, 1.3, paint('#5b3a34', { at: [x + Math.sin((i / 24) * Math.PI) * R, 0.05, z + Math.cos((i / 24) * Math.PI) * R], rot: i * 7.5 - 90 })); });
  smoke(k, (t, ctx, age, p) => { const a = angle(t - age, gone(t, ctx) - age) - 2.9 / R; p.set(x - Math.sin(a) * R, 8, z + Math.cos(a) * R); });
  const cars = ['loco', 'tender', 'flat', 'flat', 'flat', 'flat', 'flat', 'caboose'], colors: Hex[] = [C.green, C.red, C.gold, C.blue, C.red, C.green, C.gold, C.red]; let back = 0;
  cars.forEach((kind, i) => { const gap = back, len = kind === 'loco' ? 13 : kind === 'tender' ? 7 : 11; const mid = gap + len / 2; back += len + 1.1; k.mover(`train${i}`, { avoid: kind === 'loco' ? 5 : undefined, motion: (t, p, o, ctx) => { const a = angle(t, gone(t, ctx)) - mid / R; p.set(x - Math.sin(a) * R, 0, z + Math.cos(a) * R); o.setFromAxisAngle(Y, Math.atan2(-Math.cos(a), -Math.sin(a))); }, build: () => {
    for (const s of [-1, 1]) for (const d of [-len * 0.3, len * 0.3]) k.cyl(0.85, 0.5, gloss(C.gold, { at: [s * 2.4 + (s > 0 ? 0.25 : 0.25), 1.05, d], rot: [0, 0, 90], sides: 10, solid: false }));
    if (kind === 'flat') { k.box(6.4, 0.5, len, { mat: 'flat', tint: colors[i], at: [0, 0.5, 0] }); k.box(5.4, 0.1, len - 1.2, { mat: 'wood', at: [0, 0.96, 0], solid: false }); }
    else if (kind === 'tender') { k.box(5.6, 3, len, gloss(colors[i], { at: [0, 0.8, 0] })); k.box(4.6, 0.8, len - 1, paint(C.ink, { at: [0, 3.5, 0], solid: false })); }
    else if (kind === 'caboose') { k.wedge(6.2, 2.6, len, { ...gloss(colors[i]), at: [0, 0.4, 0], h0: 0.4 }); } // the last one has a ramp: all aboard
    else { k.box(5.6, 1, len - 0.2, gloss(C.ink, { at: [0, 0.8, 0] })); k.cyl(2.3, 7.6, { ...gloss(colors[i]), at: [0, 3.4, -1.6], rot: [90, 0, 0], sides: 16 }); k.box(5.4, 6, 4.4, gloss(C.red, { at: [0, 1.2, -4] })); k.box(6.4, 0.7, 5.4, gloss(C.gold, { at: [0, 7.2, -4] })); k.cyl(0.8, 2.8, { ...gloss(C.ink), at: [0, 5.2, 3.6], r2: 1.4, sides: 10 }); k.cyl(2.35, 0.8, { ...gloss(C.gold), at: [0, 3.4, 5.7], rot: [90, 0, 0], sides: 16, solid: false }); k.wedge(5, 0.2, 2.6, gloss(C.red, { at: [0, 0, 6.8], h0: 1.6, solid: false })); bow(k, [0, 7.9, -4], 3, C.green); k.light([0, 4, 9], '#ffe2a0', { intensity: 1.6, radius: 20 }); }
  } }); });
}
