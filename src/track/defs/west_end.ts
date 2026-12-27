// ONCE UPON A TAIL, part 16: the last page. Down on the plain a fire is burning in the bend one comes home through, and everybody the tale is about sits round it, the one it is true of least of all included.
import { Euler } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { leaf, TALE } from './west_book.ts';
import { CREAM, DARK, INK, PURPLE, TEAL, WOOD } from './west_look.ts';
import { flat, LANDING, START, U } from './west_plan.ts';
import { lantern, post, stone, tuft } from './west_props.ts';
import { mouse } from './west_ranch.ts';
import { cowboot } from './west_town.ts';

/** Where it burns: a little off the middle of the bend, towards whoever comes down the dune. */
const FIRE: V3 = [LANDING.at[0] + 7, 0, LANDING.at[1] - 3];

function fire(k: TrackKit): void {
  const e = new Euler();
  const at = (deg: number, r: number, y = 0): V3 => { const a = (deg * Math.PI) / 180; return [FIRE[0] + Math.sin(a) * r, FIRE[1] + y, FIRE[2] + Math.cos(a) * r]; };
  k.group({ at: FIRE }, () => k.deco(() => {
    for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; k.ball(0.95, { mat: 'rock', at: [Math.sin(a) * 4, 0.3, Math.cos(a) * 4], seg: 6, scale: [1.1, 0.8, 1] }); } k.cyl(3.6, 0.24, flat(INK, [0, 0, 0], { sides: 12 })); k.cyl(2.6, 0.34, { mat: 'glow', tint: '#ff8a3a', at: [0, 0, 0], sides: 11 });
    for (let i = 0; i < 5; i++) k.cyl(0.5, 5, { ...flat(i % 2 ? WOOD : DARK, [Math.sin(i * 1.257) * 1.9, 0.2, Math.cos(i * 1.257) * 1.9], { sides: 7 }), rot: [-34, i * 72, 0] });
    // the fish the king was brought, on a stick
    for (const q of [-1, 1]) k.cyl(0.22, 6.6, flat(DARK, [q * 5, 0, 0], { sides: 6 })); k.tube([[-5.4, 6.4, 0], [5.4, 6.4, 0]], 0.18, { ...flat(DARK, [0, 0, 0]), sides: 5, straight: true });
    k.ball(1.1, { ...flat(TEAL, [0, 6.4, 0], { seg: 9 }), scale: [2.1, 1, 0.7] }); k.extrude([[0, 0], [1.7, 1.2], [1.3, 0], [1.7, -1.2]], 0.3, flat(TEAL, [2, 6.4, -0.15])); k.ball(0.24, flat(CREAM, [-1.5, 6.7, 0.62], { seg: 6 })); k.ball(0.12, flat(INK, [-1.55, 6.7, 0.84], { seg: 5 }));
  }));
  // paper flames, of course: three rows of them, each going its own way
  for (const [i, [r, h, tint]] of ([[3.4, 5.4, '#ff6a2e'], [2.6, 4.4, '#ffb52e'], [1.6, 3, '#fff0a0']] as const).entries()) k.mover(`flame${i}`, {
    solid: false, motion: (t, p, q) => { p.set(FIRE[0], FIRE[1] + 0.3 + 0.35 * Math.sin(t * (5 + i * 1.7) + i), FIRE[2]); q.setFromEuler(e.set(0.1 * Math.sin(t * 1.3 + i), t * (0.9 + i * 0.5) * (i % 2 ? -1 : 1), 0)); },
    build: () => { for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2; k.cone(r * 0.52, h * (1 + 0.24 * Math.sin(j * 2.3)), { mat: 'glow', tint, at: [Math.sin(a) * r * 0.5, 0, Math.cos(a) * r * 0.5], sides: 6 }); } },
  });
  k.light([FIRE[0], 6, FIRE[2]], '#ff9a4a', { intensity: 2.2, radius: 46, look: 'night' });
  // seats, and who sits on them
  for (const d of [20, 140, 262]) { const a = at(d, 10.6), t = (d * Math.PI) / 180, X = (s: number): V3 => [a[0] + Math.cos(t) * s, 1, a[2] - Math.sin(t) * s]; k.tube([X(-4), X(4)], 1.05, { ...flat(WOOD, [0, 0, 0]), sides: 8, straight: true }); k.deco(() => { for (const q of [-4.05, 4.05]) { const [x, y, z] = X(q); k.ball(0.98, { ...flat(CREAM, [x, y, z], { seg: 8 }), scale: [Math.abs(Math.cos(t)) * 0.16 + Math.abs(Math.sin(t)), 1, Math.abs(Math.sin(t)) * 0.16 + Math.abs(Math.cos(t))] }); } }); }
  k.star('cat8', 'noname', { at: at(205, 9.6), rot: 205 + 180, scale: 2.4, act: 'talk' });
  for (const [d, r, p, coat] of [[14, 10.4, 'sit', 2], [32, 10.2, 'loaf', 5], [134, 10.4, 'sit', 7], [152, 10.6, 'wave', 9], [258, 10.4, 'sit', 4], [276, 10.2, 'sleep', 11]] as const) k.spectator(at(d, r, 2), d + 180, { pose: p, coat });
  // what is left of the ogre: two boots, and in one of them somebody who has not grown back yet
  const [bx, , bz] = at(300, 13.5); cowboot(k, [bx, 0, bz], 9, 118, PURPLE, { solid: true }); cowboot(k, [bx + 1.6, 0, bz + 7.4], 9, 96, PURPLE, { solid: true }); k.group({ at: [bx, 8.7, bz], rot: 110, scale: 1.5 }, () => mouse(k));
  post(k, at(328, 17), 40, 'BOOTS TO LET\n(warm)', { w: 7, h: 2.6 });
  for (const [d, r] of [[64, 16], [180, 17], [232, 15]] as const) { stone(k, at(d, r), { scale: 0.9 }); tuft(k, at(d + 12, r)); }
}

export function end(k: TrackKit): void {
  fire(k); leaf(k, TALE.end, { at: [151, 0, START.z], rot: -90, s: 1360 });
  for (const [x, z, rot] of [[163, 182.6, 90], [139, 183.6, 90], [139, 206.4, -90], [163, 207.4, -90]] as const) lantern(k, [x, U, z], { rot, light: x < 150 }); // the way home is lit
}
