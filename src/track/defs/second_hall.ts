// SECOND BREAKFAST, part 5: the front of the house and the hall behind it. Everything round, everything polished, every door a larder, and over the bend the owner, who watches whoever comes in.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { DOOR, flat, HALL, shell, STORE_DOOR } from './second_plan.ts';
import { BLOOM, BRASS, CREAM, DARK, GREEN, INK, lamp, OAK, onWall, RED, ribs, roundDoor, roundWindow, spaced } from './second_parts.ts';

/** The front: a gable of plaster with a round hole in it that has been worn wide at the bottom. */
function front(k: TrackKit, title: string): void {
  const [x, y, z] = DOOR.at, r = DOOR.r, mid = 8, n = 28, hole = Array.from({ length: n }, (_, i): [number, number] => { const a = (i / n) * 2 * Math.PI, h = mid - Math.cos(a) * r; return h < 4 ? [Math.sign(Math.sin(a) || 1) * 8.6, h < 0 ? 0.02 : h] : [Math.sin(a) * r, h]; }).filter(([, h], i, l) => h !== l[(i + 1) % n][1]);
  k.group({ at: [x, y, z] }, () => {
    k.extrude([[-24, -7], [24, -7], [24, 17], [16, 25], [0, 29.4], [-16, 25], [-24, 17]], 3, { mat: 'plaster', at: [0, 0, -1.5], surf: 'slick', holes: [hole] }); k.box(17.2, 0.7, 7, { mat: 'stone', at: [0, -0.68, 1.4] });
    k.deco(() => {
      for (const [a, m, w] of [[r + 0.9, 'stone', 0.95], [r + 2, 'flat', 0.3]] as const) k.torus(a, w, { mat: m, tint: m === 'flat' ? GREEN : undefined, at: [0, mid, 1.7], rot: [90, 0, 0], arc: 250, seg: 34, sides: 7 });
      // a roof of thatch along the gable, thick as a duvet
      for (const s of [-1, 1]) for (const [a, b] of [[[0, 30.6], [17, 25.8]], [[17, 25.8], [26, 16.4]]] as const) k.tube([[s * a[0], a[1], 1], [s * b[0], b[1], 1]], 1.9, { mat: 'straw', sides: 9, straight: true });
      for (const s of [-1, 1]) { roundWindow(k, [s * 17, 9.6, 1.6], 3.6); k.box(8.4, 1.4, 2, { mat: 'panel', at: [s * 17, 3.8, 2.4] }); for (let i = 0; i < 4; i++) k.place(`blooms ${BLOOM[i]}`, { at: [s * 17 - 3 + i * 2, 4.7, 2.6], scale: 0.85 }); }
      roundWindow(k, [0, 23.4, 1.6], 2.3); k.cyl(0.24, 5, flat(DARK, [-13, 16.4, 2.4], { rot: [70, 0, 0], sides: 6 }));
    });
    // the door itself, flung open; the knob is in the middle, as it should be
    k.group({ at: [-r - 1, 0.1, 2.4], rot: -97 }, () => { k.cyl(r, 1.1, { mat: 'gloss', tint: '#3a9a62', at: [r, r + 0.1, -0.55], rot: [90, 0, 0], sides: 30, surf: 'slick' }); k.deco(() => { k.torus(r - 0.6, 0.4, { ...flat('#1f6a44', [r, r + 0.1, -1.1]), rot: [90, 0, 0], seg: 32, sides: 6 }); k.ball(1.1, { mat: 'gloss', tint: BRASS, at: [r, r, -1.7], seg: 14 }); for (const x of [-0.72, -0.36, 0, 0.36, 0.72]) k.box(0.16, 2 * r * Math.sqrt(1 - x * x) - 1.6, 0.14, flat('#1f6a44', [r * (1 + x), r * (1 - Math.sqrt(1 - x * x)) + 0.9, -1.12])); for (const h of [4.4, 14.6]) k.box(5, 0.9, 0.4, flat('#4a4452', [2.8, h, -1.1])); }); });
    k.sign({ at: [-r - 1 + 1.3 - 0.12 * r, 13.8, 2.4 + 0.99 * r], rot: 83, size: [9.4, 3.2], text: 'COME IN\nWIPE ALL FOUR', font: 'hand', fg: CREAM });
    k.sign({ at: [0, 20.2, 2], size: [17, 2.7], text: title, font: 'display', fg: CREAM, bg: '#c43a2f', border: CREAM, shape: 'round' }); k.light([0, 15, 6], '#ffcf7a', { intensity: 0.9, radius: 24 });
  });
}

/** The owner: a gold frame with a box behind it, and in the box the one it is about. His eyes go after everybody, because he is really in there. Unless he is `gone`: then it says so. */
export function portrait(k: TrackKit, at: V3, rot: number, gone?: string): void {
  k.group({ at, rot: [19, rot, 0] }, () => {
    k.deco(() => {
      k.box(9.4, 9.8, 0.3, { ...flat('#3f7f6a', [0, 0, -2.3]) }); for (const s of [-1, 1]) { k.box(0.3, 9.8, 2.6, flat('#7a3a2a', [s * 4.5, 0, -1])); } k.box(9.4, 0.4, 2.6, flat('#8a4a30', [0, -0.3, -1])); k.box(9.4, 0.3, 2.6, flat('#5f3020', [0, 9.6, -1]));
      for (const [w, d, c] of [[0.95, 0.6, BRASS], [0.5, 0.95, '#ffe08a']] as const) { for (const s of [-1, 1]) { k.box(w, 11.4, d, { mat: 'gold', tint: c, at: [s * 4.95, -0.8, 0.2] }); k.box(10.8, w, d, { mat: 'gold', tint: c, at: [0, s > 0 ? 9.7 : -0.9, 0.2] }); } }
      for (const x of [-1, 1]) for (const y of [-0.5, 10.1]) k.ball(0.95, { mat: 'gold', at: [x * 4.95, y, 0.5], seg: 10 }); k.ball(1.2, { mat: 'gold', at: [0, 10.6, 0.5], scale: [1.6, 1, 0.7], seg: 12 });
    });
    if (gone) k.sign({ at: [0, 4.6, 0.4], rot: [0, 0, -7], size: [6.6, 3], text: gone, font: 'hand', fg: INK, bg: CREAM, border: INK }); else k.star('the portrait', 'bilbo', { at: [0, 0.1, 0], scale: 4.5, act: 'sit', mood: 'happy' });
    k.light([0, 5, 3.4], '#ffdf9a', { intensity: 1, radius: 13 });
    k.sign({ at: [0, -2.4, 0.5], size: [7.6, 1.9], text: 'THE OWNER\nhas eaten, thank you', font: 'hand', fg: INK, bg: '#ffd76a', border: INK });
  });
}

/** What another time of day may change: where the inner wall is open, what the house is called, the board over the way, and `things`, which gets what stands along the walls. With `back` the boost and the board look round, the owner is not in his frame, and the doors are somebody else's business. */
export interface HallHours { door: readonly [number, number]; title: string; words: readonly [Words, Words, Words]; things: [string, V3, number][]; back: true }
type Words = { big: string; small: string };
export function hall(k: TrackKit, o: Partial<HallHours> = {}): void {
  const DOORWAY = o.door ?? STORE_DOOR, shut = (s: number, side: 'L' | 'R', r: number): boolean => !o.door || side === 'R' || s < o.door[0] - r || s > o.door[1] + r;
  front(k, o.title ?? 'SECOND BREAKFAST');
  const road = shell(k, HALL, { half: 11, h: 7, vault: 10.4, floor: 'boards', gaps: [['L', ...DOORWAY]] }), L = road.length;
  k.add(G.sweep(road.frames.filter((f) => f.s > 3 && f.s < L - 6), () => [[-6.6, 0.09], [6.6, 0.09]], { smooth: true }), { mat: 'runner', only: 'visual' });
  k.add(G.sweep(road.frames.filter((f) => f.s >= DOORWAY[0] - 1 && f.s <= DOORWAY[1] + 1), () => [[-11.9, 0.1], [-10.5, 0.1]], { smooth: true }), { mat: 'oak', only: 'visual' }); // the sill of the flour store
  // oak up to one's shoulders, a rail along the top of it
  k.deco(() => { for (const [s, gap] of [[1, false], [-1, true]] as const) for (const [a, b] of gap ? [[0, DOORWAY[0]], [DOORWAY[1], L]] : [[0, L]]) { const F = road.frames.filter((f) => f.s >= a && f.s <= b), side = (p: [number, number][]): [number, number][] => (s > 0 ? p : p.map(([x, y]): [number, number] => [-x, y]).reverse()); if (F.length < 2) continue; k.add(G.sweep(F, () => side([[10.86, 0], [10.86, 3.5]]), { smooth: true }), { mat: 'panel' }); k.add(G.sweep(F, () => side([[10.5, 3.4], [10.5, 3.9], [11, 3.95]]), { smooth: true }), { ...flat(OAK, [0, 0, 0]) }); } });
  ribs(k, road, [1.4, 15, 29, 43, 57, 71, 85, 98, 128].filter((s) => s < L && shut(s, 'L', 0.5)), 11, 7, 10.4, { w: 0.7 });
  // doors, and what is behind them
  for (const [s, side, text, color] of [[8, 'R', 'LARDER', RED], [22, 'L', 'LARDER', GREEN], [36, 'R', 'SECOND\nLARDER', '#3f7fc0'], [50, 'L', 'LARDER\n(emergency)', '#e8952a'], [64, 'R', 'BATH\n(never used)', '#8a6fc0']] as [number, 'L' | 'R', string, Hex][]) if (!o.back) { const w = onWall(road, s, side, 10.7, 0.3); roundDoor(k, w.at, 3.9, { rot: w.rot, color, text }); }
  for (const [s, side] of [[8, 'L'], [36, 'L'], [22, 'R'], [50, 'R']] as const) if (!o.back) { const w = onWall(road, s, side, 10.6, 7); roundWindow(k, w.at, 2.5, { rot: w.rot }); }
  // coats: one cat, eleven scarves
  const pegs = onWall(road, 78, 'R', 10.2, 5.6); k.group({ at: pegs.at, rot: pegs.rot }, () => k.deco(() => { k.box(9.6, 0.8, 0.4, { mat: 'oak' }); ([RED, '#ffc84a', '#3f9f8a', '#8a6fc0', '#f08ab0'] as Hex[]).forEach((c, i) => { const x = -4 + i * 2; k.cyl(0.14, 0.9, { mat: 'gloss', tint: BRASS, at: [x, 0.4, 0.3], rot: [70, 0, 0], sides: 6 }); k.cloth([x - 0.5, 0.2, 0.7], [x + 0.5, 0.2, 0.7], [x + 0.8, -3.4 - (i % 2), 0.9], [x - 0.7, -3.7 + (i % 3) * 0.4, 0.9], { mat: 'thin', tint: c, wave: 0.2, folds: 2, seg: 5 }); }); }));
  // the clock knows what matters
  const c = onWall(road, 80, 'L', 10.4, 8.2); k.group({ at: c.at, rot: c.rot }, () => { k.deco(() => { k.cyl(3, 0.7, { mat: 'panel', tint: '#d9905a', at: [0, 0, 0], rot: [90, 0, 0], sides: 26 }); k.cyl(2.6, 0.1, flat(CREAM, [0, 0, 0.72], { rot: [90, 0, 0], sides: 26 })); k.box(0.22, 1.7, 0.1, flat(INK, [0, 0, 0.86], { rot: [0, 0, -50] })); k.box(0.3, 1.1, 0.1, flat(INK, [0, 0, 0.9], { rot: [0, 0, 60] })); k.ball(0.3, { mat: 'gloss', tint: BRASS, at: [0, 0, 0.95], seg: 8 }); }); for (const [x, y, t] of [[0, 1.9, 'BREAKFAST'], [0, -1.9, 'BREAKFAST'], [1.55, 0.75, 'BREAKFAST'], [-1.55, 0.75, 'ALSO']] as [number, number, string][]) k.sign({ at: [x, y, 0.86], size: [2, 0.6], text: t, font: 'hand', fg: INK }); });
  for (const s of [22, 50, 78, 122]) { const f = road.at(s).pos; lamp(k, [f.x, f.y + 17, f.z], 4.6, { r: 1.7, light: 26 }); }
  // the owner looks down the whole length of it
  const p = onWall(road, 110, 'R', 8.1, 5.3); if (!o.back) portrait(k, p.at, p.rot);
  // which breakfast this is
  k.group({ at: [road.at(62).pos.x, road.at(62).pos.y + 12.4, road.at(62).pos.z], ...(o.back ? { rot: 180 } : {}) }, () => { k.deco(() => { k.box(14.6, 4, 0.5, { mat: 'panel' }); for (const s of [-6, 6]) k.cyl(0.1, 3, flat(BRASS, [s, 3.9, 0.2], { sides: 5 })); }); const w = o.words ?? [{ big: 'BREAKFAST', small: 'now serving' }, { big: '2nd BREAKFAST', small: 'now serving' }, { big: 'HE IS AWAKE', small: 'please bring more' }] as const; k.board({ at: [0, 2, 0.3], size: [13.6, 3.2], fg: CREAM, bg: '#5a2f1c', words: (_t, x) => (x.finalT >= 0 ? w[2] : (x.leaderLap ?? 1) >= 2 ? w[1] : w[0]) }); });
  k.boostPad([-4, 3.12, 34], o.back ? 0 : 180, { w: 5, l: 6 });
  // on the floor along the skirting board
  const goods = ['vase', 'clock', 'figurine', 'plant', 'candle', 'jar'] as const; let i = 0; for (const side of ['L', 'R'] as const) for (const q of spaced(road, side, 9, 7, 12, 94)) if (shut(q.s, side, 2)) (o.things ?? hallThings).push([goods[i++ % goods.length], q.at, q.rot]);
}
/** What stands in the hall to be knocked over: [name, where, which way it looks]. second_life.ts sets it out. */
export const hallThings: [string, V3, number][] = [];
