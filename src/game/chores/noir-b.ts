// The slip of Case Closed. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'once it dried';
export const slip: Chore[] = [
  { id: 'washing', text: 'Went home along the washing', short: 'Along the washing', kind: 'route', route: 'washing' },
  { id: 'kitchen', text: 'Followed the fish. It was delicious', short: 'Followed the fish', kind: 'route', route: 'kitchen' },
  { id: 'marquee', text: 'Saw the film from above', short: 'Film from above', kind: 'route', route: 'marquee' },
  { id: 'brolly', text: 'Tested the umbrella. 3 times', short: 'Umbrella tests', kind: 'bounce', n: 3 },
  { id: 'line', text: 'Tried on the washing for 150 cats', short: 'On the washing', kind: 'rail', cats: 150 },
  { id: 'lap', text: 'Case closed in 42 seconds. Again', short: 'A lap in 0:42', kind: 'lap', seconds: 42 },
];
