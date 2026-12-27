// Planet Mewton, part 2: the ground. A ball of red dust with hills, craters and a canal of milk, that makes room for the road, the cave and the tube.
import { Vector3 } from 'three';
import { clamp, smooth } from '../../core/math.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as P from './mewton_plan.ts';

const { R, RAD } = P;

// ------------------------------------------------------------------------------------------------------ noise

const hash = (x: number, y: number, z: number): number => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x: number, y: number, z: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = smooth(x - X), v = smooth(y - Y), w = smooth(z - Z), l = P.lerp, e = (k: number): number => l(l(hash(X, Y, Z + k), hash(X + 1, Y, Z + k), u), l(hash(X, Y + 1, Z + k), hash(X + 1, Y + 1, Z + k), u), v);
  return l(e(0), e(1), w);
}
const rough = (p: Vector3, f: number): number => noise(p.x * f + 9, p.y * f + 9, p.z * f + 9) * 0.65 + noise(p.x * f * 2.3 + 40, p.y * f * 2.3, p.z * f * 2.3) * 0.35;

// ---------------------------------------------------------------------------------------------- where the road is

/** Everything the ground gives way to: the middle line, whether the ground rises gently to its beginning (so that whoever fell short can climb out), and where it stops counting. */
interface Bed { frames: G.Frame[]; lead: boolean; tail: boolean }
const [plain, leap, orchard] = P.joined(P.PLAIN, [[103.4, 28.1, 4.6, 9]], P.ORCHARD), [park, span, home] = P.joined(P.PARK, [[260, -35.6, 2.7, 9]], P.HOME);
/** All the roads. `leap` and `span` are the gaps over the crater and over the cleft. */
export const PATHS = { plain, leap, orchard, cavern: P.path(P.CAVERN), lobby: P.path(P.LOBBY), gallery: P.path(P.GALLERY), park, span, home };
const mouthAt = PATHS.orchard.frames.findIndex((f) => P.lonLat(f.pos)[0] >= P.MOUTH);
export const MOUTH_S = PATHS.orchard.frames[mouthAt].s;
const BEDS: Bed[] = [{ frames: PATHS.plain.frames, lead: true, tail: false }, { frames: PATHS.orchard.frames.slice(0, mouthAt + 1), lead: true, tail: false }, { frames: PATHS.park.frames, lead: true, tail: false }, { frames: PATHS.home.frames, lead: true, tail: true }];

/** The same lines drawn on the ball itself, or a deep trench would seem to lie further on than it does. */
const flatten = (b: Bed): { at: Vector3; h: number; side: Vector3; on: Vector3; w: number }[] => b.frames.map((f) => ({ at: f.pos.clone().setLength(R), h: f.pos.length() - R, side: f.right, on: new Vector3().crossVectors(f.pos, f.right).normalize(), w: f.w })), FLAT = BEDS.map(flatten);
const more = new WeakMap<Bed, ReturnType<typeof flatten>>(), flatOf = (b: Bed): ReturnType<typeof flatten> => { let f = more.get(b); if (!f) more.set(b, (f = flatten(b))); return f; };

const d = new Vector3();
/** How far it is to the nearest road on the surface (from its edge), and how high that is. */
export function toRoad(pos: Vector3): { off: number; h: number } {
  let off = 1e9, h = 0;
  const look = (b: Bed, F: ReturnType<typeof flatten>): void => {
    let best = 1e9, k = 0; for (let i = 0; i < F.length; i += 2) { const q = F[i].at.distanceToSquared(pos); if (q < best) { best = q; k = i; } }
    const f = F[k]; d.copy(pos).sub(f.at); const x = Math.abs(d.dot(f.side)), z = d.dot(f.on), over = k === 0 && z < 0 ? -z * (b.lead ? 1 : 12) : k >= F.length - 2 && z > 0 ? z * (b.tail ? 1 : 12) : 0, o = over > 0 ? Math.max(0, x - f.w) + over : x - f.w; if (o < off) { off = o; h = f.h; if (P.SIDE.back && over === 0) { const a = F[Math.max(0, k - 1)], b = F[Math.min(F.length - 1, k + 1)]; h += (z * (b.h - a.h)) / a.at.distanceTo(b.at); /* on a slope the steps between two frames would stick out of the road */ } }
  };
  for (let j = 0; j < BEDS.length; j++) look(BEDS[j], FLAT[j]);
  if (P.SIDE.back) for (const b of P.SIDE.back.beds) look(b, flatOf(b));
  return { off, h };
}

/** Distance on the ground between two places, in units. */
const arc = (a: Vector3, b: Vector3): number => a.angleTo(b) * R;
const HOLES = P.CRATERS.map((c) => ({ ...c, u: P.up(c.lon, c.lat) })), DOME_U = P.up(P.DOME.lon, P.DOME.lat), CLEFT_U = P.up(P.CLEFT.lon, P.CLEFT.lat), CAT_U = P.up(168, 20);
/** The canal of milk: its middle line. */
export const CANAL = P.path([[42, 0, -1, 5], [54, 0, -1, 6], [70, 1.6, -1, 6], [90, 4.6, -1, 5.5], [106, 7.5, -1, 6], [120, 11, -1, 6.5], [133, 10, -1, 6], [144, 5, -1, 5]]);

/** The air ducts of the Department, which snake over the ground: it keeps below them. */
export const DUCT = P.path(P.VENT);

/** How high the ground is, in units above the surface of the ball. */
export function height(u: Vector3): number {
  const pos = d.copy(u).multiplyScalar(R).clone(), road = toRoad(pos), far = clamp((road.off - 16) / 40, 0, 1);
  let h = 6 * rough(pos, 0.045) - 2.2 + far * (13 * Math.max(0, rough(pos, 0.03) - 0.42) / 0.5 + 3 * noise(pos.x * 0.12, pos.y * 0.12, pos.z * 0.12));
  for (const c of HOLES) { const x = arc(u, c.u) / c.r; if (x > 1.7) continue; const bowl = -c.deep * (1 - Math.min(1, x) ** 2.2), rim = c.rim * Math.exp(-(((x - 1.05) / 0.22) ** 2)); h = P.lerp(bowl + rim, h, smooth(clamp((x - 1.05) / 0.6, 0, 1))); }
  { const e = P.lonLat(pos), z = (e[0] - P.CLEFT.lon) * RAD * R * Math.cos(e[1] * RAD), x = (e[1] - P.CLEFT.lat) * RAD * R; if (Math.abs(x) < 70 && Math.abs(z) < 30) { const bend = z + 4 * Math.sin(x * 0.11), w = P.CLEFT.wide * (1 - 0.6 * smooth(clamp((Math.abs(x) - 18) / 40, 0, 1))), k = clamp(1 - Math.abs(bend) / w, 0, 1); h -= (h + P.CLEFT.deep) * smooth(clamp(k * 1.7, 0, 1)) * (1 - smooth(clamp((Math.abs(x) - 30) / 30, 0, 1))); } }
  { const x = arc(u, DOME_U); h = P.lerp(Math.min(h, x < P.DOME.r - 6 ? -5 : 1.2), h, smooth(clamp((x - P.DOME.r - 3) / 16, 0, 1))); }
  { const x = arc(u, CAT_U); h += 9 * smooth(clamp(1 - x / 34, 0, 1)); } // the back of the head over the cave
  { let best = 1e9, w = 6; for (let i = 0; i < CANAL.frames.length; i += 3) { const f = CANAL.frames[i], q = f.pos.distanceTo(pos); if (q < best) { best = q; w = f.w; } } h = P.lerp(-4, P.lerp(0.4, h, smooth(clamp((best - w - 2) / 9, 0, 1))), smooth(clamp((best - w + 2) / 4, 0, 1))); }
  { let best = 1e9, y = 0; for (let i = 0; i < DUCT.frames.length; i += 4) { const f = DUCT.frames[i], q = Math.hypot(f.pos.x - pos.x, f.pos.y - pos.y, f.pos.z - pos.z); if (q < best) { best = q; y = f.pos.length() - R - P.VENT_R - 1.4; } } if (best < 26) h = P.lerp(Math.min(h, y), h, smooth(clamp((best - 13) / 11, 0, 1))); }
  return P.lerp(road.h - (P.SIDE.back ? 0.14 : 0.32) /* at half weight one lands beside the road more often, and has to get back onto it */, h, smooth(clamp((road.off - 3) / 13, 0, 1)));
}

/** A point on the ground, for whatever stands there. */
export const ground = (lon: number, lat: number, lift = 0, turn = 0): P.Spot => P.on(lon, lat, height(P.up(lon, lat)) + lift, turn);

// ------------------------------------------------------------------------------------------------------ the ball

/** The nearest point of the tube's middle line. */
export function boreAt(p: Vector3): { q: Vector3; far: number } { let far = 1e9; const q = new Vector3(), a = new Vector3(), s = new Vector3(); for (let i = 1; i < P.BORE.length; i++) { s.copy(P.BORE[i]).sub(P.BORE[i - 1]); const k = clamp(a.copy(p).sub(P.BORE[i - 1]).dot(s) / s.lengthSq(), 0, 1); a.copy(P.BORE[i - 1]).addScaledVector(s, k); const x = a.distanceTo(p); if (x < far) { far = x; q.copy(a); } } return { q, far }; }
/** Pushes a point out of the tube, so that a floor ends exactly at its wall. */
function outOfTube(p: Vector3, r: number): Vector3 { const l = p.length(); for (let i = 0; i < 4; i++) { const b = boreAt(p); if (b.far >= r - 0.01) break; p.sub(b.q).multiplyScalar(r / Math.max(0.5, b.far)).add(b.q).setLength(l); } return p; }

/**
 * A skin over a piece of the world: a grid in longitude and latitude. `h` = height there (null = nothing), `cut` = triangles to leave out, `tube` = keep out of the tube by this much.
 * `inside` = seen from below: a ceiling.
 */
export function skin(o: { lon: [number, number]; lat: [number, number]; step: number; h: (u: Vector3, lon: number, lat: number) => number; cut?: (lon: number, lat: number, h: [number, number, number]) => boolean; tube?: number; inside?: boolean; uv?: number }): G.Shape {
  const s = G.shape(), nx = Math.round((o.lon[1] - o.lon[0]) / o.step), ny = Math.round((o.lat[1] - o.lat[0]) / o.step), at: Vector3[] = [], hs: number[] = [], far: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const lon = o.lon[0] + i * o.step, lat = o.lat[0] + j * o.step, u = P.up(lon, lat), h = o.h(u, lon, lat), p = u.multiplyScalar(R + h); hs.push(h); far.push(o.tube !== undefined ? boreAt(p).far - TUBE_R - o.tube : 1); at.push(p); }
  const n = new Vector3(), a = new Vector3(), b = new Vector3(), id = (i: number, j: number): number => j * (nx + 1) + i, sign = o.inside ? -1 : 1;
  if (o.tube !== undefined) at.forEach((p, i) => { if (far[i] < 0) outOfTube(p, TUBE_R + o.tube!); });
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = at[id(i, j)]; a.copy(at[id(Math.min(nx, i + 1), j)]).sub(at[id(Math.max(0, i - 1), j)]); b.copy(at[id(i, Math.min(ny, j + 1))]).sub(at[id(i, Math.max(0, j - 1))]); n.crossVectors(b, a).negate().multiplyScalar(-1).normalize(); if (n.dot(p) < 0) n.negate(); n.multiplyScalar(sign); G.vert(s, p.x, p.y, p.z, n.x, n.y, n.z, (o.lon[0] + i * o.step) * RAD * R * 0.9, (o.lat[0] + j * o.step) * RAD * R); }
  const tri = (x: number, y: number, z: number, lon: number, lat: number): void => { if (o.cut?.(lon, lat, [hs[x], hs[y], hs[z]])) return; if (far[x] < 0 && far[y] < 0 && far[z] < 0) return; if (o.inside) s.i.push(x, z, y); else s.i.push(x, y, z); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = id(i, j), y = id(i + 1, j), z = id(i + 1, j + 1), w = id(i, j + 1), lon = o.lon[0] + (i + 0.5) * o.step, lat = o.lat[0] + (j + 0.5) * o.step; tri(x, y, z, lon, lat); tri(x, z, w, lon, lat); }
  return s;
}
const TUBE_R = P.TUBE.r;

/** The width of the opening of the cave, to either side of the road. */
export const GATE = 12.5;
export function planet(k: TrackKit): void {
  k.zone('gravity', [0, 0, 0], [R * 2 + 260, R * 2 + 260, R * 2 + 260], { at: [0, 0, 0], power: P.SIDE.back?.pull ?? P.PULL });
  const mouth = PATHS.orchard.frame(MOUTH_S), lat0 = P.lonLat(mouth.pos)[1];
  k.add(skin({ lon: [0, 360], lat: [-72, 72], step: 1.6, tube: 0.4, h: (u) => height(u), cut: (lon, lat) => (P.SIDE.back !== null && P.up(lon, lat).angleTo(P.SIDE.back.shaft.u) * R < P.SIDE.back.shaft.r) || lon > P.MOUTH - 4.4 && lon < P.MOUTH + 1.6 && Math.abs(lat - lat0) * RAD * R < GATE - 1 }), { mat: 'dust', id: 0.31 });
  for (const s of [-1, 1]) k.add(cap(s), { mat: 'dust', id: 0.31 });
  // the canal: a ribbon of milk
  k.add(G.sweep(CANAL.frames, (f) => [[-f.w - 3, 0], [f.w + 3, 0]], { smooth: true }), { mat: 'milk', surf: 'water' });
}
/** The two far ends of the world, where the net of longitudes would become too narrow. */
function cap(side: number): G.Shape {
  const s = G.shape(), rings = 8, n = 60, at = (r: number, a: number): Vector3 => { const lat = side * (90 - (r / rings) * 18), u = P.up(a, lat); return u.multiplyScalar(R + height(u)); };
  for (let r = 0; r <= rings; r++) for (let i = 0; i <= n; i++) { const p = at(r, (i / n) * 360), u = p.clone().normalize(); G.vert(s, p.x, p.y, p.z, u.x, u.y, u.z, p.y, p.z); }
  for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) { const x = r * (n + 1) + i, y = x + n + 1; if (side > 0) s.i.push(x, y, y + 1, x, y + 1, x + 1); else s.i.push(x, y + 1, y, x, x + 1, y + 1); }
  return s;
}
