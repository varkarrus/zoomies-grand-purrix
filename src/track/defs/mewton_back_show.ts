// Dark Side of the Mew, part 5: what is different tonight. The prism over the first straight, torches instead of lamps, everything that has floated off and those who hold on to it by a string,
// the man for the gravity at the core, the root and its wells, and what the signs say to whoever comes from behind.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext } from '../../core/types.ts';
import * as G from '../geo.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import * as B from './mewton_back_plan.ts';
import { ground } from './mewton_land.ts';
import { CORAL, CREAM, DEEP, LILAC, MINT, PLUM, ROSE, STEEL, SUN, WHITE } from './mewton_look.ts';
import * as P from './mewton_plan.ts';
import { CORE_S, inTube } from './mewton_road.ts';
import { alien, cuke, ears, gate, shard, ship } from './mewton_shapes.ts';
import { billboard, facing, toward, verge } from './mewton_show.ts';

const { WAY, vec } = B;
const here = (k: TrackKit, s: P.Spot, fn: () => void): void => k.group({ at: s.at, rot: s.rot }, fn);
const turnOf = (s: P.Spot): Quaternion => rotQuat(s.rot, new Quaternion()).clone();

/** What is written on the backs of the front's boards, and on those signs that hang in the middle of a road and are read from both sides. */
export const BACKS: Record<string, string> = {
  'LITTER CRATER No. 1\nplease bury it': 'thank you\nfor burying it', 'NEXT HORIZON\n38 cats': 'LAST HORIZON\nwas nicer', 'ONE APPLE.\nONE BUMP. ONE LAW.': 'law not valid\nafter 10 p.m.', 'QUIET PLEASE.\nthe core is asleep': 'shhhh.\nit still is',
  'SAUCER PARKING\nmax. 9 lives': 'did you forget\nwhere you parked?', 'DO NOT TURN AROUND.\nIT IS A CUCUMBER.': 'TOLD YOU.', 'FALLING CUCUMBERS\nit is for science': 'floating cucumbers.\nscience has no idea', 'PLEASE BE QUIET.\nsomebody is opening a tin': 'false alarm.\nit was peas',
  'YOU WERE HERE\n(a minute ago)': 'YOU WILL BE HERE\n(in a minute)', 'THE LONG WAY ROUND:\n754 cats': 'the other way round:\nalso 754 cats', 'THIS ROOT GOES\nTO HIS HEAD': 'and yes,\nhe can feel it', 'STALACTITES: TITE.\nSTALAGMITES: MITE.': 'or was it\nthe other way?',
  DOWN: 'UP,\nHONESTLY', 'DOWN,\nSTILL': 'UP\nFROM HERE', 'UP\nFROM HERE': 'DOWN,\nSTILL', 'NO, DOWN': 'DOWN\nAGAIN', 'TEST 1: CURTAINS': 'TEST 1: MIND THE EDGE', 'TEST 2: STAIRS THAT WALK': 'TEST 2: THEY WALK BACK', 'TEST 3: WHAT IS IT MADE OF?': 'TEST 3: IS IT ASLEEP?', 'TEST 4: LANDS ON FEET': 'TEST 5: WHO LET HIM IN?',
};

// ------------------------------------------------------------------------------------------------------ gravity

const HALF = { big: 'GRAVITY 50 %', small: 'out of order. we know' }, MORE = { big: 'GRAVITY 75 %', small: 'somebody is on the phone to somebody' }, FULL = { big: 'GRAVITY 100 %', small: 'sorry about your landing' };
export const weight = (_: number, c: MotionContext): { big: string; small: string } => (c.finalT >= 0 ? FULL : c.leaderLap > 1 ? MORE : HALF);
const bridge = (_: number, c: MotionContext): { big: string; small: string } => (c.finalT >= 1 ? { big: 'BRIDGE OPEN', small: 'look down: bridge' } : { big: 'BRIDGE CLOSED', small: 'look up: bridge' });
function weighing(k: TrackKit, at: P.Spot, w: number, words = weight): void {
  const h = w * 0.3; here(k, at, () => { for (const q of [-1, 1]) k.cyl(0.45, 5 + h * 0.5, { mat: 'gloss', tint: PLUM, at: [q * w * 0.36, -0.8, -0.4], sides: 8 }); k.box(w + 1, h + 1, 0.7, { mat: 'gloss', tint: PLUM, at: [0, 4, -0.1], round: 0.25 }); k.board({ at: [0, 4.5 + h / 2, 0.42], size: [w, h], words, fg: '#ffb84a', bg: '#1d1140', small: MINT, glow: 1.2 }); k.deco(() => ears(k, w * 0.32, 5 + h, 2.2, PLUM, 'gloss')); });
}
/** He knows what is wrong. He has pulled the plug out to have a look at it. */
export function repairs(k: TrackKit): void {
  const s = CORE_S + 52, w = inTube(s, 84), u = vec(w.up), q0 = turnOf(w), at = vec(w.at); here(k, w, () => {
    k.deco(() => { k.box(7, 1.1, 7, { mat: 'gloss', tint: WHITE, at: [0, -0.4, 0], round: 0.3 }); k.cyl(2.6, 0.12, { mat: 'paint', tint: STEEL, at: [0, 0.7, 0], sides: 20 }); for (const x of [-1, 1]) k.cyl(0.5, 0.14, { mat: 'paint', tint: '#1d1140', at: [x, 0.72, 0], sides: 10 }); }); });
  k.mover('plug2', { solid: false, castShadow: false, motion: (t, p, q, c) => { const x = B.adrift(c); p.copy(at).addScaledVector(u, 0.7 + x * (5.4 + 0.5 * Math.sin(t * 1.3))); q.copy(q0); }, build: () => { k.cyl(1.9, 2.4, { r2: 1.2, mat: 'gloss', tint: CORAL, at: [0, 0.9, 0], sides: 14 }); for (const x of [-1, 1]) k.cyl(0.36, 1.2, { mat: 'gloss', tint: SUN, at: [x, -0.2, 0], sides: 8 }); k.tube([[0, 3.2, 0], [0.4, 5, 0.6], [2.6, 6.4, 1.4], [5.6, 5.4, 0], [7.4, 2.4, -2], [7.8, -8, -3]], 0.34, { mat: 'gloss', tint: DEEP, sides: 7 }); } });
  const n = inTube(s, 62, 0, 200); here(k, n, () => { k.deco(() => alien(k, { pose: 'point', tint: '#ffe08a' })); k.deco(() => { k.cyl(1.0, 0.5, { mat: 'gloss', tint: CORAL, at: [0, 3.15, 0], sides: 12 }); k.cyl(1.35, 0.14, { mat: 'gloss', tint: CORAL, at: [0, 3.1, 0.2], sides: 12 }); }); });
  for (const [z, deg, text] of [[30, -46, 'TRIED TURNING IT\nOFF AND ON?'], [-2, 60, 'GRAVITY\ndo not unplug']] as const) { const b = inTube(s + z, deg); k.deco(() => billboard(k, b, 7.4, 3.8, text, { fg: WHITE, bg: '#e0503f', y: 2, cat: false })); }
}

// ------------------------------------------------------------------------------------------------------ the prism

/** Light goes in on one side and comes out on the other in all colours. With ears on. */
export function prism(k: TrackKit): void {
  const o = WAY.home.at(B.at(WAY.home, 344.5)), w = 15.5, h = 25, y = 12.5, d = 3.2; here(k, o, () => {
    const tri: [number, number][] = [[-w, 0], [w, 0], [0, h]]; k.extrude(tri, d * 2, { mat: 'prism', at: [0, y, -d], solid: false });
    k.deco(() => { for (const z of [-d, d]) k.tube([[-w, y, z], [w, y, z], [0, y + h, z], [-w, y, z]], 0.42, { mat: 'glow', tint: '#bff2ff', sides: 6, straight: true }); for (const [a, b] of tri) k.tube([[a, y + b, -d], [a, y + b, d]], 0.42, { mat: 'glow', tint: '#bff2ff', sides: 6 }); for (const q of [-1, 1]) k.cone(2.2, 5.2, { mat: 'prism', at: [q * 3.6, y + h - 5.6, 0], rot: [0, 0, -q * 24], sides: 4 }); });
    for (const q of [-1, 1]) { k.cyl(1.7, y + 0.5, { r2: 1.1, mat: 'gloss', tint: PLUM, at: [q * (w - 1.6), -0.6, 0], sides: 10 }); k.deco(() => k.torus(1.75, 0.24, { mat: 'glow', tint: MINT, at: [q * (w - 1.6), y - 1.4, 0], seg: 16, sides: 5 })); }
    // the white ray comes from the left, the colours leave to the right and end somewhere behind the horizon
    const flat = (pts: [number, number][], z: number, mat: string): void => { const s = G.shape(), uv: [number, number][] = [[0, 0], [1, 0], [1, 60], [0, 60]]; pts.forEach(([a, b], i) => G.vert(s, a, b, z, 0, 0, 1, uv[i][0], uv[i][1])); s.i.push(0, 1, 2, 0, 2, 3); k.add(s, { mat, solid: false }); };
    flat([[9.2, y + 9.4], [9.2, y + 10.6], [52, y - 1.4], [52, y - 3.4]], 0, 'beam'); flat([[-6.4, y + 8.4], [-9.6, y + 13], [-74, y + 10], [-74, y - 16]], 0, 'rainbow');
  });
  // somebody has to hold the torch
  const t = ground(344.5, -24.2, 0, 90); here(k, t, () => { k.cyl(1.6, 8, { r2: 1.0, mat: 'gloss', tint: PLUM, sides: 8 }); k.group({ at: [0, 9.2, 0], rot: [68, 180, 0] }, () => { k.cyl(1.9, 7, { mat: 'gloss', tint: CORAL, at: [0, -4, 0], sides: 14, solid: false }); k.cyl(1.9, 2.4, { r2: 3.2, mat: 'gloss', tint: CORAL, at: [0, 3, 0], sides: 14, solid: false }); k.deco(() => k.cyl(2.8, 0.3, { mat: 'glow', tint: '#fff6d8', at: [0, 5.3, 0], sides: 16 })); }); });
}

// ------------------------------------------------------------------------------------------------ torches and strings

/** Replaces two of the front's props: a lamp without current, and somebody with a torch. */
export function nightProps(k: TrackKit): void {
  k.prop('lamp', () => { k.cyl(0.9, 0.5, { mat: 'gloss', tint: PLUM, sides: 8 }); k.tube([[0, 0.3, 0], [0.4, 4.5, 0], [0.1, 7.6, 0], [-1.7, 9.2, 0]], (x) => 0.34 - 0.14 * x, { mat: 'gloss', tint: LILAC, sides: 6 }); k.deco(() => { k.cyl(0.5, 1.0, { r2: 1.25, mat: 'gloss', tint: PLUM, at: [-2.1, 8.4, 0], sides: 10 }); k.ball(1.12, { mat: 'lampglow', tint: '#fff0c8', at: [-2.1, 8.3, 0], seg: 10 }); k.cyl(1.25, 0.3, { r2: 0.3, mat: 'gloss', tint: PLUM, at: [-2.1, 9.4, 0], sides: 10 }); k.group({ at: [-2.1, 9.3, 0], rot: 90 }, () => ears(k, 0.75, 0, 1, PLUM)); }); });
  const torch = (at: [number, number, number], rot: [number, number, number], l: number): void => { k.group({ at, rot }, () => { k.cyl(0.2, 0.9, { mat: 'paint', tint: CORAL, sides: 7 }); k.cyl(0.2, 0.35, { r2: 0.42, mat: 'paint', tint: CORAL, at: [0, 0.9, 0], sides: 8 }); k.cyl(0.38, 0.1, { mat: 'glow', tint: '#fff2c0', at: [0, 1.25, 0], sides: 8 }); k.cyl(0.4, l, { r2: l * 0.27, mat: 'torchbeam', at: [0, 1.35, 0], sides: 12, open: true }); }); };
  k.prop('point', () => k.deco(() => { alien(k, { pose: 'point', coat: true }); torch([2.4, 1.9, 0.6], [86, 34, 0], 9); })); k.prop('notes', () => k.deco(() => { alien(k, { pose: 'notes', coat: true }); torch([0, 3.3, 0.2], [100, 0, 0], 7); }), { shadow: true });
}
/** Whoever was not tied down has gone up, and a friend holds the string. When the weight comes back they come down like balloons. */
export function onStrings(k: TrackKit): void {
  const set: [p: P.Path, lon: number, off: number, h: number, tint: Hex][] = [[WAY.home, 352, -7, 9, '#ffe08a'], [WAY.home, 329, 6.4, 11, ROSE], [WAY.home, 300, -6, 10, MINT], [WAY.park, 236, 6, 10, '#ffe08a'], [WAY.park, 206, -5.4, 9, LILAC], [WAY.orchard, 138, 5.6, 12, MINT], [WAY.plain, 88, -5.6, 10, ROSE], [WAY.plain, 58, 6, 11, '#ffe08a'], [WAY.plain, 31, -6, 10, MINT]];
  set.forEach(([p, lon, off, h, tint], i) => { const v = facing(p, B.at(p, lon), off, 0, -0.1), u = vec(v.up), at = vec(v.at), rot = turnOf(v), f = new Vector3(0, 0, 1).applyQuaternion(rot), y = new Vector3(0, 1, 0), spin = new Quaternion(); here(k, v, () => k.deco(() => alien(k, { pose: 'cheer' })));
    k.mover(`balloon${i}`, { solid: false, motion: (t, q, r, c) => { const x = B.adrift(c); q.copy(at).addScaledVector(u, (h + 0.8 * Math.sin(t * 0.9 + i)) * x).addScaledVector(f, -2.6 + (0.7 * Math.sin(t * 0.6 + i * 2) + 1) * x); r.copy(rot).multiply(spin.setFromAxisAngle(y, x * (t * 0.3 + i))); }, build: () => { k.group({ rot: [0, 0, 14] }, () => alien(k, { pose: i % 2 ? 'cheer' : 'notes', tint })); k.cyl(0.05, h - 3, { mat: 'paint', tint: WHITE, at: [0, 3 - h, 0], sides: 4 }); } }); });
  // science has let go of its cucumbers as well
  for (const [i, [lon, side, h]] of ([[240, -5, 9], [213, 6, 8], [196, -4, 10]] as const).entries()) { const a = WAY.park.at(B.at(WAY.park, lon), side), v = verge(WAY.park, B.at(WAY.park, lon), side > 0 ? -5 : 5), u = vec(a.up), up = vec(a.at), down = vec(v.at).addScaledVector(vec(v.up), 1.4), rot = turnOf(a), ax = new Vector3(0.3, 1, 0.2).normalize(), s = new Quaternion(), hi = up.clone().addScaledVector(u, h); k.mover(`cuke${i}`, { solid: false, motion: (t, p, q, c) => { const x = B.adrift(c); p.lerpVectors(down, hi, x).addScaledVector(u, x * Math.sin(t * 0.7 + i)); q.copy(rot).multiply(s.setFromAxisAngle(ax, x * t * 0.35 + i)); }, build: () => cuke(k, 8, 1.4) }); }
}

// ------------------------------------------------------------------------------------------------ the root, and the beams

export function rootwork(k: TrackKit): void {
  const r = k.rng, S = P.on(B.SHAFT.lon, B.SHAFT.lat, 0, 180), arm = (pts: [number, number, number][], a: number, b: number): void => { k.tube(pts, (x) => a + (b - a) * x, { mat: 'rootbark', sides: 8, solid: false }); };
  // above: out of the hole and into the ground again; below: what hangs through the ceiling of the cavern
  here(k, S, () => { for (const [a, l] of [[62, 20], [98, 26], [140, 18], [205, 22], [262, 27], [300, 19]] as const) { const x = Math.sin(a * P.RAD), z = Math.cos(a * P.RAD); arm([[x * 9, -9, z * 9], [x * 9.4, 0, z * 9.4], [x * 12, 5.4, z * 12], [x * (l - 5), 4.4, z * (l - 5)], [x * l, -4, z * l]], 2, 0.9); }
    for (let i = 0; i < 11; i++) { const a = 40 + i * 27.5, x = Math.sin(a * P.RAD), z = Math.cos(a * P.RAD), q = 9.6 - (i % 3) * 0.7, l = 21 + 7 * r.next(); arm([[x * q, 0, z * q], [x * (q - 0.8), -9, z * (q - 0.8)], [x * (q + 0.6), -l * 0.75, z * (q + 0.6)], [x * (q + 2 * Math.sin(i)), -l, z * (q + 2 * Math.cos(i))]], 0.85, 0.16); } });
  // the road over the head lies between two of its arms
  for (const q of [-1, 1]) { const pts = Array.from({ length: 9 }, (_, i) => { const s = 5 + (i / 8) * (B.HEAD.length - 10), a = B.HEAD.at(s, q * (B.HEAD.frame(s).w + 2.6 + 0.7 * Math.sin(i * 2.1 + q)), i === 8 || i === 0 ? -2 : -0.2 + 0.4 * Math.sin(i * 1.7)); return a.at; }); k.tube(pts, (x) => 1.7 - 0.5 * x, { mat: 'rootbark', sides: 8, solid: false }); }
  // on the face: a glowing arrow for each paw, and which root this is
  const f = B.HEAD.at(0, 0, 0); here(k, f, () => { for (const [y, w] of [[-5, 4.4], [-11, 5], [-17, 5.6]] as const) k.sign({ at: [0, y, -0.12], rot: [0, 180, 0], size: [w, w * 0.8], icon: 'arrowU', fg: SUN, glow: 0.35 }); });
  { const g = B.RISE.at(7); here(k, g, () => { k.deco(() => gate(k, 9.4, 8.4, PLUM, { glow: SUN })); k.sign({ at: [0, 11.4, -0.9], rot: [0, 180, 0], size: [9, 3.2], text: 'ROOT 9', font: 'display', fg: SUN, bg: '#1d1140', border: SUN, glow: 1 }); }); }
  for (const [s, x] of [[14, 9.6], [22, -9.4], [28, 9.8]] as const) { const a = B.RISE.at(s, x, -3.4); here(k, a, () => k.deco(() => { shard(k, 1.1, 7, x > 0 ? MINT : ROSE, [0, 0, 0], [6, 0, -x]); shard(k, 0.7, 4.6, LILAC, [1.1, 0, 0.6], [12, 40, -x * 3]); })); }
}
/** On the last lap a second gate comes down beside ROOT 9, over the old road: without it nobody would notice that the crystals have gone. */
export function yawn(k: TrackKit): void {
  const s = B.at(WAY.cavern, B.PLUG - 1), o = WAY.cavern.at(s), w = WAY.cavern.frame(s).w + 1.4, u = vec(o.up), at = vec(o.at), rot = turnOf(o);
  k.mover('yawn', { solid: false, motion: (_t, p, q, c) => { p.copy(at).addScaledVector(u, 46 * (1 - P.ease(1, 4.5, c.finalT))); q.copy(rot); }, build: () => { k.deco(() => gate(k, w, 8.4, PLUM, { glow: MINT })); k.sign({ at: [0, 12, -0.9], rot: [0, 180 + 42, 0], size: [15, 4], text: 'HE IS YAWNING. RUN', font: 'display', fg: MINT, bg: '#1d1140', border: MINT, glow: 1 }); } });
}
/** Pillars of light: whoever runs into one goes up. Above each hangs the ship it comes from. */
export function pillars(k: TrackKit): void {
  const pillar = (s: P.Spot, h: number, r: number, i: number, early = false): void => { const u = vec(s.up), at = vec(s.at), rot = turnOf(s), spin = new Quaternion(), y = new Vector3(0, 1, 0);
    const up = (c: MotionContext): number => (early ? 90 * P.ease(0.5, 6, c.finalT) : 0); k.mover(`light${i}`, { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.copy(at).addScaledVector(u, up(c)); q.copy(rot); }, build: () => { k.deco(() => { k.cyl(r, h - 1, { r2: r * 0.62, mat: 'beam', at: [0, 0.1, 0], sides: 28, open: true }); k.cyl(r * 0.5, h - 1, { r2: r * 0.32, mat: 'beam', at: [0, 0.1, 0], sides: 20, open: true }); k.torus(r, 0.24, { mat: 'glow', tint: MINT, at: [0, 0.14, 0], seg: 30, sides: 5 }); }); for (const q of [-0.55, 0, 0.55]) k.sign({ at: [0, 0.09, q * r * 1.2 - 5.5], rot: [-90, 180, 90], size: [r * 0.8, r * 1.1], icon: 'chevrons', fg: MINT, glow: 0.8 }); } });
    k.mover(`pillar${i}`, { solid: false, motion: (t, p, q, c) => { p.copy(at).addScaledVector(u, up(c) + h + 1.5 + 0.4 * Math.sin(t * 1.2 + i)); q.copy(rot).multiply(spin.setFromAxisAngle(y, t * 0.3)); }, build: () => { ship(k, r * 1.9, [LILAC, CORAL, MINT][i % 3]); k.deco(() => k.cyl(r * 0.7, 0.6, { r2: r * 0.9, mat: 'glow', tint: '#c8ffe0', at: [0, -r * 0.42, 0], sides: 18 })); } }); };
  pillar(WAY.park.at(B.at(WAY.park, B.BEAM.lon) - 0.5, -B.BEAM.side), B.BEAM.ship, 5.6, 0); pillar(B.LIFTS[0].at, 22, 3.6, 1, true); pillar(B.LIFTS[1].at, 25, 3.6, 2);
}
/** Night bus: the launcher behind the tree, and where the moon lets go of one again. */
export function nightbus(k: TrackKit): void {
  const ring = (o: P.Spot, text: string, c: Hex): void => here(k, o, () => { k.torus(7.6, 0.6, { mat: 'gloss', tint: PLUM, at: [0, 4.6, 0], rot: [90, 0, 0], seg: 32, sides: 8, solid: false }); k.torus(6.9, 0.24, { mat: 'glow', tint: c, at: [0, 4.6, -0.1], rot: [90, 0, 0], seg: 32, sides: 5, solid: false }); k.deco(() => ears(k, 3.4, 12.2, 2.4, PLUM, 'gloss')); k.sign({ at: [0, 14.6, 0], rot: [0, 180, 0], size: [12, 2.6], text, font: 'display', fg: c, glow: 1.2 }); });
  ring(B.RAMP.at(B.RAMP.length - 1), 'NIGHT BUS', SUN); ring(B.onMoon(B.MOON_OFF - 1), 'EARTH, PERHAPS', ROSE);
  const hoops = (pts: P.Spot['at'][], c: string, n: number): void => { const F = G.curve(pts.map((p) => ({ p })), { step: 1.5 }); for (let i = 0; i < n; i++) { const f = F[Math.round(((i + 0.7) / (n + 0.6)) * (F.length - 1))]; here(k, P.spot(f.pos, f.tan, f.up), () => k.deco(() => k.torus(5, 0.26, { mat: 'glow', tint: c, rot: [90, 0, 0], seg: 26, sides: 5 }))); } };
  hoops([B.RAMP.at(B.RAMP.length - 1).at, ...B.TO_MOON], SUN, 5); hoops([B.onMoon(B.MOON_OFF).at, ...B.FROM_MOON], ROSE, 5); hoops([B.HEAD.at(B.HEAD.length, 0, 6).at, P.on(154, 22.4, 17).at, P.on(147, 25, 9).at], MINT, 3);
  for (const [i, who] of ['cave2', 'student4'].entries()) k.star(`lunar${i}`, who, { act: 'run', speed: 15, scale: 3, motion: (t, p, q) => { const s = B.onMoon(-(t * 42 + i * 180), i ? 10.5 : 9.5); p.set(...s.at); rotQuat(s.rot, q); } });
}
/** A ridge between the two bends of the plain: straight across would be shorter than round. */
export function ridge(k: TrackKit): void { for (const [i, lat] of [12.4, 7, 1.6, -3.8, -9].entries()) { const g = ground(47 + (i % 2) * 1.6, lat, -0.8, lat * 9); k.place('rock1', { at: g.at, rot: g.rot, scale: [5.4, 1.9, 5.4] }); } }
/** Signs for those who come this way. */
export function boards(k: TrackKit): void {
  const { home, park, orchard, plain } = WAY, H = (lon: number, off: number, turn = 46): P.Spot => toward(home, B.at(home, lon), off, turn);
  weighing(k, H(333, -4, 52), 15); weighing(k, toward(plain, B.at(plain, 61), -4, 54), 15);
  weighing(k, H(282, 3.4), 11.4, bridge); billboard(k, H(312, 4.4, 40), 9.4, 4.4, 'UPPER ROAD\nonly while it lasts', { fg: WHITE, bg: '#5a4ae0' });
  billboard(k, toward(park, B.at(park, 184), -4.4, 40), 10.4, 4.6, 'LEFT: UP.\nRIGHT: NOT A TUNNEL', { fg: DEEP, bg: MINT, y: 4 }); billboard(k, toward(orchard, B.at(orchard, 134), 3.6, 40), 9.6, 4.6, 'MOON: KEEP RIGHT.\nMOUSE: KEEP QUIET', { fg: WHITE, bg: '#5a4ae0', y: 4 });
  billboard(k, toward(plain, B.at(plain, 91), 3.4, 40), 9.6, 4.6, 'LANDING LIGHTS\nask for the last lap', { fg: DEEP, bg: '#ffd0e4', y: 4 });
  billboard(k, toward(plain, B.at(plain, 58), 9, 40), 12, 5.6, 'GRAVITY REPAIRED\n(only here)', { fg: DEEP, bg: MINT, y: 4 });
  { const e = B.HEAD.at(20, 12.4, 0, 180 + 44), g = vec(e.at); billboard(k, { ...e, at: P.arr(g.addScaledVector(vec(e.up), -1.6)) }, 9, 4.4, 'PLEASE DO NOT\nTICKLE THE EARS', { fg: WHITE, bg: '#e0503f', y: 4 }); }
}
