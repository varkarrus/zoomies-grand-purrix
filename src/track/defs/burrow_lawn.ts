// BACKYARD BURROW, above ground: Backyard Bolt's lawn with holes in it, the dig (closed off for everybody but the dog), and the last hundred metres home.
import { Euler } from 'three';
import { clamp01, lerp } from '../../core/math.ts';
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { curve, shape, sweep, vert } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CHUTE, CUT, HOME, MOLE, MOLE_CUT, PATIO_X, SHAFT } from './burrow_plan.ts';
import { mouth } from './burrow_rock.ts';
import { EDGE, GROUND, HEDGE_Z, LENGTH, RAMP, ground, off, way } from './garden_plan.ts';

/** The two patches of lawn that have been dug over. */
const PIT = { x0: -44, x1: 8, z0: -6, z1: 46 }, HILL = { x0: -28, x1: -4, z0: 46, z1: 66 };
const inside = (B: typeof PIT, x: number, z: number): boolean => x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1;
/** Two valleys, with the two ways down at the bottom of them. */
const bottom = (x: number, z: number): number => { const deep = (L: typeof CHUTE, wall: number): number => { const q = L.near(x, z); return q.y - 0.35 + Math.max(0, q.d - q.w - 0.9) * wall; }; return Math.min(deep(CHUTE, 1.25), z > 40 ? deep(MOLE, 1.4) : 99); };
/** Depth of the dig: down to the road at the bottom, up its sides, and a low bank of loose earth all round. */
function dug(x: number, z: number): number {
  const y = bottom(x, z), g = ground(x, z);
  const bank = y < g + 1.1 ? y : g + Math.max(0, 1.1 - (y - g - 1.1) * 0.22), edge = x >= HILL.x0 && z > PIT.z1 ? Math.min(HILL.x1 - x, HILL.z1 - z) : Math.min(z - PIT.z0, x >= HILL.x0 && x <= HILL.x1 ? Math.max(PIT.z1 - z, HILL.x1 - x) : PIT.z1 - z); return lerp(g, bank, clamp01(edge / 3)); // level with the lawn where the lawn begins
}

/** Where the moles' hall still reaches up through the lawn: no turf there, or whoever leaps in would be standing on it. Their heap lies over it. */
const hollow = (x: number, z: number): boolean => { if (x > HILL.x0 || x < -56) return false; const q = MOLE.near(x, z); return q.d < 10 && q.y > -9.6; };
/** `rim`: the low bank round the geyser's hole. The Backside runs in there and brings a rounder one. */
export function turf(k: TrackKit, rim = true): void {
  const G = GROUND, R = 4, T = 20, hole = (x: number, z: number): boolean => inside(PIT, x, z) || inside(HILL, x, z) || hollow(x, z) || Math.hypot(x - SHAFT.x, z - SHAFT.z) < (rim ? 21 : 27.6);
  for (const [z0, z1, mat] of [[G.z0, HEDGE_Z, 'lawn'], [HEDGE_Z, G.z1, 'plot']] as const) {
    const s = shape(), V = (x: number, z: number): number => { const e = 2, a = ground(x - e, z) - ground(x + e, z), b = ground(x, z - e) - ground(x, z + e), l = Math.hypot(a, 2 * e, b); return vert(s, x, ground(x, z), z, a / l, (2 * e) / l, b / l, x, z); };
    const cell = (x: number, z: number, w: number, d: number): void => { if (hole(x + w / 2, z + d / 2)) return; const [a, b, c, e] = [V(x, z), V(x + w, z), V(x + w, z + d), V(x, z + d)]; s.i.push(a, e, c, a, c, b); };
    // where a whole square of it is flat, two triangles do
    for (let x = G.x0; x < G.x1; x += T) for (let z: number = z0; z < z1; z += T) {
      const X = Math.min(x + T, G.x1), Z = Math.min(z + T, z1), h = ground(x, z); let level = true; for (let i = x; i <= X; i += R) for (let j = z; j <= Z; j += R) if (Math.abs(ground(i, j) - h) > 0.004 || hole(i + 1, j + 1) || hole(i - 1, j - 1)) level = false;
      if (level) cell(x, z, X - x, Z - z); else for (let i = x; i < X; i += R) for (let j = z; j < Z; j += R) cell(i, j, Math.min(R, X - i), Math.min(R, Z - j));
    }
    k.add(s, { mat, world: true });
  }
  for (const B of [PIT, HILL]) k.terrain(B.x0, B.z0, B.x1, B.z1, 2, dug, { mat: 'earth', surf: 'rough' });
  k.deco(() => { for (const B of [PIT, HILL]) k.terrain(B.x0 - 2, B.z0 - 2, B.x1 + 2, B.z1 + 2, 2, (x, z) => Math.min(ground(x, z), bottom(x, z)) - 0.45, { mat: 'earth' }); }); // more earth below: where the two valleys and the lawn meet at a corner there are cracks
  if (rim) k.lathe([[SHAFT.r + 12, -0.3], [SHAFT.r + 5, 0.7], [SHAFT.r + 2, 1.3], [SHAFT.r + 0.4, 0.4], [SHAFT.r, -4]], { mat: 'earth', at: [SHAFT.x, 0, SHAFT.z], sides: 40, surf: 'rough' });
  mouth(k, CHUTE, CUT, { mat: 'earth', w: 12, h: 13, out: 11, below: 2 }); mouth(k, MOLE, MOLE_CUT, { mat: 'earth', w: 10.4, h: 10, out: 6, below: 1 });
}

/** What the dog has thrown behind him: it lies over the way into the hill and stops whoever would fly on over the lawn. */
export function heaps(k: TrackKit): void {
  k.ball(1, { mat: 'earth', at: [-50, -3, 22], scale: [10, 14, 25], part: 0.5, seg: 22, surf: 'rough' }); k.ball(1, { mat: 'earth', at: [-45, -1, 58], scale: [15, 11, 15], part: 0.5, seg: 22, surf: 'rough' });
}

/** The dig is fenced in with whatever the neighbours' builders had to spare: nobody walks from here to anywhere but down. */
export const FENCE: [number, number][] = [[8.6, 45], [5, 62], [-8, 71], [-30, 73], [-50, 66], [-57, 48], [-58, 22], [-56, -8], [-45, -36], [-12, -42], [6.5, -30], [7, -2]];
export function fence(k: TrackKit): void {
  for (let i = 0; i + 1 < FENCE.length; i++) { const [a, b] = [FENCE[i], FENCE[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), yaw = (Math.atan2(dx, dz) * 180) / Math.PI, n = Math.max(1, Math.round(l / 11));
    k.blocker(1.4, 60, l + 1.2, { at: [(a[0] + b[0]) / 2, -4, (a[1] + b[1]) / 2], rot: yaw });
    for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; k.group({ at: [a[0] + dx * u, ground(a[0] + dx * u, a[1] + dz * u), a[1] + dz * u], rot: yaw + 90 }, () => k.deco(() => { const w = l / n - 0.9; k.box(w, 1.5, 0.35, { mat: 'barrier', at: [0, 2.6, 0] }); k.box(w, 1, 0.3, { mat: 'barrier', at: [0, 1, 0] }); for (const s of [-1, 1]) { k.box(0.4, 4.6, 0.5, { mat: 'wood', at: [s * (w / 2 - 0.7), 0, 0] }); k.box(0.5, 0.35, 3, { mat: 'wood', at: [s * (w / 2 - 0.7), 0, 0] }); } })); }
  }
}

/** Backyard Bolt's own last bend and ramp, and grass on either side as far as anybody has a reason to go. */
export function homeward(k: TrackKit, from = HOME - 4): void {
  const lay = (a: number, b: number, mat: string, thick: number): void => {
    const P = way(a, b); k.road(P, { mat, thick, side: 'brick', step: 2, id: 0.37 }); const F = curve(P, { step: 2 }), h = 0.26, w = 0.75;
    for (const q of [-1, 1]) { const line = (r: [number, number][]) => sweep(F, (f) => { const l = r.map(([x, y]): [number, number] => [q * (f.w + x), y]); return q > 0 ? l : l.reverse(); }, { smooth: false }); k.add(line([[-0.02, -0.1], [0, h], [w, h], [w, h - 0.3]]), { mat: 'brick', surf: 'road' }); k.add(line([[w - 0.05, h - 0.03], [w + 1, h - 0.24], [w + 2.6, -1.1]]), { mat: 'lawn' }); }
  };
  lay(from, RAMP[0], 'gravel', 1.4); lay(RAMP[0], RAMP[1] + 3.4, 'ramp', 5);
  // beyond it: only to look at. Whoever sets a paw there is fetched
  const s = shape(), R = 8, near = (x: number, z: number): boolean => { let d = Math.hypot(x - SHAFT.x, z - SHAFT.z) - 10; for (const p of HOMELINE) d = Math.min(d, Math.hypot(x - p[0], z - p[2])); return d < 30; };
  for (let x = GROUND.x0; x < GROUND.x1; x += R) for (let z = GROUND.z0; z < GROUND.z1; z += R) { const X = x + R / 2, Z = z + R / 2; if (near(X, Z) || (X > PATIO_X - 6 && X < 116 && Z < 48) || pen(X, Z) || Math.abs(X) > 200) continue; const y = Math.max(ground(x, z), ground(x + R, z), ground(x, z + R), ground(x + R, z + R)) + 0.12, i = vert(s, x, y, z, 0, 1, 0, 0, 0); vert(s, x, y, z + R, 0, 1, 0, 0, 1); vert(s, x + R, y, z + R, 0, 1, 0, 1, 1); vert(s, x + R, y, z, 0, 1, 0, 1, 0); s.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  k.add(s, { mat: '', world: true, only: 'collision', surf: 'kill' });
}
const HOMELINE: V3[] = way(HOME, LENGTH, 8).map((q) => q.p);
function pen(x: number, z: number): boolean { let odd = false; for (let i = 0, j = FENCE.length - 1; i < FENCE.length; j = i++) { const [a, b] = [FENCE[i], FENCE[j]]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd || Math.hypot(x + 27, z - 16) < 54; }

/** Where the patio ends the road itself says jump. */
export function lip(k: TrackKit): void { k.road([0, 0.35, 0.7, 1].map((t) => { const s = EDGE - 11 + 12 * t; return { p: off(s, 0, 0.05 + 1.3 * t * t + (s > EDGE ? 5 : 0)), w: 6.5 }; }), { mat: 'lip', side: 'sleeper', thick: 0.8 }); }

/** Home over the grass, from where the geyser has put everybody down. */
export const homeNodes = (from: number): RouteNode[] => way(from, LENGTH - 6, 11).map((q) => ({ p: q.p, w: q.w - 1 }));

/**
 * Backyard Bolt's garden as it stands, but for what does not go with holes: the meadow that runs through under all of it, and what the bed sheet over the patio says about the dog.
 * The kit's own calls are swapped while the borrowed code runs, because that code belongs to the other track.
 */
export function borrowed(k: TrackKit, fn: () => void): void {
  const { box, mover } = k; k.box = function (this: TrackKit, ...a) { return a[0] > 1000 ? this : box.apply(this, a); }; k.mover = function (this: TrackKit, name, o) { return name.startsWith('bed sheet:') ? -1 : mover.call(this, name, o); };
  try { fn(); } finally { k.box = box; k.mover = mover; }
}
/** The meadow round about, with the garden left out. */
export function meadow(k: TrackKit): void {
  const { x0, x1, z0, z1 } = GROUND, S = 760, y = -2.6; k.deco(() => { for (const [a, b, c, d] of [[-S, S, z0 - S + 100, z0], [-S, S, z1, z1 + S - 100], [-S, x0, z0, z1], [x1, S, z0, z1]]) k.box(b - a, 1, d - c, { mat: 'meadow', at: [(a + b) / 2, y, (c + d) / 2], world: true }); });
}
/** Somebody has hung a bed sheet over the patio, on account of the dog. Down here it has something else to say, on every lap. */
export function bedSheet(k: TrackKit): void {
  const x = 35.2, y = 27.3, z = 14.6, E = new Euler(), swing = (t: number): number => 0.06 + 0.05 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 2.1);
  const say = (name: string, up: (c: MotionContext) => boolean, lines: [string, number, number, Hex][]): void => { k.mover(`sheet says ${name}`, { solid: false, motion: (t, p, q, c) => { p.set(x, up(c) ? y : -400, z); q.setFromEuler(E.set(swing(t), Math.PI / 2, 0, 'YXZ')); }, build: () => { for (const [text, at, h, fg] of lines) k.sign({ at: [0, at, 0.42], size: [15.6, h], text, fg, font: 'brush' }); } }); };
  say('one', (c) => c.finalT < 0 && c.leaderLap < 2, [['HE HAS SMELT', -3, 2.9, '#4a3048'], ['SOMETHING', -6.8, 3.6, '#e8574a']]); say('two', (c) => c.finalT < 0 && c.leaderLap >= 2, [['STILL AT IT.', -3.2, 3.4, '#3f8fd0'], ['DINNER IS COLD', -6.9, 2.5, '#4a3048']]); say('three', (c) => c.finalT >= 0, [['TINY? TINY!!', -4.6, 5.2, '#e8574a']]);
}
