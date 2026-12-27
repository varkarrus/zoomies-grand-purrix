// The slip of Needle Drop. How items work and where numbers come from: ../chores.ts, first comment.
// The club is shut, the humans think the noise is the neighbours. The laser is not on here: it only comes out for the last lap.
import type { Chore } from '../chores.ts';

export const when = '45 rpm';
export const slip: Chore[] = [
  { id: 'crowd', text: 'Was carried over everybody’s heads', short: 'Over the crowd', kind: 'route', route: 'crowd' },
  { id: 'cans', text: 'Found the sardine in the headphones', short: 'In the headphones', kind: 'sardine', route: 'cans' },
  { id: 'arm', text: 'Walked up the arm. It was playing', short: 'Up the long arm', kind: 'route', route: 'arm' },
  { id: 'singles', text: 'Knocked over 11 singles, all hits', short: 'Singles, tipped', kind: 'knock', n: 11, prop: 'single' },
  { id: 'meters', text: 'Ran 45 cats along the walls', short: 'Along the walls', kind: 'wall', cats: 45 },
  { id: 'dot', text: 'Caught one of the lights: the red', short: 'The red light', kind: 'dot' },
];
