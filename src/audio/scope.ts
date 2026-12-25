// Pictures of sound for dev/audio.html: waveforms, log-frequency spectrograms and piano rolls on a 2D canvas. Not shipped with the game.
import { SR, toDb } from './dsp.ts';
import { fft } from './analysis.ts';

export const INK = '#1d1730', PAPER = '#fbf5e9', GRID = 'rgba(255,255,255,.16)';
const FONT = '11px ui-monospace, Consolas, monospace';

// a perceptual ramp from ink to butter: dark = silence
const STOPS: [number, number, number, number][] = [[0, 16, 11, 34], [0.25, 62, 24, 104], [0.45, 150, 38, 118], [0.65, 232, 84, 84], [0.82, 252, 164, 72], [1, 255, 250, 205]];
const RAMP = new Uint8ClampedArray(256 * 3);
for (let i = 0; i < 256; i++) {
  const t = i / 255;
  let k = 0;
  while (k < STOPS.length - 2 && t > STOPS[k + 1][0]) k++;
  const a = STOPS[k], b = STOPS[k + 1], f = (t - a[0]) / (b[0] - a[0]);
  for (let c = 0; c < 3; c++) RAMP[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f;
}

export function drawWave(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, l: Float32Array, r: Float32Array = l, color = '#ff8a5c'): void {
  g.fillStyle = INK; g.fillRect(x, y, w, h);
  g.strokeStyle = GRID; g.lineWidth = 1;
  for (const d of [0, -6, -14]) { const a = (10 ** (d / 20) * h) / 2; g.beginPath(); g.moveTo(x, y + h / 2 - a + 0.5); g.lineTo(x + w, y + h / 2 - a + 0.5); g.moveTo(x, y + h / 2 + a - 0.5); g.lineTo(x + w, y + h / 2 + a - 0.5); g.stroke(); }
  g.fillStyle = color;
  const step = l.length / w;
  for (let i = 0; i < w; i++) {
    let lo = 0, hi = 0, e = 0;
    const a = Math.floor(i * step), b = Math.min(l.length, Math.max(a + 1, Math.floor((i + 1) * step)));
    for (let j = a; j < b; j++) { const u = l[j], v = r[j]; if (u < lo) lo = u; if (v < lo) lo = v; if (u > hi) hi = u; if (v > hi) hi = v; e += u * u; }
    g.globalAlpha = 0.45;
    g.fillRect(x + i, y + h / 2 - (Math.min(1, hi) * h) / 2, 1, Math.max(1, ((Math.min(1, hi) - Math.max(-1, lo)) * h) / 2));
    const rms = Math.min(1, Math.sqrt(e / Math.max(1, b - a)));
    g.globalAlpha = 1;
    g.fillRect(x + i, y + h / 2 - (rms * h) / 2, 1, Math.max(1, rms * h));
  }
}

export interface SpectroOpts { lo?: number; hi?: number; size?: number; floor?: number; labels?: boolean }

export function drawSpectrogram(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, mono: Float32Array, o: SpectroOpts = {}): void {
  const lo = o.lo ?? 40, hi = o.hi ?? 16000, size = o.size ?? 2048, floor = o.floor ?? -84, dpr = 1;
  const img = g.createImageData(w * dpr, h * dpr), re = new Float64Array(size), im = new Float64Array(size);
  const win = new Float64Array(size);
  for (let i = 0; i < size; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size);
  const mag = new Float64Array(size / 2 + 1), binHz = SR / size;
  const rows: [number, number][] = [];
  for (let j = 0; j < h; j++) { const f0 = lo * (hi / lo) ** (1 - (j + 1) / h), f1 = lo * (hi / lo) ** (1 - j / h); rows.push([f0 / binHz, f1 / binHz]); }
  for (let i = 0; i < w; i++) {
    const at = Math.round(((i + 0.5) / w) * mono.length - size / 2);
    for (let k = 0; k < size; k++) { const p = at + k; re[k] = p >= 0 && p < mono.length ? mono[p] * win[k] : 0; im[k] = 0; }
    fft(re, im);
    for (let k = 0; k <= size / 2; k++) mag[k] = (Math.hypot(re[k], im[k]) * 4) / size;
    for (let j = 0; j < h; j++) {
      const [a, b] = rows[j];
      let m: number;
      if (b - a < 1) { const k = Math.floor((a + b) / 2), f = (a + b) / 2 - k; m = mag[k] + ((mag[k + 1] ?? 0) - mag[k]) * f; }
      else { m = 0; for (let k = Math.floor(a); k <= Math.min(size / 2, Math.ceil(b)); k++) if (mag[k] > m) m = mag[k]; }
      const v = Math.max(0, Math.min(255, Math.round((1 - toDb(m) / floor) * 255))), q = (j * w + i) * 4;
      img.data[q] = RAMP[v * 3]; img.data[q + 1] = RAMP[v * 3 + 1]; img.data[q + 2] = RAMP[v * 3 + 2]; img.data[q + 3] = 255;
    }
  }
  g.putImageData(img, x, y);
  g.font = '9px ui-monospace, Consolas, monospace'; g.textBaseline = 'middle';
  for (const f of [100, 200, 500, 1000, 2000, 5000, 10000]) {
    if (f <= lo || f >= hi) continue;
    const yy = y + h * (1 - Math.log(f / lo) / Math.log(hi / lo));
    g.fillStyle = GRID; g.fillRect(x, yy, w, 1);
    if (o.labels !== false) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(f >= 1000 ? f / 1000 + 'k' : String(f), x + 2, yy - 5); }
  }
}

/** Seconds along the bottom edge of a plot. */
export function drawTimeAxis(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seconds: number): void {
  const step = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find((s) => seconds / s <= 12) ?? 30;
  g.font = '9px ui-monospace, Consolas, monospace'; g.textBaseline = 'alphabetic';
  for (let t = step; t < seconds; t += step) {
    const xx = x + (t / seconds) * w;
    g.fillStyle = GRID; g.fillRect(xx, y, 1, h);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(String(Math.round(t * 100) / 100), xx + 2, y + h - 3);
  }
}

export interface Panel { name: string; l: Float32Array; r?: Float32Array; note?: string }

/** A contact sheet: waveform and spectrogram of many sounds side by side. */
export function drawSheet(canvas: HTMLCanvasElement, panels: Panel[], cols: number, ph = 190, o: SpectroOpts = {}): void {
  const rows = Math.ceil(panels.length / cols), W = canvas.clientWidth || 1200, pw = Math.floor(W / cols);
  canvas.width = W; canvas.height = rows * ph; canvas.style.height = rows * ph + 'px';
  const g = canvas.getContext('2d')!;
  g.fillStyle = PAPER; g.fillRect(0, 0, canvas.width, canvas.height);
  panels.forEach((p, i) => {
    const x = (i % cols) * pw + 4, y = Math.floor(i / cols) * ph + 4, w = pw - 8, wave = Math.round(ph * 0.24);
    const mono = p.r && p.r !== p.l ? p.l.map((v, k) => (v + p.r![k]) / 2) : p.l;
    g.font = 'bold ' + FONT; g.textBaseline = 'top'; g.fillStyle = INK; g.fillText(p.name, x, y);
    if (p.note) { const tw = g.measureText(p.name).width; g.font = FONT; g.fillStyle = '#6b5f85'; g.fillText(p.note, x + tw + 8, y); }
    drawWave(g, x, y + 14, w, wave, p.l, p.r);
    const sy = y + 15 + wave, sh = ph - wave - 24;
    drawSpectrogram(g, x, sy, w, sh, mono, o);
    drawTimeAxis(g, x, sy, w, sh, p.l.length / SR);
  });
}

export interface RollNote { t: number; dur: number; midi: number; vel: number; track: number }
export interface RollData { seconds: number; notes: RollNote[]; hits: { t: number; row: number; vel: number }[]; tracks: string[]; rows: string[]; bars: { t: number; label: string; section?: string }[]; loopStart: number }

export const TRACK_COLORS = ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c', '#da77f2', '#ffa94d', '#3bc9db', '#f783ac', '#a9e34b', '#9775fa', '#e8c39e', '#63e6be'];

/** Notes over time, one colour per track, with bar lines and section names; drum hits in lanes underneath. */
export function drawRoll(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, d: RollData, from = 0, to = d.seconds): void {
  const lanes = d.rows.length * 9, rh = h - lanes - 16, X = (t: number): number => x + ((t - from) / (to - from)) * w;
  let lo = 127, hi = 0;
  for (const n of d.notes) { if (n.midi < lo) lo = n.midi; if (n.midi > hi) hi = n.midi; }
  if (lo > hi) { lo = 48; hi = 72; }
  lo -= 2; hi += 2;
  g.fillStyle = INK; g.fillRect(x, y, w, h);
  const nh = rh / (hi - lo + 1), Y = (m: number): number => y + 14 + (hi - m) * nh;
  g.font = '9px ui-monospace, Consolas, monospace'; g.textBaseline = 'middle';
  for (let m = lo; m <= hi; m++) {
    const pc = m % 12;
    if ([1, 3, 6, 8, 10].includes(pc)) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, Y(m), w, nh); }
    if (pc === 0) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, Y(m) + nh, w, 1); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('C' + (m / 12 - 1), x + 2, Y(m) + nh / 2); }
  }
  g.textBaseline = 'top';
  let lastLabel = -99;
  for (const b of d.bars) {
    if (b.t < from - 0.01 || b.t > to) continue;
    g.fillStyle = b.section ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.17)'; g.fillRect(X(b.t), y, b.section ? 2 : 1, h);
    if (b.section) { g.fillStyle = '#ffe066'; g.font = 'bold 11px ui-monospace, Consolas, monospace'; g.fillText(b.section, X(b.t) + 4, y + 2); lastLabel = X(b.t) + 8 + g.measureText(b.section).width; }
    else if (X(b.t) - lastLabel > 26) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '9px ui-monospace, Consolas, monospace'; g.fillText(b.label, X(b.t) + 2, y + 3); lastLabel = X(b.t); }
  }
  for (const n of d.notes) {
    if (n.t + n.dur < from || n.t > to) continue;
    g.globalAlpha = 0.35 + 0.65 * n.vel; g.fillStyle = TRACK_COLORS[n.track % TRACK_COLORS.length];
    g.fillRect(X(n.t), Y(n.midi) + 0.5, Math.max(2, X(n.t + n.dur) - X(n.t) - 1), Math.max(2, nh - 1));
  }
  g.globalAlpha = 1;
  d.rows.forEach((name, i) => {
    const yy = y + h - lanes + i * 9;
    g.fillStyle = i & 1 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.09)'; g.fillRect(x, yy, w, 9);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '8px ui-monospace, Consolas, monospace'; g.textBaseline = 'top'; g.fillText(name, x + 2, yy + 1);
  });
  g.fillStyle = '#ffe8a3';
  for (const q of d.hits) {
    if (q.t < from || q.t > to) continue;
    const s = 2 + q.vel * 6;
    g.globalAlpha = 0.4 + 0.6 * q.vel; g.fillRect(X(q.t), y + h - lanes + q.row * 9 + (9 - s) / 2, 2.5, s);
  }
  g.globalAlpha = 1;
}
