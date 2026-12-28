// Bad Manors, part 12: what there is to pick up, to knock over and to run across, who is watching, what one hears where, and the cameras before the start.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import type { KnockName } from '../props/knockables.ts';
import { BALCONY, BALL, CASKET, CHIM, CLIMB, CRYPT, DANCE, DOWN, GREEN, HALL, LAMPS, LAND, LEAP, LOFT, PANTRY, SCENE, STEPS, TABLE, TOWER, YARD, ZL, beside, out } from './manors_plan.ts';
import type { Step } from './manors_plan.ts';

const PAD = { color: '#ffcf73', color2: '#fff3c2' };
/** Where a path is after so many of its steps, `d` to the left of it. */
const on = (P: readonly Step[], i: number, d = 0): { at: V3; yaw: number } => beside(P, d, 9999, i)[0];
const row = (k: TrackKit, P: readonly Step[], i: number, count: number, gap: number, lift = 0): void => { const { at, yaw } = on(P, i); k.items([at[0], at[1] + lift, at[2]], yaw, { count, gap }); };
const trail = (k: TrackKit, P: readonly Step[], d: number, count: number, lift?: number): void => { k.kibble(beside(P, d).map((q) => q.at), count, lift); };
const along = (k: TrackKit, P: readonly Step[], d: number, every: number, from: number, names: readonly KnockName[]): void => beside(P, d, every, from).forEach(({ at, yaw }, i) => knock(k, names[i % names.length], at, { rot: yaw + i * 40, scale: 1.25 }));

export function goodies(k: TrackKit): void {
  const graves = YARD.part('graves', 'bank'), stair = CLIMB.part('foot', 'high'), green = DOWN.part('landing', 'roots'), nave = DOWN.part('crypt', 'bend'), out = DOWN.part('exit', 'up');
  row(k, graves, 16, 5, 2.7); row(k, DANCE.pts, 6, 5, 2.6); k.items([78, STEPS, ZL], -90, { count: 4, gap: 2.6 }); row(k, green, 9, 5, 2.6); row(k, nave, 12, 5, 2.6);
  k.items([107, BALL + 8, 145], 180, { count: 3, gap: 2.6 }); row(k, SCENE.pts, 11, 3, 2.4); row(k, PANTRY.pts, 7, 2, 2.4, 0.7); // for whoever took the trouble

  const pad = (P: readonly Step[], i: number, w: number, pitch = 0, lift = 0.09): void => { const { at, yaw } = on(P, i); k.boostPad([at[0], at[1] + lift, at[2]], [pitch, yaw, 0], { w, l: 6, ...PAD }); };
  pad(YARD.pts, YARD.pts.length - 5, 9); pad(PANTRY.pts, 5, 3.4, -8, 0.4); pad(DOWN.pts, 5, 6); pad(out, 4, 6, -12); k.boostPad([LEAP + 5, LOFT + 0.06, ZL], -90, { w: 6, l: 6, ...PAD }); k.boostPad([107, BALL + 0.09, 40], 180, { w: 6, l: 6, ...PAD });

  trail(k, graves.slice(3, 13), 4.2, 4); trail(k, graves.slice(12, 24), -4.2, 4); for (const s of [-1, 1]) k.kibble([[s * 11.8, LAND, 257], [s * 13.4, LAND, 266]], 2);
  trail(k, DANCE.pts.slice(3, 16), -3, 6); k.kibble([[107, TABLE, 108], [107, TABLE, 66]], 5); k.kibble([[104, BALL, 112], [107, BALL, 96], [107, BALL, 60]], 4); trail(k, stair.slice(8, 40), 3.6, 7);
  k.kibble([[-22, 53.4, ZL], [-40, 51.6, ZL], [-58, 45, ZL], [-72, 36, ZL]], 5, 0); trail(k, green.slice(9, 24), 3.6, 5); trail(k, nave, -3, 6); trail(k, out.slice(6), 2.6, 3); trail(k, SCENE.pts.slice(5, 24), -1.6, 5);
  for (const [x, y, z] of LAMPS) k.kibble([[x - 2, y, z + 2], [x + 2, y, z - 2]], 2, 3.4); k.kibble([[CHIM.x, 22, 19], [CHIM.x, 38, 19]], 4, 0);
}

export function crockery(k: TrackKit): void {
  for (const s of [-1, 1]) { along(k, YARD.pts, s * 6.9, 6, s > 0 ? 9 : 12, ['pot', 'lantern', 'plant']); along(k, DOWN.part('landing', 'roots'), s * 6.7, 4, s > 0 ? 6 : 8, ['pot', 'plant', 'jar']); along(k, DOWN.part('crypt', 'bend'), s * 6.6, 5, s > 0 ? 3 : 5, ['vase', 'candle', 'goblet', 'book']); along(k, CLIMB.part('foot', 'top'), -5.6, 8, s > 0 ? 9 : 13, ['book', 'bottle', 'clock']); }
  const { z0, z1 } = { z0: 60, z1: 117 }; for (const s of [-1, 1]) knockRow(k, s > 0 ? ['goblet', 'bowl', 'candle', 'glass'] : ['glass', 'candle', 'goblet', 'fruit'], [107 + s * 5.9, TABLE, z1 - (s > 0 ? 0 : 3.4)], [107 + s * 5.9, TABLE, z0 + (s > 0 ? 3.4 : 0)], 8, { scale: 1.2 });
  for (const s of [-1, 1]) { knock(k, 'vase', [s * 7.4, HALL, 180], { scale: 1.6 }); knock(k, 'figurine', [s * 7.6, HALL, 198], { scale: 1.5 }); knock(k, 'vase', [s * 7.4, LAND, 272.6], { scale: 1.6, look: 1 }); knock(k, 'goblet', [BALCONY[0] + 11, LAND, BALCONY[2] + s * 4.8], { scale: 1.2 }); }
  for (const [i, x] of [46, 30, 15].entries()) knock(k, (['jar', 'bottle', 'jar'] as const)[i], [x, LOFT, ZL + (i % 2 ? -5.6 : 5.6)], { scale: 1.3 }); // jam, mostly
}

/** The other guests: living ones, all of them on a warm seat with a good view. */
export function audience(k: TrackKit): void {
  const S = (x: number, y: number, z: number, yaw: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave', coat: number): void => { k.spectator([x, y, z], yaw, { pose, coat }); };
  for (const [i, [x, z]] of SEATED.entries()) S(x[0], x[1], x[2], z, (['sit', 'wave', 'loaf', 'sit', 'sleep'] as const)[i % 5], (i * 5) % 12);
}
const GLASS = DOWN.part('landing', 'roots'), SEATED: [V3, number][] = [
  [[12.2, 0.3, 30], -100], [[-12.4, 0.3, 56], 100], [[12.6, 0, 88], -120], // between the stones
  [[-20.4, HALL, 186], 120], [[20.6, HALL, 214], -120], [[-24, LAND, 270], 140], [[24, LAND, 270], -140],
  [[57.5, BALL, 226], 150], [[112, BALL, 225], 200], [[121, BALL, 173], -80], [[121, BALL, 150], -70],
  [[96.5, BALL, 134], 130], [[118, BALL, 134], -130],
  [[90, BALL, 6], 60], [[TOWER[0], BALL, 6], 40],
  [[52, LOFT, ZL + 5.4], 160], [[0, LOFT, ZL - 5.6], 20],
  [on(GLASS, 5, 7.6).at, 200], [on(GLASS, 17, -7.4).at, 60],
  [[-72.5, CRYPT + 2.12, -120], 30], [[-38.5, CRYPT + 2.12, -120], 30], [[-55.5, CRYPT + 2.12, -96], 200],
];

/** What one hears where. A zone stands a little before the thing, because the cat is fast and the sound is not. */
export function noises(k: TrackKit): void {
  const at = (name: string, p: V3, size: V3, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', [p[0], p[1] + size[1] / 2, p[2]], size, { name: `sfx:${name}`, ...(when ? { when } : {}) }); };
  at('ghost', [0, 0, 40], [30, 16, 5]); at('thunder', [0, 0, 98], [30, 16, 5]); at('organSting', [0, HALL, 164], [20, 14, 4]); at('creak', [0, HALL, 208], [24, 12, 5]);
  at('knockWood', on(DOWN.part('crypt', 'nave'), 2).at, [5, 14, 30], (_t, c) => c.finalT < 0 && c.leaderLap < 2); at('creak', on(DOWN.part('nave', 'vigil'), 6).at, [5, 14, 30], (_t, c) => c.finalT < 0 && c.leaderLap === 2);
  at('bell', [107, BALL, 30], [18, 26, 4]); at('toaster', [16, LOFT, ZL], [4, 12, 20]); at('bubbleIn', [-72, GREEN, ZL], [5, 60, 30]); at('monsterYawn', on(DOWN.part('crypt', 'vigil'), 8).at, [6, 14, 30], (t, c) => { const s = out(t, c); return s > 2 && s < 9; });
}

export function cameras(k: TrackKit): void {
  k.flyover(
    { from: [-150, 24, 96], to: [-58, 44, 22], lookFrom: [0, 34, 40], lookTo: [30, 30, 96], dur: 3.6 }, // the house, and what grows on it
    { from: [48, 34, 222], to: [66, 30, 158], lookFrom: [84, 20, 186], lookTo: [92, 17, 178], dur: 3.4 }, // the ball
    { from: [-84, CRYPT + 6, -108], to: [-14, CRYPT + 5, -108.6], lookFrom: CASKET, lookTo: [CASKET[0], CASKET[1] + 5, CASKET[2]], dur: 3.4 }, // who is it for?
    { from: [16, 20, -14], to: [0, 7.5, -13], lookFrom: [0, 20, 130], lookTo: [0, 12, 120], dur: 3.2 },
  );
}
