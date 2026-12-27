// Late Returns: the slip. How items work and where the numbers come from: ../chores.ts, first comment.
// The clock stands at two minutes to nine. The belt on the issue desk asks for cats FACE DOWN, the dictionary says DO NOT POUNCE ON A (it throws cats up to the gallery),
// the banister carries passengers upstairs, and a notice wants everybody to HURRY QUIETLY. The mice have a street of their own below the shelves.
import type { Chore } from '../chores.ts';

export const when = '8:58, hurry';
export const slip: Chore[] = [
  { id: 'belt', text: 'Returned myself, face down', short: 'The returns belt', kind: 'route', route: 'returns' },
  { id: 'mice', text: 'Waited for mice 5 seconds. Shy lot', short: 'In Mouse Street', kind: 'nap', seconds: 5, route: 'mice' },
  { id: 'stairlift', text: 'Rode the stairlift. I am only four', short: 'The stairlift', kind: 'route', route: 'stairlift' },
  { id: 'books', text: 'Shelved 6 books under F, for Floor', short: 'Books, under F', kind: 'knock', n: 6, prop: 'book' },
  { id: 'dictionary', text: 'Looked up \u201cup\u201d. The book threw me', short: 'From A to up', kind: 'route', route: 'dictionary' },
  { id: 'lap', text: 'Home in 40 seconds. Nobody said shh', short: 'A lap in 0:40', kind: 'lap', seconds: 40 },
];
