// Signal processing shared by the instruments, the drum kits, the sound effects and the cat voices.
//
// Everything in src/audio except audio.ts is plain arithmetic on Float32Arrays: no DOM, no WebAudio. So every sound is
// deterministic, a worker can render songs while the game keeps running, and tools can measure them without a browser.
//
// The building blocks ADD a layer into a mono buffer: osc, fm, noise, modes, pluck. Filters and shapers work in place.
// A parameter that moves is a function of time (seconds since the layer started); see `Ctl`.

export const SR = 48000;
const TAU = Math.PI * 2;

/** A parameter: a constant, or a function of time in seconds. Evaluated every 16 samples and interpolated in between. */
export type Ctl = number | ((t: number) => number);
const CTL = 16;
const at0 = (c: Ctl): number => (typeof c === 'number' ? c : c(0));

export const midiHz = (m: number): number => 440 * 2 ** ((m - 69) / 12);
export const db = (d: number): number => 10 ** (d / 20);
export const toDb = (g: number): number => 20 * Math.log10(Math.max(g, 1e-9));
export const secs = (t: number): number => Math.max(1, Math.round(t * SR));

// ------------------------------------------------------------------------------------------- control curves

const K60 = Math.log(1000); // decay times are always "seconds to fall by 60 dB"

/** Attack `a` seconds, then an exponential decay lasting `d` seconds (to -60 dB). The envelope of everything that is hit. */
export const ad = (a: number, d: number, peak = 1) => (t: number): number =>
  t < 0 ? 0 : t < a ? (peak * t) / a : peak * Math.exp((-K60 * (t - a)) / d);

/** Attack, decay to a sustain level, release after `gate`. Exponential like an analogue envelope. */
export function adsr(a: number, d: number, s: number, r: number, gate: number, peak = 1): (t: number) => number {
  const held = (t: number): number => (t < a ? 1 - (1 - t / a) ** 1.6 : s + (1 - s) * Math.exp((-K60 * 0.7 * (t - a)) / d));
  const last = held(gate);
  return (t) => (t < 0 ? 0 : peak * (t < gate ? held(t) : last * Math.exp((-K60 * (t - gate)) / r)));
}

/** Straight lines through [time, value] points. */
export function pts(...p: [number, number][]): (t: number) => number {
  return (t) => {
    if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) {
      if (t < p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (t - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
    }
    return p[p.length - 1][1];
  };
}

/** Like `pts`, but moving in equal ratios: the right way to slide a frequency. Values must be positive. */
export function xpts(...p: [number, number][]): (t: number) => number {
  const f = pts(...p.map(([t, v]): [number, number] => [t, Math.log(v)]));
  return (t) => Math.exp(f(t));
}

/** Smooth curve through [time, value] points: cosine-eased between neighbours. */
export function curve(...p: [number, number][]): (t: number) => number {
  return (t) => {
    if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) {
      if (t < p[i][0]) {
        const x = (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
        return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (0.5 - 0.5 * Math.cos(Math.PI * x));
      }
    }
    return p[p.length - 1][1];
  };
}

// ------------------------------------------------------------------------------------------------- randomness

/** White noise in -1..1, cheap enough for the innermost loops. */
export class Noise {
  private s: number;
  constructor(seed: number) { this.s = (Math.imul(seed | 0, 0x9e3779b1) ^ 0x5bd1e995) | 1; }
  next(): number {
    let s = this.s;
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    this.s = s;
    return s * 4.656612873e-10;
  }
}

/** Slowly wandering value in -1..1, `rate` new targets a second: vibrato drift, breath, hands that are not machines. */
export function wander(seed: number, rate: number): (t: number) => number {
  const n = new Noise(seed);
  const v: number[] = [];
  return (t) => {
    const x = Math.max(0, t * rate), i = Math.floor(x), f = x - i;
    while (v.length < i + 2) v.push(n.next());
    return v[i] + (v[i + 1] - v[i]) * f * f * (3 - 2 * f);
  };
}

// ------------------------------------------------------------------------------------------------- wavetables

const TABLE = 2048;
const SINE = new Float32Array(TABLE + 1);
for (let i = 0; i <= TABLE; i++) SINE[i] = Math.sin((i / TABLE) * TAU);

/** sin(2*pi*p) for p >= 0, in cycles. */
export function sin1(p: number): number {
  const x = (p - Math.floor(p)) * TABLE, i = x | 0;
  return SINE[i] + (x - i) * (SINE[i + 1] - SINE[i]);
}

/** One cycle built from sine harmonics: amplitude(k) for k = 1..count. */
export function harmonics(count: number, amplitude: (k: number) => number): Float32Array {
  const t = new Float32Array(TABLE + 1);
  for (let k = 1; k <= count; k++) {
    const a = amplitude(k);
    if (Math.abs(a) < 1e-5) continue;
    // stepping through the sine table k entries at a time is exact, because k * i wraps on whole entries
    for (let i = 0, j = 0; i < TABLE; i++, j = (j + k) & (TABLE - 1)) t[i] += a * SINE[j];
  }
  t[TABLE] = t[0];
  return t;
}

const STEPS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384, 512];
/** A waveform without aliasing: one table per half octave, each holding only the harmonics that fit below 20 kHz. */
export class WaveSet {
  private tables: (Float32Array | undefined)[] = [];
  private amp: (k: number) => number;
  constructor(amp: (k: number) => number) { this.amp = amp; }
  at(f: number): Float32Array {
    const max = Math.min(20000, SR * 0.45) / Math.max(f, 1);
    let i = 0;
    while (i + 1 < STEPS.length && STEPS[i + 1] <= max) i++;
    return (this.tables[i] ??= harmonics(STEPS[i], this.amp));
  }
}

export const WAVES = {
  sine: new WaveSet((k) => (k === 1 ? 1 : 0)),
  tri: new WaveSet((k) => (k & 1 ? ((k & 2 ? -1 : 1) * 8) / (Math.PI * Math.PI * k * k) : 0)),
  saw: new WaveSet((k) => 2 / (Math.PI * k)),
  square: new WaveSet((k) => (k & 1 ? 4 / (Math.PI * k) : 0)),
  /** A saw that has mellowed: every harmonic a little quieter than it should be. Kinder to the ears than `saw`. */
  warm: new WaveSet((k) => 1.1 / k ** 1.45),
  /** Hollow and reedy: odd harmonics with a few evens leaking in. */
  hollow: new WaveSet((k) => (k & 1 ? 1.1 / k ** 1.2 : 0.16 / k)),
};
export type Wave = keyof typeof WAVES;

// ---------------------------------------------------------------------------------------------------- layers

export interface OscOpts {
  f: Ctl; // Hz
  a: Ctl; // amplitude
  wave?: Wave | WaveSet | Float32Array;
  phase?: number; // cycles
  /** With wave 'saw': pulse width 0..1. Turns the saw into a pulse by subtracting a shifted copy. */
  pw?: Ctl;
}

/** Adds an oscillator to `out` from sample `at`, `len` samples long. */
export function osc(out: Float32Array, at: number, len: number, o: OscOpts): void {
  len = Math.min(len, out.length - at);
  const { f, a, pw } = o;
  const w = o.wave ?? 'sine';
  const T = w instanceof Float32Array ? w : (typeof w === 'string' ? WAVES[w] : w).at(peakOf(f, len / SR));
  let p = (o.phase ?? 0) - Math.floor(o.phase ?? 0);
  let d = at0(f) / SR, g = at0(a), q = pw === undefined ? 0 : at0(pw);
  for (let i = 0; i < len; i += CTL) {
    const n = Math.min(CTL, len - i), t = (i + n) / SR;
    const d1 = typeof f === 'number' ? d : f(t) / SR, g1 = typeof a === 'number' ? g : a(t);
    const dd = (d1 - d) / n, dg = (g1 - g) / n;
    const end = at + i + n;
    if (pw === undefined) {
      if (g !== 0 || g1 !== 0) {
        for (let j = at + i; j < end; j++) {
          const x = p * TABLE, k = x | 0;
          out[j] += g * (T[k] + (x - k) * (T[k + 1] - T[k]));
          g += dg; d += dd; p += d;
          if (p >= 1) p -= 1;
        }
      } else { p += d * n; p -= Math.floor(p); }
    } else {
      const q1 = typeof pw === 'number' ? q : pw(t), dq = (q1 - q) / n;
      for (let j = at + i; j < end; j++) {
        const x = p * TABLE, k = x | 0;
        let p2 = p + q; if (p2 >= 1) p2 -= 1;
        const y = p2 * TABLE, l = y | 0;
        out[j] += g * (T[k] + (x - k) * (T[k + 1] - T[k]) - T[l] - (y - l) * (T[l + 1] - T[l]));
        g += dg; d += dd; q += dq; p += d;
        if (p >= 1) p -= 1;
      }
      q = q1;
    }
    d = d1; g = g1;
  }
}

/** Highest value of a frequency curve, to pick a table that never aliases. */
function peakOf(f: Ctl, dur: number): number {
  if (typeof f === 'number') return f;
  let m = 0;
  for (let i = 0; i <= 24; i++) m = Math.max(m, f((dur * i) / 24));
  return m;
}

export interface FmOpts {
  f: Ctl; // Hz of the carrier
  a: Ctl;
  ratio: number; // modulator frequency / carrier frequency
  index: Ctl; // brightness: how far the modulator bends the carrier's phase, in radians
  carrier?: number; // multiplies the carrier frequency only (default 1)
  feedback?: number; // modulator modulates itself: 0..1, from sine to buzzy
  ratio2?: number; // optional second modulator on the same carrier
  index2?: Ctl;
  phase?: number;
}

/** Adds a two-operator (optionally three-operator) FM voice. */
export function fm(out: Float32Array, at: number, len: number, o: FmOpts): void {
  len = Math.min(len, out.length - at);
  const { f, a, ratio, index, index2 } = o;
  const car = o.carrier ?? 1, fb = (o.feedback ?? 0) * 0.35, r2 = o.ratio2 ?? 0;
  let p = o.phase ?? 0, m = 0, m2 = 0, last = 0;
  let d = at0(f) / SR, g = at0(a), x = at0(index) / TAU, y = index2 === undefined ? 0 : at0(index2) / TAU;
  for (let i = 0; i < len; i += CTL) {
    const n = Math.min(CTL, len - i), t = (i + n) / SR;
    const d1 = typeof f === 'number' ? d : f(t) / SR, g1 = typeof a === 'number' ? g : a(t);
    const x1 = typeof index === 'number' ? x : index(t) / TAU;
    const y1 = index2 === undefined ? 0 : typeof index2 === 'number' ? y : index2(t) / TAU;
    const dd = (d1 - d) / n, dg = (g1 - g) / n, dx = (x1 - x) / n, dy = (y1 - y) / n;
    const end = at + i + n;
    for (let j = at + i; j < end; j++) {
      let mod = sin1(m + last * fb + 1);
      last = mod;
      mod *= x;
      if (r2 > 0) mod += sin1(m2) * y;
      out[j] += g * sin1(p + mod + 16);
      d += dd; g += dg; x += dx; y += dy;
      p += d * car; if (p >= 1) p -= Math.floor(p);
      m += d * ratio; if (m >= 1) m -= Math.floor(m);
      m2 += d * r2; if (m2 >= 1) m2 -= Math.floor(m2);
    }
    d = d1; g = g1; x = x1; y = y1;
  }
}

export type NoiseColor = 'white' | 'pink' | 'brown';

/** Adds noise. `color` tilts it: white is hiss, pink is rain, brown is rumble. */
export function noise(out: Float32Array, at: number, len: number, a: Ctl, seed: number, color: NoiseColor = 'white'): void {
  len = Math.min(len, out.length - at);
  const N = new Noise(seed);
  let g = at0(a), b0 = 0, b1 = 0, b2 = 0, br = 0;
  for (let i = 0; i < len; i += CTL) {
    const n = Math.min(CTL, len - i);
    const g1 = typeof a === 'number' ? g : a((i + n) / SR), dg = (g1 - g) / n;
    const end = at + i + n;
    if (color === 'white') for (let j = at + i; j < end; j++) { out[j] += g * N.next(); g += dg; }
    else if (color === 'pink') {
      for (let j = at + i; j < end; j++) {
        const w = N.next();
        b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
        out[j] += g * 0.32 * (b0 + b1 + b2 + w * 0.1848); g += dg;
      }
    } else for (let j = at + i; j < end; j++) { br = 0.996 * br + 0.09 * N.next(); out[j] += g * br; g += dg; }
    g = g1;
  }
}

export type Mode = [freq: number, amp: number, decay: number]; // Hz, amplitude, seconds to -60 dB

/** Adds a set of ringing modes: how bars, bells, bowls, mugs and wooden boxes answer when something hits them. */
export function modes(out: Float32Array, at: number, len: number, list: Mode[], gain = 1): void {
  len = Math.min(len, out.length - at);
  for (const [f, amp, dec] of list) {
    if (f >= SR * 0.46 || f <= 0 || amp === 0) continue;
    const n = Math.min(len, Math.ceil(dec * SR * 1.25));
    const w = (TAU * f) / SR, r = Math.exp(-K60 / (dec * SR));
    const c = 2 * r * Math.cos(w), b = r * r;
    let y1 = 0, y2 = (-Math.sin(w) * amp * gain) / r;
    // two samples per turn: the recursion is a chain of dependent operations, unrolling hides some of its latency
    let i = 0;
    for (; i + 1 < n; i += 2) {
      const y = c * y1 - b * y2, z = c * y - b * y1;
      out[at + i] += y; out[at + i + 1] += z;
      y2 = y; y1 = z;
    }
  }
}

export interface PluckOpts {
  f: number; // Hz
  a: number; // amplitude
  decay: number; // seconds to -60 dB at the fundamental
  damp: number; // 0..0.95: how much faster the high partials die (steel 0.1, nylon 0.35, muted 0.7)
  pos: number; // where along the string it is plucked, 0.05 (bridge, thin) .. 0.5 (middle, hollow)
  bright: number; // Hz: softness of the finger or plectrum
  grit?: number; // 0..1 randomness in the attack
  bend?: number; // cents sharp when plucked, settling at once: tight strings do this
  gate?: number; // seconds until a finger stops the string...
  stop?: number; // ...and how long that takes to silence it
  seed: number;
}

/** Adds a plucked string (a tuned delay line that loses a little brightness on every trip). */
export function pluck(out: Float32Array, at: number, len: number, o: PluckOpts): void {
  len = Math.min(len, out.length - at);
  const w = (TAU * o.f) / SR, d = Math.min(0.96, Math.max(0, o.damp));
  // the lowpass in the loop delays the wave a little: make the line shorter by the same amount so the note stays in tune
  const lag = Math.atan2(d * Math.sin(w), 1 - d * Math.cos(w)) / w;
  const loss = (1 - d) / Math.sqrt(1 - 2 * d * Math.cos(w) + d * d);
  const period = SR / o.f;
  const size = 1 << Math.ceil(Math.log2(period + 8)), mask = size - 1;
  const line = new Float32Array(size);
  const gain = (dec: number): number => Math.min(0.99999, 10 ** (-3 / (o.f * dec)) / loss);

  // A plucked string pulls on its bridge like a narrow pulse, as wide as the plucking point is far from the end.
  const L = Math.ceil(period), N = new Noise(o.seed), grit = o.grit ?? 0.1;
  const c = 1 - Math.exp((-TAU * Math.min(o.bright, SR * 0.45)) / SR);
  let lp = 0, lp2 = 0;
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < L; i++) {
      const x = (i < o.pos * period ? 1 - o.pos : -o.pos) * (1 - grit) + grit * 0.6 * N.next();
      lp += c * (x - lp); lp2 += c * (lp - lp2);
      if (round) line[i] = lp2;
    }
  }
  const bendTo = (o.bend ?? 0) / 1200;
  const stopAt = o.gate === undefined ? Infinity : Math.round(o.gate * SR);
  let g = gain(o.decay), y1 = 0, pos = L, still = 0;
  let D = period - lag;
  for (let i = 0; i < len; i++) {
    if ((i & 63) === 0) {
      if (bendTo > 0) D = period / 2 ** (bendTo * Math.exp(-i / (SR * 0.03))) - lag;
      if (i >= stopAt) g = gain(o.stop ?? 0.1);
    }
    const x = pos - D, k = Math.floor(x), fr = x - k;
    const a0 = line[(k - 1) & mask], a1 = line[k & mask], a2 = line[(k + 1) & mask], a3 = line[(k + 2) & mask];
    const c1 = fr + 1, c2 = fr - 1, c3 = fr - 2; // cubic Lagrange interpolation
    const v = (-fr * c2 * c3 * a0) / 6 + (c1 * c2 * c3 * a1) / 2 - (c1 * fr * c3 * a2) / 2 + (c1 * fr * c2 * a3) / 6;
    y1 = v * (1 - d) + y1 * d;
    line[pos & mask] = y1 * g;
    pos++;
    still += 0.0015 * (y1 - still); // nothing in the loop wears down a constant offset, so it is taken out here
    out[at + i] += (y1 - still) * o.a;
  }
}

// -------------------------------------------------------------------------------------------- filters, shapers

export type FilterKind = 'lp' | 'hp' | 'bp' | 'notch' | 'peak';

/** State-variable filter: stays well behaved however fast its cutoff moves. */
export class Svf {
  private a1 = 0; private a2 = 0; private a3 = 0; private k = 1; private i1 = 0; private i2 = 0;
  set(fc: number, q: number): void {
    const g = Math.tan(Math.PI * Math.min(Math.max(fc, 5), SR * 0.46) / SR);
    this.k = 1 / q; this.a1 = 1 / (1 + g * (g + this.k)); this.a2 = g * this.a1; this.a3 = g * this.a2;
  }
  lp(x: number): number {
    const v3 = x - this.i2, v1 = this.a1 * this.i1 + this.a2 * v3, v2 = this.i2 + this.a2 * this.i1 + this.a3 * v3;
    this.i1 = 2 * v1 - this.i1; this.i2 = 2 * v2 - this.i2;
    return v2;
  }
  /** Band-pass with a gain of 1 at its centre. */
  bp(x: number): number {
    const v3 = x - this.i2, v1 = this.a1 * this.i1 + this.a2 * v3, v2 = this.i2 + this.a2 * this.i1 + this.a3 * v3;
    this.i1 = 2 * v1 - this.i1; this.i2 = 2 * v2 - this.i2;
    return v1 * this.k;
  }
  hp(x: number): number {
    const v3 = x - this.i2, v1 = this.a1 * this.i1 + this.a2 * v3, v2 = this.i2 + this.a2 * this.i1 + this.a3 * v3;
    this.i1 = 2 * v1 - this.i1; this.i2 = 2 * v2 - this.i2;
    return x - this.k * v1 - v2;
  }
}

/** Filters part of a buffer in place. For 'peak', `gain` is the boost (or cut) in dB at the centre. */
export function filt(buf: Float32Array, kind: FilterKind, fc: Ctl, q: Ctl = 0.707, at = 0, len = buf.length - at, gain = 0): void {
  len = Math.min(len, buf.length - at);
  const s = new Svf();
  s.set(at0(fc), at0(q));
  const moving = typeof fc !== 'number' || typeof q !== 'number', boost = db(gain) - 1;
  for (let i = 0; i < len; i += CTL) {
    if (moving) s.set(typeof fc === 'number' ? fc : fc(i / SR), typeof q === 'number' ? q : q(i / SR));
    const end = Math.min(at + i + CTL, at + len);
    if (kind === 'lp') for (let j = at + i; j < end; j++) buf[j] = s.lp(buf[j]);
    else if (kind === 'hp') for (let j = at + i; j < end; j++) buf[j] = s.hp(buf[j]);
    else if (kind === 'bp') for (let j = at + i; j < end; j++) buf[j] = s.bp(buf[j]);
    else if (kind === 'notch') for (let j = at + i; j < end; j++) buf[j] -= s.bp(buf[j]);
    else for (let j = at + i; j < end; j++) buf[j] += boost * s.bp(buf[j]);
  }
}

/** Gentle one-pole low-pass (6 dB per octave): takes the edge off. */
export function soften(buf: Float32Array, fc: number, at = 0, len = buf.length - at): void {
  const c = 1 - Math.exp((-TAU * Math.min(fc, SR * 0.45)) / SR), end = Math.min(buf.length, at + len);
  let y = 0;
  for (let i = at; i < end; i++) { y += c * (buf[i] - y); buf[i] = y; }
}

/** Smooth saturation, close to tanh; output stays within -1..1. */
export function sat(x: number): number {
  if (x > 3) return 1;
  if (x < -3) return -1;
  const s = x * x;
  return (x * (27 + s)) / (27 + 9 * s);
}

/** Overdrives in place. `amount` 1 = barely warm, 4 = growling, 12 = fuzz. Loudness stays roughly the same. */
export function drive(buf: Float32Array, amount: number, asym = 0, at = 0, len = buf.length - at): void {
  const post = 1 / Math.max(0.35, sat(amount * 0.6)) * 0.6, off = sat(asym), end = Math.min(buf.length, at + len);
  for (let i = at; i < end; i++) buf[i] = (sat(buf[i] * amount + asym) - off) * post;
}

/** Multiplies by a control curve in place. */
export function amp(buf: Float32Array, a: Ctl, at = 0, len = buf.length - at): void {
  len = Math.min(len, buf.length - at);
  let g = at0(a);
  for (let i = 0; i < len; i += CTL) {
    const n = Math.min(CTL, len - i), g1 = typeof a === 'number' ? a : a((i + n) / SR), dg = (g1 - g) / n;
    for (let j = at + i, end = j + n; j < end; j++) { buf[j] *= g; g += dg; }
    g = g1;
  }
}

/** Short fades so nothing starts or stops with a click. Seconds. */
export function fades(buf: Float32Array, fadeIn: number, fadeOut: number): void {
  const a = Math.min(buf.length, Math.round(fadeIn * SR)), b = Math.min(buf.length, Math.round(fadeOut * SR));
  for (let i = 0; i < a; i++) buf[i] *= i / a;
  for (let i = 0; i < b; i++) buf[buf.length - 1 - i] *= i / b;
}

/**
 * Plays a buffer at a changing speed: `ratio(t)` = 2 doubles the pitch at output time t. How notes bend, scoop, fall and
 * glide whatever instrument made them. Returns a new buffer.
 */
export function bendBuffer(src: Float32Array, ratio: (t: number) => number, maxLen = src.length * 2): Float32Array {
  const out = new Float32Array(maxLen);
  let x = 0, r = ratio(0), n = 0;
  outer: for (let i = 0; i < maxLen; i += CTL) {
    const r1 = ratio((i + CTL) / SR), dr = (r1 - r) / CTL;
    for (let j = i; j < i + CTL && j < maxLen; j++) {
      const k = x | 0;
      if (k + 2 >= src.length) break outer;
      const f = x - k, a = k > 0 ? src[k - 1] : 0, b = src[k], c = src[k + 1], d = src[k + 2];
      // Catmull-Rom keeps the highs that a straight line would dull
      out[j] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
      n = j + 1; x += r; r += dr;
    }
    r = r1;
  }
  return out.subarray(0, n);
}

export function peak(buf: Float32Array): number {
  let m = 0;
  for (let i = 0; i < buf.length; i++) { const x = Math.abs(buf[i]); if (x > m) m = x; }
  return m;
}

export function scale(buf: Float32Array, g: number): void { for (let i = 0; i < buf.length; i++) buf[i] *= g; }

/** Cuts the inaudible end off (below `floor` relative to the peak) and fades what is left. */
export function trimTail(buf: Float32Array, floor = db(-72)): Float32Array {
  const lim = peak(buf) * floor;
  let n = buf.length;
  while (n > 64 && Math.abs(buf[n - 1]) < lim) n--;
  const out = buf.slice(0, Math.min(buf.length, n + 64));
  fades(out, 0, 0.003);
  return out;
}
