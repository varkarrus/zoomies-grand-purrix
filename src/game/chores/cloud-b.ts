// The slip of Silver Lining. How items work and where numbers come from: ../chores.ts, first comment.
// Three things about somebody who is asleep (her tail, her breath, her piggy banks), two about the bean farm, and one about the runway that ends in the air.
import type { Chore } from '../chores.ts';

export const when = 'past bedtime';
export const slip: Chore[] = [
  { id: 'tail', text: 'Ran down her tail. She twitched', short: 'Her tail', kind: 'route', route: 'tail' },
  { id: 'returned', text: 'Was returned to sender, by air', short: 'Return to sender', kind: 'route', route: 'returns' },
  { id: 'slide', text: 'Slid down the vine with claws out', short: 'The vine', kind: 'route', route: 'slide' },
  { id: 'rope', text: 'Walked a rope 80 m up. Slept well', short: 'The rope', kind: 'route', route: 'rope' },
  { id: 'piggies', text: 'Broke 3 piggy banks. Quietly', short: 'Piggy banks', kind: 'knock', n: 3, prop: 'piggy' },
  { id: 'breath', text: 'Hung in her breath for 6 seconds', short: 'Her breath', kind: 'air', seconds: 6 },
];
