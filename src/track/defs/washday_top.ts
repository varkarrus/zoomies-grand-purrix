// WASHDAY HEIGHTS, part 4: the top. Ridge (y 48..51) over the kitchen gardens, bell tower (y 51..60), and the way down again.
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import { wallClock } from '../props/home.ts';
import { ground } from './washday_land.ts';
import { AXIS } from './washday_low.ts';
import { CREAM, GOLD, INK, IRON, LEMON, MINT, OCHRE, PEACH, RAD, RED, ROAD, ROSE, SKY, WHITE, YELLOW, arc, arch, block, flat, line, rightOf, ridgeRoof, rind, sheet, tag, under, wallAlong, type XZ } from './washday_town.ts';

export const TOWER: XZ = [10.3, 174.7], RIDGE: XZ = [-97, 124];
/** Heights: the forecourt before the portal, the yard at the foot of the ivy, the belfry. */
export const FORE = 51.5, YARD = 46.7, BELFRY = 60;

// --------------------------------------------------------------------------------------------------------------- ridge

/** A place on the way round the hill: heading in degrees, height, distance from the middle. */
export const onRidge = (deg: number, y: number, r = 100): V3 => { const q = rightOf(deg); return [RIDGE[0] + q[0] * r, y, RIDGE[1] + q[1] * r]; };

/** Up the ivy, then one roof after another, with the tower growing ahead. Below lie gardens: slow, but kind, and they lead to the foot of the tower. */
export function ridge(k: TrackKit): RouteNode[] {
  k.box(1.2, 7.6, 16, { mat: 'ivy', at: [-102.4, 39.9, 224] });
  const roof = (d0: number, d1: number, y0: number, y1: number, tint: Hex, mat: string, end = 1, surf: 'slick' | undefined = undefined) => { // `end` = where the ridge tiles stop, as a share of the length
    const at = (n: number, u: number) => Array.from({ length: n }, (_, i) => { const t = (u * i) / (n - 1); return { p: onRidge(d0 + (d1 - d0) * t, y0 + (y1 - y0) * t), w: 7.4 }; }), pts = at(5, 1); ridgeRoof(k, pts, { drop: 1.8, crest: at(5, end) });
    k.sweep(pts, [[-7.86, -44], [-7.86, -2], [7.86, -2], [7.86, -44], [-7.86, -44]], { mat, tint, caps: true, smooth: false, surf }); // flush with the gutters, and green toward the hill: whoever has dropped beside the ridge runs up again
    k.sweep(pts, [[8.3, -1.76], [8.3, -14]], { mat: 'ivy', smooth: false }); k.sweep(pts, [[7.6, -1.76], [8.3, -1.76]], { mat: 'ivy', smooth: false });
  };
  roof(87.2, 101.5, 47.5, 48.4, PEACH, 'facade'); roof(109, 123, 48.2, 49.6, SKY, 'facadeB'); roof(130.5, 145, 49.6, 51.5, OCHRE, 'facade', 0.81, 'slick' /* a run along this wall would end inside the gatepost */);
  { // the first gap is half a gap: outside, a little terrace joins the houses, for those who come off the baskets faster than they can turn
    const T = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return { p: onRidge(100.9 + 8.8 * t, 48.4 - 0.2 * t), w: 8.2 + 4.3 * Math.sin(Math.PI * t) }; }), o = { smooth: false } as const;
    k.sweep(T, (f) => [[2.6, -44], [2.6, -1.8], [f.w + 0.26, -1.8], [f.w + 0.26, -3], [7.5, -3], [7.5, -44], [2.6, -44]], { ...o, mat: 'facadeB', tint: MINT, caps: true }); /* the mule track passes underneath */ k.sweep(T, (f) => [[2.6, -1.75], [f.w, -1.75]], { ...o, mat: 'terrace' }); k.sweep(T, (f) => [[f.w - 0.8, -1.8], [f.w - 0.8, -0.5], [f.w + 0.3, -0.5], [f.w + 0.3, -2.2]], { ...o, mat: 'curb' });
  }
  for (const [d, y, x, w] of [[109, 48.2, -1.8, 8.8], [130.5, 49.6, 0, 12.4]]) k.group({ at: onRidge(d - 0.4, y - 9.5, 100 + x), rot: d }, () => k.box(w, 7.9, 0.8, { mat: 'ivy' })); // whoever lands in the beds between two roofs runs up the vines
  for (const [d, y] of [[90.7, 46.1], [113.5, 46.9], [137, 48.7]]) { const h = y - 38 - Math.min(1, (d - 88) / 50) * 7.9; k.group({ at: onRidge(d, y - h, 91.75), rot: d }, () => k.box(0.9, h, 11, { mat: 'ivy' })); } // and from the beds up the walls
  const level = (d: number, top = 7.9) => 38.6 + Math.max(0, Math.min(1, (d - 88) / 50)) * 7.9 + Math.max(0, Math.min(1, (d - 130) / 9)) * (top - 7.9), beds = (n: number, top?: number) => Array.from({ length: n }, (_, i) => ({ p: onRidge(83 + i * 8, level(83 + i * 8, top)) }));
  k.sweep(beds(11), (f) => { const x = Math.max(26, 2195 / (f.pos.z - RIDGE[1])) - 100; return [[x, -34], [x, 0], [7, 0]]; }, { mat: 'garden', smooth: false }); 
  // on the hill side a mule track runs up along the houses to the square behind the tower: whoever has fallen off on that side is not lost
  const hill = (xs: (g: (x: number) => number) => XZ[]) => (f: G.Frame): XZ[] => xs((x) => ground(f.pos.x + f.right.x * x, f.pos.z + f.right.z * x) - f.pos.y).map(([x, y]): XZ => { const X = f.pos.x + f.right.x * x, Z = f.pos.z + f.right.z * x, t = x > 7 && X < 50 && Z > 180 && Z < 242 ? Math.min(0.98, Math.max(0, (X + 40) / 17)) : 0; return [x, y + (50.4 - f.pos.y - y) * t]; }), rough = { mat: 'country', smooth: false };
  k.sweep(beds(8, 12.2), hill(() => [[7, 0], [11, 0.3], [14.6, 0.7]]), { ...rough, mat: 'mule' }); k.sweep(beds(8, 12.2), hill((g) => [[14.6, 0.7], [16, 1], [22, 1.8], [30, 2.5], [60, 1.2 + g(80) / 2], [84, g(84) + 0.4], [104, g(104) - 3]]), rough); k.sweep(beds(7, 12.2), hill(() => [[14, -1], [14, 2.9], [15.2, 2.9], [15.2, -1]]), { ...rough, mat: 'stone', caps: true }); k.sweep(beds(7, 12.2), [[14.1, 2.7], [14.1, 15]], { mat: '', only: 'collision', surf: 'slick' }); // over the wall there is only meadow, and no way back: whoever gets there all the same, along the top of the parapet from the bend, is fetched instead of running about for ten seconds
  k.sweep(beds(7, 12.2), hill(() => [[15.3, 1.3], [22, 2.2], [30, 2.9]]), { mat: '', only: 'collision', surf: 'kill' });
  block(k, [-104, -50], [146, 186], [-30, 34.4], { top: 'garden' });
  { const a = onRidge(83, 0, 26), b = onRidge(83, 0, 107); k.wall([b[0], b[2]], [a[0], a[2]], { mat: 'stone', h: 36.5, y: 2, t: 1 }); }
  const q = (d: number, y: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: onRidge(d, y), w: 5, ...o });
  return [{ p: [-102.8, 40, 224], w: 6, climb: true }, { p: [-99, 47.5, 224], w: 5 }, q(94, 47.9), q(100.3, 48.3, { jump: 'hold' }), q(115.5, 48.9), q(121.8, 49.5, { jump: 'hold' }), q(132.4, 49.9), q(138, 50.5), q(144, 51.4)];
}

// --------------------------------------------------------------------------------------------------------------- tower

/** Azimuth seen from the axis of the tower (0 = +z, 90 = +x). */
const spot = (az: number, r: number, y: number): V3 => [TOWER[0] + Math.sin(az * RAD) * r, y, TOWER[1] + Math.cos(az * RAD) * r];

/** Flat ring sector in x/y, pulled along z. */
function sector(r0: number, r1: number, a0: number, a1: number, t: number): G.Shape {
  const n = Math.max(3, Math.round((a1 - a0) / 9)), p: XZ[] = []; for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * RAD; p.push([Math.sin(a) * r1, Math.cos(a) * r1]); }
  for (let i = n; i >= 0; i--) { const a = (a0 + ((a1 - a0) * i) / n) * RAD; p.push([Math.sin(a) * r0, Math.cos(a) * r0]); }
  return G.extrude(p, t);
}

/** Once round the great bell, then out onto the pier where the pulley used to be. */
export function tower(k: TrackKit, back = false): RouteNode[] { // `back`: down it goes
  const C = TOWER, H = BELFRY - FORE;
  k.cyl(27, 42, { mat: 'stone', at: [C[0], 8.6, C[1]], r2: 25, sides: 32, grad: 0.15 }); // bastion
  const court = line([-17.6, FORE, 185], [-5.2, FORE + 0.015, 167.2], 6.4, 3); court[0].w = 5; court[2].w = 5.4; k.road(court, { mat: 'road', thick: 30, side: 'stone', curb: 'curb', curbH: 0.4, curbW: 0.5, id: ROAD }); // forecourt between the last roof and the portal
  block(k, [-19, 46], [184, 236], [10, 50.9], { top: 'paving' }); // a little square before the tower
  { const w = line([-14.5, FORE, 180.6], [-3.6, FORE, 164.9], 5.4, 4); w[0].w = w[1].w = 6.1; w[2].w = 5.6; wallAlong(k, w, -1, 1.8); k.group({ at: [-20.7, 0, 176.4], rot: 145 }, () => { // keeps the hasty out of the yard; pointed like the pier of a bridge, so that whoever clips it slides past on one side or the other
      const foot = (e: number): XZ[] => [[-1 - e, -1 - e], [1 + e, -1 - e], [1 + e, 1 + e * 0.6], [-0.6, 3.4 + e * 1.6], [-1 - e, 1 + e * 0.6]], pier = (e: number, y0: number, y1: number, mat: string): void => void k.extrude(foot(e), y1 - y0, { mat, at: [0, (y0 + y1) / 2, 0], rot: [-90, 0, 0], surf: 'slick' });
      pier(0, YARD - 0.2, FORE + 2.5, 'wall'); pier(0.28, FORE + 2.5, FORE + 2.9, 'curb'); k.ball(1, { mat: 'curb', at: [0, FORE + 3.8, 0], surf: 'slick' });
    }); }
  const P = arc(C, 17, 145, -140, FORE, BELFRY, 5.4, 7), Q = arc(C, 17, -140, -180, BELFRY, BELFRY, 5.4, 7); k.road([{ p: [-5.45, FORE - 0.005, 167.56], w: 5.4 }, ...P, ...Q.slice(1)], { mat: 'road', side: 'stone', thick: 1.2, curb: 'curb', curbH: 0.4, curbW: 0.5, id: ROAD }); wallAlong(k, [...P.slice(-6), ...Q.slice(1)], -1, 1.8); wallAlong(k, [{ p: [AXIS, BELFRY, 176.8], w: 5.3 }, { p: [AXIS, BELFRY, 161.4], w: 5.3 }], -1, 1.79, true);
  k.sweep([...P.slice(-6), ...Q.slice(1)], [[-6.6, 1.6], [-6.6, 10]], { mat: '', only: 'collision', surf: 'slick' }); // and nobody leaps out on the way up
  { // a railing on the side of the bell, from the portal on: without it one runs in circles on the ground floor. Down there is the cistern; whoever leaps into it is fished out
    const gate = line([-10.2, FORE, 187], [1.03, FORE, 168.1], 1, 2), rod = (x: number, h: number): XZ[] => [[x, h - 0.13], [x, h + 0.13], [x + 0.26, h + 0.13], [x + 0.26, h - 0.13], [x, h - 0.13]], smooth = { mat: '', only: 'collision', surf: 'slick' } as const;
    k.sweep(gate, [[0, -0.6], [0, 7]], { ...smooth, straight: true }); k.sweep(arc(C, 17, 145, 96, FORE, FORE + (H * 49) / 285, 5.4, 3), [[5.5, 2], [5.5, 5.4]], smooth); for (const h of [1.35, 2.3]) k.sweep(gate, rod(-0.13, h), { mat: 'metal', tint: IRON, solid: false, smooth: false, straight: true }); for (let i = 0; i < 6; i++) k.box(0.26, 2.5, 0.26, { mat: 'metal', tint: IRON, at: [-10.2 + i * 2.05, FORE - 0.1, 187 - i * 3.45], rot: 149, solid: false });
    const R = [...arc(C, 17, 145, -140, FORE, BELFRY, 5.4, 8), ...arc(C, 17, -140, -174, BELFRY, BELFRY, 5.4, 7).slice(1)]; k.sweep(R, [[5.5, 0.2], [5.5, 2.7]], { mat: '', only: 'collision', surf: 'slick' });
    for (const h of [1.35, 2.3]) k.sweep(R, rod(5.52, h), { mat: 'metal', tint: IRON, solid: false, smooth: false });
    for (let a = 138.4; a >= -174; a -= 14.2) { const p = arc(C, 11.35, a, a - 1, 0, 0, 1)[0].p; k.box(0.26, 2.1, 0.26, { mat: 'metal', tint: IRON, at: [p[0], FORE + H * Math.min(1, (145 - a) / 285) + 0.3, p[2]], rot: a, solid: false }); }
  }
  for (const d of [62]) { const q = arc(C, 17, d, d - 1, 0, 0, 1)[0].p; k.boostPad([q[0], FORE + (H * (145 - d)) / 285 + 0.05, q[2]], back ? [5.8, d + 180, 0] : [-5.8, d, 0], { w: 4.6, l: 6 }); }
  k.cyl(23.4, 0.4, { mat: 'water', at: [C[0], FORE - 1, C[1]], sides: 32, only: 'collision' }); k.cyl(23.4, 0.45, { mat: 'water', at: [C[0], FORE - 1, C[1]], sides: 32, only: 'visual' }); /* the square outside goes on underneath, just as high */ rind(k, C, 24.6, 23, 262, 303, [FORE - 2, FORE - 0.35], { mat: 'curb' }, { mat: 'curb' });
  k.add(sector(11, 24, 114, 272, 1), { mat: 'terrace', at: [C[0], BELFRY - 0.57, C[1]], rot: [-90, 0, 0], scale: [1, -1, 1], world: true }); k.add(sector(11.1, 23.9, 114.4, 271.6, 0.3), { mat: 'wood', at: [C[0], BELFRY - 1.1, C[1]], rot: [-90, 0, 0], scale: [1, -1, 1], solid: false }); // belfry floor, open to the north where the ramp comes up
  for (let i = 0; i < 24; i++) { const a = i * 15 + 7.5; if (a > 240 && a < 305) continue; k.group({ at: spot(a, 23.6, FORE - 1), rot: a }, () => k.box(6.4, H, 1.2, { mat: 'wall', tint: CREAM, id: 0.2 })); } // skin, open at the portal
  for (const a of [20, 60, 100, 140, 180, 340]) k.cyl(1.2, 16, { mat: 'curb', at: spot(a, 24.8, BELFRY - 1), sides: 10, surf: 'slick' }); k.cyl(1.2, BELFRY + 15.2 - YARD, { mat: 'curb', at: spot(250, 25.3, YARD - 0.2), sides: 10, surf: 'slick' });
  // joists under the landing, low over the portal: whoever leaps in there must not come up so close under the pier that he counts as being on it
  for (const a of [222, 236, 250, 264, 278, 292, 306]) k.group({ at: spot(a, 17, 56.5), rot: a }, () => k.box(0.8, 2.4, 11.4, { mat: 'wood', solid: false })); k.add(sector(11, 23, 214, 320, 2.4), { mat: '', only: 'collision', at: [C[0], 57.7, C[1]], rot: [-90, 0, 0], scale: [1, -1, 1], surf: 'slick' });
  k.cyl(26, 1.4, { mat: 'curb', at: [C[0], BELFRY + 15, C[1]], sides: 32 }); k.cone(26.5, 19, { mat: 'tile', at: [C[0], BELFRY + 16.4, C[1]], sides: 32 }); k.ball(2, flat(GOLD, [C[0], BELFRY + 36.5, C[1]]));
  rind(k, C, 26, 25.4, 0, 360, [BELFRY + 11.6, BELFRY + 15], { mat: 'azulejo', tint: SKY }, { mat: 'azulejo', tint: SKY });
  for (const a of [180, 318]) { k.group({ at: spot(a, 26.3, BELFRY + 11), rot: a }, () => { k.deco(() => { k.cyl(5.2, 0.5, { mat: 'curb', at: [0, 0, 0], rot: [90, 0, 0], sides: 28 }); wallClock(k, [0, 0, 0.5], { scale: 2.3, r: 2, time: [11, 55], color: SKY }); }); k.sign({ at: [0, -2.1, -0.07], rot: 180, size: [7, 3.8], text: 'STILL\n11:55', fg: INK, font: 'serif' }); }); } // always five to noon: nearly time to eat
  for (const a of [22, 52, 82, 112, 142, 172, 202]) k.deco(() => { k.box(3.4, back ? 5.5 : 5.6 /* from the climb one sees them from above */, 0.3, { ...flat('#57507e', spot(a, 24.25, FORE + 1.2)), rot: a }); arch(k, { at: spot(a, 24.4, FORE + 1.2), rot: a, w: 3, h: 5, f: 0.6, t: 0.6 }); });
  k.mover('bell', { castShadow: false, // hangs above the ramp; on the last lap it rings for all it is worth
    motion: (t, p, q, ctx) => { const wild = ctx.finalT < 0 ? 0 : Math.min(1, ctx.finalT / 3), a = Math.sin(t * 1.7) * 0.3 * (1 - wild) + Math.sin(t * 3.1) * 1.15 * wild; p.set(C[0], BELFRY + 13.5, C[1]); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); },
    build: () => { k.lathe([[6.4, 0], [5.6, 1.4], [4.4, 3.8], [3.8, 6.6], [2.6, 8.6], [0, 9.2]], { mat: 'metal', tint: '#d0913c', at: [0, -10.6, 0], sides: 24 }); k.lathe([[0, 8.6], [2.3, 8.2], [3.5, 6.4], [4.1, 3.6], [6.2, 0]], { mat: 'metal', tint: '#8a5a28', at: [0, -10.6, 0], sides: 24, solid: false }); k.cyl(0.6, 2, { mat: 'metal', tint: IRON, at: [0, -1.6, 0] }); k.ball(1.5, flat(IRON, [0, -11, 0])); k.deco(() => { for (const [y, r, t] of [[-10.3, 6.35, 0.34], [-8.6, 5.42, 0.2], [-4.3, 4, 0.2], [-2.3, 2.9, 0.16]]) k.torus(r, t, { mat: 'metal', tint: GOLD, at: [0, y, 0], seg: 24, sides: 5 }); for (const a of [250, 70, 160, 340]) k.group({ at: [Math.sin(a * RAD) * 4.62, -6.6, Math.cos(a * RAD) * 4.62], rot: [-14, a, 0] }, () => { const g = { mat: 'metal', tint: GOLD }; k.cyl(1.35, 0.3, { ...g, at: [0, 0, 0], rot: [90, 0, 0], sides: 16 }); for (const q of [-1, 1]) { k.extrude([[q * 0.3, 1.1], [q * 1.25, 0.5], [q * 1.2, 1.9]], 0.3, { ...g, at: [0, 0, 0] }); k.ball(0.17, { ...flat(INK, [q * 0.5, 0.2, 0.3]), seg: 6 }); } k.ball(0.14, { ...flat(INK, [0, -0.2, 0.32]), seg: 5 }); }); }); },
  });
  under(k, 12, 1, 24, { mat: 'wood', at: [AXIS, BELFRY - 1, 162.7] }); k.box(0.5, 1, 12, { mat: 'curb', at: [AXIS + 5.7, BELFRY, 156.8] });
  // the old goods lift beside it, overgrown: straight up from the gardens. Its front is turned toward whoever comes along the ridge
  block(k, [-31, -8.5], [160, 184], [10, YARD], { top: 'paving' }); block(k, [-12.7, 16], [150.7, 166], [10, 49.6], { top: 'paving' }); k.box(7, BELFRY - 11, 11, { mat: 'stone', at: [-10.8, 10, 156.8], rot: 145 }); block(k, [-30.5, -12.7], [150.7, 158.4], [10, BELFRY - 0.06]);
  k.group({ at: [-21.7, 0, 161.15], rot: -17.35 }, () => { k.box(18.4, BELFRY - 10.06, 5, { mat: 'stone', at: [0, 10, -2.5] }); under(k, 19.2, BELFRY - YARD + 0.6, 0.9, { mat: 'ivy', at: [-0.4, YARD - 0.6, 0.42] }); }); k.box(0.9, BELFRY - YARD + 1.6, 8, { mat: 'ivy', at: [-30.95, YARD - 0.6, 154.7] });
  k.quad([-30.5, BELFRY, 150.7], [-30.5, BELFRY, 158.4], [-12.9, BELFRY, 163.9], [-12.7, BELFRY, 150.7], { mat: 'terrace', world: true }); k.box(0.5, 1, 7.7, { mat: 'curb', at: [-30.2, BELFRY, 154.5] });
  return [{ p: [-9.5, FORE, 173.3], w: 6 }, ...arc(C, 17, 145, -140, FORE, BELFRY, 5, 8), ...arc(C, 17, -140, -180, BELFRY, BELFRY, 5, 8).slice(1), { p: [AXIS, BELFRY, 164], w: 5 }, { p: [AXIS, BELFRY, 155.6], w: 5 }];
}

// ----------------------------------------------------------------------------------------------------------- the way down

/** How a cat flies from the belfry: a leap, a long flat glide, and paws in for the last bit. `side` = how far it drifts toward +x. */
export function flight(x0: number, x1: number, z1: number, Y: [number, number][] = [[138, 64], [118, 60.5], [90, 53.5], [62, 45.5], [40, 39.5], [20, 32.5], [5.7, 22]]): RouteNode[] { // [z, height]: where cats really are, 50 to 150 cc, or they lose their way up there
  const z0 = 152.2, at = (z: number, y: number): RouteNode => ({ p: [x0 + ((x1 - x0) * (z0 - z)) / (z0 - z1), y, z], w: 5, air: true });
  return [{ ...at(z0, BELFRY), air: undefined, jump: 'glide' }, ...Y.map(([z, y]) => at(z, y))];
}
/** Warm air over the kitchens, a breeze from the sea that turns back whoever flies too far, and a pair of underpants to aim for. */
export function glide(k: TrackKit): void {
  const warm = (x: number, z: number, y0: number, y1: number, r: number, lift: number) => { k.zone('wind', [x, (y0 + y1) / 2, z], [r * 2, y1 - y0, r * 2], { dir: [0, 60, 0], power: lift }); };
  warm(5, 118, 46, 62, 8, 8); warm(20, 66, 36, 54, 9, 8);
  lastLap(k);
}

/** Double sheets over the axis, from roof to roof. On the last lap they lie flat on the wind, and they carry: [z of the line, height, depth, aim (from the line), bounce, colour, pattern, how far it lifts]. The first two reach far beyond their aim: fast cats overshoot, and what the second misses the third should catch. The last one flies level: the camera of whoever leaps over the court (y 31.5) fits below. */
const BIG: [number, number, number, number, number, Hex, string, number][] = [[121.8, 48, 27, 11.4, 26.5, ROSE, 'linenA', 1.46], [76.6, 40, 25, 8.9, 17.8, LEMON, 'linenC', 1.46], [46.7, 32.3, 17, 8.9, 16.4, SKY, 'linenB', 1.66]];
const lie = (y: number, full: number): number => (full > 1.5 ? y + 0.6 : y - 0.8);
/** Where the gulls hold the Mayor's underpants, and which way they pull: over the golden fish to the finishing line. */
export const PANTS: V3 = [14, 23, 13]; const PULL = 143.5, READY = 6;
export const FLAGS: { p: V3; v: number }[] = BIG.map(([z, y, , aim, v, , , full]) => ({ p: [AXIS, lie(y, full), z - aim] as V3, v }));
/** The elastic does the rest: up over the golden fish, round, and down onto the finishing straight. */
export const SLING: V3[] = [[18.5, 30, 6], [23.5, 35.5, -2], [27.6, 37.5, -10], [31, 35.5, -18], [34.6, 28.5, -25], [39.4, 17, -30.6], [45, 6.5, -33.4], [50, 1, -34.2]];

function lastLap(k: TrackKit): void {
  for (const [z, y, h, , , tint, mat, full] of BIG) sheet(k, [-19.6, y + 0.3, z], [5.6, y + 0.3, z], h, tint, [0.05, 0.95], mat, 6.5, full);
  for (const [x, z, y0] of [[-19.4, 121.8, 24], [5.4, 121.8, 24], [-19.4, 76.6, 31], [5.4, 76.6, 31]]) k.cyl(0.35, (z > 100 ? 48.8 : 40.8) - y0, { mat: 'metal', tint: IRON, at: [x, y0, z], sides: 8 });
  // what carries comes down from the sky when the wind has settled: from above it can push nobody
  k.mover('wind', { motion: (_t, p, q, ctx) => { const x = ctx.finalT < 0 ? 1 : Math.max(0, 1 - Math.max(0, ctx.finalT - READY + 2) / 2); p.set(0, 260 * x * x, 0); q.set(0, 0, 0, 1); }, build: () => {
    const lay = (w: number, d: number, power: number) => k.quad([-w, 0, d], [w, 0, d], [w, 0, -d], [-w, 0, -d], { mat: '', only: 'collision', surf: { type: 'bounce', power, oneWay: true, foot: 'cloth' } });
    for (const [z, y, h, , v, , , full] of BIG) k.group({ at: [AXIS - 0.3, lie(y, full), z - h / 2], rot: [full > 1.5 ? 0 : -6, 0, 0] }, () => lay(11.4, h / 2 + 0.6, v)); k.group({ at: PANTS, rot: PULL }, () => lay(15, 11, 33.5));
  } });
  k.zone('cannon', [PANTS[0], PANTS[1] + 1.6, PANTS[2]], [29, 4.4, 21], { rot: PULL, path: SLING, power: 1.15, when: (_t, ctx) => ctx.finalT > READY });
  underpants(k);
}

const home: V3 = [AXIS, 30, -55.5], yaw = (d: number, q: { set: (x: number, y: number, z: number, w: number) => void }, tilt: number) => { const a = (d * RAD) / 2, s = Math.sin(a), c = Math.cos(a), h = Math.sin(tilt / 2), g = Math.cos(tilt / 2); q.set(c * h, s * g, -s * h, c * g); };
/** Where they are, and how they lie. Hanging: waistband along x, legs down, front toward the hill (+z). Flat: legs forward along PULL. */
export const pantsPath = (t: number, p: { set: (x: number, y: number, z: number) => void }, q: Parameters<typeof yaw>[1], ctx: MotionContext) => {
  const f = ctx.finalT, a = f < 0 ? 0 : Math.min(1, f / 1.2), g = f < 1.2 ? 0 : Math.min(1, (f - 1.2) / (READY - 2.2)), e = g * g * (3 - 2 * g), s = Math.sin(PULL * RAD), c = Math.cos(PULL * RAD), hx = PANTS[0] - s * 10.5, hz = PANTS[2] - c * 10.5;
  p.set(home[0] + (hx - home[0]) * e, home[1] + (PANTS[1] - home[1]) * e + Math.sin(e * Math.PI) * 34 + e * 0.35 * Math.sin(t * 5), home[2] + (hz - home[2]) * e); yaw(180 + (PULL - 180) * e, q, -(0.05 * Math.sin(t * 1.1) + a * (0.7 + 0.25 * Math.sin(t * 8)) * (1 - e) + e * (Math.PI / 2 - 0.03 * Math.sin(t * 6))));
};

/** The Mayor's. For two laps they hang over the sea wall, and everybody who leaves the belfry aims for them. Then the gulls come. */
function underpants(k: TrackKit): void {
  const path = pantsPath;
  k.mover('underpants', { solid: false, motion: path, build: () => {
    const leg = (q: number) => { const c = (a: V3, b: V3, d: V3, e: V3, o = {}) => (q > 0 ? k.cloth(b, a, e, d, { mat: 'hearts', solid: false, seg: 6, ...o }) : k.cloth(a, b, d, e, { mat: 'hearts', solid: false, seg: 6, ...o })); c([15 * q, 0, 0], [0, 0, 0], [0, -11, 0], [16.6 * q, -11, 0], { wave: 0.3, folds: 2 }); c([16.6 * q, -11, 0], [0, -11, 0], [2.6 * q, -21.5, 0], [18.4 * q, -20.6, 0], { wave: 0.5, folds: 2 }); };
    leg(1); leg(-1); k.box(30.4, 2.4, 0.5, { mat: 'paint', tint: RED, at: [0, -1.2, 0], solid: false }); label(k, -0.3, 180);
  } });
  // toward the sea: upright while they hang (the first flight of the camera ends there), turned round once the gulls have them and that side is on top
  for (const up of [false, true]) k.mover(up ? 'label on top' : 'label to the sea', { solid: false, castShadow: false, motion: (t, p, q, ctx) => { path(t, p, q, ctx); if ((ctx.finalT >= 1.2) !== up) p.set(0, -400, 0); }, build: () => label(k, 0.3, up ? [0, 0, 180] : 0) });
  const gulls = (up: boolean) => k.mover(up ? 'gulls up' : 'gulls down', { solid: false, motion: (t, p, q, ctx) => { path(t, p, q, ctx); if (ctx.finalT < 0.8 || (Math.sin(t * 17) > 0) !== up) p.set(0, -400, 0); }, build: () => { for (const [x, y] of [[15.6, 0.6], [-15.6, 0.6], [18.6, -20.4], [-18.6, -20.4]]) k.group({ at: [x, y, -3.4], rot: [90, 0, 0] }, () => gull(k, up)); } });
  gulls(true); gulls(false);
  // nets out to dry: whoever comes in too fast hangs in them, not in the sea
  for (const x of [-20, 20]) k.cyl(0.7, 81, { mat: 'metal', tint: IRON, at: [AXIS + x, -48, -57], sides: 8, surf: 'slick' }); k.tube([[AXIS - 20, 32.6, -57], [AXIS, 31.6, -57], [AXIS + 20, 32.6, -57]], 0.12, { mat: 'metal', tint: WHITE, sides: 4, solid: false });
  k.cloth([AXIS - 20, 32, -57.4], [AXIS + 20, 32, -57.4], [AXIS + 20, 1.5, -57.4], [AXIS - 20, 1.5, -57.4], { mat: 'net', solid: false, wave: 0.5, folds: 4, sag: 1 }); k.box(40, 30, 1, { mat: '', only: 'collision', at: [AXIS, 1.5, -57.9], surf: 'slick' });
}
const label = (k: TrackKit, z: number, rot: number | V3): void => void k.sign({ at: [0, -1.1, z], rot, size: [17, 1.9], text: 'THE MAYOR', fg: '#fffaf0', bg: '#e2443a', font: 'display' });
/** A gull as long as a cat and twice as pleased with itself, flying toward +z, holding on with its beak. */
function gull(k: TrackKit, up: boolean): void {
  k.ball(1, { ...flat(WHITE, [0, 0, 0], { scale: [0.95, 0.85, 1.9] }), seg: 9 }); k.ball(0.72, { ...flat(WHITE, [0, 0.75, 1.9]), seg: 8 }); k.cone(0.3, 1.1, flat(YELLOW, [0, 0.6, 2.4], { rot: [100, 0, 0] })); k.cone(0.6, 1.6, flat('#9fb4c8', [0, 0.1, -1.6], { rot: [-95, 0, 0], scale: [1.3, 1, 0.4] }));
  for (const q of [-1, 1]) { k.ball(0.13, { ...flat(INK, [q * 0.5, 0.95, 2.35]), seg: 6 }); const a = up ? 1.7 : -1.5, b = up ? 3.6 : -1.2; k.quad([q * 0.6, 0.4, 0.8], [q * 3, 0.4 + a, 1.1], [q * 3, 0.4 + a, -0.5], [q * 0.6, 0.4, -0.7], { mat: 'feather', solid: false }); k.quad([q * 3, 0.4 + a, 1.1], [q * 5.4, 0.4 + b, 0.1], [q * 5.2, 0.4 + b, -0.7], [q * 3, 0.4 + a, -0.5], { mat: 'feather', tint: '#b9c8d6', solid: false }); }
}

/** Everything of the top in order. The last nodes are the great leap. */
export function topRoute(k: TrackKit): RouteNode[] {
  glide(k); const r = ridge(k), w = tower(k); tag(r, 0, 'ivy'); tag(r, 2, 'ridge'); tag(r, 4, 'ridge2'); tag(r, 6, 'roof3'); tag(w, 0, 'portal'); tag(w, -1, 'belfry');
  return [...r, ...w, ...tag(flight(AXIS, AXIS, -4.3), 0, 'launch')];
}
