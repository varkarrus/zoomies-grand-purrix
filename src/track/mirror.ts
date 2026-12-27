// Mirror mode: the whole track reflected in the plane x = 0. Lettering stays readable, arrows swap sides.
//
// Reflecting is S = diag(-1, 1, 1). Points and directions get S·v, triangles are wound the other way round, a rotation R becomes S·R·S
// (the quaternion x, -y, -z, w), and so a placed thing S·M·p = (S·M·S)·(S·p): reflect its shape, conjugate its matrix.
import type { Quaternion, Vector3 } from 'three';
import { RF } from '../core/types.ts';
import type { CollisionTris, DeepPartial, GeoData, MeshPart, SignData, StyleSpec, TrackData, V3 } from '../core/types.ts';

const flip = (v: V3): V3 => [-v[0], v[1], v[2]];
type Quat = [number, number, number, number];
const flipQ = (q: Quat): Quat => [q[0], -q[1], -q[2], q[3]];
const flipV = (v: Vector3): void => { v.x = -v.x; };

function flipGeo(g: GeoData): void {
  for (let i = 0; i < g.position.length; i += 3) { g.position[i] = -g.position[i]; g.normal[i] = -g.normal[i]; }
  for (let i = 0; i < g.index.length; i += 3) { const a = g.index[i + 1]; g.index[i + 1] = g.index[i + 2]; g.index[i + 2] = a; }
}

/** Returns a new object: World remembers the trees it has built by the object, and `build()` has already had one built for the track as it was. */
function flipTris(c: CollisionTris): CollisionTris {
  const P = c.position;
  for (let i = 0; i < P.length; i += 9) {
    P[i] = -P[i]; const x = P[i + 3], y = P[i + 4], z = P[i + 5];
    P[i + 3] = -P[i + 6]; P[i + 4] = P[i + 7]; P[i + 5] = P[i + 8]; P[i + 6] = -x; P[i + 7] = y; P[i + 8] = z;
  }
  return { ...c };
}

const SWAP: Partial<Record<NonNullable<SignData['icon']>, SignData['icon']>> = { arrow: 'arrowL', arrowR: 'arrowL', arrowL: 'arrowR' };
function flipSign(s: SignData): SignData {
  const out: SignData = { ...s, pos: flip(s.pos), quat: flipQ(s.quat) };
  if (s.icon && SWAP[s.icon]) out.icon = SWAP[s.icon];
  // Chevrons only exist pointing right. Upside down they point left.
  if (s.icon === 'chevrons' && !s.text) { const [x, y, z, w] = out.quat; out.quat = [y, -x, w, -z]; }
  return out;
}

/** Turns a freshly built track into its mirror image (in place, and returned). */
export function mirrorTrack(t: TrackData): TrackData {
  const seen = new Set<GeoData>(); // props share geometry
  const parts = (list: MeshPart[]): void => { for (const p of list) if (!seen.has(p.geo)) { seen.add(p.geo); flipGeo(p.geo); } };
  parts(t.parts);
  for (const i of t.instanced) {
    parts(i.parts);
    // S·M·S: the first row and the first column change sign, the corner they share keeps it
    for (let o = 0, M = i.matrices; o < M.length; o += 16) { M[o + 1] *= -1; M[o + 2] *= -1; M[o + 4] *= -1; M[o + 8] *= -1; M[o + 12] *= -1; }
  }
  t.collision = flipTris(t.collision);
  // paint that knows where it is goes on thinking in the unmirrored world
  for (const [n, m] of Object.entries(t.materials)) if (m.glsl) t.materials[n] = { ...m, glsl: `wpos.x = -wpos.x; n.x = -n.x; ${m.glsl.replace(/\bcameraPosition\b/g, '(cameraPosition*vec3(-1.,1.,1.))')}` };
  const tris = new Map<CollisionTris, CollisionTris>();
  for (const m of t.movers) {
    parts(m.parts);
    if (m.collision) { const was = m.collision; if (!tris.has(was)) tris.set(was, flipTris(was)); m.collision = tris.get(was)!; }
    if (m.hazard?.offset) m.hazard = { ...m.hazard, offset: flip(m.hazard.offset) };
    const move = m.motion;
    m.motion = (time, pos, quat, ctx) => { move(time, pos, quat, ctx); pos.x = -pos.x; quat.set(quat.x, -quat.y, -quat.z, quat.w); };
  }
  t.surfaces = t.surfaces.map((s) => (s.push ? { ...s, push: flip(s.push) } : s));
  for (const r of t.rails) { r.points.forEach(flipV); r.tangents.forEach(flipV); }
  // The road is copied and not turned round in place: whoever follows it (a lord, a dog) goes on reading it as it was laid, and is reflected with all the other movers.
  t.routes = t.routes.map((r) => ({ ...r, samples: r.samples.map((q) => ({ ...q, pos: q.pos.clone(), tan: q.tan.clone(), up: q.up.clone() })) }));
  for (const r of t.routes) for (const s of r.samples) {
    flipV(s.pos); flipV(s.tan); flipV(s.up); s.curv = -s.curv;
    const l = s.flags & RF.WALL_L, w = s.flags & RF.WALL_R;
    s.flags = (s.flags & ~(RF.WALL_L | RF.WALL_R)) | (l ? RF.WALL_R : 0) | (w ? RF.WALL_L : 0);
  }
  for (const b of t.itemBoxes) b.pos = flip(b.pos);
  for (const k of t.kibbles) k.pos = flip(k.pos);
  for (const k of t.knockables) { k.pos = flip(k.pos); k.yaw = -k.yaw; }
  for (const s of t.spectators) { s.pos = flip(s.pos); s.yaw = -s.yaw; }
  for (const g of t.grid) { g.pos = flip(g.pos); g.yaw = -g.yaw; }
  for (const l of t.lights) l.pos = flip(l.pos);
  t.signs = t.signs.map(flipSign);
  if (t.stars) for (const s of t.stars) {
    s.pos = flip(s.pos); s.quat = flipQ(s.quat); const move = s.motion; if (!move) continue;
    const turn = (p: Vector3, q: Quaternion): void => { p.x = -p.x; q.set(q.x, -q.y, -q.z, q.w); };
    s.motion = (time, pos, quat, ctx) => { turn(pos, quat); move(time, pos, quat, ctx); turn(pos, quat); }; // it starts from where it stands
  }
  if (t.boards) for (const b of t.boards) { b.pos = flip(b.pos); b.quat = flipQ(b.quat); }
  if (t.floods) for (const f of t.floods) f.path.forEach(flipV);
  if (t.mirrors) for (const m of t.mirrors) { m.at = flip(m.at); m.quat = flipQ(m.quat); }
  for (const m of t.movers) if (m.carry) m.carry = { ...m.carry, seat: flip(m.carry.seat), offset: m.carry.offset && flip(m.carry.offset) };
  for (const z of t.zones) { if (z.at) z.at = flip(z.at); if (z.axis) z.axis = z.axis.map(flip); if (z.to) z.to = { pos: flip(z.to.pos), quat: flipQ(z.to.quat) }; z.center = flip(z.center); z.quat = flipQ(z.quat); if (z.dir) z.dir = flip(z.dir); if (z.path) z.path = z.path.map(flip); }
  for (const f of t.flyover) { f.from = flip(f.from); f.to = flip(f.to); f.lookFrom = flip(f.lookFrom); f.lookTo = flip(f.lookTo); }
  t.bounds = { min: [-t.bounds.max[0], t.bounds.min[1], t.bounds.min[2]], max: [-t.bounds.min[0], t.bounds.max[1], t.bounds.max[2]] };
  const s = t.style, turn = (o: DeepPartial<StyleSpec>): DeepPartial<StyleSpec> => ({ ...o, ...(o.sun?.dir ? { sun: { ...o.sun, dir: flip(o.sun.dir as V3) } } : {}), ...(o.sky?.disc?.dir ? { sky: { ...o.sky, disc: { ...o.sky.disc, dir: flip(o.sky.disc.dir as V3) } } } : {}), ...(o.wind?.dir ? { wind: { ...o.wind, dir: flip(o.wind.dir as V3) } } : {}) });
  t.style = { ...s, sun: { ...s.sun, dir: flip(s.sun.dir) }, sky: { ...s.sky, ...(s.sky.disc ? { disc: { ...s.sky.disc, dir: flip(s.sky.disc.dir) } } : {}), ...(s.sky.glsl ? { glsl: `dir.x = -dir.x; ${s.sky.glsl}` } : {}) }, ...(s.wind ? { wind: { ...s.wind, dir: flip(s.wind.dir) } } : {}), ...(s.mist?.box ? { mist: { ...s.mist, box: [-s.mist.box[0] - s.mist.box[2], s.mist.box[1], s.mist.box[2], s.mist.box[3]] } } : {}), ...(s.looks ? { looks: Object.fromEntries(Object.entries(s.looks).map(([k, l]) => [k, turn(l)])) } : {}) };
  return t;
}
