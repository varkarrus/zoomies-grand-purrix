// Static checks on a finished track: things that are certainly or probably mistakes.
import { Vector3 } from 'three';
import { SFX_NAMES } from '../src/audio/sfx.ts';
import type { RouteData, TrackData } from '../src/core/types.ts';
import { makeHit, World } from '../src/sim/world.ts';

const P = (v: Vector3 | [number, number, number]): string => `[${(Array.isArray(v) ? v : v.toArray()).map((x) => x.toFixed(1)).join(', ')}]`;

export function check(T: TrackData): string[] {
  const out: string[] = [], W = new World(T), h = makeHit(), a = new Vector3(), d = new Vector3(), f = (x: number) => x.toFixed(1); W.step(0, 1 / 120, { leaderLap: 1, finalT: -1 }); W.step(0, 1 / 120, { leaderLap: 1, finalT: -1 });
  const nan = (n: string, x: ArrayLike<number>) => { for (let i = 0; i < x.length; i++) if (!Number.isFinite(x[i])) { out.push(`${n} contains NaN / infinity`); return; } }; nan('collision', T.collision.position); for (const p of T.parts) nan(`part ${p.mat}`, p.geo.position);
  for (const r of T.routes) {
    for (let i = 0; i < 2; i++) W.step(0, 1 / 120, r.when === 'final' ? { leaderLap: 3, finalT: 60 } : { leaderLap: 1, finalT: -1 });
    let miss = 0, first = ''; let hang = 0, hangAt = ''; let noSafe = 0, worstSafe = 0; let tight = 0, tightAt = '';
    for (const q of r.samples) {
      if (q.flags & 31) continue; a.copy(q.pos).addScaledVector(q.up, 1.2); d.copy(q.up).negate(); if (!W.ray(a, d, 3.2, h)) { miss++; first ||= P(q.pos); } else if (['kill', 'water'].includes(h.surf.type)) { miss++; first ||= `${P(q.pos)} (${h.surf.type})`; }
      if (W.ray(a, q.up, 0.9, h) && !h.surf.oneWay) { hang++; hangAt ||= P(q.pos); } if (q.safe) noSafe = 0; else { noSafe += r.spacing; worstSafe = Math.max(worstSafe, noSafe); } if (Math.abs(q.curv) > 1 / 9) { tight++; tightAt ||= P(q.pos); }
    }
    if (miss) out.push(`route '${r.id}': ${miss} of ${r.samples.length} samples have no floor under them, first at ${first}. Mark the stretch with jump/air/wall/climb/rail, or fix the road.`);
    if (hang) out.push(`route '${r.id}': something hangs less than 2.1 above the road at ${hangAt} (${hang} samples)`); if (r.closed && worstSafe > 160) out.push(`route '${r.id}': ${f(worstSafe)} units without a safe respawn spot`); if (tight > 2) out.push(`route '${r.id}': bends tighter than radius 9 at ${tightAt} (${tight} samples): nobody can follow that at speed`);
    for (let i = 1; i < r.samples.length; i++) { const p = r.samples[i - 1], q = r.samples[i]; if (p.flags & 31 || q.flags & 31 || r.gates?.some((g) => i - 1 === g || i === g)) continue; if ((r.closed || q.safe) && p.tan.dot(q.tan) < 0.2) { out.push(`route '${r.id}': doubles back near ${P(q.pos)}: rescued cats would be put down facing the wrong way`); break; } a.copy(p.pos).addScaledVector(p.up, 1); d.copy(q.pos).addScaledVector(q.up, 1).sub(a); const l = d.length(); if (l > 0.01 && W.ray(a, d.divideScalar(l), l, h) && h.mover < 0) { out.push(`route '${r.id}': runs through something solid near ${P(q.pos)}`); break; } }
  }
  for (let i = 0; i < 2; i++) W.step(0, 1 / 120, { leaderLap: 1, finalT: -1 });
  T.grid.forEach((g, i) => { a.set(g.pos[0], g.pos[1] + 1.5, g.pos[2]); if (!W.ray(a, d.set(0, -1, 0), 4, h)) out.push(`start slot ${i + 1} at ${P(g.pos)} has no floor`); });
  const g0 = T.grid[0], m0 = T.routes[0].samples[0]; if (Math.sin(g0.yaw) * m0.tan.x + Math.cos(g0.yaw) * m0.tan.z < 0.9) out.push('the start grid does not face along the main route');
  for (const z of T.zones) { const s = z.name?.match(/^(?:my-)?sfx:(.*)/)?.[1]; if (s !== undefined && !(SFX_NAMES as readonly string[]).includes(s)) out.push(`zone '${z.name}': there is no such sound (src/audio/sfx.ts)`); }
  T.itemBoxes.forEach((b, i) => { if (b.mover !== undefined) return; let best = 1e9; a.set(...b.pos); for (const r of T.routes) for (const q of r.samples) best = Math.min(best, Math.max(0, q.pos.distanceTo(a) - q.halfWidth)); if (best > 4) out.push(`item box ${i} at ${P(b.pos)} is ${f(best)} away from every route`); });
  T.kibbles.forEach((b, i) => { let best = 1e9; a.set(...b.pos); for (const r of T.routes) for (const q of r.samples) best = Math.min(best, Math.max(0, q.pos.distanceTo(a) - q.halfWidth)); if (best > 7) out.push(`kibble ${i} at ${P(b.pos)} is ${f(best)} away from every route`); });
  T.knockables.forEach((k, i) => { a.set(k.pos[0], k.pos[1] + 0.3, k.pos[2]); if (!W.ray(a, d.set(0, -1, 0), 1, h)) out.push(`knockable ${i} (${k.kind}) at ${P(k.pos)} floats`); });
  if (T.itemBoxes.length < 8) out.push(`only ${T.itemBoxes.length} item boxes`); if (T.kibbles.length < 20) out.push(`only ${T.kibbles.length} kibbles`); if (T.flyover.length < 3) out.push(`only ${T.flyover.length} flyover shots (want 3)`); if (T.routes.length < 2) out.push('no alternative routes');
  const min = Math.min(...T.routes.flatMap((r) => r.samples.map((q) => q.pos.y))); if (T.killY > min - 6) out.push(`the kill plane (${f(T.killY)}) is too close to the lowest route point (${f(min)})`);
  out.push(...sunk(T, W));
  const tris = T.parts.reduce((n, p) => n + p.geo.index.length / 3, 0) + T.instanced.reduce((n, p) => n + (p.matrices.length / 16) * p.parts.reduce((m, q) => m + q.geo.index.length / 3, 0), 0); if (tris > 700000) out.push(`${tris} triangles is a lot (aim below 500k)`);
  return out;
}

/**
 * Roads that sink: on some lap the floor of a way lies further below its line than the big paw allows, and the way has no `ebb` that says so. Everybody who runs there is fetched as fallen.
 * What only swings through is none: the floor has to be down there at each of four looks, half of them after everything that waits for a trigger has happened. Left out are ways that are closed on that lap, those that begin where another has taken
 * the road's place, and those no bot ever takes.
 */
function sunk(T: TrackData, W: World): string[] {
  const h = makeHit(), a = new Vector3(), down = new Vector3(0, -1, 0), laps = T.info.laps ?? 3, L = T.routes[0].length, seen = new Map<string, { on: string[]; deep: number; ebb: number; at: Set<string>; near: string }>(), fired = Object.fromEntries(T.zones.flatMap((z) => (z.kind === 'trigger' && z.name ? [[z.name, 1]] : [])));
  for (const [name, lap, t0] of [['the first lap', 1, 20], ['a middle lap', 2, 60], ['the last lap', laps, 100]] as const) {
    const last = lap === laps; if (lap === 2 && laps < 3) continue;
    const shut = (r: RouteData): boolean => (r.when === 'early' ? last : r.when === 'final' && !last), taken = T.routes.filter((r) => r.instead && !shut(r)), replaced = (s: number): boolean => taken.some((r) => (r.from < r.to ? s > r.from + 1 && s < r.to - 1 : s > r.from + 1 || s < r.to - 1));
    const chase = Object.fromEntries((T.chasers ?? []).map((c) => [c.name, L * (lap - 0.4)])), low = T.routes.map((r) => new Float64Array(r.samples.length).fill(Infinity));
    for (let n = 0; n < 4; n++) {
      for (let i = 0; i < 12; i++) W.step(t0 + n * 3.7 + i / 10, 0.1, { leaderLap: lap, finalT: last ? 60 + n * 3.7 + i / 10 : -1, chase, fired: n % 2 ? fired : {} });
      T.routes.forEach((r, k) => { if (shut(r) || (k && !r.instead && (r.weight === 0 || replaced(r.from)))) return; r.samples.forEach((q, i) => {
        if (low[k][i] < 0 || (!k && replaced(q.s))) return; if (q.flags & 31 || q.up.y < 0.8) { low[k][i] = -1; return; }
        const d = W.ray(a.set(q.pos.x, q.pos.y + 1.2, q.pos.z), down, 14, h) ? h.t - 1.2 : 99; low[k][i] = d < 9 && h.surf.type !== 'water' && h.surf.type !== 'kill' ? Math.min(low[k][i], d) : -1;
      }); });
    }
    T.routes.forEach((r, k) => { const reach = (r.ebb ?? 0) + 2.2; for (let i = 0, from = -1; i <= low[k].length; i++) {
      if (i < low[k].length && low[k][i] > reach && low[k][i] < 9) { if (from < 0) from = i; continue; } if (from < 0) continue; const b = from, deep = Math.max(...low[k].slice(b, i)), p = r.samples[(b + i) >> 1].pos; from = -1;
      if ((i - b) * r.spacing < 9 || deep < reach + 0.8 /* a hop away, nobody is lost there */) continue; const x = seen.get(r.id) ?? { on: [], deep: 0, ebb: r.ebb ?? 0, at: new Set<string>(), near: P(p) }; seen.set(r.id, x); x.deep = Math.max(x.deep, deep); if (!x.on.includes(name)) x.on.push(name); x.at.add(`${r.samples[b].s.toFixed(0)} to ${r.samples[i - 1].s.toFixed(0)}`);
    } });
  }
  return [...seen].map(([id, x]) => `route '${id}': on ${x.on.join(' and ')} its floor lies ${x.deep.toFixed(1)} below its line${x.ebb ? `, more than its ebb of ${x.ebb}` : ''} (s ${[...x.at].slice(0, 4).join(', ')}${x.at.size > 4 ? ' ...' : ''}, near ${x.near}), and whoever runs there is fetched as fallen: say \`ebb: ${Math.ceil(x.deep)}\` or move the line`);
}
