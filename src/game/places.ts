// WHILE YOU WERE OUT: where one has to go for the items on a slip. The pink notes in the world hang there (notes.ts), and the mini map has a mark
// there. Pure arithmetic: tools/chores.ts prints the same places.
import { Vector3 } from 'three';
import { RF, type TrackData } from '../core/types.ts';
import { makeHit, type World } from '../sim/world.ts';
import type { Chore, Trail } from './chores.ts';
import { hidingPlaces } from './hiding.ts';

export interface Place {
  /** On the floor, or whatever is the floor there; for tins and things in the middle of them. */
  readonly pos: Vector3; readonly up: Vector3;
  /** Knockables (their numbers) that stand here. The place has had its turn when they have. */
  readonly things?: readonly number[];
  /** Only the way there begins here. */
  readonly door?: boolean;
}

/** Things closer together than this are one place, and with more places than this they are simply everywhere: nobody needs to be told where. */
const TOGETHER = 30, EVERYWHERE = 4;
const DOWN = new Vector3(0, -1, 0), a = new Vector3(), b = new Vector3(), h = makeHit();

/** Where to go for one item. Nothing for what can be done anywhere. `trail`: the side route it is about, if it is about one. */
export function placesOf(track: TrackData, world: World, c: Chore, trail: Trail | null): Place[] {
  switch (c.kind) {
    case 'route': case 'nap': return trail ? [turning(track, world, trail)] : [];
    case 'sardine': { const p = hidingPlaces(track).find((x) => x.id === c.route && x.when !== 'final'); return p ? [...(trail ? [{ ...turning(track, world, trail), door: true }] : []), { pos: p.pos, up: p.up }] : []; }
    case 'knock': case 'knockAll': { const { prop } = c, all = prop ? heaps(track.knockables.flatMap((k, i) => (k.kind.includes(prop) ? [i] : [])), (i) => a.set(...track.knockables[i].pos), TOGETHER) : []; return c.kind === 'knock' && all.length > EVERYWHERE ? [] : all; }
    case 'bounce': return springs(track);
    case 'splash': return shore(track, world);
    default: return [];
  }
}

/** The first few steps of a side route, as far in as one can still see from the main road: some begin behind a door. */
function turning(track: TrackData, world: World, t: Trail): Place {
  const r = track.routes[t.k], S = r.samples, M = track.routes[0], n = M.samples.length, from = M.samples[Math.round((r.from + t.mouth * r.spacing - 32) / M.spacing + n) % n]; eye.copy(from.pos).addScaledVector(from.up, 5);
  let j = t.mouth; for (let k = 1; k <= 5 && t.mouth + k < S.length; k++) { const s = S[t.mouth + k]; if (s.flags & RF.AIR || world.blocked(eye, a.copy(s.pos).addScaledVector(s.up, 6), h)) break; j = t.mouth + k; }
  return { pos: S[j].pos, up: S[j].up };
}

/** Puts what stands together on one heap. */
function heaps(list: readonly number[], at: (i: number) => Vector3, together: number): Required<Pick<Place, 'pos' | 'up' | 'things'>>[] {
  const all: { sum: Vector3; things: number[] }[] = [];
  for (const i of list) {
    const p = at(i); let best: (typeof all)[number] | null = null, d = together; for (const g of all) { const l = b.copy(g.sum).divideScalar(g.things.length).distanceTo(p); if (l < d) { d = l; best = g; } }
    if (best) { best.sum.add(p); best.things.push(i); } else all.push({ sum: p.clone(), things: [i] });
  }
  return all.map((g) => ({ pos: g.sum.divideScalar(g.things.length), up: new Vector3(0, 1, 0), things: g.things }));
}

/** What throws cats into the air: the three places with most of it. */
function springs(track: TrackData): Place[] {
  const { position: P, surf } = track.collision, tops: Vector3[] = [], size: number[] = [];
  for (let i = 0; i < surf.length; i++) {
    if (track.surfaces[surf[i]].type !== 'bounce') continue; const o = i * 9; a.set(P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]).cross(b.set(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2])); const area = a.length(); if (a.y < area * 0.5 || area < 0.5) continue;
    size.push(area); tops.push(new Vector3((P[o] + P[o + 3] + P[o + 6]) / 3, (P[o + 1] + P[o + 4] + P[o + 7]) / 3, (P[o + 2] + P[o + 5] + P[o + 8]) / 3));
  }
  const weigh = (g: { things: readonly number[] }): number => g.things.reduce((n, i) => n + size[i], 0);
  return heaps(tops.map((_, i) => i), (i) => a.copy(tops[i]), TOGETHER * 1.5).sort((x, y) => weigh(y) - weigh(x)).slice(0, 3).map(({ pos, up }) => ({ pos, up }));
}

/** The first place on the lap where whoever leaves the road gets wet. */
function shore(track: TrackData, world: World): Place[] {
  const S = track.routes[0].samples; let best: Place | null = null, least = Infinity;
  for (let j = 0; j < S.length && least > j * 0.01; j += 2) { // later on the lap it cannot get any better than that
    const s = S[j]; if (s.flags & (RF.WALL_L | RF.WALL_R | RF.CLIMB)) continue;
    for (const side of [-1, 1]) for (const out of [2, 4, 7]) {
      b.crossVectors(s.tan, s.up).multiplyScalar(side); a.copy(s.pos).addScaledVector(b, s.halfWidth + out).addScaledVector(s.up, 2.5); if (world.blocked(eye.copy(s.pos).addScaledVector(s.up, 2.5), a, h)) break; // something in between: not that way
      if (!world.ray(a, DOWN, 26, h) || h.surf.type !== 'water') continue; const cost = out + (h.t - 2.5) * 0.5 + j * 0.01; if (cost < least) { least = cost; best = { pos: h.p.clone(), up: new Vector3(0, 1, 0) }; } break;
    }
  }
  return best ? [best] : [];
}
const eye = new Vector3();
