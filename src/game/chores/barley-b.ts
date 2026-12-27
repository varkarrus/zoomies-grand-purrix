// The slip of Mist Opportunity. How items work and where numbers come from: ../chores.ts, first comment. Nobody on it says anything about the scarecrow; the cat has not seen anything either.
import type { Chore } from '../chores.ts';

export const when = 'as the fog comes';
export const slip: Chore[] = [
  { id: 'wheel', text: 'Took the mill\u2019s stairs. They turn', short: 'Down the wheel', kind: 'route', route: 'wheel' },
  { id: 'empties', text: 'Took the empties home. Forgot them', short: 'Empties, home', kind: 'route', route: 'empties' },
  { id: 'flags', text: 'Straightened the flags. With my feet', short: 'Along the flags', kind: 'route', route: 'flags' },
  { id: 'sheep', text: 'Lay down with the sheep. 6 seconds', short: 'Was a sheep', kind: 'nap', seconds: 6, route: 'flock' },
  { id: 'bales', text: 'Tested the bales. 8 bounces. Bouncy', short: 'Bales, tested', kind: 'bounce', n: 8 },
  { id: 'jars', text: 'Opened 4 jars from above. One paw', short: 'Jars, opened', kind: 'knock', n: 4, prop: 'jar' },
];
