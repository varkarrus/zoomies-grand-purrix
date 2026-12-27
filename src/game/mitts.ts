// The Human's hands, good enough to be looked at from close by: a left and a right one out of one mould (the modeller works in mirror images, which is just what
// hands are), with bones in the fingers. At rest a hand lies flat, palm down, its wrist at the origin, and points along +z. The sleeve is part of the set (boxset.ts).
import * as THREE from 'three';
import { Field, gridLines, mirrorLines, surfaceNets, type SkinFn } from '../cats/sdf.ts';
import { createToonMaterial, SHADOW_LAYER } from '../gfx/toon.ts';
import type { V3 } from '../core/types.ts';

/** How far apart the two are in the mould. */
const MID = 0.42;
/** Bones: the palm, the arm behind the wrist, then three for each finger (index first) and three for the thumb. */
const PALM = 0, ARM = 1, FINGER = 2, COUNT = 17, THUMB = 14;
/** Where a finger begins (towards the thumb, along the hand), its direction, the lengths of its three parts, and how thick it is. */
const FINGERS: readonly { x: number; z: number; way: number; len: V3; r: number }[] = [
  { x: 0.132, z: 0.262, way: 0.15, len: [0.105, 0.075, 0.052], r: 0.0445 }, { x: 0.045, z: 0.28, way: 0.03, len: [0.118, 0.085, 0.055], r: 0.0455 },
  { x: -0.044, z: 0.268, way: -0.08, len: [0.110, 0.080, 0.052], r: 0.0440 }, { x: -0.126, z: 0.235, way: -0.21, len: [0.086, 0.062, 0.045], r: 0.0385 },
];
const only = (b: number): SkinFn => (_x, _y, _z, w, acc) => { acc[b] += w; };

interface Mould { geometry: [THREE.BufferGeometry, THREE.BufferGeometry]; rest: V3[]; parent: number[] }
let mould: Mould | null = null;

function cast(): Mould {
  const f = new Field(), rest: V3[] = Array.from({ length: COUNT }, () => [0, 0, 0]), parent = Array.from({ length: COUNT }, () => PALM), nails: { at: V3; way: number; r: number; b: number; up: V3 }[] = [], M = MID; parent[PALM] = -1; parent[ARM] = PALM;
  const palm = only(PALM);
  f.ellipsoid([M + 0.004, 0, 0.165], [0.178, 0.058, 0.158], { skin: palm }).ellipsoid([M, -0.006, 0.055], [0.108, 0.055, 0.115], { k: 0.09, skin: palm }).ellipsoid([M + 0.098, -0.026, 0.085], [0.066, 0.052, 0.112], { k: 0.06, rot: [0, 0.38, 0], skin: palm }).ellipsoid([M - 0.098, -0.022, 0.12], [0.058, 0.046, 0.12], { k: 0.06, skin: palm });
  f.cone([M, 0, 0.0], [M, 0, -0.26], 0.076, 0.082, { k: 0.05, skin: only(ARM) });
  FINGERS.forEach((q, i) => {
    let p: V3 = [M + q.x, 0.004, q.z]; const d: V3 = [Math.sin(q.way), 0, Math.cos(q.way)];
    for (let j = 0; j < 3; j++) {
      const b = FINGER + i * 3 + j, l = q.len[j], e: V3 = [p[0] + d[0] * l, p[1] - 0.004, p[2] + d[2] * l]; rest[b] = [p[0] - M, p[1], p[2]]; parent[b] = j ? b - 1 : PALM;
      f.cone(j ? p : [p[0] - d[0] * 0.03, p[1], p[2] - d[2] * 0.03], e, q.r * (1 - 0.05 * j), q.r * (0.95 - 0.06 * j), { k: j ? 0.012 : 0.026, skin: only(b) }); if (j === 0) f.ellipsoid([p[0], p[1] + 0.012, p[2] - 0.004], [q.r * 1.04, q.r * 0.98, q.r * 1.1], { k: 0.03, skin: palm, gain: 0.5 }); // knuckles
      if (j === 2) nails.push({ at: [e[0], e[1] + q.r * 0.66, e[2] + 0.010], way: q.way, r: q.r * 0.62, b, up: [0, 0.96, 0.28] }); p = e;
    }
  });
  const way = 0.86; let p: V3 = [M + 0.125, -0.018, 0.075]; [0.092, 0.078, 0.052].forEach((l, j) => {
    const b = THUMB + j, a = way - 0.2 * j, e: V3 = [p[0] + Math.sin(a) * l, p[1] - 0.004, p[2] + Math.cos(a) * l], r = [0.054, 0.049, 0.045][j]; rest[b] = [p[0] - M, p[1], p[2]]; parent[b] = j ? b - 1 : PALM; f.cone(p, e, r, r * 0.95, { k: j ? 0.014 : 0.05, skin: only(b) });
    if (j === 2) nails.push({ at: [e[0] - 0.002, e[1] + r * 0.74, e[2] + 0.008], way: a, r: r * 0.64, b, up: [0, 0.96, 0.28] }); p = e;
  });
  const net = surfaceNets(f, mirrorLines(M + 0.34, (x) => (x > M - 0.24 ? 0.0115 : 0.05)), gridLines(-0.12, 0.11, () => 0.0125), gridLines(-0.38, 0.64, (z) => (z < -0.06 ? 0.03 : 0.0125)), 2, 0.012);
  const acc = new Float64Array(COUNT), shade = new THREE.Color(), make = (side: 1 | -1): THREE.BufferGeometry => {
    const P: number[] = [], N: number[] = [], C: number[] = [], I: number[] = [], B: number[] = [], W: number[] = [], id = new Map<number, number>();
    const put = (x: number, y: number, z: number, n: V3, c: THREE.Color, w: [number, number][]): number => { P.push(side * (x - M), y, z); N.push(side * n[0], n[1], n[2]); C.push(c.r, c.g, c.b); let s = 0; for (let k = 0; k < 4; k++) s += w[k]?.[1] ?? 0; for (let k = 0; k < 4; k++) { B.push(w[k]?.[0] ?? 0); W.push((w[k]?.[1] ?? 0) / s); } return P.length / 3 - 1; };
    // the mould is worked out for x > 0; the other hand is the same with its corners the other way round
    const at = (v: number): number => { let o = id.get(v); if (o !== undefined) return o; const x = net.pos[v * 3], y = net.pos[v * 3 + 1], z = net.pos[v * 3 + 2]; f.weights(x, y, z, 0.014, acc, net.near[v], net.near[v].length); const w = [...acc].map((a, b): [number, number] => [b, a]).sort((a, b) => b[1] - a[1]).slice(0, 4); shade.setRGB(1, 1, 1); const tip = Math.max(0, z - 0.44) * 2.2; shade.g *= 1 - 0.32 * tip; shade.b *= 1 - 0.3 * tip; o = put(x, y, z, [net.nrm[v * 3], net.nrm[v * 3 + 1], net.nrm[v * 3 + 2]], shade, w); id.set(v, o); return o; };
    for (let t = 0; t < net.index.length; t += 3) { const [a, b, c] = [net.index[t], net.index[t + 1], net.index[t + 2]]; if (net.pos[a * 3] <= 0 || net.pos[b * 3] <= 0 || net.pos[c * 3] <= 0) continue; if (side > 0) I.push(at(a), at(b), at(c)); else I.push(at(a), at(c), at(b)); }
    shade.set('#fff0ea').multiplyScalar(1.3); for (const n of nails) { // little caps, sunk into the tips
      const c = Math.cos(n.way), s = Math.sin(n.way), rows = 6, sides = 14, base = P.length / 3; for (let j = 0; j <= rows; j++) for (let i = 0; i < sides; i++) { const a = (j / rows) * Math.PI * 0.5, q = (i / sides) * Math.PI * 2, u = Math.sin(a) * Math.cos(q) * n.r * 0.92, w = Math.sin(a) * Math.sin(q) * n.r * 1.2, h = Math.cos(a) * n.r * 0.42 - 0.34 * w; put(n.at[0] + u * c + w * s, n.at[1] + h, n.at[2] - u * s + w * c, [0.25 * Math.sin(a) * Math.cos(q), 0.95, 0.28], shade, [[n.b, 1]]); }
      for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const a = base + j * sides + i, b = base + j * sides + ((i + 1) % sides), d = a + sides, e = b + sides; if (side > 0) I.push(a, d, e, a, e, b); else I.push(a, e, d, a, b, e); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setAttribute('aColor', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(B, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); g.setIndex(I); return g;
  };
  return { geometry: [make(1), make(-1)], rest, parent };
}

/** Everything a hand can do, as numbers: how much each finger is bent (index first), thumb last; how far the fingers are spread; and the wrist: up, sideways. */
export interface Grip { bend: readonly [number, number, number, number, number]; tips: number; spread: number; wrist: number; sway: number }
export const GRIPS = {
  /** On its way: everything a little open. */
  open: { bend: [0.02, -0.02, 0, 0.05, 0], tips: 0.12, spread: 1.25, wrist: 0.35, sway: 0 },
  /** Flat on top of a head, which is round. */
  flat: { bend: [0.34, 0.36, 0.36, 0.34, 0.28], tips: 0.42, spread: 1.35, wrist: 1.02, sway: 0 },
  /** The same with somebody's whole weight behind it. */
  push: { bend: [0.22, 0.24, 0.24, 0.24, 0.16], tips: 0.60, spread: 1.7, wrist: 1.28, sway: 0 },
  /** Oh, go on, then. */
  give: { bend: [0.05, 0.1, 0.12, 0.08, -0.1], tips: 0.2, spread: 1.5, wrist: 0.5, sway: 0 },
  /** Something between thumb and forefinger, the others politely out of the way. */
  pinch: { bend: [0.95, 0.5, 0.36, 0.22, 0.75], tips: 0.62, spread: 0.9, wrist: 0.2, sway: 0 },
} satisfies Record<string, Grip>;

const E = new THREE.Euler();

export class Mitt {
  readonly root = new THREE.Group();
  /** Where the sleeve goes. */
  readonly arm: THREE.Bone;
  /** What it is doing at the moment. Mix grips into it, then call `apply`. */
  readonly now: { bend: number[]; tips: number; spread: number; wrist: number; sway: number } = { bend: [0, 0, 0, 0, 0], tips: 0, spread: 1, wrist: 0, sway: 0 };
  private bones: THREE.Bone[]; private side: 1 | -1; private skeleton: THREE.Skeleton; private material: THREE.Material;

  /** `side` 1 has its thumb at +x, -1 the other way round. */
  constructor(side: 1 | -1, size = 1) {
    mould ??= cast(); const { rest, parent, geometry } = mould; this.side = side; this.bones = rest.map((_, i) => { const b = new THREE.Bone(); b.name = `mitt${i}`; return b; });
    rest.forEach((p, i) => { const up = parent[i], o = up < 0 ? [0, 0, 0] : rest[up]; this.bones[i].position.set(side * (p[0] - o[0]), p[1] - o[1], p[2] - o[2]); if (up >= 0) this.bones[up].add(this.bones[i]); });
    this.root.add(this.bones[PALM]); this.root.scale.setScalar(size); this.root.updateMatrixWorld(true); this.arm = this.bones[ARM];
    this.skeleton = new THREE.Skeleton(this.bones, rest.map((p) => new THREE.Matrix4().makeTranslation(-side * p[0], -p[1], -p[2]))); this.material = createToonMaterial({ name: 'mitt', color: '#f0b592', tint: true, id: 0.4, rim: 1 });
    const mesh = new THREE.SkinnedMesh(geometry[side > 0 ? 0 : 1], this.material); mesh.bind(this.skeleton, new THREE.Matrix4()); mesh.frustumCulled = false; mesh.layers.enable(SHADOW_LAYER); this.root.add(mesh);
  }

  /** Goes a part of the way to a grip. */
  toward(g: Grip, k: number): void { const n = this.now; g.bend.forEach((b, i) => { n.bend[i] += (b - n.bend[i]) * k; }); n.tips += (g.tips - n.tips) * k; n.spread += (g.spread - n.spread) * k; n.wrist += (g.wrist - n.wrist) * k; n.sway += (g.sway - n.sway) * k; }
  /** `shiver`: how much the fingers tremble at `t`. `drum`: how much they would rather be doing something else, one after the other. */
  apply(t = 0, shiver = 0, drum = 0): void {
    const { bones: B, now: n, side } = this;
    for (let i = 0; i < 4; i++) { const w = shiver * Math.sin(t * 47 + i * 1.9), a = FINGER + i * 3; B[a].rotation.set(n.bend[i] + 0.05 * w - 0.85 * drum * Math.max(0, Math.sin(t * 15 + i * 1.05)), side * FINGERS[i].way * (n.spread - 1), 0, 'YXZ'); B[a + 1].rotation.set(n.tips + n.bend[i] * 0.55 + 0.06 * w, 0, 0); B[a + 2].rotation.set(n.tips * 0.7 + n.bend[i] * 0.3, 0, 0); }
    const w = shiver * Math.sin(t * 41 + 3); B[THUMB].rotation.set(0.5 * n.bend[4] + 0.05 * w, side * 0.28 * (n.spread - 1), -side * 0.8 * n.bend[4], 'YXZ'); B[THUMB + 1].rotation.set(0.4 * n.bend[4], 0, -side * 0.5 * n.bend[4]); B[THUMB + 2].rotation.set(0.3 * n.bend[4], 0, 0);
    this.arm.quaternion.setFromEuler(E.set(n.wrist, n.sway, 0, 'YXZ'));
  }
  dispose(): void { this.root.removeFromParent(); this.skeleton.dispose(); this.material.dispose(); }
}
