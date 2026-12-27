// The solid world: triangle soup in bounding volume hierarchies, one for everything static and one per mover.
// Queries: rays, and "deepest contact of a sphere". No allocation after construction.
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { CollisionTris, MotionContext, MoverData, SurfSpec, TrackData } from '../core/types.ts';

export interface Hit {
  t: number; // distance along the ray, or penetration depth for spheres
  p: Vector3;
  n: Vector3; // face normal, turned toward the asker
  dir: Vector3; // spheres: from the contact point toward the centre
  surf: SurfSpec;
  mover: number; // -1 = static
  back: boolean; // rays: the face was hit from behind, from inside something solid
}

const ROAD: SurfSpec = { type: 'road' };
export const makeHit = (): Hit => ({ t: 0, p: new Vector3(), n: new Vector3(0, 1, 0), dir: new Vector3(0, 1, 0), surf: ROAD, mover: -1, back: false });

const LEAF = 4;
const stack = new Int32Array(128);

/** Bounding volume hierarchy over triangles, flattened into typed arrays. */
class Bvh {
  readonly count: number;
  private tri: Float32Array; // 9 per triangle, in tree order
  private nrm: Float32Array; // 3 per triangle
  readonly surf: Uint16Array;
  private box: Float32Array; // 6 per node
  private link: Int32Array; // >= 0: left child (right = left + 1); < 0: leaf, ~first triangle
  private num: Int32Array; // triangles in a leaf
  // results
  hitT = 0; hitTri = -1; flip = false;
  cx = 0; cy = 0; cz = 0;

  constructor(src: CollisionTris) {
    const P = src.position, total = src.surf.length;
    const cen = new Float32Array(total * 3), nr = new Float32Array(total * 3), order = new Int32Array(total);
    let n = 0;
    for (let i = 0; i < total; i++) {
      const o = i * 9;
      const ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z);
      if (!(l > 1e-7)) continue; // degenerate
      nr[i * 3] = x / l; nr[i * 3 + 1] = y / l; nr[i * 3 + 2] = z / l;
      for (let k = 0; k < 3; k++) cen[i * 3 + k] = (P[o + k] + P[o + 3 + k] + P[o + 6 + k]) / 3;
      order[n++] = i;
    }
    this.count = n;
    const box: number[] = [], link: number[] = [], num: number[] = [];
    const bounds = (node: number, s: number, e: number) => {
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = s; i < e; i++) for (let k = 0, o = order[i] * 9; k < 3; k++, o += 3) {
        const x = P[o], y = P[o + 1], z = P[o + 2];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
      }
      const b = node * 6; box[b] = x0; box[b + 1] = y0; box[b + 2] = z0; box[b + 3] = x1; box[b + 4] = y1; box[b + 5] = z1;
    };
    const BINS = 12, cnt = new Int32Array(BINS), lo = new Float32Array(BINS * 3), hi = new Float32Array(BINS * 3), right = new Float32Array(BINS);
    const work: number[] = [0, 0, n]; link.push(0); num.push(0); bounds(0, 0, n);
    while (work.length) {
      const e = work.pop()!, s = work.pop()!, node = work.pop()!;
      let mid = -1;
      if (e - s > LEAF) {
        // binned surface area heuristic on the widest centroid axis
        let c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity];
        for (let i = s; i < e; i++) for (let k = 0; k < 3; k++) { const v = cen[order[i] * 3 + k]; if (v < c0[k]) c0[k] = v; if (v > c1[k]) c1[k] = v; }
        const ax = c1[0] - c0[0] > c1[1] - c0[1] ? (c1[0] - c0[0] > c1[2] - c0[2] ? 0 : 2) : c1[1] - c0[1] > c1[2] - c0[2] ? 1 : 2;
        const w = c1[ax] - c0[ax];
        if (w > 1e-6) {
          cnt.fill(0); lo.fill(Infinity); hi.fill(-Infinity); const k = (BINS * 0.99999) / w;
          for (let i = s; i < e; i++) {
            const t = order[i], b = Math.floor((cen[t * 3 + ax] - c0[ax]) * k); cnt[b]++;
            for (let v = 0, o = t * 9; v < 9; v++) { const x = P[o + v], a = b * 3 + (v % 3); if (x < lo[a]) lo[a] = x; if (x > hi[a]) hi[a] = x; }
          }
          const area = (l: number[], h: number[]) => { const x = Math.max(0, h[0] - l[0]), y = Math.max(0, h[1] - l[1]), z = Math.max(0, h[2] - l[2]); return x * y + y * z + z * x; };
          let l = [Infinity, Infinity, Infinity], h = [-Infinity, -Infinity, -Infinity], c = 0;
          for (let b = BINS - 1; b > 0; b--) { for (let q = 0; q < 3; q++) { l[q] = Math.min(l[q], lo[b * 3 + q]); h[q] = Math.max(h[q], hi[b * 3 + q]); } c += cnt[b]; right[b] = c ? area(l, h) * c : Infinity; }
          l = [Infinity, Infinity, Infinity]; h = [-Infinity, -Infinity, -Infinity]; c = 0; let best = Infinity, split = -1;
          for (let b = 0; b < BINS - 1; b++) { for (let q = 0; q < 3; q++) { l[q] = Math.min(l[q], lo[b * 3 + q]); h[q] = Math.max(h[q], hi[b * 3 + q]); } c += cnt[b]; const cost = (c ? area(l, h) * c : Infinity) + right[b + 1]; if (cost < best) { best = cost; split = b; } }
          if (split >= 0) {
            let i = s, j = e - 1;
            while (i <= j) { if (Math.floor((cen[order[i] * 3 + ax] - c0[ax]) * k) <= split) i++; else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; } }
            if (i > s && i < e) mid = i;
          }
        }
        if (mid < 0 && e - s > 32) mid = (s + e) >> 1;
      }
      if (mid < 0) { link[node] = ~s; num[node] = e - s; continue; }
      const L = link.length; link.push(0, 0); num.push(0, 0); link[node] = L; num[node] = 0;
      bounds(L, s, mid); bounds(L + 1, mid, e);
      work.push(L, s, mid, L + 1, mid, e);
    }
    this.box = Float32Array.from(box); this.link = Int32Array.from(link); this.num = Int32Array.from(num);
    this.tri = new Float32Array(n * 9); this.nrm = new Float32Array(n * 3); this.surf = new Uint16Array(n);
    for (let i = 0; i < n; i++) { const t = order[i]; for (let k = 0; k < 9; k++) this.tri[i * 9 + k] = P[t * 9 + k]; for (let k = 0; k < 3; k++) this.nrm[i * 3 + k] = nr[t * 3 + k]; this.surf[i] = src.surf[t]; }
  }

  normal(i: number, out: Vector3): Vector3 { const o = i * 3; return out.set(this.nrm[o], this.nrm[o + 1], this.nrm[o + 2]); }

  /** Nearest hit closer than `max`; both faces count, except on one-way surfaces, which only stop what comes from their front. */
  ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, surfs: SurfSpec[]): boolean {
    this.hitTri = -1; if (!this.count) return false;
    const { box, link, num, tri, nrm, surf } = this; const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let best = max, sp = 0; stack[sp++] = 0;
    while (sp) {
      const nd = stack[--sp], b = nd * 6;
      let t0 = 0, t1 = best;
      let a = (box[b] - ox) * ix, c = (box[b + 3] - ox) * ix; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c;
      a = (box[b + 1] - oy) * iy; c = (box[b + 4] - oy) * iy; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c;
      a = (box[b + 2] - oz) * iz; c = (box[b + 5] - oz) * iz; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c;
      if (t0 > t1 + 1e-5) continue;
      const l = link[nd]; if (l >= 0) { stack[sp++] = l; stack[sp++] = l + 1; continue; }
      for (let i = ~l, e = i + num[nd]; i < e; i++) {
        const o = i * 9, k = i * 3, den = dx * nrm[k] + dy * nrm[k + 1] + dz * nrm[k + 2]; if (den > -1e-9 && den < 1e-9) continue;
        if (den > 0 && surfs[surf[i]].oneWay) continue;
        const t = ((tri[o] - ox) * nrm[k] + (tri[o + 1] - oy) * nrm[k + 1] + (tri[o + 2] - oz) * nrm[k + 2]) / den; if (t < 0 || t >= best) continue;
        const px = ox + dx * t, py = oy + dy * t, pz = oz + dz * t;
        if (inside(tri, o, nrm, k, px, py, pz)) { best = t; this.hitTri = i; this.flip = den > 0; }
      }
    }
    this.hitT = best; return this.hitTri >= 0;
  }

  /** Deepest contact of a sphere whose contact direction passes the slope filter (min <= dir.up <= max). */
  sphere(x: number, y: number, z: number, r: number, ux: number, uy: number, uz: number, min: number, max: number, surfs: SurfSpec[], skipSlick: boolean): boolean {
    this.hitTri = -1; if (!this.count) return false;
    const { box, link, num, tri, nrm, surf } = this; let best = r * r, sp = 0; stack[sp++] = 0;
    while (sp) {
      const nd = stack[--sp], b = nd * 6;
      const qx = x < box[b] ? box[b] - x : x > box[b + 3] ? x - box[b + 3] : 0, qy = y < box[b + 1] ? box[b + 1] - y : y > box[b + 4] ? y - box[b + 4] : 0, qz = z < box[b + 2] ? box[b + 2] - z : z > box[b + 5] ? z - box[b + 5] : 0;
      if (qx * qx + qy * qy + qz * qz >= best) continue;
      const l = link[nd]; if (l >= 0) { stack[sp++] = l; stack[sp++] = l + 1; continue; }
      for (let i = ~l, e = i + num[nd]; i < e; i++) {
        const k = i * 3; const pd = (x - tri[i * 9]) * nrm[k] + (y - tri[i * 9 + 1]) * nrm[k + 1] + (z - tri[i * 9 + 2]) * nrm[k + 2];
        if (pd * pd >= best) continue;
        const s = surfs[surf[i]]; if (s.oneWay) continue; if (skipSlick && s.type === 'slick') continue;
        closest(tri, i * 9, x, y, z); const dx = x - CP[0], dy = y - CP[1], dz = z - CP[2], d2 = dx * dx + dy * dy + dz * dz; if (!(d2 < best)) continue; // (also true for something that is not a number)
        const d = Math.sqrt(d2); const f = d > 1e-5 ? (dx * ux + dy * uy + dz * uz) / d : nrm[k] * ux + nrm[k + 1] * uy + nrm[k + 2] * uz;
        if (f < min || f > max) continue;
        best = d2; this.hitTri = i; this.flip = pd < 0; this.cx = CP[0]; this.cy = CP[1]; this.cz = CP[2];
      }
    }
    this.hitT = Math.sqrt(best); return this.hitTri >= 0;
  }
}

function inside(T: Float32Array, o: number, N: Float32Array, k: number, x: number, y: number, z: number): boolean {
  // project onto the dominant plane and use edge signs, with a hair of tolerance so seams are watertight
  const nx = Math.abs(N[k]), ny = Math.abs(N[k + 1]), nz = Math.abs(N[k + 2]); let u: number, v: number, pu: number, pv: number;
  if (nx >= ny && nx >= nz) { u = 1; v = 2; pu = y; pv = z; } else if (ny >= nz) { u = 2; v = 0; pu = z; pv = x; } else { u = 0; v = 1; pu = x; pv = y; }
  const ax = T[o + u], ay = T[o + v], bx = T[o + 3 + u], by = T[o + 3 + v], cx = T[o + 6 + u], cy = T[o + 6 + v];
  const e0 = (bx - ax) * (pv - ay) - (by - ay) * (pu - ax), e1 = (cx - bx) * (pv - by) - (cy - by) * (pu - bx), e2 = (ax - cx) * (pv - cy) - (ay - cy) * (pu - cx), eps = 1e-4;
  return (e0 >= -eps && e1 >= -eps && e2 >= -eps) || (e0 <= eps && e1 <= eps && e2 <= eps);
}

const CP = new Float64Array(3);
/** Closest point on a triangle (Ericson). */
function closest(T: Float32Array, o: number, px: number, py: number, pz: number): void {
  const ax = T[o], ay = T[o + 1], az = T[o + 2], bx = T[o + 3], by = T[o + 4], bz = T[o + 5], cx = T[o + 6], cy = T[o + 7], cz = T[o + 8];
  const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az;
  let qx = px - ax, qy = py - ay, qz = pz - az; const d1 = abx * qx + aby * qy + abz * qz, d2 = acx * qx + acy * qy + acz * qz;
  if (d1 <= 0 && d2 <= 0) { CP[0] = ax; CP[1] = ay; CP[2] = az; return; }
  qx = px - bx; qy = py - by; qz = pz - bz; const d3 = abx * qx + aby * qy + abz * qz, d4 = acx * qx + acy * qy + acz * qz;
  if (d3 >= 0 && d4 <= d3) { CP[0] = bx; CP[1] = by; CP[2] = bz; return; }
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); CP[0] = ax + abx * v; CP[1] = ay + aby * v; CP[2] = az + abz * v; return; }
  qx = px - cx; qy = py - cy; qz = pz - cz; const d5 = abx * qx + aby * qy + abz * qz, d6 = acx * qx + acy * qy + acz * qz;
  if (d6 >= 0 && d5 <= d6) { CP[0] = cx; CP[1] = cy; CP[2] = cz; return; }
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); CP[0] = ax + acx * w; CP[1] = ay + acy * w; CP[2] = az + acz * w; return; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); CP[0] = bx + (cx - bx) * w; CP[1] = by + (cy - by) * w; CP[2] = bz + (cz - bz) * w; return; }
  const sum = va + vb + vc; if (!(sum > 1e-20)) { const near = d1 * d1 > d2 * d2 ? 3 : 6; CP[0] = T[o + near]; CP[1] = T[o + near + 1]; CP[2] = T[o + near + 2]; return; } // a sliver without an area: any corner will do
  const den = 1 / sum, v = vb * den, w = vc * den; CP[0] = ax + abx * v + acx * w; CP[1] = ay + aby * v + acy * w; CP[2] = az + abz * v + acz * w;
}

export class Mover {
  readonly data: MoverData; readonly bvh: Bvh | null;
  readonly pos = new Vector3(); readonly quat = new Quaternion();
  readonly prevPos = new Vector3(); readonly prevQuat = new Quaternion();
  readonly inv = new Quaternion();
  moved = false;
  constructor(d: MoverData) { this.data = d; this.bvh = d.collision && d.collision.surf.length ? sorted(d.collision) : null; }
}

/** Sorting the triangles of a track takes a while and never changes: every race on it shares the result. */
const known = new WeakMap<CollisionTris, Bvh>();
/** The tree over some triangles, built once per object. Whoever changes the triangles has to make a new object of them (src/track/mirror.ts). */
function sorted(c: CollisionTris): Bvh { let b = known.get(c); if (!b) known.set(c, (b = new Bvh(c))); return b; }

const _o = new Vector3(), _d = new Vector3(), _u = new Vector3(), _q = new Quaternion(), _fp = new Vector3(), _fq = new Quaternion();

export class World {
  readonly surfaces: SurfSpec[];
  readonly movers: Mover[];
  private fixed: Bvh;
  private dt = 1 / 120;

  constructor(track: Pick<TrackData, 'collision' | 'surfaces' | 'movers'>) {
    this.surfaces = track.surfaces; this.fixed = sorted(track.collision); this.movers = track.movers.map((m) => new Mover(m));
  }

  get triangles(): number { return this.fixed.count; }

  /** Moves everything that moves to race time `t`. Call twice at the start so velocities begin at zero. */
  step(t: number, dt: number, ctx: MotionContext): void {
    this.dt = dt;
    for (const m of this.movers) {
      m.prevPos.copy(m.pos); m.prevQuat.copy(m.quat); m.data.motion(t, m.pos, m.quat, ctx); m.inv.copy(m.quat).invert();
      const d2 = m.prevPos.distanceToSquared(m.pos); m.moved = d2 < 25 /* whatever jumps back to its start takes nobody along */ && (d2 > 1e-12 || Math.abs(m.prevQuat.dot(m.quat)) < 1 - 1e-12);
    }
  }

  ray(o: Vector3, d: Vector3, max: number, out: Hit): boolean {
    let ok = false;
    if (this.fixed.ray(o.x, o.y, o.z, d.x, d.y, d.z, max, this.surfaces)) { ok = true; const f = this.fixed; max = f.hitT; out.t = max; f.normal(f.hitTri, out.n); if (f.flip) out.n.negate(); out.back = f.flip; out.surf = this.surfaces[f.surf[f.hitTri]]; out.mover = -1; }
    for (let i = 0; i < this.movers.length; i++) {
      const m = this.movers[i]; if (!m.bvh) continue;
      _o.copy(o).sub(m.pos); const along = _o.dot(d), r = m.data.radius; if (_o.lengthSq() - along * along > r * r || (along > r) || -along - r > max) continue;
      _o.applyQuaternion(m.inv); _d.copy(d).applyQuaternion(m.inv);
      if (m.bvh.ray(_o.x, _o.y, _o.z, _d.x, _d.y, _d.z, max, this.surfaces)) { ok = true; max = m.bvh.hitT; out.t = max; m.bvh.normal(m.bvh.hitTri, out.n); if (m.bvh.flip) out.n.negate(); out.back = m.bvh.flip; out.n.applyQuaternion(m.quat); out.surf = this.surfaces[m.bvh.surf[m.bvh.hitTri]]; out.mover = i; }
    }
    if (ok) out.p.copy(d).multiplyScalar(out.t).add(o);
    return ok;
  }

  /** Is there anything between a and b? */
  blocked(a: Vector3, b: Vector3, out: Hit): boolean { _u.copy(b).sub(a); const l = _u.length(); return l > 1e-6 && this.ray(a, _u.multiplyScalar(1 / l), l, out); }

  /**
   * Deepest contact of a sphere. `min`/`max` filter by the slope of the contact direction against `up`
   * (1 = floor under the sphere, 0 = wall, -1 = ceiling). `out.t` is the distance from the centre to the surface.
   */
  /**
   * `from` = the same centre one tick ago. Whoever was in front of a face then and is behind it now has come through it: they are pushed back out (`t` is negative), not further in.
   */
  sphere(c: Vector3, r: number, up: Vector3, min: number, max: number, out: Hit, skipSlick = false, from?: Vector3): boolean {
    let ok = false, through = false;
    if (this.fixed.sphere(c.x, c.y, c.z, r, up.x, up.y, up.z, min, max, this.surfaces, skipSlick)) { ok = true; const f = this.fixed; r = f.hitT; out.t = r; f.normal(f.hitTri, out.n); out.p.set(f.cx, f.cy, f.cz); if (f.flip) { through = !!from && -_o.copy(c).sub(out.p).dot(out.n) >= r * 0.9995 && _o.copy(from).sub(out.p).dot(out.n) > 0; if (!through) out.n.negate(); } out.surf = this.surfaces[f.surf[f.hitTri]]; out.mover = -1; }
    for (let i = 0; i < this.movers.length; i++) {
      const m = this.movers[i]; if (!m.bvh) continue;
      _o.copy(c).sub(m.pos); const reach = m.data.radius + r; if (_o.lengthSq() > reach * reach) continue;
      _o.applyQuaternion(m.inv); _u.copy(up).applyQuaternion(m.inv); const b = m.bvh;
      if (b.sphere(_o.x, _o.y, _o.z, r, _u.x, _u.y, _u.z, min, max, this.surfaces, skipSlick)) { ok = true; r = b.hitT; out.t = r; b.normal(b.hitTri, out.n); out.p.set(b.cx, b.cy, b.cz); through = b.flip && !!from && -_o.sub(out.p).dot(out.n) >= r * 0.9995 && _o.copy(from).sub(m.prevPos).applyQuaternion(_q.copy(m.prevQuat).invert()).sub(out.p).dot(out.n) > 0; if (b.flip && !through) out.n.negate(); out.n.applyQuaternion(m.quat); out.p.applyQuaternion(m.quat).add(m.pos); out.surf = this.surfaces[b.surf[b.hitTri]]; out.mover = i; }
    }
    if (ok && through) { out.dir.copy(out.n); out.t = -out.t; } else if (ok) { out.dir.copy(c).sub(out.p); const l = out.dir.length(); if (l > 1e-5) out.dir.multiplyScalar(1 / l); else out.dir.copy(out.n); }
    return ok;
  }

  /** What would be under `p` at time `t`: 1 = something that never moves, 2 = a mover passing by, 0 = nothing. For bots that look before they leap. */
  floorAt(p: Vector3, t: number, ctx: MotionContext, up?: Vector3): 0 | 1 | 2 {
    if (up) { _t.copy(up).negate(); return this.ray(_p.copy(p).addScaledVector(up, 1.5), _t, 5, _h) && _h.surf.type !== 'water' && _h.surf.type !== 'kill' ? (_h.mover < 0 ? 1 : 2) : 0; } // in a pipe or on a round world; what moves there counts where it is now
    if (this.fixed.ray(p.x, p.y + 1.5, p.z, 0, -1, 0, 5, this.surfaces) && !['water', 'kill'].includes(this.surfaces[this.fixed.surf[this.fixed.hitTri]].type)) return 1;
    for (const m of this.movers) {
      if (!m.bvh) continue; m.data.motion(t, _fp, _fq, ctx); _o.set(p.x - _fp.x, p.y + 1.5 - _fp.y, p.z - _fp.z); if (_o.x * _o.x + _o.z * _o.z > m.data.radius * m.data.radius) continue;
      _fq.invert(); _o.applyQuaternion(_fq); _d.set(0, -1, 0).applyQuaternion(_fq); if (m.bvh.ray(_o.x, _o.y, _o.z, _d.x, _d.y, _d.z, 5, this.surfaces)) return 2;
    }
    return 0;
  }

  /** How far a point riding on mover `i` moved during the last step. */
  carry(i: number, p: Vector3, out: Vector3): Vector3 {
    const m = this.movers[i]; if (!m || !m.moved) return out.set(0, 0, 0);
    out.copy(p).sub(m.pos).applyQuaternion(m.inv).applyQuaternion(m.prevQuat).add(m.prevPos).sub(p).negate(); return out.lengthSq() > 25 ? out.set(0, 0, 0) : out; // whatever jumps away takes nobody along
  }
  /** Rotation of mover `i` during the last step. */
  carryTurn(i: number, out: Quaternion): Quaternion { const m = this.movers[i]; return m && m.moved ? out.copy(m.quat).multiply(_q.copy(m.prevQuat).invert()) : out.identity(); }
  velocity(i: number, p: Vector3, out: Vector3): Vector3 { return this.carry(i, p, out).divideScalar(this.dt); }

  moverMatrix(i: number, out: Matrix4): Matrix4 { const m = this.movers[i]; return out.compose(m.pos, m.quat, ONE); }
}
const ONE = new Vector3(1, 1, 1), _p = new Vector3(), _t = new Vector3(), _h = makeHit();
