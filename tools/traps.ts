// Where do people get lost beside the road: fall through a gap, end up inside something hollow, hang on a wall, stand in a pocket and wait for the big paw?
//   node tools/traps.ts <track|all|a,b> [--quick] [--more] [--jobs 3]     Backsides as well (<track>-b). A minute for a course, two for a long one or on a busy computer; a third of that with --quick
// Three searches, and what they find in the same place is one line:
//   held up   clumsy people alone and races of eight with items, at 100, 150 and 200 cc: who makes no headway for more than 3 s?
//   thrown    cats are thrown off the road every few units along every way, to both sides, and then try to get on, to get back, or press anything: who needs more than 4 s until he races again or is fetched?
//             Below a rope or a long flight of stairs everybody comes down somewhere else: so what they lose is added up for whole stretches of a way as well (`garland 113 to 172: of 14 cats that come off there ...`)
//   doors     from the road on foot over everything one can stand on: where does one get into something hollow within a few steps? A cat with the game's own physics has to manage it as well
// Inside something = in most directions, upwards and level, there are faces that stop paws and are not drawn, because one looks at their backs: the sky, and an invisible ceiling. That is a fault even if the paw is quick:
// close the gap, or fill the hollow with `kill` (a sheet 0.1 to 0.2 above its floor), which fetches at once and counts as mended here.
// Prints `<id> <n> to mend, <m> to look at`, then the places, worst first: ! has to be mended (or gets a reason in KNOWN), - may be bad luck. Exit code 1 if there is a !. --more: every place, not only five of the second kind.
import { existsSync } from 'node:fs';
import { isMainThread } from 'node:worker_threads';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import { clamp } from '../src/core/math.ts';
import { Rng } from '../src/core/rng.ts';
import { emptyInput, RF } from '../src/core/types.ts';
import type { CC, CollisionTris, MeshPart, MotionContext, RaceConfig, RouteSample, TrackData } from '../src/core/types.ts';
import { Cat } from '../src/sim/cat.ts';
import { Overboard } from '../src/sim/overboard.ts';
import { RaceSim } from '../src/sim/race.ts';
import { standIn, Tracker } from '../src/sim/route.ts';
import { DT } from '../src/sim/tuning.ts';
import { makeHit, World, type Hit } from '../src/sim/world.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';
import { TrackKit } from '../src/track/kit.ts';
import { crew, trackOf, work } from './crew.ts';

/** Places somebody has looked at and accepted, with the reason: they are only shown. */
const KNOWN: Record<string, { at: [number, number, number]; why: string }[]> = {
  time: [{ at: [836, 3, 400], why: 'the wall of the bowl is open at its ends, closed ones stood in the way, see docs/issues/time.md' }],
  manors: [{ at: [78, 22, -24], why: 'over the parapet into the well of the tower, and up the stair again by himself: 2 in 180 clumsy laps, 4 to 5 s' }],
  subway: [{ at: [-57, 0, -252], why: 'the hollow sphinx: the way of the last lap flies through it, so no net fits. 0 of 167 more throws got in' }],
  'kaiju-b': [{ at: [-152, 34, 14], why: 'the long scratching wall of the main road: whoever is hit there falls and climbs up again, always moving' }],
  kaiju: [{ at: [-150, 36, -97], why: 'behind the unseen rail beside the fallen tower for 0.8 s, one of 1426 thrown cats' }],
};
/** Seconds without headway, seconds beside the road, and seconds inside something that count as a find. */
const HELD = 3, AWAY = 4, DARK = 0.6;
/** What is too much at one place, all finds together: seconds inside something (double for a door within `CLOSE` steps from the road); seconds without headway, and seconds beside the road, above what a fall usually costs. Both count half for whoever got on by himself. */
const DEEP = 5, CAUGHT = 6, LOST = 18, CLOSE = 3;
/** So long a piece of a way is looked at as one. How many cats are slow there, which share of them all, and what they lose together: worth a look, and too much. More than at a single place, for there is always some bad luck on so much road. */
const STRETCH = { long: 60, cats: [6, 10], share: [0.6, 0.7], lost: [18, 25] };
/** From this share of the directions on somebody is inside something. */
const SHARE = 0.6;
/** Whoever hangs on something is seen from behind, whatever is over his head; and whoever is being carried gets away. */
const HANGS = new Set(['climb', 'wallrun', 'mantle', 'rail', 'ride', 'launch']);
interface Spot { bad: boolean; worth: number; p: number[]; line: string }
interface Job { id: string; quick: boolean }
interface Find { kind: 'held' | 'thrown' | 'door'; p: number[]; way: string; s: number; cc: number; late: boolean; secs: number; dark: number; end: string; by: string; note: string; steps?: number }
interface Rest { p: number[]; secs: number; self: boolean; way: string; s: number }
interface Report { finds: Find[]; /** Every thrown cat that came down beside the road: where it was, for how long, whether it got on by itself, and off which way it came, and where. */ rests: Rest[]; laps: number; thrown: number; cells: number; took: number[] }

if (isMainThread) {
  const args = process.argv.slice(2), more = args.includes('--more'), quick = args.includes('--quick'), j = args.indexOf('--jobs'), hands = j >= 0 ? Number(args.splice(j, 2)[1]) : 3, which = args.find((a) => !a.startsWith('--')) ?? 'all';
  const ids = (which === 'all' ? TRACK_IDS : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url))); if (!ids.length) { console.log(`no such track: ${which}`); process.exitCode = 2; }
  await crew<Job, Report>(import.meta.url, ids.map((id) => ({ id, quick })), hands, (r, { id }) => {
    const all = places(r, KNOWN[id]), bad = all.filter((x) => x.bad), look = all.filter((x) => !x.bad); if (bad.length) process.exitCode = 1;
    console.log([`${id} ${bad.length} to mend, ${look.length} to look at`, ...bad.map((x) => `    ! ${x.line}`), ...look.slice(0, more ? 99 : 5).map((x) => `    - ${x.line}`), ...(more ? [`    (${r.laps} laps driven, ${r.thrown} cats thrown, ${r.cells} places walked to, ${r.took.map((x) => x.toFixed(0)).join(' + ')} s)`] : [])].join('\n'));
  }, (e, { id }) => { console.log(`${id} 1 to mend, 0 to look at\n    ! CRASH: ${e.message.slice(0, 200)} ${(e.stack ?? '').split('\n').slice(1, 4).join(' < ').slice(0, 400)}`); process.exitCode = 1; });
} else { watchTheKit(); work(search); }

/** What a cat beside the road loses there, above what a fall usually costs. */
function cost(secs: number, self: boolean): number { return Math.max(0, secs - AWAY) * (self ? 0.5 : 1); }
/** Below a rope or a flight of stairs no two cats come down in the same place, and still none of them gets back: so whole stretches of a way as well, by where they came off it. */
function stretches(rests: Rest[]): Spot[] {
  const out: Spot[] = [], [some, many] = [0, 1].map((i) => (all: Rest[], slow: Rest[], lost: number): boolean => slow.length >= STRETCH.cats[i] && slow.length >= all.length * STRETCH.share[i] && lost > STRETCH.lost[i]);
  for (const way of new Set(rests.map((r) => r.way))) for (let l = rests.filter((r) => r.way === way).sort((x, y) => x.s - y.s); ;) {
    const found = l.map((from) => { const all = l.filter((r) => r.s >= from.s && r.s <= from.s + STRETCH.long), slow = all.filter((r) => r.secs > AWAY), lost = slow.reduce((s, r) => s + cost(r.secs, r.self), 0); return { all, slow, lost, bad: many(all, slow, lost) }; }).filter((x) => some(x.all, x.slow, x.lost)).sort((x, y) => Number(y.bad) - Number(x.bad) || y.lost - x.lost)[0]; if (!found) break;
    const { all, slow, bad } = found, secs = slow.map((r) => r.secs), { p } = slow[secs.indexOf(Math.max(...secs))]; l = l.filter((r) => !all.includes(r));
    out.push({ bad, worth: slow.length, p, line: `[${p.map((x) => x.toFixed(0)).join(', ')}] ${way} ${all[0].s} to ${all[all.length - 1].s}: of ${all.length} cats that come off there and land beside the road, ${slow.length} need ${Math.min(...secs).toFixed(1)} to ${Math.max(...secs).toFixed(1)} s, ${slow.filter((r) => !r.self).length} of them until they are fetched` });
  }
  return out;
}

/** One line for each place, the worst first. */
function places({ finds, rests, laps }: Report, known: { at: number[]; why: string }[] = []): Spot[] {
  const near = (p: number[], q: number[]): boolean => Math.hypot(p[0] - q[0], p[2] - q[2]) < 10 && Math.abs(p[1] - q[1]) < 6, groups: Find[][] = [], span = (l: number[]): string => { const a = Math.min(...l).toFixed(1), b = Math.max(...l).toFixed(1); return a === b ? a : `${a} to ${b}`; }, ends = (l: Find[]): string => { const n = l.filter((f) => f.end === 'fetched').length, m = l.filter((f) => f.end === 'never').length; return [n ? `${n} fetched` : '', m ? `${m} never got on` : ''].filter(Boolean).join(', '); };
  for (const f of finds.sort((x, y) => y.dark - x.dark || y.secs - x.secs)) { const g = groups.find((x) => near(x[0].p, f.p) || (f.dark >= DARK && f.by && f.by === x[0].by && Math.hypot(...f.p.map((v, i) => v - x[0].p[i])) < 30)); if (g) g.push(f); else groups.push([f]); }
  const spots = groups.map((g): Spot => {
    const f = g[0], ok = known.find((k) => near(k.at, f.p)), held = g.filter((x) => x.kind === 'held'), slow = g.filter((x) => x.kind === 'thrown' && x.secs > AWAY), dark = g.filter((x) => x.dark >= DARK), door = dark.find((x) => x.kind === 'door'), came = Math.max(slow.length, rests.filter((r) => near(f.p, r.p)).length), said: string[] = [];
    const boxed = dark.reduce((s, x) => s + (x.kind === 'door' ? (x === door ? x.dark * (x.steps! <= CLOSE ? 2 : 1) : 0) : x.dark), 0) >= DEEP, caught = held.length > 1 && held.reduce((s, x) => s + (x.secs - 2) * (x.end === 'got on' ? 0.5 : 1), 0) > CAUGHT, lost = slow.length >= 4 && slow.length > came * 0.5 && slow.reduce((s, x) => s + cost(x.secs, x.end === 'got on'), 0) > LOST;
    if (dark.length) said.push(`inside ${f.by || 'something'} for ${span(dark.map((x) => x.dark))} s (${[...(['held', 'thrown'] as const).map((k) => { const n = dark.filter((x) => x.kind === k).length; return n ? `${n} ${k === 'held' ? 'driving' : 'thrown'}` : ''; }), door ? door.note : ''].filter(Boolean).join('; ')})`);
    if (held.length > 1 || held.some((x) => x.secs > 5)) said.push(`${held.length} without headway in ${laps} laps, ${span(held.map((x) => x.secs))} s, at ${[...new Set(held.map((x) => x.cc))].sort((x, y) => x - y).join(', ')} cc${ends(held) ? `, ${ends(held)}` : ''}`);
    if (slow.length >= 4 && slow.length > came * 0.5) said.push(`${slow.length} of ${came} thrown cats need ${span(slow.map((x) => x.secs))} s${ends(slow) ? `, ${ends(slow)}` : ''}`);
    return { bad: !ok && (boxed || caught || lost), p: f.p, worth: dark.reduce((s, x) => s + x.dark * 3, 0) + held.reduce((s, x) => s + x.secs, 0) + slow.length, line: said.length ? `[${f.p.map((x) => x.toFixed(0)).join(', ')}] ${f.way} ${f.s}${g.every((x) => x.late) ? ', last lap' : ''}: ${said.join('; ')}${ok ? ` (known: ${ok.why})` : ''}` : '' };
  }).filter((x) => x.line);
  return [...spots, ...stretches(rests.filter((r) => !spots.some((x) => x.bad && near(x.p, r.p)))).map((x) => { const ok = known.find((k) => near(k.at, x.p)); return ok ? { ...x, bad: false, line: `${x.line} (known: ${ok.why})` } : x; })].sort((x, y) => Number(y.bad) - Number(x.bad) || y.worth - x.worth);
}

// ------------------------------------------------------------------------------------------------------- who built what

/** Which line of a course's own files made which triangles that stop paws: [end of the stretch, where]. The kit is watched while the course is built. */
type Sink = { colSurf: number[] };
const makers = new Map<Sink, [number, string][]>(); let still: Sink | null = null;
function watchTheKit(): void {
  const P = TrackKit.prototype, { add, place, finish } = P, note = (sink: Sink, n: number, who: () => string): void => { if (sink.colSurf.length === n) return; let l = makers.get(sink); if (!l) makers.set(sink, (l = [])); l.push([sink.colSurf.length, who()]); };
  const sinkOf = (k: TrackKit): Sink => (k as unknown as { sink: Sink }).sink;
  P.add = function (this: TrackKit, ...a) { const s = sinkOf(this), n = s.colSurf.length; add.apply(this, a); note(s, n, () => `${caller()}${a[1].only === 'collision' ? ', unseen' : ''}`); return this; };
  P.place = function (this: TrackKit, ...a) { const s = sinkOf(this), n = s.colSurf.length; place.apply(this, a); note(s, n, () => `${a[0].slice(0, 24)} ${caller()}`); return this; };
  P.finish = function (this: TrackKit) { still = (this as unknown as { world: Sink }).world; return finish.call(this); };
}
function caller(): string {
  const was = Error.prepareStackTrace, limit = Error.stackTraceLimit; Error.stackTraceLimit = 16; Error.prepareStackTrace = (_, s) => s; const sites = new Error().stack as unknown as NodeJS.CallSite[]; Error.prepareStackTrace = was; Error.stackTraceLimit = limit; let out = '';
  for (const s of sites) { const file = s.getFileName() ?? ''; if (!/src\/track\//.test(file) || /track\/(kit|geo|feats|defs\/harbor_lite)\.ts/.test(file) || /^k\.\w+$/.test(s.getFunctionName() ?? '')) continue; const at = `${file.slice(file.lastIndexOf('/') + 1)}:${s.getLineNumber()}`; if (!/track\/props\/|\/_props/.test(file)) return out ? `${out} < ${at}` : at; out ||= at; }
  return out || '?';
}
/** Who made the face that was hit. */
function makerOf(t: TrackData, h: Hit): string {
  if (h.mover >= 0) return `mover ${t.movers[h.mover].name}`; const P = t.collision.position, l = still && makers.get(still), p = h.p.toArray(); if (!l) return '?'; let best = 0.02, tri = -1; const A = new Vector3(), B = new Vector3(), C = new Vector3();
  for (let i = 0; i < t.collision.surf.length; i++) { const o = i * 9; let off = false; for (let k = 0; k < 3 && !off; k++) off = Math.max(P[o + k], P[o + 3 + k], P[o + 6 + k]) < p[k] - 0.02 || Math.min(P[o + k], P[o + 3 + k], P[o + 6 + k]) > p[k] + 0.02; if (off) continue; A.fromArray(P, o); B.fromArray(P, o + 3).sub(A); C.fromArray(P, o + 6).sub(A); B.cross(C).normalize(); const d = Math.abs(B.dot(C.copy(h.p).sub(A))); if (d < best) { best = d; tri = i; } }
  return tri < 0 ? '?' : l.find(([end]) => end > tri)?.[1] ?? '?';
}

// ------------------------------------------------------------------------------------------------------- what one sees

const a = new Vector3(), b = new Vector3(), c = new Vector3(), eye = new Vector3(), hit = makeHit(), seen = makeHit(), UP = new Vector3(0, 1, 0), DOWN = new Vector3(0, -1, 0);
/** Straight up, all round at 45 degrees, all round on the level: down there is the floor, whatever one is in. */
const ROUND = [UP.clone(), ...[1, 0].flatMap((y) => Array.from({ length: 8 }, (_, i) => new Vector3(Math.cos(i * Math.PI / 4), y, Math.sin(i * Math.PI / 4)).normalize()))];
class Eyes {
  private world: World; private at = NaN; /** All that stops paws, but only from its front: two sheets back to back, a usual way to build an unseen wall, have no inside. */ private fronts: World;
  /** The course as it is drawn. One-sided faces only stop what looks at their front. */
  constructor(t: TrackData) {
    type Heap = { p: number[]; s: number[] }; const pack = (o: Heap): CollisionTris => ({ position: Float32Array.from(o.p), surf: Uint16Array.from(o.s) }), w: Heap = { p: [], s: [] };
    const heap = (parts: MeshPart[], out: Heap, m?: Matrix4): void => { for (const { geo: { position: P, index: I }, mat } of parts) { const M = t.materials[mat]; if (!M || (M.alpha ?? 1) < 0.15) continue; const two = M.double || M.shade === 'glass' ? 1 : 0; for (let i = 0; i < I.length; i++) { a.fromArray(P, I[i] * 3); if (m) a.applyMatrix4(m); out.p.push(a.x, a.y, a.z); if (i % 3 === 0) out.s.push(two); } } };
    heap(t.parts, w); for (const q of t.instanced) for (let i = 0; i < q.matrices.length; i += 16) heap(q.parts, w, new Matrix4().fromArray(q.matrices, i));
    for (const s of t.signs) if (s.bg && !(s.mover !== undefined && s.mover >= 0)) { const [W, H] = s.size, q = new Quaternion(...s.quat), V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new Vector3(x * W / 2, y * H / 2, 0).applyQuaternion(q)); for (const k of [0, 1, 2, 0, 2, 3]) w.p.push(V[k].x + s.pos[0], V[k].y + s.pos[1], V[k].z + s.pos[2]); w.s.push(1, 1); }
    const movers = t.movers.map((m) => { const o: Heap = { p: [], s: [] }; heap(m.parts, o); let r = 0; for (let i = 0; i < o.p.length; i += 3) r = Math.max(r, Math.hypot(o.p[i], o.p[i + 1], o.p[i + 2])); return { ...m, collision: o.s.length ? pack(o) : null, radius: r + 0.1 }; });
    this.fronts = new World({ collision: t.collision, surfaces: t.surfaces.map((s) => ({ ...s, oneWay: true })), movers: [] });
    this.world = new World({ collision: pack(w), surfaces: [{ type: 'road', oneWay: true }, { type: 'road' }], movers });
  }
  /** The first of the backs that `inside` found the last time. */
  readonly face = makeHit();
  /** The share of the directions in which somebody with his paws at `p` is stopped by the back of something he does not see. What moves just now does not count: it will be gone. */
  inside(W: World, p: Vector3, time: number, ctx: MotionContext, up = UP): number {
    if (time !== this.at) { this.world.step(time, DT, ctx); this.at = time; } eye.copy(p).addScaledVector(up, 0.9); let n = 0;
    if (W.ray(eye, c.copy(up).negate(), 0.6, hit) && hit.back) return 0; // only the head is in there, in a board from below
    for (let i = 0; i < ROUND.length; i++) { if (i === 13 && n < 4) return 0; const d = ROUND[i]; if (W.ray(eye, d, 60, hit) && hit.back && hit.surf.type !== 'kill' && (hit.mover < 0 || !W.movers[hit.mover].moved) && !(this.world.ray(eye, d, hit.t + 0.6, seen) && seen.t > hit.t - 0.6) && !(this.fronts.ray(eye, d, hit.t + 0.05, seen) && seen.t > hit.t - 0.05) && n++ === 0) { this.face.p.copy(hit.p); this.face.mover = hit.mover; } }
    return n / ROUND.length;
  }
}

/** All that is road, quick to ask: is somebody at `p` on any way that is open? */
class Roads {
  private cells = new Map<string, [number, RouteSample][]>(); private t: TrackData;
  constructor(t: TrackData) { this.t = t; t.routes.forEach((r, k) => { for (let i = 0; i < r.samples.length; i += Math.max(1, Math.round(1.5 / r.spacing))) { const q = r.samples[i], n = this.key(q.pos.x, q.pos.z); let l = this.cells.get(n); if (!l) this.cells.set(n, (l = [])); l.push([k, q]); } }); }
  private key(x: number, z: number): string { return `${Math.floor(x / 16)},${Math.floor(z / 16)}`; }
  on(p: Vector3, late: boolean): boolean {
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) for (const [k, q] of this.cells.get(this.key(p.x + x * 16, p.z + z * 16)) ?? []) { const w = this.t.routes[k].when; if (w && (w === 'final') !== late || q.flags & RF.AIR) continue; b.copy(p).sub(q.pos); const h = b.dot(q.up); if (Math.abs(h) < 2.6 && b.addScaledVector(q.up, -h).length() < q.halfWidth + 1.5) return true; } return false;
  }
}

// ------------------------------------------------------------------------------------------------------- the three searches

const v3 = (p: Vector3): number[] => p.toArray().map((x) => Math.round(x * 10) / 10);
async function search({ id, quick }: Job): Promise<Report> {
  const took: number[] = []; let clock = performance.now(); const lapse = (): void => { took.push((performance.now() - clock) / 1000); clock = performance.now(); };
  makers.clear(); const t = await trackOf(id), eyes = new Eyes(t), roads = new Roads(t), finds: Find[] = [], routes = t.routes, late = routes.some((r) => r.when === 'final') || t.movers.length > 0; lapse();
  let laps = 0; const long = routes[0].length > 2200; // two or three times as long as the others: half as many laps take the same time

  /** Drives a race and looks who does not get on. */
  const drive = (cfg: Partial<RaceConfig> & { cc: CC; seed: number; cats: string[] }, prep: (R: RaceSim) => void, max: number, note: string): void => {
    const R = new RaceSim(t, { mode: 'timetrial', trackId: id, laps: 2, mirror: false, players: [], items: 'none', ...cfg }); prep(R); const st = R.cats.map(() => ({ best: -1e9, t: 0, p: [] as Vector3[], dark: 0, by: '', fell: false, back: false })); let n = 0;
    const tell = (i: number, end: string): void => { const q = st[i], secs = R.time - q.t; if (secs > HELD && q.p.length) { finds.push({ kind: 'held', p: v3(q.p[Math.floor(q.p.length * 0.65)]), way: routes[R.trackers[i].route].id, s: Math.round(R.trackers[i].sample.s), cc: cfg.cc, late: R.ctx.finalT >= 0, secs, dark: q.dark, end, by: q.by, note }); } q.t = R.time; q.p = []; q.dark = 0; };
    while (!R.over && R.time < max) {
      R.events.length = 0; R.step({}); for (const e of R.events) if (e.t === 'fall') st[e.cat].fell = true; if (n++ % 6 || R.time < 0) continue;
      R.cats.forEach((C, i) => {
        const q = st[i], x = R.trackers[i].dist; if (R.finished[i]) return; if (C.state === 'respawn') { if (q.fell) { tell(i, 'fetched'); q.fell = false; } q.back = true; return; } if (q.back) { q.back = false; q.best = x; q.t = R.time; q.p = []; q.dark = 0; return; }
        if (x > q.best + 2) { tell(i, 'got on'); q.best = x; } else { q.p.push(C.pos.clone()); if (R.time - q.t > 0.8 && n % 24 === 1 && C.up.y > 0.9 && !HANGS.has(C.state) && eyes.inside(R.world, C.pos, R.time, R.ctx) >= SHARE) { if (!q.dark) q.by = makerOf(t, eyes.face); q.dark += 0.2; } }
      });
    }
    R.cats.forEach((_, i) => { if (!R.finished[i]) tell(i, 'never'); laps += R.finished[i] ? R.cfg.laps : Math.max(0, R.trackers[i].dist / routes[0].length); });
  };
  for (const cc of [100, 150, 200] as const) {
    for (let i = 0; i < (quick ? 2 : long ? 3 : 6); i++) { const seed = 11 + i, alt = i % 3 === 0 ? 0 : i % 3 === 1 ? null : 1 + ((i / 3 | 0) * 3 + cc / 50) % Math.max(1, routes.length - 1); drive({ cc, seed, cats: [ROSTER[(seed + cc / 50) % ROSTER.length].id] }, (R) => { const bot = R.bots[0]!; (bot as unknown as { skill: number }).skill = 0.6; bot.sloppy = 1; bot.force = alt !== null && routes[alt] ? alt : null; }, 220, 'alone'); }
    for (let i = 0; i < (quick ? 0 : 2); i++) drive({ mode: 'versus', cc, laps: long ? 2 : 3, items: 'normal', seed: 110 + i, cats: ROSTER.map((_, j) => ROSTER[(i * 5 + j * 3 + cc / 50) % ROSTER.length].id).filter((x, j, l) => l.indexOf(x) === j).slice(0, 8) }, (R) => { for (const x of R.bots) if (x) x.sloppy = 1; }, 300, 'race');
  }
  lapse();

  // --- thrown off the road
  let rng = new Rng(id); /* anew for every throw and every door, so that mending one place does not shuffle all the others */ const sims = new Map<string, RaceSim>(), inp = emptyInput(), side = new Vector3(); type Open = { cats: Cat[]; trackers: Tracker[]; overboard: Overboard[]; pocket: unknown[] };
  const simOf = (cc: CC, fin: boolean): RaceSim => { const k = `${cc}${fin}`; let R = sims.get(k); if (!R) { sims.set(k, (R = new RaceSim(t, { mode: 'timetrial', trackId: id, cc, laps: 99, mirror: false, cats: [ROSTER[0].id], players: [0], items: 'none', seed: 5 }))); Object.assign(inp, emptyInput()); while (R.time < 0.05) R.step({ 0: inp }); if (fin) R.finalLapNow(30); } return R; };
  /** Another way stands in for this bit of the main road just now, so nobody comes by here. */
  const closed = (k: number, s: number, R: RaceSim): boolean => k === 0 && standIn(routes, s, R.ctx) > 0;
  /** The paw has to know where the road was under this cat, or it takes the place where it lands for the road and is in no hurry. */
  const fromRoad = (k: number, i: number): Overboard => { const o = new Overboard(); while (i && routes[k].samples[i].flags & RF.AIR) i--; (o as unknown as { road: Vector3 }).road.copy(routes[k].samples[i].pos); return o; };
  /** A new cat in an old race, on sample `i` of way `k`, as if it had just come by there. */
  const put = (R: RaceSim, k: number, i: number, who: number): { C: Cat; x: Tracker } => { const O = R as unknown as Open, q = routes[k].samples[i], C = new Cat(0, ROSTER[who % ROSTER.length], R.cfg.cc), x = new Tracker(t, q.pos, R.ctx); x.put(k, i); x.firm = R.trackers[0].firm; O.cats[0] = C; O.trackers[0] = x; O.pocket.length = 0; O.overboard[0] = fromRoad(k, i); R.laps[0] = 0; R.finished[0] = false; R.wrong[0] = 0; C.place(q.pos, 0); C.up.copy(q.up); C.nrm.copy(q.up); C.gravUp.copy(q.up); return { C, x }; };
  /** Hands on the keys: along the road, back to it, or anything. */
  const hands = (C: Cat, x: Tracker, how: string, m: { next: number }): void => {
    m.next -= DT; if (how === 'mash') { if (m.next <= 0) { m.next = rng.range(0.05, 0.7); inp.throttle = rng.chance(0.85) ? 1 : 0; inp.brake = rng.chance(0.12) ? 1 : 0; inp.steer = rng.chance(0.35) ? 0 : rng.range(-1, 1); inp.jump = rng.chance(0.45); } return; }
    const S = x.data.samples, i = x.i + Math.round(9 / x.data.spacing), to = how === 'back' ? a.copy(S[x.data.closed ? i % S.length : Math.min(S.length - 1, i)].pos).sub(C.pos) : a.copy(x.sample.tan); to.y = 0; to.normalize(); const s = b.crossVectors(C.h, C.up).dot(to); inp.throttle = 1; inp.brake = 0; inp.steer = C.h.dot(to) < 0 ? (s > 0 ? 1 : -1) : clamp(s * 3, -1, 1);
    if (m.next <= 0) { inp.jump = !inp.jump && rng.chance(Math.abs(C.spd) < 12 || C.state !== 'ground' || C.pos.y < x.sample.pos.y - 2 ? 0.8 : 0.15); m.next = inp.jump ? rng.range(0.08, 0.5) : rng.range(0.3, 1); }
  };
  /** Watches one cat until it races again or is fetched. */
  const follow = (R: RaceSim, C: Cat, x: Tracker, how: string, max: number, steer = (_: number): boolean => false): { secs: number; dark: number; end: string; p: Vector3; at: Vector3 | null; by: string } => {
    const m = { next: 0 }, way: Vector3[] = []; let land = -1, dark = 0, at: Vector3 | null = null, by = '', home = 0, run = x.dist, end = 'never', n = 0; Object.assign(inp, emptyInput()); const t0 = R.time;
    for (; R.time - t0 < max; n++) {
      if (!steer(n)) hands(C, x, how, m); R.events.length = 0; R.step({ 0: inp }); if (C.state === 'respawn') { end = 'fetched'; break; } if (n % 12) continue;
      const box = C.up.y > 0.9 && !HANGS.has(C.state) ? eyes.inside(R.world, C.pos, R.time, R.ctx) : 0; if (box >= SHARE) { dark += 0.1; if (!at) { at = C.pos.clone(); by = makerOf(t, eyes.face); } } const s = C.state, air = s === 'air' || s === 'stun'; if (s === 'launch' || s === 'ride') { land = -1; continue; }
      if (box < SHARE && (s === 'rail' || (!air && roads.on(C.pos, R.ctx.finalT >= 0)))) { if (++home > 1) { if (n < 60) { land = -1; continue; } end = 'got on'; break; } continue; } home = 0; if (land < 0 && !air) land = R.time; if (land >= 0) way.push(C.pos.clone());
      if (n % 120 === 0) { if (land >= 0 && R.time - land > 1 && x.lost === 0 && box < SHARE && x.dist - run > C.par.top * 0.4) { end = 'got on'; break; } run = x.dist; }
    }
    return { secs: land < 0 ? 0 : R.time - land, dark, end, p: way.length ? way[Math.floor(way.length * 0.65)] : C.pos.clone(), at, by };
  };
  let thrown = 0; const rests: Rest[] = [], total = routes.reduce((s, r) => s + r.length, 0), every = Math.max(quick ? 10 : 4, (2 * total) / (quick ? 500 : 1500));
  routes.forEach((r, k) => {
    for (let s = every / 2, z = 0; s < r.length; s += every, z++) for (const sg of [-1, 1]) {
      rng = new Rng(`${id} ${r.id} ${z} ${sg}`); const i = Math.min(r.samples.length - 1, Math.round(s / r.spacing)), q = r.samples[i], fin = r.when ? r.when === 'final' : late && (z + (sg > 0 ? 1 : 0)) % 4 === 0, cc = ([100, 150, 200] as const)[(z + (sg > 0 ? 1 : 0)) % 3], R = simOf(cc, fin), { C, x } = put(R, k, i, z * 5), flat = q.up.y > 0.9, u = flat ? UP : q.up;
      side.crossVectors(q.tan, q.up).normalize().multiplyScalar(sg); C.pos.addScaledVector(side, rng.range(0, 0.85) * q.halfWidth).addScaledVector(u, rng.range(0.4, 1.9)); if (R.world.blocked(a.copy(q.pos).addScaledVector(u, 1), b.copy(C.pos).addScaledVector(u, 0.6), hit)) C.pos.copy(q.pos).addScaledVector(u, 0.6);
      if (q.flags & RF.CLIMB || closed(k, q.s, R) || (q.flags & RF.AIR && R.world.ray(C.pos, UP, 8, hit)) || eyes.inside(R.world, C.pos, R.time, R.ctx, u) >= 0.3) continue; // nobody comes by like this: up a wall, in at a chimney, or below a leap, which in the data is a straight line and in truth an arc
      const top = C.par.top; (C as unknown as { set(s: string): void }).set('air'); C.vel.copy(q.tan).addScaledVector(u, -q.tan.dot(u)); if (C.vel.lengthSq() < 1e-4) C.vel.set(side.z, 0, -side.x); C.vel.normalize().multiplyScalar(rng.range(-0.15, 1.35) * top).addScaledVector(side, rng.next() ** 1.3 * 26); C.h.copy(C.vel); if (C.h.lengthSq() < 1e-3) C.h.copy(side); C.h.normalize(); if (rng.chance(0.7)) C.vel.addScaledVector(u, rng.range(4, 21)); C.prevPos.copy(C.pos);
      const how = rng.chance(0.4) ? 'on' : rng.chance(0.65) ? 'back' : 'mash', f = follow(R, C, x, how, 12); thrown++; if (f.secs > 0.3) rests.push({ p: v3(f.p), secs: Math.round(f.secs * 10) / 10, self: f.end === 'got on', way: r.id, s: Math.round(q.s) }); if (f.dark >= DARK || f.secs > AWAY) finds.push({ kind: 'thrown', p: v3(f.at ?? f.p), way: r.id, s: Math.round(q.s), cc, late: fin, secs: f.secs, dark: f.dark, end: f.end, by: f.by, note: how });
    }
  });
  lapse();

  // --- in at the door
  let cells = 0; interface Cell { p: Vector3; from: Cell | null; n: number; up: number; way: number; i: number; box: number; /** Where on the road it began. */ off: Vector3 | null }
  const S = 1.5, STEPS = 14, dirs = Array.from({ length: 8 }, (_, i) => new Vector3(Math.round(Math.cos(i * Math.PI / 4)), 0, Math.round(Math.sin(i * Math.PI / 4))).multiplyScalar(S));
  for (const fin of !quick && routes.some((r) => r.when) ? [false, true] : [false]) {
    const R = simOf(150, fin), W = R.world, known = new Map<string, Cell>(), Q: Cell[] = [], push = (o: Cell): void => { const k = `${Math.round(o.p.x / S)},${Math.round(o.p.y / 1.6)},${Math.round(o.p.z / S)}`; if (known.has(k)) return; known.set(k, o); Q.push(o); }, dry = (h: Hit): boolean => h.surf.type !== 'kill' && h.surf.type !== 'water', room = (p: Vector3): boolean => !W.ray(b.copy(p).setY(p.y + 0.1), UP, 1.15, seen) || !!seen.surf.oneWay;
    routes.forEach((r, way) => { if (r.when === (fin ? 'early' : 'final')) return; r.samples.forEach((q, i) => { if (i % 2 || q.flags & (RF.RAIL | RF.CLIMB | RF.AIR) || q.up.y < 0.7 || closed(way, q.s, R)) return; for (const o of [-0.8, 0, 0.8]) { side.crossVectors(q.tan, q.up).normalize(); a.copy(q.pos).addScaledVector(side, o * q.halfWidth).addScaledVector(UP, 1.5); if (o && W.blocked(b.copy(q.pos).addScaledVector(UP, 1.5), a, hit)) continue; if (!W.ray(a, DOWN, 60, hit) || hit.n.y < 0.5 || hit.back || !dry(hit)) continue; const p = hit.p.clone(), off = a.clone().addScaledVector(UP, -0.9); if (eyes.inside(W, off, R.time, R.ctx) < 0.3) push({ p, from: null, n: 0, up: 0, way, i, box: -1, off }); } }); });
    const box = (o: Cell): number => (o.box < 0 ? (o.box = eyes.inside(W, o.p, R.time, R.ctx)) : o.box), doors: Cell[] = [];
    for (let n = 0; n < Q.length; n++) {
      const o = Q[n]; if (box(o) >= SHARE) { if (!doors.some((d) => d.p.distanceTo(o.p) < 9)) doors.push(o); continue; } if (o.n >= STEPS) continue;
      for (const d of dirs) {
        const L = d.length(); c.copy(d).divideScalar(L);
        for (const up of [0.75, 2.2, 4.6]) {
          if (up > 1 && W.ray(a.copy(o.p).addScaledVector(UP, 0.6), UP, up - 0.1, hit) && !hit.surf.oneWay) break;
          a.copy(o.p); a.y += up; let wall = false; side.set(-c.z * 0.4, 0, c.x * 0.4); // as wide as a cat
          for (const w of [0, 1, -1]) if (W.ray(b.copy(a).addScaledVector(side, w), c, L + 0.45, hit) && !hit.surf.oneWay) { wall = true; if (w === 0 && dry(hit) && hit.n.y > 0.5 && !hit.back && room(hit.p)) push({ p: hit.p.clone(), from: o, n: o.n + 1, up, way: o.way, i: o.i, box: -1, off: null }); break; } if (wall) continue;
          a.add(d); if (!W.ray(a, DOWN, 90, hit) || hit.n.y < 0.5 || hit.back || !dry(hit) || !room(hit.p)) break; push({ p: hit.p.clone(), from: o, n: o.n + 1, up, way: o.way, i: o.i, box: -1, off: null }); break;
        }
      }
    }
    cells += Q.length;
    for (const d of doors) { // the same with real paws: from the road or some steps before, and from close by, at four speeds
      rng = new Rng(`${id} ${v3(d.p)}`); const path: Cell[] = []; for (let g: Cell | null = d; g; g = g.from) path.unshift(g); let best: ReturnType<typeof follow> | null = null;
      let a0 = Math.max(0, path.length - 7); while (a0 && box(path[a0]) >= 0.3) a0--; const last = path[path.length - 2]?.p ?? path[0].p, dir = d.p.clone().sub(last).setY(0); if (dir.lengthSq() < 0.1) dir.copy(routes[d.way].samples[d.i].tan); const to = d.p.clone().addScaledVector(dir.normalize(), 5);
      for (const k of new Set([a0, Math.max(a0, path.length - 3)])) for (const speed of [0.2, 0.35, 0.65, 1]) { const from = path[k].off ?? path[k].p, next = path[k + 1]?.p ?? from.clone().add(routes[d.way].samples[d.i].tan), { C, x } = put(R, d.way, d.i, 0); R.step({ 0: emptyInput() }); C.place(from, 0); C.h.copy(next).sub(from).setY(0).normalize(); C.spd = C.par.top * speed; C.vel.copy(C.h).multiplyScalar(C.spd); C.prevPos.copy(from); let at = k + 1;
        const f = follow(R, C, x, 'mash', 7, (n) => { const D = DT * n; if (D > 2.4) return false; while (at < path.length && Math.hypot(path[at].p.x - C.pos.x, path[at].p.z - C.pos.z) < 2) at++; const g = at < path.length ? path[at] : null; c.copy(g ? g.p : to).sub(C.pos).setY(0); if (!g && c.length() < 1.5) return false; c.normalize(); const s = b.crossVectors(C.h, C.up).dot(c); inp.throttle = Math.abs(C.spd) < C.par.top * speed || !g ? 1 : 0; inp.steer = C.h.dot(c) < 0 ? (s > 0 ? 1 : -1) : clamp(s * 3, -1, 1); inp.jump = !!g && g.up > 1 && n % 60 < 30; inp.brake = 0; return true; }); if (!best || f.dark > best.dark) best = f; }
      if (best!.dark < 0.1) continue; const r = routes[d.way]; finds.push({ kind: 'door', p: v3(d.p), way: r.id, s: Math.round(r.samples[d.i].s), cc: 150, late: fin, secs: best!.secs, dark: best!.dark, end: best!.end, by: best!.by, note: `on foot, ${d.n} steps from ${r.id} ${Math.round(r.samples[d.i].s)}`, steps: d.n });
    }
  }
  lapse(); makers.clear(); return { finds, rests, laps: Math.round(laps), thrown, cells, took };
}
