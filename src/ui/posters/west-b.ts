// The Tail End: the hero as the tale has him, on the wall; and the one who stands in the sun.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const DARK = '#0f6f86', SAND = '#ecca8c', BOOT = '#d8402f';
const boot = (x: number, y: number, tilt: number): string => G(`translate(${x} ${y}) rotate(${tilt})`, P('M-10-31Q0-36 11-31L9-12Q24-12 26 1H-10Z', BOOT, 3) + P('M-10-31Q0-26 11-31Q0-36-10-31Z', '#7a1f22', 2.4) + P('M-10-1H27V4H-10Z', '#7a4a34', 2.4) + L('M-4-20Q1-15 5-20', '#ffd23f', 2.6));

/** Ten feet tall, and quicker than his own shadow, which is what he is. */
const shadow = P('M62 92H128L138 128 158 184H112L95 146 78 184H32L52 128Z', DARK, 0) + L('M66 100Q28 104 22 128L34 144M124 100Q156 106 166 74', DARK, 19) + P('M58 84H132L148 112 134 108 126 122 112 110 95 126 78 110 64 122 56 108 42 112Z', DARK, 0) + P('M40 140H56V166H36ZM156 40H174L178 70H154Z', DARK, 0) + L('M165 40V32H182', DARK, 5)
  + P('M62 58 58 84Q74 95 95 95T132 84L128 58Z', DARK, 0) + P('M26 56Q54 72 95 72T164 56Q157 41 134 46Q132 10 111 10Q95 19 79 10Q58 10 56 46Q33 41 26 56Z', DARK, 0) + P('M54 46 42 20 70 30Z', DARK, 0) + P('M136 46 148 20 120 30Z', DARK, 0) + L('M62 79 34 75M62 84 36 89M128 79 154 75M128 84 152 89', DARK, 3)
  + P('M70 73 88 78Q86 87 77 85T70 73ZM120 73 102 78Q104 87 113 85T120 73Z', '#ffe45c', 0);

/** Somebody has never fired a spray bottle. Feet at y = 0. */
const kid = L('M-6-24-15-28M7-24 16-28', INK, 9) + G('scale(-1 1)', boot(17, 0, -4)) + boot(18, 0, -4) + P('M-13-24Q-18-46 0-47T14-24Q0-14-13-24Z', SAND, 3) + L('M-12-30H12', '#7a4a34', 5) + L('M-10-41-27-44M10-41 28-44', INK, 9) + L('M-10-41-26-44M10-41 27-44', SAND, 4)
  + P('M-20-58-26-80-10-72H10L26-80 20-58Q20-42 0-42T-20-58Z', SAND, 3) + E(-8, -56, 4.4, 5.6, INK, 0) + E(9, -56, 4.4, 5.6, INK, 0) + E(-9.500, -58, 1.6, 1.8, '#fff', 0) + E(7.500, -58, 1.6, 1.8, '#fff', 0) + P('M-2.500-51H3.500L0.500-48Z', '#ff8a8a', 1.4) + L('M-4-46Q0-43 5-46', INK, 2)
  + P('M-36-66Q-10-54 32-72Q34-80 20-79Q18-97 4-94Q-4-88-12-92Q-24-90-22-73Q-38-74-36-66Z', '#b9743c', 3) + L('M-22-74Q0-68 20-79', '#7a3a2a', 4) + P('M26-56H36L37-41H25Z', '#8fe6ff', 2.6) + L('M31-57V-63H40', INK, 3.4) + P('M-20-76-27-94-10-84ZM16-81 27-95 26-76Z', SAND, 3);

export default {
  strip: 44,
  draw: () => R(-4, -4, 328, 190, '#fff1c4', 0) + P('M196 96Q226 70 250 78L262 58H296L306 80 324 76V130H196Z', '#ffb48a', 0) + P('M196 104Q250 88 324 100V140H196Z', '#f4926a', 0)
    // the wall of the mill, in the morning sun
    + R(-8, -8, 212, 156, '#4cc6c0', 3.4) + times(8, (i) => L(`M-4 ${10 + i * 18}H203`, '#2fa3a4', 2.6)) + times(7, (i) => L(`M${24 + (i * 67) % 170} ${11 + i * 18}v17`, '#2fa3a4', 2.4)) + R(192, -8, 14, 158, '#fff1dc', 3)
    + `<clipPath id="wb1"><path d="M-6-6H190V146H-6Z"/></clipPath><g clip-path="url(#wb1)">${G('translate(-4 -2)', shadow)}</g>`
    // ground, puddle, and the great flood of the second telling
    + P('M-6 144H326V186H-6Z', '#ffdc92') + P('M-6 146H190L240 170 180 186H-6Z', '#f0b868', 0) + E(54, 166, 50, 10, '#fff6e0', 2.8) + E(54, 166, 42, 7, '#58c4f0', 0) + L('M26 165h16M62 169h20', '#fff', 2.4) + G('translate(50 165)', P('M-13-6H13L8 1H-8Z', '#fff', 2.6) + P('M0-6V-19L10-7Z', '#fff', 2.6))
    + G('translate(240 170) scale(1.22)', kid)
    + P('M299 146V88a6 6 0 0 1 12 0V146ZM299 126h-5a6 6 0 0 1-6-6V108a4 4 0 0 1 8 0v9h3Z', '#4fa35c') + cat(146, 162, 1, '#ff9a2b', 'scale(-1 1)'),
} satisfies Scene;
