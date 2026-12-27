// Planet Mewton: the slip. How items work and where the numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'depends';
export const slip: Chore[] = [
  { id: 'moon', text: 'Went to the moon. It IS cheese', short: 'It IS cheese', kind: 'route', route: 'moon' },
  { id: 'vents', text: 'Inspected the vents of a secret lab', short: 'The secret vents', kind: 'route', route: 'vents' },
  { id: 'saucer', text: 'Found a sardine on a flying saucer', short: 'Saucer sardine', kind: 'sardine', route: 'saucers' },
  { id: 'gravity', text: 'Tested gravity on 12 small things', short: 'Things that fell', kind: 'knock', n: 12 },
  { id: 'vein', text: 'Slid 20 cats down a glowing crystal', short: 'Down the crystal', kind: 'rail', cats: 20 },
  { id: 'lap', text: 'Once round the world in 42 seconds', short: 'Round the world', kind: 'lap', seconds: 42 },
];
