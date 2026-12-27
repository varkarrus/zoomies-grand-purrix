// What golden sardines buy: nothing useful whatsoever. All of it is only for the eyes, so records stay honest.
import { WAYS } from './ways.ts';

export interface SillyThing { id: string; /** Tins it takes. */ at: number; name: string; line: string }
/** The last one took every tin there was when the game came out. Tins that come later must not raise its price: whoever wears it keeps it. */
export const SILLY: readonly SillyThing[] = [
  { id: 'heads', at: 4, name: 'Big heads', line: 'For bigger thoughts.' },
  { id: 'long', at: 10, name: 'Long cats', line: 'Long cat is long.' },
  { id: 'ink', at: 18, name: 'Pen and ink', line: 'The colours are having a nap.' },
  { id: 'kittens', at: 28, name: 'Kittens', line: 'Everybody is ten weeks old again.' },
  { id: 'party', at: 40, name: 'Confetti paws', line: 'Every landing is somebody\u2019s birthday.' },
  { id: 'gold', at: 54, name: 'Golden cats', line: 'Nobody can pick them up any more.' },
  { id: 'tv', at: 70, name: 'Old television', line: 'The picture is better if somebody holds the aerial.' },
  { id: 'copies', at: 88, name: 'Copycats', line: 'There is only one cat. There are eight of it.' },
  { id: 'hat', at: 136, name: 'The tin', line: 'It is a hat now. It smells.' },
];

/** Tins on a track, and on all of them. */
export const tins = (trackId: string): number => WAYS[trackId] ?? 0;
export const ALL_TINS = Object.values(WAYS).reduce((a, b) => a + b, 0);
export const price = (s: SillyThing): number => s.at;
/** What the tin just found has paid for, if anything. */
export const bought = (found: number): SillyThing | null => SILLY.find((s) => price(s) === found) ?? null;
/** Which of them are on: chosen, and paid for. */
export const sillyOn = (chosen: readonly string[], found: number): ReadonlySet<string> => new Set(SILLY.filter((s) => chosen.includes(s.id) && found >= price(s)).map((s) => s.id));
