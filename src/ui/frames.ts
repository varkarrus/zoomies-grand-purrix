// What a photograph can be stuck into: an instant photo, a postcard, a poster, a front page, a file card. Each is painted on a flat canvas in units of its
// own with a hole where the picture goes. The viewfinder lays that canvas over the running game, the finished picture has the photograph drawn in
// underneath: both are the same drawing, so what is seen is what is saved.
import { letters } from '../cats/adopted.ts';
import { catById } from '../cats/roster.ts';
import { Rng } from '../core/rng.ts';
import type { CatLook, CupId } from '../core/types.ts';
import type { Facts, Kind, Line } from './captions.ts';
import { ordinal } from './dom.ts';
import { CUP_LOOK } from './icons.ts';
import { pen, PRINT } from './pen.ts';
import { svgUrl } from './plate.ts';
import { catHead } from './portrait.ts';

type C = CanvasRenderingContext2D;
type Box = readonly [x: number, y: number, w: number, h: number];
/** What is written on it. `no`: decides everything that is left to chance, so that the same picture always has the same coffee stain. */
export interface Sheet { facts: Facts; line: Line; no: number; date: Date }
export interface Frame {
  id: string; name: string; note: string;
  /** Size in its own units, and where the picture shows through. None = the bare photograph. */
  size?: readonly [number, number]; hole?: Box;
  /** Which kind of line it wants, and the film that suits it. */
  words?: Kind; film?: string;
  paint?(c: C, s: Sheet): void;
}

const INK = '#2a1f3d', SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif', TIMES = '"Times New Roman", Times, "Noto Serif", serif', TYPE = '"Courier New", Courier, "Nimbus Mono PS", "Noto Sans Mono", monospace', FAT = '"Bagel Fat One", "Arial Rounded MT Bold", sans-serif', PLAIN = 'Nunito, "Trebuchet MS", sans-serif';
const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------------- lettering

/** Breaks a line into rows no wider than `w`. */
function rows(c: C, text: string, w: number): string[] {
  const out: string[] = []; let row = '';
  for (const word of text.split(' ')) { const next = row ? `${row} ${word}` : word; if (row && c.measureText(next).width > w) { out.push(row); row = word; } else row = next; }
  if (row) out.push(row); return out;
}
/** The largest lettering that fills a box, in as many rows as that takes, all of them about equally long. */
function fill(c: C, text: string, w: number, h: number, font: (px: number) => string, lead = 1, most = 4, top = 999): { px: number; list: string[] } {
  c.font = font(100); const widest = Math.max(...text.split(' ').map((t) => c.measureText(t).width)), whole = c.measureText(text).width; let best = { px: 0, list: [text] };
  for (let n = 1; n <= most; n++) {
    let lo = widest, hi = Math.max(widest, whole); for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (rows(c, text, mid).length <= n) hi = mid; else lo = mid; }
    const list = rows(c, text, hi), wide = Math.max(...list.map((r) => c.measureText(r).width)), px = Math.min(top, (w / wide) * 100, h / (list.length * lead)); if (px > best.px * 1.04) best = { px, list };
  }
  return best;
}
/** One line of type, squeezed if it has to be. */
function put(c: C, text: string, x: number, y: number, font: string, color: string, o: { align?: CanvasTextAlign; max?: number; track?: number } = {}): void {
  c.font = font; c.fillStyle = color; c.textAlign = o.align ?? 'left'; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = `${o.track ?? 0}px`; c.fillText(text, x, y, o.max); if ('letterSpacing' in c) c.letterSpacing = '0px';
}
/** Handwriting (pen.ts) in a box: centred, or from the left edge. */
function hand(c: C, text: string, [x, y, w, h]: Box, color: string, o: { px?: number; line?: number; align?: 'left' | 'center' } = {}): void {
  const words = text.split(' '), read = (t: string): { w: number; svg: string } => { const svg = pen(t); return { w: Number(/viewBox="0 -19 ([\d.]+)/.exec(svg)?.[1] ?? 100), svg }; };
  let list = [read(text)], px = Math.min((h / 28) * 0.98, w / list[0].w, o.px ?? 99); // units of the pen
  if (words.length > 2) { // two rows if that lets it write larger
    let at = 1, even = Infinity; for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < even) { even = d; at = i; } }
    const two = [words.slice(0, at).join(' '), words.slice(at).join(' ')].map(read), k = Math.min((h / 52) * 0.98, w / Math.max(two[0].w, two[1].w), o.px ?? 99); if (k > px * 1.12) { list = two; px = k; }
  }
  c.save(); c.strokeStyle = color; c.lineCap = c.lineJoin = 'round'; c.lineWidth = o.line ?? 2;
  list.forEach((l, i) => {
    const x0 = o.align === 'left' ? x + i * 12 * px : x + (w - l.w * px) / 2, y0 = y + (h - (list.length - 1) * 24 * px) / 2 + i * 24 * px + 6 * px; c.save(); c.translate(x0, y0); c.scale(px, px); c.font = PRINT; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    for (const g of l.svg.matchAll(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\) scale\(([\d.]+)\)">(.*?)<\/g>/g)) { c.save(); c.translate(+g[1], +g[2]); c.rotate((+g[3] * Math.PI) / 180); c.scale(+g[4], +g[4]); for (const d of g[5].matchAll(/ d="([^"]+)"/g)) c.stroke(new Path2D(d[1])); const print = /<text[^>]*>(.*)<\/text>/.exec(g[5]); if (print) c.fillText(print[1].replace(/&lt;/g, '<').replace(/&amp;/g, '&'), 0, 0); c.restore(); }
    c.restore();
  });
  c.restore();
}

// ------------------------------------------------------------------------------------------------------- paper

let speck: HTMLCanvasElement | null = null;
/** Fibres and dust, the same for all kinds of paper. */
function dust(): HTMLCanvasElement {
  if (speck) return speck; speck = document.createElement('canvas'); speck.width = speck.height = 256; const c = speck.getContext('2d')!, d = c.createImageData(256, 256), R = new Rng(77);
  for (let i = 0; i < 65536; i++) { const v = R.next(), dark = v < 0.5; d.data.set([dark ? 0 : 255, dark ? 0 : 255, dark ? 0 : 255, Math.round(Math.abs(v - 0.5) * 70)], i * 4); } c.putImageData(d, 0, 0);
  c.strokeStyle = 'rgba(90,60,30,.16)'; c.lineWidth = 0.7; for (let i = 0; i < 46; i++) { const x = R.range(0, 256), y = R.range(0, 256), a = R.range(0, TAU), l = R.range(4, 15); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.6, y + Math.sin(a + 0.7) * l * 1.6); c.stroke(); }
  return speck;
}
function paper(c: C, w: number, h: number, color: string, grain: number, size = 1.6): void {
  c.fillStyle = color; c.fillRect(0, 0, w, h); const p = c.createPattern(dust(), 'repeat'); if (p) { p.setTransform(new DOMMatrix().scale(size)); c.globalAlpha = grain; c.fillStyle = p; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
}
/** Darker or lighter towards the edge. */
function shade(c: C, w: number, h: number, color: string, from: number, to = 1): void { const g = c.createRadialGradient(w / 2, h / 2, Math.hypot(w, h) * 0.5 * from, w / 2, h / 2, Math.hypot(w, h) * 0.5 * to); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, color); c.fillStyle = g; c.fillRect(0, 0, w, h); }
/** Somebody stood a cup on it. */
function ring(c: C, x: number, y: number, r: number, color: string, R: Rng): void {
  c.save(); c.strokeStyle = color; for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, k = 0.35 + 0.65 * Math.abs(Math.sin(a * 1.5 + r)) * R.range(0.7, 1); c.globalAlpha = k * 0.5; c.lineWidth = r * (0.035 + 0.05 * k); c.beginPath(); c.arc(x, y, r * (1 + 0.006 * Math.sin(a * 5)), a, a + TAU / 88); c.stroke(); } c.restore();
}
/** Cuts the window for the picture, which lies a little deeper than the paper. */
function cut(c: C, [x, y, w, h]: Box, deep = 0): void {
  c.clearRect(x, y, w, h); if (!deep) return; const g = c.createLinearGradient(0, y, 0, y + deep); g.addColorStop(0, 'rgba(30,18,40,.38)'); g.addColorStop(1, 'rgba(30,18,40,0)'); c.fillStyle = g; c.fillRect(x, y, w, deep);
  const l = c.createLinearGradient(x, 0, x + deep * 0.7, 0); l.addColorStop(0, 'rgba(30,18,40,.22)'); l.addColorStop(1, 'rgba(30,18,40,0)'); c.fillStyle = l; c.fillRect(x, y, deep * 0.7, h);
}
/** Lettering printed with a rubber stamp that has seen better days. */
function stamped(c: C, text: string, x: number, y: number, w: number, turn: number, color: string, R: Rng, small = ''): void {
  const k = document.createElement('canvas'), res = 2; k.width = w * res; k.height = w * 0.44 * res; const t = k.getContext('2d')!; t.scale(res, res); const h = w * 0.44, f = fill(t, text, w * 0.84, h * (small ? 0.5 : 0.66), (px) => `900 ${px}px ${PLAIN}`, 1, 2);
  t.strokeStyle = t.fillStyle = color; t.lineWidth = w * 0.022; t.beginPath(); t.roundRect(w * 0.02, w * 0.02, w * 0.96, h - w * 0.04, w * 0.05); t.stroke(); t.lineWidth = w * 0.007; t.beginPath(); t.roundRect(w * 0.048, w * 0.048, w * 0.904, h - w * 0.096, w * 0.032); t.stroke();
  t.textAlign = 'center'; t.font = `900 ${f.px}px ${PLAIN}`; const mid = small ? h * 0.44 : h * 0.5; f.list.forEach((r, i) => t.fillText(r, w / 2, mid + f.px * 0.35 + (i - (f.list.length - 1) / 2) * f.px)); if (small) { t.font = `900 ${h * 0.13}px ${PLAIN}`; t.fillText(small, w / 2, h * 0.84, w * 0.84); }
  t.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { t.globalAlpha = R.range(0.2, 0.9); t.beginPath(); t.arc(R.range(0, w), R.range(0, h), R.range(0.3, w * 0.007), 0, TAU); t.fill(); } const g = t.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(0,0,0,.05)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); t.globalAlpha = 1; t.fillStyle = g; t.fillRect(0, 0, w, h);
  c.save(); c.translate(x, y); c.rotate((turn * Math.PI) / 180); c.globalAlpha = 0.86; c.drawImage(k, -w / 2, -h / 2, w, h); c.restore();
}

/** Portraits are SVG and need a moment to become pictures. */
const heads = new WeakMap<CatLook, HTMLImageElement>();
let onHead: (() => void) | null = null;
/** Calls back when another portrait has arrived: time to paint again. */
export function whenDrawn(f: (() => void) | null): void { onHead = f; }
function portrait(id: string): HTMLImageElement | null {
  const { look } = catById(id); let img = heads.get(look); if (!img) { img = new Image(); const i = img; heads.set(look, i); i.width = 400; i.height = 400; i.onload = () => onHead?.(); i.src = svgUrl(catHead(id, { bust: true, close: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ')).slice(4, -1); } return img.complete && img.naturalWidth ? img : null;
}
/** Have all portraits of this sheet arrived? */
export function ready(f: Frame, s: Sheet): Promise<unknown> | null { if (f.id !== 'card' || portrait(s.facts.id)) return null; return heads.get(catById(s.facts.id).look)!.decode().catch(() => undefined); }

const paw = (c: C, x: number, y: number, r: number, turn = 0): void => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(r / 40, r / 40); c.beginPath(); c.moveTo(0, -6); c.bezierCurveTo(16, -6, 30, 10, 30, 24); c.bezierCurveTo(30, 36, 20, 39, 12, 36); c.bezierCurveTo(4, 33, -4, 33, -12, 36); c.bezierCurveTo(-20, 39, -30, 36, -30, 24); c.bezierCurveTo(-30, 10, -16, -6, 0, -6); c.fill(); for (const [a, b, p] of [[-34, -5, -0.42], [-13, -26, -0.1], [13, -26, 0.1], [34, -5, 0.42]] as const) { c.beginPath(); c.ellipse(a, b, 10, 14, p, 0, TAU); c.fill(); } c.restore(); };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// ------------------------------------------------------------------------------------------------------ the frames

function instant(c: C, s: Sheet): void {
  const W = 880, H = 1070, R = new Rng(s.no); paper(c, W, H, '#fbf8ef', 0.16, 1.1);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,95,70,.13)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(90,70,60,.22)'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, H - 3); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.strokeRect(...grow(INSTANT, 5)); c.strokeStyle = 'rgba(70,55,60,.28)'; c.lineWidth = 2; c.strokeRect(...grow(INSTANT, 2));
  cut(c, INSTANT, 11); c.save(); c.translate(W / 2, 955); c.rotate(R.range(-0.022, 0.012)); hand(c, s.line.text, [-372, -84, 744, 168], '#2b2550', { px: 3.1, line: 2.15 }); c.restore();
}

function postcard(c: C, s: Sheet): void {
  const [W, H] = CARD, [x, y, w, h] = CARD_HOLE, look = CUP_LOOK[s.facts.cup as CupId] ?? CUP_LOOK.saucer, foot = y + h; paper(c, W, H, '#fffaf0', 0.2, 1.3); shade(c, W, H, 'rgba(150,110,60,.16)', 0.7); cut(c, CARD_HOLE);
  // the name of the place, as large as holidays used to be; the shadow keeps it legible on any sky
  const dark = c.createLinearGradient(0, foot - 330, 0, foot); dark.addColorStop(0, 'rgba(24,12,38,0)'); dark.addColorStop(1, 'rgba(24,12,38,.42)'); c.fillStyle = dark; c.fillRect(x, foot - 330, w, 330);
  const name = s.facts.track.toUpperCase(), f = fill(c, name, 1080, 190, (px) => `${px}px ${FAT}`, 0.98, 2, 176), rowsN = f.list.length, base = foot - 46; c.save(); c.translate(x + 48, base); c.rotate(-0.028); c.textAlign = 'left'; c.lineJoin = 'round'; c.font = `${f.px}px ${FAT}`;
  f.list.forEach((r, i) => {
    const ty = -(rowsN - 1 - i) * f.px * 0.94; c.strokeStyle = c.fillStyle = INK; c.lineWidth = f.px * 0.17; for (let k = 5; k >= 0; k--) { c.strokeText(r, k * f.px * 0.012, ty + k * f.px * 0.016); } // block letters
    const g = c.createLinearGradient(0, ty - f.px * 0.74, 0, ty); g.addColorStop(0, '#fffbe6'); g.addColorStop(0.42, look.light); g.addColorStop(0.56, look.main); g.addColorStop(1, look.deep); c.fillStyle = g; c.fillText(r, 0, ty);
  });
  const up = -(rowsN - 1) * f.px * 0.94 - f.px * 0.98; hand(c, 'Greetings from', [6, up - 62, 420, 88], INK, { px: 3, line: 5.6, align: 'left' }); hand(c, 'Greetings from', [6, up - 62, 420, 88], '#fffbe6', { px: 3, line: 2.3, align: 'left' }); c.restore();
  hand(c, s.line.text, [x + 30, foot + 6, w - 60, H - foot - 10], '#2f4a96', { px: 3, line: 2 });
  stamp(c, W - 262, 62, 196, 236, s, look.main, look.deep); postmark(c, W - 330, 232, 88, s);
}
function stamp(c: C, x: number, y: number, w: number, h: number, s: Sheet, main: string, deep: string): void {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(0.045); c.translate(-w / 2, -h / 2); const r = 7, nx = Math.round(w / (r * 3)), ny = Math.round(h / (r * 3)); c.shadowColor = 'rgba(20,10,30,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
  const p = new Path2D(); p.moveTo(0, 0); for (let i = 0; i < nx; i++) { const a = ((i + 0.5) * w) / nx; p.lineTo(a - r, 0); p.arc(a, 0, r, Math.PI, 0, true); } p.lineTo(w, 0); for (let i = 0; i < ny; i++) { const a = ((i + 0.5) * h) / ny; p.lineTo(w, a - r); p.arc(w, a, r, -Math.PI / 2, Math.PI / 2, true); } p.lineTo(w, h);
  for (let i = nx - 1; i >= 0; i--) { const a = ((i + 0.5) * w) / nx; p.lineTo(a + r, h); p.arc(a, h, r, 0, Math.PI, true); } p.lineTo(0, h); for (let i = ny - 1; i >= 0; i--) { const a = ((i + 0.5) * h) / ny; p.lineTo(0, a + r); p.arc(0, a, r, Math.PI / 2, -Math.PI / 2, true); } p.closePath(); c.fillStyle = '#fffdf4'; c.fill(p); c.shadowColor = 'transparent';
  const m = 17, iw = w - m * 2, ih = h - m * 2; c.save(); c.beginPath(); c.rect(m, m, iw, ih); c.clip(); const g = c.createLinearGradient(0, m, 0, m + ih); g.addColorStop(0, main); g.addColorStop(1, deep); c.fillStyle = g; c.fillRect(m, m, iw, ih);
  c.strokeStyle = 'rgba(255,255,255,.24)'; c.lineWidth = 7; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.beginPath(); c.moveTo(w / 2, h * 0.52); c.lineTo(w / 2 + Math.cos(a) * 300, h * 0.52 + Math.sin(a) * 300); c.stroke(); } const img = portrait(s.facts.id); if (img) c.drawImage(img, m - 6, m + ih - iw * 1.06 - 12, iw + 12, iw + 12); c.fillStyle = 'rgba(42,31,61,.88)'; c.fillRect(m, m + ih - 30, iw, 30); c.restore();
  put(c, '1 SARDINE', w / 2, m + ih - 8, `21px ${FAT}`, '#fff6e4', { align: 'center' }); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(m, m, iw, ih); c.restore();
}
function postmark(c: C, x: number, y: number, r: number, s: Sheet): void {
  c.save(); c.translate(x, y); c.rotate(-0.2); c.globalAlpha = 0.72; c.strokeStyle = c.fillStyle = '#20183a'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.stroke();
  const around = (t: string, from: number, down: boolean): void => { const step = Math.min(0.26, 3.5 / t.length); c.font = `900 ${r * Math.min(0.225, step * 0.95)}px ${PLAIN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const a0 = from - ((t.length - 1) / 2) * step * (down ? -1 : 1); [...t].forEach((ch, i) => { const a = a0 + i * step * (down ? -1 : 1); c.save(); c.translate(Math.sin(a) * r * 0.81, -Math.cos(a) * r * 0.81); c.rotate(down ? a + Math.PI : a); c.fillText(ch, 0, 0); c.restore(); }); };
  around(s.facts.track.toUpperCase().replace(/[^A-Z0-9: ]/g, '').slice(0, 22), 0, false); around('CAT POST', Math.PI, true); c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.font = `900 ${r * 0.27}px ${PLAIN}`; c.fillText(`${s.date.getDate()} ${MONTHS[s.date.getMonth()].slice(0, 3).toUpperCase()}`, 0, -r * 0.02); c.font = `900 ${r * 0.23}px ${PLAIN}`; c.fillText(String(s.date.getFullYear()), 0, r * 0.28);
  c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); for (let k = 0; k <= 40; k++) { const a = r * 1.08 + k * 7.2, b = (i - 2) * r * 0.27 + Math.sin(k * 0.55 + 0.5) * r * 0.07; if (k) c.lineTo(a, b); else c.moveTo(a, b); } c.stroke(); }
  c.restore();
}

function wanted(c: C, s: Sheet): void {
  const [W, H] = POSTER, [x, y, w, h] = POSTER_HOLE, R = new Rng(s.no), brown = '#3b2115'; paper(c, W, H, '#e6cd98', 0.5, 2.1);
  for (let i = 0; i < 26; i++) { const a = R.range(0, W), b = R.range(0, H), r = R.range(60, 260), g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${R.chance(0.7) ? '146,92,40' : '255,240,200'},${R.range(0.05, 0.15)})`); g.addColorStop(1, 'rgba(146,92,40,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  shade(c, W, H, 'rgba(96,50,18,.62)', 0.62); // it has hung in the sun, and near a candle
  for (const side of [0, 1, 2, 3]) { const along = side % 2 ? H : W; c.save(); c.translate(side === 1 || side === 2 ? W : 0, side > 1 ? H : 0); c.rotate((side * Math.PI) / 2); c.beginPath(); c.moveTo(0, 0); let d = 8; for (let a = 0; a <= along; a += R.range(5, 17)) { d = Math.max(2, Math.min(19, d + R.range(-5, 5))); c.lineTo(a, d); } c.lineTo(along, 0); c.closePath(); c.fillStyle = 'rgba(52,25,10,.72)'; c.shadowColor = 'rgba(80,38,12,.9)'; c.shadowBlur = 16; c.fill(); c.restore(); }
  const slab = (px: number): string => `900 ${px}px Rockwell, "Rockwell Extra Bold", ${SERIF}`; c.save(); c.translate(W / 2, 0);
  c.font = slab(100); const k = Math.min(1.35, 700 / c.measureText('WANTED').width * (100 / 218)); c.save(); c.translate(0, 212); c.scale(k, 1); put(c, 'WANTED', 0, 0, slab(218), brown, { align: 'center' }); c.restore();
  c.fillStyle = brown; c.fillRect(-350, 236, 700, 7); c.fillRect(-350, 249, 700, 2.5); put(c, 'DEAD TIRED OR ALIVE', 0, 300, `bold 42px ${SERIF}`, brown, { align: 'center', track: 7 }); c.fillRect(-350, 320, 700, 2.5);
  const name = s.facts.cat.toUpperCase(), n = fill(c, name, 690, 98, slab, 1, 1, 98); put(c, name, 0, y + h + 34 + n.px * 0.72, slab(n.px), brown, { align: 'center' });
  const top = y + h + 34 + n.px * 0.72 + 24; put(c, 'FOR', 0, top + 22, `bold 25px ${SERIF}`, brown, { align: 'center', track: 6 }); c.fillRect(-150, top + 12, 100, 2.5); c.fillRect(50, top + 12, 100, 2.5);
  const q = fill(c, s.line.text, 690, 104, (px) => `italic bold ${px}px ${SERIF}`, 1.12, 2, 52); q.list.forEach((r, i) => put(c, r, 0, top + 34 + q.px * (0.86 + i * 1.12), `italic bold ${q.px}px ${SERIF}`, brown, { align: 'center' }));
  c.fillRect(-350, H - 137, 700, 7); c.fillRect(-350, H - 125, 700, 2.5); const reward = `REWARD: ${s.line.more.toUpperCase()}`, m = fill(c, reward, 700, 58, slab, 1, 1, 56); put(c, reward, 0, H - 91 + m.px * 0.36, slab(m.px), '#8f2a18', { align: 'center' }); put(c, 'Do not approach with a carrier. It knows.', 0, H - 34, `italic 24px ${SERIF}`, brown, { align: 'center' }); c.restore();
  c.strokeStyle = brown; c.lineWidth = 8; c.strokeRect(...grow(POSTER_HOLE, 11)); c.lineWidth = 2.5; c.strokeRect(...grow(POSTER_HOLE, 2)); cut(c, POSTER_HOLE);
  const old = c.createRadialGradient(W / 2, y + h / 2, h * 0.4, W / 2, y + h / 2, w * 0.62); old.addColorStop(0, 'rgba(214,170,100,.10)'); old.addColorStop(1, 'rgba(110,60,22,.42)'); c.fillStyle = old; c.fillRect(x, y, w, h);
  for (const [a, b] of [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]]) { c.fillStyle = 'rgba(30,14,6,.5)'; c.beginPath(); c.arc(a + 3, b + 6, 13, 0, TAU); c.fill(); const g = c.createRadialGradient(a - 4, b - 5, 1, a, b, 13); g.addColorStop(0, '#d9d2c6'); g.addColorStop(0.5, '#8b8178'); g.addColorStop(1, '#4a423d'); c.fillStyle = g; c.beginPath(); c.arc(a, b, 11, 0, TAU); c.fill(); }
}

/** What else happened that day. */
const STORIES: readonly (readonly [string, string])[] = [
  ['Weather', 'Warm spots by the window until noon, then moving slowly to the right. Draughts near the door.'], ['Letters', 'Sir, the bottom of the bowl can be seen again. I say no more. Yours, hungry.'], ['Sport', 'Cats 8, gravity 0. A second half is not planned.'],
  ['For sale', 'One sofa, scratched. One scratching post, as new. Would swap for a sofa.'], ['Lost', 'One mouse, grey, squeaks. Also lost: the squeak. The finder may keep the squeak.'], ['Obituary', 'The blue vase. It stood quite still for forty years, and that was the mistake.'],
  ['Science', 'The red dot remains uncaught. Researchers say they were very close this time.'], ['Your stars', 'You will sleep. Then you will sleep somewhere else. Lucky number: nine.'], ['Politics', 'The door was opened. The door was closed. Talks about the door go on.'], ['Food', 'Tuna. Tomorrow: tuna. A bold column by our critic, who has eaten the rest of it.'],
  ['Chess', 'White opens by sitting on the board. Black resigns to the sofa.'], ['Travel', 'The top of the wardrobe: what they do not tell you about the way down.'], ['Correction', 'Yesterday we wrote that the dog was clever. We meant the fog.'], ['Personal', 'To the tabby on the wall, Thursday, 5 a.m.: I was the one shouting.'], ['Business', 'Boxes up two per cent. Contents of boxes unchanged.'], ['Culture', 'The curtain rose. So did the cat in it. Standing ovation, then sitting.'],
];
const BODY = ['The cat was seen near the scene and also, minutes later, on top of it.', 'Asked about the matter, it looked at a point just behind our reporter.', 'Neighbours describe it as quiet, except at night.', 'It then washed one paw with great care.', 'Our reporter offered a biscuit. The interview ended there.', 'A spokesman was found asleep on the documents.', 'Nobody was hurt, apart from some feelings.', 'The case has been put into a box, and so has the cat.', 'Further details were pushed off the desk.'];

function paperBoy(c: C, s: Sheet): void {
  const [W, H] = PAGE, [x, y, w, h] = PAGE_HOLE, R = new Rng(s.no), black = '#1b171d', F = s.facts; paper(c, W, H, '#ebe4d2', 0.42, 1.5); shade(c, W, H, 'rgba(120,96,58,.26)', 0.6);
  const rule = (yy: number, t: number, a = 44, b = W - 44): void => { c.fillStyle = black; c.fillRect(a, yy, b - a, t); };
  // masthead
  c.save(); c.translate(W / 2, 168); c.font = `900 100px ${TIMES}`; const k = 760 / ((c.measureText('THE DAILY PURR').width * 118) / 100); c.scale(k, 1.12); put(c, 'THE DAILY PURR', 0, 0, `900 118px ${TIMES}`, black, { align: 'center' }); c.restore();
  const ear = (cx: number, a: string, b: string): void => { c.strokeStyle = black; c.lineWidth = 2; c.strokeRect(cx - 78, 82, 156, 92); put(c, a, cx, 118, `bold 23px ${TIMES}`, black, { align: 'center', max: 146 }); put(c, b, cx, 150, `italic 20px ${TIMES}`, black, { align: 'center', max: 146 }); }; ear(122, 'One sardine', 'Sundays: two'); ear(W - 122, 'Weather', 'warm spots, left');
  rule(196, 5); rule(204, 2); const no = 3000 + (s.no % 900); put(c, `No. ${no.toLocaleString('en')}`, 46, 234, `21px ${TIMES}`, black); put(c, 'ALL THE NEWS THAT IS FIT TO SIT ON', W / 2, 234, `bold 21px ${TIMES}`, black, { align: 'center', track: 2 }); put(c, `${DAYS[s.date.getDay()]}, ${s.date.getDate()} ${MONTHS[s.date.getMonth()]}`, W - 46, 234, `21px ${TIMES}`, black, { align: 'right' }); rule(248, 2);
  // the headline shouts as loudly as it fits
  const head = s.line.text.toUpperCase(), room = y - 268, f = fill(c, head, (W - 100) / 0.9, room - 26, (px) => `900 ${px}px ${TIMES}`, 0.98, 2, 210); c.save(); c.translate(W / 2, 262 + (room - f.list.length * f.px * 0.98) / 2); c.scale(0.9, 1); f.list.forEach((r, i) => put(c, r, 0, f.px * (0.79 + i * 0.98), `900 ${f.px}px ${TIMES}`, black, { align: 'center' })); c.restore();
  c.strokeStyle = black; c.lineWidth = 3; c.strokeRect(...grow(PAGE_HOLE, 1.5)); cut(c, PAGE_HOLE); c.fillStyle = 'rgba(235,228,210,.10)'; c.fillRect(x, y, w, h);
  const where = F.of > 1 && !F.waiting ? `${ordinal(F.place)} at the time` : 'shortly before'; put(c, `${F.cat} (${F.breed}) at ${F.track}, ${where}. Photo: a passer-by`, x, y + h + 27, `italic 21px ${TIMES}`, black, { max: w }); rule(y + h + 40, 2);
  // four columns: the article, and whatever else happened
  const top = y + h + 56, cw = 262, gap = 21, foot = H - 40, col = (i: number): number => 44 + i * (cw + gap); for (let i = 1; i < 4; i++) { c.fillStyle = 'rgba(27,23,29,.5)'; c.fillRect(col(i) - gap / 2 - 0.7, top, 1.4, foot - top); }
  const flow = (text: string, i: number, from: number, font: string, lead: number, until = foot): number => { c.font = font; let yy = from; const list = rows(c, text, cw); for (let r = 0; r < list.length && yy + lead * 0.9 <= until; r++) { yy += lead; const last = r === list.length - 1, words = list[r].split(' '); if (last || words.length < 3) put(c, list[r], col(i), yy, font, black); else { c.fillStyle = black; c.textAlign = 'left'; const free = (cw - words.reduce((n, t) => n + c.measureText(t).width, 0)) / (words.length - 1); let xx = col(i); for (const t of words) { c.fillText(t, xx, yy); xx += c.measureText(t).width + free; } } } return yy; };
  let at = flow(s.line.more, 0, top - 4, `bold 25px ${TIMES}`, 28) + 7; const mix = <T>(l: readonly T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = R.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let story = ''; c.font = `21px ${TIMES}`; for (const t of mix(BODY)) if (rows(c, `${story}${t} Page 3.`, cw).length * 23.5 < foot - at) story += `${t} `; flow(`${story}Page 3.`, 0, at, `21px ${TIMES}`, 23.5); const news = mix(STORIES); let n = 0;
  for (let i = 1; i < 4; i++) { at = top - 6; while (n < news.length) { const [title, text] = news[n]; c.font = `21px ${TIMES}`; if (at + 32 + rows(c, text, cw).length * 23.5 > foot + 4) break; n++; put(c, title.toUpperCase(), col(i), at + 28, `900 25px ${TIMES}`, black, { max: cw }); at = flow(text, i, at + 33, `21px ${TIMES}`, 23.5) + 13; if (at < foot - 70) { c.fillStyle = 'rgba(27,23,29,.55)'; c.fillRect(col(i) + 90, at - 1, cw - 180, 1.6); } } }
  // it has been folded once, and read by somebody with a cup
  const fold = c.createLinearGradient(0, H / 2 - 26, 0, H / 2 + 26); fold.addColorStop(0, 'rgba(60,45,30,0)'); fold.addColorStop(0.48, 'rgba(60,45,30,.13)'); fold.addColorStop(0.52, 'rgba(255,255,250,.22)'); fold.addColorStop(1, 'rgba(255,255,250,0)'); c.fillStyle = fold; c.fillRect(0, H / 2 - 26, W, 52); ring(c, W - 190, H - 215, 112, 'rgba(122,74,32,.6)', R);
}

function fileCard(c: C, s: Sheet): void {
  const [W, H] = FILE, R = new Rng(s.no), F = s.facts, black = '#26212b', blue = '#33508f', red = '#c23b3b'; paper(c, W, H, '#f7f0dc', 0.34, 1.7); shade(c, W, H, 'rgba(150,118,66,.24)', 0.66);
  c.strokeStyle = 'rgba(80,120,190,.42)'; c.lineWidth = 2; for (let yy = 232; yy < H - 20; yy += 62) { c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); } c.strokeStyle = 'rgba(206,70,70,.72)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 158); c.lineTo(W, 158); c.stroke();
  put(c, 'A. NETTLESHIP, VETERINARY SURGEON', 74, 84, `900 37px ${PLAIN}`, blue, { track: 1.5, max: 960 }); put(c, 'Cats, mostly. Dogs by the other door.', 75, 126, `700 27px ${PLAIN}`, blue); const no = String(100 + (s.no % 900)); put(c, `CARD ${no}`, W - 74, 98, `bold 44px ${TYPE}`, black, { align: 'right' });
  // the photograph, glued on and clipped for good measure
  const [x, y, w, h] = FILE_HOLE, g = grow(FILE_HOLE, 17); c.save(); c.shadowColor = 'rgba(50,30,20,.5)'; c.shadowBlur = 16; c.shadowOffsetX = 3; c.shadowOffsetY = 7; c.fillStyle = '#fffdf7'; c.fillRect(...g); c.restore(); cut(c, FILE_HOLE, 0);
  c.save(); c.translate(x + w * 0.24, y - 60); c.rotate(-0.05); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [color, wide, off] of [['rgba(40,25,20,.35)', 10, 5], ['#8d95a6', 9, 0], ['#dfe5f0', 3.5, -1.5]] as const) { c.strokeStyle = color; c.lineWidth = wide; c.save(); c.translate(off, off); c.beginPath(); c.moveTo(6, 122); c.lineTo(6, 34); c.arc(25, 34, 19, Math.PI, 0); c.lineTo(44, 150); c.arc(22, 150, 22, 0, Math.PI); c.lineTo(0, 22); c.arc(27, 22, 27, Math.PI, 0); c.lineTo(54, 118); c.stroke(); c.restore(); } c.restore();
  // typed with two fingers: every letter a little off its line
  const typed = (text: string, xx: number, yy: number, px = 37, max = 99): number => { c.font = `bold ${px}px ${TYPE}`; const step = c.measureText('m').width; let row = ''; const list: string[] = []; for (const t of text.split(' ')) { if (row && row.length + t.length + 1 > max) { list.push(row); row = t; } else row = row ? `${row} ${t}` : t; } list.push(row); list.forEach((r, i) => { let at = xx; for (const ch of letters(r)) { c.fillStyle = black; c.globalAlpha = R.range(0.74, 1); c.textAlign = 'left'; c.fillText(ch, at + R.range(-0.7, 0.7), yy + i * 62 + R.range(-1.7, 1.7)); at += Math.max(step, c.measureText(ch).width); } }); c.globalAlpha = 1; return list.length; };
  const left = x + w + 66, label = (t: string, yy: number): void => put(c, t, left, yy, `900 22px ${PLAIN}`, blue, { track: 2 }), kg = (4.4 * F.size ** 2.4 * (F.id === 'boxcar' ? 0.2 : 1)).toFixed(1), used = Math.min(9, 1 + F.falls + Math.floor(F.hits / 3));
  const field = (t: string, v: string, yy: number): void => { label(t, yy); typed(v, left + 190, yy); }; field('PATIENT', F.cat, 226); field('BREED', F.breed, 288); field('WEIGHT', `${kg} kg, disputed`, 350); field('LIVES', `${used} of 9 used`, 412);
  label('FINDINGS', 474); const n = typed(s.line.text, left, 536, 37, 30); label('TREATMENT', 536 + n * 62); typed(s.line.more, left, 598 + n * 62, 37, 30); if (n < 2) { label('NEXT VISIT', 660 + n * 62); typed('When caught', left + 190, 660 + n * 62); }
  const [word, small] = F.stun ? ['REST', 'TWO MINUTES'] : F.box ? ['FRAGILE', 'THIS SIDE UP'] : F.wet ? ['DRY FLAT', 'DO NOT TUMBLE'] : F.zoomies || F.boost ? ['TOO FAST', 'TO EXAMINE'] : F.place === 1 && F.of > 1 && !F.waiting ? ['SHOW-OFF', 'BUT HEALTHY'] : F.home ? ['MAY EAT', 'HAS EATEN'] : ['FIT TO RACE', 'AGAINST ADVICE'];
  stamped(c, word, W - 232, H - 122, 372, -9, red, R, small); hand(c, 'A. Nettleship', [left - 6, H - 112, 330, 74], '#2f4a96', { px: 2.7, line: 2, align: 'left' });
  c.fillStyle = 'rgba(94,66,52,.5)'; paw(c, x + w * 0.24, H - 34, 34, -0.3); paw(c, x + w * 0.52, H - 52, 34, 0.2); // it walked across while the ink was wet
}

const grow = ([x, y, w, h]: Box, by: number): [number, number, number, number] => [x - by, y - by, w + by * 2, h + by * 2];
const INSTANT: Box = [48, 58, 784, 784], CARD = [1500, 1000] as const, CARD_HOLE: Box = [34, 34, 1432, 858], POSTER = [900, 1200] as const, POSTER_HOLE: Box = [112, 346, 676, 432], PAGE = [1200, 1600] as const, PAGE_HOLE: Box = [44, 506, 1112, 650], FILE = [1500, 1000] as const, FILE_HOLE: Box = [92, 244, 560, 640];

export const FRAMES: readonly Frame[] = [
  { id: 'none', name: 'None', note: 'Just the picture. It can stand by itself.' },
  { id: 'instant', name: 'Instant photo', note: 'Shaking it does nothing. Shake it anyway.', size: [880, 1070], hole: INSTANT, words: 'note', paint: instant },
  { id: 'card', name: 'Postcard', note: 'They went out for three minutes.', size: CARD, hole: CARD_HOLE, words: 'card', film: 'summer', paint: postcard },
  { id: 'wanted', name: 'Wanted', note: 'It is a very good likeness, says the cat.', size: POSTER, hole: POSTER_HOLE, words: 'charge', film: 'silent', paint: wanted },
  { id: 'news', name: 'Front page', note: 'The Daily Purr. Read it, then sit on it.', size: PAGE, hole: PAGE_HOLE, words: 'headline', film: 'news', paint: paperBoy },
  { id: 'vet', name: 'File card', note: 'Strictly confidential. It is about you, though.', size: FILE, hole: FILE_HOLE, words: 'finding', paint: fileCard },
];
export const frameById = (id: string): Frame => FRAMES.find((f) => f.id === id) ?? FRAMES[0];

/** Paints a frame `w` pixels wide. With a photograph it is the finished picture, without one there is a hole. */
export function mount(f: Frame, s: Sheet, w: number, photo: CanvasImageSource | null, onto: HTMLCanvasElement = document.createElement('canvas')): HTMLCanvasElement {
  if (!f.size || !f.hole || !f.paint) return onto; const k = w / f.size[0], h = Math.round(f.size[1] * k), [x, y, hw, hh] = f.hole; onto.width = Math.round(w); onto.height = h; const c = onto.getContext('2d')!;
  c.save(); c.scale(k, k); f.paint(c, s); c.restore(); if (photo) { c.globalCompositeOperation = 'destination-over'; c.imageSmoothingQuality = 'high'; c.drawImage(photo, x * k - 1, y * k - 1, hw * k + 2, hh * k + 2); c.globalCompositeOperation = 'source-over'; } return onto;
}
