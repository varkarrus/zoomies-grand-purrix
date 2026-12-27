// BACKYARD BOLT: the house, its patio, and the world beyond the fence. The two open windows with the flower box between them are the ones Breakfast Dash runs
// out of and back into; the balloon and the windmill are the ones you see from in there.
import { Euler } from 'three';
import type { Quaternion } from 'three';
import { lerp, mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { climber, plant } from './garden_green.ts';
import { BLUE, CREAM, RED, SUNNY, TERRA, WHITE, flat, gloss, slab } from './garden_looks.ts';
import { notice } from './garden_things.ts';

const RAD = Math.PI / 180, E = new Euler(), DUCKEGG = '#8fc9c4';
/** The house stands along z = 0, from x0 to x1, and is far too tall, as houses are. */
const X0 = -15, X1 = 176, TALL = 78;
/** Middles of the two kitchen windows, their sill and size. */
const KITCHEN = { x: [64, 14], y: 15, w: 17, h: 16 };
const DOOR = { x: 97, y: 5, w: 26, h: 24 };
const UPSTAIRS = [14, 64, 97, 132, 160], DOWNSTAIRS = [140, 162];

export function house(k: TrackKit, back = false): void {
  const { x, y, w, h } = KITCHEN, o = (cx: number, cw: number, cy: number, ch: number, frameW = 0.9) => ({ at: cx - X0, w: cw, y: cy + 1, h: ch, frame: 'chalk', frameW });
  k.wall([X0, 0], [X1, 0], { mat: 'facade', h: TALL, t: 3, y: -1, openings: [...x.map((c) => o(c, w, y, h)), o(DOOR.x, DOOR.w, DOOR.y, DOOR.h, 1.1), ...DOWNSTAIRS.map((c) => o(c, 13, 16, 13)), ...UPSTAIRS.map((c) => o(c, 14, 45, 17))] }); k.wall([X0, -80], [X0, 0], { mat: 'facade', h: TALL, t: 3, y: -1 });
  k.box(X1 - X0, TALL, 1, { mat: 'dark', at: [(X0 + X1) / 2, 0, -13] });
  k.deco(() => {
    for (const c of x) window(k, c, y, w, h, 'open'); for (const c of DOWNSTAIRS) window(k, c, 16, 13, 13, 'lit'); UPSTAIRS.forEach((c, i) => window(k, c, 45, 14, 17, i % 2 ? 'dark' : 'lit'));
    // roof, gutter, chimney
    for (const [z, pitch] of [[-16.9, 27], [-63.1, -27]]) k.box(X1 - X0 + 10, 2, 52, { mat: 'roof', at: [(X0 + X1) / 2, TALL + 7.2, z], rot: [pitch, 0, 0], world: true });
    k.cyl(1.5, X1 - X0 + 11, { mat: 'roof', at: [X1 + 5.5, TALL + 20.2, -40], rot: [0, 0, 90], sides: 7 }); k.extrude([[-40, 0], [40, 0], [0, 20]], 3, { mat: 'facade', at: [X0, TALL - 1, -40], rot: 90 }); gableEnd(k); k.box(X1 - X0 + 8, 1.6, 2, { mat: 'chalk', at: [(X0 + X1) / 2, TALL - 3.6, 5.4] }); k.box(X1 - X0 + 6, 1.4, 6, { mat: 'wood', at: [(X0 + X1) / 2, TALL - 2.4, 2.6] }); S.chimneyPots(k, [44, TALL + 12, -20], { scale: 1.5, seed: 1 }); S.chimneyPots(k, [128, TALL + 12, -20], { scale: 1.4, seed: 2 });
    k.cyl(0.9, TALL - 8, { ...flat(DUCKEGG, [80, 5, 2.6]), sides: 8 }); for (const v of [16, 40, 64]) k.cyl(1.2, 0.7, { ...flat(DUCKEGG, [80, v, 2.6]), sides: 8 });
    for (const [x, y, w, h, seed, bloom] of [[38, 5, 24, 46, 1, '#ffd0e0'], [-8, 0, 13, 58, 3, undefined], [121, 0, 16, 40, 2, '#fff0c8']] as [number, number, number, number, number, Hex?][]) N.ivy(k, [x, y, 1.6], { w: Math.round(w / 1.45), h: Math.round(h / 1.45), scale: 1.45, seed, bloom }); // fewer leaves, larger ones
  });
  flowerbox(k); door(k); k.deco(() => trims(k)); bedSheet(k, back);
  slab(k, 9, 5.6, 0.5, gloss(WHITE, [38, 24, 2.6])); k.sign({ at: [38, 26.8, 2.95], size: [8.4, 5], text: 'BEWARE OF\nTHE HUMAN', fg: BLUE, font: 'serif' }); // as seen from the flower box
}

/** The blind wall towards the lawn. Whoever looks back finds out what this house once was. */
function gableEnd(k: TrackKit): void {
  k.group({ at: [X0 - 1.72, 0, -40], rot: -90 }, () => { for (const [y, w, h, text, font, c] of [[69, 40, 6, "DR. WHISKER'S", 'serif', '#ffe9c4'], [55, 62, 15, 'CATNIP TEA', 'display', '#ffd98a'], [42.5, 46, 5.4, 'good for all nine lives', 'brush', '#ffe9c4']] as const) k.sign({ at: [0, y, 0], size: [w, h], text, font, fg: c }); k.sign({ at: [0, 28, 0], size: [17, 17], icon: 'cat', fg: '#ffd98a' }); });
  N.ivy(k, [X0 - 1.6, 0, -13], { w: 9, h: 40, scale: 1.45, seed: 3, rot: -90 });
}

/** Corner stones, a string course, shutters, and what the people upstairs have put on their sills. */
function trims(k: TrackKit): void {
  for (const [x, q] of [[X0, 1], [X1, -1]]) for (let i = 0; i < 14; i++) { const w = i % 2 ? 3.2 : 5; k.box(w, 3.9, 0.7, { mat: 'chalk', at: [x + (q * w) / 2 - q * 0.3, 1 + i * 5.2, 1.7] }); } k.box(X1 - X0, 1.1, 1, { mat: 'chalk', at: [(X0 + X1) / 2, 40, 1.8] });
  UPSTAIRS.forEach((x, i) => k.group({ at: [x, 45, 1.6] }, () => {
    k.box(18, 1.7, 0.6, { mat: 'chalk', at: [0, 18, 0.2] }); k.extrude([[-0.9, 0], [0.9, 0], [1.5, 2.8], [-1.5, 2.8]], 0.9, { mat: 'chalk', at: [0, 17.6, 0.4] });
    for (const s of [-1, 1]) k.group({ at: [s * 10.2, 0, 0.3], rot: [0, i === 2 ? s * 14 : 0, 0] }, () => { slab(k, 4.8, 17, 0.5, flat('#5aa39a', [0, 0, 0])); for (const y of [1.2, 9]) for (let j = 0; j < 4; j++) k.box(3.4, 0.9, 0.35, flat('#3f827c', [0, y + j * 1.7, 0.35], { rot: [-20, 0, 0] })); });
    if (i === 0 || i === 4) { k.box(13, 2, 2.8, flat('#e9785c', [0, -2, 2.6], { round: 0.2 })); for (const d of [-4.4, 0, 4.4]) plant(k, d ? 'poppy' : 'daisy', [d, -0.2, 2.6], { hue: i + d, scale: 0.92 }); }
    if (i === 2) { k.cloth([-5.6, 1, 0.4], [5.6, 1, 0.4], [5.6, 0.9, 2.6], [-5.6, 0.9, 2.6], { mat: 'duvet', seg: 6, sag: 0.2, wave: 0.2 }); k.cloth([-5.6, 0.9, 2.6], [5.6, 0.9, 2.6], [5.2, -8.4, 2.9], [-5.8, -7.6, 2.9], { mat: 'duvet', folds: 3, wave: 0.5, seg: 9 }); }
  })); k.spectator([98.6, 46.3, 3], 10, { coat: 6, pose: 'sleep' }); // the duvet is being aired. It is occupied
  for (const x of DOWNSTAIRS) k.group({ at: [x, 16, 1.6] }, () => { k.box(17, 1.6, 0.6, { mat: 'chalk', at: [0, 14, 0.2] }); for (const s of [-1, 1]) slab(k, 3.5, 13, 0.5, flat('#5aa39a', [s * 9.15, 0, 0.3])); });
  climber(k, [[79.4, 5, 3.4], [78.8, 14, 3.6], [80.8, 24, 3.5], [79.4, 34, 3.4], [83, 41.4, 3], [92, 43, 2.6]], [0, 0.1, 1], { roses: 34, leaves: 74, size: 1.25, spread: 3, seed: 4 }); // up the drainpipe
  // lamp and number
  k.tube([[113, 24, 1.6], [113, 25.4, 3.6], [113, 24.4, 5]], 0.22, { ...flat('#4a4560'), sides: 5, step: 1.6 }); k.cone(1.7, 1.3, flat('#4a4560', [113, 23, 5], { sides: 6 })); k.cyl(0.9, 2.3, { mat: 'indoors', r2: 1.3, at: [113, 20.8, 5], sides: 6 }); k.cyl(1.1, 0.4, flat('#4a4560', [113, 20.5, 5], { sides: 6 }));
  k.ball(2.3, { ...gloss(BLUE, [113, 15.6, 1.7], { scale: [1, 1.15, 0.12] }), seg: 14 }); k.sign({ at: [113, 15.6, 2.05], size: [3.4, 3.8], text: '9', fg: WHITE, font: 'serif' });
}

/** Somebody has hung a bed sheet over the patio, on account of the dog. It says something else on every lap. */
function bedSheet(k: TrackKit, back: boolean): void {
  const a: V3 = [35, 29, 1.6], b: V3 = [35.6, 25, 43.4], x = 35.2, y = 27.3, z = 14.6, W = 17, H = 9.4; k.deco(() => { k.tube([a, [35.2, 26.9, 22], b], 0.13, { mat: 'chalk', sides: 5, step: 5 }); k.cyl(0.5, 21, { mat: 'wood', at: [b[0], 5, b[2]], sides: 7 }); k.ball(0.8, { ...flat(RED, [b[0], 26.4, b[2]]), seg: 8 }); });
  const swing = (t: number): number => 0.06 + 0.05 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 2.1), hang = (up: (c: { leaderLap: number; finalT: number }) => boolean) => (t: number, p: { set(x: number, y: number, z: number): unknown }, q: Quaternion, c: { leaderLap: number; finalT: number }): void => { p.set(x, up(c) ? y : -60, z); q.setFromEuler(E.set(swing(t), (back ? -90 : 90) * RAD, 0, 'YXZ')); };
  k.mover('bed sheet', { solid: false, motion: hang(() => true), build: () => { k.cloth([-W / 2, 0, 0], [W / 2, 0, 0], [W / 2 - 0.2, -H, 0], [-W / 2 + 0.2, -H, 0], { mat: 'cloth', tint: '#fff8ea', folds: 3, wave: 0.22, seg: 12 }); for (const s of [-0.92, -0.3, 0.34, 0.95]) k.box(0.28, 1.1, 0.4, flat(SUNNY, [(s * W) / 2, -0.5, 0])); k.sweep([[-W / 2 + 0.2, -H + 1.1, 0.3], [W / 2 - 0.2, -H + 1.1, 0.3]].map((p) => ({ p: p as V3 })), [[0, -0.35], [0, 0.35]], { ...flat('#8fc9c4'), straight: true }); } });
  const say = (name: string, up: (c: { leaderLap: number; finalT: number }) => boolean, lines: [string, number, number, Hex][]): void => { k.mover(`bed sheet: ${name}`, { solid: false, motion: hang(up), build: () => { for (const [text, at, h, fg] of lines) k.sign({ at: [0, at, 0.42], size: [W - 1.4, h], text, fg, font: 'brush' }); } }); };
  if (back) { say('one', (c) => c.finalT < 0 && c.leaderLap < 2, [['HE IS UP', -3.4, 4.6, BLUE], ['(he has a schedule)', -7, 2, '#4a3048']]); say('two', (c) => c.finalT < 0 && c.leaderLap >= 2, [['STILL WALKING.', -2.8, 3.2, BLUE], ['nap: next round', -6.4, 2.2, '#4a3048']]); say('three', (c) => c.finalT >= 0, [['SSSH!', -3.4, 4.8, RED], ['now he is asleep', -7, 2.1, '#4a3048']]); return; }
  say('one', (c) => c.finalT < 0 && c.leaderLap < 2, [['SSSH!', -3.4, 4.8, BLUE], ['HE IS ASLEEP', -7, 2.1, '#4a3048']]); say('two', (c) => c.finalT < 0 && c.leaderLap >= 2, [['STILL ASLEEP.', -2.8, 3.4, BLUE], ['KEEP IT THAT WAY', -6.4, 2.4, '#4a3048']]); say('three', (c) => c.finalT >= 0, [['RUN!', -4.4, 7, RED]]);
}

/** Glass, glazing bars and a lamp inside; or two sashes flung open, with a curtain that wants to come out. */
function window(k: TrackKit, x: number, y: number, w: number, h: number, kind: 'open' | 'lit' | 'dark'): void {
  k.group({ at: [x, y, 0] }, () => {
    if (kind !== 'dark') { k.box(w, h, 0.4, { mat: 'indoors', at: [0, 0, -5] }); for (const s of [-1, 1]) k.box(0.4, h, 5, { mat: 'indoors', at: [(s * w) / 2, 0, -2.6] }); k.box(w, 0.4, 5, { mat: 'indoors', at: [0, h, -2.6] }); }
    if (kind === 'open') {
      for (const s of [-1, 1]) { k.group({ at: [(s * w) / 2, 0, 1.4], rot: s * 64 }, () => { const m = -s * w * 0.25; for (const [bx, by, bw, bh] of [[m, 0, w / 2 - 0.2, 0.7], [m, h - 0.7, w / 2 - 0.2, 0.7], [m * 2 + s * 0.35, -0.1, 0.7, h + 0.2], [-s * 0.35, -0.1, 0.7, h + 0.2], [m, h / 2, w / 2 - 0.2, 0.5]]) k.box(bw, bh, bw > bh ? 0.5 : 0.44, { mat: 'chalk', at: [bx, by, 0] }); k.box(w / 2 - 1, h - 1, 0.1, { mat: 'glass', at: [m, 0.5, 0] }); });
        k.group({ at: [s * (w / 2 + 5), 0, 1.9] }, () => { slab(k, 7.4, h + 0.8, 0.6, flat(DUCKEGG, [0, -0.4, 0])); for (let i = 0; i < 8; i++) k.box(5.8, 0.9, 0.4, flat(i % 2 ? DUCKEGG : '#6fb0ac', [0, 1.2 + (i * (h - 2.4)) / 8, 0.4], { rot: [-24, 0, 0] })); });
        k.cloth([s * (w / 2 - 0.4), h - 0.6, -0.6], [s * (w / 2 - 4.6), h - 0.6, -0.4], [s * (w / 2 - 3.4), 3.4, 4.6], [s * (w / 2 - 0.2), 2.6, 3.2], { mat: 'cloth', tint: '#fff1e6', folds: 4, wave: 0.6, sag: 0.6, seg: 10 }); }
    } else {
      k.box(w, h, 0.2, { mat: kind === 'lit' ? 'glass' : 'pane' }); k.box(0.6, h, 0.6, { mat: 'chalk' }); k.box(w, 0.6, 0.6, { mat: 'chalk', at: [0, h * 0.55, 0] });
      if (kind === 'lit') for (const s of [-1, 1]) k.cloth([s * (w / 2 - 0.2), h - 0.3, -1], [s * 1.6, h - 0.3, -1], [s * (w / 2 - 2.2), 0.3, -1.2], [s * (w / 2 - 0.2), 0.3, -1.2], { mat: 'cloth', tint: '#ffe0b0', folds: 5, wave: 0.4, sag: 0.3, seg: 8 });
      k.box(w + 3, 0.8, 1.8, { mat: 'chalk', at: [0, -0.8, 2] });
    }
  });
}

/** From one kitchen window to the other: lavender, chives, basil (not his real name) and the great snail race. */
function flowerbox(k: TrackKit): void {
  const [a, b] = KITCHEN.x, y = KITCHEN.y, mid = (a + b) / 2, L = a - b + KITCHEN.w; k.box(L, 2, 5.4, { ...flat('#e9785c', [mid, y - 2.4, 4.3]), round: 0.3 }); k.box(L - 1, 0.3, 4.4, { mat: 'soil', at: [mid, y - 0.5, 4.3] }); for (let i = 0; i < 6; i++) k.box(0.9, 3.4, 2.6, { mat: 'chalk', at: [mid - L / 2 + 4 + (i * (L - 8)) / 5, y - 5.6, 2.8], rot: [-20, 0, 0], solid: false });
  k.deco(() => { for (let i = 0; i < 26; i++) { const x = b + KITCHEN.w / 2 + 1 + i * 1.32, q = i % 6; if (q === 0) N.lavender(k, [x, y - 0.2, 5], { len: 5, scale: 0.46, seed: i }); else if (q === 1 || q === 4) N.tulip(k, [x, y - 0.2, 5.4], { scale: 0.42, seed: i, color: ([RED, SUNNY, '#ff9ec4'] as const)[i % 3] }); else if (q === 2) N.fern(k, [x, y - 0.2, 4.6], { scale: 0.3, seed: i }); else N.poppy(k, [x, y - 0.2, 5], { scale: 0.42, seed: i }); }
    N.snail(k, [36, y - 0.4, 6.4], { seed: 1, flag: true, shell: '#ff8f6b', scale: 0.4, rot: -90 }); N.snail(k, [41, y - 0.4, 6.4], { shell: BLUE, flag: false, scale: 0.34, rot: -90 }); });
}

/** French windows with the cat flap the whole game is about. A fanlight like a cat's face over them. */
function door(k: TrackKit): void {
  const { x, y, w, h } = DOOR; k.group({ at: [x, y, 0] }, () => {
    k.box(w, h, 0.4, { mat: 'indoors', at: [0, 0, -7], solid: false }); k.blocker(w, h, 1, { at: [0, 0, 1] });
    k.deco(() => {
      for (const s of [-1, 1]) k.group({ at: [(s * w) / 4, 0, 0.4] }, () => { const q = w / 2 - 0.4; for (const [bx, by, bw, bh] of [[0, 0, q, 5.4], [0, h - 1.2, q, 1.2], [-q / 2 + 0.6, 0, 1.2, h], [q / 2 - 0.6, 0, 1.2, h], [0, h * 0.58, q, 0.6], [0, 5, 0.6, h - 6]]) k.box(bw, bh, bw > bh ? 0.9 : 0.84, flat(DUCKEGG, [bx, by, 0])); k.box(q - 1, h - 1, 0.15, { mat: 'glass', at: [0, 0.5, 0] }); k.ball(0.5, gloss(SUNNY, [-s * (q / 2 - 0.7), 9.4, 0.8])); });
      for (const s of [-1, 1]) k.cloth([s * (w / 2 - 0.5), h - 1, -2], [s * 5, h - 1, -2], [s * (w / 2 - 3), 0.4, -2], [s * (w / 2 - 0.5), 0.4, -2], { mat: 'cloth', tint: '#ff9f8a', folds: 6, wave: 0.6, sag: 0.4, seg: 10 });
      k.box(4.6, 4.2, 0.5, flat(CREAM, [6.4, 0.5, 1])); k.box(3.4, 3.2, 0.3, flat('#4a3a4f', [6.4, 0.7, 1.2])); k.box(w + 4, 0.7, 5, { mat: 'patio', at: [0, 0, 3.6] }); k.box(9, 0.25, 3.6, flat('#b9784a', [6, 0.7, 4]));
      S.awning(k, [0, h + 2, 1.7], { w: w + 5, d: 9, rise: 4, colors: ['#ff8f6b', '#fff3d9'], scale: 1, solid: false });
    });
    k.sign({ at: [6.4, 5.9, 1.05], size: [4.6, 1.3], text: 'CATS ONLY', fg: '#fff6df', font: 'hand' }); k.sign({ at: [6, 0.98, 4], rot: [-90, 0, 0], size: [8, 3], text: 'WIPE ALL FOUR', fg: '#fff3d9', font: 'hand' });
  });
  k.mover('cat flap', { solid: false, motion: (t, p, q) => { const s = Math.max(0, Math.sin(t * 0.7)) ** 8; p.set(x + 6.4, y + 3.9, 1.5); q.set(Math.sin(0.5 * s * Math.sin(t * 9) * 0.7), 0, 0, 1).normalize(); }, build: () => { slab(k, 3, 3.1, 0.18, gloss('#bfe4ee', [0, -3.1, 0])); } });
  k.light([x, y + 12, 9], '#ffc46a', { intensity: 0.9, radius: 34 });
}

// -------------------------------------------------------------------------------------------------- the patio

/** Everything stands in the two strips beside the road; nothing on it. */
export function furniture(k: TrackKit, back = false, gate = [11.2, 33]): void {
  const y = 5; toasts(k); fairyLights(k); odds(k, back); barbecue(k, [25, y, 36.6]); N.parasol(k, [47, y, 36.8], { scale: 0.62, colors: [RED, CREAM], seed: 1, solid: false }); k.cyl(4.4, 0.5, { ...flat(CREAM, [47, y + 4.2, 36.8]), sides: 22 }); k.cyl(0.5, 4.2, { ...flat(DUCKEGG, [47, y, 36.8]), sides: 8, solid: false }); k.cyl(1.9, 0.4, { ...flat(DUCKEGG, [47, y, 36.8]), sides: 12, solid: false });
  k.deco(() => { for (const [dx, r] of [[-7, 80], [7, -100]]) N.deckChair(k, [47 + dx, y, 37], { scale: 0.62, rot: r, seed: dx > 0 ? 1 : 0, colors: ['#ff9f5a', CREAM] }); N.deckChair(k, [73, y, 36.4], { scale: 0.7, rot: 160, seed: 2, colors: [BLUE, CREAM] }); N.deckChair(k, [81, y, 36.6], { scale: 0.7, rot: 195, seed: 0, colors: ['#6fc0a0', CREAM] }); k.cyl(1.5, 0.3, { ...flat(CREAM, [77, y + 2.4, 37]), sides: 14 }); k.cyl(0.25, 2.4, { ...flat('#8a5a34', [77, y, 37]), sides: 6 }); k.cyl(0.45, 1.2, { ...gloss('#ffb63f', [77.3, y + 2.7, 37]), r2: 0.6, sides: 10 }); }); k.spectator([73, y + 2.6, 36], 200, { coat: 3, pose: 'loaf' }); k.spectator([81, y + 2.6, 36.2], 190, { coat: 8, pose: 'sleep' });
  // pots and the garden bench along the wall
  k.deco(() => { S.bench(k, [38, y, 7], { scale: 0.62 }); for (const [x, s, plant] of [[21, 1.3, 'fern'], [26.6, 1, 'tulip'], [50, 1.2, 'daisy'], [55, 0.9, 'poppy'], [72, 1.4, 'fern'], [77, 1, 'daisy']] as [number, number, 'fern' | 'tulip' | 'daisy' | 'poppy'][]) N.flowerPot(k, [x, y, 7.6], { scale: s, plant, seed: Math.round(x) % 3 }); N.wateringCan(k, [31, y, 9], { scale: 0.7, rot: 60, color: '#6fc0a0' }); }); k.spectator([36, y + 2.9, 7], 0, { pose: 'sit' }); k.spectator([39.6, y + 2.9, 7], 10, { pose: 'wave' });
  // gateposts where the patio ends: two cypresses in pots
  for (const z of gate) { k.cyl(2, 3.4, { ...flat(TERRA, [10.6, y, z]), r2: 2.7, sides: 16 }); k.deco(() => N.cypress(k, [10.6, y + 3, z], { scale: 0.24 })); }
}

/** Fairy lights from the house to two poles and back, for later. */
function fairyLights(k: TrackKit): void {
  const P: V3[] = [[108, 34, 1.7], [87, 24, 43.6], [73, 32, 1.7], [57, 24, 43.6], [51, 30, 1.7]]; k.deco(() => { for (const i of [1, 3]) { k.cyl(0.45, 19, { mat: 'wood', at: [P[i][0], 5, P[i][2]], sides: 7 }); }
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], n = 13, q = (u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 3.6 * 4 * u * (1 - u), lerp(a[2], b[2], u)]; k.tube(Array.from({ length: 7 }, (_, j) => q(j / 6)), 0.09, { ...flat('#4a4560'), sides: 3, step: 6 }); for (let j = 1; j < n; j++) { const [x, y, z] = q(j / n); k.ball(0.52, { mat: 'bulb', tint: ['#ffd27a', '#ff9a7a', '#ffe9b0', '#9fe0cf'][(i + j) % 4], at: [x, y - 0.55, z], seg: 6 }); } } });
}
/** What stands about on a patio at the end of June. */
function odds(k: TrackKit, back: boolean): void {
  const y = 5; k.deco(() => {
    for (const [x, a] of [[80.4, 14], [82.2, -6]]) k.group({ at: [x, y, 6.4], rot: a }, () => { k.cyl(0.8, 3, gloss('#4f9a5a', [0, 0.5, -0.3], { sides: 9 })); slab(k, 1.5, 1.2, 2.7, gloss('#4f9a5a', [0, 0, 0.4])); k.torus(0.8, 0.17, flat(CREAM, [0, 3.5, -0.3], { sides: 4, seg: 10 } as object)); });
    for (const [x, z] of [[104, 6.4], [105.9, 7.3], [104.6, 8.4]]) { k.lathe([[0.75, 0], [0.8, 2], [0.42, 2.9], [0.42, 3.5]], { ...gloss('#fffaf0', [x, y, z]), sides: 9 }); k.cyl(0.46, 0.3, gloss(RED, [x, y + 3.45, z], { sides: 9 })); } S.newspapers(k, [100, y, 8.6], { scale: 0.5, rot: 20, solid: false } as object);
    // whoever is not old enough to race has been here with chalk
    k.group({ at: [47, y + 0.36, 18.6], rot: -90 }, () => { for (const [i, x, z] of [[1, 0, 0], [2, 0, 3.6], [3, 0, 7.2], [4, -1.9, 10.8], [5, 1.9, 10.8], [6, 0, 14.4], [7, -1.9, 18], [8, 1.9, 18], [9, 0, 21.6]]) { k.sign({ at: [x, 0, z], rot: [-90, back ? 0 : 180, 0], size: [2.7, 2.5], text: `${back ? 10 - i : i}`, fg: ['#e8574a', '#3f8fd0', '#d98a1f', '#4f9a5a'][i % 4], font: 'hand' }); for (const [dx, dz, w, d] of [[0, -1.75, 3.7, 0.16], [0, 1.75, 3.7, 0.16], [-1.8, 0, 0.16, 3.6], [1.8, 0, 0.16, 3.6]]) ((y) => k.quad([x + dx - w / 2, y, z + dz + d / 2], [x + dx + w / 2, y, z + dz + d / 2], [x + dx + w / 2, y, z + dz - d / 2], [x + dx - w / 2, y, z + dz - d / 2], { ...flat('#6fa8dc') }))(w > d ? 0.04 : 0); } });
    for (const [x, z, a, icon, size, fg] of [[63, 26.6, -80, 'cat', 5.4, '#ff8fba'], [54.6, 25.8, -104, 'fish', 5, '#4fa8d8'], [23, 27, -70, 'heart', 4, '#ff8fba'], [17.6, 24.4, -96, 'star', 4, '#e8a02f']] as [number, number, number, 'cat' | 'fish' | 'heart' | 'star', number, Hex][]) k.sign({ at: [x, y + 0.36, z], rot: [-90, a, 0], size: [size, size], icon, fg });
  });
  // where the toast comes down. It has got about
  k.deco(() => { const at: V3 = [20, -0.2, 53]; for (const [dx, h, dz, a, p] of [[0, 0.1, 0, 10, 4], [1.6, 0.3, 1, 70, -10], [-1.4, 0.3, 1.2, 130, 8], [0.4, 0.8, 0.8, 200, -14], [-0.6, 1.3, 0.2, 40, 22], [2.8, 0.1, -1.4, 100, 0]]) k.extrude([[-1, 0], [1, 0], [1, 1.3], [1.2, 1.6], [0.9, 2.1], [0, 2.25], [-0.9, 2.1], [-1.2, 1.6], [-1, 1.3]], 0.4, flat('#d79a54', [at[0] + dx, at[1] + h + 0.2, at[2] + dz], { rot: [-90 + p, a, 0] })); });
  notice(k, { at: [15.4, -0.4, 55], rot: 24, w: 6.6, posts: 1.7, tilt: -3, lines: [['TOAST', 1.5], ['mind your heads', 1]] });
  for (const [x, z] of [[17.4, 51.8], [22.8, 55.4], [24.2, 52]]) N.bird(k, [x, -0.3, z], { scale: 0.5, rot: x * 60, seed: Math.round(x) % 3, solid: false } as object);
}

/** Breakfast Dash is going on in there: every five seconds (the first time during the countdown) the toaster wins. Out of the window, off the parasol, onto the grill; the slice before it goes over the wall. */
function toasts(k: TrackKit): void {
  const at: V3[] = [[61, 20, -4], [48.4, 19, 32.6], [25, 12, 36.6], [20, -3, 53]], up = [7.5, 5, 6].map((h, i) => Math.sqrt(112 * (Math.max(at[i][1], at[i + 1][1]) + h - at[i][1]))), lasts = up.map((v, i) => (v + Math.sqrt(v * v + 112 * (at[i][1] - at[i + 1][1]))) / 56);
  const from = [0, lasts[0], 5 + lasts[0] + lasts[1]], clock = (t: number) => mod(t + 2.4, 5);
  for (let n = 0; n < 2; n++) k.mover(`toast ${n}`, { solid: false, motion: (t, p, q) => {
    const u = mod(t + 2.4 + n * 5, 10), i = u < from[1] ? 0 : u < from[2] ? 1 : 2, f = Math.min(u - from[i], lasts[i]), s = f / lasts[i], a = at[i], b = at[i + 1];
    p.set(lerp(a[0], b[0], s), a[1] + up[i] * f - 28 * f * f, lerp(a[2], b[2], s)); q.setFromEuler(E.set((i ? 2 : 4) * Math.PI * s, 0.5 + n, 0));
  }, build: () => H.toast(k, [0, 0, 0], { on: n ? 'jam' : 'butter', scale: 1.9 }) });
  k.zone('trigger', [75, 11, 22], [72, 14, 20], { name: 'sfx:toaster', when: (t) => clock(t) < 0.5 }); k.spectator([53.4, 7.7, 36.8], -90, { coat: 5, pose: 'sit' });
}

/** Shaped like a cat, of course. Something is burning on it. */
function barbecue(k: TrackKit, at: V3): void {
  k.group({ at, rot: 180 }, () => { for (const a of [40, 160, 280]) k.tube([[0, 4, 0], [2.6 * Math.sin(a * RAD), 0, 2.6 * Math.cos(a * RAD)]], 0.25, { ...flat('#4a4560'), straight: true, sides: 6, step: 99 }); k.lathe([[0, 3.4], [2.2, 3.8], [3.1, 5], [3.3, 6]], { ...gloss(RED), sides: 20 }); k.cyl(3.2, 0.25, { ...flat('#ff8d2e', [0, 5.7, 0]), mat: 'ember', sides: 18 }); for (let i = -2; i <= 2; i++) k.box(0.18, 0.18, 6, flat('#4a4560', [i * 1.1, 6.1, 0])); k.deco(() => { for (let i = 0; i < 4; i++) N.fish(k, [-1.6 + i * 1.1, 6.7, i % 2 ? 0.6 : -0.5], { scale: 0.32, kind: 'gold', rot: [0, 90, 90], color: ['#c98a4a', '#b3703a', '#3a2f3a', '#c98a4a'][i] }); }); k.group({ at: [0, 6.2, 3.1], rot: [68, 0, 0] }, () => { k.ball(3.3, { ...gloss(RED), part: 0.5, squash: 0.7, seg: 18 }); for (const s of [-1, 1]) k.cone(0.9, 1.6, gloss(RED, [s * 1.8, 1.4, 0], { rot: [0, 0, -s * 28], sides: 6 })); }); });
  for (let i = 0; i < 3; i++) k.mover(`smoke ${i}`, { solid: false, motion: (t, p, q) => { const u = (((t / 5 + i / 3) % 1) + 1) % 1; p.set(at[0] - 7 * u * u, at[1] + 7 + 15 * u, at[2] - 1.5 * Math.sin(u * 5 + i)); q.set(0, 0, Math.sin(u * 2), Math.cos(u * 2)); }, build: () => k.ball(1.1 + i * 0.35, { mat: 'steam', seg: 10, squash: 0.8 }) });
}

// ------------------------------------------------------------------------------------------------ beyond the fence

/** Neighbours, trees, hills, and the evening behind them. All of it far enough away to keep its shadow to itself. */
export function beyond(k: TrackKit): void {
  k.deco(() => {
    k.box(1500, 1, 1500, { mat: 'meadow', at: [-20, -2.6, 110], world: true });
    // hills, one behind the other, each a little paler
    const hill = (x: number, z: number, w: number, h: number, c: Hex) => k.ball(1, { mat: 'flat', tint: c, at: [x, -h * 0.12, z], seg: 26, part: 0.5, scale: [w, h, w * 0.5] });
    hill(-420, 620, 280, 96, '#a9cf83'); hill(-60, 700, 320, 128, '#bfdca0'); hill(330, 640, 260, 104, '#a3c97c'); hill(-690, 300, 240, 92, '#b1d48c'); hill(-640, -40, 260, 110, '#bfdca0'); hill(640, 380, 250, 100, '#b9d898'); hill(690, 40, 240, 118, '#a9cf83'); hill(110, 560, 170, 52, '#8fbd66');
    // our neighbours
    for (const [x, z, r, w, f, c, q] of [[-262, 60, 90, 74, 2, '#ffe3b8', '#d9604e'], [-268, 188, 78, 62, 2, '#d9ecf0', '#8f6fa8'], [-150, 336, 188, 78, 2, '#f9d2c0', '#5f8fa8'], [-32, 344, 176, 66, 3, '#fff3dc', '#d9694a'], [70, 338, 184, 72, 2, '#cfe6c4', '#a8604a'], [256, 250, -100, 74, 2, '#ffd9a8', '#5f8fa8'], [262, 118, -88, 70, 3, '#fbe2d0', '#d9604e'], [-120, -112, 0, 84, 2, '#e9dcf4', '#c0605a']] as [number, number, number, number, number, Hex, Hex][]) S.house(k, [x, -1, z], { scale: 1.5, w, d: 44, rot: r, floors: f, color: c, roofColor: q, roof: 'gable', timber: false, lit: 0.35, mural: false }); // the murals would face away from us and still take most of the sheet all signs share
    // their trees look over the fence
    for (const [x, z, s, kind, seed] of [[-226, 8, 1.5, 0, 0], [-232, 118, 1.7, 1, 0], [-222, 236, 1.6, 0, 2], [-196, 300, 1.4, 2, 0], [-96, 312, 1.5, 3, 0], [-70, 330, 1.2, 0, 1], [20, 318, 1.5, 1, 1], [128, 330, 1.7, 0, 0], [196, 300, 1.5, 4, 0], [214, 196, 1.6, 0, 1], [222, 60, 1.7, 2, 1], [206, 4, 1.5, 0, 2], [-60, -92, 1.6, 0, 0], [-176, -88, 1.6, 4, 1], [-210, -70, 1.5, 1, 0]]) {
      const at: V3 = [x, -1.5, z], o = { scale: s, seed, rot: x * 7, solid: false }; if (kind === 0) N.tree(k, at, { ...o, leaf: ['#7cbc46', '#93c750', '#a9cf4e'][seed] }); else if (kind === 1) N.birch(k, at, o); else if (kind === 2) N.pine(k, at, o); else if (kind === 3) N.cherryTree(k, at, o); else N.cypress(k, at, o);
    }
    // the windmill on its hill
    k.cyl(13, 40, { ...flat('#fff3dc', [-250, 74, 600]), r2: 9, sides: 14 }); k.cone(10.6, 12, { ...flat(RED, [-250, 114, 600]), sides: 14 });
  });
  k.mover('sails', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-247, 112, 588); q.set(0, 0, Math.sin(t * 0.18), Math.cos(t * 0.18)); }, build: () => { for (let i = 0; i < 4; i++) k.group({ rot: [0, 180, i * 90 + 20] }, () => { k.box(1.3, 36, 0.8, flat('#b9784a')); k.box(7, 25, 0.4, flat(CREAM, [4, 10, 0])); }); } });
  k.mover('balloon', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-120 + 70 * Math.sin(t * 0.021), 150 + 5 * Math.sin(t * 0.33), 470); q.set(0, Math.cos(0.08 * Math.sin(t * 0.2)), 0, Math.sin(0.08 * Math.sin(t * 0.2))); }, build: () => {
    k.lathe([[0, 34], [9, 33], [20, 27], [27, 16], [28, 6], [24, -6], [15, -18], [7, -26], [5, -28]], { ...flat('#ff9a4a'), sides: 16 }); for (const s of [-1, 1]) { k.cone(8.6, 15, flat('#ff9a4a', [s * 15, 25, 0], { rot: [0, 0, -s * 26], sides: 10 })); k.ball(2.4, flat('#4a3048', [s * 9, 12, 26.4], { scale: [1, 1.3, 0.4] })); for (const r of [-1, 1]) k.box(12, 0.8, 0.8, flat('#4a3048', [s * 19, 5 + r * 1.6, 23], { rot: [0, s * 32, r * s * 8] })); }
    k.ball(1.8, flat('#ff7f92', [0, 6, 28], { scale: [1.2, 0.8, 0.5] })); k.lathe([[27.6, -1], [28.4, -0.6], [28, 3], [27.4, 4]], { ...flat(CREAM), sides: 16 }); k.box(9, 7, 9, { ...flat('#c98a4a', [0, -44, 0]), round: 1.4 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.35, 14, { ...flat('#4a3048', [x * 4, -38, z * 4]), sides: 4 });
  } });
}
