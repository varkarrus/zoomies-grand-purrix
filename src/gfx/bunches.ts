// A few big meshes are quick to draw, but then a shadow map of one corner of the kitchen would draw the whole house. So big meshes are cut into bunches of
// triangles that lie close together, each in a box, and only the ones a camera can see are sent to the graphics card, all of them with one or two calls.
import * as THREE from 'three';
import type { RigidMatrices } from './materials.ts';

/** Triangles in a bunch. And: up to how many hidden ones are drawn along, because every gap costs something as well. */
const SIZE = 256, GAP = 512;

export interface Bunches {
  /** Middle and half size of every box, six numbers each. */
  box: Float32Array;
  /** Where each bunch begins in the index, and at last where the index ends. */
  first: Uint32Array;
  /** Size of an entry of the index. */
  bytes: number;
  /** How far the wind may carry things out of their boxes. */
  reach: number;
  /** For things that move: whose matrix each bunch follows. Their boxes are those of the thing at rest. */
  row?: Uint16Array; rows?: Float32Array;
}

/** Spreads ten bits so that two others fit in between. */
function spread(x: number): number {
  x = (x | (x << 16)) & 0x30000ff; x = (x | (x << 8)) & 0x300f00f; x = (x | (x << 4)) & 0x30c30c3; return (x | (x << 2)) & 0x9249249;
}

/** For what stands still: sorts the triangles along a curve that visits the whole room corner by corner, and cuts it into equal lengths. */
export function bunchByPlace(geo: THREE.BufferGeometry, reach: number): void {
  const pos = geo.attributes.position.array, index = geo.index!.array as Uint16Array | Uint32Array, n = index.length / 3, was = index.slice();
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) { const a = i % 3, v = pos[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  const size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 1e-6), key = new Float64Array(n);
  for (let t = 0; t < n; t++) {
    const p = was[t * 3] * 3, q = was[t * 3 + 1] * 3, r = was[t * 3 + 2] * 3; let at = 0, big = 0;
    for (let a = 0; a < 3; a++) {
      const u = pos[p + a], v = pos[q + a], w = pos[r + a]; at += spread(Math.floor(((u + v + w) / 3 - lo[a]) / size * 1023)) * (1 << a);
      big = Math.max(big, Math.max(u, v, w) - Math.min(u, v, w));
    }
    key[t] = ((big > 24 ? 0 : 2 ** 30) + at) * n + t; // floors and walls by themselves: one of them would blow up the box of a whole bunch
  }
  key.sort();
  const m = Math.ceil(n / SIZE), first = new Uint32Array(m + 1), order = Uint32Array.from(key, (k) => k % n);
  for (let i = 0; i < m; i++) { first[i] = i * SIZE * 3; order.subarray(i * SIZE, (i + 1) * SIZE).sort(); } // inside a bunch the old order is best, graphics cards remember the last few points
  first[m] = n * 3;
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) index[t * 3 + k] = was[order[t] * 3 + k];
  geo.userData.bunches = { box: boxes(pos, index, first), first, bytes: index.BYTES_PER_ELEMENT, reach } satisfies Bunches;
}

/** For things that move, packed one after the other: each is a bunch. */
export function bunchByThing(geo: THREE.BufferGeometry, matrices: RigidMatrices, reach: number): void {
  const obj = geo.attributes.aObj.array, index = geo.index!.array as Uint16Array | Uint32Array, first = [0], row = [obj[index[0]]];
  for (let i = 3; i < index.length; i += 3) if (obj[index[i]] !== row[row.length - 1]) { first.push(i); row.push(obj[index[i]]); }
  first.push(index.length); const f = Uint32Array.from(first);
  geo.userData.bunches = { box: boxes(geo.attributes.position.array, index, f), first: f, bytes: index.BYTES_PER_ELEMENT, reach, row: Uint16Array.from(row), rows: matrices.rows } satisfies Bunches;
}

function boxes(pos: ArrayLike<number>, index: ArrayLike<number>, first: Uint32Array): Float32Array {
  const m = first.length - 1, out = new Float32Array(m * 6);
  for (let i = 0; i < m; i++) for (let a = 0; a < 3; a++) {
    let lo = Infinity, hi = -Infinity; for (let k = first[i]; k < first[i + 1]; k++) { const v = pos[index[k] * 3 + a]; if (v < lo) lo = v; if (v > hi) hi = v; }
    out[i * 6 + a] = (lo + hi) / 2; out[i * 6 + 3 + a] = (hi - lo) / 2;
  }
  return out;
}

/**
 * The same thing for shadow maps, with far fewer triangles: of all points of a part that share a cell of space only the outermost is left. So tips stay, and because
 * every point lies on the real surface nothing sticks out of it and shades it. The points themselves are shared, only the list of triangles is new.
 */
export function rougher(geo: THREE.BufferGeometry, part: string, cell: (part: number) => number): THREE.BufferGeometry {
  const pos = geo.attributes.position, parts = geo.attributes[part], index = geo.index!.array, middle = new Map<number, THREE.Vector3>(), size = new Map<number, number>();
  const at = new THREE.Vector3(), out = new Float32Array(pos.count), home: string[] = [], best = new Map<string, number>(), list: number[] = [], g = new THREE.BufferGeometry();
  for (let i = 0; i < pos.count; i++) { const k = parts.getX(i); if (!middle.has(k)) middle.set(k, new THREE.Vector3()); middle.get(k)!.add(at.fromBufferAttribute(pos, i)); size.set(k, (size.get(k) ?? 0) + 1); }
  for (const [k, m] of middle) m.divideScalar(size.get(k)!);
  for (let i = 0; i < pos.count; i++) {
    const k = parts.getX(i), c = cell(k); out[i] = at.fromBufferAttribute(pos, i).distanceTo(middle.get(k)!);
    home[i] = c ? `${k} ${Math.round(at.x / c)} ${Math.round(at.y / c)} ${Math.round(at.z / c)}` : `${i}`;
    const b = best.get(home[i]); if (b === undefined || out[i] > out[b]) best.set(home[i], i);
  }
  for (let i = 0; i < index.length; i += 3) { const a = best.get(home[index[i]])!, b = best.get(home[index[i + 1]])!, c = best.get(home[index[i + 2]])!; if (a !== b && b !== c && c !== a) list.push(a, b, c); }
  for (const name in geo.attributes) g.setAttribute(name, geo.attributes[name]);
  g.setIndex(list); return g;
}

/** Which of the things that share a table of matrices have moved between two looks at it. */
export class Stir {
  /** 1 for each that has. */
  readonly awake: Uint8Array; private rows: Float32Array; private was: Float32Array;
  constructor(rows: Float32Array) { this.rows = rows; this.was = new Float32Array(rows.length).fill(NaN); this.awake = new Uint8Array(rows.length / 12); }
  /** What has come less far than anybody can see in a shadow (thousandths of a turn, hundredths of a unit) counts as asleep, and is measured from where it was the last time it did not. */
  look(): void {
    const { rows: M, was, awake } = this;
    for (let r = 0, o = 0; r < awake.length; r++, o += 12) {
      let k = 0; while (k < 12 && Math.abs(M[o + k] - was[o + k]) <= ((k & 3) === 3 ? 0.03 : 0.002)) k++; // (never true for the NaN of the first time)
      if ((awake[r] = k < 12 ? 1 : 0)) for (k = 0; k < 12; k++) was[o + k] = M[o + k];
    }
  }
}

const _m = new THREE.Matrix4();

/** Finds what a camera can see of such a mesh. */
export class Sight {
  /** After `look`: the stretches of the index to draw, where they start (in bytes) and how many entries they have. */
  start = new Int32Array(256); count = new Int32Array(256);
  /** Everything counts as seen. */
  all = false;
  /** Of things that move: only those awake (1), or only the others (0). */
  only: 0 | 1 | null = null; stirs = new WeakMap<Float32Array, Stir>();
  /** What lies wholly in the middle of the picture of this other camera is left out: so much of its half width. */
  except: THREE.Camera | null = null; part = 1;
  private planes = new Float64Array(20); private hole = new Float64Array(16); private camera: THREE.Camera | null = null;

  /** Another picture begins, so the camera may have moved. */
  blink(): void { this.camera = null; }

  /** Returns how many stretches there are. */
  look(what: Bunches, camera: THREE.Camera): number {
    const p = this.planes, { box, first, bytes, reach, row } = what, M = what.rows!;
    if (camera !== this.camera) { // left, right, bottom, top, near
      this.camera = camera; const e = _m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
      for (let k = 0; k < 5; k++) for (let a = 0; a < 4; a++) p[k * 4 + a] = e[a * 4 + 3] + (k & 1 ? -1 : 1) * e[a * 4 + (k >> 1)];
      if (this.except) { _m.multiplyMatrices(this.except.projectionMatrix, this.except.matrixWorldInverse); for (let k = 0; k < 4; k++) for (let a = 0; a < 4; a++) this.hole[k * 4 + a] = this.part * e[a * 4 + 3] + (k & 1 ? -1 : 1) * e[a * 4 + (k >> 1)]; }
    }
    const { only, except, hole } = this, awake = row && only !== null ? this.stirs.get(M)?.awake : undefined; let n = 0, end = 0, torn = false;
    for (let i = 0, o = 0; i < first.length - 1; i++, o += 6) {
      if (awake && awake[row![i]] !== only) { torn = true; continue; }
      let x = box[o], y = box[o + 1], z = box[o + 2], w = box[o + 3], h = box[o + 4], d = box[o + 5];
      if (row) {
        const r = row[i] * 12, X = x, Y = y, Z = z, W = w, H = h, D = d;
        x = M[r] * X + M[r + 1] * Y + M[r + 2] * Z + M[r + 3]; w = Math.abs(M[r]) * W + Math.abs(M[r + 1]) * H + Math.abs(M[r + 2]) * D;
        y = M[r + 4] * X + M[r + 5] * Y + M[r + 6] * Z + M[r + 7]; h = Math.abs(M[r + 4]) * W + Math.abs(M[r + 5]) * H + Math.abs(M[r + 6]) * D;
        z = M[r + 8] * X + M[r + 9] * Y + M[r + 10] * Z + M[r + 11]; d = Math.abs(M[r + 8]) * W + Math.abs(M[r + 9]) * H + Math.abs(M[r + 10]) * D;
      }
      let k = this.all ? 20 : 0;
      while (k < 20 && p[k] * x + p[k + 1] * y + p[k + 2] * z + p[k + 3] + Math.abs(p[k]) * (w + reach) + Math.abs(p[k + 1]) * (h + reach) + Math.abs(p[k + 2]) * (d + reach) >= 0) k += 4;
      if (k < 20) continue;
      if (row && except) { for (k = 0; k < 16 && hole[k] * x + hole[k + 1] * y + hole[k + 2] * z + hole[k + 3] - Math.abs(hole[k]) * w - Math.abs(hole[k + 1]) * h - Math.abs(hole[k + 2]) * d >= 0;) k += 4; if (k === 16) continue; }
      if (!n || torn || first[i] - end > GAP * 3) { torn = false; if (n === this.start.length) this.grow(); this.start[n++] = first[i] * bytes; }
      end = first[i + 1]; this.count[n - 1] = end - this.start[n - 1] / bytes;
    }
    return n;
  }
  private grow(): void { const { start, count } = this; this.start = new Int32Array(start.length * 2); this.start.set(start); this.count = new Int32Array(count.length * 2); this.count.set(count); }
}
