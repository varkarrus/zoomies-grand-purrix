// Ant Misbehavin': the slip. How items work and where the numbers come from: ../chores.ts, first comment.
// The ants' tube says "bring own gravity": down is where the paws are, asleep or not. The air shaft's own sign says "no lift. claws." JELLY is the way up, says the nursery.
// Not a top speed: whoever simply runs down the dive has 24 to 25 cats a second after eight seconds.
// Up the dog's rope toy one gets onto the old cat's back in the museum. The way out is signposted EXIT THROUGH THE DOG (he does not know yet).
import type { Chore } from '../chores.ts';

export const when = 'up with the ants';
export const slip: Chore[] = [
  { id: 'upstairs', text: 'Slept 5 seconds on the ceiling. Cosy', short: 'Slept upside down', kind: 'nap', seconds: 5, route: 'ceiling' },
  { id: 'fossils', text: 'Dusted 4 fossils. They are dust now', short: 'Fossils, dusted', kind: 'knock', n: 4, prop: 'exhibit' },
  { id: 'jelly', text: 'Used a jelly as a lift. 5 bounces', short: 'Lift and jelly', kind: 'bounce', n: 5 },
  { id: 'airshaft', text: 'There was no lift. There were claws', short: 'Up the air shaft', kind: 'route', route: 'rope' },
  { id: 'oldcat', text: 'The dog\u2019s toy is a ladder. Mine now', short: 'Up the dog\u2019s toy', kind: 'route', route: 'spine' },
  { id: 'dog', text: 'Out through the dog in 48 seconds', short: 'A lap in 0:48', kind: 'lap', seconds: 48 },
];
