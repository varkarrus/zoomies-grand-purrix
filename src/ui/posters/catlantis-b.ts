// Catlantis Rising: he has worn the temple on his head since he sat down there. Now he stands up.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const FUR = '#bfe6ea', DEEP = '#2f7f9c', STONE = '#fffaf0', STONE2 = '#e3cfae';
/** Water that still runs off everything. */
const drip = (x: number, y: number, h: number, w = 6): string => P(`M${x} ${y}h${w}v${h}q${-w / 2} ${w * 1.5} ${-w} 0Z`, '#8ff0ea', 0);
const wave = (y: number, c: string, step: number, off: number, w = 3): string => P(`M${off - step} ${y}${times(Math.ceil(340 / step) + 2, () => `q${step / 4}-7 ${step / 2} 0t${step / 2} 0`)}V190H-20Z`, c, w);

const temple = R(-74, -9, 148, 12, STONE2) + times(5, (i) => R(-64 + i * 28.500, -50, 14, 41, STONE) + R(-56 + i * 28.500, -48.500, 4.500, 38, STONE2, 0)) + R(-72, -60, 144, 11, STONE) + P('M-78-60 0-92 78-60Z', STONE, 3.2) + P('M-52-64 0-85 52-64Z', '#ffb84a', 2.6) + P('M-16-71Q-6-80 8-72L18-78V-65L8-70Q-6-63-16-71Z', STONE, 2.2)
  + L('M-72-48Q-60-38-50-48T-26-48M34-48Q44-36 54-48T74-46', '#2fae6a', 5) + L('M-72-48Q-60-38-50-48T-26-48M34-48Q44-36 54-48T74-46', '#2fae6a', 4);

export default {
  strip: 48,
  draw: () => R(-4, -4, 328, 190, '#ffe98a', 0) + P('M-4 30Q80 20 160 34T324 28V130H-4Z', '#ffd98f', 0) + P('M-4 74Q90 62 180 78T324 72V140H-4Z', '#ffbfa0', 0) + E(38, 98, 26, 26, '#fff8d8', 0) + L('M22 34q7-7 12 0q6-7 12 0M52 48q5-5 9 0q5-5 9 0', INK, 2.8)
    + wave(116, '#23a7a4', 60, -10, 0) + times(5, (i) => L(`M${10 + i * 6} ${122 + i * 5}h${44 - i * 7}`, '#fff3b0', 2.6))
    // his fork, and somebody who was fishing with a line
    + L('M262 190V66', INK, 12) + L('M262 190V66', '#ffc83d', 6) + P('M242 58V84Q242 92 262 92T282 84V58H275V82H266V54H258V82H249V58Z', '#ffc83d') + drip(246, 91, 14) + drip(272, 91, 24, 5)
    // Purrseidon
    + G('translate(158 0)', P('M-62 92-76 46-32 66H32L76 46 62 92Q74 142 66 190H-66Q-74 142-62 92Z', FUR, 3.6) + P('M-62 78-67 58-46 68ZM62 78 67 58 46 68Z', '#ff9fb4', 0) + P('M-64 100Q-48 84-34 92T-8 120L-14 190H-66Q-70 140-64 100ZM64 100Q48 84 34 92T8 120L14 190H66Q70 140 64 100Z', DEEP, 0)
      + P('M-46 122Q-26 114 0 123Q26 114 46 122Q58 130 50 140Q60 148 50 156V192H-50V156Q-60 148-50 140Q-58 130-46 122Z', '#fffdf4', 3.2) + L('M-22 138Q-30 160-20 184M-6 146Q-10 164-2 184M22 138Q30 160 20 184', '#b9dfe2', 3)
      + E(-29, 100, 15, 14, '#ffd23f') + E(29, 100, 15, 14, '#ffd23f') + E(-29, 103, 4, 9, INK, 0) + E(29, 103, 4, 9, INK, 0) + P('M-47 99Q-46 82-29 83T-11 99Q-28 93-47 99ZM47 99Q46 82 29 83T11 99Q28 93 47 99Z', FUR, 2.8) + E(-32, 98, 2.4, 2.4, '#fff', 0) + E(26, 98, 2.4, 2.4, '#fff', 0) + L('M-52 84-14 88M52 84 14 88', '#fffdf4', 7)
      + P('M-9 114H9L0 123Z', '#ff8f9c') + L('M-14 134Q-7 138 0 131Q7 138 14 134', INK, 3.2))
    + G('translate(158 66) rotate(-4) scale(.86 .7)', temple) + drip(96, 64, 26, 7) + drip(110, 62, 12, 5) + drip(204, 60, 16, 5) + drip(214, 58, 34, 7) + E(100, 104, 2.6, 3.6, '#8ff0ea', 0) + E(217, 106, 3, 4.2, '#8ff0ea', 0)
    + wave(150, '#1689a0', 74, -30) + wave(167, '#0e6c8c', 88, -60) + L('M96 156q8-5 16 0M186 158q9-5 18 0M120 162h26', '#d8fffa', 3)
    // the pier, and one who does not look round
    + P('M-6 144H74L70 154H-6Z', '#e8a765') + L('M14 154V186M52 154V186', INK, 9) + L('M14 154V186M52 154V186', '#b9743c', 4) + L('M12 145V153M32 145V153M52 145V153', INK, 2.2) + cat(38, 140, 0.95, '#ff9a2b', 'scale(-1 1)'),
} satisfies Scene;
