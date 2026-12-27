// Drum kits and hand percussion, all synthesised. Every kit answers to the same piece names, so a groove can move from one kit to
// another by changing a single word; a piece a kit does not have of its own comes from the shared percussion box.
import { SR, Noise, ad, amp, curve, filt, pts, scale, xpts, type Mode } from './dsp.ts';
import { Sound, hits, metal } from './sound.ts';
import type { FxSpec } from './fx.ts';
import { clinic } from './haunts.ts';

export interface Hit { vel: number; seed: number }
type Drum = (h: Hit) => Float32Array;

/** The names every kit understands. */
export const PIECES = {
  kick: 'bass drum', snare: 'snare', rim: 'rimshot / side stick', clap: 'hand clap', snap: 'finger snap',
  hat: 'closed hi-hat', ohat: 'open hi-hat', phat: 'hi-hat closed with the foot', ride: 'ride cymbal', bell: 'bell of the ride', crash: 'crash cymbal', splash: 'small quick cymbal',
  tomL: 'low tom', tomM: 'middle tom', tomH: 'high tom',
  shaker: 'shaker', tamb: 'tambourine', cow: 'cowbell', tri: 'triangle', claves: 'claves', woodH: 'high wood block', woodL: 'low wood block',
  congaH: 'high conga, open', congaL: 'low conga, open', congaS: 'conga slap', bongoH: 'high bongo', bongoL: 'low bongo',
  guiro: 'scraped gourd', sleigh: 'sleigh bells', swish: 'brush stirred across the snare', roll: 'short snare roll, swelling',
} as const;
export type Piece = keyof typeof PIECES;

export interface Kit {
  about: string;
  pieces: Partial<Record<Piece, Drum>>;
  fx?: FxSpec;
  rev: number;
  human: [number, number];
  level?: number; // dB
}

const v01 = (h: Hit): number => 0.12 + 0.88 * h.vel ** 1.35; // loudness
const R = (h: Hit, k: number): number => new Noise(h.seed * 53 + k).next();

// ---------------------------------------------------------------------------------------------- building blocks

const sineKick = (h: Hit, o: { from: number; to: number; drop: number; len: number; click: number; clickHz: number; drive?: number; body?: Mode[] }): Float32Array => {
  const s = new Sound(o.len + 0.05, h.seed), g = v01(h);
  s.tone(0, o.len, { f: (t) => o.to + (o.from - o.to) * Math.exp(-t / o.drop) * (0.6 + 0.4 * h.vel), a: ad(0.0012, o.len, g) });
  if (o.body) s.ring(0, o.body, g);
  s.air(0, 0.03, { a: ad(0.0004, 0.012, o.click * h.vel), lp: o.clickHz, hp: 300 });
  if (o.drive) s.all({ drive: o.drive });
  return s.out();
};

const skinSnare = (h: Hit, o: { modes: Mode[]; wires: number; wireLen: number; hz: number; crack: number; len?: number }): Float32Array => {
  const s = new Sound(o.len ?? 0.45, h.seed), g = v01(h), bend = 1 + 0.02 * R(h, 1);
  s.ring(0, o.modes.map(([f, a, d]): Mode => [f * bend, a, d]), g);
  s.air(0, o.wireLen * 1.3, { a: ad(0.0012, o.wireLen * (0.7 + 0.4 * h.vel), o.wires * g), color: 'white', hp: 900 + 500 * h.vel, lp: o.hz * (0.55 + 0.5 * h.vel) });
  s.air(0, 0.03, { a: ad(0.0003, 0.012, o.crack * h.vel ** 2), bp: 3300, q: 0.8 });
  return s.out();
};

const cymbal = (h: Hit, o: { n: number; lo: number; hi: number; decay: number; stick: number; wash: number; tilt?: number; swell?: number; id: number }): Float32Array => {
  const s = new Sound(o.decay * 1.15, h.seed), g = v01(h);
  const list = metal(o.id, o.n, o.lo, o.hi, o.decay, o.tilt ?? 0).map(([f, a, d], i): Mode => [f, a * (1 + 0.35 * R(h, i)), d]);
  s.ring(0, list, (g * 0.9) / Math.sqrt(o.n));
  s.air(0, o.decay, { a: (t) => g * o.wash * Math.exp((-6.9 * t) / (o.decay * 0.75)) * (o.swell ? 1 - Math.exp(-t / o.swell) : 1), hp: 4800, lp: 12500 });
  s.air(0, 0.02, { a: ad(0.0003, 0.008, o.stick * h.vel), bp: 5200, q: 0.7 });
  if (o.swell) s.all({ am: (t) => 1 - 0.65 * Math.exp(-t / o.swell!) });
  return s.out();
};

const drumSkin = (h: Hit, f: number, len: number, o: { drop?: number; stick?: number; stickHz?: number; over?: number; rattle?: number } = {}): Float32Array => {
  // a round membrane does not ring in harmonics: these ratios are what makes it a drum and not a bass
  const s = new Sound(len * 1.15, h.seed), g = v01(h), over = o.over ?? 0.35, dr = o.drop ?? 0.18;
  s.tone(0, len, { f: (t) => f * (1 + dr * h.vel * Math.exp(-t / 0.035)), a: ad(0.0012, len, g) });
  s.ring(0, [[f * 1.59, over, len * 0.45], [f * 2.14, over * 0.6, len * 0.32], [f * 2.3, over * 0.35, len * 0.28], [f * 2.65, over * 0.35, len * 0.22], [f * 3.16, over * 0.2, len * 0.15]], g * (0.5 + 0.5 * h.vel));
  s.air(0, 0.03, { a: ad(0.0005, 0.014, (o.stick ?? 0.25) * h.vel), lp: o.stickHz ?? 2600, hp: 200 });
  if (o.rattle) s.air(0.002, 0.12, { a: ad(0.002, 0.1, o.rattle * g), hp: 1800, lp: 7000 });
  return s.out();
};

const blip = (h: Hit, list: Mode[], click: number, hz: number, len = 0.02): Float32Array => {
  const s = new Sound(Math.max(...list.map((m) => m[2])) * 1.2 + 0.02, h.seed), g = v01(h);
  s.ring(0, list.map(([f, a, d], i): Mode => [f * (1 + 0.004 * R(h, i)), a, d]), g);
  s.air(0, len, { a: ad(0.0003, len * 0.7, click * h.vel), bp: hz, q: 0.8 });
  return s.out();
};

// ------------------------------------------------------------------------------------------------ percussion box

const box: Record<Piece, Drum> = {
  kick: (h) => sineKick(h, { from: 125, to: 54, drop: 0.028, len: 0.32, click: 0.35, clickHz: 3200, body: [[92, 0.2, 0.12], [178, 0.1, 0.06]] }),
  snare: (h) => skinSnare(h, { modes: [[186, 0.55, 0.16], [331, 0.36, 0.11], [487, 0.12, 0.07]], wires: 0.62, wireLen: 0.19, hz: 9000, crack: 0.4 }),
  rim: (h) => blip(h, [[1720, 0.6, 0.035], [2480, 0.35, 0.025], [420, 0.4, 0.045]], 0.4, 3200, 0.01),
  clap: (h) => {
    const s = new Sound(0.35, h.seed), g = v01(h), j = 0.0015 * R(h, 1);
    s.air(0, 0.05, { a: hits(0.012, [0, 0.8], [0.0095 + j, 0.7], [0.0205 - j, 0.85], [0.0305, 1]), bp: 1250, q: 1.1 });
    s.air(0.03, 0.3, { a: ad(0.001, 0.2, 0.55), bp: 1500, q: 0.8 });
    s.all({ hp: 500 });
    const x = s.out(); scale(x, 1.6 * g); return x;
  },
  snap: (h) => {
    const s = new Sound(0.2, h.seed), g = v01(h);
    // the finger slides (a breath of noise), then smacks the palm
    s.air(0, 0.02, { a: pts([0, 0], [0.012, 0.05], [0.014, 0]), hp: 3000 });
    s.air(0.014, 0.05, { a: ad(0.0004, 0.022, 0.9), bp: 2350 * (1 + 0.05 * R(h, 1)), q: 2.2 });
    s.ring(0.014, [[1180, 0.4, 0.045], [2420, 0.35, 0.035], [3900, 0.14, 0.02]], 1);
    s.air(0.02, 0.15, { a: ad(0.002, 0.11, 0.07), bp: 2000, q: 0.9 });
    const x = s.out(); scale(x, 0.95 * g); return x;
  },
  hat: (h) => cymbal(h, { n: 26, lo: 3400, hi: 13500, decay: 0.055 + 0.03 * h.vel, stick: 0.3, wash: 0.32, tilt: 0.2, id: 11 }),
  ohat: (h) => cymbal(h, { n: 34, lo: 3000, hi: 13500, decay: 0.55, stick: 0.25, wash: 0.26, tilt: 0.15, id: 11 }),
  phat: (h) => cymbal(h, { n: 22, lo: 2600, hi: 9000, decay: 0.05, stick: 0.08, wash: 0.2, id: 12 }),
  ride: (h) => {
    const s = new Sound(1.7, h.seed), g = v01(h);
    s.ring(0, metal(21, 32, 560, 9500, 1.15, 0.3).map(([f, a, d], i): Mode => [f, a * (1 + 0.3 * R(h, i)), d]), (0.34 * g) / Math.sqrt(32));
    s.ring(0, [[3150, 0.2, 0.28], [4720, 0.16, 0.2], [6300, 0.1, 0.13], [2210, 0.1, 0.3]], g); // the "ping"
    s.air(0, 0.9, { a: ad(0.002, 0.7, 0.05 * g), hp: 5200, lp: 11000 });
    s.air(0, 0.015, { a: ad(0.0003, 0.006, 0.4 * h.vel), bp: 4300, q: 0.8 });
    return s.out();
  },
  bell: (h) => blip(h, [[1240, 0.34, 0.7], [2090, 0.3, 0.55], [3130, 0.26, 0.4], [4550, 0.16, 0.25], [6100, 0.1, 0.15], [805, 0.12, 0.5]], 0.3, 4800, 0.01),
  crash: (h) => cymbal(h, { n: 56, lo: 460, hi: 13000, decay: 1.8, stick: 0.2, wash: 0.4, tilt: 0.28, swell: 0.012, id: 31 }),
  splash: (h) => cymbal(h, { n: 38, lo: 900, hi: 13500, decay: 0.7, stick: 0.2, wash: 0.3, swell: 0.006, id: 33 }),
  tomL: (h) => drumSkin(h, 88, 0.5), tomM: (h) => drumSkin(h, 122, 0.42), tomH: (h) => drumSkin(h, 168, 0.34),
  shaker: (h) => {
    const s = new Sound(0.13, h.seed), g = v01(h), n = 0.05 + 0.03 * (1 - h.vel);
    s.air(0, 0.12, { a: curve([0, 0], [n * 0.5, 0.35], [n, 1], [n + 0.018, 0.25], [0.11, 0]), hp: 3800, lp: 10500 });
    const x = s.out(); scale(x, 0.5 * g); return x;
  },
  tamb: (h) => {
    const s = new Sound(0.3, h.seed), g = v01(h);
    s.ring(0.001, metal(41, 20, 4300, 12500, 0.17, 0), (0.9 * g) / Math.sqrt(20));
    s.ring(0.012, metal(42, 14, 4800, 12000, 0.12, 0), (0.5 * g) / Math.sqrt(14));
    s.air(0, 0.1, { a: ad(0.002, 0.08, 0.2 * g), hp: 5000, lp: 12000 });
    s.ring(0, [[310, 0.12, 0.05]], g);
    return s.out();
  },
  cow: (h) => {
    const s = new Sound(0.35, h.seed), g = v01(h);
    s.tone(0, 0.32, { f: 562, a: ad(0.0008, 0.24, 0.3 * g), wave: 'square', bp: 900, q: 0.8 });
    s.tone(0, 0.32, { f: 845, a: ad(0.0008, 0.28, 0.3 * g), wave: 'square', bp: 1100, q: 0.8 });
    s.air(0, 0.01, { a: ad(0.0003, 0.005, 0.2 * h.vel), bp: 3000 });
    return s.out();
  },
  tri: (h) => blip(h, [[1310, 0.05, 1.2], [2960, 0.22, 1.7], [5180, 0.3, 1.5], [7650, 0.18, 1.1], [10400, 0.1, 0.7]], 0.12, 9000, 0.006),
  claves: (h) => blip(h, [[2510, 0.8, 0.05], [5100, 0.12, 0.02]], 0.12, 4000, 0.006),
  woodH: (h) => blip(h, [[1180, 0.7, 0.06], [2360, 0.22, 0.035], [3900, 0.08, 0.02]], 0.2, 3000, 0.008),
  woodL: (h) => blip(h, [[790, 0.75, 0.075], [1620, 0.22, 0.04], [2900, 0.08, 0.02]], 0.2, 2400, 0.008),
  congaH: (h) => drumSkin(h, 262, 0.3, { drop: 0.05, stick: 0.3, stickHz: 1900, over: 0.22 }),
  congaL: (h) => drumSkin(h, 188, 0.38, { drop: 0.05, stick: 0.3, stickHz: 1600, over: 0.22 }),
  congaS: (h) => { const s = new Sound(0.16, h.seed), g = v01(h); s.ring(0, [[310, 0.25, 0.05], [890, 0.3, 0.05], [1530, 0.25, 0.04], [2350, 0.16, 0.03]], g); s.air(0, 0.05, { a: ad(0.0004, 0.03, 0.55 * g), bp: 2300, q: 0.8 }); return s.out(); },
  bongoH: (h) => drumSkin(h, 415, 0.17, { drop: 0.04, stick: 0.35, stickHz: 3500, over: 0.3 }),
  bongoL: (h) => drumSkin(h, 305, 0.22, { drop: 0.04, stick: 0.32, stickHz: 3000, over: 0.3 }),
  guiro: (h) => {
    const s = new Sound(0.28, h.seed), g = v01(h), len = 0.2, teeth = (t: number): number => (t > len ? 0 : (0.3 + t / len) * Math.max(0, Math.sin(2 * Math.PI * (60 * t + 130 * t * t))) ** 5);
    s.air(0, 0.24, { a: (t) => teeth(t) * g, bp: 2600, q: 1.4 });
    s.air(0, 0.24, { a: (t) => teeth(t) * g * 0.7, bp: 4800, q: 2 });
    const x = s.out(); scale(x, 1.5); return x;
  },
  sleigh: (h) => {
    const s = new Sound(0.45, h.seed), g = v01(h);
    for (let i = 0; i < 5; i++) s.ring(0.004 + i * 0.013 + 0.004 * R(h, i), metal(60 + i, 8, 3900, 11500, 0.28, -0.1), (0.42 * g * (1 - i * 0.13)) / Math.sqrt(8));
    return s.out();
  },
  swish: (h) => {
    const s = new Sound(0.42, h.seed), g = v01(h), w = new Noise(h.seed), flutter: number[] = Array.from({ length: 40 }, () => 0.72 + 0.28 * w.next());
    s.air(0, 0.4, { a: (t) => g * curve([0, 0], [0.13, 0.75], [0.2, 1], [0.38, 0])(t) * flutter[Math.min(39, Math.floor(t * 95))], color: 'pink', bp: (t) => 2100 + 2300 * Math.sin((Math.PI * t) / 0.4), q: 0.7 });
    const x = s.out(); scale(x, 0.62); return x;
  },
  roll: (h) => {
    const s = new Sound(0.75, h.seed), g = v01(h);
    for (let i = 0; i < 14; i++) s.add(i * 0.036 + 0.003 * R(h, i), box.snare({ vel: 0.18 + (0.6 * i) / 13, seed: h.seed + i }), g * (0.35 + (0.65 * i) / 13));
    return s.out();
  },
};

// -------------------------------------------------------------------------------------------------------- kits

const brush: Kit = {
  about: 'jazz trio, brushes: swish, soft taps, dark ride, feathered kick. Play the swish under everything.',
  rev: 0.12, human: [7, 0.1], fx: { high: -1.5 },
  pieces: {
    kick: (h) => sineKick(h, { from: 96, to: 58, drop: 0.03, len: 0.3, click: 0.12, clickHz: 1200, body: [[104, 0.22, 0.14], [172, 0.12, 0.08]] }),
    snare: (h) => { // a brush tap: bristles land over a few milliseconds, so there is no hard edge
      const s = new Sound(0.24, h.seed), g = v01(h);
      s.ring(0.002, [[196, 0.32, 0.12], [348, 0.18, 0.08]], g);
      s.air(0, 0.2, { a: (t) => g * (hits(0.03, [0, 0.35], [0.003, 0.5], [0.0065, 0.6])(t) + ad(0.004, 0.13, 0.34)(t)), hp: 700, lp: 5200 + 3000 * h.vel });
      return s.out();
    },
    ride: (h) => { const x = box.ride(h); filt(x, 'lp', 8200, 0.7); return x; },
    crash: (h) => { const x = box.crash({ ...h, vel: h.vel * 0.8 }); filt(x, 'lp', 8800, 0.7); return x; },
  },
};

const funk: Kit = {
  about: 'tight and dry: snappy snare, short kick, crisp hats, ghost notes welcome.',
  rev: 0.07, human: [4, 0.08], fx: { drive: 0.16 },
  pieces: {
    kick: (h) => sineKick(h, { from: 160, to: 60, drop: 0.02, len: 0.22, click: 0.55, clickHz: 4200, body: [[118, 0.25, 0.07]] }),
    snare: (h) => skinSnare(h, { modes: [[222, 0.5, 0.11], [392, 0.34, 0.08], [588, 0.16, 0.05]], wires: 0.6, wireLen: 0.13, hz: 11000, crack: 0.6, len: 0.3 }),
  },
};

const rock: Kit = {
  about: 'big room: heavy kick, cracking snare, washy cymbals. Chases and finales.',
  rev: 0.2, human: [5, 0.06], fx: { drive: 0.22 },
  pieces: {
    kick: (h) => sineKick(h, { from: 150, to: 50, drop: 0.026, len: 0.36, click: 0.7, clickHz: 5000, drive: 1.6, body: [[84, 0.3, 0.12]] }),
    snare: (h) => skinSnare(h, { modes: [[178, 0.7, 0.22], [318, 0.4, 0.15], [462, 0.16, 0.1]], wires: 0.75, wireLen: 0.27, hz: 9500, crack: 0.6, len: 0.5 }),
    tomL: (h) => drumSkin(h, 74, 0.7, { stick: 0.4 }), tomM: (h) => drumSkin(h, 102, 0.6, { stick: 0.4 }), tomH: (h) => drumSkin(h, 142, 0.5, { stick: 0.4 }),
  },
};

const electro: Kit = {
  about: 'drum machine: booming kick, snappy clap-snare, ticking hats, laser toms.',
  rev: 0.08, human: [0, 0.03], level: -1,
  pieces: {
    kick: (h) => sineKick(h, { from: 210, to: 49, drop: 0.021, len: 0.55, click: 0.35, clickHz: 6000, drive: 1.8 }),
    snare: (h) => { const s = new Sound(0.32, h.seed), g = v01(h); s.tone(0, 0.2, { f: (t) => 185 + 120 * Math.exp(-t / 0.012), a: ad(0.0008, 0.13, 0.6 * g) }); s.tone(0, 0.15, { f: 330, a: ad(0.0008, 0.09, 0.3 * g) }); s.air(0, 0.3, { a: ad(0.0008, 0.2, 0.55 * g), hp: 1500, lp: 11500 }); return s.out(); },
    hat: (h) => machineHat(h, 0.045), ohat: (h) => machineHat(h, 0.33), phat: (h) => machineHat(h, 0.03),
    tomL: (h) => sineKick(h, { from: 190, to: 82, drop: 0.09, len: 0.4, click: 0.1, clickHz: 4000 }), tomM: (h) => sineKick(h, { from: 280, to: 124, drop: 0.08, len: 0.34, click: 0.1, clickHz: 4000 }), tomH: (h) => sineKick(h, { from: 400, to: 178, drop: 0.07, len: 0.28, click: 0.1, clickHz: 4000 }),
    rim: (h) => blip(h, [[1670, 0.7, 0.03], [455, 0.5, 0.03]], 0.2, 4000, 0.006),
  },
};
function machineHat(h: Hit, d: number): Float32Array {
  const s = new Sound(d * 1.3 + 0.01, h.seed), g = v01(h);
  for (const f of [2050, 3063, 3650, 5228, 5400, 8000]) s.tone(0, d * 1.2, { f, a: ad(0.0005, d, 0.16 * g), wave: 'square', phase: Math.abs(R(h, f)) });
  s.air(0, d * 1.2, { a: ad(0.0005, d, 0.14 * g) });
  s.all({ hp: 7200 });
  return s.out();
}

const breaks: Kit = {
  about: 'a dusty sampled breakbeat: crunchy, compressed, best chopped into busy sixteenths.',
  rev: 0.08, human: [5, 0.1], fx: { crush: 0.3, drive: 0.42, high: -1 }, level: -2,
  pieces: {
    kick: (h) => sineKick(h, { from: 145, to: 62, drop: 0.022, len: 0.24, click: 0.6, clickHz: 3600, drive: 2, body: [[130, 0.3, 0.08]] }),
    snare: (h) => skinSnare(h, { modes: [[236, 0.6, 0.12], [405, 0.36, 0.09]], wires: 0.8, wireLen: 0.17, hz: 8200, crack: 0.5, len: 0.34 }),
    ride: (h) => { const x = box.ride(h); filt(x, 'hp', 900, 0.7); return x; },
  },
};

const toy: Kit = {
  about: 'cardboard boxes, rice shakers, paper bags and one tin can. Small, dry, adorable.',
  rev: 0.05, human: [9, 0.14],
  pieces: {
    kick: (h) => { const s = new Sound(0.2, h.seed), g = v01(h); s.tone(0, 0.14, { f: (t) => 92 + 60 * Math.exp(-t / 0.012), a: ad(0.001, 0.1, 0.8 * g) }); s.ring(0, [[168, 0.35, 0.06], [246, 0.24, 0.05], [412, 0.12, 0.035]], g); s.air(0, 0.05, { a: ad(0.001, 0.035, 0.4 * g), lp: 900 }); return s.out(); },
    snare: (h) => { const s = new Sound(0.2, h.seed), g = v01(h); s.ring(0, [[335, 0.35, 0.05], [520, 0.2, 0.04]], g); s.air(0, 0.12, { a: (t) => g * (ad(0.0008, 0.05, 0.6)(t) + 0.25 * hits(0.02, [0.02, 1], [0.037, 0.7], [0.055, 0.4])(t)), bp: 2300, q: 0.6 }); return s.out(); },
    hat: (h) => { const s = new Sound(0.07, h.seed), g = v01(h); s.air(0, 0.06, { a: ad(0.003, 0.035, 0.4 * g), hp: 4200, lp: 9000 }); return s.out(); },
    ohat: (h) => box.shaker(h), phat: (h) => blip(h, [[610, 0.4, 0.03]], 0.25, 2600, 0.01),
    ride: (h) => blip(h, [[1420, 0.3, 0.12], [2610, 0.22, 0.09], [4100, 0.12, 0.06]], 0.2, 3500, 0.008), // a jam jar
    bell: (h) => blip(h, [[2093, 0.5, 0.5], [5700, 0.16, 0.2]], 0.1, 6000, 0.005),
    crash: (h) => { const s = new Sound(0.5, h.seed), g = v01(h), w = new Noise(h.seed); const crumple = Array.from({ length: 60 }, () => Math.max(0, w.next()) ** 2); s.air(0, 0.45, { a: (t) => g * 1.1 * crumple[Math.min(59, Math.floor(t * 130))] * Math.exp(-t * 5), hp: 1400, lp: 9000 }); return s.out(); },
    splash: (h) => toy.pieces.crash!({ vel: h.vel * 0.6, seed: h.seed }),
    cow: (h) => blip(h, [[812, 0.5, 0.14], [1277, 0.36, 0.1], [2160, 0.24, 0.08], [3480, 0.12, 0.05]], 0.25, 3000, 0.01), // the tin can
    tomL: (h) => drumSkin(h, 132, 0.13, { stick: 0.3, stickHz: 1200, over: 0.5 }), tomM: (h) => drumSkin(h, 181, 0.12, { stick: 0.3, stickHz: 1300, over: 0.5 }), tomH: (h) => drumSkin(h, 244, 0.1, { stick: 0.3, stickHz: 1500, over: 0.5 }),
  },
};

const kitchen: Kit = {
  about: 'the cupboard at breakfast: pots, lids, mugs, wooden spoons and a drawer of cutlery.',
  rev: 0.12, human: [6, 0.1],
  pieces: {
    kick: (h) => { const s = new Sound(0.3, h.seed), g = v01(h); s.tone(0, 0.2, { f: (t) => 74 + 46 * Math.exp(-t / 0.02), a: ad(0.001, 0.17, 0.85 * g) }); s.ring(0, [[151, 0.3, 0.09], [288, 0.2, 0.08], [447, 0.1, 0.06]], g); s.air(0, 0.03, { a: ad(0.0006, 0.018, 0.3 * g), lp: 1500 }); return s.out(); }, // the big stock pot, from below
    snare: (h) => { const s = new Sound(0.35, h.seed), g = v01(h); s.ring(0, [[418, 0.34, 0.16], [963, 0.26, 0.13], [1571, 0.2, 0.1], [2410, 0.14, 0.08], [3320, 0.1, 0.06]], g); s.air(0, 0.05, { a: ad(0.0004, 0.03, 0.5 * g), bp: 2600, q: 0.7 }); return s.out(); }, // spoon on frying pan
    rim: (h) => blip(h, [[548, 0.6, 0.045], [1030, 0.3, 0.03]], 0.4, 1900, 0.01), // chopping board
    hat: (h) => blip(h, [[5230, 0.18, 0.05], [7310, 0.16, 0.04], [9870, 0.1, 0.03], [3900, 0.1, 0.03]], 0.12, 7000, 0.006), // teaspoons
    ohat: (h) => { const s = new Sound(0.35, h.seed), g = v01(h); for (let i = 0; i < 4; i++) s.ring(i * 0.021 + 0.004 * R(h, i), metal(70 + i, 7, 2900, 9800, 0.17, -0.2), (0.45 * g) / Math.sqrt(7)); return s.out(); },
    ride: (h) => blip(h, [[1840, 0.34, 0.34], [3260, 0.22, 0.22], [5020, 0.14, 0.14]], 0.12, 5000, 0.005), // a mug, politely
    bell: (h) => blip(h, [[2637, 0.4, 0.8], [6420, 0.2, 0.45], [11000, 0.08, 0.2]], 0.08, 8000, 0.005), // wine glass
    crash: (h) => { const s = new Sound(1.6, h.seed), g = v01(h); s.ring(0, metal(81, 26, 520, 9000, 0.95, -0.25), (0.9 * g) / Math.sqrt(26)); s.all({ am: (t) => 0.72 + 0.28 * Math.sin(2 * Math.PI * (9 * t + 12 * t * t)) * Math.exp(-t * 1.2) }); return s.out(); }, // a lid wobbling to rest
    tomL: (h) => blip(h, [[196, 0.7, 0.34], [512, 0.24, 0.22], [905, 0.12, 0.14]], 0.2, 1500), tomM: (h) => blip(h, [[262, 0.7, 0.3], [690, 0.24, 0.2], [1210, 0.12, 0.12]], 0.2, 1700), tomH: (h) => blip(h, [[349, 0.7, 0.26], [905, 0.24, 0.17], [1590, 0.12, 0.1]], 0.2, 2000), // saucepans in three sizes
    cow: (h) => blip(h, [[698, 0.5, 0.3], [1494, 0.3, 0.22], [2587, 0.16, 0.15]], 0.2, 3000),
  },
};

const taiko: Kit = {
  about: 'Japanese drums: kick = o-daiko, snare = shime, rim = stick on wood, toms = nagado, clap = wooden clappers, hat = small hand cymbal.',
  rev: 0.3, human: [7, 0.07],
  pieces: {
    kick: (h) => { const s = new Sound(1.3, h.seed), g = v01(h); s.tone(0, 1.2, { f: (t) => 56 * (1 + 0.32 * h.vel * Math.exp(-t / 0.03)), a: ad(0.002, 1.05, g) }); s.ring(0, [[89, 0.45, 0.5], [120, 0.3, 0.36], [148, 0.18, 0.28], [201, 0.1, 0.2]], g); s.air(0, 0.06, { a: ad(0.0008, 0.035, 0.5 * h.vel), lp: 1100 }); return s.out(); },
    snare: (h) => drumSkin(h, 392, 0.17, { drop: 0.05, stick: 0.5, stickHz: 4200, over: 0.45 }),
    rim: (h) => blip(h, [[905, 0.6, 0.05], [1480, 0.4, 0.04], [2600, 0.2, 0.03]], 0.35, 2600, 0.01),
    tomL: (h) => drumSkin(h, 96, 0.75, { stick: 0.45, stickHz: 1500 }), tomM: (h) => drumSkin(h, 132, 0.6, { stick: 0.45, stickHz: 1700 }), tomH: (h) => drumSkin(h, 184, 0.45, { stick: 0.45, stickHz: 2000 }),
    clap: (h) => blip(h, [[1310, 0.6, 0.07], [2570, 0.4, 0.05], [4050, 0.2, 0.03]], 0.6, 3200, 0.012),
    hat: (h) => blip(h, [[2890, 0.24, 0.3], [4410, 0.2, 0.24], [6730, 0.14, 0.16], [9100, 0.08, 0.1]], 0.12, 7000, 0.006), ohat: (h) => blip(h, [[2890, 0.26, 1.1], [4410, 0.2, 0.9], [6730, 0.14, 0.6], [2903, 0.16, 1.1]], 0.12, 7000, 0.006),
    crash: (h) => { const s = new Sound(3, h.seed), g = v01(h); s.ring(0, metal(91, 34, 130, 5200, 2.3, -0.35), (1.3 * g) / Math.sqrt(34)); s.all({ am: (t) => 1 - 0.6 * Math.exp(-t / 0.09) }); return s.out(); }, // a gong
  },
};

const hands: Kit = {
  about: 'hand drums of the world: kick = darbuka "dum", snare = "tek", rim = "ka", hat = riq jingles, toms = frame drums, congas and bongos.',
  rev: 0.16, human: [7, 0.1],
  pieces: {
    kick: (h) => drumSkin(h, 82, 0.42, { drop: 0.12, stick: 0.2, stickHz: 900, over: 0.4 }),
    snare: (h) => { const s = new Sound(0.18, h.seed), g = v01(h); s.ring(0, [[455, 0.3, 0.07], [905, 0.4, 0.07], [1490, 0.28, 0.05], [2280, 0.18, 0.04]], g); s.air(0, 0.03, { a: ad(0.0004, 0.016, 0.45 * h.vel), bp: 3000, q: 0.8 }); return s.out(); },
    rim: (h) => { const s = new Sound(0.12, h.seed), g = v01(h); s.ring(0, [[620, 0.3, 0.05], [1180, 0.36, 0.045], [2100, 0.2, 0.03]], g * 0.8); s.air(0, 0.02, { a: ad(0.0004, 0.01, 0.3 * h.vel), bp: 2600 }); return s.out(); },
    hat: (h) => { const x = box.tamb(h); amp(x, (t) => Math.exp(-t * 16)); return x; }, ohat: (h) => box.tamb(h),
    tomL: (h) => drumSkin(h, 68, 0.8, { stick: 0.15, stickHz: 700, rattle: 0.1 }), tomM: (h) => drumSkin(h, 98, 0.6, { stick: 0.15, stickHz: 800, rattle: 0.08 }), tomH: (h) => drumSkin(h, 146, 0.45, { stick: 0.2, stickHz: 1000, rattle: 0.06 }),
  },
};

const orchestra: Kit = {
  about: 'concert percussion: kick = grand bass drum, toms = timpani-like, snare = field drum, crash = clashed cymbals, roll.',
  rev: 0.34, human: [8, 0.06],
  pieces: {
    kick: (h) => { const s = new Sound(1.5, h.seed), g = v01(h); s.tone(0, 1.4, { f: (t) => 47 * (1 + 0.15 * Math.exp(-t / 0.05)), a: ad(0.004, 1.2, 0.95 * g) }); s.ring(0, [[73, 0.4, 0.6], [101, 0.25, 0.4], [134, 0.14, 0.3]], g); s.air(0, 0.08, { a: ad(0.002, 0.05, 0.28 * g), lp: 500 }); return s.out(); },
    snare: (h) => skinSnare(h, { modes: [[205, 0.4, 0.13], [365, 0.24, 0.09]], wires: 0.7, wireLen: 0.16, hz: 8800, crack: 0.3 }),
    tomL: (h) => drumSkin(h, 73.4, 1.2, { drop: 0.03, stick: 0.12, stickHz: 600, over: 0.55 }), tomM: (h) => drumSkin(h, 98, 1.05, { drop: 0.03, stick: 0.12, stickHz: 700, over: 0.55 }), tomH: (h) => drumSkin(h, 130.8, 0.9, { drop: 0.03, stick: 0.12, stickHz: 800, over: 0.55 }),
    crash: (h) => cymbal(h, { n: 60, lo: 380, hi: 12500, decay: 2.5, stick: 0.05, wash: 0.42, tilt: 0.25, swell: 0.03, id: 35 }),
  },
};

const chipBits = (h: Hit, rate: (t: number) => number, d: number, level: number, short = false): Float32Array => {
  // a shift register clocked at `rate`: the noise channel of an old console
  const n = Math.round(SR * d * 1.1), x = new Float32Array(n), g = v01(h);
  let reg = 1, ph = 0, out = 1;
  for (let i = 0; i < n; i++) {
    ph += rate(i / SR) / SR;
    while (ph >= 1) { ph -= 1; const bit = (reg ^ (reg >> (short ? 6 : 1))) & 1; reg = (reg >> 1) | (bit << 14); out = reg & 1 ? 1 : -1; }
    x[i] = out * level * (Math.round(g * 15 * Math.max(0, 1 - i / (SR * d))) / 15);
  }
  return x;
};
const chip: Kit = {
  about: 'console noise channel and triangle thumps from 1985.',
  rev: 0.02, human: [0, 0.02], level: -2,
  pieces: {
    kick: (h) => { const x = new Sound(0.16, h.seed); x.tone(0, 0.15, { f: (t) => 60 + 260 * Math.exp(-t / 0.022), a: (t) => (t < 0.13 ? 0.9 * v01(h) * Math.round((1 - t / 0.14) * 8) / 8 : 0), wave: 'tri' }); x.add(0, chipBits(h, () => 3500, 0.02, 0.3)); return x.out(); },
    snare: (h) => { const s = new Sound(0.2, h.seed); s.add(0, chipBits(h, () => 11000, 0.14, 0.42)); s.tone(0, 0.06, { f: xpts([0, 420], [0.05, 170]), a: ad(0.001, 0.07, 0.4 * v01(h)), wave: 'tri' }); return s.out(); },
    rim: (h) => chipBits(h, () => 14000, 0.03, 0.3, true), clap: (h) => chipBits(h, () => 8000, 0.09, 0.4), snap: (h) => chipBits(h, () => 16000, 0.04, 0.35, true),
    hat: (h) => chipBits(h, () => 30000, 0.035, 0.26), ohat: (h) => chipBits(h, () => 30000, 0.16, 0.24), phat: (h) => chipBits(h, () => 24000, 0.025, 0.2),
    ride: (h) => chipBits(h, () => 40000, 0.09, 0.2, true), bell: (h) => chipBits(h, () => 26000, 0.12, 0.2, true), crash: (h) => chipBits(h, (t) => 22000 - 14000 * t, 0.7, 0.34), splash: (h) => chipBits(h, () => 24000, 0.3, 0.3),
    tomL: (h) => chipTom(h, 210, 80), tomM: (h) => chipTom(h, 300, 118), tomH: (h) => chipTom(h, 420, 170),
    shaker: (h) => chipBits(h, () => 34000, 0.025, 0.18), tamb: (h) => chipBits(h, () => 28000, 0.07, 0.2, true), cow: (h) => { const s = new Sound(0.14); s.tone(0, 0.13, { f: 680, a: (t) => 0.4 * v01(h) * Math.round((1 - t / 0.13) * 6) / 6, wave: 'saw', pw: 0.25 }); return s.out(); },
  },
};
function chipTom(h: Hit, a: number, b: number): Float32Array { const s = new Sound(0.2, h.seed); s.tone(0, 0.18, { f: xpts([0, a], [0.16, b]), a: (t) => (0.8 * v01(h) * Math.round((1 - t / 0.18) * 8)) / 8, wave: 'tri' }); return s.out(); }

const porch: Kit = {
  about: 'the old west, seen from a rocking chair: kick = boot heel on planks, snare = saddle slap, wood = hooves, hat = spur, clap = the tail that cracks, swish = the tail winding up, cow = anvil.',
  rev: 0.16, human: [7, 0.1],
  pieces: {
    kick: (h) => { const s = new Sound(0.35, h.seed), g = v01(h); s.tone(0, 0.24, { f: (t) => 70 + 40 * Math.exp(-t / 0.014), a: ad(0.001, 0.19, 0.85 * g) }); s.ring(0, [[143, 0.4, 0.1], [231, 0.28, 0.08], [388, 0.16, 0.05]], g); s.air(0, 0.03, { a: ad(0.0005, 0.014, 0.35 * h.vel), lp: 1900 }); return s.out(); },
    snare: (h) => { const s = new Sound(0.25, h.seed), g = v01(h); s.ring(0, [[214, 0.4, 0.08], [365, 0.24, 0.06]], g); s.air(0, 0.14, { a: ad(0.0008, 0.09, 0.7 * g), bp: 1500, q: 0.6 }); return s.out(); },
    woodH: (h) => blip(h, [[655, 0.7, 0.05], [1130, 0.35, 0.04], [1890, 0.12, 0.025]], 0.25, 1700, 0.01), woodL: (h) => blip(h, [[465, 0.75, 0.06], [840, 0.35, 0.045], [1490, 0.12, 0.03]], 0.25, 1300, 0.01),
    hat: (h) => blip(h, [[3920, 0.2, 0.12], [5870, 0.2, 0.1], [8130, 0.12, 0.07]], 0.05, 7000, 0.005),
    ohat: (h) => { const s = new Sound(0.35, h.seed), g = v01(h); for (let i = 0; i < 4; i++) s.ring(i * 0.024 + 0.005 * R(h, i), metal(110 + i, 5, 3600, 9000, 0.16, -0.1), (0.4 * g * (1 - 0.18 * i)) / Math.sqrt(5)); return s.out(); },
    clap: (h) => { // faster than sound for a moment, and then once more off the canyon wall
      const s = new Sound(0.7, h.seed), g = v01(h);
      s.air(0, 0.03, { a: ad(0.0002, 0.009, 1.5), hp: 900, lp: 9500 }); s.air(0.001, 0.25, { a: ad(0.001, 0.19, 0.6), bp: 2100, q: 0.7 });
      for (const [t, a] of [[0.13, 0.2], [0.27, 0.1], [0.44, 0.045]]) s.air(t, 0.12, { a: ad(0.002, 0.06, a), bp: 1500, q: 0.7 });
      const x = s.out(); scale(x, g); return x;
    },
    swish: (h) => { const s = new Sound(0.3, h.seed), g = v01(h); s.air(0, 0.28, { a: curve([0, 0], [0.2, 0.9], [0.27, 0]), color: 'pink', bp: xpts([0, 500], [0.24, 2600]), q: 1.6 }); const x = s.out(); scale(x, g); return x; },
    cow: (h) => blip(h, [[1046, 0.4, 0.5], [2890, 0.3, 0.4], [4710, 0.2, 0.25], [6890, 0.1, 0.15]], 0.3, 4500, 0.008),
  },
};

/** A drop: the bubble it leaves behind gets smaller, so the note rises. */
const plip = (h: Hit, f: number, len: number, o: { rise: number; tap: number; hz: number }): Float32Array => {
  const s = new Sound(len + 0.05, h.seed), g = v01(h), p = f * (1 + 0.16 * R(h, 1));
  s.tone(0.004, len, { f: (t) => p * (1 + o.rise * Math.min(1, t / (len * 0.6))), a: ad(0.003, len, 0.6 * g) });
  s.air(0, 0.03, { a: ad(0.0004, 0.01, o.tap * g), bp: o.hz * (1 + 0.2 * R(h, 2)), q: 0.9 });
  return s.out();
};
const rain: Kit = {
  about: 'weather that can keep time: hat = drop on the sill, ohat = in a puddle, phat = on an umbrella, toms = into three buckets, cow = on a dustbin lid, shaker = gust, swish = a taxi through a puddle, crash = thunder.',
  rev: 0.2, human: [9, 0.16],
  pieces: {
    hat: (h) => plip(h, 2300, 0.035, { rise: 0.15, tap: 0.6, hz: 5200 }), ohat: (h) => plip(h, 900, 0.09, { rise: 0.9, tap: 0.25, hz: 3400 }),
    phat: (h) => { const s = new Sound(0.09, h.seed), g = v01(h); s.ring(0, [[410 * (1 + 0.1 * R(h, 1)), 0.4, 0.04]], g); s.air(0, 0.05, { a: ad(0.0006, 0.025, 0.5 * g), bp: 1700, q: 0.8 }); return s.out(); },
    tomL: (h) => plip(h, 330, 0.2, { rise: 0.35, tap: 0.15, hz: 1500 }), tomM: (h) => plip(h, 480, 0.16, { rise: 0.35, tap: 0.15, hz: 1900 }), tomH: (h) => plip(h, 690, 0.12, { rise: 0.35, tap: 0.15, hz: 2400 }),
    cow: (h) => blip(h, [[742, 0.3, 0.16], [1310, 0.3, 0.13], [2270, 0.2, 0.09], [3640, 0.12, 0.06]], 0.3, 3600, 0.006),
    shaker: (h) => { const s = new Sound(0.5, h.seed), g = v01(h); s.air(0, 0.48, { a: curve([0, 0], [0.2, 0.4 * g], [0.47, 0]), hp: 2600, lp: 9000 }); return s.out(); },
    swish: (h) => { const s = new Sound(1.3, h.seed), g = v01(h); s.air(0, 1.25, { a: curve([0, 0], [0.45, 0.7 * g], [0.6, 0.5 * g], [1.24, 0]), color: 'pink', bp: xpts([0, 900], [0.5, 2400], [1.25, 700]), q: 0.6 }); return s.out(); },
    crash: (h) => { const s = new Sound(3.4, h.seed), g = v01(h), roll = Array.from({ length: 40 }, (_, i) => 0.4 + 0.6 * Math.abs(R(h, i))); s.air(0, 3.3, { a: (t) => { const x = t * 9, i = Math.min(38, x | 0); return g * 1.6 * Math.min(1, t / 0.08) * Math.exp(-t * 1.5) * (roll[i] + (roll[i + 1] - roll[i]) * (x - i)); }, color: 'brown', lp: (t) => 900 * Math.exp(-t * 0.7) + 130, hp: 45 }); return s.out(); },
  },
};

const colossus: Kit = {
  about: 'fifty feet of kitten downtown: kick = a paw, snare = a parked car, hat = every window in the street, toms = water tanks, crash = a tower block, tipped off the edge.',
  rev: 0.24, human: [6, 0.06],
  pieces: {
    kick: (h) => { const s = new Sound(1.1, h.seed), g = v01(h); s.tone(0, 0.9, { f: (t) => 44 + 62 * Math.exp(-t / 0.035), a: ad(0.002, 0.75, g), drive: 1.4 }); s.ring(0, [[86, 0.4, 0.25], [131, 0.25, 0.18]], g); s.air(0, 0.4, { a: ad(0.003, 0.26, 0.4 * g), color: 'brown', lp: 700 }); s.air(0.05, 0.4, { a: ad(0.03, 0.28, 0.035 * h.vel), hp: 2500, lp: 8000 }); return s.out(); },
    snare: (h) => { const s = new Sound(0.6, h.seed), g = v01(h); s.ring(0, metal(120, 16, 170, 2600, 0.24, -0.35), (0.9 * g) / 4); s.air(0, 0.25, { a: ad(0.0008, 0.16, 0.6 * g), bp: 1500, q: 0.5 }); s.ring(0.05, metal(121, 10, 2800, 9000, 0.2, -0.2), (0.3 * g) / 3); return s.out(); },
    hat: (h) => { const s = new Sound(0.12, h.seed), g = v01(h); for (let i = 0; i < 3; i++) s.ring(i * 0.016 + 0.003 * R(h, i), metal(130 + i, 6, 2300, 7600, 0.045, -0.1), (0.5 * g * (1 - 0.25 * i)) / 2.4); return s.out(); },
    tomL: (h) => blip(h, [[92, 0.9, 0.7], [171, 0.4, 0.5], [263, 0.25, 0.4], [418, 0.12, 0.3]], 0.2, 700), tomM: (h) => blip(h, [[123, 0.9, 0.6], [229, 0.4, 0.45], [352, 0.25, 0.35], [560, 0.12, 0.25]], 0.2, 800), tomH: (h) => blip(h, [[164, 0.9, 0.5], [305, 0.4, 0.4], [469, 0.25, 0.3], [746, 0.12, 0.2]], 0.2, 900),
    crash: (h) => { const s = new Sound(2.2, h.seed), g = v01(h), bits = Array.from({ length: 90 }, (_, i) => 0.25 + 0.75 * Math.max(0, R(h, i)) ** 2); s.tone(0, 1, { f: xpts([0, 80], [0.8, 34]), a: ad(0.004, 0.9, 0.6 * g) }); s.air(0, 2.1, { a: (t) => g * 0.9 * bits[Math.min(89, (t * 42) | 0)] * Math.min(1, t / 0.02) * Math.exp(-t * 2.6), color: 'pink', lp: (t) => 5200 * Math.exp(-t * 1.6) + 300 }); s.ring(0.06, metal(140, 18, 1900, 8200, 0.5, -0.2), (0.35 * g) / 4.2); return s.out(); },
  },
};

const logs: Kit = {
  about: 'the first band in the world, in D flat: kick = club on a hollow trunk, snare = stone on stone, toms and wood blocks = slit logs tuned Db3 Ab3 Db4 F4 Ab4, hat = shells on a string, ohat = more shells, clap = thigh, crash = the cave objects.',
  rev: 0.24, human: [9, 0.13],
  pieces: {
    kick: (h) => blip(h, [[74, 0.95, 0.3], [139, 0.45, 0.17], [226, 0.24, 0.1], [391, 0.1, 0.05]], 0.25, 520, 0.03),
    snare: (h) => { const s = new Sound(0.16, h.seed), g = v01(h), f = 1 + 0.03 * R(h, 1); s.ring(0, [[1240 * f, 0.4, 0.04], [2130 * f, 0.36, 0.05], [3390 * f, 0.22, 0.035], [4810 * f, 0.1, 0.03]], g); s.air(0, 0.05, { a: ad(0.0003, 0.02, 0.6 * g), bp: 3100, q: 0.6 }); return s.out(); },
    rim: (h) => blip(h, [[720, 0.6, 0.04], [1330, 0.35, 0.03]], 0.4, 2200, 0.01),
    tomL: (h) => slit(h, 138.6), tomM: (h) => slit(h, 207.7), tomH: (h) => slit(h, 277.2), woodL: (h) => slit(h, 349.2), woodH: (h) => slit(h, 415.3),
    hat: (h) => shells(h, 3, 0.05), ohat: (h) => shells(h, 7, 0.22), phat: (h) => shells(h, 2, 0.03), shaker: (h) => shells(h, 5, 0.09),
    clap: (h) => { const s = new Sound(0.12, h.seed), g = v01(h); s.ring(0, [[310, 0.4, 0.05], [620, 0.2, 0.03]], g); s.air(0, 0.06, { a: ad(0.0005, 0.028, 0.8 * g), bp: 1250, q: 0.7 }); return s.out(); },
    crash: (h) => { const s = new Sound(1.7, h.seed), g = v01(h); for (let i = 0; i < 15; i++) { const t = i * 0.075 * (1 + 0.5 * R(h, i)), f = 260 + 900 * Math.abs(R(h, i + 40)); s.ring(Math.max(0, t), [[f, 0.4, 0.07], [f * 2.3, 0.3, 0.05], [f * 4.1, 0.15, 0.03]], g * 0.75 * (1 - i / 18)); } s.air(0, 1.4, { a: ad(0.01, 1.1, 0.4 * g), color: 'brown', lp: 900 }); return s.out(); },
  },
};
/** A log with a slit in it: a round note, and a knock that tells what it is made of. */
function slit(h: Hit, f: number): Float32Array { return blip(h, [[f, 0.9, 0.3 * (233 / f) ** 0.5], [f * 2.42, 0.2, 0.08], [f * 4.6, 0.12, 0.04]], 0.22, f * 5, 0.012); }
function shells(h: Hit, n: number, len: number): Float32Array { const s = new Sound(len + 0.06, h.seed), g = v01(h); for (let i = 0; i < n; i++) s.ring((len * i) / n + 0.004 * Math.abs(R(h, i)), metal(150 + i, 4, 2700, 7800, 0.028, -0.15), (0.5 * g * (1 - (0.6 * i) / n)) / 2); return s.out(); }

export const KITS = { brush, funk, rock, electro, breaks, toy, kitchen, taiko, hands, orchestra, chip, porch, rain, colossus, clinic, logs } satisfies Record<string, Kit>;
export type KitName = keyof typeof KITS;

/** Where each piece stands on stage, -1 left .. 1 right, from the audience. */
export const STAGE: Partial<Record<Piece, number>> = {
  hat: 0.32, ohat: 0.32, phat: 0.32, ride: -0.38, bell: -0.38, crash: 0.42, splash: -0.3, tomH: 0.28, tomM: 0, tomL: -0.3, snare: 0.04, rim: 0.06, swish: 0.04, roll: 0.04,
  shaker: -0.45, tamb: 0.48, cow: -0.25, tri: 0.5, claves: -0.4, woodH: 0.35, woodL: 0.2, congaH: -0.22, congaL: -0.4, congaS: -0.26, bongoH: 0.3, bongoL: 0.42, guiro: 0.45, sleigh: -0.4, snap: 0.22, clap: -0.08,
};

const kitOf = (name: string): Kit | undefined => (KITS as Record<string, Kit>)[name];

/** Renders one hit at its calibrated level. */
export function renderHit(kit: string, piece: Piece, vel: number, seed: number): Float32Array {
  const K = kitOf(kit);
  if (!K) throw new Error(`Unknown drum kit "${kit}"`);
  const x = (K.pieces[piece] ?? box[piece])({ vel, seed });
  scale(x, 10 ** (((PIECE_LEVEL[kit + '.' + piece] ?? PIECE_LEVEL[piece] ?? 0) + (K.level ?? 0)) / 20));
  return x;
}

/** dB corrections that put the pieces of a kit in balance with each other and with the band. */
export const PIECE_LEVEL: Record<string, number> = {
  kick: -3.6, snare: 3.2, rim: 1.4, clap: 4.8, snap: 3.7, hat: -6.4, ohat: -11.1, phat: -7.4,
  ride: -9.5, bell: -8.4, crash: -13.7, splash: -8.8, tomL: -7.2, tomM: -7.4, tomH: -7.7, shaker: -5.5,
  tamb: -7.1, cow: -2.9, tri: -15.6, claves: -4, woodH: -1.5, woodL: -1.2, congaH: -6.4, congaL: -6.3,
  congaS: 5, bongoH: -5.2, bongoL: -6.2, guiro: -8, sleigh: -7, swish: -8.5, roll: -3.6, 'brush.kick': -0.1,
  'brush.snare': 5, 'brush.ride': -8.6, 'brush.crash': -10.1, 'brush.tomL': -3.7, 'brush.tomM': -3.5, 'brush.tomH': -3.4, 'funk.kick': -0.2, 'funk.snare': 2.5,
  'funk.clap': 3.1, 'funk.hat': -8.2, 'funk.ohat': -13, 'funk.phat': -9.3, 'funk.ride': -11.4, 'funk.bell': -10.3, 'funk.crash': -15.6, 'funk.splash': -10.7,
  'funk.tomL': -5, 'funk.tomM': -4.8, 'funk.tomH': -4.8, 'funk.shaker': -7.4, 'funk.tamb': -9, 'funk.cow': -4.6, 'funk.tri': -17.6, 'funk.claves': -5.7,
  'funk.woodH': -3.1, 'funk.woodL': -2.8, 'funk.congaH': -8.1, 'funk.congaL': -8, 'funk.bongoH': -6.8, 'funk.bongoL': -7.9, 'funk.guiro': -9.9, 'funk.sleigh': -9,
  'funk.swish': -10.4, 'funk.roll': -5.4, 'rock.kick': -3.2, 'rock.snare': -4, 'rock.rim': -0.5, 'rock.clap': 2, 'rock.snap': 1.6, 'rock.hat': -9.4,
  'rock.ohat': -14.2, 'rock.phat': -10.5, 'rock.ride': -12.7, 'rock.bell': -11.6, 'rock.crash': -16.9, 'rock.splash': -12, 'rock.tomL': -7.1, 'rock.tomM': -7.3,
  'rock.tomH': -7.6, 'rock.shaker': -8.7, 'rock.tamb': -10.2, 'rock.cow': -5.9, 'rock.tri': -18.9, 'rock.claves': -6.9, 'rock.woodH': -4.3, 'rock.woodL': -3.9,
  'rock.congaH': -9.3, 'rock.congaL': -9.2, 'rock.congaS': 3.1, 'rock.bongoH': -8, 'rock.bongoL': -9.1, 'rock.guiro': -11.1, 'rock.sleigh': -10.2, 'rock.swish': -11.7,
  'rock.roll': -6.6, 'electro.kick': -3.2, 'electro.snare': 1.1, 'electro.rim': 1.8, 'electro.hat': 1.7, 'electro.ohat': -2.8, 'electro.phat': 1.3, 'electro.tomL': -3.3,
  'electro.tomM': -2.8, 'electro.tomH': -2.6, 'breaks.kick': -9.5, 'breaks.snare': -6.8, 'breaks.rim': -7.1, 'breaks.clap': -4, 'breaks.snap': -4.9, 'breaks.hat': -14.4,
  'breaks.ohat': -19.5, 'breaks.phat': -15.8, 'breaks.ride': -18.2, 'breaks.bell': -17.9, 'breaks.crash': -22.7, 'breaks.splash': -17.9, 'breaks.tomL': -12.8, 'breaks.tomM': -12.7,
  'breaks.tomH': -12.6, 'breaks.shaker': -14, 'breaks.tamb': -15.3, 'breaks.cow': -12.4, 'breaks.tri': -24.4, 'breaks.claves': -13.1, 'breaks.woodH': -10.9, 'breaks.woodL': -10.6,
  'breaks.congaH': -16, 'breaks.congaL': -15.8, 'breaks.congaS': -3.5, 'breaks.bongoH': -14.7, 'breaks.bongoL': -15.7, 'breaks.guiro': -16.9, 'breaks.sleigh': -15.5, 'breaks.swish': -17.4,
  'breaks.roll': -12.8, 'toy.kick': 4, 'toy.snare': 9.7, 'toy.hat': 6.9, 'toy.ohat': -0.5, 'toy.phat': 2.7, 'toy.ride': 1, 'toy.bell': -8,
  'toy.crash': 0.8, 'toy.splash': 2.5, 'toy.tomL': 0.7, 'toy.tomM': 1.1, 'toy.tomH': 1.4, 'toy.cow': -2.6, 'kitchen.kick': 2.8, 'kitchen.snare': 5.4,
  'kitchen.rim': 3.8, 'kitchen.hat': 2.5, 'kitchen.ohat': -3.4, 'kitchen.ride': -4.9, 'kitchen.bell': -9, 'kitchen.crash': -1.4, 'kitchen.tomL': 0.1, 'kitchen.tomM': 0.5,
  'kitchen.tomH': 0.5, 'kitchen.cow': -5.3, 'taiko.kick': -4.7, 'taiko.snare': -1.3, 'taiko.rim': 1.8, 'taiko.clap': 2.1, 'taiko.hat': -7.3, 'taiko.ohat': -10.2,
  'taiko.crash': -5.1, 'taiko.tomL': -5.6, 'taiko.tomM': -5.1, 'taiko.tomH': -4.6, 'hands.kick': -1.8, 'hands.snare': 7.3, 'hands.rim': 7.2, 'hands.hat': -7.4,
  'hands.ohat': -5.1, 'hands.tomL': -4.9, 'hands.tomM': -4.7, 'hands.tomH': -4.5, 'orchestra.kick': -3.6, 'orchestra.snare': 3.2, 'orchestra.crash': -13.8, 'orchestra.tomL': -7.2,
  'orchestra.tomM': -7.4, 'orchestra.tomH': -7.7, 'chip.kick': -1.5, 'chip.snare': -4.5, 'chip.rim': 1.2, 'chip.clap': -3.3, 'chip.snap': -1.4, 'chip.hat': -4.9,
  'chip.ohat': -7.3, 'chip.phat': -2.7, 'chip.ride': -1.3, 'chip.bell': -1.5, 'chip.crash': -11.4, 'chip.splash': -10, 'chip.tomL': -2.7, 'chip.tomM': -2.9,
  'chip.tomH': -3.6, 'chip.shaker': -1.2, 'chip.tamb': -2.2, 'chip.cow': -7.5,
  'porch.kick': 2.3, 'porch.tomL': -3.7, 'porch.tomM': -3.5, 'porch.tomH': -3.4, 'porch.snare': 7.6, 'porch.clap': 4.8, 'porch.hat': -2.4, 'porch.ohat': -1.6, 'porch.cow': -7.8, 'porch.woodH': -0.1,
  'rain.kick': -0.9, 'rain.snare': 1.5, 'rain.hat': -4.7, 'rain.ohat': -1.1, 'rain.phat': 0.7, 'rain.crash': -7.9, 'rain.tomL': 3.6, 'rain.tomM': 4.4, 'rain.tomH': 4.8, 'rain.shaker': -11.9, 'rain.cow': -0.6, 'rain.swish': -13.6,
  'colossus.kick': -3.6, 'colossus.snare': 3.2, 'colossus.hat': -0.7, 'colossus.crash': -6.3, 'colossus.tomL': -4.7, 'colossus.tomM': -4.6, 'colossus.tomH': -4.6,
  'logs.kick': 0.5, 'logs.snare': 7.3, 'logs.rim': 3.9, 'logs.clap': 8.9, 'logs.hat': 1, 'logs.ohat': 2.5, 'logs.phat': 0.7, 'logs.crash': 1.3, 'logs.tomL': -1.9, 'logs.tomM': -1.3, 'logs.tomH': -1.3,
  'logs.shaker': -1.6, 'logs.woodH': -8.1, 'logs.woodL': -7.4,
  'clinic.kick': -2.2, 'clinic.rim': 3.4, 'clinic.clap': 6.7, 'clinic.hat': -4.1, 'clinic.ohat': -15.6, 'clinic.bell': -11.8, 'clinic.crash': -7.9, 'clinic.tomL': -3.8, 'clinic.tomM': -4.2, 'clinic.tomH': -4.9, 'clinic.cow': -15.2, 'clinic.swish': -5.4, 'clinic.snare': 3.2,
};
