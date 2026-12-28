// What the menus know about every track. The tracks themselves are built by the files in defs/.
//
// Every track has two sides. The Backside of 'kitchen' is 'kitchen-b': the way round the other way, at another time of day, with a name, records
// and a file of its own (defs/kitchen_back.ts). A side without a file is not in the game yet, and nobody is told about it. Ids end up in save files: never rename one.
import type { CupId, Hex, TrackInfo } from '../core/types.ts';

export const CUPS: { id: CupId; name: string; motto: string; color: Hex; color2: Hex }[] = [
  { id: 'saucer', name: 'Saucer Cup', motto: 'Learn to be a cat', color: '#ffb52e', color2: '#fff1cf' },
  { id: 'alley', name: 'Alley Cup', motto: 'Up is a direction', color: '#ff4f79', color2: '#ffe0e4' },
  { id: 'ninelives', name: 'Nine Lives Cup', motto: 'Legends and lateness', color: '#4f6bff', color2: '#dfe5ff' },
  { id: 'catnip', name: 'Catnip Cup', motto: 'Do not adjust your television', color: '#2fc77a', color2: '#dcffe6' },
  { id: 'sunbeam', name: 'Sunbeam Cup', motto: 'Follow the warm spot', color: '#ff8a3c', color2: '#ffe6cf' },
  { id: 'reddot', name: 'Red Dot Cup', motto: 'You will not catch it', color: '#e8283f', color2: '#ffd9dc' },
  { id: 'spotlight', name: 'Spotlight Cup', motto: 'Everybody is looking. Good', color: '#c23bd9', color2: '#f8d9ff' },
  { id: 'moonbeam', name: 'Moonbeam Cup', motto: 'Not a bedtime story', color: '#1f9fb8', color2: '#d3f4f8' },
];

const FRONTS = {
  school: { name: 'Kitten School', tagline: 'Everything a cat needs to know, in one room.', cup: 'school', order: 0, ambience: 'livingroom', difficulty: 1, colors: ['#ffd27a', '#7ac7c4', '#c4557a'], laps: 1 },

  kitchen: { name: 'Breakfast Dash', tagline: 'The floor is for beginners.', cup: 'saucer', order: 0, ambience: 'kitchen', difficulty: 1, colors: ['#ffd36b', '#58b8c9', '#e8613c'] },
  garden: { name: 'Backyard Bolt', tagline: 'Let sleeping dogs lie. For now.', cup: 'saucer', order: 1, rev: 1, ambience: 'garden', difficulty: 1, colors: ['#8fc84a', '#ffcf5c', '#4a7a3c'] },
  washday: { name: 'Washday Heights', tagline: 'Everything is a tightrope if you believe.', cup: 'saucer', order: 2, ambience: 'town', difficulty: 2, colors: ['#e8794a', '#f7ead0', '#3f9fd0'] },
  harbor: { name: 'Fishbone Harbour', tagline: 'Everything smells incredible.', cup: 'saucer', order: 3, ambience: 'harbor', difficulty: 2, colors: ['#f29aa6', '#4c7fa0', '#f7d9a8'] },

  alley: { name: 'Nine-Volt Alley', tagline: 'Neon, rain, steam and noodles.', cup: 'alley', order: 0, ambience: 'alley', difficulty: 2, colors: ['#ff3d8b', '#27d3d9', '#2a1d4f'] },
  library: { name: 'Quiet, Please!', tagline: 'Overdue, and picking up speed.', cup: 'alley', order: 1, ambience: 'library', difficulty: 3, colors: ['#8c4a2f', '#e0b05a', '#2f5d50'] },
  subway: { name: 'Mind the Cat', tagline: 'Stand clear of the closing doors.', cup: 'alley', order: 2, ambience: 'subway', difficulty: 3, colors: ['#2f6fd6', '#f2c230', '#e9ecef'] },
  scaffold: { name: 'Scaffold Scramble', tagline: 'Forty storeys up. Forty storeys down.', cup: 'alley', order: 3, ambience: 'heights', difficulty: 3, colors: ['#ff8a3c', '#7b4fa6', '#ffd9a0'] },

  dojo: { name: 'Shadowpaw Keep', tagline: 'Every room has three ways through.', cup: 'ninelives', order: 0, ambience: 'dojo', difficulty: 4, colors: ['#22406b', '#d8412f', '#efe3c2'] },
  tomb: { name: 'Tomb of Bastet', tagline: 'Built by people who had the right idea about cats.', cup: 'ninelives', order: 1, ambience: 'tomb', difficulty: 4, colors: ['#e3a53a', '#2a6f97', '#7a3b2e'] },
  aquarium: { name: 'Midnight Aquarium', tagline: 'Closed for the night. The fish are not reassured.', cup: 'ninelives', order: 2, ambience: 'aquarium', difficulty: 4, colors: ['#1c5fa8', '#3fe0c5', '#b58cff'] },
  catmas: { name: 'The Night Before Catmas', tagline: 'Not a creature was stirring, except.', cup: 'ninelives', order: 3, ambience: 'livingroom', difficulty: 4, colors: ['#1f7a4a', '#d63a3a', '#ffce5c'] },

  cardboard: { name: 'Cardboard Kingdom', tagline: 'Some assembly required. No refunds.', cup: 'catnip', order: 0, ambience: 'paper', difficulty: 4, colors: ['#c99a63', '#4aa3e0', '#f25c54'] },
  purrspective: { name: 'Purrspective', tagline: 'Gravity is a suggestion.', cup: 'catnip', order: 1, ambience: 'dream', difficulty: 5, colors: ['#f6b8a8', '#7fb8b0', '#5c5a8c'] },
  threeam: { name: '3:00 AM', tagline: 'You heard something. We all heard something.', cup: 'catnip', order: 2, ambience: 'void', difficulty: 5, colors: ['#3a1d6e', '#ff2e5f', '#4dffd2'] },
  yarnbow: { name: 'Yarnbow Road', tagline: 'No railings. Obviously.', cup: 'catnip', order: 3, rev: 1, ambience: 'space', difficulty: 5, colors: ['#ff5fa2', '#7b6bff', '#ffd84d'] },

  // ---- There and Cat Again
  second: { name: 'Second Breakfast', tagline: 'Elevenses is one lap away.', cup: 'sunbeam', order: 0, ambience: 'second', difficulty: 2, colors: ['#ffcf4a', '#3f8f5a', '#8a5a3c'] },
  burrow: { name: 'Backyard Burrow', tagline: 'Journey to the centre of the yard.', cup: 'sunbeam', order: 1, ambience: 'burrow', difficulty: 2, colors: ['#c98a5c', '#7be06a', '#ff7a3c'] },
  homeroom: { name: 'Homeroom Stretch', tagline: 'The bell goes at 8:30. It is 8:29.', cup: 'sunbeam', order: 2, ambience: 'homeroom', difficulty: 3, colors: ['#ffb3cf', '#6fb4e8', '#f2c94c'] },
  cloud: { name: 'Cloud Nine Lives', tagline: 'Fall off eight times. It\u2019s fine.', cup: 'sunbeam', order: 3, ambience: 'cloud', difficulty: 4, colors: ['#8fd0f2', '#ffffff', '#ff4565'] },

  catlantis: { name: 'Catlantis', tagline: 'Cats hate water. Bubbles are a loophole.', cup: 'reddot', order: 0, ambience: 'catlantis', difficulty: 3, colors: ['#2f86ad', '#f4d58a', '#ff9a4a'] },
  west: { name: 'Once Upon a Tail', tagline: 'The tale gets taller every time he tells it.', cup: 'reddot', order: 1, ambience: 'west', difficulty: 3, colors: ['#e8a052', '#c4552f', '#5fb0c9'] },
  barley: { name: 'Barley There', tagline: 'The fog comes in on little cat feet. Thirty-two of them.', cup: 'reddot', order: 2, ambience: 'barley', difficulty: 3, colors: ['#f0cf7a', '#86b152', '#f3b2a8'] },
  ice: { name: 'Purrmafrost', tagline: 'Best served cold.', cup: 'reddot', order: 3, ambience: 'ice', difficulty: 4, colors: ['#bfe6f7', '#ff9fc4', '#3a78c2'] },

  circus: { name: 'Cirque du Sommeil', tagline: 'The greatest nap on earth.', cup: 'spotlight', order: 0, ambience: 'circus', difficulty: 3, colors: ['#d63a52', '#fff0d0', '#5b3f9a'] },
  noir: { name: 'Raining Cats', tagline: 'It was raining. It was always raining.', cup: 'spotlight', order: 1, ambience: 'noir', difficulty: 3, colors: ['#5c6680', '#c9d3e6', '#f2c230'] },
  needle: { name: 'Needle Drop', tagline: 'Please do not run on the records.', cup: 'spotlight', order: 2, ambience: 'needle', difficulty: 4, colors: ['#ff3dc4', '#27d3d9', '#3a1d6e'] },
  kaiju: { name: 'Fifty-Foot Kittens', tagline: 'Nobody calls them tiny now.', cup: 'spotlight', order: 3, ambience: 'kaiju', difficulty: 4, colors: ['#ff9a5c', '#7fb8d9', '#5a4a7a'] },

  time: { name: 'Time Flies', tagline: 'Time flies like an arrow. Cats chase it.', cup: 'moonbeam', order: 0, ambience: 'time', difficulty: 4, colors: ['#6fcf8a', '#ffb52e', '#6a5af5'], laps: 3 },
  vet: { name: 'Silent Pill', tagline: 'They said it was just a car ride.', cup: 'moonbeam', order: 1, ambience: 'vet', difficulty: 4, colors: ['#8fae9c', '#e6ecd8', '#c23b3b'] },
  mewton: { name: 'Planet Mewton', tagline: 'What goes up must come down. Which way is down?', cup: 'moonbeam', order: 2, ambience: 'mewton', difficulty: 5, colors: ['#e05a47', '#8fe0c9', '#3a2f6e'] },
  manors: { name: 'Bad Manors', tagline: 'The Lord will see you now.', cup: 'moonbeam', order: 3, ambience: 'manors', difficulty: 5, colors: ['#4a3f7a', '#c4204a', '#e0c98a'] },
} satisfies Record<string, Omit<TrackInfo, 'id' | 'music' | 'back'>>;

type FrontId = keyof typeof FRONTS;
export type TrackId = FrontId | `${Exclude<FrontId, 'school'>}-b`;

/** Name and tagline of every Backside. The rest comes from the front: the same colours in the evening, and one paw harder, because what went down now goes up. */
const BACKS: Record<Exclude<FrontId, 'school'>, [name: string, tagline: string, other?: Partial<Pick<TrackInfo, 'ambience' | 'difficulty' | 'colors' | 'rev'>>]> = {
  kitchen: ['Leftovers', 'After dinner, before the washing-up.'],
  garden: ['Walkies', 'The dog is awake. He has a schedule.'],
  washday: ['Tumble Dry', 'There is a storm coming. It is bringing the laundry.'],
  harbor: ['Low Tide', 'The sea has gone out. It left some shoes.'],
  alley: ['Unplugged', 'Power cut. Nobody tell the fish.'],
  library: ['Late Returns', 'Closing time. Everybody remembered at once.'],
  subway: ['Return Ticket', 'The same trains. The other opinion.'],
  scaffold: ['Going Up', 'There is a lift. It is for people.'],
  dojo: ['Getaway Cat', 'Getting in was the easy part.', { colors: ['#e88a6a', '#3a4f86', '#ffd98a'] }],
  tomb: ['Curse You Later', 'The sphinx is awake and wants it back.'],
  aquarium: ['Feeding Time', 'Open to the public. So are the fish.', { colors: ['#3f9fd8', '#ffd36b', '#ff8fa3'] }],
  catmas: ['Boxing Day', 'At last, the real present.', { colors: ['#e8c48a', '#1f7a4a', '#d63a3a'] }],
  cardboard: ['Reduce, Reuse, Reverse', 'It is all being collected on Thursday.'],
  purrspective: ['Vanishing Point', 'Starts on the ceiling. Ends on principle.'],
  threeam: ['2:59 AM', 'It has not happened yet.', { rev: 1 }],
  yarnbow: ['Unravelled', 'Somebody has found the loose end.'],

  second: ['Midnight Snack', 'On tiptoe. The cheese is listening.', { rev: 1 }],
  burrow: ['Ant Misbehavin\u2019', 'Down is whichever wall you are standing on.'],
  homeroom: ['Last Bell', 'School is out. All of it, at once.'],
  cloud: ['Silver Lining', 'She has gone back to sleep. Mind the snoring.'],
  catlantis: ['Catlantis Rising', 'It has been down there long enough.', { rev: 1 }],
  west: ['The Tail End', 'It begins with \u201cthey lived happily ever after\u201d.'],
  barley: ['Mist Opportunity', 'The scarecrow has not moved. We think.'],
  ice: ['Brain Freeze', 'Too much, too fast, no regrets.'],
  circus: ['The Show Must Go Wrong', 'Has anybody seen the other half?'],
  noir: ['Case Closed', 'The rain stopped. That was the first clue.', { colors: ['#ffb861', '#5fb0e8', '#e8503c'], ambience: 'noir-b' }],
  needle: ['The B-Side', 'Played backwards it says: feed us.'],
  kaiju: ['Behind the Scenes', 'The houses were stunt houses.'],
  time: ['Long, Long Ago', 'Something bright in the sky is getting bigger.'],
  vet: ['Second Opinion', 'Night shift. He only wants his cone back.'],
  mewton: ['Dark Side of the Mew', 'Gravity is out. Back by lap three.'],
  manors: ['Good Mourning', 'The sun is coming up. Somebody will be cross.', { colors: ['#ffb08a', '#5a4a8c', '#ffe08a'] }],
};

export const backId = (front: string): string => `${front}-b`;
/** The file in defs/ that builds a track, without its ending. */
export const defFile = (id: string): string => (id.endsWith('-b') ? `${id.slice(0, -2)}_back` : id);

/** A colour in the evening. */
export const dusk = (c: Hex): Hex => `#${[1, 3, 5].map((i, k) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.6 + [58, 34, 122][k] * 0.4).toString(16).padStart(2, '0')).join('')}`;

const list: Record<string, TrackInfo> = {}, fronts = Object.entries(FRONTS) as [FrontId, Omit<TrackInfo, 'id' | 'music' | 'back'>][];
for (const [id, f] of fronts) list[id] = { id, music: id, ...f };
for (const [id, f] of fronts) {
  if (id === 'school') continue;
  const [name, tagline, other] = BACKS[id], b = backId(id);
  list[b] = { ...f, id: b, music: b, back: id, name, tagline, difficulty: Math.min(5, f.difficulty + 1) as TrackInfo['difficulty'], colors: f.colors.map(dusk) as TrackInfo['colors'], ...other };
}
export const INFO = list as Record<TrackId, TrackInfo>;
/** The fronts in cup order, then their Backsides. */
export const TRACK_IDS = Object.keys(INFO) as TrackId[];
export const infoOf = (id: string): TrackInfo | undefined => list[id];
/** The four tracks of a cup, or the four on its other side. */
export const cupTracks = (cup: CupId, back = false): TrackInfo[] => Object.values(INFO).filter((i) => i.cup === cup && !!i.back === back).sort((a, b) => a.order - b.order);
