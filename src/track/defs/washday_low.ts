// WASHDAY HEIGHTS, part 2: the lower town. Piazza (y 0), church bend, broad stairs, first roofs (y 20) over the arcade (y 8), belvedere, wash-house bend.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BLUE, CREAM, GOLD, IRON, LEMON, OCHRE, PEACH, ROAD, ROSE, SKY, WHITE, arc, arch, block, fish, flat, house, line, mattress, ridgeRoof, rind, street, tag, wallAlong, type Span, type XZ } from './washday_town.ts';

export const CHURCH: XZ = [110, 2], WASH: XZ = [-58, 62], FOUNTAIN: XZ = [23.3, -4.3];
/** The axis of the town: bell tower, steps, piazza. Everybody who glides comes down along it, through the gap in the rows of houses. */
export const AXIS = -6.7, GAP: Span = [-19, 5];

// --------------------------------------------------------------------------------------------------------------- piazza

/** Where the glide ends: down onto the square, round the fountain with the fish, and over the line. */
export function piazza(k: TrackKit): { landing: RouteNode[]; start: RouteNode[] } {
  block(k, [-46, 160], [-52, 8], [-50, 0], { top: 'paving' }); block(k, [56, 160], [8, 62], [-50, 0], { top: 'paving' });
  const round = arc(FOUNTAIN, 30, 180, 90, 0.06, 0.06, 9);
  k.road([{ p: [AXIS, 0.06, 2], w: 9 }, ...round, ...line([FOUNTAIN[0], 0.06, -34.3], [90, 0.06, -34], 9, 5).slice(1), { p: [104.4, 0.1, -34], w: 9 }], { mat: 'road', thick: 0, curb: 'curb', curbH: 0.05, curbW: 0.9, id: ROAD });
  // balustrade over the sea
  k.box(206, 2.4, 1.2, { mat: 'wall', at: [57, 0, -51] }); k.box(206, 0.5, 1.9, { mat: 'curb', at: [57, 2.4, -51] }); k.box(1.2, 2.4, 60, { mat: 'wall', at: [-45.4, 0, -22] }); k.box(1.2, 2.4, 40, { mat: 'wall', at: [159.4, 0, -32] });
  k.blocker(94, 19, 0.6, { at: [60, 2.9, -51.6] }); k.blocker(19.4, 19, 0.6, { at: [-36.4, 2.9, -51.6] }); // on both sides of the big net: a leap with a feather on the finishing straight need not end in the sea
  fountain(k); steps(k);
  for (const z of [36, 24]) k.boostPad([AXIS, z > 31 ? 8 + (z - 31) * 0.17 : 8, z], z > 31 ? [9.7, 180, 0] : 180, { w: 7, l: 6 });
  return { landing: tag(round, 1, 'square'), start: [{ p: [50, 0.06, -34.2], w: 9 }, { p: [77, 0.06, -34.1], w: 9 }, { p: [95, 0.06, -34], w: 9 }] };
}

/** The pool fills the inside of the last bend: whoever cuts it gets wet and slow. */
export function fountain(k: TrackKit): void {
  const [x, z] = FOUNTAIN, wet = { mat: 'water', solid: false } as const, dry = { mat: 'curb', solid: false, at: [x, 0, z] as V3 };
  k.cone(7.4, 11.5, { mat: '', only: 'collision', at: [x, 7.6, z], sides: 16, surf: 'slick' }); k.cyl(1.9, 7.6, { mat: '', only: 'collision', at: [x, 0, z], sides: 10, surf: 'slick' }); // whoever lands on the fish slides off it
  k.lathe([[20, 0], [20, 0.9], [18.2, 0.9], [18.2, 0.2]], { mat: 'curb', at: [x, 0, z], sides: 48 }); k.cyl(18.4, 0.5, { mat: 'water', at: [x, 0, z], sides: 48, surf: 'puddle' });
  k.lathe([[4.4, 0], [3.4, 1.2], [1.7, 2.2], [1.5, 5], [2.2, 6], [7.4, 7.6], [7.4, 8.3], [6.6, 8.1], [2, 7.4]], { ...dry, sides: 24 }); k.cyl(6.8, 0.1, { ...wet, at: [x, 7.9, z], sides: 24 });
  k.lathe([[1.6, 0], [1, 1], [0.9, 3], [1.6, 3.8], [4.2, 4.8], [4.2, 5.4], [3.6, 5.2], [1, 4.8]], { ...dry, at: [x, 7.6, z], sides: 20 });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, s = Math.sin(a), c = Math.cos(a); k.tube([[x + s * 7, 8.1, z + c * 7], [x + s * 9.4, 8.6, z + c * 9.4], [x + s * 11.2, 6.2, z + c * 11.2], [x + s * 12, 0.4, z + c * 12]], 0.24, { ...wet, sides: 5, step: 2 }); }
}

/** The town's great steps, up to the arcade level, and the tiled court behind them: a chute for whoever dives from the belfry. */
function steps(k: TrackKit): void {
  const w = GAP[1] - GAP[0]; k.stairs({ mat: 'step', at: [(GAP[0] + GAP[1]) / 2, 0, 0], w, rise: 8, run: 17, steps: 12 });
  block(k, GAP, [17, 31], [-50, 8], { top: 'cobble' }); k.wedge(w, 66, 47, { h0: 58, mat: 'stone', top: 'cobble', at: [(GAP[0] + GAP[1]) / 2, -50, 54.5] });
  k.box(w + 1, 12.2, 0.6, { mat: 'azulejo', at: [(GAP[0] + GAP[1]) / 2, 15.6, 77.4] });
}

// --------------------------------------------------------------------------------------------------- church, stairs, roofs

/** Santa Gatta alle Lische, round as a cheese; the street climbs around her. Up the roses, in through the apse window, out by the door is shorter. */
export function church(k: TrackKit, back = false): RouteNode[] { // `back`: hollow below (the storm drain), and level where the sea road comes in from outside
  const [x, z] = CHURCH, P = back ? [...arc(CHURCH, 36, 90, 35, 0.1, 0.1, 8), ...arc(CHURCH, 36, 35, -90, 0.1, 8, 8).slice(1)] : arc(CHURCH, 36, 90, -90, 0.06, 8, 8), top = { p: [86, 8, 38] as V3, w: 8 }; if (back) { k.road(P.slice(0, 6), { mat: 'road', thick: 0, id: ROAD }); street(k, [...P.slice(5), top], { thick: 5.5, parapet: 'L' }); } else { street(k, [{ p: [104, 0.085, -34], w: 8 }, ...P, top], { thick: 9, parapet: 'L' }); corner(k); } // meets the square on the straight and a hair below it, so that the joint does not show
  const skin = { mat: 'wall', tint: CREAM, grad: 0.1 } as const, W = 13, A = 210, D = 330, piece = (a0: number, a1: number, y0: number, y1: number) => { rind(k, CHURCH, 27, 25.8, a0, a1, [y0, y1], skin, { mat: 'wall', tint: '#ffe9c4' }); };
  piece(A + W, D - W, 0, 26); piece(D + W, A + 360 - W, 0, 26); piece(A - W, A + W, 0, 9.2); piece(A - W, A + W, 21, 26); piece(D - W, D + W, 0, 7.9); piece(D - W, D + W, 21, 26);
  for (const [a, y, h] of [[A, 9.2, 11], [D, 8, 12]] as const) arch(k, { at: [x + Math.sin(a * 0.017453) * 26.2, y, z + Math.cos(a * 0.017453) * 26.2], rot: a, w: 12.2, h, f: 1.4, t: 2.2, mat: 'curb' }); // the frame stands round the opening, not in it
  rind(k, CHURCH, 27.5, 27, A - W, A + W, [0, 9.1], { mat: 'ivy' }, { mat: 'ivy' });
  k.cyl(28, 1.4, { mat: 'curb', at: [x, 26, z], sides: 40 }); k.cyl(19, 9, { mat: 'wall', tint: OCHRE, at: [x, 27.4, z], sides: 32 }); k.cyl(20, 1, { mat: 'curb', at: [x, 36.4, z], sides: 32 });
  k.ball(19, { mat: 'azulejo', at: [x, 37, z], part: 0.5, seg: 30, tint: SKY });
  // inside: a blue heaven with gold stars, a floor like a chessboard
  k.cyl(25.9, 8.6, { mat: 'wall', top: 'marble', at: [x, 0, z], sides: 40 }); k.lathe([[0, 25.9], [25.9, 25.9]], { mat: 'heaven', at: [x, 0, z], sides: 40, scale: [1, 1, 1] });
  k.light([x, 20, z], '#ffd9a0', { radius: 34, intensity: 1.1 }); k.light([x - 8, 15, z - 12], '#bfe0ff', { radius: 22, intensity: 0.9 });
  for (let i = 0; i < 4; i++) for (const q of [0, 1]) k.box(9 - q, 1.6 + q * 1.8, q ? 0.5 : 1.6, { mat: 'wood', at: [x + 6 + (q ? 0.5 : 0), 8.6, z - 9 + i * 6 + (q ? 1 : 0)], tint: 0.85 }); // pews
  k.box(3, 3.6, 9, { mat: 'curb', at: [x + 21, 8.6, z] }); fish(k, [x + 22.5, 17.5, z], 1.6, { rot: [0, 0, 0], tint: GOLD });
  for (let i = -4; i <= 4; i++) k.cyl(0.75, 9 - Math.abs(i) * 0.9, { mat: 'metal', tint: '#ffe9b8', at: [x - 23.4 + Math.abs(i) * 0.28, 12, z + i * 1.7], sides: 10 }); k.box(3.4, 3.4, 16, { mat: 'wood', at: [x - 22.8, 8.6, z] });
  // the square before the door, and the neighbours
  block(k, [62, 109.4], [17, 46], [back ? 0 : -50, 7.95], { top: 'paving' }); // ends where the bend has reached its height, else it lies across the road
  house(k, [56, 83.6], [6, 18], [0, 24], { tint: ROSE, roof: 'x', rise: 4, over: 0.4 }); k.box(4.6, 24, 2.4, { mat: 'wall', tint: ROSE, at: [85.6, 0, 16] }); house(k, [56, 98], [46.4, 62], [0, 26], { tint: OCHRE, mat: 'facadeB', roof: 'x', rise: 4, foot: 2 }); house(k, [48.4, 56.2], [46.05, 62], [-20, 23], { tint: SKY, roof: 'x', rise: 3, foot: 2, over: 0.2 }); house(k, [98, 134], [48.4, 64], [0, 23], { tint: LEMON, roof: 'x', rise: 4, foot: 2 }); house(k, [134, 156], [40, 62], [0, 20], { tint: PEACH, roof: 'z', rise: 4 });
  return P;
}

/** The promenade ends where the bend begins: a wall leads from the balustrade to the parapet, and back onto the road. Behind that parapet nothing leads anywhere: whoever comes over it is fetched. */
function corner(k: TrackKit): void {
  wallAlong(k, [{ p: [88.6, 0, -49.62], w: 0 }, { p: [104.05, 0, -42.1], w: 0 }], -1, 2.2, true); k.blocker(17.2, 6.5, 0.4, { at: [96.8, 2.5, -46.89], rot: -25.95 });
  k.sweep([{ p: [104.6, 0.15, -34] }, ...arc(CHURCH, 36, 90, -90, 0.15, 0.15, 8)], [[-34, 0], [-10.1, 0]], { mat: '', only: 'collision', surf: { type: 'kill', oneWay: true }, smooth: false });
}

export function stairs(k: TrackKit): RouteNode[] {
  k.stairs({ mat: 'step', at: [92, 8, 38], rot: 270, w: 16, rise: 12, run: 42, steps: 17 }); block(k, [36, 50], [29, 46.5], [-50, 20], { top: 'terrace' });
  for (const z of [29.2, 46.8]) { // a banister is a rail with manners
    const y = (x: number) => 8 + (12 * Math.min(42, Math.max(0, 92 - x))) / 42; k.rail([[93, 9.7, z], [51, 21.7, z], [46, 21.7, z]], { mat: 'metal', tint: IRON, r: 0.3, straight: true, sides: 6 });
    for (let x = 92.6; x > 46; x -= 3.4) k.box(0.35, 1.8, 0.35, { mat: 'metal', tint: IRON, at: [x, y(x), z], solid: false });
  }
  return [{ p: [92, 8, 38], w: 7 }, { p: [71, 14, 38], w: 7 }, { p: [50, 20, 38], w: 7 }];
}

/** First roofs: hop the alley, along the ridge, over the court, along the next. `back`: nobody climbs up here out of the court. */
export function roofs(k: TrackKit, back = false): RouteNode[] {
  house(k, [1, 27], [31, 46], [8, 17.4], { tint: LEMON, roof: 'none', surf: 'slick' }); /* out of the court one gets forward, not back */ house(k, [-46, -15], [31, 46], [8, 18.3], { tint: ROSE, roof: 'none', mat: 'facadeB', surf: back ? 'slick' : undefined });
  const attic = (a: V3, b: V3, tint: typeof ROSE, surf?: 'slick') => k.sweep(line(a, b, 1), [[-7.94, -6], [-7.94, -2.15], [6.94, -1.9], [6.94, -6], [-7.94, -6]], { mat: 'wall', tint, surf, caps: true, smooth: false }); // the walls follow the slope up to the tiles
  attic([26.94, 20.07, 38], [1.06, 22.93, 38], LEMON, 'slick'); attic([-15.06, 22.46, 38], [-45.94, 20.5, 38], ROSE);
  ridgeRoof(k, line([27.6, 20, 38], [0.4, 23, 38], 8.4), { drop: 2.2 }); k.box(0.9, 10.6, 11, { mat: 'ivy', at: [27.4, 7.9, 38] }); // whoever falls into the alley runs up the ivy, or on through the arcade
  if (!back) k.box(0.9, 12.4, 13, { mat: 'ivy', at: [-14.6, 7.9, 38.5] }); // the same for those who drop into the court
  ridgeRoof(k, line([-14.4, 22.5, 38], [-46, 20.5, 38], 8.4), { drop: 2 });
  return [{ p: [37.5, 20, 38], w: 6, jump: 'hold' }, { p: [19, 20.9, 38], w: 5.5 }, { p: [3, 22.7, 38], w: 5.5, jump: 'hold' }, { p: [-22, 22, 38], w: 5.5 }, { p: [-44, 20.6, 38], w: 5.5 }];
}

// --------------------------------------------------------------------------------------------------------------- arcade

/** Vaulted lane under the front houses, y 8; cool, fast, and it smells of lunch. */
export function arcade(k: TrackKit, back = false): void { // `back`: hollow below (the storm drain), and the pads point the other way
  const cellar = back ? 0 : -50; block(k, [GAP[1], 62], [8, 46], [cellar, 8], { top: 'paving' }); block(k, [-46, GAP[0]], [8, 46], [cellar, 8], { top: 'paving' });
  k.box(85, 0.1, 9, { mat: 'cobble', at: [47.5, 8, 24.4], world: true }); k.box(27, 0.1, 9, { mat: 'cobble', at: [-32.5, 8, 24.4], world: true });
  const front = (x0: number, x1: number, tint: typeof WHITE, mat: string, from = x0, eave = x0 - 0.6) => { house(k, [from, x1], [7.9, 18], [0, 13.6], { tint, mat, roof: 'none' }); for (const [a, only] of [[x0 - 0.6, 'collision'], [eave, 'visual']] as const) k.wedge(x1 + 0.6 - a, 4.2, 23.6, { h0: 0.7, mat: 'wall', top: 'tile', at: [(a + x1 + 0.6) / 2, 13.5, 19.2], only }); };
  front(5.7, 31, WHITE, 'facade', 13); front(32, 56, PEACH, 'facadeB', 32, 31.6); // its tiles begin where the neighbour's end
  k.box(1.4, 5.6, 1.4, { mat: 'curb', at: [6.4, 8, 8.7] }); arch(k, { at: [10.1, 8, 8.7], rot: 0, w: 5.2, h: 5, f: 0.6, t: 1 }); arch(k, { at: [6.4, 8, 13.3], rot: 90, w: 7.2, h: 5, f: 0.6, t: 1 }); // loggia: whoever drops out of the sky into the end of the arcade runs on through it and lands in the fountain
  house(k, [-46.1, -19.7], [7.9, 18], [0, 17.6], { tint: OCHRE, roof: 'x', rise: 3.4, over: 0.4 });
  for (const [x, l] of back ? [[45, 8], [66, 8]] : [[79.5, 13], [50, 8], [20, 8]]) k.boostPad([x, 8.1, 24.6], back ? 90 : 270, { w: 5, l }); // the first one is long: who cuts the corner over the lowest step comes down on its end
  for (const x of [5.8, 13, 20, 27, 36, 46, 56]) k.box(1.6, 5.6, 1.6, { mat: 'curb', at: [x, 8, 30.2] });
  mattress(k, back ? [-28, -20] : [-23, -15], [20, 28.8], 8, 43, 0.5); // west of the court the lane is open to the sky, and somebody airs the beds there: up and over the wall in one bounce, or up the ivy
}

// -------------------------------------------------------------------------------------------------- belvedere, wash-house

export function belvedere(k: TrackKit): RouteNode[] {
  block(k, [-92, -46], [14, 46.4], [-50, 20.5]); block(k, [-92, -75.2], [46, 64], [-50, 20.43]);
  k.box(0.7, 12.6, 10.6, { mat: 'ivy', at: [-45.7, 8, 23.2] }); k.extrude([[0, 0], [3.6, 0], [0, 2.8]], 9.9, { mat: 'stone', at: [-46, 12.95, 31], rot: [-90, 0, 0], surf: 'slick' }); // the corner under the eaves is filled in: one cannot climb out there
  k.box(46, 2.2, 1.1, { mat: 'wall', at: [-69, 20.5, 14.6] }); k.box(46, 0.5, 1.7, { mat: 'curb', at: [-69, 22.7, 14.6] }); k.box(1.1, 2.2, 43, { mat: 'wall', at: [-91, 20.5, 35.5] }); k.box(1.7, 0.5, 43, { mat: 'curb', at: [-91.1, 22.7, 35.5] }); // flush with the hill wall, so that nobody who slides along it hits a corner
  return [{ p: [-50, 20.5, 38], w: 8 }];
}

/** The public wash-house in the crook of the bend. Suds everywhere; whoever falls in comes out clean. */
export function washhouse(k: TrackKit, back = false): RouteNode[] { // `back`: only a footpath is left of the lower half, the rest of the street runs off into the drain
  const [x, z] = WASH, P = [...(back ? arc(WASH, 18.4, 270, 332, 20.56, 20.6, 3.6) : arc(WASH, 24, 270, 350, 20.56, 20.6, 8)), ...arc(WASH, 24, 350, 450, 20.6, 26, 8).slice(back ? 0 : 1)], all = [{ p: [-52, 20.54, back ? 42 : 38] as V3, w: back ? 4 : 8 }, ...P, { p: [-52, 26.1, 86] as V3, w: 8 }]; street(k, all, { thick: 12, curb: 0.1, parapet: 'L', h: 0.9 }); k.box(6.4, 1.25, 1.4, { mat: 'curb', at: [-49, 20.5, 46.9] }); k.box(6.2, 3.8, 2.3, { mat: 'curb', at: [-42.8, 17.95, 46.45] }); wallAlong(k, [{ p: [-53, 26.16, 86], w: 8 }, { p: [-40, 26.55, 86], w: 8 }], -1, 0.9);
  // a railing on the rim, smooth, and really as high as the eaves: neither a tight drift nor a cucumber on the washing line ends in the wash, and nobody gets behind it from above
  const edge = [{ p: [-40, 20.5, 38] as V3, w: 8 }, ...all, { p: [-40, 26.55, 86] as V3, w: 8 }]; k.sweep(edge, (f) => [[-f.w - 0.75, 1], [-f.w - 2.4, 34.1 - f.pos.y]], { mat: '', only: 'collision', surf: 'slick' });
  for (const h of [2.3, 3.4]) k.sweep(edge, (f) => { const a = -f.w - 1.4, r = 0.13; return [[a - r, h - r], [a - r, h + r], [a + r, h + r], [a + r, h - r], [a - r, h - r]]; }, { mat: 'metal', tint: IRON, solid: false, smooth: false });
  for (const q of [...line([-41, 21.7, 47.4], [-52, 21.7, 47.4], 1, 3), ...arc(WASH, 14.6, 270, 350, 21.8, 21.85, 1, 8), ...arc(WASH, 14.6, 350, 450, 21.85, 27.25, 1, 8).slice(1), ...line([-52, 27.45, 76.6], [-41, 27.75, 76.6], 1, 3)]) k.box(0.26, 2.2, 0.26, { mat: 'metal', tint: IRON, at: [q.p[0], q.p[1] - 0.1, q.p[2]], solid: false });
  rind(k, WASH, 43, 32.9, 261, 361, [-20, 29.4], { mat: 'stone', uvRot: 90 }, { mat: 'stone', uvRot: 90 }); // the hill holds the bend from outside; toward the belvedere it is open
  { const a = (261 * Math.PI) / 180; k.group({ at: [x + Math.sin(a) * 38.1, 0, z + Math.cos(a) * 38.1], rot: 261 }, () => { k.box(1, 11.2, 10.3, { mat: 'stone', at: [-0.48, 18.6, 0] }); k.box(1.5, 0.5, 10.7, { mat: 'curb', at: [-0.48, 29.8, 0.1] }); }); }
  block(k, [-92, -82], [86, 95.6], [-20, 29.48], { top: 'garden' }); // no crevice between the hill and the first tall house
  block(k, [-92, -40], [back ? 50 : 46, 95], [-50, 19]); if (back) block(k, [-75, -40], [46, 50], [-50, 19]); k.cyl(17, 1.1, { mat: 'water', at: [x, 19, z], sides: 32, world: true, id: 0.3 }); k.box(18, 1.1, 30.8, { mat: 'water', at: [-49, 19, 62.6], world: true, id: 0.3 }); // one sheet of water
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; k.box(1.5, 15, 1.5, { mat: 'curb', at: [x + Math.sin(a) * 11.2, 19, z + Math.cos(a) * 11.2], rot: (a * 180) / Math.PI }); }
  k.cyl(13.4, 1.2, { mat: 'wall', at: [x, 34, z], sides: 8, flat: true, rot: 22.5 }); k.cyl(14, 6.4, { mat: 'tile', at: [x, 35, z], r2: 2.6, sides: 8, flat: true, rot: 22.5 }); k.box(3, 2.4, 3, flat(BLUE, [x, 41, z]));
  line1(k);
  return tag(P, 4, 'bend1');
}
/** The first washing line: from the roof, round the wash-house, up over the lane. Thin, white, fast; the route follows it. */
export const LINE1: V3[] = [[-45.6, 24.9, 43.6], [-51, 25.2, 45], ...arc(WASH, 15.6, 270, 450, 25.6, 30.5, 1, 8).map((q) => q.p), [-44, 31, 79.4], [-30, 31.6, 82], [-16, 32.2, 84.1]];
function line1(k: TrackKit): void {
  { const a: V3 = [-31, 20.2, 41], b = LINE1[0], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) * 57.2958, up = Math.asin((b[1] - a[1]) / L) * 57.2958; k.group({ at: a, rot: [-up, yaw, 0] }, () => k.box(3.6, 0.5, L, { mat: 'wood', at: [0, -0.5, L / 2] })); } // a plank up to it
  k.rail(LINE1, { mat: 'metal', tint: WHITE, r: 0.2, sides: 6 }); for (const [i, h] of [[0, 4.4], [4, 5.4], [7, 4.1]]) { const p = LINE1[i]; k.cyl(0.3, h, { mat: 'metal', tint: IRON, at: [p[0], p[1] - h, p[2]], sides: 8, solid: false }); }
  // over the lane it hangs from house to house, so that nothing stands in the road
  // ropes from both sides carry the lines: a V, open upward, so that nothing crosses the view, and a V in the sky means that a line begins or ends there
  for (const p of [[[-39.4, 36.6, 77], [-40.6, 31, 80], [-46, 38, 95.3]], [[-19.4, 37.6, 76.8], [-16.1, 32.05, 84.1], [-12, 36.6, 95.3]], [[5.4, 38.2, 76.8], [-0.8, 33.25, 86.45], [-3, 37, 95.3]]] as V3[][]) k.tube(p, 0.07, { mat: 'metal', tint: IRON, sides: 4, solid: false, straight: true });
}

/** Everything of the lower lap in order; flags already set. */
export function lowRoute(k: TrackKit): { first: RouteNode[]; last: RouteNode[] } {
  const p = piazza(k), c = church(k), s = stairs(k), r = roofs(k); arcade(k); const b = belvedere(k), w = washhouse(k);
  tag(p.start, 0, 'finish'); tag(p.start, 1, 'nave'); tag(c, -1, 'fork'); tag(s, 1, 'steps'); tag(r, 1, 'roofA'); tag(r, 3, 'roofB'); tag(b, 0, 'belvedere');
  return { first: [...p.start, ...c, ...s, ...r, ...b, ...w], last: [...p.landing, { p: [46, 0.06, -34.2], w: 9, tag: 'home' }] };
}
