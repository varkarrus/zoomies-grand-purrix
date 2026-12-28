// BOXING DAY, part 3: what one runs on, and the boxes that lead up to it.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { BLANKET, CHUTE, HEARTH, LANE, SCARF, SHELF, SKIS, SOFA, TABLE, TRACKS } from './catmas_plan.ts';
import { bulb, cane, hem, paint, strip } from './catmas_look.ts';
import { carton } from './catmas_back_look.ts';
import { back, BIG_BOX, DOCK, PORCH, pt, type Pt } from './catmas_back_plan.ts';

/** A slope of cardboard with a round crest, running down towards +x from `x1` (y high) to `x0`: whoever is fast stays on it. */
function slope(k: TrackKit, x0: number, x1: number, y: number, z: number, w: number): void {
  const n = 9, top = Array.from({ length: n + 1 }, (_, i): [number, number] => { const u = i / n; return [x0 + (x1 - x0) * u, 0.05 + (y - 0.05) * (1 - (1 - u) ** 1.75)]; }); k.extrude([[x0, 0], ...top, [x1, 0]], w * 2, { mat: 'kraft', at: [0, 0, z] });
}
/** Two flights of boxes: a flap to run up, lids, and an edge that wants to be leapt at. */
export function steps(k: TrackKit): void {
  { const { x0, x1, y, end, z, w } = PORCH; slope(k, x0, x1, y, z, w); k.box(x1 - end, y, w * 2, { mat: 'kraft', at: [(x1 + end) / 2, 0, z] }); }
  { const { x0, x1, y, end, z, w } = DOCK; slope(k, x0, x1, y, z, w); k.box(x1 - end + 5, y, w * 2, { mat: 'kraft', at: [(x1 + end - 5) / 2, 0, z] }); k.box(4, 11.2 - y, w * 2 + 2, { mat: 'kraft', at: [end - 3.4, y, z] }); }
}
/** The present was a cat tree. They have put it up in the hole between sofa and shelf: a plush floor, a wall of sisal, and a pillar that parts the ways. */
export function catTree(k: TrackKit): void {
  k.box(13.8, 13, 40, { mat: 'plush', at: [-110.9, 0, -117] }); k.box(2.4, 14.9, 18.6, { mat: 'sisal', at: [-105.3, 13, -114.6] }); k.cyl(1.9, 34, { mat: 'sisal', at: [-105.4, 13, -102.6], surf: 'slick' }); k.box(17, 1, 6.9, { mat: 'plush', at: [-109.4, 13, -100.5] }); flap(k, [-119, -105], [-103.4, -96.6], 13.2, 5.6, 'plush'); flap(k, [-103.4, -96.6], [-88, -96.4], 13.2, 5.6, 'plush');
}
/** What stands in the way of anybody who would rather not run round something. */
export function between(k: TrackKit): void {
  const b = BIG_BOX; k.box(b.x1 - b.x0, b.h, b.z1 - b.z0, { mat: 'kraft', at: [(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2], surf: 'slick' }); for (const [x, w, h, d, m] of [[9.6, 12.6, 7.4, 8.4, 0], [21.8, 11.4, 6.4, 7, 1], [33.4, 11.6, 7, 7.8, 3], [44.6, 10.6, 6.2, 7, 2], [54.6, 9.2, 6.8, 7.4, 4]]) carton(k, [x, 0, 39], [w, h, d], { wrap: m, bow: false });
  carton(k, [90.8, 0, -45.6], [12.4, 15.4, 9], { wrap: 0, bow: false }); // the row ends here, and the armchair begins
  k.blocker(7.4, 19, 4, { at: [87.7, 0, -44.7], surf: 'slick' }); // or the bubble wrap behind it throws people over
  carton(k, [-62.9, TABLE.y, 26.4], [6, 11, 14.6], { wrap: 3, bow: false });
  k.wedge(18.4, 7.1, 10, { mat: 'kraft', at: [153, 0, 31.4], h0: 4.7 }); // the lid behind the leap rests on a full box, not on an open one
  carton(k, [134.6, 0, 63.4], [17, 15, 13], { wrap: 2, bow: false }); // or the inside of the slide ends in a hole
  hem(k, [...CHUTE.slice(0, -1), pt(131, 0.05, 94.9, 9.4), pt(126, 0.05, 95, 12)], 1, 'cuff', ([, , z]) => z > 61.6); // uphill people cut this corner, and ran off its low end in under the road; it begins well beside the lane, so that nobody meets its end
  for (const [x, z, w, d] of [[160, 66, 12, 5.5], [159, 81.5, 8, 5], [150.7, 78.7, 2, 1.2]]) k.blocker(w, 0.1, d, { at: [x, 0.1, z], surf: 'kill' }); // under the slide, between the boxes that carry it: from there nobody finds back by himself
  k.box(9, 9, 12, { mat: 'kraft', at: [-123, SOFA.y, -84], surf: 'slick' });
}
/** A plank of cardboard on edge between two points: closes what nobody should fall into. */
export function flap(k: TrackKit, a: [number, number], b: [number, number], y: number, h: number, mat = 'kraft'): void { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.box(1, h, L, { mat, at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI, surf: 'slick' }); }
/** On the settle two flaps lead everybody onto the trunk. */
export function funnel(k: TrackKit): void { flap(k, [-72, -97], [-49.6, -92.4], 13.4, 6.4); flap(k, [-72, -78.6], [-49.8, -81.6], 13.4, 6.4); }
/** Candy canes with a string of lights along one edge of a road (side as in `hem`). What holds the cats is as high as somebody who leaps downhill and glides: below here runs the home straight, and it is much too early for that. */
function railing(k: TrackKit, P: Pt[], side: 1 | -1, ok: (p: V3) => boolean): void {
  const F = k.curve(P).frames.filter((f) => ok([f.pos.x, f.pos.y, f.pos.z])), s = G.shape(), at = (i: number, y: number, out = 0.4): V3 => { const f = F[i], ski = Math.min(1, Math.max(0, (-46 - f.pos.z) / 3)) * Math.min(1, Math.max(0, (95 + f.pos.z) / 4)), d = side * (f.w + (7.36 - f.w) * ski + out); /* the skis are narrower than the end of the blanket, and nobody should slip through between ski and string */ return [f.pos.x + f.right.x * d, f.pos.y + y, f.pos.z + f.right.z * d]; };
  for (let i = 0; i < F.length - 1; i++) { const q = [at(i, -1), at(i + 1, -1), at(i + 1, 13), at(i, 13)]; if (side > 0) G.quad(s, q[1], q[0], q[3], q[2]); else G.quad(s, q[0], q[1], q[2], q[3]); }
  k.add(s, { mat: '', only: 'collision', surf: 'slick' });
  k.deco(() => { const posts: number[] = []; F.forEach((f, i) => { if (!posts.length || f.s - F[posts[posts.length - 1]].s > 9.5) posts.push(i); }); let n = 0;
    posts.forEach((i, j) => { cane(k, [at(i, -0.8, 0.8), at(i, 3.6, 0.8)], 0.36, 1.8); const next = posts[j + 1]; if (next === undefined) return; for (const h of [1.9, 3.3]) { const rope = [0, 0.25, 0.5, 0.75, 1].map((u): V3 => { const a = at(i, h, 0.8), b = at(next, h, 0.8), m = at(Math.round(i + (next - i) * u), 0, 0.8); return [m[0], a[1] + (b[1] - a[1]) * u - 0.6 * 4 * u * (1 - u), m[2]]; }); k.tube(rope, 0.12, paint('#1c4a38', { solid: false, sides: 4, step: 2.4 })); for (const p of rope.slice(1, 4)) bulb(k, [p[0], p[1] - 0.45, p[2]], n++, 0.42, 8); } }); });
}
export function roads(k: TrackKit): void {
  const ramp: Pt[] = [...BLANKET, ...SKIS]; railing(k, ramp, -1, ([, y, z]) => y > 2.6 && z > -85); railing(k, ramp, 1, ([x, y]) => y > 2.6 && (y < 27.9 || x > 86)); // and round the outside of the corner on the shelf, where the fast ones went over the edge
  const home = [...back(HEARTH), pt(-74, 0, -62, 9)]; strip(k, [{ p: [157, 0, 9] as V3, w: 8 }, ...home.slice(2)], 'paper'); strip(k, [{ p: SCARF[0].p, w: 7.8 }, ...back(LANE), pt(131.8, 0, 94.9)], 'paper'); strip(k, [...back(TRACKS), pt(DOCK.x0, 0, DOCK.z, 7)], 'paper'); strip(k, [...back(SHELF.slice(0, -2)), ...back(SKIS.slice(3))], 'felt', { lights: false });
  hem(k, SCARF, -1, 'cuff', ([x, y]) => y > 1.4 && x < TABLE.x0 - 1); // downhill one is faster than uphill: this way round the outside needs an edge too
}
