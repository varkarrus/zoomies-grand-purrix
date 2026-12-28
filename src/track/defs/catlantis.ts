// CATLANTIS. A beach day that goes under. One lap (units along the main road, 150 cc: 34 s):
//
//      0  PROMENADE   black and white waves, huts, Loaf Mountain ahead                  y 6
//    145  parasols -> pier       bounce over the bay on four parasols
//    175  CASTLES     round the bay through two sand gates                              y 2.4
//    342  PIER        up to the giant bubble wand; hold the leap and go through it      y 8
//    433  THE DIVE    half the weight from here on, and a bubble round everybody        y 8 -> -52
//      -  wand -> deck           "the roof": glide on, let the fountain lift you, over the temple
//    500  PLAZA       a cat in small stones, round the fountain                         y -52
//    615  TEMPLE      up sixteen units of sisal, through the hall, past the god         y -36
//    760  THE EDGE    leap to the wreck                                                 y -42
//      -  court -> join          "the lower town": off the corner of the terrace, along the street
//      -  court -> join          "the fork in the road": last lap only; he knocks it over himself
//      -  edge -> kelp           "Davy Jones' litter": run off the edge without leaping, through the hull
//      -  deck -> join           "crow's nest": up the mast, glide over the kelp
//      -  deck -> geyser         "the bones": hold the leap off the bow, on to the head of the fishbone and along its back
//    890  KELP        in through the mouth of a fishbone as long as a street, with the current, right and left   y -52 .. -48
//   1080  GEYSER      up, out of the bubble, over the surf, home                        y -48 -> 6
//
// Places: catlantis_plan.ts. Paints: catlantis_look.ts. Things: catlantis_parts.ts. Where they stand: catlantis_beach.ts, _city.ts, _sea.ts. Who lives there: catlantis_life.ts.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { bayParasols, castles, HOPS, loafMountain, pierAndWand, promenade, splashdown, startArch, sunbathers } from './catlantis_beach.ts';
import { BACK, bones, forest, garden, god, oldTown, plaza, ship, temple, theFork, TOPPLE, town } from './catlantis_city.ts';
import { mats, STYLE } from './catlantis_look.ts';
import { geyser } from './catlantis_parts.ts';
import * as P from './catlantis_plan.ts';
import { beachLife, game, seaLife, skyline, wave } from './catlantis_life.ts';
import { ground, surface, water } from './catlantis_sea.ts';
const { E, EDGE, BOW, GEYSER, SPLASH, Y, WALL: W } = P;

const n = (s: P.Spot, f: number, side: number, y: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: P.at(s, f, side, y), w: 7, ...o });

function roads(k: TrackKit): void {
  const G = GEYSER, beach = [...P.PROMENADE, ...P.CASTLES.slice(1), ...P.PIER.slice(1)], i0 = beach.findIndex((q) => q.tag === 'line'), nodes = P.nodes(beach); nodes[nodes.length - 5] = { ...nodes[nodes.length - 5], tag: 'pier' }; nodes[nodes.length - 1] = { ...nodes[nodes.length - 1], jump: 'hold', tag: 'wand' };
  const flight: V3[] = [[G.x, G.y + 26, G.z - 3], [G.x + 2, -2, G.z - 14], [G.x + 6, 20, G.z - 44], [G.x + 18, 24, G.z - 84], [G.x + 38, 16, 14], [SPLASH.x, SPLASH.y, 0]]; k.zone('cannon', [G.x, G.y + 4, G.z], [22, 14, 12], { path: flight, power: 3 });
  k.zone('cannon', [G.x + 1, G.y + 6, G.z - 17], [56, 18, 40], { path: flight, power: 3 }); // and whoever leaps right over it or swims past: behind it the reef has no way out, so it draws them in
  k.main([...nodes.slice(i0),
    n(E, 28, 0, 9, { air: true }), n(E, 50, 0, -5, { air: true }), n(E, 68, 0, -28, { air: true }), n(E, 82, 0, Y.bed, { w: 12 }), n(E, 98, -5, Y.bed, { w: 10 }), n(E, 116, -11, Y.bed), n(E, P.PLAZA.z, -14, Y.bed), n(E, 156, -11, Y.bed), n(E, 174, -4, Y.bed), n(E, 186, 0, Y.bed),
    n(E, W - 1.3, 0, Y.bed, { climb: true }), n(E, W + 5, 0, Y.hall), n(E, 222, 0, Y.hall), ...P.nodes(P.COURT).slice(0, -1).map((q, i) => (i === 2 ? { ...q, tag: 'throne' } : q)), n(EDGE, -28, 0, Y.hall, { tag: 'court' }), n(EDGE, -14, 0, Y.hall), n(EDGE, -1, 0, Y.hall, { jump: 'hold', tag: 'edge' }),
    n(EDGE, P.WRECK.gap + 14, 1.5, Y.deck, { tag: 'deck', w: 5 }), n(EDGE, P.WRECK.gap + 34, 2, Y.deck, { w: 4 }), n(EDGE, P.WRECK.gap + 50, 0.5, Y.deck, { w: 4 }), n(BOW, -1, 0, Y.deck, { air: true, tag: 'bow', w: 4 }),
    ...P.nodes(P.KELP).slice(0, -1).map((q, i) => (i === 18 ? { ...q, tag: 'out' } : q)), n(G, 0, 0, G.y, { air: true, tag: 'geyser' }), ...[flight[0], flight[2], flight[3], flight[4]].map((p): RouteNode => ({ p, air: true })), ...nodes.slice(0, i0)]);

  const land = (f: number, side: number): RouteNode => { const q = P.from(EDGE, f, side); return { p: [q.x, P.ground(q.x, q.z), q.z], w: 6 }; }; // where both long glides come down, beside the kelp
  const hop = HOPS.map((h): RouteNode => ({ p: [h.at[0], h.top - 0.8, h.at[1]], w: 4, air: true }));
  k.alt('parasols', { from: 'parasols', to: 'pier', weight: 0.7, skill: 0.45 }, [{ p: [38, Y.prom, 3], w: 4 }, { p: [50, Y.prom, 7], w: 4 }, { p: [60.5, Y.prom, 12.4], w: 3, jump: 'tap' }, ...hop, { p: P.p3(P.PIER[1]), w: 5 }]);
  // in the air it keeps to the left of the main road: nothing else tells the race for whom a cat in mid-air has decided, and a bot that is taken for a diver folds its paws
  k.alt('roof', { from: 'wand', to: 'deck', weight: 0.35, skill: 0.85 }, [n(E, -12, 0, Y.pier - 0.6, { w: 4 }), n(E, -0.6, 0, Y.pier, { w: 4, jump: 'glide' }), n(E, 18, 5, 11.5, { air: true }), n(E, 34, 10, 6.8, { air: true }), n(E, 50, 10, 1, { air: true }), n(E, 66, 10, -8, { air: true }), n(E, 86, 8, -14, { air: true }), n(E, 112, 2, -21, { air: true }), n(E, 134, 0, -14, { air: true }), n(E, 158, 0, -7.5, { air: true }), n(E, W - 8, 0, -13, { air: true }), n(E, W + 12, 0, Y.roof, { w: 6 }), n(E, P.NAVE - 6, 0, Y.roof, { w: 5 }), n(E, P.NAVE + 6, -1.5, Y.roof, { w: 2.4 }), n(E, P.NAVE + 15, -8, Y.roof, { w: 2.4 }), n(E, P.NAVE + 20.5, -18, Y.roof, { w: 2.4 }), n(E, P.NAVE + 21, -30, Y.roof, { w: 2.4 }), n(E, P.NAVE + 21, -46, Y.roof, { w: 2.4, jump: 'tap' }), n(EDGE, P.WRECK.gap + 12, 1.5, Y.deck, { w: 5 })]);
  k.alt('litter', { from: 'edge', to: 'kelp', weight: 0.5, skill: 0.2 }, [n(EDGE, -10, 0, Y.hall), n(EDGE, -0.3, 0, Y.hall, { air: true }), n(EDGE, 35, 0, Y.deck - 9.4, { w: 4 }), n(EDGE, 60, 0, Y.deck - 9.4, { w: 4 }), n(EDGE, 84, 0, Y.deck - 9.4, { w: 3 }), n(EDGE, 98, 0, Y.bed, { w: 5 }), n(EDGE, 120, 0, Y.bed)]);
  // whoever holds the leap off the bow comes down on the head of the fish, whoever lets go runs in through its mouth
  k.alt('bones', { from: 'deck', to: 'out', weight: 0.5, skill: 0.4 }, [n(EDGE, 56, 1.4, Y.deck, { w: 4 }), n(EDGE, 74, 0.6, Y.deck, { w: 4 }), n(EDGE, 90.2, 0, Y.deck, { w: 4, jump: 'hold' }), n(EDGE, 108, 0, Y.deck + 8, { air: true }), ...BACK.slice(1, -1).map((p, i): RouteNode => ({ p, w: i < 4 ? 4 : 2.3, ...(i ? {} : { air: true }) })), { p: BACK[BACK.length - 1], w: 2.3, air: true }, { p: [P.KELP[15].x, Y.bed + 14, P.KELP[15].z], w: 6, air: true }, { p: P.p3(P.KELP[17]), w: 7 }]);
  k.alt('nest', { from: 'deck', to: 'join', weight: 0.4, skill: 0.7 }, [n(EDGE, P.WRECK.gap + 26, -3.4, Y.deck, { w: 2.5 }), n(EDGE, P.WRECK.gap + 33, -4.6, Y.deck, { w: 1.6 }), n(EDGE, P.WRECK.gap + 39.6, -4.6, Y.deck, { w: 1.6, climb: true }), n(EDGE, P.WRECK.gap + 43, -4.6, Y.deck + 15, { w: 1.5, jump: 'glide' }), n(EDGE, 120, -30, Y.deck + 7, { air: true }), land(206, -70)]);
  const lane = P.STREET.filter((_q, i) => i > 0 && i % 2 === 0).map((q): RouteNode => ({ p: P.p3(q), w: 4.5 })); k.alt('town', { from: 'court', to: 'join', weight: 0.6, skill: 0.3 }, [n(EDGE, -18, -8, Y.hall, { w: 4 }), n(EDGE, -0.4, -25, Y.hall, { w: 4, air: true }), n(EDGE, 32, -38, Y.bed, { w: 4.5 }), ...lane.slice(1)]);
  const f = P.FORK.foot, on = (d: number, side = 0, up = 0): V3 => { const q = P.at(f, d, side); return [q[0], Y.hall - d * 0.0454 + up, q[2]]; }; /* it leaves the bend early, between the first two columns: there one is already looking the way the fork lies */ k.alt('fork', { from: 'throne', to: 'join', when: 'final', settle: TOPPLE.till + 1, weight: 1.6, skill: 0.4 }, [n(E, P.NAVE + 20.5, -13, Y.hall, { w: 5 }), n(E, P.NAVE + 17.6, -24, Y.hall, { w: 4 }), { p: on(-3), w: 3.4 }, { p: on(13), w: 3 }, { p: on(30), w: 3 }, { p: on(60), w: 3 }, { p: on(88, 1), w: 3.4 }, { p: on(97, 3.13), w: 2 }, { p: on(108, 3.13), w: 2 }, { p: on(126, 3.13, 3.6), w: 2, jump: 'glide' }, land(206, -70)]);
}

export const track: TrackDef = {
  info: INFO.catlantis,
  build() {
    const k = new TrackKit(INFO.catlantis, STYLE); mats(k); ground(k); surface(k); water(k);
    promenade(k); startArch(k); skyline(k); loafMountain(k, { at: [430, -6, -60], rot: -84, size: 1.5 }); castles(k); bayParasols(k); pierAndWand(k); sunbathers(k); splashdown(k);
    plaza(k); temple(k); god(k); theFork(k); ship(k); town(k); forest(k); bones(k); oldTown(k); garden(k); geyser(k, P.p3(GEYSER), { r: 8, h: 47.5 });
    beachLife(k); seaLife(k); wave(k); game(k);
    const s = P.from(SPLASH, P.START); roads(k); k.start(P.p3(s), 90, { width: 11 }); k.killBelow(-80);
    return k.finish();
  },
};
