// RETURN TICKET, part 6: who is still up, and what the boards say about it.
import type { CatLook, V3 } from '../../core/types.ts';
import { DECK, HALL, STREET } from './subway_line.ts';
import { KJ } from './subway_far.ts';
import { board } from './subway_life.ts';
import { ESC, escY, NAVY, RED, YELLOW } from './subway_places.ts';
import type { BackKit } from './subway_back_kit.ts';

const GREEN = '#3f9e5f' as const, TILT = -(Math.atan2(HALL, ESC.z0 - ESC.z1) * 180) / Math.PI;
/** The engineer who came to look at the escalators. He sat down on the one that goes down, and has been arriving ever since. */
function engineer(k: BackKit): void {
  const x = ESC.x[2] + 1.6, v = 4.2; k.star('engineer', LOOK, { at: [x, HALL, ESC.z0], rot: [0, 90, 0], act: 'sleep', scale: 1.7, watch: false, motion: (t, p) => { const z = ESC.z0 - 3 - ((t * v) % (ESC.z0 - ESC.z1 - 6)); p.set(x, escY(z) + 0.15, z); } });
  k.group({ at: [ESC.x[1] + 2.7, escY(3), 3], rot: [TILT, 0, 0] }, () => k.deco(() => { k.box(1.3, 1, 2, { mat: 'gloss', tint: RED, at: [0, 0, 0], round: 0.15 }); k.cyl(0.14, 2.4, { mat: 'steel', tint: '#cfd8e6', at: [-0.4, 0.16, 2.2], rot: [90, 30, 0], sides: 7 }); })); // his tools have stayed on the one that does not go anywhere
}
const LOOK: CatLook = { size: 1.1, chonk: 1.42, legs: 0.9, head: 1.06, ears: 0.95, earFold: 0, snout: 0.95, tail: 1, tailFluff: 1.1, fluff: 0.5, coat: { pattern: 'tabby', base: '#8d8fa8', second: '#5f6078', belly: '#f4efe6', socks: '#f4efe6' }, eyes: { left: '#ffd23a' }, nose: '#ff9db0' };

export function dress(k: BackKit): void {
  engineer(k);
  for (const s of [-1, 1]) { k.box(0.3, 4, 38.6, { mat: 'glass', at: [s * 11.2, STREET + 3, -70.5], solid: false }); k.box(0.5, 0.35, 38.8, { mat: 'steel', tint: '#dfe5ee', at: [s * 11.2, STREET + 7, -70.5], solid: false }); k.blocker(0.6, 16, 38.6, { at: [s * 11.2, STREET + 3, -70.5], surf: 'slick' }); } // whoever kicks too wide at the top must not land in the gap beside the entrance: it leads nowhere
  for (const z of [-26, -57, -73, -90]) k.blocker(1.8, 1.5, 7.4, { at: [-67.2, 0, z] }); // whoever comes from this side slides under the benches, and nobody gets out from under a bench
  // what the three machines think of the evening: before one gets to them (clear of the golden handrail, which swings across in front of them), and once more at the top
  for (const [i, text, bg, icon, fg] of [[0, 'UP', GREEN, 'arrowU', '#8dffb0'], [1, 'OUT OF ORDER\n(NAPPING)', NAVY, 'moon', YELLOW], [2, 'DOWN.\nGOOD LUCK', RED, 'noentry', '#ff8a6a']] as const) { k.plate([ESC.x[i], 12.6, -31], 180, 8.2, 3, text, bg, '#fff8e6', 3); k.own({ at: [ESC.x[i], HALL + 8.35, 59.18], rot: 180, size: [2.4, 1.3], icon, fg, glow: 0.5 }); }
  k.deco(() => { k.box(29, 0.5, 0.5, { mat: 'steel', tint: '#aab4cc', at: [ESC.x[1], 17, -31] }); });
  board(k, 'two', [KJ.rx, 21, -366], 180, 24, 4.8, 'LAST TRAIN HOME   LATER\nNEXT NAP          NOW', 'LAST TRAIN HOME\nGET IN', 23);
  board(k, 'one', [-51, 16.4, -60], 180, 22, 4.4, 'YOUR SOFA   4 STOPS', 'YOUR SOFA IS\nGETTING COLD', 13);
  board(k, 'hall', [0, HALL + 16, 22], 0, 25, 5.4, 'NEXT TRAIN   TOMORROW\nNEXT NAP     1 min', 'GOOD NIGHT\n(LAST LAP)', 7);
  // the night shift goes home as well, if somebody wakes it
  const nap = (i: number, at: V3, rot: number) => { k.place(`commuter${i}`, { at, rot: [0, rot, i % 2 ? 7 : -7] }); k.own({ at: [at[0] + 0.4, at[1] + 9.4, at[2]], rot: 180, size: [2.6, 1.4], text: 'z z Z', font: 'brush', fg: '#dfe9ff', glow: 0.4 }); };
  nap(0, [-66.6, 0, -34], 90); nap(3, [-66.6, 0, -78], 100); nap(6, [-36.4, 0, -350], 90); nap(1, [-36.4, 0, -368], 80); nap(4, [13.4, HALL, 24], -90);
  const hear = (what: string, at: V3, size: V3, final = false) => void k.zone('trigger', at, size, { name: `sfx:${what}`, ...(final ? { when: (_t, c) => c.finalT > 0 } : {}) }); hear('crowd', [27, 60, -123], [5, 12, 18]); hear('whoosh', [65, 46, -268], [20, 8, 44]); hear('stamp', [44, 18, -492], [4, 8, 16]); hear('train', [KJ.rx + 2, 4, -356], [26, 9, 8], true);
  k.wall([84.5, -384], [74.1, -401.6], { mat: 'glass', y: DECK, h: 5, t: 0.4, surf: 'slick' }); k.wall([84.5, -384.1], [74.1, -401.7], { mat: 'paint', tint: YELLOW, y: DECK, h: 0.9, t: 0.8, solid: false }); // out of the machines and onto the deck, not against the end of its glass
  // a bench made of last week's news, with a tenant
  k.deco(() => { for (let i = 0; i < 3; i++) k.box(2.4, 1.1, 5.4, { mat: 'news', at: [13.4, HALL + i * 1.1, -8], rot: i * 7 }); }); k.spectator([13.2, HALL + 3.3, -8], -90, { pose: 'sleep', coat: 6 });
}
