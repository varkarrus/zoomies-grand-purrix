// Places: what a room sounds like when nobody is racing through it.
//
// Every place has a bed (a seamless stereo loop, quiet enough to sit under the music), a handful of events that happen now and then
// somewhere around you, and a reverb for everything that makes a noise in it. All of it is rendered in a worker.
// Whatever has a pitch is a D or an A, the home key of the game, and stays far in the background.
import { SR, Noise, WAVES, ad, curve, db, fades, filt, peak, sat, scale, sin1, xpts } from './dsp.ts';
import { impulse, loudness, type SpaceSpec } from './fx.ts';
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
  // The same room with sixteen cats asleep in it (game/ending.ts): next to nothing, so that what there is comes from the scene itself, on its cue.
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
      chime: { every: [18, 45], over: 4, wet: 0.7, takes: 1, make: () => { const s = new Sound(3, 83); s.add(0, note('vibraphone', 81, 0.6, 0.7), 0.8); s.add(0.5, note('vibraphone', 74, 1.2, 0.7), 0.8); s.all({ lp: 2600, hp: 300 }); return s.out(); } },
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
