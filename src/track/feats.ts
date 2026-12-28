// The unusual machinery of the expansion, one function each: pipes with gravity of their own, portals, water that rises, a wave down a road, big things that give
// chase, mirrors, walls to bounce off, records to run on. Every one takes the kit first: import * as F from '../feats.ts'; F.pipe(k, { ... }).
// Numbers and examples: docs/TRACK_GUIDE.md, "Special machinery".
import { Euler, Quaternion, Vector3 } from 'three';
import { clamp, lerp, mod, smooth } from '../core/math.ts';
import type { FloodData, Motion, MotionContext, MoverData, RouteNode, StunKind, SurfSpec, SurfType, V3, ZoneData } from '../core/types.ts';
import { floatAt, floodFront } from '../sim/flood.ts';
import { roadAt } from '../sim/route.ts';
import { basis } from '../sim/cat.ts';
import * as G from './geo.ts';
import { rotQuat, type Rot, type TrackKit } from './kit.ts';

const RAD = Math.PI / 180, V = (p: V3): Vector3 => new Vector3(...p), A = (v: Vector3): V3 => [v.x, v.y, v.z];
/** A quaternion as the kit's degrees. */
export const toRot = (q: Quaternion): V3 => { const e = new Euler().setFromQuaternion(q, 'YXZ'); return [e.x / RAD, e.y / RAD, e.z / RAD]; };
/** Mostly for motions: 0 before `a`, 1 after `b`, gently in between. */
export const ease = (a: number, b: number, x: number): number => smooth(clamp((x - a) / (b - a), 0, 1));

// ------------------------------------------------------------------------------------------------ pipes and poles

export interface Pipe {
  length: number; r: number;
  /** A place on the wall: `s` along it, `deg` round it (0 = the floor where `up` points away from, + = to the right of whoever runs along), `lift` off the wall. Build there with k.group({ at, rot }). */
  at(s: number, deg?: number, lift?: number): { at: V3; rot: V3; up: V3 };
  /** Route nodes along the wall. `deg` may wander: (s) => ... */
  nodes(o?: { from?: number; to?: number; deg?: number | ((s: number) => number); every?: number; w?: number }): RouteNode[];
}

/**
 * A pipe, a shaft or a tunnel of any shape with cats running all the way round on the inside; `outside: true` = a pole or a stalk they run round on the outside.
 * `along` = points of its middle line. Standing upright it is a straight one runs down (or up).
 */
export function pipe(k: TrackKit, o: { along: V3[]; r: number; mat?: string; outside?: boolean; up?: V3; power?: ZoneData['power']; when?: ZoneData['when']; surf?: SurfType | SurfSpec; sides?: number; reach?: number; box?: [V3, V3] }): Pipe {
  const { r } = o, sides = o.sides ?? 28, F = G.curve(o.along.map((p) => ({ p })), { step: 1.5, straight: o.along.length < 3 }), n = F.length;
  // "up" is carried along the line without twisting, starting from the wanted one
  const ups: Vector3[] = [], u = o.up ? V(o.up) : new Vector3(0, 1, 0); if (Math.abs(u.dot(F[0].tan)) > 0.95 * u.length()) u.set(0, 0, 1); if (Math.abs(u.dot(F[0].tan)) > 0.95 * u.length()) u.set(1, 0, 0);
  for (const f of F) { u.addScaledVector(f.tan, -u.dot(f.tan)).normalize(); ups.push(u.clone()); f.up.copy(u); f.right.crossVectors(f.tan, u); }
  if (o.mat) {
    const ring: [number, number][] = Array.from({ length: sides + 1 }, (_, i) => { const a = (i / sides) * Math.PI * 2 * (o.outside ? -1 : 1); return [-Math.sin(a) * r, Math.cos(a) * r]; }); // starts overhead, so that the seam of the pattern is not underfoot
    k.add(G.sweep(F, ring, { smooth: true }), { mat: o.mat, surf: o.surf });
  }
  const length = F[n - 1].s, frame = (s: number): number => clamp(Math.round((s / length) * (n - 1)), 0, n - 1);
  const at = (s: number, deg = 0, lift = 0): { at: V3; rot: V3; up: V3 } => { const i = frame(s), f = F[i], a = deg * RAD, side = o.outside ? 1 : -1, up = f.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.right, Math.sin(a) * side), p = f.pos.clone().addScaledVector(f.tan, s - f.s).addScaledVector(up, side * r + lift); return { at: A(p), up: A(up), rot: toRot(basis(f.tan, up, new Quaternion())) }; };
  // the zone: a box round a straight one, or round all of its points
  const reach = o.reach ?? (o.outside ? 12 : 0.5), axis = (o.along.length < 3 ? [F[0], F[n - 1]] : F.filter((_, i) => i % 4 === 0 || i === n - 1)).map((f) => k.toWorld(A(f.pos))), z = { axis, out: !o.outside, power: o.power, when: o.when };
  if (o.along.length < 3) { const q = basis(F[0].tan, ups[0], new Quaternion()); k.zone('gravity', A(F[0].pos.clone().lerp(F[n - 1].pos, 0.5)), [2 * (r + reach), 2 * (r + reach), length], { ...z, rot: toRot(q) }); }
  else { const lo = new Vector3(Infinity, Infinity, Infinity), hi = lo.clone().negate(); for (const f of F) { lo.min(f.pos); hi.max(f.pos); } const [a, b] = o.box ?? [A(lo.addScalar(-r - reach)), A(hi.addScalar(r + reach))]; k.zone('gravity', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [b[0] - a[0], b[1] - a[1], b[2] - a[2]], z); }
  return { length, r, at, nodes: ({ from = 0, to = length, deg = 0, every = 9, w = 5 } = {}) => { const c = Math.max(1, Math.round(Math.abs(to - from) / every)); return Array.from({ length: c + 1 }, (_, i) => { const s = lerp(from, to, i / c), q = at(s, typeof deg === 'number' ? deg : deg(s)); return { p: q.at, up: q.up, w }; }); } };
}

/** A round world with `at` in its middle: everything within `reach` of its surface falls towards it. `power` = share of the usual weight, may depend on the lap. */
export function planet(k: TrackKit, o: { at: V3; r: number; reach?: number; power?: ZoneData['power']; when?: ZoneData['when'] }): { on(lon: number, lat: number, lift?: number): { at: V3; rot: V3; up: V3 }; node(lon: number, lat: number, extra?: Partial<RouteNode>): RouteNode; towards(d: V3, extra?: Partial<RouteNode>): RouteNode } {
  const s = 2 * (o.r + (o.reach ?? 40)); k.zone('gravity', o.at, [s, s, s], { at: k.toWorld(o.at), power: o.power, when: o.when });
  const on = (lon: number, lat: number, lift = 0): { at: V3; rot: V3; up: V3 } => { const a = lon * RAD, b = lat * RAD, up = new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), east = new Vector3(Math.cos(a), 0, -Math.sin(a)), p = V(o.at).addScaledVector(up, o.r + lift); return { at: A(p), up: A(up), rot: toRot(basis(east, up, new Quaternion())) }; };
  return { on, node: (lon, lat, extra = {}) => { const q = on(lon, lat); return { p: q.at, up: q.up, ...extra }; }, towards: (d, extra = {}) => { const u = V(d).normalize(); return { p: A(V(o.at).addScaledVector(u, o.r)), up: A(u), ...extra }; } };
}

// ------------------------------------------------------------------------------------------------------ portals

export interface Door { at: V3; rot?: Rot }
const sheet = (w: number, h: number, round: boolean): G.Shape => { const s = G.shape(); if (!round) { G.quad(s, [w / 2, 0, 0], [-w / 2, 0, 0], [-w / 2, h, 0], [w / 2, h, 0], [0, 0, 1, 1]); return s; } const n = 40, c = G.vert(s, 0, h / 2, 0, 0, 0, -1, 0.5, 0.5); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; G.vert(s, -Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2, 0, 0, 0, -1, 0.5 + Math.cos(a) / 2, 0.5 + Math.sin(a) / 2); if (i) s.i.push(c, c + i, c + i + 1); } return s; };

/**
 * Run into one, come out of the other, just as fast. `at` = the middle of its threshold, `rot` = which way one runs through it (0 = +z), for the way in and for the way out.
 * The route: { ...node at the way in, portal: true }, then a node a little after the way out: F.portal returns both. Frames and scenery are yours.
 */
export function portal(k: TrackKit, a: Door, b: Door, o: { w?: number; h?: number; both?: boolean; mat?: string | null; round?: boolean; when?: ZoneData['when'] } = {}): RouteNode[] {
  const w = o.w ?? 9, h = o.h ?? 8, qa = rotQuat(a.rot, new Quaternion()).clone(), qb = rotQuat(b.rot, new Quaternion()).clone(), back = new Quaternion(0, 1, 0, 0);
  if (o.mat === undefined) k.hasMat('portal') || k.mat('portal', { color: '#8fd8ff', color2: '#ffffff', shade: 'glow', emissive: 1.1, ink: 0, glsl: 'vec2 q = uv - .5; float r = length(q)*2., a = atan(q.y, q.x); float s = .5 + .5*sin(a*3. + r*9. - uTime*4.); albedo = mix(albedo, vec3(1.), .75*smoothstep(.55, .95, s)*(1. - r*.5)); albedo = mix(albedo, albedo*vec3(.45, .55, 1.), smoothstep(.45, 1., r));' });
  const one = (from: Door, qf: Quaternion, to: Door, qt: Quaternion): void => {
    const lift = (q: Quaternion, p: V3, y: number, z: number): V3 => A(new Vector3(0, y, z).applyQuaternion(q).add(V(p))); const world = V(k.toWorld(lift(qt, to.at, h / 2 - 1, 2.1))); const g = V(k.toWorld([0, 0, 0])), gx = V(k.toWorld([1, 0, 0])).sub(g).normalize(), gy = V(k.toWorld([0, 1, 0])).sub(g).normalize(), gz = gx.clone().cross(gy), gq = basis(gz, gy, new Quaternion()).multiply(qt);
    k.zone('portal', lift(qf, from.at, h / 2 - 1, 0.8), [w, h + 2, 2.4], { rot: toRot(qf), to: { pos: A(world), quat: [gq.x, gq.y, gq.z, gq.w] }, when: o.when });
  };
  one(a, qa, b, qb); if (o.both) one({ at: b.at }, qb.clone().multiply(back), { at: a.at }, qa.clone().multiply(back));
  const mat = o.mat === undefined ? 'portal' : o.mat; if (mat) for (const [d, q] of [[a, qa], [b, qb.clone().multiply(back)]] as const) k.add(sheet(w, h, o.round ?? false), { mat, at: d.at, rot: toRot(q), solid: false });
  const node = (d: Door, q: Quaternion, z: number): RouteNode => { const up = new Vector3(0, 1, 0).applyQuaternion(q); return { p: A(new Vector3(0, 0, z).applyQuaternion(q).add(V(d.at))), w: Math.max(2, w / 2 - 1), ...(up.y < 0.98 ? { up: A(up) } : {}) }; };
  return [{ ...node(a, qa, 0), portal: true }, node(b, qb, 1.5)];
}

// -------------------------------------------------------------------------------------------------------- water

export type Level = (t: number, ctx: MotionContext) => number;
/**
 * A sheet of water that may rise, fall and flow. `level` = its height at any time, as a function of the clock and the lap; it must move slowly (a few units/s).
 * `deep` (default) splashes and fetches whoever falls in; `deep: false` is for wading: puddle speed, and the current pushes. `flow` = units/s, or { path, speed } along a bed.
 */
export function water(k: TrackKit, name: string, o: { at: [number, number]; size: [number, number]; rot?: number; level: Level; mat: string; deep?: boolean; flow?: V3 | { path: V3[]; speed: number | ((ctx: MotionContext) => number) }; when?: ZoneData['when'] }): Level {
  const q = rotQuat(o.rot ?? 0, new Quaternion()).clone(), [x, z] = [k.toWorld([o.at[0], 0, o.at[1]])[0], k.toWorld([o.at[0], 0, o.at[1]])[2]], [w, l] = o.size, deep = o.deep ?? true;
  k.mover(name, { motion: (t, p, r, c) => { p.set(x, o.level(t, c), z); r.copy(q); }, solid: deep, castShadow: false, build: () => { k.quad([-w / 2, 0, l / 2], [w / 2, 0, l / 2], [w / 2, 0, -l / 2], [-w / 2, 0, -l / 2], { mat: o.mat, surf: 'water' }); } });
  if (o.flow) k.zone('current', [o.at[0], 0, o.at[1]], [w, 4000, l], { rot: o.rot, level: (t, c) => o.level(t, c) - 0.05, when: o.when, ...(Array.isArray(o.flow) ? { dir: o.flow } : { path: o.flow.path.map((p) => k.toWorld(p)), power: o.flow.speed }) });
  return o.level;
}

/** Something that floats: lies on `rest` until the water lifts it (`draft` = how deep it sits), bobs, and may drift round `path` at `speed`. Build it round the local origin, its waterline at y = 0. */
export function float(k: TrackKit, name: string, o: { at: V3; rot?: number; level: Level; draft?: number; bob?: number; path?: V3[]; speed?: number; phase?: number; build: () => void }): number {
  const home = k.toWorld(o.at), q = rotQuat(o.rot ?? 0, new Quaternion()).clone(), ph = o.phase ?? (home[0] * 0.7 + home[2] * 0.3), F = o.path ? G.curve(o.path.map((p) => ({ p: k.toWorld(p) })), { step: 1, closed: true }) : null, L = F ? (F[F.length - 1].s * F.length) / (F.length - 1) : 0, way = F && G.gliding([...F, { ...F[0], s: L }]), tilt = new Quaternion(), e = new Euler(), yaw = new Vector3(0, 1, 0);
  return k.mover(name, { build: o.build, motion: (t, p, r, c) => {
    p.set(...home); r.copy(q); if (way) { const f = way(mod(ph + t * (o.speed ?? 5), L)); p.copy(f.pos); r.setFromAxisAngle(yaw, Math.atan2(f.tan.x, f.tan.z)); }
    const y = o.level(t, c), rest = p.y, up = y - (o.draft ?? 0.3); if (up <= rest) return; const k2 = Math.min(1, (up - rest) / 0.6), b = (o.bob ?? 0.18) * k2; p.y = up + b * Math.sin(t * 1.7 + ph); r.multiply(tilt.setFromEuler(e.set(b * 0.16 * Math.sin(t * 1.3 + ph), 0, b * 0.2 * Math.sin(t * 1.1 + ph * 2))));
  } });
}

/**
 * A wave that comes down a road in the final lap, `start` seconds (at 150 cc; other classes in proportion) after the leader has begun it. It is slower than the slowest cat that keeps running (`speed` 21 at 150 cc,
 * other classes in proportion), and whoever it catches is set on the next float and taken along to the end of the bed: no fall, no lost kibble. Jump leaves the float.
 * `along` = the middle of the bed at road height. `float` builds one float round its waterline; `n` of them come `gap` apart, the first on the crest.
 */
export function flood(k: TrackKit, name: string, o: { along: V3[]; half: number; start: number; depth?: number; speed?: number; mat: string; foam?: string; n?: number; gap?: number; seat?: number; float: (i: number) => void }): FloodData {
  const F = G.curve(o.along.map((p) => ({ p: k.toWorld(p) })), { step: 1.5 }), spacing = F[1].s - F[0].s, length = F[F.length - 1].s, depth = o.depth ?? 2.4, n = o.n ?? 6, gap = o.gap ?? 24, yaw = new Vector3(0, 1, 0), at = (s: number): G.Frame => F[clamp(Math.round(s / spacing), 0, F.length - 1)];
  const f: FloodData = { name, path: F.map((x) => x.pos.clone()), spacing, length, half: o.half, depth, start: o.start, speed: o.speed ?? 21, floats: [], gap, seat: o.seat ?? 0.6 };
  // the water: pieces of the bed that come up as the crest passes, so that it never has to know what is not wet yet
  const each = 8; for (let i = 0; i < F.length - 1; i += each) {
    const part = F.slice(Math.max(0, i - 1), i + each + 1), mid = part[part.length >> 1], c = mid.pos, s0 = i * spacing;
    k.mover(`${name}-water${i}`, { solid: false, castShadow: false, motion: (t, p, q, ctx) => { const x = floodFront(f, ctx) - s0; p.copy(c); p.y += x < -4 ? -400 : -0.6 + (depth + 0.6) * ease(-4, 9, x) + 0.12 * Math.sin(t * 2.3 + i); q.identity(); }, build: () => { k.add(G.sweep(part.map((x) => ({ ...x, pos: x.pos.clone().sub(c), up: new Vector3(0, 1, 0), right: x.right.clone().setY(0).normalize() })), [[-o.half, 0], [0, 0.1], [o.half, 0]], { smooth: true }), { mat: o.mat }); } });
  }
  k.mover(`${name}-crest`, { solid: false, avoid: o.half, motion: (t, p, q, ctx) => { const x = floodFront(f, ctx), g = at(Math.max(0, x)); if (x < 0) p.set(0, -9000, 0); else { p.copy(g.pos); p.y -= depth * ease(length - 14, length, x); } q.setFromAxisAngle(yaw, Math.atan2(g.tan.x, g.tan.z)); void t; }, build: () => { k.group({ scale: [o.half, depth * 1.25, 3.2] }, () => k.ball(1, { mat: o.foam ?? o.mat, seg: 24 })); } });
  for (let i = 0; i < n; i++) f.floats.push(k.mover(`${name}-float${i}`, { motion: (t, p, q, ctx) => { const s = floatAt(f, i, ctx); if (s < 0 || s > length - 2) { p.set(0, -9000, 0); q.identity(); return; } const g = at(s), h = at(s + 1.5), u = (s % spacing) / spacing; p.copy(g.pos).lerp(h.pos, g === h ? 0 : clamp(u + (Math.round(s / spacing) > s / spacing ? -1 : 0) + 0.5, 0, 1)); p.y += depth * ease(0, 4, s) + 0.2 * Math.sin(t * 2.1 + i); q.setFromAxisAngle(yaw, Math.atan2(g.tan.x, g.tan.z) + 0.1 * Math.sin(t * 0.9 + i)); }, build: () => o.float(i) }));
  k.more.floods.push(f); return f;
}

// ------------------------------------------------------------------------------------------------- big creatures

/**
 * Something big that runs along the main road by itself: `lead` units ahead of (+) or behind (-) the leader or the last cat, at most `speed` units/s at 150 cc, asleep at `den`
 * (units after the start line) until `when` says so. It never goes back. `pose` moves it on top of that (bob, sink into the ground, step aside); `carry` picks cats up instead of hurting them.
 */
export function chaser(k: TrackKit, name: string, o: { who?: 'leader' | 'last'; lead?: number; speed?: number; den?: number; when?: (t: number, ctx: MotionContext) => boolean; side?: number; lift?: number; pose?: Motion; hazard?: { kind: StunKind; radius: number; offset?: V3; when?: (t: number, ctx: MotionContext) => boolean }; carry?: MoverData['carry']; avoid?: number; build: () => void }): number {
  k.more.chasers.push({ name, who: o.who ?? 'leader', lead: o.lead ?? -25, speed: o.speed ?? 34, den: o.den ?? 0, when: o.when }); const add = new Vector3(), turn = new Quaternion(), a = new Vector3(), b = new Vector3();
  return k.mover(name, { build: o.build, solid: false, hazard: o.hazard, carry: o.carry, avoid: o.avoid, motion: (t, p, q, ctx) => {
    if (!k.roads.length) { p.set(0, -9000, 0); q.identity(); return; } const s = ctx.chase?.[name] ?? o.den ?? 0, step = k.roads[0].spacing, u = mod(s / step, 1), x = roadAt(k.roads, s - u * step, ctx), y = roadAt(k.roads, s + (1 - u) * step, ctx);
    p.copy(x.pos); if (x.pos.distanceToSquared(y.pos) < 40) p.lerp(y.pos, u); a.copy(roadAt(k.roads, s - 6, ctx).tan).add(x.tan).add(b.copy(roadAt(k.roads, s + 6, ctx).tan)); if (a.lengthSq() < 0.1) a.copy(x.tan); basis(a, x.up, q); p.addScaledVector(b.crossVectors(a.normalize(), x.up), o.side ?? 0).addScaledVector(x.up, o.lift ?? 0);
    if (o.pose) { add.set(0, 0, 0); turn.identity(); o.pose(t, add, turn, ctx); p.add(add.applyQuaternion(q)); q.multiply(turn); }
  } });
}

// ------------------------------------------------------------------------------------------------------ mirrors

/**
 * A tall mirror cats run past: their doubles run on the other side, `stretch`ed as in a hall of mirrors ([0.6, 1.7, 1] = long, [1.7, 0.8, 1.3] = round), or a little ahead (`lead`, units).
 * `at` = the middle of its foot, `rot` = where its face points. The glass is a solid sheet one can see through; build what is to be seen behind it yourself, dark and simple.
 */
export function mirror(k: TrackKit, o: { at: V3; rot?: number; w: number; h: number; stretch?: V3; lead?: number; glass?: string | null }): void {
  const q = rotQuat(o.rot ?? 0, new Quaternion()).clone(), p = V(o.at).add(new Vector3(0, o.h / 2, 0)); k.more.mirrors.push({ at: k.toWorld(A(p)), quat: [q.x, q.y, q.z, q.w], half: [o.w / 2, o.h / 2], stretch: o.stretch ?? [1, 1, 1], lead: o.lead ?? 0 });
  if (o.glass === undefined) k.hasMat('mirrorglass') || k.mat('mirrorglass', { color: '#cfe4ff', shade: 'glass', alpha: 0.16, spec: 1, ink: 0.3 });
  k.blocker(o.w, o.h, 0.5, { at: A(V(o.at).add(new Vector3(0, 0, -0.27).applyQuaternion(q))), rot: o.rot ?? 0 });
  const g = o.glass === undefined ? 'mirrorglass' : o.glass; if (g) k.group({ at: o.at, rot: o.rot ?? 0 }, () => k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0], { mat: g, solid: false }));
}

// --------------------------------------------------------------------------------------------------- kick turns

/**
 * A kick turn: the road runs straight into a padded wall at an angle, one touches it, leaps, and flies on the way a ball comes off a cushion, no slower than before. `at` = the foot of the
 * wall where the cat arrives, `from` = the heading it comes with (degrees), `turn` = by how much it is turned there: 60 to 130, + = to the left. Returns the route: a run-up, the wall, the landing
 * (15 to 28 units on, depending on the class: 30 units of floor are needed there), and the heading it leaves with.
 */
export function kickTurn(k: TrackKit, o: { at: V3; from: number; turn: number; w?: number; h?: number; mat: string; road?: number }): { nodes: RouteNode[]; out: number; wall: { at: V3; rot: number } } {
  const w = o.w ?? 14, h = o.h ?? 9, dir = (deg: number): V3 => [Math.sin(deg * RAD), 0, Math.cos(deg * RAD)], on = (d: V3, s: number): V3 => [o.at[0] + d[0] * s, o.at[1], o.at[2] + d[2] * s], out = o.from + o.turn;
  const i = dir(o.from), x = dir(out), face = Math.atan2(x[0] - i[0], x[2] - i[2]) / RAD, nrm = dir(face); // the wall looks half way between where they come from and where they go
  k.box(w, h, 1.4, { mat: o.mat, at: on(nrm, -0.7), rot: face, surf: { type: 'road', kick: true } }); const hit: V3 = on(nrm, 0.55), r = o.road ?? 5, add = (d: V3, s: number, y = 0): V3 => [hit[0] + d[0] * s, hit[1] + y, hit[2] + d[2] * s];
  return { nodes: [{ p: add(i, -14), w: r }, { p: add(i, -6), w: r }, { p: hit, w: 2, kick: true }, { p: add(x, 22), w: r }, { p: add(x, 32), w: r }], out, wall: { at: on(nrm, 0), rot: face } };
}

// ------------------------------------------------------------------------------------------- records and the beat

/** How far something has turned (degrees) at time `t`: `rpm` turns a minute, and `last` once the final lap has begun, without a jerk. */
export const turned = (t: number, ctx: MotionContext, rpm: number, last = rpm): number => { const f = Math.max(0, ctx.finalT), k = Math.min(f, 2); return 6 * (rpm * t + (last - rpm) * (f < 2 ? (k * k) / 4 : f - 1)); };

/** A record to run on, level, its top at `at`. It takes everybody along the way it turns: + = to the left seen from above. `swing(t, ctx)` adds degrees of its own (a scratch). */
export function record(k: TrackKit, name: string, o: { at: V3; r: number; rpm: number; last?: number; swing?: (t: number, ctx: MotionContext) => number; thick?: number; mat: string; build?: () => void }): number {
  const p0 = k.toWorld(o.at), y = new Vector3(0, 1, 0); return k.mover(name, { motion: (t, p, q, c) => { p.set(...p0); q.setFromAxisAngle(y, (turned(t, c, o.rpm, o.last) + (o.swing?.(t, c) ?? 0)) * RAD); }, build: () => { k.cyl(o.r, o.thick ?? 0.8, { mat: o.mat, at: [0, -(o.thick ?? 0.8), 0], sides: 64 }); o.build?.(); } });
}

/** The beat of the song at race time `t` (it starts with GO): `n` = beats so far, `k` = 0..1 within this one. `from` = seconds until the first beat. */
export const beat = (t: number, bpm: number, from = 0): { n: number; k: number } => { const x = ((t - from) * bpm) / 60, n = Math.floor(x); return { n, k: x - n }; };
/** A thing on a string: hangs at 1 and comes down to 0 exactly on every `every`th beat (the `on`th of them), stays for `stay` beats, and is pulled up again. For k.mover: p.y = floor + height * F.drop(...). */
export const drop = (t: number, bpm: number, o: { every?: number; on?: number; fall?: number; stay?: number; rise?: number; from?: number } = {}): number => { const every = o.every ?? 4, fall = o.fall ?? 0.5, stay = o.stay ?? 0.5, x = mod(((t - (o.from ?? 0)) * bpm) / 60 - (o.on ?? 0), every); if (x > every - fall) return 1 - ((x - every + fall) / fall) ** 2; return x < stay ? 0 : ease(stay, stay + (o.rise ?? 1), x); };

/** Paint for a strip on a wall that speeds up whoever runs along it: use as `surf`, or as `surf` of a material. */
export const VEIN: SurfSpec = { type: 'boost', vein: true, power: 0.7 };
/** Remembers once and for all that somebody ran through here: from then on ctx.fired[name] = the race time of it (a bottle that stays down, a butterfly that got away). */
export function remember(k: TrackKit, name: string, at: V3, size: V3, rot?: Rot): void { k.zone('trigger', at, size, { name, keep: true, rot }); }
/** Seconds since that happened, or -1. */
export const since = (t: number, ctx: MotionContext, name: string): number => { const x = ctx.fired?.[name]; return x === undefined ? -1 : t - x; };
