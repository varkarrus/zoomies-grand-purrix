// 2:59 AM: it stays 2:59, dropped things fall up, and the spilled milk is a road.
import { cat, E, G, INK, L, mug, P, R, times, type Scene } from '../posterkit.ts';

const RED = '#ff4a4a', MILK = '#f4fff8', SHADOW = '#a9e0d8';
/** A figure on the clock: which of its seven bars are lit (top, upper left and right, middle, lower left and right, bottom). */
const digit = (x: number, y: number, on: string): string => ['M4 0H20', 'M2 3V19', 'M22 3V19', 'M4 22H20', 'M2 25V41', 'M22 25V41', 'M4 44H20'].map((d, i) => G(`translate(${x} ${y})`, L(d, on[i] === '1' ? RED : '#4a1a30', 6.5) + (on[i] === '1' ? L(d, '#ffc2a8', 2) : ''))).join('');
const eyes = (x: number, y: number, s = 1): string => times(2, (i) => E(x + i * 13 * s, y, 5 * s, 5.8 * s, '#d9ff5a', 0) + E(x + i * 13 * s, y, 1.6 * s, 4.4 * s, INK, 0));
/** The way it is going: up. */
const rise = (x: number, y: number, h = 16): string => L(`M${x - 9} ${y}V${y + h - 5}M${x} ${y + 4}V${y + h + 4}M${x + 9} ${y}V${y + h - 5}`, '#6fd0c4', 2.8);
const drop = (x: number, y: number, r: number): string => P(`M${x} ${y + r * 2}Q${x - r * 1.200} ${y + r * 0.6} ${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Q${x + r * 1.200} ${y + r * 0.6} ${x} ${y + r * 2}Z`, MILK, 2.6);

export default {
  strip: 14,
  draw: () => R(-4, -4, 328, 190, '#0c3c4e', 0) + times(7, (i) => R(8 + i * 50, -4, 24, 190, '#114a5b', 0)) + P('M-6 190V154Q150 128 330 150V190Z', '#1a6a72', 0) + E(128, 190, 128, 46, '#8a3350', 0) + E(128, 194, 84, 34, '#d0454f', 0)
    // everybody who lives in the dark is watching
    + eyes(300, 82, 0.9) + eyes(180, 168, 0.8)
    // the clock
    + L('M202 58C224 60 220 30 236 26S250 10 246-8', INK, 7.5) + L('M202 58C224 60 220 30 236 26S250 10 246-8', '#7fd8c8', 3)
    + G('translate(122 57) rotate(-5)', P('M-62-34-56-49H-30L-24-34ZM24-34 30-49H56L62-34Z', '#ff8fa8') + R(-84, -38, 168, 78, '#7fe0cc', 3.4, 13) + P('M68-36Q82-36 82-24V26Q82 38 70 38H-70Q-80 38-82 28H54Q68 28 68 14Z', '#3a9a98', 0) + R(-84, -38, 168, 78, 'none', 3.4, 13) + R(-72, -29, 138, 56, '#1f0f26', 3, 6)
      + digit(-63, -23, '1011101') + times(2, (i) => E(-25, -9 + i * 16, 4, 4, RED, 0)) + digit(-13, -23, '1101011') + digit(28, -23, '1111011'))
    // what was dropped, on its way up
    + rise(275, 92) + mug(275, 72, 1.15, '#ff8fa8', 168) + P('M258 38q9-10 16-1t16-2q9 7-2 13-16 10-25 4-11-6-5-14Z', '#9a5a34', 2.8)
    // the milk: out of its box, up over the floor and away to the ceiling
    + G('translate(286 156) rotate(-42)', P('M-22-14 0-36 22-14Z', '#ff8fa8') + R(-22, -14, 44, 56, MILK) + R(-22, 6, 44, 14, '#4aa8ff', 2.8) + R(-9, -42, 18, 9, MILK, 2.8))
    + P('M264 132C252 116 218 130 186 130C142 131 112 116 76 120C46 123 34 108 32 88C30 66 40 52 34 36Q29 26 22 36C16 52 20 60 14 62Q8 60 8 50 4 42 0 50C-4 72 0 96 4 114C12 146 40 146 66 146C106 148 136 160 186 155C226 151 246 150 256 146Z', MILK, 3.4)
    + L('M24 128C48 140 100 136 136 145S214 144 242 138M12 108C8 96 10 84 12 76', SHADOW, 3.4) + drop(29, 14, 6) + drop(4, 28, 5) + drop(14, 6, 3.4) + drop(47, 106, 3.4) + drop(108, 109, 4) + drop(150, 114, 3.4)
    + cat(210, 133, 1.250, '#ff9a2b', 'scale(-1 1)'),
} satisfies Scene;
