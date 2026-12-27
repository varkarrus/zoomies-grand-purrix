// ONCE UPON A TAIL, part 9: the things that stand about in the desert, each made once and placed many times. Yarn blows through it, because that is what tumbles in a country of cats.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, DARK, GOLD, INK, RED, WOOD } from './west_look.ts';
import { flat, RETELLING } from './west_plan.ts';

const once = (k: TrackKit, name: string, build: () => void): void => { if (!k.hasProp(name)) k.prop(name, build); };
export interface Spot { rot?: number; scale?: number; solid?: boolean }
const put = (k: TrackKit, name: string, at: V3, o: Spot = {}, build: () => void): void => { once(k, name, build); k.place(name, { at, rot: o.rot ?? k.rng.range(0, 360), scale: o.scale ?? 1, solid: o.solid }); };

/** A cactus as tall as a house. 0 and 1 hold up their arms, 2 has ears, 3 has given up. */
export function cactus(k: TrackKit, at: V3, o: Spot & { kind?: number } = {}): void {
  const kind = o.kind ?? k.rng.int(0, 3), green: Hex = ['#5fa05a', '#74a84e', '#5fa05a', '#8f9f52'][kind];
  put(k, `cactus${kind}`, at, o, () => {
    const h = [15, 12, 9, 11][kind], r = [1.5, 1.3, 2.1, 1.2][kind], t = (p: V3[], w: number): void => { k.tube(p, w, { ...flat(green, [0, 0, 0]), sides: 8, step: 1.4, solid: false }); const e = p[p.length - 1]; k.ball(w * 1.03, { ...flat(green, e), seg: 8, solid: false }); };
    k.cyl(r, h, { ...flat(green, [0, 0, 0]), sides: 9 }); k.ball(r * 1.02, { ...flat(green, [0, h, 0]), seg: 9, solid: false });
    k.deco(() => { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.35; k.box(0.16, h * 0.96, 0.16, { mat: 'paint', tint: '#3f7a4a', at: [Math.sin(a) * r * 1.02, 0.1, Math.cos(a) * r * 1.02], rot: (a * 180) / Math.PI }); } });
    if (kind === 0) { t([[0, 6, 0], [3, 6.2, 0], [4.2, 7.4, 0], [4.3, 11.5, 0]], 0.95); t([[0, 4.6, 0], [-2.8, 4.8, 0.3], [-3.8, 6, 0.4], [-3.9, 9, 0.4]], 0.85); }
    if (kind === 1) { t([[0, 5, 0], [2.6, 5.4, 0.4], [3.4, 6.8, 0.5], [3.4, 9.4, 0.5]], 0.8); }
    if (kind === 2) k.deco(() => { for (const q of [-1, 1]) k.cone(0.9, 1.9, { ...flat(green, [q * 1.15, h + 1.1, 0], { sides: 6 }), rot: [0, 0, -q * 20] }); for (const q of [-1, 1]) k.ball(0.32, flat(INK, [q * 0.75, h - 0.2, r * 0.93], { seg: 6 })); k.ball(0.24, flat('#ff8fa8', [0, h - 0.9, r * 1.0], { seg: 6 })); });
    if (kind === 3) { t([[0, 6.4, 0], [2.4, 6.4, 0], [3, 5, 0], [2.9, 3.2, 0]], 0.75); t([[0, 7.4, 0], [-2.2, 7.4, 0], [-2.8, 6, 0], [-2.7, 4.6, 0]], 0.7); }
    if (kind !== 3) k.deco(() => { for (const [x, z] of [[0.3, 0.2], [-0.5, 0.5]] as const) k.cone(0.55, 0.8, { ...flat('#ff6f9a', [x, h + r * 0.8, z], { sides: 6 }) }); });
  });
}

/** A stone nobody has moved since the beginning of the tale. */
export function stone(k: TrackKit, at: V3, o: Spot & { kind?: number } = {}): void {
  const kind = o.kind ?? k.rng.int(0, 2);
  put(k, `stone${kind}`, at, o, () => { const c: Hex = ['#d07a4a', '#c4663c', '#dd9058'][kind]; k.ball(2.4, { ...flat(c, [0, 0.7, 0], { seg: 7, squash: [0.7, 0.9, 0.6][kind] }), rot: [8, 20, 5] }); k.ball(1.4, { ...flat(c, [2.2, 0.3, 0.7], { seg: 6, squash: 0.8 }), solid: false }); });
}

/** Dry grass and a flower that does not mind. */
export const tuft = (k: TrackKit, at: V3, o: Spot = {}): void => put(k, 'tuft', at, { solid: false, ...o }, () => k.deco(() => { for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 0.5 + (i % 3) * 0.4; k.cone(0.16, 1.5 + (i % 4) * 0.4, { ...flat(i % 3 ? '#d9b04a' : '#a8a04a', [Math.sin(a) * l, 0, Math.cos(a) * l], { sides: 3 }), rot: [Math.cos(a) * 26, 0, -Math.sin(a) * 26] }); } k.ball(0.3, flat('#ff7f5a', [0.4, 1.7, 0.3], { seg: 5 })); }));

/** Here ended somebody's lunch: the bones of a fish as long as a wagon. */
export const bones = (k: TrackKit, at: V3, o: Spot = {}): void => put(k, 'bones', at, { solid: false, ...o }, () => k.deco(() => {
  const c: Hex = '#fff6df'; k.tube([[-9, 0.6, 0], [-3, 1.6, 0], [4, 1.5, 0], [10, 0.7, 0]], 0.42, { ...flat(c, [0, 0, 0]), sides: 6 });
  for (let i = 0; i < 7; i++) { const x = -7 + i * 2.2, s = 1 - Math.abs(i - 3.4) * 0.14; for (const q of [-1, 1]) k.tube([[x, 1.4, 0], [x + 0.3, 3.4 * s, q * 2.4 * s], [x + 0.5, 1.8 * s, q * 3.8 * s], [x + 0.6, 0.1, q * 3.5 * s]], 0.26, { ...flat(c, [0, 0, 0]), sides: 5 }); }
  k.ball(3, { ...flat(c, [-11.4, 1.6, 0], { seg: 9 }), scale: [1.15, 0.8, 0.8] }); for (const q of [-1, 1]) k.ball(0.7, flat(INK, [-12.2, 2.3, q * 2.1], { seg: 7 })); k.extrude([[0, 0], [4, 3.4], [3, 0.2], [4, -1]], 0.4, flat(c, [10, 1, 0]));
}));

/** A fence of poles, as many bays as fit between two places. */
export function poles(k: TrackKit, a: V3, b: V3, o: { tint?: Hex; h?: number; bay?: number } = {}): void {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (o.bay ?? 6))), h = o.h ?? 3, tint = o.tint ?? WOOD;
  k.deco(() => {
    for (let i = 0; i <= n; i++) { const t = i / n; k.cyl(0.32, h + 0.5, { ...flat(DARK, [a[0] + dx * t, a[1] + (b[1] - a[1]) * t - 0.4, a[2] + dz * t], { sides: 6, r2: 0.26 }) }); }
    for (const y of [h * 0.42, h * 0.85]) k.tube([[a[0], a[1] + y, a[2]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + y - 0.12, (a[2] + b[2]) / 2], [b[0], b[1] + y, b[2]]], 0.2, { ...flat(tint, [0, 0, 0]), sides: 5, straight: true, step: 40 });
  });
}

/** A signpost with a board, leaning as signposts do. Reads towards +z of `rot`. */
export function post(k: TrackKit, at: V3, rot0: number, text0: string, o: { w?: number; h?: number; up?: number; bg?: Hex; fg?: Hex; lean?: number; icon?: 'paw' | 'fish' | 'arrow' | 'warning'; both?: string } = {}): void {
  const re = RETELLING.get(k), other = re ? re.post(text0) : undefined; if (other === null) return; const text = other?.text ?? text0, rot = rot0 + (other?.turn ?? 0);
  const w = o.w ?? 8, h = o.h ?? 2.8, up = o.up ?? 4, bg = o.bg ?? CREAM;
  k.group({ at, rot: [0, rot, o.lean ?? 2.5] }, () => {
    k.cyl(0.34, up + h, { ...flat(DARK, [w > 7 ? -w * 0.32 : 0, -0.5, -0.35], { sides: 6 }) }); if (w > 7) k.cyl(0.34, up + h, { ...flat(DARK, [w * 0.32, -0.5, -0.35], { sides: 6 }) });
    k.deco(() => { k.box(w, h, 0.36, flat(bg, [0, up, 0])); k.box(w + 0.35, 0.22, 0.5, flat(DARK, [0, up + h - 0.02, 0])); for (const q of [-1, 1]) k.ball(0.16, flat(GOLD, [q * (w / 2 - 0.4), up + h - 0.45, 0.2], { seg: 5 })); });
    k.sign({ at: [0, up + h / 2, 0.2], size: [w - 0.7, h - 0.5], text, fg: o.fg ?? INK, ...(o.icon ? { icon: o.icon } : {}) }); if (o.both) k.sign({ at: [0, up + h / 2, -0.2], rot: 180, size: [w - 0.7, h - 0.5], text: o.both, fg: o.fg ?? INK });
  });
}

/** A lantern on a pole; it is only lit at night, but it is always there. */
export function lantern(k: TrackKit, at: V3, o: { h?: number; rot?: number; light?: boolean } = {}): void {
  const h = o.h ?? 7; once(k, `lantern${h}`, () => { k.cyl(0.3, h + 0.6, { ...flat(DARK, [0, -0.4, 0], { sides: 6 }) }); k.deco(() => { k.box(2.1, 0.24, 0.3, flat(DARK, [0.8, h - 0.2, 0])); k.cyl(0.55, 1.1, { mat: 'glow', tint: '#ffd98a', at: [1.6, h - 1.8, 0], sides: 7 }); k.cone(0.8, 0.7, flat(RED, [1.6, h - 0.7, 0], { sides: 7 })); k.cyl(0.65, 0.2, flat(DARK, [1.6, h - 2, 0], { sides: 7 })); }); });
  k.place(`lantern${h}`, { at, rot: o.rot ?? 0 }); if (o.light) { const a = ((o.rot ?? 0) * Math.PI) / 180; k.light([at[0] + Math.cos(a) * 1.6, at[1] + h - 1.4, at[2] - Math.sin(a) * 1.6], '#ffc46a', { intensity: 1.1, radius: 20, look: 'night' }); }
}

/** A ball of yarn that has come a long way: it rolls along a line, hops now and then, and begins again behind the hill. */
export function tumble(k: TrackKit, name: string, from: V3, to: V3, o: { r?: number; every?: number; speed?: number; tint?: Hex; from?: number; y?: (x: number, z: number) => number } = {}): void {
  const r = o.r ?? 1.5, dx = to[0] - from[0], dz = to[2] - from[2], L = Math.hypot(dx, dz), v = o.speed ?? 11, every = Math.max(o.every ?? 0, L / v + 1), ax = dz / L, az = -dx / L, at = k.toWorld([0, 0, 0]);
  k.mover(name, {
    solid: false, motion: (t, p, q) => { const x = ((((t + (o.from ?? 0)) % every) + every) % every) * v, u = Math.min(1, x / L), px = from[0] + dx * u, pz = from[2] + dz * u, g = o.y ? o.y(px, pz) : from[1] + (to[1] - from[1]) * u, hop = Math.abs(Math.sin(x * 0.16)) * 2.4 * (0.6 + 0.4 * Math.sin(x * 0.05)); p.set(px + at[0], x > L ? -60 : g + r + hop + at[1], pz + at[2]); const a = -x / r / 2; q.set(-ax * Math.sin(a), 0, -az * Math.sin(a), Math.cos(a)); },
    build: () => { const c = o.tint ?? '#2fb8b8'; k.ball(r, flat(c, [0, 0, 0], { seg: 10 })); for (let i = 0; i < 6; i++) k.torus(r * 0.99, 0.13, { ...flat(i % 2 ? '#1f8f98' : '#7fe0d8', [0, 0, 0], { seg: 14, sides: 4 }), rot: [i * 53, i * 71, i * 37] }); },
  });
}
