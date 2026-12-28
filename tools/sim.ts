// Races on a track without drawing anything: the quickest way to find out whether it works.
//   node tools/sim.ts <track> [--cc 150] [--laps 1] [--no-race] [--no-alts] [--trace] [--seeds 3] [--mirror] [--again 8]
// Prints static problems, a solo lap with every incident, every alternative route forced once, and an eight-cat race. --again: one lap says little where things swing and roll. Whatever goes wrong is driven so many times more,
// by other cats that set off later, and the line "again:" says in how many of all laps something happened, and where.
import { performance } from 'node:perf_hooks';
import { ROSTER } from '../src/cats/roster.ts';
import { emptyInput, RF } from '../src/core/types.ts';
import type { CC, RaceConfig, SimEvent, TrackData } from '../src/core/types.ts';
import { RaceSim } from '../src/sim/race.ts';
import { lapEnd } from '../src/sim/route.ts';
import { DT } from '../src/sim/tuning.ts';
import { mirrorTrack } from '../src/track/mirror.ts';
import { check } from './check.ts';
import { defFile } from '../src/track/infos.ts';

const args = process.argv.slice(2), id = args.find((x) => !x.startsWith('--')) ?? 'school'; const opt = (n: string, d: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : d; }, flag = (n: string) => args.includes(`--${n}`);
const cc = opt('cc', 150) as CC; const t0 = performance.now(); const { track: def } = await import(`../src/track/defs/${defFile(id)}.ts`) as { track: import('../src/core/types.ts').TrackDef }; const track = args.includes('--mirror') ? mirrorTrack(def.build()) : def.build(); const f1 = (x: number) => x.toFixed(1), f2 = (x: number) => x.toFixed(2);
const tris = track.parts.reduce((n, p) => n + p.geo.index.length / 3, 0), inst = track.instanced.reduce((n, p) => n + (p.matrices.length / 16) * p.parts.reduce((m, q) => m + q.geo.index.length / 3, 0), 0);
console.log(`${track.info.name}: built in ${f1(performance.now() - t0)} ms; lap ${f1(track.routes[0].length)} units; ${tris} static + ${inst} instanced triangles, ${track.parts.length + track.instanced.length} batches, ${track.collision.surf.length} collision triangles, ${track.movers.length} movers, ${track.rails.length} rails, ${track.routes.length - 1} alternatives, ${track.itemBoxes.length} item boxes, ${track.kibbles.length} kibble, ${track.knockables.length} knockables, ${track.lights.length} lights`);
const problems = check(track); for (const p of problems) console.log('  ! ' + p);
const round = track.laps?.length ?? 1; // a track that counts its laps itself is one long road: only a whole race sees all of it

const at = (T: TrackData, R: RaceSim, i: number) => { const c = R.cats[i], tr = R.trackers[i]; return `s ${f1(tr.s).padStart(6)}${tr.route ? ` (${T.routes[tr.route].id})` : ''} at [${c.pos.toArray().map(f1).join(', ')}] v ${f1(c.speed)}`; };
const along = (p: { distanceToSquared(q: TrackData['routes'][0]['samples'][0]['pos']): number }) => { const m = track.routes[0]; let at = 0, near = Infinity; m.samples.forEach((q, i) => { const d = p.distanceToSquared(q.pos); if (d < near) { near = d; at = i; } }); return at * m.spacing; };
/** Leaves out rails that a bot might catch by accident, which would carry it past the branch it is sent to; its own rails stay, wherever they are, and so do those the main road needs. */
function rails(R: RaceSim, force: number): void {
  if (force > 0) (R as unknown as { rails: TrackData['rails'] }).rails = track.rails.filter((l) => l.points.some((p) => track.routes[force].samples.some((q) => q.pos.distanceToSquared(p) < 9)) || along(l.points[0]) >= track.routes[force].from - 1 || l.points.some((p) => track.routes[0].samples.some((q) => (q.flags & (RF.RAIL | RF.CLIMB)) !== 0 && q.pos.distanceToSquared(p) < 2)));
}
function solo(force: number, laps: number, skill: number, seed = 1): { time: number; incidents: number; took: boolean } {
  const cfg: RaceConfig = { mode: 'timetrial', trackId: id, cc, laps, mirror: false, cats: [ROSTER[0].id], players: [], items: 'none', seed }; const R = new RaceSim(track, cfg); (R.bots[0] as unknown as { skill: number }).skill = skill; R.bots[0]!.force = force; rails(R, force); if (track.routes[force].when === 'final') R.finalLapNow(60); let incidents = 0, took = false, last = 0, slow = 0, state = ''; const limit = lapEnd(track, laps) / 9 + 40;
  while (!R.over && R.time < limit) { R.step({}); if (R.trackers[0].route === force && force > 0) took = true; const c = R.cats[0]; slow = R.time > 2 && c.speed < 4 ? slow + DT : 0; if (slow > 1.2) { slow = -1; incidents++; console.log(`    ${f2(R.time).padStart(6)}  STUCK (${c.state})`.padEnd(46) + at(track, R, 0)); } if (flag('trace') && c.state !== state) { console.log(`     ${f2(R.time)} ${c.state.padEnd(8)} ${at(track, R, 0)}`); state = c.state; } for (const e of R.events) { const s = tell(e); if (s) { if (!s.startsWith('·')) incidents++; if (R.time - last > 0.05 || !s.startsWith('·')) console.log(`   ${f2(R.time).padStart(6)}  ${s.padEnd(34)} ${at(track, R, 0)}`); last = R.time; } } R.events.length = 0; }
  return { time: R.over ? R.finishTime[0] : NaN, incidents, took };
}
const quiet = !flag('trace'); function tell(e: SimEvent): string { switch (e.t) { case 'fall': return 'FELL / rescued'; case 'splash': return 'SPLASH'; case 'bonk': return `BONK ${f2(e.force)}`; case 'hit': return `HIT ${e.kind} by ${e.by}`; case 'trick-land': return e.ok ? '' : 'stumbled a trick'; case 'mantle': return quiet ? '' : `· ${e.perfect ? 'PURRFECT vault' : 'mantle'}`; case 'boost': return quiet ? '' : `· boost ${e.kind} ${e.tier}`; case 'jump': return quiet ? '' : `· jump ${e.kind}`; default: return ''; } }

const times = opt('again', 0);
/** The same way again and again. The cat waits at the line for a while, a bit longer each time, so that whatever moves stands somewhere else when it gets there. */
function again(force: number, laps: number, skill: number, first: { time: number; incidents: number; took: boolean }): void {
  if (!times || (!first.incidents && !Number.isNaN(first.time) && (first.took || !force))) return; const spots: { what: string; way: string; s: number; laps: Set<number> }[] = []; const bad = new Set([0]); let never = Number(Number.isNaN(first.time)), missed = Number(force > 0 && !first.took);
  for (let n = 1; n <= times; n++) {
    const R = new RaceSim(track, { mode: 'timetrial', trackId: id, cc, laps, mirror: false, cats: [ROSTER[(n * 3) % ROSTER.length].id], players: [0], items: 'none', seed: 1 + n }), wait = n * 1.37, limit = lapEnd(track, laps) / 9 + 40 + wait, note = (n: number, what: string, way: string, s: number): void => { bad.add(n); const x = spots.find((y) => y.what === what && y.way === way && Math.abs(y.s - s) < 30); if (x) x.laps.add(n); else spots.push({ what, way, s, laps: new Set([n]) }); }; let took = !force, slow = 0; rails(R, force); if (track.routes[force].when === 'final') R.finalLapNow(60);
    while (R.time < wait) R.step({ 0: emptyInput() }); R.events.length = 0; R.autopilot(0, skill).force = force;
    while (!R.over && R.time < limit) { R.step({}); const c = R.cats[0], tr = R.trackers[0], way = tr.route ? ` (${track.routes[tr.route].id})` : ''; if (tr.route === force) took = true; slow = R.time > wait + 2 && c.speed < 4 ? slow + DT : 0; if (slow > 1.2) { slow = -1; note(n, `STUCK (${c.state})`, way, tr.s); } for (const e of R.events) { const what = tell(e); if (what && !what.startsWith('·')) note(n, what.replace(/ [\d.]+$/, ''), way, tr.s); } R.events.length = 0; }
    if (!R.over) never++; if (!took) missed++; if (!R.over || !took) bad.add(n);
  }
  console.log(`  again: ${bad.size} of ${times + 1} laps went wrong${never ? `, ${never} never finished` : ''}${missed ? `, ${missed} never got onto it` : ''}${spots.length ? `: ${spots.sort((a, b) => b.laps.size - a.laps.size).slice(0, 4).map((x) => `${x.what} near s ${x.s.toFixed(0)}${x.way}${x.laps.size > 1 ? ` x${x.laps.size}` : ''}`).join('; ')}` : ''}`);
}

console.log(`\nSolo, main route only, ${cc} cc:`); for (const sk of [0.95, 0.3]) { const r = solo(0, opt('laps', round), sk); console.log(`  skill ${sk}: ${Number.isNaN(r.time) ? 'NEVER FINISHED' : f2(r.time) + ' s'}, ${r.incidents} incidents (average ${f1(lapEnd(track, opt('laps', round)) / r.time)} units/s)`); again(0, opt('laps', round), sk, r); }
if (!flag('no-alts')) for (let k = 1; k < track.routes.length; k++) { const r = track.routes[k]; if (r.needs) { console.log(`\nAlternative '${r.id}' needs ${r.needs}: not tested solo`); continue; } console.log(`\nAlternative '${r.id}' (${f1(r.length)} units instead of ${f1((r.to - r.from + track.routes[0].length) % track.routes[0].length)}), skill 0.95${r.when ? `, only ${r.when === 'final' ? 'during' : 'before'} the final lap` : ''}:`); const x = solo(k, round, 0.95); console.log(`  ${Number.isNaN(x.time) ? 'NEVER FINISHED' : f2(x.time) + ' s'}, ${x.incidents} incidents${x.took ? '' : ', BUT THE BOT NEVER GOT ONTO IT'}`); again(k, round, 0.95, x); }

if (!flag('no-race')) for (let seed = 1; seed <= opt('seeds', 1); seed++) {
  const cats = ROSTER.slice(0, 8).map((c) => c.id); const R = new RaceSim(track, { mode: 'versus', trackId: id, cc, laps: 3, mirror: false, cats, players: [], items: 'normal', seed }); const spots = new Map<string, number>(); const count: Record<string, number> = {}; const t1 = performance.now(); let ticks = 0; const limit = (track.routes[0].length * 3) / 12 + 60; let firstDone = Infinity;
  while (!R.over && R.time < limit && R.time < firstDone + 45) { R.step({}); ticks++; for (const e of R.events) { count[e.t] = (count[e.t] ?? 0) + 1; if (e.t === 'fall' || e.t === 'bonk' || e.t === 'splash') { const tr = R.trackers[e.cat]; const key = `${e.t} near s ${Math.round(tr.s / 20) * 20}${tr.route ? ` on ${track.routes[tr.route].id}` : ''}`; spots.set(key, (spots.get(key) ?? 0) + 1); } if (e.t === 'finish' && e.place === 1) firstDone = R.time; } R.events.length = 0; }
  const ms = performance.now() - t1; console.log(`\nRace, 8 cats, 3 laps, seed ${seed}: simulated ${f1(ticks * DT)} s in ${f1(ms / 1000)} s (${f2(ms / ticks)} ms per step)`);
  for (const r of R.results()) { const c = R.cats[r.cat]; console.log(`  ${r.place}. ${r.catId.padEnd(9)} ${R.finished[r.cat] ? f2(r.time) : 'DNF at ' + f1(R.trackers[r.cat].dist)}  laps ${r.lapTimes.map(f1).join(' ')}  skill ${f2(R.bots[r.cat]!.skill)}  falls ${c.stats.falls + c.stats.splashes} hits ${c.stats.hits} vaults ${c.stats.purrfect}/${c.stats.vaults} tricks ${c.stats.tricks} drifts ${c.stats.drifts} wall ${f1(c.stats.wallrun)} rail ${f1(c.stats.rail)} knocked ${c.stats.knocked}`); }
  console.log('  events: ' + Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')); const worst = [...spots].sort((a, b) => b[1] - a[1]).slice(0, 12); if (worst.length) console.log('  trouble: ' + worst.map(([k, v]) => `${k} x${v}`).join('; '));
}
