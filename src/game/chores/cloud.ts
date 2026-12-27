// The slip of Cloud Nine Lives. How items work and where numbers come from: ../chores.ts, first comment.
// Two things about the giant (the way up the stalk, the drums she sleeps to), two about the post, one about the bank, and one for whoever can hold on to a glide.
import type { Chore } from '../chores.ts';

export const when = 'nine o’clock';
export const slip: Chore[] = [
  { id: 'stalk', text: 'Used the beanstalk as a scratch post', short: 'The beanstalk', kind: 'route', route: 'vine' },
  { id: 'drums', text: 'Beat all 3 drums. A giant was asleep', short: 'Three drums', kind: 'route', route: 'drums' },
  { id: 'parcels', text: 'Dropped 3 parcels. They were fragile', short: 'Parcels', kind: 'knock', n: 3, prop: 'parcel' },
  { id: 'piggies', text: 'Broke 3 piggy banks, inside the bank', short: 'Piggy banks', kind: 'knock', n: 3, prop: 'piggy' },
  { id: 'jumped', text: 'Left the air mail before it landed', short: 'Air mail', kind: 'route', route: 'airdrop' },
  { id: 'flew', text: 'Flew for 5 seconds. Is not a bird', short: 'Not a bird', kind: 'air', seconds: 5 },
];
