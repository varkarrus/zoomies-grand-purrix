// ONCE UPON A TAIL, part 11: chapters three and four. The deck where one leaves the train, the leap into the canyon, the marquis who is drowning in it, and the king's coach.
import { Euler } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import { clamp01 } from '../../core/math.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { jackalope } from './west_train.ts';
import { leaf, TALE, telling } from './west_book.ts';
import { BLUE, CREAM, DARK, GOLD, INK, PURPLE, RED, RUST } from './west_look.ts';
import { arc, BEND, DECK, fence, flat, SHELF, TRACKS, Y, type XZ } from './west_plan.ts';
import { bones, cactus, lantern, poles, post, stone, tuft } from './west_props.ts';
import { level } from './west_river.ts';
import { COACH } from './west_ways.ts';

/** Round the bend on the roofs: a beam that is high enough for cats, and a town that is not there any more. */
function bend(k: TrackKit): void {
  const [x, , z] = arc(BEND.at, BEND.r, 232, 232, 0, 0, 1)[0];
  k.group({ at: [x, 0, z], rot: 232 + 90 }, () => { for (const q of [-1, 1]) k.cyl(0.9, 21, { ...flat(DARK, [q * 8.6, 0, 0], { sides: 8, r2: 0.7 }) }); k.deco(() => { k.box(20, 1.2, 1.2, flat(DARK, [0, 19.4, 0])); k.box(15, 3.8, 0.4, flat(GOLD, [0, 15.6, 0.3])); for (const q of [-1, 1]) k.box(0.25, 1.2, 0.25, flat(DARK, [q * 6, 19, 0.3])); for (let i = 0; i < 7; i++) k.tube([[-7.2 + i * 2.4, 15.7, 0.3], [-7.2 + i * 2.4, 14.4, 0.3]], 0.12, { ...flat(CREAM, [0, 0, 0]), sides: 4 }); }); k.sign({ at: [0, 17.5, 0.55], size: [14, 3.2], text: 'LOW BRIDGE\n(for humans)', fg: INK }); });
  for (const [a, r, kind, s] of [[262, 88, 0, 1.3], [246, 92, 1, 1.2], [224, 90, 3, 1.4], [205, 90, 2, 1.3], [192, 86, 0, 1.1]] as const) { const p = arc(BEND.at, r, a, a, 0, 0, 1)[0]; cactus(k, p, { kind, scale: s }); stone(k, [p[0] - 5, 0, p[2] + 4], { scale: 1.3 }); tuft(k, [p[0] + 4, 0, p[2] - 5]); }
  bones(k, [-130, 0, -40], { rot: 60, scale: 1.3 });
}

/** The corner between the deck and the boards that lead up to it is closed, and in it lies what the king's wagon has lost: whoever fell off the train is up there again with one leap. */
function kingsize(k: TrackKit): void {
  for (const [a, b, h] of [[[-47.4, -87.4], [-47.4, -77], 5.6], [[-47.4, -77], [-51, -75.4], 5], [[-51, -75.4], [-57, -73.2], 3.6], [[-57, -73.2], [-63, -70.6], 1.8]] as [XZ, XZ, number][]) k.wall(a, b, { mat: 'planks', h, t: 0.5 });
  k.group({ at: [-53.4, 0, -81.4], rot: 62 }, () => {
    k.box(8.4, 0.42, 9.4, { mat: 'paint', tint: CREAM, at: [0, 0, 0], surf: { type: 'bounce', power: 39, foot: 'cloth' } });
    k.deco(() => { for (const x of [-2.8, 0, 2.8]) for (const z of [-3, 0, 3]) k.ball(0.3, flat(RED, [x, 0.42, z], { seg: 6 })); k.box(8.8, 0.5, 0.6, flat(DARK, [0, 0, -4.8])); for (const q of [-1, 1]) k.ball(0.5, flat(GOLD, [q * 4.3, 0.7, -4.8], { seg: 7 })); });
  });
}

/** The end of the boards, with a rail along it that the last one here has already gone through. */
function deck(k: TrackKit, back: boolean): void {
  const { x0, x1, z, half } = DECK, top = Y.deck, n = z - half, s = z + half;
  poles(k, [x0 + 2, top, n + 0.4], [x1 - 0.6, top, n + 0.4], { h: 2.6 }); k.deco(() => { for (let x = x0 + 4; x < x1; x += 11) for (const q of [n + 1, s - 1]) { k.cyl(0.8, top - 0.7, flat(DARK, [x, 0, q], { sides: 7 })); k.box(0.5, 0.5, 8, { ...flat(DARK, [x, 4, q + (q < z ? 4 : -4)]), rot: [q < z ? -40 : 40, 0, 0] }); } });
  // the arrow of planks one jumps off
  if (!back) k.deco(() => { for (let i = 0; i < 3; i++) k.extrude([[-3.4, -1.3], [0, 1.6], [3.4, -1.3], [3.4, 0.2], [0, 3.1], [-3.4, 0.2]], 0.05, { ...flat(RED, [x1 - 15 + i * 4.6, top + 0.04, z]), rot: [-90, -90, 0] }); });
  // over the rail nobody goes, and nobody on foot goes in under the boards behind the train: he is led past them, to where one gets up
  fence(k, [[x0 + 2, top, n + 0.2], [x1 - 0.6, top, n + 0.2]], 7, 0.4); fence(k, [[-70, 0, -102], [-58, 0, -93], [-47.4, 0, -87.4]], 5.4, 0.5); fence(k, TRACKS.slice(9).map(([x, y, z], i, P): V3 => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [x - ((b[2] - a[2]) / l) * 5, y, z + ((b[0] - a[0]) / l) * 5]; }), 7, 0.4); post(k, [-51, 0, -98.6], -52, 'TRAINS ONLY', { w: 7, h: 2 }); kingsize(k);
  leaf(k, TALE.river, { at: [x1 - 3, top, z], rot: 90, s: 560, w: 25, clear: 8.6, h: 6.2 });
  post(k, [x0 + 6, top, n + 1.6], -96, 'TRAIN GOES LEFT\nTALE GOES ON', { w: 9.4, h: 3.2, up: 3.2 }); lantern(k, [x1 - 1.6, top, n + 1.2], { rot: 90 });
  k.star('cat4', 'noname', { at: [x1 - 3.4, top + 0.05, n + 3.4], rot: -70, scale: 2.4, act: 'shout' });
}

const HELP = [{ big: 'HELP?', small: '(my feet are wet)' }, { big: 'HELP!', small: '(up to the knees)' }, { big: 'HELP!!!', small: '(I mean it now)' }];
/** The marquis, who has never learned to swim, and has never needed to. On the third lap he turns out to be right. */
function marquis(k: TrackKit, back: boolean): void {
  const e = new Euler();
  const [bx, bz] = back ? [-0.6, -2.3] : [3.5, -0.6]; // his board: from the other end the rock would hide half of it
  const spot = (_t: number, c: MotionContext): number => Math.max(level(_t, c), Y.bed + 0.35);
  k.mover('marquis', { solid: false, motion: (t, p, q, c) => { const l = spot(t, c), deep = clamp01((l - Y.bed - 0.6) / 3); p.set(88.2, l - 0.25 - deep * 1.2 + 0.18 * Math.sin(t * 2.4), -62); q.setFromEuler(e.set(0, (back ? -0.3 : -2.1) + 0.2 * Math.sin(t * 1.7), 0.09 * Math.sin(t * 6), 'YXZ')); }, build: () => {
    k.star('marquis', { size: 1, chonk: 1.05, legs: 1, head: 1.14, ears: 1, earFold: 0, snout: 0.95, tail: 0.9, tailFluff: 1, fluff: 0.3, coat: { pattern: 'tabby', base: '#f2d0a0', second: '#c98a5a', belly: '#fff0d8' }, eyes: { left: '#6fc26a' }, nose: '#d9788a', quirks: ['upright'], accessory: 'scarf', accessoryColor: RED }, { at: [0, 0, 0], scale: 3.6, act: 'shout' });
    // the ring he has brought along, and a board, because nobody listens
    k.deco(() => { for (let i = 0; i < 8; i++) k.torus(2.3, 0.7, { ...flat(i % 2 ? RED : CREAM, [0, 2.1, 0], { seg: 3, sides: 8, arc: 45 }), rot: [0, i * 45, 0] }); k.cyl(0.24, 8.9, flat(DARK, [bx, 0, bz], { sides: 6 })); k.box(9, 4, 0.3, flat(CREAM, [bx, 9, bz])); k.box(9.4, 0.4, 0.5, flat(RED, [bx, 12.9, bz])); k.box(9.4, 0.4, 0.5, flat(RED, [bx, 8.9, bz])); });
    k.board({ at: [bx, 11, bz + 0.2], size: [8.4, 3.4], fg: RED, bg: CREAM, glow: 0.1, words: (_t, c) => HELP[telling(c, 600) - 1] });
    k.deco(() => { k.torus(3.8, 0.14, { ...flat('#d8fff4', [0, 0.3, 0], { seg: 16, sides: 4 }) }); k.torus(5, 0.12, { ...flat('#d8fff4', [0, 0.2, 0], { seg: 18, sides: 4 }) }); });
  } });
}

/** The king's coach: a red one, with a crown on it, and four jackalopes who have seen a carrot. */
function coach(k: TrackKit): void {
  const { back, front, roof, z } = COACH, m = (back + front) / 2, long = front - back, y = SHELF, e = new Euler();
  k.box(long, roof, 8, { mat: '', at: [m, y, z], only: 'collision', surf: 'slick' }); k.box(long + 0.6, 0.5, 8.6, { mat: 'planks', at: [m, y + roof - 0.45, z] });
  k.deco(() => {
    k.box(long, roof - 2.5, 7.4, flat(RUST, [m, y + 2, z])); k.box(long + 0.2, 0.7, 7.8, flat(GOLD, [m, y + 1.8, z])); k.box(long + 0.4, 0.6, 8.2, flat(GOLD, [m, y + roof - 1, z]));
    for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) { k.box(4, 3, 0.3, flat(GOLD, [m - 5.6 + i * 5.6, y + 3, z + q * 3.75])); k.box(3.2, 2.3, 0.4, { mat: 'glow', tint: '#ffe2a0', at: [m - 5.6 + i * 5.6, y + 3.35, z + q * 3.8] }); } for (const x of [back + 3, front - 3]) { k.cyl(1.9, 0.5, { ...flat(GOLD, [x, y + 1.9, z + q * 4.3 - 0.25], { sides: 14 }), rot: [90, 0, 0] }); k.cyl(1.4, 0.56, { ...flat(DARK, [x, y + 1.9, z + q * 4.3 - 0.28], { sides: 14 }), rot: [90, 0, 0] }); } }
  });
  // the king himself has got out to look
  k.star('king', { size: 1.14, chonk: 1.4, legs: 0.86, head: 1.14, ears: 0.9, earFold: 0, snout: 0.85, tail: 1, tailFluff: 1.5, fluff: 1, coat: { pattern: 'bicolor', base: '#f4f0ea', second: '#b9a8c8', belly: '#ffffff' }, eyes: { left: BLUE }, nose: '#e09aa8', quirks: ['upright'], accessory: 'crown', accessoryColor: GOLD, accessoryColor2: RED }, { at: [48.6, SHELF + 0.1, -77.6], rot: 150, scale: 2.7, act: 'point' });
  for (const [i, [x, d, r]] of ([[41, -2.2, 90], [41, 2.2, 90]] as const).entries()) k.mover(`hare${i}`, { solid: false, motion: (t, p, q) => { const h = Math.max(0, Math.sin(t * 5 + i * 1.3)); p.set(x, y + h * 0.9, z + d * 1.05); q.setFromEuler(e.set(-0.12 * h, (r * Math.PI) / 180, 0, 'YXZ')); }, build: () => jackalope(k, [0, 0, 0], 0, 0.95) });
  k.sign({ at: [back - 0.4, y + 5, z], rot: -90, size: [6.4, 1.6], text: 'HM THE KING', fg: CREAM }); post(k, [8, SHELF, -78.4], -60, 'ROYAL ROAD\nMIND THE COACH', { w: 8.4, h: 3, bg: PURPLE, fg: CREAM });
}

/** Down in it: driftwood, a fish that has given up, and what is left of earlier leaps. */
function bed(k: TrackKit, back: boolean): void {
  for (const [x, z, s, f] of [[14, -100.4, 1.2, 1], [40, -99.6, 1, 0], [62, -95, 1.3, 2], [34, -80.4, 1, 1], [57.4, -73, 0.9, 0], [72, -40, 1, 2], [89.6, -34, 1.1, 1]] as const) { stone(k, [x, Y.bed - 0.2, z], { scale: s, kind: f, solid: false }); tuft(k, [x + 2, Y.bed, z + 1.4], { scale: 0.9 }); }
  bones(k, back ? [79.4, Y.bed + 0.2, -83.6] : [80, Y.bed, -84], back ? { rot: 131, scale: 0.4 } : { rot: 40, scale: 0.75 }); post(k, [12, Y.bed, back ? -83 : -81.2], -90, 'NOT A RIVER\n(yet)', { w: back ? 5 : 6.6, h: back ? 2.7 : 3, up: 3 });
  if (back) return;
  // on the last lap it comes in under the deck
  const e = new Euler(); k.mover('fall', { solid: false, motion: (t, p, q, c) => { const on = F.ease(0, 1.6, c.finalT * (c.pace ?? 1)); p.set(-5.6, c.finalT < 0 ? -70 : level(t, c) - 0.6 + (1 - on) * 14, -90); q.setFromEuler(e.set(0, Math.PI / 2, 0)); }, build: () => { for (let i = 0; i < 5; i++) k.box(3.9, 17 - Math.abs(i - 2) * 0.6, 1.2 + (i % 2) * 0.6, { mat: 'fall', at: [-7.6 + i * 3.8, 0, 0] }); k.deco(() => { for (let i = 0; i < 9; i++) k.ball(1.5 + (i % 3) * 0.5, flat('#f2fffb', [-8.4 + i * 2.1, 0.4, 1.4 + (i % 2)], { seg: 7 })); }); } });
}

/** `back`: without the arrow at the end of the deck and without the waterfall, because there one comes up, and with the marquis looking the other way; what lies in the bed lies beside the road, which runs on the bed itself. */
export function canyon(k: TrackKit, back = false): void { bend(k); deck(k, back); marquis(k, back); coach(k); bed(k, back); }
