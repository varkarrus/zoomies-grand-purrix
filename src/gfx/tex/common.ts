// Drawing habits shared by many textures: wood grain, cracks, chips, nails, glaze.
import type { Hex } from '../../core/types.ts';
import { Painter, inkOf, shade, tint, type Pen, type Pts } from './kit.ts';

export interface Knot { x: number; y: number; r: number }

/** Grain lines running along x inside a box, all drifting together and parting around the knots. */
export function grain(p: Painter, x: number, y: number, w: number, h: number, line: Hex, o: { n: number; knots?: Knot[]; pen?: number; sway?: number; alpha?: number; margin?: number }): void {
  const r = p.r, off = r.int(0, 255), ph = r.range(0, 60), sway = o.sway ?? h * 0.06, m = o.margin ?? 6, knots = o.knots ?? [];
  for (let j = 0; j < o.n; j++) {
    const by = y + (h * (j + 0.5 + r.range(-0.28, 0.28))) / o.n;
    let a = x + m, b = x + w - m;
    if (r.chance(0.55)) a += r.next() * w * 0.5; else b -= r.next() * w * 0.5;
    const pts: Pts = [], step = Math.max(8, Math.min(18, (b - a) / 6));
    for (let u = a; u < b + step; u += step) {
      const uu = Math.min(u, b);
      let v = by + (p.wander(uu / 140 + ph, off) - 0.5) * 2 * sway;
      for (const k of knots) { const d = by - k.y, s = (uu - k.x) / (k.r * 2.7); v += (d < 0 ? -1 : 1) * k.r * 1.45 * Math.exp(-Math.abs(d) / (k.r * 1.9) - s * s); }
      pts.push(uu, Math.max(y + 3, Math.min(y + h - 3, v)));
    }
    p.ribbon(pts, { w: (o.pen ?? 2) * r.range(0.7, 1.3), vary: 0.55, gap: 0.45, gapLen: 10, taper: 34, tip: 0.1, wob: 0.7, wave: 60 });
  }
  p.fill(line, o.alpha ?? 1);
}

/** Nested arches where the saw cut across the rings. `dir` 1 opens to the right, -1 to the left. */
export function flame(p: Painter, x: number, y: number, len: number, half: number, n: number, dir: number, line: Hex, pen = 2): void {
  const r = p.r;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) / n, t = x + dir * len * 0.28 * (i + r.range(-0.2, 0.2)), H = half * k ** 0.8, L = len * (1 - 0.12 * i) * r.range(0.8, 1.05), L2 = L * r.range(0.75, 1);
    p.curve([t + dir * L, y - H * 1.02, t + dir * L * 0.45, y - H * 0.78, t + dir * L * 0.1, y - H * 0.36, t, y, t + dir * L2 * 0.1, y + H * 0.36, t + dir * L2 * 0.45, y + H * 0.8, t + dir * L2, y + H],
      { w: pen * r.range(0.8, 1.25), vary: 0.5, taper: 26, tip: 0.1, gap: 0.25, gapLen: 8, wob: 0.8 });
  }
  p.fill(line);
}

export function knot(p: Painter, k: Knot, c: Hex): void {
  const ink = shade(c, 0.32);
  p.dot(k.x, k.y, k.r * 1.2, k.r * 0.8, 0.1).fill(shade(c, 0.13));
  p.dot(k.x + 0.5, k.y + 0.5, k.r * 0.66, k.r * 0.42, 0.12).fill(shade(c, 0.4));
  const ring = (a: number, w: number): void => { const o: Pts = []; for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.2832; o.push(k.x + Math.cos(t) * k.r * a, k.y + Math.sin(t) * k.r * a * 0.66); } p.curve(o, { w, gap: 0.8, vary: 0.5, wob: 0.8 }, true); };
  ring(1.28, 1.9); ring(1.72, 1.6);
  p.fill(ink);
}

/** A nail or screw head: a dark dot with a glint. */
export function nail(p: Painter, x: number, y: number, r: number, c: Hex): void {
  p.dot(x + 0.6, y + 0.8, r).fill(inkOf(c, 0.62));
  p.dot(x - r * 0.3, y - r * 0.35, r * 0.34).fill(tint(c, 0.5));
}

/** A domed rivet: shadow, dome, glint. */
export function rivet(p: Painter, x: number, y: number, r: number, c: Hex): void {
  p.dot(x + r * 0.28, y + r * 0.36, r * 1.12).fill(inkOf(c, 0.5));
  p.dot(x, y, r).fill(tint(c, 0.12));
  p.dot(x - r * 0.28, y - r * 0.32, r * 0.42).fill(tint(c, 0.6));
}

/** A crack that wanders along the points, throwing off little branches. */
export function crack(p: Painter, pts: Pts, w: number, ink: Hex, branches = 2): void {
  const r = p.r, zig: Pts = [pts[0], pts[1]];
  for (let i = 2; i < pts.length; i += 2) {
    const ax = pts[i - 2], ay = pts[i - 1], bx = pts[i], by = pts[i + 1], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 17)), nx = -(by - ay) / l, ny = (bx - ax) / l;
    for (let k = 1; k <= n; k++) { const t = k / n, o = k === n ? 0 : (k % 2 ? 1 : -1) * r.range(1.5, 5.5); zig.push(ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o); }
  }
  p.ribbon(zig, { w, vary: 0.65, taper: 30, tip: 0.1, wob: 0.4 });
  for (let b = 0; b < branches; b++) {
    const i = 2 * r.int(1, Math.max(1, zig.length / 2 - 2)), dx = zig[i] - zig[i - 2], dy = zig[i + 1] - zig[i - 1], a = Math.atan2(dy, dx) + (r.chance(0.5) ? 1 : -1) * r.range(0.6, 1.1), l = r.range(12, 26);
    p.ribbon([zig[i], zig[i + 1], zig[i] + Math.cos(a) * l * 0.5 + r.range(-2, 2), zig[i + 1] + Math.sin(a) * l * 0.5 + r.range(-2, 2), zig[i] + Math.cos(a + 0.2) * l, zig[i + 1] + Math.sin(a + 0.2) * l], { w: w * 0.75, taper: 16, tip: 0.08 });
  }
  p.fill(ink);
}

/** The two slanted dashes that mean "shiny" in every comic. */
export function gleam(p: Painter, x: number, y: number, len: number, c: Hex, alpha = 1, w = 5): void {
  const pen: Pen = { w, vary: 0.3, taper: 8, tip: 0.35, wob: 0.6 };
  p.line(x, y + len, x + len, y, pen).line(x + w * 2.1, y + len * 1.08, x + w * 2.1 + len * 0.52, y + len * 0.56, { ...pen, w: w * 0.62 }).fill(c, alpha);
}

/** Loose specks, bigger ones rarer. */
export function specks(p: Painter, n: number, r0: number, r1: number, c: Hex, alpha = 1): void {
  const r = p.r;
  for (let i = 0; i < n; i++) { const k = r.next(); p.dot(r.range(0, 512), r.range(0, 512), r0 + (r1 - r0) * k * k, (r0 + (r1 - r0) * k * k) * r.range(0.6, 1), 0.2, r.range(0, 3)); }
  p.fill(c, alpha);
}
