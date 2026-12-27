// The lines of PURRSPECTIVE: every road of the lap and of the alternatives, as pure numbers. Nothing is built here.
import { Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { AltOptions } from '../kit.ts';
import { arr, dir, last, nodes, Pen, RAD, Sheet, split, tilt, under } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';

/** The first half of the lap is one sheet of paper: terrace, grand stair, wall, ceiling. */
export const paper = new Sheet(-76, -76, 0, [
  [176, 0, 0], [14, 0, -20], [18, -20, -20], [17 * 110 * RAD, -20, 90], // terrace (t -76..100), stair down, curl
  [42, 90, 90], [17 * 114 * RAD, 90, 204], // the wall (t 165..207), curl
  [107.2, 204, 204], [50 * 24 * RAD, 204, 180], [66, 180, 180], // ceiling, sloping down to 17 above the terrace
]);

const v = (p: V3): Vector3 => new Vector3(...p);
/** Starts and stops without any jerk at all. */
export const glide = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x - Math.sin(x * Math.PI * 2) / (Math.PI * 2); };
export const DOWN: V3 = [0, -1, 0];
const LEAN = -50;
export interface Alt { name: string; o: AltOptions; nodes: RouteNode[]; road: Spot[] }

export function plan() {
  // ---- on the paper: terrace, stair, left and right across the wall, ceiling
  const start = paper.draw(0, 0, 0, 9, [{ len: 165 }, { turn: -90, R: 18, w: 8 }, { len: 4 }, { turn: 90, R: 18 }, { len: 97 }, { turn: 45, R: 32 }, { len: 93.8 }, { turn: -45, R: 32 }], 0.2);
  const finish = paper.draw(0, -66, 0, 9, [{ len: 66 }], 0.2);

  // ---- off the ceiling, down the west house, round the endless stair
  const p = new Pen(last(start.spots).p, paper.ahead(start.t), paper.up(start.t), 8);
  const screw = p.go(44, { turn: -69.28, pitch: 69.28, roll: 69.28, w: 7.5 }).arc(15, { pitch: 90 }).go(4).cut();
  const gate = p.run(22, { w: 7 }).cut(), flights: Spot[][] = [], corner = 16, F = 22;
  p.run(F, { slope: -2.6 }).bend(corner, -45); flights.push(p.cut());
  for (let i = 0; i < 2; i++) { p.bend(corner, -45).run(F).bend(corner, -45); flights.push(p.cut()); }
  p.bend(corner, -45).run(F).run(18, { slope: 0 }); flights.push(p.cut());

  // ---- the turning tower: hop on, round the head, hop off
  const quay = p.reach([-44, p.p.y, -114], 180, 24).cut(), T: V3 = [-44, p.p.y, -114 - 29.6], far: V3 = [T[0], T[1], T[2] - 29.6];
  const onDial = (r: number, f: number): V3 => [T[0] + r, T[1], T[2] - f];

  // ---- pool, waterfall, river
  const f = new Pen(far, [0, 0, -1], [0, 1, 0], 8);
  const pool = f.run(14, { w: 7.5 }).cut(), curl = f.arc(16, { pitch: 24 }).mark({ tag: 'fall' }).arc(16, { pitch: 66 }).spots.slice(-13), foot = last(curl), fall = f.go(20).cut(), river = f.arc(18, { turn: 90 }).go(4).go(30, { roll: -90, ease: true }).cut();

  // ---- bridge and ribbon are planned backwards from where they have to end: beyond the doorway, over the terrace
  const R = 32, outYaw = -17, inYaw = outYaw + 90, end: V3 = [9.4, 19, -78.6], O = dir(outYaw), H = dir(inYaw), L = new Vector3(H.z, 0, -H.x);
  const b = new Pen([0, 0, 0], arr(O), [0, 1, 0], 7.5); b.run(20, { slope: -11.4 }).run(56).run(20, { slope: 0 }); const shift = v(end).sub(b.p); // drawn from the origin, then moved into place
  const whole = tilt(b.cut().map((x) => ({ ...x, p: arr(v(x.p).add(shift)), up: [-x.up[0], -x.up[1], -x.up[2]] as V3 })), 24, LEAN), [bridge, brink] = split(whole, 2.4), E = v(bridge[0].p); // the brink is plain road: gravity comes back there
  const P = E.clone().addScaledVector(H, R).addScaledVector(L, -R); P.y = 20; const C = P.clone().addScaledVector(L, R);
  const ribbon: Spot[] = [], arc = 270 * RAD, N = Math.round((R * arc) / 1.5);
  for (let i = 0; i <= N; i++) {
    const t = i / N, th = arc * t, twist = Math.PI * glide(t), pos = P.clone().addScaledVector(L, R * (1 - Math.cos(th))).addScaledVector(H, R * Math.sin(th)); pos.y += (E.y - P.y + 1) * glide(t * 1.15) - 0.5 + 3 * Math.sin(Math.PI * t) ** 2; // the middle of a road one unit thick, so both faces meet both roads
    const up = L.clone().multiplyScalar(Math.cos(th)).addScaledVector(H, -Math.sin(th)).multiplyScalar(Math.sin(twist)); up.y = Math.cos(twist); ribbon.push({ p: arr(pos), up: arr(up), w: 7.5, s: R * th });
  }
  const g = new Pen(last(river).p, [1, 0, 0], [0, 1, 0], 7.5), hubStart = P.clone().addScaledVector(H, -34);
  const blocks = g.reach(arr(hubStart), inYaw, 17, { w: 7.5 }).cut(), hub = g.run(34).cut();

  // ==== other ways
  const alts: Alt[] = [], onPaper = (pts: [number, number, number, Partial<RouteNode>?][]): RouteNode[] => pts.map(([x, t, h, n]) => ({ p: paper.on(x, t, h), up: paper.up(t), w: 4, ...n }));
  const high = paper.draw(8, 214, 0, 4.5, [{ len: 112 }, { turn: 45, R: 26, w: 5 }], 0.2); // the short way over the ceiling, shared by the next two
  // sideways: a bounce at the top of the grand stair, and "down" is suddenly straight ahead: feet first onto the roofs of the wall
  const pad: V3 = [13.4, 0.16, 90];
  alts.push({ name: 'sideways', o: { from: 'terrace', to: 'high', weight: 0.3, skill: 0.35 }, road: [], nodes: [{ p: [5, 0.2, 58], w: 3 }, { p: [10.5, 0.2, 74], w: 2.5 }, { p: pad, w: 2.5, air: true }, ...onPaper([[10, 194, 3.5], [9, 201, 3.5], [8.5, 208, 3.5, { air: true }]]), ...nodes(high.spots, 6)] });
  // roofs: straight on where the road turns off
  alts.push({ name: 'roofs', o: { from: 'wall', to: 'high', weight: 0.3, skill: 0.3 }, road: [], nodes: [...onPaper([[0.5, 168, 0.2], [1, 177, 0.2, { jump: 'hold' }], [3, 196, 3.5], [7, 207, 3.5, { air: true }]]), ...nodes(high.spots, 6)] });
  // faith: a trapdoor in the ceiling, straight on where the road bends away. It is not sticky, so down is down again; it leans a little, so everybody turns over the same way
  const iB = start.spots.findIndex((x) => x.s >= last(start.spots).s - 25.1), sB = start.spots[iB], along = v(paper.ahead(386.9, -45)), over = along.clone().cross(v(DOWN)); start.spots[iB - 26].node = { tag: 'edge' };
  const beside = (i: number, right: number): V3 => arr(v(start.spots[i].p).addScaledVector(v(start.spots[i + 1].p).sub(v(start.spots[i - 1].p)).normalize().cross(v(start.spots[i].up)), right));
  for (let i = iB - 12; i <= iB + 14; i += 2) { const u = 1 - ((i - iB) / 16) ** 2; start.spots[i].node = { p: beside(i, -3 * u), w: 8 - 3.2 * u }; } // whoever stays on the ceiling keeps left: the trapdoor takes the right half of the road
  const fb = new Pen(arr(v(sB.p).addScaledVector(along, -6).addScaledVector(over, 5)), arr(along), DOWN, 3.5), hinge = (S: Spot[]): Spot[] => S.map((x) => ({ ...x, p: arr(v(x.p).addScaledVector(over, x.w).addScaledVector(along.clone().cross(v(x.up)), -x.w).addScaledVector(v(DOWN), 0.05)) }));
  const sill = hinge(fb.go(6, { roll: 12, ease: true }).cut()), hatch = hinge(fb.go(21).cut());
  alts.push({ name: 'faith', o: { from: 'edge', to: 'flight2', weight: 0.35, skill: 0.3 }, road: sill, nodes: [...[[20, 2], [14, 4], [8, 5]].map(([d, right]): RouteNode => ({ p: beside(iB - d, right), w: 3.5, up: start.spots[iB - d].up })), ...nodes(sill, 5).map((n) => ({ ...n, slow: 0.93 })), { p: hatch[1].p, up: hatch[1].up, w: 3, air: true }, { p: [-62.5, -25, -32], w: 6 }, { p: [-66.5, -25, -39.5], w: 6 }, { p: [-73, -25, -46.5], w: 6 }, { p: [-82, -25, -54], w: 6 }] });
  // the little planet: hangs in the light well of the endless stair. A hop onto it, a leap off it, and one flight of stairs is saved.
  // The landing lies on the outer half of the third flight: that is where fast cats come down
  const around = (a: number, y: number, r = 27): V3 => [-67.5 - r * Math.sin(a * RAD), y, -30 - r * Math.cos(a * RAD)], heart = around(91, -41.6), planet = { c: heart, r: 15 }, arc2 = (a: number, y: number, n: Partial<RouteNode> = {}): RouteNode => ({ p: around(a, y), w: 3.5, ...n });
  const onPlanet = (a: number, n: Partial<RouteNode> = {}): RouteNode => { const q = around(a, 0), d = new Vector3(q[0] - planet.c[0], 0, q[2] - planet.c[2]); d.y = Math.sqrt(planet.r ** 2 - d.lengthSq()); const u = d.divideScalar(planet.r); return { p: arr(v(planet.c).addScaledVector(u, planet.r)), up: arr(u), w: 3, ...n }; };
  alts.push({ name: 'planet', o: { from: 'gate', to: 'flight4', weight: 0.3, skill: 0.35 }, road: [], nodes: [arc2(30, -25.2, { slow: 0.9 }), { ...arc2(42, -25.4, { jump: 'tap', slow: 0.9 }), p: around(42, -25.4, 28.2) }, onPlanet(76), onPlanet(90, { jump: 'tap' }), { p: around(142, -29.4, 31), w: 3.5 }, arc2(166, -30)] });
  // the banister: from the tower's other bridge up a rail that winds round a slender tower, to the bridge over the clouds. The pier is a wide funnel, because most cats come round the tower too fast; its spout is straight and wider than a cat, or slow ones wedge themselves into it.
  // Half way up, over the pier, the rail runs across a landing, so that whoever drops off higher up does not start from the bottom again. It goes a hair downhill there: a cat that is put back onto it slides the right way
  const s0: V3 = [T[0] + 29.6, T[1], T[2]], pier = Array.from({ length: 15 }, (_, i): Spot => { const d = 1.5 * i, u = Math.min(1, d / 17.5); return { p: [s0[0] + d, T[1], T[2] - 5 * (1 - u * u * (3 - 2 * u))], up: [0, 1, 0], w: 14 - 12 * u ** 0.9, s: d }; });
  const RB = 13, bx = s0[0] + 25, bz = T[2] - RB, turn = (n: number, fn: (a: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => fn(i * 15 * RAD));
  const rise = (Q: [number, number][], y0: number, y1: number, i0: number, i1: number): V3[] => { // level for i0 at its start and i1 at its end, one even slope between
    let d = 0; const run = Q.map((q, i) => (d += i ? Math.hypot(q[0] - Q[i - 1][0], q[1] - Q[i - 1][1]) : 0)); return Q.map((q, i): V3 => { const u = Math.min(1, Math.max(0, (run[i] - i0) / (d - i0 - i1))), e = 0.15; return [q[0], y0 + (y1 - y0) * (u < e ? u * u / (2 * e * (1 - e)) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e * (1 - e)) : (u - e / 2) / (1 - e)), q[1]]; });
  };
  const rest = T[1] + 34, landing = Array.from({ length: 10 }, (_, i): Spot => ({ p: [bx - RB, rest, bz - 0.4 + 1.5 * i], up: [0, 1, 0], w: 3.4 - 1.4 * (i / 9) ** 1.5, s: 1.5 * i }));
  const coils = [rise([[s0[0] + 20.5, T[2]], [s0[0] + 23, T[2]], ...turn(18, (a) => [bx + RB * Math.sin(a), bz + RB * Math.cos(a)])], T[1] - 0.35, rest + 0.35, 2, 0),
    rise([[bx - RB, bz + 12.6], [bx - RB, bz + 14.5], ...turn(6, (a) => [bx - RB + 11 * (1 - Math.cos(a)), bz + 16.4 + 11 * Math.sin(a)]), ...[7, 12, 16, 21, 26, 31, 36].map((x): [number, number] => [bx + x, bz + (x < 30 ? 27.3 : 27.3 + (x - 29) ** 2 * 0.024)]), [bx + 41, bz + 30]], rest + 0.05, T[1] + 53.85, 6, 23)], rail = [...coils[0], ...[4, 8.5].map((d): V3 => [bx - RB, rest + 0.35 - 0.024 * d, bz + d]), ...coils[1]]; // up before it crosses the edge of the road there
  const railway = (Q: V3[], end = false): RouteNode[] => Q.map((p, i) => ({ p, w: 1.5, rail: !end || i < Q.length - 1, air: end && i === Q.length - 1 }));
  alts.push({ name: 'banister', o: { from: 'dial', to: 'ribbon', weight: 0.35, skill: 0.2 }, road: pier, nodes: [{ p: onDial(8.5, -13), w: 4, slow: 0.96 }, { p: onDial(14.5, -6.5), w: 4, slow: 0.96 }, { p: onDial(19, -2.6), w: 4, jump: 'tap' }, { p: onDial(31, 0), w: 3 }, { p: onDial(45, 0), w: 1.3 }, { p: onDial(49, 0), w: 1.3 }, ...railway(coils[0]), ...nodes(landing, 4), ...railway(coils[1], true)] });
  // the other side: from the waterfall onto the underside of everything, round the outside of the ribbon and home on top of the bridge
  const o1 = new Pen([foot.p[0] + 5.2, foot.p[1], foot.p[2]], [0, 1, 0], [0, 0, 1], 2.6); // like an exit lane, so that the water stays the main road
  const drift = [4, 8].map((i): RouteNode => ({ p: [curl[i].p[0] + 5.2 * (i / 12) ** 1.5, curl[i].p[1], curl[i].p[2]], up: curl[i].up, w: 4 })), lower = o1.go(8, { turn: 12, w: 4 }).arc(18, { turn: 78, w: 5.5 }).cut(), sw = swing(o1, 42, arr(dir(24)), DOWN, 5.5), o2 = new Pen(last(sw).p, arr(dir(24)), [0, 1, 0], 5.5), meet = P.clone().addScaledVector(H, -10).setY(19);
  const belly = under(o2.reach(arr(meet), inYaw, 30, { w: 7 }).cut());
  // the paw: a lane peels off the hub, a hop onto the island in the middle of the ribbon, and the cat who lives there bats you over onto the bridge. The lob is high and slow, so that it does not save more than the others
  const isle: V3 = [C.x, 21, C.z], off = (d: number, left: number, h = 0): V3 => arr(hubStart.clone().addScaledVector(H, d).addScaledVector(L, left).setY(20 + h));
  const lane = new Pen(off(21, 4.2, 0.07), arr(H), [0, 1, 0], 3.5).bend(17, -48).bend(17, -22, { slope: 18, w: 4 }).mark({ air: true }).cut(), roof = under(bridge, 1), eave = last(under(brink, 1));
  const lob: V3[] = [[70.5, 31.5, -150.5], [62, 40.5, -151], [50, 45.5, -156.5], [38.8, 42.4, -160], [32.6, 37, -154], [29.9, 32.7, -145.4]], upon = roof.filter((x) => x.s > roof[0].s + 27);
  alts.push({ name: 'paw', o: { from: 'hub', to: 'home', weight: 0.3, skill: 0.35 }, road: lane, nodes: [{ p: off(8, 1.4), w: 4 }, { p: off(15, 3.2), w: 3.5 }, ...nodes(lane, 5, false), { p: [70.3, 21.7, -149.2], w: 4, air: true }, ...lob.slice(0, -1).map((q): RouteNode => ({ p: q, w: 4, air: true })), ...nodes(upon, 5), { p: eave.p, up: eave.up, w: 7, air: true }] });
  // paw prints run on from the hub over the ribbon to the bridge
  const chain = (S: Spot[], s: number): Spot[] => S.map((x) => ({ ...x, s: x.s - S[0].s + s })), s1 = last(hub).s, s2 = s1 + last(ribbon).s, s3 = s2 + last(bridge).s - bridge[0].s;
  return { isle, lane, lob, start, finish, screw, gate, flights, quay, T, onDial, pool, fall, river, blocks, hub, ribbon: chain(ribbon, s1), bridge: chain(bridge, s2), brink: chain(brink, s3), planet, onPlanet, C, P, E, R, H, L, O, end, inYaw, outYaw, alts, pad, high, pier, sill, sillAt: sB.s - 7.5, hatch, landing, coils, rail, drift, lower, sw, belly };
}
/** Swings the frame of a road straight over to another heading and up, whatever they are. */
function swing(pen: Pen, len: number, h: V3, u: V3, w: number): Spot[] { return pen.swing(len, h, u, w).cut(); }
export type Plan = ReturnType<typeof plan>;
