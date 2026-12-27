// Mist Opportunity: the scarecrow has not moved. His pole stands over there, he stands here, and he whistles.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const STRAW = '#ffd65c';
const lamp = (x: number, y: number, s: number): string => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 24, 24, '#ffe9a0', 0).replace('/>', ' opacity=".55"/>') + E(0, 0, 16, 16, '#ffd05a', 0) + L('M-6-8Q0-19 6-8', INK, 3) + P('M-7-8H7L9 9H-9Z', '#fffbe0', 3) + E(0, 2, 3, 4.6, '#ff7a2b', 0));
/** A band of mist with a wavy upper edge. */
const fog = (y: number, c: string, k: number): string => P(`M${-46 + k} 190V${y}q22-16 46 0${times(9, () => 't46 0')}V190Z`, c, 0);
/** She looks at you as if you had said something. */
const cow = P('M10-58H74Q88-58 86-40V-2H74V-20H26V-2H14Z', '#fbfff4', 3.2) + P('M30-57Q32-38 48-38T64-57ZM78-40Q70-36 72-28T86-26V-40Z', '#4a6f86', 0) + P('M52-20Q54-8 62-8T70-20Z', '#ffb4b0', 2.6)
  + P('M-20-64-30-76Q-14-78-12-68H12Q14-78 30-76L20-64Z', '#ffe9b8', 3) + P('M-18-56-34-60Q-36-46-18-46ZM18-56 34-60Q36-46 18-46Z', '#4a6f86', 3) + P('M-18-66H18L15-38H-15Z', '#fbfff4', 3) + P('M4-65H17L16-48Q4-50 4-65Z', '#4a6f86', 0) + P('M-19-36Q-18-46 0-46T19-36Q18-24 0-24T-19-36Z', '#ffb4b0', 3) + E(-7, -36, 2.2, 3, INK, 0) + E(7, -36, 2.2, 3, INK, 0) + E(-9, -54, 3, 4, INK, 0) + E(10, -54, 3, 4, INK, 0) + L('M-13-61h7M7-61h7', INK, 2.4) + P('M-13-24H13L10-17H-10Z', '#d63a45', 2.8);

/** Sacking, straw, and an innocent face. The brim of his hat is at 0,0. */
const crow = P('M-46 128-52 70-88 62-90 40-44 42Q0 30 44 42L78 50 74 74 50 70 48 128Z', '#3f7fc0', 3.4) + P('M78 48 92 44 88 55 101 60 89 65 95 76 75 76Z', STRAW, 2.8) + P('M-44 42Q0 32 44 42L30 128H-30Z', '#2c5f9c', 0) + L('M-26 40-20 128M26 40 20 128', '#e8503c', 6) + P('M-34 34-42 50-26 44-18 56-8 45 4 56 12 44 26 52 28 42 42 46 32 32Z', STRAW, 2.8)
  + P('M-34-4Q-40 40 0 42T34-4Z', '#ffe2ae', 3.4) + E(-14, 12, 9, 9.500, '#ffffff', 2.8) + E(12, 12, 9, 9.500, '#ffffff', 2.8) + E(-18, 9, 4, 5, INK, 0) + E(8, 9, 4, 5, INK, 0) + P('M-3 18 3 26H-9Z', '#e8503c', 2.4) + E(-4, 33, 4.600, 4, '#7a2a3a', 2.8) + L('M-24 27Q-18 32-12 32M4 33Q14 33 22 26M-20 25V32M12 29V36M20 24V31', INK, 2.6)
  + P('M-58 0Q-30-10-26-18L-14-52Q2-62 18-46L28-16Q36-8 60-2Q30 10 0 8T-58 0Z', '#f5a52a', 3.4) + P('M-26-18-23-27Q0-18 25-26L28-16Q0-8-26-18Z', '#d63a45', 2.8);

export default {
  strip: 30,
  draw: () => R(-4, -4, 328, 190, '#2f8f9a', 0) + P('M-4 60Q80 40 160 56T324 50V186H-4Z', '#53adad', 0) + E(212, 58, 46, 46, '#7cc9bd', 0) + E(212, 58, 34, 34, '#fbffdc', 0) + P('M286 86V58L294 44 302 58V86Z', '#2f8590', 0) + fog(88, '#8fd6c4', 0)
    // where he was this morning, and the bird that has noticed
    + L('M208 138V48M178 62H238', INK, 11) + L('M208 138V48M178 62H238', '#a8683e', 5) + P('M180 64l-2 13 6-5 3 9 5-15ZM224 64l2 13 5-7 4 8 2-14Z', STRAW, 2.6) + L('M219 58V52M226 58V52', INK, 2.6) + P('M206 50Q208 34 222 33Q236 34 234 45L246 50Q230 56 219 54T206 50Z', '#3a3560', 3) + E(214, 41, 3, 3.4, '#fff', 0) + E(213, 41.500, 1.4, 1.8, INK, 0) + P('M207 41 196 45 208 47Z', '#ffc23f', 2.6)
    + P('M-6 190V134Q80 122 170 126T326 122V190Z', '#2f9a74', 3) + P('M120 190Q170 140 206 134 200 160 210 190Z', '#5cc08a', 0) + times(7, (i) => L(`M${202 - i * 12} ${133 + i * 3 + (i % 2) * 4}l${9 - (i % 3) * 8} -7`, STRAW, 4.4))
    + fog(148, '#a8e2cc', -20) + G('translate(272 160) scale(.95)', cow) + lamp(272, 158, 0.95)
    + G('translate(88 68) rotate(-5) scale(1.08)', crow) + L('M42 42v-17l10-3v15', '#fffbe0', 3) + E(39, 43, 3.6, 3, '#fffbe0', 0) + E(49, 38, 3.6, 3, '#fffbe0', 0)
    + fog(172, '#d6f5e4', 10) + cat(200, 173, 1.05, '#ff9a2b', 'scale(-1 1)'),
} satisfies Scene;
