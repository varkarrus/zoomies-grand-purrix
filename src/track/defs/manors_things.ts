// Bad Manors, part 10: what a manor is furnished with. Small props are made once and placed often; the larger pieces take their measurements.
// All of it stands on y = 0 with its front to +z, brings no materials of its own, and gives way unless it says "solid".
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Rot, TrackKit } from '../kit.ts';
import { AMBER, BONE, BRASS, CREAM, CRIMSON, GOLD, INK, IRON, MOSS, PALE, WALNUT, WINE, gloss, lamp, matte, thin } from './manors_look.ts';

const RAD = Math.PI / 180;
export type P2 = [number, number];
/** Defines a prop the first time somebody asks for it. */
const need = (k: TrackKit, name: string, build: () => void): string => { if (!k.hasProp(name)) k.prop(name, build); return name; };
/** Points on an arc, degrees, 0 = +x, 90 = up. */
export const arc = (x: number, y: number, r: number, a: number, b: number, n = 8, sy = 1): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const q = (a + ((b - a) * i) / n) * RAD; return [x + r * Math.cos(q), y + r * sy * Math.sin(q)]; });
/** The outline of a pointed arch, `h` high in the middle, standing on y = 0. */
export const lancet = (w: number, h: number, n = 6): P2[] => { const x = w / 2, r = w, y = h - r * Math.sin(60 * RAD); return [[-x, 0], [x, 0], ...arc(-x, y, r, 0, 60, n), ...arc(x, y, r, 120, 180, n)]; };
/** A flat thing of a given outline, standing upright. */
export const flat = (P: P2[], lift = 0.05): G.Shape => G.extrude(P, lift);

// --------------------------------------------------------------------------------------------------- lights

export function flame(k: TrackKit, at: V3, s = 1): void { k.lathe([[0.02, 0], [0.2, 0.2], [0.17, 0.42], [0.02, 0.86]], lamp(AMBER, at, { sides: 6, scale: s })); }
/** Three candles in a puddle of their own wax. */
export function candles(k: TrackKit, at: V3, o: { rot?: number; scale?: number } = {}): void {
  k.place(need(k, 'm-candles', () => k.deco(() => { k.lathe([[1.3, 0], [1.2, 0.12], [0, 0.2]], matte(BONE, undefined, { sides: 10 })); for (const [x, z, h] of [[-0.45, 0.1, 1.5], [0.4, 0.3, 1], [0.1, -0.5, 2.1]]) { k.cyl(0.3, h, matte(CREAM, [x, 0, z], { sides: 8, r2: 0.26 })); k.cyl(0.36, 0.18, matte(CREAM, [x, h * 0.72, z], { sides: 8, r2: 0.28 })); flame(k, [x, h + 0.05, z], 1); } })), { at, rot: o.rot ?? at[0] * 37 + at[2] * 91, scale: o.scale });
}
/** A standing candelabra of brass, two cat's tails for arms, 6.4 high. */
export function candelabra(k: TrackKit, at: V3, o: { rot?: number; scale?: number } = {}): void {
  k.place(need(k, 'm-candelabra', () => k.deco(() => {
    k.lathe([[1.1, 0], [1, 0.25], [0.35, 0.6], [0.22, 1], [0.4, 1.5], [0.2, 2], [0.18, 4.2], [0.4, 4.6], [0.16, 5]], gloss(BRASS, undefined, { sides: 10 }));
    for (const s of [-1, 1]) k.tube([[0, 3.6, 0], [s * 0.9, 3.3, 0], [s * 1.7, 3.9, 0], [s * 1.7, 4.6, 0]], 0.14, gloss(BRASS, undefined, { sides: 5, step: 0.5 }));
    for (const [x, y] of [[-1.7, 4.6], [0, 5], [1.7, 4.6]]) { k.cyl(0.42, 0.14, gloss(BRASS, [x, y, 0], { sides: 8 })); k.cyl(0.2, 0.9, matte(CREAM, [x, y + 0.12, 0], { sides: 7 })); flame(k, [x, y + 1.02, 0], 1.1); }
  })), { at, rot: o.rot ?? 0, scale: o.scale });
}
/** A lantern on an iron post: a cat's head of glass. They stand along everything one could fall off. */
export function post(k: TrackKit, at: V3, o: { rot?: number; scale?: number } = {}): void {
  k.place(need(k, 'm-post', () => {
    k.cyl(0.24, 3, { ...gloss(IRON), sides: 6, r2: 0.17, only: 'visual' }); k.box(0.7, 4, 0.7, { mat: 'paint', only: 'collision' });
    k.deco(() => { k.lathe([[0.5, 0], [0.42, 0.3], [0.2, 0.45]], gloss(IRON, undefined, { sides: 6 })); k.cyl(0.6, 0.16, gloss(IRON, [0, 3, 0], { sides: 6 })); k.lathe([[0.5, 3.16], [0.7, 3.6], [0.66, 4.1], [0.4, 4.4]], lamp(AMBER, undefined, { sides: 8 })); k.lathe([[0.72, 4.3], [0.6, 4.5], [0, 4.9]], gloss(IRON, undefined, { sides: 6 })); for (const s of [-1, 1]) { k.cone(0.26, 0.7, gloss(IRON, [s * 0.45, 4.36, 0], { sides: 4, rot: [0, 0, s * -18] })); k.ball(0.1, gloss(INK, [s * 0.24, 3.86, 0.62], { seg: 6 })); } });
  }), { at, rot: o.rot ?? 0, scale: o.scale });
}

// ----------------------------------------------------------------------------------------------- the graveyard

/** Gravestones: 0 round, 1 with ears, 2 a cross of fish bones, 3 a column with a sleeper on it, 4 a slab with a paw. Solid. */
export function grave(k: TrackKit, kind: number, at: V3, o: { rot?: number; lean?: number; scale?: number; tint?: Hex } = {}): void {
  const c = '#ffffff', name = need(k, `m-grave${kind}`, () => {
    k.box(3.6, 0.35, 5.4, matte('#6a6f8f', [0, 0, 1.9])); k.deco(() => k.ball(1.7, matte('#5f8f7a', [0, 0.1, 2.2], { seg: 10, part: 0.5, squash: 0.5, scale: [0.95, 1, 1.4] })));
    if (kind === 0) k.extrude([[-1.3, 0], [1.3, 0], [1.3, 2.6], ...arc(0, 2.6, 1.3, 0, 180, 8)], 0.6, matte(c));
    if (kind === 1) k.extrude([[-1.35, 0], [1.35, 0], [1.35, 2.5], [1.5, 4], [0.65, 3.2], [-0.65, 3.2], [-1.5, 4], [-1.35, 2.5]], 0.65, matte(c));
    if (kind === 2) { k.box(0.5, 4.6, 0.5, matte(c)); for (const [y, w] of [[3.7, 2], [2.9, 2.8], [2.1, 2]]) k.box(w, 0.36, 0.44, matte(c, [0, y, 0])); k.deco(() => { k.extrude([[-0.7, 4.5], [0.7, 4.5], [0.5, 5.4], [0, 5.9], [-0.5, 5.4]], 0.5, matte(c)); k.ball(0.14, gloss(INK, [0.2, 5.1, 0.26], { seg: 6 })); }); }
    if (kind === 3) { k.lathe([[1.2, 0], [1.2, 0.5], [0.85, 0.7], [0.75, 2.8], [1.15, 3.1], [1.15, 3.4]], matte(c, undefined, { sides: 10 })); k.cyl(1.1, 0.1, matte(c, [0, 3.35, 0], { sides: 10 })); k.deco(() => { k.ball(0.9, matte(c, [0, 3.8, 0], { seg: 10, squash: 0.62 })); k.ball(0.5, matte(c, [0.55, 3.9, 0.45], { seg: 9 })); for (const s of [-1, 1]) k.cone(0.2, 0.4, matte(c, [0.55 + s * 0.26, 4.24, 0.45], { sides: 4 })); }); }
    if (kind === 4) { k.box(2.6, 2.4, 0.8, matte(c)); k.deco(() => { k.cyl(0.5, 0.16, matte('#8f8ab8', [0, 1, 0.36], { rot: [90, 0, 0], sides: 10 })); for (const [x, y] of [[-0.62, 1.5], [-0.22, 1.85], [0.22, 1.85], [0.62, 1.5]]) k.cyl(0.2, 0.16, matte('#8f8ab8', [x, y, 0.36], { rot: [90, 0, 0], sides: 8 })); }); }
  }); k.place(name, { at, rot: [o.lean ?? 0, o.rot ?? 0, (o.lean ?? 0) * 0.6], scale: o.scale, tint: o.tint ?? PALE });
}
/** A tree that has seen things, and looks back. 14 high; `kind` 0 or 1. The trunk is solid. */
export function tree(k: TrackKit, kind: number, at: V3, o: { rot?: number; scale?: number } = {}): void {
  k.place(need(k, `m-tree${kind}`, () => {
    const c = '#5a4a78', m = kind ? -1 : 1; k.cyl(1, 5, { mat: 'paint', only: 'collision' });
    k.deco(() => {
      k.tube([[0, -0.3, 0], [m * 0.3, 2.4, 0.1], [m * -0.2, 5, 0], [m * 0.9, 8, -0.2], [m * 0.3, 10.6, 0.3]], (t) => 1.25 - 0.95 * t, matte(c, undefined, { sides: 8, step: 1.4 }));
      for (const [a, b, d, e] of [[3.4, 1, 3.2, 7], [5.2, -1, 4.2, 8.8], [6.6, 1, 4.8, 11], [8, -1, 3.2, 12]]) { const s = b * m; k.tube([[0, a, 0], [s * d * 0.45, a + 0.6, 0.4 * b], [s * d * 0.8, (a + e) / 2, -0.3], [s * d, e, 0.5 * b], [s * d * 0.86, e + 1.4, 0]], (t) => 0.55 * (1 - t) + 0.06, matte(c, undefined, { sides: 5, step: 1.2 })); k.tube([[s * d * 0.8, (a + e) / 2, -0.3], [s * d * 1.25, (a + e) / 2 + 0.7, 0.5], [s * d * 1.4, (a + e) / 2 + 2, 0.3]], (t) => 0.26 * (1 - t) + 0.04, matte(c, undefined, { sides: 4, step: 1 })); }
      for (let i = 0; i < 5; i++) { const a = i * 72 * RAD; k.tube([[Math.cos(a) * 0.7, 0.9, Math.sin(a) * 0.7], [Math.cos(a) * 1.8, 0.2, Math.sin(a) * 1.8], [Math.cos(a) * 2.8, -0.3, Math.sin(a) * 2.8]], (t) => 0.42 - 0.3 * t, matte(c, undefined, { sides: 5, step: 1 })); }
      k.ball(0.72, matte('#1f1436', [m * 0.1, 3.6, 0.72], { seg: 10, scale: [1, 1.25, 0.6] })); for (const s of [-1, 1]) k.ball(0.17, lamp('#ffe27a', [m * 0.1 + s * 0.28, 3.75, 1.12], { seg: 6 }));
    });
  }), { at, rot: o.rot ?? 0, scale: o.scale });
}
/** Iron railings with fish bones for points; one piece is 3 long. Solid. `post`: how thick the uprights are; thinner than the rails and no two faces share a plane. */
export function railings(k: TrackKit, a: V3, b: V3, post = 0.12): void {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 3)), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD;
  const name = need(k, 'm-rail', () => { k.box(0.3, 2.4, 3, { mat: 'paint', only: 'collision', surf: 'slick' }); k.deco(() => { for (const y of [0.4, 1.7]) k.box(0.12, 0.14, 3, gloss(IRON, [0, y, 0])); for (const z of [-1.2, -0.4, 0.4, 1.2]) { k.box(post, 2.3, post, gloss(IRON, [0, 0, z])); k.cone(0.2, 0.5, gloss(IRON, [0, 2.3, z], { sides: 4 })); } }); });
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; k.place(name, { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], rot: yaw, scale: [1, 1, L / n / 3] }); }
}
/** A pumpkin that has been told a joke. */
export function pumpkin(k: TrackKit, at: V3, o: { rot?: number; scale?: number } = {}): void {
  k.place(need(k, 'm-pumpkin', () => { k.ball(1, { mat: 'paint', only: 'collision', at: [0, 0.8, 0], seg: 8 }); k.deco(() => {
    for (let i = 0; i < 6; i++) k.ball(0.62, matte('#ff8a34', [Math.sin(i * 60 * RAD) * 0.52, 0.8, Math.cos(i * 60 * RAD) * 0.52], { seg: 9, squash: 1.25, id: 0.4 })); k.tube([[0, 1.4, 0], [0.05, 1.9, 0], [0.4, 2.2, 0]], 0.14, matte(MOSS, undefined, { sides: 5, step: 0.4 }));
    const e = (P: P2[]): void => { k.add(flat(P, 0.14), lamp('#ffe27a', [0, 0.8, 1.1])); }; e([[-0.62, 0.15], [-0.2, 0.15], [-0.42, 0.55]]); e([[0.62, 0.15], [0.2, 0.15], [0.42, 0.55]]); e([[-0.6, -0.12], [-0.3, -0.3], [-0.15, -0.16], [0, -0.32], [0.15, -0.16], [0.3, -0.3], [0.6, -0.12], [0.3, -0.52], [-0.3, -0.52]]);
  }); }), { at, rot: o.rot ?? 0, scale: o.scale });
}
/** The good old shape, on its back, `open` = the lid leans beside it. 8 long (towards +z). Solid. */
export function coffin(k: TrackKit, at: V3, o: { rot?: Rot; scale?: number; tint?: Hex; open?: boolean } = {}): void {
  const P: P2[] = [[-1.2, -4], [1.2, -4], [1.9, 1.6], [1.1, 4], [-1.1, 4], [-1.9, 1.6]];
  k.place(need(k, `m-coffin${o.open ? 1 : 0}`, () => { k.extrude(P, 1.7, matte('#ffffff', [0, 0.85, 0], { rot: [90, 0, 0] })); k.deco(() => { k.extrude(P.map(([x, y]): P2 => [x * 1.08, y * 1.04]), 0.3, matte('#ffffff', [0, 1.75, 0], { rot: [90, 0, 0] })); k.box(0.3, 0.12, 5, gloss(GOLD, [0, 1.9, 0])); k.box(1.8, 0.12, 0.3, gloss(GOLD, [0, 1.9, 1.4])); for (const s of [-1, 1]) k.torus(0.4, 0.09, gloss(BRASS, [s * 1.6, 1, -0.6], { rot: [0, 0, 90], seg: 8, sides: 4 })); }); }), { at, rot: o.rot, scale: o.scale, tint: o.tint ?? '#a8586a' });
}

// ------------------------------------------------------------------------------------------------ architecture

/** A bundle of columns with a cat's head for a capital. */
export function column(k: TrackKit, at: V3, h: number, o: { r?: number; tint?: Hex; cats?: boolean; solid?: boolean } = {}): void {
  const r = o.r ?? 1.6, c = o.tint ?? PALE; if (o.solid !== false) k.cyl(r * 1.25, h, { mat: 'paint', only: 'collision', at, sides: 8, surf: 'slick' });
  k.deco(() => k.group({ at }, () => {
    k.lathe([[r * 1.7, 0], [r * 1.7, 0.8], [r * 1.2, 1.4], [r * 1.35, 1.9], [r, 2.4]], matte(c, undefined, { sides: 8 })); k.cyl(r * 0.8, h - 4, matte(c, [0, 2, 0], { sides: 8 })); for (let i = 0; i < 4; i++) k.cyl(r * 0.42, h - 4, matte(c, [Math.sin((45 + i * 90) * RAD) * r * 0.78, 2, Math.cos((45 + i * 90) * RAD) * r * 0.78], { sides: 6 }));
    k.lathe([[r, h - 2.4], [r * 1.35, h - 2], [r * 1.2, h - 1.5], [r * 1.9, h - 0.3], [r * 1.9, h]], matte(c, undefined, { sides: 8 }));
    if (o.cats) { k.ball(r * 1.05, matte(c, [0, h * 0.42, r * 0.9], { seg: 10 })); for (const s of [-1, 1]) { k.cone(r * 0.4, r * 0.8, matte(c, [s * r * 0.55, h * 0.42 + r * 0.75, r * 0.9], { sides: 4 })); k.ball(r * 0.16, lamp(AMBER, [s * r * 0.4, h * 0.42 + r * 0.15, r * 1.86], { seg: 6 })); } }
  }));
}
/** A pointed window on a wall: `lit` from inside, or with the moon behind it. */
export function gothic(k: TrackKit, at: V3, o: { rot?: number; w?: number; h?: number; pane?: Hex; frame?: Hex; cat?: boolean } = {}): void {
  const w = o.w ?? 7, h = o.h ?? 16, f = o.frame ?? PALE, t = Math.max(0.35, w * 0.08);
  k.deco(() => k.group({ at, rot: o.rot ?? 0 }, () => {
    k.extrude(lancet(w, h), 0.2, lamp(o.pane ?? '#9ab0ff', [0, 0, 0.1])); k.extrude(lancet(w + t * 2.4, h + t * 1.8), 0.8, matte(f, [0, -t * 0.6, 0.35], { holes: [lancet(w, h).map(([x, y]): P2 => [x, y + t * 0.6])] }));
    k.box(t * 0.7, h * 0.93, 0.4, matte(f, [0, 0, 0.35])); for (const y of [0.3, 0.56]) k.box(w, t * 0.6, 0.34, matte(f, [0, h * y, 0.35])); k.box(w + t * 4, t, 1.4, matte(f, [0, -t * 1.4, 0.6]));
    if (o.cat) { const s = w * 0.11; k.group({ at: [w * 0.22, 0, 0.7] }, () => { k.lathe([[s, 0], [s * 1.05, s * 0.9], [s * 0.5, s * 2.1]], matte(INK, undefined, { sides: 8, scale: [1, 1, 0.5] })); k.ball(s * 0.75, matte(INK, [0, s * 2.6, 0], { seg: 8, scale: [1, 1, 0.5] })); for (const q of [-1, 1]) k.cone(s * 0.3, s * 0.7, matte(INK, [q * s * 0.45, s * 3, 0], { sides: 4 })); }); }
  }));
}
/** A frame of gilded wood round a hole of w x h (measured inside); y = 0 is the lower edge of the picture. */
export function frame(k: TrackKit, at: V3, w: number, h: number, o: { rot?: Rot; t?: number; tint?: Hex; crown?: boolean } = {}): void {
  const t = o.t ?? 0.9, c = o.tint ?? GOLD; k.deco(() => k.group({ at, rot: o.rot }, () => {
    for (const s of [-1, 1]) { k.box(t, h + t * 2, 0.7, gloss(c, [s * (w / 2 + t / 2), -t, 0.2], { round: 0.2 })); k.box(w + t * 1.4, t, 0.7, gloss(c, [0, s > 0 ? h : -t - 0.05, 0.2], { round: 0.2 })); k.box(t * 0.35, h, 0.95, gloss('#a8742a', [s * (w / 2 + t * 0.2), 0, 0.3])); for (const y of [-t / 2, h + t / 2]) k.ball(t * 0.8, gloss(c, [s * (w / 2 + t / 2), y, 0.4], { seg: 8 })); }
    if (o.crown !== false) { k.ball(t * 1.3, gloss(c, [0, h + t * 1.2, 0.5], { seg: 10, squash: 0.8 })); for (const s of [-1, 1]) { k.cone(t * 0.5, t, gloss(c, [s * t * 0.75, h + t * 1.9, 0.5], { sides: 4 })); k.ball(t * 0.17, gloss(INK, [s * t * 0.5, h + t * 1.35, 0.5 + t * 1.1], { seg: 6 })); k.tube([[s * t * 1.1, h + t * 1, 0.5], [s * t * 2.6, h + t * 1.9, 0.5], [s * t * 4, h + t * 1.1, 0.4]], (q) => t * (0.36 - 0.26 * q), gloss(c, undefined, { sides: 5, step: 0.8 })); } }
  }));
}
/** Drapes to both sides of whatever hangs between them: `w` wide, `h` high, with a pelmet. */
export function drapes(k: TrackKit, at: V3, w: number, h: number, o: { rot?: number; tint?: Hex; fold?: number } = {}): void {
  const c = o.tint ?? CRIMSON, q = o.fold ?? w * 0.24; k.deco(() => k.group({ at, rot: o.rot ?? 0 }, () => {
    for (const s of [-1, 1]) k.cloth([s * w / 2, h, 0.4], [s * (w / 2 - q), h, 0.4], [s * (w / 2 - q * 0.45), 0, 0.5], [s * w / 2, 0, 0.5], { ...thin(c), wave: 0.4, folds: 3, seg: 7 });
    k.cloth([-w / 2 - 0.6, h + 0.6, 0.9], [w / 2 + 0.6, h + 0.6, 0.9], [w / 2 + 0.6, h * 0.86, 0.9], [-w / 2 - 0.6, h * 0.86, 0.9], { ...thin(WINE), wave: 0.3, folds: 6, seg: 14 }); k.cyl(0.24, w + 3, gloss(BRASS, [w / 2 + 1.5, h + 0.7, 0.7], { rot: [0, 0, 90], sides: 6 }));
  }));
}
/** A web in a corner: `r` across, its back to -z. */
export function web(k: TrackKit, at: V3, r: number, o: { rot?: Rot } = {}): void {
  k.deco(() => k.group({ at, rot: o.rot }, () => { for (let i = 0; i <= 4; i++) { const a = i * 22.5 * RAD; k.tube([[0, 0, 0], [Math.cos(a) * r, -Math.sin(a) * r, 0]], 0.06, matte('#d8d4f0', undefined, { sides: 3, step: r })); } for (const q of [0.35, 0.6, 0.85]) k.tube(Array.from({ length: 5 }, (_, i): V3 => { const a = i * 22.5 * RAD; return [Math.cos(a) * r * q, -Math.sin(a) * r * q, 0]; }), 0.05, matte('#d8d4f0', undefined, { sides: 3, step: r, straight: true })); }));
}

// --------------------------------------------------------------------------------------------------- furniture

/** A chair for somebody who expects to sit for centuries: ears on the back, velvet on the seat, 6.6 high. */
export function chair(k: TrackKit, at: V3, o: { rot?: number; scale?: number; tint?: Hex } = {}): void {
  k.place(need(k, 'm-chair', () => { k.box(3, 0.4, 2.8, { mat: 'paint', only: 'collision', at: [0, 2.6, 0] }); k.box(3, 6, 0.4, { mat: 'paint', only: 'collision', at: [0, 0, -1.4] }); k.deco(() => {
    for (const x of [-1.25, 1.25]) for (const z of [-1.2, 1.2]) k.lathe([[0.24, 0], [0.16, 0.8], [0.3, 1.4], [0.2, 2.6]], matte(WALNUT, [x, 0, z], { sides: 6 })); k.box(3, 0.4, 2.8, matte(WALNUT, [0, 2.4, 0])); k.box(2.6, 0.45, 2.4, matte(CRIMSON, [0, 2.75, 0], { round: 0.18 }));
    k.extrude([[-1.5, 2.6], [1.5, 2.6], [1.5, 6], [1.7, 7.4], [0.8, 6.6], [0, 6.9], [-0.8, 6.6], [-1.7, 7.4], [-1.5, 6]], 0.35, matte(WALNUT, [0, 0, -1.4])); k.box(2.1, 2.7, 0.2, matte(CRIMSON, [0, 3.3, -1.16], { round: 0.09 }));
  }); }), { at, rot: o.rot ?? 0, scale: o.scale, tint: o.tint });
}
/** A bat, asleep, upside down: hang it by y = 0. */
export function sleeper(k: TrackKit, at: V3, o: { rot?: number; scale?: number } = {}): void {
  k.place(need(k, 'm-sleeper', () => k.deco(() => { k.ball(0.55, matte('#4a3a6a', [0, -1.1, 0], { seg: 8, squash: 1.5 })); k.ball(0.45, matte('#5a4a80', [0, -2.1, 0.1], { seg: 8 })); for (const s of [-1, 1]) { k.cone(0.2, 0.5, matte('#5a4a80', [s * 0.25, -2.4, 0.1], { sides: 4, rot: [180, 0, 0] })); k.ball(0.62, matte('#3a2a5a', [s * 0.34, -1.1, 0.06], { seg: 8, scale: [0.5, 1.6, 0.9] })); k.box(0.16, 0.04, 0.05, matte(INK, [s * 0.16, -2.1, 0.54])); } })), { at, rot: o.rot ?? 0, scale: o.scale });
}
/** A bat on the wing, for movers. */
export function bat(k: TrackKit, at: V3, s = 1, flap = 0.5): void {
  k.group({ at, scale: s }, () => k.deco(() => { k.ball(0.5, matte('#2f2350', undefined, { seg: 7 })); for (const q of [-1, 1]) { k.cone(0.16, 0.45, matte('#2f2350', [q * 0.22, 0.35, 0], { sides: 4 })); k.ball(0.09, lamp('#ffe27a', [q * 0.18, 0.1, 0.46], { seg: 5 })); k.add(flat([[0, 0.2], [1.1, 0.75], [2.4, 0.4], [2.1, -0.1], [1.6, -0.35], [1.2, 0], [0.7, -0.4], [0.35, -0.1], [0, -0.3]].map(([x, y]): P2 => [x * q, y]), 0.06), matte('#43306e', undefined, { rot: [-70, 0, q * flap * 40] })); } }));
}
/** A pile of toast, a loaf, crumbs: what the great blades in the loft are for. `l` long towards +z. */
export function loaf(k: TrackKit, at: V3, l: number, o: { rot?: number; scale?: number; slices?: number } = {}): void {
  const P: P2[] = [[-2.2, 0], [2.2, 0], [2.2, 2.2], ...arc(1.2, 2.9, 1.5, -10, 100, 4), ...arc(-1.2, 2.9, 1.5, 80, 190, 4), [-2.2, 2.2]], n = o.slices ?? 0;
  k.deco(() => k.group({ at, rot: o.rot ?? 0, scale: o.scale }, () => { k.extrude(P, l, matte('#c98544', [0, 0, l / 2])); k.add(flat(P.map(([x, y]): P2 => [x * 0.88, y * 0.92 + 0.12]), 0.1), matte('#f6dfa8', [0, 0, -0.02])); for (let i = 0; i < n; i++) k.group({ at: [0.4 * Math.sin(i * 2.3), 0, -0.9 - i * 1.25], rot: [-14 - i * 5, 5 * Math.sin(i * 1.7), 0] }, () => { k.extrude(P, 0.7, matte('#c98544')); for (const s of [-1, 1]) k.add(flat(P.map(([x, y]): P2 => [x * 0.88, y * 0.92 + 0.12]), 0.06), matte('#f6dfa8', [0, 0, s * 0.36])); }); }));
}
/** Three organ pipes' worth of organ: `n` pipes in a wooden case with ears, 2.6 wide each. */
export function organ(k: TrackKit, at: V3, n: number, h: number, o: { rot?: number } = {}): void {
  k.deco(() => k.group({ at, rot: o.rot ?? 0 }, () => { const w = n * 1.5; k.box(w + 3, 5, 3.4, { mat: 'panel', at: [0, 0, 0] }); k.box(w * 0.5, 0.5, 2, matte(CREAM, [0, 3.4, 2.4])); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.5, q = Math.abs(x) / (w / 2), y = h * (0.62 + 0.38 * q * q); k.lathe([[0.2, 5], [0.62, 7], [0.62, 5 + y]], gloss(i % 2 ? '#c9b8e8' : '#e8dcff', [x, 0, 0], { sides: 8 })); k.box(0.7, 0.9, 0.2, matte(INK, [x, 7.4, 0.6])); } for (const s of [-1, 1]) { k.box(1.6, h + 7, 3.6, { mat: 'panel', at: [s * (w / 2 + 1), 0, 0] }); k.cone(1.6, 4.4, { mat: 'panel', at: [s * (w / 2 + 1), h + 7, 0], sides: 4 }); } }));
}
/** A flat ghostly wisp of a word: letters out of alphabet noodles, one after the other along +x, `s` high. */
export function noodle(k: TrackKit, at: V3, ch: string, s: number, o: { rot?: Rot; tint?: Hex } = {}): void {
  const m = matte(o.tint ?? '#ffe08a', undefined, { sides: 7, step: 0.24 }), r = 0.13, tube = (P: P2[], closed = false): void => { k.tube(P.map(([x, y]): V3 => [x, 0, -y]), r, { ...m, closed } as never); };
  k.group({ at, rot: o.rot ?? 0, scale: s }, () => k.deco(() => {
    if (ch === 'O') tube(arc(0, 0.5, 0.42, 0, 330, 11), true); if (ch === 'B') { tube([[-0.3, 0], [-0.3, 0.5], [-0.3, 1]]); tube([[-0.3, 1], ...arc(0, 0.75, 0.25, 80, -80, 5), [-0.3, 0.5]]); tube([[-0.3, 0.5], ...arc(0.02, 0.26, 0.28, 80, -80, 5), [-0.3, 0]]); } if (ch === 'E') { tube([[0.3, 1], [-0.3, 1], [-0.3, 0], [0.3, 0]]); tube([[-0.3, 0.5], [0.2, 0.5]]); } if (ch === 'W') tube([[-0.42, 1], [-0.2, 0], [0, 0.6], [0.2, 0], [0.42, 1]]); if (ch === 'M') tube([[-0.38, 0], [-0.32, 1], [0, 0.4], [0.32, 1], [0.38, 0]]); if (ch === '!') { tube([[0, 1], [0, 0.35]]); k.ball(0.17, { ...m, at: [0, 0, 0], seg: 7 }); }
  }));
}
