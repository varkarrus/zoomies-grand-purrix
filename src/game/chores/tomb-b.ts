// The slip of Curse You Later. How items work and where the numbers come from: ../chores.ts, first comment.
// The gate at the top of the steps says SUN CLOSED TODAY, and its boat lies at the pier. Somebody took the golden mouse, hence the curse; the cat curses back.
// The balls of yarn she has lost roll through the well one behind the other. On the slide the sand flows down, but not on the gold beside it.
import type { Chore } from '../chores.ts';

export const when = 'noon, but dark';
export const slip: Chore[] = [
  { id: 'boat', text: 'The sun was closed. Took its boat', short: 'The sun\u2019s boat', kind: 'route', route: 'barque' },
  { id: 'goblets', text: 'Cursed 8 goblets back. All fell over', short: 'Cursed goblets', kind: 'knock', n: 8, prop: 'goblet' },
  { id: 'sand', text: 'The sand goes down. I took the gold', short: 'Gold on the slide', kind: 'route', route: 'gilt' },
  { id: 'yarn', text: 'Crossed the well on yarn. As cats do', short: 'Yarn in the well', kind: 'route', route: 'raft' },
  { id: 'lotus', text: 'A flower threw me at a sardine', short: 'The lotus sardine', kind: 'sardine', route: 'lotus' },
  { id: 'curse', text: 'Outran the curse in 48 seconds', short: 'A lap in 0:48', kind: 'lap', seconds: 48 },
];
