// The slip of Barley There. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'milking time';
export const slip: Chore[] = [
  { id: 'milk', text: 'Went to the village with the milk', short: 'With the milk', kind: 'route', route: 'milk run' },
  { id: 'bell', text: 'Rang the church bell. By climbing it', short: 'The bell rope', kind: 'route', route: 'bell rope' },
  { id: 'fog', text: 'Was fog for 8 seconds. In the lane', short: 'Being fog', kind: 'nap', seconds: 8, route: 'hollow' },
  { id: 'strings', text: 'Found the fish. Strings attached', short: 'Fish on strings', kind: 'sardine', route: 'strings' },
  { id: 'pots', text: 'Repotted 6 flowers. Onto the road', short: 'Flowers repotted', kind: 'knock', n: 6, prop: 'pot' },
  { id: 'air', text: 'Trusted the hay wagon. For 2 seconds', short: 'Trusted the hay', kind: 'air', seconds: 2 },
];
