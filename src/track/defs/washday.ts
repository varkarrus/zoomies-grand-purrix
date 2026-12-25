// WASHDAY HEIGHTS. A Mediterranean hill town at noon on laundry day: climb through everybody's life, then fly home over all of it.
// Saucer Cup 3. About 3.6 units per metre; +z is uphill, the sea is at -z. The lap is 1396 units long, 60 up and 60 down in one go.
//
// The lap (distance, place, heading and turns, height, half-width):
//      0  PIAZZA            +x along the sea wall, start and finish                              y 0           9
//     60  CHURCH BEND       right, R 36, 180 degrees, uphill round Santa Gatta                   y 0 -> 8      8
//    192  BROAD STAIRS      -x, both banisters are rails                                         y 8 -> 20     8
//    248  FIRST ROOFS       hop the alley, along the ridge, hop the court, along the next ridge  y 20 -> 23    8
//    332  WASH-HOUSE BEND   left, R 24, 180 degrees, from the belvedere up into the lane         y 20 -> 26    8
//    423  WASHING LANE      +x, under sheets in every colour                                     y 26 -> 30    8
//    525  CARPET BEND       right, R 22, 180 degrees, round the dovecote                         y 30 -> 31    8
//    599  MARKET            -x, bounce on the red awning, bounce on the gold one                 y 28 -> 41    7
//    674  NONNA'S FLAT      in through the window, past the football, out over the balcony       y 41          5.5
//    755  TERRACES          left R 26, over the street of mattresses, left R 26                  y 38 -> 40    8
//    897  RIDGE             up the ivy, three roofs on a wide left-hand curve, tower ahead       y 47 -> 51   7.4
//    999  BELL TOWER        right, R 17, 285 degrees up round the bell, out onto the pier        y 51 -> 60    5.4
//   1143  THE GLIDE         -z, 157 units over everything one has just climbed                   y 60 -> 0
//   1322  FOUNTAIN          right, R 30, 90 degrees round the golden fish, home                  y 0           9
//
// Other ways (from -> to, what it asks, what it pays at 150 cc, mean of eight runs):
//   church    square -> stairs      up the roses, in at the apse window, out by the door                       2.0 s
//   arcade    church -> belvedere   under the houses: three pads, no jumps, a mattress throws you up again     0.8 s
//   lines     second roof -> market two washing lines high over the lane, one leap between them                1.0 s
//   carpets   lane -> market        a run along the kilims, round the dovecote                                 0.7 s
//   baskets   terraces -> ridge     two laundry baskets on pulleys instead of the second terrace               1.6 s
//   ivy       second roof -> square straight up the old goods lift, skips the tower                            2.1 s
//   dive      belfry -> square      paws in: long roof, lane, chute, steps (laps 1 and 2)                      0.5 s
//   updraft   belfry -> home        straight over the roofs on warm air, skips the fountain                    0.6 s
//   flags     belfry -> finish      last lap: bounce on the flying sheets and on the Mayor's underpants        0.6 s
//
// Who falls lands in somebody's laundry, garden or fountain, and from there ivy or a mattress leads up again; only the sea is wet for good.
// Three rules hold the place together: what is green, knitted or woven can be climbed, what is smooth cannot (else there would be a short cut from
// every street to the next); nothing solid hangs or stands in the corridor of the glide (x -19..5, and from there over the fountain to the finish);
// sheets are air, awnings are trampolines.
//
// Files. The way: washday_town (paints, streets, houses, sheets), washday_low (piazza to wash-house), washday_high (lane to terraces), washday_top (ridge,
// tower, glide, last lap), washday_land (sea, hill, volcano, far things), washday_life (furniture, cats, boxes, kibble, signs, flyover shots).
// The Sunday best, none of it solid: washday_trim (tiles, flowers, doors, awnings), washday_dress_low, _nave, _high and _top.
import type { DeepPartial, StyleSpec, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { BASKETS, DOVE, LINE2, highRoute } from './washday_high.ts';
import { AXIS, LINE1, lowRoute } from './washday_low.ts';
import { BELFRY, FLAGS, PANTS, SLING, YARD, flight, onRidge, topRoute } from './washday_top.ts';
import { land } from './washday_land.ts';
import { life } from './washday_life.ts';
import { arc, hop, paints } from './washday_town.ts';

const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#2f86dc', mid: '#c4e9f6', bottom: '#eef7f4', clouds: { color: '#ffffff', shadow: '#b9d8ee', amount: 0.35, speed: 0.4, style: 'puffy' } },
  fog: { color: '#cdeaf4', near: 260, far: 1500, max: 0.8 },
  sun: { dir: [0.35, 0.85, -0.42], color: '#fff0cc', intensity: 0.95, shadow: '#6a62c0', shadowStrength: 0.55 },
  ambient: { sky: '#e2f0ff', ground: '#e8b98f', intensity: 0.55 },
  shade: { hatch: 'halftone', hatchStrength: 0.12, rim: 0.3, ao: 0.5 },
  ink: { color: '#3a2348', width: 1.6, fadeNear: 110, fadeFar: 520 },
  bloom: { strength: 0.3, threshold: 1 },
  grade: { saturation: 1.12, contrast: 1.05, temperature: 0.08, vignette: 0.18 },
  wind: { dir: [0.2, 0, -1], strength: 1 }, ambientFx: [{ kind: 'bubbles', amount: 0.9 }], // soap
};

export const track: TrackDef = {
  info: INFO.washday,
  build() {
    const k = new TrackKit(INFO.washday, STYLE); paints(k); land(k);
    const low = lowRoute(k), high = [...highRoute(k), ...topRoute(k)];
    k.start([50, 0.06, -34.2], 90, { width: 10 });
    k.main([...low.first, ...high, ...low.last]);
    k.alt('church', { from: 'nave', to: 'steps', weight: 0.35, skill: 0.4 }, [
      { p: [88.5, 0.06, -30], w: 4 }, { p: [95.4, 0.06, -23.4], w: 4, climb: true }, { p: [98, 9.2, -18.8], w: 3.5 }, { p: [102.6, 8.6, -8], w: 4 }, { p: [103.4, 8.6, 3], w: 4 }, { p: [100.8, 8.6, 15], w: 4 }, { p: [96, 8.3, 26], w: 4 }, { p: [90, 8.6, 33], w: 4 }, { p: [81.5, 11, 36.5], w: 5 }]);
    k.alt('arcade', { from: 'fork', to: 'bend1', weight: 0.4, skill: 0.2 }, [
      { p: [101, 8, 32.8], w: 4 }, { p: [92, 8, 27.2], w: 3.5 }, { p: [82, 8.1, 24.6], w: 4.5 }, { p: [58, 8.1, 24.4], w: 4 }, { p: [30, 8.1, 24.4], w: 4 }, { p: [5, 8.1, 24.4], w: 4 }, { p: [-18.5, 8.6, 24.4], w: 4, jump: 'hold' }, { p: [-32, 21, 24.4], w: 4, air: true }, { p: [-46, 23.5, 24.4], w: 4, air: true }, { p: [-58, 20.5, 24.6], w: 5 }, { p: [-70, 20.5, 27], w: 5 }, { p: [-79.5, 20.5, 34], w: 5 }, { p: [-83.5, 20.5, 45], w: 5 }]);
    k.alt('lines', { from: 'roofB', to: 'stall1', weight: 0.35, skill: 0.6 }, [
      { p: [-32, 20.5, 41.2], w: 2.5 }, { p: [-44, 24.3, 43.3], w: 1.6 }, ...LINE1.map((p) => ({ p, w: 2, rail: true })), { p: [-15.5, 32.3, 84.2], w: 2, jump: 'hold' }, ...LINE2.slice(1).map((p) => ({ p, w: 2, rail: true })), { p: [52, 37.4, 122], w: 3, air: true } ]);
    k.alt('carpets', { from: 'axis', to: 'stall1', weight: 0.4, skill: 0.4 }, [
      { p: [7, 28.4, 89.4], w: 3, jump: 'hold' }, { p: [20, 32, 93.6], w: 2, wall: 'R' }, { p: [34, 32.6, 93.6], w: 2, wall: 'R' }, ...arc(DOVE, 14.4, 90, -70, 32.8, 33, 2, 8).map((q) => ({ ...q, wall: 'R' as const })), { p: [50.5, 33, 122.2], w: 2, jump: 'hold' } ]);
    k.alt('baskets', { from: 'west', to: 'ridge', weight: 0.4, skill: 0.45 }, [
      { p: [-139.5, 39.4, 162.5], w: 4, jump: 'hold' }, ...BASKETS.flatMap((b) => [{ p: [b[0] - 1.2, b[1], b[2] - 1.6] as [number, number, number], w: 3.5 }, { p: [b[0] + 2.7, b[1], b[2] + 2.9] as [number, number, number], w: 3.5, jump: 'hold' as const }]), { p: [-94.5, 47, 221.4], w: 3 }]);
    k.alt('ivy', { from: 'ridge2', to: 'square', weight: 0.4, skill: 0.35 }, [ // over the last gap on the inside already, or the bend is too much for a fast cat
      { p: onRidge(118.5, 48.8, 98.6), w: 4 }, { p: onRidge(121.8, 48.8, 97.2), w: 3.5, jump: 'hold' }, { p: onRidge(127, 51.6, 96.2), w: 3.5, air: true }, { p: onRidge(131.8, 48.7, 95.4), w: 3 }, { p: [-29.6, 49, 192], w: 3 }, { p: [-28.9, 48.5, 187.6], w: 3, air: true }, { p: [-26.2, YARD, 174.5], w: 3.5 }, { p: [-22.3, YARD, 162.9], w: 3, climb: true }, { p: [-20.9, BELFRY, 158.4], w: 3 }, ...flight(-17, AXIS, -4.3) ]);
    // off the pier without opening the paws: down onto the long roof, over the lane, down the chute and the steps (on the last lap the sheets are in the way, which is better still)
    k.alt('dive', { from: 'belfry', to: 'square', weight: 0.35, skill: 0.4, when: 'early' }, [
      { p: [AXIS, BELFRY, 152.2], w: 4, jump: 'hold' }, { p: [AXIS, 64, 138], w: 4, air: true }, { p: [AXIS, 60.5, 124], w: 4, air: true }, { p: [AXIS, 52, 113], w: 4, air: true }, { p: [AXIS, 39.6, 104], w: 5 }, { p: [AXIS, 38, 97], w: 5, jump: 'hold' },
      { p: [AXIS, 42.2, 83.5], w: 5, air: true }, { p: [AXIS, 37.6, 68.5], w: 5, air: true }, { p: [AXIS, 23.6, 54], w: 5, air: true }, { p: [AXIS, 10.6, 46], w: 6 }, { p: [AXIS, 8.2, 31], w: 6 }, { p: [AXIS, 8, 18], w: 6 }, { p: [AXIS, 0.2, 0], w: 7 }]);
    // or straight across the roofs to the finishing line, on the warm air above the kitchens
    k.alt('updraft', { from: 'belfry', to: 'home', weight: 0.35, skill: 0.5 }, [...flight(-6, 43.5, -14, [[138, 64], [118, 62.5], [100, 60], [64, 53.5], [40, 52.5], [20, 47], [-4, 30]]), { p: [43.5, 0.06, -14], w: 7 }]);
    // last lap: the sheets over the axis lie flat on the wind, and beyond them the gulls hold out the Mayor's underpants. Bounce, bounce, bounce, bounce, finish
    { const p = [[AXIS, BELFRY, 152.2], ...FLAGS.map((f) => f.p), PANTS] as [number, number, number][], v = [22, ...FLAGS.map((f) => f.v)];
      k.alt('flags', { from: 'belfry', to: 'finish', weight: 0.6, skill: 0.25, when: 'final', settle: 7 }, [...p.slice(0, -1).flatMap((a, i) => [{ p: a, w: 5, jump: 'hold' as const }, ...hop(a, p[i + 1], v[i])]), { p: PANTS, w: 7, jump: 'hold' }, ...SLING.slice(0, -1).map((q) => ({ p: q, w: 5, air: true })), { p: [48, 0.06, -34.2], w: 8 }]); }
    life(k);
    k.killBelow(-40);
    return k.finish();
  },
};
