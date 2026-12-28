// CATLANTIS RISING. The Backside of Catlantis: the end of the same beach day, the road the other way round, and the wand is somewhere else.
//
// THE LAP (units along the main road; heights in brackets)
//      0  PROMENADE   into the sun (6)
//     98  THE BANK    left, down on to the sand and out into the sea on a bank that was not there this morning (4 -> 10)
//    205  THE WAND    two mercats hold it. Leap, hold, through it; the bubble closes and the way down is sixty units long (-50)
//    320  THE FOREST  the front's kelp backwards, in under the tail of the fishbone and out through its mouth
//    470  GANGPLANK   up the bow of the Catty Sark, along her deck, one leap at half weight up to the terrace (-52 -> -42 -> -36)
//    600  THE COURT   round Purrseidon, through the hall, off the front of the temple and past the fountain (-36 -> -52)
//    880  THE MAT     the set piece: the longest scratching mat there is hangs from the end of the pier. Up it, out of the sea (-52 -> 8)
//    990  the pier, the castles and the promenade, home
// OTHER WAYS (from .. to)
//   bones     bank .. wreck       go on gliding: along the back of the fishbone, over its head, and leap on to the deck
//   town      forest .. court     the lower town, and up on to the terrace off the fishmonger's cushion
//   jellies   forest .. plaza     three jellyfish, a beam, the roof of the temple and off its front
//   cellar    bow .. plaza        through the hold and the cellar under the throne, out by the cat flap
//   parasols  pier .. promenade   across the bay on four parasols
// LAST LAP  the city comes up by sixty units with everything on it ('risen'). The wand now leads on to a doormat, a plank closes the gap behind the wreck, everybody weighs what he weighs again, and from the plaza one
//           walks on to the pier. What is under water on the first laps is therefore built in pieces that move (`risen()` in catlantis_back_plan.ts). Cellar and town are shut.
//
// Files: catlantis_back_plan (where everything is), _look (paints and light), _sea (ground, water, weight), _sets (what is new), _life (who is there, items, pads, sound). The rest is built by the front's own files.
import type { RouteNode, TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { bayParasols, castles, loafMountain, promenade, startArch, sunbathers } from './catlantis_beach.ts';
import { BACK, bones, forest, fountain, garden, oldTown, plaza, ship, temple, town } from './catlantis_city.ts';
import { beachLife, skyline } from './catlantis_life.ts';
import * as P from './catlantis_plan.ts';
import { paints, STYLE } from './catlantis_back_look.ts';
import { BANK, BEAM, CELLAR, d, e, HOPS, JELLIES, LIP, MAT, reversed, risen, RISE, up } from './catlantis_back_plan.ts';
import { bed, comeBack, sea } from './catlantis_back_sea.ts';
import { airbed, boards, bridge, cellar, drift, flap, gangplank, jellies, mat, pierHead, pours, sandbank } from './catlantis_back_sets.ts';
import { game, seaLife, shoreLife } from './catlantis_back_life.ts';
const { E, EDGE, KELP, STREET, Y } = P;

const turned = (steps: P.Step[]): RouteNode[] => P.nodes(steps.map((q) => ({ ...q, tag: undefined }))).reverse().map((n) => { const { tag: _none, ...r } = n; return r; });
const tag = (n: RouteNode, name: string): RouteNode => ({ ...n, tag: name });

function roads(k: TrackKit): void {
  const bank = P.nodes(BANK), kelp = turned(KELP.slice(1, 17)), court = turned(P.COURT), n = (p: RouteNode['p'], w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
  bank[bank.length - 1] = { ...bank[bank.length - 1], jump: 'hold', tag: 'wand' };
  kelp[1] = tag(kelp[1], 'town'); kelp[kelp.length - 5] = tag(kelp[kelp.length - 5], 'jellies'); kelp[kelp.length - 1] = tag(kelp[kelp.length - 1], 'cellar'); const cat = court.findIndex((_q, i) => i === court.length - 2); court[cat] = tag(court[cat], 'court');
  // everything between the wand and the pier, as it lies on the bottom of the sea
  const deep: RouteNode[] = [...kelp, n(d(126, 1.5, Y.bed), 7), n(d(117, 5.6, Y.bed), 5), n(d(104, 4, -47.4), 4), n(d(92, 2.6, -42.6), 4), n(d(84, 2.6, Y.deck), 4), n(d(68, 2.6, Y.deck), 4), n(d(50, 1, Y.deck), 5)];
  const inside: RouteNode[] = [n(d(-15, 0, Y.hall), 7), ...court, n(e(226, 0, Y.hall), 6), n(e(210, 0, Y.hall), 6)], square: RouteNode[] = [n(e(140, -13, Y.bed), 7), n(e(122, -12.5, Y.bed), 7), n(e(104, -7, Y.bed), 7), n(e(84, -1, Y.bed), 8), n(e(62, 0, Y.bed), 8), n(e(44, 0, Y.bed), 8)];
  const front = 196.4, pier = turned(P.PIER), sand = turned(P.CASTLES), prom = turned(P.PROMENADE.slice(6)); pier[1] = tag(pier[1], 'pier'); pier[3] = tag(pier[3], 'parasols'); prom[4] = tag(prom[4], 'prom');
  k.main([...bank, n([LIP.x, 14, 100], 6, { air: true }), n([LIP.x, 1, 138], 6, { air: true, tag: 'splash' }), ...deep.map((q, i) => (i === deep.length - 1 ? tag(q, 'deck') : q)), n(d(31, 0, Y.deck), 5, { jump: 'hold' }), n(d(-5, 0, Y.hall), 6), ...inside, tag(n(e(front, 0, Y.hall), 6, { air: true }), 'front'), n(e(157, -5, Y.bed), 8), ...square.map((q, i) => (i === 2 ? tag(q, 'square') : q)), n(e(36, 0, Y.bed), 8), ...MAT.slice(1).map((m): RouteNode => ({ p: m.p, w: m.w - 1, up: m.up })), ...pier.slice(1), ...sand.slice(1), ...prom.slice(1, -1)]);
  // the last lap: the same places in the evening sun, no gap before the terrace, no climb to the pier
  k.alt('risen', { from: 'spit', to: 'pier', when: 'final', instead: true, settle: (RISE.from + RISE.till) / 2 }, [...bank.slice(-3).map(({ tag: _t, ...q }) => q), ...[...deep, n(d(30, 0, Y.deck), 4), n(d(14, 0, Y.deck + 3), 4), n(d(-5, 0, Y.hall), 6), ...inside, n(e(front, 0, Y.hall), 6, { air: true }), n(e(168, -4, Y.bed), 8), ...square].map(up), n(e(24, 0, Y.pier), 7), n(e(6, 0, Y.pier), 6), n(e(-4, 0, Y.pier), 5.5)]);
  // whoever goes on gliding after the dive comes down on the back of the fish, runs forward over its head and leaps on to the wreck. The two ways part at the surface of the sea: further up they are one
  k.alt('bones', { from: 'splash', to: 'deck', when: 'early', weight: 0.5, skill: 0.4 }, [n([LIP.x + 1, -13, 168], 5, { air: true }), ...reversed(BACK).slice(2, -2).map((p, i, l) => n(p, i > l.length - 4 ? 4 : 2.3, { ...(i < 1 ? { air: true } : {}), ...(i === l.length - 1 ? { jump: 'hold' as const } : {}) })), n(d(104, 1.6, -31), 5, { air: true }), n(d(66, 2.4, Y.deck), 4)]);
  k.alt('cellar', { from: 'cellar', to: 'square', when: 'early', weight: 0.5, skill: 0.2 }, [n(d(118, 0, Y.bed), 4), n(d(98, 0, Y.bed), 3), n(d(88, 0, Y.deck - 8.2), 3.4), n(d(56, 0, Y.deck - 8.2), 4), n(d(35, 0, Y.deck - 8.2), 4), n(d(26, 0, Y.deck - 9.5), 4), n(d(12, 0, Y.bed), 5), ...CELLAR.map(([f, s]) => n(e(f, s, Y.bed), 4)), n(e(180, -2, Y.bed), 5), n(e(160, -8, Y.bed), 5), n(e(140, -13, Y.bed), 5)]);
  k.alt('jellies', { from: 'jellies', to: 'square', when: 'early', weight: 0.4, skill: 0.6 }, [...([[164, -4, 6], [155, 3.5, 5], [150, 8, 4], [142, 12.3, 3.5], [134, 14.5, 3.5], [126, 15.4, 3.5]] as const).map(([f, s, w]) => { const [x, , z] = d(f, s, 0); return n([x, P.ground(x, z), z], w); }), ...JELLIES.map((j) => n(d(j.at[0], j.at[1], j.y + 1.2), 4, { air: true })), ...BEAM.map(([f, s]) => n(e(f, s, Y.roof), 2.4)), n(e(212, 0, Y.roof), 5), n(e(196.4, 0, Y.roof), 5, { air: true }), n(e(146, -9, Y.bed), 7), n(e(122, -12.5, Y.bed), 7)]);
  const lane = reversed(STREET).slice(3).filter((_q, i) => i % 2 === 0).map((q) => n(P.p3(q), 4.5)); k.alt('town', { from: 'town', to: 'court', when: 'early', weight: 0.5, skill: 0.3 }, [n([-230, Y.bed + 1, 190], 6), n([-219, Y.bed, 198.5], 5), ...lane, n(d(15, -30, Y.bed + 1), 4, { air: true }), n(d(-13, -24, Y.hall), 4), n(d(-26, -23, Y.hall), 4)]);
  k.alt('parasols', { from: 'parasols', to: 'prom', weight: 0.6, skill: 0.45 }, [n(P.at(P.PIER[2], 2, -2, 4.8), 3), n(P.at(P.PIER[2], -7, -5.6, 4.2), 2.4, { jump: 'tap' }), ...HOPS.map((h) => n([h.at[0], h.top - 0.8, h.at[1]], 4, { air: true })), n([56, Y.prom, 9], 5)]);
}

export const track: TrackDef = {
  info: INFO['catlantis-b'],
  build() {
    const k = new TrackKit(INFO['catlantis-b'], STYLE); paints(k); bed(k); sea(k);
    promenade(k); startArch(k); skyline(k); loafMountain(k, { at: [430, -6, -60], rot: -84, size: 1.5 }); castles(k); bayParasols(k, HOPS); sunbathers(k, { board: false }); sandbank(k); airbed(k); pierHead(k); mat(k);
    risen(k, 'plaza', P.from(E, P.PLAZA.z), () => plaza(k, { air: false })); fountain(k);
    risen(k, 'temple', P.from(E, 240), () => { temple(k, { base: false, beam: 4.4 }); cellar(k); }); flap(k); bridge(k); pours(k);
    risen(k, 'wreck', P.from(EDGE, 60), () => { ship(k); gangplank(k); }); risen(k, 'town', STREET[10], () => town(k)); risen(k, 'forest', KELP[9], () => { forest(k); bones(k, -1); }); risen(k, 'oldtown', KELP[4], () => oldTown(k, { body: 22.8 })); risen(k, 'garden', P.from(EDGE, 60), () => garden(k)); jellies(k);
    boards(k); drift(k); beachLife(k, { signs: false }); shoreLife(k); seaLife(k); game(k);
    roads(k); k.start([LIP.x + 143.7, Y.prom, 0], -90, { width: 11 }); k.killBelow(-80);
    return comeBack(k.finish());
  },
};
