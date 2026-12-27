// Case Closed, part 1: the plan. What the Backside adds to the front's places (noir_plan.ts): the clock of the weather, which runs down here instead of up, and every path that the front has not got.
// +x is east, -z is north. The lap runs anticlockwise: west into the club, up the letters, over the roofs and down to the alley, then east along Gutter Lane, or through the drain beside it, and north up Main Street.
import type { MotionContext, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import { ALLEY, CLUB, FLIGHT, GATE, IN, LANE, LEAP, NEXT, ROPE, SLOT, STREET, TOP, Walk, type Step } from './noir_plan.ts';

// ---------------------------------------------------------------------------------------------------- weather

/** Units of a lap, near enough for the weather. */
export const LAP = 1228;
/** How far the leader has come, in laps, without a jump at the line: a runner nobody sees keeps count (`more.chasers` in noir_back.ts). In menus and tests only the lap is known. */
export const gone = (c: MotionContext): number => (c.chase?.tide !== undefined ? c.chase.tide / LAP : c.leaderLap - 1 ? c.leaderLap - 0.5 : 0);
/** What is left of the flood in Gutter Lane: 1 = to the brim, 0 = puddles. It begins to go when the leader begins his second lap; whoever is still afloat then is set down gently. */
export const flood = (c: MotionContext): number => 1 - ease(1.0, 1.32, gone(c));
/** The kerb: how far the taxis have drifted apart to their ranks, 0 .. 1. */
export const parked = (c: MotionContext): number => ease(1.08, 1.36, gone(c));
export const BRIM = -4.2, DRY = -14;
export const tide = (_t: number, c: MotionContext): number => DRY + (BRIM - DRY) * flood(c);
/** The switch at the top of the lane: 0 = into the lane, 1 = into the drain. */
export const points = (_t: number, c: MotionContext): number => { const x = Math.max(0, Math.min(1, ((c.finalT < 0 ? -1 : c.finalT * (c.pace ?? 1)) - 0.4) / 1.1)); return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------------------------------------------- places

/** A path of the front the other way round. */
export const turned = (P: readonly Step[]): Step[] => [...P].reverse().map((q) => ({ p: [...q.p] as V3, w: q.w }));

/** The four letters: a landing in front of the club's back door, then blocks that one vaults, 6 higher each; the last one is the roof next door. `x` = the face with the letter. */
export const LETTERS = [{ c: 'B', x: 20, z: -125.6 }, { c: 'L', x: 4, z: -128.4 }, { c: 'U', x: -12, z: -131.2 }, { c: 'E', x: NEXT.x1, z: NEXT.z }] as const;
export const RISE = 6, FOOT = NEXT.y - 4 * RISE, HALF = 8.5;
export const topOf = (i: number): number => FOOT + RISE * (i + 1);
/** The big umbrella on that roof, and the boards that stick out from the highest one to meet whoever it throws. */
export const DOME = { x: NEXT.x0 + 4.8, y: NEXT.y, z: NEXT.z, r: 6.4 } as const;
export const TONGUE = { x0: LEAP[0], x1: LEAP[0] + 8, y: LEAP[1], z0: LEAP[2] - 1.5, z1: LEAP[2] + 8.5 } as const;

/** Down the fire escape. It ends level with the roof of the rope merchant, higher than on the front, and that roof ends in the air above the alley. */
const steps = FLIGHT.pts.map((q): Step => ({ p: [q.p[0], q.p[1] < 29.5 ? 29.5 - ((29.5 - q.p[1]) * (29.5 - ROPE.top)) / (29.5 - FLIGHT.pts[0].p[1]) : q.p[1], q.p[2]], w: q.w }));
/** The same as a path with marks, for whoever builds it. */
export const STAIRS: Walk = Object.assign(Object.create(Walk.prototype) as Walk, FLIGHT, { pts: steps });
export const DESCENT: Step[] = [...turned(steps), { p: [ROPE.x, ROPE.top, ROPE.back - 5], w: 7 }, { p: [ROPE.x, ROPE.top, ROPE.back], w: 7 }];
export const JUMP: V3 = [ROPE.x, ROPE.top, ROPE.z];

/** The washing line starts on the skylight roof beside the umbrella and ends over the shaft between the walls. */
export const CORNER = { x0: NEXT.x1 - 10.5, x1: NEXT.x1, z0: NEXT.z + 9, z1: NEXT.z + 19 } as const;
/** Over the roof it goes on into the shaft between the walls, down, and out at the bottom through the doorway. */
export const CHUTE: V3[] = [[-131.4, 38.2, -8.6], [-137, 37, -4.6], [-140.4, 31.6, -3.3], [-141.8, 22, -3.2], [-142.6, 13, -3.2], [-145.6, 6.9, -3], [-151, 5.2, -1.4], [-155.4, 4.7, 3], [-157, 4.5, 9.6]];
export const WIRE: V3[] = [[-38.8, NEXT.y + 1.6, -126.9], [-44.6, NEXT.y + 1.5, -122], [-60, NEXT.y + 0.3, -103.6], [-92, NEXT.y - 0.6, -58], [SLOT.x1 + 15.4, SLOT.top + 1.3, SLOT.z - 11]];

/** Gutter Lane from the alley to the gate, eastwards. */
export const EAST = turned(LANE.pts);
export const NORTH = turned(STREET.pts);
/** Where the road divides: the hinge of the switch, how long its leaf is, and which way it looks shut and open. */
export const HINGE: [number, number] = [TOP[0] + 11.8, TOP[2] + 35], LEAF = 26, SHUT = -90, OPEN = -189;

/** The storm drain. A culvert at the end of the alley, down, along under the lane, and up again to the gate; round, and one may run all the way round it. */
export const BORE = 11, MOUTH: V3 = [TOP[0], TOP[1] + BORE, TOP[2] + 36], VENT: V3 = [GATE[0], GATE[1] + BORE, GATE[2] + 45];
const S = 80, R = 30, deep = -24, bend = (cx: number, cz: number, from: number, to: number, y0: number, y1: number): V3[] => [0, 0.03, 0.17, 0.33, 0.5, 0.67, 0.83, 0.97, 1].map((u): V3 => { const a = ((from + (to - from) * u) * Math.PI) / 180; return [cx + R * Math.cos(a), y0 + (y1 - y0) * ease(y1 < y0 ? 0 : -0.2, y1 < y0 ? 1.2 : 1, u), cz + R * Math.sin(a)]; });
const west = bend(MOUTH[0] + R, S, 180, 90, MOUTH[1], -14.5), east = bend(VENT[0] - R, S, 90, 0, -14.5, VENT[1]), a = west[8], b = east[0];
/** In five pieces, so that the pull of one does not reach the lane above another. */
export const DRAIN: { fall: V3[]; dive: V3[]; long: V3[]; rise: V3[]; vent: V3[] } = {
  fall: [MOUTH, west[0]], dive: west,
  long: [a, ...[0.045, 0.13, 0.27, 0.42, 0.57, 0.72, 0.87, 0.955].map((u, i): V3 => [a[0] + (b[0] - a[0]) * u, [-18, -21.5, deep, deep - 1, deep - 1, deep, -21.5, -18][i], a[2] + [0, 0, -9, 9, -9, 9, 0, 0][i]]), b],
  rise: east, vent: [east[8], VENT],
};

export { ALLEY, CLUB, GATE, IN, LEAP, NEXT, ROPE, SLOT, STREET, TOP, Walk };
