// ONCE UPON A TAIL, part 8: the picture book. What stands beside the road folds up out of it as the tale gets there, and the pages over the road say where we are.
// The old one tells it three times, and it gets taller every time.
import { Euler } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import { clamp01 } from '../../core/math.ts';
import type { Rot, TrackKit } from '../kit.ts';
import { CREAM, DARK, INK, RED } from './west_look.ts';
import { flat, page, RETELLING, told } from './west_plan.ts';

/** Length of the lap, as k.finish() lays it. Pages open by it; a few units more or less do not matter. */
export const LAP = 1399;
/** The tale runs a little ahead of the leader. */
export const LEAD = 78;
export function teller(k: TrackKit): void { k.more.chasers.push({ name: 'tale', who: 'leader', lead: LEAD, speed: 110, den: 60 }); }
/** Which telling of it we are in at place `s` of the lap: 1, 2 or 3. */
export const telling = (c: MotionContext, s: number): number => Math.max(1, Math.min(3, 1 + Math.floor((told(c, LAP) - s) / LAP)));
/** Open pages: from 0 to 1 with a little too much in between, as paper does. */
export const spring = (x: number): number => { const t = clamp01(x); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; };

/** A piece of scenery that lies on its back until the tale comes to `s`, and then folds up. `back` = the way it lies: 1 backwards, -1 on its face. */
export function popup(k: TrackKit, name: string, o: { at: V3; rot?: number; s: number; solid?: boolean; back?: number; delay?: number; build: () => void }): number {
  const e = new Euler(), yaw = ((o.rot ?? 0) * Math.PI) / 180, at = k.toWorld(o.at);
  return k.mover(name, { solid: o.solid ?? false, build: o.build, motion: (_t, p, q, c) => { const x = spring(page(c, LAP, o.s + (o.delay ?? 0), 1, 26)); p.set(at[0], at[1] - 3.4 * (1 - Math.min(1, x * 8)), at[2]); q.setFromEuler(e.set(-(o.back ?? 1) * 1.55 * (1 - x), yaw, 0, 'YXZ')); } });
}

/** What the pages say: three tellings, a big line and a small one. */
export type Tale = [big: string, small: string][];
export const TALE = {
  mill: [['Once upon a time', 'a miller left his youngest son a cat'], ['Once upon a time', 'a miller left his son a very big cat'], ['Once upon a time', 'there was the greatest cat who ever lived']],
  boots: [['“Buy me boots,”', 'said the cat'], ['“Buy me BIG boots,”', 'said the cat'], ['“BIGGER,”', 'said the cat']],
  train: [['He brought the king a fish.', '“From the Marquis of Carabas!”'], ['He brought the king ten fish.', '“From the Marquis of Carabas!”'], ['He brought the king a whale.', '“From the Marquis of Carabas!”']],
  river: [['“HELP! The marquis is drowning!”', 'It was a puddle.'], ['“HELP! The marquis is drowning!”', 'It was a stream. Nearly.'], ['“HELP! The marquis is drowning!”', 'It was the biggest flood in history.']],
  fields: [['“Whose corn is this?”', 'asked the king'], ['“Whose county is this?”', 'asked the king'], ['“Whose DESERT is this?”', 'asked the king']],
  ogre: [['It was an ogre’s.', 'He was quite tall.'], ['It was an ogre’s.', 'He was as tall as a barn.'], ['It was an ogre’s.', 'He had to sit down to fit in the story.']],
  lion: [['“I can turn into a LION!”', 'Boots are no good on tiles.'], ['“I can turn into a LION!”', 'Boots are STILL no good on tiles.'], ['“But a mouse? You could never.”', 'He could. Follow him!']],
  end: [['And that is how it was.', '“Tell it again!”'], ['And THAT is how it was.', '“Again! Again!”'], ['The End.', 'Every word of it is true.']],
} satisfies Record<string, Tale>;

/** A page over the road: a sheet of paper on two posts. `at` = the middle of the road below it, `rot` = the way one runs, `s` = its place in the lap. */
export function leaf(k: TrackKit, tale: Tale, o: { at: V3; rot: number; s: number; w?: number; h?: number; clear?: number; posts?: boolean; mat?: string }): void {
  const re = RETELLING.get(k), other = re?.leaf(tale); if (other === null) return;
  const w = o.w ?? 27, h = o.h ?? 7, y = o.clear ?? 10.5, face: Rot = other ? o.rot : o.rot + 180, say = (other ?? tale).map(([big, small]) => ({ big, small }));
  k.group({ at: o.at, rot: face }, () => {
    if (o.posts ?? true) for (const q of [-1, 1]) { k.cyl(0.62, y + h + 1.2, { ...flat(DARK, [q * (w / 2 + 0.9), -0.4, -0.3], { sides: 8, r2: 0.5 }) }); k.deco(() => { k.cone(0.85, 1.5, flat(RED, [q * (w / 2 + 0.9), y + h + 0.7, -0.3], { sides: 8 })); k.box(1.5, 0.5, 0.6, flat(DARK, [q * (w / 2 + 0.35), y + h - 0.6, -0.1])); }); }
    k.deco(() => {
      // the sheet: wavy at its lower edge, a line printed all round
      const n = 14, low = (x: number): number => y - 0.25 - 0.22 * Math.sin(x * 1.1) - 0.16 * Math.sin(x * 2.7 + 1); const out: [number, number][] = []; for (let i = 0; i <= n; i++) { const x = -w / 2 + (w * i) / n; out.push([x, low(x)]); } out.push([w / 2, y + h], [-w / 2, y + h]);
      k.extrude(out, 0.3, flat(CREAM, [0, 0, -0.25])); k.tube([[-w / 2, y + h, -0.25], [w / 2, y + h, -0.25]], 0.45, { ...flat(DARK, [0, 0, 0]), sides: 7, straight: true });
      for (const [a, b, c, d] of [[0, y + 0.45, w - 1.4, 0.16], [0, y + h - 0.95, w - 1.4, 0.16]] as const) k.box(c, d, 0.06, flat(RED, [a, b, -0.09])); for (const q of [-1, 1]) k.box(0.16, h - 1.4, 0.06, flat(RED, [q * (w / 2 - 0.7), y + 0.5, -0.09]));
    });
    k.board({ at: [0, y + h / 2 - 0.15, 0.02], size: [w - 2.2, h - 1.9], words: (_t, c) => say[telling(c, o.s) - 1], fg: INK, small: '#a8402c', bg: CREAM, glow: 0.12 });
  });
}
