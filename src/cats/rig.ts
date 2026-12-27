// The skeleton. Everything the animator needs to know:
//
//   * Every bone has an IDENTITY rest rotation: its axes are the model's axes (+X the cat's left, +Y up, +Z forward), so
//     bone.rotation.set(x, y, z) always means pitch / yaw / roll in plain sight:
//       rotation.x > 0  nose (or anything in front of the pivot) dips DOWN, anything behind it (tail!) goes UP
//       rotation.y > 0  turns toward the cat's LEFT (+X)
//       rotation.z > 0  the left side (+X) goes UP (rolls onto its right side)
//     Setting all rotations to 0 and positions to `rest local` gives the bind pose: standing square, tail straight back.
//   * Hierarchy:
//       root                        on the ground between the paws
//         body                      at the centre of mass: bounce, lean, flips, squash & stretch pivot here
//           hips                    pelvis; the spine runs FORWARD from it
//             spine1 > spine2 > chest > neck > head > { jaw, earL, earR }
//                               chest > scapL > upperFL > lowerFL > footFL > toesFL   (and scapR ... FR)
//             tail0 > ... > tail7   each bone's rest offset is straight back (0, 0, -tailSeg)
//             upperBL > lowerBL > footBL > toesBL   (and BR)
//   * Legs (rig.legs, order FL FR BL BR): `upper` pivots at the shoulder / hip, `lower` at the elbow / knee, `foot` at the
//     wrist / hock, `toes` at the ball of the paw. Elbows point back (bend = -1), knees forward (bend = +1).
//     `ball` is the rest position of the paw's ground contact joint; it sits `ballHeight` above the ground.
//   * All numbers are in the CatVisual's root space: `look.size` is already baked in, 1 unit = 1 world unit.
//   * Accessories may append more bones after these (scarf tails...): see `Dangle` in visual.ts.
import * as THREE from 'three';
import type { CatLook, V3 } from '../core/types.ts';
import { asPerson } from './bipedbones.ts';

export const TAIL_BONES = 8;

export const BONE_NAMES = [
  'root', 'body', 'hips', 'spine1', 'spine2', 'chest', 'neck', 'head', 'jaw', 'earL', 'earR',
  'tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6', 'tail7',
  'scapL', 'scapR',
  'upperFL', 'lowerFL', 'footFL', 'toesFL', 'upperFR', 'lowerFR', 'footFR', 'toesFR',
  'upperBL', 'lowerBL', 'footBL', 'toesBL', 'upperBR', 'lowerBR', 'footBR', 'toesBR',
] as const;
export type BoneName = (typeof BONE_NAMES)[number];
export const BONE = Object.fromEntries(BONE_NAMES.map((n, i) => [n, i])) as Record<BoneName, number>;

const PARENT: Record<BoneName, BoneName | null> = {
  root: null, body: 'root', hips: 'body', spine1: 'hips', spine2: 'spine1', chest: 'spine2', neck: 'chest', head: 'neck', jaw: 'head', earL: 'head', earR: 'head',
  tail0: 'hips', tail1: 'tail0', tail2: 'tail1', tail3: 'tail2', tail4: 'tail3', tail5: 'tail4', tail6: 'tail5', tail7: 'tail6',
  scapL: 'chest', scapR: 'chest',
  upperFL: 'scapL', lowerFL: 'upperFL', footFL: 'lowerFL', toesFL: 'footFL', upperFR: 'scapR', lowerFR: 'upperFR', footFR: 'lowerFR', toesFR: 'footFR',
  upperBL: 'hips', lowerBL: 'upperBL', footBL: 'lowerBL', toesBL: 'footBL', upperBR: 'hips', lowerBR: 'upperBR', footBR: 'lowerBR', toesBR: 'footBR',
};

export type LegId = 'FL' | 'FR' | 'BL' | 'BR';
export const LEG_IDS: readonly LegId[] = ['FL', 'FR', 'BL', 'BR'];

export interface LegRig {
  id: LegId; side: 1 | -1; front: boolean; // side +1 = left
  upper: number; lower: number; foot: number; toes: number; // bone indices
  scap: number; // front legs only, else -1
  bend: 1 | -1; // which way the elbow / knee points along z
  hip: V3; knee: V3; ankle: V3; ball: V3; tip: V3; // rest positions, root space
  lenUpper: number; lenLower: number; lenFoot: number; lenToes: number;
}

/** Landmarks of the body in unscaled cat units (1 = shoulder height of a default cat), before `look.size`. */
export interface Anatomy {
  look: CatLook;
  sizeK: number;
  trunkY: number; width: number; girth: number; stanceF: number; stanceB: number; limb: number; paw: number;
  head: V3; headK: number; jaw: V3; neckBase: V3;
  tailRoot: V3; tailLen: number;
  joints: Record<BoneName, V3>;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function anatomyOf(look: CatLook): Anatomy {
  const C = look.chonk, L = look.legs, H = look.head;
  const trunkY = 0.655 - 0.41 * (1 - L); // height of the spine's middle: short legs let the whole trunk down
  const width = C, girth = mix(1, C, 0.70);
  const limb = mix(1, C, 0.55) * mix(1, 1 / L, 0.12), paw = mix(1, C, 0.35) * mix(1, H, 0.25);
  const stanceF = 0.142 + 0.105 * (C - 1), stanceB = 0.165 + 0.115 * (C - 1);
  const headK = H;
  const neckBase: V3 = [0, trunkY + 0.105, 0.335];
  // bigger heads sit higher and further forward so that the chin always clears the chest
  const head: V3 = [0, trunkY + 0.335 + 0.17 * (H - 1) + 0.02 * (girth - 1), 0.665 + 0.12 * (H - 1) + 0.12 * (girth - 1)];
  const jaw: V3 = [0, head[1] - 0.115 * H, head[2] + 0.07 * H];
  const tailRoot: V3 = [0, trunkY + 0.125 + 0.04 * (girth - 1), -0.57 - 0.06 * (girth - 1)];
  const tailLen = 1.06 * look.tail;

  const j = {} as Record<BoneName, V3>;
  j.root = [0, 0, 0];
  j.body = [0, trunkY, -0.06];
  j.hips = [0, trunkY + 0.05, -0.37];
  j.spine1 = [0, trunkY + 0.07, -0.19];
  j.spine2 = [0, trunkY + 0.07, 0.01];
  j.chest = [0, trunkY + 0.06, 0.19];
  j.neck = neckBase;
  j.head = [0, head[1] - 0.09 * H, head[2] - 0.13 * H];
  j.jaw = jaw;
  const earY = 0.205 * H, earX = 0.175 * H;
  j.earL = [earX, head[1] + earY, head[2] - 0.03 * H]; j.earR = [-earX, head[1] + earY, head[2] - 0.03 * H];
  for (let i = 0; i < TAIL_BONES; i++) j[`tail${i}` as BoneName] = [0, tailRoot[1], tailRoot[2] - (tailLen * i) / TAIL_BONES];
  const ballY = 0.058 * paw;
  for (const [s, side] of [['L', 1], ['R', -1]] as const) {
    j[`scap${s}`] = [side * 0.105 * mix(1, C, 0.8), trunkY + 0.185, 0.245];
    const kneeF = mix(ballY, trunkY + 0.0, 0.55), wristF = 0.052 + 0.10 * mix(1, L, 0.8);
    j[`upperF${s}`] = [side * stanceF, trunkY + 0.0, 0.325];
    j[`lowerF${s}`] = [side * (stanceF + 0.008), kneeF, 0.215];
    j[`footF${s}`] = [side * stanceF, wristF, 0.285];
    j[`toesF${s}`] = [side * stanceF, ballY, 0.335];
    const kneeB = mix(ballY, trunkY - 0.02, 0.56), hock = 0.052 + 0.165 * mix(1, L, 0.85);
    j[`upperB${s}`] = [side * (stanceB - 0.02), trunkY - 0.005, -0.365];
    j[`lowerB${s}`] = [side * (stanceB + 0.018), kneeB, -0.170];
    j[`footB${s}`] = [side * stanceB, hock, -0.485];
    j[`toesB${s}`] = [side * stanceB, ballY, -0.395];
  }
  const a: Anatomy = { look, sizeK: look.size, trunkY, width, girth, stanceF, stanceB, limb, paw, head, headK, jaw, neckBase, tailRoot, tailLen, joints: j };
  return look.quirks?.includes('biped') || look.quirks?.includes('upright') ? asPerson(a) : a;
}

export interface CatRig {
  anatomy: Anatomy;
  size: number;
  parents: number[]; // -1 for root
  rest: THREE.Vector3[]; // rest position of every bone in root space
  restLocal: THREE.Vector3[]; // ... relative to its parent: reset with bone.position.copy(restLocal[i])
  legs: LegRig[]; // FL FR BL BR
  ballHeight: number; // height of the `toes` pivots above the ground at rest
  tailSeg: number; // length of one tail bone
  headCenter: THREE.Vector3; headRadius: number; // root space, bind pose
}

export function buildRig(look: CatLook): CatRig {
  const a = anatomyOf(look), k = look.size;
  const rest = BONE_NAMES.map((n) => new THREE.Vector3(...a.joints[n]).multiplyScalar(k));
  const parents = BONE_NAMES.map((n) => { const p = PARENT[n]; return p ? BONE[p] : -1; });
  const restLocal = rest.map((r, i) => (parents[i] < 0 ? r.clone() : r.clone().sub(rest[parents[i]])));
  const legs = LEG_IDS.map((id): LegRig => {
    const b = (n: string) => BONE[`${n}${id}` as BoneName], v = (i: number) => rest[i].toArray() as V3, dist = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const front = id[0] === 'F', upper = b('upper'), lower = b('lower'), foot = b('foot'), toes = b('toes');
    const ball = v(toes), tip: V3 = [ball[0], 0.045 * k, ball[2] + 0.15 * a.paw * k];
    return {
      id, front, side: id[1] === 'L' ? 1 : -1, upper, lower, foot, toes, scap: front ? BONE[id === 'FL' ? 'scapL' : 'scapR'] : -1, bend: front ? -1 : 1,
      hip: v(upper), knee: v(lower), ankle: v(foot), ball, tip,
      lenUpper: dist(v(upper), v(lower)), lenLower: dist(v(lower), v(foot)), lenFoot: dist(v(foot), ball), lenToes: dist(ball, tip),
    };
  });
  return {
    anatomy: a, size: k, parents, rest, restLocal, legs, ballHeight: a.joints.toesFL[1] * k, tailSeg: (a.tailLen / TAIL_BONES) * k,
    headCenter: new THREE.Vector3(...a.head).multiplyScalar(k), headRadius: 0.32 * a.headK * k,
  };
}

/** Creates the bones of a rig (plus `extra` ones, given as [parent index, rest position in root space]). */
export function createSkeleton(rig: CatRig, extra: { name: string; parent: number; rest: THREE.Vector3 }[] = []): { bones: THREE.Bone[]; skeleton: THREE.Skeleton } {
  const bones: THREE.Bone[] = [], inverses: THREE.Matrix4[] = [];
  const make = (name: string, parent: number, rest: THREE.Vector3, parentRest: THREE.Vector3 | null) => {
    const b = new THREE.Bone(); b.name = name; b.position.copy(rest); if (parentRest) b.position.sub(parentRest);
    if (parent >= 0) bones[parent].add(b);
    bones.push(b); inverses.push(new THREE.Matrix4().makeTranslation(-rest.x, -rest.y, -rest.z));
  };
  BONE_NAMES.forEach((n, i) => make(n, rig.parents[i], rig.rest[i], rig.parents[i] < 0 ? null : rig.rest[rig.parents[i]]));
  for (const e of extra) make(e.name, e.parent, e.rest, e.parent < BONE_NAMES.length ? rig.rest[e.parent] : extra[e.parent - BONE_NAMES.length].rest);
  return { bones, skeleton: new THREE.Skeleton(bones, inverses) };
}
