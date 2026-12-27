// TUMBLE DRY, everything between tower and wash-house that is different when one comes the other way: washboard, ironing board, market, and the line that Nonna is pulling in.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { NONNA } from './washday_high.ts';
import { onRidge } from './washday_top.ts';
import { net } from './washday_back_climb.ts';
import { arc, block, house, line, MINT, PEACH, IRON, type XZ } from './washday_town.ts';

/** From the eaves of the first roof down to the terrace: a washboard, for a large family. */
export function washboard(k: TrackKit): void {
  k.road(line([-101.2, 47.35, 224], [-118.5, 40.06, 224], 6.4), { mat: 'board', thick: 0.5, side: 'wood', curb: 'wood', curbH: 0.5, curbW: 0.7, straight: true });
}
/** A front door and its back door, laid across the gap between two roofs: at full speed downhill nobody has time to look for the little terrace beside it. */
export function doors(k: TrackKit): void {
  k.road([111, 107, 103, 99.6].map((d) => ({ p: onRidge(d, 48.42), w: 5.6 })), { mat: 'shut', thick: 0.5, side: 'wood' });
}
/** The second terrace bends round over the neighbours' roof, and at this end of the lap one arrives at full speed: a net behind the flower pots. */
export function rim(k: TrackKit): void {
  const C: [number, number] = [-116, 156]; k.sweep(arc(C, 26, 272, 336, 38.02, 38.73, 8), [[9.9, 0], [9.9, 6.4]], { mat: 'net', surf: 'slick', smooth: false }); k.sweep(arc(C, 26, 272, 336, 38.02, 38.73, 8), [[9.32, 0.4], [9.32, -5]], { mat: 'wall', smooth: false });
  for (const [a, b] of [[[-148.8, 141.4], [-152.4, 156]], [[-152.4, 156], [-152.4, 188.4]]] as [XZ, XZ][]) net(k, a, b, 34.4, 51); // and past the leap, for those who come round the first bend much too fast
  k.box(17.6, 11.4, 0.8, { mat: 'ivy', at: [-142, 28, 174.5] }); // for a leap that was too short
  // whoever drops beside it does not end up underneath, but in the ivy, and that leads up again
  const up = [...arc(C, 26, 336, 360, 38.73, 39, 8), { p: [-142, 39.9, 173.8] as [number, number, number], w: 8 }]; k.sweep(up, [[9, 0.92], [9.4, 0.92], [9.4, -6]], { mat: 'ivy', smooth: false }); k.sweep([...arc(C, 26, 280, 336, 38.1, 38.73, 8), ...up.slice(1)], [[-9.4, -6], [-9.4, 0.92], [-9, 0.92]], { mat: 'ivy', smooth: false });
}
/** Three up to Nonna's balcony, over the end of an ironing board. */
export function ironing(k: TrackKit): void {
  k.road(line([-106.5, 38.05, 130], [-96, 40.4, 130], 4), { mat: 'ironing', thick: 0.7, side: 'metal', straight: true });
  k.box(0.6, 11.9, 19, { mat: 'ivy', at: [-90.4, 29, 130] }); // whoever leaps short of it goes up here from the mattresses, not underneath
  for (const q of [-1, 1]) k.tube([[-103, 34.4, 130 + q * 3], [-97, 39.9, 130 - q * 3]], 0.25, { mat: 'metal', tint: IRON, solid: false, sides: 6, straight: true });
}

/** The market from its high end: out of the window and down over three awnings. One storey below there is a pad for whoever fell between them. */
export function market(k: TrackKit): void {
  block(k, [-28, 42], [121, 140], [-20, 23.5], { top: 'cobble' }); block(k, [40, 48], [122, 138], [-20, 30.9]);
  house(k, [-28, 14], [139, 151], [20, 52], { tint: PEACH, foot: 23.5, roof: 'x', rise: 4, over: 0.4, surf: 'slick' }); house(k, [14, 52], [139, 151], [20, 48], { tint: MINT, foot: 23.5, mat: 'facadeB', roof: 'x', rise: 4, over: 0.6, surf: 'slick' });
  const awning = (x0: number, x1: number, y0: number, y1: number, mat: string): void => {
    k.cloth([x1, y1, 137.7], [x0, y0, 137.7], [x0, y0, 122.3], [x1, y1, 122.3], { mat, at: [0, 0, 0], sag: 0, seg: 6 }); for (const [x, y] of [[x0 + 0.6, y0], [x1 - 0.6, y1]]) for (const z of [123, 137]) k.box(0.7, y - 23.6, 0.7, { mat: 'wood', at: [x, 23.5, z] });
  };
  awning(-27.2, 3.6, 35.4, 34, 'awnGold2'); awning(4, 22.6, 33.4, 32.6, 'awnBlue'); awning(23, 41, 32.2, 31.4, 'awnRed');
  k.bouncePad([32, 23.5, 130], { r: 5, power: 40 }); k.box(1, 17.4, 17, { mat: 'ivy', at: [-27.8, 23.5, 130] });
}
export const overMarket = (): RouteNode[] => [{ p: [-78, NONNA, 130], w: 5 }, { p: [-55, NONNA + 0.1, 130], w: 5.5 }, { p: [-35, NONNA, 130], w: 5.5 }, { p: [-28.4, NONNA, 130], w: 5.5, air: true }, { p: [-13, 34.8, 130], w: 6, jump: 'hold' }, { p: [16, 32.9, 130], w: 6, jump: 'hold' }, { p: [44, 31, 130], w: 7 }];

/** Her washing line: from the last roof over the gardens, round, and in at her balcony door. */
export const PULLED: V3[] = [[-79.5, 49.2, 219.2], [-87.5, 49.2, 217.9], [-95, 48.9, 214.6], [-101, 48.5, 208.6], [-105, 48, 200.6], [-109, 46.9, 184], [-110.6, 45.8, 164], [-108.4, 44.8, 146], [-103, 43.7, 134.8], [-95.4, 43, 130.6], [-86, 42.4, 130]];
export function pulled(k: TrackKit): void { k.rail(PULLED, { mat: 'metal', r: 0.2, sides: 6 }); }

