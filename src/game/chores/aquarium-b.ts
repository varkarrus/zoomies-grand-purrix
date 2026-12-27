// The slip of Feeding Time. How items work and where numbers come from: ../chores.ts, first comment.
// Opening hours. The visitors are fish in bowls, the feeding bucket runs on a cable over the tank, and the whale hangs where it always hung.
import type { Chore } from '../chores.ts';

export const when = 'opening hours';
export const slip: Chore[] = [
  { id: 'bucket', text: 'Went along with the herring', short: 'The bucket', kind: 'route', route: 'bucket' },
  { id: 'whale', text: 'Climbed on the whale. Said thank you', short: 'The whale', kind: 'route', route: 'backbone' },
  { id: 'bowling', text: 'Got a strike. 8 skittles, one cat', short: 'A strike', kind: 'knock', n: 8, prop: 'skittle' },
  { id: 'lanterns', text: 'Tested all three jellyfish. Springy', short: 'The jellyfish', kind: 'route', route: 'lanterns' },
  { id: 'glass', text: 'Left paw prints on the ceiling', short: 'The ceiling', kind: 'route', route: 'glass' },
  { id: 'dot', text: 'Caught the red dot (variable)', short: 'The red dot', kind: 'dot' },
];
