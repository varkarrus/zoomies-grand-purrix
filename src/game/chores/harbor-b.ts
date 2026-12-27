// The slip of Low Tide. How items work and where numbers come from: ../chores.ts, first comment.
// Somebody has pulled the plug. All the shoes on the harbour floor are left ones. The houseboat lies off the trawler's stern and says LEAVE THE BUN. TAKE THE COD.
import type { Chore } from '../chores.ts';

export const when = 'low tide';
export const slip: Chore[] = [
  { id: 'floor', text: 'Crossed the sea on foot. It was out', short: 'Across the sea', kind: 'route', route: 'floor' },
  { id: 'shoes', text: 'Tried on 5 shoes. All of them left', short: 'Left shoes', kind: 'knock', n: 5, prop: 'shoe' },
  { id: 'crab', text: 'Caught a crab. It was the red dot', short: 'The red dot', kind: 'dot' },
  { id: 'houseboat', text: 'Boarded the houseboat. Left the bun', short: 'The houseboat', kind: 'route', route: 'barge' },
  { id: 'ice', text: 'Licked the ice wall. Nearly stayed', short: 'The ice wall', kind: 'route', route: 'icewall' },
  { id: 'lamp', text: 'Changed\u00a0the\u00a0lighthouse\u00a0bulb. One\u00a0cat', short: 'The wire', kind: 'route', route: 'wire' },
];
