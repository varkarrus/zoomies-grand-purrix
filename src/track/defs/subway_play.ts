// MIND THE CAT, part 14: everything that ought to stand still and will not. All of it stands where cats run; none of it slows them down.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as SP from '../props/street.ts';
import * as K from '../props/knockables.ts';
import { BED, DECK, HALL, line, STREET } from './subway_line.ts';
import { KJ, RX } from './subway_far.ts';
import { mainOff, sandY } from './subway_places.ts';
import { BLUE, CREAM, GINGER, INK, RED, TEAL, YELLOW } from './subway_look.ts';
import { BRASS } from './subway_parts.ts';

function kinds(k: TrackKit): void {
  const g = <T extends object>(tint: Hex, o?: T) => ({ mat: 'gloss', tint, ...o } as { mat: string; tint: Hex } & T), P = <T extends object>(tint: Hex, o?: T) => ({ mat: 'paint', tint, ...o } as { mat: string; tint: Hex } & T);
  ([RED, TEAL, GINGER] as Hex[]).forEach((c, i) => k.knockKind(`case${i}`, { radius: 0.95, height: 1.9, sound: 'wood', build: () => { // left unattended for one minute
    k.box(1.9, 1.35, 0.75, g(c, { round: 0.12 })); for (const x of [-0.6, 0.6]) k.box(0.16, 1.4, 0.8, P('#5a4030', { at: [x, -0.01, 0] })); k.tube([[-0.34, 1.34, 0], [-0.3, 1.68, 0], [0.3, 1.68, 0], [0.34, 1.34, 0]], 0.07, P('#5a4030', { sides: 5, step: 0.3 })); k.cyl(0.3, 0.05, P([YELLOW, CREAM, BLUE][i], { at: [0.1, 0.7, 0.39], rot: [90, 0, 0], sides: 10 })); for (const x of [-0.8, 0.8]) for (const y of [0.12, 1.2]) k.box(0.26, 0.24, 0.84, g(BRASS, { at: [x, y - 0.1, 0] }));
  } }));
  k.knockKind('latte', { radius: 0.5, height: 1.5, sound: 'paper', build: () => { k.cyl(0.36, 1.2, P(CREAM, { r2: 0.5, sides: 12 })); k.cyl(0.43, 0.5, P('#a8612f', { at: [0, 0.4, 0], r2: 0.5, sides: 12 })); k.cyl(0.55, 0.16, P(INK, { at: [0, 1.2, 0], sides: 12 })); k.cyl(0.4, 0.12, P(INK, { at: [0, 1.34, 0], sides: 12 })); k.ball(0.14, P(CREAM, { at: [0, 0.62, 0.47], scale: [1, 0.8, 0.4], seg: 6 })); } });
  k.knockKind('wet floor', { radius: 0.8, height: 2.3, sound: 'plastic', build: () => { for (const s of [-1, 1]) k.group({ at: [0, 0, s * 0.42], rot: [-s * 11, s > 0 ? 0 : 180, 0] }, () => { k.extrude([[-0.75, 0], [0.75, 0], [0.55, 2.2], [-0.55, 2.2]], 0.09, g(YELLOW)); k.ball(0.22, P(INK, { at: [0.12, 1.42, 0.06], scale: [1.1, 1, 0.3], seg: 8 })); for (const e of [-1, 1]) k.cone(0.09, 0.2, P(INK, { at: [0.12 + e * 0.14, 1.56, 0.06], sides: 4 })); k.box(0.62, 0.24, 0.05, P(INK, { at: [-0.1, 0.95, 0.06], rot: [0, 0, 28] })); for (const [x, y, r] of [[-0.42, 0.72, 50], [-0.2, 0.66, 20], [0.3, 0.98, -40], [0.42, 1.12, -70]]) k.box(0.1, 0.36, 0.05, P(INK, { at: [x, y, 0.06], rot: [0, 0, r] })); }); } });
  k.knockKind('post', { radius: 0.5, height: 2.5, sound: 'metal', build: () => { k.lathe([[0.62, 0], [0.62, 0.12], [0.2, 0.3], [0.11, 0.5], [0.11, 2.05], [0.24, 2.12], [0.24, 2.22]], g(BRASS, { sides: 10 })); k.ball(0.26, g(BRASS, { at: [0, 2.38, 0], seg: 9 })); for (const s of [-1, 1]) k.cone(0.1, 0.22, g(BRASS, { at: [s * 0.13, 2.54, 0], sides: 4 })); } });
  k.knockKind('mews', { radius: 0.85, height: 1.5, sound: 'paper', build: () => { for (let i = 0; i < 5; i++) k.box(1.5, 0.27, 1.1, { mat: 'news', at: [(i % 2) * 0.08, i * 0.28, 0], rot: (i * 7) % 11 - 5 }); k.box(0.12, 1.45, 1.16, P(RED, { at: [0.04, 0, 0] })); } });
  k.knockKind('castle', { radius: 0.95, height: 2.2, sound: 'soft', build: () => { k.cyl(0.95, 1, P('#e8b45c', { r2: 0.78, sides: 12 })); k.cyl(0.6, 0.62, P('#f2c270', { at: [0, 1, 0], r2: 0.5, sides: 10 })); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; k.box(0.26, 0.26, 0.26, P('#f2c270', { at: [Math.sin(a) * 0.68, 1, Math.cos(a) * 0.68], rot: (a * 180) / Math.PI })); } k.cyl(0.04, 0.8, P(INK, { at: [0, 1.6, 0], sides: 4 })); k.box(0.5, 0.3, 0.04, P(RED, { at: [0.27, 2.08, 0] })); } });
  k.knockKind('bun', { radius: 0.95, height: 1.5, sound: 'soft', build: () => { const c: Hex = '#d9894a'; k.ball(0.95, P(c, { at: [0, 0.6, 0], scale: [1.15, 0.66, 0.85], seg: 12 })); k.ball(0.46, P(c, { at: [0.82, 0.95, 0], seg: 10 })); for (const s of [-1, 1]) { k.cone(0.2, 0.4, P('#b8642f', { at: [0.8, 1.3, s * 0.24], rot: [-s * 14, 45, 0], sides: 4 })); k.box(0.06, 0.05, 0.2, P(INK, { at: [1.24, 1, s * 0.17] })); } for (const x of [-0.45, 0, 0.42]) k.box(0.16, 0.08, 0.8, P('#ffe0a6', { at: [x - 0.1, 1.17, 0], rot: [0, 22, 0] })); } });
}

/** What stands where. */
export function play(k: TrackKit): void {
  kinds(k); const at = (kind: string, p: V3, rot = 0, scale = 1): void => void k.knock(kind, p, { rot, scale });
  const on = (kind: string, u: number, off: number, rot: number, scale = 1): void => at(kind, line(u, mainOff(u) + off, 0.02), rot, scale);
  // ticket hall: the queue, before and after
  for (let i = 0; i < 4; i++) at('post', [6.4, HALL, -36 + i * 5.5]); for (const [x, z, r, c] of [[-5.6, -16, 30, 0], [-6.2, -13.6, -12, 1], [4.8, 22, 200, 2]]) at(`case${c}`, [x, HALL, z], r);
  // the milk bar, where the inside line is
  for (const [a, r] of [[36, 19.2], [48, 19.8], [61, 19.2], [76, 19.9]]) at('latte', [-25 + r * Math.cos((a * Math.PI) / 180), HALL, 70 + r * Math.sin((a * Math.PI) / 180)], a); at('wet floor', [-46.4, HALL, 88], 150);
  // platform 1: all of this was here first
  for (const [x, z, c, r] of [[-54.6, -27, 0, 70], [-55.2, -29.6, 1, 100], [-54.8, -48, 2, 85], [-45.4, -68, 0, 95], [-44.9, -70.6, 2, 60]]) at(`case${c}`, [x, 0, z], r); at('latte', [-52.8, 0, -58.5]); at('latte', [-53.6, 0, -60.4]); at('wet floor', [-46.6, 0, -84], 20);
  // the dark: bundles of tomorrow's paper; Litter Square: public works
  on('mews', 137, 4.1, 20); on('mews', 139.2, 3.6, -8); on('mews', 171, -4, 40); for (const [u, off] of [[206, 4.2], [209, 3.4], [228, -4.4], [247, -3.8], [250, -4.6], [271, 4.2]]) at('castle', line(u, mainOff(u) + off, Math.max(0.05, sandY(u, mainOff(u) + off))));
  // Kneading Junction: late luggage, and buns that made it over the wall
  at('case1', [-24.4, 0, -352], 70); at('case0', [-23.8, 0, -354.6], 100); at('latte', [-11.6, 0, -351]); for (const [x, z, r] of [[41, KJ.zb - 4.6, 20], [47.6, KJ.zb - 3.2, 80], [53.6, KJ.zb - 0.6, 130], [59.6, KJ.zb + 7, 200], [61.6, KJ.zb + 14.5, 250]]) at('bun', [x, DECK, z], r);
  // the works: cones where the pipes come close, paint where it does not matter any more
  for (const [x, z] of [[1.6, -379], [2.2, -368], [1, -357.4], [-3, -333], [-4.6, -323], [-3.4, -312]]) SP.trafficCone(k, [RX + x, DECK, z], { scale: 0.3, knock: true, rot: x * 40 }); SP.paintBucket(k, [RX + 11.4, DECK, -351.4], { scale: 0.36, knock: true, color: RED }); SP.paintBucket(k, [RX + 10.6, DECK, -349.2], { scale: 0.36, knock: true, color: TEAL }); at('wet floor', [RX - 0.6, DECK, -307], 190);
  // Tabby Road: first post, first milk
  at('mews', [68.2, STREET, -218.6], 10); at('mews', [67.4, STREET, -216], 34); for (let i = 0; i < 5; i++) K.knock(k, 'bottle', [22.6 - i * 1.5, STREET, -194.4 - (i % 2) * 0.7], { look: 1, scale: 1.25 }); for (const [x, z] of [[-15.6, -158], [-15.4, -153.6]]) K.knock(k, 'plant', [x, STREET, z], { scale: 1.3 });
  // the rats leave their tins about
  for (const [x, z] of [[41, -409], [48.6, -412.8], [66, -408.2]]) K.knock(k, 'can', [x, BED, z], { scale: 1.1 });
}
