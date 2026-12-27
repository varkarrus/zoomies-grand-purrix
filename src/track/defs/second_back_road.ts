// MIDNIGHT SNACK, part 3: whatever one runs on that is not there in the morning: shelves for stairs, terraces in the hill, a rope round the chimney, a breadboard, and the way behind the Big One.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BEHIND, BIG, BOARD, HEDGE, LADDER, LINK, OUTLET, POST, STOREROOM, TERRACES } from './second_back_plan.ts';
import { hedge } from './second_garden.ts';
import type { Roads } from './second_road.ts';
import { cellarRight, fence, flat, FLUE, HALL, inKitchen, KITCHEN, PANTRY, RAD, RANGE, SACKS, SHAFT, shell, TUNS } from './second_plan.ts';
import { lamp, onWall } from './second_parts.ts';
import { deckAt, tunAt } from './second_cellar.ts';

/** A frame of a sloping road stood upright, so that a wall hung from it is plumb; at a height of its own if one is given. */
const plumb = (f: G.Frame, y = f.pos.y): G.Frame => ({ ...f, pos: f.pos.clone().setY(y), tan: f.tan.clone().setY(0).normalize(), up: f.up.clone().set(0, 1, 0), right: f.right.clone().setY(0).normalize() });

/** Three shelves up to the doors in the grass, each as high as a cat can leap with a run-up, and each with sacking down its middle for whoever could not. What is under them is under the old stairs as well: nobody will notice until morning. */
export function ladder(k: TrackKit, cellar: Road): void {
  const { bare, floor, one, two } = LADDER, F = cellar.frames, right = (s: number): number => (s < 44 ? Math.max(11, cellarRight(s)) + 0.5 : s < TUNS.deck[1] ? 11.6 : cellarRight(s) + 3.5);
  const slab = (from: number, to: number, y: number, mat: string): void => { k.add(G.sweep(F.filter((f) => f.s >= from && f.s <= to).map((f) => plumb(f, y)), (f) => [[-14.6, 0], [right(f.s), 0]], { smooth: true }), { mat }); };
  slab(one.at - 0.6, bare[1] + 6, floor, 'flags'); slab(two.at - 0.6, one.at, one.y, 'shelf'); slab(bare[0] - 0.4, two.at, two.y, 'shelf');
  // the walls under the old floor
  for (const [side, from, to] of [[-1, 0, bare[1]], [1, 0, 44]] as const) k.add(G.sweep(F.filter((f) => f.s >= from && f.s <= to).map((f) => plumb(f)), (f) => { const x = side < 0 ? -11 : right(f.s) - 0.5, d = Math.min(-0.5, -24.6 - f.pos.y); return side < 0 ? [[x - 4.6, 0.1], [x, 0.1], [x, d]] : [[x, d], [x, 0.1], [x + 4.6, 0.1]]; }, { smooth: true }), { mat: 'stone', surf: 'slick' });
  // the fronts of the shelves: crates, and at the top sacks
  const face = (s: number, y0: number, y1: number, mat: string): void => { const f = cellar.at(s), g = cellar.at(s + 1), yaw = Math.atan2(f.pos.x - g.pos.x, f.pos.z - g.pos.z) / RAD; k.group({ at: [f.pos.x, y0, f.pos.z], rot: yaw }, () => { k.box(23.4, y1 - y0 + 0.05, 1, { mat, at: [0, 0, 0.5], top: 'shelf' }); k.deco(() => { k.box(23.2, 0.5, 0.5, flat('#ffe9b0', [0, y1 - y0 - 0.38, -0.2])); if (mat !== 'sack') for (const x of [-7.7, 0, 7.7]) k.box(0.7, y1 - y0 - 0.5, 0.3, { mat: 'oak', at: [x, 0, -0.1] }); }); if (mat !== 'sack') k.box(11, y1 - y0 - 0.4, 0.5, { mat: 'sack', at: [0, 0, -0.18] }); }); };
  face(one.at, floor, one.y, 'crate'); face(two.at, one.y, two.y, 'crate'); face(bare[0], two.y, cellar.at(bare[0]).pos.y, 'sack');
  // under the loading deck
  const under = (s: number, y0: number, h: number, w: number, off: number): void => { const f = cellar.at(s); k.box(w, h, 1, { mat: 'crate', at: [f.pos.x + f.right.x * off, y0, f.pos.z + f.right.z * off], rot: Math.atan2(f.tan.x, f.tan.z) / RAD, surf: 'slick' }); };
  under(TUNS.deck[1] + 0.4, floor, deckAt(cellar, TUNS.deck[1])[1] - floor - 0.1, 10.4, 16.2); under(44.3, one.y - 1, deckAt(cellar, 44)[1] - one.y + 0.9, 10, 16);
  { const f = cellar.at(TUNS.deck[1] - 3.4), h = deckAt(cellar, TUNS.deck[1])[1] - floor - 0.3; k.box(2.6, h, 7, { mat: 'crate', at: [f.pos.x + f.right.x * 12.2, floor, f.pos.z + f.right.z * 12.2], rot: Math.atan2(f.tan.x, f.tan.z) / RAD, surf: 'slick' }); }
  // sacking over the end of the first tun: whoever misses the cork runs into it, and goes up all the same
  { const f = cellar.at(TUNS.s[2]), [x, y, z] = tunAt(cellar, 2, 1.06); k.group({ at: [x, floor, z], rot: Math.atan2(f.tan.x, f.tan.z) / RAD }, () => { k.box(7.6, y - floor - 0.04, 0.8, { mat: 'sack' }); k.sign({ at: [0, 6.7, 0.46], size: [5, 2], text: 'USE THE CORK', font: 'display', fg: '#6a4428' }); }); }
  k.add(G.sweep([...F.filter((f) => f.s >= 44 && f.s < TUNS.deck[1]), cellar.at(TUNS.deck[1] + 0.4)].map((f) => plumb(f)), (f) => [[11.24, -24.6 - f.pos.y], [11.24, deckAt(cellar, f.s)[1] - 11 - f.pos.y]], { smooth: true }), { mat: 'oak', surf: 'slick' });
}

/** Terraces: as if somebody had cut the hill into steps for somebody much larger, and put a doormat on each. */
export function terraces(k: TrackKit, meadow: Road): void {
  const L = meadow.length; for (const { d, end, y, right } of TERRACES) {
    const F = meadow.frames.filter((f) => f.s >= L - end && f.s <= L - d).map((f) => plumb(f, y));
    k.add(G.sweep(F, () => [[-right, -10], [-right, -0.06], [15.6, -0.06], [15.6, -10]], { caps: true }), { mat: 'stone' }); k.add(G.sweep(F, () => [[-Math.min(right, 9.4), 0], [9.4, 0]], { smooth: true }), { mat: 'mown' }); for (const s of [-1, 1]) if (s > 0 || right > 9.4) k.add(G.sweep(F, () => (s > 0 ? [[9.4, 0], [15.6, 0]] : [[-right, 0], [-9.4, 0]]), { smooth: true }), { mat: 'turf', surf: 'road' });
    const e = F[F.length - 1], yaw = Math.atan2(e.tan.x, e.tan.z) / RAD; k.deco(() => k.group({ at: [e.pos.x, y, e.pos.z], rot: yaw }, () => k.box(15.7 + right, 0.7, 0.9, { mat: 'pale', at: [(right - 15.6) / 2, -0.66, 0] })));
    // a doormat hung over the wall, for whoever leaps too late: there is always a way up with claws
    k.group({ at: [e.pos.x, y, e.pos.z], rot: yaw }, () => { k.box(17, 9, 0.7, { mat: 'sack', at: [0, -8.9, 0.62] }); k.sign({ at: [0, -2.5, 0.99], size: [9, 2.2], text: 'WIPE ALL FOUR', font: 'display', fg: '#6a4428' }); });
  }
}

/** Up to the chimney, and up the chimney. It is wrapped in rope from top to bottom: somebody has always wanted one that size. */
export function chimney(k: TrackKit): void {
  k.road(LINK.map((p) => ({ p, w: 9 })), { mat: 'mown', side: 'soil', thick: 3 });
  const { x, z, r, y1 } = FLUE, { yaw, face, w, y0, top } = POST, a = yaw * RAD, at = (u: number, off = 0, y = 0): V3 => [x - Math.sin(a) * u - Math.cos(a) * off, y, z - Math.cos(a) * u + Math.sin(a) * off];
  k.cyl(r + 1.95, y1 - 2.2 - y0, { mat: 'sack', at: [x, y0, z], open: true, sides: 28 }); k.box(w, top - y0, 3, { mat: 'sack', at: at(face - 1.5, 0, y0), rot: yaw, top: 'stone' });
  // paw marks lead up it, there is a pale edge to aim at with a lantern at either end, and a toy hangs from it, as there should
  k.deco(() => { k.group({ at: at(face, 0, top - 0.9), rot: yaw + 180 }, () => k.box(w + 0.1, 0.95, 0.24, { mat: 'pale', at: [0, 0, 0] })); for (const s of [-1, 1]) { const [px, , pz] = at(face - 1.4, s * (w / 2 - 0.8)); k.cyl(0.3, 1.2, flat('#5f3620', [px, top, pz], { sides: 6 })); k.ball(0.75, { mat: 'glow', tint: '#ffd98a', at: [px, top + 1.7, pz], seg: 8 }); } });
  { const [lx, , lz] = at(face + 2.5); k.light([lx, top + 1, lz], '#ffc46a', { intensity: 1, radius: 24 }); }
  for (let i = 0; i < 5; i++) k.sign({ at: at(face + 0.08, i % 2 ? 1.7 : -1.7, 81.6 + i * 2.5), rot: yaw + 180, size: [2.7, 2.7], icon: 'paw', fg: '#fff3d8' });
  const arm = at(face - 1.5, w / 2 + 3.4, top - 0.4), root = at(face - 1.5, w / 2 - 0.4, top - 0.4); k.deco(() => k.tube([root, arm], 0.24, { mat: 'oak', sides: 6, straight: true }));
  k.mover('toy', { solid: false, motion: (t, p, q) => { p.set(...arm); q.set(0.16 * Math.sin(t * 1.7), 0, 0.12 * Math.sin(t * 1.3), 1).normalize(); }, build: () => k.deco(() => { k.cyl(0.07, 5, flat('#fff3d8', [0, -5, 0], { sides: 4 })); k.ball(1.5, { ...flat('#ff6a9a', [0, -6.2, 0]), seg: 12 }); for (const y of [-0.7, 0.7]) k.torus(1.3, 0.16, { ...flat('#ffd23a', [0, -6.2 + y, 0]), seg: 14, sides: 4 }); }) });
  fence(k, [[51.6, 66, -67.5], [66, 66, -57], [77, 66, -44], [77, 66, -37]], 48); fence(k, [[40.4, 66, -37], [51, 66, -26], [62.5, 66, -22], [66, 66, -24]], 48);
  // the back corners of the range are bricked up aslant: behind the pots one would be stuck
  for (const [x0, z0, x1, z1] of [[-24.4, 158, -14.6, 149.4], [24.4, 156, 13.4, 147.4]]) { const a = inKitchen([x0, RANGE.top, z0]), b = inKitchen([x1, RANGE.top, z1]), c = inKitchen([x1 * 1.12, RANGE.top, z1 - 5]); k.wall([a[0], a[2]], [b[0], b[2]], { mat: 'brick', h: 7, y: a[1], t: 1.4, surf: 'slick' }); k.wall([b[0], b[2]], [c[0], c[2]], { mat: 'brick', h: 7, y: a[1], t: 1.4, surf: 'slick' }); }
}

/** What only those who come this way can look past or run round: the seam between kitchen and honey shelf, the one between pantry and hall, and the end of the hedge before the pond. */
export function patches(k: TrackKit, r: Roads): void {
  hedge(k, HEDGE, 6.4, 1.7); fence(k, HEDGE, 34, 1.4);
  const e = r.honey.at(r.honey.length), y = 26.6, a = inKitchen([-11.4, 0, -4.8]), b: V3 = [e.pos.x + e.right.x * 13, y, e.pos.z + e.right.z * 13], c = inKitchen([-4, 0, -4.8]), d: V3 = [e.pos.x + e.right.x * 4, y, e.pos.z + e.right.z * 4];
  k.wall([a[0], a[2]], [b[0], b[2]], { mat: 'plaster', h: 22, y, t: 0.8, surf: 'slick' }); const f = e.pos.y - 0.06, both = (q: [V3, V3, V3, V3], o: { mat: string; only?: 'visual' }): void => { k.quad(...q, o); k.quad(q[3], q[2], q[1], q[0], { ...o, only: 'visual' }); };
  const in1 = r.honey.at(r.honey.length - 7).pos, by = [in1.x - e.pos.x, in1.z - e.pos.z]; const a2 = inKitchen([-11.4, 0, -3.9]), c2 = inKitchen([1, 0, -3.9]); both([[a2[0], f, a2[2]], [c2[0], f, c2[2]], [d[0] + by[0], f, d[2] + by[1]], [b[0] + by[0], f, b[2] + by[1]]], { mat: 'shelf' }); both([[a[0], 43.6, a[2]], [c[0], 43.8, c[2]], [d[0], 43.8, d[2]], [b[0], 39.2, b[2]]], { mat: 'plaster', only: 'visual' });
  for (const s of [-1, 1]) k.box(10.4, 8, 1, { mat: 'plaster', at: [-110 + s * 16, 35.4, SACKS.z + 0.4], solid: false });
  // over the sacks one comes from a square opening into a round vault: what is between the two
  k.extrude([[-16, 28], ...Array.from({ length: 9 }, (_, i): [number, number] => { const q = Math.PI * (1 - i / 8); return [Math.cos(q) * 14.6, 28.7 + Math.sin(q) * 5.9]; }), [16, 28], [16, 40], [-16, 40]], 0.4, { mat: 'plaster', at: [-110, 0, SACKS.z - 1], only: 'visual' });
  const H = r.hall.length, on = (road: Road, s: number): V3 => { const p = road.at(s).pos; return [p.x, p.y, p.z]; }; shell(k, [on(r.hall, H - 5), on(r.hall, H - 2), on(r.pantry, 0.4), on(r.pantry, 3)], { half: 11.45, h: 7.2, vault: 10.6, floor: null, step: 1 });
}

/** A breadboard against the step between kitchen and honey shelf. */
export function breadboard(k: TrackKit): void {
  const l = BOARD.z0 - BOARD.z1; k.group({ at: KITCHEN.at, rot: KITCHEN.yaw }, () => k.wedge(23, BOARD.h, l, { mat: 'shelf', at: [0, 0.02, (BOARD.z0 + BOARD.z1) / 2], rot: 180 }));
}

/** The wall the Big One leans on, the flour store and the passage to the hall. */
export function behind(k: TrackKit): void {
  const pantry = k.curve(PANTRY.map((p) => ({ p }))), hall = k.curve(HALL.map((p) => ({ p }))), road = k.curve(BEHIND.map((p) => ({ p }))), m = onWall(pantry, BIG.s, 'L', 11.4, -1), n = 30, r = BIG.r - 0.35;
  // a round hole, worn flat where one runs
  const hole: [number, number][] = [[-6.4, 0.3], [6.4, 0.3], ...Array.from({ length: n }, (_, i): [number, number] => { const a = (i / n) * 2 * Math.PI; return [Math.sin(a) * r, 1 + BIG.r - Math.cos(a) * r]; }).filter(([, h]) => h > 5.3)];
  k.extrude([[-11, 0], [11, 0], [11, 22], [-11, 22]], 1.4, { mat: 'plaster', at: m.at, rot: m.rot, surf: 'slick', holes: [hole] }); k.group({ at: m.at, rot: m.rot }, () => k.deco(() => k.torus(r + 0.5, 0.5, { mat: 'oak', at: [0, 1 + BIG.r, 0.9], rot: [90, 0, 0], arc: 262, seg: 30, sides: 6 })));
  // the passage; the store beside it: walls between its corners, a ceiling of planks
  const { corners, open, y, top } = STOREROOM, pass = shell(k, BEHIND.slice(3, 8), { half: 7, h: 8, vault: 1.2, floor: 'boards', wall: 'plaster', ceil: 'boards', gaps: [['R', ...open], ['L', -1, 6]] }), edge = (s: number, off: number): [number, number] => { const f = pass.at(s); return [f.pos.x + f.right.x * off, f.pos.z + f.right.z * off]; }, C = [...corners, edge(open[0], 7), edge(open[1], 7)], wall = (a: [number, number], b: [number, number], y0 = 2): void => { k.wall(a, b, { mat: 'plaster', h: top - y0, y: y0, t: 1, surf: 'slick' }); };
  wall(C[1], C[2]); wall(C[2], C[3]); wall(C[3], C[4], 11.8); wall(C[4], C[0]);
  k.add(G.sweep(pass.frames.filter((f) => f.s >= open[0] - 2 && f.s <= open[1]).map((f) => plumb(f)), () => [[7.2, -3], [7.2, -0.04], [7.45, -0.04], [7.45, -3]], { smooth: false }), { mat: 'boards', only: 'visual' }); // the passage comes down to the floor of the store only half way along
  const plan = C.map(([a, b]): [number, number] => [a, -b]).reverse(); k.extrude(plan, 0.6, { mat: 'flour', surf: 'rough', at: [0, y - 0.62, 0], rot: [-90, 0, 0] }); k.extrude(plan, 0.6, { mat: 'boards', at: [0, top, 0], rot: [-90, 0, 0] });
  k.group({ at: SHAFT.at, rot: SHAFT.yaw }, () => { for (const s of [-1, 1]) k.box(8.6, 6, 2.4, { mat: 'boards', uvRot: 90, at: [s * (SHAFT.half + 5), 11.4, -SHAFT.deep / 2 - 0.55], surf: 'slick' }); });
  // from the hole to the passage: a ramp, two walls and a lid
  const b0 = pass.at(0), yaw = Math.atan2(b0.tan.x, b0.tan.z) / RAD, side = (s: number, b: [number, number]): void => { const { at } = onWall(pantry, s, 'L', 11.6); k.wall([at[0], at[2]], b, { mat: 'plaster', h: 19, y: 3, t: 1, surf: 'slick' }); };
  k.road(BEHIND.slice(1, 4).map((p, i) => ({ p: i ? p : [-74.4, 7.5, -34.8] as V3, w: 6.6 })), { mat: 'flour', surf: 'road', side: 'oak', thick: 5 }); side(BIG.door[0], edge(6.4, -7)); /* slanting: whoever comes round too wide slides along it */ side(BIG.door[1], edge(0, 7)); for (const [from, to, off] of [[5.8, 10.4, -7.4], [open[1], open[1] + 4.6, 7.4]]) k.wall(edge(from, off), edge(to, off), { mat: 'plaster', h: 14, y: 1, t: 0.7, surf: 'slick' }); /* the shell only begins at its next ring */ k.box(17, 9, 1, { mat: 'plaster', at: [b0.pos.x, b0.pos.y + 8, b0.pos.z], rot: yaw, surf: 'slick' }); k.box(27, 0.6, 18, { mat: 'boards', at: [-66.4, 21.6, -28.4], rot: 34 });
  // its mouth in the hall: wide on the side one leaves it by
  const e = pass.at(pass.length), L: V3 = [e.pos.x - e.right.x * 7, 3.02, e.pos.z - e.right.z * 7], R: V3 = [e.pos.x + e.right.x * 7, 3.02, e.pos.z + e.right.z * 7], h0 = onWall(hall, OUTLET[0] - 2.6, 'L', 11.3).at, h1 = onWall(hall, OUTLET[1] + 2.6, 'L', 11.3).at;
  k.quad(L, R, [h0[0], 3.02, h0[2]], [h1[0], 3.02, h1[2]], { mat: 'boards' }); k.quad([h1[0], 10.2, h1[2]], [h0[0], 10.2, h0[2]], [R[0], 10.4, R[2]], [L[0], 10.4, L[2]], { mat: 'boards' });
  k.wall([h0[0], h0[2]], [h1[0], h1[2]], { mat: 'plaster', h: 3.4, y: 9.9, t: 0.3, only: 'visual' }); k.wall([R[0], R[2]], [h0[0], h0[2]], { mat: 'plaster', h: 8, y: 2.6, t: 1, surf: 'slick' }); k.wall([L[0], L[2]], [h1[0], h1[2]], { mat: 'plaster', h: 8, y: 2.6, t: 1, surf: 'slick' });
  for (const s of [34, 62]) { const f = road.at(s).pos; lamp(k, [f.x, s > 40 ? 11 : 17.6, f.z], s > 40 ? 1.2 : 4, { r: 1.1, light: 20 }); }
}
