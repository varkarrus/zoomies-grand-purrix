// Finds and builds tracks. Every file in defs/ whose name is a track id exports `track`; names with an underscore are test scenes.
import type { TrackData, TrackDef, TrackInfo } from '../core/types.ts';
import { INFO, TRACK_IDS, type TrackId } from './infos.ts';
import { mirrorTrack } from './mirror.ts';

type Module = { track: TrackDef };
const files = import.meta.glob<Module>(['./defs/*.ts', '!./defs/_*.ts']);
const loaders = new Map<string, () => Promise<Module>>();
for (const [path, load] of Object.entries(files)) { const id = path.slice(7, -3); if (id in INFO) loaders.set(id, load); }

/** Tracks that exist, in cup order. */
export const TRACKS: TrackInfo[] = TRACK_IDS.filter((id) => loaders.has(id)).map((id) => INFO[id]);
export const hasTrack = (id: string): id is TrackId => loaders.has(id);

const seen = new Map<string, Promise<TrackDef>>();
/** Fetches a track's code without building it. Cheap; used while somebody is still choosing. */
export function fetchTrack(id: string): Promise<TrackDef> {
  let p = seen.get(id);
  if (!p) {
    const load = loaders.get(id); if (!load) return Promise.reject(new Error(`There is no track called '${id}'`));
    seen.set(id, (p = load().then((m) => m.track))); p.catch(() => seen.delete(id));
  }
  return p;
}

/** Builds a track from scratch: a few hundred milliseconds of solid work. */
export async function buildTrack(id: string, mirror: boolean): Promise<TrackData> {
  const t = (await fetchTrack(id)).build();
  return mirror ? mirrorTrack(t) : t;
}
