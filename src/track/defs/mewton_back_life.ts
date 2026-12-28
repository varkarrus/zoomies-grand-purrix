// Dark Side of the Mew, part 6: what one picks up, runs over, hears and is lit by; where the camera stands; and the flight before the race.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as B from './mewton_back_plan.ts';
import { inDuct } from './mewton_lab.ts';
import { DEEP, MINT } from './mewton_look.ts';
import * as P from './mewton_plan.ts';
import { CORE_S, inTube, TUBE_L } from './mewton_road.ts';

const { home: H, park: E, gallery: D, lobby: L, cavern: C, orchard: O, plain: A, duct: V } = B.WAY, { at, vec } = B;
const here = (k: TrackKit, s: P.Spot, fn: () => void): void => k.group({ at: s.at, rot: s.rot }, fn);
const along = (p: P.Path, a: number, b: number, side: (x: number) => number = () => 0): P.Spot[] => Array.from({ length: 7 }, (_, i) => p.at(a + ((b - a) * i) / 6, side(i / 6)));
/** A line of kibble through places, each lifted along its own up. */
const trail = (k: TrackKit, spots: P.Spot[], n: number, lift = 0.8): void => { k.kibble(spots.map((s) => P.arr(vec(s.at).addScaledVector(vec(s.up), lift))), n, 0); };

export function goodies(k: TrackKit): void {
  const row = (s: P.Spot, count = 5, gap = 2.7): void => here(k, s, () => k.items([0, 0, 0], 0, { count, gap }));
  row(H.at(at(H, 309))); row(E.at(at(E, 199))); row(D.at(24)); for (const d of [-40, -20, 0, 20, 40]) row(inTube(24, d, 0, 180), 1); row(B.HEAD.at(18), 5); row(A.at(at(A, 71))); row(B.onMoon(114), 4); { const q = B.HOPS[2]; row(B.on(q.lon, q.lat, q.h), 3); }
  trail(k, along(H, at(H, 352), at(H, 338), (x) => -3 + 6 * x), 6); trail(k, along(H, at(H, 290), at(H, 277), (x) => 4.4 * Math.sin(x * Math.PI)), 5); trail(k, along(E, at(E, 222), at(E, 207), (x) => -4 + 7 * x), 6); trail(k, along(D, 66, 88, () => 0), 4);
  trail(k, Array.from({ length: 8 }, (_, i) => inTube(CORE_S + 34 - i * 9.4, 26 * Math.sin(i * 1.05))), 8); trail(k, along(C, at(C, 231), at(C, 220), (x) => 3 * x), 4); trail(k, along(B.HEAD, 34, B.HEAD.length - 4), 5); trail(k, along(O, at(O, 141), at(O, 131), (x) => 3.4 * Math.sin(x * 6)), 5); trail(k, along(A, at(A, 57), at(A, 46), (x) => -3 + 5 * x), 5);
  trail(k, [144, 122, 100, 78, 56, 38].map((a) => B.onMoon(a, 2.4 * Math.sin(a))), 5); trail(k, Array.from({ length: 6 }, (_, i) => inDuct(12 + ((V.length - 24) * i) / 5, 34 * Math.sin(i * 1.4))), 5); for (const q of B.HOPS) trail(k, [P.on(q.lon + 2, q.lat, q.h + 0.8), P.on(q.lon - 2, q.lat, q.h + 0.8)], 2);
  const pad = (s: P.Spot, w = 5): void => here(k, s, () => k.boostPad([0, 0.03, 0], 0, { w, l: 5, color: MINT, color2: DEEP }));
  pad(H.at(at(H, 316), -1)); pad(E.at(at(E, 246), -1)); pad(D.at(44), 6); for (const d of [-44, 44]) pad(inTube(CORE_S + 66, d, 0.09, 180), 3); pad(inTube(16, 0, 0.09, 180), 5); pad(B.RISE.at(10), 6); pad(B.HEAD.at(34), 6); pad(O.at(at(O, 126), 1)); pad(C.at(at(C, 197))); pad(O.at(at(O, 158))); pad(O.at(at(O, 153))); pad(A.at(at(A, 80))); pad(A.at(at(A, 17))); pad(B.RAMP.at(14, 0, 0.02), 4.6); pad(B.onMoon(58), 5);
  for (const s of [30, 96]) pad(V.at(s, 0, -P.VENT_R + 0.16), 2.4);
  // here one leaps
  const mark = (s: P.Spot, w = 5): void => here(k, s, () => k.sign({ at: [0, 0.06, 0], rot: [-90, 180, 90], size: [w, w * 0.8], icon: 'chevrons', fg: '#ff8a6a', glow: 0.7 })); mark(B.WAY.span.at(5)); mark(B.WAY.leap.at(3.4)); mark(B.HEAD.at(B.HEAD.length - 5), 6); mark(D.at(D.length - 6), 6);
  // the floor of the lobby is wide and pale: which of its doors is the way
  for (const [i, s] of [L.length * 0.3, L.length * 0.5, L.length * 0.7].entries()) mark(L.at(s, 0, 0.02), 6 + i * 0.6);
  mark(C.at(at(C, 233) - 3), 6); // over the lip one sees nothing but ceiling for a moment
}
export function lamps(k: TrackKit): void {
  const l = (s: P.Spot, h: number, c: string, o: { intensity?: number; radius?: number; flicker?: 'pulse' | 'candle'; look?: string } = {}): void => { k.light(P.arr(vec(s.at).addScaledVector(vec(s.up), h)), c, o); }, WARM = '#ffd890';
  l(P.on(15.5, 0.4), 12, '#c8ffe8', { radius: 34, intensity: 1.3 }); for (const [p, lon, side] of [[H, 350, -8], [H, 328, 8], [H, 306, -8], [H, 288, 8], [H, 273, -7], [E, 244, 8], [E, 224, -8], [E, 209, 8], [E, 194, -8], [O, 143, 8], [O, 132, -8], [O, 117, 7], [A, 90, 8], [A, 76, -8], [A, 60, 8], [A, 46, -8], [A, 32, 8]] as const) l(p.at(at(p, lon), side), 5, WARM, { radius: 24, intensity: 1.5, look: '' });
  l(E.at(at(E, B.BEAM.lon), -B.BEAM.side), 7, '#9fffd8', { radius: 26, intensity: 1.8 }); for (const q of B.LIFTS) l(q.at, 6, '#9fffd8', { radius: 18, intensity: 1.4 });
  for (const [s, c] of [[34, '#7ab8ff'], [68, '#ff9fd0'], [98, '#7ab8ff']] as const) l(D.at(s), 8, c, { radius: 24, intensity: 1 }); l(P.on(P.DOME.lon, P.DOME.lat), 20, '#8fb0ff', { radius: 50, intensity: 0.9 }); l(inTube(TUBE_L - 40, 0), 9, '#ff9fd0', { radius: 26, intensity: 1 }); k.light([0, 0, 0], '#ffc46a', { radius: 46, intensity: 1.7 }); l(inTube(24, 180), 3, '#8fffe0', { radius: 26, intensity: 1.1 });
  k.light(P.arr(P.IN.clone().multiplyScalar(P.TUBE.floor + 5)), '#ff8a2c', { radius: 36, intensity: 2.2 }); for (const [s, c] of [[at(C, 226), '#7dffd6'], [at(C, 214), '#ff8fc8']] as const) l(C.at(s, -6), 7, c, { radius: 30, intensity: 1.5 }); l(B.RISE.at(B.RISE.length - 7), 9, '#ffb86a', { radius: 26, intensity: 1.7 }); l(P.on(B.SHAFT.lon, B.SHAFT.lat), -4, '#9fe8ff', { radius: 24, intensity: 1.6 }); l(B.HEAD.at(44), 7, WARM, { radius: 26, intensity: 1.2, look: '' });
}
export function sounds(k: TrackKit): void {
  const z = (s: P.Spot, name: string, when?: (t: number, c: MotionContext) => boolean, w = 26): void => { k.zone('trigger', P.arr(vec(s.at).addScaledVector(vec(s.up), 4)), [w, 16, 6], { rot: s.rot, name: `sfx:${name}`, when }); }, late = (_: number, c: MotionContext): boolean => c.finalT > 1, early = (_: number, c: MotionContext): boolean => c.finalT < 0;
  z(H.at(at(H, 349)), 'feather'); z(H.at(at(H, 272)), 'creak', early); z(E.at(at(E, B.BEAM.lon) - 9), 'saucer'); for (const q of B.LIFTS) z(q.at, 'whoosh', undefined, 8); z(D.at(30), 'sonar'); z(D.at(62), 'stamp'); z(D.at(D.length - 8), 'whoosh'); z(inTube(TUBE_L - 20), 'sonar', undefined, 30); z(inTube(CORE_S + 40), 'ghost', early, 40); z(inTube(CORE_S + 40), 'monsterYawn', late, 40);
  z(C.at(at(C, 218)), 'monsterYawn', late); z(B.RISE.at(B.RISE.length - 14), 'creak', early); z(B.HEAD.at(B.HEAD.length - 6), 'whoosh'); z(B.RAMP.at(20), 'catapult', undefined, 13); z(B.onMoon(B.MOON_OFF + 14), 'catapult'); z(A.at(14), 'saucer', late); z(A.at(at(A, 24)), 'crowd', late); z(V.at(6), 'hiss', undefined, 14);
  k.zone('reverb', P.arr(P.IN.clone().multiplyScalar(66)), [150, 60, 150], { rot: P.spot(vec([0, 0, 0]), P.WEST, P.IN).rot, power: 0.8 }); k.zone('reverb', [0, 0, 0], [90, 90, 90], { power: 1 });
}
export function cameras(k: TrackKit): void {
  // a small world falls away in front of one: the eye has to be higher up than usual to see what is coming
  k.zone('camera', [0, 0, 0], [640, 640, 640], { cam: { dist: 1.24, height: 1.12, fov: 1.05 } });
  const run = (p: P.Path, a: number, b: number, every: number, w: number, h: number, lift: number, cam: { dist?: number; height?: number; fov?: number; pitch?: number }): void => { const n = Math.max(1, Math.round((b - a) / every)), l = (b - a) / n; for (let i = 0; i < n; i++) { const s = p.at(a + (i + 0.5) * l, 0, lift); k.zone('camera', s.at, [w, h, l + 4], { rot: s.rot, cam }); } };
  run(C, 6, C.length - 6, 22, 64, 40, 10, { dist: 1.12, height: 1.08, fov: 1.05 }); k.zone('camera', [0, 0, 0], [70, 70, 70], { cam: { dist: 1.1, height: 1.1, fov: 1.1 } }); for (const q of [-1, 1]) { const s = P.spot(P.IN.clone().multiplyScalar(q * 58), P.WEST, P.IN); k.zone('camera', s.at, [34, 48, 34], { rot: s.rot, cam: { dist: 1.05, height: 1, fov: 1.08 } }); }
  { const s = P.on(P.DOME.lon - 2, P.DOME.lat, 8); k.zone('camera', s.at, [84, 22, 78], { rot: s.rot, cam: { dist: 1.1, height: 1.05, fov: 1.04 } }); } run(D, 10, D.length - 3, 14, 20, 16, 7, { dist: 1.02, height: 0.96 }); run(V, 0, V.length, 11, 12, 12, 0, { dist: 0.86, height: 0.8 }); { const s = B.on(B.SHAFT.lon, B.SHAFT.lat, -13); k.zone('camera', s.at, [21, 26, 19], { rot: s.rot, cam: { dist: 0.96, height: 0.96, fov: 1.1 } }); }
  k.zone('camera', P.arr(P.MOON_AT), [60, 60, 60], { cam: { dist: 1.2, height: 1.1, fov: 1.08 } });
}
export function flight(k: TrackKit): void {
  const v = (lon: number, lat: number, h: number): V3 => P.on(lon, lat, h).at; k.flyover({ from: [300, 60, -300], to: [150, 200, -230], lookFrom: [0, 0, 0], lookTo: [0, 84, -34], dur: 3.4 }, { from: v(338, 13, 17), to: v(327, 5, 10), lookFrom: v(312, -14, 6), lookTo: v(304, -14, 9), dur: 2.8 }, { from: v(38, -16, 18), to: v(52, -8, 15), lookFrom: v(66, 10, 34), lookTo: v(76, 14, 24), dur: 2.8 }, { from: v(5, -14, 11), to: v(1, -5, 5), lookFrom: v(346, 1, 20), lookTo: v(345, 0, 17), dur: 2.8 });
}
