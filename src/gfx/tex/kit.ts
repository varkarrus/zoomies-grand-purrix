// The paint box: colour theory, ink and gouache on a sheet whose edges wrap around.
// Every painter works on a sheet of 512 x 512, or as large as its recipe says; the canvas behind it may be larger or smaller.
import { Rng } from '../../core/rng.ts';
import type { Hex, TexName } from '../../core/types.ts';

export const S = 512;

/** Paints one texture. Missing colours are derived from the first one by the painter itself. */
export type Paint = (p: Painter, color: Hex, color2?: Hex, color3?: Hex) => void;
export interface Recipe {
  paint: Paint;
  /** How finely it is painted compared with most: above 1 for small print, below 1 for what is only ever seen from afar. */
  detail?: number;
  /** Side of the sheet it is laid out on, 512 if left out. A bigger one holds more before the pattern repeats, for a bigger scale. */
  sheet?: number;
  /** For hard, narrow stripes: how many there are per tile. Keeps them from crawling in the distance. */
  stripes?: number;
  /** Lay the tile out differently for different colours (a library needs more than one shelf). */
  reshuffle?: boolean;
}
export type Family = Partial<Record<TexName, Recipe>>;

// ------------------------------------------------------------------------------------------------ colour
// All mixing happens in OKLab, so a lighter plank is lighter to the eye and shadows can drift in hue.

type Lab = [number, number, number];
const labs = new Map<Hex, Lab>();
const toLinear = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number): number => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function lab(hex: Hex): Lab {
  let v = labs.get(hex);
  if (v) return v;
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  const n = parseInt(h.slice(1, 7), 16);
  const r = toLinear((n >> 16) / 255), g = toLinear(((n >> 8) & 255) / 255), b = toLinear((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  v = [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
  labs.set(hex, v);
  return v;
}

function rgbOf(L: number, a: number, b: number): Lab {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** Lab back to hex; colours outside the screen's range lose chroma, never lightness or hue. */
function fromLab(L: number, a: number, b: number): Hex {
  L = L < 0 ? 0 : L > 1 ? 1 : L;
  const fits = (k: number): boolean => rgbOf(L, a * k, b * k).every((v) => v > -0.002 && v < 1.002);
  let k = 1;
  if (!fits(1)) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    k = lo;
  }
  let out = '#';
  for (const v of rgbOf(L, a * k, b * k)) out += Math.round(toGamma(v < 0 ? 0 : v > 1 ? 1 : v) * 255).toString(16).padStart(2, '0');
  return out;
}

const DEG = Math.PI / 180;
export const lum = (c: Hex): number => lab(c)[0];
export const chroma = (c: Hex): number => Math.hypot(lab(c)[1], lab(c)[2]);
export const hue = (c: Hex): number => (Math.atan2(lab(c)[2], lab(c)[1]) / DEG + 360) % 360;
/** L 0..1, C 0..~0.3, h in degrees: 30 red, 60 orange, 100 yellow, 145 green, 195 cyan, 260 blue, 300 violet, 350 pink. */
export const lch = (L: number, C: number, h: number): Hex => fromLab(L, C * Math.cos(h * DEG), C * Math.sin(h * DEG));

export function mix(a: Hex, b: Hex, t: number): Hex {
  const x = lab(a), y = lab(b);
  return fromLab(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}

/** Moves a colour: lightness by `dl` (0..1 scale), chroma by the factor 1 + dc, hue by `dh` degrees. */
export function tone(c: Hex, dl: number, dc = 0, dh = 0): Hex {
  return lch(Math.min(0.995, Math.max(0.03, lum(c) + dl)), chroma(c) * (1 + dc), hue(c) + dh);
}

/**
 * Paint in the shade: darker, richer, and never grey. Yellows go through orange, greens through teal, the rest to violet.
 * `rich` scales the chroma: below 1 for wide gaps and mortar, which would otherwise shout.
 */
export function shade(c: Hex, k: number, rich = 1): Hex {
  const L = lum(c), C = chroma(c), h = hue(c);
  if (C < 0.025) return lch(L * (1 - k), Math.max(C, 0.012 + 0.03 * k) * rich, C < 0.008 ? 285 : h);
  const d = Math.max(-1, Math.min(1, ((h < 118 ? -10 : 290) - h) / 60));
  const swing = 30 + 32 * Math.max(0, Math.min(1, (h - 62) / 32)) * (h < 118 ? 1 : 0); // creams and yellows turn brown, not olive
  return lch(L * (1 - k), C * (1 + 0.25 * k * (1 - k)) * rich, h + d * swing * k);
}

/** Paint in the sun: lighter and leaning toward yellow. */
export function tint(c: Hex, k: number): Hex {
  const L = lum(c), C = chroma(c), h = hue(c);
  const target = h > 300 ? 420 : h < 200 ? 100 : 200;
  const d = Math.max(-1, Math.min(1, (target - h) / 60));
  return lch(L + (0.985 - L) * k, C * (1 - 0.45 * k), h + d * 14 * k);
}

/** Lighter by a fixed step, so that highlights still separate on pale paint. */
export const lift = (c: Hex, dl: number): Hex => tint(c, Math.min(1, dl / Math.max(0.01, 0.985 - lum(c))));

/** 1 for most colours, up to 2 for the palest: bright light washes faint details out, so pale paint needs stronger ones. */
export const bite = (c: Hex): number => 1 + Math.max(0, Math.min(1, (lum(c) - 0.82) / 0.13));

/** The colour to draw lines with on this colour: dark and saturated, never black. */
export const inkOf = (c: Hex, k = 0.56): Hex => {
  const s = shade(c, k), C = chroma(s);
  return C < 0.045 ? lch(lum(s), 0.045, hue(s)) : s;
};

const COUSINS: Lab[] = [
  [0, 0, 0], [0.034, 0.002, 0.016], [-0.036, 0.006, -0.011], [0.012, 0.015, 0.004], [-0.014, -0.012, 0.006], [0.05, -0.004, 0.004], [-0.055, 0.01, 0.004],
];
/**
 * Relatives of a colour: itself, a sunny one, a cool one, a rosy one, a greenish one, a pale one, a deep one. Near white they keep closer:
 * in full sun a stone that reaches white jumps out of the road, and a cream one with a hint of green looks ill.
 */
export function family(c: Hex, amount = 1): Hex[] {
  const [L, a, b] = lab(c), k = amount * (0.55 + 0.6 * Math.min(1, L)), room = (1 - L) * 0.5, green = 1 - 0.8 * Math.min(1, Math.max(0, (L - 0.82) / 0.1));
  return COUSINS.map((d) => fromLab(L + Math.min(d[0] * k, Math.max(0, room)), a + d[1] * k * (d[1] < 0 ? green : 1), b + d[2] * k));
}

// ------------------------------------------------------------------------------------------------ outlines
// Shapes are flat lists of points [x0, y0, x1, y1, ...], so the same one can be filled, inked and lit.

export type Pts = number[];

/** Closed curve hugging the given corners (quadratic B-spline): pebbles, leaves, worn stones. */
export function soften(pts: Pts, sub = 4): Pts {
  const n = pts.length / 2, out: Pts = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + n - 1) % n) * 2, b = i * 2, c = ((i + 1) % n) * 2;
    const x0 = (pts[a] + pts[b]) / 2, y0 = (pts[a + 1] + pts[b + 1]) / 2, x2 = (pts[b] + pts[c]) / 2, y2 = (pts[b + 1] + pts[c + 1]) / 2;
    for (let k = 0; k < sub; k++) {
      const t = k / sub, u = 1 - t;
      out.push(u * u * x0 + 2 * u * t * pts[b] + t * t * x2, u * u * y0 + 2 * u * t * pts[b + 1] + t * t * y2);
    }
  }
  return out;
}

/** Curve through all the given points (Catmull-Rom). */
export function spline(pts: Pts, closed = false, sub = 6): Pts {
  const n = pts.length / 2, out: Pts = [];
  if (n < 3) return pts;
  const at = (i: number): number => (closed ? (i + n) % n : i < 0 ? 0 : i >= n ? n - 1 : i) * 2;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let k = 0; k < sub; k++) {
      const t = k / sub, t2 = t * t, t3 = t2 * t;
      const q = (o: number): number => 0.5 * (2 * pts[b + o] + (pts[c + o] - pts[a + o]) * t + (2 * pts[a + o] - 5 * pts[b + o] + 4 * pts[c + o] - pts[d + o]) * t2 + (3 * pts[b + o] - pts[a + o] - 3 * pts[c + o] + pts[d + o]) * t3);
      out.push(q(0), q(1));
    }
  }
  if (!closed) out.push(pts[2 * n - 2], pts[2 * n - 1]);
  return out;
}

/** The same outline moved, turned and scaled. */
export function moved(pts: Pts, x: number, y: number, rot = 0, sx = 1, sy = sx): Pts {
  const c = Math.cos(rot), s = Math.sin(rot), out: Pts = new Array(pts.length);
  for (let i = 0; i < pts.length; i += 2) { const px = pts[i] * sx, py = pts[i + 1] * sy; out[i] = x + px * c - py * s; out[i + 1] = y + px * s + py * c; }
  return out;
}

export function centroid(pts: Pts): [number, number] {
  let x = 0, y = 0; const n = pts.length / 2;
  for (let i = 0; i < pts.length; i += 2) { x += pts[i]; y += pts[i + 1]; }
  return [x / n, y / n];
}

/** Shrinks an outline toward its middle by about `d` pixels. */
export function inset(pts: Pts, d: number): Pts {
  const [cx, cy] = centroid(pts), out: Pts = new Array(pts.length);
  for (let i = 0; i < pts.length; i += 2) {
    const x = pts[i] - cx, y = pts[i + 1] - cy, l = Math.sqrt(x * x + y * y) || 1, k = Math.max(0.05, 1 - d / l);
    out[i] = cx + x * k; out[i + 1] = cy + y * k;
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ painter

export interface Pen {
  /** Width in pixels under normal pressure. */
  w: number;
  /** Pressure variation, 0..1. */
  vary?: number;
  /** How far the hand strays from the line, and over what distance. */
  wob?: number; wave?: number;
  /** Length over which the ends thin out, and the width left at the tip (0..1). */
  taper?: number; tip?: number;
  /** Expected number of pen lifts per 100 pixels, and their size. */
  gap?: number; gapLen?: number;
  /** Overshoot at both ends. */
  over?: number;
  /** The stroke continues seamlessly into its own start one tile further on. */
  loop?: boolean;
}

/** A small drawing captured for stamping: it goes onto the sheet as a whole, which is far quicker than point by point. */
export interface Stamp { path: Path2D; mirrored: Path2D; x0: number; y0: number; x1: number; y1: number }

/** Adds an outline to a path. All turn the same way round, so that overlapping shapes in one fill add up instead of punching holes. */
function trace(to: CanvasPath, b: ArrayLike<number>, n: number, ox: number, oy: number, flip = 1): void {
  let turn = 0;
  for (let i = 0, k = n - 1; i < n; k = i++) turn += b[2 * k] * b[2 * i + 1] - b[2 * i] * b[2 * k + 1];
  const back = turn * flip < 0, step = back ? -1 : 1;
  let k = back ? n - 1 : 0;
  to.moveTo(b[2 * k] * flip + ox, b[2 * k + 1] + oy);
  for (let c = 1; c < n; c++) { k += step; to.lineTo(b[2 * k] * flip + ox, b[2 * k + 1] + oy); }
  to.closePath();
}

export class Painter {
  readonly ctx: CanvasRenderingContext2D;
  r: Rng;
  private noise = new Float32Array(256);
  /** True inside `at` and `inside`: the whole group is repeated instead of each stroke. */
  private grouped = false;
  private px = new Float64Array(4096); private py = new Float64Array(4096);
  private nx = new Float64Array(4096); private ny = new Float64Array(4096);
  private poly = new Float64Array(16384);

  /** Side of the sheet, in the painter's own pixels. */
  readonly size: number;

  constructor(ctx: CanvasRenderingContext2D, seed: string, size = S) {
    this.ctx = ctx; this.size = size;
    this.r = new Rng(seed);
    for (let i = 0; i < 256; i++) this.noise[i] = this.r.next();
    ctx.beginPath();
  }

  // -------------------------------------------------------------------------------------------- basics

  /** Floods the sheet. */
  ground(c: Hex): void { this.ctx.fillStyle = c; this.ctx.fillRect(0, 0, this.size, this.size); }

  /** Fills everything added since the last fill, as one shape: overlapping strokes of one colour never double up. */
  fill(c: Hex, alpha = 1): this {
    const g = this.ctx;
    g.fillStyle = c; g.globalAlpha = alpha; g.fill(); g.beginPath();
    if (this.stamps) { g.fill(this.stamps); this.stamps = null; }
    g.globalAlpha = 1;
    return this;
  }

  /** Smooth 1D noise, 0..1, optionally repeating after `per` whole steps. */
  wander(x: number, off = 0, per = 0): number {
    let i = Math.floor(x); const f = x - i; let j = i + 1;
    if (per > 0) { i = ((i % per) + per) % per; j = (i + 1) % per; }
    const a = this.noise[(i + off) & 255], b = this.noise[(j + off) & 255];
    return a + (b - a) * f * f * (3 - 2 * f);
  }

  private caught: Pts[] | null = null;
  private stamps: Path2D | null = null;
  /** Runs `fn` around (0, 0) but keeps the outlines of what it draws, to be stamped many times. */
  capture(fn: () => void): Stamp {
    const shapes: Pts[] = (this.caught = []), s: Stamp = { path: new Path2D(), mirrored: new Path2D(), x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    fn(); this.caught = null;
    for (const o of shapes) {
      trace(s.path, o, o.length / 2, 0, 0); trace(s.mirrored, o, o.length / 2, 0, 0, -1);
      for (let i = 0; i < o.length; i += 2) { s.x0 = Math.min(s.x0, o[i]); s.x1 = Math.max(s.x1, o[i]); s.y0 = Math.min(s.y0, o[i + 1]); s.y1 = Math.max(s.y1, o[i + 1]); }
    }
    return s;
  }

  /** Adds a polygon to the current shape, repeated wherever it crosses the edge of the sheet. */
  private emit(b: ArrayLike<number>, n: number): void {
    const S = this.size;
    if (this.caught) { this.caught.push(Array.prototype.slice.call(b, 0, 2 * n)); return; }
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    if (!this.grouped) {
      let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9;
      for (let i = 0; i < n; i++) { const x = b[2 * i], y = b[2 * i + 1]; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
      x0 = Math.ceil(-bx / S); x1 = Math.floor((S - ax) / S); y0 = Math.ceil(-by / S); y1 = Math.floor((S - ay) / S);
    }
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) trace(this.ctx, b, n, i * S, j * S);
  }

  /** Adds a filled outline. */
  area(pts: Pts): this { this.emit(pts, pts.length / 2); return this; }

  /** Adds a captured drawing at (x, y), or its mirror image. */
  stamp(s: Stamp, x: number, y: number, mirrored = false): this {
    const to = (this.stamps ??= new Path2D()), path = mirrored ? s.mirrored : s.path, l = x + (mirrored ? -s.x1 : s.x0), r = x + (mirrored ? -s.x0 : s.x1);
    for (let j = Math.ceil(-(y + s.y1) / this.size); j * this.size <= this.size - y - s.y0; j++) for (let i = Math.ceil(-r / this.size); i * this.size <= this.size - l; i++) to.addPath(path, { e: x + i * this.size, f: y + j * this.size });
    return this;
  }

  /** Adds a plain rectangle. */
  box(x: number, y: number, w: number, h: number): this { return this.area([x, y, x + w, y, x + w, y + h, x, y + h]); }

  /** Adds an ellipse that nobody used a compass for. */
  dot(x: number, y: number, rx: number, ry = rx, rough = 0.06, rot = 0): this {
    const n = Math.max(8, Math.min(40, Math.round(4 + Math.max(rx, ry) * 0.9))), off = this.r.int(0, 255), c = Math.cos(rot), s = Math.sin(rot), b = this.poly;
    const per = Math.max(3, Math.round(n / 3));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, k = 1 + (this.wander((i / n) * per, off, per) - 0.5) * 2 * rough, u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
      b[2 * i] = x + u * c - v * s; b[2 * i + 1] = y + u * s + v * c;
    }
    this.emit(b, n);
    return this;
  }

  // ----------------------------------------------------------------------------------------------- ink

  /** Adds a pen stroke along the points: it swells and thins, strays a little, and lifts now and then. */
  ribbon(pts: Pts, pen: Pen, closed = false): this {
    const np = pts.length / 2; if (np < 2) return this;
    const r = this.r, segs = closed ? np : np - 1;
    let len = 0;
    for (let i = 0; i < segs; i++) { const a = 2 * i, b = 2 * ((i + 1) % np); const dx = pts[b] - pts[a], dy = pts[b + 1] - pts[a + 1]; len += Math.sqrt(dx * dx + dy * dy); }
    if (len < 0.5) return this;
    const w = pen.w, vary = pen.vary ?? 0.38, wob = pen.wob ?? 0.4 + w * 0.2, wave = pen.wave ?? 44;
    const fine = np === 2 ? Math.max(w * 1.6, len / 16) : w * 1.6; // long straight strokes need no more samples than their wobble
    const m = Math.min(3900, Math.max(2, Math.round(len / Math.max(2.5, Math.min(7, fine))))), ds = len / m;
    const round = closed || pen.loop, over = pen.over ?? 0;
    const extra = round ? Math.min(m, Math.round((over || 8 + w * 2) / ds)) : 0, n = Math.min(4095, m + 1 + extra);
    // evenly spaced samples; loops begin anywhere and run past their own start
    const { px, py, nx, ny } = this;
    {
      let i = 0, s0 = 0, target = 0;
      const start = closed ? r.next() * len : 0;
      const dir = (k: number): [number, number, number] => { const a = 2 * k, b = 2 * ((k + 1) % np); const dx = pts[b] - pts[a], dy = pts[b + 1] - pts[a + 1]; return [dx, dy, Math.sqrt(dx * dx + dy * dy)]; };
      let [dx, dy, l] = dir(0), wrapX = 0, wrapY = 0;
      for (let k = 0; k < n; k++) {
        target = start + k * ds;
        while (target > s0 + l + 1e-6 && i < segs * 3) {
          s0 += l; i++;
          if (i % segs === 0) {
            if (!round) { i--; s0 -= l; break; }
            if (pen.loop && !closed) { wrapX += pts[2 * np - 2] - pts[0]; wrapY += pts[2 * np - 1] - pts[1]; }
          }
          [dx, dy, l] = dir(i % segs);
        }
        const t = l > 0 ? (target - s0) / l : 0, a = 2 * (i % segs);
        px[k] = pts[a] + dx * t + wrapX; py[k] = pts[a + 1] + dy * t + wrapY;
      }
    }
    if (over && !round) {
      const e = n - 1, a = over * r.range(0.4, 1.2) / ds, b = over * r.range(0.4, 1.2) / ds;
      px[0] -= (px[1] - px[0]) * a; py[0] -= (py[1] - py[0]) * a; px[e] += (px[e] - px[e - 1]) * b; py[e] += (py[e] - py[e - 1]) * b;
    }
    for (let k = 0; k < n; k++) {
      const a = k > 0 ? k - 1 : 0, b = k < n - 1 ? k + 1 : n - 1, dx = px[b] - px[a], dy = py[b] - py[a], l = Math.sqrt(dx * dx + dy * dy) || 1;
      nx[k] = -dy / l; ny[k] = dx / l;
    }
    const cells = Math.max(round ? 2 : 0.5, round ? Math.round(len / wave) : len / wave), per = round ? cells : 0, per2 = round ? Math.max(3, Math.round(cells * 1.7)) : 0;
    const k1 = cells / m, k2 = (per2 || cells * 1.7) / m, o1 = r.int(0, 255), o2 = r.int(0, 255), ph1 = round ? 0 : r.next(), ph2 = round ? 0 : r.next();
    // pen lifts
    const taper = pen.taper ?? 5 + w * 2.4, tip = pen.tip ?? 0.18;
    let from = 0;
    const lifts = pen.gap ? Math.floor((pen.gap * len) / 100 + r.next()) : 0;
    if (lifts > 0) {
      const cuts: number[] = [];
      for (let i = 0; i < lifts; i++) cuts.push(r.range(0.06, 0.94) * n);
      cuts.sort((a, b) => a - b);
      const gl = (pen.gapLen ?? 3 + w * 1.6) / ds;
      for (const c of cuts) {
        const a = Math.floor(c - gl * r.range(0.3, 0.7)), b = Math.ceil(c + gl * r.range(0.3, 0.7));
        if (a > from + 1) this.run(from, a, w, vary, wob, k1, k2, o1, o2, ph1, ph2, per, per2, from === 0 ? taper / ds : (w * 1.3) / ds, (w * 1.6) / ds, tip);
        if (b > from) from = b;
      }
    }
    if (from < n - 1) this.run(from, n - 1, w, vary, wob, k1, k2, o1, o2, ph1, ph2, per, per2, from === 0 ? taper / ds : (w * 1.3) / ds, taper / ds, tip);
    return this;
  }

  /** One uninterrupted piece of a ribbon, samples a..b. */
  private run(a: number, b: number, w: number, vary: number, wob: number, k1: number, k2: number, o1: number, o2: number, ph1: number, ph2: number, per: number, per2: number, ta: number, tb: number, tip: number): void {
    const { px, py, nx, ny, poly } = this, n = b - a + 1, last = 4 * n - 2;
    for (let i = a; i <= b; i++) {
      const j = i - a, off = (this.wander(i * k1 + ph1, o1, per) - 0.5) * 2 * wob;
      const d = Math.min(ta > 0 ? (j + 0.15) / (ta * 0.7) : 1, tb > 0 ? (n - 1 - j + 0.1) / tb : 1);
      const hw = 0.5 * w * (1 + (this.wander(i * k2 + ph2, o2, per2) - 0.5) * 2 * vary) * (d >= 1 ? 1 : tip + (1 - tip) * Math.sqrt(d));
      poly[2 * j] = px[i] + nx[i] * (off + hw); poly[2 * j + 1] = py[i] + ny[i] * (off + hw);
      poly[last - 2 * j] = px[i] + nx[i] * (off - hw); poly[last - 2 * j + 1] = py[i] + ny[i] * (off - hw);
    }
    this.emit(poly, 2 * n);
  }

  /** A straight-ish pen stroke. */
  line(x0: number, y0: number, x1: number, y1: number, pen: Pen): this { return this.ribbon([x0, y0, x1, y1], pen); }

  /** A pen stroke bent through the given points. */
  curve(pts: Pts, pen: Pen, closed = false): this { return this.ribbon(spline(pts, closed), pen, closed); }

  /** A line right across the sheet that meets itself on the other side. */
  across(y: number, pen: Pen): this { const x = this.r.range(0, this.size); return this.ribbon([x, y, x + this.size, y], { ...pen, loop: true }); }
  down(x: number, pen: Pen): this { const y = this.r.range(0, this.size); return this.ribbon([x, y, x, y + this.size], { ...pen, loop: true }); }

  /** Adds a painted stripe right across the sheet, at x (going down) or at y (going across), with hand-made edges. */
  stripe(at: number, width: number, down: boolean, wob = 1.2): this {
    const n = 20, a = this.r.int(0, 255), b = this.r.int(0, 255), o: Pts = [], q = 7;
    const e = (k: number, off: number): number => (this.wander((k / n) * q, off, q) - 0.5) * 2 * wob;
    for (let k = 0; k <= n; k++) { const s = (k / n) * this.size, v = at + e(k, a); if (down) o.push(v, s); else o.push(s, v); }
    for (let k = n; k >= 0; k--) { const s = (k / n) * this.size, v = at + width + e(k, b); if (down) o.push(v, s); else o.push(s, v); }
    // the polygon ends exactly on the edge, so only its long sides may wrap
    for (const w of [-this.size, 0, this.size]) if (at + width + wob + w > 0 && at - wob + w < this.size) { const m = o.map((v, i) => ((i % 2 === 0) === down ? v + w : v)); this.poly.set(m); this.raw(m.length / 2); }
    return this;
  }
  private raw(n: number): void { const was = this.grouped; this.grouped = true; this.emit(this.poly, n); this.grouped = was; }

  /** A few quick parallel strokes, the comic artist's shadow. (x, y) is the middle; they lean at `ang` and march along `dir`. */
  hatch(x: number, y: number, n: number, len: number, spacing: number, ang: number, dir: number, pen: Pen): this {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      const t = i - (n - 1) / 2, l = len * (1 - 0.35 * Math.abs(t) / Math.max(1, n / 2)) * r.range(0.75, 1.15) * 0.5;
      const cx = x + Math.cos(dir) * t * spacing + r.range(-1, 1), cy = y + Math.sin(dir) * t * spacing + r.range(-1, 1), a = ang + r.range(-0.07, 0.07);
      this.line(cx - Math.cos(a) * l, cy - Math.sin(a) * l, cx + Math.cos(a) * l, cy + Math.sin(a) * l, pen);
    }
    return this;
  }

  /** A dry gouache stroke: a bundle of bristles that start and run out unevenly. */
  brush(x0: number, y0: number, x1: number, y1: number, width: number, rag = 0.9): this {
    const r = this.r, n = Math.max(3, Math.round(width / 3.6)), dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l, bow = r.range(-0.03, 0.03) * l;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5, edge = 1 - 4 * t * t, a = rag * width * r.next() * (1.3 - edge), b = l - rag * width * r.next() * (1.9 - edge);
      if (b - a < 4) continue;
      const o = t * width, at = (s: number, k: number): Pts => [x0 + ux * s - uy * (o + bow * k), y0 + uy * s + ux * (o + bow * k)];
      this.ribbon([...at(a, 0), ...at((a + b) / 2, 1), ...at(b, 0)], { w: (width / n) * 1.5, vary: 0.35, wob: 0.8, wave: 70, taper: width * 0.25, tip: 0.4 });
      if (r.chance(0.35)) { const c = b + r.range(3, 8), d = c + r.range(4, width * 0.5); this.ribbon([...at(c, 0), ...at(d, 0)], { w: (width / n) * 1.1, tip: 0.3 }); }
    }
    return this;
  }

  // ------------------------------------------------------------------------------------------- outlines

  /** A hand-cut rectangle: corners a little off, edges a little bowed. */
  slab(x: number, y: number, w: number, h: number, corner = 4, off = 1.5): Pts {
    const r = this.r, j = (): number => r.range(-off, off), out: Pts = [];
    const c = [x + j(), y + j(), x + w + j(), y + j(), x + w + j(), y + h + j(), x + j(), y + h + j()];
    const rad = (): number => Math.min(corner * r.range(0.55, 1.5), w * 0.45, h * 0.45);
    for (let i = 0; i < 4; i++) {
      const ax = c[2 * i], ay = c[2 * i + 1], p = 2 * ((i + 3) % 4), q = 2 * ((i + 1) % 4);
      const pl = Math.hypot(c[p] - ax, c[p + 1] - ay) || 1, ql = Math.hypot(c[q] - ax, c[q + 1] - ay) || 1, a = rad(), b = rad();
      const sx = ax + ((c[p] - ax) / pl) * a, sy = ay + ((c[p + 1] - ay) / pl) * a, ex = ax + ((c[q] - ax) / ql) * b, ey = ay + ((c[q + 1] - ay) / ql) * b;
      if (corner > 0) for (let k = 0; k <= 4; k++) { const t = k / 4, u = 1 - t; out.push(u * u * sx + 2 * u * t * ax + t * t * ex, u * u * sy + 2 * u * t * ay + t * t * ey); }
      else out.push(ax, ay);
      // a gentle bow along the edge that follows
      const steps = Math.floor(ql / 40), nx = -(c[q + 1] - ay) / ql, ny = (c[q] - ax) / ql, bow = r.range(-off, off) * 0.7;
      for (let k = 1; k < steps; k++) { const t = k / steps, o = Math.sin(t * Math.PI) * bow + r.range(-off, off) * 0.25; out.push(ax + (c[q] - ax) * t + nx * o, ay + (c[q + 1] - ay) * t + ny * o); }
    }
    return out;
  }

  /** A lumpy closed shape around a point. */
  blob(x: number, y: number, rx: number, ry = rx, rough = 0.18, n = 9, rot = 0): Pts {
    const r = this.r, out: Pts = [], a0 = r.range(0, 6.28), c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + r.range(-0.22, 0.22)) / n) * Math.PI * 2, k = 1.08 + r.range(-rough, rough), u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
      out.push(x + u * c - v * s, y + u * s + v * c);
    }
    return soften(out, 4);
  }

  /** Broken highlight along the lit (upper left) side of an outline; `side` = 1 draws the shaded side instead. */
  lit(pts: Pts, pen: Pen, side = 0, reach = 0.72): this {
    const n = pts.length / 2, [cx, cy] = centroid(pts);
    let best = 0, bd = -1e9;
    for (let i = 0; i < n; i++) { const d = (side ? 1 : -1) * (pts[2 * i] - cx + (pts[2 * i + 1] - cy) * 1.15); if (d > bd) { bd = d; best = i; } }
    const half = Math.floor((n * reach) / 4), out: Pts = [];
    for (let k = -half; k <= half; k++) { const i = ((best + k + n) % n) * 2; out.push(pts[i], pts[i + 1]); }
    return out.length >= 4 ? this.ribbon(out, pen) : this;
  }

  /** Deals `n` cards from freshly shuffled decks, never the same one twice in a row: varied, but no clumps. */
  deal<T>(deck: readonly T[], n: number): T[] {
    const out: T[] = [];
    while (out.length < n) {
      const d = this.r.shuffle([...deck]);
      if (out.length && d.length > 1 && d[0] === out[out.length - 1]) d.push(d.shift() as T);
      out.push(...d);
    }
    return out.slice(0, n);
  }

  /** `n` points spread evenly but irregularly over the sheet, none closer than a tile edge would allow. */
  scatter(n: number, tries = 12): [number, number][] {
    const r = this.r, S = this.size, out: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      let best: [number, number] = [0, 0], bd = -1;
      for (let t = 0; t < tries; t++) {
        const x = r.next() * S, y = r.next() * S; let d = 1e9;
        for (const [a, b] of out) { let dx = Math.abs(a - x), dy = Math.abs(b - y); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; d = Math.min(d, dx * dx + dy * dy); }
        if (d > bd) { bd = d; best = [x, y]; }
      }
      out.push(best);
    }
    return out;
  }

  // -------------------------------------------------------------------------------------------- groups

  /**
   * Overlapping rows (shingles, scales, thatch): row j starts at y = j * size / n, hangs over the rows after it, and the last
   * ones hang over the first, all the way round. `fn` paints one row: never above its own start, and at most `lap` pixels
   * beyond its end.
   */
  courses(n: number, lap: number, fn: (j: number) => void): void {
    const g = this.ctx, keep = this.r, seeds = Array.from({ length: n }, () => keep.int(0, 0x7fffffff));
    const row = (j: number): void => { this.r = new Rng(seeds[j]); fn(j); };
    for (let j = n - 1; j >= 0; j--) row(j);
    for (let k = 1; k <= Math.ceil((lap * n) / this.size); k++) { g.save(); g.beginPath(); g.rect(0, 0, this.size, lap - ((k - 1) * this.size) / n); g.clip(); g.beginPath(); row(n - k); g.restore(); g.beginPath(); }
    this.r = keep;
  }

  /** Paints a group around (x, y) in its own coordinates, repeated wherever it crosses the edge of the sheet. `reach` is its radius. */
  at(x: number, y: number, reach: number, rot: number, scale: number, fn: (r: Rng) => void): void {
    const g = this.ctx, keep = this.r, seed = keep.int(0, 0x7fffffff), was = this.grouped;
    const span = (v: number): [number, number] => (was ? [0, 0] : [Math.ceil(-(v + reach) / this.size), Math.floor((this.size - v + reach) / this.size)]);
    const [i0, i1] = span(x), [j0, j1] = span(y);
    this.grouped = true;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      this.r = new Rng(seed);
      g.save(); g.translate(x + i * this.size, y + j * this.size); g.rotate(rot); g.scale(scale, scale); g.beginPath();
      fn(this.r);
      g.restore();
    }
    g.beginPath();
    this.grouped = was; this.r = keep;
  }

  /** Paints a group that is cut off at an outline. */
  inside(pts: Pts, fn: (r: Rng) => void): void {
    const g = this.ctx, keep = this.r, seed = keep.int(0, 0x7fffffff), was = this.grouped;
    let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9;
    for (let i = 0; i < pts.length; i += 2) { ax = Math.min(ax, pts[i]); bx = Math.max(bx, pts[i]); ay = Math.min(ay, pts[i + 1]); by = Math.max(by, pts[i + 1]); }
    const i0 = was ? 0 : Math.ceil(-bx / this.size), i1 = was ? 0 : Math.floor((this.size - ax) / this.size), j0 = was ? 0 : Math.ceil(-by / this.size), j1 = was ? 0 : Math.floor((this.size - ay) / this.size);
    this.grouped = true;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      this.r = new Rng(seed);
      g.save(); g.translate(i * this.size, j * this.size); g.beginPath(); this.emit(pts, pts.length / 2); g.clip(); g.beginPath();
      fn(this.r);
      g.restore();
    }
    g.beginPath();
    this.grouped = was; this.r = keep;
  }
}

// ------------------------------------------------------------------------------------------------ layouts

/** Irregular cells that tile the sheet: one jittered site per slot of an nx x ny grid (odd rows shifted), as convex outlines. */
export function cells(r: Rng, nx: number, ny: number, jitter = 0.7, shift = 0.5): { x: number; y: number; pts: Pts }[] {
  const sx = S / nx, sy = S / ny, px: number[] = [], py: number[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    px.push((i + 0.5 + (j % 2 ? shift : 0) + r.range(-0.5, 0.5) * jitter) * sx);
    py.push((j + 0.5 + r.range(-0.5, 0.5) * jitter) * sy);
  }
  const out: { x: number; y: number; pts: Pts }[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = px[j * nx + i], y = py[j * nx + i];
    let poly: Pts = [x - sx * 2, y - sy * 2, x + sx * 2, y - sy * 2, x + sx * 2, y + sy * 2, x - sx * 2, y + sy * 2];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
      if (!a && !b) continue;
      const jj = j + b, ii = i + a, wj = Math.floor(jj / ny), wi = Math.floor(ii / nx), k = (jj - wj * ny) * nx + (ii - wi * nx);
      const qx = px[k] + wi * S, qy = py[k] + wj * S, mx = (x + qx) / 2, my = (y + qy) / 2, dx = qx - x, dy = qy - y;
      const next: Pts = [], n = poly.length / 2;
      for (let v = 0; v < n; v++) { // keep the side nearer to this site
        const ax = poly[2 * v], ay = poly[2 * v + 1], w = (v + 1) % n, bx = poly[2 * w], by = poly[2 * w + 1];
        const da = (ax - mx) * dx + (ay - my) * dy, db = (bx - mx) * dx + (by - my) * dy;
        if (da <= 0) next.push(ax, ay);
        if (da * db < 0) { const t = da / (da - db); next.push(ax + (bx - ax) * t, ay + (by - ay) * t); }
      }
      poly = next;
    }
    // drop slivers so corners stay simple
    const clean: Pts = [];
    for (let v = 0; v < poly.length; v += 2) { const p = (v + poly.length - 2) % poly.length; if (Math.hypot(poly[v] - poly[p], poly[v + 1] - poly[p + 1]) > 3) clean.push(poly[v], poly[v + 1]); }
    out.push({ x, y, pts: clean.length >= 6 ? clean : poly });
  }
  return out;
}
