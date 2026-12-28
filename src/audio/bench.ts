// The measuring bench behind dev/audio.html: draws sounds, songs and whole races, and returns numbers about them. Not shipped with the game.
import { AMBIENCES, renderBed, renderHappening, type Place } from './ambience.ts';
import { metrics, pitchTrack, seam, type Metrics } from './analysis.ts';
import { AudioEngine } from './audio.ts';
import { PIECES, renderHit, type KitName, type Piece } from './drums.ts';
import { SR } from './dsp.ts';
import { loudness } from './fx.ts';
import { CAT_LOOPS, STEP_TAKES, footstepSound } from './purr.ts';
import { mix, readScore, songReport } from './report.ts';
import { TRACK_COLORS, drawRoll, drawSheet, drawSpectrogram, drawTimeAxis, drawWave, type Panel, type SpectroOpts } from './scope.ts';
import { renderSong, versionOf, type Score } from './sequencer.ts';
import { SFX_NAMES, renderSfx, takesOf, type SfxName } from './sfx.ts';
import { loadSong } from './songs/index.ts';
import { INSTRUMENTS, renderNote } from './synth.ts';
import { parseNote } from './theory.ts';
import { MOODS, catVoice, murmur, takesFor, type Mood } from './voice.ts';
import { ROSTER } from '../cats/roster.ts';
import type { CatVoice, FootSound } from '../core/types.ts';

export interface SheetOptions extends SpectroOpts { cols?: number; height?: number }
type Row = { name: string } & Partial<Metrics> & Record<string, unknown>;
type Pair = [Float32Array, Float32Array];

let canvas: HTMLCanvasElement;
/** Where everything is drawn. */
export const drawOn = (c: HTMLCanvasElement): void => { canvas = c; };

function sheet(panels: Panel[], rows: Row[], o: SheetOptions, cols: number, height: number): Row[] { drawSheet(canvas, panels, o.cols ?? cols, o.height ?? height, o); return rows; }
function add(panels: Panel[], rows: Row[], name: string, l: Float32Array, r = l, extra: Record<string, unknown> = {}, zoom = 1): void {
  const m = metrics(l, r);
  panels.push({ name, l: zoom === 1 ? l : l.map((v) => v * zoom), r: zoom === 1 ? r : r.map((v) => v * zoom), note: `${m.seconds}s ${m.momentary}L c${m.centroid}` });
  rows.push({ name, ...m, ...extra });
}
/** Names can be a list ('jump land' or ['jump', 'land']), or a pattern in slashes ('/knock/'). */
type Names = string | string[];
const words = (x: Names): string[] => (typeof x === 'string' ? x.split(/[\s,]+/) : x);
const choose = <T extends string>(all: readonly T[], which?: Names): T[] => {
  if (!which) return [...all];
  if (typeof which === 'string' && which.startsWith('/')) return all.filter((n) => new RegExp(which.slice(1, -1)).test(n));
  const want = words(which), bad = want.filter((w) => !(all as readonly string[]).includes(w));
  if (bad.length) throw new Error(`Unknown: ${bad.join(', ')}. There is: ${all.join(' ')}`);
  return want as T[];
};

export function sfx(which?: Names, o: SheetOptions & { takes?: number[] } = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [];
  for (const n of choose<SfxName>(SFX_NAMES, which)) for (const k of o.takes ?? [0]) if (k < takesOf(n)) { const c = renderSfx(n, k); add(p, rows, k ? `${n} ${k}` : n, ...(c instanceof Float32Array ? [c, c] as const : c), { take: k }); }
  return sheet(p, rows, { lo: 50, hi: 14000, size: 1024, ...o }, 6, 250);
}
const voiceOf = (id: string): CatVoice => { const c = ROSTER.find((x) => x.id === id); if (!c) throw new Error(`Unknown cat ${id}. There is: ${ROSTER.map((x) => x.id).join(' ')}`); return c.voice; };
export function voice(cats: Names = 'biscuit', moods?: Names, o: SheetOptions & { takes?: number[] } = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [];
  for (const c of words(cats)) for (const m of choose<Mood>(MOODS, moods)) for (const k of o.takes ?? [0]) if (k < takesFor(voiceOf(c), m)) { const x = catVoice(voiceOf(c), m, k + 1); add(p, rows, `${c} ${m}${k ? ' ' + k : ''}`, x, x, { pitch: pitchTrack(x, 0.06, 150, 2000).map((q) => Math.round(q.hz)).join(' ') }); }
  return sheet(p, rows, { lo: 60, hi: 12000, size: 1024, ...o }, 5, 250);
}
/** The purr of a cat, resting and running, and the loops all cats share; `seam` above about 5 would click. */
export function engine(cat = 'biscuit', o: SheetOptions = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [], one = (n: string, x: Float32Array): void => add(p, rows, n, x, x, { seam: seam(x, 0, x.length) });
  one(`${cat} resting`, murmur(voiceOf(cat), 0)); one(`${cat} running`, murmur(voiceOf(cat), 1));
  for (const [n, make] of Object.entries(CAT_LOOPS)) one(n, make());
  return sheet(p, rows, o, 4, 260);
}
export function steps(which: Names, o: SheetOptions = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [];
  for (const f of words(which) as FootSound[]) for (let k = 0; k < STEP_TAKES; k++) add(p, rows, `${f} ${k}`, footstepSound(f, k));
  return sheet(p, rows, { lo: 50, hi: 12000, size: 512, ...o }, 8, 170);
}
/** Beds and events are very quiet, so they are drawn twelve times as large. */
export function place(which?: Names, o: SheetOptions = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [];
  for (const n of choose(Object.keys(AMBIENCES) as Place[], which)) {
    const [l, r] = renderBed(n);
    add(p, rows, `${n} bed`, l, r, { seam: Math.max(seam(l, 0, l.length), seam(r, 0, r.length)) }, 12);
    for (const e of Object.keys(AMBIENCES[n].events)) { const x = renderHappening(n, e, 0); add(p, rows, `${n} ${e}`, x, x, {}, 12); }
  }
  return sheet(p, rows, { lo: 30, hi: 12000, ...o }, 6, 210);
}
export function inst(which: Names, o: SheetOptions & { at?: number[]; vel?: number[]; dur?: number } = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [];
  for (const n of choose(Object.keys(INSTRUMENTS), which)) {
    const I = (INSTRUMENTS as Record<string, { lo: string; hi: string }>)[n], lo = parseNote(I.lo)!, hi = parseNote(I.hi)!;
    for (const x of o.at ?? [0.35]) for (const v of o.vel ?? [0.45, 0.95]) { const m = Math.round(lo + (hi - lo) * x); add(p, rows, `${n} ${m} v${v}`, ...renderNote(n, m, o.dur ?? 0.7, v, 3)); }
  }
  return sheet(p, rows, o, 4, 190);
}
export function drums(kit: KitName, pieces?: Names, o: SheetOptions & { vel?: number } = {}): Row[] {
  const p: Panel[] = [], rows: Row[] = [];
  for (const x of choose(Object.keys(PIECES) as Piece[], pieces)) add(p, rows, `${kit}.${x}`, renderHit(kit, x, o.vel ?? 0.8, 7));
  return sheet(p, rows, { size: 1024, ...o }, 8, 160);
}

// -------------------------------------------------------------------------------------------------------- songs

export interface SongView {
  section?: string; // just this section, larger
  lines?: number; // rows of the piano roll (default: about 14 bars in each)
  solo?: Names; // 'bass,drums': only these tracks, still at their level in the mix... which makes the numbers of the report meaningless
  final?: boolean; // with the stem of the last lap
  version?: string; // of a song that has several
  height?: number;
}
export async function build(id: string, version?: string): Promise<Score> {
  const def = await loadSong(id).catch((e: Error) => { throw /dynamically imported/.test(e.message) ? new Error(`songs/${id}.ts cannot be read: "node src/audio/check.ts ${id}" shows the line`) : e; });
  if (!def) throw new Error(`There is no song "${id}": looked for src/audio/songs/${id}.ts`);
  return versionOf(def.build(), version);
}
/** Renders a song, draws its piano roll with the spectrogram underneath, and returns the report. */
export async function song(id: string, o: SongView = {}): Promise<string> {
  const score = await build(id, o.version), only = o.solo ? words(o.solo) : undefined;
  if (only) for (const n of only) if (!score.tracks.some((t) => t.name === n)) throw new Error(`"${id}" has no track "${n}". It has: ${score.tracks.map((t) => t.name).join(' ')}`);
  const t0 = performance.now(), done = renderSong(score, only ? { only } : {}), ms = performance.now() - t0;
  drawSong(score, mix(done, o.final ? ['drums', 'music', 'lead', 'final'] : undefined), o, only);
  return `${songReport(score, done)}\n\nrendered in ${Math.round(ms)} ms on one thread (the game uses several)`;
}
/** Every note of every bar as text. */
export const read = async (id: string, section?: string): Promise<string> => readScore(await build(id), section);

function drawSong(score: Score, [l, r]: Pair, o: SongView, only?: string[]): void {
  const total = score.introSec + score.loopSec, tracks = score.tracks.filter((t) => !only || only.includes(t.name)), rows: string[] = [], notes: { t: number; dur: number; midi: number; vel: number; track: number }[] = [], hits: { t: number; row: number; vel: number }[] = [];
  let from = 0, to = total;
  if (o.section) {
    const i = score.bars.findIndex((b) => b.section === o.section);
    if (i < 0) throw new Error(`"${score.id}" has no section "${o.section}". It has: ${[...new Set(score.bars.map((b) => b.section).filter(Boolean))].join(' ')}`);
    from = score.bars[i].t; to = score.bars.slice(i + 1).find((b) => b.section)?.t ?? total;
  }
  tracks.forEach((t, i) => {
    if (!(o.final || only) && t.stem === 'final') return;
    for (const n of t.notes) notes.push({ t: n.t, dur: n.dur * n.gate, midi: n.midi, vel: n.vel, track: i });
    for (const h of t.hits) if (h.t > from - 0.02 && h.t < to) { let k = rows.indexOf(h.piece); if (k < 0) k = rows.push(h.piece) - 1; hits.push({ t: h.t, row: k, vel: h.vel }); }
  });
  const inside = score.bars.filter((b) => b.t >= from - 0.01 && b.t < to - 0.01).length, lines = o.lines ?? Math.max(1, Math.round(inside / (o.section ? 4 : 14))), per = (to - from) / lines, W = canvas.clientWidth || 1600, H = o.height ?? 350, top = 24;
  canvas.width = W; canvas.height = top + lines * H; canvas.style.height = canvas.height + 'px';
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#1d1730'; g.fillRect(0, 0, W, canvas.height);
  let x = 6; g.font = 'bold 12px ui-monospace, Consolas, monospace'; g.textBaseline = 'top';
  tracks.forEach((t, i) => { g.fillStyle = t.hits.length ? '#ffe8a3' : TRACK_COLORS[i % TRACK_COLORS.length]; g.fillText(t.name, x, 6); x += g.measureText(t.name).width + 14; });
  for (let k = 0; k < lines; k++) {
    const a = from + k * per, b = a + per, s0 = Math.round(a * SR), s1 = Math.min(l.length, Math.round(b * SR)), mono = l.slice(s0, s1);
    for (let i = 0; i < mono.length; i++) mono[i] = (mono[i] + r[s0 + i]) / 2;
    drawRoll(g, 0, top + k * H, W, H - 96, { seconds: total, notes, hits, tracks: tracks.map((t) => t.name), rows, bars: score.bars, loopStart: score.introSec }, a, b);
    drawSpectrogram(g, 0, top + k * H + H - 94, W, 88, mono, { size: 4096, lo: 40, hi: 14000 });
  }
}

// ------------------------------------------------------------------------------------------- the engine, unplugged

/** Runs the real engine in an offline context: `frame` is called sixty times a second, as the game would. Returns what the speakers would play. */
export async function simulate(seconds: number, before: (e: AudioEngine) => Promise<unknown> | void, frame: (t: number, e: AudioEngine) => void): Promise<Pair> {
  const ctx = new OfflineAudioContext(2, Math.round(seconds * SR), SR), e = new AudioEngine({ context: ctx });
  await e.ready; await before(e); await e.settled();
  for (let i = 1; i < seconds * 60; i++) {
    const t = i / 60;
    void ctx.suspend(t).then(() => { frame(t, e); if (i % 12 === 0) e.tick(); void ctx.resume(); });
  }
  const out = await ctx.startRendering();
  return [out.getChannelData(0), out.getChannelData(1)];
}

/** Draws a long recording in rows: waveform, spectrogram, seconds. Marks are labels at a time. */
export function drawTake([l, r]: Pair, marks: [number, string][] = [], lines = 3, height = 300): void {
  const W = canvas.clientWidth || 1600, n = Math.ceil(l.length / lines);
  canvas.width = W; canvas.height = lines * height; canvas.style.height = canvas.height + 'px';
  const g = canvas.getContext('2d')!;
  for (let k = 0; k < lines; k++) {
    const a = l.slice(k * n, (k + 1) * n), b = r.slice(k * n, (k + 1) * n), y = k * height, wave = 70, w = Math.round((W * a.length) / n);
    drawWave(g, 0, y, w, wave, a, b);
    drawSpectrogram(g, 0, y + wave + 1, w, height - wave - 6, a.map((v, i) => (v + b[i]) / 2), { size: 2048, lo: 40, hi: 15000 });
    drawTimeAxis(g, 0, y + wave + 1, w, height - wave - 6, a.length / SR);
    g.font = 'bold 11px ui-monospace, Consolas, monospace'; g.textBaseline = 'top';
    let lane = 0;
    for (const [t, name] of marks) { const x = ((t * SR - k * n) / n) * W; if (x < 0 || x >= W) continue; g.fillStyle = 'rgba(255,232,163,.5)'; g.fillRect(x, y, 1, height - 6); g.fillStyle = '#ffe8a3'; g.fillText(name, x + 3, y + 2 + (lane++ % 4) * 12); }
  }
}

/** Loudness of the parts of a recording between two times. */
export const levels = ([l, r]: Pair, parts: Record<string, [number, number]>): Record<string, string> =>
  Object.fromEntries(Object.entries(parts).map(([name, [a, b]]) => { const x = l.subarray(Math.round(a * SR), Math.round(b * SR)), y = r.subarray(Math.round(a * SR), Math.round(b * SR)), m = metrics(x, y); return [name, `${loudness(x, y).integrated.toFixed(1)} LUFS, loudest ${m.momentary}, peak ${m.peakDb} dBFS`]; }));

/**
 * Half a minute of racing with everything going on: countdown, seven rivals, a long drift, a wall, items, the last lap, zoomies, a cone.
 * Draws it and returns how loud each part is. The mix should stay near -15 LUFS (-19.5 with the sliders where they start), get louder in the big moments, and never touch 0 dBFS.
 */
export async function race(id = 'title', o: { volumes?: { master: number; music: number; sfx: number }; where?: Place; players?: number } = {}): Promise<Record<string, string>> {
  const cats = ROSTER.slice(0, 8), marks: [number, string][] = [], me = { x: 0, y: 0, z: 0 }, ears = Array.from({ length: o.players ?? 1 }, () => ({ pos: { x: 0, y: 3, z: 0 }, right: { x: -1, y: 0, z: 0 } }));
  const state = { pos: me, speed01: 0, drift: 0, tier: 0, wall: 0, glide: 0, boost: 0, local: true, voice: cats[0].voice }, paw = new Array<number>(8).fill(0);
  const at = (a: number, b: number, t: number): number => (t >= a && t < b ? 1 : 0), eased = (a: number, b: number, t: number): number => Math.min(1, Math.max(0, Math.min((t - a) / 0.25, (b - t) / 0.25)));
  const script: [number, string, (e: AudioEngine) => void][] = [];
  const cue = (t: number, name: SfxName, v?: number): void => { script.push([t, name, (e) => e.sfx(name, { vol: v })]); };
  const far = (t: number, name: SfxName, x: number, z: number): void => { script.push([t, `(${name})`, (e) => e.sfx(name, { pos: { x: me.x + x, y: 0, z: me.z + z } })]); };
  for (const k of [0, 1, 2]) cue(0.5 + k * 0.9, 'count');
  cue(3.2, 'go');
  far(4.6, 'jump', 5, 9); cue(5.2, 'driftStart'); cue(6, 'tier1'); cue(7, 'tier2'); cue(8.2, 'tier3'); cue(8.7, 'boostBig'); far(7.4, 'boost', -6, 14); far(7.9, 'bump', 4, 6);
  cue(10.4, 'jump'); cue(11, 'wallStart'); cue(12.2, 'wallJump'); cue(12.9, 'ledge'); cue(13.1, 'purrfect'); cue(13.15, 'boost'); cue(14, 'boxPop'); for (let i = 0; i < 24; i++) script.push([14.05 + i * 0.085, i ? '' : 'itemRoll', (e) => e.sfx('itemRoll', { vol: 0.5 })]); far(14.6, 'hit', 3, 12); cue(16.1, 'itemGet');
  for (let i = 0; i < 6; i++) cue(16.8 + i * 0.13, 'kibble');
  far(17.4, 'knockCeramic', -4, 8); far(17.5, 'knockGlass', 2, 10); far(17.6, 'knockWood', 6, 9); cue(18, 'glideOn'); cue(20, 'land'); cue(20.5, 'finalLap'); cue(24.2, 'zoomies'); cue(27, 'cone');
  script.push([15, 'angry', (e) => e.voice(cats[3].voice, 'angry', { pos: { x: 3, y: 0, z: me.z + 7 } })], [16.4, 'happy', (e) => e.voice(cats[0].voice, 'happy')], [20.5, '', (e) => e.music.finalLap()], [27.1, 'muffle', (e) => e.music.muffle(1)], [29, 'clear', (e) => e.music.muffle(0)]);
  script.sort((a, b) => a[0] - b[0]);
  let next = 0;
  const take = await simulate(31, async (e) => { e.setVolumes(o.volumes ?? { master: 1, music: 1, sfx: 1 }); e.setSpace(o.where ?? 'kitchen'); e.setListeners(ears); e.prepareVoices(cats.map((c) => c.voice), ['angry', 'happy']); for (let i = 0; i < 8; i++) e.cat(i).set({ ...state, voice: cats[i].voice }); await e.music.prepare(id); e.music.play(id); }, (t, e) => {
    const speed = t < 3.2 ? 0 : Math.min(1, (t - 3.2) / 1.8) * (1 + 0.35 * at(8.7, 10.4, t) + 0.3 * at(24.2, 27, t));
    me.z += (speed * 32) / 60; for (const p of ears) p.pos.z = me.z - 5;
    e.setListeners(ears);
    Object.assign(state, { speed01: speed, drift: eased(5.2, 8.7, t), tier: at(6, 7, t) + 2 * at(7, 8.2, t) + 3 * at(8.2, 8.7, t), wall: eased(11, 12.2, t), glide: eased(18, 20, t), boost: Math.max(eased(8.7, 10.3, t), eased(13.1, 14.2, t), eased(24.2, 27, t)) });
    e.cat(0).set(state);
    for (let i = 1; i < 8; i++) e.cat(i).set({ pos: { x: 6 * Math.sin(i * 2 + t * 0.7), y: 0, z: me.z + (i - 3) * 6 + 5 * Math.sin(t * 0.5 + i) }, speed01: speed * (0.9 + 0.03 * i), drift: eased(5 + i * 0.1, 8 + i * 0.1, t), tier: 1, wall: 0, glide: 0, boost: eased(9 + i, 10 + i, t), local: false, voice: cats[i].voice });
    if (speed > 0.1) for (let i = 0; i < 8; i++) if (t >= paw[i] && !at(10.4, 11, t) && !at(18, 20, t)) { paw[i] = t + (0.085 + 0.02 * (i % 3)) / Math.max(0.5, speed); e.footstep('tile', { pos: { x: i ? 6 * Math.sin(i * 2 + t * 0.7) : 0, y: 0, z: me.z + (i ? (i - 3) * 6 : 0) }, vol: i ? 0.6 : 0.8, rate: 0.95 + 0.1 * ((i * 7 + Math.round(t * 60)) % 5) / 5 }); }
    while (next < script.length && script[next][0] <= t) { const [when, name, act] = script[next++]; if (name) marks.push([when, name]); act(e); }
  });
  drawTake(take, marks);
  return levels(take, { countdown: [0, 3.1], racing: [3.2, 5.2], drifting: [5.2, 8.7], boosting: [8.7, 10.4], wall: [11, 12.2], purrfect: [12.9, 13.9], items: [14, 17], gliding: [18, 20], finalLap: [20.5, 24], zoomies: [24.2, 27], cone: [27.3, 29], everything: [0, 31] });
}
