// Time Flies: a long tongue and a cat are after it, and the day after tomorrow has brought a net.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const DINO = '#a6e05a', SHADE = '#6fb545', LILA = '#b9a2ff', PINK = '#ff5c9a';
const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6) + L(d, c, w);
const tower = (x: number, y: number, w: number, c: string, ring: string): string => P(`M${x} 160V${y}Q${x + w / 2} ${y - 18} ${x + w} ${y}V160Z`, c) + times(3, (i) => L(`M${x + 5} ${y + 24 + i * 15}H${x + w - 5}`, '#ffe66b', 3)) + E(x + w / 2, y + 9, w * 0.95, 5, ring);

export default {
  strip: 22,
  draw: () => R(-4, -4, 328, 190, '#ffb52e', 0) + E(176, 92, 62, 62, '#ffce4f', 0) + E(176, 92, 42, 42, '#fff0a0', 0)
    // today: a Sunday in the park
    + P('M96 128Q150 104 236 122V160H96Z', '#4fb85e') + R(190, 111, 24, 17, '#fff3dc', 2.8) + P('M185 112 202 98 219 112Z', '#f0503f', 2.8) + R(199, 118, 7, 10, '#7b4a8c', 2)
    // long, long ago
    + P('M-6-6H132L98 160H-6Z', '#1f9a78', 0) + E(26, 40, 58, 46, '#54c07c', 0) + E(36, 18, 13, 9, '#ff9a4a', 0) + E(25, 9, 15, 10, '#ffc46b', 0) + P('M-6 96 18 32H42L74 104Z', '#8a4a68') + P('M18 32H42L47 44 39 54 33 44 25 56 20 45 12 48Z', '#ff6a2e', 2.4) + P('M-6 138Q50 126 104 136L98 162H-6Z', '#17705c')
    // the day after tomorrow
    + P('M240-6H326V162H206Z', '#4a35c8', 0) + P('M262-6H326V162H234Z', '#5c48e0', 0) + tower(300, 100, 22, '#4fd8e8', PINK) + P('M211 136H326V162H206Z', '#33219a')
    + L('M132-6 98 162M240-6 206 162', '#ffffff', 6)
    + P('M-6 156H326V186H-6Z', '#2f2560') + P('M-6 156H100L94 186H-6Z', '#a56a3c', 0) + P('M100 156H207L201 186H94Z', '#7f8bb0', 0) + L('M112 171H130M146 171H164M180 171H196', '#ffffff', 3.4) + L('M206 172H326', '#4ff0e0', 3.4) + L('M-6 156H326', INK, 3)
    // hungry since the Jurassic
    + P('M-6 186V108Q20 102 30 78Q38 50 68 46Q100 42 122 56Q134 66 124 76Q104 76 84 80Q96 96 112 97Q120 104 108 110Q84 114 66 100Q62 126 76 186Z', DINO, 3.6) + P('M-6 186V146Q30 140 50 108Q50 140 58 184Z', SHADE, 0) + `<g fill="${SHADE}">${E(42, 78, 5, 7, SHADE, 0)}${E(30, 98, 6, 8, SHADE, 0)}${E(54, 88, 4, 5, SHADE, 0)}</g>`
    + P('M124 76Q104 76 84 80Q96 96 112 97Q122 88 124 76Z', '#4a1f4a', 2.8) + E(118, 58, 1.8, 1.8, INK, 0) + limb('M100 89Q130 104 150 82T172 72', 6, PINK) + E(176, 70, 8, 6.5, PINK)
    + E(66, 42, 12.5, 14, '#fffbe8', 3) + E(90, 42, 12.5, 14, '#fffbe8', 3) + E(71, 42, 5, 6, INK, 0) + E(95, 42, 5, 6, INK, 0) + E(73, 40, 1.8, 2.2, '#fff', 0) + E(97, 40, 1.8, 2.2, '#fff', 0) + L('M54 24 74 28M84 28 104 23', INK, 3.4)
    // time, flying
    + G('translate(216 56) rotate(-9)', L('M-12 24-22 33M0 27-8 38M12 24 8 36', INK, 4) + P('M-2-20Q-46-62-58-38Q-58-14-8-12Z', '#e2f7ff', 3) + P('M4-20Q-14-70 14-68Q34-60 14-14Z', '#ffffff', 3) + L('M-14-20-44-36M8-24 12-54', '#9fd0ee', 2.4) + E(0, 0, 28, 28, '#ff4565', 3.6) + E(0, 0, 20.500, 20.500, '#fffbe8', 2.6)
      + L('M0-17V-13M0 17V13M-17 0H-13M17 0H13', INK, 2.8) + L('M0 0-9-8M0 0 3-12', INK, 3.6) + E(0, 0, 2.6, 2.6, INK, 0) + L('M40-12Q46-22 54-20M34-13Q36-26 44-28', INK, 3) + E(36, 2, 15, 14, '#6a3fa8', 3.2) + E(31, -3, 9.500, 10.500, '#fff', 2.8) + E(46, -3, 8, 9.500, '#fff', 2.8) + E(27.500, -1, 4, 5, INK, 0) + E(42.500, -1, 3.6, 4.6, INK, 0) + L('M30 11Q36 6 42 11', '#ffd0e4', 2.6))
    // tomorrow has been waiting for it, on a vacuum cleaner
    + limb('M291 128 304 66', 3.4, '#ffe66b') + G('translate(306 44) rotate(24)', P('M-13-15Q18-26 22 2T-10 17Z', '#ffffff66', 2.8) + L('M-6-16Q6 0-4 17M-12-4 21-4M-11 7 18 9M8-19Q14 0 5 17', '#ffffff', 1.8) + E(-12, 1, 6, 18, 'none', 7) + E(-12, 1, 6, 18, 'none', 3).replace(INK, '#ffe66b'))
    + G('translate(262 146)', limb('M-13-16Q-18-30-28-28', 4, LILA) + P('M-15-8Q-18-32 0-34T15-8Z', '#ffffff', 3) + P('M-7-8Q-6-22 0-22T7-8Z', PINK, 0) + P('M-23-46-25-70-10-60H10L25-70 23-46Q26-26 0-26T-23-46Z', LILA, 3.4) + P('M-20-55-20-62-14-58ZM20-55 20-62 14-58Z', PINK, 0) + P('M-25-53H25L22-41H4L0-44-4-41H-22Z', '#4ff0e0', 3) + L('M-17-49H-8M8-49H13', '#ffffff', 3) + P('M-9-37Q0-33 9-37 8-29 0-29T-9-37Z', '#4a1f4a', 2.2)
      + P('M-36-10H36V7Q0 20-36 7Z', '#8fa2d8') + E(0, -10, 36, 8, '#eef3ff') + E(-18, 4, 4.6, 5, '#4ff0e0', 2.2) + E(4, 6, 4.6, 5, '#4ff0e0', 2.2) + limb('M15-22Q26-20 31-29', 5, LILA) + E(32, -31, 5.500, 5.500, LILA, 2.8))
    + G('translate(150 154) rotate(-15)', cat(0, 0, 1.45)),
} satisfies Scene;
