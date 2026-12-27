// The slip of Cirque du Sommeil. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'curtain up';
export const slip: Chore[] = [
  { id: 'elephant', text: 'Went over the elephant. He let me', short: 'Over the elephant', kind: 'route', route: 'elephant' },
  { id: 'roof', text: 'Left the show through the roof', short: 'Out by the roof', kind: 'route', route: 'roof' },
  { id: 'lost', text: 'Got lost in the hall of mirrors', short: 'Lost in mirrors', kind: 'route', route: 'behind' },
  { id: 'clubs', text: 'Joined the jugglers. Dropped 9 clubs', short: 'Clubs dropped', kind: 'knock', n: 9, prop: 'club' },
  { id: 'wire', text: 'Walked 40 cats of high wire, awake', short: 'On the high wire', kind: 'rail', cats: 40 },
  { id: 'lap', text: 'Saw the whole show in 36 seconds', short: 'A lap in 0:36', kind: 'lap', seconds: 36 },
];
