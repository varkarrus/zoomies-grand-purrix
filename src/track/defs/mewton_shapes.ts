// Planet Mewton, part 8: the things. Everything here stands on y = 0, looks towards +z and is tinted white paint, so that a thousand of them cost a handful of materials.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CORAL, CREAM, CUKE, DEEP, LILAC, MINT, PLUM, ROSE, STEEL, SUN, WHITE } from './mewton_look.ts';

const TAU = Math.PI * 2, circle = (n: number, r: number, off = 0): [x: number, z: number, deg: number][] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + off; return [Math.sin(a) * r, Math.cos(a) * r, (a * 180) / Math.PI]; });

/** A pair of cat ears on top of something: everything here was built by somebody who admires cats. */
export function ears(k: TrackKit, x: number, y: number, s: number, tint: Hex, mat = 'paint'): void { for (const q of [-1, 1]) k.cone(0.55 * s, 1.1 * s, { mat, tint, at: [q * x, y, 0], rot: [0, 0, -q * 14], sides: 4 }); }

/** A saucer that is run on, landed on or flown under: its deck is at y = 0 and flat, `i` chooses its colours. */
export function saucer(k: TrackKit, r: number, i: number): void {
  const c = [CORAL, MINT, SUN, LILAC][i % 4]; k.cyl(r, 0.35, { mat: 'floor', at: [0, -0.35, 0], sides: 40 }); k.lathe([[0, -3.4], [r * 0.34, -3.3], [r * 0.5, -2.5], [r * 0.99, -0.9], [r + 0.35, -0.5], [r, -0.05]], { mat: 'gloss', tint: STEEL, sides: 40 });
  k.torus(r + 0.12, 0.3, { mat: 'glow', tint: c, at: [0, -0.45, 0], seg: 40, sides: 6, solid: false }); k.deco(() => { for (const [x, z] of circle(12, r * 0.78, 0.2)) k.ball(0.42, { mat: 'blink', tint: c, at: [x, -1.65, z], seg: 8 }); k.ball(r * 0.3, { mat: 'glow', tint: c, at: [0, -3, 0], seg: 16, squash: 0.45 }); });
}
/** The same with a lid on, a pilot under glass and legs to stand on. */
export function ship(k: TrackKit, r: number, tint: Hex, o: { legs?: boolean; pilot?: boolean } = {}): void {
  const y = o.legs ? r * 0.55 : 0; if (o.legs) k.cyl(r * 1.02, r * 0.8, { mat: '', only: 'collision', surf: 'slick', sides: 14 }); // one runs round a parked one, never under it
  k.lathe([[0, y - r * 0.2], [r * 0.4, y - r * 0.17], [r * 0.98, y - 0.02 * r], [r * 1.02, y + 0.04 * r], [r * 0.9, y + 0.1 * r], [r * 0.46, y + 0.27 * r], [r * 0.4, y + 0.27 * r]], { mat: 'gloss', tint, sides: 26, solid: false });
  k.deco(() => { k.ball(r * 0.42, { mat: 'glassy', at: [0, y + r * 0.26, 0], seg: 14 }); k.torus(r * 1.01, r * 0.035, { mat: 'glow', tint: MINT, at: [0, y + 0.015 * r, 0], seg: 26, sides: 5 }); for (const [x, z] of circle(8, r * 0.7, 0.2)) k.ball(r * 0.06, { mat: 'blink', tint: SUN, at: [x, y + r * 0.185, z], seg: 6 }); ears(k, r * 0.27, y + r * 0.58, r * 0.17, tint, 'gloss'); if (o.pilot !== false) k.group({ at: [0, y + r * 0.2, 0], scale: r * 0.085 }, () => alien(k, { pose: 'sit' })); });
  if (o.legs) for (const [x, z] of circle(3, r * 0.62)) { k.tube([[x * 0.8, y - r * 0.06, z * 0.8], [x * 1.25, 0, z * 1.25]], r * 0.035, { mat: 'gloss', tint: STEEL, sides: 6, solid: false }); k.cyl(r * 0.12, r * 0.05, { mat: 'gloss', tint: PLUM, solid: false, at: [x * 1.25, 0, z * 1.25], sides: 10 }); }
}

/** One of those who take notes: a mint pear with three eyes and two yellow feelers. 3.4 high. */
export function alien(k: TrackKit, o: { pose: 'notes' | 'cheer' | 'sit' | 'point'; tint?: Hex; coat?: boolean }): void {
  const c = o.tint ?? MINT; k.lathe([[0, 0], [0.95, 0.05], [1.12, 0.6], [0.98, 1.4], [0.86, 2.0], [0.92, 2.5], [0.72, 3.0], [0.3, 3.24], [0, 3.28]], { mat: 'paint', tint: c, sides: 12 });
  if (o.coat) k.lathe([[1.18, 0.1], [1.22, 0.65], [1.07, 1.4], [0.98, 1.7]], { mat: 'paint', tint: WHITE, sides: 12 });
  for (const [x, y, z, s] of [[-0.42, 2.42, 0.74, 0.3], [0.42, 2.42, 0.74, 0.3], [0, 2.86, 0.6, 0.28]] as const) { k.ball(s, { mat: 'paint', tint: WHITE, at: [x, y, z], seg: 8 }); k.ball(s * 0.55, { mat: 'paint', tint: '#1d1140', at: [x, y, z + s * 0.62], seg: 6 }); }
  k.ball(0.16, { mat: 'paint', tint: '#1f6a5a', at: [0, 1.98, 0.86], seg: 6, squash: o.pose === 'cheer' ? 1.3 : 0.5 });
  for (const q of [-1, 1]) { k.tube([[q * 0.3, 3.1, 0], [q * 0.5, 3.7, 0], [q * 0.85, 3.9, 0.1]], 0.06, { mat: 'paint', tint: c, sides: 4 }); k.ball(0.2, { mat: 'glow', tint: SUN, at: [q * 0.85, 3.95, 0.1], seg: 6 }); }
  const arm = (a: V3, b: V3, e: V3): void => { k.tube([a, b, e], 0.17, { mat: 'paint', tint: c, sides: 5 }); k.ball(0.27, { mat: 'paint', tint: c, at: e, seg: 6 }); };
  if (o.pose === 'cheer') { arm([-0.85, 1.6, 0], [-1.5, 2.1, 0.1], [-1.5, 3.1, 0.2]); arm([0.85, 1.6, 0], [1.5, 2.2, 0.1], [1.6, 3.2, 0.2]); }
  else if (o.pose === 'notes') { arm([-0.9, 1.5, 0], [-1.3, 1.1, 0.6], [-0.5, 1.2, 1.2]); arm([0.9, 1.5, 0], [1.3, 1.2, 0.7], [0.4, 1.5, 1.3]); k.box(1.1, 1.4, 0.1, { mat: 'paint', tint: CORAL, at: [-0.15, 0.75, 1.4], rot: [-24, 0, 0] }); k.box(0.92, 1.15, 0.06, { mat: 'paint', tint: WHITE, at: [-0.15, 0.85, 1.42], rot: [-24, 0, 0] }); }
  else if (o.pose === 'point') { arm([-0.9, 1.5, 0], [-1.3, 0.9, 0.2], [-1.0, 0.5, 0.5]); arm([0.9, 1.5, 0], [1.6, 1.8, 0.3], [2.4, 2.0, 0.7]); }
  else { arm([-0.9, 1.5, 0], [-1.1, 1.0, 0.7], [-0.4, 0.9, 1.1]); arm([0.9, 1.5, 0], [1.1, 1.0, 0.7], [0.4, 0.9, 1.1]); }
}
/** A cucumber, `l` long, lying along z with its middle in the origin. */
export function cuke(k: TrackKit, l: number, r: number): void {
  k.lathe([[0, 0], [r * 0.55, l * 0.03], [r * 0.92, l * 0.12], [r, l * 0.3], [r * 1.03, l * 0.6], [r * 0.9, l * 0.88], [r * 0.5, l * 0.97], [0, l]], { mat: 'paint', tint: CUKE, at: [0, 0, -l / 2], rot: [90, 0, 0], sides: 12 });
  k.deco(() => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; k.box(r * 0.18, r * 0.06, l * 0.62, { mat: 'paint', tint: '#b9f08a', at: [Math.sin(a) * r * 0.99, Math.cos(a) * r * 0.99, 0], rot: [0, 0, (-a * 180) / Math.PI] }); } k.cyl(r * 0.16, r * 0.4, { mat: 'paint', tint: '#2f7a3f', at: [0, 0, l / 2 - 0.05], rot: [90, 0, 0], sides: 6 }); });
}
/** A crystal: six sides and a point. */
const shard = (k: TrackKit, r: number, h: number, tint: Hex, at: V3, rot: V3): void => { k.group({ at, rot }, () => { k.cyl(r * 0.8, h * 0.72, { r2: r, mat: 'crystal', tint, sides: 6, flat: true }); k.cyl(r, h * 0.28, { r2: 0.02, mat: 'crystal', tint, at: [0, h * 0.72, 0], sides: 6, flat: true }); }); };

/** Everything that stands around many times. Call once, then k.place(name). */
export function props(k: TrackKit): void {
  // a lamp with ears that bends over the road; its foot is outside
  k.prop('lamp', () => { k.cyl(0.9, 0.5, { mat: 'gloss', tint: PLUM, sides: 8 }); k.tube([[0, 0.3, 0], [0.4, 4.5, 0], [0.1, 7.6, 0], [-1.7, 9.2, 0]], (x) => 0.34 - 0.14 * x, { mat: 'gloss', tint: LILAC, sides: 6 }); k.deco(() => { k.cyl(0.5, 1.0, { r2: 1.25, mat: 'gloss', tint: PLUM, at: [-2.1, 8.4, 0], sides: 10 }); k.ball(1.12, { mat: 'glow', tint: '#b8ffe2', at: [-2.1, 8.3, 0], seg: 10 }); k.cyl(1.25, 0.3, { r2: 0.3, mat: 'gloss', tint: PLUM, at: [-2.1, 9.4, 0], sides: 10 }); k.group({ at: [-2.1, 9.3, 0], rot: 90 }, () => ears(k, 0.75, 0, 1, PLUM)); }); });
  k.prop('rock0', () => { k.ball(1, { mat: 'bank', seg: 7, squash: 0.8, at: [0, 0.4, 0] }); }); k.prop('rock1', () => { k.cyl(1.1, 2.6, { r2: 0.5, mat: 'bank', sides: 6, flat: true }); k.ball(0.7, { mat: 'bank', at: [0.9, 0.3, 0.4], seg: 6 }); });
  // a stone arch and a needle, the size of the landscape
  k.prop('needle', () => { k.lathe([[2.6, 0], [2.0, 2], [1.2, 5], [1.5, 7], [2.2, 8.4], [2.6, 9.4], [1.8, 10.6], [0, 11]], { mat: 'bank', sides: 9 }); });
  k.prop('curl', () => { for (const [a, h, r] of [[0, 4.6, 0.26], [2.2, 3.2, 0.2], [4.1, 2.4, 0.18]] as const) { const x = Math.sin(a), z = Math.cos(a); k.deco(() => { k.tube([[x * 0.3, 0, z * 0.3], [x * 0.9, h * 0.5, z * 0.9], [x * 0.5, h, z * 0.5], [x * 1.3, h * 1.12, z * 1.3], [x * 1.6, h * 0.86, z * 1.6], [x * 1.1, h * 0.78, z * 1.1]], (t) => r * (1 - 0.6 * t), { mat: 'leaf', tint: PLUM, sides: 5 }); k.ball(r * 1.7, { mat: 'glow', tint: ROSE, at: [x * 1.05, h * 0.78, z * 1.05], seg: 6 }); }); } });
  k.prop('puff', () => { k.deco(() => { k.cyl(0.18, 2.6, { r2: 0.12, mat: 'leaf', tint: '#ffd6b0', sides: 5 }); k.ball(1.0, { mat: 'leaf', tint: WHITE, at: [0, 3.2, 0], seg: 8 }); for (const [x, z] of circle(3, 0.9)) k.ball(0.5, { mat: 'leaf', tint: WHITE, at: [x, 3.0 + x * 0.3, z], seg: 6 }); }); });
  k.prop('mushroom', () => { k.lathe([[0.55, 0], [0.4, 1.2], [0.36, 2.4], [0.5, 3.0]], { mat: 'glow', tint: '#cfc6ff', sides: 8 }); k.lathe([[0.4, 2.7], [2.1, 2.5], [2.3, 2.75], [2.0, 3.6], [1.2, 4.3], [0, 4.55]], { mat: 'crystal', tint: WHITE, sides: 12 }); });
  k.prop('crystals', () => { shard(k, 0.8, 5.2, WHITE, [0, -0.3, 0], [0, 0, 6]); shard(k, 0.6, 3.6, WHITE, [0.9, -0.3, 0.4], [14, 30, -24]); shard(k, 0.5, 2.7, WHITE, [-0.9, -0.3, 0.3], [18, 0, 32]); shard(k, 0.42, 2.0, WHITE, [0.1, -0.3, 1.0], [36, 0, 4]); });
  k.prop('notes', () => k.deco(() => alien(k, { pose: 'notes', coat: true })), { shadow: true }); k.prop('cheer', () => k.deco(() => alien(k, { pose: 'cheer' }))); k.prop('point', () => k.deco(() => alien(k, { pose: 'point', coat: true })));
  k.prop('ship', () => ship(k, 6.5, WHITE, { legs: true })); k.prop('cuke', () => { k.group({ at: [0, 1.5, 0] }, () => cuke(k, 9, 1.5)); });
  // furniture of the Department
  k.prop('rack', () => { k.box(3.4, 6.4, 2, { mat: 'gloss', tint: WHITE, round: 0.2 }); k.deco(() => { k.box(2.7, 1.7, 0.1, { mat: 'glow', tint: '#2a6a7a', at: [0, 3.9, 1.0] }); for (let i = 0; i < 6; i++) k.ball(0.2, { mat: 'blink', tint: [CORAL, MINT, SUN][i % 3], at: [-1.05 + (i % 3) * 0.5, 3.1 - Math.floor(i / 3) * 0.6, 1.02], seg: 6 }); k.box(2.7, 0.9, 0.1, { mat: 'paint', tint: STEEL, at: [0, 0.7, 1.0] }); k.box(1.1, 0.5, 0.1, { mat: 'glow', tint: ROSE, at: [0.75, 2.5, 1.0] }); ears(k, 1.1, 6.3, 1, WHITE); }); });
  k.prop('jarcat', () => { k.cyl(1.7, 0.6, { mat: 'gloss', tint: STEEL, sides: 14 }); k.cyl(1.7, 0.6, { mat: 'gloss', tint: STEEL, at: [0, 5.2, 0], sides: 14 }); k.cyl(1.5, 4.8, { mat: 'glassy', at: [0, 0.5, 0], sides: 14 }); k.deco(() => { k.ball(1.05, { mat: 'glow', tint: LILAC, at: [0, 2.6, 0], seg: 10 }); k.ball(0.6, { mat: 'glow', tint: ROSE, at: [0.3, 4.2, 0.1], seg: 8 }); k.ball(0.35, { mat: 'glow', tint: SUN, at: [-0.4, 1.3, 0.2], seg: 8 }); }); });
  k.prop('litterbox', () => { k.box(4.6, 1.3, 3.4, { mat: 'gloss', tint: LILAC, round: 0.3 }); k.deco(() => k.box(4, 0.1, 2.8, { mat: 'litter', at: [0, 1.28, 0] })); });
}
/** A gate over the road: two posts and a beam, everything outside |x| < w. */
export function gate(k: TrackKit, w: number, h: number, tint: Hex, o: { glow?: Hex; ears?: boolean } = {}): void {
  k.tube([[-w, 0, 0], [-w, h * 0.7, 0], [-w * 0.8, h, 0], [0, h + 1.2, 0], [w * 0.8, h, 0], [w, h * 0.7, 0], [w, 0, 0]], 0.75, { mat: 'gloss', tint, sides: 8, step: 1.6 }); k.deco(() => { k.tube([[-w + 0.9, 0, 0], [-w + 0.9, h * 0.68, 0], [-w * 0.77, h - 0.9, 0], [0, h + 0.2, 0], [w * 0.77, h - 0.9, 0], [w - 0.9, h * 0.68, 0], [w - 0.9, 0, 0]], 0.22, { mat: 'glow', tint: o.glow ?? MINT, sides: 5, step: 2 }); if (o.ears) ears(k, w * 0.5, h + 1.2, 2.6, tint, 'gloss'); });
}
/** A flat outline standing up: x to the right as one reads it, `d` thick. */
export const cutout = (k: TrackKit, pts: [number, number][], d: number, mat: string, tint: Hex): void => { k.add(G.extrude(pts, d), { mat, tint, solid: false }); };
export { circle, CREAM, DEEP, shard };
