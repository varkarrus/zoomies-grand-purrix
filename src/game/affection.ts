// Two cats do something of their own while they wait to be chosen (stage.ts). Sashimi is offered a treat, runs away from it, and has to be chased until she
// takes it. Ceviche lies down beside you and holds your hand to her belly. Both go round and round, slowly, for as long as somebody looks.
import * as THREE from 'three';
import { BONE } from '../cats/rig.ts';
import type { CatVisual } from '../cats/visual.ts';
import { clamp01, damp, lerp, smooth } from '../core/math.ts';
import type { CatAnimInput } from '../core/types.ts';
import type { FxSystem } from '../gfx/fx.ts';
import { SEAT, type Offered } from './studio.ts';

const AWAY = -400, FLAT = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
const between = (t: number, from: number, to: number): number => smooth(clamp01((t - from) / (to - from)));

/** Sashimi's lap round the window seat: when she is where, counted in half widths of the picture. Off to the left, all the way through to the right, home. */
const LAP: [t: number, x: number][] = [[2.5, 0], [3.5, -1], [4.9, -1], [6.7, 1], [8.0, 1], [9.4, 0]];
function lap(t: number): number {
  if (t <= LAP[0][0] || t >= LAP[5][0]) return 0; let i = 0; while (t > LAP[i + 1][0]) i++;
  const [t0, x0] = LAP[i], [t1, x1] = LAP[i + 1], k = (t - t0) / (t1 - t0); return lerp(x0, x1, i === 0 ? k ** 1.7 : i === 4 ? 1 - (1 - k) ** 1.7 : k);
}

/** What the cat on the window seat does with itself this frame. */
export interface Turn { /** How far from its place. */ x: number; /** Which way it faces, or null: the way it likes. */ yaw: number | null; /** What it looks at, or null: us. */ look: THREE.Vector3 | null }

export class Affection {
  readonly things: Offered = { treat: { p: new THREE.Vector3(0, AWAY, 0), q: new THREE.Quaternion() }, hand: { p: new THREE.Vector3(0, AWAY, 0), q: new THREE.Quaternion() } };
  private turn: Turn = { x: 0, yaw: null, look: null }; private t = -1; private look = new THREE.Vector3();

  clear(): void { this.things.treat.p.y = this.things.hand.p.y = AWAY; this.t = -1; this.turn.x = 0; }

  /** `since` = how long this cat has been sitting here, `x` its place, `half` half the width of the picture in units. Only for a cat that sits there alone. */
  step(id: string, since: number, picked: boolean, x: number, half: number, visual: CatVisual, anim: CatAnimInput, fx: FxSystem, dt: number): Turn {
    const { turn, things: { treat, hand } } = this, was = this.t, mine = !picked && (id === 'sashimi' || id === 'ceviche'); turn.yaw = turn.look = null; treat.p.y = hand.p.y = AWAY;
    if (!mine) { this.t = -1; turn.x -= turn.x * damp(9, dt); return turn; } // chosen: that was that
    const first = id === 'sashimi' ? 3 : 3.6, loop = id === 'sashimi' ? 19 : 21, t = this.t = since < first ? -1 : (since - first) % loop, at = (s: number): boolean => was < s && t >= s && was >= 0;
    if (t < 0) return turn;
    if (id === 'sashimi') {
      const far = (k: number): number => k * (k < 0 ? half + x + 3 : half - x + 3), old = turn.x; turn.x = far(lap(t)); const v = (turn.x - old) / Math.max(1e-4, dt), run = Math.abs(v) > 0.6 || (t > 3 && t < 9.2);
      anim.speed = Math.min(26, Math.abs(v)); anim.speed01 = anim.speed / 26; anim.pose = run ? undefined : t > 1.75 && t < 2.6 ? 'wiggle' : t > 9.4 && t < 12.6 ? 'sit' : t > 12.6 && t < 16.8 ? 'groom' : 'idle'; anim.mood = t > 11.7 && t < 16.8 ? 'smug' : 'neutral';
      if (run) turn.yaw = (t > 4.2 && t < 7.4 ? 1 : -1) * Math.PI / 2;
      if (t < 11.75) { // the treat: held out, dragged along behind, and in the end it is allowed to come closer
        const late = far(lap(t - 0.4)), side = t > 4.2 && t < 7.4 ? -1.5 : 1.55, near = between(t, 10.6, 11.6), come = 1 - between(t, 0.1, 1.5); visual.bones[BONE.head].getWorldPosition(b);
        treat.p.set(x + late + side + 7 * come, SEAT + 1.05 + 3 * come + 0.07 * Math.sin(t * 3.4) + 0.18 * Math.abs(Math.sin(t * 9)) * (run ? 1 : 0), 0.75); if (near > 0) treat.p.lerp(b.add(a.set(0.34, -0.12, 0.3)), near);
        treat.q.setFromEuler(FLAT.set(0, 0.25 * Math.sin(t * 2), 0.12 * Math.sin(t * 5.1))); if (!run) turn.look = this.look.copy(treat.p);
      }
      if (at(11.75)) { fx.burst('dust', b, { scale: 0.35 }); fx.burst('hearts', a.copy(b).setY(b.y + 0.5), { scale: 0.45 }); }
      return turn;
    }
    turn.x = 0; const lying = t < 12.4; anim.pose = lying ? 'cuddle' : 'idle'; anim.mood = lying ? 'happy' : 'neutral'; if (lying) turn.yaw = -Math.PI / 2 + 0.18;
    const here = between(t, 0.9, 2.3) * (1 - between(t, 10.6, 11.9));
    if (here > 0.001 && lying) { const nap = 0.012 * Math.sin(t * 1.5); hand.p.set(x + 0.12 + 2.6 * (1 - here), SEAT + 0.36 + nap - 2.2 * (1 - here), 0.66 + 2.6 * (1 - here)); hand.q.setFromEuler(FLAT.set(0.5, 0.35, 0.12)); }
    if (at(3.4) || at(7.4)) fx.burst('hearts', a.set(x - 0.6, SEAT + 1.2, 0.6), { scale: 0.4 });
    return turn;
  }
}
