// Catsune Myew, number 09: a nekomata with two real tails and no real lungs.
//
// voice.ts models a cat's throat, one meow at a time. A singer needs more: words. So a whole track is sung in one go, phrase by phrase, and
// every phrase is a score for the mouth: where the tongue is (three moving resonances), how far the lips are open, how much goes through the
// nose, how much hiss there is and where it sits. A consonant is a short trip of that mouth on the way to the next vowel, and it happens
// BEFORE the beat, so that the vowel lands on it: that is what makes sung words sit in the groove.
//
// The voice itself is a stack of harmonics with very little jitter, bright on top, with the pitch drawn by a ruler: glides of the same
// length everywhere, vibrato that switches on after a while. Real singers try hard not to sound like this. She was built for it.
//
// Words are written in romaji, one syllable per note: a ka shi tsu fu nya ryo ... Also: `n` alone (the syllabic one), an n at the end (`kan`,
// `nyan`), a doubled consonant (`ppo`, `tta`, `sshi`: the note before stops short), two vowels that melt (`nyao`), `mew`, and `-` for one more
// note on the same vowel. Syllables that begin with en: are English and belong to english.ts, which borrows this throat.
import { SR, Noise, Svf, fades, midiHz, secs, wander } from './dsp.ts';
import { pronounce, spoken } from './english.ts';

export interface SungNote { t: number; dur: number; midi: number; vel: number; word?: string; slur: boolean; from?: number; tech: string[] }

// ----------------------------------------------------------------------------------------------------------- the mouth

type Vowel = 'a' | 'i' | 'u' | 'e' | 'o';
/** F1 F2 F3 in Hz of Japanese vowels as grown women say them (a 890/1360, i 330/2730, u 380/1680, e 480/2320, o 480/930 in the textbooks). */
const VOWELS: Record<Vowel, [number, number, number]> = {
  a: [890, 1400, 2950], i: [330, 2750, 3450], u: [380, 1600, 2750], e: [500, 2300, 3050], o: [490, 930, 2850],
};
const PALATE: [number, number, number] = [320, 2700, 3450]; // the y of ya, and what follows the consonant in nya, kyo, ...
/** Everything above the third resonance stands still: one long table of gains, a value every 25 Hz. */
const TOP = 16000, GRID = 25, CROWN = new Float32Array(TOP / GRID + 2);
for (let i = 0; i < CROWN.length; i++) {
  const f = i * GRID;
  let g = 1;
  for (let n = 4; n < 18; n++) { const c = n === 4 ? 4150 : 1080 * n - 250, w = 150 + 55 * (n - 3), a = c * c; g *= a / Math.sqrt((a - f * f) ** 2 + (w * f) ** 2); }
  g *= (Math.max(60, Math.min(f, 2600)) / 1000) ** 0.4; // a small body: less bass, or high notes turn into a flute
  g *= 1 + 0.55 * Math.exp(-(((f - 3700) / 1500) ** 2)); // the shine that lets a voice through a band
  if (f > 9000) g *= Math.max(0, 1 - (f - 9000) / 7000) ** 0.6;
  CROWN[i] = g;
}
const WIDTH = [95, 120, 190]; // narrow resonances: a voice from a box

type Kind = 'none' | 'nasal' | 'stop' | 'voiced' | 'fric' | 'affric' | 'buzz' | 'flap' | 'glide' | 'breath';
interface Consonant {
  kind: Kind;
  len: number; // seconds, at a comfortable tempo
  at?: [number, number, number]; // where F1..F3 come from; F2 0 = from the vowel itself
  hiss?: [hz: number, q: number, level: number];
  shut?: number; // affricates and stops: how much of the length is silence
}
const LIP: [number, number, number] = [300, 1050, 2500], RIDGE: [number, number, number] = [300, 1950, 2950], BACK: [number, number, number] = [300, 0, 2700];
const CONSONANTS: Record<string, Consonant> = {
  '': { kind: 'none', len: 0 },
  m: { kind: 'nasal', len: 0.062, at: LIP }, n: { kind: 'nasal', len: 0.058, at: RIDGE },
  k: { kind: 'stop', len: 0.072, at: BACK, hiss: [0, 2.2, 0.34], shut: 0.6 }, t: { kind: 'stop', len: 0.058, at: RIDGE, hiss: [4600, 0.9, 0.36], shut: 0.68 }, p: { kind: 'stop', len: 0.062, at: LIP, hiss: [1300, 0.6, 0.24], shut: 0.76 },
  s: { kind: 'fric', len: 0.088, at: RIDGE, hiss: [7600, 1.5, 0.27] }, sh: { kind: 'fric', len: 0.088, at: PALATE, hiss: [3600, 1.5, 0.29] },
  f: { kind: 'fric', len: 0.07, at: LIP, hiss: [1900, 0.45, 0.15] }, h: { kind: 'breath', len: 0.062 },
  ch: { kind: 'affric', len: 0.082, at: PALATE, hiss: [3800, 1.4, 0.32], shut: 0.42 }, ts: { kind: 'affric', len: 0.082, at: RIDGE, hiss: [7300, 1.5, 0.3], shut: 0.42 },
  b: { kind: 'voiced', len: 0.05, at: LIP, hiss: [1100, 0.6, 0.08] }, d: { kind: 'voiced', len: 0.046, at: RIDGE, hiss: [4300, 0.9, 0.14] }, g: { kind: 'voiced', len: 0.052, at: BACK, hiss: [0, 2, 0.14] },
  z: { kind: 'buzz', len: 0.066, at: RIDGE, hiss: [7000, 1.5, 0.17] }, j: { kind: 'buzz', len: 0.066, at: PALATE, hiss: [3700, 1.4, 0.19] },
  r: { kind: 'flap', len: 0.03, at: [340, 1750, 2350] }, y: { kind: 'glide', len: 0.055, at: PALATE }, w: { kind: 'glide', len: 0.055, at: [340, 780, 2400] },
};

export interface Syllable { c: string; soft: boolean; double: boolean; v: Vowel[]; n: boolean }
const known = new Map<string, Syllable | null>();
/** Reads one written syllable; null when she could not say it. */
export function syllable(word: string): Syllable | null {
  let s = known.get(word);
  if (s === undefined) known.set(word, (s = spell(word)));
  return s;
}
function spell(word: string): Syllable | null {
  if (word.startsWith('en:')) return spoken(word.slice(3)) && { c: 'en', soft: false, double: false, v: [], n: false }; // only that she can: english.ts knows how
  if (word === 'n') return { c: 'n', soft: false, double: false, v: [], n: true };
  if (word === 'mew') return { c: 'm', soft: true, double: false, v: ['i', 'u'], n: false };
  const m = /^(ss?h|tch|cch|tts|ch|ts|kk|ss|tt|pp|[kstnhfmyrwgzjdbp])?(y)?([aiueo]{1,2})(n)?$/.exec(word);
  if (!m) return null;
  const raw = m[1] ?? '', double = raw === 'ssh' || raw === 'tch' || raw === 'cch' || raw === 'tts' || /^(.)\1$/.test(raw);
  const c = !double ? raw : raw === 'ssh' ? 'sh' : raw === 'tts' ? 'ts' : raw.endsWith('ch') ? 'ch' : raw[0], lazy = m[3] === 'i';
  if (m[2] && !raw) return { c: 'y', soft: false, double, v: [...m[3]] as Vowel[], n: !!m[4] };
  // before an i the tongue is up already: ni is nyi, ki is kyi, hi whistles
  return { c, soft: !!m[2] || (lazy && 'kngmrbph'.includes(c || '!')), double, v: [...m[3]] as Vowel[], n: !!m[4] };
}

// ------------------------------------------------------------------------------------------------- the score of the mouth

const LANES = ['f1', 'f2', 'f3', 'level', 'open', 'nose', 'air', 'hiss', 'hz', 'q'] as const;
type Mouth = Record<(typeof LANES)[number], number>;
/** Values at moments, with a smooth way from each to the next. Read from left to right only. */
class Lane {
  private t: number[] = []; private v: number[] = []; private i = 0;
  add(t: number, v: number): void { const n = this.t.length; this.t.push(n ? Math.max(t, this.t[n - 1] + 1e-4) : t); this.v.push(v); }
  at(t: number): number {
    const { t: T, v: V } = this;
    while (this.i < T.length && T[this.i] <= t) this.i++;
    if (this.i === 0) return V[0];
    if (this.i === T.length) return V[this.i - 1];
    const a = V[this.i - 1], b = V[this.i];
    if (a === b) return a;
    const x = (t - T[this.i - 1]) / (T[this.i] - T[this.i - 1]);
    return a + (b - a) * x * x * (3 - 2 * x);
  }
}

const mixed = (a: [number, number, number], b: [number, number, number], x: number): [number, number, number] => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];

/** Sings notes and words. Every phrase comes as a buffer and the second at which it starts. */
export function* sing(notes: SungNote[], seed: number, human = 1): Generator<{ at: number; x: Float32Array }> {
  const rnd = new Noise(seed), late = (): number => (rnd.next() + rnd.next()) * 0.004 * human;
  // a word at the very first moment of a song has to wait for its own consonant
  const line = notes.map((n) => ({ ...n, t: Math.max(syllable(n.word ?? 'a')?.c ? 0.075 : 0, n.t + late()), s: syllable(n.word === undefined || n.word === '-' ? 'a' : n.word) ?? syllable('a')!, more: n.word === '-' }));
  // the vowel lasts until the consonant of the next note begins
  let from = 0;
  for (let i = 1; i <= line.length; i++) {
    if (i < line.length && line[i].t - (line[i - 1].t + line[i - 1].dur) < 0.4) continue;
    const rest = from ? line[from].t - (line[from - 1].t + line[from - 1].dur) : 9;
    yield (line[from].word?.startsWith('en:') ? inEnglish : phrase)(line.slice(from, i), rest, seed + from * 17, human);
    from = i;
  }
}

function phrase(line: (SungNote & { s: Syllable; more: boolean })[], rest: number, seed: number, human: number): { at: number; x: Float32Array } {
  const lanes = {} as Record<(typeof LANES)[number], Lane>;
  for (const k of LANES) lanes[k] = new Lane();
  const pitch = new Lane(), wobble = new Lane();
  const M: Mouth = { f1: 500, f2: 1500, f3: 2800, level: 0, open: 0.6, nose: 0, air: 0, hiss: 0, hz: 4000, q: 1 };
  const key = (t: number, o: Partial<Mouth> = {}): void => { Object.assign(M, o); for (const k of LANES) lanes[k].add(t, M[k]); };
  const place = (f: [number, number, number]): Partial<Mouth> => ({ f1: f[0], f2: f[1], f3: f[2] });

  const room0 = Math.min(0.24, rest * 0.4, line[0].t - 0.17), inhale = room0 > 0.12 && line[0].s.c !== '' ? room0 : 0;
  const t0 = Math.max(0, line[0].t - 0.13 - inhale - (inhale ? 0.03 : 0));
  key(t0);
  if (inhale) { // a quick breath through the mouth; she does not need it, but it looks polite
    const [a, b] = [t0 + 0.01, t0 + inhale];
    key(a, place([700, 1700, 2900])); key(a + (b - a) * 0.65, { air: 0.085 }); key(b, { air: 0 });
  }
  let vowel: [number, number, number] = VOWELS.a, joined = false;
  line.forEach((n, i) => {
    const next = line[i + 1], { s } = n, T = n.t, loud = 0.3 + 0.7 * n.vel, voiceOn = joined;
    const C = CONSONANTS[n.more ? '' : s.c], aim = n.more ? vowel : s.v.length ? VOWELS[s.v[0]] : mixed(vowel, [300, 1350, 2700], 0.6);
    // a palatal consonant pulls the vowel after it forward: nya is nearly "nyeah", and that is where the cat is
    const goal: [number, number, number] = n.more ? vowel : s.soft && s.v[0] === 'a' ? [940, 1620, 3000] : s.soft && s.v[0] === 'u' ? [360, 1800, 2750] : aim;
    const own = i ? T - line[i - 1].t : 1, len = Math.min(C.len, own * 0.42), hold = s.double ? Math.min(0.095, own * 0.32) : 0, start = Math.max(t0 + 0.002, T - len - hold);
    // where does this note end?
    const gap = next ? next.t - (n.t + n.dur) : 9, tied = gap < 0.035, nc = next && !next.more ? CONSONANTS[next.s.c] : undefined;
    const nextLen = next && nc ? Math.min(nc.len, (next.t - T) * 0.42) + (next.s.double ? Math.min(0.095, (next.t - T) * 0.32) : 0) : 0;
    const end = tied ? next!.t - nextLen : Math.min(T + n.dur, next ? next.t - nextLen - 0.012 : 1e9), room = Math.max(0.03, end - T);
    const g = C.at ?? goal, locus: [number, number, number] = s.soft && C.kind !== 'glide' ? mixed(g, PALATE, 0.85) : [g[0], g[1] || Math.min(2700, goal[1] * 1.15), g[2]];
    const hiss = C.hiss ? { hz: C.hiss[0] || Math.max(1500, Math.min(3300, (s.soft ? 2700 : goal[1]) * 1.18)), q: C.hiss[1] } : {}, puff = (C.hiss?.[2] ?? 0) * (0.55 + 0.45 * loud);
    let glide = Math.min(0.048, room * 0.45);

    if (s.v.length === 0) { // the syllabic n: the mouth closes and the note goes on through the nose
      if (!voiceOn) key(T - 0.012, { level: 0, open: 0.1, nose: 1, ...place(goal) }); else key(T - 0.022);
      key(T + 0.022, { level: loud * 0.74, open: 0.07, nose: 1, air: 0, hiss: 0, ...place(goal) });
    } else switch (C.kind) {
      case 'none':
        if (voiceOn) { key(T - 0.03); glide = Math.min(0.05, room * 0.45); } // vowels melt into each other
        else key(T, { level: 0, open: 1, nose: 0, air: 0.02, ...place(goal) });
        break;
      case 'nasal':
        if (voiceOn) key(start - 0.012); else key(start - 0.012, { level: 0, open: 0.06, nose: 1, ...place(locus) });
        key(start + 0.014, { level: loud * 0.62, open: 0.06, nose: 1, hiss: 0, air: 0, ...place(locus) });
        key(T - 0.008); key(T + 0.006, { level: loud * 0.95, open: 1, nose: 0.25 });
        break;
      case 'stop': case 'affric': {
        const pop = Math.max(0.014, len * (1 - C.shut!)), burst = T - pop;
        key(start, { ...hiss }); key(start + 0.012, { level: 0, open: 0.4, nose: 0, air: 0, hiss: 0, ...place(locus) }); key(burst);
        key(burst + 0.002, { hiss: puff });
        if (C.kind === 'affric') key(T - 0.008); else key(burst + pop * 0.5, { hiss: puff * 0.45, air: 0.1 });
        key(T + 0.003, { hiss: 0, air: 0.07, open: 1 });
        break;
      }
      case 'fric':
        key(start - 0.01, { ...hiss }); key(start + 0.014, { level: 0, open: 0.4, nose: 0, hiss: puff * 0.75, air: 0, ...place(locus) }); key(T - 0.022, { hiss: puff });
        key(T + 0.002, { hiss: 0, open: 1, air: 0.05 });
        break;
      case 'breath': // the mouth is already shaped like the vowel, only the voice is missing
        key(start - 0.008, { ...(s.soft ? { hz: 3500, q: 1.6 } : {}) }); key(start + 0.014, { level: 0, open: 1, nose: 0, air: 0.23, hiss: s.soft ? 0.13 : 0, ...place(s.soft ? PALATE : goal) }); key(T - 0.012);
        key(T + 0.004, { air: 0.06, hiss: 0 });
        break;
      case 'voiced': {
        if (voiceOn) key(start - 0.006, { ...hiss }); else key(start, { level: 0, ...hiss, ...place(locus) });
        key(start + 0.01, { level: loud * 0.2, open: 0.04, nose: 0, air: 0, hiss: 0, ...place(locus) }); key(T - 0.012); key(T - 0.009, { hiss: puff }); key(T + 0.004, { hiss: 0, level: loud * 0.9, open: 1 });
        break;
      }
      case 'buzz':
        if (voiceOn) key(start - 0.008, { ...hiss }); else key(start - 0.008, { level: 0, ...hiss, ...place(locus) });
        key(start + 0.012, { level: loud * 0.24, open: 0.25, nose: 0, air: 0, hiss: puff * 0.6, ...place(locus) }); key(T - 0.016, { hiss: puff }); key(T + 0.004, { hiss: 0, level: loud * 0.9, open: 1 });
        break;
      case 'flap': // the tongue touches the roof of the mouth once, in passing
        if (voiceOn) key(start - 0.018); else key(start - 0.018, { level: 0, ...place(locus) });
        key(start + 0.006, { level: loud * 0.28, open: 0.3, nose: 0, air: 0, hiss: 0, ...place(locus) }); key(T - 0.008); key(T + 0.008, { level: loud * 0.92, open: 1 });
        break;
      case 'glide':
        if (voiceOn) key(start - 0.035); else key(start - 0.02, { level: 0, ...place(locus) });
        key(start + 0.01, { level: loud * 0.72, open: 0.85, nose: 0, air: 0, hiss: 0, ...place(locus) }); key(T - 0.02); glide = Math.min(0.055, room * 0.5);
        break;
    }
    if (s.v.length) {
      if (s.soft && C.kind !== 'breath') { // nya: the tongue stays up for a moment, then the whole mouth falls open
        const up = Math.min(0.026, room * 0.18);
        key(T + 0.014, { level: loud * 0.95, open: 1, nose: C.kind === 'nasal' ? 0.15 : 0, ...place(mixed(PALATE, goal, 0.05)) }); key(T + 0.014 + up); glide = 0.014 + up + Math.min(0.07, room * 0.36);
      } else key(T + 0.012, { level: loud, open: 1, ...place(mixed(M.f1 === goal[0] ? goal : [M.f1, M.f2, M.f3], goal, 0.3)) });
      key(T + glide, { level: loud, open: 1, nose: 0, air: 0.02, hiss: 0, ...place(goal) });
      vowel = goal;
      if (s.v.length === 2) { // two vowels: nyao, mew
        const to = VOWELS[s.v[1]], a = T + Math.max(glide, room * 0.3), b = T + Math.max(glide + 0.03, room * (s.v[0] === 'i' ? 0.52 : 0.72));
        key(a); key(b, place(to)); vowel = to;
      }
      if (s.n) { const a = Math.max(T + glide + 0.01, end - Math.max(0.06, Math.min(0.17, room * 0.42))); key(a); key(Math.min(end, a + 0.04), { level: loud * 0.72, open: 0.07, nose: 1, ...place(mixed(vowel, [300, 1500, 2700], 0.6)) }); }
    } else vowel = goal;
    // long notes lean back a little
    const now = M.level * (room > 0.5 ? 0.86 : 0.95);
    if (tied) key(end - 0.004, { level: now });
    else {
      const out = n.tech.includes('fall') ? Math.min(0.2, room * 0.6) : Math.min(0.05, room * 0.35);
      key(end - out, { level: now }); key(end - out * 0.4, { level: now * 0.45, air: 0.045 }); key(end + 0.02, { level: 0, air: 0 });
    }

    // ---- the pitch: ruler and pencil
    const m = n.midi, slide = n.from !== undefined || n.slur ? Math.min(0.13, room * 0.55) : Math.min(0.036, room * 0.3), kick = C.kind === 'voiced' || C.kind === 'buzz' ? 0.45 : 0, cat = s.c === 'n' && s.soft && s.v[0] === 'a' && room > 0.1;
    if (!joined) pitch.add(Math.max(t0, start - 0.02), m - (n.tech.includes('scoop') ? 3 : cat ? 2.4 : 0.9));
    else pitch.add(T - Math.min(0.046, own * 0.22), line[i - 1].midi);
    if (kick && joined) pitch.add(T - 0.004, Math.min(m, line[i - 1].midi) - kick);
    if (cat) { pitch.add(T + Math.min(0.06, room * 0.3), m + 0.55); pitch.add(T + Math.min(0.13, room * 0.6), m); } // the little flip that makes a nya a nya
    else pitch.add(T + (n.tech.includes('scoop') ? 0.12 : slide), m);
    if (s.c === 'm' && s.v.length === 2) { pitch.add(T + room * 0.35, m + 0.5); pitch.add(T + room * 0.75, m); if (!tied) pitch.add(end, m - 1.6); }
    else if (n.tech.includes('fall')) { pitch.add(end - Math.min(0.24, room * 0.6), m); pitch.add(end + 0.02, m - 8); }
    else if (n.tech.includes('doit')) { pitch.add(end - Math.min(0.2, room * 0.6), m); pitch.add(end + 0.02, m + 5); }
    else if (!tied) pitch.add(end, m);
    const wide = n.tech.includes('vib'), wait = wide ? 0.12 : 0.24;
    if (room > wait + 0.12) { wobble.add(T + wait, 0); wobble.add(T + wait + 0.18, wide ? 0.55 : 0.36); wobble.add(end - 0.02, wide ? 0.6 : 0.4); wobble.add(end + 0.02, 0); } else wobble.add(T, 0);
    joined = tied;
  });

  const last = line[line.length - 1];
  const x = render(lanes, pitch, wobble, t0, last.t + last.dur + 0.06 - t0, seed, human);
  return { at: t0, x };
}

/** The same for a phrase in English (all of it: she does not change the language in one breath). */
function inEnglish(line: SungNote[], rest: number, seed: number, human: number): { at: number; x: Float32Array } {
  const lanes = {} as Record<(typeof LANES)[number], Lane>, pitch = new Lane(), wobble = new Lane();
  for (const k of LANES) lanes[k] = new Lane();
  const { from, to } = pronounce(line, rest, lanes, pitch, wobble);
  return { at: from, x: render(lanes, pitch, wobble, from, to - from, seed, human, true) };
}

// ----------------------------------------------------------------------------------------------------------- the voice

const BITS = 13, WAVE = 1 << BITS, SIN = new Float32Array(WAVE);
for (let i = 0; i < WAVE; i++) SIN[i] = Math.sin((2 * Math.PI * i) / WAVE);
const STEP = 96, MOST = 72, goalOf = new Float64Array(MOST + 1);

function render(lanes: Record<(typeof LANES)[number], Lane>, pitch: Lane, wobble: Lane, t0: number, dur: number, seed: number, human: number, crisp = false): Float32Array {
  const n = secs(dur), out = new Float32Array(n), N = new Noise(seed + 11), drift = wander(seed + 2, 3), shimmer = wander(seed + 4, 19), off = new Noise(seed * 31 + 7).next() * 0.045 * human, size = 1 + new Noise(seed * 13 + 5).next() * 0.012 * human;
  const amp = new Float64Array(MOST + 1), phase = new Float32Array(STEP), mouth = [new Svf(), new Svf(), new Svf()], teeth = [new Svf(), new Svf()], gate = [new Svf(), new Svf()], chest = crisp ? 0.28 : 0.8; // with the throat wide open, as in the puff after an English t, the lowest resonance hardly sounds
  let p = 0, sway = 0;
  for (let at = 0; at < n; at += STEP) {
    const m = Math.min(STEP, n - at), t = t0 + at / SR;
    const f1 = lanes.f1.at(t) * size, f2 = lanes.f2.at(t) * size, f3 = lanes.f3.at(t) * size, open = lanes.open.at(t), nose = lanes.nose.at(t), level = lanes.level.at(t), air = lanes.air.at(t), hiss = lanes.hiss.at(t), hz = lanes.hz.at(t), q = lanes.q.at(t);
    sway += (2 * Math.PI * 5.9 * STEP) / SR;
    const f0 = midiHz(pitch.at(t) + off + 0.03 * human * drift(t) + wobble.at(t) * Math.sin(sway));
    // a soprano opens her mouth further when the note climbs past the first resonance, or it would starve
    const F1 = open > 0.5 ? Math.max(f1, f0 * 1.04) : f1, A1 = F1 * F1, A2 = f2 * f2, A3 = f3 * f3, count = Math.min(MOST, Math.floor((TOP - 200) / f0)), tilt = 1.02 - 0.28 * Math.min(1, level);
    if (level > 0.001) {
      let energy = 1e-9;
      for (let k = 1; k <= count; k++) {
        const f = f0 * k, s = f * f, c = f / GRID, i = c | 0;
        let g = k ** -tilt * (A1 / Math.sqrt((A1 - s) ** 2 + (WIDTH[0] * f) ** 2)) * (A2 / Math.sqrt((A2 - s) ** 2 + (WIDTH[1] * f) ** 2)) * (A3 / Math.sqrt((A3 - s) ** 2 + (WIDTH[2] * f) ** 2)) * (CROWN[i] + (CROWN[i + 1] - CROWN[i]) * (c - i));
        if (open < 1) g *= open + (1 - open) / (1 + (f / 800) ** 2.2);
        if (nose > 0) g *= 1 - 0.8 * nose * Math.exp(-(((f - 1150) / 380) ** 2)); // the nose swallows a band of its own
        goalOf[k] = g; energy += s > 2.25e6 ? g * g * 1.7 : g * g;
      }
      const norm = (level * (1 + 0.03 * shimmer(t))) / Math.sqrt(energy);
      for (let k = 1; k <= count; k++) goalOf[k] = goalOf[k] * norm < 2e-4 ? 0 : goalOf[k] * norm;
    }
    for (let j = 0; j < m; j++) { phase[j] = p; p += f0 / SR; if (p >= 1) p -= 1; }
    for (let k = 1; k <= MOST; k++) {
      const to = level > 0.001 && k <= count ? goalOf[k] : 0;
      let g = amp[k];
      if (g === 0 && to === 0) { if (k > count) break; continue; }
      const d = (to - g) / STEP;
      for (let j = 0; j < m; j++) { out[at + j] += g * SIN[((phase[j] * k * WAVE) | 0) & (WAVE - 1)]; g += d; }
      amp[k] = to;
    }
    if (air > 0.002) {
      mouth[0].set(F1, 2.4); mouth[1].set(f2, 4.5); mouth[2].set(f3, 5);
      for (let j = 0; j < m; j++) { const w = N.next() * air; out[at + j] += mouth[0].bp(w) * chest + mouth[1].bp(w) * 1.3 + mouth[2].bp(w) * 1.1; }
    }
    if (hiss > 0.002) {
      teeth[0].set(hz, q); teeth[1].set(Math.min(11000, hz * 1.45), q);
      if (crisp) { // English tells s, sh, f and th apart, and t from k, by how suddenly the hiss begins above its lower edge
        gate[0].set(hz * 0.64, 0.6); gate[1].set(hz * 0.64, 1.2);
        for (let j = 0; j < m; j++) { const w = N.next() * hiss; out[at + j] += gate[1].hp(gate[0].hp(teeth[0].bp(w) * 1.15 + teeth[1].bp(w) * 0.55)); }
      } else for (let j = 0; j < m; j++) { const w = N.next() * hiss; out[at + j] += teeth[0].bp(w) * 1.15 + teeth[1].bp(w) * 0.55; }
    }
  }
  fades(out, 0.002, 0.01);
  return out;
}

/** One note for auditions, live playing and the level meter: she says "nya", or "mew" when there is no time. */
export function sungNote(midi: number, dur: number, vel: number, seed: number, word = dur < 0.2 ? 'mew' : 'nya'): Float32Array {
  const [{ at, x }] = [...sing([{ t: 0.15, dur, midi, vel, word, slur: false, tech: [] }], seed, 0)];
  return x.slice(Math.max(0, Math.round((0.15 - 0.075 - at) * SR)));
}
