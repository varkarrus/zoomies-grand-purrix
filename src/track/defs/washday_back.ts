// TUMBLE DRY. The Backside of Washday Heights: a storm is coming, and the whole street is taking its washing in. The town is the one of
// washday.ts, driven the other way round; what is new hangs in the air, or lies under the piazza. The lap is 1486 units, 36 s at 150 cc.
//
// The lap (distance, place, heading and turns, height, half-width):
//      0  PIAZZA            -x past the fountain, right into the court                           y 0           9
//    100  THE STORM         +z up the steps, off the lip: two columns of wind over the roofs     y 8 -> 63     6
//    255  BELFRY            round the bell and down the ramp, out by the portal                  y 60 -> 51    5
//    400  THE RIDGE         -x along the roof ridge, over the gap                                y 51 -> 48    5
//    490  WASHBOARD         slide down it                                                        y 48 -> 40    6
//    530  TERRACES          left R 26, leap over the street of mattresses, left R 26             y 40          8
//    665  NONNA'S FLAT      in over the balcony, out through the window                          y 41          5
//    730  MARKET            +x down over the awnings                                             y 38 -> 32    6
//    810  CARPET BEND       right, R 22, 180 degrees, round the dovecote                         y 32 -> 30    8
//    870  WASHING LANE      -x under the tarpaulins                                              y 30 -> 26    8
//    980  FLUME             the wash-house bend, banked, and then through the open door of the washing machine  y 26 -> -10   6
//   1090  THE DRAIN         +x under the piazza, where all the lost socks are; the water pushes  y -12         6
//   1290  SEA BEND          right, out over the water and back                                   y -12 -> 0    7
//   1390  PROMENADE         -x along the sea wall, home                                          y 0           8
//
// The other ways (against the main road, 150 cc, a good bot):
//   oldroad   past the flume, over the first roofs and down the broad stairs: the same time, and the banisters are rails
//   nave      the same roofs, then the arcade and through Santa Gatta, four narrow leaps: 1.8 s
//   line      hold on to the washing line while Nonna pulls it in, with the socks, from the ridge to her balcony: 2 s
//   tarps     for those who fall out of the wind: tarpaulins, a roof and the ivy, on foot: loses 2 s
//   sheets    LAST LAP ONLY, and in the way of everybody: the wind lays a rug on the steps and blows three sheets out straight, each a ramp up to
//             the next. The climb is 1.2 s quicker than in the storm of the laps before, 0.5 s at 200 cc
//
// washday_back_plan.ts    the numbers that several parts need: flume, drain, columns, sheets, sea bend
// washday_back_climb.ts   court, storm, and all the nets that keep the ways apart
// washday_back_drain.ts   piazza, cellar, belvedere, drain
// washday_back_ways.ts    ridge doors, washboard, ironing, market, the line that is pulled in
// washday_back_storm.ts   sky, and the last lap
// washday_back_life.ts    dressing, jokes, items
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { carpetBend, lane, nonna, terraces } from './washday_high.ts';
import { arcade, church, roofs, stairs, washhouse } from './washday_low.ts';
import { BELFRY, onRidge, ridge, tower } from './washday_top.ts';
import { land } from './washday_land.ts';
import { court, nets, onFoot, storm, upward } from './washday_back_climb.ts';
import { belvedere, cellar, drain, square } from './washday_back_drain.ts';
import { PULLED, doors, ironing, market, overMarket, pulled, rim, washboard } from './washday_back_ways.ts';
import { life } from './washday_back_life.ts';
import { STORM, onSheets, sheets } from './washday_back_storm.ts';
import { paints } from './washday_town.ts';

export const info = INFO['washday-b'];

/** The same stretch the other way round. What a node says is about what comes after it, so flags do not survive that. */
const back = (N: RouteNode[]): RouteNode[] => N.map(({ p, w }) => ({ p, w })).reverse();

export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STORM); paints(k); land(k);
    k.mat('shut', { tex: 'planks', color: '#4f9a86', color2: '#2f6a60', scale: 7 }); k.mat('tarp', { tex: 'stripes', color: '#3f78b8', color2: '#f4efe2', scale: 6, double: true }); k.mat('arrow', { color: '#ffffff', double: true, foot: 'tile' }); k.mat('slide', { tex: 'tiles', color: '#cfe8ee', scale: 6 }); k.mat('drain', { tex: 'stoneblocks', color: '#a8a4b0', scale: 7 }); k.mat('brick', { tex: 'brick', color: '#b0735a', scale: 8 }); k.mat('board', { tex: 'planks', color: '#dfe8ee', scale: 5 }); k.mat('ironing', { tex: 'dots', color: '#e8eef6', scale: 4 });
    k.matLike('awnGold2', 'awnGold', { surf: { type: 'bounce', power: 25, oneWay: true, foot: 'cloth' } });
    const S = square(k); cellar(k); court(k); storm(k); const T = tower(k, true), R = ridge(k); doors(k); washboard(k); const E = terraces(k); rim(k); ironing(k); nonna(k); market(k); const C = carpetBend(k), L = lane(k, true), W = washhouse(k, true); belvedere(k); const D = drain(k);
    const P = church(k, true); stairs(k); const F = roofs(k, true); arcade(k, true); pulled(k); sheets(k); nets(k);
    const gap = (d: number, y: number, jump = false): RouteNode => ({ p: onRidge(d, y), w: 5, ...(jump ? { jump: 'hold' as const } : {}) });
    const terrace = back(E.slice(1)), a = terrace.findIndex((n) => n.p[2] < 170), wash = back(W), fork = wash.findIndex((n) => n.p[2] < 63);
    const main: RouteNode[] = [...S, ...upward(), { p: [-6.7, BELFRY, 166], w: 5 }, ...back(T.slice(1, -2)), { p: [-9.5, 51.5, 173.3], w: 6 },
      gap(144, 51.4), gap(138, 50.5), gap(131.8, 49.8, true), gap(121, 49.4), gap(115.5, 48.9), { ...gap(110, 48.4), tag: 'doors' }, gap(104, 48.4), gap(98, 48.2), gap(94, 47.9), { p: [-101, 47.4, 224], w: 5.5 }, { p: [-117.5, 40.4, 224], w: 6 },
      ...terrace.slice(1, a).filter((n) => n.p[2] > 197 && n.p[0] < -120), { p: [-142, 39, 191], w: 7, jump: 'hold' }, { p: [-142, 40, 170], w: 7 }, ...terrace.slice(a).filter((n) => n.p[2] < 168), { p: [-111, 38, 130], w: 7 }, { p: [-105, 38.4, 130], w: 3.6 }, { p: [-97.4, 40.1, 130], w: 3.6, jump: 'hold' }, { p: [-83, 41, 130], w: 5, tag: 'balcony' },
      ...overMarket(), ...back(C), ...back(L), ...wash.slice(0, fork), { p: [-82.4, 20.7, 59.5], w: 7, tag: 'fork' }, ...D];
    k.start([50, 0.06, -34.2], 270, { width: 10 }); k.main(main);
    const old: RouteNode[] = [...wash.slice(fork + 1), { p: [-50, 20.5, 38], w: 7 }, ...back(F.slice(3)), { p: [-14, 22.5, 38], w: 5 }, { p: [0, 22.9, 38], w: 5 }, { p: [10, 21.9, 38], w: 5 }];
    k.alt('oldroad', { from: 'fork', to: 'merge', weight: 0.4, skill: 0.1 }, [...old, { p: [24.5, 20.4, 38], w: 5, jump: 'hold' }, { p: [41, 20, 38], w: 6 }, { p: [50, 20, 38], w: 7 }, { p: [71, 14, 38], w: 7 }, { p: [91.4, 8.2, 38], w: 7 }, ...back(P).slice(1)]);
    k.alt('nave', { from: 'fork', to: 'home', weight: 0.35, skill: 0.4 }, [...old, { p: [20, 20.3, 33], w: 4, air: true }, { p: [36, 16, 26], w: 4 }, { p: [55, 15.8, 25], w: 4, air: true }, { p: [70, 8, 26], w: 4 }, { p: [84, 8.1, 29], w: 4.5 }, { p: [94.5, 8.4, 26.5], w: 4 }, { p: [100.5, 8.6, 15], w: 4 }, { p: [103.4, 8.6, 3], w: 4 }, { p: [102.6, 8.6, -8], w: 4 }, { p: [98, 9.2, -19], w: 3.5, air: true }, { p: [88, 0.06, -33], w: 5 }]);
    k.alt('tarps', { from: 'lip', to: 'belfry', weight: 0.1, skill: 0.1 }, onFoot());
    k.alt('line', { from: 'doors', to: 'balcony', weight: 0.4, skill: 0.5 }, [{ p: onRidge(101.5, 48.42, 97.8), w: 3, jump: 'tap' }, ...PULLED.map((p: V3, i) => ({ p, w: 2, ...(i === 3 ? { air: true } : { rail: true }) /* the tracker believes that somebody is on a rail if it can find him between two of them: a leap from the middle of the road counts as well */ }))]);
    k.alt('sheets', { from: 'steps', to: 'belfry', weight: 0.7, skill: 0.1, when: 'final', settle: 1.7 }, onSheets());
    life(k);
    const track = k.killBelow(-30).finish(); track.spectators = track.spectators.filter((s) => s.pose === 'sit' || s.pose === 'wave'); // whoever was only lying about has gone in before the rain
    return track;
  },
};
