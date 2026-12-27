// The slip of Once Upon a Tail. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const when = 'high noon';
export const slip: Chore[] = [
  { id: 'wire', text: 'Delivered a telegram. On the wire', short: 'A telegram', kind: 'route', route: 'wire' },
  { id: 'coach', text: 'Sat on a king’s coach for 3 seconds', short: 'Sat on the coach', kind: 'nap', seconds: 3, route: 'coach' },
  { id: 'boots', text: 'Tried on 9 boots. None of them fit', short: 'Boots tried on', kind: 'knock', n: 9, prop: 'boot' },
  { id: 'corn', text: 'Was in the corn. It is all bent now', short: 'In the corn', kind: 'route', route: 'corn' },
  { id: 'air', text: 'Left the ogre by air, for 5 seconds', short: 'Left by air', kind: 'air', seconds: 5 },
  { id: 'lap', text: 'Told the whole tale in 46 seconds', short: 'A lap in 0:46', kind: 'lap', seconds: 46 },
];
