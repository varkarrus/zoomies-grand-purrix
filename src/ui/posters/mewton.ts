// Planet Mewton: a planet so small that a long cat catches up with itself. Up there somebody is taking notes.
import { cat, E, G, INK, L, P, R, stars, times, type Scene } from '../posterkit.ts';

const X = 122, Y = 104, MINT = '#7ff0b8', FUR = '#fff0d0', PATCH = '#ffb04a';
/** A point over the ground: degrees clockwise from the right, and how far from the middle of the planet. */
const at = (deg: number, r: number): string => `${(X + Math.cos(deg * Math.PI / 180) * r).toFixed(1)} ${(Y + Math.sin(deg * Math.PI / 180) * r).toFixed(1)}`;
const arc = (a: number, b: number, r: number): string => `M${at(a, r)}A${r} ${r} 0 ${Math.abs(a - b) > 180 ? 1 : 0} ${b < a ? 0 : 1} ${at(b, r)}`;
const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6) + L(d, c, w);
const toe = (x: number, y: number, r: number): string => E(x, y, r, r * 1.2, '#8f2a4c', 2.4);
const eye = (x: number, y: number): string => E(x, y, 9, 10.500, '#fff', 2.6) + E(x - 3.500, y + 1, 4, 5, INK, 0) + E(x - 5, y - 1, 1.400, 1.600, '#fff', 0);

export default {
  strip: 4,
  draw: () => R(-4, -4, 328, 190, '#1b2a8c', 0) + E(X, Y, 168, 168, '#1f44b0', 0) + E(X, Y, 132, 132, '#2166cc', 0) + E(X, Y, 100, 100, '#2b93e0', 0) + stars(30, 0, 180, '#ffffff', 5)
    // the tree where it all began
    + G(`translate(${at(196, 46)}) rotate(-74)`, limb('M0 4V-44', 6, '#b5713c') + G('translate(0 -12) scale(.88)', P('M-22-36Q-32-50-20-60Q-14-76 4-72Q24-74 26-58Q36-46 24-36Q12-28 0-32Q-14-28-22-36Z', '#4fc46a', 3.4) + E(-10, -48, 5, 5, '#ff4565', 2.6) + E(8, -58, 5, 5, '#ff4565', 2.6) + E(14, -43, 5, 5, '#ff4565', 2.6)))
    // one apple, one law
    + E(30, 134, 7, 6.6, '#ff4565', 3) + L('M28 128Q28 123 24 121', INK, 2.6) + L('M12 128 19 130M11 138 18 137', '#ffffff', 2.6)
    // a small world
    + E(X, Y, 49, 49, '#e8503f', 3.6) + P(`M${at(-40, 47)}A47 47 0 0 1 ${at(140, 47)}Q${at(60, 30)} ${at(-40, 47)}Z`, '#b8344c', 0) + E(118, 114, 14, 11, '#8f2a4c', 2.6) + toe(97, 104, 5) + toe(109, 92, 5.500) + toe(126, 91, 5.500) + toe(139, 103, 5) + L('M90 84Q96 74 106 69', '#ffb08a', 4)
    // the long way round
    + limb(`M${at(66, 56)}L${at(20, 54)}`, 9, '#d8b478') + limb(`M${at(72, 62)}L${at(33, 60)}`, 10, FUR)
    + limb(`M${at(62, 64)}Q${at(38, 98)} ${at(15, 80)}Q${at(-2, 74)} ${at(-9, 86)}`, 8, FUR) + L(`M${at(0, 78.5)}Q${at(-5, 79)} ${at(-9, 86)}`, PATCH, 8)
    + limb(arc(-60, -292, 60), 25, FUR) + [-128, -178, -232].map((d) => L(arc(d, d - 20, 60), PATCH, 25)).join('') + L(arc(-62, -290, 50), '#e0b880', 5)
    + limb(`M${at(-60, 58)}L${at(-13, 55)}`, 9, '#d8b478') + limb(`M${at(-60, 66)}L${at(-22, 64)}`, 9, FUR)
    // so close
    + G('translate(158 50) rotate(16)', P('M-20-8-21-34-5-21ZM14-14 24-35 27-9Z', FUR, 3.4) + P('M-17-16-17-27-9-20ZM17-17 23-28 24-14Z', '#ff9fae', 0) + E(2, 0, 28, 23, FUR, 3.6) + P('M-7-22Q3-25 12-21L4-8Z', PATCH, 0)
      + E(-3, -5, 8.500, 9.500, '#fff', 2.8) + E(17, -5, 8.500, 9.500, '#fff', 2.8) + E(0, -3, 4.400, 5.400, INK, 0) + E(20, -3, 4.400, 5.400, INK, 0) + E(1, -5, 1.600, 1.900, '#fff', 0) + E(21, -5, 1.600, 1.900, '#fff', 0) + E(-13, 7, 5, 3.400, '#ff9fae', 0) + P('M7 4H14L11 7.500Z', '#ff6f91', 1.800) + P('M0 9Q11 12 21 8Q20 20 11 20T0 9Z', '#8a1f4a', 2.600) + P('M5 17Q11 12 16 17Q11 20 5 17Z', '#ff7a9c', 0))
    + G('rotate(-9 114 32)', cat(112, 31, 0.8))
    // for science
    + P('M242 80 222 190H306L286 80Z', MINT, 0).replace('/>', ' opacity=".5"/>') + G('translate(264 130) rotate(-24)', R(-28, -10, 56, 20, '#3fb85a', 3.2, 10) + L('M-16-3H-7M2-3H11M-6 4H2M14 3H18', '#c8ff9a', 3))
    + G('translate(-4 8)', L('M262 18Q256 6 249 7M276 18Q282 6 289 7', INK, 3) + E(248, 7, 4.500, 4.500, '#ffd23f', 2.6) + E(290, 7, 4.500, 4.500, '#ffd23f', 2.6)
    + P('M244 60Q236 18 269 16T294 60Z', MINT, 3.2) + P('M230 60Q230-6 269-6T308 60Z', '#c8f4ff', 3).replace('/>', ' fill-opacity=".3"/>') + eye(252, 32) + eye(286, 32) + eye(269, 27) + E(268, 46, 5.500, 5, '#1f6a5a', 2.4) + L('M239 34Q241 14 252 5', '#ffffff', 4)
    + P('M214 64Q238 52 269 52T324 64Q311 86 269 88T214 64Z', '#c9d4e8', 3.6) + P('M217 67Q242 76 269 76T321 67Q307 84 269 86T217 67Z', '#7d8cc8', 0) + times(4, (i) => E(233 + i * 24, 66 + (i % 3 ? 3 : 0), 5.400, 4.200, i % 2 ? '#ffd23f' : MINT, 2.4))),
} satisfies Scene;
