// Fifty-Foot Kittens and Behind the Scenes, the town as a list of places. Every road is cut into stretches, and every stretch is somewhere: an avenue leads into a roundabout, behind it is a neighbourhood, behind that a market.
// THE RULE: take the cats out of the picture. Where does this street lead, who lives here, where do these cars come from, would anybody have built it so? Between two places there is always something that ends the one and begins
// the other (a cross street, a gate, a barrier, steps), never a blend. How each place looks is painted in kaiju_ground.ts; what can be knocked over in it stands here as rows of letters, so that the paint and the houses cannot part.

import type { Hex } from '../../core/types.ts';

export type What =
  // strips along the road (STRIPS in kaiju_ground.ts)
  | 'avenue' | 'park' | 'line' | 'span' | 'quay' | 'market' | 'marina' | 'forecourt' | 'gate' | 'toll' | 'track' | 'snacks' | 'press' | 'halt' | 'terminus' | 'hall' | 'mast' | 'deck' | 'pier' | 'studio' | 'terrace'
  // places with a plan of their own
  | 'cross' | 'circus' | 'quarter' | 'seats' | 'roof' | 'broken';
/**
 * One stretch: it begins where the one before it ends and goes on to `to` (distance along the road, in the direction one runs).
 * `arg`: avenue, line, span: 1 = the road ends ahead (a standing jam on the right, nothing comes towards one), 2 = it begins with a hole (the jam stands on the left, the right is empty), 3 = closed, no traffic at all.
 *        quay, broken, terminus: 1 = its edge, hole or buffers are ahead, -1 = they lie behind. marina: side of the sea (-1 left, 1 right). seats: which stand (its colours).
 * `word`: seats: letters laid out of white seats. `rows`: what can be knocked over, a line per row across the road, first row at `at`, the next ones `step` further (see `quarter` in kaiju_quarter.ts for the letters).
 */
export interface Place { to: number; what: What; arg?: number; word?: string; at?: number; rows?: string[]; step?: number }
export interface RoadPlan { edge: number; places: Place[] }
export type TownPlan = Record<string, RoadPlan>;

// Rows: a red, b blue, c green old house, t high-rise, f flats, o office, h town hall, s fish stall, v news vans, T tram stop, B buses. Lots where nobody has built: 1 park, 2 playground, 3 car park, 4 school yard, 5 football cage, 6 building site, 7 allotments; a dot = one of them.
export const FRONT: TownPlan = {
  street: { edge: 8.5, places: [
    { to: 24.6, what: 'avenue' }, { to: 27.8, what: 'cross' }, { to: 38.7, what: 'quarter', at: 30, rows: ['a7.b1', '7.c.a', '1b.7.'] }, { to: 41.9, what: 'cross' }, // Allotment Hill, where people have gardens
    { to: 105, what: 'avenue' }, { to: 118.2, what: 'circus' }, // the Grand Avenue, start and finish; Paw Circus, where the tanks have been told to wait
    { to: 137.4, what: 'quarter', at: 121, rows: ['a15b2.', '.t1.c4', 'b.1h..', '3.a5.t', '.c.6b7'] }, { to: 140.4, what: 'cross' }, // Old Town, between the two towers
    { to: 172, what: 'market', at: 146, rows: ['....s', 's....', '...s.'] }, { to: 175, what: 'cross' }, { to: 203, what: 'avenue' }, { to: 206, what: 'cross' }, { to: 235.7, what: 'quay', arg: 1 }, // market square, Harbour Street, north quay
  ] },
  town: { edge: 8.5, places: [
    { to: 16, what: 'quay', arg: -1 }, { to: 19, what: 'cross' }, { to: 68.9, what: 'avenue' }, { to: 71.9, what: 'cross' }, { to: 86.3, what: 'quarter', at: 74, rows: ['f6.o53', '.4t.2a', 'b13.f.', '5o.t6.'] }, // south quay, Downtown Avenue, Newtown
    { to: 89.3, what: 'cross' }, { to: 117, what: 'marina', arg: -1 }, { to: 120, what: 'cross' }, { to: 131, what: 'quarter', at: 122, rows: ['c1.2a', '3.b.7', 'a4.t.'] }, { to: 134, what: 'cross' }, // the marina, Lighthouse Row
    { to: 183, what: 'park' }, { to: 186, what: 'cross' }, { to: 196.8, what: 'quarter', at: 188, rows: ['5a.2t1', 'o3.b.4', '7.h6.c'] }, { to: 200, what: 'cross' }, { to: 234, what: 'avenue' }, { to: 237, what: 'cross' }, { to: 262, what: 'forecourt' }, // Park Avenue, Stadium Side, Stadium Road
  ] },
  bowl: { edge: 8.5, places: [
    { to: 35, what: 'forecourt', at: 20, rows: ['.s..v', 'v..s.'] }, { to: 41, what: 'gate' }, { to: 55, what: 'track' }, { to: 70, what: 'snacks', at: 58, rows: ['s..s.', '.s..s', '..s..'] }, { to: 104, what: 'seats', arg: 0, word: 'MEOW' },
    { to: 115, what: 'press', at: 108, rows: ['v....', '..v..'] }, { to: 146, what: 'seats', arg: 1, word: 'ZOOM' }, { to: 157, what: 'snacks', at: 150, rows: ['.s..s', 's..v.'] }, { to: 174, what: 'seats', arg: 2, word: '8:0' }, { to: 190, what: 'terrace' },
  ] },
  line: { edge: 8, places: [{ to: 24, what: 'halt' }, { to: 62, what: 'line', at: 42, rows: ['.T...', '.T...', '.T...'], step: 4.1 }, { to: 71, what: 'circus' }, { to: 99, what: 'line', arg: 1 }, { to: 104.5, what: 'broken', arg: 1 }] },
  lineb: { edge: 8, places: [{ to: 6, what: 'broken', arg: -1 }, { to: 24, what: 'line', arg: 2 }, { to: 33, what: 'circus' }, { to: 51, what: 'forecourt' }, { to: 98, what: 'terminus', arg: 1, at: 58, rows: ['...T.', '...T.'], step: 4.1 }, { to: 105.2, what: 'hall' }] },
  lane: { edge: 6.5, places: [{ to: 27, what: 'roof' }, { to: 172, what: 'mast' }, { to: 210, what: 'deck' }] },
  span: { edge: 9, places: [{ to: 7, what: 'broken', arg: -1 }, { to: 44, what: 'span', arg: 2 }, { to: 54, what: 'circus' }, { to: 107, what: 'span' }, { to: 115, what: 'toll' }, { to: 135.8, what: 'avenue' }, { to: 139, what: 'cross' }, { to: 150, what: 'quarter', at: 141.2, rows: ['47a1.', '1c.2b', 'b.6t5'] }, { to: 153, what: 'cross' }, { to: 180, what: 'avenue' }] },
  pier: { edge: 9, places: [{ to: 52, what: 'studio' }, { to: 140, what: 'pier' }] },
};
/** The same town at night, the other way round. */
export const BACK: TownPlan = {
  street: { edge: 8.5, places: [
    { to: 30, what: 'quay', arg: -1 }, { to: 33, what: 'cross' }, { to: 55, what: 'market' }, { to: 58, what: 'cross' }, { to: 65.4, what: 'quarter', at: 60, rows: ['1a.5c', 'b.4t7'] }, { to: 68.6, what: 'cross' }, { to: 92.8, what: 'avenue' }, { to: 96, what: 'cross' },
    { to: 110.4, what: 'quarter', at: 98, rows: ['a15b2.', '.t1.c4', 'b.1h..', '3.a5.t'] }, { to: 113.6, what: 'cross' }, { to: 122.8, what: 'circus' }, { to: 126, what: 'cross' }, { to: 137, what: 'quarter', at: 128, rows: ['6.o1.', 'f3.t5', '.2a.c'] }, { to: 140.2, what: 'cross' },
    { to: 179, what: 'avenue' }, { to: 182, what: 'cross' }, { to: 192.7, what: 'quarter', at: 184, rows: ['7.a1.b', 'c5.h..', '.1b.7t'] }, { to: 196, what: 'cross' }, { to: 240, what: 'avenue' },
  ] },
  town: { edge: 8.5, places: [
    { to: 20, what: 'forecourt' }, { to: 35, what: 'avenue' }, { to: 38, what: 'cross' }, { to: 45.3, what: 'quarter', at: 40, rows: ['f6.o53', '.4t.2a'] }, { to: 48.5, what: 'cross' }, { to: 83, what: 'park' }, { to: 86, what: 'cross' },
    { to: 100.2, what: 'quarter', at: 88, rows: ['7a.2t1', 'o3.b.4', '5.h6.c', 'a.1.o7'] }, { to: 103.4, what: 'cross' }, { to: 121, what: 'marina', arg: 1 }, { to: 124, what: 'cross' }, { to: 131.4, what: 'quarter', at: 126, rows: ['c1.2a', '3.b.7'] }, { to: 134.6, what: 'cross' },
    { to: 170, what: 'marina', arg: 1 }, { to: 173, what: 'cross' }, { to: 240, what: 'avenue' }, { to: 243, what: 'cross' }, { to: 259.2, what: 'quay', arg: 1 },
  ] },
  bowl: { edge: 8.5, places: [
    { to: 10, what: 'terrace' }, { to: 22, what: 'seats', arg: 2, word: 'O' }, { to: 34, what: 'snacks', at: 26, rows: ['.s..v', 'v..s.'] }, { to: 62, what: 'seats', arg: 1, word: 'PURR' }, { to: 77, what: 'snacks', at: 66, rows: ['s..s.', '.s..s', '..s..'] },
    { to: 108, what: 'seats', arg: 0, word: 'MEOW' }, { to: 120, what: 'press', at: 112, rows: ['v..s.', '..s.v'] }, { to: 132, what: 'seats', arg: 2, word: '8:0' }, { to: 146, what: 'track' }, { to: 152, what: 'gate' }, { to: 190, what: 'forecourt' },
  ] },
  line: { edge: 8, places: [{ to: 6, what: 'broken', arg: -1 }, { to: 20, what: 'line', arg: 2 }, { to: 29, what: 'circus' }, { to: 82, what: 'line', at: 34, rows: ['...T.', '...T.', '...T.'], step: 4.1 }, { to: 110, what: 'halt' }] },
  lineb: { edge: 8, places: [{ to: 7, what: 'hall' }, { to: 54, what: 'terminus', arg: -1 }, { to: 68, what: 'forecourt' }, { to: 77, what: 'circus' }, { to: 99, what: 'line', arg: 1 }, { to: 105.2, what: 'broken', arg: 1 }] },
  lane: { edge: 6.5, places: [{ to: 30, what: 'deck' }, { to: 90, what: 'mast' }] },
  span: { edge: 9, places: [{ to: 60, what: 'avenue', at: 26, rows: ['.T..v', '.T...'] }, { to: 68, what: 'toll', at: 66, rows: ['v...B'] }, { to: 121, what: 'span', at: 69.4, rows: ['..B..'] }, { to: 131, what: 'circus' }, { to: 168, what: 'span', arg: 1 }, { to: 175.2, what: 'broken', arg: 1 }] },
  pier: { edge: 9, places: [{ to: 80, what: 'pier' }, { to: 140, what: 'studio', at: 84, rows: ['a..b.', '..t..', '.c..a'] }] }, // they are being delivered
  piece: { edge: 8.5, places: [{ to: 5, what: 'broken', arg: -1 }, { to: 34, what: 'span', arg: 3 }, { to: 39, what: 'broken', arg: 1 }] }, // the piece of bridge that hangs from the ceiling
};
/** Which paint wears which places. They are shared by all roads; `Stretch` tells the paint by its tint which place it is. The time a graphics card needs to compile one grows much faster than its length: rather one more than one that can do everything. */
export const PAINTS: Record<string, What[]> = {
  ways: ['avenue', 'park', 'forecourt'], spans: ['line', 'span', 'toll', 'quay'], blocks: ['quarter'], turns: ['cross', 'circus', 'broken'], seats: ['seats', 'roof'], stalls: ['market', 'marina', 'snacks', 'terrace'], boards: ['mast', 'deck', 'pier', 'studio'], halls: ['gate', 'track', 'press', 'halt', 'terminus', 'hall'],
};
export interface Stretch extends Place { road: string; mat: string; tint: Hex; edge: number; from: number; last: boolean }
/** All stretches of a plan, in order. */
export function stretches(plan: TownPlan): Stretch[] {
  const list = Object.entries(plan).flatMap(([road, r]) => r.places.map((p, i) => ({ ...p, road, edge: r.edge, last: i === r.places.length - 1, from: i ? r.places[i - 1].to : 0, mat: Object.keys(PAINTS).find((m) => PAINTS[m].includes(p.what))!, tint: '#ffffff' as Hex })));
  for (const m of Object.keys(PAINTS)) list.filter((s) => s.mat === m).forEach((s, i, all) => { s.tint = `#${(255 - i * Math.min(20, Math.floor(200 / all.length))).toString(16).padStart(2, '0').repeat(3)}` as Hex; });
  return list;
}
