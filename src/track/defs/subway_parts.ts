// MIND THE CAT, part 9: the furniture catalogue of the underground. Lamps, signals, stripes, frames. Everything here is only to look at, faces +z and stands (or hangs) at `at`.
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import { BLUE, CREAM, INK, NAVY, RED, YELLOW } from './subway_look.ts';

export const P = (tint: Hex | number, o: Partial<Prim> = {}): Prim => ({ mat: 'paint', tint, ...o });
export const BRASS: Hex = '#d9a03c', IRON: Hex = '#39427c', WARM: Hex = '#ffedb8';
const at = (k: TrackKit, p: V3, rot: Rot, fn: () => void): void => k.deco(() => k.group({ at: p, rot }, fn));

/** The bundle of three lines. It runs along the walls from the ticket hall to the tunnel, and so does everybody. Points give the lower edge. */
export function ribbon(k: TrackKit, pts: V3[], o: { colors?: Hex[]; h?: number; gap?: number; t?: number; step?: number; straight?: boolean } = {}): void {
  const h = o.h ?? 0.86, g = o.gap ?? 0.2, t = o.t ?? 0.14; k.deco(() => (o.colors ?? [BLUE, YELLOW, RED]).forEach((c, i) => { const y = i * (h + g); k.sweep(pts.map((p) => ({ p })), [[-t, y], [-t, y + h], [t, y + h], [t, y]], { ...P(c), step: o.step ?? 3, straight: o.straight, id: 0.13 + i * 0.29 }); }));
}
/** Opal globe on a rod. `p` = centre of the ball, `rod` = length up to the ceiling. */
export function globe(k: TrackKit, p: V3, rod: number, r = 0.95, tint: Hex = WARM): void {
  k.deco(() => { k.box(0.16, rod, 0.16, { ...P(IRON), at: [p[0], p[1] + r, p[2]] }); k.cyl(r * 0.62, r * 0.42, { mat: 'gloss', tint: BRASS, at: [p[0], p[1] + r * 0.72, p[2]], r2: r * 0.2, sides: 10 }); k.ball(r, { mat: 'glow', tint, at: p, seg: 12 }); });
}
/** Uplighter on the wall: a brass arm holding a shell of light. */
export function sconce(k: TrackKit, p: V3, rot: Rot, s = 1): void {
  at(k, p, rot, () => k.group({ scale: s }, () => { k.box(0.7, 1.5, 0.18, { mat: 'gloss', tint: BRASS, at: [0, -0.9, 0.08], round: 0.08 }); k.tube([[0, -0.5, 0.1], [0, -0.55, 0.75], [0, 0, 0.95]], 0.12, { mat: 'gloss', tint: BRASS, sides: 6, step: 0.3 }); k.lathe([[0.16, -0.1], [0.62, 0.14], [0.98, 0.7]], { mat: 'gloss', tint: BRASS, at: [0, 0, 0.95], sides: 12 }); k.ball(0.92, { mat: 'glow', tint: WARM, at: [0, 0.62, 0.95], part: 0.5, squash: 0.55, seg: 12 }); }));
}
/** The lamps that stand between the escalators. */
export function torchere(k: TrackKit, p: V3, h = 4.6): void {
  k.deco(() => { k.lathe([[0.5, 0], [0.42, 0.35], [0.16, 0.6], [0.13, h - 0.9], [0.24, h - 0.75], [0.5, h - 0.4], [0.95, h]], { mat: 'gloss', tint: BRASS, at: p, sides: 10 }); k.ball(0.88, { mat: 'glow', tint: WARM, at: [p[0], p[1] + h - 0.04, p[2]], part: 0.5, squash: 0.62, seg: 10 }); });
}
/** Signal: a hooded box with one lamp lit. */
export function signal(k: TrackKit, p: V3, rot: Rot, lit: Hex, o: { off?: Hex; post?: number; s?: number } = {}): void {
  at(k, p, rot, () => k.group({ scale: o.s ?? 1 }, () => {
    k.box(1.7, 3.5, 0.9, { ...P(INK), at: [0, -1.75, 0], round: 0.35 }); if (o.post) k.box(0.4, o.post, 0.4, { ...P(IRON), at: [0, -1.75 - o.post, 0] });
    for (const [y, c, on] of [[0.8, lit, true], [-0.8, o.off ?? '#5a3040', false]] as [number, Hex, boolean][]) { k.cyl(0.58, 0.2, { mat: on ? 'glow' : 'paint', tint: c, at: [0, y, 0.38], rot: [90, 0, 0], sides: 14 }); k.cyl(0.74, 0.9, { ...P(INK), at: [0, y, 0.35], rot: [90, 0, 0], sides: 14, open: true, arc: 180 }); if (on) k.cyl(0.95, 0.04, { mat: 'halo', tint: c, at: [0, y, 0.62], rot: [90, 0, 0], sides: 14, scale: 2.1 }); }
  }));
}
/** Station clock with ears. Always just before lunch. */
export function clock(k: TrackKit, p: V3, rot: Rot, r: number, o: { rim?: Hex; double?: boolean; hang?: number } = {}): void {
  const rim = o.rim ?? NAVY; at(k, p, rot, () => {
    if (o.hang) k.box(0.3, o.hang, 0.3, { ...P(IRON), at: [0, r, 0] }); k.cyl(r * 1.14, 1, { mat: 'gloss', tint: rim, at: [0, 0, -0.5], rot: [90, 0, 0], sides: 28 }); for (const x of [-1, 1]) k.extrude([[-r * 0.36, 0], [r * 0.36, 0], [x * r * 0.16, r * 0.66]], 0.7, { mat: 'gloss', tint: rim, at: [x * r * 0.66, r * 0.78, 0], rot: [0, 0, -x * 26] });
    for (const s of o.double ? [1, -1] : [1]) k.group({ rot: s > 0 ? 0 : 180 }, () => { k.cyl(r, 0.1, { mat: 'glow', tint: '#fff6dc', at: [0, 0, 0.46], rot: [90, 0, 0], sides: 28 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(i % 3 ? 0.06 * r : 0.11 * r, 0.16 * r, 0.05, { ...P(INK), at: [Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82 - 0.08 * r, 0.57], rot: 0 }); } k.box(r * 0.1, r * 0.5, 0.06, { ...P(INK), at: [0, 0, 0.6], rot: [0, 0, 22] }); k.box(r * 0.07, r * 0.76, 0.06, { ...P(INK), at: [0, 0, 0.63], rot: [0, 0, 62] }); k.cyl(r * 0.1, 0.1, { ...P(RED), at: [0, 0, 0.6], rot: [90, 0, 0], sides: 10 }); });
  });
}
/** Brass posts and red ropes: how humans are told to stand in line. */
export function ropes(k: TrackKit, pts: V3[], c: Hex = RED): void {
  k.deco(() => { pts.forEach((p, i) => { k.cyl(0.42, 0.14, { mat: 'gloss', tint: BRASS, at: p, sides: 12 }); k.cyl(0.1, 2.5, { mat: 'gloss', tint: BRASS, at: p, sides: 7 }); k.ball(0.2, { mat: 'gloss', tint: BRASS, at: [p[0], p[1] + 2.6, p[2]], seg: 8 }); const q = pts[i + 1]; if (q) k.tube([[p[0], p[1] + 2.3, p[2]], [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) + 1.5, (p[2] + q[2]) / 2], [q[0], q[1] + 2.3, q[2]]], 0.11, { ...P(c), sides: 6, step: 0.8 }); }); });
}
/** Station plant: a brass-hooped tub and a palm that gets by without the sun. */
export function palm(k: TrackKit, p: V3, s = 1, tub: Hex = '#c9602a'): void {
  k.deco(() => k.group({ at: p, scale: s, rot: (p[0] * 37 + p[2] * 11) % 360 }, () => {
    k.lathe([[0.9, 0], [1.25, 1.7], [1.36, 1.72], [1.36, 2], [1.1, 2]], { ...P(tub), sides: 14 }); k.torus(1.16, 0.09, { mat: 'gloss', tint: BRASS, at: [0, 1.1, 0], seg: 18, sides: 5 }); k.cyl(1.1, 0.1, { ...P('#5a4030'), at: [0, 1.85, 0], sides: 12 }); k.tube([[0, 1.8, 0], [0.12, 3.4, 0.05], [-0.05, 5, 0]], 0.17, { ...P('#a8763c'), sides: 6, step: 0.8 });
    for (let i = 0; i < 8; i++) k.group({ at: [-0.05, 5, 0], rot: [0, i * 45 + (i % 2) * 12, 0] }, () => { const d = i % 2 ? 0.9 : 0; k.extrude([[0, 0.28], [0.9, 0.62 + d * 0.3], [2, 0.5], [2.9, -0.5 - d], [1.9, 0.1], [0.9, 0.16]], 0.5, { mat: 'paint', tint: i % 2 ? '#3f8f5a' : '#57a86a', at: [0, 0.2 + d * 0.5, 0], scale: [1, 1, 0.35] }); });
  }));
}
/** Enamel sign on two rods. */
export function hanging(k: TrackKit, p: V3, rot: Rot, w: number, h: number, text: string, o: { bg?: Hex; fg?: Hex; rod?: number; double?: boolean; /** What the wrong side says. */ back?: string; icon?: Parameters<TrackKit['sign']>[0]['icon'] } = {}): void {
  at(k, p, rot, () => { k.box(w, h, 0.4, { mat: 'gloss', tint: o.bg ?? BLUE, at: [0, -h / 2, 0], round: 0.14 }); if (o.rod) for (const x of [-1, 1]) k.box(0.14, o.rod, 0.14, { ...P(IRON), at: [x * w * 0.4, h / 2, 0] }); });
  k.group({ at: p, rot }, () => { for (const s of o.double || o.back ? [0, 180] : [0]) k.group({ rot: s }, () => k.sign({ at: [0, 0, 0.27], size: [w - 0.5, h - 0.35], text: s && o.back ? o.back : text, icon: s && o.back ? undefined : o.icon, font: 'display', fg: o.fg ?? '#fff8e6' })); });
}
/** A picture in a frame. */
export function framed(k: TrackKit, p: V3, rot: Rot, w: number, h: number, bg: Hex, fg: Hex, text: string, icon?: Parameters<TrackKit['sign']>[0]['icon'], frame: Hex = NAVY): void {
  at(k, p, rot, () => { k.box(w + 0.7, h + 0.7, 0.24, P(frame)); k.box(w, h, 0.34, { ...P(bg), at: [0, 0.35, 0] }); });
  k.group({ at: p, rot }, () => { if (icon) k.sign({ at: [0, h * 0.62 + 0.35, 0.24], size: [Math.min(w, h) * 0.66, Math.min(w, h) * 0.66], icon, fg }); if (text) k.sign({ at: [0, icon ? h * 0.17 + 0.35 : h / 2 + 0.35, 0.24], size: [w * 0.9, icon ? h * 0.27 : h * 0.86], text, font: 'display', fg }); });
}
/** Things there are many of. */
export function partsBin(k: TrackKit): void {
  k.prop('glove', () => k.deco(() => { k.box(1.2, 1.3, 0.34, { ...P('#ffffff') }); k.box(1.34, 0.4, 0.44, { ...P(CREAM), at: [0, -0.32, 0] }); for (let f = 0; f < 4; f++) k.box(0.25, 0.8, 0.3, { ...P('#ffffff'), at: [-0.46 + f * 0.31, 1.22, 0], rot: [0, 0, 5 - f * 4] }); k.box(0.27, 0.8, 0.3, { ...P('#ffffff'), at: [0.62, 0.35, 0], rot: [0, 0, -50] }); }));
  // cat's eyes, as set into roads since 1934. These are the originals. +z looks at whoever comes along
  k.prop('stud', () => k.deco(() => { k.ball(0.42, { ...P(INK), at: [0, 0.2, 0], scale: [1.25, 0.85, 0.9], seg: 9 }); for (const x of [-1, 1]) { k.cone(0.2, 0.34, { ...P(INK), at: [x * 0.31, 0.42, 0], rot: [0, 45, -x * 14], sides: 4 }); k.cyl(0.135, 0.08, { mat: 'glow', tint: '#d2ff5e', at: [x * 0.21, 0.27, 0.32], rot: [84, 0, 0], sides: 9 }); k.box(0.05, 0.2, 0.03, { ...P(INK), at: [x * 0.21, 0.17, 0.41] }); } }));
  // bulkhead lamp in its cage
  k.prop('cage', () => k.deco(() => { k.box(1.5, 2.6, 0.3, { ...P(INK), at: [0, -1.3, 0], round: 0.2 }); k.ball(0.62, { mat: 'glow', tint: '#ffd27a', at: [0, 0, 0.3], scale: [0.8, 1.5, 0.7], seg: 10 }); for (const y of [-0.55, 0, 0.55]) k.torus(0.62, 0.05, { ...P(INK), at: [0, y, 0.24], scale: [0.95, 1, 0.9], seg: 12, sides: 4 }); }));
}
export { CREAM };
