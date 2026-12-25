// Counts the golden sardines of every track (one per side route) and writes the table the menus and the rewards use.
//   node tools/ways.ts          all finished tracks
//   node tools/ways.ts --look   only prints where they hide
import { existsSync, writeFileSync } from 'node:fs';
import { hidingPlaces } from '../src/game/hiding.ts';
import { INFO } from '../src/track/infos.ts';

const odd = process.argv.slice(2).find((a) => a !== '--look'); if (odd) { console.log(`I do not know ${odd}. Without anything I count all tracks and write src/game/ways.ts; with --look I only print.`); process.exit(1); }
const look = process.argv.includes('--look'), rows: string[] = []; let sum = 0;
for (const id of Object.keys(INFO)) {
  if (id === 'school' || !existsSync(new URL(`../src/track/defs/${id}.ts`, import.meta.url))) continue;
  const { track } = await import(`../src/track/defs/${id}.ts`), T = track.build(), list = hidingPlaces(T); sum += list.length; if (list.length) rows.push(`  ${id}: ${list.length},`);
  console.log(id.padEnd(13), String(list.length).padStart(2), look ? list.map((h) => `${h.id}${h.when ? ` (${h.when})` : ''} at ${h.pos.toArray().map((x) => x.toFixed(0)).join(' ')}, ${h.off.toFixed(0)} from the road`).join('\n                 ') : '', list.length < T.routes.length - 1 ? `MISSING ${T.routes.length - 1 - list.length}` : '');
}
console.log('together', sum); if (!look) writeFileSync(new URL('../src/game/ways.ts', import.meta.url), `// Golden sardines per track: one on every side route. Written by tools/ways.ts.\nexport const WAYS: Record<string, number> = {\n${rows.join('\n')}\n};\n`);
