// Fifty-Foot Kittens: everybody has seen where the red dot is. The house has seen it last.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6.4) + L(d, c, w);
const FUR = '#ffa65e', STRIPE = '#d9682e', HOUSE = '#8f97dc', SHADE = '#6d74bc', RED = '#ff1f3c', IRON = '#3f4a66';
/** A tower block with its lights on. */
const block = (x: number, y: number, w: number, c: string, lit: string, k: number): string => R(x, y, w, 190 - y, c) + times(Math.floor((w - 6) / 12) * 5, (i) => { const m = Math.floor((w - 6) / 12); return (i * 7 + k) % 5 ? R(x + 6 + (i % m) * 12, y + 8 + Math.floor(i / m) * 15, 7, 9, lit, 0) : ''; });
/** Somebody small who would not have missed this for anything. */
const fan = (x: number, y: number, c: string): string => L(`M${x - 4} ${y - 2}l-4-9M${x + 4} ${y - 2}l4-9`, INK, 5) + L(`M${x - 4} ${y - 2}l-4-9M${x + 4} ${y - 2}l4-9`, c, 2) + P(`M${x - 6} ${y + 9}V${y - 9}l4 3h4l4-3V${y + 9}Z`, c, 2.4) + E(x - 2.2, y - 2, 1.1, 1.4, INK, 0) + E(x + 2.4, y - 2, 1.1, 1.4, INK, 0);

export default {
  strip: 38,
  draw: () => R(-4, -4, 328, 190, '#d8327c', 0) + R(-4, 30, 328, 160, '#f4556f', 0) + R(-4, 64, 328, 130, '#ff8460', 0) + R(-4, 98, 328, 90, '#ffb45e', 0) + E(112, 78, 96, 96, '#ffd36a', 0) + E(112, 78, 82, 82, '#fff2b0', 0)
    + P('M-6 190V96H14V84H34V108H52V190ZM186 190V112H204V98H226V120H300V88H326V190Z', '#c0508c', 0)
    // the tail knows already
    + limb('M34 176Q0 150 16 112Q26 92 12 74', 15, FUR) + L('M8 128l15 5M14 102l13 4', STRIPE, 5)
    // body
    + P('M38 190Q36 132 74 122H158Q192 132 190 190Z', FUR, 3.6) + P('M84 190Q80 138 116 136Q150 138 146 190Z', '#ffe2c0', 0) + P('M40 160l18 4-20 7ZM188 158l-18 5 20 7Z', STRIPE, 0)
    // head
    + G('translate(-8 0)', P('M48 88 44 14 86 38Q112 32 140 38L180 10 180 88Q180 138 114 139T48 88Z', FUR, 3.8) + P('M55 52 53 28 72 40ZM172 50 172 25 153 39Z', '#ff9fae', 0) + P('M107 34H121L118 58H110ZM88 38 101 35 103 54ZM140 38 127 35 125 54ZM49 92 66 95 50 101ZM179 90 163 94 178 100Z', STRIPE, 0)
    + E(88, 84, 20, 22, '#fffbe8', 3.4) + E(140, 84, 20, 22, '#fffbe8', 3.4) + E(94, 81, 13.5, 17.500, '#5fd068', 0) + E(146, 81, 13.5, 17.500, '#5fd068', 0) + E(96, 79, 10.500, 15, INK, 0) + E(148, 79, 10.500, 15, INK, 0) + E(100, 72, 4, 5, '#fff', 0) + E(152, 72, 4, 5, '#fff', 0) + E(92, 90, 2.2, 2.6, '#fff', 0) + E(144, 90, 2.2, 2.6, '#fff', 0)
    + E(70, 110, 9, 5.500, '#ff8a6a', 0) + E(162, 110, 9, 5.500, '#ff8a6a', 0) + P('M108 104H124L116 112Z', '#ff6f91', 2.8) + P('M118 118Q119 132 127 131T132 118Z', '#ff7a94', 2.8) + L('M96 114Q106 124 116 114Q127 124 138 114', INK, 3.4) + L('M58 106 30 100M58 113 32 117M172 106 196 104M170 113 192 119', INK, 2.4))
    // the house, in the part of its life
    + G('translate(-6 0) rotate(6 268 170)', R(238, 50, 62, 140, HOUSE, 3.6) + P('M287 52H298.500V190H287Z', SHADE, 0) + times(6, (i) => R(245 + (i % 3) * 17, 136 + Math.floor(i / 3) * 18, 10, 12, '#ffe9a8', 2.2))
      + E(253, 82, 12, 14, '#fffbe8', 3.2) + E(283, 82, 12, 14, '#fffbe8', 3.2) + E(257.500, 76, 4, 5, INK, 0) + E(278.500, 76, 4, 5, INK, 0) + P('M254 112Q256 104 262 107T274 106T284 112Q286 124 270 124T254 112Z', '#5c2a5a', 3) + L('M259 122Q265 117 278 122', '#ff9fb4', 3)
      + P('M231 54Q230 16 269 15Q308 16 306 54Q269 44 231 54Z', '#ff4565', 3.6) + P('M259 16Q269 14 279 16L283 48Q269 45 255 48Z', '#fff6e4', 2.6) + P('M289 19Q306 28 306 54L297 51Q299 30 289 19Z', '#c02848', 0))
    + limb('M300 126Q318 118 312 96', 5.500, IRON)
    // the paw
    + limb('M168 150Q210 130 206 60', 25, FUR) + L('M200 108l17 3M203 88l14 2', STRIPE, 5) + P('M180 44Q172 28 184 24Q184 10 198 12Q210 4 218 15Q234 14 231 30Q240 44 228 54Q206 70 186 56Q180 52 180 44Z', FUR, 3.6) + E(206, 45, 10, 8, '#ff8fa4', 2.4) + E(190, 33, 4, 5, '#ff8fa4', 2.2) + E(201, 24, 4, 5, '#ff8fa4', 2.2) + E(213, 23, 4, 5, '#ff8fa4', 2.2) + E(223, 33, 4, 5, '#ff8fa4', 2.2)
    // the city, down there
    + block(-8, 118, 40, '#6a4fae', '#ffe58a', 1) + block(180, 140, 48, '#5a4298', '#ffe58a', 3) + block(32, 136, 30, '#5a4298', '#ffe58a', 0) + block(62, 142, 42, '#7a5cc0', '#ffe58a', 2) + G('translate(12 -2)', P('M64 140Q62 122 82 122T102 140Q102 148 94 147Q88 152 82 147Q76 152 71 147Q64 148 64 140Z', FUR, 3.4) + L('M77 139v7M88 139v7', INK, 2.8)) + times(3, (i) => fan(189 + i * 15, 133, ['#fff0dc', '#7fd6e0', '#ffd76a'][i])) + P('M-6 152H326V190H-6Z', '#46357e') + L('M-6 158H326', '#7a63c0', 3) + L('M8 178H300', '#ffd76a', 2.6, 'stroke-dasharray="14 12"')
    // the army has read the instructions this time
    + L('M160 146 266 60', RED, 3) + E(266, 60, 9, 9, '#ff1f3c55', 0) + E(266, 60, 5.500, 5.500, RED, 0) + E(264.500, 58.500, 1.800, 1.800, '#fff', 0)
    + L('M140 154 160 146', INK, 9) + L('M140 154 160 146', '#58b368', 3.6) + P('M122 157Q124 146 136 146T149 157Z', '#58b368', 3) + P('M108 157H158L163 165 156 173H112L104 165Z', '#3f8f58', 3) + times(4, (i) => E(117 + i * 11, 166, 3.6, 3.6, '#c8f0a8', 2))
    + cat(40, 175, 1.1),
} satisfies Scene;
