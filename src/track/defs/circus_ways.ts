// CIRQUE DU SOMMEIL: the other ways through the show.
import { Quaternion, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { canvas, CURTAIN_X, ELEPHANT, HOOP, KICK1, KICK2, LANE_Z, n, POLES, RAD, round, SLIDE, SNEAK, SWING, WIRE, Y } from './circus_plan.ts';

/** Up the trunk, over the head, along the back, and off its end onto the platform. */
export function overElephant(k: TrackKit): void {
  const E = ELEPHANT, z = LANE_Z, y = Y.stage; k.alt('elephant', { from: 'trunk', to: 'platform', weight: 0.45, skill: 0.25 }, [n([95, y - 0.4, z - 4], 3), n([E.tip, y + 0.2, z - 4.6], 2.6), n([76, y + 8.6, z - 3.6], 2.6), n([E.head, E.back, z - 1], 2.8), n([54, E.back, z], 3.4), n([E.rump + 1.4, E.back, z], 3.4, { jump: 'hold' }), n([CURTAIN_X - 4, Y.wire, z], 5)]);
}

/** Off the wire, into the net, and up the rope. */
export function intoTheNet(k: TrackKit): void {
  const z = LANE_Z + 2; k.alt('net', { from: 'platform', to: 'perch', weight: 0.12, skill: 0 }, [n([WIRE.x0 + 1, Y.wire, z], 4, { air: true }), n([4, Y.net, z], 6, { air: true }), n([-14, Y.net + 15, z], 6, { air: true }), n([WIRE.x1 + 1.4, 33, z], 5, { climb: true }), n([WIRE.x1 - 3, Y.wire, z], 4)]);
}

const phase = (t: number, i: number): number => { const x = (t + 0.17 /* so that the way pays about the same at all four speeds */) / (SWING.n * SWING.every) - i / SWING.n; return x - Math.floor(x); };
/** Where trapeze `i` hangs (degrees, + = towards the nest). At phase 0 it is back at the platform, at 0.5 as far away as it gets. */
export const swingAngle = (t: number, i: number): number => (SWING.back + SWING.far) / 2 - ((SWING.far - SWING.back) / 2) * Math.cos(phase(t, i) * Math.PI * 2);

/** From the second platform by trapeze up to the crow's nest, up the last pole, out of the tent, and down its outside on somebody's quilt. */
export function overTheRoof(k: TrackKit): void {
  const S = SWING, back = new Quaternion(), Z = new Vector3(0, 0, 1), turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -90 * RAD), T = S.n * S.every, lane = (i: number): number => (i - (S.n - 1) / 2) * S.gap;
  for (let i = 0; i < S.n; i++) k.mover(`trapeze${i}`, {
    motion: (t, p, q) => { p.set(S.x, S.y, S.z + lane(i)); q.copy(turn).premultiply(back.setFromAxisAngle(Z, -swingAngle(t, i) * RAD)); }, solid: false,
    carry: { seat: [0, -S.r, 0], hold: T * 0.45, radius: 8, offset: [-lane(i) - 1.2 /* they come from that side */, -S.r, 0], when: (t) => { const u = phase(t, i); return u < 0.16 || u > 0.94; } },
    build: () => { for (const s of [-1, 1]) k.box(0.14, S.r, 0.14, { mat: 'paint', tint: '#fff1d6', at: [s * 0.55, -S.r, 0] }); k.box(1.4, 0.3, 0.3, { mat: 'paint', tint: '#e2324c', at: [0, -S.r, 0] }); },
  });
  k.box(1.2, 1, S.n * S.gap + 2, { mat: 'gloss', tint: '#ffc83a', at: [S.x, S.y - 0.4, S.z], solid: false }); for (const q of [-1, 1]) k.tube([[S.x, S.y, S.z + q * 3.6], [S.x + q * 3, canvas(S.x, S.z) - 0.5, S.z + q * 3.6]], 0.16, { mat: 'paint', tint: '#fff1d6', sides: 5, solid: false });
  const [px] = POLES[3], y = Y.nest, c = Y.crown;
  // a chute of quilted cloth, with sides as high as a cat, down to the canvas: it is steep up there, and whoever flies over them slides along outside
  const L = slideLine(), e = L[L.length - 1], pts = L.map((p) => ({ p, w: 5.2 })), side = (q: number): [number, number][] => [[5 * q, -0.9], [5 * q, 0], [5.5 * q, 1.7], [6.5 * q, 1.9], [6.9 * q, 0.9], [7.2 * q, -7]];
  k.road(pts, { mat: 'quilt', thick: 0.8, step: 2 }); k.sweep(pts, side(1).reverse(), { mat: 'plush', tint: '#ffc83a', step: 2, surf: 'slick' }); k.sweep(pts, side(-1), { mat: 'plush', tint: '#ffc83a', step: 2, surf: 'slick' });
  // its foot lies inside the post, not in front of it: whoever has landed on the nest beside it still runs at it
  k.alt('roof', { from: 'platform', to: 'mirrors', weight: 0.4, skill: 0.55 }, [n([CURTAIN_X - 6, Y.wire, LANE_Z + 3.6], 4), n([WIRE.x0 + 1.4, Y.wire, WIRE.far - 0.2], 3), n([WIRE.x0 - 0.2, Y.wire, WIRE.far], 2, { rail: true }), n([(WIRE.x0 + WIRE.x1) / 2, Y.wire - 1.4, WIRE.far], 2, { rail: true }), n([WIRE.x1 - 1, Y.wire, WIRE.far], 3.4), n([HOOP.edge + 0.7, Y.wire, S.z - 0.4], 3.4, { air: true }), n([S.x, S.y - S.r + 1, S.z], 4, { air: true }), n([-84, 45.4, S.z + 0.2], 4, { air: true }), n([-93.2, y, -0.6], 4), n([px + 2.7, y, 0], 3, { climb: true }), n([px - 2.4, c, 0], 3), ...L.slice(0, -1).map((p) => n(p, 5)), n(e, 5, { jump: 'glide' }), n([-148, 0, 122], 6)]);
}
/** It starts on the lookout and only then leans on the canvas, or its first units would be a wall; and it lies on the highest the canvas gets anywhere under its width. */
export const slideLine = (): V3[] => { let far = 0; return SLIDE.map(([x, z], i): V3 => { if (i) far += Math.hypot(x - SLIDE[i - 1][0], z - SLIDE[i - 1][1]); let top = 0; for (let j = 0; j < 8; j++) top = Math.max(top, canvas(x + Math.sin(j * 0.785) * 3.2, z + Math.cos(j * 0.785) * 3.2)); return [x, Math.max(top + 0.5, Y.crown - 0.8 * Math.max(0, far - 5)), z]; }); };

/** Without a ticket: in under the canvas, all the way round under the seats, and out at the back. */
export function sneak(): RouteNode[] {
  const { r, w, s0, s1 } = SNEAK, N = Math.round((s1 - s0) / 20), P = Array.from({ length: N + 1 }, (_, i) => { const q = round(r, s0 + ((s1 - s0) * i) / N).p; return n([q[0], 0, q[1]], w); });
  return [n([-5, 0, 112], 7), n([-16, 0, 96], w), n([-30, 0, 84], w), ...P, n([170, 0, -43], w), n([206, 0, -28], 6), n([238, 0, -12], 7), n([254, 0, 14], 7)];
}
export function underTheSeats(k: TrackKit): void { k.road(sneak().map((q) => ({ p: [q.p[0], q.p[1] + 0.02, q.p[2]] as V3, w: q.w! + 1 })), { mat: 'sawdust', thick: 0, step: 2 }); k.alt('seats', { from: 'plaza', to: 'stage', weight: 0.3, skill: 0 }, sneak()); }

/** Forgot to kick: slide off the end of the mirror, and go round behind it. After the second one there is just a wider bend. */
export function behindTheGlass(k: TrackKit): void {
  const [x, , z] = KICK1, [u, , v] = KICK2, w = 4.2;
  k.alt('behind', { from: 'kick1', to: 'home', weight: 0.04, skill: 0 }, [n([x + 3, 0, z - 14], 4), n([x + 6.6, 0, z - 5], 3), n([x + 10.4, 0, z + 5], w), n([x + 12.4, 0, z + 17], w), n([x + 13.4, 0, z + 28], w), n([x + 21, 0, z + 36.5], w), n([x + 32, 0, z + 39], w), n([x + 42, 0, z + 41], w)]);
  k.alt('past', { from: 'between', to: 'home', weight: 0.04, skill: 0 }, [n([u - 6, 0, v], 4), n([u + 5, 0, v + 5.4], w), n([u + 13.4, 0, v + 14], w), n([u + 13, 0, v + 24], w), n([u + 7.4, 0, v + 34], w), n([u + 2.4, 0, v + 42], w)]);
}
