// A small hand-lettered comic alphabet: every letter is a handful of fat strokes that flare toward their ends.
// Used for impact words (POW, BONK, HISS!); drawn into the sprite atlas like any other sprite.
import { arcPts, brush, circle, curve, flare, join } from './paint.ts';
import type { Pt } from './paint.ts';

/** Straight stroke with square ends. */
const bar = (x0: number, y0: number, x1: number, y1: number, w0 = 25, w1 = w0 + 3): Path2D => brush([[x0, y0], [x1, y1]], flare(w0, w1), false);
/** Bowl: an elliptical stroke, thickest in the middle. */
const bowl = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w = 24): Path2D => brush(arcPts(cx, cy, rx, ry, a0, a1, 30), (t) => w * (0.88 + 0.2 * Math.sin(Math.PI * t)), false);
const path = (pts: readonly Pt[], w0: number, w1: number): Path2D => brush(curve(pts, 12), flare(w0, w1), false);

/** Character, drawing. The order is the order in the atlas. */
export const LETTERS: readonly (readonly [string, () => Path2D])[] = [
  ['A', () => join(bar(-7, -45, -27, 45, 20, 27), bar(6, -45, 27, 45, 20, 27), bar(-17, 15, 18, 15, 16, 16), bar(-13, -35, 13, -35, 20, 20))],
  ['B', () => join(bar(-20, 45, -20, -45, 27, 24), bowl(-14, -21, 27, 15, -92, 92, 20), bowl(-14, 20, 34, 16, -92, 92, 22))],
  ['C', () => bowl(4, 0, 27, 32, -48, -312, 27)],
  ['D', () => join(bar(-21, 45, -21, -45, 27, 24), bowl(-18, 0, 38, 32, -92, 92, 26))],
  ['E', () => join(bar(-19, 45, -19, -45, 27, 26), bar(-20, -33, 27, -35, 22, 24), bar(-20, 0, 18, -1, 18, 21), bar(-20, 34, 30, 33, 22, 25))],
  ['F', () => join(bar(-17, 45, -19, -45, 24, 27), bar(-20, -33, 29, -35, 22, 25), bar(-20, 2, 19, 1, 19, 22))],
  ['G', () => join(bowl(3, 0, 28, 32, -48, -345, 26), bar(6, 5, 38, 5, 18, 18), bar(28, -1, 28, 41, 20, 22))],
  ['H', () => join(bar(-23, 45, -23, -45, 27, 25), bar(23, 45, 23, -45, 27, 25), bar(-18, 0, 18, -2, 20, 20))],
  ['I', () => bar(0, -45, 0, 45, 29, 26)],
  ['J', () => join(bar(15, -45, 15, 16, 28, 26), bowl(-6, 13, 21, 20, 0, 170, 24))],
  ['K', () => join(bar(-23, 45, -23, -45, 27, 25), bar(-13, 8, 25, -44, 20, 27), bar(-8, -6, 28, 44, 20, 28))],
  ['L', () => join(bar(-17, 45, -17, -45, 26, 28), bar(-18, 33, 30, 32, 24, 27))],
  ['M', () => join(bar(-29, -45, -35, 45, 24, 25), bar(29, -45, 35, 45, 24, 25), bar(-27, -40, 0, 26, 27, 22), bar(27, -40, 0, 26, 27, 22))],
  ['N', () => join(bar(-23, 45, -23, -45, 25, 26), bar(23, 45, 23, -45, 25, 26), bar(-23, -43, 23, 43, 27, 27))],
  ['O', () => bowl(0, 0, 28, 32, -100, 275, 26)],
  ['P', () => join(bar(-18, 45, -20, -45, 25, 25), bowl(-14, -17, 32, 19, -92, 92, 22))],
  ['Q', () => join(bowl(0, -2, 28, 31, -100, 275, 25), bar(8, 14, 30, 42, 17, 23))],
  ['R', () => join(bar(-20, 45, -21, -45, 25, 25), bowl(-15, -18, 32, 18, -92, 92, 21), bar(-3, 4, 25, 45, 21, 28))],
  ['S', () => path([[27, -25], [12, -35], [-10, -33], [-20, -20], [-9, -5], [12, 5], [20, 20], [8, 34], [-14, 34], [-29, 23]], 25, 25)],
  ['T', () => join(bar(0, -38, 0, 45, 25, 28), bar(-33, -33, 33, -34, 25, 25))],
  ['U', () => join(bar(-23, 14, -24, -45, 25, 27), bar(23, 14, 24, -45, 25, 27), bowl(0, 9, 23, 24, -4, 184, 25))],
  ['V', () => join(bar(-26, -45, -2, 45, 28, 21), bar(26, -45, 2, 45, 28, 21))],
  ['W', () => join(bar(-36, -45, -20, 45, 25, 21), bar(-20, 45, 0, -18, 21, 20), bar(0, -18, 20, 45, 20, 21), bar(36, -45, 20, 45, 25, 21))],
  ['X', () => join(bar(-25, -45, 25, 45, 27, 28), bar(26, -45, -26, 45, 27, 28))],
  ['Y', () => join(bar(-26, -45, 0, 6, 28, 22), bar(26, -45, 0, 6, 28, 22), bar(0, 0, 0, 45, 24, 27))],
  ['Z', () => join(bar(-29, -33, 27, -35, 24, 23), bar(20, -33, -20, 34, 25, 25), bar(-27, 34, 31, 32, 23, 26))],
  ['!', () => join(bar(2, -47, 0, 13, 31, 17), circle(0, 34, 13))],
  ['?', () => join(path([[-24, -20], [-17, -34], [1, -37], [18, -28], [15, -11], [1, -1], [0, 13]], 23, 21), circle(0, 35, 13))],
];

/** Advance width in atlas pixels, tuned by eye so that neighbours overlap a little, as in a comic. */
const WIDTH: Record<string, number> = { I: 27, J: 50, L: 53, F: 54, E: 56, T: 60, M: 84, W: 86, '!': 32, '?': 54, S: 58, O: 70, Q: 70, ' ': 28 };
export const letterWidth = (c: string): number => WIDTH[c] ?? 62;
export const letterIndex = (c: string): number => LETTERS.findIndex(([l]) => l === c);
