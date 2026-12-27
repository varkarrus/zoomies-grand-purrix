// LOW TIDE: boxes, boosts and kibble. All of them look our way.
import type { V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { beside, skin } from './harbor_paint.ts';
import { HATCH } from './harbor_ships.ts';
import { PIER, WALK } from './harbor_shore.ts';
import { CHUTE, HALL, LOFT, RAMP, onBend } from './harbor_works.ts';
import { BARGE, DINGHIES, DOWN, FLOOR, LEDGES, LINE, ROPE, SLIP, WIRE } from './harbor_back_plan.ts';
import type { Way } from './harbor_paint.ts';

/** A pad that follows the road: from `d` units along it, backwards as we run it, `off` to the right. */
function pad(k: TrackKit, w: Way, d: number, o: { l?: number; half?: number; off?: number; lift?: number } = {}): void {
  const { l = 7, half = 3, off = 0, lift = 0.1 } = o, R = k.curve([...w.pts].reverse().map((q) => ({ ...q, bank: -(q.bank ?? 0) })), { step: 0.5 }), P = Array.from({ length: 5 }, (_, i) => { const f = R.at(d + (l * i) / 4); return { p: [f.pos.x + f.right.x * off, f.pos.y + f.right.y * off + lift, f.pos.z + f.right.z * off] as V3, up: [f.up.x, f.up.y, f.up.z] as V3 }; });
  k.sweep(P, [[-half, 0], [half, 0]], { mat: 'boost', uvAt: [2, 0], step: 1, surf: { type: 'boost', power: 1.1 } });
}

export function goodies(k: TrackKit): void {
  k.boostPad([-20, 0.17, 3], -90); k.boostPad([-45, 0.17, 6.4], -82, { w: 4.4 }); // the first of them declares the stripes for all the others
  pad(k, RAMP, 58, { lift: 0.12 }); pad(k, CHUTE, 30, { half: 3.4 }); pad(k, LOFT, 14, { half: 1.7 });
  k.boostPad([-296.5, HALL.y + 0.02, 156.4], -44, { w: 4.4 }); k.boostPad([-31, PIER.y + 0.17, 214.8], 87, { w: 4.4 }); k.boostPad([-104, 9.4, 202.8], 82, { w: 4 });
  k.add(skin((u, v) => onBend(74 - 54 * v, 0.5, 3.9 + 2.2 * u), 1, 20), { mat: 'boost', uvAt: [0.9, 0], surf: F.VEIN }); // lengthwise, so that its arrows point along the wall

  k.items([-66, 0.1, 0], -90, { count: 6, gap: 3 }); k.items([-222, 2.1, 0.4], -90, { count: 4, gap: 3 }); k.items([-262, 12.1, 200], 75, { count: 5, gap: 2.8 }); k.items([-170, 0.1, 205.6], 60, { count: 4, gap: 3 }); k.items([22, WALK.pts[10].p[1], 218], 90, { count: 5, gap: 2.6 }); k.items([105, 6, 76], 180, { count: 3, gap: 3 }); k.items([74, 0.1, 0.4], -96, { count: 5, gap: 3 });
  k.items([-276, HALL.loft, 118], 0, { count: 2 }); k.items([-16, PIER.y, 215.6], 90, { count: 3 }); k.items(FLOOR[4].p, 178, { count: 4, gap: 3, lift: 1.5 });

  const [a, b] = LEDGES, arc = (p: V3, q: V3, up: number): V3[] => [p, [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) + up, (p[2] + q[2]) / 2], q];
  k.kibble(arc([-114, 1, 0], [a.x0 + 1, 4, 0], 2.4), 4).kibble([[b.x0 + 1.2, 10, 0], [b.x0 + 1.2, 15.6, 0]], 3, 0).kibble(ROPE.slice(2, 6), 4, 0.9).kibble(WIRE.slice(2), 6, 0.9);
  k.kibble(beside([...RAMP.pts].reverse().slice(8, 22).map((q) => q.p), -2.4), 6).kibble(beside([...CHUTE.pts].reverse().slice(4, 13).map((q) => q.p), 3.4), 5, 1.2).kibble(arc([-290, HALL.loft, 80], [-290, HALL.y, 142], 3.6), 5);
  k.kibble([72, 60, 48, 36, 26].map((d) => onBend(d, 1.1, 4.9)), 5, 0).kibble(DOWN.slice(1), 5, 0.9).kibble([[45, -3], [22, 0], [-4, 3.4], [-24, 0]].map(([x, off]): V3 => [x, 0, 218 + off]).reverse(), 5, 0.6);
  k.kibble(LINE.slice(3), 6, 0.9).kibble([1, 2, 3, 5, 6].map((i) => FLOOR[i].p), 7).kibble([SLIP.pts[2].p, SLIP.pts[6].p], 3).kibble(arc([92, 6, 59], [80, BARGE[1] + HATCH, 43], 3), 3); for (const [p, yaw] of DINGHIES) k.kibble([-5, 6].map((z): V3 => [p[0] + Math.sin(yaw * Math.PI / 180) * z, -2.6, p[2] + Math.cos(yaw * Math.PI / 180) * z]), 2);
}
