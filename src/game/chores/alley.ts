// The slips of the Alley Cup. How items work and where numbers come from: ../chores.ts, first comment.
// \u00a0 is a space that keeps two words together: a text that needs two lines should break where one would breathe.
import type { Chore } from '../chores.ts';

export const ALLEY: Record<string, Chore[]> = {
  // A night out. The lucky cat stands over the pond (TAP PAW FOR LUCK), the two hoardings are the scratch cards (SCRATCH & WIN), then dinner at the noodle bar, then LASER TAG.
  alley: [
    { id: 'pond', text: 'Jumped\u00a0in\u00a0the\u00a0pond for\u00a0good\u00a0luck', short: 'The pond', kind: 'splash', n: 1 },
    { id: 'paw', text: 'Shook hands with the lucky cat', short: 'The lucky cat', kind: 'route', route: 'paw' },
    { id: 'cards', text: 'Scratched both cards. Won nothing', short: 'Scratch & Win', kind: 'route', route: 'billboard' },
    { id: 'wok', text: 'Was stir-fried, briefly', short: 'The wok', kind: 'route', route: 'wok' },
    { id: 'hats', text: 'Crossed\u00a0the\u00a0noodle\u00a0bar by\u00a0hat', short: 'Three hats', kind: 'route', route: 'tightrope' },
    { id: 'dot', text: 'Beat the red dot at laser tag', short: 'The red dot', kind: 'dot' },
  ],
  // The librarian has put up notices about most of this: QUIET, DRAWERS ARE NOT STAIRS, DO NOT JUMP ON THE CHANDELIER, DO NOT TOUCH. The dot is exhibit C (ESCAPED).
  library: [
    { id: 'tiptoe', text: 'Did one whole lap on tiptoe', short: 'Nothing fell over', kind: 'good' },
    { id: 'drawers', text: 'Found out that drawers are stairs', short: 'The drawers', kind: 'route', route: 'drawers' },
    { id: 'candles', text: 'Put out all the candles for safety', short: 'Candles', kind: 'knockAll', prop: 'candle' },
    { id: 'chandelier', text: 'Sat on the chandelier for 5 seconds', short: 'The chandelier', kind: 'nap', seconds: 5, route: 'chandelier' },
    { id: 'cuckoo', text: 'Filled in for the cuckoo', short: 'The cuckoo', kind: 'route', route: 'cuckoo' },
    { id: 'dot', text: 'Caught the red dot. Long overdue', short: 'The red dot', kind: 'dot' },
  ],
  // A commuter's day. The first two are one ride: stay on past your stop and a chute takes you to LOST PROPERTY. RAT RACE is a station, and DOGS USE BUS.
  subway: [
    { id: 'asleep', text: 'Napped 10 seconds. Missed my stop', short: 'Asleep on a train', kind: 'nap', seconds: 10, route: 'missed' },
    { id: 'lost', text: 'Was handed in as lost property', short: 'Lost property', kind: 'route', route: 'missed' },
    { id: 'bus', text: 'Took the bus like a dog', short: 'The bus', kind: 'route', route: 'bus' },
    { id: 'cases', text: 'Looked for fish in 12 suitcases', short: 'Suitcases', kind: 'knock', n: 12, prop: 'case' },
    { id: 'rats', text: 'Ran the rat race. Still a cat', short: 'The rat race', kind: 'route', route: 'ratrun' },
    { id: 'roof', text: 'Changed trains on the roof', short: 'Roof to roof', kind: 'route', route: 'roof' },
  ],
  // The inspector calls. The cement below the first ramp counts as water. How many lunch boxes there are is left to chance (two to nine so far): never ask for all of them.
  scaffold: [
    { id: 'cement', text: 'Signed the wet cement', short: 'The wet cement', kind: 'splash', n: 1 },
    { id: 'lunch', text: 'Invited myself to 3 lunches', short: 'Lunch boxes', kind: 'knock', n: 3, prop: 'lunch' },
    { id: 'girder', text: 'Hitched a ride on a girder', short: 'The girder', kind: 'route', route: 'beam' },
    { id: 'cattree', text: 'Approved\u00a0the\u00a0tower as\u00a0a\u00a0cat\u00a0tree', short: 'The cat tree', kind: 'route', route: 'claw' },
    { id: 'crane', text: 'Ran out of crane. Kept going', short: 'The crane', kind: 'route', route: 'arm' },
    { id: 'pigeons', text: 'Joined the pigeons for 8 seconds', short: 'With the pigeons', kind: 'air', seconds: 8 },
  ],
};
