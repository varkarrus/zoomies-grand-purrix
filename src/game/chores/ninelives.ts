// The slips of the Nine Lives Cup. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const NINELIVES: Record<string, Chore[]> = {
  // The castle is a black cat, asleep: whoever runs along its whiskers finds out. The dolls are waiting for their second eye. The sardine sits where the string is tied to the kite.
  dojo: [
    { id: 'painting', text: 'Vanished into a painting', short: 'The painting', kind: 'route', route: 'scrolls' },
    { id: 'shadow', text: 'Was mistaken for a shadow', short: 'The shadows', kind: 'route', route: 'paper' },
    { id: 'nose', text: 'Booped the castle on the nose', short: 'The castle\u2019s nose', kind: 'route', route: 'whiskers' },
    { id: 'drums', text: 'Played the drums 12 times. At dawn', short: 'The drums', kind: 'bounce', n: 12 },
    { id: 'kite', text: 'Stole a sardine off a kite', short: 'Kite sardine', kind: 'sardine', route: 'kite' },
    { id: 'dolls', text: 'Knocked over 40 dolls. They got up', short: 'Dolls', kind: 'knock', n: 40, prop: 'daruma' },
  ],
  // Everything that falls over here was an offering. The flap is under the tail of the goddess. She likes it when somebody sits very still.
  tomb: [
    { id: 'flap', text: 'Came in by the sacred cat flap', short: 'The cat flap', kind: 'route', route: 'flap' },
    { id: 'statue', text: 'Posed for a statue. 9 whole seconds', short: 'Held very still', kind: 'nap', seconds: 9 },
    { id: 'goddess', text: 'Walked all over the goddess', short: 'The goddess', kind: 'route', route: 'gold' },
    { id: 'scales', text: 'Was weighed. The scales are wrong', short: 'The scales', kind: 'route', route: 'scales' },
    { id: 'offerings', text: 'Turned down 30 offerings', short: 'Offerings', kind: 'knock', n: 30 },
    { id: 'dot', text: 'Caught a very small red sun', short: 'The red dot', kind: 'dot' },
  ],
  // The signs say NO RUNNING, PLEASE and DO NOT CLIMB ON THE WHALE. The pond under the jellyfish is the nearest water. The skittles are penguins in evening dress.
  aquarium: [
    { id: 'water', text: 'Checked the water. It is wet', short: 'The water', kind: 'splash', n: 1 },
    { id: 'jellyfish', text: 'Tried to wake the jellyfish', short: 'The jellyfish', kind: 'route', route: 'lanterns' },
    { id: 'whale', text: 'Took the whale for a walk', short: 'The whale', kind: 'route', route: 'backbone' },
    { id: 'turtles', text: 'Won the turtle race by a whisker', short: 'The turtles', kind: 'route', route: 'turtles' },
    { id: 'zoomies', text: 'Did not run. Had the Zoomies 3 times', short: 'Zoomies', kind: 'zoomies', n: 3 },
    { id: 'penguins', text: 'Went bowling with 10 penguins', short: 'Penguins', kind: 'knockAll', prop: 'skittle' },
  ],
  // Being good is hard here: ten snowmen stand in the middle of the road. Four of the bells wait by the fire, three on the mantelpiece.
  catmas: [
    { id: 'window', text: 'Wanted out. Wanted back in', short: 'Out and in', kind: 'route', route: 'window' },
    { id: 'stockings', text: 'Went through all the stockings', short: 'The stockings', kind: 'route', route: 'stockings' },
    { id: 'good', text: 'Broke nothing for a lap. Tell Santa', short: 'Broke nothing', kind: 'good' },
    { id: 'tree', text: 'Climbed the tree. It is still up', short: 'The tree', kind: 'route', route: 'star' },
    { id: 'dot', text: 'Caught a reindeer by the nose', short: 'The red dot', kind: 'dot' },
    { id: 'bells', text: 'Jingled 7 bells, all the way', short: 'Bells', kind: 'knockAll', prop: 'jingle' },
  ],
};
