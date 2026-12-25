// PURRSPECTIVE: gravity is a suggestion. The strange one of Catnip Cup 2, difficulty 5. One lap: 1430 units, 36 to 38 s at 150 cc.
//
// THE LAP (t = distance along the sheet of paper; right / left as the cats see it)
//   start straight   +Z, y 0, 100 long, 18 wide: a terrace under a ceiling on which the others are already running
//   grand stair      dips 8 and curls up (radius 17) into ...
//   the wall         ... a town lying on its side: left, right (radius 18), y 8 to 50; through the city gate and over the curl onto
//   the ceiling      a hanging garden, sloping down from y 65 to 17, back over the start (cats 17 below), diagonal, out over the west side;
//                    on its outside, where nobody runs, a hill town under a great sleeping cat
//   west house       ceiling -> front of a house -> floor: 42 down in 72 units, y -25
//   endless stair    four left flights round a well (radius 16) that seem to climb and end 7 lower, underneath where they began;
//                    hooded cats walk over its colonnade for ever, a nod to Escher's monks. Balls of yarn roll down along the outer kerb,
//                    a thread shows where. Two cushions toss back whoever flies too far.
//                    The last flight runs into the mouth of a yawning stone cat: it breathes in whoever flies at its face, and blows
//                    whoever falls short of the court above back onto it, so that nobody lands at the end of the stairs from there
//   avenue of cats   58 long, y -32, boost pad, to
//   turning tower    a plaza with a ring that turns a quarter every 4.6 s: south to the waterfall, or east to the banister;
//                    a cushion under each gap
//   upward waterfall 54 up along a cliff, over its right shoulder and back onto the feet, y 21
//   rising blocks    an S between radius 17 bends; columns come out of the clouds two seconds ahead
//   ribbon           270 degrees left, radius 32, with half a twist: enters upright, leaves upside down
//   bridge           95 long, hanging from its underside, down to y 19; through the cat flap in mid-air gravity comes back: home
// OTHER WAYS (gain at 150 cc)
//   sideways  bounce pad beside the start straight; down becomes "forward" and you land feet first on the wall's roofs (1.8 to 2 s)
//   roofs     a leap onto the long roof where the road turns off, or up its steps, then the small gate and straight over the ceiling (0.7 to 1.2 s)
//   faith     a trapdoor in the ceiling where the road bends away: 42 down onto a target (1.7 s)
//   planet    out of the first flight onto a tiny planet and across the well (0.5 to 1 s)
//   banister  the tower's other bridge, then a rail round a slender tower, over a landing half way, up to the hub (1.4 to 1.6 s)
//   paw       left off the hub, a hop onto the island in the ribbon, and the cat who lives there bats you over onto the bridge (2 to 2.2 s)
//   underside right from the waterfall onto the lower face of everything: hub, ribbon, and on top of the bridge home (0.9 s)
// LAST LAP: the pale moon over the terrace opens. It is an eye.
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import type { RouteNode, TrackDef } from '../../core/types.ts';
import { east } from './purrspective_east.ts';
import { paperTown } from './purrspective_paper.ts';
import { evening, PANES } from './purrspective_house.ts';
import { life } from './purrspective_life.ts';
import { faceTones, materials, STYLE } from './purrspective_look.ts';
import { lift } from './purrspective_parts.ts';
import { last, nodes, under } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import { paper, plan } from './purrspective_plan.ts';
import type { Plan } from './purrspective_plan.ts';
import { play } from './purrspective_play.ts';
import { sky } from './purrspective_sky.ts';
import { west } from './purrspective_west.ts';

export const track: TrackDef = {
  info: INFO.purrspective,
  build() {
    const k = new TrackKit(INFO.purrspective, STYLE), L = plan();
    PANES.length = 0; materials(k); paperTown(k, L); west(k, L); east(k, L); sky(k); life(k, L); evening(k);
    routes(k, L); play(k, L);
    k.start([0, 0.2, 0], 0, { width: 11 }); k.killBelow(-60);
    return faceTones(k.finish());
  },
};

/** Names the last spot of a road, so that other ways can split off or come back there. */
const lead = (S: Spot[], tag: string): Spot[] => { last(S).node = { ...last(S).node, tag }; return S; };

function routes(k: TrackKit, L: Plan): void {
  const N = (S: Spot[]) => nodes(S, 5, false), S = nodes(L.start.spots), away = last(L.brink), quay = N(L.quay), ribbon = lift(L.ribbon, 0.5); ribbon[6].node = { tag: 'ribbon' };
  for (const [x, t, tag] of [[0, 40, 'terrace'], [0, 158, 'wall'], [40, 222, 'arch'], [-1, 352, 'high']] as const) { const p = paper.on(x, t, 0.2), far = (n: RouteNode) => Math.hypot(n.p[0] - p[0], n.p[1] - p[1], n.p[2] - p[2]); S.reduce((a, b) => (far(b) < far(a) ? b : a)).tag = tag; }
  last(quay).p = L.onDial(0.8, -31); last(quay).jump = 'tap'; // a hop takes everybody over the gap, whether the ring's arm is there or not
  const dial: RouteNode[] = [{ p: L.onDial(3, -21), w: 5, tag: 'dial' }, { p: L.onDial(5, -14), w: 5 }, { p: L.onDial(7, -9), w: 5 }, { p: L.onDial(8.8, 0), w: 5 }, { p: L.onDial(7, 9), w: 5 }, { p: L.onDial(1.5, 19), w: 5, jump: 'tap' }];
  k.main([...S, ...N(lead(L.screw, 'house')), ...N(lead(L.gate, 'gate')), ...N(lead(L.flights[0], 'flight2')), ...N(L.flights[1]), ...N(lead(L.flights[2], 'flight4')), ...N(L.flights[3]), ...quay, ...dial,
    ...N(L.pool), ...N(L.fall), ...N(L.river), ...N(lead(L.blocks, 'hub')), ...N(L.hub), ...N(ribbon), ...N(L.bridge), { p: away.p, up: away.up, w: 7, air: true }, { p: [0, 0.2, -48], w: 9, tag: 'home' }, ...nodes(L.finish.spots, 6, true, false).filter((n) => n.p[2] > -40)]);
  for (const a of L.alts) k.alt(a.name, a.o, a.nodes);

  // the other side of everything
  const face = under(L.hub, 1), ring = under(ribbon, 1), roof = under(L.bridge, 1), eave = last(under(L.brink, 1));
  k.alt('underside', { from: 'fall', to: 'home', weight: 0.4, skill: 0 }, [...L.drift, ...N(L.lower), ...N(L.sw), ...N(L.belly), ...N(face.filter((x) => x.s > face[0].s + 26)), ...N(ring), ...N(roof), { p: eave.p, up: eave.up, w: 7, air: true }]);
}
