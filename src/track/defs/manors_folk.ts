// Bad Manors, part 11: who lives here. Ghosts, armour, ancestors in oil, and the twelve guests of the dinner for thirteen.
// Nobody in this house wants to hurt anybody. The mummy wants more potatoes.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Rot, TrackKit } from '../kit.ts';
import { AMBER, BONE, CREAM, CRIMSON, GOLD, INK, WALNUT, gloss, lamp, matte, spook, stare } from './manors_look.ts';
import { arc, flat, frame } from './manors_things.ts';
import type { P2 } from './manors_things.ts';

const RAD = Math.PI / 180;
export type Hat = 'top' | 'bow' | 'bonnet' | 'maid' | 'night' | 'cook' | 'garden' | 'none';

/** What a ghost wears, sitting on a head of radius 1 whose top is at y = 0. */
export function hat(k: TrackKit, kind: Hat, at: V3, s = 1): void {
  k.group({ at, scale: s }, () => k.deco(() => {
    if (kind === 'top') { k.cyl(0.95, 0.1, gloss('#2a1c48', undefined, { sides: 12 })); k.cyl(0.6, 1.15, gloss('#2a1c48', [0, 0.05, 0], { sides: 12, r2: 0.68 })); k.cyl(0.64, 0.24, matte(CRIMSON, [0, 0.12, 0], { sides: 12 })); }
    if (kind === 'bow') for (const q of [-1, 1]) k.ball(0.42, matte(CRIMSON, [q * 0.42, 0.12, 0.2], { seg: 8, scale: [1.2, 0.8, 0.5] }));
    if (kind === 'bonnet') { k.torus(0.72, 0.2, matte(CREAM, [0, -0.12, 0], { seg: 12, sides: 5 })); k.ball(0.74, matte('#e8a0c0', [0, -0.05, 0], { seg: 10, part: 0.5 })); }
    if (kind === 'maid') { k.torus(0.6, 0.16, matte(CREAM, [0, -0.1, 0.1], { seg: 10, sides: 5 })); k.box(0.7, 0.4, 0.1, matte(CREAM, [0, 0, 0.5], { round: 0.04 })); }
    if (kind === 'night') { k.tube([[0, -0.1, 0], [0.1, 0.8, 0], [0.7, 1.3, 0], [1.2, 0.8, 0.1]], (t) => 0.7 * (1 - t) + 0.12, matte('#6a8fd8', undefined, { sides: 9, step: 0.3 })); k.ball(0.24, matte(CREAM, [1.22, 0.7, 0.1], { seg: 7 })); }
    if (kind === 'cook') { k.cyl(0.6, 0.5, matte(CREAM, undefined, { sides: 10 })); for (let i = 0; i < 5; i++) k.ball(0.42, matte(CREAM, [Math.cos(i * 72 * RAD) * 0.4, 0.7, Math.sin(i * 72 * RAD) * 0.4], { seg: 7 })); }
    if (kind === 'garden') { k.lathe([[1.5, -0.1], [0.8, 0.12], [0.62, 0.7], [0, 0.85]], matte('#e8c56a', undefined, { sides: 12 })); k.cyl(0.74, 0.2, matte(MOSSY, [0, 0.12, 0], { sides: 12, r2: 0.7 })); }
  }));
}
const MOSSY = '#5f9a5a';

/** A ghost of a cat, 3.4 high, hem on y = 0, looking to +z. What is left of anybody is mostly the eyes. */
export function ghost(k: TrackKit, at: V3, o: { rot?: Rot; scale?: number; tint?: Hex; hat?: Hat; arms?: 'up' | 'out' | 'hug' | 'none'; mood?: 'o' | 'smile' | 'asleep' } = {}): void {
  const c = o.tint ?? '#ffffff', a = o.arms ?? 'out';
  k.group({ at, rot: o.rot, scale: o.scale }, () => k.deco(() => {
    const hem = G.shape(), n = 18; const ring = (y: number, r: number, wave: number, i: number): V3 => { const q = (i / n) * Math.PI * 2, w = r * (1 + wave * Math.cos(q * 6)); return [Math.sin(q) * w, y + wave * 1.6 * (0.5 - 0.5 * Math.cos(q * 6)), Math.cos(q) * w]; };
    const P: [number, number, number][] = [[0, 1.16, 0.16], [0.8, 0.9, 0.06], [1.6, 0.8, 0], [2.2, 0.98, 0], [2.9, 0.86, 0], [3.3, 0.45, 0], [3.42, 0.02, 0]]; for (let j = 1; j < P.length; j++) for (let i = 0; i < n; i++) G.quad(hem, ring(...P[j - 1], i), ring(...P[j - 1], i + 1), ring(...P[j], i + 1), ring(...P[j], i)); smoothen(hem); k.add(hem, spook(c));
    for (const s of [-1, 1]) {
      k.cone(0.36, 0.8, spook(c, [s * 0.52, 3.02, 0], { sides: 6, rot: [0, 0, s * -16] })); if (a !== 'none') { const q = a === 'up' ? [1.5, 3.1, 0.3] : a === 'hug' ? [0.9, 1.7, 1.5] : [1.7, 1.9, 0.7]; k.tube([[s * 0.7, 1.7, 0.1], [s * (q[0] * 0.75), (1.7 + q[1]) / 2 - 0.1, q[2] * 0.6], [s * q[0], q[1], q[2]]], (t) => 0.3 - 0.06 * t, spook(c, undefined, { sides: 7, step: 0.3 })); k.ball(0.3, spook(c, [s * q[0], q[1], q[2]], { seg: 7 })); }
      if (o.mood === 'asleep') k.box(0.36, 0.08, 0.08, matte(INK, [s * 0.4, 2.42, 0.94])); else { k.ball(0.24, gloss(INK, [s * 0.4, 2.44, 0.86], { seg: 8, squash: 1.45 })); k.ball(0.08, lamp('#ffffff', [s * 0.4 - 0.07, 2.6, 1.06], { seg: 5 })); }
      k.ball(0.17, matte('#ff9ac0', [s * 0.7, 2.12, 0.74], { seg: 6, scale: [1, 0.6, 0.4] }));
    }
    k.ball(0.11, matte('#ff7aa8', [0, 2.22, 0.99], { seg: 6 })); if (o.mood === 'smile') k.tube([[-0.24, 2.08, 0.94], [0, 1.94, 1.0], [0.24, 2.08, 0.94]], 0.05, matte(INK, undefined, { sides: 4, step: 0.2 })); else k.ball(0.15, matte('#5a2050', [0, 1.98, 0.95], { seg: 7, squash: o.mood === 'asleep' ? 0.6 : 1.3, scale: [1, 1, 0.5] }));
    if (o.hat && o.hat !== 'none') hat(k, o.hat, [0, 3.36, 0], 0.95);
  }));
}
/** Averages the normals of corners that lie on each other: cloth, not a tin can. */
function smoothen(s: G.Shape): void { const m = new Map<string, number[]>(), key = (i: number): string => `${s.p[i * 3].toFixed(3)},${s.p[i * 3 + 1].toFixed(3)},${s.p[i * 3 + 2].toFixed(3)}`; for (let i = 0; i < s.p.length / 3; i++) { const q = m.get(key(i)) ?? [0, 0, 0]; for (let j = 0; j < 3; j++) q[j] += s.n[i * 3 + j]; m.set(key(i), q); } for (let i = 0; i < s.p.length / 3; i++) { const q = m.get(key(i))!, l = Math.hypot(...(q as V3)) || 1; for (let j = 0; j < 3; j++) s.n[i * 3 + j] = q[j] / l; } }

/** Two who have been dancing since the last century but one. */
export function couple(k: TrackKit, i: number): void { const T: Hex[] = ['#ffffff', '#ffd9ec', '#d8e8ff', '#fff0c8']; ghost(k, [-0.95, 0.3, 0], { rot: 90, tint: T[i % 4], hat: 'top', arms: 'hug', mood: 'smile' }); ghost(k, [0.95, 0.3, 0], { rot: -90, tint: T[(i + 1) % 4], hat: i % 2 ? 'bow' : 'bonnet', arms: 'hug', mood: 'smile' }); }

/** A suit of armour with nobody in it, 8 high on its plinth, looking to +z; what it holds is a fish on a stick. The plinth is solid. */
export function armour(k: TrackKit, at: V3, o: { rot?: number; mouse?: boolean; arm?: 1 | -1 } = {}): void {
  const s = o.arm ?? 1, name = `m-armour${s}`; if (!k.hasProp(name)) k.prop(name, () => { k.box(3.4, 1.2, 3, matte('#8f86c9', undefined, { round: 0.12 })); k.cyl(1, 5.6, { mat: 'paint', only: 'collision', at: [0, 1.2, 0], sides: 6, surf: 'slick' }); k.deco(() => {
    const m: Hex = '#b9bfe6', d: Hex = '#8a8fc0'; for (const q of [-1, 1]) { k.lathe([[0.42, 1.2], [0.3, 1.9], [0.38, 2.2], [0.3, 2.5], [0.46, 3.4]], gloss(m, [q * 0.5, 0, 0], { sides: 8 })); k.ball(0.45, gloss(d, [q * 0.5, 1.4, 0.25], { seg: 8, squash: 0.6 })); k.ball(0.55, gloss(d, [q * 1.12, 5.2, 0], { seg: 9 })); }
    k.lathe([[0.9, 3.2], [1.12, 3.5], [0.72, 4], [1.05, 5], [0.9, 5.6], [0.45, 5.8]], gloss(m, undefined, { sides: 12 })); k.box(0.12, 1.6, 0.1, gloss(GOLD, [0, 3.9, 0.98]));
    k.ball(0.85, gloss(m, [0, 6.5, 0], { seg: 12 })); k.box(1.3, 0.2, 0.3, matte(INK, [0, 6.56, 0.72])); for (const q of [-1, 1]) { k.cone(0.32, 0.8, gloss(m, [q * 0.5, 7, 0], { sides: 6, rot: [0, 0, q * -14] })); k.ball(0.09, stare(AMBER, [q * 0.3, 6.66, 0.87], { seg: 5 })); } for (let i = 0; i < 3; i++) k.box(0.7, 0.05, 0.1, gloss(d, [0, 6.05 + i * 0.13, 0.83 - i * 0.02])); k.tube([[0, 7.2, -0.1], [0, 8.1, -0.3], [0, 8, -1.1], [0, 7.3, -1.5]], (t) => 0.34 * (1 - t) + 0.08, matte(CRIMSON, undefined, { sides: 6, step: 0.4 }));
    k.tube([[s * 1.1, 5.1, 0], [s * 1.6, 4.3, 0.3], [s * 1.7, 4.2, 1]], 0.26, gloss(m, undefined, { sides: 7, step: 0.4 })); k.tube([[-s * 1.1, 5.1, 0], [-s * 1.4, 4.2, 0.2], [-s * 0.9, 3.7, 0.9]], 0.26, gloss(m, undefined, { sides: 7, step: 0.4 }));
    k.cyl(0.11, 8.4, matte(WALNUT, [s * 1.7, 1.2, 1.1], { sides: 6 })); k.ball(0.62, gloss('#7fb8e8', [s * 1.7, 10.2, 1.1], { seg: 9, scale: [0.42, 1.5, 0.8] })); k.add(flat([[0, 0], [0.8, 0.9], [-0.8, 0.9]], 0.16), gloss('#5a90d0', [s * 1.7, 11, 1.1], { rot: 90 })); k.ball(0.1, matte(INK, [s * 1.98, 9.7, 1.3], { seg: 5 }));
  }); }); k.place(name, { at, rot: o.rot ?? 0 });
  if (o.mouse) k.deco(() => k.group({ at, rot: o.rot ?? 0 }, () => { k.ball(0.34, matte('#c9a8d8', [1.1, 5.95, 0], { seg: 8, squash: 1.2 })); for (const q of [-1, 1]) { k.ball(0.2, matte('#ffb0cc', [1.1 + q * 0.26, 6.4, 0], { seg: 7, scale: [1, 1, 0.4] })); k.ball(0.05, matte(INK, [1.1 + q * 0.12, 6.12, 0.32], { seg: 5 })); } k.cone(0.22, 0.4, matte(CREAM, [1.1, 6.5, 0], { sides: 6 })); }));
}

// -------------------------------------------------------------------------------------------- the family in oil

export interface Sitter { coat: Hex; back: Hex; belly?: Hex; eye?: Hex; wig?: 'curls' | 'bun' | 'hat' | 'crown' | 'none'; name?: string; long?: boolean; sour?: boolean; mono?: boolean }
export const FAMILY: Sitter[] = [
  { coat: '#8f8aa8', back: '#5a2f4a', wig: 'curls', name: 'GREAT-GREAT-GRANDPURR', mono: true }, { coat: '#d88a4a', back: '#2f5a5a', belly: CREAM, wig: 'bun', name: 'AUNT CLAWDIA' }, { coat: '#3a3448', back: '#8a4a3a', eye: '#b8ff7a', wig: 'none', name: 'UNCLE MORTIMEOW', sour: true }, { coat: '#efe4d4', back: '#3f4a8a', eye: '#7ac8ff', wig: 'crown', name: 'BARONESS VON KRATZ' },
  { coat: '#a86a4a', back: '#4a6a4a', wig: 'hat', name: 'COUSIN VLAD (LEFT) AND FRIEND', long: true }, { coat: '#6a7aa8', back: '#7a3a5a', wig: 'curls', name: 'GRANDMA, DISAPPOINTED', sour: true }, { coat: '#e8c88a', back: '#5a3f7a', wig: 'bun', name: 'NOBODY KNOWS', mono: true }, { coat: '#b8a8c8', back: '#3a5a4a', wig: 'hat', name: 'THE MILKMAN' },
];
/** A cat painted flat, in a frame, `w` wide. The eyes turn red together with everybody else's. */
export function portrait(k: TrackKit, i: number, at: V3, w: number, o: { rot?: Rot; label?: boolean } = {}): void {
  const p = FAMILY[i % FAMILY.length], h = w * (p.long ? 0.8 : 1.3), u = w / 10, z = 0.12, disc = (x: number, y: number, r: number, c: Hex, lift: number, sy = 1): void => { k.ball(r * u, matte(c, [x * u, y * u, z + lift], { seg: 12, scale: [1, sy, 0.09 / (r * u)] })); };
  k.group({ at, rot: o.rot }, () => { k.deco(() => {
    k.box(w, h, 0.12, matte(p.back, undefined, { grad: 0.5 })); const Y = h / u - 5.4, faces: [number, number, Hex][] = p.long ? [[-2.2, Y, p.coat], [2.4, Y - 0.6, '#e8e0f0']] : [[0, Y - 1, p.coat]];
    for (const [x, y, c] of faces) { k.add(flat([[-2.9, 0], [2.9, 0], [2.3, y - 1.2], [1.2, y + 0.4], [-1.2, y + 0.4], [-2.3, y - 1.2]].map(([a, b]): P2 => [(a + x) * u, b * u]), 0.06), matte(c, [0, 0, z + (x > 0 ? 0.035 : 0)])); if (p.belly) disc(x, y - 3.2, 1.5, p.belly, 0.06, 1.3); k.add(flat([[-1.5, y - 1.2], [1.5, y - 1.2], [0, y - 2.6]].map(([a, b]): P2 => [(a + x) * u, b * u]), 0.05), matte(CREAM, [0, 0, z + 0.07]));
      disc(x, y, 2.1, c, 0.05, 0.92); for (const q of [-1, 1]) { k.add(flat([[q * 0.5, 1.5], [q * 1.9, 1], [q * 1.75, 3.1]].map(([a, b]): P2 => [(a + x) * u, (b + y) * u]), 0.05), matte(c, [0, 0, z + 0.05])); k.ball(0.46 * u, stare(p.eye ?? '#ffd45a', [(x + q * 0.85) * u, (y + 0.25) * u, z + 0.12], { seg: 8, scale: [1, p.sour ? 0.55 : 1.1, 0.16] })); k.ball(0.2 * u, matte(INK, [(x + q * 0.85) * u, (y + 0.25) * u, z + 0.17], { seg: 6, scale: [0.7, 1.7, 0.3] })); if (p.sour) k.box(1.2 * u, 0.24 * u, 0.06, matte(INK, [(x + q * 0.85) * u, (y + 0.75) * u, z + 0.16], { rot: [0, 0, q * 22] })); for (const e of [-0.15, 0.15]) k.box(1.7 * u, 0.07 * u, 0.04, matte(CREAM, [(x + q * 1.9) * u, (y - 0.7 + e * 1.4) * u, z + 0.14], { rot: [0, 0, q * e * 90] })); }
      disc(x, y - 0.55, 0.26, '#ff8aa8', 0.14); if (p.mono) k.torus(0.72 * u, 0.09 * u, gloss(GOLD, [(x + 0.85) * u, (y + 0.25) * u, z + 0.2], { rot: [90, 0, 0], seg: 12, sides: 4 }));
      if (p.wig === 'curls') for (let j = 0; j < 7; j++) { const a = (200 - j * 36.6) * RAD; disc(x + Math.cos(a) * 2.2, y + 0.5 + Math.sin(a) * 1.9, 0.72, '#f4efe0', 0.1); } if (p.wig === 'bun') { disc(x, y + 2.6, 1.05, '#7a4a3a', 0.09); disc(x, y + 1.6, 1.5, '#7a4a3a', 0.08, 0.4); } if (p.wig === 'hat') { k.box(4.4 * u, 0.36 * u, 0.08, matte(INK, [x * u, (y + 1.6) * u, z + 0.14])); k.box(2.5 * u, 2 * u, 0.08, matte(INK, [x * u, (y + 1.7) * u, z + 0.12])); } if (p.wig === 'crown') k.add(flat([[-1.2, 1.5], [1.2, 1.5], [1.5, 3], [0.7, 2.3], [0, 3.3], [-0.7, 2.3], [-1.5, 3]].map(([a, b]): P2 => [(a + x) * u, (b + y) * u]), 0.06), gloss(GOLD, [0, 0, z + 0.12])); }
  }); frame(k, [0, 0, 0], w, h, { t: w * 0.09 }); if (o.label !== false && p.name) k.sign({ at: [0, -w * 0.21, 0.62], size: [w * 0.86, w * 0.12], text: p.name, fg: '#3a2410', bg: '#e8c25a', font: 'serif' }); });
}

// ------------------------------------------------------------------------------------------ the dinner for thirteen

export type Guest = 'mummy' | 'bolts' | 'witch' | 'bones' | 'dog' | 'nobody' | 'pumpkin' | 'imp' | 'swamp' | 'sheet' | 'wolf' | 'tiny';
export const GUESTS: Guest[] = ['mummy', 'witch', 'dog', 'bones', 'nobody', 'bolts', 'pumpkin', 'imp', 'swamp', 'sheet', 'wolf', 'tiny'];
/** Somebody at table, from the seat (y = 0) up, looking to +z, 4.6 high. */
export function guest(k: TrackKit, who: Guest, at: V3, o: { rot?: number; scale?: number } = {}): void {
  const C: Record<Guest, [Hex, Hex]> = { mummy: ['#f0e8d0', '#f0e8d0'], bolts: ['#8fc48a', '#4a4060'], witch: ['#4a3a5a', '#5a2f7a'], bones: ['#3a3450', '#3a3450'], dog: ['#d8a878', '#8a5a48'], nobody: ['#ffffff', '#a83a4a'], pumpkin: ['#ff8a34', '#3f6a4a'], imp: ['#e0506a', '#e0506a'], swamp: ['#5aa87a', '#4a8a6a'], sheet: ['#fffaf0', '#fffaf0'], wolf: ['#8a7a98', '#6a4a3a'], tiny: ['#f4b8d0', '#c98ab0'] }, [skin, coat] = C[who], hollow = who === 'nobody';
  k.group({ at, rot: o.rot ?? 0, scale: (o.scale ?? 1) * (who === 'tiny' ? 0.55 : 1) }, () => k.deco(() => {
    k.lathe([[1.2, 0], [1.3, 0.8], [0.9, 2], [0.5, 2.5]], matte(coat, undefined, { sides: 12 })); if (hollow) { hat(k, 'top', [0, 4.1, 0], 1.15); for (const s of [-1, 1]) k.torus(0.34, 0.07, gloss(GOLD, [s * 0.42, 3.4, 0.9], { rot: [90, 0, 0], seg: 10, sides: 4 })); k.tube([[-0.5, 2.9, 0.9], [0, 2.7, 1], [0.5, 2.9, 0.9]], 0.12, matte(WALNUT, undefined, { sides: 5, step: 0.2 })); return; }
    if (who === 'sheet') { ghost(k, [0, 0.5, 0], { tint: '#fff4e0', arms: 'none', mood: 'smile' }); return; }
    if (who === 'pumpkin') { for (let i = 0; i < 6; i++) k.ball(0.75, matte(skin, [Math.sin(i * 60 * RAD) * 0.62, 3.4, Math.cos(i * 60 * RAD) * 0.62], { seg: 9, squash: 1.25, id: 0.4 })); k.cyl(0.16, 0.6, matte('#3f7f4a', [0, 4.2, 0], { sides: 5 })); } else k.ball(1.12, matte(skin, [0, 3.4, 0], { seg: 14, squash: 0.92 }));
    const glow = who === 'pumpkin' || who === 'bones';
    for (const s of [-1, 1]) {
      if (who !== 'dog') k.cone(0.42, 1, matte(skin, [s * 0.66, 4.05, 0], { sides: 6, rot: [0, 0, s * -18] })); else { k.ball(0.5, matte('#8a5a48', [s * 1.1, 3.4, 0], { seg: 8, squash: 1.9, scale: [0.5, 1, 0.8] })); k.cone(0.3, 0.7, matte('#6a6a7a', [s * 0.5, 4.5, 0.1], { sides: 4 })); }
      if (glow) k.ball(0.26, lamp('#ffe27a', [s * 0.44, 3.55, 0.98], { seg: 7 })); else { k.ball(0.29, matte('#ffffff', [s * 0.44, 3.56, 0.88], { seg: 8, squash: 1.2 })); k.ball(0.16, gloss(INK, [s * 0.42, 3.54, 1.12], { seg: 6, squash: 1.4 })); }
      k.tube([[s * 1, 1.7, 0.2], [s * 1.4, 1.3, 1], [s * 0.9, 1.7, 1.9]], 0.3, matte(who === 'dog' ? skin : coat, undefined, { sides: 7, step: 0.4 })); k.ball(0.36, matte(skin, [s * 0.9, 1.75, 2], { seg: 7 }));
    }
    k.ball(0.42, matte(who === 'dog' ? '#f0d8b8' : CREAM, [0, 3.05, 0.95], { seg: 8, squash: 0.7, scale: who === 'dog' || who === 'wolf' ? [1.1, 1, 1.7] : 1 })); k.ball(who === 'dog' ? 0.24 : 0.14, gloss(who === 'dog' || who === 'wolf' ? INK : '#ff7aa8', [0, 3.24, who === 'dog' || who === 'wolf' ? 1.6 : 1.3], { seg: 6 }));
    if (who === 'mummy') { for (const [y, r, q] of [[0.5, 1.27, 8], [1.1, 1.22, -10], [1.7, 1.03, 9], [2.8, 1, -8], [3.9, 1.03, 14], [4.15, 0.88, -10]]) k.torus(r, 0.1, matte('#c9b894', [0, y, 0], { rot: [q, 0, q * 0.7], seg: 16, sides: 4 })); k.tube([[0.9, 2.8, -0.4], [1.8, 2.4, -0.8], [2, 1.2, -0.6]], 0.12, matte(skin, undefined, { sides: 4, step: 0.4 })); }
    if (who === 'bolts') { k.box(1.9, 0.5, 1.5, matte(INK, [0, 4.1, -0.1], { round: 0.16 })); for (const s of [-1, 1]) k.cyl(0.18, 0.5, gloss('#c9cfe8', [s * 1.05, 2.8, 0], { rot: [0, 0, -s * 90], sides: 6 })); k.box(0.9, 0.08, 0.05, matte('#3a6a4a', [0.3, 3.98, 0.86], { rot: [0, 0, 12] })); }
    if (who === 'witch') { k.lathe([[2, 4.2], [0.9, 4.34], [0.62, 5.2], [0.3, 6.4], [0.02, 7]], matte('#3a2458', undefined, { sides: 12 })); k.cyl(0.93, 0.26, matte('#ff8a34', [0, 4.34, 0], { sides: 12, r2: 0.86 })); k.ball(0.12, matte('#7ac86a', [0.3, 3.2, 1.3], { seg: 5 })); }
    if (who === 'bones') { for (const y of [0.7, 1.2, 1.7]) k.torus(1.1 - (y - 0.7) * 0.25, 0.1, matte(BONE, [0, y, 0.08], { seg: 14, sides: 4 })); k.box(0.2, 1.9, 0.14, matte(BONE, [0, 0.4, 1.2])); k.add(flat(arc(0, 0, 0.9, 200, 340, 8), 0.05), matte(BONE, [0, 3.5, 0.98])); }
    if (who === 'dog') { k.sign({ at: [0, 1.5, 1.32], rot: [-18, 0, 0], size: [1.9, 0.9], text: 'TOTALLY\nA CAT', fg: '#3a2410', bg: CREAM, font: 'hand' }); k.tube([[-0.9, 4.3, 0], [0, 4.62, 0.1], [0.9, 4.3, 0]], 0.1, matte('#6a6a7a', undefined, { sides: 4, step: 0.3 })); }
    if (who === 'imp') { for (const s of [-1, 1]) k.tube([[s * 0.35, 4.3, 0.3], [s * 0.6, 4.9, 0.4], [s * 0.3, 5.3, 0.4]], (t) => 0.18 * (1 - t) + 0.03, gloss('#5a1f3a', undefined, { sides: 5, step: 0.3 })); k.cyl(0.07, 3.4, gloss('#5a1f3a', [1.1, 1, 2], { sides: 4 })); k.box(0.9, 0.1, 0.1, gloss('#5a1f3a', [1.1, 4.2, 2])); for (const x of [-0.4, 0, 0.4]) k.cone(0.09, 0.6, gloss('#5a1f3a', [1.1 + x, 4.25, 2], { sides: 4 })); }
    if (who === 'swamp') { k.cyl(1, 0.1, matte('#7ad08a', [0, 4.3, 0], { sides: 12 })); k.ball(0.32, matte('#ffb0d8', [0.2, 4.5, 0.1], { seg: 7 })); for (const s of [-1, 1]) k.tube([[s * 0.8, 4, 0.4], [s * 1.2, 3.2, 0.6], [s * 1.1, 2.2, 0.5]], 0.09, matte('#2f6a4a', undefined, { sides: 4, step: 0.4 })); }
    if (who === 'wolf') { k.box(1.5, 0.8, 0.12, matte('#e0506a', [0, 1.6, 1.15], { rot: [-16, 0, 0] })); for (const s of [-1, 1]) for (const y of [2.7, 3.1]) k.cone(0.2, 0.6, matte(skin, [s * 1, y, 0.2], { sides: 4, rot: [0, 0, s * 115] })); }
    if (who === 'tiny') k.ball(0.4, matte(CRIMSON, [0.6, 4.4, 0.3], { seg: 7, scale: [1.4, 0.8, 0.6] }));
  }));
}

/** His shadow, all ears and fingers, flat against a wall: `h` high, creeping to +x. Nobody is standing in front of it. */
export function shade(k: TrackKit, h: number): void {
  const s = h / 10, finger = (x: number, y: number, a: number, l: number): P2[] => { const c = Math.cos(a * RAD), q = Math.sin(a * RAD); return [[x - q * 0.16, y + c * 0.16], [x + c * l * 0.6 - q * 0.12, y + q * l * 0.6 + c * 0.12], [x + c * l, y + q * l - 0.25], [x + c * l * 0.6 + q * 0.1, y + q * l * 0.6 - c * 0.1], [x + q * 0.16, y - c * 0.16]]; };
  k.deco(() => k.group({ scale: [s, s, 1] }, () => { const m = { mat: 'gloom' } as const;
    k.add(flat([[-2.6, 0], [1.6, 0], [1.5, 2], [1.25, 4], [1.5, 5.6], [1.1, 6.6], [1.5, 7.2], [1.7, 8], [1.55, 8.7], [1.75, 10.6], [0.95, 9.5], [0.2, 9.5], [-0.5, 10.7], [-0.5, 8.9], [-0.75, 8], [-0.4, 7.1], [-0.2, 6.6], [-1.3, 6], [-1.7, 4.4], [-2, 2]], 0.02), m); // coat, collar, ears
    k.add(flat([[1.2, 5.9], [2.6, 6.9], [4.2, 6.6], [5.2, 7.2], [5.1, 6.7], [4.1, 6], [2.7, 6.2], [1.3, 5]], 0.02), m); k.add(flat([[1.1, 4.4], [2.2, 4.4], [3.2, 5], [3.9, 5.1], [3.7, 4.6], [2.5, 3.7], [1.2, 3.5]], 0.02), m);
    for (const [x, y, a, l] of [[5.1, 7, 34, 2.1], [5.1, 6.95, 12, 2.5], [5, 6.9, -10, 2.4], [4.8, 6.8, -34, 2], [3.8, 4.9, 16, 1.9], [3.8, 4.85, -8, 2.2], [3.7, 4.8, -32, 1.9]]) k.add(flat(finger(x, y, a, l), 0.02), m);
  }));
}
