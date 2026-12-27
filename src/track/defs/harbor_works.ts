// FISHBONE HARBOR, part 4: FROSTY PAWS ICE & FISH (the hall, its belts and the ice chute), and the lighthouse.
import { Vector3 } from 'three';
import { clamp01, lerp, mod, smooth } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { grassTuft } from '../props/nature.ts';
import * as S from '../props/street.ts';
import { C, W, Way, flat, ghost, shiny, skin, through } from './harbor_paint.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0);

// ------------------------------------------------------------------------------------------------------------- the ice hall

/** Outer walls. Floor at 12, the loft and the way out at 20, roof at 34. The road comes in at x -244 (z 202), turns right on the ice, and leaves at z 58 (x -290). */
export const HALL = { x0: -244, x1: -322, xb: -262, z0: 58, zm: 150, z1: 240, y: 12, loft: 20, top: 34 } as const;
/** Fast belt on the left with its two presses, x and the z it runs between. */
export const BELT = { x: -305, w: 5, from: 168, to: 117, y: 12.45 } as const;
/** Belt that comes toward you, right across the ice: leap it. */
export const BACK = { from: 145, to: 125 } as const;
export const LIFT = { from: 116, to: 80 } as const;
/** The outside of the ice bend, from the door (0 degrees) round to the fast belt (90): `inward` from the face of the ice, `h` above the floor. */
export const onBend = (deg: number, inward = 0, h = 0): V3 => { const a = (deg * Math.PI) / 180; return [-262 - Math.sin(a) * (49.25 - inward), HALL.y + h, 159 + Math.cos(a) * (54.4 - inward)]; };
/** Which way something on it faces. */
export const bendYaw = (deg: number): number => { const a = (deg * Math.PI) / 180; return (Math.atan2(Math.sin(a) / 49.25, -Math.cos(a) / 54.4) * 180) / Math.PI; };
/** The sisal on it, in degrees. */
export const COLLAR = { from: 15, to: 81 } as const;
export const LOFT = new Way([-245, 20.06, 184.4], -90, 4).go(5).turn(26, 90, { step: 15 }).go(78.4, { w: 3.6 });

export function hall(k: TrackKit): void {
  const { x0, x1, xb, z0, zm, z1, y, loft, top } = HALL, H = top - y;
  // ground floor: ice where the road is, tiles beside it, all of it on a tall stone footing
  k.box(x0 - x1, 22, z1 - zm, { mat: 'quay', top: 'ice', at: [(x0 + x1) / 2, y - 22, (z1 + zm) / 2], world: true }); k.box(xb - x1, 22, zm - z0, { mat: 'quay', top: 'tiles', at: [(xb + x1) / 2, y - 22, (zm + z0) / 2], world: true }); k.box(17, 0.12, 40, { mat: 'ice', at: [-290, y, 130], world: true });
  const wall = { mat: 'hall', h: H, t: 1.4, y } as const;
  k.wall([x0, z1], [x0, zm], { ...wall, openings: [{ at: z1 - 202, w: 19, h: 10, frame: 'edge', frameW: 1 }, { at: z1 - 184.4, w: 10, y: loft - y, h: 8, frame: 'edge', frameW: 0.8 }] });
  k.wall([x1, z1], [x0, z1], wall); k.wall([x1, z0], [x1, z1], { ...wall, openings: [0, 1, 2, 3, 4].map((i) => ({ at: 24 + i * 22, w: 12, y: 11, h: 6, frame: 'white', frameW: 0.6 })) }); k.wall([x0, zm], [xb, zm], wall);
  k.wall([xb, zm], [xb, z0], { ...wall, openings: [0, 1, 2, 3].map((i) => ({ at: 12 + i * 22, w: 12, y: 13, h: 5, frame: 'white', frameW: 0.6 })) }); k.wall([xb, z0], [x1, z0], { ...wall, openings: [{ at: -290 - xb === 0 ? 28 : xb + 290, w: 17, y: loft - y, h: 12.6, frame: 'edge', frameW: 1 }] });
  // roof: sheds with a skylight each
  k.box(x0 - x1 + 2, 1, z1 - zm + 2, { mat: 'hall', id: 0.37, at: [(x0 + x1) / 2, top, (z1 + zm) / 2], world: true }); k.box(xb - x1 + 2, 1, zm - z0 + 2, { mat: 'hall', id: 0.37, at: [(xb + x1) / 2, top, (zm + z0) / 2], world: true });
  k.deco(() => {
    for (let i = 0; i < 6; i++) { const z = 72 + i * 28, X0 = z > zm - 6 ? x0 : xb, w = X0 - x1; k.add({ ...saw(w, 9, 24) }, { mat: 'hall', at: [(X0 + x1) / 2, top + 1, z], world: true }); k.box(w - 4, 6.4, 0.4, { mat: 'lamp', tint: '#bfe9ff', at: [(X0 + x1) / 2, top + 2.2, z - 11.6] }); }
    for (let z = z0 + 14; z < z1; z += 22) { const X0 = z > zm ? x0 : xb; for (const h of [0, 1.5]) k.box(X0 - x1, 0.3, 0.7, flat('#6f93ab', [(X0 + x1) / 2, top - 1.8 + h, z])); for (let x = x1 + 2.4, i = 0; x < X0; x += 4.8, i++) k.box(0.24, 4.8, 0.3, flat('#6f93ab', [x, top - 1.65, z], { rot: [0, 0, i & 1 ? 71 : -71] })); } // roof beams
  });
  for (const p of [[-262, 31, 214], [-300, 30, 205], [-305, 30, 160], [-285, 30, 128], [-292, 31, 88]] as V3[]) k.light(p, '#8fdcff', { radius: 42, intensity: 1.05 });
  sign(k); iceworks(k); packing(k); k.deco(() => { curtain(k, [-244.6, y, 202], 90, 18, 9.6); curtain(k, [-290, y + 8, 58.6], 0, 16, 12.2); curtain(k, [-244.6, loft, 184.4], 90, 9, 7.6); });
}
/** One tooth of a saw roof: steep glass toward -z. */
function saw(w: number, h: number, d: number) { const s = { p: [] as number[], n: [] as number[], uv: [] as number[], i: [] as number[] }; const x = w / 2, z = d / 2; const quad = (a: V3, b: V3, c: V3, e: V3, n: V3) => { const o = s.p.length / 3; for (const q of [a, b, c, e]) { s.p.push(...q); s.n.push(...n); s.uv.push(q[0], q[2]); } s.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }; const l = Math.hypot(h, d);
  quad([-x, 0, z], [x, 0, z], [x, h, -z], [-x, h, -z], [0, d / l, h / l]); quad([x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z], [0, 0, -1]); for (const q of LR) { const o = s.p.length / 3; for (const p of [[q * x, 0, z], [q * x, 0, -z], [q * x, h, -z]] as V3[]) { s.p.push(...p); s.n.push(q, 0, 0); s.uv.push(p[2], p[1]); } s.i.push(...(q > 0 ? [o, o + 1, o + 2] : [o, o + 2, o + 1])); } return s; }
/** Plastic strips in a doorway: run straight through. */
function curtain(k: TrackKit, at: V3, rot: number, w: number, h: number): void { k.group({ at, rot }, () => { const n = Math.round(w / 1.5); for (let i = 0; i < n; i++) k.box(1.7, h, 0.1, { mat: 'strip', at: [(i + 0.5) * (w / n) - w / 2, 0.15, (i & 1) * 0.16] }); }); }

function sign(k: TrackKit): void {
  k.group({ at: [-243, 27.4, 206], rot: 90 }, () => { k.box(46, 6.6, 0.8, flat(C.navy, [0, 0, 0])); k.box(47, 0.5, 1, flat(C.rope, [0, -0.2, 0])); k.box(47, 0.5, 1, flat(C.rope, [0, 6.4, 0])); k.sign({ at: [0, 3.4, 0.5], size: [44, 5], text: 'FROSTY PAWS  ICE & FISH', fg: '#d8f6ff', glow: 2.4 }); });
}

/** Where ice is stacked to be sent out: a wall of it to run on round the outside of the bend, and somebody's sculpture on the inside. */
function iceworks(k: TrackKit): void {
  const y = HALL.y, block = (x: number, h: number, z: number, rot: number, s: V3 = [6.4, 4.6, 4.6]) => k.box(s[0], s[1], s[2], { mat: 'iceBlock', at: [x, h, z], rot, round: 0.35 });
  // one smooth wall of ice close along the road, right up to the door: cats glide along its foot
  const face = Array.from({ length: 24 }, (_, i): [number, number] => { const p = onBend(i * 4); return [p[0], p[2]]; });
  k.extrude([[-244.7, 211.05], [-250, 212], [-256, 213], ...face, [-321.4, 156.2], [-321.4, HALL.z1 - 0.8], [-244.7, HALL.z1 - 0.8]], 9.2, { mat: 'iceBlock', at: [0, y + 4.6, 0], rot: [90, 0, 0] });
  for (const [a, back, n] of [[2, 4, 1], [12, 5.4, 2], [40, 4.6, 1], [64, 4.2, 1], [73, 4.4, 2], [84, 4.6, 1]]) for (let j = 0; j < n; j++) { const p = onBend(a, -back, 9.2 + j * 4.6); block(...p, bendYaw(a) + j * 7 - 3, [7.4, 4.6, 5]); }
  // and higher up on it, for everybody who would rather not touch the ice: sisal all the way round, let go of it over the belt
  const { from, to } = COLLAR; k.add(skin((u, v) => onBend(lerp(from, to, u), 0.4, lerp(1.9, 8.3, v)), 22, 1), { mat: 'sisal' });
  k.deco(() => {
    for (const h of [1.9, 8.3]) k.tube(Array.from({ length: 15 }, (_, i) => onBend(lerp(from, to, i / 14), 0.42, h)), 0.34, { mat: 'edge', sides: 6 }); for (const a of [from, to]) k.box(0.8, 7, 0.8, { mat: 'edgeRed', at: onBend(a, 0.36, 1.6), rot: bendYaw(a) });
    for (let a = from + 4; a < to - 9; a += 9.4) k.add(skin((u, v) => onBend(a + (1 - Math.abs(2 * v - 1)) * 4.4 + u * 3.6, 0.47, lerp(2.7, 7.5, v)), 2, 2), { mat: 'mark', tint: C.navy });
  });
  k.boostPad([-254.4, y + 0.02, 206], -89, { w: 5.6 }); k.sign({ at: onBend(40, 0.2, 10.7), rot: bendYaw(40), size: [13, 2.5], text: 'PLEASE SCRATCH THE WALL', icon: 'arrowR', fg: C.navy, bg: C.rope, border: C.navy, shape: 'round' });
  // the corner behind the sculpture is full as well, and slanted: out you go
  k.extrude([[-244.7, 176], [-262.6, 151.2], [-262.6, 149.6], [-244.7, 149.6]], 5.4, { mat: 'iceBlock', at: [0, y + 2.7, 0], rot: [90, 0, 0], surf: 'slick' }); k.sign({ at: [-258.55, y + 2.9, 157.05], rot: -54.2, size: [10.4, 2.3], text: 'EXIT THROUGH GIFT SHOP', icon: 'arrowL', fg: C.navy, bg: C.rope, border: C.navy, shape: 'round' });
  // a cat of ice: 9 high, not a very good likeness
  k.group({ at: [-256.5, y, 168], rot: 40 }, () => { const o = (p: V3, x: object = {}) => ({ mat: 'iceBlock', at: p, ...x }); k.box(11, 1.4, 11, o([0, 0, 0], { round: 0.4 })); k.ball(3.7, o([0, 4.6, -0.6], { scale: [1, 1.12, 1.1] })); k.ball(2.6, o([0, 9.6, 1.2], { scale: [1.12, 1, 1] })); for (const q of LR) { k.cone(1.1, 2.4, o([q * 1.6, 11.1, 1], { rot: [0, 0, -q * 14], sides: 5 })); k.cyl(1, 4.4, o([q * 1.5, 1.4, 2.8], { r2: 0.9 })); k.ball(0.34, { ...flat(C.navy, [q * 1, 10, 3.6]), solid: false }); } k.tube([[1.5, 2.2, -4], [4.6, 2.4, -3.4], [5, 4.6, -1], [4.2, 5.8, 0]], 0.75, { mat: 'iceBlock' }); });
}

/** The packing line: two belts, a lift, two presses, and a loft above it all. */
function packing(k: TrackKit): void {
  const { y, loft } = HALL, X = -290;
  // fast belt, a hand's breadth above the floor
  const bl = BELT.from - BELT.to, bz = (BELT.from + BELT.to) / 2; k.box(BELT.w * 2, 0.5, bl, { mat: 'body', top: 'beltGo', at: [BELT.x, y, bz] }); k.wedge(BELT.w * 2, 0.5, 3, { ...flat(C.rope, [BELT.x, y, BELT.from + 1.5]), rot: 180 });
  k.box(0.7, 1.1, bl, { ...shiny(C.steel, [BELT.x - BELT.w - 0.35, y, bz]), surf: 'slick' });
  // the one that comes at you
  const cl = BACK.from - BACK.to, cz = (BACK.from + BACK.to) / 2; k.box(17, 0.45, cl, { mat: 'body', top: 'beltBack', at: [X, y, cz], uvRot: 180 }); for (const e of [BACK.from + 0.5, BACK.to - 0.5]) k.wedge(17, 0.42, 1, { ...flat(C.rope, [X, y, e]), rot: e > cz ? 180 : 0 });
  // the lift: a sorting belt up to the chute, wide at the foot to take in the fast lane as well, and the landing
  const L = LIFT.from - LIFT.to, left = (z: number) => lerp(BELT.x - BELT.w, X - 9.4, smooth((LIFT.from - z) / 25)), lx = (z: number) => y + ((LIFT.from - z) / L) * (loft - y); const at = (u: number, v: number, dy = 0): V3 => { const z = lerp(LIFT.from, LIFT.to, v); return [lerp(left(z), X + 9.4, u), lx(z) + dy, z]; };
  k.add(skin((u, v) => at(u, v), 7, 14), { mat: 'beltLift' }); k.add(skin((u, v) => [left(lerp(LIFT.from, LIFT.to, v)) - 0.5, lerp(y - 0.5, lx(lerp(LIFT.from, LIFT.to, v)) + 1.5, u), lerp(LIFT.from, LIFT.to, v)], 1, 14, true), { mat: 'slick', tint: C.teal }); k.add(skin((u, v) => [left(lerp(LIFT.from, LIFT.to, v)), lerp(y - 0.5, lx(lerp(LIFT.from, LIFT.to, v)) + 1.5, u), lerp(LIFT.from, LIFT.to, v)], 1, 14), { mat: 'slick', tint: C.teal });
  for (const q of [0, 1]) k.tube(Array.from({ length: 11 }, (_, i): V3 => at(q, i / 10, 1.5)).map(([x, h, z]): V3 => [x + (q ? 0.3 : -0.25), h, z]), 0.42, { ...shiny(C.rope, [0, 0, 0]), sides: 6 }); k.add(rampSide(L, loft - y + 1.4, 1.4), { ...shiny(C.steel, [X + 9.7, y, (LIFT.from + LIFT.to) / 2]), rot: 180 });
  k.box(HALL.xb - HALL.x1 - 1, loft - y, LIFT.to - HALL.z0, { mat: 'tiles', at: [(HALL.xb + HALL.x1) / 2, y, (LIFT.to + HALL.z0) / 2], world: true }); k.box(17, 0.1, LIFT.to - HALL.z0 + 1, { mat: 'ice', at: [X, loft, (LIFT.to + HALL.z0) / 2 - 0.5], world: true });
  for (const [x, z, door] of [[-321.4, 79, -297.4], [-262.6, 79.8, -282.6]]) k.extrude([[x, z], ...(x > X ? [[-271.6, 79.8]] as [number, number][] : []), [door, HALL.z0 + 1.2], [door, HALL.z0 + 0.6], [x, HALL.z0 + 0.6]], 10.5, { mat: 'iceBlock', at: [0, loft + 5.25, 0], rot: [90, 0, 0], surf: 'slick' }); // corners filled with ice: the door is the only way, and whoever leaves the loft slides into it
  // between the two lanes: a rail with a soft nose. Machines and stacks close the floor on both sides, so that there is nowhere wrong to go
  k.box(1, 1.2, 38, { ...shiny(C.rope, [-299.2, y, 134]), surf: 'slick' }); k.wedge(1, 1.2, 4, { ...shiny(C.red, [-299.2, y, 155]), surf: 'slick', rot: 180 }); // a nose that lets cats slide off to either side
  k.extrude([[-262.85, 134], [-280.35, 118.5], [-280.35, 78.5], [-262.85, 78.5]], 7, { mat: 'tiles', at: [0, y + 3.5, 0], rot: [90, 0, 0], world: true, tint: '#cfe2ea' }); k.sign({ at: [-272, y + 3.6, 126.55], rot: -41.5, size: [14, 3], text: 'EVERYBODY FALLS HERE', icon: 'arrowL', fg: C.navy, bg: C.rope, border: C.navy, shape: 'round' }); // slanted: out you go
  for (let i = 0; i < 4; i++) S.crate(k, [-278.6, y, 147 - i * 5.4], { scale: 0.5, icon: 'fish', rot: i * 5 - 12, fill: i % 2 ? 'fish' : undefined, seed: i });
  const edge = Array.from({ length: 13 }, (_, i): [number, number] => { const z = lerp(LIFT.from + 0.2, LIFT.to, i / 12); return [left(z) - 0.55, z]; });
  k.extrude([[-321.4, 120], [-310.7, 120], ...edge, [-321.4, LIFT.to]], 7, { ...shiny(C.teal, [0, y + 3.5, 0]), rot: [90, 0, 0] }); k.box(10.8, 3.4, 40, shiny('#3d7f8f', [-316, y, 138]));
  k.deco(() => { [[117.6, 2.6], [112.6, 2.2], [107.4, 1.7], [102, 1.1]].forEach(([z, s], i) => { const x = Math.max(-310.7, left(z) - 0.55), low = Math.max(y + 1.1, lx(z) + 1.5), slope = (left(z - 0.5) - left(z + 0.5)); k.group({ at: [x, (low + y + 7) / 2, z], rot: (Math.atan2(1, slope) * 180) / Math.PI }, () => { k.cyl(s / 2, 0.4, { ...shiny(C.rope, [1.3, 0, 0]), rot: [90, 0, 0], sides: 14 }); k.box(2, s * 0.5, 0.2, { mat: 'lamp', tint: i % 2 ? '#8ff0c0' : '#ffc06a', at: [-1.2, -s * 0.25, 0.05] }); }); }); });
  [143, 127].forEach((z, i) => { k.boostPad([BELT.x - 2.7, BELT.y, z], 180, { w: 3.6, l: 4.4 }); press(k, BELT.x - 2.7, z, i * 0.55, i); }); // the boost is under the stamp. Of course it is
  k.boostPad([-302.6, y, 113.6], 172, { w: 4.4 }); k.boostPad([-301.8, y + 0.02, 176.6], 190, { w: 8.4 });
  // the loft: from the upper window along the wall to the top of the lift
  k.road(LOFT.pts, { mat: 'grate', side: 'edge', thick: 0.5, curb: 'edge', curbH: 0.12, curbW: 0.4 }); k.deco(() => { for (const z of [150, 128, 106, 84]) for (const q of LR) k.cyl(0.18, HALL.top - loft, shiny(C.steel, [-276 + q * 4, loft, z], { sides: 5 })); for (const a of [0.4, 1.05]) for (const R of [21.6, 30.4]) k.cyl(0.18, HALL.top - loft, shiny(C.steel, [-250 - Math.sin(a) * R, loft, 158.4 + Math.cos(a) * R], { sides: 5 })); });
}
/** Side cheek of the lift: a slab whose top climbs with it. */
function rampSide(L: number, h: number, h0: number) { const s = { p: [] as number[], n: [] as number[], uv: [] as number[], i: [] as number[] }; const t = 0.35, z = L / 2; const P: [number, number][] = [[-z, 0], [z, 0], [z, h], [-z, h0]]; for (const q of LR) { const o = s.p.length / 3; for (const [a, b] of P) { s.p.push(q * t, b, a); s.n.push(q, 0, 0); s.uv.push(a, b); } s.i.push(...(q > 0 ? [o, o + 2, o + 1, o, o + 3, o + 2] : [o, o + 1, o + 2, o, o + 2, o + 3])); } const o = s.p.length / 3; for (const [x, a, b] of [[-t, -z, h0], [t, -z, h0], [t, z, h], [-t, z, h]]) { s.p.push(x, b, a); s.n.push(0, 1, 0); s.uv.push(x, a); } s.i.push(o, o + 2, o + 1, o, o + 3, o + 2); return s; }

/** Labels everything it hits. Down with a bang, up slowly; one half of the belt each, never both at once. */
const PERIOD = 1.8, DOWN = 0.12, HOLD = 0.2;
function press(k: TrackKit, x: number, z: number, phase: number, i: number): void {
  const y = BELT.y, lift = (t: number): number => { const u = mod(t + phase, PERIOD) / PERIOD; return u < DOWN ? 1 - (u / DOWN) ** 2 : u < DOWN + HOLD ? 0 : smooth((u - DOWN - HOLD) / (1 - DOWN - HOLD - 0.12)); };
  k.mover(`press${i}`, { solid: false, motion: (t, p, q) => { p.set(x, y + 0.25 + clamp01(lift(t)) * 5.6, z); q.identity(); }, hazard: { kind: 'squash', radius: 2, offset: [0, 0.6, 0], when: (t) => lift(t) < 0.42 }, build: () => {
    k.box(4.4, 1.5, 5, shiny(C.red, [0, 0.35, 0])); k.box(4.1, 0.4, 4.7, flat(C.cream, [0, 0, 0])); k.cyl(0.8, 9, shiny(C.steel, [0, 1.8, 0], { sides: 10 })); k.sign({ at: [0, 1.1, 2.54], size: [4, 1.3], text: 'STAMP', fg: C.cream });
  } });
  k.deco(() => { for (const q of LR) k.box(0.8, 9.6, 1.6, shiny(C.iron, [BELT.x + q * 5.75, HALL.y, z])); k.box(12.6, 2.2, 3.4, shiny(C.iron, [BELT.x, HALL.y + 9.4, z])); for (const e of LR) k.box(4.4, 0.06, 0.8, { mat: 'warn', at: [x, y, z + e * 3] }); }); for (const q of LR) k.cyl(0.42, 9.6, { mat: '', only: 'collision', surf: 'slick', at: [BELT.x + q * 5.75, HALL.y, z], sides: 8 }); // round: whoever clips one is turned aside, not stopped
  k.zone('trigger', [BELT.x, y + 3, z + 3], [12, 8, 22], { name: 'sfx:knockMetal', when: (t) => lift(t) === 0 });
  k.sign({ at: [BELT.x, HALL.y + 10.5, z + 1.75], size: [11, 1.8], text: i ? 'DELICIOUS' : 'FRAGILE', fg: C.cream });
}

// ------------------------------------------------------------------------------------------------------------- the ice chute

export const CHUTE = new Way([-290, 20.05, 59], 180, 8).go(5, { w: 8 }).go(14, { y: 17.4, soft: 0.5 }).turn(40, 90, { y: 3.7, soft: 0.24, bank: 7, step: 9 }).go(5);
export function chute(k: TrackKit): void {
  // a bobsleigh run: flat in the middle, curling up at the sides
  const prof = (w: number, d = 0): [number, number][] => Array.from({ length: 13 }, (_, i): [number, number] => { const t = i / 6 - 1, a = Math.abs(t); return [t * (w + d * 0.6), Math.max(0, a - 0.45) ** 1.7 * 9.4 - d]; });
  k.wedge(18.4, 1.55, 8, { mat: 'ice', at: [-241.2, 2.12, 0], rot: -90 }); // spills out over the rock
  k.sweep(CHUTE.pts, (f) => prof(f.w + 2), { mat: 'ice' }); k.sweep(CHUTE.pts, (f) => prof(f.w + 2, 0.7).reverse(), { mat: 'paint', tint: '#a9d5e6', surf: 'slick' });
  for (const q of LR) k.tube(CHUTE.pts.map((b): V3 => { const i = CHUTE.pts.indexOf(b), a = CHUTE.pts[Math.max(0, i - 1)].p, c = CHUTE.pts[Math.min(CHUTE.pts.length - 1, i + 1)].p, l = Math.hypot(c[0] - a[0], c[2] - a[2]); return [b.p[0] - ((c[2] - a[2]) / l) * q * (b.w + 2), b.p[1] + 3.45 - 0.3, b.p[2] + ((c[0] - a[0]) / l) * q * (b.w + 2)]; }), 0.45, { mat: 'edge', solid: false, sides: 6 });
  k.deco(() => CHUTE.pts.forEach((b, i) => { if (i < 3 || i % 2) return; for (const q of LR) k.tube([[b.p[0] + q * 5, b.p[1] - 2, b.p[2] + q * 2], [b.p[0] + q * 7.5, W - 1, b.p[2] + q * 3]], 0.5, flat(C.bark, [0, 0, 0], { sides: 6, straight: true })); k.tube([[b.p[0] - 6.6, lerp(W, b.p[1], 0.35), b.p[2] - 2.6], [b.p[0] + 6.6, lerp(W, b.p[1], 0.35), b.p[2] + 2.6]], 0.35, flat(C.bark, [0, 0, 0], { sides: 6, straight: true })); }));
}

// -------------------------------------------------------------------------------------------------------------- the lighthouse

/** Tower axis, the ramp's radius, and the heights of its foot and top. One full turn to the left. */
export const TOWER = { x: -195, z: -22, R: 22, r: 16.2, y0: 2, y1: 34 } as const;
export const ROCK = new Way([-246, 2.1, 0.5], 90, 9.4).go(41, { w: 8 });
export const RAMP = new Way([-205, 2.1, 0], 90, 8).go(10, { w: 6.3 }).turn(TOWER.R, -360, { y: TOWER.y1, w: 6, bank: -5, soft: 0.1, step: 10 }).go(14, { y: 35.2, w: 6.4, step: 4 });
/** The keeper's scratching post: two climbs, right beside the road. `x` = where paws meet rope, `y` = top. */
export const POSTS = [{ x: -214.5, y: 17.5, z: 13.4 }, { x: -199.5, y: 35, z: 14.4 }] as const;
/** From the top of the keeper's post to the quay by wire: level for the first few units, so that cats catch it by running off the edge. */
export const ZIP: V3[] = [[-188.5, 35.2, 14.2], [-175, 35.1, 14.2], [-160, 31.4, 13.8], [-134, 19.6, 12.8], [-106, 9.4, 11.2], [-88, 4, 9.6], [-78, 2.2, 8.8]];
/** Floor of the upper gallery, height of the lamp, and how steeply the low beam looks down. */
const TOP = 64, LAMP = 71, LOW = 28;

/** `zip` = with the keeper's wires down to the quay. */
export function lighthouse(k: TrackKit, o: { zip?: boolean } = {}): void {
  const { x, z, r } = TOWER;
  // the rock: a flat top the road crosses, too steep everywhere else
  k.add(island(-206, -20, 47, 44, 2), { mat: 'crag', top: 'stoneway', world: true });
  k.road(ROCK.pts, { mat: 'flags', side: 'edge', thick: 0.3, curb: 'edge', curbH: 0.05, curbW: 0.7 }); k.road(RAMP.pts, { mat: 'flags', side: 'stone', thick: 1.6, curb: 'edgeRed', curbH: 0.9, curbW: 0.8 });
  // the tower: striped up to the balcony, wound with rope above it (it is a scratching post, after all), striped again up to the lantern
  k.group({ at: [x, 0, z] }, () => {
    const bands = ['#fff6e8', '#dd5540']; for (let i = 0; i < 6; i++) k.cyl(r, 6.2, { mat: 'plaster', tint: bands[i & 1], at: [0, -2 + i * 6.2, 0], sides: 40, open: true, surf: 'slick' });
    k.lathe([[r, 35.2], [r + 1.4, 36.6], [r + 1.4, 38], [0.1, 38]], { ...flat(C.white, [0, 0, 0]), sides: 40 }); k.lathe([[12.4, 38], [12.8, 38.6], [12.8, 40], [12.3, 40.6]], { ...flat(C.red, [0, 0, 0]), sides: 32 });
    k.lathe(Array.from({ length: 29 }, (_, i): [number, number] => [12.3 - i * 0.055 + (i & 1 ? 0.28 : 0), 40.4 + i * 0.4]), { mat: 'sisal', at: [0, 0, 0], sides: 36 }); k.lathe([[10.8, 51.4], [11.2, 51.9], [11.2, 53.1], [10.6, 53.7]], { ...flat(C.red, [0, 0, 0]), sides: 32 });
    k.cyl(10.6, 5, { mat: 'plaster', tint: bands[0], at: [0, 53.6, 0], r2: 10, sides: 36, open: true }); k.cyl(10, 5.4, { mat: 'plaster', tint: bands[1], at: [0, 58.6, 0], r2: 9.4, sides: 36, open: true });
    k.group({ at: [0, TOP - 38 * 0.8, 0], scale: 0.8 }, () => {
      k.lathe([[11.8, 38], [14.4, 39.6], [14.4, 41], [0.1, 41]], { ...flat(C.white, [0, 0, 0]), sides: 36 }); k.lathe([[9.6, 41], [9.6, 43], [9.9, 43.2]], { ...flat(C.red, [0, 0, 0]), sides: 28 }); k.cyl(9.2, 8, { mat: 'pane', at: [0, 43, 0], sides: 24, open: true }); k.lathe([[11.4, 51], [10.8, 52], [8.6, 55], [5, 57.6], [1.6, 58.6], [0.8, 59.2], [0.8, 60], [1.4, 60.6], [1.4, 61.4], [0.05, 62.2]], { ...flat(C.red, [0, 0, 0]), sides: 28 }); k.lathe([[0.1, 51], [11.4, 51]], { ...flat(C.white, [0, 0, 0]), sides: 28 });
      k.deco(() => { for (let i = 0; i < 12; i++) k.group({ rot: i * 30 }, () => k.box(0.5, 8, 0.5, flat(C.white, [0, 43, 9.3]))); k.lathe([[0.3, 41], [2.4, 42.4], [3.6, 46], [2.4, 49.4], [0.3, 50.6]], { mat: 'lamp', tint: '#ffe6a0', at: [0, 0, 0], sides: 16 }); for (let i = 0; i < 24; i++) k.group({ rot: i * 15 }, () => k.box(0.28, 2.6, 0.28, flat(C.white, [0, 41, 14]))); k.torus(14, 0.26, flat(C.white, [0, 43.6, 0], { seg: 48, sides: 5 })); k.box(9, 0.6, 0.6, flat(C.white, [14, 42, 8])); });
    });
    k.deco(() => { for (let i = 0; i < 24; i++) k.group({ rot: i * 15 }, () => k.box(0.24, 2, 0.24, flat(C.white, [0, 38, r + 1]))); k.torus(r + 1, 0.2, flat(C.white, [0, 40, 0], { seg: 48, sides: 5 })); for (let i = 0; i < 3; i++) k.group({ rot: 60 + i * 120 }, () => { k.box(2.4, 3.4, 0.5, { mat: 'lamp', tint: '#ffd27a', at: [0, 55, 10.2] }); k.box(3.2, 0.5, 0.9, flat(C.white, [0, 54.6, 10.3])); }); });
    k.light([0, 46, 0], '#ffe2a0', { radius: 46, intensity: 1.1 });
  });
  // two beams: one looks out to sea, the other sweeps low over the harbour, right through whoever is gliding home
  k.mover('beam', { solid: false, motion: (t, p, q) => { p.set(x, LAMP, z); q.setFromAxisAngle(UP, -t * 0.8); }, build: () => { for (const [turn, down] of [[0, 3], [180, LOW]]) k.group({ rot: [down, turn, 0] }, () => { k.cyl(17, 210, { mat: 'beam', at: [0, 0, 210], rot: [-90, 0, 0], r2: 2.2, open: true, sides: 20 }); k.cyl(9, 210, { mat: 'beam', at: [0, 0, 210], rot: [-90, 0, 0], r2: 1.4, open: true, sides: 14 }); }); for (const q of LR) k.ball(1, flat('#3a2450', [0, -0.6, q * 2.7], { scale: [0.5, 2.3, 0.34], seg: 10 })); /* it is an eye */ const far = (LAMP - W) / Math.tan((LOW * Math.PI) / 180); k.cyl(12, 0.1, { mat: 'beam', at: [0, W + 0.4 - LAMP, -far], scale: [1, 1, 2], sides: 28 }); } });
  // the keeper's toy, swinging from the gallery
  k.mover('pompom', { solid: false, castShadow: false, motion: (t, p, q) => { const a = Math.sin(t * 1.3) * 0.16; p.set(x + 14.8, TOP + 1.4, z + 11.6); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => { k.cyl(0.14, 17, flat(C.dark, [0, -17, 0], { sides: 5 })); k.ball(2.3, flat(C.coral, [0, -18.8, 0], { squash: 1 } as object)); k.ball(2.36, { mat: 'cloth', tint: C.red, at: [0, -18.8, 0], scale: [1, 0.55, 1] }); for (const q of LR) k.tube([[0, -20.6, 0], [q * 0.8, -22.4, 0.3], [q * 0.5, -24, 0]], 0.22, flat(C.rope, [0, 0, 0], { sides: 5 })); } });
  gallery(k); posts(k); stacks(k); if (o.zip === false) return; for (const q of [-1, 0, 1]) k.rail(ZIP.map(([x, y, z], i): V3 => [x, y, z + q * lerp(1.9, 1.2, i / 6)]), { mat: 'edge', r: 0.17, sides: 5 }); // three wires side by side: whoever runs off the edge catches one
  const e = ZIP[ZIP.length - 1]; k.deco(() => { k.box(1, 9, 1, flat(C.red, [e[0], 0, 13])); k.box(0.8, 0.8, 6.4, flat(C.red, [e[0], e[1] - 0.8, 10.2])); for (const i of [2, 3, 4, 5]) k.box(0.3, 0.3, 3.4, flat(C.iron, [ZIP[i][0], ZIP[i][1] - 0.45, ZIP[i][2]])); for (const q of LR) k.box(0.6, 4.6, 0.6, flat(C.red, [ZIP[0][0] + 1.8, 35, ZIP[0][2] + q * 3.4], { id: 0.38 })); k.box(0.6, 0.6, 7.4, flat(C.red, [ZIP[0][0] + 1.8, 39.2, ZIP[0][2]], { id: 0.38 })); });
}

/** The keeper's house winds round the foot of the tower: the first half of the climb is indoors, with windows. */
function gallery(k: TrackKit): void {
  const P = RAMP.pts.filter((_, i) => i >= 4 && i <= 18), n = P.length; // from about 20 to 165 degrees
  const ring = (b: Way['pts'][number], rad: number): [number, number] => { const dx = b.p[0] - TOWER.x, dz = b.p[2] - TOWER.z, l = Math.hypot(dx, dz); return [TOWER.x + (dx / l) * rad, TOWER.z + (dz / l) * rad]; }; const at = (u: number) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i; return { p: P[i].p.map((v, j) => lerp(v, P[i + 1].p[j], t)) as V3, w: 6 }; };
  const sheet = (r0: number, h0: number | null, r1: number, h1: number, flip: boolean, nu = 42) => skin((u, v) => { const b = at(u), [x, z] = ring(b, lerp(r0, r1, v)), a = h0 === null ? -1 : b.p[1] + h0; return [x, lerp(a, b.p[1] + h1, v), z]; }, nu, 1, flip);
  k.add(sheet(29.2, null, 29.2, 8, false), { mat: 'plaster', tint: '#f7e3c4', surf: 'slick' }); k.add(sheet(28.4, null, 28.4, 8, true), { mat: 'plaster', tint: '#f3c79a', surf: 'slick' }); // outside, inside
  k.add(sheet(31, 7.4, 16, 12.4, false), { mat: 'roof', surf: 'slick' }); k.add(sheet(31, 7, 16, 9.4, true), flat('#c98d6a', [0, 0, 0])); // roof over it, ceiling
  k.deco(() => { for (let i = 0; i < 7; i++) { const b = at((i + 0.55) / 7), dx = b.p[0] - TOWER.x, dz = b.p[2] - TOWER.z, yaw = (Math.atan2(dx, dz) * 180) / Math.PI; for (const [rad, turn] of [[29.3, 0], [28.3, 180]] as const) { const [x, z] = ring(b, rad); k.group({ at: [x, b.p[1] + 2.4, z], rot: yaw + turn }, () => { k.box(4, 4.2, 0.2, { mat: 'lamp', tint: turn ? '#ffd2a0' : '#ffc870', at: [0, 0, 0] }); k.box(4.8, 0.5, 0.6, flat(C.white, [0, -0.4, 0])); k.box(0.3, 4.2, 0.4, flat(C.white, [0, 0, 0])); k.box(4.2, 0.3, 0.4, flat(C.white, [0, 2, 0])); for (const q of LR) k.box(0.5, 4.8, 0.5, flat(C.white, [q * 2.2, -0.2, 0])); }); } } });
  // everybody who ever kept this light, between the windows
  ([['cat', 'KEEPER I'], ['cat', 'KEEPER II'], ['fish', 'LUNCH']] as const).forEach(([icon, text], i) => { const b = at([2, 3, 4][i] / 7 + 0.004), [x, z] = ring(b, 28.2); k.group({ at: [x, b.p[1] + 3.5, z], rot: (Math.atan2(TOWER.x - b.p[0], TOWER.z - b.p[2]) * 180) / Math.PI }, () => { k.box(2.7, 3.3, 0.2, flat(C.honey, [0, 0, 0], ghost)); k.sign({ at: [0, 1.95, 0.14], size: [2.2, 2.2], icon, fg: i === 1 ? C.dark : '#c8743c', bg: '#dff0ea' }); k.sign({ at: [0, 0.5, 0.14], size: [2.3, 0.6], text, fg: C.dark, bg: C.cream }); }); });
  for (const u of [0.15, 0.5, 0.85]) { const b = at(u); k.light([b.p[0], b.p[1] + 6.4, b.p[2]], '#ffbf78', { radius: 18, intensity: 1.1 }); }
  for (const u of [0, 1]) { const b = at(u); for (const rad of [28.8, 16.4]) { const [x, z] = ring(b, rad); k.box(1.4, 9.4, 1.4, { ...flat(C.white, [x, b.p[1] - 1, z]), surf: 'slick' }); } } // doorposts
  // nobody walks past the lighthouse: a gable over the entrance (and nothing to stand on above it), a cellar wall where the space under the road would be open
  const door = at(0), end = at(1), turn = (b: { p: V3 }): number => (Math.atan2(b.p[0] - TOWER.x, b.p[2] - TOWER.z) * 180) / Math.PI;
  k.group({ at: [ring(door, 23)[0], door.p[1] + 8.1, ring(door, 23)[1]], rot: turn(door) - 90 }, () => { k.box(14.4, 5.4, 0.9, { ...flat(C.cream, [0, 0, 0]), surf: 'slick' }); k.box(15.2, 0.7, 1.4, flat(C.red, [0, 5.3, 0], ghost)); k.sign({ at: [0.3, 2.65, 0.56], size: [10.4, 4.4], text: 'WIPE YOUR\nPAWS', fg: C.cream, bg: C.navy, border: C.rope }); k.blocker(15, 9, 0.9, { at: [0, 5.4, 0] }); });
  k.group({ at: [ring(end, 22.8)[0], -1, ring(end, 22.8)[1]], rot: turn(end) - 90 }, () => { k.box(13.2, end.p[1] - 0.4, 0.8, { mat: 'plaster', tint: '#f7e3c4', at: [0, 0, 0], surf: 'slick' }); k.box(4.6, 7.4, 0.4, flat(C.red, [0, 3, -0.45], ghost)); k.ball(0.35, shiny(C.rope, [1.6, 6.4, -0.8], ghost)); k.sign({ at: [0, 12.2, -0.56], rot: 180, size: [8.4, 3], text: 'CELLAR.\nNO TREATS.', fg: C.dark, bg: C.cream, border: C.red }); });
}

/** A cat tree fit for a lighthouse keeper. The first post turns its face to whoever comes out of the chute; the balustrade is for zoomies. */
function posts(k: TrackKit): void {
  const [a, b] = POSTS, h = a.y - 3; const body = (P: [number, number][], y0: number, y1: number, o: Prim): void => { k.extrude(P, y1 - y0, { ...o, at: [0, (y0 + y1) / 2, 0], rot: [90, 0, 0], surf: 'slick' }); };
  const slab = (x0: number, x1: number, y: number, z: number, w: number) => { k.box(x1 - x0, 1, w, { mat: 'carpet', at: [(x0 + x1) / 2, y - 1, z] }); k.box(x1 - x0 + 0.3, 0.4, w + 0.3, flat(C.rope, [(x0 + x1) / 2, y - 0.9, z], ghost)); };
  k.group({ at: [a.x, 0, a.z], rot: -24 }, () => { k.box(8, h, 11.3, { mat: 'sisal', at: [4.05, 2, -0.75] }); k.box(9.4, 1, 11.7, { mat: 'carpet', at: [4.7, a.y - 1.02, -0.75] }); k.sign({ at: [-0.1, 12.4, -0.75], rot: -90, size: [6, 2], text: 'KEEPER ONLY', fg: C.cream, bg: C.red, border: C.cream, shape: 'round' }); });
  slab(a.x + 3.4, b.x + 0.5, a.y, 14, 10.6); for (const [z, x0] of [[8.4, a.x + 5.4], [19.6, a.x + 5.4]]) { k.box(b.x - x0, 1.6, 0.6, { ...flat(C.white, [(b.x + x0) / 2, a.y, z]), surf: 'slick' }); k.box(b.x - x0 + 0.4, 0.4, 0.9, flat(C.rope, [(b.x + x0) / 2, a.y + 1.6, z], ghost));
    // a balcony with a cat net, as every keeper of cats knows it. Without it they glide from here over the rocks and miss the best part
    k.box(b.x - x0, 10.2, 0.12, { mat: 'net', at: [(b.x + x0) / 2, a.y + 1.9, z], solid: false }); k.box(0.7, 12.4, 0.7, flat(C.red, [x0, a.y, z], ghost)); k.ball(0.55, flat(C.red, [x0, a.y + 12.7, z], ghost)); k.box(b.x - x0, 0.3, 0.3, flat(C.rope, [(b.x + x0) / 2, a.y + 12, z], ghost)); k.blocker(b.x - x0 + 0.6, 18, 0.6, { at: [(b.x + x0) / 2, a.y, z] }); body(z < 14 ? [[b.x - 0.9, 8.1], [b.x - 0.9, 8.6], [b.x + 0.2, 9.7], [b.x + 0.9, 9.7], [b.x + 0.9, 8.1]] : [[b.x - 0.8, 19.9], [b.x - 0.8, 19.4], [b.x + 0.2, 18.6], [b.x + 0.9, 18.6], [b.x + 0.9, 19.9]], a.y, b.y - 1, { mat: 'paint', tint: C.white }); } // slanted corners turn a cat towards the post; no bigger, or whoever comes up the first post at full speed runs into them
  k.box(8, b.y - a.y - 1, 9.6, { mat: 'sisal', at: [b.x + 4.1, a.y, b.z] }); k.box(8, h, 9.6, { mat: 'plaster', tint: C.cream, at: [b.x + 4.1, 2, b.z], surf: 'slick' }); slab(b.x, b.x + 13.6, b.y, b.z - 0.7, 11.4); k.box(2, b.y - 3, 2, flat(C.honey, [b.x + 12.4, 2, b.z + 3]));
  k.deco(() => { k.tube([[a.x + 9, a.y - 0.6, 7.9], [a.x + 9, a.y - 7, 7.9]], 0.09, flat(C.dark, [0, 0, 0], { sides: 4 })); k.ball(1.1, shiny(C.red, [a.x + 9, a.y - 8, 7.9])); });
  // whoever misses the post slides along the wall of the shed under the balcony and a low garden wall, back on to the ramp: no pocket to get caught in
  body([[-212.2, 9.1], [-199.4, 9.35], [-199.4, 19.2], [-209.1, 21], [-205.3, 12.3]], 1.9, a.y - 1.05, { mat: 'plaster', tint: '#f7e3c4' });
  body([...WALL, [-180.2, 5.5], [-181.5, 9.5], [-183, 18.5], [-187, 21], [-193, 19], [-195, 14], [-212, 10.4]], 1.9, 5, { mat: 'plaster', tint: C.white }); k.tube(WALL.map(([x, z]): V3 => [x, 5.05, z + 0.25]), 0.34, flat(C.red, [0, 0, 0], { sides: 6, solid: false }));
  k.group({ at: [-203.4, 7.6, 9.1] }, () => { k.box(3.8, 4.4, 0.3, flat(C.red, [0, 0, 0], ghost)); k.box(3, 3.6, 0.5, { mat: 'lamp', tint: '#ffc98a', at: [0, 0.4, 0], solid: false }); k.box(0.25, 3.6, 0.6, flat(C.red, [0, 0.4, 0], ghost)); });
  // the terrace between the wall and the rocks: his herb garden
  k.box(3.6, 0.3, 12, flat('#8a6248', [-189.4, 4.86, 12.8], ghost)); for (const [x, z, h] of [[-190.9, 8.9, 1.9], [-187.7, 7.3, 1.7], [-187.8, 9.8, 2.6], [-190.7, 11.6, 2.4], [-188.2, 12.6, 2.8], [-190.4, 14.6, 2.6], [-188.6, 16.4, 2.4], [-190.6, 17.6, 2.8]]) grassTuft(k, [x, 5, z], { h, color: '#8dbf74' });
  k.sign({ at: [-188.9, 7.9, 8.6], rot: -114, size: [4, 2.2], text: 'DO NOT ROLL\nIN THE CATNIP', fg: C.navy, bg: C.cream, border: C.moss }); k.box(0.4, 3, 0.3, flat(C.wood, [-188.7, 5, 8.7], ghost)); fence(k, [[-192, 19.4], [-187.4, 20.4]], 5, 8);
  // the open side of the balcony, and a rope along the rim of the rock: it leads whoever comes off the ice too wide to the post
  fence(k, [[-209.1, 19.6], [-216.3, 18.1]], a.y, 8, a.y, true); fence(k, [[-247, 10.9], [-238.5, 10.6], [-231, 15.4], [-222.5, 18.8], [-216.3, 18.1]], 2, 5, W - 1);
}
/** Road side of the keeper's garden wall: from the first post to the gate, hidden behind the ramp's curb. */
const WALL: [number, number][] = [[-211.6, 7.85], [-204.9, 7.9], [-200, 7.57], [-195, 6.8], [-190.03, 6.32], [-185.2, 5], [-182, 3.52]];
/** White posts and yellow ropes with an invisible wall `h` high. `foot` = where the posts begin; `tied` = the ropes start at a post that is there already. */
function fence(k: TrackKit, P: [number, number][], y: number, h: number, foot = y, tied = false): void {
  const post = (x: number, z: number): void => { k.box(0.5, y + 2.6 - foot, 0.5, flat(C.white, [x, foot, z], ghost)); k.ball(0.42, flat(C.red, [x, y + 2.75, z], ghost)); };
  for (let i = 0; i + 1 < P.length; i++) { const [[x0, z0], [x1, z1]] = [P[i], P[i + 1]], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4.2)), at = (u: number, up: number): V3 => [lerp(x0, x1, u), y + up, lerp(z0, z1, u)];
    k.blocker(L + 0.3, h, 0.3, { at: at(0.5, 0), rot: (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI });
    k.deco(() => { for (let j = 0; j < n; j++) { if (i + j || !tied) post(at(j / n, 0)[0], at(j / n, 0)[2]); for (const up of [1.1, 2.2]) k.tube([at(j / n, up), at((j + 0.5) / n, up - 0.28), at((j + 1) / n, up)], 0.13, flat(C.rope, [0, 0, 0], { sides: 5 })); } if (i + 2 === P.length) post(x1, z1); }); }
}

/** Sea stacks on both sides of the tower: nobody walks past the lighthouse. Slick, too tall to climb (a leap from the ramp reaches y 16), and touching each other and the keeper's house. */
export const STONES: [number, number, number, number][] = [[-181.5, 9.5, 5.4, 18], [-183, 18.5, 6, 21], [-180, 26, 6.4, 15], [-186.5, -55.5, 6, 14], [-190.5, -63.5, 6.4, 19], [-187, -71, 5, 12], [-179.2, 6, 2.7, 15.5]]; // x, z, width, height above the rock
function stacks(k: TrackKit): void {
  const r = k.rng, wear = through([[0, 1.3], [0.3, 1.06], [0.62, 0.94], [0.84, 0.92], [0.95, 0.7], [1, 0.04]]); const stone = (x: number, z: number, w: number, h: number) => { const s = r.range(0, 6); k.add(skin((u, v) => { const a = u * Math.PI * 2, y = lerp(W - 2, 2 + h, v), q = w * wear(v) * (1 + 0.13 * Math.sin(a * 2 + s) + 0.08 * Math.sin(a * 3 + s * 2.3 + y * 0.16)) * (1 + 0.055 * Math.sin(y * 1.25 + s + Math.sin(a + s) * 0.9)); return [x + Math.sin(a) * q, y, z + Math.cos(a) * q]; }, 16, 20), { mat: 'crag' }); k.ball(w * 0.62, { ...flat('#f2ece6', [x, 0.75 + h, z]), scale: [1, 0.36, 1], solid: false }); };
  for (const q of STONES) stone(...q);
}
/** Rocky island with a flat top at `y`: an uneven outline, broken cliffs down to the water. */
function island(cx: number, cz: number, rx: number, rz: number, y: number) {
  const N = 44, wob = (i: number): number => 1 + 0.05 * Math.sin(i * 1.7) + 0.035 * Math.sin(i * 3.1 + 1), rows: [number, number][] = [[1.16, W - 2], [1.09, W + 1.5], [1.05, W + 4], [1, y]]; const s = { p: [] as number[], n: [] as number[], uv: [] as number[], i: [] as number[], top: [0, 0] as [number, number] };
  const at = (i: number, j: number): V3 => { const a = (i / N) * Math.PI * 2, k = wob(i % N) * rows[j][0] * (1 + (j < 3 ? 0.03 * Math.sin(i * 5.3 + j * 2) : 0)); return [cx + Math.sin(a) * rx * k, rows[j][1], cz + Math.cos(a) * rz * k]; };
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V3 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n), o = s.p.length / 3; for (const q of [a, b, c, d]) { s.p.push(...q); s.n.push(n[0] / l, n[1] / l, n[2] / l); s.uv.push(q[0] + q[2], q[1]); } s.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const f = s.i.length, o = s.p.length / 3; s.p.push(cx, y, cz); s.n.push(0, 1, 0); s.uv.push(0, 0); for (let i = 0; i <= N; i++) { s.p.push(...at(i, 3)); s.n.push(0, 1, 0); s.uv.push(0, 0); } for (let i = 0; i < N; i++) s.i.push(o, o + 1 + i, o + 2 + i); s.top = [f, s.i.length]; return s;
}
