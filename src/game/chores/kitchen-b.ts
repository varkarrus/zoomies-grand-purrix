// Leftovers: the slip. How items work and where the numbers come from: ../chores.ts, first comment.
// Dinner for eleven, cooked for forty. The milk by the cooker says NO SWIMMING (it has turned). Bounces: the foam in front of the sink and the pudding on the trolley.
// The sardine lies on the way below the dining table; the kettle on the borrowed cooker blows cats across the milk to the sink.
import type { Chore } from '../chores.ts';

export const when = 'after dinner';
export const slip: Chore[] = [
  { id: 'milk', text: 'Swam in the milk. Drank the evidence', short: 'In the milk', kind: 'splash', n: 1 },
  { id: 'bounce', text: 'Bounced 10 times. Dinner stayed down', short: 'After-dinner sport', kind: 'bounce', n: 10 },
  { id: 'sardine', text: 'Leftovers: 1 sardine. Now: none', short: 'The leftovers', kind: 'sardine', route: 'under' },
  { id: 'kettle', text: 'The kettle boiled. I left with it', short: 'The kettle\u2019s steam', kind: 'route', route: 'steam' },
  { id: 'glasses', text: 'Did 5 glasses. You do the rest', short: 'Glasses done', kind: 'knock', n: 5, prop: 'glass' },
  { id: 'ironing', text: 'Ironed myself. Still fluffy', short: 'The ironing board', kind: 'route', route: 'ironing' },
];
