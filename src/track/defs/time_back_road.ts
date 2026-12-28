// LONG, LONG AGO, the roads: the front's, the other way round, and what takes the place of everything one cannot fall up.
import { lerp, smooth } from '../../core/math.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as T from './time_plan.ts';
import { FUTURE, HALL, LAPS, PARK, STONE, node, points } from './time_plan.ts';
import { abroad, chain, lay, tagged } from './time_roads.ts';
import { footing, trough } from './tube_ends.ts';
import { ASLEEP, POST, POST_R, STAIRS, WAYS, back } from './time_back_plan.ts';

/** The first straight is short: past the gift shop and out by the back door. The last one is the long one, from the clock to the line. */
export function hallBack(k: TrackKit): { out: RouteNode[]; home: RouteNode[] } {
  k.box(HALL.half * 2, 1, HALL.end - HALL.back + 10, { mat: 'parquet', at: [0, -1, (HALL.end + HALL.back) / 2] });
  return { out: [0, -22, -44, -63].map((z) => node(0, 0, z, 8)), home: [262, 232, 200, 164, 130, 96, 62, 36, 10].map((z) => node(0, 0, z, 8, z === 200 ? { tag: 'tail bone' } : z === 10 ? { tag: 'home' } : {})) };
}

/** The day after tomorrow, late: up the scratching post, across the playground, up again to the show, down the glass lift and down the boulevard. */
export function futureBack(k: TrackKit): { nodes: RouteNode[]; lift: F.Pipe; post: F.Pipe } {
  const L = LAPS.future, W = WAYS.future, fine = { mat: 'lane', side: 'white', thick: 1.1, step: 3, curb: 'edge', curbH: 0.35, curbW: 0.8 };
  const home = lay(k, FUTURE, back([...LAPS.mound, ...LAPS.home.slice(1)])), runup = lay(k, FUTURE, W.runup, { mat: 'runway' }), post = F.pipe(k, { along: POST, r: POST_R, mat: 'sisal', outside: true, surf: 'road', box: [[-18, -2, 36], [19, 96, 64]] });
  const garden = k.road(points(FUTURE, back(L.garden)), { mat: 'cushion', side: 'white', thick: 2.4, step: 2 }), ledge = k.road(points(FUTURE, W.ledge), { mat: 'cushion', side: 'white', thick: 2.4, step: 2 });
  const [a, b] = [W.ledge.at(-1)!, W.brink[0]], yaw = Math.atan2(b[0] - W.ledge.at(-2)![0], b[1] - W.ledge.at(-2)![1]) * 180 / Math.PI;
  k.group({ at: [a[0], 0, a[1]], rot: yaw }, () => k.box(20, 107.1 - 78, 7, { mat: 'sisal', top: 'cushion', at: [0, 78, 3.4] }));
  const deck = k.road(points(FUTURE, [...W.brink, ...back(L.deck).slice(2)]), fine), lift = F.pipe(k, { along: T.LIFT, r: T.LIFT_R, mat: 'tubeglass', sides: 26, surf: { type: 'slick', foot: 'glass' } }), ramp = k.road(points(FUTURE, back(L.ramp)), fine);
  footing(k, lift, { from: 62, to: -13 }); trough(k, ramp.frames, { r: T.LIFT_R, len: 26, mat: 'tubeglass' });
  // panes where the ramp is narrow and one is fast: on the right below the lift, on the left from the turning into the express lane to where it comes back, on the right out of the long bend. From `a` to `b` along the road
  const pane = (q: 1 | -1, a: number, b: number, road = ramp, off = 0.9): void => { const list = road.frames.filter((f) => f.s > a && f.s < b); k.add(G.sweep(list, (f): [number, number][] => { const x = q * (f.w + off), r: [number, number][] = [[x - 0.15, 0.2], [x - 0.15, 3.4], [x + 0.15, 3.4], [x + 0.15, 0.2]]; return r; }, { caps: true }), { mat: 'tubeglass', surf: 'slick' }); };
  pane(1, 25.5, 163.5); pane(-1, 226.5, 412); pane(1, 385, 500);
  // Before the lift: whoever cuts its bend slides along the glass, and the glass of the mouth begins on the road. Without it one half came in beside the pipe, the other below its rim.
  pane(1, 128.5, 173.5, deck, 0.4); const R = T.LIFT_R, mouth = k.curve(points(FUTURE, L.deck), { step: 2 }).frames.filter((f) => f.s < 26);
  k.add(G.sweep(mouth, (f): [number, number][] => { const t = f.s / 26, W = lerp(0.97 * R, f.w + 0.5, smooth(t)), H = lerp(0.8 * R, 0.32 * R, smooth(t)), bowl = Array.from({ length: 13 }, (_, i): [number, number] => { const x = W * (i / 6 - 1); return [x, Math.max(0, R - Math.sqrt(R * R - x * x) - 3.6 * t) - 0.07]; }); return [[-W - 0.25, -0.5], [-W - 0.25, H], [-W, H], ...bowl, [W, H], [W + 0.25, H], [W + 0.25, -0.5]]; }, { closed: false, caps: true, smooth: true }), { mat: 'tubeglass', surf: 'slick' });
  const up = Math.sin(yaw / 57.3), on = Math.cos(yaw / 57.3);
  const nodes = chain(home.nodes(12), runup.nodes(12), abroad(k, post.nodes({ from: 9, to: post.length - 1, every: 8, w: 4, deg: (s) => 34 * Math.sin(Math.max(0, Math.min(1, (s - 30) / 56)) * Math.PI * 2) })).map((n, i, l) => (i === l.length - 1 ? { ...n, air: true } : n)), [{ ...garden.nodes(11)[1], tag: 'garden' }], tagged(k, garden.nodes(11).slice(2, -1), -84, -14, 'swing'),
    ledge.nodes(11).slice(0, -1), [{ p: k.toWorld([a[0] - up * 0.7, 84, a[1] - on * 0.7]), w: 7, climb: true }, { p: k.toWorld([b[0] + up * 3, 107.2, b[1] + on * 3]), w: 7 }], tagged(k, deck.nodes(12).slice(1), -48, -116, 'show'),
    abroad(k, lift.nodes({ from: 4, to: lift.length - 1, every: 10, w: 5 })).reverse(), tagged(k, tagged(k, ramp.nodes(14), -47, -17, 'boulevard'), -51.5, 148.6, 'lane'));
  return { nodes, lift, post };
}

/** Today, in the evening: back through the station, up the moving stairs, the wrong way through the telescope, off the climbing wall, through the bowl and home over the lake. */
export function parkBack(k: TrackKit): RouteNode[] {
  const L = LAPS.park, home = lay(k, PARK, back([...LAPS.station, ...LAPS.home.slice(1)])), market = lay(k, PARK, WAYS.park.market), terrace = lay(k, PARK, back(L.terrace)), play = lay(k, PARK, back([...L.play, ...L.bowl.slice(1), ...L.foot.slice(1)])), pier = k.road(points(PARK, back(L.pier)), { mat: 'planks', side: 'timber', thick: 0.7, step: 2 }), lawn = lay(k, PARK, back(L.lawn));
  const [a, b] = [T.SCOPE.from, T.SCOPE.to], [s, e] = STAIRS, mix = (p: V3, q: V3, t: number): V3 => k.toWorld([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]), nodes = play.nodes(12), near = (n: RouteNode, x: number): boolean => k.toWorld([x, 0, 0])[0] < n.p[0];
  return chain(home.nodes(12), tagged(k, market.nodes(12), 174, 22, 'market'), [0.02, 0.2, 0.4, 0.6, 0.78].map((t) => ({ p: mix(s, e, t), w: 5 })), [{ p: k.toWorld([e[0], e[1] + 0.7, e[2]]), w: 4, air: true }], [0.74, 0.4, 0.1].map((t) => ({ p: mix(a, b, t), w: 4 })), tagged(k, terrace.nodes(9), 50, -104.6, 'top').slice(0, -1),
    [{ p: k.toWorld([28, 46, -109]), w: 6, tag: 'edge', jump: 'hold' }], [{ p: k.toWorld([-26, 13, -123]), w: 8 }], tagged(k, tagged(k, nodes.filter((n) => !near(n, -36) || n.p[2] > k.toWorld([0, 0, -100])[2]), -94, -52, 'skate'), -39, 28, 'ashore'), pier.nodes(16), tagged(k, lawn.nodes(14), -51.6, 149, 'shore'));
}

/** Long, long ago, on the last night but one: through the cave, up the lava against the wheels, round the crater, down a sleeping long-neck, and over the river. */
export function stoneBack(k: TrackKit): { nodes: RouteNode[]; neck: F.Pipe } {
  const L = LAPS.stone, home = lay(k, STONE, back([...LAPS.mound, ...LAPS.home.slice(1)])), slide = lay(k, STONE, back(L.slide), { mat: 'basalt', curb: null }), rim = lay(k, STONE, back(L.rim)), neck = F.pipe(k, { along: ASLEEP, r: T.NECK_R, mat: 'hide', outside: true, box: [[-52, 20.5, -133], [17, 62, -91]] });
  const tail = k.road(points(STONE, back(L.tail)), { mat: 'blanket', thick: 0.5, step: 2 }), tar = lay(k, STONE, back(L.tar)), log = k.road(points(STONE, back(L.log).map((p, i): T.P => (i ? p : [p[0], p[1] + 0.9, p[2], p[3]]))), { mat: 'bark', surf: 'road', thick: 1.2, step: 2, dome: 0.35 }), meadow = lay(k, STONE, back(L.meadow));
  const kerb = (list: typeof slide.frames, q: 1 | -1): void => { k.add(G.sweep(list, (f): [number, number][] => { const x = q * f.w, r: [number, number][] = [[x - q * 0.02, -0.1], [x - q * 0.02, 0.9], [x + q * 2.2, 0.9], [x + q * 2.2, -0.9]]; return q > 0 ? r : r.reverse(); }, { caps: true }), { mat: 'basalt', surf: 'road' }); }, open = (z: number): number => slide.frames.findIndex((f) => f.pos.z < z && f.pos.x < 70);
  kerb(slide.frames, 1); kerb(slide.frames.slice(0, open(38)), -1); kerb(slide.frames.slice(open(2)), -1); // on the left it stops for a bit: that is where the geysers are
  const nodes = chain(home.nodes(12), tagged(k, tagged(k, slide.nodes(11), 58, 32, 'lava'), 124, -80, 'slide'), [...tagged(k, rim.nodes(11).slice(1), 40, -110.5, 'rim').slice(0, -1), { p: k.toWorld([28, 46, -109.4]), w: 6, tag: 'edge3', jump: 'hold' as const }],
    abroad(k, neck.nodes({ from: 5, to: neck.length - 6, every: 8, w: 4 })).reverse(), tagged(k, tail.nodes(12), -54, -114, 'back'), tagged(k, tagged(k, tar.nodes(12), -134, -42, 'tail'), -115, 22, 'mammoth'), log.nodes(18), tagged(k, meadow.nodes(14), -117, 128, 'bank'));
  return { nodes, neck };
}

