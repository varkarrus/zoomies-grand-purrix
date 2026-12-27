// The slip of Midnight Snack. How items work and where the numbers come from: ../chores.ts, first comment.
// The flour store behind the kitchen is where the dumb waiter puts people out; its sign says LOST PROPERTY (dishes only). The winch is for cheeses on their way home.
import type { Chore } from '../chores.ts';

export const when = 'past midnight';
export const slip: Chore[] = [
  { id: 'winch', text: 'Took the cheese lift. Was no cheese', short: 'Up with the cheese', kind: 'route', route: 'winch' },
  { id: 'lost', text: 'Slept 5 seconds among lost dishes', short: 'Lost property', kind: 'nap', seconds: 5, route: 'dumb waiter' },
  { id: 'tuns', text: 'Looked after the wine. Found a fish', short: 'Fish on the tuns', kind: 'sardine', route: 'tuns' },
  { id: 'quiet', text: 'Tiptoed. 25 things fell over anyway', short: 'On tiptoe', kind: 'knock', n: 25 },
  { id: 'purrfect', text: 'Purrfected 12 vaults. Woke nobody', short: '12 quiet vaults', kind: 'purrfect', n: 12 },
  { id: 'lap', text: 'Was back in bed in 48 seconds', short: 'Back in bed', kind: 'lap', seconds: 48 },
];
