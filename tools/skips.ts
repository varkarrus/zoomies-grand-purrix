// Finds the places where a cat can leave the road and join it again much later: short cuts nobody has built.
//   node tools/skips.ts <track|all|a,b> [--cc 100] [--seconds 40] [--verbose]
// Candidates come from geometry: two bits of road (of any route that is open) close together in space and far apart in the lap. Then a stubborn driver tries them with the game's own physics:
// leaves at racing speed, makes straight for the later bit, walks round what is in the way, or leaps, climbs and kicks off walls to get over it, and a good bot carries on from there.
// Time is what counts, against the fastest designed way between the same two places; whoever slips into the middle of a side way has to be there sooner than those who took it from its start. Prints every cut that saves more than 0.7 s, the worst first, neighbours merged. Exit code 1 if there is one.
// Bigger ones save nothing, because the race does not believe them and sends the big paw (Tracker.fair in src/sim/route.ts). Where the way across is short enough to look like an invitation they are listed below as
// open doors: they do not count as a fault, but something ought to stand there.
import { existsSync } from 'node:fs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { Vector3 } from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import { clamp, mod } from '../src/core/math.ts';
import { emptyInput, RF } from '../src/core/types.ts';
import type { CC, RaceConfig, RouteSample, TrackDef } from '../src/core/types.ts';
import { Bot } from '../src/sim/ai.ts';
import { Cat } from '../src/sim/cat.ts';
import { RaceSim } from '../src/sim/race.ts';
import { standIn, Tracker } from '../src/sim/route.ts';
import { DT, T } from '../src/sim/tuning.ts';
import { makeHit } from '../src/sim/world.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';

/** Seconds a cut has to save before it is one. */
const WORTH = 0.7;
/** A way across that is no longer than this looks like an invitation, whatever the race thinks of it. */
const DOOR = 50;
interface Job { id: string; cc: CC; late: boolean; seconds: number }
interface Cut { save: number; cc: CC; late: boolean; from: string; to: string; a: number; b: number; A: number[]; B: number[]; how: string; counts: boolean }
interface Report { cuts: Cut[]; tried: number; left: number; notes: string[] }

if (isMainThread) {
  const args = process.argv.slice(2), opt = (n: string): string | undefined => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; }, which = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
  const ids = (which === 'all' ? TRACK_IDS : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url))), ccs = (opt('cc') ? opt('cc')!.split(',').map(Number) : [50, 100, 150]) as CC[], seconds = Number(opt('seconds') ?? 40); let bad = 0;
  if (!ids.length) { console.log(`no such track: ${which}`); process.exitCode = 2; }
  for (const id of ids) {
    const jobs: Job[] = [...ccs.map((cc) => ({ id, cc, late: false, seconds })), { id, cc: ccs.includes(100) ? 100 : ccs[0], late: true, seconds: seconds * 0.7 }], cuts: Cut[] = [], notes = new Set<string>(); let tried = 0, left = 0;
    await Promise.all(Array.from({ length: 4 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await new Promise<void>((done) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: j }); w.on('message', (m: Report) => { cuts.push(...m.cuts); tried += m.tried; left += m.left; for (const n of m.notes) notes.add(n); }); w.on('error', (e: Error) => { notes.add(`failed: ${e.message.slice(0, 200)}`); }); w.on('exit', () => done()); }); }));
    // the same gap in the furniture, found many times over
    cuts.sort((x, y) => Number(y.counts) - Number(x.counts) || y.save - x.save); const groups: Cut[][] = []; for (const c of cuts) { const near = (x: number[], y: number[], r: number) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < r, g = groups.find((q) => q[0].counts === c.counts && near(q[0].A, c.A, 45) && near(q[0].B, c.B, 45)); if (g) g.push(c); else groups.push([c]); }
    const real = groups.filter((g) => g[0].counts), doors = groups.filter((g) => !g[0].counts), p = (v: number[]) => `[${v.map((x) => x.toFixed(0)).join(', ')}]`; bad += real.length;
    console.log(`${id.padEnd(12)} ${real.length ? `${real.length} ${real.length > 1 ? 'cuts' : 'cut'}` : 'nothing'}${doors.length ? `, ${doors.length} open ${doors.length > 1 ? 'doors' : 'door'}` : ''}  (${tried} tries${left ? `, ${left} ideas left when the time was up` : ''})${[...notes].map((n) => `\n    ! ${n}`).join('')}`);
    const line = (c: Cut, more = '') => `${c.save.toFixed(1)} s  ${c.from} ${c.a.toFixed(0)} ${p(c.A)} -> ${c.to} ${c.b.toFixed(0)} ${p(c.B)}: ${c.how}${more}`;
    for (const [title, list] of [['', real], ['open doors (the paw brings them back):', doors.slice(0, 10)]] as const) { if (title && list.length) console.log(`    ${title}`); for (const g of list) { const at = ccs.map((cc) => { const b = Math.max(...g.filter((x) => x.cc === cc).map((x) => x.save)); return Number.isFinite(b) ? `${cc} cc ${b.toFixed(1)}` : ''; }).filter(Boolean).join(', '); console.log(`    ${line(g[0], `  (${at}${g.every((x) => x.late) ? '; only in the last lap' : ''}; found ${g.length} x)`)}`); if (args.includes('--verbose')) for (const x of g.slice(1, 7)) console.log(`          ${line(x, `, ${x.cc} cc${x.late ? ', last lap' : ''}`)}`); } }
  }
  if (bad) process.exitCode = 1;
} else parentPort!.postMessage(await search(workerData as Job));

async function search(job: Job): Promise<Report> {
  const t0 = performance.now(), { track: def } = (await import(`../src/track/defs/${defFile(job.id)}.ts`)) as { track: TrackDef }, track = def.build(), R = track.routes, main = R[0], n = main.samples.length, L = main.length, notes: string[] = [];
  const cfg = (laps: number): RaceConfig => ({ mode: 'timetrial', trackId: job.id, cc: job.cc, laps, mirror: false, cats: [ROSTER[0].id], players: [], items: 'none', seed: 1 }), late = R.some((r) => r.when) || track.movers.length > 0;
  if (job.late && !late) return { cuts: [], tried: 0, left: 0, notes };
  const open = R.map((r) => !r.needs && (r.when !== 'early' || !job.late) && (r.when !== 'final' || job.late)), LATE = 60 /* seconds into the final lap: whatever falls over has fallen */;

  // --- how long a good cat takes, sample by sample, on every route
  const lap = (force: number, laps: number, skill: number, seed: number): { at: Float64Array[]; ok: boolean; falls: number } => {
    const S = new RaceSim(track, { ...cfg(laps), seed }), at = R.map((r) => new Float64Array(r.samples.length).fill(NaN)); (S.bots[0] as unknown as { skill: number }).skill = skill; S.bots[0]!.force = force; if (job.late) S.finalLapNow(LATE); let falls = 0, seen = false; const from = force || track.laps ? 0 : L, tr = S.trackers[0]; // the second lap: the first starts from standing, and if there are three, the last goes another way
    if (force > 0) (S as unknown as { rails: unknown[] }).rails = track.rails.filter((l) => l.points.some((p) => R[force].samples.some((q) => q.pos.distanceToSquared(p) < 9))); // a rail caught by accident would carry it past the branch
    while (!S.over && !seen && S.time < (L * laps) / 9 + 40) { S.events.length = 0; S.step({}); if (tr.dist < from - 0.01) continue; seen = laps === 3 && tr.dist > 2 * L; if (Number.isNaN(at[tr.route][tr.i]) && (tr.route || tr.dist < from + L - 1)) at[tr.route][tr.i] = S.time; if (tr.dist < L * laps - 30) for (const e of S.events) if (e.t === 'fall') falls++; }
    return { at, ok: S.over || seen, falls };
  };
  /** The best of a few tries: one slip would make every way round it look like a short cut. */
  const best = (force: number, laps: number) => {
    const span = (x: { at: Float64Array[]; ok: boolean; falls: number }): number => { const l = x.at[force].filter((t) => !Number.isNaN(t)); return !x.ok || !l.length ? Infinity : l.reduce((a, t) => Math.max(a, t), 0) - l.reduce((a, t) => Math.min(a, t), Infinity) + x.falls * 5 + (force && l.length < x.at[force].length * 0.6 ? 20 : 0); };
    let b = lap(force, laps, 0.95, 1), sb = span(b); for (const [skill, seed] of force ? [[0.95, 2], [0.8, 3]] : [[0.95, 2]]) { const c = lap(force, laps, skill, seed), sc = span(c); if (sc < sb) { b = c; sb = sc; } } return b;
  };
  /** Fills the gaps and makes sure that time only goes forward. Where the road is plain floor a good cat keeps nine tenths of its speed, whatever the bot was doing there. */
  const smooth = (t: Float64Array, { samples, spacing }: { samples: RouteSample[]; spacing: number }): Float64Array => { const top = T.topSpeed[job.cc]; let first = t.findIndex((x) => !Number.isNaN(x)); if (first < 0) { t[0] = 0; first = 0; } for (let i = first - 1; i >= 0; i--) t[i] = t[i + 1] - spacing / top; for (let i = first + 1; i < t.length; i++) { if (Number.isNaN(t[i])) { let j = i; while (j < t.length && Number.isNaN(t[j])) j++; const step = j < t.length ? Math.max(0, t[j] - t[i - 1]) / (j - i + 1) : spacing / top; t[i] = t[i - 1] + step; } t[i] = Math.max(t[i], t[i - 1]); } let lost = 0; const most = spacing / (top * 0.9); for (let i = 1, was = t[0]; i < t.length; i++) { const d = t[i] - was; was = t[i]; if (!(samples[i].flags & 31)) lost += Math.max(0, d - most); t[i] -= lost; } return t; };
  const m0 = best(0, track.laps ? 3 : !job.late && R.some((r) => r.instead) ? 3 : 2); if (!m0.ok) notes.push(`the bot never finished the main road at ${job.cc} cc`); const mt = smooth(m0.at[0], main), step = new Float64Array(n); for (let i = 0; i < n; i++) step[i] = i + 1 < n ? mt[i + 1] - mt[i] : main.spacing / T.topSpeed[job.cc]; // seconds from each sample to the next
  // where another road stands in for the main one, nobody drives the main one
  const gone = new Uint8Array(n); for (let i = 0; i < n; i++) gone[i] = standIn(R, i * main.spacing, { leaderLap: job.late ? 3 : 1, finalT: job.late ? LATE : -1 }) ? 1 : 0;
  const idx = (s: number) => Math.round(s / main.spacing) % n, at = R.map((r, k) => (k === 0 || !open[k] ? new Float64Array(0) : smooth(best(k, r.to < r.from ? 2 : 1).at[k], r))), whole = (k: number, j: number) => at[k][at[k].length - 1] - at[k][j];

  // side ways that begin or end right beside the main road can be joined a little late and left a little early: [sample of the main road, sample of the side way]
  const beside = R.map((r, k): { on: [number, number][]; off: [number, number][] } => {
    const on: [number, number][] = [], off: [number, number][] = []; if (!k || !open[k]) return { on, off }; const m = r.samples.length, pair = (j: number): number => { const q = r.samples[j], i0 = idx(mod(r.from + (j / m) * mod(r.to - r.from, L), L)); let b = Infinity, bi = -1; for (let d = -70; d <= 70; d++) { const i = mod(i0 + d, n), o = main.samples[i], x = o.pos.distanceTo(q.pos) - o.halfWidth - q.halfWidth; if (Math.abs(o.pos.y - q.pos.y) < 2 && x < b) { b = x; bi = i; } } return b < 1 ? bi : -1; };
    for (let j = 0; j < m; j += 2) { const i = pair(j); if (i < 0) break; on.push([i, j]); } for (let j = m - 1; j >= 0; j -= 2) { const i = pair(j); if (i < 0) break; off.push([i, j]); } return { on, off };
  });
  const REACH = Math.floor(n * 0.6); // further ahead than that is behind
  /** Seconds from a place to every sample of the main road ahead, by the fastest designed ways. From the middle of a side way: what is left of the time since the fork, for nobody has to stay on a slow one. */
  const ahead = (k: number, i: number): Float64Array => {
    if (k) { const c = ahead(0, idx(R[k].from)); for (let j = 0; j < n; j++) c[j] -= at[k][i]; return c; }
    const c = new Float64Array(n).fill(Infinity), s0 = i; c[s0] = 0;
    for (let d = 0; d < REACH; d++) { const j = (s0 + d) % n; if (c[j] === Infinity) continue; for (let a = 1; a < R.length; a++) if (open[a] && idx(R[a].from) === j && d + mod(idx(R[a].to) - j, n) < REACH) { const e = idx(R[a].to); c[e] = Math.min(c[e], c[j] + whole(a, 0)); for (const [i, x] of beside[a].off) if (mod(i - j, n) < REACH - d) c[i] = Math.min(c[i], c[j] + at[a][x]); } for (let a = 1; a < R.length; a++) for (const [i, x] of beside[a].on) if (i === j && d + mod(idx(R[a].to) - j, n) < REACH) { const e = idx(R[a].to); c[e] = Math.min(c[e], c[j] + whole(a, x)); } const e = (j + 1) % n; if (d + 1 < REACH) c[e] = Math.min(c[e], c[j] + step[j]); }
    return c;
  };
  /** Seconds saved by being at sample `j` of route `k` after `t` seconds. Compared where designed ways meet again. */
  const saving = (c: Float64Array, k: number, j: number, t: number): number => { let m = j, x = t; if (k) { x += whole(k, j); m = idx(R[k].to); } for (let d = 0; d < n / 2; d++) { if (c[m] < Infinity) return c[m] - x; x += step[m]; m = (m + 1) % n; } return -Infinity; };

  /** Somebody who slips from the main road into the middle of a side way has found nothing, as long as those who took that way from its start are there no later. Seconds sooner than them; Infinity if it is not about that. */
  const sooner = (o: { k: number; i: number }, k: number, j: number, t: number): number => {
    if (o.k || !k) return Infinity; const f = idx(R[k].from), d = mod(o.i - f, n); if (d * main.spacing > mod(R[k].to - R[k].from, L)) return Infinity; let x = 0; for (let i = 0; i < d; i++) x += step[(f + i) % n]; return at[k][j] - at[k][0] - x - t;
  };

  // --- ideas
  const floor = (q: RouteSample) => !(q.flags & 31), up = new Vector3(), v = new Vector3(), w = new Vector3(), top = T.topSpeed[job.cc] * 1.06, spots: { k: number; i: number; q: RouteSample }[] = []; R.forEach((r, k) => { if (open[k]) for (let i = 0; i < r.samples.length; i += 3) if (floor(r.samples[i]) && !(k === 0 && gone[i])) spots.push({ k, i, q: r.samples[i] }); });
  interface Idea { k: number; i: number; m: number; j: number; est: number; c: Float64Array; cell: string; big: boolean }
  const cells = new Map<string, Idea[]>(), lapS = new Tracker(track, main.samples[0].pos);
  for (let x = 0; x < spots.length; x += 2) {
    const A = spots[x], c = ahead(A.k, A.i), sA = lapS.mainS(A.k, A.i), found = new Map<string, Idea>();
    for (const B of spots) { const d = A.q.pos.distanceTo(B.q.pos); if (d > 120 || d < 6 || mod(lapS.mainS(B.k, B.i) - sA, L) > L * 0.58) continue; const rise = v.copy(B.q.pos).sub(A.q.pos).dot(up.copy(A.q.up)); if (rise > 13) continue; const est = saving(c, B.k, B.i, d / top) - (v.dot(A.q.tan) < 0 ? 0.35 : 0); if (est < WORTH || (B.k && !A.k && B.i * R[B.k].spacing < 50 && mod(sA - R[B.k].from + 15, L) < 45)) continue; /* the last: simply turning into it, or a little late */ const key = `${B.k}:${Math.floor((B.i * R[B.k].spacing) / 28)}`, old = found.get(key); if (!old || est - d * 0.012 > old.est - A.q.pos.distanceTo(R[old.m].samples[old.j].pos) * 0.012) found.set(key, { k: A.k, i: A.i, m: B.k, j: B.i, est, c, cell: '', big: mod(lapS.mainS(B.k, B.i) - sA, L) - d > 90 }); }
    // the short ways first: across one hole, not through half the scenery
    for (const o of [...found.values()].sort((p, q) => q.est - p.est - (A.q.pos.distanceTo(R[q.m].samples[q.j].pos) - A.q.pos.distanceTo(R[p.m].samples[p.j].pos)) * 0.03).filter((o) => !o.big || A.q.pos.distanceTo(R[o.m].samples[o.j].pos) < DOOR).slice(0, 7)) { const P = A.q.pos, Q = R[o.m].samples[o.j].pos, g = (y: Vector3) => `${Math.round(y.x / 26)},${Math.round(y.y / 9)},${Math.round(y.z / 26)}`; o.cell = `${g(P)}>${g(Q)}`; const l = cells.get(o.cell); if (l) l.push(o); else cells.set(o.cell, [o]); }
  }
  // one idea from every corner of the track in turn, so that nothing is left out when the time is up
  const lists = [...cells.values()].map((l) => l.sort((p, q) => q.est - p.est)), queue: Idea[] = []; for (let r = 0; r < 6; r++) for (const l of lists.sort((p, q) => Number(p[0].big) - Number(q[0].big) || q[0].est - p[0].est)) { const o = l[Math.floor((r * l.length) / 6)]; if (o && (l.length >= 6 || r < l.length)) queue.push(l.length >= 6 ? o : l[r]); }

  // --- the stubborn driver
  const S = new RaceSim(track, cfg(99)), W = S.world, inp = emptyInput(), hit = makeHit(), right = new Vector3(), aim = new Vector3(), dir = new Vector3(), shadow = new Tracker(track, main.samples[0].pos, S.ctx); let clock = 5; const env = S as unknown as { cats: Cat[]; trackers: Tracker[]; time: number };
  S.ctx.finalT = job.late ? LATE : -1; if (job.late) S.ctx.leaderLap = 3; W.step(clock, DT, S.ctx);
  const tick = (): void => { clock += DT; env.time = clock; if (job.late) S.ctx.finalT += DT; W.step(clock, DT, S.ctx); S.events.length = 0; };
  const free = (cat: Cat, d: Vector3, len: number): number => { v.copy(cat.pos).addScaledVector(cat.up, 0.95); return W.ray(v, d, len, hit) && hit.n.dot(cat.up) < 0.55 ? hit.t : len; };
  /** 0 = straight at it, over whatever is there; -1 / 1 = round it, on that side. Returns what came of it, or null. */
  const attempt = (o: Idea, style: -1 | 0 | 1): Cut | null => {
    const A = R[o.k].samples[o.i], r = R[o.m], B = r.samples[o.j], cat = new Cat(0, S.cats[0].def, job.cc), t1 = clock; env.cats[0] = cat;
    cat.place(A.pos, 0); cat.up.copy(A.up); cat.gravUp.copy(A.up); cat.nrm.copy(A.up); cat.h.copy(A.tan).addScaledVector(A.up, -A.tan.dot(A.up)).normalize(); v.copy(A.pos).addScaledVector(A.up, 1); if (W.ray(v, w.copy(A.up).negate(), 3, hit)) { cat.pos.copy(hit.p); cat.surf = hit.surf; cat.clings = hit.surf.type === 'sticky'; cat.mover = hit.mover; }
    // whoever means to cut has begun to turn before leaving the road
    aim.copy(B.pos).sub(cat.pos); aim.addScaledVector(cat.up, -aim.dot(cat.up)).normalize(); right.crossVectors(cat.h, cat.up); const lean = clamp(Math.atan2(aim.dot(right), aim.dot(cat.h)), -0.5, 0.5); cat.h.applyAxisAngle(cat.up, -lean).normalize(); cat.spd = cat.par.top;
    shadow.put(o.k, o.i); let leaps = 0, climbs = 0, slow = 0, wall = 0, drop = 0, arrived = -1, press = 0, side = style, blocked = 0; const y0 = cat.pos.dot(A.up), limit = saving(o.c, o.m, o.j, 0) - WORTH + 0.25;
    for (let k = 0; ; k++) {
      const t = clock - t1; if (t > limit || t > 9) return null; if (cat.state === 'respawn' || cat.state === 'stun') return null; const vel = cat.speed; slow = vel < 5 && cat.state !== 'mantle' ? slow + DT : 0; if (slow > 0.7) return null;
      aim.copy(B.pos).addScaledVector(B.tan, 3).sub(cat.pos); const rise = aim.dot(cat.up); aim.addScaledVector(cat.up, -rise); const far = aim.length(); aim.divideScalar(Math.max(0.1, far)); right.crossVectors(cat.h, cat.up); inp.throttle = 1; inp.brake = 0; inp.drift = false; press = Math.max(0, press - DT);
      if (side !== 0 && cat.state === 'ground') { // feel along the obstacle: the first direction on this side with room
        const reach = Math.min(far, 5 + vel * 0.45); if (free(cat, aim, reach) < reach - 0.1) { blocked++; for (let x = 1; x <= 9; x++) { dir.copy(aim).applyAxisAngle(cat.up, -side * x * 0.2); if (free(cat, dir, reach) >= reach - 0.1) { aim.copy(dir).applyAxisAngle(cat.up, -side * 0.12); break; } } }
      }
      const ang = Math.atan2(aim.dot(right), aim.dot(cat.h)); inp.steer = clamp(ang * 3.2, -1, 1); if (cat.state === 'ground' && Math.abs(ang) > 0.8 && vel > T.driftMin + 1) inp.drift = true;
      let jump = false; const gap = vel * 0.2 + 1.4;
      if (cat.state === 'ground') {
        const front = free(cat, cat.h, gap + 2.5); v.copy(cat.pos).addScaledVector(cat.h, 1.2 + vel * 0.06).addScaledVector(cat.up, 1); w.copy(cat.up).negate(); const hole = !W.ray(v, w, 4.5, hit) || hit.surf.type === 'water' || hit.surf.type === 'kill';
        if (press <= 0 && ((side === 0 && front < gap && Math.abs(ang) < 0.7) || (hole && (rise > -4 || far > vel * 0.6)))) { jump = true; press = 0.95; leaps++; }
      } else if (cat.state === 'air') jump = press > 0.45 || (far > 9 && cat.vel.dot(cat.up) < 1.5 && press <= 0.45); // hold it while it rises, and glide for as long as the other side is far away
      else if (cat.state === 'wallrun') { wall += DT; jump = wall > 0.22 && (ang * cat.wallSide < 0 || wall > 0.6) && Math.floor(wall * 12) % 2 === 0; if (jump) leaps++; }
      else if (cat.state === 'climb' && cat.stateT < DT * 1.5) climbs++;
      if (cat.state !== 'wallrun') wall = 0; inp.jump = jump; tick(); cat.step(inp, DT, S); shadow.update(cat.pos, cat.state === 'ground' || cat.state === 'rail' || cat.state === 'wallrun', DT, cat.state === 'rail'); drop = Math.max(drop, y0 - cat.pos.dot(A.up)); if (blocked > 400) return null;
      if (k % 6 === 0 && cat.state === 'ground') { for (let j = Math.max(0, o.j - 14); j < Math.min(r.samples.length, o.j + 14); j++) { const q = r.samples[j]; v.copy(cat.pos).sub(q.pos); const h = v.dot(q.up); if (Math.abs(h) < 2 && cat.up.dot(q.up) > 0.4 && floor(q) && v.addScaledVector(q.up, -h).lengthSq() < (q.halfWidth + 0.3) ** 2 && Math.abs(v.dot(q.tan)) < 1.6) { arrived = j; break; } } if (arrived >= 0) break; }
    }
    if (saving(o.c, o.m, arrived, clock - t1) < WORTH) return null;
    // --- somebody good takes over: turning into the road takes its time, and the later bit may lead nowhere
    const tr = new Tracker(track, cat.pos, S.ctx); tr.put(o.m, arrived); tr.stroll = true; env.trackers[0] = tr; const bot = new Bot(cat, tr, 0.95, 3); bot.force = o.m; const d0 = tr.dist, need = 40; let end = -1;
    for (const t2 = clock; clock - t2 < 5;) { const x = bot.step(DT, S); tick(); cat.step(x, DT, S); const g = cat.state === 'ground' || cat.state === 'rail' || cat.state === 'wallrun'; const rides = (cat.state as string) === 'rail'; tr.update(cat.pos, g, DT, rides); shadow.update(cat.pos, g, DT, rides); if ((cat.state as string) === 'respawn') return null; if (tr.dist - d0 > need && tr.off < tr.sample.halfWidth + 1.5) { end = clock; break; } }
    if (end < 0) return null; const save = Math.min(saving(o.c, tr.route, tr.i, end - t1), sooner(o, tr.route, tr.i, end - t1)); if (save < WORTH) return null;
    const how = [climbs ? `climbs${climbs > 1 ? ` ${climbs} walls` : ''}` : '', leaps ? `${leaps} ${leaps > 1 ? 'leaps' : 'leap'}` : 'on foot', drop > 1.5 ? `down ${drop.toFixed(0)}` : '', side ? `keeping ${side < 0 ? 'left' : 'right'} of what is in the way` : 'straight across'].filter(Boolean).join(', '), J = r.samples[arrived], off = Math.abs(mod(shadow.s - tr.s + L / 2, L) - L / 2);
    return { save, cc: job.cc, late: job.late, from: R[o.k].id, to: r.id, a: o.k ? A.s : o.i * main.spacing, b: J.s, A: A.pos.toArray(), B: J.pos.toArray(), how, counts: off < 30 && shadow.cut === 0 && shadow.lost === 0 };
  };

  const cuts: Cut[] = [], done = new Map<string, number>(); let tried = 0, q = 0;
  const t1 = performance.now(); /* the bot's own rounds do not count: on a busy computer they alone would use up the time */ for (; q < queue.length && performance.now() - t1 < job.seconds * 1000; q++) { const o = queue[q]; if ((done.get(o.cell) ?? 0) >= 3) continue; for (const style of [0, -1, 1] as const) { tried++; const c = attempt(o, style); if (c) { cuts.push(c); done.set(o.cell, (done.get(o.cell) ?? 0) + 1); break; } } }
  return { cuts, tried, left: queue.length - q, notes };
}
