// Return Ticket: the last train home. Everybody in it is asleep but one, and he is in a hurry. Lamp light inside, midnight outside.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

/** Somebody asleep on a bench: chin at y = 0, seat at y = 62. */
const sleeper = (x: number, y: number, s: number, fur: string, coat: string, tilt: number, on = '', hat = '', mouth = 'M-5 9Q0 13 5 9'): string => G(`translate(${x} ${y}) scale(${s})`,
  L('M-10 58 -11 84M10 58 11 84', INK, 14) + L('M-10 58-11 80M10 58 11 80', coat, 8) + P('M-24 88Q-24 80-14 80H-5V88ZM5 88V80H14Q24 80 24 88Z', '#4a3b66', 2.6) + P('M-24 66Q-32 14-14 8H14Q32 14 24 66Q0 72-24 66Z', coat, 3) + on
  + G(`rotate(${tilt})`, P('M-23-2Q-25-16-21-33L-8-23H8L21-33Q25-16 23-2Q20 14 0 14T-23-2Z', fur, 3) + P('M-18-21-18-27-13-23ZM18-21 18-27 13-23Z', '#ff9ab4', 0) + E(0, 6, 11, 6, '#fff8ea', 0) + L('M-15-6Q-10-1-5-6M5-6Q10-1 15-6', INK, 3) + P('M-3 1H3L0 4Z', '#ff7f9a', 1.8) + L(mouth, INK, 2.4) + hat));
const strap = (x: number, a: number): string => G(`translate(${x} 37) rotate(${a})`, L('M0 0V13', INK, 5.4) + L('M0 0V13', '#fff6e4', 2) + L('M0 13-8 25H8Z', INK, 7) + L('M0 13-8 25H8Z', '#ff8a3c', 3));
const pane = (x: number, w: number): string => R(x - 5, 44, w + 10, 60, '#8fb8d8', 3, 9) + R(x, 49, w, 50, '#17235e', 2.8, 6);

export default {
  strip: 12,
  draw: () => R(-4, -4, 328, 190, '#e4f6e0', 0) + P('M-4-4H324V12H-4Z', '#fffbe0', 0) + L('M-4 13H324', '#a8d0c0', 2.6) + times(5, (i) => R(8 + i * 68, 2, 42, 5, '#fff08a', 2.2, 2))
    + pane(8, 88) + pane(116, 88) + pane(224, 90) + L('M12 63H50M22 85H88M232 69H284M250 89H310M228 58H250', '#4a68c8', 2.8) + L('M60 57H92M286 79H312', '#ffd23f', 2.8)
    // the front's own station going by
    + G('translate(-90 15.500) scale(.85)', P('M142 56 143 36 154 44H166L177 36 178 56Q184 84 160 84T142 56Z', '#fff', 2.6) + P('M146 58 147 44 155 50H165L173 44 174 58Q178 79 160 79T146 58Z', '#fff', 0).replace('/>', ' stroke="#f0445a" stroke-width="6"/>') + R(134, 57, 52, 12, '#3f6fe0', 2.4) + L('M141 63h7l3-3 3 6 3-6 3 6 3-3h15', '#fff', 2.2))
    // rail, poles, straps
    + L('M-4 37H324', INK, 7) + L('M-4 37H324', '#ffd23f', 3.4) + strap(82, 15) + strap(246, 14)
    // benches, and a floor with a day on it
    + G('translate(0 8)', P('M-4 156H324V186H-4Z', '#5a70b8') + L('M-4 160H324', '#ffd23f', 4) + times(16, (i) => E(6 + ((i * 67) % 316), 167 + ((i * 7) % 15), 1.4, 1, '#a9bcf0', 0))
    + R(-8, 90, 336, 42, '#e8453c', 3.4, 8) + times(22, (i) => E(4 + i * 15, i % 2 ? 104 : 116, 3, 3, i % 3 ? '#ffb23a' : '#ff8a6a', 0)) + R(-8, 128, 336, 15, '#c22f3c', 3.2, 5) + P('M-4 143H324V157H-4Z', '#3a4a86', 0) + L('M-4 143H324', INK, 3)
    + sleeper(298, 80, 0.8, '#fff0d8', '#3fae7a', -13, L('M-20 24 18 58', INK, 3) + R(-2, 44, 26, 18, '#ffd23f', 2.8, 3))
    + sleeper(236, 72, 1, '#8f96b8', '#34508c', -10, P('M-7 9H7L0 18Z', '#fff', 2.2) + P('M-3 16H3L5 40 0 46-5 40Z', '#ff4565', 2.2) + R(-22, 50, 44, 26, '#a8623a', 3, 3) + L('M-6 50V45H6V50', INK, 3), G('translate(3 -27) rotate(10)', P('M-13 4V-8Q-12-17 0-17T13-8V4Z', '#3a3158', 3) + R(-21, 1, 42, 6, '#3a3158', 2.6, 3) + L('M-12-2H12', '#ff8a3c', 3)))
    + sleeper(160, 78, 1.18, '#ff9f4a', '#fff0d0', 9, P('M-24 40Q-32 14-16 9L-12 66H-23ZM24 40Q32 14 16 9L12 66H23Z', '#ff7a2e', 2.8) + L('M-24 34-13 36M24 34 13 36', '#fff36a', 4), P('M-19-19Q-19-39 0-39T19-19Z', '#ffd23f', 3) + R(-25, -21, 50, 6, '#ffd23f', 2.8, 3) + L('M0-38V-24', '#e09a20', 4), 'M-5 9Q0 6 5 9Q4 16 0 16T-5 9Z')
    + sleeper(84, 78, 0.98, '#fff8ee', '#a45fc8', 15, L('M-10 9Q0 15 10 9', '#fff', 3.6) + P('M-26 44H8L4 74H-22Z', '#58c08a', 3) + P('M-18 44-24 28-12 32-6 24-6 44Z', '#dff4ff', 2.6) + L('M-20 32-12 40', INK, 2), E(0, -29, 10, 7, '#d9cfe8', 2.8) + L('M-17-7a7 6 0 1 0 12 0a7 6 0 1 0-12 0M5-7a7 6 0 1 0 12 0a7 6 0 1 0-12 0M-5-8H5', '#e0a020', 2))
    // the only one who reads
    + G('translate(26 100)', L('M-6 26V48M8 26V48', INK, 5) + P('M-14 30Q-16 4 0 4T14 30Z', '#2f9fb0', 2.8) + E(-13, -17, 9, 9, '#b98d68', 2.8) + E(13, -17, 9, 9, '#b98d68', 2.8) + E(0, -6, 13, 11.5, '#b98d68', 2.8) + E(-5, -8, 2, 2.6, INK, 0) + E(5, -8, 2, 2.6, INK, 0) + P('M-20 2 0 5 20 2V24L0 27-20 24Z', '#fffdf0', 2.6) + L('M0 5V27M-15 9H-5M-15 14H-5M-15 19H-5M5 9H15M5 14H15M5 19H11', '#8f86b0', 2)))
    + L('M150 20H172M156 27H174', '#7fb8b0', 2.8) + cat(116, 35, 0.8, '#ff9a2b', 'scale(-1 1)') + G('translate(195 58)', L('M0 8h8l-8 8h8', '#fff', 3) + L('M13-4h10l-10 10h10', '#fff', 3)),
} satisfies Scene;
