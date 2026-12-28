// FEEDING TIME, everything that is new to drive on: the pier, the net, three bones, the slide.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { jelly } from './aquarium_jelly.ts';
import { C, bone, flat, shine } from './aquarium_look.ts';
import { RIM, WATER, lift } from './aquarium_plan.ts';
import type { Pt } from './aquarium_plan.ts';
import { BONES, BUCKETS, FLUME_A, FLUME_B, HOLD, LANTERNS, LEDGE, LINE_ENDS, NET, OUT, PIER, POOL, POST, TIP, WHEELS, bucketAt } from './aquarium_back_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);

/** Rim at 0: the cat sits on the fish. */
function bucket(k: TrackKit, i: number): void {
  const c = [C.coral, C.gold, C.aqua][i % 3]; k.cyl(1.7, 2.7, { ...shine(c, [0, -2.4, 0]), r2: 2.2, sides: 18 }); k.torus(2.2, 0.16, { ...shine(C.cream, [0, 0.3, 0]), seg: 22, sides: 6 });
  const top: V3 = [0, 9.8, 0]; for (const q of [-1, 1]) k.tube([[q * 2.2, 0.3, 0], [q * 1.9, 4.6, 0], top], 0.09, { ...flat(C.steel), sides: 4, step: 1.6 });
  for (const [x, z, a] of [[-1.1, -0.9, -16], [1, -1, 14], [0.2, 1.3, 5]] as V3[]) k.group({ at: [x, 0.3, z], rot: [z * 12, 0, -a] }, () => { k.ball(0.42, { ...shine('#9fb9cc', [0, 0.1, 0], { scale: [0.6, 2, 1] }), seg: 7, solid: false }); k.cone(0.62, 0.7, { ...shine('#7f9db4', [0, 1.55, 0], { rot: [180, 0, 0], scale: [0.35, 1, 1] }), sides: 5, solid: false }); });
}

export function pier(k: TrackKit): void {
  k.road(PIER.pts, { mat: 'plank', thick: 0.9, curb: 'flat', curbH: 0.3, curbW: 0.4 });
  // piles, wherever the boardwalk does not run underneath
  const c = k.curve(PIER.pts); for (let s = 22; s < c.length - 8; s += 8.5) { const f = c.at(s), [x, y, z] = [f.pos.x, f.pos.y, f.pos.z]; for (const q of [-4.6, 4.6]) { const X = x + f.right.x * q, Z = z + f.right.z * q; if (Math.abs(Math.hypot(X - POOL[0], Z - POOL[2]) - 38) < 9.4 || (X < POOL[0] && Math.abs(Z - POOL[2]) > 28)) continue; k.cyl(0.55, y + 1.2, { ...flat(C.woodDark, [X, -2, Z]), sides: 8 }); k.cyl(0.62, 0.5, { ...flat(C.white, [X, 1.1, Z]), sides: 8, solid: false }); } }
}

export function net(k: TrackKit): void {
  const a = -NET.tilt * RAD, at = (x: number, z: number, up = 0): V3 => [NET.at[0] + x, NET.at[1] - Math.sin(a) * z + up, NET.at[2] + Math.cos(a) * z], w = NET.w / 2, l = NET.l / 2;
  // one sheet: the chute still leans into its bend where the net begins, more than a step below it on the inside, so it hangs down to the ice in front and on both sides, and wherever one comes from, it throws. Harder down there, or a slow cat would fall short
  const sheet = (more: number, ...P: V3[]): void => { k.quad(P[0], P[1], P[2], P[3] ?? P[2], { mat: 'net', surf: { type: 'bounce', power: NET.power + more, foot: 'cloth' } }); }, T = 0.2, D = T - 2.1, L = -l - 3.2, W = w + 1.9, E = T - 1.2;
  sheet(0, at(w, -l, T), at(-w, -l, T), at(-w, l, T), at(w, l, T)); sheet(3, at(-w, -l, T), at(w, -l, T), at(w, L, D), at(-w, L, D)); for (const q of [-1, 1]) { sheet(3, at(q * w, l, T), at(q * w, -l, T), at(q * W, -l, E), at(q * W, l, E)); sheet(3, at(q * w, -l, T), at(q * w, L, D), at(q * W, L, D), at(q * W, -l, E)); }
  k.tube([at(-w, -l, 0.1), at(w, -l, 0.1), at(w, l, 0.1), at(-w, l, 0.1)], 0.2, { ...flat(C.red), closed: true, straight: true, sides: 6, solid: false }); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) k.ball(0.62, { ...flat(i % 2 ? C.gold : C.coral, at(q * (w + 0.1), -l + 1.4 + (i * (NET.l - 2.8)) / 5, 0.2)), seg: 9, solid: false });
}

/** Under the net, the whale and the bones, high above the start: whoever falls off up there is caught in the air and put back where the fall began. From below nobody notices anything. */
export function catcher(k: TrackKit): void {
  const y = 12, sheet = (w: number, z0: number, z1: number): void => { k.quad([-w, y, z1], [w, y, z1], [w, y, z0], [-w, y, z0], { mat: '', only: 'collision', surf: { type: 'kill', oneWay: true } }); };
  sheet(18, -64.2, 22); sheet(12.6, 22, 64);
}

export function bones(k: TrackKit): void {
  k.road(BONES, { mat: 'bone', thick: 1.2, step: 1, only: 'collision' }); k.road(BONES, bone());
  const c = k.curve(BONES); for (let i = 0; i < 6; i++) { const f = c.at(1.6 + i * 3.4), o = f.w + 0.15; for (const q of [-1, 1]) for (const e of [-0.62, 0.62]) k.ball(0.95, bone([f.pos.x + f.right.x * q * o + f.tan.x * e, f.pos.y - 0.5 + f.tan.y * e, f.pos.z + f.tan.z * e], { seg: 9, solid: false })); }
  for (const q of [-1, 1]) for (const [z, y] of [[6, 25.4], [17, 29.8]]) k.tube([[q * 4.2, y, z], [q * 10.5, 62, z]], 0.12, { ...flat(C.steel), sides: 4, straight: true, step: 40, solid: false });
}

export function slide(k: TrackKit): void {
  // in front of the tunnel the inner side is low: there the lanterns let one off, also those who come in a little short
  const U = (f: { w: number; pos: Vector3 }): P2[] => { const w = f.w, l = f.pos.y < 0 ? Math.max(0.15, Math.min(1, (f.pos.z - 250) / 16)) : 1; return [[-w - 1.7, 4.6], [-w - 1.2, 2.2], [-w, 0.6], [-w + 2.2, 0], [w - 2.2, 0], [w, 0.6 * l], [w + 1.2, 2.2 * l], [w + 1.7, 4.6 * l]]; };
  k.road(LEDGE, { mat: 'deck', thick: 1.4 });
  for (const P of [FLUME_A, FLUME_B]) { k.sweep(P, U, { mat: 'flume', step: 1.5 }); k.sweep(lift(P, 0), (f) => U(f).map(([x, y]): P2 => [x + Math.sign(x) * 0.5, y - (Math.abs(x) > f.w ? 0.1 : 0.9)]).reverse(), { mat: 'flumeSide', step: 2 }); }
  for (const P of [FLUME_A, FLUME_B]) { const c = k.curve(P); for (let s = 9; s < c.length - 4; s += 15) { const f = c.at(s); if (f.pos.y > -5) k.cyl(0.9, f.pos.y + 11, { ...flat('#5b46a8', [f.pos.x, -12, f.pos.z]), sides: 10 }); } }
}

/** The staff's scratching post: 34 straight up, for whoever fell off the whale and would like to be back there. */
export function post(k: TrackKit): void {
  const P = POST; k.box(P.w, RIM - 0.06, 1.6, { mat: 'post', at: [P.x, 0, P.z + 0.8] }); k.box(P.w + 0.8, RIM - 2, P.d - 1.6, { mat: 'plush', at: [P.x, 0, P.z + 1.6 + (P.d - 1.6) / 2] });
  k.ball(3.2, { mat: 'plush', at: [P.x - P.w / 2 - 2.6, 2.9, P.z - 0.6], seg: 18 }); // a ball of wool on the one side, Meg on the other: nobody runs past it
  k.wall([-12.8, 36], [-13.2, 63.4], { mat: 'slick', tint: '#1f7f8a', h: 3.2, t: 0.8 }); k.sign({ at: [-13.5, 1.8, 50], rot: -90.8, size: [14, 1.6], text: 'NOT THAT WAY. SHE IS STILL HUNGRY', fg: C.cream }); // on the other side the queue is kept out, or somebody in a hurry runs down Meg's throat once more
  k.wall([P.x - P.w / 2 - 0.4, P.z + 11], [-13.4, 87.4], { mat: 'slick', tint: C.coral, h: 4.4, t: 0.7, y: RIM - 0.1 }); // up there it goes to the left, also for those who are in a hurry
  k.sign({ at: [P.x + 0.4, RIM + 2.6, P.z + 15.6], rot: 143.4, size: [12, 2.6], text: '<<  TERRACE', fg: C.cream });
  k.box(-12 - (P.x - P.w / 2), 1.6, P.d, { mat: 'deckDark', at: [(-12 + P.x - P.w / 2) / 2, RIM - 1.62, P.z + P.d / 2 + 0.02] });
}

/** Feeding time comes by cable. Whoever stands in the way of a bucket is a herring. */
export function feedingLine(k: TrackKit): void {
  for (let i = 0; i < BUCKETS; i++) k.mover(`bucket${i}`, {
    solid: false, motion: (t, p, q) => { const b = bucketAt(t, i); p.set(...b.at); q.setFromAxisAngle(UP, b.yaw * RAD); },
    carry: { seat: [0, 0.4, 0], hold: HOLD, radius: 6.2, offset: [0, -1, 1.5], when: (t) => bucketAt(t, i).still },
    build: () => bucket(k, i),
  });
  // Straight after a tumble no bucket takes anybody for a moment. A broom along the edge of the deck keeps those cats dry until the next one comes; the buckets brush through it.
  k.box(24, 3.4, 0.6, { mat: 'slick', only: 'collision', at: [1, RIM - 0.1, 114.5] }); k.box(24, 0.4, 0.8, { ...flat(C.wood, [1, RIM - 0.08, 114.5]), solid: false }); for (let i = 0; i < 41; i++) k.box(0.34, 2.5, 0.3, { ...flat(i % 6 < 3 ? C.coral : C.cream, [-10.7 + i * 0.588, RIM + 0.25, 114.5 + 0.12 * Math.sin(i * 2.3)], { rot: [6 * Math.sin(i * 1.9), 0, 5 * Math.sin(i * 3.1)] }), solid: false });
  const Y = 46, side = (s: number): V3[] => [LINE_ENDS.from, LINE_ENDS.to].map((p): V3 => [p[0] - LINE_ENDS.out[2] * s * 2 * LINE_ENDS.turn, Y + 0.4, p[2] + LINE_ENDS.out[0] * s * 2 * LINE_ENDS.turn]);
  for (const s of [0, 1]) k.tube(side(s), 0.12, { ...flat(C.ink), sides: 4, straight: true, step: 200, solid: false });
  WHEELS.forEach((w, i) => { const foot = i ? WATER - 3 : RIM - 0.1; k.cyl(0.75, Y + 1.6 - foot, { ...flat(C.white, [w[0], foot, w[2]]), sides: 10 }); for (const y of [2, 5, 8]) k.cyl(0.8, 1.1, { ...flat(C.red, [w[0], RIM + y, w[2]]), sides: 10, solid: false }); k.torus(LINE_ENDS.turn, 0.32, { ...flat(C.red, [w[0], Y + 0.4, w[2]]), seg: 26, sides: 6, solid: false }); for (const a of [0, 60, 120]) k.box(LINE_ENDS.turn * 2, 0.3, 0.3, { ...flat(C.red, [w[0], Y + 0.25, w[2]], { rot: a }), solid: false }); k.cone(1.1, 1.2, { ...flat(C.gold, [w[0], Y + 1.6, w[2]]), sides: 10, solid: false }); });
}

/** Three lanterns down the middle of the jellyfish hall. This morning they threw one up; now a tap is enough. */
export function lanterns(k: TrackKit): void {
  LANTERNS.forEach(({ at: p, R, v }, i) => k.mover(`jelly${i}`, { motion: (t, pos, q) => { pos.set(p[0], p[1] + 0.35 * Math.sin(t * 1.6 + i * 2), p[2]); q.setFromAxisAngle(UP, t * 0.1); }, build: () => jelly(k, i % 2 ? 'jellyViolet' : 'jellyPink', R, { bounce: v, arms: 9, face: 'awake' }) }));
}

export function tipOfTheCliff(k: TrackKit): void {
  k.road(TIP.map((p) => ({ p, w: 3.3 })), { mat: 'snow', thick: 2.2, side: 'snowSide' });
  // the staff door stands beside the blunt end of the ice chute: a bank of snow keeps the two apart, and the door gets a wider step
  for (const e of [[52.4, -106.9], [53.6, -110.9]] as [number, number][]) k.wall([57.4, -110.5], e, { mat: 'slick', tint: C.white, h: 5.4, t: 1.2, y: 2.4 });
  k.road([{ p: [108, 2.94, -109.3], w: 0.9 }, { p: [90, 3.12, -109.3], w: 0.9 }, { p: [72, 3.32, -109.3], w: 0.9 }, { p: [67, 3.42, -109], w: 3 }, { p: [59, 3.28, -106], w: 3 }, { p: [50, 2.5, -103.4], w: 2.6 }], { mat: 'snow', thick: 2.6, side: 'snowSide' });
  // and the crevice between the chute and the penguins' cliff is snowed up: a cat that comes over the lip lands on something
  const c = k.curve(OUT.chute), rim: Pt[] = []; for (let l = 0; l < c.length; l += 4) { const f = c.at(l), side = Math.sign(f.right.x * (22 - f.pos.x) + f.right.z * (-90 - f.pos.z)), d = side * (f.w + 3.7); if (f.pos.x < 30 && f.pos.z < -80) rim.push({ p: [f.pos.x + f.right.x * d, f.pos.y + f.right.y * d + 4.1, f.pos.z + f.right.z * d], w: 1.3, bank: 0 }); }
  k.road(rim, { mat: 'snow', thick: 2, side: 'snowSide' });
}
