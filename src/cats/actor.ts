// What a pose may know about the cat that strikes it: its measurements, what it is doing, and a few ways to put limbs in place.
import * as THREE from 'three';
import type { CatAnimInput } from '../core/types.ts';
import { clamp, clamp01, damp, lerp, mod, smooth } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import { BP, BW, BX, BY, BZ, CHANNELS, FLEX, FOOT, J, KNEE, LEG, LEGS, ROLL, Solver, TOES, X, Y, YAW, Z, qEuler, qTurn, type Pose } from './pose.ts';
import { BONE, type CatRig } from './rig.ts';

/** Channels of a face; see EyeUniforms in face.ts. BLINK closes both eyes, WINK the left one only. Claws are not in the face, but they speak the same language. */
export const
  BLINK = 0, WINK = 1, HAPPY = 2, ANGRY = 3, SLEEPY = 4, WIDE_EYED = 5, PUPIL = 6, GAZE_X = 7, GAZE_Y = 8, JAW = 9, TONGUE = 10, BLUSH = 11, CLAWS = 12, FACE = 13;

export const TAU = Math.PI * 2;
/** Goes from 0 to 1 while x goes from a to b, with soft ends; b may be smaller than a. */
export const ramp = (x: number, a: number, b: number): number => smooth((x - a) / (b - a));
/** 0 outside a..d, 1 between b and c. */
export const hump = (x: number, a: number, b: number, c: number, d: number): number => ramp(x, a, b) * (1 - ramp(x, c, d));
/** A cosine wave with its crest at phase `at`; everything in whole turns. */
export const crest = (phase: number, at: number): number => Math.cos((phase - at) * TAU);
export const easeOut = (t: number, power = 3): number => 1 - (1 - clamp01(t)) ** power;
/** Overshoots by about a tenth and settles on 1. */
export const spring = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

/** The stride for the present speed: its length, how much of each gait is in it, and per leg how much of it is spent on the ground, over what distance, when it begins and when it should. See chooseStride and changeStep in gait.ts. */
export interface Stride { length: number; gallop: number; trot: number; move: number; onGround: number[]; ahead: number[]; at: number[]; to: number[] }

const V = new Float64Array(3), R = new Float64Array(4);

export class Actor {
  readonly rig: CatRig; readonly solver: Solver;
  /** Body size, leg length (1 = a default cat for both), height of the trunk's axis. */
  readonly s: number; readonly u: number; readonly H: number;
  /** From the trunk's axis down to the belly; from the hips to what it sits on. */
  readonly belly: number; readonly seat: number;
  readonly round: number; // 0 slender .. 1 as round as they come
  readonly stub: number; // 1 = the belly nearly sweeps the floor
  readonly bush: number; // 1 = a tail like a feather boa: carried lower and to the side, or nobody would see the rest of the cat
  readonly rng: Rng;
  // this frame
  in!: CatAnimInput; dt = 0;
  /** Seconds since the animator began, and since the current act did. */
  time = 0; t = 0;
  // signals without jumps
  v = 0; sp = 0; dir = 1; steer = 0; drift = 0; drifting = 0; tier = 0; boost = 0; zoom = 0; brake = 0; push = 0; up = 0; impact = 0;
  /** Which side the tail leans to when nothing else decides: it must not hide the head from the camera behind. */
  readonly tailSide: 1 | -1;
  /** Phase of the gait and of the quick little steps in a skid, whole turns. */
  ph = 0; scrabble = 0;
  readonly stride: Stride = { length: 1, gallop: 0, trot: 0, move: 0, onGround: [0.6, 0.6, 0.6, 0.6], ahead: [0.5, 0.5, 0.5, 0.5], at: [0.25, 0.75, 0, 0.5], to: [0.25, 0.75, 0, 0.5] };
  /** The face the act wants; `eyes` = uEyeFx in face.ts (dizzy, crosses...). */
  readonly face = new Float64Array(FACE); eyes = 0;
  /** Turns of the whole cat about its middle (pitch, yaw, roll); full turns count as none. */
  readonly spin = new Float64Array(3);
  /** How much the head may follow `look` right now, how freely the ears act on their own, how much the mood shows. */
  attention = 1; earsFree = 1; moody = 1;
  /** What the cat did before this act, and on which side its last wall was. */
  came = ''; wall = 0;
  /** While it climbs over a ledge: how high above the paws' ground and how far ahead the edge is. */
  edgeY = 1; edgeZ = 0.5;
  /** Counts tricks, so that a cat does not always do the same thing; and the side the present one turns to, settled when it begins. */
  turn = 0; way: 1 | -1 = 1;
  /** Which way the cat swings round when it brakes (with the wheel, or the other way than last time), and how far it has come. `press` lets `brake` set in gently: a dab at the brakes hardly shows. */
  stop: 1 | -1 = 1; swing = 0; private press = 0;
  /** Pitch of a cat in flight from a cannon. */
  nose = 0;
  private readonly scratch: Pose = new Float64Array(CHANNELS);

  constructor(rig: CatRig, bones: THREE.Bone[], geometry: THREE.BufferGeometry, name: string) {
    this.rig = rig; this.solver = new Solver(rig, bones); this.s = rig.size; this.H = rig.anatomy.trunkY * rig.size; this.u = this.H / 0.655; this.round = clamp01((rig.anatomy.look.chonk - 0.9) / 0.6); this.bush = clamp01((rig.anatomy.look.tailFluff - 1.1) / 0.7);
    this.rng = new Rng(name); this.tailSide = -1; this.time = this.rng.range(0, 50);
    // measured on the skin: how far the belly is below the spine, and how far the rump reaches from the hips when it is tipped back by 40 degrees
    const p = geometry.getAttribute('position'), si = geometry.getAttribute('skinIndex'), sw = geometry.getAttribute('skinWeight'), s = this.s, hip = rig.rest[BONE.hips]; let belly = this.H, seat = 0;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), z = p.getZ(i), back = z < -0.26 * s, mid = z > -0.16 * s && z < 0.1 * s; if ((!back && !mid) || Math.abs(p.getX(i)) > 0.10 * s) continue;
      let trunk = 0; for (let k = 0; k < 4; k++) { const b = si.getComponent(i, k); if (b <= BONE.chest) trunk += sw.getComponent(i, k); } if (trunk < 0.6) continue;
      if (mid) belly = Math.min(belly, y); else seat = Math.max(seat, 0.766 * (hip.y - y) + 0.643 * (hip.z - z));
    }
    this.belly = this.H - belly; this.seat = seat; this.stub = clamp01((0.42 - belly / s) / 0.24);
  }

  /** Slow, smooth, never quite repeating: -1..1. `f` = radians per second, `k` tells one use from another. */
  drifty(f: number, k: number): number { const t = this.time * f; return (Math.sin(t + k) + 0.62 * Math.sin(t * 1.618 + k * 2.7)) / 1.62; }
  shiver(k: number): number { return Math.sin(this.time * 97 + k * 2.1); }

  signals(dt: number, a: CatAnimInput): void {
    const v = Math.abs(a.speed), was = this.v; this.in = a; this.dt = dt; this.time += dt; this.t += dt;
    this.v += (v - this.v) * damp(v < this.v ? 14 : 9, dt); this.sp += (a.speed01 - this.sp) * damp(8, dt); this.dir += ((a.speed < -0.4 ? -1 : 1) - this.dir) * damp(12, dt); this.steer += (a.steer - this.steer) * damp(11, dt);
    this.drift += (a.drift - this.drift) * damp(a.drift ? 10 : 7, dt); this.drifting += (Math.abs(a.drift) - this.drifting) * damp(a.drift ? 12 : 7, dt); this.tier += (a.driftTier - this.tier) * damp(7, dt);
    if (Math.abs(this.swing) < 0.05) { if (!a.braking) this.stop = this.swing > 0 ? -1 : 1; else if (Math.abs(a.steer) > 0.15) this.stop = a.steer > 0 ? 1 : -1; }
    this.swing += (this.press * this.stop - this.swing) * damp(7, dt);
    this.boost += (a.boost - this.boost) * damp(a.boost > this.boost ? 12 : 4, dt); this.zoom += (a.zoomies - this.zoom) * damp(7, dt); this.press += ((a.braking && a.speed > 3 ? 1 : 0) - this.press) * damp(20, dt); this.brake += (this.press - this.brake) * damp(20, dt);
    if (dt > 0) this.push += (clamp((this.v - was) / dt / 25, -1.2, 1.2) - this.push) * damp(8, dt); this.up = a.vUp;
  }

  /** Takes the signals as they are, without a run-up: for the first frame, and when something has hit the cat. */
  snap(a: CatAnimInput): void {
    this.v = Math.abs(a.speed); this.sp = a.speed01; this.dir = a.speed < -0.4 ? -1 : 1; this.steer = a.steer; this.drift = a.drift; this.drifting = Math.abs(a.drift); this.tier = a.driftTier; this.boost = a.boost; this.zoom = a.zoomies; this.brake = this.press = a.braking && a.speed > 3 ? 1 : 0; this.swing = this.brake * this.stop; this.push = 0;
  }

  // ------------------------------------------------------------------------------------------ limbs

  /** One paw: position from where it stands at rest (x outward), pitch of foot and toes, then outward turn, outward tilt, knee outward. */
  paw(P: Pose, i: number, x: number, y: number, z: number, foot = 0, toes = 0, yaw = 0, roll = 0, knee = 0): void {
    const b = LEGS + i * LEG, side = i % 2 ? -1 : 1; P[b + X] = x * side; P[b + Y] = y; P[b + Z] = z; P[b + FOOT] = foot; P[b + TOES] = toes; P[b + YAW] = yaw * side; P[b + ROLL] = roll * side; P[b + KNEE] = knee;
  }
  front(P: Pose, x: number, y: number, z: number, foot = 0, toes = 0, yaw = 0, roll = 0, knee = 0): void { this.paw(P, 0, x, y, z, foot, toes, yaw, roll, knee); this.paw(P, 1, x, y, z, foot, toes, yaw, roll, knee); }
  hind(P: Pose, x: number, y: number, z: number, foot = 0, toes = 0, yaw = 0, roll = 0, knee = 0): void { this.paw(P, 2, x, y, z, foot, toes, yaw, roll, knee); this.paw(P, 3, x, y, z, foot, toes, yaw, roll, knee); }

  /** Moves the trunk (as turned and bent so far) so that the hips are `y` above the ground and at `z`. */
  seatAt(P: Pose, y: number, z: number): void {
    const S = this.solver; S.frames(P); P[BY] += y - S.p[J.hips * 3 + 1]; P[BZ] += z - S.p[J.hips * 3 + 2]; P[BX] -= S.p[J.hips * 3];
  }
  /** Puts a paw relative to its own shoulder or hip, in axes that turn with the chest or pelvis: for limbs that hang free. x is outward. */
  hang(P: Pose, i: number, x: number, y: number, z: number, foot = 0, toes = 0, roll = 0, knee = 0): void {
    const S = this.solver, front = i < 2, side = i % 2 ? -1 : 1, l = this.rig.legs[i]; S.frames(P); qTurn(V, 0, S.q, (front ? J.chest : J.hips) * 4, x * side, y, z);
    const tilt = P[BP] + (front ? 0.5 : -0.5) * P[FLEX]; this.paw(P, i, 0, S.sockets[i * 3 + 1] + V[1] - l.ball[1], S.sockets[i * 3 + 2] + V[2] - l.ball[2], tilt + foot, tilt + toes, side * P[BW], roll, knee); P[LEGS + i * LEG + X] = S.sockets[i * 3] + V[0] - l.ball[0];
  }
  /** Same, relative to the head: a paw that is being licked. */
  toHead(P: Pose, i: number, x: number, y: number, z: number, foot: number, toes: number, roll = 0, knee = 0): void {
    const S = this.solver, l = this.rig.legs[i], side = i % 2 ? -1 : 1; S.frames(P); qTurn(V, 0, S.q, J.head * 4, x * side, y, z); this.paw(P, i, 0, S.p[J.head * 3 + 1] + V[1] - l.ball[1], S.p[J.head * 3 + 2] + V[2] - l.ball[2], foot, toes, 0, roll, knee); P[LEGS + i * LEG + X] = S.p[J.head * 3] + V[0] - l.ball[0];
  }
  /** Stands the front paws below the shoulders, wherever those have gone. */
  propUp(P: Pose, inward = 0, ahead = 0): void {
    const S = this.solver; S.frames(P); for (let i = 0; i < 2; i++) { const l = this.rig.legs[i]; this.paw(P, i, -inward, 0, S.sockets[i * 3 + 2] + ahead - l.ball[2]); P[LEGS + i * LEG + X] += S.sockets[i * 3] - l.hip[0]; }
  }

  /** How high the cat has to be lifted, turned as it is by `spin`, so that neither its head nor its back goes into the ground. */
  clearance(P: Pose): number {
    const S = this.solver, m = S.middle, r = this.rig, { headCenter: h, headRadius } = r, neck = r.rest[BONE.head]; let need = 0; S.frames(P); qEuler(R, 0, this.spin[0], this.spin[1], this.spin[2]);
    for (let i = 0; i < 3; i++) {
      const j = i === 0 ? J.head : i === 1 ? J.hips : J.chest, k = j * 3, big = i === 0 ? headRadius * 0.94 : i === 1 ? this.seat * 0.92 : this.belly; if (i) V[0] = V[1] = V[2] = 0; else qTurn(V, 0, S.q, k / 3 * 4, h.x - neck.x, h.y - neck.y, h.z - neck.z);
      qTurn(V, 0, R, 0, S.p[k] + V[0] - m[0], S.p[k + 1] + V[1] - m[1], S.p[k + 2] + V[2] - m[2]); need = Math.max(need, big - m[1] - V[1]);
    }
    return need;
  }

  /** Blends another act in: `act` fills a second pose, `w` of which is taken. */
  blend(P: Pose, w: number, act: (c: Actor, P: Pose) => void): void {
    if (w < 0.002) return; const Q = this.scratch; Q.set(P); act(this, Q); for (let i = 0; i < CHANNELS; i++) P[i] += (Q[i] - P[i]) * w;
  }
}
export { clamp, clamp01, lerp, mod, smooth };
