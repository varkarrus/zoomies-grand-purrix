// Homeroom Stretch: breakfast in her mouth, one shoe in the air, and the clock can see her.
import { cat, cloud, E, G, INK, L, n, P, R, times, type Scene } from '../posterkit.ts';

const NAVY = '#2f4f9c', DEEP = '#1c3270', FUR = '#f4efff', PINK = '#ff8fc0';
const limb = (d: string, c: string, w = 9): string => L(d, INK, w + 6.500) + L(d, c, w);
const shoe = (x: number, y: number, turn: number): string => G(`translate(${x} ${y}) rotate(${turn})`, P('M-7-7H4Q16-6 17 4H-8Z', '#8a3f2c', 3));
const petal = (x: number, y: number, turn: number, s = 1): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, P('M0-6Q7 0 0 7Q-7 0 0-6Z', '#ffd0e4', 2 / s));
/** Blossom: round, pink, lighter where the sun is. */
const bloom = (list: string): string => { const all = list.split(' ').map((s) => s.split(',').map(Number)); return all.map(([x, y, r]) => E(x, y, r + 1.500, r + 1.500, INK, 0)).join('') + all.map(([x, y, r]) => E(x, y, r - 1.500, r - 1.500, PINK, 0)).join('') + all.map(([x, y, r]) => E(x - r * 0.15, y - r * 0.2, r * 0.7, r * 0.66, '#ffb6d6', 0)).join(''); };
const toast = P('M-15-12Q-21-26-6-26H8Q22-25 16-12L15 14H-14Z', '#b9702c', 3) + P('M-10-13Q-15-21-4-21H7Q16-20 11-13L10.500 9H-9.500Z', '#ffe08a', 0) + R(-5, -11, 11, 9, '#fff9d0', 0, 1);

export default {
  strip: 12,
  draw: () => R(-4, -4, 328, 190, '#22a9ee', 0) + times(11, (i) => P(`M252 60L${n(252 + 460 * Math.cos(i * 0.571))} ${n(60 + 460 * Math.sin(i * 0.571))}L${n(252 + 460 * Math.cos(i * 0.571 + 0.28))} ${n(60 + 460 * Math.sin(i * 0.571 + 0.28))}Z`, '#5cc6fa', 0))
    // the school, and how late it is
    + G('rotate(7 252 120)', R(168, 84, 170, 60, '#fff0cc') + times(3, (i) => R(178 + i * 13, 94, 9, 13, '#3f7fd0', 2.4)) + times(3, (i) => R(300 + i * 13, 94, 9, 13, '#3f7fd0', 2.4)) + P('M210 144V6H296V144Z', '#fff0cc') + P('M280 8H294.500V142H280Z', '#e8c494', 0) + P('M202 8 253-26 304 8Z', '#ff5a6a')
      + E(252, 56, 47, 47, '#ffcf3a', 3.6) + E(252, 56, 38, 38, '#fffbe8', 3) + times(12, (i) => G(`rotate(${i * 30} 252 56)`, L(i % 3 ? 'M252 23V27' : 'M252 22V30', INK, i % 3 ? 2.4 : 4.4))) + L('M252 56 234 61.500', INK, 7) + L('M252 56 255 86', '#ff3558', 5) + E(252, 56, 4.500, 4.500, INK, 0) + R(238, 116, 28, 30, '#c4523c'))
    + L('M308 34 320 30M311 48H323M198 20 187 13M193 34 181 31', '#fff6b0', 4)
    // round the corner
    + P('M-6 112Q90 98 180 118T326 128V186H-6Z', '#59c75e') + P('M-6 122Q100 112 196 128Q236 136 264 126H300Q286 150 326 166V186H-6Z', '#7d88d2') + P('M-6 124Q100 114 196 130Q236 138 264 128L270 128Q240 146 196 140Q90 126-6 136Z', '#fff3d6', 0) + L('M-6 137Q100 126 196 141Q242 147 271 128', INK, 2.6)
    + L('M84 176H112M200 160Q236 158 262 146', '#ffffff', 4)
    + bloom('-2,26,26 26,6,24 58,-4,20 6,60,18 88,-8,12') + L('M-6 96Q4 60 34 30M12 58-4 36', INK, 3)
    // her
    + G('translate(-6 4)', limb('M78 112Q56 130 40 126T18 136', FUR, 6) + limb('M92 116Q66 122 46 108', FUR) + shoe(38, 100, -115)
      + limb('M86 82Q58 78 44 62', '#ffffff', 10) + E(42, 60, 6, 6, FUR, 3) + G('translate(26 58) rotate(-28)', L('M10-10Q18-24 26-8', INK, 5) + R(-17, -12, 36, 25, '#a5482e', 3.200, 4) + P('M-17-12H19V-2Q1 6-17-2Z', '#d0683c', 2.8) + R(-3, -3, 8, 7, '#ffd23f', 2.4))
      + limb('M116 118Q146 118 150 136L140 154', FUR) + shoe(141, 158, -8)
      + P('M84 90 120 104 132 126Q116 122 110 132Q98 122 88 130Q80 118 62 122Q76 108 84 90Z', NAVY, 3.4) + L('M94 100 82 118M104 104 99 122M114 108 116 122', DEEP, 2.8)
      + P('M88 62Q110 56 130 78L122 108Q100 108 82 94Z', '#ffffff', 3.4) + P('M84 58Q72 56 58 44Q58 62 76 76L112 92 128 72Z', NAVY, 3.2) + L('M66 54Q78 68 108 82', '#ffffff', 2)
      + limb('M104 94Q118 118 143 110', '#ffffff', 8.500) + E(147, 108, 6.500, 6.500, FUR, 3)
      + P('M122 86Q108 84 90 96L98 100 92 108Q112 108 126 92Z', '#ff3558', 2.8) + E(124, 88, 5.500, 5, '#ff3558', 2.8) + L('M136 104 139 116', NAVY, 4)
      + G('translate(132 50) rotate(10)', P('M-34-4-46-40-18-27Q0-33 16-28L36-46 35-6Q42 30 2 31T-34-4Z', FUR, 3.6) + P('M-34-18-39-30-25-23ZM29-20 31-34 20-23Z', '#ffa4be', 0)
        + E(-6, -3, 9.500, 12, '#fff', 2.8) + E(22, -4, 8.500, 11.500, '#fff', 2.8) + E(-2, -2, 5, 7.500, '#2456c8', 0) + E(25.500, -3, 4.600, 7.200, '#2456c8', 0) + E(-1, -1, 2.800, 4.600, INK, 0) + E(26, -2, 2.600, 4.400, INK, 0) + E(-3.500, -5.500, 2, 2.200, '#fff', 0) + E(24, -6.500, 1.800, 2, '#fff', 0) + L('M-18-19 2-14M32-19 16-14', INK, 3.600) + E(-19, 11, 6, 3.600, '#ff9ab8', 0) + L('M-30 6-46 2M-29 12-45 13', INK, 2.2) + P('M8 9H15L11.500 12.500Z', '#ff6f91', 2))
      + G('translate(156 81) rotate(28) scale(.92)', toast) + L('M126 72Q135 80 147 74', INK, 3)
      + P('M92 20Q74 14 74 25Q77 34 92 20Z', '#c8f4ff', 2.6))
    + cloud(24, 170, 0.62, '#ffffff', 2.8) + cloud(60, 173, 0.42, '#ffffff', 2.6) + cloud(4, 154, 0.4, '#ffffff', 2.4)
    + petal(20, 108, 30) + petal(196, 22, 70, 1.2) + petal(190, 74, 10, 0.9) + petal(96, 156, 60, 1.1) + petal(306, 92, 40, 1.1)
    + cat(194, 172, 1.05),
} satisfies Scene;
