// Tumble Dry: the storm has a round window, and the whole street's washing goes round in it. Green sky, one strip of gold, one bolt.
import { cat, E, G, INK, L, n, P, R, times, type Scene } from '../posterkit.ts';

const CX = 144, CY = 76;
/** The wall of cloud: a ring of humps with a hole in it. */
const ring = (rad: number, r: number, count: number, c: string, dx = 0, dy = 0): string => times(count, (i) => { const a = (i / count) * 6.283; return E(CX + dx + Math.cos(a) * rad * 1.08, CY + dy + Math.sin(a) * rad, r + (i % 3) * 2.5, r + (i % 3) * 2.5, c, 0); });
const arm = (a: number, c: string): string => G(`translate(${CX} ${CY}) rotate(${a}) scale(1.08 1)`, P('M0 0C14-14 38-8 40 16C42 40 14 60-14 58C14 50 24 32 20 18C16 6 6 6 0 0Z', c, 0));
const wash = [
  (c: string): string => P('M-8-11 8-11 15-3 9 1V13H-9V1L-15-3Z', c, 2.6) + L('M-4-11Q0-7 4-11', INK, 2.2),
  (c: string): string => P('M-6-14H4V2Q6 6 13 7Q15 14 8 14H-1Q-7 12-6 4Z', c, 2.6) + L('M-6-9H4', '#ff4565', 3),
  (c: string): string => P('M-13-8H13L16 9H4L0 0-4 9H-16Z', c, 2.6) + L('M-10-1h.1M9-2h.1', '#ff4565', 4),
  (c: string): string => P('M-5-14H5L4-6 13 12Q0 17-13 12L-4-6Z', c, 2.6),
];
const hang = (a: number, rad: number, k: number, c: string, tilt: number): string => { const t = a / 57.3; return G(`translate(${n(CX + Math.cos(t) * rad * 1.1)} ${n(CY + Math.sin(t) * rad)}) rotate(${tilt}) scale(1.08)`, wash[k](c)); };
const house = (x: number, y: number, w: number, wall: string): string => R(x, y, w, 190 - y, wall) + P(`M${x - 6} ${y + 3}L${x + 4} ${y - 12}H${x + w - 4}L${x + w + 6} ${y + 3}Z`, '#ff6f48') + L(`M${x + w * 0.3} ${y - 11}l-3 11M${x + w * 0.65} ${y - 11}l2 11`, '#b83f3a', 2);
const win = (x: number, y: number): string => R(x, y, 9, 13, '#ffe27a', 2.4, 3) + R(x - 6, y, 6, 13, '#2f9a7c', 2) + R(x + 9, y, 6, 13, '#2f9a7c', 2);

export default {
  strip: 30,
  draw: () => R(-4, -4, 328, 190, '#17505c', 0) + P('M-4 40Q40 26 80 40T190 34T324 44V160H-4Z', '#1f6a6c', 0) + P('M-4 128H324V160H-4Z', '#ffd45a', 0) + P('M-4 140H324V160H-4Z', '#2f8fa6', 0)
    // the drum
    + ring(70, 15, 20, INK) + ring(70, 12.4, 20, '#2f8a80') + ring(68, 9.5, 20, '#58b594', -2, -4) + E(CX, CY, 68, 62, INK, 0) + E(CX, CY, 65.5, 59.5, '#8fd06a', 0) + arm(0, '#c8ec78') + arm(120, '#c8ec78') + arm(240, '#c8ec78') + E(CX, CY, 21, 19, '#f8ffc0', 0)
    + hang(-88, 43, 0, '#fff', 14) + hang(-36, 47, 1, '#ff9ac0', 40) + hang(14, 47, 2, '#8fc8ff', 24) + hang(64, 43, 3, '#ff5a7a', -16) + hang(116, 43, 0, '#ffd23f', 20) + hang(170, 47, 1, '#fff', -24) + hang(222, 46, 2, '#ffb04a', -26)
    + P('M110 88Q124 80 140 88T176 84L186 94Q168 104 150 98T116 104Q104 98 110 88Z', '#fff', 3) + cat(145, 90, 1.02, '#ff9a2b', 'scale(-1 1)')
    // lightning, and a church that disapproves
    + P('M34 4 12 42 27 42 8 88 48 34 32 34 54 4Z', '#ffe94a', 3.2) + L('M224 20l-8 22M238 48l-8 22M206-2l-5 14M320 60l-8 22M66 6l-4 12M232 104l-7 20', '#8fd0b8', 2.6)
    + R(252, 82, 44, 110, '#fff0d0') + R(284, 84, 11, 100, '#e0b890', 0) + P('M245 84 274 52 303 84Z', '#ff6f48') + L('M274 52V40M268 45H280', INK, 3) + P('M260 122V102Q274 86 288 102V122Z', '#3a2a5a') + G('translate(274 98) rotate(24)', P('M-8 16Q-7 0 0 0T8 16Z', '#ffd23f', 2.6) + E(0, 18, 2.6, 2.6, INK, 0))
    + house(-14, 146, 64, '#ffe0b4') + house(206, 156, 60, '#fff0d0') + house(284, 142, 50, '#ffc0a4') + house(62, 162, 60, '#ffd0b0') + house(136, 158, 56, '#ffe9c4') + win(12, 156) + win(159, 168) + win(229, 166)
    // Nonna is taking the rest of it in
    + L('M52 114Q70 112 86 101', INK, 2.8) + G('translate(80 106) rotate(24)', P('M-10-1H12Q8 10 16 21H-6Q-14 10-10-1Z', '#ff5a7a', 2.8) + times(4, (i) => E(-3 + (i % 2) * 9 + (i >> 1) * 2, 6 + (i >> 1) * 8, 1.8, 1.8, '#fff', 0)))
    + G('translate(30 150) rotate(-9)', P('M-17 0Q-20-22-10-30H10Q20-22 17 0Z', '#6a4fc0', 3) + P('M-9 0V-20H9V0Z', '#fff', 2.4) + L('M12-24 28-27M-8-22Q8-14 27-22', INK, 9) + L('M12-24 28-27M-8-22Q8-14 27-22', '#8a70dc', 4.4) + E(29, -25, 4.6, 5, '#e6e0f2', 2.6)
      + P('M-17-38Q-19-48-16-60L-7-53H7L16-60Q19-48 17-38Q14-27 0-27T-17-38Z', '#e6e0f2', 3) + E(0, -58, 8, 6, '#b9aed8', 2.8) + L('M-12-46-4-42M12-46 4-42', INK, 3) + P('M-2.500-38.500H2.500L0-36Z', '#ff7f9a', 1.6) + L('M-5-31Q0-35 5-31', INK, 2.4)),
} satisfies Scene;
