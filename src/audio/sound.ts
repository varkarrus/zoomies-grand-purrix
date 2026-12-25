// Two canvases for painting sounds, one layer per call: `Sound` for things that happen once, `Loop` for things that go on.
import { SR, Noise, Svf, WaveSet, ad, amp, drive, fades, filt, fm, modes, noise, osc, peak, pluck, scale, secs, sin1, trimTail, type Ctl, type FmOpts, type Mode, type NoiseColor, type OscOpts, type PluckOpts } from './dsp.ts';

/** Filters and dirt for one layer. */
export interface Shape { lp?: Ctl; hp?: Ctl; bp?: Ctl; q?: Ctl; drive?: number; am?: (t: number) => number }

export class Sound {
  b: Float32Array;
  private seed: number;
  constructor(seconds: number, seed = 1) { this.b = new Float32Array(secs(seconds)); this.seed = seed * 977; }

  /** Renders a layer on its own when it needs filtering, or straight into the mix when it does not. */
  private layer(at: number, dur: number, s: Shape, paint: (out: Float32Array, at: number, len: number) => void): this {
    const from = Math.round(at * SR), len = Math.min(secs(dur), this.b.length - from);
    if (len <= 0) return this;
    if (s.lp === undefined && s.hp === undefined && s.bp === undefined && !s.drive && !s.am) { paint(this.b, from, len); return this; }
    const x = new Float32Array(len);
    paint(x, 0, len);
    if (s.bp !== undefined) filt(x, 'bp', s.bp, s.q ?? 1);
    if (s.hp !== undefined) filt(x, 'hp', s.hp, s.bp === undefined ? (s.q ?? 0.707) : 0.707);
    if (s.lp !== undefined) filt(x, 'lp', s.lp, s.bp === undefined && s.hp === undefined ? (s.q ?? 0.707) : 0.707);
    if (s.drive) drive(x, s.drive);
    if (s.am) amp(x, s.am);
    for (let i = 0; i < len; i++) this.b[from + i] += x[i];
    return this;
  }

  tone(at: number, dur: number, o: OscOpts & Shape): this { return this.layer(at, dur, o, (x, a, n) => osc(x, a, n, o)); }
  fm(at: number, dur: number, o: FmOpts & Shape): this { return this.layer(at, dur, o, (x, a, n) => fm(x, a, n, o)); }
  air(at: number, dur: number, o: { a: Ctl; color?: NoiseColor } & Shape): this { const s = this.next(); return this.layer(at, dur, o, (x, a, n) => noise(x, a, n, o.a, s, o.color)); }
  ring(at: number, list: Mode[], gain = 1, o: Shape = {}): this { return this.layer(at, Math.max(...list.map((m) => m[2])) * 1.2, o, (x, a, n) => modes(x, a, n, list, gain)); }
  string(at: number, dur: number, o: Omit<PluckOpts, 'seed'> & Shape): this { const s = this.next(); return this.layer(at, dur, o, (x, a, n) => pluck(x, a, n, { ...o, seed: s })); }

  /** Mixes a finished buffer in. */
  add(at: number, x: Float32Array, gain = 1): this {
    const from = Math.round(at * SR);
    for (let i = Math.max(0, -from); i < x.length && from + i < this.b.length; i++) this.b[from + i] += x[i] * gain;
    return this;
  }
  /** Processes everything painted so far. */
  all(s: Shape): this {
    if (s.hp !== undefined) filt(this.b, 'hp', s.hp, 0.707);
    if (s.bp !== undefined) filt(this.b, 'bp', s.bp, s.q ?? 1);
    if (s.lp !== undefined) filt(this.b, 'lp', s.lp, 0.707);
    if (s.drive) drive(this.b, s.drive);
    if (s.am) amp(this.b, s.am);
    return this;
  }
  /** A repeatable random number, -1..1. */
  rnd(): number { return new Noise(this.next()).next(); }
  private next(): number { return (this.seed = (this.seed * 31 + 7) | 0); }

  /** The finished sound: tail trimmed, no clicks at the ends, peak at `level` (dBFS) when given. */
  out(level?: number): Float32Array {
    const x = trimTail(this.b);
    fades(x, 0.0004, x.length < this.b.length ? 0.004 : Math.min(0.09, (0.3 * x.length) / SR)); // a note that is still ringing when the time is up is let go, not cut off
    if (level !== undefined) scale(x, 10 ** (level / 20) / Math.max(1e-6, peak(x)));
    return x;
  }
}

/** A cloud of metal partials spread between two frequencies: cymbals, lids, cutlery. */
export function metal(seed: number, count: number, lo: number, hi: number, decay: number, tilt = 0): Mode[] {
  const n = new Noise(seed), list: Mode[] = [];
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 + 0.45 * n.next()) / count, f = lo * (hi / lo) ** x;
    list.push([f, (0.55 + 0.45 * n.next()) * (f / lo) ** tilt * (n.next() > 0 ? 1 : -1), decay * (1.25 - 0.75 * x) * (1 + 0.3 * n.next())]);
  }
  return list;
}

/** Envelope of several hits in quick succession: [time, level] each with the same decay. */
export const hits = (d: number, ...h: [number, number][]) => (t: number): number => {
  let v = 0;
  for (const [at, g] of h) if (t >= at) v = Math.max(v, g * ad(0.0007, d)(t - at));
  return v;
};

// ------------------------------------------------------------------------------------------------ seamless loops

/** A value that may move with the position 0..1 in a loop. To stay seamless it has to end where it began. */
export type Around = number | ((p: number) => number);

/** White noise that fills a loop. */
export function loopNoise(n: number, seed: number): Float32Array<ArrayBuffer> { const x = new Float32Array(n), N = new Noise(seed); for (let i = 0; i < n; i++) x[i] = N.next(); return x; }

/** Filters a loop as if it had been playing forever: after one round the filter has forgotten its silent start. */
export function loopFilter(x: Float32Array, kind: 'lp' | 'hp' | 'bp', fc: Around, q = 0.8): Float32Array<ArrayBuffer> {
  const s = new Svf(), n = x.length, out = new Float32Array(n);
  if (typeof fc === 'number') s.set(fc, q);
  for (let round = 0; round < 2; round++) for (let i = 0; i < n; i++) {
    if (typeof fc !== 'number' && (i & 31) === 0) s.set(fc(i / n), q);
    out[i] = kind === 'lp' ? s.lp(x[i]) : kind === 'hp' ? s.hp(x[i]) : s.bp(x[i]);
  }
  return out;
}

/** Adds a short sound to a loop, starting at sample `at`; what hangs over the end continues at the beginning. */
export function wrapAdd(loop: Float32Array, at: number, x: Float32Array, g = 1): void {
  const n = loop.length;
  let j = ((Math.round(at) % n) + n) % n;
  for (let i = 0; i < x.length; i++) { loop[j] += x[i] * g; if (++j >= n) j = 0; }
}

/**
 * A canvas for seamless stereo loops: rain, wind, engines, rooms. Everything painted over the end continues at the beginning, noise is
 * filtered as if it had been playing forever, and tones are nudged to a whole number of cycles.
 */
export class Loop {
  l: Float32Array; r: Float32Array;
  readonly n: number;
  private seed: number;
  constructor(seconds: number, seed = 1) { this.n = secs(seconds); this.l = new Float32Array(this.n); this.r = new Float32Array(this.n); this.seed = seed * 613; }

  /** Filtered noise. `wide` 1 = different noise in each ear, 0 = one point in the middle. */
  noise(o: { a: Around; lp?: Around; hp?: Around; bp?: Around; q?: number; wide?: number; pan?: number }): this {
    const one = (): Float32Array => {
      let x = loopNoise(this.n, (this.seed = (this.seed * 31 + 11) | 0));
      if (o.bp !== undefined) x = loopFilter(x, 'bp', o.bp, o.q ?? 0.8);
      if (o.hp !== undefined) x = loopFilter(x, 'hp', o.hp, 0.707);
      if (o.lp !== undefined) x = loopFilter(x, 'lp', o.lp, o.bp === undefined && o.hp === undefined ? (o.q ?? 0.707) : 0.707);
      if (typeof o.a === 'number') scale(x, o.a); else for (let i = 0; i < this.n; i++) x[i] *= o.a(i / this.n);
      return x;
    };
    const wide = o.wide ?? 1, mid = wide < 1 ? one() : null, side = [wide > 0 ? one() : null, wide > 0 ? one() : null], [gl, gr] = place(o.pan ?? 0);
    for (let i = 0; i < this.n; i++) { const m = mid ? mid[i] * (1 - wide) : 0; this.l[i] += (m + (side[0] ? side[0][i] * wide : 0)) * gl; this.r[i] += (m + (side[1] ? side[1][i] * wide : 0)) * gr; }
    return this;
  }
  /** A steady tone; `a` may breathe. */
  tone(f: number, a: Around, o: { wave?: WaveSet; pan?: number; phase?: number } = {}): this {
    const cycles = Math.max(1, Math.round((f * this.n) / SR)), [gl, gr] = place(o.pan ?? 0), T = o.wave?.at(f);
    for (let i = 0; i < this.n; i++) {
      const p = (cycles * i) / this.n + (o.phase ?? 0), g = typeof a === 'number' ? a : a(i / this.n);
      let y: number;
      if (T) { const x = (p - Math.floor(p)) * (T.length - 1), k = x | 0; y = T[k] + (x - k) * (T[k + 1] - T[k]); } else y = sin1(p);
      this.l[i] += y * g * gl; this.r[i] += y * g * gr;
    }
    return this;
  }
  /** Mixes a finished sound in at `at` seconds. */
  add(at: number, x: Float32Array, g = 1, pan = 0): this {
    const [gl, gr] = place(pan);
    wrapAdd(this.l, at * SR, x, g * gl); wrapAdd(this.r, at * SR, x, g * gr);
    return this;
  }
  /** Runs both ears through a filter. */
  all(kind: 'lp' | 'hp' | 'bp', fc: Around, q = 0.707): this { this.l = loopFilter(this.l, kind, fc, q); this.r = loopFilter(this.r, kind, fc, q); return this; }
}

/** Equal-power panning, 1 on both sides in the middle. */
export const place = (pan: number): [number, number] => { const a = ((Math.min(1, Math.max(-1, pan)) + 1) * Math.PI) / 4; return [Math.cos(a) * Math.SQRT2, Math.sin(a) * Math.SQRT2]; };
