// BACKYARD BOLT, next door: THE GRASS IS GREENER. A perfect lawn, bought by the metre. In by the trampoline on the compost heap (or over any part of the fence between here and
// the scarecrow), past a robot who mows what does not grow, and home over a slide. Whoever fell in here before there was a way back out: sorry about that.
import { Euler } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { BLUE, PINK, RED, SUNNY, TERRA, WHITE, flat, gloss } from './garden_looks.ts';
import { legs } from './garden_perches.ts';
import { NEXT, trail } from './garden_plan.ts';
import { gnome, notice } from './garden_things.ts';

const E = new Euler(), Y = 4.1;
/** The trampoline that lies on the heap, straight ahead of whoever comes out of the bend and forgets to turn. */
export const HOPPER: V3 = [-137.4, 5.5, 246.4];
/** A slide, used the wrong way up: from the lawn over the fence into our yard. */
export const SLIDE: { p: V3; w: number }[] = ([[-9, 4.12, 269.4, 4.6], [0, 5, 267.4, 4.4], [9, 7.2, 263.9, 4.1], [17.4, 9.4, 258.8, 3.9], [24, 10.6, 252.6, 3.8], [26.4, 10.9, 249.8, 3.8]] as const).map(([x, y, z, w]) => ({ p: [x, y, z] as V3, w }));

/** `back`: the slide is used the way it was meant, and the heap keeps its trampoline to itself. */
export function greener(k: TrackKit, back = false): void {
  if (!back) notice(k, { at: [-152.4, 3.8, 242], rot: -142, w: 8.6, posts: 3.4, tilt: -3, lines: [['THE GRASS IS', 1.1], ['GREENER >', 1.7, '#3f9a3f', 'display']] });
  const { x0, x1, z1 } = NEXT, cx = (x0 + x1) / 2, w = x1 - x0; k.quad([x0, Y, z1], [x1, Y, z1], [x1, Y, 249], [x0, Y, 249], { mat: 'greener', world: true });
  // hedges with corners like a parcel's: they came with the lawn. Nobody gets out at the back
  const hedge = (x: number, z: number, a: number, b: number): void => { k.box(a, 7, b, { mat: 'greener', at: [x, 3.6, z], solid: false }); k.blocker(a, 60, b, { at: [x, 0, z] }); };
  hedge(cx, z1 + 1.5, w + 8, 4); hedge(x0 - 2, 277.4, 4, 41); hedge(x1 + 2, 274, 4, 44);
  k.group({ at: [cx + 24, 0, z1 - 0.7], rot: 180 }, () => k.deco(() => { for (const [x, t] of [[-40, '100 % POLYESTER'], [26, 'WIPE CLEAN ONLY']] as const) { k.box(9, 3.8, 0.12, flat(WHITE, [x, 5.6, 0.2], { rot: [0, 0, 3] })); k.sign({ at: [x, 7.4, 0.34], rot: [0, 0, 3], size: [8, 2.6], text: t, fg: '#2f8f4a', font: 'serif' }); } }));
  // the end of the roll. They have kept it, in case it grows
  k.cyl(3.4, 22, { mat: 'greener', at: [x0 + 4, Y + 3.2, 268], rot: [90, 0, 0], sides: 22, surf: 'road' }); k.deco(() => { for (const z of [267.9, 290.1]) for (const r of [2.6, 1.7, 0.8]) k.torus(r, 0.2, { ...flat('#1f8f45', [x0 + 4, Y + 3.2, z], { rot: [90, 0, 0] }), seg: 18, sides: 4 }); });
  // flowers in rows, each the same as the next, with the price still on
  k.prop('bloom', () => k.deco(() => { k.cyl(0.14, 2.8, { ...gloss('#2fb85a'), sides: 5 }); for (let i = 0; i < 5; i++) k.ball(0.62, { ...gloss(WHITE, [0.72 * Math.sin(i * 1.257), 3 + 0.72 * Math.cos(i * 1.257), 0], { scale: [1, 1, 0.5] }), seg: 6 }); k.ball(0.5, { ...gloss(SUNNY, [0, 3, 0.16]), seg: 7 }); k.box(0.8, 0.5, 0.05, flat(WHITE, [0.5, 1.5, 0.14], { rot: [0, 0, -14] })); }), { shadow: false });
  for (let i = 0; i < 36; i++) { const row = i % 2, x = -100 + Math.floor(i / 2) * 7; k.place('bloom', { at: [x + row * 3.5, Y, z1 - 3.4 - row * 2.2], rot: 180, scale: 1.1, tint: ([PINK, '#ffb03a', '#c79bff'] as Hex[])[Math.floor(i / 2) % 3], solid: false }); }
  notice(k, { at: [-62, Y, 288.6], rot: 184, w: 13, posts: 3.4, tilt: 2, lines: [['YES,', 1.5], ['IT IS GREENER', 2.2, '#2f8f4a']] }); notice(k, { at: [-20, Y, 285], rot: 200, w: 9.4, posts: 2.6, tilt: -2, lines: [['KEEP OFF', 1.6, RED, 'display'], ['THE PLASTIC', 1.6, '#2f8f4a']] });
  N.deckChair(k, [-84, Y, 288], { rot: 200, scale: 1.05, solid: false }); k.group({ at: [-84.4, Y + 2.1, 287.7], rot: [-34, 200, 0], scale: 0.95 }, () => { gnome(k, { at: [0, 0, 0], hat: SUNNY, coat: '#ff7f92' }); k.deco(() => { for (const s of [-1, 1]) k.box(0.52, 0.34, 0.14, gloss('#2c2036', [s * 0.34, 3.08, 0.92])); }); });
  // he waters it all the same
  { const x = -40, z = 257.6; gnome(k, { at: [x, Y, z], rot: 20, scale: 1.2, hat: BLUE, coat: TERRA, arm: 'side' }); k.deco(() => { k.tube([[x - 14, Y + 0.2, 252], [x - 9, Y + 0.2, 256], [x - 4, Y + 0.2, 253.6], [x - 2.7, Y + 2.8, z + 0.6]], 0.2, { ...gloss('#4fae62'), sides: 5, step: 1.6 }); k.tube([[x - 2.7, Y + 3, z + 1], [x - 2.2, Y + 4.4, z + 3.4], [x - 1.8, Y + 0.2, z + 6.4]], (u) => 0.12 + 0.3 * u, { mat: 'spray', sides: 5, step: 1 }); }); }
  k.deco(() => { k.box(5.4, 5, 0.3, flat(WHITE, [27.6, 4, 275], { rot: [0, -64, 2] })); }); k.sign({ at: [27.3, 6.6, 275.2], rot: [0, -64, 2], size: [4.6, 4.2], text: 'MIND\nTHE\nSTEP', fg: RED, font: 'display' });
  // the slide, and the trampoline
  k.road(back ? [...SLIDE].reverse() : SLIDE, { mat: 'slide', side: 'gloss', thick: 0.5 }); legs(k, SLIDE, [2, 3, 4], 0.5);
  for (const s of [-1, 1]) k.sweep(SLIDE, (f) => [[s * f.w - 0.25, -0.3], [s * f.w - 0.25, 0.9], [s * f.w + 0.25, 0.9], [s * f.w + 0.25, -0.3]], { mat: 'gloss', tint: RED, smooth: false, surf: 'slick' });
  mowbot(k); if (back) return;
  const [x, y, z] = HOPPER; k.lathe([[9.4, -1.9], [7.4, -0.5], [6, -0.1], [0, -0.1]], { mat: 'soil', at: [x, y, z], sides: 18, surf: 'road' }); k.lathe([[6.1, -0.6], [6, 0.35], [5.2, 0.5], [4.9, 0.3]], { ...flat('#3f6fc0', [x, y, z]), sides: 24, surf: { type: 'bounce', power: 41 } }); k.cyl(5, 0.3, { mat: 'dark', at: [x, y, z], sides: 24, surf: { type: 'bounce', power: 41 } });
}

/** Up and down between the racing lines, an orange lamp on his head. He knows exactly what he is doing, and it is not mowing. */
function mowbot(k: TrackKit): void {
  const way = trail([[-72, 260], [-60, 259], [-52, 262], [-51, 274], [-50, 284], [-42, 287], [-34, 284], [-33, 272], [-32, 262], [-24, 259], [-17, 262], [-17, 276], [-24, 285], [-34, 289], [-52, 290], [-66, 284], [-76, 276], [-78, 266]], true), V = 9.5;
  k.mover('mowbot', { hazard: { kind: 'spin', radius: 2.6, offset: [0, 0.9, 0] }, solid: false, motion: (t, p, q) => { const w = way.at(V * t); p.set(w.x, Y + 0.03 * Math.sin(t * 31), w.z); q.setFromEuler(E.set(0, w.yaw + 0.05 * Math.sin(t * 5), 0)); }, build: () => {
    k.box(4.2, 1.5, 5, { ...gloss('#ffb52e', [0, 0.35, 0]), round: 0.7 }); k.box(3.4, 0.5, 3.4, { ...gloss('#3a3550', [0, 1.75, -0.3]), round: 0.2 }); for (const s of [-1, 1]) { k.cyl(1, 0.7, flat('#3a3550', [s * 2.3, 1, -1.5], { rot: [0, 0, 90], sides: 12 })); k.box(0.9, 0.34, 0.1, { mat: 'led', at: [s * 0.95, 1.05, 2.53] }); k.box(1.2, 0.18, 0.14, flat('#3a3550', [s * 0.95, 1.62, 2.4], { rot: [0, 0, s * 12] })); }
    k.cyl(0.4, 0.8, { mat: 'ember', at: [0, 2.2, -1], sides: 9 }); for (let i = 0; i < 9; i++) k.cone(0.24, 0.9, { ...gloss(WHITE, [-1.8 + i * 0.45, 0.35, 2.7], { rot: [100, 0, 0] }), sides: 4 });
    k.sign({ at: [0, 2.3, -0.3], rot: [-90, 180, 0], size: [3.2, 1.6], text: 'CUT: 0', fg: '#7fe9ff', font: 'pixel' });
  } });
  notice(k, { at: [-76, Y, 286], rot: 170, w: 7.6, posts: 1.8, tilt: -3, lines: [['ROBOT AT WORK', 1.2], ['since March', 1]] });
}
