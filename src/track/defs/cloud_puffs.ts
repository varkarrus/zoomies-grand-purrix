// What the sky of Cloud Nine Lives is made of: heaps of cloud, roads across them, and the small ones that drift by.
import type { V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as G from '../geo.ts';
import type { Prim, Road, TrackKit } from '../kit.ts';
import type { Step } from './cloud_plan.ts';

/** One lump of a cloud: middle and radius. */
export type Puff = [x: number, y: number, z: number, r: number];

/**
 * A heap of lumps with one skin. Whatever lies inside another lump is left out, the light runs smoothly from one lump to the next (`soft` = over how many units), and below `floor` a
 * cloud is flat, as the good ones are. `fine` = how long a side of a triangle may be, in shares of the radius.
 */
export function cumulus(puffs: readonly Puff[], o: { floor?: number; flat?: number; soft?: number; fine?: number } = {}): G.Shape {
  const s = G.shape(), soft = o.soft ?? 0.9, floor = o.floor ?? -1e9, flat = o.flat ?? 0.28;
  puffs.forEach(([x, y, z, r], me) => {
    const fine = o.fine ?? Math.max(0.17, Math.min(0.34, 0.62 / Math.sqrt(r))); // big ones are seen from afar, against the sky: they get the rounder outline
    const near = puffs.map((q, i) => [q, i] as const).filter(([q, i]) => i !== me && Math.hypot(q[0] - x, q[1] - y, q[2] - z) < q[3] + r), rows = Math.max(5, Math.round(Math.PI / fine / 1.15)), cols = Math.max(8, Math.round((2 * Math.PI) / fine / 1.15)), idx: number[] = [], inside: boolean[] = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const a = (i / rows) * Math.PI, b = (j / cols) * Math.PI * 2, d: V3 = [Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)], p: V3 = [x + d[0] * r, y + d[1] * r, z + d[2] * r]; let nx = d[0], ny = d[1], nz = d[2], hid = false;
      for (const [q] of near) { const ex = p[0] - q[0], ey = p[1] - q[1], ez = p[2] - q[2], l = Math.hypot(ex, ey, ez), out = l - q[3]; if (out < -0.02 * q[3]) hid = true; const w = Math.exp(-Math.max(0, out) / soft); nx += (ex / l) * w; ny += (ey / l) * w; nz += (ez / l) * w; }
      if (p[1] < floor) { const k = Math.min(1, (floor - p[1]) / (r * 0.5)); p[1] = floor - (floor - p[1]) * flat; ny -= k; }
      const n = Math.hypot(nx, ny, nz) || 1; idx.push(G.vert(s, p[0], p[1], p[2], nx / n, ny / n, nz / n, p[0], p[2])); inside.push(hid);
    }
    const w = cols + 1; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; if (i > 0 && !(inside[a] && inside[c] && inside[b])) s.i.push(idx[a], idx[c], idx[b]); if (i < rows - 1 && !(inside[b] && inside[c] && inside[d])) s.i.push(idx[b], idx[c], idx[d]); }
  });
  return s;
}

/** Lumps along both edges of a road and below it: a road one could fall asleep on. `lift` = how far the lumps look over the edge, `size` = of a middling one: every fourth is a big one, and small ones sit on their shoulders. */
export function hem(steps: readonly { pos: { x: number; y: number; z: number }; right: { x: number; y: number; z: number }; w: number }[], rng: Rng, o: { size?: number; lift?: number; every?: number; skip?: (i: number, side: number) => boolean } = {}): Puff[] {
  const out: Puff[] = [], size = o.size ?? 3, every = o.every ?? 4.2, lift = o.lift ?? 0.7; let next = 0, run = 0, n = 0;
  steps.forEach((f, i) => {
    if (i) run += Math.hypot(f.pos.x - steps[i - 1].pos.x, f.pos.z - steps[i - 1].pos.z); if (run < next) return; next = run + every * rng.range(0.7, 1.2); n++;
    const put = (x: number, y: number, r: number): void => { out.push([f.pos.x + f.right.x * x, f.pos.y + f.right.y * x + y, f.pos.z + f.right.z * x, r]); };
    for (const q of [-1, 1]) {
      if (o.skip?.(i, q)) continue; const big = (n + (q > 0 ? 2 : 0)) % 4 === 0, r = size * (big ? rng.range(1.35, 1.75) : rng.range(0.6, 1.05)), x = f.w + r * rng.range(0.62, 0.8); put(q * x, lift - r * (big ? 0.72 : 0.9) + rng.range(-0.2, 0.3), r);
      if (big) { put(q * (x + r * 0.55), lift - r * 0.1, r * rng.range(0.34, 0.5)); put(q * (x + r * 0.7), -r * 1.3, r * rng.range(0.6, 0.8)); } else if (rng.next() < 0.6) put(q * (x + r * 0.7), -r * rng.range(0.9, 1.7), r * rng.range(0.6, 1.1));
    }
    if (n % 2 && i > 3 && i < steps.length - 4) { const r = f.w * rng.range(0.6, 0.95); put(rng.range(-0.3, 0.3) * f.w, -1.1 - r, r); }
  });
  return out;
}

/** The road itself: a ribbon whose pattern knows where its edges are (u = -1 .. 1 across, v = units along). `under` = what its sides and its belly are made of. */
export function lane(k: TrackKit, steps: readonly (Pick<Step, 'x' | 'y' | 'z' | 'w'> & { bank?: number })[], o: Prim & { step?: number; thick?: number; under?: string }): Road {
  const pts = steps.map((q) => ({ p: [q.x, q.y, q.z] as V3, w: q.w, bank: q.bank ?? 0 })), path = k.curve(pts, { step: o.step ?? 2 }), F = path.frames, s = G.shape(), n = 6;
  F.forEach((f, i) => { for (let j = 0; j <= n; j++) { const u = (j / n) * 2 - 1, y = -0.28 * u * u; G.vert(s, f.pos.x + f.right.x * u * f.w + f.up.x * y, f.pos.y + f.right.y * u * f.w + f.up.y * y, f.pos.z + f.right.z * u * f.w + f.up.z * y, f.up.x, f.up.y, f.up.z, u, f.s); if (i && j) { const a = (i - 1) * (n + 1) + j - 1, b = i * (n + 1) + j - 1; s.i.push(a, a + 1, b + 1, a, b + 1, b); } } });
  k.add(s, o); const th = o.thick ?? 1; if (th > 0) k.add(G.sweep(F, (f) => [[f.w, -0.28], [f.w, -0.28 - th], [-f.w, -0.28 - th], [-f.w, -0.28]], { caps: true }), { mat: o.under ?? 'cloud', surf: 'road', id: o.id });
  return path;
}

/** A road of cloud, ready to run on: the lane and the lumps that carry it. */
export function cloudRoad(k: TrackKit, steps: readonly (Pick<Step, 'x' | 'y' | 'z' | 'w'> & { bank?: number })[], o: { dark?: boolean; size?: number; lift?: number; every?: number; fine?: number; skip?: (i: number, side: number) => boolean } = {}): Road {
  const path = lane(k, steps, { mat: o.dark ? 'stormlane' : 'lane' }); k.add(cumulus(hem(path.frames, k.rng, o), { fine: o.fine }), { mat: o.dark ? 'storm' : 'cloud', solid: false }); return path;
}

/** A curtain of rope on an edge that has to be leapt at, `w` wide and `h` deep, its upper hem at `at`, facing `rot`: whoever leaps too short gets hold of it and claws up. */
export function curtain(k: TrackKit, w: number, h: number, at: V3, rot = 0, tint = '#ffb3c8'): void {
  k.box(w, h, 0.5, { mat: 'rope', tint, at: [at[0], at[1] - h, at[2]], rot }); k.group({ at, rot }, () => { for (let i = 0, n = Math.max(3, Math.round(w / 1.6)); i <= n; i++) k.ball(0.42, { mat: 'rope', tint, at: [(i / n - 0.5) * w, -h - 0.1, 0], solid: false, seg: 8 }); });
}

// ------------------------------------------------------------------------------------------------- heaps and shapes

/** A fair-weather cloud, flat below: one big lump in the middle and smaller ones towards the ends. `l`, `h`, `w` = how long, high and wide. */
export function heap(rng: Rng, l: number, h: number, w: number, n = 9): Puff[] {
  const out: Puff[] = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, k = 1 - Math.abs(u) ** 1.6, r = h * (0.24 + 0.3 * k) * rng.range(0.8, 1.2); out.push([u * l / 2, r * 0.7 + k * h * 0.28 * rng.next(), rng.range(-0.5, 0.5) * (w - r) * k, r]); if (k > 0.45) out.push([u * l / 2 + rng.range(-2, 2) * h * 0.1, h * (0.45 + 0.34 * k), rng.range(-0.25, 0.25) * w, r * rng.range(0.5, 0.8)]); }
  return out;
}
/** Clouds that look like something, if one squints: lumps in a plane (x to the right, y up), about 30 units long. */
export const LIKE: Record<'fish' | 'mouse' | 'cat' | 'yarn', Puff[]> = {
  fish: [[0, 0, 0, 7], [6.5, 0.4, 0, 6], [11.5, 0.6, 0, 4], [-6.5, 0, 0, 5.2], [-11, 0, 0, 3], [-14.6, 3.4, 0, 3], [-17, 6, 0, 2.4], [-14.6, -3.4, 0, 3], [-17, -6, 0, 2.4], [0.5, 7, 0, 3], [-3, 6.4, 0, 2.6], [2, -6.6, 0, 2.6]],
  mouse: [[0, 0, 0, 7.5], [-6, -1, 0, 6.4], [7, -1.4, 0, 5], [11.6, -2.6, 0, 3], [14, -3, 0, 1.6], [3.4, 7.4, 1.5, 3.8], [6, 6.6, -2, 3.2], [-12, -4, 0, 2.2], [-15, -3.4, 0, 1.6], [-17.6, -1.6, 0, 1.4], [-19.4, 0.8, 0, 1.3], [-20, 3.4, 0, 1.2]],
  cat: [[0, 0, 0, 9], [-6, -2, 0, 6.4], [6, -2, 0, 6.4], [-6.6, 7, 0, 3.6], [-7.6, 10.6, 0, 2], [6.6, 7, 0, 3.6], [7.6, 10.6, 0, 2], [0, -5.4, 0, 6]],
  yarn: [[0, 0, 0, 8.5], [8.5, -7, 0, 1.6], [11.4, -7.6, 0, 1.4], [14, -6.4, 0, 1.3], [16.4, -7.2, 0, 1.2], [19, -8.2, 0, 1.1]],
};
export const scaled = (p: readonly Puff[], by: number, at: V3 = [0, 0, 0]): Puff[] => p.map(([x, y, z, r]) => [at[0] + x * by, at[1] + y * by, at[2] + z * by, r * by]);
