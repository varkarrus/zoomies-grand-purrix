// Going Up: what makes it a race. Arrows, item boxes, kibble along the lines worth finding, things to push off ledges, the flight round the building.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { LIFT, planDrop, planInner, planTrough, POST } from './scaffold_back_plan.ts';
import { chevrons } from './scaffold_parts.ts';
import { H, LANE_Z, LINE_X, P2, P3, Plan } from './scaffold_plan.ts';
import { clutterKinds } from './scaffold_race.ts';

/** `E` = the way out, `D` = down through the tree, `F` = the cement at the end, `T` = the way through the pipe. All of them read in the direction of the race. */
export function goodies(k: TrackKit, E: Plan, D: Plan, F: Plan, T: Plan): void {
  const e = E.at, d = D.at, C = planTrough(), G = planDrop(D.h(17)), I = planInner(16); const row = (P: Plan, s: number, count: number, gap: number, side = 0): void => { k.items(P.p(s, side), P.deg(s), { count, gap }); };
  chevrons(k, E, e.h4 + 8, 7); chevrons(k, D, d.jib - 16); chevrons(k, D, d.p3a - 24, 5); chevrons(k, D, d.gap0 + 7, 5); chevrons(k, D, d.p2a - 1, 4.6, 0, 5, 0.6); chevrons(k, F, 76); chevrons(k, I, I.at.rim + 16, 4); chevrons(k, new Plan(24, 32.4, 90).line(33).heights([[0, 74.2], [23, H.p3 + 8.2], [33, H.p3 + 6.2]]), 17, 4.6); chevrons(k, D, d.ramp + 16, 7);
  row(E, e.h4 + 34, 5, 3.2); row(D, 44, 5, 2.8, 1); row(D, d.p3b - 20, 5, 2.6); row(F, F.at.flat - 14, 5, 3); k.items([-4, 74.4, 32.4], 90, { count: 2, gap: 2.4 }); // two on the girder, for those who dare
  const line = (P: Plan, s0: number, s1: number, n: number, side = 0, lift = 0.8): void => { k.kibble(Array.from({ length: 5 }, (_, i) => P.p(s0 + ((s1 - s0) * i) / 4, side)), n, lift); };
  line(E, e.h4 + 60, E.length - 44, 6, 5); line(T, 10, T.length - 30, 5); k.kibble([[LIFT.x0 + 3, 34, LIFT.z], [LIFT.x0 + 3, 104, LIFT.z]], 8, 0); k.kibble([[POST.x + 1.4, 26, POST.z], [POST.x + 1.4, 108, POST.z]], 6, 0);
  line(G, 18, G.length - 26, 5); line(D, d.p1b + 40, d.p2b - 14, 4, -3); line(C, 22, 60, 5, 1.5); line(I, I.at.rim + 12, I.length - 22, 6); line(F, F.at.lip + 1, F.at.far - 1, 3, 0, 4.4); line(D, d.gap2 + 8, d.gap1 - 8, 4);
  k.kibble(Array.from({ length: 6 }, (_, i): V3 => { const t = (150 - i * 28) / 57.2958; return [P3 + Math.sin(t) * 10.4, 63.6, -Math.cos(t) * 10.4]; }), 5, 0);
}

export function zones(k: TrackKit, T: Plan): void {
  const m = T.p(T.length / 2); k.zone('reverb', [P2, 56, 16], [26, 28, 28], { power: 0.4 }); k.zone('reverb', [m[0], 6, m[2]], [46, 12, 22], { power: 0.8 });
  k.zone('camera', [(LIFT.x0 + LIFT.x1) / 2, 66, LIFT.z], [26, 100, 18], { cam: { height: 1.8, dist: 0.85, pitch: -6 } }); // going up at that speed the camera would trail below the floor
  k.zone('trigger', [LINE_X - 60, 8, LANE_Z], [8, 24, 28], { name: 'arm' }); // the hill in the east gets up when the first cat is on the last straight
}

export function flyover(k: TrackKit): void {
  k.flyover({ from: [150, 30, -128], to: [70, 78, -128], lookFrom: [40, 24, -50], lookTo: [0, 92, -44], dur: 3.8 }, { from: [-70, 124, -150], to: [-164, 84, -96], lookFrom: [-10, 92, -40], lookTo: [-62, 52, -24], dur: 3.8 }, { from: [92, 15, -108], to: [150, 6, -101], lookFrom: [230, 16, -80], lookTo: [240, 10, -86], dur: 3.6 });
}

/** Things to push off. Sides are chosen so that the racing line stays clear. */
export function clutter(k: TrackKit, E: Plan, D: Plan, F: Plan): void {
  clutterKinds(k); const e = E.at, d = D.at, put = (kind: string, P: Plan, s: number, side: number, rot?: number): void => { k.knock(kind, P.p(s, side, 0.02), { rot }); };
  for (const s of [e.h4 + 22, e.h4 + 26, e.h4 + 74, e.h4 + 78]) put('cone', E, s, s > e.h4 + 50 ? 7.6 : -7.6); for (const [s, q] of [[52, 4.4], [56, 4.4], [d.p2b - 30, 4.6], [d.p2b - 26, 4.6], [d.p2b + 30, -5.6], [d.p2b + 34, -5.6], [d.p3b - 8, 9.6], [d.p3b - 4, 9.8]] as const) put(k.rng.pick(['hat', 'hat', 'lunch', 'bucket']), D, s, q);
  for (const [s, q] of [[d.p3b - 60, 5.4], [d.p3b - 52, 5.4], [d.p3b - 44, 5.4]] as const) put('wet', D, s, q, D.deg(s)); for (const [s, q] of [[d.h1e + 20, 6.6], [d.h1e + 24, 6.6], [d.h1e + 60, 6.6], [d.h1e + 64, 6.6]] as const) put('hat', D, s, q);
  for (const [s, q] of [[F.at.flat, 8], [F.at.flat + 5, 8.2], [F.at.flat, -8], [F.at.flat + 5, -8.2]] as const) put('cone', F, s, q); for (const s of [d.ramp + 30, d.ramp + 34, d.ramp + 60, d.ramp + 64]) put('cone', D, s, 7.8);
  for (const [x, y, z] of [[70, H.p3, 9.8], [66, H.p3, 9.4], [-62, H.q1, -14], [-66, H.q1, -15]] as const) k.knock('lunch', [x, y + 0.02, z]);
}
