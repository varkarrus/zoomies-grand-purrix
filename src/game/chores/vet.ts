// The slip of Silent Pill. How items work and where numbers come from: ../chores.ts, first comment.
// This time the humans have only gone to park the car. The pillboxes stand on the shelves and the beds, and the drip rail begins on top of the kibble.
import type { Chore } from '../chores.ts';

export const when = '4:44, on the dot';
export const slip: Chore[] = [
  { id: 'chairs', text: 'Hid under the chairs until called', short: 'Under the chairs', kind: 'route', route: 'chairs' },
  { id: 'desk', text: 'Ran the front desk for 5 seconds', short: 'Ran the front desk', kind: 'nap', seconds: 5, route: 'counter' },
  { id: 'laundry', text: 'Went through the wash. Voluntarily', short: 'Through the wash', kind: 'route', route: 'wash' },
  { id: 'pills', text: 'Took 8 pillboxes. Off the shelf', short: 'Took the pills', kind: 'knock', n: 8, prop: 'pillbox' },
  { id: 'drip', text: 'Rode 90 cats down the drip rail', short: 'On the drip', kind: 'rail', cats: 90 },
  { id: 'dot', text: 'Showed the doctor the red dot', short: 'The red dot', kind: 'dot' },
];
