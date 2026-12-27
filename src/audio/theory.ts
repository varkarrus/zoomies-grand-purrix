// Notes, chords, scales and voicings: the bits of music theory the song language needs.

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

/** "F#4" -> 66. Middle C is C4 = 60. Undefined when it is not a note. */
export function parseNote(s: string): number | undefined {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
  return m ? PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (Number(m[3]) + 1) : undefined;
}
export const noteName = (midi: number): string => { const m = Math.round(midi); return NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }; // rounded: a section may stand a fraction of a semitone too low
export const pitchClass = (s: string): number | undefined => { const m = /^([A-G])([#b]?)$/.exec(s); return m ? (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12 : undefined; };
export const className = (pc: number): string => NAMES[((pc % 12) + 12) % 12];

/** Chord qualities, in semitones above the root. */
export const CHORDS: Record<string, number[]> = {
  '': [0, 4, 7], maj: [0, 4, 7], m: [0, 3, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], '+': [0, 4, 8], 5: [0, 7], sus2: [0, 2, 7], sus4: [0, 5, 7], sus: [0, 5, 7],
  6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 69: [0, 4, 7, 9, 14], m69: [0, 3, 7, 9, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], add11: [0, 4, 7, 17],
  7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug7: [0, 4, 8, 10], '7sus4': [0, 5, 7, 10], '7sus': [0, 5, 7, 10],
  9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], '9sus4': [0, 5, 7, 10, 14], mmaj9: [0, 3, 7, 11, 14],
  11: [0, 5, 7, 10, 14, 17], m11: [0, 3, 7, 10, 14, 17], 13: [0, 4, 7, 10, 14, 21], maj13: [0, 4, 7, 11, 14, 21], m13: [0, 3, 7, 10, 14, 21],
  '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7#11': [0, 4, 7, 10, 18], '7b13': [0, 4, 7, 10, 20], '7b5': [0, 4, 6, 10], '7#5': [0, 4, 8, 10], '7alt': [0, 4, 8, 10, 15], '13b9': [0, 4, 7, 10, 13, 21], '9#11': [0, 4, 7, 10, 14, 18], 'maj7#11': [0, 4, 7, 11, 18], 'maj9#11': [0, 4, 7, 11, 14, 18],
};

export interface Chord { root: number; tones: number[]; bass?: number; name: string }

/** "Dm9", "G7/B", "F#maj7". Returns a message instead when it cannot be read. */
export function parseChord(s: string): Chord | string {
  const m = /^([A-G][#b]?)([^/]*)(?:\/(.+))?$/.exec(s);
  if (!m) return `"${s}" is not a chord symbol: start with a root such as D, F# or Bb`;
  const q = m[2].replace(/^M(?=\d|aj|$)/, 'maj').replace(/^mM/, 'mmaj').replace(/^maj$/, ''), tones = CHORDS[q];
  if (!tones) return `chord "${s}": unknown quality "${m[2]}". Known: ${Object.keys(CHORDS).filter(Boolean).join(' ')}`;
  const bass = m[3] === undefined ? undefined : pitchClass(m[3]);
  if (m[3] !== undefined && bass === undefined) return `chord "${s}": the bass after / must be a note name without octave, such as G/B`;
  return { root: pitchClass(m[1])!, tones, bass, name: s };
}

export type Voicing = 'close' | 'open' | 'rootless' | 'shell' | 'triad' | 'power';

/**
 * Spreads a chord over the keyboard inside [lo, hi], choosing the inversion that moves least from the chord before, the way a good
 * accompanist's hands do.
 */
export function voice(c: Chord, how: Voicing, lo: number, hi: number, prev?: number[]): number[] {
  let t = c.tones.map((x) => x % 12);
  if (how === 'triad') t = t.slice(0, 3);
  if (how === 'power') t = [0, 7];
  if (how === 'shell') t = t.length > 3 ? [t[1], t[3]] : [t[0], t[1]];
  if (how === 'rootless' && t.length > 3) { t = t.slice(1); if (t.length > 4) t = t.filter((x) => x !== 7 && x !== 6 && x !== 8).slice(0, 4); }
  if ((how === 'close' || how === 'open') && t.length > 5) t = t.filter((x) => x !== 7);
  const pcs = [...new Set(t.map((x) => (x + c.root) % 12))].sort((a, b) => a - b);
  const mid = prev?.length ? prev.reduce((a, b) => a + b, 0) / prev.length : (lo + hi) / 2;
  let best: number[] = [], bestCost = Infinity;
  for (let inv = 0; inv < pcs.length; inv++) {
    for (let base = lo - 12; base <= hi; base++) {
      if (((base % 12) + 12) % 12 !== pcs[inv]) continue;
      const v = [base];
      for (let k = 1; k < pcs.length; k++) { let n = v[k - 1] + 1; while (n % 12 !== pcs[(inv + k) % pcs.length]) n++; v.push(n); }
      if (how === 'power') { if (v[0] % 12 !== c.root % 12) continue; v.push(v[0] + 12); }
      if (how === 'open' && v.length >= 4) { v[v.length - 2] -= 12; v.sort((a, b) => a - b); } // drop 2: the second voice from the top goes down an octave
      if (how === 'open' && v.length === 3) { v[1] += 12; v.sort((a, b) => a - b); }
      if (v[0] < lo || v[v.length - 1] > hi) continue;
      let cost = Math.abs(v.reduce((a, b) => a + b, 0) / v.length - mid) * 0.6 + Math.abs((lo + hi) / 2 - v.reduce((a, b) => a + b, 0) / v.length) * 0.15;
      if (prev?.length) for (const n of v) cost += Math.min(...prev.map((p) => Math.abs(p - n))) * 0.8;
      // semitones at the bottom of a voicing are mud, at the top they are a pinch
      for (let k = 1; k < v.length; k++) if (v[k] - v[k - 1] === 1) cost += v[k] < 55 ? 6 : 1.5;
      // a sharp ninth only sings high above the major third, never squeezed in below it
      if (c.tones.includes(15) && v.some((n) => (n + 120 - c.root) % 12 === 3 && v.includes(n + 1))) cost += 40;
      if (cost < bestCost) { bestCost = cost; best = v; }
    }
  }
  if (!best.length) best = pcs.map((p) => { let n = lo; while (n % 12 !== p) n++; return n; }).sort((a, b) => a - b);
  if (c.bass !== undefined && how !== 'rootless' && how !== 'shell') { let b = best[0] - 1; while (((b % 12) + 12) % 12 !== c.bass) b--; if (b >= lo - 12) best = [b, ...best]; }
  return best;
}

const SCALES: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10], harmonicMinor: [0, 2, 3, 5, 7, 8, 11], melodicMinor: [0, 2, 3, 5, 7, 9, 11], phrygianDominant: [0, 1, 4, 5, 7, 8, 10], doubleHarmonic: [0, 1, 4, 5, 7, 8, 11],
  pentatonic: [0, 2, 4, 7, 9], minorPentatonic: [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10], wholeTone: [0, 2, 4, 6, 8, 10], hirajoshi: [0, 2, 3, 7, 8], insen: [0, 1, 5, 7, 10], octatonic: [0, 1, 3, 4, 6, 7, 9, 10], chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};
export const SCALE_NAMES = Object.keys(SCALES);

/** "D minor" -> { tonic: 2, steps }. Undefined when unknown. */
export function parseKey(s: string): { tonic: number; steps: number[]; name: string } | undefined {
  const m = /^([A-G][#b]?)\s+([A-Za-z]+)$/.exec(s.trim());
  return m && SCALES[m[2]] ? { tonic: pitchClass(m[1])!, steps: SCALES[m[2]], name: s.trim() } : undefined;
}
export const inKey = (midi: number, key: { tonic: number; steps: number[] }): boolean => key.steps.includes((((Math.round(midi) - key.tonic) % 12) + 12) % 12);

const MAJOR = SCALES.major;
/** One scale degree above a tonic: "5", "b7", "#4", "1'" (octave up), "6," (octave down). */
export function degree(tonic: number, s: string): number | undefined {
  const m = /^([#b]?)([1-7])('*)(,*)$/.exec(s);
  return m ? tonic + MAJOR[Number(m[2]) - 1] + (m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0) + 12 * (m[3].length - m[4].length) : undefined;
}

/** The closest entry of a list, for "did you mean". */
export function closest(word: string, list: string[]): string {
  const dist = (a: string, b: string): number => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const w = word.toLowerCase();
  return list.map((x) => [x, dist(w, x.toLowerCase()) - (x.toLowerCase().includes(w) || w.includes(x.toLowerCase()) ? 3 : 0)] as const).sort((a, b) => a[1] - b[1])[0]?.[0] ?? '';
}
