// The slip of Unplugged. How items work and where numbers come from: ../chores.ts, first comment.
// The power is off. The karaoke bar says TONIGHT: UNPLUGGED, a note on the high roofs says DIVING ONLY ABOVE THE BED, and the road runs in at the mouth of the sleeping fish.
import type { Chore } from '../chores.ts';

export const when = 'later';
export const slip: Chore[] = [
  { id: 'fruit', text: 'Trod on 6 fruit. I see in the dark', short: 'Fruit, trodden on', kind: 'knock', n: 6, prop: 'fruit' }, // nine lie about in the market, across the finish line
  { id: 'karaoke', text: 'Sang at karaoke. I needed no mic', short: 'Karaoke', kind: 'route', route: 'roofs' },
  { id: 'puddle', text: 'There was a puddle. I took the wall', short: 'Over the puddle', kind: 'route', route: 'scratch' },
  { id: 'bed', text: 'Went to bed by jumping off a roof', short: 'Off to bed', kind: 'route', route: 'dive' },
  { id: 'fish', text: 'Home in 45 seconds, through a fish', short: 'A lap in 0:45', kind: 'lap', seconds: 45 },
  { id: 'line', text: 'The power line is dead. It bit me', short: 'The power line', kind: 'route', route: 'wire' },
];
