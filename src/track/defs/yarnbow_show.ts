// Everything that lives in the sky of Yarnbow Road, and what the final lap does to it.
// A kitten made of night stalks the race: two far lights on the first lap, nearer on the second. When the leader begins the last lap it pounces, peers over the first
// planet and bats at it; its other paw lies next to the bend and flicks whoever jumps onto it across the unbraided road. The constellations take turns galloping along; on the last lap all of them do.
import { Vector3 } from 'three';
import type { Quaternion } from 'three';
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, CHIN_Y, HIGH, home, LAP, LEAN, LINK_Y, LIP_Y, LOOP_Y, M, ORANGE, strandAt } from './yarnbow_plan.ts';
import { yarnBall } from './yarnbow_sights.ts';
import { add, arc, clamp, ease, from, keys, mix, stand } from './yarnbow_shapes.ts';
import type { Alt } from './yarnbow_shapes.ts';

const v = new Vector3(), RAD = 180 / Math.PI;

// ----------------------------------------------------------------------------------------------- where is the leader?
/** Height of the road all around the lap, good enough for things that fly beside it. */
export const height = (s: number): number => (s < M.loop ? HIGH(s) : keys([[M.loop, LOOP_Y], [M.hook, LINK_Y], [M.lip, LIP_Y], [M.land, 62], [M.ringEnd, CHIN_Y], [M.cradle, CHIN_Y + 2], [M.jowl, 58], [M.straight, 60], [LAP - 34, 64], [LAP, 64]])(s));
/** Distances at which wide gates note when the first cat of the final lap comes through. */
const GATES = [150, 318, 470, 600, 740, 850, 990, 1130, 1260];
function gates(k: TrackKit): void { GATES.forEach((s, i) => { k.zone('trigger', from(at(s), height(s) + 6, 0, 0, 0), [70, 70, 6], { rot: at(s).yaw, name: `star ${i}` }); }); }
/** Where the leading cat of the final lap is by now, guessed from the last gate and the speed before it. The guess is corrected gently, so nothing that follows it ever jumps. */
export function leader(t: number, ctx: MotionContext): number {
  let s = 0, since = t - Math.max(0, ctx.finalT), speed = LAP / 46, wrong = 0; const on = (x: number): number => { const d = Math.max(0, x - since); return s + speed * d + wrong * Math.exp(-d * 1.2); };
  GATES.forEach((g, i) => { const f = ctx.fired?.[`star ${i}`]; if (f === undefined || f > t || f <= since) return; const guess = on(f); speed = clamp((g - s) / (f - since), 16, 60); s = g; since = f; wrong = guess - g; }); return on(t);
}

// --------------------------------------------------------------------------------------------------------- the kitten
/** Where its head hangs on the final lap, dead ahead of the start. It looks towards -Z. */
const E = HIGH(M.ear1), HEAD: V3 = [156, E + 17, 240], R = 60, PLANET = from(at(M.ear1), E, 0, -32, 0);
/** 0..1 while the leader comes down the last straight: the kitten rises and peeks over the finishing line. */
const finish = (t: number, ctx: MotionContext): number => (ctx.finalT < 3 ? 0 : ease((leader(t, ctx) - M.jowl - 10) / 60));
/** How far the whole kitten still is from there. It creeps nearer in small steps, and then it pounces. */
function far(t: number, ctx: MotionContext, out: Vector3): Vector3 {
  const T = ctx.finalT < 0 ? t : t - ctx.finalT, x = Math.max(0, T) / 4.2, step = Math.floor(x) + ease((x - Math.floor(x)) / 0.3), z = 390 + 1700 * Math.exp(-step / 11), p = ctx.finalT < 0 ? 0 : ease(ctx.finalT / 1.5);
  out.set(-0.17 * z, 0.05 * z + 12, z).multiplyScalar(1 - p); if (ctx.finalT >= 0) { const d = ctx.finalT - 1.5; out.y += d < 0 ? 170 * p * (1 - p) : -9 * Math.exp(-d * 3.5) * Math.sin(d * 9); out.y += 54 * finish(t, ctx); } return out;
}
/** Wiggling its bottom, as they do. In bursts before the pounce. */
const wiggle = (t: number, ctx: MotionContext): number => (ctx.finalT < 0 ? Math.sin(t * 13) * ease(Math.sin(t * 0.9) * 4 - 2.6) : 0);

/** Domed eye with uv 0..1, facing +Z. */
function eye(r: number): G.Shape { const s = G.shape(), n = 14; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n) * 2 - 1, y = (j / n) * 2 - 1, d = x * x + y * y, l = Math.hypot(x * 0.28, y * 0.28, 1); G.vert(s, x * r, y * r, -d * r * 0.14, (x * 0.28) / l, (y * 0.28) / l, 1 / l, i / n, j / n); if (i < n && j < n) { const a = j * (n + 1) + i; s.i.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } } return s; }

/** The kitten around the middle of its head, looking along +Z; its radius is 60. */
export function kittenHead(k: TrackKit): void {
  const rx = R * 1.1, ry = R * 0.92, rz = R * 0.96, on = (x: number, y: number, lift = 0.8): V3 => [x, y, rz * Math.sqrt(Math.max(0.02, 1 - (x / rx) ** 2 - (y / ry) ** 2)) + lift];
  const star = (p: V3, r = 1.5): void => { k.ball(r, { mat: 'thread', tint: '#fff3d0', at: p, seg: 8 }); }, join = (p: V3[], c: Hex): void => { k.tube(p, 0.42, { mat: 'thread', tint: c, sides: 5, step: 3 }); p.forEach((x) => star(x)); };
  k.ball(R, { mat: 'starfur', scale: [1.1, 0.92, 0.96], seg: 56 });
  for (const s of [-1, 1]) {
    k.ball(19, { mat: 'starfur', at: [s * 12, -22, 46], scale: [1, 0.78, 0.74], seg: 26 });
    k.cone(23, 47, { mat: 'starfur', at: [s * 37, 34, -4], rot: [-6, 0, -s * 21], scale: [1, 1, 0.55], sides: 24 }); k.cone(14, 33, { mat: 'bean', at: [s * 38.5, 39, 5.5], rot: [-9, 0, -s * 21], scale: [1, 1, 0.4], sides: 20 });
    k.add(eye(17.5), { mat: 'eye', at: on(s * 26, 5, 1.4), rot: [-5, s * 21, 0] });
    k.tube([[0, -15, 62.5], [s * 2, -21, 62.5], [s * 9, -25.5, 61], [s * 17, -22, 57]], 0.85, { mat: 'thread', tint: '#ffc2e0', sides: 6 });
    for (let i = 0; i < 3; i++) k.tube([on(s * 27, -17 - i * 5), [s * 64, -13 - i * 11, 56], [s * 112, -4 - i * 20, 38]], (t) => mix(0.9, 0.15, t), { mat: 'thread', tint: '#fff3d6', sides: 5 });
    join([on(s * 44, 10), on(s * 52, 2), on(s * 58, -8)], '#8fd8ff'); join([on(s * 42, -6), on(s * 50, -14)], '#8fd8ff');
  }
  k.ball(15, { mat: 'starfur', at: [0, -35, 42], scale: [1.1, 0.7, 0.8] }); k.ball(6, { mat: 'bean', at: [0, -10, 60.5], scale: [1.4, 0.85, 0.6] });
  join([on(-21, 26), on(-14, 42), on(0, 29), on(14, 42), on(21, 26)], '#ffd98a'); // the M every tabby wears
}
export function kittenBody(k: TrackKit): void {
  k.ball(54, { mat: 'starfur', at: [0, -66, -46], seg: 30 }); k.ball(64, { mat: 'starfur', at: [0, -52, -112], scale: [1, 0.95, 1.4], seg: 34 }); k.ball(62, { mat: 'starfur', at: [0, 14, -196], scale: [1.08, 1.05, 1], seg: 34 });
}
function kitten(k: TrackKit): void {
  k.mover('kitten head', { solid: false, motion: (t, pos, quat, ctx) => {
    far(t, ctx, pos).add(v.set(...HEAD)); const T = ctx.finalT, s = T < 0 ? 0 : leader(t, ctx), q = at(s % LAP), w = T < 0 ? 0 : ease((T - 1.2) / 0.8), tx = mix(PLANET[0], q.x, w), ty = mix(PLANET[1] + 20, height(s % LAP), w), tz = mix(PLANET[2], q.z, w); // it watches the leader
    const yaw = Math.atan2(-(tx - pos.x), -(tz - pos.z)) * RAD, dist = Math.hypot(tx - pos.x, tz - pos.z), pitch = Math.atan2(pos.y - ty, dist) * RAD; rotQuat([clamp(pitch, -10, 20) * 0.8 + 1.5 * Math.sin(t * 1.3), 180 + clamp(yaw, -42, 42) * 0.8, 5 * Math.sin(t * 0.7) + 4 * wiggle(t, ctx)], quat);
  }, build: () => kittenHead(k) });
  k.mover('kitten body', { solid: false, motion: (t, pos, quat, ctx) => { far(t, ctx, pos).add(v.set(...HEAD)); const w = wiggle(t, ctx); pos.x += w * 9; rotQuat([0, 180 + w * 3, w * 3], quat); }, build: () => kittenBody(k) });
  k.mover('kitten tail', { solid: false, motion: (t, pos, quat, ctx) => { far(t, ctx, pos).add(v.set(...HEAD)); pos.y += 46; pos.z += 236; rotQuat([0, 180, 24 * Math.sin(t * 1.9) + 6 * Math.sin(t * 4.4)], quat); }, build: () => {
    k.tube([[0, -20, 10], [0, 24, -14], [6, 66, -18], [20, 104, -12], [44, 124, -4], [60, 112, 0]], (t) => mix(16, 9, t), { mat: 'starfur', sides: 16, step: 6 }); k.ball(9, { mat: 'starfur', at: [60, 112, 0] });
  } });
}

// -------------------------------------------------------------------- one paw bats (and waves at the finish like a lucky cat), one paw flicks
const BEAT = 2.3, HIT = 0.68;
/** Share of the blow that is through: 0 = paw lifted, 1 = paw on the planet. */
function blow(ctx: MotionContext): number { if (ctx.finalT < 2) return 0; const p = ((ctx.finalT - 2) / BEAT) % 1; return 1 - ease(p / 0.34) + ease((p - HIT + 0.06) / 0.06); }
const AXIS = new Vector3(-0.386, -0.58, 0.72).normalize();
/** The first planet: rocks a little, so that its label can be read, and spins and ducks with every blow. */
function planet(k: TrackKit): void {
  k.mover('batted planet', { solid: false, motion: (t, pos, quat, ctx) => {
    const x = (ctx.finalT - 2) / BEAT - HIT, n = Math.floor(x), d = ctx.finalT < 2 || x < 0 ? -1 : (x - n) * BEAT, spin = d < 0 ? 0 : 85 * (n + 1 - Math.exp(-d * 2)), duck = d < 0 ? 0 : 4.5 * Math.exp(-d * 2.4) * Math.sin(d * 8);
    pos.set(PLANET[0] + duck * 0.3, PLANET[1] - duck, PLANET[2] - duck * 0.35); quat.setFromAxisAngle(AXIS, (15 + 13 * Math.sin(t * 0.45) + spin) / RAD);
  }, build: () => { yarnBall(k, 19, '#ffb52e', { dark: '#ffe08a', tail: [[0, 18.4, 3], [2, 22, 7], [7, 24, 6], [10, 21, 1], [15, 23, -4]] }); // the care label is sewn on where it turns on the spot, facing those who come down the hill. Nobody has read it, least of all the kitten
    const n = AXIS.clone().negate(), up = new Vector3(0, 1, 0).applyAxisAngle(AXIS, -15 / RAD), rot = stand(up.addScaledVector(n, -up.dot(n)), n), p = n.clone().multiplyScalar(19.9); k.group({ at: [p.x, p.y, p.z], rot, scale: 0.68 }, () => { k.box(17.4, 12.6, 0.3, { mat: 'strand', tint: '#d8c9b4', at: [0, -6.3, -0.2], round: 0.14 }); k.sign({ at: [0, 0, 0.16], size: [16.6, 11.8], text: '100% WOOL\nHAND WASH ONLY\nDO NOT SPIN', font: 'display', fg: '#3a2470', bg: '#d9ccba', border: '#d9668f', shape: 'rect' }); for (const x of [-7.9, 7.9]) for (const y of [-5.5, 5.5]) for (const q of [-1, 1]) k.tube([[x - 0.55, y - 0.55 * q, 0.35], [x + 0.55, y + 0.55 * q, 0.35]], 0.13, { mat: 'strand', tint: '#ff5d6c', straight: true, sides: 4, step: 1 }); }); } });
  k.ball(18.6, { mat: '', only: 'collision', at: PLANET, seg: 16, surf: 'bounce' }); // whoever slips off the inside of the bend has a chance
}
/** One of the kitten's arms with its paw; everything in world coordinates of the final pose, turned around the shoulder. */
function arm(k: TrackKit, name: string, points: V3[], r0: number, r1: number, turn: (t: number, ctx: MotionContext, quat: Quaternion) => void, paw: () => void): void {
  const o = points[0]; k.mover(name, { solid: false, motion: (t, pos, quat, ctx) => { far(t, ctx, pos).add(v.set(...o)); turn(t, ctx, quat); }, build: () => k.group({ at: [-o[0], -o[1], -o[2]] }, () => { k.tube(points, (t) => mix(r0, r1, t), { mat: 'starfur', sides: 18, step: 4 }); paw(); }) });
}
/** Landing place on the flicking paw, just outside the first bend, straight ahead of the swoop. */
const PAW: V3 = [177.9, E + 4, 151.8];
function paws(k: TrackKit): void {
  const c: V3 = [125, E + 22.5, 128], axis = new Vector3(-0.875, 0, -0.484);
  arm(k, 'batting paw', [[96, E - 47, 216], [94, E - 2, 203], [100, E + 24, 178], [111, E + 30, 151], [120, E + 26, 134]], 15, 10, (t, ctx, quat) => { const b = blow(ctx), p = ((ctx.finalT - 2) / BEAT) % 1, shake = ctx.finalT > 2 && p > 0.34 && p < HIT - 0.06 ? 0.012 * Math.sin(t * 34) : 0; quat.setFromAxisAngle(axis, mix(-0.23 * (1 - b) + shake, -0.20 + 0.11 * Math.sin(t * 4.2), finish(t, ctx))); }, () => {
    k.ball(12, { mat: 'starfur', at: c, scale: [1.12, 0.92, 1.12], seg: 28 }); for (let i = 0; i < 4; i++) { const a = -48 + i * 32, x = c[0] + 9.5 * Math.sin((a + 152) / RAD), z = c[2] + 9.5 * Math.cos((a + 152) / RAD); k.ball(4.9, { mat: 'starfur', at: [x, c[1] - 2.4, z], seg: 16 }); k.ball(2.2, { mat: 'bean', at: [x + 0.6, c[1] - 6.4, z - 0.6], scale: [1, 0.6, 1], seg: 12 }); }
  });
  arm(k, 'flicking paw', [[164, E - 51, 232], [172, E - 31, 204], [177, E - 13, 176], [178, E - 6.5, 160]], 13, 9.5, (t, _ctx, quat) => { rotQuat([1.6 * Math.sin(t * 2.6), 0, 0], quat); }, () => {
    k.group({ at: PAW, rot: [-20, 0, 0] }, () => { // tilted towards those who come
      k.ball(13, { mat: 'starfur', at: [0, -6.6, 0], scale: [1.06, 0.46, 1.06], seg: 32 }); k.ball(6, { mat: 'bean', at: [0, -1.3, 2.6], scale: [1.15, 0.26, 0.9] });
      for (let i = 0; i < 4; i++) { const a = (126 + i * 36) / RAD, x = 11 * Math.sin(a), z = 11 * Math.cos(a); k.ball(5, { mat: 'starfur', at: [x, -3.6, z], scale: [1, 0.8, 1], seg: 18 }); k.ball(2.6, { mat: 'bean', at: [x, -0.2, z], scale: [1, 0.4, 1.1], seg: 12 }); }
    });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.tube([[PAW[0] + s * 3.4, PAW[1] + 6 + i * 3.4, PAW[2] + 1], [PAW[0], PAW[1] + 8.6 + i * 3.4, PAW[2] + 1]], 0.4, { mat: 'thread', tint: YARN[2 - i] as Hex, sides: 6, straight: true, step: 2 }); // this way up
  });
}
/** Where the flick carries: up in front of the kitten's face, along past its nose, over the braid and down onto the orange strand in front of its pad. */
const LANDS = 64, FLICK: V3[] = [[176, E + 25, 161], [161, E + 39, 167], [138, E + 51, 158], [115, E + 57, 139], [96, E + 50, 121], [80.5, E + 35.5, 111.6], add(strandAt(ORANGE, LANDS - 11), [0, 3.4, 0])];
function flick(k: TrackKit, alts: Alt[]): void {
  k.zone('cannon', add(PAW, [0, 3.5, 0]), [25, 13, 25], { path: FLICK, power: 3.5, when: (_t, ctx) => ctx.finalT > 1.4 }); k.zone('slowmo', [159, E + 38, 166], [30, 26, 24], { power: 0.45 }); k.zone('camera', [162, E + 36, 162], [56, 40, 40], { cam: { pitch: -7, fov: 1.14, dist: 1.2 } }); // time to look it in the eye
  /** On the banked road, `left` of its middle. */
  const on = (s: number, left: number): V3 => { const b = LEAN(s) / RAD; return from(at(s), HIGH(s) + left * Math.sin(b), 0, left * Math.cos(b), 0); }, edge = on(M.ear1 + 18.8, 7), off = (u: number): RouteNode => ({ p: strandAt(ORANGE, u), w: 2.5 });
  alts.push({ name: 'flick', from: 'swoop', to: 'knit', when: 'final', settle: 3, weight: 0.6, skill: 0.35, nodes: [{ p: on(M.ear1 - 18, 0), w: 4.5 }, { p: on(M.ear1 + 5, 1.2), w: 3.6 }, { p: edge, w: 3, jump: 'hold' }, ...arc(edge, add(PAW, [0, 2, 0]), 2.5, 1), { p: add(PAW, [0, 3, 0]), w: 4, air: true }, ...FLICK.map((p): RouteNode => ({ p, w: 4, air: true })), off(LANDS), ...[76, 90, 102, 114, 126, 138, 150, 162, 174, 186, 198, 208, 218].map(off), ...home(ORANGE)] });
}

// ----------------------------------------------------------------------------------------------------- cats drawn in stars
/** Where the constellations sit while they still sit: place, width, the spot on the road they look good from (plan distance). */
const SEATS: [V3, number, number][] = [[[236, 92, 196], 62, 20], [[-168, 96, 214], 66, 350], [[-232, 122, -84], 56, 500], [[-262, 92, -246], 66, 690], [[252, 98, -300], 64, 1090], [[292, 110, 66], 62, 1250]];
export const starQuad = (k: TrackKit, w: number, id: number, mat: string): void => { const h = (w * 2.05) / 2.7, s = G.shape(); G.quad(s, [-w / 2, -h * 0.42, 0], [w / 2, -h * 0.42, 0], [w / 2, h * 0.58, 0], [-w / 2, h * 0.58, 0], [id + 0.001, 0, id + 0.999, 1]); k.add(s, { mat, solid: false }); };
/** Before the final lap they take turns: one after the other gets up, gallops once around the lap, faster than any racer, and sits down again in its old place. Seconds for the round, seconds until its next one. */
const ROUND = 27, AGAIN = 94;
/** Where each of them overtakes somebody who needs 47 s for a lap, in laps since the start: where there is not much else to look at, and only after it has been seen sitting. The last one sits down next to the finish. */
const MEET = [0.34, 0.56, 1.7, 0.85, 1.05, 1.87];
function constellations(k: TrackKit): void {
  SEATS.forEach(([p, w, from0], i) => {
    const see = at(from0), yaw = Math.atan2(see.x - p[0], see.z - p[2]) * RAD, id = i % 4, out = 40 + ((i * 7) % 5) * 7, ahead = [44, -52, 96, 6, -104, 150][i];
    let home = 0, best = 1e9; for (let s = 0; s < LAP; s += 5) { const q = at(s), d = Math.hypot(q.x - p[0], q.z - p[2]); if (d < best) { best = d; home = s; } }
    const starts = 47 * MEET[i] - ROUND * ((MEET[i] - home / LAP + 2) % 1), since = (t: number): number => (((t - starts) % AGAIN) + AGAIN) % AGAIN;
    k.mover(`star cat ${i + 1}`, { solid: false, motion: (t, pos, quat, ctx) => { pos.set(p[0], ctx.finalT < 0 && since(t) > ROUND ? p[1] + 1.5 * Math.sin(t * 0.4 + i) : -4000, p[2]); rotQuat([0, yaw, 0], quat); }, build: () => starQuad(k, w, id, 'starsit') });
    let turn = 0; const run = (pos: Vector3, t: number, s: number, g: number): void => { const m = ((s % LAP) + LAP) % LAP, q = at(m), a = from(q, height(m) + 13 + 3 * Math.abs(Math.sin(t * 4.1 + i * 1.15)), 0, out, 0); pos.set(mix(pos.x, a[0], g), mix(pos.y, a[1], g) + 26 * g * (1 - g), mix(pos.z, a[2], g)); turn = q.yaw - 128; };
    // on the final lap all of them run: some ahead of the leader, some further back, so that everybody has company
    k.mover(`running star cat ${i + 1}`, { solid: false, motion: (t, pos, quat, ctx) => {
      const x = since(t), last = ctx.finalT >= 0; if (!last && x > ROUND) { pos.set(p[0], -4000, p[2]); quat.identity(); return; }
      pos.set(...p); if (x < ROUND) run(pos, t, home + (LAP * x) / ROUND, ease(x / 2.6) * ease((ROUND - x) / 2.6)); if (last) run(pos, t, leader(t, ctx) + ahead + 6 * Math.sin(t * 0.5 + i * 2), ease(ctx.finalT / 2.6)); rotQuat([0, turn, 0], quat);
    }, build: () => starQuad(k, w * 0.78, id, 'starrun') });
  });
}

export function show(k: TrackKit, alts: Alt[]): void { gates(k); planet(k); kitten(k); paws(k); flick(k, alts); constellations(k); }
