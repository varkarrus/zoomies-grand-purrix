// CATLANTIS, the plan: every place of the lap in one file, for the front and for the Backside. +z is out to sea, the beach lies at z = 0, the surface at y = 0.
//
// The lap is walked like a turtle (`walk`): so far ahead, so far round. Whatever stands beside the road is placed from one of the frames below: `local z` = along its
// heading, `local x` = to the left of it, as everywhere in the kit.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';

const RAD = Math.PI / 180;
/** A place on the map and a heading in degrees (0 = +z, 90 = +x). */
export interface Spot { x: number; y: number; z: number; yaw: number }
/** `f` ahead of a spot, `side` to the left of it. */
export const from = (s: Spot, f: number, side = 0, y = s.y): Spot => { const a = s.yaw * RAD; return { x: s.x + Math.sin(a) * f + Math.cos(a) * side, y, z: s.z + Math.cos(a) * f - Math.sin(a) * side, yaw: s.yaw }; };
export const at = (s: Spot, f: number, side = 0, y = s.y): V3 => { const q = from(s, f, side, y); return [q.x, q.y, q.z]; };
export const face = (s: Spot, turn: number): Spot => ({ ...s, yaw: s.yaw + turn });
export const p3 = (s: Spot): V3 => [s.x, s.y, s.z];

/** Straight on for `go`, or round by `turn` degrees (+ = to the right) on a radius of `r`; `y` and `w` = height and half-width at the end of it. */
export interface Leg { go?: number; turn?: number; r?: number; y?: number; w?: number; tag?: string }
export interface Step extends Spot { w: number; s: number; tag?: string }
/** Walks these legs and leaves a step every `every` units or so. The first step is where it starts. */
export function walk(start: Spot, w0: number, legs: Leg[], every = 9): Step[] {
  const out: Step[] = [{ ...start, w: w0, s: 0 }]; let here = { ...start }, w = w0, s = 0;
  for (const l of legs) {
    const len = l.go ?? Math.abs(l.turn!) * RAD * l.r!, n = Math.max(1, Math.round(len / every)), y1 = l.y ?? here.y, w1 = l.w ?? w, a = here;
    for (let i = 1; i <= n; i++) {
      const u = i / n, k = u * u * (3 - 2 * u); let q: Spot;
      if (l.go !== undefined) q = from(a, len * u); else { const q0 = Math.sign(l.turn!), c = from(a, 0, -q0 * l.r!), yaw = a.yaw - l.turn! * u; q = { ...from({ ...c, yaw }, 0, q0 * l.r!), yaw }; }
      q.y = a.y + (y1 - a.y) * k; s += len / n; out.push({ ...q, w: w + (w1 - w) * u, s, ...(i === n && l.tag ? { tag: l.tag } : {}) }); if (i === n) here = q;
    }
    w = w1;
  }
  return out;
}
export const nodes = (steps: Step[]): RouteNode[] => steps.map((q) => ({ p: [q.x, q.y, q.z], w: q.w, ...(q.tag ? { tag: q.tag } : {}) }));
export const last = <T>(l: readonly T[]): T => l[l.length - 1];

/** Heights: promenade, sand, end of the pier; sea bed, temple floor, temple roof, deck of the wreck. */
export const Y = { prom: 6, sand: 2.4, pier: 8, bed: -52, hall: -36, roof: -20, deck: -42 } as const;
const D = 36.87; // the pier points at the temple: three to the left, four out to sea

// ---------------------------------------------------------------------------------------------------- the beach

/** Where the geyser drops everybody, the start line, and the end of the promenade. */
export const SPLASH: Spot = { x: -172, y: Y.prom, z: 0, yaw: 90 }, START = 77, PROM = 252;
export const PROMENADE = walk(SPLASH, 9, [{ go: START - 40, tag: 'home' }, { go: 40, tag: 'line' }, { go: PROM - START - 46, tag: 'parasols' }, { go: 46 }], 13);
export const CASTLES = walk(last(PROMENADE), 9, [{ turn: 64, r: 44, y: Y.sand, w: 8 }, { go: 14 }, { turn: -30, r: 46 }, { turn: 90 + D - 34, r: 42, y: 3, w: 8 }, { go: 12, y: 3.4, w: 7, tag: 'planks' }]);
export const PIER = walk(last(CASTLES), 7, [{ go: 78, y: Y.pier, w: 6.5 }], 13);
/** The end of the pier. Everything as far as the terrace is measured from here: `z` out to sea, over the plaza and into the temple. */
export const E: Spot = last(PIER);
/** Units into the lap where the world changes: through the film of the wand, and up the geyser, a little below the surface (one look melts into the next). */
export const DIVE = PROM - START + last(CASTLES).s + 78 + 17, RISE = DIVE + 675;
/** The film of the bubble wand, and how big it is. */
export const WAND = { z: 13, r: 13.5, y: Y.pier + 9 };

// ------------------------------------------------------------------------------------------------------ the sea

export const PLAZA = { z: 136, r: 27 }, WALL = 196, NAVE = 242, BEND = 28;
/** The edge of the terrace, looking away from the temple at the wreck. */
export const EDGE: Spot = from({ ...face(from(E, NAVE + BEND, -BEND, Y.hall), -90) }, 28);
/** The god behind his court. */
export const GOD: Spot = from(E, NAVE + BEND + 44, 0, Y.hall);
/** The wreck lies along the heading of the edge: the gap one leaps, the length of its deck. */
export const WRECK = { gap: 27, length: 64 };
export const BOW: Spot = from(EDGE, WRECK.gap + WRECK.length, 0, Y.deck);
export const KELP = walk(from(BOW, 34, 0, Y.bed), 9, [{ go: 18, tag: 'kelp' }, { turn: 82, r: 42, y: -48, tag: 'bend' }, { turn: -48, r: 44, y: -52 }, { go: 12, y: -51, tag: 'join' }, { turn: 53.13 - 34, r: 44, y: -48 }, { go: 26, y: -48, w: 8 }]);
export const GEYSER: Spot = last(KELP);
/** The god's fork stands in the bend and falls towards the geyser on the last lap. `foot` looks the way it falls. */
export const FORK = ((): { foot: Spot; length: number } => { const f = from(EDGE, -18, -16), yaw = Math.atan2(GEYSER.x - f.x, GEYSER.z - f.z) / RAD; return { foot: { ...f, yaw }, length: 128 }; })();

/** The bend in front of the god, from the nave to the edge. */
export const COURT = walk(from(E, NAVE, 0, Y.hall), 8, [{ turn: 90, r: BEND }]);

/** Through the streets of the lower town: from the foot of the stairs, along the shadow of the fork, to the geyser. */
export const STREET: Step[] = G.curve(([[26, -34], [50, -45], [78, -53], [106, -68], [136, -81], [166, -80], [196, -70]] as [number, number][]).map(([f, side]) => ({ p: at(EDGE, f, side, Y.bed) })), { step: 8 }).map((f) => ({ x: f.pos.x, y: Y.bed + 0.3, z: f.pos.z, yaw: Math.atan2(f.tan.x, f.tan.z) / RAD, w: 6, s: f.s }));

/** Ways that are only drawn on the ground, nothing one could trip over: a line and how far it reaches to both sides. */
export interface Trail { to: Spot[]; half: number }
const every2 = <T>(l: readonly T[]): T[] => l.filter((_q, i) => i % 2 === 0 || i === l.length - 1);
export const DRY: Trail[] = [{ to: every2(CASTLES.slice(1)), half: 6.6 }];
export const WET: Trail[] = [{ to: [from(E, 60), from(E, 98, -5), from(E, 116, -9)], half: 6.2 }, { to: [from(E, 156, -9), from(E, 176, -3), from(E, WALL - 1)], half: 6.2 }, { to: [from(BOW, 14), ...every2(KELP)], half: 7 }, { to: [STREET[STREET.length - 5], STREET[STREET.length - 1], KELP[15]], half: 4.4 }];
/** Where the big fish lies through which one runs: from the neck to the last rib, in steps of the forest. */
export const BONES = { neck: 3, tail: 12 };

// ------------------------------------------------------------------------------------------------- the lie of the land

/** Where there is water to run in: lines with a half-width, everything else down there is reef. */
export const OPEN: { a: [number, number]; b: [number, number]; half: number }[] = [];
{
  const line = (p: Spot[], half: number): void => { for (let i = 1; i < p.length; i++) OPEN.push({ a: [p[i - 1].x, p[i - 1].z], b: [p[i].x, p[i].z], half }); };
  line([from(E, 16), from(E, 60)], 34); line([from(E, 60), from(E, 160)], 42); line([from(E, 160), from(E, 240)], 38); line([from(E, 240), from(E, 325)], 56); line([from(EDGE, -20, 6), from(EDGE, 30, 6)], 30); line([from(EDGE, 30, 3), from(BOW, 30, 3)], 17);
  line([from(BOW, 20), ...KELP.filter((_, i) => i % 2 === 0), GEYSER], 23); line([from(EDGE, -6, -30), ...STREET], 11); line([GEYSER, from(GEYSER, -8)], 28);
}
const seg = (x: number, z: number, a: [number, number], b: [number, number]): number => { const dx = b[0] - a[0], dz = b[1] - a[1], u = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u); };
/** How far out of the open water a place is: below 0 = in it. */
export const reefAt = (x: number, z: number): number => { let d = 1e9; for (const o of OPEN) d = Math.min(d, seg(x, z, o.a, o.b) - o.half); return d; };
/** Where the reef stays low, because somebody flies over it or a fork comes down on it. */
const LOW: { a: [number, number]; b: [number, number]; half: number; top: number }[] = [];
{ const q = (f: number, side: number): [number, number] => { const s = from(EDGE, f, side); return [s.x, s.z]; }; LOW.push({ a: q(-10, -18), b: q(103, -57), half: 14, top: 12 }, { a: q(103, -57), b: q(214, -73), half: 16, top: 11 }, { a: q(80, -4), b: q(204, -64), half: 13, top: 13 }); }
const soft = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const hum = (x: number, z: number): number => Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.063) + 0.6 * Math.sin(x * 0.031 - z * 0.043 + 2) + 0.35 * Math.sin(x * 0.17 + z * 0.13);
const near = (steps: readonly Step[], x: number, z: number): [number, Step] => { let d = 1e9, q = steps[0]; for (const s of steps) { const e = Math.hypot(s.x - x, s.z - z); if (e < d) { d = e; q = s; } } return [d, q]; };
/** [height of the beach, height of the sea bed and its reef] at a place; whatever is higher shows. */
function both(x: number, z: number): [number, number] {
  // the beach: from under the promenade down to the water, a bay full of shallow water inside the bend of the road, and the road through the castles on a ridge of sand
  const shelf = 58 + 74 * soft(-20, 120, x), wade = -0.45 + 3.2 * soft(48, 16, z) + 0.12 * hum(x * 3, z * 3); let land = wade - 53 * soft(shelf, shelf + 62, z) - 0.4;
  { const [d, q] = near(CASTLES, x, z), out = x > 128 + 0.1 * z || (z < 20 && x > 70), k = soft(20, 9.5, d); land = Math.max(land, q.y - 0.12 - (1 - k) * (q.y + 0.6) - 60 * soft(22, 70, d)); if (out) land = Math.max(land, (q.y + 0.5 + 0.5 * hum(x, z)) * soft(150, 60, d) - 0.5 - 60 * soft(100, 190, d)); }
  // under water: flat where one runs, swells under the kelp, and steep reef around
  const [dk, qk] = near(KELP, x, z), bed = Y.bed + (qk.y - Y.bed) * soft(46, 22, dk) - 0.05, r = reefAt(x, z), [out, left] = from2(x, z), isle = soft(0, 26, r) * soft(66, 14, Math.abs(out - 84)) * soft(-24, -46, left) * soft(-128, -96, left);
  let top = 36 + 7 * hum(x, z) + 30 * isle; for (const l of LOW) top = Math.min(top, l.top + 40 * soft(0, 16, seg(x, z, l.a, l.b) - l.half)); const reef = bed + soft(-1.5, 15, r) * top + 0.25 * hum(x * 2.2, z * 2.2) * soft(-14, 2, r);
  return [land, reef];
}
/** The bottom of the sea and the beach, one piece. */
export const ground = (x: number, z: number): number => Math.max(...both(x, z));
/** Whether a place belongs to the beach, not to the sea bed or the reef. */
export const ashore = (x: number, z: number): boolean => { const [land, reef] = both(x, z); return land > reef && land > -30; };
/** A place in the frame of the pier: [out to sea, left]. */
export const from2 = (x: number, z: number): [number, number] => { const a = E.yaw * RAD, dx = x - E.x, dz = z - E.z; return [dx * Math.sin(a) + dz * Math.cos(a), dx * Math.cos(a) - dz * Math.sin(a)]; };

