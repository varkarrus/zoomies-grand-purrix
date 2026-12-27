// The slip of Raining Cats. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'raining';
export const slip: Chore[] = [
  { id: 'marquee', text: 'Stole the show. Kept the letters', short: 'Stole the show', kind: 'route', route: 'marquee' },
  { id: 'slot', text: 'No way up. I went up', short: 'No way up', kind: 'route', route: 'slot' },
  { id: 'yard', text: 'Came in through the kitchen', short: 'By the kitchen', kind: 'route', route: 'yard' },
  { id: 'hats', text: 'Asked 4 hats some hard questions', short: 'Hats questioned', kind: 'knock', n: 4, prop: 'hatbox' },
  { id: 'line', text: 'Hung out with the washing, 120 cats', short: 'With the washing', kind: 'rail', cats: 120 },
  { id: 'lap', text: 'Case closed in 40 seconds', short: 'A lap in 0:40', kind: 'lap', seconds: 40 },
];
