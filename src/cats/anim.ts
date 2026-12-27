// The animator: decides what a cat is doing, moves smoothly from one thing to the next, and lets everything loose follow after.
//
//   input -> an ACT (a function that strikes a pose for this very moment: gait.ts, moves.ts, acts.ts)
//         -> what comes on top of any act: looking at things, landing with a thud, moods, twitching ears
//         -> the difference to what was on screen when the act changed fades away, so nothing ever jumps
//         -> bones (pose.ts), then tail, ears, belly and scarf ends, which are simulated (springs.ts), then the face
//
// Nothing here allocates per frame. Any time step will do: at 12 poses a second (stop-motion tracks) strides are cut into at least four.
import * as THREE from 'three';
import type { CatAnimInput } from '../core/types.ts';
import { ANGRY, Actor, BLINK, BLUSH, CLAWS, FACE, GAZE_X, GAZE_Y, HAPPY, JAW, PUPIL, SLEEPY, TAU, TONGUE, WIDE_EYED, WINK, clamp, clamp01, hump, ramp, smooth } from './actor.ts';
import { groom, idle, loaf, lose, sit, sleep, wave, wiggle, win } from './acts.ts';
import type { CoatUniforms } from './coat.ts';
import { cuddle, princess } from './newacts.ts';
import { boxed, caught, isBiped, pinned, scuttle, scuttleStride } from './scuttle.ts';
import * as S from './staracts.ts';
import { isUpright } from './upright.ts';
import type { EyeUniforms } from './face.ts';
import { brake, changeStep, chooseStride, climb, climbStride, rail, railStride, run, skid, slide, wallRun } from './gait.ts';
import { tailProfile } from './mesh.ts';
import { bonked, dizzy, fetched, flattened, fly, glide, leap, mantle, paddle, pouncing, ride, splat, startled, tangled, trick, vault } from './moves.ts';
import { BEND, BP, BY, BZ, CHANNELS, DROOP, EARL, EARR, EP, ER, EW, FLEX, FLUFF, HP, J, LAY, LEG, LEGS, LEN, LIFT, LIMP, NECK, SQ, STEADY, TC, TP, TS, TT, TW, WAVE, Y, Z, qEuler, qFrom, qMix, qMul, qTurn, type Pose } from './pose.ts';
import { BONE, TAIL_BONES } from './rig.ts';
import { Chain, Spring } from './springs.ts';
import type { CatVisual, Dangle } from './visual.ts';

type Act = (c: Actor, P: Pose) => void;
/** Racing on the ground: standing, any gait, brakes and drifts, all at once in the right proportion. */
const ground: Act = (c, P) => { const still = 1 - ramp(c.v, 0.2, 1.7); if (still < 1) (isBiped(c) ? scuttle : run)(c, P); c.blend(P, still, idle); c.blend(P, c.brake * (1 - c.drifting), brake); c.blend(P, c.drifting, skid); };

/** Every act, and how fast it takes over from the one before (radians/s of a critically damped spring: 5 / this = seconds). */
const ACTS: Record<string, [Act, number]> = {
  ground: [ground, 20], air: [leap, 24], glide: [glide, 26], trick: [trick, 34], wallrun: [wallRun, 26], climb: [climb, 26], slide: [slide, 18], mantle: [mantle, 32], vault: [vault, 48], rail: [rail, 22], ride: [ride, 14], launch: [fly, 22], lost: [paddle, 20], respawn: [fetched, 16],
  spin: [dizzy, 24], cucumber: [startled, 38], squash: [flattened, 40], tangle: [tangled, 22], pounce: [pouncing, 18], splat: [splat, 34], bonk: [bonked, 34],
  idle: [idle, 9], sit: [sit, 9], loaf: [loaf, 9], wiggle: [wiggle, 10], win: [win, 12], lose: [lose, 14], groom: [groom, 10], sleep: [sleep, 7], wave: [wave, 11],
  princess: [princess, 8], caught: [caught, 14], boxed: [boxed, 16], cuddle: [cuddle, 7],
  // characters on stage (staracts.ts)
  stand: [S.stand, 9], run: [S.jog, 14], dance: [S.dance, 12], sing: [S.sing, 12], talk: [S.talk, 9], shout: [S.shout, 10], point: [S.point, 13], bow: [S.bow, 9], tiphat: [S.tiphat, 9], eat: [S.eat, 9], rise: [S.rise, 9], float: [S.float, 6], swoop: [S.swoop, 9],
  swim: [S.swim, 9], frozen: [S.frozen, 12], whip: [S.whip, 14], juggle: [S.juggle, 11], hang: [S.hang, 9], robot: [S.robot, 20], greet: [S.greet, 11], mope: [S.mope, 7], perch: [S.perch, 9],
};
/** What those with two legs do instead when somebody asks for the act of a cat. */
const ON_TWO: Record<string, string> = { ground: 'run', idle: 'stand', wiggle: 'stand', win: 'dance', lose: 'mope', wave: 'greet', sit: 'perch', groom: 'stand' };
const AIRBORNE = new Set(['air', 'glide', 'trick', 'launch', 'vault', 'lost', 'respawn']), GHOSTLY = ['rise', 'float', 'swoop', 'swim', 'perch', 'hang'];
const AFLOAT = new Set([...AIRBORNE, ...GHOSTLY, 'mantle', 'wallrun', 'cucumber']); // paws may be lower than the root
const BOTTOMLESS = new Set([...AFLOAT, 'climb', 'slide', 'rail']); // nothing there for a tail to lie on

/** The act for an input. */
function actFor(a: CatAnimInput, now: string): string {
  if (a.pose) return a.pose;
  switch (a.state) {
    case 'air': return a.trick > 0 ? 'trick' : a.glide ? 'glide' : 'air';
    case 'climb': return a.climbSpeed < (now === 'slide' ? 0.5 : -0.6) ? 'slide' : 'climb';
    case 'mantle': return a.mantlePerfect ? 'vault' : 'mantle';
    case 'stun': return a.stunKind === 'launch' ? 'cucumber' : a.stunKind;
    case 'respawn': return a.stateTime < 0.6 ? 'lost' : 'respawn';
    default: return a.state;
  }
}

const CARRY = 0.55; // of a tail, see ChainOptions
const TAIL_UP = [0.50, 0.30, 0.14, 0.06, 0, 0, 0, 0], TAIL_CURL = [0, 0.06, 0.14, 0.20, 0.20, 0.18, 0.14, 0.08], TAIL_TIP = [0, 0, 0, 0, 0.10, 0.25, 0.35, 0.30], TAIL_SIDE = [0.42, 0.30, 0.18, 0.10, 0, 0, 0, 0], TAIL_WRAP = [0.02, 0.05, 0.09, 0.15, 0.19, 0.20, 0.17, 0.13], BRISTLE = [1, 1.34, 1.16, 1.05, 1, 0.97, 0.90, 0.80];
/** How fast each part of a face can move, 1/s. */
const FACE_RATE = (() => { const r = new Float64Array(FACE).fill(14); r[BLINK] = r[WINK] = 42; r[SLEEPY] = 8; r[WIDE_EYED] = 26; r[PUPIL] = 10; r[GAZE_X] = r[GAZE_Y] = 28; r[JAW] = 24; r[TONGUE] = 17; r[BLUSH] = 5; r[CLAWS] = 20; return r; })();

const F = new Float64Array(40), A = new Float64Array(12); // scratch: quaternions and points; four ankles
const LEG_SPEED = [5, 7, 25], MOMENTUM = 26; // the most that legs bring along from one act into the next (u/s, u/s, radians/s), and how soon it is spent (1/s)
const V = new THREE.Vector3(), W = new THREE.Vector3(), X_ = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion();

export class CatAnimator {
  readonly actor: Actor;
  /** Name of the present act. */
  act = '';
  /** Bit i: paw i has touched down in this update. */
  stepped = 0;
  /** 0..1: how wet the cat is. A wet tail hangs. */
  soaked = 0;
  private v: CatVisual; private eyes: EyeUniforms; private coat: CoatUniforms;
  private want: Pose = new Float64Array(CHANNELS); private out: Pose = new Float64Array(CHANNELS); private speed = new Float64Array(CHANNELS);
  private gap = new Float64Array(CHANNELS); private gapV = new Float64Array(CHANNELS); private rate = 20;
  private flip = new Float64Array([0, 0, 0, 1]); private flipGap = new Float64Array([0, 0, 0, 1]); private flipT = 9;
  /** See `settleLegs`: the ankles on screen, as shoulders and hips see them, and how fast that changes; the same when the act changed; what each leg still had to turn in the last frame. */
  private ankles = new Float64Array(12); private anklesV = new Float64Array(12); private held = new Float64Array(12); private heldV = new Float64Array(12); private turnBy = new Float64Array(4); private legsT = 9;
  private fresh = true;
  /** See `place`: the middle of the trunk (position, then up as a quaternion) in the root's space; the same in the world, before `away`; what is left of jumps; and how far all this is from the root. */
  private base = new Float64Array([0, 0, 0, 0, 0, 0, 1]); private middle = new THREE.Vector3(); private away = new Float64Array(3); private awayV = new Float64Array(3); private offset = new THREE.Vector3(); private ledge = false; private ledgeUp = new THREE.Vector3(0, 1, 0); private ledgeHigh = 1;
  // loose parts
  private tail: Chain; private thick: Float64Array; private bristle: number; private facing = new Float64Array(4); private wavePhase = 0; private loose: { chain: Chain; parent: number; at: THREE.Vector3; d: Dangle }[] = [];
  private thud = new Spring(17, 0.36); private bump = new Spring(24, 0.35); private belly = new Spring(21, 0.24); private cheeks = new Spring(30, 0.26); private earLag = [new Spring(27, 0.24), new Spring(25, 0.24)]; private flick = new Spring(11, 0.3);
  private headY = 0; private headV = 0; private at = new THREE.Vector3(); private vel = new THREE.Vector3(); private falling = 0; private wasSpeed = 0; private lastSpeed = 0; private lastUp = 0; private trickId = 0; private trickAt = 0;
  // head and face
  private lookW = 0; private lookYaw = 0; private lookPitch = 0; private face = new Float64Array(FACE); private moods = new Float64Array(6); private blinkIn = 2; private blinkT = 9; private squint = 0; private glanceIn = 0; private glance = [0, 0]; private twitch = [9, 9]; private twitchIn = [1, 2]; private tired = 0;
  /** What the face goes back to by itself. */
  readonly nature: { angry: number; sleepy: number; blush: number }; private googly: Spring[] | null;

  constructor(v: CatVisual) {
    this.v = v; this.biped = v.def.look.quirks?.includes('biped') ?? false; this.tall = isUpright(v.def.look); this.eyes = v.eyes; this.coat = v.coat; const c = this.actor = new Actor(v.rig, v.bones, v.body.geometry, v.def.id), look = v.def.look, segment = new THREE.Vector3(0, 0, -v.rig.tailSeg);
    this.nature = { angry: look.eyes.angry ?? 0, sleepy: look.eyes.sleepy ?? 0, blush: v.coat.uCatK.value.z }; this.googly = look.quirks?.includes('googly') ? [new Spring(19, 0.16), new Spring(23, 0.14)] : null;
    const heavy = clamp(look.tailFluff - 0.6, 0, 1.2), pace = 1 / Math.sqrt(Math.max(0.6, look.tail * look.size)); // long and bushy tails swing slower
    const thick = tailProfile(look); this.thick = Float64Array.from({ length: TAIL_BONES }, (_, i) => 0.78 * look.size * thick((i + 1) / TAIL_BONES)); // it sinks in a little, being heavy or fluffy
    this.bristle = 1 - 0.7 * clamp01(look.tailFluff - 1); // a tail that is all fluff already has little left to show
    this.tail = new Chain(v.bones.slice(BONE.tail0, BONE.tail0 + TAIL_BONES), { segments: Array.from({ length: TAIL_BONES }, () => segment), stiff: (i) => (47 - 4.3 * i) * pace * (1 - 0.12 * heavy), drag: (i) => (50 - 4.6 * i) * pace, gravity: 1.5, bend: (i) => 0.32 + 0.07 * i, carry: CARRY });
    for (const d of v.dangles) {
      const l = d.loose, long = d.bones.length > 2; this.loose.push({ d, parent: v.bones.indexOf(d.bones[0].parent as THREE.Bone), at: d.bones[0].position, chain: new Chain(d.bones, { segments: d.bones.map((_, i) => (i + 1 < d.bones.length ? d.bones[i + 1].position.clone() : d.tip)), stiff: () => 30 - 21 * l, drag: () => 9 - 3 * l, gravity: 30 * l, bend: () => (long ? 0.62 : 0.35 + 0.55 * l), carry: 0.35 }) }); if (d.lies) this.loose[this.loose.length - 1].chain.rest = new Float64Array(d.bones.length).fill(0.022 * look.size);
    }
    this.blinkIn = c.rng.range(0.5, 4); this.twitchIn = [c.rng.range(1, 6), c.rng.range(1, 6)];
  }

  update(dt: number, a: CatAnimInput): void {
    const c = this.actor, { want: P, out } = this, speed = Math.abs(a.speed); dt = Math.min(dt, 0.25); if (this.v.root.position.distanceTo(this.at) > 2 + 130 * dt) this.cut(); // carried off somewhere else
    const asked = actFor(a, this.act), wants = asked === 'win' ? this.v.def.win ?? asked : asked, said = wants === 'walk' || wants === 'run' ? 'ground' : wants, act = this.tall ? ON_TWO[said] ?? said : said, anew = act !== this.act || (act === 'trick' && (a.trickId !== this.trickId || a.trick < this.trickAt)); // bounced in the middle of one trick, straight into the next
    const jolt = Math.abs(speed - this.lastSpeed) > 5 + 70 * dt, thrown = act === 'air' && Math.abs(a.vUp - this.lastUp + 56 * dt) > 2.5 + 60 * dt, other = anew || jolt || thrown; if (this.fresh || jolt) c.snap(a); this.lastSpeed = speed; this.lastUp = a.vUp; this.trickId = a.trickId; this.trickAt = a.trick; c.signals(dt, a); this.stepped = 0;
    if (anew) this.begin(act); this.stride(a, dt, other || this.fresh); const changed = this.place(a, dt, other) || other;

    // the act, then what goes on top of it
    P.fill(0); c.face.fill(0); c.face[PUPIL] = 0.68; c.eyes = 0; c.spin.fill(0); c.attention = c.earsFree = c.moody = 1; (ACTS[act] ?? ACTS.ground)[0](c, P);
    this.feel(P, a, dt); this.thuds(P, a, dt); this.lookAt(P, a, dt);

    // from what was on screen to what should be
    qEuler(F, 4, c.spin[0], c.spin[1], c.spin[2]); qMul(F, 0, this.base, 3, F, 4);
    if (this.fresh) { out.set(P); this.gap.fill(0); this.gapV.fill(0); this.flipT = 9; }
    else if (changed) {
      for (let i = 0; i < CHANNELS; i++) { const paw = i >= LEGS && (i - LEGS) % LEG <= Z; this.gap[i] = paw ? 0 : out[i] - P[i]; this.gapV[i] = i < LEGS && i !== LIFT ? clamp(this.speed[i], -12, 12) * 0.9 : 0; } // paws: see settleLegs
      F[4] = -F[0]; F[5] = -F[1]; F[6] = -F[2]; F[7] = F[3]; qMul(this.flipGap, 0, this.flip, 0, F, 4); this.flipT = 0; // flip = gap * wanted
    }
    this.settleGap(dt); this.settleLegs(dt, changed); qMix(F, 8, IDENTITY, 0, this.flipGap, 0, (1 + this.flipT) * Math.exp(-this.flipT)); this.flipT += dt * this.rate; qMul(this.flip, 0, F, 8, F, 0);
    c.solver.apply(out, this.flip, this.base); this.feelLegs(dt); this.follow(dt); this.showFace(dt); this.fresh = false;
  }

  /** Forgets everything and starts from the next pose: for cuts, when nobody has seen what was before. Happens by itself when the root is suddenly somewhere else. */
  cut(): void {
    this.fresh = true; this.tail.reset(); for (const l of this.loose) l.chain.reset(); this.away.fill(0); this.awayV.fill(0); this.ledge = false; this.thud.set(0); this.bump.set(0); this.flick.set(0);
  }

  private begin(act: string): void {
    const c = this.actor, was = this.act; c.came = was; if (was === 'wallrun') c.wall = this.side; c.t = 0; this.act = act; this.rate = (ACTS[act] ?? ACTS.ground)[1]; if (act === 'trick') { c.turn++; c.way = c.steer > 0.15 ? 1 : c.steer < -0.15 ? -1 : c.tailSide; }
    if (AIRBORNE.has(was) && !AIRBORNE.has(act)) {
      const hard = was === 'glide' ? 0.16 : was === 'vault' ? 0.1 : clamp01((-this.falling - 5) / 36); c.impact = hard; if (act === 'ground' || act === 'rail') { this.thud.hit(-7.5 * hard); this.squint = Math.max(this.squint, hard * 1.4 - 0.25); c.ph = Math.floor(c.ph) + 0.49; this.rate = 26; } // front paws first
    } else if (act === 'spin' || act === 'bonk' || act === 'splat') this.squint = 1;
    if (act === 'rail') this.flick.hit(6);
  }
  private side = 0; private readonly biped: boolean; private readonly tall: boolean;

  /**
   * Where the middle of the trunk belongs, and which way is up there. That is simply where the root puts it, except on ledges: there the game lays the root against
   * the wall and stands it up again halfway, in jumps of nearly a unit. So the cat lets go of its root, stays upright, and is carried smoothly by its own gap.
   * The numbers mirror `updateVisual`, `grab` and `mantle` in src/sim/cat.ts; if those change, paws miss the edge by a little, nothing worse.
   * True when the ledge turns out to be higher or lower than it seemed: the game tells its height only through the pace of the climb, one frame after the grab.
   */
  private place(a: CatAnimInput, dt: number, changed: boolean): boolean {
    const { base: b, away, awayV, actor: c } = this, { position: p, quaternion: r } = this.v.root, m = c.solver.middle, was = this.ledge, on = this.act === 'mantle' || this.act === 'vault'; this.ledge = on; F[0] = r.x; F[1] = r.y; F[2] = r.z; F[3] = r.w;
    if (!on && !was && !(away[0] || away[1] || away[2])) { b[0] = m[0]; b[1] = m[1]; b[2] = m[2]; b[3] = b[4] = b[5] = 0; b[6] = 1; this.offset.set(0, 0, 0); qTurn(F, 4, F, 0, m[0], m[1], m[2]); this.middle.set(p.x + F[4], p.y + F[5], p.z + F[6]); return false; }
    X_.set(p.x, p.y, p.z); const U = this.ledgeUp, guess = this.ledgeHigh;
    if (on) {
      const k = clamp01(a.mantle), up = smooth(Math.min(1, k * 1.45)), into = smooth(Math.max(0, (k - 0.35) / 0.65)); qTurn(F, 4, F, 0, 1, 0, 0); // left, which stays the same all the time
      if (!was) { const lying = c.came === 'climb' || c.came === 'slide'; qTurn(F, 7, F, 0, 0, lying ? 0 : 1, lying ? 1 : 0); U.set(F[7], F[8], F[9]); if (U.y > 0.7 && Math.abs(F[5]) < 0.35) U.set(0, 1, 0); c.edgeY = 1.1; this.ledgeHigh = 1.1; }
      V.set(F[4], F[5], F[6]); U.addScaledVector(V, -U.dot(V)).normalize(); W.crossVectors(V, U); // into the wall
      if (this.act === 'mantle') { if (k > 0.01) this.ledgeHigh = clamp(0.6 + ((a.stateTime / k - 0.22) / 0.34) * 1.5, 0.4, 2.15); if (k < 0.4) X_.addScaledVector(U, -0.75).addScaledVector(W, -0.5); }
      c.edgeY = this.ledgeHigh * (1 - up); c.edgeZ = 0.55 - 1.17 * into; M.makeBasis(V, U, W); Q.setFromRotationMatrix(M); F[12] = Q.x; F[13] = Q.y; F[14] = Q.z; F[15] = Q.w; qFrom(b, 3, F, 0, F, 12);
    } else { F[12] = F[0]; F[13] = F[1]; F[14] = F[2]; F[15] = F[3]; b[3] = b[4] = b[5] = 0; b[6] = 1; }
    // a jump is whatever the speed so far cannot explain; the cat may stop dead, but not appear somewhere else
    qTurn(F, 16, F, 12, m[0], m[1], m[2]); X_.x += F[16]; X_.y += F[17]; X_.z += F[18]; V.copy(X_).sub(this.middle); const s2 = this.vel.lengthSq(), along = s2 > 1e-6 ? clamp(V.dot(this.vel) / s2, 0, dt * 1.2) : 0; V.addScaledVector(this.vel, -along);
    if (!this.fresh && (V.length() > 0.10 + 4 * dt || changed)) { away[0] -= V.x; away[1] -= V.y; away[2] -= V.z; } this.middle.copy(X_);
    for (let i = 0; i < 3; i++) { const w = 26, x = away[i], n = awayV[i] + w * x, e = Math.exp(-w * dt); away[i] = (x + n * dt) * e; awayV[i] = (awayV[i] - w * n * dt) * e; if (Math.abs(away[i]) + Math.abs(awayV[i]) < 1e-4) away[i] = awayV[i] = 0; }
    F[20] = -F[0]; F[21] = -F[1]; F[22] = -F[2]; F[23] = F[3]; const size = this.v.root.scale.y || 1; qTurn(b, 0, F, 20, (X_.x + away[0] - p.x) / size, (X_.y + away[1] - p.y) / size, (X_.z + away[2] - p.z) / size);
    qTurn(F, 16, F, 0, m[0], m[1], m[2]); this.offset.set(X_.x + away[0] - p.x - F[16], X_.y + away[1] - p.y - F[17], X_.z + away[2] - p.z - F[18]); return Math.abs(this.ledgeHigh - guess) > 0.02;
  }

  /** Moves the gait on by the distance covered and notes which paws come down. */
  private stride(a: CatAnimInput, dt: number, atOnce: boolean): void {
    const c = this.actor, was = c.ph, act = this.act, gait = act === 'ground' || act === 'wallrun' || act === 'run'; if (a.wallSide) this.side = a.wallSide; chooseStride(c); if (this.biped) scuttleStride(c); if (this.tall) S.uprightStride(c);
    let turns = gait ? (a.speed * dt) / c.stride.length : act === 'climb' ? (Math.abs(a.climbSpeed) * dt) / climbStride(c) + dt * 0.8 : act === 'rail' ? (Math.abs(a.speed) * dt) / railStride(c) : 0; turns = clamp(turns, -0.27, 0.27); changeStep(c, turns, dt, atOnce); c.ph += turns;
    const h = c.scrabble; c.scrabble += Math.min(0.3, dt * (3.4 + 0.7 * c.tier + 1.3 * c.sp)); const skidding = act === 'ground' && c.drifting > 0.5;
    if ((!skidding && (Math.abs(a.speed) < 0.6 || !(gait || act === 'climb' || act === 'rail'))) || (act === 'ground' && c.brake > 0.5)) return;
    for (let i = 0; i < 4; i++) {
      const diagonal = i === 0 || i === 3 ? 0 : 0.5, at = skidding ? 0.6 - (i > 1 ? 0 : 0.5) - ((i % 2 === 0) === c.drift > 0 ? 0 : 0.3) : gait ? c.stride.at[i] : act === 'climb' ? diagonal + (i > 1 ? 0.06 : 0) : diagonal;
      if (skidding ? Math.floor(c.scrabble - at) > Math.floor(h - at) : Math.floor(c.ph - at) !== Math.floor(was - at)) this.stepped |= 1 << i;
    }
  }

  /** Moods, breathing, twitches: small things that go on whatever else happens. */
  private feel(P: Pose, a: CatAnimInput, dt: number): void {
    const c = this.actor, f = c.face, m = this.moods, w = c.moody, k = 1 - Math.exp(-5 * dt); for (let i = 0; i < 6; i++) m[i] += ((a.mood === MOODS[i] ? w : 0) - m[i]) * k;
    const happy = m[0], angry = m[1], smug = m[2], sad = m[3], panic = m[4], sleepy = m[5], calm = 1 - c.sp * 0.6;
    f[HAPPY] = Math.max(f[HAPPY], 0.62 * happy, 0.42 * smug); f[ANGRY] = clamp(f[ANGRY] * (1 - happy) + 0.75 * angry - 0.95 * sad - 0.5 * panic, -1, 1); f[SLEEPY] = Math.max(f[SLEEPY], 0.36 * smug, 0.28 * sad, 0.78 * sleepy); f[WIDE_EYED] = Math.max(f[WIDE_EYED], 0.8 * panic); f[PUPIL] = clamp01(f[PUPIL] + 0.10 * happy - 0.30 * angry - 0.10 * smug + 0.12 * sad - 0.25 * panic * (1 - c.zoom)); f[JAW] = Math.max(f[JAW], 0.32 * panic, 0.05 * happy); f[BLUSH] = Math.max(f[BLUSH], 0.8 * happy);
    P[EARL] += 0.40 * angry + 0.25 * sad + 0.40 * panic - 0.06 * smug; P[EARR] += 0.40 * angry + 0.25 * sad + 0.40 * panic - 0.06 * smug; P[DROOP] += 0.55 * sad; P[EP] += (0.16 * sad - 0.10 * smug + 0.10 * sleepy) * calm; P[NECK] += 0.10 * sad - 0.05 * smug; P[TP] += (0.18 * (happy + smug) - 0.35 * sad) * calm;
    // out of breath once it is over
    this.tired = clamp01(this.tired + dt * (c.sp > 0.85 ? 0.10 + 0.2 * c.boost : -0.16)); const pant = this.tired * (1 - ramp(c.v, 2, 6)) * w; if (pant > 0.05 && this.act !== 'groom' && this.act !== 'sleep') { const b = Math.sin(c.time * 17); f[JAW] = Math.max(f[JAW], (0.20 + 0.07 * b) * pant); f[TONGUE] = Math.max(f[TONGUE], 0.9 * pant); P[SQ] += 0.012 * b * pant; }
    // ears flick at imaginary flies
    const e = this.twitchIn; for (let i = 0; i < 2; i++) { e[i] -= dt * c.earsFree; if (e[i] < 0) { e[i] = c.rng.range(1.5, 7); this.twitch[i] = 0; } const t = (this.twitch[i] += dt); if (t < 0.34) P[EARL + i] += 0.42 * Math.sin(t * 46) * (1 - t / 0.34) * c.earsFree; }
    P[TT] += this.flick.step(0, dt) * 0.5;
    const own = this.v.def.look.carry; if (own && (this.act === 'ground' || this.act === 'idle')) { const q = 1 - 0.65 * clamp01(c.sp); P[TP] += own[0] * q; P[TC] += own[1] * q; P[TT] += own[2] * q; }
    if (this.biped) pinned(c, P);
  }
  /** Knocks from the ground and from walls, taken up by the whole body. */
  private thuds(P: Pose, a: CatAnimInput, dt: number): void {
    const c = this.actor, { u, s } = c; if (this.act !== 'ground' || Math.abs(a.speed) > 0.5 || c.v < 2) this.falling = AIRBORNE.has(this.act) ? Math.min(a.vUp, this.falling * 0.9 + a.vUp * 0.1) : a.vUp;
    if (this.wasSpeed - a.speed > 11 && this.act === 'ground' && dt < 0.1) { this.bump.hit(clamp((this.wasSpeed - a.speed) * 0.28, 0, 8)); this.squint = 1; } this.wasSpeed = this.act === 'ground' ? a.speed : 0; // ran into something
    const x = this.thud.step(0, dt); if (Math.abs(x) > 1e-4) {
      const deep = Math.max(-0.42, x) * u * (this.act === 'ground' || this.act === 'rail' || AIRBORNE.has(this.act) ? 1 : 0.2), sink = Math.min(0, 1.25 * deep); // only legs that stand have room to give: a cat that sits by now is as low as it gets
      P[BY] += 0.78 * deep; P[SQ] += 0.55 * x; P[FLEX] -= 0.6 * x; P[EP] -= 0.55 * x; P[NECK] += 0.35 * x; P[EARL] -= 0.5 * x; P[EARR] -= 0.5 * x;
      for (let i = 0; i < 4; i++) { const b = LEGS + i * LEG; P[b] -= (i % 2 ? -1 : 1) * 0.16 * s * x; if (P[b + Y] > 0) P[b + Y] = Math.max(0, P[b + Y] + sink); } // paws that are still in the air come down with it
    }
    const b = this.bump.step(0, dt); if (Math.abs(b) > 1e-4) { P[BZ] -= 0.75 * s * b * 0.5; P[LEN] -= 0.8 * b; P[SQ] += 0.35 * b; P[EP] += 0.9 * b; P[NECK] -= 0.5 * b; P[EARL] += b; P[EARR] += b; P[BP] += 0.35 * b; }
  }

  /** Turns the head toward what the game finds interesting; the eyes get there first. */
  private lookAt(P: Pose, a: CatAnimInput, dt: number): void {
    const c = this.actor, f = c.face, to = a.look, k = 1 - Math.exp(-7.5 * dt), g = this.glance; let yaw = 0, pitch = 0, w = 0;
    if (to) { yaw = Math.atan2(to.x, to.z); pitch = -Math.atan2(to.y - this.headY, Math.max(0.5, Math.hypot(to.x, to.z))); w = c.attention * (1 - ramp(Math.abs(yaw), 2.0, 2.7)); yaw = clamp(yaw, -1.15, 1.15); pitch = clamp(pitch, -0.62, 0.5); }
    this.lookW += (w - this.lookW) * k; if (w > 0) { this.lookYaw += (yaw - this.lookYaw) * k; this.lookPitch += (pitch - this.lookPitch) * k; }
    // now and then the eyes wander
    this.glanceIn -= dt; if (this.glanceIn < 0) { this.glanceIn = c.rng.range(0.5, 2.6); const far = c.rng.chance(0.4) ? 0 : 0.5; g[0] = c.rng.range(-far, far); g[1] = c.rng.range(-0.3, 0.3) * (far ? 1 : 0); }
    f[GAZE_X] += (this.v.def.look.eyes.aside ?? 0) * (1 - this.lookW) * clamp01(c.attention); const W = this.lookW, idle = (1 - W) * (1 - 0.7 * clamp01(c.sp)) * clamp01(c.attention); f[GAZE_X] += g[0] * idle + W * clamp((yaw - this.lookYaw * 0.72) * 1.7, -1, 1); f[GAZE_Y] += g[1] * idle - W * clamp((pitch - this.lookPitch * 0.7) * 1.9, -1, 1);
    if (W > 0.001) { P[EW] = P[EW] * (1 - 0.8 * W) + 0.72 * W * this.lookYaw; P[EP] = P[EP] * (1 - 0.5 * W) + 0.70 * W * this.lookPitch; P[ER] -= 0.10 * W * this.lookYaw; P[BEND] += 0.12 * W * this.lookYaw; }
  }

  /** Lets go of what is left of the act before: trunk, head and tail glide over, number by number, and keep some of the speed they had. */
  private settleGap(dt: number): void {
    const { want: P, out, gap, gapV, speed, rate: r } = this;
    for (let i = 0; i < CHANNELS; i++) {
      let now = P[i]; if (gap[i] !== 0 || gapV[i] !== 0) now += this.ease(i, i >= TP && i <= LIMP ? r * 0.55 : i >= NECK && i <= ER ? r * 0.8 : r, dt);
      if (dt > 1e-5) speed[i] = (now - out[i]) / dt; out[i] = now;
    }
  }
  /** One step of the way for number i of the gap: a critically damped spring, exact for any dt. */
  private ease(i: number, w: number, dt: number): number {
    const { gap, gapV } = this, x = gap[i], v = gapV[i], k = Math.exp(-w * dt), m = v + w * x; let y = (x + m * dt) * k; gapV[i] = (v - w * m * dt) * k; if (Math.abs(y) < 1e-5) { y = 0; gapV[i] = 0; } gap[i] = y; return y;
  }
  /**
   * Legs change over by turning about shoulder and hip, as legs do: ankles are blended as length and swing, from where their momentum carries them to where they should be,
   * each as seen from the trunk of its own pose. In a straight line from here to there a paw would now and then go right through the joint, and the leg would whip round.
   */
  private settleLegs(dt: number, changed: boolean): void {
    const { want: P, out, ankles, anklesV, held, heldV, turnBy } = this, S = this.actor.solver;
    if (changed && !this.fresh) { this.legsT = 0; for (let i = 0; i < 12; i++) { held[i] = ankles[i]; heldV[i] = clamp(anklesV[i], -LEG_SPEED[i % 3], LEG_SPEED[i % 3]); } }
    this.legsT += dt; const t = this.legsT * this.rate;
    if (t < 9 && !this.fresh) {
      const left = (1 + t) * Math.exp(-t), on = (1 - Math.exp(-MOMENTUM * this.legsT)) / MOMENTUM, floor = !AFLOAT.has(this.act); S.frames(P); for (let i = 0; i < 4; i++) S.ankle(P, i, A, i * 3);
      S.frames(out);
      for (let i = 0; i < 4; i++) {
        const b = LEGS + i * LEG, k = i * 3; let d = held[k + 2] + heldV[k + 2] * on - A[k + 2]; d -= TAU * (changed ? (Math.abs(d) > 5.3 ? Math.sign(d) : 0) : Math.round((d - turnBy[i]) / TAU)); turnBy[i] = d;
        A[k] += (held[k] + heldV[k] * on - A[k]) * left; A[k + 1] += (Math.max(0.05, held[k + 1] + heldV[k + 1] * on) - A[k + 1]) * left; A[k + 2] += d * left; S.putAnkle(out, i, A, k);
        if (floor && out[b + Y] < 0) out[b + Y] = Math.min(0, Math.max(P[b + Y], out[b + Y]));
      }
    } else this.legsT = 9;
  }
  /** Remembers where the ankles are and how fast they go, in case the act changes in the next frame. */
  private feelLegs(dt: number): void {
    const { ankles, anklesV } = this; if (dt < 1e-5 && !this.fresh) return;
    for (let i = 0; i < 4; i++) this.actor.solver.ankle(this.out, i, A, i * 3);
    for (let i = 0; i < 12; i++) { let d = A[i] - ankles[i]; if (i % 3 === 2) d -= TAU * Math.round(d / TAU); anklesV[i] = this.fresh ? 0 : d / dt; ankles[i] = A[i]; }
  }

  // ------------------------------------------------------------------------------------------ what follows after

  private follow(dt: number): void {
    const { v, out: P, actor: c } = this, { solver, s, u } = c, B = v.bones, root = v.root, bone = B[0], size = root.scale.y || 1, still = dt < 1e-5;
    // the cat's own movement, as felt by things that hang on it
    const q = root.quaternion; V.copy(root.position).add(this.offset).sub(this.at).divideScalar(Math.max(1e-4, dt)); const far = V.length(), jump = this.fresh || still || far > 130; if (jump) V.copy(this.vel); const dx = clamp((V.x - this.vel.x) / size, -11, 11), dy = clamp((V.y - this.vel.y) / size, -11, 11), dz = clamp((V.z - this.vel.z) / size, -11, 11); this.vel.copy(V); this.at.copy(root.position).add(this.offset);
    F[0] = q.x; F[1] = q.y; F[2] = q.z; F[3] = q.w; qMul(F, 4, F, 0, this.flip, 0); // F4: from the root bone to the frame the chains live in

    // tail
    const T = this.tail, hips = J.hips * 4, bush = P[FLUFF] * this.bristle, wave = P[WAVE]; this.wavePhase += dt * (4.2 + 5.5 * c.sp + 7 * c.drifting + 5 * c.zoom); if (this.wavePhase > 1e4) this.wavePhase -= TAU * 1000;
    const t0 = v.rig.restLocal[BONE.tail0], lay = clamp01(P[LAY]); qTurn(F, 20, solver.q, hips, t0.x, t0.y, t0.z); let way = 0, high = 0;
    if (lay > 0.002) { for (let k = 0; k < 4; k++) F[12 + k] = solver.q[hips + k]; qTurn(F, 16, F, 12, 0, 0, -1); way = Math.atan2(-F[16], -F[18]); high = F[21] + solver.p[J.hips * 3 + 1] - Math.max(0, Math.min(P[LEGS + 2 * LEG + Y], P[LEGS + 3 * LEG + Y])); }
    const nod = P[STEADY] * (0.5 * P[FLEX] - P[BP] - P[HP]); // see frames() in pose.ts
    for (let i = 0; i < TAIL_BONES; i++) {
      const run = this.wavePhase - i * 0.78, lift = (i ? 0 : nod) + P[TP] * TAIL_UP[i] + P[TC] * TAIL_CURL[i] + P[TT] * TAIL_TIP[i] + 0.35 * wave * Math.sin(run * 1.31 + 1) * (0.2 + 0.1 * i), side = P[TW] * TAIL_SIDE[i] + P[TS] * TAIL_WRAP[i] + wave * Math.sin(run) * (0.35 + 0.14 * i);
      qEuler(T.pose, i * 4, lift, -side, 0);
      if (lay > 0.002) { // on the floor: down to it first, then along it, turning about the true vertical (about its own, which is tilted by the way down, the tail would climb again after half a turn)
        const slope = clamp((this.thick[i] - high) / (2.1 * v.rig.tailSeg), -0.88, 0.5); high += slope * v.rig.tailSeg; way -= side; qEuler(F, 16, Math.asin(slope) + P[TT] * TAIL_TIP[i], way, 0); qFrom(F, 24, F, 12, F, 16); qMix(T.pose, i * 4, T.pose, i * 4, F, 24, lay); for (let k = 0; k < 4; k++) F[12 + k] = F[16 + k];
      }
      const b = B[BONE.tail0 + i], g = 1 + (BRISTLE[i] - 1) * bush; b.scale.setScalar(g); if (i) b.position.copy(v.rig.restLocal[BONE.tail0 + i]).divideScalar(1 + (BRISTLE[i - 1] - 1) * bush);
    }
    T.limp = clamp01(P[LIMP] + 2.4 * lay * (1 - lay) + 0.42 * this.soaked * (1 - lay)); T.firm = P[STEADY]; T.carry = (CARRY + (0.80 - CARRY) * P[STEADY]) * (1 - lay); // one that lies there stays there while the cat gets up, and goes slack in between
    T.rest = BOTTOMLESS.has(this.act) ? null : this.thick; if (T.rest) { qTurn(T.ground, 0, F, 0, 0, 1, 0); T.ground[3] = -(T.ground[0] * this.offset.x + T.ground[1] * this.offset.y + T.ground[2] * this.offset.z); }
    if (lay > 0.002 && !jump) { for (let k = 0; k < 3; k++) F[24 + k] = -this.facing[k]; F[27] = this.facing[3]; qMul(F, 28, F, 0, F, 24); qMix(F, 28, IDENTITY, 0, F, 28, lay); T.turn(F, 28); } // turntables and vacuum cleaners take a tail that lies on them along
    for (let k = 0; k < 4; k++) this.facing[k] = F[k];
    this.toWorld(F[20] + solver.p[J.hips * 3], F[21] + solver.p[J.hips * 3 + 1], F[22] + solver.p[J.hips * 3 + 2], 20); qMul(F, 8, F, 4, solver.q, hips);
    if (!jump) T.push(-dx, -dy, -dz); if (still && !this.fresh) T.step(0, F, 20, F, 8); else T.step(dt, F, 20, F, 8);

    // scarf ends, bells, ribbons: gravity, and the wind of going fast
    const gust = clamp01(c.v / 34) * (this.act === 'ride' ? 0.3 : 1); if (this.loose.length) { qTurn(F, 12, F, 0, 0, 0, -1); qTurn(F, 15, F, 0, 0, 1, 0); }
    for (let i = 0; i < this.loose.length; i++) {
      const l = this.loose[i], n = l.parent === BONE.head ? J.head : l.parent === BONE.neck ? J.neck : l.parent === BONE.hips ? J.hips : l.parent === BONE.body ? J.body : J.chest, k = 52 * l.d.loose * gust, flap = l.d.loose * gust * 26, w = l.chain.wind, y = Math.sin(c.time * 23 + n) * flap, x = Math.sin(c.time * 17 + n * 2) * flap;
      w[0] = F[12] * k + F[15] * (y + 0.35 * k); w[1] = F[13] * k + F[16] * (y + 0.35 * k); w[2] = F[14] * k + F[17] * (y + 0.35 * k); qTurn(F, 23, F, 0, x, 0, 0); w[0] += F[23]; w[1] += F[24]; w[2] += F[25];
      if (l.d.lies) { const g = l.chain.ground, j = J.chest, [up, rise] = l.d.lies, m = 1 / Math.sqrt(1 + rise * rise); qMul(F, 8, F, 4, solver.q, j * 4); qTurn(g, 0, F, 8, 0, m, -rise * m); this.toWorld(solver.p[j * 3], solver.p[j * 3 + 1], solver.p[j * 3 + 2], 20); g[3] = g[0] * F[20] + g[1] * F[21] + g[2] * F[22] + up * m * size; } // the shoulders it falls over
      qTurn(F, 20, solver.q, n * 4, l.at.x, l.at.y, l.at.z); this.toWorld(F[20] + solver.p[n * 3], F[21] + solver.p[n * 3 + 1], F[22] + solver.p[n * 3 + 2], 20); qMul(F, 8, F, 4, solver.q, n * 4); if (!jump) l.chain.push(-dx, -dy, -dz); l.chain.firm = gust; l.chain.carry = 0.35 + 0.35 * gust; /* fast air is thick: things stream instead of dangling about */ l.chain.step(still && !this.fresh ? 0 : dt, F, 20, F, 8);
    }

    // ears bend back when the head goes up, and flop over when it stops
    const head = P[LIFT] + solver.p[J.head * 3 + 1] * bone.scale.y, hv = this.fresh || still ? this.headV : clamp((head - this.headY) / dt, -9, 9); if (!still) { this.headY = head; this.headV = hv; }
    for (let i = 0; i < 2; i++) {
      const side = i ? -1 : 1, lag = this.earLag[i], x = still ? lag.x : lag.step(clamp(hv * 0.052 + dy * 0.03, -0.42, 0.42), dt), b = P[EARL + i], o = P[DROOP]; const e = B[i ? BONE.earR : BONE.earL]; e.position.copy(v.rig.restLocal[i ? BONE.earR : BONE.earL]); e.scale.setScalar(1);
      e.rotation.set(-0.7 * b - x, side * 0.5 * b, -side * (0.5 * b + 0.75 * o + 0.35 * Math.abs(x)));
    }

    // soft parts: a belly keeps going when the cat stops, so do cheeks
    const bob = P[BY] + P[LIFT] + 0.02 * u * (P[FLEX]); if (this.fresh) { this.belly.set(bob); this.cheeks.set(head); } const sag = still ? 0 : clamp((this.belly.step(bob, dt) - bob) / s, -0.12, 0.12) * (0.30 + 1.1 * c.round), sy = 1 - 0.9 * sag, sx = 1 + 0.6 * sag, one = B[BONE.spine1], two = B[BONE.spine2];
    one.scale.set(sx, sy, 1); two.scale.set(1 / sx, 1 / sy, 1); two.position.copy(v.rig.restLocal[BONE.spine2]); two.position.x /= sx; two.position.y /= sy;
    const lag = still ? 0 : clamp((this.cheeks.step(head, dt) - head) / s, -0.10, 0.10), k = 0.62, h = B[BONE.head]; h.scale.set(bone.scale.x ** -k * (1 + 0.55 * lag), bone.scale.y ** -k * (1 - 0.8 * lag), bone.scale.z ** -k * (1 + 0.35 * lag));
    if (v.spinner) { const prop = v.spinner.parent === h; v.spinner.rotation.y = (v.spinner.rotation.y + dt * (prop ? 2.5 + 0.95 * c.v + (this.act === 'glide' ? 26 : 0) + 6 * Math.max(0, -c.up) : 0.9 + 0.05 * c.v)) % TAU; }
    v.puppet?.move(still ? 0 : dt, c, this.act, root.position.y / size + P[LIFT]);
  }
  /** From root bone space to the chains' frame. */
  private toWorld(x: number, y: number, z: number, i: number): void { const b = this.v.bones[0], S = b.scale, p = b.position; qTurn(F, i, this.flip, 0, x * S.x, y * S.y, z * S.z); qTurn(F, i, F, 0, F[i] + p.x, F[i + 1] + p.y, F[i + 2] + p.z); F[i] -= this.offset.x; F[i + 1] -= this.offset.y; F[i + 2] -= this.offset.z; }

  private showFace(dt: number): void {
    const c = this.actor, f = c.face, now = this.face, e = this.eyes, first = this.fresh;
    for (let i = 0; i < FACE; i++) now[i] += (f[i] - now[i]) * (first ? 1 : 1 - Math.exp(-FACE_RATE[i] * dt));
    // blinking: every few seconds, sometimes twice, less often at speed
    this.blinkIn -= dt * (1 - 0.55 * clamp01(c.sp)); this.blinkT += dt; if (this.blinkIn < 0) { this.blinkT = 0; this.blinkIn = c.rng.chance(0.2) ? 0.24 : c.rng.range(1.6, 5.5); } this.squint = Math.max(0, this.squint - dt * 4.2);
    const slow = 1 + 1.6 * now[SLEEPY], lid = Math.max(clamp01(now[BLINK]), hump(this.blinkT / slow, 0, 0.055, 0.085, 0.17) * (1 - 0.6 * now[WIDE_EYED]), clamp01(this.squint * 1.5) * 0.92); e.uBlink.value.set(Math.max(lid, clamp01(now[WINK])), lid);
    e.uHappy.value = clamp01(now[HAPPY]); e.uAngry.value = clamp(this.nature.angry * (1 - clamp01(now[HAPPY])) + now[ANGRY], -1, 1); e.uSleepy.value = clamp01(Math.max(this.nature.sleepy * (1 - now[WIDE_EYED]), now[SLEEPY])); e.uWide.value = clamp01(now[WIDE_EYED]); e.uPupil.value = clamp01(now[PUPIL]); e.uEyeFx.value = c.eyes;
    if (this.googly) { const x = this.googly[0], y = this.googly[1]; x.step(clamp(now[GAZE_X] - 0.05 * this.speed[ER] - 0.03 * this.speed[EW], -1, 1), dt); y.step(clamp(now[GAZE_Y] - 0.16 * this.headV, -1, 1), dt); e.uGaze.value.set(clamp(x.x, -1, 1), clamp(y.x, -1, 1)); } else e.uGaze.value.set(clamp(now[GAZE_X], -1, 1), clamp(now[GAZE_Y], -1, 1));
    this.v.bones[BONE.jaw].rotation.set(clamp(now[JAW], 0, 1.05), 0, 0); this.coat.uMouth.value.y = clamp01(now[TONGUE]); this.coat.uCatK.value.z = this.nature.blush + (1.5 - this.nature.blush) * clamp01(now[BLUSH]); this.v.bare(clamp01(now[CLAWS]));
  }
}
const IDENTITY = new Float64Array([0, 0, 0, 1]), MOODS: CatAnimInput['mood'][] = ['happy', 'angry', 'smug', 'sad', 'panic', 'sleepy'];
