// TUMBLE DRY, the new road: the overflow of the wash-house, the storm drain under the town where every lost sock ends up, and the sea road that brings one home.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { AXIS, FOUNTAIN, fountain } from './washday_low.ts';
import { DRAIN, FLUME, SEA_C, SEA_R, firstBend, flume, seaAt, seaBend } from './washday_back_plan.ts';
import { RAD, ROAD, block, line, wallAlong, type XZ } from './washday_town.ts';

/** The square by the sea, as in summer, only that the sea wall has a gap in the east: that is where one comes home. */
export function square(k: TrackKit): RouteNode[] {
  block(k, [-46, 160], [-52, 8], [-50, 0], { top: 'paving' });
  k.road([{ p: [104, 0.05, -34], w: 9 }, ...line([84, 0.06, -34.1], [FOUNTAIN[0], 0.06, -34.3], 9, 4), ...firstBend(9).slice(1), { p: [AXIS, 0.06, 2], w: 9 }], { mat: 'road', thick: 0, curb: 'curb', curbH: 0.05, curbW: 0.9, id: ROAD });
  k.box(206, 2.4, 1.2, { mat: 'wall', at: [57, 0, -51] }); k.box(206, 0.5, 1.9, { mat: 'curb', at: [57, 2.4, -51] }); k.box(1.2, 2.4, 60, { mat: 'wall', at: [-45.4, 0, -22] });
  for (const [z0, z1] of [[-51.6, -43.4], [-24.6, 8]]) { k.box(1.2, 2.4, z1 - z0, { mat: 'wall', at: [159.4, 0, (z0 + z1) / 2] }); k.box(1.8, 0.5, z1 - z0 + 0.4, { mat: 'curb', at: [159.4, 2.4, (z0 + z1) / 2] }); }
  k.blocker(206, 19, 0.6, { at: [57, 2.9, -51.6] }); fountain(k);
  return [{ p: [50, 0.06, -34.2], w: 9, tag: 'finish' }, { p: [36, 0.06, -34.3], w: 9 }, ...firstBend(8.4), { p: [AXIS, 0.06, -4], w: 8.4, tag: 'steps' }];
}

/** The ground under the houses, hollowed out along the drain. */
export function cellar(k: TrackKit): void {
  const { z, w } = DRAIN, a = z - w - 0.7, b = z + w + 0.7;
  block(k, [-46, 160], [8, a], [-50, -0.02]); block(k, [-46, 160], [b, 46], [-50, -0.02]); block(k, [-46, 160], [a, b], [-50, DRAIN.y - 1]); block(k, [56, 160], [46, 62], [-50, -0.02], { top: 'paving' }); block(k, [56, 160], [8, 46], [-1.3, 0], { top: 'paving' });
}

/** The terrace with the view, and in it the trench into which everything runs off. */
export function belvedere(k: TrackKit): void {
  const { C, R, w } = FLUME, ring = (r: number, a0: number, a1: number): XZ[] => Array.from({ length: 15 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / 14) * RAD; return [C[0] - Math.sin(a) * r, C[1] - Math.cos(a) * r]; }), slab = (o: XZ[]): void => void k.extrude(o.map(([x, z]): XZ => [x, -z]).reverse(), 70, { mat: 'stone', top: 'terrace', world: true, surf: 'slick', at: [0, -14.5, 0], rot: [-90, 0, 0] });
  const r0 = R - w - 1.1, r1 = R + w + 1.1, q = Math.asin(10 / r0) / RAD, o = Math.asin(10 / r1) / RAD; // azimuths from the south, growing toward the west: 90 = where the flume begins
  slab([[-46, 46.4], ...ring(r0, -q, 89.6), [C[0] - r0, C[1]], [-75.2, C[1]], [-75.2, 46.4]]); slab([[-92, 14], [-46, 14], ...ring(r1, -o, 82), [-92, C[1] - 5]]);
  block(k, [C[0] - r0, -75.2], [C[1], 64], [-50, 20.43]); block(k, [-92, -75.2], [FLUME.z0 + 0.4, 64], [-50, 20.43]);
  k.box(0.7, 12.6, 10.6, { mat: 'ivy', at: [-45.7, 8, 23.2] });
  k.box(46, 2.2, 1.1, { mat: 'wall', at: [-69, 20.5, 14.6] }); k.box(46, 0.5, 1.7, { mat: 'curb', at: [-69, 22.7, 14.6] }); k.box(1.1, 2.2, 43, { mat: 'wall', at: [-91, 20.5, 35.5] }); k.box(1.7, 0.5, 43, { mat: 'curb', at: [-91.1, 22.7, 35.5] });
}

/** Down the flume, through the dark, round by the sea. */
export function drain(k: TrackKit): RouteNode[] {
  const { z, y, w, x0, x1 } = DRAIN, F = flume(3.5);
  k.road(F, { mat: 'slide', side: 'stone', thick: 3 });
  // the tiles begin on the street already, over the kerb, with arrows: nobody turns off to the roofs because he has not seen where the water goes
  { const x = FLUME.C[0] - FLUME.R; k.road([{ p: [x + 2.3, 21.42, 64], w: 5 }, { p: [x + 1.8, 21.02, 60.5], w: 5.4 }, { p: [x + 0.6, 20.88, 57], w: 6 }, { p: [x + 0.1, 20.8, 53.6], w: 6 }, { p: [x, 20.74, 48.9], w: 6 }], { mat: 'slide', side: 'curb', thick: 0.3 });
    for (const [z, y, d] of [[61.4, 21.14, 1.8], [57.4, 20.92, 0.8], [53.4, 20.84, 0.1]]) for (const s of [-1, 1]) k.quad([x + d, y + 0.1, z - 1.6], [x + d + s * 3.2, y + 0.18, z + 0.8], [x + d + s * 3.2, y + 0.28, z + 2.2], [x + d, y + 0.16, z - 0.2], { mat: 'arrow', tint: '#ffd23e', solid: false }); }
  for (const q of [-1, 1] as const) k.sweep(F, (f) => { const h = Math.max(0.02, Math.min(3.2, 20.5 - f.pos.y)), p: XZ[] = [[q * f.w, -3], [q * f.w, h], [q * (f.w + 1), h], [q * (f.w + 1), -3]]; return q > 0 ? p : p.reverse(); }, { mat: 'curb', smooth: false, caps: true, surf: 'slick' });
  k.road(line([-30, y, z], [x1, y, z], w, 12), { mat: 'drain', thick: 1, side: 'brick' });
  // vault of brick, slick from two hundred years of soap
  const vault: XZ[] = [[w, -0.4], [w, 4.6], [w * 0.93, 6.6], [w * 0.72, 8.3], [w * 0.4, 9.4], [0, 9.8], [-w * 0.4, 9.4], [-w * 0.72, 8.3], [-w * 0.93, 6.6], [-w, 4.6], [-w, -0.4]];
  k.sweep(line([x0, y, z], [x1, y, z], w, 21), vault, { mat: 'brick', surf: 'slick', straight: true });
  for (const q of [-1, 1]) k.box(x0 + 46.2, 12, 0.6, { mat: 'brick', at: [(x0 - 46) / 2, y, z + q * (w + 0.35)], surf: 'slick' });
  const B = seaBend(8, 6); k.road(B, { mat: 'road', side: 'stone', thick: 5, curb: 'curb', curbH: 0.25, curbW: 0.8, id: ROAD }); k.road(line([159.6, 0.05, -34], [104, 0.05, -34], 8, 5), { mat: 'road', thick: 0, id: ROAD });
  wallAlong(k, B.slice(2), 1, 2.2);
  for (const a of [128, 178, 232]) { const p = seaAt(a, 1.5); k.boostPad([p[0], p[1] + 0.06, p[2]], [-6.4, a, 0], { w: 6, l: 8 }); } k.boostPad([128, 0.1, -36], 270, { w: 6, l: 8 });
  for (const a of [70, 40, 10, -20, -50]) { const c = Math.cos(a * RAD) * SEA_R + SEA_C[0], d = Math.sin(a * RAD) * SEA_R + SEA_C[1]; k.cyl(3.4, 54 + y + ((90 - a) / 180) * -y, { mat: 'stone', at: [c, -60, d], r2: 3, sides: 12 }); }
  k.zone('current', [(x0 + x1) / 2, y + 2, z], [x1 - x0, 4, w * 2], { dir: [20, 0, 0] }); for (const x of [-22, 20, 62, 104, 146]) k.boostPad([x, y + 0.05, z], 90, { w: 7, l: 8 });
  return [...flume(9, 5.4).slice(1, -1).map(({ p, w: half }) => ({ p, w: half })), ...line([-26, y, z], [150, y, z], 6, 11), ...seaBend(7).slice(1), { p: [140, 0.06, -34], w: 8 }, { p: [122, 0.06, -34], w: 8 }, { p: [104, 0.1, -34], w: 8, tag: 'merge' }, { p: [80, 0.06, -34.1], w: 8.4, tag: 'home' }, { p: [64, 0.06, -34.2], w: 9 }];
}
