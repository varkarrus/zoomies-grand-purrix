// The band: every melodic instrument, synthesised from scratch.
//
// An instrument turns a Note into a mono buffer. The same function serves the song renderer (in a worker), the sound effects and live
// playing (`playNote` in audio.ts wraps the buffer in an AudioBuffer). What belongs to the instrument as a whole rather than to one
// note (body resonances, a string machine's chorus, an organ's spinning speaker) sits in `fx` and is applied once per track.
//
// House style: warm before bright, a clear attack, louder notes are brighter notes, and no two notes exactly alike.
import { SR, Noise, WaveSet, ad, adsr, amp, curve, db, drive, fades, filt, fm, harmonics, midiHz, modes, noise, osc, pluck, scale, secs, soften, wander, xpts, type Ctl, type Mode, type PluckOpts, type Wave } from './dsp.ts';
import { applyFx, type FxSpec } from './fx.ts';
import { sungMeow } from './voice.ts';
import { sing, sungNote, type SungNote } from './singer.ts';
import { drill, sungAria, thunder } from './haunts.ts';
import { calliope } from './calliope.ts';
import { cuica } from './cuica.ts';

export interface Note {
  f: number; // Hz
  midi: number;
  dur: number; // seconds the key is held
  vel: number; // 0..1; 0.75 is a comfortable mezzo-forte
  slur: boolean; // connected to the note before it: no fresh breath, bow or pick
  seed: number; // different for every note
}

export type Family = 'bass' | 'keys' | 'mallets' | 'plucked' | 'winds' | 'brass' | 'strings' | 'voices' | 'pads' | 'leads' | 'chip' | 'effects';

export interface Instrument {
  family: Family;
  about: string;
  lo: string; hi: string; // where it sounds good
  render: (n: Note) => Float32Array;
  /** Share of the written length that is held (default 0.92). 1 = notes touch. */
  gate?: number;
  /** Keeps ringing after the written length, like a vibraphone with the pedal down. */
  ring?: boolean;
  /** One note at a time: a new note stops the one before it. */
  mono?: boolean;
  fx?: FxSpec;
  /** Default reverb send. */
  rev?: number;
  /** 0..1: low notes to the left, high notes to the right, as the player sees them. */
  spread?: number;
  /** Milliseconds between the notes of a chord. */
  strum?: number;
  /** A singer: gets the whole track at once and returns it phrase by phrase, each with its start in seconds. `render` is then only for auditions. */
  line?: (notes: SungNote[], seed: number, human: number) => Iterable<{ at: number; x: Float32Array }>;
  /** Humanisation: timing in ms, velocity 0..1. */
  human?: [number, number];
}

const buf = (t: number): Float32Array => new Float32Array(secs(t));
const vary = (seed: number, k: number): number => new Noise(seed * 31 + k * 7919).next(); // -1..1, one of many per note

// ------------------------------------------------------------------------------------------- building blocks

/** Harmonic recipe of an instrument, cached per pitch: tables[0] is played softly, tables[1] at full blast. */
type Recipe = (k: number, hz: number) => number;
const recipes = new Map<string, Float32Array>();
function table(id: string, f: number, amps: Recipe, top = 17000): Float32Array {
  const key = id + Math.round(Math.log2(f) * 24);
  let t = recipes.get(key);
  if (!t) {
    const n = Math.max(1, Math.min(180, Math.floor(top / f)));
    t = harmonics(n, (k) => amps(k, k * f));
    recipes.set(key, t);
  }
  return t;
}

/** Amplitude of a partial at `hz` under resonances [centre Hz, gain, half width Hz]. */
const formants = (hz: number, list: [number, number, number][]): number => {
  let a = 0;
  for (const [c, g, w] of list) a += g / (1 + ((hz - c) / w) ** 2);
  return a;
};

interface Blown {
  id: string;
  dark: Recipe; bright?: Recipe;
  env: [number, number, number, number];
  bloom?: (t: number, vel: number) => number; // 0..1: how far from dark to bright
  vib?: [rate: number, cents: number, delay: number];
  scoop?: [cents: number, time: number]; // starts this far off and slides into tune
  breath?: number; // steady air
  chiff?: number; // burst of air at the attack
  air?: number; // where the air sits, in multiples of the pitch (default 2)
  drift?: number; // cents of slow wandering
}

/** Anything a player blows or bows: a harmonic tone that opens up as it gets louder, plus the noise of making it. */
function blown(n: Note, o: Blown): Float32Array {
  const [a0, d, s, r] = o.env, a = n.slur ? Math.min(a0, 0.018) : a0 * (1.25 - 0.45 * n.vel);
  const len = n.dur + r * 1.05, out = buf(len), N = out.length;
  const env = adsr(a, d, s, r, n.dur);
  const [vr, vc, vd] = o.vib ?? [5, 0, 0];
  const rate = vr * (1 + 0.06 * vary(n.seed, 1)), ph = vary(n.seed, 2), sc = n.slur ? 0 : (o.scoop?.[0] ?? 0) * (0.8 + 0.4 * Math.abs(vary(n.seed, 3))), st = o.scoop?.[1] ?? 0.04;
  const drift = wander(n.seed, 3), dc = o.drift ?? 4, off = vary(n.seed, 4) * dc * 0.5;
  const vibOn = (t: number): number => Math.min(1, Math.max(0, (t - vd) / 0.35));
  const vib = (t: number): number => Math.sin(2 * Math.PI * (rate * t + ph));
  const f = (t: number): number => n.f * 2 ** ((off + dc * 0.5 * drift(t) + vc * vibOn(t) * vib(t) + sc * Math.exp(-t / st)) / 1200);
  const bloom = o.bloom, v = 0.35 + 0.65 * n.vel, long = n.dur > 0.4 ? 0.16 : 0;
  const swell = (t: number): number => 1 + long * Math.sin(Math.PI * Math.min(1, (t / n.dur) ** 1.4)) - long * 0.5;
  if (o.bright && bloom) {
    const b = (t: number): number => Math.min(1, Math.max(0, bloom(t, n.vel)));
    osc(out, 0, N, { f, a: (t) => env(t) * swell(t) * (1 - b(t)) * v, wave: table(o.id + 'd', n.f, o.dark) });
    osc(out, 0, N, { f, a: (t) => env(t) * swell(t) * b(t) * v, wave: table(o.id + 'b', n.f, o.bright!) });
  } else {
    osc(out, 0, N, { f, a: (t) => env(t) * swell(t) * v * (1 + 0.05 * vibOn(t) * vib(t + 0.05)), wave: table(o.id, n.f, o.dark) });
    soften(out, Math.min(17000, n.f * (2.5 + 9 * n.vel) + 900 + 2500 * n.vel));
  }
  const air = o.breath ?? 0, chiff = n.slur ? 0 : (o.chiff ?? 0);
  if (air + chiff > 0) {
    const x = new Float32Array(N), gust = wander(n.seed + 5, 11);
    noise(x, 0, N, (t) => env(t) * air * (0.75 + 0.35 * gust(t)) * (0.6 + 0.5 * n.vel) + chiff * ad(0.006, 0.12)(t) * (0.4 + 0.8 * n.vel), n.seed);
    const c = Math.min(9000, n.f * (o.air ?? 2));
    filt(x, 'bp', c, 0.9); filt(x, 'hp', Math.min(1500, n.f * 0.9), 0.7);
    for (let i = 0; i < N; i++) out[i] += x[i];
  }
  return out;
}

interface Struck {
  /** Partials: [ratio to the pitch, amplitude, decay relative to the first]. */
  partials: [number, number, number][];
  decay: (f: number) => number; // seconds to -60 dB of the first partial
  hard: number; // 0..1: how much of the upper partials survives a soft hit (1 = all)
  knock?: [level: number, hz: number, time: number]; // the mallet itself
  knockModes?: Mode[]; // the box underneath
  stop?: number; // seconds to fall silent after release; omit = rings freely
  beat?: number; // cents between two copies: shimmer
}

/** Bars, tines, bells, bowls. */
function struck(n: Note, o: Struck): Float32Array {
  const dec = o.decay(n.f), ring = o.stop === undefined ? dec * 0.85 : Math.min(dec * 0.85, n.dur + o.stop);
  const out = buf(Math.max(0.12, ring));
  const list: Mode[] = [], hard = o.hard + (1 - o.hard) * n.vel ** 1.5, tune = 1 + vary(n.seed, 1) * 0.0008;
  o.partials.forEach(([r, a, d], k) => {
    const f = n.f * r * tune, g = a * (k ? hard : 1) * (1 + 0.1 * vary(n.seed, 10 + k));
    if (o.beat && k < 2) { const b = 2 ** (o.beat / 2400); list.push([f * b, g * 0.78, dec * d], [f / b, g * 0.3, dec * d * 0.93]); }
    else list.push([f, g, dec * d]);
  });
  modes(out, 0, out.length, list, 0.25 + 0.75 * n.vel);
  // a soft mallet stays in touch with the bar for a moment
  const soft = Math.round(SR * (0.0022 - 0.0016 * n.vel));
  for (let i = 0; i < soft; i++) out[i] *= i / soft;
  if (o.knock) {
    const [lv, hz, tm] = o.knock, x = buf(tm * 2);
    noise(x, 0, x.length, ad(0.0006, tm, lv * (0.3 + 0.9 * n.vel)), n.seed);
    filt(x, 'lp', hz, 0.8);
    for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  }
  if (o.knockModes) modes(out, 0, out.length, o.knockModes, 0.3 + 0.7 * n.vel);
  if (o.stop !== undefined) amp(out, (t) => (t < n.dur ? 1 : Math.exp((-6.9 * (t - n.dur)) / o.stop!)));
  fades(out, 0, 0.006);
  return out;
}

type PluckTone = Omit<PluckOpts, 'f' | 'a' | 'seed' | 'gate'> & { courses?: number; detune?: number; click?: [number, number]; buzz?: number };

/** Strings that are plucked, picked or slapped. `courses` = strings per note. */
function strung(n: Note, o: PluckTone): Float32Array {
  const stop = o.stop ?? 0.12, len = Math.min(o.decay * 0.9, n.dur + stop * 1.1), out = buf(Math.max(0.08, len));
  const k = o.courses ?? 1;
  for (let i = 0; i < k; i++) {
    const cents = k > 1 ? (o.detune ?? 5) * (i / (k - 1) - 0.5) * 2 : 0;
    pluck(out, i * Math.round(SR * 0.0045 * (1 + 0.3 * vary(n.seed, 6 + i))), out.length, {
      ...o, f: n.f * 2 ** ((cents + vary(n.seed, 1 + i) * 1.6) / 1200), a: (0.22 + 0.78 * n.vel) / k ** 0.6,
      bright: o.bright * (0.35 + 0.95 * n.vel) * (1 + 0.12 * vary(n.seed, 4)), pos: o.pos * (1 + 0.12 * vary(n.seed, 5)),
      gate: n.dur, stop, seed: n.seed + i * 17,
    });
  }
  if (o.buzz) {
    // A curved bridge: the string leaves it a little later on every swing, which combs the overtones and lets the comb drift.
    const y = out.slice(), P = SR / n.f, b = o.buzz;
    for (let i = 0; i < out.length; i++) {
      const p = i - P * (0.05 + 0.33 * (1 - Math.exp((-2.4 * i) / SR))), k = Math.floor(p), f = p - k;
      const late = k < 0 ? 0 : y[k] + f * (y[k + 1] - y[k]);
      const v = y[i] - 0.85 * b * late;
      out[i] = v + b * 0.5 * Math.max(0, v) ** 1.5;
    }
    filt(out, 'hp', n.f * 0.6, 0.7);
  }
  if (o.click) {
    const x = buf(0.03);
    noise(x, 0, x.length, ad(0.0004, 0.014, o.click[0] * (0.2 + n.vel)), n.seed + 3);
    filt(x, 'bp', o.click[1], 0.9);
    for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  }
  fades(out, 0.0004, 0.01);
  return out;
}

interface Analog {
  waves: [Wave | WaveSet | 'pulse', number, number, number?][]; // [wave, semitones, level, cents]
  env: [number, number, number, number];
  cut: number; // Hz at rest
  open: number; // octaves the filter opens at the attack
  fenv: [number, number, number]; // attack, decay, sustain of the filter
  q?: number; slope?: 12 | 24;
  track?: number; // 0..1 the filter follows the pitch
  vib?: [number, number, number];
  drive?: number; pw?: Ctl; noise?: number; free?: boolean; // free = random phases
}

/** The classic synthesiser: oscillators into a filter that opens and closes. */
function analog(n: Note, o: Analog): Float32Array {
  const [a, d, s, r] = o.env, out = buf(n.dur + r * 1.05), N = out.length;
  const [vr, vc, vd] = o.vib ?? [5, 0, 0], drift = wander(n.seed, 1.3), ph = vary(n.seed, 2);
  for (const [w, semi, level, cents = 0] of o.waves) {
    const base = n.f * 2 ** (semi / 12 + (cents + vary(n.seed, 40 + semi + cents) * 1.5) / 1200);
    const f: Ctl = vc || o.free ? (t) => base * 2 ** ((vc * Math.min(1, Math.max(0, (t - vd) / 0.3)) * Math.sin(2 * Math.PI * (vr * t + ph)) + drift(t + cents * 0.1 + 5) * 2.5) / 1200) : base;
    const phase = o.free ? Math.abs(vary(n.seed, 60 + semi + cents * 3)) : 0;
    if (w === 'pulse') osc(out, 0, N, { f, a: level, wave: 'saw', pw: o.pw ?? 0.5, phase });
    else osc(out, 0, N, { f, a: level, wave: w, phase });
  }
  if (o.noise) noise(out, 0, N, o.noise, n.seed);
  const [fa, fd, fs] = o.fenv, fe = adsr(fa, fd, fs, r * 1.2, n.dur);
  const base = o.cut * (n.f / 261.6) ** (o.track ?? 0.4), up = o.open * (0.35 + 0.8 * n.vel);
  const cut = (t: number): number => Math.min(18000, base * 2 ** (up * fe(t)));
  filt(out, 'lp', cut, o.q ?? 0.8);
  if (o.slope === 24) filt(out, 'lp', cut, 0.6);
  if (o.drive) drive(out, 1 + o.drive * 3);
  const env = adsr(n.slur ? Math.min(a, 0.012) : a, d, s, r, n.dur, 0.25 + 0.75 * n.vel);
  amp(out, env);
  return out;
}

/** A section: several players, each with their own tuning, vibrato and sense of time. */
function section(n: Note, o: { id: string; recipe: Recipe; players: number; env: [number, number, number, number]; spread: number; vib: number; air?: number; bow?: number }): Float32Array {
  const [a, d, s, r] = o.env, out = buf(n.dur + r * 1.05), N = out.length, t0 = table(o.id, n.f, o.recipe, 12000);
  for (let i = 0; i < o.players; i++) {
    const cents = o.players > 1 ? ((i / (o.players - 1)) * 2 - 1) * o.spread + vary(n.seed, i) * 3 : 0;
    const vr = 4.9 + 0.9 * vary(n.seed, 20 + i), ph = vary(n.seed, 30 + i), late = Math.abs(vary(n.seed, 50 + i)) * Math.min(0.05, a * 0.5), drift = wander(n.seed + i * 13, 1.7);
    const env = adsr(n.slur ? Math.min(0.05, a) : a * (1 + 0.3 * vary(n.seed, 70 + i)), d, s, r, n.dur, (0.3 + 0.7 * n.vel) / Math.sqrt(o.players));
    osc(out, 0, N, {
      f: (t) => n.f * 2 ** ((cents + drift(t) * 4 + o.vib * Math.min(1, t / 0.4) * Math.sin(2 * Math.PI * (vr * t + ph))) / 1200),
      a: (t) => env(t - late), wave: t0, phase: Math.abs(ph),
    });
  }
  soften(out, 1800 + 9000 * n.vel ** 1.6 + n.f * 2);
  if (o.air) {
    const x = new Float32Array(N), env = adsr(a, d, s, r, n.dur, o.air * n.vel);
    noise(x, 0, N, env, n.seed); filt(x, 'bp', Math.min(7000, n.f * 3 + 1200), 0.6);
    for (let i = 0; i < N; i++) out[i] += x[i];
  }
  if (o.bow && !n.slur) {
    const x = buf(0.09);
    noise(x, 0, x.length, ad(0.008, 0.07, o.bow * n.vel), n.seed + 1); filt(x, 'bp', 2600, 0.8);
    for (let i = 0; i < x.length && i < N; i++) out[i] += x[i];
  }
  return out;
}

const chipEnv = (n: Note, d: number, s: number): Ctl => {
  // sixteen volume steps, like the real thing
  const e = adsr(0.002, d, s, 0.03, n.dur, 0.35 + 0.65 * n.vel);
  return (t) => Math.round(e(t) * 15) / 15;
};
function chip(n: Note, pw: number | 'tri', d: number, s: number): Float32Array {
  const out = buf(n.dur + 0.035), vib = (t: number): number => (t > 0.28 ? 2 ** ((Math.sin(2 * Math.PI * 6 * t) * 14) / 1200) : 1);
  const f = (t: number): number => n.f * vib(t);
  if (pw === 'tri') { osc(out, 0, out.length, { f, a: 0.9, wave: 'tri' }); for (let i = 0; i < out.length; i++) out[i] = out[i] * 0.4 + (Math.round(out[i] * 7.5) / 7.5) * 0.6; amp(out, (t) => (t < n.dur ? 1 : Math.max(0, 1 - (t - n.dur) / 0.02))); }
  else osc(out, 0, out.length, { f, a: chipEnv(n, d, s), wave: 'saw', pw });
  scale(out, 0.6);
  fades(out, 0.0008, 0.003);
  return out;
}

// --------------------------------------------------------------------------------------------- harmonic recipes

const violinBody: [number, number, number][] = [[290, 0.9, 70], [460, 0.9, 90], [1050, 0.65, 260], [2600, 0.75, 700], [5200, 0.12, 1500]];
const celloBody: [number, number, number][] = [[110, 0.8, 40], [210, 0.9, 60], [420, 0.7, 120], [900, 0.45, 260], [2100, 0.4, 700]];
const bowed = (body: [number, number, number][]) => (k: number, hz: number): number => ((0.22 + formants(hz, body)) * 1.1) / k ** 0.95;
const AAH: [number, number, number][] = [[760, 1, 130], [1180, 0.6, 150], [2700, 0.2, 260], [3500, 0.12, 300]];
const OOH: [number, number, number][] = [[380, 1, 110], [820, 0.32, 120], [2400, 0.05, 260]];
// singers move their lowest resonance up with the note, or the top would disappear
const sung = (list: [number, number, number][]) => (k: number, hz: number): number => (0.05 + formants(hz, [[Math.max(list[0][0], hz / k), list[0][1], list[0][2] + 60], ...list.slice(1)])) / k ** 0.75;

const reed = (k: number, hz: number): number => ((0.35 + formants(hz, [[950, 0.9, 420], [2300, 0.45, 700]])) * (k & 1 ? 1 : 0.8)) / k ** 0.8;
const brassDark = (k: number, hz: number): number => Math.exp(-hz / 620) * 1.7 / k ** 0.15;
const brassBright = (k: number, hz: number): number => (0.5 + formants(hz, [[1250, 0.9, 700], [2600, 0.5, 900]])) / k ** 0.75;
const boneDark = (k: number, hz: number): number => Math.exp(-hz / 380) * 1.8 / k ** 0.1;
const boneBright = (k: number, hz: number): number => (0.55 + formants(hz, [[620, 0.9, 350], [1500, 0.4, 700]])) / k ** 0.85;
// a Harmon mute strangles everything below 1 kHz and buzzes above it
const harmon = (k: number, hz: number): number => (0.14 + 0.86 * Math.min(1, (hz / 1300) ** 1.2)) * (0.09 + formants(hz, [[1500, 1, 360], [2850, 0.42, 480]])) / k ** 0.5;
const harmonOpen = (k: number, hz: number): number => (0.32 + 0.68 * Math.min(1, hz / 1000)) * (0.16 + formants(hz, [[1000, 1, 400], [2200, 0.45, 550]])) / k ** 0.6;

const blow = (attack: number, peak: number, hold: number) => (t: number, vel: number): number =>
  (0.12 + 0.88 * vel ** 1.4) * (t < attack ? (peak * t) / attack : hold + (peak - hold) * Math.exp(-(t - attack) / 0.16));

// ------------------------------------------------------------------------------------------------- the roster

const piano = (n: Note, o: { soft: number; tack?: number; thump: number }): Float32Array => {
  const B = Math.exp(0.0926 * n.midi - 13.64) + 0.00008, T = 11 * 2 ** (-(n.midi - 38) / 17), hard = (650 + 4200 * n.vel ** 1.7) * o.soft;
  const stop = n.midi > 90 ? 1 : 0.16 + 0.12 * 2 ** (-(n.midi - 48) / 14);
  const out = buf(Math.min(T * 0.8, n.dur + stop * 1.05)), list: Mode[] = [];
  const count = Math.min(26, Math.floor(15000 / n.f)), f0 = n.f / Math.sqrt(1 + B * Math.min(12, 12 * 2 ** (-(n.midi - 60) / 11)));
  for (let k = 1; k <= count; k++) {
    const f = f0 * k * Math.sqrt(1 + B * k * k), g = ((Math.abs(Math.sin((k * Math.PI) / 8.3)) + 0.06) * Math.exp(-f / hard) * 1.5) / k ** 0.55;
    if (g < 0.0012) continue;
    const t = T / (1 + 0.28 * (k - 1) + f / 5200);
    if (o.tack) { list.push([f * 1.0035, g * 0.55, t], [f * 0.9972, g * 0.5, t * 0.8]); continue; }
    // two strings a hair apart: the sound falls quickly, then sings on
    list.push([f, g * 0.72, t * 0.42], [f * (1 + 0.00035 * (1 + 0.5 * vary(n.seed, k))), g * 0.3, t]);
  }
  modes(out, 0, out.length, list, (0.2 + 0.8 * n.vel) * db((n.midi - 66) * 0.19 + Math.max(0, n.midi - 84) * 0.3));
  modes(out, 0, out.length, [[78, 0.10, 0.09], [165, 0.10, 0.07], [330, 0.05, 0.045]], o.thump * (0.4 + n.vel));
  const x = buf(0.03);
  noise(x, 0, x.length, ad(0.0008, o.tack ? 0.012 : 0.02, (o.tack ?? 0.05) * n.vel), n.seed);
  filt(x, 'lp', o.tack ? 7000 : 1400, 0.7);
  for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  const soft = Math.round(SR * (0.003 - 0.0022 * n.vel) * (2 - o.soft));
  for (let i = 0; i < soft; i++) out[i] *= i / soft;
  amp(out, (t) => (t < n.dur ? 1 : Math.exp((-6.9 * (t - n.dur)) / stop)));
  fades(out, 0, 0.005);
  return out;
};

const upright = (n: Note, bow = false): Float32Array => {
  if (bow) return section(n, { id: 'arco', recipe: bowed(celloBody), players: 1, env: [0.09, 0.3, 0.9, 0.16], spread: 0, vib: 7, air: 0.02, bow: 0.12 });
  const out = strung(n, { decay: 2.4 * (55 / n.f) ** 0.35, damp: 0.52, pos: 0.23, bright: 950, grit: 0.12, bend: 12 * n.vel, stop: 0.09 });
  // the growl: as the string settles it buzzes against the fingerboard
  const g = out.slice();
  drive(g, 5, 0.25); filt(g, 'bp', 620 + 260 * n.vel, 1.1);
  const swell = curve([0, 0], [0.025, 0.35], [0.11, 1], [0.5, 0.35], [1.2, 0]);
  amp(g, (t) => swell(t) * 0.34 * n.vel);
  for (let i = 0; i < out.length; i++) out[i] += g[i];
  modes(out, 0, out.length, [[62, 0.16, 0.11], [104, 0.2, 0.12], [212, 0.1, 0.06]], 0.3 + 0.7 * n.vel);
  const x = buf(0.05);
  noise(x, 0, x.length, ad(0.0015, 0.03, 0.12 * n.vel), n.seed + 9); filt(x, 'bp', 1500, 0.8);
  for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  fades(out, 0.001, 0.008);
  return out;
};

const tine = (n: Note): Float32Array => {
  const T = 5.5 * 2 ** (-(n.midi - 48) / 20), out = buf(Math.min(T * 0.7, n.dur + 0.22));
  const v = n.vel ** 1.5, e = ad(0.0015, T, 0.25 + 0.75 * n.vel), stop = (t: number): number => (t < n.dur ? 1 : Math.exp((-6.9 * (t - n.dur)) / 0.2));
  fm(out, 0, out.length, { f: n.f, a: (t) => e(t) * stop(t) * 0.8, ratio: 1, index: (t) => (0.35 + 1.75 * v) * Math.exp(-t * 3.2) + 0.25, ratio2: n.midi > 76 ? 7 : 14, index2: (t) => (0.1 + 0.42 * v) * Math.exp(-t * 11) });
  osc(out, 0, out.length, { f: n.f * 1.0012, a: (t) => e(t) * stop(t) * 0.3 });
  fades(out, 0, 0.006);
  return out;
};

const reedPiano = (n: Note): Float32Array => {
  const T = 3.4 * 2 ** (-(n.midi - 48) / 22), out = buf(Math.min(T * 0.7, n.dur + 0.16)), v = n.vel ** 1.4;
  const e = ad(0.0015, T, 0.25 + 0.75 * n.vel), stop = (t: number): number => (t < n.dur ? 1 : Math.exp((-6.9 * (t - n.dur)) / 0.14));
  fm(out, 0, out.length, { f: n.f, a: (t) => e(t) * stop(t) * 0.75, ratio: 2, index: (t) => (0.35 + 1.5 * v) * Math.exp(-t * 2.6) + 0.2, ratio2: 1, index2: (t) => 0.5 * v * Math.exp(-t * 6) });
  const x = buf(0.03); noise(x, 0, x.length, ad(0.0005, 0.012, 0.1 * v), n.seed); filt(x, 'bp', 2200, 1);
  for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  fades(out, 0, 0.006);
  return out;
};

const DRAWBARS: Record<string, number[]> = { // 16' 5 1/3' 8' 4' 2 2/3' 2' 1 3/5' 1 1/3' 1'
  jazz: [0.72, 0.62, 0.8, 0.26, 0.1, 0.12, 0, 0, 0.06], gospel: [0.8, 0.7, 0.8, 0.65, 0.35, 0.35, 0.2, 0.2, 0.45], soft: [0.4, 0, 0.7, 0.2, 0, 0.06, 0, 0, 0],
};
const BAR_RATIO = [1, 3, 2, 4, 6, 8, 10, 12, 16]; // in half pitches: the table is an octave down
function drawbar(n: Note, reg: string, perc: number): Float32Array {
  const out = buf(n.dur + 0.05), bars = DRAWBARS[reg];
  const T = table('organ' + reg, n.f / 2, (k) => { const i = BAR_RATIO.indexOf(k); return i < 0 ? 0 : bars[i] * 0.42; });
  const env = adsr(0.004, 0.1, 1, 0.035, n.dur, 0.55 + 0.45 * n.vel);
  osc(out, 0, out.length, { f: n.f / 2, a: env, wave: T, phase: Math.abs(vary(n.seed, 1)) });
  if (perc && !n.slur) osc(out, 0, out.length, { f: n.f * 3, a: ad(0.002, 0.42, perc * (0.4 + 0.6 * n.vel)) });
  const x = buf(0.012); noise(x, 0, x.length, ad(0.0004, 0.006, 0.12 * n.vel), n.seed); filt(x, 'bp', 2600, 0.8);
  for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  fades(out, 0.001, 0.004);
  return out;
}

const pipes = (n: Note): Float32Array => {
  const out = buf(n.dur + 0.34), N = out.length, env = adsr(0.045, 0.2, 0.95, 0.3, n.dur, 0.45 + 0.3 * n.vel);
  const rank = (mult: number, level: number, late: number, steep: number): void => {
    if (n.f * mult > 7000) return;
    osc(out, 0, N, { f: n.f * mult * (1 + 0.0007 * vary(n.seed, mult * 3)), a: (t) => env(t - late) * level, wave: table('pipe' + mult + steep, n.f * mult, (k) => (k === 1 ? 1 : 0.62 / k ** steep), 9000), phase: Math.abs(vary(n.seed, mult)) });
  };
  rank(1, 0.55, 0, 1.3); rank(0.5, 0.35, 0.012, 1.7); rank(2, 0.3, 0.004, 1.3); rank(3, 0.13, 0.006, 1.6); rank(4, 0.16, 0.002, 1.5); rank(6, 0.06, 0.003, 1.8);
  const x = new Float32Array(N);
  noise(x, 0, N, (t) => env(t) * 0.02 + ad(0.008, 0.09, 0.13)(t), n.seed); filt(x, 'bp', Math.min(6000, n.f * 3), 1);
  for (let i = 0; i < N; i++) out[i] += x[i];
  return out;
};

const squeeze = (n: Note, reeds: [number, number, number][]): Float32Array => {
  const out = buf(n.dur + 0.09), N = out.length, breathe = wander(n.seed, 2.2);
  const env = adsr(n.slur ? 0.012 : 0.035, 0.25, 0.88, 0.075, n.dur, 0.3 + 0.7 * n.vel);
  reeds.forEach(([mult, cents, level], i) => osc(out, 0, N, {
    f: n.f * mult * 2 ** ((cents + 1.5 * vary(n.seed, i)) / 1200), a: (t) => env(t) * level * (0.93 + 0.1 * breathe(t)), wave: table('reed' + mult, n.f * mult, reed, 13000), phase: Math.abs(vary(n.seed, 9 + i)),
  }));
  const x = buf(0.03); noise(x, 0, x.length, ad(0.001, 0.015, 0.05), n.seed); filt(x, 'bp', 1800, 1);
  for (let i = 0; i < x.length && i < N; i++) out[i] += x[i];
  return out;
};

const pizz = (n: Note): Float32Array => {
  const out = buf(Math.max(0.35, Math.min(0.9, 0.5 * (220 / n.f) ** 0.3 + 0.15)));
  for (let i = 0; i < 3; i++) pluck(out, Math.round(Math.abs(vary(n.seed, i)) * 0.007 * SR), out.length, { f: n.f * 2 ** ((i - 1) * 4.5 / 1200), a: (0.25 + 0.75 * n.vel) * 0.55, decay: 0.75 * (220 / n.f) ** 0.35, damp: 0.42, pos: 0.28, bright: 1500 + 2400 * n.vel, grit: 0.1, bend: 6, seed: n.seed + i });
  modes(out, 0, out.length, [[196, 0.05, 0.08], [430, 0.05, 0.05]], n.vel);
  fades(out, 0.0008, 0.03);
  return out;
};

const pan = (n: Note): Float32Array => {
  const T = 1.5 * (440 / n.f) ** 0.3, out = buf(Math.min(T, n.dur + 0.5));
  modes(out, 0, out.length, [[n.f, 0.75, T], [n.f * 3.01, 0.16, T * 0.4], [n.f * 4.03, 0.12, T * 0.35], [n.f * 5.1, 0.07 * n.vel, T * 0.2], [n.f * 6.2, 0.05 * n.vel, T * 0.15]], 0.3 + 0.7 * n.vel);
  // the octave blooms a moment after the strike: that is what makes a steel pan a steel pan
  const bl = (t: number): number => (1 - Math.exp(-t * 55)) * Math.exp((-6.9 * t) / (T * 0.8)) * (0.2 + 0.55 * n.vel);
  osc(out, 0, out.length, { f: (t) => n.f * 2.004 * (1 + 0.004 * Math.exp(-t * 20)), a: bl });
  const x = buf(0.03); noise(x, 0, x.length, ad(0.0005, 0.015, 0.16 * n.vel), n.seed); filt(x, 'lp', 2400, 0.8);
  for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  amp(out, (t) => (t < n.dur + 0.2 ? 1 : Math.exp(-(t - n.dur - 0.2) * 22)));
  fades(out, 0.0008, 0.01);
  return out;
};

/** A bell round the neck of a cow: folded sheet iron, so more clank than ring, and a loose clapper that always knocks twice. */
const cowBell = (n: Note): Float32Array => {
  const once: Struck = { partials: [[1, 0.8, 1], [2.02, 0.34, 0.62], [2.71, 0.26, 0.45], [4.13, 0.17, 0.3], [5.62, 0.1, 0.2]], decay: (f) => 1.35 * (523 / f) ** 0.45, hard: 0.35, knock: [0.2, 2600, 0.008], knockModes: [[n.f * 1.47, 0.14, 0.07]], beat: 6 };
  const out = struck(n, once), again = struck({ ...n, vel: n.vel * 0.4, seed: n.seed + 5 }, { ...once, hard: 0.6 }), at = secs(0.085 + 0.025 * vary(n.seed, 31));
  for (let i = at; i < out.length; i++) out[i] += again[i - at] * 0.3;
  fades(out, 0, 0.01);
  return out;
};

const lead303 = (n: Note): Float32Array => {
  const hot = n.vel > 0.8, out = buf(n.dur + 0.04);
  osc(out, 0, out.length, { f: n.f, a: 0.8, wave: 'saw' });
  const cut = (t: number): number => (170 + 260 * n.vel) * 2 ** ((hot ? 3.7 : 2.6) * Math.exp(-t / (hot ? 0.075 : 0.13)) + 0.35);
  filt(out, 'lp', cut, hot ? 7 : 4.5); filt(out, 'lp', (t) => cut(t) * 1.6, 0.8);
  drive(out, 2.2);
  amp(out, adsr(0.003, 0.7, 0.25, 0.03, n.dur, 0.4 + 0.6 * n.vel));
  return out;
};

const slap = (n: Note): Float32Array => {
  const pop = n.vel > 0.86;
  const out = strung(n, { decay: 1.7 * (60 / n.f) ** 0.3, damp: pop ? 0.12 : 0.26, pos: pop ? 0.09 : 0.14, bright: pop ? 7500 : 4600, grit: 0.16, bend: 30 * n.vel, stop: 0.05 });
  const x = buf(0.05);
  noise(x, 0, x.length, ad(0.0003, pop ? 0.03 : 0.018, (pop ? 0.42 : 0.24) * n.vel), n.seed); filt(x, 'bp', pop ? 3600 : 2400, 0.9);
  for (let i = 0; i < x.length && i < out.length; i++) out[i] += x[i];
  modes(out, 0, out.length, [[84, 0.22, 0.06], [2150, 0.05, 0.03], [3300, 0.04, 0.025]], n.vel);
  // the string springs back: brightest at once, round within a tenth of a second
  filt(out, 'lp', xpts([0, 9000], [0.06, 3200], [0.4, 1500]), 0.75);
  drive(out, 1.6);
  fades(out, 0.0004, 0.006);
  return out;
};

const spooky = (n: Note): Float32Array => blown(n, { id: 'there', dark: (k) => [0, 1, 0.22, 0.08, 0.03, 0.015][k] ?? 0, env: [0.09, 0.2, 1, 0.16], vib: [5.4, 34, 0.12], scoop: [-60, 0.07], drift: 7 });
/** A theremin for tunes: rounder and closer than `spooky`, with a vowel in it that stays put while the pitch moves, and a hand that only starts to tremble once it has found the note. */
const ether = (n: Note): Float32Array => {
  const throat = (hz: number): number => 0.25 + formants(hz, [[780, 1, 260], [1250, 0.55, 300], [2700, 0.4, 500]]);
  return blown(n, {
    id: 'ether', dark: (k, hz) => (k === 1 ? 1 : (0.55 / k ** 1.5) * throat(hz)), bright: (k, hz) => (k === 1 ? 1 : (0.95 / k ** 1.15) * throat(hz)),
    bloom: (t, v) => v * (0.35 + 0.65 * Math.min(1, t / 0.5)), env: [0.055, 0.3, 0.94, 0.14], vib: [5.7, 30, 0.2], scoop: [-35, 0.05], drift: 5,
  });
};
/** Ping. The loudness stays put for a tenth of a second, which is what makes it a machine and not a bell. */
const beep = (n: Note): Float32Array => {
  const hold = 0.075, dec = 0.95 * (700 / n.f) ** 0.25, o = buf(hold + dec), v = 0.3 + 0.7 * n.vel;
  const env = (d: number) => (t: number): number => (t < 0.003 ? t / 0.003 : t < hold ? 1 : Math.exp((-6.9 * (t - hold)) / d));
  const e1 = env(dec), e2 = env(dec * 0.35);
  osc(o, 0, o.length, { f: n.f, a: (t) => v * e1(t) });
  osc(o, 0, o.length, { f: n.f * 2, a: (t) => v * 0.1 * e2(t) });
  osc(o, 0, o.length, { f: n.f * 3, a: (t) => v * (0.05 + 0.14 * n.vel) * e2(t) });
  fades(o, 0, 0.02);
  return o;
};

/** A record under a paw: forth and back once. The pitch, the loudness and the hiss all follow the speed of the groove. */
const paw = (n: Note): Float32Array => {
  const o = buf(n.dur + 0.02), N = o.length, T = Math.max(0.05, n.dur), v = 0.3 + 0.7 * n.vel, turn = T < 0.13 ? 1 : 0.46;
  const speed = (t: number): number => (t >= T ? 0 : t < T * turn ? Math.sin((Math.PI * t) / (T * turn)) : 0.8 * Math.sin((Math.PI * (t - T * turn)) / (T * (1 - turn))));
  osc(o, 0, N, { f: (t) => n.f * (0.2 + 1.5 * speed(t)), a: (t) => 0.5 * v * speed(t) ** 0.7, wave: 'saw' });
  const x = new Float32Array(N); noise(x, 0, N, (t) => 0.7 * v * speed(t), n.seed); filt(x, 'bp', (t) => 700 + 2600 * speed(t), 0.8);
  for (let i = 0; i < N; i++) o[i] += x[i];
  filt(o, 'bp', 1150, 0.55); fades(o, 0.002, 0.004);
  return o;
};

const glass = (n: Note): Float32Array => {
  const out = buf(n.dur + 1.1), N = out.length, env = adsr(0.28, 0.6, 0.85, 1.05, n.dur, 0.3 + 0.55 * n.vel);
  const part = (r: number, g: number, beat: number, ph: number): void => osc(out, 0, N, { f: n.f * r, a: (t) => env(t) * g * (0.8 + 0.2 * Math.sin(2 * Math.PI * (beat * t + ph))), phase: Math.abs(vary(n.seed, r)) });
  part(1, 0.6, 0.7, 0); part(1.003, 0.35, 0.9, 0.3); part(2.001, 0.24, 1.3, 0.6); part(3.004, 0.1, 1.9, 0.1); part(5.01, 0.04, 2.3, 0.8);
  modes(out, 0, N, [[n.f * 2.76, 0.05, 1.2], [n.f * 5.4, 0.03, 0.7]], n.vel);
  return out;
};

const supersaw = (n: Note): Float32Array => analog(n, {
  waves: [['saw', 0, 0.3, 0], ['saw', 0, 0.22, -7], ['saw', 0, 0.22, 8], ['saw', 0, 0.17, -14], ['saw', 0, 0.17, 15], ['saw', 12, 0.08, 5], ['saw', -12, 0.1, -4]],
  env: [0.012, 0.4, 0.8, 0.14], cut: 1700, open: 2.2, fenv: [0.01, 0.5, 0.45], q: 0.7, track: 0.35, free: true,
});

const pow = (n: Note): Float32Array => strung(n, { decay: 4, damp: 0.16, pos: 0.13, bright: 5200, grit: 0.15, bend: 10 * n.vel, stop: 0.06, click: [0.1, 2600] });

/** Several cats who have rehearsed, but not together. */
function catChoir(n: Note): Float32Array {
  const o = buf(n.dur + 0.2);
  for (let k = 0; k < 4; k++) {
    const x = sungMeow(n.f * 2 ** ((vary(n.seed, k) * 13) / 1200), n.dur * (1 + 0.04 * vary(n.seed, k + 8)), n.vel * (0.9 + 0.1 * vary(n.seed, k + 4)), n.seed * 5 + k, n.slur), at = secs(0.012 + 0.012 * vary(n.seed, k + 12));
    for (let i = 0; i < x.length && at + i < o.length; i++) o[at + i] += x[i] * 0.4;
  }
  return o;
}
/** Noise riding a band-pass up to a note or down from it. */
function sweep(n: Note, up: boolean): Float32Array {
  const T = n.dur, o = buf(T + 0.03), far = n.f / 14, a = 0.3 + 0.6 * n.vel;
  noise(o, 0, secs(T), up ? (t) => a * (0.06 + 0.94 * (t / T) ** 2.2) : (t) => a * (1 - t / T) ** 1.8 * Math.min(1, t / 0.006), n.seed, 'pink');
  const hz = up ? xpts([0, far], [T, n.f]) : xpts([0, n.f], [T, far]);
  const airy = o.slice();
  filt(o, 'bp', hz, 1.6); filt(airy, 'bp', (t) => hz(t) * 2, 0.7);
  for (let i = 0; i < o.length; i++) o[i] = o[i] * 1.6 + airy[i] * 0.5;
  fades(o, 0.004, 0.006);
  return o;
}
function howl(n: Note): Float32Array {
  const T = n.dur + 0.5, o = buf(T), gust = wander(n.seed, 1.7), e = adsr(Math.min(0.5, n.dur * 0.4), 0.5, 0.9, 0.5, n.dur, 0.35 + 0.6 * n.vel);
  noise(o, 0, o.length, (t) => e(t) * (0.75 + 0.25 * gust(t)), n.seed, 'pink');
  const body = o.slice();
  filt(o, 'bp', (t) => n.f * (1 + 0.035 * gust(t + 9)), 26); filt(body, 'bp', n.f * 1.2, 1.2);
  for (let i = 0; i < o.length; i++) o[i] = o[i] * 5 + body[i] * 0.35;
  return o;
}

/** One steel tongue on one note, and a mouth around it that says "boing": all the music is in the resonance that wanders about. */
function boing(n: Note): Float32Array {
  const T = Math.min(1.1, n.dur + 0.3), o = buf(T), e = ad(0.0015, 1.1 + 0.5 * n.vel, 0.3 + 0.7 * n.vel);
  osc(o, 0, o.length, { f: (t) => n.f * (1 + 0.012 * n.vel * Math.exp(-t / 0.03)), a: (t) => e(t) * (t < n.dur ? 1 : Math.exp((-6.9 * (t - n.dur)) / 0.28)), wave: table('jaw', n.f, (k) => 1 / k ** 0.55, 7000) });
  const body = o.slice(), wide = 0.75 + 0.35 * vary(n.seed, 1), rate = 5.2 + 1.6 * vary(n.seed, 2), up = vary(n.seed, 3) > 0 ? 1 : -1;
  const mouth = (t: number): number => 880 * 2 ** (wide * up * Math.cos(2 * Math.PI * rate * t) * Math.exp(-t * 2.6) + 0.35 * n.vel);
  filt(o, 'bp', mouth, 5); filt(body, 'bp', (t) => mouth(t) * 2.4, 3);
  for (let i = 0; i < o.length; i++) o[i] = o[i] * 2.4 + body[i] * 0.8;
  const x = buf(0.03); noise(x, 0, x.length, ad(0.0004, 0.012, 0.16 * n.vel), n.seed); filt(x, 'bp', 2400, 1);
  for (let i = 0; i < x.length && i < o.length; i++) o[i] += x[i];
  fades(o, 0.0006, 0.02);
  return o;
}
/** Trombones a hair apart with a tuba holding up the floor beneath them. */
function platform(n: Note): Float32Array {
  const o = buf(n.dur + 0.14), mix = (c: number, k: number, id: string, dark: Recipe, bright: Recipe, g: number): void => {
    const p = blown({ ...n, f: n.f * 2 ** (c / 1200), seed: n.seed + k * 41 }, { id, dark, bright, bloom: blow(0.04, 1.1, 0.85), env: [0.02 + k * 0.004, 0.22, 0.84, 0.1], vib: [4.7 + k * 0.3, 7, 0.4], scoop: [-70, 0.03], chiff: 0.06, air: 5 });
    for (let j = 0; j < p.length && j < o.length; j++) o[j] += p[j] * g;
  };
  mix(-6, 0, 'trom', boneDark, boneBright, 0.55); mix(6, 1, 'trom', boneDark, boneBright, 0.55);
  if (n.f > 80) mix(-1200, 2, 'low', (k, hz) => Math.exp(-hz / 210) * 2 / k ** 0.2, (k, hz) => (0.5 + formants(hz, [[330, 1, 200], [800, 0.3, 400]])) / k ** 1.05, 0.3);
  return o;
}
/** Four small people who have seen something very large, and have had singing lessons. */
function aaah(n: Note): Float32Array {
  const R = 0.16, o = buf(n.dur + R + 0.05), wave = table('eek', n.f, sung([[930, 1, 170], [1450, 0.75, 200], [3100, 0.3, 350], [4300, 0.12, 400]]), 12000);
  for (let i = 0; i < 4; i++) {
    const late = 0.028 * Math.abs(vary(n.seed, i)), off = 11 * vary(n.seed, 8 + i), rate = 6.3 + 0.7 * vary(n.seed, 16 + i), ph = vary(n.seed, 24 + i), drop = 260 + 120 * vary(n.seed, 32 + i), e = adsr(0.035, 0.4, 0.8, R, n.dur, (0.3 + 0.7 * n.vel) / 2);
    osc(o, 0, o.length, { wave, phase: Math.abs(ph), a: (t) => e(t - late), f: (t) => n.f * 2 ** ((off - (n.slur ? 0 : 420) * Math.exp(-t / 0.035) + 32 * Math.min(1, t / 0.25) * Math.sin(2 * Math.PI * (rate * t + ph)) - (t > n.dur - 0.05 ? drop * Math.min(1, (t - n.dur + 0.05) / 0.2) : 0)) / 1200) });
  }
  const x = buf(n.dur + R); noise(x, 0, x.length, adsr(0.03, 0.2, 0.5, R, n.dur, 0.05 * n.vel), n.seed); filt(x, 'bp', 3200, 0.7);
  for (let i = 0; i < x.length && i < o.length; i++) o[i] += x[i];
  return o;
}

export const INSTRUMENTS = {
  // ---- bass
  uprightBass: { family: 'bass', about: 'plucked double bass: woody thump, a growl when played hard. Walking lines.', lo: 'E1', hi: 'G3', render: (n) => upright(n), gate: 0.94, mono: true, rev: 0.08, human: [7, 0.07], fx: { body: [[98, 3, 1.2], [230, 2, 1]], lp: 3400 } },
  bowedBass: { family: 'bass', about: 'bowed double bass: dark sustained drones.', lo: 'E1', hi: 'D3', render: (n) => upright(n, true), gate: 0.98, mono: true, rev: 0.2 },
  fingerBass: { family: 'bass', about: 'electric bass, fingers: round, even, long. Fits everywhere.', lo: 'E1', hi: 'G3', render: (n) => strung(n, { decay: 4.5 * (55 / n.f) ** 0.3, damp: 0.34, pos: 0.24, bright: 1900, grit: 0.08, bend: 9 * n.vel, stop: 0.06, click: [0.05, 1300] }), gate: 0.93, mono: true, rev: 0.03, human: [5, 0.06], fx: { body: [[90, 2, 1], [700, 2, 0.8]], lp: 3200, drive: 0.12 } },
  slapBass: { family: 'bass', about: 'slapped funk bass; accented notes (!) pop.', lo: 'E1', hi: 'G3', render: slap, gate: 0.8, mono: true, rev: 0.03, human: [4, 0.05], fx: { body: [[95, 3, 1], [900, -3, 0.8]] } },
  synthBass: { family: 'bass', about: 'fat analogue bass with a plucky filter.', lo: 'C1', hi: 'C4', render: (n) => analog(n, { waves: [['saw', 0, 0.5], ['pulse', -12, 0.42], ['saw', 0, 0.3, 7]], env: [0.004, 0.5, 0.7, 0.05], cut: 290, open: 3, fenv: [0.004, 0.34, 0.22], q: 1.5, slope: 24, track: 0.5, drive: 0.5 }), gate: 0.85, mono: true, rev: 0.02 },
  acidBass: { family: 'bass', about: 'squelchy resonant bass; accents (!) scream, glides (>) slither.', lo: 'C1', hi: 'C4', render: lead303, gate: 0.7, mono: true, rev: 0.04 },
  subBass: { family: 'bass', about: 'pure low weight with just enough harmonics for small speakers.', lo: 'C1', hi: 'C3', render: (n) => { const o = buf(n.dur + 0.07); osc(o, 0, o.length, { f: (t) => n.f * (1 + 0.6 * Math.exp(-t * 70) * n.vel), a: adsr(0.006, 0.4, 0.85, 0.06, n.dur, 0.35 + 0.6 * n.vel) }); drive(o, 1.9, 0.15); filt(o, 'hp', 22, 0.7); return o; }, gate: 0.95, mono: true, rev: 0 },
  reeseBass: { family: 'bass', about: 'dark, slowly churning detuned bass for breakbeats.', lo: 'C1', hi: 'C3', render: (n) => { const o = analog(n, { waves: [['saw', 0, 0.45, -13], ['saw', 0, 0.45, 13], ['saw', 0, 0.3, 2], ['sine', -12, 0.35]], env: [0.012, 0.4, 0.95, 0.08], cut: 420, open: 0.9, fenv: [0.05, 0.8, 0.6], q: 0.9, slope: 24, track: 0.3, drive: 0.6 }); return o; }, gate: 0.97, mono: true, rev: 0.02 },
  fmBass: { family: 'bass', about: 'eighties rubber bass: short, funny, precise.', lo: 'E1', hi: 'C4', render: (n) => { const o = buf(n.dur + 0.05); fm(o, 0, o.length, { f: n.f, a: adsr(0.002, 0.55, 0.35, 0.045, n.dur, 0.3 + 0.7 * n.vel), ratio: 1, index: (t) => (1.2 + 3 * n.vel) * Math.exp(-t * 11) + 0.4, ratio2: 3, index2: (t) => 1.1 * n.vel * Math.exp(-t * 38), feedback: 0.4 }); return o; }, gate: 0.75, mono: true, rev: 0.03 },
  tuba: { family: 'bass', about: 'oom to every pah: round, breathy, comically dignified.', lo: 'E1', hi: 'F3', render: (n) => blown(n, { id: 'tuba', dark: (k, hz) => Math.exp(-hz / 210) * 2 / k ** 0.2, bright: (k, hz) => (0.5 + formants(hz, [[330, 1, 200], [800, 0.3, 400]])) / k ** 1.05, bloom: blow(0.03, 0.75, 0.4), env: [0.028, 0.25, 0.82, 0.09], vib: [4.8, 6, 0.3], scoop: [-35, 0.03], chiff: 0.12, air: 5, breath: 0.012 }), gate: 0.7, mono: true, rev: 0.12, human: [8, 0.07] },

  // ---- keys
  piano: { family: 'keys', about: 'acoustic piano, felt to forte. Chords, stride, melodies.', lo: 'A1', hi: 'C7', render: (n) => piano(n, { soft: 1, thump: 0.8 }), rev: 0.16, spread: 0.45, strum: 3, human: [5, 0.07] },
  feltPiano: { family: 'keys', about: 'a piano with a blanket on it: intimate, sleepy, close.', lo: 'A1', hi: 'C6', render: (n) => piano(n, { soft: 0.42, thump: 1.9 }), rev: 0.25, spread: 0.35, strum: 5, human: [7, 0.08] },
  tackPiano: { family: 'keys', about: 'out-of-tune saloon piano with drawing pins in the hammers.', lo: 'C2', hi: 'C6', render: (n) => piano(n, { soft: 1.15, tack: 0.3, thump: 0.7 }), rev: 0.12, spread: 0.45, strum: 4, human: [8, 0.09] },
  epiano: { family: 'keys', about: 'electric tine piano: mellow when soft, barks when hit.', lo: 'E2', hi: 'E6', render: tine, rev: 0.14, spread: 0.2, strum: 4, human: [6, 0.07], fx: { drive: 0.1, tremolo: [4.6, 0.3], high: -1.5 } },
  wurli: { family: 'keys', about: 'reed electric piano: nasal, soulful, grittier than epiano.', lo: 'A2', hi: 'C6', render: reedPiano, rev: 0.1, strum: 4, human: [6, 0.07], fx: { drive: 0.3, tremolo: [5.6, 0.28], high: -2 } },
  clav: { family: 'keys', about: 'percussive funk clavinet; add fx wah for the full strut.', lo: 'C2', hi: 'C6', render: (n) => strung(n, { decay: 1.7 * (220 / n.f) ** 0.3, damp: 0.1, pos: 0.075, bright: 7600, grit: 0.08, stop: 0.03, click: [0.12, 3200] }), gate: 0.6, rev: 0.05, human: [4, 0.08], fx: { hp: 160, body: [[900, 4, 1.2], [2200, 3, 1.4]], drive: 0.22, lp: 7000 } },
  harpsichord: { family: 'keys', about: 'baroque and slightly smug: two bright choirs of plucked strings.', lo: 'F2', hi: 'F6', render: (n) => { const o = strung(n, { decay: 3.4 * (220 / n.f) ** 0.4, damp: 0.07, pos: 0.1, bright: 11000, grit: 0.06, stop: 0.08, click: [0.09, 4200] }); const p = strung({ ...n, f: n.f * 2, seed: n.seed + 2 }, { decay: 2 * (220 / n.f) ** 0.4, damp: 0.09, pos: 0.13, bright: 10000, stop: 0.07 }); for (let i = 0; i < o.length && i < p.length; i++) o[i] += p[i] * 0.4; return o; }, gate: 0.9, rev: 0.2, spread: 0.3, strum: 9, human: [6, 0.03], fx: { hp: 110, high: -2 } },
  organ: { family: 'keys', about: 'jazz drawbar organ through a slow spinning speaker; percussive click.', lo: 'C2', hi: 'C6', render: (n) => drawbar(n, 'jazz', 0.32), gate: 0.95, rev: 0.12, human: [5, 0.03], fx: { drive: 0.2, rotary: 0.1 } },
  gospelOrgan: { family: 'keys', about: 'all stops out, speaker spinning fast: joy.', lo: 'C2', hi: 'C6', render: (n) => drawbar(n, 'gospel', 0), gate: 0.97, rev: 0.14, human: [5, 0.03], fx: { drive: 0.32, rotary: 1 } },
  pipeOrgan: { family: 'keys', about: 'church organ: grand, breathy, a little haunted.', lo: 'C2', hi: 'C6', render: pipes, gate: 0.98, rev: 0.4, spread: 0.3 },
  accordion: { family: 'keys', about: 'musette accordion with three wheezing reeds.', lo: 'F2', hi: 'E6', render: (n) => squeeze(n, [[1, 0, 0.42], [1, 13, 0.36], [0.5, -3, 0.2]]), gate: 0.95, rev: 0.12, spread: 0.3, human: [7, 0.05], fx: { hp: 110 } },
  calliope: { family: 'keys', about: 'steam organ on a circus cart: whistles, hiss, and only one volume.', lo: 'G3', hi: 'C7', render: (n) => calliope(n), gate: 0.86, rev: 0.16, spread: 0.3, human: [3, 0.03], fx: { hp: 140 } },
  coldCalliope: { family: 'keys', about: 'the same steam organ with the fire nearly out: late, wheezing, every pipe wrong in its own way, long notes sink.', lo: 'C3', hi: 'C6', render: (n) => calliope(n, 1), gate: 0.95, rev: 0.26, spread: 0.4, human: [14, 0.08], fx: { hp: 90 } },
  harmonica: { family: 'keys', about: 'mouth organ: lonesome bends, hand vibrato.', lo: 'C4', hi: 'C7', render: (n) => { const o = squeeze(n, [[1, 0, 0.7], [1, 5, 0.3]]); const d = 0.35; amp(o, (t) => 1 - d * Math.min(1, Math.max(0, (t - 0.18) / 0.3)) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 5.3 * t))); return o; }, gate: 0.96, rev: 0.18, fx: { hp: 260, drive: 0.12 } },

  // ---- mallets, bells
  vibraphone: { family: 'mallets', about: 'cool metal bars with a slow motor. Night-time melodies and chords.', lo: 'F3', hi: 'F6', render: (n) => struck(n, { partials: [[1, 0.8, 1], [3.99, 0.2, 0.24], [10.1, 0.07, 0.05]], decay: (f) => 5.2 * (440 / f) ** 0.4, hard: 0.35, knock: [0.09, 1100, 0.012], stop: 0.5 }), ring: true, rev: 0.22, spread: 0.45, strum: 4, human: [6, 0.08], fx: { tremolo: [5.1, 0.28] } },
  marimba: { family: 'mallets', about: 'warm rosewood: plump lows, dry highs.', lo: 'C2', hi: 'C6', render: (n) => struck(n, { partials: [[1, 0.9, 1], [3.93, 0.3, 0.28], [9.4, 0.1, 0.1]], decay: (f) => 1.15 * (220 / f) ** 0.62, hard: 0.4, knock: [0.16, 1500, 0.01], knockModes: [[420, 0.07, 0.04]] }), ring: true, rev: 0.14, spread: 0.5, strum: 3, human: [5, 0.08] },
  xylophone: { family: 'mallets', about: 'bright, bony, comical. Skeletons and scurrying.', lo: 'F4', hi: 'C7', render: (n) => struck(n, { partials: [[1, 0.85, 1], [3, 0.4, 0.45], [6.05, 0.22, 0.25], [10.3, 0.08, 0.12]], decay: (f) => 0.55 * (440 / f) ** 0.45, hard: 0.6, knock: [0.3, 4200, 0.006] }), ring: true, rev: 0.14, spread: 0.4, human: [4, 0.07] },
  glockenspiel: { family: 'mallets', about: 'tiny steel bars: sparkle on top of a tune.', lo: 'G4', hi: 'C8', render: (n) => struck(n, { partials: [[1, 0.7, 1], [2.756, 0.2, 0.45], [5.404, 0.16, 0.22], [8.93, 0.05, 0.1]], decay: (f) => 2.6 * (1000 / f) ** 0.35, hard: 0.5, knock: [0.08, 7000, 0.003] }), ring: true, rev: 0.24, spread: 0.35, human: [4, 0.07] },
  celesta: { family: 'mallets', about: 'soft bells played from a keyboard: sugar plums, snow, secrets.', lo: 'C4', hi: 'C8', render: (n) => struck(n, { partials: [[1, 0.8, 1], [2.005, 0.1, 0.6], [4.02, 0.16, 0.3], [6.2, 0.06, 0.15]], decay: (f) => 1.9 * (523 / f) ** 0.4, hard: 0.4, knock: [0.06, 2000, 0.008], stop: 0.6 }), ring: true, rev: 0.28, spread: 0.4, strum: 4, human: [5, 0.07] },
  musicBox: { family: 'mallets', about: 'plucked steel comb: innocent, slightly out of tune, a bit eerie.', lo: 'C4', hi: 'C8', render: (n) => struck(n, { partials: [[1, 0.75, 1], [2.01, 0.12, 0.5], [6.27, 0.2, 0.2], [9.8, 0.08, 0.1]], decay: (f) => 1.7 * (700 / f) ** 0.3, hard: 0.6, knock: [0.12, 6500, 0.004], beat: 5 }), ring: true, rev: 0.28, spread: 0.3, human: [6, 0.05] },
  toyPiano: { family: 'mallets', about: 'clanky metal rods in a painted wooden box.', lo: 'F3', hi: 'F6', render: (n) => struck(n, { partials: [[1, 0.75, 1], [2.02, 0.15, 0.7], [3.6, 0.28, 0.55], [6.8, 0.16, 0.3], [10.6, 0.06, 0.15]], decay: (f) => 1.0 * (523 / f) ** 0.3, hard: 0.7, knock: [0.25, 2600, 0.01], knockModes: [[310, 0.12, 0.05], [640, 0.06, 0.03]], stop: 0.25 }), rev: 0.1, spread: 0.3, human: [8, 0.1] },
  kalimba: { family: 'mallets', about: 'thumb piano: soft plinks from a wooden box.', lo: 'F3', hi: 'E6', render: (n) => struck(n, { partials: [[1, 0.85, 1], [5.9, 0.16, 0.1], [13.2, 0.04, 0.04]], decay: (f) => 1.5 * (392 / f) ** 0.4, hard: 0.5, knock: [0.14, 1300, 0.01], knockModes: [[185, 0.12, 0.07], [390, 0.06, 0.04]], beat: 2 }), ring: true, rev: 0.2, spread: 0.35, human: [6, 0.08] },
  steelDrum: { family: 'mallets', about: 'steel pan: sunny, round, a bloom after every hit.', lo: 'C3', hi: 'C6', render: pan, ring: true, rev: 0.16, spread: 0.35, human: [5, 0.08] },
  tubularBells: { family: 'mallets', about: 'long orchestral chimes for big moments.', lo: 'C4', hi: 'G5', render: (n) => struck(n, { partials: [[1, 0.16, 0.7], [2, 0.6, 1], [3.01, 0.45, 0.8], [4.17, 0.3, 0.5], [5.43, 0.2, 0.35], [6.8, 0.1, 0.22]], decay: () => 5.5, hard: 0.5, knock: [0.1, 3500, 0.006] }), ring: true, rev: 0.4 },
  churchBell: { family: 'mallets', about: 'a cast bell with its sour minor third: towers, midnight.', lo: 'C3', hi: 'C5', render: (n) => struck(n, { partials: [[0.5, 0.35, 1.2], [1, 0.5, 1], [1.19, 0.35, 0.75], [1.5, 0.16, 0.6], [2, 0.5, 0.55], [2.52, 0.14, 0.35], [3.01, 0.18, 0.3], [4.1, 0.12, 0.2], [5.4, 0.06, 0.12]], decay: () => 6.5, hard: 0.55, knock: [0.14, 3000, 0.008], beat: 3 }), ring: true, rev: 0.4 },
  rail: { family: 'mallets', about: 'a hammer on a railway rail: a clank with a real note in it, and a sleeper underneath. Mines, forges, chain gangs.', lo: 'G2', hi: 'D5', render: (n) => struck(n, { partials: [[1, 0.7, 1], [2, 0.6, 0.75], [2.756, 0.3, 0.45], [5.404, 0.34, 0.32], [8.93, 0.24, 0.18], [13.34, 0.14, 0.1]], decay: (f) => 1.7 * (150 / f) ** 0.4, hard: 0.6, knock: [0.34, 5200, 0.005], knockModes: [[118, 0.16, 0.07], [330, 0.09, 0.04]], stop: 0.3, beat: 4 }), rev: 0.24, spread: 0.2, human: [5, 0.08] },
  ping: { family: 'mallets', about: 'a machine that goes ping: a pure tone, held for a moment, then let go into space. Monitors, sonars, laboratories.', lo: 'C4', hi: 'C7', render: beep, ring: true, rev: 0.26, spread: 0.3, strum: 0, human: [1, 0.04] },
  cowBells: { family: 'mallets', about: 'a herd of tuned cowbells: iron, clanky, homely. Each clapper knocks twice.', lo: 'C4', hi: 'C6', render: cowBell, ring: true, rev: 0.22, spread: 0.6, human: [9, 0.09] },
  saucepans: { family: 'mallets', about: 'a row of saucepans hung up by size and played with two wooden spoons.', lo: 'D3', hi: 'D6', render: (n) => struck(n, { partials: [[1, 0.9, 1], [2.63, 0.3, 0.5], [4.52, 0.18, 0.32], [6.9, 0.08, 0.2]], decay: (f) => 0.62 * (440 / f) ** 0.35, hard: 0.35, knock: [0.3, 2300, 0.009], knockModes: [[610, 0.1, 0.035]], beat: 4 }), ring: true, rev: 0.1, spread: 0.45, strum: 6, human: [6, 0.08] },
  glassPad: { family: 'pads', about: 'wet fingers on wine glasses: still, cold, beautiful.', lo: 'C3', hi: 'C6', render: glass, gate: 1, rev: 0.4, spread: 0.4, strum: 25 },

  // ---- plucked
  nylonGuitar: { family: 'plucked', about: 'classical guitar: warm fingerpicking, bossa chords.', lo: 'E2', hi: 'E5', render: (n) => strung(n, { decay: 2.6 * (196 / n.f) ** 0.35, damp: 0.36, pos: 0.22, bright: 2300, grit: 0.08, bend: 5, stop: 0.1, click: [0.03, 1700] }), rev: 0.14, strum: 11, spread: 0.15, human: [7, 0.09], fx: { body: [[105, 4, 1.6], [215, 3, 1.8], [420, 2, 1.5]] } },
  steelGuitar: { family: 'plucked', about: 'steel-string acoustic: strums, folk, sparkle.', lo: 'E2', hi: 'E5', render: (n) => strung(n, { decay: 4 * (196 / n.f) ** 0.35, damp: 0.16, pos: 0.15, bright: 5200, grit: 0.12, bend: 7, stop: 0.1, click: [0.07, 3000] }), rev: 0.12, strum: 13, spread: 0.2, human: [7, 0.1], fx: { hp: 80, body: [[110, 3, 1.6], [230, 2, 1.6], [2900, 2, 1]], high: -1.5 } },
  jazzGuitar: { family: 'plucked', about: 'fat archtop with the tone rolled off: velvet chords, single lines.', lo: 'E2', hi: 'E5', render: (n) => strung(n, { decay: 2.6 * (196 / n.f) ** 0.3, damp: 0.4, pos: 0.27, bright: 1700, grit: 0.06, stop: 0.08, click: [0.05, 1100] }), rev: 0.14, strum: 9, human: [7, 0.08], fx: { hp: 95, body: [[240, 2, 1]], lp: 2900, drive: 0.1 } },
  surfGuitar: { family: 'plucked', about: 'twangy spy guitar: tremolo, attitude. Try space: "spring".', lo: 'E2', hi: 'E5', render: (n) => strung(n, { decay: 4.2 * (165 / n.f) ** 0.3, damp: 0.14, pos: 0.085, bright: 5600, grit: 0.1, bend: 12 * n.vel, stop: 0.08, click: [0.08, 2600] }), rev: 0.4, strum: 14, human: [5, 0.08], fx: { hp: 95, body: [[1500, 3, 1]], tremolo: [6.2, 0.35], lp: 6000, drive: 0.14 } },
  mutedGuitar: { family: 'plucked', about: 'palm-muted electric: tick-tock chug for grooves and stealth.', lo: 'E2', hi: 'E5', render: (n) => strung(n, { decay: 0.34 * (196 / n.f) ** 0.2, damp: 0.5, pos: 0.12, bright: 3400, grit: 0.14, stop: 0.04, click: [0.14, 1800] }), gate: 0.7, rev: 0.08, strum: 6, human: [4, 0.09], fx: { hp: 110, body: [[850, 3, 1]], drive: 0.16, lp: 5000 } },
  funkGuitar: { family: 'plucked', about: 'thin, clean, quick: sixteenth-note chicken scratch.', lo: 'E3', hi: 'E5', render: (n) => strung(n, { decay: 1.4, damp: 0.1, pos: 0.07, bright: 7800, grit: 0.16, stop: 0.03, click: [0.16, 3400] }), gate: 0.5, rev: 0.06, strum: 5, human: [4, 0.1], fx: { hp: 320, body: [[1800, 3, 0.9]], chorus: 0.25, high: -1 } },
  distGuitar: { family: 'plucked', about: 'overdriven rock guitar: power chords (5ths) and riffs.', lo: 'D2', hi: 'E5', render: pow, gate: 0.94, rev: 0.1, strum: 4, human: [4, 0.05], fx: { hp: 120, drive: 0.85, cab: true } },
  ukulele: { family: 'plucked', about: 'small, sunny, instantly innocent.', lo: 'G3', hi: 'A5', render: (n) => strung(n, { decay: 0.95 * (330 / n.f) ** 0.4, damp: 0.33, pos: 0.2, bright: 3000, grit: 0.1, bend: 6, stop: 0.07, click: [0.05, 2200] }), rev: 0.1, strum: 14, human: [8, 0.1], fx: { body: [[290, 4, 1.6], [560, 3, 1.6]], hp: 150 } },
  banjo: { family: 'plucked', about: 'plunky, bright, quick to stop. Chases and barnyards.', lo: 'D3', hi: 'G5', render: (n) => strung(n, { decay: 0.95 * (262 / n.f) ** 0.35, damp: 0.13, pos: 0.1, bright: 6800, grit: 0.12, bend: 10, stop: 0.05, click: [0.12, 2800] }), rev: 0.08, strum: 10, human: [5, 0.08], fx: { hp: 180, body: [[620, 5, 1.3], [1250, 3, 1.3]], high: -2 } },
  jawHarp: { family: 'plucked', about: 'a steel tongue between the teeth: boing, on whatever single note it was forged on. Low drones, dry humour.', lo: 'E2', hi: 'E3', render: boing, gate: 0.9, rev: 0.12, human: [6, 0.12], fx: { hp: 110 } },
  mandolin: { family: 'plucked', about: 'paired steel strings; {roll} gives the shimmering tremolo.', lo: 'G3', hi: 'C6', render: (n) => strung(n, { decay: 1.7 * (330 / n.f) ** 0.4, damp: 0.12, pos: 0.12, bright: 6800, grit: 0.12, courses: 2, detune: 5, stop: 0.07, click: [0.08, 3600] }), rev: 0.14, strum: 9, spread: 0.2, human: [6, 0.08], fx: { hp: 180, body: [[420, 3, 1.4], [2400, 2, 1]], high: -2 } },
  harp: { family: 'plucked', about: 'concert harp: glissandi, dream sequences, gentle arpeggios.', lo: 'C2', hi: 'G6', render: (n) => strung(n, { decay: 3.8 * (262 / n.f) ** 0.4, damp: 0.24, pos: 0.32, bright: 3000, grit: 0.04, stop: 0.9 }), ring: true, rev: 0.28, spread: 0.55, strum: 22, human: [6, 0.08], fx: { body: [[180, 2, 1]] } },
  koto: { family: 'plucked', about: 'Japanese zither: sharp plectrum, singing decay. Scoop and fall suit it.', lo: 'G2', hi: 'D6', render: (n) => strung(n, { decay: 2.7 * (293 / n.f) ** 0.4, damp: 0.15, pos: 0.09, bright: 5600, grit: 0.12, bend: 22 * n.vel, stop: 0.4, click: [0.1, 3300] }), ring: true, rev: 0.24, spread: 0.35, strum: 18, human: [6, 0.09], fx: { body: [[300, 3, 1.3], [720, 2, 1.2]], hp: 90 } },
  shamisen: { family: 'plucked', about: 'three snappy strings over a cat-friendly drum skin: percussive, buzzing.', lo: 'C3', hi: 'C6', render: (n) => { const o = strung(n, { decay: 1.0 * (293 / n.f) ** 0.35, damp: 0.16, pos: 0.08, bright: 7000, grit: 0.2, bend: 16 * n.vel, stop: 0.06, buzz: 0.45, click: [0.22, 2400] }); modes(o, 0, o.length, [[260, 0.22, 0.05], [540, 0.14, 0.035]], n.vel); return o; }, rev: 0.16, human: [5, 0.09], fx: { hp: 150, body: [[800, 4, 1.2]], high: -2 } },
  oud: { family: 'plucked', about: 'fretless Arabic lute: dark, woody, ornamented. Slides (>) welcome.', lo: 'C2', hi: 'F5', render: (n) => strung(n, { decay: 1.5 * (147 / n.f) ** 0.35, damp: 0.33, pos: 0.13, bright: 3300, grit: 0.12, courses: 2, detune: 4, stop: 0.09, click: [0.12, 1900] }), rev: 0.18, strum: 10, human: [7, 0.09], fx: { body: [[140, 4, 1.4], [330, 3, 1.4], [900, 2, 1]] } },
  sitar: { family: 'plucked', about: 'buzzing bridge, sympathetic shimmer. Trance, tombs, weirdness.', lo: 'C3', hi: 'C6', render: (n) => strung(n, { decay: 5 * (262 / n.f) ** 0.3, damp: 0.03, pos: 0.1, bright: 9000, grit: 0.08, bend: 14, stop: 0.35, buzz: 1, click: [0.1, 3000] }), rev: 0.24, human: [6, 0.08], fx: { hp: 160, body: [[700, 3, 1]], high: -3 } },
  pizzicato: { family: 'plucked', about: 'plucked string section: tiptoes, mischief, comedy.', lo: 'C2', hi: 'C6', render: pizz, ring: true, rev: 0.22, spread: 0.45, human: [6, 0.08], fx: { body: [[270, 2, 1.2], [1100, 1.5, 1]] } },

  // ---- winds
  flute: { family: 'winds', about: 'concert flute: airy, agile, gentle vibrato.', lo: 'C4', hi: 'C7', render: (n) => blown(n, { id: 'flute', dark: (k) => [0, 1, 0.3, 0.1, 0.04, 0.02][k] ?? 0, bright: (k) => [0, 0.85, 0.62, 0.32, 0.16, 0.09, 0.05, 0.02][k] ?? 0, bloom: (_, v) => v * v, env: [0.045, 0.2, 0.92, 0.09], vib: [5.1, 11, 0.22], scoop: [-22, 0.03], breath: 0.05, chiff: 0.14 }), mono: true, gate: 0.94, rev: 0.24, human: [7, 0.07] },
  whistle: { family: 'winds', about: 'somebody whistling with their paws in their pockets.', lo: 'C5', hi: 'C7', render: (n) => blown(n, { id: 'whis', dark: (k) => [0, 1, 0.035, 0.018][k] ?? 0, env: [0.05, 0.2, 0.95, 0.09], vib: [5.6, 17, 0.2], scoop: [-70, 0.035], breath: 0.055, chiff: 0.03, air: 1.02, drift: 8 }), mono: true, gate: 0.95, rev: 0.26, human: [9, 0.06] },
  tinWhistle: { family: 'winds', about: 'Irish whistle: quick, bright, good with grace notes.', lo: 'D5', hi: 'D7', render: (n) => blown(n, { id: 'tinw', dark: (k) => [0, 1, 0.3, 0.14, 0.07, 0.03][k] ?? 0, env: [0.018, 0.1, 0.93, 0.05], vib: [5.4, 8, 0.3], breath: 0.035, chiff: 0.18 }), mono: true, gate: 0.93, rev: 0.2, human: [5, 0.06] },
  recorder: { family: 'winds', about: 'school recorder, played well for once.', lo: 'C4', hi: 'D7', render: (n) => blown(n, { id: 'recd', dark: (k) => [0, 1, 0.1, 0.2, 0.04, 0.06][k] ?? 0, env: [0.022, 0.1, 0.95, 0.05], vib: [4.8, 5, 0.35], breath: 0.03, chiff: 0.16, drift: 6 }), mono: true, gate: 0.9, rev: 0.18, human: [6, 0.05] },
  ocarina: { family: 'winds', about: 'clay ocarina: round, hollow, a little magic.', lo: 'A4', hi: 'F6', render: (n) => blown(n, { id: 'ocar', dark: (k) => [0, 1, 0.05, 0.1, 0.015][k] ?? 0, env: [0.03, 0.12, 0.95, 0.07], vib: [5, 12, 0.25], scoop: [-35, 0.025], breath: 0.03, chiff: 0.12, air: 1.5 }), mono: true, gate: 0.93, rev: 0.28, human: [6, 0.06] },
  boneFlute: { family: 'winds', about: 'five holes in the wing of a vulture: hollow, windy, never quite sure of the note. Forty thousand years old and still cheeky.', lo: 'G4', hi: 'D6', render: (n) => blown(n, { id: 'bone', dark: (k) => [0, 1, 0.24, 0.13, 0.05, 0.03][k] ?? 0, env: [0.026, 0.1, 0.92, 0.07], vib: [4.4, 17, 0.28], scoop: [-60, 0.045], breath: 0.1, chiff: 0.34, air: 1.25, drift: 13 }), mono: true, gate: 0.88, rev: 0.3, human: [9, 0.09] },
  panFlute: { family: 'winds', about: 'breathy reeds with a soft pop at the start of each note.', lo: 'G3', hi: 'G6', render: (n) => blown(n, { id: 'panf', dark: (k) => [0, 1, 0.09, 0.24, 0.03, 0.08, 0.01, 0.03][k] ?? 0, env: [0.03, 0.18, 0.85, 0.12], vib: [5, 9, 0.3], breath: 0.13, chiff: 0.42, air: 1.4 }), mono: true, gate: 0.9, rev: 0.32, human: [7, 0.07] },
  shakuhachi: { family: 'winds', about: 'bamboo flute: wind, silence, a note that arrives from below.', lo: 'D4', hi: 'D6', render: (n) => blown(n, { id: 'shak', dark: (k) => [0, 1, 0.42, 0.2, 0.08, 0.05][k] ?? 0, bright: (k) => [0, 0.7, 0.75, 0.42, 0.25, 0.14, 0.08][k] ?? 0, bloom: (t, v) => v * Math.min(1, t * 3), env: [0.085, 0.3, 0.9, 0.18], vib: [4.4, 26, 0.4], scoop: [-130, 0.07], breath: 0.17, chiff: 0.4, air: 1.6, drift: 8 }), mono: true, gate: 0.96, rev: 0.36, human: [10, 0.08] },
  ney: { family: 'winds', about: 'Egyptian reed flute: smoky, ancient, breath first and note second.', lo: 'C4', hi: 'C6', render: (n) => blown(n, { id: 'ney', dark: (k) => [0, 0.9, 0.65, 0.4, 0.2, 0.12, 0.05][k] ?? 0, env: [0.07, 0.25, 0.9, 0.14], vib: [5.2, 20, 0.3], scoop: [-60, 0.05], breath: 0.15, chiff: 0.28, air: 2.2, drift: 9 }), mono: true, gate: 0.97, rev: 0.36, human: [10, 0.07] },
  clarinet: { family: 'winds', about: 'dark and liquid low down, cheeky high up. Klezmer, swing, cartoons.', lo: 'D3', hi: 'C6', render: (n) => blown(n, { id: 'clar', dark: (k, hz) => (k & 1 ? 1 : 0.05) * Math.exp(-hz / 1100) * 1.25, bright: (k, hz) => ((k & 1 ? 1 : 0.22) * (0.6 + formants(hz, [[1500, 0.7, 600]]))) / k ** 0.75, bloom: blow(0.03, 0.55, 0.42), env: [0.03, 0.15, 0.93, 0.06], vib: [5, 4, 0.4], scoop: [-25, 0.025], breath: 0.012, chiff: 0.05 }), mono: true, gate: 0.94, rev: 0.18, human: [7, 0.07] },
  sax: { family: 'winds', about: 'smoky tenor saxophone: scoops, falls, late nights.', lo: 'A2', hi: 'E5', render: (n) => blown(n, { id: 'sax', dark: (k, hz) => (0.18 + formants(hz, [[480, 1, 260], [1200, 0.25, 350]])) / k ** 0.95, bright: (k, hz) => (0.22 + formants(hz, [[620, 1, 320], [1500, 0.6, 450], [2800, 0.22, 600]])) / k ** 0.78, bloom: blow(0.05, 0.8, 0.55), env: [0.035, 0.2, 0.88, 0.09], vib: [4.9, 17, 0.28], scoop: [-75, 0.045], breath: 0.045, chiff: 0.12, air: 4, drift: 6 }), mono: true, gate: 0.95, rev: 0.2, human: [9, 0.08], fx: { drive: 0.14, lp: 6000 } },
  oboe: { family: 'winds', about: 'nasal and plaintive; also does snake charmers and duduks.', lo: 'A#3', hi: 'G6', render: (n) => blown(n, { id: 'oboe', dark: (k, hz) => (0.08 + formants(hz, [[1150, 1, 380], [2800, 0.36, 420]])) / k ** 0.42, env: [0.03, 0.15, 0.92, 0.07], vib: [5.4, 11, 0.2], scoop: [-15, 0.02], breath: 0.012, chiff: 0.04, air: 3 }), mono: true, gate: 0.95, rev: 0.24, human: [7, 0.06], fx: { lp: 7000 } },

  // ---- brass
  trumpet: { family: 'brass', about: 'open trumpet: fanfares, shouts, bright tunes.', lo: 'E3', hi: 'C6', render: (n) => blown(n, { id: 'trum', dark: brassDark, bright: brassBright, bloom: blow(0.045, 0.95, 0.62), env: [0.022, 0.18, 0.85, 0.07], vib: [5.3, 10, 0.3], scoop: [-45, 0.022], chiff: 0.05, air: 4 }), mono: true, gate: 0.9, rev: 0.2, human: [6, 0.06], fx: { high: -1 } },
  mutedTrumpet: { family: 'brass', about: 'Harmon-muted trumpet: thin, sly, looks over its shoulder. The cat burglar.', lo: 'E3', hi: 'D6', render: (n) => blown(n, { id: 'mute', dark: harmon, bright: harmonOpen, bloom: (t, v) => 0.75 * v * v * Math.exp(-t / 0.09), env: [0.026, 0.2, 0.86, 0.07], vib: [5.2, 13, 0.24], scoop: [-55, 0.028], chiff: 0.045, breath: 0.012, air: 4 }), mono: true, gate: 0.92, rev: 0.26, human: [9, 0.08] },
  trombone: { family: 'brass', about: 'slides (>), falls and wobbles; noble or ridiculous as required.', lo: 'E2', hi: 'A4', render: (n) => blown(n, { id: 'trom', dark: boneDark, bright: boneBright, bloom: blow(0.055, 0.85, 0.5), env: [0.032, 0.2, 0.86, 0.09], vib: [5, 9, 0.35], scoop: [-60, 0.035], chiff: 0.05, air: 4 }), mono: true, gate: 0.9, rev: 0.2, human: [8, 0.07] },
  horn: { family: 'brass', about: 'French horn: heroic from a distance, soft pads up close.', lo: 'A2', hi: 'F5', render: (n) => blown(n, { id: 'horn', dark: (k, hz) => Math.exp(-hz / 430) * 1.7 / k ** 0.1, bright: (k, hz) => (0.4 + formants(hz, [[480, 0.9, 260], [1100, 0.3, 400]])) / k ** 1.05, bloom: blow(0.08, 0.7, 0.45), env: [0.05, 0.25, 0.88, 0.14], vib: [4.8, 5, 0.4], scoop: [-35, 0.03], chiff: 0.03 }), gate: 0.95, rev: 0.34, human: [8, 0.06] },
  brass: { family: 'brass', about: 'three-piece section: stabs, swells, big-band punctuation.', lo: 'C3', hi: 'C6', render: (n) => { const o = buf(n.dur + 0.12); [-5, 1, 6].forEach((c, i) => { const p = blown({ ...n, f: n.f * 2 ** (c / 1200), seed: n.seed + i * 41 }, { id: 'sect', dark: brassDark, bright: brassBright, bloom: blow(0.05, 0.9, 0.5), env: [0.024 + i * 0.004, 0.2, 0.84, 0.08], vib: [5 + i * 0.3, 8, 0.4], scoop: [-50, 0.03], chiff: 0.03, air: 4 }); for (let j = 0; j < p.length && j < o.length; j++) o[j] += p[j] * 0.5; }); return o; }, gate: 0.82, rev: 0.2, spread: 0.25, human: [6, 0.05], fx: { chorus: 0.2, high: -1 } },
  bigBrass: { family: 'brass', about: 'trombones with a tuba an octave below: a building walking. Riffs in single notes, C2 to C4.', lo: 'C2', hi: 'C4', render: platform, mono: true, gate: 0.86, rev: 0.22, human: [6, 0.05], fx: { chorus: 0.15 } },

  // ---- strings
  strings: { family: 'strings', about: 'string section: sustained chords, sweeping lines.', lo: 'C2', hi: 'C7', render: (n) => section(n, { id: 'strs', recipe: bowed(violinBody), players: 4, env: [0.14, 0.4, 0.9, 0.32], spread: 9, vib: 10, air: 0.014 }), gate: 1, rev: 0.3, spread: 0.5, human: [8, 0.05], fx: { ensemble: 0.45, high: -1.5 } },
  spiccato: { family: 'strings', about: 'short bouncing bows: urgency, chases, clockwork.', lo: 'C2', hi: 'C6', render: (n) => section({ ...n, dur: Math.min(n.dur, 0.09) }, { id: 'strs', recipe: bowed(violinBody), players: 3, env: [0.007, 0.16, 0.35, 0.17], spread: 7, vib: 0, bow: 0.22 }), gate: 0.5, rev: 0.24, spread: 0.45, human: [6, 0.08], fx: { ensemble: 0.25 } },
  tremoloStrings: { family: 'strings', about: 'shivering bows: suspense, midnight, something under the bed.', lo: 'C2', hi: 'C7', render: (n) => { const o = section(n, { id: 'strs', recipe: bowed(violinBody), players: 4, env: [0.1, 0.4, 0.92, 0.25], spread: 10, vib: 0, air: 0.03 }); const w = wander(n.seed, 27); amp(o, (t) => 0.62 + 0.48 * w(t)); return o; }, gate: 1, rev: 0.32, spread: 0.5, fx: { ensemble: 0.4 } },
  violin: { family: 'strings', about: 'solo violin or fiddle: lyrical slow, reckless fast.', lo: 'G3', hi: 'E7', render: (n) => blown(n, { id: 'viol', dark: bowed(violinBody), env: [0.05, 0.2, 0.94, 0.09], vib: [5.7, 19, 0.16], scoop: [-18, 0.03], breath: 0.02, chiff: 0.08, air: 5 }), mono: true, gate: 0.97, rev: 0.26, human: [8, 0.07], fx: { high: -2 } },
  cello: { family: 'strings', about: 'solo cello: a warm voice telling you something important.', lo: 'C2', hi: 'E5', render: (n) => blown(n, { id: 'cell', dark: bowed(celloBody), env: [0.07, 0.25, 0.94, 0.13], vib: [5.2, 16, 0.2], scoop: [-20, 0.035], breath: 0.018, chiff: 0.07, air: 6 }), mono: true, gate: 0.98, rev: 0.28, human: [8, 0.06] },

  // ---- voices
  choir: { family: 'voices', about: 'mixed choir singing "aah": awe, cathedrals, victory.', lo: 'C3', hi: 'C6', render: (n) => section(n, { id: 'aah', recipe: sung(AAH), players: 4, env: [0.16, 0.4, 0.92, 0.35], spread: 12, vib: 16, air: 0.02 }), gate: 1, rev: 0.4, spread: 0.45, human: [10, 0.05], fx: { ensemble: 0.4 } },
  choirOoh: { family: 'voices', about: 'the same choir with round lips: "ooh". Soft wonder.', lo: 'C3', hi: 'C6', render: (n) => section(n, { id: 'ooh', recipe: sung(OOH), players: 4, env: [0.18, 0.4, 0.92, 0.4], spread: 11, vib: 14, air: 0.016 }), gate: 1, rev: 0.4, spread: 0.45, human: [10, 0.05], fx: { ensemble: 0.4 } },
  screamers: { family: 'voices', about: 'a small choir screaming politely: swoops up to the note, holds it properly, runs away downwards.', lo: 'F4', hi: 'C6', render: aaah, gate: 0.85, rev: 0.3, spread: 0.6, human: [14, 0.08] },

  catsune: { family: 'voices', about: 'Catsune Myew, number 09, the singing nekomata: bright, tireless, a little robotic. Give her `words`, one syllable per note.', lo: 'A3', hi: 'A5', render: (n) => sungNote(n.midi, n.dur, n.vel, n.seed), line: sing, mono: true, gate: 1, rev: 0.16, human: [0, 0.03], fx: { hp: 170 } },
  meow: { family: 'voices', about: 'a cat singing "meow" on every note. Short notes say "mew", slurred ones slide. Use sparingly, or do not.', lo: 'A3', hi: 'C6', render: (n) => sungMeow(n.f, n.dur, n.vel, n.seed, n.slur), gate: 0.95, rev: 0.12, human: [6, 0.05] },
  meowChoir: { family: 'voices', about: 'four cats per note, almost in tune: carols on the garden wall.', lo: 'C3', hi: 'C6', render: catChoir, gate: 0.97, rev: 0.28, spread: 0.6 },
  cuica: { family: 'voices', about: 'the drum that is rubbed until it sounds like a monkey. Short (^) = muted grunt, longer = "hoo", held = a laugh, loud = squeaks; slides (>) welcome.', lo: 'A3', hi: 'A5', render: cuica, mono: true, gate: 0.9, rev: 0.12, human: [5, 0.08] },

  // ---- pads, leads
  warmPad: { family: 'pads', about: 'soft analogue bed that fills the room without being noticed.', lo: 'C2', hi: 'C6', render: (n) => analog(n, { waves: [['saw', 0, 0.3, -6], ['saw', 0, 0.3, 7], ['tri', -12, 0.3, 0]], env: [0.35, 0.8, 0.85, 0.8], cut: 420, open: 1.7, fenv: [0.7, 1.5, 0.5], q: 0.7, track: 0.4, free: true }), gate: 1, rev: 0.3, spread: 0.4, fx: { ensemble: 0.6 } },
  airPad: { family: 'pads', about: 'breath and a hint of a chord: fog, deep water, the void.', lo: 'C3', hi: 'C6', render: (n) => { const o = buf(n.dur + 1), N = o.length, e = adsr(0.45, 0.8, 0.9, 0.95, n.dur, 0.3 + 0.6 * n.vel), x = new Float32Array(N); noise(x, 0, N, e, n.seed, 'pink'); filt(x, 'bp', n.f * 2, 9); const y = new Float32Array(N); noise(y, 0, N, e, n.seed + 1, 'pink'); filt(y, 'bp', n.f, 14); for (let i = 0; i < N; i++) o[i] = x[i] * 1.6 + y[i] * 2.4; osc(o, 0, N, { f: n.f * 1.001, a: (t) => e(t) * 0.22 }); osc(o, 0, N, { f: n.f * 2.002, a: (t) => e(t) * 0.05 }); return o; }, gate: 1, rev: 0.45, spread: 0.5, fx: { hp: 130, chorus: 0.6 } },
  superSaw: { family: 'leads', about: 'seven saws in formation: neon, speed, hands in the air.', lo: 'C3', hi: 'C6', render: supersaw, gate: 0.94, rev: 0.22, spread: 0.3, fx: { chorus: 0.5, hp: 130, high: -2 } },
  sawLead: { family: 'leads', about: 'singing analogue lead with vibrato; glides well (>).', lo: 'C3', hi: 'C6', render: (n) => analog(n, { waves: [['saw', 0, 0.45, -4], ['saw', 0, 0.45, 5], ['pulse', -12, 0.18]], env: [0.008, 0.4, 0.85, 0.09], cut: 900, open: 2.3, fenv: [0.015, 0.6, 0.5], q: 1.1, slope: 24, track: 0.6, vib: [5.6, 13, 0.25], drive: 0.3 }), mono: true, gate: 0.95, rev: 0.18, fx: { chorus: 0.25 } },
  squareLead: { family: 'leads', about: 'hollow, friendly synth lead: toys, puzzles, daydreams.', lo: 'C3', hi: 'C7', render: (n) => analog(n, { waves: [['pulse', 0, 0.45], ['sine', 0, 0.3]], env: [0.008, 0.3, 0.8, 0.08], cut: 1100, open: 1.8, fenv: [0.01, 0.4, 0.45], q: 0.8, track: 0.6, vib: [5.4, 11, 0.25], pw: 0.42 }), mono: true, gate: 0.93, rev: 0.18 },
  softLead: { family: 'leads', about: 'almost a sine: smooth, liquid, hums the tune.', lo: 'C3', hi: 'C7', render: (n) => analog(n, { waves: [['tri', 0, 0.8], ['sine', 12, 0.08]], env: [0.02, 0.4, 0.9, 0.12], cut: 1600, open: 1, fenv: [0.02, 0.5, 0.6], track: 0.6, vib: [5.2, 12, 0.25] }), mono: true, gate: 0.96, rev: 0.24 },
  theremin: { family: 'leads', about: 'spooky sliding wail: ghosts, flying saucers, 3 AM.', lo: 'C3', hi: 'C6', render: spooky, mono: true, gate: 1, rev: 0.32 },
  etherphone: { family: 'leads', about: 'the theremin again, played by somebody who can: sings like a cello and a soprano at once. Slide (>) from note to note.', lo: 'C3', hi: 'C6', render: ether, mono: true, gate: 1, rev: 0.26, human: [7, 0.04] },
  fmPluck: { family: 'leads', about: 'glassy digital pluck: arpeggios that twinkle and bounce.', lo: 'C3', hi: 'C7', render: (n) => { const T = 0.9 * (440 / n.f) ** 0.25, o = buf(Math.min(T, n.dur + 0.3)); fm(o, 0, o.length, { f: n.f, a: ad(0.0015, T, 0.3 + 0.65 * n.vel), ratio: 3.003, index: (t) => (0.5 + 1.9 * n.vel) * Math.exp(-t * 14) + 0.12, ratio2: 7.01, index2: (t) => 0.5 * n.vel * Math.exp(-t * 40) }); amp(o, (t) => (t < n.dur + 0.12 ? 1 : Math.exp(-(t - n.dur - 0.12) * 30))); fades(o, 0, 0.01); return o; }, ring: true, rev: 0.22, spread: 0.4, human: [3, 0.06] },
  synthPluck: { family: 'leads', about: 'short filtered saw: the workhorse of electronic arpeggios.', lo: 'C2', hi: 'C6', render: (n) => analog(n, { waves: [['saw', 0, 0.42, -5], ['saw', 0, 0.42, 6], ['pulse', 0, 0.2]], env: [0.003, 0.32, 0.12, 0.12], cut: 330, open: 3.6, fenv: [0.003, 0.22, 0.06], q: 1.4, track: 0.5, free: true }), gate: 0.6, rev: 0.2, spread: 0.3, human: [2, 0.05], fx: { chorus: 0.3 } },
  synthBrass: { family: 'leads', about: 'big analogue brass: heroic eighties sunsets.', lo: 'C2', hi: 'C6', render: (n) => analog(n, { waves: [['saw', 0, 0.42, -6], ['saw', 0, 0.42, 7], ['saw', -12, 0.16, 2]], env: [0.03, 0.5, 0.85, 0.16], cut: 420, open: 2.9, fenv: [0.055, 0.55, 0.45], q: 0.9, slope: 24, track: 0.35, vib: [5, 6, 0.4], free: true }), gate: 0.9, rev: 0.22, spread: 0.3, fx: { chorus: 0.4 } },

  // ---- eight bits
  chipSquare: { family: 'chip', about: 'square wave: the hero of 1985.', lo: 'C3', hi: 'C7', render: (n) => chip(n, 0.5, 0.8, 0.55), gate: 0.9, rev: 0.04, human: [0, 0.03] },
  chipPulse: { family: 'chip', about: '25% pulse: brighter, for leads and echoes.', lo: 'C3', hi: 'C7', render: (n) => chip(n, 0.25, 0.8, 0.5), gate: 0.9, rev: 0.04, human: [0, 0.03] },
  chipThin: { family: 'chip', about: '12.5% pulse: nasal, for arpeggios.', lo: 'C3', hi: 'C7', render: (n) => chip(n, 0.125, 0.35, 0.3), gate: 0.85, rev: 0.04, human: [0, 0.03] },
  chipTri: { family: 'chip', about: 'gritty four-bit triangle: chip basslines (C2..C4) and flutes (C5 up).', lo: 'C2', hi: 'C6', render: (n) => chip(n, 'tri', 0, 1), gate: 0.9, rev: 0.02, human: [0, 0] },

  // ---- effects: the note says how high, its length how long
  scratch: { family: 'effects', about: 'a paw on the record: every note is one push and pull, higher notes are pushed faster. Short ones (^) say wik, eighths say wicka.', lo: 'C3', hi: 'C6', render: paw, mono: true, gate: 0.95, rev: 0.05, human: [4, 0.08] },
  riser: { family: 'effects', about: 'noise that climbs to the written note and stops dead: write one bar, land on the next.', lo: 'C4', hi: 'C8', render: (n) => sweep(n, true), gate: 1, rev: 0.12, human: [0, 0] },
  downer: { family: 'effects', about: 'the opposite: noise that starts at the written note and sinks away over its length.', lo: 'C4', hi: 'C8', render: (n) => sweep(n, false), gate: 1, rev: 0.2, human: [0, 0] },
  windHowl: { family: 'effects', about: 'wind singing the written note through a gap in the window.', lo: 'C3', hi: 'C6', render: howl, gate: 1, rev: 0.25, human: [0, 0] },
  boom: { family: 'effects', about: 'a huge soft sub drop that falls to the written note: the floor disappears.', lo: 'C1', hi: 'C3', render: (n) => { const T = Math.max(1.2, n.dur), o = buf(T); osc(o, 0, o.length, { f: (t) => n.f * (1 + 2.2 * Math.exp(-t / 0.09)), a: ad(0.003, T, 0.35 + 0.6 * n.vel) }); drive(o, 1.8, 0.1); filt(o, 'hp', 22, 0.7); fades(o, 0, 0.1); return o; }, ring: true, rev: 0.1, human: [0, 0] },
  // ---- the manor and the vet (haunts.ts)
  baritone: { family: 'voices', about: 'an operatic baritone who is a cat: "mi-a-ooo" on long notes, "ma" on short ones, legato when slurred. Lord Nosfuratu.', lo: 'F2', hi: 'B4', render: sungAria, mono: true, gate: 0.97, rev: 0.34, human: [9, 0.05], fx: { body: [[2800, 8, 1.1]] } },
  drill: { family: 'effects', about: 'a dentist\'s drill down the corridor: spins up to the written note, and runs down afterwards. In tune, alas.', lo: 'C5', hi: 'C7', render: drill, mono: true, gate: 1, rev: 0.4, human: [0, 0.04] },
  thunder: { family: 'effects', about: 'thunder: the note says how near (C1 behind the hills, C4 in the chimney), its length how long it rolls.', lo: 'C1', hi: 'C4', render: thunder, ring: true, rev: 0.3, human: [0, 0.05] },
} satisfies Record<string, Instrument>;

export type InstrumentName = keyof typeof INSTRUMENTS;
/** For lookups by arbitrary strings. */
export const instrument = (name: string): Instrument | undefined => (INSTRUMENTS as Record<string, Instrument>)[name];

/**
 * Measured level corrections in dB: [before the instrument's fx, after them]. The first brings every instrument to the same working
 * level, so a drive or a wah reacts predictably; the second makes them all feel equally loud (-20 LUFS at velocity 0.75).
 */
export const LEVEL: Record<string, [number, number]> = {
  cowBells: [-2.6, -6], saucepans: [-1, -6],
  uprightBass: [0, -8.7], bowedBass: [-13.9, -6], fingerBass: [-2.4, -8], slapBass: [1.7, -6.8], synthBass: [-3.2, -6], acidBass: [-1.8, -6], subBass: [-7.5, -6], reeseBass: [-5.2, -6],
  fmBass: [-4.5, -6], tuba: [-13, -6], piano: [-7, -6], feltPiano: [-4.8, -6], tackPiano: [-7.1, -6], epiano: [-6.6, -5.5], wurli: [-6.1, -9.4], clav: [3.3, -8.5],
  harpsichord: [-0.9, -5.8], organ: [-6.6, -8.4], gospelOrgan: [-9.3, -10.2], pipeOrgan: [-7, -6], accordion: [-7.2, -6], calliope: [-5.9, -6], coldCalliope: [-4.9, -6], harmonica: [-10.5, -7.1], vibraphone: [-6.7, -4.7], marimba: [-2.3, -6],
  xylophone: [-0.6, -5.4], glockenspiel: [-5.3, -6], celesta: [-4.1, -6], musicBox: [-2.8, -6], toyPiano: [-1.6, -6], kalimba: [-3.5, -6], steelDrum: [-5.8, -6], tubularBells: [-7.2, -6],
  churchBell: [-6.9, -6], glassPad: [-5.9, -6], nylonGuitar: [-1, -8.8], steelGuitar: [-1.1, -7.1], jazzGuitar: [-1.7, -7.9], surfGuitar: [0.9, -5.8], mutedGuitar: [7.2, -5.9], funkGuitar: [4.8, -6.9],
  distGuitar: [-0.4, -15.4], ukulele: [3.6, -9.1], banjo: [5.2, -9.6], mandolin: [2.9, -7.5], harp: [-3.6, -6.8], koto: [2.4, -7.5], shamisen: [5.1, -7.5], oud: [4, -8.9],
  boneFlute: [-12, -6], scratch: [-0.5, -6],
  sitar: [-5.6, -7.1], pizzicato: [3.4, -7.6], flute: [-12.7, -6], whistle: [-12.3, -6], tinWhistle: [-13.3, -6], recorder: [-12.4, -6], ocarina: [-11.9, -6], panFlute: [-11.2, -6],
  shakuhachi: [-12.6, -6], ney: [-13.3, -6], clarinet: [-11.9, -6], sax: [-12.3, -7.4], oboe: [-12, -6], trumpet: [-13.6, -5.9], mutedTrumpet: [-11.1, -6], trombone: [-13.6, -6],
  horn: [-11.8, -6], brass: [-13, -5.4], strings: [-11.4, -4.7], spiccato: [-7.1, -4.7], tremoloStrings: [-9.2, -4.8], violin: [-14.3, -5.8], cello: [-15.1, -6], choir: [-8.9, -5.1],
  choirOoh: [-10.1, -5.3], catsune: [-11.3, -6], meow: [-9.9, -6], meowChoir: [-6.7, -6], cuica: [-14.1, -6], warmPad: [-1.6, -4], airPad: [0.2, -4.7], superSaw: [-2.9, -5.1], sawLead: [-5.9, -5.4], squareLead: [-9.3, -6],
  softLead: [-7.3, -6], theremin: [-11.8, -6], fmPluck: [-4.8, -6], synthPluck: [0.1, -5.3], synthBrass: [-3.5, -5.3], chipSquare: [-8.4, -6], chipPulse: [-7.1, -6], chipThin: [-1.8, -6],
  rail: [-4, -6], ping: [-7.7, -6], etherphone: [-12.1, -6],
  chipTri: [-6, -6], riser: [3.9, -8.7], downer: [0.6, -6], windHowl: [-0.7, -6], boom: [-4.7, -6],
  jawHarp: [-9.1, -5.9], bigBrass: [-14.6, -5.5], screamers: [-8.3, -6],
  baritone: [-11.3, -8.1], drill: [-9.4, -6], thunder: [1.1, -6],
};

/** Renders one note the way it sounds in the band, effects included, for auditions and one-off uses. Stereo. */
export function renderNote(name: string, midi: number, dur: number, vel: number, seed = 1): [Float32Array, Float32Array] {
  const I = instrument(name);
  if (!I) throw new Error(`Unknown instrument "${name}"`);
  const x = I.render({ f: midiHz(midi), midi, dur, vel, slur: false, seed }), [pre, post] = LEVEL[name] ?? [0, 0];
  const l = new Float32Array(x.length + (I.fx ? 1200 : 0));
  l.set(x); scale(l, db(pre));
  const r = l.slice();
  if (I.fx) applyFx(l, r, I.fx, [[0, l.length]], { start: 0, length: 0 });
  scale(l, db(post)); scale(r, db(post));
  return [l, r];
}
