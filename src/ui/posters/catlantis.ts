// Catlantis: Marina, half cat, half fish, blows bubbles; whoever is in one stays dry on the way down. Noon above, and somebody asleep below.
import { cat, cloud, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const FUR = '#b4a6ff', SHADE = '#8570e0', FIN = '#2fd6a0', PINK = '#ff4fa3';
const wave = (y: number, c: string, step: number, off: number, w = 3): string => P(`M${off - step} ${y}${times(Math.ceil(340 / step) + 2, () => `q${step / 4}-7 ${step / 2} 0t${step / 2} 0`)}V190H-20Z`, c, w);
/** A bubble with a cat in it: the rim has all the colours soap has. */
const bubble = (x: number, y: number, r: number, who: string): string => E(x, y, r, r, '#ffffff40', 0) + who + E(x, y, r, r, 'none', r > 30 ? 3.4 : 2.6) + G(`translate(${x} ${y}) scale(${r / 44})`, L('M-38 6A38 38 0 0 1-8-37', '#ffffff', 5.5) + L('M2-38.500 7-38', '#ffffff', 5.5) + L('M38 6A38 38 0 0 1 6 38', '#ff9ad0', 5) + L('M-2 39A38 38 0 0 1-22 32', '#fff08a', 5));

/** Cheeks full of air. The middle of her head is at 0,0. */
const eye = (x: number, r: number): string => E(x, -5, r, r * 1.2, '#fff', 3) + E(x + r * 0.34, -3, r * 0.62, r * 0.84, '#2a7fb0', 0) + E(x + r * 0.4, -3, r * 0.42, r * 0.64, INK, 0) + E(x + r * 0.12, -7, r * 0.26, r * 0.3, '#fff', 0);
const head = P('M-37-14Q-46-36-44-56-24-52-8-34H12Q28-50 46-54 48-36 39-14Z', FUR, 3.6) + P('M-36-27Q-39-40-38-48-27-44-18-35ZM22-35Q32-44 40-46 41-38 38-27Z', '#ff8fc4', 0)
  + P('M-37-14Q-34-37 1-37T39-14Q56 0 50 20 40 38 16 36 0 40-16 36-42 38-50 20-54 0-37-14Z', FUR, 3.6) + P('M-37-14Q-54 0-50 20-42 38-16 36-34 28-34 10-36-6-29-27-35-22-37-14Z', SHADE, 0) + P('M-4-36 2-20 8-36ZM-17-34-11-21-7-36ZM12-36 16-21 22-33Z', SHADE, 0)
  + E(-22, 17, 12, 8, '#ff8fc4', 0) + E(37, 16, 9, 8, '#ff8fc4', 0) + eye(-11, 11) + eye(25, 10) + L('M-26-20Q-16-28-4-23M17-23Q28-28 37-20', INK, 3) + L('M-22-12-30-17M-23-7-31-8', INK, 2.8)
  + P('M4 9H16L10 15Z', '#ff5f8f', 2.4) + E(14, 24, 8, 7.5, '#ff5f8f', 3) + E(16, 24, 3.4, 3.6, '#7a1f4a', 0) + L('M-6 18Q-9 26-4 32M32 26Q32 31 27 34', '#6a54c8', 2.8) + L('M-40 8-60 4M-40 14-60 16', INK, 2.2)
  + P('M-31-46-26-35-15-34-23-26-21-15-31-21-41-15-39-26-47-34-36-35Z', '#ffd23f', 2.8);

const temple = R(-74, -9, 148, 12, '#cfe6e4', 4.5) + times(5, (i) => R(-64 + i * 28.500, -50, 14, 41, '#f4fffb', 4.5)) + R(-72, -60, 144, 11, '#f4fffb', 4.5) + P('M-78-60 0-92 78-60Z', '#f4fffb', 5) + P('M-46-65 0-84 46-65Z', '#ffb84a', 3.5);
/** Purrseidon has a city to look after. He wears it. */
const god = P('M-62 26-70-10-34 0H34L70-10 62 26Q70 60 64 90H-64Q-70 60-62 26Z', '#6fc4d4', 5) + P('M-44 48Q-24 40 0 48Q24 40 44 48Q58 58 48 90H-48Q-58 58-44 48Z', '#f4fffb', 4.5) + L('M-42 26Q-29 36-16 26M16 26Q29 36 42 26', INK, 5.5) + L('M-46 13-14 16M46 13 14 16', '#f4fffb', 7) + P('M-9 38H9L0 48Z', '#ff8f9c', 4) + temple;

export default {
  strip: 13,
  draw: () => R(-4, -4, 328, 190, '#2fb4f2', 0) + P('M-4 44Q80 34 170 46T324 42V120H-4Z', '#5fd0fa', 0) + P('M-4 78Q90 68 180 80T324 76V120H-4Z', '#a4ecff', 0) + E(14, 10, 46, 46, '#ffe98a', 0) + E(14, 10, 33, 33, '#fff36b', 0) + cloud(292, 28, 0.85, '#ffffff', 0) + cloud(150, 12, 0.5, '#ffffff', 0)
    // the sea, cut open
    + wave(104, '#1690cf', 60, -10, 3.4) + P('M-6 136Q80 124 170 138T326 130V190H-6Z', '#0f6db4', 0) + P('M120 190V152H138V140H150V190ZM248 190V146H262L272 134 282 146H296V136H312V190Z', '#1a83c4', 0) + P('M-6 190V174Q80 162 170 174T326 170V190Z', '#ffd98a', 3)
    // the half of her that is a fish
    + P('M36 92Q28 132 52 150Q76 170 112 158Q124 150 132 152L130 140Q100 146 88 128Q82 114 88 92Z', FIN, 3.4) + L('M46 134q7 6 14-1M60 146q7 5 13-2M62 128q7 6 13-1M78 152q7 4 12-4', '#a8ffd8', 2.8) + P('M124 146Q138 126 156 130Q150 142 152 148Q160 158 158 172Q138 170 124 156Z', '#ff6fb8', 3.2) + P('M36 94Q36 118 60 122Q86 120 88 92Z', FUR, 3) + P('M52 94Q52 110 64 112T78 94Z', '#f2f0ff', 0)
    + P('M-6 110Q90 100 170 108L326 112V172H-6Z', '#1690cf2e', 0)
    + G('translate(208 133) scale(.45)', god) + L('M242 130H250L242 139H250M252 112H262L252 123H262', '#ffffff', 3)
    // the wand
    + G('rotate(7 142 64)', E(142, 62, 21, 45, '#ffc4ec99', 0) + P('M128 40Q142 30 158 44Q152 60 162 78Q146 70 124 74Q134 58 128 40Z', '#8ff0ff99', 0) + L('M142 106V146', INK, 13) + L('M142 106V146', PINK, 7) + E(142, 62, 21, 45, 'none', 13) + `<ellipse cx="142" cy="62" rx="21" ry="45" fill="none" stroke="${PINK}" stroke-width="7"/>` + L('M125 44Q129 24 138 20', '#ffc4e4', 3))
    + L('M82 108Q104 128 132 126', INK, 18) + L('M82 108Q104 128 132 126', FUR, 12) + E(136, 124, 9, 8.5, FUR, 3) + L('M136 118V122M141 120V124', INK, 2)
    + G('translate(64 64)', head) + L('M91 82 112 72M94 89 116 87M91 96 108 102', '#ffffff', 3.2)
    + L('M8 107q8-5 16 0M100 105q9-5 18 0M168 114q7-5 14 0', '#e4fbff', 3)
    + bubble(222, 48, 42, cat(225, 64, 1.02)) + bubble(290, 90, 24, cat(292, 99, 0.58, '#c4cef0')) + E(268, 142, 7, 7, '#ffffff44', 2.4),
} satisfies Scene;
