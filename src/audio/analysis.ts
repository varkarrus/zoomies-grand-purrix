// Ears for people without ears: measurements used by dev/audio.html to judge sounds and songs. Not shipped with the game.
import { SR, toDb } from './dsp.ts';
import { loudness } from './fx.ts';

/** In-place radix-2 FFT. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const a = re[i]; re[i] = re[j]; re[j] = a; const b = im[i]; im[i] = im[j]; im[j] = b; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = i; k < i + half; k++) {
        const j = k + half, xr = re[j] * cr - im[j] * ci, xi = re[j] * ci + im[j] * cr;
        re[j] = re[k] - xr; im[j] = im[k] - xi; re[k] += xr; im[k] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

/** Magnitude spectrum of a Hann-windowed stretch, scaled so that a full-scale sine reads 1. Bin k is k * SR / size Hz. */
export function spectrum(x: Float32Array, from: number, size: number): Float32Array {
  const re = new Float64Array(size), im = new Float64Array(size);
  for (let i = 0; i < size; i++) re[i] = (x[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
  fft(re, im);
  const out = new Float32Array(size / 2);
  for (let k = 0; k < out.length; k++) out[k] = (Math.hypot(re[k], im[k]) * 4) / size;
  return out;
}

/** Average spectrum of a whole sound. */
export function longSpectrum(x: Float32Array, size = 4096): Float32Array {
  const acc = new Float32Array(size / 2), hop = Math.max(size / 2, Math.floor(x.length / 200));
  let n = 0;
  for (let i = 0; i === 0 || i + size <= x.length; i += hop) { const s = spectrum(x, i, size); for (let k = 0; k < acc.length; k++) acc[k] += s[k] * s[k]; n++; }
  for (let k = 0; k < acc.length; k++) acc[k] = Math.sqrt(acc[k] / n);
  return acc;
}

/** Centre of gravity of the spectrum in Hz: how bright something is. */
export function centroid(x: Float32Array): number {
  const s = longSpectrum(x);
  let a = 0, b = 0;
  for (let k = 1; k < s.length; k++) { a += s[k] * s[k] * k; b += s[k] * s[k]; }
  return b > 0 ? ((a / b) * SR) / 2 / s.length : 0;
}

/** Share of the energy between two frequencies, 0..1. */
export function band(s: Float32Array, lo: number, hi: number): number {
  let a = 0, b = 0;
  const w = SR / 2 / s.length;
  for (let k = 1; k < s.length; k++) { const e = s[k] * s[k]; b += e; if (k * w >= lo && k * w < hi) a += e; }
  return b > 0 ? a / b : 0;
}

/** Fundamental frequency around sample `at` by the YIN method; 0 when there is no clear pitch. */
export function pitchAt(x: Float32Array, at: number, lo = 30, hi = 2500, size = 4096): { hz: number; clarity: number } {
  const maxLag = Math.min(size / 2, Math.ceil(SR / lo)), minLag = Math.max(2, Math.floor(SR / hi)), W = size - maxLag;
  if (at < 0 || at + size > x.length) return { hz: 0, clarity: 0 };
  const d = new Float64Array(maxLag + 1);
  let run = 0, best = -1, bestV = 1;
  d[0] = 1;
  for (let lag = 1; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = 0; i < W; i++) { const e = x[at + i] - x[at + i + lag]; s += e * e; }
    run += s;
    d[lag] = run > 0 ? (s * lag) / run : 1;
  }
  for (let lag = minLag; lag < maxLag; lag++) {
    if (d[lag] < 0.12 && d[lag] <= d[lag + 1]) { best = lag; bestV = d[lag]; break; }
    if (d[lag] < bestV) { bestV = d[lag]; best = lag; }
  }
  if (best < 1 || bestV > 0.45) return { hz: 0, clarity: 1 - bestV };
  const a = d[best - 1], b = d[best], c = d[best + 1] ?? b, den = a - 2 * b + c;
  return { hz: SR / (best + (den !== 0 ? (0.5 * (a - c)) / den : 0)), clarity: 1 - bestV };
}

/** Pitch over time, one reading every `step` seconds. */
export function pitchTrack(x: Float32Array, step = 0.02, lo = 60, hi = 2200): { t: number; hz: number }[] {
  const out: { t: number; hz: number }[] = [], size = lo < 100 ? 4096 : 2048;
  for (let i = 0; i + size < x.length; i += Math.round(step * SR)) out.push({ t: (i + size / 2) / SR, hz: Math.round(pitchAt(x, i, lo, hi, size).hz * 10) / 10 });
  return out;
}

export interface Metrics {
  seconds: number;
  peakDb: number; rmsDb: number;
  lufs: number; // integrated; for short sounds the loudest 400 ms is the better guide
  momentary: number;
  centroid: number; // Hz
  clipped: number; // samples at or beyond full scale
  silent: number; // share of the sound below -60 dBFS
  attackMs: number; // time to reach the peak envelope
  dc: number;
  nan: boolean;
}

export function metrics(l: Float32Array, r: Float32Array = l): Metrics {
  let p = 0, e = 0, clipped = 0, quiet = 0, dc = 0, nan = false;
  for (let i = 0; i < l.length; i++) {
    const a = Math.abs(l[i]), b = Math.abs(r[i]), m = a > b ? a : b;
    if (m !== m) nan = true;
    if (m > p) p = m;
    if (m >= 0.999) clipped++;
    if (m < 0.001) quiet++;
    e += l[i] * l[i] + r[i] * r[i]; dc += l[i];
  }
  let env = 0, attack = 0;
  for (let i = 0; i < l.length; i++) { env = Math.max(Math.abs(l[i]), env * 0.999); if (env >= p * 0.9) { attack = i; break; } }
  const mono = l === r ? l : l.map((v, i) => (v + r[i]) / 2), L = loudness(l, r);
  const round = (v: number, k = 10): number => Math.round(v * k) / k;
  return {
    seconds: round(l.length / SR, 1000), peakDb: round(toDb(p)), rmsDb: round(10 * Math.log10(Math.max(1e-12, e / l.length / 2))),
    lufs: round(L.integrated), momentary: round(L.momentary), centroid: Math.round(centroid(mono)), clipped, silent: round(quiet / l.length, 100),
    attackMs: round((attack / SR) * 1000), dc: round(dc / l.length, 10000), nan,
  };
}

/**
 * How noticeable the jump from the end of a loop back to its start is: the step between the two samples, compared with the
 * typical step from one sample to the next around it. Below about 6 nobody can hear it.
 */
export function seam(x: Float32Array, loopStart: number, loopEnd: number): number {
  let typical = 1e-6;
  for (let i = 1; i < 400; i++) typical = Math.max(typical, Math.abs(x[loopEnd - i] - x[loopEnd - i - 1]), Math.abs(x[loopStart + i] - x[loopStart + i - 1]));
  const predicted = 2 * x[loopEnd - 1] - x[loopEnd - 2];
  return Math.round((Math.abs(x[loopStart] - predicted) / typical) * 100) / 100;
}
