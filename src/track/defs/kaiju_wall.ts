// Fifty-Foot Kittens, the end of the world: a canvas wall all round the city, painted like the sky in front of which it stands. On the last lap two pieces of it are carried off.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CREW, DOOR, GATE, SEA, WALL } from './kaiju_plan.ts';

/** The wall as a line: a rectangle with round corners, `s` runs from the south end of the west side northwards. */
export function line(): [number, number][] {
  const { west: a, east: b, north: n, south: s, round: r } = WALL, P: [number, number][] = [];
  P.push([a, s - r]); P.push([a, n + r]); const c = (x: number, z: number, from: number): void => { for (let i = 1; i <= 8; i++) { const w = ((from - (90 * i) / 8) * Math.PI) / 180; P.push([x + r * Math.sin(w), z + r * Math.cos(w)]); } };
  c(a + r, n + r, 270); P.push([b - r, n]); c(b - r, n + r, 180); P.push([b, s - r]); c(b - r, s - r, 90); P.push([a + r, s]); c(a + r, s - r, 0); return P;
}
/** A piece of canvas on the west side. */
export function sheet(z0: number, z1: number, y0: number, y1: number): G.Shape { const s = G.shape(), n = Math.max(1, Math.round((z1 - z0) / 24)); for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n; G.quad(s, [0, y0, b], [0, y0, a], [0, y1, a], [0, y1, b], [-b, y0, -a, y1]); } return s; }

export const doors = (c: MotionContext): number => F.ease(0.6, 3.4, c.finalT);
export function canvas(k: TrackKit): void {
  const y0 = SEA - 1, y1 = WALL.h, P = line(), at: V3 = [WALL.west, 0, 0], d0 = DOOR.z - DOOR.w / 2, d1 = DOOR.z + DOOR.w / 2, g0 = GATE.z - GATE.w / 2, g1 = GATE.z + GATE.w / 2, c0 = CREW.z - CREW.w / 2, c1 = CREW.z + CREW.w / 2, o = { mat: 'sky', at, surf: 'slick' as const };
  for (const [a, b, c, d] of [[P[1][1], d0, y0, y1], [d0, d1, y0, DOOR.y0], [d0, d1, DOOR.y1, y1], [d1, c0, y0, y1], [c0, c1, y0, 0], [c0, c1, CREW.h, y1], [c1, g0, y0, y1], [g0, g1, y0, -0.6], [g0, g1, GATE.h, y1], [g1, P[0][1], y0, y1]]) k.add(sheet(a, b, c, d), o);
  const s = G.shape(); let u = -P[1][1]; for (let i = 1; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 40)); for (let j = 0; j < n; j++) { const f = (t: number): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], a = f(j / n), b = f((j + 1) / n); G.quad(s, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [u + (L * j) / n, y0, u + (L * (j + 1)) / n, y1]); } u += L; if (i === P.length - 1) break; }
  k.add(s, { mat: 'sky', surf: 'slick' });
  // the two pieces that open: one slides away behind the wall, one goes up
  k.mover('sky-door', { castShadow: false, motion: (_t, p, q, c) => { q.identity(); const x = doors(c); p.set(WALL.west - 0.6 * Math.min(1, x * 12), 0, -(DOOR.w + 2) * x); }, build: () => { k.add(sheet(d0 - 0.5, d1 + 0.5, DOOR.y0 - 0.5, DOOR.y1 + 0.5), { mat: 'sky', surf: 'slick' }); } });
  // the green cloth comes out of the door like a tongue, for those who fly low
  k.mover('tongue', { castShadow: false, motion: (_t, p, q, c) => { q.identity(); p.set(c.finalT < 0 ? -930 : -20 * (1 - F.ease(2, 4.4, c.finalT)), 0, 0); }, build: () => { k.box(29, 0.5, 21, { mat: 'green', at: [WALL.west + 1, 24, 13], rot: [0, 24, -1.5] }); } });
  k.mover('crew-door', { castShadow: false, motion: (_t, p, q, c) => { q.identity(); const x = F.ease(0.2, 1.2, c.finalT); p.set(WALL.west - 0.6 * Math.min(1, x * 12), (CREW.h + 3) * x, 0); }, build: () => { k.add(sheet(c0 - 0.5, c1 + 0.5, -0.5, CREW.h + 0.5), { mat: 'sky', surf: 'slick' }); } });
  k.mover('sky-gate', { castShadow: false, motion: (_t, p, q, c) => { q.identity(); const x = doors(c); p.set(WALL.west - 0.6 * Math.min(1, x * 12), (GATE.h + 8) * x, 0); }, build: () => { k.add(sheet(g0 - 0.5, g1 + 0.5, -0.6, GATE.h + 0.5), { mat: 'sky', surf: 'slick' }); } });
}
