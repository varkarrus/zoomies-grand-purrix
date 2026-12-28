// Cameras: the one that chases a cat, and the television crew that films races nobody is playing.
//
// The chase camera is described by a handful of numbers (distance, pitch, how far ahead and how high to look, sideways shift, roll, field
// of view) that differ per state of the cat and glide from one set to the next. It never cuts, except when the cat itself is moved.
import * as THREE from 'three';
import type { TrackData, ZoneData } from '../core/types.ts';
import { clamp, clamp01, damp, lerp, smooth } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import { inZone, type Cat } from '../sim/cat.ts';
import type { Moment } from './tape.ts';
import type { RaceSim } from '../sim/race.ts';
import { roadAt } from '../sim/route.ts';
import { makeHit, type World } from '../sim/world.ts';

const RAD = Math.PI / 180;
/** How the camera frames the cat: distance, degrees above the cat, look-ahead, look-up, shift away from a wall. */
interface Frame { dist: number; pitch: number; ahead: number; aim: number; side: number; rate: number }
const RUN: Frame = { dist: 5.9, pitch: 18, ahead: 4.4, aim: 0.85, side: 0, rate: 5.5 };
const FRAMES: Record<Cat['state'], Frame> = {
  ground: RUN,
  air: { dist: 6.4, pitch: 18, ahead: 4.4, aim: 0.65, side: 0, rate: 5 },
  wallrun: { dist: 6.4, pitch: 13, ahead: 5.5, aim: 0.95, side: 1.8, rate: 5 },
  climb: { dist: 6.9, pitch: -13, ahead: 0, aim: 3.4, side: 0, rate: 4.6 },
  mantle: { dist: 6.1, pitch: 26, ahead: 3.6, aim: 1.5, side: 0, rate: 7 },
  rail: { dist: 6.0, pitch: 18, ahead: 5.5, aim: 0.7, side: 0, rate: 5 },
  stun: { dist: 6.8, pitch: 20, ahead: 1.5, aim: 0.3, side: 0, rate: 4 },
  ride: { dist: 7.4, pitch: 19, ahead: 4.5, aim: 0.6, side: 0, rate: 4 },
  launch: { dist: 9.6, pitch: 9, ahead: 5, aim: 0.8, side: 0, rate: 4 },
  respawn: { dist: 6.4, pitch: 20, ahead: 2, aim: 0.6, side: 0, rate: 6 },
};
/** Between two walls, seen from the side while the cat kicks itself up from one to the other. */
const SHAFT: Frame = { dist: 7.2, pitch: -14, ahead: 1, aim: 1.6, side: 0, rate: 4.6 };

const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), eye = new THREE.Vector3(), R = new THREE.Vector3(), F = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
const h = makeHit(), n1 = new THREE.Vector3(), W = { wide: false };
/** The most the camera's turning speed may grow, radians per second squared; how fast it tips over when up becomes down and turns in flight, radians per second; how far ahead it looks for walls, seconds. */
const SWING = 34, TIP = 6, TURN = 4.6, AHEAD = 0.22;
const flat = (v: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 => v.addScaledVector(n, -v.dot(n));

/** Vertical field of view for a view of this shape: `base` at 16:9, never tunnel-like when narrow, never a fish-eye when wide. */
export function fitFov(base: number, aspect: number): number {
  const half = Math.tan(base * RAD * 0.5), narrow = Math.tan(34 * RAD) / aspect, wide = Math.tan(54 * RAD) / aspect;
  return (2 * Math.atan(clamp(half, narrow, Math.max(narrow, wide)))) / RAD;
}
/** The same for a camera with a long lens, which may show as little as it likes: `base` counts for the shorter side of the picture. */
const teleFov = (base: number, aspect: number): number => (2 * Math.atan(Math.min(Math.tan(base * RAD * 0.5) / Math.min(1, aspect), Math.tan(54 * RAD) / aspect))) / RAD;

export class ChaseCam {
  readonly camera = new THREE.PerspectiveCamera(62, 1, 0.12, 3000);
  /** What the cat's screen shows while the camera is fetched: 0..1 black. */
  fade = 0;
  /** Camera shake, 0..1: kicks add up and die away. */
  trauma = 0;
  shakeScale = 1;
  /** Orbit around the cat: radians added to the direction we look from (start grid, victory lap). */
  spin = 0;
  /** Multiplies the distance (start grid: close to the face). */
  near = 1;
  private anchor = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0); private fwd = new THREE.Vector3(0, 0, 1);
  private f: Frame = { ...RUN }; private goal: Frame = { ...RUN }; private swing = 0; private tip = 0; private lift = 0; private aside = new THREE.Vector3(); private was = new THREE.Vector3(); private going = new THREE.Vector3(); private fov = 62; private roll = 0; private pull = 1; private thin = 0; private t = 0; private fresh = true; private back = false; private off = new THREE.Vector3();
  private mul = { dist: 1, height: 1, fov: 1, pitch: 0 };
  private view = new THREE.Quaternion();
  /** Seconds left in the shaft between two walls (0 = not in one); which way the picture looks there, from wall to wall, a point half way and how far it is from there to either. */
  private shaft = 0; private half = 0; private into = new THREE.Vector3(); private across = new THREE.Vector3(); private mid = new THREE.Vector3(); private last: Cat['state'] = 'ground';

  /** Jumps to where it belongs, as after a respawn. */
  snap(): void { this.fresh = true; this.shaft = 0; }
  kick(x: number): void { this.trauma = Math.min(1, this.trauma + x); }

  /** The cat went through a portal: the camera follows it with the same view of it, instead of flying across the map. */
  shift(from: THREE.Vector3, to: THREE.Vector3, turn: THREE.Quaternion): void {
    for (const p of [this.anchor, this.was, this.camera.position]) p.sub(from).applyQuaternion(turn).add(to); for (const x of [this.up, this.fwd, this.going, this.off, this.aside]) x.applyQuaternion(turn); this.view.premultiply(turn); this.shaft = 0;
  }

  /**
   * `pos` is the cat's drawn (interpolated) position. Call once per rendered frame.
   */
  update(dt: number, cat: Cat, pos: THREE.Vector3, world: World, zones: readonly ZoneData[], aspect: number, lookBack = false): void {
    this.t += dt; const st = cat.state, first = this.fresh; const S = (r: number): number => (first ? 1 : damp(r, dt));

    // which way is up, which way are we going
    b.copy(this.up); this.up.lerp(st === 'ground' ? a.copy(cat.up).lerp(cat.nrm, 0.35) : cat.up, S(cat.bent ? 11 : st === 'ground' ? 7 : 5)).normalize(); // round a pole or a small planet it has to keep up
    this.tip = first ? 0 : ease(b, this.up, this.tip, dt, TIP); this.between(cat, pos, world, dt); let eta = 0;
    if (cat.shot) eta = this.onward(cat, F); else if (this.shaft > 0) F.copy(this.into); else if (st === 'climb') F.copy(cat.wallN).negate(); else if (st === 'mantle' || st === 'respawn') F.copy(cat.h);
    else if (st === 'air' || st === 'launch') { cat.worldVel(F); flat(F, this.up); if (F.lengthSq() < 30 || (st === 'air' && F.dot(cat.h) < 0)) F.copy(cat.h); else F.normalize().lerp(cat.h, 0.35); }
    else { F.copy(cat.h); if (cat.spd < -1 && st === 'ground') F.copy(this.fwd); }
    flat(F, this.up); if (F.lengthSq() < 0.01) F.copy(this.fwd); F.normalize();
    const turn = this.shaft > 0 ? 8 : st === 'ground' ? (cat.drift !== 0 ? 4.4 : 7.5) : st === 'climb' ? 5.5 : st === 'air' ? 3.6 : st === 'stun' ? 1.2 : st === 'wallrun' ? 12 /* round towers: lag behind here and you are inside the wall */ : 6;
    b.copy(this.fwd); if (this.fwd.dot(F) < -0.94) this.fwd.addScaledVector(R.crossVectors(F, this.up), Math.min(0.2, dt * 4)); // exactly the other way: pick a side
    // round corners at once, but a cat that leaps off a wall the other way does not whip the picture round: the swing gathers speed. In flight it takes all the time there is
    this.fwd.lerp(F, S(turn)); flat(this.fwd, this.up); if (this.fwd.lengthSq() < 1e-4) this.fwd.copy(F); this.fwd.normalize(); flat(b, this.up).normalize();
    this.swing = first ? 0 : ease(b, this.fwd, this.swing, dt, cat.shot ? clamp((b.angleTo(F) * 1.3) / Math.max(0.1, eta), 0.8, TURN) : st === 'mantle' ? TURN : 99);

    // how to frame it
    const want = this.shaft > 0 ? SHAFT : FRAMES[st], vu = st === 'air' ? cat.vel.dot(cat.up) : 0, fall = clamp(-vu / 26, -0.6, 1), g = cat.gliding ? 1 : 0;
    let pitch = want.pitch, aim = want.aim, dist = want.dist, side = want.side * (st === 'wallrun' ? -cat.wallSide : 0);
    if (st === 'air') { pitch += fall > 0 ? fall * 15 : fall * 8; aim -= fall * 1.8; dist += Math.max(0, fall) * 0.8 + g * 1; pitch += g * 3; }
    const boost = clamp01(cat.boostT / 0.5) * clamp01((cat.boostMul - 1) / 0.35), wild = cat.zoomT > 0 ? 1 : 0, s01 = clamp(cat.speed01, 0, 1.5);
    dist += s01 * 0.7 + boost * 0.55 + wild * 0.5;

    // places with ideas of their own
    let zd = 1, zh = 1, zf = 1, zp = 0; for (const z of zones) if (z.kind === 'camera' && z.cam && inZone(z, pos)) { zd = z.cam.dist ?? 1; zh = z.cam.height ?? 1; zf = z.cam.fov ?? 1; zp = z.cam.pitch ?? 0; }
    const M = this.mul, zr = S(2.6); M.dist += (zd - M.dist) * zr; M.height += (zh - M.height) * zr; M.fov += (zf - M.fov) * zr; M.pitch += (zp - M.pitch) * zr;

    const k = S(want.rate * 1.3), e = S(17), f = this.f, g2 = this.goal; g2.dist += (dist - g2.dist) * e; g2.pitch += (pitch - g2.pitch) * e; g2.ahead += (want.ahead - g2.ahead) * e; g2.aim += (aim - g2.aim) * e; g2.side += (side - g2.side) * e; // two steps, so that a change of plan starts gently
    f.dist += (g2.dist - f.dist) * k; f.pitch += (g2.pitch - f.pitch) * k; f.ahead += (g2.ahead - f.ahead) * k; f.aim += (g2.aim - f.aim) * k; f.side += (g2.side - f.side) * S(5);
    const tilt = st === 'wallrun' ? cat.wallSide * 0.17 : -cat.steer * (cat.drift !== 0 ? 0.055 : 0.022) * Math.min(1, s01); this.roll += (tilt - this.roll) * S(4.5);
    this.fov += (62 + smooth(s01) * 6 + boost * 9 + wild * 6 - this.fov) * S(boost > 0.2 ? 7 : 3);

    // follow: tight along the ground, a little lazy up and down, so a leap looks like a leap
    d.copy(pos).sub(this.anchor); if (d.lengthSq() > 260) this.anchor.copy(pos); else { const v = d.dot(this.up); d.addScaledVector(this.up, -v); this.anchor.addScaledVector(d, S(34)); const lag = clamp(v * (1 - S(st === 'air' ? 8 : st === 'climb' ? 14 : 13)), -1.9, 1.9); this.anchor.addScaledVector(this.up, v - lag); }
    if (first) this.anchor.copy(pos);

    if (lookBack !== this.back) { this.back = lookBack; this.pull = 1; }
    F.copy(this.fwd); if (lookBack) F.negate(); if (this.spin) F.applyAxisAngle(this.up, this.spin); R.crossVectors(F, this.up).normalize();
    // on a wall: turn about a point a little off it, or every ledge that sticks out is in the way
    if (this.shaft > 0) a.copy(this.across).multiplyScalar(2 * d.copy(this.mid).sub(pos).dot(this.across)); else if (st === 'climb' || st === 'wallrun') a.copy(cat.wallN); else if (st === 'mantle') a.copy(cat.h).negate(); else a.set(0, 0, 0);
    this.off.lerp(a.multiplyScalar(0.5), S(this.shaft > 0 ? 20 : 10)); eye.copy(this.anchor).addScaledVector(this.up, 1.15 * cat.size).add(this.off); if (first || dt <= 0) this.going.set(0, 0, 0); else this.going.lerp(a.copy(eye).sub(this.was).divideScalar(dt), S(15)); this.was.copy(eye); const across = f.side * (lookBack ? -1 : 1);
    const p = (f.pitch * M.height + M.pitch) * RAD, D = f.dist * M.dist * this.near * (cat.size === 1 ? 1 : cat.size ** 0.8); b.copy(F).multiplyScalar(-Math.cos(p) * D).addScaledVector(this.up, Math.sin(p) * D).addScaledVector(R, across);
    this.avoid(dt, b, world, first);
    // the target: ahead of the cat, less so when we look at its face; and not far above it when we are close or the picture is flat, or the cat drops out of it
    const turned = smooth(Math.abs(this.spin) / 1.2), room = Math.min(1, (Math.tan((this.camera.fov * RAD) / 2) / 0.6) * this.pull) ** 2;
    c.copy(eye).addScaledVector(F, f.ahead * (lookBack ? 0.25 : lerp(1, 0.25, turned))).addScaledVector(this.up, f.aim * lerp(1, 0.3, turned) * room).addScaledVector(R, across * 0.55);

    this.camera.position.copy(eye).add(b);
    // a corner that brushes past pushes it aside gently, and what it looks at as well, or the picture flicks to and fro
    a.set(0, 0, 0); if (world.sphere(this.camera.position, 0.4, this.up, -1, 1, h)) a.copy(h.dir).multiplyScalar(0.4 - h.t); d.copy(this.camera.position); this.camera.position.add(this.aside.lerp(a, S(18)));
    if (world.sphere(this.camera.position, 0.21, this.up, -1, 1, h)) this.camera.position.copy(d).add(this.aside.copy(a)); c.add(this.aside);

    // roll, shake
    this.trauma = Math.max(0, this.trauma - dt * 1.5); const T = this.trauma ** 2 * this.shakeScale, buzz = (boost * 0.012 + wild * 0.02) * this.shakeScale;
    a.copy(this.up).applyAxisAngle(d.copy(c).sub(this.camera.position).normalize(), this.roll + T * 0.09 * wobble(this.t, 1));
    m4.lookAt(this.camera.position, c, a); this.view.setFromRotationMatrix(m4);
    if (T > 1e-4 || buzz > 1e-4) { q.setFromEuler(EU.set(T * 0.05 * wobble(this.t, 2) + buzz * wobble(this.t * 1.7, 5), T * 0.05 * wobble(this.t, 3) + buzz * wobble(this.t * 1.7, 6), 0)); this.view.multiply(q); this.camera.position.addScaledVector(R, T * 0.3 * wobble(this.t, 4)); }
    this.camera.quaternion.copy(this.view);
    const fv = fitFov(this.fov * M.fov, aspect); if (Math.abs(this.camera.fov - fv) > 0.01 || this.camera.aspect !== aspect) { this.camera.fov = fv; this.camera.aspect = aspect; this.camera.updateProjectionMatrix(); }
    this.camera.updateMatrixWorld(); this.fresh = false;
  }

  /** Which way a cannon's flight goes on over the next 0.6 s, or later if it goes straight up or down until then. Returns in how many seconds. */
  private onward(cat: Cat, out: THREE.Vector3): number {
    const P = cat['flight']!, T = cat['flightDur'], n = P.length - 1, x = clamp01(cat['flightT'] / T) * n; along(P, x, a);
    for (let j = Math.min(n, x + (0.6 / T) * n); ; j = Math.min(n, j + 1)) { flat(along(P, j, out).sub(a), this.up); if (out.lengthSq() > 25) return ((j - x) / n) * T; if (j === n) break; }
    if (out.lengthSq() < 4) out.copy(this.fwd); return 0.6;
  }

  /** Whoever kicks from wall to wall is seen from the side: behind the cat there is only the other wall, and every kick would turn the picture round. */
  private between(cat: Cat, pos: THREE.Vector3, world: World, dt: number): void {
    const st = cat.state, kicked = st === 'air' && cat.jumpKind === 'kick' && this.last === 'climb'; this.last = st;
    if (this.shaft > 0) { this.shaft = Math.abs(d.copy(pos).sub(this.mid).dot(this.across)) > this.half + 1 ? 0 /* out over the top */ : st === 'climb' || kicked ? 0.7 : st === 'air' ? this.shaft - dt : 0; return; }
    if (!kicked || !world.ray(eye.copy(pos).addScaledVector(cat.up, 0.9), d.copy(cat.vel).normalize(), 11, h) || h.n.dot(cat.h) > -0.8) return;
    const gap = h.t * d.dot(cat.h); if (gap > 8) return; this.half = Math.max(0, gap - 0.6) / 2; this.across.copy(cat.h); this.mid.copy(pos).addScaledVector(cat.h, this.half);
    eye.copy(this.mid).addScaledVector(cat.up, 2); R.crossVectors(cat.h, cat.up).normalize(); let side = 0, most = 4.4;
    for (const q of this.fwd.dot(R) < 0 ? [-1, 1] : [1, -1]) { const free = world.ray(eye, d.copy(R).multiplyScalar(-q), 9, h) ? h.t : 9; if (free > most + (side ? 1 : 0)) { most = free; side = q; } }
    if (side) { this.shaft = 0.7; this.into.copy(R).multiplyScalar(side * 0.94).addScaledVector(cat.h, this.fwd.dot(cat.h) > 0 ? 0.34 : -0.34); }
  }

  /** How much of the way from `from` to the camera's place is free, 0..1; `wide` in `W` says whether that is a wall or only a pole. */
  private room(from: THREE.Vector3, off: THREE.Vector3, world: World): number {
    const l = off.length(); d.copy(off).divideScalar(l); W.wide = false; if (!world.ray(from, d, l + 0.4, h)) return 1; const free = Math.max(0.12, (h.t - 0.45) / l);
    for (const s of [-0.55, 0.55]) { a.copy(off).addScaledVector(R, s); const n = a.length(); if (world.ray(from, a.divideScalar(n), n, h)) W.wide = true; } return Math.min(1, free);
  }

  /** Comes closer when something is in the way: at once for walls, after a moment for a thin pole or a passing leg. */
  private avoid(dt: number, off: THREE.Vector3, world: World, first: boolean): void {
    const l = off.length(); d.copy(off).divideScalar(l); let free = 1; const blocked = world.ray(eye, d, l + 0.4, h), passing = blocked && h.mover >= 0;
    if (blocked) {
      free = Math.max(0.12, (h.t - 0.45) / l); let wide = 0;
      for (const s of [-0.55, 0.55]) { a.copy(off).addScaledVector(R, s); const n = a.length(); if (world.ray(eye, a.divideScalar(n), n, h)) wide++; }
      this.thin = wide > 0 ? 1 : this.thin + dt * 6; if (this.thin < 1) free = 1;
    } else this.thin = Math.max(0, this.thin - dt * 5);
    this.pull = first ? free : free < this.pull ? lerp(this.pull, free, damp(passing ? 24 : 42, dt)) : lerp(this.pull, free, damp(this.shaft > 0 ? 9 : 2.4, dt));
    if (blocked && !passing && free < this.pull) this.pull = Math.min(this.pull, free + (this.shaft > 0 ? 0 : 0.3)); // three frames for a wall, a little more for what moves past: covered for an instant is nicer than a jump
    // a wall that will be in the way in a moment: start now, and there is nothing left to jump when it arrives
    if (!first && !blocked && this.pull > 0.3) { let v = this.going.length(); if (v > 4) { n1.copy(this.going).divideScalar(v); v = Math.min(v * AHEAD, 6); if (world.ray(eye, n1, v + 0.8, h)) v = Math.max(0, h.t - 0.8); n1.multiplyScalar(v).add(eye); const soon = this.room(n1, off, world); if (W.wide && soon < this.pull) this.pull = lerp(this.pull, soon, damp(11, dt)); } }
    off.multiplyScalar(this.pull);
    let lift = 0; if (this.pull < 0.5) { // squeezed: look over the ears instead of through them, as far as the ceiling allows
      lift = (0.5 - this.pull) * 1.6; if (world.ray(a.copy(eye).add(off), this.up, lift + 0.3, h)) lift = Math.max(0, h.t - 0.3);
    }
    this.lift += (lift - this.lift) * (first ? 1 : damp(lift < this.lift ? 26 : 9, dt)); if (this.lift > 1e-3) off.addScaledVector(this.up, this.lift);
  }
}
/** Lets `v` turn away from `was`, where it stood a frame ago, only so fast: the turn gathers speed, up to `top`. Returns how fast it turns now. */
function ease(was: THREE.Vector3, v: THREE.Vector3, speed: number, dt: number, top: number): number {
  if (dt <= 0 || was.lengthSq() < 0.5) return 0; const by = was.angleTo(v), most = Math.min(top, speed + SWING * dt) * dt; if (by > most) v.lerpVectors(was, v, most / by).normalize(); return Math.min(by, most) / dt;
}
/** A place on a path of points: 2.5 = half way from the third to the fourth. */
const along = (P: readonly THREE.Vector3[], x: number, out: THREE.Vector3): THREE.Vector3 => { const i = Math.min(P.length - 2, Math.floor(x)); return out.lerpVectors(P[i], P[i + 1], x - i); };
const EU = new THREE.Euler();
/** Smooth noise, about -1..1. */
const wobble = (t: number, i: number): number => Math.sin(t * 31 + i * 1.7) * 0.6 + Math.sin(t * 47.3 + i * 4.1) * 0.4;

// ---------------------------------------------------------------------------------------------- television

/** `high`: chases and faces: distance; cameras beside the track: how much of the world to show above and below the cat (0 = the usual). */
type Shot = { kind: 'chase' | 'face' | 'side'; cat: number; t: number; dur: number; pos: THREE.Vector3; off: number; high: number; lost: number };

/** Films a race for whoever is not playing: chases, faces, cameras beside the track. */
export class Television {
  readonly camera = new THREE.PerspectiveCamera(48, 1, 0.12, 3000);
  private rng: Rng; private shot: Shot | null = null; private look = new THREE.Vector3(); private chase = new ChaseCam(); private zoom = 48;
  private track: TrackData; private race: RaceSim; private stars: readonly number[]; private plan: readonly Moment[]; private next = 0; private slowAt = -99;
  /** Stay with this cat, whatever happens elsewhere. -1 = go where the action is. */
  only = -1;
  /** For a repeat: who the programme is about, and what is known to be coming. */
  constructor(race: RaceSim, seed = 1, stars: readonly number[] = [], plan: readonly Moment[] = []) { this.race = race; this.track = race.track; this.rng = new Rng(seed); this.stars = stars; this.plan = plan; }

  /** How fast the film should run: great moments are shown slowly. */
  get pace(): number { const x = this.race.time - this.slowAt; return 1 - 0.72 * smooth((x + 0.3) / 0.16) * (1 - smooth((x - 0.5) / 0.35)); }

  /** The star of the show has gone through a portal. */
  shift(cat: number, from: THREE.Vector3, to: THREE.Vector3, turn: THREE.Quaternion): void { if (this.shot?.cat !== cat) return; if (this.shot.kind === 'side') this.shot.t = this.shot.dur + 1; else this.chase.shift(from, to, turn); }

  /** Who is in the picture, or -1. */
  get star(): number { return this.shot?.cat ?? -1; }

  /** Cut to somebody else now. */
  cut(cat?: number): void { this.shot = this.pick(cat); this.chase.snap(); this.jump = true; }
  private jump = false;

  /** Free height above a point: how far away the nearest ceiling is. */
  private room(p: THREE.Vector3): number { d.set(0, 1, 0); return this.race.world.ray(eye.copy(p).addScaledVector(d, 1), d, 30, h) ? h.t : 30; }

  /** A camera beside the spot where something is about to happen, or null if there is no good place for one. */
  private stage(m: Moment): Shot | null {
    const R0 = this.race, rng = this.rng, who = R0.cats[m.cat]; let best: THREE.Vector3 | null = null, top = 0; a.copy(m.pos).sub(who.pos).setY(0); const way = Math.atan2(a.x, a.z);
    for (let i = 0; i < 40; i++) {
      const ang = way + rng.range(-2.2, 2.2), far = rng.range(4.5, 11), p = new THREE.Vector3(Math.sin(ang) * far, rng.range(0.6, 4.6), Math.cos(ang) * far).add(m.pos); if (R0.world.sphere(p, 0.9, who.up, -1, 1, h)) continue;
      let seen = 0; for (const k of [0.25, 0.6, 0.85, 1]) { b.copy(who.pos).lerp(m.pos, k); b.y += 1; if (!R0.world.blocked(p, b, h)) seen += k; } if (seen < 1.8) continue;
      const score = seen + Math.cos(ang - way) * 0.7 - Math.abs(far - 7) * 0.12 + Math.min(1, this.room(p) / 12) + rng.next() * 0.4; if (score > top) { top = score; best = p; }
    }
    return best && { kind: 'side', cat: m.cat, t: 0, dur: m.t - R0.time + 1.3, pos: best, off: 0, high: 3.6, lost: 0 };
  }

  private pick(prefer?: number): Shot {
    const R0 = this.race, rng = this.rng, n = R0.cats.length; if (this.only >= 0) prefer = this.only; else if (prefer === undefined && this.stars.length && rng.chance(0.75)) { const star = this.stars[rng.int(0, this.stars.length - 1)]; if (!R0.cats[star].retired) prefer = star; } let cat = prefer ?? -1; if (cat < 0) { let most = -1; for (const c of R0.cats) { let near = rng.next() * 1.6; for (const o of R0.cats) if (o !== c && o.pos.distanceToSquared(c.pos) < 180) near++; if (near > most) { most = near; cat = c.index; } } } // where the crowd is
    for (let i = 0; i < 12 && prefer === undefined && (R0.cats[cat].state === 'respawn' || R0.cats[cat].retired || this.room(R0.cats[cat].pos) < 9); i++) cat = rng.int(0, n - 1); // under a table there is nothing to see
    const roll = rng.next(), dur = rng.range(3.6, 5.6);
    if (roll < 0.6) {
      const tr = R0.trackers[cat], r = this.track.routes[0], R = this.track.routes, base = Math.round((tr.s + R0.cats[cat].speed * 1.5) / r.spacing), at = (i: number) => roadAt(R, i * r.spacing, R0.ctx), here = R0.cats[cat].pos;
      let best: THREE.Vector3 | null = null, top = 0;
      for (let i = 0; i < 18; i++) {
        const s = at(base + rng.int(-6, 10)), side = rng.chance(0.5) ? 1 : -1; if (s.up.y < 0.6 || s.pos.distanceToSquared(here) > 8100 /* beyond a portal */) continue;
        a.crossVectors(s.tan, s.up).multiplyScalar(side * (s.halfWidth + rng.range(-1.5, 3))).addScaledVector(s.up, 1.2 + 7.5 * rng.next() ** 1.5).add(s.pos);
        if (this.race.world.sphere(a, 0.9, s.up, -1, 1, h)) continue;
        let seen = 0; for (const k of [-26, -14, 0, 14, 26]) { const o = at(base + Math.round(k / r.spacing)); b.copy(o.pos).addScaledVector(o.up, 1); if (!this.race.world.blocked(a, b, h)) seen++; }
        if (seen < 4) continue; const now = this.race.world.blocked(a, b.copy(R0.cats[cat].pos).addScaledVector(R0.cats[cat].up, 1), h) ? 0 : 2.5 /* somebody to see from the first moment */, score = seen + now + Math.min(1, this.room(a) / 16) * 4 + rng.next() * 1.5; if (score > top) { top = score; best = a.clone(); }
      }
      if (best) return { kind: 'side', cat, t: 0, dur, pos: best, off: 0, high: 0, lost: 0 };
    }
    return { kind: roll < 0.74 ? 'chase' : 'face', cat, t: 0, dur: dur * 0.85, pos: new THREE.Vector3(), off: rng.range(-0.5, 0.5), high: rng.range(0.8, 1.5), lost: 0 };
  }

  update(dt: number, positions: readonly THREE.Vector3[], aspect: number): void {
    const T = this.race.time; while (this.next < this.plan.length && this.plan[this.next].t < T + 1.2) { const m = this.plan[this.next++], s = m.t > T + 0.5 && (this.only < 0 || this.only === m.cat) ? this.stage(m) : null; if (s) { this.shot = s; this.jump = true; this.slowAt = m.t; } }
    const next = !this.shot || this.shot.t > this.shot.dur || this.race.cats[this.shot.cat].state === 'respawn', fresh = next || this.jump; this.jump = false; if (next) { this.shot = this.pick(); this.chase.snap(); }
    const s = this.shot!, cat = this.race.cats[s.cat], p = positions[s.cat]; s.t += dt;
    if (s.kind === 'side') {
      a.copy(p).addScaledVector(cat.up, 0.8); if (fresh) this.look.copy(a); else this.look.lerp(a, damp(9, dt)); const far = s.pos.distanceTo(p); s.lost = this.race.world.blocked(s.pos, a, h) ? s.lost + dt : 0; if (s.lost > 0.7 || (far > 44 && s.t > 1.8)) s.t = s.dur + 1; // nothing to see here any more
      this.camera.position.copy(s.pos); this.camera.up.set(0, 1, 0); this.camera.lookAt(this.look); const z = clamp((2 * Math.atan((s.high || 6.5) / Math.max(6, far))) / RAD, 18, 62); this.zoom = fresh ? z : lerp(this.zoom, z, damp(4, dt));
      this.camera.fov = teleFov(this.zoom, aspect); this.camera.aspect = aspect; this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld(); return;
    }
    const ch = this.chase; ch.shakeScale = 0; ch.spin = s.kind === 'face' ? Math.PI + s.off + s.t * 0.05 : s.off * 0.6 + s.t * 0.04; ch.near = s.kind === 'face' ? 0.72 * s.high : 1.05 * s.high; ch.update(dt, cat, p, this.race.world, NONE, aspect);
    this.camera.copy(ch.camera, false); this.camera.updateMatrixWorld();
  }
}
const NONE: ZoneData[] = [];

// ------------------------------------------------------------------------------------------------ flyover

/** Plays the opening shots of a track. Returns false when they are over. */
export class Flyover {
  readonly camera = new THREE.PerspectiveCamera(56, 1, 0.12, 4000);
  readonly length: number;
  t = 0;
  private track: TrackData;
  constructor(track: TrackData) { this.track = track; this.length = track.flyover.reduce((s, f) => s + f.dur, 0); }
  /** Seconds until the end. */
  get left(): number { return this.length - this.t; }
  update(dt: number, aspect: number): boolean {
    this.t += dt; let t = this.t; const shots = this.track.flyover; if (!shots.length) return false; let i = 0; while (i < shots.length - 1 && t > shots[i].dur) t -= shots[i++].dur;
    const s = shots[i], k = clamp01(t / s.dur), e = k * 0.7 + smooth(k) * 0.3; a.set(...s.from).lerp(b.set(...s.to), e); c.set(...s.lookFrom).lerp(d.set(...s.lookTo), e);
    this.camera.position.copy(a); this.camera.up.set(0, 1, 0); this.camera.lookAt(c); this.camera.fov = fitFov(56, aspect); this.camera.aspect = aspect; this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
    return this.t < this.length;
  }
  /** How black the picture is around the cuts, 0..1. */
  get dip(): number { let t = this.t, i = 0; const S = this.track.flyover; if (!S.length) return 0; while (i < S.length - 1 && t > S[i].dur) t -= S[i++].dur; const e = 0.16; return Math.max(clamp01(1 - t / e) * (i > 0 ? 1 : 0), clamp01(1 - (S[i].dur - t) / e)); }
}
