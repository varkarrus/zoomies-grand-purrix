// Follows one bot closely: where it is, what it wants, which buttons it holds.
//   node tools/trace.ts <track> <route> [skill 0.95] [from 0] [to 99] [every 0.25] [cc 150]        route: 0 = main only, k = take the k-th alternative
import { ROSTER } from '../src/cats/roster.ts';
import type { CC, TrackDef } from '../src/core/types.ts';
import { RaceSim } from '../src/sim/race.ts';
import { defFile } from '../src/track/infos.ts';

const [id = 'kitchen', force = '0', skill = '0.95', from = '0', to = '99', every = '0.25', cc = '150'] = process.argv.slice(2);
const { track: def } = (await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: TrackDef }; const track = def.build();
const R = new RaceSim(track, { mode: 'timetrial', trackId: id, cc: Number(cc) as CC, laps: 1, mirror: false, cats: [ROSTER[0].id], players: [], items: 'none', seed: 1 });
const bot = R.bots[0]!; (bot as unknown as { skill: number }).skill = Number(skill); bot.force = /^\d+$/.test(force) ? Number(force) : Math.max(0, track.routes.findIndex((r) => r.id === force)); // a number or a name
if (track.routes[bot.force].when === 'final') R.finalLapNow(60);
const f = (x: number, d = 1): string => x.toFixed(d), P = (v: { toArray(): number[] }, d = 1): string => v.toArray().map((x) => f(x, d)).join(', '); let n = 0; const step = Math.max(1, Math.round(Number(every) * 120));
while (!R.over && R.time < Number(to)) {
  R.events.length = 0; R.step({}); if (R.time < Number(from) || (n++ % step !== 0 && !R.events.length)) continue;
  const c = R.cats[0], t = R.trackers[0], i = bot.input;
  console.log(`${f(R.time, 2)} ${c.state.padEnd(8)} s ${f(t.s, 0)} ${track.routes[t.route].id} plan ${bot.guide.plan} off ${f(t.off)} [${P(c.pos)}] heading [${P(c.h, 2)}] speed ${f(c.speed)} rise ${f(c.vel.dot(c.up))} steer ${f(i.steer, 2)}${i.throttle < 1 ? ` throttle ${f(i.throttle)}` : ''}${i.brake ? ` BRAKE ${f(i.brake)}` : ''}${i.jump ? ' JUMP' : ''}${i.drift ? ' DRIFT' : ''} on ${c.surf.type}${c.ledgeEta >= 0 ? ` ledge in ${f(c.ledgeEta, 2)}` : ''}${c.trick ? ` trick ${f(c.trick, 2)}` : ''}${R.events.length ? '   << ' + R.events.map((e) => e.t).join(', ') : ''}`);
}
