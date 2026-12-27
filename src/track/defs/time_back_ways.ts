// LONG, LONG AGO, the other ways: three trampolines, the express lane, four garden terraces, a concrete dinosaur, two swans, geysers, a crater, the grass beside a sleeper, a thread, and some bones.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { AT, BOATS, CRATER, FUTURE, JETTY, PARK, STONE, beds, ground, node, points, type Era, type P } from './time_plan.ts';
import { lay } from './time_roads.ts';
import { FLOES, back } from './time_back_plan.ts';
import { BACK, concreteWay, swanWay } from './time_park.ts';
import { EXPRESS, expressLane } from './time_future.ts';

const at = (era: Era, x: number, y: number, z: number, w: number, more: Partial<RouteNode> = {}): RouteNode => node(AT[era][0] + x, AT[era][1] + y, AT[era][2] + z, w, more);

// ------------------------------------------------------------------------------------------- the day after tomorrow

/** Trampolines for humans, from the playground to the show: middle of each cushion's top, and how hard it throws. */
export const TRAMPS: [V3, number][] = [[[-69, 84.4, -36], 47], [[-58.4, 95.4, -68], 47]];
export function trampolines(k: TrackKit): void { for (const [[x, y, z], power] of TRAMPS) k.group({ at: [x, y - 0.5, z], rot: 180 - 18 }, () => k.box(12, 0.5, 13, { mat: 'cushion', at: [0, 0, 0], surf: { type: 'bounce', power } })); }

// ----------------------------------------------------------------------------------------------------------- today

/** The terraces: a straight line up the hill from the market. `u` along it, wall by wall. */
const FROM = [166, 16], HEAD = [-0.717, -0.697];
export const STEPS: [u: number, top: number][] = [[38, 17], [56, 26], [74, 35], [92, 44]], WIDE = 13, END = 108;
export const stepAt = (u: number, y: number, side = 0): V3 => [FROM[0] + HEAD[0] * u - HEAD[1] * side, y, FROM[1] + HEAD[1] * u + HEAD[0] * side]; // side + = to the left
export const STEP_YAW = Math.atan2(HEAD[0], HEAD[1]) * 180 / Math.PI;
const OVER: P[] = [[89, -59, 44, 6], [82, -62.4, 45, 6], [74, -64, 46, 6], [57, -66, 46, 6], [42, -74, 46, 6], [35, -90, 45.94, 6], [31, -103, 45.94, 6]]; // the end a hair lower than the road it runs into
export function terraces(k: TrackKit): void {
  lay(k, PARK, [[176, 23, 3.9, 5], [168, 18, 5, 6], [152, 2.4, 7, 6], [139.4, -9.8, 8, 6.4]], { curb: null, thick: 0.5 }); lay(k, PARK, OVER, { curb: null, thick: 0.5 });
  STEPS.forEach(([u, y], i) => { const u1 = STEPS[i + 1]?.[0] ?? END; for (let v = u; v < u1; v += 4) for (const q of [-5, 0, 5]) { const p = stepAt(v, 0, q); beds[PARK].push({ x: p[0], y: y - 2, z: p[2], w: 2 }); } k.group({ at: stepAt(u, 0), rot: STEP_YAW }, () => k.box(WIDE, 12, u1 - u, { mat: 'sisal', top: 'grass1', at: [0, y - 12, (u1 - u) / 2] })); });
}

// -------------------------------------------------------------------------------------------------- long, long ago

/** Three geysers on the flank of the volcano: middle of the top of each shelf, and how hard it blows. */
export const VENTS: [V3, number][] = [[[46, 3.6, -3], 42.4], [[47.6, 17.8, -25.6], 46], [[51, 32, -44], 52]];
const FLANK: P[] = [[64, -53, 46, 7], [57, -61, 46, 6.4], [45, -73, 46, 6], [38, -88, 45.94, 6], [34, -103, 45.94, 6]];
export function geysers(k: TrackKit): void {
  lay(k, STONE, [[54, 30, 1.2, 6], [49.6, 19, 1.8, 6], [46.6, 3.2, 3.7, 6]], { curb: null, thick: 0.5 }); lay(k, STONE, FLANK, { curb: null, thick: 0.5 }); k.sweep(points(STONE, FLANK.slice(1, 4)), (q) => [[q.w + 0.3, -1.4], [q.w + 0.3, 5], [q.w + 1.6, 4.2], [q.w + 1.6, -1.4]], { mat: 'basalt', step: 4, smooth: false, surf: 'slick', caps: true }); // or the floes are nearer from here than from the road
  k.cyl(4.6, 5, { mat: 'stone', tint: '#f0dcc8', at: [49.4, 18.8, -34], sides: 12, r2: 4 }); k.bouncePad([49.4, 23.8, -34], { r: 3.4, power: 46 }); // a small one for whoever overshoots the second
  for (const [[x, y, z], power] of VENTS) { beds[STONE].push({ x, y: y - 1, z, w: 5 }); k.cyl(7, 5, { mat: 'stone', tint: '#f0dcc8', at: [x, y - 5, z], sides: 14, r2: 6.4 }); k.bouncePad([x, y, z], { r: 4.6, power }); }
}
/** Down past the sleeper's elbow, for whoever would rather not wake him. */
export const GRASS: P[] = [[-134, -46, 0.3, 5], [-124, -59, undefined, 5], [-108, -73, undefined, 5], [-90, -85, undefined, 5], [-68, -93, undefined, 5.4], [-44, -96, undefined, 6], [-18, -97, undefined, 7], [6, -98.6, 14.6, 7]];
export const grassWay = (k: TrackKit): void => { lay(k, STONE, GRASS.slice(1), { curb: null, thick: 0.5 }); };
/** The end of the thread: over his back, over the tar, into the grass. */
export const THREAD: V3[] = [[-64, 31.3, -112], [-74, 33.4, -110.4], [-83, 36.6, -105], [-89.4, 36, -94], [-96.6, 29.6, -74], [-104, 20, -50], [-109.6, 11, -26], [-113, 4.8, -7], [-113.4, 2.2, 8]];

// ----------------------------------------------------------------------------------------------------- the museum

/** The gangway over his bones: up from the tail, off over his head. */
export const GANG: { p: V3; w: number }[] = ([[7.4, 0.1, 190], [7.4, 1.2, 182], [7.4, 6.4, 164], [5.6, 11.4, 150], [2.4, 16.4, 138], [0.4, 20.2, 124], [0, 21.4, 106], [0, 21, 86], [0, 20, 72], [0, 18.6, 62], [0, 18, 57]] as V3[]).map((p) => ({ p, w: 2.9 }));

/** Everything one runs on beside the main road. Before the land is made: some of it lies on it. */
export function build(k: TrackKit, inside: (era: number, fn: () => void) => void): void {
  inside(FUTURE, () => { expressLane(k); trampolines(k); }); inside(PARK, () => { concreteWay(k, true); swanWay(k, true); k.box(4.4, 0.6, 6, { mat: 'planks', at: [-64.4, 0.4, 124.6], rot: -4 }); /* a plank more, for slow cats */ terraces(k); }); inside(STONE, () => { geysers(k); grassWay(k); k.rail(THREAD.map(([x, y, z]): V3 => [x, y + 0.55, z])); k.tube(THREAD, 0.55, { mat: 'thread', sides: 7, step: 2.5, solid: false }); });
  k.road(GANG, { mat: 'planks', side: 'timber', thick: 0.4, step: 2, curb: 'timber', curbH: 0.5, curbW: 0.3 });
}

export function routes(k: TrackKit): void {
  const low = (era: Era, [x, z, y, w]: P): RouteNode => at(era, x, (y ?? ground(era, x, z)) + (y === undefined ? 0.45 : 0), z, w!), step = (u: number, y: number, more: Partial<RouteNode> = {}): RouteNode => { const [x, , z] = stepAt(u, 0); return at(PARK, x, y, z, 5, more); };
  k.alt('trampolines', { from: 'swing', to: 'show', weight: 0.35, skill: 0.4 }, [at(FUTURE, -74.6, 84, -26, 5), ...TRAMPS.map(([[x, y, z]]) => at(FUTURE, x, y, z, 5, { air: true })), at(FUTURE, -48, 107.4, -106, 6)]);
  k.alt('express', { from: 'boulevard', to: 'lane', weight: 0.35, skill: 0.4 }, back(EXPRESS).map((p) => low(FUTURE, p)));
  k.alt('terraces', { from: 'market', to: 'edge', weight: 0.35, skill: 0.55 }, [at(PARK, 160, 5.9, 10.4, 6), at(PARK, 148, 7.3, -1.4, 6), ...STEPS.flatMap(([u, y], i): RouteNode[] => [step(u - 8, i ? STEPS[i - 1][1] : 8, { jump: 'hold' }), step(u + 2.5, y)]), ...OVER.map((p) => low(PARK, p))]);
  k.alt('dippy', { from: 'edge', to: 'skate', weight: 0.4, skill: 0.35 }, [at(PARK, 25.6, 46, -108, 5, { jump: 'glide' }), ...back(BACK.slice(1, 9)).map((p) => low(PARK, p))]);
  k.alt('swans', { from: 'ashore', to: 'shore', weight: 0.35, skill: 0.4 }, [...back(JETTY[1]).map(([x, z, y], i) => at(PARK, x, y!, z, 4, i === 2 ? { jump: 'hold' } : {})), ...[...BOATS].reverse().map(([x, y, z], i) => at(PARK, x + 0.4, y, z + 5 * i, 3.6, i ? { jump: 'hold' } : {})), ...back(JETTY[0]).map(([x, z, y]) => at(PARK, x, y!, z + 2, 4))]);
  k.alt('geysers', { from: 'lava', to: 'edge3', weight: 0.35, skill: 0.5 }, [at(STONE, 49.6, 1.9, 19, 5), at(STONE, 47.1, 3.5, 6, 4), ...VENTS.map(([[x, y, z]]) => at(STONE, x, y + 0.6, z, 4, { air: true })), at(STONE, 57, 46.4, -61, 6), ...FLANK.slice(1).map((p) => low(STONE, p))]);
  k.alt('crater', { from: 'slide', to: 'rim', weight: 0.35, skill: 0.55 }, [at(STONE, 113.4, 46, -92, 4, { jump: 'hold' }), ...FLOES.map(([x, , z], i) => at(STONE, x - 2 * i, CRATER.lava + 1.9, z, 4, i ? { jump: 'hold' } : {})), at(STONE, 47.4, 46, -105, 5)]);
  k.alt('grass', { from: 'edge3', to: 'tail', weight: 0.2, skill: 0 }, [at(STONE, 26.4, 46, -99, 5, { jump: 'glide' }), ...back(GRASS.slice(1, -2)).map((p) => low(STONE, p))]);
  k.alt('thread', { from: 'back', to: 'mammoth', weight: 0.4, skill: 0.45 }, [at(STONE, -58, 29.7, -111, 4, { jump: 'tap' }), ...THREAD.slice(1).map(([x, y, z], i, l) => at(STONE, x, y + 0.5, z, 2, i < l.length - 1 ? { rail: true } : {}))]);
  k.alt('bones', { from: 'tail bone', to: 'home', weight: 0.4, skill: 0.3 }, [...GANG.slice(1, -1).map(({ p }) => node(...p, 2.6)), node(...GANG.at(-1)!.p, 2.6, { jump: 'hold' }), node(0, 0, 25, 6)]);
}
