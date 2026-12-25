// A pose is a list of numbers; the Solver turns it into bones.
//
// Everything is said in the space of the `root` bone: on the ground between the paws, +X the cat's left, +Y up, +Z forward.
// Lengths are world units, angles radians with the signs of rig.ts (pitch > 0 nose down, yaw > 0 to the left, roll > 0 left
// side up). Zero everywhere is the bind pose. The spine is given as one curve, heads and paws as where they should END UP, not
// as joint angles: a body may heave and bend as it likes while the head stays level and the paws stay where they were put.
import * as THREE from 'three';
import { BONE, type CatRig } from './rig.ts';

export type Pose = Float64Array;

export const
  BX = 0, BY = 1, BZ = 2, // the trunk is moved ...
  BP = 3, BW = 4, BR = 5, // ... and turned (pitch, yaw, roll) about its middle
  FLEX = 6, BEND = 7, TWIST = 8, // from pelvis to shoulders: arched like a frightened cat (+) or hollow (-); shoulders turned to the left (+); left shoulder up (+)
  HP = 9, HW = 10, HR = 11, // the pelvis alone: pitch, yaw, roll
  NECK = 12, // stretched forward and down (+) or carried high (-); the head keeps its direction
  EP = 13, EW = 14, ER = 15, // the head: pitch, yaw, roll as seen from outside, whatever the body does
  SQ = 16, LEN = 17, WIDE = 18, // squash (-) and stretch (+) along up, along the spine; extra width
  TP = 19, TC = 20, TT = 21, // tail: raised at the root, curled along its length (+ = up and forward), curl of the tip
  TW = 22, TS = 23, // tail swung to the left (+), curled sideways
  WAVE = 24, FLUFF = 25, LIMP = 26, // tail: a wave runs down it (amplitude), bottle-brush 0..1, muscles 0 .. wet rope 1
  EARL = 27, EARR = 28, DROOP = 29, // ears: folded back 0..1 (each), hanging out sideways (both)
  BLADES = 30, // shoulder blades raised, on top of what the legs do to them
  LIFT = 31, // the whole cat off the ground (unlike BY the paws come along)
  LAY = 32, // the tail lies on the floor the hind paws stand on, turning as TW and TS say; TP and TC have no say then
  STEADY = 33, // the tail is held out for balance 0..1: firm, and its root keeps its bearing while the pelvis nods below it
  LEGS = 34, LEG = 8, // four times (FL FR BL BR) the following eight numbers
  X = 0, Y = 1, Z = 2, // the ball of the paw, away from where it stands at rest
  FOOT = 3, TOES = 4, // pitch of the foot (wrist or hock to ball) and of the toes; + = heel up, sole turned to the rear
  YAW = 5, ROLL = 6, // of foot and toes together
  KNEE = 7, // elbow or knee turned outward
  CHANNELS = LEGS + 4 * LEG;

// ---------------------------------------------------------------------------- quaternions in long arrays

export type Nums = Float64Array;
/** Yaw, then pitch, then roll. */
export function qEuler(o: Nums, i: number, pitch: number, yaw: number, roll: number): void {
  const c1 = Math.cos(pitch / 2), c2 = Math.cos(yaw / 2), c3 = Math.cos(roll / 2), s1 = Math.sin(pitch / 2), s2 = Math.sin(yaw / 2), s3 = Math.sin(roll / 2);
  o[i] = s1 * c2 * c3 + c1 * s2 * s3; o[i + 1] = c1 * s2 * c3 - s1 * c2 * s3; o[i + 2] = c1 * c2 * s3 - s1 * s2 * c3; o[i + 3] = c1 * c2 * c3 + s1 * s2 * s3;
}
/** o = a * b */
export function qMul(o: Nums, i: number, a: Nums, j: number, b: Nums, k: number): void {
  const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3];
  o[i] = ax * bw + aw * bx + ay * bz - az * by; o[i + 1] = ay * bw + aw * by + az * bx - ax * bz; o[i + 2] = az * bw + aw * bz + ax * by - ay * bx; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
/** o = inverse(a) * b: what has to be done to a to get b. */
export function qFrom(o: Nums, i: number, a: Nums, j: number, b: Nums, k: number): void {
  const ax = -a[j], ay = -a[j + 1], az = -a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3];
  o[i] = ax * bw + aw * bx + ay * bz - az * by; o[i + 1] = ay * bw + aw * by + az * bx - ax * bz; o[i + 2] = az * bw + aw * bz + ax * by - ay * bx; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
/** Turns the vector x, y, z by q. */
export function qTurn(o: Nums, i: number, q: Nums, j: number, x: number, y: number, z: number): void {
  const qx = q[j], qy = q[j + 1], qz = q[j + 2], qw = q[j + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  o[i] = x + qw * tx + qy * tz - qz * ty; o[i + 1] = y + qw * ty + qz * tx - qx * tz; o[i + 2] = z + qw * tz + qx * ty - qy * tx;
}
/** Turns the vector that lies at v[k]: for the hottest places, where numbers handed over one by one would leave garbage behind. */
export function qTurnAt(o: Nums, i: number, q: Nums, j: number, v: Nums, k: number): void {
  const x = v[k], y = v[k + 1], z = v[k + 2], qx = q[j], qy = q[j + 1], qz = q[j + 2], qw = q[j + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  o[i] = x + qw * tx + qy * tz - qz * ty; o[i + 1] = y + qw * ty + qz * tx - qx * tz; o[i + 2] = z + qw * tz + qx * ty - qy * tx;
}
/** Part t of the way from a to b, the short way round. */
export function qMix(o: Nums, i: number, a: Nums, j: number, b: Nums, k: number, t: number): void {
  let bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3]; const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3];
  let c = ax * bx + ay * by + az * bz + aw * bw; if (c < 0) { c = -c; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let p = 1 - t, r = t; if (c < 0.9995) { const an = Math.acos(c), s = Math.sin(an); p = Math.sin((1 - t) * an) / s; r = Math.sin(t * an) / s; }
  const x = ax * p + bx * r, y = ay * p + by * r, z = az * p + bz * r, w = aw * p + bw * r, l = 1 / Math.sqrt(x * x + y * y + z * z + w * w); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l;
}
/** The shortest turn from the unit vector at a[j] to the one at b[k]. */
export function qArc(o: Nums, i: number, a: Nums, j: number, b: Nums, k: number): void {
  const ax = a[j], ay = a[j + 1], az = a[j + 2], bx = b[k], by = b[k + 1], bz = b[k + 2]; let w = 1 + ax * bx + ay * by + az * bz, x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
  if (w < 1e-6) { w = 0; if (Math.abs(ax) > Math.abs(az)) { x = -ay; y = ax; z = 0; } else { x = 0; y = -az; z = ay; } }
  const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l;
}
/** The rotation whose x axis is a and whose y axis is n (unit vectors at right angles, at v[a] and v[n]). */
function qAxes(o: Nums, i: number, v: Nums, a: number, n: number): void {
  const ax = v[a], ay = v[a + 1], az = v[a + 2], nx = v[n], ny = v[n + 1], nz = v[n + 2], cx = ay * nz - az * ny, cy = az * nx - ax * nz, cz = ax * ny - ay * nx, tr = ax + ny + cz;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); o[i] = (nz - cy) * s; o[i + 1] = (cx - az) * s; o[i + 2] = (ay - nx) * s; o[i + 3] = 0.25 / s; }
  else if (ax > ny && ax > cz) { const s = 2 * Math.sqrt(1 + ax - ny - cz); o[i] = 0.25 * s; o[i + 1] = (nx + ay) / s; o[i + 2] = (cx + az) / s; o[i + 3] = (nz - cy) / s; }
  else if (ny > cz) { const s = 2 * Math.sqrt(1 + ny - ax - cz); o[i] = (nx + ay) / s; o[i + 1] = 0.25 * s; o[i + 2] = (cy + nz) / s; o[i + 3] = (cx - az) / s; }
  else { const s = 2 * Math.sqrt(1 + cz - ax - ny); o[i] = (cx + az) / s; o[i + 1] = (cy + nz) / s; o[i + 2] = 0.25 * s; o[i + 3] = (ay - nx) / s; }
}
export const setBone = (b: THREE.Bone, q: Nums, i: number): void => { b.quaternion.set(q[i], q[i + 1], q[i + 2], q[i + 3]); };

// ------------------------------------------------------------------------------------------------ solver

/** Joints whose place is known before the legs are solved: indices into Solver.q (times 4) and Solver.p (times 3). */
export const J = { body: 0, hips: 1, spine1: 2, spine2: 3, chest: 4, neck: 5, head: 6 } as const;
const SPINE = [BONE.body, BONE.hips, BONE.spine1, BONE.spine2, BONE.chest, BONE.neck, BONE.head];
const T = new Float64Array(68); // scratch
const AROUND = 0.4; // no ankle comes closer to its hip or shoulder than about this part of the leg

/** What never changes about a leg, worked out once. */
interface Limb {
  base: number; up: THREE.Bone; low: THREE.Bone; foot: THREE.Bone; toes: THREE.Bone; scap: THREE.Bone | null; parent: number; side: 1 | -1;
  mount: Nums; // the shoulder or hip joint, from the bone it hangs on
  blade: Nums; // where that bone sits on the chest (front legs)
  ball: Nums; ankle: Nums; // at rest: root space; and the ankle seen from the ball
  down: Nums; pole: Nums; // hip to ankle, which way the knee points
  upper: Nums; lower: Nums; // inverse rest frames of the two bones
  lenUpper: number; lenLower: number; reach: number; lowerAt: THREE.Vector3; footAt: THREE.Vector3;
  angle: number; far: number; // where the paw is seen from the blade at rest: direction and distance
}

export class Solver {
  /** Frames of the joints in J, in root bone space. Valid after `frames`. */
  readonly q = new Float64Array(4 * 7); readonly p = new Float64Array(3 * 7);
  /** Shoulder and hip joints FL FR BL BR, as they lie before the shoulder blades move. */
  readonly sockets = new Float64Array(12);
  readonly rig: CatRig; readonly bones: THREE.Bone[];
  /** The middle of the trunk at rest. */
  readonly middle: Nums;
  private limbs: Limb[]; private at: Nums[];

  constructor(rig: CatRig, bones: THREE.Bone[]) {
    this.rig = rig; this.bones = bones; this.at = SPINE.map((b) => Float64Array.from(rig.restLocal[b].toArray())); this.middle = this.at[0];
    this.limbs = rig.legs.map((l, i): Limb => {
      const sub = (a: readonly number[], b: readonly number[]) => a.map((x, k) => x - b[k]), len = (a: number[]) => Math.hypot(...a), unit = (a: number[]) => { const n = len(a); return a.map((x) => x / n); };
      const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const down = unit(sub(l.ankle, l.hip)), bow = sub(l.knee, l.hip), along = dot(bow, down), pole = unit(bow.map((x, k) => x - down[k] * along)), axis = cross(down, pole);
      const rest = (from: readonly number[], to: readonly number[]) => { const q = new Float64Array(4), a = unit(sub(to, from)); qAxes(q, 0, Float64Array.from([...a, ...axis]), 0, 3); q[0] *= -1; q[1] *= -1; q[2] *= -1; return q; };
      const scap = l.front ? rig.restLocal[l.scap].toArray() : null;
      return {
        base: LEGS + i * LEG, up: bones[l.upper], low: bones[l.lower], foot: bones[l.foot], toes: bones[l.toes], scap: l.front ? bones[l.scap] : null, parent: l.front ? J.chest : J.hips, side: l.side,
        mount: Float64Array.from(rig.restLocal[l.upper].toArray()), blade: Float64Array.from(scap ?? [0, 0, 0]), ball: Float64Array.from(l.ball), ankle: Float64Array.from(sub(l.ankle, l.ball)), down: Float64Array.from(down), pole: Float64Array.from(pole), upper: rest(l.hip, l.knee), lower: rest(l.knee, l.ankle),
        lenUpper: l.lenUpper, lenLower: l.lenLower, reach: l.lenUpper + l.lenLower, lowerAt: rig.restLocal[l.lower], footAt: rig.restLocal[l.foot],
        angle: l.front ? Math.atan2(l.ball[2] - rig.rest[l.scap].z, rig.rest[l.scap].y - l.ball[1]) : 0, far: l.front ? rig.rest[l.scap].distanceTo(rig.rest[l.toes]) : 0,
      };
    });
  }

  /** Where trunk, neck and head end up. Poses use this to hang something on them; `apply` starts with it. */
  frames(P: Pose): void {
    const { q, p, at } = this;
    qEuler(q, 0, P[BP], P[BW], P[BR]); p[0] = at[0][0] + P[BX]; p[1] = at[0][1] + P[BY]; p[2] = at[0][2] + P[BZ];
    this.next(J.hips, -0.5 * P[FLEX] + P[HP], -0.5 * P[BEND] + P[HW], -0.5 * P[TWIST] + P[HR]);
    this.next(J.spine1, 0.3 * P[FLEX] - P[HP], 0.3 * P[BEND] - P[HW], 0.3 * P[TWIST] - P[HR]);
    this.next(J.spine2, 0.4 * P[FLEX], 0.4 * P[BEND], 0.4 * P[TWIST]);
    this.next(J.chest, 0.3 * P[FLEX], 0.3 * P[BEND], 0.3 * P[TWIST]);
    // the neck goes nearly half the way from where the chest points to where the head points
    qEuler(q, J.head * 4, P[EP], P[EW], P[ER]); qMix(T, 0, q, J.chest * 4, q, J.head * 4, 0.45); qEuler(T, 4, P[NECK], 0, 0); qMul(q, J.neck * 4, T, 0, T, 4);
    this.place(J.neck); this.place(J.head);
    for (let i = 0; i < 4; i++) { const l = this.limbs[i], j = l.parent; for (let k = 0; k < 3; k++) V[k] = l.mount[k] + l.blade[k]; qTurnAt(this.sockets, i * 3, q, j * 4, V, 0); for (let k = 0; k < 3; k++) this.sockets[i * 3 + k] += p[j * 3 + k]; }
  }
  private next(j: number, x: number, y: number, z: number): void { qEuler(T, 0, x, y, z); qMul(this.q, j * 4, this.q, (j - 1) * 4, T, 0); this.place(j); }
  private place(j: number): void { const { p } = this; qTurnAt(p, j * 3, this.q, (j - 1) * 4, this.at[j], 0); p[j * 3] += p[j * 3 - 3]; p[j * 3 + 1] += p[j * 3 - 2]; p[j * 3 + 2] += p[j * 3 - 1]; }

  /**
   * Where the ankle of leg i is as its own shoulder or hip sees it: to the left, distance, angle (0 = straight below, + = forward). The angle has its seam where no leg ever goes: behind the shoulder, above the hip.
   * Like `putAnkle`, the way back, it relies on `frames` having been called for a pose with the same trunk.
   */
  ankle(P: Pose, i: number, o: Nums, k: number): void {
    const l = this.limbs[i], b = l.base, S = this.sockets; qEuler(T, 16, P[b + FOOT], P[b + YAW], P[b + ROLL]); qTurnAt(T, 24, T, 16, l.ankle, 0);
    q3inv(this.q, l.parent * 4, l.ball[0] + P[b + X] + T[24] - S[i * 3], l.ball[1] + P[b + Y] + T[25] - S[i * 3 + 1], l.ball[2] + P[b + Z] + T[26] - S[i * 3 + 2]);
    const a = Math.atan2(V[2], -V[1]); o[k] = V[0]; o[k + 1] = Math.sqrt(V[1] * V[1] + V[2] * V[2]); o[k + 2] = l.scap && a < -2 ? a + 2 * Math.PI : a;
  }
  /** Moves the paw so that the ankle gets there. */
  putAnkle(P: Pose, i: number, o: Nums, k: number): void {
    const l = this.limbs[i], b = l.base, S = this.sockets; qEuler(T, 16, P[b + FOOT], P[b + YAW], P[b + ROLL]); qTurnAt(T, 24, T, 16, l.ankle, 0);
    V[0] = o[k]; V[1] = -o[k + 1] * Math.cos(o[k + 2]); V[2] = o[k + 1] * Math.sin(o[k + 2]); qTurnAt(T, 28, this.q, l.parent * 4, V, 0); for (let n = 0; n < 3; n++) P[b + X + n] = S[i * 3 + n] + T[28 + n] - T[24 + n] - l.ball[n];
  }

  /**
   * Writes a pose to the bones. `flip` (a quaternion) turns the whole cat, paws and all, about the middle of its trunk; `base` says where that middle is (3 numbers) and
   * which way is up there (a quaternion): `middle` and no rotation, unless the cat has let go of its root (see ledges in anim.ts). Tail and ears are not done here.
   */
  apply(P: Pose, flip: Nums, base: Nums): void {
    this.frames(P);
    const { q, p, bones: B } = this, flat = Math.max(0.45, 1 + P[SQ]), sx = (1 + P[WIDE]) / Math.sqrt(flat * (1 + P[LEN])), sy = Math.max(0.05, 1 + P[SQ]) / Math.sqrt(1 + P[LEN]), sz = (1 + P[LEN]) / Math.sqrt(flat);
    const root = B[0], c = this.at[0], py = c[1] * sy, pz = c[2] * sz; qTurn(T, 0, flip, 0, 0, py, pz); qTurn(T, 3, base, 3, 0, py - c[1] + P[LIFT], pz - c[2]);
    root.position.set(base[0] + T[3] - T[0], base[1] + T[4] - T[1], base[2] + T[5] - T[2]); setBone(root, flip, 0); root.scale.set(sx, sy, sz);
    B[BONE.body].position.set(p[0], p[1], p[2]); setBone(B[BONE.body], q, 0);
    for (let j = 1; j < SPINE.length; j++) { qFrom(T, 0, q, (j - 1) * 4, q, j * 4); setBone(B[SPINE[j]], T, 0); }
    for (let i = 0; i < 4; i++) this.leg(P, this.limbs[i], sx, sy, sz);
  }

  private leg(P: Pose, l: Limb, sx: number, sy: number, sz: number): void {
    const { q, p } = this, b = l.base, pq = l.parent * 4, pp = l.parent * 3, { up, low, foot, toes } = l;
    // where the paw goes, before the squash that the root bone will add; the ankle follows from the foot's direction
    const wx = (l.ball[0] + P[b + X]) / sx, wy = (l.ball[1] + P[b + Y]) / sy, wz = (l.ball[2] + P[b + Z]) / sz;
    qEuler(T, 16, P[b + FOOT], P[b + YAW], P[b + ROLL]); qEuler(T, 20, P[b + TOES], P[b + YAW], P[b + ROLL]); qTurnAt(T, 24, T, 16, l.ankle, 0);
    const ax = wx + T[24], ay = wy + T[25], az = wz + T[26];
    // shoulder blades swing with the leg and are pushed up over the back by its weight
    let frame = pq, F: Nums = q;
    if (l.scap) {
      qTurnAt(T, 28, q, pq, l.blade, 0); const bx = p[pp] + T[28], by = p[pp + 1] + T[29], bz = p[pp + 2] + T[30];
      q3inv(q, pq, wx - bx, wy - by, wz - bz); const swing = Math.atan2(V[2], Math.max(0.12 * l.reach, -V[1])) - l.angle, near = l.far - Math.sqrt(V[0] * V[0] + V[1] * V[1] + V[2] * V[2]);
      const lift = Math.min(0.15 * l.reach, Math.max(-0.03 * l.reach, near * 0.3)) + 0.12 * l.reach * P[BLADES]; qEuler(T, 32, Math.min(0.55, Math.max(-0.6, -0.48 * swing)), 0, 0);
      l.scap.position.set(l.blade[0], l.blade[1] + lift, l.blade[2]); setBone(l.scap, T, 32); qTurn(T, 28, q, pq, l.blade[0], l.blade[1] + lift, l.blade[2]); T[28] += p[pp]; T[29] += p[pp + 1]; T[30] += p[pp + 2]; qMul(T, 36, q, pq, T, 32); F = T; frame = 36;
    } else { T[28] = p[pp]; T[29] = p[pp + 1]; T[30] = p[pp + 2]; }
    qTurnAt(T, 40, F, frame, l.mount, 0); const hx = T[28] + T[40], hy = T[29] + T[41], hz = T[30] + T[42];
    // two bones: straighten softly, then stretch like rubber, then give up
    let dx = ax - hx, dy = ay - hy, dz = az - hz; qTurnAt(T, 43, F, frame, l.down, 0);
    const close = 1 - Math.sqrt(dx * dx + dy * dy + dz * dz) / (AROUND * l.reach); if (close > 0) { const k = close * close * AROUND * l.reach; dx += T[43] * k; dy += T[44] * k; dz += T[45] * k; } // a paw that crosses its own hip would whip the thigh round: it goes by below
    const d = Math.max(1e-6, Math.sqrt(dx * dx + dy * dy + dz * dz)), soft = 0.92 * l.reach, room = l.reach - soft; dx /= d; dy /= d; dz /= d;
    const eff = d > soft ? soft + room * (1 - Math.exp((soft - d) / room)) : Math.max(d, 0.13 * l.reach), k = Math.min(1.32, Math.max(1, d / eff));
    const along = Math.min(l.lenUpper, Math.max(-l.lenUpper, (eff * eff + l.lenUpper * l.lenUpper - l.lenLower * l.lenLower) / (2 * eff))), out = Math.sqrt(Math.max(0, l.lenUpper * l.lenUpper - along * along));
    // the knee's direction swings along with the leg
    qTurnAt(T, 46, F, frame, l.pole, 0); T[62] = dx; T[63] = dy; T[64] = dz; qArc(T, 50, T, 43, T, 62); qTurnAt(T, 46, T, 50, T, 46);
    let kx = T[46], ky = T[47], kz = T[48]; const sw = P[b + KNEE] * l.side * (l.scap ? 1 : -1);
    if (sw !== 0) { const c = Math.cos(sw), s = Math.sin(sw), nx = dy * kz - dz * ky, ny = dz * kx - dx * kz, nz = dx * ky - dy * kx; kx = kx * c + nx * s; ky = ky * c + ny * s; kz = kz * c + nz * s; }
    const nx = dy * kz - dz * ky, ny = dz * kx - dx * kz, nz = dx * ky - dy * kx, ux = (dx * along + kx * out) / l.lenUpper, uy = (dy * along + ky * out) / l.lenUpper, uz = (dz * along + kz * out) / l.lenUpper;
    const vx = (dx * eff - ux * l.lenUpper) / l.lenLower, vy = (dy * eff - uy * l.lenUpper) / l.lenLower, vz = (dz * eff - uz * l.lenUpper) / l.lenLower, vl = 1 / Math.max(1e-6, Math.sqrt(vx * vx + vy * vy + vz * vz));
    T[62] = ux; T[63] = uy; T[64] = uz; T[65] = nx; T[66] = ny; T[67] = nz; qAxes(T, 54, T, 62, 65); qMul(T, 54, T, 54, l.upper, 0); T[62] = vx * vl; T[63] = vy * vl; T[64] = vz * vl; qAxes(T, 58, T, 62, 65); qMul(T, 58, T, 58, l.lower, 0);
    qFrom(T, 0, F, frame, T, 54); setBone(up, T, 0); qFrom(T, 0, T, 54, T, 58); setBone(low, T, 0); qFrom(T, 0, T, 58, T, 16); setBone(foot, T, 0); qFrom(T, 0, T, 16, T, 20); setBone(toes, T, 0);
    low.position.copy(l.lowerAt).multiplyScalar(k); foot.position.copy(l.footAt).multiplyScalar(k);
  }
}
const V = new Float64Array(3);
/** V = the vector x, y, z seen from inside the frame q. */
function q3inv(q: Nums, j: number, x: number, y: number, z: number): void {
  const qx = -q[j], qy = -q[j + 1], qz = -q[j + 2], qw = q[j + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  V[0] = x + qw * tx + qy * tz - qz * ty; V[1] = y + qw * ty + qz * tx - qx * tz; V[2] = z + qw * tz + qx * ty - qy * tx;
}
