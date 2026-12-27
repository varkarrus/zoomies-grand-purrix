// Going Up: the other ways down. Three cement chutes, the front's girder, post and cubby hole the other way round, and the toy of the last lap.
import { Quaternion, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import { mouseShape, ready as homeware } from '../props/home.ts';
import { arcPoints, fence, lip, screen } from './scaffold_parts.ts';
import { H, P1, P3, Plan, POST_R } from './scaffold_plan.ts';
import { LIFT, MICE, mouseAt, planDrop, planInner, planTrough, POST, sillY } from './scaffold_back_plan.ts';
import { curtain, trough } from './scaffold_back_road.ts';

const N = (p: V3, w: number, e: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...e });

/** Up the scratching board beside the lift: no waiting. */
export function impatient(k: TrackKit): void {
  k.boostPad([21.5, LIFT.y + 0.05, POST.z - 0.2], [0, -90, 0], { w: 5, l: 6, power: 4.3 }); // lasts for nearly all of the way up: without it the lift always wins
  const y = LIFT.y, z = POST.z; k.alt('post', { from: 'bay', to: 'board', weight: 0.35, skill: 0.3 }, [N([42, y, -42], 5), N([33, y, z - 0.6], 3), N([22, y, z], 3), N([POST.x + 0.7, y, z], 3, { climb: true }), N([POST.x - 4, sillY(POST.x - 4), z - 0.6], 3), N([3, sillY(3), -41.4], 4), N([-3, sillY(-3), -45.6], 4)]);
}

/** Off the crane's arm to the left and round the inside of the corner. */
export function drop(k: TrackKit, D: Plan): void {
  const P = planDrop(D.h(17)); trough(k, P, 0, P.length - 3, { open: [[1, -9, 15], [0, -9, 3], [0, P.length - 21, 999]] }); k.alt('drop', { from: 'gate', to: 'bridge', weight: 0.4, skill: 0.3 }, [...P.nodes(8, P.length, 7), N([-79.4, H.q1, 9.4], 4), N([-70.4, H.q1, 12.4], 4.5), N([-61.6, H.q1, 13.4], 4.5)]);
}

/** Straight through the tree: this one is the road. */
export function middle(k: TrackKit): Plan { const P = planTrough(); trough(k, P, 3, P.length - 4, { open: [[0, -9, 9], [-1, -9, 20], [0, P.length - 13, 999], [-1, P.length - 26, 999]] }); fence(k, P, 0.5, P.length - 6, 1, 7, 1.7); curtain(k, P, 16, 50, -1, 62, 1.7); curtain(k, P, 50, 84, -1, 55.5, 1.7); return P; }

/** Where on the last slide the inner chute arrives. */
export const meets = (F: Plan): number => { let s = 0; while (F.pose(s).x < -20) s += 0.2; return s; };
/** Inside the crane's corner. */
export function inner(k: TrackKit, F: Plan): Plan {
  const P = planInner(F.h(meets(F))); trough(k, P, 4, P.length - 3, { open: [[-1, -9, P.at.rim], [1, -9, 13], [-1, P.length - 20, 999]] }); curtain(k, P, 21, 41, -1, 39.4, 0.6); curtain(k, P, 41, 74, -1, 35.5, 0.6); // at 200 cc one flies over the first bend
  curtain(k, P, 19, 56, 1, H.p1 + 11, 1.7); // whoever leaps from up here should not reach the last slide
  k.alt('inner', { from: 'storey1', to: 'slide', weight: 0.4, skill: 0.4 }, P.nodes(8, P.length, 8).map((n, i) => (i && 8 + i * 8 < P.at.rim + 14 ? { ...n, slow: 0.8 } : n))); return P;
}

/** The girder on the crane's hook, taken from the high side. */
export function girder(k: TrackKit): void {
  k.box(9.8, 0.5, 9.4, { mat: 'steelroad', at: [19.3, 73.68, 32.4] }); // the front starts a leap where this one has to land: a little more steel
  screen(k, [[0, 72.6, 35.9], [-12, 72.6, 35.9], [-24, 72.6, 35.9], [-37, 76, 35.9]], 9); // one arrives slantwise: whoever leaps without straightening up slides along this onto the girder
  const h = H.p3, z = 32.4, b1 = new Plan(24, z, 90).line(33).heights([[0, 74.2], [23, h + 8.2], [33, h + 6.2]]).widths([[0, 4]]), b2 = new Plan(-32, z, -90).swing(28, -11, 20); lip(k, new Plan(-60, z, 90).line(28).heights([[0, 78.1]]).widths([[0, 4]]), 28);
  k.alt('girder', { from: 'storey2', to: 'storey3', weight: 0.35, skill: 0.4 }, [N([-61, H.q1, 21], 3.5), N([b2.pose(18).x, 82.4, b2.pose(18).z], 3), N([-42, 79.6, z - 0.8], 3), N([-32.8, 78.1, z], 3, { jump: 'tap' }), N([-12, 74.4, z], 1.6), N([4, 74.4, z], 1.6, { jump: 'hold' }), b1.node(5, { w: 3 }), b1.node(16, { w: 3 }), b1.node(28, { w: 3 }), N([56.4, h + 5.9, z], 3, { air: true }), N([71, h, 26.4], 3), N([81, h, 24], 4), N([89.2, h, 17.4], 4.5), N([94, h, 8], 5), N([94.4, h, -2], 5), N([90.4, h, -11], 5), N([83, h, -18], 5)]);
}

/** Round the outside post on its sisal, inside of the carpet. */
export function spin(k: TrackKit): void {
  const r = POST_R + 0.6, h = H.p3, at = (deg: number, y: number, e: Partial<RouteNode> = {}): RouteNode => N([P3 + Math.sin(deg / 57.2958) * r, y, -Math.cos(deg / 57.2958) * r], 2, e);
  k.alt('spin', { from: 'wet', to: 'chute', weight: 0.4, skill: 0.4 }, [N([46.2, 64, 7.4], 3.2), N([52.6, 62.8, 11.2], 3.5), N([59.4, 61.7, 11.9], 3, { jump: 'tap' }), ...[170, 150, 125, 100, 75, 50, 25, 5].map((d) => at(d, h + 3, { wall: 'R' })), at(-13, h + 3, { wall: 'R', jump: 'tap' }), N([57, h, -18.4], 3.5), planTrough().node(7)]);
}

/** The toy of the finished tree. Behind the padded rail one cannot fall; whoever stands there is fetched. */
export function mice(k: TrackKit): void {
  const { n, every, over, pivot, ready } = MICE, round = n * every, up = new Vector3(0, 1, 0), dir = new Vector3(), turn = new Quaternion();
  homeware(k); for (let i = 0; i < n; i++) {
    const phase = (t: number): number => (((t - i * every) % round) + round) % round;
    k.mover(`mouse${i}`, {
      motion: (t, p, q, c) => {
        const m = mouseAt(phase(t)), down = F.ease(0.4 + i * 0.3, ready - 1 + i * 0.3, c.finalT); p.set(pivot[0] + (i - 1.5) * 3, pivot[1] - 7 - (i % 2) * 2, pivot[2]).lerp(dir.fromArray(m.p), down);
        q.setFromUnitVectors(up, dir.fromArray(pivot).sub(p).normalize()).multiply(turn.setFromAxisAngle(up, m.yaw / 57.2958));
      },
      carry: { seat: [0, 2.8, 0.3], hold: over - 0.14, radius: 6, offset: [0, 0.4, 0], when: (t, c) => { const u = phase(t); return c.finalT > ready + 0.5 && (u < 0.3 || u > round - 0.3); } },
      build: () => { k.deco(() => { k.group({ scale: 3.4 }, () => mouseShape(k, ['#a9a9c4', '#f0b86a', '#8fc8c0', '#e8e0d0', '#e79aa8'][i], i === 1)); k.cyl(0.12, 96, { mat: 'elastic', at: [0, 1.4, -1.9], sides: 5 }); }); },
    });
  }
  // the bay: a balcony behind a tarpaulin like all the others, until that falls. Padded rail all round, and glass above it, so that nobody walks into thin air while the next mouse is on its way
  const y = H.p1, [w, e, back] = [-70, -59, -31.6], mouth: [V3, V3] = [[w, y, -25.3], [e, y, -23.8]], rail: V3[] = [mouth[0], [w, y, back], [e, y, back], mouth[1]], mat = 'plushRose', hi = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]];
  k.box(e - w, 0.8, 8.6, { mat: 'planks', at: [(w + e) / 2, y - 0.84, back + 4.3] }); k.tube(rail.map((p) => hi(p, 1.15)), 0.3, { mat, sides: 7, straight: true }); for (const p of rail) k.cyl(0.16, 1.1, { mat: 'tube', at: p, sides: 6 });
  rail.forEach((p, i) => { const q = rail[i + 1]; if (q) for (const [u, v] of [[p, q], [q, p]]) k.quad(u, v, hi(v, 7), hi(u, 7), { mat: '', only: 'collision', surf: 'slick' }); }); screen(k, [[w, y, -25.3], [w - 3.8, y, -25.7], planInner(0).p(19, 5.6, 0)], 10);
  k.mover('bayTarp', { motion: (_t, p, _q, c) => { p.set(0, -60 * F.ease(0.3, 1.6, c.finalT) ** 2, 0); }, build: () => { const [p, q] = mouth; for (const [u, v] of [[p, q], [q, p]]) k.quad(hi(u, 0.15), hi(v, 0.15), hi(v, 5.2), hi(u, 5.2), u === p ? { mat: 'tarp', surf: 'slick' } : { mat: '', only: 'collision', surf: 'slick' }); } });
  k.group({ at: [e + 0.4, y + 7.6, -25.6], rot: 32 }, () => { k.box(9.6, 3.4, 0.25, { mat: 'paint', tint: '#d9627f', at: [0, -1.7, 0], round: 0.1, solid: false }); k.sign({ at: [0, 0.4, 0.2], size: [9, 1.7], text: 'MOUSE STOP', fg: '#fff6e6', font: 'display' }); k.sign({ at: [0, -0.9, 0.2], size: [8, 1], text: 'once we are finished', fg: '#fff6e6', font: 'hand' }); for (const q of [-4.4, 4.4]) k.cyl(0.18, 7.6, { mat: 'tube', at: [q, -7.6, 0], sides: 6, solid: false }); });
  const air = (u: number): RouteNode => N(mouseAt(u).p, 4, { air: true });
  k.alt('mouse', { from: 'storey1', to: 'slide', weight: 0.8, skill: 0, when: 'final', settle: ready + 1 }, [N([-60.6, H.p1, -17.6], 4, { slow: 0.5 }), N([-64.4, H.p1, -22.4], 3.4, { slow: 0.5 }), N([-64.8, H.p1, -27.6], 3, { air: true, slow: 0.4 }), ...[0.22, 0.44, 0.67, 0.83, 0.94].map((q) => air(q * over)), N([-27, 16, -86.5], 5), N([-18, 14.2, -89.4], 6)]);
}
