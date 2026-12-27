// The characters of a track (k.star in src/track/kit.ts): makes the cats, moves them, tells them what to do, and spends no more on each of them than
// anybody can see. Belongs to the TrackView, so they are there wherever a track is: split screen, repeats, the opening flight, photographs, tools/look.mjs.
import * as THREE from 'three';
import { lips, stage } from '../audio/karaoke.ts';
import type { CatAnimInput, CatStatus, MotionContext, StarData, TrackData } from '../core/types.ts';
import { clamp } from '../core/math.ts';
import type { RenderView } from '../gfx/renderer.ts';
import { starOf } from './stars.ts';
import { CatVisual } from './visual.ts';

/** Distances for a cat of the usual size: from here on it moves less often, and here it is too small to be drawn at all. */
const NEAR = 26, MIDDLE = 60, GONE = 380;
/** How far somebody in the audience looks for racers, and how far the ball around a cat reaches, hat and cape included. */
const SIGHT = 26, REACH = 3;

const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), BALL = new THREE.Sphere(), FRUSTA = [0, 1, 2, 3].map(() => new THREE.Frustum());

interface Player {
  data: StarData; visual: CatVisual; size: number; act: NonNullable<StarData['act']>; anim: CatAnimInput; status: CatStatus; veil: number;
  pos: THREE.Vector3; quat: THREE.Quaternion; ahead: THREE.Vector3; look: THREE.Vector3; held: number; done: boolean; there: boolean;
}

export class Cast {
  readonly players: Player[];
  private movers: readonly THREE.Object3D[]; private eyes: { readonly views: readonly RenderView[] }; private racers: readonly THREE.Vector3[] = []; private last = 0; private twos: number;

  constructor(track: TrackData, parent: THREE.Object3D, movers: readonly THREE.Object3D[], eyes: { readonly views: readonly RenderView[] }) {
    this.movers = movers; this.eyes = eyes; this.twos = track.style.onTwos ?? 0;
    this.players = (track.stars ?? []).map((data) => {
      const { def, scale, ghost = 0, lod, act } = starOf(data.who, data.name), visual = new CatVisual(def, { lod: data.lod ?? lod }), size = scale * data.scale; visual.root.name = data.name; visual.root.scale.setScalar(size); parent.add(visual.root);
      return {
        data, visual, size, act: data.act ?? act, veil: ghost, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), ahead: new THREE.Vector3(), look: new THREE.Vector3(0, 1, 4), held: track.style.cel && this.twos ? 1 / this.twos : 0 /* the first drawing is there at once */, done: false, there: false,
        anim: { state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0, mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: data.mood ?? 'neutral', pose: 'idle', beat: 0, voice: { open: 0, wide: 0 } },
        status: { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 },
      };
    });
  }

  /** Whom they follow with their eyes: live vectors, read every frame. */
  watch(racers: readonly THREE.Vector3[]): void { this.racers = racers; }

  update(t: number, dt: number, ctx: MotionContext): void {
    if (!this.players.length) return; const { views } = this.eyes, n = Math.min(4, views.length), passed = t - this.last, jumped = passed < -1e-3 || passed > 0.6; this.last = t; // a repeat, or another moment altogether
    for (let i = 0; i < n; i++) FRUSTA[i].setFromProjectionMatrix(M.multiplyMatrices(views[i].camera.projectionMatrix, views[i].camera.matrixWorldInverse));
    const pulse = stage.pulse();
    for (const p of this.players) {
      const { data, visual: { root }, anim: a, size } = p, there = t >= (data.from ?? -Infinity) && (!data.when || data.when(t, ctx)), came = there && !root.visible; root.visible = there; if (there && (!p.there || passed < -1e-3)) p.visual.animator.act = ''; p.there = there; if (!there) continue; // an entrance: the act begins at its beginning
      V.copy(p.pos); W.copy(p.ahead); p.pos.fromArray(data.pos); p.quat.fromArray(data.quat); data.motion?.(t, p.pos, p.quat, ctx);
      if (data.mover !== undefined) { const on = this.movers[data.mover]; p.pos.applyMatrix4(on.matrix); p.quat.premultiply(on.quaternion); }
      root.position.copy(p.pos); root.quaternion.copy(p.quat); p.ahead.set(0, 0, 1).applyQuaternion(p.quat); if (jumped || came) p.visual.animator.cut();
      // as fast as it gets on, in lengths of its own body: large ones take long strides
      const smooth = passed > 1e-4 && !jumped && !came; V.sub(p.pos).negate(); a.speed = data.pace !== undefined ? data.pace / size : smooth ? V.dot(p.ahead) / (passed * size) : a.speed; a.speed01 = Math.abs(a.speed) / 30; a.steer = smooth ? clamp((W.x * p.ahead.z - W.z * p.ahead.x) / passed * 0.7, -1, 1) : 0;
      const ghost = data.ghost ?? p.veil; p.status.ghost = typeof ghost === 'number' ? ghost : ghost(t, ctx);

      let near = n ? Infinity : 0, seen = !n; BALL.set(V.copy(p.pos).addScaledVector(W.set(0, 1, 0).applyQuaternion(p.quat), 0.8 * size), REACH * size);
      for (let i = 0; i < n; i++) { near = Math.min(near, views[i].camera.position.distanceTo(p.pos)); seen ||= FRUSTA[i].intersectsSphere(BALL); } near /= size; if (near > GONE) { root.visible = false; continue; }
      p.held += dt; if (!seen && p.done) continue;
      const pose = (a.pose = typeof p.act === 'function' ? p.act(t, ctx) : p.act), actor = p.visual.animator.actor; if (pose === 'frozen' && p.done && p.visual.animator.act === 'frozen' && actor.t > 0.9 && !jumped) continue; // solid ice
      if (this.twos ? p.held < 1 / this.twos : p.done && !jumped && !came && p.held < (near < NEAR ? 0 : near < MIDDLE ? 1 / 31 : 1 / 16)) continue;
      a.beat = pulse ?? (t * (data.bpm ?? 120)) / 60; if (pose === 'sing' && !lips(a.voice!) && stage.beat() === null) { const x = a.beat * 2; a.voice!.open = 0.75 * Math.max(0, Math.sin(x * Math.PI)) * (Math.floor(x) % 8 < 7 ? 1 : 0); a.voice!.wide = Math.floor(x) % 3 ? 0.8 : 0; } // no song of theirs is on: tra la la
      this.regard(p); p.visual.update(p.held, a, p.status); p.held = 0; p.done = true;
    }
  }

  /** Turns to the nearest racer. */
  private regard(p: Player): void {
    let best = SIGHT * p.size; const a = p.anim; a.look = null; if (p.data.watch === false) return;
    for (const r of this.racers) { const d = r.distanceTo(p.pos); if (d < best) { best = d; W.copy(r); a.look = p.look; } }
    if (a.look) a.look.lerp(W.sub(p.pos).applyQuaternion(Q.copy(p.quat).invert()).divideScalar(p.size), 0.3);
  }

  dispose(): void { for (const p of this.players) p.visual.dispose(); }
}
