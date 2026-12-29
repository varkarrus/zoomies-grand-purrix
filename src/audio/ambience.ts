// Places: what a room sounds like when nobody is racing through it.
//
// Every place has a bed (a seamless stereo loop, quiet enough to sit under the music), a handful of events that happen now and then
// somewhere around you, and a reverb for everything that makes a noise in it. All of it is rendered in a worker.
// Whatever has a pitch is a D or an A, the home key of the game, and stays far in the background.
import { SR, Noise, WAVES, ad, curve, db, fades, filt, peak, sat, scale, sin1, xpts } from './dsp.ts';
import { impulse, loudness, type SpaceSpec } from './fx.ts';
import { renderHit } from './drums.ts';
import { Loop, Sound, metal, type Around } from './sound.ts';
import { renderNote } from './synth.ts';
import { catVoice, utter } from './voice.ts';
import { renderSfx, type SfxName } from './sfx.ts';
import type { TrackInfo } from '../core/types.ts';

export type Place = TrackInfo['ambience'] | 'menu' | 'dawn';
export interface Happening {
  every: [min: number, max: number]; // seconds between two of them
  over: number; // how far it stands out from the bed, dB
  wet: number; // 0..1 how much of it is echo: how far away it is
  takes: number;
  wide?: number; // how far to the side it may be, 0..1 (default 0.9)
  make: (take: number) => Float32Array;
}
export interface Ambience {
  loud: number; // loudness of the bed, LUFS
  swell?: number; // dB that everything here gains in the course of a race: half of it little by little, the rest when the last lap begins
  space: SpaceSpec;
  wet: number; // reverb on the game's own sounds
  bed: () => Loop;
  events: Record<string, Happening>;
}

// --------------------------------------------------------------------------------------------------- vocabulary

const breathe = (cycles: number, depth: number, phase = 0): ((p: number) => number) => (p) => 1 + depth * sin1(p * cycles + phase + 1);
/** Gusts: a few slow waves that do not line up. */
const gusts = (amount: number, a = 2, b = 3, c = 7): ((p: number) => number) => (p) => Math.max(0, 1 + amount * (0.55 * sin1(p * a + 1) + 0.35 * sin1(p * b + 1.37) + 0.2 * sin1(p * c + 1.71)));
const mul = (k: number, f: (p: number) => number): Around => (p) => k * f(p);
/** Turns a sound effect into something far away. */
const distant = (name: SfxName, take: number, lp: number): Float32Array => { const c = renderSfx(name, take), x = c instanceof Float32Array ? c : c[0].map((v, i) => (v + c[1][i]) * 0.5); filt(x, 'lp', lp, 0.6); return x; };
const drip = (seed: number, f = 1): Float32Array => { const s = new Sound(0.3, seed), p = f * (1 + 0.25 * s.rnd()); s.tone(0, 0.14, { f: xpts([0, 900 * p], [0.03, 720 * p], [0.12, 1500 * p]), a: ad(0.002, 0.11, 0.8) }); s.air(0, 0.02, { a: ad(0.0006, 0.012, 0.3), bp: 3200 }); return s.out(); };
const tick = (high: boolean, seed: number): Float32Array => { const s = new Sound(0.12, seed), f = high ? 1 : 0.8; s.ring(0, [[1750 * f, 0.5, 0.022], [2900 * f, 0.35, 0.014], [620 * f, 0.4, 0.035]]); return s.out(); };
const note = (inst: string, midi: number, dur: number, vel: number): Float32Array => { const [l, r] = renderNote(inst, midi, dur, vel, midi); return l.map((v, i) => (v + r[i]) * 0.5); };

/** Songbirds. Every take is another bird with a phrase of its own: whistles, slides and trills between two and six kHz. */
function bird(take: number, muffled = 20000): Float32Array {
  const s = new Sound(1.7, 40 + take), N = new Noise(400 + take * 13), base = [3100, 4200, 2500, 3600, 4900][take % 5], phrase = 3 + (take % 4);
  let t = 0.02;
  for (let i = 0; i < phrase && t < 1.4; i++) {
    const len = 0.05 + 0.09 * Math.abs(N.next()), f = base * (1 + 0.22 * N.next()), to = f * (1 + 0.28 * N.next()), kind = (take + i) % 3, a = 0.5 + 0.3 * N.next();
    if (kind === 0) for (let k = 0; k < 5; k++) { s.tone(t, 0.032, { f: xpts([0, f * 1.15], [0.03, f * 0.9]), a: curve([0, 0], [0.008, a], [0.031, 0]) }); t += 0.042; }
    else { s.tone(t, len, { f: xpts([0, f], [len, to]), a: curve([0, 0], [len * 0.3, a], [len, 0]) }); s.tone(t, len, { f: xpts([0, f * 2], [len, to * 2]), a: curve([0, 0], [len * 0.3, a * 0.08], [len, 0]) }); t += len; }
    t += 0.05 + 0.08 * Math.abs(N.next());
  }
  if (muffled < 15000) s.all({ lp: muffled });
  return s.out();
}
/** Herring gulls: laughing cries that crack upwards and sag. */
function gull(take: number): Float32Array {
  const n = [3, 5, 2, 4][take % 4], s = new Sound(0.6 + n * 0.36, 60 + take);
  for (let i = 0; i < n; i++) {
    const d = i === 0 ? 0.5 : 0.24 + 0.05 * s.rnd(), p = (1 + 0.08 * s.rnd()) * (take % 2 ? 0.92 : 1), x = utter({ dur: d, f0: xpts([0, 620 * p], [d * 0.16, 1180 * p], [d * 0.5, 1050 * p], [d, 720 * p]), level: curve([0, 0], [0.03, 1], [d * 0.6, 0.8], [d, 0]), mouth: [curve([0, 900], [d * 0.3, 1700], [d, 1100]), () => 2700, () => 4300, () => 6200], open: curve([0, 0.3], [0.05, 1], [d, 0.5]), bright: 0.4, breath: () => 0.12, rough: () => 0.3 }, { formant: 1, rasp: 0.3 }, take * 9 + i);
    s.add(i === 0 ? 0 : 0.52 + (i - 1) * 0.3, x, 0.9 - 0.1 * i);
  }
  return s.out();
}
/** A room full of people having a nice time, without a single word in it. */
function murmur(L: Loop, voices: number, level: number, seed: number): void {
  const N = new Noise(seed), T = L.n / SR;
  for (let v = 0; v < voices; v++) {
    const f = v % 2 ? 105 + 30 * N.next() : 190 + 45 * N.next(), pan = N.next() * 0.8;
    for (let t = Math.abs(N.next()); t < T;) {
      const d = 0.16 + 0.12 * Math.abs(N.next()), hz = f * (1 + 0.16 * N.next()), f1 = 430 + 260 * N.next(), f2 = 1300 + 600 * N.next();
      L.add(t, utter({ dur: d, f0: () => hz, level: curve([0, 0], [d * 0.3, 1], [d, 0]), mouth: [() => f1, () => f2, () => 2600, () => 3700], open: () => 0.8, bright: 1.3, lift: 0 }, { formant: 1, rasp: 0 }, v * 50 + Math.round(t * 10)), level * (0.6 + 0.4 * N.next()), pan);
      t += d * 0.95 + (N.next() > 0.5 ? 0.9 * Math.abs(N.next()) : 0.02); // words, and pauses to listen
    }
  }
}
const drops = (L: Loop, count: number, seed: number, lo: number, hi: number, level: number, len = 0.012): void => {
  const N = new Noise(seed), T = L.n / SR;
  for (let i = 0; i < count; i++) { const s = new Sound(len * 3, seed + i), f = lo * (hi / lo) ** Math.abs(N.next()); s.air(0, len * 2, { a: ad(0.0006, len, 1), bp: f, q: 2.4 }); s.ring(0, [[f * 0.8, 0.12, len * 2]]); L.add(((i + N.next()) / count) * T, s.b, level * (0.3 + 0.7 * Math.abs(N.next())), N.next()); }
};

// ------------------------------------------------------------------------------------------------------- places

/** The street of Raining Cats. It begins as drizzle; what the laps add is `swell`. */
const noir: Ambience = {
  loud: -41, swell: 8, wet: 0.16, space: { t60: 1.2, damp: 3700, size: 1.1, predelay: 0.016, early: 0.8 },
  bed: () => {
    const L = new Loop(13, 27), N = new Noise(350); L.noise({ a: mul(0.26, gusts(0.18)), bp: 2700, q: 0.3, lp: 8000 }); L.noise({ a: mul(0.42, gusts(0.25, 1, 2, 5)), bp: 750, q: 0.4 }); L.noise({ a: 0.4, lp: 170 });
    for (let i = 0; i < 300; i++) { const s = new Sound(0.09, 3500 + (i % 30)), f = 900 + 53 * (i % 30); s.ring(0, [[f, 0.5, 0.05], [f * 2.31, 0.3, 0.03], [f * 3.9, 0.14, 0.015]]); L.add(((i + N.next()) / 300) * 13, s.b, 0.34 * Math.abs(N.next()) ** 1.5, i % 3 ? 0.55 + 0.35 * N.next() : -0.7); } // tin roofs, right and left
    for (let i = 0; i < 110; i++) { const s = new Sound(0.12, 3540 + i), f = 340 * 2.4 ** Math.abs(N.next()); s.tone(0, 0.1, { f: (t) => f * (1 + 6 * t), a: ad(0.004, 0.05, 1) }); L.add(((i + N.next()) / 110) * 13, s.b, 0.2 * Math.abs(N.next()), -0.35 + 0.15 * N.next()); } // the gutter
    return L;
  },
  events: {
    spout: { every: [2, 6], over: 0, wet: 0.45, takes: 3, make: (k) => { const s = new Sound(1, 353 + k); for (let i = 0; i < 6; i++) { const f = 300 * (1 + 0.6 * Math.abs(s.rnd())); s.tone(i * 0.1 + 0.04 * Math.abs(s.rnd()), 0.11, { f: (t) => f * (1 + 7 * t), a: ad(0.003, 0.07, 0.6) }); } return s.out(); } },
    tin: { every: [4, 12], over: 1, wet: 0.35, takes: 3, make: (k) => { const s = new Sound(1.1, 357 + k), f = 780 + 130 * k; for (const [t, g] of [[0, 1], [0.21, 0.5], [0.34, 0.3]] as const) s.ring(t, [[f, 0.5, 0.18], [f * 2.4, 0.3, 0.1], [f * 4.1, 0.14, 0.05]], g); return s.out(); } }, // one fat drop on a dustbin
    taxi: { every: [9, 24], over: 0, wet: 0.4, takes: 2, make: (k) => { const s = new Sound(3.8, 361 + k); s.air(0, 3.7, { a: curve([0, 0], [1.6, 0.7], [3.65, 0]), bp: xpts([0, 700], [1.6, 1500], [3.7, 600]), q: 0.5 }); s.tone(0, 3.7, { f: (t) => 68 * (1 - 0.07 * Math.tanh((t - 1.6) * 2)), a: curve([0, 0], [1.6, 0.3], [3.65, 0]), wave: 'warm', lp: 420 }); return s.out(); } },
    horn: { every: [16, 42], over: -2, wet: 0.7, takes: 2, make: (k) => distant('carHorn', k, 900) },
    ship: { every: [40, 90], over: 1, wet: 0.8, takes: 1, make: () => { const s = new Sound(3.2, 365); for (const [f, a] of [[110, 0.5], [146.8, 0.35]] as const) s.tone(0, 3, { f, a: curve([0, 0], [0.3, a], [2.3, a * 0.9], [2.95, 0]), wave: 'warm', lp: 520 }); return s.out(); } },
    thunder: { every: [30, 75], over: 2, wet: 0.5, takes: 2, make: (k) => distant('thunder', k, 400) },
  },
};

export const AMBIENCES: Record<Place, Ambience> = {
  // Early morning, nobody up yet except you.
  menu: {
    loud: -43, wet: 0.1, space: { t60: 0.5, damp: 4200, size: 0.6, predelay: 0.006, early: 0.5 },
    bed: () => { const L = new Loop(12, 1); for (const [f, a] of [[50, 0.3], [100, 0.5], [150, 0.13], [200, 0.16], [300, 0.05]]) L.tone(f, mul(a, breathe(3, 0.12, f / 170)), { pan: 0.35 }); L.noise({ a: mul(0.5, breathe(2, 0.15)), lp: 260 }); L.noise({ a: 0.02, bp: 1800, q: 0.4 }); for (let i = 0; i < 12; i++) L.add(i + 0.2, tick(i % 2 === 0, i % 2), 0.28, -0.45); return L; },
    events: {
      bird: { every: [2.5, 8], over: 9, wet: 0.4, takes: 5, make: (k) => bird(k, 3600) },
      drip: { every: [9, 25], over: 3, wet: 0.3, takes: 2, make: (k) => drip(k + 1) },
      snore: { every: [16, 40], over: 2, wet: 0.2, takes: 1, make: () => { const s = new Sound(1.6, 5); s.air(0, 1.5, { a: curve([0, 0], [0.5, 0.6], [0.8, 0.15], [1.45, 0]), bp: xpts([0, 380], [0.6, 620], [1.4, 420]), q: 1.6, am: (t) => 0.6 + 0.4 * sin1(27 * t) }); return s.out(); } },
    },
  },
  // The same room with twenty cats asleep in it (game/ending.ts): next to nothing, so that what there is comes from the scene itself, on its cue.
  dawn: {
    loud: -52, wet: 0.17, space: { t60: 0.6, damp: 4400, size: 0.6, predelay: 0.006, early: 0.55 },
    bed: () => { const L = new Loop(12, 3); for (const [f, a] of [[50, 0.25], [100, 0.35], [150, 0.1], [200, 0.1]]) L.tone(f, mul(a, breathe(3, 0.12, f / 170)), { pan: 0.35 }); L.noise({ a: mul(0.5, breathe(2, 0.2)), lp: 300 }); L.noise({ a: mul(0.05, breathe(4, 0.7)), bp: 700, q: 0.5 }); return L; },
    events: {},
  },
  kitchen: {
    loud: -38, wet: 0.13, space: { t60: 0.55, damp: 6500, size: 0.55, predelay: 0.004, early: 0.8 },
    bed: () => { const L = new Loop(10, 2); for (const [f, a] of [[50, 0.32], [100, 0.6], [150, 0.15], [200, 0.2], [250, 0.05], [400, 0.04]]) L.tone(f, mul(a, breathe(4, 0.1, f / 130)), { pan: 0.4 }); L.noise({ a: 0.35, lp: 320 }); L.noise({ a: mul(0.05, breathe(3, 0.4)), bp: 5200, q: 0.8, wide: 0.3, pan: -0.5 }); drops(L, 90, 21, 2500, 7000, 0.05); for (let i = 0; i < 10; i++) L.add(i + 0.3, tick(i % 2 === 0, i % 2), 0.16, 0.7); return L; },
    events: {
      bird: { every: [5, 14], over: 3, wet: 0.3, takes: 4, make: (k) => bird(k + 1, 3200) },
      drip: { every: [3, 9], over: 3, wet: 0.45, takes: 4, make: (k) => drip(k + 3, 1.1) },
      clink: { every: [6, 17], over: 2, wet: 0.4, takes: 3, make: (k) => { const s = new Sound(0.7, 11 + k), f = 2300 * (1 + 0.2 * s.rnd()); for (const t of [0, 0.09 + 0.03 * k]) s.ring(t, [[f, 0.4, 0.3], [f * 1.63, 0.3, 0.22], [f * 2.7, 0.14, 0.12]], t ? 0.5 : 1); return s.out(); } },
      fridge: { every: [22, 50], over: 1, wet: 0.2, takes: 1, make: () => { const s = new Sound(0.9, 14); for (let i = 0; i < 6; i++) s.ring(i * 0.07, [[84, 0.6 - 0.09 * i, 0.12], [190, 0.3 - 0.04 * i, 0.07], [420, 0.08, 0.04]]); return s.out(); } },
    },
  },
  garden: {
    loud: -37, wet: 0.05, space: { t60: 0.6, damp: 3200, size: 1.4, predelay: 0.03, early: 0.25 },
    bed: () => { const L = new Loop(14, 3), g = gusts(0.6); L.noise({ a: (p) => 0.5 * g(p) ** 1.5, bp: (p) => 2600 + 700 * sin1(p * 2 + 1), q: 0.45, lp: 6500 }); L.noise({ a: mul(0.6, gusts(0.4, 1, 3, 5)), lp: 340 }); L.noise({ a: mul(0.02, breathe(40, 0.9)), bp: 4700, q: 9, wide: 0.6 }); return L; },
    events: {
      bird: { every: [0.8, 3.5], over: 6, wet: 0.25, takes: 5, make: (k) => bird(k, 11000) },
      bee: { every: [7, 18], over: 2, wet: 0.05, takes: 2, make: (k) => { const s = new Sound(2.6, 31 + k); s.tone(0, 2.5, { f: (t) => (205 + 14 * k) * (1 + 0.05 * sin1(1.7 * t) + 0.02 * sin1(7 * t)) * (1 - 0.02 * t), a: curve([0, 0], [1.2, 0.6], [2.45, 0]), wave: 'saw', bp: 720, q: 0.9 }); return s.out(); } },
      woodpecker: { every: [18, 45], over: 0, wet: 0.6, takes: 1, make: () => { const s = new Sound(1, 33); for (let i = 0; i < 12; i++) s.ring(i * 0.052, [[820, 0.6 * (1 - i * 0.05), 0.03], [1500, 0.3, 0.02]]); return s.out(); } },
      dog: { every: [25, 60], over: -1, wet: 0.7, takes: 2, make: (k) => distant('dogBark', k, 1100) },
    },
  },
  town: {
    loud: -37, wet: 0.14, space: { t60: 1.1, damp: 4200, size: 1.3, predelay: 0.022, early: 0.7 },
    bed: () => { const L = new Loop(13, 4); L.noise({ a: mul(0.6, gusts(0.35)), lp: 300 }); L.noise({ a: mul(0.06, gusts(0.5, 1, 4, 6)), bp: 1900, q: 0.5 }); murmur(L, 7, 0.075, 41); L.all('lp', 2600); return L; },
    events: {
      swifts: { every: [3, 10], over: 5, wet: 0.35, takes: 3, make: (k) => { const s = new Sound(1.3, 42 + k); for (let i = 0; i < 4; i++) { const t = i * 0.15 + 0.03 * s.rnd(), f = 5200 * (1 + 0.1 * s.rnd()); s.tone(t, 0.42, { f: (x) => f * (1 - 0.12 * x) * (1 + 0.03 * sin1(38 * x)), a: curve([0, 0], [0.1, 0.3], [0.4, 0]) }); } return s.out(); } },
      pigeon: { every: [6, 16], over: 3, wet: 0.2, takes: 2, make: (k) => { const s = new Sound(1.7, 45 + k); [[0, 0.22, 1], [0.32, 0.6, 1.12], [1.05, 0.4, 0.95]].forEach(([t, d, p]) => s.tone(t, d, { f: (x) => (430 + 20 * k) * p * (1 + 0.05 * sin1(24 * x)), a: curve([0, 0], [d * 0.3, 0.6], [d, 0]), am: (x) => 0.7 + 0.3 * sin1(24 * x) })); return s.out(); } },
      flap: { every: [5, 14], over: 0, wet: 0.15, takes: 2, make: (k) => { const s = new Sound(0.9, 47 + k); for (let i = 0; i < 4; i++) s.air(i * 0.14 + 0.03 * s.rnd(), 0.12, { a: ad(0.012, 0.09, 0.6 - 0.1 * i), bp: 600 + 150 * i, q: 0.6, lp: 2500 }); return s.out(); } },
      bells: { every: [28, 60], over: 3, wet: 0.7, takes: 1, make: () => { const s = new Sound(7, 49), x = distant('bell', 0, 1500); for (const t of [0, 1.3, 2.6]) s.add(t, x, 0.7); return s.out(); } },
      scooter: { every: [22, 55], over: 1, wet: 0.35, takes: 1, make: () => { const s = new Sound(4.6, 50); s.tone(0, 4.5, { f: (t) => 92 * (1 + 0.45 * Math.min(1, t / 1.5) - (t > 1.6 && t < 1.9 ? 0.18 : 0) + 0.12 * sin1(0.3 * t)), a: curve([0, 0], [2.2, 0.7], [4.4, 0]), wave: 'saw', bp: 520, q: 0.7, am: (t) => 0.8 + 0.2 * sin1(23 * t) }); return s.out(); } },
    },
  },
  harbor: {
    loud: -36, wet: 0.1, space: { t60: 0.9, damp: 3600, size: 1.6, predelay: 0.035, early: 0.45 },
    bed: () => { const L = new Loop(14, 5); const lap = (c: number, ph: number) => (p: number): number => Math.max(0, sin1(p * c + ph + 1)) ** 2.2; L.noise({ a: (p) => 0.18 + 0.5 * lap(5, 0)(p) + 0.35 * lap(3, 0.4)(p), bp: (p) => 750 + 500 * lap(5, 0)(p), q: 0.5, lp: 4200 }); L.noise({ a: mul(0.55, gusts(0.35)), lp: 260 }); L.noise({ a: (p) => 0.05 + 0.1 * lap(4, 0.7)(p), hp: 2600, lp: 7000 }); const N = new Noise(55); for (let i = 0; i < 26; i++) { const s = new Sound(0.12, 500 + i), f = 520 * (1 + 0.7 * Math.abs(N.next())); s.tone(0, 0.09, { f: (t) => f * (1 + 6 * t), a: ad(0.005, 0.06, 0.6) }); L.add(((i + N.next()) / 26) * 14, s.b, 0.16, N.next()); } return L; },
    events: {
      gull: { every: [2.5, 9], over: 6, wet: 0.45, takes: 4, make: gull },
      rope: { every: [4, 12], over: 1, wet: 0.2, takes: 3, make: (k) => distant('creak', k, 2600) },
      buoy: { every: [7, 18], over: 2, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(2.4, 56 + k); for (const [t, g] of [[0, 1], [0.7 + 0.1 * k, 0.6]]) s.ring(t, [[587 * (1 + 0.003 * k), 0.6, 1.6], [1410, 0.35, 0.9], [2290, 0.2, 0.5]], g); return s.out(); } },
      mast: { every: [2, 6], over: 0, wet: 0.2, takes: 3, make: (k) => { const s = new Sound(1, 58 + k); for (let i = 0; i < 3 + k; i++) s.ring(i * (0.13 + 0.02 * k) + 0.02 * s.rnd(), [[2650, 0.5, 0.2], [4120, 0.3, 0.13], [6900, 0.1, 0.06]], 1 - 0.18 * i); return s.out(); } },
      horn: { every: [35, 80], over: 3, wet: 0.7, takes: 1, make: () => { const s = new Sound(3.6, 59); for (const [f, a] of [[73.4, 0.5], [110, 0.4], [146.8, 0.2]]) s.tone(0, 3.4, { f, a: curve([0, 0], [0.35, a], [2.6, a * 0.9], [3.35, 0]), wave: 'warm', lp: 700 }); return s.out(); } },
    },
  },
  // Rain on everything, and a sign that has been about to break for years.
  alley: {
    loud: -33, wet: 0.17, space: { t60: 1.3, damp: 5200, size: 0.9, predelay: 0.012, early: 0.85 },
    bed: () => { const L = new Loop(11, 6); L.noise({ a: mul(0.3, gusts(0.18)), bp: 3300, q: 0.3, lp: 9000 }); L.noise({ a: mul(0.45, gusts(0.25, 1, 2, 5)), bp: 900, q: 0.4 }); L.noise({ a: 0.5, lp: 170 }); drops(L, 420, 61, 1600, 6500, 0.4, 0.007); drops(L, 70, 62, 420, 1100, 0.5, 0.02); const buzz = (p: number): number => 0.05 * (sin1(p * 31) > 0.93 || sin1(p * 7 + 0.2) > 0.985 ? 0.2 : 1); L.tone(100, buzz, { wave: WAVES.saw, pan: -0.6 }); L.tone(200, (p) => buzz(p) * 0.8, { wave: WAVES.square, pan: -0.6 }); return L; },
    events: {
      drain: { every: [2, 7], over: 0, wet: 0.5, takes: 3, make: (k) => { const s = new Sound(0.9, 63 + k); for (let i = 0; i < 4; i++) { const f = 380 * (1 + 0.5 * Math.abs(s.rnd())); s.tone(i * 0.11 + 0.05 * Math.abs(s.rnd()), 0.1, { f: (t) => f * (1 + 8 * t), a: ad(0.003, 0.07, 0.6) }); } return s.out(); } },
      steam: { every: [9, 22], over: 0, wet: 0.4, takes: 2, make: (k) => distant('steam', k, 5000) },
      yowl: { every: [25, 60], over: 0, wet: 0.8, takes: 2, make: (k) => { const x = catVoice({ pitch: 0.85 + 0.2 * k, formant: 0.95, rasp: 0.4 }, 'yowl', k + 5); filt(x, 'lp', 1700, 0.6); return x; } },
      traffic: { every: [10, 25], over: 0, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(4.2, 66 + k); s.air(0, 4, { a: curve([0, 0], [1.9, 0.7], [4, 0]), bp: xpts([0, 420], [1.9, 700], [4, 330]), q: 0.6 }); return s.out(); } },
      thunder: { every: [40, 90], over: 3, wet: 0.5, takes: 2, make: (k) => distant('thunder', k, 420) },
    },
  },
  library: {
    loud: -42, wet: 0.2, space: { t60: 1.5, damp: 2900, size: 1.3, predelay: 0.02, early: 0.4 },
    bed: () => { const L = new Loop(12, 7); L.noise({ a: mul(0.6, breathe(2, 0.15)), lp: 230 }); L.noise({ a: mul(0.05, breathe(3, 0.3)), bp: 1100, q: 0.4 }); for (let i = 0; i < 12; i++) { const s = new Sound(0.5, 70 + (i % 2)); s.ring(0, [[i % 2 ? 310 : 370, 0.7, 0.13], [i % 2 ? 980 : 1160, 0.45, 0.05], [2300, 0.2, 0.02], [118, 0.4, 0.2]]); L.add(i + 0.4, s.b, 0.5, -0.35); } return L; },
    events: {
      page: { every: [4, 12], over: 4, wet: 0.35, takes: 3, make: (k) => distant('pageTurn', k, 5000) },
      hush: { every: [18, 45], over: 5, wet: 0.45, takes: 2, make: (k) => { const s = new Sound(0.9, 75 + k); s.air(0, 0.8, { a: curve([0, 0], [0.12, 0.7], [0.5, 0.6], [0.78, 0]), bp: 2700 + 300 * k, q: 1.1, lp: 7000 }); return s.out(); } },
      board: { every: [9, 25], over: 2, wet: 0.4, takes: 3, make: (k) => distant('creak', k, 1500) },
      chime: { every: [35, 80], over: 5, wet: 0.7, takes: 1, make: () => { const s = new Sound(6, 78); for (const [t, m] of [[0, 57], [0.9, 62], [1.8, 57]]) s.add(t, note('tubularBells', m, 2, 0.7), 0.8); s.all({ lp: 1800 }); return s.out(); } },
    },
  },
  subway: {
    loud: -35, wet: 0.26, space: { t60: 2.6, damp: 5400, size: 1.5, predelay: 0.02, early: 0.6 },
    bed: () => { const L = new Loop(12, 8); L.noise({ a: mul(1.6, gusts(0.45, 1, 2, 5)), lp: 95, q: 0.9 }); L.noise({ a: mul(0.3, gusts(0.25)), bp: 420, q: 0.5 }); for (const [f, a] of [[60, 0.2], [120, 0.3], [180, 0.12], [240, 0.09], [367, 0.04]]) L.tone(f, mul(a, breathe(5, 0.12, f / 90)), { pan: f % 7 ? 0.3 : -0.3 }); L.noise({ a: 0.03, bp: 5200, q: 0.5 }); return L; },
    events: {
      squeal: { every: [9, 24], over: 1, wet: 0.8, takes: 2, make: (k) => { const s = new Sound(2.4, 81 + k); for (const f of [2100, 2650, 3320]) s.tone(0, 2.2, { f: (t) => f * (1 + 0.02 * sin1((3 + k) * t) - 0.05 * t), a: curve([0, 0], [0.8, 0.25], [1.4, 0.12], [2.1, 0]) }); s.all({ lp: 3600 }); return s.out(); } },
      chime: { every: [18, 45], over: 4, wet: 0.7, takes: 1, make: () => { const s = new Sound(3, 83); for (const [t, m, d] of [[0, 79, 0.6], [0.45, 76, 0.6], [0.9, 72, 1.2]]) s.add(t, note('vibraphone', m, d, 0.7), 0.8); s.all({ lp: 2600, hp: 300 }); return s.out(); } },
      train: { every: [25, 60], over: 5, wet: 0.6, takes: 1, make: () => distant('train', 0, 350) },
      drip: { every: [2, 8], over: -2, wet: 0.7, takes: 3, make: (k) => drip(k + 20, 0.9) },
    },
  },
  heights: {
    loud: -33, wet: 0.05, space: { t60: 0.8, damp: 2600, size: 1.8, predelay: 0.05, early: 0.15 },
    bed: () => { const L = new Loop(15, 9), g = gusts(0.75); L.noise({ a: (p) => 0.75 * g(p) ** 1.6, bp: (p) => 330 + 260 * g(p), q: 0.7 }); L.noise({ a: (p) => 0.4 * g(p) ** 2.4, bp: (p) => 620 * (0.8 + 0.35 * g(p)), q: 9, wide: 0.5 }); L.noise({ a: mul(0.8, gusts(0.3, 1, 3, 4)), lp: 150 }); L.noise({ a: (p) => 0.07 * g(p) ** 2, hp: 2600, lp: 7500 }); return L; },
    events: {
      clank: { every: [5, 14], over: 0, wet: 0.5, takes: 3, make: (k) => { const s = new Sound(1.6, 91 + k); s.ring(0, metal(900 + k, 9, 240, 2600, 1, -0.5), 0.3); if (k) s.ring(0.21, metal(900 + k, 9, 240, 2600, 0.6, -0.6), 0.16); return s.out(); } },
      cable: { every: [4, 11], over: -1, wet: 0.2, takes: 2, make: (k) => { const s = new Sound(1.6, 94 + k); s.air(0, 1.5, { a: curve([0, 0], [0.7, 0.5], [1.45, 0]), bp: xpts([0, 780], [0.7, 1080 + 80 * k], [1.45, 820]), q: 16 }); return s.out(); } },
      horns: { every: [14, 35], over: -4, wet: 0.7, takes: 2, make: (k) => { const s = new Sound(0.9, 96 + k); for (const f of [370, 466]) s.tone(0, k ? 0.18 : 0.6, { f, a: curve([0, 0], [0.03, 0.4], [k ? 0.15 : 0.5, 0.35], [k ? 0.17 : 0.58, 0]), wave: 'warm', lp: 900 }); return s.out(); } },
      crane: { every: [18, 45], over: -2, wet: 0.5, takes: 1, make: () => { const s = new Sound(2.6, 98); for (const f of [310, 415, 620]) s.tone(0, 2.4, { f: (t) => f * (1 + 0.05 * sin1(0.4 * t) + 0.006 * sin1(9 * t)), a: curve([0, 0], [0.6, 0.2], [1.8, 0.15], [2.35, 0]), wave: 'warm', bp: 900, q: 0.8 }); return s.out(); } },
    },
  },
  dojo: {
    loud: -38, wet: 0.1, space: { t60: 0.9, damp: 3400, size: 1.1, predelay: 0.018, early: 0.5 },
    bed: () => {
      const L = new Loop(12, 10); L.noise({ a: mul(0.45, gusts(0.4)), lp: 280 }); L.noise({ a: mul(0.05, gusts(0.5, 1, 3, 5)), bp: 2200, q: 0.5 });
      // three crickets, each with its own pitch and patience
      ([[4350, 1.5, 3, -0.7, 0.13], [4780, 1.2, 4, 0.5, 0.1], [3900, 2, 5, 0.9, 0.07]] as const).forEach(([f, gap, pulses, pan, a], c) => { for (let t = c * 0.4; t < 12 - 0.01; t += gap) { const s = new Sound(0.4, 100 + c); for (let i = 0; i < pulses; i++) s.tone(i * 0.052, 0.036, { f, a: curve([0, 0], [0.01, 1], [0.035, 0]) }); L.add(t, s.b, a, pan); } });
      return L;
    },
    events: {
      windchime: { every: [4, 12], over: 4, wet: 0.45, takes: 4, make: (k) => { const s = new Sound(2.8, 105 + k), scale = [81, 86, 88, 93, 98]; for (let i = 0; i < 3 + (k % 3); i++) { const m = scale[(k * 2 + i * 3) % 5], f = 440 * 2 ** ((m - 69) / 12); s.ring(i * 0.17 + 0.09 * Math.abs(s.rnd()), [[f, 0.5, 1.7], [f * 2.76, 0.25, 0.8], [f * 5.4, 0.08, 0.3]], 1 - 0.15 * i); } return s.out(); } },
      bamboo: { every: [11, 20], over: 3, wet: 0.5, takes: 1, make: () => { const s = new Sound(0.8, 110); s.air(0, 0.3, { a: curve([0, 0], [0.15, 0.1], [0.28, 0]), bp: 1500 }); s.ring(0.32, [[430, 0.9, 0.1], [910, 0.4, 0.06], [1620, 0.15, 0.03]]); s.ring(0.42, [[430, 0.2, 0.07]]); return s.out(); } },
      owl: { every: [14, 36], over: 3, wet: 0.6, takes: 2, make: (k) => { const s = new Sound(1.8, 112 + k); [[0, 0.22], [0.42, 0.16], [0.62, 0.7]].forEach(([t, d]) => s.tone(t, d, { f: (x) => (392 - 20 * k) * (1 + 0.04 * Math.sin((Math.PI * x) / d)), a: curve([0, 0], [d * 0.25, 0.6], [d, 0]) })); return s.out(); } },
      frog: { every: [6, 18], over: -1, wet: 0.35, takes: 2, make: (k) => { const s = new Sound(0.5, 115 + k); for (const t of [0, 0.19]) s.tone(t, 0.16, { f: (x) => 240 * (1 + 0.8 * x), a: curve([0, 0], [0.03, 0.6], [0.15, 0]), wave: 'warm', bp: 900 + 200 * k, q: 2, am: (x) => 0.5 + 0.5 * sin1(62 * x) }); return s.out(); } },
    },
  },
  tomb: {
    loud: -37, wet: 0.3, space: { t60: 3.4, damp: 2600, size: 1.8, predelay: 0.035, early: 0.35 },
    bed: () => { const L = new Loop(14, 11); L.noise({ a: mul(1.2, gusts(0.4, 1, 2, 3)), lp: 85, q: 1.4 }); L.noise({ a: mul(0.35, gusts(0.6, 1, 2, 5)), bp: 147, q: 9, wide: 0.5 }); L.noise({ a: mul(0.22, gusts(0.7, 2, 3, 5)), bp: 220, q: 12, wide: 0.6 }); L.noise({ a: mul(0.05, breathe(1, 0.7)), bp: 4600, q: 0.6, pan: 0.5, wide: 0.5 }); const N = new Noise(118); for (let i = 0; i < 60; i++) { const s = new Sound(0.05, 1200 + i); s.air(0, 0.04, { a: ad(0.001, 0.02 * Math.abs(N.next()) + 0.004, 1), bp: 900 + 900 * Math.abs(N.next()), q: 0.8 }); L.add(((i + N.next()) / 60) * 14, s.b, 0.1 * Math.abs(N.next()), -0.6); } return L; }, // a torch crackles on the left
    events: {
      sand: { every: [5, 14], over: 0, wet: 0.35, takes: 3, make: (k) => { const s = new Sound(1.8, 121 + k); s.air(0, 1.7, { a: curve([0, 0], [0.2, 0.6], [0.7, 0.35], [1.65, 0]), bp: 3800 - 400 * k, q: 0.6, lp: 8000, am: (t) => 0.7 + 0.3 * sin1(17 * t + sin1(5.3 * t)) }); return s.out(); } },
      drip: { every: [3, 9], over: 0, wet: 0.8, takes: 3, make: (k) => drip(k + 30, 0.8) },
      stone: { every: [16, 40], over: 3, wet: 0.6, takes: 2, make: (k) => { const s = new Sound(2.6, 125 + k); s.air(0, 2.3, { a: curve([0, 0], [0.3, 0.8], [1.7, 0.6], [2.2, 0]), bp: 240, q: 0.8, am: (t) => 0.6 + 0.4 * sin1(21 * t + 0.6 * sin1(3 * t)) }); s.tone(2.2, 0.3, { f: 62, a: ad(0.003, 0.28, 0.9) }); return s.out(); } },
      whisper: { every: [22, 55], over: -3, wet: 0.9, takes: 2, make: (k) => { const x = catVoice({ pitch: 0.7, formant: 0.8, rasp: 0.2 }, k ? 'trill' : 'mrrp', 9); filt(x, 'lp', 900, 0.6); return x.reverse(); } }, // someone has been dead for three thousand years and would still like dinner
    },
  },
  aquarium: {
    loud: -36, wet: 0.22, space: { t60: 2.1, damp: 1900, size: 1.4, predelay: 0.015, early: 0.3 },
    bed: () => { const L = new Loop(13, 12); L.noise({ a: mul(0.9, gusts(0.3, 1, 2, 3)), lp: 210, q: 0.9 }); L.noise({ a: mul(0.2, gusts(0.5, 2, 3, 5)), bp: 480, q: 0.8 }); for (const [f, a] of [[50, 0.2], [73.4, 0.16], [100, 0.12]]) L.tone(f, mul(a, breathe(4, 0.3, f / 50))); const N = new Noise(131); for (let i = 0; i < 150; i++) { const s = new Sound(0.12, 1300 + i), f = 330 * 3.6 ** Math.abs(N.next()); s.tone(0, 0.1, { f: (t) => f * (1 + 5 * t), a: ad(0.006, 0.05 + 0.03 * Math.abs(N.next()), 1) }); const stream = i % 3 ? 0.62 : N.next(); L.add(((i + N.next()) / 150) * 13, s.b, 0.14 * (0.4 + 0.6 * Math.abs(N.next())), stream + 0.1 * N.next()); } return L; },
    events: {
      bubbles: { every: [2.5, 8], over: 2, wet: 0.3, takes: 4, make: (k) => { const s = new Sound(1.2, 134 + k); for (let i = 0; i < 7 + k; i++) { const f = 420 * (1 + 0.14 * i) * (1 + 0.1 * s.rnd()); s.tone(i * 0.075 + 0.02 * s.rnd(), 0.1, { f: (t) => f * (1 + 6 * t), a: ad(0.005, 0.06, 0.6) }); } return s.out(); } },
      whale: { every: [16, 40], over: 3, wet: 0.8, takes: 2, make: (k) => { const s = new Sound(4, 139 + k), f = k ? xpts([0, 220], [1.2, 294], [2.4, 165], [3.8, 196]) : xpts([0, 147], [1, 330], [1.8, 262], [3.6, 147]); s.tone(0, 3.8, { f: (t) => f(t) * (1 + 0.012 * sin1(4.4 * t)), a: curve([0, 0], [0.8, 0.6], [2.6, 0.45], [3.75, 0]) }); s.tone(0, 3.8, { f: (t) => f(t) * 2.01, a: curve([0, 0], [0.8, 0.12], [3.7, 0]) }); return s.out(); } },
      glug: { every: [8, 20], over: 1, wet: 0.4, takes: 2, make: (k) => { const s = new Sound(0.8, 142 + k); for (let i = 0; i < 3; i++) s.tone(i * 0.17, 0.2, { f: xpts([0, 170 + 30 * k], [0.05, 120], [0.17, 260]), a: ad(0.01, 0.15, 0.7) }); return s.out(); } },
    },
  },
  livingroom: {
    loud: -37, wet: 0.09, space: { t60: 0.42, damp: 2900, size: 0.65, predelay: 0.007, early: 0.4 },
    bed: () => {
      const L = new Loop(13, 13), N = new Noise(150);
      L.noise({ a: mul(0.55, gusts(0.35, 3, 5, 11)), bp: 210, q: 0.5, pan: -0.45, wide: 0.4 }); L.noise({ a: mul(0.03, gusts(0.6, 4, 7, 13)), bp: 1500, q: 0.5, pan: -0.45, wide: 0.4 }); // the fire breathes
      for (let i = 0; i < 95; i++) { const s = new Sound(0.09, 1500 + i), big = N.next() > 0.8, f = 900 * 4.5 ** Math.abs(N.next()); s.air(0, 0.05, { a: ad(0.0004, big ? 0.022 : 0.006, 1), bp: f, q: 1.4 }); if (big) s.ring(0, [[f * 0.4, 0.5, 0.03]]); L.add(((i + 1.8 * N.next()) / 95) * 13, s.b, big ? 0.75 : 0.3 * Math.abs(N.next()), -0.45 + 0.2 * N.next()); }
      L.noise({ a: mul(0.16, gusts(0.8, 1, 2, 3)), bp: (p) => 430 + 120 * sin1(p * 2 + 1), q: 5, pan: 0.6, wide: 0.3 }); // winter at the window
      for (let i = 0; i < 13; i++) L.add(i + 0.5, tick(i % 2 === 0, i % 2), 0.13, 0.5);
      return L;
    },
    events: {
      log: { every: [9, 24], over: 3, wet: 0.2, takes: 2, make: (k) => { const s = new Sound(0.9, 155 + k); s.tone(0, 0.2, { f: 120, a: ad(0.002, 0.12, 0.7) }); for (let i = 0; i < 9; i++) s.air(0.02 + 0.07 * i * Math.abs(s.rnd()), 0.03, { a: ad(0.0005, 0.01, 0.5), bp: 1800 * (1 + 0.6 * s.rnd()), q: 1.2 }); return s.out(); } },
      creak: { every: [14, 35], over: 0, wet: 0.2, takes: 2, make: (k) => distant('creak', k, 1700) },
      sleigh: { every: [30, 70], over: -3, wet: 0.6, takes: 1, make: () => { const s = new Sound(3, 158); for (let i = 0; i < 11; i++) for (const f of [3400, 4300, 5250]) s.ring(i * 0.24 + 0.01 * s.rnd(), [[f * (1 + 0.02 * s.rnd()), 0.3 * Math.sin((Math.PI * (i + 1)) / 12), 0.13]]); s.all({ lp: 5200 }); return s.out(); } }, // far away, over the roofs
    },
  },
  paper: {
    loud: -45, wet: 0.07, space: { t60: 0.28, damp: 2400, size: 0.4, predelay: 0.002, early: 0.9 },
    bed: () => { const L = new Loop(10, 14); L.noise({ a: mul(0.6, breathe(2, 0.2)), lp: 320 }); L.noise({ a: mul(0.08, gusts(0.5, 2, 3, 7)), bp: 2600, q: 0.4 }); return L; },
    events: {
      rustle: { every: [2.5, 8], over: 6, wet: 0.15, takes: 4, make: (k) => distant('pageTurn', k, 6500) },
      snip: { every: [6, 17], over: 6, wet: 0.15, takes: 2, make: (k) => { const s = new Sound(1, 161 + k); for (let i = 0; i < 2 + k; i++) { const t = i * 0.27; s.air(t, 0.13, { a: curve([0, 0], [0.09, 0.35], [0.12, 0]), bp: xpts([0, 2300], [0.12, 4600]), q: 1.4 }); s.ring(t + 0.12, [[3300, 0.4, 0.03], [5200, 0.25, 0.02]]); } return s.out(); } },
      pencil: { every: [5, 14], over: 5, wet: 0.12, takes: 3, make: (k) => { const s = new Sound(1.2, 165 + k); for (let i = 0; i < 6 + k; i++) s.air(i * 0.13, 0.12, { a: curve([0, 0], [0.04, 0.5], [0.11, 0]), bp: i % 2 ? 2900 : 2300, q: 1.1, am: (t) => 0.7 + 0.3 * sin1(90 * t) }); return s.out(); } },
      tape: { every: [16, 40], over: 7, wet: 0.15, takes: 1, make: () => { const s = new Sound(0.8, 169); s.air(0, 0.6, { a: curve([0, 0], [0.05, 0.6], [0.5, 0.8], [0.58, 0]), bp: xpts([0, 1500], [0.55, 3600]), q: 1, am: (t) => 0.4 + 0.6 * Math.exp(-((t * (90 + 60 * t)) % 1) * 5) }); return s.out(); } },
    },
  },
  // Three in the morning. The fridge is still on. Is it a fridge?
  void: {
    loud: -38, wet: 0.34, space: { t60: 4.6, damp: 2300, size: 2, predelay: 0.05, early: 0 },
    bed: () => { const L = new Loop(16, 15); L.tone(36.7, mul(0.55, breathe(2, 0.35))); L.tone(73.4, mul(0.2, breathe(3, 0.6, 0.3)), { pan: -0.4 }); L.tone(73.65, mul(0.2, breathe(5, 0.5)), { pan: 0.4 }); L.noise({ a: mul(0.5, gusts(0.6, 1, 2, 3)), lp: 130 }); L.noise({ a: mul(0.12, gusts(0.8, 1, 3, 4)), bp: 880, q: 16, wide: 0.8 }); L.noise({ a: mul(0.03, breathe(2, 0.8)), bp: 5600, q: 2 }); for (let i = 0; i < 8; i++) { const s = new Sound(0.9, 171 + (i % 2)); s.ring(0, [[205, 0.5, 0.4], [590, 0.3, 0.16], [1310, 0.12, 0.05]]); L.add(i * 2 + 0.7, s.b, 0.3, 0.5 * sin1(i / 8)); } return L; },
    events: {
      breath: { every: [5, 14], over: 2, wet: 0.8, takes: 3, make: (k) => { const s = new Sound(2.2, 174 + k); s.air(0, 2.1, { a: (t) => (t / 2) ** 3 * (t < 2 ? 0.8 : 0), bp: xpts([0, 260], [2, 900 + 300 * k]), q: 1.4 }); return s.out(); } }, // everything here arrives backwards
      musicbox: { every: [16, 40], over: 1, wet: 0.85, takes: 2, make: (k) => { const s = new Sound(3, 178); [[86, 84, 81], [81, 84, 80]][k].forEach((m, i) => s.add(i * (0.62 + 0.12 * i), note('musicBox', m, 0.5, 0.5), 0.8)); s.all({ lp: 3000 }); return s.out(); } },
      mrrp: { every: [18, 45], over: 0, wet: 0.95, takes: 2, make: (k) => { const x = catVoice({ pitch: 0.6 + 0.3 * k, formant: 0.85, rasp: 0 }, 'mrrp', 21 + k); filt(x, 'lp', 1500, 0.6); return x.reverse(); } },
      knock: { every: [22, 60], over: 0, wet: 0.8, takes: 1, make: () => { const s = new Sound(1.3, 181); for (const t of [0, 0.34, 0.62]) s.ring(t, [[145, 0.8, 0.12], [290, 0.4, 0.07], [510, 0.15, 0.04]]); return s.out(); } },
    },
  },
  dream: {
    loud: -39, wet: 0.3, space: { t60: 3.8, damp: 5200, size: 1.6, predelay: 0.03, early: 0, shimmer: 0.35 },
    bed: () => { const L = new Loop(16, 16); ([[1174.7, 3, 0, -0.6], [1760, 5, 0.3, 0.5], [2349.3, 4, 0.6, 0.1], [2637, 7, 0.2, -0.3], [3520, 6, 0.8, 0.7]] as const).forEach(([f, c, ph, pan], i) => L.tone(f, (p) => 0.035 * Math.max(0, sin1(p * c + ph + 1)) ** 2 / (1 + 0.4 * i), { pan })); L.noise({ a: mul(0.3, gusts(0.5, 1, 2, 5)), bp: 700, q: 0.4 }); L.noise({ a: mul(0.05, gusts(0.6, 2, 3, 7)), bp: 5000, q: 0.7 }); return L; },
    events: {
      glass: { every: [2.5, 8], over: 5, wet: 0.7, takes: 5, make: (k) => { const f = [1174.7, 1318.5, 1760, 1975.5, 2349.3][k], s = new Sound(2.6, 191 + k); s.tone(0, 2.5, { f, a: curve([0, 0], [0.4, 0.5], [2.45, 0]) }); s.tone(0, 2, { f: f * 2.71, a: curve([0, 0], [0.2, 0.06], [1.9, 0]) }); return s.out(); } },
      reverse: { every: [9, 22], over: 4, wet: 0.6, takes: 2, make: (k) => { const x = note('vibraphone', 81 + 5 * k, 1.6, 0.7).slice(0, 2 * SR); fades(x, 0.002, 0.8); return x.reverse(); } },
      pop: { every: [7, 18], over: 0, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(0.4, 198); s.tone(0, 0.1, { f: xpts([0, 420 + 90 * k], [0.05, 1100]), a: ad(0.002, 0.07, 0.8) }); return s.out(); } },
    },
  },
  // Somewhere between the stars, something very large is asleep and content.
  space: {
    loud: -38, wet: 0.3, space: { t60: 4.8, damp: 4600, size: 2, predelay: 0.05, early: 0, shimmer: 0.45 },
    bed: () => {
      const L = new Loop(16, 17), N = new Noise(200);
      L.tone(73.4, mul(0.28, breathe(2, 0.4))); L.tone(110, mul(0.2, breathe(3, 0.5, 0.4)), { pan: -0.3 }); L.tone(220, mul(0.05, breathe(5, 0.8, 0.2)), { pan: 0.4 });
      L.noise({ a: mul(0.35, gusts(0.5, 1, 2, 3)), bp: 330, q: 0.7 }); L.noise({ a: mul(0.05, gusts(0.7, 1, 3, 4)), bp: 3000, q: 0.8 });
      for (let i = 0; i < 26 * 16; i++) { const p = i / (26 * 16), swell = Math.max(0, sin1(p * 4 + 1)) ** 0.7; if (swell < 0.05) continue; const s = new Sound(0.11, 2000 + (i % 7)); s.ring(0, [[58, 0.7, 0.09], [104, 0.5, 0.07], [171, 0.22, 0.05]]); L.add(p * 16, s.b, 0.32 * swell); }
      for (let i = 0; i < 30; i++) { const s = new Sound(0.6, 2100 + i), f = [2349.3, 2637, 3520, 3951, 4698.6][Math.floor(Math.abs(N.next()) * 4.99)]; s.tone(0, 0.55, { f, a: ad(0.004, 0.5, 1) }); L.add(((i + N.next()) / 30) * 16, s.b, 0.05 * Math.abs(N.next()), N.next()); }
      return L;
    },
    events: {
      star: { every: [4, 12], over: 5, wet: 0.6, takes: 3, make: (k) => { const s = new Sound(1.6, 211 + k); s.tone(0, 1.4, { f: xpts([0, 4200 - 500 * k], [1.4, 1100]), a: curve([0, 0], [0.12, 0.5], [1.35, 0]) }); s.air(0, 1.3, { a: curve([0, 0], [0.12, 0.2], [1.25, 0]), bp: xpts([0, 6500], [1.3, 1600]), q: 3 }); return s.out(); } },
      sonar: { every: [9, 24], over: 3, wet: 0.8, takes: 2, make: (k) => { const s = new Sound(1.8, 215 + k); s.tone(0, 1.7, { f: k ? 880 : 1174.7, a: ad(0.01, 1.4, 0.6) }); return s.out(); } },
      mew: { every: [24, 60], over: 1, wet: 0.95, takes: 2, make: (k) => { const x = catVoice({ pitch: 1.1 + 0.2 * k, formant: 1.1, rasp: 0 }, 'meow', 31 + k); filt(x, 'lp', 2200, 0.6); return x; } },
    },
  },

  // ---- there and cat again: one bed for every new track, called what the track is called.
  // A kitchen inside a hill, and porridge that has been on since the first breakfast.
  second: {
    loud: -39, wet: 0.12, space: { t60: 0.5, damp: 3600, size: 0.5, predelay: 0.004, early: 0.75 },
    bed: () => {
      const L = new Loop(13, 18), N = new Noise(220); L.noise({ a: mul(0.5, gusts(0.3, 3, 5, 11)), bp: 230, q: 0.5, pan: 0.4, wide: 0.4 }); L.noise({ a: mul(0.035, breathe(4, 0.5)), bp: 4300, q: 0.9, pan: -0.4, wide: 0.3 });
      for (let i = 0; i < 48; i++) { const s = new Sound(0.3, 2200 + i), f = 118 * (1 + 0.35 * N.next()); s.tone(0, 0.2, { f: xpts([0, f * 1.5], [0.05, f], [0.16, f * 2.4]), a: ad(0.012, 0.12, 1) }); s.air(0.05, 0.05, { a: ad(0.002, 0.02, 0.18), bp: 900 }); L.add(((i + N.next()) / 48) * 13, s.b, 0.42 * (0.4 + 0.6 * Math.abs(N.next())), -0.4 + 0.1 * N.next()); } // blub
      for (let i = 0; i < 40; i++) { const s = new Sound(0.06, 2260 + i); s.air(0, 0.04, { a: ad(0.0004, 0.006, 1), bp: 1100 * 3.5 ** Math.abs(N.next()), q: 1.4 }); L.add(((i + 1.5 * N.next()) / 40) * 13, s.b, 0.24 * Math.abs(N.next()), 0.4); }
      for (let i = 0; i < 13; i++) L.add(i + 0.4, tick(i % 2 === 0, i % 2), 0.13, 0.75);
      return L;
    },
    events: {
      bird: { every: [5, 15], over: 3, wet: 0.35, takes: 4, make: (k) => bird(k, 2900) },
      spoon: { every: [6, 16], over: 2, wet: 0.25, takes: 2, make: (k) => { const s = new Sound(1.8, 221 + k); for (let i = 0; i < 4 + k; i++) s.air(i * 0.3, 0.28, { a: curve([0, 0], [0.12, 0.22], [0.27, 0]), bp: i % 2 ? 640 : 520, q: 1.2 }); for (const t of [1.5, 1.62]) s.ring(t, [[610, 0.6, 0.09], [1490, 0.35, 0.06], [2700, 0.15, 0.03]]); return s.out(); } },
      kettle: { every: [22, 55], over: 1, wet: 0.35, takes: 1, make: () => { const s = new Sound(3.4, 224); s.tone(0, 3.2, { f: xpts([0, 880], [1.8, 1480], [2.4, 1500], [3.2, 700]), a: curve([0, 0], [1.6, 0.3], [2.3, 0.35], [3.15, 0]) }); s.air(0, 3.2, { a: curve([0, 0], [1.6, 0.3], [2.4, 0.3], [3.15, 0]), bp: 2900, q: 1.2 }); return s.out(); } },
      board: { every: [14, 35], over: 0, wet: 0.25, takes: 3, make: (k) => distant('creak', k, 1700) },
    },
  },
  // Four hundred thousand feet, all of them on the way to work.
  burrow: {
    loud: -37, wet: 0.2, space: { t60: 1.1, damp: 2100, size: 0.9, predelay: 0.012, early: 0.6 },
    bed: () => {
      const L = new Loop(13, 19), N = new Noise(230); L.noise({ a: mul(1, gusts(0.35, 1, 2, 3)), lp: 110, q: 1 }); L.noise({ a: mul(0.2, gusts(0.5, 2, 3, 5)), bp: 320, q: 0.8 });
      for (let i = 0; i < 620; i++) { const p = (i + N.next()) / 620, column = i % 3, s = new Sound(0.02, 2300 + (i % 23)); s.ring(0, [[1500 + 90 * (i % 23), 0.6, 0.007], [2900 + 130 * (i % 11), 0.3, 0.005]]); L.add(p * 13, s.b, (0.1 + 0.3 * Math.max(0, sin1(p * [2, 3, 1][column] + 1 + column * 0.3))) * (0.5 + 0.5 * Math.abs(N.next())), [-0.7, 0.6, 0][column] + 0.3 * sin1(p * [2, 3, 1][column] + 1.4 + column * 0.3)); } // three columns, coming and going
      for (let i = 0; i < 14; i++) { const s = new Sound(0.4, 2330 + i), f = 62 * (1 + 0.3 * N.next()); s.tone(0, 0.3, { f: xpts([0, f * 1.3], [0.08, f], [0.28, f * 2.2]), a: ad(0.02, 0.22, 1) }); L.add(((i + N.next()) / 14) * 13, s.b, 0.45, 0.4 * N.next()); }
      return L;
    },
    events: {
      picks: { every: [4, 12], over: 2, wet: 0.7, takes: 3, make: (k) => { const s = new Sound(2.2, 231 + k); for (let i = 0; i < 3 + k; i++) s.ring(i * 0.46 + 0.02 * s.rnd(), [[1870 * (1 + 0.04 * k), 0.5, 0.12], [3140, 0.3, 0.08], [620, 0.3, 0.04]], 1 - 0.12 * i); s.all({ lp: 2600 }); return s.out(); } },
      gravel: { every: [6, 16], over: 0, wet: 0.35, takes: 2, make: (k) => { const s = new Sound(1.2, 235 + k); for (let i = 0; i < 14; i++) { const f = 700 * 3 ** Math.abs(s.rnd()); s.ring(0.9 * (i / 14) ** 1.3 + 0.03 * Math.abs(s.rnd()), [[f, 0.4 * (1 - i / 18), 0.02], [f * 1.8, 0.2, 0.012]]); } return s.out(); } },
      cart: { every: [18, 45], over: 1, wet: 0.6, takes: 1, make: () => { const s = new Sound(3.4, 238); s.air(0, 3.2, { a: curve([0, 0], [1.4, 0.5], [3.15, 0]), bp: 260, q: 0.7, am: (t) => 0.7 + 0.3 * sin1(9 * t) }); for (let i = 0; i < 7; i++) s.ring(0.3 + i * 0.38, [[410, 0.4, 0.05], [980, 0.25, 0.03]], Math.sin((Math.PI * (i + 1)) / 8)); return s.out(); } },
      lava: { every: [5, 14], over: 2, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(1, 240 + k); for (const [t, f] of [[0, 72], [0.31, 96]] as const) s.tone(t, 0.4, { f: xpts([0, f * 1.4], [0.09, f], [0.36, f * 3]), a: ad(0.02, 0.28, 0.8) }); return s.out(); } },
    },
  },
  // 8:29. Somewhere behind the roofs a gate comes down.
  homeroom: {
    loud: -37, wet: 0.1, space: { t60: 0.8, damp: 4000, size: 1.2, predelay: 0.024, early: 0.6 },
    bed: () => { const L = new Loop(13, 20); L.noise({ a: mul(0.6, gusts(0.35)), lp: 320 }); L.noise({ a: mul(0.09, gusts(0.5, 1, 4, 6)), bp: 1300, q: 0.4 }); L.noise({ a: mul(0.03, gusts(0.7, 2, 3, 5)), bp: 4600, q: 0.6 }); murmur(L, 4, 0.05, 251); L.all('lp', 5200); return L; },
    events: {
      sparrows: { every: [2, 7], over: 4, wet: 0.2, takes: 3, make: (k) => { const s = new Sound(1.1, 252 + k); for (let i = 0; i < 4 + k; i++) { const f = 4300 * (1 + 0.14 * s.rnd()); s.tone(i * 0.17 + 0.04 * Math.abs(s.rnd()), 0.07, { f: xpts([0, f * 0.85], [0.03, f * 1.15], [0.065, f * 0.8]), a: curve([0, 0], [0.015, 0.6], [0.065, 0]) }); } return s.out(); } },
      crossing: { every: [20, 50], over: 0, wet: 0.6, takes: 1, make: () => distant('crossingBell', 0, 1500) },
      chime: { every: [35, 80], over: 1, wet: 0.7, takes: 1, make: () => distant('schoolBell', 0, 1400) },
      bicycle: { every: [9, 24], over: 2, wet: 0.2, takes: 2, make: (k) => { const s = new Sound(1.1, 257 + k); for (const t of k ? [0, 0.3] : [0]) for (let i = 0; i < 5; i++) s.ring(t + i * 0.045, [[2100, 0.4, 0.35], [4230, 0.2, 0.18]], 1 - 0.14 * i); return s.out(); } },
      car: { every: [8, 20], over: 0, wet: 0.25, takes: 2, make: (k) => { const s = new Sound(3.6, 259 + k); s.air(0, 3.5, { a: curve([0, 0], [1.6, 0.7], [3.45, 0]), bp: xpts([0, 480], [1.6, 900], [3.5, 380]), q: 0.6 }); s.tone(0, 3.5, { f: (t) => 74 * (1 - 0.07 * Math.tanh((t - 1.6) * 2)), a: curve([0, 0], [1.6, 0.25], [3.45, 0]), wave: 'warm', lp: 500 }); return s.out(); } },
    },
  },
  // Up here there is a lot of nothing, and it is in a hurry.
  cloud: {
    loud: -35, wet: 0.08, space: { t60: 1.8, damp: 3000, size: 1.9, predelay: 0.05, early: 0.1 },
    bed: () => { const L = new Loop(15, 21), g = gusts(0.6); L.noise({ a: (p) => 0.6 * g(p) ** 1.5, bp: (p) => 420 + 240 * g(p), q: 0.6 }); L.noise({ a: (p) => 0.06 * g(p) ** 2, hp: 2400, lp: 8000 }); L.noise({ a: mul(0.6, gusts(0.3, 1, 3, 4)), lp: 160 }); for (const [f, c, pan] of [[88, 1, -0.5], [97, 2, 0.6]] as const) L.tone(f, (p) => 0.09 * Math.max(0, sin1(p * c + pan + 1)) ** 2 * (0.75 + 0.25 * sin1(p * 15 * 21)), { wave: WAVES.warm, pan }); return L; }, // two planes on their rounds
    events: {
      plane: { every: [8, 22], over: 2, wet: 0.3, takes: 2, make: (k) => distant('flyby', k, 1300) },
      flag: { every: [4, 11], over: 0, wet: 0.1, takes: 2, make: (k) => { const s = new Sound(1.2, 262 + k); for (let i = 0; i < 7; i++) s.air(i * 0.13 + 0.03 * s.rnd(), 0.1, { a: ad(0.006, 0.06, 0.5 * Math.sin((Math.PI * (i + 1)) / 8)), bp: 700 * (1 + 0.3 * s.rnd()), q: 0.7, lp: 3000 }); return s.out(); } },
      snore: { every: [14, 36], over: 1, wet: 0.7, takes: 1, make: () => { const s = new Sound(4, 265); s.air(0, 1.7, { a: curve([0, 0], [1, 0.6], [1.65, 0]), bp: xpts([0, 190], [1.6, 330]), q: 1.4, am: (t) => 0.6 + 0.4 * sin1(15 * t) }); s.air(2, 1.9, { a: curve([0, 0], [0.4, 0.5], [1.85, 0]), bp: xpts([0, 520], [1.8, 240]), q: 0.9 }); return s.out(); } }, // the lady of the castle
      thunder: { every: [35, 80], over: 1, wet: 0.5, takes: 2, make: (k) => distant('thunder', k, 380) },
    },
  },
  // Surf above, bubbles below; the wet window between the two is the muffling of whoever is under water.
  catlantis: {
    loud: -36, wet: 0.16, space: { t60: 1.6, damp: 2700, size: 1.5, predelay: 0.02, early: 0.3 },
    bed: () => {
      const L = new Loop(16, 22), N = new Noise(270), wave = (c: number, ph: number) => (p: number): number => { const x = (p * c + ph) % 1; return x < 0.3 ? (x / 0.3) ** 2 : ((1 - x) / 0.7) ** 1.6; }; // comes quickly, leaves slowly
      const a = wave(3, 0), b = wave(2, 0.4); L.noise({ a: (p) => 0.12 + 0.55 * a(p), bp: (p) => 500 + 900 * a(p), q: 0.45, lp: 5200 }); L.noise({ a: (p) => 0.35 * b(p), bp: (p) => 380 + 500 * b(p), q: 0.5, pan: 0.4 }); L.noise({ a: (p) => 0.09 * a(p) ** 2, hp: 2800, lp: 8000 }); L.noise({ a: 0.4, lp: 190 });
      for (let i = 0; i < 90; i++) { const s = new Sound(0.12, 2700 + i), f = 380 * 3 ** Math.abs(N.next()); s.tone(0, 0.1, { f: (t) => f * (1 + 6 * t), a: ad(0.006, 0.05, 1) }); L.add(((i + N.next()) / 90) * 16, s.b, 0.12 * (0.4 + 0.6 * Math.abs(N.next())), -0.55 + 0.2 * N.next()); }
      return L;
    },
    events: {
      bubbles: { every: [3, 9], over: 2, wet: 0.35, takes: 3, make: (k) => { const s = new Sound(1.1, 274 + k); for (let i = 0; i < 6 + 2 * k; i++) { const f = 360 * (1 + 0.16 * i) * (1 + 0.1 * s.rnd()); s.tone(i * 0.085 + 0.02 * s.rnd(), 0.1, { f: (t) => f * (1 + 6 * t), a: ad(0.005, 0.06, 0.6) }); } return s.out(); } },
      gull: { every: [7, 20], over: 3, wet: 0.5, takes: 3, make: gull },
      bell: { every: [14, 36], over: 1, wet: 0.7, takes: 1, make: () => { const s = new Sound(3, 278); for (const [t, g] of [[0, 1], [1.05, 0.55]] as const) s.ring(t, [[293.7, 0.6, 1.8], [702, 0.3, 1], [1170, 0.15, 0.5]], g); return s.out(); } }, // the drowned temple, or the ship
      mercat: { every: [20, 50], over: -1, wet: 0.95, takes: 2, make: (k) => { const s = new Sound(3.2, 279); s.add(0, note('choirOoh', 69 + 5 * k, 1.1, 0.6), 0.7); s.add(1.1, note('choirOoh', 74 - 5 * k, 1.3, 0.6), 0.7); s.all({ lp: 1500 }); return s.out(); } },
    },
  },
  // High noon at midnight.
  west: {
    loud: -41, wet: 0.08, space: { t60: 0.9, damp: 3000, size: 1.7, predelay: 0.045, early: 0.3 },
    bed: () => {
      const L = new Loop(14, 23), g = gusts(0.7, 1, 2, 5); L.noise({ a: (p) => 0.4 * g(p) ** 1.5, bp: (p) => 380 + 200 * g(p), q: 0.7 }); L.noise({ a: (p) => 0.05 * g(p) ** 2, bp: 3600, q: 0.6 }); L.noise({ a: 0.3, lp: 180 });
      ([[4100, 0.7, 2, -0.8, 0.15], [4550, 1, 3, 0.7, 0.12], [5200, 1.4, 6, 0.1, 0.06], [3750, 2, 4, -0.3, 0.08]] as const).forEach(([f, gap, pulses, pan, a], c) => { for (let t = c * 0.23; t < 14 + c * 0.23 - 0.01; t += gap) { const s = new Sound(0.45, 280 + c); for (let i = 0; i < pulses; i++) s.tone(i * 0.045, 0.034, { f, a: curve([0, 0], [0.009, 1], [0.033, 0]) }); L.add(t, s.b, a, pan); } });
      return L;
    },
    events: {
      sign: { every: [4, 11], over: 4, wet: 0.2, takes: 3, make: (k) => { const s = new Sound(1.7, 284 + k), swing = (at: number, d: number, f: number, up: number): void => { s.tone(at, d, { f: (t) => f * (1 + (up * t) / d + 0.03 * sin1(27 * t)), a: curve([0, 0], [d * 0.3, 0.3], [d * 0.7, 0.24], [d, 0]), wave: 'warm', bp: 1700, q: 1.3, am: (t) => 0.6 + 0.4 * sin1(48 * t) }); }; swing(0, 0.55, 610 + 40 * k, 0.35); swing(0.85, 0.6, 790 + 40 * k, -0.28); return s.out(); } },
      tumbleweed: { every: [9, 24], over: 1, wet: 0.1, takes: 2, make: (k) => { const s = new Sound(2.4, 288 + k); for (let i = 0; i < 6; i++) { const t = i * (0.34 + 0.03 * k); s.air(t, 0.24, { a: curve([0, 0], [0.05, 0.4 * Math.sin((Math.PI * (i + 1)) / 7)], [0.23, 0]), bp: 2500 * (1 + 0.15 * s.rnd()), q: 0.7, am: (x) => 0.7 + 0.3 * sin1(70 * x) }); } return s.out(); } },
      coyote: { every: [24, 60], over: 2, wet: 0.85, takes: 2, make: (k) => { const s = new Sound(2.8, 291 + k), f = k ? xpts([0, 420], [0.3, 760], [1.7, 720], [2.5, 400]) : xpts([0, 500], [0.16, 700], [0.22, 500], [0.5, 830], [1.8, 780], [2.5, 480]); s.tone(0, 2.5, { f: (t) => f(t) * (1 + 0.01 * sin1(6 * t)), a: curve([0, 0], [0.2, 0.5], [1.7, 0.45], [2.48, 0]) }); s.tone(0, 2.5, { f: (t) => f(t) * 2, a: curve([0, 0], [0.2, 0.09], [2.4, 0]) }); return s.out(); } },
      spurs: { every: [12, 30], over: 0, wet: 0.3, takes: 1, make: () => { const s = new Sound(2.4, 294); for (let i = 0; i < 4; i++) { s.ring(i * 0.52, [[120, 0.5, 0.06], [260, 0.3, 0.04]]); for (const t of [0.05, 0.1]) s.ring(i * 0.52 + t, [[4700, 0.12, 0.12], [6300, 0.07, 0.08]]); } return s.out(); } },
      train: { every: [40, 90], over: -1, wet: 0.8, takes: 2, make: (k) => distant('trainWhistle', k, 1000) },
    },
  },
  // Fog eats everything above the bells.
  barley: {
    loud: -43, wet: 0.1, space: { t60: 0.6, damp: 1300, size: 1.3, predelay: 0.03, early: 0.15 },
    bed: () => { const L = new Loop(15, 24), N = new Noise(300); L.noise({ a: mul(0.6, gusts(0.3, 1, 2, 3)), lp: 240 }); L.noise({ a: mul(0.14, gusts(0.5, 1, 3, 4)), bp: 1100, q: 0.4 }); for (let i = 0; i < 26; i++) { const s = new Sound(0.5, 3000 + i), f = [587.3, 440, 659.3][i % 3] * (1 + 0.004 * N.next()); s.ring(0, [[f, 0.6, 0.4], [f * 2.63, 0.24, 0.16], [f * 4.2, 0.08, 0.07]]); L.add(((i + 1.6 * N.next()) / 26) * 15, s.b, 0.1 * Math.abs(N.next()), [-0.8, 0.7, 0.1][i % 3]); } L.all('lp', 1900); return L; }, // three cows, eating
    events: {
      cowbell: { every: [2.5, 8], over: 5, wet: 0.35, takes: 5, make: (k) => { const s = new Sound(1.5, 303 + k), f = [440, 493.9, 587.3, 659.3, 740][k]; for (const [t, g] of [[0, 1], [0.24 + 0.03 * k, 0.6], [0.62, 0.35]] as const) s.ring(t, [[f, 0.6, 0.5], [f * 1.51, 0.4, 0.32], [f * 2.63, 0.25, 0.18]], g); s.all({ lp: 2400 }); return s.out(); } },
      crow: { every: [8, 22], over: 4, wet: 0.45, takes: 3, make: (k) => { const s = new Sound(1.6, 309 + k); for (let i = 0; i < 2 + (k % 2); i++) s.add(i * 0.46, utter({ dur: 0.3, f0: xpts([0, 340], [0.08, 400], [0.3, 290]), level: curve([0, 0], [0.03, 1], [0.2, 0.8], [0.3, 0]), mouth: [() => 950, () => 1500, () => 2700, () => 3900], open: () => 0.9, bright: 0.6, breath: () => 0.6, rough: () => 1, lift: 0.3 }, { formant: 1, rasp: 0.8 }, 31 + i + 3 * k), 0.8); s.all({ lp: 1900 }); return s.out(); } },
      sheep: { every: [10, 28], over: 2, wet: 0.35, takes: 3, make: (k) => { const d = 0.75 + 0.12 * k, p = [1, 1.25, 0.85][k], x = utter({ dur: d, f0: xpts([0, 240 * p], [0.12, 270 * p], [d, 215 * p]), level: curve([0, 0], [0.05, 1], [d * 0.8, 0.7], [d, 0]), mouth: [() => 720, () => 1650, () => 2600, () => 3700], open: () => 0.7, bright: 0.8, breath: () => 0.15, rough: () => 0.2, lift: 0.1, flutter: { rate: () => 8.5, depth: () => 0.6 } }, { formant: 1, rasp: 0.1 }, 51 + k); filt(x, 'lp', 1900, 0.6); return x; } },
      church: { every: [30, 70], over: 2, wet: 0.7, takes: 1, make: () => { const s = new Sound(6.5, 315), x = distant('bell', 0, 900); for (const t of [0, 1.9]) s.add(t, x, 0.7); return s.out(); } },
      cow: { every: [22, 55], over: 2, wet: 0.5, takes: 2, make: (k) => { const d = 1.6, p = k ? 0.9 : 1, x = utter({ dur: d, f0: xpts([0, 105 * p], [0.5, 150 * p], [1.1, 140 * p], [d, 88 * p]), level: curve([0, 0], [0.25, 0.8], [1.1, 1], [d, 0]), mouth: [curve([0, 260], [0.5, 480], [d, 330]), () => 900, () => 2200, () => 3200], open: curve([0, 0], [0.45, 0.8], [d, 0.5]), bright: 1, breath: () => 0.1, lift: 0 }, { formant: 0.8, rasp: 0.1 }, 61 + k); filt(x, 'lp', 1200, 0.6); return x; } },
    },
  },
  // Eight hundred metres of ice, talking to itself.
  ice: {
    loud: -37, wet: 0.24, space: { t60: 2.8, damp: 6200, size: 1.7, predelay: 0.03, early: 0.35 },
    bed: () => { const L = new Loop(15, 25), g = gusts(0.7, 1, 2, 5); L.noise({ a: (p) => 0.5 * g(p) ** 1.6, bp: (p) => 480 + 260 * g(p), q: 1.2 }); L.noise({ a: (p) => 0.22 * g(p) ** 2, bp: (p) => 1150 * (0.75 + 0.3 * g(p)), q: 10, wide: 0.5 }); L.noise({ a: (p) => 0.06 * g(p) ** 2, hp: 3800, lp: 10000 }); L.noise({ a: mul(0.6, gusts(0.3, 1, 3, 4)), lp: 140 }); drops(L, 36, 320, 2600, 7000, 0.1, 0.006); return L; },
    events: {
      crack: { every: [5, 15], over: 3, wet: 0.7, takes: 3, make: (k) => distant('iceCrack', k, 2200) },
      groan: { every: [12, 32], over: 1, wet: 0.7, takes: 2, make: (k) => { const s = new Sound(2.8, 322 + k); s.tone(0, 2.6, { f: xpts([0, 92 + 14 * k], [1.2, 141], [2.6, 78]), a: curve([0, 0], [0.7, 0.6], [1.8, 0.4], [2.55, 0]), wave: 'warm', lp: 520, am: (t) => 0.7 + 0.3 * sin1(11 * t + sin1(1.3 * t)) }); return s.out(); } },
      drip: { every: [4, 12], over: 0, wet: 0.85, takes: 3, make: (k) => drip(k + 40, 1.25) },
      penguins: { every: [14, 36], over: 0, wet: 0.45, takes: 2, make: (k) => { const s = new Sound(1.6, 326 + k); for (let i = 0; i < 4 + k; i++) s.add(i * 0.27, utter({ dur: 0.2, f0: xpts([0, 230], [0.07, 330 + 20 * i], [0.2, 240]), level: curve([0, 0], [0.03, 1], [0.2, 0]), mouth: [() => 620, () => 1400, () => 2500, () => 3600], open: () => 0.8, bright: 0.8, breath: () => 0.4, rough: () => 0.8, lift: 0.2 }, { formant: 1, rasp: 0.5 }, 71 + i), 0.8 - 0.1 * i); s.all({ lp: 2000 }); return s.out(); } },
      sonar: { every: [18, 45], over: 1, wet: 0.9, takes: 2, make: (k) => distant('sonar', k, 1700) },
    },
  },
  // Two thousand cats who have been told to sit still.
  circus: {
    loud: -36, wet: 0.17, space: { t60: 1.4, damp: 2700, size: 1.5, predelay: 0.02, early: 0.45 },
    bed: () => { const L = new Loop(13, 26); murmur(L, 9, 0.093, 331); L.noise({ a: mul(0.4, breathe(2, 0.2)), lp: 300 }); L.noise({ a: mul(0.12, gusts(0.4, 1, 2, 5)), bp: 900, q: 0.4 }); drops(L, 70, 332, 900, 3400, 0.22, 0.01); return L; }, // and the popcorn
    events: {
      drumroll: { every: [14, 36], over: 3, wet: 0.6, takes: 2, make: (k) => { const s = new Sound(3.4, 334), N = new Noise(334 + k), n = 36 + 10 * k; for (let i = 0; i < n; i++) s.add(i * 0.055 + 0.004 * N.next(), renderHit('orchestra', 'snare', 0.25 + (0.55 * i) / n, i + 3), 0.6); const end = n * 0.055 + 0.03; s.add(end, renderHit('orchestra', 'kick', 0.9, 5), 0.9); s.add(end, renderHit('orchestra', 'crash', 0.6, 5), 0.7); s.all({ lp: 1700 }); return s.out(); } },
      applause: { every: [9, 24], over: 3, wet: 0.45, takes: 2, make: (k) => { const s = new Sound(3, 337 + k); s.air(0, 2.9, { a: curve([0, 0], [0.4, 0.2], [1.4, 0.16], [2.85, 0]), bp: 1300, q: 0.5 }); for (let i = 0; i < 90; i++) { const t = 2.7 * ((i + Math.abs(s.rnd())) / 90); s.air(t, 0.03, { a: ad(0.001, 0.012, 0.5 * Math.sin(Math.PI * (t / 2.8)) ** 0.6 * Math.abs(s.rnd())), bp: 1300 * (1 + 0.4 * s.rnd()), q: 1.2 }); } return s.out(); } },
      elephant: { every: [24, 60], over: 1, wet: 0.5, takes: 1, make: () => { const s = new Sound(1.5, 340), x = note('trombone', 62, 0.35, 1), y = note('trumpet', 74, 0.7, 1); s.add(0, x, 0.6); s.add(0.24, y, 0.5); s.all({ lp: 1900, am: (t) => 0.75 + 0.25 * sin1(24 * t) }); return s.out(); } }, // four cats and a trombone
      cough: { every: [16, 45], over: 1, wet: 0.35, takes: 2, make: (k) => { const s = new Sound(0.8, 341 + k); for (const t of k ? [0, 0.26, 0.45] : [0, 0.28]) { s.air(t, 0.14, { a: ad(0.004, 0.08, 0.7), bp: 850, q: 0.9 }); s.tone(t, 0.1, { f: 210 - 20 * k, a: ad(0.005, 0.06, 0.4), wave: 'warm', lp: 800 }); } return s.out(); } },
    },
  },
  // Rain on tin, rain in gutters, rain on a hat. Lap by lap there is more of it.
  noir,
  // The same street on the way back to sunshine: it starts where the other one ended.
  'noir-b': { ...noir, loud: noir.loud + 8, swell: -11 },
  // Two in the morning, and nobody has a job tomorrow. No beat in here: the only one that counts is on the record.
  needle: {
    loud: -36, wet: 0.13, space: { t60: 0.9, damp: 2900, size: 1.3, predelay: 0.014, early: 0.5 },
    bed: () => { const L = new Loop(12, 28), N = new Noise(360); murmur(L, 9, 0.093, 361); L.noise({ a: mul(0.5, breathe(3, 0.15)), lp: 210 }); L.all('lp', 2400); L.noise({ a: 0.05, bp: 3600, q: 0.4, wide: 0.3 }); for (let i = 0; i < 210; i++) { const s = new Sound(0.02, 3600 + (i % 40)), f = 1800 * 3.6 ** Math.abs(N.next()); s.air(0, 0.012, { a: ad(0.0003, 0.0018, 1), bp: f, q: 1 }); L.add(((i + N.next()) / 210) * 12, s.b, N.next() > 0.86 ? 0.9 : 0.3 * Math.abs(N.next()), 0.3 * N.next()); } return L; },
    events: {
      cheer: { every: [8, 22], over: 3, wet: 0.45, takes: 2, make: (k) => { const x = distant('crowd', k, 1500).slice(0, Math.round(3.2 * SR)); fades(x, 0.3, 1.2); return x; } },
      glasses: { every: [6, 17], over: 0, wet: 0.35, takes: 3, make: (k) => { const s = new Sound(0.9, 364 + k), f = 2900 * (1 + 0.15 * s.rnd()); for (const t of k ? [0, 0.07] : [0]) s.ring(t, [[f, 0.4, 0.4], [f * 1.58, 0.25, 0.25], [f * 2.6, 0.1, 0.12]], t ? 0.6 : 1); return s.out(); } },
      whistle: { every: [16, 45], over: 1, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(0.9, 368 + k); s.tone(0, 0.7, { f: k ? xpts([0, 1500], [0.2, 2350], [0.3, 1500], [0.65, 1250]) : xpts([0, 1700], [0.12, 2300], [0.65, 2250]), a: curve([0, 0], [0.05, 0.5], [0.5, 0.4], [0.68, 0]) }); return s.out(); } },
      rummage: { every: [14, 36], over: 0, wet: 0.2, takes: 2, make: (k) => distant('pageTurn', k, 3500) }, // the crate with the good ones
    },
  },
  // A city of eight million, and it comes up to your shoulder: everything loud down there is small up here.
  kaiju: {
    loud: -37, wet: 0.12, space: { t60: 1.5, damp: 3200, size: 1.9, predelay: 0.05, early: 0.35 },
    bed: () => {
      const L = new Loop(14, 29); L.noise({ a: mul(0.6, gusts(0.35, 1, 2, 5)), lp: 280 }); L.noise({ a: mul(0.1, gusts(0.4, 1, 3, 4)), bp: 1500, q: 0.4 });
      for (const [f, chops, turns, pan] of [[310, 14 * 17, 1, -0.7], [365, 14 * 19, 2, 0.6]] as const) { const near = (p: number): number => 0.25 + 0.75 * Math.max(0, sin1(p * turns + pan + 1)) ** 1.5; L.tone(f, (p) => 0.055 * near(p) * (0.5 + 0.5 * sin1(p * chops)) ** 2, { wave: WAVES.saw, pan }); L.tone(f * 6.1, (p) => 0.012 * near(p), { pan }); } // helicopters the size of a wasp
      return L;
    },
    events: {
      siren: { every: [5, 14], over: 2, wet: 0.4, takes: 3, make: (k) => { const s = new Sound(2.6, 371 + k), lo = 1250 + 120 * k; s.tone(0, 2.4, { f: k === 1 ? (t) => lo * (1 + 0.22 * (0.5 + 0.5 * sin1(1.6 * t))) : (t) => (sin1(1.5 * t) > 0 ? lo : lo * 1.335), a: curve([0, 0], [0.7, 0.4], [1.6, 0.35], [2.35, 0]), wave: 'tri', lp: 3400 }); return s.out(); } },
      horns: { every: [4, 11], over: 0, wet: 0.3, takes: 3, make: (k) => { const s = new Sound(0.8, 375 + k); for (let i = 0; i < 1 + k; i++) for (const f of [1480, 1865]) s.tone(i * 0.19 + 0.02 * s.rnd(), 0.13, { f: f * (1 + 0.1 * k), a: curve([0, 0], [0.01, 0.35], [0.11, 0.3], [0.128, 0]), wave: 'hollow', lp: 4000 }); return s.out(); } },
      tanks: { every: [8, 22], over: 1, wet: 0.45, takes: 2, make: (k) => { const s = new Sound(1.4, 379 + k); for (let i = 0; i < 3 + k; i++) { const t = i * 0.27 + 0.06 * s.rnd(); s.tone(Math.max(0, t), 0.1, { f: xpts([0, 620], [0.08, 230]), a: ad(0.001, 0.06, 0.6) }); s.air(Math.max(0, t), 0.08, { a: ad(0.001, 0.04, 0.4), bp: 1500 }); } return s.out(); } }, // pop, pop
      megaphone: { every: [16, 42], over: 0, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(1.8, 382 + k); for (let i = 0; i < 6; i++) { const f = 420 * (1 + 0.15 * s.rnd()), a = 700 + 400 * Math.abs(s.rnd()); s.add(0.05 + i * 0.24, utter({ dur: 0.18, f0: () => f, level: curve([0, 0], [0.04, 1], [0.18, 0]), mouth: [() => a, () => 1900, () => 2900, () => 4000], open: () => 0.8, bright: 0.8, lift: 0.5 }, { formant: 1.2, rasp: 0.2 }, 81 + i + 9 * k), 0.8); } s.all({ hp: 900, lp: 2900, drive: 2 }); return s.out(); } }, // please do not push the buildings over
      step: { every: [20, 50], over: 2, wet: 0.5, takes: 3, make: (k) => distant('giantStep', k, 500) },
    },
  },
  // Sixty million years ago, on a warm evening, with everything humming that could.
  time: {
    loud: -37, wet: 0.14, space: { t60: 1.3, damp: 3300, size: 1.6, predelay: 0.03, early: 0.3 },
    bed: () => {
      const L = new Loop(14, 30); L.noise({ a: mul(0.5, gusts(0.35)), lp: 260 }); L.noise({ a: mul(0.12, gusts(0.5, 1, 3, 5)), bp: 1700, q: 0.4 });
      for (const [f, rate, swells, pan, a] of [[3300, 14 * 31, 3, -0.7, 0.05], [3920, 14 * 43, 2, 0.6, 0.04], [5100, 14 * 27, 5, 0.1, 0.022]] as const) L.tone(f, (p) => a * (0.3 + 0.7 * Math.max(0, sin1(p * swells + f / 700)) ** 0.8) * (0.55 + 0.45 * sin1(p * rate)), { pan }); // cicadas, taking turns
      for (let i = 0; i < 14; i++) { const s = new Sound(0.2, 390 + (i % 2)); s.tone(0, 0.13, { f: xpts([0, 520 - 90 * (i % 2)], [0.05, 700], [0.12, 560]), a: ad(0.01, 0.09, 0.7) }); L.add(i + 0.25 * (i % 3), s.b, 0.1, i % 2 ? 0.8 : -0.9); } // a frog, and its neighbour
      return L;
    },
    events: {
      fly: { every: [6, 18], over: 3, wet: 0.05, takes: 2, make: (k) => { const s = new Sound(2.4, 392 + k); s.tone(0, 2.3, { f: (t) => (172 + 16 * k) * (1 + 0.07 * sin1(1.3 * t) + 0.025 * sin1(9 * t)), a: curve([0, 0], [0.9, 0.6], [1.3, 0.25], [1.7, 0.6], [2.25, 0]), wave: 'saw', bp: 900, q: 0.8 }); return s.out(); } }, // the very large one
      thunder: { every: [22, 55], over: 2, wet: 0.5, takes: 2, make: (k) => distant('thunder', k, 450) },
      longneck: { every: [18, 48], over: 1, wet: 0.75, takes: 2, make: (k) => distant('dinosaur', k, 700) },
      bird: { every: [6, 17], over: 2, wet: 0.55, takes: 3, make: (k) => { const s = new Sound(1.6, 396 + k); for (let i = 0; i < 2 + k; i++) { const f = 900 + 160 * k; s.tone(i * 0.36, 0.28, { f: xpts([0, f], [0.1, f * 1.7], [0.27, f * 0.9]), a: curve([0, 0], [0.06, 0.5], [0.27, 0]), wave: 'tri', am: (t) => 0.7 + 0.3 * sin1(36 * t) }); } return s.out(); } }, // it has teeth, too
      tock: { every: [16, 40], over: 0, wet: 0.85, takes: 1, make: () => { const s = new Sound(2.6, 399); for (let i = 0; i < 5; i++) s.add(i * 0.5, tick(i % 2 === 0, i % 2), 1 - 0.18 * i); return s.out(); } }, // the museum's clock, a long way from here
    },
  },
  // Please take a number. Please take a seat. Please do not look under it.
  vet: {
    loud: -43, wet: 0.17, space: { t60: 1, damp: 5200, size: 0.8, predelay: 0.008, early: 0.9 },
    bed: () => { const L = new Loop(14, 31), dying = (p: number): number => (sin1(p * 9 + 0.1) > 0.97 || sin1(p * 23) > 0.985 ? 0.25 : 1); for (const [f, a] of [[100, 0.4], [200, 0.3], [300, 0.1], [400, 0.13], [600, 0.05], [1200, 0.018]]) { L.tone(f, mul(a * 0.6, breathe(3, 0.08, f / 170)), { pan: 0.4 }); L.tone(f * 1.0012, (p) => a * 0.5 * dying(p), { pan: -0.6 }); } L.noise({ a: mul(0.3, breathe(2, 0.2)), lp: 200 }); L.noise({ a: mul(0.03, breathe(3, 0.5)), bp: 2600, q: 0.5 }); for (let i = 0; i < 14; i++) L.add(i + 0.4, tick(i % 2 === 0, i % 2), 0.32, 0.1); for (let i = 0; i < 4; i++) L.add(i * 3.5 + 1.15, drip(400, 1), 0.2, -0.8); return L; }, // every three and a half seconds, all night
    events: {
      trolley: { every: [15, 40], over: 2, wet: 0.65, takes: 2, make: (k) => { const s = new Sound(3, 402 + k); for (let i = 0; i < 9; i++) { s.tone(i * 0.3, 0.13, { f: xpts([0, 1500 + 90 * k], [0.06, 1950], [0.12, 1700]), a: curve([0, 0], [0.04, 0.2 * Math.sin((Math.PI * (i + 1)) / 10)], [0.12, 0]), wave: 'tri' }); s.air(i * 0.3, 0.29, { a: 0.12 * Math.sin((Math.PI * (i + 1)) / 10), bp: 420, q: 0.7 }); } s.all({ lp: 2600 }); return s.out(); } },
      phone: { every: [28, 70], over: 1, wet: 0.7, takes: 1, make: () => { const s = new Sound(3.4, 405); for (const t of [0, 1.6]) for (let i = 0; i < 16; i++) s.ring(t + i * 0.055, [[1318, 0.4, 0.12], [1661, 0.35, 0.1]]); s.all({ lp: 1600 }); return s.out(); } }, // nobody answers it
      shuffle: { every: [12, 32], over: 1, wet: 0.6, takes: 2, make: (k) => { const s = new Sound(2.6, 407 + k); for (let i = 0; i < 3; i++) { s.air(i * 0.78, 0.4, { a: curve([0, 0], [0.12, 0.3], [0.39, 0]), bp: 700 + 90 * k, q: 0.8 }); s.tone(i * 0.78 + 0.42, 0.14, { f: 84, a: ad(0.004, 0.1, 0.8) }); } s.ring(2.35, [[240, 0.6, 0.09], [520, 0.35, 0.06]]); return s.out(); } }, // and that was the door frame
      patient: { every: [22, 55], over: 0, wet: 0.75, takes: 2, make: (k) => { const x = catVoice({ pitch: 0.9 + 0.3 * k, formant: 1, rasp: 0.1 }, 'sad', 91 + k); filt(x, 'lp', 1300, 0.6); return x; } },
    },
  },
  // No air, so this is not wind. The aliens prefer not to discuss it.
  mewton: {
    loud: -39, wet: 0.27, space: { t60: 3.6, damp: 3800, size: 1.9, predelay: 0.04, early: 0.05, shimmer: 0.25 },
    bed: () => {
      const L = new Loop(16, 32), N = new Noise(410); L.tone(55, mul(0.12, breathe(2, 0.4))); L.tone(110, mul(0.08, breathe(3, 0.6, 0.3)), { pan: 0.4 });
      L.noise({ a: mul(0.5, gusts(0.6, 1, 2, 3)), bp: (p) => 294 * (1 + 0.12 * sin1(p * 2 + 1)), q: 14, wide: 0.7 }); L.noise({ a: mul(0.3, gusts(0.7, 2, 3, 5)), bp: (p) => 660 * (1 + 0.15 * sin1(p * 3 + 1.4)), q: 18, wide: 0.8 }); L.noise({ a: 0.25, lp: 130 });
      for (let i = 0; i < 44; i++) { if (N.next() > 0.2) continue; const s = new Sound(0.1, 4100 + i); s.tone(0, 0.07, { f: [880, 1174.7, 1318.5, 1760][i % 4], a: curve([0, 0], [0.006, 1], [0.05, 0.8], [0.068, 0]) }); L.add((i / 44) * 16, s.b, 0.05, i % 8 < 4 ? -0.6 : 0.7); } // a machine counts something
      return L;
    },
    events: {
      ping: { every: [3, 9], over: 4, wet: 0.8, takes: 4, make: (k) => { const s = new Sound(2, 412 + k), f = [1174.7, 880, 1760, 1318.5][k]; s.fm(0, 1.8, { f, a: ad(0.004, 1.3, 0.6), ratio: 2.76, index: (t) => 0.9 * Math.exp(-t / 0.08) }); return s.out(); } },
      scan: { every: [10, 26], over: 1, wet: 0.5, takes: 2, make: (k) => { const s = new Sound(2, 417 + k), f = k ? xpts([0, 1500], [0.9, 420], [1.8, 1500]) : xpts([0, 420], [0.9, 1500], [1.8, 420]); s.tone(0, 1.8, { f, a: curve([0, 0], [0.3, 0.4], [1.5, 0.35], [1.78, 0]), wave: 'tri', am: (t) => 0.6 + 0.4 * sin1(19 * t) }); return s.out(); } },
      saucer: { every: [16, 42], over: 1, wet: 0.6, takes: 2, make: (k) => distant('saucer', k, 1600) },
      specimen: { every: [24, 60], over: 0, wet: 0.9, takes: 2, make: (k) => { const x = catVoice({ pitch: 1.3 - 0.2 * k, formant: 1.15, rasp: 0 }, 'mrrp', 95 + k); filt(x, 'bp', 1400, 1.2); return x; } }, // it has learned one word so far
    },
  },
  // The house has stood empty for four hundred years. It is quite full.
  manors: {
    loud: -39, wet: 0.24, space: { t60: 2.7, damp: 2700, size: 1.7, predelay: 0.03, early: 0.4 },
    bed: () => {
      const L = new Loop(16, 33), g = gusts(0.75, 1, 2, 5); L.noise({ a: (p) => 0.5 * g(p) ** 1.6, bp: (p) => 300 + 190 * g(p), q: 1 }); L.noise({ a: (p) => 0.24 * g(p) ** 2, bp: (p) => 587 * (0.85 + 0.2 * g(p)), q: 13, wide: 0.4, pan: -0.5 }); L.noise({ a: mul(0.7, gusts(0.3, 1, 3, 4)), lp: 130 }); // in the chimney, on the left
      for (let i = 0; i < 16; i++) { const s = new Sound(0.6, 420 + (i % 2)), f = i % 2 ? 0.84 : 1; s.ring(0, [[196 * f, 0.6, 0.22], [510 * f, 0.5, 0.09], [1240 * f, 0.35, 0.04], [2350 * f, 0.18, 0.02]]); L.add(i + 0.35, s.b, 0.3, 0.55); } // a clock as tall as a door
      return L;
    },
    events: {
      board: { every: [4, 12], over: 3, wet: 0.45, takes: 3, make: (k) => distant('creak', k, 1500) },
      steps: { every: [14, 36], over: 1, wet: 0.6, takes: 2, make: (k) => { const s = new Sound(2.8, 424 + k); for (let i = 0; i < 4; i++) { s.ring(i * (0.6 - 0.04 * k), [[104, 0.8, 0.12], [212, 0.45, 0.08], [460, 0.2, 0.04]], 0.6 + 0.12 * i); } return s.out(); } }, // upstairs. There is no upstairs
      bats: { every: [9, 25], over: 1, wet: 0.4, takes: 2, make: (k) => { const s = new Sound(1.4, 427 + k); for (let i = 0; i < 12; i++) { const t = i * 0.1 + 0.03 * Math.abs(s.rnd()); s.air(t, 0.06, { a: ad(0.006, 0.035, 0.4 * Math.sin((Math.PI * (i + 1)) / 13)), bp: 1100, q: 0.8 }); if (i % 3 === k) s.tone(t, 0.04, { f: xpts([0, 5600], [0.035, 4300]), a: ad(0.004, 0.025, 0.14) }); } return s.out(); } },
      hour: { every: [34, 80], over: 3, wet: 0.7, takes: 1, make: () => { const s = new Sound(5.6, 430); for (const t of [0, 1.6]) s.add(t, note('churchBell', 57, 2.4, 0.7), 0.8); s.all({ lp: 1300 }); return s.out(); } },
      sigh: { every: [18, 48], over: 0, wet: 0.95, takes: 3, make: (k) => distant('ghost', k, 1100) },
      chain: { every: [20, 55], over: -1, wet: 0.6, takes: 1, make: () => { const s = new Sound(1.8, 434); for (let i = 0; i < 15; i++) s.ring(i * 0.1 + 0.03 * Math.abs(s.rnd()), [[1900 * (1 + 0.2 * s.rnd()), 0.3, 0.06], [3300 * (1 + 0.2 * s.rnd()), 0.2, 0.04]], 0.4 + 0.6 * Math.abs(s.rnd())); s.all({ lp: 2600 }); return s.out(); } },
    },
  },
};

/** The bed of a place, rendered at its level: [left, right], seamless. */
export function renderBed(place: Place): [Float32Array, Float32Array] {
  const a = AMBIENCES[place], { l, r } = a.bed(), g = db(a.loud - loudness(l, r).integrated);
  scale(l, g); scale(r, g);
  // rain and fire are full of peaks: round them off instead of letting one drop stick out
  const top = db(a.loud + 17);
  for (const x of [l, r]) for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > top * 0.5) x[i] = sat(x[i] / top) * top;
  return [l, r];
}
export function renderHappening(place: Place, name: string, take: number): Float32Array {
  const a = AMBIENCES[place], e = a.events[name], x = e.make(take);
  scale(x, Math.min(db(a.loud + e.over - loudness(x).momentary), db(-14) / Math.max(1e-6, peak(x))));
  return x;
}
export const renderSpace = (place: Place): [Float32Array, Float32Array] => impulse(AMBIENCES[place].space);
