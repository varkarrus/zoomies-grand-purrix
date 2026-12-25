// Every hand-drawn sprite of the effects system, drawn once at start-up into a distance-field atlas.
// The key order is the sprite number; numbered frames (flame1..4, bolt1..3, jet1..3, zap1..3) must stay next to each other.
import * as THREE from 'three';
import { Rng } from '../../core/rng.ts';
import { arcPts, blob, brush, CELL, circle, curve, flare, join, lens, moved, Pen, poly, tail } from './paint.ts';
import type { Pt } from './paint.ts';
import { LETTERS } from './letters.ts';

type Lobe = readonly [x: number, y: number, r: number];

/**
 * Cartoon smoke: a heap of round lobes lit from above. `rim` runs clockwise around the outline; `folds` names the lobes whose
 * edge carries on into the cloud after the notch with their neighbour, the way one draws a cloud with a pen.
 */
function cloud(p: Pen, core: Lobe, rim: readonly Lobe[], folds: readonly number[], light = 0.86): void {
  const lobes = [core, ...rim], all = join(...lobes.map(([x, y, r]) => circle(x, y, r)));
  p.body(all).shade(all);
  p.unshade(join(...lobes.map(([x, y, r]) => circle(x - r * 0.14 - 1.5, y - r * 0.26 - 3, r * light))));
  for (const i of folds) {
    const [ax, ay, ar] = rim[i], [bx, by, br] = rim[(i + 1) % rim.length], dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); if (d >= ar + br) continue;
    const m = (d * d + ar * ar - br * br) / (2 * d), h = Math.sqrt(Math.max(0, ar * ar - m * m)), nx = dy / d, ny = -dx / d; // the outer crossing lies to the left of a clockwise walk
    const from = (Math.atan2(ay + (dy / d) * m + ny * h - ay, ax + (dx / d) * m + nx * h - ax) * 180) / Math.PI;
    p.line(brush(arcPts(ax, ay, ar, ar, from, from + 74), tail(3.9, 0.6)));
  }
}

const starPts = (n: number, outer: number, inner: number, rot = -90, jitter = 0, seed = 1): Pt[] => {
  const rnd = new Rng(seed), out: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n + (jitter ? rnd.range(-1, 1) * jitter * 40 / n : 0)) * Math.PI) / 180;
    const r = (i % 2 ? inner : outer) * (1 + (jitter ? rnd.range(-1, 1) * jitter * (i % 2 ? 0.4 : 1) : 0));
    out.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return out;
};

/** A leaf around a vertical axis: `half(t)` is the half width from stalk (t = 0) to tip (t = 1). */
function leaf(p: Pen, half: (t: number) => number, teeth: number, bite: number, y0: number, y1: number, veins: number): void {
  const L: Pt[] = [], R: Pt[] = [], n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = half(t) + (i % 2 ? bite : -bite * 0.4) * Math.sin(Math.PI * t), y = y0 + (y1 - y0) * t;
    L.push([-w, y - (i % 2 ? bite * 0.6 : 0)]); R.push([w, y - (i % 2 ? bite * 0.6 : 0)]);
  }
  const body = poly([...L, ...R.reverse()]);
  p.body(body, 3).body(brush([[0, y0 + 13], [1, y0 - 4]], 5));
  p.shade(poly([[0, y0 + 14], [64, y0 + 14], [64, y1 - 14], [0, y1 - 14]]));
  p.line(brush([[0, y0 + 10], [0, y1 + 9]], tail(4.6, 0.5)));
  for (let i = 1; i <= veins; i++) {
    const t = i / (veins + 1.3), y = y0 + (y1 - y0) * t, w = half(t) * 0.72;
    p.line(brush([[0, y], [w, y - w * 0.55]], tail(3.2))).line(brush([[0, y], [-w, y - w * 0.55]], tail(3.2)));
  }
}

/** One frame of hand-drawn fire: an outer tongue and a hot heart that lick from side to side. */
function flame(p: Pen, lean: number, tip: number, side: number): void {
  const k = lean;
  p.body(blob([[0, 47], [-21, 39], [-28, 18], [-19 + k * 3, -3], [-15 + k * 6, -20 - side * 5], [-7 + k * 9, -13], [k * 15, -36 - tip], [9 + k * 10, -16], [17 + k * 5, -8 - side * 6], [22, 6], [28, 21], [20, 39]], 0.95));
  if (side > 0) p.body(blob([[-25 + k * 8, -24], [-20 + k * 9, -36], [-17 + k * 8, -25], [-20 + k * 8, -19]]));
  else p.body(blob([[21 + k * 8, -20], [24 + k * 10, -33], [28 + k * 8, -21], [24 + k * 8, -15]]));
  p.accent(blob([[0, 45], [-13, 38], [-16, 23], [-8 + k * 3, 6], [k * 9, -12 - tip * 0.5], [9 + k * 4, 6], [15, 24], [12, 38]], 0.95));
}

/** One frame of a jet: narrow where it leaves the paws, then a belly, then torn into three tongues. Drawn squat, because it is stretched to more than twice its width. */
function jet(p: Pen, left: Pt, mid: Pt, right: Pt): void {
  p.body(blob([[0, 47], [-10, 42], [-19, 27], [-26, 9], [-28, -6], left, [-15, -9], [-9, -17], mid, [7, -19], [14, -7], right, [28, -3], [25, 12], [18, 29], [10, 42]], 0.9));
  p.accent(blob([[0, 42], [-7, 33], [-13, 15], [-12, 1], [-5 + mid[0] * 0.5, -8], [mid[0] * 0.8, mid[1] * 0.6], [5 + mid[0] * 0.5, -8], [12, 3], [12, 17], [7, 33]], 0.95));
}

function bolt(p: Pen, pts: readonly Pt[], fork: readonly Pt[]): void {
  const zig = (line: readonly Pt[], w: number): Path2D => {
    // Straight-edged ribbon whose width jumps at every corner: reads as electricity, not as a worm.
    const L: Pt[] = [], R: Pt[] = [], n = line.length;
    line.forEach((q, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const h = (i === 0 || i === n - 1 ? 0.6 : (i % 2 ? 1 : 0.72) * (1 - (0.55 * i) / n)) * w * 0.5, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
      L.push([q[0] + nx * h, q[1] + ny * h]); R.push([q[0] - nx * h, q[1] - ny * h]);
    });
    return poly([...L, ...R.reverse()]);
  };
  p.body(join(zig(pts, 21), zig(fork, 11)));
  p.accent(zig(pts, 9));
}

const text = (p: Pen, x0: number, y: number, w: number, slope: number) => p.line(brush([[x0, y], [x0 + w, y + w * slope]], 3));

const ART = {
  // ---- smoke, dust, steam
  puffA: (p: Pen) => cloud(p, [0, 2, 30], [[-3, -23, 20], [19, -18, 16], [31, 1, 14], [24, 20, 15], [4, 27, 17], [-18, 22, 14], [-32, 8, 13], [-23, -11, 16]], [0, 2, 3, 5, 6]),
  puffB: (p: Pen) => cloud(p, [0, 3, 28], [[6, -22, 22], [28, -5, 15], [28, 14, 11], [12, 23, 18], [-11, 26, 14], [-29, 14, 16], [-23, -10, 19]], [0, 2, 4, 5]),
  puffC: (p: Pen) => cloud(p, [14, 1, 22], [[8, -17, 18], [28, -11, 15], [34, 6, 12], [20, 17, 15], [-1, 17, 14], [-22, 13, 11], [-39, 12, 6.5], [-24, 4, 10], [-10, -5, 14]], [0, 2, 3, 8]),
  puffD: (p: Pen) => cloud(p, [0, 2, 25], [[-5, -18, 21], [19, -10, 17], [26, 10, 12], [9, 21, 17], [-15, 20, 14], [-26, 4, 15]], [0, 2, 4]),
  curl: (p: Pen) => {
    cloud(p, [0, 1, 30], [[-13, -20, 19], [16, -18, 18], [26, 8, 16], [5, 25, 18], [-24, 14, 16]], []);
    p.line(brush(Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * 9.6 + 0.9, r = 20 * (1 - t * 0.86); return [Math.cos(a) * r + 2, Math.sin(a) * r * 0.92 + 1] as const; }), lens(5, 0.45), false));
  },
  wisp: (p: Pen) => {
    p.body(brush(curve([[-7, 47], [7, 32], [-9, 11], [9, -9], [-3, -26], [-16, -28], [-17, -17], [-9, -15]]), (t) => 14 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)), 0.75)));
  },
  swirl: (p: Pen) => {
    p.body(brush(Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = t * 11 - 1.2, r = 45 * Math.pow(1 - t, 0.9) + 3; return [Math.cos(a) * r, Math.sin(a) * r] as const; }), (t) => 11 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.9)), 0.6)));
  },

  // ---- water
  drop: (p: Pen) => {
    const d = blob([[0, -46], [7, -24], [20, 2], [24, 21], [15, 40], [0, 46], [-15, 40], [-24, 21], [-20, 2], [-7, -24]], 0.9);
    p.body(d).crescent(d, -7, -6).accent(blob([[-13, 12], [-9, -2], [-6, 4], [-8, 20], [-12, 24]]));
  },
  tongueA: (p: Pen) => {
    const b = blob([[-17, 49], [-13, 20], [-6, -4], [3, -22], [16, -37], [25, -43], [27, -36], [20, -24], [12, -8], [9, 10], [12, 29], [19, 49]], 0.95);
    p.body(b).crescent(b, -7, -2).accent(brush(curve([[-8, 40], [-6, 16], [2, -6], [13, -24]]), lens(6)));
    p.body(circle(9, -46, 3.8)).body(circle(-9, -26, 3.2));
  },
  tongueB: (p: Pen) => {
    const b = blob([[-18, 49], [-14, 24], [-15, 2], [-23, -16], [-24, -25], [-16, -22], [-6, -8], [0, 8], [5, -8], [11, -24], [19, -33], [21, -26], [15, -10], [13, 10], [15, 30], [20, 49]], 0.95);
    p.body(b).crescent(b, -7, -2).accent(brush(curve([[-10, 42], [-8, 20], [-13, -4]]), lens(5)));
    p.body(circle(-19, -37, 3.8)).body(circle(8, -40, 3.4));
  },
  plip: (p: Pen) => { // the little crown a raindrop makes
    p.body(brush(curve([[-10, 40], [-19, 14], [-34, -6]]), tail(12, 0.55))).body(brush(curve([[0, 42], [1, 8], [-2, -24]]), tail(13, 0.55))).body(brush(curve([[10, 40], [20, 12], [36, -10]]), tail(12, 0.55)));
    p.body(circle(-36, -24, 5)).body(circle(3, -40, 5)).body(circle(39, -30, 4.5));
  },

  // ---- stars and symbols
  star5: (p: Pen) => {
    const s = poly(starPts(5, 40, 21)); p.body(s, 12).crescent(s, -5, -8, 12);
    p.accent(blob([[-16, -10], [-8, -13], [-4, -26], [0, -29], [-1, -16], [-7, -6], [-17, -4]], 0.8));
  },
  heart: (p: Pen) => {
    const h = blob([[0, 44], [-24, 21], [-43, -4], [-40, -27], [-22, -38], [-6, -32], [0, -20], [6, -32], [22, -38], [40, -27], [43, -4], [24, 21]], 0.92);
    p.body(h).crescent(h, -7, -9).accent(blob([[-32, -7], [-31, -21], [-21, -29], [-16, -25], [-23, -18], [-26, -7]]));
  },
  boom: (p: Pen) => {
    const o = starPts(11, 45, 25, -84, 0.16, 7); p.body(poly(o));
    p.accent(poly(starPts(11, 27, 15, -84, 0.16, 7)));
  },
  bang: (p: Pen) => {
    const b = join(blob([[-17, -44], [0, -49], [17, -44], [16, -30], [8, 13], [0, 17], [-8, 13], [-16, -30]], 0.55), circle(0, 36, 11.5));
    p.body(b).crescent(b, -6, -3).accent(brush([[-9, -36], [-4, 2]], lens(6)));
  },
  vein: (p: Pen) => {
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) p.body(brush(curve([[12 * sx, 47 * sy], [11 * sx, 27 * sy], [17 * sx, 17 * sy], [27 * sx, 11 * sy], [47 * sx, 12 * sy]]), (t) => 7 + 9 * Math.sin(Math.PI * t)));
  },
  zed: (p: Pen) => { const z = LETTERS.find(([c]) => c === 'Z')![1](); p.body(z).crescent(z, -4, -7); },
  chevron: (p: Pen) => {
    const c = poly([[0, -34], [42, 8], [42, 32], [0, -8], [-42, 32], [-42, 8]]); p.body(c, 6).crescent(c, 0, -9, 6);
  },
  noteA: (p: Pen) => {
    p.body(join(circle(-11, 32, 17, 12.5, -0.35), brush([[3, 30], [4, -42]], 7, false), brush(curve([[2, -39], [13, -27], [27, -16], [25, 6]]), tail(13, 0.6))));
    p.accent(circle(-16, 28, 4.5, 3, -0.4));
  },
  noteB: (p: Pen) => {
    p.body(join(circle(-28, 34, 15, 11, -0.35), circle(20, 26, 15, 11, -0.35), brush([[-16, 33], [-16, -34]], 6.5, false), brush([[32, 25], [32, -42]], 6.5, false), brush([[-19, -32], [35, -41]], 15, false)));
    p.accent(circle(-32, 31, 4, 2.6, -0.4)).accent(circle(16, 23, 4, 2.6, -0.4));
  },
  paw: (p: Pen) => {
    const pad = blob([[0, 2], [17, 11], [27, 29], [19, 41], [0, 37], [-19, 41], [-27, 29], [-17, 11]]);
    p.body(join(pad, circle(-33, -1, 10, 14, -0.45), circle(-13, -26, 11, 16, -0.14), circle(13, -26, 11, 16, 0.14), circle(33, -1, 10, 14, 0.45)));
  },
  fish: (p: Pen) => {
    const b = join(blob([[46, 0], [32, -17], [8, -22], [-15, -11], [-24, 0], [-15, 11], [8, 21], [32, 16]]), blob([[-19, 0], [-34, -15], [-47, -21], [-41, 0], [-47, 21], [-34, 15]], 0.8));
    p.body(b).crescent(b, -3, -9).line(circle(29, -4, 5)).line(brush(arcPts(10, 0, 9, 14, -62, 62), lens(4.6)));
  },
  biscuit: (p: Pen) => {
    const b = join(...[[-17, -17], [17, -17], [17, 17], [-17, 17]].map(([x, y]) => circle(x, y, 20)), circle(0, 0, 18));
    p.body(b).crescent(b, -5, -8).line(circle(-15, -15, 5)).line(circle(15, -14, 5)).line(circle(15, 15, 5)).line(circle(-14, 15, 5));
  },

  // ---- things that grow
  catnip: (p: Pen) => leaf(p, (t) => 33 * Math.pow(Math.sin(Math.PI * Math.pow(0.03 + t * 0.95, 0.62)), 0.85), 8, 4.2, 33, -45, 3),
  leafA: (p: Pen) => leaf(p, (t) => 19 * Math.pow(Math.sin(Math.PI * (0.02 + t * 0.96)), 0.8), 6, 0, 34, -47, 3),
  leafB: (p: Pen) => {
    const b = poly([[0, 38], [-7, 26], [-30, 34], [-25, 18], [-46, 6], [-31, -3], [-36, -24], [-16, -16], [0, -46], [16, -16], [36, -24], [31, -3], [46, 6], [25, 18], [30, 34], [7, 26]]);
    p.body(b, 4).body(brush([[0, 36], [2, 49]], 5)).shade(poly([[0, 60], [0, -60], [60, -60], [60, 60]]));
    p.line(brush([[0, 38], [0, -30]], tail(4.6, 0.5))).line(brush([[0, 24], [27, 6]], tail(3.4))).line(brush([[0, 24], [-27, 6]], tail(3.4))).line(brush([[0, 10], [21, -12]], tail(3))).line(brush([[0, 10], [-21, -12]], tail(3)));
  },
  petal: (p: Pen) => {
    const b = blob([[0, 46], [-17, 25], [-29, -5], [-23, -32], [-9, -43], [0, -31], [9, -43], [23, -32], [29, -5], [17, 25]], 0.95);
    p.body(b).crescent(b, -9, -4).accent(blob([[0, 47], [-8, 27], [-5, 8], [0, 17], [6, 6], [9, 27]]));
  },
  feather: (p: Pen) => {
    const spine = curve([[-13, 48], [-6, 25], [2, 0], [9, -24], [11, -46]]);
    const w = (t: number) => (t < 0.2 ? 0 : 29 * Math.pow(Math.sin(Math.PI * Math.pow((t - 0.2) / 0.8, 0.8)), 0.62));
    p.body(brush(spine, w, false)).body(brush(spine, (t) => 4.6 - t * 3));
    p.hole(poly([[20, 9], [6, 12], [22, 17]])).hole(poly([[-20, -2], [-3, 5], [-19, 7]])).hole(poly([[28, -14], [11, -9], [27, -7]]));
    p.shade(poly([[-13, 48], [-6, 25], [2, 0], [9, -24], [11, -50], [60, -50], [60, 50]]));
    p.line(brush(spine.slice(4), tail(4, 0.6)));
  },
  flake: (p: Pen) => {
    const arms: Path2D[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), at = (r: number, o: number): Pt => [c * r - s * o, s * r + c * o];
      arms.push(brush([at(0, 0), at(44, 0)], 7), brush([at(20, 0), at(32, 12)], 6), brush([at(20, 0), at(32, -12)], 6), brush([at(33, 0), at(41, 7)], 5), brush([at(33, 0), at(41, -7)], 5));
    }
    p.body(join(...arms, circle(0, 0, 9)));
  },
  seed: (p: Pen) => {
    const hairs = Array.from({ length: 9 }, (_, i) => { const a = ((-160 + i * 17.5) * Math.PI) / 180, l = 34 + (i % 2) * 6; return brush([[0, 0], [Math.cos(a) * l, Math.sin(a) * l]], 4.4); });
    p.body(join(...hairs, brush([[0, 0], [1, 34]], 4.4), circle(1, 40, 4.5, 8)));
  },

  // ---- broken things
  shardA: (p: Pen) => {
    const b = poly([...arcPts(4, 40, 74, 74, 238, 300, 10), [26, 8], [31, 27], [4, 20], [-17, 42], [-24, 9]] as Pt[]);
    p.body(b, 3).crescent(b, -5, -9, 3).accent(brush(arcPts(4, 40, 70, 70, 238, 300, 10), 9, false));
  },
  shardB: (p: Pen) => {
    const b = poly([[-38, -12], [-12, -34], [34, -25], [19, 4], [27, 33], [-14, 22]]); p.body(b, 3).crescent(b, -6, -7, 3);
    p.accent(poly([[-14, 25], [29, 36], [27, 28], [-10, 17]]));
  },
  handle: (p: Pen) => { const b = brush(arcPts(-12, 0, 32, 34, -97, 97), (t) => 17 - 5 * Math.sin(Math.PI * t)); p.body(b).crescent(b, -5, -5); },
  glassA: (p: Pen) => { p.body(poly([[-12, -46], [25, 27], [2, 42], [-24, 21]])).accent(poly([[-9, -26], [4, 0], [-14, 24], [-18, 18]])).accent(poly([[10, 8], [14, 16], [-3, 35], [-7, 31]])); },
  glassB: (p: Pen) => { p.body(poly([[-36, -20], [12, -39], [37, 14], [-5, 33]])).accent(poly([[-25, -13], [-12, -18], [-1, 21], [-7, 24]])).accent(poly([[2, -22], [7, -24], [19, 14], [14, 16]])); },
  splinter: (p: Pen) => {
    const b = poly([[-3, -48], [5, -29], [3, -21], [11, 5], [7, 13], [9, 41], [2, 33], [-3, 47], [-9, 16], [-6, 9], [-11, -13], [-6, -19]]);
    p.body(b, 1.5).shade(poly([[1, -48], [4, -20], [2, 12], [4, 47], [30, 47], [30, -48]])).line(brush([[-4, -14], [-3, 20]], lens(3)));
  },
  sheet: (p: Pen) => {
    p.body(blob([[-31, -42], [-10, -40], [17, -42], [33, -26], [32, 5], [35, 41], [3, 39], [-29, 42], [-32, 2]], 0.18)).shade(poly([[14, 60], [21, 8], [17, -10], [60, -10], [60, 60]]));
    p.accent(poly([[16, -43], [18, -25], [34, -26]])).line(brush([[16, -42], [18, -25], [33, -26]], 3));
    text(p, -22, -26, 30, -0.03); text(p, -22, -13, 43, -0.03); text(p, -22, 0, 36, -0.03); text(p, -21, 13, 44, -0.03); text(p, -21, 26, 24, -0.03);
  },
  scrap: (p: Pen) => { const b = poly([[-35, -25], [30, -31], [33, -14], [26, -5], [36, 6], [28, 15], [32, 28], [15, 23], [5, 34], [-8, 25], [-20, 33], [-31, 26]]); p.body(b).crescent(b, -5, -7); text(p, -23, -12, 40, -0.06); text(p, -23, 2, 32, -0.06); },
  flap: (p: Pen) => {
    p.body(poly([[-44, -27], [41, -32], [46, 22], [-40, 29]]), 3).shade(poly([[-60, 13], [60, 6], [60, 60], [-60, 60]]));
    p.accent(poly([[-9, -34], [9, -35], [13, 30], [-5, 32]]));
    for (let i = 0; i < 9; i++) if (i !== 4) p.line(brush([[-35 + i * 9.4, 26 - i * 0.75], [-32.5 + i * 9.4, 16 - i * 0.75]], 2.6));
  },
  rect: (p: Pen) => { p.body(poly([[-22, -36], [22, -36], [22, 36], [-22, 36]]), 4); },
  bit: (p: Pen) => { p.body(poly([[0, -34], [33, 24], [-33, 24]]), 6); },
  streamer: (p: Pen) => {
    const c = Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [Math.sin(t * 11) * 17, -45 + t * 90] as const; });
    p.body(brush(c, 14)); for (let i = 0; i < 4; i++) p.shade(brush(c.slice(4 + i * 10, 10 + i * 10), 18, false));
  },
  clod: (p: Pen) => {
    const b = blob([[-6, -37], [15, -34], [21, -21], [37, -13], [38, 9], [27, 19], [19, 35], [-3, 32], [-19, 38], [-33, 23], [-30, 7], [-41, -7], [-28, -22]], 0.8);
    p.body(b).crescent(b, -7, -11).accent(circle(-12, -14, 5.5)).accent(circle(8, -4, 4.5)).line(circle(11, 15, 4.5)).line(circle(-18, 9, 4.5));
  },
  crumb: (p: Pen) => { const b = poly([[-24, -29], [14, -36], [36, -6], [22, 30], [-16, 34], [-37, 4]]); p.body(b, 5).crescent(b, -7, -11, 5); },

  // ---- yarn
  yarnA: (p: Pen) => {
    const c = curve([[-44, 19], [-28, 29], [-5, 15], [6, -13], [-7, -33], [-24, -20], [-14, 5], [12, 21], [35, 8], [43, -18]]); p.body(brush(c, 9));
  },
  yarnB: (p: Pen) => {
    const c = curve([[-42, -19], [-29, -32], [-16, -11], [-21, 14], [-4, 30], [8, 10], [2, -17], [17, -30], [31, -11], [25, 17], [41, 27]]); p.body(brush(c, 9));
  },
  ball: (p: Pen) => {
    const b = circle(-3, -4, 37); p.body(b).body(brush(curve([[8, 29], [26, 39], [37, 31], [47, 40]]), 7)).crescent(b, -7, -10);
    const strand = (k: number, turn: number, a0: number, a1: number) => { const c = Math.cos(turn), s = Math.sin(turn); return brush(arcPts(0, 0, 36 * k, 36, a0, a1).map(([x, y]) => [x * c - y * s - 3, x * s + y * c - 4] as const), lens(4.4, 0.4), false); };
    for (const k of [-0.62, -0.16, 0.32, 0.74]) p.line(strand(k, 0.62, -70, 34));
    for (const k of [0.3, 0.72]) p.line(strand(k, -0.95, -8, 74));
  },
  fluff: (p: Pen) => { // a pinch of wool: a few soft lobes, a curl, two stray fibres
    const b = join(...([[0, 2, 24], [-3, -20, 15], [18, -13, 14], [24, 8, 13], [8, 24, 15], [-14, 20, 14], [-24, 2, 14]] as const).map(([x, y, r]) => circle(x, y, r)));
    p.body(b).body(brush(curve([[24, -20], [36, -34], [46, -29], [42, -20]]), tail(6.5, 0.4))).body(brush(curve([[-24, 14], [-38, 24], [-46, 17]]), tail(6.5, 0.4))).crescent(b, -6, -9);
    p.line(brush(curve([[-17, 7], [-13, -11], [5, -15], [13, -2], [3, 9], [-5, 2], [0, -4]]), lens(4.8, 0.5)));
  },
  tuft: (p: Pen) => { // a pinch of fur, combed one way: hairs that share a root and part at the tips
    const hairs = [[-9, -21, -20, -2, -33], [-3, -9, -10, 14, -46], [4, 5, -6, 29, -39], [10, 17, 4, 37, -20]].map(([x, mx, my, tx, ty]) => curve([[x, 41], [mx, 14 + my * 0.4], [tx, ty]]));
    p.body(join(...hairs.map((h) => brush(h, (t) => 19 * Math.pow(1 - t, 0.62)))));
    p.shade(brush(hairs[3], 22)).shade(brush(hairs[2].slice(0, 12), 16));
    for (const k of [0, 2]) p.line(brush(hairs[k].slice(4, 15).map(([x, y]) => [x + 7, y + 1] as const), lens(2.8)));
  },

  // ---- claws, fire, lightning
  claws: (p: Pen) => {
    for (const [x, y, l] of [[-25, 3, 0.82], [-2, -3, 1], [21, 2, 0.86]] as const) {
      const cut = curve([[x + 15 * l, y - 44 * l], [x + 7 * l, y - 14 * l], [x - 5 * l, y + 16 * l], [x - 21 * l, y + 43 * l]]);
      p.body(brush(cut, (t) => 17 * l * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 1.15))).accent(brush(cut.slice(5, -7), (t) => 7.5 * l * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 1.1)));
    }
  },
  flame1: (p: Pen) => flame(p, 0.5, 8, 1),
  flame2: (p: Pen) => flame(p, -0.25, 11, -0.6),
  flame3: (p: Pen) => flame(p, -0.8, 5, -1),
  flame4: (p: Pen) => flame(p, 0.1, 10, 0.5),
  bolt1: (p: Pen) => bolt(p, [[-9, -48], [11, -21], [-9, -9], [13, 17], [-3, 23], [5, 48]], [[13, 17], [23, 27], [19, 34], [31, 47]]),
  bolt2: (p: Pen) => bolt(p, [[11, -48], [-11, -27], [9, -14], [-13, 11], [6, 20], [-7, 48]], [[-13, 11], [-25, 22], [-20, 30], [-33, 43]]),
  bolt3: (p: Pen) => bolt(p, [[1, -48], [17, -30], [-6, -16], [9, 4], [-14, 19], [6, 28], [-1, 48]], [[9, 4], [23, 13], [20, 22], [34, 31]]),
  ember: (p: Pen) => { p.body(blob([[0, -42], [21, -11], [15, 25], [-3, 41], [-23, 15], [-17, -17]], 0.55)).accent(blob([[0, -19], [9, -3], [5, 13], [-5, 18], [-11, 3]], 0.7)); },

  jet1: (p: Pen) => jet(p, [-25, -27], [3, -47], [24, -19]),
  jet2: (p: Pen) => jet(p, [-22, -13], [-5, -41], [27, -31]),
  jet3: (p: Pen) => jet(p, [-29, -21], [6, -36], [20, -11]),
  /** Static electricity: jumps off at the bottom, runs thin toward the top. */
  zap1: (p: Pen) => bolt(p, [[-4, 47], [13, 24], [-9, 11], [12, -11], [-5, -21], [7, -47]], [[12, -11], [26, -20], [21, -28], [33, -41]]),
  zap2: (p: Pen) => bolt(p, [[5, 47], [-12, 29], [8, 15], [-14, -6], [7, -15], [-9, -47]], [[-14, -6], [-28, -16], [-22, -24], [-35, -36]]),
  zap3: (p: Pen) => bolt(p, [[0, 47], [15, 31], [-8, 19], [10, 0], [-12, -13], [3, -23], [-2, -47]], [[10, 0], [25, -7], [21, -17], [36, -26]]),

  // ---- things painted on tomb walls
  ankh: (p: Pen) => { p.body(join(brush(arcPts(0, -24, 14, 19, 95, 445), 9), brush([[0, -8], [0, 47]], flare(9, 14), false), brush([[-31, 3], [31, 3]], (t) => 9 + 7 * Math.abs(t * 2 - 1), false))); },
  wedjat: (p: Pen) => {
    p.body(join(brush(curve([[-46, 3], [-25, -13], [2, -18], [27, -8], [45, 3]]), lens(9, 0.35)), brush(curve([[-46, 3], [-22, 12], [4, 14], [26, 8], [45, 3]]), lens(7, 0.35)), circle(2, -2, 10.5), brush(curve([[-44, -21], [-14, -35], [18, -34], [46, -21]]), lens(9, 0.4)), brush([[2, 14], [1, 42]], tail(9, 0.4)), brush(curve([[-14, 13], [-10, 30], [-24, 41], [-34, 34], [-28, 26]]), lens(8, 0.4))));
  },
  bastet: (p: Pen) => {
    p.body(join(blob([[-21, 48], [-20, 22], [-12, 2], [-9, -12], [-12, -23], [-13, -46], [-3, -33], [5, -33], [14, -46], [13, -24], [9, -13], [16, 4], [19, 25], [18, 48]], 0.45), brush(curve([[14, 45], [31, 43], [38, 27], [32, 13]]), flare(10, 6))));
  },
  ripple: (p: Pen) => { for (const y of [-22, 0, 22]) p.body(brush([[-44, y + 7], [-29, y - 7], [-15, y + 7], [0, y - 7], [15, y + 7], [29, y - 7], [44, y + 7]], 8)); },
  sundisc: (p: Pen) => { p.body(circle(0, -3, 20)); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 - 1.57; p.body(brush([[Math.cos(a) * 28, -3 + Math.sin(a) * 28], [Math.cos(a) * 44, -3 + Math.sin(a) * 44]], flare(7, 4))); } },
} satisfies Record<string, (p: Pen) => void>;

const COLS = 16, ROWS = 8;
/** Letters start here, in the order of LETTERS. */
export const LETTER0 = 96;

/** Shapes evaluated in the shader instead of the atlas: crisp at any size, and they can change over their life. */
const PROCEDURAL = ['glow', 'ring', 'star4', 'rays', 'burstlines', 'streak', 'dash', 'jag', 'dot', 'bubble', 'soft', 'grip'] as const;
export const PROC0 = 128;

export type SpriteName = keyof typeof ART | (typeof PROCEDURAL)[number];

/** Sprite numbers by name. */
export const SPRITE = Object.fromEntries([...Object.keys(ART).map((k, i) => [k, i]), ...PROCEDURAL.map((k, i) => [k, PROC0 + i])]) as Record<SpriteName, number>;
export const SPRITE_NAMES = Object.keys(SPRITE) as SpriteName[];

let atlas: THREE.DataTexture | null = null;

/** Draws everything. Shared by every effects system on the page. */
export function getAtlas(): THREE.DataTexture {
  if (atlas) return atlas;
  const w = COLS * CELL, h = ROWS * CELL, data = new Uint8Array(w * h * 4), pen = new Pen();
  const put = (i: number, draw: (p: Pen) => void) => { pen.begin(); draw(pen); pen.finish(data, (i % COLS) * CELL, Math.floor(i / COLS) * CELL, w); };
  Object.values(ART).forEach((draw, i) => put(i, draw));
  LETTERS.forEach(([, draw], i) => put(LETTER0 + i, (p) => p.body(moved(draw(), 0, 0))));
  atlas = new THREE.DataTexture(data, w, h);
  atlas.magFilter = THREE.LinearFilter; atlas.minFilter = THREE.LinearMipmapLinearFilter; atlas.generateMipmaps = true; atlas.needsUpdate = true;
  return atlas;
}
