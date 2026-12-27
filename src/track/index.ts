// Finds and builds tracks. Every file in defs/ whose name is a track id exports `track`, and its Backside is `<id>_back.ts`. A track whose file is not
// there yet does not exist: no menu offers it, in development or in a build. Nothing to register: drop the file in.
import { fetched } from '../core/fetched.ts';
import type { TrackData, TrackDef, TrackInfo } from '../core/types.ts';
import { defFile, INFO, TRACK_IDS, type TrackId } from './infos.ts';
import { mirrorTrack } from './mirror.ts';
// Furniture that many tracks share comes along with the game itself. As a file of its own it would be one more thing that a track has to wait for.
import './props/home.ts';
import './props/knockables.ts';
import './props/nature.ts';
import './props/street.ts';

type Module = { track: TrackDef };
// Only the files that carry the name of a track: its helpers (`washday_top.ts`) travel in the same file as the track, so that there is one thing to fetch and not fifteen.
const files: Record<string, () => Promise<Module>> = { ...import.meta.glob<Module>(['./defs/*.ts', '!./defs/*_*.ts']), ...import.meta.glob<Module>('./defs/*_back.ts') };
declare const __DRAFTS__: readonly string[] | undefined; // vite.config.ts: files that say `draft: true`, and only in a build
const drafts = typeof __DRAFTS__ === 'undefined' ? [] : __DRAFTS__;
const loaders = new Map<string, () => Promise<Module>>();
if (import.meta.env.DEV) for (const [f, load] of Object.entries(import.meta.glob<Module>('./defs/_*.ts'))) loaders.set(f.slice(7, -3), load); // the proving grounds: /?track=_proving2
for (const id of TRACK_IDS) { const file = `${defFile(id)}.ts`, load = files[`./defs/${file}`]; if (load && !drafts.includes(file)) loaders.set(id, load); }

/** Tracks that exist: the fronts in cup order, then the Backsides. */
export const TRACKS: TrackInfo[] = TRACK_IDS.filter((id) => loaders.has(id)).map((id) => INFO[id]);
export const hasTrack = (id: string): id is TrackId => loaders.has(id);

const seen = new Map<string, Promise<TrackDef>>();
/** Fetches a track's code without building it. Cheap; used while somebody is still choosing. */
export function fetchTrack(id: string): Promise<TrackDef> {
  let p = seen.get(id);
  if (!p) {
    const load = loaders.get(id); if (!load) return Promise.reject(new Error(`There is no track called '${id}'`));
    seen.set(id, (p = fetched(load).then((m) => m.track))); p.catch(() => seen.delete(id));
  }
  return p;
}

/** Builds a track from scratch: a few hundred milliseconds of solid work. */
export async function buildTrack(id: string, mirror: boolean): Promise<TrackData> {
  const t = (await fetchTrack(id)).build();
  return mirror ? mirrorTrack(t) : t;
}
