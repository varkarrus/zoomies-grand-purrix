// The slip of Fifty-Foot Kittens. How items work and where numbers come from: ../chores.ts, first comment.
// Nobody is out here but the cat, so nobody runs off with the red dot first. The houses that stand in the road have 'mug' in their names: that is what they are to somebody of this size.
import type { Chore } from '../chores.ts';

export const when = 'nap in the city';
export const slip: Chore[] = [
  { id: 'timber', text: 'The tall house lay down first', short: 'The tall house', kind: 'route', route: 'timber' },
  { id: 'mugs', text: 'Tipped 20 houses over like mugs', short: 'Houses, tipped', kind: 'knock', n: 20, prop: 'mug' },
  { id: 'roof', text: 'Slept 5 seconds on somebody’s roof', short: 'Somebody’s roof', kind: 'nap', seconds: 5, route: 'roofs' },
  { id: 'plane', text: 'Was an aeroplane for 3 seconds', short: 'Over the bay', kind: 'air', seconds: 3 },
  { id: 'mast', text: 'Scratched the radio all the way up', short: 'The radio mast', kind: 'route', route: 'post' },
  { id: 'dot', text: 'Beaten by the only weapon that works', short: 'The red dot', kind: 'dot' },
];
