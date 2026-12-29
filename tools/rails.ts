// Does whoever hops on a rail come down on a rail? Cats are set on every rail and hop there: both ways round, at every speed, with a short press and a long one, with a flip, with a boost, and with the stick over to one side.
//   node tools/rails.ts <track|all|a,b> [--every 8] [--more]
// ! = a hop straight on that misses its rail, or a change of lanes (there is another rail beside it, on that side) that ends beside both. - = a hop straight on that ends on something above the rail, or many hops to a side where nothing is that end in nothing.
// Hops that go on over the end of the rail are left out. Cure: keep 5.5 units free above a rail, first of all where it bends (docs/TRACK_GUIDE.md); the rule itself is in src/sim/cat.ts, `choose` and `follow`.
// --every: units between two places, 8 for one course, 24 for all of them (about a minute). --more: every place that is one line's worth. Exit code 1 if there is a !.
import { isMainThread } from 'node:worker_threads';
import { Vector3 } from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import { emptyInput, type CC, type CatInput, type RailData, type TrackData } from '../src/core/types.ts';
import { Cat } from '../src/sim/cat.ts';
import { RaceSim } from '../src/sim/race.ts';
import { Tracker } from '../src/sim/route.ts';
import { DT } from '../src/sim/tuning.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';
import { crew, trackOf, work } from './crew.ts';

interface Job { id: string; every: number; more: boolean }
const KINDS = ['straight on, short', 'straight on, long', 'straight on, with a flip', 'straight on, with a boost', 'to the next rail', 'to a side with no rail'] as const, ENDS = ['the same rail', 'another rail', 'something above', 'something below', 'nothing: the paw'] as const;
interface Out { id: string; rails: number; bad: number; seen: number; sum: number[][]; lines: string[] }
interface Hop { r: RailData; s: number; dir: number; press: number; stick: number; side: number; extra: '' | 'flip' | 'boost'; kind: number }

const CCS = [50, 100, 150, 200] as const, PACK = 48 /* cats at once */, WAIT = 0.15, NEAR = 3.4 /* a rail so near is a lane */, UP = new Vector3(0, 1, 0), p = new Vector3(), q = new Vector3(), d = new Vector3(), right = new Vector3(), tan = new Vector3();

/** Is there a rail beside `r` at `s`, to that `side` of somebody who goes `dir` along it, and does it go on for a while? */
function lane(T: TrackData, r: RailData, s: number, dir: number, side: number): boolean {
  const i = Math.max(0, Math.min(r.points.length - 1, Math.round(s / r.spacing))); tan.copy(r.tangents[i]).multiplyScalar(dir); right.crossVectors(tan, UP).normalize();
  return T.rails.some((o) => o !== r && o.mover === r.mover && o.points.some((x, k) => { d.copy(x).sub(r.points[i]); const at = o.tangents[k].dot(tan), l = d.dot(right) * side; return Math.abs(d.dot(tan)) < 1 && l > 0.5 && l < NEAR && Math.abs(d.y) < 1.6 && Math.abs(at) > 0.9 && (at > 0 ? o.points.length - 1 - k : k) * o.spacing > 6; }));
}

/** Which way along it does the race go? 0: both, or none. */
function onward(T: TrackData, r: RailData): number {
  let way = 0; for (let k = 0; k < r.points.length; k += 4) { let near = 100, dot = 0; for (const o of T.routes) for (const x of o.samples) { const n = x.pos.distanceToSquared(r.points[k]); if (n < near) { near = n; dot = x.tan.dot(r.tangents[k]); } } way += dot; } return Math.abs(way) < 1 ? 0 : Math.sign(way);
}

function test(T: TrackData, { id, every, more }: Job): Out {
  const ways = new Map(T.rails.map((r) => [r, onward(T, r)] as const)), sum = KINDS.map(() => ENDS.map(() => 0)), missed: { hop: Hop; cc: CC; end: number; at: number; pos: Vector3 }[] = []; let turn = 0;
  // so much level ground lies along each rail: a hop that keeps over it is so far on
  const level = new Map(T.rails.map((r) => { const h = [0]; for (let i = 1; i < r.points.length; i++) h.push(h[i - 1] + Math.hypot(r.points[i].x - r.points[i - 1].x, r.points[i].z - r.points[i - 1].z)); return [r, h] as const; }));
  const along = (r: RailData, s: number, run: number): number => { const h = level.get(r)!, n = h.length - 1, x = Math.max(0, Math.min(n - 1e-6, s / r.spacing)); let k = Math.floor(x); const want = h[k] + (h[k + 1] - h[k]) * (x - k) + run; if (want <= 0 || want >= h[n]) return -1; while (h[k + 1] < want) k++; while (h[k] > want) k--; return (k + (want - h[k]) / Math.max(1e-6, h[k + 1] - h[k])) * r.spacing; };
  const high = (r: RailData, s: number): number => { const x = Math.min(r.points.length - 1.001, s / r.spacing), k = Math.floor(x); return r.points[k].y + (r.points[k + 1].y - r.points[k].y) * (x - k); };

  /** `late`: so many seconds into the last lap, when some rails only come, and others leave. */
  const run = (hops: Hop[], cc: CC, late: number): void => {
    const cats = hops.map((_, i) => ROSTER[(turn + i) % ROSTER.length].id), R = new RaceSim(T, { mode: 'timetrial', trackId: id, cc, laps: 99, mirror: false, cats, players: hops.map((_, i) => i), items: 'none', seed: 1 }), inputs: Record<number, CatInput> = {}; turn += hops.length;
    Object.assign(R, { bumps() {}, pickups() {}, knockBodies() {} }); while (R.time < 0.05) R.step({}); if (late >= 0) { R.finalLapNow(late); R.step({}); } // they are not to be in each other's way
    const st = hops.map((hop, i) => {
      const c = (R.cats[i] = new Cat(i, ROSTER.find((x) => x.id === cats[i])!, cc)), r = hop.r, m = r.mover === undefined ? null : R.world.movers[r.mover]; p.copy(r.points[Math.min(r.points.length - 1, Math.round(hop.s / r.spacing))]); if (m) p.applyQuaternion(m.quat).add(m.pos);
      c.place(p, 0); c.rail = r; c.railS = hop.s; c.railDir = hop.dir; c.spd = c.par.top * 1.12; c.state = 'rail'; c.stateT = 1; if (hop.extra === 'boost') c.boost('pad', 1.42, 1.6, 2, R); R.trackers[i] = new Tracker(T, p, R.ctx); inputs[i] = { ...emptyInput(), throttle: 1 };
      return { hop, c, m, s: hop.s, off: -1, run: 0, due: -1, dueT: 0, past: false, was: new Vector3(), end: -1 };
    });
    let left = st.length; for (let t = 0; left > 0 && t < 6; t += DT) {
      st.forEach((x, i) => { const h = t - WAIT, k = x.hop; inputs[i].jump = (h >= 0 && h < k.press) || (k.extra === 'flip' && h > k.press + 0.05 && h < k.press + 0.15); inputs[i].steer = k.side * (k.stick ? k.stick : h >= -0.05 && h < 0.05 ? 1 : 0); }); R.events.length = 0; R.step(inputs);
      for (const x of st) {
        if (x.end !== -1) continue; const c = x.c, r = x.hop.r; q.copy(c.pos); if (x.m) q.sub(x.m.pos).applyQuaternion(x.m.inv); // everything as the rail sees it
        if (x.off < 0) { if (c.state === 'rail') x.s = c.railS; else if (t < WAIT - DT) { x.end = -2; left--; continue; } /* rode over its end */ else x.off = t; x.was.copy(q); continue; }
        if (!x.past && c.state !== 'rail') { // where would it be if it had kept over its rail?
          x.run += Math.hypot(q.x - x.was.x, q.z - x.was.z); x.was.copy(q); const s = along(r, x.s, x.run * x.hop.dir); if (s >= 0) { if (x.due < 0 && t - x.off > 0.03 && q.y <= high(r, s) + 0.02) { x.due = s; x.dueT = t; } }
          else if (q.y > high(r, x.hop.dir > 0 ? r.length : 0) - 1.5) { x.end = -2; left--; continue; } /* over the end and on */ else x.past = true; // it was well below by then: it has missed it
        }
        if (c.state === 'air') continue; left--; x.end = c.state === 'rail' ? (c.rail === r ? 0 : 1) : c.state === 'respawn' ? 4 : x.due >= 0 && t > x.dueT + 0.06 ? 3 : 2;
        let { kind } = x.hop; if (x.hop.side) { const at = x.due >= 0 ? x.due : x.end === 0 ? c.railS : Math.max(0, along(r, x.s, x.run * x.hop.dir)); kind = x.end === 1 || (lane(T, r, x.s, x.hop.dir, x.hop.side) && lane(T, r, at, x.hop.dir, x.hop.side)) ? 4 : 5; x.hop.kind = kind; }
        sum[kind][x.end]++; if (x.end > 1) missed.push({ hop: x.hop, cc, end: x.end, at: x.s, pos: c.pos.clone() });
      }
    }
  };

  for (const late of [-1, 6, 60]) for (const cc of CCS) {
    const hops: Hop[] = []; let n = 0;
    for (const r of T.rails) {
      if (r.mover === undefined ? late >= 0 : !there(T, id, r, late)) continue;
      for (let s = 3; s < r.length - 3; s += every) for (const dir of [1, -1]) {
        n++; const add = (press: number, side: number, stick: number, extra: Hop['extra'], kind: number): void => { hops.push({ r, s, dir, press, side, stick, extra, kind }); };
        add(0.05, 0, 0, '', 0); add(0.4, 0, 0, '', 1); add(0.4, 0, 0, 'flip', 2); add(0.4, 0, 0, 'boost', 3); for (const side of [-1, 1]) [0.05, 0.4].forEach((press, k) => add(press, side, [0, 0.5, 1][(n + k + CCS.indexOf(cc)) % 3] /* a touch, half over, all the way */, '', 5));
      }
    }
    for (let i = 0; i < hops.length; i += PACK) run(hops.slice(i, i + PACK), cc, late);
  }

  // what went wrong, rail by rail and place by place
  const lines: { bad: boolean; n: number; l: string }[] = [], total = (kind: number): number => sum[kind].reduce((a, b) => a + b, 0), left = new Set(missed);
  for (const x of missed) {
    if (!left.has(x)) continue; const what = (y: typeof x): string => (y.hop.kind < 4 ? (y.end > 2 ? 'straight' : 'above') : y.hop.kind === 4 ? (y.end > 2 ? 'lane' : 'laneabove') : y.end === 4 ? 'off' : ''), w = what(x), back = x.hop.dir === -(ways.get(x.hop.r) ?? 0), here = [...left].filter((y) => y.hop.r === x.hop.r && Math.abs(y.at - x.at) < 20 && what(y) === w && (y.hop.dir === x.hop.dir || w === 'straight' || w === 'lane')); for (const y of here) left.delete(y); if (!w) continue;
    const bad = w === 'straight' || w === 'lane', speeds = [...new Set(here.map((y) => y.cc))].sort((a, b) => a - b).join(', '); if (!bad && !more && (back || here.length < (w === 'off' ? 6 : 3))) continue; // the wrong way round nobody rides for long
    lines.push({ bad, n: here.length, l: `rail ${x.hop.r.id} from s ${Math.min(...here.map((y) => y.at)).toFixed(0)} to ${Math.max(...here.map((y) => y.at)).toFixed(0)}, near [${x.pos.toArray().map((v) => v.toFixed(0)).join(', ')}]: ${here.length} hops ${{ straight: 'straight on miss it', above: 'straight on end on something above it', lane: 'to the rail beside it miss both', laneabove: 'to the rail beside it end on something above', off: 'to a side with nothing there fall' }[w]} (${speeds} cc)` });
  }
  lines.sort((a, b) => Number(b.bad) - Number(a.bad) || b.n - a.n); const bad = lines.filter((x) => x.bad).length;
  return { id, rails: T.rails.length, bad, seen: lines.length - bad, sum, lines: [`${id} ${bad} to mend, ${lines.length - bad} to look at (${T.rails.length} rails, ${KINDS.reduce((n, _, k) => n + total(k), 0)} hops)`, ...lines.map((x) => `    ${x.bad ? '!' : '-'} ${x.l}`)] };
}
/** Is a rail that rides on something there at that time? What is not there yet waits deep below. */
function there(T: TrackData, id: string, r: RailData, late: number): boolean { const R = new RaceSim(T, { mode: 'timetrial', trackId: id, cc: 100, laps: 99, mirror: false, cats: [ROSTER[0].id], players: [0], items: 'none', seed: 1 }); while (R.time < 0.05) R.step({}); if (late >= 0) R.finalLapNow(late); R.step({}); return R.world.movers[r.mover!].pos.y > -200; }

if (isMainThread) {
  const args = process.argv.slice(2), n = args.indexOf('--every'), which = args.find((x, i) => !x.startsWith('--') && (n < 0 || i !== n + 1)) ?? 'all', ids = which === 'all' ? [...TRACK_IDS] : which.split(','), every = n < 0 ? (ids.length > 8 ? 24 : 8) : Number(args[n + 1]), all = KINDS.map(() => ENDS.map(() => 0)); let bad = 0, t0 = Date.now();
  const show = (o: Out): void => { console.log(o.lines.join('\n')); bad += o.bad; o.sum.forEach((v, k) => v.forEach((x, e) => { all[k][e] += x; })); }, jobs = ids.map((id) => ({ id, every, more: args.includes('--more') }));
  if (jobs.length < 3) for (const j of jobs) show(test(await trackOf(j.id), j)); else await crew<Job, Out>(import.meta.url, jobs, 5, show, (e, j) => { console.log(`${j.id} 1 to mend, 0 to look at\n    ! CRASH: ${e.message.slice(0, 200)}`); bad++; });
  if (all.flat().some((x) => x > 0)) console.log(`\n${'where hops come down, in %'.padEnd(28)}${'hops'.padStart(8)}${ENDS.map((x) => x.padStart(18)).join('')}\n${KINDS.map((k, i) => { const m = all[i].reduce((a, b) => a + b, 0); return `${k.padEnd(28)}${String(m).padStart(8)}${all[i].map((x) => (x ? ((100 * x) / m).toFixed(x / m < 0.0995 ? 2 : 1) : '-').padStart(18)).join('')}`; }).join('\n')}`);
  if (ids.length > 1) console.log(`${ids.length} courses, ${((Date.now() - t0) / 1000).toFixed(0)} s: ${bad ? `${bad} places to mend` : 'whoever hops on a rail comes down on a rail'}`); if (bad) process.exitCode = 1;
} else work(async (job: Job) => test(await trackOf(job.id), job));
