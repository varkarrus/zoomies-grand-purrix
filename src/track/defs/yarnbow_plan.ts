// The plan of Yarnbow Road in numbers: where the road goes, how high, how wide, how it leans, and how the seven strands wind around each other.
// Everything is measured in units along the lap from the start line. Heading 0 = +Z = up the map, +X = left on the map; "left" is always the runner's left.
import type { RouteNode, V3 } from '../../core/types.ts';
import { clamp, cos, ease, from, keys, mix, Pen, sin } from './yarnbow_shapes.ts';
import type { Pt, Spot } from './yarnbow_shapes.ts';

export const BAND = 4.5, FAN = 15.75, RING = 52, DRIFT = 15.5, HOOK = 88;
/** Planet with a pole: radius, height of its centre above the road, radius of the run-up, and what follows from them. */
export const POLE_R = 30, POLE_UP = 12, DIP = 16, REACH = 46.5, POLE_TOP = 90 - Math.asin((DIP - POLE_UP) / REACH) / (Math.PI / 180), POLE_L = 2 * REACH * sin(POLE_TOP);
/** The hole a moth has eaten through that planet: how far to the left, height of its middle above the road, radius. */
export const HOLE = { left: 11, up: 2.7, r: 4.6 };

const P = new Pen(164.5, 0, -10);
export const M = {} as Record<'ear1' | 'brow' | 'ear2' | 'cheek' | 'loop' | 'hook' | 'curl' | 'lip' | 'land' | 'ring' | 'ringEnd' | 'pole' | 'chin' | 'cradle' | 'jowl' | 'straight', number>;
P.line(16).arc(170, -22).line(30); M.ear1 = P.s; P.arc(32, 152); M.brow = P.s; // swoop, first ear
P.line(26).arc(80, -50).line(44).arc(80, -50).line(26); M.ear2 = P.s; P.arc(32, 152); M.cheek = P.s; // seven strands, second ear
P.line(3).arc(60, -20).line(3); M.loop = P.s; P.shift(DRIFT).line(8); M.hook = P.s; P.line(HOOK); M.curl = P.s; P.line(20); M.lip = P.s; // loop, corkscrew
P.line(92); M.land = P.s; P.line(24); M.ring = P.s; P.arc(RING, 86); M.ringEnd = P.s; P.line(20); M.pole = P.s; P.line(POLE_L).line(6); // glide, Saturn, pole
M.chin = P.s; P.arc(70, 24); M.cradle = P.s; P.line(170.129); M.jowl = P.s; P.arc(36, 88); M.straight = P.s; P.line(152.601); // cradle, last bend (no wider: at 50 cc even the gentlest drift turns tighter than radius 40), last straight
export const LAP = P.s;
/** The plan at any distance from the start line, also negative ones. */
export const at = (s: number): Spot => P.at(((s % LAP) + LAP) % LAP);

export const SPLIT = M.brow + 6, KNIT = M.ear2 - 6, ROPE = KNIT - SPLIT, J = M.jowl - LAP, Z0 = M.straight - LAP;
/** Low enough at the start line that nobody can glide from there straight to the strands and skip the first ear; then a valley, and a climb out of the bend. */
const hills = keys([[J, 58], [Z0, 60], [-34, 64], [14, 64], [M.ear1 - 6, 28.5], [M.ear1 + 12, 27.5], [M.brow, 38], [SPLIT, 39.5], [KNIT, 49.5], [M.cheek, 57], [M.loop - 8, 58], [M.loop, 58]]);
/** The last straight sways like a ribbon in the wind: two soft swells. At normal speed cats hug them, with a boost they fly off the crests. */
const swell = (s: number): number => (s > -128 && s < -48 ? 1.2 * (1 - cos(((s + 128) / 40) * 360)) : 0);
export const HIGH = (s: number): number => hills(s) + swell(s);
export const WIDE = keys([[J, 8.6], [J + 26, 9.3], [Z0 + 8, 9], [Z0 + 50, 8.5], [14, 8.5], [46, 9.6], [M.ear1 + 8, 9.4], [M.ear1 + 32, 8.6], [SPLIT - 42, 8.6], [SPLIT, FAN], [KNIT, FAN], [KNIT + 62, 10], [M.cheek + 2, 9.4], [M.cheek + 13, 8.8], [M.loop - 2, 7.2], [M.loop, 7.2]]);
export const LEAN = keys([[J + 6, 0], [J + 30, 18], [Z0 - 20, 18], [Z0 + 8, 0], [18, 0], [44, -9], [M.ear1 - 24, 0], [M.ear1 + 22, 27], [M.brow - 34, 24], [M.brow, 0], [M.ear2, 0], [M.ear2 + 30, 24], [M.cheek - 22, 27], [M.cheek + 4, 0]]);
/** Heights that the curves above do not cover. */
export const LOOP_Y = 58, LINK_Y = LOOP_Y + 12, HOOK_UP = 15, LIP_Y = LINK_Y + HOOK_UP + 3.8, SAT_Y = 54, CHIN_Y = 50;

/** Centre of the ringed planet, and the height of its tilted ring: 62 where the cats come down, 50 at the far side. */
export const SAT: V3 = from(P.at(M.ring), SAT_Y, 0, -RING, 0);
const RING0 = P.at(M.ring), RING1 = P.at(M.ringEnd);
export const tilt = ((): ((x: number, z: number) => number) => { const ax = (RING0.x - SAT[0]) / RING, az = (RING0.z - SAT[2]) / RING, bx = (RING1.x - SAT[0]) / RING, bz = (RING1.z - SAT[2]) / RING, d = ax * bz - az * bx, gx = (8 * bz + 4 * az) / d, gz = (-4 * ax - 8 * bx) / d; return (x, z) => SAT_Y + (gx * (x - SAT[0]) + gz * (z - SAT[2])) / RING; })();

/** The main road at a distance of the plan. */
export const lane = (s: number): Pt => { const q = at(s); return { p: [q.x, HIGH(s), q.z], w: WIDE(s), bank: LEAN(s) }; };
export const spot = (s: number, lift = 0, left = 0): V3 => from(at(s), HIGH(s), 0, left, lift);

// ---------------------------------------------------------------------------------------------------------------- the rope
// Between the ears the road comes undone. Green weaves down the middle; yellow, blue and violet wind around it like the strands of a cable; indigo leaps along the outside; red stands on its
// edge along the inside of the bend; orange arches over everything. The curves were relaxed by a small program until no bend was tighter than 38, no slope steeper than
// 0.37 and nothing passed less than 5.4 over anything else: change a number here and you have to check all of that again.
export const RED = 0, ORANGE = 1, YELLOW = 2, GREEN = 3, BLUE = 4, INDIGO = 5, VIOLET = 6;
/** Control values of B-splines: sideways (left positive) and up. The first belongs to u = 32, then one every 16 units. */
const SIDES = [[15.12, 18.35, 21.1, 21.1, 21.1, 21.1, 21.1, 21.06, 20.96, 17.65, 16.17], [9.7, 11, 12, 12.3, 11.9, 11.2, 10.6, 10.2, 10, 10, 10.1], [3.65, 2.5, 2.9, 5.6, 7.8, 9.6, 11, 11.8, 8.8, 7.65, 5.35],
  [-2.2, -2.42, -0.64, 3.13, 2.1, -3.59, -6.85, -6.74, -5.58, -3.36, -0.09], [-8.9, -11.84, -9.63, -3.82, -5.9, -2.43, 2.9, 1.7, 0.85, -5.19, -6.98], [-14.2, -14.6, -14.9, -15.3, -15.7, -15.9, -15.9, -15.6, -15, -13.8, -12.4], [-20.43, -19.82, -15.86, -8.02, 1.89, 16.51, 19.9, 19.24, 7.18, -10.87, -17.32]];
const UPS = [[], [2.7, 6.84, 10.93, 14.93, 16.22, 16, 17.03, 17.59, 14.63, 8.01, 4.9], [5.03, 8.52, 10.46, 7.97, 5.16, 1.31, -2.91, -6.04, -8.65, -6.13, -4.8], [], [-4.91, -7.79, -2.36, 1.92, 7.6, 8.91, 5.09, -0.93, -7.58, -10.03, -5.2], [4.4, 6.6, 7.2, 6.4, 4.6, 2.4, 0.2, -1.8, -3.8, -4.8, -3.6], [-2.6, -2, -7.03, -9.32, -9.02, -7.58, -1.48, 2.14, 5.16, 7.31, 6.55]];
const spline = (C: number[], end: number, u: number): number => { const n = C.length + 3, x = clamp((u / ROPE) * n, 0, n - 1e-6), k = Math.floor(x), t = x - k, c = (i: number): number => C[k + i - 3] ?? end; return (c(0) * (1 - t) ** 3 + c(1) * (3 * t ** 3 - 6 * t * t + 4) + c(2) * (-3 * t ** 3 + 3 * t * t + 3 * t + 1) + c(3) * t ** 3) / 6; };
/** Red: the road ends at `end`, the wall runs from `a` (still on the whole road) to `b`, the strand goes on at `back`, and what is left of the wall is a rim along the second ear until `z`. Yellow is cut between `lip` and `land`. Indigo is only dashes with gaps between them, on the outside, where nothing hangs over it. */
export const WALL = { a: -30, end: 40, b: ROPE - 36, back: ROPE - 54, z: ROPE + 56, side: 24.6 }, CUT = { lip: 84, land: 134 }, GAPS = [[36, 50], [84, 100], [134, 150]];
/** Half-widths. Four strands only open and close; three have curves of their own, because the others wind around them: green is the main way, yellow is wide where cats land, blue in its last bend. Where two of them cross at the same height both are slimmer. */
const WIDTH: Record<number, number> = { [RED]: 3.1, [ORANGE]: 3.5, [INDIGO]: 3.2, [VIOLET]: 2.25 };
const GIRTH: Record<number, (u: number) => number> = {
  [YELLOW]: keys([[24, 2.25], [50, 3.2], [84, 3.2], [134, 5], [150, 5], [157, 4.5], [170, 4.5], [186, 3.5], [196, 2.7], [206, 2.25]]), [GREEN]: keys([[10, 2.25], [24, 2.85], [34, 3.9], [46, 4.3], [58, 4.3], [68, 3.85], [84, 3.85], [94, 4.3], [128, 4.3], [140, 3.7], [150, 3.7], [160, 4.3], [176, 4.3], [190, 3], [204, 2.25]]),
  [BLUE]: keys([[20, 2.25], [42, 3.6], [58, 3.6], [68, 3.3], [82, 3.3], [92, 3.6], [156, 3.6], [167, 4.7], [180, 4.7], [187, 3.4], [194, 2.6], [202, 2.25]]),
};
/** Where strand i is, `u` units after the split: sideways (left positive), up, half-width. */
export function strand(i: number, u: number): { side: number; up: number; w: number } {
  const near = Math.min(u, ROPE - u), open = i === RED ? 0.8 * ease(u / 9) * ease((46 - u) / 18) : 0; // red opens towards its wall: whoever swings wide at the split is caught by it
  return { side: spline(SIDES[i], (3 - i) * BAND, u) + open, up: UPS[i].length ? spline(UPS[i], 0, u) : 0, w: (GIRTH[i]?.(u) ?? mix(2.25, WIDTH[i], ease((near - 24) / 26))) + open };
}
/** The same in the world. Outside the rope: the lane of that colour on the whole road. */
export function strandAt(i: number, u: number, dSide = 0, dUp = 0): V3 { const s = SPLIT + u, t = strand(i, clamp(u, 0, ROPE)), k = u < 0 || u > ROPE ? WIDE(s) / FAN : 1, x = t.side * k + dSide, b = LEAN(s); return from(at(s), HIGH(s), 0, x * cos(b), t.up + dUp + x * sin(b)); }
/** Route from strand i back to the middle of the whole road: slowly, because everybody comes off the strands with a boost. */
export const home = (i: number): RouteNode[] => [4, 14, 25, 36, 47].map((d) => ({ p: strandAt(i, ROPE + d, -(3 - i) * BAND * (WIDE(KNIT + d) / FAN) * ease((d - 8) / 62)), w: 2.4 + d * 0.03 }));
/** Strand i between two distances as a formula, leaning gently into its own bends. */
export const strandLine = (i: number, a: number, b: number): ((u: number) => Pt) => { const n = Math.max(2, Math.ceil((b - a) / 6)), P = lean(Array.from({ length: n + 1 }, (_, j): Pt => ({ p: strandAt(i, mix(a, b, j / n)) }))), B = keys(P.map((p, j) => [mix(a, b, j / n), p.bank ?? 0])); return (u) => ({ p: strandAt(i, u), w: strand(i, clamp(u, 0, ROPE)).w, bank: B(u) }); };
/** The red wall at distance `u`, `d` units in front of it: along the left edge of the strand, also where there is no strand. */
export const wallAt = (u: number, d = 0, up = 0): V3 => { if (u < 0 || u > ROPE) { const x = WIDE(SPLIT + u) + 0.4 - d, b = LEAN(SPLIT + u); return from(at(SPLIT + u), HIGH(SPLIT + u), 0, x * cos(b), x * sin(b) + up); } const r = strand(RED, u); return strandAt(RED, u, Math.min(WALL.side, r.side + r.w + 0.4) - d - r.side, up); };
/** Leans a strand gently into its own bends: never quickly, because a road that twists fast throws cats off. */
export function lean(pts: Pt[], most = 11): Pt[] {
  const n = pts.length, raw = pts.map((_, i) => { if (i === 0 || i === n - 1) return 0; const a = pts[i - 1].p, b = pts[i].p, c = pts[i + 1].p; let d = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.atan2(c[0] - b[0], c[2] - b[2]); d -= Math.round(d / 6.2832) * 6.2832; return clamp((d / Math.hypot(c[0] - b[0], c[2] - b[2])) * 800, -most, most); });
  pts.forEach((p, i) => { let t = 0, v = 0; for (let j = -3; j <= 3; j++) { const k = 4 - Math.abs(j); t += k; v += k * (raw[i + j] ?? 0); } p.bank = (v / t) * ease(Math.min(i, n - 1 - i) / 4); }); return pts;
}

/** Where a good glide goes, as measured with the bots: position `d` units after the lip, `left` of the middle. */
export const flight = (d: number, left = 0): V3 => from(at(M.lip + d), keys([[0, 88.5], [8, 95], [18, 97.6], [28, 96.8], [45, 92.5], [62, 87.6], [80, 82.5], [100, 76], [116, 64]])(d), 0, left, 0);
