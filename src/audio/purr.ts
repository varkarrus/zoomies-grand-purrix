// The engine note: a purr that revs, paws that patter, and everything else that rushes past a running cat.
//
// First the sounds themselves (plain arithmetic, rendered once), then `CatSound`, which plays them for one cat and follows its speed.
import { SR, Noise, ad, curve, db, fades, peak, scale, secs, sin1, type Mode } from './dsp.ts';
import { loudness } from './fx.ts';
import { Sound, loopFilter, loopNoise, metal, wrapAdd } from './sound.ts';
import type { CatVoice, FootSound } from '../core/types.ts';

/** Peak at `level`; `push` first rounds off that many dB of peaks, for loops that are all clicks. */
const normal = (x: Float32Array, level: number, push = 0): Float32Array => {
  scale(x, db(push) / Math.max(1e-6, peak(x)));
  if (push) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]);
  scale(x, db(level) / (push ? Math.tanh(db(push)) : 1));
  return x;
};

/**
 * A purr. Muscles in the throat open and shut the vocal folds about 26 times a second while the cat breathes out AND in, so it never
 * stops; breathing in is quicker, thinner and airier. `effort` 0 = curled up on a radiator, 1 = running flat out.
 */
export function purrLoop(cat: CatVoice, effort: number, seed = 1): Float32Array {
  const rate = (25.5 + 2.5 * effort) * (0.8 + 0.2 * cat.pitch), out = 17, inn = 14, per = SR / rate, breaths = 2;
  // pulses while breathing in come a little faster
  const spans: number[] = [];
  for (let b = 0; b < breaths; b++) { for (let i = 0; i < out; i++) spans.push(per * 1.03); for (let i = 0; i < inn; i++) spans.push(per * 0.94); }
  const n = Math.round(spans.reduce((a, b) => a + b, 0)), loop = new Float32Array(n), N = new Noise(seed * 31 + 7), size = 0.55 + 0.45 * cat.formant;
  let at = 0;
  spans.forEach((span, i) => {
    const k = i % (out + inn), inhale = k >= out, x = inhale ? (k - out + 0.5) / inn : (k + 0.5) / out;
    const breath = Math.sin(Math.PI * x) ** 0.45, level = (1 - effort * 0.55) * breath * (inhale ? 0.72 : 1) + effort * 0.55, j = N.next();
    const s = new Sound(0.085, seed * 100 + i);
    // each pulse: the chest thumps, the throat answers, a puff of air escapes
    const chest: Mode[] = [[92 * size, 0.6, 0.075], [168 * size * (1 + 0.02 * j), 0.9, 0.06], [287 * size, 0.62, 0.045], [455 * size * (1 + 0.03 * j), 0.34, 0.03], [720 * size, 0.16 + 0.14 * effort, 0.02], [1180 * size, 0.05 + 0.1 * effort, 0.013]];
    s.ring(0, chest.map(([f, a, d]): Mode => [f * (inhale ? 1.1 : 1), a * (1 + 0.25 * N.next()), d]), level * (1 + 0.12 * j));
    s.air(0, 0.05, { a: curve([0, 0], [0.004, 1], [0.012, 0.5], [0.045, 0]), bp: (inhale ? 1700 : 1150) * size, q: 0.8, lp: 4200 + 2000 * effort });
    const puff = s.b;
    for (let q = 0; q < 180; q++) puff[q] *= q / 180; // soft edges: a purr is felt, not clicked
    wrapAdd(loop, at + span * 0.06 * j, puff, 1);
    at += span;
  });
  // the river of breath underneath
  const air = loopFilter(loopFilter(loopNoise(n, seed + 50), 'bp', (p) => { const b = (p * breaths) % 1; return b < 0.56 ? 900 * size : 1500 * size; }, 0.7), 'lp', 5000);
  for (let i = 0; i < n; i++) { const b = ((i / n) * breaths) % 1, x = b < 0.56 ? b / 0.56 : (b - 0.56) / 0.44; loop[i] += air[i] * (0.05 + (0.16 + 0.1 * cat.rasp) * Math.sin(Math.PI * x) * (b < 0.56 ? 0.7 : 1)); }
  if (cat.rasp > 0.3 || effort > 0) for (let i = 0; i < n; i++) loop[i] = Math.tanh(loop[i] * (1 + effort * 0.8 + cat.rasp)) / (1 + 0.35 * (effort * 0.8 + cat.rasp));
  return normal(loop, -4);
}

/** Loops shared by all cats. */
export const CAT_LOOPS = {
  /** Claws looking for grip while drifting: many tiny scratches over a rubbing hiss. Played faster and brighter as the drift charges up. */
  scrabble: (): Float32Array => {
    const n = secs(1.3), loop = new Float32Array(n), N = new Noise(77), count = 27;
    for (let i = 0; i < count; i++) {
      const s = new Sound(0.075, 300 + i), len = 0.03 + 0.022 * Math.abs(N.next()), up = 1 + 0.35 * N.next();
      s.air(0, len, { a: curve([0, 0], [0.003, 1], [len * 0.4, 0.55], [len, 0]), bp: curve([0, 1900 * up], [len, 3300 * up]), q: 1.8 });
      s.air(0, len, { a: curve([0, 0], [0.002, 0.5], [len, 0]), hp: 4500, lp: 9000 });
      s.ring(0, [[640 * up, 0.12, 0.02], [1230 * up, 0.08, 0.014]]);
      wrapAdd(loop, ((i + 0.3 * N.next()) / count) * n, s.b, 0.55 + 0.45 * Math.abs(N.next()));
    }
    const rub = loopFilter(loopFilter(loopNoise(n, 78), 'bp', (p) => 1500 + 350 * Math.sin(2 * Math.PI * 3 * p) + 200 * Math.sin(2 * Math.PI * 7 * p), 1.1), 'hp', 500);
    for (let i = 0; i < n; i++) loop[i] += rub[i] * 0.32;
    return normal(loop, -5);
  },
  /** What a charged-up drift feels like in the fur: a warm electric shimmer that beats like a purr. */
  charge: (): Float32Array => {
    const n = SR, loop = new Float32Array(n); // one second: every whole-number frequency fits
    const tones: [number, number][] = [[330, 0.5], [331, 0.4], [660, 0.34], [661, 0.2], [990, 0.2], [1321, 0.16], [1650, 0.08], [1981, 0.07], [2640, 0.04]];
    for (const [f, a] of tones) for (let i = 0; i < n; i++) loop[i] += a * sin1((f * i) / SR + f * 0.137) * (0.55 + 0.45 * sin1((28 * i) / SR + (f % 7) * 0.02));
    const fizz = loopFilter(loopNoise(n, 91), 'bp', 5200, 1.4);
    for (let i = 0; i < n; i++) loop[i] += fizz[i] * 0.22 * (0.4 + 0.6 * sin1((28 * i) / SR));
    return normal(loop, -6);
  },
  /** Running along a wall: quick claw ticks in a galloping rhythm, a scrape after each. */
  claws: (): Float32Array => {
    const n = secs(0.96), loop = new Float32Array(n), N = new Noise(55), beats = [0, 0.09, 0.17, 0.29, 0.5, 0.59, 0.68, 0.8];
    beats.forEach((b, i) => {
      const s = new Sound(0.11, 500 + i), f = 1 + 0.12 * N.next();
      for (let c = 0; c < 3; c++) s.ring(0.004 * c, [[2900 * f * (1 + 0.13 * c), 0.35, 0.012], [1500 * f, 0.4, 0.018]], 0.7);
      s.ring(0, [[210 * f, 0.7, 0.05], [390 * f, 0.4, 0.035]]);
      s.air(0.008, 0.08, { a: curve([0, 0], [0.006, 0.5], [0.075, 0]), bp: curve([0, 3600 * f], [0.08, 2200 * f]), q: 1.6 });
      wrapAdd(loop, (b + 0.006 * N.next()) * n, s.b, 0.75 + 0.25 * N.next());
    });
    return normal(loop, -5, 9);
  },
  /** Spread-eagled in the air: a hollow, wavering rush with fluttering fur. */
  glide: (): Float32Array => {
    const n = secs(3.2), a = loopFilter(loopNoise(n, 61), 'bp', (p) => 520 * 2 ** (0.55 * Math.sin(2 * Math.PI * p) + 0.35 * Math.sin(2 * Math.PI * 3 * p + 1)), 1.6), b = loopFilter(loopNoise(n, 62), 'bp', (p) => 1250 * 2 ** (0.4 * Math.sin(2 * Math.PI * 2 * p + 2)), 2.2), c = loopFilter(loopNoise(n, 63), 'hp', 2600);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = i / n, flap = 0.5 + 0.5 * sin1(p * 45 + 0.12 * sin1(p * 4)); out[i] = a[i] * (1 + 0.3 * sin1(p * 5)) + b[i] * 0.5 * (1 + 0.4 * sin1(p * 7 + 0.3)) + c[i] * 0.05 * flap; }
    return normal(out, -5);
  },
  /** Boosting: a deep furry roar. */
  roar: (): Float32Array => {
    const n = secs(1.6), low = loopFilter(loopNoise(n, 71), 'lp', 190, 1.1), mid = loopFilter(loopNoise(n, 72), 'bp', (p) => 640 + 90 * Math.sin(2 * Math.PI * 2 * p), 0.9), air = loopFilter(loopNoise(n, 73), 'bp', 2400, 0.8), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = i / n, beat = 0.62 + 0.38 * sin1(p * 56); out[i] = Math.tanh((low[i] * 4.2 + mid[i] * 0.85) * beat * 1.4) + air[i] * 0.22; }
    return normal(loopFilter(out, 'hp', 45), -4);
  },
  /** Air past the ears. */
  wind: (): Float32Array => {
    const n = secs(4), a = loopFilter(loopNoise(n, 81), 'bp', (p) => 420 * 2 ** (0.4 * Math.sin(2 * Math.PI * p + 0.6) + 0.25 * Math.sin(2 * Math.PI * 5 * p)), 0.6), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = i / n; out[i] = a[i] * (1 + 0.25 * sin1(p * 3) + 0.15 * sin1(p * 11)); }
    return normal(loopFilter(out, 'lp', 3500), -5);
  },
} satisfies Record<string, () => Float32Array>;
export type CatLoop = keyof typeof CAT_LOOPS;

// ----------------------------------------------------------------------------------------------------- footsteps

export const STEP_TAKES = 4;
/** One paw on one kind of floor. Pads are soft: a small thump first, and then whatever the floor has to say about it. */
export function footstepSound(foot: FootSound, take: number): Float32Array {
  const seed = take * 41 + foot.length * 7 + foot.charCodeAt(1), s = new Sound(foot === 'keys' ? 0.9 : 0.26, seed), v = (k: number): number => 1 + k * s.rnd();
  const thump = (f: number, a: number, d = 0.05): void => { s.tone(0, 0.09, { f: (t) => f * v0 * (1 + 0.35 * Math.exp(-t / 0.012)), a: ad(0.003, d, a) }); };
  const v0 = v(0.07);
  const grains = (count: number, span: number, lo: number, hi: number, a: number, len = 0.008): void => {
    for (let i = 0; i < count; i++) { const t = span * ((i + 0.5 + 0.5 * s.rnd()) / count) ** 1.3; s.air(t, len * 2, { a: ad(0.0005, len, a * (0.5 + 0.5 * Math.abs(s.rnd())) * (1 - (0.6 * t) / span)), bp: lo * (hi / lo) ** Math.abs(s.rnd()), q: 1.6 }); }
  };
  switch (foot) {
    case 'wood': thump(150, 0.7); s.ring(0.001, [[285 * v0, 0.4, 0.05], [512 * v0, 0.24, 0.035], [930 * v0, 0.1, 0.02]]); s.air(0, 0.02, { a: ad(0.0008, 0.01, 0.14), bp: 1500 }); break;
    case 'tile': thump(180, 0.45, 0.035); s.ring(0.001, [[1450 * v0, 0.16, 0.018], [2650 * v0, 0.15, 0.014], [4300 * v0, 0.05, 0.009]]); s.air(0, 0.02, { a: ad(0.0005, 0.008, 0.2), bp: 2600, q: 0.9 }); break;
    case 'stone': thump(165, 0.6, 0.04); s.air(0, 0.04, { a: ad(0.001, 0.022, 0.3), bp: 1100 * v0, q: 1 }); s.ring(0, [[620 * v0, 0.12, 0.02]]); break;
    case 'grass': thump(120, 0.42); s.air(0.002, 0.1, { a: curve([0, 0], [0.012, 0.42], [0.04, 0.18], [0.09, 0]), bp: 3300 * v0, q: 0.7, lp: 7500 }); grains(4, 0.06, 2500, 6000, 0.16, 0.006); break;
    case 'dirt': thump(125, 0.75, 0.06); s.air(0, 0.07, { a: ad(0.002, 0.045, 0.3), bp: 700 * v0, q: 0.7 }); grains(4, 0.05, 1200, 2800, 0.14); break;
    case 'sand': thump(110, 0.4, 0.05); s.air(0, 0.13, { a: curve([0, 0], [0.018, 0.45], [0.05, 0.25], [0.12, 0]), bp: 2300 * v0, q: 0.6, lp: 6500 }); break;
    case 'metal': thump(170, 0.4, 0.035); s.ring(0.001, metal(700 + take, 9, 420, 4800, 0.2, -0.35), 0.17); s.air(0, 0.012, { a: ad(0.0005, 0.006, 0.14), bp: 3200 }); break;
    case 'carpet': thump(115, 0.75, 0.055); s.air(0, 0.06, { a: ad(0.004, 0.035, 0.12), lp: 1500 }); break;
    case 'paper': thump(140, 0.4, 0.04); s.air(0, 0.03, { a: ad(0.0008, 0.02, 0.24), bp: 1900 * v0, q: 0.8 }); grains(7, 0.07, 1800, 6500, 0.3, 0.004); break;
    case 'glass': thump(190, 0.35, 0.03); s.ring(0.001, [[1890 * v0, 0.15, 0.12], [3120 * v0, 0.1, 0.09], [4710 * v0, 0.05, 0.05]]); s.air(0, 0.01, { a: ad(0.0004, 0.005, 0.12), bp: 3800 }); break;
    case 'snow': thump(115, 0.4, 0.05); grains(13, 0.1, 1300, 4200, 0.42, 0.006); s.air(0, 0.1, { a: curve([0, 0], [0.02, 0.2], [0.09, 0]), bp: 1700, q: 0.7 }); break;
    case 'water':
      thump(130, 0.3, 0.04); s.air(0, 0.15, { a: curve([0, 0], [0.008, 0.45], [0.05, 0.16], [0.14, 0]), bp: 2100 * v0, q: 0.7, lp: 6000 });
      for (let i = 0; i < 3; i++) { const f = 620 * (1 + 0.6 * Math.abs(s.rnd())), at = 0.02 + 0.035 * i + 0.01 * s.rnd(); s.tone(at, 0.06, { f: (t) => f * (1 + 9 * t), a: ad(0.003, 0.035, 0.2) }); }
      break;
    case 'cloth': thump(105, 0.6, 0.06); s.air(0, 0.09, { a: curve([0, 0], [0.012, 0.32], [0.08, 0]), bp: 900 * v0, q: 0.6, lp: 3200 }); break;
    case 'yarn': thump(125, 0.62, 0.06); s.air(0, 0.07, { a: curve([0, 0], [0.014, 0.2], [0.065, 0]), bp: 1300 * v0, q: 0.8, lp: 3000 }); s.tone(0.004, 0.06, { f: (t) => 420 * v0 * (1 + 2 * t), a: ad(0.008, 0.045, 0.06), wave: 'tri' }); break;
    case 'leaves': thump(115, 0.35, 0.04); grains(12, 0.12, 2200, 7500, 0.42, 0.005); break;
    case 'keys': // a felt hammer on the middle C, and the wood behind it; which key it is, audio.ts decides
      s.ring(0.002, Array.from({ length: 7 }, (_, i): [number, number, number] => { const n = i + 1; return [261.63 * n * Math.sqrt(1 + 0.0005 * n * n), (0.42 * v(0.08)) / n ** 1.25, 0.62 / n ** 0.75]; })); thump(140, 0.2, 0.03); s.air(0, 0.014, { a: ad(0.0006, 0.007, 0.08), lp: 2600 }); break;
    case 'neon': { // the floor hums a note of its own: pentatonic, so any patter becomes a tune
      const f = [523.25, 587.33, 659.25, 783.99][take % 4];
      thump(140, 0.35, 0.04); s.tone(0.001, 0.22, { f, a: ad(0.002, 0.16, 0.22), wave: 'tri' }); s.fm(0.001, 0.2, { f: f * 2, a: ad(0.001, 0.12, 0.12), ratio: 3.5, index: (t) => 1.2 * Math.exp(-t / 0.03) }); break;
    }
  }
  const x = s.out();
  fades(x, 0.0008, 0.004);
  // every floor equally loud, whether it clicks (all peak) or rustles (none)
  scale(x, Math.min(db(-25 - loudness(x).momentary), db(-7) / Math.max(1e-6, peak(x))));
  return x;
}

// ------------------------------------------------------------------------------------------------ one cat, live

export interface Point { x: number; y: number; z: number }
/** What the game tells us about a cat, once per frame. `drift` may be signed; `boost`, `glide` and `wall` are amounts, 0..1. */
export interface CatState { pos: Point; speed01: number; drift: number; tier: number; wall: number; glide: number; boost: number; local: boolean; voice: CatVoice }
/** How something sounds from where the players are. */
export interface Heard { gain: number; pan: number; cutoff: number }
/** What a cat needs from the engine it plays in. Loops are null until they have been rendered. */
export interface CatStage {
  ctx: BaseAudioContext;
  out: AudioNode;
  own: number; // level of the players' own cats: less for each when several share the speakers
  loop(name: CatLoop): AudioBuffer | null;
  purr(voice: CatVoice, running: boolean): AudioBuffer | null;
  hear(pos: Point): Heard;
}

/** A loop that only runs while it can be heard. */
class Layer {
  private ctx: BaseAudioContext;
  private gain: GainNode; private lp: BiquadFilterNode;
  private src: AudioBufferSourceNode | null = null; private buffer: AudioBuffer | null = null;
  private level = 0; private rate = 1; private cut = 0; private quietSince = 0;
  constructor(ctx: BaseAudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.gain = ctx.createGain(); this.gain.gain.value = 0;
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 0.4;
    this.lp.connect(this.gain); this.gain.connect(out);
  }
  /** Parameters only move when the difference can be heard, and always glide: this is called for every layer in every frame. */
  set(buffer: AudioBuffer | null, level: number, rate: number, cut: number): void {
    const t = this.ctx.currentTime;
    if (level < 0.004 || !buffer) {
      if (this.level > 0) { this.gain.gain.setTargetAtTime(0, t, 0.06); this.level = 0; this.quietSince = t; }
      else if (this.src && t - this.quietSince > 1) this.halt();
      return;
    }
    if (!this.src || this.buffer !== buffer) {
      this.halt();
      const s = this.src = this.ctx.createBufferSource();
      s.buffer = this.buffer = buffer; s.loop = true; s.playbackRate.value = this.rate = rate; this.lp.frequency.value = this.cut = cut;
      s.connect(this.lp);
      s.start(t, Math.random() * buffer.duration); // eight cats must not purr in step
    }
    if (Math.abs(level - this.level) > 0.03 * this.level + 0.002) { this.gain.gain.setTargetAtTime(level, t, level > this.level ? 0.03 : 0.08); this.level = level; }
    if (Math.abs(rate - this.rate) > 0.004) { this.src.playbackRate.setTargetAtTime(rate, t, 0.05); this.rate = rate; }
    if (Math.abs(cut - this.cut) > 0.04 * this.cut) { this.lp.frequency.setTargetAtTime(cut, t, 0.05); this.cut = cut; }
  }
  halt(): void { if (!this.src) return; this.src.stop(); this.src.disconnect(); this.src = this.buffer = null; this.level = 0; }
}

const LAYERS = ['idle', 'run', 'scrabble', 'charge', 'claws', 'glide', 'roar', 'wind'] as const;
type LayerName = (typeof LAYERS)[number];
const ramp = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HERE: Heard = { gain: 1, pan: 0, cutoff: 20000 };

/** The engine note of one cat. Your own is clear and complete; the others are heard from where they are, and only their loud parts. */
export class CatSound {
  private stage: CatStage;
  private bus: GainNode; private far: BiquadFilterNode; private pan: StereoPannerNode;
  private layers: Partial<Record<LayerName, Layer>> = {}; // made when first needed: most cats never glide
  private level = -1; private side = 0; private cut = 20000; private fresh = -1; private silent = true;

  constructor(stage: CatStage) {
    const { ctx } = this.stage = stage;
    this.bus = ctx.createGain(); this.bus.gain.value = 0;
    this.far = ctx.createBiquadFilter(); this.far.type = 'lowpass'; this.far.frequency.value = 20000; this.far.Q.value = 0.3;
    this.pan = ctx.createStereoPanner();
    this.bus.connect(this.far); this.far.connect(this.pan); this.pan.connect(stage.out);
  }

  private layer(name: LayerName, buffer: AudioBuffer | null, level: number, rate: number, cut: number): void {
    const l = this.layers[name];
    if (l) l.set(buffer, level, rate, cut);
    else if (level >= 0.004) (this.layers[name] = new Layer(this.stage.ctx, this.bus)).set(buffer, level, rate, cut);
  }

  set(o: CatState): void {
    const { stage } = this, t = stage.ctx.currentTime, h = o.local ? HERE : stage.hear(o.pos), level = o.local ? stage.own : h.gain * 0.52; // seven rivals together stay below your own
    if (level < 0.015) { if (!this.silent) this.stop(); return; }
    this.silent = false;
    // Whoever stops talking to us has paused or crashed: every call also books a fade-out a moment later, and the next call cancels it.
    if (Math.abs(level - this.level) > 0.03 * this.level || t - this.fresh > 0.1) {
      const g = this.bus.gain;
      g.cancelScheduledValues(t); g.setTargetAtTime(level, t, 0.05); g.setTargetAtTime(0, t + 0.35, 0.12);
      this.level = level; this.fresh = t;
    }
    if (Math.abs(h.pan - this.side) > 0.02) { this.pan.pan.setTargetAtTime(h.pan, t, 0.05); this.side = h.pan; }
    if (Math.abs(h.cutoff - this.cut) > 0.05 * this.cut) { this.far.frequency.setTargetAtTime(h.cutoff, t, 0.05); this.cut = h.cutoff; }

    const s = Math.min(1.7, Math.max(0, o.speed01)), run = ramp(0.06, 0.45, s), drift = Math.min(1, Math.abs(o.drift)), wall = Math.min(1, Math.abs(o.wall)), boost = Math.min(1, o.boost), air = Math.min(1, o.glide), tier = Math.min(3, o.tier);
    this.layer('idle', stage.purr(o.voice, false), 0.3 * (1 - run), 0.92 + 0.35 * s, 1500 + 2500 * s);
    this.layer('run', stage.purr(o.voice, true), run * (0.15 + 0.075 * Math.min(1.2, s) + 0.09 * boost) * (1 - 0.4 * air), 0.82 + 0.5 * s + 0.1 * boost, 600 + 2000 * s ** 1.5 + 1500 * boost);
    this.layer('scrabble', stage.loop('scrabble'), drift * ramp(0.1, 0.5, s) * (0.14 + 0.04 * tier), 0.88 + 0.15 * tier, 3800 + 2200 * tier);
    this.layer('claws', stage.loop('claws'), wall * 0.3, 0.75 + 0.4 * s, 9000);
    this.layer('roar', stage.loop('roar'), boost * 0.26, 0.85 + 0.25 * s, 900 + 3200 * boost);
    if (!o.local) return;
    this.layer('charge', stage.loop('charge'), tier > 0 && drift > 0.05 ? 0.03 + 0.025 * tier : 0, tier < 2 ? 1 : tier < 3 ? 4 / 3 : 3 / 2, 5000);
    this.layer('glide', stage.loop('glide'), air * 0.34, 0.8 + 0.3 * s, 3500 + 3000 * s);
    this.layer('wind', stage.loop('wind'), 0.13 * ramp(0.4, 1.5, s), 0.75 + 0.5 * s, 700 + 2300 * s);
  }

  stop(): void {
    if (this.silent) return;
    this.silent = true; this.level = -1; this.fresh = -1;
    const t = this.stage.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t); this.bus.gain.setTargetAtTime(0, t, 0.06);
    for (const name of LAYERS) this.layers[name]?.set(null, 0, 1, 1000);
  }
  /** Called a few times a second so that loops nobody hears any more are really switched off. */
  rest(): void { if (this.silent) for (const name of LAYERS) this.layers[name]?.set(null, 0, 1, 1000); }
}
