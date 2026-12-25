// The sign painter: sets lettering, cuts boards to shape and paints designs on 2D canvases. signs.ts turns the results into meshes.
//
// Paint works like screen printing. Each design is separated into three inks (red = lettering, green = border, blue = line work:
// shadows outside the letters, shine inside them) and the shader prints it in the sign's own colours.
import * as THREE from 'three';
import type { SignData } from '../core/types.ts';
import { Rng } from '../core/rng.ts';
import { dots, flatten, glyph, ICONS, inset, isDrawn, norm, type P2, type Poly } from './glyphs.ts';

type Font = NonNullable<SignData['font']>;
export type Ctx = CanvasRenderingContext2D;

// ------------------------------------------------------------------------------------------------------------ measuring

/** The game loads the real display face; until then the drawn alphabet with a very fat pen stands in. */
const FACE = '"Bagel Fat One"';
const SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif';
const ANY = '"Yu Gothic", "Hiragino Sans", "Noto Sans JP", "Segoe UI", sans-serif';

/** Units of the drawn alphabet per capital. */
export const CAP = 70;

let ruler: Ctx | null = null;
/** A context that only ever measures. */
const probe = (): Ctx => (ruler ??= document.createElement('canvas').getContext('2d')!);

const sizes = new Map<string, number>();
/** Font size that makes capitals CAP units tall. */
function sizeFor(css: string): number {
  const known = sizes.get(css);
  if (known) return known;
  const c = probe();
  c.font = css.replace('SIZE', '100px');
  const size = (100 * CAP) / (c.measureText('H').actualBoundingBoxAscent || 70);
  sizes.set(css, size);
  return size;
}
const fontOf = (css: string): string => css.replace('SIZE', `${sizeFor(css)}px`);

function hasFace(): boolean {
  const c = probe(), width = (font: string) => { c.font = font; return c.measureText('Zoomies Purr').width; };
  // an unknown face is skipped silently, and then the line is exactly as wide as in the fallback alone
  return width(`60px ${FACE}, monospace`) !== width('60px monospace') || width(`60px ${FACE}, serif`) !== width('60px serif');
}

/** If the display face is still on its way: calls `repaint` when it is there. If it never comes, the stand-in stays. */
export function whenFaceArrives(repaint: () => void): void {
  if (hasFace()) return;
  document.fonts.load(`40px ${FACE}`).then(() => {
    if (!hasFace()) return;
    sizes.clear();
    repaint();
  }, () => {});
}

/** Which way a line of text gets drawn. */
type Hand = { kind: 'drawn'; pen: number } | { kind: 'type'; css: string; track: number } | { kind: 'dots' };

const PEN: Record<Font, number> = { display: 21, brush: 13, hand: 12.5, serif: 8, pixel: 12.5 };

function handFor(font: Font, text: string, glow: boolean): Hand {
  if (font === 'pixel') return { kind: 'dots' };
  if (font === 'serif' && !glow) return { kind: 'type', css: `bold SIZE ${SERIF}`, track: 5 };
  if (font === 'display' && !glow && hasFace()) return { kind: 'type', css: `SIZE ${FACE}, ${ANY}`, track: 1 };
  if (!isDrawn(text)) return { kind: 'type', css: `900 SIZE ${ANY}`, track: 3 };
  return { kind: 'drawn', pen: PEN[font] };
}

interface Letter { ch: string; x: number; w: number }
interface Line { letters: Letter[]; w: number; /** Ink above and below the baseline. */ top: number; bottom: number; hand: Hand }

/** Sets one line at CAP size. */
function setLine(text: string, font: Font, glow: boolean): Line {
  const hand = handFor(font, text, glow), letters: Letter[] = [];
  let x = 0, top = 0, bottom = 0;
  if (hand.kind === 'type') {
    const c = probe(), all = [...text], width = (s: string) => c.measureText(s).width;
    c.font = fontOf(hand.css);
    all.forEach((ch, i) => {
      const next = all[i + 1], w = next ? width(ch + next) - width(next) : width(ch); // so that pairs stay kerned
      letters.push({ ch, x, w });
      x += w + (next ? hand.track : 0);
    });
    const ink = c.measureText(text);
    top = ink.actualBoundingBoxAscent;
    bottom = Math.max(0, ink.actualBoundingBoxDescent);
  } else if (hand.kind === 'dots') {
    for (const ch of text) { letters.push({ ch, x, w: 50 }); x += ch === ' ' ? 40 : 60; }
    x -= 10;
    top = CAP;
  } else {
    const extra = hand.pen > 16 ? hand.pen * 0.5 : 0; // fat letters need elbow room
    for (const ch of text) {
      const g = glyph(ch)!;
      letters.push({ ch, x, w: g.w });
      x += g.w + extra;
      for (const { pts } of g.polys) for (let i = 1; i < pts.length; i += 2) {
        top = Math.max(top, -pts[i]);
        bottom = Math.max(bottom, pts[i]);
      }
    }
    x -= extra;
    top += hand.pen / 2;
    bottom += hand.pen / 2;
  }
  return { letters, w: Math.max(1, x), top: top || CAP, bottom, hand };
}

// --------------------------------------------------------------------------------------------------------------- layout

/** A line in place: `k` world units per lettering unit, (x, y) the start of its baseline, y down, origin in the middle of the sign. */
export interface Placed { line: Line; k: number; x: number; y: number }
export interface Layout { lines: Placed[]; icon: { x: number; y: number; size: number } | null }

/** Show-card setting: every line grows toward the full width, but no line shouts more than 1.7 times louder than another. */
function layoutText(text: string, font: Font, glow: boolean, x0: number, y0: number, W: number, H: number): Placed[] {
  const lines = text.split('\n').filter((t) => t.trim()).map((t) => setLine(t.trim(), font, glow));
  if (!lines.length) return [];
  const full = lines.map((l) => W / l.w), quietest = Math.min(...full), ks = full.map((k) => Math.min(k, quietest * 1.7));
  const gap = 17, between = (i: number) => Math.min(ks[i], ks[i - 1]);
  const tall = lines.reduce((sum, l, i) => sum + (l.top + l.bottom) * ks[i] + (i ? gap * between(i) : 0), 0);
  const fit = Math.min(1, H / tall);
  let y = y0 - (tall * fit) / 2;
  return lines.map((line, i) => {
    const k = ks[i] * fit;
    if (i) y += gap * fit * between(i);
    const base = y + line.top * k;
    y = base + line.bottom * k;
    return { line, k, x: x0 - (line.w * k) / 2, y: base };
  });
}

const pointsLeft = (s: SignData): boolean => s.icon === 'arrowL';
const tipOf = (w: number, h: number): number => Math.min(h * 0.45, w * 0.3);

/** Made to be read from both sides, without a board between them: solid letters in the air. */
export const hangsFree = (s: SignData): boolean => !!s.double && !s.bg;

export function layoutSign(s: SignData): Layout {
  const [w, h] = s.size, m = Math.min(w, h), font = s.font ?? 'display', glow = !!s.glow;
  const oval = s.shape === 'circle' || s.shape === 'cloud' || s.shape === 'shield', framed = !!s.bg || !!s.border;
  const pad = framed ? Math.min(0.75, m * (oval || s.shape === 'round' ? 0.17 : 0.14)) : m * (hangsFree(s) ? 0.06 : 0.02);
  const H = h - pad * 2, cy = s.shape === 'shield' ? -h * 0.05 : 0;
  let W = w - pad * 2 - (oval ? w * 0.09 : 0), cx = 0;
  if (s.shape === 'arrow') { // the words keep out of the tip
    W -= tipOf(w, h) * 0.75;
    cx = (pointsLeft(s) ? 1 : -1) * tipOf(w, h) * 0.3;
  }

  if (!s.icon || s.icon === 'chevrons') return { lines: s.text ? layoutText(s.text, font, glow, cx, cy, W, H) : [], icon: null };
  if (!s.text) return { lines: [], icon: { x: cx, y: cy, size: Math.min(W, H) } };

  if (W / H <= 1.5) { // the picture above the words
    const size = Math.min(W, H * 0.56), gap = H * 0.05;
    const lines = layoutText(s.text, font, glow, cx, cy + (size + gap) / 2, W, H - size - gap);
    return { lines, icon: { x: cx, y: cy - (H - size) / 2, size } };
  }

  // the picture beside the words, on the side it points to
  const size = Math.min(H, W * 0.34), gap = size * 0.16, first = s.icon !== 'arrow' && s.icon !== 'arrowR';
  const lines = layoutText(s.text, font, glow, 0, cy, W - size - gap, H), used = Math.max(0, ...lines.map((l) => l.line.w * l.k));
  const left = cx - W / 2, free = (W - size - gap - used) / 2;
  const middle = first ? left + free + size + gap + used / 2 : left + free + used / 2;
  for (const l of lines) l.x += middle;
  return { lines, icon: { x: first ? left + free + size / 2 : left + free + used + gap + size / 2, y: cy, size } };
}

/** Repeating chevrons that fill the board, pointing right. */
export function chevronRow(w: number, h: number, pad: number): { x: number; size: number }[] {
  const size = h - pad * 2, n = Math.max(1, Math.round((w - pad * 2 + size * 0.12) / (size * 0.62))), step = (w - pad * 2) / n;
  return Array.from({ length: n }, (_, i) => ({ x: -w / 2 + pad + step * (i + 0.5), size }));
}

// ------------------------------------------------------------------------------------------------------------- outlines

export const frameWidth = (s: SignData): number => Math.max(0.05, Math.min(0.42, Math.min(s.size[0], s.size[1]) * 0.062));

const SHIELD = 'M1 -.84C1.04 -.1 .94 .56 0 1C-.94 .56 -1.04 -.1 -1 -.84C-.62 -.76 -.25 -.84 0 -1C.25 -.84 .62 -.76 1 -.84Z';

/** Board outline in world units, y down, clockwise on screen. Nothing is perfectly square in a cat's world. */
export function boardOutline(s: SignData, rnd: Rng): P2[] {
  const [w, h] = s.size, x = w / 2, y = h / 2, m = Math.min(w, h), pts: P2[] = [];
  const wonky = () => rnd.range(-1, 1) * m * 0.012;
  const corner = (cx: number, cy: number, r: number, from: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = from + (i / n) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  const around = (n: number, reach: (a: number) => number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, r = reach(a);
      pts.push([Math.cos(a) * x * r, Math.sin(a) * y * r]);
    }
  };
  switch (s.shape) {
    case 'circle':
      around(Math.min(56, Math.max(28, Math.round(m * 9))), () => 1);
      break;
    case 'cloud': {
      const lobes = Math.max(8, Math.round((w + h) / m * 3.4));
      around(lobes * 6, (a) => 0.9 + 0.1 * Math.abs(Math.sin((a * lobes) / 2)));
      break;
    }
    case 'round': {
      const r = m * 0.3;
      corner(x - r, y - r, r, 0, 6);
      corner(-x + r, y - r, r, Math.PI / 2, 6);
      corner(-x + r, -y + r, r, Math.PI, 6);
      corner(x - r, -y + r, r, -Math.PI / 2, 6);
      break;
    }
    case 'arrow': {
      const tip = tipOf(w, h), b = y * 0.86;
      pts.push([x, 0], [x - tip, y], [x - tip * 1.04, b]);
      pts.push([-x + wonky(), b + wonky()], [-x + h * 0.14, wonky()], [-x + wonky(), -b + wonky()]); // a notched tail
      pts.push([x - tip * 1.04, -b], [x - tip, -y]);
      return pointsLeft(s) ? pts.map(([a, c]): P2 => [-a, c]).reverse() : pts;
    }
    case 'shield': {
      const shield = flatten(SHIELD, 0.14)[0].pts;
      for (let i = 0; i < shield.length; i += 2) pts.push([shield[i] * x, shield[i + 1] * y]);
      break;
    }
    default: {
      const r = m * 0.045;
      corner(x - r + wonky(), y - r + wonky(), r, 0, 2);
      corner(-x + r + wonky(), y - r + wonky(), r, Math.PI / 2, 2);
      corner(-x + r + wonky(), -y + r + wonky(), r, Math.PI, 2);
      corner(x - r + wonky(), -y + r + wonky(), r, -Math.PI / 2, 2);
    }
  }
  return pts;
}

// ------------------------------------------------------------------------------------------------------- brushes and films

function sheet(): Ctx {
  const c = document.createElement('canvas').getContext('2d')!;
  c.lineCap = c.lineJoin = 'round';
  return c;
}

/** Runs `draw` in plain pixels, whatever the scale of the context. */
function inPixels(c: Ctx, draw: () => void): void {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  draw();
  c.restore();
}

/** Turns everything on a transparent film into one flat colour. */
function dye(film: Ctx, color: string): void {
  inPixels(film, () => {
    film.globalCompositeOperation = 'source-in';
    film.fillStyle = color;
    film.fillRect(0, 0, film.canvas.width, film.canvas.height);
  });
}

/** Three transparent films, one per ink, painted white at double size and then printed into the atlas. */
export class Films {
  readonly ink = sheet();
  readonly edge = sheet();
  readonly line = sheet();
  private tmp = sheet();
  private k = 1;

  /** Clean films for a design of w x h world units at `k` pixels per unit, origin in the middle. */
  begin(w: number, h: number, k: number): void {
    this.k = k;
    const W = Math.ceil(w * k), H = Math.ceil(h * k);
    for (const c of [this.ink, this.edge, this.line, this.tmp]) {
      c.canvas.width = W;
      c.canvas.height = H;
      c.lineCap = c.lineJoin = 'round';
      c.fillStyle = c.strokeStyle = '#fff';
      c.setTransform(k, 0, 0, k, W / 2, H / 2);
    }
  }

  /** Prints the films into the rectangle, each into its own colour channel. */
  print(out: Ctx, x: number, y: number, w: number, h: number): void {
    out.save();
    out.globalCompositeOperation = 'lighten';
    out.imageSmoothingQuality = 'high';
    for (const [film, channel] of [[this.ink, '#f00'], [this.edge, '#0f0'], [this.line, '#00f']] as const) {
      dye(film, channel);
      out.drawImage(film.canvas, x, y, w, h);
    }
    out.restore();
  }

  /** Paint covers seams and grain. */
  cover(): void {
    const { line, ink } = this;
    inPixels(line, () => {
      line.globalCompositeOperation = 'destination-out';
      line.drawImage(ink.canvas, 0, 0);
    });
  }

  /**
   * Depth for whatever has been lettered so far: an extruded shadow to the lower right outside the letters, a crescent of shine
   * along their upper left inside. `d` in world units.
   */
  emboss(d: number, shine: boolean): void {
    const { tmp, line } = this, ink = this.ink.canvas, px = d * this.k, s = px * 0.62;
    inPixels(tmp, () => {
      tmp.clearRect(0, 0, ink.width, ink.height);
      for (let i = 1; i <= 6; i++) tmp.drawImage(ink, (px * i) / 6, (px * i) / 6);
      tmp.globalCompositeOperation = 'destination-out';
      tmp.drawImage(ink, 0, 0);
    });
    inPixels(line, () => line.drawImage(tmp.canvas, 0, 0));
    if (!shine) return;
    inPixels(tmp, () => {
      tmp.clearRect(0, 0, ink.width, ink.height);
      tmp.drawImage(ink, 0, 0);
      tmp.globalCompositeOperation = 'destination-out';
      tmp.drawImage(ink, s, s * 1.15);
      tmp.globalCompositeOperation = 'destination-in';
      tmp.drawImage(ink, -s * 0.55, -s * 0.55);
    });
    inPixels(line, () => line.drawImage(tmp.canvas, s * 0.45, s * 0.45));
  }
}

function trace(c: Ctx, polys: Poly[], k = 1, x = 0, y = 0): void {
  c.beginPath();
  for (const { pts, closed } of polys) {
    c.moveTo(pts[0] * k + x, pts[1] * k + y);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] * k + x, pts[i + 1] * k + y);
    if (closed) c.closePath();
  }
}

function traceOutline(c: Ctx, pts: P2[]): void {
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.closePath();
}

function strokeOutline(c: Ctx, pts: P2[], width: number): void {
  traceOutline(c, pts);
  c.lineWidth = width;
  c.stroke();
}

function fillDot(c: Ctx, x: number, y: number, r: number): void {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}

/** A loaded brush: presses down at the start, thins with speed, runs dry and splits into bristles at the end. */
function brushStroke(c: Ctx, p: Poly, pen: number, rnd: Rng, dry: boolean): void {
  const P = p.pts, n = P.length / 2, len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1]));
  const L = len[n - 1];
  if (L < pen * 0.24) { // a dot: one press
    c.beginPath();
    c.ellipse(P[0], P[1], pen * 0.62, pen * 0.5, 0.6, 0, 7);
    c.fill();
    return;
  }

  /** Place and direction after a distance `d`, running on a little past the end. */
  const at = (d: number): [number, number, number, number] => {
    let i = 1;
    while (i < n - 1 && len[i] < d) i++;
    const x = P[i * 2 - 2], y = P[i * 2 - 1], dx = P[i * 2] - x, dy = P[i * 2 + 1] - y, [tx, ty] = norm(dx, dy);
    const t = Math.max(0, Math.min(1.2, (d - len[i - 1]) / (len[i] - len[i - 1] || 1)));
    return [x + dx * t, y + dy * t, tx, ty];
  };
  const wobble = rnd.range(0, 9);
  /** Half the width of the paint at the fraction `t`, moving toward (tx, ty). */
  const width = (t: number, tx: number, ty: number) => {
    const press = 1.12 - 0.55 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.45;
    const tip = Math.min(1, 0.62 + t * 7) * Math.min(1, 0.3 + (1 - t) * 4.2);
    const slant = 0.78 + 0.34 * Math.abs(tx * 0.5 + ty * 0.86);
    return (pen / 2) * press * tip * slant * (1 + 0.07 * Math.sin(t * 23 + wobble));
  };

  const steps = Math.max(6, Math.ceil(L / (pen * 0.24))), one: P2[] = [], other: P2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y, tx, ty] = at(t * L), w = width(t, tx, ty);
    one.push([x - ty * w, y + tx * w]);
    other.push([x + ty * w, y - tx * w]);
  }
  const [ex, ey, etx, ety] = at(L), [sx, sy, stx, sty] = at(0);
  const start: P2 = [sx - stx * pen * 0.32, sy - sty * pen * 0.32], end: P2 = [ex + etx * pen * 0.25, ey + ety * pen * 0.25];
  traceOutline(c, [start, ...one, end, ...other.reverse()]);
  c.fill();
  if (!dry || L < pen * 1.6) return;

  c.save();
  c.globalCompositeOperation = 'destination-out'; // streaks where the paint ran out
  for (let q = L > pen * 4 ? 5 : 2; q > 0; q--) {
    const off = rnd.range(-0.75, 0.75), t0 = rnd.range(0.5, 0.82), t1 = Math.min(1.06, t0 + rnd.range(0.16, 0.42));
    c.lineWidth = pen * rnd.range(0.03, 0.07);
    c.beginPath();
    for (let i = 0; i <= 8; i++) {
      const t = t0 + ((t1 - t0) * i) / 8, [x, y, tx, ty] = at(t * L), w = width(Math.min(1, t), tx, ty) * off;
      c.lineTo(x - ty * w, y + tx * w);
    }
    c.stroke();
  }
  c.restore();
}

/** How much the letters of a hand dance on the line. */
const LIVELY: Record<Font, number> = { display: 1, brush: 0.8, hand: 0.6, serif: 0, pixel: 0 };

/** One line of lettering in the hand of its font. Everything in world units; `fat` thickens it (for outlines). */
function letter(c: Ctx, { line, k, x, y }: Placed, font: Font, rnd: Rng, fat = 0): void {
  const { hand } = line, lively = LIVELY[font];
  for (const { ch, x: at, w } of line.letters) {
    if (ch === ' ') continue;
    const turn = rnd.range(-1, 1) * 0.05 * lively, hop = rnd.range(-1, 1) * 2.6 * lively, s = 1 + rnd.range(-0.035, 0.035) * lively;
    c.save();
    c.translate(x + (at + w / 2) * k, y + hop * k);
    c.rotate(turn);
    c.scale(k * s, k * s);
    if (hand.kind === 'type') {
      c.font = fontOf(hand.css);
      c.fillText(ch, -w / 2, 0);
      if (fat) { c.lineWidth = (fat * 2) / k; c.strokeText(ch, -w / 2, 0); }
    } else if (hand.kind === 'dots') {
      const g = fat / k;
      for (const [col, row] of dots(ch)) c.fillRect(col * 10 - 25 + 0.6 - g, row * 10 - 70 + 0.6 - g, 8.8 + g * 2, 8.8 + g * 2);
    } else {
      const { polys } = glyph(ch)!, pen = hand.pen + (fat * 2) / k;
      c.translate(-w / 2, 0);
      if (font === 'brush') for (const p of polys) brushStroke(c, p, pen, rnd, !fat);
      else { trace(c, polys); c.lineWidth = pen; c.stroke(); }
    }
    c.restore();
  }
}

// ------------------------------------------------------------------------------------------------------------- designs

function paintIcon(f: Films, name: string, x: number, y: number, size: number): void {
  const k = size / 100;
  for (const layer of ICONS[name] ?? []) {
    if (layer.tube === 'only') continue;
    const polys = flatten(layer.d, 2.5);
    const put = (c: Ctx) => {
      trace(c, polys, k, x, y);
      if (layer.line) { c.lineWidth = layer.line * k; c.stroke(); } else c.fill('nonzero');
    };
    if (layer.as === 'main') { put(f.ink); continue; }
    f.ink.save();
    f.ink.globalCompositeOperation = 'destination-out';
    put(f.ink);
    f.ink.restore();
    if (layer.as === 'accent') put(f.edge);
  }
}

function paintFrame(f: Films, font: Font, out: P2[], band: number, rnd: Rng): void {
  const { edge, line } = f;
  if (font === 'serif') { // a double rule
    strokeOutline(edge, inset(out, band * 0.95), band * 0.5);
    strokeOutline(edge, inset(out, band * 1.65), band * 0.17);
  } else if (font === 'brush') { // once around by hand, overlapping where it began
    const path = inset(out, band * 1.05), pts: number[] = [];
    for (const [x, y] of [...path, path[0], path[1 % path.length]]) pts.push(x, y);
    for (let i = 0; i < pts.length; i++) pts[i] += rnd.range(-1, 1) * band * 0.1;
    brushStroke(edge, { pts, closed: false }, band * 0.95, rnd, false);
  } else {
    strokeOutline(edge, out, band * 2);
    strokeOutline(line, inset(out, band * 1.12), band * 0.2);
  }
}

function paintPlanks(c: Ctx, w: number, h: number, rnd: Rng): void {
  const m = Math.min(w, h), planks = Math.max(1, Math.round(h / Math.max(1.3, m * 0.42)));
  for (let i = 1; i < planks; i++) {
    const y = -h / 2 + (h * i) / planks;
    c.beginPath();
    for (let q = 0; q <= 10; q++) c.lineTo(-w / 2 + (w * q) / 10, y + rnd.range(-1, 1) * m * 0.006);
    c.lineWidth = m * 0.014;
    c.stroke();
  }
  for (let i = 0; i < planks * 3; i++) { // grain
    const x = rnd.range(-w / 2, w / 2), y = rnd.range(-h / 2, h / 2), l = rnd.range(0.12, 0.3) * w;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + l / 2, y + rnd.range(-1, 1) * m * 0.03, x + l, y);
    c.lineWidth = m * 0.006;
    c.stroke();
  }
}

/** What the carpenter leaves behind: frame, seams, grain and nails. */
function paintBoard(f: Films, s: SignData, out: P2[], rnd: Rng): void {
  const [w, h] = s.size, m = Math.min(w, h), font = s.font ?? 'display', band = frameWidth(s), { line } = f;
  const square = (s.shape ?? 'rect') === 'rect', round = s.shape === 'round', frame = !!s.border && !s.glow;
  if (frame) paintFrame(f, font, out, band, rnd);
  if (square && !s.glow && (font === 'hand' || font === 'brush')) {
    line.save();
    traceOutline(line, inset(out, s.border ? band * 1.1 : 0));
    line.clip();
    paintPlanks(line, w, h, rnd);
    line.restore();
  }
  if (m > 0.9 && (square || round)) {
    const off = band * (frame ? 0.5 : 0.95) + m * 0.012, more = round ? m * 0.09 : 0, r = Math.min(0.09, m * 0.02);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) fillDot(line, a * (w / 2 - off - more), b * (h / 2 - off - more), r);
  }
}

/** A rule and a diamond left and right of short centred lines. */
function paintOrnaments(c: Ctx, lines: Placed[], w: number, m: number): void {
  for (const l of lines) {
    const used = l.line.w * l.k, room = (w - used) / 2 - m * 0.2, len = Math.min(room - m * 0.1, w * 0.16), y = l.y - l.k * CAP * 0.42;
    if (len < m * 0.14) continue;
    for (const q of [-1, 1]) {
      const x = q * (used / 2 + m * 0.1), r = m * 0.034;
      c.lineWidth = m * 0.016;
      c.beginPath();
      c.moveTo(x + q * m * 0.07, y);
      c.lineTo(x + q * len, y);
      c.stroke();
      traceOutline(c, [[x + q * m * 0.05 - r, y], [x + q * m * 0.05, y - r], [x + q * m * 0.05 + r, y], [x + q * m * 0.05, y + r]]);
      c.fill();
    }
  }
}

/** The sign painter's own mark in the corner. */
function paintMark(c: Ctx, x: number, y: number, size: number): void {
  for (const layer of ICONS.paw) { trace(c, flatten(layer.d, 6), size / 100, x, y); c.fill(); }
}

/** Paints one design: board trimmings, then lettering. `out` is the outline of the board, `seed` makes it always come out the same. */
export function paintSign(f: Films, s: SignData, out: P2[], seed: string): void {
  const [w, h] = s.size, m = Math.min(w, h), font = s.font ?? 'display', board = !!s.bg, band = frameWidth(s);
  const { lines, icon } = layoutSign(s);
  /** Always with fresh dice, so an outline hits exactly the letters it belongs to. */
  const words = (c: Ctx, fat = 0) => { for (const l of lines) letter(c, l, font, new Rng(seed), fat); };

  if (board) paintBoard(f, s, out, new Rng(seed));
  if (s.icon === 'chevrons') {
    for (const c of chevronRow(w, h, s.border || board ? band * 1.5 : 0)) paintIcon(f, 'chevrons', c.x, 0, c.size);
  }
  if (s.glow) { // painted letters under the tubes; everything else is glass
    if (font === 'display') words(f.ink);
    return;
  }

  const depth = Math.min(m * 0.05, ...lines.map((l) => l.k * CAP * 0.11), icon ? icon.size * 0.055 : 9);
  if (icon) paintIcon(f, s.icon!, icon.x, icon.y, icon.size);
  words(f.ink);
  f.cover();
  if (font === 'display') {
    f.emboss(depth, true);
    if (!board && s.border) words(f.edge, depth * 1.1);
  } else if (font === 'serif' && board) {
    f.emboss(depth * 0.55, false);
    paintOrnaments(f.edge, lines, w, m);
  } else if (!board && s.border) words(f.edge, depth * 0.9);
  if (icon && !lines.length && font !== 'display') f.emboss(depth * 0.8, false);
  if (board && m > 2.4 && (s.shape ?? 'rect') === 'rect') {
    paintMark(f.line, w / 2 - band * 1.7 - m * 0.04, h / 2 - band * 1.7 - m * 0.035, Math.min(0.34, m * 0.075));
  }
}

// ---------------------------------------------------------------------------------------------------------------- light

/** Three box blurs each way: as good as a Gaussian, and quick at any radius. */
function blur(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  let a = Float32Array.from(src), b = new Float32Array(w * h);
  const r = Math.max(1, Math.round(sigma)), k = 1 / (r * 2 + 1);
  for (let pass = 0; pass < 6; pass++) {
    const across = pass % 2 === 0, n = across ? w : h, rows = across ? h : w, step = across ? 1 : w, next = across ? w : 1;
    for (let j = 0; j < rows; j++) {
      const o = j * next;
      let sum = 0;
      for (let i = 0; i <= r && i < n; i++) sum += a[o + i * step];
      for (let i = 0; i < n; i++) {
        b[o + i * step] = sum * k;
        if (i + r + 1 < n) sum += a[o + (i + r + 1) * step];
        if (i - r >= 0) sum -= a[o + (i - r) * step];
      }
    }
    [a, b] = [b, a];
  }
  return a;
}

/** A light in front of a board: a bent tube, or a lamp display as one softly shining block. */
export interface Glow { tubes: { p: Poly; r: number }[]; block: P2 | null }

/**
 * How the light of the tubes falls off: a tight glow and a wide one, both properly blurred, fading out before the edge of the quad.
 * W x H is the size in the world, w x h the room in the sheet.
 */
export function paintHalo(out: Ctx, x: number, y: number, w: number, h: number, W: number, H: number, glow: Glow): void {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!, k = w / W;
  c.canvas.width = w;
  c.canvas.height = h;
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = c.strokeStyle = '#fff';
  c.translate(w / 2, h / 2);
  c.scale(k, k);
  if (glow.block) {
    const [bw, bh] = glow.block;
    c.globalAlpha = 0.5;
    c.beginPath();
    c.roundRect(-bw / 2 + 0.3, -bh / 2 + 0.3, bw - 0.6, bh - 0.6, 0.3);
    c.fill();
  }
  for (const t of glow.tubes) { trace(c, [t.p]); c.lineWidth = t.r * 2.4; c.stroke(); }

  const img = c.getImageData(0, 0, w, h), light = new Float32Array(w * h), n = Math.min(W, H) * k;
  for (let i = 0; i < light.length; i++) light[i] = img.data[i * 4 + 3] / 255;
  const near = blur(light, w, h, n * 0.035), far = blur(near, w, h, n * 0.11);
  let top = 1e-3;
  for (let i = 0; i < light.length; i++) { light[i] = near[i] * 0.62 + far[i]; top = Math.max(top, light[i]); }
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) {
    const e = Math.min(1, Math.min(q, w - 1 - q, j, h - 1 - j) / (n * 0.14)), fade = e * e * (3 - 2 * e);
    img.data[i * 4] = 255 * Math.sqrt((light[i] / top) * fade);
    img.data[i * 4 + 1] = img.data[i * 4 + 2] = 0;
    img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  out.save();
  out.globalCompositeOperation = 'lighten';
  out.drawImage(c.canvas, x, y);
  out.restore();
}

// --------------------------------------------------------------------------------------------- pictures made of letters

/** Drops points of a line that are less than `tol` away from the straight way. */
function simplify(P: number[], tol: number): number[] {
  const n = P.length / 2;
  if (n < 3) return P;
  const keep = new Uint8Array(n), work = [0, n - 1];
  keep[0] = keep[n - 1] = 1;
  while (work.length) {
    const b = work.pop()!, a = work.pop()!, dx = P[b * 2] - P[a * 2], dy = P[b * 2 + 1] - P[a * 2 + 1], l = Math.hypot(dx, dy);
    let far = tol, at = -1;
    for (let i = a + 1; i < b; i++) {
      const ex = P[i * 2] - P[a * 2], ey = P[i * 2 + 1] - P[a * 2 + 1], d = l > 1e-6 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey);
      if (d > far) { far = d; at = i; }
    }
    if (at >= 0) { keep[at] = 1; work.push(a, at, at, b); }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(P[i * 2], P[i * 2 + 1]);
  return out;
}

/** Marching squares: which sides of a cell the contour connects, for each combination of filled corners. */
const CONTOUR: Record<number, [number, number][]> = {
  1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 2], [1, 0]], 6: [[0, 2]], 7: [[3, 2]],
  8: [[2, 3]], 9: [[2, 0]], 10: [[0, 3], [2, 1]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]],
};

/** Contour of a printed letter, taken from a small picture of it, in lettering units. For letters nobody has drawn. */
function traceType(ch: string, css: string): Poly[] {
  const N = 72, k = 0.72, left = 6, base = 82, c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  c.canvas.width = N;
  c.canvas.height = N;
  c.scale(k, k);
  c.font = fontOf(css);
  c.fillText(ch, left, base);
  const { data } = c.getImageData(0, 0, N, N);
  const cover = (x: number, y: number) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : data[(y * N + x) * 4 + 3] / 255);

  /** Name of the crossing on one side of a cell (0 top, 1 right, 2 bottom, 3 left); neighbours agree on it. */
  const places = new Map<string, P2>(), next = new Map<string, string>();
  const crossing = (x: number, y: number, side: number): string => {
    const ax = side === 1 ? x + 1 : x, ay = side === 2 ? y + 1 : y, bx = side === 3 ? x : x + 1, by = side === 0 ? y : y + 1;
    const key = `${ax},${ay},${bx},${by}`;
    if (!places.has(key)) {
      const a = cover(ax, ay), b = cover(bx, by), t = Math.abs(a - b) < 1e-3 ? 0.5 : (0.5 - a) / (b - a);
      places.set(key, [(ax + (bx - ax) * t) / k - left, (ay + (by - ay) * t) / k - base]);
    }
    return key;
  };
  const filled = (x: number, y: number, bit: number) => (cover(x, y) > 0.5 ? bit : 0);
  for (let y = -1; y < N; y++) for (let x = -1; x < N; x++) {
    const cell = filled(x, y, 1) | filled(x + 1, y, 2) | filled(x + 1, y + 1, 4) | filled(x, y + 1, 8);
    for (const [from, to] of CONTOUR[cell] ?? []) next.set(crossing(x, y, from), crossing(x, y, to));
  }

  const out: Poly[] = [];
  while (next.size) {
    const pts: number[] = [];
    let at = next.keys().next().value;
    while (at !== undefined) {
      const to = next.get(at);
      if (to === undefined) break;
      pts.push(...places.get(at)!);
      next.delete(at);
      at = to;
    }
    if (pts.length <= 16) continue; // specks
    const smooth = simplify([...pts, pts[0], pts[1]], 1.1);
    smooth.length -= 2;
    if (smooth.length >= 6) out.push({ pts: smooth, closed: true });
  }
  return out;
}

/** The centre lines of a letter for bending it from tube, with fewer corners than paint needs. */
export function tubeLines(ch: string, line: Line): Poly[] {
  if (ch === ' ') return [];
  const g = glyph(ch);
  if (g) return g.polys.map((p) => ({ closed: p.closed, pts: simplify(p.pts, 0.55) }));
  return line.hand.kind === 'type' ? traceType(ch, line.hand.css) : [];
}

const displays = new Map<string, boolean[]>();
/** A picture on a 16 x 16 dot display. */
export function iconDots(name: string): boolean[] {
  const known = displays.get(name);
  if (known) return known;
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  c.canvas.width = c.canvas.height = 64;
  c.translate(32, 32);
  c.scale(0.62, 0.62);
  c.fillStyle = c.strokeStyle = '#fff';
  c.lineCap = 'round';
  for (const layer of ICONS[name]) {
    if (layer.tube === 'only') continue;
    c.globalCompositeOperation = layer.as === 'main' ? 'source-over' : 'destination-out';
    trace(c, flatten(layer.d));
    if (layer.line) { c.lineWidth = Math.max(layer.line, 6); c.stroke(); } else c.fill();
  }
  const { data } = c.getImageData(0, 0, 64, 64);
  const lamps = Array.from({ length: 256 }, (_, i) => {
    const x0 = (i & 15) * 4, y0 = (i >> 4) * 4;
    let sum = 0;
    for (let y = y0; y < y0 + 4; y++) for (let x = x0; x < x0 + 4; x++) sum += data[(y * 64 + x) * 4 + 3];
    return sum > 16 * 118;
  });
  displays.set(name, lamps);
  return lamps;
}

// ---------------------------------------------------------------------------------------------------------- the banner

/**
 * Print for the cloth over the finish line: the title above, FINISH below, both between chequered ends. Two pictures in one
 * texture; the banner's shader picks one.
 */
export function paintBanner(title: string, w: number, h: number, cloth: string, ink: string): THREE.CanvasTexture {
  const k = Math.min(90, 1900 / w), W = Math.round(w * k), H = Math.round(h * k), check = H / 6;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H * 2;
  const g = c.getContext('2d', { alpha: false })!, films = new Films(), shine = sheet();
  const dark = new THREE.Color(cloth).multiplyScalar(0.55).getStyle();
  const light = new THREE.Color(ink).lerp(new THREE.Color('#ffffff'), 0.6).getStyle();
  const cols = Math.max(2, Math.round(Math.min(W * 0.13, H * 0.8) / check)), room = w - (cols * check * 2) / k;

  const half = (row: number, text: string, colors: { cloth: string; shadow: string; ink: string }) => {
    g.setTransform(1, 0, 0, 1, 0, row * H);
    g.fillStyle = colors.cloth;
    g.fillRect(0, 0, W, H);
    for (const right of [false, true]) for (let i = 0; i < cols; i++) for (let j = 0; j < 6; j++) {
      g.fillStyle = (i + j) % 2 ? '#fff7ea' : '#1d1830';
      g.fillRect(right ? W - (i + 1) * check : i * check, j * check, check + 0.5, check + 0.5);
    }
    const s: SignData = { pos: [0, 0, 0], quat: [0, 0, 0, 1], size: [room, h], text, font: 'display', fg: ink, bg: cloth };
    films.begin(room, h, k * 2);
    for (const l of layoutSign(s).lines) letter(films.ink, l, 'display', new Rng(text));
    films.emboss(h * 0.05, true);
    // the shine is the line work inside the letters; the films carry coverage only, so they get their colours by hand here
    shine.canvas.width = films.ink.canvas.width;
    shine.canvas.height = films.ink.canvas.height;
    shine.drawImage(films.line.canvas, 0, 0);
    shine.globalCompositeOperation = 'destination-in';
    shine.drawImage(films.ink.canvas, 0, 0);
    for (const [film, color, alpha] of [[films.line, colors.shadow, 1], [films.ink, colors.ink, 1], [shine, light, 0.85]] as const) {
      dye(film, color);
      g.globalAlpha = alpha;
      g.drawImage(film.canvas, cols * check, 0, room * k, H);
      g.globalAlpha = 1;
    }
  };
  const draw = () => {
    half(0, title, { cloth, shadow: dark, ink });
    half(1, 'FINISH!', { cloth: '#2a2140', shadow: '#0f0a1c', ink: '#ffd23f' });
  };
  draw();
  const t = new THREE.CanvasTexture(c);
  t.name = 'finish banner';
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  whenFaceArrives(() => { draw(); t.needsUpdate = true; });
  return t;
}
