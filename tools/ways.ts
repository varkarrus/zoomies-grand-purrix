// Counts the golden sardines of every track (one per side route) and writes the table the menus and the rewards use.
//   node tools/ways.ts          all finished tracks
//   node tools/ways.ts --look   only prints where they hide
//   node tools/ways.ts --check  only compares with the table, and exit code 1 if it is older than the tracks (build.mjs asks this)
// Tracks that say `draft: true` do not get into a build (vite.config.ts), so their tins do not count either.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { WAYS } from '../src/game/ways.ts';
import { hidingPlaces } from '../src/game/hiding.ts';
import { defFile, INFO } from '../src/track/infos.ts';

const odd = process.argv.slice(2).find((a) => a !== '--look' && a !== '--check'); if (odd) { console.log(`I do not know ${odd}. Without anything I count all tracks and write src/game/ways.ts; with --look I only print, with --check I only compare.`); process.exit(1); }
const look = process.argv.includes('--look'), check = process.argv.includes('--check'), rows: string[] = [], old: string[] = []; let sum = 0;
for (const id of Object.keys(INFO)) {
  const file = new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url), there = existsSync(file) && !/\bdraft: true\b/.test(readFileSync(file, 'utf8')); if (id === 'school') continue; if (!there) { if (WAYS[id]) old.push(`${id}: ${WAYS[id]}, but it is not finished`); continue; }
  const { track } = await import(`../src/track/defs/${defFile(id)}.ts`), T = track.build(), list = hidingPlaces(T); sum += list.length; if (list.length !== (WAYS[id] ?? 0)) old.push(`${id}: ${WAYS[id] ?? 0}, but there are ${list.length}`); if (list.length) rows.push(`  ${/^\w+$/.test(id) ? id : `'${id}'`}: ${list.length},`);
  if (!check) console.log(id.padEnd(13), String(list.length).padStart(2), look ? list.map((h) => `${h.id}${h.when ? ` (${h.when})` : ''} at ${h.pos.toArray().map((x) => x.toFixed(0)).join(' ')}, ${h.off.toFixed(0)} from the road`).join('\n                 ') : '', list.length < T.routes.length - 1 ? `MISSING ${T.routes.length - 1 - list.length}` : '');
}
if (check) { if (old.length) console.log(`src/game/ways.ts is older than the tracks. Run: node tools/ways.ts\n  ${old.join('\n  ')}`); process.exit(old.length ? 1 : 0); }
console.log('together', sum); if (!look) writeFileSync(new URL('../src/game/ways.ts', import.meta.url), `// Golden sardines per track: one on every side route. Written by tools/ways.ts.\nexport const WAYS: Record<string, number> = {\n${rows.join('\n')}\n};\n`);
