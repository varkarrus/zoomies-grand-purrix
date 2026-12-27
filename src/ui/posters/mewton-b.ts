// Dark Side of the Mew: underneath, down is up. The Department has switched on the lights to see how you do it.
import { cat, E, G, INK, L, P, R, stars, times, type Scene } from '../posterkit.ts';

const MINT = '#7ff0b8', HULL = '#dfe6f5';
const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6) + L(d, c, w);
const cucumber = (x: number, y: number, r: number, s: number): string => G(`translate(${x} ${y}) rotate(${r}) scale(${s})`, R(-18, -6, 36, 12, '#4fc46a', 2.8 / s, 6) + L('M-10-2H-4M2 2H8M10-2H12', '#c8ff9a', 2.4));
/** Three eyes and no idea. dx: where they look. */
const alien = (x: number, y: number, s: number, turn: number, dx: number, c = MINT): string => G(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, L('M-8-32Q-14-44-20-44M8-32Q14-44 20-44', INK, 3) + E(-21, -45, 4, 4, '#ffd23f', 2.6) + E(21, -45, 4, 4, '#ffd23f', 2.6) + P('M-14 14Q-16-4-10-6Q-28-12-24-28Q-16-38 0-37T24-28Q28-12 10-6Q16-4 14 14Z', c, 3)
  + [-13, 0, 13].map((e, i) => E(e, i === 1 ? -26 : -23, 6.4, 7.4, '#fff', 2.4) + E(e + dx, i === 1 ? -29 : -26, 3, 3.4, INK, 0)).join('') + E(0, -11.500, 3.4, 4, '#1f6a5a', 2.2));

export default {
  strip: 40,
  draw: () => R(-4, -4, 328, 190, '#1d1a5e', 0) + E(150, 190, 220, 100, '#2b2c8a', 0) + stars(30, 50, 180, '#ffffff', 5)
    // the lamp of the saucer
    + P('M130 136 58 24H260L196 136Z', '#6f8cf5', 0).replace('/>', ' opacity=".6"/>') + P('M144 136 98 24H222L182 136Z', '#a9c4ff', 0).replace('/>', ' opacity=".5"/>')
    // the ground, up there
    + E(160, -506, 550, 550, '#c23f45', 3.6) + `<clipPath id="mewtonb1"><circle cx="160" cy="-506" r="548"/></clipPath><g clip-path="url(#mewtonb1)">${E(160, 32, 118, 44, '#e8584a', 0)}${E(160, 38, 88, 32, '#ff8259', 0)}</g>`
    + times(4, (i) => E([26, 104, 214, 292][i], [4, 14, 10, 2][i], [20, 24, 30, 18][i], [6, 7, 8, 5][i], '#a83245', 3))
    // the tree where it all began, and an apple that cannot decide
    + G('translate(42 28) rotate(186) scale(1.150)', limb('M0 8V-18', 8, '#b5713c') + P('M-24-24Q-36-38-22-48Q-14-62 4-58Q24-60 27-46Q40-34 24-22Q12-12 0-18Q-14-12-24-24Z', '#4fc46a', 3.2) + P('M-24-24Q-14-12 0-18 12-12 24-22 34-29 32-38 14-24-4-28-16-26-30-34-30-29-24-24Z', '#2f9a58', 0) + E(-12, -38, 5.500, 5.500, '#ff4565', 2.6) + E(8, -47, 5.500, 5.500, '#ff4565', 2.6) + E(17, -32, 5.500, 5.500, '#ff4565', 2.6))
    + G('translate(-64 26)', E(92, 98, 9, 8.6, '#ff4565', 3) + L('M92 90Q93 84 98 83', INK, 2.8) + L('M82 81Q90 75 98 77M83 114Q91 120 99 115', '#ffffff', 2.8))
    + G('translate(280 26) rotate(176)', L('M0 4V-38', INK, 6) + E(0, -42, 17, 17, '#fff3a0', 0).replace('/>', ' opacity=".3"/>') + E(0, -42, 9, 9, '#fff3a0', 3))
    // the Department of Cats, on location
    + G('translate(0 9)', alien(110, 135, 1.12, -12, 3, '#9af58a') + alien(216, 135, 1.12, 12, -3, '#62e0d8') + alien(163, 132, 1.25, 0, 0) + P('M72 142Q76 80 163 78T254 142Z', '#bff6ff', 3.4).replace('/>', ' fill-opacity=".12"/>') + L('M84 128Q88 108 100 99', '#ffffff', 5)
    + P('M18 146Q60 128 163 128T308 146Q290 184 163 186T18 146Z', HULL, 3.6) + P('M24 153Q80 168 163 168T302 153Q284 184 163 186T24 153Z', '#8f9fd4', 0) + times(5, (i) => E(69 + i * 47, 150 + (2 - Math.abs(i - 2)) * 3, 8, 6, i % 2 ? '#ffd23f' : MINT, 3)))
    + cucumber(292, 116, -36, 1.1) + cat(160, 43, 1.22, '#ff9a2b', 'rotate(180)'),
} satisfies Scene;
