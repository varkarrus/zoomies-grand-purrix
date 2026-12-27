// The slip of Long, Long Ago. How items work and where the numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'no';
export const slip: Chore[] = [
  { id: 'geysers', text: 'Took the hot water up. All three', short: 'The geysers', kind: 'route', route: 'geysers' },
  { id: 'thread', text: 'Followed the thread. It had an end', short: 'The thread', kind: 'route', route: 'thread' },
  { id: 'bones', text: 'Ran along an old friend’s back', short: 'Along the bones', kind: 'route', route: 'bones' },
  { id: 'pots', text: 'Broke 6 things before they were old', short: 'Not yet antiques', kind: 'knock', n: 6 },
  { id: 'air', text: 'Came down later. 2.5 seconds later', short: 'One long flight', kind: 'air', seconds: 2.5 },
  { id: 'nap', text: 'Napped 4 seconds on the express lane', short: 'Express nap', kind: 'nap', seconds: 4, route: 'express' },
];
