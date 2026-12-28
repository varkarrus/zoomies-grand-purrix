// What Meowna says. All the others in voice.ts have a cat's throat. She has read about it: "Meow" is a word, one says it, and people believe you.
//
// So these are not cries but lines, spoken in a comfortable alto by somebody who is very pleased with how it is going (sfx.ts, `sheSays`, is the first of them, and
// the measure for the rest). A line is written sound by sound, each with its length in hundredths of a second: "m11 i6 a17 u22" is "Meow." Pitch is drawn over the
// whole line in semitones from where her voice is at rest. voice.ts lends her the throat and says the lines out loud.
import type { Mood, Utterance } from './voice.ts';

interface Shape { /** Resonances of the mouth in Hz. */ f: [number, number, number]; open: number; loud: number; /** Teeth and lips: how much hiss, where, how narrow. */ hiss?: [number, number]; /** Air in the voice. */ air?: number; /** The tongue flutters. */ roll?: number }
const SHAPES: Record<string, Shape> = {
  m: { f: [270, 1150, 2350], open: 0.04, loud: 0.46 }, n: { f: [280, 1700, 2600], open: 0.05, loud: 0.44 },
  i: { f: [320, 2350, 2950], open: 0.6, loud: 0.86 }, I: { f: [410, 2050, 2650], open: 0.7, loud: 0.86 }, a: { f: [800, 1420, 2600], open: 1, loud: 1 }, u: { f: [390, 830, 2450], open: 0.62, loud: 0.62 }, U: { f: [400, 1560, 2420], open: 0.72, loud: 0.8 },
  r: { f: [480, 1330, 1690], open: 0.75, loud: 0.86 }, R: { f: [450, 1300, 2050], open: 0.55, loud: 0.85, roll: 0.82, air: 0.1 },
  h: { f: [500, 1500, 2500], open: 0.7, loud: 0.1, hiss: [0.13, 1500], air: 0.6 }, s: { f: [330, 1700, 2600], open: 0.3, loud: 0, hiss: [0.62, 6300] },
  p: { f: [300, 1000, 2400], open: 0.1, loud: 0 }, g: { f: [300, 1700, 2000], open: 0.08, loud: 0.2 }, _: { f: [500, 1400, 2500], open: 0.3, loud: 0 },
};
/** Consonants are places the mouth is at; vowels are where it is going. */
const FIRM = 'mnhspg_', BURST: Record<string, [number, number]> = { p: [0.34, 1100], g: [0.26, 1900] };

interface Line { say: string; /** [0..1 of the line, semitones] */ tune: [number, number][]; /** Tilt of the voice: 0.7 called across a street .. 1.1 in the box .. 1.3 to herself. In a race she has an engine and a band to talk over. */ tone?: number; /** Air at the very end. */ sigh?: number; /** Semitones of vibrato towards the end. */ wobble?: number; rough?: number }
/** Several of each: it is the same word every time, but she likes to vary. */
const LINES: Record<Mood, Line[]> = {
  meow: [
    { say: 'm11 i6 a17 u22', tune: [[0, 0.5], [0.2, 1.1], [0.5, 0], [0.8, -2.7], [1, -4.2]], tone: 0.98 },
    { say: 'm10 i6 a16 u20', tune: [[0, 0], [0.3, -0.8], [0.6, -0.4], [0.85, 3.6], [1, 5.4]], tone: 0.98 }, // like this?
    { say: 'm9 i15 _7 a17 u20', tune: [[0, 2], [0.4, 2.2], [0.46, -0.6], [0.7, -1], [1, -4.5]], tone: 0.98 }, // from the phrase book: me, ow
    { say: 'm13 i9 a32 u32', tune: [[0, 0], [0.2, 2.6], [0.42, 3.4], [0.7, -0.8], [1, -5]], tone: 0.98 },
  ],
  happy: [
    { say: 'm7 i5 a17 u15', tune: [[0, 4], [0.32, 8.5], [0.6, 6.4], [1, 1.4]], tone: 0.82 },
    { say: 'm6 i5 a12 u9 _4 m6 i5 a14 u15', tune: [[0, 4], [0.18, 6], [0.42, 3], [0.54, 3], [0.7, 4.4], [1, -1.5]], tone: 0.82 },
    { say: 'm7 i6 U15 _9 h4 I7 _3 h4 I9', tune: [[0, 3], [0.25, 6], [0.42, 3.6], [0.58, 6], [0.75, 4.4], [0.85, 3.4], [1, 1]], tone: 0.76 }, // and a little laugh, because it worked
    { say: 'm8 i12 a22 u16', tune: [[0, 2.4], [0.3, 2], [0.55, 9.4], [0.75, 7.4], [1, 2]], tone: 0.82 },
  ],
  chirp: [
    { say: 'm5 i4 a9 U9', tune: [[0, 3], [0.4, 8], [1, 6]], tone: 0.7 },
    { say: 'm4 I6 U8 _4 m4 I6 U10', tune: [[0, 5.4], [0.4, 7.4], [0.52, 6.4], [1, 9.4]], tone: 0.6 },
    { say: 'm5 I12 p6', tune: [[0, 5], [1, 9.4]], tone: 0.6 },
    { say: 'm5 i5 a14', tune: [[0, 3], [0.5, 6], [1, 9]], tone: 0.75 }, // she has seen something interesting
  ],
  mrrp: [
    { say: 'm7 r14 p7', tune: [[0, 0], [0.5, 0.8], [1, 3.6]], tone: 0.8 },
    { say: 'm7 R23 r6 p7', tune: [[0, -2], [0.5, 0], [1, 6.4]], tone: 0.8 },
    { say: 'm6 I9 p6', tune: [[0, 0], [0.4, 1.6], [1, 4]], tone: 0.7 },
    { say: 'p7 r24', tune: [[0, 1], [0.4, 2], [1, -2]], tone: 0.8 },
  ],
  trill: [
    { say: 'p7 R26 a13 u15', tune: [[0, 0], [0.5, 4], [0.7, 5.4], [1, 0]], tone: 0.82 },
    { say: 'p7 R36 r5 p7', tune: [[0, -2], [0.4, 0.6], [1, 8]], tone: 0.82 },
    { say: 'p7 r16 a17 u17', tune: [[0, 2], [0.35, 1.4], [0.6, 5.6], [1, -1.4]], tone: 0.82 }, // purr-ow
  ],
  hiss: [
    { say: 'h6 I10 s36', tune: [[0, 1], [1, -1]], tone: 0.85 }, // she reads it out
    { say: 'h5 I8 s15 _6 h5 I8 s26', tune: [[0, 2], [0.4, 1], [0.6, 0], [1, -2]], tone: 0.85 },
    { say: 's58', tune: [[0, 0], [1, 0]], tone: 0.85 },
  ],
  yowl: [
    { say: 'a15 u11 _13 m8 i6 a17 u18', tune: [[0, 6.4], [0.13, 9], [0.25, 4.4], [0.4, 1.4], [0.6, 1.4], [0.75, 0], [1, -4]], tone: 0.76 }, // ow! ... that is, meow
    { say: 'm8 i24 a26 u36', tune: [[0, 2], [0.26, 8.4], [0.5, 9.6], [0.72, 4], [1, -2.4]], tone: 0.76, wobble: 0.5 },
    { say: 'm7 i12 a28 u18', tune: [[0, 1], [0.24, 2], [0.42, 11], [0.68, 9], [1, 3.4]], tone: 0.76 },
    { say: 'm7 i6 a13 u9 a13 u9 a13 u9 a14 u14', tune: [[0, 7], [0.13, 9.4], [0.28, 7], [0.36, 6.4], [0.5, 4.4], [0.6, 3.4], [0.72, 1.4], [0.84, 0], [1, -4]], tone: 0.76 }, // all the way down
  ],
  angry: [
    { say: 'm8 i5 a20 u12', tune: [[0, 4], [0.3, 6.6], [0.6, 5.4], [1, 0]], tone: 0.74, rough: 0.12 },
    { say: 'g6 r25 _8 m7 i5 a17 u16', tune: [[0, -4], [0.35, -4.4], [0.5, 1.4], [0.68, 2], [1, -4]], tone: 0.74, rough: 0.16 }, // grr, it said on the box
    { say: 'm8 i6 a12 u12 _8 m9 i7 a24 u16', tune: [[0, 0], [0.2, 0.4], [0.38, -2.4], [0.5, 4], [0.7, 7], [1, 0.4]], tone: 0.74 }, // once more, for those at the back
    { say: 'm6 i12 _8 a22 u13', tune: [[0, 5], [0.28, 5], [0.42, 4.4], [0.6, 6.4], [1, -0.6]], tone: 0.74, rough: 0.08 },
  ],
  sad: [
    { say: 'm11 i8 a28 u38', tune: [[0, 1], [0.25, 1.6], [0.55, -1.4], [1, -6.6]], tone: 0.98, sigh: 0.45 },
    { say: 'm10 i9 U18 u24', tune: [[0, 0.4], [0.3, 2], [0.6, -0.6], [1, -4.6]], tone: 0.9, sigh: 0.3, wobble: 0.45 },
    { say: 'm24 _9 m9 i6 a18 u26', tune: [[0, 2.4], [0.25, -1.4], [0.4, -0.6], [0.65, -1], [1, -5.6]], tone: 0.98, sigh: 0.35 },
  ],
  purr: [
    { say: 'p8 r30 _14 p8 r30 _14 p8 r46', tune: [[0, 0], [0.2, -1.4], [0.33, -0.4], [0.5, -2], [0.66, -1], [1, -4]], tone: 1.25 }, // purr, she says. Purr. Purr
    { say: 'p8 r22 R95 r22', tune: [[0, -1], [0.3, -2.4], [0.7, -2], [1, -4.4]], tone: 1.25 },
    { say: 'p8 r26 _10 p8 r38 _16 m12 _3 h4 m24', tune: [[0, 0], [0.18, -1.4], [0.45, -2.6], [0.68, 1.4], [0.8, -0.4], [1, -2.6]], tone: 1.25 },
  ],
};
/** How many she has of each. */
export const linesOf = (mood: Mood): number => LINES[mood].length;

type Key = [number, number];
const way = (k: Key[]) => { let i = 0; return (t: number): number => { // read from left to right, over and over
  if (i && t < k[i - 1][0]) i = 0; while (i < k.length && k[i][0] <= t) i++; if (!i) return k[0][1]; if (i === k.length) return k[i - 1][1]; const [a, x] = k[i - 1], [b, y] = k[i], q = (t - a) / (b - a); return x + (y - x) * q * q * (3 - 2 * q);
}; };

/** A line as movements of a mouth. `pitch`: where her voice is at rest, in Hz. */
export function spoken({ say, tune, tone = 1.1, sigh = 0, wobble = 0, rough = 0 }: Line, pitch: number, slow = 1): Utterance {
  const lanes: Key[][] = Array.from({ length: 8 }, () => []), [f1, f2, f3, open, loud, air, roll, hiss] = lanes, at: Key[] = []; let t = 0, was: Shape | null = null;
  const put = (x: number, s: Shape, k = 1): void => { [...s.f, s.open, s.loud * k, s.air ?? 0.028, s.roll ?? 0].forEach((v, i) => lanes[i].push([x, v])); };
  for (const word of say.split(' ')) {
    const n = word[0], d = (Number(word.slice(1)) / 100) * slow, s = SHAPES[n], burst = BURST[n];
    if (FIRM.includes(n)) { // the lips close within two hundredths of a second, and it is the place of the vowel before or after that is heard while nothing sounds
      const e = Math.min(0.018, d * 0.3), quiet = n === '_' && was ? { ...was, loud: 0 } : s; put(t + e, quiet); put(t + d - (burst ? 0.012 : e * 0.6), quiet);
      if (burst) { hiss.push([t + d - 0.016, 0], [t + d - 0.012, burst[0]], [t + d + 0.012, burst[0] * 0.3], [t + d + 0.034, 0]); at.push([t + d - 0.02, burst[1]]); }
      else if (s.hiss) { hiss.push([t, 0], [t + Math.min(0.05, d * 0.3), s.hiss[0]], [t + d * 0.7, s.hiss[0] * 0.85], [t + d, 0]); at.push([t, s.hiss[1]]); }
    } else { put(t + d * (was ? 0.42 : 0.2), s, was ? 1 : 0.95); put(t + d * (s.roll || d > 0.24 ? 0.8 : 0.58), s, 0.94); }
    t += d; was = s;
  }
  // she lets go of the last sound rather than stopping it
  for (const l of [f1, f2, f3, open, air, roll]) l.push([t + 0.05, l[l.length - 1][1]]); if (sigh) air.push([t + 0.051, sigh]), air[air.length - 2][0] = t * 0.55; loud.unshift([0, 0]); loud.push([t + 0.05, 0]); if (!hiss.length) hiss.push([0, 0]); if (!at.length) at.push([0, 2000]);
  const dur = t + 0.055, melody = way(tune.map(([x, s]): Key => [x * t, s])), shake = (x: number): number => (wobble ? wobble * Math.min(1, Math.max(0, (x / t - 0.4) * 3)) * Math.sin(2 * Math.PI * 5.1 * x) : 0), band = (x: number): number => { let hz = at[0][1]; for (const [a, v] of at) if (a <= x) hz = v; return hz; };
  return { dur, f0: (x) => pitch * 2 ** ((melody(x) + shake(x)) / 12), level: way(loud), mouth: [way(f1), way(f2), way(f3), () => 3700], open: way(open), bright: tone, lift: 0.12 + Math.max(0, 1.1 - tone) * 0.7, top: 6800, breath: way(air), ...(rough ? { rough: () => rough } : {}), ...(say.includes('R') ? { flutter: { rate: () => 23.5, depth: way(roll) } } : {}), ...(say.match(/[hspg]/) ? { teeth: { level: way(hiss), hz: band } } : {}) };
}
export const lineOf = (mood: Mood, take: number): Line => LINES[mood][take % LINES[mood].length];
/** What goes on under her breath while she runs, in place of a purr: a motor, played by somebody who has heard one. Breathing in is the bit she cannot hide. */
export const MOTOR: Line[] = [
  { say: 'p8 R120 _12 h22 _6 p8 R86 _10 p6 R50 _12 h22 _5', tune: [[0, -3], [0.1, -1.6], [0.3, -2.4], [0.44, -3], [0.55, -1], [0.75, -2.2], [0.8, -0.6], [1, -2]], tone: 1.15 },
];
/** ... and what she does when she stands still. */
export const REST: Line[] = [{ say: '_10 p8 r34 _34 p8 r30 _44 p8 r52 _60 h26 _30', tune: [[0, -1], [0.1, -1], [0.18, -3], [0.3, -2], [0.38, -3.4], [0.52, -1.6], [0.75, -5], [1, -3]], tone: 1.3 }];
