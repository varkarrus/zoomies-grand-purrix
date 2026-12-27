// BOXING DAY, part 4: THE TREE. It fell in the night, across the fireplace, and broke in the middle; its trunk is the way up to the shelf. On the last lap a very
// large cat is let down on the other end of the rope, and it goes back to where it was, with everybody who happens to be on it. Then its garland leads up to the top.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { bow, cane, glass, gloss, tinsel } from './catmas_look.ts';
import { C, garland, garlandW, RAD, STEEP, T, trunkR, type Pt } from './catmas_plan.ts';
import { bough, boughs, ENTRY, garlandRoad, rest, rims, spiral, sprays, treats, ways } from './catmas_tree.ts';
import { above, COIL, CRACK, HANG, HOME, LANE_H, LANE_W, lap, leave, PULL, RB, treePose, UNDER_TRUNK } from './catmas_back_plan.ts';

const smooth = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, wrap = (a: number): number => ((((a + 180) % 360) + 360) % 360) - 180;
// all the pieces ask for the same pose in the same instant: work it out once
const P0 = new Vector3(), Q0 = new Quaternion(), P1 = new Vector3(), Q1 = new Quaternion(); let when = NaN, clock = NaN, since = -1;
export function pose(t: number, ctx: MotionContext): number { if (t !== when || ctx.finalT !== clock) { since = treePose(t, ctx, P0, Q0); above(since, P0, Q0, P1, Q1); when = t; clock = ctx.finalT; } return since; }
/** The pose of the thin half. */
export const upper = { p: P1, q: Q1 };
const q = new Quaternion(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), twin = (k: TrackKit, fn: () => void): void => k.group({ scale: [-1, 1, 1] }, fn), local = (P: Pt[]): Pt[] => P.map((e) => ({ p: [e.p[0] - T[0], e.p[1] - T[1], e.p[2] - T[2]], w: e.w }));
/** The ribbon's side of the trunk, as an angle on the garland's scale. */
const RIB = Math.atan2(-RB.x, RB.z) / RAD;

export function tree(k: TrackKit): void {
  const side = new Vector3().crossVectors(new Vector3(0, 1, 0), RB), at = (h: number, x: number, d: number): V3 => { const r = trunkR(h) + 0.5 + d; return [RB.x * r + side.x * x, h, RB.z * r + side.z * x]; }, e = LANE_W;
  const satin = (H: number[], look: boolean): void => { const s = G.shape(); for (let i = 0; i < H.length - 1; i++) { const a = H[i], b = H[i + 1]; G.quad(s, at(a, -e, 0), at(a, e, 0), at(b, e, 0), at(b, -e, 0), [-e, a, e, b]); if (look) { G.quad(s, at(a, e, 0), at(a, e, -1), at(b, e, -1), at(b, e, 0)); G.quad(s, at(a, -e, -1), at(a, -e, 0), at(b, -e, 0), at(b, -e, -1)); } } k.add(s, look ? { mat: 'satin', solid: false, id: 0.8 } : { mat: '', only: 'collision', surf: { type: 'road', foot: 'cloth' } }); };
  // what holds the cats is one thing, what they see another: the lane lets go the moment the tree begins to move, and they are on the garland under it
  k.mover('hold', { motion: (t, p, o, c) => { const s = pose(t, c); p.copy(P0); o.copy(Q0); if (s > PULL.off - PULL.creak) p.y -= 400; }, build: () => { satin([0, 20, 40, LANE_H + 0.5], false); k.cyl(trunkR(0) + 0.45, LANE_H, { mat: '', only: 'collision', r2: trunkR(LANE_H) + 0.45, sides: 12, surf: 'slick' }); } });
  k.mover('stem', { motion: (t, p, _o, c) => { p.set(...T); if (pose(t, c) < PULL.coil) p.y -= 400; }, build: () => k.cyl(trunkR(0), 98, { mat: '', only: 'collision', r2: trunkR(98), sides: 12, surf: 'slick' }) });
  k.mover('trunk', { solid: false, motion: (t, p, o, c) => { pose(t, c); p.copy(P0); o.copy(Q0); }, build: () => {
    k.cyl(trunkR(0), CRACK.h, { mat: 'bark', r2: trunkR(CRACK.h), sides: 14 }); satin([0.2, 20, 40, LANE_H - 0.6], true); for (const x of [-e, e]) k.tube([at(0.2, x, 0.05), at(30, x, 0.05), at(LANE_H - 0.6, x, 0.05)], 0.24, { mat: 'felt', sides: 5, step: 8, id: 0.7 });
    k.cyl(trunkR(0) - 0.7, 0.3, { mat: 'splinter', at: [0, -0.3, 0], sides: 14 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; k.cone(0.7, 2 + (i % 3) * 1.2, { mat: 'splinter', at: [Math.sin(a) * 1.9, CRACK.h - 0.4, Math.cos(a) * 1.9], sides: 4 }); }
    for (const a of [45, 135]) k.box(25.4, 1.7, 2.6, { mat: 'stand', at: [0, -1.4, 0], rot: Math.atan2(RB.x, RB.z) / RAD + a }); k.cyl(4.7, 2.6, { mat: 'stand', at: [0, -0.6, 0], sides: 14, open: true }); // the cross it stood on: now it rests on two of its feet
  } });
  k.mover('crown', { solid: false, motion: (t, p, o, c) => { pose(t, c); p.copy(P1); o.copy(Q1); }, build: () => { k.cyl(trunkR(CRACK.h), 98 - CRACK.h, { mat: 'bark', at: [0, CRACK.h, 0], r2: trunkR(98), sides: 12 }); k.cyl(trunkR(98), 5, { mat: 'needles', at: [0, 98, 0], r2: 0.3, sides: 8 }); k.torus(5.4, 1.4, { mat: 'fringe', at: [0, 95, 0], seg: 18, sides: 6 }); k.torus(1.2, 0.34, { mat: 'gold', at: [0, 103.4, 0], rot: [90, 0, 0], seg: 12, sides: 5 }); for (const [i, who, h, act] of [[0, 'bean', 70, 'sleep'], [1, 'loaf', 80, 'sit']] as [number, string, number, 'sleep' | 'sit'][]) { const r = trunkR(h) + 0.1; k.star(`stowaway${i}`, who, { at: [RB.x * r, h, RB.z * r], rot: [90, RIB + 180, 0], act, watch: false, scale: 2.4 }); } } });

  // the garland that carries the road once the trunk is gone, and always from its crack down to the shelf. Both edges hold, as high as somebody on the trunk needs it
  const under: Pt[] = [...UNDER_TRUNK, ...HANG.slice(1)], F = k.curve(under).frames, edge = (i: number, x: number, y: number): V3 => { const f = F[i]; return [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x]; };
  k.road(under, { mat: 'tinsel', side: 'needles', thick: 0.9 }); const s = G.shape();
  for (let i = 0; i < F.length - 1; i++) for (const w of [-1, 1]) { if (w < 0 ? F[i].pos.z < -95 : F[i].pos.z < -110) continue; const a = w * (F[i].w + 0.1), b = w * (F[i + 1].w + 0.1), P = [edge(i, a, -1), edge(i + 1, b, -1), edge(i + 1, b, 5.4), edge(i, a, 5.4)]; if (w > 0) G.quad(s, P[1], P[0], P[3], P[2]); else G.quad(s, P[0], P[1], P[2], P[3]); }
  k.add(s, { mat: '', only: 'collision', surf: 'slick' }); for (const w of [-1, 1]) { const R = F.flatMap((f, i) => (i % 3 === 0 && !(w < 0 ? f.pos.z < -96 : f.pos.z < -109) ? [edge(i, w * (f.w + 0.6), 0.9)] : [])), e = R[R.length - 1]; tinsel(k, R, 1); k.deco(() => bow(k, [e[0], e[1] + 0.4, e[2]], 2.6, C.red)); }
  green(k); lastLap(k);
}

/** Six dozen boughs. Lying, each is bent to wherever it is in nobody's way; standing, it is where it grew. */
function green(k: TrackKit): void {
  const free = ways((run) => { const L = lap(); run([...L, L[0]]); run([{ p: [-128, 13, -112] }, { p: [-112, 14, -114] }, { p: [-104, 28, -114] }, { p: [60, 28, -114] }], 8); }), lie = [new Vector3(), new Quaternion(), new Vector3(), new Quaternion()] as const; treePose(0, { leaderLap: 1, finalT: -1 }, lie[0], lie[1]); above(-1, lie[0], lie[1], lie[2], lie[3]);
  const grow = new Rng('fir 3'); // of those tried, the tree on which the fewest sprays share a plane
  const tints = ['#ffffff', '#dff5e0', '#c4e8cf', '#f0fff0'] as const;
  boughs().forEach((b, i) => {
    const high = b.h > CRACK.h, S = sprays(b, grow); if (i === 3) return; // this one always folds over itself, and here one sees it from near by
    S.forEach((e, j) => { e.B[1] += (((j * 3) % 5) - 2) * 0.07; }); // twigs side by side must not lie in one plane
    const me = { ...b, a: -b.a }, end = rest(me, S, free, high ? lie[2] : lie[0], high ? lie[3] : lie[1], RIB), lag = (i * 0.37) % 0.9, open = PULL.over - 1.6;
    k.mover(`bough${i}`, { solid: false, motion: (t, p, o, c) => {
      const s = pose(t, c), u = smooth(open + lag, PULL.up + lag, s), jolt = s > PULL.up ? 13 * Math.exp(-(s - PULL.up) * 2.6) * Math.sin((s - PULL.up) * 15 + i) : 0, a = end.a + wrap(me.a - end.a) * u, f = (end.lost ? -86 : end.f) * (1 - u) + Math.sin(t * 1.1 + i * 1.7) * 0.8 * u + jolt;
      const [P, Q] = high ? [P1, Q1] : [P0, Q0]; p.set(0, b.h, 0).applyQuaternion(Q).add(P); o.copy(Q).multiply(q.setFromAxisAngle(Y, -a * RAD)).multiply(q.setFromAxisAngle(X, f * RAD)); if (end.lost && s < open - 1.4) p.y -= 400;
    }, build: () => { bough(k, S, tints[i % 4]); if (b.ball) { const r = 2 + (i % 3) * 0.7, at: V3 = [0, -b.drop - r - 1.4, b.L * 0.97]; k.ball(r, glass([C.red, C.gold, C.blue, C.violet, C.cream][i % 5], { at, seg: 14, solid: false })); k.cyl(0.5, 0.8, gloss(C.gold, { at: [at[0], at[1] + r - 0.1, at[2]], sides: 6, solid: false })); } } });
  });
}

/** What is only there once it stands: a carpet from the lane, the garland once and a third round the tree, and a cable from up there to the finish. */
function lastLap(k: TrackKit): void {
  const road: Pt[] = [...spiral(0, COIL), { p: leave(5), w: 4.1 }, { p: leave(10), w: 4 }, { p: leave(14.6), w: 3.6 }], carpet = [...local(ENTRY), { p: garland(0), w: garlandW(0) }];
  k.mover('coil', { motion: (t, p, _o, c) => { p.set(...T); if (pose(t, c) < PULL.coil) p.y -= 400; }, build: () => twin(k, () => {
    garlandRoad(k, road, false); garlandRoad(k, carpet, false); rims(k, [...local(ENTRY), ...road]);
    for (const w of [-1, 1]) { const at = (d: number, x: number): V3 => { const [px, y, z] = leave(d, 0.7), a = (270 - COIL) * RAD; return [px + Math.cos(a) * w * x, y, z - Math.sin(a) * w * x]; }, P = [at(15.8, 1.75), at(13, 1.85), at(3, 5)]; k.tube(P, 0.65, { mat: '', sides: 7, step: 2, surf: 'slick', only: 'collision' }); cane(k, P, 0.65, 3); }
    for (const a of [14, 110, 200, 300, 400]) k.group({ at: garland(a, 0, 0.06), rot: [-STEEP, 270 - a, 0] }, () => k.boostPad([0, 0, 0], 0, { w: 6 }));
  }) });
  k.mover('carpet', { solid: false, motion: (t, p, _o, c) => { const s = pose(t, c); p.set(...T); p.y -= s < PULL.up - 1 ? 400 : 7 * (1 - smooth(PULL.up - 1, PULL.coil, s)); }, build: () => { twin(k, () => garlandRoad(k, carpet, true, true)); k.deco(() => cane(k, [[-68, 0, 58], [-68, 9, 58]], 0.6, 2.4)); k.sign({ at: [-68, 11.4, 58.8], rot: [0, -40, 0], size: [13, 6.4], text: 'TREE:\nBACK IN SERVICE', font: 'display', fg: C.cream, bg: C.green, border: C.gold, shape: 'round', double: true }); } });
  // it comes down from the ceiling in turns, the lowest first, like something that is being wound on
  const parts: [number, number][] = [[0, 130], [130, 250], [250, 370], [370, COIL]]; parts.forEach(([a, b], i) => k.mover(`turn${i}`, { solid: false, motion: (t, p, o, c) => { const s = pose(t, c), on = PULL.up - 1.7 + i * 0.28, u = smooth(on, on + 1.9, s); p.set(...T); p.y += s < on ? 400 : 100 * (1 - u); o.setFromAxisAngle(Y, (1 - u) * 3.4); }, build: () => twin(k, () => {
    const way = spiral(a ? a - 2 : a, b); if (a) way[0].p[1] -= 0.17 + a / 1e4; /* tucked under the piece before it, like a roof tile */ garlandRoad(k, b === COIL ? [...way, ...road.slice(-3)] : way, true); k.deco(() => treats(k, a, Math.min(b, COIL - 28)));
  }) }));
  k.mover('cable', { solid: false, motion: (t, p, _o, c) => { p.set(0, pose(t, c) < PULL.coil ? -400 : 0, 0); }, build: () => k.rail(HOME, { mat: 'gold', r: 0.3, sides: 6 }) });
}
