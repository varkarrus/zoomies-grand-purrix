// The arranger's desk: how a Backside plays its front's song.
//
// A Backside without a song of its own gets `afterDark` (sequencer.ts): slower, a minor third lower, lights out. With a file songs/ID-b.ts it
// gets an arrangement. The band can be sent home, swapped, woken up again; the form can be put in another order; the tune can climb, stand on
// its head or go backwards; and new tracks are written on top in the ordinary song language, bar by bar along with the front's sections.
//
//     import { arrange } from '../arrange.ts';
//     import day from './harbor.ts';
//
//     export default arrange(day, 'harbor-b', "The Tide Is Out to Lunch", {
//       tempo: 0.85, down: 3,                                       // of the front's speed; semitones lower
//       band: {                                                     // the front's tracks by name
//         tune: { inst: 'accordion', vol: 1 },                      // options that change; or just an instrument: tune: 'accordion'
//         fiddle: null,                                             // gone home
//         brass: { inhale: true },                                  // breathes in instead of out
//       },
//       form: 'A B A C',                                            // another order: sections of the front's loop, each as it was first heard
//       over: {                                                     // new tracks, in the front's key and at the front's speed: all of it gets late together
//         tracks: { horn: { inst: 'tuba', vol: 0.8, stem: 'lead' }, plates: { kit: 'toy', vol: 0.6 } },
//         sections: { A: { horn: 'Bb1:1 | . | Bb1:1 | .' }, C: { plates: { tamb: 'x..x x.x.' } } },   // track: pattern; a section left out is silent
//       },
//       change: (s) => { climb(s, { B: 12 }); only(s, 'flute', 'C'); },                              // anything else, on the finished score
//     });
//
// `node src/audio/check.ts ID-b` reads it like any song. It costs what the front's song costs, less for everybody who has gone home.
import type { InstrumentName } from './synth.ts';
import { pitchClass } from './theory.ts';
import { afterDark, song, type CompiledTrack, type Late, type NotePart, type DrumPart, type Part, type Score, type SongDef, type TrackSpec } from './sequencer.ts';

export interface Arrangement extends Omit<Late, 'title'> {
  band?: Record<string, InstrumentName | Partial<TrackSpec> | null>;
  form?: string;
  over?: { tracks: Record<string, TrackSpec>; sections: Record<string, Record<string, Part | null>> };
  change?(s: Score): void;
  /** Which version of a song with several is heard first; the front's order otherwise. */
  versions?: string[];
  /** The whole record backwards, except for tracks that go `forwards`. */
  backwards?: boolean;
}

/** The sections of a score in the order in which they are played, intro and loop, with their times. */
export interface Stretch { name: string; from: number; to: number; intro: boolean; bars: Score['bars'] }
export function stretches(s: Score): Stretch[] {
  const out: Stretch[] = [], end = s.introSec + s.loopSec;
  for (const b of s.bars) if (b.section) out.push({ name: b.section, from: b.t, to: end, intro: b.t < s.introSec - 1e-6, bars: [b] }); else out.at(-1)!.bars.push(b);
  out.forEach((x, i) => { x.to = out[i + 1]?.from ?? end; });
  return out;
}

const EPS = 0.02, within = (t: number, x: Stretch): boolean => t >= x.from - EPS && t < x.to - EPS;
const pick = (s: Score, names?: string | string[]): CompiledTrack[] => { const n = typeof names === 'string' ? names.split(/\s+/) : names; for (const x of n ?? []) if (!s.tracks.some((t) => t.name === x)) throw new Error(`"${s.id}" has no track "${x}". It has: ${s.tracks.map((t) => t.name).join(' ')}`); return s.tracks.filter((t) => !n || n.includes(t.name)); };

/** Moves everything that has a pitch by so many semitones, section by section: { B: 12, C: 24 }. `tracks`: only these. */
export function climb(s: Score, by: Record<string, number>, tracks?: string | string[]): void {
  const parts = stretches(s); for (const t of pick(s, tracks)) t.notes = t.notes.map((n) => { const up = by[parts.find((x) => within(n.t, x))?.name ?? ''] ?? 0; return up ? { ...n, midi: n.midi + up, ...(n.from !== undefined && { from: n.from + up }) } : n; });
}

/** These tracks only play in these sections (their names, with spaces between them). */
export function only(s: Score, tracks: string | string[], sections: string): void {
  const on = stretches(s).filter((x) => sections.split(/\s+/).includes(x.name)), here = <T extends { t: number }>(l: T[]): T[] => l.filter((n) => on.some((x) => within(n.t, x))); for (const t of pick(s, tracks)) { t.notes = here(t.notes); t.hits = here(t.hits); }
}

/** These tracks come in with the `n`-th section of the loop (1 = from the start) and are silent before it, in the intro too. */
export function enter(s: Score, tracks: string | string[], n: number): void {
  const loop = stretches(s).filter((x) => !x.intro), at = loop[n - 1]?.from ?? Infinity; for (const t of pick(s, tracks)) { t.notes = t.notes.filter((x) => x.t >= at - EPS); t.hits = t.hits.filter((x) => x.t >= at - EPS); }
}

/** A second player for a track's notes: `beats` later (or earlier: an echo that comes first), `up` semitones, with its own instrument, volume, place. */
export function copy(s: Score, track: string, as: string, o: Partial<TrackSpec> & { beats?: number; up?: number }): void {
  const { beats = 0, up = 0, ...spec } = o, t = pick(s, track)[0], shift = (beats * 60) / s.bpm, start = s.introSec, wrap = (x: number, was: number): number => { const y = x + shift; return was >= start - EPS ? start + ((((y - start) % s.loopSec) + s.loopSec) % s.loopSec) : y; };
  const mine = <T extends { t: number }>(l: T[]): T[] => l.map((n) => ({ ...n, t: wrap(n.t, n.t) })).filter((n) => n.t >= 0).sort((a, b) => a.t - b.t);
  s.tracks.push({ ...t, name: as, spec: { ...t.spec, ...spec }, stem: spec.stem ?? t.stem, notes: mine(t.notes).map((n) => ({ ...n, midi: n.midi + up, ...(n.from !== undefined && { from: n.from + up }) })), hits: mine(t.hits), autos: t.autos });
}

/**
 * Stands the music on its head: what went up by a third goes down by a third, to the last semitone. Every track turns over inside its own range.
 * With `around`, the name of a note, tunes turn and stay in their key while the band goes on underneath as before: around the second degree of a
 * major key ('F#' in E major) or the fourth of a minor one. Without it the mirror stands between tonic and fifth: meant for everybody at once,
 * the chords turn over as well and a major key comes out as its own minor. Roots become fifths then, so give the bass something of its own.
 */
export function upsideDown(s: Score, tracks?: string | string[], around?: string): void {
  const at = around === undefined ? undefined : pitchClass(around), key = s.key; if (around !== undefined && at === undefined) throw new Error(`"${around}" is not the name of a note`);
  const home = at === undefined ? 2 * (key?.tonic ?? 0) + 7 : 2 * at; if (key && tracks === undefined && at === undefined) s.key = { ...key, steps: key.steps.map((x) => (19 - x) % 12).sort((x, y) => x - y), name: `${key.name}, on its head` };
  for (const t of pick(s, tracks)) {
    if (!t.notes.length) continue;
    const all = t.notes.map((n) => n.midi), sum = Math.round((Math.min(...all) + Math.max(...all) - home) / 12) * 12 + home;
    t.notes = t.notes.map((n) => ({ ...n, midi: sum - n.midi, ...(n.from !== undefined && { from: sum - n.from }) }));
  }
}

/** The loop in another order. Every section is taken as it was heard the first time. */
function reorder(s: Score, form: string): void {
  const parts = stretches(s), loop = parts.filter((x) => !x.intro), list = form.trim().split(/\s+/).map((n) => { const x = loop.find((p) => p.name === n); if (!x) throw new Error(`"${s.id}" has no section "${n}" in its loop. It has: ${[...new Set(loop.map((p) => p.name))].join(' ')}`); return x; });
  let now = s.introSec, no = 1; const bars = s.bars.filter((b) => b.t < s.introSec - 1e-6), out = s.tracks.map((t) => ({ notes: t.notes.filter((n) => n.t < s.introSec - EPS), hits: t.hits.filter((n) => n.t < s.introSec - EPS), autos: t.autos.filter((a) => a.t0 < s.introSec - 1e-6) }));
  for (const x of list) {
    const d = now - x.from; for (const b of x.bars) bars.push({ ...b, t: b.t + d, label: String(no++) });
    s.tracks.forEach((t, i) => { for (const n of t.notes) if (within(n.t, x)) out[i].notes.push({ ...n, t: n.t + d }); for (const h of t.hits) if (within(h.t, x)) out[i].hits.push({ ...h, t: h.t + d }); for (const a of t.autos) if (a.t0 >= x.from - 1e-6 && a.t0 < x.to - 1e-6) out[i].autos.push({ ...a, t0: a.t0 + d, t1: a.t1 + d }); });
    now += x.to - x.from;
  }
  s.tracks.forEach((t, i) => Object.assign(t, out[i])); s.bars = bars; s.loopSec = now - s.introSec;
}

/** New tracks along with the sections of a score. */
function written(s: Score, over: NonNullable<Arrangement['over']>): CompiledTrack[] {
  const parts = stretches(s), end = s.introSec + s.loopSec, once = new Map<string, Stretch>(), key = s.key?.name.replace(/,.*$/, '');
  for (const x of parts) if (!once.has(x.name)) once.set(x.name, x);
  for (const n of Object.keys(over.sections)) if (!once.has(n)) throw new Error(`"${s.id}" has no section "${n}". It has: ${[...once.keys()].join(' ')}`);
  const sections = Object.fromEntries([...once].map(([n, x]) => { const beats = x.bars[0].beats, long = ((x.to - x.from) / x.bars.length / beats); return [n, { bars: x.bars.length, meter: Number.isInteger(beats) ? `${beats}/4` : `${beats * 2}/8`, bpm: 60 / long, play: (over.sections[n] ?? {}) as Record<string, NotePart | DrumPart> }]; }));
  const extra = song({ id: s.id, title: '', bpm: s.bpm, ...(key && { key }), ...(s.swing && { swing: s.swing }), ...(s.swingOn && { swingOn: s.swingOn }), tracks: Object.fromEntries(Object.entries(over.tracks).map(([n, { version, ...t }]) => [n, t])), sections, ...(parts.some((x) => x.intro) && { intro: parts.filter((x) => x.intro).map((x) => x.name).join(' ') }), form: parts.filter((x) => !x.intro).map((x) => x.name).join(' ') }).build();
  if (Math.abs(extra.introSec + extra.loopSec - end) > 0.01) throw new Error(`"${s.id}": the new tracks are ${(extra.introSec + extra.loopSec).toFixed(2)} s long and the song ${end.toFixed(2)} s`);
  for (const t of extra.tracks) if (s.tracks.some((x) => x.name === t.name)) throw new Error(`"${s.id}" already has a track "${t.name}"`);
  return extra.tracks.map((t) => ({ ...t, spec: over.tracks[t.name] }));
}

/** The arrangement of `day` for its Backside `id`. */
export function arrange(day: SongDef, id: string, title: string, a: Arrangement = {}): SongDef {
  const fresh = a.over ? Object.keys(a.over.tracks) : [], build = (): Score => {
    const from = day.build(), s: Score = { ...from, tracks: from.tracks.map((t) => ({ ...t, spec: { ...t.spec } })), ...(a.backwards && { backwards: true }) };
    if (a.versions) { if ([...a.versions].sort().join() !== [...(s.versions ?? [])].sort().join()) throw new Error(`"${id}": versions must be the front's in another order: ${s.versions?.join(' ')}`); s.versions = a.versions; }
    if (a.form) reorder(s, a.form);
    for (const [name, what] of Object.entries(a.band ?? {})) {
      const t = pick(s, name)[0]; if (what === null) { s.tracks = s.tracks.filter((x) => x !== t); continue; }
      t.spec = { ...t.spec, ...(typeof what === 'string' ? { inst: what } : what) }; if (t.spec.stem) t.stem = t.spec.stem;
    }
    if (a.over) s.tracks = [...s.tracks, ...written(s, a.over)];
    a.change?.(s); return s;
  };
  // who is new, or has been given another instrument on purpose, keeps it when the lights go out
  const chosen = Object.entries(a.band ?? {}).filter(([, w]) => typeof w === 'string' || w?.inst || w?.kit).map(([n]) => n);
  return afterDark({ id: day.id, title: day.title, build }, id, { title, tempo: a.tempo, down: a.down, awake: a.awake === 'all' ? 'all' : [...(a.awake ?? []), ...chosen, ...fresh] });
}
