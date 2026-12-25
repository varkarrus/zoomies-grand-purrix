// Somebody has left a laser pointer on. How the red dot moves: it waits on the road, trembling, sees the cat come, and is off. In dashes, with
// short stops in between, from one side of the road to the other, on the whole a little slower than a cat flat out. It knows a trick or two when the
// paw is nearly on it, and it gets tired. Pure and deterministic: the same seed and the same race give the same chase, so replays show it again.
// What it looks like is dotview.ts' business.
import { Vector3 } from 'three';
import { approach, clamp, clamp01, damp, lerp, mod } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import { RF, type MotionContext, type RouteSample, type TrackData } from '../core/types.ts';
import type { Cat } from '../sim/cat.ts';
import type { Tracker } from '../sim/route.ts';
import { makeHit, type World } from '../sim/world.ts';

/** What the dot can see of a race. */
export interface Chase { readonly time: number; readonly ctx: MotionContext; readonly world: World; readonly cats: readonly Cat[]; readonly trackers: readonly Tracker[] }

const SPECIAL = RF.AIR | RF.WALL_L | RF.WALL_R | RF.CLIMB | RF.RAIL;
/** World units along the road: how close a cat may come before the dot runs, and how far ahead of a cat it turns up. */
const SEES = 40, AHEAD = [58, 88] as const;
const TIRES = 10; // seconds of being chased, after which it gets slower

const a = new Vector3(), right = new Vector3(), down = new Vector3(), hit = makeHit();

export class RedDot {
  /** Where the light falls, and which way that surface faces. */
  readonly pos = new Vector3(); readonly nrm = new Vector3(0, 1, 0);
  /** Where it was a step ago: pictures are taken between steps. */
  readonly was = new Vector3();
  /** 0..1: it goes out over a gap, and when it moves somewhere else altogether. */
  light = 0;
  /** 0..1: how much it trembles. */
  shiver = 1;
  /** Seconds it has had a cat behind it. */
  chased = 0;
  caught = false;

  private readonly S: readonly RouteSample[]; private readonly gap: number; private readonly L: number; private readonly me: number; private readonly rng: Rng;
  /** Road without anything to leap over, climb or balance on, for a few cats before and behind: only there does it stop, or play tricks. */
  private readonly calm: Uint8Array;
  /** Which way to look for a wall while the road goes straight up. */
  private readonly ahead: Vector3[] = [];
  private s = 0; private x = 0; private v = 0; private lane = 0;
  private mode: 'out' | 'wait' | 'dash' | 'stop' = 'out'; private t = 0; private pace = 0; private alone = 0; private tricks = 3; private trickT = 0; private flying = false;

  constructor(track: Pick<TrackData, 'routes'>, seed: number, me = 0) {
    const r = track.routes[0], n = r.samples.length; this.S = r.samples; this.gap = r.spacing; this.L = r.length; this.me = me; this.rng = new Rng(seed * 101 + 7); this.calm = new Uint8Array(n);
    const quiet = r.samples.map((q) => !(q.flags & SPECIAL) && q.halfWidth >= 3.4), back = Math.round(12 / r.spacing), front = Math.round(21 / r.spacing);
    let flat = r.samples[0].tan;
    r.samples.forEach((q, i) => { let ok = 1; for (let k = -back; k <= front && ok; k++) if (!quiet[mod(i + k, n)]) ok = 0; this.calm[i] = ok; if (!(q.flags & RF.CLIMB)) flat = q.tan; this.ahead.push(flat); });
  }

  /** After each step of the race. True in the moment the paw comes down on it. */
  step(race: Chase, dt: number): boolean {
    this.was.copy(this.pos); if (this.caught) { this.light = Math.max(0, this.light - dt * 9); return false; }
    const cat = race.cats[this.me], tr = race.trackers[this.me], top = cat.par.top; let lead = mod(this.s - tr.s + this.L / 2, this.L) - this.L / 2;
    if (this.mode === 'out') { this.light = Math.max(0, this.light - dt * 6); this.t -= dt; if (this.t > 0 || !this.appear(race, tr.s)) return false; lead = mod(this.s - tr.s + this.L / 2, this.L) - this.L / 2; }

    // Left behind, or passed by on some shelf high above: it turns up ahead again.
    this.alone = lead < -13 || lead > 150 ? this.alone + dt : 0; if (this.alone > 1.2) { this.alone = 0; this.mode = 'out'; this.t = 0.5; return false; }
    const i = this.at(this.s), calm = this.calm[i] === 1, seen = lead < SEES && lead > -13 && cat.state !== 'respawn' && (cat.speed > 6 || lead < 10), hunted = seen || (lead > 0 && lead < SEES + 16 && cat.speed > 6);
    if (hunted) this.chased += dt; this.trickT -= dt; this.t -= dt;
    // Fresh, it also keeps ahead of a cat on a boost pad. Later it cannot be bothered.
    const tired = clamp01((this.chased - TIRES) / 14), mean = lerp(0.93, 0.7, tired) * lerp(clamp(cat.speed, top, top * 1.3), top, tired);
    if (this.mode === 'wait') { if (seen) this.dash(race, mean); }
    else if (!calm) { if (this.mode === 'stop' || this.t < 0.1) { this.mode = 'dash'; this.t = 0.1; this.pace = mean * 1.1; } this.lane = 0; } // no place to dawdle
    else if (this.mode === 'dash' && this.t <= 0) { if (hunted) { this.mode = 'stop'; this.t = this.rest; } else this.mode = 'wait'; }
    else if (this.mode === 'stop' && this.t <= 0) { if (hunted) this.dash(race, mean); else this.mode = 'wait'; }
    if (calm && this.trickT <= 0 && lead < 5.5 && cat.speed > 10) {
      const side = a.copy(this.pos).sub(cat.pos).dot(right.crossVectors(cat.h, cat.up));
      if (lead < -1.5) { this.mode = 'dash'; this.t = this.trickT = 0.9; this.pace = cat.speed + (this.tricks > 0 ? 17 : 11); this.lane = this.free(race, side < 0 ? -1 : 1, 0.7); this.tricks--; } // run past: overtakes on the other side
      else if (lead > 0 && Math.abs(side) < 2.4 && this.tricks > 0) { this.tricks--; this.trickT = 2.4; this.mode = 'dash'; this.t = 0.75; this.pace = Math.max(cat.speed, top) * 1.12; this.lane = this.free(race, this.x > 0 ? -1 : 1, 0.65); } // nearly
    }

    // slide
    const go = this.mode === 'dash' ? this.pace : 0; this.v = approach(this.v, go, (go > this.v ? 170 : 130) * dt); this.s = mod(this.s + this.v * dt, this.L);
    this.x += clamp((this.lane - this.x) * damp(7, dt), -13 * dt, 13 * dt); this.shiver += ((this.v < 3 ? 1 : 0.25) - this.shiver) * damp(10, dt);
    const lit = this.shine(race); this.light += ((lit ? 1 : 0) - this.light) * damp(lit ? 12 : 20, dt);

    // the paw
    const landed = this.flying && cat.state === 'ground'; this.flying = cat.state === 'air'; if (this.light < 0.4 || cat.state === 'respawn' || cat.state === 'air') return false;
    a.copy(this.pos).sub(cat.pos); const h = a.dot(cat.up), f = a.dot(cat.h), side = Math.sqrt(Math.max(0, a.lengthSq() - h * h - f * f)); if (Math.abs(h) > 1.7) return false;
    if (landed ? Math.hypot(f, side) < 2.6 : cat.speed > 8 && f > -0.9 && f < 1.8 && side < 1.45) { this.caught = true; this.v = 0; return true; }
    return false;
  }
  private rest = 0.3;

  private at(s: number): number { return Math.round(mod(s, this.L) / this.gap) % this.S.length; }

  /** Off it goes: a dash and the stop after it, which together come to `mean` units per second. */
  private dash(race: Chase, mean: number): void {
    const run = this.rng.range(0.65, 1.35); this.rest = this.rng.range(0.2, 0.36); this.mode = 'dash'; this.t = run; this.pace = (mean * (run + this.rest)) / run;
    const w = Math.max(0.5, this.S[this.at(this.s + mean * 0.5)].halfWidth - 1.8); this.lane = this.free(race, this.x > w * 0.25 ? -1 : this.x < -w * 0.25 ? 1 : this.rng.chance(0.5) ? 1 : -1, this.rng.range(0.15, 0.95));
  }

  /** A lane on that side (or, if things stand in the way there, on the other) where the light would lie on flat road for a while. */
  private free(race: Chase, side: number, much: number): number {
    for (let k = 0; k < 6; k++) {
      const x = side * (k % 2 ? -1 : 1) * much * (1 - 0.13 * k); let ok = true; const w = Math.max(0.5, this.S[this.at(this.s + 14)].halfWidth - 1.8);
      for (let ds = 3; ds < 26 && ok; ds += 4.5) ok = this.flat(race, this.s + ds, x * w); if (ok) return x * w;
    }
    return 0;
  }
  private flat(race: Chase, s: number, x: number): boolean {
    const q = this.S[this.at(s)]; right.crossVectors(q.tan, q.up); a.copy(q.pos).addScaledVector(right, x).addScaledVector(q.up, 2);
    return race.world.ray(a, down.copy(q.up).negate(), 3, hit) && !hit.back && hit.n.dot(q.up) > 0.8 && Math.abs(hit.t - 2) < 0.75;
  }

  /** Turns up on a calm bit of road ahead. */
  private appear(race: Chase, from: number): boolean {
    this.t = 0.3; const at = from + this.rng.range(AHEAD[0], AHEAD[1]);
    for (let d = 0; d < 120; d += 3) {
      const s = mod(at + d, this.L), i = this.at(s); if (!this.calm[i] || race.world.floorAt(this.S[i].pos, race.time, race.ctx) !== 1) continue;
      this.s = s; this.x = this.lane = this.rng.range(-0.5, 0.5) * (this.S[i].halfWidth - 2); if (!this.flat(race, s, this.x)) continue;
      this.v = 0; this.mode = 'wait'; this.light = 0; this.tricks = Math.max(1, this.tricks); if (this.shine(race)) this.was.copy(this.pos); return true;
    }
    return false;
  }

  /** Finds the surface the light falls on. */
  private shine(race: Chase): boolean {
    const u = this.s / this.gap, i = Math.floor(u) % this.S.length, p = this.S[i], q = this.S[(i + 1) % this.S.length], f = p.flags; a.copy(p.pos).lerp(q.pos, u - Math.floor(u)); right.crossVectors(p.tan, p.up);
    let far = 7; if (f & (RF.WALL_L | RF.WALL_R)) { down.copy(right).multiplyScalar(f & RF.WALL_L ? -1 : 1); a.addScaledVector(p.up, 1).addScaledVector(down, -1); far = 5; } // up the wall it goes
    else if (f & RF.CLIMB) { down.copy(this.ahead[i]).addScaledVector(p.tan, -p.tan.dot(this.ahead[i])).normalize(); a.addScaledVector(down, -1.5); far = 5; }
    else { a.addScaledVector(right, this.x).addScaledVector(p.up, 2.2); down.copy(p.up).negate(); }
    if (!race.world.ray(a, down, far, hit) || hit.back) return false;
    this.pos.copy(hit.p); this.nrm.copy(hit.n); return true;
  }
}
