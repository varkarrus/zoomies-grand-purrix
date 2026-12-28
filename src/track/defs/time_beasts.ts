// TIME FLIES, whoever is bigger than a cat: long-necks, the tyrant who would like to be friends, a mammoth in the bath, and people of three ages.
import type { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import { BONE, INK, PINK, RED, WHITE, cloth, eyes, flat, shiny, type More } from './time_shapes.ts';

const TAU = Math.PI * 2;
/** Where something long and round comes down to the ground nobody gets under it any more: down there one was squeezed right through its skin. Unseen and upright below it, as far as it is less than 2.6 above the `floor`. `line` and `r` as for the tube. */
export function drags(k: TrackKit, line: V3[], r: (t: number) => number, floor: (x: number, z: number) => number = () => 0): void {
  const H = 2.6, F = k.curve(line.map((p) => ({ p })), { step: 2.4 }).frames, L = F[F.length - 1].s, low = F.map(({ pos: p, s }) => { const y = floor(p.x, p.z); return { p: [p.x, y, p.z] as V3, w: Math.sqrt(Math.max(0, r(s / L) ** 2 - (p.y - y - H) ** 2)) }; }).filter((q) => q.w > 0.4);
  if (low.length > 1) k.sweep(low, (f) => [[-f.w, -6], [-f.w, H], [f.w, H], [f.w, -6]], { mat: '', only: 'collision', surf: 'slick', step: 2.4, smooth: false, caps: true });
}
/** A long-neck. `spine` = its middle line from the tip of the tail to where the neck begins (the neck and its road are somebody else's), `r` = how thick there; `head` = where that ends up. */
export function longneck(k: TrackKit, o: { spine: V3[]; r: number[]; hide: Prim & More; belly: Prim & More; legs: V3[]; leg?: number; head: V3; headRot?: Rot; size?: number; spots?: Hex; drags?: boolean }): void {
  const n = o.spine.length - 1, thick = (t: number): number => { const x = t * n, i = Math.min(n - 1, Math.floor(x)); return o.r[i] + (o.r[i + 1] - o.r[i]) * (x - i); };
  k.tube(o.spine, thick, { ...o.hide, sides: 18, step: 2.4 }); if (o.drags) drags(k, o.spine, thick); const s = o.leg ?? 4.2;
  for (const [i, p] of o.legs.entries()) k.group({ at: p, rot: i * 7 - 10 }, () => { // [x, height of the hip, z]
    k.lathe([[s * 1.28, 0], [s * 1.22, 1.4], [s * 0.86, 3.4], [s * 0.92, p[1] * 0.5], [s * 1.3, p[1] * 0.86], [s * 1.24, p[1] + 1.4], [s * 1.02, p[1] + 2.9], [s * 0.6, p[1] + 3.9], [0, p[1] + 4.3]] /* a shoulder: open at the top, whoever fell off his back fell into his leg */, { ...o.hide, at: [0, -p[1], 0], sides: 14 }); for (let j = -1; j <= 1; j++) k.ball(s * 0.34, { ...flat(BONE, [j * s * 0.62, -p[1] + 0.7, s * 1.08 - Math.abs(j) * s * 0.26], { seg: 8 }), solid: false }); });
  const z = o.size ?? 1; k.group({ at: o.head, rot: o.headRot, scale: z }, () => { // looks along +z
    k.ball(8.2, { ...o.hide, at: [0, -1.4, 1], seg: 16, scale: [0.92, 0.84, 1.12] }); k.ball(6.4, { ...o.hide, at: [0, -3.8, 9.4], seg: 14, scale: [1, 0.66, 1.12] }); k.ball(6, { ...o.belly, at: [0, -6.4, 7.4], seg: 14, scale: [0.94, 0.5, 1.16] });
    k.deco(() => { k.tube([[-5.4, -4.9, 12.6], [-2.6, -5.9, 16], [0, -6.1, 16.7], [2.6, -5.9, 16], [5.4, -4.9, 12.6]], 0.26, flat(INK, undefined, { sides: 5 })); for (const q of [-1, 1]) { k.ball(0.6, flat(INK, [q * 1.7, -1.6, 15.2], { seg: 7 })); k.ball(1.5, flat(PINK, [q * 6.1, -4, 9.4], { seg: 8, scale: [0.4, 0.8, 1] })); } });
    for (const q of [-1, 1]) eyes(k, [q * 7, 0.6, 4.4], 0, 1.75, { rot: [0, q * 68, 0] });
  });
}

/** Somebody with very short arms. Stands on [0, 0, 0] and looks along +z; about 30 high. His legs are not in here: see `rexLeg`. */
export function rex(k: TrackKit, c: Hex = '#d8784a', c2: Hex = '#f6d8a0'): void {
  k.deco(() => {
    k.tube([[0, 13, -26], [0, 12, -18], [0, 13.6, -8], [0, 16, 0], [0, 20, 5], [0, 24, 8.6]], (t) => [0.5, 2.6, 5, 6.8, 5.6, 4.2][Math.min(5, Math.round(t * 5))] * 0.4 + 0.6 * (t < 0.6 ? 0.5 + t * 10.8 : 7 - (t - 0.6) * 7.5), flat(c, undefined, { sides: 14, step: 2 }));
    k.tube([[0, 11.8, -2], [0, 13.4, 4.4], [0, 18, 8.4]], (t) => 4.8 - t * 1.1, flat(c2, undefined, { sides: 12 }));
    k.group({ at: [0, 26.4, 11.4] }, () => { // head
      k.ball(5.4, flat(c, [0, 1, -0.6], { seg: 14, scale: [0.95, 0.95, 1.05] })); k.box(8.2, 4.8, 10, flat(c, [0, -1.8, 5.6], { round: 1.9 })); k.box(7, 1.9, 8.6, flat(c2, [0, -4.4, 5], { round: 0.8 })); k.box(6.4, 1.1, 8.2, flat('#8a2f3a', [0, -2.9, 5.2]));
      for (let i = 0; i < 5; i++) for (const q of [-1, 1]) k.cone(0.5, 1.1, flat(WHITE, [q * 3.6, -1.7, 2.6 + i * 1.7], { sides: 5, rot: [180, 0, 0] })); for (const q of [-1, 0, 1]) k.cone(0.55, 1.2, flat(WHITE, [q * 1.8, -1.7, 10.4], { sides: 5, rot: [180, 0, 0] }));
      for (const q of [-1, 1]) { eyes(k, [q * 4, 4, 2.4], 0, 1.5, { rot: [0, q * 24, 0], lid: c, down: -8 }); k.ball(0.45, flat(INK, [q * 1.6, 2.4, 10], { seg: 6 })); }
    });
    for (let i = 0; i < 9; i++) { const t = i / 8; k.cone(1.3 - t * 0.5, 2.4, flat(RED, [0, 25 - t * 12 + (i > 5 ? 0 : 1.6), 4.4 - t * 25], { sides: 4, rot: [-50 + t * 20, 0, 0] })); }
  });
}
/** One of his legs, hip at the origin, sole 15 below. */
export function rexLeg(k: TrackKit, c: Hex = '#d8784a'): void { k.deco(() => { k.ball(4.6, flat(c, [0, -1.6, 0], { seg: 11, scale: [0.72, 1.25, 1] })); k.tube([[0, -4, 1], [0, -9, -2.4], [0, -13.6, 0.4]], (t) => 2.3 - t * 0.7, flat(c, undefined, { sides: 9 })); k.ball(3.6, flat(c, [0, -14, 2], { seg: 11, scale: [0.95, 0.42, 1.35] })); for (const q of [-1, 0, 1]) k.cone(0.7, 1.9, flat(BONE, [q * 1.9, -14.2, 6], { sides: 6, rot: [90, 0, 0] })); }); }
/** Arms that reach for you, and do not. */
export function rexArms(k: TrackKit, c: Hex = '#d8784a'): void { k.deco(() => { for (const q of [-1, 1]) { k.tube([[q * 3.4, 0, 0], [q * 4.4, -1.6, 2], [q * 3.4, -1.2, 4.6]], 0.75, flat(c, undefined, { sides: 7 })); for (const j of [-1, 1]) k.cone(0.4, 1.2, flat(BONE, [q * 3.4 + j * 0.5, -1.1, 4.8], { sides: 5, rot: [80, j * 14, 0] })); } }); }

/** What can be seen of a mammoth when he is in the bath: enough. He sits in the tar up to the ears, and it is wonderful. */
export function mammoth(k: TrackKit): void {
  const c = '#8a5a48', d = '#a87058'; k.deco(() => {
    k.ball(8.4, flat(c, [0, 1.4, -9], { seg: 13, scale: [1, 0.72, 1.1] })); k.ball(6, flat(d, [0, 5, 0], { seg: 13, scale: [1, 1.02, 0.94] })); k.ball(3.6, flat(c, [0, 10.4, -0.4], { seg: 9, scale: [1, 0.7, 1] }));
    for (const q of [-1, 1]) { k.ball(3.4, flat(c, [q * 6.2, 5, -0.8], { seg: 9, scale: [0.35, 1.1, 0.95], rot: [0, 0, q * 14] })); k.tube([[q * 2.6, 2.4, 4.6], [q * 4.4, 0.8, 9], [q * 3.6, 3, 12.6], [q * 1.8, 6, 13]], (t) => 0.95 - t * 0.6, flat(BONE, undefined, { sides: 7 })); }
    k.tube([[0, 4, 5], [0, 2, 9], [0.6, 4, 12], [1.4, 9, 12.4], [2.2, 12, 11]], (t) => 1.7 - t * 0.7, flat(d, undefined, { sides: 9 })); // a snorkel
    k.ball(4.6, { ...flat('#ffb0c8', [0, 9.8, -0.6], { seg: 12, part: 0.55 }), scale: [1, 0.86, 1] }); k.torus(4.4, 0.42, flat(WHITE, [0, 9.9, -0.6], { seg: 16, sides: 6 })); // bathing cap
  }); for (const q of [-1, 1]) eyes(k, [q * 3, 6.2, 5], 0, 0.95, { rot: [0, q * 26, 0], lid: d, down: 24 });
  k.ball(1.2, { ...flat('#ffd84a', [-6, 1.6, 10], { seg: 9 }), solid: false }); k.ball(0.8, { ...flat('#ffd84a', [-6, 3, 10.7], { seg: 8 }), solid: false }); k.cone(0.4, 0.8, { ...flat('#ff8a3c', [-6, 2.9, 11.4], { sides: 5, rot: [90, 0, 0] }), solid: false }); // and a duck
}

/** The largest cat there has ever been, sitting outside with a ball of mammoth wool. Nobody wants to come out and play. Looks along +z, about 13 high. */
export function sabre(k: TrackKit): void {
  const c = '#e0a050', s = '#8a5030', w = '#fff0d8'; k.deco(() => {
    k.ball(4.4, flat(c, [0, 4, -2.4], { seg: 12, scale: [0.92, 0.95, 1] })); k.ball(3.6, flat(c, [0, 6.4, 0.6], { seg: 12, scale: [0.86, 1.25, 0.8] })); k.ball(2.7, flat(w, [0, 5.6, 2], { seg: 10, scale: [0.8, 1.2, 0.7] })); k.ball(3.5, flat(c, [0, 11.4, 2], { seg: 13, scale: [1.05, 0.92, 0.9] })); k.ball(1.9, flat(w, [0, 10.4, 4.6], { seg: 10, scale: [1.1, 0.7, 0.7] })); k.ball(0.55, flat(INK, [0, 11.2, 5.7], { seg: 7, scale: [1.2, 0.8, 0.8] }));
    for (const q of [-1, 1]) { k.cone(1.15, 2, flat(c, [q * 2.4, 13.5, 1.4], { sides: 5, rot: [0, 0, q * -20] })); k.cone(0.42, 3.4, flat(BONE, [q * 0.95, 10.1, 5.4], { sides: 6, rot: [180, 0, 0] })); k.tube([[q * 1.9, 6, 2.4], [q * 2, 3, 3.6], [q * 1.9, 0.6, 3.8]], 0.95, flat(c, undefined, { sides: 8 })); k.ball(1.2, flat(w, [q * 1.9, 0.7, 4.3], { seg: 8, scale: [1, 0.6, 1.2] })); k.ball(1.9, flat(c, [q * 3.2, 1.6, 0], { seg: 9, scale: [0.8, 0.85, 1.4] })); for (let i = 0; i < 3; i++) { k.tube([[q * 1.4, 10.4 - i * 0.35, 5.3], [q * 4.4, 10.8 - i * 0.7, 4.8]], 0.05, flat(INK, undefined, { sides: 3, straight: true, step: 9 })); } }
    for (const [y, w] of [[2.2, 0.91], [3.9, 1.01], [5.6, 0.94]]) k.torus(4.36, 0.34, flat(s, [0, y, -2.4], { seg: 20, sides: 4, scale: [0.93 * w, 1, w] }));
    for (let i = -1; i <= 1; i++) k.box(0.5, 1.6, 0.4, flat(s, [i * 0.9, 13, 4.1 - Math.abs(i) * 0.3], { rot: [-34, 0, i * -10] })); k.tube([[0, 2.6, -6], [2, 1, -8.6], [5.4, 0.9, -7.6], [6.6, 1.2, -4.6]], 0.8, flat(c, undefined, { sides: 7 }));
    k.ball(1.7, flat('#a87058', [4.4, 1.7, 5.6], { seg: 10 })); for (const r of [0, 60, 120]) k.torus(1.68, 0.14, flat('#8a5a48', [4.4, 1.7, 5.6], { seg: 14, sides: 4, rot: [r, 30, 0] }));
  }); eyes(k, [0, 12, 4.5], 2.7, 0.72, { iris: '#3a7a3a', lid: c, down: 34 });
}
/** Hatched forty thousand years ago, because somebody bumped into the nest. Looks along +z, about 7 high. */
export function hatchling(k: TrackKit, c: Hex = '#8ed07a'): void { k.deco(() => { k.tube([[0, 1.2, -5.4], [0, 1.8, -3.4], [0, 2.6, -0.6], [0, 3.2, 1.4], [0, 5, 2.4], [0, 6.2, 2.9]], (t) => 0.3 + 1.5 * Math.sin(Math.min(1, t * 1.24) * Math.PI) + (t > 0.7 ? 0.42 : 0), flat(c, undefined, { sides: 10 })); k.ball(1.25, flat(c, [0, 6.5, 3.5], { seg: 10, scale: [0.9, 0.85, 1.2] })); for (const q of [-1, 1]) { for (const z of [-1.7, 1]) k.cyl(0.55, 2, flat(c, [q * 0.95, 0, z], { sides: 8, r2: 0.6 })); k.ball(0.34, flat(WHITE, [q * 0.92, 6.9, 3.9], { seg: 7 })); k.ball(0.2, flat(INK, [q * 1.1, 6.9, 4.1], { seg: 6 })); } k.cone(0.62, 1.5, flat(RED, [0, 7.4, 3.2], { sides: 9 })); k.ball(0.22, flat(WHITE, [0, 8.9, 3.2], { seg: 6 })); }); }

/** Leather wings and good intentions. Wings are movers of their own; this is the rest, looking along +z. */
export function ptero(k: TrackKit, c: Hex = '#e0a060'): void { k.deco(() => { k.ball(2.2, flat(c, [0, 0, 0], { seg: 10, scale: [0.9, 0.8, 1.7] })); k.tube([[0, 0.4, 3], [0, 1.6, 4.6], [0, 1.9, 6]], 0.9, flat(c, undefined, { sides: 7 })); k.cone(1, 5.4, flat('#f6c860', [0, 1.8, 6.6], { sides: 7, rot: [90, 0, 0] })); k.cone(0.9, 4.4, flat(RED, [0, 2.6, 5.6], { sides: 6, rot: [-62, 0, 0] })); eyes(k, [0, 2.5, 6.6], 1.5, 0.45, {}); }); }
export function wing(k: TrackKit, side: 1 | -1, c: Hex = '#c88048'): void { k.deco(() => { k.cloth([0, 0, 2], [side * 11, 0.6, 3.4], [side * 9, 0, -2.4], [0, 0, -3.4], cloth(c, undefined, {})); k.tube([[0, 0, 2.1], [side * 6, 0.9, 3.4], [side * 11, 0.6, 3.4]], 0.32, flat('#e0a060', undefined, { sides: 5 })); }); }

// ------------------------------------------------------------------------------------------------------- people

export interface Who { hair?: Hex; cut?: 'short' | 'long' | 'bun' | 'curls' | 'bald' | 'wild' | 'cap'; skin?: Hex; top?: Hex; legs?: Hex; skirt?: boolean; beard?: boolean; fur?: boolean; collar?: Hex; small?: number; pose?: 'stand' | 'sit' | 'walk' | 'lie' | 'cheer'; left?: V3; right?: V3; glasses?: boolean }
const SKINS: Hex[] = ['#ffd2b0', '#e8a878', '#b87850', '#8a5438', '#f6c090'], HAIRS: Hex[] = ['#4a2c24', '#e8b04a', '#2a1f2d', '#b8482e', '#e8e4e0', '#7a4a30'], TOPS: Hex[] = ['#ff7a5c', '#4aa8d8', '#ffc84a', '#7cc25a', '#c47ad0', '#fff0d8', '#e85a7a', '#3f8a8a'], LEGS: Hex[] = ['#4a5a8a', '#6a4a3a', '#d8c090', '#3a3a55', '#8a5a7a'];
/** Somebody made up on the spot; the number decides who. */
export const anybody = (i: number, o: Who = {}): Who => ({ skin: SKINS[(i * 7 + 2) % 5], hair: HAIRS[(i * 5 + 1) % 6], top: TOPS[(i * 3) % 8], legs: LEGS[(i * 2 + 1) % 5], cut: (['short', 'long', 'curls', 'bun', 'short', 'cap', 'long', 'bald'] as const)[i % 8], skirt: i % 4 === 1, glasses: i % 5 === 3, ...o });

/** A person, about 6.8 high, feet on the ground, looking along +z. Sitting: the seat is at y 2.2, and the feet are in front of it. */
export function person(k: TrackKit, at: V3, w: Who, o: { rot?: Rot; scale?: number } = {}): void {
  k.group({ at, rot: o.rot, scale: (o.scale ?? 1) * (w.small ?? 1) }, () => k.deco(() => figure(k, w)));
}
function figure(k: TrackKit, w: Who): void {
  const skin = w.skin ?? SKINS[0], hair = w.hair ?? HAIRS[0], top = w.top ?? TOPS[0], legs = w.legs ?? LEGS[0], pose = w.pose ?? 'stand', sit = pose === 'sit', y = sit ? 2.3 : 2.7;
  k.group(pose === 'lie' ? { at: [0, 0.9, -3], rot: [-90, 0, 0] } : {}, () => {
    for (const q of [-1, 1]) { const z = pose === 'walk' ? q * 1.1 : 0, knee: V3 = sit ? [q * 0.62, y + 0.1, 1.9] : [q * 0.56, y * 0.55, z * 0.55 + 0.1], foot: V3 = sit ? [q * 0.66, 0.35, 2.2] : [q * 0.6, 0.3, z];
      k.tube([[q * 0.5, y + 0.2, 0], knee, foot], 0.44, flat(w.skirt || w.fur ? skin : legs, undefined, { sides: 5, straight: true, step: 9 })); k.ball(0.55, flat(w.fur ? skin : '#5a3a34', [foot[0], 0.32, foot[2] + 0.3], { seg: 5, scale: [0.85, 0.6, 1.35] })); }
    if (w.skirt || w.fur) k.cyl(sit ? 1.35 : 1.5, 1.7, flat(w.fur ? '#e0a050' : legs, [0, y - 0.9, sit ? 0.3 : 0], { r2: 0.95, sides: 9 }));
    k.lathe([[0.95, 0], [1.12, 0.5], [1.12, 1.4], [0.85, 2.1], [0.4, 2.35]], flat(w.fur ? '#e0a050' : top, [0, y, 0], { sides: 8, scale: [1, 1, 0.78] })); if (w.fur) for (let i = 0; i < 6; i++) k.ball(0.27, flat('#6a4028', [Math.sin(i * 2.3) * 1.05, y - 0.3 + i * 0.36, Math.cos(i * 2.3) * 0.85], { seg: 4, scale: [1, 1, 0.5] }));
    const up = pose === 'cheer' ? 1 : 0; for (const q of [-1, 1]) { const h = (q < 0 ? w.right : w.left) ?? (up ? [q * 1.9, y + 4, 0.4] : [q * 1.5, y + 0.5, sit ? 1 : 0.5]) as V3, m: V3 = [(q + h[0]) / 2 + q * 0.35, (y + 1.9 + h[1]) / 2 - 0.2, h[2] * 0.4]; k.tube([[q * 0.85, y + 1.9, 0], m, h], 0.32, flat(w.fur ? skin : top, undefined, { sides: 5, straight: true, step: 9 })); k.ball(0.38, flat(skin, h, { seg: 4 })); }
    k.group({ at: [0, y + 3.35, 0.05] }, () => {
      k.ball(1.14, flat(skin, [0, 0, 0], { seg: 8, scale: [0.95, 1.04, 0.95] })); k.ball(0.24, flat(skin, [0, -0.1, 1.14], { seg: 4 })); for (const q of [-1, 1]) { k.ball(0.16, flat(INK, [q * 0.4, 0.16, 0.98], { seg: 4 })); k.ball(0.25, flat('#ff9a9a', [q * 0.66, -0.26, 0.82], { seg: 4, scale: [1, 0.7, 0.5] })); if (w.glasses) k.torus(0.3, 0.05, flat(INK, [q * 0.4, 0.16, 1.02], { rot: [90, 0, 0], seg: 10, sides: 4 })); }
      k.tube([[-0.36, -0.36, 0.98], [0, -0.54, 1.06], [0.36, -0.36, 0.98]], 0.06, flat('#8a2f3a', undefined, { sides: 3, straight: true, step: 9 }));
      const c = w.cut ?? 'short'; if (c !== 'bald') k.ball(1.24, flat(c === 'cap' ? RED : hair, [0, 0.14, -0.16], { seg: 7, part: 0.52, rot: [-14, 0, 0] })); if (c === 'cap') k.box(1.3, 0.14, 0.9, flat(RED, [0, 0.55, 1.2], { rot: [8, 0, 0] })); if (c === 'long' || c === 'wild') k.ball(1.2, flat(hair, [0, -0.5, -0.5], { seg: 7, scale: [1.02, 1.3, 0.7] })); if (c === 'bun') k.ball(0.62, flat(hair, [0, 1.3, -0.5], { seg: 8 }));
      if (c === 'curls' || c === 'wild') for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.ball(0.5, flat(hair, [Math.sin(a) * 0.98, 0.55 + 0.3 * Math.cos(a * 2), Math.cos(a) * 0.86 - 0.25], { seg: 5 })); } if (w.beard) k.ball(0.8, flat(hair, [0, -0.86, 0.6], { seg: 8, scale: [1, 1, 0.7] }));
    });
    if (w.collar) { k.torus(0.62, 0.16, flat(w.collar, [0, y + 2.3, 0.02], { seg: 10, sides: 4 })); k.ball(0.27, shiny('#ffd84a', [0, y + 2, 0.68], { seg: 5 })); }
  });
}
/** Back and forth between places, the way somebody strolls: `v` units a second. For things that look along +z. */
export const stroll = (a: V3, b: V3, v: number, from = 0): ((t: number, p: Vector3, q: Quaternion) => void) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); return (t, p, q) => { const u = (((t + from) * v) / L) % 2, k = u < 1 ? u : 2 - u; p.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.18 * Math.abs(Math.sin(t * v * 1.3)), a[2] + (b[2] - a[2]) * k); q.set(0, Math.sin((yaw + (u < 1 ? 0 : Math.PI)) / 2), 0, Math.cos((yaw + (u < 1 ? 0 : Math.PI)) / 2)); }; };
