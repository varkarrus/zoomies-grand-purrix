// Somebody has crept behind a pillow and does not come out again. One of these watches each player. Whoever tries (runs, backs up, leaps) and still does not get
// out of a small pocket is fetched: soon if that is beside the road, with more patience on it, where one may be practising a leap. Sitting still is not being
// stuck, nor is running in circles, nor waiting for something that moves.
import { Vector3 } from 'three';
import { clamp01, damp } from '../core/math.ts';
import { RF, type CatInput, type RaceMode } from '../core/types.ts';
import type { Cat } from './cat.ts';
import { BED, sunk, type Tracker } from './route.ts';
import { makeHit, type World } from './world.ts';

/** How far away counts as out of it, and how high. Up a shaft and down again is not getting anywhere. */
interface Place { far: number; high: number }
const POCKET: Place = { far: 8, high: 9 }, YARD: Place = { far: 20, high: 70 };
/** Seconds of trying until somebody is fetched. Beside the road: from a pocket, from a yard. On the road: from a pocket, from a yard. */
type Patience = readonly [number, number, number, number];
const RACE: Patience = [2.6, 5, 5, 7], SCHOOL: Patience = [2.6, 5, 7, 7] /* beginners run at the same ledge again and again */, CHORES: Patience = [Infinity, 7, Infinity, 7]; // the humans are out: poking about in corners is the whole idea
const a = new Vector3(), hit = makeHit();

export class Stuck {
  private pocket = new Vector3(Infinity); private yard = new Vector3(Infinity); private last: Vector3 | null = null; private go = new Vector3(); private t = 0; private long = 0; private hop = 9; private beside = false; private wait: Patience;
  constructor(mode: RaceMode) { this.wait = mode === 'chores' ? CHORES : mode === 'school' ? SCHOOL : RACE; }

  /** One tick of one player. True: fetch that cat. */
  step(cat: Cat, inp: CatInput, tr: Tracker, world: World, dt: number): boolean {
    const p = cat.pos, st = cat.state, q = tr.sample; this.last ??= p.clone(); this.go.lerp(this.last.sub(p).divideScalar(-dt), damp(4, dt)); this.last.copy(p); this.hop = inp.jump ? 0 : this.hop + dt;
    const v = cat.bent ? this.go.length() : Math.hypot(this.go.x, this.go.z); // on average: whoever is wedged into a corner trembles
    const away = (from: Vector3, o: Place): boolean => !((from.x - p.x) ** 2 + (from.z - p.z) ** 2 < o.far ** 2 && Math.abs(from.y - p.y) < o.high) || st === 'ride' || st === 'launch';
    if (cat.grounded) { const h = a.copy(p).sub(q.pos).dot(q.up), low = sunk(tr.data, h); this.beside = !(q.flags & (RF.CLIMB | RF.WALL_L | RF.WALL_R)) && (tr.off ** 2 - low ** 2 > (q.halfWidth + 0.5 + (low > 0.5 ? BED : 0)) ** 2 || Math.abs(h + low) > 2.2); }
    const pushes = (inp.throttle >= 0.3 || inp.brake >= 0.3) && cat.drift === 0, waits = cat.mover >= 0 || (this.t > 0.6 && world.ray(a.copy(p).addScaledVector(cat.up, 0.9), cat.h, 2.2, hit) && hit.mover >= 0); // on a lift, or at a door
    if (away(this.pocket, POCKET)) { this.pocket.copy(p); this.t = 0; } else if (pushes || (this.beside && this.hop < 0.7)) { if (!waits && st !== 'stun' && st !== 'mantle') this.t += dt * clamp01((10 - v) / 6) * (pushes ? 1 : 0.5); } else this.t = Math.max(0, this.t - dt * 0.3);
    if (away(this.yard, YARD)) { this.yard.copy(p); this.long = 0; } else if (pushes) this.long += dt * (v < 10 ? 1 : this.beside ? 0.7 : 0.33); // letting go in between does not count as getting away; running about at full speed hardly counts as being stuck
    const [pocket, yard, pocketOn, yardOn] = this.wait; return this.t > (this.beside ? pocket : pocketOn) || this.long > (this.beside && !waits ? yard : yardOn);
  }
}
