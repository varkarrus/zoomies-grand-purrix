// Silent Pill: something very large is coming down the corridor. It cannot see you. It has an itch.
import { cat, E, floor, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const FUR = '#6b4a68', LOW = '#4f3452', RED = '#ff3a4e', GOWN = '#d4f0ec', X = 98, Y = 78;
const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6) + L(d, c, w);
const paw = (x: number, y: number, s: number): string => G(`translate(${x} ${y}) scale(${s})`, `<path d="M-6 4Q0-6 6 4Q0 9-6 4ZM-9-3a2.400 3 0 1 0 .1 0ZM-3-8a2.400 3 0 1 0 .1 0ZM3-8a2.400 3 0 1 0 .1 0ZM9-3a2.400 3 0 1 0 .1 0Z" fill="#4fa3b8"/>`);
const twin = (x: number): string => G(`translate(${x} 101)`, P('M-6 0-4-14H4L6 0Z', '#8fd0ff', 2) + P('M-7-13-7-26-3-22H3L7-26 7-13Z', '#fff6e4', 2) + E(-2.600, -17.500, 1, 1.400, INK, 0) + E(2.600, -17.500, 1, 1.400, INK, 0));

export default {
  strip: 31,
  draw: () => floor(232, 70, 100, 182, '#c8f29a', '#2fa07c', 58)
    + P('M-6-6H326L258 46H206Z', '#0f5058', 0) + P('M-6-6 206 46V102L-6 200Z', '#35c49a', 0) + P('M-6 110 206 80V102L-6 200Z', '#14807a', 0) + P('M326-6 258 46V102L326 178Z', '#24a184', 0) + P('M326 102 258 80V102L326 178Z', '#0f6a68', 0) + L('M-6-6 206 46M326-6 258 46M258 102 326 178M206 102 130 138M-6 110 206 80M258 80 326 102', INK, 3)
    // the end of the corridor, where two kittens would like you to have a nap with them
    + R(206, 46, 52, 56, '#7a1030') + R(212, 54, 40, 48, RED, 2.6) + E(232, 80, 17, 21, '#ff8a5a', 0) + twin(224) + twin(241) + P('M206 102H258L287 134Q226 156 142 132Z', '#ff6a3c', 0).replace('/>', ' opacity=".78"/>')
    // the lamps: one works, one is thinking about it
    + P('M176 6H262L254 16H190Z', '#fffbe0') + P('M203 28H252L249 35H209Z', '#1f7a78', 2.6) + L('M248 14 251 22M270 6 272 32', INK, 2.4) + G('translate(262 30) rotate(24)', R(-16, -4, 32, 8, '#fff3a0', 2.8)) + L('M240 30 233 33M282 22 288 16M286 34 294 36', '#fff3a0', 3)
    // visiting hours
    + P('M298 74 326 70V178L298 147Z', '#0c3f4a')
    + G('translate(8 11)', L('M285 170Q276 130 284 88', '#ffffff', 2.6) + E(284, 62, 20, 24, RED) + P('M279 87H289L284 82Z', RED, 2.6) + E(277, 53, 4, 7, '#ffb0b4', 0))
    // the longest thermometer in the building
    + G('translate(26 176) rotate(-16)', R(-7, -74, 14, 70, '#ffffff', 3, 7) + R(-2.500, -50, 5, 50, RED, 0) + E(0, 0, 11, 11, RED) + L('M7-62H2M7-52H2M7-42H2', INK, 2))
    // Cone Head
    + P('M30 190Q34 138 66 128H132Q164 138 170 190Z', GOWN, 3.6) + P('M132 128Q164 138 170 190H142Q152 150 132 128Z', '#8fc8cc', 0) + paw(66, 162, 1) + paw(96, 174, 1) + paw(128, 160, 1) + paw(100, 148, 0.8)
    + E(X, Y, 76, 70, '#8fd0ff', 3.6) + E(X, Y, 69, 63, '#d6f4ff', 2.4) + P(times(6, (i) => { const p = (t: number, r: number): string => `${(X + Math.cos(t) * r * 1.09).toFixed(0)} ${(Y + Math.sin(t) * r).toFixed(0)}`, t = i * 1.047 + 0.3; return `M${X} ${Y}L${p(t, 61)}A67 61 0 0 1 ${p(t + 0.52, 61)}Z`; }), '#a4dcf4', 0) + L('M42 56Q52 32 76 24', '#ffffff', 5)
    + G(`translate(${X} ${Y + 4})`, P('M-30-14-42-48-10-32ZM30-14 42-48 10-32Z', FUR, 3.4) + P('M-29-22-35-40-18-31ZM29-22 35-40 18-31Z', '#d98aa8', 0) + P('M-39-2Q-38-35 0-35T39-2L46 6 36 10 40 19 26 20Q16 33 0 33T-26 20L-40 19-36 10-46 6Z', FUR, 3.6) + P('M-5-33H5L3-21H-3ZM-15-31-9-33-7-25ZM15-31 9-33 7-25Z', LOW, 0)
      + E(-17, -7, 14, 14.500, '#fff8c8') + E(17, -7, 14, 14.500, '#fff8c8') + E(-12, -4, 3.600, 4, INK, 0) + E(12, -10, 3.600, 4, INK, 0) + L('M-33-25-20-24M33-28 20-23', INK, 3.6) + P('M-5 7H5L0 12Z', '#ff8fb4', 2.2) + P('M-20 14Q0 20 20 14Q17 29 0 29T-20 14Z', '#4a1430', 2.8) + P('M-14 16.500-10.500 23-6 17.500ZM14 16.500 10.500 23 6 17.500Z', '#fff', 1.400) + L('M-32 8-52 5M-31 12-50 16M32 8 52 5M31 12 50 16', INK, 2))
    + P('M66 137Q98 150 130 137L132 144Q98 160 64 144Z', '#ff8fb0', 2.8)
    + limb('M148 158Q172 152 182 130', 17, GOWN) + G('translate(-7 -9)', P('M171 133Q164 120 174 113Q170 101 180 101Q187 101 188 108Q192 97 201 102Q207 107 201 114Q212 111 213 120Q213 128 203 129Q203 142 190 145Q176 145 171 133Z', FUR, 3.4) + P('M177 101 175 91 184 100ZM197 101 204 92 205 104ZM212 116 222 116 212 124Z', '#fffbe8', 2.2) + P('M180 131Q181 119 192 119Q200 127 193 135Q184 139 180 131Z', '#d98aa8', 0) + E(181, 109, 3, 3.4, '#d98aa8', 0) + E(196, 108, 3, 3.4, '#d98aa8', 0) + E(206, 120, 3.4, 3, '#d98aa8', 0))
    + cat(236, 170, 1.15),
} satisfies Scene;
