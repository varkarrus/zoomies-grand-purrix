// Bad Manors, part 1: the plan. Heights, rooms, clocks, and the lap in numbers. Everybody else reads their measurements here.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { clamp, mod, smooth } from '../../core/math.ts';
import { beat } from '../feats.ts';
import type { TrackKit } from '../kit.ts';

const RAD = Math.PI / 180;

// ---------------------------------------------------------------------------------------------------- heights

/** The soup in the moat; the hall; its landing (and the balcony of the ballroom); the ballroom and the dining room; the table; the last steps of the tower; the loft with the blades; the conservatory; the crypt. */
export const SOUP = -2.6, HALL = 3, LAND = 20, BALL = 14, TABLE = 19.5, STEPS = 44.6, LOFT = 50, GREEN = 18, CRYPT = -12;

// ------------------------------------------------------------------------------------------------------ rooms

/** North = +z, and whoever runs north has +x on the left. Inner faces: x0, x1, z0, z1. */
export const ROOM = { hall: [-34, 34, 168, 276], ball: [40, 124, 144, 228], dining: [82, 132, 24, 140], wing: [36, 80, -14, 52] } as const;
/** The two leaves of the drawbridge hang on these hinges and clap in the middle. */
export const BANK = 118, SILL = 152, LEAF = (SILL - BANK) / 2;
/** The foot of the swinging stairs, how far they reach, and how far they swing to either side. */
export const PIVOT: V3 = [0, HALL, 212], REACH = 42, SWING = 15;
/** Middle of the bandstand in the ballroom; of the bell tower (r of its stair, inner face of its wall). */
export const BAND: V3 = [82, BALL, 186], TOWER: V3 = [85, BALL, -6], RT = 22, RW = 29.4;
/** The loft with the blades runs west along this line, high above the start; at its end one leaps. */
export const ZL = -28, LEAP = -12;
/** The chimney: its middle, the back wall and the breast one kicks between, and where it ends. */
export const CHIM = { x: 120, back: 15.7, breast: 22, top: 39.4 } as const;
/** The casket stands where the crypt ends; he looks down the whole length of it. */
export const CASKET: V3 = [16, CRYPT, -110];

// ----------------------------------------------------------------------------------------------------- clocks

/** The waltz: 212 beats a minute, three to a bar. The whole house keeps time to it. */
export const BPM = 212, BAR = 180 / BPM;
/** The drawbridge, 0 = shut, 1 = open: up slowly over three bars, and clap. */
export const clap = (t: number): number => { const x = mod(t / BAR + 3.6, 4); return x < 3.2 ? smooth(x / 3.2) : x < 3.5 ? 1 - ((x - 3.2) / 0.3) ** 2 : 0; };
/** Which landing the stairs lead to: +1 = the ball (left), -1 = the landscape (right). They stay for three bars and take one to swing over. */
export const swing = (t: number): number => { const x = mod(t / BAR, 8), over = (a: number): number => smooth(clamp((x - a) / 1.5, 0, 1)); return 1 - 2 * over(2.5) + 2 * over(6.5); };
/** Pendulum `i` of the loft: angle in radians. Two bars there, two bars back. */
export const pendulum = (t: number, i: number): number => 0.98 * Math.sin((beat(t, BPM).n + beat(t, BPM).k) * (Math.PI / 6) + i * 1.25);
/** Seconds since he was let out, or -1. The first cat of the last lap that comes down to the crypt does it; if they all dawdle he comes by himself. */
export const out = (t: number, c: MotionContext): number => { const at = c.fired?.['sfx:coffinLid']; return c.finalT < 0 ? -1 : at !== undefined ? t - at : c.finalT > 57 ? c.finalT - 57 : -1; };

// ------------------------------------------------------------------------------------------------- the walker

export interface Step { p: V3; w: number }
/** Lays out a path like a turtle: so far ahead, so many degrees round a bend of such a radius. */
export class Walk {
  readonly pts: Step[] = []; private marks = new Map<string, number>(); private x: number; private y: number; private z: number; private yaw: number; private w: number;
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.yaw = yaw * RAD; this.w = w; this.put(); }
  private put(): void { this.pts.push({ p: [this.x, this.y, this.z], w: this.w }); }
  private walk(len: number, turn: number, dy: number, w: number): this {
    const n = Math.max(1, Math.round(len / 3)), dw = (w - this.w) / n, d = turn ? (2 * Math.sin(Math.abs(turn) / n / 2) * len) / Math.abs(turn) : len / n;
    for (let i = 0; i < n; i++) { this.yaw -= turn / n / 2; this.x += Math.sin(this.yaw) * d; this.z += Math.cos(this.yaw) * d; this.y += dy / n; this.w += dw; this.yaw -= turn / n / 2; this.put(); } return this;
  }
  go(len: number, o: { dy?: number; w?: number } = {}): this { return this.walk(len, 0, o.dy ?? 0, o.w ?? this.w); }
  /** Positive degrees turn right. */
  turn(deg: number, r: number, o: { dy?: number; w?: number } = {}): this { const a = deg * RAD; return this.walk(Math.abs(a) * r, a, o.dy ?? 0, o.w ?? this.w); }
  mark(name: string): this { this.marks.set(name, this.pts.length - 1); return this; }
  at(name: string): V3 { return this.pts[this.marks.get(name)!].p; }
  part(a: string, b: string, w?: number): Step[] { return this.pts.slice(this.marks.get(a)!, this.marks.get(b)! + 1).map((q) => ({ p: [...q.p] as V3, w: w ?? q.w })); }
  /** Rounds off the edges of every slope, so that nobody is thrown off the top of a ramp by accident. */
  soften(reach = 6): this { const y = this.pts.map((q) => q.p[1]), k = Math.round(reach / 3), n = y.length; this.pts.forEach((q, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k); j++) { s += y[j]; c++; } if (i >= k && i < n - k) q.p[1] = s / c; }); return this; }
  /** The racing line, with the marks as tags. */
  nodes(k: TrackKit, every = 7): RouteNode[] {
    const N = k.curve(this.pts).nodes(every); for (const [tag, i] of this.marks) { const [x, y, z] = this.pts[i].p; let b = 0, d = Infinity; N.forEach((q, j) => { const e = (q.p[0] - x) ** 2 + (q.p[1] - y) ** 2 + (q.p[2] - z) ** 2; if (e < d && !q.tag) { d = e; b = j; } }); N[b].tag = tag; } return N;
  }
}

/** Points `d` to the left (+) or right (-) of a path, `every` so many of its steps. */
export function beside(P: readonly Step[], d: number, every = 1, from = 0): { at: V3; yaw: number }[] {
  return P.flatMap((q, i) => { if (i < from || (i - from) % every) return []; const a = P[Math.max(0, i - 1)].p, b = P[Math.min(P.length - 1, i + 1)].p, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [{ at: [q.p[0] + ((b[2] - a[2]) / l) * d, q.p[1], q.p[2] - ((b[0] - a[0]) / l) * d] as V3, yaw: Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD }]; });
}

// ------------------------------------------------------------------------------------------ the lap in numbers

/** From the line through the graveyard to the bridge. */
export const YARD = new Walk([0, 0, 0], 0, 8).mark('line').go(24).mark('graves').turn(-16, 60).turn(32, 60).turn(-16, 60).go(BANK - 24 - 66.15 - 4).mark('bank').go(4, { w: 6.5 });
/** Across the ballroom: round the bandstand, and out by the door in the south. */
export const DANCE = new Walk([76, BALL, 214], 90, 9).mark('floor').go(6).turn(-90, 25, { w: 8 }).mark('band').go(35, { w: 6 }).mark('door');
/** Up the bell tower: once and a quarter round, always left. */
export const CLIMB = new Walk([107, BALL, 34], 180, 7).mark('tower').go(28).mark('foot').go(12).turn(-20, RT, { dy: 1 }).turn(-365, RT, { dy: 28.1 }).mark('high').turn(-20, RT, { dy: STEPS - BALL - 29.1 }).turn(-45, RT).mark('top').go(15).soften();
/** The roof garden behind the chimney. Its outer wall (`rim`) bends round from the chimney to the far jamb of the window, so whoever comes flying out straight, crooked or half asleep is led to the stair. `mid` = the floor, `w` half its width. */
export const TERRACE = ((): { rim: { p: V3 }[]; mid: { p: V3; w: number }[] } => {
  const R = 50.6, rim: { p: V3 }[] = [], mid: { p: V3; w: number }[] = [], T: readonly (readonly [number, number])[] = [[5.15, 39.44], [5.07, 39.68], [4.82, 39.95], [5.83, 40.32], [4.59, 41.05], [3.44, 41.75], [2.4, 42.36], [1.49, 42.97], [0.71, 43.54], [0.1, 44.2]];
  T.forEach(([w, y], i) => { const t = (i / 9) * 46 * (Math.PI / 180), x = 125.3 - R * (1 - Math.cos(t)), z = 14.8 - R * Math.sin(t); rim.push({ p: [x, y, z] }); mid.push({ p: [x - w * Math.cos(t), y, z + w * Math.sin(t)], w: w + 0.3 }); }); return { rim, mid };
})();
/** Over the roof of the pantry, from the chimney to the stair. */
export const PANTRY = new Walk([CHIM.x, CHIM.top, CHIM.back - 1], 180, 5).go(2).turn(-38, 28, { dy: 1.5 }).go(5, { dy: 0.8 }).turn(14, 34, { dy: 0.9 });
/** The conservatory, down and down, the crypt, and up into the open again. */
export const DOWN = new Walk([-86, GREEN, ZL], -90, 9).mark('landing').go(22).turn(90, 26, { dy: -3 }).mark('vines').go(26, { dy: -9, w: 7.5 }).mark('roots').turn(90, 28, { dy: CRYPT - GREEN + 12, w: 7 }).mark('crypt').go(20, { w: 9 }).mark('nave').go(42).mark('vigil').go(16).mark('bend').turn(90, 28, { dy: 2, w: 8 }).mark('exit').go(47, { dy: -CRYPT - 2 }).mark('up').go(17).soften();
/** Through the landscape in the frame: into the picture, over two painted hills, out of it above the dinner table. */
export const SCENE = new Walk([-14, LAND, 300], 0, 6).mark('in').go(9).turn(38, 27).turn(-76, 27).turn(38, 27).go(8).mark('out').go(4);
/** The other ends of the two pictures: over the ballroom, and over the soup course. */
export const BALCONY: V3 = [42, LAND, 214], OVER: V3 = [118.2, 24.4, 124.6], OVERYAW = 212;
/** Where the two great chandeliers of the ballroom hang when they hang still. */
export const LAMPS: readonly V3[] = [[73, LAND + 0.6, 191], [95, LAND + 1.2, 166]], RL = 8;
/** Up his cape: from the floor of the crypt round the outside of the bend, past his ear, and off. */
export const CAPE: { p: V3; w: number; bank: number }[] = [{ p: [-40, CRYPT + 0.1, -112.5], w: 5.5, bank: 0 }, { p: [-26, CRYPT + 0.8, -112.5], w: 5.2, bank: 4 }, { p: [-11.5, CRYPT + 3.4, -108.6], w: 4.8, bank: 10 }, { p: [0.6, CRYPT + 7.6, -96.5], w: 4.5, bank: 12 }, { p: [5, CRYPT + 12.4, -82.9], w: 4.2, bank: 6 }, { p: [5, CRYPT + 16.6, -70], w: 4, bank: 0 }];
