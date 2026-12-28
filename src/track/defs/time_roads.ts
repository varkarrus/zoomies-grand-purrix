// TIME FLIES, the roads: what one runs on in every age, and the nodes along it. Scenery is somewhere else (time_stone, time_park, time_future, time_museum).
import type { RouteNode, V3 } from '../../core/types.ts';
import { footing, trough } from './tube_ends.ts';
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as T from './time_plan.ts';
import { FUTURE, HALL, LAPS, PARK, STONE, beds, node, points, type Era, type P } from './time_plan.ts';

/** Which paint the roads of an age wear: surface, side, kerb. */
const PAINT = [{ mat: 'trail', side: 'earth', curb: 'pebble' }, { mat: 'path', side: 'kerb', curb: 'kerb' }, { mat: 'lane', side: 'white', curb: 'edge' }] as const;

/** A road that lies on the land. The land is told, so that it comes up to meet it; `bridge` = it is not, because there is water below. */
export function lay(k: TrackKit, era: Era, list: P[], o: { bridge?: boolean; mat?: string; curb?: string | null; curbH?: number; thick?: number; side?: string; curbW?: number } = {}): Road {
  const paint = PAINT[era], curb = o.curb === undefined ? paint.curb : o.curb, r = k.road(points(era, list), { mat: o.mat ?? paint.mat, side: o.side ?? paint.side, thick: o.thick ?? 0.9, step: 3, world: era !== FUTURE, ...(curb ? { curb, curbH: o.curbH ?? 0.22, curbW: o.curbW ?? 1 } : {}) });
  if (!o.bridge) for (const f of r.frames) if (T.toRiver(f.pos.x, f.pos.z) > 9 && (era === STONE || T.inLake(f.pos.x, f.pos.z) > 1.12)) beds[era].push({ x: f.pos.x, y: f.pos.y, z: f.pos.z, w: f.w });
  return r;
}
/** Runs of nodes, one behind the other. Where two of them meet in one place one node is enough, and it keeps what either of them had to say. */
export const chain = (...runs: RouteNode[][]): RouteNode[] => runs.reduce((o, r) => { const a = o.at(-1), b = r[0]; if (a && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) < 8) { o.pop(); r = [{ ...a, ...b }, ...r.slice(1)]; } return [...o, ...r]; }, []);
/** What a pipe hands out is in the units of its own age. */
export const abroad = (k: TrackKit, n: RouteNode[]): RouteNode[] => n.map((q) => ({ ...q, p: k.toWorld(q.p) }));
/** Tags the node that is nearest to a place (in the units of its age): that is where another way begins or ends. */
export const tagged = (k: TrackKit, n: RouteNode[], x: number, z: number, tag: string): RouteNode[] => { const w = k.toWorld([x, 0, z]), far = (q: RouteNode): number => Math.hypot(q.p[0] - w[0], q.p[2] - w[2]), i = n.reduce((b, q, j) => (far(q) < far(n[b]) ? j : b), 0); n[i] = { ...n[i], tag }; return n; };

/** Long, long ago: meadow, log, tar, up the tail and the neck of a long-neck, round the crater, down the cooled lava, through the cave. */
export function stoneRoad(k: TrackKit): { nodes: RouteNode[]; neck: F.Pipe } {
  const L = LAPS.stone, meadow = lay(k, STONE, L.meadow), log = k.road(points(STONE, L.log), { mat: 'bark', surf: 'road', thick: 1.2, step: 2, dome: 0.35 }), tar = lay(k, STONE, L.tar);
  const tail = k.road(points(STONE, L.tail), { mat: 'blanket', thick: 0.5, step: 2 }), neck = F.pipe(k, { along: T.NECK, r: T.NECK_R, mat: 'hide', outside: true, box: [[-52, 20.5, -133], [14, 76, -91]] });
  // the blanket is rolled up on the outside of his bend, or whoever is hit there rolls off him
  const hem = points(STONE, L.tail).slice(1, -1); k.sweep(hem, (q) => [[-q.w - 0.7, -0.4], [-q.w - 0.7, 2.2], [-q.w, 2.2], [-q.w, -0.4]], { mat: 'blanket', step: 3, smooth: false, surf: 'slick', only: 'collision' });
  k.deco(() => k.tube(k.curve(hem, { step: 2 }).frames.map((f): V3 => [f.pos.x - f.right.x * (f.w + 0.4), f.pos.y + 0.6 - f.right.y * (f.w + 0.4), f.pos.z - f.right.z * (f.w + 0.4)]), 0.95, { mat: 'blanket', sides: 6, step: 3 }));
  const rim = lay(k, STONE, L.rim), slide = lay(k, STONE, L.slide, { mat: 'basalt', curb: 'basalt', curbH: 0.9, curbW: 2.2 }), home = lay(k, STONE, [...LAPS.mound, ...LAPS.home.slice(1)]);
  const nodes = chain(meadow.nodes(14), log.nodes(18), tagged(k, tar.nodes(12), -134, -42, 'tail'), tail.nodes(12),
    [...abroad(k, neck.nodes({ from: 6, to: neck.length - 3, every: 8, w: 4 })).map((n, i, l) => (i === l.length - 1 ? { ...n, jump: 'hold' as const } : n)), { p: k.toWorld([43, 46, -112]), w: 7, tag: 'rim' }], rim.nodes(11).slice(3), tagged(k, slide.nodes(11), 124, -80, 'slide'), home.nodes(12));
  return { nodes, neck };
}

/** Today: over the lake, round the cat rock, through the bowl, up the climbing wall, through the telescope and off to market. */
export function parkRoad(k: TrackKit): RouteNode[] {
  const L = LAPS.park, lawn = lay(k, PARK, L.lawn), pier = k.road(points(PARK, L.pier), { mat: 'planks', side: 'timber', thick: 0.7, step: 2 }), play = lay(k, PARK, [...L.play, ...L.bowl.slice(1), ...L.foot.slice(1)]), terrace = lay(k, PARK, L.terrace), market = lay(k, PARK, L.market), home = lay(k, PARK, [...LAPS.station, ...LAPS.home.slice(1)]);
  const [a, b] = [T.SCOPE.from, T.SCOPE.to], dir = Math.atan2(b[0] - a[0], b[2] - a[2]) * 180 / Math.PI, len = Math.hypot(b[0] - a[0], b[2] - a[2]), up = -Math.atan2(b[1] - a[1], len) * 180 / Math.PI;
  for (const t of [0.24, 0.64]) k.boostPad([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.05, a[2] + (b[2] - a[2]) * t], [up, dir, 0], { w: 7 }); // two, for it is uphill, and nobody is shot out of anything at a walk
  const on = (s: number, h: number): V3 => k.toWorld([a[0] + (b[0] - a[0]) * s, h, a[2] + (b[2] - a[2]) * s]);
  return chain(tagged(k, lawn.nodes(14), -51.6, 149, 'shore'), pier.nodes(16), [...tagged(k, tagged(k, play.nodes(12), -39, 28, 'ashore'), -94, -52, 'skate').slice(0, -1), { p: k.toWorld([24.8, 15, -109]), w: 5, climb: true }, { p: k.toWorld([31, 46, -109]), w: 6 }], tagged(k, terrace.nodes(9), 50, -104.6, 'top').slice(1),
    [{ p: on(0.3, a[1] + (b[1] - a[1]) * 0.3), w: 4 }, { p: on(0.66, a[1] + (b[1] - a[1]) * 0.66), w: 4 }, { p: on(0.99, b[1]), w: 4, jump: 'glide' }, { p: on(1.5, 57), w: 8, air: true }, { p: on(2.1, 34), w: 8, air: true }, { p: k.toWorld([160, 13.7, -28]), w: 9 }], market.nodes(12).slice(2), home.nodes(12));
}

/** The day after tomorrow: up the boulevard, between the ears of the cat rock, up the glass lift, across the show, and down again by air, twice. */
export function futureRoad(k: TrackKit): { nodes: RouteNode[]; lift: F.Pipe } {
  const L = LAPS.future, ramp = k.road(points(FUTURE, L.ramp), { mat: 'lane', side: 'white', thick: 1.1, step: 3, curb: 'edge', curbH: 0.35, curbW: 0.8 }), lift = F.pipe(k, { along: T.LIFT, r: T.LIFT_R, mat: 'tubeglass', sides: 26, surf: { type: 'slick', foot: 'glass' } });
  footing(k, lift, { from: lift.length - 62, to: lift.length + 13 });
  const deck = k.road(points(FUTURE, L.deck), { mat: 'lane', side: 'white', thick: 1.1, step: 3, curb: 'edge', curbH: 0.35, curbW: 0.8 }), garden = k.road(points(FUTURE, L.garden), { mat: 'cushion', side: 'white', thick: 2.4, step: 2 }), runway = lay(k, FUTURE, L.runway, { mat: 'runway' }), home = lay(k, FUTURE, [...LAPS.mound, ...LAPS.home.slice(1)]);
  trough(k, deck.frames, { r: T.LIFT_R, len: 26, mat: 'tubeglass' });
  const nodes = chain(tagged(k, tagged(k, ramp.nodes(14), -51.5, 148.6, 'lane'), -47, -17, 'boulevard'), abroad(k, lift.nodes({ from: 4, to: lift.length - 1, every: 10, w: 5 })), [...deck.nodes(12).slice(0, -1), { ...deck.nodes(12).at(-1)!, jump: 'glide' }, { p: k.toWorld([-66, 105.5, -72]), w: 8, air: true }, { p: k.toWorld([-77, 92, -46]), w: 8, air: true }],
    [...garden.nodes(11).slice(1, -1), { ...garden.nodes(11).at(-1)!, jump: 'glide' }, { p: k.toWorld([20, 74, 58]), w: 9, air: true }, { p: k.toWorld([54, 44, 71]), w: 9, air: true }], runway.nodes(12).slice(5), home.nodes(12));
  return { nodes, lift };
}

/** The run-up: out of the grid, past the exhibits, into the clock. And, a race later, in at the other end and over the line. */
export function hallRoad(k: TrackKit): { out: RouteNode[]; back: RouteNode[] } {
  k.box(HALL.half * 2, 1, HALL.end - HALL.back + 10, { mat: 'parquet', at: [0, -1, (HALL.end + HALL.back) / 2] });
  return { out: [0, 30, 62, 96, 130, 164, 198, 232, 262].map((z) => node(0, 0, z, 8)), back: [-60, -40, -20].map((z) => node(0, 0, z, 8)) };
}
