// CLOUD NINE LIVES, the plan: every place of the lap in one file, for the front and for the Backside. The start runs towards +x, the bean farm lies south (+z) and
// 108 units further down, the giant's castle stands north of the courtyard and looks out over everything.
//
// Whatever stands beside the road is placed from one of the spots below: `f` = ahead along its heading, `side` = to the left of it, as everywhere in the kit.
import type { RouteNode, V3 } from '../../core/types.ts';

const RAD = Math.PI / 180;
/** A place on the map and a heading in degrees (0 = +z, 90 = +x). */
export interface Spot { x: number; y: number; z: number; yaw: number }
/** `f` ahead of a spot, `side` to the left of it. */
export const from = (s: Spot, f: number, side = 0, y = s.y): Spot => { const a = s.yaw * RAD; return { x: s.x + Math.sin(a) * f + Math.cos(a) * side, y, z: s.z + Math.cos(a) * f - Math.sin(a) * side, yaw: s.yaw }; };
export const at = (s: Spot, f: number, side = 0, y = s.y): V3 => { const q = from(s, f, side, y); return [q.x, q.y, q.z]; };
export const face = (s: Spot, turn: number): Spot => ({ ...s, yaw: s.yaw + turn });
export const p3 = (s: Spot): V3 => [s.x, s.y, s.z];

/** Straight on for `go`, or round by `turn` degrees (+ = to the right) on a radius of `r`; `y` and `w` = height and half-width at the end of it, `ease: false` = the same slope all the way. */
export interface Leg { go?: number; turn?: number; r?: number; y?: number; w?: number; bank?: number; ease?: boolean; tag?: string }
export interface Step extends Spot { w: number; s: number; bank: number; tag?: string }
/** Walks these legs and leaves a step every `every` units or so. The first step is where it starts. */
export function walk(start: Spot, w0: number, legs: Leg[], every = 9): Step[] {
  const out: Step[] = [{ ...start, w: w0, s: 0, bank: 0 }]; let here: Spot = { ...start }, w = w0, s = 0, bank = 0;
  for (const l of legs) {
    const len = l.go ?? Math.abs(l.turn!) * RAD * l.r!, n = Math.max(1, Math.round(len / every)), y1 = l.y ?? here.y, w1 = l.w ?? w, b1 = l.bank ?? 0, a = here;
    for (let i = 1; i <= n; i++) {
      const u = i / n, k = l.ease === false ? u : u * u * (3 - 2 * u); let q: Spot;
      if (l.go !== undefined) q = from(a, len * u); else { const side = Math.sign(l.turn!), c = from(a, 0, -side * l.r!), yaw = a.yaw - l.turn! * u; q = { ...from({ ...c, yaw }, 0, side * l.r!), yaw }; }
      q.y = a.y + (y1 - a.y) * k; s += len / n; out.push({ ...q, w: w + (w1 - w) * u, s, bank: bank + (b1 - bank) * u, ...(i === n && l.tag ? { tag: l.tag } : {}) }); if (i === n) here = q;
    }
    w = w1; bank = b1;
  }
  return out;
}
export const nodes = (steps: readonly Step[]): RouteNode[] => steps.map((q) => ({ p: [q.x, q.y, q.z], w: q.w, ...(q.tag ? { tag: q.tag } : {}) }));
export const last = <T>(l: readonly T[]): T => l[l.length - 1];
/** A node measured from a spot. */
export const node = (s: Spot, f: number, side: number, y = s.y, o: Partial<RouteNode> = {}): RouteNode => ({ p: at(s, f, side, y), w: 6, ...o });

// ------------------------------------------------------------------------------------------------- up at the castle

/** The finish line, on the runway of the courtyard; it ends at the balcony, `BALCONY` ahead. */
export const COURT: Spot = { x: 0, y: 120, z: 0, yaw: 90 }, BALCONY = 62;
/** The giant sits north of the courtyard and looks south. For two laps one sees her ears. */
export const GIANT: Spot = { x: 34, y: 120, z: -58, yaw: 0 };

// ------------------------------------------------------------------------------------------------------- the post

/** The mail plane: `f` along its deck, from the tail to the nose. */
export const MAIL: Spot = { x: 177, y: 94, z: 13, yaw: 68 }, DECK = { tail: -31, nose: 27, half: 6.5 };
/** Below it a cloud with everything the post has lost: whoever leaps too short lands here and runs on. */
export const LOST = walk({ x: 82, y: 72, z: 4, yaw: 89 }, 13, [{ go: 50, w: 11 }, { go: 40, w: 9 }, { turn: 36, r: 60, y: 73, w: 8 }, { go: 12, y: 74.5, w: 7 }], 10);
/** The bank: `f` = 0 where one lands, the porch at `front`, the door of the vault at `back`. */
export const BANK: Spot = { x: 249, y: 60, z: 53, yaw: 42 }, HALL = { front: 24, back: 62, half: 14, high: 13 };

// ------------------------------------------------------------------------------------------------ down to the farm

export const FARM = 12;
/** The rainbow, from the door of the vault down to the pot. */
export const RAINBOW = walk(from(BANK, HALL.back + 4), 7.5, [{ go: 14, y: 57.5 }, { turn: 70, r: 60, y: 39, bank: 13, ease: false }, { turn: -25, r: 70, y: 31, bank: -4, ease: false }, { turn: 87, r: 45, w: 8.8, y: 13.4, bank: 13, ease: false }, { go: 12, w: 8, y: FARM, tag: 'pot' }], 6);
export const POT: Spot = last(RAINBOW);
/** Along the bean rows to the foot of the stalk. */
export const ROWS = walk(POT, 8, [{ go: 22, tag: 'rows' }, { go: 24, w: 6, tag: 'root' }], 10);
/** The path to the strip where one may scratch: from the bean rows straight at the stalk. */
export const PATH: V3[] = [[242, 12, 252.6], [234, 12, 257.6], [222, 12, 268], [208.6, 12, 279.6]];
/** The vine that winds round the stalk: its middle runs once round `TRUNK` at `COIL.r`, `COIL.thick` thick, from under the farm up to the leaves. */
export const ROOT: Spot = last(ROWS), COIL = { r: 30, thick: 6, up: 60 };
export const TRUNK: Spot = from(ROOT, 0, COIL.r, FARM), PAWS = 110; // where the stalk may be scratched: towards whoever comes from the pot
export const CROWN: Spot = { ...ROOT, y: FARM + COIL.up }, LEAF = 45;
/** The leaf on top of the stalk: straight up means that one leaves from here, a little to the left of everybody else. */
export const TOP: V3[] = [[195, 72, 284.5], [183, 72, 287], [171, 72, 284.5], [160, 72, 277], [149.5, 72, 267]];
/** Where parcels come down by parachute: the end of the mail plane's right wing, the four canopies on the way, the landing field. */
export const DROP = { wing: from(MAIL, 6, -30), field: { x: 227, y: FARM, z: 184, yaw: 13 } as Spot };
/** The upper hem of the banner, from the leaves up to the tail of the aeroplane that tows it. */
export const BANNER: V3[] = [[164, 72.7, 247.6], [150, 73.7, 242.3], [120, 79.6, 230.5], [92, 84, 219.5], [66, 86.6, 212.8], [47, 87, 219]];

// ------------------------------------------------------------------------------------------------- across the sky

/** Two big clouds that drift to and fro across the way: middle, half length, half width. */
export const DRIFT: { c: Spot; l: number; w: number }[] = [{ c: { x: 124, y: 74.4, z: 251, yaw: -97 }, l: 18, w: 14 }, { c: { x: 77, y: 77.2, z: 239, yaw: -107 }, l: 18, w: 11 }];
/** The flying circus: middle of the upper wing, heading along the wing (the aeroplanes themselves fly to the left of it, out over the open sky). */
export const WINGS: { c: Spot; span: number; chord: number }[] = [
  { c: { x: 28.5, y: 80, z: 221, yaw: -111 }, span: 44, chord: 13 }, { c: { x: -22, y: 82.8, z: 201.6, yaw: -111 }, span: 44, chord: 13 }, { c: { x: -72.5, y: 85.6, z: 182.2, yaw: -111 }, span: 44, chord: 13 },
];
/** Thunder alley, a street of cloud between two storms. */
export const ALLEY = walk({ x: -102.5, y: 88.2, z: 170.7, yaw: -111 }, 8.5, [{ go: 22, w: 9, tag: 'storm' }, { turn: 75, r: 40, y: 94.6, bank: 5 }, { go: 33.5, y: 100.4 }, { turn: 45, r: 50, y: 105.4, bank: 4 }, { go: 6, tag: 'stairs' }]);
/** Where the storm begins and ends, along the lap. */
export const STORMY: [number, number] = [1096, 1268];
/** Three giant steps of cloud, each a leap high, and the last bend home. */
export const STAIRS = { n: 3, rise: 4.4, run: 21 };
export const FOOT: Spot = last(ALLEY);
/** A shoulder of cloud on the inside of the bend, and the drums between the two storms: middle of the skin of each, a leap apart. The last one throws one onto the top step. */
export const SHOULDER: Step[] = walk(from(ALLEY[0], 13), 6, [{ go: 4 }, { turn: 66, r: 20, y: 90 }, { go: 13, y: 91 }], 6);
export const DRUMS: { at: V3; r: number; power: number }[] = [{ at: [-129.5, 90.1, 116], r: 12.6, power: 38 }, { at: [-117.5, 98.4, 77.5], r: 13.5, power: 38 }, { at: at(FOOT, 29, -27.5, 105), r: 17, power: 43 }];
/** It is as high as the courtyard before the courtyard begins and dips under its tiles behind the edge: a step of a hand's breadth there stopped whoever came slowly. */
export const HOME = walk(from(FOOT, STAIRS.n * STAIRS.run, 0, FOOT.y + STAIRS.n * STAIRS.rise), 9, [{ go: 4 }, { turn: 39, r: 36, y: COURT.y, w: 9 }], 8).map((q, i) => ({ ...q, y: [q.y, 118.8, 120.25, 119.85, 119.7][i] ?? q.y }));

/** Her tail comes out of the cloud under the courtyard. For two laps it hangs straight down; on the last one she lifts it as far as the second aeroplane. Points of its middle line from the tip to the root. */
export const TAIL = { r: 6.5, along: [[-43.4, 75.2, 193.6], [-52, 74.9, 189.6], [-61.5, 75.4, 182.5], [-68.5, 77.6, 167], [-70, 83.4, 135], [-65, 92.8, 98], [-57, 102.4, 62], [-46, 111, 34], [-33, 114.6, 15]] as V3[] };
/** Seconds into the last lap: when she wakes, when the tail starts to rise (and the red aeroplane makes room for it), when it is up, when the road follows it. Whoever leads is still at the bank then. */
export const WAKE = { up: 0.6, lift: 8, tail: 13, ready: 14 };
