// The slip of Dark Side of the Mew. How items work and where the numbers come from: ../chores.ts, first comment.
// Night on the small planet, and gravity is out of order: at half weight one stays up longer than one meant to.
import type { Chore } from '../chores.ts';

export const when = 'dark, as always';
export const slip: Chore[] = [
  { id: 'bus', text: 'Took the night bus. To the moon', short: 'The night bus', kind: 'route', route: 'moon' },
  { id: 'slabs', text: 'Used the road that had come off', short: 'The loose road', kind: 'route', route: 'slabs' },
  { id: 'saucer', text: 'Ate on a saucer. A flying one', short: 'Saucer sardine', kind: 'sardine', route: 'saucers' },
  { id: 'things', text: 'Dropped 10 things. They took ages', short: 'Slow falls', kind: 'knock', n: 10 },
  { id: 'air', text: 'Fell for 1.8 seconds. Very slowly', short: 'Out of order', kind: 'air', seconds: 1.8 },
  { id: 'lap', text: 'Once round the dark in 45 seconds', short: 'A lap in 0:45', kind: 'lap', seconds: 45 },
];
