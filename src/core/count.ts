// Counts races, so that the game can be balanced: one short line for each, if the player has said yes to that, and nothing in it says whose race it was.
// What picks the lines up is in counter/. A build that has not been told its address (COUNT_URL, see vite.config.ts) never asks and never sends.
import { isOwn } from '../cats/adopted.ts';
import type { RaceConfig, RacerResult } from './types.ts';
import { VERSION } from './updates.ts';

declare const __COUNT__: string | undefined; // vite.config.ts
export const COUNTER = typeof __COUNT__ === 'undefined' ? '' : __COUNT__;

/** Over the line, back to the menu, the game was closed, started again. */
export type Outcome = 'done' | 'left' | 'shut' | 'again';
export type Hands = 'keys' | 'pad' | 'touch';
/** Where on the road somebody had to be fetched back from (per cent of a lap), the side way they were on or had come off ('' = none), how many seconds ago they had left it (0 = never got off it), and why: 0 = fell, 1 = was cutting a corner, 2 = reached for that way and missed it. */
export type Fall = [at: number, way: string, ago: number, why: 0 | 1 | 2];
/** Where somebody lost their speed without falling, in the same words; why: 0 = ran into something, 1 = a climb that came to nothing, 2 = slow ground, 3 = something of the course ran into them, 4 = anything else, a corner for instance; and how many seconds it cost them. What other cats throw is not in here, and neither is slowing down on purpose. */
export type Slump = [at: number, way: string, ago: number, why: 0 | 1 | 2 | 3 | 4, lost: number];
/** One line. counter/src/index.js knows the same names and throws away whatever does not fit. */
export interface Counted {
  version: string; mode: string; track: string; cc: number; laps: number; mirror: 0 | 1;
  humans: number; cat: string; races: number; hands: Hands; help: number;
  ending: Outcome; place: number; seconds: number | null; best_lap: number | null; winner: number | null; robots: number | null; medal: number;
  reached: number; hits: number; falls: Fall[]; slumps: Slump[]; /** Which side ways, and how many times. */ ways: [way: string, times: number][];
}
/** What a race knows about one of its players. */
export interface Runner { cat: number; hands: Hands; place: number; reached: number; /** By items. */ hits: number; falls: readonly Fall[]; slumps: readonly Slump[]; ways: ReadonlyMap<string, number> }

const tenth = (t: number | undefined): number | null => (t !== undefined && Number.isFinite(t) ? Math.round(t * 10) / 10 : null);
/** Not the number itself, which could be told apart from others: only a beginner, somebody who knows their way, an old hand, or part of the furniture. */
const step = (races: number): number => [101, 21, 6].find((n) => races >= n) ?? 0;

/** The line for one player. `goal` are the times for gold, silver and bronze, `slack` is how much later still counts. Without results the race was left. */
export function line(cfg: RaceConfig, who: Runner, o: { ending: Outcome; races: number; help: number; goal: readonly number[] | null; slack: number; results?: readonly RacerResult[] }): Counted {
  const home = o.results?.find((x) => x.cat === who.cat), id = cfg.cats[who.cat], boxes = !!cfg.boxes, others = o.results?.filter((x) => !cfg.players.includes(x.cat)).map((x) => x.time).sort((a, b) => a - b) ?? [];
  const won = home && cfg.mode === 'timetrial' && o.goal ? o.goal.findIndex((t) => home.time <= t + o.slack) : -1, best = o.results && o.results.length > 1 ? o.results.find((x) => x.place === 1)?.time : undefined;
  return {
    version: VERSION, mode: boxes ? 'boxes' : cfg.mode, track: cfg.trackId, cc: cfg.cc, laps: boxes ? 0 : cfg.laps, mirror: cfg.mirror ? 1 : 0,
    humans: cfg.players.length, cat: isOwn(id) ? 'own' : id, races: step(o.races), hands: who.hands, help: o.help,
    ending: o.ending, place: home?.place ?? who.place, seconds: tenth(home?.time), best_lap: home?.lapTimes.length ? tenth(Math.min(...home.lapTimes)) : null, winner: tenth(best), robots: tenth(others[others.length >> 1]), medal: won < 0 ? 0 : 3 - won,
    reached: home ? 100 : boxes ? 0 : Math.min(100, Math.max(0, Math.round(who.reached * 100))), hits: Math.min(999, who.hits), falls: who.falls.slice(0, 24), slumps: who.slumps.slice(0, 40), ways: [...who.ways].slice(0, 24),
  };
}

/** The last line that left the house, for whoever wants to see one. */
export let last: Counted | null = null;
/** Off it goes. Nobody waits for an answer, and without internet it is simply gone. */
export function send(l: Counted): void {
  if (!COUNTER) return; last = l;
  try { void fetch(COUNTER, { method: 'POST', body: JSON.stringify(l), mode: 'no-cors', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => undefined); } catch { /* then not */ }
}
