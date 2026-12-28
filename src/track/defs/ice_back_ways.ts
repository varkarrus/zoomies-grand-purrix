// BRAIN FREEZE: the roads for bots, for the map and for the paw that brings people back. Main road first, then the other ways, then what the last lap opens.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { along, tag } from './ice.ts';
import * as B from './ice_back_plan.ts';
import { lipNode } from './ice_back_road.ts';
import * as P from './ice_plan.ts';

const { Y, Z, FISH } = P, { STRAW, DOCK, STEPS, GERALD, OVER, LID, CHERRY } = B;
const N = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
const sub = (f: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: P.sub(f, 0, P.subFloor(f)), w: 6, ...o });
/** The front's roads, the other way round. */
const back = (stops: P.Stop[], every: number): RouteNode[] => along([...stops].reverse(), every);

export function ways(k: TrackKit, S: Pipe): void {
  const home = along(B.HOME, 14), i0 = home.findIndex((q) => q.p[0] < P.LINE[0] + 1), hall = along(B.HALL, 13), bend = back(P.BEND, 13), wood = back(P.WOOD, 12), ridge = back(P.TERRACE, 12); bend[3].tag = 'hotel'; wood[1].tag = 'shore';
  tag(hall, -76, 10, 'camp'); tag(hall, -40, Z, 'jaws'); tag(hall, 60, Z, 'tail');
  const sip = S.nodes({ from: 1, to: S.length - 3, every: 7, w: 4, deg: B.twist }); sip[2].tag = 'sip';
  k.main([...home.slice(i0, -1), N([-196, STRAW.top, 37.4], 7, { tag: 'rim' }), ...[22, 45, 68].map(lipNode), ...sip, ...hall.slice(1, -1),
    N([DOCK.x1 - 1.2, Y.cave, Z], 7, { climb: true, tag: 'dock' }), N([DOCK.x1 + 4, DOCK.y1, Z], 7, { tag: 'loft' }), N([DOCK.x2 - 1.2, DOCK.y1, Z], 7, { climb: true }), N([DOCK.x2 + 2.4, DOCK.y2, Z], 6, { tag: 'stern' }), N([122, -35.3, Z], 6), sub(147, { tag: 'aboard' }), sub(128), N([P.sub(B.HATCH.f)[0] - 1.2, P.sub(B.HATCH.f)[1] - 0.5, Z - 1.6], 5, { climb: true, tag: 'hatch' }), N([P.sub(B.HATCH.f)[0] + 5, P.sub(B.HATCH.f)[1] + B.HATCH.h, Z - 1.4], 5), sub(92), sub(80), sub(55), sub(30, { tag: 'bunks' }), sub(6), N([277, Y.nose, Z], 7, { tag: 'tongue' }), ...bend.slice(0, -1),
    N([288, Y.lake, P.LAKE.z], 9, { tag: 'lake' }), N([262, Y.lake, P.LAKE.z], 9), ...wood.slice(0, -1), N([GERALD[0] + 3, 7.4, GERALD[2]], 6, { air: true, tag: 'gerald' }), N([122, STEPS[0].y, -18], 7, { tag: 'step' }), N([STEPS[1].x + 1.2, STEPS[0].y, -20], 6, { climb: true }), N([108, STEPS[1].y, -21], 7), N([STEPS[2].x + 1.2, STEPS[1].y, -22], 6, { climb: true }), N([90, STEPS[2].y, -22], 7),
    ...ridge.slice(1, -1), N([P.WAFFLE.x + 0.5, Y.waffle, Z], 7, { air: true, tag: 'edge' }), N([-84, 6.9, Z], 8), N([-100, 6.1, Z], 8, { tag: 'landing' })]);
  others(k, S); last(k);
}

function others(k: TrackKit, S: Pipe): void {
  // straight on down the straw instead of round it, out through the bite, and home by his tunnel
  k.alt('bite', { from: 'sip', to: 'jaws', weight: 0.4, skill: 0.45 }, [...S.nodes({ from: 20, to: B.BITE.from - 1, every: 6, w: 3, deg: 0 }).map((q, i, a) => (i === a.length - 1 ? { ...q, air: true } : q)), N([-203, Y.cave + 2, 27], 5), N([-198, Y.cave + 2, 33], 5), ...along([...P.ESCAPE].reverse(), 14, 1), N([-74, Y.cave, 38.4], 4), N([-57, Y.cave, 34.6], 3)]); // past the bottle: both together would be too much of a good thing
  // his hot-water bottle, and up onto the skull
  const ridge = (x: number, o: Partial<RouteNode> = {}): RouteNode => N([x, P.spine(x), Z], 1.8, o);
  k.alt('spine', { from: 'camp', to: 'loft', weight: 0.5, skill: 0.4 }, [N([-74.6, Y.cave, 25], 4), N([-69.6, Y.cave, 34.4], 3), N([-64, Y.cave, 39.4], 2.4), N([B.BOTTLE[0], B.BOTTLE[1] + 0.6, B.BOTTLE[2]], 2.4, { air: true }), N([-40, -60.6, 40.6], 2, { air: true }), ridge(-24), ridge(FISH.neck), ridge(12), ridge(32), ridge(52), ridge(FISH.tail - 2, { jump: 'glide' })]);
  // a crate, a ping, and the crew's own way of sending post
  k.alt('tube', { from: 'stern', to: 'hotel', weight: 0.45, skill: 0.55 }, [N([113.6, DOCK.y2 + 0.2, 45.6], 2.6, { jump: 'hold' }), N([121, -32.1, 46.1], 2.4), N([128, -31.5, 46.1], 2), N([133, -31.1, 46.1], 1.6, { air: true }), ...B.TUBE.map((p, i) => N(p, i < 4 ? 3 : 7, { air: true }))]); // slim in the tube, wide outside: that keeps its golden sardine in the post, where the slip says it is
  k.alt('luge', { from: 'tongue', to: 'lake', weight: 0.4, skill: 0.2 }, [N([294, Y.nose, 40.4], 5), ...along(B.LUGE, 13, 1.2).slice(0, -1)]);
  k.alt('cherry', { from: 'step', to: 'landing', weight: 0.35, skill: 0.6 }, [N([STEPS[1].x + 1.2, STEPS[0].y, -23.4], 4, { climb: true }), N([106, STEPS[1].y, -27], 4), N([STEPS[2].x + 1.2, STEPS[1].y, -30], 3, { climb: true }), N([89, Y.crest, -32.5], 3), N([83, Y.crest, -34.6], 3), N([OVER.x + 1.2, Y.crest, OVER.z], 4, { climb: true }), N([OVER.x - 4.4, Y.top, OVER.z], 3), N([LID.at[0], Y.top, -34.6], 3), N([CHERRY[0] + 3, Y.top + 1, CHERRY[2] - 0.6], 2.4), N([CHERRY[0] - 2, Y.top + 1.9, CHERRY[2] + 1.5], 1.6, { air: true }) /* where the golden sardine hides (see ice.ts) */, ...B.SPRING.map((p) => N(p, 4, { air: true })), ...B.HOOPS.map(([x, y, z]) => N([x, y, z], 6, { air: true })), N([-95, 6.2, 37.6], 7)]);
  k.alt('melt', { from: 'step', to: 'landing', weight: 0 }, [N([33, 44, -27], 5, { air: true }), ...P.RUNNY.slice(1).map((q) => N(q.p, q.p[0] === -61 ? 1.6 : 6.4))]); // for whoever does not glide
}

/** The ice lets go: water comes up under her tail and takes everybody along, and what goes in at the back comes out at the front: onto the wave (ice_back_wave.ts) instead of round the bend. */
function last(k: TrackKit): void {
  k.alt('geyser', { from: 'tail', to: 'aboard', when: 'final', settle: 1, weight: 1, skill: 0 }, [N([72, Y.cave, Z], 9), N([80, Y.cave, Z], 9, { air: true }), ...B.SPOUT.slice(0, -1).map((p) => N(p, 5, { air: true }))]);
  k.zone('cannon', [84, Y.cave + 13, Z], [6, 28, 46], { path: B.SPOUT, power: (c) => Math.min(1.9, 1.7 * c.pace! ** -2), when: (_t, c) => c.finalT >= 1 });
  const { WAVE, BARREL, SPILL } = B, round = along(BARREL.slice(2), 11);
  k.alt('fired', { from: 'bunks', to: 'shore', when: 'final', settle: 1, weight: 1, skill: 0 }, [sub(16, { air: true }), ...B.FIRED.map((p) => N(p, 5, { air: true })), ...round.slice(1).map((q) => ({ ...q, w: WAVE.w - 1.6 })), N([WAVE.to + 0.6, WAVE.y1, WAVE.z - WAVE.r], 6.4, { air: true, tag: 'lip' }), ...along(SPILL, 11).slice(0, -1), N([SPILL[4].p[0] + 0.8, SPILL[4].p[1] + 0.2, SPILL[4].p[2] - 0.1], 6.4, { air: true })]);
  k.zone('cannon', P.sub(12, 0, 6), [18, 20, 5], { path: B.FIRED, power: (c) => 0.9 * c.pace! ** -0.6, rot: [P.SUB.pitch, P.SUB.yaw, 0], when: (_t, c) => c.finalT >= 1 });
}
