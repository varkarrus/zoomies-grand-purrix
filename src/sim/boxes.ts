// Musical boxes. Every so often a cardboard box comes down on whoever is last. It is a lovely box. They are out.
import { Vector3 } from 'three';
import type { BoxRules } from '../core/types.ts';
import { damp } from '../core/math.ts';
import type { Mover } from './world.ts';
import { RF } from '../core/types.ts';
import type { RaceSim } from './race.ts';
import { makeHit } from './world.ts';

/** Seven boxes: about two and a half minutes for eight cats. */
export const MUSICAL: BoxRules = { first: 32, every: 18 };
/** More laps than anybody will need. */
export const ENDLESS = 99;

const right = new Vector3(), up = new Vector3(), fwd = new Vector3(), from = new Vector3(), h = makeHit();

/** Where a box stands. If that is on something that moves, `at` is measured from there. */
interface Spot { at: Vector3; on: Mover | null }

export class MusicalBoxes {
  /** Race time at which the next box lands. */
  at: number;
  /** Cats without a box. */
  left: number;
  /** Whom the box hangs over right now: always the last of those. */
  over: number;
  private race: RaceSim; private rules: BoxRules; private wait = 0; private spots: (Spot | null)[];

  constructor(race: RaceSim, rules: BoxRules) { this.race = race; this.rules = rules; this.at = rules.first; this.left = race.cats.length; this.over = race.order[this.left - 1]; this.spots = race.cats.map(() => null); }

  step(dt: number): void {
    const R = this.race; for (let i = 0; i < this.spots.length; i++) { const s = this.spots[i]; if (!s) continue; from.copy(s.at); if (s.on) from.applyQuaternion(s.on.quat).add(s.on.pos); R.cats[i].pos.lerp(from, damp(s.on ? 30 : 6, dt)); }
    if (this.left < 2) return; this.over = R.order[this.left - 1]; if (R.time < this.at) return;
    // a box needs a cat with its paws on the ground, but it does not wait for ever
    const cat = R.cats[this.over]; if (cat.state !== 'ground' && (this.wait += dt) < 3) return;
    this.wait = 0; this.at = R.time + this.rules.every; this.drop(this.over);
  }

  private drop(i: number): void {
    const R = this.race, cat = R.cats[i], tr = R.trackers[i], q = tr.sample, spot = new Vector3().copy(cat.pos); let on: Mover | null = null;
    if (cat.state === 'ground' && !(q.flags & (RF.AIR | RF.WALL_L | RF.WALL_R | RF.CLIMB | RF.RAIL))) { // to the edge of the road, where the others will pass it
      up.copy(q.up); right.crossVectors(q.tan, up).normalize(); const side = tr.side < 0 ? -1 : 1; from.copy(q.pos).addScaledVector(right, side * Math.max(0, q.halfWidth - 1.3)).addScaledVector(up, 2.5); cat.h.copy(q.tan).negate().addScaledVector(right, -0.8 * side); cat.h.addScaledVector(cat.up, -cat.h.dot(cat.up)).normalize(); // to see who is coming
      if (R.world.ray(from, right.copy(up).negate(), 5, h) && h.p.distanceTo(cat.pos) < 14) spot.copy(h.p); else { from.copy(cat.pos).addScaledVector(cat.up, 1); R.world.ray(from, right.copy(cat.up).negate(), 3, h); }
      if (h.mover >= 0) on = R.world.movers[h.mover];
    } else { tr.respawn(spot, fwd, up); cat.h.copy(fwd); cat.up.copy(up); cat.nrm.copy(up); cat.pos.copy(spot); }
    cat.retire(); R.items.drop(i); if (on) spot.sub(on.pos).applyQuaternion(on.quat.clone().invert()); this.spots[i] = { at: spot, on }; const place = this.left--; R.retire(i, place); R.emit({ t: 'out', cat: i, place, left: this.left });
    if (this.left === 2) R.lastTwo(); else if (this.left === 1) R.win(R.order[0]);
  }
}
