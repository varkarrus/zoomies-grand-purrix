// Everything the game has to render before it can play it, as jobs that can be sent to a worker.
import { renderBed, renderHappening, renderSpace, type Place } from './ambience.ts';
import { CAT_LOOPS, footstepSound, purrLoop, type CatLoop } from './purr.ts';
import { finish, renderStem, stemsOf, versionOf, type RenderedSong, type Score, type Stem } from './sequencer.ts';
import { renderSfx, type SfxName } from './sfx.ts';
import { loadSong } from './songs/index.ts';
import { catVoice, type Mood } from './voice.ts';
import type { CatVoice, FootSound } from '../core/types.ts';

export type Job =
  | { kind: 'sfx'; name: SfxName; take: number }
  | { kind: 'voice'; cat: CatVoice; mood: Mood; take: number }
  | { kind: 'purr'; cat: CatVoice; effort: number }
  | { kind: 'loop'; name: CatLoop }
  | { kind: 'step'; foot: FootSound; take: number }
  | { kind: 'bed' | 'space'; place: Place }
  | { kind: 'event'; place: Place; name: string; take: number }
  // version: of a song that has several, the first if nobody says
  | { kind: 'stem'; song: string; version?: string; stem: Stem; part?: [number, number] } // part: only a share of its tracks, see RenderOptions
  | { kind: 'master'; song: string; version?: string; parts: [Stem, Float32Array[]][]; whole?: boolean }; // whole: everything in the 'music' stem

/** `audio` holds one array per channel. Songs also say how they loop. An unknown song comes back `missing`, a stem nobody plays on empty. */
export interface Rendered { audio: Float32Array[]; song?: RenderedSong; missing?: boolean }

const scores = new Map<string, Promise<Score | null>>();
function score(id: string): Promise<Score | null> {
  let s = scores.get(id);
  if (!s) { scores.set(id, (s = loadSong(id).then((d) => d && d.build()))); if (scores.size > 3) scores.delete(scores.keys().next().value!); }
  return s;
}

/** Runs a job. Long ones call `pause` now and then, for when they have to share a thread with the game. */
export async function run(job: Job, pause?: () => Promise<void> | undefined): Promise<Rendered> {
  switch (job.kind) {
    case 'sfx': { const c = renderSfx(job.name, job.take); return { audio: c instanceof Float32Array ? [c] : c }; }
    case 'voice': return { audio: [catVoice(job.cat, job.mood, job.take + 1)] };
    case 'purr': return { audio: [purrLoop(job.cat, job.effort)] };
    case 'loop': return { audio: [CAT_LOOPS[job.name]()] };
    case 'step': return { audio: [footstepSound(job.foot, job.take)] };
    case 'bed': return { audio: renderBed(job.place) };
    case 'space': return { audio: renderSpace(job.place) };
    case 'event': return { audio: [renderHappening(job.place, job.name, job.take)] };
    case 'stem': {
      const found = await score(job.song), s = found && versionOf(found, job.version);
      if (!s) return { audio: [], missing: true };
      if (!stemsOf(s).includes(job.stem)) return { audio: [] };
      const steps = renderStem(s, job.stem, { part: job.part });
      for (;;) { const r = steps.next(); if (r.done) return { audio: r.value }; const p = pause?.(); if (p) await p; }
    }
    case 'master': {
      const found = await score(job.song), s = found && versionOf(found, job.version);
      if (!s) return { audio: [], missing: true };
      const stems: RenderedSong['stems'] = {};
      const add = (to: Stem, [l, r]: Float32Array[]): void => {
        const have = stems[to];
        if (!have) stems[to] = [l, r];
        else for (const [c, x] of [l, r].entries()) for (let i = 0; i < x.length; i++) have[c][i] += x[i];
      };
      for (const [stem, audio] of job.parts) if (!job.whole) add(stem, audio); else if (stem !== 'final') add('music', audio);
      const song = finish(s, stems);
      return { audio: [], song };
    }
  }
}

/** The memory blocks of a job or a result, to hand over instead of copying. */
export function blocks(x: { audio?: Float32Array[]; parts?: [Stem, Float32Array[]][]; song?: RenderedSong }): ArrayBuffer[] {
  const list = new Set<ArrayBuffer>();
  for (const a of [...(x.audio ?? []), ...(x.parts ?? []).flatMap(([, p]) => p), ...Object.values(x.song?.stems ?? {}).flat()]) list.add(a.buffer as ArrayBuffer);
  return [...list];
}
