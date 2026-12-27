// KITTEN SCHOOL, part 11: the doll's house beside the corridor, and the ball pit between the walls. A family of mice lives here, and they have had enough.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, oval, paint, type P2 } from '../props/home.ts';
import { DRAWER, moulding, plate } from './school_joinery.ts';
import { C, TOYS } from './school_look.ts';
import { HOUSE, PIT, POST, UP } from './school_plan.ts';
import { arched } from './school_station.ts';

/** Landing after the hammock, the doll's house beside the corridor, and the balls between the walls. */
export function corridor(k: TrackKit): void {
  const { x0, x1, z0, z1 } = POST; k.box(x1 - x0, 1.6, z1 - z0, { mat: 'chestwood', at: [(x0 + x1) / 2, UP - 1.6, (z0 + z1) / 2], top: 'plush' }); k.deco(() => { for (const [x, z] of [[x0 + 2, z1 - 2], [x1 - 1.6, z1 - 2]]) k.box(2, UP - 1.6, 2, { mat: 'timber', at: [x, 0, z] }); });
  // nobody runs into the doorpost: a bookend leads in
  k.group({ at: [44, UP, 8.8] }, () => { k.add(G.extrude([[0, 0], [0, 11], [-11.4, 11]], 3.4), { ...gloss(C.sun), rot: [-90, 0, 0], at: [0, 1.7, 0], scale: [1, -1, 1] }); }); k.blocker(1, 9, 17, { at: [38.3, UP, 14.3], rot: -46 }); for (const t of [0.24, 0.5, 0.76]) k.sign({ at: [44 - 11.4 * (1 - t) - 0.12, UP + 1.7, 19.8 - 11 * t - 0.12], rot: 226, size: [3, 3], icon: 'arrowL', fg: C.cream });
  const { x0: a, x1: b, y, ramp } = PIT, z = HOUSE.z0 / 2, wz = HOUSE.z0; k.box(ramp - a, 5, wz, { mat: 'balls', at: [(a + ramp) / 2, y - 5, z] }); k.wedge(wz, UP - y + 5, b - ramp, { mat: 'plush', h0: 5, at: [(ramp + b) / 2, y - 5, z], rot: 90 }); k.box(1, UP - y + 5, wz, { mat: 'red', at: [a - 0.5, y - 5, z], only: 'collision' }); k.box(1, UP - y + 4.94, wz, { mat: 'red', at: [a - 0.45, y - 5, z], only: 'visual' }); // drawn a little in front of the landing's edge and below its carpet
  k.prop('ball', () => k.ball(0.95, gloss('#ffffff', undefined, { seg: 15 })), { shadow: false });
  for (let i = 0; i < 17; i++) for (let j = 0; j < 5; j++) k.place('ball', { at: [a + 1.2 + i * 2.06 + k.rng.range(-0.4, 0.4), y - 0.4 + k.rng.range(-0.25, 0.3), 1 + j * 1.75 + k.rng.range(-0.3, 0.3)], tint: TOYS[(i * 3 + j * 5) % 6], solid: false });
  k.box(40, 15, 0.5, { mat: 'sisal', at: [66, 15.4, wz - 0.16] }); k.deco(() => { for (const [x, zz, r, up] of [[50, 0.06, 0, 20.4], [57, 0.06, 0, 21.6], [67, wz - 0.48, 180, 21.4], [74, wz - 0.48, 180, 22.6]] as const) k.sign({ at: [x, up, zz], rot: r, size: [4.4, 4.4], icon: r ? 'arrowL' : 'arrowR', fg: C.rasp }); });
  k.deco(() => { shell(k); rooms(k); }); for (const [w, h, d, at] of walls) k.blocker(w, h, d, { at });
  k.light([57, 8.4, 24], '#ffd08a', { intensity: 1.5, radius: 20 }); k.light([79, 18.6, 24], '#ffc0a0', { intensity: 1.4, radius: 20 });
}

const { x0, x1, z0, z1, h } = HOUSE, W = x1 - x0, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, D = z1 - z0, FLOOR = [0, 10.6, 21.2, h];
const walls: [number, number, number, V3][] = [[W, h, 1.2, [X, 0, z0 + 0.6]], [1.2, h, D, [x0 + 0.6, 0, Z]], [1.2, h, D, [x1 - 0.6, 0, Z]]];

/** A lit window on a wall that looks at +z, its sill at the origin. Whoever looks out of it comes from `who`. */
function pane(k: TrackKit, at: V3, w: number, hh: number, o: { shut?: Hex; box?: boolean; who?: 'mouse' | 'cat' } = {}): void {
  k.group({ at }, () => {
    k.add(plate(w + 1, hh + 1, [[0, 0], [0, 0.35], [0.2, 0.5], [0.5, 0.5], [0.5, 0.12]], false), paint(C.cream, [0, -0.5, 0])); k.add(H.flat([[-w / 2, 0], [w / 2, 0], [w / 2, hh], [-w / 2, hh]]), H.lamp('#ffdc94', [0, 0, 0.06]));
    if (o.who) { const c = o.who === 'mouse' ? '#a58fb8' : C.ink, r = w * 0.24; k.add(H.flat(oval(r, r * 0.9, 12)), paint(c, [0, r * 0.7, 0.1])); for (const s of [-1, 1]) k.add(H.flat(o.who === 'mouse' ? oval(r * 0.55, r * 0.55, 10) : [[-r * 0.4, 0], [r * 0.4, 0], [0, r * 0.95]]), paint(c, [s * r * 0.75, r * (o.who === 'mouse' ? 1.55 : 1.2), 0.1])); for (const s of [-1, 1]) k.add(H.flat(oval(r * 0.15, r * 0.19, 8)), paint(o.who === 'mouse' ? C.ink : '#ffe45e', [s * r * 0.38, r * 0.85, 0.13])); }
    k.box(0.22, hh, 0.12, paint(C.cream, [0, 0, 0.18])); k.box(w, 0.22, 0.12, paint(C.cream, [0, hh * 0.55, 0.18]));
    if (o.shut) for (const s of [-1, 1]) k.group({ at: [s * (w * 0.75 + 0.62), -0.3, 0], rot: s * 7 }, () => { k.add(plate(w / 2, hh + 0.6, [[0, 0], [0, 0.35], [0.3, 0.35], [0.45, 0.22]]), gloss(o.shut!)); k.add(H.flat(grow(H.HEART, 0.42)), paint(C.cream, [0, hh * 0.66, 0.26])); });
    if (o.box) { k.box(w + 1.4, 0.9, 1.1, { ...paint(C.timber, [0, -1.4, 0.7]) }); for (let i = 0; i < 5; i++) { const x = (i - 2) * (w + 0.8) * 0.21; k.ball(0.52, paint('#6fb554', [x, -0.35, 0.75], { seg: 7 })); k.ball(0.3, paint([C.rasp, C.sun, C.cream][i % 3], [x + 0.1, 0.12, 1], { seg: 6 })); } }
  });
}

function shell(k: TrackKit): void {
  const slope = (Math.atan2(13, D / 2 + 2) * 180) / Math.PI, trim = (y: number): P2[] => [[0, y - 0.5], [0.35, y - 0.3], [0.35, y + 0.3], [0, y + 0.5]];
  k.box(W, h, 1.2, { mat: 'siding', at: [X, 0, z0 + 0.6] }); for (const q of [x0 + 0.6, x1 - 0.6]) k.box(1.2, h, D - 1.2, { mat: 'siding', at: [q, 0, Z + 0.6] }); for (const [i, y] of FLOOR.entries()) k.box(W - 0.2, 0.9, D - 0.2, { ...paint(C.cream, [X, i === 0 ? 0 : y - 0.9, Z]), top: 'p-home-planks' });
  k.prism(D + 4, 13, W + 1, { mat: 'tiles', at: [X, h, Z], rot: 90 }); k.box(W + 3.4, 0.7, 1.4, gloss('#355a9c', [X, h + 12.6, Z])); for (let i = 0; i < 13; i++) k.ball(0.55, gloss('#355a9c', [x0 - 1 + i * 4, h + 13.7, Z], { seg: 7 })); k.add(moulding(x0, x1, z0, z1, trim(h - 0.6), '013'), paint(C.cream)); k.add(moulding(x0, x1, z0, z1, trim(FLOOR[2] - 0.4), '13'), paint(C.cream)); k.add(moulding(x0, x1, z0, z1, trim(FLOOR[1] - 0.4), '13'), paint(C.cream));
  for (const [q, r] of [[x0, -90], [x1, 90]] as const) k.group({ at: [q, 0, Z], rot: r }, () => { // the two gable ends look at +z of this group
    k.extrude([[-D / 2 - 1.4, h - 0.05], [D / 2 + 1.4, h - 0.05], [0, h + 12.6]], 0.6, { mat: 'siding', at: [0, 0, 0.6] }); for (const s of [-1, 1]) { k.box(1.6, h, 0.5, paint(C.cream, [s * (D / 2 - 0.8), 0, 0.3]));
      k.group({ at: [0, h + 13.4, 1.3], rot: [0, 0, s * slope] }, () => { k.box(18.6, 1.3, 0.5, paint(C.cream, [-s * 9.2, -0.9, 0], { id: 0.52 })); for (let i = 0; i < 9; i++) k.cyl(0.92, 0.44, paint(C.cream, [-s * (1.6 + i * 1.94), -1, -0.22], { rot: [90, 0, 0], sides: 10 })); }); }
    k.torus(2.6, 0.45, paint(C.cream, [0, h + 4.4, 1], { rot: [90, 0, 0], seg: 22, sides: 6 })); k.add(H.flat(oval(2.5, 2.5, 20)), H.lamp('#ffdc94', [0, h + 4.4, 0.95])); k.box(0.24, 5, 0.2, paint(C.cream, [0, h + 1.9, 1.05])); k.box(5, 0.24, 0.2, paint(C.cream, [0, h + 4.3, 1.05])); k.lathe([[0, 0], [0.5, 0], [0.8, 0.8], [0.3, 1.6], [0.5, 2.2], [0, 3.6]], H.metal(H.GOLD, [0, h + 12.8, 1.3], { sides: 9 }));
  });
  // the side toward the station: windows, neighbours, and a front door with an opinion
  k.group({ at: [x1, 0, Z], rot: 90 }, () => {
    for (const [i, y] of [14, 24.4].entries()) for (const s of [-1, 1]) pane(k, [s * 5.2, y, 0], 3.4, 4.2, { shut: C.teal, box: true, who: i === 0 ? (s < 0 ? 'mouse' : undefined) : s > 0 ? 'cat' : undefined }); for (const s of [-1, 1]) pane(k, [s * 7, 3.6, 0], 2.6, 3.8, { shut: C.teal });
    k.add(H.flat(arched(5.4, 8.2)), paint(C.cream, [0, 0.9, 0.1])); k.add(H.flat(arched(4.2, 7.5)), gloss(C.rasp, [0, 0.9, 0.16])); k.add(plate(2.8, 2.8, DRAWER.map(([a, b]): P2 => [a * 0.4, b * 0.4])), gloss('#e8637f', [0, 1.5, 0.16])); k.ball(0.24, H.metal(H.GOLD, [1.4, 4.4, 0.4], { seg: 7 })); for (let i = 0; i < 3; i++) k.box(7 - i * 0.6, 0.5, 3.6 - i, { ...paint('#d9c7c4', [0, i * 0.35, 1.6 - i * 0.4]), round: 0.12 });
    for (const s of [-1, 1]) { k.lathe([[0, 0], [0.7, 0], [0.95, 1.3], [0.8, 1.4], [0, 1.3]], gloss(C.sun, [s * 3.6, 0.35, 1.6], { sides: 10 })); k.ball(1.15, paint('#5aa650', [s * 3.6, 2.6, 1.6], { seg: 9 })); k.ball(0.75, paint('#6fb554', [s * 3.6, 3.9, 1.6], { seg: 8 })); }
  }); k.sign({ at: [x1 + 0.6, 8.2, Z], rot: 90, size: [5, 1.7], text: 'no cats', font: 'hand', fg: C.ink, bg: C.white, border: C.rasp });
  // dormers toward lane 2
  for (const x of [x0 + 11, x1 - 11]) k.group({ at: [x, h + 2.6, Z + D / 2 - 4] }, () => { k.box(7, 6, 6, { mat: 'siding', at: [0, 0, 0] }); k.prism(8.4, 3.6, 7.6, { mat: 'tiles', at: [0, 6, 0.4] }); k.add(H.flat([[-3.5, 6], [3.5, 6], [0, 9]]), paint(C.cream, [0, 0, 4.22])); pane(k, [0, 1.4, 3], 3.4, 3.8, { box: true, who: x < X ? 'mouse' : undefined }); });
  // the chimney, with smoke of cotton wool on a wire, as is right for a toy
  k.box(3.6, 9, 3.6, { mat: 'siding', at: [X + 13, h + 6.4, Z - 3], tint: '#d86a7c' }); k.add(moulding(X + 11.2, X + 14.8, Z - 4.8, Z - 1.2, [[0, h + 14.6], [0.5, h + 14.9], [0.5, h + 15.6], [0, h + 15.7]]), paint(C.cream)); k.cyl(1, 1.8, gloss(C.orange, [X + 13, h + 15.4, Z - 3], { sides: 10, r2: 0.85 }));
  k.mover('cotton', { solid: false, motion: (t, p, q) => { const a = 0.1 * Math.sin(t * 0.9) + 0.04 * Math.sin(t * 2.3); p.set(X + 13, h + 16.8, Z - 3); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => { k.add(H.pipe([[0, 0, 0], [0.5, 2, 0.2], [-0.4, 4.4, 0], [1, 7.4, -0.3]], 0.12, { sides: 5 }), H.metal(H.STEEL)); for (const [x, y, z, r] of [[0.3, 1.4, 0, 0.8], [-0.2, 3, 0.2, 1.15], [0.5, 4.8, -0.2, 1.5], [1.5, 6.9, 0.1, 1.9], [0.1, 6.2, 0.4, 1.2]]) k.ball(r, paint(C.white, [x, y, z], { seg: 9, id: 0.4 })); } });
}

/** Six rooms, open toward lane 2. */
function rooms(k: TrackKit): void {
  const paper: [H.Textile, Hex][] = [['gingham', C.sun], ['stripes', '#8fd3c4'], ['dots', '#ffc4d0'], ['stripes', '#f0c878'], ['dots', '#bcd6ff'], ['stripes', '#cdb9ea']];
  k.box(0.8, h - 1, D - 1, paint(C.cream, [X, 0.5, Z])); for (const [y, z, r, art, sc] of [[6.6, 23.4, 90, 'fish', 0.86], [17, 22, 90, 'sailor', 0.86], [27.6, 21, 90, 'behind', 0.8], [6.6, 24, -90, 'lady', 0.8], [17.2, 23, -90, 'moon', 0.9], [27.4, 22, -90, 'long', 0.8]] as const) H.pictureFrame(k, [X + (r > 0 ? 0.42 : -0.42), y, z], { art, scale: sc, rot: r });
  for (const [i, [t, c]] of paper.entries()) { const r = Math.floor(i / 2), q = i % 2; k.box(W / 2 - 1.6, FLOOR[r + 1] - FLOOR[r] - 1, 0.2, { ...H.cloth(t, c), at: [X + (q ? 1 : -1) * (W / 4 - 0.2), FLOOR[r] + (r ? 0 : 0.9), z0 + 1.4] }); k.box(W / 2 - 1.6, 1, 0.5, paint(C.white, [X + (q ? 1 : -1) * (W / 4 - 0.2), FLOOR[r] + (r ? 0 : 0.9), z0 + 1.6])); }
  for (const q of [x0, x1]) k.box(1.8, h, 1, paint(C.cream, [q + (q === x0 ? 0.6 : -0.6), 0, z1], { id: 0.52 })); for (const y of FLOOR) k.box(W + 0.6, 1.1, 1, paint(C.cream, [X, Math.max(0, y - 1), z1], { id: 0.52 }));
  const mouse = (x: number, y: number, z: number, rot: number, scale: number, color: Hex): void => H.toyMouse(k, [x, y, z], { rot, scale, color }), g = 0.9, u = FLOOR[1], v = FLOOR[2];
  // downstairs: supper on the left as one looks in, the parlour on the right
  H.table(k, [80, g, 22], { w: 9, d: 6, h: 3.6, cloth: 'gingham' }); H.cheese(k, [80, g + 3.6, 22], { scale: 1.3 }); mouse(74.6, g, 22, 90, 2.1, '#c9b8d8'); mouse(85.6, g, 22, -90, 2.1, '#e8c8a0'); mouse(80, g, 25.8, 180, 1.4, '#b9d4c9'); H.cabinet(k, [72, g, 13.4], { kind: 'oven', scale: 0.72 }); H.cabinet(k, [78, g, 13.4], { kind: 'sink', scale: 0.72 }); H.shelf(k, [85, g, 12.6], { scale: 0.46 }); H.pendantLamp(k, [80, FLOOR[1] - 0.9, 21.6], { drop: 1.4, scale: 0.7, color: C.rasp, light: false });
  H.sofa(k, [55, g, 15], { scale: 0.62, color: C.teal }); H.television(k, [51, g, 25.4], { scale: 0.56, show: 'fish', rot: 200, light: false }); mouse(53.4, g + 2.9, 16, 10, 1.7, '#e8c8a0'); mouse(56.8, g + 2.9, 16, -10, 1.7, '#cfd6e6'); H.rug(k, [56, g, 22.6], { scale: 0.66, round: true }); H.floorLamp(k, [64.4, g, 14.4], { scale: 0.56, light: false }); H.pictureFrame(k, [58.4, 7.6, z0 + 1.7], { art: 'mouse', scale: 0.8 });
  // first floor: the bath and the library
  k.lathe([[0, 0], [2, 0], [3.1, 1.2], [3.4, 2.8], [3.7, 3.1], [3.4, 3.3], [3, 2.8], [0, 2.6]], gloss(C.white, [80, u, 20.4], { sides: 18, scale: [1.35, 1, 0.9] })); for (let i = 0; i < 9; i++) k.ball(0.6 + (i % 3) * 0.22, paint('#eaf7ff', [80 + Math.sin(i * 2.4) * (2.4 + (i % 2)), u + 3.1 + (i % 3) * 0.2, 20.4 + Math.cos(i * 2.4) * 1.6], { seg: 8, id: 0.4 })); mouse(80.6, u + 2.2, 20.4, 40, 1.9, '#d8c3e8'); k.add(H.pipe([[85.2, u, 20.4], [85.2, u + 4.6, 20.4], [84.2, u + 5.2, 20.4], [83.4, u + 4.6, 20.4]], 0.24, { sides: 6 }), H.metal(H.GOLD)); H.plant(k, [73.4, u, 24], { scale: 0.9 }); H.radiator(k, [73, u, 11.6], { scale: 0.62 }); k.sign({ at: [77.4, u + 6.6, z0 + 1.7], size: [4.4, 2.4], text: 'it is not\na sea', font: 'hand', fg: C.ink, bg: C.white });
  H.shelf(k, [50, u, 12.6], { scale: 0.48, fill: 'books' }); H.shelf(k, [56.6, u, 12.6], { scale: 0.48, fill: 'books' }); H.armchair(k, [58, u, 19.6], { scale: 0.66, rot: 30, color: C.rasp }); mouse(58, u + 3, 19.8, 30, 1.7, '#b9b3cf'); H.tableLamp(k, [64, u, 16], { scale: 0.9, light: false }); H.bookStack(k, [51.4, u, 22.6], { scale: 0.8 });
  // the attic floor: the children, and the lodger
  for (const [i, x] of [49, 54.4, 59.8].entries()) k.group({ at: [x, v, 23.6] }, () => { k.box(3.6, 1.4, 7, paint(C.timber, [0, 0.4, 0])); k.box(3.6, 3.4, 0.5, { ...paint(C.timber, [0, 0.4, -3.6]), round: 0.2 }); k.box(3.2, 0.8, 5, { ...H.cloth((['dots', 'plaid', 'stripes'] as const)[i], [C.rasp, C.teal, C.sun][i]), at: [0, 1.7, 0.8], round: 0.35 }); k.box(2.6, 0.7, 1.5, { ...paint(C.white, [0, 1.8, -2.5]), round: 0.3 }); mouse(0, 1.9, -1.4, 0, 1, ['#cfc2d8', '#e8c8a0', '#b9d4c9'][i] as Hex); });
  k.sign({ at: [54.4, v + 7, z0 + 1.7], size: [7.4, 3.8], text: 'MONSTER', font: 'display', fg: C.rasp, bg: '#fff3d0', border: C.ink }); k.add(H.flat(grow(H.CATHEAD, 1.1)), paint(C.ink, [62.6, v + 6.6, z0 + 1.7])); H.decals(k, H.face('smug', { ink: '#ffe45e' }), [62.6, v + 6.4, z0 + 1.74], { scale: 1.05 });
  H.catBed(k, [81, v, 26], { cat: true, scale: 1.15 }); for (const [x, z, r] of [[71.6, 28, 90], [73.4, 27, 100], [70.8, 25.4, 80]]) mouse(x, v, z, r, 1.3, '#cfc2d8'); k.sign({ at: [79, v + 6.4, z0 + 1.7], size: [11, 2.6], text: 'he came with the house', font: 'hand', fg: C.ink, bg: C.white });
}
