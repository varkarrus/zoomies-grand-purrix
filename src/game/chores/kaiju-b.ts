// The slip of Behind the Scenes. How items work and where numbers come from: ../chores.ts, first comment.
// The houses in the road are called 'mug', as in front (kaiju.ts). The nap is on the buffet: that is on the side way 'studio', which is open on every lap.
import type { Chore } from '../chores.ts';

export const when = 'a night shoot';
export const slip: Chore[] = [
  { id: 'lunch', text: 'Went through the sky by way of lunch', short: 'Through the sky', kind: 'route', route: 'studio' },
  { id: 'extras', text: 'Sent 20 houses home early', short: 'Houses, sent home', kind: 'knock', n: 20, prop: 'mug' },
  { id: 'buffet', text: 'Slept 5 seconds on the way to lunch', short: 'Slept at work', kind: 'nap', seconds: 5, route: 'studio' },
  { id: 'cable', text: 'Took the camera for a ride', short: 'The camera cable', kind: 'route', route: 'camera' },
  { id: 'fly', text: 'Did the flying scene without a wire', short: 'The flying scene', kind: 'air', seconds: 2 },
  { id: 'dot', text: 'Chased the dot. Did my own stunts', short: 'The red dot', kind: 'dot' },
];
