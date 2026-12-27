// The slip of The Tail End. How items work and where numbers come from: ../chores.ts, first comment.
// The nap is on the king's coach, as in front, but one comes to it over the red carpet: the way 'coach' is open on every lap.
import type { Chore } from '../chores.ts';

export const when = 'ever before';
export const slip: Chore[] = [
  { id: 'garland', text: 'Took down the party lights. By foot', short: 'The party lights', kind: 'route', route: 'garland' },
  { id: 'county', text: 'Leapt over a county. A small one', short: 'Over the county', kind: 'route', route: 'county' },
  { id: 'coach', text: 'Slept 3 seconds on the red carpet', short: 'The red carpet', kind: 'nap', seconds: 3, route: 'coach' },
  { id: 'boots', text: 'Put away 9 boots. On their sides', short: 'Boots, put away', kind: 'knock', n: 9, prop: 'boot' },
  { id: 'wire', text: 'Sent myself home by telegram', short: 'Sent by telegram', kind: 'route', route: 'wire' },
  { id: 'lap', text: 'Took the whole tale back in 0:45', short: 'A lap in 0:45', kind: 'lap', seconds: 45 },
];
