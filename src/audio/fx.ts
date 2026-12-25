// Effects for whole tracks and whole mixes: tone, dirt, movement, reverb, echo, loudness.
//
// They work in place on stereo buffers. Every oscillating effect is a pure function of time and completes a whole number of
// cycles in a song's loop, so the end of a loop flows into its beginning without a seam.
import { SR, Svf, Noise, amp as ampCurve, db, drive, filt, sat, sin1, soften, type Ctl } from './dsp.ts';

/** Per-track effects, applied in the order listed. Everything is optional; amounts are 0..1 unless noted. */
export interface FxSpec {
  /** Resonances of an instrument's body: [Hz, boost in dB, sharpness]. */
  body?: [number, number, number][];
  hp?: Ctl; // remove everything below (Hz)
  lp?: Ctl; // remove everything above (Hz)
  low?: number; // bass shelf, dB
  mid?: number; // presence around 1.2 kHz, dB
  high?: number; // treble shelf, dB
  drive?: number; // warmth .. fuzz
  cab?: boolean; // guitar loudspeaker: no fizz, some chest
  crush?: number; // lo-fi: fewer bits, lower sample rate
  wah?: number; // the filter opens when the notes are loud
  phaser?: number;
  chorus?: number; // wide and slightly out of tune with itself
  ensemble?: number; // string machine: a whole section out of a few voices
  vibrato?: [rate: number, cents: number];
  tremolo?: [rate: number, depth: number]; // volume wobble; swings between the speakers
  rotary?: number; // organ loudspeaker: 0 = turning slowly, 1 = fast
}

/** Where the loop starts and how long it is, in samples, so that movement can line up with it. */
export interface LoopClock { start: number; length: number }
/** Stretches of a track that contain sound: [from, to) in samples. */
export type Spans = [number, number][];

/** The nearest rate (Hz) that fits a whole number of cycles into the loop, in cycles per sample. */
const lock = (rate: number, c: LoopClock): number => (c.length > 0 ? Math.max(1, Math.round((rate * c.length) / SR)) / c.length : rate / SR);

/**
 * Applies a track's effects in place. With `mono`, only `l` holds sound: the tone shaping then runs once instead of twice, and `r` is
 * filled in as soon as an effect needs two channels. Returns whether the result is still mono.
 */
export function applyFx(l: Float32Array, r: Float32Array, fx: FxSpec, spans: Spans, clock: LoopClock, mono = false): boolean {
  const wide = !!fx.phaser || !!fx.vibrato || !!fx.chorus || !!fx.ensemble || !!fx.tremolo || fx.rotary !== undefined;
  for (const [a, b] of spans) {
    const n = b - a;
    for (const x of mono ? [l] : [l, r]) {
      if (fx.body) for (const [f, g, q] of fx.body) filt(x, 'peak', f, q, a, n, g);
      if (fx.hp !== undefined) filt(x, 'hp', shift(fx.hp, a), 0.707, a, n);
      if (fx.lp !== undefined) filt(x, 'lp', shift(fx.lp, a), 0.707, a, n);
      if (fx.low) shelf(x, 180, fx.low, false, a, b);
      if (fx.mid) filt(x, 'peak', 1200, 0.8, a, n, fx.mid);
      if (fx.high) shelf(x, 4200, fx.high, true, a, b);
      if (fx.drive) { drive(x, 1 + fx.drive * fx.drive * 24, 0.12, a, n); filt(x, 'hp', 24, 0.707, a, n); }
      if (fx.cab) { filt(x, 'hp', 85, 0.8, a, n); filt(x, 'peak', 2300, 1.2, a, n, 3); filt(x, 'lp', 4300, 0.9, a, n); filt(x, 'lp', 5200, 0.7, a, n); }
      if (fx.crush) crush(x, fx.crush, a, b);
      if (fx.wah) wah(x, fx.wah, a, b);
    }
    if (mono && wide) r.set(l.subarray(a, b), a);
    if (fx.phaser) phaser(l, r, fx.phaser, a, b, clock);
    if (fx.vibrato) chorusLike(l, r, a, b, clock, { rate: fx.vibrato[0], depth: (fx.vibrato[1] / 1200) * Math.LN2 / (2 * Math.PI * fx.vibrato[0]), base: 0.006, dry: 0, wet: 1, spread: 0 });
    if (fx.chorus) chorusLike(l, r, a, b, clock, { rate: 0.7, depth: 0.0022, base: 0.013, dry: 1 - 0.35 * fx.chorus, wet: 0.65 * fx.chorus, spread: 0.5 });
    if (fx.ensemble) ensemble(l, r, fx.ensemble, a, b, clock);
    if (fx.tremolo) tremolo(l, r, fx.tremolo[0], fx.tremolo[1], a, b, clock);
    if (fx.rotary !== undefined) rotary(l, r, fx.rotary, a, b, clock);
  }
  return mono && !wide;
}

const shift = (c: Ctl, a: number): Ctl => (typeof c === 'number' ? c : (t) => c(t + a / SR));

/** Low or high shelf made from a one-pole split. */
function shelf(x: Float32Array, fc: number, gain: number, high: boolean, a: number, b: number): void {
  const c = 1 - Math.exp((-2 * Math.PI * fc) / SR), g = db(gain) - 1;
  let y = 0;
  for (let i = a; i < b; i++) { y += c * (x[i] - y); x[i] += g * (high ? x[i] - y : y); }
}

function crush(x: Float32Array, amount: number, a: number, b: number): void {
  const step = 2 ** (-11 + 6 * amount), hold = 1 + amount * 6;
  let h = 0, k = hold;
  for (let i = a; i < b; i++) {
    if (++k >= hold) { k -= hold; h = Math.round(x[i] / step) * step; }
    x[i] = h;
  }
  filt(x, 'lp', 15000 - 8000 * amount, 0.7, a, b - a);
}

function wah(x: Float32Array, amount: number, a: number, b: number): void {
  const s = new Svf(), up = 1 - Math.exp(-1 / (SR * 0.006)), down = 1 - Math.exp(-1 / (SR * 0.11));
  let e = 0;
  for (let i = a; i < b; i++) {
    const v = Math.abs(x[i]);
    e += (v > e ? up : down) * (v - e);
    if ((i & 15) === 0) s.set(320 * 2 ** (3.1 * sat(e * 3.2) * (0.4 + 0.6 * amount)), 3.2);
    x[i] = x[i] * (1 - amount * 0.85) + s.bp(x[i]) * amount * 1.9;
  }
}

function phaser(l: Float32Array, r: Float32Array, amount: number, a: number, b: number, clock: LoopClock): void {
  const rate = lock(0.32, clock);
  for (let ch = 0; ch < 2; ch++) {
    const x = ch ? r : l, z = new Float64Array(6);
    let c = 0, fb = 0;
    for (let i = a; i < b; i++) {
      if ((i & 15) === 0) {
        const f = 300 * 2 ** (1.7 + 1.7 * sin1((i - clock.start) * rate + ch * 0.18 + 1000));
        const t = Math.tan((Math.PI * f) / SR);
        c = (t - 1) / (t + 1);
      }
      let y = x[i] + fb * 0.45;
      for (let k = 0; k < 6; k++) { const v = y - c * z[k]; y = c * v + z[k]; z[k] = v; }
      fb = y;
      x[i] = x[i] * (1 - 0.4 * amount) + y * 0.6 * amount;
    }
  }
}

interface ChorusOpts { rate: number; depth: number; base: number; dry: number; wet: number; spread: number }
function chorusLike(l: Float32Array, r: Float32Array, a: number, b: number, clock: LoopClock, o: ChorusOpts): void {
  const rate = lock(o.rate, clock), size = 4096, line = new Float32Array(size);
  for (let ch = 0; ch < 2; ch++) {
    const x = ch ? r : l;
    line.fill(0);
    for (let i = a; i < b; i++) {
      line[i & 4095] = x[i];
      const p = i - (o.base + o.depth * sin1((i - clock.start) * rate + ch * o.spread + 1000)) * SR;
      const k = Math.floor(p), f = p - k;
      const w = k < a ? 0 : line[k & 4095] + f * (line[(k + 1) & 4095] - line[k & 4095]);
      x[i] = x[i] * o.dry + w * o.wet;
    }
  }
}

function ensemble(l: Float32Array, r: Float32Array, amount: number, a: number, b: number, clock: LoopClock): void {
  const slow = lock(0.55, clock), fast = lock(5.6, clock), line = new Float32Array(4096), STEP = 32; // the taps drift slowly: straight lines between points 32 samples apart
  const lag = (i: number, ph: number): number => { const t = i - clock.start; return (0.009 + 0.0021 * sin1(t * slow + ph + 1000) + 0.00022 * sin1(t * fast + ph * 1.7 + 1000)) * SR; };
  const tap = (i: number, d: number): number => { const p = i - d, k = Math.floor(p), f = p - k; return k < a ? 0 : line[k & 4095] + f * (line[(k + 1) & 4095] - line[k & 4095]); };
  const dry = 1 - 0.55 * amount, wet = 0.62 * amount;
  let x0 = lag(a, 0), y0 = lag(a, 1 / 3), z0 = lag(a, 2 / 3);
  for (let at = a; at < b; at += STEP) {
    const x1 = lag(at + STEP, 0), y1 = lag(at + STEP, 1 / 3), z1 = lag(at + STEP, 2 / 3), dx = (x1 - x0) / STEP, dy = (y1 - y0) / STEP, dz = (z1 - z0) / STEP;
    for (let i = at, e = Math.min(b, at + STEP); i < e; i++) {
      line[i & 4095] = (l[i] + r[i]) * 0.5;
      const x = tap(i, x0), y = tap(i, y0), z = tap(i, z0);
      l[i] = l[i] * dry + (x + 0.7 * y) * wet;
      r[i] = r[i] * dry + (z + 0.7 * y) * wet;
      x0 += dx; y0 += dy; z0 += dz;
    }
    x0 = x1; y0 = y1; z0 = z1;
  }
}

function tremolo(l: Float32Array, r: Float32Array, rate: number, depth: number, a: number, b: number, clock: LoopClock): void {
  const w = lock(rate, clock);
  for (let i = a; i < b; i++) {
    const p = (i - clock.start) * w + 1000;
    l[i] *= 1 - depth * (0.5 + 0.5 * sin1(p));
    r[i] *= 1 - depth * (0.5 + 0.5 * sin1(p + 0.36));
  }
}

function rotary(l: Float32Array, r: Float32Array, speed: number, a: number, b: number, clock: LoopClock): void {
  const horn = lock(0.8 + 5.9 * speed, clock), drum = lock(0.7 + 5.1 * speed, clock);
  const line = new Float32Array(2048), c = 1 - Math.exp((-2 * Math.PI * 800) / SR);
  let y = 0;
  for (let i = a; i < b; i++) {
    const m = (l[i] + r[i]) * 0.5;
    y += c * (m - y);
    line[i & 2047] = m - y;
    const ph = (i - clock.start) * horn + 1000, s = sin1(ph), k = sin1(ph + 0.25);
    const read = (d: number): number => { const p = i - d, q = Math.floor(p), f = p - q; return q < a ? 0 : line[q & 2047] + f * (line[(q + 1) & 2047] - line[q & 2047]); };
    const hl = read(40 + 17 * s) * (0.72 + 0.28 * k), hr = read(40 - 17 * s) * (0.72 - 0.28 * k);
    const lo = y * (0.86 + 0.14 * sin1((i - clock.start) * drum + 1000));
    l[i] = lo + hl * 1.1; r[i] = lo + hr * 1.1;
  }
}

// ------------------------------------------------------------------------------------------------------ reverb

export interface SpaceSpec {
  t60: number; // seconds to fade away
  damp: number; // Hz above which it fades faster
  size: number; // 0.3 cupboard .. 2 cathedral
  predelay: number; // seconds before the room answers
  early: number; // 0..1 distinct first reflections
  lowCut?: number; // Hz, keeps basses dry
  shimmer?: number; // 0..1 an octave of ghosts above
  spring?: boolean; // the boingy tank inside a guitar amplifier
}

export const SPACES = {
  room: { t60: 0.45, damp: 5200, size: 0.45, predelay: 0.004, early: 0.7 },
  club: { t60: 0.95, damp: 4200, size: 0.75, predelay: 0.012, early: 0.5 },
  hall: { t60: 2.2, damp: 4600, size: 1.2, predelay: 0.024, early: 0.3 },
  plate: { t60: 1.7, damp: 7500, size: 0.8, predelay: 0.006, early: 0 },
  cathedral: { t60: 4.2, damp: 3000, size: 1.8, predelay: 0.045, early: 0.2 },
  spring: { t60: 1.9, damp: 3600, size: 0.6, predelay: 0.002, early: 0, spring: true, lowCut: 260 },
  dream: { t60: 4.4, damp: 5200, size: 1.6, predelay: 0.03, early: 0, shimmer: 0.35 },
  cosmos: { t60: 6, damp: 4200, size: 2, predelay: 0.05, early: 0, shimmer: 0.6 },
} satisfies Record<string, SpaceSpec>;
export type SpaceName = keyof typeof SPACES;

/** Fed into everything that echoes. A tail that dies away for minutes ends in numbers so small that processors handle them a hundred times slower. */
const FAINT = 1e-20;
const LINES = [809, 941, 1061, 1213, 1367, 1511, 1699, 1877]; // samples at half rate, mutually prime
const DIFFUSE = [113, 163, 241, 337];
const EARLY = [7.9, 13.1, 19.7, 27.3, 36.1]; // ms

/** A delay line that is read and written one block at a time. */
class Line {
  readonly len: number;
  private b: Float32Array; private mask: number; private w = 0;
  constructor(len: number, block: number) { this.len = len; const size = 1 << Math.ceil(Math.log2(len + block)); this.b = new Float32Array(size); this.mask = size - 1; }
  write(x: Float32Array, n: number): void { const { b, mask, w } = this; for (let i = 0; i < n; i++) b[(w + i) & mask] = x[i]; this.w = (w + n) & mask; }
  /** Reads what was written `delay` samples before the block that is about to be written. */
  read(out: Float32Array, n: number, delay = this.len): void { const { b, mask } = this, p = this.w - delay + mask + 1; for (let i = 0; i < n; i++) out[i] = b[(p + i) & mask]; }
  /** Adds gain * (what was written `delay` samples before the block written last). */
  tap(out: Float32Array, n: number, delay: number, gain: number): void { const { b, mask } = this, p = this.w - n - delay + 2 * (mask + 1); for (let i = 0; i < n; i++) out[i] += gain * b[(p + i) & mask]; }
  /** Schroeder all-pass: scatters a click into a cloud without colouring it. Needs a delay of at least one block. */
  allpass(x: Float32Array, n: number, g: number): void {
    const { b, mask, w } = this, p = w - this.len + mask + 1;
    for (let i = 0; i < n; i++) { const z = b[(p + i) & mask], y = x[i] + g * z; b[(w + i) & mask] = y; x[i] = z - g * y; }
    this.w = (w + n) & mask;
  }
}

/**
 * Feedback-delay-network reverb. Reads the sends, ADDS the wet signal to the outputs. Runs at half the sample rate: a reverb has no
 * business above 11 kHz, and this makes it twice as fast and a little warmer. Works in short blocks, because eight tight loops over
 * one delay line each are much faster than one loop over eight delay lines.
 */
export function reverb(sl: Float32Array, sr: Float32Array, ol: Float32Array, or: Float32Array, sp: SpaceSpec, wet: number, from = 0, to = sl.length): void {
  const HR = SR / 2, N = (to - from) >> 1, B = 64;
  const lines = LINES.map((x) => new Line(Math.max(B + 1, Math.round(x * sp.size)), B));
  const fb = lines.map((x) => 10 ** ((-3 * x.len) / HR / sp.t60)), lp = new Float64Array(8);
  const damp = 1 - Math.exp((-2 * Math.PI * Math.min(sp.damp, 9500)) / HR), cut = Math.exp((-2 * Math.PI * (sp.lowCut ?? 140)) / HR);
  const scatter = [0, 1].map((c) => DIFFUSE.map((x) => new Line(Math.round((x + c * 11) * Math.min(1.2, 0.5 + sp.size * 0.5)), B)));
  const pre = Math.round(sp.predelay * HR), taps = [0, 1].map((c) => EARLY.map((ms, k) => Math.round(((ms + c * (1.7 + k * 0.9)) * Math.min(1.5, sp.size) * HR) / 1000)));
  const input = [0, 1].map(() => new Line(pre + Math.max(...taps[1]) + B, B));
  const block = (): Float32Array => new Float32Array(B);
  const xl = block(), xr = block(), dl = block(), dr = block(), el = block(), er = block(), v = lines.map(block);
  let hl = 0, hr = 0, pxl = 0, pxr = 0, wl0 = 0, wr0 = 0;
  // shimmer: the tail is fed back an octave higher through two crossfading read heads. Twice nothing is nothing: without the high-pass
  // everything near 0 Hz would stay there and feed itself into a rumble.
  const shim = sp.shimmer ?? 0, SM = 4095, sb = shim > 0 ? new Float32Array(SM + 1) : null, shimOut = block(), shimHp = 1 - Math.exp((-2 * Math.PI * 320) / HR);
  let sph = 0, shimLp = 0, shimLow = 0, shimLow2 = 0;
  // spring: a chain of stretched all-passes makes the highs arrive after the lows, the famous "boing"
  const SN = 34, sz = sp.spring ? [new Float64Array(SN * 2), new Float64Array(SN * 2)] : null;
  const lineGain = 0.36 * wet, earlyGain = sp.early * 0.5 * wet, H = Math.SQRT1_2 / 2;
  for (let at = 0; at < N; at += B) {
    const n = Math.min(B, N - at), s = from + at * 2;
    for (let i = 0; i < n; i++) { // half rate, and a low cut that keeps the bottom end clear
      const a = (sl[s + i * 2] + sl[s + i * 2 + 1]) * 0.5, b = (sr[s + i * 2] + sr[s + i * 2 + 1]) * 0.5;
      hl = cut * (hl + a - pxl); pxl = a; xl[i] = hl;
      hr = cut * (hr + b - pxr); pxr = b; xr[i] = hr;
    }
    input[0].write(xl, n); input[1].write(xr, n);
    dl.fill(FAINT); dr.fill(FAINT); el.fill(0); er.fill(0);
    input[0].tap(dl, n, pre, 1); input[1].tap(dr, n, pre, 1);
    if (sp.early > 0) for (let k = 0; k < 5; k++) { input[k & 1].tap(el, n, pre + taps[0][k], 0.62 - k * 0.09); input[1 - (k & 1)].tap(er, n, pre + taps[1][k], 0.62 - k * 0.09); }
    if (sz) {
      for (let c = 0; c < 2; c++) {
        const z = sz[c], x = c ? dr : dl;
        for (let i = 0; i < n; i++) {
          let y = x[i];
          for (let k = 0; k < SN * 2; k += 2) { const o = z[k + 1] - 0.62 * y, w = y + 0.62 * o; z[k + 1] = z[k]; z[k] = w; y = o; }
          x[i] = y;
        }
      }
    }
    if (sb) for (let i = 0; i < n; i++) { dl[i] += shimOut[i] * shim; dr[i] += shimOut[i] * shim; }
    for (let k = 0; k < 4; k++) { scatter[0][k].allpass(dl, n, 0.6); scatter[1][k].allpass(dr, n, 0.6); }
    for (let k = 0; k < 8; k++) {
      const x = v[k], g = fb[k];
      lines[k].read(x, n);
      let y = lp[k];
      for (let i = 0; i < n; i++) { y += damp * (x[i] - y); x[i] = y * g; }
      lp[k] = y;
    }
    const [v0, v1, v2, v3, v4, v5, v6, v7] = v;
    for (let i = 0; i < n; i++) {
      const a = (v0[i] + v2[i] - v4[i] + v6[i] - v5[i] * 0.5) * lineGain + el[i] * earlyGain, b = (v1[i] + v3[i] - v7[i] + v5[i] - v2[i] * 0.5) * lineGain + er[i] * earlyGain, j = s + i * 2;
      // linear interpolation back up to full rate
      ol[j] += (wl0 + a) * 0.5; ol[j + 1] += a; wl0 = a;
      or[j] += (wr0 + b) * 0.5; or[j + 1] += b; wr0 = b;
    }
    if (sb) {
      for (let i = 0; i < n; i++) sb[(at + i) & SM] = (v0[i] + v2[i] * 0.5 - v4[i] + v6[i] + v1[i] + v3[i] - v7[i] + v5[i] * 0.5) * 0.3;
      for (let i = 0; i < n; i++) {
        sph += 1 / 1900; if (sph >= 1) sph -= 1;
        let y = 0;
        for (let h = 0; h < 2; h++) {
          const ph = (sph + h * 0.5) % 1, p = at + i - (1 - ph) * 1900 - 2, k = Math.floor(p), f = p - k, w = Math.sin(Math.PI * ph);
          y += (sb[k & SM] + f * (sb[(k + 1) & SM] - sb[k & SM])) * w * w;
        }
        shimLp += 0.45 * (y - shimLp);
        shimLow += shimHp * (shimLp - shimLow);
        const h = shimLp - shimLow;
        shimLow2 += shimHp * (h - shimLow2);
        shimOut[i] = h - shimLow2;
      }
    }
    // Hadamard mix: every line feeds every other, so the echoes multiply into a smooth wash
    for (let i = 0; i < n; i++) {
      const a0 = v0[i] + v1[i], a1 = v0[i] - v1[i], a2 = v2[i] + v3[i], a3 = v2[i] - v3[i], a4 = v4[i] + v5[i], a5 = v4[i] - v5[i], a6 = v6[i] + v7[i], a7 = v6[i] - v7[i];
      const b0 = a0 + a2, b1 = a1 + a3, b2 = a0 - a2, b3 = a1 - a3, b4 = a4 + a6, b5 = a5 + a7, b6 = a4 - a6, b7 = a5 - a7, l = dl[i], r = dr[i];
      v0[i] = (b0 + b4) * H + l; v1[i] = (b1 + b5) * H + r; v2[i] = (b2 + b6) * H + l; v3[i] = (b3 + b7) * H + r;
      v4[i] = (b0 - b4) * H - l; v5[i] = (b1 - b5) * H + r; v6[i] = (b2 - b6) * H + l; v7[i] = (b3 - b7) * H - r;
    }
    for (let k = 0; k < 8; k++) lines[k].write(v[k], n);
  }
}

/** An impulse response of a space, for a ConvolverNode. */
export function impulse(sp: SpaceSpec, seed = 7): [Float32Array, Float32Array] {
  const n = Math.round(SR * (sp.t60 * 0.72 + sp.predelay + 0.08)) & ~1, fade = 0.06 + sp.t60 * 0.14; // the last 15 dB of the tail cost a lot and nobody hears them
  const l = new Float32Array(n), r = new Float32Array(n), il = new Float32Array(n), ir = new Float32Array(n);
  // a tiny burst instead of a single spike: the first echoes come out rounder
  const N = new Noise(seed);
  for (let i = 0; i < 48; i++) { const e = Math.exp(-i / 9); il[i] = N.next() * e; ir[i] = N.next() * e; }
  il[0] = ir[0] = 1;
  reverb(il, ir, l, r, sp, 1);
  for (const x of [l, r]) { ampCurve(x, (t) => { const k = Math.min(1, (n / SR - t) / fade); return k * k * (3 - 2 * k); }); soften(x, 9000); }
  return [l, r];
}

/** Tempo echo, bouncing between the speakers. Reads the sends, adds to the outputs. */
export function echo(sl: Float32Array, sr: Float32Array, ol: Float32Array, or: Float32Array, o: { time: number; feedback: number; tone: number; wet: number }): void {
  const d = Math.max(64, Math.round(o.time * SR)), a = new Float32Array(d), b = new Float32Array(d);
  const c = 1 - Math.exp((-2 * Math.PI * o.tone) / SR), h = 1 - Math.exp((-2 * Math.PI * 220) / SR);
  let ya = 0, yb = 0, ha = 0, hb = 0;
  for (let i = 0, j = 0; i < sl.length; i++) {
    const x = a[j], y = b[j];
    ya += c * (x - ya); yb += c * (y - yb);
    ha += h * (ya - ha); hb += h * (yb - hb);
    const wl = ya - ha, wr = yb - hb;
    ol[i] += wl * o.wet; or[i] += wr * o.wet;
    a[j] = (sl[i] + sr[i]) * 0.5 + wr * o.feedback + FAINT;
    b[j] = wl + FAINT;
    if (++j >= d) j = 0;
  }
}

// ---------------------------------------------------------------------------------------------------- loudness

/** The "K" weighting of broadcast loudness meters (ITU-R BS.1770): what a level feels like, not what it measures. */
export class KWeight {
  private a = new Float64Array(4); private b = new Float64Array(4);
  next(x: number): number {
    const a = this.a, b = this.b;
    // high shelf, then a high-pass; coefficients from the standard, for 48 kHz
    const y = 1.53512485958697 * x - 2.69169618940638 * a[0] + 1.19839281085285 * a[1] + 1.69065929318241 * a[2] - 0.73248077421585 * a[3];
    a[1] = a[0]; a[0] = x; a[3] = a[2]; a[2] = y;
    const z = y - 2 * b[0] + b[1] + 1.99004745483398 * b[2] - 0.99007225036621 * b[3];
    b[1] = b[0]; b[0] = y; b[3] = b[2]; b[2] = z;
    return z;
  }
}

/** Energy of 100 ms blocks after K-weighting, both channels together. */
function kBlocks(l: Float32Array, r: Float32Array, from: number, to: number): Float64Array {
  const hop = SR / 10, n = Math.max(1, Math.floor((to - from) / hop)), e = new Float64Array(n);
  const kl = new KWeight(), kr = new KWeight();
  for (let b = 0; b < n; b++) {
    let s = 0;
    for (let i = from + b * hop, end = Math.min(to, i + hop); i < end; i++) { const x = kl.next(l[i]), y = kr.next(r[i]); s += x * x + y * y; }
    e[b] = s / hop;
  }
  return e;
}
const lufs = (e: number): number => -0.691 + 10 * Math.log10(Math.max(e, 1e-12));

/** Integrated loudness in LUFS, gated as in EBU R128, plus the loudest 400 ms. */
export const loudness = (l: Float32Array, r: Float32Array = l, from = 0, to = l.length): { integrated: number; momentary: number } => gated(kBlocks(l, r, from, to));

function gated(e: Float64Array): { integrated: number; momentary: number } {
  const win: number[] = [];
  if (e.length < 4) { // shorter than one gating block: judge the energy it has
    let s = 0; for (const x of e) s += x;
    const v = lufs(s / Math.max(1, e.length));
    return { integrated: v, momentary: v };
  }
  for (let i = 0; i + 4 <= e.length; i++) win.push((e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / 4);
  const mean = (floor: number): number => { let s = 0, n = 0; for (const x of win) if (lufs(x) > floor) { s += x; n++; } return n ? s / n : 0; };
  const rough = lufs(mean(-70));
  return { integrated: lufs(mean(rough - 10)), momentary: lufs(Math.max(...win)) };
}

const BLOCK = 64; // samples to one step of the limiter
type Pair = [Float32Array, Float32Array];
type Seam = { a: number; b: number };

/** Turns "each block may be this loud" into a gain that moves smoothly: it looks ahead 5 blocks (7 ms) and recovers over about `release` seconds. Returns its lowest point. */
function follow(need: Float32Array, node: Float32Array, release: number, seam?: Seam): number {
  const m = need.length - 1, rec = 1 - Math.exp(-BLOCK / (SR * release));
  let g = 1, worst = 1;
  need[m] = 1;
  for (let b = 0; b <= m; b++) {
    let t = 1;
    for (let k = Math.max(0, b - 1); k <= Math.min(m, b + 5); k++) t = Math.min(t, need[k]);
    g = t < g ? g + (t - g) * 0.45 : g + (t - g) * rec;
    node[b] = Math.min(g, need[b], b > 0 ? need[b - 1] : 1);
    if (node[b] < worst) worst = node[b];
  }
  if (seam) { // both ends of the loop meet at the same gain (turning down is always safe, turning up is not)
    const a = Math.round(seam.a / BLOCK), b = Math.round(seam.b / BLOCK), w = Math.min(60, a, b - a), low = Math.min(node[a], node[b]);
    for (let k = 0; k <= w; k++) for (const j of [b - k, a - k, a + k]) node[j] = Math.min(node[j], low + ((node[j] - low) * k) / w);
  }
  return worst;
}
function turn([l, r]: Pair, node: Float32Array, gain: number): void {
  for (let i = 0; i < l.length; i++) {
    const b = (i / BLOCK) | 0, f = (i - b * BLOCK) / BLOCK, k = gain * (node[b] + f * (node[b + 1] - node[b]));
    l[i] *= k; r[i] *= k;
  }
}

/**
 * Brings a set of stems that play together to a target loudness, with a look-ahead limiter that watches their SUM and turns all of
 * them down together, so the mix keeps its balance whichever stems the game lets through. `seam` joins the two ends of a loop.
 */
export function master(stems: Pair[], target: number, ceiling: number, seam?: Seam): { gain: number; reduction: number } {
  const n = stems[0][0].length, sl = new Float32Array(n), sr = new Float32Array(n);
  for (const [l, r] of stems) for (let i = 0; i < n; i++) { sl[i] += l[i]; sr[i] += r[i]; }
  const m = Math.ceil(n / BLOCK), need = new Float32Array(m + 1), node = new Float32Array(m + 1), crest = new Float32Array(m), energy = kBlocks(sl, sr, 0, n);
  for (let b = 0; b < m; b++) {
    let p = 0;
    for (let i = b * BLOCK, e = Math.min(n, i + BLOCK); i < e; i++) { const x = Math.abs(sl[i]), y = Math.abs(sr[i]); if (x > p) p = x; if (y > p) p = y; }
    crest[b] = p;
  }
  let gain = db(target - gated(energy).integrated), reduction = 1;
  const lim = db(ceiling);
  for (let pass = 0; pass < PASSES; pass++) {
    for (let b = 0; b < m; b++) need[b] = Math.min(1, lim / Math.max(1e-9, crest[b] * gain));
    reduction = follow(need, node, 0.12, pass === PASSES - 1 ? seam : undefined);
    if (pass === PASSES - 1) break;
    // limiting costs a little loudness: work out what is left (75 limiter blocks to one of the meter's) and make up for it
    const per = SR / 10 / BLOCK, left = energy.map((e, k) => { let q = 0; for (let b = k * per; b < (k + 1) * per; b++) q += node[Math.min(m, b)] ** 2; return (e * gain * gain * q) / per; });
    gain *= db(Math.min(3, Math.max(-3, target - gated(left).integrated)));
  }
  for (const s of stems) turn(s, node, gain);
  return { gain, reduction };
}
const PASSES = 4;

/** Puts one more stem on top of a finished mix. Where the two together would rise above the ceiling, the newcomer gives way for a moment. */
export function ride(extra: Pair, mix: Pair[], gain: number, ceiling: number, seam?: Seam): number {
  const n = extra[0].length, m = Math.ceil(n / BLOCK), need = new Float32Array(m + 1).fill(1), node = new Float32Array(m + 1), lim = db(ceiling);
  for (let c = 0; c < 2; c++) for (let b = 0; b < m; b++) for (let i = b * BLOCK, e = Math.min(n, i + BLOCK); i < e; i++) {
    let s = 0;
    for (const x of mix) s += x[c][i];
    const f = extra[c][i] * gain, sum = s + f;
    if (Math.abs(sum) > lim) need[b] = Math.min(need[b], Math.max(0, ((sum > 0 ? lim : -lim) - s) / f));
  }
  const reduction = follow(need, node, 0.05, seam);
  turn(extra, node, gain);
  return reduction;
}
