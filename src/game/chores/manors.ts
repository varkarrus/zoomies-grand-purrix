// The slip of Bad Manors. How items work and where numbers come from: ../chores.ts, first comment.
// The humans here have been out since 1503, but the cat keeps its list all the same. Goblets stand on the table, and the flower is at the far end of the roof.
import type { Chore } from '../chores.ts';

export const when = 'midnight';
export const slip: Chore[] = [
  { id: 'painting', text: 'Went for a walk in the painting', short: 'In the painting', kind: 'route', route: 'painting' },
  { id: 'lamps', text: 'Came to dinner by chandelier', short: 'By chandelier', kind: 'route', route: 'chandeliers' },
  { id: 'goblets', text: 'Cleared 4 goblets off the table', short: 'The goblets', kind: 'knock', n: 4, prop: 'goblet' },
  { id: 'crumbs', text: 'Dozed 5 seconds under the table', short: 'Under the table', kind: 'nap', seconds: 5, route: 'underTable' },
  { id: 'flower', text: 'Flew 2 seconds into a flower’s mouth', short: 'Into the flower', kind: 'air', seconds: 2 },
  { id: 'dot', text: 'Woke the Lord with the red dot', short: 'The red dot', kind: 'dot' },
];
