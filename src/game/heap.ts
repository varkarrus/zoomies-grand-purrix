// How twenty cats sleep: curled up, on their backs, on each other. The ready-made acts know one way to sleep, which is not enough for a heap, so a
// sleeper slips a pose of its own in between the animator and the bones: tail, ears, bells and bellies follow it as they follow everything else.
import * as THREE from 'three';
import { BLINK, GAZE_X, GAZE_Y, HAPPY, PUPIL, SLEEPY, TAU, WIDE_EYED, WINK, hump, ramp, type Actor } from '../cats/actor.ts';
import { layTail, sitUp } from '../cats/acts.ts';
import { BEND, BLADES, BP, BR, BX, BY, BZ, DROOP, EARL, EP, ER, EW, FLEX, FOOT, J, KNEE, LAY, LEG, LEGS, LEN, NECK, ROLL, SQ, Solver, TOES, TS, TT, TW, TWIST, X, Y, YAW, Z, qTurn, type Pose } from '../cats/pose.ts';
import type { CatVisual } from '../cats/visual.ts';
import { BONE } from '../cats/rig.ts';
import type { CatAnimInput, CatStatus, GeoData } from '../core/types.ts';
import { lerp, mod } from '../core/math.ts';
import { Rng } from '../core/rng.ts';

/** What a nap may know besides the cat: which side it lies on, how full the lungs are (0..1), how hard it is running in its dream (0..1) and with what phase, and how high its pillow is (0: none). */
export interface Sleeping { side: 1 | -1; b: number; dream: number; run: number; t: number; up: number }
export type Nap = (c: Actor, P: Pose, z: Sleeping) => void;

const V = new Float64Array(3), V3A = new THREE.Vector3(), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), RIGHT = new THREE.Vector3(1, 0, 0), FLATFOOT = -0.98;

/** Puts a paw where its own shoulder or hip wants it (outward, up and forward in the axes of chest or pelvis, however those lie) and turns it with the body. `bend` curls the wrist or hock, `toes` the toes on top of that. */
function limb(c: Actor, P: Pose, i: number, x: number, y: number, z: number, bend = 0, toes = 0, knee = 0.1): void {
  const S = c.solver, l = c.rig.legs[i], j = (i < 2 ? J.chest : J.hips) * 4, b = LEGS + i * LEG, o = i * 3; S.frames(P); qTurn(V, 0, S.q, j, x * (i % 2 ? -1 : 1), y, z);
  Q.set(S.q[j], S.q[j + 1], S.q[j + 2], S.q[j + 3]).multiply(R.setFromAxisAngle(RIGHT, bend)); E.setFromQuaternion(Q, 'YXZ');
  P[b + X] = S.sockets[o] + V[0] - l.ball[0]; P[b + Y] = S.sockets[o + 1] + V[1] - l.ball[1]; P[b + Z] = S.sockets[o + 2] + V[2] - l.ball[2]; P[b + FOOT] = E.x; P[b + TOES] = E.x + toes * Math.cos(E.z); P[b + YAW] = E.y; P[b + ROLL] = E.z; P[b + KNEE] = knee;
}
/** Puts a paw down at a place on the ground (measured from the middle of the cat). */
function put(c: Actor, P: Pose, i: number, x: number, y: number, z: number, foot = 0, yaw = 0, roll = 0, knee = 0.1): void { const l = c.rig.legs[i], b = LEGS + i * LEG; P[b + X] = x - l.ball[0]; P[b + Y] = y; P[b + Z] = z - l.ball[2]; P[b + FOOT] = P[b + TOES] = foot; P[b + YAW] = yaw; P[b + ROLL] = roll; P[b + KNEE] = knee; }

/** Curled up, nose under the tail. */
const curl: Nap = (c, P, z) => {
  const { s, H, solver: S } = c, k = z.side; P[BP] = 0.02; P[BY] = c.belly * 0.86 - H; P[BR] = 0.16 * k; P[FLEX] = 0.42; P[BEND] = 1.75 * k; P[SQ] = -0.02 + 0.06 * z.b; P[BZ] = -0.05 * s; P[LEN] = -0.05; P[BLADES] = -0.4; S.frames(P); const hx = S.p[J.head * 3], hz = S.p[J.head * 3 + 2];
  for (let i = 0; i < 4; i++) { const near = (i % 2 ? -1 : 1) === k, o = i * 3; if (i < 2) put(c, P, i, lerp(S.sockets[o], hx, 0.55) + k * 0.02 * s, 0.004 * s, lerp(S.sockets[o + 2], hz, 0.55) + (near ? 0 : 0.05) * s + 0.02 * s * z.dream * Math.sin(z.run), 0.2, k * 1.2, 0, 0.35); else put(c, P, i, S.sockets[o] + k * (near ? 0.16 : 0.14) * s, 0.004 * s, S.sockets[o + 2] + 0.16 * s, FLATFOOT, k * 0.7, 0, 0.35); }
  P[NECK] = 0.5; P[EP] = 0.18 + 0.02 * z.b; P[EW] = 1.55 * k; P[ER] = 0.3 * k; layTail(P, k, 2.3, 0.01); P[TW] = k;
};

/** On its side, legs to the front, one cheek on the floor. Dreams run along. */
const flop: Nap = (c, P, z) => {
  const { s, u, rig } = c, k = z.side, half = Math.max(0.17 * s, 0.2 * s * rig.anatomy.width); P[BR] = 1.38 * k; P[BY] = half - c.H; P[BX] = -k * 0.1 * s; P[FLEX] = 0.3; P[BEND] = -0.2 * k; P[TWIST] = 0.1 * k; P[SQ] = -0.02 + 0.07 * z.b;
  const at = [0.42, 0.2, 0.16, 0.34, 0.05, 0.3, 0.44, 0.19, -0.06, 0.4, 0.05, -0.26];
  for (let j = 0; j < 4; j++) { const i = k > 0 ? j : j ^ 1, a = z.run + [0, 2.6, 3.1, 5.2][j], q = z.dream * s; put(c, P, i, k * (at[j * 3] * u + 0.1 * s), at[j * 3 + 1] * s - rig.legs[i].ball[1] + 0.02 * s + 0.05 * q * Math.max(0, Math.cos(a)), at[j * 3 + 2] * s + 0.11 * q * Math.sin(a), 0.5 * z.dream * Math.sin(a - 0.8), 0.25 * k, 1.25 * k); }
  P[NECK] = -0.1; P[EP] = 0.1; P[EW] = 0.62 * k; P[ER] = 1.12 * k; P[LAY] = 1; P[TW] = -0.5 * k; P[TS] = k * (0.9 + 0.3 * Math.sin(z.t * 0.6)); P[TT] = 0.25 * Math.max(0, Math.sin(z.t * 0.83));
};

/** On its back, four paws in the air, no shame. */
const bellyUp: Nap = (c, P, z) => {
  const { s, rig } = c, k = z.side, half = Math.max(0.16 * s, 0.19 * s * rig.anatomy.width); P[BR] = 2.72 * k; P[BY] = half - c.H; P[FLEX] = 0.3; P[BEND] = -0.25 * k; P[SQ] = -0.02 + 0.07 * z.b; P[BP] = 0.04;
  const q = z.dream; for (let i = 0; i < 2; i++) limb(c, P, i, 0.01 * s, (-0.27 - 0.02 * i) * s, (0.13 + 0.05 * q * Math.sin(z.run + i * 2.4)) * s, 1.5, 0.7, 0.25);
  for (let i = 2; i < 4; i++) limb(c, P, i, 0.1 * s, -0.33 * s, (0.07 - 0.1 * (i - 2) + 0.05 * q * Math.sin(z.run + 1 + i * 2.4)) * s, 0.7, 0.5, 0.75);
  P[NECK] = -0.15; P[EP] = -0.05; P[EW] = 0.75 * k; P[ER] = 1.62 * k; P[LAY] = 1; P[TW] = 0.3 * k; P[TS] = 0.8 * k;
};

/** Flat as a rug: chin on the floor, hind legs left behind. */
const rug: Nap = (c, P, z) => {
  const { s, H } = c, k = z.side; P[BY] = c.belly * 0.86 - H; P[BP] = 0.1; P[FLEX] = -0.12; P[BEND] = 0.2 * k; P[SQ] = -0.02 + 0.06 * z.b; P[BLADES] = -0.3;
  put(c, P, 0, 0.2 * s, 0, 0.72 * s, 0.05, 0.25, 0, 0.5); put(c, P, 1, -0.17 * s, 0, 0.62 * s, 0.05, -0.2, 0, 0.5); put(c, P, 2, 0.24 * s, 0, -0.86 * s, 2.7, 0.35, 0, 0.7); put(c, P, 3, -0.24 * s, 0, -0.8 * s, 2.7, -0.35, 0, 0.7);
  P[NECK] = 1.02; P[EP] = 0.06; P[EW] = 0.28 * k; P[ER] = 0.16 * k; layTail(P, k, 0.7, 0.015);
};

/** The loaf, with the light out. */
const loafed: Nap = (c, P, z) => {
  const { s, H } = c, k = z.side, nod = 0.5 + 0.5 * Math.sin(z.t * 0.55); P[BP] = -0.03; P[FLEX] = 0.34; P[SQ] = -0.01 + 0.05 * z.b; P[BY] = c.belly * 0.93 - H; P[LEN] = -0.04; P[BLADES] = -0.4;
  c.front(P, -0.045 * s, 0.045 * s, -0.15 * s, 1.5, 1.6, -0.15, 0, 0.1); c.hind(P, 0.035 * s, 0, 0.17 * s, FLATFOOT, 0, 0.12, 0, 0.35); P[NECK] = 0.16 + 0.12 * nod; P[EP] = 0.16 + 0.14 * nod; P[EW] = 0.12 * k; P[ER] = 0.08 * k; layTail(P, k, 2.5);
};

/** Sitting up like the one in the shop window. It is not awake; the paw does that on its own. */
const charm: Nap = (c, P, z) => {
  const k = z.side, beat = Math.sin(z.t * 2.1); sitUp(c, P, 0.3); P[SQ] = 0.03 * z.b; P[NECK] = 0.1; P[EP] = 0.16 + 0.03 * z.b; P[ER] = 0.12 * k; P[EW] = 0.1 * k; c.toHead(P, 1, 0.3 * c.s, (0.12 + 0.05 * beat) * c.s, 0.2 * c.s, 1.1 + 0.4 * beat, 1.7 + 0.5 * beat, 0, 0.3); layTail(P, k, 2.3);
};

/** The hero of the evening: curled round the prize from behind, both arms over it, one cheek on top. How far the chest has to come up for that is `up`; paws are measured from the head along the cup, up from the bed, and towards us. */
const pillow: Nap = (c, P, z) => {
  const { s, H, solver: S } = c, { side: k, up } = z, near = k > 0 ? 0 : 1; P[BY] = c.belly * 0.86 - H; P[BP] = -0.12 - 0.35 * up; P[FLEX] = 0.3; P[BEND] = 1.05 * k; P[BR] = 0.08 * k; P[SQ] = -0.02 + 0.055 * z.b; P[BLADES] = 0.15; P[NECK] = 0.45 - 0.6 * up;
  S.frames(P); const hx = S.p[J.head * 3], hz = S.p[J.head * 3 + 2], cos = Math.cos(AROUND), sin = -k * Math.sin(AROUND), paw = (i: number, along: number, y: number, out: number, foot: number, yaw: number): void => put(c, P, i, hx + k * along * cos - out * sin, y, hz + k * along * sin + out * cos, foot, k * yaw, 0, 0.5);
  paw(near, 0.5, 0.3, 0.32, 1.2, AROUND - 0.1); paw(near ^ 1, -0.42, 0.3, 0.42, 1.3, AROUND); put(c, P, 2 + near, k * 0.5 * s, 0, -0.3 * s, FLATFOOT, k * 1.3, 0, 0.6); put(c, P, 2 + (near ^ 1), k * 0.16 * s, 0, -0.12 * s, FLATFOOT, k * 0.8, 0, 0.6);
  P[EP] = 0.2; P[EW] = 1.12 * k; P[ER] = -0.45 * k; layTail(P, k, 2.2, 0.012); P[TW] = 0.8 * k;
};
/** How far it lies turned away from us, in radians: nearly along the cup. */
const AROUND = 1.22;

/** On its back at an edge, the head hanging down over it: the world is upside down, and that is the world's problem. */
const bat: Nap = (c, P, z) => {
  const { s, rig } = c, k = z.side, half = Math.max(0.16 * s, 0.19 * s * rig.anatomy.width), sway = Math.sin(z.t * 0.8), q = z.dream; P[BR] = 3.02 * k; P[BY] = half - c.H; P[FLEX] = 0.25; P[BEND] = 0.15 * k; P[SQ] = -0.02 + 0.07 * z.b;
  for (let i = 0; i < 2; i++) limb(c, P, i, 0.05 * s, (-0.3 - 0.03 * i) * s, (0.2 + 0.05 * q * Math.sin(z.run + i * 2.4)) * s, 1.3, 0.7, 0.3); for (let i = 2; i < 4; i++) limb(c, P, i, 0.13 * s, -0.36 * s, (0.02 - 0.1 * (i - 2)) * s, 0.7, 0.5, 0.75);
  P[NECK] = -0.75; P[EP] = 0.1; P[EW] = 0.12 * k + 0.02 * sway; P[ER] = (2.95 + 0.03 * sway) * k; P[LAY] = 1; P[TW] = 0.3 * k; P[TS] = 0.8 * k;
};
/** Belly down on somebody's back, one leg to every side. */
const drape: Nap = (c, P, z) => {
  const { s, H } = c, k = z.side, sway = Math.sin(z.t * 0.9); P[BY] = c.belly * 0.86 - H; P[BP] = 0.06; P[FLEX] = 0.25; P[BEND] = 0.18 * k; P[SQ] = -0.02 + 0.06 * z.b; P[BLADES] = 0.5;
  for (let i = 0; i < 2; i++) limb(c, P, i, 0.13 * s, -0.4 * s, (0.1 + 0.02 * sway) * s, 0.9, 0.5, 0.4); for (let i = 2; i < 4; i++) limb(c, P, i, 0.2 * s, -0.36 * s, 0.05 * s, 0.4, 0.5, 0.7);
  P[NECK] = 0.95; P[EP] = 0.12; P[EW] = 0.55 * k; P[ER] = 0.35 * k; layTail(P, k, 0.9, 0.02);
};

export const NAPS = { curl, flop, bellyUp, rug, loafed, charm, pillow, bat, drape } satisfies Record<string, Nap>;
export type NapName = keyof typeof NAPS;

/** Filled and emptied: in quickly, out slowly, then nothing for a while. */
const breath = (x: number): number => (x < 0.38 ? ramp(x, 0, 0.38) : 1 - ramp(x, 0.38, 0.84));
/** Input for the animator of a cat that is not going anywhere. */
export const still = (pose: CatAnimInput['pose']): CatAnimInput => ({
  state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0, mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'neutral', pose,
});
const LYING = still('sleep'); export const DRY: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 };

/** Points the pupils at a place in the world, whatever the head is doing, as far as eyes can turn. */
function gazeAt(f: Float64Array, v: CatVisual, at: THREE.Vector3, k: number): void {
  const e = V3A.copy(at).applyMatrix4(M.copy(v.bones[BONE.head].matrixWorld).invert()), z = Math.max(0.1, e.z); f[GAZE_X] = k * Math.max(-1, Math.min(1, 1.5 * Math.atan2(e.x, z))); f[GAZE_Y] = k * Math.max(-1, Math.min(1, 1.5 * Math.atan2(e.y, Math.max(0.1, Math.hypot(e.x, z)))));
}
/** One cat in bed. */
export class Sleeper {
  readonly visual: CatVisual; readonly z: Sleeping; private nap: Nap; private pace: number; private lungs = 0; private rng: Rng; private twitch = [9, 9]; private next: number[]; /** How wildly it runs in its sleep, 0..1. */ readonly dreams: number; private peek: boolean;
  /** Whoever lies on somebody goes up and down with them. */
  on: Sleeper | null = null; private y = 0;
  /** Something is up: the ears know first (0..1), then the eyes (0..1). From then on nobody moves a hair. */
  ears = 0; eyes = 0;
  /** What they look at when they open. */
  stare: THREE.Vector3 | null = null;

  constructor(visual: CatVisual, nap: NapName, o: { side?: 1 | -1; dreams?: number; peek?: boolean } = {}) {
    this.visual = visual; this.nap = NAPS[nap]; this.dreams = o.dreams ?? 0; this.peek = o.peek ?? false; const r = this.rng = new Rng(`${visual.def.id} asleep`); this.next = [r.range(1, 7), r.range(1, 7)];
    this.pace = r.range(0.27, 0.33) / Math.sqrt(visual.rig.size); this.z = { side: o.side ?? 1, b: 0, dream: 0, run: r.range(0, TAU), t: o.dreams ? 1 : r.range(0, 40), up: 0 }; // who dreams does it when the camera comes past
    const c = visual.animator.actor, S = c.solver; S.apply = (P, flip, base) => { this.lie(c, P); Solver.prototype.apply.call(S, P, flip, base); };
  }
  /** From here on the root stays where it is, and everybody breathes in their own time. */
  settled(on: Sleeper | null): void { this.on = on; this.y = this.visual.root.position.y; this.lungs = this.rng.next(); }

  private lie(c: Actor, P: Pose): void {
    const { z, ears, eyes, peek } = this, f = c.face; P.fill(0); f.fill(0); this.nap(c, P, z); f[peek ? WINK : BLINK] = 1 - eyes; f[SLEEPY] = peek ? 0 : 1 - eyes; f[HAPPY] = peek ? 0 : 0.4 * (1 - eyes); f[WIDE_EYED] = eyes; f[PUPIL] = lerp(0.6, 0.9, eyes);
    if (this.stare && eyes > 0) gazeAt(f, this.visual, this.stare, eyes);
    for (let i = 0; i < 2; i++) { const t = this.twitch[i]; P[EARL + i] = lerp(0.3, -0.12, ears) + (t < 0.34 ? 0.5 * Math.sin(t * 46) * (1 - t / 0.34) : 0); } P[DROOP] = lerp(0.26, -0.2, ears); P[EP] -= 0.07 * ears;
  }

  update(dt: number): void {
    const { z } = this; if (this.ears === 0) { // whoever listens does not breathe
      this.lungs += dt * this.pace; z.b = breath(mod(this.lungs, 1)); z.t += dt; const d = mod(z.t, 11); z.dream = this.dreams * hump(d, 2, 3, 6.5, 8); z.run += dt * (9 + 5 * z.dream);
      for (let i = 0; i < 2; i++) { this.twitch[i] += dt; if ((this.next[i] -= dt) < 0) { this.next[i] = this.rng.range(3, 10); this.twitch[i] = 0; } } if (this.on) this.visual.root.position.y = this.y + 0.04 * this.on.z.b * this.on.visual.rig.size;
    } else this.twitch.fill(9);
    this.visual.update(dt, LYING, DRY);
  }
}

/** One cat that has been sitting here the whole time, as anybody can see. */
export class Sitter {
  readonly visual: CatVisual; readonly star: boolean; /** 1: looks along the row, at the one in the middle. */ turn = 0; /** 1: eyes shut. */ blink = 0; private way: number; private yaw = 0; private speed = 0; private gaze = 0; private eye = new THREE.Vector3(0, 6, 20); private input = still('sit');
  constructor(visual: CatVisual, x: number, y: number, z: number, star: boolean) {
    this.visual = visual; this.star = star; this.way = -Math.sign(x); visual.root.position.set(x, y, z); const c = visual.animator.actor, S = c.solver; S.apply = (P, flip, base) => { this.hold(c, P); Solver.prototype.apply.call(S, P, flip, base); };
    for (let i = 0; i < 12; i++) { visual.update(1 / 20, this.input, DRY); visual.root.updateMatrixWorld(true); }
  }
  private hold(c: Actor, P: Pose): void {
    const f = c.face, k = this.yaw; for (const i of [EW, EP, ER, BEND]) P[i] *= 0.12; layTail(P, 1, 2.35, 0); P[EW] += 1.12 * k; P[BEND] += 0.16 * k; P[ER] -= 0.06 * k; f[BLINK] = this.blink; f[WIDE_EYED] = 0.12; f[PUPIL] = 0.72; f[HAPPY] = 0;
    gazeAt(f, this.visual, this.eye, 1 - Math.abs(this.gaze)); f[GAZE_X] += this.gaze;
  }
  update(dt: number, eye: THREE.Vector3): void {
    this.eye.copy(eye); const to = this.turn * this.way, w = 15, off = this.yaw - to, push = (this.speed + w * off) * dt, e = Math.exp(-w * dt); this.yaw = to + (off + push) * e; this.speed = (this.speed - w * push) * e; this.gaze += (to - this.gaze) * (1 - Math.exp(-30 * dt)); // the eyes get there first
    this.visual.animator['blinkIn'] = 9; this.input.stateTime += dt; this.visual.update(dt, this.input, DRY); // whoever blinks first has done it
  }
}

// --------------------------------------------------------------------------------------------- lying down

const CELL = 0.09, X0 = -12.6, Z0 = -7.2, NX = 280, NZ = 94, SOFT = 0.07; // fur gives way by so much
const isHead = (b: number): boolean => b >= BONE.head && b <= BONE.jaw, isTorso = (b: number): boolean => b >= BONE.body && b < BONE.neck;
const isTrunk = (b: number): boolean => b >= BONE.body && b <= BONE.jaw || b === BONE.scapL || b === BONE.scapR;
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), TILT = new THREE.Quaternion(), YAW_ = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

/** How high things are all over the window seat, and whose back that is (-1: furniture). Cats are lowered onto it one after another, each onto those before. */
export class Relief {
  private h = new Float32Array(NX * NZ).fill(-9); private own = new Int8Array(NX * NZ).fill(-1);
  private cell(x: number, z: number): number { const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; }

  /** Furniture, triangle by triangle, as far as it is lower than `top`. */
  add(g: GeoData, at: THREE.Matrix4, top: number): void {
    const { position: p, index: t } = g; for (let k = 0; k < t.length; k += 3) {
      A.fromArray(p, t[k] * 3).applyMatrix4(at); B.fromArray(p, t[k + 1] * 3).applyMatrix4(at); C.fromArray(p, t[k + 2] * 3).applyMatrix4(at); if (Math.min(A.y, B.y, C.y) > top) continue;
      const i0 = Math.max(0, Math.floor((Math.min(A.x, B.x, C.x) - X0) / CELL)), i1 = Math.min(NX - 1, Math.floor((Math.max(A.x, B.x, C.x) - X0) / CELL)), j0 = Math.max(0, Math.floor((Math.min(A.z, B.z, C.z) - Z0) / CELL)), j1 = Math.min(NZ - 1, Math.floor((Math.max(A.z, B.z, C.z) - Z0) / CELL)), d = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z); if (Math.abs(d) < 1e-9) continue;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + (i + 0.5) * CELL - C.x, z = Z0 + (j + 0.5) * CELL - C.z, a = ((B.z - C.z) * x + (C.x - B.x) * z) / d, b = ((C.z - A.z) * x + (A.x - C.x) * z) / d; if (a < 0 || b < 0 || a + b > 1) continue; const y = a * A.y + b * B.y + (1 - a - b) * C.y; if (y <= top) this.h[j * NX + i] = Math.max(this.h[j * NX + i], y); }
    }
  }
  /** How far these points are above what is there, at the closest. */
  gap(points: Float32Array, m: THREE.Matrix4): number { let gap = Infinity; for (let k = 0; k < points.length; k += 3) { A.fromArray(points, k).applyMatrix4(m); const c = this.cell(A.x, A.z); if (c >= 0) gap = Math.min(gap, A.y - this.h[c]); } return gap; }
  /** Somebody lies here now. */
  lie(points: Float32Array, m: THREE.Matrix4, who: number): void { for (let k = 0; k < points.length; k += 3) { A.fromArray(points, k).applyMatrix4(m); for (let n = 0; n < 5; n++) { const c = this.cell(A.x + (n === 1 ? CELL : n === 2 ? -CELL : 0), A.z + (n === 3 ? CELL : n === 4 ? -CELL : 0)), y = n ? A.y - 0.03 : A.y; if (c >= 0 && y > this.h[c]) { this.h[c] = y; this.own[c] = who; } } } }

  /**
   * Lowers a cat onto what is there, at (x, z), and lets it settle: of all the ways to lie it takes the one that brings its middle down the furthest. Writes the place to
   * `m` and returns who carries it.
   */
  settle(points: Float32Array, x: number, z: number, yaw: number, m: THREE.Matrix4, level = false, soft = SOFT): number {
    YAW_.setFromAxisAngle(UP, yaw); let best = Infinity, bp = 0, br = 0, by = 0, who = -1; const e = M.elements;
    const tryIt = (pitch: number, roll: number): void => {
      M.makeRotationFromQuaternion(TILT.setFromEuler(E.set(pitch, 0, roll, 'YXZ')).premultiply(YAW_)); let lift = -Infinity, on = -1, sum = 0;
      for (let k = 0; k < points.length; k += 3) { const a = points[k], b = points[k + 1], c = points[k + 2], y = e[1] * a + e[5] * b + e[9] * c; sum += y; const q = this.cell(x + e[0] * a + e[4] * b + e[8] * c, z + e[2] * a + e[6] * b + e[10] * c); if (q >= 0 && this.h[q] - y > lift) { lift = this.h[q] - y; on = q; } }
      const score = lift + (sum * 3) / points.length + 0.12 * (pitch * pitch + roll * roll); if (score < best - 1e-4) { best = score; bp = pitch; br = roll; by = lift - soft; who = on >= 0 ? this.own[on] : -1; }
    };
    tryIt(0, 0); if (!level) { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i || j) tryIt(i * 0.13, j * 0.13); for (const w of [0.065, 0.032]) { const p = bp, r = br; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) tryIt(p + i * w, r + j * w); } }
    TILT.setFromEuler(E.set(bp, 0, br, 'YXZ')).premultiply(YAW_); m.compose(A.set(x, by, z), TILT, B.set(1, 1, 1)); return who;
  }
}

/** Points on the skin of a cat as it lies now, seen from its root: of trunk and head, for it is they that need a bed, or of the bones asked for. */
export function skin(v: CatVisual, want = isTrunk, stride = 5): Float32Array {
  const g = v.body.geometry, p = g.getAttribute('position'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), out: number[] = [], { rest } = v.rig; M.copy(v.root.matrixWorld).invert();
  for (let i = 0; i < p.count; i += stride) {
    let top = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, top)) top = k; if (!want(si.getComponent(i, top))) continue; C.set(0, 0, 0);
    for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k), b = si.getComponent(i, k); if (w > 0) C.addScaledVector(A.set(p.getX(i), p.getY(i), p.getZ(i)).sub(rest[b]).applyMatrix4(v.bones[b].matrixWorld), w); } C.applyMatrix4(M); out.push(C.x, C.y, C.z);
  }
  return new Float32Array(out);
}

/** A place in the heap: where, how, and turned by how many degrees (0 looks at us). `who` lies there, unless it has to change places with a player. */
export interface Place { who: string; x: number; z: number; yaw: number; nap: NapName; side?: 1 | -1; dreams?: number; level?: boolean; /** Only for its owner: floats this high, or keeps one eye open. */ hover?: number; peek?: boolean }
/** Where the cup lies, on its side: the middle of its bowl. */
export const PILLOW = { x: -0.4, z: -1.5 };
/** From the bottom of the heap to the top. The first four are the middle of it and belong to the players; the very first one gets the cup. */
const HEAP: readonly Place[] = [
  { who: 'biscuit', x: 0, z: 0, yaw: -70, nap: 'pillow', side: 1, level: true }, { who: 'miso', x: -1.7, z: -0.78, yaw: -72, nap: 'curl', side: 1 }, { who: 'patches', x: -1.95, z: -3.1, yaw: -20, nap: 'rug', side: -1 }, { who: 'bean', x: 1.25, z: -0.75, yaw: -16, nap: 'rug', side: -1 },
  { who: 'bjorn', x: 3.0, z: -2.0, yaw: -92, nap: 'flop', side: 1 }, { who: 'noodle', x: 3.2, z: -2.2, yaw: -66, nap: 'drape', side: 1 }, { who: 'domino', x: -2.95, z: -0.5, yaw: 6, nap: 'bat', side: -1 }, { who: 'nebula', x: -4.2, z: -3.4, yaw: -75, nap: 'curl', side: 1, hover: 0.42 },
  { who: 'sesame', x: -4.55, z: -1.0, yaw: 84, nap: 'flop', side: -1, dreams: 1 }, { who: 'schrody', x: -6.3, z: -1.4, yaw: -86, nap: 'curl', side: 1, level: true, peek: true }, { who: 'boxcar', x: -7.55, z: -3.05, yaw: 24, nap: 'loafed', side: 1 }, { who: 'loaf', x: 4.75, z: -0.95, yaw: -14, nap: 'loafed', side: -1, level: true },
  { who: 'saffron', x: 6.75, z: -0.9, yaw: -50, nap: 'rug', side: 1 }, { who: 'duchess', x: 6.1, z: -3.1, yaw: 60, nap: 'curl', side: -1 }, { who: 'lucky', x: 4.55, z: -5.95, yaw: -6, nap: 'charm', side: 1, level: true }, { who: 'void', x: 1.8, z: -3.6, yaw: -64, nap: 'curl', side: 1 },
  { who: 'bilbo', x: -5.75, z: -3.6, yaw: 30, nap: 'bellyUp', side: 1, dreams: 0.4 }, { who: 'sashimi', x: 8.3, z: -2.9, yaw: -80, nap: 'flop', side: 1 }, { who: 'ceviche', x: 1.0, z: -2.5, yaw: -58, nap: 'curl', side: 1 }, { who: 'meowna', x: -9.3, z: -1.5, yaw: 70, nap: 'flop', side: -1 },
];
/** For cats that were taken in later, and for whoever they send away. */
const SPARE: readonly Place[] = [
  { who: '', x: -0.1, z: -0.47, yaw: 74, nap: 'curl', side: -1 }, { who: '', x: 6.4, z: -1.8, yaw: -76, nap: 'curl', side: 1 }, { who: '', x: -2.9, z: -3.5, yaw: 60, nap: 'curl', side: -1 }, { who: '', x: 8.6, z: -1.4, yaw: 84, nap: 'bellyUp', side: -1 },
];
/** Who lies where tonight: the players in the middle, and whoever would have lain there in the players' places. */
export function tonight(players: readonly string[], guests: readonly string[]): Place[] {
  const list = [...HEAP], names = list.map((p) => p.who), late = guests.filter((g) => !players.includes(g));
  players.slice(0, 4).forEach((who, i) => { const j = names.indexOf(who); if (j === i) return; if (j < 0) late.push(names[i]); else names[j] = names[i]; names[i] = who; });
  return [...list.map((p, i) => ({ ...p, who: names[i], ...(names[i] === p.who ? {} : { hover: 0, peek: false }) })), ...late.slice(0, SPARE.length).map((who, i) => ({ ...SPARE[i], who }))];
}

/** Lays one cat down where it belongs, on whatever is there already; the cup is there for the first one only, and only for its head. */
export function putToBed(p: Place, i: number, v: CatVisual, ground: Relief, bed: readonly Sleeper[], cup: Relief): Sleeper {
  const s = new Sleeper(v, p.nap, p), yaw = (p.yaw * Math.PI) / 180, m = new THREE.Matrix4(); v.root.position.set(0, 0, 0); v.root.quaternion.identity(); let { x, z } = p; const lie = (): void => { for (let k = 0; k < 3; k++) s.update(1 / 30); v.root.updateMatrixWorld(true); }; lie();
  if (p.nap === 'pillow') { // the chest comes up until the cheek lies on the cup, whatever the size of the cat. Cheeks are soft
    let low = 0, high = 1.6; for (let k = 0; k < 8; k++) { s.z.up = (low + high) / 2; lie(); v.bones[BONE.head].getWorldPosition(A).applyAxisAngle(UP, yaw); x = PILLOW.x + 0.1 - A.x; z = PILLOW.z - 0.06 - A.z; ground.settle(skin(v, isTorso, 9), x, z, yaw, m, true); if (cup.gap(skin(v, isHead, 9), m) < -0.13) low = s.z.up; else high = s.z.up; }
  }
  const points = skin(v), on = ground.settle(p.nap === 'pillow' ? skin(v, isTorso) : points, x, z, yaw, m, p.level); if (p.hover) m.elements[13] += p.hover; ground.lie(points, m, i); m.decompose(v.root.position, v.root.quaternion, v.root.scale); s.settled(on < 0 ? null : bed[on]); return s;
}
