// CATLANTIS RISING, land and water: the bottom of the sea in two halves, one of which comes up; the surface; and what the water does to a cat.
import { Vector3 } from 'three';
import type { TrackData } from '../../core/types.ts';
import { RF } from '../../core/types.ts';
import { makeHit, World } from '../../sim/world.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as P from './catlantis_plan.ts';
import { AIR, ground, inFrame } from './catlantis_sea.ts';
import { CITY, height, LIP, ofCity, RISE, risen, WAND } from './catlantis_back_plan.ts';
const { E, EDGE, KELP, Y } = P;

/** What stays, and the city's own ground in four pieces, so that nobody has to draw all of it. */
export function bed(k: TrackKit): void {
  ground(k, { only: (x, z) => !ofCity(x, z) }); const middle = [P.from(E, 110), P.from(E, 262), P.from(EDGE, 110), KELP[13]], near = (x: number, z: number): number => { let best = 0, b = 1e9; middle.forEach((m, i) => { const q = Math.hypot(m.x - x, m.z - z); if (q < b) { b = q; best = i; } }); return best; };
  middle.forEach((m, i) => risen(k, `ground${i}`, m, () => ground(k, { only: (x, z) => ofCity(x, z) && near(x, z) === i, sand: 'bed', skirt: 66 })));
}

/** The surface from above and from below, the parts of it one must not fall into, and the bubble's own weather. */
export function sea(k: TrackKit): void {
  const far = 1500; k.deco(() => { k.quad([-far, 0, far], [far, 0, far], [far, 0, -58], [-far, 0, -58], { mat: 'sea' }); k.quad([-600, -0.25, 40], [450, -0.25, 40], [450, -0.25, 760], [-600, -0.25, 760], { mat: 'ceiling' }); });
  const wet = (x0: number, x1: number, z0: number, z1: number): void => { const s = G.shape(); G.quad(s, [x0, -0.7, z1], [x1, -0.7, z1], [x1, -0.7, z0], [x0, -0.7, z0]); k.add(s, { mat: '', only: 'collision', surf: 'water' }); };
  inFrame(k, E, () => wet(-700, 260, -160, 6)); wet(-700, -40, -160, LIP.z + WAND.z - 2);
  // when the city is up there is nothing left to dive into: whoever falls off it is fished out like anybody else
  k.mover('high tide', { castShadow: false, build: () => wet(-700, 500, -160, 800), motion: (_t, pos, quat, c) => { pos.set(0, c.finalT > RISE.till + 2 ? 0 : -400, 0); quat.identity(); } });
  // and what is left of it between the wreck and the terrace: down there nothing leads up again as soon as everybody weighs what he weighs. It seeps in when the last cat has left the hold and the lower town, which are shut by then
  { const m = P.from(EDGE, 46), s = G.shape(), q = (f: number, side: number, y = 0.45): [number, number, number] => { const [x, , z] = P.at(EDGE, f, side); return [x - m.x, y, z - m.z]; }, strip = (f0: number, l0: number, r0: number, f1: number, l1: number, r1: number, y1 = 0.45): void => { G.quad(s, q(f0, r0), q(f1, r1, y1), q(f1, l1, y1), q(f0, l0)); };
    strip(0.3, 44, -62, 46, 40, -62); strip(46, 34, -22, 84, 28, -20); strip(84, 28, -20, 95, 16, -12, -0.5); strip(46, -22, -62, 60, -24, -64); strip(60, -24, -64, 70, -34, -60, -0.5);
    k.mover('pool', { castShadow: false, build: () => k.add(s, { mat: 'sea', surf: 'water', id: 0.6 }), motion: (_t, pos, quat, c) => { pos.set(m.x, c.finalT < RISE.till + 2 ? -400 : Y.bed + height(c.finalT) - 1.2 * (1 - F.ease(RISE.till + 2, RISE.till + 3.2, c.finalT)), m.z); quat.identity(); } }); }
  const low = { power: 0.5, name: AIR }; k.zone('gravity', [-75, -36.5, 285], [650, 72, 430], low); k.zone('gravity', [LIP.x, 30, LIP.z + WAND.z + 38], [110, 61, 76], low);
  k.zone('wind', [LIP.x, -1.8, LIP.z + 72], [90, 5.6, 90], { dir: [0, -150, 0] }); // a bubble that lands on the sea is swallowed, not left floating on it
}

/**
 * The kit sets nobody down on things that move. The city moves once and then never again, so its roads are as good a place to come back to as any: this marks them,
 * at the bottom for the first laps and high up for the way that is only there on the last one.
 */
export function comeBack(t: TrackData): TrackData {
  const world = new World(t), hit = makeHit(), from = new Vector3(), down = new Vector3(), firm = new Set(['road', 'soft', 'rough', 'sticky', 'scratch']);
  for (const r of t.routes) {
    world.step(0, 1 / 120, r.when === 'final' ? { leaderLap: 3, finalT: 60 } : { leaderLap: 1, finalT: -1 }); const S = r.samples;
    S.forEach((q, i) => {
      if (q.safe || q.flags & 31) return; for (let n = 1; n <= 7; n++) if ((S[r.closed ? (i + n) % S.length : Math.min(S.length - 1, i + n)].flags & (RF.AIR | RF.CLIMB)) !== 0) return;
      if (!world.ray(from.copy(q.pos).addScaledVector(q.up, 1.5), down.copy(q.up).negate(), 4, hit) || hit.mover < 0 || !CITY.has(t.movers[hit.mover].name) || hit.n.dot(q.up) < 0.85 || !firm.has(hit.surf.type)) return; q.safe = true; q.pos.copy(hit.p);
    });
  }
  return t;
}
