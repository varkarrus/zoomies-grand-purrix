// MIDNIGHT AQUARIUM, the building: one function per place, in the order the cats run through them. Animals live in aquarium_life.ts.
import { Euler, Matrix4, Vector3 } from 'three';
import type { Hex, SurfType, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { meg, throat } from './aquarium_meg.ts';
import { CHUTE, CLIMB, DIVE, DRUM, DRUM_R, HOME, LANE, LAST, POOL, RAMP, RIM, SEABED, SHOP, TERRACE, TUBE, TUNNEL, WALK, WATER, lift } from './aquarium_plan.ts';
import type { Pt } from './aquarium_plan.ts';

const RAD = Math.PI / 180;
const SEA = 0.36; // one outline for the big tank and the channel through the terrace: their waters overlap
type P2 = [number, number];

// ------------------------------------------------------------------------------------------------------------ helpers

/** Flat floor plate from an outline in [x, z], its top at `y`. */
export function slab(k: TrackKit, outline: P2[], y: number, thick: number, mat: string, o: { tint?: Hex; surf?: SurfType; holes?: P2[][]; id?: number } = {}): void {
  k.add(G.extrude(outline, thick, o.holes), { mat, at: [0, y - thick / 2, 0], rot: [90, 0, 0], world: true, tint: o.tint, surf: o.surf, id: o.id });
}
/** Points on a circle, angles like yaw (0 = +z, 90 = +x). */
export const arcPts = (c: V3, r: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [c[0] + r * Math.sin(a), c[2] + r * Math.cos(a)]; });

/** Round wall, seen from inside and outside: inner radius r, thickness t, angles like yaw. */
export function ringWall(k: TrackKit, c: V3, r: number, t: number, y0: number, y1: number, a0: number, a1: number, mat: string, outer = mat): void {
  const n = Math.round((a1 - a0) / 5), inn = G.shape(), out = G.shape(), P = (a: number, q: number, y: number): V3 => [c[0] + q * Math.sin(a * RAD), y, c[2] + q * Math.cos(a * RAD)];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, u0 = a * RAD * r, u1 = b * RAD * r;
    G.quad(inn, P(b, r, y0), P(a, r, y0), P(a, r, y1), P(b, r, y1), [-u1, y0, -u0, y1]); G.quad(out, P(a, r + t, y0), P(b, r + t, y0), P(b, r + t, y1), P(a, r + t, y1), [u0, y0, u1, y1]); G.quad(inn, P(a, r, y1), P(a, r + t, y1), P(b, r + t, y1), P(b, r, y1));
  }
  k.add(inn, { mat, id: 0.31 }); k.add(out, { mat: outer, id: 0.33 });
}

/** Two glowing lines along a road: in this light they are what you steer by. */
export function edgeLights(k: TrackKit, pts: Pt[], tint: Hex, o: { inset?: number; w?: number; h?: number; sides?: number[] } = {}): void {
  const w = o.w ?? 0.32, h = o.h ?? 0.14; for (const q of o.sides ?? [-1, 1]) k.sweep(pts, (f) => { const x = q * (f.w - (o.inset ?? 0.5)); return [[x - w, 0], [x - w, h], [x + w, h], [x + w, 0]]; }, { ...lamp(tint), step: 2 });
}

/** A lit sign on a dark plate, the way museums do it. */
export function plate(k: TrackKit, at: V3, rot: number | V3, size: P2, text: string, fg: Hex = C.foam, bg: Hex = C.ink, o: { glow?: number; border?: Hex; font?: 'display' | 'hand' | 'serif' | 'pixel' | 'brush' } = {}): void {
  k.sign({ at, rot, size, text, fg, bg, border: o.border ?? fg, shape: 'round', glow: o.glow, font: o.font ?? 'display' });
}
/** The green running cat that says: out. */
export function exitSign(k: TrackKit, at: V3, rot: number | V3, s = 1): void {
  k.group({ at, rot }, () => { k.box(7 * s, 3 * s, 0.5, lamp('#1d6b45', [0, -1.5 * s, -0.3])); k.sign({ at: [1.4 * s, 0, 0.02], size: [3.6 * s, 2 * s], text: 'EXIT', fg: C.exit, glow: 1.3 }); k.sign({ at: [-2.1 * s, 0, 0.02], size: [2.2 * s, 2.2 * s], icon: 'cat', fg: C.exit, glow: 1.3 }); });
}
/** Part of a road's points, by distance along it. */
export const cut = (pts: Pt[], a: number, b: number): Pt[] => { let s = 0; return pts.filter((q, i) => { if (i) { const p = pts[i - 1].p; s += Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]); } return s >= a - 1e-3 && s <= b + 1e-3; }); };

const E = new Euler(), M4 = new Matrix4(), X3 = new Vector3(), Y3 = new Vector3(), Z3 = new Vector3();
/** Rotation (degrees) for something that lies on a surface with normal `up` and points along `fwd`. */
export const lay = (fwd: V3, up: V3): V3 => { Y3.set(...up).normalize(); Z3.set(...fwd); X3.crossVectors(Y3, Z3).normalize(); Z3.crossVectors(X3, Y3); E.setFromRotationMatrix(M4.makeBasis(X3, Y3, Z3), 'YXZ'); return [E.x / RAD, E.y / RAD, E.z / RAD]; };

// ------------------------------------------------------------------------------------------------------ entrance hall

/** x -46..46, z -66..88, 62 high, a glass roof along the middle. South wall: to the penguins. East wall: from the shop. North wall: the big window. */
export const HALL = { x: 46, z0: -66, z1: 88, h: 62 };
export const BELT = { x: -23, w: 4.6, z0: 14, z1: -64 };

export function hall(k: TrackKit): { home: Road; dive: Road } {
  const { x: X, z0, z1, h: H } = HALL;
  k.box(X * 2, 3, 60 - z0, { mat: 'floor', at: [0, -3, (56 + z0) / 2], world: true }); /* to where the snow begins */ for (const s of [-1, 1]) { k.box(X - 9.2, 3, z1 - 58, { mat: 'floor', at: [s * (X + 9.2) / 2, -3, (58 + z1) / 2], world: true }); } throat(k);
  const home = k.road(lift(HOME.pts, 0.1), { mat: 'runner', thick: 0.2, curb: 'flat', curbH: 0.1, curbW: 0.5 }), dive = k.road(lift(DIVE.pts, 0.1), { mat: 'runner', thick: 0.8, step: 1 });
  // walls
  k.wall([-X, z0 - 1], [X, z0 - 1], { mat: 'wall', h: H, t: 2, openings: [{ at: X, w: 26, y: 8.5, h: 34, frame: 'flat', frameW: 1.2 }, { at: X - 23, w: 13, h: 10, frame: 'flat', frameW: 0.8 }] });
  k.wall([X + 1, z0], [X + 1, z1], { mat: 'wall', h: H, t: 2, openings: [{ at: -42 - z0, w: 19, h: 13, frame: 'flat', frameW: 1 }, { at: -24 - z0, w: 12, y: 5, h: 10, frame: 'flat', frameW: 0.8 }] });
  k.wall([-X - 1, z1], [-X - 1, z0], { mat: 'wall', h: H, t: 2 });
  k.wall([X, z1 + 1], [-X, z1 + 1], { mat: 'wall', y: -16, h: 23, t: 2, openings: [{ at: X, w: 19.7, y: 5, h: 16.5 }] });
  k.wall([X, z1 + 1], [-X, z1 + 1], { mat: 'wall', y: 7, h: 26, t: 2, openings: [{ at: X, w: 80, y: 1, h: 23, frame: 'flat', frameW: 1.4 }] });
  k.wall([X, z1 + 1], [-X, z1 + 1], { mat: 'wall', y: 33, h: H - 33, t: 2, openings: [{ at: X - 3, w: 32, y: 1, h: 20, frame: 'flat', frameW: 1.2 }] });
  // the window on the big tank, and what everybody thinks of the notice
  k.box(80, 23, 0.5, { mat: 'pane', at: [0, 8, z1 + 0.6], surf: 'road' }); k.deco(() => { for (const x of [-22, 22]) k.box(0.9, 23, 0.9, flat(C.steel, [x, 8, z1])); });
  plate(k, [-29, 12, z1 - 0.3], 180, [13, 4.4], 'PLEASE DO NOT\nTAP THE GLASS', C.ink, C.cream, { border: C.red });
  for (let i = 0; i < 26; i++) k.sign({ at: [k.rng.range(-38, 38), 9 + k.rng.next() * k.rng.next() * 12, z1 + 0.3], rot: [0, 180, k.rng.range(-40, 40)], size: [1.5, 1.5], icon: 'paw', fg: '#bfeaff' });
  // roof: glass over the whale, solid at the sides
  for (const s of [-1, 1]) k.box(15, 1.6, z1 - z0 + 4, flat(C.ink, [s * (X - 6.5), H, (z0 + z1) / 2])); k.box(X * 2 - 26, 0.4, z1 - z0 + 4, { mat: 'sky', at: [0, H + 1, (z0 + z1) / 2] });
  // the moving walkway to the penguins (no handrails: cats come from all sides)
  k.box(BELT.w * 2, 0.14, BELT.z0 - BELT.z1, { mat: 'belt', at: [BELT.x, 0, (BELT.z0 + BELT.z1) / 2], surf: { type: 'road', push: [0, 0, -17], foot: 'metal' } }); for (const q of [-1, 1]) k.box(0.4, 0.22, BELT.z0 - BELT.z1, lamp(C.gold, [BELT.x + q * (BELT.w + 0.2), 0, (BELT.z0 + BELT.z1) / 2]));
  meg(k); for (const [x, z, c] of [[-30, 70, C.aqua], [30, 70, C.aqua], [0, 53, C.coral], [-34, 0, C.moon], [34, -20, C.gold]] as [number, number, Hex][]) k.light([x, 14, z], c, { intensity: 1.1, radius: 42 });
  return { home, dive };
}

// ----------------------------------------------------------------------------------------------- the tank and its tunnel

/** The ocean tank: x -66..84, z 91..235, seabed -19, surface 31. The terrace covers its east and south edge, the jellyfish hall looks in from the north. */
export const TANK = { x0: -66, x1: 84, z0: 91, z1: 235.6 };

export function tank(k: TrackKit): void {
  const { x0, x1, z0, z1 } = TANK, y0 = SEABED, y1 = RIM - 2.2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  k.terrain(x0, z0, x1, z1, 6, (x, z) => y0 + 1.3 * Math.sin(x * 0.11) * Math.cos(z * 0.09) + 0.7 * Math.sin(x * 0.23 + z * 0.17), { mat: 'seabed', surf: 'water' }); // no way leads here: whoever arrives anyway is fetched
  k.deco(() => {
    k.quad([x0, y0 - 2, z1], [x0, y0 - 2, z0], [x0, y1, z0], [x0, y1, z1], { mat: 'deep' }); // west, facing +x
    k.quad([x1, y0 - 2, z0], [x1, y0 - 2, z1], [x1, y1, z1], [x1, y1, z0], { mat: 'deep' }); // east, facing -x
    k.quad([HALL.x, y0 - 2, z0], [x1, y0 - 2, z0], [x1, y1, z0], [HALL.x, y1, z0], { mat: 'deep' }); // the corner beside the hall, facing +z
    for (const [a, b] of [[x0 - 2, x0 + 9.1], [x1 - 12, x1 + 2]]) k.quad([b, y0 - 2, z1 + 0.5], [a, y0 - 2, z1 + 0.5], [a, y1, z1 + 0.5], [b, y1, z1 + 0.5], { mat: 'deep' }); // both corners beside the rotunda, facing -z
  });
  // the surface: water from above, a net of light from below
  k.box(x1 - x0, 0.4, z1 - z0, { mat: 'water', id: SEA, at: [cx, WATER - 0.4, cz], surf: 'water' }); k.deco(() => k.quad([x0, WATER - 0.6, z0], [x1, WATER - 0.6, z0], [x1, WATER - 0.6, z1], [x0, WATER - 0.6, z1], { mat: 'skin' }));
}

/** Cross-section of the tube, right half from the walkway upward: [right, up]. The bottom is rounded, so one can simply run up the side. */
export const TUBE_W = 6.4, TUBE_C = 5.3, TUBE_R = 9.6;
const SIDE: P2[] = [[TUBE_W, 0], [8.1, 0.75], [9.15, 2.1], [9.55, 3.8], ...[0, 15, 30, 45, 60, 75].map((a): P2 => [Math.cos(a * RAD) * TUBE_R, TUBE_C + Math.sin(a * RAD) * TUBE_R])];
const RING: P2[] = [...SIDE, [0, TUBE_C + TUBE_R], ...SIDE.slice().reverse().map(([x, y]): P2 => [-x, y])];
/** Where the glass is at `a` degrees (0 = right wall, 90 = ceiling, 180 = left wall), and which way is up for paws there. */
export const onGlass = (a: number): { at: P2; up: P2 } => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); if (s < -0.05) { const q = Math.sign(c), t = Math.min(1, -s / 0.55); return { at: [q * (9.5 - 1.9 * t * t), TUBE_C - 5 * t], up: [-q * (1 - t * 0.62), t * 0.62 + 0.1] }; } return { at: [c * TUBE_R, TUBE_C + s * TUBE_R], up: [-c, -s] }; };

/** Between a square hole in a wall (`t` 0: half-width `b`, height `h`) and the round glass (`t` 1), pushed out by `d`. */
const funnel = (t: number, b: number, h: number, d = 0): P2[] => {
  const ring: P2[] = [...SIDE.slice(0, 8), [SIDE[7][0] * 0.78 + SIDE[8][0] * 0.22, SIDE[7][1] * 0.78 + SIDE[8][1] * 0.22], ...SIDE.slice(8), [0, TUBE_C + TUBE_R]], hole: P2[] = [[b - 2, 0.02], [b - 0.9, 0.05], [b, 0.5], ...[0.17, 0.33, 0.5, 0.68, 0.88, 1].map((q): P2 => [b, h * q]), [b * 0.64, h], [b * 0.3, h], [0, h]];
  const half = ring.map(([x, y], i): P2 => { const u = hole[i][0] + (x - hole[i][0]) * t, v = hole[i][1] + (y - hole[i][1]) * t, l = Math.hypot(u, v - TUBE_C); return [u * (1 + d / l), v + ((v - TUBE_C) * d) / l]; }); return [...half, ...half.slice(0, -1).reverse().map(([x, y]): P2 => [-x, y])];
};

export function tunnel(k: TrackKit): Road {
  const pts = TUNNEL.pts.map((q) => ({ ...q, w: TUBE_W })), road = k.road(pts, { mat: 'walkway', thick: 0.8, step: 2 }); edgeLights(k, pts, C.aqua, { inset: 0.45 }); k.sweep(pts, RING, { mat: 'glass', step: 2.5 });
  const path = k.curve(pts.map((q) => ({ p: q.p }))); k.deco(() => { for (let s = 0; s <= path.length + 0.1; s += path.length / 16) { const f = path.at(s); k.tube(RING.map(([x, y]): V3 => { const d = 1.025; return [f.pos.x + f.right.x * x * d, f.pos.y + (y - TUBE_C) * d + TUBE_C, f.pos.z + f.right.z * x * d]; }), 0.32, { ...flat(C.steel), sides: 5, step: 2.5 }); } });
  for (const s of [20, 75, 130, 172]) { const f = path.at(s); k.light([f.pos.x, f.pos.y + 13, f.pos.z], C.aqua, { intensity: 1.1, radius: 34 }); }
  // Meg's gullet, from the square hole in the wall to the round glass. It must be tight: whoever flew past a corner used to land on top of the tunnel, stroll about there and fall out of the world
  { const F = k.curve(DIVE.pts).frames, floor = (z: number): number => { const i = F.findIndex((f) => f.pos.z >= z); if (i < 1) return TUBE; const a = F[i - 1].pos, b = F[i].pos; return a.y + ((b.y - a.y) * (z - a.z)) / (b.z - a.z); };
    const a = 87.9, b = 94.1, way = [a, b, b + 0.45].map((z) => ({ p: [0, TUBE, z] as V3 })); // a level line: along the slope the sections would lean, and leave a gap at the top
    const shape = (z: number, d = 0): P2[] => { const t = Math.min(1, (z - a) / (b - a)), y0 = floor(z) - TUBE; return funnel(t, 9.9, 5.55 - floor(a), d + (z > b ? 0.05 : 0)).map(([x, y]): P2 => [x, y + y0]); }, hoop = (z: number, d: number): V3[] => shape(z, d).map(([x, y]): V3 => [x, TUBE + y, z]);
    k.sweep(way, (f) => shape(f.pos.z), { ...flat('#8f2b4c', undefined, { surf: 'slick' }), step: 0.8, straight: true }); // slick: a wall-run would lead through a wall that leans inwards
    k.deco(() => { for (const [z, r] of [[88, 0.55], [89.7, 0.36], [91.2, 0.36], [92.7, 0.36]]) k.tube(hoop(z, 0.05), r, { ...flat(r > 0.5 ? '#ff8b98' : '#c94a68'), sides: 7, step: 1.4 }); k.sweep(way, (f) => { const o = shape(f.pos.z, 0.55); return [...o.slice().reverse(), [6.4, o[0][1] - 1.1], [-6.4, o[0][1] - 1.1], o.at(-1)!]; }, { ...flat('#6488ae'), step: 1.5, straight: true }); k.tube(hoop(91, 1), 0.6, { ...flat(C.steel), sides: 6, step: 2 }); }); }
  // ... and a collar at the other end, where the glass meets the hall of the jellyfish
  k.sweep([{ p: [TUNNEL.x, TUBE, DRUM[2] - 0.05] }, { p: [TUNNEL.x, TUBE, DRUM[2] + 1.03] }], (f) => funnel(1 - (f.pos.z - DRUM[2] + 0.05) / 1.08, 9.8, 15.5), { ...flat('#5a45a8', undefined, { surf: 'slick' }), step: 0.6 });
  return road;
}

// -------------------------------------------------------------------------------------------------- the jellyfish hall

/** The hall itself: half a drum with a round wall for the ramp, a flat wall (z = DRUM z) with a cinema-sized window on the ocean, a pond. */
export function rotunda(k: TrackKit): void {
  const c = DRUM, R = DRUM_R, z = c[2], y0 = TUBE - 4, top = 58, x0 = c[0] - R - 3, x1 = c[0] + R + 3, X = (x: number) => x1 - x; // the wall runs from +x to -x
  ringWall(k, c, R, 3, y0, top, -90, 90, 'plum', 'wall');
  k.wall([x1, z], [x0, z], { mat: 'plum', y: y0, h: 32.6 - y0, t: 2, openings: [{ at: X(-46.9), w: 19.4, y: 1, h: 18.4 }, { at: X(23), w: 106, y: 7, h: 35, frame: 'flat', frameW: 1.2 }] });
  k.wall([x1, z], [x0, z], { mat: 'plum', y: 32.6, h: top - 32.6, t: 2, openings: [{ at: X(68.2), w: 28, y: 0.6, h: 21, frame: 'flat', frameW: 1 }, { at: X(3), w: 94, y: 5, h: 17, frame: 'flat', frameW: 1 }] });
  k.box(106, 35, 0.4, { mat: 'pane', at: [23, y0 + 7, z + 1.7], surf: 'road' }); k.box(94, 17, 0.4, { mat: 'pane', at: [3, 37.6, z - 0.4], surf: 'road' }); k.deco(() => { for (let x = -12; x < 70; x += 17.6) k.box(0.9, 35, 1, flat(C.steel, [x, y0 + 7, z - 0.2])); for (let x = -26; x < 44; x += 17.6) k.box(0.8, 17, 1, flat(C.steel, [x, 37.6, z - 0.2])); });
  // roof: half a cone with a skylight
  k.cyl(R + 3, 13, { mat: 'plum', at: [c[0], top, z], r2: 20, open: true, sides: 24, arc: 180, rot: -90, surf: 'slick' }); k.add(G.extrude([[-R - 3, 0], [R + 3, 0], [20, 13], [-20, 13]], 1), { mat: 'plum', at: [c[0], top, z] }); k.cyl(20.5, 0.3, { mat: 'sky', at: [c[0], top + 13, z], sides: 24, arc: 180, rot: -90 });
  // floor: an apron at the mouth of the tunnel, and the pond the lanterns rise from
  const pond: P2[] = [...arcPts(c, R - 0.4, -64, 89, 26), [c[0] - 8, z + 1.2], [c[0] - 20, z + 8], [c[0] - 34, z + 13]]; slab(k, [[x0, z], ...arcPts(c, R + 1, -90, 90, 30), [x1, z]], TUBE - 0.04, 2, 'plumfloor', { holes: [pond] }); k.box(138, 0.3, 69, { mat: 'pondwater', at: [c[0] + 1, TUBE - 1.6, z + 35], surf: 'water', tint: '#b27bff' });
  k.tube(pond.map(([x, q]): V3 => [x, TUBE + 0.05, q]), 0.35, { ...lamp(C.pink), closed: true, straight: true, step: 3, sides: 6 });
}

/** ... and the way up through it. */
export function drum(k: TrackKit): Road {
  rotunda(k); const c = DRUM, R = DRUM_R, z = c[2], top = 58;
  // the ramp, open on the inside
  const road = k.sweep(RAMP.pts, (f) => [[-f.w, 0], [9.3, 0]], { mat: 'ramp', only: 'collision', step: 2, smooth: false });
  // the curve takes a little run-up below the floor before it climbs; the drawn road does not, or the floor would show through
  k.sweep(RAMP.pts, (f) => { const dip = Math.max(0, TUBE + 0.03 - f.pos.y); return [[-f.w, dip], [9.3, dip]]; }, { mat: 'ramp', only: 'visual', step: 2, smooth: false });
  // its curb is just too high to be hopped over by accident: whoever cut the bends too closely used to end up in the pond
  const curb = (f: G.Frame): number => 0.35 + 0.85 * Math.max(0, Math.min(1, (f.s - 1) / 5));
  k.sweep(CLIMB, (f) => [[9.3, 0], [9.3, -1.6], [-f.w - 0.8, -1.6], [-f.w - 0.8, curb(f)], [-f.w, curb(f)], [-f.w, 0]], { ...flat('#5a45a8'), step: 2, smooth: false, caps: true });
  k.sweep(CLIMB, (f) => [[-f.w - 0.85, curb(f) + 0.01], [-f.w + 0.05, curb(f) + 0.01]], { ...lamp(C.pink), step: 2 }); k.sweep(CLIMB, (f) => [[-f.w - 0.84, -1.3], [-f.w - 0.84, curb(f) + 0.01]].reverse() as P2[], { ...lamp('#c85aa5'), step: 2 });
  // a curtain of sisal under the end of the ramp: whoever comes off the last lantern too low claws their way up instead of taking a bath
  k.sweep(CLIMB.slice(-6), (f) => [[-f.w - 0.88, -1.2], [-f.w - 0.88, -21]], { mat: 'sisal', step: 2, smooth: false });
  // the last lantern hangs in the corner between ramp and tank: a giant scratching board closes that corner, with a balcony on top. Too long, too short, too low: everybody arrives
  { const a: P2 = [54.6, 238.5], b: P2 = [64.3, 247], q = (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI, n: P2 = [Math.sin(q * RAD), Math.cos(q * RAD)], m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.box(l + 0.6, RIM - 1.56 - TUBE, 0.8, { mat: 'sisal', at: [m[0] - n[0] * 0.4, TUBE, m[1] - n[1] * 0.4], rot: q }); slab(k, [[54.4, 236.2], [65.5, 236.2], [65.5, 239], b, a], RIM - 0.05, 1.5, 'deckDark', { id: 0.2 });
    k.tube([[a[0], RIM - 0.4, a[1] + 0.2], [b[0], RIM - 0.4, b[1] + 0.2]], 0.4, { ...lamp(C.pink), solid: false, straight: true, sides: 6 }); k.sign({ at: [m[0] + n[0] * 0.12, RIM - 6.6, m[1] + n[1] * 0.12], rot: q, size: [10, 4.6], text: 'MISSED? CLIMB!', fg: C.cream }); }
  // crash mats where the bouncers come in: nobody climbs these, and they say where the door is
  for (let i = 0; i < 5; i++) { const g = 71 + i * 4.3, a = g * RAD, r = R - 0.65, P: V3 = [c[0] + Math.sin(a) * r, RIM - 2.6, z + Math.cos(a) * r]; k.box(5.1, 11, 0.9, { mat: 'slick', tint: i % 2 ? '#7a6bf0' : C.pink, at: P, rot: g + 180 }); if (i === 2) k.sign({ at: [P[0] - Math.sin(a) * 0.55, RIM + 4.6, P[2] - Math.cos(a) * 0.55], rot: g + 180, size: [4.8, 4], icon: 'arrowL', fg: C.cream }); }
  // the fork: a lamp where the curb begins, two boards on cables, and arrows on the floor for those who would rather bounce
  { const n = CLIMB[0].p, d = Math.hypot(n[0] - c[0], n[2] - z), e = (d - RAMP.w - 0.4) / d, P: V3 = [c[0] + (n[0] - c[0]) * e, TUBE, z + (n[2] - z) * e]; k.ball(0.95, { ...lamp(C.pink, [P[0], P[1] + 0.5, P[2]]), seg: 12 });
    k.group({ at: [P[0], P[1], P[2] - 0.8], rot: 180 }, () => { k.sign({ at: [-4.9, 7.4, 0], size: [8.6, 2.7], text: 'BOUNCY', fg: C.ink, bg: C.pink, border: C.cream, shape: 'round' }); for (const [x, c] of [[-4.9, C.pink], [4.9, '#9fb4d8']] as [number, Hex][]) k.box(8.4, 2.5, 0.2, flat(c, [x, 6.15, -0.16], { solid: false })); k.sign({ at: [4.9, 7.4, 0], size: [8.6, 2.7], text: 'SENSIBLE', fg: C.ink, bg: '#9fb4d8', border: C.cream, shape: 'round' }); for (const x of [-8, -1.8, 1.8, 8]) k.tube([[x, 8.7, -0.1], [x, top - TUBE, -0.1]], 0.1, { ...flat(C.steel), sides: 4, straight: true, step: 40, solid: false }); });
    for (const [x, q, a] of [[-43.4, 236.6, 34], [-39.6, 241.4, 46], [-35.2, 245.8, 46], [-31, 250, 46]] as [number, number, number][]) { const s2 = Math.sin(a * RAD), c2 = Math.cos(a * RAD), at2 = (r: number, f2: number): P2 => [x + r * c2 + f2 * s2, q - r * s2 + f2 * c2]; k.deco(() => slab(k, [at2(-1.7, -1), at2(0, -0.2), at2(1.7, -1), at2(1.7, 0.2), at2(0, 1.4), at2(-1.7, 0.2)], TUBE + 0.05, 0.05, 'lamp', { tint: C.pink })); } }
  k.deco(() => { for (let i = 2; i < 9; i++) { const a = i * 20, f = road.at((road.length * a) / 180), h = f.pos.y - TUBE - 1.6; k.cyl(1.5, h, flat('#4a3996', [f.pos.x, TUBE, f.pos.z], { r2: 1.1, sides: 12, grad: 0.3 })); k.torus(2.1, 0.45, lamp(C.lilac, [f.pos.x, TUBE + h - 0.6, f.pos.z], { seg: 16, sides: 6 })); } });
  return road;
}

// ---------------------------------------------------------------------------------------------------------- terrace

/** Roof terrace round the open tank. Open water: x -66 to 63.5, z 114.5 to 235. A channel cuts through the east deck. */
/** The springboard: centre, heading and kick. */
export const BOARD = { at: [60.6, RIM, 208.6] as V3, yaw: 204, power: 36, w: 6.6 };
/** Fairy lights from the end of the catwalk to the whale's neck. Cats see a road. */
export const LINE: V3[] = [[4.2, 40.6, 90], [7, 39.6, 72], [7.6, 38.4, 52], [5.4, 37.2, 32], [1.4, 36.5, 14]];
/** The gardeners' catwalk over the tank: early laps only. */
export const CATWALK: Pt[] = ([[52.2, 187, 5.4], [43.8, 172.3, 5.4], [41.2, 167.8, 3.7], [31, 150, 3.7], [15, 122, 3.7], [6.4, 106, 3.7], [3, 92.6, 3.4]] as V3[]).map(([x, z, w]) => ({ p: [x, RIM + 6, z], w, bank: 0 }));
export const CHANNEL = { z0: 183, z1: 195.5 }, EAST = 63.5, SOUTH = 114.5, OUT = 96;

export function terrace(k: TrackKit): Road {
  const y = RIM - 0.06, X1 = OUT, W = EAST, g = CHANNEL, X = RAMP.x, corner = TERRACE.pts.find((q) => q.p[2] < 104.5)!.p, c: V3 = [corner[0], 0, 140];
  slab(k, [[W, 139.8], [X1, 139.8], [X1, g.z0], [W, g.z0]], y, 3.4, 'deckDark', { id: 0.2 }); slab(k, [[W, g.z1], [X1, g.z1], [X1, 236.4], [W, 236.4]], y, 3.4, 'deckDark', { id: 0.2 });
  slab(k, [[c[0], 90], [X1, 90], [X1, 140], ...arcPts(c, W - c[0], 90, 180, 10)], y, 3.4, 'deckDark', { id: 0.2 }); slab(k, [[-66, 90], [c[0], 90], [c[0], SOUTH - 0.3], [-66, SOUTH - 0.3]], y, 3.4, 'deckDark', { id: 0.2 });
  // the marked way: two pieces, with a gap that asks for a leap
  const all = TERRACE.pts.map((q) => ({ ...q, bank: 0 })), z1 = all[0].p[2], end = (z: number): Pt => ({ p: [X, RIM, z], w: 7.8, bank: 0 }), A = [...cut(all, 0, z1 - g.z1 - 12), end(g.z1 + 7)], B = [end(g.z0), ...cut(all, z1 - g.z0 + 6, 999)];
  for (const P of [A, B]) { k.road(P, { mat: 'deck', thick: 1.2, step: 2, only: 'collision' }); k.road(P, { mat: 'deck', thick: 0.4, step: 2, only: 'visual' }); } /* drawn no thicker than the lamps along the gap: below them the terrace shows its own edge */ k.wedge(15.6, 1.3, 7, { mat: 'boostramp', at: [X, RIM - 0.05, g.z1 + 3.5], rot: 180 });
  for (const [P, sides] of [[A, [1]], [A.filter((q) => q.p[2] > 227), [-1]], [A.filter((q) => q.p[2] < 212), [-1]]] as [Pt[], number[]][]) edgeLights(k, P, C.gold, { inset: 0.3, sides }); edgeLights(k, B, C.gold, { inset: 0.3 });
  k.box(X1 - W + 4, 0.4, g.z1 - g.z0, { mat: 'water', id: SEA, at: [(X1 + W) / 2, WATER - 0.4, (g.z0 + g.z1) / 2], surf: 'water' });
  for (const z of [g.z0 - 0.15, g.z1 + 0.15]) k.box(X1 - W, 0.6, 0.5, { ...lamp(C.aqua, [(X1 + W) / 2, RIM - 0.54, z]) }); // drawn a little higher than the deck it frames
  // parapet towards the harbour
  for (const [w, d, x, z] of [[1.6, 236 - g.z1, X1 - 0.8, (236 + g.z1) / 2], [1.6, g.z0 - 90, X1 - 0.8, (90 + g.z0) / 2], [X1 - HALL.x - 2, 1.6, (X1 + HALL.x) / 2 + 1, 90.8]]) k.box(w, 3.2, d, { mat: 'flat', only: 'collision', at: [x, RIM - 0.1, z] }); // its looks: railing() in aquarium_front.ts
  // the diving platform: from its board one gets up to the catwalk (and, later, to something else)
  slab(k, [[W + 1, 236.4], [W + 1, 205], [58.6, 202.6], [54.4, 205.6], [53.6, 236.4]], y, 1.6, 'deckDark', { id: 0.2 }); k.group({ at: BOARD.at, rot: BOARD.yaw }, () => { /* flush with the deck: whoever lands right in front of a step hops over it, and over the board */ k.box(BOARD.w, 0.35, 9, { mat: 'board', at: [0, -0.22, 0], surf: { type: 'bounce', power: BOARD.power, foot: 'wood' } });  for (const q of [-1, 1]) k.tube([[q * 3.6, 0, -4.4], [q * 3.6, 3.2, -4], [q * 3.6, 3.2, 0.5], [q * 3.6, 0.4, 1.2]], 0.14, { ...flat(C.moon), solid: false, sides: 6 }); });
  // the balcony inside the hall
  slab(k, [[-12, 64.6], [12, 64.6], [18.6, 72], [18.6, 90.4], [-12, 90.4]], RIM - 0.06, 2.4, 'deckDark'); for (const [a, b] of [[[-11.6, 64.8], [-11.6, 88]], [[18.2, 72], [18.2, 88]]] as [P2, P2][]) {
    k.wall(a, b, { mat: 'flat', only: 'collision', h: 3, t: 0.5, y: RIM - 0.1 }); const x = a[0] + 0.25, n = Math.round((b[1] - a[1]) / 3.9), s = (b[1] - a[1]) / n; // a balustrade of lit portholes
    k.deco(() => { for (const y of [-0.1, 2.75]) k.box(0.7, 0.35, b[1] - a[1] + 0.7, shine('#e9b657', [x, RIM + y, (a[1] + b[1]) / 2])); for (let i = 0; i <= n; i++) { const z = a[1] + i * s; k.box(0.6, 3, 0.6, flat('#1c4f73', [x, RIM, z])); k.ball(0.55, shine('#ffd98a', [x, RIM + 3.5, z], { seg: 10 })); if (i === n) continue; const m = z + s / 2; k.box(0.24, 2.6, s - 0.6, flat('#236a86', [x, RIM + 0.2, m])); k.cyl(0.86, 0.34, { ...lamp('#8ff4ee', [x + 0.17, RIM + 1.5, m], { rot: [0, 0, 90] }), sides: 14 }); k.torus(0.92, 0.18, { ...shine('#ffd98a', [x, RIM + 1.5, m], { rot: [0, 0, 90], scale: [1, 1.6, 1] }), seg: 14, sides: 5 }); } });
  }
  k.rail(LINE, { r: 0.16, mat: 'flat', tint: C.gold }); { const c = k.curve(LINE.map((p) => ({ p }))); for (let i = 0; i < 26; i++) { const f = c.at(2 + i * 2.95); k.ball(0.42, lamp([C.gold, C.pink, C.aqua, C.coral][i % 4], [f.pos.x, f.pos.y - 0.55, f.pos.z], { solid: false })); } }
  k.box(66, 8.4, 0.8, flat(C.black, [0, 53.4, HALL.z1 + 2.4])); for (const y of [53.1, 61.9]) k.box(67, 0.35, 1.1, lamp(C.pink, [0, y, HALL.z1 + 2.5])); k.sign({ at: [0, 57.7, HALL.z1 + 2.95], size: [62, 7.6], text: 'MIDNIGHT AQUARIUM', fg: '#dffff8' });
  for (const [x, z] of [[84, 222], [84, 170], [86, 132], [44, 96], [8, 98]] as P2[]) k.light([x, RIM + 9, z], C.gold, { intensity: 1, radius: 30 });
  return k.curve(all.map((q) => ({ p: q.p, w: q.w })));
}

// ------------------------------------------------------------------------------------------------------ penguin bowl

/** Where the staff walk up to the lane. */
export const STAFF: Pt[] = ([[4, 0, -96, 4], [20, 0.1, -101.5, 3.6], [34, 0.6, -104.6, 3.4], [48, 2.4, -106, 3.6], [60, 3.5, -110, 4], [66, 3.5, -113, 4]] as [number, number, number, number][]).map(([x, y, z, w]) => ({ p: [x, y, z], w, bank: 0 }));
/** The penguins' diving cliff, on the inside of the chute. */
export const CLIFF: Pt[] = ([[13.5, 17.5, -80.5, 4.4], [18, 16.6, -88, 4.2], [26, 14.8, -95, 3.8], [36.5, 12.8, -101, 3.5], [46, 11.8, -105.4, 3.4]] as [number, number, number, number][]).map(([x, y, z, w]) => ({ p: [x, y, z], w, bank: 0 }));

/** The polar hall: x -46..108, z -142..-68, northern lights on the ceiling. */
export const POLAR = { x0: -46, x1: 108, z0: -142, z1: -68, h: 46 };

export function bowl(k: TrackKit): { chute: Road; lane: Road } {
  const { x0, x1, z0, z1, h } = POLAR, U = (f: { w: number }): P2[] => { const w = f.w; return [[-w - 2.6, 4.4], [-w - 1.6, 1.9], [-w, 0.5], [-w + 2.4, 0], [w - 2.4, 0], [w, 0.5], [w + 1.6, 1.9], [w + 2.6, 4.4]]; };
  k.box(x1 - x0, 2, z1 - z0, { mat: 'snow', at: [(x0 + x1) / 2, -2, (z0 + z1) / 2], world: true });
  const chute = k.sweep(CHUTE.pts, U, { mat: 'ice', step: 1.5 }); k.sweep(CHUTE.pts, (f) => U(f).map(([x, y]): P2 => [x + Math.sign(x) * 0.6, y - (Math.abs(x) > f.w ? 0.2 : 1.2)]).reverse(), { mat: 'frozen', step: 2 });
  const lane = k.road(LANE.pts, { mat: 'ice', thick: 3.6, side: 'snowSide' }), L = LANE.pts[LANE.pts.length - 1].p[0] - LANE.pts[0].p[0], cx = (LANE.pts[0].p[0] + LANE.x) / 2;
  // lips of light on the slide; on the inside only where the cliff does not stand
  for (const q of [-1, 1]) k.tube(k.curve(CHUTE.pts).frames.filter((f, i, a) => (i % 3 === 0 || i === a.length - 1) && (q < 0 || f.pos.x > 26)).map((f): V3 => { const x = q * (f.w + 2.6); return [f.pos.x + f.right.x * x + f.up.x * 4.5, f.pos.y + f.right.y * x + f.up.y * 4.5, f.pos.z + f.right.z * x + f.up.z * 4.5]; }), 0.34, { ...lamp(C.pink), sides: 7, step: 1.5 });
  // painted on the ice: a bowling lane, with the arrows and the dots
  edgeLights(k, lift(LANE.pts, 0.02), C.pink, { inset: 0.5, w: 0.26, h: 0.1 }); { const lx = LANE.pts[0].p[0]; for (const j of [0, 27]) for (const [dx, dz] of [[0, 4.8], [2, 2.4], [4, 0], [2, -2.4], [0, -4.8]] as P2[]) { const x = lx + 3 + j + dx, z = LANE.z + dz; k.deco(() => slab(k, [[x - 1.1, z - 0.75], [x + 1.9, z], [x - 1.1, z + 0.75]], 3.67 - (0.6 * (x - lx)) / 56, 0.06, 'lamp', { tint: '#ff9a62' })); } }
  k.box(42, 5.4, 13, { mat: 'snow', at: [88, 0, LANE.z + 15.6] }); k.road(STAFF.slice(2), { mat: 'snow', thick: 3, only: 'collision' }); k.road(STAFF.slice(2).map((q, i) => (i ? q : { ...q, p: [q.p[0], q.p[1] - 0.25, q.p[2]] as V3 })), { mat: 'snow', thick: 3, only: 'visual' }); /* drawn as beginning well under the belt */ k.road(lift(STAFF.slice(0, 4), 0.12), { mat: 'belt', thick: 0.6, surf: { type: 'road', push: [16, 0, -3.8], foot: 'metal' } }); edgeLights(k, lift(STAFF.slice(0, 4), 0.12), C.gold, { inset: 0.1, w: 0.2, h: 0.16 }); // the herring conveyor: same direction as us, only quicker
  k.box(L + 14, 3.2, 3, { mat: 'snow', at: [cx - 3, 0, LANE.z - 9.4] });
  k.box(66, 15, 1, { mat: 'pane', at: [76, 2.6, LANE.z - 11.4], surf: 'road' }); k.box(66, 2.6, 2, flat(C.steel, [76, 0, LANE.z - 11.6])); k.box(66, 1.2, 2, flat(C.steel, [76, 17.6, LANE.z - 11.6]));
  k.road(CLIFF, { mat: 'snow', thick: 2.4, side: 'snowSide' }); for (const [x, z, h2] of [[13.5, -79.5, 15.4], [25.5, -91.5, 12.8], [43, -99, 10]] as [number, number, number][]) k.cyl(3, h2, { mat: 'iceWall', at: [x, 0, z], r2: 2, sides: 7, flat: true });
  k.wall([x1, z0], [x0, z0], { mat: 'polar', h, t: 2 }); k.wall([x0, z0], [x0, z1], { mat: 'polar', h, t: 2 });
  k.wall([x1, z1], [x1, z0], { mat: 'polar', h, t: 2, openings: [{ at: z1 - LANE.z, w: 27, h: 18 }] }); k.wall([HALL.x, z1 - 0.2], [x1, z1 - 0.2], { mat: 'polar', h, t: 2 });
  k.deco(() => k.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], { mat: 'aurora' })); for (const x of [0, 45, 85]) k.light([x, 26, -106], '#7dffc9', { intensity: 1, radius: 50 });
  return { chute, lane };
}

// -------------------------------------------------------------------------------------------- touch pool and gift shop

/** x 109..166, z -142..-24. The basin is a disc around POOL, the boardwalk runs round it. */
export function pool(k: TrackKit): Road {
  const c = POOL, x0 = 109, x1 = 180, z0 = -142, z1 = -24, walk = k.road(WALK.pts, { mat: 'plank', thick: 0.9, curb: 'flat', curbH: 0.25, curbW: 0.4 });
  // the basin is a disc cut off by the west wall. Outlines, not holes: a hole that reaches beyond the floor simply vanishes, and with it the water
  const rim = (r: number): P2[] => { const a = Math.asin((x0 - c[0]) / r) / RAD; return arcPts(c, r, a, 180 - a, 36); };
  slab(k, rim(20.2), 0.12, 0.4, 'pondwater', { surf: 'water' }); slab(k, [...rim(32), ...rim(20).reverse()], 0.2, 1.4, 'shallow'); // deep only in the middle: whoever misses a turtle by a little gets wet paws, not a rescue
  slab(k, [[146.5, -89], [143, -88], [141.2, -84.5], [139.8, -80], [135.5, -77.4], [129, -75.8], [127.4, -73], [129, -70.2], [134, -69], [141, -68.4], [147, -67.4]], 0.21, 0.3, 'shallow'); // the sandbar the turtles rest on: for the same reason
  slab(k, [[x0, z0], [x1, z0], [x1, z1], [x0, z1], ...rim(31.8)], 0.3, 5, 'sand', { surf: 'soft' });
  k.wall([x1, z1], [x1, z0], { mat: 'wall', h: 30, t: 2, y: -2 }); k.wall([x0, z1], [x1, z1], { mat: 'wall', h: 30, t: 2, y: -2 }); k.wall([x1, z0], [x0, z0], { mat: 'wall', h: 30, t: 2, y: -2 }); k.box(x1 - x0, 1, z1 - z0, { mat: 'stickers', at: [(x0 + x1) / 2, 28, (z0 + z1) / 2] });
  for (const z of [-114, -80, -46]) k.light([148, 15, z], '#ffd08a', { intensity: 1.5, radius: 40 });
  k.box(46, 13, 1.2, { mat: 'beach', at: [x0 - 0.2, 17.4, -45], rot: 90 }); // above the shop: somebody forgot this bit in the plans
  return walk;
}

/** The plush mezzanine along the north wall: a road for cats. It ends in front of a window into the hall. No nook behind it: whoever falls off lands on the road. */
export const SHELF = { x0: 47.6, x1: 74, y: 5.5, z: -25 };
/** The bestsellers' table: the step up to the shelf. */
export const TABLE = { x0: 80, x1: 96, y: 3.5, z: -26 };
/** Striped ramp up to the table, and which way it points. A leap from its lip reaches the shelf at any speed. */
export const TOYRAMP = { lip: [93.8, 3.5, -29.5] as V3, yaw: -76, w: 7.4, l: 10 };

/** x 48..108, z -66..-9. */
export function shop(k: TrackKit): { shop: Road; last: Road } {
  const x0 = HALL.x + 2, x1 = 108, z0 = -66, z1 = -9, H = 17;
  k.box(x1 - x0 + 3, 2, z1 - z0, { mat: 'shopfloor', at: [(x0 + x1 + 1) / 2, -2.02, (z0 + z1) / 2], world: true });
  const road = k.road(lift([...SHOP.pts, { ...SHOP.pts.at(-1)!, p: [SHOP.x - 2.5, 0, SHOP.z] }], 0.06), { mat: 'runner', thick: 0.2 }), last = k.road(lift(LAST.pts, 0.12) /* a hair above the carpet of the home stretch, or the two flicker */, { mat: 'runner', thick: 0.2, curb: 'flat', curbH: 0.1, curbW: 0.5 });
  for (const [at, rot] of [[[SHOP.x, 0.1, SHOP.z], 90], [[LAST.x, 0.1, LAST.z], 0]] as [V3, number][]) k.deco(() => k.group({ at, rot }, () => { k.box(17.9, 0.07, 0.5, shine('#ffc93d')); for (const q of [-9, 9]) k.ball(0.42, shine('#ffc93d', [q, 0.12, 0], { seg: 10 })); })); // brass rods where one carpet ends and the next begins
  k.wall([x1 + 1, z1], [x1 + 1, z0], { mat: 'shopwall', h: H, t: 2, openings: [{ at: z1 + 42, w: 18, h: 13, frame: 'flat', frameW: 0.9 }] }); k.wall([x0, z1], [x1, z1], { mat: 'shopwall', h: H, t: 2 }); k.wall([x1, z0 + 1], [x0, z0 + 1], { mat: 'shopwall', h: H, t: 1 });
  k.box(x1 - x0 + 2, 1, z1 - z0, { mat: 'paper', tint: '#ffe6cf', at: [(x0 + x1) / 2, H, (z0 + z1) / 2] }); k.box(SHELF.x1 - SHELF.x0, SHELF.y, z1 - SHELF.z + 3.5, { mat: 'plank', at: [(SHELF.x0 + SHELF.x1) / 2, 0, (SHELF.z - 3.5 + z1) / 2] });
  { const r = TOYRAMP, q = (z: number) => r.lip[0] - Math.tan((r.yaw + 90) * RAD) * (r.lip[2] - z) * -1; slab(k, [[TABLE.x0, TABLE.z - 6.5], [q(TABLE.z - 6.5), TABLE.z - 6.5], [q(z1), z1], [TABLE.x0, z1]], TABLE.y, TABLE.y, 'flat', { tint: C.coral }); } // its side runs along the lip of the ramp
  k.wedge(z1 - SHELF.z + 3.5, SHELF.y, TABLE.x0 - SHELF.x1, { mat: 'plank', at: [(TABLE.x0 + SHELF.x1) / 2, 0, (SHELF.z - 3.5 + z1) / 2], h0: TABLE.y, rot: -90 });
  { const r = TOYRAMP, a = r.yaw * RAD; k.wedge(r.w, r.lip[1], r.l, { mat: 'boostramp', at: [r.lip[0] - (Math.sin(a) * r.l) / 2, 0, r.lip[2] - (Math.cos(a) * r.l) / 2], rot: r.yaw }); }
  k.box(0.9, 2.2, 16, { mat: 'slick', tint: C.coral, at: [48.4, 15.1, -24] }); k.sign({ at: [48.95, 15.95, -24], rot: 90, size: [13, 1.6], text: 'DO COME AGAIN', fg: C.cream, bg: C.coral });
  for (const x of [60, 95]) k.light([x, 13, -42], '#ffd9a0', { intensity: 1.3, radius: 34 });
  return { shop: road, last };
}
