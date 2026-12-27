// Good Mourning, part 5: Lord Nosfuratu, up far too late. For two laps he hunts whoever is in front: three times a lap he comes down behind them, always on the shady side of the road, and if he gets them he lifts them
// up, sets them down again and is sorry. Where the sun falls into the house he cannot go. On the last lap he is in a hurry himself: he runs beside the leader under the lid of his casket, he holds the doors open,
// and beside the finishing line the staff have his bed ready.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, RouteData, V3 } from '../../core/types.ts';
import { clamp, mod } from '../../core/math.ts';
import { basis } from '../../sim/cat.ts';
import { roadAt } from '../../sim/route.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { ghost } from './manors_folk.ts';
import { DOOR, easel } from './manors_hall.ts';
import { CREAM, CRIMSON, GOLD, WINE, gloss, matte } from './manors_look.ts';
import { BALL, CRYPT, YARD } from './manors_plan.ts';
import { LIFT } from './manors_crypt.ts';
import type { P2 } from './manors_things.ts';

const RAD = Math.PI / 180, Y = new Vector3(0, 1, 0), LID: P2[] = [[-2.6, -7.4], [2.6, -7.4], [4, 2.6], [2.5, 7.4], [-2.5, 7.4], [-4, 2.6]];

/** Where he hunts: from a point on the road to another, and on which side (+ = the right). The sunbeams lie on the other one. */
interface Hunt { from: V3; to: V3; side: number }
export const HUNTS: Hunt[] = [
  { from: [-32, CRYPT, -108], to: [-92, CRYPT, -108], side: -3.4 },
  { from: [107, 19.5, 60], to: [107, 19.5, 108], side: 3.1 },
  { from: YARD.at('bank'), to: [0, 0, 44], side: -3.4 },
];
/** How far behind them he appears, and how long he stands there afterwards and waves. */
const LEAD = 34, STAY = 75;

/** The roads as they were laid. In Mirror mode the engine turns their samples round and then turns whatever moves on them once more, so here they are turned back: the way into the crypt goes west. */
function unmirrored(k: TrackKit): RouteData[] {
  if (k.roads[0].samples.reduce((low, q) => (q.pos.y < low.pos.y ? q : low)).pos.x < 0) return k.roads; const back = (v: Vector3): Vector3 => new Vector3(-v.x, v.y, v.z);
  return k.roads.map((r) => ({ ...r, samples: r.samples.map((q) => ({ ...q, pos: back(q.pos), tan: back(q.tan), up: back(q.up) })) }));
}

/** Distances along the lap are only known once the road is laid. */
function spans(R: RouteData[]): { a: number; b: number; side: number }[] {
  const m = R[0], near = (p: V3): number => { let d = Infinity, s = 0; for (const q of m.samples) { const e = (q.pos.x - p[0]) ** 2 + (q.pos.y - p[1]) ** 2 + (q.pos.z - p[2]) ** 2; if (e < d) { d = e; s = q.s; } } return s; };
  return HUNTS.map((h) => ({ a: near(h.from), b: near(h.to), side: h.side }));
}

/** The lid of his casket, which makes an excellent parasol. */
export function lid(k: TrackKit, at: V3, rot: V3): void {
  k.group({ at, rot }, () => k.deco(() => { k.extrude(LID, 0.5, matte('#9a2348', undefined, { rot: [90, 0, 0] })); k.extrude(LID.map(([a, b]): P2 => [a * 1.05, b * 1.03]), 0.24, gloss(GOLD, [0, -0.2, 0], { rot: [90, 0, 0] })); k.extrude(LID.map(([a, b]): P2 => [a * 0.7, b * 0.78]), 0.3, matte(WINE, [0, 0.36, 0], { rot: [90, 0, 0] })); }));
}

export function lord(k: TrackKit): void {
  let S: ReturnType<typeof spans> | null = null, laid: RouteData[] | null = null; const roads = (): RouteData[] => (laid ??= unmirrored(k)); const last = (c: MotionContext): boolean => c.finalT >= 0;
  F.chaser(k, 'quarry', { who: 'leader', lead: 0, speed: 999, build: () => {} }); // nobody sees it: it says how far the leader is
  const where = (c: MotionContext): { u: number; len: number; side: number; a: number } | null => { if (!k.roads.length) return null; S ??= spans(roads()); const L = k.roads[0].length, s = mod(c.chase?.quarry ?? 0, L); for (const h of S) { const len = h.b - h.a, u = s - h.a; if (u > 0 && u < len + STAY) return { u, len, side: h.side, a: ((c.chase?.quarry ?? 0) - s) + h.a }; } return null; };
  const stands = (c: MotionContext): boolean => { const w = where(c); return !!w && w.u > w.len; }, bed = (c: MotionContext): number => (k.roads.length ? 3 * k.roads[0].length - (c.chase?.quarry ?? 0) : 999);
  const a = new Vector3(), side = new Vector3();
  const beside = (t: number, p: Vector3, q: Quaternion, c: MotionContext): void => {
    p.set(0, -9000, 0); q.identity(); if (!k.roads.length || t < 0) return; const R = roads(), step = R[0].spacing; let s = 0, off = 0, up = 0;
    if (last(c)) { if (bed(c) < 26) return; s = (c.chase?.quarry ?? 0) + 3; off = 5.4 * F.ease(0.2, 1.6, c.finalT); up = 14 * (1 - F.ease(0, 1.2, c.finalT)); }
    else { const w = where(c); if (!w) return; const lag = LEAD * (1 - F.ease(0, w.len * 0.5, w.u)); s = w.a + Math.min(w.u, w.len) - lag; off = w.side; up = 16 * (1 - F.ease(0, w.len * 0.3, w.u)) + 40 * F.ease(w.len + STAY * 0.7, w.len + STAY, w.u); }
    const u = mod(s / step, 1), x = roadAt(R, s - u * step, c), y = roadAt(R, s + (1 - u) * step, c); p.copy(x.pos); if (x.pos.distanceToSquared(y.pos) < 40) p.lerp(y.pos, u);
    a.copy(roadAt(R, s - 5, c).tan).add(x.tan).add(roadAt(R, s + 5, c).tan); if (a.lengthSq() < 0.1) a.copy(x.tan); a.normalize(); basis(a, x.up, q); p.addScaledVector(side.crossVectors(a, x.up).normalize(), off).addScaledVector(x.up, up + 0.25 * Math.sin(t * 2.4));
  };
  k.mover('host', { solid: false, avoid: 2.6, motion: beside,
    carry: { seat: [0, 6.9, -0.8], hold: 1.1, radius: 2.5, offset: [0, 1.2, 1.4], when: (_t, c) => { const w = where(c); return !last(c) && !!w && w.u > w.len * 0.42 && w.u < w.len * 0.8; } },
    build: () => { k.star('host', 'nosfuratu', { at: [0, 0.5, 0], scale: 0.92, act: (_t, c) => (last(c) ? 'run' : stands(c) ? 'tiphat' : 'swoop'), when: (_t, c) => last(c) || !!where(c) }); } });
  // what he has with him, when he has it: something to say, and on the last lap the lid
  const along = (name: string, when: (c: MotionContext) => boolean, build: () => void): void => { k.mover(name, { solid: false, motion: (t, p, q, c) => { if (when(c)) beside(t, p, q, c); else { p.set(0, -9000, 0); q.identity(); } }, build }); }, say = (text: string): void => { k.sign({ at: [0, 10.4, -0.4], rot: 180, size: [6.4, 1.7], text, fg: CRIMSON, bg: CREAM, font: 'hand' }); };
  along('sorry', stands, () => say('AFTER YOU')); along('late', (c) => last(c) && c.finalT < 9, () => say('NO TIME. SORRY.')); along('lid', last, () => lid(k, [0, 7.9, -0.4], [-8, 0, 0]));
  counting(k); doors(k); bedtime(k, bed);
}

/** Before the race he stands on the road in front of everybody and is fair about it: he counts to three, which is what one hears anyway. At GO he sweeps down to the crypt ahead of them, over the wall and out of sight. */
function counting(k: TrackKit): void {
  const here = (t: number, c: MotionContext): boolean => t < 2.6 && c.leaderLap === 1 && c.finalT < 0;
  k.mover('counting', { solid: false, motion: (t, p, q, c) => { const u = F.ease(0.15, 2.6, t); if (here(t, c)) p.set(0, 0.2 + 0.15 * Math.sin(t * 2.4) + 46 * u * (1 - u) - 14 * u, -25 - 104 * u); else p.set(0, -9000, 0); q.setFromAxisAngle(Y, Math.PI * F.ease(0, 0.6, t)); },
    build: () => { k.star('counting', 'nosfuratu', { at: [0, 0, 0], scale: 0.92, act: (t) => (t < 0 ? 'talk' : 'swoop'), when: here }); } });
  k.mover('three', { solid: false, motion: (t, p, q, c) => { p.set(0, t < 0 && here(t, c) ? 0.2 : -9000, -25); q.identity(); }, build: () => { k.sign({ at: [0, 10.6, 0], size: [9.4, 2.1], text: 'I SHALL COUNT TO THREE', fg: CRIMSON, bg: CREAM, font: 'hand' }); } });
}

/** A ghost can be in several places: he is also at each of the two doors that were shut until now. */
function doors(k: TrackKit): void {
  const at = (name: string, p: V3, yaw: number): void => { k.mover(name, { solid: false, motion: (_t, o, q, c) => { o.set(p[0], c.finalT >= 0.4 ? p[1] : -400, p[2]); q.setFromAxisAngle(Y, yaw * RAD); }, build: () => { k.star(name, 'nosfuratu', { at: [0, 0, 0], scale: 0.8, act: 'bow' }); k.sign({ at: [0, 9.6, 0], size: [5.4, 1.6], text: 'AFTER YOU', fg: CRIMSON, bg: CREAM, font: 'hand' }); } }); };
  at('footman', [46.5, BALL, DOOR.z - 9.4], 62); at('liftboy', [LIFT.x + 8.6, CRYPT, -95.4], 120);
}

/** The staff have carried his bed out to the line. He makes it by a whisker, and the lid falls shut behind him. */
function bedtime(k: TrackKit, bed: (c: MotionContext) => number): void {
  const at: V3 = [-13.6, 0, -13], q0 = new Quaternion().setFromAxisAngle(Y, 38 * RAD);
  k.mover('bed', { solid: false, motion: (t, p, q, c) => { const u = F.ease(0, 6, c.finalT); p.set(at[0], (c.finalT < 0 ? -400 : at[1] - 16 * (1 - u)) + (u < 1 ? 0 : 0.12 * Math.sin(t * 2)), at[2]); q.copy(q0); }, build: () => k.group({ rot: [-14, 0, 0] }, () => { k.deco(() => {
    const O = LID.map(([x, y]): P2 => [x, y + 7.6]), I = O.map(([x, y]): P2 => [x * 0.86, (y - 7.6) * 0.92 + 7.6]); k.extrude(O, 3, matte(WINE, [0, 0.4, 0], { holes: [I] })); k.extrude(O, 0.5, matte('#6a1030', [0, 0.4, -1.4])); k.extrude(I, 0.3, matte('#ff5a7a', [0, 0.4, -1])); k.extrude(O.map(([x, y]): P2 => [x * 1.05, (y - 7.6) * 1.03 + 7.6]), 0.4, gloss(GOLD, [0, 0.4, 1.4], { holes: [I.map(([x, y]): P2 => [x * 0.97, (y - 7.6) * 0.985 + 7.6])] })); k.ball(1.9, matte(CREAM, [0, 12.6, -0.4], { seg: 12, scale: [1.1, 0.7, 0.5] })); });
    for (const s of [-1, 1]) ghost(k, [s * 5.4, 0.4, 0.4], { rot: s * -20, scale: 1.5, hat: s > 0 ? 'top' : 'maid', arms: 'hug', mood: 'smile' });
    k.sign({ at: [0, 17.4, 1], size: [9, 2], text: 'QUICKLY, MY LORD', fg: '#3a2410', bg: CREAM, font: 'hand' }); }) });
  k.mover('reserved', { solid: false, motion: (_t, p, q, c) => { p.set(at[0] + 1.6, c.finalT < 0 ? 0 : -400, at[2]); q.setFromAxisAngle(Y, 24 * RAD); }, build: () => easel(k, [0, 0, 0], 'RESERVED.\nN.', 0, 6) });
  // open like a cupboard until he is in it
  k.mover('bedlid', { solid: false, motion: (t, p, q, c) => { const out = F.ease(0, 6, c.finalT) >= 1, shut = clamp((24 - bed(c)) / 14, 0, 1); p.set(at[0] + (1 - shut) * -5.4, out ? at[1] + 0.4 + 0.12 * Math.sin(t * 2) : -400, at[2] + 1.6 + (1 - shut) * 4.2); q.setFromAxisAngle(Y, (38 + 105 * (1 - shut)) * RAD); }, build: () => { lid(k, [0, 7.6, 0.6], [90, 0, 0]); k.sign({ at: [0, 9.4, 1.4], size: [4.6, 3.4], text: 'GOOD NIGHT.\nN.', fg: '#ffd98a', font: 'serif' }); } });
}
