// The things golden sardines buy (pantry.ts), done to cats and pictures. The race itself never notices.
import type { Object3D } from 'three';
import { BONE, type BoneName } from '../cats/rig.ts';
import type { CatVisual } from '../cats/visual.ts';
import type { StyleSpec } from '../core/types.ts';

/** The look of a track, seen through whatever has been switched on. */
export function sillyStyle(s: StyleSpec, on: ReadonlySet<string>): StyleSpec {
  if (!on.has('ink') && !on.has('tv')) return s; const o: StyleSpec = { ...s, grade: { ...s.grade }, ink: { ...s.ink } }, g = o.grade;
  if (on.has('ink')) { g.saturation = 0; g.contrast *= 1.18; g.paper = Math.max(g.paper, 0.9); g.temperature = 0; g.tint = '#fff6e6'; g.posterize = 7; o.ink.strength = Math.max(1, o.ink.strength); o.ink.width *= 1.35; o.ink.wobble = Math.max(1.2, o.ink.wobble * 1.4); o.ink.boil = Math.max(6, o.ink.boil); }
  if (on.has('tv')) { g.chroma += 1.6; g.contrast *= 1.1; g.grain = Math.max(g.grain, 0.1); if (!on.has('ink')) g.saturation *= 1.25; }
  if (on.has('tv') && o.looks) o.looks = Object.fromEntries(Object.entries(o.looks).map(([k, l]) => { // and so is every look that has numbers of its own
    const q = { ...l.grade }; if (q.chroma !== undefined) q.chroma += 1.6; if (q.contrast !== undefined) q.contrast *= 1.1; if (q.grain !== undefined) q.grain = Math.max(q.grain, 0.1); if (q.saturation !== undefined) q.saturation *= 1.25; return [k, { ...l, grade: q }];
  }));
  if (on.has('ink') && o.looks) o.looks = Object.fromEntries(Object.entries(o.looks).map(([k, l]) => [k, { ...l, grade: undefined, ink: undefined }])); // ink stays ink, whatever the hour
  return o;
}

const LONG: BoneName[] = ['spine1', 'spine2', 'chest'], PAWS: BoneName[] = ['footFL', 'footFR', 'footBL', 'footBR'];

/** Bends one cat, each time the animator has posed it. */
export class Silly {
  private v: CatVisual; private on: ReadonlySet<string>; private bent = false; private hat: Object3D | null = null;
  constructor(v: CatVisual, on: ReadonlySet<string>, tin: () => Object3D) {
    this.v = v; this.on = on; const a = v.animator, pose = a.update.bind(a);
    a.update = (...x: Parameters<typeof pose>) => { this.bend(-1); pose(...x); this.bend(1); };
    if (on.has('hat')) { const h = this.hat = tin(), r = v.rig, k = v.def.look.size * v.def.look.head; h.position.copy(r.headCenter).sub(r.rest[BONE.head]); h.position.y += 0.27 * k; h.position.z -= 0.03 * k; h.rotation.set(-0.12, Math.PI / 2, 0.1); h.scale.setScalar(0.25 * k); v.bone('head').add(h); }
  }
  /** Forth (1) and back (-1): whatever the animator does not write itself must not add up. */
  private bend(way: 1 | -1): void {
    if (way < 0 && !this.bent) return; this.bent = way > 0; const { v, on } = this, head = v.bone('head').scale, big = (on.has('heads') ? 1.75 : 1) * (on.has('kittens') ? 1.35 : 1); head.multiplyScalar(way > 0 ? big : 1 / big);
    if (on.has('long')) for (const b of LONG) v.bone(b).position.z += v.rig.restLocal[BONE[b]].z * 1.25 * way;
    if (on.has('kittens')) { v.stage.scale.setScalar(0.66); for (const p of PAWS) v.bone(p).scale.multiplyScalar(way > 0 ? 1.2 : 1 / 1.2); }
  }
  /** After everything else has had its say about the fur. */
  paint(): void { if (this.on.has('gold')) { const f = this.v.coat.uFx.value; f.y = Math.max(f.y, 0.8); } }
  dispose(): void { this.hat?.removeFromParent(); }
}
