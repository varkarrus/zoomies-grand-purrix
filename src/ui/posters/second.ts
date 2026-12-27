// Second Breakfast: the table is laid, the door is round, and so is everybody who wants to be first through it.
import { cat, E, G, INK, L, n, P, R, times, type Scene } from '../posterkit.ts';

const RED = '#e8384f', EGG = '#fffbe8';
const arm = (d: string, c: string): string => L(d, INK, 15) + L(d, c, 9);
/** An eye looking down at the table. */
const eye = (x: number, y: number, r: number, dx = 0): string => E(x, y, r, r * 1.15, EGG, 2.4) + E(x + dx, y + r * 0.35, r * 0.5, r * 0.62, INK, 0) + E(x + dx - r * 0.2, y + r * 0.08, r * 0.2, r * 0.2, '#fff', 0);
/** One of the family: a head as round as the door. */
const head = (x: number, y: number, turn: number, s: number, fur: string, ear: string, face: string): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`,
  P('M-26-8-25-37-10-25H10L25-37 26-8Q34 24 0 24T-26-8Z', fur, 3.2) + P('M-21-18-20.500-29-13-22ZM21-18 20.500-29 13-22Z', ear, 0) + face);
/** Where the table top is: it bends. */
const top = (x: number): number => 134 + 20 * (1 - ((x - 160) / 164) ** 2);
const on = (x: number, s: string): string => G(`translate(${x} ${n(top(x))}) rotate(${n((160 - x) * 0.055)})`, s);

export default {
  strip: 31,
  draw: () => R(-4, -4, 328, 190, '#ffc52e', 0) + times(9, (i) => P(`M22 26L${n(22 + 420 * Math.cos(i * 0.7))} ${n(26 + 420 * Math.sin(i * 0.7))}L${n(22 + 420 * Math.cos(i * 0.7 + 0.35))} ${n(26 + 420 * Math.sin(i * 0.7 + 0.35))}Z`, '#ffdc62', 0)) + E(14, 24, 25, 25, '#fff6c4', 3)
    // the house is a hill
    + R(276, -8, 24, 44, '#c4623c') + R(271, 2, 34, 9, '#e88a50')
    + P('M-6 186V110Q30 20 110-10H232Q300 6 326 66V186Z', '#4db65a') + P('M232-10Q300 6 326 66V186H250Q300 90 232-10Z', '#2f9254', 0) + L('M16 104l5-9 5 8M40 66l5-9 5 8M262 26l5-9 5 8M296 110l5-9 5 8', '#22784a', 3)
    + E(290, 66, 19, 19, '#c98645') + E(290, 66, 12, 12, '#fff2a8', 2.8) + L('M290 54V78M278 66H302', INK, 2.8)
    // the door, and what is left of the doorway
    + G('rotate(-3 66 76)', E(68, 76, 31, 80, '#14543f') + E(60, 76, 31, 80, '#1f9a7a') + L('M44 10V142M60-2V154M76 10V142', '#14654f', 3) + E(39, 78, 5, 6, '#ffd23f', 2.6))
    + E(168, 76, 85, 85, '#c98645', 3.4) + E(168, 76, 71, 71, '#4a1c2c', 3)
    + times(12, (i) => G(`rotate(${i * 30 + 15} 168 76)`, E(168, -2, 2.500, 2.500, '#ffe27a', 2)))
    // first the ones at the back
    + head(134, 46, -18, 0.86, '#fff0e0', '#ffa0b4', eye(-10, -5, 7, 2) + eye(11, -5, 7, 2) + P('M-4 5H4L0 9Z', '#ff7a94', 1.8) + P('M-9 12Q0 15 9 12Q8 22 0 22T-9 12Z', '#a8304e', 2.4) + P('M-4 17Q0 14 5 17L3 25Q0 28-3 25Z', '#ff8fa6', 2))
    + head(203, 46, 18, 0.86, '#ffc65a', '#ff9fa0', eye(-11, -5, 7, -2) + eye(10, -5, 7, -2) + L('M-21-13-4-9M20-13 3-9', INK, 3.2) + P('M-4 5H4L0 9Z', '#ff9fc0', 1.8) + L('M-8 16Q0 10 8 16', INK, 2.6))
    + head(219, 92, 34, 0.76, '#ffb0a4', '#ff7f9a', L('M-16-6Q-10-12-4-6M5-6Q11-12 17-6', INK, 3.2) + P('M-4 3H4L0 7Z', '#ff7a94', 1.8) + P('M-10 9Q0 13 10 9Q9 20 0 20T-10 9Z', '#a8304e', 2.4) + E(-18, 5, 5, 3.500, '#ff9a8a', 0) + E(18, 5, 5, 3.500, '#ff9a8a', 0))
    + head(116, 94, -34, 0.76, '#7d68c0', '#ffb0d0', L('M-17-10-7-5-17 0M17-10 7-5 17 0', INK, 3) + P('M-4 4H4L0 8Z', '#7a2440', 1.8) + P('M-11 11H11Q9 19 0 19T-11 11Z', '#fff', 2.2) + L('M-4 11V18M4 11V18', INK, 1.6))
    // the owner, in the middle of it
    + P('M126 140Q122 104 146 98H192Q216 104 212 140Q170 156 126 140Z', '#dff0ff') + P('M136 142Q130 106 148 100L164 116 172 116 190 100Q208 106 202 142Q170 154 136 142Z', RED) + E(168, 128, 3, 3, '#ffd23f', 2) + E(168, 140, 3, 3, '#ffd23f', 2)
    + G('translate(168 84)', P('M-32-10-40-38-14-29H14L40-38 32-10Q42 27 0 27T-32-10Z', '#d79a58', 3.4) + P('M-33-18-34-29-23-24ZM33-18 34-29 23-24Z', '#ff9f9a', 0)
      + P('M-22-25Q-26-36-14-35Q-10-46 0-39Q12-46 14-35Q27-35 21-24Q14-18 8-24Q0-16-8-24Q-16-18-22-25Z', '#8a4a24', 2.8) + eye(-13, -6, 8.500, 1) + eye(13, -6, 8.500, 1) + P('M-5 5H5L0 9.500Z', '#ff7a94', 2) + P('M-19 10Q0 15 19 10Q16 24 0 24T-19 10Z', '#fff6e4', 2.6) + L('M-8 13V22M0 14V24M8 13V22M-18 16Q0 21 18 16', INK, 1.6) + L('M-30 4-44 1M-29 9-43 12M30 4 44 1M29 9 43 12', INK, 2))
    // nine courses, none of them the first
    + L('M34 150Q22 168 28 190M286 150Q298 168 292 190', INK, 15) + L('M34 150Q22 168 28 190M286 150Q298 168 292 190', '#a5673a', 9)
    + P('M10 134Q160 174 310 134L314 158Q306 174 292 164Q276 180 258 170Q240 186 220 175Q200 190 180 178Q160 190 140 178Q120 190 100 175Q80 186 62 170Q44 180 28 164Q14 174 6 160Z', '#fff6e4') + times(13, (i) => { const x = 28 + i * 22; return P(`M${x - 5} ${n(top(x - 5) + 1.500)}L${x + 5} ${n(top(x + 5) + 1.500)}L${n(x + 5 + (x - 160) * 0.02)} ${n(top(x) + 21)}H${n(x - 5 + (x - 160) * 0.02)}Z`, i % 2 ? '#ff9a86' : RED, 0); }) + L('M10 134Q160 174 310 134', INK, 3.4)
    + on(34, P('M-16 0Q-20-26 0-26T16 0Z', '#4a8fd8') + P('M-6-26V-31H6V-26Z', '#fff6e4', 2.4) + L('M15-14Q26-16 26-26M-16-20Q-29-18-19-6', INK, 7) + L('M15-14Q26-16 26-26M-16-20Q-29-18-19-6', '#4a8fd8', 2.4))
    + on(72, times(5, (i) => R(-18 + (i % 2) * 2, -7 - i * 6, 34, 7, i % 2 ? '#ffc46a' : '#e89a40', 2.6, 3.500)) + P('M-15-31Q0-37 14-31L13-22Q9-14 7-24Q1-28-3-22Q-8-10-10-24Z', '#b8501e', 2) + R(-6, -39, 11, 7, '#ffef8a', 2.4, 1))
    + on(118, P('M-20 0H20V-12Q0-24-20-12Z', '#ffd23f') + E(-9, -7, 4, 3.500, '#d9921e', 2) + E(7, -9, 3, 2.600, '#d9921e', 2))
    + on(168, P('M-24-9H24L17 0H-17Z', '#4a8fd8') + P('M-22-9Q-18-22 0-22T22-9Z', '#e8a04a') + L('M-9-16l3 4M0-18v4M9-16l-3 4', '#8a4a1c', 2.6))
    + on(212, P('M-10 0V-20H10V0Z', '#ffa41f') + R(-12, -26, 24, 7, RED, 2.6, 2) + R(-6, -15, 12, 8, '#fff6e4', 2))
    + arm('M144 112Q128 126 124 130', '#dff0ff') + E(123, 131, 7, 6, '#d79a58') + arm('M194 112Q206 118 209 122', '#dff0ff') + E(211, 123, 7, 6, '#d79a58')
    // and the one who did not wait
    + times(4, (i) => G(`translate(${[266, 253, 239, 226][i]} ${[116, 111, 114, 107][i]}) rotate(${[28, -4, 30, -24][i]})`, R(-7.500, -4, 15, 8, i % 2 ? '#d8503a' : '#b83a34', 2.4, 4))) + cat(255, 147, 1.05),
} satisfies Scene;
