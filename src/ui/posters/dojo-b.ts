// Getaway Cat: sunrise over the roofs, a sack full of golden fish, and the castle has opened its other eye.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const TILE = '#40599a', DARK = '#2c3a70', KEEP = '#5a4384', GOLD = '#ffc93c', CREAM = '#fff3d6';
/** A bank of cloud as the wood block printers cut it. */
const bank = (x: number, y: number, w: number, c: string): string => P(`M${x} ${y}h${w}a5 5 0 0 1 0 10h${-w * 0.24}a5 5 0 0 0 0 10h${-w * 0.52}a5 5 0 0 1 0-10h${-w * 0.24}a5 5 0 0 1 0-10Z`, c, 0);
const fish = (x: number, y: number, turn: number, s = 1): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, P('M-10 0C-5-7 5-6 9-1L16-6V7L9 2C5 7-5 7-10 0Z', GOLD, 2.4 / s) + E(-5, -1, 1.2, 1.2, INK, 0));
const roof = (y: number, w: number, h: number): string => P(`M${236 - w} ${y}Q${236 - w * 0.75} ${y - 2} ${236 - w * 0.62} ${y - h}H${236 + w * 0.62}Q${236 + w * 0.75} ${y - 2} ${236 + w} ${y}L${236 + w * 0.8} ${y + 7}H${236 - w * 0.8}Z`, TILE) + times(6, (i) => L(`M${236 - w * 0.5 + i * w * 0.2} ${y - h + 3}L${236 - w * 0.6 + i * w * 0.24} ${y + 4}`, DARK, 2));
const eye = (x: number): string => E(x, 77, 9.5, 9.5, '#ffe14d') + E(x - 2, 78, 2.4, 6.5, INK, 0);
/** A guard of the house: black, with a red scarf, and late. */
const guard = (x: number, y: number, s: number): string => G(`translate(${x} ${y}) rotate(-7) scale(${-s} ${s})`, cat(0, 0, 1, '#6d60b8') + E(22, -19, 3.2, 3.2, '#ffe14d', 0) + E(23, -19, 1.2, 2.4, INK, 0) + P('M8-20 13-8 8-7 4-19ZM5-18-12-26-9-18-16-15 4-12Z', '#e8394f', 2));

export default {
  strip: 28,
  draw: () => R(-4, -4, 328, 190, '#ff9c86', 0) + R(-4, 34, 328, 160, '#ffb68e', 0) + R(-4, 74, 328, 120, '#ffd3a0', 0)
    + E(104, 78, 68, 68, '#ffe6b0', 0) + E(104, 78, 58, 58, '#fffbe6', 0) + bank(-20, 20, 90, '#ffd0b4') + bank(150, 10, 84, '#ffc3aa') + bank(140, 60, 60, '#ffe6c0')
    + P('M-6 122Q30 96 62 114T140 108T210 120V190H-6Z', '#e58a8e', 0)
    // the castle: no longer asleep
    + G('translate(-9 -4)', R(196, 96, 80, 44, KEEP) + times(4, (i) => R(203 + i * 18, 106, 11, 18, CREAM, 2.4)) + roof(94, 58, 13) + R(206, 60, 60, 27, KEEP) + eye(222) + eye(251) + L('M212 65 230 69M261 65 243 69', INK, 4)
    + P('M190 62Q202 60 206 48L204 27 222 42H250L268 27 266 48Q270 60 282 62L272 68H200Z', TILE) + P('M209 45 209 35 218 44ZM263 45 263 35 254 44Z', '#ff9aa8', 0) + L('M224 45 220 65M236 45V65M248 45 252 65', DARK, 2))
    // the long roof, downhill all the way
    + P('M-6 144Q160 146 326 106V190H-6Z', TILE) + times(13, (i) => L(`M${8 + i * 26} ${150 - i * i * 0.2}Q${-1 + i * 27} 168 ${-6 + i * 27.5} 190`, DARK, 7) + L(`M${6 + i * 26} ${152 - i * i * 0.2}Q${-3 + i * 27} 168 ${-8 + i * 27.5} 190`, '#6480c4', 2.4))
    + guard(289, 111, 0.95)
    + G('translate(-3 -8)', P('M223 134 221 104 230 112H244L253 104 251 130Z', '#8a7dd6') + P('M222 122Q237 127 252 122V129L222 136Z', '#e8394f', 2.6) + E(230.500, 117, 4.2, 4.2, '#ffe14d', 0) + E(243.500, 117, 4.2, 4.2, '#ffe14d', 0) + E(229, 117, 1.6, 3.2, INK, 0) + E(242, 117, 1.6, 3.2, INK, 0))
    + P('M-6 137Q160 139 326 98V112Q160 153-6 151Z', '#5872b8') + times(11, (i) => E(14 + i * 30, 144.500 - i * i * 0.36 + (i < 3 ? 0 : 0.4), 3.2, 3.2, GOLD, 2))
    + G('translate(20 138) scale(.92)', P('M12 4C24-8 24-26 8-40L18-52Q4-56 0-46Q-6-56-20-52L-6-38C6-28 2-20-10-18Q-24-15-22-2L-13-3-20 4Z', GOLD) + P('M11-30 22-28 15-18ZM18-14 28-10 17-4Z', '#ff9a2b', 2.4) + L('M2-14q5 1 7 6M4-23q5 1 7 6M0-4q5 1 7 6', '#c98a1a', 2) + E(-11, -10, 2.6, 2.6, INK, 0))
    // what got in quietly gets out loudly
    + fish(171, 109, 32, 0.9) + E(166, 88, 4, 4, GOLD, 2)
    + G('translate(110 122) rotate(4) scale(-1.72 1.72)', fish(-24, -46, -70, 0.7) + fish(-10, -52, 60, 0.7) + E(-15, -34, 17, 14.500, '#35a873', 1.9) + L('M-25-38a4 4 0 1 0 5-3M-10-42a4 4 0 1 0 5-3M-20-27a4 4 0 1 0 5-3', '#bff0c8', 1.7) + cat(0, 0, 1, '#ff8a2b') + P('M-17-23Q-4-15 9-17L16-9 11-7Q-6-9-22-16Z', '#35a873', 1.700) + P('M13-22 29-23 29-17Q20-14 12-17Z', INK, 0) + E(23, -19.500, 2.300, 2.300, '#fff', 0) + E(22.400, -19.500, 1.100, 1.300, INK, 0)),
} satisfies Scene;
