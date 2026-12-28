// BACKYARD BURROW: Mole & Sons, purveyors of catnip ore. One cavern with everything in it, a trestle across it, and the bend where the vein runs along the wall.
import { clamp01, lerp, mod, smooth } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { orecart } from './burrow_folk.ts';
import { CARTS, CAVERN, CHUTE, LAKE, MOLE, NET, POST, SEAM, SHAFT, TRESTLE, VEIN } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';
import { bed, darkness, gallery, hall, mouth, skin, within } from './burrow_rock.ts';

const inCavern = [within(SEAM, 12, 14, 5), within(LAKE, 12, 14, 5), (x: number, y: number, z: number): boolean => x > 60 && Math.abs(z + 38) < 17 && y > -58 && y < (z < -48 ? -33 : -27), (x: number, y: number, z: number): boolean => Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r + SHAFT.rock + 1];
/** The slide and the collection lie right over its edge: up there the hall is narrower. */
const room = ([x, y, z]: V3): V3 => { const up = smooth(clamp01((y + 54) / 10)); return [Math.max(x, lerp(CAVERN.x0 - 4, -68, up * smooth(clamp01((z - 6) / 18)))), y, Math.min(z, lerp(CAVERN.z1 + 4, 89, up))]; };
/** Dark earth behind everything down here. Its lid lies just under the turf and has a hole wherever the lawn has one. */
export function depths(k: TrackKit, bottom = -141): void { const near = (L: Lane, x: number, z: number, deep: number): boolean => { const q = L.near(x, z); return q.d < 20 && q.y > deep; }; darkness(k, { x0: -168, x1: 206, z0: -96, z1: 190, y0: bottom, y1: -3.6 }, 'gloom', (x, z) => near(CHUTE, x, z, -18) || near(MOLE, x, z, -14) || Math.hypot(x - SHAFT.x, z - SHAFT.z) < 24); }
export function cavern(k: TrackKit): void {
  hall(k, CAVERN, { mat: 'rockface', rough: 7, cell: 10, below: 4, wall: 0.15, clip: room, open: (x, y, z) => inCavern.some((q) => q(x, y, z)) }); mouth(k, SEAM, 9, { mat: 'rockface', w: 12, h: 14, out: 27, below: 8 }); mouth(k, LAKE, 1, { mat: 'rockface', w: 12, h: 14, out: 14, face: -1, below: 8, back: 17 });
}
export function trestle(k: TrackKit): void { bed(k, TRESTLE, { mat: 'trestle', edge: 'beamwood', side: 'beamwood', thick: 1, curbH: 0.45 }); }
export function seam(k: TrackKit): void { bed(k, SEAM, { mat: 'orepath', edge: 'kerbstone', side: 'minefloor' }); gallery(k, SEAM, { mat: 'rockface', floor: 'minefloor', w: (s) => 12 + 2.5 * smooth(clamp01((s - 18) / 14)) * smooth(clamp01((136 - s) / 14)), h: (s) => 14 + 7 * smooth(clamp01((s - 18) / 14)) * smooth(clamp01((136 - s) / 14)), from: 9, to: SEAM.len }); }

/** Ore on its way out: carts nose to tail, all the way through the hall, in at one wall and out at the other. A floor that runs along with whoever is on it. */
export function oretrain(k: TrackKit): void {
  const { z, y, x0, n, gap, speed, l, w } = CARTS, L = n * gap; trainrail(k);
  for (let i = 0; i < n; i++) k.mover(`cart ${i}`, { motion: (t, p, q) => { p.set(x0 - mod(i * gap + speed * t, L), y, z); q.identity(); }, avoid: undefined, build: () => cart(k, l, w, i) });
}
/** Nobody leaves the train on the side of the rock. */
export function trainrail(k: TrackKit): void {
  const { y, z, w } = CARTS; k.box(120, 2.9, 0.6, { mat: 'beamwood', at: [11, y - 0.4, z - w / 2 - 1], surf: 'slick' }); k.deco(() => { for (let x = -46; x < 70; x += 14) k.box(1, 9, 1, { mat: 'beamwood', at: [x, y - 6, z - w / 2 - 1.6] }); });
}
/** One cart, its load level with y = 0, rolling along x. */
export function cart(k: TrackKit, l: number, w: number, look = 0): void { k.box(CARTS.gap, 0.8, w, { mat: '', only: 'collision', at: [0, -0.8, 0] }); orecart(k, l, w, look); }

/** Where the carts come from and where they go: a shed built against the rock at either end. Nobody rides through. */
export function sheds(k: TrackKit, ends: number[] = [1, -1]): void {
  const { y, z, w } = CARTS; for (const [x, f] of [[78, 1], [-90, -1]]) if (ends.includes(f)) k.group({ at: [x, y, z], rot: f * 90 }, () => { for (const s of [-1, 1]) k.box(1, 8.4, 14, { mat: 'beamwood', at: [s * (w / 2 + 1.2), -2.4, 0] }); k.prism(w + 5, 3, 15, { mat: 'trestle', at: [0, 6, 0] }); k.box(w + 1.6, 8, 0.4, { mat: 'gloom', at: [0, -2, 2.5] }); k.blocker(w + 2, 12, 2, { at: [0, 0, -5] }); });
}
/** Safety first, says Mole senior: whoever flies off the trestle towards the lake flies into the net. What one sees of it hangs in burrow_moles.ts. */
export function net(k: TrackKit): void {
  const { x0, x1, y, top } = CAVERN, H = NET.hole, wall = (a: number, b: number, c: number, d: number): void => { k.box(b - a, d - c, 0.6, { mat: '', only: 'collision', surf: 'kill', at: [(a + b) / 2, c, NET.z] }); }; wall(x0 - 6, x1 + 6, y, H.y0); wall(x0 - 6, H.x0, H.y0, top); wall(H.x1, x1 + 6, H.y0, top);
}
/** The way up to the hole in it. */
export function post(k: TrackKit): void {
  const { x, z, y0, top, w } = POST; k.road([[x + 34, 0], [x + 24, 0], [x + 12, 0], [x + 1, 0]].map(([a, u], i) => ({ p: [a, y0 + 0.4 - i * 0.12 + u, [-27, -24, -20, z][i]], w: [4, 4.5, 4.5, 4][i] })), { mat: 'trestle', side: 'beamwood', thick: 1 });
  k.box(1.6, top - y0 - 0.1, w, { mat: 'sisal', at: [x - 0.8, y0, z] }); k.road([[x - 0.4, z], [x - 12, z], [x - 22, z + 3], [x - 29, z + 11]].map(([a, b], i) => ({ p: [a, top, b], w: 4.6 + i * 0.5 })), { mat: 'trestle', side: 'beamwood', thick: 1 });
}
/** A vein one can run along. */
export function vein(k: TrackKit): void {
  const n = Math.round((VEIN.to - VEIN.from) / 3), rows = Array.from({ length: n + 1 }, (_, i): V3[] => { const s = VEIN.from + ((VEIN.to - VEIN.from) * i) / n, out = 4.6 * (1 - smooth(clamp01(Math.min((s - VEIN.from) / 24, (VEIN.to - s) / 17)))); return [VEIN.h, VEIN.h * 0.5, 0.2].map((h) => SEAM.off(s, VEIN.right + out, h)); }); k.add(skin(rows.map((r) => [...r].reverse())), { mat: 'veinwall' });
}
