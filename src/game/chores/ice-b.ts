// The slip of Brain Freeze. How items work and where the numbers come from: ../chores.ts, first comment.
// The torpedo tube is the crew's post (WAIT FOR THE PING). The snowballs have ears and eyes.
// Nothing about the bite in the straw: whoever steers nowhere falls out of it and has run that way after ten seconds.
// MOONBATHING ONLY, says the beach. Aboard, the ladder is asleep: please use paws.
import type { Chore } from '../chores.ts';

export const when = 'dark till March';
export const slip: Chore[] = [
  { id: 'moonbath', text: 'Moonbathed for 8 seconds. No tan', short: 'Moonbathing', kind: 'nap', seconds: 8 },
  { id: 'snowballs', text: 'Squashed 5 snowballs. They stared', short: 'Snowballs', kind: 'knock', n: 5, prop: 'snowball' },
  { id: 'luge', text: 'Won the luge. Nobody else turned up', short: 'The luge', kind: 'route', route: 'luge' },
  { id: 'dot', text: 'Red dot on the sonar. Not any more', short: 'The red dot', kind: 'dot' },
  { id: 'post', text: 'A sardine was in the post. So was I', short: 'Torpedo post', kind: 'sardine', route: 'tube' }, // not 'route': the tube runs close above the deck, and whoever takes the main road twice would get that ticked for nothing
  { id: 'ladder', text: '12 purrfect vaults. The ladder slept', short: 'Purrfect vaults', kind: 'purrfect', n: 12 },
];
