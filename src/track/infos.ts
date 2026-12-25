// What the menus know about every track. The tracks themselves are built by the files in defs/.
import type { CupId, Hex, TrackInfo } from '../core/types.ts';

export const CUPS: { id: CupId; name: string; motto: string; color: Hex; color2: Hex }[] = [
  { id: 'saucer', name: 'Saucer Cup', motto: 'Learn to be a cat', color: '#ffb52e', color2: '#fff1cf' },
  { id: 'alley', name: 'Alley Cup', motto: 'Up is a direction', color: '#ff4f79', color2: '#ffe0e4' },
  { id: 'ninelives', name: 'Nine Lives Cup', motto: 'Legends and lateness', color: '#4f6bff', color2: '#dfe5ff' },
  { id: 'catnip', name: 'Catnip Cup', motto: 'Do not adjust your television', color: '#2fc77a', color2: '#dcffe6' },
];

const t = (i: TrackInfo): TrackInfo => i;
export const INFO = {
  school: t({ id: 'school', name: 'Kitten School', tagline: 'Everything a cat needs to know, in one room.', cup: 'school', order: 0, music: 'school', ambience: 'livingroom', difficulty: 1, colors: ['#ffd27a', '#7ac7c4', '#c4557a'], laps: 1 }),
  kitchen: t({ id: 'kitchen', name: 'Breakfast Dash', tagline: 'The floor is for beginners.', cup: 'saucer', order: 0, music: 'kitchen', ambience: 'kitchen', difficulty: 1, colors: ['#ffd36b', '#58b8c9', '#e8613c'] }),
  garden: t({ id: 'garden', name: 'Backyard Bolt', tagline: 'Let sleeping dogs lie. For now.', cup: 'saucer', order: 1, music: 'garden', ambience: 'garden', difficulty: 1, colors: ['#8fc84a', '#ffcf5c', '#4a7a3c'] }),
  washday: t({ id: 'washday', name: 'Washday Heights', tagline: 'Everything is a tightrope if you believe.', cup: 'saucer', order: 2, music: 'washday', ambience: 'town', difficulty: 2, colors: ['#e8794a', '#f7ead0', '#3f9fd0'] }),
  harbor: t({ id: 'harbor', name: 'Fishbone Harbour', tagline: 'Everything smells incredible.', cup: 'saucer', order: 3, music: 'harbor', ambience: 'harbor', difficulty: 2, colors: ['#f29aa6', '#4c7fa0', '#f7d9a8'] }),
  alley: t({ id: 'alley', name: 'Nine-Volt Alley', tagline: 'Neon, rain, steam and noodles.', cup: 'alley', order: 0, music: 'alley', ambience: 'alley', difficulty: 2, colors: ['#ff3d8b', '#27d3d9', '#2a1d4f'] }),
  library: t({ id: 'library', name: 'Quiet, Please!', tagline: 'Overdue, and picking up speed.', cup: 'alley', order: 1, music: 'library', ambience: 'library', difficulty: 3, colors: ['#8c4a2f', '#e0b05a', '#2f5d50'] }),
  subway: t({ id: 'subway', name: 'Mind the Cat', tagline: 'Stand clear of the closing doors.', cup: 'alley', order: 2, music: 'subway', ambience: 'subway', difficulty: 3, colors: ['#2f6fd6', '#f2c230', '#e9ecef'] }),
  scaffold: t({ id: 'scaffold', name: 'Scaffold Scramble', tagline: 'Forty storeys up. Forty storeys down.', cup: 'alley', order: 3, music: 'scaffold', ambience: 'heights', difficulty: 3, colors: ['#ff8a3c', '#7b4fa6', '#ffd9a0'] }),
  dojo: t({ id: 'dojo', name: 'Shadowpaw Keep', tagline: 'Every room has three ways through.', cup: 'ninelives', order: 0, music: 'dojo', ambience: 'dojo', difficulty: 4, colors: ['#22406b', '#d8412f', '#efe3c2'] }),
  tomb: t({ id: 'tomb', name: 'Tomb of Bastet', tagline: 'Built by people who had the right idea about cats.', cup: 'ninelives', order: 1, music: 'tomb', ambience: 'tomb', difficulty: 4, colors: ['#e3a53a', '#2a6f97', '#7a3b2e'] }),
  aquarium: t({ id: 'aquarium', name: 'Midnight Aquarium', tagline: 'Closed for the night. The fish are not reassured.', cup: 'ninelives', order: 2, music: 'aquarium', ambience: 'aquarium', difficulty: 4, colors: ['#1c5fa8', '#3fe0c5', '#b58cff'] }),
  catmas: t({ id: 'catmas', name: 'The Night Before Catmas', tagline: 'Not a creature was stirring, except.', cup: 'ninelives', order: 3, music: 'catmas', ambience: 'livingroom', difficulty: 4, colors: ['#1f7a4a', '#d63a3a', '#ffce5c'] }),
  cardboard: t({ id: 'cardboard', name: 'Cardboard Kingdom', tagline: 'Some assembly required. No refunds.', cup: 'catnip', order: 0, music: 'cardboard', ambience: 'paper', difficulty: 4, colors: ['#c99a63', '#4aa3e0', '#f25c54'] }),
  purrspective: t({ id: 'purrspective', name: 'Purrspective', tagline: 'Gravity is a suggestion.', cup: 'catnip', order: 1, music: 'purrspective', ambience: 'dream', difficulty: 5, colors: ['#f6b8a8', '#7fb8b0', '#5c5a8c'] }),
  threeam: t({ id: 'threeam', name: '3:00 AM', tagline: 'You heard something. We all heard something.', cup: 'catnip', order: 2, music: 'threeam', ambience: 'void', difficulty: 5, colors: ['#3a1d6e', '#ff2e5f', '#4dffd2'] }),
  yarnbow: t({ id: 'yarnbow', name: 'Yarnbow Road', tagline: 'No railings. Obviously.', cup: 'catnip', order: 3, music: 'yarnbow', ambience: 'space', difficulty: 5, colors: ['#ff5fa2', '#7b6bff', '#ffd84d'] }),
};
export type TrackId = keyof typeof INFO;
export const TRACK_IDS = Object.keys(INFO) as TrackId[];
export const cupTracks = (cup: CupId): TrackInfo[] => Object.values(INFO).filter((i) => i.cup === cup).sort((a, b) => a.order - b.order);
