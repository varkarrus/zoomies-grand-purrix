// The slip of Getaway Cat. How items work and where numbers come from: ../chores.ts, first comment.
// Dawn, and out again with the loot. Wanted, for stealing fish: a cat. SOMEBODY WALKED ON THE GRAVEL, so the wall is the better way to leave no prints.
import type { Chore } from '../chores.ts';

export const when = 'to go';
export const slip: Chore[] = [
  { id: 'turtle', text: 'Fled by turtle. It was a slow chase', short: 'The turtle', kind: 'route', route: 'turtles' },
  { id: 'lamps', text: 'Put out 5 lamps. It was morning', short: 'Lamps', kind: 'knock', n: 5, prop: 'andon' },
  { id: 'dot', text: 'Blamed the red\u00a0dot, then caught it', short: 'The red dot', kind: 'dot' },
  { id: 'loot', text: 'Hid a sardine in the cellar. In me', short: 'Cellar sardine', kind: 'sardine', route: 'cellar' },
  { id: 'eye', text: 'Was something in the castle\u2019s eye', short: 'The castle\u2019s eye', kind: 'route', route: 'eye' },
  { id: 'prints', text: '25 cats of wall in\u00a0one\u00a0go. No prints', short: 'No paw prints', kind: 'wallOnce', cats: 25 },
];
