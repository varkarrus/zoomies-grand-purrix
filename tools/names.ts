// The names of tracks and cats for the results page of the race counter. Run it when there are new ones: node tools/names.ts
import { writeFileSync } from 'node:fs';
import { ROSTER } from '../src/cats/roster.ts';
import { INFO } from '../src/track/infos.ts';

const list = (all: [string, string][]): string => `{\n${all.map(([id, name]) => `\t${JSON.stringify(id)}: ${JSON.stringify(name)},`).join('\n')}\n}`;
const tracks = Object.entries(INFO).filter(([id]) => !id.startsWith('_')).map(([id, x]): [string, string] => [id, x.name]), cats = ROSTER.map((c): [string, string] => [c.id, c.name]);
writeFileSync(new URL('../counter/src/names.js', import.meta.url), `// Written by tools/names.ts. Whatever is missing here is shown with its short name.\nexport const TRACKS = ${list(tracks)};\nexport const CATS = ${list(cats)};\n`);
console.log(tracks.length, 'tracks,', cats.length, 'cats');
