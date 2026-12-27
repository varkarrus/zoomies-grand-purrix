// KITTEN SCHOOL, part 5: what stands above the floor. Cat tree, bookcase, hammock, the judges.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, paint } from '../props/home.ts';
import { C, guard } from './school_look.ts';
import { HAMMOCK, LANE4, TREE, UP, ease, hammockY, since } from './school_plan.ts';

/** The cat tree: the road simply goes on, up two storeys of sisal. */
export function catTree(k: TrackKit): void {
  const { x0, x1, x2, z0, z1, y1, y2 } = TREE, zc = (z0 + z1) / 2, w = z1 - z0, wood = '#d9a06a';
  k.box(x1 - x0, y1, w, { mat: 'p-home-paint', tint: wood, at: [(x0 + x1) / 2, 0, zc], top: 'plush' }); k.box(x2 - x1, y2, w, { mat: 'p-home-paint', tint: wood, at: [(x1 + x2) / 2, 0, zc], top: 'plush' });
  // the ramps, as wide as the road and as deep as the lower storey
  k.wedge(22, TREE.up1, x0 - TREE.foot - 0.4, { mat: 'sisal', at: [(x0 + TREE.foot - 0.4) / 2, 0, 10.6], rot: 90 }); k.wedge(w - 1.2, TREE.up2, x1 - TREE.foot2 - 0.4, { mat: 'sisal', at: [(x1 + TREE.foot2 - 0.4) / 2, y1, zc], rot: 90 });
  // sisal to climb, wrapped round the front of both storeys
  k.box(0.5, y1 - 0.02, w - 2, { mat: 'sisal', at: [x0 - 0.2, 0, zc], uvRot: 90 }); k.box(0.5, y2 - y1 - 0.02, w - 2, { mat: 'sisal', at: [x1 - 0.2, y1, zc], uvRot: 90 });
  k.deco(() => {
    for (const [a, b, y] of [[x0, x1, y1], [x1, x2, y2]]) k.box(b - a, 0.05, w, { mat: 'plush', at: [(a + b) / 2, y, zc] }); // the tops above take the brown of the wood along: this is the same carpet in its own colour
    for (const [x, y, d, h] of [[x0, y1, w, 1], [x1, y2, w, 1]]) k.box(1.1, h, d + 0.6, { mat: 'p-home-carpet', tint: C.teal, at: [x - 0.05, y - h + 0.06, zc], solid: false });
    for (const [x, a, b] of [[x0 - 0.5, TREE.up1, y1 - 0.8], [x1 - 0.5, y1 + TREE.up2, y2 - 0.8]]) for (const s of [-1, 0, 1]) k.sign({ at: [x, (a + b) / 2 + (s ? 0 : 0.25), 11 + s * 5.6], rot: -90, size: [3.8, 3.8], icon: 'arrowU', fg: s ? C.cream : C.rasp });
    for (const [x, y, l, r, zz, d] of [[TREE.foot, 0, x0 - TREE.foot - 0.4, TREE.up1, 10.6, 22], [TREE.foot2, y1, x1 - TREE.foot2 - 0.4, TREE.up2, zc, w - 1.2]]) { for (const s of [-1, 1]) k.wedge(0.8, r + 0.26, l + 0.5, paint(C.timber, [x + l / 2 - 0.2, y, zz + s * (d / 2 + 0.2)], { rot: 90 })); const a = (Math.atan2(r, l) * 180) / Math.PI; for (const s of r > 3.3 ? [-1, 0, 1] : [0]) k.sign({ at: [x + l * 0.52, y + r * 0.52 + 0.12, 11 + s * 5.6], rot: [a - 90, -90, 0], size: [4.4, 4.4], icon: 'arrowU', fg: s ? C.cream : C.sun }); }
    // posts, a perch and a cabin on the outside: it is a cat tree after all
    const post = (x: number, z: number, y: number, h: number): void => { k.cyl(1.7, h, { mat: 'sisal', at: [x, y, z], sides: 14 }); for (const q of [y, y + h - 0.9]) k.cyl(2, 0.9, paint(C.cream, [x, q, z], { sides: 14 })); };
    post(-52, 25.4, 0, 27); k.cyl(6.2, 1.2, { mat: 'p-home-carpet', tint: C.teal, at: [-52, 27, 25.4], sides: 22 }); k.torus(5.8, 0.7, { mat: 'p-home-carpet', tint: C.rasp, at: [-52, 28.4, 25.4], seg: 26, sides: 7 }); post(-41, 24.8, 0, 12); k.cyl(4.6, 1, { mat: 'p-home-carpet', tint: C.teal, at: [-41, 12, 24.8], sides: 18 });
    k.add(H.bar([-46.6, 27, 27.6], [-46.4, 19.6, 28], 0.07, 0.07, 4), paint(C.cream)); H.toyMouse(k, [-46.4, 18.6, 28], { color: '#8fc8c0', scale: 1.4, rot: 40 });
    for (const [x, y] of [[-50.4, 3], [-41, 3]] as const) { k.cyl(3, 0.5, paint('#6a3c28', [x, y + 3, z1 + 0.1], { rot: [90, 0, 0], sides: 20 })); k.torus(3.1, 0.45, { mat: 'p-home-carpet', tint: C.teal, at: [x, y + 3, z1 + 0.4], rot: [90, 0, 0], seg: 22, sides: 6 }); }
  });
  k.spectator([-52, 28.4, 25.4], 160, { pose: 'loaf' }); k.spectator([-41, 13, 24.8], 200, { pose: 'wave' });
  // upstairs somebody has moved in: a bed, supper, and the ball that never comes out of its ring
  H.catBed(k, [-52.8, y2, 17.2], { cat: true, scale: 0.84, color: '#e8a13a', rot: -100 }); // one may run across it, it is used to that
  k.deco(() => {
    k.group({ at: [-39.4, y2, 16.8] }, () => { k.torus(2.1, 0.62, gloss(C.rasp, [0, 0.5, 0], { seg: 28, sides: 8 })); k.torus(1.2, 0.3, gloss(C.cream, [0, 0.5, 0], { seg: 22, sides: 7 })); k.cyl(1.3, 0.5, gloss(C.sun, [0, 0, 0], { sides: 22 })); });
    for (const [x, c] of [[-46.4, C.blue], [-43.8, C.teal]] as const) { k.lathe([[0, 0], [1.15, 0], [1, 0.75], [0.8, 0.8], [0.66, 0.4], [0, 0.4]], gloss(c, [x, y2, 17.6], { sides: 18 })); k.cyl(0.72, 0.12, paint(c === C.blue ? '#d8efff' : '#a5653a', [x, y2 + 0.42, 17.6], { sides: 16 })); }
  });
  k.mover('ringball', { solid: false, motion: (t, p) => { const a = t * 3.4 + 0.6 * Math.sin(t * 1.3); p.set(-39.4 + 1.66 * Math.sin(a), y2 + 0.98, 16.8 + 1.66 * Math.cos(a)); }, build: () => k.ball(0.5, gloss(C.leaf, undefined, { seg: 14 })) });
  guard(k, [[x0, y1, z1], [x1, y1, z1], [x1, y2, z1], [x2, y2, z1]], 6); guard(k, [[-78, 0, -10.6], [-78, 0, -0.7], [x0, TREE.up1, -0.7]], 16); /* no way into the dead end behind the jack-in-the-box */ guard(k, [[x0, y1, z0 + 0.1], [x1, y1, z0 + 0.1]], 12);
}

/** The bookcase in the middle of the room. Books on the side of lane 4; the back belongs to the claws. */
export function bookcase(k: TrackKit): void {
  const x0 = -56, x1 = 92, z0 = -9, h = 33, w = x1 - x0, x = (x0 + x1) / 2, n = 6, sh = h / n;
  k.box(w, h, 8.4, { mat: 'p-home-paint', tint: '#b9773f', at: [x, 0, z0 + 4.2 + 0.2] }); k.box(w - 6, h - 8.4, 0.6, { mat: 'sisal', at: [x + 1, 7, -0.3] });
  k.deco(() => {
    for (let i = 0; i <= n; i++) k.box(w + 0.8, 0.9, 2.4, paint('#a5653a', [x, i === n ? h - 0.5 : i * sh, z0], { id: 0.44 })); for (let i = 0; i <= 5; i++) k.box(1.2, h, 2.4, paint('#a5653a', [x0 + (w * i) / 5, 0, z0], { id: 0.44 }));
    k.quad([x1, 0.9, z0 - 0.02], [x0, 0.9, z0 - 0.02], [x0, h, z0 - 0.02], [x1, h, z0 - 0.02], { mat: 'books' }); k.box(w + 1.6, 1, 10.6, paint('#a5653a', [x, h, z0 + 4.4]));
    for (let i = 0; i < 9; i++) k.sign({ at: [-28 + i * 7.2, 20.5 + (i % 2) * 0.5, 0.05], size: [4, 4], icon: 'arrowR', fg: C.cream });
  });
  for (const [i, X] of [-20, -14, -8, 1, 8, 26, 33, 40, 58, 66].entries()) k.spectator([X, h + 1, z0 + 3], i % 3 === 1 ? 0 : 180, { pose: (['sit', 'wave', 'loaf', 'sit', 'sleep'] as const)[i % 5] });
}

/** A hammock full of soft toys. You cannot fall into it wrongly. */
export function hammock(k: TrackKit): void {
  const { x0, x1, z0, z1 } = HAMMOCK; k.zone('trigger', [x0 + 4, UP, 10], [4, 14, 22], { name: 'sfx:creak' }); k.terrain(x0, z0, x1, z1, 2.2, hammockY, { mat: 'hammock', world: false, uvRot: 90 });
  k.deco(() => {
    const edge = (z: number): V3[] => Array.from({ length: 12 }, (_, i): V3 => { const x = x0 + ((x1 - x0) * i) / 11; return [x, hammockY(x, z) + 0.1, z]; }); k.tube(edge(z1), 0.45, paint(C.cream, undefined, { sides: 6, step: 2 }));
    for (let i = 0; i <= 8; i++) { const x = x0 + 4 + i * 7.2, y = hammockY(x, z1); k.add(H.bar([x, y, z1], [x + (x < 0 ? -3 : 3), 34, z1 + 2.4], 0.12, 0.12, 4), paint(C.cream)); } k.box(x1 - x0 + 8, 1.6, 1.6, { mat: 'timber', at: [(x0 + x1) / 2, 34, z1 + 2.4] });
    for (const x of [x0 - 2, x1 + 2]) { k.box(2, 48, 2, { mat: 'timber', at: [x, 0, z1 + 2.4] }); }
    // whoever is lying about
    bear(k, [-3, hammockY(-3, 17) + 0.2, 16.4], 200, 1.5, '#c98a55'); bear(k, [11.5, hammockY(11.5, 17.6), 17.2], 160, 0.95, '#f0a9b8'); k.ball(2.5, { ...gloss(C.sun, [-14, hammockY(-14, 17) + 1.9, 16.8]) }); k.ball(1.7, { ...gloss(C.teal, [20, hammockY(20, 17) + 1.4, 17.4]) }); H.cushion(k, [-20.5, hammockY(-20.5, 16) + 0.1, 16.4], { cloth: 'plaid', size: 1.6, rot: 30 });
  });
  k.spectator([4.4, hammockY(4.4, 16) + 0.2, 16.2], 190, { pose: 'sleep' }); guard(k, [[x0, UP, z1], [x1, UP, z1]], 7); k.blocker(x1 - x0, 14, 1, { at: [(x0 + x1) / 2, 11, z1 + 0.4] });
}
/** Sits with its legs out, about 7 high at scale 1. Faces +z. */
export function bear(k: TrackKit, at: V3, rot: number, s: number, fur: string): void {
  const f = fur as '#ffffff'; k.group({ at, rot, scale: s }, () => {
    k.ball(2, paint(f, [0, 1.7, 0], { squash: 1.05, id: 0.3 })); k.ball(1.25, paint(C.cream, [0, 1.6, 0.98], { squash: 1.05 })); k.ball(1.6, paint(f, [0, 4.6, 0.2], { squash: 0.92, id: 0.35 })); k.ball(0.75, paint(C.cream, [0, 4.25, 1.4], { squash: 0.8 })); k.ball(0.24, gloss(C.ink, [0, 4.55, 2.08]));
    for (const q of [-1, 1]) { k.ball(0.62, paint(f, [q * 1.15, 5.85, 0.1])); k.ball(0.19, gloss(C.ink, [q * 0.55, 4.95, 1.62])); k.ball(0.95, paint(f, [q * 1.35, 0.8, 1.9])); k.ball(0.6, paint(C.cream, [q * 1.4, 0.85, 2.5])); k.add(H.bar([q * 1.5, 3, 0.4], [q * 2.3, 1.6, 1.3], 0.62, 0.58, 8), paint(f)); k.ball(0.62, paint(f, [q * 2.3, 1.55, 1.35])); }
    k.box(1.6, 0.8, 0.3, { ...gloss(C.rasp, [0, 3, 1.75]), round: 0.2 });
  });
}

/** Where to come down: a target, and three judges who have never flown themselves. */
export function landing(k: TrackKit): void {
  k.zone('trigger', [-24, 2, LANE4], [40, 7, 26], { name: 'landed' }); k.zone('trigger', [-24, 2, LANE4], [40, 7, 26], { name: 'sfx:crowd', when: (_t, c) => c.finalT >= 0 }); // applause belongs to the cards
  k.deco(() => { for (const [r, c, i] of [[10.5, C.cream, 0], [8.4, C.rasp, 1], [6.2, C.cream, 2], [4, C.sun, 3], [1.7, C.rasp, 4]] as const) k.cyl(r, 0.04, paint(c, [-24, 0.1 + i * 0.03, LANE4], { sides: 40, id: 0.31 })); });
  k.box(5, 2.2, 10.4, { mat: 'chestwood', at: [-58, 0, -16.4] });
  for (const [i, n] of ['2', '10', '9'].entries()) { // the cards go up as the kitten comes down, from left to right; the last one has to think about it, but not until the kitten is past
    const x = -58, z = -19.9 + i * 3.5, yaw = (100 * Math.PI) / 180; k.spectator([x, 2.2, z], 100, { pose: 'sit' });
    k.mover(`judge${i}`, { solid: false, motion: (t, p, q, ctx) => { const u = ease((since(t, ctx, 'landed', 2) - [0.8, 0.3, 0.05][i]) / 0.2); p.set(x + 1.7, 0.2 + u * 4.8, z); q.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); }, build: () => { k.sign({ at: [0, 1.6, 0], size: [3.2, 3.2], text: n, font: 'display', fg: C.ink, bg: C.white, border: C.rasp, double: true }); k.box(0.24, 3.4, 0.2, paint(C.timber, [0, -3.2, 0])); } });
  }
}
