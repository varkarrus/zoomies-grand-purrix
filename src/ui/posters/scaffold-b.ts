// Going Up: a pallet on a hook, run like the lift of a grand hotel, and everybody waits politely. Except one, who takes the scratching post.
// Monday, a clear morning.
import { cat, cloud, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

/** Somebody waiting for his floor. Feet at y = 0, about 62 high. */
const guest = (x: number, y: number, s: number, fur: string, coat: string, face: string, on = ''): string => G(`translate(${x} ${y}) scale(${s})`,
  P('M-17 0Q-22-28-10-32H10Q22-28 17 0Z', coat, 3) + P('M-19-40Q-21-51-18-65L-7-57H7L18-65Q21-51 19-40Q17-28 0-28T-19-40Z', fur, 3) + P('M-14-56-15-60-11-57ZM14-56 15-60 11-57Z', '#ff9ab4', 0) + E(0, -35, 8, 4.6, '#fff8ea', 0) + P('M-2.500-40H2.500L0-37Z', '#ff7f9a', 1.6) + face + on);
const calm = L('M-13-45H-4M4-45H13', INK, 3) + E(-7, -42.500, 2.4, 2.4, INK, 0) + E(9, -42.500, 2.4, 2.4, INK, 0) + L('M-3-32.500H3', INK, 2.2), aside = E(-8, -44, 5, 5.6, '#fff', 2.2) + E(8, -44, 5, 5.6, '#fff', 2.2) + E(-5.500, -45, 2.2, 2.8, INK, 0) + E(10.500, -45, 2.2, 2.8, INK, 0) + E(0, -32, 2, 2.4, INK, 0);
const pole = (d: string, w = 8): string => L(d, INK, w + 6) + L(d, '#8a5cc0', w) + L(d, '#b48ae0', w * 0.3);

export default {
  strip: 20,
  draw: () => R(-4, -4, 328, 190, '#4db8ee', 0) + P('M-4 54Q80 40 160 54T324 46V186H-4Z', '#93dcf5', 0) + P('M-4 104Q80 92 160 106T324 98V186H-4Z', '#fff0c4', 0) + E(196, 112, 30, 30, '#ffffff', 0) + E(196, 112, 21, 21, '#ffe06a', 0) + cloud(184, 34, 0.7, '#fff', 0) + cloud(26, 84, 0.62, '#fff', 0)
    // the town, a hundred and four further down
    + P('M-4 186V152H22V144L34 134 46 144V156H66V146H92V158H112V148L124 138 136 148V160H164V150H188V162H206V148L219 137 232 148V160H256V152H284V164H324V186Z', '#7ccf9a', 0) + P('M-4 186V170H30V162H52V172H88V164H110V174H150V166H176V175H214V165H240V174H280V168H324V186Z', '#3fa67c', 0)
    // a storey of the building site, with its tarpaulin
    + P('M-6 28H18V190H-6Z', '#ff9a3c') + L('M5 34V186', '#e0762a', 2.6) + pole('M22-6V190') + pole('M-6 24H34')
    // the scratching post, and somebody who does not wait
    + G('translate(238 78) rotate(42)', R(-150, 0, 300, 27, '#efd09a', 3.4) + R(-150, 17, 300, 9, '#cf9f62', 0) + L(times(26, (i) => `M${-138 + i * 11} 1Q${-134 + i * 11} 14 ${-140 + i * 11} 26`), '#ad8043', 2.4) + R(66, -5, 15, 37, '#8a5cc0', 3.2, 4) + R(-104, -5, 15, 37, '#8a5cc0', 3.2, 4)
      + cat(-6, -2, 1.3, '#ff9a2b', 'scale(-1 1)') + L('M46-32H62M42-18H66M50-6H62', '#fff', 3.2))
    // the hook, the ropes, and the only thing on this site that is made of brass
    + L('M98-6V20', INK, 5) + L('M98 26 36 142M98 26 160 142', INK, 3.4)
    + G('translate(98 45)', P('M-33 7V0A33 33 0 0 1 33 0V7Z', '#f0b03a', 3.4) + P('M-25 2V0A25 25 0 0 1 25 0V2Z', '#fffbe8', 2.8) + L('M-19-2-15-2M-14-14-11-11M0-20V-16M14-14 11-11M19-2 15-2', INK, 2.6) + L('M0 1-13-12', '#e8283f', 4) + E(0, 1, 4, 4, INK, 0))
    // the passengers
    + guest(131, 138, 1.06, '#a4abcb', '#34508c', aside, P('M-5-32H5L0-24Z', '#fff', 2) + P('M-2-26H2L3-10 0-6-3-10Z', '#ff4565', 1.8)) + guest(98, 139, 1.16, '#fff3e0', '#ff7a2e', calm, L('M-11-31-9-1M11-31 9-1', '#fff36a', 4) + P('M-17-53Q-16-70 0-70T17-53Z', '#ffd23f', 3) + R(-22, -55, 44, 5.500, '#ffd23f', 2.6, 2.5)) + guest(158, 139, 0.72, '#ff9ac0', '#3fae7a', aside)
    + guest(63, 138, 1.06, '#6a5a9c', '#e0304a', calm, L('M-5-26V-3M5-26V-3', '#ffd23f', 2.6) + P('M-11-57-10-69H10L11-57Z', '#e0304a', 2.8) + L('M-10-59H10', '#ffd23f', 3) + L('M-16-22-25-30', INK, 9) + L('M-16-22-25-30', '#e0304a', 4)) + L('M38 138V106', INK, 5) + E(38, 103, 5.500, 5.500, '#ffd23f', 2.8)
    + R(28, 136, 150, 9, '#f0b878', 3.2) + R(36, 145, 22, 9, '#b87a40', 2.8) + R(92, 145, 22, 9, '#b87a40', 2.8) + R(148, 145, 22, 9, '#b87a40', 2.8) + R(30, 153, 146, 7, '#f0b878', 2.8),
} satisfies Scene;
