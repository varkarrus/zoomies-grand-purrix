// The slip of Catlantis. How items work and where numbers come from: ../chores.ts, first comment.
// The board on the pier says NO DIVING WITHOUT BUBBLE, so the first item is the one thing a cat will not have read. Four parasols stand in the bay: eight bounces are two visits.
import type { Chore } from '../chores.ts';

export const when = 'bath time';
export const slip: Chore[] = [
  { id: 'swim', text: 'Dived without bubble. Sign was wet', short: 'No bubble', kind: 'splash', n: 1 },
  { id: 'parasols', text: 'Bounced on 8 parasols. None closed', short: 'Parasols', kind: 'bounce', n: 8 },
  { id: 'nest', text: 'Kept the lookout’s golden sardine', short: 'The lookout’s fish', kind: 'sardine', route: 'nest' },
  { id: 'litter', text: 'Found the ship’s litter box. Used it', short: 'The ship’s litter', kind: 'route', route: 'litter' },
  { id: 'vases', text: 'Broke 4 vases older than the humans', short: 'Old vases', kind: 'knock', n: 4, prop: 'vase' },
  { id: 'flew', text: 'Flew for 6 seconds, under water', short: 'Flew, under water', kind: 'air', seconds: 6 },
];
