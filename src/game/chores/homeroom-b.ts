// The slip of Last Bell. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'half past five';
export const slip: Chore[] = [
  { id: 'power', text: 'Ran along the power line. Uphill', short: 'Up the power line', kind: 'route', route: 'power' },
  { id: 'banister', text: 'Polished the banister. By sitting', short: 'Down the banister', kind: 'route', route: 'banister' },
  { id: 'drop', text: 'Fell in on the science class', short: 'Science class', kind: 'route', route: 'drop' },
  { id: 'books', text: 'Tidied 5 textbooks. Onto the floor', short: 'Textbooks tidied', kind: 'knock', n: 5, prop: 'book' },
  { id: 'rail', text: 'Kept off the ground for 200 cats', short: 'Off the ground', kind: 'rail', cats: 200 },
  { id: 'lap', text: 'Was home in 43 seconds. For dinner', short: 'A lap in 0:43', kind: 'lap', seconds: 43 },
];
