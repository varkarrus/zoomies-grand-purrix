// BACKYARD BOLT, odds and ends: small things made of a few dozen triangles each, for all the places where a whole prop would be too much.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import type { Rot } from '../kit.ts';
import { CREAM, RED, SUNNY, flat, gloss, slab } from './garden_looks.ts';

type P2 = [number, number];
/** Where, which way round, how big. Everything stands on y = 0 and looks along +z. Scenery only. */
interface Put { at: V3; rot?: Rot; scale?: number }
const put = (k: TrackKit, o: Put, fn: () => void): void => { k.group({ at: o.at, rot: o.rot, scale: o.scale }, () => k.deco(fn)); };

/** A notice on a board. One or several lines, each [text, height, colour?, font?]; `posts` = length of its legs, 0 = nailed to something. */
export type Line = [text: string, h: number, fg?: Hex, font?: 'display' | 'hand' | 'serif' | 'pixel' | 'brush'];
export function notice(k: TrackKit, o: Put & { w: number; lines: Line[]; posts?: number; mat?: string; bg?: Hex; tilt?: number }): void {
  const H = o.lines.reduce((s, l) => s + l[1], 0) + 0.9, y = o.posts ?? 0; put(k, o, () => k.group({ rot: [0, 0, o.tilt ?? 0] }, () => {
    slab(k, o.w, H, 0.35, { mat: o.mat ?? 'cap', tint: o.bg, at: [0, y, 0] }); if (y) for (const s of [-1, 1]) k.box(0.42, y + H * 0.7, 0.3, { mat: 'wood', at: [s * o.w * 0.33, -0.5, -0.3] }); else for (const s of [-1, 1]) k.cyl(0.16, 0.14, { ...gloss('#8a8296', [s * (o.w / 2 - 0.5), y + H - 0.5, 0.16], { rot: [90, 0, 0] }), sides: 6 });
    let t = y + H - 0.45; for (const [text, h, fg, font] of o.lines) { k.sign({ at: [0, t - h / 2, 0.24], size: [o.w - 0.9, h * 0.96], text, fg: fg ?? '#7a3b2e', font: font ?? 'hand' }); t -= h; }
  }));
}

/** An eye, for a face with the id FACE: with an outline of its own it would turn into a cross from afar, and everybody would look dead. */
export const FACE = 0.23, dot = (k: TrackKit, at: V3, r: number, yaw = 0): void => { k.cone(r, 0.03, { ...flat('#2c2036', at, { rot: [90, yaw, 0], scale: [1, 1, 1.35] }), sides: 7, id: FACE }); };

/** A gnome for the middle distance, 5 high. `arm` = where the right one points: up, to the side, or nowhere. */
export function gnome(k: TrackKit, o: Put & { hat?: Hex; coat?: Hex; arm?: 'up' | 'side'; lean?: number }): void {
  const coat = o.coat ?? '#4f8fd0', hat = o.hat ?? RED; put(k, o, () => k.group({ rot: [o.lean ?? 0, 0, 0] }, () => {
    for (const s of [-1, 1]) k.box(0.7, 0.6, 1.2, flat('#5b3b30', [s * 0.55, 0, 0.25])); k.lathe([[1.15, 0.4], [1.35, 1], [1, 2.3], [0.5, 2.8]], { ...flat(coat), sides: 9 }); k.cyl(1.32, 0.3, { ...flat('#5b3b30', [0, 1.1, 0]), sides: 9, open: true });
    k.ball(0.82, { ...flat('#ffcfa8', [0, 3, 0.1]), seg: 8, id: FACE }); k.cone(0.86, 1.7, { ...flat(WHITEBEARD, [0, 2.95, 0.42], { rot: [168, 0, 0], scale: [1, 1, 0.6] }), sides: 7 }); k.ball(0.25, { ...flat('#ff9a7a', [0, 3.05, 0.98]), seg: 5 }); for (const s of [-1, 1]) dot(k, [s * 0.36, 3.3, 0.9], 0.13, s * 18); k.cone(1, 2.5, { ...flat(hat, [0, 3.35, 0], { rot: [-7, 0, 5] }), sides: 9 });
    for (const s of [-1, 1]) { const e: V3 = s > 0 || !o.arm ? [s * 1.15, 1.3, 0.75] : o.arm === 'up' ? [s * 1.5, 3.9, 0.6] : [s * 2.4, 2.5, 0.7]; k.tube([[s * 0.75, 2.35, 0], [s * 1.35, o.arm && s < 0 ? 2.3 : 1.8, 0.35], e], 0.3, { ...flat(coat), sides: 5, step: 2 }); k.ball(0.3, { ...flat('#ffcfa8', e), seg: 5 }); }
  }));
}
const WHITEBEARD: Hex = '#fffaf0';

/**
 * A gnome to be knocked over, as large as the catalogue's. Whatever can fly is drawn everywhere at once, so he has to make do with a third of its
 * triangles. 0 waves, 1 has brought you a daisy, 2 would like you to stop.
 */
export function skittle(k: TrackKit, at: V3, o: { look: number; hat: Hex; coat: Hex; scale: number; rot: number }): void {
  const name = `garden gnome ${o.look}${o.hat}${o.coat}`; k.knockKind(name, { radius: 1.9, height: 9, sound: 'ceramic', build: () => k.group({ scale: 1.83 }, () => {
    gnome(k, { at: [0, 0, 0], hat: o.hat, coat: o.coat, arm: (['up', undefined, 'side'] as const)[o.look] }); k.cyl(1.02, 0.3, { ...flat(CREAM, [0, 3.36, 0]), sides: 9 }); k.box(0.52, 0.44, 0.12, gloss('#ffcf3f', [0, 1.05, 1.27]));
    for (const s of [-1, 1]) k.cone(0.2, 0.75, { ...flat(WHITEBEARD, [s * 0.05, 2.86, 1.06], { rot: [0, 0, s * -104] }), sides: 5 });
    if (o.look === 1) k.group({ at: [1.15, 1.2, 1], rot: [16, 0, -10] }, () => { k.box(0.12, 2.1, 0.12, flat('#6fae4a')); k.group({ at: [0, 2.1, 0], rot: [62, 0, 0] }, () => { for (let i = 0; i < 6; i++) k.cone(0.24, 0.72, { ...flat('#ffffff', [0, 0, 0], { rot: [90, i * 60, 0], scale: [1, 1, 0.4] }), sides: 4 }); k.ball(0.27, { ...gloss(SUNNY), seg: 6, squash: 0.6 }); }); });
  }) }); k.knock(name, at, { scale: o.scale, rot: o.rot });
}

/** What a dog likes best, lying along x, `l` long. */
export function bone(k: TrackKit, o: Put & { l?: number; tint?: Hex }): void {
  const l = (o.l ?? 5) / 2, r = l * 0.24, P: P2[] = []; for (const [cx, cy, a0, a1] of [[l - r, r * 0.85, -45, 195], [-l + r, r * 0.85, -15, 225], [-l + r, -r * 0.85, 135, 375], [l - r, -r * 0.85, 165, 405]]) for (let i = 0; i <= 7; i++) { const a = ((a0 + ((a1 - a0) * i) / 7) * Math.PI) / 180; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  put(k, o, () => k.extrude(P, r * 1.1, flat(o.tint ?? CREAM)));
}

/** One slipper, 2.6 long, toe towards +z. There is never a second one. */
export function slipper(k: TrackKit, o: Put & { tint: Hex; pom?: Hex }): void {
  put(k, o, () => { k.box(1.15, 0.22, 2.6, flat('#8a5a44')); k.ball(0.72, { ...flat(o.tint, [0, 0.24, 0.62], { scale: [0.86, 0.95, 1.05] }), part: 0.5, seg: 9 }); if (o.pom) k.ball(0.26, { ...flat(o.pom, [0, 0.95, 0.72]), seg: 6 }); });
}

/** A boat folded from yesterday's newspaper, 4 long. */
export function boat(k: TrackKit, o: Put): void {
  const L = 2, hull = (s: number): void => { k.quad([-L, 1.1, 0], [-L * 0.55, 0, s * 0.1], [L * 0.55, 0, s * 0.1], [L, 1.1, 0], { mat: 'paper' }); k.quad([-L, 1.1, 0], [L, 1.1, 0], [L * 0.5, 0.95, s * 0.85], [-L * 0.5, 0.95, s * 0.85], { mat: 'paper' }); k.quad([-L * 0.5, 0.95, s * 0.85], [L * 0.5, 0.95, s * 0.85], [L * 0.55, 0, s * 0.1], [-L * 0.55, 0, s * 0.1], { mat: 'paper' }); };
  put(k, o, () => { hull(1); hull(-1); k.quad([-0.95, 0.9, 0], [0.95, 0.9, 0], [0.04, 2.5, 0], [-0.04, 2.5, 0], { mat: 'paper' }); });
}

/** A toadstool, `h` high. `cap` decides who lives there. */
export function toadstool(k: TrackKit, o: Put & { cap?: Hex; door?: boolean }): void {
  put(k, o, () => {
    k.lathe([[0.62, -0.2], [0.42, 0.6], [0.4, 1.9]], { ...flat(CREAM), sides: 8 }); k.lathe([[0.3, 1.7], [1.7, 1.55], [1.62, 2], [1.1, 2.7], [0, 3.05]], { ...gloss(o.cap ?? RED), sides: 11 }); for (const [a, r, y] of [[20, 1.32, 2.44], [140, 1.36, 2.4], [255, 1.3, 2.46], [80, 0.62, 2.86], [205, 0.66, 2.84], [320, 1.5, 2.2]]) k.ball(0.24, { ...flat(CREAM, [Math.sin((a * Math.PI) / 180) * r, y, Math.cos((a * Math.PI) / 180) * r], { scale: [1, 0.55, 1] }), seg: 6 });
    if (o.door) { k.cyl(0.36, 0.12, { ...flat('#8a5a34', [0, 0.62, 0.4], { rot: [90, 0, 0] }), sides: 9 }); k.ball(0.07, { ...gloss('#ffd23f', [0.18, 0.6, 0.54]), seg: 5 }); }
  });
}

/** A pennant on a lolly stick. `sign` = icon painted on both sides. */
export function pennant(k: TrackKit, o: Put & { h?: number; tint?: Hex }): void {
  const h = o.h ?? 5; put(k, o, () => { k.box(0.34, h, 0.12, { mat: 'wood' }); k.cloth([0.16, h - 0.2, 0], [3.2, h - 0.9, 0], [3.2, h - 1.3, 0], [0.16, h - 2.4, 0], { mat: 'cloth', tint: o.tint ?? RED, wave: 0.35, folds: 1, seg: 5 }); });
}

/** A kite that has been in the tree since spring, facing +z. */
export function kite(k: TrackKit, o: Put): void {
  put(k, o, () => {
    const T: V3 = [0, 5, 0], B: V3 = [0, -7, 0], L: V3 = [-4.4, 0.6, 0.5], R: V3 = [4.4, 0.6, 0.5], M: V3 = [0, 0.6, -0.4]; for (const [a, b, c] of [[T, L, RED], [T, R, SUNNY], [B, L, SUNNY], [B, R, RED]] as const) k.extrude([[a[0], a[1]], [b[0], b[1]], [M[0], M[1]]], 0.2, flat(c));
    for (const s of [-1, 1]) { k.ball(0.62, { ...flat('#3a2f4f', [s * 1.35, 1.5, 0.12], { scale: [1, 1.2, 0.3] }), seg: 7 }); k.box(1.8, 0.16, 0.1, flat('#3a2f4f', [s * 2, -0.1, 0.14], { rot: [0, 0, s * 9] })); } k.cone(0.5, 0.7, { ...flat('#3a2f4f', [0, 0.4, 0.14], { rot: [0, 0, 180] }), sides: 3 });
    const tail: V3[] = [B, [1.6, -10, 0.8], [-0.8, -13.4, 1.6], [1.2, -17, 1], [0, -20, 2.4]]; k.tube(tail, 0.12, { ...flat(CREAM), sides: 3, step: 1.8 }); for (const [i, c] of [[1, SUNNY], [2, RED], [3, '#5fb0cc'], [4, SUNNY]] as const) for (const s of [-1, 1]) k.cone(0.75, 1.5, { ...flat(c, tail[i], { rot: [0, 0, s * 80 + i * 20], scale: [1, 1, 0.35] }), sides: 4 });
  });
}
