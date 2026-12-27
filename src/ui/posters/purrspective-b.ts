// Vanishing Point: a room in which everybody is right about where the floor is, and it all runs away to one little door.
import { cat, E, G, INK, L, n, P, times, type Scene } from '../posterkit.ts';

type XY = [number, number];
const VX = 176, VY = 98, AT = (p: XY, k: number): string => `${n(VX + (p[0] - VX) * k)} ${n(VY + (p[1] - VY) * k)}`;
const TL: XY = [-30, -26], TR: XY = [366, -26], BL: XY = [-30, 206], BR: XY = [366, 206];
/** How far out the i-th line across is: 1 is the frame, 0 the point where all of it vanishes. */
const K = (i: number): number => 1.1 / (1 + i * 0.42);
const between = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** One of the four sides, tiled. */
const side = (a: XY, b: XY, tiles: number, c1: string, c2: string): string => {
  let d = '';
  for (let j = 0; j < 8; j++) for (let i = j % 2; i < tiles; i += 2) { const p = between(a, b, i / tiles), q = between(a, b, (i + 1) / tiles); d += `M${AT(p, K(j))}L${AT(q, K(j))}L${AT(q, K(j + 1))}L${AT(p, K(j + 1))}Z`; }
  return P(`M${AT(a, 1.2)}L${AT(b, 1.2)}L${VX} ${VY}Z`, c1, 0) + P(d, c2, 0);
};

export default {
  strip: 14,
  draw: () => side(TL, TR, 6, '#35b5ae', '#4cc7bb') + side(BR, BL, 6, '#ffd0c2', '#ffe4d6') + side(BL, TL, 4, '#ffcf4f', '#ffdb74') + side(TR, BR, 4, '#7a63cf', '#8c77dc')
    + L([TL, TR, BL, BR].map((p) => `M${AT(p, 1.2)}L${VX} ${VY}`).join(''), INK, 3.6)
    // the way out: a cat flap, the right way up for some
    + P(`M${AT(TL, 0.19)}L${AT(TR, 0.19)}L${AT(BR, 0.19)}L${AT(BL, 0.19)}Z`, '#fff8ea', 3.2) + P('M158 82H188V107L186 117 178 109H168L160 117 158 107Z', '#3a9cff', 3) + P('M158 82H188V90H158Z', '#bfeaff', 0) + L('M158 82H188', INK, 3)
    // a picture on the ceiling, a rug on the wall, a window in the floor: it depends who you ask
    + P('M292 48 324 30V108L292 104Z', '#fff8ea') + P('M298 54 326 39V100L298 97Z', '#58c8f5', 2.6) + E(313, 64, 7, 8, '#ffe14d', 0) + L('M311 46V98', INK, 2.6)
    // a staircase that is only lines, for as long as you do not stand in the right spot
    + times(4, (i) => { const w = 44 - i * 8, y = 172 - i * 16, x = 256 - i * 13; return P(`M${x - w} ${y}V${y - 11}L${x - w - 3} ${y - 16}H${x + w - 13}L${x + w} ${y - 11}V${y}Z`, '#ffffff', 0).replace('/>', ' opacity=".7"/>') + L(`M${x - w} ${y}V${y - 11}H${x + w}V${y}M${x - w} ${y - 11}L${x - w - 3} ${y - 16}M${x + w} ${y - 11}L${x + w - 13} ${y - 16}`, INK, 3, 'stroke-dasharray="7 5"'); })
    // the lamp hangs from its ceiling, which is somebody's floor
    + E(116, 108, 36, 36, '#fff3a0', 0).replace('/>', ' opacity=".55"/>') + E(116, 168, 15, 5.500, '#ff4565', 3.2) + L('M116 166C108 156 124 150 116 138', INK, 4.4) + G('translate(116 0)', P('M-8 122H8V137Q0 143-8 137Z', '#8f9bc4', 3) + L('M-8 129.500H8', INK, 2.4) + P('M-9 123C-9 115-18 112-18 101A18 18 0 0 1 18 101C18 112 9 115 9 123Z', '#ffe14d', 3.2) + L('M-4 122V111L-8 105-3 107 0 102 3 107 8 105 4 111V122', '#e8842a', 2.4) + E(-8, 94, 3, 4, '#fffbe0', 0))
    // three of them, each on the floor
    + G('translate(20 84) rotate(82)', cat(0, 0, 1.3, '#ff8fc0', 'scale(-1 1)')) + cat(176, 13, 1.85, '#ff8a2b', 'rotate(180)'),
} satisfies Scene;
