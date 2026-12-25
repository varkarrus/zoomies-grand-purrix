// Drawing tools for the sprite atlas: brush strokes, blobs and the distance transform that turns a drawing into a
// resolution-independent shape. A sprite is four drawings on top of each other, stored as distance fields:
//   body (silhouette), shade (where the cel shadow falls), line (ink inside the shape), accent (second colour / highlight).

export type Pt = readonly [number, number];

export const CELL = 128; // pixels per sprite; drawings use coordinates -64..64, y down, and should stay within +-48
const SPREAD = 16; // distance range stored on either side of an edge, in cell pixels

/** Everything winds clockwise, so that overlapping shapes joined into one path add up instead of punching holes. */
function clockwise(pts: readonly Pt[]): readonly Pt[] {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a < 0 ? [...pts].reverse() : pts;
}

/** Closed smooth curve through the points. `t` = 0 polygon .. 1 round. */
export function blob(ring: readonly Pt[], t = 1): Path2D {
  const pts = clockwise(ring), p = new Path2D(), n = pts.length, k = t / 6;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]);
  }
  p.closePath();
  return p;
}

export function poly(ring: readonly Pt[]): Path2D {
  const p = new Path2D();
  clockwise(ring).forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
  p.closePath();
  return p;
}

/** Points along a smooth open curve through `pts`. */
export function curve(pts: readonly Pt[], sub = 10): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < sub; j++) {
      const t = j / sub, t2 = t * t, t3 = t2 * t;
      const f = (q: number, r: number, s: number, u: number) => 0.5 * (2 * r + (s - q) * t + (2 * q - 5 * r + 4 * s - u) * t2 + (3 * r - q - 3 * s + u) * t3);
      out.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Points on an ellipse arc, angles in degrees, 0 = right, 90 = down. */
export function arcPts(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as const; });
}

/** Full width of a stroke at t = 0..1 along it. */
export type Width = number | ((t: number) => number);
/** Pointed at both ends. */
export const lens = (w: number, p = 0.7): Width => (t) => w * Math.pow(Math.max(0, 4 * t * (1 - t)), p);
/** Thick start, pointed end. */
export const tail = (w: number, p = 0.8): Width => (t) => w * Math.pow(1 - t, p);
/** Straight flare from one width to another. */
export const flare = (a: number, b: number): Width => (t) => a + (b - a) * t;

/** One brush stroke as a single outline (overlapping pieces would leave hairline seams in the distance field). */
export function brush(line: readonly Pt[], width: Width, round = true): Path2D {
  const w = typeof width === 'number' ? () => width : width;
  const n = line.length, L: Pt[] = [], R: Pt[] = [];
  let total = 0; const at = [0];
  for (let i = 1; i < n; i++) at.push((total += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])));
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const h = w(at[i] / (total || 1)) / 2;
    L.push([line[i][0] + ty * h, line[i][1] - tx * h]); R.push([line[i][0] - ty * h, line[i][1] + tx * h]);
  }
  const p = new Path2D();
  p.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) p.lineTo(L[i][0], L[i][1]);
  const cap = (c: Pt, from: Pt, r: number) => { if (round && r > 0.4) { const a = Math.atan2(from[1] - c[1], from[0] - c[0]); p.arc(c[0], c[1], r, a, a + Math.PI); } };
  cap(line[n - 1], L[n - 1], w(1) / 2);
  for (let i = n - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]);
  cap(line[0], R[0], w(0) / 2);
  p.closePath();
  return p;
}

/** Several shapes as one path, so that their union has no inner edges. */
export function join(...paths: Path2D[]): Path2D { const p = new Path2D(); for (const q of paths) p.addPath(q); return p; }
export function circle(x: number, y: number, r: number, ry = r, rot = 0): Path2D { const p = new Path2D(); p.ellipse(x, y, r, ry, rot, 0, Math.PI * 2); return p; }
export function moved(path: Path2D, dx: number, dy: number, sx = 1, sy = sx, rot = 0): Path2D {
  const p = new Path2D(); p.addPath(path, new DOMMatrix().translateSelf(dx, dy).rotateSelf(rot).scaleSelf(sx, sy)); return p;
}

type Layer = 0 | 1 | 2 | 3;

/** Four little canvases, one per layer of a sprite. */
export class Pen {
  private ctx: CanvasRenderingContext2D[] = [];
  private used = [false, false, false, false];
  constructor() {
    for (let i = 0; i < 4; i++) {
      const c = document.createElement('canvas'); c.width = c.height = CELL;
      this.ctx.push(c.getContext('2d', { willReadFrequently: true })!);
    }
  }
  begin(): void {
    for (const c of this.ctx) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, CELL, CELL); c.setTransform(1, 0, 0, 1, CELL / 2, CELL / 2); c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineCap = 'round'; }
    this.used.fill(false);
  }
  private add(i: Layer, p: Path2D, soften = 0): void { const c = this.ctx[i]; this.used[i] = true; c.fill(p); if (soften) { c.lineWidth = soften; c.stroke(p); } }
  private cut(i: Layer, p: Path2D, soften = 0): void { const c = this.ctx[i]; c.globalCompositeOperation = 'destination-out'; c.fill(p); if (soften) { c.lineWidth = soften; c.stroke(p); } c.globalCompositeOperation = 'source-over'; }
  /** `soften` rounds the corners by growing the shape with a round brush of that width. */
  body(p: Path2D, soften = 0): this { this.add(0, p, soften); return this; }
  shade(p: Path2D): this { this.add(1, p); return this; }
  line(p: Path2D): this { this.add(2, p); return this; }
  accent(p: Path2D): this { this.add(3, p); return this; }
  hole(p: Path2D): this { this.cut(0, p); return this; }
  unshade(p: Path2D): this { this.cut(1, p); return this; }
  /** Classic cel shading: the shape minus itself moved toward the light leaves a crescent. */
  crescent(p: Path2D, dx = -6, dy = -9, soften = 0): this { this.add(1, p, soften); this.cut(1, moved(p, dx, dy), soften); return this; }

  /** Writes the four distance fields as RGBA into `out` (stride in pixels). */
  finish(out: Uint8Array, x0: number, y0: number, stride: number): void {
    for (let l = 0; l < 4; l++) {
      if (!this.used[l]) { for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) out[((y0 + y) * stride + x0 + x) * 4 + l] = 0; continue; }
      distance(this.ctx[l].getImageData(0, 0, CELL, CELL).data, out, x0, y0, stride, l);
    }
  }
}

const INF = 1e20, FAR = (SPREAD + 2) ** 2, N2 = CELL * CELL; // FAR: the squared distance beyond which nothing is stored
const outer = new Float64Array(N2), inner = new Float64Array(N2);
const f = new Float64Array(CELL), z = new Float64Array(CELL + 1), v = new Uint16Array(CELL);

/** Exact Euclidean distance transform (Felzenszwalb & Huttenlocher), sub-pixel accurate thanks to the antialiased edge. */
function distance(img: Uint8ClampedArray, out: Uint8Array, x0: number, y0: number, stride: number, ch: number): void {
  for (let i = 0; i < N2; i++) {
    const a = img[i * 4 + 3] / 255;
    if (a <= 0) { outer[i] = FAR; inner[i] = 0; } else if (a >= 1) { outer[i] = 0; inner[i] = FAR; } else { const d = 0.5 - a; outer[i] = d > 0 ? d * d : 0; inner[i] = d < 0 ? d * d : 0; }
  }
  edt(outer); edt(inner);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    const i = y * CELL + x, d = Math.sqrt(inner[i]) - Math.sqrt(outer[i]);
    out[((y0 + y) * stride + x0 + x) * 4 + ch] = Math.max(0, Math.min(255, Math.round((0.5 + d / (2 * SPREAD)) * 255)));
  }
}
function edt(g: Float64Array): void {
  for (let x = 0; x < CELL; x++) edt1(g, x, CELL);
  for (let y = 0; y < CELL; y++) edt1(g, y * CELL, 1);
}
/** One row or column. Far pixels and the inside of a run of zeros can never be the nearest one for anybody: skipping them saves most of the work. */
function edt1(g: Float64Array, off: number, step: number): void {
  let k = -1;
  for (let q = 0; q < CELL; q++) f[q] = g[off + q * step];
  for (let q = 0; q < CELL; q++) {
    const h = f[q]; if (h >= FAR || (h === 0 && (q === 0 || f[q - 1] === 0) && (q === CELL - 1 || f[q + 1] === 0))) continue;
    let s = -INF;
    for (; k >= 0; k--) { const r = v[k]; s = (h - f[r] + q * q - r * r) / (q - r) / 2; if (s > z[k]) break; s = -INF; }
    k++; v[k] = q; z[k] = s;
  }
  if (k < 0) return;
  z[k + 1] = INF;
  for (let q = 0, i = 0; q < CELL; q++) { while (z[i + 1] < q) i++; if (f[q] > 0) { const r = v[i], d = q - r; g[off + q * step] = Math.min(FAR, f[r] + d * d); } }
}
