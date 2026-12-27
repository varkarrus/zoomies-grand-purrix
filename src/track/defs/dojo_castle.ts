// Shadowpaw Keep, indoors: the castle is a black cat the size of a hill. In through its mouth, down its ribs, round the stage, along the paper corridor,
// up the drums; the roofs are in dojo_roofs.ts. One function per room, in driving order.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Opening, TrackKit } from '../kit.ts';
import { board, byobu, CREAM, ease, gableRoof, goldFish, INK, lantern, MAT, mix, noren, pine, RED, slab, slopes, STAGE, stoneBase, taiko, Y } from './dojo_kit.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), RIGHT = new Vector3(1, 0, 0);
export const polar = (cx: number, cz: number, r: number, deg: number, y = 0): V3 => [cx + r * Math.cos(deg * RAD), y, cz + r * Math.sin(deg * RAD)];
/** Points along an arc; 0 degrees = +x, 90 = +z. `y` may climb from one height to another. */
export const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number, y0 = 0, y1 = y0): V3[] => Array.from({ length: n + 1 }, (_, i) => polar(cx, cz, r, mix(a0, a1, i / n), mix(y0, y1, i / n)));

// ------------------------------------------------------------------------------------- lines that rooms and routes share

export const HALL: V3[] = [[0, 4, -2], [0.6, 4, 10], [4.5, 4, 26], [7, 4, 43], [4.4, 4, 58], [-1, 4, 72], [-5, 4, 86], [-4.6, 4, 99], [-1.2, 4, 111], [0, 4, 122], [0, 4, 140]];
export const RING: V3[] = arc(STAGE.x, STAGE.z, STAGE.r, 0, 90, 6, 4.1);
export const CORRIDOR: V3[] = [[-60, 4, 186], [-84, 4, 186], [-112, 4, 186], [-136, 4, 186]];
export const CORNER: V3[] = arc(-140, 162, 24, 90, 180, 4, 4);
export const CELLAR: V3[] = [[16, -12, 88], [14.5, -12, 104], [8, -12, 125], [-3.5, -12, 145], [-18, -12, 162], [-35, -12, 176], [-51, -12, 184], [-62, -12, 186]];
/** Through the scroll, over the pit, out onto the wrong side of the stage. */
export const SECRET: V3[] = [[-12, 4, 30], [-12.5, 4, 38], [-15.5, 4, 45], [-21, 4, 53], [-26, 4, 62], [-28.6, 4, 73], [-29, 4, 84], [-29, 4, 98], [-29.5, 4, 113], [-33.6, 4, 129], [-42, 4, 143], [-51, 4, 156], [-58.4, 4, 168], [-66, 4, 177.8], [-76.5, 4, 183.8], [-91, 4, 186]];

/** Trapdoors: rows of three leaves, [x of the first edge, z of the near edge, phase]. One leaf in each row is always open. */
export const TRAPS: [number, number, number][] = [[-12.25, 65, 0], [-16.2, 92, 3.4]];
export const LEAF = { w: 7.5, l: 12.5, beat: 1.5 }; // long enough for a cat at full speed to drop clear of the far edge
export const HATCH: [number, number, number, number] = [11.5, 20.5, 61, 79];
export const POP: [number, number, number, number] = [-84, -67.5, 181.5, 190.5];
/** Near edges of the three great drums: a cat bounced by one lands on the next. */
export const DRUMS = [154, 120.5, 87] as const;
export const TOWER = -164;
/** Front edges of the floors above each drum: far enough behind it that even the far side of the skin clears them. */
export const LANDINGS = [128.5, 95, 61.5] as const;

// ----------------------------------------------------------------------------------------------------- movement

/** How far a trapdoor is open (0..1). A little rattle announces it. */
export function trapOpen(t: number, row: number, leaf: number): number {
  const b = LEAF.beat, x = ((((t || 2.5) + 2.4 + TRAPS[row][2] - leaf * b) % (3 * b)) + 3 * b) % (3 * b); // open during the first beat. The 2.4 keep the middle shut when slow cats come by for the first time; at 0 sharp, when the road is measured, it has to be shut as well
  if (x < 0.16) return ease(x / 0.16); if (x < b - 0.32) return 1; if (x < b) return 1 - ease((x - b + 0.32) / 0.32); if (x > 3 * b - 0.5) return 0.035 * Math.max(0, Math.sin((x - 3 * b) * 40)); return 0;
}
export const SPIN = 0.2; // the stage, radians per second

// ----------------------------------------------------------------------------------------------------- the ground floor

/** One floor for everything on this level, with holes for the trapdoors, the way down to the cellar, the way up from it, and the garden in the middle. */
export function floors(k: TrackKit): void {
  const leaves = TRAPS.map(([x, z]): [number, number, number, number] => [x, x + LEAF.w * 3, z, z + LEAF.l]);
  slab(k, -178, 44, -1.5, 206, Y.hall, 1, [...leaves, HATCH, POP, [-33.8, -24.2, 80, 106], [-152, -75, 15, 176], [-75, -46, 15, 112]], { mat: 'boards' });
  stoneBase(k, [-67, -26, 102], 224, 209, 29.4, 12); k.box(20, 0.12, 84, { mat: 'raked', at: [34, Y.hall, 164.4], solid: false }); // gravel on the terrace behind the theatre
  for (const [x, z, r, s] of [[34, 134, 40, 0.9], [30, 166, 200, 1.05], [36, 192, 300, 0.85]]) pine(k, [x, Y.hall, z], r, s);
  // the moat inside the walls, with the keep standing in it
  k.box(77, 0.2, 161, { mat: 'water', at: [-113.5, -3.2, 95.5] }); k.box(29, 0.2, 97, { mat: 'water', at: [-60.5, -3.2, 63.5] }); for (const [a, b] of [[[-46, 15], [-152, 15]], [[-152, 15], [-152, 176]], [[-152, 176], [-75, 176]], [[-75, 176], [-75, 112]], [[-75, 112], [-46, 112]], [[-46, 112], [-46, 15]]] as [P2, P2][]) k.wall(a, b, { mat: 'stone', h: 9, y: -6, t: 0.8 });
}

/** The Great Hall: tatami between folding screens, trunks overhead, paper walls, and an alcove with a very large scroll in it. */
export function greatHall(k: TrackKit, back = false): void {
  const h = 22, y = Y.hall; const L = 23.5;
  // right wall: the way behind the scrolls opens off the alcove, then peep holes
  const peep: Opening[] = [84, 94, 104].map((z) => ({ at: z - 2, w: 7, y: 1, h: 4.4, frame: 'timber', frameW: 0.6 }));
  k.wall([-L, 2], [-L, 118], { mat: 'wall', h, t: 1, y, openings: [{ at: 53, w: 22, y: 0, h: 9 }, ...peep] });
  for (const p of peep) for (let i = -2; i <= 2; i++) k.box(0.35, 4.4, 0.35, { mat: 'timber', at: [-L, y + 1, p.at + 2 + i * 1.25], solid: false });
  // left wall: moonlit paper between posts
  k.box(1, h, 116, { mat: 'shoji', at: [L, y, 60], world: true }); k.box(1.3, 3, 116, { mat: 'wall', at: [L, y, 60] });
  for (let z = 6; z < 118; z += 14) { for (const s of [-1, 1]) { if (s < 0 && z > 34 && z < 70) continue; k.cyl(1, 21.6, { mat: 'timber', at: [s * 21.6, y, z], sides: 10 }); } k.box(46, 1.8, 1.6, { mat: 'timber', at: [0, 24, z], solid: false }); if (z > 16) k.box(1.2, 11, 1.2, { mat: 'timber', at: [0, 25.6, z], solid: false }); }
  for (const s of [-1, 1]) k.box(1.6, 1.8, 102, { mat: 'timber', at: [s * 12, 27.5, 67], solid: false });
  // far end: open above a heavy lintel, so that you see the stage from the trunks and the trunks from the stage
  k.wall([-L, 118], [12, 118], { mat: 'wall', h: 10, t: 1.6, y, openings: [{ at: L, w: 19, h: 9 }] }); k.box(36, 1.6, 2.4, { mat: 'lacquer', at: [-5.8, 13.4, 118] }); k.wall([L, 118], [12, 118], { mat: 'wall', h, t: 1.6, y });
  noren(k, [0, 13.6, 116.6], 0, 18.6, 2.6, 6);
  gableRoof(k, { at: [0, 25.6, 67], w: 58, d: 102, h: 15.5, over: 1, th: 0.8, fish: 1 });
  // the road: a tatami runner that swings from side to side, cut where the trapdoors are
  const runs: P2[] = [[2, TRAPS[0][1]], [TRAPS[0][1] + LEAF.l, TRAPS[1][1]], [TRAPS[1][1] + LEAF.l, 136]];
  const path = k.curve(HALL.map((p) => ({ p, w: 7.6 })), { step: 1 }); for (const [a, b] of runs) { const f = path.frames.filter((q) => q.pos.z >= a && q.pos.z <= b); k.road(f.filter((_, i) => i % 4 === 0 || i === f.length - 1).map((q) => ({ p: [q.pos.x, y + 0.04, q.pos.z] as V3, w: q.w })), { mat: 'tatami', thick: 0, solid: false, id: 0.61 }); }
  if (!back) { byobu(k, [14.6, y, 90.5], 47, 17, 8, 'byobuWave'); /* on the slant: turns whoever flies over the hatch back towards the road */ byobu(k, [-16.1, y, 113.3], -34.5, 15.4, 7.5, 'byobu', 4); /* from the wall to the edge of the way out: no nook to get stuck in */ byobu(k, [17.4, y, 28.7], 52, 12.6, 7.5, 'byobu', 4); }
  for (const [x, z] of [[-3, 14], [2, 36], [15.6, 50], [-18.5, 82], [12, 78], [back ? 1.6 : 8, 98], [-17, 106], [3, 112]]) lantern(k, [x, 23.6, z], 1.5); // clear of the trunks
  for (const z of [16, 50, 84, 112]) k.light([0, 17, z], '#ffbf73', { intensity: 1.5, radius: 34 });
}

/** The alcove: its scroll is only paint and paper. Behind it the ninja's own corridor, with a pit to run along the wall over. */
export function secretWay(k: TrackKit): void {
  const y = Y.hall, h = 9.4;
  // a room stuck onto the right wall: the slanted side is the apex of the first bend
  k.wall([-23.5, 34], [-5, 34], { mat: 'wall', h, t: 0.8, y, openings: [{ at: 11, w: 10.5, h: 8 }] }); k.wall([-5, 34], [-5.4, 47], { mat: 'wall', h, t: 0.8, y }); k.wall([-5.4, 47], [-14.4, 65], { mat: 'wall', h, t: 0.8, y }); k.wall([-14.4, 65], [-23.5, 65], { mat: 'wall', h, t: 0.8, y });
  for (const [x, only] of [[-23.5, 'collision'], [-22.95, 'visual']] as const) k.extrude([[x, -34], [-4.6, -34], [-5, -47.2], [-14.2, only === 'visual' ? -65.3 : -65.4], [x, only === 'visual' ? -65.3 : -65.4]], 0.8, { mat: 'timber', at: [0, y + h, 0], rot: [-90, 0, 0], only }); // drawn only as far as the lintel of the hall
  const paint = G.shape(); G.quad(paint, [-7.3, y, 33.7], [-17.7, y, 33.7], [-17.7, y + 8, 33.7], [-7.3, y + 8, 33.7], [0, 0, 1, 1]); G.quad(paint, [-17.7, y, 33.8], [-7.3, y, 33.8], [-7.3, y + 8, 33.8], [-17.7, y + 8, 33.8], [0, 0, 1, 1]); k.add(paint, { mat: 'byobuFuji', solid: false }); for (const dx of [-5.6, 5.6]) k.box(0.8, 8.6, 1.2, { mat: 'lacquer', at: [-12.5 + dx, y, 33.7], solid: false }); k.box(13, 1, 1.5, { mat: 'lacquer', at: [-12.5, y + 7.9, 33.7], solid: false });
  k.sign({ at: [-12.5, y + 6.9, 33.45], rot: 180, size: [10, 1.7], text: 'THE WALL IS NOT A WALL', font: 'brush', fg: INK, bg: CREAM, border: RED });
  // corridor behind the hall
  k.wall([-34.5, 44], [-34.5, 116], { mat: 'panel', h, t: 1, y }); k.wall([-34.5, 44], [-23.5, 44], { mat: 'panel', h, t: 1, y }); k.box(11, 0.8, 74, { mat: 'timber', at: [-29, y + h, 80] }); const lean = G.shape(); G.quad(lean, [-36, y + h + 0.6, 43], [-36, y + h + 0.6, 118], [-23.4, y + h + 6, 118], [-23.4, y + h + 6, 43], [0, 0, 75, 13.7]); k.add(lean, { mat: 'tile' });
  k.box(0.3, 7.4, 42, { mat: 'sisal', at: [-33.9, y, 93], uvRot: 90 }); k.box(0.1, MAT.y1 - MAT.y0, 40, { mat: 'wallroad', at: [-33.74, MAT.y0, 93], solid: false });
  k.road(SECRET.slice(1, 7).map((p) => ({ p: [p[0], y + 0.05, p[2]] as V3, w: 3.6 })), { mat: 'hinoki', thick: 0, solid: false }); k.box(8.4, 0.1, 10, { mat: 'hinoki', at: [-29, y, 111], solid: false });
  // the pit goes down to the cellar; its sides
  k.box(0.6, 16, 28, { mat: 'cellarStone', at: [-34.1, -12, 93], only: 'collision' }); k.box(0.6, 15, 28, { mat: 'cellarStone', at: [-34.1, -12, 93], only: 'visual' }); k.box(10, 15, 0.6, { mat: 'cellarStone', at: [-29, -12, 79.7] }); k.wall([-34, 106.3], [-24, 106.3], { mat: 'cellarStone', h: 15, t: 0.6, y: -12, openings: [{ at: 5, w: 8.4, h: 12 }] });
  for (const z of [58, 76, 108]) k.light([-28, 10, z], '#ffb060', { intensity: 1.1, radius: 18 });
}

/** The sake cellar, right under everybody's feet: one big vault that narrows towards a drum. Wherever you fall in, the way on is downhill to the light. */
/** `back`: the way through it leads the other way, so its last drum and the ramp behind that are not built. */
export function cellar(k: TrackKit, back = false): void {
  const y = Y.cellar, h = 15; k.box(118, 1, 142, { mat: 'cellarStone', at: [-34, y - 1, 126], world: true, tint: 0.8 });
  const outer: P2[] = [[-35, 58], [22.5, 58], [22.5, 112], [19.5, 131], [9.5, 151], [-6, 170], [-24, 185], [-42, 191.6], [-56, 191.6], [-64, 191], [-73, 190.6], [-85, 189.2], [-85, 182.8], [-73, 181.4], [-65, 181], [-60.5, 175.6], [-51.5, 163], [-43, 147], [-37, 130], [-35, 114], [-35, 58]];
  for (let i = 0; i < outer.length - 1; i++) k.wall(outer[i + 1], outer[i], { mat: 'cellarStone', h, y, t: 1, surf: 'slick' });
  k.road([[16, y, 72], ...CELLAR].map((p) => ({ p: [p[0], y + 0.05, p[2]] as V3, w: 5 })), { mat: 'hinoki', thick: 0, solid: false, id: 0.61 });
  // a gallery along the wall catches whoever drops into the pit behind the scrolls, and leads down to the others
  const G0: V3[] = [[-29, y + 4, 80], [-29, y + 4, 98], [-29.4, y + 4, 113], [-32.6, y + 4, 127], [-37.4, y + 2.4, 139], [-43, y + 0.05, 151], [-49, y + 0.05, 162], [-55, y + 0.05, 173]]; k.road(G0.slice(0, 6).map((p) => ({ p, w: 3.9 })), { mat: 'hinoki', thick: 0.5, side: 'timber', id: 0.61 }); k.road(G0.slice(5).map((p) => ({ p, w: 3.6 })), { mat: 'hinoki', thick: 0, solid: false, id: 0.61 });
  for (const [x, z] of [[-25.8, 88], [-25.8, 102], [-26.2, 114], [-29.6, 127]]) k.box(0.7, 3.6, 0.7, { mat: 'timber', at: [x, y, z] });
  if (!back) taiko(k, [-66.6, y, 186], 4.8, 48, { rot: -90 });
  // behind the drum a ramp and something to climb: whoever misses the skin gets out by the same hole
  if (!back) { const ramp = G.shape(); G.quad(ramp, [-72.2, y, 180], [-72.2, y, 192], [-84, y + 9.4, 192], [-84, y + 9.4, 180], [0, 0, 12, 15]); k.add(ramp, { mat: 'boards' }); k.box(0.6, 6.6, 7, { mat: 'sisal', at: [-84.3, y + 8.4, 186] }); }
  // pillars, and barrels of the good stuff between them
  for (const [x, z] of [[-18, 66], [-18, 90], [-18, 114], [-22, 136], [-31, 153]]) { k.cyl(1.7, h, { mat: 'cellarStone', at: [x, y, z], sides: 10 }); k.cyl(2.3, 1.2, { mat: 'timber', at: [x, y + h - 1.2, z], sides: 10, solid: false }); }
  k.prop('taru', () => { k.lathe([[2, 0], [2.4, 1.6], [2.4, 3], [2.15, 4.2], [0, 4.2]], { mat: 'timberLight', sides: 12 }); for (const q of [0.7, 3.2]) k.torus(2.36, 0.16, { mat: 'rope', at: [0, q, 0], sides: 5, seg: 12, solid: false }); });
  for (const [x, z, n] of [[-13, 61.6, 3], [-8, 61.6, 3], [-3, 61.6, 2], [2, 61.6, 3], [-18, 72, 2], [-18, 77.4, 1], [-18, 96, 2], [-18.4, 101.4, 1], [18.6, 118, 2], [16, 129, 1]]) for (let i = 0; i < n; i++) k.place('taru', { at: [x, y + i * 4.2, z], rot: x * 31 });
  // one of the great vats lies on its side with both lids gone, and the way leads straight through it
  k.group({ at: [-27.4, y + 5.6, 169.9], rot: -51 }, () => {
    const R = 7.7, L = 15; k.group({ rot: [90, 0, 0], at: [0, 0, -L / 2] }, () => { k.lathe([[R, 0], [R + 0.7, L * 0.3], [R + 0.7, L * 0.7], [R, L], [R - 0.6, L], [R, L * 0.7], [R, L * 0.3], [R - 0.6, 0], [R, 0]], { mat: 'vat', sides: 22 }); for (const q of [1.6, 5, 10, 13.4]) k.torus(R + 0.5, 0.42, { mat: 'rope', at: [0, q, 0], sides: 6, seg: 24, solid: false }); });
    for (const s of [-1, 1]) k.sign({ at: [0, R + 1.6, s * (L / 2 - 1)], rot: s > 0 ? 0 : 180, size: [6, 2.4], text: 'SAKE', font: 'brush', fg: CREAM, bg: '#22406b', border: '#e9b44a' });
  });
  for (const [x, z] of [[13, 78], [-4, 96], [6, 122], [-14, 152], [-42, 178], [-68, 186]] as const) k.light([x, -2, z], '#ffb45e', { intensity: 1.35, radius: 28 });
}

/** Six trapdoors. One leaf in each row is always open, and it moves on with the beat. */
export function trapdoors(k: TrackKit): void {
  TRAPS.forEach(([x0, z0], row) => {
    for (const x of [x0 - 0.3, x0 + LEAF.w * 3 + 0.3]) { const at: V3 = [x, Y.hall - 0.44, z0 + LEAF.l / 2]; k.box(0.6, 0.5, LEAF.l, { mat: 'lacquer', at, only: 'collision' }); k.box(0.7, 0.5, LEAF.l, { mat: 'lacquer', at, only: 'visual' }); } // covers the cut edge of the floor
    for (let i = 0; i < 3; i++) {
      const cx = x0 + (i + 0.5) * LEAF.w, at: V3 = [cx, Y.hall, z0];
      k.mover(`trap${row}${i}`, { solid: false, motion: (t, p, q) => { p.set(...at); q.setFromAxisAngle(RIGHT, trapOpen(t, row, i) * 1.72); }, build: () => {
        k.box(LEAF.w - 0.1, 0.5, LEAF.l, { mat: 'lacquer', at: [0, -0.5, LEAF.l / 2] }); k.box(LEAF.w - 1.2, 0.05, LEAF.l - 1.1, { mat: 'tatami', at: [0, 0, LEAF.l / 2], solid: false }); k.sign({ at: [0, 0.09, LEAF.l / 2], rot: [-90, 180, 0], size: [4, 4], icon: 'paw', fg: RED });
      } });
      // what bears a cat is there or gone: the leaf itself, quick as it is, used to fling him to the far end of the cellar
      k.mover(`floor${row}${i}`, { motion: (t, p, q) => { p.set(cx, trapOpen(t, row, i) > 0.1 ? -70 : Y.hall, z0); q.identity(); }, build: () => { k.box(LEAF.w - 0.1, 0.5, LEAF.l, { mat: 'lacquer', at: [0, -0.5, LEAF.l / 2], only: 'collision' }); } });
      // bots cannot see a hole in the floor: this marks it for them while it is there
      k.mover(`gap${row}${i}`, { solid: false, avoid: 5.1, motion: (t, p, q) => { p.set(cx, Math.max(trapOpen(t, row, i), trapOpen(t + 0.1, row, i)) > 0.2 ? Y.hall : -28, z0 + LEAF.l * 0.5); q.identity(); }, build: () => {} });
    }
  });
}

// ------------------------------------------------------------------------------------------------------- the stage

/** Kabuki theatre with a revolving stage: the floor turns with you, the scenery comes along, the audience sits outside the bend. */
export function theatre(k: TrackKit, spin = SPIN): void {
  const { x: cx, z: cz, disc, room: R } = STAGE, y = Y.hall, h = 30; const P = (a: number, r = R): P2 => { const p = polar(cx, cz, r, a); return [p[0], p[2]]; };
  const wall = (a: P2, b: P2, o: { h?: number; openings?: Opening[] } = {}) => k.wall(b, a, { mat: 'house', h: o.h ?? h, t: 1, y, openings: o.openings });
  wall([12, 118], [12.1, 137.5], { h: 22 }); const A = [-27, -9, 9, 27, 45, 63, 81, 99, 109.6]; for (let i = 0; i < A.length - 1; i++) wall(P(A[i]), P(A[i + 1])); wall(P(109.6), P(126.8), { openings: [{ at: 6.7, w: 11.6, h: 9, frame: 'lacquer', frameW: 0.7 }] });
  const B = [161, 175, 191, 207, 225, 243, 262]; for (let i = 0; i < B.length - 1; i++) wall(P(B[i]), P(B[i + 1])); k.box(14, 21.6, 1, { mat: 'house', at: [-29.4, y + 8.6, 113.4] }); k.box(24, 1, 22, { mat: 'panel', at: [2, 26, 128] }); k.wall([-34.5, 116], [-34.5, 112], { mat: 'house', h, t: 1, y, only: 'collision' }); k.wall([-34.5, 115.94], [-34.5, 112], { mat: 'house', h, t: 0.9, y, only: 'visual' });
  // a wide red band with lanterns under the roof, and the roof itself: a tent of tiles, timber inside
  k.lathe([[3, 50], [20, 42.5], [R + 1, 34]], { mat: 'panel', at: [cx, 0, cz], sides: 20 }); k.lathe([[R + 5, 32.6], [R * 0.7, 38.6], [R * 0.35, 46], [2, 54]], { mat: 'tile', at: [cx, 0, cz], sides: 20 }); k.lathe([[2.4, 53], [1.8, 57], [0.3, 62]], { mat: 'gold', at: [cx, 0, cz], sides: 10 });
  for (let i = 0; i < 20; i++) if (i !== 7) /* the way of the feather */ lantern(k, polar(cx, cz, R - 3, i * 18 + 9, 31), 1.5, i % 2 === 0);
  // the disc
  k.mover('stage', { motion: (t, p, q) => { p.set(cx, y, cz); q.setFromAxisAngle(UP, -spin * t); }, build: () => {
    k.cyl(disc, 0.1, { mat: 'lacquerDark', sides: 48 }); k.torus(disc - 0.3, 0.16, { mat: 'gold', at: [0, 0.04, 0], sides: 5, seg: 48, solid: false });
    for (let i = 0; i < 24; i++) { const s = G.shape(), a = i * 15 * RAD, b = (i + 1) * 15 * RAD, r0 = 20.4, r1 = 35.6; G.quad(s, [Math.cos(a) * r0, 0.115, Math.sin(a) * r0], [Math.cos(b) * r0, 0.115, Math.sin(b) * r0], [Math.cos(b) * r1, 0.115, Math.sin(b) * r1], [Math.cos(a) * r1, 0.115, Math.sin(a) * r1], [i * 7.33, 0, i * 7.33 + 7.33, 15.2]); k.add(s, { mat: 'hinoki', solid: false, uvRot: 90, id: 0.61, tint: i % 2 ? 1 : 0.93 }); }
    // in the middle: the gong's gallows (the gong hangs from its own mover)
    k.cyl(9, 1.2, { mat: 'lacquerDark', sides: 24, surf: 'slick' }); k.cyl(9.2, 0.3, { mat: 'gold', at: [0, 1.2, 0], sides: 24, surf: 'slick' });
  } });
  k.mover('gong', { motion: (t, p, q, c) => { p.set(cx, y + 15.7, cz); const f = c.finalT, a = f >= 0 ? 0.6 * Math.exp(-f * 0.35) * Math.sin(f * 5.2) : 0.03 * Math.sin(t * 1.1); q.setFromAxisAngle(UP, -spin * t).multiply(tip.setFromAxisAngle(RIGHT, a)); }, build: () => {
    k.cyl(5.2, 0.9, { mat: 'gold', at: [0, -6.2, -0.45], rot: [90, 0, 0], sides: 28, surf: 'slick' }); k.cyl(1.6, 0.5, { mat: 'gold', at: [0, -6.2, 0.4], rot: [90, 0, 0], sides: 16, solid: false }); for (const s of [-1, 1]) { k.box(0.16, 2.4, 0.16, { mat: 'rope', at: [s * 3, -2.3, 0], solid: false }); k.sign({ at: [0, -6.2, s * 0.98], rot: s > 0 ? 0 : 180, size: [6.4, 6.4], icon: 'cat', fg: '#8f5a1e' }); }
  } });
  k.mover('gallows', { motion: (t, p, q) => { p.set(cx, y + 1.4, cz); q.setFromAxisAngle(UP, -spin * t); }, build: () => { for (const s of [-1, 1]) k.cyl(0.8, 14.9, { mat: 'lacquer', at: [s * 7, 0, 0], sides: 10 }); k.box(19, 1.2, 1.4, { mat: 'lacquer', at: [0, 14.3, 0] }); k.box(20.5, 0.6, 2, { mat: 'black', at: [0, 15.5, 0] }); } });
  // the revolving walls: painted paper across the whole road, each with a hole the size of a road where an enormous cat went through, and one by a kitten who
  // did not want to be left out. Down to the floor: nobody loses sight of the road, or of himself, while a wall passes
  k.mover('scenery', { solid: false, motion: (t, p, q) => { p.set(cx, y, cz); q.setFromAxisAngle(UP, -spin * t); }, build: () => ['stageWave', 'stageFuji', 'stageStems', 'stageWave', 'stageFuji'].forEach((mat, i) => k.group({ rot: i * 72 }, () => {
    const r0 = 10.5, W = 26, H = 12.6, m = i % 2 ? -1 : 1, door = SITTING.map(([u, v]): P2 => [16.9 + u * m, v]); if (m < 0) door.reverse();
    k.extrude([[0, 0.25], ...door, [W, 0.25], [W, H], [0, H]], 0.14, { mat, at: [r0, 0, 0], solid: false, surf: 'ghost', holes: [CAT.map(([u, v]): P2 => [3.4 + u * 0.7 * m, 1.6 + v * 0.7])] }); k.box(W + 1, 0.5, 0.5, { mat: 'lacquer', at: [r0 + W / 2, H, 0], solid: false, id: 0.47 }); for (const x of [0, W]) k.box(0.5, H + 0.5, 0.5, { mat: 'lacquer', at: [r0 + x, 0, 0], solid: false, id: 0.47 });
  })) });
  // the audience, on cushions, outside the bend: a low bench keeps the racers out of their laps
  for (let i = 0; i < 7; i++) { const a = -14 + i * 13.2, p = polar(cx, cz, 40.6, a, y), yaw = -90 - a; k.box(6.4, 1, 2.6, { mat: 'lacquerDark', at: p, rot: yaw, surf: 'slick' }); for (const s of [-1.6, 1.6]) { const q = polar(cx, cz, 40.8, a + s * 1.35, y + 1); k.box(2, 0.4, 2, { mat: ['noren', 'lacquer', 'gold'][(i * 2 + (s > 0 ? 1 : 0)) % 3], at: q, rot: yaw, round: 0.18, solid: false }); if ((i * 3 + (s > 0 ? 1 : 0)) % 4 !== 1) k.spectator([q[0], q[1] + 0.4, q[2]], yaw); } }
  for (const a of [10, 100, 215]) k.light(polar(cx, cz, 26, a, 20), '#ffb868', { intensity: 1.6, radius: 40 }); k.light([cx, 26, cz], '#ffd9a0', { intensity: 1, radius: 40 });
}
const tip = new Quaternion();
/** A cat who sits and looks at you, tail up beside it: as a door. */
const SITTING: P2[] = [[-7.4, 0.25], [-7.1, 3], [-6.1, 5], [-5.5, 6], [-5.9, 7.6], [-5.6, 11.9], [-2.7, 9.9], [0, 10.2], [2.7, 9.9], [5.6, 11.9], [5.9, 7.6], [5.5, 6], [6.1, 5], [7, 5.4], [7.5, 7], [7.1, 8.6], [7.7, 9.6], [8.5, 8.8], [8.7, 6.6], [8.2, 4.2], [7.4, 2.6], [7.3, 0.25]];
/** A leaping cat, as a hole in a paper wall. */
const CAT: P2[] = [[-2.6, 0.5], [-1.9, 1.3], [-2.3, 2], [-3.4, 2.3], [-4.1, 3.3], [-3.7, 4.2], [-3.4, 3.4], [-2.7, 2.9], [-1.4, 3], [0.6, 2.9], [1, 3.6], [1.1, 4.7], [1.75, 4.05], [2.4, 4.1], [2.9, 4.8], [3.1, 3.7], [3.3, 3], [2.9, 2.3], [2.3, 2], [3.2, 1.3], [4, 0.6], [3.4, 0.2], [2.2, 0.8], [1.2, 1.3], [-0.6, 1.2], [-1.4, 0.4], [-2.1, -0.2]];

// ----------------------------------------------------------------------------------------------------- the paper corridor

/** Lit from behind: somebody is running along on the other side. The garden side is open. */
export function paperCorridor(k: TrackKit, back = false): void {
  const y = Y.hall, x0 = -56, x1 = -152, L = x0 - x1, cx = (x0 + x1) / 2;
  const boards = (line: V3[], w = 7.4) => k.road(line.map((p) => ({ p: [p[0], y + 0.05, p[2]] as V3, w })), { mat: 'hinoki', thick: 0, solid: false, id: 0.61 }), beyond: V3[] = [...CORRIDOR.slice(2), [-140, y, 186], ...CORNER.slice(1), [TOWER, y, 156]];
  if (back) { boards([[-50, y, 186], [POP[1], y, 186]]); boards([[POP[1], y, 182.3], [POP[0], y, 182.3]], 3.7); boards([[POP[0], y, 186], ...beyond]); } /* beside the open half of the hatch */ else boards([[-50, y, 186], CORRIDOR[1], ...beyond]);
  k.wall([x0, 194.5], [-146, 194.5], { mat: 'shadows', h: 12, t: 0.4, y }); k.box(L - 4, 1.2, 1, { mat: 'timber', at: [cx + 2, y + 12, 194.5] });
  for (let x = -62; x > -146; x -= 12) { const mat = x > MAT.x1; for (const [a, b] of mat ? [[y, MAT.y0], [MAT.y1, y + 12]] : [[y, y + 12]]) k.box(0.7, b - a, mat ? 0.3 : 0.9, { mat: 'timber', at: [x, a, mat ? 194.35 : 194.2], solid: false }); /* flat where cats run along the wall */ if (x < -80) k.cyl(0.8, 13, { mat: 'timber', at: [x - 6, y, 176.6], sides: 8 }); }
  k.wall([-70.5, 172.7], [-75.6, 176.4], { mat: 'wall', h: 13, t: 0.9, y }); board(k, [-70.1, 173.2], [-75.2, 176.9], y, 7, 'byobuWave'); k.box(61, 1.4, 0.7, { mat: 'lacquerDark', at: [-119.5, y, 176.8] }); // foot board: nobody rolls off into the moat
  k.blocker(89.4, 0.6, 19.6, { at: [-107.3, 17.4, 185.2] });
  // ceiling and beams are painted from below only: a camera squeezed through them looks down into the corridor as into a doll's house
  const under = (x0: number, x1: number, h: number, mat: string): void => { const f = G.shape(); G.quad(f, [x0, h, 175.4], [x1, h, 175.4], [x1, h, 195], [x0, h, 195], [x0, 175.4, x1, 195]); k.add(f, { mat, solid: false }); };
  under(-152, -62.6, 17.4, 'panel'); for (let x = -66; x > -146; x -= 12) under(x - 0.7, x + 0.7, 17.2, 'timber');
  // the hatch in the floor: cats come up through it, nobody falls down it
  const [a, b, c, d0] = POP, d = back ? (c + d0) / 2 : d0 /* the other half is open, the other way round */; const s = G.shape(); G.quad(s, [a, y, d], [b, y, d], [b, y, c], [a, y, c], [0, 0, b - a, d - c]); k.add(s, { mat: 'boards', surf: { type: 'road', oneWay: true, foot: 'wood' } }); const [f0, f1] = back ? [d, d0] : [c, d]; for (const z of [f0, f1]) k.box(b - a + 1.2, 0.16, 0.6, { mat: 'lacquer', at: [(a + b) / 2, y - 0.04, z], solid: false }); for (const x of [a, b]) k.box(0.6, 0.16, f1 - f0, { mat: 'lacquer', at: [x, y - 0.04, (f0 + f1) / 2], solid: false });
  if (!back) for (let i = 0; i < 6; i++) k.box(0.4, 0.1, d - c, { mat: 'lacquerDark', at: [mix(a, b, (i + 0.5) / 6), y, (c + d) / 2], solid: false });
  for (const x of [-84, -118]) k.light([x, 12, 184], '#ffcf8a', { intensity: 1.2, radius: 30 });
  // boards that say which way, and the guard of the drum tower, on duty
  if (!back) for (const [x, z, yaw] of [[-155.4, 191.8, 150], [-164.2, 188, 118], [-173.4, 176, 96]]) { k.group({ at: [x, y, z], rot: yaw }, () => { k.sign({ at: [0, 3.1, 0.2], size: [8.6, 3.4], icon: 'chevrons', fg: RED, bg: CREAM, border: '#22406b' }); for (const s of [-3.2, 3.2]) k.box(0.4, 4.6, 0.3, { mat: 'lacquer', at: [s, 0, 0], solid: false }); }); }
  k.group({ at: [-172.6, y, 166.4], rot: 70 }, () => { k.box(3.6, 0.5, 2.8, { mat: 'noren', round: 0.2, solid: false }); k.spectator([0, 0.5, 0], 0, { pose: 'sleep', coat: 3 }); k.tube([[2.6, 0, -1.4], [2.2, 9.4, -2.4]], 0.13, { mat: 'timberLight', sides: 5, straight: true, step: 20, solid: false }); k.cone(0.34, 1.6, { mat: 'muzzle', at: [2.2, 9.3, -2.4], sides: 5, solid: false }); k.sign({ at: [-0.6, 4.6, 0], size: [3.4, 2.4], text: 'Zzz', font: 'brush', shape: 'cloud', fg: INK, bg: CREAM }); });
  // round the outside a fence with a little roof up to the paper gallery: whoever runs wide slides along it, whoever falls off the gallery slides down it, and nobody gets lost behind
  const fence = [[-145, y, 194.3] as V3, ...arc(-153, 172, 22.3, 90, 172, 8, y), [-176.4, y, 170] as V3].map((p) => ({ p }));
  k.sweep(fence, [[-0.3, 7.4], [0.3, 7.4], [0.3, 0], [-0.3, 0], [-0.3, 7.4]], { mat: 'panel', smooth: false, step: 2.5 }); k.sweep(fence, [[0.2, 1.5], [0.7, 1.5], [0.7, 0], [0.2, 0], [0.2, 1.5]], { mat: 'lacquer', smooth: false, step: 2.5, solid: false });
  k.sweep(fence, [[-1.8, 9.36], [1.3, 6.9]], { mat: 'tile', uvRot: 90, surf: { type: 'soft', foot: 'tile' }, step: 2 }); k.sweep(fence, [[1.1, 7.25], [1.7, 7.25], [1.7, 6.4], [1.1, 6.4], [1.1, 7.25]], { mat: 'tileDark', smooth: false, step: 2.5 }); k.sweep(fence, [[1.2, 6.5], [-1.8, 9]], { mat: 'eave', step: 4, solid: false });
  k.wall([-44, 205.5], [-178, 205.5], { mat: 'panel', h: 8, t: 1, y }); k.wall([-178, 205.5], [-178, 160], { mat: 'panel', h: 8, t: 1, y }); k.extrude([[-140, -176], [-152, -176], [-152, -164], [-148.4, -170.4]], 1, { mat: 'boards', at: [0, y - 0.5, 0], rot: [-90, 0, 0] });
}

// ----------------------------------------------------------------------------------------------------- the drum tower

/** Three great drums, each on the floor above the last. Whoever falls short lands on a floor and simply runs onto the next drum. */
export function drumTower(k: TrackKit, drums = true): void {
  const X = TOWER, wx = 12, [F2, F3, F4] = LANDINGS, mid = (lo: number, hi: number) => (lo + hi) / 2;
  if (drums) for (const [i, z] of DRUMS.entries()) taiko(k, [X, [Y.hall, Y.two, Y.three][i], z - 8], 8, 40, { rot: 180 });
  for (const [y, z0, z1] of [[Y.two, F3 - 1, F2], [Y.three, F4 - 1, F3]]) k.box(wx * 2 - 1, 1, z1 - z0, { mat: 'boards', at: [X, y - 1, mid(z0, z1)], world: true });
  for (const [y, z] of [[Y.two, F2], [Y.three, F3]]) k.box(17, 0.05, 7.9, { mat: 'hinoki', at: [X, y, z - 4.65], solid: false });
  // behind each drum a scratching wall: whoever does not make it to the next floor runs up it
  for (const [y, z] of drums ? [[Y.hall, F2], [Y.two, F3], [Y.three, F4]] : [[Y.two, F3], [Y.three, F4]] /* the ground floor stays open: a way on for those who end up under the drums */) { k.box(wx * 2, 9, 0.8, { mat: 'sisal', at: [X, y, z - 1], uvRot: 90 }); for (const s of [-1, 1]) k.box(1.4, 9, 1, { mat: 'lacquerDark', at: [X + s * 9.6, y, z - 0.95], solid: false }); k.box(wx * 2 - 1.1, 0.7, 0.8, { mat: 'gold', at: [X, y + 9.39, z - 0.3], solid: false }); }
  if (drums) for (const s of [-1, 1]) for (const [i, y] of [Y.hall, Y.two, Y.three].entries()) for (const dz of [-6.6, 6.6]) k.box(4.5, 1.6, 3.4, { mat: 'timber', at: [X + s * 9.4, y, DRUMS[i] - 8 + dz], rot: s * dz > 0 ? 45 : -45 }); // no gaps beside the round drums
  // outer wall with a window for the ninja road; the garden side is open between posts
  k.wall([X - wx, 176], [X - wx, 60], { mat: 'dragonwall', h: 29, t: 1, y: Y.hall, openings: [{ at: 40, w: 15, y: 13.4, h: 6, frame: 'timber' }, { at: 70, w: 24, y: 19.9, h: 8.8, frame: 'lacquer' }] });
  for (const z of [172, 154, 137, 121, 105.6, 78.6, 62]) k.cyl(1, 33, { mat: 'timber', at: [X + wx, Y.hall, z], sides: 8, solid: z !== 172 }); /* handrail and springboard pass close by the first */ for (const [y, z0, z1] of [[Y.hall, F2, 160], [Y.two, F3, F2], [Y.three, F4, 82]]) { k.box(0.5, 1.5, z1 - z0, { mat: 'lacquer', at: [X + wx, y, mid(z0, z1)] }); k.blocker(0.4, 9, z1 - z0, { at: [X + wx, y, mid(z0, z1)] }); }
  for (const [y, z0, z1] of [[Y.hall + 9, F2, 147], [Y.two + 9, 102.8, 118]]) k.blocker(0.4, 10, z1 - z0, { at: [X + wx, y, mid(z0, z1)] }); // where the drums throw you high (the golden gate is beyond)
  // roof over the first two drums; the third throws you out into the night
  gableRoof(k, { at: [X, 38, 137], w: 34, d: 92, h: 11, over: 1.4, fish: 1.1 }); for (const s of [-1, 1]) k.box(1.4, 5, 92, { mat: 'timber', at: [X + s * wx, 33.6, 137] });
  for (const [y, z] of [[14, 146], [24, 116], [33, 92]]) k.light([X, y, z], '#ffb260', { intensity: 1.6, radius: 32 }); for (const [y, z] of [[24, 140], [32, 108]]) for (const s of [-1, 1]) lantern(k, [X + s * 8, y, z], 1.6, true);
}

/** The keep, a landmark in the inner garden: five storeys, golden fish, somebody's washing. */
export function keep(k: TrackKit): void {
  const cx = -98, cz = 100; stoneBase(k, [cx, -5, cz], 42, 38, 19, 9); let y = 14; const S: [number, number, number, number][] = [[38, 34, 11, 6], [31, 27, 9, 5.4], [24, 21, 8, 5], [17, 15, 8, 7]];
  S.forEach(([w, d, h, r], i) => {
    k.box(w, h * 0.45, d, { mat: 'panel', at: [cx, y, cz], world: true }); k.box(w - 0.4, h * 0.6, d - 0.4, { mat: 'plaster', at: [cx, y + h * 0.42, cz], world: true });
    k.deco(() => { const n = Math.round(w / 7); for (let j = 0; j < n; j++) for (const s of [-1, 1]) { const x = cx + ((j + 0.5) / n - 0.5) * w; k.box(2.4, 2.4, 0.3, { mat: 'lamp', at: [x, y + h * 0.52, cz + (s * d) / 2] }); const m = Math.round(d / 7); if (j < m) k.box(0.3, 2.4, 2.4, { mat: 'lamp', at: [cx + (s * w) / 2, y + h * 0.52, cz + ((j + 0.5) / m - 0.5) * d] }); } });
    y += h; k.group({ at: [cx, y, cz], rot: 90 }, () => castleRoofLite(k, d + 11, w + 11, r, i === S.length - 1, [S[i + 1]?.[1] ?? 0, S[i + 1]?.[0] ?? 0])); y += i === S.length - 1 ? r : r * 0.62;
  });
}

/** A skirt roof that stops where the next storey stands, or the full roof on top. */
function castleRoofLite(k: TrackKit, w: number, d: number, h: number, top: boolean, inner: P2): void {
  const s = G.shape(); slopesInto(s, w, d, top ? 0.02 : inner[0], top ? Math.max(1, d - w * 0.7) : inner[1], h); k.add(s, { mat: 'tile' });
  const e = G.shape(); slopesInto(e, w, d, top ? 0.02 : inner[0], top ? Math.max(1, d - w * 0.7) : inner[1], h, -0.8, true); k.add(e, { mat: 'plaster', solid: false });
  if (top) { k.box(1.6, 1.4, d - w * 0.7 + 1.4, { mat: 'tileDark', at: [0, h - 0.6, 0] }); for (const q of [-1, 1]) goldFish(k, [0, h + 0.6, (q * (d - w * 0.7)) / 2], q > 0 ? 0 : 180, 1.3); }
}
const slopesInto = (s: G.Shape, w0: number, d0: number, w1: number, d1: number, h: number, dy = 0, back = false): void => { slopes(s, w0, d0, w1, d1, h, { sag: 0.45, lift: 0.8, nv: 4, dy, back }); };
