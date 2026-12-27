// Cloud Nine Lives: the castle has two towers, a gate, and just now it has seen something small and red that buzzes.
import { cat, cloud, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const FUR = '#ffffff', SHADE = '#b4dcf8', RED = '#ff3d55', DARK = '#c21f45';
/** An ear, or a tower. */
const tower = (x: number, y: number, tilt: number): string => G(`translate(${x} ${y}) rotate(${tilt})`, R(-17, -34, 34, 60, FUR, 3.4) + P('M4-32H15.500V20H4Z', SHADE, 0) + P('M-24-30 0-61 24-30Z', '#ff7eb0', 3.4) + P('M8-32 2-55 20-32Z', '#e0508e', 0) + R(-5, -22, 10, 15, '#3a6fc0', 2.8, 5));
const eye = (x: number, y: number): string => E(x, y, 19, 20, '#ffd83a', 3.6) + E(x - 5, y + 1, 12, 14.500, INK, 0) + E(x - 9, y - 6, 4.400, 5, '#fff', 0) + E(x - 1, y + 8, 2.200, 2.400, '#fff', 0);
const leaf = (x: number, y: number, turn: number, s: number): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, P('M0 0Q14-20 46-8Q34 16 0 0Z', '#4fd05a', 3 / s) + L('M4-1Q20-5 36-6', '#1f8a50', 2.4));

export default {
  strip: 40,
  draw: () => R(-4, -4, 328, 190, '#1e8fe8', 0) + R(-4, 50, 328, 140, '#38a8f4', 0) + R(-4, 98, 328, 90, '#6fc8ff', 0) + R(-4, 136, 328, 50, '#a8e2ff', 0) + E(36, 26, 34, 34, '#ffe27a', 0) + E(36, 26, 24, 24, '#fff7c8', 0) + cloud(108, 22, 0.8, '#ffffff', 0) + cloud(20, 92, 0.6, '#d8f2ff', 0)
    // the castle
    + G('translate(0 7)', tower(172, 43, -9) + tower(286, 42, 9) + P('M182 58V22H194V30H206V22H218V30H230V22H242V30H254V22H266V30H282V60Z', FUR, 3.4)
    + P('M136 186Q118 168 130 150L112 146 126 132 110 122 130 114Q134 64 186 52Q230 42 276 52Q326 62 332 110V190Z', FUR, 3.6) + P('M332 98Q326 160 262 166Q190 170 146 156L140 186H332Z', SHADE, 0) + L('M214 48V66M230 46V72M246 48V66', SHADE, 6)
    + eye(182, 94) + eye(246, 94) + L('M164 68Q176 62 188 67M240 67Q252 62 264 68', INK, 4) + E(160, 120, 11, 6, '#ffb8d0', 0) + E(270, 120, 11, 6, '#ffb8d0', 0)
    + P('M204 112H224L214 121Z', '#ff7eb0', 3) + P('M200 126Q214 132 228 126Q226 146 214 146T200 126Z', '#a8305c', 3) + E(214, 141, 7, 4, '#ff8fb4', 0) + L('M194 125Q204 130 214 122Q224 130 234 125', INK, 3.4) + L('M284 118 308 112M284 126 308 128', INK, 2.8))
    // one paw: only to see what it does
    + P('M124 200C126 180 126 168 118 156C106 150 98 138 102 120Q108 100 130 100Q152 102 157 122Q180 152 184 200Z', FUR, 3.600) + P('M154 128Q176 156 180 196H164Q166 160 148 142Z', SHADE, 0) + E(130, 132, 11, 9, '#ff8abb', 2.6) + E(112, 122, 4.600, 5.800, '#ff8abb', 2.4) + E(123, 112, 4.600, 5.800, '#ff8abb', 2.4) + E(137, 112, 4.600, 5.800, '#ff8abb', 2.4) + E(148, 122, 4.600, 5.800, '#ff8abb', 2.4)
    // the beans did well
    + L('M20 190Q-6 160 22 138T12 92 24 56 10-6', INK, 15) + L('M20 190Q-6 160 22 138T12 92 24 56 10-6', '#2fae54', 9) + leaf(20, 72, -14, 0.8) + leaf(14, 152, -4, 1.7) + leaf(6, 46, 190, 0.8)
    // the post
    + L('M-4 98H12M-4 84H4', '#ffffff', 4)
    + G('translate(80 78) rotate(-9)', P('M-30-7-52-26-58-24-52 4-30 8Z', DARK, 3.200) + R(-16, 12, 46, 8, DARK, 3, 4) + L('M-6 14V-22M22 14V-22', INK, 3.4)
      + G('translate(4 -14)', P('M-10-2Q-30-10-46-2L-40 4-48 10Q-26 8-8 6Z', '#fff6e4', 2.8) + P('M-13 4-17-22-6-15H8L18-23 15 4Z', '#8f9ac8', 3) + E(0, -5, 6.500, 7, '#fff', 2.600) + E(12, -5, 5.500, 6.500, '#fff', 2.600) + E(2, -6, 2.600, 3.400, INK, 0) + E(14, -6, 2.400, 3.200, INK, 0) + L('M-14-7H-7', INK, 3))
      + P('M-36-6Q-10-9 30-10Q46-8 46 2T30 14Q-10 16-36 6Z', RED, 3.400) + P('M-34 4Q0 8 45 4Q44 14 30 13Q-10 15-34 5Z', DARK, 0) + E(-18, 0, 6.500, 6.500, '#fff6e4', 2.6) + P('M-18-3.500l3.500 3.500-3.500 3.500-3.500-3.500Z', RED, 0)
      + R(-20, -46, 54, 8, RED, 3.200, 4) + L('M-6-38V-34M22-38V-10', INK, 3.4) + E(51, 1, 5, 20, '#ffffffaa', 2.4) + E(48, 1, 5, 5, '#ffd23f', 2.8) + L('M10 20 4 28', INK, 4) + E(4, 29, 5.500, 5.500, '#4a3b66', 2.6))
    + cat(50, 146, 0.95, '#ff9a2b', 'rotate(-8)')
    + cloud(196, 184, 1.4, '#ffffff') + cloud(74, 186, 1.2, '#e4f6ff') + cloud(292, 182, 1.5, '#cfeafc'),
} satisfies Scene;
