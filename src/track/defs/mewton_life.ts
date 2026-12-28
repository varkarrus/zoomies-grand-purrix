// Planet Mewton, part 13: what one picks up, hears, knocks over and is looked at by; how one flies to the moon; where the camera stands; and what the flight before the race shows.
import { Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import { VEIN } from './mewton_cave.ts';
import { inDuct } from './mewton_lab.ts';
import { DUCT, ground, PATHS } from './mewton_land.ts';
import { CORAL, DEEP, LILAC, MINT, PLUM, ROSE, SUN, WHITE } from './mewton_look.ts';
import { LEAP, SPAN } from './mewton_moon.ts';
import * as P from './mewton_plan.ts';
import { CORE_S, inTube, pave, TUBE_L } from './mewton_road.ts';
import { ears } from './mewton_shapes.ts';
import { passes } from './mewton_show.ts';

const { plain: A, orchard: O, cavern: C, lobby: B, gallery: D, park: E, home: H } = PATHS, vec = (p: V3): Vector3 => new Vector3(...p);
const here = (k: TrackKit, s: P.Spot, fn: () => void): void => k.group({ at: s.at, rot: s.rot }, fn);

/** A line of kibble through places, each lifted along its own up. */
function trail(k: TrackKit, spots: P.Spot[], n: number, lift = 0.8): void { k.kibble(spots.map((s) => P.arr(vec(s.at).addScaledVector(vec(s.up), lift))), n, 0); }
const along = (p: P.Path, a: number, b: number, side: (x: number) => number = () => 0): P.Spot[] => Array.from({ length: 7 }, (_, i) => p.at(a + ((b - a) * i) / 6, side(i / 6)));
export function goodies(k: TrackKit): void {
  const row = (s: P.Spot, count = 5, gap = 2.6): void => here(k, s, () => k.items([0, 0, 0], 0, { count, gap }));
  row(A.at(passes(A, 47))); row(O.at(passes(O, 139))); row(B.at(4), 5, 2.9); row(E.at(passes(E, 222))); row(P.onMoon(66), 4); for (const d of [-40, -20, 0, 20, 40]) here(k, inTube(20, d), () => k.items([0, 0, 0], 0, { count: 1 }));
  // on the line somebody would take who knows the way
  trail(k, along(A, passes(A, 60), passes(A, 74), (x) => -3 + 6 * x), 6); trail(k, along(O, passes(O, 118), passes(O, 133), (x) => 3.6 * Math.sin(x * 9)), 6); trail(k, along(C, 60, 92, (x) => 4.4 * Math.sin(x * Math.PI)), 5); trail(k, Array.from({ length: 7 }, (_, i) => inTube(CORE_S - 28 + i * 9, 26 * Math.sin(i * 1.05))), 7);
  trail(k, along(D, 27, 46, () => -4.8), 4); trail(k, along(E, passes(E, 184), passes(E, 193), (x) => 4 - 7 * x), 5); trail(k, along(H, passes(H, 276), passes(H, 290), (x) => 4.6 * Math.sin(x * Math.PI)), 5);
  trail(k, [36, 62, 88, 114, 140].map((a) => P.onMoon(a, 2.5 * Math.sin(a))), 5); trail(k, Array.from({ length: 6 }, (_, i) => inDuct(12 + ((DUCT.length - 24) * i) / 5, 40 * Math.sin(i * 1.4))), 5); trail(k, along(VEIN, 10, VEIN.length - 6), 4, 1.2); trail(k, [0.1, 0.4, 0.7].map((x) => LEAP.at(LEAP.length * (0.25 + 0.6 * x), 0, 2.2 * Math.sin(x * 4))), 3, 1.6);
  for (const q of P.SAUCERS.slice(0, 3)) trail(k, [P.on(q.lon - 2, q.lat, q.h + 0.8), P.on(q.lon + 2, q.lat, q.h + 0.8)], 2);
  const pad = (s: P.Spot, w = 5): void => here(k, s, () => k.boostPad([0, 0.03, 0], 0, { w, l: 5, color: MINT, color2: DEEP }));
  pad(A.at(passes(A, 88), 0)); pad(O.at(passes(O, 150))); for (const d of [-46, 46]) pad(inTube(CORE_S + 62, d, 0.09), 3); pad(inTube(14, 180, 0.09), 4); pad(D.at(D.length - 22), 6); pad(E.at(passes(E, 243), 2)); pad(H.at(passes(H, 312))); pad(P.path(P.RAMP).at(20, 0, 0.02), 4.4); pad(P.onMoon(122), 5);
  // decals in front of the edges: here one leaps
  const mark = (s: P.Spot, w = 5): void => here(k, s, () => k.sign({ at: [0, 0.06, 0], rot: [-90, 180, 90], size: [w, w * 0.8], icon: 'chevrons', fg: CORAL })); mark(A.at(A.length - 5)); mark(E.at(E.length - 5)); mark(D.at(D.length - 9)); mark(P.path(P.RAMP).at(8, 0, 0), 4);
}

/** Rings in the air, wherever one flies: through here. */
const hoops = (k: TrackKit, pts: V3[], c: string, n = 5): void => { const F = G.curve(pts.map((p) => ({ p })), { step: 1.5 }); for (let i = 0; i < n; i++) { const f = F[Math.round(((i + 0.7) / (n + 0.6)) * (F.length - 1))], s = P.spot(f.pos, f.tan, f.up); here(k, s, () => k.deco(() => k.torus(5, 0.26, { mat: 'glow', tint: c, rot: [90, 0, 0], seg: 26, sides: 5 }))); } };
/** Off the ramp of the Department there is nothing but sky in front of one. Rings show that it goes on, and where. */
export function test4(k: TrackKit): void { hoops(k, [P.on(161, -23.2, 27).at, P.on(167, -23.6, 31.5).at, P.on(172.5, -24.4, 29.5).at, P.on(178, -25.8, 21).at, P.on(183.5, -27.8, 9).at], MINT, 4); }
/** The way up to the moon and down again: a launcher with rings, a strip over the top of it, and someone who lives there. */
export function moonbus(k: TrackKit): void {
  const g = P.on(P.LAUNCH[0], P.LAUNCH[1], P.LAUNCH[2]); here(k, g, () => { k.torus(7.6, 0.6, { mat: 'gloss', tint: PLUM, at: [0, 4.6, 0], rot: [90, 0, 0], seg: 32, sides: 8, solid: false }); k.torus(6.9, 0.24, { mat: 'glow', tint: SUN, at: [0, 4.6, 0.1], rot: [90, 0, 0], seg: 32, sides: 5, solid: false }); for (const q of [-1, 1]) k.cyl(0.9, 7, { r2: 0.5, mat: 'gloss', tint: LILAC, at: [q * 7.9, -3, 0], sides: 8 }); k.deco(() => ears(k, 3.4, 12.2, 2.4, PLUM, 'gloss')); k.sign({ at: [0, 14.6, 0], rot: [0, 180, 0], size: [12, 2.6], text: 'MOON BUS', font: 'display', fg: SUN, glow: 1.2 }); });
  hoops(k, [g.at, ...P.TO_MOON], SUN); hoops(k, [P.onMoon(P.MOON_OFF).at, ...P.FROM_MOON], ROSE);
  const strip = P.trail(G.curve(Array.from({ length: 22 }, (_, i) => { const s = P.onMoon(-14 + (i / 21) * 174, 0, 0.12); return { p: s.at, up: s.up, w: 6 }; }), { step: 1.5 })); pave(k, strip.frames, { mat: 'lane', kerb: 'kerb', side: 'cheese', deep: 1.6, ends: true });
  const o = P.onMoon(P.MOON_OFF, 0, 0); here(k, o, () => { k.torus(7.4, 0.5, { mat: 'gloss', tint: PLUM, at: [0, 4.6, 1], rot: [90, 0, 0], seg: 28, sides: 7, solid: false }); k.torus(6.8, 0.22, { mat: 'glow', tint: ROSE, at: [0, 4.6, 1.1], rot: [90, 0, 0], seg: 28, sides: 5, solid: false }); k.sign({ at: [0, 13.6, 1], rot: [0, 180, 0], size: [9, 2.2], text: 'EARTH, MAYBE', font: 'display', fg: ROSE, glow: 1.1 }); });
  // whoever looks up sees somebody running with his feet towards them, and whoever is up there sees which way round one runs
  for (const [i, who] of ['cave2', 'student4'].entries()) k.star(`lunar${i}`, who, { act: 'run', speed: 15, scale: 3, motion: (t, p, q) => { const s = P.onMoon(t * 42 + i * 180, i ? 10.5 : 9.5); p.set(...s.at); rotQuat(s.rot, q); } });
  k.zone('trigger', P.on(31, 0.1, 3).at, [12, 8, 5], { rot: P.on(31, 0.1).rot, name: 'sfx:catapult' }); k.zone('trigger', P.onMoon(P.MOON_OFF - 14, 0, 3).at, [14, 8, 5], { rot: P.onMoon(P.MOON_OFF - 14).rot, name: 'sfx:catapult' });
}

export function lamps(k: TrackKit): void {
  const l = (s: P.Spot, h: number, c: string, o: { intensity?: number; radius?: number; flicker?: 'pulse'; look?: string } = {}): void => { k.light(P.arr(vec(s.at).addScaledVector(vec(s.up), h)), c, o); };
  l(P.on(15.5, 0.4), 6, '#c8ffe8', { radius: 26, intensity: 1 }); for (const [s, c] of [[20, '#ff8fc8'], [58, '#7dffd6'], [96, '#7ab8ff'], [138, '#c9a0ff'], [172, '#7dffd6']] as const) l(C.at(s, s % 4 ? -6 : 6), 7, c, { radius: 30, intensity: 1.5, look: 'cave' });
  k.light(P.arr(P.IN.clone().multiplyScalar(P.TUBE.floor + 5)), '#ff8a2c', { radius: 36, intensity: 2.2, look: 'cave' }); k.light([0, 0, 0], '#ffc46a', { radius: 46, intensity: 1.7 }); l(inTube(24, 180), 3, '#8fffe0', { radius: 26, intensity: 1.1 }); l(inTube(TUBE_L - 26, 0), 9, '#ffd8ea', { radius: 26, intensity: 0.8 }); l(P.on(P.DOME.lon, P.DOME.lat), 24, '#fff0dc', { radius: 50, intensity: 0.7 }); l(D.at(36), 9, '#ff9fc0', { radius: 24, intensity: 0.8 }); l(D.at(66), 9, '#8fffe0', { radius: 24, intensity: 0.9 });
  for (const lon of [197, 213, 231.5]) l(E.at(passes(E, lon)), 5, '#9fffe0', { radius: 18, intensity: 1.1, look: 'night' }); for (const lon of [178, 276, 296]) l((lon < 260 ? E : H).at(passes(lon < 260 ? E : H, lon)), 7, '#b8a8ff', { radius: 28, intensity: 0.9 });
}
export function sounds(k: TrackKit): void {
  const z = (s: P.Spot, name: string, when?: (t: number, c: MotionContext) => boolean, w = 26): void => { k.zone('trigger', P.arr(vec(s.at).addScaledVector(vec(s.up), 4)), [w, 16, 6], { rot: s.rot, name: `sfx:${name}`, when }); }, late = (_: number, c: MotionContext): boolean => c.finalT > 1, early = (_: number, c: MotionContext): boolean => c.finalT < 0;
  z(A.at(passes(A, 6)), 'saucer', late); z(O.at(passes(O, 151)), 'monsterYawn'); z(inTube(2), 'whoosh', undefined, 30); z(inTube(CORE_S - 34), 'ghost', early, 40); z(inTube(CORE_S - 34), 'monsterYawn', late, 40); z(inTube(CORE_S + 48), 'sonar', undefined, 30);
  z(B.at(10), 'stamp', undefined, 40); z(D.at(22), 'bell'); z(D.at(58), 'sonar'); z(D.at(74), 'stamp'); z(E.at(30), 'saucer', undefined, 34); z(E.at(passes(E, 206)), 'saucer', (_, c) => c.leaderLap > 1); z(SPAN.at(2), 'creak', early); z(H.at(passes(H, 343)), 'crowd'); z(DUCT.at(8), 'hiss', undefined, 14);
  k.zone('reverb', P.arr(P.IN.clone().multiplyScalar(66)), [150, 60, 150], { rot: P.spot(new Vector3(), P.WEST, P.IN).rot, power: 0.8 }); k.zone('reverb', [0, 0, 0], [90, 90, 90], { power: 1 });
}
export function cameras(k: TrackKit): void {
  // a small world falls away in front of one: the eye has to be higher up than usual to see what is coming
  k.zone('camera', [0, 0, 0], [640, 640, 640], { cam: { dist: 1.24, height: 1.12, fov: 1.05 } });
  const run = (p: P.Path, a: number, b: number, every: number, w: number, h: number, lift: number, cam: { dist?: number; height?: number; fov?: number; pitch?: number }): void => { const n = Math.max(1, Math.round((b - a) / every)), l = (b - a) / n; for (let i = 0; i < n; i++) { const s = p.at(a + (i + 0.5) * l, 0, lift); k.zone('camera', s.at, [w, h, l + 4], { rot: s.rot, cam }); } };
  run(C, 6, C.length - 6, 22, 64, 40, 10, { dist: 1.12, height: 1.08, fov: 1.05 }); run(C, -6, 96, 17, 24, 30, 8, { dist: 1.2, height: 1.45, fov: 1.05 }); /* here the road keeps falling away behind its own edge */ k.zone('camera', [0, 0, 0], [70, 70, 70], { cam: { dist: 1.1, height: 1.1, fov: 1.1 } }); for (const q of [-1, 1]) { const s = P.spot(P.IN.clone().multiplyScalar(q * 58), P.WEST, P.IN); k.zone('camera', s.at, [34, 48, 34], { rot: s.rot, cam: { dist: 1.05, height: 1, fov: 1.08 } }); }
  { const s = P.on(P.DOME.lon - 2, P.DOME.lat, 8); k.zone('camera', s.at, [84, 22, 78], { rot: s.rot, cam: { dist: 1.1, height: 1.05, fov: 1.04 } }); } run(D, 4, D.length - 14, 14, 20, 16, 7, { dist: 1.02, height: 0.96 }); run(DUCT, 0, DUCT.length, 11, 12, 12, 0, { dist: 0.86, height: 0.8 });
  { const s = P.on(161, -23.4, 24); k.zone('camera', s.at, [60, 40, 36], { rot: s.rot, cam: { dist: 1.3, height: 1.1, pitch: 5, fov: 1.1 } }); } k.zone('camera', P.arr(P.MOON_AT), [60, 60, 60], { cam: { dist: 1.2, height: 1.1, fov: 1.08 } });
}
/** Small things that fall over, up where everybody starts, and those who came to watch from home. */
export function litterers(k: TrackKit): void {
  k.knockKind('flask', { radius: 0.6, height: 1.5, sound: 'glass', build: () => { k.lathe([[0.62, 0], [0.6, 0.3], [0.2, 1.0], [0.22, 1.45]], { mat: 'gloss', tint: '#dff6ff', sides: 10 }); k.cyl(0.57, 0.3, { r2: 0.42, mat: 'glow', tint: ROSE, at: [0, 0.06, 0], sides: 10 }); } });
  k.knockKind('cone', { radius: 0.7, height: 1.6, sound: 'plastic', build: () => { k.box(1.3, 0.16, 1.3, { mat: 'paint', tint: PLUM }); k.cyl(0.5, 1.4, { r2: 0.1, mat: 'paint', tint: CORAL, at: [0, 0.14, 0], sides: 8 }); k.cyl(0.38, 0.3, { r2: 0.32, mat: 'paint', tint: WHITE, at: [0, 0.6, 0], sides: 8 }); ears(k, 0.16, 1.35, 0.4, CORAL); } });
  k.knockKind('mug', { radius: 0.55, height: 1.1, sound: 'ceramic', build: () => { k.cyl(0.5, 1.05, { mat: 'paint', tint: WHITE, sides: 10 }); k.torus(0.3, 0.1, { mat: 'paint', tint: WHITE, at: [0.6, 0.5, 0], rot: [90, 0, 0], seg: 8, sides: 4 }); } });
  const put = (kind: string, lon: number, lat: number, color?: string): void => { const g = ground(lon, lat, 0.02); k.knock(kind, g.at, { color }); };
  for (let i = 0; i < 7; i++) { put('cone', -14 + i * 3.4, 5.9 + (i % 2) * 0.5); put('cone', -12.6 + i * 3.4, -6.2 - (i % 2) * 0.4); } const hues = [ROSE, MINT, SUN, LILAC, '#8fd0ff'];
  for (const [n, lon, lat] of [[6, 4, 7.4], [6, 11, -8.2], [5, 20, 10.6], [5, -7, 7.6]] as const) for (let i = 0; i < n; i++) { const g = ground(lon + (i % 3) * 0.9, lat + Math.floor(i / 3) * 0.9); k.knock(i % 2 ? 'mug' : 'flask', g.at, { color: hues[(i + n) % 5] }); }
  for (const [lon, lat, yaw] of [[-3.4, 7.2, -90], [-2, 7.4, -90], [-0.6, 7.2, -100], [-9, -7.6, 90], [-7.6, -7.8, 90], [-6.2, -7.5, 80], [12.6, 9.4, -110], [13.8, 9.6, -110]] as const) k.spectator(ground(lon, lat).at, yaw);
}
export function flight(k: TrackKit): void {
  const v = (lon: number, lat: number, h: number): V3 => P.on(lon, lat, h).at; k.flyover({ from: [290, 150, 280], to: [92, 205, 205], lookFrom: [0, 10, 0], lookTo: [0, 84, 34], dur: 3.4 }, { from: P.arr(P.IN.clone().multiplyScalar(72)), to: P.arr(P.IN.clone().multiplyScalar(24).addScaledVector(P.WEST, 9)), lookFrom: [0, 0, 0], lookTo: [0, 0, 0], dur: 2.8 }, { from: v(148, -4, 52), to: v(172, -14, 26), lookFrom: v(196, -30, 0), lookTo: v(210, -34, 6), dur: 2.8 }, { from: v(-28, 9, 16), to: v(-13, 3, 7), lookFrom: v(10, 0, 12), lookTo: v(14, 0, 9), dur: 2.6 });
}
