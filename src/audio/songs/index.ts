// The jukebox. Every other file in this folder is one song: `kitchen.ts` says `export default song({ id: 'kitchen', ... })`, and a track
// with `music: 'kitchen'` plays it. There is no list to keep up to date, so several people can write songs at the same time, and a file
// that is broken for the moment only breaks itself.
//
// A track always has music: a Backside without a song of its own (`kitchen-b.ts`) plays the front's after dark, slower and lower, and a new
// track whose song is not written yet borrows one.
import { fetched } from '../../core/fetched.ts';
import type { TrackInfo } from '../../core/types.ts';
import { INFO } from '../../track/infos.ts';
import { afterDark, type SongDef } from '../sequencer.ts';

let files: Record<string, () => Promise<{ default: SongDef }>> = {};
try { files = import.meta.glob<{ default: SongDef }>(['./*.ts', '!./index.ts']); } catch { /* plain Node knows no glob: tools import the song files themselves */ }

/** The ids of all songs. */
export const songIds = (): string[] => Object.keys(files).map((f) => f.slice(2, -3));

/** Looks a song up by the id that tracks use; null when there is no such song. */
export async function loadSong(id: string): Promise<SongDef | null> {
  const file = files[`./${id}.ts`];
  if (!file) {
    const track = (INFO as Partial<Record<string, TrackInfo>>)[id]; if (!track) return null;
    if (track.back) return afterDark((await loadSong(track.back))!, id);
    const lent = (await loadSong('garden'))!; return { ...lent, build: () => ({ ...lent.build(), id }) };
  }
  const def = (await fetched(file)).default;
  if (!def?.build) throw new Error(`songs/${id}.ts has no default export made with song({ ... })`);
  if (def.id !== id) throw new Error(`songs/${id}.ts says its id is "${def.id}": the id and the file name must be the same`);
  return def;
}
