// The scenic route of Yarnbow Road: whoever stays on Saturn's ring goes round the far side of the planet. There the ring has come loose; it wanders off through open space in one wide
// bend, passes behind the paw of the night and is sewn onto the right edge of the cat's cradle, so that nobody has to steer back onto the road. Wide, hemmed where it bends, no leaps.
// The Backside runs it the other way round.
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { at, CHIN_Y, M, RING } from './yarnbow_plan.ts';
import { along, clamp, course, crumbs, ease, frames, from, ground, hem, keys, knit, mix, off, pad, path, Pen, rolled, slim } from './yarnbow_shapes.ts';
import type { Alt, Pt } from './yarnbow_shapes.ts';
import { bowlCat, moonlet } from './yarnbow_crowd.ts';

/** How far behind the first paw of the cradle the two roads touch, how long they run side by side, and how wide the loose ring is. */
const TOUCH = 76, SEAM = 58, W = 7.5;
const WOOL = { mat: 'ring', under: 'purl' };

export function scenic(k: TrackKit, alts: Alt[], back = false): void {
  const e = at(M.ringEnd), P = new Pen(e.x, e.z, e.yaw); P.arc(RING, 22).arc(46, 47); const out = P.s; P.line(84).arc(36, -150).line(20); const free = P.s; // the ring gets narrower to make room for the planet with the pole
  const lane = ground(from(at(M.cradle + TOUCH), 53, 0, 0, 0)), a = P.at(free), b = off(lane, lane.w + W), gap = Math.hypot(b[0] - a.x, b[2] - a.z), h = 0.42 * gap; // from its last bend to the edge of the road in one curve
  const c1 = from(a, 0, h, 0, 0), c2: V3 = [b[0] - lane.tan.x * h, 0, b[2] - lane.tan.z * h], length = free + gap * 1.18, bez = (p: number, q: number, r: number, s: number, t: number): number => p * (1 - t) ** 3 + 3 * q * t * (1 - t) ** 2 + 3 * r * t * t * (1 - t) + s * t ** 3;
  const high = keys([[8, 50], [38, 49.8], [out + 12, 46.5], [out + 128, 63], [free + 8, 61], [length - 16, b[1] + 0.3], [length, b[1]]]), roll = Math.asin(clamp(-lane.right.y, -1, 1)) * (180 / Math.PI), lean = keys([[0, 0], [24, 9], [out - 8, 9], [out + 14, 0], [out + 74, 0], [out + 102, -14], [free - 40, -14], [free + 6, 6], [length - 40, 9], [length - 2, roll]]);
  const way = (s: number): Pt => {
    const t = clamp((s - free) / (length - free), 0, 1), q = P.at(Math.min(s, free)), x = s < free ? q.x : bez(a.x, c1[0], c2[0], b[0], t), z = s < free ? q.z : bez(a.z, c1[2], c2[2], b[2], t);
    return { p: [x, high(s) - 0.12 - 0.2 * ease(s / 20) * ease((length - s) / 30), z], w: mix(W, 9.6, ease((s - out - 20) / 40) * ease((length - s) / 60)), bank: lean(s) };
  };
  const c = path(k, way, 0, length, { ...WOOL, ends: 'none' });
  // where they run side by side the loose ring gets narrower and narrower, until all of it is road
  const first = ground(b), F: Frame[] = []; let f = first; for (let s = 0; s <= SEAM; s += 1.5) { f = ground(from(at(M.cradle + TOUCH + s), 53 + s * 0.05, 0, 0, 0)); if (F.length && f === F[F.length - 1]) continue; F.push(f); }
  const s0 = F[0].s, S = F.map((g): Frame => { const w = Math.max(0.12, W * (1 - ease((g.s - s0) / (SEAM - 2)))); rolled.push(off(g, g.w + 0.25, 0.72)); const p = off(g, g.w + w - 0.1); return { ...g, pos: g.pos.clone().set(p[0], p[1] - 0.03, p[2]), s: g.s - s0, w }; });
  knit(k, S, { ...WOOL, cord: null, ends: 'none' }); along(k, S, (g) => g.w, -0.08, 0.34, 'cord'); const seam = course(S); hem(k, seam, 6, seam.length - 6, 1, '#ffd0a0', { r: 0.6, up: 6, down: 8 });
  if (!back) hem(k, c, 22, out + 8, -1, '#ffd0a0', { r: 0.7, up: 8, down: 8 }); // no sooner: until there it would stick out of the road that climbs the pole
  else { // the same, but where that road is overhead it leads past its foot, so that nobody ends up underneath
    const foot = ([[-1, 7.2, 49.2], [4, 7.2, 49.4], [9, 7.2, 49.7], [14, 7.4, 50.1]] as V3[]).map(([f, side, y]) => from(at(M.pole), y, f, -side, 0)), g = course(G.curve([...foot, ...[40, 46, 52, 58, 64].map((s) => off(c.at(s), -c.at(s).w))].map((p) => ({ p, w: 0.1 })), { step: 1.5 })); hem(k, g, 0.5, g.length - 0.5, -1, '#ffd0a0', { r: 0.6, up: 4, down: 8 });
  }
  if (back) hem(k, c, 2, 44, 1, '#ff8f6a', { r: 0.6, up: 8, down: 8 }); // the inside, where cats that swing in too early would miss the ring
  hem(k, c, out + 40, free + 12, 1, '#ff8f6a', { r: 0.7, up: 8, down: 8 }); hem(k, c, out + 96, free + 2, -1, '#ff8f6a', { r: 0.6, up: 8, down: 8 }); hem(k, c, free - 8, length - 4, -1, '#ffd0a0', { r: 0.6, up: 9, down: 8 }); // on the outside of each of its three bends

  // two pads, so that looking around costs next to nothing
  for (const s of [out + 22, free + 14]) pad(k, c, s, 0, { w: 5, l: 6, power: back ? 0.7 : 0.5, back }); crumbs(k, c, out - 12, out + 14, 4); crumbs(k, c, out + 92, free - 8, 7, 2.4); crumbs(k, c, free + 26, length - 14, 5);
  { const q = c.at(out + 62); k.items(off(q, 0), (Math.atan2(q.tan.x, q.tan.z) * 180) / Math.PI, { count: 3, gap: 3.4 }); }
  // somebody has found the best seats
  { const q = c.at(out + 122), p = off(q, 17.5, -1.2), yaw = 32; moonlet(k, p, yaw + 180, '#e6dcff'); ([[-1.9, 0.4, 'sit'], [1.5, 0.9, 'loaf']] as [number, number, 'sit' | 'loaf'][]).forEach(([x, z, pose], i) => bowlCat(k, moonTop(p, yaw, x, z), yaw + (i ? 6 : -4), (['#45bdf0', '#ff9a3d'] as Hex[])[i], pose)); }

  const near = (s: number): RouteNode => { const g = seam.at(s); return { p: off(g, mix(0, -5.5, ease(s / (SEAM - 6)))), w: mix(4.5, 3, s / SEAM) }; }, nodes: RouteNode[] = [{ p: [0, 0, 0], w: 4 }, ...slim(c.nodes(5, length - 5, 9), 2.6), ...[6, 18, 30, 42, 54].map(near)];
  { const g = ground(from(at(M.ringEnd - 9), CHIN_Y + 1, 0, 0, 0)); nodes[0].p = off(g, 0.8); }
  const apart = (p: V3, f: Frame): number => Math.hypot(p[0] - f.pos.x, p[2] - f.pos.z);
  if (back) for (let s = 14; s < 42; s += 7) { const i = nodes.reduce((b, n, j) => (j && apart(n.p, c.at(s)) < apart(nodes[b].p, c.at(s)) ? j : b), 1); nodes[i] = { p: off(c.at(s), 3.8 * ease((s - 4) / 12) * ease((46 - s) / 14)), w: 2.4 }; } // well clear of the foot of the climbing road
  alts.push(back ? { name: 'scenic', from: 'pass', to: 'ringend', weight: 0.12, skill: 0, nodes: nodes.reverse() } : { name: 'scenic', from: 'ringend', to: 'pass', weight: 0.12, skill: 0, nodes });
}
/** A place on top of a little moon, turned the way its guests are. */
const moonTop = (p: V3, yaw: number, x: number, z: number): V3 => { const r = (yaw * Math.PI) / 180, s = 3 * Math.sqrt(1 - Math.min(0.9, (x / 6.2) ** 2 + (z / 5.2) ** 2)) - 0.12; return [p[0] + x * Math.cos(r) + z * Math.sin(r), p[1] + s, p[2] - x * Math.sin(r) + z * Math.cos(r)]; };
