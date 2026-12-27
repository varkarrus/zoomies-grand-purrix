// The slip of Return Ticket. How items work and where numbers come from: ../chores.ts, first comment.
// The way home from work, half past eleven. Two of the three escalators are asleep or go down, SMALL PARCELS is a chute out of Lost Property, and the road runs through a picture house.
import type { Chore } from '../chores.ts';

export const when = 'half past bed';
export const slip: Chore[] = [
  { id: 'castles', text: 'Flattened 4 castles. It is MY litter', short: 'Sandcastles', kind: 'knock', n: 4, prop: 'castle' }, // there are six in Litter Square, and they get up again
  { id: 'escalator', text: 'Took the one\u00a0escalator that was up', short: 'The escalator', kind: 'route', route: 'steps' },
  { id: 'parcel', text: 'Small parcels only. I breathed in', short: 'Small parcel', kind: 'route', route: 'rats' },
  { id: 'dot', text: 'Caught the last\u00a0red\u00a0dot of the night', short: 'The red dot', kind: 'dot' },
  { id: 'work', text: 'Went to work and\u00a0back in\u00a045\u00a0seconds', short: 'A lap in 0:45', kind: 'lap', seconds: 45 },
  { id: 'vaults', text: 'Did 6 purrfect vaults. Mind the cat', short: 'Purrfect vaults', kind: 'purrfect', n: 6 },
];
