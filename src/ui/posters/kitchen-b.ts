// Leftovers: nobody has washed up, and what the sink has made of it is looking at the plates. Dusk outside, one lamp inside.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

/** Foam: one outline round many round things, white with a cool rim below. Three numbers a bubble: x, y, radius. */
const foam = (list: string): string => {
  const all = list.split(' ').map((s) => s.split(',').map(Number));
  return all.map(([x, y, r]) => E(x, y, r + 1.6, r + 1.6, INK, 0)).join('') + all.map(([x, y, r]) => E(x, y, r - 1.4, r - 1.4, '#a9c4f2', 0)).join('') + all.map(([x, y, r]) => E(x - r * 0.07, y - r * 0.11, r * 0.86 - 1, r * 0.86 - 1, '#fffdf6', 0)).join('');
};
const bubble = (x: number, y: number, r: number): string => E(x, y, r, r, '#ffffff44', 2) + L(`M${x - r * 0.55} ${y}Q${x - r * 0.5} ${y - r * 0.5} ${x} ${y - r * 0.55}`, '#fff', 1.8);
const plate = (i: number): string => G(`translate(${58 + [0, 3, -2, 4, 1, 7, 3, 9, 6][i]} ${133 - i * 9}) rotate(${[0, 1, -2, 2, -1, 3, 1, 4, 3][i]})`, P('M-37-1Q-26 9-13 9H13Q26 9 37-1Z', i % 3 === 1 ? '#ffd0c2' : '#fff3dc', 2.8) + L(i % 2 ? 'M-20 3H-3M6 3H12' : 'M-8 3H18', i % 3 ? '#58b8c9' : '#ff7a4e', 2.4));
const tulip = (x: number, y: number): string => L(`M${x} 88V${y}`, '#1f7a4c', 3) + P(`M${x - 6} ${y}Q${x - 6} ${y - 12} ${x} ${y - 15}Q${x + 6} ${y - 12} ${x + 6} ${y}Q${x} ${y + 5} ${x - 6} ${y}Z`, '#e8365a', 2.4);

export default {
  strip: 14,
  draw: () => R(-4, -4, 328, 190, '#dc7430', 0) + L(times(9, (i) => `M-4 ${14 + i * 18}H324`) + times(15, (i) => `M${8 + i * 24}-4V150`), '#ee9148', 1.8)
    // the lamp, and what it reaches
    + P('M12 24H60L150 150H-60Z', '#ffe27acc', 0) + L('M36-4V8', INK, 4) + P('M8 26Q10 6 36 6T64 26Z', '#2a9aa4') + E(36, 27, 12, 5, '#fff6c0', 2.4)
    // the window, one hour later than the last thing anybody washed
    + R(94, 4, 142, 84, '#fff3dc', 3.4) + R(101, 10, 128, 74, '#8a4aa6', 3) + P('M103 40H227V83H103Z', '#e8608f', 0) + P('M103 60H227V83H103Z', '#ffa070', 0) + P('M124 17A13 13 0 1 0 136 36A11 11 0 0 1 124 17Z', '#fff3c4', 0) + L('M165 10V84', INK, 5.6) + L('M165 10V84', '#fff3dc', 2)
    + tulip(110, 74) + tulip(128, 70) + tulip(146, 76) + R(88, 85, 154, 10, '#4a7fd0')
    // tap, worktop, sink
    + L('M296 140V88Q296 66 270 68', INK, 15) + L('M296 140V88Q296 66 270 68', '#c9d6ea', 9) + R(286, 124, 38, 9, '#ff5a6a', 2.8, 4)
    + R(-4, 152, 328, 34, '#1d8390') + R(12, 160, 82, 30, '#35a8b0', 2.8, 3) + E(53, 170, 5, 4, '#ffd23f', 2.4) + R(-4, 142, 328, 12, '#ffe9bd') + R(122, 140, 184, 46, '#b9c8e0', 3.4, 5) + R(116, 136, 196, 10, '#e6eefb', 3, 4)
    // eleven people had dinner
    + times(9, plate) + G('translate(65 52) rotate(4)', L('M-22 0H12M-12-6V6M-4-7V7M4-6V6', INK, 6) + L('M-22 0H12M-12-6V6M-4-7V7M4-6V6', '#fffdf0', 2.6) + P('M10-8Q24-8 27 2Q18 9 10 7Z', '#fffdf0', 2.4) + E(19, -1, 1.6, 1.6, INK, 0) + P('M-20 0-31-8-29 8Z', '#fffdf0', 2.4))
    // somebody new
    + foam('150,132,20 270,132,20 136,142,11 286,142,11 176,124,28 246,124,28 210,120,30 174,50,13 171,41,10 168,33,7.5 166,26,5.5 244,50,13 247,41,10 250,33,7.5 252,26,5.5 184,60,17 210,56,18 234,60,17 172,80,20 246,80,20 210,86,36 178,148,14 200,154,17 224,149,14 201,168,10 258,146,10')
    + P('M170 47 168 33 180 42Z', '#ffb3cc', 0) + P('M248 47 250 33 238 42Z', '#ffb3cc', 0) + E(192, 80, 9, 10.5, '#ffd84a', 2.8) + E(227, 80, 9, 10.5, '#ffd84a', 2.8) + E(188, 78, 4.2, 6.6, INK, 0) + E(223, 78, 4.2, 6.6, INK, 0) + E(186.5, 75, 1.7, 1.7, '#fff', 0) + E(221.5, 75, 1.7, 1.7, '#fff', 0)
    + P('M204 93H214L209 98.500Z', '#ff8fb4', 2.4) + L('M197 103Q203 108 209 102Q215 108 221 103', INK, 2.8) + L('M176 94 158 91M177 100 160 103M242 94 260 91M241 100 258 103', '#7f9ad6', 2.4)
    + bubble(266, 92, 7) + bubble(278, 108, 4) + bubble(148, 104, 5.5) + bubble(120, 122, 7) + bubble(108, 108, 3.5) + cat(118, 56, 0.95, '#ff9a2b', 'rotate(-8) scale(-1 1)') + L('M148 44Q154 40 160 42M146 52Q152 50 157 52', '#fff', 2.4),
} satisfies Scene;
