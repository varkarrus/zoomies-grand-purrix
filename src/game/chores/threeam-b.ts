// The slip of 2:59 AM. How items work and where the numbers come from: ../chores.ts, first comment.
// The night runs backwards: the sink fills from its drain, spilt milk flies up, and only the bottles still fall down (two on the way to the waste pipe, two in the cupboard, one in the fridge).
// The second hand goes your way today, but nobody can sit on it: it twitches. The steam is the kettle's; it carries whoever leaps off the fridge's porch and glides, all the way onto the breakfast table.
import type { Chore } from '../chores.ts';

export const when = '2:59, again';
export const slip: Chore[] = [
  { id: 'milk', text: 'The milk ran up the sink. So did I', short: 'Up the sink', kind: 'route', route: 'stream' },
  { id: 'wallpaper', text: 'Checked the wallpaper. It holds cats', short: 'The wallpaper', kind: 'route', route: 'wallpaper' },
  { id: 'second', text: 'Ran along a second. It took two', short: 'The second hand', kind: 'route', route: 'second' },
  { id: 'bottles', text: 'Showed 4 bottles which way is down', short: 'Fallen bottles', kind: 'knock', n: 4, prop: 'bottle' },
  { id: 'steam', text: 'Flew by kettle. They serve no tea', short: 'The kettle\u2019s steam', kind: 'route', route: 'kettle' },
  { id: 'lap', text: 'Was back before I left. 41 seconds', short: 'A lap in 0:41', kind: 'lap', seconds: 41 },
];
