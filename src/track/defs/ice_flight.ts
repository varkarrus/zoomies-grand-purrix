// PURRMAFROST: what comes after the cherry, this way round and the other. It turns whoever lands on it, doughnuts show the way, and the wind keeps cats in the middle of them.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, shine, sorbet } from './ice_look.ts';
import type { Stop } from './ice_plan.ts';

const RAD = Math.PI / 180, HUES: Hex[] = [C.rasp, C.mint, C.mango];
/** A straight stretch of a flight seen from above, and how high the air there is worth something: from x, z, to x, z, lowest, highest. */
export interface Leg { a: [number, number]; b: [number, number]; lo: number; hi: number }
type When = (t: number, c: MotionContext) => boolean;
/** 1 at 150 cc, 0.75 at 50, 1.22 at 200. */
export const pace = (c: MotionContext): number => c.pace ?? 1;

/** Where paws touch the ball `c` (radius 5) they set off along `path`, from whatever side they came: in `secs` seconds between 150 and 200 cc, and the slower the class, the longer it takes. The ball bounces as well: that is the sound of it. Boxes in steps, so that nobody is taken before he has landed. */
export function spring(k: TrackKit, c: V3, path: V3[], secs: number): void {
  for (const [w, top] of [[1.7, 5.35], [3, 4.95], [4.2, 4.2], [5.3, 3]]) k.zone('cannon', [c[0], c[1] + top / 2 + 0.4, c[2]], [w * 2, top - 0.8, w * 2], { path, power: (q) => secs * (1.15 / pace(q)) ** 1.2 });
}

/** Doughnuts to glide through: middle, and how far they lean down the way one flies. Icing towards whoever comes. */
export function doughnuts(k: TrackKit, at: [number, number, number, number][], yaw: number, r = 7): void {
  for (const [n, hue] of HUES.entries()) k.prop(`doughnut${n}`, () => {
    k.torus(r, 1, { mat: 'wafer', rot: [90, 0, 0], seg: 28, sides: 8 }); k.torus(r, 1.02, sorbet(hue, [0, 0, -0.34], { rot: [90, 0, 0], seg: 28, sides: 8, id: 0.44 }));
    for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r + 0.62 * Math.sin(i * 1.7); k.box(0.2, 0.62, 0.2, shine([C.white, C.lemon, C.cherry, '#6fb8ff'][i % 4], [Math.sin(a) * q, Math.cos(a) * q, -1.32], { rot: [0, 0, i * 77], id: 0.6 })); }
  }, { shadow: false });
  at.forEach(([x, y, z, lean], i) => k.place(`doughnut${i % 3}`, { at: [x, y, z], rot: [lean, yaw, 0], solid: false }));
}

/** How hard the wind blows: [from this pace on, so much more]. */
export type Force = [number, number][];
/** The wind along a flight: `push` forwards, from both sides towards the middle, and with `down` to the ground (a glide shrugs off anything weaker than about -90). */
export function draught(k: TrackKit, legs: (Leg & { push: Force; down?: Force })[], o: { wide?: number; side?: number; when?: When } = {}): void {
  const W = o.wide ?? 26, S = o.side ?? 16; for (const { a, b, lo, hi, push, down } of legs) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), f = [dx / l, dz / l], rot = Math.atan2(dx, dz) / RAD, blow = (side: number, w: number, dir: V3, from = 0): void => { k.zone('wind', [(a[0] + b[0]) / 2 + f[1] * side, (lo + hi) / 2, (a[1] + b[1]) / 2 - f[0] * side], [w, hi - lo, l], { rot, dir, when: from ? (t, c) => pace(c) >= from && (!o.when || o.when(t, c)) : o.when }); };
    for (const [from, x] of push) blow(0, W, [f[0] * x, 0, f[1] * x], from); for (const [from, x] of down ?? []) blow(0, W, [0, x, 0], from); if (S) for (const q of [-1, 1]) blow(q * (W / 4 + 0.75), W / 2 - 1.5, [-q * f[1] * S, 0, q * f[0] * S]);
  }
}

/** Melted ice cream in a gutter of cream, below the flight: soft to land in, and it leads back to the road. Its sides rise out of nothing and are gone before the end. `deep` = paws sink in a little, which costs a little; `skirt` = how far the sides reach down at the top: nobody may get under it. */
export function gutter(k: TrackKit, stops: Stop[], tint: Hex, o: { deep?: boolean; skirt?: number } = {}): void {
  const L = k.curve(stops).length, u = (s: number): number => Math.max(0.02, Math.min(1, (L - 4 - s) / 20)) * (0.35 + 0.65 * Math.min(1, s / 12));
  k.sweep(stops, (f) => { const q = u(f.s); return [[-f.w - 2, 2.3 * q], [-f.w - 0.4, 0.8 * q], [-f.w + 1.6, 0], [f.w - 1.6, 0], [f.w + 0.4, 0.8 * q], [f.w + 2, 2.3 * q]]; }, { mat: 'sorbet', tint, smooth: true, ...(o.deep ? { surf: 'soft' as const } : {}) });
  for (const q of [-1, 1]) k.sweep(stops, (f) => { const h = u(f.s), v = Math.max(0.2, Math.min(1, (L - f.s) / 24)) /* and slim where it meets the road */, r: [number, number][] = [[f.w + 1, 0.9 * h], [f.w + 1 + 0.9 * v, 2.5 * h], [f.w + 1 + 1.9 * v, 2.95 * h], [f.w + 1 + 3.2 * v, 2.2 * h], [f.w + 1 + 4.2 * v, -1.4], [f.w + 1 + 5.4 * v, -7 - ((o.skirt ?? 7) - 7) * Math.max(0, 1 - f.s / 110)]]; return q > 0 ? r : r.map(([x, y]): [number, number] => [-x, y]).reverse(); }, { mat: 'cream', smooth: true });
}
/** The sign beside it. */
export function soft(k: TrackKit, at: V3, yaw: number, text: string): void { k.sign({ at, rot: yaw, size: [10.5, 5], text, fg: C.ink, bg: C.mint, border: C.cream, font: 'hand' }); k.box(0.6, 12.2, 0.6, flat(C.stick, [at[0] - 0.45 * Math.sin(yaw * RAD), at[1] - 11.2, at[2] - 0.45 * Math.cos(yaw * RAD)])); }
