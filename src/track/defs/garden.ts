// BACKYARD BOLT. A back garden late on a summer afternoon, seen from ankle height; about 4 units per metre, and everything a little bigger than it should be.
//
// THE LAP (1172 units, anticlockwise on the map; heights of the road in brackets; s = distance from the finish line)
//      0  patio, west along the house wall (5) ............ 70  off the edge onto the mown lawn (0), under the sprinkler
//     96  left, then the long right-hander round the POOL . 227  left-hander between the SANDPIT and the picnic
//    337  straight through the GREENHOUSE ................. 430  brick steps through the HEDGE ARCH, up to the kitchen garden (4)
//    456  left into the lane: two cold frames to leap from . 655  BEAN TUNNEL, the lane weaves between hedge and fence
//    690  the yard, where a scarecrow points everywhere ... 760  up and round the great OAK (10), under its roots, past the tyre swing
//    896  off the big root: the whole garden below ........ 964  right-hander round the KENNEL, past the dog's nose, gnomes in the way
//   1059  left-hander up the ramp (5) and its hopscotch, patio
// THE DOG sleeps through two laps and has hay fever: every six seconds he sneezes across the outer half of the bend and blows whoever is there onto the way home (0.4 s).
// OTHER WAYS, all of them 0.4 to 1.9 s quicker at 150 cc (from .. to). No rail is longer than 60: after each there is a landing where one chooses again.
//    111..336  duck       over the towel, bounce: pool > duck > whale > over the castle (or through its gate)
//    246..586  roof       boards round the sandpit, up onto the ridge of the greenhouse, and a long glide into the grass cuttings by the lane
//    282..417  shelf      a plank on sacks of compost, along the staging of the greenhouse
//    492..736  greener    off the sheet on the compost heap, over the fence, past next door's robot mower on a lawn of plastic, back up a slide
//    507..764  fence      up the compost heap, rail, over the gate, rail, back down into the yard
//    656..984  treehouse  trampoline > deck in the oak > down the washing line
//    665..1155 barrow     plank over the wheelbarrow > rail and landing by turns, all the way round to the patio
//    755..1146 branch     a fallen branch with boards on it: last chance to get onto the same fence
//    863..1164 shed       off the knoll > tarpaulin > lean-to > ridge > long glide onto the patio
//    Beside the east gate a board leads back up: whoever falls short of the hop loses a second and not the way.
// LAST LAP  the dog wakes up (his timetable: garden_dog.ts). He leaves a dog-shaped hole in the hedge at the end of the lane: straight through to the kennel ('hole', 728..993).
// FILES  garden_plan: numbers, centre line, ground.  _looks: colours, materials.  _dog: the dog, his hay fever and his hole.  _home: house, patio furniture.  _neighbours: next door.
//        _green: hedges, topiary, trees, plants.  _beds: what grows where, signs, treehouse.  _edges: what lines the road.  _sheds: trim of shed, kennel, castle.  _things: small props.
//        _perches: the landings on the fence, the boards to the roof.  _greener: next door's lawn.
//        _life: sprinkler, mower, picnic, birds, gnomes, things to knock over.  _lawn: toys and tent on the lawn.  _lane: cold frames, chalk on the road, people at the roadside.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { curve, shape, sweep, vert } from '../geo.ts';
import type { Shape } from '../geo.ts';
import { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { edges, oakFoot } from './garden_edges.ts';
import { arch, climber, clipped, crown, eyes, topiary, trunk } from './garden_green.ts';
import { beans, borders, gates, greenhousePlants, kitchenGardenPlants, scarecrow, shedDoor, signposts, treehouse } from './garden_beds.ts';
import { BURST, dog } from './garden_dog.ts';
import { beyond, furniture, house } from './garden_home.ts';
import { FRAMES, HIGH, coldFrame, laneLife } from './garden_lane.ts';
import { lawnLife } from './garden_lawn.ts';
import { life } from './garden_life.ts';
import { greener, HOPPER, SLIDE } from './garden_greener.ts';
import { neighbours } from './garden_neighbours.ts';
import { BOARDS, HAY, along, boards, brim, perches } from './garden_perches.ts';
import { castleTrim, kennelTrim, plotters, shedTrim } from './garden_sheds.ts';
import { boat, kite, notice } from './garden_things.ts';
import { BLUE, RED, STYLE, SUNNY, TERRA, flat, gloss, paints } from './garden_looks.ts';
import { BEANS, EDGE, FENCES, GLASS, GROUND, HEDGE_Z, HOLE, KENNEL, LEDGE, LENGTH, OAK, PERCHES, POOL, RAILS, RAMP, SAND, START, STEPS, at, ground, heightAt, inside, nextDoor, off, way, widthAt } from './garden_plan.ts';

const RAD = Math.PI / 180;
/** Things beside or across the road: local origin on its centre line, +z = driving direction. */
const here = (k: TrackKit, s: number, fn: () => void): void => { const q = at(s); k.group({ at: [q.x, heightAt(s), q.z], rot: q.yaw }, fn); };

/** A boost pad as a sheet along the road. (The kit's pad is a box: on a slope its end face counts as an edge and now and then throws somebody off.) */
export const boost = (k: TrackKit, P: { p: V3 }[], w = 2.5): void => { k.road(P.map(({ p }) => ({ p: [p[0], p[1] + 0.15, p[2]] as V3, w })), { mat: 'boost', thick: 0, surf: { type: 'boost', power: 1.1 } }); };

// ------------------------------------------------------------------------------------------------ ground and road

export function lawns(k: TrackKit): void {
  const G = GROUND; for (const [z0, z1, mat] of [[G.z0, HEDGE_Z, 'lawn'], [HEDGE_Z, G.z1, 'plot']] as const) { k.terrain(G.x0, z0, G.x1, z1, 4, ground, { mat, only: 'collision' }); k.add(turf(G.x0, z0, G.x1, z1), { mat, world: true, solid: false }); }
  // beyond the fence and the plastic lawn there is only something to look at: whoever gets there all the same is fetched as soon as he sets a paw on it, right up to the boards
  const s = shape(), R = 4, home = (x: number, z: number): boolean => inside(x, z) || nextDoor(x, z); for (let x = G.x0; x < G.x1; x += R) for (let z = G.z0; z < G.z1; z += R) if (![-0.5, R + 0.5].some((a) => [-0.5, R + 0.5].some((b) => home(x + a, z + b)))) { const [a, b, c, d] = [[0, 0], [R, 0], [R, R], [0, R]].map(([i, j]) => vert(s, x + i, ground(x + i, z + j) + 0.6, z + j, 0, 1, 0, 0, 0)); s.i.push(a, d, c, a, c, b); }
  k.add(s, { mat: '', world: true, only: 'collision', surf: 'kill' });
}
/** The same ground to look at: where a whole square of it is flat, two triangles do. */
function turf(x0: number, z0: number, x1: number, z1: number): Shape {
  const s = shape(), R = 4, T = 20, V = (x: number, z: number): number => { const e = 2, a = ground(x - e, z) - ground(x + e, z), b = ground(x, z - e) - ground(x, z + e), l = Math.hypot(a, 2 * e, b); return vert(s, x, ground(x, z), z, a / l, (2 * e) / l, b / l, x, z); };
  const cell = (x: number, z: number, w: number, d: number): void => { const [a, b, c, e] = [V(x, z), V(x + w, z), V(x + w, z + d), V(x, z + d)]; s.i.push(a, e, c, a, c, b); };
  for (let x = x0; x < x1; x += T) for (let z = z0; z < z1; z += T) { const X = Math.min(x + T, x1), Z = Math.min(z + T, z1), h = ground(x, z); let level = true; for (let i = x; i <= X; i += R) for (let j = z; j <= Math.min(Z + 1, z1); j += R) if (Math.abs(ground(i, Math.min(j, z1)) - h) > 0.004) level = false; if (level) cell(x, z, X - x, Z - z); else for (let i = x; i < X; i += R) for (let j = z; j < Z; j += R) cell(i, j, Math.min(R, X - i), Math.min(R, Z - j)); }
  return s;
}

/** One material per room. Whoever looks at the floor knows where he is. The grass comes up to the kerb in a gentle bank: whoever strays gets back on at any angle. */
export function road(k: TrackKit, back = false): void {
  const lay = (a: number, b: number, mat: string, edge: string, o: { h?: number; w?: number; thick?: number; bank?: string; sides?: number[]; bare?: boolean } = {}) => {
    const P = way(a, b), h = o.h ?? 0.26, w = o.w ?? 0.75; if (!o.bare) k.road(P, { mat, thick: o.thick ?? 1.4, side: edge, step: 2, id: 0.37 }); const F = curve(P, { step: 2 });
    for (const q of o.sides ?? [-1, 1]) { const line = (r: [number, number][]) => sweep(F, (f) => { const l = r.map(([x, y]): [number, number] => [q * (f.w + x), y]); return q > 0 ? l : l.reverse(); }, { smooth: false }); k.add(line([[-0.02, -0.1], [0, h], [w, h], [w, h - 0.3]]), { mat: edge, surf: 'road' }); k.add(line([[w - 0.05, h - 0.03], [w + 1, h - 0.24], [w + 2.6, -1.1]]), { mat: o.bank ?? 'plot' }); }
  };
  const [g0, g1] = GLASS, chalk = { h: 0.05, w: 0.9, bank: 'lawn' }; if (back) { lay(EDGE + 2, MUD[0] - 6, 'mown', 'chalk', chalk); lay(MUD[1] + 4, g0 - 8, 'mown', 'chalk', chalk); } else lay(EDGE + 2, g0 - 8, 'mown', 'chalk', chalk); lay(g0 - 8, g1 + 4, 'boards', 'sleeper', { bank: 'lawn' }); lay(g1 + 4, STEPS[0], 'mown', 'chalk', chalk); lay(STEPS[0], STEPS[1] + 6, 'steps', 'brick');
  lay(STEPS[1] + 6, 758, 'path', 'sleeper', { sides: [-1] }); for (const [a, b] of [[STEPS[1] + 6, YARD[0]], [YARD[1], 758]]) lay(a, b, '', 'sleeper', { sides: [1], bare: true }); lay(758, LEDGE, 'trail', 'bark'); lay(LEDGE, RAMP[0], 'gravel', 'brick', { bank: 'lawn' }); lay(RAMP[0], RAMP[1] + 3.4, 'ramp', 'brick', { thick: 5, bank: 'lawn' }); // its end is not square to the patio: it has to reach well into it
  // where one room ends and the next begins, a row of whatever was at hand
  k.deco(() => { for (const [s, mat] of [[g0 - 8, 'sleeper'], [g1 + 4, 'sleeper'], [STEPS[0], 'brick'], [STEPS[1] + 6, 'sleeper'], [758, 'sleeper'], [RAMP[0], 'brick']] as [number, string][]) k.box(2 * widthAt(s) + 1.3, 0.3, 1.5, { mat, at: off(s, 0, -0.24), rot: at(s).yaw }); });
  // the yard at the fork: trodden earth between the lane and the fence, with a way for everybody
  k.extrude([...Array.from({ length: 11 }, (_, i): [number, number] => { const p = off(683 + i * 5.8, 7.7); return [p[0], p[2]]; }), [57.4, 223.4], [56.4, 226], [55.6, 236], [57, 244], [50, 247], [36, 248], [18, 247.6], [4, 246], [-3, 243]], 1, { mat: 'yard', at: [0, 3.54, 0], rot: [90, 0, 0], surf: 'road', id: 0.37 }); // same id: no ink line across the lane
}
/** What is left of the road round the pool after bath night (Backside only). */
export const MUD = [98, 224];
/** Where the road has no kerb on its right, because the yard begins there. */
const YARD = [682, 742];

/** Where the road itself says jump: the end of the patio, the root below the oak. [from, to, how high the lip is, how far the road drops there] */
const LIPS: [number, number, number, number][] = [[EDGE - 11, EDGE + 1, 1.3, 5], [LEDGE - 13, LEDGE + 1.5, 1.3, 4.6]];
export function lips(k: TrackKit): void { for (const [a, b, h, drop] of LIPS) k.road([0, 0.35, 0.7, 1].map((t) => { const s = a + (b - a) * t; return { p: off(s, 0, 0.05 + h * t * t + (s > (b > 800 ? LEDGE : EDGE) ? drop : 0)), w: 6.5 }; }), { mat: 'lip', side: 'sleeper', thick: 0.8 }); }

// ---------------------------------------------------------------------------------------------------- the patio

export function patio(k: TrackKit): void {
  const x0 = 8, x1 = 112.9, z1 = 44; k.box(x1 - x0, 6, z1, { mat: 'brick', top: 'patio', at: [(x0 + x1) / 2, -1, z1 / 2], world: true });
  k.deco(() => k.road(way(-36.6, EDGE).map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.07, q.p[2]] as V3 })), { mat: 'flags', thick: 0.3, curb: 'chalk', curbH: 0.03, curbW: 0.8 }));
  // balustrade towards the lawn: whoever comes up here has to come up the ramp
  for (let x = 12; x < 102; x += 15) { k.box(3.4, 4.6, 3.4, { mat: 'brick', at: [x, 5, 42.4], world: true }); k.cyl(1.5, 2.4, { ...flat(TERRA, [x, 9.6, 42.4]), r2: 2.1, sides: 14 }); k.ball(2.6, { mat: 'crown', at: [x, 13.2, 42.4], seg: 12, solid: false }); }
  k.box(91, 0.9, 2.2, { mat: 'chalk', at: [57, 8, 42.4] }); for (let x = 14.5; x < 101; x += 2.6) if ((x - 12) % 15 > 1.8 && (x - 12) % 15 < 13.2) k.cyl(0.55, 3, { ...flat(TERRA, [x, 5, 42.4]), sides: 8, solid: false }); k.blocker(92, 14, 2.4, { at: [57, 5, 42.4] });
}

// ------------------------------------------------------------------------------------------------ the lawn

const DUCK: V3 = [-91, 8.2, 16], WHALE: V3 = [-137, 3.8, 43];

/** Whatever touches the ring goes up; whatever comes down on the duck goes up a lot further. */
export function pool(k: TrackKit): void {
  const [x, z] = POOL; k.cyl(23, 0.6, { mat: 'pond', at: [x, -0.1, z], sides: 48 }); k.torus(25, 2.1, { ...gloss('#ff7f92', [x, 0.7, z]), seg: 56, sides: 12, solid: false }); k.torus(23.6, 1.7, { ...gloss('#fff2dc', [x, 3, z]), seg: 56, sides: 12, solid: false });
  k.lathe([[29.4, -0.5], [26.4, 0.7], [24.6, 1.6], [22.6, 1.6], [20.6, 0.1]], { mat: 'gloss', only: 'collision', at: [x, 0, z], sides: 36, surf: { type: 'bounce', power: 32 } });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI + 0.2, sa = Math.sin(a), ca = Math.cos(a); k.sign({ at: [x + sa * 27.18, 0.95, z + ca * 27.18], rot: [0, a / RAD, (i % 3) * 14 - 14], size: [2.9, 2.6], icon: (['fish', 'star', 'paw'] as const)[i % 3], fg: ['#fff2dc', '#ffd23f', '#7fd4ea'][i % 3] }); }
  { const P: V3[] = [[-43.4, 0, 22.4], [-51.5, 0, 18.7], [-61.8, 0.1, 15.9]]; k.road(P.map((p) => ({ p: [p[0], ground(p[0], p[2]) + 0.16 + p[1], p[2]] as V3, w: 4.2 })), { mat: 'towel', thick: 0.3 }); } // somebody's towel: this way to the water
  k.mover('duck', { motion: (t, p, q) => { p.set(DUCK[0], 0.3 * Math.sin(t * 1.3), DUCK[2]); q.set(0.02 * Math.sin(t * 1.3 + 1), Math.sin(0.1 + 0.06 * Math.sin(t * 0.5)), 0, 1).normalize(); }, build: () => {
    k.ball(10.6, { ...gloss(SUNNY, [0, 2.6, 0], { scale: [1.04, 0.6, 1.12] }), seg: 22, solid: false }); k.lathe([[12.6, 0.5], [11.4, 5], [9.2, 7.6], [5, 8.8], [0, 9.1]], { mat: 'gloss', only: 'collision', sides: 18, surf: { type: 'bounce', power: 44 } }); k.cone(3.4, 5, { ...gloss(SUNNY, [0, 6.2, -9.4], { rot: [-50, 0, 0] }), solid: false });
    k.ball(4.9, gloss(SUNNY, [0, 12, 10.4])); k.cone(2.2, 3.6, gloss('#ff8d2e', [0, 11, 14.4], { rot: [90, 0, 0] })); for (const s of [-1, 1]) k.ball(0.8, gloss('#2c2036', [s * 2.3, 13.4, 14.4], { solid: false }));
    k.deco(() => { for (const s of [-1, 1]) { k.ball(1.1, { ...flat('#ff9a6a', [s * 3.5, 11.2, 13.6], { scale: [0.6, 0.62, 0.5] }), seg: 8 }); for (const [y, z, r, p] of [[5.6, 0.4, 4.6, -16], [4.6, -1.6, 4.2, -4], [3.7, -3.6, 3.5, 8]]) k.ball(r, { ...gloss('#ffc62e', [s * (10 - 0.35 * (5.6 - y)), y, z], { scale: [0.3, 0.42, 1.2], rot: [p, s * -7, s * 24] }), seg: 12 }); k.ball(0.26, flat('#ffffff', [s * 2.45, 13.75, 15.05], { seg: 5 })); } }); boat(k, { at: [0, 15.7, 9.2], rot: [-9, 90, 0], scale: 3.5 }); k.deco(() => { for (const s of [-1, 1]) for (const [r, d, c] of [[1.25, 0, RED], [0.75, 0.16, '#fffaf0'], [0.36, 0.3, '#4f8fd0']] as const) k.cyl(r, 0.24, { ...gloss(c, [s * (1.95 + d * 0.8), 17.5 - d * 0.6, 9.4]), rot: [0, 0, s * -128], sides: 11 }); }); // an admiral
  } });
}

/** The castle stands across the pit, square to whoever comes from the whale: over the gate if he bounced well, through it if he did not. Deep sand, so without a boost the road is as quick. */
const CASTLE: V3 = [-152, 0, 56.5];
/** `back`: the castle keeps its gate shut. */
export function sandpit(k: TrackKit, back = false): void {
  const [x, z] = SAND; k.cyl(18, 0.7, { mat: 'sand', at: [x, -0.2, z], sides: 40 }); k.torus(18, 0.7, { mat: 'wood', at: [x, 0.4, z], seg: 40, sides: 6 }); k.cyl(11, 0.4, { mat: 'sand', at: [CASTLE[0], 0, CASTLE[2]], sides: 28 });
  k.group({ at: CASTLE, rot: -48 }, () => {
    const arch: [number, number][] = [[-4.2, -0.9], [4.2, -0.9]]; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; arch.push([Math.cos(a) * 4.2, 2.4 + Math.sin(a) * 3]); } k.extrude([[-8, -1], [8, -1], [8, 6.8], [-8, 6.8]], 5, { mat: 'sand', holes: [arch] });
    for (let i = -2; i <= 2; i++) for (const e of [-1.9, 1.9]) k.box(1.7, 1.3, 1.1, { mat: 'sand', at: [i * 3.1, 6.8, e], solid: false });
    for (const [tx, r, h] of [[10.6, 4.4, 7.4], [-10.6, 4.8, 8.8]]) { k.cyl(r, h, { mat: 'sand', r2: r * 0.86, sides: 18, at: [tx, 0, 0] }); k.cyl(r, 1.2, { mat: 'sand', sides: 18, at: [tx, h, 0] }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI; k.box(r * 0.36, 1.3, 1, { mat: 'sand', at: [tx + Math.sin(a) * r * 0.84, h + 1.2, Math.cos(a) * r * 0.84], rot: (a * 180) / Math.PI, solid: false }); } }
    k.cyl(0.18, 6, { mat: 'wood', at: [-10.6, 9.8, 0], solid: false }); k.box(0.12, 2.2, 3.8, { ...flat(RED, [-10.6, 13.2, 2]), solid: false }); k.deco(() => castleTrim(k));
    if (back) { k.box(8.6, 7, 0.8, { mat: 'wood', at: [0, -0.9, 0] }); for (const s of [-1, 1]) k.sign({ at: [0, 3, s * 0.46], rot: s < 0 ? 180 : 0, size: [6.4, 2.8], text: 'CLOSED\n(tide)', fg: '#fff6df', font: 'hand' }); }
  });
  k.group({ at: [WHALE[0] - 1.08, 0, WHALE[2] + 0.73], rot: -56 }, () => { k.ball(6, { ...gloss(BLUE, [0, 1.6, 0], { scale: [1, 0.42, 1.5] }), solid: false }); k.lathe([[7.9, -0.9], [5.6, 2], [3.4, 3.6], [0, 4]], { mat: 'gloss', only: 'collision', at: [0, 0, -1.3], sides: 16, scale: [1, 1, 1.5], surf: { type: 'bounce', power: 37 } }); for (const s of [-1, 1]) k.ball(2, { ...gloss(BLUE, [s * 2.3, 2.5, -9.4], { scale: [1.25, 0.3, 0.7], rot: [0, s * 26, s * 14] }), solid: false }); // the tail ends where the road begins, so what you see lies a little further in than what you bounce on
    k.ball(5.9, { ...gloss('#dff0f7', [0, 1.1, 0.3], { scale: [1.02, 0.36, 1.5] }), solid: false }); k.deco(() => { for (const s of [-1, 1]) { k.ball(0.95, gloss('#ffffff', [s * 4.7, 2.5, 4.9])); k.ball(0.55, gloss('#2c2036', [s * 5.2, 2.6, 5.5])); k.ball(0.6, flat('#ff9ab0', [s * 5.3, 1.6, 4.1])); k.ball(1.7, gloss(BLUE, [s * 6.6, 1, 0.4], { scale: [1.3, 0.25, 0.8], rot: [0, s * 24, -s * 12] })); } k.tube([[-3.6, 1.7, 7.4], [-1.6, 1.1, 8.7], [0, 1, 9.1], [1.6, 1.1, 8.7], [3.6, 1.7, 7.4]], 0.18, { ...flat('#2c4a78'), sides: 5, step: 1.6 });
      for (const s of [-1, 1]) k.tube([[s * 0.2, 3.8, 1.6], [s * 0.7, 6.4, 1.6], [s * 2, 7, 1.6], [s * 2.9, 5.8, 1.6]], (u) => 0.24 + 0.3 * u, { mat: 'spray', sides: 6 }); }); });
  notice(k, { at: [-163.4, 0.3, 32.6], rot: 112, scale: 1.25, w: 7.4, posts: 1.6, tilt: 3, lines: [['LITTER BOX', 1.7], ['(large)', 1.2]] });
  N.boulder(k, [-138.6, -0.6, 67], { w: 11, h: 7, d: 9, seed: 2 }); // shuts the gap between castle and greenhouse
}

const SHELF = 4.6;
export function greenhouse(k: TrackKit, back = false): void {
  const q = at((GLASS[0] + GLASS[1]) / 2), L = GLASS[1] - GLASS[0], W = 36, E = 14, R = 23, bar = 'chalk'; k.group({ at: [q.x, 0, q.z], rot: q.yaw }, () => {
    for (const s of [-1, 1]) {
      k.box(0.8, 2.4, L, { mat: 'brick', at: [(s * W) / 2, 0, 0], world: true }); k.box(0.3, E - 2.4, L, { mat: 'steamed', at: [(s * W) / 2, 2.4, 0] }); k.box(8, SHELF, L - 1, { mat: 'wood', at: [s * 13, 0, 0] });
      const a = Math.atan2(R - E, W / 2), l = Math.hypot(R - E, W / 2); k.group({ at: [(s * W) / 4, (E + R) / 2, 0], rot: [0, 0, (-s * a) / RAD] }, () => k.box(l, 0.25, L, { mat: 'glass' }));
      k.box(0.7, 0.7, L, { mat: bar, at: [(s * W) / 2, E, 0], solid: false });
    }
    for (let i = 0; i <= 7; i++) { const z = -L / 2 + (i * L) / 7; for (const s of [-1, 1]) k.box(0.7, E, 0.7, { mat: bar, at: [(s * W) / 2, 0, z], solid: false }); k.tube([[-W / 2, E, z], [0, R, z], [W / 2, E, z]], 0.35, { mat: bar, straight: true, solid: false, sides: 5, step: 20.2 }); }
    k.box(0.8, 0.8, L + 1, { mat: bar, at: [0, R - 0.3, 0], solid: false }); for (const e of [-1, 1]) { k.box(W, 0.8, 0.8, { mat: bar, at: [0, E - 0.4, (e * L) / 2], solid: false }); k.box(0.8, E, 0.8, { mat: bar, at: [8.8, 0, (e * L) / 2] }); k.box(8.6, E, 0.3, { mat: 'glass', at: [13.4, 0, (e * L) / 2] }); }
  });
  greenhousePlants(k, SHELF);
  // a ramp leads up to the staging, flush with it and closed down to the ground: whoever is beside it slides along it into the door. Box hedges do the same on the other side of the door, and for whoever comes along the fence
  k.road([[GLASS[0] - 17, 0], [GLASS[0] - 10, 1.6], [GLASS[0] + 1, SHELF]].map(([s, y]) => ({ p: off(s, 13, y), w: 4.06 })), { mat: 'soilTop', thick: 6, side: 'wood', straight: true });
  for (const P of [[off(GLASS[0] + 0.6, -8.3), off(GLASS[0] - 5.4, -10.4), off(GLASS[0] - 5.4, -13), off(GLASS[0] + 0.6, -16)], [off(GLASS[0] - 17, 17), [-195.7, 0, 33], [-195.7, 0, 38], off(GLASS[0] - 14, 17)]]) { k.extrude(P.map(([x, , z]): [number, number] => [x, z]), 4.4, { mat: 'hedge', at: [0, 1.2, 0], rot: [90, 0, 0], only: 'collision' }); }
  clipped(k, [off(GLASS[0] + 0.8, -12.4, -0.6), off(GLASS[0] - 2.6, -12, -0.6), off(GLASS[0] - 6, -11.7, -0.6)], 5.6, 5.4, { seed: 21, step: 1.2, shoots: 2 }); { const a: V3 = [-189.9, -0.6, 67.2], b: V3 = [-196.4, -0.6, 35]; clipped(k, [a, [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], b], 6, 3.4, { seed: 22, step: 2, shoots: 1.4 }); topiary(k, 'bird', [(a[0] + b[0]) / 2, 5, (a[2] + b[2]) / 2], { rot: 40, scale: 0.8 }); } topiary(k, 'spiral', off(GLASS[0] - 3, -12.2, 4.4), { scale: 0.62 });
  if (!back) { k.boostPad(off(GLASS[0] + 8, 13, SHELF), q.yaw); k.boostPad(off(GLASS[0] + 27, 13, SHELF), q.yaw); } // none at its end: the road turns there
}

// ------------------------------------------------------------------------------------------- hedge and kitchen garden

/** Straight walls to bump into, a clipped hedge around them to look at. */
export function hedge(k: TrackKit, back = false): void {
  const run = (a: number[], b: number[], y0: number, y1: number, t = 7, o: { mat?: string; seed?: number; cut?: number } = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD; k.box(t, y1 - y0, L, { mat: 'hedge', only: 'collision', at: [(a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2], rot: yaw, round: 1.6 }); clipped(k, [[a[0], y0, a[1]], [b[0], y0, b[1]]], y1 - y0 - (o.cut ?? 0), t + 0.3, { seed: a[0], ...o }); };
  const S = 449, q = at(S), L = off(S, -14), R = off(S, 14), h0 = HOLE.x - HOLE.w / 2, h1 = HOLE.x + HOLE.w / 2;
  run([L[0], L[2]], [-130, HEDGE_Z], -2, 15, 7, { mat: 'rosehedge' }); run([-133, HEDGE_Z], [h0 + 1, HEDGE_Z], -2, 15); run([h1 - 1, HEDGE_Z], [98, HEDGE_Z + 1], -2, 15); run([94, 179], [113, 198], 0, 23, 5, { cut: 1.6 }); /* its leaves stay below the washing line */ run([R[0], R[2]], [-198, 161], -2, 15, 7, { mat: 'rosehedge' });
  k.group({ at: [q.x, 0, q.z], rot: q.yaw }, () => { const only = 'collision', out: [number, number][] = [[-15, -2], [15, -2], [15, 15], [11, 19], [4, 21], [-4, 21], [-11, 19], [-15, 15]], hole: [number, number][] = [[-9.6, -1.9], [9.6, -1.9]]; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; hole.push([Math.cos(a) * 9.6, 8 + Math.sin(a) * 7]); } k.extrude(out, 8, { mat: 'hedge', holes: [hole], only }); for (const s of [-1, 1]) k.extrude([[s * 9.1, 4.2], [s * 9.1, -3.8], [s * 14.2, -12], [s * 17, -12], [s * 17, 4.2]], 11, { mat: 'hedge', at: [0, 3.4, 0], rot: [90, 0, 0], only }); /* a funnel */ arch(k); topiary(k, 'cat', [0, 20.8, 0], { rot: 180, scale: 1.15 }); });
  // the chase along the top of the long hedge: it has been going on for years, a leaf at a time
  if (!back) for (const [what, x, s] of [['cat', -92, 1.25], ['mouse', -66, 1.1], ['cheese', -40, 1.05], ['snail', -10, 1.1], ['bird', 18, 1.1], ['fish', 42, 1.15]] as const) topiary(k, what, [x, 14.7, HEDGE_Z], { rot: 90, scale: s });
  for (const [x, y, side, s] of [[89, 10.5, 1, 1.5], [46, 8, 1, 1.2], [-34, 8.6, 1, 1.3], [-70, 8, -1, 1.4], [6, 9, -1, 1.3]]) eyes(k, [x, y, HEDGE_Z + side * 4.1], side > 0 ? 0 : 180, s); // somebody lives in there
}

/** A way up to a fence rail that runs towards +x: steep first, then level and in line, gently enough to keep even a boosted cat on it. */
function boarding(a: V3, b: V3, w0: number, w1: number): { p: V3; w: number }[] { const n = 9; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = Math.max(0, u - 0.5); return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * 1.3115 * (v ? 0.5 + v - 0.95 * v * v : u), b[2] - (b[2] - a[2]) * (1 - u) ** 1.6] as V3, w: w0 + (w1 - w0) * u ** 0.8 }; }); }
const HEAP = boarding([-138, 3.7, 234.6], [-106.6, 12.45, 250], 5, 1.6), PLANK = boarding([30, 3.8, 243.6], [59.6, 12.4, 250], 3.6, 1.4), BRANCH = boarding(off(773, 4.6, 0.04), [119.4, 13.3, 249.9], 3.8, 1.2);
export function kitchenGarden(k: TrackKit, back = false): void {
  for (const s of FRAMES) coldFrame(k, s);
  for (let s = BEANS[0]; s <= 692; s += 5) here(k, s, () => { for (const d of [-1, 1]) k.tube([[-9.8 * d, 0, 0], [-1 * d, 13.5, 0], [1.4 * d, 16, 0]], 0.35, { mat: 'wood', straight: true, solid: false, sides: 5, step: 3.27 }); });
  kitchenGardenPlants(k); for (let s = BEANS[0]; s <= 692; s += 5) beans(k, s); if (back) scarecrow(k, [57, 245.4], -112); else scarecrow(k);
  // compost heap and wheelbarrow: both end where a fence rail begins. Who comes from the other side has no use for the heap: there it keeps off the road
  const pile = back ? boarding([-138, 3.7, 242.5], [-106.6, 12.45, 250], 2.5, 1.6) : HEAP; k.road(pile, { mat: 'soilTop', thick: 9, side: 'soil' }); if (!back) boost(k, HEAP.slice(2, 5)); // it fills the corner right up to the fence: nobody gets lost behind it
  k.add(sweep(curve(pile, { step: 1.5 }), (f) => { const T = FENCES.south, n = T.length, far = Math.min(...[n - 2, n - 3, n - 4].map((i) => { const [a, , b] = T[i], [c, , d] = T[i + 1], ex = c - a, ez = d - b, det = f.right.x * ez - f.right.z * ex; return ((a - f.pos.x) * ez - (b - f.pos.z) * ex) / det; }).filter((v) => v > 0)), u = Math.min(1, (f.pos.x + 139) / 14), up = Math.min(1.5 * u, 12.1 - f.pos.y), w = far - f.w; return [[f.w - 0.15, -0.04], [f.w + w * 0.15, up * 0.5], [f.w + w * 0.55, up * 0.8], [far + 0.3, up]]; }), { mat: 'soil' });
  notice(k, { at: [-136.4, 9.15, 255.3], rot: 180, w: 7.4, tilt: 2, lines: [['COMPOST', 1.2], ['(it was lunch)', 0.9]] });
  k.deco(() => { // what is left of lunch
    k.group({ at: [-123, 10.6, 252.6], rot: [8, 30, 62] }, () => { k.lathe([[0.95, 0], [1.05, 0.5], [0.42, 1.2], [0.42, 2], [1, 2.6], [0.8, 3.1]], { ...flat('#fff3d2'), sides: 9 }); k.lathe([[0.98, -0.05], [1.09, 0.5]], { ...flat(RED), sides: 9 }); k.lathe([[1.03, 2.6], [0.84, 3.15]], { ...flat(RED), sides: 9 }); k.cyl(0.09, 1.1, { ...flat('#7a5a3c', [0, 3, 0], { rot: [0, 0, 18] }), sides: 5 }); });
    k.group({ at: [-115.6, 12.4, 253], rot: [0, 200, 0] }, () => { for (const a of [20, 130, 250]) k.tube([[0, 0.9, 0], [Math.cos(a * RAD) * 1.2, 0.62, Math.sin(a * RAD) * 1.2], [Math.cos(a * RAD) * 2.3, 0.1, Math.sin(a * RAD) * 2.3]], 0.42, { ...flat(SUNNY), sides: 6 }); k.cyl(0.24, 0.8, { ...flat('#7a5a3c', [0, 0.8, 0], { rot: [0, 0, 12] }), sides: 6 }); });
    k.group({ at: [-127.6, 8.2, 249.4], rot: [62, 60, 0] }, () => { k.box(3.4, 0.24, 0.3, flat('#fff8e8')); for (const x of [-1, -0.35, 0.3, 0.95]) k.box(0.18, 1.5 - Math.abs(x) * 0.4, 0.22, flat('#fff8e8', [x, -0.7 + Math.abs(x) * 0.2, 0])); k.cone(0.75, 1, { ...flat('#fff8e8', [1.7, 0.12, 0], { rot: [0, 0, -90] }), sides: 4 }); k.cone(0.7, 0.9, { ...flat('#fff8e8', [-2.4, 0.12, 0], { rot: [0, 0, -90] }), sides: 4 }); });
  }); if (back) return; k.road(PLANK, { mat: 'wood', thick: 0.5 }); boost(k, PLANK.slice(2, 5), 2); N.wheelbarrow(k, [54.4, 3.7, 247.4], { rot: 96, scale: 0.68, load: 'pumpkins' }); // tulips would grow through the plank
}

// -------------------------------------------------------------------------------------------------- oak, shed, kennel

export const DECK = 24, TRAMP: V3 = [66, 4.6, 236], TARP: V3 = [138, 6.2, 143], RIDGE = 17.4, SHED: V3 = [134, 0, 107];
/** Stepping stones that lead to the clipped cat in the hedge, and on from behind it. Nobody knows why, until the last lap. */
export function stones(k: TrackKit): void {
  const lay = (pts: V3[], surf: 'soft' | 'rough') => { const F = curve(pts.map((p) => ({ p })), { step: 4.6 }); k.road(pts.map((p) => ({ p: [p[0], ground(p[0], p[2]) + 0.06, p[2]] as V3, w: 3 })), { mat: 'flat', only: 'collision', thick: 0, surf }); F.forEach((f, i) => { const { x, z } = f.pos; k.cyl(1.9 + 0.3 * Math.sin(i * 2.3), 0.4, { mat: 'flags', at: [x + 0.5 * Math.sin(i * 1.7), ground(x, z) - 0.25, z], rot: [0, i * 50, 0], scale: [1.15, 1, 0.95], sides: 9, solid: false }); }); };
  lay([[53, 0, 209], [58, 0, 203], [65, 0, 193], [70, 0, 183]], 'soft'); lay([[70, 0, 153], [69.6, 0, 146], [69, 0, 134]], 'rough');
}

/** The washing line: from the treehouse down to the bend at the kennel. */
const LINE: V3[] = [[98.8, DECK - 0.4, 184.4], [97, 19.6, 172.6], [93, 11.6, 158], [89.2, 5.2, 147.6]];

/** Height of the trunk, and how thick it is on the way up. */
const TRUNK = 62, girth = (u: number): number => 6.2 + 7.6 * Math.exp(-u * 8.8) - Math.max(0, u - 0.72) * 11;
export function oak(k: TrackKit, back = false): void {
  const [x, z] = OAK; k.lathe([[17, -2], [12, 3], [9, 9], [7.6, 18], [7, 34], [6, 50], [3, 60]], { mat: 'bark', only: 'collision', at: [x, 6, z], sides: 14 }); trunk(k, [x, 4, z], TRUNK, girth); crown(k, [x, 0, z]); kite(k, { at: [62.6, 54, 214], rot: [10, -84, 16], scale: 1.35 }); oakFoot(k, [x, 4, z], TRUNK, girth);
  // roots over the road: from the trunk (r 9) to the ground just inside the fence
  for (const [a, lift] of [[14, 11], [64, 12.5], [128, 11.5]]) { const s = Math.sin(a * RAD), c = Math.cos(a * RAD), P = (r: number, y: number, o = 0): V3 => [x + s * r + c * o, y, z + c * r - s * o]; k.tube([P(5, 22), P(14, 23.5, 1), P(25, 11 + lift, -1), P(35, 10 + lift, 0.6), P(43.4, 13, 0), P(46.4, 5, 0.6)], (u) => 2.9 - 1.5 * u, { mat: 'bark', sides: 10, step: 1.6 }); }
  k.box(30, 1.2, 30, { mat: 'wood', at: [97, DECK - 1.2, 206.5], rot: 40.5 }); k.road([[98.4, DECK, 189, 1.3], [98.7, DECK, 186.2, 0.9]].map(([a, b, c, w]) => ({ p: [a, b + 0.05, c] as V3, w })), { mat: 'cap', thick: 0.5 }); treehouse(k, [97, DECK, 206.5], 40.5, back ? [] : LINE);
  k.lathe([[10.6, -0.4], [9.6, 0.5], [8, 0.6]], { ...flat('#3f6fc0', [TRAMP[0], 4, TRAMP[2]]), sides: 28, surf: { type: 'bounce', power: 59 } }); k.cyl(8, 0.4, { mat: 'dark', at: [TRAMP[0], 4.2, TRAMP[2]], sides: 28, surf: { type: 'bounce', power: 59 } });
  if (back) return; k.rail(LINE, { mat: 'chalk', r: 0.18 });
  // a branch has come down on the fence. Somebody has nailed boards on it and calls it a railway
  k.road(BRANCH, { mat: 'cap', thick: 0.35 }); boost(k, BRANCH.slice(2, 5), 1.8); k.tube(BRANCH.map(({ p, w }): V3 => [p[0], p[1] - 0.5 - w * 0.55, p[2]]), (u) => 2.3 - 1.5 * u, { mat: 'bark', sides: 9, solid: false, step: 2 }); k.tube([[98, 2, 254.6], [97, 9, 254.2], [98.2, 13.5, 254.6], [96.6, 17, 254.6]], (u) => 1 - 0.6 * u, { mat: 'bark', sides: 7, solid: false, step: 2 }); k.ball(3, { mat: 'crown', at: [96.6, 18.6, 254.8], seg: 12, solid: false }); // next door
}

/** A tyre on a rope, to and fro across the road. */
export function swing(k: TrackKit): void {
  const q = at(843), top = 46, l = 31.5, yaw = (q.yaw + 90) * RAD; k.tube([[OAK[0], 48, OAK[1]], [q.x - 6, 50, q.z - 2], [q.x + 3, top + 0.6, q.z + 1]], (u) => 2.6 - 1.4 * u, { mat: 'bark', solid: false, sides: 9, step: 2 });
  k.mover('tyre swing', { hazard: { kind: 'spin', radius: 2.6, offset: [0, -l, 0] }, solid: false, motion: (t, p, r) => { const a = 0.34 * Math.sin((t * 2 * Math.PI) / 4.4); p.set(q.x, top, q.z); r.set(Math.cos(yaw) * 0, 0, 0, 1); const s = Math.sin(a / 2), c = Math.cos(a / 2), cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2); r.set(cy * s, sy * c, -sy * s, cy * c); }, build: () => { k.cyl(0.22, l - 2, { mat: 'chalk', at: [0, -l + 2.4, 0], sides: 6 }); k.torus(2.4, 1.05, { ...gloss('#4a4560', [0, -l, 0]), rot: [0, 0, 90], seg: 22, sides: 10 }); } });
}

/** Off the knoll, onto the tarpaulin over the firewood (it bounces), up the hipped end of the roof, along the ridge, and away over the last corner. */
export function shed(k: TrackKit, back = false): void {
  k.group({ at: SHED }, () => {
    k.extrude([[-14, -1], [14, -1], [14, 10.6], [0, RIDGE - 0.9], [-14, 10.6]], 34, { mat: 'shedwall', at: [0, 0, -4], world: true }); k.prism(32, RIDGE - 10.2, 37.6, { mat: 'shingle', at: [0, 10.05, -5.2] });
    k.deco(() => shedTrim(k, RIDGE)); k.sweep([[0, RIDGE, 13.4], [0, RIDGE, -24]].map((p) => ({ p: p as V3 })), [[-3.4, -1.8], [-1.6, 0], [1.6, 0], [3.4, -1.8]], { mat: 'cap', straight: true, step: 1.5, smooth: false }); // boards along the ridge
    // a lean-to that starts right behind the tarpaulin: whoever bounces too late runs up it
    const top: V3 = [0, RIDGE - 0.04, 13], low: V3 = [3, 6, 27.6], P = (u: number): V3 => [low[0] * (1 - u), low[1] + (top[1] - low[1]) * u, low[2] + (top[2] - low[2]) * u]; k.road([0, 0.35, 0.7, 1].map((u) => ({ p: P(u), w: 9 - 7.2 * u })), { mat: 'shingle', side: 'wood', thick: 0.5, straight: true });
    k.deco(() => { for (let i = 1; i < 9; i++) { const [x, y, z] = P(i / 9); k.box(5, 0.22, 0.6, { mat: 'cap', at: [x, y, z], rot: [38, 0, 0] }); } }); for (const s of [-1, 1]) k.cyl(0.5, 6, { mat: 'wood', at: [3 + s * 8, 0, 26.8], sides: 8 });
  });
  plotters(k, [SHED[0] - 14.75, 4.2, SHED[2] - 9]); const [x, y, z] = TARP, w = 7, l = 9.5; if (!back) k.boostPad([134, RIDGE + 0.02, 100], 180, { w: 3.2 }); k.group({ at: [x, 0, z] }, () => {
    k.add(sheet(w, l, y), { ...gloss('#4f9fd6'), surf: { type: 'bounce', power: 40, foot: 'cloth' } }); k.add(sheet(w, l, y - 0.06, true), { ...gloss('#3a7fb4'), solid: false }); /* from below as well, or one stands under a ceiling nobody sees */ flap(k, w, l, y); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(0.5, y + 0.4, { mat: 'wood', at: [a * (w - 0.6), 0, b * (l - 0.6)], sides: 8 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) k.cyl(1.25, 11, { mat: 'bark', top: 'logend', bottom: 'logend', at: [-5 + i * 2.5, 1.2 + j * 2.4, -5.5], rot: [90, 0, 0], sides: 9, surf: 'road' });
  });
  k.road([[149.6, 9.7, 191, 4.6], [148.2, 9.8, 186.5, 4.4], [146.3, 10.4, 180.4, 4]].map(([a, b, c, h]) => ({ p: [a, b, c] as V3, w: h })), { mat: 'wood', thick: 0.6 }); // a board over the edge of the knoll
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) k.cyl(1.6, 12, { mat: 'bark', top: 'logend', bottom: 'logend', at: [107 + i * 3 + j * 1.5, 1.3 + j * 2.7, 118], rot: [90, 0, 0], sides: 9, surf: 'road' }); // log pile between kennel and shed: no way through
}
/** Its front hangs down to the grass: whoever comes in short used to hit the hem or the logs behind it. Now that throws as well. */
function flap(k: TrackKit, w: number, l: number, y: number): void {
  const at = (u: number, x: number): V3 => [x * (w + 1.3 * u * u), y + (1 - u) * (0.6 * Math.abs(x) - 0.3) - 3.9 * u, l - 0.04 + 5 * u - 0.5 * Math.sin(Math.PI * u)], N = [-1, -0.5, 0, 0.5, 1];
  for (const [a, b] of [[0, 0.5], [0.5, 1]]) for (let i = 0; i < 4; i++) for (const under of [false, true]) { const q = [at(b, N[i]), at(b, N[i + 1]), at(a, N[i + 1]), at(a, N[i])]; if (under) q.reverse(); k.quad(q[0], q[1], q[2], q[3], { ...gloss(under ? '#3f7fb8' : '#4f9fd6'), solid: !under, surf: { type: 'bounce', power: 41, foot: 'cloth' } }); }
}
/** A tarpaulin tied to four posts, sagging a little. */
const sheet = (w: number, l: number, y: number, under = false) => { const P: [number, number][] = [[-w, 0.3], [-w / 2, -0.1], [0, -0.3], [w / 2, -0.1], [w, 0.3]]; return sweep(curve([{ p: [0, y, l] }, { p: [0, y - 0.7, 0] }, { p: under ? [0, y + 0.33, 0.6 - l] : [0, y + 0.4, -l] }]), under ? P.reverse() : P, { smooth: true }); };
export function kennel(k: TrackKit): void {
  k.group({ at: [KENNEL[0], 0, KENNEL[1]], rot: -90 }, () => { k.box(15, 10, 17, { mat: 'barn', only: 'collision', at: [0, -0.5, 0] }); k.prism(18, 7, 19, { mat: 'shingle', only: 'collision', at: [0, 9.5, 0] }); k.deco(() => kennelTrim(k)); });
}

// --------------------------------------------------------------------------------------------------- the fence

/** Posts with a neighbour's cat on them. */
const WATCHERS: Record<string, number[]> = { south: [14, 19], north1: [1, 2], north2: [0, 2, 3], north3: [2, 4, 7, 10, 13], west: [1, 3, 6] };
/** Every post is a cat, from behind and from in front. */
function finial(k: TrackKit, at: V3, rot: number): void { k.group({ at, rot, scale: 0.86 }, () => k.deco(() => { k.ball(1, { mat: 'post', at: [0, 0.75, 0], seg: 8 }); for (const s of [-1, 1]) k.cone(0.5, 1, { mat: 'post', at: [s * 0.52, 1.35, 0], rot: [0, 45, -s * 12], sides: 4 }); })); }
export function fences(k: TrackKit, back = false): void {
  for (const [name, top] of Object.entries(FENCES)) {
    const straight = name === 'south', P = top.map((p) => ({ p }));
    k.sweep(P, [[-0.35, -0.3], [0.35, -0.3], [0.35, -14], [-0.35, -14], [-0.35, -0.3]], { mat: 'fence', straight, step: 3, smooth: false }); k.sweep(P, [[-0.75, -0.45], [-0.75, 0], [0.75, 0], [0.75, -0.45], [-0.75, -0.45]], { mat: 'cap', straight, step: 3, smooth: false });
    const C = curve(P, { straight, step: 1 }); if (name === 'north3' || name === 'west') k.sweep(P, (f) => { const out = name === 'north3' ? brim(f.pos.x, f.pos.z) : 1.15; return [[out, 28], [out, -0.6]]; }, { mat: 'cap', only: 'collision', surf: 'slick', step: 3 }); // nobody falls off where there is nothing to fall onto; round the bird table it stands further out
    for (let i = 0, n = Math.round(C.length / 15); i <= n - (straight ? 1 : 0); i++) { const f = C[Math.round(((C.length - 1) * i) / n)], x = f.pos.x + f.right.x * 1.7, z = f.pos.z + f.right.z * 1.7; if (name === 'north3' && f.s > 46 && f.s < 73) continue; /* the bird table */ k.box(1.5, 13, 1.5, { mat: 'post', at: [x, f.pos.y - 11.6, z], rot: Math.atan2(f.tan.x, f.tan.z) / RAD, solid: false }); finial(k, [x, f.pos.y + 1.4, z], Math.atan2(-f.right.x, -f.right.z) / RAD); if (WATCHERS[name]?.includes(i)) k.spectator([x, f.pos.y + 2.8, z], Math.atan2(-f.right.x, -f.right.z) / RAD, { pose: i % 3 ? 'sit' : 'wave' }); }
  }
  if (!back) for (const r of Object.values(RAILS)) k.rail(r.map(([x, y, z]): V3 => [x, y + 0.05, z])); if (!back) perches(k);
  const S = FENCES.south; S.slice(1, -2).forEach((b, i) => { const a = S[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]), more = i < S.length - 4 ? 1.4 : 0, x = (b[0] - a[0]) / l, z = (b[2] - a[2]) / l, m = (more - 1.4) / 2; k.blocker(0.5, 50, l + 1.4 + more, { at: [(a[0] + b[0]) / 2 + x * m - z * 1.4, -2, (a[2] + b[2]) / 2 + z * m + x * 1.4], rot: Math.atan2(x, z) / RAD }); });
  for (const [a, b] of [[[38, 252.4], [62, 252.4]], [[168.6, 113], [168.6, 96]]]) k.blocker(0.5, 50, Math.hypot(b[0] - a[0], b[1] - a[1]), { at: [(a[0] + b[0]) / 2, -2, (a[1] + b[1]) / 2], rot: Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD }); // nor through a gate, unless there is a garden behind it
}

/** Along the gate a board leads back up to the next stretch of fence: for whoever fell short of the hop, or was thrown off before it. */
function wayBack(k: TrackKit): void {
  const N = [[-14, 2.75, 1.95, 0], [-7, 2.55, 1.8, 0.26], [0, 2.4, 1.65, 0.52], [6, 1.9, 1.5, 0.73], [11, 1.1, 1.3, 0.88], [15, 0.4, 1.15, 0.97], [18, 0, 1.05, 1]]; // along the fence, in from it, half as wide, how far up
  const gates: [(t: number, i: number) => [number, number], number][] = [[(t, i) => [167 - i, 112 - t], 8.9]];
  for (const [put, top] of gates) {
    const [x0, z0] = put(-14, 2.75), y0 = ground(x0, z0) - 0.05, P = N.map(([t, i, w, f]) => { const [x, z] = put(t, i); return { p: [x, y0 + (top - y0) * f, z] as V3, w }; });
    k.road(P, { mat: 'cap', thick: 0.45 }); const C = curve(P, { step: 1.5 }); k.add(sweep(C, (f) => [[f.w - 0.1, -0.5], [f.w - 0.1, -10], [-f.w + 0.1, -10], [-f.w + 0.1, -0.5]], { smooth: false }), { mat: 'cap', only: 'collision', surf: 'slick' }); // nobody gets lost underneath
    for (const j of [2, 4]) for (const s of [-1, 1]) { const [t, i, w] = N[j], [x, z] = put(t, i + s * (w - 0.35)); k.cyl(0.4, P[j].p[1] - y0, { mat: 'post', at: [x, y0 - 0.4, z], sides: 7, solid: false }); }
  }
}

/** A low hedge fills the strip between the road round the oak and the fence. Whoever leaves the road there slides back onto it; whoever leaps onto it is one hop from the rail. */
export function border(k: TrackKit): void {
  const road = Array.from({ length: 60 }, (_, i) => at(764 + i * 2)), F = curve(FENCES.north3.map((p) => ({ p })), { step: 2 }).filter((f) => f.s > 26 && f.s < 106), a = F[0].s, b = F[F.length - 1].s, ease = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
  const P = curve(F.map((f) => ({ p: [f.pos.x - f.right.x * 0.4, ground(f.pos.x, f.pos.z), f.pos.z - f.right.z * 0.4] as V3 })), { step: 2 }); k.add(sweep(P, (f) => { const d = (Math.min(...road.map((q) => Math.hypot(q.x - f.pos.x, q.z - f.pos.z))) - 10) * ease(f.s / 20) * ease((b - a - f.s) / 16) + 0.3; return [[-d, -2], [-d, 2.3], [-d + Math.min(d / 2, 0.6), 2.9], [0, 2.9]]; }, { smooth: false }), { mat: 'rosehedge', world: true }); climber(k, P.filter((_, i) => i % 6 === 0).map((f): V3 => [f.pos.x - f.right.x, f.pos.y + 2.5, f.pos.z - f.right.z]), [0, 1, 0], { roses: 34, leaves: 150, spread: 3.4, seed: 8 });
}

// ---------------------------------------------------------------------------------------------------- the ways

function routes(k: TrackKit): void {
  const main: RouteNode[] = []; const on = (a: number, b: number, every = 9): void => { for (const p of way(a, b, every)) main.push({ ...p, w: p.w - 0.5 }); }, take = (s: number, h: number): void => { main.push({ p: off(s, 0, h), w: 6, jump: 'hold' }); };
  on(0, EDGE - 13, 10); take(EDGE - 0.6, 1.3); on(110, FRAMES[0] - 2); for (const s of FRAMES) { main.push({ p: off(s + 10, 0, HIGH / 2), w: 7 }); take(s + 19.6, HIGH); } on(FRAMES[1] + 58, LEDGE - 15, 9); take(LEDGE - 0.6, 1.3); on(LEDGE + 44, LENGTH - 8, 9);
  const tag = (name: string, s: number) => { const p = off(s, 0); let b = Infinity, n = main[0]; for (const q of main) { const d = (q.p[0] - p[0]) ** 2 + (q.p[2] - p[2]) ** 2; if (d < b && !q.tag && !q.jump) { b = d; n = q; } } n.tag = name; };
  const up = (P: { p: V3; w: number }[]): RouteNode[] => P.filter((_, i) => i % 2 === 0 || i === P.length - 1).map(({ p, w }, i, a) => ({ p, w: Math.max(1, w - 0.6), ...(i === a.length - 1 ? { air: true } : {}) })); const W = 3, alt = (name: string, a: number, b: number, nodes: RouteNode[], o: { weight?: number; skill?: number; when?: 'early' | 'final'; settle?: number } = {}) => { tag(`${name}<`, a); tag(`${name}>`, b); k.alt(name, { from: `${name}<`, to: `${name}>`, ...o }, nodes); };
  const R = RAILS, P = PERCHES, rail = (run: V3[], end: Partial<RouteNode> = {}): RouteNode[] => run.map((p, i) => ({ p, w: 1, rail: true, ...(i === run.length - 1 ? end : {}) }));
  const hop = (run: V3[]): RouteNode[] => { const n = rail(run), b = n[n.length - 1], a = n[n.length - 2], l = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]); n[n.length - 1] = { ...b, p: b.p.map((v, i) => v + ((a.p[i] - v) * 2.6) / l) as V3, jump: 'hold' }; return n; }; // hop a little before the rail ends
  const patrol = (): RouteNode[] => [...along(P.table), ...rail(R.corner), ...along(P.platform), ...rail(R.station), ...along(P.shelf, { jump: 'hold' }), ...rail(R.gnomes), ...along(P.post), ...rail(R.house, { rail: false, air: true }), { p: [116, 5, 21], w: 4 }];

  // skill: how good a bot has to be to try it. In the slowest class most of them stay on the road and leave the good ways to whoever finds them.
  alt('duck', 104, 338, [{ p: [-42, 0, 21.5], w: 4 }, { p: [-52, 0, 18], w: W }, { p: [-59.4, 0.2, 16], w: W, air: true }, { p: [DUCK[0] + 5, 8.8, DUCK[2] + 0.3], w: W, jump: 'tap' }, { p: [WHALE[0] + 2.6, 3.7, WHALE[2] - 1.6], w: W, jump: 'tap' }, { p: [-167, 0, 70], w: 4 }], { skill: 0.15 });
  alt('shelf', 284, 414, [{ p: off(294, 4), w: 4 }, { p: off(304, 9), w: W }, { p: off(312, 12), w: W }, { p: off(GLASS[0] - 16, 13, 0.3), w: 2.6 }, { p: off(GLASS[0] + 1, 13, SHELF), w: 2.6 }, { p: off(GLASS[0] + 27, 13, SHELF), w: 2.6 }, { p: off(GLASS[1] - 1, 13, SHELF), w: 2.6, air: true }, { p: off(GLASS[1] + 15, 6), w: 4 }], { skill: 0.2 });
  alt('fence', 508, 762, [...up(HEAP), ...rail(R.heap), ...along(P.arch), ...hop(R.beans), { p: [35, 4, 238.6], w: 4 }, { p: [46, 4, 227], w: 4 }, { p: [55, 4, 217], w: 4 }], { skill: 0.25 });
  alt('greener', 492, 736, [{ p: [-152, 4, 229], w: 4 }, { p: [-141.4, 4.6, 241], w: W, air: true }, { p: HOPPER, w: W, jump: 'tap' }, { p: [-120, 16.6, 262.4], w: 4, air: true }, { p: [-104, 4.1, 277], w: 7 }, { p: [-82, 4.1, 274.6], w: 7 }, { p: [-60, 4.1, 272], w: 7 }, { p: [-36, 4.1, 270.6], w: 7 }, { p: [-14, 4.1, 270], w: 5 }, ...along(SLIDE), { p: [43, 4, 232.6], w: 4 }], { skill: 0.2 });
  alt('roof', 246, 596, [{ p: off(257, 2.4), w: 4 }, ...BOARDS.slice(1).map(({ p, w }, i, a): RouteNode => ({ p, w: w - 0.6, ...(i === a.length - 1 ? { jump: 'glide' } : {}) })), { p: [-124, 25.4, 168], w: 5, air: true }, { p: [-105.4, 4.7, 204], w: 5 }], { skill: 0.4 });
  alt('barrow', 664, 1150, [{ p: [1, 4, 238.4], w: 4 }, { p: [16, 4, 241], w: 4 }, ...up(PLANK), ...rail(R.barrow), ...patrol()], { skill: 0.35 });
  alt('branch', 756, 1150, [{ p: off(764, 3), w: 4 }, ...up(BRANCH).map((q) => ({ ...q, air: undefined })), ...patrol().slice(3)], { skill: 0.3 });
  alt('treehouse', 664, 984, [{ p: [1, 4, 237.4], w: 4 }, { p: [20, 4, 237.2], w: 4 }, { p: [38, 4, 237], w: 4 }, { p: [54, 4, 236.4], w: W, air: true }, { p: [59, 4.6, 236.2], w: W, jump: 'tap' }, { p: [94, DECK, 210], w: 5 }, { p: [97.6, DECK, 195], w: 2.4 }, { p: [98.7, DECK, 187.4], w: 1.4, air: true }, ...rail(LINE, { rail: false, air: true }), { p: [82, 0, 133], w: 4 }], { skill: 0.45 });
  alt('shed', 862, 1150, [{ p: [149, 9.8, 189], w: 3.4 }, { p: [147.4, 10.1, 184.6], w: 3.4, jump: 'hold' }, { p: TARP, w: 3, jump: 'tap' }, { p: [134, RIDGE, 116], w: 1.6 }, { p: [134, RIDGE, 84.6], w: 1.6, jump: 'glide' }, { p: [112, 5, 26], w: 5 }], { skill: 0.5 });
  alt('hole', 728, 992, [{ p: [54, 4, 208], w: 5 }, { p: [65, 4, 194], w: 4 }, { p: [HOLE.x, 4, 180], w: W }, { p: [HOLE.x, 4, 174], w: W }, { p: [HOLE.x, 0.6, 154], w: W }, { p: [69, 0, 140], w: 4 }], { when: 'final', settle: BURST + 0.7, weight: 0.6 });
  k.main(main);
  extras(k);
}

/** Boxes, boosts, and kibble along the lines worth finding. */
function extras(k: TrackKit): void {
  const row = (s: number, count = 5) => { const q = at(s); k.items([q.x, heightAt(s), q.z], q.yaw, { count, gap: 3 }); }, pad = (s: number, right = 0) => boost(k, [-3.4, 0, 3.4].map((d) => ({ p: off(s + d, right) })));
  row(134); row(512); row(812); row(1050); k.items([134, RIDGE, 91], 180, { count: 1 }); k.items([94, DECK, 200], 180, { count: 2, gap: 4 }); k.items([-94, 4.1, 275.6], 90, { count: 3, gap: 4 }); k.items(BOARDS[11].p, 25, { count: 1 }); k.items(PERCHES.platform[3].p, 180, { count: 1 });
  pad(347, 1); pad(424, -3); pad(664, 3); pad(745, -1); pad(794, -2); pad(866); pad(1044, -3);
  pad(196, 1); pad(486, -1); pad(622, 2); pad(938); pad(1098, 2); // the road is never the slow way: whoever stays on it gets a push where the others climb
  for (const [P, i] of [[PERCHES.table, 6], [PERCHES.platform, 5], [PERCHES.shelf, 3], [PERCHES.shelf, 6], [PERCHES.post, 3], [PERCHES.post, 6]] as const) boost(k, P.slice(i - 1, i + 2), P[i].w - 1.2);
  boost(k, BOARDS.slice(8, 10), 1.9); boost(k, BOARDS.slice(12, 14), 1.9); boost(k, [[-86, 0, 274.8], [-79, 0, 274]].map(([x, , z]) => ({ p: [x, 4.1, z] as V3 })), 3); boost(k, [[-22, 0, 270], [-15, 0, 269.8]].map(([x, , z]) => ({ p: [x, 4.1, z] as V3 })), 3);
  k.kibble([[-59, 3, 17], [-68, 9, 16], [-79, 10, 15.5]], 4); k.kibble([[-137.6, 8, 44.2], [-140.6, 9.6, 46.9]], 2); k.kibble([[-147.5, 0.6, 52.4], [-159.5, 0.6, 63.2]], 3); k.kibble([off(312, 12), off(320, 13, 0.3), off(337, 13, SHELF)], 4); k.kibble([off(352, 13, SHELF), off(372, 13, SHELF)], 4);
  k.kibble(HEAP.slice(3, 9).map((q) => q.p), 4); k.kibble([[-95, 12.2, 250], [-68, 12.2, 250]], 4); k.kibble([[-35, 12.2, 250], [4, 12.2, 250]], 5); k.kibble(PLANK.slice(1, 9).map((q) => q.p), 4); k.kibble([[100, 12.4, 250], [126, 13.4, 250]], 4); k.kibble([[167, 14, 180], [167, 10, 150]], 5);
  k.kibble([[-131, 13, 252.6], [-123, 17.6, 260], [-114, 14, 268]], 4); k.kibble([[-56, 4.1, 272], [-34, 4.1, 270.6]], 3); k.kibble(SLIDE.slice(1, 5).map((q) => q.p), 3); k.kibble([BOARDS[5].p, BOARDS[6].p, BOARDS[7].p, BOARDS[8].p], 4); k.kibble([[-137, 27.4, 136], [-130, 28, 152], [-123, 25, 170]], 3);
  k.kibble([off(972, -4), off(984, -5.6), off(996, -5.6)], 3); // to where the dog sneezes
  k.kibble(BRANCH.slice(2, 9).map((q) => q.p), 4); k.kibble([[62, 9, 236], [66, 17, 232]], 3); k.kibble([[98.2, 22.2, 180], [95.4, 16.4, 166], [90.6, 7.6, 151]], 4); k.kibble([[144, 14.5, 170], [140, 12, 160]], 3); k.kibble([[134, RIDGE, 116], [134, RIDGE, 104]], 3);
}

export const track: TrackDef = {
  info: INFO.garden,
  build() {
    const k = new TrackKit(INFO.garden, STYLE); paints(k);
    beyond(k); lawns(k); road(k); lips(k); house(k); patio(k); furniture(k); pool(k); sandpit(k); greenhouse(k); hedge(k); kitchenGarden(k); oak(k); swing(k); shed(k); kennel(k); stones(k); shedDoor(k, SHED); dog(k); fences(k); wayBack(k); border(k); gates(k); signposts(k); borders(k); edges(k); neighbours(k); greener(k); boards(k); lawnLife(k); laneLife(k); life(k);
    k.start([START[0], 5, START[1]], -90); routes(k);
    { const s = LEDGE + 10, q = at(s); k.zone('camera', off(s, 0, 9), [30, 30, 46], { rot: q.yaw, cam: { pitch: 4, fov: 1.07, dist: 1.1 } }); k.zone('camera', [97, DECK - 5, 178], [16, 26, 34], { cam: { pitch: 5, fov: 1.06, dist: 1.08 } }); } // off the root, down the washing line: the whole garden at once
    for (const [p, w] of [[[97, DECK + 4, 206], [30, 9, 30]], [[at(843).x, 18, at(843).z], [18, 18, 6]]] as [V3, V3][]) k.zone('trigger', p, w, { name: 'sfx:creak' }); // old planks, old rope
    k.zone('reverb', [at(364).x, 11, at(364).z], [36, 22, 56], { rot: at(364).yaw, power: 0.35, name: 'greenhouse' });
    return k.killBelow(-14).flyover(
      { from: [-66, 9, 40], to: [-26, 60, 142], lookFrom: [-91, 9.5, 14], lookTo: [-52, 12, 0], dur: 4 }, // the admiral, and then how large his garden is
      { from: [-16, 31, 284], to: [50, 26, 248], lookFrom: [14, 4, 236], lookTo: [106, 24, 204], dur: 4 }, // over the heads of the mice, past the cat in the hedge, to the treehouse
      { from: [86, 17, 122], to: [67, 9.5, 97], lookFrom: [22, 4, 118], lookTo: [32, 3, 112], dur: 4 }, // sssh
    ).finish();
  },
};
