// Does a lap count exactly when it should? Walks a tracker round every track, honestly and otherwise, and says what the race would believe.
//   node tools/laps.ts [track|all|a,b]
// Honest laps have to count on the main road and on every side way, wherever that crosses the line. Cutting out the last bend, turning round on the line, coming through it backwards, turning round behind it afterwards, a visit by the
// big paw and a landing from above must not give anybody a lap too many, or cost one; and wherever a cat can walk through a finish line, round the outside of the gate too, it counts. Exit code 1 if something is wrong.
import { existsSync } from 'node:fs';
import { Vector3 } from 'three';
import { mod } from '../src/core/math.ts';
import type { MotionContext, TrackData, TrackDef } from '../src/core/types.ts';
import { lapAt, lapEnd, roadAt, Tracker } from '../src/sim/route.ts';
import { DT } from '../src/sim/tuning.ts';
import { makeHit, World } from '../src/sim/world.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';

/** How far beside the middle one can walk through the line at `E`: the floor on both sides of it, as far as paws get from the road (units, two apart along the road, one across). */
function gaps(T: TrackData, W: World, E: number, ctx: MotionContext): { at: number[]; floor(s: number, x: number): Vector3 | null } {
  const L = T.routes[0].length, h = makeHit(), v = new Vector3(), d = new Vector3(), A = 40, R = 18, key = (i: number, j: number): number => (i + A) * 100 + j + R, F = new Map<number, Vector3>(), seen = new Set<number>(), todo: [number, number][] = [], at = new Set<number>();
  for (let i = -A; i <= A; i += 2) for (let j = -R; j <= R; j++) { const q = roadAt(T.routes, mod(E + i, L), ctx); v.crossVectors(q.tan, q.up).multiplyScalar(j).add(q.pos).addScaledVector(q.up, 3); if (W.ray(v, d.copy(q.up).negate(), 9, h) && !h.back && h.n.dot(q.up) > 0.6 && h.surf.type !== 'water') F.set(key(i, j), h.p.clone().addScaledVector(q.up, 0.7)); }
  for (let i = -A; i < 0; i += 2) if (F.has(key(i, 0))) { todo.push([i, 0]); seen.add(key(i, 0)); }
  while (todo.length) { const [i, j] = todo.pop()!, a = F.get(key(i, j))!; for (const [x, y] of [[2, 0], [-2, 0], [0, 1], [0, -1]]) { const I = i + x, J = j + y, b = Math.abs(I) > A || Math.abs(J) > R ? undefined : F.get(key(I, J)), l = b ? d.copy(b).sub(a).length() : 99; if (!b || l > 2.8 || W.ray(a, d.divideScalar(l), l, h)) continue; if (x > 0 && i < 0 && I >= 0) at.add(j); if (!seen.has(key(I, J))) { seen.add(key(I, J)); todo.push([I, J]); } } }
  return { at: [...at].sort((x, y) => x - y), floor: (s, x) => F.get(key(Math.round((s - E) / 2) * 2, Math.round(x))) ?? null };
}

const which = process.argv[2] ?? 'all', ids = (which === 'all' ? [...TRACK_IDS, '_proving2', '_proving3'] : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url))); let bad = 0;
const build = (id: string, def: TrackDef): TrackData | null => { try { return def.build(); } catch (e) { console.log(`${id.padEnd(12)} cannot be built: ${(e as Error).message}`); bad++; return null; } };
for (const id of ids) {
  const { track: def } = (await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: TrackDef }, T = build(id, def); if (!T) continue; const L = T.routes[0].length, wrong: string[] = [], ctx: MotionContext = { leaderLap: 1, finalT: -1 }, a = new Vector3(), up = new Vector3(), STEP = 28 * DT; let checks = 0;
  const expect = (what: string, got: number, want: number): void => { checks++; if (got !== want) wrong.push(`${what}: ${got} instead of ${want}`); };
  const laps = (t: Tracker) => lapAt(T, t.dist), road = (s: number) => roadAt(T.routes, s, ctx), over = (s: number, side = 0, high = 0): Vector3 => { const q = road(mod(s, L)); up.crossVectors(q.tan, q.up); return q.pos.clone().addScaledVector(up, side).addScaledVector(q.up, high); };
  const at = (s: number): Tracker => { const t = new Tracker(T, over(s), ctx); t.dist = mod(s + L / 2, L) - L / 2; return t; };
  /** Straight there, at running speed. */
  const go = (t: Tracker, from: Vector3, to: Vector3, ground = true): void => { const n = Math.max(1, Math.ceil(from.distanceTo(to) / STEP)); for (let i = 1; i <= n; i++) t.update(a.copy(from).lerp(to, i / n), ground, DT); };
  /** Along the road, forwards or backwards; jumps of the road itself (portals) in one step. */
  const along = (t: Tracker, from: number, to: number, side = 0, high = 0, ground = true): void => { const d = Math.sign(to - from) * 1.5; let p = over(from, side, high); for (let s = from + d; (to - s) * d >= 0; s += d) { const q = over(s, side, high); if (q.distanceTo(p) > 9) t.update(q, ground, DT); else go(t, p, q, ground); p = q; } };
  const end = lapEnd(T, 1), half = L / 2;

  { const t = at(L - 20); along(t, -20, end - 30); expect('before the first line', laps(t), 0); along(t, end - 30, end + 30); expect('one honest lap', laps(t), 1); along(t, end + 30, lapEnd(T, 2) + 30); expect('two honest laps', laps(t), 2); }
  for (let k = 1; k < T.routes.length; k++) { // round once on each side way, on whichever lap it is open
    const r = T.routes[k]; ctx.finalT = r.when === 'final' ? 60 : -1; const t = at(L - 20); t.want = k; const enter = r.from, leave = r.from < r.to ? r.to : r.to + L; along(t, -20, enter);
    let p = over(enter); for (const q of r.samples) { go(t, p, q.pos, false); p = q.pos.clone(); } t.want = 0; along(t, leave, Math.max(leave + 1, L + 60)); expect(`a lap by way of '${r.id}'`, laps(t), lapAt(T, Math.max(leave + 1, L + 60))); ctx.finalT = -1;
  }
  if (T.collision) { // round the outside
    const W = new World(T); W.step(0, DT, ctx); W.step(0, DT, ctx); for (let n = 1; n <= (T.laps?.length ?? 1); n++) {
      const E = lapEnd(T, n), { at: places, floor } = gaps(T, W, E, ctx), lost: number[] = []; for (const x of places) { const t = at(mod(E - 60, L)); t.dist = E - 60; const walk = (s0: number, x0: number, s1: number, x1: number): void => { for (let k = 1; k <= 60; k++) { const s = s0 + ((s1 - s0) * k) / 60, y = x0 + ((x1 - x0) * k) / 60; t.update(a.copy(floor(s, y) ?? over(s, y)), true, DT * 3); } }; walk(E - 60, 0, E - 40, 0); walk(E - 40, 0, E - 14, x); walk(E - 14, x, E + 14, x); walk(E + 14, x, E + 45, 0); walk(E + 45, 0, E + 60, 0); if (laps(t) !== n) lost.push(x); }
      expect(`through the line ${lost.length ? `${lost.join(' ')} units ` : ''}beside the middle, places where it does not count`, lost.length, 0);
    }
  }
  { const t = at(L - 20); along(t, -20, end + 6); for (let i = 0; i < 5; i++) { along(t, end + 6, end - 6); along(t, end - 6, end + 6); } expect('five times to and fro on the line', laps(t), 1); }
  { const t = at(L - 20); along(t, -20, 12); along(t, 12, -12); expect('back over the line at the start', laps(t), lapAt(T, -12)); along(t, -12, 12); expect('and over it again', laps(t), 0); }
  { const t = at(L - 20); along(t, -20, end - 6); along(t, end - 6, end + 6, 0, 7, false); go(t, over(end + 6, 0, 7), over(end + 9), false); along(t, end + 9, end + 30); expect('through the air above the line', laps(t), 1); }
  { // the last bend cut out: from far back straight to a place behind the line, and through the line from the wrong end
    let from = end, gain = 0; for (let s = end - Math.min(L * 0.4, end * 0.6); s < end; s += 6) { const g = end + 25 - s - over(s).distanceTo(over(end + 25)); if (g > gain) { gain = g; from = s; } } if (gain < 60) { console.log(`${id.padEnd(12)} (its last bends are too straight to be cut out)`); } else {
    const t = at(L - 20); along(t, -20, from); go(t, over(from), over(end + 25)); let paw = 0; for (let i = 0; i < 6 && !paw; i++) { along(t, end + 25 + i * 9, end + 34 + i * 9); if (t.cut > 1.2 || t.lost > 3) paw = 1; } expect('last bend cut out, landing behind the line', laps(t), 0);
    const u = at(L - 20); along(u, -20, from); go(u, over(from), over(end + 25)); along(u, end + 25, end - 25); expect('and through the line from the wrong end', laps(u), 0); along(u, end - 25, end - 60);
    if (end - from > 95 && over(from).sub(over(end)).dot(road(end).tan) > 0) { /* coming from beyond the line, so that the way there does not lead through it properly */ const v = at(L - 20); along(v, -20, from); go(v, over(from), over(end + 25)); along(v, end + 25, end - 25); for (let i = 0; i < 4; i++) { along(v, end - 25, end - 5); along(v, end - 5, end - 25); } along(v, end - 25, end + 30); expect('the wrong way through the line, turned round behind it and through it again', laps(v), 0); }
    // the paw puts the cat back where it left the road; from there the lap can be finished
    const p = new Vector3(), f = new Vector3(), n = new Vector3(), left = t.dist; t.respawn(p, f, n); const back = mod(t.s, L), before = mod(end - back, L); let firm = Math.min(from, left); /* where there was floor last: it may have been in the middle of a flight, or the straight line to the finish may have crossed an earlier stretch */ while (firm > from - L * 0.4 && !road(firm).safe) firm -= 3; expect('the paw sets it down before the line', before < Math.max(L * 0.55, end - firm + 60) ? 1 : 0, 1); along(t, end - before, end + 30); expect('and then the lap counts', laps(t), 1); }
  }
  { const t = at(L - 20); along(t, -20, end + 3); const p = new Vector3(), f = new Vector3(), n = new Vector3(); t.respawn(p, f, n); const b = mod(end - t.s + half, L) - half; along(t, end - b, end + 30); expect('carried back across the line and over it again', laps(t), 1); }
  console.log(`${id.padEnd(12)} ${wrong.length ? `${wrong.length} of ${checks} wrong` : `fine (${checks} checks)`}`); for (const w of wrong) console.log(`    ${w}`); bad += wrong.length;
}
if (bad) process.exitCode = 1;
