// What the cats say.
//
// A model of a cat's throat: vocal folds that produce a stack of harmonics (with a little jitter, and rougher when upset), breath
// noise, and a mouth described by four resonances that move while it opens and closes. "Meow" is literally that movement:
// closed (m), wide (e, a), rounded (ow), under a pitch that rises and then falls. Real cats sing around 400..900 Hz, their first
// two resonances wander between 400..1300 and 1100..3000 Hz, and a meow lasts between half a second and a second.
import { SR, Noise, Svf, ad, curve, db, fades, filt, peak, scale, secs, wander } from './dsp.ts';
import { loudness } from './fx.ts';
import { linesOf, lineOf, MOTOR, REST, spoken } from './pretender.ts';
import { purrLoop } from './purr.ts';
import type { CatVoice } from '../core/types.ts';

export type Mood = 'meow' | 'chirp' | 'trill' | 'hiss' | 'yowl' | 'angry' | 'happy' | 'sad' | 'purr' | 'mrrp';
export const MOODS: Mood[] = ['meow', 'chirp', 'trill', 'hiss', 'yowl', 'angry', 'happy', 'sad', 'purr', 'mrrp'];
/** How many different takes of each mood are worth keeping. */
const TAKES: Record<Mood, number> = { meow: 3, chirp: 3, trill: 2, hiss: 2, yowl: 2, angry: 2, happy: 3, sad: 2, purr: 1, mrrp: 3 };
const human = (cat: CatVoice): boolean => 'human' in cat;
export const takesFor = (cat: CatVoice, mood: Mood): number => (human(cat) ? linesOf(mood) : TAKES[mood]);
/** How loud each mood is (loudest 400 ms, LUFS): a purr is a secret, a yowl is for the whole street. */
const LOUD: Record<Mood, number> = { meow: -14, chirp: -15, trill: -16, hiss: -15, yowl: -13, angry: -13.5, happy: -14.5, sad: -15, purr: -21, mrrp: -17 };

type Path = (t: number) => number;

/** One breath's worth of cat. All paths are functions of time in seconds. */
export interface Utterance {
  dur: number;
  f0: Path; // Hz
  level: Path; // 0..1
  mouth: [Path, Path, Path, Path]; // resonances in Hz for an average cat
  open: Path; // 0 closed (hummed through the nose) .. 1 wide open
  bright?: number; // spectral tilt: 0.8 pressed and loud .. 1.6 soft
  lift?: number; // 0 = a big animal, whose mouth lets the bass out .. 0.75 = a cat
  top?: number; // Hz: nothing above this from the vocal folds. A low voice has many harmonics up there, and nobody hears them
  breath?: Path; // air in the voice, 0..1
  rough?: Path; // 0..1: every other pulse stumbles, which is what makes a voice growl
  flutter?: { rate: Path; depth: Path }; // the rolled "rrr" of a trill
  teeth?: { level: Path; hz: Path }; // hiss that is made in front of the voice and not by it: h, s, the puff of a p. Cats have no use for it
}

const WAVE_BITS = 13, WAVE = 1 << WAVE_BITS, SIN = new Float32Array(WAVE);
for (let i = 0; i < WAVE; i++) SIN[i] = Math.sin((2 * Math.PI * i) / WAVE);

/** Sings one utterance with a given throat. */
export function utter(u: Utterance, cat: { formant: number; rasp: number }, seed: number): Float32Array {
  const n = secs(u.dur), out = new Float32Array(n), B = 48, N = new Noise(seed), jitter = wander(seed + 3, 42), shimmer = wander(seed + 4, 23), sway = wander(seed + 5, 4), sharp = u.teeth && new Svf(), spit = new Noise(seed + 6);
  const amp = new Float64Array(80), phase = new Float32Array(B), formants = [new Svf(), new Svf(), new Svf()], hiss = new Svf();
  const tilt = u.bright ?? 1.15, lift = u.lift ?? 0.75, F = [0, 0, 0, 0], BW = [170, 260, 380, 520];
  let p = 0; // position in the glottal cycle, in cycles; kept whole over two cycles so that alternate pulses can differ
  for (let at = 0; at < n; at += B) {
    const m = Math.min(B, n - at), t = at / SR, rough = Math.min(1, (u.rough?.(t) ?? 0) + cat.rasp * 0.45 * u.open(t));
    const f0 = u.f0(t) * (1 + (0.006 + 0.03 * rough) * jitter(t) + 0.012 * sway(t)), open = u.open(t);
    let level = u.level(t) * (1 + (0.05 + 0.15 * rough) * shimmer(t));
    if (u.flutter) { const d = u.flutter.depth(t), x = Math.sin(Math.PI * 2 * phaseOf(u.flutter.rate, t)); level *= 1 - d * (0.5 + 0.5 * x) ** 1.4; }
    for (let k = 0; k < 4; k++) F[k] = u.mouth[k](t) * cat.formant;
    // how loud each harmonic leaves the mouth
    const count = Math.min(70, Math.floor((u.top ?? 14000) / f0));
    let energy = 1e-9;
    const target = goal;
    for (let k = 1; k <= count; k++) {
      const f = f0 * k;
      let g = k ** -tilt;
      for (let q = 0; q < 4; q++) { const a = F[q] * F[q], w = BW[q] * cat.formant; g *= a / Math.sqrt((a - f * f) ** 2 + (w * f) ** 2); }
      g *= open + (1 - open) / (1 + (f / (850 * cat.formant)) ** 2.4);
      g *= (Math.min(f, 3400) / 900) ** (lift * open); // a small mouth lets out little of the low end: this is what separates a cat from a flute
      if (f > 7000) g *= Math.max(0, 1 - (f - 7000) / 7000);
      target[k] = g; energy += g * g;
    }
    const norm = level / Math.sqrt(energy), least = Math.sqrt(energy) * 3e-4; // 70 dB below the voice nobody can tell whether a harmonic is there
    for (let j = 0; j < m; j++) { phase[j] = p; p += f0 / SR; if (p >= 2) p -= 2; }
    for (let k = 1; k <= 70; k++) {
      const goalNow = k <= count && target[k] > least ? target[k] * norm : 0;
      let g = amp[k];
      if (g === 0 && goalNow === 0) continue;
      const dg = (goalNow - g) / B;
      for (let j = 0; j < m; j++) { out[at + j] += g * SIN[((phase[j] * k * WAVE) | 0) & (WAVE - 1)]; g += dg; }
      amp[k] = goalNow;
    }
    // every second pulse weaker: a tone an octave below appears, the sign of a voice under strain
    if (rough > 0.02) for (let j = 0; j < m; j++) out[at + j] *= 1 - rough * 0.62 * (0.5 + 0.5 * SIN[((phase[j] * 0.5 * WAVE) | 0) & (WAVE - 1)]);
    // breath, shaped by the same mouth and puffing in time with the folds
    const air = (u.breath?.(t) ?? 0.03) + cat.rasp * 0.1 + rough * 0.12;
    formants[0].set(F[0], 2.2); formants[1].set(F[1], 3); formants[2].set(F[2], 3.5); hiss.set(3800 * cat.formant, 0.7);
    const g = level * air * (0.35 + 0.65 * open);
    for (let j = 0; j < m; j++) {
      const w = N.next(), puff = 0.55 + 0.45 * SIN[((phase[j] * WAVE) | 0) & (WAVE - 1)];
      out[at + j] += g * puff * (formants[0].bp(w) * 0.9 + formants[1].bp(w) * 1.1 + formants[2].bp(w) * 0.8 + hiss.hp(w) * 0.22);
    }
    if (sharp) { const h = u.teeth!.level(t); if (h > 1e-3) { sharp.set(u.teeth!.hz(t), 0.8); for (let j = 0; j < m; j++) out[at + j] += h * sharp.bp(spit.next()); } }
  }
  fades(out, 0.004, 0.012);
  return out;
}
const goal = new Float64Array(80);

/** Cycles completed after `t` seconds at a slowly changing rate. */
function phaseOf(rate: Path, t: number): number { let s = 0; const k = 6; for (let i = 0; i < k; i++) s += rate((t * (i + 0.5)) / k); return (s / k) * t; }

// ------------------------------------------------------------------------------------------------------- moods

type Shape = [number, number][]; // points over 0..1 of the utterance

/** Fills in an utterance from shapes drawn over its whole length. */
function say(o: { dur: number; base: number; f0: Shape; level: Shape; f1: Shape; f2: Shape; f3?: Shape; open: Shape; bright?: number; breath?: Shape; rough?: Shape; flutter?: { rate: Shape; depth: Shape } }): Utterance {
  const over = (s: Shape): Path => curve(...s.map(([x, v]): [number, number] => [x * o.dur, v]));
  const pitch = over(o.f0);
  return {
    dur: o.dur, f0: (t) => o.base * pitch(t), level: over(o.level), mouth: [over(o.f1), over(o.f2), over(o.f3 ?? [[0, 4300], [0.5, 4500], [1, 3900]]), () => 6300], open: over(o.open),
    bright: o.bright, breath: o.breath && over(o.breath), rough: o.rough && over(o.rough), flutter: o.flutter && { rate: over(o.flutter.rate), depth: over(o.flutter.depth) },
  };
}

/** One take of a mood in one cat's voice, at the loudness that suits the mood. The same seed always gives the same take. */
export function catVoice(cat: CatVoice, mood: Mood, seed: number): Float32Array {
  if (human(cat)) return measured(utter(spoken(lineOf(mood, seed - 1), 208 * cat.pitch), cat, seed), mood);
  const N = new Noise(seed * 7919 + mood.length * 131 + mood.charCodeAt(0));
  const v = (spread: number): number => 1 + spread * N.next(); // a little different every time
  // small throats are also quick throats
  const base = 555 * cat.pitch, slow = 1.12 - 0.16 * cat.pitch, throat = { formant: cat.formant, rasp: cat.rasp };
  const join = (parts: [number, Float32Array, number?][]): Float32Array => {
    const x = new Float32Array(Math.max(...parts.map(([t, b]) => Math.round(t * SR) + b.length)));
    for (const [t, b, g = 1] of parts) { const at = Math.round(t * SR); for (let i = 0; i < b.length; i++) x[at + i] += b[i] * g; }
    return x;
  };
  let x: Float32Array;
  switch (mood) {
    case 'meow': {
      const top = v(0.09), end = v(0.12), late = 0.03 * N.next();
      x = utter(say({
        dur: 0.72 * slow * v(0.16), base: base * v(0.05),
        f0: [[0, 0.8], [0.1, 0.93], [0.36 + late, 1.24 * top], [0.62, 1.1], [0.86, 0.8 * end], [1, 0.64 * end]],
        level: [[0, 0], [0.05, 0.28], [0.13, 0.42], [0.27, 0.92], [0.42, 1], [0.66, 0.78], [0.88, 0.32], [1, 0]],
        f1: [[0, 380], [0.11, 520], [0.24, 900], [0.42, 1280], [0.62, 1020], [0.84, 660], [1, 480]],
        f2: [[0, 1700], [0.12, 2750], [0.26, 2850], [0.46, 2050], [0.7, 1400], [1, 1050]],
        open: [[0, 0.02], [0.09, 0.12], [0.22, 0.85], [0.4, 1], [0.7, 0.85], [0.9, 0.35], [1, 0.1]],
        breath: [[0, 0.02], [0.4, 0.05], [0.8, 0.09], [1, 0.2]], bright: 0.72,
      }), throat, seed);
      break;
    }
    case 'chirp': { // the quick "mek!" of a cat who has seen something interesting
      const one = (k: number): Float32Array => utter(say({
        dur: 0.17 * slow * v(0.15), base: base * 1.12 * v(0.05) * (1 + 0.05 * k),
        f0: [[0, 0.78], [0.3, 1.05], [0.75, 1.5], [1, 1.62]], level: [[0, 0], [0.12, 0.7], [0.4, 1], [0.75, 0.7], [1, 0]],
        f1: [[0, 520], [0.35, 1000], [0.8, 1150], [1, 900]], f2: [[0, 2100], [0.4, 2650], [1, 2500]], open: [[0, 0.15], [0.3, 0.9], [0.8, 0.9], [1, 0.4]], bright: 0.78, breath: [[0, 0.1], [1, 0.05]],
      }), throat, seed + k);
      x = seed % 3 === 0 ? one(0) : seed % 3 === 1 ? join([[0, one(0)], [0.19 * slow, one(1), 0.85]]) : join([[0, one(0), 0.8], [0.15 * slow, one(1), 0.9], [0.3 * slow, one(2), 0.8]]);
      break;
    }
    case 'mrrp': // the greeting: mouth shut, tongue rolling, sliding up into a question mark
      x = utter(say({
        dur: 0.34 * slow * v(0.18), base: base * 0.92 * v(0.06),
        f0: [[0, 0.56], [0.4, 0.68], [0.75, 0.98 * v(0.1)], [1, 1.32 * v(0.1)]], level: [[0, 0], [0.08, 0.75], [0.45, 0.9], [0.8, 1], [1, 0]],
        f1: [[0, 420], [0.55, 520], [0.85, 780], [1, 640]], f2: [[0, 1300], [0.6, 1500], [1, 1900]], open: [[0, 0.06], [0.55, 0.12], [0.85, 0.55], [1, 0.3]], bright: 0.95, breath: [[0, 0.14], [1, 0.06]],
        flutter: { rate: [[0, 27 * v(0.08)], [1, 31]], depth: [[0, 0.86], [0.55, 0.8], [0.8, 0.3], [1, 0]] },
      }), throat, seed);
      break;
    case 'trill': // a longer, happier roll
      x = utter(say({
        dur: 0.62 * slow * v(0.14), base: base * 0.98 * v(0.05),
        f0: [[0, 0.62], [0.25, 0.9], [0.5, 0.82], [0.8, 1.15 * v(0.1)], [1, 1.5]], level: [[0, 0], [0.06, 0.8], [0.5, 0.85], [0.8, 1], [1, 0]],
        f1: [[0, 430], [0.5, 600], [0.85, 950], [1, 800]], f2: [[0, 1400], [0.5, 1800], [1, 2300]], open: [[0, 0.08], [0.5, 0.25], [0.85, 0.75], [1, 0.4]], bright: 0.95, breath: [[0, 0.12], [1, 0.06]],
        flutter: { rate: [[0, 25 * v(0.06)], [1, 29]], depth: [[0, 0.85], [0.6, 0.85], [0.85, 0.45], [1, 0.1]] },
      }), throat, seed);
      break;
    case 'happy': { // mrrp-mew!
      const roll = utter(say({
        dur: 0.2 * slow, base: base * 0.95 * v(0.05), f0: [[0, 0.62], [1, 0.92]], level: [[0, 0], [0.15, 0.7], [0.8, 0.8], [1, 0.1]], f1: [[0, 430], [1, 560]], f2: [[0, 1400], [1, 1900]], open: [[0, 0.08], [1, 0.2]], bright: 0.95, breath: [[0, 0.12], [1, 0.08]],
        flutter: { rate: [[0, 28], [1, 30]], depth: [[0, 0.85], [1, 0.6]] },
      }), throat, seed);
      const mew = utter(say({
        dur: 0.34 * slow * v(0.14), base: base * 1.12 * v(0.05), f0: [[0, 0.86], [0.3, 1.12], [0.65, 1.42 * v(0.07)], [1, 1.5]], level: [[0, 0], [0.12, 0.7], [0.4, 1], [0.75, 0.7], [1, 0]],
        f1: [[0, 560], [0.3, 1000], [0.65, 1100], [1, 700]], f2: [[0, 2300], [0.3, 2900], [0.7, 2500], [1, 1900]], open: [[0, 0.2], [0.25, 0.95], [0.75, 0.85], [1, 0.3]], bright: 0.75, breath: [[0, 0.05], [1, 0.1]],
      }), throat, seed + 1);
      x = join([[0, roll, 0.8], [0.185 * slow, mew]]);
      break;
    }
    case 'sad': // long, falling, with a wobble in the lower lip
      x = utter(((dur) => {
        const u = say({
          dur, base: base * 1.05 * v(0.04), f0: [[0, 0.95], [0.18, 1.16 * v(0.05)], [0.5, 0.92], [0.8, 0.66], [1, 0.52]], level: [[0, 0], [0.08, 0.35], [0.24, 1], [0.6, 0.72], [0.88, 0.36], [1, 0]],
          f1: [[0, 420], [0.2, 850], [0.4, 1000], [0.7, 720], [1, 500]], f2: [[0, 2000], [0.18, 2700], [0.45, 1950], [0.75, 1250], [1, 1000]], open: [[0, 0.05], [0.2, 0.75], [0.6, 0.7], [1, 0.15]], bright: 0.95, breath: [[0, 0.06], [0.6, 0.12], [1, 0.3]],
        });
        const f0 = u.f0; u.f0 = (t) => f0(t) * (1 + 0.03 * Math.min(1, Math.max(0, t / dur - 0.35) * 3) * Math.sin(2 * Math.PI * 4.6 * t));
        return u;
      })(1.15 * slow * v(0.1)), throat, seed);
      break;
    case 'yowl': // the midnight serenade: "raaa-ooo-waaa-ooow"
      x = utter(((dur) => {
        const u = say({
          dur, base: base * 0.95 * v(0.05), f0: [[0, 0.62], [0.15, 0.95], [0.4, 1.22 * v(0.06)], [0.6, 1.1], [0.8, 1.02], [1, 0.62]], level: [[0, 0], [0.08, 0.6], [0.3, 1], [0.75, 0.95], [0.92, 0.5], [1, 0]],
          f1: [[0, 500], [0.15, 1100], [0.32, 700], [0.52, 1250], [0.7, 720], [0.84, 1100], [1, 520]], f2: [[0, 1500], [0.15, 2200], [0.32, 1250], [0.52, 2300], [0.7, 1300], [0.84, 2000], [1, 1050]],
          open: [[0, 0.2], [0.12, 0.95], [0.9, 0.9], [1, 0.3]], bright: 0.62, breath: [[0, 0.1], [1, 0.12]], rough: [[0, 0.35], [0.2, 0.12], [0.45, 0.4 * v(0.4)], [0.75, 0.16], [1, 0.4]],
        });
        return u;
      })(1.5 * slow * v(0.12)), throat, seed);
      break;
    case 'angry': { // a growl that loses its temper
      const growl = utter(say({
        dur: 0.42 * slow, base: base * 0.235 * v(0.06), f0: [[0, 0.85], [0.6, 1.05], [1, 1.35]], level: [[0, 0], [0.2, 0.75], [0.8, 0.9], [1, 0.25]], f1: [[0, 520], [1, 760]], f2: [[0, 1350], [1, 1700]], open: [[0, 0.35], [1, 0.65]], bright: 0.75,
        breath: [[0, 0.3], [1, 0.25]], rough: [[0, 0.75], [1, 0.6]],
      }), throat, seed);
      const shout = utter(say({
        dur: 0.48 * slow * v(0.12), base: base * 1.02 * v(0.05), f0: [[0, 0.7], [0.16, 1.18], [0.45, 1.3 * v(0.05)], [0.8, 0.98], [1, 0.6]], level: [[0, 0], [0.08, 0.9], [0.4, 1], [0.8, 0.6], [1, 0]],
        f1: [[0, 700], [0.2, 1250], [0.5, 1300], [1, 650]], f2: [[0, 1800], [0.2, 2400], [0.55, 1900], [1, 1200]], open: [[0, 0.5], [0.12, 1], [0.8, 0.9], [1, 0.4]], bright: 0.6, breath: [[0, 0.2], [1, 0.2]], rough: [[0, 0.6], [0.3, 0.38], [1, 0.6]],
      }), throat, seed + 1);
      x = join([[0, growl, 0.8], [0.37 * slow, shout]]);
      break;
    }
    case 'hiss': x = hissing(cat, 0.85 * slow * v(0.15), seed); break;
    case 'purr': { // two contented breaths
      x = purrLoop(cat, 0, seed).slice(0, secs(2.1));
      fades(x, 0.12, 0.25);
      break;
    }
  }
  if (mood === 'hiss') filt(x, 'lp', 9500, 0.7);
  return measured(x, mood);
}
/** At the loudness that suits the mood. */
const measured = (x: Float32Array, mood: Mood): Float32Array => { scale(x, Math.min(db(LOUD[mood] - loudness(x).momentary), 0.7 / Math.max(1e-6, peak(x)))); return x; };

/** The loop that goes on in a cat while it stands (0) or runs (1). One of them does it with her tongue, as loud as the rest. */
export function murmur(cat: CatVoice, effort: number): Float32Array {
  if (!human(cat)) return purrLoop(cat, effort); const x = utter(spoken((effort ? MOTOR : REST)[0], 176 * cat.pitch), cat, 3);
  scale(x, Math.min(db((effort ? -10 : -15) - loudness(x).momentary), 0.9 / peak(x))); return x;
}

/** Air forced past the teeth: a spit, then a long sharp breath that loses pressure. */
function hissing(cat: CatVoice, dur: number, seed: number): Float32Array {
  const n = secs(dur), out = new Float32Array(n), N = new Noise(seed + 99), k = 0.75 + 0.25 * cat.formant, gust = wander(seed, 30);
  const low = new Svf(), mid = new Svf(), high = new Svf(), top = new Svf(), body = curve([0, 0], [0.012, 1], [0.03, 0.45], [0.09, 0.92], [dur * 0.45, 0.8], [dur * 0.8, 0.35], [dur, 0]), spit = ad(0.001, 0.05);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    if ((i & 31) === 0) { const fall = 1 - 0.18 * (t / dur); low.set(1250 * k * fall, 1.3); mid.set(2900 * k * fall, 1.5); high.set(5200 * k, 1.2); top.set(900, 0.7); }
    const w = N.next();
    out[i] = body(t) * (1 + 0.28 * gust(t)) * (low.bp(w) * 0.6 + mid.bp(w) * 1.1 + high.bp(w) * 0.6 + top.hp(w) * 0.07) + spit(t) * w * 0.5;
  }
  return out;
}

/** A cat holding a tune: "meow" sung on a note. Short notes say "mew". */
export function sungMeow(f: number, dur: number, vel: number, seed: number, slur: boolean): Float32Array {
  const d = Math.max(0.16, dur) + 0.07, size = Math.min(1.3, Math.max(0.72, (f / 560) ** 0.32)), m = slur ? 0.02 : Math.min(0.07, d * 0.2), lag = new Noise(seed).next() * 0.1;
  const at = (x: number): number => m + (d - m) * x, vib = 0.012, late = Math.min(0.35, d * 0.5), hush = 1.35 - 0.4 * vel;
  const u: Utterance = {
    dur: d, bright: hush,
    f0: (t) => f * (1 - (slur ? 0 : 0.09) * Math.exp(-t / 0.035)) * (1 + vib * Math.min(1, Math.max(0, (t - late) / 0.2)) * Math.sin(2 * Math.PI * (5.4 * t + lag))) * (t > d - 0.09 ? 1 - 0.1 * ((t - d + 0.09) / 0.09) ** 2 : 1),
    level: curve([0, 0], [m * 0.4, slur ? 0.6 : 0.3], [m, 0.5], [at(0.18), 1], [at(0.6), 0.85], [at(0.86), 0.5], [d, 0]),
    mouth: [curve([0, 400], [m, 560], [at(0.3), 1150], [at(0.55), 1050], [at(0.85), 640], [d, 480]), curve([0, 1700], [m, 2700], [at(0.2), 2800], [at(0.5), 1900], [at(0.85), 1250], [d, 1050]), () => 4300, () => 6300],
    open: curve([0, slur ? 0.4 : 0.05], [m, 0.4], [at(0.2), 1], [at(0.65), 0.9], [d, 0.2]), breath: () => 0.05,
  };
  const x = utter(u, { formant: size, rasp: 0 }, seed);
  scale(x, (0.25 + 0.75 * vel) * 0.9);
  return x;
}
