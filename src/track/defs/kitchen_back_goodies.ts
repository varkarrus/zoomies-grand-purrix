// Leftovers, what lies about: things to push over, kibble that knows the way, boxes, boost pads, and where the camera flies before the race.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as K from '../props/knockables.ts';
import { SHELF, SILL, TABLE, TOP } from './kitchen_room.ts';
import { DRAWERS, STACK } from './kitchen_back_foam.ts';
import { COOKER, HOBTOP, PLUME } from './kitchen_back_lake.ts';

export function goodies(k: TrackKit): void {
  k.boostPad([86.5, TOP + 0.5, 91], 96, { w: 7, color: '#ff5a2c', color2: '#ffe2a0' }); k.boostPad([-62, TOP + 0.07, -15.3], 92, { w: 6.6, power: 1.4 }); k.boostPad([-22, TOP + 0.07, -13.9], 90, { w: 6.6, power: 1.9 });
  k.boostPad([106.6, TABLE + 0.07, 16.6], 160.6, { w: 6 });

  k.items([-46, 0.05, -35], 90, { count: 5 }); k.items([-40, TOP, -14.6], 90, { count: 3 }); k.items([-26, 0, 4.8], -90, { count: 5 }); k.items([-72, SILL, 109.7], 90, { count: 4, gap: 2.4 }); k.items([36, TOP, 92.5], 90, { count: 4 }); k.items([119.6, 0, 11], 212, { count: 4 }); k.items([112.4, TABLE, 0.4], 160.6, { count: 3 }); k.items([24, 0, -78], -90, { count: 6 });

  k.kibble([[-48, 0, -78], [-72, 0, -78]], 4); k.kibble([[-84, 0, 6.6], [-94, 2.6, 10.6], [-103, STACK, 14.6]], 4); k.kibble([[-120, STACK + 0.6, 42], [-121, 8, 62], [-117, 11, 80]], 4); k.kibble([[-106, SILL, 100.4], [-97.6, SILL, 106.6], [-88, SILL, 109.4]], 3);
  k.kibble([[-109, 0, -32], [-104, 0, -22], [-96, 0, -16.4]], 4); k.kibble([[-50, TOP, -15.4], [-34, TOP, -14.4]], 3); k.kibble([[10, TOP, -15], [18, 5.6, -17]], 2);
  k.kibble([[50, 0, 11], [40, 0, 17.4], [31, 0, 21]], 4); k.kibble([[24.8, 3, COOKER[2] + 1.4], [24.8, 9, COOKER[2] + 1.4]], 3); k.kibble([[18, HOBTOP, 22.8], [12, HOBTOP, 23]], 2); k.kibble(PLUME.slice(1, 6), 6, 0.4);
  k.kibble([[-90, 0, 18], [-102, 0, 36], [-101, 0, 54]], 4); k.kibble([[DRAWERS, 2.8, 73], [DRAWERS, 5.4, 78], [DRAWERS, 8, 83]], 3); k.kibble([[58, TOP, 91.7], [70, TOP, 91.6]], 3); k.kibble([[98.6, 10, 81], [102, 9.4, 74]], 2); k.kibble([[105.5, 15, 55], [105.4, 15.6, 48], [105.2, 13.4, 40]], 3);
  k.kibble([[77.4, 7.5, 71], [86, 7.5, 59.4]], 3); k.kibble([[100, TABLE, 35.6], [104.4, TABLE, 23]], 2); k.kibble([[56, 0, -78], [6, 0, -78]], 4); loose(k);
}

/** Things on edges, asking for it. Dinner has added to them. */
function loose(k: TrackKit): void {
  const put = (n: K.KnockName, at: V3, look?: number, rot = 0, scale = 1.25): void => K.knock(k, n, at, { look, rot, scale });
  for (let i = 0; i < 6; i++) put((['glass', 'mug', 'plate', 'glass', 'mug', 'vase'] as const)[i], [24 - i * 4.4, 0, -86.4 + (i % 2) * 0.8], [3, 0, 2, 1, 4, 2][i], 20 - i * 9, 1.4);
  for (const [i, [x, z]] of [[0, 0], [-2.4, -1.5], [-2.4, 1.5], [-4.8, -3], [-4.8, 0], [-4.8, 3]].entries()) put('bottle', [66 + x, 0, -86 + z * 0.8], 0, i * 50, 1.35); // eleven people, six bottles
  put('vase', [-117.4, 0, -47], 2, 60, 1.5); put('vase', [-119.8, 0, -57.4], 0, 90, 1.5); put('vase', [-116.6, 0, -67.6], 1, 120, 1.5); put('can', [-97.6, 0, -84.6], 1, 0, 1.5); put('can', [-86, 0, -86.2], 0, 40, 1.5);
  for (let i = 0; i < 6; i++) put((['glass', 'bowl', 'mug', 'glass', 'plate', 'jar'] as const)[i], [-46 + i * 8.2, TOP, -22.6 + (i % 2) * 0.5], [3, 1, 3, 1, 2, 0][i], 180, 1.35);
  put('bowl', [53, 0, -39.4], 2, 30, 1.5); put('fruit', [70.4, 0, -18], 3, 0, 1.4); put('fruit', [70.8, 0, -4], 1, 0, 1.4); put('mug', [-70, 0, 12.6], 4, 200, 1.4); put('glass', [-77, 0, 13.6], 3, 0, 1.4); put('plate', [-79.4, 0, -1.4], 2, 40, 1.4);
  put('candle', [-104, TOP, 86], 1); for (let i = 0; i < 6; i++) put('plant', [-54.4 - i * 8.4, SILL, i % 2 ? 106.6 - (i > 4 ? 1 : 0) : 113], [1, 0, 2, 1, 2, 0][i], 90 + i * 20, 1.15); put('figurine', [-41.6, SILL, 98.6], 2, 260, 1.3);
  put('mug', [7.4, TOP, 85.8], 0, 200, 1.4); put('mug', [5.8, TOP, 88], 2, 190, 1.4); put('jar', [33, TOP, 97], 0, 190, 1.4); put('glass', [47, TOP, 86.2], 3, 0, 1.4); put('glass', [50, TOP, 85.8], 1, 0, 1.4); put('bowl', [71, TOP, 86], 1, 0, 1.4); put('plate', [78, TOP, 96.6], 0, 180, 1.4);
  put('mug', [116.4, TABLE, -26.6], 2, 350); put('glass', [125, TABLE, -20], 0); put('candle', [107, TABLE, -8], 0); put('glass', [117.8, TABLE, 4], 2); put('mug', [104, TABLE, 9], 4, 20); put('glass', [109.6, TABLE, 20.4], 2); put('candle', [96, TABLE, 33], 0); put('book', [118.6, 0, -8.6], 2, 200, 1.3); put('fruit', [111.4, 0, -14], 1, 0, 1.4);
  put('clock', [-64.4, SHELF, 92.4], 0, 180); put('figurine', [-88, SHELF, 92.6], 0, 180, 1.4);
}

export function flights(k: TrackKit): void {
  k.flyover(
    { from: [-88, 27, 40], to: [-126, 13, 22], lookFrom: [-116, 12, 92], lookTo: [-119, 6, 66], dur: 4 }, // the bath has boiled over
    { from: [66, 10, 16], to: [34, 23, 12], lookFrom: [14, 11, 23], lookTo: [-60, 20, 40], dur: 4 }, // off the cooker, into the steam
    { from: [34, 34, -34], to: [10, 7, -79], lookFrom: [-50, 2, -70], lookTo: [-60, 9, -78], dur: 3.6 }, // down from the ceiling to the grid
  );
}
