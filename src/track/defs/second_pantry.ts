// SECOND BREAKFAST, part 6: the pantry that never ends, the sacks at the end of it all the same, and the honey shelf.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { flat, HONEY, PANTRY, RAD, SACKS, shell } from './second_plan.ts';
import { CREAM, INK, lamp, onWall, ribs, shelves, spaced, wheel } from './second_parts.ts';

const GOODS = [['jam', 1.25], ['marmalade', 1.25], ['pickles', 1.25], ['plums', 1.25], ['crock', 1.1], ['pie', 1.05], ['ham', 1.05], ['loaf', 1.25], ['cheese', 0.95], ['cake', 1.05], ['bottle', 0.95], ['eggs', 1.05], ['tin', 0.9]] as const;

/** The wheels of cheese that come down the pantry: along the shelves, never in the middle, and away through a hole in the floor before they get to the hall. */
const LANES: readonly (readonly [lane: number, late: number])[] = [[-6.2, 0], [6.2, 0.36], [-6.2, 0.62]], ROUND = 8, SPEED = 16, HOLE = 7;

/** `back`: for those who come the other way: boosts look round, and between the distances `door` the inner wall is open. */
export function pantry(k: TrackKit, o: { back?: { door: readonly [number, number] } } = {}): void {
  const turn = o.back ? 180 : 0, [d0, d1] = o.back?.door ?? [Infinity, Infinity];
  const room = { half: 11, h: 14, vault: 6, skin: 4 }, road = shell(k, PANTRY, { ...room, floor: 'tiles', ...(o.back ? { gaps: [['L', d0, d1]] as const } : {}) }), L = road.length, honey = shell(k, HONEY, { half: 9.6, h: 9, vault: 5, floor: 'shelf', skin: 3.6 });
  for (const side of ['L', 'R'] as const) for (const [from, to] of o.back && side === 'L' ? [[0, d0 - 0.5], [d1 + 0.5, L - 1]] : [[0, L - 1]]) shelves(k, road, side, 11.1, { levels: [0.5, 5, 9.5], from, to, goods: GOODS });
  ribs(k, road, [0.6, 24, 48, 72].filter((s) => s < d0 || s > d1), 14.6, 14, 6, { w: 0.8 }); for (const [s, off] of [[14, 0], [40, -3], [66, -6], [88, -6.5]] as const) { const q = road.at(s), f = q.pos; lamp(k, [f.x + q.right.x * off, f.y + 19 - Math.abs(off) * 0.25, f.z + q.right.z * off], 4.4, /* the sausages hang on the other side */ { r: 1.6, light: 27 }); }
  // the arch between hall and pantry closes the gap between a low vault and a high one
  const a = road.at(0); k.group({ at: [a.pos.x, a.pos.y, a.pos.z], rot: Math.atan2(a.tan.x, a.tan.z) / RAD }, () => { const n = 14, arch = Array.from({ length: n + 1 }, (_, i): [number, number] => { const q = (i / n) * Math.PI; return [Math.cos(q) * 10.9, 7 + Math.sin(q) * 10.2]; }); k.extrude([[-16.4, -1], [16.4, -1], [16.4, 21], [-16.4, 21]], 0.8, { mat: 'oak', at: [0, 0, 0], surf: 'slick', holes: [[[-10.9, -0.98], ...arch.reverse(), [10.9, -0.98]]] }); k.box(30, 0.5, 3.4, { mat: 'oak', at: [0, -0.46, 0] }); });
  for (const [s, side, text] of [[6, 'R', 'AISLE 1\nBREAKFAST'], [31, 'L', 'AISLE 2\nMORE'], [56, 'R', 'AISLE 3\nREMAINS OF AISLE 2'], [80, 'L', 'AISLE 4\nSEE AISLE 1']] as const) { if (side === 'L' && s > d0 - 5 && s < d1 + 5) continue; const w = onWall(road, s, side, 10.9, 14); k.sign({ at: w.at, rot: w.rot, size: [8.6, 3.2], text, font: 'hand', fg: CREAM, bg: '#3f6f4a', border: CREAM }); }

  // the sacks: flour, all of it. One goes up with one's claws
  const top = SACKS.top; k.box(36, top - 15, 8, { mat: 'sack', at: [-110, 15, SACKS.z + 4], top: 'shelf' }); k.box(34, o.back ? 20.9 : 22, 1.5, { mat: 'plaster', at: [-110, 6, SACKS.z + 9] }); /* a sill for those who come up; from the other side it would stop whoever is slow */
  k.deco(() => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = -110 + (i - 1.5) * 7 + (r % 2 ? 1.6 : -1.6), y = 15 + r * 4; for (const q of [-3, 3]) k.cone(0.8, 1.2, { mat: 'sack', at: [x + q, y + 3.3, SACKS.z - 0.1], rot: [30, 0, q * -9], sides: 6 }); } });
  k.sign({ at: [-110, 24.4, SACKS.z - 0.12], rot: 180, size: [11, 3], text: 'FLOUR (THIS WEEK)', font: 'hand', fg: INK });
  for (const s of [-1, 1]) k.box(8, 11, 1.4, { mat: 'plaster', at: [-110 + s * 15, top - 2, SACKS.z - 0.1], surf: 'slick' }); k.box(25, 8, 1.4, { mat: 'plaster', at: [-108.5, 34.4, SACKS.z - 0.1], surf: 'slick' }); // the wall over the sacks, as far as the opening to the honey shelf

  // cheeses, on the loose
  const down = [...PANTRY].reverse().map((p) => ({ p })), F = G.curve(down, { step: 0.5 }), end = F[F.length - 1].s - HOLE, r = 2.3, rind = ['#d8412f', '#ffb52e', '#7a9f4a'];
  LANES.forEach(([lane, late], i) => k.mover(`cheese${i}`, { motion: (t, p, q) => {
    const u = ((((t / ROUND + late) % 1) + 1) % 1) * ROUND * SPEED - 6, f = F[Math.min(F.length - 1, Math.max(0, Math.round(u / 0.5)))], drop = u < 0 || u > end + 9 ? -30 : u > end ? -0.09 * (u - end) ** 2 : 0; p.set(f.pos.x + f.right.x * lane, f.pos.y + r + drop, f.pos.z + f.right.z * lane); const yaw = Math.atan2(f.tan.x, f.tan.z) / 2, roll = u / r / 2, [sy, cy, sr, cr] = [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)]; q.set(cy * sr, sy * cr, -sy * sr, cy * cr);
  }, solid: false, hazard: { kind: 'spin', radius: 1.9 }, avoid: 2.6, build: () => wheel(k, [0, 0, 0], r, { rind: rind[i] as '#ffffff', w: 2.4 }) }));

  for (const lane of [-1, 1]) { const f = road.at(HOLE), at: V3 = [f.pos.x + f.right.x * 6.2 * lane, f.pos.y + 0.07, f.pos.z + f.right.z * 6.2 * lane]; k.deco(() => { k.cyl(2.9, 0.05, { ...flat('#3a2230', at), sides: 22 }); k.torus(2.95, 0.22, { mat: 'gloss', tint: '#ffc84a', at, seg: 24, sides: 5 }); }); }

  // the honey shelf: the good jars
  for (const side of ['L', 'R'] as const) for (const q of spaced(honey, side, 11.6, 5.2, 3, 72)) k.place('honey', { at: q.at, rot: q.rot + k.rng.range(-9, 9), scale: k.rng.range(1.25, 1.75) });
  for (const [s, side, w] of [[16, 'R', 3.4], [37, 'R', 4], [54, 'L', 3.2]] as const) { const p = onWall(honey, s, side, 7.2, 0.05).at; k.cyl(w, 0.1, { mat: 'amber', at: p, sides: 18, surf: 'soft' }); }
  { const f = honey.at(28); if (!o.back) k.boostPad([f.pos.x, f.pos.y + 0.12, f.pos.z], Math.atan2(f.tan.x, f.tan.z) / RAD, { w: 5, l: 6 }); /* at the edge one is fast enough by oneself */ const g = road.at(26); if (!o.back) k.boostPad([g.pos.x, g.pos.y + 0.12, g.pos.z], [(-Math.asin(g.tan.y)) / RAD, Math.atan2(g.tan.x, g.tan.z) / RAD, 0], { w: 5, l: 6 }); }
  for (const s of [10, 34, 58]) { const q = honey.at(s), f = q.pos; lamp(k, [f.x + q.right.x * 5.4, f.y + 13, f.z + q.right.z * 5.4], 3.4, { r: 1.3, light: 22 }); }
  for (const [s, side, text] of [[13, 'R', 'HONEY'], [38, 'L', 'MORE HONEY'], [60, 'R', 'HONEY (SPARE)']] as const) { const w = onWall(honey, s, side, 12.6, 8.6); k.sign({ at: w.at, rot: w.rot, size: [8, 2.2], text, font: 'hand', fg: INK, bg: '#ffe08a', border: INK }); }
  k.prop('bee', () => k.deco(() => { k.ball(0.6, { ...flat('#ffc531', [0, 0, 0]), scale: [0.9, 0.85, 1.3], seg: 10 }); for (const z of [-0.35, 0.1]) k.torus(0.5, 0.1, { ...flat(INK, [0, 0, z]), rot: [90, 0, 0], seg: 12, sides: 4 }); for (const s of [-1, 1]) { k.ball(0.5, { ...flat('#ffffff', [s * 0.55, 0.6, -0.1]), scale: [1, 0.12, 0.6], rot: [0, 0, s * 28], seg: 8 }); k.ball(0.11, flat(INK, [s * 0.24, 0.14, 0.74], { seg: 5 })); } }));
  const bee: V3[] = [[0, 6.4, 0], [3, 7.4, 1], [-4, 5.8, 2], [1, 8, 4]]; [8, 22, 34, 46, 60].forEach((s, i) => { const f = honey.at(s).pos, o = bee[i % 4]; k.mover(`bee${i}`, { solid: false, motion: (t, p, q) => { const a = t * (0.9 + i * 0.13) + i * 2; p.set(f.x + o[0] + 3 * Math.sin(a), f.y + o[1] + Math.sin(a * 2.3) * 0.8, f.z + o[2] + 3 * Math.cos(a)); q.set(0, Math.sin((a + 1.57) / 2), 0, Math.cos((a + 1.57) / 2)); }, build: () => k.place('bee', { at: [0, 0, 0] }) }); });
}
