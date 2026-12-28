// The slip of Vanishing Point. How items work and where the numbers come from: ../chores.ts, first comment.
// The stairs beyond the start are lines on paper until one stands in the right spot; the trampoline beside them asks for no such thing. The waterfall falls up on the front; here it goes down, and the side way with it.
// On the target where the front lands stands a trampoline now, and it throws a cat onto the ceiling. The sardine lies farther along up there, on the way straight over it.
// The inkwells belong to whoever is drawing all this.
import type { Chore } from '../chores.ts';

export const when = 'maybe not';
export const slip: Chore[] = [
  { id: 'stairs', text: 'The stairs were a drawing. I bounced', short: 'Not the stairs', kind: 'route', route: 'spring' },
  { id: 'fall', text: 'Took the waterfall. So did the water', short: 'The waterfall', kind: 'route', route: 'fall' },
  { id: 'ink', text: 'Spilled 6 inkwells. I call it art', short: 'Inkwells', kind: 'knock', n: 6, prop: 'inkwell' },
  { id: 'doubt', text: 'Hit the bullseye. It hit back', short: 'The bullseye', kind: 'route', route: 'doubt' },
  { id: 'sardine', text: 'Ate fish off the ceiling. Very clean', short: 'Ceiling sardine', kind: 'sardine', route: 'roofs' },
  { id: 'lap', text: 'Home in 44 seconds. Wherever that is', short: 'A lap in 0:44', kind: 'lap', seconds: 44 },
];
