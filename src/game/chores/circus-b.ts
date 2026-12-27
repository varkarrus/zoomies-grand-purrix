// The slip of The Show Must Go Wrong. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'lights out';
export const slip: Chore[] = [
  { id: 'under', text: 'Under the seats, without looking up', short: 'Under the seats', kind: 'route', route: 'under' },
  { id: 'cannon', text: 'Put the cannon back. From the inside', short: 'Back by cannon', kind: 'route', route: 'cannon' },
  { id: 'coats', text: 'Searched the coats. Found nine naps', short: 'Over the coats', kind: 'route', route: 'coats' },
  { id: 'wire', text: 'Crossed 60 cats of wire in the dark', short: 'Dark high wire', kind: 'rail', cats: 60 },
  { id: 'evidence', text: 'Tampered with the evidence 12 times', short: 'Evidence moved', kind: 'knock', n: 12 },
  { id: 'lap', text: 'Solved it in 38 seconds', short: 'A lap in 0:38', kind: 'lap', seconds: 38 },
];
