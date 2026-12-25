// KITTEN SCHOOL, part 8: the joiner's shop. Mouldings, panels, carved cats and suitcases: what keeps furniture from looking like boxes.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, paint, type Mood, type P2 } from '../props/home.ts';
import { C } from './school_look.ts';

/** A profile [how far out, height] run round a rectangular body, with proper corners. `sides`: 0 looks at -z, 1 at +x, 2 at +z, 3 at -x. */
export function moulding(x0: number, x1: number, z0: number, z1: number, prof: P2[], sides = '0123'): Shape {
  const s = G.shape(), ring = ([o, y]: P2): V3[] => [[x0 - o, y, z0 - o], [x1 + o, y, z0 - o], [x1 + o, y, z1 + o], [x0 - o, y, z1 + o]];
  for (let i = 1; i < prof.length; i++) { const a = ring(prof[i - 1]), b = ring(prof[i]); for (let j = 0; j < 4; j++) if (sides.includes(String(j))) { const q = (j + 1) % 4; G.quad(s, a[q], a[j], b[j], b[q]); } }
  return s;
}
/** A front, `w` x `h`, its lower edge in the middle of the origin, looking at +z, with a profile [how far in, how far forward] worked round it: drawers, doors, frames. */
export function plate(w: number, h: number, prof: P2[], field = true): Shape {
  const s = G.shape(), ring = ([i, z]: P2): V3[] => [[-w / 2 + i, i, z], [w / 2 - i, i, z], [w / 2 - i, h - i, z], [-w / 2 + i, h - i, z]]; let b = ring(prof[0]);
  for (let i = 1; i < prof.length; i++) { const a = b; b = ring(prof[i]); for (let j = 0; j < 4; j++) G.quad(s, a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]); }
  if (field) G.quad(s, b[0], b[1], b[2], b[3]); return s;
}
/** A frame with a panel sunk into it. */
export const PANEL: P2[] = [[0, 0], [0, 0.7], [0.25, 0.85], [0.9, 0.85], [1.15, 0.6], [1.35, 0.35]];
/** A drawer front, softly raised. */
export const DRAWER: P2[] = [[0, 0], [0, 0.55], [0.3, 0.8], [0.7, 0.8], [1, 0.62], [1.3, 0.62], [1.7, 0.86]];

/** A cat's head, carved, looking at +z. About 2 x `s` wide, `s` from its middle to the crown. */
export function carved(k: TrackKit, at: V3, s: number, c: Hex, mood: Mood = 'calm', o: { rot?: number; ink?: Hex; deep?: number; collar?: Hex; crown?: boolean } = {}): void {
  k.group({ at, rot: o.rot ?? 0 }, () => {
    k.extrude(grow(H.CATHEAD, s), o.deep ?? 0.8, { ...gloss(c), at: [0, 0, 0] }); k.extrude(grow(H.CATHEAD, s * 0.84, s * 0.84), (o.deep ?? 0.8) + 0.3, { ...gloss(c), at: [0, 0, 0], tint: c, id: 0.42 });
    H.decals(k, H.face(mood, { ink: o.ink ?? C.ink }), [0, -s * 0.12, (o.deep ?? 0.8) / 2 + 0.16], { scale: s * 0.92 });
    if (o.crown) k.extrude([[-0.62, 0], [0.62, 0], [0.8, 0.85], [0.36, 0.42], [0, 1], [-0.36, 0.42], [-0.8, 0.85]].map(([x, y]): P2 => [x * s * 0.6, y * s * 0.62 + s * 0.6]), 1, H.metal(H.GOLD, [0, 0, 0]));
  });
}
/** A flat column on a front that looks at +z: foot, three flutes, and a cat to carry the roof. */
export function pilaster(k: TrackKit, at: V3, h: number, c: Hex, dark: Hex, rot = 0, w = 3): void {
  k.group({ at, rot }, () => {
    k.add(plate(w + 0.8, 2, [[0, 0], [0, 1.3], [0.2, 1.5]]), paint(dark)); k.box(w, h - 4.6, 0.7, paint(c, [0, 2, 0.35])); for (const x of [-0.31, 0, 0.31]) k.add(H.bar([x * w, 2.6, 0.62], [x * w, h - 3.2, 0.62], w * 0.12, w * 0.12, 6), paint(c, undefined, { id: 0.37 }));
    k.add(plate(w + 0.6, 0.7, [[0, 0], [0, 1.2], [0.15, 1.35]]), H.metal(H.GOLD, [0, h - 3.2, 0])); carved(k, [0, h - 1.3, 0.8], w * 0.52, H.GOLD, 'sleep', { deep: 0.5 });
  });
}
/** A drop handle of brass. */
export function handle(k: TrackKit, at: V3, s = 1): void {
  k.group({ at, scale: s }, () => { k.box(2.6, 0.9, 0.16, { ...H.metal(H.GOLD, [0, -0.45, 0]), round: 0.07 }); k.add(H.pipe([[-0.95, 0.1, 0.1], [-0.9, -0.6, 0.4], [0, -0.95, 0.5], [0.9, -0.6, 0.4], [0.95, 0.1, 0.1]], 0.15, { sides: 6 }), H.metal(H.GOLD)); });
}

const TRIP = ['UNDER\nTHE BED', 'THE\nNEIGHBOUR', 'SUNBEAM', 'ROOF', 'THE BATH\n(once)', 'FRIDGE', 'LAP', 'VET\nnever again'];
/** An old suitcase that has seen the world, as far as the garden. Lies flat, `w` x `h` x `d`, handle toward +z. Stickers are signs, so build it in the world, not in a prop. */
export function suitcase(k: TrackKit, at: V3, w: number, h: number, d: number, c: Hex, o: { rot?: number; seed?: number; solid?: boolean; bare?: boolean } = {}): void {
  const q = o.seed ?? 0, strap = '#7d4629'; k.group({ at, rot: o.rot ?? 0 }, () => {
    k.box(w, h, d, { ...paint(c), round: 0.55, solid: o.solid ?? false }); k.deco(() => {
      k.add(moulding(-w / 2, w / 2, -d / 2, d / 2, [[-0.05, h * 0.5 - 0.22], [0.12, h * 0.5 - 0.16], [0.12, h * 0.5 + 0.16], [-0.05, h * 0.5 + 0.22]]), H.metal(H.GOLD));
      for (const s of [-1, 1]) { k.add(moulding(s * w * 0.3 - 0.45, s * w * 0.3 + 0.45, -d / 2, d / 2, [[0.1, 0.12], [0.1, h - 0.1], [0.02, h + 0.1], [-0.4, h + 0.1]]), paint(strap)); k.box(0.92, 0.12, d + 0.1, paint(strap, [s * w * 0.3, h, 0])); k.box(1.3, 0.9, 0.3, { ...H.metal(H.GOLD, [s * w * 0.3, h * 0.5 - 0.1, d / 2 + 0.16]), round: 0.1 }); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0.42, h - 0.42]) k.ball(0.72, { ...H.metal('#e8c27a', [sx * (w / 2 - 0.42), y, sz * (d / 2 - 0.42)]), seg: 8 });
      k.add(H.pipe([[-1.5, h * 0.62, d / 2], [-1.35, h * 0.62, d / 2 + 0.8], [0, h * 0.62, d / 2 + 1.05], [1.35, h * 0.62, d / 2 + 0.8], [1.5, h * 0.62, d / 2]], 0.24, { sides: 6 }), paint(strap));
    });
    if (o.bare) return; const tag = (p: V3, rot: V3, z: number, i: number): void => { const col = [C.sun, C.cream, C.teal, C.rasp, '#cfeef0', C.orange][(q * 2 + i) % 6]; k.sign({ at: p, rot, size: [z, z * 0.72], text: TRIP[(q * 3 + i) % TRIP.length], font: 'display', fg: col === (C.teal as string) || col === (C.rasp as string) ? C.cream : C.ink, bg: col, border: C.white, shape: i % 2 ? 'rect' : 'round' }); };
    tag([-w * 0.05, h + 0.13, -d * 0.2], [-90, 0, 14], Math.min(3.6, w * 0.4), 0); tag([w * 0.06, h + 0.13, d * 0.24], [-90, 0, -11], Math.min(3, w * 0.34), 1); if (h > 3) tag([-w * 0.02, h * 0.24, -d / 2 - 0.06], [0, 180, 7], Math.min(3.2, h * 0.7), 2);
  });
}

/** A fir with snow on it; `h` high. */
export function firs(k: TrackKit): void {
  k.prop('fir', () => k.deco(() => { // 10 high
    k.cyl(0.5, 1.6, paint(C.timber, undefined, { sides: 7 })); for (let i = 0; i < 4; i++) { const r = 3 - i * 0.62, y = 1.2 + i * 2, n = 9; k.lathe([[r * 0.35, y + 0.5], [r, y], [r * 0.92, y + 0.35], [r * 0.2, y + 2.7], [0, y + 2.9]], paint(['#2b6f63', '#317c6c', '#388874', '#40957e'][i] as Hex, [0, 0, 0], { sides: n, rot: i * 17 })); k.lathe([[r * 0.7, y + 0.98], [r * 0.6, y + 1.42], [r * 0.2, y + 2.82], [0, y + 3.02]], { mat: 'snow', at: [0, 0, 0], sides: n, rot: i * 17 }); }
  }));
}
export const fir = (k: TrackKit, at: V3, h: number, rot = 0): void => { k.place('fir', { at, scale: h / 10, rot, solid: false }); };

/** Shorthand for something painted with a pattern of the home props. */
export const soft = (t: H.Textile, c: Hex, at?: V3, o?: Partial<Prim>): Prim => ({ ...H.cloth(t, c, at, o as never) }) as Prim;
