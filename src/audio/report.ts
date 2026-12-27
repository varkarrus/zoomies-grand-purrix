// A second opinion on a song, in words and numbers: balance, loudness, dynamics, wrong notes, the seam of the loop.
// Used by dev/audio.html and by tools; not shipped with the game.
import { SR } from './dsp.ts';
import { loudness } from './fx.ts';
import { metrics, seam } from './analysis.ts';
import { INSTRUMENTS, type Instrument } from './synth.ts';
import { inKey, noteName, parseNote } from './theory.ts';
import { STEMS, renderSong, versionOf, type PlayedNote, type RenderedSong, type Score, type Stem } from './sequencer.ts';

type Pair = [Float32Array, Float32Array];
const round = (v: number): number => Math.round(v * 10) / 10;
const pad = (s: string | number, n: number): string => String(s).padEnd(n);

export function mix(song: RenderedSong, which: Stem[] = ['drums', 'music', 'lead']): Pair {
  const n = Object.values(song.stems)[0]?.[0].length ?? 0, l = new Float32Array(n), r = new Float32Array(n);
  for (const s of which) { const p = song.stems[s]; if (p) for (let i = 0; i < n; i++) { l[i] += p[0][i]; r[i] += p[1][i]; } }
  return [l, r];
}

/** Where a moment is, in words a composer can use: section, bar within the section, beat. */
export function whereIs(score: Score, t: number): string {
  let i = 0;
  while (i + 1 < score.bars.length && score.bars[i + 1].t <= t + 0.03) i++;
  let j = i;
  while (j > 0 && !score.bars[j].section) j--;
  const end = score.bars[i + 1]?.t ?? score.introSec + score.loopSec, beat = 1 + ((t - score.bars[i].t) / (end - score.bars[i].t)) * score.bars[i].beats;
  return `${score.bars[j].section}.${i - j + 1} beat ${round(Math.max(1, beat))}`;
}

/** Songs with versions: how loud each stem is in each of them, and what the mixtures make of it. Anybody may meet anybody, so a column should not stand out from its neighbours. */
export function versionsReport(score: Score): string {
  const V = score.versions!, main: Stem[] = ['drums', 'music', 'lead'], done = V.map((v) => renderSong(versionOf(score, v))), a = Math.round(done[0].loopStart * SR), b = Math.round(done[0].loopEnd * SR);
  const loud = (l: Float32Array, r: Float32Array): number => round(loudness(l.subarray(a, b), r.subarray(a, b)).integrated), out = [`versions (LUFS)     ${V.map((v) => pad(v, 10)).join('')}`];
  for (const s of STEMS) out.push(`  ${pad(s, 18)}${done.map((d) => { const p = d.stems[s]; return pad(p ? loud(...p) : '.', 10); }).join('')}`);
  out.push(`  ${pad('peak, dBFS', 18)}${done.map((d) => { const [l, r] = mix(d); let p = 0; for (let i = 0; i < l.length; i++) p = Math.max(p, Math.abs(l[i]), Math.abs(r[i])); return pad(round(20 * Math.log10(p)), 10); }).join('')}`);
  const all: { name: string; lufs: number; peak: number }[] = [], n = b - a, l = new Float32Array(n), r = new Float32Array(n);
  for (const x of V.keys()) for (const y of V.keys()) for (const z of V.keys()) {
    const [d, m, t] = [x, y, z].map((k, i) => done[k].stems[main[i]]!.map((c) => c.subarray(a, b))); let p = 0;
    for (let i = 0; i < n; i++) { l[i] = d[0][i] + m[0][i] + t[0][i]; r[i] = d[1][i] + m[1][i] + t[1][i]; p = Math.max(p, Math.abs(l[i]), Math.abs(r[i])); }
    all.push({ name: `${V[x]}+${V[y]}+${V[z]}`, lufs: round(loudness(l, r).integrated), peak: round(20 * Math.log10(p)) });
  }
  const by = (f: (x: (typeof all)[0]) => number): (typeof all)[0] => all.reduce((p, q) => (f(q) > f(p) ? q : p)), quiet = by((x) => -x.lufs), high = by((x) => x.lufs), top = by((x) => x.peak);
  out.push(`  ${all.length} mixtures (drums+music+lead): ${quiet.lufs} (${quiet.name}) to ${high.lufs} LUFS (${high.name}), highest peak ${top.peak} dBFS (${top.name}; the game bends what is above -2)`);
  return out.join('\n');
}

interface Clash { t: number; a: string; b: string; weight: number }
/** Notes of different tracks that rub a semitone (or a semitone plus octaves) against each other for a while. */
function clashes(score: Score): Clash[] {
  const all: (PlayedNote & { track: string })[] = [];
  for (const t of score.tracks) for (const n of t.notes) if (n.vel > 0.35 && !n.auto) all.push({ ...n, track: t.name });
  all.sort((a, b) => a.t - b.t);
  const out: Clash[] = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j];
    if (b.t > a.t + a.dur - 0.12) { if (b.t > a.t + 8) break; continue; }
    if (a.track === b.track) continue;
    const lo = a.midi < b.midi ? a : b, hi = lo === a ? b : a, d = hi.midi - lo.midi, both = Math.min(a.t + a.dur, b.t + b.dur) - b.t;
    if (d % 12 !== 1 || both < 0.14) continue;
    out.push({ t: b.t, a: `${lo.track} ${noteName(lo.midi)}`, b: `${hi.track} ${noteName(hi.midi)}`, weight: both * a.vel * b.vel * (d === 1 ? 1.5 : d === 13 ? 1 : 0.6) });
  }
  return out.sort((a, b) => b.weight - a.weight);
}

export function songReport(score: Score, song: RenderedSong): string {
  const out: string[] = [], has = STEMS.filter((s) => song.stems[s]);
  const full = mix(song), m = metrics(full[0], full[1]);
  out.push(`"${score.title}" (${score.id})  ${round(score.bpm)} bpm  intro ${round(score.introSec)} s  loop ${round(score.loopSec)} s  ${score.bars.length} bars  key ${score.key?.name ?? '-'}`);
  out.push(`mix: ${m.lufs} LUFS (want about -16), peak ${m.peakDb} dBFS (want below -1.5), brightness ${m.centroid} Hz (usual 500..1800)${m.nan ? '  BROKEN: not a number' : ''}`);
  if (score.loop) {
    const s = Math.max(seam(full[0], Math.round(song.loopStart * SR), Math.round(song.loopEnd * SR)), seam(full[1], Math.round(song.loopStart * SR), Math.round(song.loopEnd * SR)));
    out.push(`loop seam: ${s} (${s < 6 ? 'inaudible' : 'AUDIBLE CLICK'})`);
  }
  out.push('stems: ' + has.map((s) => `${s} ${round(loudness(...song.stems[s]!).integrated)} LUFS`).join(', '));

  out.push('', 'sections (LUFS):  ' + pad('', 4) + has.map((s) => pad(s, 8)).join('') + 'all');
  const starts = score.bars.filter((x) => x.section), end = score.introSec + score.loopSec, k = song.loopSec / score.loopSec;
  starts.forEach((x, i) => {
    const from = Math.round(x.t * k * SR), to = Math.round((starts[i + 1]?.t ?? end) * k * SR);
    const level = (p: Pair): string => { const v = loudness(p[0], p[1], from, to).integrated; return pad(v < -60 ? '.' : round(v), 8); };
    out.push(`  ${pad(x.section!, 6)}${pad(`${round(x.t)}s`, 14)}${has.map((s) => level(song.stems[s]!)).join('')}${level(full)}`);
  });

  out.push('', notesReport(score));
  return out.join('\n');
}

/** The part of the report that needs no sound, only the score: who plays what, how often in all it rubs, and what the composer was warned of. */
export function notesReport(score: Score): string {
  const out = ['tracks:'];
  for (const t of score.tracks) {
    if (t.hits.length) { out.push(`  ${pad(t.name, 9)}${pad(t.spec.kit!, 14)}${pad(t.stem, 7)}${t.hits.length} hits`); continue; }
    if (!t.notes.length) continue;
    const I = (INSTRUMENTS as Record<string, Instrument>)[t.spec.inst!], ns = t.notes.map((n) => n.midi), lo = Math.min(...ns), hi = Math.max(...ns);
    const out0 = ns.filter((x) => x < parseNote(I.lo)! || x > parseNote(I.hi)!).length, foreign = score.key ? t.notes.filter((n) => !inKey(n.midi, score.key!)).length : 0;
    out.push(`  ${pad(t.name, 9)}${pad(t.spec.inst!, 14)}${pad(t.stem, 7)}${pad(t.notes.length + ' notes', 11)}${pad(`${noteName(lo)}..${noteName(hi)}`, 11)}${out0 ? `${out0} outside ${I.lo}..${I.hi}  ` : ''}${score.key ? `${Math.round((foreign / ns.length) * 100)}% outside the key` : ''}`);
  }
  const c = clashes(score);
  out.push('', `semitone rubs between tracks: ${c.length}${c.length ? ' (fine when passing or meant as spice, sour when they last). Strongest:' : ''}`);
  for (const x of c.slice(0, 10)) out.push(`  ${pad(whereIs(score, x.t), 18)}${x.a} against ${x.b}`);
  if (score.warnings.length) out.push('', 'warnings:', ...score.warnings.map((w) => '  ' + w));
  return out.join('\n');
}

/** What sounds in every bar, as text: bass line, then every other track. For checking harmony without ears. */
export function readScore(score: Score, section?: string): string {
  const out: string[] = [], end = score.introSec + score.loopSec;
  let name = '', inside = 0;
  const seen = new Set<string>();
  score.bars.forEach((bar, i) => {
    if (bar.section) { name = bar.section; inside = 0; }
    inside++;
    if (section && name !== section) return;
    if (inside === 1 && seen.has(name)) { inside = 1000; }
    if (inside === 1) { seen.add(name); out.push(`--- ${name}`); }
    if (inside > 1000) return;
    const t1 = score.bars[i + 1]?.t ?? end, beat = (t1 - bar.t) / bar.beats;
    for (const t of score.tracks) {
      const ns = t.notes.filter((n) => n.t >= bar.t - 0.02 && n.t < t1 - 0.02 && !n.auto);
      if (!ns.length) continue;
      const groups = new Map<string, string[]>();
      for (const n of ns) { const at = String(Math.round((1 + (n.t - bar.t) / beat) * 10) / 10); let key = at; for (const g of groups.keys()) if (Math.abs(Number(g) - Number(at)) < 0.15) key = g; groups.set(key, [...(groups.get(key) ?? []), noteName(n.midi) + (n.word ? `(${n.word})` : '')]); }
      out.push(`${pad(`${name}.${inside}`, 6)}${pad(t.name, 8)}` + [...groups].map(([at, g]) => `${at}:${g.join('+')}`).join('  '));
    }
  });
  return out.join('\n');
}
