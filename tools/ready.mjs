// Is a course ready? Runs every test there is for it and says only what is wrong.
//   node tools/ready.mjs <all|old|new|front|back|a,b,c> [--tests sim,human,monkey,cam,flicker,laps,skips,cost] [--jobs 6] [--out folder] [--again]
// old, new, front and back can be joined: old+back. What each test printed is kept in the folder (default: node_modules/.cache/ready). --again: tests that have printed something there already are not run a
// second time, so that a long round can be taken up where it was left. `cost` needs the page server (npm run dev) and is only run when it is asked for by name.
// A line with ! has to be looked at; a line with - is for whoever wants to know. Exit code 1 if there is a !.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRACK_IDS, defFile } from '../src/track/infos.ts';

if (process.argv.length < 3 || process.argv.slice(2).some((a) => a.startsWith('-') && !['--tests', '--jobs', '--out', '--again'].includes(a))) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l, i, all) => all.slice(0, i + 1).every((x) => x.startsWith('//'))).map((l) => l.slice(3)).join('\n')); process.exit(2); }
const args = process.argv.slice(2), val = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; }, root = fileURLToPath(new URL('..', import.meta.url)), out = val('--out', join(root, 'node_modules/.cache/ready')); mkdirSync(out, { recursive: true });
const OLD = 'school,kitchen,garden,washday,harbor,alley,library,subway,scaffold,dojo,tomb,aquarium,catmas,cardboard,purrspective,threeam,yarnbow'.split(','), front = (id) => id.replace(/-b$/, '');
const GROUPS = { all: () => true, old: (id) => OLD.includes(front(id)), new: (id) => !OLD.includes(front(id)), front: (id) => !id.endsWith('-b'), back: (id) => id.endsWith('-b') };
const which = args[0] && !args[0].startsWith('--') ? args[0] : 'all', every = ['school', ...TRACK_IDS.filter((x) => x !== 'school')], ids = (which.split('+').every((g) => GROUPS[g]) ? every.filter((id) => which.split('+').every((g) => GROUPS[g](id))) : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url)));

const crash = (t) => { const l = t.split('\n').find((x) => /^\s*(\w*Error|Uncaught)\b|failed:|CRASH/.test(x)); return l ? [`! crash: ${l.trim().slice(0, 200)}`] : []; };
/** What sim.ts found out at one speed. */
function sim(t) {
  const bad = crash(t), lines = t.split('\n'); let part = '', trouble = [];
  for (const l of lines) {
    let m; if ((m = l.match(/^Solo, main/))) part = 'main road'; else if ((m = l.match(/^Alternative '([\w-]+)'/))) part = m[1]; else if (/^Race/.test(l)) part = 'race';
    else if (/^ {2}! /.test(l)) bad.push(`! ${l.slice(4).trim().slice(0, 170)}`);
    else if (part !== 'race' && /^ {3,}\d+\.\d\d {2}/.test(l)) trouble.push(l.trim().replace(/\s+/g, ' ').slice(0, 110));
    else if (/NEVER FINISHED/.test(l)) { bad.push(`! ${part}: never finished${trouble.length ? ` (${trouble[0]})` : ''}`); trouble = []; }
    else if ((m = l.match(/ (\d+) incidents/)) && part !== 'race') { if (Number(m[1])) bad.push(`! ${part}: ${m[1]} incidents (${trouble.slice(0, 2).join(' | ')})`); if (/NEVER GOT ONTO IT/.test(l)) bad.push(`! ${part}: the bot never got onto it`); trouble = []; }
    else if (/^ {2}\d\. .*DNF/.test(l)) bad.push(`! race: ${l.trim().slice(0, 60)}`);
  }
  const falls = lines.filter((l) => /^ {2}\d\. /.test(l)).reduce((s, l) => s + Number(l.match(/falls (\d+)/)?.[1] ?? 0), 0); if (falls > 10) bad.push(`- race: ${falls} falls${lines.find((l) => /^ {2}trouble/.test(l))?.replace(/^ {2}trouble/, '').slice(0, 140) ?? ''}`);
  if (!/^ {2}skill 0\.95/m.test(t)) bad.push('! no solo lap at all'); return bad;
}
const human = (t) => { const m = t.match(/per lap ([\d.]+) falls, ([\d.]+) bumps/); if (!m) return [...crash(t), '! no answer']; const bad = []; if (Number(m[1]) > 0.25) bad.push(`! ${m[1]} falls a lap`); if (Number(m[2]) > 1.2) bad.push(`- ${m[2]} bumps a lap`); for (const l of t.split('\n').filter((x) => /^ {4}(fall|bump) near/.test(x))) bad.push(`${/^ {4}fall/.test(l) ? '!' : '-'} ${l.trim()}`); return bad; };
const TESTS = {
  sim50: { weight: 1, cmd: (id) => ['tools/sim.ts', id, '--cc', '50'], read: sim }, sim100: { weight: 1, cmd: (id) => ['tools/sim.ts', id, '--cc', '100'], read: sim }, sim150: { weight: 1, cmd: (id) => ['tools/sim.ts', id, '--cc', '150', '--seeds', '2'], read: sim },
  sim200: { weight: 1, cmd: (id) => ['tools/sim.ts', id, '--cc', '200'], read: sim }, mirror: { weight: 1, cmd: (id) => ['tools/sim.ts', id, '--cc', '150', '--mirror'], read: sim },
  human100: { weight: 1, cmd: (id) => ['tools/human.ts', id, '100', '8'], read: human }, human150: { weight: 1, cmd: (id) => ['tools/human.ts', id, '150', '8'], read: human }, human200: { weight: 1, cmd: (id) => ['tools/human.ts', id, '200', '8'], read: (t) => human(t).map((x) => x.replace(/^!/, '-')) },
  monkey: { weight: 2, cmd: (id) => ['tools/monkey.ts', id, '3', '150'], read: (t) => [...crash(t), ...(/fine:/.test(t) ? [] : t.split('\n').filter((l) => /^ {4}/.test(l)).slice(0, 4).map((l) => `! ${l.trim().slice(0, 200)}`))] },
  cam: { weight: 1, cmd: (id) => ['tools/cam.ts', id], read: (t) => { const bad = crash(t), n = (r) => Number(t.match(r)?.[1] ?? 0); if (n(/hidden (\d+) times/)) bad.push(`! camera: the cat is hidden ${n(/hidden (\d+) times/)} times ${t.split('\n').filter((l, i, a) => /hidden/.test(l) || /hidden/.test(a[i - 1] ?? '')).join(' ').trim().slice(0, 140)}`); if (n(/too close (\d+) times/)) bad.push(`- camera: too close ${n(/too close (\d+) times/)} times`); if (n(/(\d+) jerks/) > 12) bad.push(`- camera: ${n(/(\d+) jerks/)} jerks`); return bad; } },
  flicker: { weight: 1, cmd: (id) => ['tools/flicker.ts', id], read: (t) => { const m = t.match(/: (\d+) to mend/); return m ? (Number(m[1]) ? [`! flicker: ${m[1]} to mend: ${t.split('\n').filter((l) => /^ {2,}\S/.test(l)).slice(0, 3).map((l) => l.trim().slice(0, 150)).join(' | ')}`] : []) : [...crash(t), '! flicker: no answer']; } },
  laps: { weight: 1, cmd: (id) => ['tools/laps.ts', id], read: (t) => (/ fine /.test(t) ? [] : [`! laps: ${t.trim().slice(0, 300)}`]) },
  skips: { weight: 3, cmd: (id) => ['tools/skips.ts', id, '--seconds', '90'], read: (t) => { const bad = crash(t), l = t.split('\n'), m = t.match(/ (\d+) cuts?\b/), q = t.match(/\((\d+) tries(?:, (\d+) ideas left)?/); if (!q || q[1] === '0') bad.push('! skips: not a single try, the computer was too busy'); else if (Number(q[2] ?? 0) > Number(q[1])) bad.push(`- skips: ${q[1]} tries, ${q[2]} ideas left`); if (m) { for (const x of l.slice(1)) { if (/open doors/.test(x)) break; if (/^ {4}\d/.test(x)) bad.push(`! cut: ${x.trim().slice(0, 200)}`); } } return bad; } },
  cost: { weight: 3, cmd: (id) => ['tools/cost.mjs', id], read: (t) => { const m = t.match(/most (\d+)[^\n]*?most ([\d,.]+)/); return [`- ${t.trim().split('\n').pop().slice(0, 220)}`, ...(m && Number(m[1]) > 700 ? ['! too many draw calls'] : [])]; } },
};
const wanted = val('--tests', Object.keys(TESTS).filter((x) => x !== 'cost').join(',')).split(',').flatMap((x) => (TESTS[x] ? [x] : Object.keys(TESTS).filter((y) => y.startsWith(x) || (x === 'sim' && y === 'mirror')))), jobs = ids.flatMap((id) => wanted.map((test) => ({ id, test }))), found = new Map(ids.map((id) => [id, {}])), most = Number(val('--jobs', '6')); let load = 0, left = jobs.length;
const t0 = Date.now(), one = ({ id, test }) => new Promise((done) => {
  const file = join(out, `${id}.${test}.txt`), read = (t) => { let r; try { r = TESTS[test].read(t); } catch (e) { r = [`! ready.mjs could not read this: ${e.message}`]; } found.get(id)[test] = r; left--; done(); };
  if (args.includes('--again') && existsSync(file)) return read(readFileSync(file, 'utf8'));
  const p = spawn(process.execPath, TESTS[test].cmd(id), { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }); let t = '', dead = false; p.stdout.on('data', (d) => { t += d; }); p.stderr.on('data', (d) => { t += d; });
  const clock = setTimeout(() => { dead = true; p.kill(); }, 600_000); p.on('exit', () => { clearTimeout(clock); if (dead) t += '\nCRASH: took longer than ten minutes'; writeFileSync(file, t); read(t); });
});
await new Promise((all) => { if (!jobs.length) all(); const more = () => { while (jobs.length && (load === 0 || load + TESTS[jobs[0].test].weight <= most)) { const j = jobs.shift(), w = TESTS[j.test].weight; load += w; void one(j).then(() => { load -= w; if (args.includes('--verbose')) console.log(`${left} left, ${((Date.now() - t0) / 1000).toFixed(0)} s: ${j.id} ${j.test} ${found.get(j.id)[j.test].length ? found.get(j.id)[j.test].join('; ').slice(0, 120) : 'fine'}`); if (!left) all(); else more(); }); } }; more(); });
let bad = 0; const said = [];
for (const [id, r] of found) { const l = Object.entries(r).flatMap(([test, x]) => x.map((y) => `    ${y[0]} ${test.padEnd(9)}${y.slice(2)}`)), n = l.filter((x) => /^ {4}!/.test(x)).length; bad += n; said.push(`${id.padEnd(15)}${n ? `${n} to look at` : 'ready'}`, ...l.sort((a, b) => (a[4] === '!' ? 0 : 1) - (b[4] === '!' ? 0 : 1))); }
said.push(`${ids.length} courses, ${wanted.length} tests each, ${((Date.now() - t0) / 60000).toFixed(1)} minutes: ${bad ? `${bad} things to look at` : 'everything is ready'}`); console.log(said.join('\n')); writeFileSync(join(out, 'summary.txt'), said.join('\n') + '\n'); if (bad) process.exitCode = 1;
