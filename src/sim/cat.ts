// The cat: an arcade racer's handling model that can also leap, wall-run, climb, haul itself over ledges, trot along rails and glide.
//
// Physics frame: `pos` is the point between the paws, `up` the direction the cat considers up (it follows sticky roads), `h` the heading
// (unit, perpendicular to up). On surfaces the speed is the scalar `spd` along the heading; in the air `vel` is a free vector.
// The `vis*` fields are the smoothed pose for whoever draws the cat.
import { Quaternion, Vector3 } from 'three';
import type { BoostKind, CatDef, CatInput, CatState, ItemId, MotionContext, RacerStats, RailData, SimEvent, StunKind, SurfSpec, V3, ZoneData } from '../core/types.ts';
import { approach, clamp, clamp01, damp, lerp, smooth } from '../core/math.ts';
import { catParams, driftRate, driftStick, T } from './tuning.ts';
import type { CatParams } from './tuning.ts';
import { makeHit } from './world.ts';
import type { Hit, World } from './world.ts';
import type { CC } from '../core/types.ts';
import { curved, orbit, enters, inZone, powerOf, through, turnOf, upIn } from './zones.ts';
export { inZone } from './zones.ts';

/** What a cat needs to know about the world around it. Implemented by the race. */
export interface CatEnv {
  world: World;
  rails: RailData[];
  zones: ZoneData[];
  /** What moving and timed things know about the race. */
  ctx: MotionContext;
  killY: number;
  emit(e: SimEvent): void;
  /** Where to put a cat back on the track. */
  respawnPoint(cat: number, pos: Vector3, fwd: Vector3, up: Vector3): void;
  /** Would a jump off a wall that faces `n` throw this cat back to where it came from? Then `out` says which way the course goes. */
  against?(cat: number, n: Vector3, out: Vector3, most?: number): boolean;
  /** Does the course go on from here, for this cat? Or would the big paw have to fetch it? */
  leads?(cat: number, p: Vector3): boolean;
}

const WORLD_UP = new Vector3(0, 1, 0);
const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), e = new Vector3(), f = new Vector3(), g = new Vector3(), saved = new Vector3(), lp = new Vector3(), rp = new Vector3(), rt = new Vector3(), from2 = new Vector3(), from3 = new Vector3();
const q1 = new Quaternion(), qp = new Quaternion();
/** What `railAt` finds: a point of a rail, its direction, how fast it moves itself; that direction laid flat, what is right of it; and up, as the rail sees it. */
const rAt = new Vector3(), rTan = new Vector3(), rVel = new Vector3(), rFwd = new Vector3(), rOut = new Vector3(), rUp = new Vector3(), rH = new Vector3();
/** What `gauge` finds: where along a rail the cat is and which way it goes there; how far right of it, how fast across and along; seconds until it is down there, and how steeply the rail climbs at that place; and how hard the cat would have to be pulled. */
const G = { s: 0, way: 1, x: 0, v: 0, va: 0, t: 0, rise: 0, need: 0 }; const GRIPS = [1, 0.5, 0];
const hit: Hit = makeHit(), hit2: Hit = makeHit(), hit3: Hit = makeHit(), wallHit: Hit = makeHit();

/** Removes the component along a unit vector. */
const flatten = (v: Vector3, n: Vector3): Vector3 => v.addScaledVector(n, -v.dot(n));

export const newStats = (): RacerStats => ({ knocked: 0, vaults: 0, purrfect: 0, wallrun: 0, rail: 0, airtime: 0, drifts: 0, tricks: 0, hits: 0, splashes: 0, falls: 0, zoomies: 0, topSpeed: 0 });

export class Cat {
  readonly index: number; readonly def: CatDef; readonly par: CatParams;
  state: CatState = 'ground'; stateT = 0;
  readonly pos = new Vector3(); readonly vel = new Vector3();
  readonly up = new Vector3(0, 1, 0); readonly h = new Vector3(0, 0, 1);
  /** Smoothed normal of the ground under the paws. */
  readonly nrm = new Vector3(0, 1, 0);
  /** Which way gravity wants "up" to be when airborne. */
  readonly gravUp = new Vector3(0, 1, 0);
  /** On a sticky road, or on a boost pad laid on one: the surface decides what is up. */
  clings = false;
  spd = 0; steer = 0; surf: SurfSpec = { type: 'road' }; mover = -1;

  // drifting
  drift = 0; driftT = 0; charge = 0; tier = 0; private driftFrom = 0; // how fast it was turning into the corner already when the drift began
  // air
  airT = 0; coyote = 0; gliding = false; jumpKind: 'leap' | 'wall' | 'kick' | 'rail' | 'super' | 'bounce' | 'fall' = 'fall';
  trick = 0; trickId = 0; tricks = 0; private free = false; /* this trick came with the leap */ private high = 0; private highT = 0; /* how far below the floor has been */ private chest0 = new Vector3(); // where the chest was one tick ago: that side of a wall is the right one
  private wallLock = 0; private lastWall = new Vector3(); private stickAir = 0; private overT = 0;
  // walls
  wallSide = 0; readonly wallN = new Vector3(); wallT = 0; climbV = 0; private entry = 0; private detach = 0; private wallScratch = false; /** Where on the wall the climb began, and how fast. */ private foot = new Vector3(); private climb0 = 0;
  // ledges
  mantleT = 0; mantleDur = 0.4; mantlePerfect = false; private ledgeFrom = new Vector3(); private ledgeTo = new Vector3(); private ledgeUp = 0;
  /** Seconds until the paws should reach a ledge, or -1. */
  ledgeEta = -1; private sinceCue = 9; private cueSent = false; private vaultArm = 9; private walkedIn = false;
  // rails
  private liftT = 0; // > 0: in rising air
  rail: RailData | null = null; railS = 0; railDir = 1; private railLock = 0; private lastRail: RailData | null = null;
  /** The rail this flight is for, or drawn to: where along it the cat is, which way it goes there, and how hard that may pull. */
  private aim: RailData | null = null; private aimS = 0; private aimDir = 1; private pull = 0;
  /** To which side the stick is over (-1, 0, 1), and for how long. */ private lean = 0; private leanT = 0;
  /** The rail this flight has hopped off, as long as it may come back to it; seconds until it looks again, and seconds spread out. Is the hop still to get its sideways speed, and how much of it is on its way? */
  private hop: RailData | null = null; private lookT = 0; private seekT = 0; private spread = 0; private due = false; private veer = 0; /** How much of the stick still turns a hop that has let go, so that it does not miss what it let go for; was the button down when it last chose? */ private grip = 1; private pressed = false; private meetS = 0; private meetT = 0;
  // boosts & conditions
  boostT = 0; boostMul = 1; boostKind: BoostKind = 'pad'; slip = 0;
  zoom = 0; zoomT = 0; tunaT = 0; coneT = 0; boxed = false; invul = 0; kibble = 0; crunch = 0; // seconds of push left from the last piece
  stunT = 0; stunDur = 1; stunKind: StunKind = 'spin';
  /** Extra top-speed factor (bots' rubber band, catch-up). */
  handicap = 1;
  /** Follow this path without physics: cannon flights and roomba rides. */
  private flight: Vector3[] | null = null; private flightT = 0; private flightDur = 1;
  // input edges
  private pJump = false; private pDrift = false; jumpAge = 9; private jumpUsed = true; private mash = 0;
  bonkT = 0; braking = false; private jamT = 0;
  /** Being shoved by other cats: a velocity that fades quickly. */
  readonly push = new Vector3();
  stats: RacerStats = newStats();
  // presentation
  readonly visPos = new Vector3(); readonly visQ = new Quaternion(); readonly prevPos = new Vector3(); readonly prevQ = new Quaternion();
  private stepOff = 0; private yawOff = 0; private roll = 0;
  readonly itemSlots: ItemId[] = [];

  constructor(index: number, def: CatDef, cc: CC) { this.index = index; this.def = def; this.par = catParams(def.stats, cc); }

  place(pos: Vector3, yaw: number): void {
    this.pos.copy(pos); this.h.set(Math.sin(yaw), 0, Math.cos(yaw)); this.up.copy(WORLD_UP); this.nrm.copy(WORLD_UP); this.gravUp.copy(WORLD_UP);
    this.vel.set(0, 0, 0); this.spd = 0; this.set('ground'); this.updateVisual(1); this.prevPos.copy(this.visPos); this.prevQ.copy(this.visQ);
  }

  /** On the start grid: nothing moves, but the pose stays fresh. */
  idle(dt: number): void { this.prevPos.copy(this.visPos); this.prevQ.copy(this.visQ); this.stateT += dt; this.updateVisual(dt); }

  /** Has a box of its own now and no further ambitions (musical boxes). */
  retired = false;
  retire(): void { this.endState(); this.boostT = this.zoomT = this.coneT = this.tunaT = this.invul = this.zoom = this.crunch = this.spd = this.steer = 0; this.braking = this.boxed = false; this.vel.set(0, 0, 0); this.push.set(0, 0, 0); this.set('ground'); this.retired = true; }

  private set(s: CatState): void { this.state = s; this.stateT = 0; this.aim = this.hop = null; }

  /** Current speed limit on the surface underfoot, including everything that speeds a cat up or slows it down. */
  maxSpeed(onGround: boolean): number {
    let m = this.par.top * this.handicap * (1 + T.kibbleSpeed * this.kibble);
    if (this.coneT > 0) m *= T.coneSpeed;
    let mul = 1; const wild = this.zoomT > 0 || this.tunaT > 0;
    if (onGround && !wild) mul = T.surf[this.surf.type] ?? 1;
    if (this.tunaT > 0) mul = Math.max(mul, T.tunaSpeed);
    if (this.zoomT > 0) mul = Math.max(mul, T.zoomiesSpeed);
    if (this.boostT > 0) mul = Math.max(mul, this.boostMul);
    return m * (mul + T.crunch * this.crunching);
  }

  /** 0..1: the little push of a piece of kibble. On good firm ground only (in the air it waits, so that no leap gets longer), and lost beside a real boost. */
  private get crunching(): number { return this.crunch > 0 && this.state === 'ground' && this.boostT <= 0 && this.zoomT <= 0 && this.tunaT <= 0 && (T.surf[this.surf.type] ?? 1) >= 1 ? smooth(this.crunch / T.crunchFade) : 0; }
  /** Eats one piece. A full bag is no reason to stop. */
  eat(env: CatEnv): void { this.kibble = Math.min(T.kibbleMost, this.kibble + 1); this.crunch = T.crunchTime; this.style(0.012, env); }

  get speed01(): number { return this.speed / this.par.top; }
  get speed(): number { return this.state === 'air' || this.state === 'stun' ? b.copy(this.vel).addScaledVector(this.up, -this.vel.dot(this.up)).length() : Math.abs(this.spd); }
  get grounded(): boolean { return this.state === 'ground' || this.state === 'rail'; }
  /** Can be hit by items right now? */
  get vulnerable(): boolean { return !this.retired && this.invul <= 0 && this.tunaT <= 0 && this.state !== 'ride' && this.state !== 'respawn' && this.state !== 'launch' && this.state !== 'stun'; }

  boost(kind: BoostKind, mul: number, dur: number, tier: number, env: CatEnv): void {
    if (this.boostT <= 0 || mul >= this.boostMul) this.boostMul = mul;
    this.boostT = Math.max(this.boostT, dur); this.boostKind = kind;
    if (this.state === 'ground' || this.state === 'wallrun' || this.state === 'rail') this.spd = Math.max(this.spd, this.par.top * 0.75);
    env.emit({ t: 'boost', cat: this.index, kind, tier });
  }

  /** Fills the Zoomies meter. */
  style(x: number, env: CatEnv): void {
    if (this.zoomT > 0 || this.zoom >= 1) return;
    this.zoom = Math.min(1, this.zoom + x); if (this.zoom >= 1) env.emit({ t: 'zoomies-ready', cat: this.index });
  }

  /** Something unpleasant happens. Returns false if it was shrugged off. */
  hurt(kind: StunKind, by: ItemId | 'hazard' | 'bump', from: number, env: CatEnv): boolean {
    if (!this.vulnerable) return false;
    if (this.boxed) { this.boxed = false; this.invul = 1; env.emit({ t: 'block', cat: this.index }); return false; }
    const dur: Record<StunKind, number> = { spin: 1.05, launch: 1.45, squash: 1.35, tangle: 1.35, pounce: 1.7, splat: 0.9, bonk: 0.6 };
    this.worldVel(this.vel); const keep = kind === 'launch' ? 0.3 : kind === 'bonk' ? 0.2 : 0.42; const vu = this.vel.dot(this.up);
    flatten(this.vel, this.up).multiplyScalar(keep); this.vel.addScaledVector(this.up, kind === 'launch' ? 25 : kind === 'squash' ? Math.min(0, vu) : Math.max(vu * 0.3, 7));
    this.stunKind = kind; this.stunDur = dur[kind]; this.stunT = this.stunDur; this.endDrift(false, env); this.tier = this.charge = 0; this.rail = null; this.gliding = false; this.trick = 0; this.tricks = 0; this.boostT = 0; this.wallSide = 0;
    this.set('stun'); this.kibble = Math.max(0, this.kibble - 5); this.crunch = 0; this.stats.hits++; env.emit({ t: 'hit', cat: this.index, kind, by, from }); return true;
  }

  /** Starts a scripted flight along points. */
  fly(path: Vector3[], dur: number, ride: boolean): void { this.endState(); this.flight = path; this.flightT = 0; this.flightDur = dur; if (!ride) this.clings = false; this.set(ride ? 'ride' : 'launch'); }
  /** In a cannon's flight, with or without a robot vacuum under the paws. */
  get shot(): boolean { return this.flight !== null; }
  /** Roomba: the race moves the cat; this just switches state. */
  rideOn(on: boolean): void { if (on) { this.endState(); this.set('ride'); } else if (this.state === 'ride') { this.spd = Math.max(this.spd, this.par.top); this.vel.copy(this.h).multiplyScalar(this.spd); this.set('air'); this.airT = 0; this.jumpKind = 'fall'; this.stickAir = this.up.y < 0.95 ? 1.6 : 0; /* halfway up a loop or a small planet: the road still holds on */ } }

  private endState(): void { this.drift = 0; this.charge = 0; this.tier = 0; this.rail = null; this.gliding = false; this.trick = 0; this.tricks = 0; this.wallSide = 0; this.ledgeEta = -1; this.lift = null; this.flight = null; }

  fetchBack(env: CatEnv, wet = false, cut = false): void { if (this.state === 'respawn') return; if (wet) this.stats.splashes++; else this.stats.falls++; this.endState(); this.boostT = 0; this.zoomT = 0; this.set('respawn'); this.vel.multiplyScalar(0.3); this.kibble = Math.max(0, this.kibble - 3); this.crunch = 0; env.emit(cut ? { t: 'fall', cat: this.index, cut } : { t: 'fall', cat: this.index }); }

  /** Should never happen: one bad number would spread to everything. The cat goes back to where it still made sense. */
  private recover(env: CatEnv): void { this.pos.copy(this.prevPos); this.up.set(0, 1, 0); this.nrm.set(0, 1, 0); this.gravUp.set(0, 1, 0); this.h.set(0, 0, 1).applyQuaternion(this.prevQ).setY(0); if (!(this.h.lengthSq() > 1e-4)) this.h.set(0, 0, 1); this.h.normalize(); this.vel.set(0, 0, 0); this.push.set(0, 0, 0); this.spd = 0; this.fetchBack(env); }

  /** World-space velocity whatever the state. */
  worldVel(out: Vector3): Vector3 {
    if (this.state === 'ground') return this.groundDir(out).multiplyScalar(this.spd);
    if (this.state === 'wallrun') return out.copy(this.h).multiplyScalar(this.spd).addScaledVector(this.up, this.climbV);
    if (this.state === 'climb') return out.copy(this.up).multiplyScalar(this.climbV);
    if (this.state === 'rail') return out.copy(this.h).multiplyScalar(this.spd);
    return out.copy(this.vel);
  }

  /** Heading laid onto the slope underfoot. */
  private groundDir(out: Vector3): Vector3 { out.copy(this.h); flatten(out, this.nrm); return out.lengthSq() > 1e-6 ? out.normalize() : out.copy(this.h); }

  step(inp: CatInput, dt: number, env: CatEnv): void {
    this.prevPos.copy(this.visPos); this.prevQ.copy(this.visQ); this.stateT += dt; this.chest0.copy(this.pos).addScaledVector(this.up, T.chest);
    // input edges
    const jumpEdge = inp.jump && !this.pJump, driftEdge = inp.drift && !this.pDrift; this.pJump = inp.jump; this.pDrift = inp.drift;
    this.jumpAge += dt; this.mash = Math.max(0, this.mash - dt * 1.6); if (jumpEdge) { this.jumpAge = 0; this.jumpUsed = false; this.mash += 1; }
    // timers
    this.boostT = Math.max(0, this.boostT - dt); this.invul = Math.max(0, this.invul - dt); this.coneT = Math.max(0, this.coneT - dt); this.tunaT = Math.max(0, this.tunaT - dt); if (this.state === 'ground') this.crunch = Math.max(0, this.crunch - dt);
    this.wallLock -= dt; this.liftT -= dt; this.railLock -= dt; this.bonkT -= dt; this.vaultArm += dt; this.coyote -= dt;
    if (this.zoomT > 0) { this.zoomT -= dt; this.zoom = Math.max(0, this.zoomT / T.zoomiesTime); if (this.zoomT <= 0) { this.zoomT = 0; this.zoom = 0; env.emit({ t: 'zoomies', cat: this.index, on: false }); } }
    else if (inp.zoomies && this.zoom >= 1 && this.state !== 'stun' && this.state !== 'respawn') { this.zoomT = T.zoomiesTime; this.stats.zoomies++; env.emit({ t: 'zoomies', cat: this.index, on: true }); this.boost('zoomies', 1.4, 0.6, 3, env); }
    // steering: digital input becomes a smooth lean
    const want = clamp(inp.steer, -1, 1), rate = Math.abs(want) > Math.abs(this.steer) && want * this.steer >= 0 ? T.steerIn : T.steerOut;
    this.steer = approach(this.steer, want, rate * dt); this.braking = inp.brake > 0.1 && this.spd > 3 && this.state === 'ground';
    const lean = Math.abs(this.steer) > T.railLean ? Math.sign(this.steer) : 0; this.leanT = lean === this.lean ? this.leanT + dt : 0; this.lean = lean;

    if (this.push.lengthSq() > 0.04 && (this.state === 'ground' || this.state === 'air' || this.state === 'stun')) { this.pos.addScaledVector(this.push, dt); this.push.multiplyScalar(1 - damp(6, dt)); } else this.push.set(0, 0, 0);
    switch (this.state) {
      case 'ground': this.ground(inp, dt, env, driftEdge); break;
      case 'air': this.air(inp, dt, env, jumpEdge); break;
      case 'wallrun': this.wallrun(inp, dt, env, jumpEdge); break;
      case 'climb': this.climb(inp, dt, env, jumpEdge); break;
      case 'mantle': this.mantle(dt, env, jumpEdge); break;
      case 'rail': this.onRail(inp, dt, env); break;
      case 'stun': this.stunned(dt, env); break;
      case 'launch': this.flying(dt, env); break;
      case 'respawn': this.respawning(dt, env); break;
      case 'ride': if (this.lift) this.carried(dt, env, jumpEdge); else if (this.flight) this.flying(dt, env); break; // otherwise moved by the race
    }
    this.zonesAndHazards(dt, env);
    if (!Number.isFinite(this.pos.x + this.pos.y + this.pos.z + this.spd + this.vel.x + this.vel.y + this.vel.z + this.h.x + this.h.y + this.h.z + this.up.x)) this.recover(env);
    const s = this.speed; if (s > this.stats.topSpeed) this.stats.topSpeed = s;
    this.updateVisual(dt);
  }

  // ---------------------------------------------------------------------------------------------- ground

  private ground(inp: CatInput, dt: number, env: CatEnv, driftEdge: boolean): void {
    const W = env.world; const dir = this.groundDir(a); const slope = dir.dot(this.up);
    // speed
    let max = this.maxSpeed(true) * (1 - clamp(slope, -0.7, 0.7) * T.slopeEffect * (slope < 0 ? 0.8 + this.par.weight * 0.07 : 1)); const boosting = this.boostT > 0 || this.zoomT > 0;
    const thr = this.bonkT > 0 ? 0 : boosting ? 1 : inp.throttle;
    if (inp.brake > 0.1 && !boosting) this.spd = this.spd > 0.5 ? Math.max(0, this.spd - T.brake * inp.brake * dt) : approach(this.spd, -T.reverse, 22 * dt);
    else if (thr > 0.05) {
      max *= 0.35 + 0.65 * thr;
      if (this.spd < max) { const k = clamp01(this.spd / max); this.spd = Math.min(max, this.spd + ((boosting ? T.boostAccel : this.par.accel) * (1 - k * k) + (k > 0.9 && this.crunching > 0 ? T.crunchAccel : 1.5)) * dt); } else this.spd = approach(this.spd, max, T.overspeedDrag * dt);
    } else this.spd = approach(this.spd, 0, T.coast * dt);

    // turning
    const ice = this.surf.type === 'ice', k01 = clamp01(Math.abs(this.spd) / this.par.top);
    if (this.drift === 0 && inp.drift && Math.abs(inp.steer) > 0.25 && this.spd > T.driftMin && this.bonkT <= 0 && (driftEdge || this.driftT <= 0)) { this.drift = Math.sign(inp.steer); this.driftFrom = Math.max(0, this.steer * this.drift) * lerp(T.turnSlow, T.turnFast, smooth(k01)) * (this.par.turn / this.par.drift); this.driftT = 0; this.charge = 0; this.tier = 0; this.stats.drifts++; env.emit({ t: 'drift-start', cat: this.index, dir: this.drift }); }
    let om: number;
    if (this.drift !== 0) {
      this.driftT += dt; const stick = clamp(this.steer * this.drift, -1, 1);
      om = this.drift * lerp(this.driftFrom, driftRate(stick), this.bite) * this.par.drift; this.charge += dt * (stick < 0 ? 1 + 0.5 * stick : 1 + 0.34 * stick) /* hardly turning hardly counts: no weaving down the straights for sparks */; this.style(dt * 0.035, env);
      const tier = this.charge > T.driftTiers[2] ? 3 : this.charge > T.driftTiers[1] ? 2 : this.charge > T.driftTiers[0] ? 1 : 0; if (tier > this.tier) { this.tier = tier; env.emit({ t: 'drift-tier', cat: this.index, tier }); }
      if (!inp.drift || this.spd < T.driftMin * 0.7) this.endDrift(!inp.drift, env);
    } else {
      if (!inp.drift) this.driftT = 0;
      om = this.steer * lerp(T.turnSlow, T.turnFast, smooth(k01)) * this.par.turn * clamp01(Math.abs(this.spd) / 4) * (this.spd < 0 ? -1 : 1);
      if (ice) om *= 0.72; if (this.spd > this.par.top * 0.6) this.spd -= Math.abs(this.steer) * 2.2 * dt; // a hard turn scrubs a little speed
    }
    this.turn(-om * dt);
    // sideways slide: drifts push outward, ice keeps sliding
    const slipWant = this.drift !== 0 ? -this.drift * T.driftSlip * lerp(T.driftSwing, 1, this.bite) * k01 : ice ? -this.steer * 7 * k01 : 0; this.slip += (slipWant - this.slip) * damp(ice ? 1.6 : 7, dt);

    // move, riding along with whatever we stand on
    this.groundDir(dir); if (this.mover >= 0) { this.pos.add(W.carry(this.mover, this.pos, b)); W.carryTurn(this.mover, q1); this.h.applyQuaternion(q1); flatten(this.h, this.up).normalize(); }
    if (this.surf.push) this.pos.addScaledVector(b.fromArray(this.surf.push), dt); // conveyor belts
    b.crossVectors(dir, this.up); // right
    from3.copy(this.pos); this.pos.addScaledVector(dir, this.spd * dt).addScaledVector(b, this.slip * dt);
    if (this.walls(dt, env, inp.throttle)) return;
    if (this.state !== 'ground') return;
    const went = e.copy(this.pos).sub(from3).dot(this.h) / dt; // wedged between two things: no running on the spot; climb out if it is low enough
    if (this.spd > 3 && went < this.spd * 0.45) {
      this.jamT += dt; this.spd = Math.max(went, approach(this.spd, 0, 80 * dt));
      if (this.jamT > 0.08) { this.jamT = 0; const L = this.findLedge(e.copy(this.h), 0.3, T.reach, env); if (L > 0 && L < 1.05) this.hopUp(L); else if (L > 0) { this.endDrift(false, env); this.wallN.copy(this.h).negate(); this.grab(L, 10, env); return; } }
    } else if (went > 2) this.jamT = 0;

    // jumping
    if (this.jumpAge < T.buffer && !this.jumpUsed && this.bonkT <= 0) { this.leap(env); return; }

    // what is under the paws?
    const sticky = this.clings, snap = sticky || this.bent ? 0.9 : 0.45; c.copy(this.pos).addScaledVector(this.up, 1); d.copy(this.up).negate();
    let floor = W.ray(c, d, 1 + snap, hit); for (const step of [0.15, -0.3]) if (floor && hit.n.dot(this.up) < 0.45) floor = W.ray(c.addScaledVector(dir, step), d, 1 + snap, hit); // exactly on the end face of something thin (a boost pad, a plank): look a little ahead, then behind
    if (!floor || hit.n.dot(this.up) < 0.45) { this.takeOff(env, dir); return; }
    const rise = 1 - hit.t; const rampSpeed = dir.dot(this.up) * this.spd;
    const stick = hit.surf.type === 'sticky' || (hit.surf.type === 'boost' && sticky); if (!sticky && !stick) { // crests: let go of the ground if it falls away quickly
      e.copy(this.h); flatten(e, hit.n).normalize(); if (rise < -0.004 && rampSpeed - e.dot(this.up) * this.spd > (this.bent ? 14 : 6.2)) { this.takeOff(env, dir); return; }
    }
    this.pos.addScaledVector(this.up, rise); if (Math.abs(rise) > 0.09) this.stepOff -= rise;
    if (this.surf !== hit.surf) this.onSurface(hit.surf, env); this.mover = hit.mover;
    this.nrm.lerp(hit.n, damp(stick ? 40 : 22, dt)).normalize();
    this.alignUp(stick ? hit.n : this.gravUp, stick ? 26 : this.bent ? 20 : 9, dt);
  }

  private onSurface(s: SurfSpec, env: CatEnv): void {
    this.surf = s; this.clings = s.type === 'sticky' || (s.type === 'boost' && this.clings); if (!this.clings) this.gravUp.copy(this.zoneUp(env)); // off the sticky road: down is down again
    if (s.type === 'boost') { const [m, t] = T.boost.pad; this.boost('pad', m, s.power ?? t, 2, env); }
    else if (s.type === 'water') { env.emit({ t: 'splash', cat: this.index, pos: this.pos.clone() }); this.fetchBack(env, true); }
    else if (s.type === 'kill') this.fetchBack(env);
    else if (s.type === 'bounce') this.bounce(s, env);
  }

  private bounce(s: SurfSpec, env: CatEnv): void {
    this.worldVel(this.vel); flatten(this.vel, this.up); const eager = this.jumpAge < 0.2 && !this.jumpUsed; if (eager) this.jumpUsed = true;
    const v = (s.power ?? 30) * (eager ? 1.12 : 1); this.vel.addScaledVector(this.up, v); this.startAir('bounce'); if (eager) this.startTrick(env, true);
    env.emit({ t: 'bounce', cat: this.index, power: v });
  }

  /** Runs off an edge or over a crest: keep the velocity we had. */
  private takeOff(env: CatEnv, dir: Vector3): void {
    this.vel.copy(dir).multiplyScalar(this.spd); if (this.mover >= 0) this.vel.add(env.world.velocity(this.mover, this.pos, b)); if (this.surf.push) this.vel.add(b.fromArray(this.surf.push));
    this.startAir('fall'); this.coyote = T.coyote;
  }

  private startAir(kind: Cat['jumpKind']): void { this.jumpKind = kind; this.airT = 0; this.gliding = false; this.trick = 0; this.tricks = 0; this.high = this.highT = 0; this.ledgeEta = -1; this.cueSent = false; this.stickAir = this.clings ? 1.6 : 0; this.overT = 0; this.nrm.copy(this.up); this.rail = null; this.coyote = 0; this.lookT = this.seekT = this.spread = this.veer = 0; this.grip = 1; this.due = false; this.set('air'); }

  private leap(env: CatEnv): void {
    const sup = this.surf.type === 'ramp', from = this.state; this.jumpUsed = true; if (this.drift !== 0) this.endDrift(true, env);
    if (from !== 'air') this.worldVel(this.vel); const vu = this.vel.dot(this.up); flatten(this.vel, this.up);
    if (this.mover >= 0 && from === 'ground') { env.world.velocity(this.mover, this.pos, b); this.vel.add(b); } if (this.surf.push && from === 'ground') this.vel.add(b.fromArray(this.surf.push));
    this.vel.addScaledVector(this.up, this.par.jump * (sup ? T.superLeap : 1) + clamp(vu, 0, 9) * 0.55); this.pos.addScaledVector(this.up, 0.05);
    this.startAir(sup ? 'super' : 'leap'); if (sup) this.startTrick(env, true);
    env.emit({ t: 'jump', cat: this.index, kind: sup ? 'super' : 'leap' });
  }

  /** Feather wand. */
  superJump(env: CatEnv): void { if (this.state === 'stun' || this.state === 'respawn' || this.state === 'ride') return; this.worldVel(this.vel); flatten(this.vel, this.up).addScaledVector(this.up, 39); this.pos.addScaledVector(this.up, 0.05); this.endDrift(false, env); this.startAir('super'); this.startTrick(env, true); env.emit({ t: 'jump', cat: this.index, kind: 'super' }); }

  private startTrick(env: CatEnv, free = false): void { this.free = free; this.trick = 1e-4; this.trickId = (this.trickId + 1 + (this.steer > 0.3 ? 1 : 0)) % 4; env.emit({ t: 'trick', cat: this.index, id: this.trickId }); }

  private endDrift(release: boolean, env: CatEnv): void {
    if (this.drift === 0) return; const t = this.tier; this.drift = 0; this.tier = 0; this.charge = 0; env.emit({ t: 'drift-end', cat: this.index, tier: release ? t : 0 });
    if (release && t > 0) { const [m, s] = T.boost.drift[t - 1]; this.boost('drift', m, s, t, env); this.style(0.04 + t * 0.035, env); }
  }

  /** 0..1: how far a drift has got hold of the ground. */
  private get bite(): number { return smooth(clamp01(this.driftT / T.driftWind)); }

  /** The stick (1 = into the corner) that makes the present drift turn at this rate now. For bots. */
  driftAim(rate: number): number { return driftStick((rate / this.par.drift - this.driftFrom * (1 - this.bite)) / Math.max(0.2, this.bite)); }

  private turn(angle: number): void { q1.setFromAxisAngle(this.up, angle); this.h.applyQuaternion(q1); flatten(this.h, this.up).normalize(); }

  private alignUp(target: Vector3, rate: number, dt: number): void {
    if (this.up.dot(target) > 0.999999) { this.up.copy(target); return; }
    if (this.up.dot(target) < -0.9995) { this.up.applyAxisAngle(this.h, 0.04); flatten(this.h, this.up).normalize(); } // exactly upside down: roll over your own shoulder, whichever way you run
    q1.setFromUnitVectors(this.up, target); const k = damp(rate, dt); q1.slerp(ID, 1 - k); this.up.applyQuaternion(q1).normalize(); this.h.applyQuaternion(q1); flatten(this.h, this.up).normalize();
  }

  /** Keeps the body out of walls while on the ground. Returns true if the state changed. */
  private walls(dt: number, env: CatEnv, throttle: number): boolean {
    const W = env.world;
    for (let it = 0; it < 3; it++) {
      c.copy(this.pos).addScaledVector(this.up, T.chest); if (!W.sphere(c, T.body, this.up, -0.6, 0.62, hit, false, this.chest0)) return false;
      const n = d.copy(hit.dir); flatten(n, this.up); if (n.lengthSq() < 1e-6) return false; n.normalize();
      const surf = hit.surf; if (surf.type === 'kill' || surf.type === 'water') { this.onSurface(surf, env); return true; }
      if (surf.type === 'sticky' && hit.dir.dot(this.up) > 0.3) return false; // curling up onto a sticky wall: the ground probe handles it
      const depth = T.body - hit.t; this.pos.addScaledVector(n, depth + 1e-4);
      const into = -this.h.dot(n) * Math.sign(this.spd || 1); if (into <= 0) continue;
      if (surf.kick && into > 0.15 && into < 0.93 && this.spd > T.wallMinSpeed) { this.endDrift(false, env); wallHit.surf = surf; b.crossVectors(this.h, this.up); this.startWall(n, b.dot(n) < 0 ? 1 : -1, this.spd, 9, false, env); return true; }
      const steep = this.spd < 12 ? 0.62 : 0.8 /* a slow cat has time to turn towards the wall */, sisal = surf.type === 'scratch' && into > steep && this.spd > 0.5 && throttle > 0.3;
      if ((into > 0.7 && this.spd > 9) || sisal) { // head-on: hop onto low things, bonk into high ones
        const L = this.findLedge(e.copy(n).negate(), depth + 0.2, T.reach, env); if (L > 0 && L < 1.05) { this.hopUp(L); this.spd *= 0.93; return false; }
        if (L > 0) { this.endDrift(false, env); this.wallN.copy(n); this.grab(L, this.spd * 0.8, env); return true; } // too high to hop, low enough to haul up
        if (surf.type === 'scratch' && into > steep) { this.endDrift(false, env); this.startClimb(n, true, Math.max(this.spd, 8), 0, env); return true; } // scratching posts are for running up
        const force = clamp01(this.spd / this.par.top); if (this.spd > 14) { env.emit({ t: 'bonk', cat: this.index, force }); this.bonkT = 0.28; this.endDrift(false, env); }
        this.spd = this.boostT > 0 ? this.spd * 0.4 : -this.spd * 0.18; this.boostT = 0; return false;
      }
      // glancing: slide along and lose a little; the nose is nudged parallel
      this.h.addScaledVector(n, into * (1 - Math.exp(-14 * dt)) * 1.4); flatten(this.h, this.up).normalize(); this.spd -= this.spd * into * 1.6 * dt * (this.drift !== 0 ? 0.5 : 1);
    }
    return false;
  }

  /** Height above the feet of a ledge we could stand on in direction `dir`, or -1. Sets `ledgeTo` to the standing point. */
  private findLedge(dir: Vector3, dist: number, reach: number, env: CatEnv): number {
    const W = env.world; e.copy(dir); f.copy(this.pos).addScaledVector(e, dist + 0.62).addScaledVector(this.up, reach + 0.35); g.copy(this.up).negate();
    if (!W.ray(f, g, reach + 0.3, hit2) || hit2.back /* the bottom of a box, seen from inside */ || hit2.n.dot(this.up) < 0.72) return -1; const top = hit2.surf; if (top.type === 'water' || top.type === 'kill') return -1;
    const height = b.copy(hit2.p).sub(this.pos).dot(this.up); if (height < 0.05 || height > reach) return -1;
    this.ledgeTo.copy(hit2.p); this.ledgeUp = hit2.mover;
    // nothing in the way above the edge, and room for the head
    f.copy(this.pos).addScaledVector(this.up, height + 0.55); if (W.ray(f, e, dist + 0.8, hit3)) return -1;
    f.copy(this.ledgeTo).addScaledVector(this.up, 0.1); if (W.ray(f, this.up, 1.25, hit3) && !hit3.surf.oneWay) return -1;
    if (height > 1.2) { f.copy(this.pos).addScaledVector(this.up, 0.6); if (W.ray(f, this.up, height - 0.05, hit3) && !hit3.surf.oneWay) return -1; } // no ceiling between here and there
    return height;
  }

  /** Like findLedge while on a wall, but also finds the top of a slab that sticks out overhead (worktops, eaves): `out` says how far to swing around it. */
  private wallLedge(n: Vector3, reach: number, env: CatEnv): number {
    this.out = 0; const L = this.findLedge(e.copy(n).negate(), 0.55, reach, env); if (L > 0) return L;
    const W = env.world; c.copy(this.pos).addScaledVector(this.up, T.chest); if (!W.ray(c, this.up, T.body + 1.7, hit3) || hit3.n.dot(this.up) > -0.5) return -1;
    for (let off = 0.5; off <= 2.4; off += 0.38) { // where does the slab end?
      c.copy(this.pos).addScaledVector(n, off + 0.45).addScaledVector(this.up, T.chest); if (W.ray(c, this.up, reach + 1.4, hit3)) continue;
      from2.copy(this.pos); this.pos.addScaledVector(n, off); const h = this.findLedge(e.copy(n).negate(), 0.1, reach + 1.7, env); this.pos.copy(from2); if (h > 0) { this.out = off + 0.5; return h; }
    }
    return -1;
  }
  private out = 0; private swing = 0;

  private hopUp(height: number): void { this.stepOff -= height; this.pos.copy(this.ledgeTo); }

  // ------------------------------------------------------------------------------------------------- air

  private air(inp: CatInput, dt: number, env: CatEnv, jumpEdge: boolean): void {
    const W = env.world; this.airT += dt; this.stats.airtime += dt;
    if (this.stickAir > 0) {
      // sideways or upside down only as long as there is something to come down on, here or a little further: beyond the end of a tube down is down again
      this.stickAir -= dt; let floor = false; for (const ahead of [0, 0.4]) { if (floor) break; c.copy(this.pos).addScaledVector(this.vel, ahead).addScaledVector(this.up, 1); d.copy(this.up).negate(); floor = env.world.ray(c, d, 26, hit) && (hit.surf.type === 'sticky' || hit.surf.type === 'boost'); }
      this.overT = floor ? 0 : this.overT + dt; if (this.overT > 0.12) this.stickAir = 0; if (this.stickAir <= 0) this.gravUp.copy(this.zoneUp(env));
    } else this.alignUp(this.gravUp, this.bent ? 14 : 4, dt); // round something small down turns fast: feet that lag behind would be pulled forwards, faster and faster
    // a late jump after running off an edge still counts
    if (jumpEdge && this.coyote > 0) { flatten(this.vel, this.up); if (this.wallT > 0 && this.jumpKind === 'wall') { this.wallJump(env, inp.brake > 0.5); return; } this.leap(env); return; }
    if (this.coyote <= 0 && this.drift === 0) this.tier = this.charge = 0; // a wall-run's charge is only good for a wall jump right after it
    let vu = this.vel.dot(this.up); const vh = a.copy(this.vel).addScaledVector(this.up, -vu); let sp = vh.length(); if (sp > 0.5 && vh.dot(this.h) < -0.5 * sp) sp = -sp; // thrown backwards, not turned round

    // vertical
    const heldGlide = inp.jump && (this.gliding || vu < 1.5 || this.liftT > 0 /* rising air: spread out at once */) && this.airT > 0.16 && this.trick === 0; if (heldGlide !== this.gliding) { this.gliding = heldGlide; env.emit({ t: 'glide', cat: this.index, on: heldGlide }); }
    let grav: number = T.gravity * this.heft; if (vu > 0 && !inp.jump && (this.jumpKind === 'leap' || this.jumpKind === 'rail')) grav *= T.jumpCut; if (this.gliding) grav = Math.max(grav * T.glideGravity, this.hug);
    vu -= grav * dt; const term = this.gliding ? T.glideFall : T.terminal; if (vu < -term) vu = this.gliding ? approach(vu, -term, 90 * dt) : -term;

    // horizontal: gentle air control, momentum is precious
    const max = this.maxSpeed(this.surf.type === 'rough' && this.jumpKind === 'leap' && this.airT < 0.85 /* hopping across the grass is still off-road */) * (this.gliding ? T.glideSpeed : 1);
    if (inp.brake > 0.1) sp = Math.max(0, sp - 24 * inp.brake * dt); else if (inp.throttle > 0.05 && sp < max) sp = Math.min(max, sp + (this.boostT > 0 ? 40 : T.airAccel) * dt); else if (sp > max) sp = approach(sp, max, T.airDrag * 1.6 * dt); else if (inp.throttle <= 0.05) sp = Math.max(0, sp - T.airDrag * dt);
    if (sp > 2) { vh.normalize(); this.h.copy(vh); }
    this.vel.copy(this.h).multiplyScalar(sp).addScaledVector(this.up, vu); this.spread = this.gliding ? this.spread + dt : 0; if (this.hop) sp = this.choose(dt, env, sp, vu); if (!this.aim) this.seek(dt, env, sp, vu); // is there a rail to come down on?
    if (this.veer) { const k = clamp(this.veer, -T.railPull * dt, T.railPull * dt); this.veer -= k; sp = this.nudge(k, sp, vu); }
    if (!this.held) { this.turn(-this.steer * this.grip * (this.gliding ? T.glideTurn : T.airTurn) * (this.trick > 0 && !this.free ? T.trickSteer : 1) * this.par.turn * dt); this.vel.copy(this.h).multiplyScalar(sp).addScaledVector(this.up, vu); }

    // tricks (unless a ledge is coming: then the press is a vault)
    this.lookForLedge(sp, vu, env);
    this.sinceCue = this.ledgeEta >= 0 ? 0 : this.sinceCue + dt; if (jumpEdge && !this.jumpUsed) { if (this.sinceCue < 0.12) { this.vaultArm = 0; this.jumpUsed = true; } else if (this.airT > 0.09 && this.trick === 0 && this.tricks < 3) { this.jumpUsed = false; this.startTrick(env); } }
    if (this.trick > 0) { this.trick += dt / T.trickTime; if (this.trick >= 1) { this.trick = 0; this.tricks++; this.stats.tricks++; } }
    if ((this.trick > 0 || this.tricks > 0) && this.high < T.bigDrop && (this.highT -= dt) <= 0) { this.highT = 0.05; c.copy(this.pos).addScaledVector(this.up, 1); d.copy(this.up).negate(); this.high = Math.max(this.high, W.ray(c, d, 1 + T.bigDrop, hit) && hit.surf.type !== 'water' && hit.surf.type !== 'kill' ? hit.t - 1 : T.bigDrop); }

    if (this.aim) this.follow(dt, env, vu); this.pos.addScaledVector(this.vel, dt);
    if (this.aim && this.touch(env, vu)) return; if (!this.held && this.railLock <= 0 && vu < 6 && this.catchRail(env)) return;
    if (this.airWalls(inp, dt, env, sp, vu)) return;

    // ceiling
    c.copy(this.pos).addScaledVector(this.up, T.chest);
    if (W.sphere(c, T.body, this.up, -1, -0.5, hit, false, this.chest0)) { // it holds falling cats, too, when it slopes down in front of them
      this.pos.addScaledVector(hit.dir, T.body - hit.t); if (vu > 0) { this.vel.addScaledVector(this.up, -vu); vu = 0; } else { const vn = this.vel.dot(hit.dir); if (vn < 0) this.vel.addScaledVector(hit.dir, -vn); }
    }
    // landing
    const rising = vu > 0.5; c.copy(this.pos).addScaledVector(this.up, 1); d.copy(this.up).negate(); // also on the way up: a ramp may rise faster than the leap
    if (W.ray(c, d, rising ? 1 : 1.02 + Math.max(0, -vu * dt), hit) && hit.n.dot(this.up) > 0.45) {
      if (!rising) { if (this.aim && this.touch(env, vu, T.railSnap)) return; /* a rail that lies on a board, like on top of a fence: it has him first */ this.land(vu, env); return; }
      const lift = hit.mover < 0 ? 0 : W.velocity(hit.mover, hit.p, b).dot(hit.n); if (!hit.back && this.vel.dot(hit.n) < lift) { this.land(vu - lift, env); return; } // who hops in a lift comes down on its floor, although both of them are still going up
    }
    if (!rising) {
      if (this.stickAir > 0 || this.gravUp.y < 0.999) return;
    }
  }

  /** Was that a flight worth a flip? Hop, flip, hop, flip along a flat road is only showing off. */
  private get bigAir(): boolean { return (this.jumpKind !== 'leap' && this.jumpKind !== 'rail') || this.airT > T.bigAir || this.high >= T.bigDrop; }
  private payTrick(n: number, env: CatEnv): void { const lvl = clamp(n, 1, 3), [m, t] = T.boost.trick[lvl - 1]; env.emit({ t: 'trick-land', cat: this.index, ok: true }); this.boost('trick', m, t, lvl, env); this.style(0.05 + 0.035 * lvl, env); }
  private land(vu: number, env: CatEnv): void {
    const s = hit.surf; this.pos.copy(hit.p); this.mover = hit.mover;
    if (s.type === 'water' || s.type === 'kill') { this.onSurface(s, env); return; }
    if (this.mover >= 0) this.vel.sub(env.world.velocity(this.mover, this.pos, b)); flatten(this.vel, this.up);
    if (s.type === 'bounce') { this.surf = s; this.set('ground'); this.spd = this.vel.length(); if (this.spd > 1) this.h.copy(this.vel).normalize(); this.nrm.copy(this.up); const n = this.tricks + (this.trick >= 0.86 ? 1 : 0); if (n > 0) this.payTrick(n, env); this.bounce(s, env); return; } // from trampoline to trampoline every flip counts
    let sp = this.vel.length(); const impact = this.gliding ? 0.1 : clamp01((-vu - 8) / 42);
    if (sp > 2) { if (this.vel.dot(this.h) < -0.5 * sp) sp = -sp; else this.h.copy(this.vel).normalize(); } this.nrm.copy(hit.n); this.clings = s.type === 'sticky' || (s.type === 'boost' && this.stickAir > 0); if (this.clings) { this.up.copy(hit.n); this.gravUp.copy(hit.n); flatten(this.h, this.up).normalize(); } else this.gravUp.copy(this.zoneUp(env));
    const dir = this.groundDir(a).dot(this.up); if (dir < 0) sp += Math.min(9, -vu * -dir * 0.8); // landing on a downslope turns the fall into speed
    if (impact > 0.7) sp *= 0.94;
    const mid = this.trick > (T.buffer + 0.01) / T.trickTime && this.trick < 0.86 /* a trick that has only just begun was meant as a leap: see jumpAge */, n = this.tricks + (this.trick >= 0.86 ? 1 : 0), air = this.airT, big = this.bigAir; this.gliding = false; this.trick = 0; this.tricks = 0; this.wallT = 0;
    this.spd = sp; this.slip = 0; this.set('ground'); env.emit({ t: 'land', cat: this.index, impact, foot: s.foot ?? 'stone' });
    if (mid) { this.spd *= T.flopSpeed; this.bonkT = T.flopTime; env.emit({ t: 'trick-land', cat: this.index, ok: false }); }
    else if (n > 0) { if (big) this.payTrick(n + (air > 1.6 ? 1 : 0), env); else env.emit({ t: 'trick-land', cat: this.index, ok: true, idle: true }); } // ramps, bounces, walls, gaps and drops pay; the flat road does not
    this.surf = { type: 'road' }; this.onSurface(s, env);
  }

  /** Predicts when the paws will reach a ledge, for the timing ring, and so that an early press becomes a vault instead of a trick or kick. */
  private lookForLedge(sp: number, vu: number, env: CatEnv): void {
    this.ledgeEta = -1; if (sp < 5) return; const look = 0.42; c.copy(this.pos).addScaledVector(this.up, T.chest * 0.6); d.copy(this.h);
    let best = -1;
    for (let k = 0; k < 2; k++) { // probe at chest height now, and where the arc will be shortly
      if (k === 1) c.addScaledVector(this.up, clamp(vu * 0.22, -3, 2.6));
      if (!env.world.ray(c, d, sp * look + T.body, hit) || hit.back /* started inside the floor it is about to land on */ || Math.abs(hit.n.dot(this.up)) > 0.45 || hit.n.dot(d) > -0.35) continue;
      const t = Math.max(0, (hit.t - T.body) / sp), rise = vu * t - 0.5 * T.gravity * this.heft * t * t; saved.copy(this.pos); this.pos.addScaledVector(this.up, rise).addScaledVector(d, Math.max(0, hit.t - T.body));
      const L = this.findLedge(e.copy(hit.n).negate().addScaledVector(this.up, hit.n.dot(this.up)).normalize(), T.body, T.reach + 0.2, env); this.pos.copy(saved); if (L > 0.55) { best = t; break; }
    }
    if (best < 0) return; this.ledgeEta = best; if (!this.cueSent) { this.cueSent = true; env.emit({ t: 'ledge-cue', cat: this.index, pos: this.ledgeTo.clone(), eta: best }); }
  }

  /** Walls while airborne: grab the ledge, run along, run up, or bounce off. */
  private airWalls(inp: CatInput, dt: number, env: CatEnv, sp: number, vu: number): boolean {
    const W = env.world; c.copy(this.pos).addScaledVector(this.up, T.chest);
    const wild = this.zoomT > 0; let touch = W.sphere(c, T.body, this.up, -0.5, 0.6, wallHit, false, this.chest0); if (touch && this.held && this.passes(env)) return false; if (touch && wallHit.t < 0) { this.pos.addScaledVector(wallHit.dir, T.body - wallHit.t); c.copy(this.pos).addScaledVector(this.up, T.chest); wallHit.t = T.body; }
    if (!touch) { // feel a little further for something to run along
      if (this.held || sp < T.wallMinSpeed || !W.sphere(c, T.body + T.scratchReach, this.up, -0.35, 0.35, wallHit, true)) return false;
      if (wallHit.t > T.body + (wallHit.surf.type === 'scratch' ? T.scratchReach : T.wallReach)) return false;
    }
    const s = wallHit.surf; if (touch && (s.type === 'kill' || s.type === 'water')) { this.onSurface(s, env); return true; }
    if (!touch && (s.type === 'sticky' || s.type === 'kill' || s.type === 'water')) return false; // the next tick touches it; running along it would climb out through it, or keep a cat in the air beside a net
    if (s.type === 'sticky') { this.clings = true; this.pos.copy(wallHit.p); this.up.copy(wallHit.n); this.gravUp.copy(wallHit.n); this.nrm.copy(wallHit.n); flatten(this.vel, this.up); this.spd = this.vel.length(); if (this.spd > 1) this.h.copy(this.vel).normalize(); else flatten(this.h, this.up).normalize(); this.surf = s; this.gliding = false; this.trick = 0; this.set('ground'); env.emit({ t: 'land', cat: this.index, impact: 0.3, foot: s.foot ?? 'stone' }); return true; }
    const n = d.copy(wallHit.dir); flatten(n, this.up); if (n.lengthSq() < 1e-6) return false; n.normalize(); const into = -this.h.dot(n), side = b.crossVectors(this.h, this.up).dot(n) < 0 ? 1 : -1; const steerIn = this.steer * side;
    const slick = s.type === 'slick', scratch = s.type === 'scratch', same = this.wallLock > 0 && this.lastWall.dot(n) > 0.8;

    if (this.held && this.under(n, env)) return this.halt(n, env); if (this.held && into < 0.5) return this.scrape(n, env); // on its way back to a rail a wall beside that is only in the way
    // ledge within reach?
    if (touch && into > 0.3) {
      const L = this.findLedge(e.copy(n).negate(), Math.max(0, wallHit.t), T.reach, env);
      if (L > 0 && L <= 0.6 && vu < 14) { this.hopUp(L); this.spd = sp * 0.98; hit.p.copy(this.ledgeTo); hit.n.copy(this.up); hit.surf = hit2.surf; hit.mover = hit2.mover; this.vel.addScaledVector(this.up, -vu); this.land(Math.min(vu, 0), env); return true; }
      if (L > 0.6 && into > 0.45 && (vu < 3.5 || L < 1.15) && !(into < 0.8 && !scratch && !W.ray(f.copy(this.ledgeTo).addScaledVector(this.h, 2).addScaledVector(this.up, 1.5), rp.copy(this.up).negate(), 3, hit3) && this.slim(c, n, env) /* the top of a pole is no place to be */)) { this.grab(L, sp, env); return true; }
    }
    const along = !slick && !same && sp > T.wallMinSpeed && into > -0.2 && into < (s.kick ? 0.93 : 0.8) && (steerIn > 0.12 || into > 0.12 || scratch) && vu > -30 && this.airT > 0.05, upward = touch && !slick && !same && into >= 0.8 && (sp > 6 || inp.throttle > 0.3);
    const slim = (along || upward) && !scratch && !s.kick && this.slim(c, n, env);
    if (along && !slim) {
      // is there enough wall at body height?
      e.copy(n).negate(); if (W.ray(c, e, T.body + T.scratchReach + 0.3, hit2)) { this.startWall(n, side, sp, vu, scratch, env); return true; }
    }
    if (!touch) return false;
    if (upward && !(slim && this.findLedge(e.copy(n).negate(), T.body, this.climbable() + T.reach, env) < 0 && this.wallLedge(n, T.reach, env) < 0)) { this.startClimb(n, scratch, sp, vu, env); return true; }
    if (slim && into > 0) { // a pole: one slips round it and goes on the way one was going
      this.pos.addScaledVector(wallHit.dir, T.body - wallHit.t + 1e-4); if (into > 0.85) this.pos.addScaledVector(b.crossVectors(n, this.up), this.round * sp * 0.7 * dt); // met head on: past its nearer side
      if (this.clock > this.brushed) { this.vel.addScaledVector(this.h, -sp * 0.1 * into); env.emit({ t: 'bonk', cat: this.index, force: 0.35 * into }); } this.brushed = this.clock + 0.3; return false;
    }
    return this.scrape(n, env);
  }
  /** Just a wall. */
  private scrape(n: Vector3, env: CatEnv): false {
    this.pos.addScaledVector(wallHit.dir, T.body - wallHit.t + 1e-4); const vn = this.vel.dot(n); if (vn < 0) { if (-vn > Math.max(16, this.vel.length() * 0.32)) env.emit({ t: 'bonk', cat: this.index, force: clamp01(-vn / 32) }); /* scraping along is not a collision */ this.vel.addScaledVector(n, -vn * (-vn > 16 ? 1.25 : 1)); }
    return false;
  }

  // ----------------------------------------------------------------------------------------------- walls

  /** Until when a pole is one and the same bump, and which of its sides is nearer (+1: along n x up). */
  private brushed = -1; private round = 1;
  /** Is what faces the cat's chest `at` with `n` too slim to run along (pole, post, table leg), soon past its corners or curled away? Looked at in three heights: the top of a long wall is no pole. */
  private slim(at: Vector3, n: Vector3, env: CatEnv): boolean {
    const W = env.world; let seen = false;
    for (const y of SLIM_AT) {
      let all = 0, least = SLIM_ROUND, curls = false; from2.copy(at).addScaledVector(this.up, y); if (!W.ray(from2, f.copy(n).negate(), T.body + T.scratchReach + 0.5, hit3) || Math.abs(hit3.n.dot(this.up)) > 0.5) continue; seen = true; const gap = hit3.t;
      for (let way = 1; way > -2; way -= 2) {
        g.copy(from2).addScaledVector(n, T.body - gap); f.copy(n); let len = 0;
        while (all + len < SLIM_ROUND) {
          g.addScaledVector(rt.crossVectors(f, this.up), way * 0.35); let on = false; for (const lift of SLANT) { g.addScaledVector(this.up, lift); if (W.ray(g, rp.copy(f).negate(), T.body + 1.2, hit3) && Math.abs(hit3.n.dot(this.up)) <= 0.5) { on = true; break; } } if (!on) break; /* the edge of a slope goes on a little higher or lower */
          rp.copy(hit3.n); flatten(rp, this.up).normalize(); if (rp.dot(f) < 0.35) break; len += 0.35; f.copy(rp); g.addScaledVector(f, T.body - hit3.t);
          if (f.dot(n) < 0.5) { if (rt.crossVectors(n, this.up).dot(f) * way < 0) return false; /* a hollow, not a pole */ curls = true; break; }
        }
        all += len; if (len < least) { least = len; this.round = way; }
      }
      if (all >= (curls ? SLIM_ROUND : SLIM_FLAT)) return false;
    }
    return seen;
  }

  /** On a wall for kick turns, and early enough: a leap now throws the cat back like a ball. */
  get kickable(): boolean { return this.kickV > 0 && this.wallT < 0.5 && (this.state === 'wallrun' || this.coyote > 0); }
  private kickV = 0; private inbound = new Vector3();
  private startWall(n: Vector3, side: number, sp: number, vu: number, scratch: boolean, env: CatEnv): void {
    this.wallN.copy(n); this.wallSide = side; this.wallT = 0; this.charge = 0; this.tier = 0; this.detach = 0; this.wallScratch = scratch; this.kickV = 0; if (wallHit.surf.kick) { const i = this.h.dot(n); this.inbound.copy(this.h); this.kickV = sp; sp *= Math.sqrt(Math.max(0.1, 1 - i * i)); } /* against the cushion, not along it */ this.h.addScaledVector(n, -this.h.dot(n)); flatten(this.h, this.up).normalize();
    this.spd = sp; this.climbV = clamp(vu * 0.6 + T.wallLift, T.wallLift, 9); this.gliding = false; this.trick = 0; this.tricks = 0; this.set('wallrun'); env.emit({ t: 'wall-start', cat: this.index, side });
  }

  private wallrun(inp: CatInput, dt: number, env: CatEnv, jumpEdge: boolean): void {
    const W = env.world, wild = this.zoomT > 0; this.wallT += dt; const s = this.wallScratch || wild; const max = this.maxSpeed(false) * (this.wallScratch ? T.scratchSpeed : T.wallSpeed);
    this.spd = this.spd < max ? Math.min(max, this.spd + (this.boostT > 0 ? T.boostAccel : 16) * dt) : approach(this.spd, max, T.overspeedDrag * dt); if (inp.brake > 0.1) this.spd = Math.max(0, this.spd - 30 * dt);
    // steering into the wall climbs a little, away sinks and finally lets go
    const steerIn = this.steer * this.wallSide, late = this.wallT > this.par.wallTime; const grav = s ? 9 : late ? T.wallGravityLate : T.wallGravity + this.wallT * 3;
    this.climbV -= grav * dt; if (s) this.climbV += (clamp(steerIn, -1, 1) * 6 - this.climbV) * damp(4, dt); else if (steerIn > 0.2 && !late) this.climbV += steerIn * 5 * dt; this.climbV = Math.max(this.climbV, -16);
    this.charge += dt * (s ? 1.25 : 1); const tier = this.charge > T.wallTiers[2] ? 3 : this.charge > T.wallTiers[1] ? 2 : this.charge > T.wallTiers[0] ? 1 : 0; if (tier > this.tier) { this.tier = tier; env.emit({ t: 'drift-tier', cat: this.index, tier }); }
    this.style(dt * 0.11, env); this.stats.wallrun += this.spd * dt;
    this.pos.addScaledVector(this.h, this.spd * dt).addScaledVector(this.up, this.climbV * dt); if (this.mover >= 0) this.pos.add(W.carry(this.mover, this.pos, b));
    if (jumpEdge || (this.jumpAge < 0.08 && !this.jumpUsed && this.wallT > 0.06)) { this.wallJump(env, inp.brake > 0.5); return; }
    this.detach = steerIn < -0.55 ? this.detach + dt : 0;
    // follow the wall
    c.copy(this.pos).addScaledVector(this.up, T.chest); d.copy(this.wallN).negate();
    if (this.detach > 0.16 || this.spd < 7 || this.stateT > 12 || !W.ray(c, d, T.body + 1.2, hit) || hit.surf.type === 'slick' || Math.abs(hit.n.dot(this.up)) > 0.5) { this.leaveWall(env, this.detach > 0.16); return; }
    e.copy(hit.n); flatten(e, this.up).normalize(); if (e.dot(this.wallN) < 0.35) { this.leaveWall(env, false); return; }
    if (hit.surf.vein && this.boostT < 0.15) this.boost('pad', T.boost.pad[0], hit.surf.power ?? 0.7, 2, env); this.wallN.lerp(e, damp(30, dt)).normalize(); this.wallScratch = hit.surf.type === 'scratch'; this.mover = hit.mover; this.pos.addScaledVector(this.wallN, (T.body - hit.t) * damp(20, dt)); this.h.addScaledVector(this.wallN, -this.h.dot(this.wallN)); flatten(this.h, this.up).normalize();
    // something ahead: an inner corner bends the run, anything else ends it
    if (W.ray(c, this.h, T.body + 0.35 + this.spd * dt * 2, hit2) && hit2.n.dot(this.h) < -0.3) { if (hit2.surf.type === 'kill') { this.onSurface(hit2.surf, env); return; } e.copy(hit2.n); flatten(e, this.up).normalize(); if (-e.dot(this.h) > 0.86) { if (this.spd > 14) env.emit({ t: 'bonk', cat: this.index, force: 0.6 }); this.leaveWall(env, false); this.vel.addScaledVector(e, this.spd * 1.15); return; } this.wallN.copy(e); this.h.addScaledVector(e, -this.h.dot(e)); flatten(this.h, this.up).normalize(); }
    // floor or ceiling
    c.copy(this.pos).addScaledVector(this.up, 1); e.copy(this.up).negate(); if (W.ray(c, e, this.climbV <= 0 ? 1.05 : 0.95 /* ground that rises faster than the run */, hit) && hit.n.dot(this.up) > 0.6) { const t = this.tier; this.vel.copy(this.h).multiplyScalar(this.spd); this.wallSide = 0; this.tier = 0; this.land(this.climbV, env); if (t > 0 && this.state === 'ground') { const [m, k] = T.boost.wall[t - 1]; this.boost('wall', m, k * 0.6, t, env); } return; }
    c.copy(this.pos).addScaledVector(this.up, T.chest); if (this.climbV > 0 && W.ray(c, this.up, T.body + 0.3, hit)) this.climbV = 0;
  }

  private leaveWall(env: CatEnv, pushed: boolean): void {
    this.vel.copy(this.h).multiplyScalar(this.spd).addScaledVector(this.up, this.climbV).addScaledVector(this.wallN, pushed ? 6 : 1); const t = this.tier, ch = this.charge, wt = this.wallT; this.lastWall.copy(this.wallN); this.wallLock = 0.45; this.startAir('wall'); this.wallSide = 0;
    this.coyote = 0.16; this.wallT = wt; this.tier = t; this.charge = ch; // a wall-jump is still possible for a moment
    void env;
  }

  private wallJump(env: CatEnv, back: boolean): void {
    if (this.kickable) { // a kick turn: in at an angle, out at the same one, no slower than before
      const n = this.wallN, sp = Math.max(this.kickV, this.par.top * 0.9); this.h.copy(this.inbound).addScaledVector(n, -2 * this.inbound.dot(n)); flatten(this.h, this.up).normalize(); this.vel.copy(this.h).multiplyScalar(sp).addScaledVector(this.up, T.wallJumpUp * (this.par.jump / T.jump));
      this.jumpUsed = true; this.kickV = 0; this.lastWall.copy(n); this.wallLock = 0.5; this.wallSide = 0; this.startAir('wall'); this.wallT = 0; this.tier = 0; this.charge = 0; this.style(0.08, env); this.boost('wall', 1.18, 0.5, 1, env); env.emit({ t: 'jump', cat: this.index, kind: 'kick' }); return;
    }
    if (!back && this.astray(this.wallN, env, -0.6) && this.findLedge(e.copy(this.wallN).negate(), 0.55, this.climbable() + T.reach, env) > 0) { // it came at a step askew and ran along it: the jump goes up the step, not back down the road
      const n = a.copy(this.wallN), v = Math.min(T.kickUp, Math.sqrt(2 * T.climbGravity * this.climbable())); this.startClimb(n, this.wallScratch, Math.abs(this.spd), v, env); this.jumpUsed = true; this.vaultArm = 0; env.emit({ t: 'jump', cat: this.index, kind: 'wall' }); return;
    }
    const t = this.tier; this.jumpUsed = true; const sp = this.state === 'wallrun' ? this.spd : a.copy(this.vel).addScaledVector(this.up, -this.vel.dot(this.up)).length();
    this.vel.copy(this.h).multiplyScalar(sp).addScaledVector(this.wallN, T.wallJumpOut).addScaledVector(this.up, T.wallJumpUp * (this.par.jump / T.jump) + clamp(this.climbV, 0, 6) * 0.4); this.lastWall.copy(this.wallN); this.wallLock = 0.5; this.wallSide = 0; this.startAir('wall'); this.wallT = 0; this.tier = 0; this.charge = 0;
    env.emit({ t: 'jump', cat: this.index, kind: 'wall' }); if (t > 0) { const [m, s] = T.boost.wall[t - 1]; this.boost('wall', m, s, t, env); this.style(0.03 + 0.03 * t, env); }
  }

  private startClimb(n: Vector3, scratch: boolean, sp: number, vu: number, env: CatEnv): void {
    this.entry = Math.max(sp, this.entry * 0.5); this.climbV = clamp(Math.max(sp * T.climbShare, vu), T.climbMin, T.climbMax * (this.boostT > 0 ? 1.2 : 1)); if (vu < -14) this.climbV = Math.max(4, T.climbMin + (vu + 14) * 0.5);
    this.wallN.copy(n); this.wallScratch = scratch; this.wallT = 0; this.gliding = false; this.trick = 0; this.cueSent = false; this.walkedIn = this.state === 'ground'; this.foot.copy(this.pos); this.climb0 = this.climbV; this.set('climb'); env.emit({ t: 'climb-start', cat: this.index });
  }

  private climb(inp: CatInput, dt: number, env: CatEnv, jumpEdge: boolean): void {
    const W = env.world; this.wallT += dt; const n = this.wallN;
    if (this.wallScratch && inp.throttle > 0.1) this.climbV = approach(this.climbV, T.climbScratch * (this.boostT > 0 ? 1.4 : 1), 40 * dt); else this.climbV -= T.climbGravity * (this.climbV < 0 ? 0.8 : 1) * dt; if (this.climbV < -T.slideMax) this.climbV = -T.slideMax;
    b.crossVectors(this.up, n); // to the cat's right when facing the wall
    this.pos.addScaledVector(this.up, this.climbV * dt); const sx = this.steer * 7 * dt; if (sx !== 0) { c.copy(this.pos).addScaledVector(this.up, T.chest); d.copy(b).multiplyScalar(Math.sign(sx)); if (!W.ray(c, d, T.body + Math.abs(sx), hit)) this.pos.addScaledVector(b, sx); }
    if (this.mover >= 0) this.pos.add(W.carry(this.mover, this.pos, e));
    this.h.copy(n).negate();
    const L = this.wallLedge(n, T.reach + 0.3, env), over = this.out > 0;
    // a ledge is coming up: presses become vaults
    if (L > 0 && this.climbV > 0) { const eta = over ? 0 : Math.max(0, (L - 1.2) / Math.max(4, this.climbV)); this.ledgeEta = eta; if (!this.cueSent) { this.cueSent = true; env.emit({ t: 'ledge-cue', cat: this.index, pos: this.ledgeTo.clone(), eta }); } } else { this.ledgeEta = -1; if (this.climbV > 6) { saved.copy(this.pos); const far = this.climbV * 0.2, near = Math.min(far, T.reach); this.pos.addScaledVector(this.up, near); let seen = this.wallLedge(n, T.reach, env) > 0; if (!seen && far > near) { this.pos.copy(saved).addScaledVector(this.up, far); seen = this.wallLedge(n, T.reach, env) > 0; } if (seen) this.ledgeEta = 0.2; this.pos.copy(saved); } }
    if (jumpEdge && this.ledgeEta >= 0) { this.vaultArm = 0; this.jumpUsed = true; }
    else if (this.ledgeEta < 0 && this.jumpAge < 0.15 && !this.jumpUsed) {
      if (this.walkedIn && this.stateT < 0.25 && inp.throttle > 0.3) this.jumpUsed = true; // the leap at the wall, pressed a moment too late: nobody wants to be thrown off it for that
      else if (this.stateT > 0.07) { if (inp.brake > 0.5 || !this.astray(n, env)) { this.kick(env); return; } if (this.upOrOn(n, env)) return; } // with the brake one gets off any wall
    }
    if (L > 0 && (over || ((L < 1.2 || this.climbV < 3.5) && L <= T.reach))) { this.grab(L, this.entry, env, this.out); return; }
    // stay on the wall
    c.copy(this.pos).addScaledVector(this.up, T.chest); d.copy(n).negate(); const low = !W.ray(c, d, T.body + 0.9, hit);
    if (low) { c.addScaledVector(this.up, -0.8); if (!W.ray(c, d, T.body + 0.9, hit)) {
      if (this.climbV < 0) { this.vel.copy(this.up).multiplyScalar(this.climbV); this.startAir('fall'); this.lastWall.copy(n); this.wallLock = 0.6; return; } // slid down to where the wall ends, above a doorway: drop, and walk in
      this.vel.copy(this.up).multiplyScalar(this.climbV).addScaledVector(this.h, 5); this.startAir('fall'); this.wallLock = 0.1; return; } }
    e.copy(hit.n); flatten(e, this.up).normalize(); if (e.dot(n) > 0.3) n.lerp(e, damp(25, dt)).normalize(); this.wallScratch = hit.surf.type === 'scratch'; this.mover = hit.mover; this.pos.addScaledVector(n, (T.body - hit.t) * damp(22, dt));
    c.copy(this.pos).addScaledVector(this.up, T.chest); const roof = this.climbV > 0 && W.ray(c, this.up, T.body + 0.35, hit); if (roof) this.climbV = 0;
    this.roofT = roof && this.wallScratch ? this.roofT + dt : 0; // a carpet that ends under a ceiling: the claws alone would hold the cat there for ever
    // back on the floor, or tired
    c.copy(this.pos).addScaledVector(this.up, 1); e.copy(this.up).negate(); if (this.climbV < 0 && W.ray(c, e, 1.03, hit) && hit.n.dot(this.up) > 0.6) { this.vel.set(0, 0, 0); this.land(-5, env); this.spd = 0; this.entry = 0; return; }
    if (hit.surf.type === 'slick' || inp.brake > 0.5 || this.roofT > 0.3 || (this.climbV <= -T.slideMax + 0.01 && this.stateT > 2.2)) { if (this.roofT > 0.3) { this.trapped = this.clock - this.roofAt < 6; this.roofAt = this.trapped ? -9 : this.clock; } this.roofT = 0; this.vel.copy(n).multiplyScalar(4); this.startAir('fall'); this.lastWall.copy(n); this.wallLock = 0.6; }
  }

  /** On its way down a bare wall, all its swing used up. */
  get sliding(): boolean { return this.state === 'climb' && !this.wallScratch && this.climbV <= 0; }
  /** Would a jump off this wall be a jump back, with no other wall behind it to jump on from? Sets `way`. */
  private astray(n: Vector3, env: CatEnv, most?: number): boolean { if (!env.against?.(this.index, n, this.way, most)) return false; c.copy(this.pos).addScaledVector(this.up, T.chest + 2.5); return !env.world.ray(c, n, 14, hit) || hit.n.dot(this.up) > 0.5; }
  private way = new Vector3(); private roofT = 0; private roofAt = -9; /** The same carpet has ended under the same ceiling twice now. */ trapped = false;
  /** How much further up this wall a cat gets that came at it at full speed, and whether there is an edge up there. */
  private left(): number { return Math.max(0, Math.max(this.climbable(), this.climb0 ** 2 / (2 * T.climbGravity)) - a.copy(this.pos).sub(this.foot).dot(this.up)); }
  private climbable(): number { return Math.min(T.climbMax, this.par.top * T.climbShare) ** 2 / (2 * T.climbGravity); }
  /** The press for a vault, but too early: the cat gives itself a push up the wall, and if the edge comes at once it is a vault after all. Where there is no edge, it jumps on along the wall, the way the course goes, or, if the course does not go on there either, off it like off any other. */
  private upOrOn(n: Vector3, env: CatEnv): boolean {
    const rest = this.left(), roof = env.world.ray(c.copy(this.pos).addScaledVector(this.up, T.chest), this.up, 1.5, hit) && !hit.surf.oneWay; if (roof || (!this.wallScratch && this.findLedge(e.copy(n).negate(), 0.55, rest + T.reach, env) < 0)) { // on a carpet one always gets further up, except under a ceiling
      f.copy(this.way); flatten(f, n); if (f.length() < 0.45) { this.kick(env); return true; }
      this.jumpUsed = true; this.vaultArm = 0; this.way.copy(f).normalize(); this.vel.copy(this.way).multiplyScalar(T.kickOut).addScaledVector(n, 5).addScaledVector(this.up, T.kickUp * (this.par.jump / T.jump)); this.h.copy(this.way); this.lastWall.copy(n); this.wallLock = 0.3; this.entry = 0; this.startAir('kick'); env.emit({ t: 'jump', cat: this.index, kind: 'kick' }); return true;
    }
    this.jumpUsed = true; this.vaultArm = 0;
    const v = Math.min(T.kickUp, Math.sqrt(2 * T.climbGravity * rest)); if (v > this.climbV + 1 && !this.wallScratch) { this.climbV = v; env.emit({ t: 'jump', cat: this.index, kind: 'wall' }); } return false;
  }

  private kick(env: CatEnv): void {
    this.jumpUsed = true; const n = this.wallN; this.vel.copy(n).multiplyScalar(T.kickOut).addScaledVector(this.up, T.kickUp * (this.par.jump / T.jump)); b.crossVectors(this.up, n); this.vel.addScaledVector(b, -this.steer * 6); this.h.copy(n); this.lastWall.copy(n); this.wallLock = 0.3; this.entry = Math.max(this.entry * 0.85, 16); this.startAir('kick'); this.style(0.05, env); env.emit({ t: 'jump', cat: this.index, kind: 'kick' });
  }

  private grab(height: number, entrySpeed: number, env: CatEnv, swing = 0): void {
    this.ledgeFrom.copy(this.pos); this.mover = this.ledgeUp; this.h.copy(this.ledgeTo).sub(this.pos); flatten(this.h, this.up); if (swing > 0 || this.h.lengthSq() < 1e-6) this.h.copy(this.wallN).negate(); this.h.normalize();
    this.entry = Math.max(entrySpeed, 8); this.mantleT = 0; this.mantlePerfect = false; this.mantleDur = lerp(T.mantleMin, T.mantleMax, clamp01((height - 0.6) / 1.5)); this.gliding = false; this.trick = 0; this.tricks = 0; this.wallSide = 0; this.set('mantle'); this.swing = swing; this.stats.vaults++;
    if (this.vaultArm < this.par.vaultWindow && this.mash < 2.4) this.perfect(env); else env.emit({ t: 'mantle', cat: this.index, perfect: false, pos: this.ledgeTo.clone() });
  }

  private perfect(env: CatEnv): void { this.mantlePerfect = true; this.mantleDur = this.mantleT + T.vaultTime; this.stats.purrfect++; this.style(0.14, env); env.emit({ t: 'mantle', cat: this.index, perfect: true, pos: this.ledgeTo.clone() }); }

  private mantle(dt: number, env: CatEnv, jumpEdge: boolean): void {
    if (this.mover >= 0) { env.world.carry(this.mover, this.ledgeTo, b); this.ledgeTo.add(b); this.ledgeFrom.add(b); }
    this.mantleT += dt; if (jumpEdge && !this.mantlePerfect && this.mantleT < this.par.vaultWindow * 0.95 && this.mash < 2.4) { this.jumpUsed = true; this.perfect(env); }
    const k = clamp01(this.mantleT / this.mantleDur), upK = smooth(Math.min(1, k * 1.45)), inK = smooth(Math.max(0, (k - 0.35) / 0.65)); a.copy(this.ledgeTo).sub(this.ledgeFrom); const rise = a.dot(this.up); flatten(a, this.up); this.pos.copy(this.ledgeFrom).addScaledVector(this.up, rise * upK).addScaledVector(a, inK); if (this.swing > 0) this.pos.addScaledVector(this.h, -this.swing * Math.sin(Math.PI * Math.min(1, k * 1.15)));
    if (k < 1) return;
    this.pos.copy(this.ledgeTo); const exit = this.mantlePerfect ? Math.max(this.entry, this.par.top * 0.92) : Math.min(this.entry, this.par.top * T.mantleExit); this.spd = exit; this.vel.copy(this.h).multiplyScalar(exit); this.nrm.copy(this.up); this.entry = 0; this.jumpUsed = true; this.set('ground'); this.surf = { type: 'road' }; this.ledgeEta = -1; this.cueSent = false;
    if (this.mantlePerfect) { const [m, s] = T.boost.vault; this.boost('vault', m, s, 1, env); }
  }

  // ----------------------------------------------------------------------------------------------- rails

  /** The point of a rail nearest to the cat (its number), or -1 if it is further off than about `most`. */
  private nearest(r: RailData, env: CatEnv, most: number): number {
    const P = r.points, step = 6; let best = Infinity, n = -1; lp.copy(this.pos); if (r.mover !== undefined) { const mv = env.world.movers[r.mover]; lp.sub(mv.pos).applyQuaternion(mv.inv); } // where the cat is, as the rail sees it
    for (let i = 0; i < P.length; i += step) { const dd = P[i].distanceToSquared(lp); if (dd < best) { best = dd; n = i; } }
    if (best > (step * r.spacing + most) ** 2) return -1; const lo = Math.max(0, n - step), hi = Math.min(P.length - 1, n + step); best = Infinity; for (let i = lo; i <= hi; i++) { const dd = P[i].distanceToSquared(lp); if (dd < best) { best = dd; n = i; } } return n;
  }

  private catchRail(env: CatEnv): boolean {
    for (const r of env.rails) {
      const i = this.nearest(r, env, 2); if (i < 0) continue; const mv = r.mover !== undefined ? env.world.movers[r.mover] : null;
      rp.copy(r.points[i]); rt.copy(r.tangents[i]); f.copy(this.vel); if (mv) { rp.applyQuaternion(mv.quat).add(mv.pos); rt.applyQuaternion(mv.quat); f.sub(env.world.velocity(r.mover!, rp, b)); }
      if (r === this.lastRail && this.railLock > -0.35 && (this.vel.dot(this.up) - Math.max(0, this.vel.dot(rt) * rt.dot(this.up)) /* a rope that climbs comes up to meet the paws */ > -2 || Math.abs(this.steer) > T.railLean)) continue; // whoever has let go of it with the stick over does not want it back
      a.copy(this.pos).sub(rp); const vert = a.dot(this.up); flatten(a, this.up); if (vert < -0.55 || vert > 0.9 || a.length() > T.railSnap) continue;
      const along = f.dot(rt), sp = b.copy(f).addScaledVector(this.up, -f.dot(this.up)).length(); if (sp > 4 && Math.abs(along) < sp * 0.45) continue;
      this.board(r, i * r.spacing, along >= 0 ? 1 : -1, env); return true;
    }
    return false;
  }
  /** On to rail `r` at `s`, that `way`: `rt` is its direction, `f` how fast the cat comes along, seen from there. */
  private board(r: RailData, s: number, way: number, env: CatEnv): void {
    const along = f.dot(rt), sp = b.copy(f).addScaledVector(this.up, -f.dot(this.up)).length();
    this.rail = r; this.railS = s; this.railDir = way; this.spd = Math.max(Math.abs(along), sp * 0.9, this.held ? this.par.top * T.mantleExit : 0 /* something was in the way */); this.gliding = false; const n = this.bigAir || r !== this.lastRail ? this.tricks : 0 /* up and down on the same rail is flat road */, mid = this.trick > 0.06; if (this.trick > 0) this.jumpUsed = true; /* that press was for the trick, not for hopping off */ this.trick = 0; this.tricks = 0; this.set('rail'); env.emit({ t: 'rail-on', cat: this.index }); if (n > 0 && !mid) { const [m, t] = T.boost.trick[Math.min(n, 3) - 1]; this.boost('trick', m, t, Math.min(n, 3), env); }
  }

  // Whoever hops on a rail means to come down on a rail. So the rail holds the hop that is for it: that is as high and as long as any other leap, but it turns where the rail turns, and drifts over it in time. `choose` says which rail that is, and when a
  // hop lets go. Whoever comes falling from elsewhere, more or less along a rail, is drawn to it a little in the last moments (`seek`).

  /** Held by a rail: the stick does not turn this flight, and no wall or ledge catches it. */
  private get held(): boolean { return this.aim !== null && this.pull >= T.railPull; }
  private take(r: RailData, s: number, way: number, pull: number): void { this.aim = r; this.aimS = s; this.aimDir = way; this.pull = pull; }

  /** Rail `r` at `s` for a cat that goes `way` along it, as the world sees it. Beyond its ends it goes on straight. Returns how much of its direction is level (1 = all of it). */
  private railAt(r: RailData, s: number, way: number, env: CatEnv): number {
    const n = r.points.length, on = r.closed ? ((s % r.length) + r.length) % r.length : clamp(s, 0, r.length), x = on / r.spacing, i = Math.min(n - 1, Math.floor(x)), j = r.closed ? (i + 1) % n : Math.min(n - 1, i + 1);
    rAt.copy(r.points[i]).lerp(r.points[j], x - i); rTan.copy(r.tangents[i]).lerp(r.tangents[j], x - i).normalize(); if (!r.closed) rAt.addScaledVector(rTan, s - on); rTan.multiplyScalar(way); rVel.set(0, 0, 0);
    if (r.mover !== undefined) { const m = env.world.movers[r.mover]; rAt.applyQuaternion(m.quat).add(m.pos); rTan.applyQuaternion(m.quat); env.world.velocity(r.mover, rAt, rVel); }
    const flat = flatten(rFwd.copy(rTan), this.up).length(); if (flat > 0.2) rFwd.divideScalar(flat); else flatten(rFwd.copy(this.h), this.up).normalize(); /* straight up or down */ rOut.crossVectors(rFwd, this.up); return Math.max(0.25, flat);
  }
  /** How high rail `r` is at `s`, and how steep, for whom `rUp` is up. */
  private highAt(r: RailData, s: number): number { const n = r.points.length, on = r.closed ? ((s % r.length) + r.length) % r.length : clamp(s, 0, r.length), x = on / r.spacing, i = Math.min(n - 1, Math.floor(x)), y = r.points[i].dot(rUp); return y + (r.points[r.closed ? (i + 1) % n : Math.min(n - 1, i + 1)].dot(rUp) - y) * (x - i) + (r.closed ? 0 : (s - on) * r.tangents[i].dot(rUp)); }
  private steepAt(r: RailData, s: number): number { const n = r.points.length, i = Math.round(s / r.spacing); return r.tangents[r.closed ? ((i % n) + n) % n : clamp(i, 0, n - 1)].dot(rUp); }

  /** Seconds until a flight that starts `z` above rail `r` at `s` and keeps over it, `va` fast, has come down to it (at `meetS`), or -1: it ends before that (after `meetT`), or is too high. Ask `railAt` first. */
  private meets(r: RailData, s: number, way: number, z: number, va: number, vu: number, env: CatEnv, cut = !this.pJump): number {
    rUp.copy(this.up); if (r.mover !== undefined) rUp.applyQuaternion(env.world.movers[r.mover].inv); const lift = rVel.dot(this.up), step = 0.04, g0 = T.gravity * this.heft; let y = this.highAt(r, s);
    for (let k = 1; k < 64; k++) {
      const v = vu, was = z; vu = Math.max(vu - g0 * (vu > 0 && cut ? T.jumpCut : this.gliding ? T.glideGravity : 1) * step, this.gliding ? -T.glideFall : -T.terminal); s += (way * va * step) / Math.sqrt(Math.max(0.06, 1 - this.steepAt(r, s) ** 2));
      const high = this.highAt(r, s); z += ((v + vu) / 2 - lift) * step - (high - y); y = high; this.meetS = s; this.meetT = k * step;
      if (z <= 0 && z < was) { if (was < -0.3) return -1; this.meetT = Math.max(0, this.meetT - (step * z) / (z - was)); return !r.closed && (s < 0 || s > r.length) ? -1 : this.meetT; }
      if (!r.closed && (way > 0 ? s > r.length : s < 0)) return -1;
    }
    return -1;
  }

  /** How is this flight placed for rail `r`, with the button let go now (`cut`) or not? False: it does not come down there. */
  private gauge(r: RailData, env: CatEnv, vu: number, cut = !this.pJump): boolean {
    const i = this.nearest(r, env, 12); if (i < 0) return false; this.railAt(r, i * r.spacing, 1, env); const way = b.copy(this.vel).sub(rVel).dot(rFwd) >= 0 ? 1 : -1; let flat = this.railAt(r, i * r.spacing, way, env);
    const s = i * r.spacing + (way * a.copy(this.pos).sub(rAt).dot(rFwd)) / flat; flat = this.railAt(r, s, way, env); a.copy(this.pos).sub(rAt); b.copy(this.vel).sub(rVel); G.s = s; G.way = way; G.x = a.dot(rOut); G.v = b.dot(rOut); G.va = b.dot(rFwd);
    G.t = this.meets(r, s, way, a.dot(this.up), G.va, vu, env, cut); if (G.t < 0 || (!r.closed && (way > 0 ? r.length - this.meetS : this.meetS) < 2)) return false; const t = Math.max(0.1, G.t), x = (6 * G.x) / (t * t); G.need = Math.max(Math.abs(x + (4 * G.v) / t), Math.abs(x + (2 * G.v) / t)); G.rise = way * this.steepAt(r, this.meetS); return true;
  }

  /** The next rail on that side, if this flight can get there. */
  private beside(side: number, most: number, env: CatEnv, sp: number, vu: number): boolean {
    let found: RailData | null = null, s = 0, way = 1, to = 0; for (let late = this.pJump && vu > 0 ? 0 : 1; late < 2 && !found; late++) for (const r of env.rails) { if (!this.gauge(r, env, vu, late > 0) || (G.need > T.railPull * (most > T.railLane ? 1 : 1.6) && G.rise < 0.3 /* a rope that climbs takes him along, see `follow` */) || G.va < sp * 0.75 || -G.x * side < 0.5 || -G.x * side > most) continue; most = -G.x * side; found = r; s = G.s; way = G.way; to = this.meetS; }
    if (!found) return false; this.railAt(found, to, way, env); if (env.world.blocked(a.copy(this.pos).addScaledVector(this.up, 1.6), b.copy(rAt).addScaledVector(this.up, 1.6), hit)) return false; /* there is a wall in between */ this.take(found, s, way, T.railPull); return true;
  }

  /** Which rail is this hop for? Its own, as long as nobody steers. With the stick to one side the next one there. And if there is none it lets go, provided that there is something to come down on, however long the button stays down, and also if the stick
   *  is let go again at once: nobody hops into the sea on purpose. Until that is certain it stays with its rail. Asked when the hop begins, whenever stick or button change their mind, and now and then. Returns how fast it goes on. */
  private choose(dt: number, env: CatEnv, sp: number, vu: number): number {
    const calm = this.leanT > 0 && this.pressed === this.pJump, home = this.hop!; if ((this.lookT -= dt) > 0 && calm) return sp;
    if (calm && !this.aim) { this.lookT = T.railLook; if (this.gauge(home, env, vu) && Math.abs(this.beyond(home, env, sp) + this.veer * G.t) < T.railSnap) this.back(home); return sp; } // it has let go; but if something in the way sends it back over its rail, the rail has it again
    const lean = this.lean, first = this.airT < 0.02, was = sp; this.pressed = this.pJump; this.grip = 1; this.lookT = lean !== 0 && this.leanT < T.railMean ? T.railMean - this.leanT + dt / 2 /* by then it is no mere touch */ : T.railLook;
    if (lean !== 0) {
      if (this.aim && this.aim !== home && this.leanT > 0) return sp; // on its way to the next one
      rH.copy(this.h); let side = this.due ? T.railSide * this.steer : 0; if (first) sp = this.nudge(side, sp, vu); if (this.beside(lean, T.railLane, env, sp, vu)) { this.due = false; return sp; }
      if (!first && side) sp = this.nudge(side, sp, vu); const more = this.short(lean, first ? 0 : 0.05, env, sp, vu); if (more > 0 && more < T.railOver) { side += more * lean; sp = this.nudge(more * lean, sp, vu); }
      const off = more < T.railOver && this.leaves(env, sp, vu); if (off) { this.due = false; this.lookT = T.railLook; } else { this.h.copy(rH); sp = was; if (first) sp = this.nudge(T.railSide * this.steer, sp, vu); }
      if (first) { if (off) return sp; if (this.beside(lean, T.railReach, env, sp, vu)) { this.due = false; return sp; } }
      this.h.copy(rH); sp = was; this.vel.copy(this.h).multiplyScalar(sp).addScaledVector(this.up, vu); if (off) { this.veer = side; return sp; } if (!first && this.beside(lean, T.railReach, env, sp, vu)) return sp;
    } else if (this.aim === home) { if (this.sails(env, sp, vu)) this.aim = null; return sp; }
    else if (this.aim || this.sure(env, sp, vu, 0)) return sp;
    if (this.aim !== home) { this.aim = null; if (this.gauge(home, env, vu)) this.back(home); }
    return sp;
  }
  private back(r: RailData): void { if (G.need < T.railPull * 1.6) { this.take(r, G.s, G.way, T.railPull); this.veer = 0; } }
  /** Sideways speed. */
  private nudge(k: number, sp: number, vu: number): number { b.crossVectors(this.h, this.up); this.h.multiplyScalar(sp).addScaledVector(b, k); sp = this.h.length(); this.h.divideScalar(sp || 1); this.vel.copy(this.h).multiplyScalar(sp).addScaledVector(this.up, vu); return sp; }
  /** How much faster sideways has it to go if it is to come down past its own rail? Nobody falls through a rail. */
  private short(lean: number, late: number, env: CatEnv, sp: number, vu: number): number { return this.gauge(this.hop!, env, vu) ? Math.max(0, T.railWide * 0.7 - this.beyond(this.hop!, env, sp) * lean) / Math.max(0.1, G.t - late) : 0; }
  /** How far right of rail `r` will this flight be by the time it is down there, the stick as it is and the rail as it bends? Ask `gauge` first. */
  private beyond(r: RailData, env: CatEnv, sp: number): number { this.railAt(r, this.meetS, G.way, env); return a.copy(this.pos).addScaledVector(this.h, sp * G.t).addScaledVector(b.crossVectors(this.h, this.up), 0.5 * sp * T.airTurn * this.par.turn * this.steer * G.t * G.t).addScaledVector(rVel, -G.t).sub(rAt).dot(rOut); }
  /** Lets go of the rail if there is something to come down on. The stick then turns the hop only as far as that is so. */
  private leaves(env: CatEnv, sp: number, vu: number): boolean {
    if (this.leanT < T.railMean && !this.sure(env, sp, vu, 0)) return false; for (const grip of GRIPS) if (this.sure(env, sp, vu, this.steer * grip)) { this.aim = null; this.grip = grip; return true; } return false;
  }
  private sure(env: CatEnv, sp: number, vu: number, stick: number): boolean { return this.finds(env, sp, vu, stick, !this.pJump) && (vu <= 0 || !this.pJump || this.gliding || this.finds(env, sp, vu, stick, true)); }
  /** Spread out for a good while, over a rail that turns off, and there is something to glide to straight ahead: that is meant. */
  private sails(env: CatEnv, sp: number, vu: number): boolean {
    if (this.spread < T.railSail) return false; this.railAt(this.aim!, this.aimS, this.aimDir, env); a.copy(this.pos).sub(rAt); const t = this.meets(this.aim!, this.aimS, this.aimDir, a.dot(this.up), sp, vu, env); if (t < 0) return false;
    this.railAt(this.aim!, this.meetS, this.aimDir, env); a.copy(this.pos).addScaledVector(this.h, sp * t).sub(rAt); return flatten(a, this.up).length() > T.railWide && this.finds(env, sp, vu, 0, false);
  }

  /** Does this flight, with the stick held like that and the button let go now (`cut`) or not, come down on something to stand on, to run along or to climb? A post is nothing of the kind, nor is a place from where nobody gets on. */
  private finds(env: CatEnv, sp: number, vu: number, stick: number, cut: boolean): boolean {
    const step = 0.1, g0 = T.gravity * this.heft, turn = -stick * (this.gliding ? T.glideTurn : T.airTurn) * this.par.turn * step, flip = this.trick > 0 && !this.free ? (1 - this.trick) * T.trickTime : 0; c.copy(this.pos).addScaledVector(this.up, 0.6); e.copy(this.h);
    for (let k = 0; k < 26; k++) {
      const v = vu; vu = Math.max(vu - g0 * (vu > 0 && cut ? T.jumpCut : this.gliding ? T.glideGravity : 1) * step, this.gliding ? -T.glideFall : -T.terminal); e.applyQuaternion(q1.setFromAxisAngle(this.up, k * step < flip ? turn * T.trickSteer : turn)); d.copy(e).multiplyScalar(sp).addScaledVector(this.up, (v + vu) / 2); const far = d.length() || 1; d.divideScalar(far);
      if (!env.world.ray(c, d, far * step, hit)) { c.addScaledVector(d, far * step); if (c.y < env.killY) return false; continue; }
      const s = hit.surf.type, n = hit.n.dot(this.up); if (s === 'water' || s === 'kill') return false; if (n > 0.45) return this.roomy(sp, env) && (env.leads ? env.leads(this.index, hit.p) : true); c.copy(hit.p).addScaledVector(hit.n, 0.6);
      if (n > -0.45 && s !== 'slick' && (vu > -30 || hit.n.dot(e) < -0.8)) { if (s === 'scratch' || hit.surf.kick || !this.slim(c, flatten(b.copy(hit.n), this.up).normalize(), env)) return env.leads ? env.leads(this.index, hit.p) : true; c.copy(hit.p).addScaledVector(d, 2); continue; }
      if (n < -0.45) vu = Math.min(vu, 0); else { flatten(e.addScaledVector(hit.n, -e.dot(hit.n)), this.up); if (e.lengthSq() > 0.02) e.normalize(); else sp = 0; } // along it, or down from under it
    }
    return false;
  }

  /** Is the floor at `hit` big enough: does a flight not come down just beside it after all, and does the cat still have something under its paws (or a wall in front of it) a moment later? `e` = which way it goes. */
  private roomy(sp: number, env: CatEnv): boolean {
    const W = env.world; g.crossVectors(e, this.up); f.copy(hit.p).addScaledVector(this.up, 1.2); const on = Math.max(1.2, sp * (this.leanT < T.railMean * 2 ? T.railRoom : 0.1)) /* whoever keeps the stick over right through a hop surely means it */, wall = W.ray(f, e, on, hit3); d.copy(this.up).negate();
    for (let k = wall ? 1 : 0; k < 4; k++) if (!W.ray(f.copy(hit.p).addScaledVector(this.up, 1.2).addScaledVector(k < 2 ? e : g, k === 0 ? on : k === 2 ? 1.2 : -1.2), d, k ? 2.6 : 5, hit3) || hit3.surf.type === 'water' || hit3.surf.type === 'kill') return false; return true;
  }

  /** Somebody who comes falling, more or less along a rail and not much beside it: it draws him in. Not where there is a floor close under it, unless he steers that way: then he may just as well mean the floor. */
  private seek(dt: number, env: CatEnv, sp: number, vu: number): void {
    if ((this.seekT -= dt) > 0) return; this.seekT = T.railLook / 2; if (sp < 8) return; let least: number = T.railWide, found: RailData | null = null, s = 0, way = 1;
    for (const r of env.rails) {
      if (r === this.hop || (r === this.lastRail && this.railLock > -0.35) || !this.gauge(r, env, vu) || G.t > T.railSoon * 2 || G.va < sp * 0.8) continue;
      const miss = this.beyond(r, env, sp), by = Math.abs(miss), to = -this.steer * Math.sign(miss); if (by >= least || to < -T.railLean || by - T.railNear > 0.5 * T.railDraw * (G.t + 0.06) ** 2 /* too late for that */) continue; if (G.t > T.railSoon) { least = by; found = null; continue; } // that one is further down, but it is the one he is on his way to
      if (to < T.railLean) { this.railAt(r, this.meetS, G.way, env); d.copy(this.up).negate(); if (env.world.ray(rAt.addScaledVector(this.up, 0.3), d, 3.8, hit) && hit.surf.type !== 'water' && hit.surf.type !== 'kill') continue; const gs = G.s, gw = G.way; if (by > T.railNear && this.finds(env, sp, vu, this.steer, !this.pJump)) continue; G.s = gs; G.way = gw; }
      least = by; found = r; s = G.s; way = G.way;
    }
    if (found) this.take(found, s, way, T.railDraw);
  }

  /** The post a rail rests on does not stop anybody who rides on it, so it does not stop him in the middle of a hop either. */
  private passes(env: CatEnv): boolean { for (const on of [0, 1.2]) { this.railAt(this.aim!, this.aimS + this.aimDir * on, this.aimDir, env); if (env.world.sphere(a.copy(rAt).addScaledVector(this.up, T.chest), T.body, this.up, -0.5, 0.6, hit2) && hit2.n.dot(wallHit.n) > 0.5) return true; } return false; }
  /** Does the rail go through this wall here, by a hole that the hop has missed? A wall it only runs along behind is no such thing. */
  private under(n: Vector3, env: CatEnv): boolean { const r = this.aim!, s = this.aimS + this.aimDir * 3; if (!r.closed && (s < 0 || s > r.length)) return false; this.railAt(r, s, this.aimDir, env); if (rAt.sub(wallHit.p).dot(n) >= 0) return false; this.railAt(r, s - this.aimDir * 6, this.aimDir, env); return rAt.sub(wallHit.p).dot(n) > 0; }
  /** Then it ends there and drops on to the rail. */
  private halt(n: Vector3, env: CatEnv): false {
    this.railAt(this.aim!, this.aimS, this.aimDir, env); this.pos.addScaledVector(rFwd, -(T.body - wallHit.t + 1e-4) / Math.max(0.3, Math.abs(n.dot(rFwd)))); const vu = this.vel.dot(this.up), sp = this.vel.dot(rFwd); if (sp > 16) env.emit({ t: 'bonk', cat: this.index, force: clamp01(sp / 48) });
    this.vel.copy(flatten(rVel, this.up)).addScaledVector(this.up, vu); return false;
  }

  /** One tick of a flight that a rail holds or draws: along it as it runs, and over it by the time it comes down. */
  private follow(dt: number, env: CatEnv, vu: number): void {
    const r = this.aim!, held = this.held; let flat = this.railAt(r, this.aimS, this.aimDir, env); a.copy(this.vel).sub(rVel); const va = a.dot(rFwd), v = a.dot(rOut); // along it and across it, as things were a tick ago
    this.aimS += (this.aimDir * clamp(a.copy(this.pos).sub(rAt).dot(rFwd), -4, 4)) / flat; g.copy(rFwd); flat = this.railAt(r, this.aimS, this.aimDir, env); a.copy(this.pos).sub(rAt); const x = a.dot(rOut), z = a.dot(this.up), across = held && r !== this.hop && Math.abs(x) > 0.9 && z < 0.05; if (across) vu = Math.max(vu, rVel.dot(this.up) + (va * rTan.dot(this.up)) / flat); // not over the next one yet: as long as that takes it keeps up with a rope that climbs faster than cats leap
    if ((!r.closed && (this.aimDir > 0 ? this.aimS >= r.length : this.aimS <= 0)) || rFwd.dot(g) < 0.9) { if (r === this.hop) this.hop = null; this.aim = null; return; } // here it ends, and the cat flies on
    if (!held && this.steer * Math.sign(x) > T.railLean && Math.abs(x) > 0.4) { this.aim = null; return; } // no, thank you
    const t = this.meets(r, this.aimS, this.aimDir, z, va, vu, env), left = across ? 0.25 : clamp(t < 0 ? Math.max(0.25, this.meetT) : t, 0.07, 0.6), out = v + clamp((-6 * x) / (left * left) - (4 * v) / left, -this.pull, this.pull) * dt;
    b.copy(rFwd).multiplyScalar(va).addScaledVector(rOut, out).add(flatten(rVel, this.up)); if (!held) { b.sub(flatten(a.copy(this.vel), this.up)); const k = b.length(), most = this.pull * dt; if (k > most) b.multiplyScalar(most / k); b.add(a); }
    this.vel.copy(b).addScaledVector(this.up, vu); if (va > 2) this.h.copy(b).normalize();
  }
  /** Is it down there, no more than `low` above the rail? */
  private touch(env: CatEnv, vu: number, low = 0.1): boolean {
    const r = this.aim!; let flat = this.railAt(r, this.aimS, this.aimDir, env); const s = this.aimS + (this.aimDir * a.copy(this.pos).sub(rAt).dot(rFwd)) / flat; if (!r.closed && (s < 0 || s > r.length)) return false; flat = this.railAt(r, s, this.aimDir, env);
    a.copy(this.pos).sub(rAt); f.copy(this.vel).sub(rVel); const z = a.dot(this.up); if (z > low || f.dot(this.up) > (f.dot(rFwd) * rTan.dot(this.up)) / flat) return false; if (flatten(a, this.up).length() > (!this.held ? T.railNear : r === this.hop ? T.railWide : 0.9)) { if (z < -0.9) { this.aim = null; if (r === this.hop) this.hop = null; } return false; }
    rt.copy(rTan).multiplyScalar(this.aimDir); this.board(r, s, this.aimDir, env); return true;
  }

  private onRail(inp: CatInput, dt: number, env: CatEnv): void {
    const r = this.rail!; const max = this.maxSpeed(false) * T.railSpeed; if (inp.brake > 0.1) this.spd = Math.max(5, this.spd - 34 * dt); else this.spd = this.spd < max ? Math.min(max, this.spd + (this.boostT > 0 ? T.boostAccel : 20) * dt) : approach(this.spd, max, T.overspeedDrag * dt);
    const fresh = this.stateT < 0.12; if (fresh) { this.railAt(r, this.railS, this.railDir, env); e.copy(this.pos).addScaledVector(rVel, dt).sub(rAt); } // just caught: how far beside it he still is
    this.railS += this.spd * this.railDir * dt; this.stats.rail += this.spd * dt; this.style(dt * 0.085, env); let end = false;
    if (r.closed) this.railS = ((this.railS % r.length) + r.length) % r.length; else if (this.railS <= 0 || this.railS >= r.length) { end = true; this.railS = clamp(this.railS, 0, r.length); }
    const x = this.railS / r.spacing, n = r.points.length, i = Math.min(n - 1, Math.floor(x)), j = r.closed ? (i + 1) % n : Math.min(n - 1, i + 1), k = x - i; a.copy(r.points[i]).lerp(r.points[j], k); c.copy(r.tangents[i]).lerp(r.tangents[j], k).normalize().multiplyScalar(this.railDir);
    const mv = r.mover !== undefined ? env.world.movers[r.mover] : null; f.set(0, 0, 0); if (mv) { a.applyQuaternion(mv.quat).add(mv.pos); c.applyQuaternion(mv.quat); env.world.velocity(r.mover!, a, f); } // f = how fast the rail itself is going
    this.pos.copy(a); if (fresh) this.pos.addScaledVector(e, 1 - damp(28, dt) * Math.min(1, T.railNear / e.length()) /* from further off it slides over, it does not jump */); this.h.copy(c); // on rails the heading may point up or down
    if (this.jumpAge < T.buffer && !this.jumpUsed) { // hop off (see `choose`)
      this.jumpUsed = true; this.vel.copy(c).multiplyScalar(this.spd); const vu = Math.max(0, this.vel.dot(this.up)); flatten(this.vel, this.up); flatten(this.h, this.up).normalize(); this.vel.addScaledVector(this.up, this.par.jump * 0.95 + vu * 0.4).add(f); this.lastRail = r; this.railLock = this.spd * c.dot(this.up) > 6 ? 0.18 : 0.25 /* a steep one is there again sooner */; this.startAir('rail'); this.hop = r; this.due = true; this.take(r, this.railS, this.railDir, T.railPull); env.emit({ t: 'rail-off', cat: this.index }); env.emit({ t: 'jump', cat: this.index, kind: 'rail' }); return;
    }
    if (end) { this.vel.copy(c).multiplyScalar(this.spd).addScaledVector(this.up, 3).add(f); flatten(this.h, this.up).normalize(); this.lastRail = r; this.railLock = 0.4; this.startAir('fall'); this.coyote = T.coyote; env.emit({ t: 'rail-off', cat: this.index }); }
  }

  // ------------------------------------------------------------------------------------- misadventures

  private stunned(dt: number, env: CatEnv): void {
    this.stunT -= dt; const W = env.world; let vu = this.vel.dot(this.up); vu = Math.max(vu - T.gravity * this.heft * dt, -T.terminal); flatten(this.vel, this.up); const grounded = this.nrmHit(env, vu, dt); if (this.state !== 'stun') return; /* into the water */ this.vel.multiplyScalar(1 - damp(grounded ? 2.6 : 0.4, dt)); if (grounded) vu = 0; this.vel.addScaledVector(this.up, vu); this.pos.addScaledVector(this.vel, dt);
    c.copy(this.pos).addScaledVector(this.up, T.chest); if (W.sphere(c, T.body, this.up, -0.6, 0.6, hit, false, this.chest0)) { this.pos.addScaledVector(hit.dir, T.body - hit.t); const vn = this.vel.dot(hit.dir); if (vn < 0) this.vel.addScaledVector(hit.dir, -vn * 1.3); }
    c.copy(this.pos).addScaledVector(this.up, T.chest); if (vu > 0 && W.sphere(c, T.body, this.up, -1, -0.5, hit)) { this.pos.addScaledVector(hit.dir, T.body - hit.t); this.vel.addScaledVector(this.up, -this.vel.dot(this.up)); } // ceilings hold, even against cucumbers
    if (this.stunT <= 0) { this.invul = 1.6; flatten(this.vel, this.up); this.spd = Math.max(0, this.vel.dot(this.h)); if (grounded) this.set('ground'); else this.startAir('fall'); }
  }

  /** Simple floor test for stuns: snaps to the ground and reports whether we are on it. */
  private nrmHit(env: CatEnv, vu: number, dt: number): boolean {
    c.copy(this.pos).addScaledVector(this.up, 1); d.copy(this.up).negate(); if (vu > 0.5 || !env.world.ray(c, d, 1.04 - vu * dt, hit) || hit.n.dot(this.up) < 0.45) return false;
    if (hit.surf.type === 'water' || hit.surf.type === 'kill') { this.onSurface(hit.surf, env); return true; } this.pos.copy(hit.p); this.mover = hit.mover; if (this.mover >= 0) this.pos.add(env.world.carry(this.mover, this.pos, b)); this.nrm.copy(hit.n); return true;
  }

  private flying(dt: number, env: CatEnv): void {
    const P = this.flight!; this.flightT += dt; const k = clamp01(this.flightT / this.flightDur), x = k * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); a.copy(P[i]).lerp(P[i + 1], x - i); b.copy(a).sub(this.pos); this.vel.copy(b).divideScalar(dt); this.pos.copy(a); this.gravUp.copy(this.zoneUp(env)); this.alignUp(this.gravUp, 6, dt); /* whoever is shot off a wall comes down feet first */ flatten(b, this.up); if (b.lengthSq() > 1e-8) this.h.copy(b).normalize();
    if (k >= 1 && this.state === 'ride') { this.flight = null; this.spd = this.par.top * 1.5; return; } // the machine drives on from here
    if (k >= 1) { b.copy(P[P.length - 1]).sub(P[P.length - 2]).normalize(); this.vel.copy(b).multiplyScalar(this.par.top * 1.15); this.flight = null; this.startAir('fall'); this.boost('pad', 1.3, 0.9, 2, env); }
  }

  private respawning(dt: number, env: CatEnv): void {
    const t = this.stateT; if (t < 0.6) { this.vel.addScaledVector(this.up, -20 * dt); if (this.surf.type !== 'water') this.pos.addScaledVector(this.vel, dt * 0.6); return; }
    if (t - dt < 0.6) { env.respawnPoint(this.index, this.ledgeTo, this.h, this.up); this.gravUp.copy(this.up); this.nrm.copy(this.up); this.ledgeFrom.copy(this.ledgeTo).addScaledVector(this.up, 5); this.pos.copy(this.ledgeFrom); this.vel.set(0, 0, 0); this.updateVisual(1); this.prevPos.copy(this.visPos); this.prevQ.copy(this.visQ); env.emit({ t: 'respawn', cat: this.index }); }
    const k = smooth((t - 0.6) / 0.75); this.pos.copy(this.ledgeFrom).lerp(this.ledgeTo, k * 0.72);
    if (k >= 1) { this.vel.set(0, 0, 0); this.spd = 0; this.invul = 2; this.surf = { type: 'road' }; this.startAir('fall'); this.stickAir = this.up.y < 0.95 ? 1.5 : 0; }
  }

  private zoneUp(env: CatEnv): Vector3 { for (const z of env.zones) if (z.kind === 'gravity' && (z.dir || curved(z)) && inZone(z, this.pos) && (!z.when || z.when(this.clock, env.ctx))) return upIn(z, this.pos, g.copy(this.gravUp)); return WORLD_UP; }

  private zonesAndHazards(dt: number, env: CatEnv): void {
    if (this.state === 'respawn' || this.state === 'ride' || this.state === 'launch') return;
    if (this.pos.y < env.killY) { this.fetchBack(env); return; }
    const was = this.bent; this.heft = 1; this.hug = 0; this.bent = false; let big = 1;
    if (this.boxesOf !== env.zones) { this.boxesOf = env.zones; this.boxes = boxes(env.zones); }
    for (const x of this.boxes) {
      const z = x.z; if (x.when && !x.when.call(z, this.clock, env.ctx)) continue;
      if ((this.pos.x - x.at[0]) ** 2 + (this.pos.y - x.at[1]) ** 2 + (this.pos.z - x.at[2]) ** 2 > x.far && (!x.trigger || this.within === 0)) continue; // not before `when`: zones that go round are moved by it
      if (z.level && this.pos.y > z.level(this.clock, env.ctx)) continue;
      if (z.kind === 'wind') { if (this.state === 'air' && inZone(z, this.pos)) { g.fromArray(z.dir!); if (g.dot(this.up) > g.length() * 0.6) this.liftT = 0.12; this.vel.addScaledVector(g, (this.gliding ? 1 : 0.3) * dt); const lift = this.vel.dot(this.up), most = powerOf(z, env.ctx, 15); if (lift > most && z.dir![1] > 0) this.vel.addScaledVector(this.up, Math.max(most, lift - 120 * dt) - lift); } }
      else if (z.kind === 'cannon') { if (inZone(z, this.pos)) { this.fire(z, env, false); return; } }
      else if (z.kind === 'trigger') { const bit = this.triggers.get(z), now = inZone(z, this.pos); if (now && !bit) { env.emit({ t: 'trigger', cat: this.index, name: z.name ?? '' }); if (z.keep) (env.ctx.fired ??= {})[z.name ?? ''] ??= this.clock; } if (now !== !!bit) { this.triggers.set(z, now); this.within += now ? 1 : -1; } }
      else if (z.kind === 'gravity') { if (!inZone(z, this.pos)) continue; if (z.power !== undefined) this.heft = powerOf(z, env.ctx, 1); if (curved(z)) { this.bent = true; if (this.state !== 'ground') { this.hug = orbit(z, this.pos, this.worldVel(e)) * 1.3; this.heft = Math.max(this.heft, this.hug / T.gravity); } } if ((this.state === 'air' && this.stickAir <= 0) || (this.bent && !this.clings)) upIn(z, this.pos, this.gravUp); } // in a pipe or on a round world down keeps turning, also for whoever is walking
      else if (z.kind === 'current') { if ((this.state === 'ground' || this.state === 'air' || this.state === 'stun') && inZone(z, this.pos)) this.drag(z, dt, env); }
      else if (z.kind === 'portal') { if (this.state !== 'mantle' && enters(z, this.pos, this.worldVel(e))) { this.teleport(z, env); break; } }
      else if (z.kind === 'size' && inZone(z, this.pos)) big = powerOf(z, env.ctx, 1);
    }
    if (was && !this.bent && !this.clings && (this.stickAir <= 0 || this.state !== 'air')) this.gravUp.copy(this.zoneUp(env)); // out of the pipe: down is down again
    if (this.size !== big) this.size = approach(this.size, big, dt * 1.6);
    const mv = env.world.movers; for (let i = 0; i < mv.length; i++) { const hz = mv[i].data.hazard; if (!hz || this.invul > 0) continue; a.fromArray(hz.offset ?? ZERO).applyQuaternion(mv[i].quat).add(mv[i].pos); b.copy(this.pos).addScaledVector(this.up, 0.7); if (a.distanceToSquared(b) < (hz.radius + 0.5) ** 2 && (!hz.when || hz.when(this.clock, env.ctx))) this.hurt(hz.kind, 'hazard', -1, env); }
    for (let i = 0; i < mv.length; i++) { const y = mv[i].data.carry; if (!y || this.invul > 0 || this.retired || this.state === 'stun') continue; a.fromArray(y.offset ?? ZERO).applyQuaternion(mv[i].quat).add(mv[i].pos); b.copy(this.pos).addScaledVector(this.up, 0.7); if (a.distanceToSquared(b) < (y.radius + 0.5) ** 2 && (!y.when || y.when(this.clock, env.ctx))) { this.mount(i, b.fromArray(y.seat), y.hold, env); return; } }
  }
  /** Off it goes. `ride`: together with the robot vacuum it sits on. */
  fire(z: ZoneData, env: CatEnv, ride: boolean): void { const path = [this.pos.clone(), ...z.path!.map((p) => new Vector3(...p))]; this.fly(resample(path), powerOf(z, env.ctx, 2), ride); env.emit({ t: 'boost', cat: this.index, kind: 'pad', tier: 3 }); }
  /** Water that flows: carries whoever wades in it along, and hardly touches those above it. */
  private drag(z: ZoneData, dt: number, env: CatEnv): void {
    if (z.path) { // along the nearest stretch of its bed
      let best = Infinity; const P = z.path; for (let i = 1; i < P.length; i++) { c.fromArray(P[i - 1]); d.fromArray(P[i]).sub(c); const len = d.length() || 1, k = clamp(e.copy(this.pos).sub(c).dot(d) / (len * len), 0, 1), far = c.addScaledVector(d, k).distanceToSquared(this.pos); if (far < best) { best = far; g.copy(d).multiplyScalar(powerOf(z, env.ctx, 8) / len); } }
    } else g.fromArray(z.dir!);
    this.pos.addScaledVector(g, dt * (this.state === 'air' ? 0.35 : 1));
  }

  /** In here, out there, at the same speed and on the same paws. The drawn pose goes along, so that nobody sees a cat cross the map. */
  teleport(z: ZoneData, env: CatEnv): void {
    const q = turnOf(z, qp), from = this.pos.clone(), was = this.state; this.rail = this.aim = this.hop = null; if (was === 'rail' || was === 'climb' || was === 'wallrun') this.worldVel(this.vel);
    through(z, q, this.pos); for (const v of [this.h, this.up, this.nrm, this.gravUp, this.vel, this.push, this.wallN, this.lastWall, this.visOff]) v.applyQuaternion(q);
    for (const p of [this.visPos, this.prevPos]) through(z, q, p); this.visQ.premultiply(q); this.prevQ.premultiply(q); this.mover = -1; if (!this.clings) this.gravUp.copy(this.zoneUp(env));
    if (was === 'rail' || was === 'climb' || was === 'wallrun') { flatten(this.h, this.up).normalize(); this.wallSide = 0; this.startAir('fall'); }
    env.emit({ t: 'portal', cat: this.index, from, to: this.pos.clone(), turn: q.clone() });
  }

  // ------------------------------------------------------------------------------------------ taken along

  /** What carries this cat: a seat on a mover, and until when. */
  private lift: { mover: number; seat: Vector3; from: Vector3; t: number; hold: number } | null = null;
  get carriedBy(): number { return this.state === 'ride' && this.lift ? this.lift.mover : -1; }
  /** Sets the cat on something that moves; it hops there, sits, and leaps off when the time is up or the player wants to. */
  mount(mover: number, seat: Vector3, hold: number, env: CatEnv): void {
    this.endState(); this.boostT = 0; this.lift = { mover, seat: seat.clone(), from: this.pos.clone(), t: 0, hold }; this.vel.set(0, 0, 0); this.push.set(0, 0, 0); this.set('ride'); env.emit({ t: 'carried', cat: this.index, mover });
  }
  private carried(dt: number, env: CatEnv, jumpEdge: boolean): void {
    const L = this.lift!, m = env.world.movers[L.mover]; L.t += dt; const k = clamp01(L.t / 0.5), gone = m.prevPos.distanceToSquared(m.pos) > 25; if (!gone) { L.from.add(b.copy(m.pos).sub(m.prevPos)); this.vel.copy(b).divideScalar(dt); }
    if (!gone) { a.copy(L.seat).applyQuaternion(m.quat).add(m.pos); this.pos.copy(L.from).lerp(a, smooth(k)).addScaledVector(this.up, 3.2 * Math.sin(Math.PI * k)); }
    b.set(0, 0, 1).applyQuaternion(m.quat); flatten(b, this.up); if (b.lengthSq() > 0.05) this.h.lerp(b.normalize(), damp(8, dt)).addScaledVector(this.up, -this.h.dot(this.up)).normalize(); this.spd = this.vel.length();
    if (!gone && L.t < L.hold && !(jumpEdge && k >= 1)) return;
    this.lift = null; this.jumpUsed = true; this.spd = this.par.top; this.vel.copy(this.h).multiplyScalar(this.spd).addScaledVector(this.up, 15); this.invul = Math.max(this.invul, 1.2); this.clings = false; this.surf = { type: 'road' }; this.startAir('fall'); env.emit({ t: 'jump', cat: this.index, kind: 'leap' });
  }

  /** Where this cat is, how much it weighs (1 = as usual), and whether down turns from spot to spot. */
  heft = 1; bent = false;
  /** The pull it takes to stay with something round, also for whoever glides: spread out and fast, one would sail off into space. */
  private hug = 0;
  /** How big it looks (and nothing else): 1 = a cat. */
  size = 1;
  private triggers = new Map<ZoneData, boolean>(); /** In how many of them it is. */ private within = 0;
  private boxes: Box[] = []; private boxesOf: ZoneData[] | null = null;
  /** Race time, set by the race before stepping (hazards can be periodic). */
  clock = 0;

  // -------------------------------------------------------------------------------------- presentation

  private updateVisual(dt: number): void {
    const inst = dt >= 1; const k = (r: number) => (inst ? 1 : damp(r, dt)); this.stepOff *= 1 - k(13);
    const F = a, U = b, P = c; let rate = 16; P.copy(this.pos);
    if (this.state === 'wallrun') { // lean out from the wall, paws on it
      F.copy(this.h).addScaledVector(this.up, clamp(this.climbV / Math.max(8, this.spd), -0.5, 0.5) * 0.8).normalize(); U.copy(this.up).multiplyScalar(0.5).addScaledVector(this.wallN, 0.87).normalize(); P.addScaledVector(this.up, T.chest * 0.62).addScaledVector(this.wallN, -T.body + 0.06);
    } else if (this.state === 'climb' || (this.state === 'mantle' && !this.mantlePerfect && this.mantleT < this.mantleDur * 0.4)) { const n = this.state === 'climb' ? this.wallN : d.copy(this.h).negate(); F.copy(this.up); U.copy(n); P.addScaledVector(this.up, 0.75).addScaledVector(n, -T.body + 0.05); rate = 20; }
    else { F.copy(this.h); U.copy(this.state === 'ground' ? this.nrm : this.up); if (this.state === 'air') { const vu = this.vel.dot(this.up); F.addScaledVector(this.up, clamp(vu / 60, -0.35, 0.4) * (this.gliding ? 0.3 : 1)).normalize(); rate = 11; } }
    // drift and steering turn the body into the corner
    const yaw = this.state === 'ground' ? (this.drift !== 0 ? this.drift * (0.42 + 0.2 * clamp(this.steer * this.drift, -1, 1) + 0.16 * (1 - this.bite) /* nose into the corner while the rest still slides on */) : this.steer * 0.16 * clamp01(this.spd / 12)) : 0; this.yawOff += (yaw - this.yawOff) * k(9);
    const roll = this.state === 'air' && this.gliding ? this.steer * 0.45 : 0; this.roll += (roll - this.roll) * k(7);
    basis(F, U, q1); if (this.yawOff) q1.multiply(q2.setFromAxisAngle(WORLD_UP, -this.yawOff)); if (this.roll) q1.multiply(q2.setFromAxisAngle(Z, this.roll));
    if (inst) this.visQ.copy(q1); else this.visQ.slerp(q1, k(rate));
    if (this.state === 'ground' && this.drift !== 0 && this.driftT < HOP) P.addScaledVector(this.up, 0.42 * Math.sin((Math.PI * this.driftT) / HOP)); // the little hop into it
    P.addScaledVector(this.up, this.stepOff); if (inst || this.state === 'respawn') this.visPos.copy(P); else { this.visOff.multiplyScalar(1 - k(12)); if (this.wasWall !== (this.state === 'wallrun' || this.state === 'climb')) this.visOff.copy(this.visPos).sub(P).addScaledVector(this.vel, 0); this.visPos.copy(P).add(this.visOff); }
    this.wasWall = this.state === 'wallrun' || this.state === 'climb';
  }
  private visOff = new Vector3(); private wasWall = false;

  /** Interpolated pose for drawing between simulation steps. */
  pose(alpha: number, pos: Vector3, quat: Quaternion): void { pos.copy(this.prevPos).lerp(this.visPos, alpha); quat.copy(this.prevQ).slerp(this.visQ, alpha); }
}

/** Less than this is a pole and no wall: how far one gets along it, both ways together, until it has curled away by 60 degrees, or from corner to corner. */
const SLIM_ROUND = 7, SLIM_FLAT = 4.5, SLIM_AT = [0, -0.7, 0.6], SLANT = [0, 0.25, -0.5];
/** What every tick asks of a zone first, all in one shape: `far` = square of the distance from its middle beyond which nobody can be in it. Walls of torn paper are a hundred zones. */
interface Box { z: ZoneData; at: V3; far: number; trigger: boolean; when: ZoneData['when'] | null }
const boxes = (all: ZoneData[]): Box[] => all.filter((z) => z.kind !== 'camera' && z.kind !== 'reverb' && z.kind !== 'slowmo').map((z) => ({ z, at: z.center, far: z.half[0] ** 2 + z.half[1] ** 2 + z.half[2] ** 2 + 0.01, trigger: z.kind === 'trigger', when: z.when ?? null }));
const HOP = 0.2; const ID = new Quaternion(), Z = new Vector3(0, 0, 1), q2 = new Quaternion(); const ZERO: [number, number, number] = [0, 0, 0];
const bx = new Vector3(), by = new Vector3(), bz = new Vector3();

/** Orientation with +Z along `fwd` and +Y as close to `up` as possible. */
export function basis(fwd: Vector3, up: Vector3, out: Quaternion): Quaternion {
  bz.copy(fwd).normalize(); bx.crossVectors(up, bz); if (bx.lengthSq() < 1e-8) bx.set(1, 0, 0); bx.normalize(); by.crossVectors(bz, bx);
  const m00 = bx.x, m01 = by.x, m02 = bz.x, m10 = bx.y, m11 = by.y, m12 = bz.y, m20 = bx.z, m21 = by.z, m22 = bz.z, tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); return out.set((m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s); }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return out.set(0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return out.set((m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s); }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return out.set((m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s);
}

/** Smooths a hand-written flight path into evenly timed points. */
export function resample(P: Vector3[], per = 14): Vector3[] {
  const out: Vector3[] = []; const at = (i: number) => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); out.push(new Vector3().addScaledVector(p0, -0.5 * t3 + t2 - 0.5 * t).addScaledVector(p1, 1.5 * t3 - 2.5 * t2 + 1).addScaledVector(p2, -1.5 * t3 + 2 * t2 + 0.5 * t).addScaledVector(p3, 0.5 * t3 - 0.5 * t2)); }
  out.push(P[P.length - 1].clone()); const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + out[i].distanceTo(out[i - 1])); const L = len[len.length - 1], n = Math.max(2, Math.ceil(L / 1.5)), ev: Vector3[] = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = (L * i) / n; while (j < len.length - 2 && len[j + 1] < s) j++; ev.push(out[j].clone().lerp(out[j + 1], len[j + 1] > len[j] ? (s - len[j]) / (len[j + 1] - len[j]) : 0)); }
  return ev;
}
