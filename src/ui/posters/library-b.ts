// Late Returns: everybody remembered at once. The Librarian has never been seen, and now less than ever. Emerald, moon and brass.
import { cat, E, G, INK, L, P, R, rnd, star4, times, type Scene } from '../posterkit.ts';

const SPINES = ['#e8443f', '#f2a83a', '#3f7fd8', '#8a5fd0', '#f7ead0', '#e86a9a', '#2f9fb0'];
const book = (x: number, y: number, w: number, k: number): string => R(x, y, w, 12, SPINES[k % 7], 2.6, 2) + (k % 3 ? L(`M${x + 6} ${y + 1.500}v9M${x + w - 6} ${y + 1.500}v9`, k % 7 === 4 ? '#e8443f' : '#ffe9a8', 2.2) : R(x + w * 0.3, y + 3.500, w * 0.4, 5, '#ffe9a8', 0));
/** Eight piles make a staircase, down to the left. */
const pile = (i: number): string => { const top = 168 - i * 12.6; return times(Math.ceil((184 - top) / 12), (j) => book(-6 + i * 41 + (rnd(i * 9 + j, 2) - 0.5) * 7, top + j * 12, 42, i * 5 + j * 3 + ((i * j) % 2))); };
const flying = (x: number, y: number, s: number, rot: number, k: number): string => G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, P('M0 5Q-12-6-27 0V16Q-12 10 0 20Q12 10 27 16V0Q12-6 0 5Z', SPINES[k], 2.8) + P('M0 1Q-11-9-24-4V10Q-11 5 0 14Q11 5 24 10V-4Q11-9 0 1Z', '#fffbe8', 2.4) + L('M0 1V14M-18 0Q-10-2-5 3M18 0Q10-2 5 3', '#a89ac0', 1.8));

export default {
  strip: 12,
  draw: () => R(-4, -4, 328, 190, '#13705c', 0) + times(5, (i) => R(-10 + i * 74, -10, 62, 130, '#1a8068', 0)) + L(times(5, (i) => `M${-10 + i * 74}-6V120H${52 + i * 74}V-6`), '#0f5a4e', 2.4)
    // a tall window, and the moon has read all of it
    + P('M112 122V36Q112-2 152-2T192 36V122Z', '#ffe2a0', 3.4) + P('M119 122V37Q119 5 152 5T185 37V122Z', '#2a4fa8', 2.8) + E(164, 38, 17, 17, '#fffbe0', 0) + E(158, 34, 3.4, 3.4, '#e6dcb8', 0) + E(170, 44, 2.4, 2.4, '#e6dcb8', 0) + star4(134, 30, 4, '#fff') + star4(130, 64, 3, '#fff') + L('M152 5V122M119 50H185M119 86H185', INK, 5) + L('M152 5V122M119 50H185M119 86H185', '#ffe2a0', 1.8)
    + P('M119 122 185 122 120 186H-10Z', '#bfe4ff22', 0)
    // the slot in the wall
    + R(246, 46, 62, 42, '#e8a83a', 3.4, 4) + R(253, 58, 48, 22, '#2a1f3d', 2.8, 2) + P('M250 58 304 58 312 46 242 46Z', '#ffd87a', 2.8) + L('M262 52H292', '#a8651f', 3) + E(251, 83, 1.6, 1.6, '#a8651f', 0) + E(303, 83, 1.6, 1.6, '#a8651f', 0)
    + flying(276, 74, 0.95, -14, 0) + times(8, pile) + flying(228, 40, 0.8, 16, 2) + flying(206, 74, 0.62, -20, 5) + flying(150, 104, 0.66, 14, 3)
    + cat(212, 99, 1.12, '#ff9a2b', 'rotate(-10) scale(-1 1)')
    // she has been heard
    + P('M40 15H84Q102 15 102 31V46Q102 62 84 62H64L57 82 46 62H26Q8 62 8 46V31Q8 15 26 15Z', '#fffdf0', 3.4) + G('translate(20 28.500)', L('M12 2Q2-2 2 5T8 11T10 18Q4 22 0 17M20 0V20M32 0V20M20 10H32M41 0V20M53 0V20M41 10H53M63 0V20M73 0V20M63 10H73', '#d8304a', 5))
    + L('M52 152Q50 124 56 108', INK, 21) + L('M52 152Q50 124 56 108', '#b9a8e0', 15) + L('M51 146V138', '#fffdf0', 15) + P('M42 102Q40 86 50 90Q56 82 62 88Q74 86 71 100Q70 112 57 112Q44 112 42 102Z', '#b9a8e0', 3) + L('M52 91V97M61 90V97', INK, 2.4)
    + G('translate(80 90) rotate(24)', P('M-4 8V-4Q-9-14 0-17T4-4V8Z', '#a8562f', 2.6) + P('M-13 8H13V16H-13Z', '#e8a83a', 2.6) + L('M-12 18H12', '#d8304a', 3.6))
    + book(-8, 151, 44, 3) + book(36, 145, 40, 0) + book(32, 157, 44, 5) + book(-4, 163, 40, 1) + book(36, 169, 44, 2)
    + G('translate(21 142) rotate(-7)', L('M-16-2Q-20-10-14-14M18-4Q26-8 24-14', INK, 3) + E(-9, 0, 10, 9, '#dff4ff', 3.2) + E(14, 0, 10, 9, '#dff4ff', 3.2) + L('M1-1Q2.500-4 4-1', INK, 3) + L('M-15 0-9-5M8 0 14-5', '#fff', 2.6)),
} satisfies Scene;
