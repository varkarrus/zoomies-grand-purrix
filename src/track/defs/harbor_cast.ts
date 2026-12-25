// FISHBONE HARBOR, the cast: one way of drawing a cat, for everybody who works here. About 8 units tall, sitting, looking along +z.
import type { Hex, V3 } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';
import { C, flat, shiny } from './harbor_paint.ts';

const LR = [-1, 1] as const;
export type Hat = 'captain' | 'sou' | 'helmet' | 'fur' | 'chef' | 'wool';
export interface Look { fur?: Hex; pale?: Hex; dark?: Hex; coat?: Hex; shirt?: Hex; scarf?: Hex; eyes?: 'open' | 'shut' | 'wide'; look?: [number, number]; hat?: Hat; hatColor?: Hex; body?: boolean; tail?: V3[]; beard?: Hex; rot?: Rot; scale?: number | V3 }

/** Somebody. Never collides: put a blocker where it matters. */
export function puss(k: TrackKit, at: V3, o: Look = {}): void {
  const { fur = '#e8954a', pale = '#fff0da', dark = '#8a4a34', eyes = 'open', look = [0, 0], body = true } = o;
  k.group({ at, rot: o.rot, scale: o.scale }, () => k.deco(() => {
    if (body) {
      k.ball(2.2, flat(o.coat ?? fur, [0, 2.2, 0], { scale: [1.02, 1.14, 0.94], seg: 12 })); k.ball(1.72, flat(o.shirt ?? pale, [0, 2.2, 0.66], { scale: [0.86, 1.08, 0.9], seg: 10 }));
      for (const q of LR) k.ball(0.72, flat(pale, [q * 1.05, 0.42, 1.65], { scale: [0.9, 0.66, 1.25], seg: 7 })); if (o.scarf) k.torus(1.34, 0.42, flat(o.scarf, [0, 4.3, 0.1], { seg: 14, sides: 6 }));
      if (o.coat) for (const h of [1.3, 2.3, 3.3]) k.ball(0.18, shiny(C.lamp, [0.5, h, 2.22 - Math.abs(h - 2.3) * 0.16], { seg: 6 }));
    }
    k.ball(1.95, flat(fur, [0, 5.9, 0.2], { scale: [1.13, 0.96, 1], seg: 13 })); k.ball(0.86, flat(pale, [0, 5.25, 1.72], { scale: [1.32, 0.8, 0.72], seg: 9 })); k.ball(0.25, flat('#e8768a', [0, 5.72, 2.3], { scale: [1.25, 0.8, 0.8], seg: 6 }));
    for (const q of LR) {
      k.cone(0.82, 1.65, flat(fur, [q * 1.32, 6.95, 0.05], { rot: [0, 0, -q * 17], sides: 4 })); k.cone(0.48, 1.1, flat('#f0a8a0', [q * 1.3, 7.05, 0.4], { rot: [4, 0, -q * 17], sides: 4 }));
      if (eyes === 'shut') k.tube([[q * 0.86 - 0.42, 6.06, 2.02], [q * 0.86, 6.3, 2.12], [q * 0.86 + 0.42, 6.06, 1.94]], 0.1, flat(C.dark, [0, 0, 0], { sides: 4 }));
      else { const big = eyes === 'wide' ? 1.34 : 1; k.ball(0.56 * big, flat(C.white, [q * 0.84, 6.24, 1.76], { scale: [0.92, 1.12, 0.55], seg: 9 })); k.ball((eyes === 'wide' ? 0.17 : 0.3), flat(C.dark, [q * 0.84 + look[0] * 0.22, 6.24 + look[1] * 0.24, 2.08], { scale: [0.9, 1.2, 0.5], seg: 6 })); }
      for (const h of [0, 1]) k.tube([[q * 0.8, 5.3 - h * 0.16, 2.1], [q * 2.9, 5.55 - h * 0.62, 1.9]], 0.045, flat(C.white, [0, 0, 0], { sides: 3, straight: true })); k.tube([[0, 5.42, 2.36], [q * 0.3, 5.08, 2.34], [q * 0.62, 5.2, 2.2]], 0.065, flat(dark, [0, 0, 0], { sides: 3 }));
    }
    for (const x of [-0.42, 0, 0.42]) k.box(0.2, 0.75, 0.14, flat(dark, [x, 6.95 - Math.abs(x) * 0.2, 1.6 - Math.abs(x) * 0.25], { rot: [-38, 0, 0] }));
    if (o.beard) { k.ball(1.25, flat(o.beard, [0, 4.55, 1.35], { scale: [1.3, 0.95, 0.7], seg: 11 })); for (const q of LR) k.tube([[0, 5.45, 2.35], [q * 0.8, 5.2, 2.4], [q * 1.7, 5.6, 1.9]], (t) => 0.32 - 0.22 * t, flat(o.beard, [0, 0, 0], { sides: 6 })); }
    if (o.tail) k.tube(o.tail, (t) => 0.46 - 0.12 * t, flat(fur, [0, 0, 0], { sides: 7 }));
    hat(k, o.hat, o.hatColor);
  }));
}

function hat(k: TrackKit, kind?: Hat, tint?: Hex): void {
  if (kind === 'captain') { k.cyl(1.72, 0.8, flat(tint ?? C.navy, [0, 7.05, 0.1], { rot: [-7, 0, 0], sides: 18 })); k.cyl(1.72, 0.55, flat(C.white, [0, 7.8, 0], { r2: 2.5, rot: [-7, 0, 0], sides: 18 })); k.cyl(2.5, 0.5, flat(C.white, [0, 8.33, -0.07], { r2: 1.9, rot: [-7, 0, 0], sides: 18 })); k.ball(1.5, shiny(C.dark, [0, 7.05, 1.35], { scale: [1, 0.1, 0.72], rot: [14, 0, 0], seg: 12 })); k.ball(0.42, shiny(C.rope, [0, 7.6, 1.86], { seg: 7, scale: [1, 1, 0.5] })); }
  else if (kind === 'sou') { k.cyl(3, 0.26, shiny(tint ?? C.rope, [0, 6.95, -0.3], { r2: 2.5, rot: [-12, 0, 0], sides: 18 })); k.ball(1.95, shiny(tint ?? C.rope, [0, 7.05, -0.25], { part: 0.5, squash: 0.86, rot: [-12, 0, 0], seg: 14 })); }
  else if (kind === 'helmet') { k.ball(2.02, shiny(tint ?? C.rope, [0, 6.95, 0], { part: 0.5, squash: 0.92, rot: [-6, 0, 0], seg: 14 })); k.cyl(2.35, 0.2, shiny(tint ?? C.rope, [0, 6.9, 0.22], { rot: [-6, 0, 0], sides: 16 })); k.box(0.7, 0.5, 3.4, shiny(C.white, [0, 8.4, 0], { rot: [-6, 0, 0] })); }
  else if (kind === 'fur') { k.torus(1.75, 0.62, flat(tint ?? '#7d6a78', [0, 7.15, 0.05], { seg: 16, sides: 7, rot: [-8, 0, 0] })); k.ball(1.75, flat(tint ?? '#7d6a78', [0, 7.3, 0], { part: 0.5, squash: 0.7, seg: 12 })); for (const q of LR) k.ball(0.8, flat(tint ?? '#7d6a78', [q * 2.1, 5.9, 0.1], { scale: [0.5, 1.5, 0.8], seg: 8 })); }
  else if (kind === 'chef') { k.cyl(1.6, 1.3, flat(C.white, [0, 7.1, 0], { sides: 14 })); for (const [x, z] of [[-0.9, 0], [0.9, 0.2], [0, 0.9], [0, -0.7]]) k.ball(1.25, flat(C.white, [x, 8.9, z], { seg: 9 })); }
  else if (kind === 'wool') { k.ball(1.95, flat(tint ?? C.red, [0, 6.9, 0], { part: 0.5, squash: 1, seg: 14 })); k.torus(1.8, 0.36, flat(C.cream, [0, 7, 0.05], { seg: 16, sides: 6 })); k.ball(0.62, flat(C.cream, [0, 9.1, 0], { seg: 8 })); }
}

/** Somebody on the way somewhere, on four legs, along +z. `stride` 1 or -1: which pair is in front. */
export function walker(k: TrackKit, at: V3, o: Look & { stride?: number } = {}): void {
  const { fur = '#e8954a', pale = '#fff0da', stride = 1 } = o; k.group({ at, rot: o.rot, scale: o.scale }, () => { k.deco(() => {
    k.ball(1.9, flat(o.coat ?? fur, [0, 3.5, -0.2], { scale: [0.84, 0.84, 1.62], seg: 12 })); for (const q of LR) for (const e of LR) { const z = e * 1.95 - 0.2, s = stride * q * e * 0.85; k.tube([[q * 0.9, 3.2, z], [q * 0.98, 1.7, z + s * 0.4], [q, 0.45, z + s]], 0.5, flat(fur, [0, 0, 0], { sides: 6 })); k.ball(0.6, flat(pale, [q, 0.38, z + s + 0.2], { scale: [0.95, 0.62, 1.3], seg: 7 })); }
    k.tube([[0, 3.9, -3], [0.2, 5, -4.1], [0.1, 6.6, -4.2], [-0.5, 7.7, -3.7]], (t) => 0.42 - 0.1 * t, flat(fur, [0, 0, 0], { sides: 6 }));
  }); puss(k, [0, -0.7, 2.7], { ...o, rot: undefined, scale: 0.92, body: false, tail: undefined }); });
}

/** A sleeve and a paw. */
export function arm(k: TrackKit, p: V3[], sleeve: Hex, paw: Hex = '#fff0da', r = 0.62): void {
  k.deco(() => { k.tube(p, r, flat(sleeve, [0, 0, 0], { sides: 7 })); const e = p[p.length - 1], b = p[p.length - 2], l = Math.hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]) || 1; k.ball(r * 1.24, flat(paw, [e[0] + ((e[0] - b[0]) / l) * r * 0.5, e[1] + ((e[1] - b[1]) / l) * r * 0.5, e[2] + ((e[2] - b[2]) / l) * r * 0.5], { seg: 9 })); });
}
