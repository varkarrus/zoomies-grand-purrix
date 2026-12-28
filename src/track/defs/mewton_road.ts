// Planet Mewton, part 3: what one runs on. The road over the plain and through the park, the lip of the hole, the tube through the middle of the world.
import { Vector3 } from 'three';
import type { RouteNode, SurfSpec, SurfType, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as P from './mewton_plan.ts';
import { PATHS } from './mewton_land.ts';

const { arr, RAD, TUBE } = P;

/** Frames of a path between two distances. */
export const cut = (p: P.Path, a = 0, b = p.length): G.Frame[] => p.frames.filter((f) => f.s >= a - 0.8 && f.s <= b + 0.8);

/** A strip of road with a sloping kerb on both sides. `deep` = how far its sides go down. */
export function pave(k: TrackKit, F: G.Frame[], o: { mat: string; kerb?: string; tint?: string; side?: string; deep?: number; kerbH?: number; sticky?: boolean; thin?: boolean /* can be come up through */; ends?: boolean | 'last' }): void {
  const deep = o.deep ?? 1.6, h = o.kerbH ?? 0.24, side = o.side ?? o.mat;
  k.add(G.sweep(F, (f) => [[-f.w, 0], [0, 0.0], [f.w, 0]], { smooth: true }), { mat: o.mat, id: 0.62, surf: o.sticky ? { type: 'sticky' } : o.thin ? { type: 'road', oneWay: true, foot: 'tile' } : undefined });
  for (const q of [-1, 1]) {
    const flip = (r: [number, number][]): [number, number][] => (q > 0 ? r : r.map(([x, y]): [number, number] => [-x, y]).reverse());
    if (o.kerb) k.add(G.sweep(F, (f) => flip([[f.w - 0.02, -0.02], [f.w + 0.3, h], [f.w + 0.95, h], [f.w + 1.15, -0.06]])), { mat: o.kerb, tint: o.tint, id: 0.8 });
    k.add(G.sweep(F, (f) => flip([[f.w + (o.kerb ? 1.13 : 0), o.kerb ? -0.06 : 0], [f.w + (o.kerb ? 1.13 : 0) + deep * 0.45, -deep]])), { mat: side, id: 0.44, grad: 0.3 });
  }
  if (o.ends) for (const [f, q] of [[F[0], -1], [F[F.length - 1], 1]] as const) { if (q < 0 && o.ends === 'last') continue; const c = (x: number, y: number): V3 => arr(f.pos.clone().addScaledVector(f.right, x).addScaledVector(f.up, y)), w = f.w + (o.kerb ? 1.13 : 0), s = G.shape(); if (q > 0) G.quad(s, c(w, -deep), c(-w, -deep), c(-w, 0), c(w, 0)); else G.quad(s, c(-w, -deep), c(w, -deep), c(w, 0), c(-w, 0)); k.add(s, { mat: side }); }
}

// ------------------------------------------------------------------------------------------------- the middle

/** The middle line of the tube as frames whose "up" points to where one runs: the wall on the west side, which turns into the floor at the far end. */
const LINE = ((): G.Frame[] => { const F = G.curve(P.BORE.map((p) => ({ p: arr(p) })), { step: 1.5 }), u = P.WEST.clone().negate(); for (const f of F) { u.addScaledVector(f.tan, -u.dot(f.tan)).normalize(); f.up.copy(u); f.right.crossVectors(f.tan, u).normalize(); } return F; })();
/** Distance along the tube at which the middle of the world is. */
export const CORE_S = TUBE.floor - TUBE.lip;
export const TUBE_L = LINE[LINE.length - 1].s;
const wide = (s: number): number => P.girth(s - CORE_S);
/** A place on the wall of the tube: `s` along, `deg` round it (0 = where the road runs, + = to the right), `lift` off the wall. */
export function inTube(s: number, deg = 0, lift = 0, turn = 0): P.Spot {
  const step = TUBE_L / (LINE.length - 1), i = Math.max(0, Math.min(LINE.length - 1, Math.round(s / step))), f = LINE[i], a = deg * RAD, u = f.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.right, -Math.sin(a)), p = f.pos.clone().addScaledVector(f.tan, s - f.s).addScaledVector(u, lift - wide(s));
  const slope = (wide(s + 1) - wide(s - 1)) / 2, t = f.tan.clone().addScaledVector(u, -slope).normalize(), n = u.clone().addScaledVector(f.tan, slope).normalize(); return P.spot(p, t, n, turn);
}
export function tubeNodes(from: number, to: number, every = 9, deg: (s: number) => number = () => 0, w = 6): RouteNode[] { const n = Math.round((to - from) / every); return Array.from({ length: n + 1 }, (_, i) => { const s = from + ((to - from) * i) / n, q = inTube(s, deg(s)); return { p: q.at, up: q.up, w: Math.abs(s - CORE_S) < 32 ? Math.max(w, 15) : w }; }); }
/** Whoever leaps right over the hole comes down the far wall, and on the way up the wall turns until he is back on the road: where he is on the way, in degrees round the tube. */
export const LATE = TUBE_L - 26, roundabout = (s: number): number => 180 * (1 - P.smooth((s - CORE_S - 34) / (LATE - CORE_S - 42)));
/** Rings of the tube's wall between two distances, seen from inside; `out` = its outside, that much thicker; `surf` = only for paws, `look` = only for the eye. */
export function tubeWall(k: TrackKit, a: number, b: number, mat: string, o: { sides?: number; out?: number; sticky?: boolean; surf?: SurfType | SurfSpec; look?: boolean; arcs?: [number, number][] } = {}): void {
  const n = o.sides ?? 36, F = LINE.filter((f) => f.s >= a - 0.8 && f.s <= b + 0.8), at = (r: number, x: number): [number, number] => [-Math.sin(x) * r, Math.cos(x) * r];
  for (const [p, q] of o.arcs ?? [[90, 450]] /* the seam lies where no road runs */) { const m = Math.max(1, Math.round(((q - p) / 360) * n)), out = o.out; k.add(G.sweep(F, (f) => Array.from({ length: m + 1 }, (_, i) => at(wide(f.s) + (out ?? 0), (out === undefined ? p + ((q - p) * i) / m : q - ((q - p) * i) / m) * RAD)), { smooth: true }), { mat, id: 0.27, surf: o.surf ?? (o.sticky ? { type: 'sticky' } : undefined), solid: !o.look && (out === undefined || !!o.surf), only: o.surf ? 'collision' : undefined }); }
}
/** Everything in the tube falls towards its wall. One box for the straight part, small ones for the bend. */
export function tubeGravity(k: TrackKit): void {
  const axis = LINE.filter((_, i) => i % 3 === 0 || i === LINE.length - 1).map((f) => arr(f.pos)), straight = TUBE.floor - TUBE.lip + TUBE.up;
  const box = (a: number, b: number, r: number): void => { const p = LINE[Math.round((a / TUBE_L) * (LINE.length - 1))], q = LINE[Math.round((b / TUBE_L) * (LINE.length - 1))], m = p.pos.clone().lerp(q.pos, 0.5), t = q.pos.clone().sub(p.pos), l = t.length(), s = P.spot(m, t.normalize(), p.up.clone().addScaledVector(t, -p.up.dot(t)).normalize()); k.zone('gravity', s.at, [2 * r, 2 * r, l + 1.5], { rot: s.rot, axis, out: true, power: 1 }); };
  box(0, CORE_S - TUBE.half, TUBE.r + 0.5); box(CORE_S - TUBE.half, CORE_S + TUBE.half, TUBE.core + 0.5); box(CORE_S + TUBE.half, straight, TUBE.r + 0.5); const n = 7; for (let i = 0; i < n; i++) box(P.lerp(straight, TUBE_L, i / n), P.lerp(straight, TUBE_L, (i + 1) / n), TUBE.r + 0.6);
}
/** The edge of the hole in the floor of the cave at `b` radians round it (0 = where the road comes in), from its outside (`a` = 0) down into the tube (1), as distance from the middle and height.
 *  On the near side it is a round lip one runs over. On the far side it is a cliff, straight up from the wall of the tube: whoever comes flying over the hole sticks to it and runs down, and what lands on top of it slides in. */
function edge(b: number, a: number): [r: number, y: number] {
  const e = P.smooth((Math.abs(b) / RAD - 58) / 44), x = a * (Math.PI / 2), t = a * 2, near = [TUBE.r + TUBE.lip * (1 - Math.sin(x)), TUBE.lip * (Math.cos(x) - 1)], far = a < 0.5 ? [P.lerp(30, TUBE.r + 0.5, t), P.lerp(33, 8, t)] : [P.lerp(TUBE.r + 0.5, TUBE.r, t - 1), P.lerp(8, -TUBE.lip, t - 1)];
  return [P.lerp(near[0], far[0], e), P.lerp(near[1], far[1], e)];
}
export function lip(k: TrackKit, mat: string, wall: string): void {
  const n = 72, m = 14, side = new Vector3().crossVectors(P.IN, P.WEST).normalize(), near = G.shape(), cliff = G.shape(), top = G.shape(), u = new Vector3(), v = new Vector3();
  const at = (b: number, a: number): Vector3 => { const [q, y] = a < 0 ? [edge(b, 0)[0] + 2.4, Math.min(0, edge(b, 0)[1]) - 1.6] : edge(b, Math.min(1, a)); return P.IN.clone().multiplyScalar(TUBE.floor + y).addScaledVector(P.WEST, q * Math.cos(b)).addScaledVector(side, q * Math.sin(b)).addScaledVector(P.IN, a === 0 ? -0.2 : 0); }; // its first ring lies under the end of the road
  for (const s of [near, cliff, top]) for (let j = -1; j <= m; j++) for (let i = 0; i <= n; i++) { const a = j / m, b = (i / n) * 2 * Math.PI - Math.PI, p = at(b, a), q = Math.max(0, Math.min(0.98, a)); u.copy(at(b + 0.02, q)).sub(at(b, q)); v.copy(at(b, q + 0.02)).sub(at(b, q)); u.cross(v).normalize().negate(); G.vert(s, p.x, p.y, p.z, u.x, u.y, u.z, b * TUBE.r, a * TUBE.lip); }
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1, far = Math.abs((i + 0.5) / n - 0.5) > 0.19; (j === 0 || (far && j <= m / 2) ? top : far ? cliff : near).i.push(a, a + 1, b + 1, a, b + 1, b); }
  k.add(near, { mat, surf: 'sticky', id: 0.27, uvRot: P.SIDE.back ? 180 : 0 /* the paws go where the cats go */ }); k.add(cliff, { mat: wall, surf: 'sticky', id: 0.27 }); k.add(top, { mat: wall, surf: 'slick', id: 0.27 });
}
/** The way over the lip: from the floor of the cave onto the wall of the tube. */
export function lipNodes(): RouteNode[] { return [0, 0.25, 0.5, 0.75].map((x) => { const a = x * (Math.PI / 2), p = P.IN.clone().multiplyScalar(TUBE.floor - TUBE.lip + TUBE.lip * Math.cos(a)).addScaledVector(P.WEST, TUBE.r + TUBE.lip - TUBE.lip * Math.sin(a)), u = P.IN.clone().multiplyScalar(Math.cos(a)).addScaledVector(P.WEST, -Math.sin(a)); return { p: arr(p), up: arr(u), w: 12 }; }); }
/** The cliff on the far side of the hole. */
export const cliffNodes = (): RouteNode[] => [2, -5].map((y) => ({ p: arr(P.IN.clone().multiplyScalar(TUBE.floor + y).addScaledVector(P.WEST, -TUBE.r)), up: arr(P.WEST), w: 11 }));
/** Where the tube ends its hollow floor flattens out into the floor of the lobby. */
export function apron(k: TrackKit, mat: string, to: G.Frame[]): void {
  const long = to.length - 1; k.add(G.sweep(to, (q) => { const x = Math.min(1, (q.s - to[0].s) / Math.max(1, to[long].s - to[0].s)), e = 1 - P.smooth(x); return Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 6 - 1) * 62 * RAD, r = TUBE.r; return [P.lerp((i / 6 - 1) * q.w, Math.sin(a) * r, e), (r - Math.cos(a) * r) * e]; }); }, { smooth: true }), { mat, id: 0.62 });
}

// -------------------------------------------------------------------------------------------- the roads themselves

export function outdoors(k: TrackKit): void {
  const A = PATHS.plain, B = PATHS.orchard, E = PATHS.park, H = PATHS.home;
  // the two ends of the lap meet under the starting line
  const zero = A.frames.findIndex((f) => P.lonLat(f.pos)[0] < 180), seam = H.frames[H.frames.length - 1]; pave(k, [{ ...seam, s: A.frames[zero].s - 1, w: A.frames[zero].w }, ...A.frames.slice(zero + 1)], { mat: 'lane', kerb: 'kerb', side: 'bank', ends: 'last', deep: 3 });
  for (const c of [0, 1]) { const s = G.shape(), n = 20, q = (x: number, z: number): V3 => arr(seam.pos.clone().addScaledVector(seam.right, (x / n - 0.5) * 2 * seam.w).addScaledVector(seam.tan, z * 1.1 - 1.1).addScaledVector(seam.up, 0.03)); for (let z = 0; z < 2; z++) for (let x = 0; x < n; x++) if ((x + z) % 2 === c) G.quad(s, q(x, z), q(x + 1, z), q(x + 1, z + 1), q(x, z + 1)); k.add(s, { mat: 'paint', tint: c ? '#ffffff' : '#4a2a5e', solid: false }); }
  pave(k, B.frames.filter((f) => P.lonLat(f.pos)[0] <= P.MOUTH + 0.4), { mat: 'lane', kerb: 'kerb', side: 'bank', ends: true, deep: 3 });
  pave(k, E.frames, { mat: 'lane2', kerb: 'kerb', side: 'bank', ends: true, deep: 3 });
  pave(k, H.frames, { mat: 'lane2', kerb: 'kerb', side: 'bank', ends: true, deep: 3 });
}
