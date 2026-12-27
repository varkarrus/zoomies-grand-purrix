// One cat on screen: skeleton, fur, eyes, accessory and every visible status, assembled from a CatDef.
import * as THREE from 'three';
import type { CatAnimInput, CatDef, CatLook, CatStatus, V3 } from '../core/types.ts';
import { SHADOW_LAYER } from '../gfx/toon.ts';
import { outfitFor } from './accessories.ts';
import { isOwn } from './adopted.ts';
import type { Puppet } from './angel.ts';
import { CatAnimator } from './anim.ts';
import { clawGeometry, createClawMaterial } from './claws.ts';
import { blush, createCoat, dye, weave, type Coat, type CoatUniforms } from './coat.ts';
import { createEyeMaterial, eyeGeometry, makeUp, type EyeUniforms } from './face.ts';
import { createKitMaterial } from './kit.ts';
import { catBody, shapeOf, type CatBody } from './mesh.ts';
import { BONE, buildRig, createSkeleton, type BoneName, type CatRig } from './rig.ts';
import { StatusLayer } from './status.ts';

/** Something loose on a cat: bones in a row, each free to swing. Their rest rotations are zero, like all others. */
export interface Dangle {
  name: string;
  bones: THREE.Bone[];
  /** Where the free end is, in the last bone's space. */
  tip: THREE.Vector3;
  /** 0 = stiff .. 1 = as limp as a scarf. */
  loose: number;
  /** For ends that fall over the shoulders, the back they come to lie on: how far above the chest joint, how steeply it rises toward the front. */
  lies?: [number, number];
}

/** What it takes a new CatVisual to change. Everything else about a look is paint: see `repaint`. */
export const cutOf = (l: CatLook): string => [shapeOf(l, 0), weave(l), l.accessory, l.quirks?.includes('googly')].join('|');

export class CatVisual {
  readonly root = new THREE.Group();
  /** Everything that is cat hangs in here; rises when there is a vacuum cleaner to stand on. */
  readonly stage = new THREE.Object3D();
  def: CatDef;
  readonly rig: CatRig;
  readonly bones: THREE.Bone[];
  readonly body: CatBody;
  readonly coat: CoatUniforms;
  readonly eyes: EyeUniforms;
  /** Scarf ends, bells, ribbons... for the animator to swing. */
  readonly dangles: Dangle[] = [];
  /** Turns round its own y axis: Bean's propeller, Nebula's ring. */
  readonly spinner: THREE.Bone | null = null;
  /** Moves by itself: wings and a halo. */
  readonly puppet: Puppet | null = null;
  readonly headWorld = new THREE.Vector3();
  readonly tailTip = new THREE.Vector3();
  readonly paws = [0, 1, 2, 3].map(() => new THREE.Vector3());
  onStep?: (paw: number) => void;
  private skeleton: THREE.Skeleton;
  private lod: 0 | 1;
  private paper: boolean;
  private fur: Coat; private worn: THREE.SkinnedMesh | null = null; private sewn: ReturnType<typeof outfitFor> = null; private cover: THREE.SkinnedMesh | null = null;
  private casters: THREE.Object3D[] = [];
  private veil: THREE.SkinnedMesh; private faint = false;
  private claws: THREE.SkinnedMesh; private clawsOut = { value: 0 };
  private cloths: THREE.Material[] = [];
  private statuses: StatusLayer;
  /** The bones that lead to the points others ask for, parents first. */
  private guides: THREE.Bone[] = [];
  readonly animator: CatAnimator;

  constructor(def: CatDef, opts: { lod?: 0 | 1 } = {}) {
    const look = def.look, lod = opts.lod ?? 0;
    this.def = def; this.lod = lod; this.paper = look.quirks?.includes('paper') ?? false; this.rig = buildRig(look); this.body = catBody(look, lod);
    const outfit = outfitFor(look, this.body, lod), at = (p: V3) => new THREE.Vector3(...p).multiplyScalar(look.size);
    const { bones, skeleton } = createSkeleton(this.rig, outfit?.extra.map((e) => ({ ...e, rest: at(e.rest) }))); this.bones = bones; this.skeleton = skeleton;
    this.root.add(this.stage); this.stage.add(bones[0]);
    const coat = this.fur = createCoat(look, this.body.anatomy); this.coat = coat.uniforms;
    const skin = this.dress(this.body.geometry, this.adopt(coat.material));
    skin.onBeforeRender = (_r, _s, _c, geometry, material) => { geometry.drawRange.count = material === coat.material ? Infinity : this.body.solid; }; // whiskers cast no shadow
    this.veil = this.skinned(this.body.geometry, this.adopt(coat.veil)); this.veil.renderOrder = -1; this.veil.visible = false;
    this.claws = this.skinned(clawGeometry(this.body, look.size, lod), this.adopt(createClawMaterial(look.coat.pattern, coat.uniforms.uFx, this.clawsOut))); this.claws.visible = false;
    const eye = createEyeMaterial(look, coat.uniforms.uFx, isOwn(def.id)); this.eyes = eye.uniforms;
    const lens = new THREE.Mesh(eyeGeometry(look, this.body, this.rig.rest[BONE.head]), this.adopt(eye.material)); lens.renderOrder = 1; bones[BONE.head].add(lens); // after the fur
    if (outfit) {
      const kit = createKitMaterial(look.accessoryColor ?? '#ffffff', look.accessoryColor2 ?? '#ffffff', outfit.kitA, coat.uniforms.uFx);
      this.sewn = outfit; this.worn = this.dress(outfit.geometry, this.adopt(kit));
      if (outfit.cape) { const m = this.adopt(createKitMaterial('#ffffff', '#ffffff', outfit.kitA, coat.uniforms.uFx)); m.colorWrite = false; this.cover = this.skinned(outfit.geometry, m); this.cover.renderOrder = -1; this.cover.visible = false; } // a veil of its own
      for (const c of outfit.chains) if (c.loose > 0) this.dangles.push({ name: c.name, bones: bones.slice(c.first, c.first + c.count), tip: at(c.rest[c.count]).sub(at(c.rest[c.count - 1])), loose: c.loose, lies: c.lies && [c.lies[0] * look.size, c.lies[1]] });
      if (outfit.spinner >= 0) this.spinner = bones[outfit.spinner];
      this.puppet = outfit.puppet?.(bones, look.size, this.rig.rest[BONE.chest]) ?? null;
    }
    const leads = new Set<THREE.Object3D>(); for (const i of [BONE.head, BONE.tail7, ...this.rig.legs.map((l) => l.toes)]) for (let b: THREE.Object3D | null = bones[i]; b && b !== this.stage; b = b.parent) leads.add(b);
    this.guides = bones.filter((b) => leads.has(b));
    this.statuses = new StatusLayer(this);
    this.neutralPose(); this.animator = new CatAnimator(this);
  }

  /** The same cat with other colours, eyes, make-up or temper, at once. Its `cutOf` has to be the same. */
  repaint(def: CatDef): void {
    const l = this.rig.anatomy.look = def.look, n = this.animator.nature; this.def = def; dye(this.fur, l); makeUp(this.eyes, l, isOwn(def.id)); n.angry = l.eyes.angry ?? 0; n.sleepy = l.eyes.sleepy ?? 0; n.blush = blush(l);
    if (this.worn) { const u = (this.worn.material as THREE.ShaderMaterial).uniforms; u.uK1.value.set(l.accessoryColor ?? '#ffffff'); u.uK2.value.set(l.accessoryColor2 ?? '#ffffff'); }
  }

  bone(name: BoneName): THREE.Bone { return this.bones[BONE[name]]; }
  /** Triangles of the clothes, next to `body`'s. */
  get outfit(): ReturnType<typeof outfitFor> { return outfitFor(this.def.look, this.body, this.lod); }

  private skinned(g: THREE.BufferGeometry, m: THREE.Material): THREE.SkinnedMesh {
    const mesh = new THREE.SkinnedMesh(g, m); mesh.bind(this.skeleton, new THREE.Matrix4()); mesh.boundingSphere = this.body.geometry.boundingSphere!.clone(); this.stage.add(mesh); return mesh;
  }
  /** Adds something solid that moves with the cat's skeleton. */
  dress(g: THREE.BufferGeometry, m: THREE.Material): THREE.SkinnedMesh { const mesh = this.skinned(g, m); mesh.layers.enable(SHADOW_LAYER); this.casters.push(mesh); return mesh; }
  /** Takes charge of a material: it fades with the cat and is disposed of with it. */
  adopt<T extends THREE.Material>(m: T): T { this.cloths.push(m); m.transparent = this.faint; m.blending = THREE.CustomBlending; /* ordinary blending, but solid and see-through share one shader */ return m; }
  /**
   * A ghost is the first of the see-through things to be drawn, after everything solid and the sky. Its depth goes down first (the veil), so
   * that no leg shines through another. `transparent` only picks list and blending: no shader is compiled when a cat starts to blink.
   */
  seeThrough(yes: boolean): void { if (yes === this.faint) return; this.faint = this.veil.visible = yes; if (this.cover) this.cover.visible = yes; this.root.renderOrder = yes ? -1000 : 0; for (const m of this.cloths) m.transparent = yes; }
  /** Claws: 0 = in .. 1 = out. */
  bare(x: number): void { this.clawsOut.value = x; this.claws.visible = x > 0.04; }
  /** Takes off what is worn. Hands and shoes that are sewn on stay. */
  hideOutfit(yes: boolean): void { const w = this.worn, o = this.sewn; if (!w || !o) return; w.visible = !yes || !!o.limbs; w.geometry = yes && o.limbs ? o.limbs : o.geometry; }
  castShadow(yes: boolean): void { for (const m of this.casters) if (yes) m.layers.enable(SHADOW_LAYER); else m.layers.disable(SHADOW_LAYER); }

  /** Back to the bind pose: standing square, tail straight out. */
  resetPose(): void {
    for (let i = 0; i < this.rig.rest.length; i++) { const b = this.bones[i]; b.position.copy(this.rig.restLocal[i]); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1); }
  }

  /** A pleasant way to stand: tail up in a question mark, head a little tilted. */
  neutralPose(): void {
    this.resetPose();
    const up = [0.52, 0.34, 0.20, 0.08, -0.06, -0.16, -0.10, 0.10], out = [0.30, 0.24, 0.10, -0.05, -0.20, -0.32, -0.42, -0.44];
    up.forEach((r, i) => { this.bones[BONE.tail0 + i].rotation.set(r, out[i], 0); }); // off to one side: the chase camera wants to see the head
    for (const d of this.dangles) if (d.bones.length > 2) for (let i = 1; i < d.bones.length; i++) d.bones[i].rotation.x = -0.24 * d.loose; // long ends sag
  }

  /** One step of the show. Without an input the cat just stands around. */
  update(dt: number, input: CatAnimInput | null, status: CatStatus): void {
    this.animator.soaked = status.wet; this.animator.update(dt, input ?? STANDING); this.settle(dt, status);
    if (this.onStep) for (let i = 0; i < 4; i++) if (this.animator.stepped & (1 << i)) this.onStep(i);
  }

  /** What follows from a pose; call it once per frame, after the last bone has been turned: statuses bend the pose, the mouth follows the jaw, and the points that others ask for are measured. */
  settle(dt: number, status: CatStatus): void {
    this.statuses.apply(status, dt);
    const jaw = this.bone('jaw'), open = this.coat.uMouth.value.x = Math.min(1, Math.max(0, jaw.rotation.x / 0.4)); if (this.paper) jaw.scale.setScalar(1 + 0.16 * THREE.MathUtils.smoothstep(open, 0.40, 0.68)); // his jaw is cut small to stay hidden; open it should show a lip
    this.trackPoints();
  }

  /** Builds cone, box, vacuum cleaner and yarn while the race is still loading. */
  prewarm(): void { this.statuses.prewarm(); }

  private trackPoints(): void {
    const { rig: r, bones: B } = this; this.stage.updateWorldMatrix(true, false); // the other half of the bones can wait for the renderer, which goes through all of them once per frame
    for (const b of this.guides) { b.updateMatrix(); b.matrixWorld.multiplyMatrices(b.parent!.matrixWorld, b.matrix); }
    this.headWorld.copy(r.headCenter).sub(r.rest[BONE.head]).applyMatrix4(B[BONE.head].matrixWorld);
    this.tailTip.set(0, 0, -r.tailSeg).applyMatrix4(B[BONE.tail7].matrixWorld);
    for (let i = 0; i < 4; i++) this.paws[i].setFromMatrixPosition(B[r.legs[i].toes].matrixWorld);
  }

  dispose(): void {
    this.root.removeFromParent(); this.skeleton.dispose();
    this.statuses.dispose(); for (const m of this.cloths) m.dispose();
  }
}
const STANDING: CatAnimInput = {
  state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0,
  mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'neutral', pose: 'idle',
};
