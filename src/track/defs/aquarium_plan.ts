// MIDNIGHT AQUARIUM, the ground plan: every road as straights and arcs, plus the heights and centres everybody else builds around.
// Change a number here and the building, the routes and the animals move along.
import type { V3 } from '../../core/types.ts';

const RAD = Math.PI / 180;

/** Storeys. The tank reaches from SEABED up to WATER; RIM is the terrace around it. */
export const TUBE = -10, SEABED = -19, WATER = 31, RIM = 34;

export interface Pt { p: V3; w: number; bank: number }

/** Draws a road like a turtle does: straights and arcs, so corners have exactly the radius that was planned. Yaw 0 = +z, 90 = +x (left). */
export class Pen {
  x: number; y: number; z: number; yaw: number; w: number; readonly pts: Pt[] = [];
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.yaw = yaw; this.w = w; this.put(0); }
  private put(bank: number): void { this.pts.push({ p: [this.x, this.y, this.z], w: this.w, bank }); }
  /** Straight on for `l`, ending at height `y` and half-width `w`. `ease` smooths the ends of a climb. */
  line(l: number, o: { y?: number; w?: number; ease?: boolean } = {}): this {
    const n = Math.max(1, Math.round(l / 9)), y0 = this.y, w0 = this.w, x0 = this.x, z0 = this.z, s = Math.sin(this.yaw * RAD), c = Math.cos(this.yaw * RAD);
    for (let i = 1; i <= n; i++) { const t = i / n, u = o.ease ? t * t * (3 - 2 * t) : t; this.x = x0 + s * l * t; this.z = z0 + c * l * t; this.y = y0 + ((o.y ?? y0) - y0) * u; this.w = w0 + ((o.w ?? w0) - w0) * t; this.put(0); } return this;
  }
  /** Turns by `deg` (left is positive) around a circle of radius `r`. `bank` leans the road into the corner. */
  arc(r: number, deg: number, o: { y?: number; w?: number; bank?: number; ease?: boolean } = {}): this {
    const n = Math.max(2, Math.round((r * Math.abs(deg) * RAD) / 7)), y0 = this.y, w0 = this.w, a0 = this.yaw, side = Math.sign(deg); const cx = this.x + Math.sin((a0 + 90 * side) * RAD) * r, cz = this.z + Math.cos((a0 + 90 * side) * RAD) * r;
    for (let i = 1; i <= n; i++) { const t = i / n, u = o.ease ? t * t * (3 - 2 * t) : t; this.yaw = a0 + deg * t; this.x = cx - Math.sin((this.yaw + 90 * side) * RAD) * r; this.z = cz - Math.cos((this.yaw + 90 * side) * RAD) * r; this.y = y0 + ((o.y ?? y0) - y0) * u; this.w = w0 + ((o.w ?? w0) - w0) * t; const e = Math.min(1, Math.min(t, 1 - t) * 4); this.put(-(o.bank ?? 0) * side * e); } return this;
  }
  get at(): V3 { return [this.x, this.y, this.z]; }
}

const on = (p: Pen, w = p.w): Pen => new Pen(p.at, p.yaw, w);
export const lift = (pts: Pt[], dy: number): Pt[] => pts.map((q) => ({ ...q, p: [q.p[0], q.p[1] + dy, q.p[2]] }));

// ------------------------------------------------------------------------------------------ the main lap, piece by piece

/** Entrance hall, floor level, under the whale. The finish line is at z = 0. */
export const HOME = new Pen([0, 0, -16], 0, 8.6).line(74);
export const DIVE = on(HOME).line(36, { y: TUBE, w: 7.4, ease: true });
/** The glass tunnel: left, then a long right-hander around the sleeping octopus, then left again into the jellyfish hall. */
export const TUNNEL = on(DIVE).arc(48, 40).arc(44, -110).line(14).arc(40, 70);
/** Where Otto sleeps: the middle of the long bend. */
export const DEN: V3 = [-22.5, SEABED, 153];
/** The jellyfish hall is half a drum around this point: a ramp along the round wall, three flights and two landings, 44 up in half a turn; a window on the ocean along the straight wall.
 * The first 12 degrees are level: that is the forecourt, where one decides between the ramp and the lanterns. */
export const RAMP_R = 60, DRUM: V3 = [TUNNEL.x + RAMP_R, TUBE, TUNNEL.z], DRUM_R = 69.4;
const LEVEL = 12, FLIGHT = 46, LANDING = 15, STEP = (RIM - TUBE) / 3;
export const RAMP = on(TUNNEL, 7.4).arc(RAMP_R, LEVEL).arc(RAMP_R, FLIGHT, { y: TUBE + STEP, bank: 4 }).arc(RAMP_R, LANDING).arc(RAMP_R, FLIGHT, { y: RIM - STEP, bank: 4 }).arc(RAMP_R, LANDING).arc(RAMP_R, FLIGHT, { y: RIM, bank: 4 });
/** The climbing part of it (with a curb), and the middles of the two landings in degrees. */
export const CLIMB = RAMP.pts.slice(RAMP.pts.findIndex((q) => q.p[1] > TUBE + 0.01) - 1), LANDINGS = [LEVEL + FLIGHT + LANDING / 2, LEVEL + 2 * FLIGHT + 1.5 * LANDING];
/** Height of the ramp `deg` degrees round. */
export const rampY = (deg: number): number => { let k = 0; for (const i of [0, 1, 2]) k += Math.max(0, Math.min(1, (deg - LEVEL - i * (FLIGHT + LANDING)) / FLIGHT)); return TUBE + k * STEP; };
/** Out into the night, along the open tank, round its corner and in through the gap above the hall's big window. */
const EDGE = 140;
export const TERRACE = on(RAMP, 7.8).line(RAMP.z - EDGE).arc(36, 90, { bank: 3 }).line(RAMP.x - 60).arc(24, -90, { w: 7 }).line(14, { w: 5.5 });
/** Out of the whale's mouth into the penguin bowl: an ice chute to the right, then the bowling lane. */
export const CHUTE = new Pen([0, 14.5, -64], 180, 7.4).line(14, { y: 13 }).arc(40, -90, { y: 4, bank: 16 }).line(14, { y: 3.6, w: 8 });
export const LANE = on(CHUTE, 8).line(56, { y: 3 });
/** Boardwalk round the touch pool, then the gift shop, then the last corner. */
export const POOL: V3 = [LANE.x + 16, 0, LANE.z + 38];
export const WALK = on(LANE, 7.6).line(16, { y: 2.4 }).arc(38, -60, { y: 0.7, ease: true }).arc(38, -120, { y: 0.6 }).line(14);
const BEND = 28, SWAY = 40;
export const SHOP = on(WALK, 7.4).arc(SWAY, -11.5, { y: 0 }).arc(SWAY, 11.5 - BEND).arc(SWAY, 2 * BEND).arc(SWAY, -BEND).line(WALK.x - 4 * SWAY * Math.sin(BEND * RAD) - 26); // the S begins at once, or the door to the hall would stand in it
export const LAST = on(SHOP, 8.4).arc(26, 90);
