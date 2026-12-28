// Planet Mewton, part 10: under the open sky. The mothership over the start, the craters full of litter, the apple tree, the face over the mouth of the cave,
// the ring of lost things, and round the back the saucer park.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext } from '../../core/types.ts';
import { clamp01 } from '../../core/math.ts';
import * as G from '../geo.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import { ground, height, MOUTH_S, PATHS, toRoad } from './mewton_land.ts';
import { CORAL, CREAM, DEEP, LILAC, MINT, PLUM, ROSE, RUST, STEEL, SUN, WHITE } from './mewton_look.ts';
import * as P from './mewton_plan.ts';
import { alien, circle, cuke, cutout, ears, gate, ship } from './mewton_shapes.ts';

const { R, RAD } = P;
/** A place on the ground beside a road: `off` units from its edge, + = left. +z along the road; `turn` as ever. */
export function verge(p: P.Path, s: number, off: number, turn = 0, lift = 0): P.Spot { const f = p.frame(s), q = Math.sign(off), u = f.pos.clone().addScaledVector(f.right, -(off + q * f.w)).normalize(); return P.spot(u.clone().multiplyScalar(R + height(u) + lift), f.tan, u, turn); }
/** The same, looking at the road. */
export const facing = (p: P.Path, s: number, off: number, turn = 0, lift = 0): P.Spot => verge(p, s, off, (off > 0 ? -90 : 90) + turn, lift);
/** Distance along a path at which it passes a longitude. */
export const passes = (p: P.Path, lon: number): number => { let b = 0, d = 1e9; for (const f of p.frames) { const x = Math.abs(((P.lonLat(f.pos)[0] - lon + 540) % 360) - 180); if (x < d) { d = x; b = f.s; } } return b; };

/** For signs: turned from there towards those who are coming. */
export const toward = (p: P.Path, s: number, off: number, turn = 50, lift = 0): P.Spot => facing(p, s, off + Math.sign(off) * 4, off > 0 ? -turn : turn, lift);

/** A board on two legs, `y` = how high its lower edge is. Faces +z. */
export function billboard(k: TrackKit, at: P.Spot, w: number, h: number, text: string, o: { y?: number; fg?: Hex; bg?: Hex; frame?: Hex; font?: 'display' | 'hand' | 'pixel'; cat?: boolean } = {}): void {
  const y = o.y ?? 3, f = o.frame ?? PLUM; k.group({ at: at.at, rot: at.rot }, () => { for (const q of [-1, 1]) k.cyl(0.32, y + h * 0.5, { mat: 'gloss', tint: f, at: [q * w * 0.36, -0.6, -0.3], sides: 6 }); k.box(w + 0.8, h + 0.8, 0.5, { mat: 'gloss', tint: f, at: [0, y - 0.4, -0.05], round: 0.2 }); if (o.cat !== false) k.deco(() => ears(k, w * 0.32, y + h + 0.3, 1.9, f, 'gloss')); k.sign({ at: [0, y + h / 2, 0.28], size: [w, h], text, font: o.font ?? 'display', fg: o.fg ?? DEEP, bg: o.bg ?? CREAM }); const back = P.SIDE.back?.backs[text]; if (back) k.sign({ at: [0, y + h / 2, -0.34], rot: [0, 180, 0], size: [w, h], text: back, font: 'hand', fg: CREAM, bg: '#4a2f63' }); });
}
/** What the big board of the planet says about how heavy one is. */
const HEAVY = { big: 'GRAVITY 100 %', small: 'as usual' }, LESS = { big: 'GRAVITY 50 %', small: 'end of season. mind the bridges' };
export function weighing(k: TrackKit, at: P.Spot, w: number): void {
  const h = w * 0.3; k.group({ at: at.at, rot: at.rot }, () => { for (const q of [-1, 1]) k.cyl(0.45, 5 + h * 0.5, { mat: 'gloss', tint: PLUM, at: [q * w * 0.36, -0.8, -0.4], sides: 8 }); k.box(w + 1, h + 1, 0.7, { mat: 'gloss', tint: PLUM, at: [0, 4, -0.1], round: 0.25 }); k.board({ at: [0, 4.5 + h / 2, 0.42], size: [w, h], words: (_, c: MotionContext) => (c.finalT >= 0 ? LESS : HEAVY), fg: MINT, bg: '#1d1140', small: SUN, glow: 1.1 }); k.deco(() => ears(k, w * 0.32, 5 + h, 2.2, PLUM, 'gloss')); });
}

// -------------------------------------------------------------------------------------------------- the start

export function mothership(k: TrackKit): void {
  const other = P.SIDE.back, rise = (c: MotionContext): number => (other ? 0.26 * other.light(c) : P.ease(1, 12, c.finalT)), o = P.on(15.5, 0.4, 0), rot = rotQuat(o.rot, new Quaternion()).clone(), u = P.up(15.5, 0.4), base = u.clone().multiplyScalar(R), r = 25, y = 12.5;
  k.mover('mothership', { motion: (t, p, q, c) => { const x = rise(c); p.copy(base).addScaledVector(u, 30 * x + (0.12 + x) * Math.sin(t * 0.8)); q.copy(rot); }, build: () => {
    k.lathe([[0, y - 1.6], [7, y - 1.6], [7.2, y - 1], [r * 0.62, y - 0.7], [r * 0.98, y + 1.6], [r * 1.02, y + 2.6], [r * 0.9, y + 3.8], [r * 0.52, y + 6.6], [r * 0.46, y + 6.9]], { mat: 'gloss', tint: '#c9b8ff', sides: 48, solid: false }); // nobody should come down on its roof and stay there
    k.deco(() => { k.ball(r * 0.46, { mat: 'glassy', at: [0, y + 6.6, 0], seg: 22, squash: 0.8 }); k.torus(r * 1.02, 0.55, { mat: 'glow', tint: CORAL, at: [0, y + 2.2, 0], seg: 48, sides: 6 }); k.torus(r * 0.62, 0.34, { mat: 'glow', tint: MINT, at: [0, y - 0.7, 0], seg: 40, sides: 5 }); k.torus(7.1, 0.4, { mat: 'glow', tint: SUN, at: [0, y - 1.5, 0], seg: 28, sides: 5 }); k.cyl(6.9, 0.1, { mat: 'glow', tint: '#d8fff0', at: [0, y - 1.75, 0], sides: 28 });
      for (const [x, z] of circle(18, r * 0.82)) k.ball(0.95, { mat: 'blink', tint: SUN, at: [x, y + 0.55, z], seg: 8, squash: 0.6 }); ears(k, 10, y + 13.2, 5, '#c9b8ff', 'gloss'); k.cyl(4.6, 12.4, { r2: 6.6, mat: 'beam', at: [0, 0.4, 0], sides: 26, open: true });
      for (const [i, [x, z, a]] of circle(5, 6.4, 0.4).entries()) k.group({ at: [x, y + 6.2, z], rot: a, scale: 1.35 }, () => alien(k, { pose: i % 2 ? 'cheer' : 'notes', coat: i % 2 === 0 })); });
    for (const [sx, z] of [[1, -13], [-1, -13], [1, 12], [-1, 12]] as const) { const x = sx * (z > 0 && sx > 0 ? 17.6 : 15.4); k.tube([[sx * 11, y + 0.4, z * 0.8], [x + sx * 0.6, y * 0.55, z], [x, -1.6, z]], (t) => 0.95 - 0.3 * t, { mat: 'gloss', tint: STEEL, sides: 8, solid: !other }); k.cyl(2.6, 1.1, { r2: 1.4, mat: 'gloss', tint: PLUM, at: [x, -1.4, z], sides: 12, solid: !other }); }
    k.sign({ at: [0, y + 2.4, (other ? 1 : -1) * r * 1.02], rot: [0, other ? 0 : 180, 0], size: [21, 3], text: 'M.S. CURIOSITY', font: 'display', fg: SUN, glow: 1.2 });
  } });
  // what the beam is holding: it fits, so it sits
  k.mover('lifted', { solid: false, motion: (t, p, q, c) => { const x = rise(c); p.copy(base).addScaledVector(u, 7.6 + 30 * x + 0.7 * Math.sin(t * 1.3)); q.copy(rot).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), t * 0.5)); }, build: () => { k.box(3.4, 2.2, 2.6, { mat: 'paint', tint: '#d8a468', at: [0, -1.8, 0] }); k.deco(() => { for (const q of [-1, 1]) k.box(1.6, 0.12, 2.6, { mat: 'paint', tint: '#e6ba80', at: [q * 2.2, 0.3, 0], rot: [0, 0, q * 24] }); }); k.star('lifted', 'biscuit', { at: [0, -0.55, 0], act: 'loaf', scale: 1.25 }); } });
  if (!other) weighing(k, toward(PATHS.plain, passes(PATHS.plain, 33), -9, 64), 15);
}

// ------------------------------------------------------------------------------------------- what grows and lies about

const LAMPS: [p: P.Path, every: number][] = [[PATHS.plain, 19], [PATHS.orchard, 19], [PATHS.park, 21], [PATHS.home, 21]];
/** Out of the way of the ramp to the moon, the canal, the dome and the ducts. */
const clear = (lon: number, lat: number, off: number): boolean => { const u = P.up(lon, lat); if (toRoad(u.clone().multiplyScalar(R)).off < off) return false; if (lon > 16 && lon < 40 && Math.abs(lat - 0.6) < 5) return false; if (u.angleTo(P.up(P.DOME.lon, P.DOME.lat)) * R < P.DOME.r + 3) return false; return !(lon > 98 && lon < 168 && lat < -14 && lat > -46 && toRoad(u.clone().multiplyScalar(R)).off < 60); };
/** Where the Backside puts something of its own. */
const taken = (at: P.Spot['at']): boolean => P.SIDE.back !== null && P.SIDE.back.clear.some((w) => w.frames.some((f) => Math.hypot(f.pos.x - at[0], f.pos.y - at[1], f.pos.z - at[2]) < f.w + 2));
export function wild(k: TrackKit): void {
  for (const [p, every] of LAMPS) { const n = Math.floor((p.length - 8) / every); for (let i = 0; i < n; i++) { const s = 6 + i * every, l0 = P.lonLat(p.frame(s).pos)[0], q = i % 2 && !(l0 > 186 && l0 < 229) /* the milk lies there */ ? 1 : -1, v = verge(p, s, q * 3.5, q > 0 ? 0 : 180), [lon, lat] = P.lonLat(new Vector3(...v.at)); if (lon > 352 || lon < 24 && lon > 6 || (lon > 153 && lon < 166) || !clear(lon, lat, 1.6)) continue; k.place('lamp', { at: v.at, rot: v.rot, scale: 1 + 0.12 * k.rng.next(), ...(P.SIDE.back && lon > 44 && lon < 76 ? { solid: false } : {}) }); } }
  const hues: Hex[] = [WHITE, '#ffd0dc', '#ffc27a', '#b8f5e0', '#d9c2ff'];
  for (const [p, n] of [[PATHS.plain, 78], [PATHS.orchard, 52], [PATHS.park, 60], [PATHS.home, 56]] as const) for (let i = 0; i < n; i++) {
    const off = (4.4 + 26 * k.rng.next() ** 1.6) * (k.rng.next() < 0.5 ? -1 : 1), v = verge(p, k.rng.next() * p.length, off, k.rng.next() * 360, -0.15), [lon, lat, h] = P.lonLat(new Vector3(...v.at)); if (!clear(lon, lat, 4) || taken(v.at) || h < -3.4 || P.up(lon, lat).angleTo(P.up(P.POND.lon, P.POND.lat)) * R < P.POND.r + 2) continue;
    const solid = Math.abs(off) < 9 && (lon < 190 || lon > 255) && !(P.SIDE.back && lon > 44 && lon < 76 /* at half weight one flies out of that bend */); // not in the bends of the park: between a rock and a ship one gets wedged
    const x = k.rng.next(), s = 0.7 + 0.8 * k.rng.next(); if (x < 0.3) k.place('curl', { at: v.at, rot: v.rot, scale: s * 1.25, tint: k.rng.pick([WHITE, '#ffb0d8', '#b8c8ff']) }); else if (x < 0.58) k.place('puff', { at: v.at, rot: v.rot, scale: s * 1.3, tint: k.rng.pick(hues) }); else if (x < 0.8) k.place('rock0', { at: v.at, rot: v.rot, solid, scale: s * (Math.abs(off) > 9 ? 2.6 : 1.1) }); else if (x < 0.93) k.place('rock1', { at: v.at, rot: v.rot, solid, scale: s * (Math.abs(off) > 9 ? 2.2 : 1) }); else if (Math.abs(off) > 12) k.place('needle', { at: v.at, rot: v.rot, scale: 0.9 + s * 0.9 });
  }
  // a row of towers between the first horizon and the tree. On the last lap somebody would leap straight across there
  for (const [lon, lat] of [[84, P.SIDE.back ? 31.2 : 28.5], [82.5, 34.6], [84.5, 40.6], [83, 46.8], [85, 53]] as const) { const g = ground(lon, lat, -0.6, lat * 7); k.place('needle', { at: g.at, rot: g.rot, scale: [2.7, 2.4 + 0.4 * Math.sin(lat), 2.7] }); }
  for (const lat of [31.6, 37.6, 43.7, 50]) { const g = ground(84.5, lat, -0.8, lat * 9); k.place('rock1', { at: g.at, rot: g.rot, scale: [6, 9, 6] }); }
  // the far sides of the world, for whoever looks down from the moon
  for (let i = 0; i < 70; i++) { const lon = k.rng.next() * 360, lat = (k.rng.next() < 0.5 ? -1 : 1) * (46 + 34 * k.rng.next()), g = ground(lon, lat, -0.4, k.rng.next() * 360); k.place(i % 4 ? 'puff' : 'needle', { at: g.at, rot: g.rot, scale: i % 4 ? 1.5 + 2.5 * k.rng.next() : 0.8 + 0.9 * k.rng.next() }); }
}

/** Two craters are trays: raked litter, a scoop, and somebody who has buried something. */
export function trays(k: TrackKit): void {
  for (const i of [0, 1]) { const c = P.CRATERS[i], U = P.up(c.lon, c.lat), tray = G.shape(), n = 40, m = 8, right = new Vector3().crossVectors(P.east(c.lon), U).normalize(), fwd = new Vector3().crossVectors(U, right).normalize();
    for (let j = 0; j <= m; j++) for (let a = 0; a <= n; a++) { const x = (j / m) * c.r * 0.8, w = (a / n) * Math.PI * 2, u = U.clone().multiplyScalar(R).addScaledVector(right, Math.sin(w) * x).addScaledVector(fwd, Math.cos(w) * x).normalize(), h = height(u) + 0.5 + 0.3 * Math.sin(j * 1.7), p = u.clone().multiplyScalar(R + h); G.vert(tray, p.x, p.y, p.z, u.x, u.y, u.z, x, w * 6); }
    for (let j = 0; j < m; j++) for (let a = 0; a < n; a++) { const x = j * (n + 1) + a, y = x + n + 1; tray.i.push(x, y, y + 1, x, y + 1, x + 1); } k.add(tray, { mat: 'litter' });
    const g = ground(c.lon, c.lat, 0.4, i ? -50 : 70); k.group({ at: g.at, rot: g.rot }, () => { // the scoop, as big as a bus shelter
      k.group({ at: [1, 0, 0], rot: [-28, 0, 0] }, () => { k.tube([[0, 2.2, 0], [0, 2.6, -4], [0, 3.2, -15]], 0.8, { mat: 'gloss', tint: i ? MINT : ROSE, sides: 8 }); for (let q = -3; q <= 3; q++) k.box(0.7, 0.7, 9, { mat: 'gloss', tint: i ? MINT : ROSE, at: [q * 1.25, 1.3 + Math.abs(q) * 0.18, 4] }); k.box(9.4, 3.2, 0.7, { mat: 'gloss', tint: i ? MINT : ROSE, at: [0, 1.2, -0.6] }); for (const q of [-1, 1]) k.box(0.7, 2.6, 9, { mat: 'gloss', tint: i ? MINT : ROSE, at: [q * 4.4, 1.5, 4] }); });
      for (const [x, z, s] of [[-6, 4, 1.5], [-4.4, 6, 1.1], [-7.6, 6.6, 0.9]] as const) k.ball(s, { mat: 'litter', at: [x, 0.5, z], seg: 9, squash: 0.75 }); }); }
  billboard(k, toward(PATHS.plain, passes(PATHS.plain, 52), 3.4, 30), 10, 4.4, 'LITTER CRATER No. 1\nplease bury it', { fg: WHITE, bg: '#e0503f' });
  billboard(k, toward(PATHS.plain, passes(PATHS.plain, 96), 3.6, 34), 9, 4.4, 'NEXT HORIZON\n38 cats', { fg: DEEP, bg: MINT, y: 6 });
}

// ------------------------------------------------------------------------------------------------------ the tree

export function tree(k: TrackKit): void {
  const g = ground(128.5, 23.2, -0.6, 90); // the trunk leans over the road, to the left of where one runs
  k.group({ at: g.at, rot: g.rot }, () => { k.tube([[0, 0, 0], [-0.8, 7, 0.4], [1.2, 13, 2.4], [0, 19, 6]], (t) => 3.4 - 1.7 * t, { mat: 'sisal', sides: 12 }); for (const [x, z] of [[4, 2], [-4, 2], [2.4, -4], [-3, -3.4]] as const) k.tube([[x * 1.6, 0, z * 1.6], [x * 0.7, 1.4, z * 0.7], [0, 4, 0]], (t) => 0.7 + t, { mat: 'sisal', sides: 7 }); k.tube([[0.6, 11, 1.8], [6, 16, 5], [9, 21, 8]], (t) => 1.3 - 0.6 * t, { mat: 'sisal', sides: 8 });
    k.deco(() => { for (const [x, y, z, r, c] of [[0, 26, 6, 9.4, '#5fd6b4'], [9, 23.5, 9, 7, '#46c0a8'], [-8.6, 23, 4, 7.4, '#46c0a8'], [2, 23, 15, 6.6, '#7fe6c0'], [-5, 27.5, 12, 6.2, '#7fe6c0'], [3, 31.6, 4, 6, '#a8f5d0'], [-3, 24, -3, 6.4, '#3aa89c']] as const) k.ball(r, { mat: 'leaf', tint: c, at: [x, y, z], seg: 14, squash: 0.82 });
      for (const [x, y, z] of [[4, 17.6, 14], [-4, 17.2, 11], [9.6, 17.6, 9], [-10, 17, 5], [0, 17.6, 19], [12, 20, 14], [-9, 20.4, 10.4], [5.4, 24, 20]] as const) { k.ball(1.35, { mat: 'gloss', tint: '#ff3f55', at: [x, y, z], seg: 10 }); k.cyl(0.12, 1, { mat: 'paint', tint: '#6b3a34', at: [x, y + 1.1, z], sides: 4 }); } });
    // he had an idea, and is waiting for the next one
    k.star('mewton', { size: 1.05, chonk: 1.2, legs: 0.95, head: 1.12, ears: 0.95, earFold: 0, snout: 1, tail: 1, tailFluff: 1.2, fluff: 0.85, coat: { pattern: 'solid', base: '#f4f0ff', second: '#c9c0e6', belly: '#ffffff' }, eyes: { left: '#7a5cff', sleepy: 0.4 }, nose: '#ff8fa8', accessory: 'glasses', accessoryColor: '#5b2a63' }, { at: [-2.6, 1.3, 7.6], act: 'sleep', scale: 2.6 }); k.ball(1.0, { mat: 'gloss', tint: '#ff3f55', at: [-0.2, 1.6, 9.8], seg: 10 });
  });
  // on the road: every four seconds one comes down, and always on the same mark
  const O = PATHS.orchard, marks: [s: number, side: number, wait: number][] = [[passes(O, 121.5), 3.4, 0], [passes(O, 126.5), -3.2, 1.5], [passes(O, 131.5), 2.6, 2.7]], every = 4.2;
  for (const [i, [s, side, wait]] of marks.entries()) { const a = O.at(s, side, 0), u = new Vector3(...a.up), q0 = rotQuat(a.rot, new Quaternion()).clone(), at = new Vector3(...a.at), roll = new Vector3().crossVectors(O.frame(s).tan, u), back = P.SIDE.back ? -1 : 1 /* where gravity is out of order they roll up, leap and fly home to the tree */, f = (t: number): number => ((((back * (t + (back < 0 ? 0.45 : 0)) - wait) % every) + every) % every);
    k.group({ at: a.at, rot: a.rot }, () => k.deco(() => { k.torus(2.3, 0.16, { mat: 'glow', tint: '#ff5f6e', at: [0, 0.03, 0], seg: 24, sides: 4 }); k.sign({ at: [0, 0.07, 0], rot: [-90, 180, 0], size: [2.6, 2.6], icon: 'warning', fg: '#ff5f6e' }); }));
    k.mover(`apple${i}`, { solid: false, hazard: { kind: 'bonk', radius: 1.75, when: (t) => { const x = f(t); return x > 0.5 && x < 1.12; } }, motion: (t, p, q) => { const x = f(t), fall = x < 0.8 ? 17 * (1 - (x / 0.8) ** 2) : x < 1.5 ? 3.4 * Math.sin(((x - 0.8) / 0.7) * Math.PI) : 0, away = x < 0.8 ? 0 : (x - 0.8) * 7, gone = x > 2.4 ? 60 : 0; p.copy(at).addScaledVector(u, 1.3 + fall - gone - Math.max(0, away - 7) * 0.9).addScaledVector(roll, -Math.sign(side) * away); q.copy(q0); }, build: () => { k.ball(1.35, { mat: 'gloss', tint: '#ff3f55', seg: 12 }); k.cyl(0.14, 1.1, { mat: 'paint', tint: '#6b3a34', at: [0, 1.1, 0], sides: 5 }); k.ball(0.55, { mat: 'leaf', tint: '#7fe6c0', at: [0.5, 1.9, 0], seg: 6, squash: 0.4 }); } }); }
  billboard(k, toward(O, passes(O, 117.5), P.SIDE.back ? -3 : 3 /* the ramp to the moon is there */, 44), 10, 4.8, 'ONE APPLE.\nONE BUMP. ONE LAW.', { fg: '#c8283c', bg: CREAM });
}

// ------------------------------------------------------------------------------------------------ the mouth of the cave

export function maw(k: TrackKit): void {
  // the way down is a cutting: walls of stone on both sides, or half the field would run over the roof
  const F = PATHS.orchard.frames.filter((f) => f.s > passes(PATHS.orchard, 147.5) && f.s < MOUTH_S - 1), top = F[0].s, end = F[F.length - 1].s; for (const q of [-1, 1]) k.add(G.sweep(F, (f) => { const h = 0.4 + 6.4 * P.ease(0, 1, (f.s - top) / (end - top) * 1.6), r: [number, number][] = [[q * (f.w + 3.0), -1.2], [q * (f.w + 3.4), h * 0.55], [q * (f.w + 4.0), h], [q * (f.w + 5.4), h + 0.2], [q * (f.w + 7.4), h - 1.4]]; return q > 0 ? r : r.slice().reverse(); }, {}), { mat: 'bank', id: 0.4, surf: 'slick' });
  const o = PATHS.orchard.at(MOUTH_S - 0.4, 0, 0, 180), w = 11.6, hole: [number, number][] = [[-w, -3], [w, -3]], n = 14; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; hole.push([Math.cos(a) * w, 3.4 + Math.sin(a) * 8.4]); }
  const head: [number, number][] = [[-31, -9], [31, -9], [31.5, 4], [29, 15], [25.6, 21], [24, 36], [12.4, 26.6], [6, 27.6], [-6, 27.6], [-12.4, 26.6], [-24, 36], [-25.6, 21], [-29, 15], [-31.5, 4]];
  k.group({ at: o.at, rot: o.rot }, () => {
    k.extrude(head, 5, { mat: 'dust', at: [0, 0, -4], holes: [hole.slice().reverse()], id: 0.33 });
    k.deco(() => { for (const q of [-1, 1]) { cutout(k, [[q * 14.6, 26], [q * 22.6, 32.6], [q * 23.4, 23]].map(([x, y]): [number, number] => [x, y]), 0.5, 'paint', '#7a2a56');
      k.group({ at: [q * 12.4, 17.4, 1.1], rot: [90, 0, 0] }, () => { k.cyl(4.7, 0.5, { mat: 'glow', tint: SUN, sides: 28 }); k.cyl(1.4, 0.8, { mat: 'paint', tint: '#1d1140', sides: 14, scale: [1, 1, 2.7] }); k.cyl(0.85, 1.0, { mat: 'glow', tint: WHITE, sides: 10, at: [-1.7, 0, -1.8] }); });
      for (const y of [9.4, 12, 14.4]) k.tube([[q * 14.6, y, 1.2], [q * 20, y + (y - 11) * 0.7, 3.2], [q * 27, y + (y - 11) * 1.5, 2.2]], 0.26, { mat: 'glow', tint: CREAM, sides: 4 }); }
      k.ball(2.5, { mat: 'paint', tint: '#ff7fae', at: [0, 14.4, 1.2], seg: 10, squash: 0.62 }); for (const [x, l] of [[-7.8, 3.3], [7.8, 3.3], [-3.4, 1.7], [3.4, 1.7], [0, 1.4]] as const) k.cone(l > 3 ? 1.35 : 0.8, l, { mat: 'glow', tint: '#fff6e0', at: [x, 11.6 - Math.abs(x) * 0.3, -0.5], rot: [180, 0, 0], sides: 8 }); });
  });
  // it blinks, slowly: somebody is at home
  const u = new Vector3(...o.up), q0 = rotQuat(o.rot, new Quaternion()).clone(), base = new Vector3(...o.at).addScaledVector(u, 22.2).addScaledVector(new Vector3(0, 0, 1).applyQuaternion(q0), 1.2), x = new Vector3(1, 0, 0), tip = new Quaternion(); k.mover('lids', { solid: false, motion: (t, p, q) => { const b = t % 5.3, c = b < 0.5 ? Math.sin((b / 0.5) * Math.PI) : 0.12 + 0.1 * Math.sin(t * 0.6); p.copy(base).addScaledVector(u, -9.2 * c + 3); q.copy(q0).multiply(tip.setFromAxisAngle(x, 0.05)); }, build: () => { for (const q of [-1, 1]) k.cyl(5.4, 0.9, { mat: 'paint', tint: '#e2553f', at: [q * 12.4, 0, 0.4], rot: [90, 0, 0], sides: 24, scale: [1, 1, 0.72] }); } });
  billboard(k, toward(PATHS.orchard, passes(PATHS.orchard, 146), -3.4, 46), 9.6, 4.4, 'QUIET PLEASE.\nthe core is asleep', { fg: MINT, bg: '#2c2463', frame: LILAC });
}

// ------------------------------------------------------------------------------------------------- the lost things

const RING_N = new Vector3(0.74, 0.36, 0.57).normalize();
export function ring(k: TrackKit): void {
  const q0 = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), RING_N), turn = new Quaternion(), y = new Vector3(0, 1, 0);
  k.mat('dustring', { color: '#ffd9c0', shade: 'holo', alpha: 0.5, double: true, ink: 0, glsl: 'float r = length(wpos); float a = noise(vec2(r*.9, 3.)), b = noise(vec2(r*.23, 9.)); alpha *= smoothstep(.22, .75, a*.55 + b*.45)*smoothstep(206., 212., r)*smoothstep(252., 244., r); albedo = mix(vec3(1., .74, .62), vec3(.72, .70, 1.), smoothstep(212., 248., r));' });
  const mug = (c: Hex): void => { k.cyl(1, 2, { r2: 1.08, mat: 'paint', tint: c, sides: 12 }); k.torus(0.62, 0.18, { mat: 'paint', tint: c, at: [1.2, 1, 0], rot: [90, 0, 0], seg: 10, sides: 5 }); k.cyl(0.92, 0.1, { mat: 'paint', tint: '#6b3a34', at: [0, 1.96, 0], sides: 12 }); }, vase = (c: Hex): void => { k.lathe([[0.6, 0], [1.1, 0.8], [1.0, 1.7], [0.42, 2.5], [0.62, 3.1]], { mat: 'gloss', tint: c, sides: 12 }); k.ball(0.55, { mat: 'glow', tint: ROSE, at: [0.1, 3.9, 0], seg: 7 }); }, key = (c: Hex): void => { k.torus(0.9, 0.24, { mat: 'gloss', tint: c, rot: [90, 0, 0], seg: 14, sides: 5 }); k.box(0.36, 3, 0.36, { mat: 'gloss', tint: c, at: [0, -3.8, 0] }); for (const q of [-3.6, -2.9]) k.box(0.9, 0.36, 0.34, { mat: 'gloss', tint: c, at: [0.5, q, 0] }); }, plate = (c: Hex): void => { k.lathe([[0, 0], [1.1, 0.05], [1.9, 0.4], [1.8, 0.5], [1.0, 0.2]], { mat: 'gloss', tint: c, sides: 16 }); }, sock = (c: Hex): void => { k.tube([[0, 2.4, 0], [0, 0.6, 0], [0.7, 0, 0], [1.7, 0, 0]], 0.62, { mat: 'paint', tint: c, sides: 8 }); k.cyl(0.72, 0.5, { mat: 'paint', tint: WHITE, at: [0, 2.2, 0], sides: 8 }); }, pot = (c: Hex): void => { k.cyl(0.8, 1.5, { r2: 1.15, mat: 'paint', tint: c, sides: 10 }); for (const [x, z] of circle(4, 0.6)) k.ball(0.62, { mat: 'leaf', tint: '#5fd6a0', at: [x, 2.1, z], seg: 6, squash: 1.4 }); }, book = (c: Hex): void => { k.box(1.9, 0.6, 2.6, { mat: 'paint', tint: c }); k.box(1.8, 0.4, 2.55, { mat: 'paint', tint: WHITE, at: [0.12, 0.1, 0] }); }, clock = (c: Hex): void => { k.cyl(1.3, 0.8, { mat: 'gloss', tint: c, rot: [90, 0, 0], sides: 16 }); k.cyl(1.08, 0.86, { mat: 'paint', tint: WHITE, at: [0, 0, -0.03], rot: [90, 0, 0], sides: 16 }); for (const q of [-1, 1]) k.ball(0.42, { mat: 'gloss', tint: SUN, at: [q * 0.8, 1.3, 0.4], seg: 7 }); };
  const kinds = [mug, vase, key, plate, sock, pot, book, clock], hues = [CORAL, MINT, SUN, LILAC, ROSE, '#5aa8ff', WHITE], band = G.shape(), n = 96; for (let i = 0; i <= n; i++) for (const r of [208, 250]) { const a = (i / n) * Math.PI * 2; G.vert(band, Math.sin(a) * r, 0, Math.cos(a) * r, 0, 1, 0, i, r); } for (let i = 0; i < n; i++) band.i.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  k.mover('ring', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(0, 0, 0); q.copy(q0).multiply(turn.setFromAxisAngle(y, -(t * 0.018 + 0.12 * P.ease(0, 20, c.finalT)))); }, build: () => { k.add(band, { mat: 'dustring' }); for (let i = 0; i < 78; i++) { const a = (i / 78) * Math.PI * 2 + 0.05 * k.rng.next(), r = 214 + 30 * k.rng.next(); k.group({ at: [Math.sin(a) * r, (k.rng.next() - 0.5) * 7, Math.cos(a) * r], rot: [k.rng.next() * 360, k.rng.next() * 360, 0], scale: 2.6 + 2.2 * k.rng.next() }, () => kinds[i % kinds.length](hues[(i * 5) % hues.length])); } } });
}
export function sky(k: TrackKit): void {
  // craters with a view: the moon has a sign for those who come by from below
  const m = P.onMoon(82, 11, 0.2); k.group({ at: m.at, rot: m.rot }, () => k.deco(() => { k.cyl(0.18, 6, { mat: 'gloss', tint: WHITE, sides: 6 }); k.sign({ at: [1.9, 4.8, 0.1], size: [3.6, 2.2], icon: 'fish', fg: WHITE, bg: '#e0503f', double: true }); }));
}

// ------------------------------------------------------------------------------------------------- round the back

/** Parked ships, a bus stop, and three that have not landed yet and are looking for somebody. */
export function parking(k: TrackKit): void {
  const E = PATHS.park, tints = ['#ff9f8a', '#ffe08a', '#a8f0dc', '#c8b8ff', '#ffb0d0', '#b0d8ff'];
  const spots: [lon: number, off: number, scale: number][] = [[171, 11, 1.2], [173, -12, 1.35], [181, 11, 1], [184, -10, 1.1], [190, -12, 1.4], [199, -11, 1.15], [209, -11, 1.3], [214, -11, 1.1], [224, -11, 1.25], [232, 11, 1.35], [239, -11, 1.1], [246, 12, 1.2]];
  spots.forEach(([lon, off, s], i) => { const v = verge(E, passes(E, lon), Math.sign(off) * Math.max(Math.abs(off), 6.6 * s + 5), i * 47, -0.3); if (toRoad(new Vector3(...v.at).setLength(R)).off < 6.6 * s + 3) return; k.place('ship', { at: v.at, rot: v.rot, scale: s, tint: tints[i % 6] }); });
  // under the saucers: a crater full of milk to wade through. Straight on is no quicker than round by the road, but it is a way
  { const c = P.POND, U = P.up(c.lon, c.lat), right = new Vector3().crossVectors(P.east(c.lon), U).normalize(), fwd = new Vector3().crossVectors(U, right).normalize(), s = G.shape(), n = 40, m = 5; for (let j = 0; j <= m; j++) for (let a = 0; a <= n; a++) { const x = (j / m) * c.r, w = (a / n) * Math.PI * 2, u = U.clone().multiplyScalar(R).addScaledVector(right, Math.sin(w) * x).addScaledVector(fwd, Math.cos(w) * x).normalize(); G.vert(s, u.x * (R + c.h), u.y * (R + c.h), u.z * (R + c.h), u.x, u.y, u.z, x, w * 6); } for (let j = 0; j < m; j++) for (let a = 0; a < n; a++) { const x = j * (n + 1) + a, y = x + n + 1; s.i.push(x, y, y + 1, x, y + 1, x + 1); } k.add(s, { mat: 'milk', surf: { type: 'soft', foot: 'water' } }); }
  billboard(k, toward(E, 26, -3, 48), 10.5, 4.6, 'SAUCER PARKING\nmax. 9 lives', { fg: WHITE, bg: '#5a4ae0', y: 3.4 });
  // the hoverers: a beam comes on for a while, and whoever stands in it goes up. On the first lap they are still warming up
  const seek: [s: number, sway: number, wait: number][] = [[passes(E, 197), 4.6, 0], [passes(E, 213), 5, 1.7], [passes(E, 231.5), 4.6, 3.1]], every = 4.8;
  if (!P.SIDE.back) for (const [i, [s, sway, wait]] of seek.entries()) { const a = E.at(s), u = new Vector3(...a.up), rot = rotQuat(a.rot, new Quaternion()).clone(), right = E.frame(s).right.clone(), at = new Vector3(...a.at), on = (t: number): number => { const x = (((t + wait) % every) + every) % every; return x < 2.1 ? clamp01(x / 0.25) * clamp01((2.1 - x) / 0.25) : 0; }, place = (t: number, p: Vector3): Vector3 => p.copy(at).addScaledVector(right, sway * Math.sin(t * 0.85 + i * 2.1));
    k.mover(`seeker${i}`, { solid: false, motion: (t, p, q, c) => { place(t, p).addScaledVector(u, (c.leaderLap > 1 ? 12.5 : 19) + 0.6 * Math.sin(t * 1.9)); q.copy(rot); }, build: () => { ship(k, 5.4, tints[i * 2]); k.deco(() => k.cyl(1.8, 0.7, { r2: 1.3, mat: 'glow', tint: MINT, at: [0, -1.5, 0], sides: 14 })); } });
    k.mover(`ray${i}`, { solid: false, castShadow: false, hazard: { kind: 'launch', radius: 2.5, offset: [0, 1, 0], when: (t, c) => c.leaderLap > 1 && on(t) > 0.5 }, motion: (t, p, q, c) => { place(t, p).addScaledVector(u, c.leaderLap > 1 && on(t) > 0.02 ? 0.05 : -40); q.copy(rot); }, build: () => { k.cyl(3.1, 11.4, { r2: 1.6, mat: 'beam', sides: 20, open: true }); k.torus(3.0, 0.22, { mat: 'glow', tint: MINT, at: [0, 0.1, 0], seg: 22, sides: 4 }); } }); }
  // what they brought along to measure us with
  for (const [lon, off, turn, s] of [[205, -6.4, 30, 1], [190.6, -7, -20, 1.2], [220, -6.6, 10, 1.1], [228.5, 7, 60, 1.25], [241.5, 6.6, -30, 1.1]] as const) { const v = verge(E, passes(E, lon), off, turn, -0.2); if (toRoad(new Vector3(...v.at).setLength(R)).off > 5) k.place('cuke', { at: v.at, rot: v.rot, scale: s }); }
  billboard(k, toward(E, passes(E, 251), 3.2, 36), 9.4, 4.6, 'DO NOT TURN AROUND.\nIT IS A CUCUMBER.', { fg: '#1f5a34', bg: '#d8ffc0', frame: '#2f7a3f' });
  billboard(k, toward(E, passes(E, 234.5), 3.6, 40), 9.4, 4.4, 'FALLING CUCUMBERS\nit is for science', { fg: '#1f5a34', bg: '#d8ffc0', frame: '#2f7a3f', y: 5 });
  const PROBABLY = { big: 'PAWGE CLEFT', small: 'bridge: probably' }, NOT = { big: 'PAWGE CLEFT', small: 'bridge: gone to find itself' }, LOOSE = { big: 'PAWGE CLEFT', small: 'bridge: both ends, anyway' }, c = E.at(E.length - 3.5); k.group({ at: c.at, rot: c.rot }, () => { gate(k, 11.8, 10.4, '#5a4ae0', { glow: SUN }); k.box(17.4, 4.8, 0.7, { mat: 'gloss', tint: PLUM, at: [0, 11.8, 0], round: 0.25, solid: false }); k.board({ at: [0, 14.2, -0.42], rot: [0, 180, 0], size: [16.4, 3.9], words: (_, m: MotionContext) => (m.finalT >= 0 ? NOT : PROBABLY), fg: SUN, bg: '#1d1140', small: MINT, glow: 1 }); if (P.SIDE.back) k.board({ at: [0, 14.2, 0.42], size: [16.4, 3.9], words: (_, m: MotionContext) => (m.finalT >= 0 ? PROBABLY : LOOSE), fg: SUN, bg: '#1d1140', small: MINT, glow: 1 }); k.deco(() => ears(k, 6.2, 16.6, 2.4, PLUM, 'gloss')); });
}
/** For science: a cucumber is put down behind a cat, and it is written down how high the cat goes. Then the cucumber is fetched back and used again. */
export function science(k: TrackKit): void {
  const E = PATHS.park, every = 5.2; for (const [i, [lon, side, wait]] of ([[237.4, 4.8, 0], [241.8, -4.8, 2.4]] as const).entries()) { const a = E.at(passes(E, lon), side), u = new Vector3(...a.up), rot = rotQuat(a.rot, new Quaternion()).clone(), at = new Vector3(...a.at), time = (t: number): number => (((t - wait) % every) + every) % every, high = 14;
    const lift = (x: number): number => (x < 0.7 ? 1.05 + (high - 2) * (1 - (x / 0.7) ** 2) : x < 1.15 ? 1.05 + 1.5 * Math.sin(((x - 0.7) / 0.45) * Math.PI) : x < 2.6 ? 1.05 : 1.05 + (high - 2) * P.ease(2.6, 4, x));
    k.group({ at: a.at, rot: a.rot }, () => k.deco(() => { k.torus(2.9, 0.16, { mat: 'glow', tint: '#8fff7a', at: [0, 0.03, 0], seg: 26, sides: 4 }); k.sign({ at: [0, 0.07, 0], rot: [-90, 180, 0], size: [3, 3], icon: 'warning', fg: '#8fff7a' }); }));
    k.mover(`science${i}`, { solid: false, motion: (t, p, q) => { p.copy(at).addScaledVector(u, high + 0.4 * Math.sin(t * 1.7 + i)); q.copy(rot); }, build: () => { ship(k, 4.6, i ? '#ffe08a' : '#a8f0dc'); k.deco(() => k.cyl(1.9, 0.6, { r2: 2.6, mat: 'glow', tint: '#8fff7a', at: [0, -1.35, 0], sides: 16 })); } });
    k.mover(`sample${i}`, { solid: false, hazard: { kind: 'launch', radius: 1.8, when: (t) => { const x = time(t); return x > 0.45 && x < 2.7; } }, motion: (t, p, q) => { const x = time(t); p.copy(at).addScaledVector(u, lift(x)); q.copy(rot); }, build: () => k.group({ rot: 90 }, () => cuke(k, 5, 1)) });
    k.mover(`fetch${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const x = time(t); p.copy(at).addScaledVector(u, x > 2.5 && x < 4.1 ? 0.05 : -40); q.copy(rot); }, build: () => { k.cyl(3, high - 1.6, { r2: 1.7, mat: 'beam', tint: '#c8ff9a', sides: 20, open: true }); } }); }
}
/** The Department has a very good ear. It turns towards every tin in the galaxy. */
export function listening(k: TrackKit): void {
  const g = ground(42, 38.5, -0.5, -140), u = new Vector3(...g.up), rot = rotQuat(g.rot, new Quaternion()).clone(), at = new Vector3(...g.at), y = new Vector3(0, 1, 0), turn = new Quaternion(); k.group({ at: g.at, rot: g.rot }, () => { k.cyl(3.4, 1.6, { r2: 2.6, mat: 'gloss', tint: PLUM, sides: 14 }); k.cyl(1.7, 11, { r2: 1.1, mat: 'gloss', tint: LILAC, at: [0, 1.4, 0], sides: 12 }); k.deco(() => { for (const h of [4, 7, 10]) k.torus(1.75 - h * 0.05, 0.22, { mat: 'glow', tint: MINT, at: [0, h, 0], seg: 16, sides: 4 }); }); });
  k.mover('ear', { solid: false, motion: (t, p, q) => { p.copy(at).addScaledVector(u, 13); q.copy(rot).multiply(turn.setFromAxisAngle(y, 0.7 * Math.sin(t * 0.4) + 0.12 * Math.sin(t * 2.3))); }, build: () => { k.ball(1.9, { mat: 'gloss', tint: PLUM, seg: 12 }); k.group({ rot: [52, 0, 0] }, () => { k.lathe([[0, 0.7], [4.4, 1.7], [7.8, 4.2], [9, 6.2], [9.5, 6.1], [8.4, 3.6], [4.8, 0.7], [0, -0.5]], { mat: 'gloss', tint: '#ffb0d0', sides: 30 }); k.deco(() => { k.torus(9.3, 0.3, { mat: 'glow', tint: ROSE, at: [0, 6.2, 0], seg: 34, sides: 5 }); k.cyl(0.24, 6.4, { mat: 'gloss', tint: STEEL, at: [0, 0.6, 0], sides: 6 }); k.ball(0.9, { mat: 'blink', tint: SUN, at: [0, 7.4, 0], seg: 10 }); for (const q of [-1, 1]) k.cone(2.3, 5, { mat: 'gloss', tint: '#ffb0d0', at: [q * 5.6, 4.6, -8.2], rot: [-90, 0, -q * 24], sides: 4 }); }); }); } });
  billboard(k, toward(PATHS.plain, passes(PATHS.plain, 39.5), -4.4, 44), 10, 4.4, 'PLEASE BE QUIET.\nsomebody is opening a tin', { fg: DEEP, bg: '#ffd0e4' });
}
/** On the way home: crowds, and gates one sees come up over the edge of the world. */
export function homestretch(k: TrackKit): void {
  const H = PATHS.home; for (const [lon, w, h, c, g] of [[291, 12, 11, RUST, SUN], [322, 12, 12, PLUM, MINT], [343, 13, 13, '#5a4ae0', ROSE]] as const) { const o = H.at(passes(H, lon)); k.group({ at: o.at, rot: o.rot }, () => gate(k, w, h, c, { glow: g, ears: true })); }
  billboard(k, toward(H, passes(H, 318), 3.4, 36), 9.6, 4.6, 'YOU WERE HERE\n(a minute ago)', { fg: WHITE, bg: '#e0503f', y: 6 }); billboard(k, toward(H, passes(H, 333), -3.6, 48), 9.6, 4.6, 'THE LONG WAY ROUND:\n754 cats', { fg: DEEP, bg: MINT });
  if (!P.SIDE.back) weighing(k, toward(H, passes(H, 283.5), -4, 56), 14);
}
/** Those who take notes, in rows along the road. They look at the road. */
export function crowds(k: TrackKit): void {
  const rows: [p: P.Path, lon: number, off: number, n: number, gap: number][] = [[PATHS.plain, 7, 5.4, 5, 2.7], [PATHS.plain, 8, -5.4, 5, 2.7], [PATHS.plain, 53, -3.6, 6, 3], [PATHS.plain, 73, -3.8, 4, 3], [PATHS.plain, 91, 3.6, 5, 2.8], [PATHS.orchard, 112, -4.6, 5, 3], [PATHS.orchard, 135, 3.8, 5, 3], [PATHS.park, 176, -4.2, 4, 3], [PATHS.park, 201, 3.6, 4, 3], [PATHS.park, 226, -3.8, 5, 3], [PATHS.home, 272, 3.8, 5, 3], [PATHS.home, 297, -3.8, 5, 3], [PATHS.home, 316, 3.8, 6, 2.8], [PATHS.home, 337, 4, 6, 2.8], [PATHS.home, 349, -4.2, 6, 2.8], [PATHS.home, 353, 4.2, 5, 2.8]];
  rows.forEach(([p, lon, off, n, gap], j) => { const s0 = passes(p, lon); for (let i = 0; i < n; i++) { const back = (i * 7 + j) % 3, v = facing(p, s0 + (i - (n - 1) / 2) * gap, off + Math.sign(off) * back * 1.6, (i * 37 + j * 11) % 30 - 15, -0.1), at = new Vector3(...v.at), [lon, lat] = P.lonLat(at); if (!clear(lon, lat, 2) || P.SIDE.back?.clear.some((w) => w.frames.some((f) => f.pos.distanceTo(at) < f.w))) continue; k.place((i + j) % 3 === 0 ? 'notes' : (i + j) % 3 === 1 ? 'cheer' : 'point', { at: v.at, rot: v.rot, scale: 0.85 + 0.35 * k.rng.next(), tint: k.rng.pick([WHITE, WHITE, '#ffe6b8', '#ffd0e4', '#d8d4ff']) }); } });
  // some hop. A dozen dances for everybody together costs one mover each
  for (const [i, [p, lon, off]] of ([[PATHS.plain, 56.5, -3.4], [PATHS.orchard, 134.5, -3.8], [PATHS.home, 319, -3.8], [PATHS.home, 346, 4]] as const).entries()) { const v = facing(p, passes(p, lon), off), u = new Vector3(...v.up), rot = rotQuat(v.rot, new Quaternion()).clone(), at = new Vector3(...v.at); k.mover(`hoppers${i}`, { solid: false, motion: (t, q, r) => { q.copy(at).addScaledVector(u, 0.9 * Math.abs(Math.sin(t * 4.2 + i))); r.copy(rot); }, build: () => { for (const x of [-3.2, 0, 3.2]) k.group({ at: [x, 0, x ? 0 : -1.2] }, () => alien(k, { pose: 'cheer', tint: x ? MINT : '#ffe08a' })); k.box(8.4, 1.5, 0.12, { mat: 'paint', tint: WHITE, at: [0, 4.6, 0.4] }); k.sign({ at: [0, 5.35, 0.5], size: [8.2, 1.4], text: ['GO SUBJECT 9', 'WE LIKE FEET', 'ROUND AGAIN', 'EXCELLENT TAIL'][i], font: 'hand', fg: '#c8283c' }); } }); }
}
/** Loose stones that remember on the last lap that nothing is holding them down. */
export function floaters(k: TrackKit): void {
  const other = P.SIDE.back, set: [p: P.Path, lon: number, off: number][] = [[PATHS.plain, 12, 13], [PATHS.plain, 47, -9], [PATHS.plain, 68, 9], [PATHS.orchard, 118, -10], [PATHS.park, 205, -9], [PATHS.home, 276, 9], [PATHS.home, 309, 10], [PATHS.home, 328, -10], [PATHS.home, 347, 11]];
  set.forEach(([p, lon, off], i) => { const v = verge(p, passes(p, lon), off), u = new Vector3(...v.up), at = new Vector3(...v.at), rot = rotQuat(v.rot, new Quaternion()).clone(), ax = new Vector3(Math.sin(i), 0.6, Math.cos(i)).normalize(), s = new Quaternion(); k.mover(`stones${i}`, { solid: false, motion: (t, q, r, c) => { const x = other ? other.light(c) : P.ease(0.5 + (i % 4) * 0.8, 14, c.finalT); q.copy(at).addScaledVector(u, (6 + (i % 3) * 5) * x + x * Math.sin(t * 0.7 + i)); r.copy(rot).multiply(s.setFromAxisAngle(ax, x * (0.5 + t * 0.12))); }, build: () => { k.ball(2.6, { mat: 'bank', at: [0, 1.4, 0], seg: 8, squash: 0.8 }); k.ball(1.4, { mat: 'bank', at: [3.4, 0.8, 1.6], seg: 7 }); k.ball(1.0, { mat: 'bank', at: [-2.6, 0.6, 2.6], seg: 7 }); k.group({ at: [-0.4, 3.2, 0.4] }, () => { k.ball(0.7, { mat: 'leaf', tint: '#ffd0dc', at: [0, 1, 0], seg: 7 }); k.cyl(0.12, 0.8, { mat: 'leaf', tint: '#ffd6b0', sides: 4 }); }); } }); });
}
