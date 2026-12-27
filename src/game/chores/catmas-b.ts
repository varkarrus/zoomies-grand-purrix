// The slip of Boxing Day. How items work and where numbers come from: ../chores.ts, first comment.
// The box says "(cat will prefer this box)", the last page of the book lies on the hearth, wrapping paper lies ankle-deep under the table, and the snowmen are skittles.
import type { Chore } from '../chores.ts';

export const when = 'leftovers';
export const slip: Chore[] = [
  { id: 'story', text: 'Skipped to the end. There was fish', short: 'The last page', kind: 'sardine', route: 'story' },
  { id: 'train', text: 'Missed the tidying. I was on a train', short: 'The toy train', kind: 'route', route: 'train' },
  { id: 'snowmen', text: '6 snowmen did not make it to lunch', short: 'Snowmen', kind: 'knock', n: 6, prop: 'pin' }, // six stand in the lane under the windows, two more outside in the snow
  { id: 'cattree', text: 'Used the cat tree. Prefer the box', short: 'The new cat tree', kind: 'route', route: 'cattree' },
  { id: 'lights', text: 'Untangled 150 cats of fairy lights', short: 'Fairy lights', kind: 'rail', cats: 150 }, // twice down the cable; the satin ribbon counts as well
  { id: 'boxing', text: 'Boxing Day: 6 purrfect vaults. I won', short: 'Purrfect vaults', kind: 'purrfect', n: 6 },
];
