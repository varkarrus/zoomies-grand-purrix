// The slip of Good Mourning. How items work and where numbers come from: ../chores.ts, first comment.
// Seven in the morning, and nobody has been to bed. Pears stand on the breakfast table, the jam that throws cats into the landscape is on the same table, and the bell rope (the only rail here) begins at the end of the loft.
import type { Chore } from '../chores.ts';

export const when = 'sunrise';
export const slip: Chore[] = [
  { id: 'field', text: 'Took breakfast out to the country', short: 'Breakfast outdoors', kind: 'route', route: 'country' },
  { id: 'trellis', text: 'Climbed in like a burglar. My house', short: 'Up the trellis', kind: 'route', route: 'trellis' },
  { id: 'tray', text: 'Walked on the breakfast tray', short: 'On the tray', kind: 'route', route: 'chandeliers' },
  { id: 'books', text: 'Put 5 books on the floor to dry', short: 'The books', kind: 'knock', n: 5, prop: 'book' },
  { id: 'rail', text: 'Went 100 cats down the bell rope', short: 'On the rope', kind: 'rail', cats: 100 },
  { id: 'dot', text: 'Caught the red dot. It was a sunbeam', short: 'The red dot', kind: 'dot' },
];
