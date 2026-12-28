// Dark Side of the Mew, part 2: what one runs on. The front's roads, laid the other way; two gaps with half their bridges gone; the root; the moon from behind; and what comes back when the weight does.
import { Quaternion, Vector3 } from 'three';
import type { Motion, MotionContext } from '../../core/types.ts';
import * as G from '../geo.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import * as B from './mewton_back_plan.ts';
import { DEEP, LILAC, MINT, ROSE, SUN } from './mewton_look.ts';
import * as P from './mewton_plan.ts';
import { fly, pull } from './mewton_moon.ts';
import { CORE_S, lip, pave, TUBE_L, tubeGravity, tubeWall } from './mewton_road.ts';
import { saucer, shard } from './mewton_shapes.ts';
import { footing } from './tube_ends.ts';

const { WAY } = B, { R } = P;
const here = (k: TrackKit, s: P.Spot, fn: () => void): void => k.group({ at: s.at, rot: s.rot }, fn);
const ROAD = { kerb: 'kerb', side: 'bank', deep: 3, kerbH: 0.14 } as const;

export function roads(k: TrackKit): void {
  const A = WAY.plain.frames, H = WAY.home.frames, zero = A.findIndex((f) => P.lonLat(f.pos)[0] > 180), seam = { ...H[0], w: A[zero - 1].w };
  pave(k, B.APRON.frames, { mat: 'lane2', side: 'bank', deep: 2 }); pave(k, H, { mat: 'lane2', ...ROAD }); { const e = H[H.length - 1]; pave(k, [H[H.length - 2], e], { mat: 'lane2', ...ROAD, ends: 'last' }); }
  pave(k, [...A.slice(0, zero), { ...seam, s: A[zero - 1].s + 1 }], { mat: 'lane', ...ROAD });
  for (const c of [0, 1]) { const s = G.shape(), n = 20, q = (x: number, z: number): P.Spot['at'] => P.arr(seam.pos.clone().addScaledVector(seam.right, (x / n - 0.5) * 2 * seam.w).addScaledVector(seam.tan, z * 1.1 - 1.1).addScaledVector(seam.up, 0.045)); for (let z = 0; z < 2; z++) for (let x = 0; x < n; x++) if ((x + z) % 2 === c) G.quad(s, q(x, z), q(x + 1, z), q(x + 1, z + 1), q(x, z + 1)); k.add(s, { mat: 'paint', tint: c ? '#ffffff' : '#4a2a5e', solid: false }); }
  pave(k, WAY.park.frames, { mat: 'lane2', ...ROAD, ends: true });
  pave(k, B.slice(WAY.orchard, B.at(WAY.orchard, P.MOUTH) - 0.4, WAY.orchard.length), { mat: 'lane', ...ROAD, ends: true });
}
/** The cleft: two stumps, and the piece between them that hangs in the sky until it is heavy again. The crater: two piers, the first one bent up like a plank. */
export function gaps(k: TrackKit): void {
  const S = WAY.span, L = WAY.leap, floor = { mat: 'floor', kerb: 'kerb', side: 'gloss', deep: 0.9, ends: true } as const, lid = (F: G.Frame[]): void => { const under = (a: number, b: number, y: number) => (f: G.Frame): [number, number][] => [[b * (f.w + 1.55), y], [a * (f.w + 1.55), y]]; k.add(G.sweep(F, under(-1, 1, -0.9)), { mat: 'gloss', tint: LILAC, solid: false }); for (const q of [-0.6, 0.6]) k.add(G.sweep(F, under(q - 0.08, q + 0.08, -0.96)), { mat: 'glow', tint: MINT, solid: false }); };
  for (const F of [B.slice(S, 0, B.STUMP), B.slice(S, S.length - B.STUMP, S.length), B.slice(L, L.length - B.PIER, L.length)]) { pave(k, F, floor); lid(F); }
  // the far edges are scratching posts: too short a leap costs a second, not the lap
  for (const [p, d] of [[S, S.length - B.STUMP], [L, L.length - B.PIER]] as const) { const o = p.at(d, 0, -0.12); here(k, o, () => { const w = p.frame(d).w; k.box(w * 2 - 0.4, 9, 1.6, { mat: 'sisal', at: [0, -9, 0.75] }); if (p === S) k.box(3.6, 9, 12.6, { mat: 'sisal', at: [-w - 2.95, -9.4, 5.6], rot: [4.3, 0, 0] }); /* wide of the road one got in beside it, under the bridge, and slid down in there */ }); }
  { const F = B.slice(L, 0, B.JETTY).map((f) => { const x = Math.max(0, f.s - 5) / (B.JETTY - 5); return { ...f, pos: f.pos.clone().addScaledVector(f.up, 1.3 * x * x) }; }); pave(k, F, floor); lid(F); }
  { const F = B.slice(S, B.STUMP, S.length - B.STUMP), m = F[F.length >> 1], c = m.pos.clone(), u = m.up.clone(), ax = m.tan.clone(), Q = F.map((f) => ({ ...f, pos: f.pos.clone().sub(c) }));
    k.mover('middle', { motion: (t, p, q, x) => { const a = B.adrift(x); p.copy(c).addScaledVector(u, a * (9.6 + 0.4 * Math.sin(t * 0.6))); q.setFromAxisAngle(ax, a * (0.1 + 0.05 * Math.sin(t * 0.4))); }, build: () => { pave(k, Q, { ...floor, thin: true }); /* whoever runs off beside the stump climbs up underneath it, and hung there for two seconds */ lid(Q); } }); }
}
/** Up the root: the ramp out of the cavern's floor, three mushrooms at its end, the wrapped face in the shaft, and the road over the back of the head. */
export function root(k: TrackKit): void {
  pave(k, B.RISE.frames, { mat: 'ledge', kerb: 'crystal', tint: LILAC, side: 'rootbark', deep: 5, ends: true }); pave(k, B.HEAD.frames, { mat: 'lane', kerb: 'kerb', side: 'rootbark', deep: 3, ends: true });
  const { foot, top, half } = B.BARK, o = B.HEAD.at(0, 0, 0), h = top - foot; here(k, o, () => { k.box(half * 2, h - 0.12, 3.4, { mat: 'sisal', at: [0, -h, 1.5] }); /* two more roots beside it: whoever arrives askew runs into one of them and goes up there */ for (const q of [-1, 1]) k.box(3, h - 0.1, 7, { mat: 'sisal', at: [q * (half + 1.5), -h, -0.2] }); });
  // the shaft it has made: a collar of earth above, a funnel below, and a wall in between
  const s = P.on(B.SHAFT.lon, B.SHAFT.lat, 0); here(k, s, () => { const r = B.SHAFT.r; k.lathe([[r, -14], [r, 2.6], [r + 1.2, 3.3], [r + 3, 3], [r + 7, 0.4]], { mat: 'rootbark', sides: 26, arc: 236, rot: 242, surf: 'slick' }); /* open to where the road goes on */ k.lathe([[r + 8, -7], [r + 3, -10.5], [r + 0.4, -14.5], [r, -14]], { mat: 'tuberock', sides: 30, surf: 'slick' }); });
}
/** Twice down turns to where the road is, while there are walls round everybody. Before the hole: whoever ran along the far wall used to shoot up the cliff on the other side of it, on their back and against the roof of the cavern, and fell in again.
 *  And between the lab and the core: that far from the road the paw comes after three seconds, in the middle of a run. In the core itself one still runs round as one likes. `holds`: how many degrees to either side of the road paws hold there; above that
 *  they slide down. In the neck of the hole that is only as far as the road is wide (with 30 its edges were slick, and careless people came out of there askew), for beside it the floor of the cavern rises like a wall. */
const FEET = [{ from: 158, to: 114, turn: 0.75, r: P.TUBE.r }, { from: 58, to: -6, turn: 0.6, r: 21 }], MID = [CORE_S - P.TUBE.half, CORE_S + P.TUBE.half] as const;
function upright(k: TrackKit): void {
  const u0 = P.WEST.clone().negate(), side = new Vector3().crossVectors(P.IN, P.WEST).normalize(), skin = (a: number, b: number, type: 'road' | 'sticky', foot: 'metal' | 'dirt' | 'stone', holds = 180): void => { const sides = foot === 'dirt' ? 48 : 36; tubeWall(k, a, b, '', { sides, surf: { type, foot }, arcs: [[180 - holds, 180 + holds]] }); if (holds < 180) tubeWall(k, a, b, '', { sides, surf: { type: 'slick', foot }, arcs: [[180 + holds, 540 - holds]] }); };
  tubeWall(k, 0, MID[0], 'tuberock', { look: true }); tubeWall(k, ...MID, 'corewall', { sides: 48, look: true }); tubeWall(k, MID[1], TUBE_L, 'tubetech', { look: true });
  skin(0, MID[0], 'sticky', 'stone', 42); skin(MID[0], 54, 'road', 'dirt', 50); skin(54, MID[1], 'road', 'dirt'); skin(MID[1], 152, 'road', 'metal', 60); skin(152, TUBE_L, 'road', 'metal'); tubeGravity(k);
  for (const f of FEET) footing(k, { r: f.r, at: (s, deg = 0, lift = 0) => { const a = deg * P.RAD, u = u0.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a)); return P.spot(P.IN.clone().multiplyScalar(CORE_S - s).addScaledVector(u, lift - f.r), P.IN, u); } }, f);
}
/** The way through the cavern, and what keeps it shut: crystals as big as houses, which sink away when the big cat yawns. */
export function deepRoad(k: TrackKit): void {
  pave(k, WAY.cavern.frames, { mat: 'ledge', kerb: 'crystal', tint: MINT, side: 'tuberock', deep: 2.4 }); lip(k, 'ledge', 'tuberock');
  upright(k); tubeWall(k, CORE_S + P.TUBE.half, TUBE_L, 'tubetech', { out: 0.7 }); tubeWall(k, 6, TUBE_L - 16, '', { out: 7, sides: 16, surf: 'kill' });
  const s = B.at(WAY.cavern, B.PLUG), o = WAY.cavern.at(s), u = B.vec(o.up), rot = rotQuat(o.rot, new Quaternion()).clone(), base = B.vec(o.at);
  k.mover('plug', { motion: (t, p, q, c) => { p.copy(base).addScaledVector(u, -44 * P.ease(1, 4, c.finalT)); q.copy(rot); }, build: () => { k.box(34, 30, 3, { mat: '', only: 'collision', surf: 'slick', at: [-3, -4, 1] }); for (let i = 0; i < 11; i++) { const x = (i - 5) * 3.3 - 3; shard(k, 1.9 + 0.7 * Math.sin(i * 2.3), 13 + 5 * Math.sin(i * 1.7), [ROSE, MINT, LILAC, '#5ad8ff'][i % 4], [x, -3, (i % 3) * 1.4 - 1.4], [8 * Math.sin(i * 3.1), i * 40, -x * 0.9]); } } });
}
/** The moon and its pull, with launchers that throw the other way. */
export function moon(k: TrackKit): void {
  const { MOON } = P, o = P.on(MOON.lon, MOON.lat, MOON.h); pull(k); here(k, o, () => { k.ball(MOON.r, { mat: 'cheese', seg: 72, surf: 'road', id: 0.35 }); });
  const a = B.RAMP.at(B.RAMP.length - 1), z = P.spot(B.vec(a.at).addScaledVector(B.vec(a.up), 6.5), new Vector3(0, 0, 1).applyQuaternion(rotQuat(a.rot, new Quaternion())), B.vec(a.up)); k.zone('cannon', z.at, [17, 18, 4], { rot: z.rot, path: B.TO_MOON, power: fly(2.1) });
  const b = B.onMoon(B.MOON_OFF, 0, 1.5), home = (path: typeof B.FROM_MOON, secs: number, when: (t: number, c: MotionContext) => boolean): void => { k.zone('cannon', b.at, [40, 22, 4], { rot: b.rot, path, power: fly(secs), when }); }; pave(k, B.RAMP.frames, { mat: 'lane', ...ROAD, ends: true });
  home(B.FROM_MOON, 2.1, (_, c) => !(c.finalT > 8.5)); { const far = P.swoop(B.onMoon(B.MOON_OFF, 0, 0.6), P.on(25, 3.2, 3.4, 215), 0, 30); home(B.FROM_MOON.map((p, i, all) => P.arr(B.vec(p).lerp(B.vec(far[i]), i / (all.length - 1)))), 2.25, (_, c) => c.finalT > 8.5); } // on the last lap the last saucer of the runway hangs in the way home: over it, not through it
  const strip = P.trail(G.curve(Array.from({ length: 22 }, (_, i) => { const q = B.onMoon(194 - (i / 21) * 174, 0, 0.12); return { p: q.at, up: q.up, w: 6 }; }), { step: 1.5 })); pave(k, strip.frames, { mat: 'lane', kerb: 'kerb', side: 'cheese', deep: 1.6, ends: true });
}
/** Where the ducts end on the front one can walk in here: a horn that starts below the ground, so that nobody trips over its edge or runs past it. */
export const HORN = { r: 8.8, long: 9 } as const;
export function horn(k: TrackKit): void {
  const c = WAY.duct.frame(0), F = [0, 1, 2, 3, 4, 5].map((i): G.Frame => ({ ...c, s: i, pos: c.pos.clone().addScaledVector(c.tan, (i / 5 - 1) * HORN.long) })), ring = (f: G.Frame, more: number): [number, number][] => Array.from({ length: 29 }, (_, i) => { const w = (i / 28) * Math.PI * 2, q = P.VENT_R + (HORN.r - P.VENT_R) * (1 - f.s / 5) ** 1.4 + more; return [-Math.sin(w) * q, Math.cos(w) * q]; });
  k.add(G.sweep(F, (f) => ring(f, 0), { smooth: true }), { mat: 'felt' }); k.add(G.sweep(F, (f) => ring(f, 0.3).reverse(), { smooth: true }), { mat: 'duct', solid: false }); const o = P.spot(F[0].pos, c.tan, c.up); here(k, o, () => k.torus(HORN.r + 0.25, 0.6, { mat: 'glow', tint: SUN, rot: [90, 0, 0], seg: 32, sides: 7, solid: false }));
}
/** A beam that picks up whoever runs into it and sets him down on the first floor. */
export function beam(k: TrackKit): void {
  const s = B.at(WAY.park, B.BEAM.lon), o = WAY.park.at(s, -B.BEAM.side, 18); k.zone('cannon', o.at, [B.BEAM.w, 40, 5], { rot: o.rot, path: B.UP, power: 1.35 }); /* up where the saucers are it is wider, for whoever leaps from there */ const hi = WAY.park.at(s, -2, 25); k.zone('cannon', hi.at, [24, 26, 5], { rot: hi.rot, path: B.UP.slice(1), power: 1.15 });
  B.LIFTS.forEach((l, i) => { const z = B.vec(l.at.at).addScaledVector(B.vec(l.at.up), 4); k.zone('cannon', P.arr(z), [l.w, 9, 5], { rot: l.at.rot, path: l.path, power: l.time, when: i ? undefined : (_, c) => c.finalT < 0.5 }); });
}
/** What is painted on the saucers of the park, in the frame of a saucer that looks the front's way: whoever comes here runs towards its -z. */
export function hopPad(k: TrackKit, i: number): void { if (i < 3) k.boostPad([0, 0.03, i ? 1 : 0], 180, { w: 7, l: 9, power: 1, color: MINT, color2: DEEP }); }
/** The air conditioning blows inwards at night: a tail wind in the ducts, and what it has carried off from somebody's desk. */
export function draught(k: TrackKit): void {
  const p = WAY.duct, n = Math.round(p.length / 11), l = p.length / n; for (let i = 0; i < n; i++) { const s = p.at((i + 0.5) * l, 0, 0), t = p.frame((i + 0.5) * l).tan; k.zone('current', s.at, [P.VENT_R * 2, P.VENT_R * 2, l], { rot: s.rot, dir: P.arr(t.clone().multiplyScalar(8)) }); }
  const rot = p.frames.map((_, i) => rotQuat(p.at(p.frames[i].s).rot, new Quaternion()).clone()), ax = new Vector3(0.6, 0.5, 0.62).normalize(), spin = new Quaternion();
  for (let i = 0; i < 6; i++) k.mover(`blown${i}`, { solid: false, castShadow: false, motion: (t, q, r) => { const x = (((t * (34 + i * 1.7) + i * 23.5) % p.length) + p.length) % p.length, j = Math.min(p.frames.length - 1, Math.round((x / p.length) * (p.frames.length - 1))), f = p.frames[j], a = t * 1.3 + i * 1.9; q.copy(f.pos).addScaledVector(f.tan, x - f.s).addScaledVector(f.right, 3.3 * Math.sin(a)).addScaledVector(f.up, 2.6 * Math.cos(a) + 0.8); r.copy(rot[j]).multiply(spin.setFromAxisAngle(ax, t * 5 + i)); }, build: () => { if (i % 3 === 2) k.torus(0.5, 0.2, { mat: 'paint', tint: ROSE, seg: 12, sides: 6 }); else k.box(1.3, 0.06, 0.95, { mat: 'paint', tint: i % 2 ? '#fff6e0' : '#c8f4ff' }); } });
}
/** One place where somebody has mended it already: the widest bend of the plain. Without weight nobody who is fast gets round it. */
export function mended(k: TrackKit): void { const o = P.on(55, 26, 2); k.zone('gravity', o.at, [58, 32, 46], { rot: o.rot, at: [0, 0, 0], power: (c) => Math.max(0.95, B.PULL(c)) }); }
/** Slabs of road over the first stretch. They hang there as long as nobody weighs anything, and sink back into the ground on the last lap. */
export function slabs(k: TrackKit): void {
  B.SLABS.forEach((s, i) => { const o = B.on(s[0], s[1], 0), rot = rotQuat(o.rot, new Quaternion()).clone(), u = P.up(s[0], s[1]), yaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 26 * P.RAD), tilt = new Quaternion(), x = new Vector3(1, 0, 0);
    k.mover(`slab${i}`, { motion: (t, p, q, c) => { const y = 1 - P.ease(1 + i * 0.4, 7 + i * 0.4, c.finalT); p.copy(u).multiplyScalar(R - 9 + (s[2] + 9) * y + y * 0.5 * Math.sin(t * 0.7 + i * 2)); q.copy(rot).multiply(yaw).multiply(tilt.setFromAxisAngle(x, 0.02 * Math.sin(t * 0.6 + i))); }, build: () => { k.box(13, 1, 17, { mat: 'lane2', at: [0, -1, 0] }); k.boostPad([0, 0.03, 0], 0, { w: 7, l: 12, power: 1.3, color: MINT, color2: DEEP }); if (i === 2) k.items([0, 0, -5], 0, { count: 3 }); /* they ride along when it sinks; kibble cannot, so there is none up here */ k.cone(6.5, 6, { mat: 'bank', at: [0, -1, 0], rot: [180, 0, 0], sides: 7 }); } }); });
}
/** Saucers that come and hover over the craters on the last lap, one behind the other, with the landing lights on. */
export const hover = (u: Vector3, h: number, rot: Quaternion, i: number): Motion => { const spin = new Quaternion(), y = new Vector3(0, 1, 0); return (t, p, q, c) => { const x = c.finalT < 0 ? 0 : P.ease(1 + i * 0.3, 9 + i * 0.3, c.finalT); p.copy(u).multiplyScalar(R + P.lerp(95, h, x) + 0.12 * Math.sin(t * 0.9 + i)); q.copy(rot).multiply(spin.setFromAxisAngle(y, 0.05 * Math.sin(t * 0.5 + i))); }; };
export function runway(k: TrackKit): void { B.RUNWAY.forEach((q, i) => { const o = B.on(q.lon, q.lat, 0); k.mover(`land${i}`, { motion: hover(P.up(q.lon, q.lat), q.h, rotQuat(o.rot, new Quaternion()).clone(), i), build: () => { saucer(k, q.r, i); k.boostPad([0, 0.03, 0], 0, { w: 7, l: 11, power: 1.5, color: MINT, color2: DEEP }); } }); }); }
