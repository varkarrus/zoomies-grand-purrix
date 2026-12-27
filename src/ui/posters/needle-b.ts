// The B-Side: played backwards, it says what every cat says.
import { cat, chevrons, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const X = 122, Y = 100, FACE = '#ff6a5c';

export default {
  strip: 55,
  draw: () => R(-4, -4, 328, 190, '#ffcf33', 0)
    // on this side the equaliser hangs from the ceiling
    + times(9, (i) => R(134 + i * 22, -8, 17, [40, 58, 34, 70, 92, 60, 78, 104, 66][i], i % 3 === 1 ? '#ffffff' : i % 3 ? '#20b8c4' : '#ff8a2b'))
    + E(X + 5, Y + 7, 122, 122, '#d98a1a', 0) + E(X, Y, 121, 121, '#2b2140', 3.6) + [111, 101, 91, 81, 71].map((r) => E(X, Y, r, r, 'none', 0).replace('/>', ' stroke="#57497a" stroke-width="1.800"/>')).join('')
    + P(`M${X} ${Y}L20 34A121 121 0 0 1 56-2ZM${X} ${Y}L228 158A121 121 0 0 1 200 192Z`, '#8d7fc0', 0).replace('/>', ' opacity=".45"/>')
    // the label has not been fed since the A-side
    + P('M78 72 72 26 108 50ZM166 72 172 26 136 50Z', FACE, 3.6) + P('M84 60 81 40 97 51ZM160 60 163 40 147 51Z', '#ffc2b0', 0) + E(X, Y, 55, 53, FACE, 3.6) + P('M116 48H128L125 62H119ZM102 51 110 49 111 60ZM142 51 134 49 133 60Z', '#c93a48', 0)
    + E(100, 86, 15, 17, '#fff6e4', 3) + E(144, 86, 15, 17, '#fff6e4', 3) + E(105, 84, 9.5, 12, INK, 0) + E(149, 84, 9.5, 12, INK, 0) + E(108.5, 79, 4, 4.6, '#fff', 0) + E(152.5, 79, 4, 4.6, '#fff', 0) + E(101, 91, 2, 2.2, '#fff', 0) + E(145, 91, 2, 2.2, '#fff', 0) + L('M82 66Q92 58 104 64M162 66Q152 58 140 64', INK, 3.4)
    + P('M117 100H127L122 105Z', '#ffd9e0', 2.2) + P('M98 112Q122 104 146 112Q148 146 122 147T98 112Z', '#5c1236', 3.2) + P('M106 138Q110 126 122 127T138 138Q132 146 122 146T106 138Z', '#ff9fb4', 0) + P('M104 111 108 119 112 109.500ZM140 111 136 119 132 109.500Z', '#fff', 1.6) + E(122, 128, 4.6, 4.6, '#e8eef2', 2.6) + L('M78 104 58 100M78 111 59 115M166 104 186 100M166 111 185 115', INK, 2.2)
    // the arm has no needle tonight
    + E(292, 140, 24, 24, '#e8eef2') + E(292, 140, 13, 13, '#20b8c4', 3) + L('M292 140Q300 70 262 46T214 32', INK, 12) + L('M292 140Q300 70 262 46T214 32', '#f4f8fa', 6) + G('rotate(8 206 30)', R(192, 22, 28, 15, '#ff4565', 3, 3)) + L('M202 38V52', INK, 2.6)
    + G('translate(202 74) rotate(-90)', P('M-15 0-34-12-28 0-34 12Z', '#ff8a2b') + P('M-20 0Q-4-17 16-9Q24-4 24 0T16 9Q-4 17-20 0Z', '#5fe0f0') + P('M-8-2Q2 6 18 8Q8 15-6 9Z', '#fff', 0) + E(14, -3, 3, 3, INK, 0) + L('M5-9Q1 0 5 9', INK, 2.2))
    + G(`translate(${2 * 34} 0) scale(-1 1)`, chevrons(8, 160, 3, 15, 10, '#ff4565')) + cat(196, 168, 0.95, '#ff9a2b', 'rotate(-24) scale(-1 1)'),
} satisfies Scene;
