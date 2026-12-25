// The slips of the Saucer Cup. How items work and where numbers come from: ../chores.ts, first comment.
import type { Chore } from '../chores.ts';

export const SAUCER: Record<string, Chore[]> = {
  kitchen: [
    { id: 'butter', text: 'Passed the butter down the table', short: 'Past the butter', kind: 'route', route: 'table' },
    { id: 'toaster', text: 'Reached the shelf by toaster', short: 'Shelf, by toaster', kind: 'route', route: 'toaster' },
    { id: 'dot', text: 'Had the red dot for breakfast', short: 'The red dot', kind: 'dot' },
    { id: 'wall', text: 'Walked 60 cats along the wall', short: 'Along the walls', kind: 'wall', cats: 60 },
    { id: 'mugs', text: 'Put away 8 mugs. On the floor', short: 'Mugs put away', kind: 'knock', n: 8, prop: 'mug' },
    { id: 'lap', text: 'Did the kitchen in 35 seconds', short: 'A lap in 0:35', kind: 'lap', seconds: 35 },
  ],
  garden: [
    { id: 'litter', text: 'Used the large litter box', short: 'The litter box', kind: 'route', route: 'duck' },
    { id: 'fence', text: 'Patrolled the fence. No spaceship', short: 'Fence patrol', kind: 'route', route: 'barrow' },
    { id: 'tree', text: 'Got down from the tree by myself', short: 'The tree', kind: 'route', route: 'treehouse' },
    { id: 'tricks', text: 'Did 10 tricks. The dog did none', short: 'My tricks', kind: 'tricks', n: 10 },
    { id: 'greenhouse', text: 'Obeyed the sign in the greenhouse', short: 'The greenhouse', kind: 'knockAll', prop: 'can' },
    { id: 'gnomes', text: 'Broke up a meeting of 9 gnomes', short: 'Gnomes', kind: 'knock', n: 9, prop: 'gnome' },
  ],
  washday: [
    { id: 'church', text: 'Went to church for the fish', short: 'The church fish', kind: 'sardine', route: 'church' },
    { id: 'baskets', text: 'Tested both baskets. Still warm', short: 'Laundry baskets', kind: 'route', route: 'baskets' },
    { id: 'flew', text: 'Flew anyway, for 5 seconds', short: 'Flew anyway', kind: 'air', seconds: 5 },
    { id: 'lunch', text: 'Rode home on the smell of lunch', short: 'The smell of lunch', kind: 'route', route: 'updraft' },
    { id: 'lines', text: 'Hung out with the washing', short: 'The washing lines', kind: 'route', route: 'lines' },
    { id: 'beds', text: 'Jumped on 8 beds. Some were shops', short: 'Beds and shops', kind: 'bounce', n: 8 }, // the awnings over the market are just as good
  ],
  harbor: [
    { id: 'splash', text: 'Fell into the\u00a0harbour, as\u00a0planned', short: 'Fell in', kind: 'splash', n: 1 },
    { id: 'boats', text: 'Sailed the S.S.\u00a0NAP. Did not sleep', short: 'The S.S. NAP', kind: 'route', route: 'boats' },
    { id: 'belt', text: 'Was nearly sold as fish', short: 'The fish belt', kind: 'route', route: 'belt' },
    { id: 'post', text: 'Tried the keeper\u2019s scratching post', short: 'The keeper\u2019s post', kind: 'route', route: 'cattree' },
    { id: 'coffee', text: 'Spilled the crew\u2019s coffee, twice', short: 'Spilled coffee', kind: 'knock', n: 2, prop: 'mug' },
    { id: 'aboard', text: 'Climbed aboard 5\u00a0times, purrfectly', short: 'Purrfect vaults', kind: 'purrfect', n: 5 },
  ],
};
