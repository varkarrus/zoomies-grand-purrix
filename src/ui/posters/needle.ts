// Needle Drop: the road goes round thirty-three times a minute, until a paw comes down on it.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const FUR = '#fff0da', PATCH = '#e89a5a', ROPE = '#f0b95a', CYAN = '#27d3d9', PINK = '#ff3dc4', FACE = '#ff6a5c', X = 172, Y = 158;
const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6.6) + L(d, c, w);
const ring = (r: number, c: string, w: number): string => E(X, Y, r, r * 0.27, 'none', 0).replace('/>', ` stroke="${c}" stroke-width="${w}"/>`);
/** One column of the equaliser. On this side it stands on the floor. */
const bar = (x: number, h: number): string => times(h, (i) => R(x, 116 - i * 11, 17, 8.500, i > 7 ? PINK : i > 4 ? '#ffcf33' : CYAN, 2.4));

export default {
  strip: 38,
  draw: () => R(-4, -4, 328, 190, '#4a1a9c', 0)
    + P('M66-6 -6 70V130L96-6ZM112-6 60 130H128L132-6ZM196-6 190 130H262L222-6ZM240-6 326 120V50L276-6Z', '#7a2fd8', 0)
    + times(4, (i) => bar(-6 + i * 21, [6, 10, 5, 8][i])) + times(4, (i) => bar(240 + i * 21, [7, 5, 10, 6][i]))
    // his jersey is what he is named after
    + P('M66 190Q62 98 110 86H198Q246 98 244 190Z', ROPE, 3.6) + L('M82 112Q154 122 230 112M94 98Q154 112 216 98', '#c98a34', 3)
    // the deck and the record
    + P('M-6 124H326V190H-6Z', '#2a1068') + E(X, Y + 9, 208, 56, '#ff8a2b', 3.4) + E(X, Y, 208, 56, '#2b2140', 3.6) + [194, 178, 162, 146, 130, 114, 98].map((r, i) => ring(r, i % 3 === 1 ? PINK : '#6a55a0', i % 3 === 1 ? 2.6 : 1.800)).join('')
    // the label is asleep; on the B-side it is not
    + G(`translate(${X} ${Y}) scale(1.15 .4)`, P('M-40-28-47-64-12-44ZM40-28 47-64 12-44Z', FACE, 4) + E(0, 0, 50, 46, FACE, 4) + L('M-30-8Q-20 6-10-8M10-8Q20 6 30-8', INK, 6) + E(0, 20, 7, 9, '#5c1236', 0)) + E(X, Y, 4, 2.6, '#e8eef2', 2.4)
    // DJ Scratchpost, one paw for the headphones, one for the road
    + limb('M94 104Q24 126 46 94L66 78', 17, ROPE) + limb('M208 104Q262 92 262 122', 18, ROPE) + L('M122 94 92 104.500M186 94 210 103', ROPE, 17.500) + L('M84 98l5 17M71 101l5 17M57 104l1 17M48 90l15 8M56 79l13 10M224 92l-1 18M241 94l-7 16M258 104l-15 8', '#c98a34', 2.600)
    + P('M96 56 92 2 124 22Q154 16 184 22L216 2 212 56Q212 100 154 101T96 56Z', FUR, 3.6) + P('M186 24 214 6 210 56Q206 74 194 78Q170 66 186 24Z', PATCH, 0) + L('M184 22 216 2 212 56', INK, 3.6) + P('M101 26 99 14 112 22ZM207 26 209 14 196 22Z', '#ff9fae', 0)
    + L('M95 58Q98 8 154 8T213 58', INK, 13) + L('M95 58Q98 8 154 8T213 58', CYAN, 6.500)
    + E(134, 58, 16, 16, '#fffdf4', 3.2) + E(178, 58, 16, 16, '#fffdf4', 3.2) + E(130, 64, 8.500, 9, '#3fae5a', 0) + E(174, 64, 8.500, 9, '#3fae5a', 0) + E(129.500, 65, 5, 7, INK, 0) + E(173.500, 65, 5, 7, INK, 0) + E(132, 62, 2, 2.2, '#fff', 0) + E(176, 62, 2, 2.2, '#fff', 0)
    + P('M117 58Q116 40 134 40T151 56Q134 50 117 58Z', '#f0d0ae', 3.2) + P('M161 50Q164 40 178 40T195 57Q178 46 161 50Z', '#c9763c', 3.2) + L('M118 38 146 42M166 32Q180 26 192 36', INK, 4)
    + P('M149 70H163L156 77Z', '#ff6f91', 2.8) + P('M130 80Q142 86 156 80Q174 88 190 72Q188 95 164 96Q138 96 130 80Z', '#7a1f50', 3) + P('M168 83 175 92 180 79Z', '#fff', 1.800) + P('M146 93Q156 85 170 95Q158 98 146 93Z', '#ff9fb4', 0) + L('M118 74 104 72M119 80 106 84', INK, 2.2)
    + E(90, 62, 15, 20, PINK, 3.6) + E(86, 60, 6, 11, '#ff9fe0', 0) + E(217, 62, 15, 20, PINK, 3.6) + E(222, 60, 6, 11, '#c01f94', 0) + P('M64 78Q58 62 72 56Q76 50 84 54Q94 52 95 60Q102 64 97 71Q100 80 90 82Q76 94 64 78Z', FUR, 3.2) + L('M86 61l8 1M87 70l9 1', INK, 2.6)
    + L('M306 98Q326 122 304 142', INK, 9) + L('M306 98Q326 122 304 142', '#f4f6ff', 4) + E(306, 98, 13, 9, '#dfe3f4', 3.2) + E(306, 97, 6, 4, CYAN, 2.4) + G('translate(299 147) rotate(-38)', R(-11, -6, 22, 11, '#ff4565', 3, 2))
    + G('translate(6 -16)', P('M232 150Q230 130 252 130T276 148Q276 164 266 162Q258 170 250 163Q240 168 232 150Z', FUR, 3.4) + L('M247 154v7M260 154v6', INK, 2.8) + L('M224 146 214 142M225 156 212 158M284 138 292 132', '#ffe14a', 3.6))
    + cat(66, 175, 1.5) + L('M4 146H18M-2 158H14M4 170H16', '#ffffff', 3.4),
} satisfies Scene;
