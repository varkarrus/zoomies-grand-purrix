// BACKYARD BURROW: the ants. A nursery that keeps its eggs warm on the geyser, a tube they run in all the way round, and what they have carried off from ninety years of picnics.
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import type { Pipe } from '../feats.ts';
import { BELTS, LATE_BELT, LEAP, NURSERY, NURSERY_HALL, PANTRY, PANTRY_HALL, TUBE } from './burrow_plan.ts';
import { bed, gallery, ground, hall, mouth } from './burrow_rock.ts';
import { nurseryDoor } from './burrow_bones.ts';

const round = (x: number, y: number, mid: number, more = 9): boolean => Math.hypot(x - TUBE.a[0], y - mid) < TUBE.r + more;
export function nursery(k: TrackKit): void {
  hall(k, NURSERY_HALL, { mat: 'amber', rough: 2, cell: 6, wall: 0.2, open: (x, y, z) => nurseryDoor(x, y, z) || (z < 104 && round(x, y, -33, z < 95 ? 9 : 4)) /* where the wall comes round the corner it stands in front of the rim and has to stay */ }); ground(k, NURSERY_HALL, [NURSERY], { mat: 'nestfloor', dip: (x, z) => (z < 97 && Math.abs(x - TUBE.a[0]) < 14 ? 3 : 0) }); bed(k, NURSERY, { mat: 'antroad', edge: 'kerbstone', side: 'nestfloor' });
}
/** Tube gravity from one hall to the next. */
export function tube(k: TrackKit): Pipe {
  collar(k, 92.4, -33, 1); collar(k, -2.6, -39.3, -1); const P = F.pipe(k, { along: [TUBE.a, TUBE.b], r: TUBE.r, mat: 'tube', reach: 0.4 }); return P;
}
/** The rim round either end of the tube: closes the gap between it and the wall of the hall. */
function collar(k: TrackKit, z: number, y: number, face: 1 | -1): void { k.lathe([[TUBE.r + 22, -3], [TUBE.r + 15, 0.2], [TUBE.r + 8, 1.3], [TUBE.r + 4, 1.7], [TUBE.r + 1.4, 1.5], [TUBE.r + 0.5, 0.2]], { mat: 'amber', at: [TUBE.a[0], y, z], rot: [90 * face, 0, 0], sides: 40, world: true }); }
/** Belts woven from grass. They are the only thing down here that is in more of a hurry than the ants, and on the last lap they are in a panic. */
export function belts(k: TrackKit, way: 1 | -1 = 1): void { // -1: they run the other way, and lie on the other side: the right hand of whoever comes from there
  const late = LATE_BELT[way > 0 ? 'front' : 'back']; for (const { on, from, to } of BELTS.map((b) => (b.on === late.on ? late : b))) {
    const side = 4.2 * way, S = on.way(from, to, 5, 3.4, side); k.road((way > 0 ? S : S.reverse()).map(({ p, w }) => ({ p: [p[0], p[1] + 0.12, p[2]], w })), { mat: 'belt', thick: 0.1, curb: 'root', curbH: 0.12, curbW: 0.35 });
    const n = Math.round((to - from) / 14); for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n, m = (a + b) / 2, p = on.off(m, side, 1.2); k.zone('current', p, [7.6, 3, (b - a) * 1.12], { rot: on.yaw(m), path: way > 0 ? [on.off(a, side), on.off(m, side), on.off(b, side)] : [on.off(b, side), on.off(m, side), on.off(a, side)], power: (c) => (c.finalT >= 0 ? 17 : 9) }); }
  }
}
/** Somebody has let a lump fall. It lies on the inside of the bend and is as slippery as it is sweet. */
export function sugar(k: TrackKit, way: 1 | -1 = 1): void {
  for (const [a, b, r, w] of [[8, 30, -3.6, 3.4], [44, 62, -4, 3]]) k.road(PANTRY.way(a, b, 4, w, r * way).map((q, i, L) => ({ p: [q.p[0], q.p[1] + 0.1, q.p[2]], w: w * Math.sqrt(Math.max(0.12, 1 - (2 * (i / (L.length - 1)) - 1) ** 2)) })), { mat: 'sugar', thick: 0.1 });
}
export function pantry(k: TrackKit): void {
  hall(k, PANTRY_HALL, { mat: 'amber', rough: 2, cell: 6, wall: 0.2, open: (x, y, z) => (z > -8 && round(x, y, -39.4)) || (x < 112 && Math.abs(z + 38) < 14 && y < -31) }); ground(k, PANTRY_HALL, [PANTRY], { mat: 'nestfloor' }); bed(k, PANTRY, { mat: 'antroad', edge: 'kerbstone', side: 'nestfloor' });
  gallery(k, LEAP, { mat: 'amber', w: 13, h: 19, rough: 1.4 }); mouth(k, LEAP, 1, { mat: 'amber', w: 13, h: 19, out: 14 }); mouth(k, LEAP, LEAP.len - 0.5, { mat: 'rockface', w: 13, h: 19, out: 25, face: -1, below: 9 });
  k.box(16, 11.8, 40, { mat: 'rockface', at: [81.4, -64, -38], solid: false }); // the ledge stands on something: a mouth has no sill
}
/** Two arrows on the ceiling. Whoever has come that far may as well have something from it. */
export function ceilingPads(k: TrackKit, P: Pipe): void { for (const s of [34, 50, 66]) { const q = P.at(s, 180, 0.12); k.group({ at: q.at, rot: q.rot }, () => k.boostPad([0, 0, 0], 0, { w: 4.4, l: 6 })); } }
