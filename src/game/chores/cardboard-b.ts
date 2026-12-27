// The slip of Reduce, Reuse, Reverse. How items work and where numbers come from: ../chores.ts, first comment.
// The night before the bins. The marble lift is for whoever runs past the ramp at the end of Main Street; the dive starts where the runway on the shelf ends; the boats on the pond are newspaper.
// Three washing-up sponges throw cats about, one on each of three side ways: before the dragon's tail (it is the way up to its back), in the last paper boat, and on the shoe box.
import type { Chore } from '../chores.ts';

export const when = 'bin night';
export const slip: Chore[] = [
  { id: 'lift', text: 'Missed on purpose. The lift is nice', short: 'The marble lift', kind: 'route', route: 'lift' },
  { id: 'dominoes', text: '12 dominoes fell. I only pushed one', short: 'Dominoes', kind: 'knock', n: 12, prop: 'domino' },
  { id: 'sky', text: 'Pushed something off a shelf. Myself', short: 'Dived off a shelf', kind: 'route', route: 'dive' },
  { id: 'pond', text: 'Took a paper boat. Read the floor', short: 'The paper boats', kind: 'route', route: 'boats' },
  { id: 'dragon', text: 'Parked on a dragon for 5 seconds', short: 'Sat on the dragon', kind: 'nap', seconds: 5, route: 'back' },
  { id: 'sponges', text: 'Used 5 sponges. Washed up nothing', short: 'Bouncy sponges', kind: 'bounce', n: 5 },
];
