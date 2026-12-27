// Scaffold Scramble: what makes it a race. Chevrons, item boxes, kibble along the lines worth finding, warm air, camera hints, things to knock off ledges, the flight over the yard.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { chevrons } from './scaffold_parts.ts';
import { H, LANE_Z, LINE_X, P1, P2, P3, TIP_X } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';

export function goodies(k: TrackKit, U: Plan, B: Plan, S: Plan): void {
  const a = U.at, b = B.at; const row = (P: Plan, s: number, count: number, gap: number, side = 0): void => { k.items(P.p(s, side), P.deg(s), { count, gap }); };
  chevrons(k, U, a.ramp - 6, 7); chevrons(k, U, a.h1e - 10); chevrons(k, U, a.p1b + 14); chevrons(k, B, b.h4e - 6, 7);
  row(U, 58, 6, 3); row(U, a.p1a + 10, 5, 2.8); row(U, a.jib - 46, 5, 2.8); row(B, b.pom + 24, 5, 3.2);
  k.items([-48.5, 107.3, -38.2], 104, { count: 2, gap: 3 }); // in mid-air, for those who kick off the scratching board
  // kibble: every line somebody ought to find
  const line = (P: Plan, s0: number, s1: number, n: number, side = 0, lift = 0.8): void => { k.kibble(Array.from({ length: 5 }, (_, i) => P.p(s0 + ((s1 - s0) * i) / 4, side)), n, lift); };
  k.kibble([[2, 14.5, LANE_Z], [-6, 17, LANE_Z], [-14, 15, LANE_Z]], 4); line(U, a.h1 + 40, a.h1 + 75, 4, -4); line(U, a.gap0, a.gap1, 3, 0, 4); line(U, a.p3a + 10, a.p3a + 40, 4, 3.5);
  k.kibble([[1.5, 45, -19.4], [6, 52, -19.5], [15, 57.6, -19.6], [26, 59, -19.8]], 5, 0); k.kibble(Array.from({ length: 7 }, (_, i): V3 => { const t = ((20 + i * 25) * Math.PI) / 180; return [P3 + Math.sin(t) * 10.4, 63.6, -Math.cos(t) * 10.4]; }), 5, 0); k.kibble([[8, 78.6, 32.4], [-2, 75.4, 32.4], [-12, 75.4, 32.4], [-22, 80, 32.4]], 5, 0);
  k.kibble([[-56.4, 80, -34.8], [-56.4, 98, -34.8]], 4, 0); const y = (x: number): number => U.h(a.jib) + ((x + 72) * (H.tip - H.jib)) / 62 + 1.1; k.kibble([[-30, y(-30), -57.6], [36, y(36), -57.6]], 5, 1); line(S, 4, S.at.out, 4);
  k.kibble([[-3, 112, -50], [6, 106.5, -50], [15, 97.5, -50], [26, 80, -50], [38, 56, -50], [50, 32, -50]], 6, 0); line(B, b.h4 + 20, b.h4 + 90, 5, -5.5);
}

export function zones(k: TrackKit, U: Plan, S: Plan): void {
  k.zone('camera', [LINE_X + 16, 8, LANE_Z], [58, 22, 28], { cam: { pitch: -9, fov: 1.06 } }); // from the grid one can see the end of the diving board
  k.zone('camera', [TIP_X + 42, 60, -50], [84, 100, 40], { cam: { pitch: 7, fov: 1.1, dist: 1.12 } }); // look where you are falling
  k.zone('trigger', U.p(U.at.jib + 4, 0, 4), [6, 14, 16], { name: 'arm' }); k.zone('trigger', [-40, 111, -40.5], [10, 12, 8], { name: 'arm' }); // whichever way somebody gets there
  k.zone('reverb', [P2, 56, 16], [26, 28, 28], { power: 0.4 }); const m = S.p(S.at.out / 2); k.zone('reverb', [m[0], 6, m[2]], [46, 12, 22], { power: 0.8 });
}

/** Hot air from the drying machines, as [x, z, push]: a hand in the back and a little lift for everybody who has the ears out. */
export const WARM: [number, number, number][] = [[56, -43, 34], [112, -38, 26]];
/** The way home through the air, as [x, y, z, heading]: hoops to aim at, because up there nothing else says where to turn. Cats of every class pass these points within three units. */
export const HOOPS: [number, number, number, number][] = [[136, 102, -38, 90], [166, 97.5, -38.3, 93], [194, 92, -43.5, 113], [210.8, 85.5, -70, 183], [195, 79, -90.5, 248], [158, 69, -92.2, 270]];
/** Open up on the diving board and sail over the whole yard, round the far crane and right across the finish line. Nobody up there to push, and two boxes nobody else gets. */
export function glide(k: TrackKit, U: Plan): void {
  const n = (x: number, y: number, z: number, w = 8): RouteNode => ({ p: [x, y, z], w, air: true });
  k.alt('glide', { from: 'glide', to: 'ramp', weight: 0.25, skill: 0.5 }, [{ ...U.node(U.at.tip - 1.4), jump: 'glide' }, n(-2, 117.5, -49.4), n(8, 120.5, -48), n(28, 118.5, -45), n(52, 113, -42), n(80, 110.5, -39.5), n(110, 105, -38), n(140, 101, -38), n(166, 96, -38), n(184, 92, -39), n(203, 87, -46), n(212, 82, -65), n(204, 82, -83), n(187, 78, -91.4), n(172, 74, LANE_Z), n(157, 69.5, LANE_Z), n(143, 65, LANE_Z), n(132, 58, LANE_Z), n(122, 43, LANE_Z), n(113, 20, LANE_Z), { p: [105, 0, LANE_Z], w: 7 }, { p: [95, 0, LANE_Z], w: 7 }]);
  for (const [x, z, push] of WARM) k.zone('wind', [x, 62, z], [24, 124, 26], { dir: [push, 26, 0], power: 4 });
  k.items([84, 108, -39.4], 90, { count: 3, gap: 4 }); for (const [x, y, z] of HOOPS) k.kibble([[x, y, z], [x, y + 0.1, z]], 1, 0);
}

export function flyover(k: TrackKit): void {
  k.flyover({ from: [-150, 66, 78], to: [-40, 92, 104], lookFrom: [-30, 58, 0], lookTo: [30, 70, 0], dur: 4 }, { from: [-55, 121.5, -45], to: [5, 119.5, -50], lookFrom: [80, 96, -48], lookTo: [74, 0, -51], dur: 3.8 }, { from: [148, 4.4, -101], to: [212, 7.4, -95], lookFrom: [20, 40, -70], lookTo: [40, 48, -70], dur: 3.6 });
}

/** What gets pushed off things here. */
export function clutterKinds(k: TrackKit): void {
  k.knockKind('hat', { radius: 0.62, height: 0.75, sound: 'plastic', build: () => { k.lathe([[0.86, 0], [0.86, 0.1], [0.6, 0.16], [0.56, 0.42], [0.36, 0.68], [0, 0.76]], { mat: 'hat', sides: 12 }); k.box(0.16, 0.5, 1.1, { mat: 'hat', at: [0, 0.32, 0], round: 0.07 }); } });
  k.knockKind('cone', { radius: 0.6, height: 1.9, sound: 'plastic', build: () => { k.box(1.3, 0.14, 1.3, { mat: 'orange', at: [0, 0, 0] }); k.lathe([[0.5, 0.14], [0.34, 0.75]], { mat: 'orange', sides: 10 }); k.lathe([[0.34, 0.75], [0.23, 1.2]], { mat: 'white', sides: 10 }); k.lathe([[0.23, 1.2], [0.08, 1.85], [0, 1.9]], { mat: 'orange', sides: 10 }); } });
  k.knockKind('lunch', { radius: 0.6, height: 1, sound: 'metal', build: () => {
    k.box(1.2, 0.74, 0.7, { mat: 'boardblue', round: 0.12 }); k.box(1.23, 0.05, 0.73, { mat: 'dark', at: [0, 0.47, 0] }); k.tube([[-0.28, 0.7, 0], [-0.28, 0.95, 0], [0.28, 0.95, 0], [0.28, 0.7, 0]], 0.05, { mat: 'white', sides: 5, straight: true }); for (const q of [-1, 1]) { k.box(0.2, 0.2, 0.05, { mat: 'hat', at: [0, 0.4, q * 0.36] }); k.cyl(0.15, 0.03, { mat: 'white', at: [-0.05, 0.24, q > 0 ? 0.35 : -0.38], rot: [90, 0, 0], scale: [1.7, 1, 1], sides: 8 }); k.cyl(0.13, 0.03, { mat: 'white', at: [0.24, 0.24, q > 0 ? 0.35 : -0.38], rot: [90, 0, 0], sides: 3 }); }
  } });
  k.knockKind('bucket', { radius: 0.6, height: 1.1, sound: 'metal', build: () => { k.lathe([[0.44, 0], [0.6, 1.04], [0.64, 1.1], [0.54, 1.1], [0.5, 0.9], [0, 0.9]], { mat: 'paint', tint: '#c9ccd8', sides: 12 }); k.cyl(0.52, 0.04, { mat: 'paint', tint: '#28b3a6', at: [0, 0.9, 0], sides: 12 }); k.lathe([[0.63, 0.86], [0.66, 1.12], [0.5, 1.13]], { mat: 'paint', tint: '#28b3a6', sides: 12 }); for (const [a, l] of [[20, 0.5], [75, 0.3], [160, 0.42], [250, 0.56], [310, 0.26]] as const) k.group({ rot: a }, () => k.box(0.13, l, 0.06, { mat: 'paint', tint: '#28b3a6', at: [0, 0.92 - l, 0.6], rot: [8, 0, 0] })); k.tube([[-0.6, 1.02, 0], [-0.5, 0.62, 0.5], [0, 0.44, 0.72], [0.5, 0.62, 0.5], [0.6, 1.02, 0]], 0.035, { mat: 'dark', sides: 4 }); } });
  k.knockKind('wet', { radius: 0.62, height: 1.7, sound: 'plastic', build: () => { for (const q of [-1, 1]) k.group({ at: [0, 0, q * 0.4], rot: [-q * 13, 0, 0] }, () => { k.box(1.05, 1.7, 0.08, { mat: 'hat', round: 0.04 }); k.cyl(0.42, 0.03, { mat: 'dark', at: [0, 0.98, q > 0 ? 0.07 : -0.04], rot: [-90, 0, 0], sides: 3 }); k.box(0.62, 0.14, 0.03, { mat: 'dark', at: [0, 0.36, q > 0 ? 0.05 : -0.05] }); }); } }); // caution, wet floor
}

/** Hard hats, cones, tins: standing exactly where cats would push them off. */
export function clutter(k: TrackKit, U: Plan, B: Plan): void {
  clutterKinds(k);
  const put = (kind: string, P: Plan, s: number, side: number, rot?: number): void => { k.knock(kind, P.p(s, side, 0.02), { rot }); }; const a = U.at, b = B.at; // sides are chosen so that the racing line stays clear
  for (const s of [20, 34]) for (const q of [-7.6, 7.6]) put('cone', U, s, q); for (const [s, q] of [[a.pool1 + 14, 6.3], [a.pool1 + 17, 6.4], [a.h1 + 50, -6.3], [a.h1 + 56, -6.2], [a.p1a + 6, 8.8], [a.p1a + 9, 10.4], [a.gap1 + 8, 5], [a.gap2 - 14, -4.6], [a.gap2 - 17, -4.6], [a.p3a + 24, 9.4], [a.p3a + 27, 9.8], [a.p2b + 26, 4.2], [a.p2b + 29, 4.2], [a.p1b + 44, -6.4], [a.p1b + 48, -6.4], [a.p1b + 84, 6.4]] as const) put(k.rng.pick(['hat', 'hat', 'lunch', 'cone']), U, s, q);
  for (const [s, q] of [[50, -8], [54, -8.2], [b.h4 + 30, -7.6], [b.h4 + 34, -7.6], [b.h4 + 80, 7.6], [b.h4 + 84, 7.6]] as const) put('cone', B, s, q);
  for (const [s, q] of [[104, 6.9], [107, 6.6], [303, 6.5], [306, 6.4]] as const) put('bucket', U, s, q); for (const [s, q] of [[643, -6], [661, -5.6], [679, -5.6]] as const) put('wet', U, s, q, U.deg(s)); for (const [s, q] of [[640, 6], [836, -6.6], [839, -6.5]] as const) put('hat', U, s, q); for (const s of [116, 122, 128]) put('cone', B, s, 7.9);
  for (let i = 0; i < 5; i++) { const s = a.tip - 34 + i * 3.6; N.rubberDuck(k, U.p(s, 0.8 - U.w(s), 0.02), { knock: true, scale: 0.32 - i * 0.02, rot: U.deg(s), seed: 0 }); } // in a row, naturally
  // cats of the neighbourhood, wherever it is warm and high and none of their business
  for (const [x, y, z, yaw, pose] of [[-93, H.p1, 11, 150, 'sit'], [-89, H.p1, 15.4, 165, 'wave'], [P2 + 11, U.h(a.p2b - 12) - 1.6, -5, 150, 'loaf'], [P1 - 18, H.q1, -11.5, 280, 'sleep'], [P3 - 8, 97, -13, 215, 'wave'], [P2 - 5, 108, -11.6, 200, 'loaf']] as const) k.spectator([x, y, z], yaw, { pose });
}
