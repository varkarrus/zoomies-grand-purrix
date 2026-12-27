// The slip of Second Opinion. How items work and where numbers come from: ../chores.ts, first comment.
// Night shift. The clock in the waiting room has not moved since the front. The glass pipe is for samples, the lift is weighed out for one cat, and the flex belongs to the operating lamp.
import type { Chore } from '../chores.ts';

export const when = 'still 4:44';
export const slip: Chore[] = [
  { id: 'samples', text: 'Took the sample pipe. Result: cat', short: 'The sample pipe', kind: 'route', route: 'samples' },
  { id: 'duct', text: 'The noise in the duct was me', short: 'The air duct', kind: 'route', route: 'duct' },
  { id: 'dishes', text: 'Woke the ward with 4 metal dishes', short: 'Metal dishes', kind: 'knock', n: 4, prop: 'kidneydish' },
  { id: 'lift', text: 'The lift takes one cat. It took me', short: 'The lift', kind: 'route', route: 'lift' },
  { id: 'theatre', text: 'Went to theatre by lamp. Nobody sang', short: 'Down the lamp flex', kind: 'route', route: 'flex' },
  { id: 'lap', text: 'Got a second opinion in 45 seconds', short: 'A lap in 0:45', kind: 'lap', seconds: 45 },
];
