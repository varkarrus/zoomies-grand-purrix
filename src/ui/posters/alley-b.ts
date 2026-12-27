// Unplugged: the neon fish is off, asleep, and breathing in. Night blue, and only paper lanterns against it.
import { cat, E, G, INK, L, P, R, stars, times, type Scene } from '../posterkit.ts';

const TUBE = '#8fa2e8';
const lantern = (x: number, y: number, s: number, c: string): string => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 27, 25, '#4a3580', 0) + E(0, 0, 19, 18, '#a8506a', 0) + E(0, 0, 13, 11.5, c) + E(-1, 0, 6, 10, '#ffe27a', 0) + L('M-12-3Q0 1 12-3M-12 4Q0 8 12 4', '#b8332f', 1.6) + R(-5, -14, 10, 4, INK, 0) + R(-5, 10, 10, 4, INK, 0) + L('M0 14V20', '#ffc94a', 2.6));
const candle = (x: number, y: number, h: number): string => E(x, y - h - 6, 12, 12, '#7a4078', 0) + R(x - 4, y - h, 8, h, '#fff3dc', 2.4, 1) + P(`M${x} ${y - h - 13}Q${x + 6} ${y - h - 4} ${x} ${y - h - 2}Q${x - 6} ${y - h - 4} ${x} ${y - h - 13}Z`, '#ffd23f', 2);
const zed = (x: number, y: number, s: number): string => L(`M${x} ${y}h${s}l${-s} ${s}h${s}`, '#ffe9b0', 3);

export default {
  strip: 21,
  draw: () => R(-4, -4, 328, 190, '#18256e', 0) + stars(30, 0, 44, '#dfe8ff', 4)
    + P('M-4 70H30V46H74V78H100V186H-4Z', '#101a54', 0) + P('M196 90V52H226V34H262V60H290V46H324V186H196Z', '#101a54', 0) + times(4, (i) => R([12, 54, 280, 306][i], [84, 58, 66, 96][i], 8, 10, '#ffb84a', 0))
    // wet street
    + P('M-4 150H324V186H-4Z', '#26388c') + L('M10 170h50M96 178h34M176 166h40M150 158h16', '#5a72d0', 2.6) + L('M196 176h50M206 170h26', '#ff9a3a', 2.8)
    // the lanterns that everybody has hung up
    + lantern(26, 27, 0.92, '#ff5a3a') + lantern(90, 25, 0.72, '#ff8a3a') + lantern(222, 26, 1.05, '#ff5a3a') + L('M-4 6Q50 18 100 14T200 10T270-6', '#7a8ae0', 2.2)
    // the fish
    + L('M34 118C14 140 20 162 52 162', INK, 7) + L('M34 118C14 140 20 162 52 162', '#5a6cc0', 2.4)
    + P('M56 92 12 48Q26 92 8 138Z', '#3a4fae', 3.4) + L('M44 92 22 64Q30 92 20 122Z', TUBE, 2.8) + P('M104 50Q122 26 150 36L146 52Z', '#3a4fae', 3.2)
    + P('M46 93C62 56 98 42 136 44C172 46 196 58 208 72C200 80 192 88 190 96C194 106 202 114 210 122C194 138 166 146 136 146C96 146 62 130 46 93Z', '#3a4fae', 3.6)
    + P('M46 93C62 130 96 146 136 146C166 148 194 142 212 128C204 122 194 116 186 110C170 126 150 132 126 130C92 130 66 116 46 93Z', '#283a90', 0) + P('M212 60C200 72 180 84 176 97C182 108 198 120 212 128Q196 96 212 60Z', '#ff6a4a', 3.2) + P('M196 112Q190 102 199 92L204 118Z', '#ffb07a', 0)
    + L('M60 93C74 66 104 54 136 55C160 56 178 60 190 66M192 126C178 134 162 136 136 136C104 136 74 122 60 93', TUBE, 2.8) + L('M94 62Q112 94 94 128M112 58Q132 94 112 133', '#6fb0d8', 4.6) + L('M126 96Q138 90 146 98Q138 110 126 104', TUBE, 2.8)
    + L('M150 78Q161 88 173 78', INK, 4) + L('M152 85 149 89M161 88V93M171 85 174 89', INK, 2.6)
    // dressed for it
    + P('M124 44Q134 16 158 14Q184 14 190 34L198 42Q184 30 176 34Q182 44 180 52Q152 38 124 44Z', '#ff6b6b', 3.2) + L('M134 28 146 40M152 16 166 40', '#fff3dc', 5) + L('M122 45Q152 38 181 53', INK, 10) + L('M122 45Q152 38 181 53', '#fff3dc', 5) + E(200, 45, 6, 6, '#fff3dc', 2.8)
    // the plug
    + G('translate(62 162)', P('M-10-7H4Q10-6 10 0T4 7H-10Z', '#ffd23f', 2.8) + L('M11-3H20M11 3H20', INK, 5) + L('M11-3H20M11 3H20', '#dfe6ff', 2)) + R(94, 144, 32, 34, '#dfe6ff', 3, 4) + L('M104 154V158M116 154V158', INK, 3.6) + L('M103 170Q110 163 117 170', INK, 2.8)
    // in it goes
    + L('M304 60Q256 58 224 74M318 82H300M304 124Q262 128 226 116', '#cfe0ff', 2.8) + E(228, 104, 18, 17, '#a8506a', 0) + cat(262, 108, 1.22, '#ff9a2b', 'rotate(6) scale(-1 1)') + L('M227 92V98', '#ffc94a', 2.4) + G('translate(228 105) scale(.7)', E(0, 0, 13, 11.5, '#ff5a3a', 4) + E(0, 0, 6, 9, '#ffe27a', 0)) + zed(243, 54, 6) + zed(254, 41, 8)
    // the bar is open. It has candles
    + P('M252 146H324V186H252Z', '#7a3048') + R(246, 140, 80, 9, '#c8553c') + candle(264, 140, 12) + candle(280, 140, 7) + candle(306, 140, 15),
} satisfies Scene;
