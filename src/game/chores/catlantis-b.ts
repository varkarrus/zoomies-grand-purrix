// The slip of Catlantis Rising. How items work and where numbers come from: ../chores.ts, first comment.
// The cellar under the temple says NOTHING IN HERE outside and LOST AND FOUND (MOSTLY FOUND) inside. Without a last lap the city stays down and Purrseidon asleep.
import type { Chore } from '../chores.ts';

export const when = 'high tide';
export const slip: Chore[] = [
  { id: 'cellar', text: 'Found the lost and found. Kept it', short: 'Lost and found', kind: 'route', route: 'cellar' },
  { id: 'jellies', text: 'Stepped on 3 jellyfish. They began', short: 'Three jellyfish', kind: 'route', route: 'jellies' },
  { id: 'fish', text: 'Took the fishmonger’s golden sardine', short: 'Fresh fish', kind: 'sardine', route: 'town' },
  { id: 'goblets', text: 'Cleared a god’s table. 3 goblets', short: 'A god’s table', kind: 'knock', n: 3, prop: 'goblet' },
  { id: 'tricks', text: 'Showed 8 tricks to a sleeping god', short: 'Tricks for a god', kind: 'tricks', n: 8 },
  { id: 'parasols', text: 'Crossed the bay. Paws stayed dry', short: 'Across the bay', kind: 'route', route: 'parasols' },
];
