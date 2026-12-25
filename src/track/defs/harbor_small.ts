// FISHBONE HARBOR, small fry: gulls, crabs and icicles of which there are dozens. Built ten to a metre, like the catalogues, at half their triangles.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, shiny } from './harbor_paint.ts';

const LR = [-1, 1] as const;
interface Small { rot?: number; scale?: number; seed?: number }

/** 9 tall, looks along +z, and does not think much of you. Seed: 0 with a fish, 1 with somebody's ice cream, 2 with nothing (yet). */
export function gull(k: TrackKit, at: V3, o: Small & { fly?: boolean } = {}): void {
  const v = (((o.seed ?? 0) % 3) + 3) % 3, fly = !!o.fly, id = `gull ${v}${fly ? ' up' : ''}`, white: Hex = '#fffaf2', grey: Hex = '#93b4dc', ink: Hex = '#3d4468', leg: Hex = '#ffb347';
  k.prop(id, () => k.deco(() => {
    k.ball(1, flat(white, [0, fly ? 0 : 3.8, -0.4], { scale: [1.75, 1.6, 3.1], rot: [fly ? 0 : -15, 0, 0], seg: 9 })); const H: V3 = fly ? [0, 0.9, 3.3] : [0, 7.4, 1.75];
    k.group({ at: H, rot: fly ? 0 : [-14, 12, 0][v] }, () => {
      if (!fly) k.cyl(1.5, 3.7, flat(white, [0, -3.5, -0.4], { r2: 0.95, sides: 8, open: true, rot: [6, 0, 0] })); k.ball(1.22, flat(white, [0, 0, 0], { seg: 9 }));
      for (const q of LR) { k.ball(0.5, flat('#ffe66b', [q * 0.66, 0.26, 0.78], { seg: 6 })); k.ball(0.23, flat(C.dark, [q * 0.72, 0.24, 1.18], { seg: 5 })); k.box(1.05, 0.42, 0.9, flat('#c3d0ea', [q * 0.68, 0.46, 0.86], { rot: [10, 0, q * 17] })); }
      k.cone(0.52, 2.2, shiny('#ffb52e', [0, -0.12, 0.9], { rot: [87, 0, 0], sides: 5 })); k.cone(0.4, 1.6, shiny('#f59a1f', [0, -0.36, 0.8], { rot: [v === 2 ? 112 : 97, 0, 0], sides: 4 }));
      if (!fly && v === 0) k.extrude([[-1.5, 0], [-0.5, 0.62], [0.6, 0.42], [1.2, 0], [1.9, 0.6], [1.9, -0.6], [1.2, 0], [0.6, -0.42], [-0.5, -0.62]].filter((_, i) => i !== 6) as [number, number][], 0.34, flat('#ff9a4a', [0.1, -0.35, 2.3], { rot: [0, 0, 10] }));
      if (!fly && v === 1) k.group({ at: [0.2, -0.3, 2.3], rot: [0, 0, 104] }, () => { k.cone(0.66, 1.9, flat('#e9ad62', [0, 0, 0], { rot: [180, 0, 0], sides: 5 })); k.ball(0.78, shiny('#ffb3cc', [0, 0.36, 0], { seg: 6 })); });
    });
    if (fly) for (const q of LR) { k.group({ at: [q * 1.2, 0.6, 0.4], rot: [0, q * -8, q * 24] }, () => k.box(5, 0.5, 2.7, flat(grey, [q * 2.2, 0, 0]))); k.group({ at: [q * 5.6, 2.5, 0.8], rot: [0, q * 20, q * -7] }, () => { k.box(4.6, 0.4, 2, flat('#b4cbe8', [q * 2, 0, 0])); k.box(2.6, 0.42, 1.3, flat(ink, [q * 5.2, -0.2, 0.1], { rot: [0, q * 9, q * -8] })); }); }
    else for (const q of LR) {
      k.extrude([[-1.8, 0.2], [-1.2, 1.4], [1, 1.5], [3.5, 0.5], [3.4, -0.7], [0.4, -1.1]], 0.4, flat(grey, [q * 1.62, 3.9, 0.1], { rot: [0, 90, 9] })); k.extrude([[3.3, 0.6], [6, -0.7], [3.2, -0.6]], 0.46, flat(ink, [q * 1.5, 3.9, 0.1], { rot: [0, 90, 9] }));
      k.box(0.3, 2.7, 0.3, flat(leg, [q * 0.8, 0, 0.1])); k.box(1.3, 0.16, 1.7, flat(leg, [q * 0.85, 0, 0.6]));
    }
    k.box(1.9, 0.3, 2.4, flat(white, [0, fly ? 0 : 2.7, -3.9], { rot: [fly ? 0 : -14, 0, 0] }));
  }));
  k.place(id, { at, rot: o.rot, scale: o.scale ?? 0.3, solid: false });
}

/** 13 wide with his fists up. Goes sideways, as a matter of principle. */
export function crab(k: TrackKit, at: V3, o: Small & { color?: Hex } = {}): void {
  const c = o.color ?? '#f2543a', id = `crab ${c}`;
  k.prop(id, () => k.deco(() => {
    k.ball(2.6, shiny(c, [0, 2.7, 0], { scale: [1.32, 0.74, 1], seg: 10 })); k.box(1.5, 0.22, 0.2, flat(C.dark, [0, 2.2, 2.42], { rot: [-10, 0, 0] }));
    for (const q of LR) {
      k.box(0.36, 1.7, 0.36, flat(c, [q * 0.95, 3.9, 1])); k.ball(0.78, flat('#fffdf6', [q * 0.95, 5.9, 1.1], { seg: 7 })); k.ball(0.36, flat(C.dark, [q * 0.86, 5.95, 1.72], { seg: 5 }));
      k.box(0.8, 3, 0.8, flat(c, [q * 3, 2.6, 0.9], { rot: [24, 0, q * -46] })); k.ball(1.35, shiny(c, [q * 5.2, 5.2, 1.9], { scale: [0.9, 1.15, 0.62], seg: 8 })); for (const e of LR) k.cone(0.56, 1.9, flat('#ffe3cf', [q * 5.2 + e * 0.55, 6, 1.9], { rot: [0, 0, e * -13], sides: 4 }));
      for (const e of [-1.5, -0.2, 1]) { k.box(0.5, 2.4, 0.5, flat(c, [q * 2.9, 1.9, e], { rot: [0, 0, q * -62] })); k.box(0.42, 2.9, 0.42, flat(c, [q * 5.4, 0, e * 1.3], { rot: [0, 0, q * 9] })); }
    }
  }));
  k.place(id, { at, rot: o.rot, scale: o.scale ?? 0.3, solid: false });
}

/** A row along x that hangs from the gutter at its origin. `snow` lies on top of it. */
export function icicles(k: TrackKit, at: V3, o: Small & { len: number; h?: number; snow?: boolean }): void {
  const { len, h = 5, snow } = o, id = `ice ${len} ${h}${snow ? ' snow' : ''}`;
  k.prop(id, () => k.deco(() => {
    const n = Math.round(len / 1.2); for (let i = 0; i < n; i++) { const l = h * (0.22 + 0.78 * Math.abs(Math.sin(i * 1.9 + len)) ** 1.7), w = 0.3 + l * 0.075; k.cone(w, l, shiny(['#aee0fb', '#9bd5f8', '#bfe9fd'][(i * 7) % 3] as Hex, [((i + 0.5) / n - 0.5) * len + Math.sin(i * 5) * 0.2, 0.1, Math.sin(i * 3) * 0.1], { rot: [180, 0, Math.sin(i * 11) * 3], sides: 5 })); }
    if (snow) { k.box(len, 0.9, 2.2, { ...flat('#eef6ff', [0, -0.35, 0]), round: 0.5 }); for (let x = -len / 2 + 2, i = 0; x < len / 2 - 1; x += 3.4 + (i % 3), i++) k.ball(1.7, flat('#ffffff', [x, 0.2, 0], { scale: [1.3, 0.62, 0.85], seg: 8 })); }
  }));
  k.place(id, { at, rot: o.rot, scale: o.scale ?? 0.42, solid: false });
}
