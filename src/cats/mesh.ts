// Turns a CatLook into one skinned geometry: the body field (sdf.ts) plus ears, nose, jaw, whiskers and fur tufts.
//
// Vertex data the coat shader (coat.ts) relies on, besides position / normal / skinning in bind space:
//   aId    outline offset. It varies SMOOTHLY over connected skin, so ink lines only appear where two distant parts overlap on
//          screen (leg over belly, chin over chest), and it jumps where an illustrator would always draw a line (mouth).
//   aLock  fur tufts: xyz = the way from the root of the lock to its tip, w = its part of the outline offset; dropped when seen end-on
//          teeth and tongue (w = 0): xyz = the way out of the muzzle, travelled as uMouth opens (see coat.ts)
//   aPart  x = kind (see PART), y z = coordinates of that kind (fur: y = how much this is a leg, z = -2 on the jaw, 0 .. -1 from the root to the tip of a lock), w = how much this is the head (0..1)
import * as THREE from 'three';
import type { CatLook, V3 } from '../core/types.ts';
import { bipedField, bipedTufts } from './biped.ts';
import { BONE, BONE_NAMES, TAIL_BONES, anatomyOf, type Anatomy, type BoneName } from './rig.ts';
import { isUpright, uprightField } from './upright.ts';
import { Field, REGION, gridLines, mirrorLines, netSteps, rush, type SkinFn, type Steps } from './sdf.ts';

export const PART = { fur: 0, ear: 1, nose: 2, mouth: 3, whisker: 4, tooth: 5, tongue: 6 } as const;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const vadd = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const vsub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vdot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vcross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vnorm = (a: V3): V3 => { const l = 1 / (Math.hypot(a[0], a[1], a[2]) || 1); return [a[0] * l, a[1] * l, a[2] * l]; };
export const vmix = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// ------------------------------------------------------------------------------------------------- skinning

export const one = (b: number): SkinFn => (_x, _y, _z, w, acc) => { acc[b] += w; };

/** A limb segment: rigid in the middle, sharing the joints at both ends with its neighbours. */
export function segSkin(prev: number, self: number, next: number, a: V3, b: V3, soft = 0.3): SkinFn {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], il = 1 / (dx * dx + dy * dy + dz * dz);
  return (x, y, z, w, acc) => {
    const t = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) * il;
    const p = 1 - sstep(-soft, soft, t), n = sstep(1 - soft, 1 + soft, t);
    acc[prev] += w * p; acc[next] += w * n; acc[self] += w * Math.max(0, 1 - p - n);
  };
}

/** Weights along a chain of joints on the z axis; `dir` +1 when the chain runs forward. */
export function chainSkin(bones: number[], jointZ: number[], half: number, dir: 1 | -1): SkinFn {
  return (_x, _y, z, w, acc) => {
    let prev = 1;
    for (let i = 0; i < bones.length; i++) {
      const next = i + 1 < bones.length ? sstep(jointZ[i] - half, jointZ[i] + half, dir > 0 ? z : 2 * jointZ[i] - z) : 0;
      acc[bones[i]] += w * Math.max(0, prev - next); prev = next;
    }
  };
}

// --------------------------------------------------------------------------------------------------- shape

/** A cat of cardboard is two cartons on tubes: middle and half extents of the one for the trunk and the one for the head. */
export const cartons = (a: Anatomy): Record<'trunk' | 'head', { c: V3; r: V3 }> => ({
  trunk: { c: [0, a.trunkY + 0.012, -0.075], r: [0.262 * a.width, 0.212 * a.girth, 0.515] },
  head: { c: [a.head[0], a.head[1] + 0.012 * a.headK, a.head[2] + 0.010 * a.headK], r: [0.310 * a.headK, 0.238 * a.headK, 0.246 * a.headK] },
});

/** How the spine moves a spot of the trunk that is `z` from the middle of the cat. */
export function spineSkin(a: Anatomy): (z: number) => number[] {
  const J = a.joints, acc = new Float64Array(BONE_NAMES.length), f = chainSkin([BONE.hips, BONE.spine1, BONE.spine2, BONE.chest], [J.spine1[2], J.spine2[2], J.chest[2]], 0.12, 1);
  return (z) => { acc.fill(0); f(0, 0, z, 1, acc); return strongest(acc); };
}

/** The whole cat (without ears, jaw and tufts) as a field in unscaled cat units. `tubes` = only those parts of a cardboard cat that are not flat. */
export function catField(a: Anatomy, tubes = false): Field {
  if (a.look.quirks?.includes('biped')) return bipedField(a); if (isUpright(a.look)) return uprightField(a); const fins = a.look.quirks?.includes('fins') ?? false;
  const f = new Field(), L = a.look, J = a.joints, C = a.width, G = a.girth, Y = a.trunkY, H = a.headK, fl = L.fluff;
  const spine = chainSkin([BONE.hips, BONE.spine1, BONE.spine2, BONE.chest], [J.spine1[2], J.spine2[2], J.chest[2]], 0.12, 1);
  const g = (x: number) => mix(1, G, x);

  const paper = L.quirks?.includes('paper') ?? false, box = cartons(a);
  if (paper) { if (!tubes) f.box(box.trunk.c, box.trunk.r, 0.012, { skin: spine, k: 0.02 }); }
  else { // trunk: deep chest, soft belly, round pelvis
    f.ellipsoid([0, Y - 0.022, 0.245], [0.216 * C, 0.262 * G, 0.290 * g(0.4)], { skin: spine, k: 0.1 });
    f.ellipsoid([0, Y - 0.012 - 0.06 * (G - 1), -0.07], [0.204 * C, 0.212 * G, 0.34], { skin: spine, k: 0.12 });
    f.ellipsoid([0, Y + 0.018, -0.37], [0.214 * C, 0.238 * G, 0.268 * g(0.6)], { skin: spine, k: 0.12 });
  }

  // neck
  const nb = J.neck, hd = a.head, neckTop: V3 = [0, hd[1] - 0.05 * H, hd[2] - 0.11 * H], slim = paper ? 0.56 : 1;
  f.cone(vadd(nb, [0, paper ? -0.10 : -0.02, -0.02]), paper ? vadd(neckTop, [0, -0.07, 0.02]) : neckTop, 0.190 * g(0.7) * slim, 0.172 * mix(1, H, 0.6) * slim, { k: paper ? 0.02 : 0.13, skin: segSkin(BONE.chest, BONE.neck, BONE.head, nb, J.head, 0.45) });
  // the soft bib of the chest
  if (!paper) f.ellipsoid([0, Y + 0.05, 0.445], [(0.140 + 0.03 * fl) * C, 0.170 + 0.03 * fl, 0.115 + 0.05 * fl], { k: 0.12, skin: one(BONE.chest) });

  const long = clamp01((fl - 0.4) / 0.6);
  if (long > 0) { // long coats: the silhouette swells where the fur is longest: a skirt along the belly, a mane round the neck
    f.ellipsoid([0, Y - 0.075, -0.03], [(0.205 + 0.060 * long) * C, (0.205 + 0.025 * long) * G, 0.47], { k: 0.12, skin: spine });
    f.ellipsoid([0, Y + 0.165 + 0.02 * long, 0.415], [(0.225 + 0.065 * long) * mix(1, C, 0.5), 0.15 + 0.03 * long, 0.215 + 0.05 * long], { k: 0.12, rot: [0.80, 0, 0], skin: segSkin(BONE.chest, BONE.neck, BONE.head, nb, J.head, 0.6) });
  }

  for (const [s, side] of [['L', 1], ['R', -1]] as const) {
    const j = (n: string) => J[`${n}${s}` as BoneName], b = (n: string) => BONE[`${n}${s}` as BoneName];
    // shoulder blade and shoulder
    if (!paper) f.ellipsoid(vadd(j('scap'), [side * -0.005, -0.035, 0.0]), [0.070, 0.135, 0.115], { k: 0.09, rot: [0.25, 0, side * 0.35], skin: one(b('scap')) });
    const sh = j('upperF'), el = j('lowerF'), wr = j('footF'), ball = j('toesF'), lk = a.limb * (paper ? 0.88 : 1), pw = a.paw;
    f.ellipsoid([sh[0], Y - 0.02, 0.285], [0.104 * lk, 0.190 * mix(1, L.legs, 0.5), 0.146 * lk], { k: 0.1, skin: segSkin(b('scap'), b('upperF'), b('lowerF'), sh, el) });
    f.region = REGION.leg;
    f.cone(vadd(sh, [0, -0.06, -0.02]), el, 0.112 * lk, 0.098 * lk, { k: 0.07, skin: segSkin(b('scap'), b('upperF'), b('lowerF'), sh, el) });
    f.cone(el, wr, 0.098 * lk, 0.084 * lk, { k: 0.05, skin: segSkin(b('upperF'), b('lowerF'), b('footF'), el, wr) });
    f.cone(wr, vadd(ball, [0, 0.015, 0]), 0.084 * lk, 0.080 * lk, { k: 0.04, skin: segSkin(b('lowerF'), b('footF'), b('toesF'), wr, ball) });
    f.ellipsoid([ball[0], 0.084 * pw, ball[2] + 0.052 * pw], [0.106 * pw, 0.084 * pw, 0.132 * pw], { k: 0.05, skin: one(b('toesF')) });

    if (fins) { f.region = REGION.trunk; continue; } // the rest of him is fish
    // haunch: a round disc around the hip joint, so swinging the thigh hardly distorts it
    const hip = j('upperB'), kn = j('lowerB'), hk = j('footB'), bb = j('toesB'); f.region = REGION.trunk;
    if (!paper) f.ellipsoid([side * (0.156 * mix(1, C, 0.9)), Y - 0.075, -0.355], [0.158 * mix(1, C, 0.6), 0.262 * mix(1, L.legs, 0.35), 0.255 * g(0.5)], { k: 0.07, rot: [-0.25, side * 0.12, 0], skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), vadd(hip, [0, 0.10, -0.03]), kn, 0.45), gain: 1.4 });
    f.region = REGION.leg;
    f.cone(vadd(hip, [0, -0.08, 0.05]), kn, (paper ? 0.104 : 0.140) * lk, 0.112 * lk, { k: 0.08, skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), hip, kn) });
    if (fl > 0.3) f.ellipsoid([side * 0.150 * mix(1, C, 0.9), Y - 0.165, -0.455], [0.125, 0.165, 0.085 + 0.065 * fl], { k: 0.08, rot: [0.2, 0, 0], skin: segSkin(BONE.hips, b('upperB'), b('lowerB'), hip, kn) }); // breeches
    f.cone(kn, hk, 0.108 * lk, 0.072 * lk, { k: 0.06, skin: segSkin(b('upperB'), b('lowerB'), b('footB'), kn, hk) });
    f.cone(hk, vadd(bb, [0, 0.012, 0]), 0.072 * lk, 0.076 * lk, { k: 0.045, skin: segSkin(b('lowerB'), b('footB'), b('toesB'), hk, bb) });
    f.ellipsoid([bb[0], 0.084 * pw, bb[2] + 0.050 * pw], [0.112 * pw, 0.084 * pw, 0.150 * pw], { k: 0.05, skin: one(b('toesB')) });
    f.region = REGION.trunk;
  }

  // tail: thick and plush, straight back in the bind pose
  const t0 = a.tailRoot, seg = a.tailLen / TAIL_BONES, tb = Array.from({ length: TAIL_BONES }, (_, i) => BONE[`tail${i}` as BoneName]);
  const tail = chainSkin([BONE.hips, ...tb], tb.map((_, i) => t0[2] - i * seg), seg * 0.62, -1);
  const R = tailProfile(L), N = tubes ? 0 : 6; f.region = REGION.tail;
  for (let i = 0; i < N; i++) {
    const u = i / N, v = (i + 1) / N, at = (t: number): V3 => [0, t0[1] + tailKink(L, t), t0[2] + 0.05 - (a.tailLen + 0.05) * t];
    f.cone(at(u), at(v), R(u), R(v), { k: i === 0 ? 0.13 : 0.05, skin: tail });
  }

  if (paper) { f.region = REGION.head; if (!tubes) f.box(box.head.c, box.head.r, 0.012, { skin: one(BONE.head), k: 0.02 }); return f; }
  headField(f, a); return f;
}

export function headField(f: Field, a: Anatomy): void {
  const L = a.look, C = a.width, H = a.headK, hd = a.head, fl = L.fluff, h = (x: number, y: number, z: number): V3 => [hd[0] + x * H, hd[1] + y * H, hd[2] + z * H], hs = one(BONE.head), sn = L.snout, jowl = Math.max(0, C - 1.05);
  f.region = REGION.head;
  f.ellipsoid(h(0, 0.036, 0), [0.308 * H, 0.252 * H, 0.272 * H], { k: 0.07, skin: hs });
  for (const side of [1, -1]) f.ellipsoid(h(side * 0.160, -0.050 - 0.05 * jowl, 0.040), [(0.172 + 0.02 * fl + 0.03 * jowl) * H, (0.128 + 0.095 * jowl) * H, 0.170 * H], { k: 0.10, rot: [0, 0, side * 0.30 * Math.max(0, 1 - 2 * jowl)], skin: hs });
  f.ellipsoid(h(0, -0.084, 0.170 + 0.05 * (sn - 1)), [0.128 * H, 0.084 * H, (0.125 + 0.05 * (sn - 1)) * H], { k: 0.09, skin: hs });
  for (const side of [1, -1]) f.ellipsoid(h(side * 0.050, -0.108, 0.243 + 0.115 * (sn - 1)), [0.074 * H, 0.054 * H, 0.066 * H], { k: 0.03, skin: hs });
}

/** An old break in the tail: a little step two thirds of the way along. */
const tailKink = (L: CatLook, t: number): number => (L.quirks?.includes('kink') ? 0.15 * sstep(0.48, 0.66, t) - 0.10 * sstep(0.72, 1, t) : 0);

/** Tail radius along its length. */
export function tailProfile(L: CatLook): (t: number) => number {
  const f = L.tailFluff; if (L.quirks?.includes('fins')) return (t) => mix(0.205, 0.058, Math.max(0, t) ** 0.75); // a tail to swim with
  return (t) => {
    const slim = 0.080 * Math.min(f, 1.18), plume = Math.max(0, f - 1.05) * 0.084; // (however proud of it a cat is, the driver behind has to see past it)
    return slim * mix(1.12, 0.84, t) + plume * Math.max(0, Math.sin(Math.PI * Math.min(1, 0.10 + t * 0.86))) ** 0.8;
  };
}

// ------------------------------------------------------------------------------------------------- assembly

/** Growing vertex / index lists for one skinned geometry. Positions are in unscaled cat units until `finish`. */
export class Builder {
  /** Rows of vertex, x, y, z, w for the few vertices that have an aLock. */
  lock: number[] = [];
  pos: number[] = []; nrm: number[] = []; uv: number[] = []; id: number[] = []; part: number[] = []; si: number[] = []; sw: number[] = []; idx: number[] = [];
  get count(): number { return this.pos.length / 3; }
  /** `skin` = flat list of bone, weight pairs (up to four). */
  vert(p: V3, n: V3, id: number, part: [number, number, number, number], skin: number[]): number {
    const i = this.count;
    this.pos.push(...p); this.nrm.push(...n); this.uv.push(p[2] * 3 + p[0] * 1.5, p[1] * 3); this.id.push(id); this.part.push(...part);
    for (let k = 0; k < 4; k++) { this.si.push(skin[k * 2] ?? 0); this.sw.push(skin[k * 2 + 1] ?? 0); }
    return i;
  }
  tri(a: number, b: number, c: number): void { this.idx.push(a, b, c); }
  quad(a: number, b: number, c: number, d: number): void { this.idx.push(a, b, c, a, c, d); }
  /** Recomputes smooth normals for the vertices from..to using only triangles added from index position `i0`. */
  smoothNormals(from: number, i0: number): void {
    const { pos, nrm, idx } = this;
    for (let v = from * 3; v < nrm.length; v++) nrm[v] = 0;
    for (let t = i0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const o of [a, b, c]) { nrm[o] += nx; nrm[o + 1] += ny; nrm[o + 2] += nz; }
    }
    for (let v = from; v < this.count; v++) { const n = vnorm([nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]]); nrm[v * 3] = n[0]; nrm[v * 3 + 1] = n[1]; nrm[v * 3 + 2] = n[2]; }
  }
  /** Drops the vertices no triangle uses. */
  compact(): void {
    const to = new Int32Array(this.count).fill(-1); for (const v of this.idx) to[v] = 0;
    let n = 0; for (let v = 0; v < to.length; v++) if (to[v] === 0) to[v] = n++;
    const pack = (a: number[], w: number) => { for (let v = 0; v < to.length; v++) if (to[v] >= 0) for (let k = 0; k < w; k++) a[to[v] * w + k] = a[v * w + k]; a.length = n * w; };
    pack(this.pos, 3); pack(this.nrm, 3); pack(this.uv, 2); pack(this.id, 1); pack(this.part, 4); pack(this.si, 4); pack(this.sw, 4);
    this.idx = this.idx.map((v) => to[v]);
  }
  finish(scale: number): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), A = (a: number[] | Float32Array, n: number) => new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n);
    const pos = new Float32Array(this.pos); for (let i = 0; i < pos.length; i++) pos[i] *= scale;
    g.setAttribute('position', A(pos, 3)); g.setAttribute('normal', A(this.nrm, 3)); g.setAttribute('uv', A(this.uv, 2));
    g.setAttribute('aId', A(this.id, 1)); g.setAttribute('aPart', A(this.part, 4));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.si), 4)); g.setAttribute('skinWeight', A(this.sw, 4));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.idx), 1));
    return g;
  }
}

/** Keeps the four strongest influences, normalised, as [bone, weight, ...]. Destroys `acc`. */
export function strongest(acc: Float64Array): number[] {
  const out: number[] = []; let sum = 0;
  for (let s = 0; s < 4; s++) {
    let best = -1, bw = 2e-3;
    for (let b = 0; b < acc.length; b++) if (acc[b] > bw) { bw = acc[b]; best = b; }
    if (best < 0) break;
    out.push(best, bw); sum += bw; acc[best] = 0;
  }
  for (let i = 1; i < out.length; i += 2) out[i] /= sum;
  return out;
}

/** Outline offsets: how far each region's id drifts from the trunk's. */
const INK: Partial<Record<BoneName, number>> = {
  neck: 0.12, head: 0.36, jaw: 0.36, earL: 0.6, earR: 0.6,
  upperFL: 0.2, lowerFL: 0.5, footFL: 0.7, toesFL: 0.8, upperFR: -0.15, lowerFR: -0.35, footFR: -0.5, toesFR: -0.55,
  upperBL: 0.14, lowerBL: 0.35, footBL: 0.5, toesBL: 0.55, upperBR: -0.25, lowerBR: -0.55, footBR: -0.75, toesBR: -0.8,
  tail0: -0.05, tail1: -0.12, tail2: -0.18, tail3: -0.24, tail4: -0.3, tail5: -0.36, tail6: -0.42, tail7: -0.48,
};
const INK_BY_BONE = Float32Array.from(BONE_NAMES, (n) => INK[n] ?? 0);
/** The same bone on the other side. */
const TWIN = BONE_NAMES.map((n) => { const t = n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n; return BONE[t as BoneName]; });
/** Very short legs would squeeze that drift into a few pixels, where the ink pass mistakes it for a line. */
function legInk(legs: number): void {
  const k = clamp01((legs - 0.35) / 0.5); for (let i = BONE.upperFL; i <= BONE.toesBR; i++) INK_BY_BONE[i] = (INK[BONE_NAMES[i]] ?? 0) * k;
}

/** How much of a vertex belongs to the legs: the coat uses it to tell the outside of a thigh from the belly. */
const legWeight = (acc: Float64Array): number => { let s = 0; for (let i = BONE.upperFL; i <= BONE.toesBR; i++) s += acc[i]; return s; };

export interface CatBody {
  geometry: THREE.BufferGeometry;
  /** Indices up to here cast a shadow; the rest are whiskers. */
  solid: number;
  anatomy: Anatomy;
  field: Field;
  /** Eyes, claws and clothes made to measure for this body. */
  fitted: Map<string, { geometry: THREE.BufferGeometry }>;
  ms: number; vertices: number;
}

const cache = new Map<string, CatBody>();
/** Everything about a look that shapes the body. Colours do not: cats that differ only in paint share one. */
export const shapeOf = (l: CatLook, lod: 0 | 1): string => [lod, l.size, l.chonk, l.legs, l.head, l.ears, l.earFold, l.snout, l.tail, l.tailFluff, l.fluff, l.coat.pattern === 'gold', ...(['paper', 'kink', 'tornear', 'cowlick', 'lynx', 'biped', 'upright', 'fins'] as const).filter((q) => l.quirks?.includes(q))].join();

/** The body geometry for a look. Cached: the same shape and lod always return the same object. */
export const catBody = (look: CatLook, lod: 0 | 1 = 0): CatBody => rush(bodySteps(look, lod));
export const hasBody = (look: CatLook, lod: 0 | 1 = 0): boolean => cache.has(shapeOf(look, lod));
/** The same in steps of a few milliseconds, for when somebody is watching. */
export function* bodySteps(look: CatLook, lod: 0 | 1): Steps<CatBody> {
  const key = shapeOf(look, lod), have = cache.get(key); if (have) return have;
  const made = yield* build(look, lod), other = cache.get(key); if (other) { made.geometry.dispose(); return other; } // somebody was in a hurry meanwhile
  cache.set(key, made); return made;
}
/** Throws away the bodies nobody has any use for: all but those of the `needed` looks and the `spare` latest. Whoever makes up a cat tries on dozens. */
export function clearBodies(needed: readonly CatLook[], spare: number): void {
  const keep = new Set(needed.flatMap((l) => [shapeOf(l, 0), shapeOf(l, 1)])), loose = [...cache.keys()].filter((k) => !keep.has(k));
  for (const k of loose.slice(0, Math.max(0, loose.length - spare))) { const g = cache.get(k)!; cache.delete(k); g.geometry.dispose(); for (const f of g.fitted.values()) f.geometry.dispose(); }
}

function* build(look: CatLook, lod: 0 | 1): Steps<CatBody> {
  const start = performance.now(), paper = look.quirks?.includes('paper') ?? false;
  const a = anatomyOf(look), f = catField(a), b = new Builder();
  // bigger cats get slightly bigger cells, so that everybody costs about the same
  const bulk = Math.sqrt(mix(1, a.width * a.girth, 0.45) * mix(1, a.headK * a.headK, 0.3) * mix(1, look.tailFluff, 0.10) * (1 + 0.16 * look.fluff)), q = Math.max(1, bulk) * (paper ? (lod ? 3 : 2.8) : lod ? (isUpright(look) ? 1.22 : 1.52) : 1); // paper: every facet has its own corners, so few of them are plenty
  const hd = a.head, H = a.headK, halfW = Math.max(0.42 * H, 0.36 * a.width) + 0.08;
  const top = hd[1] + 0.34 * H, tailEnd = a.tailRoot[2] - a.tailLen - 0.16 - 0.05 * look.tailFluff;
  const xs = mirrorLines(halfW, (x) => 0.030 * (x > 0 ? q : Math.min(q, 2.1))); // the first pair of lines has to pass between the paws
  const up = a.tailRoot[1] + 0.05, row = up / Math.ceil(up / (0.036 * q)); // a cardboard tail is thinner than a cell: one row of samples has to run right along it
  const ys = gridLines(-0.05, top, (y) => (paper ? row : (y < 0.17 ? 0.028 : y > hd[1] - 0.26 * H ? 0.029 : 0.038) * q));
  const tip = a.tailRoot[2] - a.tailLen + 0.02, zs = gridLines(tailEnd, hd[2] + 0.45 * H, (z) => (z < tip && !paper ? (lod ? 0.036 : 0.026) : z < a.tailRoot[2] - 0.05 ? (lod ? 0.044 * Math.max(1, Math.sqrt(look.tailFluff * look.tail)) : 0.055) : z > hd[2] - 0.12 * H ? 0.028 : 0.038) * q);
  const net = yield* netSteps(paper ? catField(a, true) : f, xs, ys, zs, paper ? 1 : 2, 0.022);
  yield; legInk(look.legs); // shared by all cats: no pause from here on
  const acc = new Float64Array(BONE_NAMES.length), far: { skin: number[]; id: number; leg: number; head: number }[] = [];
  for (let i = 0; i < net.count; i++) {
    const o = i * 3, m = net.mirror[i], p: V3 = [net.pos[o], net.pos[o + 1], net.pos[o + 2]], n: V3 = [net.nrm[o], net.nrm[o + 1], net.nrm[o + 2]]; let w = far[m];
    if (!w) { // weights of the other side are the same with left and right swapped
      const near = p[0] < 0 && isUpright(look) ? f.near(p, 0.06) : net.near[p[0] < 0 ? m : i]; f.weights(p[0], p[1], p[2], 0.035, acc, near, near.length); // slim limbs: the shapes near the other arm are not the ones near this arm
      let id = 0, other = 0, sum = 0; for (let k = 0; k < acc.length; k++) { id += acc[k] * INK_BY_BONE[k]; other += acc[k] * INK_BY_BONE[TWIN[k]]; sum += acc[k]; }
      const leg = legWeight(acc) / sum, head = acc[BONE.head] / sum, skin = strongest(acc);
      w = { skin, id: id / sum, leg, head }; far[i] = { skin: skin.map((v, k) => (k & 1 ? v : TWIN[v])), id: other / sum, leg, head };
    }
    b.vert(p, n, w.id, [PART.fur, w.leg, 0, w.head], w.skin);
  }
  for (let i = 0; i < net.index.length; i++) b.idx.push(net.index[i]);
  if (paper) buildCartons(b, a, lod);
  buildEars(b, a, f, paper ? 1 : lod);
  const jaw0 = b.idx.length, jaw1 = buildJaw(b, a, f, paper ? 1 : lod);
  if (paper) { facet(b, jaw0, jaw1, 1.4); const rest = b.idx.splice(jaw0); facet(b, 0, jaw0); b.idx.push(...rest); b.compact(); }
  buildNose(b, a, f, lod); buildTongueAndTeeth(b, a, f);
  buildTufts(b, a, f, lod);
  const solid = b.idx.length; if (!lod && look.coat.pattern !== 'gold' && !look.quirks?.includes('biped')) buildWhiskers(b, a, f); // last, so that the shadow pass can leave them out
  const geometry = b.finish(look.size), lock = new Float32Array(b.count * 4); for (let i = 0; i < b.lock.length; i += 5) lock.set(b.lock.slice(i + 1, i + 5), b.lock[i] * 4);
  geometry.setAttribute('aLock', new THREE.BufferAttribute(lock, 4));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7 * look.size, 0), 2.6 * look.size);
  return { geometry, solid, anatomy: a, field: f, fitted: new Map(), ms: performance.now() - start, vertices: b.count };
}

// ------------------------------------------------------------------------------------------- ears, jaw, nose

/** Frame of the left ear in unscaled units: base centre, up, opening direction, and size. */
export function earFrame(a: Anatomy): { base: V3; up: V3; front: V3; side: V3; height: number; half: number } {
  const H = a.headK, e = a.look.ears, flat = a.look.quirks?.includes('paper'), base = vadd(a.head, [(flat ? 0.165 : 0.180) * H, 0.175 * H, -0.02 * H]);
  const horn = a.look.quirks?.includes('biped'), up = vnorm(horn ? [1.20, 0.46, -0.18] : [0.36, 1, -0.10]), out = horn ? 0.10 : 0.42; if (horn) base[0] = 0.215 * H;
  let front: V3 = [Math.sin(out), 0.12, Math.cos(out)]; front = vnorm(vadd(front, up, -vdot(front, up)));
  return { base, up, front, side: vcross(up, front), height: 0.310 * e * mix(1, H, 0.6), half: 0.150 * mix(1, e, 0.8) * mix(1, H, 0.6) };
}

const earWidth = (v: number) => (v >= 1 ? 0 : (1 - Math.max(0, v)) ** 0.82 * (1 + 0.52 * v) * (0.84 + 0.16 * sstep(-0.12, 0.22, v)));

function buildEars(b: Builder, a: Anatomy, f: Field, lod: 0 | 1): void {
  const E = earFrame(a), horn = a.look.quirks?.includes('biped') ?? false, paper = a.look.quirks?.includes('paper') ?? false, lean = paper ? 0 : 1, fold = a.look.earFold, nv = lod ? 5 : 9, nu = lod ? 4 : 8, n: V3 = [0, 0, 0], near = f.near(vadd(a.head, [0, 0.12 * a.headK, 0]), 0.22 * a.headK);
  for (const mirror of [1, -1] as const) {
    const bone = mirror > 0 ? BONE.earL : BONE.earR, v0 = b.count, i0 = b.idx.length;
    // each ring runs across the front (inner ear) and returns across the back
    const ring = nu * 2;
    for (let j = 0; j <= nv; j++) {
      const v = -0.16 + 1.16 * (j / nv) ** 0.92, torn = mirror < 0 && (a.look.quirks?.includes('tornear') ?? false), w = (paper ? 1.02 * Math.max(0, 1 - Math.max(0, v)) : earWidth(v)) * E.half, th = paper ? 0.022 : mix(0.078, 0.016, clamp01(v) ** 0.6) * mix(0.8, 1, a.headK);
      for (let i = 0; i < ring; i++) {
        const back = i >= nu, t = back ? 1 - ((i - nu) / nu) * 2 : -1 + (i / nu) * 2, cup = paper ? 0.12 : 0.62;
        const nick = torn && t > 0.3 ? 0.55 * Math.exp(-(((v - 0.60) / 0.10) ** 2)) * sstep(0.3, 1, t) : 0;
        let lx = t * w * (1 - nick), ly = v * E.height, lz = -cup * w * (1 - t * t) - (back ? th * (1 - t ** 4) : 0) + 0.02;
        lz -= 0.045 * v * v; // the tip leans back a little
        const low = lean * Math.max(0, lx) * (1 - clamp01(v)) ** 2; ly -= 0.26 * low; lz -= 0.35 * low; // the outer edge runs on down the side of the head
        if (fold > 0) { const bend = fold * 2.3 * sstep(0.25, 0.95, v), y0 = 0.42 * E.height; if (ly > y0) { const r = ly - y0; ly = y0 + Math.cos(bend) * r; lz += Math.sin(bend) * r; } }
        const p: V3 = [0, 1, 2].map((k) => E.base[k] + E.side[k] * lx + E.up[k] * ly + E.front[k] * lz) as V3;
        if (horn && v > 0) { p[1] += 0.66 * E.height * v * v; p[0] -= 0.30 * E.height * v * v; }
        const root = 1 - sstep(-0.02, 0.24, v);
        if (v < 0.03) { // the lowest rings dive under the skin, wherever the skull happens to curve away
          const d = f.eval(p[0], p[1], p[2], near, near.length), sink = -0.012 + v * 0.1; if (d > sink) { f.normal(p[0], p[1], p[2], 0.01, n, near, near.length); for (let k = 0; k < 3; k++) p[k] -= n[k] * (d - sink); }
        }
        b.vert([p[0] * mirror, p[1], p[2]], [0, 1, 0], mix(0.6, 0.36, root), [PART.ear, back ? 2 + t : t, v, 1], root > 0 ? [bone, 1 - root, BONE.head, root] : [bone, 1]);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < ring; i++) {
      const p = v0 + j * ring + i, r = v0 + j * ring + ((i + 1) % ring);
      if (mirror > 0) b.quad(p, r, r + ring, p + ring); else b.quad(p, p + ring, r + ring, r);
    }
    b.smoothNormals(v0, i0);
    // melt the root of the ear into the skull: borrow the field's normal there so no crease (and no ink) shows
    for (let j = 0; j <= nv; j++) for (let i = 0; i < ring; i++) {
      const o = (v0 + j * ring + i) * 3, v = b.part[(v0 + j * ring + i) * 4 + 2], across = b.part[(v0 + j * ring + i) * 4 + 1], t = 1 - sstep(0.0, i >= nu ? 0.42 : mix(0.10, 0.42, across ** 6), v);
      if (t <= 0) continue;
      f.normal(b.pos[o], b.pos[o + 1], b.pos[o + 2], 0.03, n, near, near.length);
      const m = vnorm(vmix([b.nrm[o], b.nrm[o + 1], b.nrm[o + 2]], n, t)); b.nrm[o] = m[0]; b.nrm[o + 1] = m[1]; b.nrm[o + 2] = m[2];
    }
  }
}

/** The lower jaw: a little scoop that sits against the underside of the muzzle; its inside carries tongue and gums. */
function buildJaw(b: Builder, a: Anatomy, f: Field, lod: 0 | 1): number {
  const H = a.headK, sn = a.look.snout, reach = 0.05 * (sn - 1), c: V3 = vadd(a.head, [0, -0.146 * H, (0.075 + reach) * H]);
  const tuck = a.look.quirks?.includes('paper') ? 0.86 : 1, r: V3 = [0.098 * H * tuck, 0.083 * H * tuck, (0.168 + 0.07 * (sn - 1)) * H * tuck], nu = lod ? 12 : 20, nv = lod ? 4 : 6, skin = [BONE.jaw, 1], n: V3 = [0, 0, 0], near = f.near(c, 0.15 * H);
  const v0 = b.count, i0 = b.idx.length;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { // outside, rim (j = 0) to chin
    const t = (j / nv) * Math.PI * 0.5, u = (i / nu) * Math.PI * 2, cr = Math.cos(t);
    b.vert([c[0] + Math.sin(u) * r[0] * cr, c[1] - Math.sin(t) * r[1], c[2] + Math.cos(u) * r[2] * cr], [0, 0, 0], INK_BY_BONE[BONE.head], [PART.fur, 0, -2, 1], skin);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = v0 + j * nu + i, q = v0 + j * nu + ((i + 1) % nu); b.quad(p, p + nu, q + nu, q); }
  b.smoothNormals(v0, i0);
  for (let v = v0; v < b.count; v++) { // no crease where the closed jaw meets the cheeks
    const o = v * 3, t = sstep(0.0, 0.035, f.eval(b.pos[o], b.pos[o + 1], b.pos[o + 2], near, near.length)); f.normal(b.pos[o], b.pos[o + 1], b.pos[o + 2], 0.03, n, near, near.length);
    const m = vnorm(vmix(n, [b.nrm[o], b.nrm[o + 1], b.nrm[o + 2]], t)); b.nrm[o] = m[0]; b.nrm[o + 1] = m[1]; b.nrm[o + 2] = m[2];
  }
  const v1 = b.count, i1 = b.idx.length, rings = 3; // inside: a shallow dish; returns where the outside's triangles end
  for (let j = 0; j <= rings; j++) for (let i = 0; i < nu; i++) {
    const s = 1 - j / rings, u = (i / nu) * Math.PI * 2;
    b.vert([c[0] + Math.sin(u) * r[0] * s, c[1] - 0.018 * H * (1 - s * s), c[2] + Math.cos(u) * r[2] * s], [0, 1, 0], 0.05, [PART.mouth, Math.sin(u) * s, Math.cos(u) * s, 1], skin);
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < nu; i++) { const p = v1 + j * nu + i, q = v1 + j * nu + ((i + 1) % nu); b.quad(p, q, q + nu, p + nu); }
  b.smoothNormals(v1, i1);
  return i1;
}

/** Two small fangs that come out from under the lip as the mouth opens, and a tongue tip for panting and for forgetting to put it back in. */
function buildTongueAndTeeth(b: Builder, a: Anatomy, f: Field): void {
  const H = a.headK, S = a.look.size, face = f.inRegion(REGION.head), lip = (x: number, y: number) => (f.raycast(vadd(a.head, [x * H, y * H, 0.9 * H]), [0, 0, -1], 0, 4, face) ?? vadd(a.head, [0, 0, 0.28 * H]))[2];
  if (!a.look.quirks?.includes('biped')) for (const side of [1, -1]) { // rooted inside the muzzle, at full width where they pass the painted lip line
    const v0 = b.count, up = 0.075 * H, ahead = 0.030 * H, skin = [BONE.head, 1], rows = [[-0.132, -0.024, 0.0125], [-0.154, -0.003, 0.0135]];
    for (const [y, dz, r] of rows) for (let i = 0; i < 5; i++) { const u = (i / 5) * Math.PI * 2; b.vert([side * 0.047 * H + Math.cos(u) * r * H, (y * H) + a.head[1] + up, lip(0.046, y) + (dz + Math.sin(u) * r * 0.8) * H - ahead], vnorm([Math.cos(u) * 0.4, 0.35, 1]), 0.9, [PART.tooth, 0, 0, 1], skin); }
    b.vert([side * 0.045 * H, a.head[1] - 0.200 * H + up, lip(0.046, -0.154) - 0.010 * H - ahead], [0, 0.2, 1], 0.9, [PART.tooth, 1, 0, 1], skin); // straight down, however far the chin recedes. Both catch the light: too small to be shaded
    for (let i = 0; i < 5; i++) { const n = (i + 1) % 5; b.quad(v0 + i, v0 + n, v0 + 5 + n, v0 + 5 + i); b.tri(v0 + 5 + i, v0 + 5 + n, v0 + 10); }
    for (let v = v0; v < b.count; v++) b.lock.push(v, 0, -up * S, ahead * S, 0);
  }
  const zl = lip(0, -0.150), path: V3[] = [[0, -0.142, 0.10], [0, -0.140, 0.20], [0, -0.146, zl - 0.012 * H], [0, -0.162, zl + 0.014 * H], [0, -0.186, zl + 0.022 * H], [0, -0.203, zl + 0.021 * H]].map((q, i) => [0, a.head[1] + q[1] * H, i < 2 ? a.head[2] + q[2] * H : q[2]]);
  const v0 = b.count, i0 = b.idx.length, nu = 8, wide = [0.026, 0.030, 0.032, 0.033, 0.031, 0.021], last = path.length - 1, skin = [BONE.jaw, 1], back: V3 = [0, 0.012 * H, -0.150 * H];
  path.forEach((c, j) => { const d = vnorm(vsub(path[Math.min(last, j + 1)], path[Math.max(0, j - 1)])), n: V3 = [0, d[2], -d[1]]; for (let i = 0; i < nu; i++) { const u = (i / nu) * Math.PI * 2; b.vert(vadd(vadd(vadd(c, [1, 0, 0], Math.cos(u) * wide[j] * H), n, Math.sin(u) * 0.010 * H), back), [0, 1, 0], 0.75, [PART.tongue, Math.cos(u), j / (last + 1), 1], skin); } });
  const tip = b.vert(vadd(vadd(path[last], [0, -0.009 * H, -0.001 * H]), back), [0, -1, 0], 0.75, [PART.tongue, 0, 1, 1], skin);
  for (let j = 0; j < last; j++) for (let i = 0; i < nu; i++) { const p = v0 + j * nu + i, q = v0 + j * nu + ((i + 1) % nu); b.quad(p, q, q + nu, p + nu); }
  for (let i = 0; i < nu; i++) b.tri(v0 + last * nu + i, v0 + last * nu + ((i + 1) % nu), tip);
  b.smoothNormals(v0, i0); for (let v = v0; v < b.count; v++) b.lock.push(v, 0, -back[1] * S, -back[2] * S, 0);
}

function buildNose(b: Builder, a: Anatomy, f: Field, lod: 0 | 1): void {
  const H = a.headK, nu = lod ? 8 : 14, nr = lod ? 2 : 4, v0 = b.count, i0 = b.idx.length, skin = [BONE.head, 1], face = f.inRegion(REGION.head);
  const cy = -0.060, hw = 0.036, hh = 0.025;
  const at = (x: number, y: number, lift: number): V3 => {
    const p = f.raycast(vadd(a.head, [x * H, (cy + y) * H, 0.9 * H]), [0, 0, -1], 0, 4, face) ?? vadd(a.head, [x * H, (cy + y) * H, 0.3 * H]);
    return vadd(p, [0, 0.25 * lift, lift]);
  };
  b.vert(at(0, 0.003, 0.018 * H), [0, 0, 1], 0.8, [PART.nose, 0, 0, 1], skin);
  for (let j = 1; j <= nr; j++) for (let i = 0; i < nu; i++) {
    const u = (i / nu) * Math.PI * 2, s = j / nr, cu = Math.cos(u), su = Math.sin(u);
    // rounded triangle, wide on top
    const w = hw * (0.72 + 0.34 * su), x = cu * w * s, y = (su > 0 ? su * hh * 0.72 : su * hh * 1.15) * s;
    b.vert(at(x, y, (0.018 * Math.sqrt(Math.max(0, 1 - s * s)) + (j === nr ? -0.006 : 0.002)) * H), [0, 0, 1], 0.8, [PART.nose, cu * s, su * s, 1], skin);
  }
  for (let i = 0; i < nu; i++) b.tri(v0, v0 + 1 + i, v0 + 1 + ((i + 1) % nu));
  for (let j = 1; j < nr; j++) for (let i = 0; i < nu; i++) { const p = v0 + 1 + (j - 1) * nu + i, q = v0 + 1 + (j - 1) * nu + ((i + 1) % nu); b.quad(p, p + nu, q + nu, q); }
  b.smoothNormals(v0, i0);
}

function buildWhiskers(b: Builder, a: Anatomy, f: Field): void {
  const H = a.headK, sn = a.look.snout, skin = [BONE.head, 1], seg = 5, face = f.inRegion(REGION.head), out = a.look.quirks?.includes('paper') ? 0.30 : 0;
  const list: [V3, V3, number, number][] = []; // root, direction, length, droop (head units)
  for (const i of [0, 1, 2]) list.push([[0.114 - i * 0.004, -0.098 - i * 0.017, 0.25], [1, 0.11 - i * 0.17, 0.14 - 0.07 * i + out], 0.31 - Math.abs(i - 1) * 0.03, 0.06]);
  for (const side of [1, -1] as const) for (const [r, d, len, droop] of list) {
    const from: V3 = vadd(a.head, [r[0] * side * H, r[1] * H, (r[2] + 0.6 + 0.1 * sn) * H]);
    const root = f.raycast(from, [0, 0, -1], 0, 4, face) ?? vadd(a.head, [r[0] * side * H, r[1] * H, r[2] * H]);
    const dir = vnorm([d[0] * side, d[1], d[2]]), v0 = b.count;
    const s1 = vnorm(vcross(dir, [0.3, 0.2, 1])), s2 = vcross(dir, s1);
    for (let j = 0; j <= seg; j++) {
      const t = j / seg, c = vadd(vadd(root, dir, (t * len - 0.012) * H), [0, -droop * t * t * H, -0.05 * t * t * H]), rad = mix(0.0030, 0.0008, t) * H;
      for (let k = 0; k < 3; k++) { const an = (k / 3) * Math.PI * 2, nn = vadd([s1[0] * Math.cos(an), s1[1] * Math.cos(an), s1[2] * Math.cos(an)], s2, Math.sin(an)); b.vert(vadd(c, nn, rad), nn, 0.36, [PART.whisker, t, r[1] > 0 ? 1 : 0, 1], skin); }
    }
    for (let j = 0; j < seg; j++) for (let k = 0; k < 3; k++) { const p = v0 + j * 3 + k, q = v0 + j * 3 + ((k + 1) % 3); b.quad(p, q, q + 3, p + 3); }
  }
}

// --------------------------------------------------------------------------------------------------- fur tufts

/** One lock: where it grows, which way it lies, how long and wide it is. `curl` bends the tip, `lift` raises it off the skin, `bend` = follow the tail's joints, `hang` = belongs to the trunk, however much thigh there is below it. */
export interface Tuft { at: V3; dir: V3; len: number; w: number; curl?: V3; lift?: number; bend?: boolean; hang?: boolean; root?: { n: V3; id: number; part: [number, number, number, number]; skin: number[] } }

/** Every lock of a cat, in unscaled units: cheeks and chest for most, a full coat for the long-haired. */
function tuftsFor(a: Anatomy): Tuft[] {
  if (a.look.quirks?.includes('biped')) return bipedTufts(a);
  const L = a.look, H = a.headK, Y = a.trunkY, C = a.width, G = a.girth, fl = L.fluff, list: Tuft[] = [], quirk = (q: string) => L.quirks?.includes(q as never) ?? false;
  const h = (x: number, y: number, z: number): V3 => [a.head[0] + x * H, a.head[1] + y * H, a.head[2] + z * H];
  const flip = (v: V3): V3 => [-v[0], v[1], v[2]];
  const both = (t: Tuft) => { list.push(t, { ...t, at: flip(t.at), dir: flip(t.dir), curl: t.curl && flip(t.curl), root: t.root && { ...t.root, n: flip(t.root.n), skin: t.root.skin.map((v, i) => (i % 2 === 0 && v === BONE.earL ? BONE.earR : v)) } }); };
  const long = clamp01((fl - 0.4) / 0.6), jowl = Math.max(0, C - 1.05);
  if (fl > 0.02) { // cheeks
    const k = 0.62 + 0.55 * fl, x = 0.05 * jowl; // rooted on the near side of the cheek's horizon, so that face and fluff share one outline
    both({ at: h(0.310 + x, -0.050, 0.100), dir: [0.86, -0.08, -0.52], len: 0.165 * H * k, w: 0.070 * H, curl: [-0.30, -0.80, 0], lift: 0 });
    both({ at: h(0.282 + x, -0.112, 0.105), dir: [0.76, -0.44, -0.46], len: 0.170 * H * k, w: 0.070 * H, curl: [-0.35, -0.70, 0], lift: 0 });
    if (fl > 0.2) both({ at: h(0.222 + x, -0.165, 0.110), dir: [0.60, -0.70, -0.30], len: 0.130 * H * k, w: 0.058 * H, curl: [-0.35, -0.45, 0], lift: 0 });
  }
  if (fl > 0.12 && !isUpright(L)) { // chest
    const k = 0.45 + 0.9 * fl, z = 0.58 + 0.05 * fl;
    list.push({ at: [0, Y + 0.045, z + 0.02], dir: [0, -0.95, 0.30], len: 0.17 * k, w: 0.088, lift: 0.04 });
    both({ at: [0.070 * C, Y + 0.075, z], dir: [0.10, -0.97, 0.26], len: 0.145 * k, w: 0.080, lift: 0.04 });
  }
  if (quirk('cowlick')) {
    list.push({ at: h(0.012, 0.285, 0.075), dir: [0.15, 0.80, 0.55], len: 0.125 * H, w: 0.040 * H, curl: [0.10, -0.1, 0.55], lift: 0 });
    list.push({ at: h(-0.035, 0.285, 0.055), dir: [-0.62, 0.78, 0.25], len: 0.095 * H, w: 0.034 * H, curl: [-0.35, -0.1, 0.2], lift: 0 });
    list.push({ at: h(0.050, 0.283, 0.045), dir: [0.75, 0.70, 0.05], len: 0.075 * H, w: 0.030 * H, curl: [0.3, -0.1, 0.0], lift: 0 });
  }
  if (quirk('lynx')) {
    const E = earFrame(a), tip = vadd(vadd(E.base, E.up, E.height * 0.90), E.front, -0.045);
    const root = { n: vmix([0, 0, 0], E.front, -1), id: 0.6, part: [PART.ear, 2, 0.95, 1] as [number, number, number, number], skin: [BONE.earL, 1] };
    both({ at: tip, dir: vadd(E.up, [0.10, 0, 0]), len: 0.13, w: 0.026, curl: [0.25, 0, -0.15], lift: 0, root });
    both({ at: vadd(tip, E.up, -0.03), dir: vadd(E.up, [0.35, 0, -0.1]), len: 0.10, w: 0.022, curl: [0.35, 0, -0.1], lift: 0, root });
  }
  if (long > 0.05) {
    const k = 0.65 + 0.55 * long;
    for (let i = 0; i < 5; i++) { // mane: a ring of locks from the sides of the neck down to the chest, their tips flicked outward
      const u = 0.85 + i * 0.50, su = Math.sin(u), cu = Math.cos(u);
      both({ at: [su * 0.27 * mix(1, C, 0.5), Y + 0.165 + cu * 0.14, 0.40 - cu * 0.05 + (1 - cu) * 0.045], dir: [su * 0.55, -0.70 - 0.10 * (1 - cu), -0.55 + (1 - cu) * 0.34], len: (0.175 + 0.02 * (i & 1)) * k, w: 0.108, curl: [su * 0.55, 0.12, -0.30 * (1 + cu)], lift: 0.12 });
    }
    for (let i = 0; i < 4; i++) both({ at: [0.24 * C, Y - 0.14 * G, 0.19 - i * 0.128], dir: [0.10, -0.86, -0.42], len: (0.128 + 0.02 * (i & 1)) * k, w: 0.090, curl: [0.20, 0.10, -0.55], lift: 0.12, hang: true }); // skirt
    for (let i = 0; i < 2; i++) both({ at: [(0.29 - i * 0.10) * mix(1, C, 0.8), Y - 0.17 - 0.03 * i, -0.50 - i * 0.06], dir: [0.03, -0.90, -0.40], len: 0.16 * k, w: 0.098, curl: [0.04, 0.15, -0.50], lift: 0.08, hang: true }); // breeches: straight down, so that a leg stretched out behind hides them
    both({ at: [a.stanceF + 0.05, Y - 0.20, 0.17], dir: [0.12, -0.75, -0.65], len: 0.095 * k, w: 0.050, curl: [0, 0.1, -0.4] }); // elbows
  }
  if (L.tailFluff > 1.4) { // plume
    const n = 5, R = tailProfile(L), end = a.tailRoot[2] - a.tailLen;
    for (let i = 0; i < n; i++) for (const side of [1, -1]) { // broad locks down both sides, where they show against the background; they lie along the tail like the barbs of a feather
      const t = 0.30 + 0.62 * ((i + (side > 0 ? 0 : 0.5)) / n), an = side * (1.35 + 0.35 * Math.sin(i * 2.4)), r = R(t);
      list.push({ at: [Math.sin(an) * r, a.tailRoot[1] + Math.cos(an) * r, a.tailRoot[2] - a.tailLen * t], dir: [0, 0, -1], len: 0.20 * k2(L), w: 0.092, curl: [-Math.sin(an) * 0.40, -Math.cos(an) * 0.40, 0], bend: true });
    }
    for (let i = 0; i < 4; i++) { const an = i * 1.57 + 0.4; list.push({ at: [Math.sin(an) * 0.07, a.tailRoot[1] + Math.cos(an) * 0.07, end + 0.01], dir: [Math.sin(an) * 0.17, Math.cos(an) * 0.17, -1], len: 0.21 + 0.05 * (i & 1), w: 0.080, curl: [-Math.sin(an) * 0.40, -Math.cos(an) * 0.40, 0], bend: true }); }
    list.push({ at: [0, a.tailRoot[1], end - 0.05], dir: [0.02, 0.10, -1], len: 0.36, w: 0.076, curl: [0, 0.16, 0], bend: true }); // four around a long one: they close to a point like a brush
  }
  return list;
}
const k2 = (L: CatLook) => 0.7 + 0.3 * L.tailFluff;
/** How far along a lock its two ink lines begin. */
const TICK = 0.42;

/**
 * Locks of fur as flattened, curved spikes. Their normals start out equal to the skin's and their outline offset grows toward
 * the tip, so the ink pass draws exactly the open "V" an illustrator would.
 */
function buildTufts(b: Builder, a: Anatomy, f: Field, lod: 0 | 1): void {
  const seg = lod ? 2 : 4, nu = lod ? 4 : 5, n: V3 = [0, 0, 0], acc = new Float64Array(BONE_NAMES.length);
  for (const t of tuftsFor(a)) {
    const near = f.near(t.at, 0.10), many = near.length, root = t.root ? t.at : f.project([...t.at], 3, near); let dir = vnorm(t.dir), nn: V3, base: number, part: [number, number, number, number], skin: number[];
    if (t.root) ({ n: nn, id: base, part, skin } = t.root);
    else {
      f.normal(root[0], root[1], root[2], 0.03, n, near, many); f.weights(root[0], root[1], root[2], 0.035, acc, near, many);
      let id = 0, sum = 0; for (let i = 0; i < acc.length; i++) { id += acc[i] * INK_BY_BONE[i]; sum += acc[i]; }
      nn = [...n]; base = id / sum; part = [PART.fur, legWeight(acc) / sum, 0, acc[BONE.head] / sum];
      if (t.hang) for (let i = BONE.upperFL; i < acc.length; i++) acc[i] *= 0.12; // half thigh, half pelvis would crumple it when the leg goes far
      skin = strongest(acc);
    }
    if (t.bend && t.dir[0] === 0) dir = vnorm(vadd(vadd(dir, nn, -vdot(dir, nn)), nn, 0.26)); // the plume swells and tapers: lie along it, a little off the skin
    const across = vnorm(vcross(dir, Math.abs(vdot(dir, nn)) > 0.95 ? [0, 0, 1] : nn)), up = vnorm(vcross(across, dir)), v0 = b.count, curl = t.curl ?? [0, 0, 0], lift = t.lift ?? 0.1;
    for (let j = 0; j <= seg; j++) {
      const s = j / (seg + 1), w = t.w * 1.06 * (1 - s) ** 1.10 * (1 + 0.55 * s); // broadest at the root, or it looks like a leaf, and drawn out to a fine tip; the root starts well under the skin, wherever that curves away
      const c = vadd(vadd(vadd(root, dir, t.len * (s - 0.18 * (1 - s))), curl, t.len * s * s * 0.5), nn, -(0.95 * t.w + 0.01) * (1 - s) ** 2 + lift * t.len * s);
      if (t.bend) { f.weights(c[0], c[1], c[2], 0.035, acc, near, many); skin = strongest(acc); }
      for (let i = 0; i < nu; i++) {
        const u = (i / nu) * Math.PI * 2, off = vadd([across[0] * Math.cos(u), across[1] * Math.cos(u), across[2] * Math.cos(u)], up, Math.sin(u) * 0.55);
        const apart = 0.36 * Math.max(0, s - TICK); b.lock.push(b.vert(vadd(c, off, w), vnorm(vmix(nn, vnorm(off), 0.55 * s)), base + apart, [part[0], part[1], part[0] === PART.fur ? -s : part[2], part[3]], skin), dir[0] * t.len, dir[1] * t.len, dir[2] * t.len, apart);
      }
    }
    const apart = 0.36 * (1 - TICK), tip = b.vert(vadd(vadd(vadd(root, dir, t.len), curl, t.len * 0.5), nn, lift * t.len), vnorm(vmix(nn, dir, 0.4)), base + apart, [part[0], part[1], part[0] === PART.fur ? -1 : part[2], part[3]], skin); b.lock.push(tip, dir[0] * t.len, dir[1] * t.len, dir[2] * t.len, apart);
    for (let j = 0; j < seg; j++) for (let i = 0; i < nu; i++) { const p = v0 + j * nu + i, q = v0 + j * nu + ((i + 1) % nu); b.quad(p, p + nu, q + nu, q); }
    for (let i = 0; i < nu; i++) b.tri(v0 + seg * nu + i, tip, v0 + seg * nu + ((i + 1) % nu));
  }
}

/** The flat parts of a cardboard cat: a carton for the trunk, creased across so that it can gallop, one for the head, and a strip folded into a concertina for a tail. */
function buildCartons(b: Builder, a: Anatomy, lod: 0 | 1): void {
  const { trunk: T, head: K } = cartons(a), acc = new Float64Array(BONE_NAMES.length);
  const carton = (c: V3, r: V3, id: number, head: number, creases: number, across: number, skin: (z: number) => number[]) => {
    const rows = creases + 1, nx = across, v = (i: number, y: 1 | -1, k: number): number => { const z = c[2] - r[2] + (2 * r[2] * k) / rows; return b.vert([c[0] - r[0] + (2 * r[0] * i) / nx, c[1] + y * r[1], z], [0, 1, 0], id, [PART.fur, 0, 0, head], skin(z)); };
    for (let k = 0; k < rows; k++) {
      for (let i = 0; i < nx; i++) { b.quad(v(i, 1, k), v(i, 1, k + 1), v(i + 1, 1, k + 1), v(i + 1, 1, k)); b.quad(v(i, -1, k), v(i + 1, -1, k), v(i + 1, -1, k + 1), v(i, -1, k + 1)); }
      b.quad(v(0, -1, k), v(0, -1, k + 1), v(0, 1, k + 1), v(0, 1, k)); b.quad(v(nx, -1, k), v(nx, 1, k), v(nx, 1, k + 1), v(nx, -1, k + 1));
    }
    for (let i = 0; i < nx; i++) { b.quad(v(i, -1, 0), v(i, 1, 0), v(i + 1, 1, 0), v(i + 1, -1, 0)); b.quad(v(i, -1, rows), v(i + 1, -1, rows), v(i + 1, 1, rows), v(i, 1, rows)); }
  };
  carton(T.c, T.r, 0, 0, lod ? 4 : 6, 2, spineSkin(a));
  carton(K.c, K.r, INK_BY_BONE[BONE.head], 1, 0, 1, () => [BONE.head, 1]);
  const folds = lod ? 12 : 18, seg = a.tailLen / TAIL_BONES, tb = Array.from({ length: TAIL_BONES }, (_, i) => BONE[`tail${i}` as BoneName]), chain = chainSkin([BONE.hips, ...tb], tb.map((_, i) => a.tailRoot[2] - i * seg), seg * 0.62, -1);
  const at = (i: number, x: 1 | -1, y: 1 | -1): number => {
    const t = i / folds, z = a.tailRoot[2] + 0.06 - (a.tailLen + 0.06) * t, w = 0.105 * mix(1, 0.62, t) * a.look.tailFluff ** 0.5; acc.fill(0); chain(0, 0, z, 1, acc);
    return b.vert([x * w, a.tailRoot[1] + (i & 1 ? 0.046 : -0.046) * mix(1, 0.75, t) + y * 0.008, z], [0, 1, 0], -0.05 - 0.4 * t, [PART.fur, 0, 0, 0], strongest(acc));
  };
  for (let i = 0; i < folds; i++) { // top, underside and the two cut edges
    b.quad(at(i, -1, 1), at(i, 1, 1), at(i + 1, 1, 1), at(i + 1, -1, 1)); b.quad(at(i, -1, -1), at(i + 1, -1, -1), at(i + 1, 1, -1), at(i, 1, -1));
    b.quad(at(i, 1, 1), at(i, 1, -1), at(i + 1, 1, -1), at(i + 1, 1, 1)); b.quad(at(i, -1, 1), at(i + 1, -1, 1), at(i + 1, -1, -1), at(i, -1, -1));
  }
}

/** Papercraft: every quad in the index range becomes a flat facet with its own corners; uv = position inside the facet, aPart.z = 1 (jaw: 2). */
function facet(b: Builder, from: number, to: number, lean = 0): void {
  const old = b.idx.splice(from, to - from);
  for (let q = 0; q < old.length; q += 6) {
    const c = [old[q], old[q + 1], old[q + 2], old[q + 5]], p = c.map((v) => [b.pos[v * 3], b.pos[v * 3 + 1], b.pos[v * 3 + 2]] as V3);
    const n = vnorm(vadd(vnorm(vcross(vsub(p[2], p[0]), vsub(p[3], p[1]))), [0, -lean, 0])), uv = [0, 0, 1, 0, 1, 1, 0, 1];
    const v = c.map((o, k) => {
      const i = b.vert(p[k], n, b.id[o], [b.part[o * 4], b.part[o * 4 + 1], b.part[o * 4 + 2] ? 2 : 1, b.part[o * 4 + 3]], []);
      for (let e = 0; e < 4; e++) { b.si[i * 4 + e] = b.si[o * 4 + e]; b.sw[i * 4 + e] = b.sw[o * 4 + e]; }
      b.uv[i * 2] = uv[k * 2]; b.uv[i * 2 + 1] = uv[k * 2 + 1]; return i;
    });
    b.quad(v[0], v[1], v[2], v[3]);
  }
}
