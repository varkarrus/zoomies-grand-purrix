// Silent Pill, part 12: everything one can pick up, knock over, hear or be filmed by.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock as thing } from '../props/knockables.ts';
import { AMBER, gloss, matte, metal, PILL, WHITE } from './vet_look.ts';
import { CAGES, CELLAR, DEEP, DESK, DRIP, DUCT, HATCH, OTHER, SHELF1, SHELF2, STEEL, TABLE, TOP, UPWARDS } from './vet_plan.ts';
import { UNDER } from './vet_front.ts';
import { RAIL } from './vet_treat.ts';

/** Pill boxes, capsules and dishes: three kinds of things to knock over. */
export function kinds(k: TrackKit): void {
  k.knockKind('pillbox', { radius: 0.75, height: 1.9, sound: 'plastic', build: () => { k.cyl(0.62, 1.35, { ...gloss(WHITE, [0, 0, 0]), sides: 10 }); k.cyl(0.66, 0.5, { mat: 'gloss', tint: 1, at: [0, 1.35, 0], sides: 10 }); k.cyl(0.64, 0.62, { ...matte('#fff0c8', [0, 0.35, 0]), sides: 10, open: true }); } });
  k.knockKind('capsule', { radius: 0.7, height: 1.1, sound: 'plastic', build: () => { for (const s of [-1, 1]) k.ball(0.55, { mat: 'gloss', tint: s < 0 ? 1 : '#fff8ee', at: [s * 0.42, 0.55, 0], scale: [1.35, 1, 1], seg: 10 }); } });
  k.knockKind('kidneydish', { radius: 1, height: 0.8, sound: 'metal', build: () => { k.lathe([[0.1, 0], [0.9, 0.05], [1.15, 0.6], [1.05, 0.6], [0.8, 0.14], [0.1, 0.1]], { ...metal('#e8f0f2'), sides: 14 }); } });
}
export const TINTS = [PILL, '#ffd23f', '#6fd0e8', '#9a7ae0', '#7ad6a0', AMBER];
export const heading = (a: V3, b: V3): number => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
export function things(k: TrackKit): void {
  // boxes: in the waiting room, on the table, up in the duct, on the ramp out of the cellar; and once down there
  k.items([-24, 0, 54], 90, { count: 5, gap: 3 }); k.items([-70, TABLE, -112], -90, { count: 5, gap: 3.1 }); const D = DUCT.pts, i = D.findIndex((q) => q.p[0] > 50); k.items(D[i].p, heading(D[i].p, D[i + 1].p), { count: 4, gap: 2.7 }); k.items([158, CELLAR, 198], -90, { count: 5, gap: 2.9 }); k.items([160, DEEP, -34], 180, { count: 5, gap: 2.8 });
  k.items(DESK.pts[8].p, heading(DESK.pts[8].p, DESK.pts[9].p), { count: 2, gap: 3 });
  // kibble: along the ways one would not think of, and a few on the road
  k.kibble(UNDER.slice(1), 6); k.kibble(DESK.pts.slice(9, 17).map((q) => q.p), 5); k.kibble([[18.6, 4.4, -8], [18.6, 5.8, -28], [18.6, 5.8, -48]], 6, 0.4); k.kibble(DRIP.pts.slice(3, 16).map((q) => q.p), 7, 1.1); k.kibble([[-82.6, 11, -96], [-87, 6.4, -85]], 2); k.kibble([[-73, 18, -52], [-65, 23, -45.6], [-56, 26, -38]], 3, 0);
  k.kibble(RAIL.slice(1, 8), 8, 1.1); k.kibble([[122, 14, 50], [118, 18, 66], [113, HATCH + 4, 80]], 4); k.kibble([[175.5, CELLAR, 163], [175.5, CELLAR, 181]], 4); k.kibble([[-114, 10, -72], [-114, 14.6, -65], [-114, SHELF1, -55]], 3); k.kibble([[106, 40, 10], [106, 36, 22], [106, CAGES + 3, 36]], 4); k.kibble(OTHER.pts.slice(14, 24).map((q) => q.p), 5); k.kibble(UPWARDS.slice(1, 4), 3, 0);
  // what stands on edges here is there to be knocked off them
  kinds(k);
  const pills = (a: V3, b: V3, n: number, kinds = ['pillbox', 'capsule', 'pillbox', 'kidneydish']): void => { for (let j = 0; j < n; j++) { const t = n < 2 ? 0 : j / (n - 1); k.knock(kinds[j % kinds.length], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], { color: TINTS[(j * 5 + n) % 6] }); } };
  const S = STEEL.pts[3].p; pills([S[0], TABLE, -119.6], [-88, TABLE, -119.6], 7); pills([-120, SHELF1, -57], [-120, SHELF1, -44], 4); pills([-99, SHELF1, -24.6], [-82, SHELF1, -24.6], 4); pills([-51, SHELF2, -35.4], [-14, SHELF2, -35.4], 7); pills([5, TOP, -24.4], [5, TOP, -35.6], 2); pills([96.4, CAGES, 32], [96.4, CAGES, 58], 5); pills([115.8, CAGES, 32], [115.8, CAGES, 58], 5); pills([94.6, HATCH, 79.4], [94.6, HATCH, 84.4], 2); pills([117.6, HATCH, 79.4], [117.6, HATCH, 84.4], 2);
  for (const [q, name] of [[6, 'mug'], [14, 'pencils'], [19, 'figurine']] as const) { const [x, y, z] = DESK.pts[q].p; thing(k, name, [x - 2.6, y, z - (q > 9 ? 2.4 : 0)]); } for (const z of [-58, -60.4, 40]) thing(k, 'can', [18.8, 0, z]);
  // sounds, and rooms that answer
  k.zone('trigger', [-10, 6, 54], [8, 14, 24], { name: 'sfx:siren' }); k.zone('trigger', [-78, 6, 124], [20, 14, 5], { name: 'sfx:creak' }); k.zone('trigger', [-93, 12, 74], [9, 9, 6], { name: 'sfx:bell' }); k.zone('trigger', [32, 5, -96], [30, 14, 5], { name: 'sfx:monsterYawn', when: (_t, c) => c.finalT < 0 }); k.zone('trigger', [175.5, CELLAR + 5, 160], [8, 12, 4], { name: 'sfx:bubblePop' });
  k.zone('trigger', [-104, 12, -112], [6, 10, 10], { name: 'sfx:whoosh' }); k.zone('trigger', [140, DEEP + 6, 50], [6, 14, 24], { name: 'sfx:giantStep' }); k.zone('trigger', [160, DEEP + 6, -44], [24, 14, 6], { name: 'sfx:monsterYawn' }); k.zone('trigger', [-102, 5, 176], [26, 12, 26], { name: 'sfx:ghost' });
  k.zone('reverb', [44, 44, -20], [120, 14, 60], {}); k.zone('reverb', [130, 2, 118], [80, 50, 60], {}); k.zone('reverb', [116, -30, -36], [132, 56, 220], {});
  // the camera: low under the chairs, back a bit where something large is standing
  k.zone('camera', [160, DEEP + 6, -50], [26, 20, 60], { cam: { dist: 1.15, pitch: 4 } }); k.zone('camera', [106, 30, 20], [30, 40, 34], { cam: { dist: 1.12, height: 1.1 } });
}
/** Three shots: through the front door and round the waiting room; along the shelves over the bath; and out of the fog to the carrier. */
export function shots(k: TrackKit): void {
  k.flyover({ from: [-78, 9, 126], to: [-52, 17, 80], lookFrom: [-70, 10, 60], lookTo: [40, 8, 46], dur: 3.4 }, { from: [2, 30, -96], to: [-52, 27, -72], lookFrom: [-60, 8, -112], lookTo: [-112, 18, -52], dur: 3.6 }, { from: [-86, 12, 158], to: [-22, 7, 174], lookFrom: [-104, 6, 184], lookTo: [40, 9, 172], dur: 3.8 });
}
