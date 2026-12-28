// Sound effects: every one-shot in the game, painted from tones, noise and ringing modes. The musical ones are tiny songs written in the
// same language as the soundtrack. Nothing here plays anything: `renderSfx` returns samples, audio.ts keeps and plays them.
//
// House rules: a clear attack, a sense of humour, nothing shrill. Sounds you hear every second are short and quiet, sounds that matter
// are bright and round. Melodic effects stick to fourths, fifths and octaves, so they fit whatever key the music is in.
import { SR, Noise, ad, curve, db, fades, filt, midiHz, peak, pts, scale, sin1, trimTail, xpts, type Ctl, type Mode } from './dsp.ts';
import { Loop, Sound, hits, metal } from './sound.ts';
import { renderNote, type InstrumentName } from './synth.ts';
import { renderHit, type KitName, type Piece } from './drums.ts';
import { catVoice, utter } from './voice.ts';
import { motif, renderSong, song, type SongSpec } from './sequencer.ts';
import { mix } from './report.ts';

export const SFX_NAMES = [
  'count', 'go', 'jump', 'superjump', 'land', 'landHeavy', 'driftStart', 'tier1', 'tier2', 'tier3', 'boost', 'boostBig', 'pad', 'wallStart', 'wallJump', 'climb', 'ledge', 'mantle', 'purrfect',
  'railOn', 'trick', 'trickLand', 'stumble', 'glideOn', 'bounce', 'bonk', 'bump', 'hit', 'spin', 'squash', 'splash', 'fall', 'respawn', 'boxPop', 'itemRoll', 'itemGet', 'catnip', 'hairball',
  'hairballBounce', 'yarnRoll', 'yarnHit', 'cucumber', 'boxOn', 'boxBlock', 'feather', 'hiss', 'tuna', 'cone', 'reddot', 'reddotHit', 'roomba', 'kibble', 'knockCeramic', 'knockGlass', 'knockMetal',
  'knockWood', 'knockPaper', 'knockPlastic', 'knockPlant', 'knockSoft', 'zoomiesReady', 'zoomies', 'overtake', 'overtaken', 'lap', 'finalLap', 'finish', 'uiMove', 'uiSelect', 'uiBack',
  'uiError', 'uiStart', 'uiToggle', 'unlock', 'crowd', 'dogBark', 'train', 'thunder', 'camera', 'whoosh', 'toaster', 'bell', 'gong', 'pageTurn', 'steam', 'creak',
  'clockTick', 'songbird', 'houseKey', 'doorLock', 'mugSlide', 'mugBreak', 'lastNote',
  'portal', 'geyser', 'bubbleIn', 'bubblePop', 'crossingBell', 'schoolBell', 'whipCrack', 'trainWhistle', 'vinylScratch', 'needleDrop', 'giantStep', 'topple', 'dinosaur', 'robovac', 'stamp', 'jar',
  'organSting', 'coffinLid', 'ghost', 'monsterYawn', 'iceCrack', 'sonar', 'catapult', 'cannon', 'siren', 'goose', 'flyby', 'saucer', 'flood', 'carHorn', 'scream',
  'boxJingle', 'boxJingleOn', 'sunMotor', 'sunClunk', 'boxShake', 'politeKnock', 'boxFlaps', 'boxCreak', 'boxBurst', 'tapeCorner', 'sheSays', 'handSlap', 'squeakToy', 'slipperOn', 'giveUp', 'sheRises', 'sticker', 'boxBell', 'boxGlow', 'cardPop', 'paperTear',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];
/** From this one on, the sounds belong to single tracks, or to a box: nobody misses them in a menu, so they are rendered last. */
export const LOCAL_FROM = SFX_NAMES.indexOf('portal');

export type Clip = Float32Array | [Float32Array, Float32Array];
interface Def {
  level: number; // peak in dBFS: how much it matters
  push?: number; // dB of soft limiting: for sounds that are all peak and no body
  takes?: number; // variations (default 1)
  make: (take: number) => Clip;
}

// --------------------------------------------------------------------------------------------------- vocabulary

/** Air moving past: a band of noise that sweeps while it swells and fades. */
const whoosh = (s: Sound, at: number, dur: number, from: number, to: number, level: number, o: { q?: number; top?: number; back?: number } = {}): void => {
  const top = o.top ?? 0.55;
  s.air(at, dur, { a: curve([0, 0], [dur * top, level], [dur, 0]), bp: o.back === undefined ? xpts([0, from], [dur * top, to], [dur, to * 0.8]) : xpts([0, from], [dur * top, to], [dur, o.back]), q: o.q ?? 1.1 });
};
/** Something soft hitting something hard: a low knock, two quieter ones above it for loudspeakers that have no bass, and the pat of the pad. */
const thump = (s: Sound, at: number, f: number, level: number, len = 0.09): void => {
  s.tone(at, len * 1.6, { f: (t) => f * (1 + 0.6 * Math.exp(-t / 0.012)), a: ad(0.002, len, level * 0.86) });
  s.tone(at, len, { f: (t) => f * 2.7 * (1 + 0.4 * Math.exp(-t / 0.009)), a: ad(0.0015, len * 0.6, level * 0.44) });
  s.tone(at, len, { f: (t) => f * 4.4 * (1 + 0.3 * Math.exp(-t / 0.007)), a: ad(0.001, len * 0.36, level * 0.2) });
  s.air(at, 0.05, { a: ad(0.0015, 0.03, level * 0.42), bp: 1050, q: 0.8 });
};
/** The reward sound: a small glass bell with a warm belly. */
const chime = (s: Sound, at: number, f: number, level: number, len = 0.6): void => {
  s.fm(at, len, { f, a: ad(0.001, len, level * 0.62), ratio: 3.98, index: (t) => 1.9 * Math.exp(-t / 0.05) });
  s.tone(at, len, { f, a: ad(0.002, len * 0.85, level * 0.5) });
  s.tone(at, len * 0.6, { f: f * 2.003, a: ad(0.001, len * 0.45, level * 0.22) });
  s.tone(at, len * 0.35, { f: f * 5.42, a: ad(0.001, len * 0.16, level * 0.07) });
};
/** Fairy dust: many tiny pings, drifting upward. */
const sparkle = (s: Sound, at: number, dur: number, count: number, lo: number, hi: number, level: number): void => {
  for (let i = 0; i < count; i++) { const x = (i + 0.5 + 0.5 * s.rnd()) / count, f = lo * (hi / lo) ** Math.min(1, Math.max(0, x + 0.25 * s.rnd())); s.tone(at + dur * x, 0.16, { f, a: ad(0.001, 0.1 + 0.05 * Math.abs(s.rnd()), level * (0.55 + 0.45 * s.rnd()) * (1 - 0.5 * x)) }); }
};
/** Little pieces of something, raining down. */
const debris = (s: Sound, at: number, span: number, count: number, lo: number, hi: number, len: number, level: number): void => {
  for (let i = 0; i < count; i++) {
    const t = span * ((i + Math.abs(s.rnd())) / count) ** 1.5, f = lo * (hi / lo) ** Math.abs(s.rnd()), g = level * (1 - (0.7 * t) / span) * (0.4 + 0.6 * Math.abs(s.rnd())), d = len * (0.5 + Math.abs(s.rnd()));
    s.ring(at + t, [[f, g, d], [f * 1.71, g * 0.6, d * 0.7], [f * 2.63, g * 0.3, d * 0.5]]);
  }
};
/** Dry crackling: paper, kibble, twigs. */
const crumple = (s: Sound, at: number, span: number, count: number, lo: number, hi: number, level: number, len = 0.006): void => {
  for (let i = 0; i < count; i++) { const t = span * ((i + Math.abs(s.rnd())) / count) ** 1.2; s.air(at + t, len * 2.5, { a: ad(0.0004, len, level * (0.4 + 0.6 * Math.abs(s.rnd())) * (1 - (0.6 * t) / span)), bp: lo * (hi / lo) ** Math.abs(s.rnd()), q: 1.5 }); }
};
/** One note of the band, mono, placed into an effect. */
const note = (s: Sound, at: number, inst: InstrumentName, midi: number, dur: number, vel: number, level = 1): void => {
  const [l, r] = renderNote(inst, midi, dur, vel, midi * 13 + Math.round(at * 100));
  for (let i = 0; i < l.length; i++) l[i] = (l[i] + r[i]) * 0.5;
  s.add(at, l, level);
};
const drum = (s: Sound, at: number, kit: KitName, piece: Piece, vel: number, level = 1): void => { s.add(at, renderHit(kit, piece, vel, Math.round(at * 997) + 3), level); };
const v = (s: Sound, spread: number): number => 1 + spread * s.rnd();

/** A tiny song that plays once. */
const jingle = <T extends string>(spec: Omit<SongSpec<T>, 'id' | 'title' | 'loop'>): Clip => {
  const [l, r] = mix(renderSong(song({ ...spec, id: 'jingle', title: 'jingle', loop: false } as SongSpec<T>).build()));
  const n = trimTail(l.map((x, i) => Math.abs(x) + Math.abs(r[i])), db(-44)).length, out: [Float32Array, Float32Array] = [l.slice(0, n), r.slice(0, n)];
  for (const x of out) fades(x, 0, Math.min(1, (n / SR) * 0.2));
  return out;
};

/** Plays something again as if it were on a tape: `at` says where the head is at a moment, in seconds. */
const tape = (x: Clip, dur: number, at: (t: number) => number): [Float32Array, Float32Array] => {
  const both = x instanceof Float32Array ? [x, x] : x; return both.map((b) => { const o = new Float32Array(Math.round(dur * SR)); for (let i = 0; i < o.length; i++) { const p = at(i / SR) * SR, k = Math.floor(p), f = p - k; o[i] = p < 0 || k + 1 >= b.length ? 0 : b[k] * (1 - f) + b[k + 1] * f; } return o; }) as [Float32Array, Float32Array];
};
/** The tape stops in the middle of the longest note of the reward, and goes on from there when it is allowed to (game/unboxing.ts). The motor that does it takes this long to stand still. */
const HALT = { from: 1.33, takes: 0.44 }, HELD = HALT.from + HALT.takes * 0.42;
const reward = (): Clip => jingle({ // the one from `unlock`, note for note, with somebody at the trumpet who has been looking forward to this
  bpm: 120, space: 'dream', key: 'D major', tracks: { c: { inst: 'celesta', vol: 0.9, stem: 'lead' }, h: { inst: 'harp', vol: 0.7 }, s: { inst: 'strings', vol: 0.5 }, b: { inst: 'glockenspiel', vol: 0.4 }, t: { inst: 'brass', vol: 0.55 }, d: { kit: 'orchestra', vol: 0.6 } },
  sections: { A: { bars: 3, play: { c: 'A5:16 B5:16 D6:8 A5:16 B5:16 F#6:8 E6:16 D6:16 A6:4. | D7:4 r:2. | .', h: '[D3 A3 D4 F#4 A4 D5 F#5 A5]:4 [B3 D4 G4 B4 D5 G5 B5 D6]:4 A6+D6:2 | . | .', s: 'D4+F#4+A4:4 G4+B4+D5:4 D4+A4+D5+F#5:2 | -:2. r:4 | .', b: 'r:2 A6+D7:2 | . | .', t: 'r:2 A4+C#5+E5:2 | D4+A4+D5+F#5:2. r:4 | .', d: { sleigh: '..x. | . | .', tri: '..x. | . | .', roll: '..x. | . | .', crash: '.... | x... | .', kick: '.... | x... | .' } } } }, form: 'A',
});

// --------------------------------------------------------------------------------------------------- the sounds

const SFX: Record<SfxName, Def> = {
  // ---- the start
  count: { level: -4.5, push: 3, make: () => { const s = new Sound(0.7); note(s, 0, 'marimba', 69, 0.3, 0.9, 0.9); chime(s, 0, 880, 0.35, 0.5); drum(s, 0, 'brush', 'woodL', 0.7, 0.8); return s.out(); } },
  go: { level: -3.5, push: 2, make: () => {
    const s = new Sound(1.5);
    for (const [m, g] of [[69, 0.6], [76, 0.6], [81, 0.8]] as const) note(s, 0, 'brass', m, 0.42, 1, g);
    chime(s, 0, 1760, 0.4, 1); note(s, 0, 'marimba', 81, 0.3, 1, 0.8); drum(s, 0, 'orchestra', 'crash', 0.6, 0.8); drum(s, 0, 'orchestra', 'kick', 0.9, 0.9); whoosh(s, 0, 0.5, 500, 2600, 0.3);
    return s.out();
  } },

  // ---- moving
  jump: { level: -11, takes: 4, make: (k) => { const s = new Sound(0.3, k + 1), p = v(s, 0.07); thump(s, 0, 150 * p, 0.5, 0.05); whoosh(s, 0, 0.2, 480 * p, 1700 * p, 0.5, { top: 0.4 }); s.tone(0.005, 0.16, { f: xpts([0, 270 * p], [0.12, 610 * p]), a: ad(0.012, 0.15, 0.32), wave: 'tri', lp: 2200 }); return s.out(); } },
  superjump: { level: -7, takes: 2, make: (k) => {
    const s = new Sound(1.1, k + 5), p = v(s, 0.04);
    thump(s, 0, 105, 0.9, 0.12); whoosh(s, 0.02, 0.6, 320, 3200, 0.6, { top: 0.5 });
    s.fm(0, 0.5, { f: xpts([0, 170 * p], [0.32, 690 * p]), a: ad(0.01, 0.5, 0.42), ratio: 1.5, index: (t) => 2.2 * Math.exp(-t / 0.12), am: (t) => 1 + 0.3 * sin1(17 * t) });
    [74, 76, 81, 83, 86, 88, 93].forEach((m, i) => note(s, 0.06 + i * 0.036, 'celesta', m, 0.2, 0.5 + 0.05 * i, 0.5));
    return s.out();
  } },
  land: { level: -12, push: 4, takes: 4, make: (k) => { const s = new Sound(0.22, k + 11), p = v(s, 0.1); thump(s, 0, 128 * p, 0.8, 0.06); thump(s, 0.026 + 0.008 * s.rnd(), 150 * p, 0.55, 0.05); s.air(0, 0.09, { a: ad(0.003, 0.06, 0.2), lp: 1500 }); return s.out(); } },
  landHeavy: { level: -7, push: 4, takes: 3, make: (k) => { const s = new Sound(0.55, k + 21), p = v(s, 0.08); thump(s, 0, 72 * p, 1, 0.2); [0, 0.018, 0.035, 0.05].forEach((t) => thump(s, t, 135 * v(s, 0.12), 0.5, 0.06)); s.air(0, 0.3, { a: ad(0.004, 0.22, 0.4), lp: xpts([0, 2400], [0.3, 500]) }); s.air(0.03, 0.3, { a: curve([0, 0], [0.05, 0.12], [0.28, 0]), bp: 2600 }); return s.out(); } },
  driftStart: { level: -10, takes: 3, make: (k) => { const s = new Sound(0.3, k + 31), p = v(s, 0.12); thump(s, 0, 160, 0.4, 0.04); s.air(0, 0.22, { a: curve([0, 0], [0.008, 0.8], [0.09, 0.5], [0.21, 0]), bp: xpts([0, 3100 * p], [0.2, 1500 * p]), q: 1.8, am: (t) => 0.55 + 0.45 * sin1(62 * t) }); s.ring(0, [[720 * p, 0.12, 0.03]]); return s.out(); } },
  tier1: { level: -11, make: () => { const s = new Sound(0.5, 41); s.air(0, 0.08, { a: ad(0.002, 0.05, 0.25), bp: xpts([0, 2500], [0.07, 6000]), q: 2 }); chime(s, 0.01, 880, 0.7, 0.38); return s.out(); } },
  tier2: { level: -9.5, make: () => { const s = new Sound(0.65, 42); s.air(0, 0.1, { a: ad(0.002, 0.06, 0.28), bp: xpts([0, 2800], [0.08, 7000]), q: 2 }); chime(s, 0, 880, 0.35, 0.3); chime(s, 0.045, 1174.7, 0.75, 0.5); sparkle(s, 0.06, 0.25, 5, 2300, 5200, 0.09); return s.out(); } },
  tier3: { level: -8, make: () => { const s = new Sound(0.95, 43); s.air(0, 0.14, { a: ad(0.002, 0.09, 0.3), bp: xpts([0, 2800], [0.12, 8000]), q: 1.8 }); chime(s, 0, 880, 0.32, 0.3); chime(s, 0.04, 1174.7, 0.42, 0.4); chime(s, 0.085, 1760, 0.8, 0.8); sparkle(s, 0.08, 0.5, 13, 2600, 7000, 0.11); note(s, 0.085, 'warmPad', 69, 0.25, 0.8, 0.3); return s.out(); } },
  boost: { level: -7, takes: 2, make: (k) => {
    const s = new Sound(0.95, k + 51), p = v(s, 0.05);
    thump(s, 0, 88 * p, 0.8, 0.12); s.air(0, 0.85, { a: curve([0, 0], [0.03, 0.85], [0.22, 0.6], [0.84, 0]), lp: xpts([0, 700], [0.09, 5200], [0.8, 500]), q: 1.2, hp: 120 });
    s.tone(0, 0.6, { f: xpts([0, 95 * p], [0.18, 215 * p], [0.6, 165 * p]), a: ad(0.015, 0.6, 0.5), wave: 'warm', lp: 1500, am: (t) => 0.65 + 0.35 * sin1(44 * t), drive: 2 }); // the purr takes a run-up
    s.tone(0, 0.3, { f: xpts([0, 330 * p], [0.22, 990 * p]), a: ad(0.01, 0.26, 0.16), wave: 'tri' });
    return s.out();
  } },
  boostBig: { level: -4.5, takes: 2, make: (k) => {
    const s = new Sound(1.5, k + 61);
    s.tone(0, 0.7, { f: xpts([0, 165], [0.5, 43]), a: ad(0.003, 0.7, 0.85) }); s.air(0, 1.35, { a: curve([0, 0], [0.025, 1], [0.3, 0.7], [1.34, 0]), lp: xpts([0, 900], [0.1, 7000], [1.3, 420]), q: 1.2, hp: 90 });
    s.tone(0, 0.95, { f: xpts([0, 110], [0.25, 262], [0.9, 196]), a: ad(0.012, 0.95, 0.5), wave: 'warm', lp: 2200, am: (t) => 0.6 + 0.4 * sin1(48 * t), drive: 3 });
    for (const m of [57, 64, 69, 76]) note(s, 0.02, 'superSaw', m, 0.34, 0.9, 0.5);
    sparkle(s, 0.08, 0.7, 14, 1800, 6500, 0.08);
    return s.out();
  } },
  pad: { level: -6, push: 2, takes: 2, make: (k) => { const s = new Sound(0.8, k + 71); for (const [t, f] of [[0, 220], [0.075, 330], [0.15, 440]]) s.tone(t, 0.2, { f: xpts([0, f], [0.12, f * 1.9]), a: ad(0.004, 0.2, 0.36), wave: 'warm', lp: xpts([0, 900], [0.06, 4800], [0.2, 1200]), q: 2 }); whoosh(s, 0.02, 0.7, 500, 3000, 0.5, { top: 0.3, back: 700 }); chime(s, 0.15, 1318.5, 0.26, 0.4); return s.out(); } },
  wallStart: { level: -11, takes: 3, make: (k) => { const s = new Sound(0.25, k + 81), p = v(s, 0.1); [0, 0.011, 0.02].forEach((t, i) => s.ring(t, [[2700 * p * (1 + 0.1 * i), 0.4, 0.014], [1350 * p, 0.35, 0.02]])); thump(s, 0, 190 * p, 0.55, 0.045); s.air(0.015, 0.17, { a: curve([0, 0], [0.02, 0.4], [0.16, 0]), bp: xpts([0, 3400 * p], [0.16, 2000 * p]), q: 1.5 }); return s.out(); } },
  wallJump: { level: -9, push: 3, takes: 3, make: (k) => { const s = new Sound(0.4, k + 91), p = v(s, 0.06); s.ring(0, [[240 * p, 0.7, 0.07], [430 * p, 0.45, 0.05], [1100, 0.14, 0.02]]); thump(s, 0, 125 * p, 0.6, 0.07); whoosh(s, 0.01, 0.28, 600, 2400, 0.5, { top: 0.35 }); s.tone(0.015, 0.22, { f: xpts([0, 340 * p], [0.15, 820 * p]), a: ad(0.01, 0.2, 0.34), wave: 'tri', lp: 2600 }); return s.out(); } },
  climb: { level: -11, takes: 3, make: (k) => { const s = new Sound(0.42, k + 101); for (let i = 0; i < 6; i++) { const t = i * 0.052 + 0.006 * s.rnd(), f = 1500 * 1.16 ** i * v(s, 0.08); s.air(t, 0.05, { a: curve([0, 0], [0.004, 0.7], [0.045, 0]), bp: xpts([0, f], [0.045, f * 1.5]), q: 1.8 }); s.ring(t, [[260 * 1.05 ** i, 0.3, 0.035], [f * 1.3, 0.12, 0.012]]); } return s.out(); } },
  ledge: { level: -7, push: 4, takes: 3, make: (k) => { const s = new Sound(0.25, k + 111), p = v(s, 0.08); thump(s, 0, 175 * p, 0.8, 0.055); s.air(0, 0.04, { a: ad(0.0006, 0.022, 0.5), bp: 1250 * p }); s.ring(0.012, [[2450 * p, 0.3, 0.014], [3300 * p, 0.16, 0.01]]); return s.out(); } },
  mantle: { level: -9, push: 5, takes: 2, make: (k) => { const s = new Sound(0.6, k + 121); s.air(0, 0.4, { a: curve([0, 0], [0.12, 0.3], [0.22, 0.12], [0.3, 0.26], [0.39, 0]), bp: 850, q: 0.7, lp: 2600 }); for (let i = 0; i < 4; i++) s.air(0.04 + i * 0.07, 0.05, { a: curve([0, 0], [0.004, 0.5], [0.045, 0]), bp: xpts([0, 1700], [0.045, 2700]), q: 1.8 }); thump(s, 0.36, 135, 0.7, 0.07); thump(s, 0.4, 155, 0.5, 0.06); return s.out(); } },
  // The most important little sound in the game: velvet paw, then two bells a fifth apart, the second one left ringing.
  purrfect: { level: -8, takes: 3, make: (k) => {
    const s = new Sound(1.25, k + 131);
    thump(s, 0, 118, 0.75, 0.11); thump(s, 0.012, 176, 0.3, 0.06); s.air(0, 0.06, { a: ad(0.003, 0.04, 0.12), lp: 1400 });
    chime(s, 0.035, 1174.66, 0.55, 0.34); chime(s, 0.118, 1760, 0.8, 1.05);
    s.tone(0.118, 0.8, { f: (t) => 880 * (1 + 0.002 * sin1(6 * t)), a: ad(0.004, 0.75, 0.2), wave: 'tri' });
    s.tone(0.02, 0.36, { f: 98, a: curve([0, 0], [0.05, 0.22], [0.34, 0]), wave: 'warm', lp: 500, am: (t) => 0.5 + 0.5 * sin1(29 * t) });
    sparkle(s, 0.14, 0.6, 9 + k, 2700, 7600, 0.075);
    return s.out();
  } },
  railOn: { level: -10, push: 6, takes: 3, make: (k) => { const s = new Sound(0.55, k + 141), p = v(s, 0.05); thump(s, 0, 210 * p, 0.45, 0.04); s.ring(0, [[1180 * p, 0.3, 0.05], [2360 * p, 0.2, 0.09]]); s.tone(0.01, 0.42, { f: (t) => 1320 * p * (1 + 0.24 * (1 - Math.exp(-t / 0.09)) + 0.012 * sin1(13 * t)), a: ad(0.02, 0.38, 0.22) }); s.tone(0.01, 0.3, { f: (t) => 2640 * p * (1 + 0.24 * (1 - Math.exp(-t / 0.09))), a: ad(0.02, 0.24, 0.08) }); return s.out(); } },
  trick: { level: -9, takes: 3, make: (k) => { const s = new Sound(0.6, k + 151); s.air(0, 0.46, { a: curve([0, 0], [0.1, 0.6], [0.45, 0]), bp: xpts([0, 700], [0.4, 2300]), q: 1.4, am: (t) => 0.5 + 0.5 * sin1(11 * t - 0.25) }); const run = [[81, 86, 93], [81, 88, 93], [76, 81, 88]][k]; run.forEach((m, i) => note(s, 0.03 + i * 0.075, 'xylophone', m, 0.1, 0.7 + 0.1 * i, 0.8)); return s.out(); } },
  trickLand: { level: -8, push: 3, takes: 2, make: (k) => { const s = new Sound(0.7, k + 161); thump(s, 0, 120, 0.9, 0.08); thump(s, 0.025, 160, 0.5, 0.05); s.air(0, 0.08, { a: ad(0.002, 0.05, 0.25), bp: 1500 }); chime(s, 0.02, 1174.66, 0.4, 0.4); chime(s, 0.02, 1760, 0.4, 0.45); whoosh(s, 0, 0.35, 900, 2600, 0.25, { top: 0.3 }); return s.out(); } },
  stumble: { level: -8, push: 4, takes: 2, make: (k) => { const s = new Sound(0.8, k + 171); [[0, 620], [0.09, 500], [0.17, 390]].forEach(([t, f], i) => s.ring(t, [[f * v(s, 0.04), 0.6 - 0.1 * i, 0.06], [f * 2.3, 0.2, 0.03]])); [0, 0.1, 0.19].forEach((t) => thump(s, t, 120 * v(s, 0.1), 0.5, 0.06)); thump(s, 0.3, 82, 0.95, 0.14); s.air(0.3, 0.2, { a: ad(0.004, 0.16, 0.3), lp: 1100 }); s.tone(0.26, 0.3, { f: xpts([0, 330], [0.24, 150]), a: ad(0.02, 0.26, 0.22), wave: 'tri', lp: 1400 }); return s.out(); } },
  glideOn: { level: -10, push: 5, takes: 2, make: (k) => { const s = new Sound(0.6, k + 181); s.air(0, 0.2, { a: ad(0.012, 0.15, 0.9), lp: xpts([0, 900], [0.18, 250]) }); thump(s, 0.005, 95, 0.7, 0.09); whoosh(s, 0.04, 0.5, 420, 1100, 0.42, { top: 0.35, back: 600 }); return s.out(); } },
  bounce: { level: -7, push: 3, takes: 3, make: (k) => { const s = new Sound(0.85, k + 191), p = [1, 1.1, 0.92][k]; s.ring(0, [[105 * p, 0.8, 0.14], [168 * p, 0.4, 0.09]]); s.fm(0, 0.8, { f: (t) => p * (128 + 150 * (1 - Math.exp(-t / 0.1))) * (1 + 0.1 * Math.exp(-t / 0.22) * sin1(9.5 * t)), a: ad(0.006, 0.7, 0.62), ratio: 2.01, index: (t) => 2.4 * Math.exp(-t / 0.16) * (1 + 0.5 * sin1(9.5 * t)) }); s.air(0, 0.06, { a: ad(0.001, 0.04, 0.2), lp: 1800 }); return s.out(); } },

  // ---- getting hurt (only the dignity)
  bonk: { level: -6, push: 5, takes: 3, make: (k) => { const s = new Sound(0.75, k + 201), p = [1, 0.9, 1.12][k]; s.ring(0, [[512 * p, 0.95, 0.11], [905 * p, 0.42, 0.07], [1490 * p, 0.2, 0.035], [2300 * p, 0.1, 0.02]]); thump(s, 0, 104, 0.7, 0.1); s.air(0, 0.02, { a: ad(0.0005, 0.01, 0.3), bp: 2000 }); [0.13, 0.22, 0.31].forEach((t, i) => s.tone(t, 0.12, { f: xpts([0, 2100 + 260 * i], [0.05, 2600 + 260 * i], [0.1, 2300 + 260 * i]), a: ad(0.012, 0.09, 0.05) })); return s.out(); } },
  bump: { level: -9, push: 3, takes: 3, make: (k) => { const s = new Sound(0.3, k + 211), p = v(s, 0.1); thump(s, 0, 104 * p, 0.85, 0.09); s.air(0, 0.14, { a: ad(0.003, 0.09, 0.75), bp: 620, q: 0.6, lp: 1900 }); s.ring(0, [[270 * p, 0.4, 0.05], [510 * p, 0.28, 0.035]]); return s.out(); } },
  hit: { level: -4, push: 3, takes: 2, make: (k) => { const s = new Sound(0.75, k + 221); s.air(0, 0.1, { a: hits(0.05, [0, 1], [0.012, 0.6]), bp: 1700, q: 0.7, drive: 2 }); s.tone(0, 0.5, { f: xpts([0, 260], [0.1, 95], [0.45, 50]), a: ad(0.001, 0.4, 0.95), drive: 1.6 }); s.ring(0, [[410, 0.45, 0.1], [640, 0.5, 0.09], [1010, 0.32, 0.07]]); whoosh(s, 0.03, 0.4, 2600, 600, 0.35, { top: 0.2 }); s.tone(0.03, 0.4, { f: xpts([0, 960], [0.35, 250]), a: ad(0.01, 0.34, 0.32), wave: 'tri' }); return s.out(); } },
  spin: { level: -10.5, takes: 2, make: (k) => { const s = new Sound(1.15, k + 231), p = [1, 0.92][k]; s.tone(0, 1.05, { f: (t) => p * 940 * 0.3 ** (t / 1.05) * (1 + (0.04 + 0.07 * t) * sin1(10 * t * (1 - 0.25 * t))), a: curve([0, 0], [0.02, 0.5], [0.7, 0.4], [1.04, 0]), wave: 'tri' }); s.air(0, 1, { a: curve([0, 0], [0.08, 0.45], [1, 0]), bp: xpts([0, 1900], [1, 600]), q: 1.6, am: (t) => 0.5 + 0.5 * sin1(9 * t * (1 - 0.25 * t)) }); return s.out(); } },
  squash: { level: -5.5, push: 3, make: () => { const s = new Sound(0.75, 241); s.tone(0, 0.2, { f: xpts([0, 520], [0.12, 72]), a: ad(0.002, 0.2, 0.9) }); s.air(0.02, 0.25, { a: ad(0.004, 0.18, 0.7), lp: xpts([0, 2600], [0.2, 380]), q: 1.5 }); s.tone(0.3, 0.2, { f: xpts([0, 780], [0.07, 1500], [0.17, 1250]), a: curve([0, 0], [0.03, 0.26], [0.18, 0]), wave: 'hollow', lp: 4200 }); return s.out(); } },
  splash: { level: -5, takes: 2, make: (k) => {
    const s = new Sound(1.5, k + 251);
    thump(s, 0, 78, 0.8, 0.16); s.air(0, 1.2, { a: curve([0, 0], [0.01, 1], [0.1, 0.5], [0.24, 0.62], [0.6, 0.18], [1.18, 0]), bp: xpts([0, 900], [0.12, 2600], [1.1, 1100]), q: 0.55, lp: 8000 });
    for (let i = 0; i < 16; i++) { const t = 0.12 + 0.9 * ((i + Math.abs(s.rnd())) / 16) ** 1.2, f = 420 * 3.4 ** Math.abs(s.rnd()); s.tone(t, 0.09, { f: (x) => f * (1 + 7 * x), a: ad(0.004, 0.055, 0.2 * (1.1 - t * 0.8)) }); }
    return s.out();
  } },
  fall: { level: -14, make: () => { const s = new Sound(1.45, 261), f = (t: number): number => 1380 * 0.2 ** ((t / 1.35) ** 1.15) * (1 + 0.018 * sin1(6.5 * t)), a = curve([0, 0], [0.05, 0.6], [0.9, 0.5], [1.35, 0]); s.tone(0, 1.36, { f, a }); s.tone(0, 1.36, { f: (t) => f(t) * 2, a: (t) => a(t) * 0.16 }); s.air(0, 1.36, { a: (t) => a(t) * 0.22, bp: (t) => f(t) * 1.02, q: 4 }); whoosh(s, 0.3, 1.1, 900, 300, 0.12); return s.out(); } },
  respawn: { level: -7, make: () => { const s = new Sound(1.4, 271); [74, 76, 81, 86, 88, 93].forEach((m, i) => note(s, 0.05 + i * 0.075, 'celesta', m, 0.2, 0.35 + 0.1 * i, 0.6)); whoosh(s, 0, 0.56, 300, 4200, 0.4, { top: 0.9 }); s.tone(0.53, 0.08, { f: xpts([0, 320], [0.045, 980]), a: ad(0.002, 0.06, 0.6) }); chime(s, 0.56, 1174.66, 0.5, 0.7); chime(s, 0.56, 1760, 0.3, 0.6); sparkle(s, 0.56, 0.5, 9, 2500, 6500, 0.07); return s.out(); } },

  // ---- boxes and items
  boxPop: { level: -5.5, push: 6, takes: 4, make: (k) => { const s = new Sound(0.6, k + 281), run = [[86, 88, 93], [81, 88, 90], [83, 86, 95], [81, 86, 93]][k]; s.tone(0, 0.07, { f: xpts([0, 240], [0.035, 1050]), a: ad(0.001, 0.055, 0.9) }); s.air(0, 0.1, { a: hits(0.04, [0, 0.7], [0.02, 0.4]), bp: 620, q: 0.8 }); crumple(s, 0.01, 0.16, 8, 1500, 5000, 0.4); run.forEach((m, i) => note(s, 0.03 + 0.045 * i, 'glockenspiel', m, 0.2, 0.6, 0.45)); sparkle(s, 0.05, 0.35, 8, 2200, 6000, 0.09); return s.out(); } },
  // One tick of the wheel: takes 0 to 15 are the notes of a tune, played in order, tick after tick: see WALK in audio.ts.
  itemRoll: { level: -11, takes: 16, make: (k) => { const s = new Sound(0.32, k + 291), tune = [74, 81, 86, 81, 76, 81, 88, 81, 78, 83, 90, 83, 79, 86, 91, 86]; note(s, 0, 'marimba', tune[k], 0.08, k % 4 ? 0.55 : 0.8, 0.75); s.ring(0, [[2300, 0.09, 0.012]]); return s.out(); } },
  itemGet: { level: -7, push: 2, make: () => { const s = new Sound(0.95, 301); note(s, 0, 'marimba', 81, 0.1, 0.85, 0.7); note(s, 0.085, 'marimba', 86, 0.2, 0.95, 0.7); chime(s, 0, 880, 0.3, 0.2); chime(s, 0.085, 1174.66, 0.6, 0.7); chime(s, 0.085, 1760, 0.3, 0.6); thump(s, 0.085, 150, 0.3, 0.06); return s.out(); } },
  catnip: { level: -9, takes: 2, make: (k) => {
    const s = new Sound(1.35, k + 311);
    for (const t of [0, 0.13]) s.air(t, 0.11, { a: curve([0, 0], [0.075, 0.7], [0.105, 0]), bp: xpts([0, 1400], [0.1, 3400]), q: 1.6 }); // sniff, sniff
    s.tone(0.27, 0.8, { f: (t) => 262 * 3.2 ** Math.min(1, t / 0.55) * (1 + 0.05 * sin1(7 * t)), a: curve([0, 0], [0.05, 0.34], [0.5, 0.26], [0.78, 0]), wave: 'warm', lp: xpts([0, 700], [0.5, 4200]), q: 2.2 });
    for (let i = 0; i < 9; i++) { const f = 500 * 1.22 ** i; s.tone(0.3 + i * 0.055, 0.09, { f: xpts([0, f], [0.06, f * 1.35]), a: ad(0.004, 0.06, 0.2) }); }
    whoosh(s, 0.27, 0.9, 500, 3600, 0.5, { top: 0.35, back: 700 }); thump(s, 0.27, 90, 0.6, 0.12);
    return s.out();
  } },
  hairball: { level: -6, takes: 2, make: (k) => {
    const s = new Sound(0.95, k + 321), o = (d: number, f0: number, seed: number): Float32Array => utter({ dur: d, f0: pts([0, f0 * 0.9], [d * 0.6, f0 * 1.2], [d, f0 * 0.8]), level: curve([0, 0], [0.02, 1], [d * 0.7, 0.7], [d, 0]), mouth: [() => 620, () => 1250, () => 2700, () => 4600], open: curve([0, 0.3], [d * 0.5, 0.9], [d, 0.4]), bright: 0.6, breath: () => 0.9, rough: () => 0.9, lift: 0.3 }, { formant: 0.95, rasp: 0.5 }, seed);
    s.add(0, o(0.17, 105, k + 1), 0.5); s.add(0.21, o(0.15, 120, k + 2), 0.65); s.add(0.4, o(0.12, 150, k + 3), 0.8);
    s.tone(0.53, 0.12, { f: xpts([0, 210], [0.05, 520]), a: ad(0.002, 0.09, 0.9) }); s.air(0.53, 0.05, { a: ad(0.0008, 0.03, 0.8), bp: 1500 }); whoosh(s, 0.54, 0.3, 1500, 700, 0.5, { top: 0.2 });
    return s.out();
  } },
  hairballBounce: { level: -12, push: 3, takes: 3, make: (k) => { const s = new Sound(0.28, k + 331), p = v(s, 0.12); s.tone(0, 0.16, { f: xpts([0, 310 * p], [0.04, 135 * p], [0.15, 190 * p]), a: ad(0.002, 0.13, 0.7), drive: 1.6 }); s.air(0, 0.12, { a: ad(0.002, 0.08, 1.3), bp: xpts([0, 1500 * p], [0.1, 520 * p]), q: 2.4 }); return s.out(); } },
  yarnRoll: { level: -11, push: 3, takes: 2, make: (k) => { const s = new Sound(1.2, k + 341); for (let i = 0; i < 9; i++) thump(s, 0.02 + i * 0.118 * v(s, 0.05), 105 * v(s, 0.1), 0.5 * (1 - i * 0.06), 0.07); s.air(0, 1.1, { a: curve([0, 0], [0.1, 0.5], [0.8, 0.4], [1.1, 0]), bp: 700, q: 0.7, lp: 2400, am: (t) => 0.55 + 0.45 * sin1(17 * t) }); return s.out(); } },
  yarnHit: { level: -4.5, push: 4, takes: 2, make: (k) => { const s = new Sound(1.05, k + 351); for (let i = 0; i < 6; i++) whoosh(s, 0.045 * i, 0.11, 700 * 1.15 ** i, 1500 * 1.15 ** i, 0.55, { q: 1.8 }); thump(s, 0.02, 95, 0.8, 0.12); note(s, 0.3, 'pizzicato', 57, 0.3, 1, 0.9); note(s, 0.3, 'pizzicato', 63, 0.3, 0.8, 0.6); s.tone(0.3, 0.5, { f: (t) => 300 * (1 - 0.35 * Math.min(1, t / 0.4)) * (1 + 0.09 * sin1(12 * t)), a: ad(0.005, 0.45, 0.26), wave: 'tri' }); return s.out(); } },
  // AAAH, A CUCUMBER.
  cucumber: { level: -7, takes: 2, make: (k) => { const s = new Sound(1.05, k + 361); for (const m of [88, 89, 94]) note(s, 0, 'spiccato', m, 0.09, 1, 0.75); note(s, 0, 'pizzicato', 76, 0.1, 1, 0.8); s.tone(0.06, 0.34, { f: xpts([0, 420], [0.26, 2300 + 200 * k]), a: curve([0, 0], [0.03, 0.42], [0.24, 0.34], [0.33, 0]), wave: 'tri' }); s.fm(0.05, 0.6, { f: (t) => 190 * (1 + 0.9 * (1 - Math.exp(-t / 0.07))) * (1 + 0.12 * Math.exp(-t / 0.2) * sin1(13 * t)), a: ad(0.004, 0.5, 0.42), ratio: 2, index: (t) => 2.6 * Math.exp(-t / 0.12) }); drum(s, 0.42, 'brush', 'woodH', 0.8, 0.7); drum(s, 0.52, 'brush', 'woodL', 0.7, 0.7); return s.out(); } },
  boxOn: { level: -7, push: 5, takes: 2, make: (k) => { const s = new Sound(0.6, k + 371), p = [1, 0.93][k]; const thud = (t: number, g: number): void => { s.ring(t, [[148 * p, 0.8 * g, 0.12], [262 * p, 0.55 * g, 0.08], [415 * p, 0.3 * g, 0.05]]); s.air(t, 0.12, { a: ad(0.001, 0.07, 0.6 * g), bp: 640 * p, q: 0.8 }); }; whoosh(s, 0, 0.14, 400, 900, 0.3); thud(0.1, 1); thud(0.21, 0.4); crumple(s, 0.11, 0.25, 7, 900, 2600, 0.3, 0.01); return s.out(); } },
  boxBlock: { level: -5, push: 6, takes: 2, make: (k) => { const s = new Sound(0.8, k + 381); s.ring(0, [[132, 0.9, 0.14], [240, 0.6, 0.09], [390, 0.35, 0.05]]); s.air(0, 0.16, { a: ad(0.0008, 0.09, 1), bp: 820, q: 0.7, drive: 1.6 }); crumple(s, 0.04, 0.5, 26, 700, 3800, 0.42, 0.011); s.air(0.05, 0.45, { a: curve([0, 0], [0.05, 0.22], [0.44, 0]), bp: 1500, q: 0.6 }); return s.out(); } },
  feather: { level: -9.5, make: () => { const s = new Sound(1.3, 391); for (let i = 0; i < 6; i++) s.add(i * 0.07, renderHit('brush', 'sleigh', 0.75 - 0.07 * i, 40 + i), 0.9); whoosh(s, 0.02, 0.9, 450, 3300, 0.6, { top: 0.4 }); [69, 74, 76, 81, 86, 88, 93, 98].forEach((m, i) => note(s, 0.05 + i * 0.042, 'harp', m, 0.3, 0.55 + 0.04 * i, 0.6)); return s.out(); } },
  hiss: { level: -5, takes: 2, make: (k) => { const s = new Sound(1.3, k + 401), h = catVoice({ pitch: 0.95, formant: 0.95, rasp: 0.4 }, 'hiss', k + 1); s.tone(0, 0.5, { f: xpts([0, 150], [0.4, 44]), a: ad(0.002, 0.45, 0.8) }); s.add(0, h, 1.5); whoosh(s, 0, 0.8, 1800, 380, 0.5, { top: 0.12 }); return s.out(); } },
  // Tab, pssht, krrrrrk, tonk. And then the heavens open.
  tuna: { level: -4.5, push: 7, make: () => {
    const s = new Sound(3.2, 411), lid: Mode[] = [[1240, 0.5, 0.07], [2130, 0.4, 0.09], [3380, 0.32, 0.07], [5150, 0.2, 0.05]];
    s.ring(0, lid, 0.55); s.air(0, 0.012, { a: ad(0.0004, 0.006, 0.7), bp: 3000 });
    s.air(0.12, 0.26, { a: curve([0, 0], [0.006, 0.85], [0.05, 0.55], [0.25, 0]), bp: xpts([0, 5200], [0.24, 3300]), q: 0.6, lp: 9500 });
    const peel = curve([0, 0], [0.05, 0.55], [0.45, 0.8], [0.6, 1], [0.64, 0]), teeth = (t: number): number => 62 * t + 58 * t * t; // the scored rim gives way tooth by tooth, faster and faster
    s.air(0.42, 0.65, { a: peel, bp: xpts([0, 1500], [0.62, 3100]), q: 1.3, am: (t) => { const x = teeth(t) % 1; return Math.exp(-x * 7) * 1.5; } });
    s.air(0.42, 0.65, { a: (t) => peel(t) * 0.55, bp: xpts([0, 3600], [0.62, 5600]), q: 2, am: (t) => { const x = (teeth(t) + 0.08) % 1; return Math.exp(-x * 9) * 1.5; } });
    s.ring(1.06, [[820, 0.6, 0.16], [1430, 0.5, 0.2], [2370, 0.3, 0.15], [3900, 0.16, 0.1]], 0.8); s.tone(1.06, 0.15, { f: xpts([0, 210], [0.12, 320]), a: ad(0.002, 0.12, 0.4) });
    for (const m of [62, 69, 74, 78, 81]) note(s, 1.16, 'choir', m, 1.0, 0.85, 0.42);
    [74, 76, 78, 81, 86, 88, 90, 93, 98].forEach((m, i) => note(s, 1.16 + i * 0.045, 'harp', m, 0.6, 0.75, 0.6));
    for (const [t, m] of [[1.2, 81], [1.32, 83], [1.44, 86], [1.68, 90]]) note(s, t, 'trumpet', m, t > 1.6 ? 0.5 : 0.1, 0.9, 0.5);
    sparkle(s, 1.2, 1.2, 26, 2400, 7600, 0.09);
    return s.out();
  } },
  cone: { level: -6, push: 6, make: () => { const s = new Sound(1.35, 421); s.ring(0, [[310, 0.6, 0.07], [625, 0.4, 0.05], [940, 0.25, 0.035], [1560, 0.12, 0.02]]); s.air(0, 0.05, { a: ad(0.001, 0.03, 0.4), bp: 1100 }); s.air(0.04, 0.4, { a: curve([0, 0], [0.04, 0.5], [0.39, 0]), bp: xpts([0, 2600], [0.36, 260]), q: 4 }); for (const [t, m, d] of [[0.3, 62, 0.2], [0.56, 57, 0.5]]) { const [x] = renderNote('mutedTrumpet', m, d, 0.8, 9); s.add(t, x, 1.7); } return s.out(); } },
  reddot: { level: -13, make: () => { const s = new Sound(1.25, 431); const f = (t: number): number => (2050 + 520 * sin1(1.7 * t)) * (1 + 0.035 * sin1(19 * t)); s.tone(0, 1.15, { f, a: curve([0, 0], [0.03, 0.34], [0.9, 0.26], [1.14, 0]) }); s.tone(0, 1.15, { f: (t) => f(t) * 0.5, a: curve([0, 0], [0.03, 0.3], [0.9, 0.2], [1.14, 0]), wave: 'warm', lp: 3200, am: (t) => 0.6 + 0.4 * sin1(50 * t) }); s.air(0, 0.06, { a: ad(0.001, 0.04, 0.4), bp: 4200 }); return s.out(); } },
  reddotHit: { level: -4.5, push: 3, make: () => { const s = new Sound(1.0, 441); s.tone(0, 0.3, { f: xpts([0, 2600], [0.16, 160]), a: ad(0.001, 0.2, 0.5), wave: 'warm', lp: 5200 }); s.air(0, 0.2, { a: ad(0.001, 0.12, 0.5), bp: xpts([0, 4800], [0.18, 700]), q: 1.2, am: (t) => 0.6 + 0.4 * sin1(90 * t) }); [0.02, 0.11, 0.17, 0.25, 0.3].forEach((t, i) => { thump(s, t, 88 * v(s, 0.15), 0.9 - 0.12 * i, 0.12); s.air(t, 0.12, { a: ad(0.003, 0.08, 0.3), lp: 1100 }); }); return s.out(); } },
  roomba: { level: -10, make: () => { const s = new Sound(2.3, 451); [[0, 81], [0.11, 86], [0.22, 93]].forEach(([t, m]) => note(s, t, 'squareLead', m, 0.09, 0.8, 0.55)); const f = (t: number): number => 58 + 150 * (1 - Math.exp(-t / 0.32)); s.tone(0.32, 1.9, { f, a: curve([0, 0], [0.25, 0.4], [1.3, 0.4], [1.88, 0]), wave: 'warm', lp: 1700 }); s.tone(0.32, 1.9, { f: (t) => f(t) * 4.02, a: curve([0, 0], [0.4, 0.13], [1.3, 0.13], [1.88, 0]), wave: 'tri' }); s.air(0.32, 1.9, { a: curve([0, 0], [0.4, 0.36], [1.3, 0.36], [1.88, 0]), bp: (t) => 900 + 5 * f(t), q: 0.7, am: (t) => 0.7 + 0.3 * sin1(23 * t) }); return s.out(); } },
  // Takes 0 to 7 climb a scale, crunch by crunch: see WALK in audio.ts.
  kibble: { level: -11, push: 4, takes: 8, make: (k) => { const s = new Sound(0.3, k + 461); crumple(s, 0, 0.055, 6, 1500, 4600, 0.8, 0.006); s.ring(0, [[430 * v(s, 0.1), 0.35, 0.025]]); note(s, 0.018, 'glockenspiel', [86, 88, 90, 93, 95, 98, 100, 102][k], 0.1, 0.55, 0.5); return s.out(); } },

  // ---- knocking things off other things
  knockCeramic: { level: -8, push: 5, takes: 3, make: (k) => { const s = new Sound(1.1, k + 471), p = v(s, 0.1); s.ring(0, [[1620 * p, 0.7, 0.16], [2870 * p, 0.4, 0.12], [4350 * p, 0.2, 0.08], [540 * p, 0.35, 0.05]]); s.air(0, 0.04, { a: ad(0.0005, 0.022, 0.6), bp: 2600 }); debris(s, 0.02, 0.55, 13, 1700, 5200, 0.05, 0.3); return s.out(); } },
  knockGlass: { level: -9, push: 4, takes: 3, make: (k) => { const s = new Sound(0.95, k + 481), p = v(s, 0.08); s.ring(0, [[2410 * p, 0.5, 0.22], [3890 * p, 0.4, 0.18], [5900 * p, 0.2, 0.12]]); s.air(0, 0.09, { a: ad(0.0005, 0.06, 0.55), hp: 3200, lp: 10500 }); debris(s, 0.015, 0.52, 20, 2300, 7200, 0.07, 0.24); return s.out(); } },
  knockMetal: { level: -8.5, push: 4, takes: 3, make: (k) => { const s = new Sound(1, k + 491), p = v(s, 0.12), list = metal(900 + k, 15, 380 * p, 5200 * p, 0.55, -0.35); [[0, 1], [0.17, 0.5], [0.28, 0.34], [0.36, 0.24], [0.42, 0.17], [0.465, 0.12]].forEach(([t, g]) => s.ring(t, list.map(([f, a, d]): Mode => [f, a, d * (t ? 0.4 : 0.8)]), 0.22 * g)); s.air(0, 0.02, { a: ad(0.0005, 0.01, 0.4), bp: 3500 }); return s.out(); } },
  knockWood: { level: -9, push: 7, takes: 3, make: (k) => { const s = new Sound(0.75, k + 501); [[0, 1], [0.13, 0.55], [0.21, 0.5], [0.3, 0.28], [0.36, 0.18]].forEach(([t, g]) => { const f = 430 * v(s, 0.22); s.ring(t + 0.01 * s.rnd(), [[f, 0.7 * g, 0.055], [f * 2.4, 0.3 * g, 0.035], [f * 4.1, 0.13 * g, 0.02]]); }); thump(s, 0, 140, 0.4, 0.05); return s.out(); } },
  knockPaper: { level: -9, push: 5, takes: 2, make: (k) => { const s = new Sound(0.8, k + 511); for (let i = 0; i < 6; i++) s.air(i * 0.055 * v(s, 0.1), 0.06, { a: curve([0, 0], [0.012, 0.4], [0.055, 0]), bp: 1700 * v(s, 0.25), q: 0.8, lp: 5200 }); thump(s, 0.36, 98, 0.95, 0.1); s.air(0.36, 0.12, { a: ad(0.001, 0.07, 0.7), bp: 700, q: 0.7 }); crumple(s, 0.37, 0.2, 7, 1500, 4200, 0.2); return s.out(); } },
  knockPlastic: { level: -10, push: 6, takes: 3, make: (k) => { const s = new Sound(0.85, k + 521); let t = 0; for (let i = 0; i < 7; i++) { const g = 0.72 ** i, f = 690 * v(s, 0.12); s.ring(t, [[f, 0.7 * g, 0.045], [f * 1.83, 0.45 * g, 0.03], [f * 3.1, 0.2 * g, 0.018]]); t += 0.17 * 0.74 ** i; } return s.out(); } },
  knockPlant: { level: -8, push: 5, takes: 2, make: (k) => { const s = new Sound(1.2, k + 531); thump(s, 0, 108, 0.9, 0.11); s.ring(0, [[780 * v(s, 0.1), 0.45, 0.06], [1390, 0.3, 0.05], [2200, 0.12, 0.03]]); debris(s, 0.02, 0.35, 6, 900, 2400, 0.03, 0.25); s.air(0.03, 0.6, { a: curve([0, 0], [0.05, 0.4], [0.58, 0]), bp: 1100, q: 0.6, lp: 3000 }); crumple(s, 0.05, 0.75, 22, 2200, 6500, 0.26, 0.007); return s.out(); } },
  knockSoft: { level: -11, takes: 2, make: (k) => { const s = new Sound(0.45, k + 541); thump(s, 0, 88, 0.9, 0.1); s.air(0, 0.14, { a: ad(0.006, 0.1, 0.5), lp: 850 }); s.tone(0.05, 0.14, { f: xpts([0, 900], [0.05, 1450], [0.13, 1100]), a: curve([0, 0], [0.03, 0.14], [0.13, 0]), wave: 'hollow', lp: 3600 }); return s.out(); } },

  // ---- the zoomies, and the race
  zoomiesReady: { level: -6.5, make: () => { const s = new Sound(1.6, 551); s.tone(0, 0.8, { f: xpts([0, 82], [0.75, 146]), a: curve([0, 0], [0.5, 0.5], [0.8, 0]), wave: 'warm', lp: 900, am: (t) => 0.5 + 0.5 * sin1(25 * t + 12 * t * t) }); [69, 74, 76, 81, 86, 88, 93].forEach((m, i) => { note(s, 0.1 + i * 0.07, 'vibraphone', m, 0.25, 0.5 + 0.06 * i, 0.55); }); chime(s, 0.6, 1760, 0.6, 0.9); chime(s, 0.6, 2349.3, 0.3, 0.8); sparkle(s, 0.6, 0.7, 14, 2600, 7200, 0.09); return s.out(); } },
  // The motif at full gallop, a cat with enormous pupils, and a cymbal.
  zoomies: { level: -4, make: () => {
    const s = new Sound(2.1, 561);
    const run: [number, number][] = [[0, 81], [0.06, 84], [0.12, 86], [0.24, 81], [0.3, 84], [0.36, 89], [0.48, 88], [0.54, 86], [0.6, 84], [0.72, 93]];
    for (const [t, m] of run) { note(s, t, 'xylophone', m, 0.1, 0.95, 0.75); note(s, t, 'trumpet', m - 12, t > 0.7 ? 0.4 : 0.07, 0.95, 0.4); }
    whoosh(s, 0, 0.75, 350, 4200, 0.55, { top: 0.92 }); for (let i = 0; i < 12; i++) drum(s, i * 0.06, 'rock', 'snare', 0.3 + 0.05 * i, 0.5);
    s.tone(0.72, 0.7, { f: xpts([0, 170], [0.5, 42]), a: ad(0.002, 0.65, 0.8) }); drum(s, 0.72, 'rock', 'crash', 0.9, 0.9);
    const cry = catVoice({ pitch: 1.12, formant: 1.05, rasp: 0.2 }, 'yowl', 3).slice(0, Math.round(1.3 * SR)); fades(cry, 0.01, 0.35); s.add(0.66, cry, 0.8); whoosh(s, 0.7, 1.1, 3800, 420, 0.5, { top: 0.1 });
    return s.out();
  } },
  overtake: { level: -9, make: () => { const s = new Sound(0.6, 571); whoosh(s, 0, 0.22, 700, 2600, 0.5); note(s, 0.02, 'pizzicato', 74, 0.08, 0.9, 0.8); note(s, 0.1, 'pizzicato', 81, 0.15, 1, 0.8); note(s, 0.1, 'vibraphone', 93, 0.2, 0.7, 0.45); return s.out(); } },
  overtaken: { level: -11, make: () => { const s = new Sound(0.6, 581); whoosh(s, 0, 0.24, 2000, 600, 0.4); note(s, 0.02, 'pizzicato', 69, 0.08, 0.8, 0.8); note(s, 0.1, 'pizzicato', 62, 0.2, 0.9, 0.9); return s.out(); } },
  lap: { level: -6, make: () => { const s = new Sound(1.5, 591); chime(s, 0, 2349.3, 0.75, 1.2); s.ring(0, [[4186, 0.14, 0.7], [6270, 0.07, 0.4]]); [[0, 74], [0.09, 81], [0.18, 86]].forEach(([t, m]) => { note(s, t, 'marimba', m, 0.15, 0.85, 0.75); note(s, t, 'vibraphone', m, 0.3, 0.7, 0.4); }); return s.out(); } },
  finalLap: { level: -4, make: () => jingle({
    bpm: 168, space: 'hall', key: 'D major', tracks: { tp: { inst: 'trumpet', vol: 0.9, stem: 'lead' }, br: { inst: 'brass', vol: 0.8 }, x: { inst: 'xylophone', vol: 0.55 }, b: { inst: 'fingerBass', vol: 0.8 }, d: { kit: 'rock', vol: 0.85 } },
    sections: { A: { bars: 2, play: { tp: motif('D5', 'major', 'beat') + ' | D6!:2. r:4', x: motif('D6', 'major', 'beat') + ' | A6:16 B6 D7 r D7:4 r:2', br: 'D4+F#4+A4!^:4 r:4 G4+B4+D5!^:4 A4+C#5+E5!^:4 | F#4+A4+D5!:2. r:4', b: 'D2:4 D2:4 G2:4 A2:4 | D2:2. r:4', d: { snare: 'xxxxxxxxxxxxxxxx | X... .... .... ....', kick: 'x...x...x...x... | X... .... .... ....', crash: '. | X...' } } } }, form: 'A',
  }) },
  finish: { level: -4, make: () => jingle({
    bpm: 132, space: 'hall', key: 'D major', tracks: { br: { inst: 'brass', vol: 0.9, stem: 'lead' }, st: { inst: 'tremoloStrings', vol: 0.5 }, tb: { inst: 'tubularBells', vol: 0.5 }, h: { inst: 'harp', vol: 0.6 }, d: { kit: 'orchestra', vol: 0.9 } },
    sections: { A: { bars: 2, play: { br: 'A4+D5:8t A4+D5 A4+D5 D4+F#4+A4+D5!:2. | -:4 r:2.', st: 'D4+F#4+A4+D5:1 | -:2 r:2', tb: 'r:4 D5:2. | .', h: 'r:4 [D4 F#4 A4 D5 F#5 A5 D6 F#6]:4 A6:2 | .', d: { kick: '.X..', crash: '.X..', snare: '[xxx]...', tri: '.x..' } } } }, form: 'A',
  }) },
  uiMove: { level: -14, push: 4, takes: 3, make: (k) => { const s = new Sound(0.12, k + 601); s.ring(0, [[760 * [1, 1.04, 0.97][k], 0.7, 0.028], [1520, 0.2, 0.016]]); thump(s, 0, 230, 0.35, 0.025); return s.out(); } },
  uiSelect: { level: -9, push: 3, make: () => { const s = new Sound(0.6, 611); thump(s, 0, 165, 0.6, 0.05); note(s, 0, 'marimba', 74, 0.08, 0.85, 0.8); note(s, 0.07, 'marimba', 81, 0.2, 0.95, 0.85); chime(s, 0.07, 1760, 0.16, 0.4); return s.out(); } },
  uiBack: { level: -11, push: 3, make: () => { const s = new Sound(0.45, 621); note(s, 0, 'marimba', 76, 0.07, 0.75, 0.8); note(s, 0.065, 'marimba', 69, 0.15, 0.75, 0.85); thump(s, 0.065, 140, 0.4, 0.05); return s.out(); } },
  uiError: { level: -10, make: () => { const s = new Sound(0.42, 631); for (const t of [0, 0.12]) { s.tone(t, 0.11, { f: 155, a: ad(0.004, 0.11, 0.7), wave: 'warm', lp: 900 }); s.tone(t, 0.1, { f: 164.5, a: ad(0.004, 0.1, 0.5), wave: 'warm', lp: 900 }); } return s.out(); } },
  uiStart: { level: -5, make: () => { const s = new Sound(1.6, 641); [[0, 69], [0.08, 72], [0.16, 74], [0.32, 81]].forEach(([t, m], i) => { note(s, t, 'vibraphone', m, i === 3 ? 0.8 : 0.1, 0.9, 0.7); note(s, t, 'pizzicato', m - 12, 0.1, 0.9, 0.6); }); for (const m of [74, 78, 81]) note(s, 0.32, 'brass', m - 12, 0.3, 0.9, 0.5); drum(s, 0.32, 'brush', 'crash', 0.6, 0.8); drum(s, 0.32, 'brush', 'kick', 0.9, 0.8); s.add(0.42, catVoice({ pitch: 1.05, formant: 1, rasp: 0 }, 'happy', 2), 0.75); return s.out(); } },
  uiToggle: { level: -12, push: 5, takes: 2, make: (k) => { const s = new Sound(0.15, k + 651); s.ring(0, [[1150, 0.5, 0.02], [2300, 0.2, 0.012]]); s.ring(0.032, [[k ? 1500 : 1750, 0.6, 0.028], [3300, 0.16, 0.014]]); return s.out(); } },
  unlock: { level: -5, make: () => jingle({
    bpm: 120, space: 'dream', key: 'D major', tracks: { c: { inst: 'celesta', vol: 0.9, stem: 'lead' }, h: { inst: 'harp', vol: 0.7 }, s: { inst: 'strings', vol: 0.5 }, b: { inst: 'glockenspiel', vol: 0.4 }, d: { kit: 'orchestra', vol: 0.6 } },
    sections: { A: { bars: 2, play: { c: 'A5:16 B5:16 D6:8 A5:16 B5:16 F#6:8 E6:16 D6:16 A6:4. | D7:4 r:2.', h: '[D3 A3 D4 F#4 A4 D5 F#5 A5]:4 [B3 D4 G4 B4 D5 G5 B5 D6]:4 A6+D6:2 | .', s: 'D4+F#4+A4:4 G4+B4+D5:4 D4+A4+D5+F#5:2 | -:2 r:2', b: 'r:2 A6+D7:2 | .', d: { sleigh: '..x. | .', tri: '..x. | .', crash: '..o. | .' } } } }, form: 'A',
  }) },

  // ---- the world
  // A stadium full of cats.
  crowd: { level: -7, takes: 2, make: (k) => {
    const L = new Loop(4.4, 661 + k), N = new Noise(660 + k), moods = ['meow', 'happy', 'mrrp', 'yowl', 'chirp', 'trill', 'meow'] as const, n = 54;
    for (let i = 0; i < n; i++) { const x = catVoice({ pitch: 1.08 + 0.45 * N.next(), formant: 1.03 + 0.2 * N.next(), rasp: Math.max(0, 0.4 * N.next()) }, moods[i % 7], i * 3 + k), far = 0.35 + 0.65 * Math.abs(N.next()), t = 0.05 + 2.7 * ((i + N.next()) / n); filt(x, 'lp', 1700 + 5200 * far, 0.7); L.add(Math.max(0, t), x, 0.55 * far, N.next() * 0.9); }
    const swell: Ctl = curve([0, 0], [0.35, 0.8], [1.6, 1], [3.3, 0.5], [4.3, 0]);
    L.noise({ a: (p) => 0.15 * swell(p * 4.4), bp: 1500, q: 0.5 }); // four hundred paws, clapping
    for (const x of [L.l, L.r]) { for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, (x.length - i) / (0.9 * SR)); fades(x, 0.01, 0.2); }
    return [L.l, L.r];
  } },
  dogBark: { level: -6, takes: 3, make: (k) => {
    const s = new Sound(0.75, k + 671), woof = (t: number, p: number, g: number): void => { s.add(t, utter({ dur: 0.19, f0: xpts([0, 165 * p], [0.05, 330 * p], [0.19, 130 * p]), level: curve([0, 0], [0.018, 1], [0.08, 0.8], [0.185, 0]), mouth: [curve([0, 420], [0.06, 880], [0.18, 430]), curve([0, 950], [0.06, 1450], [0.18, 850]), () => 2500, () => 3600], open: curve([0, 0.4], [0.05, 1], [0.18, 0.4]), bright: 0.55, breath: () => 0.35, rough: () => 0.55, lift: 0 }, { formant: 0.92, rasp: 0.4 }, k * 7 + 3), g); thump(s, t, 120 * p, 0.3 * g, 0.08); };
    woof(0, [1, 0.92, 1.1][k], 1); if (k !== 1) woof(0.27, [1.06, 1, 1][k], 0.85);
    return s.out();
  } },
  train: { level: -5, make: () => {
    const L = new Loop(5, 681), near = curve([0, 0], [0.9, 0.5], [2, 1], [3, 0.8], [4.9, 0]);
    L.noise({ a: (p) => near(p * 5) * 1.6, lp: 170, q: 1 }); L.noise({ a: (p) => near(p * 5) * 0.45, bp: 700, q: 0.6 }); L.noise({ a: (p) => near(p * 5) * 0.12, bp: 3100, q: 2.5 });
    for (let i = 0; i < 9; i++) for (const d of [0, 0.13]) { const t = 0.5 + i * 0.46 + d, s = new Sound(0.2, i * 2 + d * 10); s.ring(0, [[95, 0.9, 0.12], [310, 0.5, 0.06], [820, 0.3, 0.04], [2100, 0.12, 0.03]]); s.air(0, 0.05, { a: ad(0.001, 0.03, 0.4), bp: 1200 }); L.add(t, s.b, near(t) * 0.8, -0.5 + (t / 5)); }
    const horn = new Sound(1.5); for (const f of [311, 392, 466]) horn.tone(0, 1.3, { f: (t) => f * (1 - 0.012 * t), a: curve([0, 0], [0.07, 0.3], [1, 0.26], [1.28, 0]), wave: 'warm', lp: 2100 }); L.add(0.35, horn.b, 0.55, -0.3);
    for (const x of [L.l, L.r]) fades(x, 0.05, 0.4);
    return [L.l, L.r];
  } },
  thunder: { level: -5, takes: 2, make: (k) => {
    const L = new Loop(5.2, 691 + k), roll = curve([0, 0], [0.03, 1], [0.25, 0.45], [0.7, 0.8], [1.3, 0.38], [1.9, 0.6], [3, 0.24], [5.1, 0]), N = new Noise(690 + k);
    L.noise({ a: (p) => roll(p * 5.2) * 2.2, lp: (p) => 130 + 260 * Math.exp(-p * 9), q: 0.9 }); L.noise({ a: (p) => roll(p * 5.2) * 0.6 * Math.exp(-p * 6), bp: 480, q: 0.5 });
    const s = new Sound(0.7, 6 + k); s.air(0, 0.6, { a: hits(0.12, [0, 1], [0.035, 0.6], [0.08, 0.8], [0.15, 0.4]), lp: xpts([0, 7000], [0.5, 900]), hp: 200 }); L.add(0.01, s.b, 0.5, N.next() * 0.5);
    for (const x of [L.l, L.r]) fades(x, 0.002, 0.8);
    return [L.l, L.r];
  } },
  camera: { level: -8, push: 7, make: () => { const s = new Sound(0.5, 701); const click = (t: number, f: number, g: number): void => { s.ring(t, [[f, 0.5 * g, 0.02], [f * 1.9, 0.35 * g, 0.014], [f * 3.2, 0.2 * g, 0.009]]); s.air(t, 0.02, { a: ad(0.0004, 0.01, 0.6 * g), bp: 3400 }); }; click(0, 1250, 1); click(0.075, 1680, 0.85); s.air(0.1, 0.24, { a: curve([0, 0], [0.03, 0.1], [0.23, 0]), bp: xpts([0, 1500], [0.22, 2700]), q: 3 }); return s.out(); } },
  whoosh: { level: -9, takes: 3, make: (k) => { const s = new Sound(0.6, k + 711), p = [1, 1.25, 0.8][k]; whoosh(s, 0, 0.5, 420 * p, 2100 * p, 0.9, { top: 0.5, back: 520 * p }); s.air(0, 0.45, { a: curve([0, 0], [0.24, 0.05], [0.44, 0]), hp: 3500, lp: 9000 }); return s.out(); } },
  toaster: { level: -5, make: () => { const s = new Sound(1.6, 721); s.ring(0, [[190, 0.8, 0.09], [410, 0.5, 0.07], [1130, 0.4, 0.05], [2570, 0.25, 0.04]]); s.air(0, 0.05, { a: ad(0.0006, 0.03, 0.7), bp: 1800 }); s.fm(0.01, 0.5, { f: (t) => 240 * (1 + 0.5 * (1 - Math.exp(-t / 0.06))) * (1 + 0.06 * Math.exp(-t / 0.15) * sin1(22 * t)), a: ad(0.003, 0.4, 0.4), ratio: 3.7, index: (t) => 3 * Math.exp(-t / 0.1) }); s.ring(0.1, [[2093, 0.6, 1.1], [4190, 0.26, 0.7], [6290, 0.12, 0.4]]); whoosh(s, 0.02, 0.35, 500, 2200, 0.5, { top: 0.3 }); return s.out(); } },
  bell: { level: -6, push: 2, make: () => { const s = new Sound(4.5, 731); note(s, 0, 'churchBell', 62, 3, 1); s.ring(0, [[2380, 0.1, 0.5], [3390, 0.07, 0.35], [4710, 0.04, 0.2]]); s.air(0, 0.02, { a: ad(0.0005, 0.012, 0.3), bp: 3200 }); return s.out(); } },
  // The low note comes first; the shimmer needs half a second to wake up.
  gong: { level: -5, push: 2, make: () => {
    const s = new Sound(5.5, 741), bronze = metal(77, 40, 118, 5200, 3.6, -0.22), wash = new Sound(5.5, 742);
    s.ring(0, [[98, 0.62, 4.2], [147, 0.36, 3.3], [238, 0.32, 2.7], [356, 0.22, 2.2]]); s.ring(0, bronze, 0.1); s.air(0, 0.06, { a: ad(0.002, 0.04, 0.4), lp: 1200 });
    wash.ring(0, bronze, 0.34); wash.air(0, 3.5, { a: curve([0, 0], [0.6, 0.2], [3.4, 0]), bp: xpts([0, 900], [0.7, 3000], [3.2, 1100]), q: 0.6 }); wash.all({ am: (t) => 1 - Math.exp(-t / 0.28) });
    s.add(0, wash.b); s.all({ am: (t) => 0.92 + 0.08 * sin1(2.7 * t) });
    return s.out();
  } },
  pageTurn: { level: -12, takes: 3, make: (k) => { const s = new Sound(0.55, k + 751), p = v(s, 0.15); s.air(0, 0.42, { a: curve([0, 0], [0.09, 0.5], [0.2, 0.25], [0.29, 0.6], [0.41, 0]), bp: curve([0, 1500 * p], [0.28, 3400 * p], [0.41, 2200 * p]), q: 0.7, lp: 7000 }); crumple(s, 0.03, 0.35, 9, 2000, 5200, 0.16); thump(s, 0.33, 170, 0.12, 0.04); return s.out(); } },
  steam: { level: -11, takes: 2, make: (k) => { const s = new Sound(1.35, k + 761); s.air(0, 1.25, { a: curve([0, 0], [0.04, 0.9], [0.5, 0.65], [1.24, 0]), bp: xpts([0, 4600], [1.2, 2600]), q: 0.5, lp: 9000 }); s.tone(0, 1.1, { f: (t) => 2350 * (1 + 0.02 * sin1(5 * t)), a: curve([0, 0], [0.08, 0.025], [1.05, 0]) }); return s.out(); } },
  // Wood or rope sticking and slipping: a slow, uneven rattle through a hollow body.
  creak: { level: -10, push: 4, takes: 3, make: (k) => {
    const s = new Sound(1.1, k + 771), n = [26, 32, 22][k], dur = [0.8, 0.95, 0.7][k], up = k !== 1; let t = 0;
    for (let i = 0; i < n && t < dur; i++) { const x = t / dur, rate = (up ? 20 + 50 * x : 62 - 36 * x) * v(s, 0.12), g = Math.sin(Math.PI * Math.min(1, x + 0.04)) ** 0.6 * v(s, 0.25), f = (up ? 1 + 0.25 * x : 1.2 - 0.2 * x); s.ring(t, [[310 * f, 0.5 * g, 0.045], [745 * f, 0.6 * g, 0.03], [1320 * f, 0.4 * g, 0.022], [2150 * f, 0.18 * g, 0.014]]); t += 1 / rate; }
    return s.out();
  } },

  // ---- a quarter past the night: the last scene, in a house where nobody makes a sound
  // Tick, and tock: the little hammer, the wheel behind it, and the wooden case that both are in.
  clockTick: { level: -17, push: 3, takes: 2, make: (k) => { const s = new Sound(0.16, 781), f = k ? 0.79 : 1; s.ring(0, [[1750 * f, 0.5, 0.02], [2900 * f, 0.35, 0.013], [620 * f, 0.45, 0.034], [310 * f, 0.3, 0.03]]); s.ring(0.013, [[2300 * f, 0.22, 0.011], [820 * f, 0.18, 0.02]]); s.air(0, 0.012, { a: ad(0.0004, 0.006, 0.3), bp: 3400 }); return s.out(); } },
  // The blackbird on the chimney opposite, through a closed window. A few slow whistles in G, and then something quick that it has not practised.
  songbird: { level: -19, takes: 4, make: (k) => {
    const s = new Sound(2.1, k + 791), tune = [[1976, 2349, 1976, 1568], [2349, 2637, 2349, 1760], [1568, 1976, 2349], [2637, 2349, 1976]][k], long = [[0.13, 0.24, 0.11, 0.3], [0.12, 0.2, 0.1, 0.32], [0.11, 0.12, 0.34], [0.2, 0.11, 0.34]][k]; let t = 0.01;
    tune.forEach((f, i) => { const d = long[i], from = 1 + 0.05 * s.rnd(); s.tone(t, d, { f: (x) => f * (1 + (from - 1) * Math.exp(-x / 0.03)) * (1 + 0.006 * sin1(23 * x)), a: curve([0, 0], [0.025, 0.8], [d * 0.6, 0.65], [d, 0]) }); s.tone(t, d, { f: f * 2.003, a: curve([0, 0], [0.03, 0.09], [d, 0]) }); t += d + 0.035 + 0.02 * Math.abs(s.rnd()); });
    for (let i = 0; i < 5 + k; i++) { const f = 3700 + 1300 * Math.abs(s.rnd()); s.tone(t + 0.03, 0.05, { f: xpts([0, f], [0.045, f * (1 + 0.3 * s.rnd())]), a: curve([0, 0], [0.012, 0.2], [0.045, 0]) }); t += 0.052; }
    s.all({ lp: 4200 }); return s.out();
  } },
  // It finds the hole at the first try, runs over the pins and hits the end. The other keys on the ring arrive a moment later.
  houseKey: { level: -6, push: 5, make: () => {
    const s = new Sound(0.8, 801), click = (t: number, f: number, g: number): void => { s.ring(t, [[f, 0.5 * g, 0.012], [f * 1.83, 0.35 * g, 0.008], [f * 0.42, 0.3 * g, 0.018]]); s.air(t, 0.01, { a: ad(0.0003, 0.005, 0.5 * g), bp: 4200 }); };
    [0, 0.024, 0.045, 0.068, 0.087].forEach((t, i) => click(t, 2500 * [1, 1.12, 0.94, 1.2, 1.06][i], 0.5 + 0.09 * i)); s.air(0, 0.11, { a: curve([0, 0.1], [0.09, 0.28], [0.11, 0]), bp: xpts([0, 2600], [0.1, 3900]), q: 1.6 });
    click(0.128, 1500, 1.1); s.ring(0.128, [[205, 0.6, 0.06], [398, 0.45, 0.045], [870, 0.3, 0.025]]); thump(s, 0.128, 118, 0.4, 0.05);
    for (const [t, f, g] of [[0.17, 5200, 0.12], [0.215, 6100, 0.1], [0.27, 4700, 0.08], [0.36, 5600, 0.045]] as const) s.ring(t, [[f, g, 0.09], [f * 1.47, g * 0.6, 0.06], [f * 2.09, g * 0.3, 0.04]]);
    return s.out();
  } },
  /** The bolt: one small click of warning, 45 ms before the big one. */
  doorLock: { level: -4, push: 6, make: () => {
    const s = new Sound(0.6, 811); s.ring(0, [[1900, 0.2, 0.01], [3300, 0.12, 0.007], [760, 0.15, 0.016]]);
    s.ring(0.045, [[142, 0.8, 0.09], [231, 0.75, 0.07], [418, 0.6, 0.05], [905, 0.5, 0.03], [1730, 0.4, 0.02], [2980, 0.3, 0.014], [4600, 0.18, 0.009]]); thump(s, 0.045, 74, 1, 0.13); s.air(0.045, 0.05, { a: ad(0.0005, 0.024, 0.7), bp: 1900 }); s.air(0.05, 0.3, { a: ad(0.01, 0.22, 0.12), lp: 700 }); s.ring(0.088, [[1240, 0.22, 0.016], [2150, 0.14, 0.011], [330, 0.25, 0.04]]);
    return s.out();
  } },
  // Glazed clay on painted wood, sticking and slipping. Three takes, three pushes: a look round after each.
  mugSlide: { level: -13, push: 4, takes: 3, make: (k) => {
    const s = new Sound(0.8, k + 821), dur = [0.42, 0.4, 0.44][k], p = [1, 1.06, 0.97][k], shape = curve([0, 0], [0.05, 1], [dur * 0.55, 0.75], [dur, 0]); let t = 0.004;
    s.air(0, dur, { a: (x) => 0.5 * shape(x), bp: xpts([0, 1150 * p], [dur * 0.5, 1500 * p], [dur, 1250 * p]), q: 1.7, am: (x) => 0.6 + 0.4 * sin1(47 * x) }); s.air(0, dur, { a: (x) => 0.35 * shape(x), lp: 420 });
    while (t < dur) { const g = shape(t) * v(s, 0.4); s.ring(t, [[1620 * p, 0.2 * g, 0.03], [2870 * p, 0.13 * g, 0.02], [540 * p, 0.24 * g, 0.026], [235, 0.2 * g, 0.03]]); t += 0.019 * v(s, 0.35); }
    s.ring(dur * 0.97, [[1620 * p, 0.3, 0.09], [2870 * p, 0.14, 0.06], [540 * p, 0.25, 0.04]]); return s.out();
  } },
  // Floorboards, everything at once, the pieces, and one of them that cannot stop turning.
  mugBreak: { level: -5, push: 7, make: () => {
    const s = new Sound(2.1, 831); thump(s, 0, 84, 0.9, 0.12); s.ring(0, [[188, 0.5, 0.08], [365, 0.4, 0.06]]); s.air(0, 0.07, { a: ad(0.0005, 0.035, 1), bp: 3000, q: 0.6 });
    for (const [t, f, g] of [[0, 1, 1], [0.007, 1.31, 0.8], [0.016, 0.83, 0.7], [0.03, 1.62, 0.55]] as const) s.ring(t, [[1480 * f, 0.6 * g, 0.12], [2650 * f, 0.45 * g, 0.09], [4120 * f, 0.26 * g, 0.06], [610 * f, 0.35 * g, 0.04]]);
    debris(s, 0.03, 0.6, 20, 1500, 5600, 0.045, 0.42);
    let t = 0.5, gap = 0.128, k = 0; while (gap > 0.017) { const g = 0.3 * (gap / 0.128) ** 0.45, f = k++ % 2 ? 1.17 : 1; s.ring(t, [[1330 * f, g, 0.03], [2390 * f, g * 0.6, 0.022], [3870 * f, g * 0.25, 0.014], [520, g * 0.5, 0.024]]); t += gap; gap *= 0.885; }
    s.ring(t + 0.02, [[1100, 0.12, 0.03], [480, 0.12, 0.03]]); return s.out();
  } },
  // The one the lullaby has left out.
  lastNote: { level: -13, make: () => { const s = new Sound(4.2, 841); note(s, 0, 'musicBox', 79, 2.4, 0.55, 0.9); note(s, 0, 'vibraphone', 79, 2.2, 0.3, 0.4); return s.out(); } },

  // ---- there and cat again: what the new places need. Which track wants which is in docs/TRACK_GUIDE.md ("Sounds").
  // Into a painting and out of another one: a breath drawn in, a soft plop, and the varnish closing behind you.
  portal: { level: -7, push: 4, takes: 2, make: (k) => {
    const s = new Sound(1.7, k + 851), p = k ? 1.12 : 1;
    s.air(0, 0.32, { a: (t) => 0.7 * Math.min(1, t / 0.3) ** 2.5 * (t < 0.3 ? 1 : 0), bp: xpts([0, 420 * p], [0.3, 4200 * p]), q: 1.3 }); s.tone(0, 0.32, { f: xpts([0, 196 * p], [0.3, 784 * p]), a: (t) => (t < 0.3 ? 0.4 * (t / 0.3) ** 2 : 0), wave: 'tri' });
    s.tone(0.3, 0.14, { f: xpts([0, 260], [0.06, 720]), a: ad(0.002, 0.1, 0.8) }); thump(s, 0.3, 84, 0.6, 0.12);
    [74, 81, 86, 93].forEach((m, i) => note(s, 0.31 + i * 0.045, 'vibraphone', m, 0.5, 0.65 - 0.07 * i, 0.5)); s.air(0.31, 0.9, { a: curve([0, 0], [0.03, 0.34], [0.88, 0]), bp: xpts([0, 3800 * p], [0.85, 600]), q: 1.6, am: (t) => 0.65 + 0.35 * sin1(9 * t) });
    return s.out();
  } },
  // It clears its throat first. Water, lava or bubbles: the difference is only in the temperature.
  geyser: { level: -7, push: 3, takes: 2, make: (k) => {
    const s = new Sound(3, k + 861), up = 0.42;
    for (let i = 0; i < 7; i++) { const f = 130 * v(s, 0.25) * (1 + 0.1 * i); s.tone(i * 0.058 + 0.02 * Math.abs(s.rnd()), 0.12, { f: (t) => f * (1 + 6 * t), a: ad(0.006, 0.08, 0.35 + 0.06 * i) }); }
    s.air(0, 2.9, { a: curve([0, 0], [up, 0.35], [up + 0.05, 1], [1.4, 0.6], [2.85, 0]), lp: xpts([0, 160], [up, 260], [up + 0.12, 4200], [2.8, 500]), q: 0.8 }); s.tone(up, 1, { f: xpts([0, 48], [0.35, 92], [1, 60]), a: ad(0.01, 0.9, 0.7) });
    s.air(up, 1.9, { a: curve([0, 0], [0.06, 0.3], [0.9, 0.18], [1.85, 0]), hp: 2600, lp: 9000, am: (t) => 0.8 + 0.2 * sin1(13 * t) });
    for (let i = 0; i < 20; i++) { const t = 1 + 1.7 * ((i + Math.abs(s.rnd())) / 20), f = 480 * 3 ** Math.abs(s.rnd()); s.tone(t, 0.08, { f: (x) => f * (1 + 7 * x), a: ad(0.003, 0.05, 0.13 * (3 - t) / 2) }); }
    return s.out();
  } },
  // One gulp, and the world is on the other side of a wet window.
  bubbleIn: { level: -7, push: 2, takes: 2, make: (k) => {
    const s = new Sound(1.4, k + 871), p = k ? 0.9 : 1;
    s.tone(0, 0.5, { f: (t) => p * (150 + 330 * (1 - Math.exp(-t / 0.09))) * (1 + 0.16 * Math.exp(-t / 0.2) * sin1(8.5 * t)), a: ad(0.012, 0.42, 0.85) }); s.tone(0.02, 0.4, { f: (t) => p * (330 + 560 * (1 - Math.exp(-t / 0.08))), a: ad(0.012, 0.25, 0.22) });
    s.air(0, 0.7, { a: curve([0, 0], [0.015, 0.45], [0.2, 0.3], [0.68, 0]), lp: xpts([0, 3800], [0.25, 420], [0.7, 260]), q: 1.2 });
    for (let i = 0; i < 9; i++) { const f = 420 * v(s, 0.35) * (1 + 0.08 * i); s.tone(0.3 + i * 0.095 * v(s, 0.12), 0.1, { f: (t) => f * (1 + 6 * t), a: ad(0.005, 0.06, 0.26 - 0.022 * i) }); }
    return s.out();
  } },
  bubblePop: { level: -7, push: 5, takes: 3, make: (k) => {
    const s = new Sound(0.8, k + 881), p = [1, 1.15, 0.88][k];
    s.tone(0, 0.09, { f: xpts([0, 380 * p], [0.02, 900 * p], [0.08, 2300 * p]), a: ad(0.0008, 0.055, 0.9) }); s.air(0, 0.05, { a: ad(0.0004, 0.022, 0.75), bp: 2600 * p, q: 0.7 }); s.ring(0, [[340 * p, 0.5, 0.07], [610 * p, 0.25, 0.05]]);
    for (let i = 0; i < 10; i++) { const t = 0.05 + 0.5 * ((i + Math.abs(s.rnd())) / 10) ** 1.3, f = 900 * 2.6 ** Math.abs(s.rnd()); s.tone(t, 0.06, { f: (x) => f * (1 + 8 * x), a: ad(0.002, 0.035, 0.24 * (1 - t)) }); }
    return s.out();
  } },
  // Two gongs on a pole that never agree, and a hammer that does not mind. Trams borrow it.
  crossingBell: { level: -9, push: 3, make: () => { const s = new Sound(3, 891); for (let i = 0; i < 9; i++) { const f = i % 2 ? 740 : 659, g = i < 7 ? 1 : 0.8 - 0.25 * (i - 7); s.ring(i * 0.27, [[f, 0.55 * g, 0.42], [f * 2.72, 0.34 * g, 0.2], [f * 5.1, 0.12 * g, 0.08], [f * 0.503, 0.2 * g, 0.3]]); s.air(i * 0.27, 0.01, { a: ad(0.0004, 0.005, 0.3 * g), bp: 3600 }); } return s.out(); } },
  /** Four notes out of a loudspeaker on the roof. It has seen better mornings. */
  schoolBell: { level: -8, make: () => { const s = new Sound(5.2, 901); [[0, 69], [0.62, 74], [1.24, 67], [1.86, 69]].forEach(([t, m]) => { note(s, t, 'tubularBells', m, 1.3, 0.8, 0.8); note(s, t, 'vibraphone', m, 0.9, 0.7, 0.35); }); s.all({ hp: 330, lp: 3400, drive: 1.5 }); return s.out(); } },
  // Somebody's tail.
  whipCrack: { level: -6, push: 4, takes: 3, make: (k) => { const s = new Sound(0.75, k + 911), p = v(s, 0.08), at = 0.14; s.air(0, at + 0.02, { a: (t) => 0.4 * Math.min(1, t / at) ** 2, bp: xpts([0, 500 * p], [at, 3600 * p]), q: 1.8 }); s.air(at, 0.09, { a: ad(0.0003, 0.028, 1), bp: 2500 * p, q: 0.5 }); s.tone(at, 0.05, { f: xpts([0, 2100 * p], [0.03, 420]), a: ad(0.0004, 0.028, 0.6) }); s.air(at, 0.4, { a: ad(0.002, 0.24, 0.14), bp: 1300 }); for (const [t, g] of [[0.11, 0.18], [0.23, 0.08]] as const) s.air(at + t, 0.08, { a: ad(0.002, 0.04, g), bp: 1500 }); return s.out(); } },
  // One short, one long, and steam that arrives before the note does.
  trainWhistle: { level: -10.5, takes: 2, make: (k) => {
    const s = new Sound(2.9, k + 921), p = k ? 0.945 : 1;
    for (const [at, d] of [[0, 0.32], [0.5, 1.7]] as const) {
      const pitch = (t: number): number => p * (1 - 0.09 * Math.exp(-t / 0.05) - (t > d - 0.25 ? 0.5 * (t - d + 0.25) : 0)) * (1 + 0.004 * sin1(6 * t));
      for (const [f, a] of [[440, 0.4], [587.3, 0.36], [659.3, 0.3]] as const) s.tone(at, d + 0.06, { f: (t) => f * pitch(t), a: curve([0, 0], [0.05, a], [d - 0.15, a * 0.9], [d + 0.05, 0]), wave: 'hollow', lp: 2600 });
      s.air(at, d + 0.2, { a: curve([0, 0], [0.012, 0.42], [0.1, 0.16], [d, 0.14], [d + 0.19, 0]), bp: 2300, q: 0.6, lp: 6500 });
    }
    return s.out();
  } },
  // A paw as big as a bus: forth and back, and the groove sings along with whatever speed it is moved at.
  vinylScratch: { level: -10.5, push: 4, takes: 4, make: (k) => {
    const s = new Sound(1, k + 931), moves = [[0.16, 0.14, 0.24], [0.09, 0.09, 0.09, 0.3], [0.26, 0.12, 0.12], [0.08, 0.07, 0.15, 0.08, 0.22]][k]; let t = 0;
    moves.forEach((d, i) => { const top = (i % 2 ? 1150 : 860) * v(s, 0.12), hand = (x: number): number => Math.sin(Math.PI * Math.min(1, x / d)) ** 0.8; s.tone(t, d, { f: (x) => 90 + top * hand(x), a: (x) => 0.5 * hand(x), wave: 'saw', bp: (x) => 500 + 1.6 * top * hand(x), q: 1.4 }); s.air(t, d, { a: (x) => 0.6 * hand(x), bp: (x) => 400 + 2.4 * top * hand(x), q: 1.7 }); t += d + 0.012; });
    return s.out();
  } },
  needleDrop: { level: -8, push: 7, make: () => { const s = new Sound(1.9, 941); thump(s, 0, 66, 1, 0.13); s.air(0, 0.03, { a: ad(0.0004, 0.014, 0.6), bp: 2200 }); thump(s, 0.09, 92, 0.4, 0.07); s.tone(0.02, 0.22, { f: xpts([0, 140], [0.2, 62]), a: ad(0.01, 0.18, 0.3) }); s.air(0.03, 1.8, { a: curve([0, 0], [0.1, 0.1], [1.1, 0.07], [1.78, 0]), bp: 3200, q: 0.4 }); crumple(s, 0.1, 1.6, 26, 1800, 6800, 0.5, 0.0025); return s.out(); } },
  // Heard with the stomach, or, on small loudspeakers, by the cups that jump on the shelf.
  giantStep: { level: -5, push: 5, takes: 3, make: (k) => { const s = new Sound(1.7, k + 951), p = [1, 0.92, 1.07][k]; s.tone(0, 0.9, { f: xpts([0, 96 * p], [0.12, 47 * p], [0.9, 36 * p]), a: ad(0.006, 0.75, 1) }); s.tone(0, 0.45, { f: xpts([0, 210 * p], [0.1, 104 * p], [0.4, 82 * p]), a: ad(0.004, 0.32, 0.5) }); s.air(0, 0.5, { a: ad(0.006, 0.32, 0.65), lp: xpts([0, 1500], [0.45, 180]) }); s.air(0.02, 0.9, { a: curve([0, 0], [0.12, 0.2], [0.88, 0]), bp: 520, q: 0.5 }); debris(s, 0.07, 0.9, 13, 700, 3400, 0.04, 0.13); return s.out(); } },
  // A tower block that gives way politely: it groans, leans, lies down, and the lift arrives.
  topple: { level: -4.5, push: 4, takes: 2, make: (k) => {
    const s = new Sound(4.2, k + 961), down = 1.15; let t = 0;
    while (t < down) { const x = t / down, g = 0.25 + 0.5 * x, f = 1.15 - 0.35 * x; s.ring(t, [[118 * f, 0.7 * g, 0.09], [265 * f, 0.6 * g, 0.06], [610 * f, 0.35 * g, 0.035], [1220 * f, 0.15 * g, 0.02]]); t += (0.085 - 0.055 * x) * v(s, 0.2); }
    s.air(0.35, 0.95, { a: (x) => 0.5 * Math.min(1, x / 0.8) ** 2 * (x < 0.82 ? 1 : 0), bp: xpts([0, 300], [0.8, 900]), q: 0.7 });
    s.tone(down, 1, { f: xpts([0, 105], [0.15, 50], [1, 38]), a: ad(0.004, 0.8, 1) }); s.air(down, 1.9, { a: curve([0, 0], [0.012, 1], [0.25, 0.55], [0.7, 0.24], [1.85, 0]), lp: xpts([0, 5200], [0.4, 1500], [1.8, 400]), q: 0.7 });
    for (const x of [0.09, 0.2, 0.33]) thump(s, down + x, 90 * v(s, 0.2), 0.6 - x, 0.12); debris(s, down + 0.02, 1.3, 26, 1500, 5200, 0.05, 0.26); s.ring(down + 1.75, [[2300, 0.12, 0.04], [3700, 0.07, 0.03]]); chime(s, down + 2.05, 1174.66, 0.3, 0.8);
    return s.out();
  } },
  // Ninety tons, and mostly neck: a note that has to come a long way up.
  dinosaur: { level: -7.5, push: 2, takes: 2, make: (k) => {
    const d = [1.9, 1.5][k], p = [1, 1.25][k], s = new Sound(d + 0.3, k + 971);
    s.add(0, utter({ dur: d, f0: xpts([0, 92 * p], [d * 0.25, 168 * p], [d * 0.6, 142 * p], [d, 70 * p]), level: curve([0, 0], [0.16, 0.8], [d * 0.55, 1], [d, 0]), mouth: [curve([0, 300], [d * 0.35, 760], [d, 320]), curve([0, 800], [d * 0.35, 1350], [d, 700]), () => 2300, () => 3300], open: curve([0, 0.2], [d * 0.35, 1], [d, 0.3]), bright: 0.75, breath: () => 0.3, rough: curve([0, 0.2], [d * 0.5, 0.5], [d, 0.9]), lift: 0 }, { formant: 0.62, rasp: 0.3 }, k * 5 + 2));
    s.tone(0, d, { f: xpts([0, 46 * p], [d * 0.25, 84 * p], [d, 35 * p]), a: curve([0, 0], [0.2, 0.25], [d * 0.6, 0.22], [d, 0]), wave: 'warm', lp: 400 });
    return s.out();
  } },
  // Beep, and then it drives straight past: it has somewhere to be, and it is under the sofa.
  robovac: { level: -12.5, push: 2, takes: 2, make: (k) => {
    const s = new Sound(2.2, k + 981), near = curve([0, 0], [0.7, 0.7], [1, 1], [1.4, 0.6], [2.1, 0]), f = (t: number): number => (k ? 214 : 196) * (1 - 0.07 * Math.tanh((t - 1) * 5));
    for (const t of [0.05, 0.2]) s.tone(t, 0.09, { f: k ? 1174.7 : 880, a: curve([0, 0], [0.006, 0.26], [0.07, 0.22], [0.088, 0]), wave: 'hollow', lp: 3600 });
    s.tone(0, 2.1, { f, a: (t) => 0.4 * near(t), wave: 'warm', lp: 1900 }); s.tone(0, 2.1, { f: (t) => f(t) * 5.03, a: (t) => 0.09 * near(t), wave: 'tri' }); s.air(0, 2.1, { a: (t) => 0.5 * near(t), bp: (t) => 5.5 * f(t), q: 0.7, am: (t) => 0.75 + 0.25 * sin1(17 * t) });
    return s.out();
  } },
  // Pad, paper. Approved.
  stamp: { level: -6.5, push: 5, takes: 2, make: (k) => { const s = new Sound(0.75, k + 991), p = v(s, 0.06); thump(s, 0, 190 * p, 0.3, 0.04); s.air(0, 0.06, { a: ad(0.003, 0.035, 0.2), bp: 900 }); thump(s, 0.2, 98 * p, 1, 0.1); s.ring(0.2, [[236 * p, 0.7, 0.07], [470 * p, 0.45, 0.05], [1050 * p, 0.25, 0.025]]); s.air(0.2, 0.05, { a: ad(0.0006, 0.026, 0.6), bp: 1600 }); s.air(0.33, 0.09, { a: curve([0, 0], [0.06, 0.13], [0.088, 0]), bp: 2600, q: 1.4 }); return s.out(); } },
  // The lid resists, the lid gives in. Honey, pickles, or whatever the vet keeps in there.
  jar: { level: -8, push: 4, takes: 2, make: (k) => {
    const s = new Sound(1.1, k + 1001), p = [1, 0.88][k];
    for (const [at, d] of [[0, 0.13], [0.19, 0.17]] as const) s.air(at, d, { a: curve([0, 0], [d * 0.4, 0.5], [d, 0]), bp: xpts([0, 1500 * p], [d, 2500 * p]), q: 3, am: (t) => 0.5 + 0.5 * sin1(85 * t) });
    s.tone(0.42, 0.08, { f: xpts([0, 300 * p], [0.045, 900 * p]), a: ad(0.001, 0.06, 0.9) }); s.ring(0.42, [[1090 * p, 0.35, 0.3], [2240 * p, 0.3, 0.24], [3910 * p, 0.16, 0.14]]); s.air(0.42, 0.03, { a: ad(0.0005, 0.014, 0.5), bp: 2600 });
    s.ring(0.62, metal(1001, 7, 900 * p, 4200 * p, 0.2, -0.4), 0.14); s.ring(0.7, metal(1001, 7, 900 * p, 4200 * p, 0.12, -0.4), 0.08);
    return s.out();
  } },
  // Somebody was sitting at the organ all along, waiting for this.
  organSting: { level: -6, push: 2, make: () => { const s = new Sound(2.7, 1011); for (const m of [49, 56, 61, 68]) note(s, 0, 'pipeOrgan', m, 0.13, 0.9, 0.5); for (const [m, g] of [[38, 0.22], [50, 0.3], [57, 0.4], [62, 0.55], [69, 0.6], [74, 0.6], [81, 0.45]] as const) note(s, 0.2, 'pipeOrgan', m, 1.4, 1, g); s.tone(0.2, 1.7, { f: 73.4, a: curve([0, 0], [0.03, 0.12], [1.4, 0.1], [1.68, 0]) }); return s.out(); } },
  coffinLid: { level: -7, push: 4, takes: 2, make: (k) => {
    const s = new Sound(2.4, k + 1021), dur = [1.25, 0.9][k]; let t = 0;
    while (t < dur) { const x = t / dur, g = (0.35 + 0.65 * x) * v(s, 0.25), f = (k ? 1.12 : 0.95) * (0.8 + 0.4 * x * x); s.ring(t, [[196 * f, 0.6 * g, 0.06], [455 * f, 0.6 * g, 0.045], [890 * f, 0.4 * g, 0.03], [1610 * f, 0.18 * g, 0.018]]); t += (1 / (13 + 34 * x)) * v(s, 0.16); }
    s.air(0.1, dur, { a: curve([0, 0], [dur * 0.7, 0.12], [dur, 0]), bp: 380, q: 0.9 });
    const at = dur + 0.16; thump(s, at, 62, 1, 0.2); s.ring(at, [[128, 0.8, 0.2], [233, 0.55, 0.14], [420, 0.3, 0.08], [760, 0.14, 0.04]]); thump(s, at + 0.13, 74, 0.35, 0.12); s.air(at, 0.5, { a: ad(0.01, 0.35, 0.18), bp: 900, q: 0.5 }); // forty years of dust
    return s.out();
  } },
  // Ooooh. It would like to be scarier than it is.
  ghost: { level: -12, takes: 3, make: (k) => {
    const s = new Sound(1.9, k + 1031), p = [1, 0.84, 1.19][k], d = 1.6, line = xpts([0, 370 * p], [0.45, 660 * p], [0.9, 587 * p], [d, 294 * p]), f = (t: number): number => line(t) * (1 + 0.03 * Math.min(1, t * 2) * sin1(5.6 * t)), a = curve([0, 0], [0.3, 0.6], [0.9, 0.5], [d, 0]);
    s.tone(0, d, { f, a }); s.tone(0, d, { f: (t) => f(t) * 2.004, a: (t) => 0.14 * a(t) }); s.tone(0.09, d, { f: (t) => f(t) * 0.996, a: (t) => 0.35 * a(t) }); s.air(0, d, { a: (t) => 0.8 * a(t), bp: (t) => f(t) * 2, q: 5 }); whoosh(s, 0, 1.2, 500, 1700, 0.12);
    return s.out();
  } },
  // Something very large wakes up, and it is not angry. It is five minutes too early.
  monsterYawn: { level: -7, push: 2, make: () => {
    const s = new Sound(4, 1041), d = 2.7;
    s.add(0, utter({ dur: d, f0: xpts([0, 78], [0.7, 118], [1.4, 185], [2, 120], [d, 52]), level: curve([0, 0], [0.5, 0.4], [1.3, 1], [2.1, 0.7], [d, 0]), mouth: [curve([0, 280], [1.3, 860], [d, 330]), curve([0, 1500], [1.3, 1250], [d, 700]), () => 2400, () => 3400], open: curve([0, 0.1], [1.2, 1], [2, 0.8], [d, 0.2]), bright: 0.95, breath: curve([0, 0.8], [1, 0.3], [d, 0.7]), rough: curve([0, 0], [1.6, 0.15], [d, 0.8]), lift: 0 }, { formant: 0.68, rasp: 0.1 }, 7));
    s.air(0, 2.8, { a: curve([0, 0], [0.7, 0.16], [1.3, 0.05], [2.2, 0.2], [2.75, 0]), bp: xpts([0, 500], [1.2, 1300], [2.7, 380]), q: 0.9 });
    for (const [t, g] of [[2.95, 0.4], [3.17, 0.3], [3.36, 0.2]] as const) { s.tone(t, 0.08, { f: xpts([0, 190], [0.05, 430]), a: ad(0.003, 0.05, g) }); s.air(t, 0.05, { a: ad(0.002, 0.025, g * 0.6), bp: 1300 }); } // and the lips
    return s.out();
  } },
  // Long cracks in thick ice whistle: the high part of the noise travels faster and arrives first.
  iceCrack: { level: -6.5, push: 4, takes: 3, make: (k) => {
    const s = new Sound(1.5, k + 1051), p = [1, 1.2, 0.85][k];
    for (const [t, g] of [[0, 1], [0.05 + 0.03 * k, 0.6], [0.17, 0.45]] as const) { s.air(t, 0.04, { a: ad(0.0003, 0.014, 0.9 * g), bp: 2900 * p, q: 0.6 }); s.ring(t, [[830 * p, 0.4 * g, 0.05], [1910 * p, 0.35 * g, 0.035], [3650 * p, 0.2 * g, 0.02]]); }
    s.tone(0.015, 0.6, { f: xpts([0, 4200 * p], [0.05, 1500 * p], [0.18, 640 * p], [0.55, 330 * p]), a: ad(0.002, 0.42, 0.5) }); s.tone(0, 0.7, { f: xpts([0, 130], [0.6, 62]), a: ad(0.003, 0.5, 0.5) }); debris(s, 0.1, 0.9, 16, 2400, 6800, 0.05, 0.14);
    return s.out();
  } },
  /** Ping. Mew? */
  sonar: { level: -9, takes: 2, make: (k) => { const s = new Sound(2.4, k + 1061); s.tone(0, 1.5, { f: 1174.66, a: ad(0.006, 1.2, 0.7) }); s.tone(0, 0.8, { f: 2349.3, a: ad(0.004, 0.4, 0.1) }); const x = catVoice({ pitch: [1.25, 1.05][k], formant: 1.1, rasp: 0 }, 'meow', 41 + k); filt(x, 'bp', 1500, 0.9); s.add(0.62, x, 0.8); s.add(1.05, x, 0.22); return s.out(); } },
  // Lever, spoon, rubber band, toaster with ambitions: anything that throws a cat.
  catapult: { level: -5.5, push: 3, takes: 2, make: (k) => {
    const s = new Sound(1.3, k + 1071), p = [1, 0.87][k];
    s.ring(0, [[178 * p, 0.8, 0.1], [392 * p, 0.6, 0.07], [880 * p, 0.35, 0.04], [1700 * p, 0.16, 0.02]]); thump(s, 0, 96, 0.8, 0.1);
    s.tone(0.01, 0.9, { f: (t) => 98 * p * (1 + 0.5 * Math.exp(-t / 0.05)) * (1 + 0.05 * Math.exp(-t / 0.3) * sin1(15 * t)), a: ad(0.002, 0.7, 0.55), wave: 'saw', lp: xpts([0, 2600], [0.8, 380]), q: 1.6 }); whoosh(s, 0.02, 0.6, 420, 3100, 0.65, { top: 0.35, back: 900 });
    return s.out();
  } },
  cannon: { level: -3.5, push: 6, takes: 2, make: (k) => { const s = new Sound(2.2, k + 1081), p = [1, 0.9][k]; s.air(0, 0.35, { a: ad(0.0006, 0.16, 1), lp: xpts([0, 7500], [0.3, 500]) }); s.tone(0, 0.9, { f: xpts([0, 190 * p], [0.08, 72 * p], [0.9, 38 * p]), a: ad(0.001, 0.7, 1), drive: 1.6 }); s.ring(0, [[164 * p, 0.6, 0.25], [327 * p, 0.35, 0.18], [702 * p, 0.2, 0.1]]); s.air(0.05, 2, { a: curve([0, 0], [0.05, 0.3], [0.5, 0.16], [1.95, 0]), lp: xpts([0, 1700], [1.9, 220]) }); s.tone(0.08, 0.8, { f: xpts([0, 700], [0.35, 1500], [0.78, 1050]), a: curve([0, 0], [0.12, 0.14], [0.78, 0]) }); crumple(s, 0.3, 0.9, 10, 1800, 4600, 0.1); return s.out(); } },
  // Wound up by hand, once a lap. Something down the corridor has been waiting for it.
  siren: { level: -11, make: () => {
    const s = new Sound(4.4, 1091), f = xpts([0, 130], [1.5, 494], [2.5, 520], [4.3, 160]), a = curve([0, 0], [0.5, 0.4], [1.6, 0.7], [2.6, 0.7], [4.3, 0]);
    s.tone(0, 4.3, { f, a, wave: 'hollow', lp: 2300 }); s.tone(0, 4.3, { f: (t) => f(t) * 1.189, a: (t) => 0.55 * a(t), wave: 'warm', lp: 1800 }); s.air(0, 4.3, { a: (t) => 0.35 * a(t), bp: (t) => f(t) * 3, q: 2 });
    return s.out();
  } },
  // She takes your item. There is no reason.
  goose: { level: -8.5, push: 3, takes: 3, make: (k) => {
    const s = new Sound(0.95, k + 1101), honk = (t: number, d: number, p: number, g: number): void => { s.add(t, utter({ dur: d, f0: xpts([0, 310 * p], [d * 0.25, 480 * p], [d * 0.7, 440 * p], [d, 330 * p]), level: curve([0, 0], [0.012, 1], [d * 0.7, 0.8], [d, 0]), mouth: [curve([0, 700], [d * 0.3, 1050], [d, 800]), () => 1650, () => 2900, () => 4100], open: () => 0.9, bright: 0.5, breath: () => 0.2, rough: () => 0.75, lift: 0.3 }, { formant: 0.95, rasp: 0.6 }, k * 11 + Math.round(t * 50)), g); };
    honk(0, [0.24, 0.16, 0.3][k], [1, 1.08, 0.94][k], 1); if (k !== 2) honk(0.29, 0.22, 0.95, 0.85); if (k === 1) honk(0.56, 0.26, 1.02, 0.9);
    return s.out();
  } },
  // A small propeller plane, and a pilot who waves.
  flyby: { level: -10.5, push: 2, takes: 2, make: (k) => {
    const s = new Sound(3, k + 1111), near = curve([0, 0], [0.8, 0.35], [1.35, 1], [1.8, 0.5], [2.95, 0]), f = (t: number): number => (k ? 104 : 92) * (1 - 0.16 * Math.tanh((t - 1.35) * 4));
    s.tone(0, 2.95, { f, a: (t) => 0.7 * near(t), wave: 'saw', lp: (t) => 500 + 1700 * near(t), am: (t) => 0.72 + 0.28 * sin1(23 * t), drive: 1.8 }); s.tone(0, 2.95, { f: (t) => f(t) * 1.51, a: (t) => 0.25 * near(t), wave: 'warm', lp: 1300 }); s.air(0, 2.95, { a: (t) => 0.5 * near(t) ** 2, bp: (t) => 11 * f(t), q: 0.7 });
    return s.out();
  } },
  // It lifts off without any hurry, wobbles once and is in another part of the sky.
  saucer: { level: -11, takes: 2, make: (k) => {
    const s = new Sound(2.1, k + 1121), p = k ? 0.89 : 1, f = (t: number): number => p * (220 + 90 * t) * (1 + 0.09 * sin1(6.5 * t)) * (t > 1.25 ? 1 + 9 * (t - 1.25) ** 2 : 1), a = curve([0, 0], [0.25, 0.55], [1.3, 0.6], [1.95, 0]);
    s.tone(0, 1.95, { f, a }); s.tone(0, 1.95, { f: (t) => f(t) * 1.5, a: (t) => 0.35 * a(t), wave: 'tri' }); s.tone(0, 1.95, { f: (t) => 58 + 30 * t, a: (t) => 0.5 * a(t), wave: 'warm', lp: 420, am: (t) => 0.6 + 0.4 * sin1(13 * t) }); whoosh(s, 1.1, 0.9, 700, 5200, 0.4, { top: 0.5 });
    return s.out();
  } },
  // It was only a puddle on lap one.
  flood: { level: -6, push: 2, make: () => {
    const L = new Loop(5, 1131), wall = curve([0, 0], [0.5, 0.35], [1.3, 1], [2.2, 0.7], [4.9, 0]), N = new Noise(1131);
    L.noise({ a: (p) => 1.5 * wall(p * 5), lp: 190, q: 0.9 }); L.noise({ a: (p) => 0.8 * wall(p * 5), bp: (p) => 420 + 900 * wall(p * 5), q: 0.45 }); L.noise({ a: (p) => 0.16 * wall(p * 5) ** 2, hp: 2800, lp: 8000 });
    for (let i = 0; i < 40; i++) { const t = 0.9 + 3.4 * ((i + Math.abs(N.next())) / 40), s = new Sound(0.12, 1131 + i), f = 300 * 3.2 ** Math.abs(N.next()); s.tone(0, 0.1, { f: (x) => f * (1 + 6 * x), a: ad(0.005, 0.06, 0.5) }); L.add(t, s.b, 0.45 * wall(t), N.next() * 0.9); }
    for (const [t, f] of [[1.35, 150], [1.62, 118], [2.05, 170]] as const) { const s = new Sound(0.4, Math.round(t * 100)); thump(s, 0, f * 0.6, 0.8, 0.14); s.ring(0, [[f, 0.5, 0.12], [f * 2.3, 0.3, 0.07]]); L.add(t, s.b, 0.7, N.next() * 0.7); } // it has brought some furniture
    for (const x of [L.l, L.r]) fades(x, 0.03, 0.6);
    return [L.l, L.r];
  } },
  // Take 0 is a small car, take 1 a taxi, take 2 a van. None of them can see you.
  // Somebody has found the body. A gasp, all of it, the echo off the canvas, and then the body asks whether it could be a little quieter.
  scream: { level: -6, push: 3, make: () => {
    const s = new Sound(3.1, 1351), cry = catVoice({ pitch: 1.5, formant: 1.14, rasp: 0.3 }, 'yowl', 7).slice(0, Math.round(1.35 * SR)), body = catVoice({ pitch: 0.72, formant: 0.9, rasp: 0.1 }, 'mrrp', 5); fades(cry, 0.004, 0.4);
    s.air(0, 0.24, { a: curve([0, 0], [0.2, 0.3], [0.24, 0]), bp: xpts([0, 1500], [0.24, 3600]), q: 1.4 }); s.add(0.27, cry, 0.95); for (const [t, g] of [[0.36, 0.26], [0.71, 0.13], [1.05, 0.07]] as const) { const far = cry.slice(); filt(far, 'lp', 2600 - 1500 * t, 0.6); s.add(0.27 + t, far, g); }
    s.add(2.3, body, 0.3); return s.out();
  } },
  carHorn: { level: -9, takes: 3, make: (k) => { const s = new Sound(0.9, k + 1141), [f, g] = [[494, 622], [392, 466], [262, 330]][k]; for (const [t, d] of [[[0, 0.09], [0.15, 0.2]], [[0, 0.42]], [[0, 0.14], [0.22, 0.4]]][k]) for (const h of [f, g]) s.tone(t, d + 0.03, { f: (x) => h * (1 - 0.03 * Math.exp(-x / 0.02)), a: curve([0, 0], [0.012, 0.45], [d, 0.4], [d + 0.028, 0]), wave: 'saw', bp: 1150, q: 0.6 }); return s.out(); } },

  // ---- somebody who would like to be let out of a box (game/unboxing.ts)
  // Take it away! And then the tape runs down, exactly while she looks at you.
  boxJingle: { level: -4, push: 4, make: () => { const { from, takes } = HALT, out = tape(reward(), from + takes, (t) => (t < from ? t : from + takes * (1 - (1 - Math.min(1, (t - from) / takes)) ** 1.72) / 1.72 * 0.72)); for (const x of out) fades(x, 0, 0.05); return out; } },
  // ... and from the very note on which it stopped.
  boxJingleOn: { level: -2.5, push: 6, make: () => { const song = reward(), long = (song instanceof Float32Array ? song.length : song[0].length) / SR - HELD; return tape(song, long, (t) => HELD + (t < 0.14 ? (t * t) / 0.28 : t - 0.07)); } },
  // It came out of something else, and it squeaks once in every turn.
  sunMotor: { level: -19, push: 2, make: () => {
    const s = new Sound(1.85, 1201), run = curve([0, 0.7], [0.12, 1], [1.5, 1], [1.72, 0.12], [1.85, 0]); let p = 0; const turn = new Float32Array(s.b.length); for (let i = 0; i < turn.length; i++) { p += run(i / SR) / SR; turn[i] = p; }
    const at = (t: number): number => turn[Math.min(turn.length - 1, Math.round(t * SR))], loud = curve([0, 0], [0.08, 1], [1.6, 0.9], [1.76, 0]);
    s.tone(0, 1.85, { f: (t) => 74 * Math.max(0.15, run(t)), a: (t) => 0.4 * loud(t), wave: 'saw', lp: 700, am: (t) => 0.75 + 0.25 * sin1(18.5 * at(t)) }); s.air(0, 1.85, { a: (t) => 0.1 * loud(t), bp: 1900, q: 0.7, am: (t) => 0.5 + 0.5 * sin1(18.5 * at(t)) });
    for (const t of [0.2, 0.62, 1.04, 1.46]) { s.tone(t, 0.16, { f: xpts([0, 1500], [0.05, 2150], [0.15, 1720]), a: curve([0, 0], [0.03, 0.42], [0.09, 0.3], [0.15, 0]), wave: 'hollow', lp: 5200 }); s.tone(t + 0.2, 0.1, { f: xpts([0, 1280], [0.09, 1120]), a: curve([0, 0], [0.03, 0.18], [0.1, 0]), wave: 'hollow', lp: 4200 }); }
    return s.out();
  } },
  sunClunk: { level: -5.5, push: 5, make: () => { const s = new Sound(0.9, 1211); thump(s, 0, 104, 0.9, 0.09); s.ring(0, [[318, 0.7, 0.09], [702, 0.45, 0.06], [1490, 0.3, 0.04], [2630, 0.14, 0.03]]); s.air(0, 0.03, { a: ad(0.0005, 0.015, 0.5), bp: 2400 }); s.ring(0.115, [[352, 0.32, 0.06], [760, 0.2, 0.04]]); s.ring(0.21, [[336, 0.15, 0.05]]); s.tone(0.02, 0.7, { f: (t) => 187 * (1 + 0.09 * Math.exp(-t / 0.2) * sin1(15 * t)), a: ad(0.004, 0.42, 0.26), wave: 'tri', lp: 1500 }); return s.out(); } },
  boxShake: { level: -9, push: 4, make: () => { const s = new Sound(0.42, 1221); [0, 0.055, 0.11, 0.16, 0.215, 0.27].forEach((t, i) => { thump(s, t, 172 * v(s, 0.12), 0.6 - 0.06 * i, 0.05); s.air(t, 0.05, { a: ad(0.001, 0.03, 0.4), bp: 1250 * v(s, 0.2), q: 0.9 }); }); crumple(s, 0, 0.33, 15, 1300, 4200, 0.3); return s.out(); } },
  // Two knuckles, on the inside. It is only polite.
  politeKnock: { level: -6, push: 4, takes: 2, make: (k) => { const s = new Sound(0.3, k + 1231), p = [1, 1.05][k]; s.ring(0, [[262 * p, 0.9, 0.045], [416 * p, 0.5, 0.035], [905 * p, 0.26, 0.018]]); thump(s, 0, 168 * p, 0.6, 0.05); s.air(0, 0.02, { a: ad(0.0006, 0.01, 0.35), bp: 1900 }); return s.out(); } },
  // Painted paper, and somebody in a hurry (dojo_paper.ts): a rush of air, a dull push, and then fibre after fibre, faster and higher.
  paperTear: { level: -9, push: 4, takes: 2, make: (k) => { const s = new Sound(0.62, 1301 + k); whoosh(s, 0, 0.2, 600, 2400, 0.4, { top: 0.35, back: 800 }); thump(s, 0.004, 165 * v(s, 0.1), 0.5, 0.05); for (let i = 0; i < 46; i++) { const u = i / 46; s.air(0.01 + 0.27 * u ** 0.85, 0.014, { a: ad(0.0004, 0.006, 0.62 - 0.3 * u), bp: (1300 + 2100 * u) * v(s, 0.28), q: 1.1 }); } crumple(s, 0.24, 0.3, 12, 1500, 4600, 0.26, 0.007); return s.out(); } },
  boxFlaps: { level: -11, push: 3, make: () => { const s = new Sound(0.6, 1241); whoosh(s, 0, 0.24, 420, 1500, 0.5, { top: 0.4, back: 700 }); crumple(s, 0, 0.3, 14, 1100, 3600, 0.4, 0.007); for (const t of [0.13, 0.19, 0.3]) { thump(s, t, 205 * v(s, 0.1), 0.45, 0.045); s.air(t, 0.05, { a: ad(0.001, 0.03, 0.35), bp: 1500, q: 0.8 }); } return s.out(); } },
  // Cardboard that has been folded once too often: it sticks and slips.
  boxCreak: { level: -12, push: 5, takes: 3, make: (k) => {
    const s = new Sound(0.75, k + 1251); let t = 0.01, i = 0; const n = [15, 19, 12][k]; while (i < n) { const x = i / n, g = Math.sin(Math.PI * (0.12 + 0.86 * x)), f = [300, 262, 340][k] * (1 + 0.5 * x) * v(s, 0.06); s.ring(t, [[f, 0.55 * g, 0.022], [f * 2.3, 0.34 * g, 0.014], [f * 4.7, 0.16 * g, 0.008]]); s.air(t, 0.014, { a: ad(0.0004, 0.006, 0.5 * g), bp: 1700 * v(s, 0.3), q: 1.2 }); t += (0.05 - 0.026 * x) * v(s, 0.35); i++; }
    crumple(s, 0.1, 0.5, 12, 900, 3000, 0.22, 0.007); return s.out();
  } },
  // A cork, a carton, and everything that was on top of it.
  boxBurst: { level: -4.5, push: 4, make: () => {
    const s = new Sound(1.5, 1261); s.tone(0, 0.12, { f: xpts([0, 330], [0.045, 980], [0.11, 520]), a: ad(0.001, 0.07, 0.9), wave: 'tri' }); thump(s, 0.01, 92, 1, 0.16); s.air(0, 0.3, { a: ad(0.001, 0.16, 0.9), lp: xpts([0, 6500], [0.28, 900]) }); s.air(0.02, 0.45, { a: curve([0, 0], [0.03, 0.6], [0.16, 0.3], [0.44, 0]), bp: 1150, q: 0.6 }); crumple(s, 0.01, 0.5, 34, 900, 4200, 0.5, 0.008);
    whoosh(s, 0.04, 0.5, 500, 2300, 0.35, { top: 0.3 }); [0.33, 0.36, 0.41, 0.47].forEach((t, i) => { thump(s, t, [118, 131, 124, 140][i], 0.62 - 0.1 * i, 0.08); s.air(t, 0.07, { a: ad(0.001, 0.04, 0.42), bp: 900, q: 0.7 }); }); debris(s, 0.55, 0.7, 7, 500, 1400, 0.03, 0.13); return s.out();
  } },
  tapeCorner: { level: -14, push: 3, make: () => { const s = new Sound(0.5, 1271); for (let i = 0; i < 26; i++) s.air(0.0075 * i * (1 - 0.012 * i), 0.01, { a: ad(0.0004, 0.004, 0.35 + 0.02 * i), bp: 2100 + 90 * i, q: 1.4 }); s.tone(0.21, 0.2, { f: (t) => 290 * (1 + 0.16 * Math.exp(-t / 0.06) * sin1(24 * t)), a: ad(0.002, 0.11, 0.3), wave: 'tri', lp: 1600 }); thump(s, 0.2, 240, 0.24, 0.03); return s.out(); } },
  // "Meow." It is a word, and that is how she says it.
  sheSays: { level: -4, make: () => {
    const dur = 0.56, at = (...p: [number, number][]) => curve(...p.map(([x, y]): [number, number] => [x * dur, y])), s = new Sound(1.1, 1281);
    s.add(0, utter({ dur, f0: at([0, 214], [0.2, 222], [0.5, 208], [0.8, 178], [1, 163]), level: at([0, 0], [0.05, 0.42], [0.2, 0.5], [0.28, 0.95], [0.5, 1], [0.75, 0.74], [0.92, 0.32], [1, 0]),
      mouth: [at([0, 270], [0.17, 270], [0.25, 330], [0.34, 420], [0.5, 800], [0.62, 760], [0.82, 460], [1, 360]), at([0, 1250], [0.17, 1500], [0.24, 2350], [0.33, 2300], [0.5, 1450], [0.66, 1080], [0.85, 820], [1, 760]), at([0, 2400], [0.25, 2950], [0.5, 2600], [1, 2450]), () => 3700],
      open: at([0, 0.03], [0.17, 0.05], [0.25, 0.62], [0.5, 1], [0.75, 0.8], [1, 0.35]), breath: () => 0.028, bright: 1.12, lift: 0.12 }, { formant: 1, rasp: 0 }, 71), 1); return s.out();
  } },
  handSlap: { level: -6, push: 4, takes: 2, make: (k) => { const s = new Sound(0.35, k + 1291), p = v(s, 0.05); thump(s, 0, 142 * p, 0.95, 0.075); s.air(0, 0.09, { a: ad(0.001, 0.045, 0.75), bp: 850 * p, q: 0.7 }); s.air(0.012, 0.16, { a: ad(0.01, 0.1, 0.2), lp: 1700 }); return s.out(); } },
  // The thing dogs carry about. In here it is the hair, or the box, or she.
  squeakToy: { level: -14.5, push: 3, takes: 3, make: (k) => {
    const s = new Sound(0.3, k + 1301), p = [1, 1.05, 0.96][k]; const f = xpts([0, 760 * p], [0.035, 1240 * p], [0.09, 1330 * p], [0.135, 1010 * p], [0.2, 820 * p]), a = curve([0, 0], [0.012, 0.8], [0.09, 0.9], [0.125, 0.28], [0.15, 0.44], [0.21, 0]);
    s.tone(0, 0.22, { f, a, wave: 'hollow', lp: 5200 }); s.tone(0, 0.2, { f: (t) => f(t) * 2.02, a: (t) => 0.3 * a(t), wave: 'tri' }); s.air(0, 0.2, { a: (t) => 0.13 * a(t), bp: 2700 * p, q: 1.2 }); thump(s, 0, 176, 0.3, 0.035); return s.out();
  } },
  slipperOn: { level: -5.5, push: 4, make: () => { const s = new Sound(0.45, 1311); whoosh(s, 0, 0.12, 400, 900, 0.3); thump(s, 0.06, 112, 1, 0.1); s.air(0.06, 0.13, { a: ad(0.002, 0.08, 0.5), lp: 900 }); s.ring(0.06, [[330, 0.3, 0.04], [640, 0.16, 0.03]]); return s.out(); } },
  // Nothing is said. One can hear what is meant.
  giveUp: { level: -14, make: () => { const s = new Sound(0.75, 1321); s.air(0, 0.7, { a: curve([0, 0], [0.09, 0.5], [0.3, 0.32], [0.68, 0]), bp: xpts([0, 1500], [0.65, 620]), q: 0.9 }); for (const t of [0.06, 0.26]) whoosh(s, t, 0.17, 500, 1300, 0.3); return s.out(); } },
  // The tide.
  sheRises: { level: -8.5, make: () => {
    const s = new Sound(2.75, 1331), up = (t: number): number => { const x = Math.min(1, t / 2.45); return x * x * (3 - 2 * x); }, a = curve([0, 0], [0.25, 0.3], [1.6, 0.66], [2.4, 1], [2.52, 0]); // a fifth, all the way up an octave, without any hurry
    for (const [m, g] of [[0.5, 0.4], [1, 0.5], [1.5, 0.34], [2, 0.26], [3, 0.12]] as const) s.tone(0, 2.55, { f: (t) => 146.83 * m * 2 ** up(t) * (1 + 0.004 * sin1(5.1 * t)), a: (t) => g * a(t), wave: 'warm', lp: xpts([0, 520], [2.5, 2600]) });
    s.tone(0, 2.55, { f: (t) => 293.66 * 2 ** up(t), a: (t) => 0.16 * a(t), wave: 'hollow', lp: 3000, am: (t) => 1 + 0.25 * sin1(5.6 * t) }); for (let i = 0; i < 44; i++) { const x = i / 44, t = 2.4 * x; s.tone(t, 0.2, { f: 73.4 * (1 + 0.5 * Math.exp(0)), a: ad(0.004, 0.13, 0.05 + 0.17 * x * x) }); } return s.out();
  } },
  sticker: { level: -7, push: 4, make: () => { const s = new Sound(0.4, 1341); crumple(s, 0, 0.06, 5, 2400, 5200, 0.25); thump(s, 0.05, 150, 0.85, 0.06); s.air(0.05, 0.07, { a: ad(0.001, 0.035, 0.6), bp: 1300, q: 0.8 }); s.air(0.14, 0.14, { a: curve([0, 0], [0.05, 0.18], [0.13, 0]), bp: 2600, q: 0.9 }); return s.out(); } },
  // Three more boxes, and what is in them (game/arrival.ts): a bell that means you, light that would like to be let out, and something flat that has decided not to be.
  boxBell: { level: -13, push: 3, make: () => { const s = new Sound(1, 1361); chime(s, 0, 2093, 0.8, 0.7); chime(s, 0.004, 3136, 0.3, 0.4); return s.out(); } },
  boxGlow: { level: -11, make: () => { const s = new Sound(3, 1371), a = curve([0, 0], [0.7, 0.8], [1.5, 1], [2.9, 0]); for (const [m, g] of [[62, 0.34], [69, 0.3], [74, 0.24], [78, 0.18], [81, 0.12]] as const) s.tone(0, 2.95, { f: (t) => midiHz(m) * (1 + 0.003 * sin1(4.6 * t + 0.13 * m)), a: (t) => g * a(t), wave: 'tri', lp: xpts([0, 700], [1.5, 4200], [2.9, 1500]) }); sparkle(s, 0.25, 2.1, 30, 1800, 6400, 0.07); return s.out(); } },
  cardPop: { level: -6, push: 4, takes: 2, make: (k) => { const s = new Sound(0.45, k + 1381), p = v(s, 0.06); crumple(s, 0, 0.05, 6, 1500, 3800, 0.3); s.tone(0.03, 0.16, { f: xpts([0, 170 * p], [0.05, 420 * p], [0.15, 300 * p]), a: ad(0.002, 0.13, 0.75), wave: 'tri', lp: 1800 }); s.air(0.03, 0.12, { a: ad(0.001, 0.06, 0.6), bp: 1200 * p, q: 0.9 }); s.air(0.1, 0.2, { a: ad(0.004, 0.14, 0.14), bp: 2400, q: 0.8 }); return s.out(); } },
};

export const takesOf = (name: SfxName): number => SFX[name].takes ?? 1;
/** Peak level in dBFS: how much a sound matters. */
export const levelOf = (name: SfxName): number => SFX[name].level;
const TUNED = new Set<SfxName>(['count', 'go', 'superjump', 'tier1', 'tier2', 'tier3', 'pad', 'purrfect', 'trick', 'trickLand', 'respawn', 'boxPop', 'itemRoll', 'itemGet', 'feather', 'tuna', 'cone', 'roomba', 'kibble', 'zoomiesReady', 'zoomies', 'overtake',
  'overtaken', 'lap', 'finalLap', 'finish', 'uiSelect', 'uiBack', 'uiStart', 'unlock', 'toaster', 'bell', 'gong', 'songbird', 'lastNote', 'portal', 'schoolBell', 'organSting', 'crossingBell', 'trainWhistle', 'boxJingle', 'boxJingleOn', 'sheSays', 'sheRises', 'boxBell', 'boxGlow']);
/** Whether a sound plays notes, and so must not be detuned for variety. */
export const inTune = (name: SfxName): boolean => TUNED.has(name);

/** Renders one take of an effect at its intended level. */
export function renderSfx(name: SfxName, take = 0): Clip {
  const d = SFX[name];
  if (!d) throw new Error(`Unknown sound effect "${name}"`);
  const x = d.make(take % (d.takes ?? 1)), both = x instanceof Float32Array ? [x] : x, g = 1 / Math.max(1e-6, ...both.map(peak)), push = db(d.push ?? 0), top = db(d.level) / (d.push ? Math.tanh(push) : 1);
  for (const b of both) if (d.push) for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * g * push) * top; else scale(b, g * top);
  return x;
}
