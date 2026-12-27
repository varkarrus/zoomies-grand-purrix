// Backyard Burrow: the slip. How items work and where the numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'down the hole';
export const slip: Chore[] = [
  { id: 'mole', text: 'Knocked at the moles\u2019. Did not wait', short: 'The moles\u2019 door', kind: 'route', route: 'mole' },
  { id: 'ceiling', text: 'Used the ceiling. It was free', short: 'Upside down', kind: 'route', route: 'ceiling' },
  { id: 'train', text: 'Rode the ore train without a ticket', short: 'The ore train', kind: 'route', route: 'carts' },
  { id: 'walls', text: 'Sniffed 60 cats of wall (forbidden)', short: 'Along the vein', kind: 'wall', cats: 60 },
  { id: 'museum', text: 'Rearranged 8 things underground', short: 'Rearranging', kind: 'knock', n: 8 },
  { id: 'dot', text: 'The red dot got out. I helped it', short: 'The red dot', kind: 'dot' },
];
