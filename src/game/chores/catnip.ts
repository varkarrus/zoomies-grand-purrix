// The slips of the Catnip Cup. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const CATNIP: Record<string, Chore[]> = {
  // A city with a sign for everything: KEEP OF THE ROOF, MARBELS, behind the houses "dont tell enywun", and the red dot is wanted (reward: 1 fish).
  cardboard: [
    { id: 'backstage', text: 'The houses are flat. I told nobody', short: 'Behind the houses', kind: 'route', route: 'backstage' },
    { id: 'marbles', text: 'Lost your marbles', short: 'The marble run', kind: 'route', route: 'marbles' },
    { id: 'king', text: 'Ruled the kingdom for 5 seconds', short: 'Sat on the castle', kind: 'nap', seconds: 5, route: 'castle' },
    { id: 'queue', text: 'Nine cats in the queue fell over', short: 'Cats in the queue', kind: 'knock', n: 9, prop: 'citizen' },
    { id: 'rooftops', text: 'Kept off some of the roof', short: 'The rooftops', kind: 'route', route: 'rooftops' },
    { id: 'dot', text: 'Arrested the red dot', short: 'The red dot', kind: 'dot' },
  ],
  // Every sign says UP, and the pad beside the start means it: whoever takes it falls up onto the wall, 2.1 seconds, every cat the same.
  // The golden tin on the small planet is the only sign of life there.
  purrspective: [
    { id: 'fell', text: 'Fell up for 2 seconds', short: 'Falling up', kind: 'air', seconds: 2 },
    { id: 'vases', text: 'Tested gravity on 8 vases', short: 'Vases', kind: 'knock', n: 8, prop: 'urn' },
    { id: 'banister', text: 'Slid up the banister', short: 'The banister', kind: 'route', route: 'banister' },
    { id: 'underside', text: 'Looked under the road for mice', short: 'Under the road', kind: 'route', route: 'underside' },
    { id: 'faith', text: 'Let go of the ceiling. Bullseye', short: 'Off the ceiling', kind: 'route', route: 'faith' },
    { id: 'life', text: 'Found life on a planet. Ate it', short: 'Life on a planet', kind: 'sardine', route: 'planet' },
  ],
  // The one night when the humans are only asleep. A sign says NO CATS ON THE WORKTOP, and the worktop hangs overhead, upside down.
  // No red dot on this slip: seven large ones are out here already, and nobody can catch those.
  threeam: [
    { id: 'clocks', text: 'Switched off 6 of your alarms', short: 'Your alarms', kind: 'knock', n: 6, prop: 'clock' },
    { id: 'vacuum', text: 'The vacuum cleaner ate me', short: 'The vacuum cleaner', kind: 'route', route: 'hose' },
    { id: 'worktop', text: 'No cats were on the worktop', short: 'The worktop', kind: 'route', route: 'worktop' },
    { id: 'zoomies', text: 'Zoomies at 3:00, and again at 3:02', short: 'The Zoomies', kind: 'zoomies', n: 2 },
    { id: 'shelf', text: 'Left the fridge on a fishbone', short: 'The fishbone', kind: 'route', route: 'shelf' },
    { id: 'plug', text: 'Pulled the plug out of the galaxy', short: 'The plug\u2019s chain', kind: 'route', route: 'chain' },
  ],
  // The last slip, and the quiet one: there is nothing to break. The golden tin of the yellow stripe lies where the rainbow goes on again.
  // Seen from above the lap is a cat's head, which is what the last line is about.
  yarnbow: [
    { id: 'stars', text: 'Counted the stars. There are 10', short: 'Sat counting stars', kind: 'nap', seconds: 10 },
    { id: 'thread', text: 'Followed a loose thread to the end', short: 'The violet thread', kind: 'route', route: 'violet' },
    { id: 'moth', text: 'Took a short cut made by a moth', short: 'The moth hole', kind: 'route', route: 'moth' },
    { id: 'string', text: 'Helped with the cat\u2019s cradle', short: 'The golden string', kind: 'route', route: 'string' },
    { id: 'gold', text: 'The pot of gold had fish in it', short: 'The yellow stripe', kind: 'sardine', route: 'yellow' },
    { id: 'portrait', text: 'Drew a cat in 60 seconds', short: 'One lap, one cat', kind: 'lap', seconds: 60 },
  ],
};
