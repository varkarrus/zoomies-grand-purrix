// Planet Mewton, part 4: the cavern. One big hall that opens round the road wherever it goes, with pools of milk on its terraces and a hole in the floor that goes all the way.
import { Vector3 } from 'three';
import { clamp, smooth } from '../../core/math.ts';
import type { TrackKit } from '../kit.ts';
import * as P from './mewton_plan.ts';
import { GATE, noise, PATHS, skin } from './mewton_land.ts';
import { LILAC } from './mewton_look.ts';
import { CORE_S, lip, pave, TUBE_L, tubeGravity, tubeWall } from './mewton_road.ts';

const { R } = P, ROAD = PATHS.cavern.frames;

/** How wide (to either side of the road) and how high the hall is at a longitude: a passage at the mouth, a hall in the middle, a funnel at the end. */
const SIZE = (lon: number): [w: number, h: number] => { const k = smooth(clamp((lon - 164) / 16, 0, 1)), e = smooth(clamp((lon - 214) / 20, 0, 1)); return [P.lerp(P.lerp(GATE, 23, k), 27, e), P.lerp(P.lerp(13, 25, k), 24, e)]; };

/** The crystal rail cuts across the bends; the hall makes room for it. */
export const VEIN = P.path(P.RAIL);
const SPARE = VEIN.frames.filter((_, i) => i % 3 === 0).map((f) => f.pos.clone().normalize());

const d = new Vector3(), q = new Vector3();
/** What the cave is like above or below a place: distance to the road, height of the floor and of the ceiling. */
export function cave(u: Vector3): { off: number; floor: number; roof: number; road: number } {
  let near = 1e9, sum = 0, h = 0, lon = 0; for (let i = 0; i < ROAD.length; i += 2) { const f = ROAD[i], r = f.pos.length(), x = u.angleTo(q.copy(f.pos).normalize()) * r, w = 1 / (x * x + 6) ** 2.2; sum += w; h += w * (r - R); if (x < near) near = x; lon += w * P.lonLat(f.pos)[0]; }
  for (const v of SPARE) near = Math.min(near, u.angleTo(v) * 92 + 9);
  if (P.SIDE.back) for (const v of P.SIDE.back.room) near = Math.min(near, u.angleTo(v) * 92);
  h /= sum; lon /= sum; const hole = u.angleTo(P.IN) * P.TUBE.floor, [w0, H] = SIZE(lon), pos = d.copy(u).multiplyScalar(90), n = noise(pos.x * 0.16, pos.y * 0.16, pos.z * 0.16) - 0.5, n2 = noise(pos.x * 0.45 + 7, pos.y * 0.45, pos.z * 0.45) - 0.5, wall = near > 13 ? 1 : 0;
  near = Math.max(0, Math.min(near, hole + 1)); const w = w0 + 7 * n * wall, x = near / w, seam = h + H * 0.3;
  const floor = P.lerp(h - 0.35, seam, smooth(clamp((x - 0.62) / 0.38, 0, 1))) - (near > 10 && x < 0.7 ? 0.2 * smooth(clamp((near - 10) / 3, 0, 1)) : 0) + (near > 12 ? n2 * 1.6 * clamp((1 - x) * 4, 0, 1) : 0), roof = P.lerp(seam, h + H, Math.sqrt(Math.max(0, 1 - Math.min(1, x) ** 2.4))) + (x < 0.96 ? n * 5 + n2 * 2.4 : 0) * clamp((1 - x) * 4, 0, 1);
  return { off: near - w, floor: x >= 1 ? seam : floor, roof: x >= 1 ? seam : roof, road: h };
}

export function shell(k: TrackKit): void {
  const span = { lon: [P.MOUTH, 272] as [number, number], lat: [-22, 60] as [number, number], step: 1.25 }, memo = new Map<string, ReturnType<typeof cave>>(), at = (u: Vector3, lon: number, lat: number): ReturnType<typeof cave> => { const key = `${lon.toFixed(2)},${lat.toFixed(2)}`; let c = memo.get(key); if (!c) memo.set(key, (c = cave(u))); return c; };
  const outside = (lon: number, lat: number): boolean => { const e = span.step / 2; for (const [a, b] of [[-e, -e], [e, -e], [-e, e], [e, e]]) if (at(P.up(lon + a, lat + b), lon + a, lat + b).off < 0) return false; return true; };
  // the floor makes way for the lip of the hole: whatever would lie inside is drawn out to its edge
  const edge = P.TUBE.r + P.TUBE.lip, floor = skin({ ...span, h: (u, lon, lat) => at(u, lon, lat).floor, cut: outside }), p = new Vector3(), foot = new Vector3(), inner = new Set<number>();
  for (let i = 0; i < floor.p.length; i += 3) { p.set(floor.p[i], floor.p[i + 1], floor.p[i + 2]); const z = p.dot(P.IN); if (z < 40) continue; foot.copy(P.IN).multiplyScalar(z); const far = p.distanceTo(foot); if (far > edge + 9) continue; if (far < edge) { inner.add(i / 3); p.sub(foot).setLength(edge); p.addScaledVector(P.IN, P.TUBE.floor - 0.6); } else { const m = smooth((edge + 9 - far) / 9), rim = P.TUBE.floor - 0.6; if (z > rim) p.addScaledVector(P.IN, (rim - z) * m); } floor.p[i] = p.x; floor.p[i + 1] = p.y; floor.p[i + 2] = p.z; }
  const keep: number[] = []; for (let i = 0; i < floor.i.length; i += 3) if (!(inner.has(floor.i[i]) && inner.has(floor.i[i + 1]) && inner.has(floor.i[i + 2]))) keep.push(floor.i[i], floor.i[i + 1], floor.i[i + 2]); floor.i = keep;
  // where the floor turns into wall nobody should climb about
  const steep: number[] = [], flat: number[] = [], [a, b, c] = [new Vector3(), new Vector3(), new Vector3()]; for (let i = 0; i < floor.i.length; i += 3) { const t = floor.i.slice(i, i + 3); [a, b, c].forEach((v, j) => v.set(floor.p[t[j] * 3], floor.p[t[j] * 3 + 1], floor.p[t[j] * 3 + 2])); const mid = a.clone().normalize(), lean = Math.abs(b.sub(a).cross(c.sub(a)).normalize().dot(mid)); (lean < 0.74 ? steep : flat).push(...t); }
  k.add({ ...floor, i: flat }, { mat: 'cavefloor', id: 0.31, surf: { type: 'rough', foot: 'stone' } }); k.add({ ...floor, i: steep }, { mat: 'cavefloor', id: 0.31, surf: 'slick' });
  const S = P.SIDE.back?.shaft, top = S ? (lon: number, lat: number): boolean => outside(lon, lat) || P.up(lon, lat).angleTo(S.u) * R < S.r : outside;
  k.add(skin({ ...span, h: (u, lon, lat) => at(u, lon, lat).roof, cut: top, inside: true }), { mat: 'caveroof', id: 0.31, surf: 'slick' });
}
export function road(k: TrackKit): void {
  const F = PATHS.cavern.frames; pave(k, F.filter((f) => f.s < PATHS.cavern.length), { mat: 'ledge', kerb: 'crystal', tint: LILAC, side: 'tuberock', deep: 2.4 });
  lip(k, 'ledge', 'tuberock'); tubeWall(k, 0, CORE_S - P.TUBE.half, 'tuberock', { sticky: true }); tubeWall(k, CORE_S - P.TUBE.half, CORE_S + P.TUBE.half, 'corewall', { sides: 48 }); tubeWall(k, CORE_S + P.TUBE.half, TUBE_L, 'tubetech'); tubeWall(k, CORE_S + P.TUBE.half, TUBE_L, 'tubetech', { out: 0.7 }); tubeGravity(k);
  // whoever should ever get through the wall is fetched back at once
  tubeWall(k, 6, TUBE_L - 16, '', { out: 7, sides: 16, surf: 'kill' });
}
