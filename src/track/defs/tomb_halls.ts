// TOMB OF BASTET, going down and north: the sand slide, the Hall of Blades, the Pillared Hall. (x = 0, left = west = +x)
import { Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { CARN, CREAM, GOLD, LAPIS, TURQ, paint, sunbeam, torch } from './tomb_look.ts';
import { ballAt } from './tomb_curse.ts';
import * as P from './tomb_plan.ts';

const { F, BLADES, HALL } = P;
export const FLOOR = 0.22; // one outline for the flagstones of all rooms: they overlap in the doorways
export const LEDGE = F + 5.6, CAP = F + 10; // height of the ledge in the Hall of Blades, and of the cut-off columns

export interface Hole { at: number; w: number; y?: number; h: number; frame?: string; frameW?: number }
/** Four walls round [x0..x1] x [z0..z1]; the holes give their centre in world coordinates (x for the north and south walls, z for the others). */
export function walls(k: TrackKit, [x0, x1]: [number, number], [z0, z1]: [number, number], y: number, h: number, mat: string, o: { n?: Hole[]; s?: Hole[]; e?: Hole[]; w?: Hole[]; skip?: string; tint?: number; t?: Partial<Record<'n' | 's' | 'e' | 'w', number>> } = {}): void { // t: thickness, where two rooms share the space between them
  const t = 3, T = (n: 'n' | 's' | 'e' | 'w') => o.t?.[n] ?? t, side = (name: 'n' | 's' | 'e' | 'w', a: [number, number], b: [number, number], from: number, dir: number) => { if (!o.skip?.includes(name)) k.wall(a, b, { mat, t: T(name), h, y, tint: o.tint, id: 0.5, openings: (o[name] ?? []).map((q) => ({ ...q, at: (q.at - from) * dir })) }); };
  side('n', [x0 - T('e'), z1 + T('n') / 2], [x1 + T('w'), z1 + T('n') / 2], x0 - T('e'), 1); side('s', [x0 - T('e'), z0 - T('s') / 2], [x1 + T('w'), z0 - T('s') / 2], x0 - T('e'), 1); side('e', [x0 - T('e') / 2, z0], [x0 - T('e') / 2, z1], z0, 1); side('w', [x1 + T('w') / 2, z0], [x1 + T('w') / 2, z1], z0, 1);
}
/** A painted band along a wall, slightly proud of it: from a to b at height y. */
export function band(k: TrackKit, a: [number, number], b: [number, number], y: number, h: number, mat: string, tint?: string): void { k.deco(() => k.wall(a, b, { mat, tint, t: 0.35, h, y, id: 0.7 })); }

// ------------------------------------------------------------------------------------------------ the slide

/** For the Backside: `bed` lays another floor of the same cross-section, `open` = where the right-hand wall is missing, `left` = over how many units the left bank flattens out at the bottom. */
export function slide(k: TrackKit, o: { bed?: (profile: (f: { s: number }) => [number, number][]) => Road; open?: (s: number) => boolean; left?: number } = {}): Road {
  const L = 173, LEFT = o.left ?? 5; // the left side stays up longer: it is the outside of the last bend, and whoever is thrown out there rides up instead of running into the wall
  // the pipe grows out of the flat road at the door and flattens out again on the right at the bottom, where the hall begins
  const trough = (f: { s: number }): [number, number][] => { const a = P.smooth((f.s - 2) / 26), b = P.smooth((L - f.s) / 24), c = P.smooth((L - f.s) / LEFT); const up = (x: number, y: number, s: number): [number, number] => [x, y * a * s]; return [up(-12, 6.4, c), up(-11.2, 3.8, c), up(-9.4, 1.6, c), up(-7, 0.4, c), up(-5.4, 0.1, c), [-4, 0], [-2, 0], [0, 0], [2, 0], [4, 0], up(5.4, 0.1, b), up(7, 0.4, b), up(9.4, 1.6, b), up(11.2, 3.8, b), up(12, 6.4, b)]; };
  const pipe = o.bed ? o.bed(trough) : k.sweep(P.slidePts(), trough, { mat: 'slide', surf: { type: 'road', foot: 'sand' } });
  // vault over it, painted inside; it ducks under the sphinx's hips and the foot of the pyramid
  const low = (s: number): number => 1 - 0.33 * P.smooth((s - 14) / 22) * (1 - P.smooth((s - 74) / 24));
  const shell = (f: { s: number }): [number, number][] => { const a = P.smooth((f.s - 2) / 26), y = 6.4 * a * P.smooth((L - f.s) / 24) - 0.3, z = 6.4 * a * P.smooth((L - f.s) / LEFT) - 0.3, l = low(f.s); return [[12, y], [12.6, 9.5 * l], [10.6, 13.4 * l], [6, 16 * l], [0, 17 * l], [-6, 16 * l], [-10.6, 13.4 * l], [-12.6, 9.5 * l], [-12, z]]; };
  // two walls whose painted cats stand on their feet, and the night sky between them
  k.sweep(P.slidePts(), (f) => { const q = shell(f).slice(0, 4); return o.open?.(f.s) ? q.map((_, i): [number, number] => [q[3][0] + i * 0.03, q[3][1] - i * 0.02]) : q; }, { mat: 'vaultWall', surf: 'slick', step: 3, uvRot: 90 }); k.sweep(P.slidePts(), (f) => shell(f).slice(3, 6), { mat: 'heaven', surf: 'slick', step: 3 }); k.sweep(P.slidePts(), (f) => shell(f).slice(5), { mat: 'vaultWall', surf: 'slick', step: 3, uvRot: 270 });
  // gilded ribs, one every 18 units: they make the speed readable
  const ribs = k.curve(P.slidePts(), { step: 1 }).frames; k.deco(() => {
    for (let s = 14; s < L - 6; s += 18) { if (o.open?.(s)) continue; const f = ribs[Math.round((s / L) * (ribs.length - 1))]; const at = (r: number, u: number): V3 => [f.pos.x + f.right.x * r + f.up.x * u, f.pos.y + f.right.y * r + f.up.y * u, f.pos.z + f.right.z * r + f.up.z * u]; const l = low(s); k.tube([at(11.9, 6), at(12.2, 9.5 * l), at(10.2, 13.2 * l), at(5.8, 15.6 * l), at(0, 16.5 * l), at(-5.8, 15.6 * l), at(-10.2, 13.2 * l), at(-12.2, 9.5 * l), at(-11.9, 6)], 0.5, { mat: 'gold', sides: 6, step: 3 }); }
  });
  for (const [i, s] of [26, 74, 122, 160].entries()) { if (!(i & 1) && o.open?.(s)) continue; const f = ribs[Math.round((s / L) * (ribs.length - 1))], q = i & 1 ? 1 : -1; torch(k, [f.pos.x + f.right.x * 11.6 * q, f.pos.y + 9.4 * low(s), f.pos.z + f.right.z * 11.6 * q], (Math.atan2(-f.right.x * q, -f.right.z * q) * 180) / Math.PI, { r: 21, i: 1.25 }); }
  return pipe;
}

// ------------------------------------------------------------------------------------------------ the Hall of Blades

export const AXES = [250, 266, 282, 298], AXX = -2, PIVOT = F + 24, ARM = 19.5; // z of the axes; they hang over the middle of the road, and their blades just clear the floor
const PERIOD = 3.3, SWING = 0.36; // each axe follows the one before like a wave that runs along with you at 30 units per second: whoever finds the gap at the first may keep the line
/** `back`: the wave runs the other way, for those who do, and as fast as the class: at 30 for everybody the axes hit one in eight at 50 and at 200 cc. And no ball of yarn ever gets here. `east`: holes in that wall. */
export function bladeHall(k: TrackKit, o: { back?: boolean; east?: Hole[] } = {}): void {
  const [z0, z1] = BLADES, w = 12.4, h = 27, clear = o.back ? 0.1 : 0; // from the other side one sees the ends of the ceiling and the tapestry: they may not lie in the wall's own plane
  k.box(w * 2 + 3, 2, z1 - z0 + 5.9, { mat: 'floor', at: [0, F - 2.1, (z0 + z1) / 2 + 3.05], world: true, id: FLOOR }); /* not before the sand ends: it dips on the right */ k.box(16, 0.12, z1 - z0 + 4, { mat: 'hallway', at: [-2, F - 0.02, (z0 + z1) / 2 + 2], world: true }); for (const x of [-10.3, 6.3]) k.box(0.6, 0.16, z1 - z0 + 4, { ...paint(GOLD, [x, F - 0.02, (z0 + z1) / 2 + 2]), mat: 'gold' });
  walls(k, [-w, w], [z0 - 1, z1], F, h, 'reliefRed', { skip: 's', t: { n: 1.4 }, n: [{ at: 0.2, w: 25, h: 19 }], e: o.east });
  k.wall([-w - 3, z0 - 2.5], [w + 3, z0 - 2.5], { mat: 'relief', t: 3, h: h - 19, y: F + 19 }); k.box(w * 2 + 6, 2, z1 - z0 + 8 - clear, { mat: 'dark', at: [0, F + h, (z0 + z1 - clear) / 2] });
  // the way up on the left: a ramp for whoever comes off the slide high on that side, then nothing but the tapestry
  k.wedge(6, LEDGE - F, 19, { mat: 'hallway', at: [9.4, F, z0 + 19.5] });
  k.box(0.5, 14, 70 - clear, { mat: 'tapestry', at: [w - 0.1, F + 4, z0 + 49 - clear / 2], uvRot: 90 }); k.deco(() => { k.tube([[w - 0.6, F + 18.3, z0 + 13], [w - 0.6, F + 18.3, z0 + 84.5]], 0.4, { mat: 'gold', sides: 7 }); });
  // what hangs there, and the grooves it has cut: they show from afar where not to be
  k.deco(() => { for (const z of AXES) k.box(17, 0.1, 0.8, paint('#3a2c4c', [AXX, F + 0.1, z])); k.box(2.4, 0.08, 0.7, paint('#3a2c4c', [7.7, F + 2.93, AXES[0]], { rot: [-16.4, 0, 0] })); });
  for (const [i, z] of AXES.entries()) axe(k, z, o.back ? AXES.length - 1 - i : i, o.back); k.deco(() => { for (const z of AXES) { k.box(w * 2, 2.2, 3.4, { mat: 'wood', at: [0, F + h - 2.4, z] }); k.cyl(1, 3.6, { mat: 'bronze', at: [AXX, PIVOT, z - 1.8], rot: [90, 0, 0], sides: 12 }); } });
  for (const z of [z0 + 12, z0 + 44, z0 + 76]) torch(k, [-w + 0.2, F + 9.5, z], 90, { r: 23, i: 1.35 });
}

/** The wave, until the first ball of yarn knocks axe `i` into the wall at time `hit` of the last lap. */
const angle = (i: number, hit: number, t: number, finalT: number, pace = 1): number => { const u = finalT - hit, wave = (s: number): number => SWING * Math.sin((s / PERIOD + i * (1 - 0.16 / pace)) * Math.PI * 2); return u <= 0 ? wave(t) : P.mix(wave(t - u), -0.56 - 0.12 * Math.exp(-u * 2.2) * Math.cos(u * 26), P.smooth(u / 0.16)); };

/** A bronze axe on a long arm, swinging across the hall. Its head is a cat's face, and the blade is the grin. */
function axe(k: TrackKit, z: number, i: number, safe = false): void {
  const z3 = new Vector3(0, 0, 1), hit = safe ? 1e9 : ballAt(173 + (z - BLADES[0])) /* the ball needs this long to get here */, now = (t: number, c: MotionContext): number => angle(i, hit, t, c.finalT, safe ? c.pace : 1);
  k.mover(`axeShade${i}`, { solid: false, motion: (t, p, q, c) => { p.set(AXX + 20.8 * Math.sin(now(t, c)), F + 0.22, z); q.identity(); }, build: () => { k.cyl(4.8, 0.03, { mat: 'shade', at: [0, 0, 0], scale: [1, 1, 0.3], sides: 22 }); } });
  k.mover(`axe${i}`, {
    motion: (t, p, q, c) => { p.set(AXX, PIVOT, z); q.setFromAxisAngle(z3, now(t, c)); },
    solid: false, hazard: { kind: 'spin', radius: 2.7, offset: [0, -20.8, 0] },
    build: () => {
      k.cyl(0.55, ARM - 2, { mat: 'wood', at: [0, -ARM + 2, 0], sides: 8 }); for (const y of [-3, -8, -13]) k.cyl(0.75, 0.9, { mat: 'gold', at: [0, y, 0], sides: 8 });
      const edge: [number, number][] = []; for (let j = 0; j <= 12; j++) { const a = (-62 + (124 * j) / 12) * (Math.PI / 180); edge.push([Math.sin(a) * 6.2, -Math.cos(a) * 6.2 + 2.2]); } for (let j = 12; j >= 0; j--) { const a = (-48 + (96 * j) / 12) * (Math.PI / 180); edge.push([Math.sin(a) * 3.4, -Math.cos(a) * 3.4 + 2.6]); }
      k.extrude(edge, 0.5, { mat: 'blade', at: [0, -ARM, 0] });
      k.extrude([[-2.75, 4.3], [-1.2, 2.9], [1.2, 2.9], [2.75, 4.3], [2.85, 0.9], [2.2, -0.9], [0.9, -1.9], [-0.9, -1.9], [-2.2, -0.9], [-2.85, 0.9]], 1, { mat: 'bronze', at: [0, -ARM, 0] });
      for (const e of [-1, 1]) {
        k.ball(0.8, { mat: 'eye', at: [1.28 * e, -ARM + 0.95, 0], scale: [1, 1, 0.86], seg: 16 }); k.box(0.24, 1.16, 1.5, paint('#1c1430', [1.28 * e, -ARM + 0.37, 0]));
        for (const j of [-1, 1]) k.box(2.9, 0.16, 1.16, { mat: 'gold', at: [2.7 * e, -ARM - 0.7 + 0.36 * j, 0], rot: [0, 0, 9 * j * e] });
      }
      k.extrude([[-0.5, 0], [0.5, 0], [0, -0.55]], 1.24, paint('#1c1430', [0, -ARM - 0.05, 0]));
      const rim = Array.from({ length: 13 }, (_, j): V3 => { const a = (-62 + (124 * j) / 12) * (Math.PI / 180); return [Math.sin(a) * 6.15, -Math.cos(a) * 6.15 + 2.2 - ARM, 0]; }); k.tube(rim, 0.36, { mat: 'edge', sides: 4 });
    },
  });
}

// ------------------------------------------------------------------------------------------------ the Pillared Hall

/** Tall columns the road weaves between, and the cut-off ones to leap along. [x, z, radius] */
export const TALL: [number, number, number][] = [[-3.6, 343, 3.8], [5.2, 396, 3.8], [-22, 330, 3.2], [-22, 352, 3.2], [-25, 374, 3.2], [-26.5, 397, 3.2], [-26, 418, 3.2], [28, 338, 2.6], [28, 364, 2.6], [28, 391, 2.6], [-10.2, 366.2, 2.6]];
export const CUT: [number, number, number, number][] = [[16.2, 333.5, CAP - 3, 8], [18, 404, CAP - 1.6, 6.8], [12.9, 325, CAP - 3.8, 3.8]]; // lotus columns nobody finished: x, z, height and radius of the top. (The first catches cats that leave the tapestry at 60 units per second, the little one in front of it those that come with 25)
export const BEAM = { x: 18.4, z0: 351, z1: 387, y: CAP - 2.8, w: 2.9 }; // and between them an architrave that came down

export function pillarHall(k: TrackKit, o: { east?: Hole[] } = {}): Road {
  const [z0, z1] = HALL, X: [number, number] = [-31, 31], h = 30;
  k.box(65, 2, z1 - z0 + 4, { mat: 'floor', at: [0, F - 2.1, (z0 + z1) / 2], world: true, id: FLOOR });
  const way = k.road(P.hallPts(), { mat: 'hallway', thick: 0.1, step: 2 }); for (const s of [-1, 1]) k.sweep(P.hallPts().map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.04, q.p[2]] as V3 })), (f) => (s > 0 ? [[f.w - 0.1, 0], [f.w + 0.5, 0]] : [[-f.w - 0.5, 0], [-f.w + 0.1, 0]]), { mat: 'gold', step: 2 });
  walls(k, X, [z0, z1], F, h, 'tombWall', { e: o.east, s: [{ at: 0.2, w: 25, h: 19 }], skip: 'n', t: { s: 2.6, e: 1.4 } }); k.box(66.4, 2, z1 - z0 + 6, { mat: 'reliefBlue', at: [0, F + h, (z0 + z1) / 2], world: true });
  for (const x of [-31, 31]) band(k, [x - Math.sign(x) * 0.2, z0], [x - Math.sign(x) * 0.2, z1], F, 2.6, 'plain', LAPIS);
  for (const [x, z, r] of TALL) column(k, x, z, r, h); for (const [x, z, y, q] of CUT) stump(k, x, z, y, q); architrave(k);
  for (const [x, z, o] of [[30.8, 351, -90], [30.8, 404, -90], [-30.8, 341, 90], [-30.8, 386, 90]] as const) torch(k, [x, F + 13, z], o, { r: 27, i: 1.4 });
  sunbeam(k, 5, 377, F, h, 3.8); // a hole in the roof; the light misses the beam that lies on the columns
  return way;
}

/** Painted column with an open lotus on top. */
function column(k: TrackKit, x: number, z: number, r: number, h: number): void {
  k.cyl(r + 1.1, 0.9, { ...paint(CREAM, [x, F, z]), sides: 20 }); k.cyl(r, h - 6.5, { mat: 'column', at: [x, F + 0.9, z], r2: r * 0.86, sides: 18, open: true });
  k.deco(() => { for (const [y, c] of [[2.4, CARN], [3.4, GOLD], [h - 9.6, LAPIS], [h - 8.6, GOLD], [h - 7.6, CARN]] as const) k.cyl(r * 1.04, 0.8, { ...paint(c, [x, F + y, z]), sides: 18 }); k.lathe([[r * 0.86, 0], [r * 1.05, 1.6], [r * 1.5, 3.6], [r * 2.1, 5.1], [r * 2.15, 5.6]], { mat: 'lotus', at: [x, F + h - 6.4, z], sides: 20 }); k.box(r * 2.9, 1.2, r * 2.9, paint(GOLD, [x, F + h - 1, z])); });
}
/** A column somebody never finished: the flat lotus on top is just wide enough. */
function stump(k: TrackKit, x: number, z: number, top: number, r: number): void {
  const near = z < 340, t = near ? r * 0.26 : r * 0.43; if (!near) { k.cyl(t + 1.1, 0.9, { ...paint(CREAM, [x, F, z]), sides: 20 }); k.cyl(t, top - F - 3, { mat: 'column', at: [x, F - 0.1, z], sides: 18, open: true }); }
  else { const q = r > 5 ? [6.6, 0.6] : [4, -5]; k.tube([[x + q[0], F - 0.3, z + q[1]], [x + q[0] * 0.85, F + 1.4, z + q[1] * 0.78], [x + q[0] * 0.3, top - 4, z + q[1] * 0.24], [x, top - 3.1, z]], (u) => t * (1.12 - 0.22 * u), { mat: 'lotus', sides: r > 5 ? 14 : 10, step: 0.8 }); } // the two behind the door lean out of the corner: shafts would stand at the edge of the road
  k.lathe([[t, 0], [t + 0.3, 0.8], [r * 0.72, 2], [r - 0.1, 3], [r, 3.2]], { mat: 'lotus', at: [x, top - 3.2, z], sides: 24 });
  k.cyl(r, 0.3, { ...paint(TURQ, [x, top - 0.3, z]), sides: 26 }); k.cyl(r - 0.8, 0.12, { mat: 'hallway', at: [x, top - 0.05, z], sides: 26 });
}
/** Two broken columns and the stone beam that came down on them. */
function architrave(k: TrackKit): void {
  const { x, z0, z1, y, w } = BEAM;
  for (const z of [z0 + 10, z1 - 8]) { k.cyl(3.9, 0.9, { ...paint(CREAM, [x, F, z]), sides: 20 }); k.cyl(2.8, y - F - 3.2, { mat: 'column', at: [x, F + 0.9, z], sides: 18, open: true }); k.box(w * 2 - 0.1, 0.9, 6.6, { ...paint(GOLD, [x, y - 2.4, z]) }); } // no wider than the beam: a ledge here would lead into it
  k.box(w * 2, 1.6, z1 - z0, { mat: 'relief', top: 'hallway', at: [x, y - 1.6, (z0 + z1) / 2] }); for (const s of [-1, 1]) k.box(0.35, 0.5, z1 - z0 + 0.1, { ...paint(GOLD, [x + s * w, y - 0.45, (z0 + z1) / 2]) });
}
