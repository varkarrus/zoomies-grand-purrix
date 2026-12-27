// Silent Pill, part 1: the plan. Heights, rooms, clocks and the lanes of the lap. Everybody else reads their measurements here.
//
// Seen from above, x runs east and z runs south. South: the car park in the fog. Middle: the practice, one storey, the air duct above it. South-east: the laundry chute,
// and a cellar that is on no drawing. East, below everything: the other side, which one only gets to see on the last lap.
import { clamp, mod, smooth } from '../../core/math.ts';
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';

const RAD = Math.PI / 180;

/** Heights: examination table, shelf one and two of the medicine cabinet, its top (and the duct), the cages, the way into the chute, the cellar, the bridges of the other side. */
export const TABLE = 8, SHELF1 = 15, SHELF2 = 23, TOP = 37, CAGES = 22, HATCH = 14, CELLAR = -17, DEEP = -22;

/** Rooms, inner faces: x0, x1, z0, z1, and how high. */
export interface Room { x0: number; x1: number; z0: number; z1: number; h: number }
export const WAITING: Room = { x0: -124, x1: 50, z0: 20, z1: 116, h: 36 };
export const HALL: Room = { x0: 17, x1: 48, z0: -128, z1: 18, h: 27 };
export const TREAT: Room = { x0: -130, x1: 15, z0: -132, z1: -21, h: 54 };
export const WARD: Room = { x0: 56, x1: 172, z0: 2, z1: 114, h: 58 };
export const VOID: Room = { x0: 50, x1: 182, z0: -146, z1: 74, h: 62 };

/** A path laid out like a turtle's: so far ahead, so many degrees round a bend (+ = right) of such a radius. */
export class Lane {
  readonly pts: { p: V3; w: number }[] = []; readonly marks = new Map<string, number>(); private x: number; private y: number; private z: number; private yaw: number; private w: number;
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.yaw = yaw * RAD; this.w = w; this.pts.push({ p: [...at], w }); }
  go(len: number, o: { dy?: number; w?: number } = {}): this { return this.walk(len, 0, o); }
  turn(deg: number, r: number, o: { dy?: number; w?: number } = {}): this { return this.walk(Math.abs(deg) * RAD * r, deg * RAD, o); }
  mark(name: string): this { this.marks.set(name, this.pts.length - 1); return this; }
  at(name: string): V3 { return this.pts[this.marks.get(name)!].p; }
  get end(): V3 { return [this.x, this.y, this.z]; }
  private walk(len: number, turn: number, o: { dy?: number; w?: number }): this {
    const n = Math.max(1, Math.round(len / 4)), dw = ((o.w ?? this.w) - this.w) / n, d = turn ? (2 * Math.sin(Math.abs(turn) / n / 2) * len) / Math.abs(turn) : len / n;
    for (let i = 0; i < n; i++) { this.yaw -= turn / n / 2; this.x += Math.sin(this.yaw) * d; this.z += Math.cos(this.yaw) * d; this.y += (o.dy ?? 0) / n; this.w += dw; this.yaw -= turn / n / 2; this.pts.push({ p: [this.x, this.y, this.z], w: this.w }); } return this;
  }
  /** Rounds off the top and the foot of every slope. */
  soften(): this { const y = this.pts.map((q) => q.p[1]), n = y.length; for (let i = 1; i < n - 1; i++) this.pts[i].p[1] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4; return this; }
  /** The line to race along. The marks become tags. */
  nodes(k: TrackKit, every = 8): RouteNode[] {
    const N = k.curve(this.pts).nodes(every); for (const q of N) delete q.up; for (const [tag, i] of this.marks) { const p = this.pts[i].p; let b = 0, d = Infinity; N.forEach((q, j) => { const e = (q.p[0] - p[0]) ** 2 + (q.p[2] - p[2]) ** 2; if (e < d && !q.tag) { d = e; b = j; } }); N[b].tag = tag; } return N;
  }
  /** Places beside it, `d` to the left (+) or right (-), about every `every` units. `yaw` = the way the lane runs there. */
  beside(k: TrackKit, d: number, every: number, from = 0, to = 1): { at: V3; yaw: number }[] {
    const R: Road = k.curve(this.pts, { step: 1 }), L = R.length * (to - from), n = Math.max(1, Math.round(L / every)); return Array.from({ length: n + 1 }, (_, i) => { const f = R.at(R.length * from + (L * i) / n); return { at: [f.pos.x - f.right.x * d, f.pos.y, f.pos.z - f.right.z * d] as V3, yaw: Math.atan2(f.tan.x, f.tan.z) / RAD }; });
  }
}

/** From the line, which lies under the door of the carrier, through the fog, in by the front door and once round the waiting room; then the long corridor, and left at its end. */
export const LINE: V3 = [36, 0, 172];
export const YARD = new Lane(LINE, -90, 9).go(80).turn(90, 34).go(22, { w: 8 }).mark('door').go(32).turn(90, 30).go(50).mark('bend').turn(-90, 30).mark('corridor').go(24).mark('hall').go(86).mark('twins').turn(-90, 26).go(14).mark('scales');
/** The scales throw everybody onto the table; round it to the medicine. */
export const SCALES: V3 = [-20, 0, -112];
export const STEEL = new Lane([-41, TABLE, -112], -90, 9).go(43).mark('table').turn(-90, 30, { w: 7 }).go(12).mark('ledge');
/** First shelf, and the blister pack at its end. */
export const SHELF = new Lane([-114, SHELF1, -61], 0, 6).go(7).turn(-90, 24).go(14).mark('blister');
/** Through the duct, above the ceilings. */
export const DUCT = new Lane([-3, TOP, -30], 90, 6).mark('top').go(13).turn(-25, 45, { dy: 1.5 }).mark('vent').turn(25, 45, { dy: 1.5 }).go(24, { dy: 0 }).turn(90, 34).go(10).mark('leap');
/** Over the cages in the ward, down to the hatch. */
export const STACK = new Lane([106, CAGES, 26], 0, 11).go(16).mark('ward').go(20).go(20, { dy: HATCH - CAGES, w: 8 }).mark('slope').go(8).soften();
export const CHUTE: V3[] = [[106, HATCH + 6, 88], [106, HATCH + 5.4, 98], [108, 12, 113], [119, 1.8, 130], [135, -5, 141], [149, -7, 145.4], [158, -7, 146]];
/** The cellar, round the washing machines, and up the ramp into the fog again. */
export const DOWN = new Lane([156, CELLAR, 146], 90, 8).mark('cellar').go(14, { w: 10 }).turn(90, 26, { w: 11 }).mark('wash').turn(90, 26, { w: 8 }).go(8).mark('ramp').turn(40, 40, { dy: 7 }).go(10, { dy: 3 }).turn(-40, 40, { dy: 7, w: 9 }).soften().go(8).mark('yard');
/** The other side: out of the other door there is nothing for a while, and then a bridge. */
export const OTHER = new Lane([80, DEEP, 54], 90, 9).go(16).mark('bridge').go(28).turn(-90, 36, { w: 8 }).go(84).turn(-90, 36).go(22).turn(-90, 36).go(62).mark('fan');
/** The big fan under the ward. It blows everybody up through a hole in the floor. */
export const FAN: V3 = [66, DEEP - 6, 12];
export const UPWARDS: V3[] = [[66, 0, 13], [73, 27, 15], [89, 37, 18], [102, 33, 27], [106, CAGES + 0.4, 46]];
/** In the floor of the ward, over the fan. Closed for two laps. */
export const HOLE = { x0: 57, x1: 79, z0: 3, z1: 30 } as const;
/** Behind the other door: a room without a floor. */
export const SHAFT = { x0: 60, x1: 93, z0: 42, z1: 66, h: 21 } as const;
/** Along the reception desk: the end one jumps onto, and the end one leaves. */
export const DESK = new Lane([-93, 8, 80], 180, 4.4).go(18).turn(90, 26).go(16).turn(24, 40).go(5).mark('deskEnd');
/** The rail the drips hang on, along the corridor and round its corner. */
export const DRIP = new Lane([42, 10, -20], 180, 1).go(66).turn(-90, 36).go(30, { dy: 2 });

// ----------------------------------------------------------------------------------------------------- clocks

/** 0 = an ordinary practice, 1 = the other one, for things everybody sees at once: the doors of the last lap. */
export const opened = (c: MotionContext, a: number, b: number): number => smooth(clamp((c.finalT - a) / (b - a), 0, 1));
/** Units after the line between which the siren has its way with the wallpaper: from the corridor to the far end of the table. */
export const SIREN = { from: 318, to: 566, cellar: 1066 } as const;
/** Cone Head's beat: out of the door in the east wall, across the corridor, into the frame on the other side, and back. He needs `round` seconds. */
export const BEAT = { z: -98, x0: 62, x1: 23, round: 12 } as const;
/** 0 = in his room, 1 = nose to the wall. `turn` = 0 on his way there, 1 on his way back; `bonk` = seconds since he walked into it (or -1). */
export function beat(t: number): { k: number; turn: number; bonk: number } {
  const x = mod(t + 5.2, BEAT.round), go = 4.2, stop = 1.9; if (x < go) return { k: x / go, turn: 0, bonk: -1 }; if (x < go + stop) return { k: 1, turn: smooth(clamp((x - go - 1.1) / 0.8, 0, 1)), bonk: x - go };
  const y = x - go - stop; return y < go ? { k: 1 - y / go, turn: 1, bonk: -1 } : { k: 0, turn: 1 - smooth(clamp((y - go) / 1, 0, 1)), bonk: -1 };
}
