// BACKYARD BURROW: who lives down here. Ants (thousands, every one of them busy), moles (a family business), and what they carry about.
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import { HAT, IRON, MOLE, SNOUT, flat, gloss } from './burrow_look.ts';
import { FACE, dot } from './garden_things.ts';

const ANT: Hex = '#9c4038', ANTDARK: Hex = '#6e2c34';
type Load = 'crumb' | 'egg' | 'leaf' | 'sugar' | 'case' | 'none';
interface Put { at: V3; rot?: Rot; scale?: number }
const put = (k: TrackKit, o: Put, fn: () => void): void => { k.group({ at: o.at, rot: o.rot, scale: o.scale }, () => k.deco(fn)); };

/** An ant, 3 long and 1.3 high at the back, looking along +z, on y = 0. What it carries is over its head. */
export function ant(k: TrackKit, o: Put & { load?: Load; hat?: Hex; tint?: Hex }): void {
  const c = o.tint ?? ANT; put(k, o, () => {
    k.ball(0.62, { ...gloss(c, [0, 0.92, -0.95], { scale: [1, 0.92, 1.35] }), seg: 9 }); k.ball(0.4, { ...gloss(c, [0, 0.86, 0.15], { scale: [0.9, 0.85, 1.2] }), seg: 7 }); k.ball(0.5, { ...gloss(c, [0, 1.12, 1], { scale: [1.05, 0.95, 0.95] }), seg: 9, id: FACE });
    for (const s of [-1, 1]) { k.ball(0.17, { ...flat('#fff6e6', [s * 0.27, 1.28, 1.35]), seg: 6, id: FACE }); dot(k, [s * 0.28, 1.29, 1.515], 0.09, s * 10); k.tube([[s * 0.18, 1.5, 1.2], [s * 0.42, 2.05, 1.45], [s * 0.6, 2.05, 1.95]], 0.055, { ...flat(ANTDARK), sides: 4, step: 2 }); for (const [z, a] of [[-0.35, -34], [0.1, 0], [0.5, 34]]) k.tube([[s * 0.25, 0.85, z], [s * 0.95, 1.15, z + a * 0.012], [s * 1.25, 0, z + a * 0.024]], 0.075, { ...flat(ANTDARK), sides: 4, step: 9, straight: true }); }
    if (o.hat) { k.cyl(0.46, 0.12, { ...flat(o.hat, [0, 1.5, 0.95]), sides: 9 }); k.ball(0.36, { ...flat(o.hat, [0, 1.56, 0.95]), part: 0.5, seg: 8 }); }
    const l = o.load ?? 'none', up: V3 = [0, 2.35, 0.5]; if (l !== 'none') for (const s of [-1, 1]) k.tube([[s * 0.35, 0.95, 0.35], [s * 0.7, 1.7, 0.5], [s * 0.45, 2.4, 0.5]], 0.07, { ...flat(ANTDARK), sides: 4, step: 9, straight: true });
    if (l === 'crumb') k.ball(0.75, { ...flat('#d99a4e', up, { scale: [1.2, 0.8, 1], rot: [0, 40, 10] }), seg: 6 }); else if (l === 'egg') k.ball(0.62, { mat: 'egg', at: up, scale: [0.85, 0.85, 1.3], seg: 9 }); else if (l === 'sugar') k.box(1.25, 1.25, 1.25, { mat: 'lump', at: [0, 2.25, 0.5], rot: [0, 18, 0] }); else if (l === 'leaf') k.ball(1, { ...flat('#7cc24a', [0, 2.6, 0.2], { scale: [0.8, 0.16, 2], rot: [-14, 0, 0] }), seg: 8 }); else if (l === 'case') { k.box(1.7, 1.15, 0.7, { ...flat('#c98a4a', [0, 2.35, 0.5]) }); k.box(0.16, 1.18, 0.74, flat('#7a4a34', [0.45, 2.34, 0.5])); k.box(0.16, 1.18, 0.74, flat('#7a4a34', [-0.45, 2.34, 0.5])); }
  });
}
/** Ants as props: six sorts of them cost no more than six ants, however many there are. No sun down here, so none of them throws a shadow. */
export function antProps(k: TrackKit): void { for (const l of ['crumb', 'egg', 'leaf', 'sugar', 'case', 'none'] as Load[]) k.prop(`ant ${l}`, () => ant(k, { at: [0, 0, 0], load: l }), { shadow: false }); }
export const antAt = (k: TrackKit, load: Load, at: V3, rot: Rot = 0, scale = 1): void => { k.place(`ant ${load}`, { at, rot, scale, solid: false }); };

/** One of the family, 3.6 high with the helmet, looking along +z. `arm` = what the right one does. */
export function mole(k: TrackKit, o: Put & { coat?: Hex; hat?: Hex | null; arm?: 'down' | 'up' | 'out'; vest?: Hex; tool?: 'pick' | 'sausage' | 'flag'; specs?: boolean }): void {
  const c = o.coat ?? MOLE, hat = o.hat === undefined ? HAT : o.hat; put(k, o, () => {
    k.lathe([[0.9, 0], [1.25, 0.5], [1.25, 1.3], [0.95, 2.2], [0.55, 2.85], [0, 3.05]], { ...flat(c), sides: 11 }); if (o.vest) k.lathe([[1.28, 0.45], [1.32, 0.9], [1.26, 1.45], [1.1, 1.95]], { ...flat(o.vest), sides: 11 }); for (const s of [-1, 1]) k.ball(0.45, { ...flat(SNOUT, [s * 0.55, 0.16, 0.75], { scale: [0.9, 0.5, 1.4] }), seg: 6 });
    k.cone(0.52, 1.2, { ...flat(c, [0, 2.1, 0.55], { rot: [78, 0, 0] }), sides: 9, id: FACE }); k.ball(0.27, { ...gloss(SNOUT, [0, 2.28, 1.72]), seg: 7, id: FACE }); for (const s of [-1, 1]) { dot(k, [s * 0.36, 2.52, 0.78], 0.1, s * 24); k.ball(0.2, { ...flat('#fffaf0', [s * 0.12, 1.93, 1.42], { scale: [0.7, 0.9, 0.5] }), seg: 5, id: FACE }); if (o.specs) k.torus(0.24, 0.05, { ...flat('#2c2036', [s * 0.34, 2.5, 0.86], { rot: [80, s * 20, 0] }), seg: 9, sides: 4 } as Prim); }
    for (const s of [-1, 1]) { const a = s < 0 ? o.arm ?? 'down' : 'down', e: V3 = a === 'up' ? [s * 1.5, 3, 0.5] : a === 'out' ? [s * 1.9, 1.9, 0.9] : [s * 1.35, 0.95, 0.75]; k.tube([[s * 0.8, 1.85, 0.1], [s * 1.35, a === 'up' ? 2.2 : 1.5, 0.4], e], 0.27, { ...flat(c), sides: 6, step: 2 }); k.ball(0.42, { ...flat(SNOUT, e, { scale: [1, 1, 0.7] }), seg: 6 }); for (const q of [-0.2, 0, 0.2]) k.cone(0.09, 0.34, { ...flat('#fff0d8', [e[0] + q, e[1] + 0.25, e[2] + 0.12], { rot: [30, 0, -q * 90] }), sides: 4 }); if (s < 0 && o.tool === 'pick') { k.cyl(0.1, 2.8, { ...flat('#b9784a', [e[0], e[1] - 1, e[2]]), sides: 5 }); k.tube([[e[0], e[1] + 1.4, e[2] - 1.1], [e[0], e[1] + 1.85, e[2]], [e[0], e[1] + 1.4, e[2] + 1.1]], (u) => 0.05 + 0.4 * u * (1 - u), { ...gloss('#c9d0e4'), sides: 5, step: 2 }); } if (s < 0 && o.tool === 'sausage') { k.cyl(0.06, 3, { ...flat('#c9d0e4', e, { rot: [70, 0, 0] }), sides: 4 }); k.tube([[e[0] - 0.7, e[1] + 1.1, e[2] + 2.8], [e[0], e[1] + 1, e[2] + 2.9], [e[0] + 0.7, e[1] + 1.1, e[2] + 2.8]], 0.26, { ...gloss('#d8603f'), sides: 7, step: 2 }); } if (s < 0 && o.tool === 'flag') { k.cyl(0.07, 2.2, { ...flat('#b9784a', e), sides: 4 }); k.box(1.3, 0.9, 0.06, flat('#63e58c', [e[0] - 0.65, e[1] + 1.3, e[2]])); } }
    if (hat) { k.cyl(0.86, 0.12, { ...gloss(hat, [0, 2.78, 0.16], { rot: [8, 0, 0] }), sides: 11 }); k.ball(0.66, { ...gloss(hat, [0, 2.82, 0.12]), part: 0.5, seg: 9 }); k.cyl(0.2, 0.14, { mat: 'lampglass', at: [0, 3.1, 0.7], rot: [82, 0, 0], sides: 8 }); }
  });
}
/** A tub on four wheels with a heap of ore in it. Its rim is y = 0, it rolls along x. */
export function orecart(k: TrackKit, l: number, w: number, look: number): void {
  k.deco(() => {
    const a = l / 2, b = w / 2; k.group({ rot: 90 }, () => k.extrude([[-b, 0], [-b * 0.72, -2.6], [b * 0.72, -2.6], [b, 0]], l, { mat: 'cart', at: [0, 0, 0] })); for (const s of [-1, 1]) { k.box(l + 0.3, 0.45, 0.45, { mat: 'iron', at: [0, -0.3, s * b] }); k.box(0.5, 0.55, w + 0.3, { mat: 'iron', at: [s * a, -0.36, 0] }); for (const x of [-1, 1]) k.cyl(0.85, 0.35, { mat: 'iron', at: [x * a * 0.62, -3.1, s * b * 0.62], rot: [90, 0, 0], sides: 10 }); k.box(0.3, 2.5, 0.35, { mat: 'iron', at: [s * a * 0.4, -2.6, b * 0.86], rot: [10, 0, 0] }); }
    k.box(0.9, 0.4, 0.4, { mat: 'iron', at: [a + 0.6, -1.9, 0] }); k.box(l - 0.5, 0.06, w - 0.5, { mat: 'minefloor', at: [0, -0.02, 0], world: true }); for (let i = 0; i < 6; i++) { const u = i * 2.4 + look * 1.7, r = 0.75 - (i % 3) * 0.18; k.cone(0.34 + (i % 2) * 0.14, 0.75 + (i % 3) * 0.2, { mat: 'nip', at: [Math.cos(u) * a * r, -0.55, Math.sin(u) * b * r * 0.9], rot: [18 * Math.sin(u * 3), 0, 18 * Math.cos(u * 2)], sides: 5 }); }
  });
}
/** Catnip ore: a bush of green crystals growing along +y. */
export function crystals(k: TrackKit, o: Put & { n?: number; seed?: number }): void {
  put(k, o, () => { const n = o.n ?? 6, q = o.seed ?? 0; for (let i = 0; i < n; i++) { const a = i * 2.4 + q, t = i ? 16 + 22 * ((i * 0.618 + q) % 1) : 0, h = i ? 1.5 + 1.6 * ((i * 0.38 + q) % 1) : 3.6, r = 0.32 + h * 0.1; k.group({ rot: [t * Math.cos(a), 0, -t * Math.sin(a)] }, () => { k.cyl(r, h, { mat: 'nip', sides: 5, r2: r * 0.86 }); k.cone(r * 0.86, r * 1.5, { mat: 'nip', at: [0, h, 0], sides: 5 }); }); } });
}
/** A miner's lamp on an iron arm: `side` = which way it sticks out. */
export function lantern(k: TrackKit, o: Put & { side?: number }): void {
  const s = o.side ?? 1; put(k, o, () => { k.tube([[0, 0, 0], [s * 0.5, 0.35, 0], [s * 1.1, 0.2, 0]], 0.08, { ...flat(IRON), sides: 4, step: 2 }); k.cyl(0.42, 0.16, { ...flat(IRON, [s * 1.1, -0.28, 0]), sides: 8 }); k.cyl(0.32, 0.85, { mat: 'lampglass', at: [s * 1.1, -1.12, 0], sides: 8 }); k.cyl(0.42, 0.16, { ...flat(IRON, [s * 1.1, -1.28, 0]), sides: 8 }); });
}
