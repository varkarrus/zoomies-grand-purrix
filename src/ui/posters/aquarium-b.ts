// Feeding Time: a bucket of herring on a cable over the open tank, with one herring too many in it, and Otto has his napkin on.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const OTTO = '#ff7a66', SHADE = '#dd4f58', BONE = '#fffaf0', SEA = '#1f8fd6';
const WHALE = 'M40 33Q70 24 90 30T120 26M50 32q-7 13 3 25M63 30q-7 13 3 23M76 29q-7 11 3 18M89 30q-5 8 2 12';
const herring = (x: number, y: number, turn: number): string => G(`translate(${x} ${y}) rotate(${turn})`, P('M-13 0C-6-7 5-6 10-1L17-6V6L10 1C5 6-6 7-13 0Z', '#b9d8ee', 2.4) + E(-7, -1, 1.4, 1.4, INK, 0));
/** Mouth open, eyes up: they all heard the bucket. */
const guest = (x: number, y: number, s: number, c: string, turn: number): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, P('M-15 6-27 16-24 24-14 20ZM15 6 27 16 24 24 14 20Z', c, 3 / s) + P('M-13 46C-24 10-20-8-11-16Q0-24 11-16C20-8 24 10 13 46Z', c, 3 / s) + P('M-4-19 0-29 5-19Z', c, 2.6 / s) + E(0, 13, 8.500, 10, '#7a1f42', 3 / s) + E(0, 19, 5, 3, '#ff9fb0', 0) + times(2, (i) => E(-8 + i * 16, -6, 6, 6.500, '#fff', 2.4 / s) + E(-8 + i * 16, -9, 2.8, 3, INK, 0)));
const arm = (d: string): string => L(d, INK, 20) + L(d, OTTO, 14.500);

export default {
  strip: 58,
  draw: () => R(-4, -4, 328, 190, '#ffe28a', 0) + times(5, (i) => P(`M${10 + i * 66}-4H${50 + i * 66}L${20 + i * 66} 120H${-20 + i * 66}Z`, '#fff3bd', 0)) + L('M-4 6Q160-10 324 6', '#f2b84a', 5)
    // the whale has seen this before
    + G('translate(2 2)', L(WHALE, INK, 8.500) + L(WHALE, BONE, 4) + P('M116 26 134 10 132 26 138 40Z', BONE, 2.6) + P('M-8 44C-8 22 24 18 42 28L44 44C28 42 16 46 4 58Q-10 62-8 44Z', BONE, 2.6) + E(26, 35, 4, 4.500, INK, 0) + L('M2 53Q16 41 34 42', INK, 2))
    // the sea, and who is in it
    + P('M-6 112q14-8 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0V190H-6Z', SEA) + P('M-6 124q14-8 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0V190H-6Z', '#1672b8', 0)
    + guest(34, 126, 1.1, '#ffc23c', 14) + guest(72, 142, 0.72, '#58d1a0', 8) + guest(288, 122, 1.25, '#7fa4d8', -14) + guest(246, 146, 0.72, '#ff9fd0', -8)
    + arm('M124 166Q90 168 90 132Q90 108 98 90') + arm('M196 166Q230 168 228 130Q228 106 218 92') + times(3, (i) => E(86 + i * 1.500, 134 - i * 13, 2.600, 2.600, '#ffd0c0', 0) + E(232 - i * 1.500, 134 - i * 13, 2.600, 2.600, '#ffd0c0', 0))
    + G('translate(100 92) rotate(-6)', L('M0 0V-26M-9-46V-34Q-9-26 0-26T9-34V-46M0-46V-28', INK, 7.500) + L('M0 0V-26M-9-46V-34Q-9-26 0-26T9-34V-46M0-46V-28', '#e9f0f8', 2.800)) + G('translate(216 92) rotate(8)', P('M-3 0V-20H-6Q-10-44 5-54V0Z', '#e9f0f8', 2.8)) + E(100, 90, 9.500, 7.500, OTTO) + E(216, 91, 9.500, 7.500, OTTO)
    + '<g transform="translate(0 4)">' + P('M118 176C106 150 108 84 160 82C212 84 214 150 202 176Z', OTTO) + P('M178 85C214 94 212 150 202 176H180C196 150 198 108 178 85Z', SHADE, 0) + E(134, 96, 7, 4, '#ffb3a0', 0) + L('M118 176C106 150 108 84 160 82C212 84 214 150 202 176', INK, 3)
    + times(2, (i) => E(142 + i * 36, 108, 14, 15, '#fff') + E(140 + i * 36, 101, 6.5, 7, INK, 0) + E(142.500 + i * 36, 98, 2.200, 2.200, '#fff', 0)) + P('M136 128Q160 122 184 128Q184 154 160 154T136 128Z', '#7a1f42') + P('M146 147Q160 138 174 147Q168 154 160 154T146 147Z', '#ffb0bc', 0)
    + P('M112 156Q160 174 208 156L212 190H108Z', '#fffaf0') + times(6, (i) => L(`M${120 + i * 16} ${i === 0 || i === 5 ? 164 : 170}v24`, '#ff9a8a', 2)) + P('M150 170q10-9 21 0l8-6v13l-8-6q-11 9-21-1Z', '#3f9fd8', 2.4) + '</g>'
    + L('M118 190Q92 188 98 172T114 170', INK, 15) + L('M118 190Q92 188 98 172T114 170', OTTO, 9.500) + L('M204 190Q230 188 222 172T208 171', INK, 15) + L('M204 190Q230 188 222 172T208 171', SHADE, 9.500)
    // breakfast, by cable
    + L('M96-6 324 62', INK, 6) + L('M96-6 324 62', '#e8eef5', 2) + E(168, 13, 6.5, 6.5, '#ff4565', 2.8) + L('M168 13V18M146 48Q142 18 168 18T192 48', INK, 2.8)
    + G('translate(17 5) scale(.9) rotate(8 168 50)', herring(149, 41, -76) + herring(189, 42, -100) + G('translate(168 47)', P('M-17 0-18-26-8-19H8L18-26 17 0Z', '#ff9a2b') + P('M-14-13-14-19-10-16ZM14-13 14-19 10-16Z', '#ffd0b0', 0) + E(-7, -8, 4.600, 5, '#fff', 2) + E(7, -8, 4.600, 5, '#fff', 2) + E(-7, -5.500, 2, 2.200, INK, 0) + E(7, -5.500, 2, 2.200, INK, 0)) + P('M142 47H194L188 82Q168 88 148 82Z', '#ff4565') + P('M182 47H194L188 82Q182 85 178 85Z', '#c22c50', 0) + L('M142 47H194L188 82Q168 88 148 82ZM145 60H191', INK, 3) + E(152, 47, 5, 4, '#ff9a2b', 2.4) + E(180, 47, 5, 4, '#ff9a2b', 2.4))
    + cat(66, 29, 0.66, '#7a6fd0', 'scale(-1 1)'),
} satisfies Scene;
