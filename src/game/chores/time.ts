// Time Flies: the slip. How items work and where the numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'yes';
export const slip: Chore[] = [
  { id: 'crater', text: 'The floor was lava. It really was', short: 'Across the crater', kind: 'route', route: 'crater' },
  { id: 'dippy', text: 'Slid down a dinosaur (concrete)', short: 'The slide', kind: 'route', route: 'dippy' },
  { id: 'belly', text: 'Napped 4 seconds under a dinosaur', short: 'Under the belly', kind: 'nap', seconds: 4, route: 'belly' },
  { id: 'exhibits', text: 'Improved 9 exhibits', short: 'Priceless things', kind: 'knock', n: 9 },
  { id: 'air', text: 'Time flew. So did I, for 3 seconds', short: 'One long flight', kind: 'air', seconds: 3 },
  { id: 'splash', text: 'Swam in the lake, twice, on purpose', short: 'Swimming', kind: 'splash', n: 2 },
];
