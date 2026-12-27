// WALKIES. The Backside of Backyard Bolt: the same garden an hour after sunset, the other way round. The dog is awake and does his rounds.
//
// THE LAP (heights in brackets; the front's distances in curly ones)
//   patio, down the hopscotch ramp {1171..1000}, past the empty bed at the kennel ... straight at the SCRATCHING POST: 24 up, over the bridge into the TREEHOUSE
//   the big SLIDE down into the yard {695}, bean tunnel, two cold frames to leap onto (3 each), hedge arch, down the brick steps, GREENHOUSE, round the sandpit {225}
//   the new road over the lawn, once round the POND against the dog's rounds, a bounce off a mattress up onto the patio (5), home
// OTHER WAYS (from .. to)
//   shed     a sisal mat up the gable, along the ridge, a glide to the knoll and round the oak into the yard
//   root     the front's own road: leap up the root (6) and round the oak
//   hedge    off the treehouse by the plank, along the top of the long hedge, over the lawn to the greenhouse
//   greener  the slide forks: over the fence, past the robot mower, back by trampoline
//   mud      the front's road round the paddling pool. It was bath night
//   arm      grab an arm of the sprinkler and be swung across the pond
// LAST LAP  the dog finishes his round, wades into the pond and lies down in it. His back is a bridge ('nap').
// FILES  garden_back_plan: numbers.  _road: post, slide, mud, pond, mattress.  _ways: hedge, fence, shed, sprinkler, the dog's rounds, nodes.  _look: dusk, lamps, small things.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { DECK, SHED, boost, border, fences, greenhouse, hedge, kennel, kitchenGarden, lawns, oak, patio, pool, road, sandpit, shed, swing } from './garden.ts';
import { borders, gates, shedDoor, signposts } from './garden_beds.ts';
import { hedgeCat } from './garden_dog.ts';
import { edges } from './garden_edges.ts';
import { greener } from './garden_greener.ts';
import { beyond, furniture, house } from './garden_home.ts';
import { angler, burglar, hopscotch, patrol } from './garden_lane.ts';
import { camp, flamingos, lifeguard, lumber, skeps } from './garden_lawn.ts';
import { loose, picnic } from './garden_life.ts';
import { paints } from './garden_looks.ts';
import { neighbours } from './garden_neighbours.ts';
import { START, off } from './garden_plan.ts';
import { BRIDGE, HOME, PLANK, POST, RING, ROUND, SLIPPERY, TOP, beside, fromPost, reversed } from './garden_back_plan.ts';
import { chute, corner, lawnRoad, mud, planks, pond, post, step, windbreak } from './garden_back_road.ts';
import { gable, hedgeTop, overTheFence, walkies, ways, whirligig } from './garden_back_ways.ts';
import { DUSK, dusk } from './garden_back_look.ts';

export const info = INFO['garden-b'];

function routes(k: TrackKit): void {
  const strip = (P: { p: V3; w: number }[]): RouteNode[] => P.map(({ p, w }) => ({ p, w: w - 0.8 }));
  /** A cold frame from its high side: a leap onto the glass, then down it. */
  const frame = (s: number): RouteNode[] => [{ p: off(s + 30, 0), w: 6.4, jump: 'hold' }, { p: off(s + 19, 0, 4.2), w: 6.4, air: true }, { p: off(s + 8, 0, 1.25), w: 6.4 }];
  const N: RouteNode[] = [{ p: [START[0], 5, START[1]], w: 8 }, ...reversed(1162, 990), { p: [70.4, 0, 122], w: 6 }, { p: fromPost(-20, 0.1), w: 5 }, { p: fromPost(-2, 0.2), w: 4, climb: true }, { p: fromPost(4, POST.h), w: 4 }, ...strip(BRIDGE.slice(1)), { p: [96.6, DECK, 197], w: 3 }, { p: [93, DECK, 206], w: 3.4 }, ...strip(SLIPPERY),
    ...reversed(692, 622), ...frame(589), ...frame(545), ...reversed(540, 232), ...k.curve(ROUND).nodes(9).slice(1, -1).map((n) => ({ ...n, w: 6.6 })), { p: [-9, 0.1, 22], w: 6, air: true }, { p: [28, 5, 22], w: 6 }, { p: [46, 5, 22], w: 7 }, { p: [62, 5, 22], w: 7 }];
  const near = (p: V3, t: string): void => { let b = Infinity, n = N[0]; for (const q of N) { const d = (q.p[0] - p[0]) ** 2 + (q.p[1] - p[1]) ** 2 + (q.p[2] - p[2]) ** 2; if (d < b && !q.tag && !q.jump && !q.air && !q.climb) { b = d; n = q; } } n.tag = t; };
  ways(k, (name, from, to, nodes, o = {}) => { near(from, `${name}<`); near(to, `${name}>`); k.alt(name, { from: `${name}<`, to: `${name}>`, ...o }, nodes); }); k.main(N);
}

/** Boxes, boosts and kibble: all of them look our way. */
function treats(k: TrackKit): void {
  const pad = (s: number, right = 0): void => boost(k, [3.4, 0, -3.4].map((d) => ({ p: off(s + d, right) }))), row = (s: number, count = 5): void => { const p = off(s, 0); k.items(p, 0, { count, gap: 3 }); }; for (const [s, r] of [[1122, 2], [1010, -3], [668, 2], [630, -2], [500, 2], [404, 0], [300, 3], [938, 2], [872, 3], [846, 0], [800, -3], [728, 2]]) pad(s, r);
  const lane = k.curve(ROUND), strip = (d: number, right: number): void => boost(k, [-3.4, 0, 3.4].map((e) => { const { pos, right: r } = lane.at(d + e); return { p: [pos.x + r.x * right, pos.y, pos.z + r.z * right] as V3 }; }));
  for (const [d, r] of [[88, -3], [140, 2]]) strip(d, r); boost(k, [[-50, 4.1, 273], [-57, 4.1, 273.5]].map((p) => ({ p: p as V3 })), 3); boost(k, [[134, 17.4, 92], [134, 17.4, 98]].map((p) => ({ p: p as V3 })), 1.3); row(1040); row(520); row(330, 4); k.items([93.6, DECK, 204], 140, { count: 3, gap: 3 }); k.items(ROUND[12].p, 20, { count: 5, gap: 3 });
  k.items(TOP[4].p, 0, { count: 1 }); k.items([-72, 4.1, 274], 90, { count: 3, gap: 4 }); k.items([134, 17.4, 100], 180, { count: 1 });
  k.kibble([fromPost(-24, 0.1), fromPost(-12, 0.1)], 3); k.kibble([4, 10, 16, 21].map((y) => fromPost(-0.8, y)), 4, 0); k.kibble(SLIPPERY.slice(1, 6).map((q) => q.p), 5); k.kibble(PLANK.slice(1).map((q) => q.p), 3); k.kibble([[36, 15.4, 178], [10, 15.4, 178]], 4); k.kibble([[-50, 15.4, 178], [-80, 15.4, 178]], 4);
  k.kibble([14, 22, 30, 38].map((a) => beside(RING.at, a, 30.4 - a * 0.05, 0)), 4); k.kibble([[HOME[0] - 7, 17, 263], [HOME[0] - 16, 20, 255], [HOME[0] - 26, 16, 247]], 3); k.kibble([off(616, 0), off(612, 0, 3), off(604, 0, 3.6)], 3); k.kibble([[4, 9, 22], [14, 11.4, 22], [24, 8, 22]], 3);
}

export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, DUSK); paints(k); dusk(k);
    beyond(k); lawns(k); road(k, true); house(k, true); patio(k); furniture(k, true); pool(k); sandpit(k, true); greenhouse(k, true); hedge(k, true); hedgeCat(k, true); kitchenGarden(k, true); oak(k, true); swing(k); shed(k, true); kennel(k); shedDoor(k, SHED); fences(k, true); border(k); gates(k); signposts(k, true); borders(k); edges(k); neighbours(k); greener(k, true);
    camp(k); flamingos(k); lifeguard(k); skeps(k); lumber(k); hopscotch(k, true); angler(k); burglar(k); patrol(k); loose(k); picnic(k);
    post(k); chute(k); planks(k); mud(k); pond(k); lawnRoad(k); step(k); corner(k); windbreak(k); hedgeTop(k); overTheFence(k); gable(k); whirligig(k); walkies(k);
    k.start([START[0], 5, START[1]], 90); routes(k); treats(k);
    k.zone('camera', fromPost(-6, 10), [16, 26, 22], { rot: POST.yaw, cam: { pitch: -6, dist: 1.15 } });
    return k.killBelow(-14).flyover(
      { from: [30, 17, 66], to: [16, 23, 78], lookFrom: [66, 4, 24], lookTo: [96, 14, 170], dur: 4 },
      { from: [-10, 16, 120], to: [-44, 20, 130], lookFrom: [-60, 6, 92], lookTo: [-70, 8, 84], dur: 4 },
      { from: [50, 34, 244], to: [30, 24, 250], lookFrom: [92, 24, 208], lookTo: [60, 14, 226], dur: 4 },
    ).finish();
  },
};
