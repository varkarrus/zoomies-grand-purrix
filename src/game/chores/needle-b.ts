// The slip of The B-Side. How items work and where numbers come from: ../chores.ts, first comment.
// The same night, three hours on: nobody has fed the record. The two arms stay where they are, they only move on the last lap.
import type { Chore } from '../chores.ts';

export const when = 'mpr 54';
export const slip: Chore[] = [
  { id: 'groove', text: 'Went round the one with the teeth', short: 'Round the teeth', kind: 'route', route: 'groove' },
  { id: 'band', text: 'Found the sardine on the headphones', short: 'On the headphones', kind: 'sardine', route: 'band' },
  { id: 'bass', text: 'Sat on the bass. It answered', short: 'On the bass', kind: 'route', route: 'bass' },
  { id: 'singles', text: 'Knocked over 7 singles, all B-sides', short: 'B-sides, tipped', kind: 'knock', n: 7, prop: 'single' },
  { id: 'air', text: 'Dropped the needle for 1.5 seconds', short: 'A long drop', kind: 'air', seconds: 1.5 },
  { id: 'dot', text: 'The red light came back. So did I', short: 'The red light', kind: 'dot' },
];
