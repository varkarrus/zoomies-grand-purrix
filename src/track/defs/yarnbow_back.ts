// UNRAVELLED. The Backside of Yarnbow Road: somebody has found the loose end of the rainbow and is pulling. It is an hour before sunrise, and the start looks straight at it.
//
// All pieces are laid out by the front's plan (yarnbow_plan.ts) and driven towards smaller distances; the numbers below are the runner's. A lap is 1591 units, 45 s at 150 cc.
//      s
//      0   gate, straight into the sun, two swells, last bend to the left
//    210   the cat's cradle, the golden string from its other end; the scenic route turns off to the left
//    400   over the planet with the pole, or through the moth hole
//    530   the ring of Saturn, or the narrow inner one
//    685   THE MILKY WAY: the road ends at the ring, a stream of stars carries everybody 24 up over the cut thread, through four star rings
//    790   corkscrew and loop, both downhill; the crochet hook in the middle of it is a rail
//   1035   second ear
//   1150   THE COLOURS PART TWICE: green goes straight through the middle and is the shortest, three colours on either side fly over or under it, with pads
//   1370   first ear, round what is left of the orange planet
//   1510   THE WAVE: the hill of the start stands on end, 36 up a road that has a gravity of its own; or one button throws you over it
//
// Seconds the other ways save a good runner at 50, 100, 150 and 200 cc:
//   moth    2.5 1.4 1.4 0.8     string  2.3 1.3 1.1 1.7     catsini  1.7 1.9 1.4 1.0     hook  -0.6 0.4 -0.2 0.0     button  0.9 0.9 0.6 0.4
//   over and under, one and two   0.3 to 0.9, laps one and two          scenic  -1.8 -1.9 -0.1 1.2
// LAST LAP: while the leader is far away the two halves are pulled out. Every colour is now a single thread; the outer ones are longer and have more pads (0.4 to 1.6).
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { kills } from './yarnbow.ts';
import { CREST, FOOT, FOOT_Y, hook, level, parting, stream, TOP_Y, wave } from './yarnbow_back_road.ts';
import { DAWN, dawnShow, wool } from './yarnbow_back_show.ts';
import { YARN } from './yarnbow_looks.ts';
import { sleeper, SLEEPER } from './yarnbow_night.ts';
import { at, CHIN_Y, J, KNIT, lane, M, SPLIT, spot } from './yarnbow_plan.ts';
import { scenic } from './yarnbow_scenic.ts';
import { cradle, gate, moonAndHook, poleSights, saturn } from './yarnbow_sights.ts';
import { ease, from, hem, mix, path, restart, studs } from './yarnbow_shapes.ts';
import type { Alt } from './yarnbow_shapes.ts';
import { cradleSpan, loopAndHook, planet, ring } from './yarnbow_space.ts';

export const track: TrackDef = {
  info: INFO['yarnbow-b'],
  build() {
    const k = new TrackKit(INFO['yarnbow-b'], DAWN); wool(k); const alts: Alt[] = []; restart();
    const RB = { mat: 'rainbow', under: 'purl' }, pole = planet(k, alts, true), web = cradleSpan(k, alts, true), home = path(k, level, J, CREST, { ...RB, ends: 'none' }), up = wave(k, alts), ear = path(k, level, FOOT, SPLIT, { ...RB, ends: 'end' });
    hem(k, ear, 1, M.brow - FOOT + 4, -1, YARN[0], { r: 0.6, up: 0 }); // the outside of the first ear and the way to the button: everybody comes down here with all the speed of seven boosts
    hem(k, home, 1, M.straight - J + 2, -1, YARN[0], { r: 0.6, up: 0, down: 9 }); // the outside of the last bend, which here is the first one
    const middle = parting(k, alts), second = path(k, lane, KNIT, M.loop - 5.9, { ...RB, ends: 'start' }), tumble = loopAndHook(k, true), over = stream(k), around = ring(k, alts, true); hook(k, alts); scenic(k, alts, true);
    hem(k, second, 0.5, 48, -1, YARN[0], { r: 0.6, up: 0, down: 12 });
    let start = 0; { let b = 1e9; const q = at(0); for (const f of home.frames) { const d = Math.hypot(f.pos.x - q.x, f.pos.z - q.z); if (d < b) { b = d; start = f.s; } } }
    gate(k, 'UNRAVELLED', true); moonAndHook(k, true); saturn(k); poleSights(k); cradle(k); dawnShow(k); sleeper(k, SLEEPER, 260, [-60, 58, -150], [[30, 53, -222], [-72, 58, -132]]); studs(k, alts);

    const slimmer = (n: RouteNode[]): RouteNode[] => { for (const q of n) q.w = Math.max(2.4, q.w! - 1.4); return n; };
    const A = slimmer(home.nodes(2, start, 10).reverse()), Z = slimmer(home.nodes(start + 8, home.length - 2, 9).reverse()), E = slimmer(ear.nodes(2, ear.length - 2, 9).reverse()), B = slimmer(second.nodes(2, second.length - 1, 9).reverse());
    B.forEach((n, i) => { n.w = Math.min(n.w!, mix(2.4, 7.4, ease(((B.length - 1 - i) * 9) / 48))); }); E.forEach((n, i) => { n.w = Math.min(n.w!, mix(2.4, 7.4, ease((i * 9) / 40))); });
    const N = [...A, ...web, ...pole, ...around, ...over, ...tumble, ...B, ...middle, ...E, ...up, ...Z], tag = (p: V3, t: string): void => { let b = 1e9, r = N[0]; for (const q of N) { const d = Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]); if (d < b) { b = d; r = q; } } r.tag = t; }, mark = (s: number, y: number, t: string): void => tag(from(at(s), y, 0, 0, 0), t);
    mark(M.jowl + 4, 58, 'jowl'); mark(M.cradle + 145, 57, 'pass'); mark(M.pole + 107, CHIN_Y, 'chin'); mark(M.pole - 18, CHIN_Y, 'ringout'); mark(M.pole - 36, CHIN_Y + 1.5, 'ringend'); mark(M.land + 8, 62, 'edge'); tag(from(at(M.loop + 3), 60, 0, 0, 0), 'hooked');
    tag(spot(KNIT + 42), 'knit'); tag(spot(SPLIT + 104), 'between'); tag(spot(SPLIT + 121), 'second'); tag(spot(SPLIT - 60), 'split'); mark(FOOT + 51, FOOT_Y, 'foot'); mark(CREST - 22, TOP_Y, 'crest');
    k.start(spot(0), at(0).yaw + 180, { width: 10 }); k.main(N); for (const a of alts) k.alt(a.name, a, a.nodes); kills(k);
    return k.killBelow(4).flyover( // the kitten at work, from over the road that it is after; up the stream of stars; along the straight into the sunrise
      { from: [-70, 92, 176], to: [70, 74, 176], lookFrom: [110, 52, 122], lookTo: [250, 78, 160], dur: 4.5 },
      { from: [-236, 58, -170], to: [-226, 104, -84], lookFrom: [-186, 74, -100], lookTo: [-168, 92, -10], dur: 4 },
      { from: [128, 96, 92], to: [156, 74, 40], lookFrom: [164, 62, 10], lookTo: [168, 64, -60], dur: 4 }).finish();
  },
};
