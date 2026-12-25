// Everything that can befall a cat, layered on top of whatever pose the animation left: the cone, the box, the vacuum, yarn, and
// the wet / golden / ghostly looks. Props are built the first time they are needed, or all at once by `prewarm`.
import * as THREE from 'three';
import type { CatStatus } from '../core/types.ts';
import { SHADOW_LAYER, createToonMaterial } from '../gfx/toon.ts';
import { createKitMaterial } from './kit.ts';
import { ROOMBA_DECK, cardboardBox, coneOfShame, robotVacuum, yarnTangle, type Cone } from './props.ts';
import { BONE, type BoneName } from './rig.ts';
import type { CatVisual } from './visual.ts';

/** 0..1 with a springy overshoot: things pop onto a cat. */
const pop = (x: number): number => { if (x <= 0) return 0; if (x >= 1) return 1; const t = x - 1; return 1 + 2.9 * t * t * t + 1.9 * t * t; };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const REST = new THREE.Quaternion(), STIFF: BoneName[] = ['hips', 'spine1', 'spine2', 'chest', 'neck', 'head'], EARS = [['earL', 1], ['earR', -1]] as const, EAR = new THREE.Quaternion(), EULER = new THREE.Euler(), SEEN = new THREE.Matrix4(), AT = new THREE.Vector3(), WAY = new THREE.Vector3();

export class StatusLayer {
  private v: CatVisual;
  private kitA = new THREE.Vector4(1, 0, 0, 0);
  private paint: THREE.ShaderMaterial | null = null;
  private plastic: THREE.ShaderMaterial | null = null;
  private cone: THREE.Object3D | null = null;
  private cut: Cone | null = null;
  private box: THREE.Mesh | null = null;
  private vacuum: THREE.Object3D | null = null;
  private brush: THREE.Mesh | null = null;
  private yarn: THREE.SkinnedMesh | null = null;
  private headShift = new THREE.Vector3();
  private headMoved = false;
  private boxed = false;
  private clock = 0;

  constructor(v: CatVisual) { this.v = v; this.kitA.x = v.rig.size; }

  /** Call after the bones have been posed. Absent statuses cost nothing. */
  apply(s: CatStatus, dt: number): void {
    const { v } = this, fx = v.coat.uFx.value; this.clock += dt;
    fx.x = clamp01(s.wet); fx.y = clamp01(s.tuna); fx.z = clamp01(s.ghost); fx.w = clamp01(s.shade ?? 0); v.seeThrough(fx.z > 0.002); v.castShadow(s.ghost < 0.5);
    if (fx.x > 0.01) for (const [ear, side] of EARS) v.bone(ear).quaternion.multiply(EAR.setFromEuler(EULER.set(-0.22 * fx.x, 0, -0.50 * side * fx.x))); // wet ears hang
    this.wearCone(s.cone); this.wearBox(s.box); this.rideVacuum(s.roomba); this.windYarn(s.tangled);
    v.hideOutfit(this.boxed || (s.cone > 0.5 && v.def.look.accessory === 'toast')); // no room for a slice of bread in there
  }

  private material(): THREE.ShaderMaterial { return (this.paint ??= this.v.adopt(createKitMaterial('#ffffff', '#ffffff', this.kitA, this.v.coat.uFx))); }
  private mesh(g: THREE.BufferGeometry): THREE.Mesh { const m = new THREE.Mesh(g, this.material()); m.layers.enable(SHADOW_LAYER); return m; }

  /** Makes every prop now, so that nothing has to be built in the middle of a race. */
  prewarm(): void { this.makeCone().visible = this.makeBox().visible = this.makeVacuum().visible = this.makeYarn().visible = false; }

  private makeCone(): THREE.Object3D {
    if (this.cone) return this.cone;
    const g = this.cut = coneOfShame(this.v.body); this.plastic = createToonMaterial({ name: 'cone', shade: 'glass', color: '#e4f3ff', alpha: 0.38, side: THREE.DoubleSide });
    this.cone = new THREE.Object3D(); const cup = new THREE.Mesh(g.plastic, this.plastic); cup.renderOrder = 2; this.cone.add(cup, new THREE.Mesh(g.trim, this.material())); // casts no shadow: the rim's would be a scar across the face
    this.v.bone('head').add(this.cone); return this.cone;
  }
  private wearCone(x: number): void {
    if (x <= 0.001) { if (this.cone) this.cone.visible = false; return; }
    const c = this.makeCone(), t = clamp01(x), size = Math.max(0.01, pop(x)), { collar, axis, length: L, radius: r } = this.cut!; c.visible = true; c.scale.setScalar(size);
    // where a head is carried low, the rim meets the floor and the whole thing tips up round the collar
    const head = this.v.bone('head'); head.updateWorldMatrix(true, false); SEEN.copy(this.v.root.matrixWorld).invert().multiply(head.matrixWorld);
    const low = AT.copy(collar).applyMatrix4(SEEN).y - 0.015, rises = Math.asin(THREE.MathUtils.clamp(WAY.copy(axis).transformDirection(SEEN).y, -1, 1)), must = Math.atan2(r, L) - Math.asin(THREE.MathUtils.clamp(low / Math.hypot(r, L), -1, 1));
    c.quaternion.setFromEuler(EULER.set(-THREE.MathUtils.clamp(must - rises, 0, 0.30), 0, 0)); c.position.copy(collar).sub(AT.copy(collar).multiplyScalar(size).applyQuaternion(c.quaternion));
    for (const [ear, side] of EARS) { const b = this.v.bone(ear); b.quaternion.multiply(EAR.setFromEuler(EULER.set(0.10 * t, 0, side * 0.12 * t))); b.scale.setScalar(1 - 0.22 * t); } // folded to fit, which is also how it feels
  }

  private makeBox(): THREE.Mesh {
    if (this.box) return this.box;
    const fit = cardboardBox(this.v.body); this.box = this.mesh(fit.geometry); this.headShift.copy(fit.headShift); this.kitA.z = fit.textY; this.v.bone('body').add(this.box); return this.box;
  }
  private wearBox(x: number): void {
    const { v } = this, on = x > 0.001, t = on ? clamp01(x * 1.6) : 0, head = v.bone('head');
    if (on) {
      const b = this.makeBox(); b.visible = true; b.scale.setScalar(Math.max(0.01, pop(x)));
      for (const s of STIFF) v.bone(s).quaternion.slerp(REST, t); // the trunk rides along inside; only legs, ears and tail keep moving
      const ear = 1 + t * Math.max(-0.12, 0.32 - 0.9 * Math.max(0, v.def.look.ears - 1)); for (const [e] of EARS) v.bone(e).scale.setScalar(ear);
    } else if (this.box) this.box.visible = false;
    if (on || this.headMoved) { head.position.copy(v.rig.restLocal[BONE.head]).addScaledVector(this.headShift, t); this.headMoved = on; }
    v.coat.uBoxed.value = t; this.boxed = x > 0.5;
  }

  private makeVacuum(): THREE.Object3D {
    if (this.vacuum) return this.vacuum;
    const g = robotVacuum(this.v.body); this.vacuum = new THREE.Object3D(); this.brush = this.mesh(g.brush); this.brush.position.set(...g.brushAt); this.vacuum.add(this.mesh(g.hull), this.brush); this.v.root.add(this.vacuum); return this.vacuum;
  }
  private rideVacuum(x: number): void {
    this.v.stage.position.y = ROOMBA_DECK * clamp01(pop(x)); if (x <= 0.001) { if (this.vacuum) this.vacuum.visible = false; return; }
    const m = this.makeVacuum(); m.visible = true; m.scale.setScalar(Math.max(0.01, pop(x))); this.brush!.rotation.y = -this.clock * 14; m.position.y = 0.006 * Math.sin(this.clock * 31); // it hums
  }

  private makeYarn(): THREE.SkinnedMesh { return (this.yarn ??= this.v.dress(yarnTangle(this.v.body), this.material())); }
  private windYarn(x: number): void {
    if (x <= 0.001) { if (this.yarn) this.yarn.visible = false; return; }
    this.makeYarn().visible = true; this.kitA.y = clamp01(x) * 1.02; // the shader winds it on
  }

  dispose(): void { this.plastic?.dispose(); }
}
