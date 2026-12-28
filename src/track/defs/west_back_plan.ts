// THE TAIL END, part 1: where the new pieces are, and the clock that runs backwards.
import type { MotionContext, RouteNode, StarData, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { LAP, LEAD } from './west_book.ts';
import { Trails } from './west_land.ts';
import { dune, HOLE, laneX, RAD, WIRE, Y } from './west_plan.ts';

// ---------------------------------------------------------------------------------------------------------------- the clock

/** Length of this lap. As on the front, a few units more or less do not matter. */
export const LONG = 1373;
/** [place on this lap, the same place on the front's lap]: the tale is the front's, told from its end. */
const SAME: [number, number][] = [[0, 1399], [99, 1300], [212, 1190], [300, 1118], [369, 1044], [399, 1012], [476, 930], [557, 800], [635, 740], [708, 668], [789, 590], [849, 540], [882, 492], [1003, 335], [1043, 290], [1115, 215], [1291, 60], [LONG, 0]];
const front = (s: number): number => { for (let i = 1; i < SAME.length; i++) if (s <= SAME[i][0]) { const [a, b] = SAME[i - 1], [c, d] = SAME[i]; return b + ((d - b) * (s - a)) / (c - a); } return 0; };
/** How far the front's tale would be, had it been told to the end three times and were now being taken back, `lag` units behind the one who runs ahead of the leader. */
const taken = (c: MotionContext, lag: number): number => { const b = Math.max(0, (c.chase?.tale ?? (c.leaderLap - 1) * LONG + LEAD) - lag), n = Math.floor(b / LONG); return (2 - n) * LAP + front(b - n * LONG); };

/** Seconds the river takes to run off once the leader has begun the last lap. */
const DRY = 12.5;
/**
 * Builds the front's pieces and lets them live backwards. Whatever asks how far the tale is gets the front's three tellings from the last to the first: the houses lose a storey each time the tale has been past,
 * the lion turns back into an ogre, the flood runs off and leaves a puddle. `retell` = everything built inside does; outside of it this is an ordinary kit.
 * `lag` = so far behind the one who runs ahead of the leader, `flip` = time itself runs the other way, `late` = what only opens on the last lap still does.
 */
export class Retold extends Trails {
  private on = false; private lag = 0; private flip = false; private late = false;
  retell(o: { lag?: number; flip?: boolean; late?: boolean }, fn: () => void): void { this.on = true; this.lag = o.lag ?? 0; this.flip = o.flip ?? false; this.late = o.late ?? false; try { fn(); } finally { this.on = false; } }
  private ctx(more = 0, lag = this.lag): (c: MotionContext) => MotionContext {
    const own: MotionContext = { leaderLap: 1, finalT: -1, chase: { tale: 0 } }, late = this.late;
    return (c) => { const pace = c.pace ?? 1; own.leaderLap = 4 - c.leaderLap; own.finalT = late ? c.finalT : c.finalT < 0 ? 1000 : Math.max(0, DRY - c.finalT * pace) / pace; own.pace = pace; own.fired = c.fired; own.chase!.tale = taken(c, lag) + more; return own; };
  }
  override mover(name: string, o: Parameters<TrackKit['mover']>[1]): number {
    if (!this.on) return super.mover(name, o);
    const to = this.ctx(), way = this.flip ? -1 : 1, { motion, hazard } = o, when = hazard?.when;
    return super.mover(name, { ...o, motion: (t, p, q, c) => motion(t * way, p, q, to(c)), ...(hazard && when ? { hazard: { ...hazard, when: (t, c) => when(t, to(c)) } } : {}) });
  }
  override star(name: string, who: StarData['who'], o: Parameters<TrackKit['star']>[2]): this {
    if (!this.on) return super.star(name, who, o);
    if (who === 'noname') return this; // he stands where the other side sees him: west_back_scene.ts
    const to = this.ctx(), { motion, when } = o; return super.star(name, who, { ...o, ...(motion ? { motion: (t, p, q, c) => motion(t, p, q, to(c)) } : {}), ...(when ? { when: (t, c) => when(t, to(c)) } : {}) });
  }
  /** Words are said once a lap: they change when the tale itself comes past, whatever `lag` says, and not under the eyes of whoever is reading them. */
  override board(o: Parameters<TrackKit['board']>[0]): this { if (!this.on || typeof o.words !== 'function') return super.board(o); const to = this.ctx(LAP, 0), words = o.words; return super.board({ ...o, words: (t, c) => words(t, to(c)) }); }
  /** Roads and rails of the front's other ways are used, the ways themselves are not. */
  override alt(...a: Parameters<TrackKit['alt']>): this { return this.on ? this : super.alt(...a); }
  override sign(o: Parameters<TrackKit['sign']>[0]): this { const t = this.on && o.text ? TURNED[o.text] : undefined; return super.sign(t ? { ...o, ...t } : o); }
}
/** Lettering over the road, on the side one comes from now. */
const TURNED: Record<string, { at: V3; rot: number; text: string }> = { 'LOW BRIDGE\n(for humans)': { at: [0, 17.5, 0.04], rot: 180, text: 'STILL LOW\n(for humans)' } };

// ---------------------------------------------------------------------------------------------------------------- the books

/** Three books and the end of the ogre's house: the way from the dune to his roof. `s` = distance from the foot, along the line on which the front glides down. */
export const BOOKS = { z: 82, yaw: Math.atan2(laneX(1) - laneX(82), 1 - 82) / RAD, foot: 13.3, first: 15, each: 23.5, rise: 9 } as const;
/** How far each book reaches to the left and to the right of that line. On the right they are as wide as the garland above them needs: whoever drops off it lands on a book. */
export const WIDE: readonly [left: number, right: number][] = [[13.6, 21.4], [9.3, 17], [8.6, 16.6]];
const by = BOOKS.yaw * RAD;
/** A place on that line, `side` to the left of it. */
export const stair = (s: number, y: number, side = 0): V3 => [laneX(BOOKS.z) + Math.sin(by) * s + Math.cos(by) * side, y, BOOKS.z + Math.cos(by) * s - Math.sin(by) * side];
export const riser = (i: number): number => BOOKS.first + i * BOOKS.each;
export const topOf = (i: number): number => (i < 0 ? BOOKS.foot : i > 2 ? Y.roof : BOOKS.foot + (i + 1) * BOOKS.rise);

/** To the left of the books: the sand between them and the rock with the ledge above it, a dead end on three sides, and the back of the yard behind the third one. To the right: the ledge that the first one leaves beside the others, and round the back of the ogre's rock. */
export const LOST: [at: [x: number, z: number][], y: number][] = ([[[[17, 15.5], [36, 15.5], [40, 21], [59, 22], [57, 30], [45, 60], [17, 60]], 20.6], [[[60, 9], [60, 34], [92, 34], [92, 9]], Y.yard], [[[42.5, -17.4], [42.5, -44], [86, -44], [86, -17.4]], 22.3], [[[86, -13], [86, -56], [150, -56], [150, -13]], 25.4]] as const).map(([P, y]) => [P.map(([s, side]) => { const p = stair(s, 0, side); return [p[0], p[2]]; }), y]);
/** The garland of last night's party: from the bow on the last present over all three books to the roof. It passes close over the edge of every lid, and there is a book under it all the way: whoever drops off is on the road again. */
export const GARLAND: V3[] = [stair(2.6, 19.4, -14.6), stair(6, 19.75, -14.6), stair(15, 23.1, -14.2), stair(38, 32.3, -12), stair(62, 41.6, -9), stair(86, 51.1, -4.2), stair(89, 52.1, -3.2)];
/** On the dune before the books: a place on it, `side` to the left of the lane. */
export const sandy = (s: number, side: number): V3 => { const p = stair(s, 0, side); return [p[0], dune(p[2]) + 0.6, p[2]]; };
/** Off the lane, over the sand and up a heap of presents, to the bow the garland is tied to. No crest in it: whoever is thrown into the air up there comes down beside the line. */
export const BOARDS: V3[] = [sandy(-61, -7.2), sandy(-51, -10.6), sandy(-41, -13.4), stair(-30, 9.9, -14.6), stair(-18, 14.9, -14.6), stair(-7, 18.4, -14.6), stair(4, 19.7, -14.6)];
/** The hole somebody has gnawed into the first book, `side` of its middle. It leads to the foot of the front's mouse hole. */
export const GNAWED = { side: 7, w: 9.4, h: 6.8 } as const;
export const TUNNEL: V3[] = [stair(BOOKS.first - 0.4, 13.3, GNAWED.side), stair(28, 13.3, 6.5), stair(41, 13.4, 6.7), HOLE[8]];

// ---------------------------------------------------------------------------------------------------------------- over the rim

/** From the foot of the tiles across the top of the ogre's rock to where it ends high above the fields. */
export const RIM: V3[] = [[214, 40.6, -54], [207.6, 38.2, -51], [203.6, 38.1, -44], [201.6, 38.1, -34], [199.6, 38.1, -20], [196, 38.1, -4], [191.4, 38.1, 9], [186, 38.1, 21]];
export const RIM_END = RIM[RIM.length - 1];
/** For the daring: across the bare rock to its western edge, and from there over the ledge straight into the lane through the corn. */
export const EDGE: V3[] = [[201, 38.12, -32], [196.6, 38.12, -19], [187.6, 38.12, -8.4], [176.6, 38.12, -1], [164.6, 38.12, 5.4]];
/** Where he lands who flies from there: in the front's bend round the corn, at this angle of it. */
export const DOWN_AT = 33;

// ---------------------------------------------------------------------------------------------------------------- up out of the river

/** The ogre's trousers, hung over the edge of the deck to dry: how far their front stands before the deck, half their width. */
export const TROUSERS = { x: -4.4, half: 9 } as const;

/** The telegraph wire ends on the inner side of the last wagons: over the middle it would hang before the eyes of everybody who leaves the train. */
export const LINE: V3[] = [...WIRE.slice(0, 4), [-101.8, 14.9, 44], [-105.6, 12.5, 24], [-106.8, 11.2, 8]];

export const N = (p: V3, w = 4, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
