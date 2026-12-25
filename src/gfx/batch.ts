// Packs GeoData into small GPU buffers and decides what is worth merging. A vertex is 28 bytes: position 12, normal 4, uv 8,
// colour + outline id 4. Flat colours and painted tiles carry their material along (4 bytes, for tiles 8 more) and so share draw calls.
import * as THREE from 'three';
import type { GeoData, MatSpec } from '../core/types.ts';
import { classify, inkOf, PACK_ONE, scaleOf, windOf, type MatClass } from './materials.ts';
import type { TilePlace } from './tiles.ts';

/** A bit of geometry with a material, optionally moved, tinted, or tied to a row of a RigidMatrices texture. */
export interface Piece {
  geo: GeoData;
  spec: MatSpec;
  cls: MatClass;
  /** Its texture is a layer of a stack. All pieces of a geometry have to agree on the stack. */
  tile?: TilePlace;
  matrix?: THREE.Matrix4;
  tint?: [number, number, number];
  idShift?: number;
  obj?: number;
  /** Per vertex: signed height above the root, root x, root z. Filled in by findRoots for static things in the wind. */
  roots?: Float32Array;
}

export const makePiece = (geo: GeoData, spec: MatSpec, o: Partial<Piece> = {}): Piece => ({ geo, spec, cls: classify(spec), ...o });
export const trisOf = (g: GeoData): number => g.index.length / 3;
const vertsOf = (g: GeoData): number => g.position.length / 3;

const _n = new THREE.Matrix3(), _c = new THREE.Color(), _v = new THREE.Vector3();
const unit8 = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255));

// ------------------------------------------------------------------------------------------------------- filling buffers
// All of these write one piece, starting at vertex `at`.

function writePositions(p: Piece, out: Float32Array, at: number): void {
  const P = p.geo.position, e = p.matrix?.elements;
  if (!e) { out.set(P, at * 3); return; }
  for (let a = 0, o = at * 3; a < P.length; a += 3, o += 3) {
    const x = P[a], y = P[a + 1], z = P[a + 2];
    out[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
    out[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    out[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
  }
}

function writeNormals(p: Piece, out: Int8Array, at: number): void {
  const N = p.geo.normal, q = p.matrix ? _n.getNormalMatrix(p.matrix).elements : null;
  for (let a = 0, o = at * 4; a < N.length; a += 3, o += 4) {
    let x = N[a], y = N[a + 1], z = N[a + 2], l = 127;
    if (q) {
      const X = q[0] * x + q[3] * y + q[6] * z, Y = q[1] * x + q[4] * y + q[7] * z, Z = q[2] * x + q[5] * y + q[8] * z;
      l = 127 / (Math.hypot(X, Y, Z) || 1);
      x = X; y = Y; z = Z;
    }
    out[o] = Math.round(x * l);
    out[o + 1] = Math.round(y * l);
    out[o + 2] = Math.round(z * l);
  }
}

const encode = (linear: number): number => Math.min(255, Math.round(PACK_ONE * Math.sqrt(linear > 0 ? linear : 0)));

const idByte = (id: number): number => Math.round((id - Math.floor(id === 1 ? 0 : id)) * 255);

/** Vertex colour times the tint of the piece, and for flat pieces the paint itself; the outline id goes into the fourth byte. */
function writeColors(p: Piece, out: Uint8Array, at: number): void {
  const C = p.geo.color, I = p.geo.id, shift = p.idShift ?? 0;
  let r = 1, g = 1, b = 1;
  if (p.cls.flat) { _c.set(p.spec.color); r = _c.r; g = _c.g; b = _c.b; }
  if (p.tint) { r *= p.tint[0]; g *= p.tint[1]; b *= p.tint[2]; }
  for (let i = 0, a = 0, o = at * 4; i < I.length; i++, a += 3, o += 4) {
    out[o] = encode(C[a] * r);
    out[o + 1] = encode(C[a + 1] * g);
    out[o + 2] = encode(C[a + 2] * b);
    out[o + 3] = idByte(I[i] + shift);
  }
}

function writeIndex(p: Piece, out: Uint16Array | Uint32Array, from: number, base: number): void {
  const I = p.geo.index, mirrored = !!p.matrix && p.matrix.determinant() < 0; // turns triangles inside out: flip them back
  for (let i = 0; i < I.length; i += 3) {
    out[from + i] = I[i] + base;
    out[from + i + 1] = I[mirrored ? i + 2 : i + 1] + base;
    out[from + i + 2] = I[mirrored ? i + 1 : i + 2] + base;
  }
}

const indexFor = (vertices: number, size: number): Uint16Array | Uint32Array => (vertices > 65535 ? new Uint32Array(size) : new Uint16Array(size));

/** Merges pieces of one class into a single geometry. */
export function packGeometry(pieces: Piece[]): THREE.BufferGeometry {
  let nv = 0, ni = 0;
  for (const p of pieces) { nv += vertsOf(p.geo); ni += p.geo.index.length; }
  const { flat, sway } = pieces[0].cls, tiled = !!pieces[0].tile, rigid = pieces[0].obj !== undefined, rooted = sway > 0 && !!pieces[0].roots;
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), uv = new Float32Array(nv * 2), col = new Uint8Array(nv * 4), index = indexFor(nv, ni);
  const mat = flat || tiled ? new Uint8Array(nv * 4) : null, tile = tiled ? new Float32Array(nv * 2) : null;
  const obj = rigid ? new Float32Array(nv) : null, roots = rooted ? new Float32Array(nv * 3) : null, wind = sway > 0 ? new Float32Array(nv) : null;
  let v = 0, k = 0;
  for (const p of pieces) {
    const n = vertsOf(p.geo);
    writePositions(p, pos, v);
    writeNormals(p, nor, v);
    writeColors(p, col, v);
    writeIndex(p, index, k, v);
    uv.set(p.geo.uv, v * 2);
    if (mat) {
      // glow takes two bytes, because one is too coarse for the faint ones: 0.1 would become 0.094
      const shine = unit8(p.spec.spec ?? 0), ink = unit8(inkOf(p.spec)), glow = Math.min((p.spec.emissive ?? 0) / 8, 1) * 255, rest = unit8(glow % 1);
      for (let o = v * 4; o < (v + n) * 4; o += 4) { mat[o] = shine; mat[o + 1] = ink; mat[o + 2] = Math.floor(glow); mat[o + 3] = rest; }
    }
    if (tile) {
      const scale = scaleOf(p.spec), { layer } = p.tile!;
      for (let o = v * 2; o < (v + n) * 2; o += 2) { tile[o] = scale; tile[o + 1] = layer; }
    }
    if (obj) obj.fill(p.obj!, v, v + n);
    if (roots && p.roots) roots.set(p.roots, v * 3);
    wind?.fill(windOf(p.cls), v, v + n);
    v += n;
    k += p.geo.index.length;
  }
  const geo = new THREE.BufferGeometry(), packed = new THREE.InterleavedBuffer(col, 4);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aColor', new THREE.InterleavedBufferAttribute(packed, 3, 0, true));
  geo.setAttribute('aId', new THREE.InterleavedBufferAttribute(packed, 1, 3, true));
  if (mat) geo.setAttribute('aMat', new THREE.BufferAttribute(mat, 4, true));
  if (tile) geo.setAttribute('aTile', new THREE.BufferAttribute(tile, 2));
  if (obj) geo.setAttribute('aObj', new THREE.BufferAttribute(obj, 1));
  if (roots) geo.setAttribute('aSway', new THREE.BufferAttribute(roots, 3));
  if (wind) geo.setAttribute('aWind', new THREE.BufferAttribute(wind, 1));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.boundingSphere = sphereOf(pos);
  return geo;
}

/** What the ink lines want to know, for any mix of paints: position, normal, outline id, how much ink, and whether it is a leaf. */
export function packInk(pieces: Piece[]): THREE.BufferGeometry {
  let nv = 0, ni = 0;
  for (const p of pieces) { nv += vertsOf(p.geo); ni += p.geo.index.length; }
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), ink = new Uint8Array(nv * 4), index = indexFor(nv, ni);
  const obj = pieces[0].obj !== undefined ? new Float32Array(nv) : null, roots = pieces.some((p) => p.roots) ? new Float32Array(nv * 3) : null, wind = pieces.some((p) => p.cls.sway) ? new Float32Array(nv) : null;
  let v = 0, k = 0;
  for (const p of pieces) {
    const I = p.geo.id, n = I.length, shift = p.idShift ?? 0, strength = unit8(inkOf(p.spec)), leaf = p.cls.leafy ? 255 : 0;
    writePositions(p, pos, v);
    writeNormals(p, nor, v);
    writeIndex(p, index, k, v);
    for (let i = 0, o = v * 4; i < n; i++, o += 4) { ink[o] = idByte(I[i] + shift); ink[o + 1] = strength; ink[o + 2] = leaf; }
    obj?.fill(p.obj!, v, v + n);
    if (roots && p.roots) roots.set(p.roots, v * 3);
    wind?.fill(windOf(p.cls), v, v + n);
    v += n;
    k += p.geo.index.length;
  }
  const geo = new THREE.BufferGeometry(), packed = new THREE.InterleavedBuffer(ink, 4);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  geo.setAttribute('aId', new THREE.InterleavedBufferAttribute(packed, 1, 0, true));
  geo.setAttribute('aInk', new THREE.InterleavedBufferAttribute(packed, 2, 1, true));
  if (obj) geo.setAttribute('aObj', new THREE.BufferAttribute(obj, 1));
  if (roots) geo.setAttribute('aSway', new THREE.BufferAttribute(roots, 3));
  if (wind) geo.setAttribute('aWind', new THREE.BufferAttribute(wind, 1));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.boundingSphere = sphereOf(pos);
  return geo;
}

/** Positions only, duplicates welded, any mix of materials: what the shadow maps see. */
export function packShadow(pieces: Piece[]): THREE.BufferGeometry {
  let nv = 0, ni = 0;
  for (const p of pieces) { nv += vertsOf(p.geo); ni += p.geo.index.length; }
  const all = new Float32Array(nv * 3), order = new Uint32Array(ni);
  const allObj = pieces[0].obj !== undefined ? new Float32Array(nv) : null, allRoots = pieces.some((p) => p.roots) ? new Float32Array(nv * 3) : null;
  const allWind = pieces.some((p) => p.cls.sway) ? new Float32Array(nv) : null;
  let v = 0, k = 0;
  for (const p of pieces) {
    const n = vertsOf(p.geo), I = p.geo.index;
    writePositions(p, all, v);
    if (allObj) allObj.fill(p.obj!, v, v + n);
    if (allRoots && p.roots) allRoots.set(p.roots, v * 3);
    allWind?.fill(windOf(p.cls), v, v + n);
    for (let i = 0; i < I.length; i++) order[k++] = I[i] + v; // the shadow material shows both sides, so winding does not matter
    v += n;
  }

  const { to, unique } = weld(all, allObj ?? allWind), pos = new Float32Array(unique * 3), index = indexFor(unique, ni);
  const obj = allObj ? new Float32Array(unique) : null, roots = allRoots ? new Float32Array(unique * 3) : null, wind = allWind ? new Float32Array(unique) : null;
  for (let i = 0; i < nv; i++) {
    const j = to[i];
    if (obj) obj[j] = allObj![i];
    if (wind) wind[j] = allWind![i];
    for (let a = 0; a < 3; a++) {
      pos[j * 3 + a] = all[i * 3 + a];
      if (roots) roots[j * 3 + a] = allRoots![i * 3 + a];
    }
  }
  for (let i = 0; i < ni; i++) index[i] = to[order[i]];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (obj) geo.setAttribute('aObj', new THREE.BufferAttribute(obj, 1));
  if (roots) geo.setAttribute('aSway', new THREE.BufferAttribute(roots, 3));
  if (wind) geo.setAttribute('aWind', new THREE.BufferAttribute(wind, 1));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.boundingSphere = sphereOf(pos);
  return geo;
}

// ------------------------------------------------------------------------------------------------- looking at geometry

/** Finds points that share a place (to a millimetre) and gives them one number. `part` keeps separate objects separate. */
function weld(pos: Float32Array, part: Float32Array | null = null, eps = 1e-3): { to: Uint32Array; unique: number } {
  const n = pos.length / 3, to = new Uint32Array(n), q = new Int32Array(n * 3), k = 1 / eps;
  let size = 16, unique = 0;
  while (size < n * 2) size *= 2;
  const table = new Int32Array(size).fill(-1), mask = size - 1; // open addressing: a slot holds the first point of its kind
  for (let i = 0, o = 0; i < n; i++, o += 3) {
    const a = (q[o] = Math.round(pos[o] * k)), b = (q[o + 1] = Math.round(pos[o + 1] * k)), c = (q[o + 2] = Math.round(pos[o + 2] * k));
    let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 13;
    for (let s = h & mask; ; s = (s + 1) & mask) {
      const j = table[s];
      if (j < 0) { table[s] = i; to[i] = unique++; break; }
      const p = j * 3;
      if (q[p] === a && q[p + 1] === b && q[p + 2] === c && (!part || part[i] === part[j])) { to[i] = to[j]; break; }
    }
  }
  return { to, unique };
}

/** Around the middle of the bounding box: not the smallest sphere, but close. */
function sphereOf(pos: ArrayLike<number>): THREE.Sphere {
  const box = new THREE.Box3(), s = new THREE.Sphere(new THREE.Vector3(), 0);
  for (let i = 0; i < pos.length; i += 3) box.expandByPoint(_v.fromArray(pos, i));
  if (box.isEmpty()) return s;
  box.getCenter(s.center);
  let r2 = 0;
  for (let i = 0; i < pos.length; i += 3) r2 = Math.max(r2, s.center.distanceToSquared(_v.fromArray(pos, i)));
  s.radius = Math.sqrt(r2);
  return s;
}

/**
 * Merged world geometry has forgotten where each plant grows and each sheet hangs. Connected triangles belong together: plants are
 * rooted at the bottom of their component, cloth at the top.
 */
export function findRoots(pieces: Piece[]): void {
  let nv = 0, v = 0;
  for (const p of pieces) nv += vertsOf(p.geo);
  const pos = new Float32Array(nv * 3);
  for (const p of pieces) { writePositions(p, pos, v); v += vertsOf(p.geo); }

  const { to, unique } = weld(pos, null, 1e-2), parent = Uint32Array.from({ length: unique }, (_, i) => i);
  const find = (a: number): number => {
    while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; }
    return a;
  };
  const join = (a: number, b: number) => { const x = find(to[a]), y = find(to[b]); if (x !== y) parent[y] = x; };
  v = 0;
  for (const p of pieces) {
    const I = p.geo.index;
    for (let i = 0; i < I.length; i += 3) { join(I[i] + v, I[i + 1] + v); join(I[i] + v, I[i + 2] + v); }
    v += vertsOf(p.geo);
  }

  const lo = new Float32Array(unique).fill(Infinity), hi = new Float32Array(unique).fill(-Infinity);
  const sumX = new Float64Array(unique), sumZ = new Float64Array(unique), num = new Uint32Array(unique);
  for (let i = 0; i < nv; i++) {
    const r = find(to[i]), y = pos[i * 3 + 1];
    lo[r] = Math.min(lo[r], y);
    hi[r] = Math.max(hi[r], y);
    sumX[r] += pos[i * 3];
    sumZ[r] += pos[i * 3 + 2];
    num[r]++;
  }
  v = 0;
  for (const p of pieces) {
    const n = vertsOf(p.geo), out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = find(to[v + i]), y = pos[(v + i) * 3 + 1];
      out[i * 3] = y - (p.cls.cloth ? hi[r] : lo[r]);
      out[i * 3 + 1] = sumX[r] / num[r];
      out[i * 3 + 2] = sumZ[r] / num[r];
    }
    p.roots = out;
    v += n;
  }
}

// ------------------------------------------------------------------------------------------------------------- grouping

export interface Spot { x: number; y: number; z: number; tris: number }

/** Roughly where a piece is: the average of a sample of its points. */
export function spotOf(p: Piece): Spot {
  const P = p.geo.position, step = Math.max(1, Math.floor((P.length / 3 || 1) / 64)) * 3;
  let x = 0, y = 0, z = 0, n = 0;
  for (let i = 0; i < P.length; i += step) { x += P[i]; y += P[i + 1]; z += P[i + 2]; n++; }
  _v.set(x / n, y / n, z / n);
  if (p.matrix) _v.applyMatrix4(p.matrix);
  return { x: _v.x, y: _v.y, z: _v.z, tris: trisOf(p.geo) };
}

const AXES = ['x', 'y', 'z'] as const;

/**
 * Splits a crowd of things into groups worth one draw call each: halved along the longest side until a group is light enough, or
 * compact enough that culling it separately would not pay.
 */
export function groupByPlace<T>(items: T[], spot: (t: T) => Spot, maxTris: number, minSize: number): T[][] {
  const out: T[][] = [], work = [items.map((item) => ({ item, spot: spot(item) }))];
  while (work.length) {
    const list = work.pop()!, box = new THREE.Box3();
    if (!list.length) continue;
    let tris = 0;
    for (const { spot: s } of list) { tris += s.tris; box.expandByPoint(_v.set(s.x, s.y, s.z)); }
    const size = box.getSize(new THREE.Vector3()), longest = Math.max(size.x, size.y, size.z);
    if (list.length < 2 || tris <= maxTris || longest < minSize) { out.push(list.map((l) => l.item)); continue; }
    const axis = AXES.find((a) => size[a] === longest)!;
    list.sort((a, b) => a.spot[axis] - b.spot[axis]);
    let cut = 0;
    for (let half = 0; cut < list.length - 1 && half < tris / 2; cut++) half += list[cut].spot.tris;
    work.push(list.slice(0, Math.max(1, cut)), list.slice(Math.max(1, cut)));
  }
  return out;
}
