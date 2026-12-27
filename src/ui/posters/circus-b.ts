// The Show Must Go Wrong: a chalk outline with a tail, the front half on the case, and the back half leaving.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const WHITE = '#fff6e4', BOX = '#7b5cff', DARK = '#5a3fd0', GOLD = '#ffd23f';
/** A limb: a line of ink with a line of fur in it. */
const limb = (d: string, w = 7, c = WHITE): string => L(d, INK, w + 6.5) + L(d, c, w);
const star = (x: number, y: number, s: number): string => G(`translate(${x} ${y}) scale(${s})`, P('M0-10 3-3 10-3 4.500 2 6.500 9.500 0 5-6.500 9.500-4.500 2-10-3-3-3Z', GOLD, 2.8 / s));
const print = (x: number, y: number): string => G(`translate(${x} ${y}) rotate(-80) scale(1.150 .9)`, `<g fill="#8a2f28">${E(0, 2, 4.6, 4, '#8a2f28', 0)}${E(-5, -4, 2, 2.6, '#8a2f28', 0)}${E(0, -6, 2, 2.6, '#8a2f28', 0)}${E(5, -4, 2, 2.6, '#8a2f28', 0)}</g>`);
/** Somebody lay here, curled up and very comfortable. */
const chalk = (line: string, w: number): string => { const p = (d: string): string => `<path d="${d}" fill="#ffd05a" stroke="${line}" stroke-width="${w}"/>`; return p('M-28 14C-36-18 0-34 34-26C66-18 66 22 34 26C10 30-14 28-28 14Z') + L('M20 24C6 14 14-4 30-4', line, w) + p('M-60-14-55-32-43-23Q-34-26-26-23L-13-32-9-14Q-6 10-34 11T-60-14Z') + L('M56 12C70 30 40 38 10 36-10 35-22 34-26 26', line, w) + L('M-49-8q5 5 10 0M-30-8q5 5 10 0M-37 0h3', line, w * 0.8); };

export default {
  strip: 24,
  draw: () => R(-4, -4, 328, 190, '#5c0f3a', 0) + P(times(7, (i) => `M126-60L${-170 + i * 92} 80H${-124 + i * 92}Z`), '#7d1846', 0)
    // rows of seats, and the coats asleep on them
    + P('M-6 50Q160 22 326 50V90H-6Z', '#350a30') + times(11, (i) => E(2 + i * 31, 47 - 12 * Math.sin((i + 0.5) / 11 * Math.PI), 11, 10, i % 3 ? '#551550' : '#6d2264', 2.8))
    + P('M-6 72Q160 40 326 72V90Q160 58-6 90Z', '#e23450') + P(times(8, (i) => { const y = (x: number): number => 72 - 16 * (1 - ((x - 160) / 166) ** 2), a = 6 + i * 42, b = a + 20; return `M${a} ${y(a).toFixed(1)}L${b} ${y(b).toFixed(1)}V${(y(b) + 17).toFixed(1)}L${a} ${(y(a) + 17).toFixed(1)}Z`; }), WHITE, 0) + L('M-6 72Q160 40 326 72M-6 90Q160 58 326 90', INK, 3)
    + P('M-6 90Q160 58 326 90V186H-6Z', '#b04a2e', 0) + E(140, 128, 116, 46, '#ffb52e', 0) + E(140, 128, 100, 38, '#ffd05a', 0) + P('M108-6H146L256 126Q210 84 140 84T24 126Z', '#ffd98a', 0).replace('/>', ' opacity=".3"/>') + P('M100-8H154L146 8H108Z', '#4a3b66')
    + G('translate(146 126) scale(.98 .9)', chalk('#d9772a', 10) + chalk('#ffffff', 5.600)) + L('M128 88h9l-9 9h9M146 74h7l-7 7h7', '#ffffff', 3.4) + print(72, 142) + print(90, 152) + print(56, 154) + cat(126, 62, 0.74, '#ff9a2b', 'scale(-1 1)')
    // the back half does not wait to be asked
    + limb('M58 96Q88 98 84 72Q82 58 94 54', 7) + limb('M32 104 12 118 0 112', 7.5) + limb('M52 104 62 126 78 126', 7.5) + R(16, 58, 50, 48, BOX, 3.2) + P('M54 59.500H64.500V104.500H54Z', DARK, 0) + star(37, 83, 1.2) + E(41, 58, 25, 7, '#ff9fb4') + E(41, 58, 12, 3.2, WHITE, 2.2) + L('M94 72H106M90 86H100', '#fff', 3.4)
    // the front half has a theory
    + limb('M290 128Q318 132 312 152', 9) + R(222, 118, 78, 70, BOX, 3.4) + P('M282 119.500H298.500V186H282Z', DARK, 0) + star(252, 154, 1.9)
    + P('M222 58 214 92Q216 122 256 122T298 92L290 58Z', WHITE, 3.4) + P('M284 60 290 58 298 92Q296 122 256 122 286 116 284 60Z', '#e9d3cf', 0) + P('M222 58 214 92Q216 122 256 122T298 92L290 58Z', 'none', 3.4) + E(276, 82, 7.5, 9, INK, 0) + E(273.500, 78.500, 2.5, 2.8, '#fff', 0) + P('M250 95H262L256 101Z', '#ff7eb6', 2.6) + L('M244 107Q250 112 256 105Q262 112 270 107', INK, 3) + L('M284 96 308 91M284 102 307 106', INK, 2.6)
    + P('M212 62Q212 24 256 22Q300 24 300 62Q256 48 212 62Z', '#d0924e', 3.4) + L('M240 26Q230 42 233 55M272 26Q282 42 279 55M218 45Q256 30 294 45', '#94602f', 3) + P('M218 60Q186 62 188 76Q206 74 228 64ZM294 60Q318 62 316 74Q302 72 286 63Z', '#b0743c', 3.2) + E(256, 21, 5.500, 4, '#ff4565', 2.8)
    + L('M206 112 192 142', INK, 13) + L('M206 112 192 142', '#8a5630', 6) + limb('M228 140Q210 146 196 134', 9) + E(219, 86, 26, 26, '#cdf0ff', 3) + E(220, 87, 17, 19, '#fff', 3) + E(218, 89, 10.5, 13.500, INK, 0) + E(213, 82, 4, 4.8, '#fff', 0) + L('M219 60A26 26 0 1 0 219.100 60', INK, 9.5) + L('M219 60A26 26 0 1 0 219.100 60', GOLD, 4),
} satisfies Scene;
