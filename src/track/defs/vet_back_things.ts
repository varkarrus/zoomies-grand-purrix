// Second Opinion, part 7: everything one can pick up, knock over, hear or be filmed by.
import type { V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { DRIPS, FLEX, floorOf, HAPPY, ROOF_A, ROOF_B, TILES, WALL_X } from './vet_back_plan.ts';
import { UNDER } from './vet_front.ts';
import { CAGES, CELLAR, DESK, DUCT, HATCH, SHELF1, SHELF2, TABLE, TOP } from './vet_plan.ts';
import { heading, kinds, TINTS } from './vet_things.ts';
import type { Lane } from './vet_plan.ts';

export function things(k: TrackKit, chute: Pipe): void {
  const along = (L: Lane, i: number, o: { count: number; gap: number }): void => { k.items(L.pts[i].p, heading(L.pts[i].p, L.pts[i + 1].p), o); };
  // boxes: before the cellar, on the first roof, on the table, in the waiting room; and on the ways beside them
  k.items([160, CELLAR, 198], 90, { count: 5, gap: 2.9 }); along(ROOF_A, 5, { count: 5, gap: 3 }); k.items([-66, TABLE, -112], 90, { count: 5, gap: 3.1 }); k.items([-22, 0, 54], -90, { count: 5, gap: 3 });
  const D = DUCT.pts, i = D.findIndex((q) => q.p[0] > 60); k.items(D[i].p, heading(D[i].p, D[i - 1].p), { count: 3, gap: 2.8 }); along(TILES, 14, { count: 4, gap: 2.8 }); along(HAPPY, HAPPY.marks.get('wall')! - 6, { count: 4, gap: 3 });
  // kibble
  k.kibble(chute.nodes({ from: 20, to: chute.length - 14, every: 6, deg: (s) => floorOf(s) + 60 * Math.sin(s * 0.075) }).map((n): V3 => [n.p[0] + n.up![0] * 0.9, n.p[1] + n.up![1] * 0.9, n.p[2] + n.up![2] * 0.9]), 9, 0); k.kibble([[106, 32, 28], [106, 47, 21], [105.4, 61, 10]], 3, 0); k.kibble([[52, 62.4, -31.9], [46, 62.6, -31.9]], 2, 0);
  k.kibble(FLEX.slice(1), 9, 1.1); k.kibble(DRIPS.slice(1), 8, 1.1); k.kibble([...UNDER].reverse().slice(1), 6); k.kibble(DESK.pts.slice(8, 18).map((q) => q.p), 5); k.kibble(D.slice(6, 20).map((q) => q.p), 5); k.kibble([[107.4, CAGES + 4, 8.4], [107.4, CAGES + 15, 8.4]], 3, 0); k.kibble([[-33, 41, 121], [-13, 26, 146]], 3, 0); k.kibble(TILES.pts.slice(6, 12).map((q) => q.p), 3);
  k.boostPad([ROOF_A.end[0] + 9, 60.05, ROOF_A.end[2]], -90, { w: 7, l: 7 }); k.boostPad([60, 0.06, 172], 90, { w: 8, l: 8 });
  // what stands on edges here is there to be knocked off them
  kinds(k); const row = (a: V3, b: V3, n: number): void => { for (let j = 0; j < n; j++) { const t = n < 2 ? 0 : j / (n - 1); k.knock(['pillbox', 'capsule', 'pillbox', 'kidneydish'][j % 4], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], { color: TINTS[(j * 5 + n) % 6] }); } };
  row([-28, SHELF2, -37.2], [-58, SHELF2, -37.2], 7); row([-82, SHELF1, -24.6], [-98, SHELF1, -24.6], 4); row([-120, SHELF1, -44], [-120, SHELF1, -57], 4); row([-86, TABLE, -119.6], [-47, TABLE, -119.6], 8); row([96.4, CAGES, 60], [96.4, CAGES, 44], 4); row([116.6, CAGES, 60], [116.6, CAGES, 46], 3); row([94.6, HATCH, 84.4], [94.6, HATCH, 79.4], 2); row([117.6, HATCH, 84.4], [117.6, HATCH, 79.4], 2); row([5, TOP, -35.4], [5, TOP, -24.6], 2); row([-64, 0, 84], [-50, 0, 74], 4); row([24, 0, 36], [28, 0, 62], 4);
  // sounds, and rooms that answer
  const say = (at: V3, size: V3, name: string): void => { k.zone('trigger', at, size, { name: `sfx:${name}` }); };
  say([100, 4, 172], [6, 14, 24], 'monsterYawn'); say([150, -8, 145], [6, 20, 22], 'whoosh'); say([ROOF_B.end[0] + 6, 60, -32], [6, 10, 24], 'creak'); say([-114, 14, -68], [12, 10, 5], 'hiss'); say([32, 6, -92], [30, 14, 6], 'giantStep'); say([-86, 12, 36], [8, 10, 10], 'bell'); say([-78, 6, 122], [20, 14, 5], 'creak'); say([46, 44, -38], [6, 12, 16], 'sonar');
  k.zone('trigger', [WALL_X, 6, 100], [30, 16, 6], { name: 'sfx:topple', when: (_t, c) => c.finalT > 0 }); k.zone('trigger', [106, CAGES + 4, 46], [26, 9, 5], { name: 'my-music:drop' });
  k.zone('reverb', [44, 44, -20], [120, 14, 60], {}); k.zone('reverb', [130, 2, 118], [80, 50, 60], {}); k.zone('camera', [106, 32, 40], [30, 24, 36], { cam: { dist: 1.14, height: 1.1, pitch: -5 } });
}
/** Three shots: off the roof towards the moon; over the bath along the flex; and out of the fog into the carrier. */
export function shots(k: TrackKit): void {
  k.flyover({ from: [20, 52, 30], to: [-24, 47, 96], lookFrom: [-30, 40, 90], lookTo: [-14, 22, 190], dur: 3.6 }, { from: [2, 50, -44], to: [-58, 34, -74], lookFrom: [-50, 26, -62], lookTo: [-96, 9, -106], dur: 3.6 }, { from: [-82, 14, 158], to: [-18, 7, 174], lookFrom: [-40, 6, 176], lookTo: [60, 7, 172], dur: 3.8 });
}
