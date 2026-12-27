// Claws: sixteen little hooks that slide out of the toes when a cat means it. One mesh for all of them, on the cat's own skeleton,
// and nothing to draw at all while they are in, which is most of the time.
import * as THREE from 'three';
import type { CoatPattern, Hex, V3 } from '../core/types.ts';
import { createToonMaterial } from '../gfx/toon.ts';
import { GHOST, SHADE, Sewing, type Kit } from './kit.ts';
import type { CatBody } from './mesh.ts';
import { BONE } from './rig.ts';

/** Not every cat is made of cat. */
const COLOR: Partial<Record<CoatPattern, Hex>> = { gold: '#ffd84f', cardboard: '#cf9f62', cosmic: '#cdeeff' };

/** Kept with the body it belongs to. `aPart.yzw` is the spot each hook comes out of. */
export function clawGeometry(body: CatBody, size: number, lod: 0 | 1): THREE.BufferGeometry {
  const have = body.fitted.get('claws'); if (have) return have.geometry;
  const s = new Sewing(body, lod), { joints: J, paw: k } = body.anatomy, joints = lod ? 3 : 5, sides = lod ? 4 : 6;
  for (const name of ['toesFL', 'toesFR', 'toesBL', 'toesBR'] as const) {
    const ball = J[name], hind = name[4] === 'B', wide = hind ? 0.112 : 0.106, long = hind ? 0.150 : 0.132, long0 = hind ? 0.050 : 0.052, y = 0.066; // the paw is an ellipsoid (mesh.ts)
    for (const x of [-0.060, -0.0225, 0.0225, 0.060]) { // where the toe beans are (coat.ts)
      const front = Math.sqrt(1 - (x / wide) ** 2 - ((y - 0.084) / 0.084) ** 2) * long, root: V3 = [ball[0] + x * k, y * k, ball[2] + (long0 + front - 0.016) * k], kit: Kit = [root[0] * size, root[1] * size, root[2] * size];
      const path: V3[] = [root], step = (Math.abs(x) > 0.05 ? 0.088 : 0.098) / joints; for (let i = 0; i < joints; i++) { const a = 0.30 - 1.55 * ((i + 0.5) / joints), p = path[i]; path.push([p[0] + x * 1.6 * step * k, p[1] + Math.sin(a) * step * k, p[2] + Math.cos(a) * step * k]); } // forward, then hooked down
      s.paint('#ffffff', 'gloss', [BONE[name], 1]).sweep(path, [1, 0, 0], (t) => { const r = 0.0155 * k * (1 - t) ** 0.75; return [r * 0.8, r]; }, sides, { kit: () => kit });
    }
  }
  const g = s.finish(size); body.fitted.set('claws', { geometry: g }); return g;
}

/** `out`: 0 = in the toes .. 1 = all the way. `fx` is shared with the coat: a ghost has ghostly claws. */
export const createClawMaterial = (coat: CoatPattern, fx: THREE.IUniform<THREE.Vector4>, out: THREE.IUniform<number>): THREE.ShaderMaterial => createToonMaterial({
  cel: 'fur',
  name: 'cat-claws', color: COLOR[coat] ?? '#fff2da', ids: true, ink: 0.35, spec: 0.8, rim: 0.4, uniforms: { uFx: fx, uOut: out },
  vertexPars: 'in vec4 aPart; uniform float uOut;', vertexHook: 'transformed = mix(aPart.yzw, transformed, uOut);', fragmentPars: 'uniform vec4 uFx;', surfaceHook: GHOST + SHADE,
});
