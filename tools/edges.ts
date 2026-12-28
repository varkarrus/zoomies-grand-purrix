// Edges everybody hangs on: where do most cats haul themselves up something, or stop dead against it, although the way says nothing of a wall? The rim of a trampoline, a mattress, a table top a little too high.
//   node tools/edges.ts <track|all|a,b> [--runs 4] [--more]
// Good bots and clumsy ones take every way at every speed. A place counts at the speed where it is worst: ! = half of those who pass there hang on it, or two in five if that is five cats or more, and the way has no climb, wall, rail or leap within 8 units; - = a third of them,
// or a leap that is no leap up and still ends at the edge. A vault that costs nothing is none. Cure: a hem flatter than 45 degrees that ends below the paws of the lowest cat, or a road that arrives higher. Exit code 1 if there is a !. --more: from one in six.
import { Vector3 } from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import { RF, type CC, type TrackData } from '../src/core/types.ts';
import { RaceSim } from '../src/sim/race.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';

/** Measured, and left as it is: near which place, and why. */
const KNOWN: Record<string, { at: [number, number, number]; why: string }[]> = {
  'burrow-b': [{ at: [75, -111, 89], why: 'a stone in the dive one is meant to steer round, and only clumsy people at 200 cc do not, see docs/issues/burrow-b.md' }],
};
const CCS = [50, 100, 150, 200] as const, EVERY = 8 /* ticks between two footprints */, args = process.argv.slice(2), more = args.includes('--more'), n0 = args.indexOf('--runs'), RUNS = n0 < 0 ? 4 : Number(args[n0 + 1]), which = args.find((x, i) => !x.startsWith('--') && (n0 < 0 || i !== n0 + 1)) ?? 'all';

interface Stop { pos: Vector3; lap: number; cc: CC; way: number; i: number; hang: boolean; before: number; after: number }
interface Lap { cc: CC; prints: number[] }
/** One lap on one way; a side way only until it is over. */
function drive(T: TrackData, id: string, cc: CC, way: number, n: number, stops: Stop[], laps: Lap[]): void {
  const good = n % 2 === 0, R = new RaceSim(T, { mode: 'timetrial', trackId: id, cc, laps: 1, mirror: false, cats: [ROSTER[(n * 7 + way) % ROSTER.length].id], players: [], items: 'none', seed: 11 + n }), bot = R.bots[0]!, c = R.cats[0], tr = R.trackers[0], r = T.routes[way], L = T.routes[0].length;
  (bot as unknown as { skill: number }).skill = good ? 0.9 : 0.6; bot.sloppy = good ? 0 : 1; bot.force = way; if (r.when === 'final') R.finalLapNow(60);
  const prints: number[] = [], speeds: number[] = [], lap = laps.push({ cc, prints }) - 1, limit = L / 9 + 40; let was = '', open: Stop | null = null, tick = 0, been = false;
  while (!R.finished[0] && R.time < limit) {
    R.events.length = 0; R.step({}); if (tick++ % EVERY === 0) { prints.push(c.pos.x, c.pos.y, c.pos.z); speeds.push(c.speed); }
    const stop = (hang: boolean): Stop => { const s = { pos: c.pos.clone(), lap, cc, way: tr.route, i: tr.i, hang, before: speeds[Math.max(0, speeds.length - 4)], after: 0 }; stops.push(s); return s; };
    if (c.state !== was) { if (c.state === 'mantle') open = stop(true); else if (was === 'mantle' && open) open.after = c.speed; was = c.state; }
    if (R.events.some((e) => e.t === 'bonk' && e.force > 0.4)) stop(false);
    if (way && tr.route === way) been = true; if (been && tr.route === 0) { const on = tr.s - r.to; if (on > 80 && on < L / 2) break; }
  }
}

const ids = which === 'all' ? TRACK_IDS : which.split(',');
for (const id of ids) {
  const T = ((await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: { build(): TrackData } }).track.build(), stops: Stop[] = [], laps: Lap[] = [], found: { rate: number; bad: boolean; l: string }[] = [];
  for (const cc of CCS) T.routes.forEach((r, way) => { if (!r.needs) for (let n = 0; n < RUNS + (way ? 0 : 2); n++) drive(T, id, cc, way, n, stops, laps); });
  const left = new Set(stops); for (const first of stops) {
    if (!left.has(first)) continue; const here = [...left].filter((x) => x.pos.distanceTo(first.pos) < 7); for (const x of here) left.delete(x);
    const mid = here.reduce((s, x) => s.add(x.pos), new Vector3()).divideScalar(here.length), by = laps.map((l) => { for (let i = 0; i < l.prints.length; i += 3) if ((l.prints[i] - mid.x) ** 2 + (l.prints[i + 1] - mid.y) ** 2 + (l.prints[i + 2] - mid.z) ** 2 < 64) return true; return false; });
    const slow = here.filter((x) => !x.hang || x.after < 0.9 * x.before), rows = CCS.map((cc) => ({ cc, all: laps.filter((l, i) => l.cc === cc && by[i]).length, hung: new Set(slow.filter((x) => x.cc === cc).map((x) => x.lap)).size })).filter((x) => x.all >= 4);
    const top = rows.sort((a, b) => b.hung / b.all - a.hung / a.all)[0]; if (!top || top.hung < 3) continue; const rate = top.hung / top.all; if (rate < (more ? 1 / 6 : 1 / 3)) continue;
    const { way, i } = first, r = T.routes[way], N = r.samples.length, near = (d: number) => r.samples[r.closed ? (i + d + N) % N : Math.max(0, Math.min(N - 1, i + d))], reach = Math.round(8 / r.spacing); let flags = 0; for (let d = -reach; d <= reach; d++) flags |= near(d).flags;
    const q = near(0), off = mid.distanceTo(q.pos), up = near(2 * reach).pos.y - near(-reach).pos.y; if (flags & (RF.CLIMB | RF.WALL_L | RF.WALL_R | RF.RAIL) || off > q.halfWidth + 5 || (flags & RF.AIR && (up > 2.5 || rate < 0.5))) continue;
    const known = KNOWN[id]?.find((k) => mid.distanceTo(new Vector3(...k.at)) < 12), hung = slow.filter((x) => x.hang), lost = hung.length ? `, ${(100 * hung.reduce((s, x) => s + x.after / Math.max(1, x.before), 0) / hung.length).toFixed(0)} % of their speed left` : '';
    found.push({ rate, bad: (rate >= 0.5 || (rate >= 0.4 && top.hung >= 5)) && !(flags & RF.AIR) && !known, l: `${r.id} s ${q.s.toFixed(0)}, [${mid.toArray().map((x) => x.toFixed(0)).join(', ')}]: ${rows.sort((a, b) => a.cc - b.cc).map((x) => `${x.hung} of ${x.all} at ${x.cc} cc`).join(', ')} ${hung.length * 2 >= slow.length ? 'haul themselves up' : 'run into it'}${lost}${flags & RF.AIR ? ' (a leap ends here)' : ''}${known ? ` (known: ${known.why})` : ''}` });
  }
  found.sort((a, b) => Number(b.bad) - Number(a.bad) || b.rate - a.rate); const bad = found.filter((x) => x.bad).length;
  console.log(`${id} ${bad} to mend, ${found.length - bad} to look at${found.map((x) => `\n    ${x.bad ? '!' : '-'} ${x.l}`).join('')}`); if (bad) process.exitCode = 1;
}
