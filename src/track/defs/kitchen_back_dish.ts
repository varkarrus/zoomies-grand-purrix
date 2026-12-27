// Leftovers, the dishwasher in the near end of the island. For two laps it is a wall with a scratching mat on it. On the last lap somebody comes to load it: the door drops open, a
// baking tray slides out from under the worktop and tips to the floor, and the wall is a road.
import type { Hex, MotionContext } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BUTTER, CORAL, CREAM, INK, STEEL, TEAL, TOMATO, TOP, WHITE, lamp, matte, shiny, steel } from './kitchen_room.ts';
import { steam } from './kitchen_things.ts';
import { lying } from './kitchen_back_foam.ts';

const Z = -15, END = -85.6, RUN = 21, ease = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** 0 = shut, 1 = the tray is a ramp. It takes two and a half seconds; the leader needs four to get here. */
const slid = (c: MotionContext): number => ease((c.finalT - 0.5) / 1.1), tipped = (c: MotionContext): number => { const x = Math.max(0, Math.min(1, (c.finalT - 1.5) / 0.9)); return x * x; };

export function dishwasher(k: TrackKit): void {
  k.box(0.6, 8.5, 13, { mat: 'sisal', at: [END + 0.3, 0.4, Z], only: 'collision' });
  k.deco(() => {
    // the machine behind the door: racks, last week's cups, a light
    k.box(0.5, 7.6, 15, steel('#7f88a8', [-83.8, 0.4, Z])); k.box(0.3, 6.4, 12, lamp('#bfe9ff', [-84.05, 1.2, Z])); for (const y of [2, 4.9]) { k.box(0.7, 0.2, 12, steel(STEEL, [-84.2, y, Z])); for (let i = 0; i < 7; i++) k.cyl(1.05, 0.22, shiny([WHITE, BLUE, CREAM, TOMATO][(i + (y > 3 ? 1 : 0)) % 4], [-84.3, y + 1.15, Z - 4.8 + i * 1.6], { rot: [90, 0, 0], sides: 16 })); }
  });
  const a = Math.atan2(TOP + 0.05, RUN), len = Math.hypot(TOP + 0.05, RUN);
  k.mover('dishDoor', {
    solid: false, motion: (_t, pos, q, c) => { const x = Math.min(1, Math.max(0, c.finalT / 0.55)), b = x * x * (Math.PI / 2) - (x < 1 ? 0 : 0.09 * Math.exp(-(c.finalT - 0.55) * 5) * Math.abs(Math.sin((c.finalT - 0.55) * 14))); pos.set(-84.5, 0.45, Z); q.set(0, 0, Math.sin(b / 2), Math.cos(b / 2)); }, build: () => {
      k.box(0.7, 7.4, 13.6, shiny('#dfe6f2', [0, 0, 0], { round: 0.15 })); k.box(0.2, 1.3, 13, matte(INK, [-0.36, 6, 0])); for (let i = 0; i < 3; i++) k.cyl(0.3, 0.16, lamp(['#7df0a0', '#ffd45c', '#ff7a5a'][i], [-0.44, 6.65, 3 + i], { rot: [0, 0, 90], sides: 8 }));
      k.box(0.3, 5.6, 11, { mat: 'sisal', at: [-0.42, 0.3, 0] }); for (let i = 0; i < 4; i++) k.sign({ at: [-0.62, 1.4 + i * 1.2, (i % 2) * 1.8 - 0.9], rot: -90, size: [1.6, 1.6], icon: 'paw', fg: CREAM }); k.sign({ at: [-0.5, 6.65, -2.6], rot: -90, size: [7, 1], text: 'FULL. (it is not)', fg: BUTTER, font: 'hand' });
    },
  });
  // The tray waits under the worktop. Its upper end stays at the edge of the island; what sticks out is what one runs on
  k.mover('bakingTray', {
    motion: (_t, pos, q, c) => { const out = slid(c), down = tipped(c); pos.set(END + 0.1 + (1 - out) * (len + 0.4), TOP - 0.62 + 0.66 * down, Z); q.set(0, 0, Math.sin((a * down) / 2), Math.cos((a * down) / 2)); }, build: () => {
      k.box(len, 0.4, 12.4, { mat: 'ramp', at: [-len / 2, -0.4, 0], uvRot: 90 }); k.deco(() => { for (const s of [-1, 1]) k.box(len - 1.2, 0.54, 0.5, steel('#8d93ad', [-len / 2 - 0.1, -0.47, s * 6.2])); });
      for (const x of [-4.5, -11.4, -18.3]) k.sign({ at: [x, 0.03, 0], rot: lying(90, true), size: [6.4, 6.4], icon: 'chevrons', fg: BUTTER });
    },
  });
  // what the tray came out of: a rack that rolls out with it, full
  k.mover('dishRack', { solid: false, motion: (_t, pos, q, c) => { pos.set(-83 - 8.4 * slid(c), 0.9, Z); q.set(0, 0, 0, 1); }, build: () => { k.box(7.4, 0.25, 11, steel(STEEL)); for (let i = 0; i < 6; i++) k.cyl(0.95 + i * 0.16, 0.2, shiny(([CREAM, BLUE, WHITE, CORAL, WHITE, TEAL] as Hex[])[i], [-3 + i * 1.15, 1.1 + i * 0.14, 2.8], { rot: [0, 0, 90], sides: 16 })); H.pot(k, [0.4, 0.3, -2.4], { style: 'lid', color: TOMATO, scale: 1 }); } });
  steam(k, [-83, TOP + 0.4, -9.6], 2.2, 5);
}

/** On the block: what was cooked here, along the rack; the road stays clear. */
export function pans(k: TrackKit): void {
  k.deco(() => { H.pan(k, [-64, TOP, -9.2], { food: 'empty', scale: 1.8, rot: 20 }); H.pot(k, [-21, TOP, -9], { style: 'soup', color: BUTTER, scale: 1.6, rot: 30 }); });
}
