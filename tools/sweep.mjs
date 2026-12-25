// Every track at a glance: static checks, solo laps, all alternatives and an eight-cat race, one line per track.
//   node tools/sweep.mjs [--cc 150] [--no-race] [--only kitchen,garden] [--jobs 3] [--mirror]
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
const args = process.argv.slice(2), val = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; }, ids = val('--only', 'school,kitchen,garden,washday,harbor,alley,library,subway,scaffold,dojo,tomb,aquarium,catmas,cardboard,purrspective,threeam,yarnbow').split(',').filter((id) => existsSync(new URL(`../src/track/defs/${id}.ts`, import.meta.url)));
const run = (id) => new Promise((done) => {
  const t0 = Date.now(), p = spawn(process.execPath, ['tools/sim.ts', id, '--cc', val('--cc', '150'), ...['--no-race', '--mirror'].filter((x) => args.includes(x))], { cwd: new URL('..', import.meta.url), stdio: ['ignore', 'pipe', 'pipe'] }); let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('exit', () => {
    const lines = out.split('\n'), solo = lines.filter((l) => /^ {2}skill/.test(l)).map((l) => `${l.match(/: (.*?) \(/)?.[1] ?? l.trim()}`), alts = [], race = lines.filter((l) => /^ {2}\d\. /.test(l)), notes = lines.filter((l) => /^ {2}! /.test(l)); let alt = '';
    for (const l of lines) { const m = l.match(/^Alternative '(\w+)'/); if (m) alt = m[1]; else if (alt && /^ {2}(\d|NEVER)|incidents/.test(l) && !/^ {4}/.test(l)) { alts.push({ alt, text: l.trim() }); alt = ''; } }
    const bad = alts.filter((a) => !/ 0 incidents/.test(a.text)), t = race.map((l) => Number(l.match(/(\d+\.\d+)/)?.[1])), falls = race.reduce((s, l) => s + Number(l.match(/falls (\d+)/)?.[1] ?? 0), 0), crash = /Error|failed/.test(out) ? ` CRASH ${lines.find((l) => /Error|failed/.test(l))?.slice(0, 160)}` : '';
    console.log(`${id.padEnd(12)} solo ${solo.join(' / ') || '-'} | ${alts.length} side routes${bad.length ? `, trouble: ${bad.map((a) => `${a.alt} (${a.text})`).join(', ')}` : ', all clean'}${race.length ? ` | race ${race.length} cats, ${t[0]} to ${t[t.length - 1]} s, ${falls} falls` : ''}${notes.length ? ` | ${notes.length} notes: ${notes[0].trim().slice(0, 110)}` : ''}${crash} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); done();
  });
});
await Promise.all(Array.from({ length: Number(val('--jobs', '3')) }, async () => { for (let id = ids.shift(); id; id = ids.shift()) await run(id); }));
