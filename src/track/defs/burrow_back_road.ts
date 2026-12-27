// ANT MISBEHAVIN': the roads that the front does not have.
import { mod } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BATH, BROW, EYE, FLIGHT, GANGWAY, JELLY, LIFT, LOAN, PLANK, ROPE, SILL, SPOUT, SPRINGBOARD, SPRING, TOY, WALL } from './burrow_back_plan.ts';
import { CARTS, ISLE, LAVA, NET, CAVERN, TUBE } from './burrow_plan.ts';
import { cart } from './burrow_mine.ts';
import { bed, ground, hall } from './burrow_rock.ts';
import { boost } from './garden.ts';
import { notice } from './garden_things.ts';

/** The moles' hot spring. The road goes once round the terraces, and they are too high to cut across. */
export function spring(k: TrackKit): void {
  hall(k, SPRING, { mat: 'springrock', rough: 3, cell: 7, wall: 0.2, open: (x, y, z) => x > 20 && Math.hypot(y - SPRING.y - 14, z - 84) < 16 || (y > SPRING.top - 9 && Math.hypot(x - EYE.x, z - EYE.z) < 27) });
  k.deco(() => k.lathe([[10.6, SPRING.top - 5], [20, SPRING.top - 7.5], [30, SPRING.top - 9.5], [48, SPRING.top + 5]], { mat: 'springrock', at: [EYE.x, 0, EYE.z], sides: 22 })); // the hall's ceiling is made of long wedges there: whole ones are left out, and this closes what is left round the flue
  ground(k, SPRING, [BATH], { mat: 'sinter' }); bed(k, BATH, { mat: 'bathroad', edge: 'sinterkerb', side: 'sinter' });
}
/** Up again: whoever stands on the lid when the kettle boils is taken through the lake of lava, by way of a hole with a high rim, and put down on the causeway. */
export function lift(k: TrackKit): void {
  k.zone('cannon', [LIFT.x + 1, SPRING.y + 6, LIFT.z], [LIFT.r * 1.7, 14, 17], { path: FLIGHT, power: 2.3 });
  k.lathe([[EYE.r + 5, LAVA - 4], [EYE.r + 2.5, LAVA + 3], [EYE.r, LAVA + 6], [EYE.r - 4, LAVA + 4], [EYE.r - 5, LAVA - 12]], { mat: 'crust', at: [EYE.x, 0, EYE.z], sides: 18 });
}
/** The leap at the end of the trestle was 21 deep. Now it is 21 high, and somebody has wrapped it in rope. */
export function wall(k: TrackKit): void {
  const { x, y0, y1, z0, z1 } = WALL; k.box(16, 1, 23, { mat: 'trestle', at: [65, -73.05, -38] }); k.box(1.6, y1 - y0 - 0.05, z1 + 46, { mat: 'sisal', at: [x + 0.8, y0, (z1 - 46) / 2] }); k.box(1.6, y1 + 66.2, -46 - z0, { mat: 'sisal', at: [x + 0.8, -66.25, (z0 - 46) / 2] }); k.blocker(9, y1 - y0 - 0.1, z1 - z0, { at: [x + 4.5, y0 - 0.02, (z0 + z1) / 2], surf: 'scratch' }); // the ore train goes in underneath
  k.box(28, 1, z1 - z0, { mat: 'nestfloor', at: [x + 14.6, y1 - 1.12, (z0 + z1) / 2] });
}
/** The net as on the front, a wall that costs a life, with the same hole in it; and the hawser up to that hole. */
export function rope(k: TrackKit): void {
  const { x0, x1, y, top } = CAVERN, H = NET.hole, kill = (a: number, b: number, c: number, d: number): void => { k.box(b - a, d - c, 0.6, { mat: '', only: 'collision', surf: 'kill', at: [(a + b) / 2, c, NET.z] }); }; kill(x0 - 6, x1 + 6, y, H.y0); kill(x0 - 6, H.x0, H.y0, top); kill(H.x1, x1 + 6, H.y0, top);
  const R = ROPE; k.box(R.x1 - R.x0, R.y1 - R.y0 - 0.05, 1.5, { mat: 'sisal', at: [(R.x0 + R.x1) / 2, R.y0, R.z - 0.75] }); k.road(GANGWAY.way(0, GANGWAY.len, 6), { mat: 'trestle', side: 'beamwood', thick: 1 });
  k.sweep(GANGWAY.F.map((f) => ({ p: GANGWAY.off(f.s, -f.w - 0.4) })), [[-0.4, -1], [-0.4, 2.6], [0.4, 2.6], [0.4, -1]], { mat: 'beamwood', surf: 'slick', step: 2, smooth: false, caps: true }); // on the outside of the bend
  k.bouncePad(ISLE.off(11, 0, 0.05), { r: 5, power: 52 }); for (const s of [-1, 1]) k.blocker(3, 40, 17, { at: [(R.x0 + R.x1) / 2 + s * 13.2, -120, 7], rot: s * -16, surf: 'slick' });
  k.deco(() => { for (const [x, z, r, h] of [[-92.4, 2.4, 2.6, 17], [-94.6, 6.6, 2.4, 12], [-91, -1.4, 2.2, 22], [-96, 11, 2.6, 8], [-67, 2.2, 2.4, 15], [-64.6, 6.4, 2.6, 9], [-68.4, -1.6, 2, 20]]) k.cyl(r, h + 12, { mat: 'crust', at: [x, -129, z], sides: 6 }); }); // basalt either side of the leap, or one flies past the hawser
}
/** What there is behind the museum's gallery, for those who run towards it: more earth. */
export function behind(k: TrackKit): void {
  const earth = (x: number, z0: number, z1: number, y0: number): void => { k.box(1.6, -2.6 - y0, z1 - z0, { mat: 'earth', at: [x, y0, (z0 + z1) / 2], world: true, solid: false }); };
  earth(-56, 129, 178, -20); earth(-81, 62, 132, -15); for (const [z0, z1] of [[104, 122.4], [129.6, 146]]) k.box(22, 1, z1 - z0, { mat: 'earth', at: [-39.2, -22.6, (z0 + z1) / 2], world: true, solid: false }); k.box(30, 1, 22, { mat: 'earth', at: [-65, -22.7, 141], world: true, solid: false }); k.box(66, 1.4, 118, { mat: 'earth', at: [-48, -4, 119], world: true, solid: false });
}
/** Pudding: whoever lands on it goes up to the museum, and whoever has not been thrown far enough has a mat to climb. */
export function jelly(k: TrackKit): void {
  const { x0, x1, y, z } = JELLY; k.box(x1 - x0, 1.4, 27, { mat: 'jelly', at: [(x0 + x1) / 2, y - 1.05, z] }); k.box(SILL - 56, 9.7, 40, { mat: 'earth', at: [(SILL + 56) / 2, -45.4, z], world: true }); k.box(0.8, 7, 17.4, { mat: 'sisal', at: [SILL + 0.4, y - 0.7, z + 5.3] }); // from wall to wall: at 200 cc people come round the nursery's bend as wide as it goes
  k.ball(1, { mat: 'jelly', at: [(x0 + x1) / 2, y + 0.34, z], scale: [3.3, 0.9, 12.9], part: 0.5, seg: 22, solid: false });
}
/** Behind the rim of the tube there is a crack between it and the pantry's wall. At 200 cc people come round the bend fast enough to end in it, so the last bit of the road narrows like a funnel. */
export function bung(k: TrackKit): void { const x = TUBE.b[0]; for (const s of [-1, 1]) { k.blocker(22, 32, 6, { at: [x + s * 22.6, -52, -0.2], surf: 'slick' }); k.blocker(4, 4.4, 17, { at: [x + s * 12.6, -52, -8.4], rot: s * -14.8, surf: 'slick' }); } }
/** The outside of the nursery's bend, behind the column of ants: whoever drops off the tube's ceiling at 200 cc would end among the eggs. */
export function cot(k: TrackKit): void {
  const P: [number, number][] = [[167, 96], [163.5, 112], [156, 125], [145, 135], [130, 141.5], [112, 144], [96, 142.6], [84, 139.6]]; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); k.blocker(3, 7, l + 1, { at: [(a[0] + b[0]) / 2 + (1.5 * dz) / l, -44.4, (a[1] + b[1]) / 2 - (1.5 * dx) / l], rot: (Math.atan2(dx, dz) * 180) / Math.PI, surf: 'slick' }); }
}
/** The banks of the dog's hole start a step in front of the tunnel's walls. Whoever runs along the wall would get in behind them, so there is a bevel. */
export function bevel(k: TrackKit): void { k.blocker(16, 9, 3, { at: [-50.4, -17, 11.2], rot: -6.5, surf: 'slick' }); k.blocker(16, 9, 3, { at: [-50.4, -17, 34.7], rot: 15.6, surf: 'slick' }); }
/** Beside her teeth, up past her cheek, and onto her head. */
export function toy(k: TrackKit): void { const { x, z0, z1, y0, y1 } = TOY; k.box(1.8, y1 - y0 - 0.05, z1 - z0, { mat: 'sisal', at: [x - 0.9, y0, (z0 + z1) / 2] }); k.road(BROW.way(0, BROW.len, 4), { mat: 'fossil', thick: 1.2, dome: 0.2 }); }
/** What came out of the shaft lies inside the first bend, or one would leave the patio at the end of the balustrade and run across the grass to the hole. */
export function mound(k: TrackKit): void {
  const [x, z] = [110, 56]; k.ball(1, { mat: 'earth', at: [x, -2, z], scale: [12.5, 11, 10.5], part: 0.5, seg: 20, surf: 'slick' }); k.ball(1, { mat: 'earth', at: [x - 9, -2, z + 3], scale: [8, 6, 8], part: 0.5, seg: 14, surf: 'slick' }); k.blocker(11, 30, 9, { at: [x, 0, z], surf: 'slick' });
  k.box(11.4, 4.4, 2.6, { mat: 'hedge', at: [107.8, 5, 42.4], round: 0.8, surf: 'slick' }); k.blocker(11.4, 14, 2.4, { at: [107.8, 5, 42.4], surf: 'slick' });
  notice(k, { at: [x + 1, 6.6, z - 6.4], rot: 140, w: 7.6, posts: 2, tilt: -4, scale: 1.1, lines: [['FREE EARTH', 1.4], ['one per garden', 0.9]] });
}
export function plank(k: TrackKit): void {
  k.deco(() => k.box(0.6, 0.5, 22, { mat: 'beamwood', at: [7.8, 4.53, 24.8] })); // a threshold: the flags end exactly where the wall does
  bed(k, PLANK, { mat: 'trestle', side: 'beamwood', edge: 'beamwood', thick: 0.8 }); bed(k, SPRINGBOARD, { mat: 'trestle', side: 'beamwood', edge: 'beamwood', thick: 0.6 }); k.sweep(SPRINGBOARD.F.slice(0, -4).map((f) => ({ p: SPRINGBOARD.off(f.s, f.w + 0.5) })), [[-0.4, -1], [-0.4, 2.8], [0.4, 2.8], [0.4, -1]], { mat: 'beamwood', surf: 'slick', step: 2, smooth: false, caps: true });
}
/** From the trestle onto the ore train, which is higher: something to leap off, and for whoever misses that a loading ramp. */
export function step(k: TrackKit): void {
  k.box(9, 1, 9, { mat: 'trestle', at: [-62, -77, -42.6] }); k.bouncePad([-61, -75.95, -42.6], { r: 3.4, power: 33 });
  const rail = (P: V3[]): void => { k.sweep(P.map((p) => ({ p })), [[-0.3, -1], [-0.3, 2.6], [0.3, 2.6], [0.3, -1]], { mat: 'beamwood', surf: 'slick', step: 3, smooth: false, caps: true }); };
  rail([[-66, -76, -46.6], [-57.6, -76, -46.6], [-50, -74.6, -46.6], [-37, -71.4, -46.6]]); rail([[-98, -78, -19.8], [-90, -76.8, -22.2], [-82, -76.5, -22.8], [-60, -76, -21.4]]); // not in between the carts, and not past the trestle where the tunnel ends
  k.road([[-57.6, -76.05, -42], [-50, -74.6, -42], [-34, -70.6, -42.2], [-26, -70.2, -42.4], [-14, -70.2, -42.6]].map((p) => ({ p: p as V3, w: 4 })), { mat: 'trestle', thick: 0.8 }); k.deco(() => { for (const [x, y] of [[-48, -75], [-31, -71], [-15, -71]]) for (const z of [-39.4, -45]) k.box(0.9, 26, 0.9, { mat: 'beamwood', at: [x, y - 26, z] }); });
}
/** The ore train as on the front, but the other way, and on every third cart somebody has spilt some. */
export function train(k: TrackKit): void {
  const { x0, y, z, n, gap, speed, l, w } = CARTS, L = n * gap; k.box(120, 2.9, 0.6, { mat: 'beamwood', at: [11, y - 0.4, z - w / 2 - 1], surf: 'slick' }); k.deco(() => { for (let x = -46; x < 70; x += 14) k.box(1, 9, 1, { mat: 'beamwood', at: [x, y - 6, z - w / 2 - 1.6] }); }); // nobody leaves on the side of the rock
  for (let i = 0; i < n; i++) k.mover(`cart ${i}`, { motion: (t, p, q) => { p.set(x0 - mod(i * gap - speed * t, L), y, z); q.identity(); }, build: () => { cart(k, l, w, i); if (i % 3 === 0) boost(k, [[-4, 0.1, 0], [0, 0.1, 0], [4, 0.1, 0]].map((p) => ({ p: p as V3 })), 2.2); } });
}
/** The hole, once the loan has expired. */
export function loan(k: TrackKit): void { k.zone('cannon', [LOAN.x, -33, LOAN.z], [8, 9, 8], { path: SPOUT, power: 4.8, when: (_t, c) => c.finalT >= 0 }); }
