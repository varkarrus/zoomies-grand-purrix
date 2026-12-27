// KITTEN SCHOOL, part 4: what stands on the floor. The toy bricks, the picture book, the pillow, the toy chest.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { paint, type P2, gloss } from '../props/home.ts';
import { bear } from './school_high.ts';
import { carved } from './school_joinery.ts';
import { C, TOYS, brick, crayons, letterBlock } from './school_look.ts';
import { BOOK, BRICK, CHEST, LANE1, LANE2, PILLOW, STEPS, WARDROBE } from './school_plan.ts';

/** Hop, hop, hop, leap: a stair of toy bricks, a gap full of cushions, and one more brick. */
export function bricks(k: TrackKit): void {
  const z0 = LANE2 - 11, z1 = LANE2 + 11; STEPS.forEach((s, i) => { brick(k, s.x0, s.x1, z0, z1, 0, s.y, [C.rasp, C.sun, C.teal][i], true); k.sign({ at: [s.x1 + 0.06, s.y - 0.44, LANE2], rot: 90, size: [11, 0.95], text: 'h o p', font: 'display', fg: C.cream }); brick(k, s.x1, s.x1 + 1.8, z0, z1, s.y - 1.5, s.y - 0.9, [C.lilac, C.orange, C.leaf][i], false); }); /* the flat brick in front: whoever has lost all speed there can still walk up */ brick(k, BRICK.x0, BRICK.x1, z0, z1, 0, BRICK.y, C.blue);
  k.sign({ at: [BRICK.x1 + 0.06, 2.4, LANE2], rot: 90, size: [17, 2.6], text: 'L E E E A P', font: 'display', fg: C.cream });
  const gap = STEPS[2].x0 - BRICK.x1, gx = BRICK.x1 + gap / 2; k.box(gap, 1.2, 22, { mat: 'p-home-fabric', at: [gx, 0, LANE2], solid: false, tint: '#e09a3c' }); k.blocker(gap, 1.7, 22, { at: [gx, 0, LANE2], surf: { type: 'bounce', power: 25, foot: 'cloth' } });
  k.deco(() => { for (let i = 0; i < 10; i++) { const x = BRICK.x1 + 3.2 + (i % 2) * 6.6, z = z0 + 2.4 + Math.floor(i / 2) * 4.3; H.cushion(k, [x, 0.5, z], { cloth: (['dots', 'stripes', 'plaid', 'knit', 'gingham'] as const)[i % 5], color: TOYS[(i * 3) % 7], size: 1.75, rot: (i * 47) % 90, seed: i }); } });
  for (const [z, c0, c1, l0, l1] of [[84.2, C.blue, C.leaf, 'J', 'U'], [47.8, C.orange, C.lilac, 'M', 'P']] as const) { brick(k, 77, 84.6, z - 7.4, z + 7.4, 0, 3.6, z > 60 ? C.sun : C.teal); letterBlock(k, [80.8, 3.6, z + 3.7], 6.4, l0, c0, 4); letterBlock(k, [80.8, 3.6, z - 3.7], 6.4, l1, c1, -5); }
}

/** A picture book, propped open. You run up the page with the road on it and jump over the moon, like the cow. */
export function book(k: TrackKit): void {
  const { x0, x1, y } = BOOK, w = 18.5, L = x1 - x0, rise = y - BRICK.y, a = (Math.atan2(rise, L) * 180) / Math.PI, len = Math.hypot(rise, L); k.zone('trigger', [x1 - 3, 8, LANE2], [4, 12, 22], { name: 'sfx:pageTurn' });
  k.wedge(w, y, L, { mat: 'page', h0: BRICK.y, at: [(x0 + x1) / 2, 0, LANE2], rot: -90, only: 'collision', surf: { type: 'road', foot: 'paper' } });
  k.group({ at: [x1, BRICK.y, LANE2], rot: [-a, -90, 0] }, () => k.deco(() => { // z runs up the slope
    k.box(w + 1.8, 0.5, len + 1, paint(C.rasp, [0, -1.7, len / 2])); for (const s of [-1, 1]) { k.box(w / 2 - 0.15, 1.2, len, { mat: 'p-home-paint', tint: '#f3e6c8', at: [s * (w / 4 + 0.05), -1.2, len / 2] }); k.box(w / 2 - 0.3, 0.06, len - 0.3, { mat: 'page', at: [s * (w / 4), 0, len / 2], uvRot: 180 }); }
    k.box(0.35, 0.05, len, paint('#c9b28a', [0, 0.05, len / 2]));
    for (const s of [-1, 1]) { k.add(G.extrude(H.grow(H.STAR, 1.1), 0.05), { ...paint(C.sun), at: [s * 6.6, 0.1, 4 + s * 2], rot: [-90, 0, 0] }); k.add(G.extrude(H.grow(H.STAR, 0.7), 0.05), { ...paint(C.sun), at: [s * 5.2, 0.1, 11 - s * 2], rot: [-90, 0, 0] }); }
  }));
  // the books that hold it up
  k.deco(() => { const colors = [C.teal, C.sun, C.blue, C.orange, C.lilac]; for (let i = 0; i < 5; i++) k.box(9 - i * 1.4, 1.36, w - 2.6 + ((i * 3) % 4), paint(colors[i], [x0 + 5.1 - i * 0.7, i * 1.38, LANE2], { rot: ((i * 7) % 5) - 2 })); });
  // the moon, on a stand, asleep: a fat crescent in profile, with a nose, a nightcap and a snore
  k.group({ at: [x0 - 10, 0, LANE2], rot: 90 }, () => { k.deco(() => {
    const out: P2[] = H.arc(0, 0, 4.7, 4.7, 52, 308, 26), hollow: P2[] = [[2.2, -3], [1.2, -2.7], [0.75, -2.1], [1.15, -1.75], [0.7, -1.45], [1.05, -1.1], [0.75, -0.75], [2.1, -0.35], [1.0, 0.5], [0.95, 1.5], [1.5, 2.5], [2.2, 3.2]]; // chin, lips, nose, brow
    k.group({ at: [0, 4.85, 0], rot: [0, 0, 14] }, () => {
      k.extrude([...out, ...hollow], 0.9, gloss('#ffd95e')); k.add(H.stroke([[-0.55, 0.75], [-0.05, 0.42], [0.5, 0.7]], 0.26), paint(C.ink, [0, 0, 0.5])); for (const x of [-0.45, 0, 0.42]) k.add(H.stroke([[x, 0.5], [x - 0.1, 0.12]], 0.16), paint(C.ink, [0, 0, 0.49])); k.add(H.flat(H.oval(0.75, 0.5, 14)), paint('#ffa98a', [-0.5, -0.75, 0.49])); k.add(H.stroke([[1, -1.45], [0.35, -1.5], [-0.05, -1.2]], 0.2), paint(C.ink, [0, 0, 0.5]));
      for (const [x, y, r] of [[-3, 1.4, 0.55], [-2.6, -1.8, 0.75], [-1.4, -3.2, 0.4]]) k.add(H.flat(H.oval(r, r * 0.85, 12)), paint('#f2bd3f', [x, y, 0.48]));
      k.add(H.pipe([[2.2, 3.4, 0], [1, 5.4, 0], [-1.2, 6.4, 0], [-3.4, 5.4, 0], [-4.4, 3.4, 0]], (t) => 1.25 * (1 - t) + 0.16, { sides: 10, step: 0.7 }), H.cloth('stripes', C.teal)); k.torus(1.25, 0.42, { ...paint(C.cream, [2.35, 3.2, 0]), rot: [0, 0, 32], seg: 16, sides: 6 }); k.ball(0.62, paint(C.cream, [-4.4, 2.9, 0], { seg: 9 }));
    }); for (const s of [-1, 1]) k.box(0.7, 1.8, 3, paint(C.timber, [s * 1.5, 0, 0]));
  }); });
}

/** Once more: the pillow throws everybody back into the air. */
export function pillow(k: TrackKit): void {
  const { x0, x1, y } = PILLOW, w = x1 - x0, x = (x0 + x1) / 2; k.add(H.pillow(w + 2, y + 1.4, 23, 12, 0.07), { mat: 'p-home-dots', tint: '#cfe9f4', at: [x, -0.7, LANE2], solid: false }); k.blocker(w - 1, y, 21, { at: [x, 0, LANE2], surf: { type: 'bounce', power: 24, foot: 'cloth' } });
}

/** The toy chest in the inside of the bend: over it, or round it. */
export function chest(k: TrackKit): void {
  const { x0, x1, z0, z1, y } = CHEST, w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; k.box(w, y, d, { mat: 'chestwood', at: [x, 0, z], top: 'plush' }); k.box(0.4, y - 0.02, d - 0.4, { mat: 'sisal', at: [x1 + 0.1, 0, z], only: 'collision' }); k.box(0.4, y - 0.8, d - 0.4, { mat: 'sisal', at: [x1 + 0.1, 0, z], uvRot: 90, only: 'visual' }); // sisal in front: a missed vault turns into a climb, not into a dead end
  k.deco(() => {
    for (const [ww, dd, px, pz] of [[0.6, d + 1.2, x1 + 0.1, z], [0.6, d + 1.2, x0 - 0.1, z], [w + 1.2, 0.6, x, z0 - 0.1], [w + 1.2, 0.6, x, z1 + 0.1]]) k.box(ww, 1.1, dd, paint('#8f4f2c', [px, y - 1.12, pz], { id: 0.44 }));
    for (const zz of [z0 + 4, z1 - 4]) { k.box(0.5, y - 0.2, 2.2, H.metal(H.GOLD, [x1 + 0.3, 0, zz])); k.box(w, 0.12, 2.2, H.metal(H.GOLD, [x, y, zz])); for (const v of [0.7, 2, 3.3]) for (const s of [-0.62, 0.62]) k.ball(0.24, H.metal('#fff0b8', [x1 + 0.56, v, zz + s], { seg: 6 })); }
    k.box(0.5, 1.5, 3.4, { ...H.metal(H.GOLD, [x1 + 0.5, y - 1.5, z0 + 11]), round: 0.2 }); carved(k, [x1 + 0.45, y - 2.5, z0 + 11], 1.35, H.GOLD, 'sleep', { rot: 90, deep: 0.5 }); // the lock. It has never been awake
  });
  // what did not fit in, well out of the way of those who take the lid for a road
  k.deco(() => { bear(k, [x1 - 3.6, y, z0 + 4.6], 236, 0.9, '#8fb7e0'); k.ball(1.7, gloss(C.rasp, [x1 - 8.4, y + 1.7, z0 + 3], { seg: 24 })); k.torus(1.71, 0.16, gloss(C.cream, [x1 - 8.4, y + 1.7, z0 + 3], { rot: [62, 20, 0], seg: 22, sides: 5 })); for (const [bx, bz, by, s, r, l, c] of [[x0 + 3, z1 - 3.4, 0, 3.4, 12, 'C', C.teal], [x0 + 6.8, z1 - 2.9, 0, 3.2, -18, 'A', C.orange], [x0 + 4.8, z1 - 3, 3.35, 3, 30, 'T', C.lilac]] as const) letterBlock(k, [bx, y + by, bz], s, l, c, r); }); k.spectator([x0 + 4.8, y + 6.4, z1 - 3], 150, { pose: 'loaf', coat: 9 });
  k.sign({ at: [x1 + 0.38, 2.3, 48], rot: 90, size: [11, 3.4], text: 'TOYS', font: 'display', fg: C.cream }); k.sign({ at: [x1 - 4, y + 0.08, 54.8], rot: [-90, 90, 0], size: [7, 7], icon: 'arrowU', fg: C.cream });
}

/** Crayons wherever a kitten might otherwise wander off, or into the next lane but one. */
export function fences(k: TrackKit): void {
  crayons(k, [[118.6, -18], [118.6, 26], [112, 40], [100, 51.4], [86, 54.6]]); crayons(k, [[34, 53.4], [-2, 53.6], [-56, 53.6], [-72, 48.4], [-85.4, 44.6]]); crayons(k, [[86, 79.6], [100, 80], [124, 72], [141, 54], [146, 34], [146, -18]]); crayons(k, [[36, 80], [-48, 80], [-70, 83], [-84, 91]]);
  crayons(k, [[18, -46.2], [-68, -46.2], [-74.4, -49.6], [-76.4, -54.5], [-74.4, -59.4], [-68, -62.8], [16, -62.8]]); for (const [x0, x1, z] of [[-69, 82, -45.4], [20, 82, LANE1 + 11.8]]) k.blocker(x1 - x0, 46, 0.6, { at: [(x0 + x1) / 2, 0, z] }); /* whoever glides comes down on the road */ crayons(k, [[-57, -10.6], [-144, -10.6]]); crayons(k, [[-66.6, 22.4], [-73, 25.6], [-84.6, 30]]); k.blocker(15, 20, 1, { at: [157, 0, WARDROBE.z0] });
}
