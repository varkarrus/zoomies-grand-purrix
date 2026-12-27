// The slip of Going Up. How items work and where numbers come from: ../chores.ts, first comment.
// Monday, a quarter to seven. THERE IS A LIFT, IT IS FOR PEOPLE; the post beside it says STAIRS. Chute 3 says NO SLIDING AFTER 7 A.M., the pipe says MEOW.
import type { Chore } from '../chores.ts';

export const when = 'Monday, sadly';
export const slip: Chore[] = [
  { id: 'stairs', text: 'Took the stairs. They were a post', short: 'The stairs', kind: 'route', route: 'post' },
  { id: 'pipe', text: 'Said MEOW to the pipe. It agreed', short: 'Through the pipe', kind: 'route', route: 'pipe' },
  { id: 'hats', text: 'Tested 5 hard hats. They are hard', short: 'Hard hats', kind: 'knock', n: 5, prop: 'hat' },
  { id: 'chute', text: 'No sliding after 7 a.m. It was 6:59', short: 'Chute 3', kind: 'route', route: 'inner' },
  { id: 'staff', text: 'Slept 5 seconds. Best employee yet', short: 'Nap in Flat 1', kind: 'nap', seconds: 5, route: 'den' }, // under the portraits of the EMPLOYEE OF THE MONTH
  { id: 'bend', text: 'Went round the bend. For a fish', short: 'Fish on the post', kind: 'sardine', route: 'spin' }, // on the sisal, inside of the carpet
];
