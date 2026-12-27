// The calliope: an organ of steam whistles on a cart, built to be heard in the next town so that the circus need not pay for posters.
// Every pipe is a locomotive whistle with one note. There is no soft: pressure is all it has, and pitch, loudness and hiss all hang on it.
//
// With the fire nearly out, the same pipes run on what is left. Pitch and loudness sink together in every long note, the hiss stays, the
// valves stick, and each pipe is off by an amount of its own, always the same one: that is not a mistake, that is that pipe.
import { SR, Noise, adsr, fades, filt, harmonics, noise, osc, secs, wander } from './dsp.ts';

const TONE = harmonics(9, (k) => [0, 1, 0.2, 0.3, 0.07, 0.1, 0.03, 0.04, 0.015, 0.012][k]);
const HIGH = harmonics(3, (k) => [0, 1, 0.12, 0.08][k]); // above C7 there is nothing left but the whistle
const pipe = (midi: number, k: number): number => new Noise(Math.round(midi) * 131 + k * 7919).next();

/** `cold`: 0 = full steam, 1 = the fire is out and nobody has noticed. */
export function calliope(n: { f: number; midi: number; dur: number; vel: number; slur: boolean; seed: number }, cold = 0): Float32Array {
  const late = cold * (0.012 + 0.014 * pipe(n.midi, 1)), out = new Float32Array(secs(n.dur + 0.1 + late)), N = out.length;
  const off = 4 * pipe(n.midi, 2) + cold * 24 * pipe(n.midi, 3), gasp = wander(n.seed, 6 + 3 * cold), sag = cold * (38 + 22 * pipe(n.midi, 4));
  const env = adsr(n.slur ? 0.008 : 0.016 + 0.03 * cold, 0.12, 0.9, 0.05 + 0.03 * cold, n.dur, 0.5 + 0.4 * n.vel);
  const left = (t: number): number => Math.max(0, 1 - Math.max(0, t - 0.12) * 0.55 * cold); // the steam that is left in this pipe
  const cents = (t: number): number => off + (4 + 10 * cold) * gasp(t) - sag * Math.min(2.2, (t / 0.7) ** 1.3) - (n.slur ? 0 : 70 + 110 * cold) * Math.exp(-t / (0.014 + 0.022 * cold));
  osc(out, 0, N, { f: (t) => n.f * 2 ** (cents(Math.max(0, t - late)) / 1200), a: (t) => (t < late ? 0 : env(t - late) * left(t - late) * (1 + (0.05 + 0.16 * cold) * gasp(t + 7)) * 0.5), wave: n.f > 2000 ? HIGH : TONE });
  // steam: a hiss at the lip, and round the pitch of the pipe the part of it that nearly became a note
  const lip = new Float32Array(N), air = new Float32Array(N);
  noise(lip, 0, N, (t) => env(t) * (0.035 + 0.05 * cold) + 0.09 * Math.exp(-t / 0.012), n.seed);
  noise(air, 0, N, (t) => env(t) * (0.16 + 0.3 * cold), n.seed + 1);
  filt(lip, 'bp', 4200, 0.6); filt(air, 'bp', Math.min(7000, n.f * 2.02), 5);
  for (let i = 0; i < N; i++) out[i] += lip[i] + air[i];
  fades(out, 0.001, Math.min(0.02, N / SR / 3));
  return out;
}
