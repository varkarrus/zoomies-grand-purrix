// Behind the Scenes: tea with the stunt houses. No house was hurt, and all of them were very professional.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const limb = (d: string, w: number, c: string): string => L(d, INK, w + 6) + L(d, c, w);
const CAT = '#ffa65e', STRIPE = '#d9682e', HOUSE = '#8f97dc', SHADE = '#6d74bc', TEA = '#fff6e4';
const plaster = (x: number, y: number, r: number): string => G(`translate(${x} ${y}) rotate(${r})`, R(-10, -4, 20, 8, '#ffd9b0', 2.4, 4) + L('M-2-1V1M2-1V1', '#c98a5c', 1.8));
const tea = (x: number, y: number, c: string): string => L(`M${x + 8} ${y - 4}q9 0 7 7t-9 5`, INK, 6) + L(`M${x + 8} ${y - 4}q9 0 7 7t-9 5`, c, 2) + P(`M${x - 10} ${y - 9}H${x + 10}L${x + 8} ${y + 10}H${x - 8}Z`, c, 2.8) + L(`M${x - 4} ${y - 14}q-4-5 0-9M${x + 4} ${y - 14}q-4-5 0-9`, '#ffffff', 2.4);

export default {
  strip: 30,
  draw: () => R(-4, -4, 328, 190, '#1f7f8f', 0) + P(times(6, (i) => `M${120 + i * 38}-4H${124 + i * 38}V136H${120 + i * 38}Z`), '#1a6c7c', 0) + P('M-6 134H326V186H-6Z', '#f2c47e') + L('M-6 158H326M60 136 40 184M250 136 280 184M150 136V158', '#dba45c', 2.4)
    // the sky: canvas on battens, with a door in it
    + L('M88 40 122 140M88 90 112 140', INK, 9) + L('M88 40 122 140M88 90 112 140', '#c98a4e', 4) + P('M-6 6 84 20V136L-6 150Z', '#ffb08a', 3.4) + E(62, 44, 11, 12, '#fff3c8', 0) + P('M46 66Q44 58 52 58 54 50 62 53 70 52 71 60 80 60 78 68ZM-6 44Q0 34 10 38 20 38 20 48H-6Z', '#ffe0cc', 0) + P('M52 92 64 94V139L52 141ZM64 108 82 110V136L64 139Z', '#c98ab0', 0) + P('M84 20 91 18V138L84 136Z', '#e8b878', 3)
    + P('M12 78 44 81V142.500L12 147Z', '#fff9d8', 3) + P('M12 78-6 70V160L12 147Z', '#f08a64', 3) + E(6, 116, 2, 2.6, '#ffe45c', 2)
    // the light of the evening sun, four kilowatts
    + P('M214 26 60 134H262L240 34Z', '#fff3b0', 0).replace('/>', ' opacity=".34"/>') + L('M232-6V16', INK, 5) + G('translate(230 24) rotate(28)', P('M-14 14-26 24M14 14 26 24', 'none', 4) + R(-15, -14, 30, 28, '#3f4a66') + P('M-15 14H15L11 20H-11Z', '#fffbe0'))
    // a plank, for everybody
    + R(74, 144, 158, 9, '#c9743c') + R(86, 153, 22, 20, '#a85a30') + R(200, 153, 22, 20, '#a85a30')
    // the monster
    + limb('M88 142Q66 146 64 164Q64 172 72 170', 6, CAT) + P('M82 148Q74 104 108 98Q142 104 138 148Z', CAT, 3.4) + P('M96 146Q92 116 109 114Q126 116 124 146Z', '#ffe2c0', 0) + E(94, 149, 11, 8, CAT) + E(126, 149, 11, 8, CAT)
    + P('M76 78 72 38 98 56Q108 53 118 56L142 38 140 78Q140 106 108 106T76 78Z', CAT, 3.4) + P('M80 60 78 48 89 56ZM135 60 137 48 126 56Z', '#ff9fae', 0) + P('M104 54H112L110 67H106ZM93 57 100 55 101 65ZM123 57 116 55 115 65Z', STRIPE, 0) + L('M86 79Q93 70 100 79M116 79Q123 70 130 79', INK, 3.6) + P('M103 84H113L108 89Z', '#ff6f91', 2.4) + L('M98 92Q103 97 108 91Q113 97 118 92', INK, 2.8) + E(86, 88, 6, 4, '#ff8a6a', 0) + E(130, 88, 6, 4, '#ff8a6a', 0) + L('M78 82 62 78M78 87 62 90', INK, 2)
    // the tower block that fell over forty times today
    + limb('M168 150V166H158M192 150V166H182', 5, '#3f4a66') + G('rotate(-4 180 148)', R(154, 58, 54, 92, HOUSE, 3.4) + P('M196 60H206.500V148.500H196Z', SHADE, 0) + times(6, (i) => R(161 + (i % 3) * 15, 116 + Math.floor(i / 3) * 15, 9, 10, '#ffe9a8', 2)) + R(159, 72, 17, 18, '#fff9d8', 3) + R(182, 72, 17, 18, '#fff9d8', 3) + E(168, 83, 4, 5, INK, 0) + E(191, 83, 4, 5, INK, 0) + P('M158 71H177V77H158ZM181 71H200V77H181Z', SHADE, 2) + P('M168 98Q180 101 192 98Q190 110 180 110T168 98Z', '#5c2a5a', 2.8) + plaster(199, 104, -38)
      + P('M148 62Q146 26 181 25Q216 26 214 62Q181 54 148 62Z', '#ff4565', 3.4) + P('M172 26Q181 24 190 26L193 56Q181 54 169 56Z', '#fff6e4', 2.4) + P('M198 29Q214 38 214 62L206 60Q208 40 198 29Z', '#c02848', 0))
    + limb('M134 114Q150 108 158 116', 8, CAT) + limb('M84 114Q70 122 80 126', 8, CAT) + tea(76, 118, TEA) + limb('M206 118Q230 122 226 112', 5, '#3f4a66') + tea(226, 102, '#ffd23f')
    // the understudy
    + R(252, 118, 44, 42, '#ffd76a') + P('M244 120 274 94 304 120Z', '#e8604a') + P('M256 100Q274 86 292 100L286 108Q274 100 262 108Z', '#ffffff', 2.6) + E(265, 132, 3, 4, INK, 0) + E(283, 132, 3, 4, INK, 0) + L('M268 144Q274 149 280 144', INK, 2.8) + plaster(289, 146, 30) + limb('M264 162V172H256M284 162V172H276', 4, '#3f4a66')
    + cat(40, 172, 0.98, '#fff0dc', 'scale(-1 1)'),
} satisfies Scene;
