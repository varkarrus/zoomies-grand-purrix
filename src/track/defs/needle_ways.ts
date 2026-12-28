// Needle Drop, the other ways: over the crowd, over the headphones, along the meter wall, up the second arm, and on the last lap up the laser.
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { ARM_TWO, CANS, EQ, GAP, LASER, MIXER, ONE, PADS, PAWS, TWO, node } from './needle_plan.ts';
import { HOT } from './needle_gear.ts';
import { skirt } from './needle_road.ts';

/** A boost pad that lies on a road, `s` units from where it begins. */
const push = (k: TrackKit, R: Road, s: number, w: number): void => { const f = R.at(s), p = f.pos.clone().addScaledVector(f.up, 0.04); k.boostPad([p.x, p.y, p.z], [(-Math.asin(f.tan.y) * 180) / Math.PI, (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, 0], { w, l: 6 }); };

/** Everybody down there has a paw free. */
export function paws(k: TrackKit): void {
  const P = PAWS; k.blocker(P.x1 - P.x0, 1, P.z1 - P.z0, { at: [(P.x0 + P.x1) / 2, P.y - 1, (P.z0 + P.z1) / 2], surf: { type: 'bounce', power: P.power, foot: 'cloth' } });
  k.alt('crowd', { from: 'surf', to: 'deck1', weight: 0.35, skill: 0.1 }, [node([-3, 5, 198], 5), node([-7.5, 5, 188], 3, { jump: 'hold' }), node([-28, P.y, 164], 6, { air: true }), node([-49, P.y, 138], 6, { air: true }), node([-70, 0, 109], 7)]);
}
/** The spare headphones: up the crate of records, over the band from ear to ear, and off. */
export function cans(k: TrackKit): void {
  const R = k.road(CANS.map((p, i) => ({ p, w: [8.4, 7.8, 7.1][i] ?? (i < 6 ? 6.4 : 5) })), { mat: 'cushion', tint: '#8fd4ff', side: 'gloss', thick: 1.4 });
  k.alt('cans', { from: 'west', to: 'pads', weight: 0.4, skill: 0.3 }, [node([-157, ONE.y, -16], 5), node([-158.4, ONE.y, -34], 5), ...R.nodes(12).slice(0, -1).map((q) => ({ ...q, w: 4 })), node([-20, MIXER.y, -66], 6)]);
  for (const s of [28, 60, 92, 124]) push(k, R, s, 5);
  // padded on both sides: on the bend over the crate half of those who came late or wide dropped off, on to a desk with no way back. The inside is open as long as one may still join from the record
  const pad = (q: 1 | -1, s0: number, s1: number): void => { const p: V3[] = []; for (let s = s0; s <= s1; s += 6) { const f = R.at(s), v = f.pos.clone().addScaledVector(f.right, q * (f.w + 0.9)).addScaledVector(f.up, s === s0 || s + 6 > s1 ? -0.7 : 0.8); p.push([v.x, v.y, v.z]); } k.tube(p, 1, { mat: 'cushion', tint: HOT, sides: 8, step: 3, surf: 'slick' }); }, out = R.at(6).right.x > 0 ? -1 : 1;
  pad(out, 10, R.length - 5); pad(-out as 1 | -1, 30, R.length - 20);
  // the second ear cup reaches up into the band: a thicker cushion there, or one gets in between the two and stands inside the band
  k.add(G.sweep(R.frames.filter((f) => f.s > 140 && f.s < 158), (f) => [[f.w - 0.12, -1.3], [f.w - 0.12, -4.8], [0.12 - f.w, -4.8], [0.12 - f.w, -1.3]], { caps: true }), { mat: 'cushion', tint: HOT, surf: 'slick' });
  skirt(k, R, 6, 60, { mat: 'cushion', tint: '#6fb2ea', side: R.at(6).right.x > 0 ? 1 : -1 }); // on the side of the record: whoever misses the ramp is led past the ear cup and does not end up behind it
}
/** The meter wall beside the open mixer. */
export function gain(k: TrackKit): void {
  const x = MIXER.wall - 0.6, y = MIXER.y; k.box(0.3, 5, 43, { mat: 'led', tint: '#41e07a', at: [MIXER.wall - 0.1, y + 1.5, 34.5], surf: F.VEIN });
  k.alt('gain', { from: 'pads', to: 'deck2', weight: 0.4, skill: 0.45 }, [node([3, y + PADS.y, -20], 5), node([13, y + PADS.y, -4], 5), node([21.5, y, 9], 4, { jump: 'hold' }), node([x, y + 3, 21], 2, { wall: 'L' }), node([x, y + 4.4, 36], 2, { wall: 'L' }), node([x, y + 4, GAP.z1 - 16], 2, { wall: 'L' }), node([24.6, y, 70], 5), node([24.6, y, 81], 5), node([31.7, y, 93], 5, { air: true }), node([47, 0, 99], 7), node([67, 0, 93], 7)]);}
/** The arm of deck two: narrow, but it goes with the record and not against it. */
export function armTwo(k: TrackKit): void {
  const R = k.road(ARM_TWO.map((p, i) => ({ p, w: i === 0 ? 5 : 3.2 })), { mat: 'arm', side: 'metal', thick: 1.2 });
  k.alt('arm', { from: 'east', to: 'rim', weight: 0.4, skill: 0.55 }, [node([160, TWO.y, 6], 5), ...R.nodes(12).map((q) => ({ ...q, w: 2.8 }))]); push(k, R, 38, 3);
}
export const lit = (c: { finalT: number }): boolean => c.finalT >= 1;
export function laser(k: TrackKit): void {
  k.mover('laser', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(0, lit(c) ? 0 : -400, 0); q.identity(); }, build: () => { k.rail(LASER, { r: 0.45, mat: 'lamp', tint: '#41ffa0' }); } });
  const end = LASER[LASER.length - 1]; k.alt('laser', { from: 'east', to: 'half', weight: 0.6, skill: 0.3, when: 'final', settle: 2 }, [node([156.5, TWO.y, 6], 4, { jump: 'hold' }), ...LASER.slice(0, -1).map((p) => node([p[0], p[1] + 0.45, p[2]], 1.5, { rail: true })), node([end[0], end[1] + 0.45, end[2]], 2, { air: true }), node([EQ.x0 - EQ.w * 1.1, EQ.y0 + EQ.step * 2 + 0.3, EQ.z + 1], 4)]);
}
