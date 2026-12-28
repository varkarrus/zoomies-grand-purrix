// PURRMAFROST, the lie of the land: snow with holes in it, the sea, the lake, and the cavern below.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as P from './ice_plan.ts';

/** Terrain that leaves out the cells where `hole` says so; `down` = a ceiling. */
export function field(k: TrackKit, b: [number, number, number, number], res: number, fn: (x: number, z: number) => number, o: Prim & { hole?: (x: number, y: number, z: number) => boolean; down?: boolean }): void {
  const [x0, z0, x1, z1] = b, nx = Math.round((x1 - x0) / res), nz = Math.round((z1 - z0) / res), s = G.shape(), e = 0.4, out: boolean[] = [], sign = o.down ? -1 : 1;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, y = fn(x, z), a = fn(x - e, z) - fn(x + e, z), c = fn(x, z - e) - fn(x, z + e), l = Math.hypot(a, 2 * e, c) * sign; G.vert(s, x, y, z, a / l, (2 * e) / l, c / l, x, z); out.push(!!o.hole?.(x, y, z)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; if (out[a] || out[a + 1] || out[c] || out[c + 1]) continue; if (o.down) s.i.push(a, c + 1, c, a, a + 1, c + 1); else s.i.push(a, c, c + 1, a, c + 1, a + 1); }
  k.add(s, { world: true, ...o });
}
/** Inside the submarine there is no snow and no rock. */
const boat = (x: number, y: number, z: number): boolean => { const [d, u] = P.inSub(x, y, z); return d < P.SUB.hull - 2.6 && u > -6 && u < P.SUB.l + 6; };
const shaft = (x: number, _y: number, z: number): boolean => Math.hypot(x - P.CHIMNEY.x, z - P.CHIMNEY.z) < P.CHIMNEY.r - 0.5;

/** The snow as its three grids see it: along the seams everybody uses the straight lines of the coarsest one, or slits open between them. */
export const seam = (x: number, z: number): number => {
  const mix = (a: number, b: number, u: number): number => (u === 0 ? a : a + (b - a) * u), over = (qx: number, qz: number): number => { const a = Math.floor(qx / 10 + 1e-6) * 10, u = (qx - a) / 10; return mix(P.snow(a, qz), P.snow(a + 10, qz), u < 1e-6 ? 0 : u); }, on = (a: number, b: number): boolean => Math.abs(a - b) < 0.01;
  if (on(z, -78) || on(z, 102)) return over(x, z); if (!on(x, -255) && !on(x, 345)) return P.snow(x, z);
  const c = -78 + Math.floor((z + 78) / 5 + 1e-6) * 5, at = (q: number): number => (on(q, -78) || on(q, 102) ? over(x, q) : P.snow(x, q)), u = (z - c) / 5; return u < 1e-6 ? at(c) : mix(at(c), at(c + 5), u);
};

/** `also` = whatever else must not have snow in it. */
export function land(k: TrackKit, also?: (x: number, y: number, z: number) => boolean): void {
  const hole = (x: number, y: number, z: number): boolean => boat(x, y, z) || shaft(x, y, z) || !!also?.(x, y, z); const [x0, x1, z0, z1] = [-330, 420, -180, 200];
  // fine where one looks closely, coarse out at sea
  field(k, [-255, -78, 345, 102], 4, seam, { mat: 'snow', id: 0.4, hole }); for (const b of [[x0, z0, x1, -78], [x0, 102, x1, z1], [x0, -78, -255, 102], [345, -78, x1, 102]] as [number, number, number, number][]) field(k, b, b[1] === -78 ? 5 : 10, seam, { mat: 'snow', id: 0.4 });
  // the sea goes round what lies below its level: the submarine and the chimney
  for (const [a, b, c, d] of [[-1500, -1500, 1500, -70], [-1500, 75, 1500, 1500], [-1500, -70, -240, 75], [305, -70, 1500, 75]]) k.quad([a, -5, d], [c, -5, d], [c, -5, b], [a, -5, b], { mat: 'sea', id: 0.3 });
  k.cyl(P.POOL.r + 9, 0.4, { mat: 'melt', at: [P.POOL.x, P.Y.pool - 0.4, P.POOL.z], sides: 48 });
}

export function cavern(k: TrackKit, also?: (x: number, y: number, z: number) => boolean): void {
  const b: [number, number, number, number] = [-250, -84, 142, 88]; field(k, b, 4, P.floor, { mat: 'cliff', hole: (x, y, z) => boat(x, y, z) || y > P.roof(x, z) + 14 || !!also?.(x, y, z) }); field(k, b, 7, P.roof, { mat: 'roof', down: true, hole: (x, y, z) => boat(x, y, z) || shaft(x, y, z) || !!also?.(x, y, z) });
}

/** A piece of road: the same edge in the same paint everywhere, so that it reads at full speed. */
export function lane(k: TrackKit, stops: P.Stop[], o: { mat: string; tint?: Hex; curb?: string; curbTint?: Hex; thick?: number; side?: string; curbH?: number; curbW?: number }): void {
  k.road(stops, { mat: o.mat, tint: o.tint, surf: o.mat === 'ice' ? undefined : 'road', thick: o.thick ?? 1, side: o.side, curb: o.curb, curbH: o.curbH ?? 0.4, curbW: o.curbW ?? 0.9 });
}
/** A low rounded kerb along one side (1 = right) of a road, sloped so that nobody stops at it. */
export function kerb(k: TrackKit, stops: P.Stop[], o: { side: 1 | -1; mat: string; tint?: Hex; from?: number; to?: number; h?: number; w?: number; /** over how many units it dwindles towards `to`, and grows from `from`: it is hollow, and an open end that stands higher than its road is a door */ taper?: number; rise?: number }): void {
  const F = k.curve(stops).frames.filter((f) => f.s >= (o.from ?? 0) && f.s <= (o.to ?? 1e9)), H = o.h ?? 0.75, W = o.w ?? 1.9, q = o.side; const row = (f: G.Frame): [number, number][] => { const u = Math.min(1, Math.max(0.05, Math.min(o.taper ? ((o.to ?? 1e9) - f.s) / o.taper : 1, o.rise ? (f.s - (o.from ?? 0)) / o.rise : 1))), h = H * u, w = W * u, r: [number, number][] = [[q * (f.w - 0.5), 0.02], [q * (f.w + w * 0.3), h], [q * (f.w + w * 0.75), h], [q * (f.w + w), -0.3], [q * (f.w + w), -1]]; return q > 0 ? r : r.reverse(); };
  k.add(G.sweep(F, row, { smooth: true }), { mat: o.mat, tint: o.tint, surf: 'road' });
}
/** A boost pad that lies flat on a road, `s` units along it, however that leans. */
export function pad(k: TrackKit, stops: P.Stop[], s: number, o: { w?: number; l?: number; power?: number; side?: number } = {}): void {
  const f = k.curve(stops).at(s), x = o.side ?? 0, up = 0.05, D = 180 / Math.PI; k.boostPad([f.pos.x + f.right.x * x + f.up.x * up, f.pos.y + f.right.y * x + f.up.y * up, f.pos.z + f.right.z * x + f.up.z * up], [-Math.asin(f.tan.y) * D, Math.atan2(f.tan.x, f.tan.z) * D, -Math.asin(f.right.y) * D], o);
}
export const at = (x: number, z: number, up = 0): V3 => [x, P.snow(x, z) + up, z];

/** Spires of ice along the foot of the cavern's walls, and longer ones that hang from its roof. */
export function crystals(k: TrackKit, keep: (x: number, z: number) => boolean = () => true): void {
  k.prop('spire', () => { for (const [x, z, r, h, a, b] of [[0, 0, 1.5, 9, 0, 0], [1.7, 0.6, 1, 6, 0, -16], [-1.5, 0.8, 1.1, 6.6, 8, 14], [0.4, -1.7, 0.8, 4.4, -18, -4]]) k.cyl(r, h, { mat: 'crystal', at: [x, -0.6, z], rot: [a, 0, b], r2: r * 0.62, sides: 6, flat: true, id: 0.74 }); });
  k.prop('icicle', () => { k.cyl(1.2, 9, { mat: 'crystal', rot: [180, 0, 0], r2: 0.12, sides: 6, flat: true, id: 0.75 }); k.cyl(0.8, 5.6, { mat: 'crystal', at: [1.5, 0, 0.5], rot: [180, 0, 0], r2: 0.1, sides: 6, flat: true, id: 0.75 }); });
  const r = k.rng, [x0, z0, x1, z1] = [-236, -78, 128, 84]; let n = 0; const tints: Hex[] = ['#8fe6ff', '#b8f2ff', '#7cc4ff', '#a8b8ff'];
  for (let i = 0; i < 4000 && n < 74; i++) { const x = r.range(x0, x1), z = r.range(z0, z1), y = P.floor(x, z), up = P.wallAt(x, z); if (up < 1.4 || up > 6 || P.roof(x, z) - y < 16) continue; if (Math.hypot(x - P.HIM.x, z - P.HIM.z) < 18 || !keep(x, z)) continue; n++; k.place('spire', { at: [x, y - 0.5, z], rot: [r.range(-9, 9), r.range(0, 360), r.range(-9, 9)], scale: r.range(0.55, 1.35), tint: r.pick(tints), solid: false }); }
  for (let i = 0, m = 0; i < 1500 && m < 70; i++) { const x = r.range(x0, x1), z = r.range(z0, z1), y = P.roof(x, z), d = y - P.floor(x, z); if (d < 26 || P.inSub(x, y, z)[0] < P.SUB.hull + 5 || Math.hypot(x - P.CHIMNEY.x, z - P.CHIMNEY.z) < P.CHIMNEY.r + 3 || Math.hypot(x - P.HIM.wall - 14, z - P.Z) < 24 || !keep(x, z)) continue; m++; k.place('icicle', { at: [x, y + 1, z], rot: r.range(0, 360), scale: r.range(0.6, 1.7), tint: r.pick(tints), solid: false }); }
}
