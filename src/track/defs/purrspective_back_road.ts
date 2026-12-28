// The roads of VANISHING POINT: those of Purrspective turned round, and the new ones: the staircase of lines, the ledge over the cliff, the page in the margin.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { rotQuat } from '../kit.ts';
import type { TrackKit } from '../kit.ts';
import { catFlap, hub, ribbon, risingBlocks } from './purrspective_east.ts';
import { facade, highHedge, tower, tree } from './purrspective_house.ts';
import { ceilingGarden, cityGate, fence, grandStair, wallTown } from './purrspective_paper.ts';
import { frames, guard, leaf, lift, PAD, target, turnRound, way } from './purrspective_parts.ts';
import { last, pieces, spotAt, stance, under } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import { paper } from './purrspective_plan.ts';
import { TURN } from './purrspective_back_plan.ts';
import type { Back } from './purrspective_back_plan.ts';
import type { Cushion } from './purrspective_west.ts';
import { avenue, cushions, DEEP, drops, endlessStair, pilgrims, turningTower, westHouse, yarn, yawn } from './purrspective_west.ts';

/** Gravity toward a point as far away as another planet: the same direction everywhere in the box, but a cat turns over at once, and outside the box down is down again. */
const FAR = 9000, toward = (x: number, y: number, z: number): { at: V3; out: true } => ({ at: [x, y, z], out: true });

/** How fast the water carries a cat along, from the blocks down to the tower: gently, or nobody would stay dry. */
const STREAM = -6;

export function roads(k: TrackKit, B: Back): void {
  turnRound(true); try { old(k, B); } finally { turnRound(false); }
  terrace(k, B); stairs(k, B); cliff(k, B); ramp(k, B); doubt(k, B); margin(k, B);
}

/** The cushions of the front, turned round as well: each tosses a cat on in the direction of this race. The leap from the tower to the avenue goes out of a bend, so there is one on either side of it, too. */
function nets(L: Back['L']): Cushion[] {
  const [, second, third] = L.flights, over = (f: Spot[], ...P: V3[]): V3[] => P.map(([d, right, h]) => spotAt(f, d, right, h).at), low = -38;
  return [
    { c: [-98.5, -35, -49.5], r: [10, 6.8], mat: 'lilac', ears: [-1, -0.2], from: [-111, -35, -56], to: [-88, -31.4, -43.2], path: [[-101.5, -29.5, -42.5], [-104, -23.5, -32.5], [-109.5, -20.2, -23.5], ...over(second, [32, -1, 6], [26, 0, 3.8], [20.5, 0, 1])], secs: 1.7 },
    { c: [-104, -37, -11.4], r: [7, 7], mat: 'rose', ears: [1.7, 2.6], from: [-111, -37, -19.5], to: [-95, -31.5, -6], path: [[-99, -28.5, -12.6], [-89.5, -23.6, -12], [-80.5, -22, -8.5], ...over(third, [32, 0, 6], [26, 0, 3.8], [20.5, 0, 1])], secs: 1.7 },
    { c: [-44, low, -117.1], r: [8, 5.4], mat: 'rose', ears: [1.9, -1.9], from: [-53, low, -124], to: [-36, -34.8, -110.5], path: [[-44, -30.5, -117.5], [-44, -26.8, -113.5], [-44.6, -28, -107.5], [-46.4, -31.9, -101.5]], secs: 1.1 },
    { c: [-62, low, -106.5], r: [8, 11], mat: 'mint', ears: [1.9, -1.9], from: [-71, low, -121], to: [-53, -34.8, -90], path: [[-61.5, -30.5, -107], [-59, -23.6, -103.5], [-53.8, -23.4, -98], [-50, -27.4, -92.5], [-51.6, -31.9, -86.5]] },
    { c: [-26.5, low, -110], r: [8.5, 11], mat: 'lilac', ears: [1.3, -1.3], from: [-35.5, low, -124], to: [-15, -34.8, -94], path: [[-28, -30.5, -110], [-31, -23.6, -107.5], [-38.5, -23.4, -102.5], [-45, -27.4, -96.5], [-48.8, -31.9, -91]] },
    { c: [-44, low, -169], r: [8, 4.6], mat: 'sand', ears: [1.3, -1.3], from: [-53, low, -177], to: [-35, -34.8, -163], path: [[-44.4, -31, -170], [-45.4, -27.4, -168.6], [-47, -28.6, -164.6], [-49.4, -31.9, -160]], secs: 1.1 },
    { c: [-73, low, -140], r: [5, 9], mat: 'mint', ears: [1.3, 2.3], from: [-80, low, -153], to: [-67, -34.8, -127], path: [[-72.6, -31, -141], [-70, -27.4, -140.4], [-65, -28.6, -138.6], [-59.8, -31.9, -136]], secs: 1.1 },
    { c: [-4, low, -167.7], r: [12.5, 9], mat: 'lilac', ears: [1.8, 2.6], from: [-19, low, -176], to: [10, -34.8, -156], path: [[0, -31, -166], [6, -25, -159], [6.6, -23.6, -151], [2, -26, -146], [-5.4, -31.8, -144.4]] },
  ];
}

/** Whatever is as it was, only the other way round. */
function old(k: TrackKit, B: Back): void {
  const L = B.L;
  way(k, pieces(L.start.spots, 96)[0]); grandStair(k, L); wallTown(k, L, (x, t) => x < -13 && t < 180); fence(k, [[-7.9, 191.5], [-9.6, 186], [-9, 180.5], [-6.6, 173.5]], { guard: 6 }); // whoever takes the last bend on the wall too wide is led onto the stair
  k.prop('ceiling', () => { ceilingGarden(k, L, { hatch: false, edge: false, joins: [B.fold], free: (x, t) => x < -5 && t > 300 }); cityGate(k); }, { shadow: false }); k.place('ceiling', { at: [0, 0, 0] });
  for (const q of [-1, 1] as const) guard(k, L.start.spots.filter((x) => x.flat![1] > 97 && x.flat![1] < (q > 0 ? 172 : 158)), q, 6); // one comes down into this dip at full speed. On the outside it begins at the end of the fence: any earlier, and the two of them make a pocket
  westHouse(k, L); endlessStair(k, L); yawn(k, false); cushions(k, L, nets(L)); pilgrims(k, L); yarn(k, L); avenue(k, L); turningTower(k, L);
  // this way round the river comes from the blocks, and the fall falls: with whoever runs there
  way(k, L.pool, { mat: 'pool', edge: 'lip', flow: STREAM }); way(k, L.fall, { mat: 'fall', edge: 'lip', joins: [L.lower], flow: STREAM });
  way(k, L.river, { mat: 'river', edge: 'lip', joins: [L.lower, lift(B.ledge, -0.07)], flow: STREAM }); drops(k, -1);
  way(k, lift(L.lower, 0.07).map((x) => ({ ...x, w: x.w * (1 - 0.5 * Math.max(0, 1 - (x.s - L.lower[0].s) / 9) ** 2) })), { edge: 'lip', joins: [L.fall, L.river], hue: 'sky' });
  guard(k, L.blocks, 1, 5.6); guard(k, L.blocks.filter((x) => x.s < 64), 1, 13); guard(k, L.river.filter((x) => x.s > L.river[0].s + 6), 1, 18); guard(k, L.hub, -1, 7); guard(k, L.blocks.filter((x) => x.s > 40), -1, 7); guard(k, L.quay, 1, 8); guard(k, L.quay, -1, 8); // no leap from the blocks across to the waterfall
  risingBlocks(k, L); hub(k, L); ribbon(k, L, false); for (const face of [lift(L.ribbon, 0.5), under(lift(L.ribbon, 0.5), 1)]) for (const q of [-1, 1] as const) guard(k, face, q, 4.6); // one comes off a straight with a boost pad: faster than the front ever does
  for (const q of [-1, 1] as const) guard(k, lift(L.ribbon, 0.5).filter((x) => x.p[0] > 52 && x.p[1] > 29), q, 9); // from the highest bend one could leap across to the blocks
  catFlap(k, { ...L, brink: B.span }); way(k, L.bridge, { both: true, edge: 'lip', hue: ['rose', 'sky'] });
}

/** The roof of the palace, without the houses: this time the way out is at the back. */
function terrace(k: TrackKit, B: Back): void {
  leaf(k, paper, -76, 100, -24, 24, { mat: 'sand', th: 3 }); way(k, B.apron, { joins: [B.stair] });
  k.group({ at: [0, -60, 12] }, () => { k.box(45, 57.2, 173, { mat: 'sandW' }); k.box(47, 1.6, 175, { mat: 'milkW', at: [0, 49, 0] }); for (const q of [-1, 1]) k.group({ at: [q * 22.5, 0, 0], rot: q * 90 }, () => facade(k, 160, 47, 17, 3, 3.2, 6.5, 26)); });
  for (const q of [-1, 1]) fence(k, [[q * 23.5, -75], [q * 23.5, 98]], { balls: 9, guard: q < 0 ? 5 : 6 });
  fence(k, [[-23, -75.5], [23, -75.5]], { balls: 6, guard: 8.5 }); k.group({ at: [-14, 0, -74.2] }, () => highHedge(k, 18, 4.6, 'leafMint'));
}

/** A road in materials of its own, for those that come and go; uv.y = the distance along it. `rise` = over so many units its lips grow out of the ground: where a road begins in the middle of a wider one, their ends are posts otherwise. */
function painted(k: TrackKit, S: Spot[], mat: string, lip: string, body: string, rise = 0): void {
  const F = frames(S), along = (s: G.Shape): G.Shape => { for (let i = 1; i < s.uv.length; i += 2) s.uv[i] += S[0].s; return s; };
  k.add(along(G.sweep(F, (f) => [-1, -0.33, 0.33, 1].map((x): [number, number] => [x * f.w, 0]), { smooth: true })), { mat }); k.add(along(G.sweep(F, (f) => [[f.w - 0.2, -0.06], [f.w - 0.2, -0.8], [0.2 - f.w, -0.8], [0.2 - f.w, -0.06]], { caps: true })), { mat: body });
  for (const q of [-1, 1]) k.add(along(G.sweep(F, (f) => { const x = q * f.w, h = f.s < rise ? 0.05 + (1.05 * f.s) / rise : 1.1, r: [number, number][] = [[x - q * 0.6, 0], [x - q * 0.6, h], [x + q * 0.05, h], [x + q * 0.05, -0.4]]; return q > 0 ? r : r.reverse(); }, { caps: true })), { mat: lip });
}

/** Up through the flap: the stair for the left lane, and beside it the trampoline. */
function stairs(k: TrackKit, B: Back): void {
  painted(k, B.stair, 'step', 'stepLip', 'stepBody', 12); // not sticky: paws must let go of it, or they would take its idea of down along beyond the bridge
  k.cyl(4.6, 0.16, { mat: 'milk', at: [B.pad[0], 0, B.pad[2]], sides: 32 }); k.bouncePad(B.pad, { r: 3, power: 39 }); k.zone('cannon', [B.pad[0], 1.7, B.pad[2]], [5.6, 3, 5.6], { path: B.toss, power: 1.9 });
  // whoever comes off the stair is under it, and there is no way out: a cushion as wide as the terrace throws them through the left half of the flap
  for (const [c, size] of [[[0, 2.6, -71], [46, 5.4, 13]], [[0, 1.7, -58], [46, 3.6, 13]]] as [V3, V3][]) k.zone('cannon', c, size, { path: [[-1, 6.5, -68], [3.2, 12, -72.5], [5.6, 14.6, -77.5], [9.6, 16.8, -90]], power: 1.8 });
  // beyond the door up is down. Three boxes under the bridge, no wider than the bridge is: whoever misses it falls, and does not hang about in the sky
  const roof = B.span; for (const q of [-1, 1] as const) { guard(k, under(roof, 1), q, 14); guard(k, under(lift(B.L.ribbon, 0.5), 1).filter((x) => x.s > last(B.L.ribbon).s - 42), q, 12); guard(k, roof.filter((x) => x.s < last(roof).s - 14), q, 6); } // from up there one could leap down to the hub
  for (const [d, len, top] of [[10, 22, 18.4], [29, 18, 20.4], [46, 18, 23.8]] as const) { const at = spotAt(roof, last(roof).s - roof[0].s - d).at; k.zone('gravity', [at[0], (top + 1) / 2, at[2]], [21, top - 1, len], { ...toward(0, -FAR, 0), rot: B.L.outYaw }); }
}

/** A road that hangs on a cliff like a picture, runs over its left edge and down it. The water beside it takes the short way. */
function cliff(k: TrackKit, B: Back): void {
  way(k, B.ledge, { edge: 'lip', joins: [B.L.river, B.L.fall], hue: 'mint' }); way(k, B.dive, { edge: 'lip', hue: 'mint' }); way(k, B.strand, { edge: 'lip', hue: 'gold', thick: 2, body: 'sandW' });
  // nobody crosses the cliff from the water to the road
  guard(k, B.ledge.filter((x) => x.s > 27), -1, 12); guard(k, B.dive, -1, 6); guard(k, B.L.fall, -1, 6); guard(k, B.L.pool, -1, 6); guard(k, B.L.pool, 1, 14); guard(k, B.L.fall.filter((x) => x.s < B.L.fall[0].s + 14), 1, 12); guard(k, B.L.lower.filter((x) => x.s > B.L.lower[0].s + 10), -1, 6);
  const f = -204.5; for (const [x, w, h, d, m] of [[-62, 76, 96, 16, 'skyb'], [-13, 30, 100, 14, 'lilac'], [-109, 18, 82, 18, 'lilac'], [-127, 18, 58, 14, 'skyb']] as const) k.box(w, h, d, { mat: `${m}W`, top: m, at: [x, DEEP, f - d / 2 + (m === 'skyb' ? 0 : -7.5)] });
  k.group({ at: [-48, 32, f - 8] }, () => tree(k, 11, 'leafMint')); k.group({ at: [-80, 32, f - 8] }, () => tree(k, 8, 'leafRose')); k.group({ at: [-109, 18, f - 16] }, () => tower(k, 4, 20, 'peach', { trim: 'rose', windows: 3 }));
  const len = last(B.strand).s - B.strand[0].s; for (let i = 0; i < 4; i++) { const g = spotAt(B.strand, len * (i + 0.5) / 4); k.group({ at: [g.at[0], DEEP, g.at[2]] }, () => k.cyl(2.6, g.at[1] - DEEP - 1.5, { mat: 'sandW', r2: 2.2, sides: 16, solid: false })); }
}

/** Up onto the long roof on the wall, for those who come straight over the ceiling. */
function ramp(k: TrackKit, B: Back): void { way(k, B.ramp, { mat: 'stairs', edge: 'line', hue: 'lilac', thick: 0.4 }); }

/** On the target that used to be for landing stands a trampoline now, and above it the ceiling is waiting. */
function doubt(k: TrackKit, B: Back): void {
  const [x, y, z] = B.doubt, c = B.catcher; k.bouncePad([x, y + 0.16, z], { r: 3, power: 33 }); way(k, c, { edge: ['lip', 'lip'], joins: [B.L.start.spots], hue: 'rose' });
  k.zone('gravity', [-54, -3.5, -24], [40, 41, 48], { ...toward(0, -FAR, 0), power: 1.3 }); const t = spotAt(c, 14); target(k, t.at, t.rot, 3);
}

/** What was left is now down: from the ceiling onto the page that stands in the margin, over it, and off its foot onto the terrace. */
function margin(k: TrackKit, B: Back): void {
  const home = B.L.start.spots; way(k, B.fold, { joins: [home], edge: 'lip', hue: 'gold' }); way(k, B.plate, { edge: ['line', 'lip'], hue: 'gold' });
  const end = last(B.page).s; painted(k, B.page, 'pageWay', 'pageLip', 'pageLip'); painted(k, B.margin.map((x) => ({ ...x, s: x.s + end })), 'pageWay', 'pageLip', 'pageLip'); for (const q of [-1, 1] as const) { guard(k, B.page, q, 9); guard(k, B.margin, q, 6.5); }
  const e = last(B.plate); k.group({ at: spotAt(B.plate, 14).at, rot: stance(e.up, paper.ahead(e.flat![1], 180)) }, () => k.boostPad([0, 0.05, 0], 0, { w: 5, l: 5, ...PAD }));
  // until then the way to the fold is shut by a hoarding along the edge of the road. It sinks into the ceiling, and a signpost comes out of it
  const post = (id: string, x: number, t: number, yaw: number, y: (open: number) => number, build: () => void): void => {
    const o = new Vector3(...paper.on(x, t, 0)), up = new Vector3(...paper.up(t)), turn = rotQuat(stance(paper.up(t), paper.ahead(t, yaw)));
    k.mover(id, { motion: (_t, p, q, c) => { const u = Math.min(1, Math.max(0, (c.finalT - TURN.to) / 3)); p.copy(o).addScaledVector(up, y(u * u * (3 - 2 * u))); q.copy(turn); }, build });
  };
  post('hoarding', -16, 355.7, 45, (u) => -4.6 * u, () => { k.box(17, 3.2, 0.5, { mat: 'milkW' }); k.box(17.2, 0.5, 0.7, { mat: 'lip', at: [0, 3.2, 0] }); for (const x of [-6, 0, 6]) k.box(0.5, 1, 0.5, { mat: 'milkW', at: [x, -1, 0] }); k.sign({ at: [0, 2.15, 0.31], size: [14, 1.5], fg: '#1b2f86', text: 'MARGIN CLOSED', font: 'display' }); k.sign({ at: [0, 0.85, 0.31], size: [10, 0.8], fg: '#1b2f86', text: 'still being drawn', font: 'hand' }); });
  post('signpost', -7.6, 347.6, -38, (u) => 5.2 * u - 5.2, () => { k.cyl(0.2, 5, { mat: 'milkW', sides: 10 }); k.box(6.4, 2.2, 0.3, { mat: 'milkW', at: [0, 3, 0] }); k.sign({ at: [0, 4.4, 0.2], size: [5.8, 1.1], fg: '#1b2f86', text: 'DOWN', font: 'display' }); k.sign({ at: [0, 3.45, 0.2], size: [5.8, 0.7], fg: '#1b2f86', text: 'new location', font: 'hand' }); });
  // where the two roads part nobody may get between them
  guard(k, B.fold.filter((x) => x.s > 10), -1, 4.5); guard(k, B.fold.filter((x) => x.s > 21), 1, 4.5); for (const [a, b] of [[318, 331], [346, 353]]) guard(k, home.filter((x) => x.flat![1] > a && x.flat![1] < b), 1, 4.5); guard(k, B.plate.filter((x) => x.s < 17), 1, 4.5); // on the left it is open: that is where the page is
  k.zone('gravity', [-22, 34, 62], [26, 60, 44], { ...toward(FAR, 0, 0), when: (_t, c) => c.finalT > TURN.open - 1 });
}
