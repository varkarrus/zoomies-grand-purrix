// The slip of Second Breakfast. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'elevenses';
export const slip: Chore[] = [
  { id: 'waiter', text: 'Rode with the dishes. Was no dish', short: 'With the dishes', kind: 'route', route: 'dumb waiter' },
  { id: 'gully', text: 'Took part in the cheese rolling', short: 'Cheese rolling', kind: 'route', route: 'gully' },
  { id: 'sausage', text: 'Slid 15 cats along the sausages', short: 'Along the sausage', kind: 'rail', cats: 15 },
  { id: 'gravy', text: 'Found the fish. On top of the gravy', short: 'Fish on the gravy', kind: 'sardine', route: 'tuns' },
  { id: 'hall', text: 'Tidied 20 things in the hall. Down', short: 'The hall, tidied', kind: 'knock', n: 20 },
  { id: 'lap', text: 'Was back for breakfast in 40 seconds', short: 'Back for breakfast', kind: 'lap', seconds: 40 },
];
