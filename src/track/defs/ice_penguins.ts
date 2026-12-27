// PURRMAFROST: the locals. They were here first, they queue for everything, and they have the only shop.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, shine } from './ice_look.ts';

/** What a penguin has on or with it. */
export interface Dress { hat?: Hex; scarf?: Hex; shades?: boolean; paper?: boolean; tray?: boolean; grey?: boolean }
/** One penguin, 3.4 units high, standing on its feet and looking towards +z. */
export function penguin(k: TrackKit, o: Dress = {}): void {
  const coat: Hex = o.grey ? '#9aa6bc' : C.penguin, id = 0.35; k.ball(1.12, flat(coat, [0, 1.5, 0], { scale: [1, 1.22, 0.92], seg: 11, id })); k.ball(0.98, flat(C.white, [0, 1.36, 0.26], { scale: [0.88, 1.12, 0.86], seg: 11, id: 0.36 })); k.ball(0.74, flat(coat, [0, 2.86, 0.06], { seg: 11, id }));
  for (const q of [-1, 1]) {
    k.ball(0.33, flat(C.white, [q * 0.3, 2.9, 0.53], { scale: [0.95, 1.2, 0.6], seg: 7, id: 0.36 })); k.ball(0.62, flat(coat, [q * 1.1, 1.62, 0.02], { scale: [0.24, 1.25, 0.6], rot: [0, 0, q * 20], seg: 7, id: 0.34 })); k.ball(0.5, flat(C.beak, [q * 0.48, 0.14, 0.42], { scale: [0.8, 0.28, 1.2], seg: 7 }));
    if (!o.shades) k.ball(0.115, flat(C.ink, [q * 0.29, 2.95, 0.74], { seg: 6 }));
  }
  k.cone(0.2, 0.62, { ...flat(C.beak, [0, 2.7, 0.72], { rot: [90, 0, 0] }), sides: 8 }); k.cone(0.4, 0.9, { ...flat(coat, [0, 0.72, -0.62], { rot: [-112, 0, 0] }), sides: 6 });
  if (o.shades) { for (const q of [-1, 1]) k.box(0.52, 0.34, 0.14, shine('#1e2a55', [q * 0.3, 2.82, 0.72], { round: 0.08 })); k.box(1.3, 0.09, 0.1, shine('#1e2a55', [0, 3.05, 0.7])); }
  if (o.hat) { k.ball(0.78, flat(o.hat, [0, 3.02, 0], { part: 0.5, squash: 1.05, seg: 14 })); k.torus(0.72, 0.17, { ...flat(C.white, [0, 3.04, 0]), seg: 16, sides: 6 }); k.ball(0.27, flat(C.white, [0, 3.95, 0], { seg: 8 })); }
  if (o.paper) { k.extrude([[-0.75, 0], [0.75, 0], [0.62, 0.72], [0, 0.98], [-0.62, 0.72]], 0.7, flat(C.white, [0, 3.34, 0])); k.box(1.52, 0.2, 0.74, flat(C.rasp, [0, 3.4, 0])); }
  if (o.scarf) { k.torus(0.72, 0.2, { ...flat(o.scarf, [0, 2.3, 0.05]), seg: 14, sides: 6 }); k.box(0.34, 1, 0.14, flat(o.scarf, [0.42, 1.3, 1.02], { rot: [-6, 0, 8] })); }
  if (o.tray) { k.cyl(0.36, 0.9, { ...flat(C.wafer, [1.12, 1.7, 0.8], { rot: [0, 0, 0] }), r2: 0.02, sides: 8 }); }
}
/** The same animal, on its belly and enjoying itself, head towards +z. */
export function slider(k: TrackKit, o: Dress = {}): void { k.group({ at: [0, 1.02, -1.4], rot: [90, 0, 0] }, () => k.group({ at: [0, 0, 0], rot: [0, 180, 0] }, () => penguin(k, o))); }

const CAST: Record<string, Dress> = { penguin: {}, 'penguin hat': { hat: C.red }, 'penguin blue': { hat: '#4a8fe0', scarf: C.mango }, 'penguin scarf': { scarf: C.rasp }, 'penguin shades': { shades: true }, chick: { grey: true } };
/** Teaches the kit all of them; `crowd` then takes them in turn. */
export function penguins(k: TrackKit): void { for (const [name, o] of Object.entries(CAST)) k.prop(name, () => penguin(k, o)); }
export const crowd = (k: TrackKit, at: V3, yaw: number, s = 1): void => { k.place(k.rng.pick(['penguin', 'penguin', 'penguin', 'penguin hat', 'penguin blue', 'penguin scarf', 'chick']), { at, rot: yaw + k.rng.range(-12, 12), scale: s * k.rng.range(0.85, 1.12), solid: false }); };
