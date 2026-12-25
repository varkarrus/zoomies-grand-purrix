// Faces cats can be asked to make for a photograph. The world stands still meanwhile, so nobody else touches these bones and eyes: whatever is changed here
// is remembered first and given back afterwards.
import * as THREE from 'three';
import type { BoneName } from '../cats/rig.ts';
import type { CatVisual } from '../cats/visual.ts';
import { clamp, clamp01, damp } from '../core/math.ts';

export type FaceId = 'was' | 'you' | 'pleased' | 'offended' | 'blink';
export const FACES: readonly { id: FaceId; name: string; note: string }[] = [
  { id: 'was', name: 'As it was', note: 'The face it made by itself.' },
  { id: 'you', name: 'Looks at you', note: 'And goes on looking, wherever you walk.' },
  { id: 'pleased', name: 'Pleased', note: 'Rare. Keep still.' },
  { id: 'offended', name: 'Offended', note: 'You know what you did.' },
  { id: 'blink', name: 'Mid-blink', note: 'One of these is in every family album.' },
];

/** Everything a face is made of. `turn`: how much of the head follows the camera (below 0: it looks the other way); `eyes`: how much the eyes do. */
interface Look { blinkL: number; blinkR: number; happy: number; angry: number; sleepy: number; wide: number; pupil: number; jaw: number; tongue: number; blush: number; ears: number; turn: number; eyes: number; roll: number }
const LOOKS: Record<Exclude<FaceId, 'was'>, Look> = {
  you: { blinkL: 0, blinkR: 0, happy: 0.12, angry: 0, sleepy: 0, wide: 0.22, pupil: 0.72, jaw: 0, tongue: 0, blush: 1, ears: 0, turn: 1, eyes: 1, roll: 0.10 },
  pleased: { blinkL: 1, blinkR: 1, happy: 1, angry: 0, sleepy: 0, wide: 0, pupil: 0.8, jaw: 0.30, tongue: 0.25, blush: 1.5, ears: 0.12, turn: 0.85, eyes: 0, roll: -0.16 },
  offended: { blinkL: 0, blinkR: 0, happy: 0, angry: 1, sleepy: 0.34, wide: 0, pupil: 0.16, jaw: 0.02, tongue: 0, blush: 0.6, ears: 1, turn: 0.45, eyes: 1, roll: 0 },
  blink: { blinkL: 0.52, blinkR: 0.86, happy: 0, angry: -0.35, sleepy: 0.5, wide: 0, pupil: 0.5, jaw: 0.42, tongue: 0.7, blush: 1, ears: 0.35, turn: 0.8, eyes: -0.5, roll: 0.05 },
};
const BONES: BoneName[] = ['neck', 'head', 'jaw', 'earL', 'earR'], a = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), E = new THREE.Euler();

export class Face {
  worn: FaceId = 'was';
  private v: CatVisual; private rest: THREE.Quaternion[]; private jaw: THREE.Vector3; private eyes: number[]; private mouth: number[]; private lens = new THREE.Vector3(1e5, 0, 0);
  constructor(v: CatVisual) {
    const { eyes: e, coat: c } = v; this.v = v; this.rest = BONES.map((b) => v.bone(b).quaternion.clone()); this.jaw = v.bone('jaw').scale.clone();
    this.eyes = [e.uBlink.value.x, e.uBlink.value.y, e.uHappy.value, e.uAngry.value, e.uSleepy.value, e.uWide.value, e.uPupil.value, e.uGaze.value.x, e.uGaze.value.y, e.uEyeFx.value]; this.mouth = [c.uMouth.value.x, c.uMouth.value.y, c.uCatK.value.z];
  }

  /** `lens` = where the camera is. */
  wear(id: FaceId, lens: THREE.Vector3): void {
    this.back(); this.worn = id; if (id === 'was') return; const L = LOOKS[id], { eyes: e, coat: c } = this.v, dark = this.mouth[2] < 0.5 ? 0.35 : 1, sharp = this.v.def.look.eyes;
    e.uBlink.value.set(L.blinkL, L.blinkR); e.uHappy.value = L.happy; e.uAngry.value = clamp((sharp.angry ?? 0) * (1 - L.happy) + L.angry, -1, 1); e.uSleepy.value = Math.max(L.sleepy, id === 'you' ? (sharp.sleepy ?? 0) * 0.6 : 0); e.uWide.value = L.wide; e.uPupil.value = L.pupil; e.uEyeFx.value = 0;
    const jaw = this.v.bone('jaw'); jaw.rotation.set(L.jaw, 0, 0); c.uMouth.value.set(clamp01(L.jaw / 0.4), L.tongue); if (this.v.def.look.quirks?.includes('paper')) jaw.scale.setScalar(1 + 0.16 * THREE.MathUtils.smoothstep(L.jaw / 0.4, 0.4, 0.68)); c.uCatK.value.z = L.blush * dark;
    for (const [name, side] of [['earL', 1], ['earR', -1]] as const) this.v.bone(name).quaternion.multiply(q.setFromEuler(E.set(-0.7 * L.ears, side * 0.5 * L.ears, -side * 0.5 * L.ears)));
    this.lens.copy(lens); this.turn(L);
  }

  /** Follows the camera about. It takes a moment to notice, which makes it worse. */
  watch(lens: THREE.Vector3, dt: number): void { if (this.worn === 'was' || this.lens.distanceToSquared(lens) < 1e-7) return; this.lens.lerp(lens, damp(7, dt)); this.turn(LOOKS[this.worn]); }

  /** The neck does some of it, the head most of the rest, and the eyes what is left. */
  private turn(L: Look): void {
    const { v, rest } = this, neck = v.bone('neck'), head = v.bone('head'), way = L.turn; neck.quaternion.copy(rest[0]); head.quaternion.copy(rest[1]); v.root.updateWorldMatrix(true, true);
    // everything counts from the chest, whose own pose the cat keeps: +z is forward there, +x to its left
    const see = (bone: THREE.Object3D): [number, number] => { a.copy(this.lens).applyMatrix4(m.copy(bone.matrixWorld).invert()); return [Math.atan2(a.x, a.z), Math.atan2(a.y, Math.hypot(a.x, a.z))]; };
    const [y0, p0] = see(neck), behind = Math.abs(y0) > 2.5 ? 0.35 : 1; neck.quaternion.multiply(q.setFromEuler(E.set(-clamp(p0, -0.5, 0.6) * 0.3 * way, clamp(y0, -1.3, 1.3) * 0.36 * way * behind, 0, 'YXZ')));
    neck.updateMatrixWorld(true); head.quaternion.identity(); head.updateMatrixWorld(true); const [y1, p1] = see(head);
    q.setFromEuler(E.set(-clamp(p1, -0.6, 0.75) * way, clamp(y1, -0.95, 0.95) * way * behind, L.roll, 'YXZ')); head.quaternion.copy(rest[1]).slerp(q, 0.94); head.updateMatrixWorld(true);
    const [y2, p2] = see(head); v.eyes.uGaze.value.set(clamp(y2 * 2.2 * L.eyes, -1, 1), clamp(p2 * 2.2 * L.eyes, -1, 1));
  }

  private back(): void {
    const { v, rest, eyes: k, mouth: o } = this, { eyes: e, coat: c } = v; BONES.forEach((b, i) => v.bone(b).quaternion.copy(rest[i])); v.bone('jaw').scale.copy(this.jaw);
    e.uBlink.value.set(k[0], k[1]); e.uHappy.value = k[2]; e.uAngry.value = k[3]; e.uSleepy.value = k[4]; e.uWide.value = k[5]; e.uPupil.value = k[6]; e.uGaze.value.set(k[7], k[8]); e.uEyeFx.value = k[9]; c.uMouth.value.set(o[0], o[1]); c.uCatK.value.z = o[2];
  }
  dispose(): void { this.worn = 'was'; this.back(); }
}
