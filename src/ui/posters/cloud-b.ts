// Silver Lining: the castle has gone back to sleep, and her snoring is the way up.
import { cat, cloud, E, G, INK, L, P, R, stars, type Scene } from '../posterkit.ts';

const FUR = '#eef5ff', SHADE = '#9fc0e6';
/** An ear, or a tower. */
const tower = (x: number, y: number, tilt: number, lit: string): string => G(`translate(${x} ${y}) rotate(${tilt})`, R(-15, -46, 30, 60, FUR, 3.2) + P('M-13.500-44H-3V12H-13.500Z', SHADE, 0) + P('M-20-44 0-76 20-44Z', '#ff7eb0', 3.2) + P('M-17-45.500 0-73-6-45.500Z', '#c94a88', 0) + R(-3, -36, 9, 14, lit, 2.6, 4.5));
const zed = (x: number, y: number, s: number): string => G(`translate(${x} ${y}) rotate(12) scale(${s})`, L('M-6-7H6L-6 7H6', INK, 8) + L('M-6-7H6L-6 7H6', '#fff6c8', 3.6));

export default {
  strip: 36,
  draw: () => R(-4, -4, 328, 190, '#123a74', 0) + E(226, 74, 150, 130, '#1a4f94', 0) + E(226, 74, 92, 86, '#2a6cb4', 0) + stars(26, 0, 100, '#dff2ff', 4) + E(226, 74, 50, 50, '#fffbe0', 3.2) + E(244, 56, 8, 8, '#f0e4b4', 0) + E(212, 100, 10, 7, '#f0e4b4', 0) + E(252, 88, 5, 5, '#f0e4b4', 0)
    // one breath out
    + P('M160 132Q206 140 210 104Q212 76 184 72Q164 50 196 30Q214 16 204-6H252Q262 22 236 42Q218 56 236 70Q268 88 250 126Q232 162 152 150Z', '#8fd6ff', 0) + L('M160 142Q222 148 232 106Q236 82 212 74Q184 54 214 36Q236 20 228-2', '#ffffff', 4) + L('M184 134Q202 126 200 104M224 60Q244 78 242 104M200 40Q188 54 198 62', '#ffffff', 3)
    // the giant, on her side
    + P('M40 70 38 34H50V42H60V34H72V42H82V34H94V42H104V34H114L116 70Z', FUR) + P('M41 44 42 70H114V60Q76 66 41 44Z', SHADE, 0) + tower(28, 78, -12, '#ffd23f') + tower(126, 72, 10, '#6f8fc4') + P('M-12 186V104Q0 62 40 58Q80 50 122 58Q160 66 166 108L180 112 166 122 176 134 158 138Q140 166 96 168Q40 176-12 186Z', FUR, 3.4) + P('M-12 186V126Q6 158 60 160Q116 162 158 138Q140 166 96 168Q40 176-12 186Z', SHADE, 0) + L('M70 58V70M85 56V74M100 57V69', SHADE, 5)
    + '<g transform="translate(2 -22)">' + L('M22 104Q40 122 62 108M106 104Q124 116 144 98', INK, 4.4) + P('M78 112H98L88 121Z', '#ff7eb0', 3) + L('M88 121V127', INK, 3) + E(90, 137, 10, 10, '#7a2a5c', 3.2) + E(90, 142, 6, 4, '#ff8fb4', 0) + L('M12 124-10 118M12 132-8 134M132 122 150 118M132 130 150 131', INK, 2.4) + E(30, 122, 9, 5, '#ffb8d0', 0) + E(140, 114, 8, 4.5, '#ffb8d0', 0) + '</g>'
    + zed(158, 84, 0.9) + zed(174, 58, 1.3) + zed(168, 26, 1.7)
    + G('rotate(-16 226 78)', cat(226, 86, 1.15, '#ff9a2b', 'scale(-1 1)')) + G('rotate(24 220 26)', cat(214, 30, 0.7, '#4a3b66', 'scale(-1 1)'))
    // home, with its lamp lit
    + G('translate(290 104)', L('M-26 2Q-40 4-54 14', '#ffe08a', 7) + P('M-22-6Q0-14 24-5L34-14 32 4Q4 12-22 4Z', '#ff4565', 2.8) + R(-12, -17, 24, 5, '#ff4565', 2.6) + R(-12, 7, 24, 5, '#ff4565', 2.6) + L('M-6-12V-8M8-12V-8', INK, 2.4) + E(-25, 0, 4, 4, '#fff6b0', 2.4))
    + cloud(30, 178, 1.5, '#cfe4fb') + cloud(118, 182, 1.35, '#ffffff') + cloud(300, 180, 1.4, '#6fa6dc') + cloud(212, 184, 1.5, '#a9ccf0'),
} satisfies Scene;
