// Trying things on. While its papers are being filled in, the cat on the window seat follows every change: paint at once, a new
// body in slices of a few milliseconds while the old one stays in the picture, and the two change places when the new one is
// ready to be drawn. It also turns so that one can see what one is doing, and makes no secret of what it thinks of that.
import * as THREE from 'three';
import { outfitFor } from '../cats/accessories.ts';
import { clearBodies, bodySteps } from '../cats/mesh.ts';
import { guests, ROSTER } from '../cats/roster.ts';
import type { Steps } from '../cats/sdf.ts';
import { Spring } from '../cats/springs.ts';
import { CatVisual, cutOf } from '../cats/visual.ts';
import { clamp01, damp, lerp, smooth } from '../core/math.ts';
import type { CatAnimInput, CatDef, CatStatus } from '../core/types.ts';
import { madeFor } from '../gfx/toon.ts';
import type { BurstKind, FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import type { Aim, Feel, Fit, Viewport } from '../ui/ui.ts';

type Spot = 'feet' | 'head' | 'chest';
/** How each part is shown: what the cat does, how far it turns away from the player (0 = face to face), what is in the middle and how much room there is around it, and how far it moves over for its tail. */
const AIMS: Record<Aim, { pose: CatAnimInput['pose']; turn: number; sway: number; spot: Spot; tall: number; wide: number; tilt: number; over?: number }> = {
  whole: { pose: 'idle', turn: 0.56, sway: 0.16, spot: 'feet', tall: 2.05, wide: 2.5, tilt: 9 },
  coat: { pose: 'idle', turn: 0.98, sway: 0.42, spot: 'feet', tall: 2, wide: 2.45, tilt: 10, over: 0.04 },
  side: { pose: 'idle', turn: 1.3, sway: 0.1, spot: 'feet', tall: 2, wide: 2.5, tilt: 6, over: 0.05 },
  face: { pose: 'sit', turn: 0.2, sway: 0.1, spot: 'head', tall: 1.36, wide: 1.6, tilt: 3 },
  chest: { pose: 'sit', turn: 0.34, sway: 0.16, spot: 'chest', tall: 1.75, wide: 1.8, tilt: 4 },
  belly: { pose: 'win', turn: 0.16, sway: 0.1, spot: 'feet', tall: 2.35, wide: 2.3, tilt: 4 },
  paws: { pose: 'wave', turn: 0.3, sway: 0.06, spot: 'feet', tall: 1.95, wide: 1.9, tilt: 7 },
  tail: { pose: 'idle', turn: 2.3, sway: 0.12, spot: 'feet', tall: 2.05, wide: 2.5, tilt: 9, over: 0.08 },
  loaf: { pose: 'loaf', turn: 0.5, sway: 0, spot: 'feet', tall: 1.75, wide: 2.2, tilt: 12 },
  pounce: { pose: 'wiggle', turn: 0.85, sway: 0, spot: 'feet', tall: 1.95, wide: 2.4, tilt: 8 },
  dance: { pose: 'win', turn: 0.12, sway: 0, spot: 'feet', tall: 2.4, wide: 2.3, tilt: 7 },
};
/** Where the light is good and nobody has left any yarn. */
const PLACE = 0.9;
/** What a cat can think of a change: for how long, where it looks meanwhile, how high it jumps, what flies about. */
const FEELS: Record<Feel, { mood: CatAnimInput['mood']; time: number; look: 'you' | 'away' | 'up' | 'papers'; hop: number; fx?: BurstKind }> = {
  pleased: { mood: 'happy', time: 1.5, look: 'you', hop: 1.5, fx: 'hearts' },
  offended: { mood: 'angry', time: 1.9, look: 'away', hop: 0, fx: 'anger' },
  bored: { mood: 'sleepy', time: 1.5, look: 'away', hop: 0 },
  smug: { mood: 'smug', time: 2, look: 'up', hop: 0 },
  startled: { mood: 'panic', time: 0.9, look: 'you', hop: 2.7, fx: 'exclaim' },
  sad: { mood: 'sad', time: 1.8, look: 'you', hop: 0 },
  reads: { mood: 'neutral', time: 2.2, look: 'papers', hop: 0 },
  says: { mood: 'neutral', time: 0.9, look: 'you', hop: 0, fx: 'notes' },
};
const NOTHING: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 }, FOV = 24, HALF = 2 * Math.tan((FOV * Math.PI) / 360), SPARE = 20;

function* sew(def: CatDef): Steps<CatVisual> { const body = yield* bodySteps(def.look, 0); yield; outfitFor(def.look, body, 0); yield; return madeFor({}, () => new CatVisual(def, { lod: 0 })); }
/** `quiet`: nobody has asked for it yet. */
interface Job { def: CatDef; hop: boolean; quiet: boolean; steps: Steps<CatVisual>; cat: CatVisual | null; ready: boolean; dropped: boolean }

/** Where the camera is and wants to be: the point it cares about (x, y), where in the window that goes (sx, sy), how much of the world the window is high, how far above the point it aims, how steeply it looks down. */
const X = 0, Y = 1, SX = 2, SY = 3, SPAN = 4, LIFT = 5, TILT = 6;

export class Fitting {
  private gfx: GfxRenderer; private fx: FxSystem; private room: THREE.Group; private seat: number; private camera: THREE.PerspectiveCamera;
  private cat: CatVisual | null; private job: Job | null = null; private soon: CatDef[] = []; private known = new Set<string>(); private gone = false;
  private aim: Aim = 'whole'; private at = 0; private feel: Feel | null = null; private felt = 9; private news = false; private lastFx = 9; private clock = 0; private hopIn = 9; private pop = new Spring(21, 0.32); private high = 0; private rise = 0; private yaw = 0;
  private x: number; private off = 0; private leap = 1; private eye = new Float64Array(7); private want = new Float64Array(7); private seen: boolean; private head = new THREE.Vector3(); private look = new THREE.Vector3();
  private anim: CatAnimInput = {
    state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0,
    mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'neutral', pose: 'idle',
  };

  /** `from` is the cat that sits there already, if any, with the camera on it. It stays until the first new one is dressed. */
  constructor(gfx: GfxRenderer, fx: FxSystem, camera: THREE.PerspectiveCamera, room: THREE.Group, seat: number, from: CatVisual | null) {
    this.gfx = gfx; this.fx = fx; this.camera = camera; this.room = room; this.seat = seat; this.cat = from; this.x = from ? from.root.position.x : PLACE; this.seen = !!from; if (!from) return; this.yaw = from.root.rotation.y;
    const E = this.eye, d = camera.position; E[TILT] = -camera.rotation.x; const dist = d.z / Math.cos(E[TILT]); E[X] = this.x; E[Y] = seat; E[SPAN] = dist * HALF; E[LIFT] = d.y - Math.sin(E[TILT]) * dist - seat; E[SX] = 0.5 - (d.x - this.x) / (E[SPAN] * camera.aspect);
    const off = camera.view?.offsetY ?? 0; camera.clearViewOffset(); camera.updateMatrixWorld(); E[SY] = 0.5 - B.set(this.x, seat, 0).project(camera).y * 0.5 - off;
  }

  /** What the papers say now. */
  order(f: Fit): void {
    if (this.x !== PLACE && this.leap === 1 && !f.hop) { this.off = this.x; this.leap = 0; } if (f.aim !== this.aim) { this.aim = f.aim; this.at = 0; } if (f.feel) { this.feel = f.feel; this.felt = 0; this.news = true; } if (f.soon) this.soon = f.soon.filter((d) => !this.known.has(cutOf(d.look)));
    const cut = cutOf(f.def.look), j = this.job, have = this.cat;
    if (have && !f.hop && cutOf(have.def.look) === cut) { if (have.def !== f.def) have.repaint(f.def); if (j && !j.quiet) this.drop(); return; }
    if (j && cutOf(j.def.look) === cut) { j.def = f.def; j.quiet = false; j.hop ||= !!f.hop; return; }
    this.drop(); this.start(f.def, !!f.hop, false);
  }
  private start(def: CatDef, hop: boolean, quiet: boolean): void { this.job = { def, hop, quiet, steps: sew(def), cat: null, ready: false, dropped: false }; }
  /** Something else is wanted now. A cat the graphics card is still busy with is thrown away later. */
  private drop(): void { const j = this.job; this.job = null; if (!j) return; if (j.quiet) this.soon.unshift(j.def); if (!j.cat) return; if (j.ready) j.cat.dispose(); else j.dropped = true; }

  /** A few milliseconds of sewing. With nothing to do it gets on with what may be wanted next. */
  private work(): void {
    if (!this.job) { while (this.soon.length && this.known.has(cutOf(this.soon[0].look))) this.soon.shift(); if (this.soon.length) this.start(this.soon.shift()!, false, true); }
    const j = this.job; if (!j) return;
    if (!j.cat) {
      const start = performance.now(), slice = j.quiet ? 4 : 9; let r; do r = j.steps.next(); while (!r.done && performance.now() - start < slice); if (!r.done) return;
      const cat = j.cat = r.value, done = (): void => { j.ready = true; if (j.dropped || this.gone) cat.dispose(); }; this.known.add(cutOf(j.def.look)); this.gfx.ready(cat.root, this.camera).then(done, done);
    } else if (j.ready) { this.job = null; if (j.quiet) j.cat.dispose(); else this.swap(j.cat, j); }
  }

  private swap(cat: CatVisual, j: Job): void {
    const old = this.cat; if (cat.def !== j.def) cat.repaint(j.def); this.cat = cat; this.room.add(cat.root);
    if (!old || j.hop) { this.hopIn = 0; this.yaw = this.facing(); this.x = PLACE; this.leap = 1; } else this.pop.hit(-3.4);
    if (old) { cat.root.position.copy(old.root.position); cat.root.rotation.y = this.yaw; old.dispose(); if (!j.hop) for (let i = 0; i < 30; i++) cat.update(1 / 24, this.anim, NOTHING); } // it carries on where the old one left off
    clearBodies([...ROSTER, ...guests(), cat.def, ...this.soon].map((c) => c.look), SPARE);
  }
  private facing(): number { const a = AIMS[this.aim]; return a.turn + a.sway * Math.sin(this.clock * 0.55); }

  update(dt: number, aspect: number, r: Viewport): void {
    this.clock += dt; this.felt += dt; this.lastFx += dt; this.hopIn += dt; this.at += dt; this.work(); const v = this.cat, a = AIMS[this.aim], cam = this.camera, l = v?.def.look, size = l?.size ?? 1, E = this.eye, W = this.want;
    if (this.leap < 1) { this.leap = Math.min(1, this.leap + dt / 0.42); this.x = this.leap < 1 ? lerp(this.off, PLACE, smooth(this.leap)) : PLACE; }
    // the cat keeps its place in the room, the camera goes to what is being changed
    const room = a.spot === 'feet' ? 1 + Math.max(0, size * (0.56 + 0.44 * (l?.tail ?? 1)) - 1.03) : 1; // a big one with a long tail
    W[X] = this.x; W[SX] = r.x + r.w * (0.5 + (a.over ?? 0)); W[SPAN] = room * Math.max(a.tall / Math.max(0.08, r.h), a.wide / Math.max(0.05, r.w * aspect)); W[TILT] = (a.tilt * Math.PI) / 180;
    if (a.spot === 'feet') { W[Y] = this.seat; W[SY] = r.y + r.h; W[LIFT] = 0.95 * (a.tall / 2.75); }
    else { W[Y] = Math.max(this.seat + 0.6, this.head.y - (a.spot === 'chest' ? 0.42 * size : 0)); W[SY] = r.y + r.h * 0.54; W[LIFT] = 0; }
    const k = this.seen ? damp(4.6, dt) : 1; this.seen = true; for (let i = 0; i < 7; i++) E[i] += (W[i] - E[i]) * k;
    const dist = E[SPAN] / HALF; A.set(E[X] + (0.5 - E[SX]) * E[SPAN] * aspect, E[Y] + E[LIFT], 0); cam.position.set(A.x, A.y + Math.sin(E[TILT]) * dist, Math.cos(E[TILT]) * dist); cam.up.set(0, 1, 0); cam.fov = FOV; cam.aspect = aspect; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(A); cam.updateMatrixWorld();
    B.set(E[X], E[Y], 0).project(cam); cam.setViewOffset(1, 1, 0, 0.5 - B.y * 0.5 - E[SY], 1, 1); if (!v) return;

    // what it thinks of all this
    const f = this.feel ? FEELS[this.feel] : null, on = !!f && this.felt < f.time, m = this.anim, V = v.root;
    if (this.news) { this.news = false; if (f && this.high === 0) this.rise = f.hop; if (f?.fx && this.lastFx > 0.7) { this.lastFx = 0; this.fx.burst(f.fx, B.set(this.x + 0.3, this.head.y + 0.35 * size, 0.5), { scale: 0.62, count: 0.7 }); } }
    m.mood = on ? f.mood : 'neutral'; m.pose = a.pose; m.stateTime = this.at; this.rise -= 13 * dt; this.high = Math.max(0, this.high + this.rise * dt); if (this.high === 0) this.rise = 0;
    const hop = clamp01(this.hopIn / 0.34), land = 1 + 0.14 * Math.sin(clamp01((this.hopIn - 0.3) / 0.3) * Math.PI), grow = lerp(0.7, 1, smooth(hop)), squash = this.pop.step(0, dt), wide = grow * land * (1 - 0.5 * squash);
    V.position.set(this.x, this.seat + (1 - hop) ** 2 * hop * 3.2 + this.high + 0.7 * Math.sin(this.leap * Math.PI), 0); V.scale.set(wide, grow * (2 - land) * (1 + squash), wide); this.yaw += (Math.atan2(cam.position.x - this.x, dist) + this.facing() - this.yaw) * damp(5.5, dt); V.rotation.y = this.yaw;
    const to = on ? f.look : Math.sin(this.clock * 0.31) > -0.55 || this.at < 2.5 ? 'you' : null, L = this.look.copy(to === 'papers' ? A.set(this.x + 5, this.seat + 0.9, 5) : cam.position).applyMatrix4(inv.copy(V.matrixWorld).invert());
    if (to === 'away') L.set(-Math.sign(L.x || 1) * 2.6, 1.2, 2.2); else if (to === 'up') L.y += L.length() * 0.42; m.look = to ? L : null;
    v.animator.update(dt, m); if (this.feel === 'says' && this.felt < 0.62) { const jaw = v.bone('jaw').rotation; jaw.x = Math.max(jaw.x, 0.42 * Math.sin((this.felt / 0.62) * Math.PI) ** 0.6); }
    v.settle(dt, NOTHING); if (this.head.y) this.head.lerp(v.headWorld, damp(4, dt)); else this.head.copy(v.headWorld);
  }

  dispose(): void { this.gone = true; this.drop(); this.soon = []; this.cat?.dispose(); this.cat = null; }
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), inv = new THREE.Matrix4();
