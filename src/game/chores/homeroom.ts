// The slip of Homeroom Stretch. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'half past eight';
export const slip: Chore[] = [
  { id: 'hedge', text: 'Took the short way up. It is steep', short: 'The short way', kind: 'route', route: 'hedge' },
  { id: 'sushi', text: 'Went round with the sushi. Unpaid', short: 'Round with sushi', kind: 'route', route: 'sushi' },
  { id: 'power', text: 'The power is out. I was on it', short: 'The power line', kind: 'route', route: 'power' },
  { id: 'books', text: 'Read 5 textbooks. With one paw', short: 'Textbooks read', kind: 'knock', n: 5, prop: 'book' },
  { id: 'air', text: 'Left school by air, for 4 seconds', short: 'Left by air', kind: 'air', seconds: 4 },
  { id: 'lap', text: 'Was in and out in 42 seconds', short: 'A lap in 0:42', kind: 'lap', seconds: 42 },
];
