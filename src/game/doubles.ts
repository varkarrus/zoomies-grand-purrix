// Mirrors (TrackData.mirrors): whoever runs past one has a double behind the glass, as long or as round as the mirror wants it, and sometimes a step ahead.
import * as THREE from 'three';
import { CatVisual } from '../cats/visual.ts';
import type { MirrorData } from '../core/types.ts';
import { basis } from '../sim/cat.ts';
import type { RacerView } from './racer.ts';

const n = new THREE.Vector3(), x = new THREE.Vector3(), p = new THREE.Vector3(), f = new THREE.Vector3(), u = new THREE.Vector3(), q = new THREE.Quaternion();
/** How far from the glass one still has a double. */
const REACH = 34;

export class Doubles {
  private all: CatVisual[]; private mirrors: readonly MirrorData[];
  constructor(mirrors: readonly MirrorData[], racers: readonly RacerView[], root: THREE.Object3D) { this.mirrors = mirrors; this.all = racers.map((r) => { const v = new CatVisual(r.cat.def, { lod: 1 }); v.root.visible = false; root.add(v.root); return v; }); }
  update(dt: number, racers: readonly RacerView[]): void {
    racers.forEach((r, i) => {
      const v = this.all[i]; let best = REACH, at: MirrorData | null = null;
      for (const m of this.mirrors) { q.set(...m.quat); n.set(0, 0, 1).applyQuaternion(q); x.set(1, 0, 0).applyQuaternion(q); p.copy(r.pos).sub(f.set(...m.at)); const far = p.dot(n); if (far > 0 && far < best && Math.abs(p.dot(x)) < m.half[0] + 3) { best = far; at = m; } }
      v.root.visible = !!at; if (!at) return; const flip = (a: THREE.Vector3): THREE.Vector3 => a.addScaledVector(n, -2 * a.dot(n));
      n.set(0, 0, 1).applyQuaternion(q.set(...at.quat)); f.set(0, 0, 1).applyQuaternion(r.quat); u.set(0, 1, 0).applyQuaternion(r.quat); p.copy(r.pos).addScaledVector(n, -2 * best).addScaledVector(flip(f), at.lead);
      v.root.position.copy(p); basis(f, flip(u), v.root.quaternion); v.root.scale.set(...at.stretch).multiplyScalar(r.cat.size); v.update(dt, r.anim, r.status);
    });
  }
  dispose(): void { for (const v of this.all) v.dispose(); }
}
