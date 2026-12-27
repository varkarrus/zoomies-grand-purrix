// Static checks on a finished track: things that are certainly or probably mistakes.
import { Vector3 } from 'three';
import { SFX_NAMES } from '../src/audio/sfx.ts';
import type { TrackData } from '../src/core/types.ts';
import { makeHit, World } from '../src/sim/world.ts';

export function check(T: TrackData): string[] {
  const out: string[] = [], W = new World(T), h = makeHit(), a = new Vector3(), d = new Vector3(), f = (x: number) => x.toFixed(1), P = (v: Vector3 | [number, number, number]) => `[${(Array.isArray(v) ? v : v.toArray()).map(f).join(', ')}]`; W.step(0, 1 / 120, { leaderLap: 1, finalT: -1 }); W.step(0, 1 / 120, { leaderLap: 1, finalT: -1 });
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
  for (const z of T.zones) if (z.name?.startsWith('sfx:') && !(SFX_NAMES as readonly string[]).includes(z.name.slice(4))) out.push(`zone '${z.name}': there is no such sound (src/audio/sfx.ts)`);
  T.itemBoxes.forEach((b, i) => { if (b.mover !== undefined) return; let best = 1e9; a.set(...b.pos); for (const r of T.routes) for (const q of r.samples) best = Math.min(best, Math.max(0, q.pos.distanceTo(a) - q.halfWidth)); if (best > 4) out.push(`item box ${i} at ${P(b.pos)} is ${f(best)} away from every route`); });
  T.kibbles.forEach((b, i) => { let best = 1e9; a.set(...b.pos); for (const r of T.routes) for (const q of r.samples) best = Math.min(best, Math.max(0, q.pos.distanceTo(a) - q.halfWidth)); if (best > 7) out.push(`kibble ${i} at ${P(b.pos)} is ${f(best)} away from every route`); });
  T.knockables.forEach((k, i) => { a.set(k.pos[0], k.pos[1] + 0.3, k.pos[2]); if (!W.ray(a, d.set(0, -1, 0), 1, h)) out.push(`knockable ${i} (${k.kind}) at ${P(k.pos)} floats`); });
  if (T.itemBoxes.length < 8) out.push(`only ${T.itemBoxes.length} item boxes`); if (T.kibbles.length < 20) out.push(`only ${T.kibbles.length} kibbles`); if (T.flyover.length < 3) out.push(`only ${T.flyover.length} flyover shots (want 3)`); if (T.routes.length < 2) out.push('no alternative routes');
  const min = Math.min(...T.routes.flatMap((r) => r.samples.map((q) => q.pos.y))); if (T.killY > min - 6) out.push(`the kill plane (${f(T.killY)}) is too close to the lowest route point (${f(min)})`);
  const tris = T.parts.reduce((n, p) => n + p.geo.index.length / 3, 0) + T.instanced.reduce((n, p) => n + (p.matrices.length / 16) * p.parts.reduce((m, q) => m + q.geo.index.length / 3, 0), 0); if (tris > 700000) out.push(`${tris} triangles is a lot (aim below 500k)`);
  return out;
}
