// Somebody has got off the road. If there is a way back from there (a ramp, an edge, a gap to leap, a carpet to claw up, a vent) and it costs about a second, that is part of racing. If not, there is
// nothing to do down there but wait, so the paw does not let anybody wait: it comes as soon as one has seen where one is.
// Whoever dropped is judged right after landing, or while he still slides down the wall he should have got up; whoever left the road on the level or upwards, once he has been beside it for a moment and does
// not get on. Whoever is let go is on his way, and a paw in the middle of that would only cost him time. But a way back that he does not find is none: he is looked at again and again, and if it has not
// become any shorter the second time, it comes after all. Whoever gets on, down there, is left in peace, and so is whoever is right beside the road on the level: he only has to steer. And whoever falls or glides towards nothing but water does not have to wait for the splash.
// How to tell: the cat's own paws are tried out in thought, step by step over the real floor, a few steps in every tick, and the nearest ones first. For whoever stands still, or is wedged in right
// at the road, there are `Tracker.lost` and `Stuck`.
import { Vector3 } from 'three';
import { RF } from '../core/types.ts';
import type { MotionContext, RouteSample, ZoneData } from '../core/types.ts';
import type { Cat } from './cat.ts';
import { BED, sunk, type Tracker } from './route.ts';
import { T } from './tuning.ts';
import { makeHit, type World } from './world.ts';
import { inZone } from './zones.ts';

/** How far below the road it is too deep for a hop; how long one stands there at least before the paw comes; how many seconds a way back to the same place may take, and the longest one that counts, however far ahead it leads. */
const DEEP = 3.2, STAND = 0.3, BACK = 1, PATIENCE = 4.5;
/** Seconds beside the road until somebody is judged who did not drop, and until somebody is who claws at a wall; how long until the next look at somebody who was let go; by how much his way back must have become shorter, unless it is as short as `HERE`; and for how long getting on, down there, is good enough. */
const LOOK = 0.6, CLAW = 2, AGAIN = 0.8, GAIN = 0.4, HERE = 0.3, ENOUGH = 8;
/** On the level of the road or up to `HIGH` above it, this near to its edge and with nothing in between, one simply steers back, also from a standstill and turned round: the paw only comes to whoever neither gets on nor any nearer in this many looks. Nearer than `ALONG` one may run along beside the road for as long as one likes. */
const NEAR = 16, HIGH = 12, ALONG = 9, TRIES = 3;
/** So far below the road nobody gets back up in the air. */
const FALL = 8;
/** Size of a step, how many of them outwards, how many cells are looked at in one tick. */
const STEP = 4.6, OUT = 26, ROW = 2 * OUT + 1, AT_ONCE = 28, SLOT = 0.05, SLOTS = Math.ceil(PATIENCE / SLOT) + 1, QUEUE = 4 * ROW * ROW, START = OUT * ROW + OUT;
const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] as const;
const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), DOWN = new Vector3(0, -1, 0), UP = new Vector3(0, 1, 0), hit = makeHit();

export class Overboard {
  /** Where the road was last under these paws, and how high up the cat was when it was let go. */
  private road = new Vector3(Infinity, 0, 0); private let = 0; private t = 0; private state: 'idle' | 'looking' | 'fine' | 'gone' = 'idle';
  /** Seconds beside the road, and since they last got on there by a dozen (from `far`); how long the way back was at the best look so far, and how many looks have found it no shorter; seconds of falling, far below the road. */
  private off = 0; private still = 0; private far = 0; private left = 0; private looks = 0; private drop = 0; /** How far from the edge of the road (see `NEAR`). */ private gap = Infinity;
  // the search: cells of a honeycomb round the spot, when one could be there at the earliest, and a queue in the order of time. A cell may stand in the queue more than once: the first time counts
  private from = new Vector3(); private cost = new Float32Array(ROW * ROW); private high = new Float32Array(ROW * ROW); private done = new Uint8Array(ROW * ROW); private slot = new Int16Array(SLOTS); private cell = new Int16Array(QUEUE); private next = new Int16Array(QUEUE); private queued = 0; private at = 0;
  /** Bits of road round here, and how long it may take to get there before the paw is quicker. */
  private roads: RouteSample[] = []; private worth: number[] = []; private ebbs: number[] = [];

  /** One tick of one cat. True: fetch it. `tries`: whoever does nothing may stand down there as long as he likes. `patient`: a beginner at school may be beside the road as long as he likes, only a drop counts. */
  step(cat: Cat, tr: Tracker, world: World, zones: readonly ZoneData[], ctx: MotionContext, dt: number, tries = true, patient = false): boolean {
    const p = cat.pos, q = tr.sample, st = cat.state, claws = st === 'climb', slides = cat.sliding; if (st === 'respawn' || st === 'launch' || st === 'ride') { this.rest(); this.off = 0; return false; }
    if (!cat.grounded && !claws) {
      if (this.off > 0 && tries) { this.off += dt; this.still += dt; } if (this.state !== 'looking' && this.state !== 'gone' && !(st === 'air' && this.doomed(cat, tr, world, zones, dt))) return false;
      this.t += dt; return this.decide(cat, tr, world, zones, ctx);
    }
    if (!slides) this.drop = 0; else if (this.state === 'idle' && this.doomed(cat, tr, world, zones, dt)) return false;
    const line = a.copy(p).sub(q.pos).dot(q.up), low = sunk(tr.data, line), h = line + low, below = this.road.y - p.y, home = claws ? below < DEEP + 2 && (q.flags & (RF.CLIMB | RF.WALL_L | RF.WALL_R)) !== 0 && p.distanceTo(q.pos) < q.halfWidth + 2.5 : Math.abs(h) < 2.2 && a.addScaledVector(q.up, -line).length() < q.halfWidth + 2 + (low > 0.5 ? BED : 0);
    if (home || st === 'rail' || cat.bent || cat.up.y < 0.9 || this.road.x === Infinity) { if (!claws) this.road.copy(p); this.rest(); this.off = 0; return false; }
    if (this.off === 0) { this.far = tr.dist; this.still = 0; this.gap = Infinity; } if (tries || this.off === 0) { this.off += dt; this.still += dt; }
    const gap = !claws && h > -2.2 && h < HIGH ? a.copy(p).sub(q.pos).addScaledVector(q.up, -line).length() - q.halfWidth : Infinity;
    if (tr.dist > this.far + 12 && (this.off < ENOUGH || gap < ALONG)) { this.far = tr.dist; this.still = this.t = this.looks = 0; this.left = Infinity; }
    const deep = cat.mover < 0 && (!claws || slides) && below >= (claws ? DEEP + 2 : DEEP) && q.pos.y - low - p.y >= 1 /* not: running along on a ledge above a road that goes downhill */, over = deep || (tries && !patient && cat.mover < 0 && (this.state === 'idle' ? this.still : this.off) > (claws && !slides ? CLAW : LOOK));
    if (over && !deep && gap < NEAR && !world.blocked(b.copy(p).addScaledVector(q.up, 1.2), c.copy(q.pos).addScaledVector(q.up, Math.max(0, h) + 1.2 - low), hit)) {
      if (this.gap === Infinity || this.state !== 'idle') { this.rest(); this.gap = gap; this.looks = 0; } else if ((this.t += dt) >= AGAIN) { this.t = 0; if (gap < this.gap - 1) { this.gap = gap; this.looks = 0; } else if (++this.looks >= TRIES) return this.fetch(p, tr, world); }
      return false;
    }
    this.gap = Infinity; if (this.state === 'fine' && this.let - p.y < DEEP) { if (!over || !tries || (this.t += dt) < AGAIN || !this.begin(cat, tr, world)) return false; this.t = STAND; }
    else if (!over) { this.rest(); return false; }
    else if (this.state === 'fine' || this.state === 'idle') { if (!this.begin(cat, tr, world)) return false; this.t = deep ? 0 : STAND; this.looks = 0; this.left = Infinity; this.far = tr.dist; }
    else this.t += dt;
    return this.decide(cat, tr, world, zones, ctx);
  }
  private rest(): void { this.state = 'idle'; this.t = 0; }
  private decide(cat: Cat, tr: Tracker, world: World, zones: readonly ZoneData[], ctx: MotionContext): boolean {
    const back = this.state === 'looking' ? this.look(cat, world, zones, ctx) : undefined; if (back === false) this.state = 'gone';
    if (back) { this.state = 'fine'; this.let = this.from.y; this.t = 0; const need = Math.max(HERE, this.at * SLOT); if (need < this.left - GAIN) { this.left = need; this.looks = 0; } else if (++this.looks > (Math.abs(cat.spd) > cat.par.top * 0.5 ? 2 : 1) /* at full speed he is surely off to somewhere */) return this.fetch(cat.pos, tr, world); }
    return this.state === 'gone' && this.t >= STAND && this.fetch(cat.pos, tr, world);
  }
  /** The last thing to ask: is he on, or right beside, another way that passes here? The tracker sticks to the one he comes from for a while. */
  private fetch(p: Vector3, tr: Tracker, world: World): boolean {
    this.rest(); this.gap = Infinity; tr.aim();
    for (let k = 0; k < tr.routes.length; k++) { if (k === tr.route) continue; for (const [i, o] of tr.routes[k].samples.entries()) { const far = o.halfWidth + ALONG; if (o.pos.distanceToSquared(p) > far * far + 5) continue; const h = a.copy(p).sub(o.pos).dot(o.up), low = sunk(tr.routes[k], h); if (Math.abs(h + low) > 2.2 || a.addScaledVector(o.up, -h).length() > far || o.flags & RF.AIR || tr.worth(k, i, 0) < -40 || world.blocked(b.copy(p).addScaledVector(o.up, 1.2), c.copy(o.pos).addScaledVector(o.up, 1.2 - low), hit)) continue; this.off = 0; return false; } }
    return true;
  }

  /** Somebody falls and falls, or glides (from a roof down to the water, that takes six seconds), and there is nothing under him or round him that would help. */
  private doomed(cat: Cat, tr: Tracker, world: World, zones: readonly ZoneData[], dt: number): boolean {
    const p = cat.pos, q = tr.sample; if (cat.up.y < 0.9 || (cat.vel.y > 0 && !cat.sliding) || this.road.x === Infinity || this.road.y - p.y < FALL || q.pos.y - p.y < FALL) { this.drop = 0; return false; }
    const was = this.drop; this.drop += dt; if (this.drop < 0.25 || Math.floor(this.drop / 0.25) === Math.floor(was / 0.25)) return false;
    const floor = world.ray(a.copy(p).addScaledVector(UP, 1), DOWN, 90, hit), s = hit.surf.type, dry = floor && s !== 'water' && s !== 'kill'; if (dry && (cat.sliding || hit.mover >= 0 || s === 'bounce' || p.y - hit.p.y < FALL)) return false; const under = floor ? hit.p.y : p.y - 90, reach = cat.par.top * 1.6;
    for (const z of zones) if (z.kind === 'cannon' || z.kind === 'portal' || z.kind === 'wind') for (let y = p.y; y > under; y -= 4) if (inZone(z, a.set(p.x, y, p.z))) return false;
    for (const r of tr.routes) for (let i = 0; i < r.samples.length; i += 3) { const o = r.samples[i], x = o.pos.x - p.x, z = o.pos.z - p.z, far = Math.hypot(x, z) - o.halfWidth; if (o.pos.y > p.y + 1 || o.pos.y < under - 1) continue; if (far < reach || (!(o.flags & RF.AIR) && x * cat.h.x + z * cat.h.z > far / 2 && far < cat.par.top * ((p.y - o.pos.y) / T.glideFall + (dry ? 1 : 0)))) return false; } // a road to land on, or to glide to (over a floor, the last bit on foot)
    if (!dry && !cat.sliding) for (let t = 0.7; t < 2.5; t += 0.7) if (world.ray(a.copy(p).addScaledVector(cat.vel, t).setY(p.y + 1 - T.glideFall * t), DOWN, 90, hit) && hit.surf.type !== 'water' && hit.surf.type !== 'kill') return false; // only the edge of the water, or one unlucky spot
    for (let k = 0; k < 8; k++) { d.set(Math.sin(k * Math.PI / 4), 0, Math.cos(k * Math.PI / 4)); if (!world.ray(a.copy(p).addScaledVector(UP, 0.9), d, 16, hit)) continue; if (hit.surf.type === 'scratch' || hit.mover >= 0 || !world.ray(a.addScaledVector(UP, 10), d, 17, hit)) return false; } // a mat to claw up, or an edge within reach
    if (!dry) this.state = 'gone'; else if (this.begin(cat, tr, world, true)) { this.looks = 0; this.left = Infinity; this.far = tr.dist; } this.t = 0; return true; // a floor: is there a way back from that?
  }
  /** Whoever slides down a wall he should have got up, or falls: what counts is the floor at its foot, and one need not get there first. */
  private begin(cat: Cat, tr: Tracker, world: World, falls = cat.sliding): boolean {
    let from = cat.pos; if (falls) { if (!world.ray(a.copy(from).addScaledVector(UP, 1), DOWN, 60, hit) || hit.surf.type === 'water' || hit.surf.type === 'kill' || hit.mover >= 0) return false; from = hit.p; } this.state = 'looking'; tr.aim(); this.from.copy(from); this.cost.fill(Infinity); this.done.fill(0); this.slot.fill(-1); this.at = this.queued = 0; this.roads.length = this.worth.length = this.ebbs.length = 0; const far = OUT * STEP;
    for (let k = 0; k < tr.routes.length; k++) { const r = tr.routes[k], n = Math.max(1, Math.round(4 / r.spacing)); for (let i = 0; i < r.samples.length; i += n) { const q = r.samples[i]; const ran = q.pos.distanceTo(from); if (ran > far) continue; const w = Math.min(PATIENCE, BACK + tr.worth(k, i, ran) / cat.par.top); if (w > 0) { this.roads.push(q); this.worth.push(w); this.ebbs.push(r.ebb ?? 0); } } }
    this.high[START] = from.y; this.put(START, 0.2 * (1 - Math.min(1, Math.abs(cat.spd) / cat.par.top))); return true;
  }
  private put(i: number, t: number): void { if (t >= PATIENCE || t >= this.cost[i] || this.queued >= QUEUE) return; this.cost[i] = t; const s = Math.floor(t / SLOT), e = this.queued++; this.cell[e] = i; this.next[e] = this.slot[s]; this.slot[s] = e; }

  /** Goes on with the search. True: a way back, false: none, undefined: not finished. */
  private look(cat: Cat, world: World, zones: readonly ZoneData[], ctx: MotionContext): boolean | undefined {
    const v = cat.par.top * 0.9;
    for (let n = 0; n < AT_ONCE; n++) {
      while (this.at < SLOTS && this.slot[this.at] < 0) this.at++; if (this.at >= SLOTS) return false;
      const e = this.slot[this.at], i = this.cell[e]; this.slot[this.at] = this.next[e]; if (this.done[i]) { n--; continue; } this.done[i] = 1; const x = (i % ROW) - OUT, z = Math.floor(i / ROW) - OUT, y = this.high[i], t = this.cost[i];
      c.set(this.from.x + (x + z / 2) * STEP, y, this.from.z + z * 0.866 * STEP); const near = this.home(c, t, v, world); if (near === true) return true; if (near === undefined) { n -= 0.8; continue; }
      for (const o of zones) if ((o.kind === 'cannon' || o.kind === 'portal' || (o.kind === 'wind' && o.dir![1] > 0)) && (inZone(o, a.set(c.x, y + 0.2, c.z)) || inZone(o, a.set(c.x, y + 2.6, c.z))) && (!o.when || o.when(cat.clock, ctx))) return true;
      for (const [dx, dz] of DIRS) {
        const X = x + dx, Z = z + dz; if (Math.abs(X) > OUT || Math.abs(Z) > OUT) continue; const j = (Z + OUT) * ROW + X + OUT; if (this.done[j]) continue;
        d.set((dx + dz / 2) * STEP, 0, dz * 0.866 * STEP).divideScalar(STEP); let k = t + STEP / v; if (i === START && cat.spd > 8) k += Math.max(0, Math.acos(Math.max(-1, Math.min(1, d.dot(cat.h)))) - 0.5) / 2.6;
        if (k >= this.cost[j]) continue; b.copy(c); b.y += 1.2; const wall = world.ray(b, d, STEP, hit) && !hit.surf.oneWay && Math.abs(hit.n.y) < 0.6, kind = hit.surf.type, slope = !wall && hit.t < STEP;
        b.addScaledVector(d, STEP); const top = y + (wall ? (kind === 'scratch' ? 34 : kind === 'slick' ? 6.4 : 10.6) : slope ? 5.6 : 2.6); b.y = top;
        if (!world.ray(b, DOWN, top - y + (wall ? 0 : 60), hit) || hit.n.y < 0.5 || (wall && hit.back) /* inside something solid */) continue; const s = hit.surf.type; if (s === 'water' || s === 'kill') continue; if (s === 'bounce') return true;
        const Y = hit.p.y, up = Y - y; k += (STEP / v) * (1 / T.surf[s] - 1);
        if (wall && up > 2.4) { b.set(c.x, Y + 1.2, c.z); if (world.ray(b, d, STEP, hit) || (b.y = y + 1, world.ray(b, UP, Y - y, hit) && !hit.surf.oneWay)) continue; k += kind === 'scratch' ? 0.5 /* a carpet has to be noticed first */ + up / T.climbScratch : 0.4 + Math.max(0, up - 5.5) / 10; } else if (up < -1) k += Math.sqrt(-up / 28) * 0.5;
        if (k < this.cost[j]) { this.high[j] = Y; this.put(j, k); }
      }
    }
    return undefined;
  }

  /** Is this spot on a road, or one leap away from it (true), or too late for every road there is (undefined)? */
  private home(p: Vector3, t: number, v: number, world: World): boolean | undefined {
    let best = 0, to: RouteSample | null = null, hope = false, y = 0; // how high that road lies just now
    for (let n = 0; n < this.roads.length; n++) { const q = this.roads[n], left = this.worth[n] - t - Math.max(0, Math.hypot(q.pos.x - p.x, q.pos.z - p.z) - q.halfWidth) / v; if (left <= 0) continue; hope = true; const Y = q.pos.y - Math.min(this.ebbs[n], Math.max(0, q.pos.y - p.y)), h = Y - p.y;
      if (h < 2.5 && h > -12 && q.tan.y < -0.3 && q.flags & RF.AIR && (this.worth[n] - t - left) * v < 26 && !world.blocked(a.copy(p).addScaledVector(UP, 2.5), b.copy(q.pos).addScaledVector(UP, 1.6), hit)) return true; // the road itself plunges here: whoever leaps in after it lands with the others
      if (h > 5.6 || h < -12 || left <= best || (this.worth[n] - t - left) * v > 16) continue; if (h <= 1 || left > 0.4) { best = left; to = q; y = Y; } }
    if (!to) return hope ? false : undefined; const h = y - p.y; if (Math.abs(h) < 1.5 && Math.hypot(to.pos.x - p.x, to.pos.z - p.z) < to.halfWidth + 1) return true;
    a.copy(p); a.y += Math.max(0, h) + 1.6; b.copy(to.pos).setY(y + 1.6); if (world.blocked(a, b, hit)) return false; if (h > 1) { a.copy(p); a.y += 0.6; if (world.ray(a, UP, h + 1, hit) && !hit.surf.oneWay) return false; }
    if (to.flags & RF.RAIL) return true; b.copy(to.pos).setY(y + 1.6); return world.ray(b, DOWN, 4, hit) && hit.surf.type !== 'water' && hit.surf.type !== 'kill'; // a floor, not the middle of a flight
  }
}
