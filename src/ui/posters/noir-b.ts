// Case Closed: the rain has stopped, and it turns out that the world was in colour all the time.
import { cat, E, G, INK, L, P, R, rnd, times, type Scene } from '../posterkit.ts';

const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6) + L(d, c, w);
/** One street, twice: sky, two walls near, two far, windows, road, pavement. */
const street = (k: string[]): string => R(-4, -4, 328, 190, k[0], 0) + R(-14, 40, 52, 120, k[1]) + R(38, 66, 44, 90, k[2]) + R(82, 30, 46, 126, k[3]) + R(128, 74, 40, 80, k[1]) + R(262, 62, 66, 96, k[2]) + P('M78 32 105 12 132 32Z', k[4])
  + times(12, (i) => R(-4 + (i % 2) * 19, 52 + (i >> 1) * 17, 9, 10, k[5], 0)) + times(6, (i) => R(47 + (i % 2) * 17, 78 + (i >> 1) * 18, 9, 11, k[5], 0)) + times(12, (i) => R(91 + (i % 2) * 18, 42 + (i >> 1) * 17, 10, 10, k[5], 0)) + times(6, (i) => R(272 + (i % 3) * 18, 76 + Math.floor(i / 3) * 24, 10, 13, k[5], 0))
  + P('M-6 146H326V186H-6Z', k[6]) + P('M-6 146H326V153H-6Z', k[7]);
const HAT = '#e8354c', COAT = '#ff9a3d', FUR = '#fff0d8';

export default {
  strip: 42,
  draw: () => street(['#58c0f5', '#ff7f6b', '#ffd25e', '#4fc4a0', '#b8405e', '#fff6d8', '#5a6fc0', '#ffe2b0'])
    // the first clue
    + ['#ff5a5a', '#ffa63d', '#ffe04a', '#5fd07a', '#8f7bff'].map((c, i) => L(`M${54 + i * 8} 146A${148 - i * 8} ${140 - i * 8} 0 0 1 ${350 - i * 8} 146`, c, 8.6)).join('')
    + P('M176 158Q196 150 262 152T318 164Q300 178 236 176T176 158Z', '#8fe0ff', 2.6) + L('M206 166H236M252 170H290', '#ffffff', 2.6)
    // yesterday
    + `<clipPath id="noirb1"><path d="M-6-6H96Q74 40 84 84T46 190H-6Z"/></clipPath><g clip-path="url(#noirb1)">${street(['#4a4c58', '#7c7f8c', '#646773', '#8d909c', '#3c3e49', '#c9ccd6', '#3a3c46', '#9a9da8'])}${times(16, (i) => L(`M${(4 + rnd(i, 3) * 92).toFixed(0)} ${(i * 9.500).toFixed(0)}l-6 18`, '#e4e7ef', 2))}</g>` + L('M96-6Q74 40 84 84T46 190', '#ffffff', 5)
    // Sam Spayed, who never knew that his coat was orange
    + G('translate(4 0)', P('M150 190Q146 132 178 118L200 128 224 118Q258 132 254 190Z', COAT, 3.4) + P('M232 122Q258 134 254 190H238Q242 150 232 122Z', '#e0702a', 0) + P('M186 122 202 158 218 122Z', '#ffffff', 2.6) + P('M198 128H206L211 154 202 164 193 154Z', '#2fb5a0', 2.4) + `<g fill="#ffe04a">${E(202, 139, 2, 2, '#ffe04a', 0)}${E(200, 150, 2, 2, '#ffe04a', 0)}</g>` + P('M178 116 166 132 190 154 199 128ZM226 116 238 132 214 154 205 128Z', '#ffb866', 3))
    + P('M168 74 164 104Q172 126 206 126T248 104L244 74Z', FUR, 3.4) + E(178, 108, 7, 4.6, '#ff9fae', 0) + E(234, 108, 7, 4.6, '#ff9fae', 0)
    + L('M178 97Q186 86 194 97M218 97Q226 86 234 97', INK, 4) + P('M200 102H212L206 108Z', '#ff6f91', 2.4) + P('M194 111Q200 114 206 110Q212 114 218 111Q216 121 206 121T194 111Z', '#a8304e', 2.4) + L('M172 100 150 96M172 104 151 108M240 100 262 96M240 104 261 108', INK, 2)
    + G('rotate(-7 206 80)', P('M160 74 154 42 180 60ZM252 74 258 42 232 60Z', FUR, 3.2) + P('M163 66 160 50 174 61ZM249 66 252 50 238 61Z', '#ff9fae', 0) + P('M174 74Q172 36 186 32Q198 38 206 36T226 32Q240 36 238 74Z', HAT, 3.4) + P('M226 33Q240 36 238 74H224Q230 52 226 33Z', '#b81f3e', 0) + P('M173 62H239L240 75H172Z', '#ffe04a', 2.8) + P('M146 78Q150 68 172 72Q206 80 240 72Q262 68 266 78Q250 92 206 90T146 78Z', HAT, 3.4))
    // the Maltese Canary, no longer stolen
    + limb('M246 170Q276 160 274 132', 9, COAT) + E(274, 126, 8, 7, FUR, 3) + G('translate(275 104)', P('M-12 6 -26 12-14 14Z', '#ffc21f', 2.6) + P('M-14 8Q-14-14 2-16Q16-16 15-2Q15 16 0 17Q-12 17-14 8Z', '#ffe833', 3) + P('M-10 4Q-2 2 2 6Q-2 13-9 11Z', '#ffc21f', 2.2) + E(5, -6, 2.6, 3, INK, 0) + P('M13-6 24-3 14 2Z', '#ff7a2e', 2.4)) + L('M303 84V68L315 65V80', INK, 2.8) + E(300, 85, 3.6, 2.8, INK, 0) + E(312, 81, 3.6, 2.8, INK, 0)
    + cat(88, 143, 1, '#ff9a2b', 'scale(-1 1)'),
} satisfies Scene;
