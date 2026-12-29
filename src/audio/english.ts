// Catsune Myew takes an evening class in English: the sounds, the words she knows, and how one gets from each sound to the next.
//
// Japanese is a string of beads, one consonant and one vowel at a time, and singer.ts moves her mouth from bead to bead. English is not: "last bell"
// has four consonants in a row, "home" is two vowels, and in "house smells" nobody can say where the one word stops. So here a phrase becomes a
// chain of sounds with a beginning and an end each, and then every part of the mouth (tongue, lips, nose, teeth, voice) walks along that chain at its
// own pace. The throat stays the one in singer.ts: same cat, same harmonics, same ruler for the pitch, and vowels still land on the beat.
//
// She reads syllables as they are written, `en:race en:you en:home` (english() puts the en: in front), one per note, and `-` for one more note on
// the same vowel. What a syllable sounds like stands in SAYS below. A new word is one new line there.
//   vowels      ii see   i sit   e bed   a cat   u sun   o box   aw dog   oo good   uu two   er first   x (the a in "a cat")   oh (before r: more)
//               ey race   ay by   oy toy   ow home   au down
//   consonants  p t k b d g ch j   s z sh f v th (three) dh (the)   m n ng   l r w y h
import type { SungNote } from './singer.ts';

type F = [f1: number, f2: number, f3: number];

/**
 * F1 F2 F3 in Hz. They began as the textbook averages for American women and were then moved, a few per cent at a time, to where a speech recogniser
 * told the words of this song apart best, sung at the pitches they are sung at. Around 400 Hz and above her harmonics lie so far apart that a formant
 * is only heard where one of them meets it, which is why some of these stand a little beside the book.
 */
const VOWELS: Record<string, F> = {
  ii: [325, 2840, 3420], i: [520, 2270, 3080], e: [735, 1910, 3030], a: [880, 1930, 2980], u: [815, 1540, 3000], o: [965, 1320, 2930], aw: [790, 1130, 2920], oo: [540, 1420, 2950], uu: [375, 1430, 2890], er: [560, 1590, 1900],
  x: [620, 1560, 2950], oh: [560, 920, 2800],
  nya: [940, 1620, 3000], // her own, from the other dictionary
};
const GLIDES: Record<string, [from: F, to: F]> = {
  ey: [[570, 2420, 3050], [400, 2780, 3300]], ay: [[845, 1460, 2930], [560, 2280, 3050]], oy: [[600, 845, 2800], [470, 2300, 3050]], ow: [[600, 1350, 2920], [440, 960, 2800]], au: [[935, 1650, 2950], [605, 1100, 2900]],
};

type Kind = 'stop' | 'fric' | 'affric' | 'nasal' | 'near' | 'breath';
interface Sound { kind: Kind; len: number; at: F; voice: number; hiss?: [hz: number, q: number, level: number] } // at: F2 0 = wherever the vowel next to it has it
const SOUNDS: Record<string, Sound> = {
  p: { kind: 'stop', len: 0.105, at: [310, 1050, 2500], voice: 0, hiss: [1400, 0.6, 0.62] }, t: { kind: 'stop', len: 0.11, at: [320, 1960, 2880], voice: 0, hiss: [5240, 1.1, 0.73] }, k: { kind: 'stop', len: 0.1, at: [310, 0, 2780], voice: 0, hiss: [0, 1.8, 0.95] },
  b: { kind: 'stop', len: 0.056, at: [300, 1050, 2500], voice: 0.08, hiss: [1100, 0.6, 0.7] }, d: { kind: 'stop', len: 0.052, at: [300, 1710, 2950], voice: 0.083, hiss: [4470, 1, 0.56] }, g: { kind: 'stop', len: 0.058, at: [300, 0, 2610], voice: 0.056, hiss: [0, 1.8, 1.2] },
  dx: { kind: 'stop', len: 0.028, at: [340, 1640, 2750], voice: 0.38 }, // the t in "what a day" is hardly there
  ch: { kind: 'affric', len: 0.097, at: [330, 2020, 2950], voice: 0, hiss: [3500, 1.3, 0.62] }, j: { kind: 'affric', len: 0.08, at: [320, 2100, 3030], voice: 0.18, hiss: [3400, 1.4, 0.32] },
  s: { kind: 'fric', len: 0.1, at: [330, 1850, 2950], voice: 0, hiss: [6600, 1, 0.7] }, z: { kind: 'fric', len: 0.07, at: [310, 1850, 2950], voice: 0.26, hiss: [5890, 1, 0.32] },
  sh: { kind: 'fric', len: 0.1, at: [330, 2000, 2630], voice: 0, hiss: [3000, 1.1, 0.62] },
  f: { kind: 'fric', len: 0.082, at: [330, 1100, 2500], voice: 0, hiss: [3200, 0.4, 0.13] }, v: { kind: 'fric', len: 0.056, at: [310, 1320, 2530], voice: 0.46, hiss: [3000, 0.4, 0.05] },
  th: { kind: 'fric', len: 0.085, at: [330, 1450, 2750], voice: 0, hiss: [4470, 0.4, 0.2] }, dh: { kind: 'fric', len: 0.044, at: [310, 1450, 2470], voice: 0.5, hiss: [3200, 0.4, 0.05] },
  m: { kind: 'nasal', len: 0.1, at: [300, 1050, 2450], voice: 0.66 }, n: { kind: 'nasal', len: 0.075, at: [300, 1750, 2870], voice: 0.49 }, ng: { kind: 'nasal', len: 0.097, at: [300, 0, 2600], voice: 0.65 },
  l: { kind: 'near', len: 0.062, at: [360, 1200, 2950], voice: 0.56 }, r: { kind: 'near', len: 0.081, at: [400, 1250, 1630], voice: 0.72 }, w: { kind: 'near', len: 0.064, at: [340, 720, 2370], voice: 0.56 }, y: { kind: 'near', len: 0.067, at: [320, 3220, 3400], voice: 0.68 },
  ll: { kind: 'near', len: 0.075, at: [500, 920, 3210], voice: 0.72 }, rr: { kind: 'near', len: 0.073, at: [500, 1450, 1690], voice: 0.78 }, // the dark l of "bell" and the r of "more", which come after the vowel
  h: { kind: 'breath', len: 0.059, at: [0, 0, 0], voice: 0 },
};
const isVowel = (s: string): boolean => s in VOWELS || s in GLIDES;

/**
 * Everything she can say, syllable by syllable. "minute" is min + ute, "everybody" eve + ry + bo + dy: write what looks like English and say here what it is.
 * Where a word is not as in the book (no r in "there's", a t inside "patch"), the speech recogniser understood it better so when it is sung.
 */
const SAYS: Record<string, string> = Object.fromEntries(`
  nya: n y nya; mew: m y uu; a: x; i: ay; an: x n; and: x n; the: dh x; of: x v; to: t uu; it: i t; is: i z; in: i n; at: a t; so: s ow; no: n ow; go: g ow; my: m ay; me: m ii; we: w ii; he: h ii; you: y uu; be: b ii; by: b ay; or: oh r; on: o n; up: u p; out: au t; off: aw f
  last: l a s t; bell: b e l; rings: r i ng z; lets: l e t s; clock: k l o k; says: s e z; said: s e d; that: dh a t; one: w u n; two: t uu; three: th r ii; six: s i k s; ten: t e n; min: m i n; ute: i t; more: m oh r; fore: f oh r; for: f oh r; first: f er s t; teach: t ii ch; er: er; course: k oh r s
  tails: t ey l z; tail: t ey l; down: d au n; hill: h i l; slip: s l i p; pers: er z; still: s t i l; eve: e v; ry: r ii; house: h au s; smells: s m e l z; fish: f i sh; made: m ey d; wish: w i sh
  home: h ow m; work: w er k; works: w er k s; pa: p ey; ges: j i z; long: l aw ng; but: b u t; know: n ow; dog: d aw g; spell: s p e l; ing: ii ng; sums: s u m z; tea: t ii; good: g oo d; sun: s u n; gets: g e t s; low: l ow; shad: sh a d; ows: ow z; grow: g r ow; mine: m ay n; feet: f ii t; tall: t aw l; all: aw l; cat: k a t; head: h e d; lunch: l u n ch
  red: r e d; lights: l ay t s; gate: g ey t; comes: k u m z; come: k u m; here: h i r; hear: h i r; stand: s t a n d; ding: d i ng; dong: d aw ng; bo: b o; dy: d ii; move: m uu v; breathe: b r ii dh; nose: n ow z; row: r ow; read: r e d; y: ii
  race: r ey s; theres: dh e z; there: dh e r; patch: p a t ch; saved: s ey v d; num: n u m; ber: b er; box: b o k s; keep: k ii p; cup: k u p; crown: k r au n; let: l e t; lie: l ay; cant: k a n t; catch: k a ch
  lis: l i s; en: x n; can: k a n; could: k oo d; walk: w aw k; sky: s k ay; gold: g ow l d; hold: h ow l d; side: s ay d; way: w ey; round: r au n d; inch: i n ch; room: r uu m; ly: l ii; shuts: sh u t s; own: ow n; door: d oh r; tuck: t u k; your: y oh r; wait: w ey t; whys: w ay z; spot: s p o t; run: r u n; ins: i n z
  hid: h i d; den: d x n; mes: m e s; sage: s i j; feed: f ii d; us: u s
`.split(/[;\n]/).filter((x) => x.trim()).map((x) => x.split(':').map((y) => y.trim())));

export interface Spoken { on: string[]; v: string; off: string[]; /** 0..1: how much of the voice such a small word gets. */ weight: number }
const known = new Map<string, Spoken | null>();
/** Reads one written syllable, without the en:. Null when she has not learned it. */
export function spoken(word: string): Spoken | null {
  let s = known.get(word);
  if (s !== undefined) return s;
  const list = SAYS[word]?.split(' '), k = list?.findIndex(isVowel) ?? -1;
  s = list && k >= 0 && list.every((x) => isVowel(x) || x in SOUNDS) ? { on: list.slice(0, k), v: list[k], off: list.slice(k + 1).map((x) => (x === 'l' ? 'll' : x === 'r' ? 'rr' : x)), weight: list[k] === 'x' ? 0.86 : 1 } : null;
  known.set(word, s);
  return s;
}
/** A line of written syllables for the `words` of a song: 'race you home | .' becomes 'en:race en:you en:home | .' */
export const english = (words: string): string => words.replace(/[^\s|]+/g, (w) => (w === '-' || w === '.' ? w : `en:${w}`));
/** Which of the five Japanese mouth shapes comes closest, for whoever moves her lips. */
const SHAPE: Record<string, string> = { ii: 'i', i: 'i', e: 'e', a: 'a', u: 'a', o: 'a', aw: 'o', oo: 'u', uu: 'u', er: 'u', x: 'e', oh: 'o', nya: 'a', ey: 'e', ay: 'a', oy: 'o', ow: 'o', au: 'a' };
/** The vowels of a line as letters, one per note. */
export const shapes = (words: string): string => words.split(/[\s|]+/).filter((w) => w && w !== '.').map((w) => SHAPE[spoken(w)?.v ?? 'x']).join('');

// ------------------------------------------------------------------------------------------------- the score of the mouth

type LaneName = 'f1' | 'f2' | 'f3' | 'level' | 'open' | 'nose' | 'air' | 'hiss' | 'hz' | 'q';
interface Lane { add(t: number, v: number): void }
/** One sound with its place in time. `room` is how long the vowel before it lasts, for the vowel itself its own length. */
interface Seg { id: string; a: number; b: number; note: number; onset: boolean; loud: number }

/** Writes a phrase into the lanes of the singer. Returns when it starts and ends. `rest`: seconds of silence before it, to breathe in. */
export function pronounce(line: SungNote[], rest: number, lanes: Record<LaneName, Lane>, pitch: Lane, wobble: Lane): { from: number; to: number } {
  const say = line.map((n) => { const s = spoken((n.word ?? '-').replace('en:', '')); return s ? { ...s, on: [...s.on], off: [...s.off], more: false, stays: false } : { on: [], v: 'x', off: [] as string[], weight: 1, more: true, stays: false }; });
  // one syllable over several notes: what comes after the vowel waits for the last of them, and a gliding vowel does not glide before that
  for (let i = 1; i < say.length; i++) if (say[i].more) { const b = say[i - 1]; Object.assign(say[i], { v: b.v, off: b.off, weight: b.weight }); b.off = []; b.stays = true; }
  const segs: Seg[] = [], ties: boolean[] = [], ends: number[] = [];
  const sum = (list: string[]): number => list.reduce((s, x) => s + SOUNDS[x].len, 0);

  // ---- who sounds when
  const first = say[0], T0 = line[0].t, on0 = sum(first.on);
  let a0 = T0 - on0;
  { let t = a0; for (const id of first.on) { segs.push({ id, a: t, b: t + SOUNDS[id].len, note: 0, onset: true, loud: 0.3 + 0.7 * line[0].vel }); t += SOUNDS[id].len; } }
  line.forEach((n, i) => {
    const next = line[i + 1], T = n.t, s = say[i], loud = (0.3 + 0.7 * n.vel) * s.weight, gap = next ? next.t - (T + n.dur) : 9, tied = gap < 0.035;
    ties.push(tied);
    let off = s.off, on = next ? say[i + 1].on : [];
    if (tied) {
      if (off.at(-1) === on[0] && on.length) off = off.slice(0, -1); // "keep pace" has one p, a long one
      const l = off.length;
      if (l > 1 && on.length && /^[td]$/.test(off[l - 1]) && !/^[lr]+$/.test(off[l - 2])) off = off.slice(0, -1); // nobody says the t in "last bell"
      else if (l === 1 && off[0] === 't' && !on.length && !say[i + 1].more) off = ['dx'];
      const span = next.t - T, want = sum(off) + sum(on), most = span * (span < 0.25 ? 0.54 : span < 0.45 ? 0.5 : 0.42), k = Math.min(1, most / want);
      // where there is time, the sounds one can hum are hummed: homemm, bellll
      const hum = span > 0.45 ? Math.min(0.13, (most - want * k) * 0.5) : span > 0.3 ? 0.02 : 0, able = off.filter((x) => /^(nasal|near)$/.test(SOUNDS[x].kind)).length;
      let t = next.t - want * k - (able ? hum : 0);
      segs.push({ id: s.v, a: T, b: t, note: i, onset: false, loud });
      for (const [list, onset] of [[off, false], [on, true]] as const) for (const id of list) { const d = SOUNDS[id].len * k + (!onset && /^(nasal|near)$/.test(SOUNDS[id].kind) ? hum / able : 0); segs.push({ id, a: t, b: t + d, note: onset ? i + 1 : i, onset, loud }); t += d; }
      ends.push(next.t);
    } else {
      const before = next ? sum(on) : 0, k1 = next ? Math.min(1, ((next.t - T) * 0.45) / Math.max(1e-6, before)) : 1, end = Math.max(T + 0.05, Math.min(T + n.dur, next ? next.t - before * k1 - 0.02 : 1e9));
      // what has a voice ends with the note, what only hisses or clicks may ring on after it
      const own = (id: string): number => SOUNDS[id].len * (/^(nasal|near)$/.test(SOUNDS[id].kind) ? (end - T > 0.5 ? 2 : end - T > 0.3 ? 1.4 : 1) : 1), inside = (id: string): number => own(id) * (SOUNDS[id].voice > 0.3 ? 1 : 0.4);
      const k = Math.min(1, ((end - T) * 0.5) / Math.max(1e-6, off.reduce((x, id) => x + inside(id), 0)));
      let t = end - off.reduce((x, id) => x + inside(id), 0) * k;
      segs.push({ id: s.v, a: T, b: t, note: i, onset: false, loud });
      for (const id of off) { segs.push({ id, a: t, b: t + own(id) * k, note: i, onset: false, loud }); t += own(id) * k; }
      const room = next ? next.t - before * k1 : t + 0.09;
      segs.push({ id: '', a: t, b: Math.max(t + 0.002, room), note: i, onset: false, loud: 0 });
      ends.push(end);
      if (next) { let u = room; for (const id of on) { const d = SOUNDS[id].len * k1; segs.push({ id, a: Math.max(u, t), b: Math.max(u + d, t + 0.004), note: i + 1, onset: true, loud }); u += d; } }
    }
  });

  // ---- a breath
  const room0 = Math.min(0.24, rest * 0.4, a0 - 0.05), inhale = room0 > 0.12 && first.on.length ? room0 : 0, from = Math.max(0, a0 - 0.05 - inhale);
  a0 = Math.max(a0, from + 0.004);
  const M: Record<LaneName, number> = { f1: 600, f2: 1600, f3: 2850, level: 0, open: 0.6, nose: 0, air: 0, hiss: 0, hz: 4000, q: 1 };
  /** Leave the present value at t0 and be at the new one at t1. Every lane keeps its own time. */
  const go = (lane: LaneName, t0: number, t1: number, v: number): void => { if (v === M[lane]) return; lanes[lane].add(t0, M[lane]); lanes[lane].add(t1, v); M[lane] = v; };
  for (const k of Object.keys(M) as LaneName[]) lanes[k].add(from, M[k]);
  if (inhale) { go('air', from + 0.01, from + inhale * 0.65, 0.085); go('air', from + inhale * 0.65, from + inhale, 0); }

  // ---- where the tongue is during each sound
  const vowelAt = (i: number, side: 'head' | 'tail'): F | undefined => { const { id, note } = segs[i] ?? { id: '' }; return VOWELS[id] ?? (GLIDES[id] && (side === 'head' || say[note!].stays ? GLIDES[id][0] : GLIDES[id][1])); };
  const nextVowel = (i: number): F | undefined => { for (let j = i + 1; j < segs.length && segs[j].id; j++) { const v = vowelAt(j, 'head'); if (v) return v; } return undefined; };
  const lastVowel = (i: number): F | undefined => { for (let j = i - 1; j >= 0 && segs[j].id; j--) { const v = vowelAt(j, 'tail'); if (v) return v; } return undefined; };
  const mix = (a: F, b: F, x: number): F => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];
  const tongue = (i: number): F => {
    const { id, onset } = segs[i], S = SOUNDS[id], v = (onset ? nextVowel(i) ?? lastVowel(i) : lastVowel(i) ?? nextVowel(i)) ?? VOWELS.x;
    if (S.kind === 'breath') return v;
    const at: F = [S.at[0], S.at[1] || Math.max(1000, Math.min(2700, v[1] * 1.12)), S.at[2]];
    // the mouth is already on its way to the vowel: less so for sounds that are made of tongue, more for those made of lips
    return S.kind === 'near' ? mix(at, v, 0.08) : [at[0], at[1] + (v[1] - at[1]) * (S.at[1] > 1300 ? 0.1 : 0.3), at[2] + (v[2] - at[2]) * 0.3];
  };
  const move = (t0: number, t1: number, f: F): void => { go('f1', t0, t1, f[0]); go('f2', t0, t1, f[1]); go('f3', t0, t1, f[2]); };

  // ---- the walk
  // How long things take, in seconds, found by measuring like the vowels. The tip of the tongue travels longer than the lips; the nose closes at once
  // after an m, or the vowel sounds like a cold; and p t k spend most of their length on the puff, which is what tells "two" from "do".
  const WAY_TONGUE = 0.066, WAY_LIPS = 0.041, TO_NASAL = 0.07, TO_REST = 0.04, FADE = 0.13, SINK = 0.065, POP = 0.022, PUFF_SHARE = 0.62;
  segs.forEach((s, i) => {
    const { a, b, loud } = s, d = b - a, before = segs[i - 1], after = segs[i + 1], S = SOUNDS[s.id];
    if (!s.id) { // silence
      const out = Math.min(FADE, (before.b - before.a) * 0.4), soft = before.id in SOUNDS && SOUNDS[before.id].voice < 0.3;
      if (!soft) go('level', a - out, a + 0.02, 0); else go('level', a - 0.006, a + 0.004, 0);
      go('hiss', a - 0.02, a + 0.02, 0); go('air', a, a + 0.03, 0); go('nose', a + 0.02, a + 0.03, 0);
      return;
    }
    if (!S) { // a vowel
      const glide = GLIDES[s.id], goal = glide ? glide[0] : VOWELS[s.id], stays = say[s.note].stays, slow = before && (SOUNDS[before.id]?.kind === 'near' || SOUNDS[before.id]?.at[1] > 1300) ? WAY_TONGUE : WAY_LIPS, way = Math.min(slow, d * 0.45), joined = !before?.id || before.id in SOUNDS ? 0 : 0.025, now = loud * (d > 0.5 ? 0.88 : 0.96);
      move(a - 0.006 - joined, a + way, goal);
      go('level', a - 0.005, a + 0.012, loud); go('open', a - 0.006, a + 0.01, 1); go('nose', a - 0.004, a + (before && SOUNDS[before.id]?.kind === 'nasal' ? 0.006 : 0.03), 0); go('hiss', a - (SOUNDS[before?.id]?.kind === 'stop' ? 0.001 : 0.012), a + 0.005, 0); go('air', a, a + 0.02, 0.02);
      if (glide && !stays) { const len = Math.min(0.24, Math.max(d * 0.5, 0.05)), late = Math.max(a + way + 0.004, b - len); move(late, Math.max(late + 0.02, b - 0.012), glide[1]); }
      // before m, n and ng the vowel is halfway up the nose already
      if (after && SOUNDS[after.id]?.kind === 'nasal') { const w = Math.min(SINK, d * 0.45); go('nose', b - w * 1.3, b - w * 0.2, 0.6); go('open', b - w, b + 0.02, 0.3); go('level', b - w, b + 0.01, loud * 0.85); }
      if (d > 0.25) go('level', a + d * 0.35, b - 0.03, now);
      return;
    }
    const f = tongue(i), dark = s.id === 'll' || s.id === 'rr', into = dark ? Math.min(0.09, d * 1.1) : S.kind === 'near' ? 0.05 : S.kind === 'nasal' ? TO_NASAL : TO_REST, from0 = before?.id && !(before.id in SOUNDS) ? Math.min(into, (before.b - before.a) * 0.4) : 0.004;
    move(a - from0, a + Math.min(0.02, d * 0.4), f);
    const [hz, q, puff0] = S.hiss ?? [0, 0, 0], puff = puff0 * (0.55 + 0.45 * loud), wet = hz ? hz : Math.max(1700, Math.min(3400, f[1] * 1.15)), rounded = after?.id === 'r' && s.onset; // tree is nearly "chree"
    const teeth = (t: number): void => { if (S.hiss) { go('hz', t - 0.004, t + 0.002, rounded && wet > 3000 ? wet * 0.62 : wet); go('q', t - 0.004, t + 0.002, q); } };
    switch (S.kind) {
      case 'stop': {
        const soundless = after && after.id && (SOUNDS[after.id]?.kind === 'stop' || SOUNDS[after.id]?.kind === 'affric' || SOUNDS[after.id]?.kind === 'nasal'), afterS = before?.id === 's' && s.onset;
        const puffy = S.voice === 0 && !afterS && after?.id && !(after.id in SOUNDS && SOUNDS[after.id].kind === 'fric'), pop = S.voice ? Math.min(POP, d * 0.35) : puffy ? d * (s.onset ? PUFF_SHARE : 0.36) : Math.min(0.016, d * 0.3), r = b - pop;
        go('air', a, a + 0.01, 0); go('hiss', a - 0.004, a + 0.008, 0); go('nose', a - 0.004, a + 0.01, 0);
        go('level', a - 0.006, a + 0.007, before?.id ? loud * S.voice : 0); // after a silence even b d g start without a voice
        go('open', a - 0.004, a + 0.006, S.voice ? 0.05 : 0.4);
        if (soundless || !S.hiss) break;
        teeth(r - 0.005); go('hiss', r, r + 0.002, puff * (after?.id ? 1 : 0.7));
        if (!after?.id) { go('hiss', r + 0.006, r + 0.03, 0); go('air', r, r + 0.005, 0.07); go('air', r + 0.02, r + 0.06, 0); break; } // the last sound before a pause: let go of it, softly
        go('hiss', r + Math.min(0.01, pop * 0.5), S.voice ? b + 0.004 : b, SOUNDS[after.id]?.kind === 'fric' ? puff : puff * (wet > 4000 && !S.voice ? 0.49 : 0.15));
        if (puffy) { go('air', r + 0.002, r + 0.008, 0.42); const v = nextVowel(i); if (v && !(after.id in SOUNDS)) move(r, b + 0.03, mix(f, v, 0.55)); }
        break;
      }
      case 'affric': {
        const r = a + d * 0.42;
        go('hiss', a - 0.004, a + 0.008, 0); go('air', a, a + 0.01, 0); go('nose', a - 0.004, a + 0.01, 0); go('level', a - 0.006, a + 0.007, loud * S.voice); go('open', a - 0.004, a + 0.006, S.voice ? 0.06 : 0.4);
        teeth(r - 0.005); go('hiss', r, r + 0.003, puff); if (!after?.id) go('hiss', b - 0.02, b + 0.006, 0);
        break;
      }
      case 'fric':
        teeth(a); go('level', a - 0.008, a + 0.01, loud * (after?.id ? S.voice : S.voice * 0.7)); go('open', a - 0.006, a + 0.01, S.voice > 0.4 ? 0.45 : 0.3); go('nose', a - 0.004, a + 0.01, 0); go('air', a, a + 0.01, 0);
        go('hiss', a - 0.006, a + Math.min(0.02, d * 0.4), puff);
        break;
      case 'nasal':
        go('level', a - 0.01, a + 0.012, loud * (s.onset ? S.voice : S.voice + 0.08)); go('open', a - 0.01, a + 0.008, 0.077); go('nose', a - 0.01, a + 0.006, 1); go('hiss', a - 0.006, a + 0.01, 0); go('air', a, a + 0.01, 0);
        break;
      case 'near': {
        const blown = before?.id && SOUNDS[before.id]?.kind === 'stop' && SOUNDS[before.id].voice === 0 && s.onset && before.onset; // cr, cl, tr: the puff of the stop is still going when the r begins
        go('level', a - 0.008, a + (blown ? Math.min(0.03, d * 0.6) : 0.014), loud * S.voice); go('open', a - 0.008, a + 0.014, s.id === 'w' ? 0.6 : 0.9); go('nose', a - 0.004, a + 0.014, 0); go('hiss', a - 0.004, a + 0.012, 0); go('air', a, a + (blown ? Math.min(0.04, d) : 0.014), 0.01);
        break;
      }
      case 'breath': // the mouth is already shaped like the vowel, only the voice is missing
        go('level', a - 0.01, a + 0.02, before?.id && before.id in SOUNDS === false ? loud * 0.3 : 0); go('open', a - 0.006, a + 0.01, 1); go('nose', a - 0.004, a + 0.01, 0); go('hiss', a - 0.006, a + 0.01, 0); go('air', a - 0.006, a + 0.014, 0.42);
    }
  });

  // ---- the pitch: the same ruler and the same pencil as in the morning
  line.forEach((n, i) => {
    const s = say[i], T = n.t, m = n.midi, prev = line[i - 1], own = i ? T - prev.t : 1, end = ends[i], room = Math.max(0.03, end - T), joined = i > 0 && ties[i - 1], has = (x: string): boolean => n.tech.includes(x);
    const slide = n.from !== undefined || n.slur ? Math.min(0.13, room * 0.55) : Math.min(0.036, room * 0.3), near = s.on.at(-1), kick = near && SOUNDS[near].voice > 0 && SOUNDS[near].hiss ? 0.4 : 0, cat = s.v === 'nya' && room > 0.1, mew = s.on[0] === 'm' && s.on[1] === 'y';
    if (!joined) pitch.add(Math.max(from, T - Math.min(0.09, sum(s.on)) - 0.02), m - (has('scoop') ? 3 : cat ? 2.4 : 0.9));
    else pitch.add(T - Math.min(0.046, own * 0.22), prev.midi);
    if (kick && joined) pitch.add(T - 0.004, Math.min(m, prev.midi) - kick);
    if (cat) { pitch.add(T + Math.min(0.06, room * 0.3), m + 0.55); pitch.add(T + Math.min(0.13, room * 0.6), m); } else pitch.add(T + (has('scoop') ? 0.12 : slide), m);
    if (mew) { pitch.add(T + room * 0.35, m + 0.5); pitch.add(T + room * 0.75, m); if (!ties[i]) pitch.add(end, m - 1.6); }
    else if (has('fall')) { pitch.add(end - Math.min(0.24, room * 0.6), m); pitch.add(end + 0.02, m - 8); }
    else if (has('doit')) { pitch.add(end - Math.min(0.2, room * 0.6), m); pitch.add(end + 0.02, m + 5); }
    else if (!ties[i]) pitch.add(end, m);
    const wide = has('vib'), wait = wide ? 0.12 : 0.24;
    if (room > wait + 0.12) { wobble.add(T + wait, 0); wobble.add(T + wait + 0.18, wide ? 0.55 : 0.36); wobble.add(end - 0.02, wide ? 0.6 : 0.4); wobble.add(end + 0.02, 0); } else wobble.add(T, 0);
  });
  return { from, to: segs[segs.length - 1].b };
}
