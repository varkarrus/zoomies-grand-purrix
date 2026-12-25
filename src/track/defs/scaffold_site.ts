// Scaffold Scramble: the building site round the start straight, the signs, and the warm air over the yard.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { board, Sticks } from './scaffold_parts.ts';
import { H, TIP_X } from './scaffold_plan.ts';
import { WARM } from './scaffold_race.ts';
import { awake } from './scaffold_sights.ts';

/** South of the start straight: offices, conveniences, and the state of affairs. */
export function site(k: TrackKit): void {
  const hut = (at: V3, rot: number, mat: string, text: string): void => { k.group({ at, rot }, () => {
    k.box(22, 8.8, 9, { mat, top: 'hutTop', at: [0, 0.5, 0], round: 0.2 }); for (const x of [-10.9, 10.9]) for (const z of [-4.4, 4.4]) k.box(0.7, 9.4, 0.7, { mat: 'dark', at: [x, 0, z], solid: false }); for (const x of [-6.4, 1]) { k.box(5.4, 3.6, 0.2, { mat: 'pane', at: [x, 3.6, 4.5], solid: false }); k.box(6, 0.4, 0.5, { mat: 'white', at: [x, 3.2, 4.6], solid: false }); }
    k.box(3.8, 7.2, 0.3, { mat: 'white', at: [7.2, 0.6, 4.5], solid: false }); k.box(1.3, 1.5, 0.2, { mat: 'dark', at: [7.2, 0.8, 4.7], solid: false }); k.sign({ at: [-2.6, 8.35, 4.62], size: [11, 1.7], text, fg: '#fff6e6', bg: '#3b2f55', font: 'display' }); // every office door has a cat flap
  }); };
  hut([104, -0.1, -121], 4, 'hut', 'SITE OFFICE'); hut([107, 9.3, -121.6], -2, 'hut3', 'NAP ROOM'); hut([76, -0.1, -123], -7, 'hut2', 'CANTUNA'); k.stairs({ w: 3.4, rise: 9.4, run: 12, steps: 9, mat: 'plankEnd', at: [118.6, -0.1, -108.6], rot: 180 });
  for (const [x, y, z, yaw, pose] of [[100, 18.6, -119, 20, 'wave'], [111, 18.6, -119, -20, 'loaf'], [75, 9.2, -120.4, 15, 'sit']] as const) k.spectator([x, y, z], yaw, { pose });
  k.prop('loo', () => { k.box(4.6, 8.6, 4.6, { mat: 'boardblue', round: 0.3 }); k.box(4.9, 0.9, 4.9, { mat: 'white', at: [0, 8.4, 0], round: 0.4 }); k.box(3.5, 7, 0.2, { mat: 'white', at: [0, 0.5, 2.3], solid: false }); k.cyl(0.28, 2, { mat: 'dark', at: [1.5, 9, -1.5], sides: 6, solid: false }); });
  for (const [x, z, r] of [[134, -113.4, 6], [146, -113.6, 10]] as const) { k.place('loo', { at: [x, -0.1, z], rot: r }); k.group({ at: [x, -0.1, z], rot: r }, () => { k.sign({ at: [0, 5.6, 2.46], size: [1.9, 1.9], icon: 'paw', fg: '#4aa9de' }); k.sign({ at: [0, 8.05, 2.5], size: [4.4, 1], text: 'PAWTALOO', fg: '#fff6e6', bg: '#2c6f9e', font: 'display' }); }); }
  board(k, [160, -0.1, -109], 66, 13, 10.8, 4.4, 'white', () => { k.box(13, 2.6, 0.2, { mat: 'orange', at: [0, 12.6, 0.3], solid: false }); k.sign({ at: [0, 13.9, 0.45], size: [12, 2.1], text: 'SAFETY FIRST', fg: '#fff6e6', font: 'display' }); k.sign({ at: [0, 11.2, -0.3], rot: 180, size: [9.6, 2.4], text: 'SAFETY LAST', fg: '#3b2f55', font: 'display' }); k.sign({ at: [-2.6, 7.8, 0.3], size: [7, 5.4], text: 'DAYS\nSINCE\nLAST CAT', fg: '#3b2f55', font: 'display' }); k.box(3.9, 5, 0.3, { mat: 'dark', at: [3.9, 5.2, 0.3], round: 0.2 }); });
  board(k, [124, -0.1, -110], 38, 11.4, 7.6, 3.4, 'plankEnd', () => { k.box(10.4, 6.6, 0.2, { mat: 'blueprint', at: [0, 3.9, 0.22], solid: false }); k.sign({ at: [-1.9, 7.2, 0.4], size: [5.4, 5.4], icon: 'cat', fg: '#eaf6ff' }); k.sign({ at: [2.9, 8.7, 0.4], size: [3.6, 1.2], text: 'FIG. 1', fg: '#eaf6ff', font: 'hand' }); k.sign({ at: [2.9, 6.4, 0.4], size: [3.8, 2], text: 'NOT TO\nSCALE', fg: '#eaf6ff', font: 'hand' }); });
  S.cementMixer(k, [66, -0.1, -117], { scale: 0.55, rot: 24 }); S.pallet(k, [58, -0.1, -118], { scale: 0.5, rot: 12, n: 3 }); for (const [x, z, r] of [[51, -117, 30], [54.4, -119, -20], [52.6, -115.4, 80]] as const) S.sack(k, [x, -0.1, z], { scale: 0.5, rot: r });
  // spare pipes, taken
  for (const [x, y] of [[-3.3, 3.2], [3.3, 3.2], [0, 8.9]] as const) k.group({ at: [236, -0.1, -113], rot: 74 }, () => { k.lathe([[2.5, 0], [3.2, 0], [3.2, 16], [2.5, 16], [2.5, 0]], { mat: 'concrete', at: [x, y, -8], rot: [90, 0, 0], sides: 16 }); if (x >= 0) k.spectator([x, y - 2.5, 6.2], 74 + (y > 5 ? 10 : -8), { pose: y > 5 ? 'sit' : 'loaf' }); });
}

/** What everybody can read from the start line, and nobody obeys. */
export function noDiving(k: TrackKit): void {
  const y = H.tip - 14.5, s = new Sticks(); k.group({ at: [TIP_X - 0.6, y, -50], rot: 90 }, () => { k.box(21, 11, 0.6, { mat: 'paint', tint: '#e8443a', solid: false, round: 0.2 }); k.box(19.8, 9.8, 0.2, { mat: 'white', at: [0, 0.6, 0.26], solid: false, round: 0.2 }); k.sign({ at: [0, 5.5, 0.42], size: [19.4, 9.6], text: 'NO\nDIVING', fg: '#e8443a', font: 'display' }); });
  // and once more for those who are standing on it
  k.tube([[TIP_X - 3, H.tip - 0.9, -46.2], [TIP_X - 3, H.tip - 0.7, -43], [TIP_X - 3, H.tip + 2.6, -43]], 0.2, { mat: 'white', sides: 6, solid: false }); k.group({ at: [TIP_X - 3.3, H.tip + 3.6, -43], rot: -90 }, () => k.deco(() => { k.box(4.7, 3.1, 0.16, { mat: 'paint', tint: '#e8443a', at: [0, -1.55, 0], round: 0.06 }); for (const r of [0, 180]) k.group({ rot: r }, () => { k.box(4.3, 2.7, 0.06, { mat: 'white', at: [0, -1.35, 0.08] }); k.sign({ at: [0, 0, 0.14], size: [4.2, 2.6], text: 'NO\nDIVING', fg: '#e8443a', font: 'display' }); }); }));
  for (const q of [-1, 1]) s.add([TIP_X - 0.6, y + 11, -50 + q * 8], [TIP_X - 0.6, H.tip - 0.5, -50 + q * 3.6], 0.16); s.done(k, 'cable');
}

/** Where pigeons circle there is lift: two such places, and between them the longest way down. The birds leave when the hill wakes up. */
export function thermals(k: TrackKit): void {
  WARM.forEach(([x, z], i) => {
    k.mover(`flock${i}`, { solid: false, motion: (t, p, q, c) => { const u = Math.max(0, awake(t, c) - 0.5 - i * 0.4); if (u > 5) p.set(0, -900, 0); else p.set(x - 9 * u * u, 16 * u + 4 * u * u, z + 5 * u * u); q.set(0, Math.sin(-t * 0.55 + i), 0, Math.cos(-t * 0.55 + i)); }, build: () => {
      for (let n = 0; n < 9; n++) { const a = n * 2.4, r = 9 + (n % 3) * 2.2, y = 92 + n * 3.6; k.group({ at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, (a * 180) / Math.PI - 90, 16] }, () => { k.ball(0.5, { mat: 'white', scale: [0.8, 0.7, 1.7], seg: 7 }); for (const w of [-1, 1]) k.extrude([[0, -0.5], [w * 1.7, -0.1], [w * 2.9, -0.7], [w * 1.6, 0.6], [0, 0.6]], 0.08, { mat: n % 2 ? 'white' : 'tube', rot: [-90, 0, w * 12] }); }); }
    } });
    k.mover(`warm${i}`, { solid: false, motion: (t, p, q) => { p.set(x, 0, z); q.set(0, Math.sin(-t * 0.8), 0, Math.cos(-t * 0.8)); }, build: () => { for (const o of [0, 180]) k.tube(Array.from({ length: 26 }, (_, j): V3 => { const a = (o + j * 24) / 57.3, r = 11 - j * 0.12; return [Math.sin(a) * r, 84 + j * 1.75, Math.cos(a) * r]; }), 0.24, { mat: 'warm', sides: 4, step: 2 }); } });
  });
}
