// ONCE UPON A TAIL, part 3: the desert. Sand, red rock with bands in it, the canyon, and what lies too far away to run to.
import { ShapeUtils, Vector2 } from 'three';
import type { V3 } from '../../core/types.ts';
import { clamp01, lerp, smooth } from '../../core/math.ts';
import { Rng } from '../../core/rng.ts';
import { curve, shape, sweep, vert, type Frame, type Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { arc, dune, FIELDS, laneX, RIVER, SHELF, W, Y, type XZ } from './west_plan.ts';

const band = (a: number, b: number, x: number): number => smooth(clamp01((x - a) / (b - a)));
/** The road out of the canyon reaches the level of the fields only at z 40; until there it runs in a cutting, and this is how high the sand may lie in it. */
const cutting = (z: number): number => { const P = FIELDS; for (let i = 1; i < 6; i++) if (z < P[i][2]) return lerp(P[i - 1][1], P[i][1], clamp01((z - P[i - 1][2]) / (P[i][2] - P[i - 1][2]))) - 0.45; return P[5][1] - 0.45; };
/** Height of the open ground. The marquis's fields lie a little higher than the town, and east of them the wind has piled up a dune. */
export function ground(x: number, z: number): number {
  const field = Math.min(9.6, Math.max(3.4, 4.2 + (5 * (x - 81)) / 72)) * band(120, 100, z) * band(40, 60, x) * band(-170, -120, z), sand = dune(Math.max(z, 60)) * band(330, 280, x) * band(-60, 20, z), t = band(172, 190, x);
  const out = Math.max(0, Math.max(-150 - x, x - 300, -185 - z, z - 250)); const lane = z > 60 && z < 172 && x > 170 ? band(17, 10, Math.abs(x - laneX(z))) * band(172, 158, z) : 0; const cut = z > 10 && z < 52 ? band(15, 9.5, Math.abs(x - 81)) * band(10, 16, z) * band(52, 44, z) : 0, base = lerp(field, sand, t); return base + cut * Math.min(0, cutting(z) - base) - lane * 0.9 + out * 0.045 * (1 + Math.sin(x * 0.03 + 1) * Math.cos(z * 0.027));
}

/** The canyon's middle line, from its head under the deck to where the road is level with the fields again. */
export const CANYON: V3[] = [[-7, Y.bed, -90], ...RIVER.slice(0, -1), ...FIELDS.slice(0, 5)];
const FLOOR = curve(CANYON.map((p) => ({ p })), { step: 2 });
export const canyonAt = (x: number, z: number): { d: number; y: number } => { let d = 1e9, y = 0; for (const f of FLOOR) { const e = (f.pos.x - x) ** 2 + (f.pos.z - z) ** 2; if (e < d) { d = e; y = f.pos.y; } } return { d: Math.sqrt(d), y }; };
const hole = (x: number, z: number): boolean => x > -12 && x < 102 && z > -112 && z < 34 && (() => { const c = canyonAt(x, z); return c.d < 15 && c.y < ground(x, z) - 0.8 && (z < 26 || Math.abs(x - 81) < 9); })();

/** Sand as far as anybody runs. Where a whole square of it is flat, two triangles do. */
export function sand(k: TrackKit): void {
  const s = shape(), R = 5, T = 40, V = (x: number, z: number): number => { const e = 2, a = ground(x - e, z) - ground(x + e, z), b = ground(x, z - e) - ground(x, z + e), l = Math.hypot(a, 2 * e, b); return vert(s, x, ground(x, z), z, a / l, (2 * e) / l, b / l, x, z); };
  const cell = (x: number, z: number, w: number): void => { if (hole(x + w / 2, z + w / 2)) return; const [a, b, c, d] = [V(x, z), V(x + w, z), V(x + w, z + w), V(x, z + w)]; s.i.push(a, d, c, a, c, b); };
  for (let x = -300; x < 380; x += T) for (let z = -240; z < 320; z += T) {
    const h = ground(x, z); let level = true; for (let i = x; i <= x + T; i += R) for (let j = z; j <= z + T; j += R) if (Math.abs(ground(i, j) - h) > 0.004 || hole(i, j)) level = false;
    if (level) cell(x, z, T); else for (let i = x; i < x + T; i += R) for (let j = z; j < z + T; j += R) cell(i, j, R);
  }
  k.add(s, { mat: 'sand', world: true });
}

// ----------------------------------------------------------------------------------------------------------------- rocks

/** How a cliff of the country is shaped: [how far out, share of its height]. */
const CLIFF: [number, number][] = [[4.6, -0.04], [2.6, 0.13], [0.9, 0.16], [0.4, 0.44], [1.5, 0.47], [1.1, 0.52], [-0.4, 0.55], [-0.6, 0.86], [0.7, 0.89], [0.4, 0.98], [-0.8, 1]];
/** A table of red rock over any outline ([x, z] points, seen from above in either direction). `rough` = how far its faces wander. */
export function mesa(k: TrackKit, outline: XZ[], y0: number, y1: number, o: { rough?: number; seed?: number; cliff?: [number, number][]; solid?: boolean; top?: string; step?: number; out?: number; gap?: (x: number, y: number, z: number) => boolean; hole?: XZ[] } = {}): void {
  const P = outline.map(([x, z]) => new Vector2(x, z)); if (ShapeUtils.area(P) < 0) P.reverse(); // so that the outside is on the right-hand side
  const rng = new Rng(o.seed ?? Math.round(outline[0][0] * 7 + outline[0][1] * 3)), rough = o.rough ?? 1.4, step = o.step ?? 6, h = y1 - y0, ring: { p: Vector2; n: Vector2; a: number; b: number }[] = [];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], z = P[(i + P.length - 1) % P.length], L = a.distanceTo(b), c = Math.max(1, Math.round(L / step)), e = b.clone().sub(a).normalize(), f = a.clone().sub(z).normalize();
    for (let j = 0; j < c; j++) { const n = j ? new Vector2(e.y, -e.x) : new Vector2(e.y + f.y, -e.x - f.x).normalize(); ring.push({ p: a.clone().lerp(b, j / c), n, a: rng.range(-1, 1) * rough, b: rng.range(-0.7, 0.7) * rough }); } }
  const s: Shape = shape(), cut = o.cliff ?? CLIFF, m = ring.length, at = (i: number, j: number): V3 => { const q = ring[((i % m) + m) % m], [out, up] = cut[j], w = (o.out ?? 1) * out + (j > 1 && j < cut.length ? (j > 5 ? q.b : q.a) : q.a * 1.5); return [q.p.x + q.n.x * w, y0 + h * up, q.p.y + q.n.y * w]; };
  for (let j = 0; j < cut.length - 1; j++) for (let i = 0; i < m; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (o.gap?.((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2)) continue; const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], nx = -(uy * vz - uz * vy), ny = -(uz * vx - ux * vz), nz = -(ux * vy - uy * vx), l = Math.hypot(nx, ny, nz) || 1, base = s.p.length / 3; for (const q of [a, b, c, d]) vert(s, ...q, nx / l, ny / l, nz / l, i * step, q[1]); s.i.push(base, base + 2, base + 1, base, base + 3, base + 2); }
  k.add(s, { mat: 'rock', solid: o.solid, surf: 'slick' });
  const cap = shape(), last = cut.length - 1, pts = ring.map((_, i) => at(i, last)), inner = (o.hole ?? []).map(([x, z]): V3 => [x, y1, z]), tris = ShapeUtils.triangulateShape(pts.map((p) => new Vector2(p[0], p[2])), inner.length ? [inner.map((p) => new Vector2(p[0], p[2]))] : []); pts.push(...inner); for (const p of pts) vert(cap, p[0], p[1], p[2], 0, 1, 0, p[0], p[2]);
  for (const t of tris) { const [a, b, c] = t.map((i) => pts[i]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (up > 0) cap.i.push(t[0], t[1], t[2]); else cap.i.push(t[0], t[2], t[1]); }
  k.add(cap, { mat: o.top ?? 'cap', world: true, solid: o.solid, surf: 'rough' });
}

/** The big rock in the middle: train, canyon, fields and town all go round it, and nobody goes over it. */
export const MIDDLE: XZ[] = [[-85, 40], [-84, -20], ...arc([-40, -20], 43, 270, 180, 0, 0, 5).map((p): XZ => [p[0], p[2]]).slice(1), [0, -65], [45, -65.5], ...arc([45, -54], 11.5, 180, 90, 0, 0, 3).map((p): XZ => [p[0], p[2]]).slice(1), [56.5, -20], [57, 8], [62, 34], [64, 60], [68, 80], [82, 93], [100, 97], [140, 97], [166, 88], [177, 70], [186, 74], [184, 104], [172, 130], [140, 146], [96, 156], [50, 162], [18, 152], [-16, 130], [-46, 106], [-66, 94], [-79, 85], [-85, 72]];
/** The ogre's rock. The road runs round its corner to the wall of hay. */
export const RANCH: XZ[] = [[163.5, 20], [163, -28], [165.6, -38], [171, -43.6], [178, -45.6], [193.8, -44.6], [200, -45], [200, -63.2], [184, -63.6], [180, -70], [196, -80], [222, -84], [262, -82], [290, -62], [298, -20], [292, 12], [262, 17], [220, 20], [190, 24]];

/** The floor of the ogre's barn has a hole, right behind the mouse hole in its wall. */
/** The shoulder of it outside the bend of the fields, so that nobody who drifts too wide ends up on the plain behind. */
const SHOULDER: XZ[] = [[161, 73], [163.5, 60], [164, 46], [162.4, 32], [162, 16], [163.4, 2], [190, 2], [192, 44], [184, 66], [172, 80]];
const MOUSEHOLE: XZ[] = [[229, -43.8], [234.4, -39.7], [238.9, -36.6], [239.4, -32.6], [235.2, -25], [230, -28.4], [225.4, -34]];

export function rocks(k: TrackKit): void {
  mesa(k, SHOULDER, 4, 25, { seed: 9, rough: 0.7 }); mesa(k, MIDDLE, -1, 27, { seed: 3 }); mesa(k, RANCH, 0, Y.yard, { seed: 5, rough: 0.7, gap: (x, y, z) => z > 10 && Math.abs(x - 247) < 7.5 && y > 11 && y < 27, hole: MOUSEHOLE });
  // the canyon's walls: up to whatever the ground does there
  for (const q of [-1, 1]) {
    const rng = new Rng(q + 9), jag = Array.from({ length: 400 }, () => rng.range(-0.5, 0.5));
    const F = FLOOR, wall = sweep(F, (f: Frame): [number, number][] => { const i = Math.round(f.s / 2), x = f.pos.x + f.right.x * q * 14, z = f.pos.z + f.right.z * q * 14, top = Math.max(0.6, (q > 0 && z < 14 ? SHELF : ground(x, z)) - f.pos.y + (q > 0 ? 0 : 0.5)), j = jag[(i >> 1) % 400] * Math.min(1, top / 6), up = 1 / Math.max(0.3, f.up.y); const r: [number, number][] = [[W - 0.4, -0.7], [W + 1.4, -0.2 + top * 0.05], [W + 2 + j, top * 0.4 * up], [W + 3 + j, top * 0.43 * up], [W + 3 + j * 2, top * 0.86 * up], [W + 2.2 + j, top * 0.9 * up], [W + 2.3 + j, top * up], [W + 9.5, top * up + 0.12], [W + 12, top * up - 1.6]]; return q > 0 ? r : r.map(([a, b]): [number, number] => [-a, b]).reverse(); }, { smooth: false });
    k.add(wall, { mat: 'rock', surf: 'slick' });
  }
  k.road(CANYON.slice(0, 13).map((p) => ({ p: [p[0], p[1] - 0.12, p[2]] as V3, w: W + 1.8 })), { mat: 'bed', thick: 0 });
  k.group({ at: [-8.4, 0, -90] }, () => k.box(3, 19.2, 26, { mat: 'rock', at: [0, Y.bed - 0.4, 0], surf: 'slick' })); // its head, under the deck
}
