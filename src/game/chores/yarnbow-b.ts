// Unravelled: the slip. How items work and where the numbers come from: ../chores.ts, first comment.
// Somebody is pulling at the rainbow. The spools stand in a triangle on the first straight, by the ear and by the repair crew. The Milky Way carries everybody who leaps off the ring, trying or not, so it is no job;
// 'catsini' is the narrow inner ring of Saturn; the four baobabs stand on the planet with the pole, two on either side of the road; the button throws cats over the last wave.
import type { Chore } from '../chores.ts';

export const when = 'much too early';
export const slip: Chore[] = [
  { id: 'star', text: 'Wished on a red star. It ran off', short: 'The red dot', kind: 'dot' },
  { id: 'scenic', text: 'Took the scenic route. Saw wool', short: 'The scenic route', kind: 'route', route: 'scenic' },
  { id: 'saturn', text: 'Sat in Saturn 5 seconds. It fits', short: 'Sat in Saturn', kind: 'nap', seconds: 5, route: 'catsini' },
  { id: 'spools', text: 'Set 7 spools free. They had families', short: 'Spools set free', kind: 'knock', n: 7, prop: 'spool' },
  { id: 'button', text: 'Pressed a button. Not sure whose', short: 'The button', kind: 'route', route: 'button' },
  { id: 'baobabs', text: 'Did the weeding. 3 trees, 1 planet', short: 'The planet\u2019s trees', kind: 'knock', n: 3, prop: 'baobab' },
];
