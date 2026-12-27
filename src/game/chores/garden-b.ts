// The slip of Walkies. How items work and where numbers come from: ../chores.ts, first comment.
// Signs out here: GRAB AN ARM (he does not bite), ROOF BAR open all night, THE PLANK off you go (from the treehouse onto the long hedge). The lawn over the fence is plastic.
import type { Chore } from '../chores.ts';

export const when = 'walkies';
export const slip: Chore[] = [
  { id: 'arm', text: 'Danced with the sprinkler. He led', short: 'The sprinkler', kind: 'route', route: 'arm' },
  { id: 'greener', text: 'The grass is greener. It is plastic', short: 'Over the fence', kind: 'route', route: 'greener' },
  { id: 'dot', text: 'Taught the red dot to sit. Sat on it', short: 'The red dot', kind: 'dot' },
  { id: 'bottles', text: '10 milk bottles fell. I did not cry', short: 'Milk bottles', kind: 'knock', n: 10, prop: 'bottle' }, // ten stand like skittles in the yard, and they get up again
  { id: 'hedge', text: 'Walked the plank. Landed in a hedge', short: 'The plank', kind: 'route', route: 'hedge' },
  { id: 'bar', text: 'No fish at the roof bar. Flew home', short: 'The roof bar', kind: 'route', route: 'shed' },
];
