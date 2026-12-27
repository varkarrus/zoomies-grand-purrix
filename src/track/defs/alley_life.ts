// Nine-Volt Alley: small life. What floats in the pond, what is painted on the tin, what stands on the landings, and everything that is just waiting to be pushed off an edge.
import { Euler } from 'three';
import type { V3 } from '../../core/types.ts';
import type { KnockName } from '../props/knockables.ts';
import { knockRow } from '../props/knockables.ts';
import * as Nt from '../props/nature.ts';
import type { TrackKit } from '../kit.ts';
import { clay } from './alley_clay.ts';
import { E, P, ROOF } from './alley_city.ts';
import { board, CREAM, HOT, ICE, INK, LILA, SUN } from './alley_signs.ts';

const e = new Euler();
export function pondLife(k: TrackKit): void {
  const y = -1.6; for (const [i, [u, v, r]] of ([[-24, -15, 3.6], [-31, -11, 2.6], [-40, 5, 4], [-53, -16, 3.4], [-64, 11, 4.4], [-47, 17, 2.8], [-17, 19, 2.6], [21, -17, 3.2], [31, 3, 2.8], [40, -9, 4.2], [57, -18, 3.4], [68, 6, 4.4], [76, -13, 3], [52, 15, 3.4], [23, 17, 2.4]] as const).entries()) Nt.lilyPad(k, P(u, y - 0.12, v), { r, flower: i % 3 !== 1, seed: i, rot: i * 47, solid: false, color: i % 2 ? '#ff86b4' : '#ffd6f0' });
  // paper lotuses with a light inside: one for every life spent
  k.prop('lotus', () => { for (const [n, r, t, h] of [[8, 1.5, 58, 1.5], [6, 0.9, 26, 1.7]]) for (let i = 0; i < n; i++) k.group({ rot: (i / n) * 360 + h * 9 }, () => k.ball(1, { mat: 'dim', at: [0, 0.35 + h * 0.2, r * 0.62], rot: [t, 0, 0], scale: [0.5, h * 0.62, 0.13], seg: 7 })); k.ball(0.5, { mat: 'lamp', tint: '#fff1c0', at: [0, 0.75, 0], seg: 8 }); }, { shadow: false });
  for (const [i, [u, v]] of ([[-13, -9], [-20, 3], [-34, -20], [-44, -4], [-58, 0], [-69, -12], [-29, 13], [14, 11], [27, -7], [35, 14], [47, 0], [61, -7], [71, 17], [48, -20], [15, -21]] as const).entries()) k.place('lotus', { at: P(u, y, v), rot: i * 31, scale: 1 + (i % 3) * 0.18, tint: (['#ff7fb8', '#ffb46a', '#b48cff', '#7fe0ff'] as const)[i % 4], solid: false });
  // koi of ordinary size, in awe of the big one
  k.prop('koi', () => { k.add(clay((f) => { f.ellipsoid([0, 0, 0.5], [0.36, 0.3, 0.9]).cone([0, 0, 0], [0, 0, -1.5], 0.3, 0.1, { k: 0.2 }); for (const q of [-1, 1]) f.ellipsoid([q * 0.42, -0.05, 0.7], [0.3, 0.05, 0.16], { k: 0.08 }).ellipsoid([q * 0.24, 0, -1.95], [0.16, 0.06, 0.5], { k: 0.12 }); }, [-0.9, -0.5, -2.7], [0.9, 0.6, 1.7], 0.165), { mat: 'dim', solid: false }); }, { shadow: false });
  for (const [i, [cu, cv, a, b, w, tint]] of ([[-42, 0, 26, 17, 0.42, '#ff8a3d'], [-46, -2, 18, 11, -0.55, '#ffe9dc'], [46, 0, 26, 16, 0.38, '#ffc0d8'], [44, 2, 15, 12, -0.6, '#ff7a3d'], [38, -6, 21, 9, 0.5, '#fff1dc']] as const).entries())
    k.mover(`koi${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const x = t * w + i * 2, s = Math.sign(w); p.set(-(cu + Math.cos(x) * a), y + 0.1 + 0.06 * Math.sin(t * 2 + i), cv + Math.sin(x) * b); q.setFromEuler(e.set(0, Math.atan2(Math.sin(x) * a * s, Math.cos(x) * b * s) + 0.22 * Math.sin(t * 7 + i), 0)); }, build: () => k.place('koi', { at: [0, 0, 0], scale: 1.75, tint, solid: false }) });
}

/** Three tenants have mended this roof, each with whatever there was. And everybody walks the same way over it. */
export function tinPaint(k: TrackKit): void {
  const y = 32.0; k.deco(() => {
    for (const [i, [u, v, w, d, r]] of ([[168, 5, 8, 6, 4], [160, -8, 6, 5, -7], [154, 12, 9, 6, 3], [147, -4, 6, 8, -3], [139, 8, 8, 5, 6], [131, -7, 9, 5, 2], [128, 9, 5, 6, -8], [103, 6, 7, 5, 5], [97, -4, 7, 7, -5]] as const).entries()) {
      const tint = (['#ff9f8a', '#8fe8d8', '#ffd59a', '#c9a8ff', '#ff8fc0'] as const)[i % 5]; k.group({ at: P(u, y, v), rot: r }, () => { k.box(w, 0.05, d, { mat: 'tin', tint, uvRot: i % 2 ? 90 : 0, id: 0.3 + i * 0.05 }); for (const p of [-1, 1]) for (const q of [-1, 1]) k.cyl(0.16, 0.1, { mat: 'iron', at: [p * (w / 2 - 0.4), 0.02, q * (d / 2 - 0.4)], sides: 6 }); });
    }
    for (const q of [-8, 8]) for (let u = 173; u > 91; u -= 6.5) if (u > 121 || u < 103) k.box(3.4, 0.05, 0.42, { mat: 'dim', tint: HOT, at: P(u, y + 0.05, q) });
  });
  for (let i = 0; i < 22; i++) { const u = 171 - i * 3.7, v = -2.6 * Math.sin((u - 122) / 16) * Math.min(1, Math.max(0, (u - 118) / 20)); if (Math.abs(u - 114) > 5.5) k.sign({ at: P(u, y + 0.1, v + (i % 2 ? 0.9 : -0.9)), rot: [-90, -90 + (i % 2 ? 12 : -12), 0], size: [1.5, 1.5], icon: 'paw', fg: '#c8d8ff' }); }
  k.sign({ at: P(153, y + 0.11, 1.5), rot: [-90, -90, 0], size: [9, 2.6], text: 'THIS WAY UP', font: 'hand', fg: '#dfe6ff' });
}

/** Ground floor: bins. After that it gets repetitive, and the landlord knows. */
export function landings(k: TrackKit): void {
  board(k, 119.6, 16.6, 101, 's', [9.4, 3.4], '1ST FLOOR\nSTAIRS', CREAM, { font: 'hand', bg: INK, border: HOT, glow: 0.45 }); board(k, 172.4, 28.4, 79, 'n', [10.4, 3.4], '2ND FLOOR\nMORE STAIRS', CREAM, { font: 'hand', bg: INK, border: ICE, glow: 0.45 }); board(k, 229.6, 38.2, 101, 's', [11, 3.6], '3RD FLOOR\nWHO BUILT THIS?', CREAM, { font: 'hand', bg: INK, border: SUN, glow: 0.45 });
  for (const [u, y, v, text, bg] of [[139.6, 11, 86.6, 'WIPE\nPAWS', '#8c2348'], [198.4, 22, 94, 'NOT YOU\nAGAIN', '#1d5a78'], [120, 11, 93, 'WELCOME\n(MICE ONLY)', '#5a3a8c']] as const) k.sign({ at: P(u, y + 0.09, v), rot: [-90, 90, 0], size: [5.4, 3.6], text, font: 'hand', fg: CREAM, bg, border: '#d8b06a' });
}

/** Up to the edge, and then a look over the shoulder. */
export function pushables(k: TrackKit): void {
  const row = (names: KnockName[], a: V3, b: V3, n: number, scale = 1, rot?: number): void => knockRow(k, names, a, b, n, { scale, rot });
  row(['fruit', 'vase', 'fruit', 'pot'], P(-8.2, 0.03, -61), P(-8.2, 0.03, -42), 4); row(['lantern', 'fruit', 'bottle', 'fruit'], P(8.2, 0.03, -58), P(8.2, 0.03, -39), 4); row(['fruit'], P(-4.6, 0.03, -36), P(4.6, 0.03, -33), 4); // the market, and what rolled off its stalls
  row(['can', 'bottle', 'can', 'jar'], P(57, 0.03, 82.8), P(77, 0.03, 83.4), 4); row(['can'], P(80.5, 0.03, 90.5), P(80.5, 0.03, 98.5), 4); // the alley, and the foot of the stairs
  row(['pot', 'plant', 'bottle'], P(117, 11.03, 99), P(123, 11.03, 93.4), 3); row(['pot', 'plant'], P(137.5, 11.03, 81.4), P(143.5, 11.03, 85), 3); row(['plant', 'bottle', 'pot'], P(177.5, 22.03, 81), P(184, 22.03, 85.4), 3); row(['pot', 'plant'], P(195.5, 22.03, 98.6), P(201, 22.03, 94.8), 2);
  row(['goblet', 'can', 'goblet'], P(263.5, ROOF + 0.03, 7), P(254, ROOF + 0.03, -3.4), 4); row(['can', 'bottle'], P(133, 32.1, -5.4), P(133, 32.1, 0.6), 3); // drinks at the pictures; a party on the tin roof
  row(['goblet', 'pencils', 'plate', 'mug'], P(-99, 20.03, 6.4), P(-141, 20.03, 6.4), 5, 1.2); row(['goblet', 'bowl'], P(-171.5, 20.03, -1.6), P(-171.5, 20.03, 4.6), 3, 1.2); // at the bar everything is larger
  row(['can', 'clock', 'bottle'], P(-122, 0.03, -157.4), P(-84, 0.03, -157.4), 4); row(['lantern', 'pot', 'lantern'], P(-112, 11.03, -133.6), P(-68, 11.03, -134.6), 4);
  row(['goblet', 'glass', 'bottle'], P(-133, 18.15, -112.5), P(-126, 18.15, -119), 4); // left standing on the dance floor of the karaoke bar
}

/** The dull end of the high roofs, no longer (keep u 208 to 230 free: that is where people come up out of the shaft): somebody grows catnip up here under lamps, and across the way the building breathes. */
export function roofGarden(k: TrackKit): void {
  const u = 196.6, v = 21.8, L = 15.6, D = 9.6, H = 5.6, R = 9;
  k.group({ at: P(u, ROOF, v) }, () => k.deco(() => {
    k.box(L, 0.5, D, { mat: 'plain' }); for (const z of [-D / 2, D / 2]) for (const y of [0.5, H - 0.4]) k.box(L, 0.4, 0.4, { mat: 'violet', at: [0, y, z] });
    for (let i = 0; i <= 3; i++) { const x = -L / 2 + (i * L) / 3; for (const q of [-1, 1]) { k.box(0.34, H - 0.06, 0.34, { mat: 'steelTrain', at: [x, 0, (q * D) / 2] }); k.tube([[x, H, (q * D) / 2], [x, R, 0]], 0.17, { mat: 'steelTrain', straight: true, sides: 5, step: 20 }); } } k.box(L + 0.6, 0.35, 0.35, { mat: 'violet', at: [0, R - 0.1, 0] });
    for (const z of [-2.4, 2.4]) { k.box(L - 2, 1.5, 2.6, { mat: 'boards', at: [0, 0.5, z], round: 0.1 }); k.box(L - 2.6, 0.3, 2.1, { mat: 'dark', at: [0, 1.8, z] }); k.box(L - 3, 0.22, 0.7, { mat: 'dim', tint: '#ff86f0', at: [0, 7.2, z * 0.6] }); }
  }));
  k.prop('catnip', () => { for (let j = 0; j < 4; j++) for (const q of [0, 180]) k.group({ at: [0, 0.35 + j * 0.62, 0], rot: j * 90 + q + 20 }, () => k.ball(1, { mat: 'paint', tint: j % 2 ? '#7ed67a' : '#4fb878', at: [0, 0.12, 0.62 - j * 0.07], rot: [-24, 0, 0], scale: [0.42 - j * 0.04, 0.07, 0.68 - j * 0.09], seg: 7 })); k.cyl(0.07, 2.7, { mat: 'paint', tint: '#3f9a6a', sides: 5 }); k.lathe([[0, 2.5], [0.2, 2.6], [0.26, 2.95], [0.12, 3.5], [0, 3.7]], { mat: 'dim', tint: '#c79bff', sides: 7 }); }, { shadow: false });
  for (let i = 0; i < 12; i++) k.place('catnip', { at: P(u + 6.2 - (i % 6) * 2.5, ROOF + 2, v + (i < 6 ? -2.4 : 2.4) + ((i * 7) % 3) * 0.2), rot: i * 67, scale: 0.85 + ((i * 5) % 4) * 0.1, solid: false });
  k.spectator(P(u - 3, ROOF + 0.5, v), 200, { pose: 'sleep', coat: 9 });
  k.sign({ at: P(u, ROOF + 10.9, v - 0.3), rot: 180, size: [16, 3.2], text: 'CATNIP (MEDICINAL)', font: 'display', fg: '#a6f0a0', bg: INK, border: LILA, glow: 0.9 }); k.deco(() => { for (const q of [-5, 5]) k.box(0.3, 1.4, 0.3, { mat: 'iron', at: P(u + q, ROOF + 8.6, v) }); });
  k.light(P(u, ROOF + 5, v - 3), '#e07aff', { radius: 30, intensity: 1.4 });
  // two extractor fans as large as a house door is for a giant
  for (const [i, x] of [221, 206.5].entries()) {
    const at = P(x, 42.6, -25.2); k.deco(() => { k.cyl(5.2, 0.5, { mat: 'dim', tint: i ? '#ff9a4d' : '#ffb867', at: P(x, 42.6, -26.1), rot: [90, 0, 0], sides: 30 }); k.torus(5.4, 0.55, { mat: 'steelTrain', at, rot: [90, 0, 0], sides: 8, seg: 30 }); for (const a of [0, 60, 120]) k.box(0.22, 10.8, 0.22, { mat: 'iron', at: [at[0] + Math.sin((a * Math.PI) / 180) * 5.4, at[1] - Math.cos((a * Math.PI) / 180) * 5.4, at[2] + 0.9], rot: [0, 0, a] }); k.torus(2.7, 0.12, { mat: 'iron', at: [at[0], at[1], at[2] + 0.9], rot: [90, 0, 0], sides: 5, seg: 22 }); });
    k.mover(`fan${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(at[0], at[1], at[2]); const a = -t * (0.8 + i * 0.35); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => { for (let j = 0; j < 5; j++) k.group({ rot: [0, 0, j * 72] }, () => k.extrude([[-0.3, 0.6], [-1.5, 2.6], [-1.3, 4.7], [0.6, 4.9], [1.5, 4.1], [0.7, 0.6]], 0.16, { mat: 'dark' })); k.cyl(0.95, 0.7, { mat: 'steelTrain', at: [0, 0, -0.2], rot: [90, 0, 0], sides: 14 }); } });
  }
  board(k, 213.8, 50.2, -26, 'n', [17, 2.8], 'IT IS NOT A TOY', SUN, { font: 'hand', bg: INK, border: SUN, glow: 0.8 }); k.light(P(214, 41, -20), '#ff9a4d', { radius: 30, intensity: 1.3 });
}
