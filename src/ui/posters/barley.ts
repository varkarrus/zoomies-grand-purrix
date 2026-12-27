// Barley There: the fog comes in on little cat feet. One can see them, underneath. The cow is not impressed.
import { cat, cloud, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const HIDE = '#fffdf4', SPOT = '#4d7a86', RED = '#ea4a38', FURS = ['#8fa0c4', '#ffffff', '#4a3b66', '#e88a5a'];
/** The bank of fog: x, y and radius of every puff. One outline round all of them, and a cool belly. */
const PUFFS = [[-6, 78, 26], [20, 68, 21], [49, 62, 23], [80, 68, 21], [106, 82, 19], [120, 96, 14], [101, 102, 14], [74, 103, 15], [46, 102, 16], [18, 103, 15], [-9, 102, 15]];
const fog = PUFFS.map(([x, y, r]) => E(x, y, r + 1.7, r + 1.7, INK, 0)).join('') + PUFFS.map(([x, y, r]) => E(x, y, r - 1.7, r - 1.7, '#b9c6f8', 0)).join('') + PUFFS.map(([x, y, r]) => E(x - 1, y - (y > 95 ? 6 : 3), r - 4, r - 4, '#ffffff', 0)).join('') + P('M-6 66H90L112 90 100 100H-6Z', '#ffffff', 0) + L('M2 74Q8 64 18 69M66 62Q75 56 83 63M14 94H-4M64 98H76', '#b9c6f8', 3);
const limb = (d: string, c: string, w = 6): string => L(d, INK, w + 6) + L(d, c, w);
/** Who is in there: a tail above, four feet below. */
const tail = (x: number, y: number, k: number, c: string): string => G(`translate(${x} ${y}) scale(${k} 1)`, limb('M0 22C-10 6 6-8-2-20Q-6-29-14-28', c));
const feet = (x: number, c: string): string => [[-10, -14], [-6, 7], [6, -8], [10, 14]].map(([a, b]) => limb(`M${x + a} 104L${x + a + b * 0.6} 130H${x + a + b * 0.6 + 5}`, c, 6)).join('');

/** She was here first. The middle of her forehead is at 0,0. */
const cow = P('M10-14Q60-40 130-28V110H20Z', HIDE, 3.6) + P('M52-31Q46-4 70 0T104-31Z', SPOT, 0) + P('M74 44Q68 18 94 14T132 16V56Q86 66 74 44Z', SPOT, 0) + P('M12 40Q30 66 26 110H20L4 50Z', '#c3cdf6', 0)
  + P('M-26-24Q-46-34-38-54Q-30-42-14-36ZM20-26Q42-34 36-54Q26-42 10-36Z', '#ffe2a0', 3.2) + P('M-28-14Q-56-28-66-10Q-52 8-26 2ZM26-14Q54-28 64-10Q50 8 24 2Z', SPOT, 3.2) + P('M-34-10Q-50-18-58-9Q-48 0-32-3ZM32-10Q48-18 56-9Q46 0 30-3Z', '#ff9fa8', 0)
  + P('M-28-26Q0-42 26-26Q32-8 27 14L30 40H-32L-29 14Q-34-8-28-26Z', HIDE, 3.6) + P('M4-34Q18-32 26-26Q32-8 27 14Q14 16 7 4T4-34Z', SPOT, 0)
  + P('M-40 34Q-42 16-22 14Q0 20 20 14Q42 16 39 34Q38 56 0 56T-40 34Z', '#ffb0b4', 3.6) + P('M-40 34Q-38 56 0 56T39 34Q30 46 0 46T-40 34Z', '#f08a98', 0) + E(-17, 27, 4.4, 5.5, '#a8405e', 0) + E(16, 27, 4.4, 5.5, '#a8405e', 0) + L('M-24 42Q-10 50 0 43T22 39', INK, 3)
  + L('M-22 44Q-40 50-52 42M-20 45Q-38 58-50 56', '#d8962a', 3) + P('M-52 42q-14-8-20 0q10 7 20 0ZM-50 56q-12-4-18 5q10 4 18-5Z', '#ffd23f', 2.4)
  + E(-15, -3, 9.5, 11, '#fff', 3) + E(14, -3, 9.5, 11, '#fff', 3) + E(-19, 1, 4.6, 6, INK, 0) + E(10, 1, 4.6, 6, INK, 0) + E(-20.500, 1.500, 1.6, 1.6, '#fff', 0) + E(8.500, 1.500, 1.6, 1.6, '#fff', 0) + P('M-26-3Q-26-16-15-16T-4-3Z', HIDE, 3) + P('M3-3Q3-16 14-16T25-3Z', SPOT, 3)
  + L('M-6-28Q-12-20-8-14M0-30Q-2-20 2-14', INK, 2.6) + times(5, (i) => E(24 + [0, 6, 4, -4, -6][i], -34 + [-7, -2, 5, 5, -2][i], 5, 5, RED, 2.2)) + E(24, -34, 3.6, 3.6, INK, 0)
  + P('M8 62H30L36 86H2Z', '#ffc531', 3.2) + L('M19 86V91', INK, 6) + L('M10 62Q19 52 28 62', INK, 3);

const crow = L('M0 40V-6', INK, 9) + L('M0 40V-6', '#b87a48', 4) + P('M-14 26-16 4-50 0-49-13-12-13H12L49-17 50-4 16 4 15 26Z', '#3f7fc0', 3) + L('M-8-12-7 26M8-12 7 26', RED, 4) + P('M-49-12-60-16-55-6-60 2-49 0ZM49-16 60-22 56-10 61-4 50-4Z', '#ffd65c', 2.4)
  + P('M-14-32Q-16-12 0-11T14-32Z', '#ffe2ae', 3) + E(-5, -26, 3.8, 4, '#fff', 2) + E(6, -26, 3.8, 4, '#fff', 2) + E(-3.500, -25.500, 1.8, 2.3, INK, 0) + E(7.500, -25.500, 1.8, 2.3, INK, 0) + P('M.5-22 4-17H-3Z', RED, 1.6) + L('M-8-17Q0-10 9-18', INK, 2.4) + P('M-26-31Q-12-35-11-39L-6-54Q0-58 7-52L12-38Q16-34 27-32Q12-27 0-28T-26-31Z', '#f0a02c', 3) + L('M-11-38Q0-34 12-38', RED, 4);
/** One of them: a face in the fog, looking ahead. */
const head = (x: number, y: number, turn: number, s: number, fur: string): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, P('M-19-8-20-30-8-20H8L20-30 19-8Q25 17 0 17T-19-8Z', fur, 3.2) + P('M-15-14-15.500-22-10-17ZM15-14 15.500-22 10-17Z', '#ffb3c4', 0) + E(-6, -3, 6, 7, '#fff', 2.4) + E(9, -3, 6, 7, '#fff', 2.4) + E(-3.500, -2, 2.8, 4, INK, 0) + E(11.500, -2, 2.8, 4, INK, 0) + P('M-1 4H5L2 7.500Z', '#ff7a94', 1.8) + L('M-4 9Q2 14 8 9', INK, 2.4));
const ear = (x: number, y: number, a: number, s: number): string => G(`translate(${x} ${y}) rotate(${a}) scale(${s})`, L('M0 0V60', INK, 6) + L('M0 0V60', '#e8a024', 2.4) + L('M-3-22-9-44M0-24V-50M3-22 9-44', INK, 2.2) + P('M0 6Q-10 5-8-3-12-6-8-12-11-15-7-20-8-26 0-34 8-26 7-20 11-15 8-12 12-6 8-3 10 5 0 6Z', '#ffc81f', 2.8) + L('M0 3V-26M-6-5 0 0 6-5M-6-14 0-9 6-14M-5-22 0-18 5-22', '#c9761a', 2));

export default {
  strip: 49,
  draw: () => R(-4, -4, 328, 190, '#2fa6f2', 0) + P('M-4 34Q90 20 180 36T324 30V130H-4Z', '#6cccf8', 0) + P('M-4 70Q90 58 180 72T324 66V130H-4Z', '#c4f0ff', 0) + cloud(212, 18, 0.6, '#fff', 0) + E(160, 60, 44, 44, '#fff6b0', 0) + E(160, 60, 32, 32, '#ffd93b', 0)
    + P('M-6 108Q60 92 130 104T326 92V190H-6Z', '#5cc244') + P('M100 112Q160 92 326 100V190H60Z', '#ffc02e', 3) + L('M136 104Q130 114 132 126M164 101Q164 114 168 126M190 100Q196 112 204 122', '#e08f1c', 3)
    + G('translate(168 88) scale(.84)', crow)
    + P('M-6 112Q-2 92 116 96 128 78 146 86 160 76 174 88 192 80 204 92 220 88 232 98 280 88 326 96V126H-6Z', '#ffffff', 0) + P('M-6 116Q160 100 326 112V130H-6Z', '#d3dcff', 0)
    // the lane
    + P('M-6 124Q160 116 326 128V190H-6Z', '#ffe6a6', 3) + P('M-6 160Q160 144 326 158V190H-6Z', '#8fd052', 0)
    + G('translate(262 76) scale(1.08)', cow)
    // thirty-two feet, and what is above them
    + tail(18, 44, 1, FURS[0]) + tail(50, 38, 1, FURS[3]) + tail(82, 46, 1, FURS[2]) + tail(108, 60, -1, FURS[1])
    + feet(12, FURS[0]) + feet(52, FURS[3]) + feet(92, FURS[1]) + fog
    // somebody has to look where they are going
    + head(44, 84, -9, 0.96, FURS[3]) + head(99, 82, 8, 1.08, FURS[0])
    + cat(166, 150, 1.34)
    + times(10, (i) => ear(3 + i * 24, i < 5 ? 176 + ((i * 7) % 5) * 2 : 187 + (i % 2) * 5, -9 + ((i * 5) % 4) * 6, 0.92 + (i % 2) * 0.16)),
} satisfies Scene;
