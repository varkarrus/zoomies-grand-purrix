// The slip of Purrmafrost. How items work and where numbers come from: ../chores.ts, first comment.
// The chimney at the end of the cavern keeps a cat in the air for a little over three seconds, the glide from the cherry a little longer: either will do. Gerald is the walrus at the end of the penguins’ slide.
// Ten skittles stand on the ice in front of the hotel, off the road: nobody bowls by accident.
import type { Chore } from '../chores.ts';

export const when = 'summer';
export const slip: Chore[] = [
  { id: 'cherry', text: 'Licked the cherry. It was a sardine', short: 'The cherry on top', kind: 'sardine', route: 'cherry' },
  { id: 'slide', text: 'Used the slide. Penguins only', short: 'Penguins only', kind: 'route', route: 'slide' },
  { id: 'gerald', text: 'Woke Gerald 3 times, by the belly', short: 'Woke Gerald', kind: 'bounce', n: 3 },
  { id: 'skittles', text: 'Bowled over 8 skittles. No refund', short: 'Bowling', kind: 'knock', n: 8, prop: 'skittle' },
  { id: 'chimney', text: 'Was blown up a chimney for 3 seconds', short: 'Up the chimney', kind: 'air', seconds: 3 },
  { id: 'spine', text: 'Walked on the fish from tail to jaw', short: 'On the fish', kind: 'route', route: 'spine' },
];
