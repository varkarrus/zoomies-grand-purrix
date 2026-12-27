// Sounds for places you were told not to go: a drill at the end of the corridor, a storm over the manor, the voice of Lord Nosfuratu,
// and everything that clanks in a vet's cellar. synth.ts and drums.ts put them on the list with all the others.
import { Noise, ad, adsr, curve, drive, fades, filt, noise, osc, scale, secs, wander, type Mode } from './dsp.ts';
import { Sound, hits, metal } from './sound.ts';
import { utter } from './voice.ts';
import type { Hit, Kit } from './drums.ts';
import type { Note } from './synth.ts';

// ---------------------------------------------------------------------------------------------- the singer

/** Resonances of a big chest at each vowel, in Hz. The third and fourth stand close together: that is the ring that carries a voice over an orchestra. */
const VOWEL = { m: [260, 1050, 2350, 3000], i: [330, 1950, 2550, 3050], a: [660, 1120, 2600, 3000], o: [440, 800, 2550, 2950] };
/** `utter` was built for cats; everything here is scaled so that this throat is a wardrobe. */
const CHEST = 0.6;

/**
 * An operatic baritone who happens to be a cat: "mi-a-ooo" on long notes, "ma" on short ones, and on slurred notes no new "m". The wide
 * vibrato arrives late, as it does with great singers and with great egos. Accents begin with a growl.
 */
export function sungAria(n: Note): Float32Array {
  const d = Math.max(0.15, n.dur) + 0.09, m = n.slur ? 0.015 : Math.min(0.075, d * 0.25), long = d > 0.6, r = new Noise(n.seed).next();
  const { m: M, i: I, a: A, o: O } = VOWEL, at = (x: number): number => m + (d - m) * x;
  const mouth = [0, 1, 2, 3].map((q) => {
    // a high note is sung with a taller mouth, or the first resonance would fall below it and the voice would go thin
    const v = (x: number[]): number => (q ? x[q] : Math.max(x[0], n.f * 1.05)) / CHEST;
    if (n.slur) return curve([0, v(A)], [at(0.55), v(A)], [d, v(O)]);
    return long ? curve([0, M[q] / CHEST], [m, v(I)], [at(0.1), v(I)], [at(0.3), v(A)], [at(0.62), v(A)], [at(0.88), v(O)], [d, v(O)]) : curve([0, M[q] / CHEST], [m + 0.025, v(A)], [at(0.7), v(A)], [d, v(O)]);
  }) as [(t: number) => number, (t: number) => number, (t: number) => number, (t: number) => number];
  const wait = Math.min(0.22, d * 0.4), rate = 5.4 + 0.25 * r, growl = n.vel > 0.84 ? 0.3 : 0;
  const x = utter({
    dur: d, mouth, bright: 0.62 - 0.45 * n.vel, lift: 0.6, // pressed: without it the ring at 2800 Hz drowns in the organ
    f0: (t) => n.f * (1 - (n.slur ? 0 : 0.08) * Math.exp(-t / 0.045)) * (1 + 0.027 * Math.min(1, Math.max(0, (t - wait) / 0.3)) * Math.sin(2 * Math.PI * (rate * t + r))) * (t > d - 0.08 ? 1 - 0.05 * ((t - d + 0.08) / 0.08) ** 2 : 1),
    level: curve([0, 0], [m * 0.4, n.slur ? 0.75 : 0.35], [m, n.slur ? 0.85 : 0.5], [m + 0.05, 0.9], [at(0.45), 1], [at(0.82), 0.85], [d, 0]),
    open: curve([0, n.slur ? 0.8 : 0.04], [m, 0.6], [m + 0.05, 1], [at(0.8), 0.95], [d, 0.4]),
    breath: () => 0.035, rough: (t) => growl * Math.exp(-t / 0.1),
  }, { formant: CHEST, rasp: 0 }, n.seed);
  scale(x, 0.3 + 0.7 * n.vel);
  return x;
}

// ------------------------------------------------------------------------------------------------ the weather and the drill

/** Thunder. The note says how far away it is: C1 is behind the hills, C4 is in the chimney. */
export function thunder(n: Note): Float32Array {
  const T = Math.max(1, n.dur) + 1.4, o = new Float32Array(secs(T)), N = o.length, near = n.vel * Math.min(1, n.f / 130), roll = wander(n.seed, 5), slow = wander(n.seed + 1, 1.6);
  noise(o, 0, N, (t) => (1 - Math.exp(-t / 0.03)) * Math.exp((-3.4 * t) / T) * (0.5 + 0.35 * roll(t) + 0.3 * slow(t)), n.seed, 'brown');
  filt(o, 'lp', (t) => 160 + n.f * (2 + 9 * Math.exp(-t / 0.35)), 0.7);
  if (near > 0.3) {
    const x = new Float32Array(secs(0.5));
    noise(x, 0, x.length, hits(0.16, [0, 0.9], [0.035, 0.6], [0.09, 1], [0.21, 0.5]), n.seed + 2);
    filt(x, 'lp', 5200, 0.7); filt(x, 'hp', 260, 0.7);
    for (let i = 0; i < x.length && i < N; i++) o[i] += x[i] * near * 0.55;
  }
  drive(o, 1.6); filt(o, 'hp', 34, 0.7); fades(o, 0.002, 0.4); scale(o, 0.3 + 0.7 * n.vel);
  return o;
}

/** A small turbine with a grudge: it spins up to the written note, sags a little whenever it touches something, and runs down again. */
export function drill(n: Note): Float32Array {
  const down = 0.4, o = new Float32Array(secs(n.dur + down)), N = o.length, touch = wander(n.seed, 3), shake = wander(n.seed + 1, 38);
  const spin = (t: number): number => (n.slur ? 1 : 1 - 0.7 * Math.exp(-t / 0.055)) * (t > n.dur ? Math.exp(-(t - n.dur) * 3.2) : 1);
  const f = (t: number): number => n.f * spin(t) * (1 - 0.012 * Math.max(0, touch(t)) + 0.004 * shake(t)), e = adsr(n.slur ? 0.01 : 0.05, 0.3, 0.9, down * 0.9, n.dur, 0.3 + 0.7 * n.vel);
  osc(o, 0, N, { f, a: (t) => e(t) * 0.5, wave: 'saw', pw: 0.38 });
  osc(o, 0, N, { f: (t) => f(t) * 2.004, a: (t) => e(t) * 0.22 });
  filt(o, 'lp', (t) => Math.min(9000, n.f * (2 + 1.5 * n.vel) * spin(t) + 300), 0.9);
  const air = new Float32Array(N);
  noise(air, 0, N, (t) => e(t) * (0.35 + 0.15 * shake(t)), n.seed); filt(air, 'bp', (t) => Math.min(9000, f(t) * 3), 5);
  for (let i = 0; i < N; i++) o[i] += air[i];
  fades(o, 0.002, 0.03);
  return o;
}

// ------------------------------------------------------------------------------------------------------ the cellar

const loud = (h: Hit): number => 0.12 + 0.88 * h.vel ** 1.35;
const pipe = (h: Hit, f: number): Float32Array => {
  const s = new Sound(1.1, h.seed), g = loud(h);
  s.ring(0, [[f, 0.7, 0.8], [f * 2.76, 0.4, 0.5], [f * 5.4, 0.22, 0.25], [f * 8.9, 0.1, 0.12]], g);
  s.air(0, 0.03, { a: ad(0.0005, 0.012, 0.3 * h.vel), lp: 2400 });
  return s.out();
};

/** Everything in a vet's office that is not a vet. */
export const clinic: Kit = {
  about: 'a vet\'s office after hours: kick = the boiler, snare = steel door, hat = dripping tap, ohat = steam, rim = biro, clap = rubber glove, toms = pipes, bell = reception, cow = squeaky mouse, swish = something dragged, crash = a tray of instruments.',
  rev: 0.3, human: [7, 0.1],
  pieces: {
    kick: (h) => {
      const s = new Sound(0.8, h.seed), g = loud(h);
      s.tone(0, 0.6, { f: (t) => 46 + 60 * Math.exp(-t / 0.03), a: ad(0.003, 0.55, g) });
      s.ring(0.004, [[118, 0.24, 0.5], [171, 0.12, 0.4], [263, 0.05, 0.25]], g);
      s.air(0, 0.12, { a: ad(0.003, 0.08, 0.5 * g), lp: 420 });
      return s.out();
    },
    snare: (h) => { // far away, somebody shuts a door that ought to stay shut
      const s = new Sound(0.9, h.seed), g = loud(h);
      s.ring(0, metal(71, 18, 170, 2900, 0.55, -0.35), (0.9 * g) / Math.sqrt(18));
      s.air(0, 0.3, { a: hits(0.09, [0, 0.7 * g], [0.028, 0.45 * g]), bp: 850, q: 0.7 });
      return s.out();
    },
    hat: (h) => { // a drop bends its own note upwards when it falls into the sink
      const s = new Sound(0.12, h.seed), g = loud(h), f = 1500 * (1 + 0.12 * s.rnd());
      s.tone(0, 0.09, { f: (t) => f * (1 + 6 * t), a: ad(0.001, 0.055, 0.6 * g) });
      return s.out();
    },
    ohat: (h) => { const s = new Sound(0.8, h.seed), g = loud(h); s.air(0, 0.75, { a: curve([0, 0], [0.02, g], [0.25, 0.5 * g], [0.7, 0]), bp: 4600, q: 0.6 }); return s.out(); },
    rim: (h) => { const s = new Sound(0.12, h.seed), g = loud(h); for (const [at, k] of [[0, 1], [0.052, 0.75]]) s.ring(at, [[2900 * k, 0.5, 0.018], [4300 * k, 0.3, 0.012], [1250 * k, 0.3, 0.02]], g * k); return s.out(); },
    clap: (h) => { // stretch ... snap
      const s = new Sound(0.28, h.seed), g = loud(h);
      s.air(0, 0.07, { a: hits(0.02, [0, 1.1 * g], [0.011, 0.5 * g]), bp: 1500, q: 0.9 });
      s.ring(0, [[410, 0.5, 0.07], [930, 0.35, 0.05], [1720, 0.2, 0.03]], g, { am: (t) => 1 - 0.5 * Math.sin(2 * Math.PI * 34 * t) });
      return s.out();
    },
    tomL: (h) => pipe(h, 124), tomM: (h) => pipe(h, 185), tomH: (h) => pipe(h, 247),
    bell: (h) => { const s = new Sound(1.7, h.seed), g = loud(h); s.ring(0, [[2217, 0.4, 1.3], [2229, 0.25, 1.1], [5210, 0.18, 0.6], [8100, 0.08, 0.3]], g); s.air(0, 0.01, { a: ad(0.0003, 0.004, 0.3 * g), hp: 3000 }); return s.out(); },
    cow: (h) => { // the toy mouse on the counter: in, and out again
      const s = new Sound(0.34, h.seed), g = loud(h), k = 1 + 0.05 * s.rnd();
      const eek = (at: number, len: number, a: number, b: number, v: number): void => { s.tone(at, len, { f: (t) => k * (a + (b - a) * Math.sin((Math.PI * 0.75 * t) / len)), a: (t) => v * g * Math.sin((Math.PI * t) / len) ** 0.6, wave: 'saw', pw: 0.3, bp: 2300, q: 0.7 }); };
      eek(0, 0.12, 900, 1500, 0.7); eek(0.15, 0.13, 1250, 800, 0.4);
      return s.out();
    },
    swish: (h) => { // a giant thermometer has two sounds: this one, and the one when it catches on the carpet
      const s = new Sound(1.1, h.seed), g = loud(h), w = wander(h.seed, 34);
      s.air(0, 1.05, { a: (t) => g * Math.sin(Math.PI * Math.min(1, t / 1.05)) * (0.55 + 0.45 * w(t)), bp: 720, q: 1.1 });
      s.tone(0, 1.05, { f: (t) => 310 + 25 * w(t), a: (t) => 0.07 * g * Math.sin((Math.PI * t) / 1.05), wave: 'saw', bp: 900, q: 2 });
      return s.out();
    },
    crash: (h) => {
      const s = new Sound(1.7, h.seed), g = loud(h);
      for (let i = 0; i < 15; i++) {
        const at = i < 5 ? i * 0.016 : 0.09 + 0.75 * ((i - 5) / 10) ** 1.3 + 0.02 * s.rnd(), f = 1500 + 1500 * (1 + s.rnd()), v = i < 5 ? 0.9 : 0.75 * 0.86 ** (i - 5);
        const ping: Mode[] = [[f, 0.4 * v, 0.24], [f * 2.71, 0.25 * v, 0.14], [f * 0.41, 0.15 * v, 0.07]];
        s.ring(Math.max(0, at), ping, g);
      }
      s.ring(0, metal(72, 14, 380, 3000, 0.5), (0.5 * g) / Math.sqrt(14));
      return s.out();
    },
  },
};
