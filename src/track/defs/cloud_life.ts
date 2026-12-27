// What makes Cloud Nine Lives a place where somebody lives and races: boxes and kibble, things to knock over, spectators, signs, lost luggage, sounds, cameras, the flight before the start, and the nets under it all.
import type { BoardWords, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import type { Pipe } from '../feats.ts';
import { YARD } from './cloud_castle.ts';
import { C, flat, shine } from './cloud_look.ts';
import { pilot } from './cloud_planes.ts';
import * as P from './cloud_plan.ts';

const { COURT, MAIL, DECK, BANK, HALL, CROWN, FARM } = P, Y = COURT.y;

/**
 * Nets nobody sees: it is a hundred units down to the sea of clouds, and three seconds of falling are two too many. Each lies far enough below whatever is above it,
 * and beside the air through which one is meant to fly (the parcels' way down to the farm).
 */
function nets(k: TrackKit): void {
  const net = (x0: number, x1: number, z0: number, z1: number, y: number): void => { k.blocker(x1 - x0, 1, z1 - z0, { at: [(x0 + x1) / 2, y - 1, (z0 + z1) / 2], surf: 'kill' }); };
  net(-150, 62, -120, 34, 88); net(62, 350, -90, 40, 46); net(236, 370, 40, 82, 44); net(-190, 66, 34, 290, 62); net(30, 156, 150, 300, 54);
}

function goodies(k: TrackKit, vine: Pipe, way: (s: number) => number): void {
  k.items(P.at(MAIL, -9, 0), MAIL.yaw, { count: 4, gap: 2.8 }); k.items(P.at(P.POT, 14, 0, FARM + 0.1), P.POT.yaw, { count: 5 }); k.items(P.at(CROWN, 30, 0), CROWN.yaw, { count: 5 }); k.items(P.p3(P.ALLEY[5]), P.ALLEY[5].yaw, { count: 5 });
  k.items(P.p3(P.LOST[8]), P.LOST[8].yaw, { count: 4 }); { const [a, b] = [P.TOP[2], P.TOP[3]]; k.items([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], Math.atan2(b[0] - a[0], b[2] - a[2]) * 180 / Math.PI, { count: 3 }); }
  const court = (x: number, z: number, y = Y + 0.3): V3 => [x, y, z], on = (s: P.Spot, f: number, side: number, up = 0): V3 => P.at(s, f, side, s.y + up);
  k.kibble([court(16, -4), court(44, -4)], 5); k.kibble([on(MAIL, 2, 2), on(MAIL, 22, 0)], 4); k.kibble([on(BANK, 26, 3), on(BANK, 40, -3), on(BANK, 56, 2)], 5);
  const bow = P.RAINBOW; k.kibble([9, 12, 15].map((i): V3 => P.at(bow[i], 0, -3)), 4); k.kibble([19, 22, 25].map((i): V3 => P.at(bow[i], 0, 3)), 4);
  for (let i = 0; i < 12; i++) { const s = 34 + i * 15; if (s < vine.length - 40) { const d = way(s) + 12 * Math.sin(i * 1.3); k.kibble([vine.at(s, d, 0.9).at, vine.at(s + 1, d, 0.9).at], 1, 0); } }
  const gap = (a: V3, b: V3, h: number): void => { k.kibble([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2], b], 3); };
  gap(on(CROWN, P.LEAF, 0), on(P.DRIFT[0].c, -P.DRIFT[0].l, 0), 3.4); gap(on(P.DRIFT[0].c, 18, 0), on(P.DRIFT[1].c, -18, 0), 3.4); gap(on(P.DRIFT[1].c, 18, 0), on(P.WINGS[0].c, -22, 0), 3.2); gap(on(P.WINGS[0].c, 22, 0), on(P.WINGS[1].c, -22, 0), 3.2);
  k.kibble([on(MAIL, DECK.nose + 3, 0, 1.5), on(BANK, -46, 0, 36.6), on(BANK, -36, 0, 35.4), on(BANK, -24, 0, 27), on(BANK, -13, 0, 15)], 6); // a trail from the nose of the plane down to the bank: the way turns there
  k.kibble([P.p3(P.SHOULDER[2]), P.p3(P.SHOULDER[4]), P.p3(P.SHOULDER[6])], 3); k.kibble([P.p3(P.ALLEY[8]), P.p3(P.ALLEY[10])], 3); k.kibble([P.TOP[1], P.TOP[2]], 2);
}

export function kinds(k: TrackKit): void {
  k.knockKind('parcel', { radius: 0.8, height: 1.3, sound: 'paper', build: () => { k.box(1.5, 1.2, 1.3, { mat: 'kraft' }); k.box(1.54, 1.24, 0.24, flat(C.red)); k.box(0.24, 1.25, 1.34, flat(C.red)); } });
  k.knockKind('piggy', { radius: 0.75, height: 1.3, sound: 'ceramic', build: () => { k.ball(0.72, shine(C.pink, [0, 0.85, 0], { scale: [0.9, 0.86, 1.12], seg: 14 })); k.cyl(0.26, 0.22, shine('#ff7f9f', [0, 0.85, 0.72], { rot: [90, 0, 0], sides: 10 })); for (const x of [-0.36, 0.36]) { for (const z of [-0.4, 0.4]) k.cyl(0.15, 0.36, shine(C.pink, [x, 0, z], { sides: 7 })); k.cone(0.18, 0.34, shine('#ff7f9f', [x, 1.38, 0.3], { sides: 5 })); k.ball(0.07, flat(C.ink, [x * 0.8, 1.12, 0.66], { seg: 6 })); } k.box(0.5, 0.05, 0.09, flat(C.ink, [0, 1.45, -0.1])); } });
  k.knockKind('milkcan', { radius: 0.6, height: 1.7, sound: 'metal', build: () => k.lathe([[0.01, 0], [0.56, 0], [0.58, 0.95], [0.34, 1.3], [0.36, 1.55], [0.42, 1.6], [0.01, 1.68]], { mat: 'shine', tint: '#c9d6ee', sides: 14 }) });
  k.knockKind('suitcase', { radius: 0.8, height: 1.5, sound: 'soft', build: () => { k.box(1.9, 1.25, 0.6, flat('#c4785a')); for (const x of [-0.55, 0.55]) k.box(0.18, 1.28, 0.64, flat(C.bark, [x, 0, 0])); k.torus(0.25, 0.06, flat(C.bark, [0, 1.25, 0], { rot: [90, 0, 0], seg: 10, sides: 5 })); } });
  k.knockKind('flowerpot', { radius: 0.55, height: 1.4, sound: 'ceramic', build: () => { k.cyl(0.36, 0.7, flat(C.brick, [0, 0, 0], { r2: 0.5, sides: 12 })); k.ball(0.52, { mat: 'shrub', tint: C.leaf, at: [0, 0.95, 0], seg: 9 }); for (let i = 0; i < 4; i++) k.ball(0.14, flat([C.white, C.sun, C.rose, C.lilac][i], [Math.sin(i * 1.6) * 0.34, 1.2 + (i % 2) * 0.16, Math.cos(i * 1.6) * 0.34], { seg: 6 })); } });
}
function breakables(k: TrackKit): void {
  kinds(k);
  for (const [f, s] of [[-20, 5.2], [-17, 5.4], [-15, -5.3], [-2, 5.4], [1, 5.2], [18, 5.4], [20, -5.3], [22, 5.2], [10, -5.3]] as const) k.knock('parcel', P.at(MAIL, f, s), { scale: k.rng.range(0.8, 1.15) });
  for (const [f, s] of [[29, 9.4], [37.4, 9.6], [38.6, -9.4], [41.6, 9.8], [50.6, 9.6], [51.6, -9.6], [29.4, -9.8]] as const) k.knock('piggy', P.at(BANK, f, s), { rot: BANK.yaw + 180 });
  for (const [f, s] of [[30, 7.4], [31.6, 7.8], [30.8, -7.6], [20, 7.8]] as const) k.knock('milkcan', P.at(P.POT, f, s, FARM)); for (const [i, s] of [[3, 7.6], [4, -7.4], [6, 7.8], [7, -7.6], [10, 7]] as const) k.knock('suitcase', P.at(P.LOST[i], 0, s, P.LOST[i].y - 0.2));
  for (const [x, z] of [[8, 10.8], [21, 10.8], [34, 10.8], [15, -10.8], [28, -10.8], [-14, 10.8], [-26, -10.8]] as const) k.knock('flowerpot', [x, Y, z]);
}

/** Everything the post has ever lost, and a belt to wait at. */
export function luggage(k: TrackKit, L = P.LOST): void {
  const tones = ['#c4785a', '#7fa8d8', '#9b7fd0', '#e0a050', '#6fbf9a']; k.prop('trunk', () => { k.box(3, 2, 1.6, { mat: 'flat' }); for (const x of [-0.9, 0.9]) k.box(0.28, 2.05, 1.66, { mat: 'flat', tint: 0.6, at: [x, 0, 0], solid: false }); k.torus(0.4, 0.09, { mat: 'flat', tint: 0.6, at: [0, 2, 0], rot: [90, 0, 0], solid: false, seg: 12, sides: 5 }); });
  L.forEach((q, i) => { if (i < 2 || i > L.length - 3) return; for (const s of [-1, 1]) { const n = (i * 7 + (s > 0 ? 3 : 0)) % 4; for (let j = 0; j < n; j++) k.place('trunk', { at: P.at(q, (j - 1) * 2.6, s * (q.w + 2.4 + (j % 2) * 0.6), q.y - 0.2 + (j === 2 ? 1.9 : 0)), rot: q.yaw + 90 + k.rng.range(-24, 24), scale: k.rng.range(0.8, 1.15), tint: tones[(i + j * 2 + (s > 0 ? 1 : 0)) % 5], solid: false }); } });
  // the belt: it has been going round with the same five suitcases for years, and it stands where a hasty leap would carry one over the edge
  k.group({ at: P.at(L[4], 0, L[4].w - 0.6, L[4].y - 0.1), rot: L[4].yaw }, () => { k.box(2.6, 1.6, 44, { mat: 'shine', tint: '#c9d6ee' }); k.box(2.7, 0.3, 44.4, flat(C.sun, [0, 1.45, 0], { solid: false })); });
  for (let i = 0; i < 5; i++) { const c = P.from(L[4], 0, L[4].w - 0.6), a = c.yaw * Math.PI / 180; k.mover(`luggage ${i}`, { solid: false, motion: (t, p, q) => { const u = ((t * 2.4 + i * 8.6) % 43) - 21.5; p.set(c.x + Math.sin(a) * u, c.y + 1.65, c.z + Math.cos(a) * u); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, a + 0.3 * Math.sin(i * 7)); }, build: () => { k.box(1.6, 1.3, 2.4, flat(tones[i], [0, 0, 0], { round: 0.15 })); k.torus(0.32, 0.08, flat(C.bark, [0, 1.3, 0], { rot: [90, 90, 0], seg: 10, sides: 5 })); if (i === 3) k.sign({ at: [0.84, 0.65, 0], rot: 90, size: [1.6, 0.8], fg: C.red, bg: C.paper, text: 'FRAGILE', font: 'hand' }); } }); }
  const post = (i: number, side: number, text: string, turn = 0): void => { const q = P.from(L[i], 0, side); k.cyl(0.16, 4, flat(C.wood, [q.x, q.y - 0.4, q.z], { sides: 6, solid: false })); k.sign({ at: [q.x, q.y + 4, q.z], rot: q.yaw + 180 + turn, size: [6.4, 2.6], fg: C.ink, bg: C.sun, border: C.ink, shape: 'round', text, font: 'hand' }); };
  post(3, 10.6, 'BAGGAGE CLAIM.\nSINCE 1903', 20); post(6, -10.4, 'LOST: 1 SOCK\nFOUND: 400 SOCKS', -20); post(9, 9.6, 'THIS WAY.\nNOBODY SAW IT', 16);
  k.star('waiting', pilot('schrody', C.aqua, 'scarf'), { at: P.at(L[5], 0, 11, L[5].y + 0.8), rot: L[5].yaw - 90, act: 'sit', mood: 'sad', scale: 1.7 }); k.ball(2, { mat: 'cloud', at: P.at(L[5], 0, 11, L[5].y - 1), solid: false });
}

const LIVES: BoardWords[] = [{ big: 'NOW SERVING: LIFE 1', small: 'nine lives. please take a number' }, { big: 'NOW SERVING: LIFE 2', small: 'please do not feed the towers' }, { big: 'PLEASE DO NOT WAVE', small: 'at anything small and red' }];
const serving = (_t: number, c: MotionContext): BoardWords => LIVES[Math.min(2, Math.max(0, c.leaderLap - 1))];

function signs(k: TrackKit): void {
  k.box(17, 6.4, 0.5, flat(C.navy, [22, Y + 3.4, YARD.z0 - 0.7], { solid: false })); k.board({ at: [22, Y + 6.6, YARD.z0 - 0.38], size: [16.2, 5.6], words: serving, fg: C.sun, bg: C.navy, small: C.white, glow: 0.4 });
  for (const z of [-12.6, 12.6]) { k.cyl(0.2, 3.6, flat(C.wood, [57, Y, z], { sides: 6 })); k.sign({ at: [56.7, Y + 4, z], rot: -90, size: [6.6, 2.8], fg: C.red, bg: C.paper, border: C.red, shape: 'round', text: z < 0 ? 'MIND THE GAP.\nALL 108 OF IT' : 'DEPARTURES:\nALL OF YOU', font: 'hand' }); }
  k.sign({ at: [27, Y + 0.36, 0], rot: [-90, -90, 0], size: [8, 10], fg: C.white, text: '09', font: 'display' }); // the runway has a number like any other, and there is only one it could have
  // a fish on a pole says where the wind comes from
  k.cyl(0.18, 9, flat(C.white, [59, Y, 16], { sides: 7 })); k.group({ at: [59, Y + 8.6, 16], rot: [0, 30, 0] }, () => { k.lathe([[1.1, 0], [1.15, 1.6], [0.7, 4.4], [0.42, 5.4], [1.05, 6.8]], { mat: 'canopy', tint: C.orange, rot: [80, 0, 0], sides: 14, solid: false }); for (const q of [-1, 1]) k.ball(0.32, flat(C.white, [q * 1.05, 0.2, 1.1], { solid: false, seg: 8 })); for (const q of [-1, 1]) k.ball(0.17, flat(C.ink, [q * 1.28, 0.2, 1.05], { solid: false, seg: 6 })); });
  for (let i = 0; i < P.STAIRS.n; i++) { const q = P.from(P.FOOT, i * P.STAIRS.run, 0, P.FOOT.y + i * P.STAIRS.rise); k.sign({ at: P.at(q, -0.3, 0, q.y + 2), rot: q.yaw + 180, size: [15, 2.9], fg: C.white, text: ['ONE GIANT STEP', 'ONE MORE', 'NEARLY THERE'][i], font: 'display' }); }
  k.sign({ at: P.at(P.from(MAIL, DECK.tail - 0.1), 0, 0, MAIL.y - 2.6), rot: MAIL.yaw + 180, size: [9, 1.8], fg: C.red, bg: C.cream, border: C.blue, text: 'HOW IS MY FLYING?', font: 'hand' });
}

function crowd(k: TrackKit): void {
  const face = (from: V3, to: V3): number => Math.atan2(to[0] - from[0], to[2] - from[2]) * 180 / Math.PI; const sit = (at: V3, to: V3, pose?: 'sit' | 'loaf' | 'sleep' | 'wave'): void => { k.spectator(at, face(at, to), pose ? { pose } : {}); };
  for (const x of [-45, -34, -21, -7, 9, 25, 40, 50]) sit([x + 2, Y, 16.8], [x, Y, 0]); for (const x of [-30, -9, 34]) sit([x, Y, -13.4], [x, Y, 0]);
  for (const [f, s] of [[2, 12.6], [9, -12.8], [13, 12.6]] as const) sit(P.at(BANK, f, s), P.at(BANK, f, 0)); for (const [f, s] of [[24, 7.6], [18, -7.8], [33, 7.4]] as const) sit(P.at(P.POT, f, s, FARM), P.at(P.POT, f, 0, FARM)); sit([266, FARM, 226], [240, FARM, 240], 'wave'); sit(P.at(CROWN, 24, 6.8), P.at(CROWN, 24, 0), 'loaf');
}

function senses(k: TrackKit): void {
  const hear = (sfx: string, at: V3, size: V3, rot = 0, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', at, size, { name: `sfx:${sfx}`, rot, ...(when ? { when } : {}) }); };
  hear('flyby', P.at(MAIL, DECK.tail - 6, 0, MAIL.y + 5), [30, 16, 5], MAIL.yaw); hear('bell', P.at(BANK, HALL.front, 0, BANK.y + 5), [28, 12, 4], BANK.yaw); hear('songbird', P.at(P.POT, 0, 0, FARM + 4), [24, 10, 4], P.POT.yaw); hear('creak', P.at(CROWN, 34, 0, CROWN.y + 4), [18, 10, 4], CROWN.yaw);
  hear('flyby', P.at(P.WINGS[1].c, -16, 0, P.WINGS[1].c.y + 4), [20, 12, 4], P.WINGS[1].c.yaw); hear('thunder', P.at(P.ALLEY[2], 0, 0, P.ALLEY[2].y + 5), [26, 14, 5], P.ALLEY[2].yaw); hear('gong', [P.DRUMS[1].at[0], P.DRUMS[1].at[1] + 4, P.DRUMS[1].at[2]], [24, 9, 6], 20);
  // INFLATION: warm air in front of the bank, on the left. It lifts whoever holds on to the glide over the gable, most of all in the slow classes, whose glides are short
  for (const slow of [true, false]) k.zone('wind', P.at(BANK, -13, 10, BANK.y + 32), [15, 28, 22], { rot: BANK.yaw, dir: [0, 80, 0], power: slow ? 5.5 : 1, when: (_t, c) => (c.pace ?? 1) < 0.95 === slow });
  { const a = BANK.yaw * Math.PI / 180; k.zone('wind', P.at(BANK, 32, 4, BANK.y + 33), [44, 24, 78], { rot: BANK.yaw, dir: [Math.sin(a) * 26, 0, Math.cos(a) * 26] }); } // and over the roof it blows from behind: down in the hall there are pads
  hear('monsterYawn', [-20, Y + 5, 0], [5, 14, 30], 0, (_t, c) => c.leaderLap === 1); hear('monsterYawn', [6, Y + 5, 0], [5, 14, 30], 0, (_t, c) => c.finalT >= 0);
  k.zone('reverb', P.at(BANK, (HALL.front + HALL.back) / 2, 0, BANK.y + 6), [HALL.half * 2, 13, HALL.back - HALL.front], { rot: BANK.yaw, power: 0.7, name: 'bank' });
  k.zone('camera', [118, Y - 8, 4], [116, 60, 70], { cam: { dist: 1.2, height: 1.12, fov: 1.05 } });
}

export function life(k: TrackKit, vine: Pipe, way: (s: number) => number): void {
  nets(k); goodies(k, vine, way); breakables(k); luggage(k); signs(k); crowd(k); senses(k);
  k.flyover( // from the farm up along the beanstalk; past the circus to the castle; over the runway to the edge of it
    { from: [268, 24, 318], to: [150, 66, 330], lookFrom: [204, 30, 270], lookTo: [150, 78, 240], dur: 3.8 }, { from: [70, 112, 268], to: [-70, 118, 240], lookFrom: [-10, 88, 205], lookTo: [-30, 122, 0], dur: 3.8 }, { from: [-88, 148, 34], to: [-34, 132, 16], lookFrom: [20, 128, -20], lookTo: [60, 118, 0], dur: 3.4 });
}
