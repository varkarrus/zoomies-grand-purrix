// Cirque du Sommeil: the moustache is the hoop. The audience is asleep, which here is the highest praise.
import { cat, E, G, INK, L, P, R, rnd, times, type Scene } from '../posterkit.ts';

const WHITE = '#fff6e4', GOLD = '#ffd23f', COAT = '#e02c48', BLACK = '#40304f', BOX = '#7b5cff';
const star = (x: number, y: number, s: number, c = GOLD, w = 2.4): string => G(`translate(${x} ${y}) scale(${s})`, P('M0-10 3-3 10-3 4.500 2 6.500 9.500 0 5-6.500 9.500-4.500 2-10-3-3-3Z', c, w / s));
/** The best moustache in the business: one line of ink with one line of whisker in it. */
const tache = (d: string): string => L(d, INK, 15) + L(d, WHITE, 8.500);
const sleeper = (x: number, y: number, c: string): string => P(`M${x - 12} ${y + 16}V${y - 2}L${x - 10} ${y - 14}L${x - 3} ${y - 8}H${x + 3}L${x + 10} ${y - 14}L${x + 12} ${y - 2}V${y + 16}Z`, c, 2.6) + L(`M${x - 8} ${y}q3 3 6 0M${x + 2} ${y}q3 3 6 0`, INK, 2);
const zed = (x: number, y: number, s: number): string => L(`M${x} ${y}h${s}l${-s} ${s}h${s}`, INK, 6) + L(`M${x} ${y}h${s}l${-s} ${s}h${s}`, '#ffffff', 2.8);

export default {
  strip: 36,
  draw: () => R(-4, -4, 328, 190, '#ff4a58', 0) + P(times(8, (i) => `M170-90L${-190 + i * 90} 130H${-146 + i * 90}Z`), '#d92a4a', 0)
    // light bulbs, a hundred and one
    + L('M-6 6Q70 34 160 8T326 12', INK, 3) + times(9, (i) => E(6 + i * 39, 15 + Math.sin(i * 2.1) * 5, 5, 6, '#fff3a8', 2.4))
    // the audience
    + R(-4, 108, 328, 40, '#3c1f66', 0) + times(8, (i) => sleeper(150 + i * 25, 116, ['#7d55c0', '#5f8fd8', '#a85cc0'][i % 3])) + times(8, (i) => sleeper(138 + i * 25, 130, ['#5f8fd8', '#a85cc0', '#7d55c0'][i % 3])) + zed(286, 88, 9) + zed(301, 72, 12)
    + P('M-6 142Q160 128 326 142V160Q160 146-6 160Z', WHITE) + times(9, (i) => P(`M${-4 + i * 38} ${141 - 5 * Math.sin((i + 0.3) / 9 * Math.PI)}h19v18h-19Z`, '#3d7fe0', 0)) + L('M-6 142Q160 128 326 142M-6 160Q160 146 326 160', INK, 3) + P('M-6 160Q160 146 326 160V190H-6Z', '#ffb63d', 0) + E(170, 184, 130, 20, '#ffd873', 0)
    + times(16, (i) => G(`translate(${(150 + rnd(i, 2) * 166).toFixed(0)} ${(22 + rnd(i, 3) * 70).toFixed(0)}) rotate(${i * 47})`, R(-3, -1.6, 6, 3.2, ['#5fe0d0', GOLD, '#ffffff', '#8f7bff'][i % 4], 0)))
    // the light in the hoop
    + E(226, 73, 42, 42, '#fff3b0', 0) + P(times(8, (i) => { const a = i * Math.PI / 4, q = (r: number, b: number): string => `${(226 + Math.cos(b) * r).toFixed(1)} ${(73 + Math.sin(b) * r).toFixed(1)}`; return `M226 73L${q(42, a)}L${q(42, a + 0.39)}Z`; }), '#ffd84a', 0)
    // the cannon
    + G('translate(196 160) rotate(-56)', P('M-26-15Q-38 0-26 15L30 19V-19Z', BOX, 3.4) + P('M-26 4Q-32 8-26 15L30 19V6Z', '#5a3fd0', 0) + R(26, -22, 11, 44, GOLD, 3.2, 3) + star(4, -1, 1, GOLD)) + E(186, 172, 15, 15, GOLD, 3.4) + L('M186 158V186M172 172H200', INK, 3) + E(186, 172, 4, 4, COAT, 2.6)
    + [1.500, -1.500].map((k) => [[204, 122, 8], [252, 120, 8], [216, 128, 11], [240, 128, 11], [228, 131, 12]].map(([x, y, r]) => E(x, y, r + k, r + k, k > 0 ? INK : '#ffe2bd', 0)).join('')).join('')
    // the Ringmaster
    + L('M56 146Q14 192 14 118', INK, 25) + L('M56 146Q14 192 14 118', COAT, 18.500) + P('M22 190Q18 134 58 124H122Q160 132 158 190Z', COAT, 3.6) + P('M66 124 90 172 116 124Z', '#ffffff', 3) + P('M58 120 40 140 80 176 88 160ZM126 120 142 140 102 176 92 160Z', GOLD, 3.2) + P('M90 134 70 124V146ZM90 134 110 124V146Z', INK, 2.6) + E(90, 135, 5, 5, COAT, 2.6)
    + P('M52 88 46 44 72 58H108L136 42 130 88Q130 128 91 128T52 88Z', BLACK, 3.6) + P('M91 74Q98 84 108 94Q124 100 118 114Q108 126 91 126T64 114Q58 100 74 94Q84 84 91 74Z', '#ffffff', 0)
    + E(74, 82, 10.500, 12, GOLD, 3) + E(107, 82, 10.500, 12, GOLD, 3) + E(78, 81, 5, 8, INK, 0) + E(111, 81, 5, 8, INK, 0) + E(80, 77.500, 2, 2.4, '#fff', 0) + E(113, 77.500, 2, 2.4, '#fff', 0) + L('M62 70 82 71M98 64Q108 58 118 66', INK, 4.4) + L('M62 69 82 70M98 63Q108 57 118 65', '#ffffff', 1.8)
    + P('M76 110Q91 116 106 110Q106 124 91 124T76 110Z', '#a8244a', 2.8)
    + G('rotate(-6 90 50)', P('M62 52 56-2Q90-10 126-2L120 52Z', BLACK, 3.6) + P('M108-5 126-2 120 52H108Z', '#2c203a', 0) + P('M60.500 38H121.500L120 53H62Z', COAT, 3) + P('M42 52Q90 38 140 52Q142 62 130 62Q90 52 52 62Q40 62 42 52Z', BLACK, 3.6))
    // what he is famous for
    + tache('M88 103Q58 122 32 108Q12 94 24 80Q36 74 38 88') + tache(`M94 103Q128 126 164 108Q178 100 184 73A42 42 0 1 1 189.600 94`) + P('M83 96H99L91 105Z', '#ff6f91', 2.8)
    // a white glove for the left end of it
    + P('M2 116 27 122 25 130 0 124Z', GOLD, 2.8) + P('M6 116Q0 100 12 94L22 90Q30 92 25 99L30 102Q32 110 26 118Z', '#ffffff', 3)
    // the act
    + G('rotate(-24 226 82)', cat(228, 90, 1.5)) + L('M176 95.300Q181 86.500 184 73A42 42 0 0 1 187.900 55.200', INK, 15, 'stroke-linecap="butt"') + L('M175 97Q181 86.500 184 73A42 42 0 0 1 189 53', WHITE, 8.500, 'stroke-linecap="butt"'),
} satisfies Scene;
