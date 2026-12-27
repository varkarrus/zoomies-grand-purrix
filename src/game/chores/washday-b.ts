// The slip of Tumble Dry. How items work and where numbers come from: ../chores.ts, first comment.
// The Mayor's board says STORM CANCELLED. The rolled-up socks lie in the drain, under LOST SOCKS and STILL LOST SOCKS. The tarpaulins are the way up for whoever leaves the wind.
import type { Chore } from '../chores.ts';

export const when = 'storm, cancelled';
export const slip: Chore[] = [
  { id: 'socks', text: 'Found 9 lost socks. Lost them again', short: 'Lost socks', kind: 'knock', n: 9, prop: 'calza' },
  { id: 'whites', text: 'The red dot got in with the whites', short: 'The red dot', kind: 'dot' },
  { id: 'tarps', text: 'Kept a tarpaulin dry for 5 seconds', short: 'Sat on a tarpaulin', kind: 'nap', seconds: 5, route: 'tarps' },
  { id: 'church', text: 'Cut through church. Still not sorry', short: 'Through the church', kind: 'route', route: 'nave' },
  { id: 'rain', text: 'Beat a cancelled storm in 45 seconds', short: 'A lap in 0:45', kind: 'lap', seconds: 45 },
  { id: 'line', text: 'Nonna\u00a0took\u00a0in\u00a0the\u00a0washing, and\u00a0me', short: 'In with the socks', kind: 'route', route: 'line' },
];
