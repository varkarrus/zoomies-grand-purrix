// Paper and print: parcel board, exercise books, the morning news, wax crayon, tomb walls, wave paper, Christmas paper, posters.
import type { Hex } from '../../core/types.ts';
import { S, inkOf, lch, lift, lum, mix, shade, soften, tint, tone, type Family, type Paint, type Painter, type Pts } from './kit.ts';
import { crack } from './common.ts';
import { catFace, letters, motif, scribble, textWidth, type Motif } from './motifs.ts';

/** Zig-zag from (x0, y0) to (x1, y1), like a careless tear. */
function tear(p: Painter, x0: number, y0: number, x1: number, y1: number, rough = 5): Pts {
  const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / 9)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l, o: Pts = [x0, y0];
  for (let k = 1; k < n; k++) { const t = (k + p.r.range(-0.3, 0.3)) / n, d = p.r.range(-rough, rough); o.push(x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d); }
  return o;
}

/** Parcel board, fluted along V, in sheets. Extras on request: color2 = printed marks, color3 = the corrugation, laid bare where somebody has been at it. */
const cardboard: Paint = (p, color, color2, color3) => {
  const r = p.r, ink = inkOf(color, 0.42);
  p.ground(color);
  p.scatter(7).forEach(([x, y], k) => { const l = r.range(70, 120); p.brush(x - l, y, x + l, y + r.range(-10, 10), r.range(40, 74)).fill(k % 3 ? tint(color, 0.07) : tone(color, -0.012, 0.012, -4), 0.8); });
  // the flutes show through as faint ribs, regular as a comb: that is what tells board from wood. The light only catches them here and there
  for (let k = 0; k < 32; k++) p.stripe(k * 16 + 3, 5, true, 0.5); p.fill(shade(color, 0.03));
  for (let k = 0; k < 32; k++) for (let y = r.range(0, 90); y < S; y += r.range(70, 200)) { const l = r.range(50, 170); p.line(k * 16 + 9.5, y, k * 16 + 9.5, y + l, { w: 2.6, vary: 0.3, wob: 0.3, taper: 34, tip: 0.05 }); y += l; } p.fill(tint(color, 0.13));
  for (let k = 0; k < 32; k++) if (r.chance(0.6)) { const y = r.range(0, S), l = r.range(60, 170); p.line(k * 16 + 14, y, k * 16 + 14, y + l, { w: 1.7, vary: 0.3, wob: 0.3, taper: 34, tip: 0.05 }); } p.fill(shade(color, 0.085));
  for (const [x, y] of p.scatter(70)) { const a = r.range(-0.5, 0.5) + (r.chance(0.3) ? 1.4 : 0), l = r.range(4, 11); p.curve([x, y, x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + r.range(-1.5, 1.5), x + Math.cos(a) * l, y + Math.sin(a) * l], { w: 1.5, taper: 4, tip: 0.3 }); } p.fill(shade(color, 0.15)); // straw in the pulp
  for (const [x, y] of p.scatter(40)) { const a = r.range(-0.5, 0.5), l = r.range(3, 9); p.line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, { w: 1.6, taper: 3, tip: 0.3 }); } p.fill(tint(color, 0.42));
  for (const [x, y] of p.scatter(9)) { const w = r.range(5, 13); p.area(p.blob(x, y, w, w * 0.36, 0.34, 8, r.range(-0.4, 0.4))); } p.fill(tint(color, 0.22), 0.85); // rubbed spots
  // where one sheet ends and the next begins
  p.across(352, { w: 3.6, vary: 0.5, wob: 1.4, gap: 0.16 }).fill(shade(color, 0.24)); p.across(355.6, { w: 2.4, gap: 0.6, gapLen: 24, wob: 1.2 }).fill(tint(color, 0.45));
  for (const [x, y] of p.scatter(6)) { const w = r.range(9, 20), a = r.range(-0.6, 0.6); p.curve([x - w, y - a * w, x, y + w * 0.24, x + w, y + a * w], { w: 2.4, taper: 14, tip: 0.1 }).fill(shade(color, 0.17)); p.curve([x - w * 0.7, y - a * w * 0.7 + 4, x, y + w * 0.24 + 4, x + w * 0.7, y + a * w * 0.7 + 4], { w: 2, taper: 12, tip: 0.1 }).fill(tint(color, 0.36)); } // dents
  if (color3) {
    const x = 330, y = 74, o = [...tear(p, x, y, x + 132, y - 12, 4), ...tear(p, x + 132, y - 12, x + 142, y + 44, 4), ...tear(p, x + 142, y + 44, x + 14, y + 58, 5), ...tear(p, x + 14, y + 58, x, y, 4)];
    p.area(o).fill(color3); p.inside(o, () => { for (let k = -1; k < 20; k++) p.stripe(x + 6 + k * 8, 4, true, 0.4); p.fill(shade(color3, 0.24)); for (let k = -1; k < 20; k++) p.stripe(x + 3 + k * 8, 2, true, 0.3); p.fill(tint(color3, 0.4)); });
    p.ribbon(o, { w: 2.4, vary: 0.5 }, true).fill(ink); p.lit(o.map((v, i) => v + (i % 2 ? 3 : 2)), { w: 2.4, gap: 0.8 }, 1, 0.9).fill(tint(color, 0.6));
    for (let k = 0; k < 4; k++) p.curve([84 + k * 13, 426 + k * 3, 92 + k * 13, 452, 90 + k * 13, 484 + r.range(-6, 6)], { w: 3, taper: 20, tip: 0.05 }); p.fill(shade(color, 0.26));
  }
  if (!color2) return;
  const c = mix(color2, color, 0.12);
  for (const x of [66, 116]) motif(p, 'arrow', x, 88, 27, { fill: c }); p.line(34, 130, 148, 129, { w: 7, wob: 1, tip: 0.8 }).fill(c); letters(p, 'THIS SIDE UP', 91, 140, 14, { color: c, align: 'center', weight: 0.2 });
  p.at(300, 246, 130, -0.09, 1, () => { p.ribbon(p.slab(-92, -28, 184, 58, 6, 1.5), { w: 5, gap: 0.5, gapLen: 9 }, true).fill(c); letters(p, 'FRAGILE-ISH', 0, -14, 27, { color: c, align: 'center', weight: 0.21, narrow: 0.9 }); });
  p.at(404, 440, 90, 0.05, 1, () => { letters(p, 'LIVE CAT?', -64, -30, 15, { color: c, weight: 0.19 }); ['YES', 'NO', 'BOTH'].forEach((t, i) => { p.ribbon(p.slab(-64 + i * 48, -2, 13, 13, 1, 0.8), { w: 2.4 }, true); p.fill(c); letters(p, t, -47 + i * 48, 0, 9.5, { color: c, weight: 0.18, narrow: 0.86 }); }); p.line(35, -1, 46, 11, { w: 3 }).line(46, -3, 34, 12, { w: 3 }).fill(c); });
};

/** Good drawing paper: tooth, a few fibres, and the maker's watermark for whoever holds it to the light. */
const paper: Paint = (p, color) => {
  const r = p.r, f = 1 + 2.2 * Math.max(0, Math.min(1, (lum(color) - 0.82) / 0.16)); // in full sun white swallows everything, so white paper is drawn harder
  p.ground(color);
  p.scatter(9).forEach(([x, y], k) => { const l = r.range(80, 130), a = r.range(-0.3, 0.3); p.brush(x - l, y - a * l, x + l, y + a * l, r.range(50, 90)).fill(k % 2 ? lift(color, 0.022) : tone(color, -0.012 * f, 0.004 * f, k % 4 ? 4 : -4), 0.75); });
  for (const [x, y] of p.scatter(260, 3)) p.dot(x, y, r.range(1, 2.2), r.range(0.8, 1.5), 0.2, r.range(-0.4, 0.4)); p.fill(shade(color, 0.028 * f)); // tooth
  for (const [x, y] of p.scatter(44)) { const a = r.range(0, 6.28), l = r.range(6, 13), e = r.range(-0.35, 0.35); p.curve([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + e) * l * 2, y + Math.sin(a + e) * l * 2], { w: 1.5, taper: 6, tip: 0.2 }); } p.fill(shade(color, 0.09 * f)); // fibres
  for (const [x, y] of p.scatter(20)) p.dot(x, y, r.range(0.9, 1.7)); p.fill(shade(color, 0.16));
  const mark = shade(color, 0.01 + 0.02 * f);
  p.at(256, 236, 130, 0, 1, () => { p.ribbon(p.blob(0, 0, 92, 92, 0.01, 24), { w: 5 }, true).fill(mark); motif(p, 'face', 0, -6, 50, { fill: mark }); letters(p, 'PURRCHMENT', 0, 52, 13, { color: mark, align: 'center', weight: 0.2 }); });
  for (const q of [[30, 180, 150, 210, 290, 170], [300, 420, 400, 380, 500, 410], [360, 60, 380, 150, 350, 230], [60, 470, 130, 400, 230, 380]] as Pts[]) { p.ribbon(q, { w: 2.2 * Math.sqrt(f), vary: 0.6, taper: 50, tip: 0.05, wob: 2 }).fill(shade(color, 0.085 * f)); p.ribbon(q.map((v, i) => v + (i % 2 ? 3 : 1)), { w: 2, vary: 0.6, taper: 50, tip: 0.05, wob: 2 }).fill(lift(color, 0.1)); }
};

/** A page from somebody's exercise book. color2 = rules, color3 = margin. */
const notebook: Paint = (p, color, color2, color3) => {
  const rule = color2 ?? mix(color, lch(0.68, 0.1, 245), 0.6), margin = color3 ?? lch(0.68, 0.16, 20), pen = lch(0.42, 0.13, 268), red = margin, r = p.r;
  p.ground(color);
  for (const [x, y] of p.scatter(3)) p.brush(x - 120, y, x + 120, y + r.range(-16, 16), 80); p.fill(lift(color, 0.02), 0.7);
  for (let j = 0; j < 16; j++) p.across(j * 32 + 16, { w: 2.3, vary: 0.35, wob: 0.7, gap: 0.06 }); p.fill(rule);
  p.down(70, { w: 2.6, vary: 0.3, wob: 0.8 }).down(75.5, { w: 1.6, vary: 0.4, wob: 0.8 }).fill(margin);
  // homework
  letters(p, 'THINGS I DID TODAY', 92, 54, 19, { color: pen, weight: 0.13 });
  ['1. NAP', '2. NAP (AGAIN)', '3. ZOOMIES', '4. SAT ON THIS'].forEach((t, i) => letters(p, t.replace(/[()]/g, ''), 96, 118 + i * 32, 16, { color: pen, weight: 0.13, wonk: 0.6 })); p.line(92, 193, 214, 189, { w: 2.4 }).fill(pen);
  letters(p, 'A+', 418, 36, 34, { color: red, weight: 0.15, rot: -0.12 }); p.curve([402, 44, 432, 22, 482, 38, 486, 74, 442, 88, 404, 72], { w: 2.6, over: 14 }, true).fill(red);
  const line = (q: Pts, w = 2.5): Painter => p.curve(q, { w, vary: 0.4, taper: 5, tip: 0.4 });
  // a cat, front view, as drawn by a cat
  line([322, 236, 318, 196, 332, 214, 356, 211, 371, 192, 372, 232, 378, 256, 350, 276, 318, 262, 316, 238], 2.7); line([334, 238, 335, 246], 4); line([358, 237, 359, 245], 4); line([342, 252, 347, 257, 352, 252]); line([346, 257, 346, 263, 339, 266]); line([346, 263, 354, 266]);
  for (const s of [-1, 1]) for (const k of [0, 6]) line([347 + s * 20, 252 + k, 347 + s * 44, 248 + k * 2], 1.8); line([328, 272, 312, 320, 322, 352, 372, 352, 384, 318, 366, 272]); line([340, 352, 338, 326]); line([356, 352, 358, 326]); line([382, 340, 410, 338, 420, 312, 408, 300, 400, 312], 2.7); p.fill(pen);
  motif(p, 'fish', 210, 402, 32, { ink: pen, w: 2.4, rot: -0.1 }); motif(p, 'mouse', 440, 432, 26, { ink: pen, w: 2.3 }); motif(p, 'heart', 118, 398, 13, { ink: red, w: 2.6, rot: -0.2 }); motif(p, 'star', 150, 330, 14, { ink: pen, w: 2.2, rot: 0.2 });
  { // noughts and crosses, paws to move
    const x = 262, y = 432, q = 21; for (const k of [1, 2]) p.line(x + k * q, y, x + k * q + 1, y + 3 * q, { w: 2.2 }).line(x, y + k * q, x + 3 * q, y + k * q - 1, { w: 2.2 }); p.fill(pen);
    for (const [i, j] of [[0, 0], [1, 1], [2, 0]]) motif(p, 'paw', x + (i + 0.5) * q, y + (j + 0.5) * q, 7.5, { fill: pen }); for (const [i, j] of [[1, 0], [0, 2], [2, 2]]) motif(p, 'fish', x + (i + 0.5) * q, y + (j + 0.5) * q, 8.5, { ink: red, w: 2 });
  }
  p.hatch(36, 300, 9, 34, 6, -0.9, 1.571, { w: 2, taper: 6 }).fill(pen); letters(p, 'HI', 28, 108, 17, { color: pen, weight: 0.13, rot: -0.15 });
};

/** The Daily Mews, city edition. color2 = ink. */
const newspaper: Paint = (p, color, color2) => {
  const r = p.r, ink = color2 ?? mix(shade(color, 0.72, 1.2), lch(0.25, 0.03, 280), 0.5), grey = mix(color, ink, 0.55), col = (k: number): number => 15 + k * 122.5, W = 114;
  p.ground(color);
  for (const [x, y] of p.scatter(4)) p.brush(x - 100, y, x + 100, y + r.range(-8, 8), 70); p.fill(shade(color, 0.035), 0.9);
  const text = (k: number, y: number, lines: number, span = 1): void => scribble(p, col(k), y, W + (span - 1) * 122.5, lines, 7.6, grey, 0.33), head = (t: string, k: number, y: number, h: number, span = 1): void => { const w = W + (span - 1) * 122.5; letters(p, t, col(k), y, h, { color: ink, weight: 0.2, wonk: 0.12, narrow: Math.min(1, w / textWidth(t, h)) }); };
  const rule = (y: number, w: number, x0 = 12, x1 = 500): void => { p.line(x0, y, x1, y, { w, vary: 0.25, wob: 0.7, tip: 0.7 }).fill(ink); };
  letters(p, 'THE DAILY MEWS', 256, 16, 45, { color: ink, align: 'center', weight: 0.21, wonk: 0.12, narrow: 0.94 });
  rule(73, 3.4); rule(77.5, 1.4); letters(p, 'LIFE NO. 9', 16, 83, 8, { color: ink, weight: 0.15, wonk: 0.1 }); letters(p, 'ALL THE NEWS THAT FITS, SITS', 256, 83, 8, { color: ink, align: 'center', weight: 0.15, wonk: 0.1 }); letters(p, 'ONE SARDINE', 428, 83, 8, { color: ink, weight: 0.15, wonk: 0.1, narrow: 0.94 }); rule(96, 1.6);
  head('LASER DOT STILL AT LARGE', 0, 104, 25, 4); head("POLICE: 'IT WAS RIGHT THERE'", 0, 137, 11, 3); rule(154, 1.2);
  text(0, 163, 21); text(3, 163, 12);
  // the photograph
  const x0 = col(1), y0 = 162, w = 2 * 122.5 - 8.5, h = 138, box = p.slab(x0, y0, w, h, 1, 0.8);
  p.area(box).fill(mix(color, ink, 0.3)); p.inside(box, () => {
    for (let j = 0; j < 22; j++) for (let i = 0; i < 38; i++) { const x = x0 + i * 6.4 + (j % 2) * 3.2, y = y0 + j * 6.4, d = Math.hypot(x - x0 - w * 0.5, (y - y0 - h * 0.42) * 1.3) / 150; p.dot(x, y, 0.7 + 2 * Math.min(1, d)); } p.fill(mix(color, ink, 0.72)); // halftone
    p.area([x0, y0 + h, x0, y0 + h * 0.8, x0 + w, y0 + h * 0.76, x0 + w, y0 + h]).fill(mix(color, ink, 0.6));
    motif(p, 'loaf', x0 + w * 0.5, y0 + h * 0.62, 74, { fill: mix(color, ink, 0.16), ink, w: 3 }); catFace(p, x0 + w * 0.5, y0 + h * 0.34, 40, { fur: mix(color, ink, 0.12), ink, mood: 'smug', stripes: mix(color, ink, 0.5), w: 3 }); p.dot(x0 + w * 0.86, y0 + h * 0.24, 6).fill(tint(color, 0.6));
  }); p.ribbon(box, { w: 2.2 }, true).fill(ink); scribble(p, x0, y0 + h + 9, w, 1, 7, grey, 0.33); text(1, 318, 1, 2);
  rule(330, 1.6);
  head('SUNNY SPOT', 3, 262, 15); head('MOVING EAST', 3, 281, 12); motif(p, 'sun', col(3) + 57, 311, 13, { fill: ink });
  head('VASE: AN OBITUARY', 0, 338, 13); text(0, 359, 9); head('BIRDS: ARE THEY MOCKING YOU?', 1, 338, 14, 2); text(1, 361, 9); text(2, 361, 9);
  { const x = col(3), y = 338, b = p.slab(x, y, W, 92, 2, 1); p.area(b).fill(ink); letters(p, 'TUNA!', x + W / 2, y + 9, 25, { color: color, align: 'center', weight: 0.22, wonk: 0.3, narrow: 0.95 }); motif(p, 'fish', x + W / 2, y + 54, 27, { fill: color }); letters(p, '2 FOR 1 MEOW', x + W / 2, y + 74, 9, { color: color, align: 'center', weight: 0.17, narrow: 0.95 }); }
  rule(437, 1.6); head('DOOR OPEN. CLOSED. OPEN.', 0, 445, 13, 2); text(0, 466, 5); text(1, 466, 5);
  { const x = col(2), y = 444, q = 8.2; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if ((i * 3 + j * 5) % 7 < 2) p.box(x + i * q, y + j * q, q, q); p.fill(ink); for (let k = 0; k <= 7; k++) p.line(x + k * q, y, x + k * q, y + 7 * q, { w: 1.2, tip: 0.8 }).line(x, y + k * q, x + 7 * q, y + k * q, { w: 1.2, tip: 0.8 }); p.fill(ink); scribble(p, x + 64, y + 5, 48, 7, 7.6, grey, 0.33); } // the crossword: all answers are FISH
  head('LOST: HUMAN', 3, 445, 14); text(3, 466, 5);
  p.stripe(-0.8, 1.6, true, 0.3).stripe(-0.8, 1.6, false, 0.3).fill(mix(color, ink, 0.35)); // where one sheet meets the next
  p.across(256, { w: 1.8, gap: 0.8, gapLen: 20 }).fill(mix(color, ink, 0.22)); p.across(258, { w: 1.6, gap: 0.8, gapLen: 20 }).fill(tint(color, 0.6)); // folded in half
};

/** Wax crayon: scribbled back and forth, patch over patch, the paper grinning through. color2 = the paper. */
const crayon: Paint = (p, color, color2) => {
  const r = p.r, sheet = color2 ?? tint(mix(color, lch(0.96, 0.02, 85), 0.8), 0.2), thin = mix(color, sheet, 0.34);
  p.ground(thin);
  /** One patch, coloured in without lifting the crayon. */
  const patch = (x: number, y: number, a: number, len: number, n: number, w: number, step: number, c: Hex, alpha: number): void => {
    const turn: Pts = [], ux = Math.cos(a), uy = Math.sin(a);
    for (let k = 0; k < n; k++) { const v = (k - n / 2) * step, e = (k % 2 ? 0.5 : -0.5) * len * r.range(0.78, 1.16) * (1 - 0.35 * (2 * k / n - 1) ** 2); turn.push(x + ux * e - uy * v, y + uy * e + ux * v); }
    p.ribbon(soften(turn, 3), { w, vary: 0.4, wob: 1.6, wave: 26, taper: 12, tip: 0.6 }).fill(c, alpha);
  };
  const tones = [color, tone(color, -0.018, 0.012, 3), tint(color, 0.06), color, shade(color, 0.05), tone(color, 0.012, 0.01, -3)], lean = (k: number): number => -0.86 + r.range(-0.22, 0.22) + (k % 5 === 4 ? 1.5 : 0);
  p.scatter(17, 5).forEach(([x, y], k) => patch(x, y, lean(k), r.range(170, 230), r.int(10, 14), 12.5, 13.5, tones[k % 6], 0.92));
  p.scatter(17, 5).forEach(([x, y], k) => patch(x, y, lean(k + 2), r.range(130, 200), r.int(8, 13), 9, 12.5, tones[(k + 1) % 6], 0.95));
  p.scatter(8, 5).forEach(([x, y]) => patch(x, y, -0.8 + r.range(-0.3, 0.3), r.range(80, 150), r.int(6, 9), 4.5, 10.5, shade(color, 0.12), 0.5));
  // the grain of the paper, which the wax jumps over
  for (let i = 0; i < 62; i++) { const x = r.range(0, S), y = r.range(0, S), R = r.range(12, 34); for (let k = r.int(4, 13); k > 0; k--) { const u = x + r.range(-R, R), v = y + r.range(-R, R), a = -0.86 + r.range(-0.3, 0.3), l = r.range(1.5, 6); p.line(u, v, u + Math.cos(a) * l, v + Math.sin(a) * l, { w: r.range(1.3, 3), vary: 0.7, taper: 2, tip: 0.4 }); } } p.fill(mix(sheet, color, 0.1), 0.8);
  for (const [x, y] of p.scatter(30)) p.dot(x, y, r.range(1, 2.4)); p.fill(shade(color, 0.22)); // crumbs
};

/** Tomb wall: gods with whiskers, in registers. color2 = carving, color3 = paint. */
const hieroglyphs: Paint = (p, color, color2, color3) => {
  const r = p.r, cut = color2 ?? shade(color, 0.42), lip = tint(color, 0.5), red = color3 ?? lch(0.58, 0.13, 38), blue = tone(red, -0.02, -0.3, 160), gold = lch(0.78, 0.12, 82);
  p.ground(color);
  for (const [x, y] of p.scatter(5)) p.brush(x - 110, y, x + 110, y + r.range(-10, 10), 60); p.fill(tint(color, 0.1), 0.9); for (const [x, y] of p.scatter(4)) p.brush(x - 90, y, x + 90, y + r.range(-10, 10), 40); p.fill(shade(color, 0.05));
  /** Sunk relief: the far lip of the cut catches the light. */
  const carve = (m: Motif, x: number, y: number, q: number, o: { rot?: number; flip?: boolean; fill?: Hex } = {}): void => { const d = Math.min(3, 1 + q * 0.03); motif(p, m, x + d, y + d * 1.2, q, { fill: lip, rot: o.rot, flip: o.flip }); motif(p, m, x, y, q, { fill: o.fill ?? cut, rot: o.rot, flip: o.flip }); if (o.fill) motif(p, m, x, y, q, { ink: cut, w: Math.min(3, 1.4 + q * 0.02), rot: o.rot, flip: o.flip }); };
  const rule = (y: number, w = 4): void => { p.across(y + w * 0.6, { w: 2, gap: 0.6 }).fill(lip); p.across(y, { w, vary: 0.4, wob: 1 }).fill(cut); };
  const signs: Motif[] = ['ankh', 'udjat', 'ibis', 'asp', 'scarab', 'reed', 'basket', 'sun', 'hand', 'lotus', 'fish', 'mouse', 'paw', 'reed'];
  const row = (x0: number, x1: number, y: number, q: number, down = false): void => { const n = Math.round((x1 - x0) / (q * 2.3)), deck = p.deal(signs, n); for (let i = 0; i < n; i++) { const t = x0 + ((i + 0.5) * (x1 - x0)) / n; carve(deck[i], down ? y : t, down ? t : y, q * (deck[i] === 'reed' || deck[i] === 'ankh' ? 1.08 : 0.92), { fill: deck[i] === 'sun' ? red : undefined }); } };
  // a frieze of lotus and bud
  rule(3); rule(31); for (let i = 0; i < 16; i++) { if (i % 2) carve('lotus', i * 32 + 16, 17.5, 10.5, { fill: blue }); else carve('drop', i * 32 + 16, 17, 7, { fill: red }); }
  // the large register: she receives a fish
  for (const x of [118, 374]) {
    const f = x < 256, s = f ? 1 : -1;
    carve('sun', x + s * 14, 74, 36, { fill: red });
    carve('bastet', x, 160, 78, { flip: !f, fill: f ? shade(blue, 0.2) : shade(gold, 0.06) });
    const n = (u: number, v: number): [number, number] => [x + s * u * 78, 160 + v * 78]; for (const [k, c] of [[0, gold], [1, red], [2, gold]] as [number, Hex][]) p.curve([...n(-0.13, -0.3 + k * 0.075), ...n(0.1, -0.2 + k * 0.075), ...n(0.33, -0.28 + k * 0.075)], { w: 5, taper: 3, tip: 0.6 }).fill(c); // collar
    p.dot(...n(0.38, -0.6), 3.6, 4.6).fill(tint(gold, 0.5)); p.box(x - 80, 238, 160, 8).fill(cut);
  }
  carve('basket', 246, 214, 34, { fill: gold }); carve('fish', 246, 186, 30, { fill: blue }); carve('fish', 250, 166, 26, { flip: true, fill: red }); // offerings
  for (const [x, a, b] of [[210, 52, 150], [284, 52, 150], [28, 52, 232], [476, 52, 232]]) { p.line(x - 14, a, x - 14, b, { w: 2.2 }).line(x + 14, a, x + 14, b, { w: 2.2 }).fill(cut); row(a, b, x, 11.5, true); }
  rule(252, 5); rule(262, 2.6);
  // two lines of scripture
  row(0, S, 288, 15); rule(310, 2.4); row(0, S, 335, 15);
  { const c = p.slab(150, 270, 118, 36, 17, 1); p.ribbon(c, { w: 3.4 }, true).fill(red); } // a royal name
  rule(360, 2.6); rule(369, 5);
  // the procession
  for (let i = 0; i < 4; i++) { const x = 60 + i * 118, big = i !== 2; carve('walk', x, 440, big ? 50 : 34, { fill: [shade(blue, 0.18), shade(gold, 0.08), red, shade(cut, -0.1)][i] }); if (big) carve(i === 1 ? 'ankh' : 'reed', x + 69, 432, 21); }
  carve('mouse', 478, 474, 20, { fill: gold }); rule(496, 5);
  // three thousand years
  for (const q of [[340, 250, 372, 300, 352, 356, 392, 412], [6, 380, 40, 410, 28, 470]] as Pts[]) { crack(p, q.map((v) => v + 2), 3, lip, 0); crack(p, q, 3, shade(cut, 0.3), 2); }
  const face = (x: number, y: number): boolean => Math.min(Math.hypot(x - 146, y - 118), Math.hypot(x - 366, y - 118)) < 66; // nobody would dare
  for (const [x, y] of p.scatter(11)) if (!face(x, y)) p.area(p.blob(x, y, r.range(7, 17), r.range(5, 11), 0.32, 7)); p.fill(mix(color, cut, 0.12)); for (const [x, y] of p.scatter(10)) if (!face(x, y)) p.brush(x - 40, y, x + 40, y + r.range(-6, 6), 20); p.fill(color, 0.55);
};

/** Seigaiha, "blue sea and waves". Crests toward +V. One of them is not a wave. color3 = gilded waves. */
const waves: Paint = (p, color, color2, color3) => {
  const line = color2 ?? tint(color, 0.8), gilt = color3 ?? lch(0.82, 0.12, 85), n = 4, R = S / n / 2, rows = 16, H = S / rows, tones = [color, tone(color, 0.028, 0, -6), tone(color, -0.032, 0, 8), color], g = p.ctx;
  p.ground(color);
  // rows overlap upward, so the sheet is painted upside down
  g.save(); g.translate(0, S); g.scale(1, -1);
  p.courses(rows, R + 26, (j) => {
    for (let i = 0; i < n; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * 2 * R, y = j * H, k = (i * 3 + j * 5) % 16, gold = k === 7, cat = i === 1 && j === 6, c = tones[(i + j * 3) % 4], hi = gold ? gilt : line;
      if (cat) { for (const s of [-1, 1]) p.area(soften([x + s * 58, y + 16, x + s * 54, y + 74, x + s * 48, y + 78, x + s * 14, y + 56, x + s * 20, y + 40], 3)); p.fill(line); for (const s of [-1, 1]) p.area([x + s * 49, y + 36, x + s * 48, y + 67, x + s * 24, y + 52]); p.fill(c); }
      for (const [q, f] of [[R + 1.5, hi], [R - 3.5, c], [R - 14, hi], [R - 18.5, c], [R - 29, hi], [R - 33, c], [R - 43, hi], [R - 47, c]] as [number, Hex][]) if (!cat || q > R - 20) { const o: Pts = []; for (let t = 0; t <= 24; t++) o.push(x + Math.cos((t / 24) * Math.PI) * q, y + Math.sin((t / 24) * Math.PI) * (q + (p.wander(t / 4, (i * 40 + j * 7) & 255) - 0.5) * 1.6)); p.area(o).fill(f); }
      if (cat) { for (const s of [-1, 1]) p.curve([x + s * 31, y + 33, x + s * 22, y + 27.5, x + s * 13, y + 33], { w: 3.6, taper: 5 }); p.area([x - 4.5, y + 27, x + 4.5, y + 27, x, y + 22]); for (const s of [-1, 1]) for (const v of [0, 5]) p.line(x + s * 34, y + 22 + v, x + s * 47, y + 21 + v * 1.5, { w: 1.8 }); p.fill(line); }
    }
  });
  g.restore();
};

/** Christmas paper. color2 and color3 = print. */
const giftwrap: Paint = (p, color, color2, color3) => {
  const r = p.r, a = color2 ?? lch(0.96, 0.025, 88), b = color3 ?? lch(0.52, 0.11, 150), ink = inkOf(color, 0.5), gold = lch(0.84, 0.13, 86), red = mix(color, lch(0.6, 0.2, 25), 0.75), nap = tint(a, 0.5);
  p.ground(color);
  for (let i = 0; i < 4; i++) p.stripe(i * 128, 64, true, 1); p.fill(tint(color, 0.06)); // foil stripe
  const hat = (x: number, y: number, q: number, rot: number): void => p.at(x, y, q * 2, rot, q, () => { const o = 0.1; p.area(soften([-0.62 - o, 0.1, -0.5 - o, -0.4, -0.1, -0.95 - o, 0.5, -1.0 - o, 1.2 + o, -0.7, 1.2 + o, -0.2, 0.74, -0.24, 0.72 + o, 0.28 + o, 0, 0.26 + o, -0.72 - o, 0.28 + o], 3)).fill(ink); p.area(soften([-0.62, 0.1, -0.5, -0.4, -0.1, -0.95, 0.5, -1.0, 0.98, -0.55, 0.92, -0.42, 0.5, -0.62, 0.62, 0.1], 3)).fill(red); p.area(soften([-0.72, 0.28, -0.72, -0.02, 0, -0.08, 0.72, -0.02, 0.72, 0.28, 0, 0.24], 3)).fill(nap); p.area(soften([0.8, -0.62, 1.12, -0.62, 1.16, -0.32, 0.8, -0.28], 3)).fill(nap); });
  const prints: ((x: number, y: number) => void)[] = [
    (x, y) => { catFace(p, x, y + 8, 29, { fur: a, ink, mood: 'smug', w: 2.8 }); hat(x + 1, y - 13, 24, -0.05); },
    (x, y) => { motif(p, 'bell', x, y + 3, 26, { fill: gold, ink, w: 2.8, rot: 0.14 }); p.curve([x - 16, y - 6, x - 17, y + 6, x - 21, y + 14], { w: 4, taper: 7 }).fill(tint(gold, 0.6)); motif(p, 'bow', x + 3, y - 24, 14, { fill: b, ink, w: 2.4 }); },
    (x, y) => { motif(p, 'fish', x, y, 34, { fill: b, ink, w: 2.8, rot: -0.24 }); for (const k of [-9, 1, 11]) p.curve([x + k - 3, y - 9 - k * 0.24, x + k + 2, y - k * 0.24, x + k - 3, y + 9 - k * 0.24], { w: 3.6, taper: 5 }); p.fill(a); },
    (x, y) => { p.area(p.slab(x - 24, y - 12, 48, 38, 3, 1)).fill(ink); p.area(p.slab(x - 21.5, y - 9.5, 43, 33, 2, 1)).fill(b); p.box(x - 5, y - 9, 10, 32).box(x - 21, y + 2, 42, 8).fill(gold); motif(p, 'bow', x, y - 16, 17, { fill: gold, ink, w: 2.4 }); },
    (x, y) => { p.at(x, y, 60, 0.3, 1, () => { const c: Pts = [2, 32, 0, 0, -2, -14, -12, -26, -26, -20, -27, -8]; p.curve(c, { w: 15, vary: 0.05, tip: 0.8 }).fill(ink); p.curve(c, { w: 10, vary: 0.05, tip: 0.8 }).fill(a); for (const [u, v, q] of [[1.5, 25, 0], [0.6, 9, 0], [-1, -7, -0.4], [-13, -25, -1.4], [-26, -15, 0.6]]) { const e = Math.cos(q + 0.5) * 6, f = Math.sin(q + 0.5) * 6; p.line(u - e, v - f, u + e, v + f, { w: 6, tip: 0.8 }); } p.fill(red); }); }, // a cane for the batting of
    (x, y) => { for (const [q, s] of [[-0.75, 1], [0.75, -1]]) p.at(x, y + 6, 50, q, 1, () => { p.area([0, 4, -7, 0, -9, -9, -14, -14, -9, -19, -11, -29, 0, -36, 11, -29, 9, -19, 14, -14, 9, -9, 7, 0]).fill(lch(0.5, 0.11, 150)); p.line(0, 0, s, -30, { w: 2.2 }).fill(a); }); for (const [u, v] of [[-6, 8], [7, 9], [0, 0]]) { p.dot(x + u, y + v, 6.6).fill(ink); p.dot(x + u, y + v, 5).fill(red); p.dot(x + u - 1.6, y + v - 1.8, 1.5).fill(nap); } },
    (x, y) => { motif(p, 'mouse', x + 2, y + 4, 26, { fill: a, ink, w: 2.8 }); hat(x + 15, y - 9, 13, 0.3); },
    (x, y) => { motif(p, 'paw', x, y, 25, { fill: a, rot: -0.2 }); },
  ];
  const order = [0, 5, 2, 3, 4, 7, 1, 6, 2, 1, 0, 7, 3, 6, 4, 5];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) prints[order[j * 4 + i]](i * 128 + (j % 2 ? 96 : 32) + r.range(-4, 4), j * 128 + 62 + r.range(-4, 4));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2 ? 32 : 96), y = j * 128 + 62, k = (i + j * 2) % 4; if (k === 0) motif(p, 'spark', x, y, 13, { fill: gold }); else if (k === 1) for (let m = 0; m < 3; m++) p.line(x - Math.cos(m * 1.047) * 10, y - Math.sin(m * 1.047) * 10, x + Math.cos(m * 1.047) * 10, y + Math.sin(m * 1.047) * 10, { w: 3, tip: 0.6 }); else if (k === 2) motif(p, 'star', x, y, 10, { fill: gold, rot: 0.2 }); else p.dot(x - 7, y, 3.4).dot(x + 7, y - 3, 3.4).dot(x, y + 8, 3.4); p.fill(a); }
};

/** One bill: shadow, torn sheet, then whatever `print` puts on it. Local coordinates, (0, 0) at the top left. */
function bill(p: Painter, x: number, y: number, w: number, h: number, rot: number, sheet: Hex, wall: Hex, torn: [boolean, boolean, boolean, boolean], print: (ink: Hex) => void): void {
  p.at(x + w / 2, y + h / 2, Math.hypot(w, h) * 0.55, rot, 1, (r) => {
    const g = p.ctx; g.translate(-w / 2, -h / 2);
    const o: Pts = [], C: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h]];
    C.forEach(([cx, cy], i) => { if (!torn[i]) { o.push(cx + r.range(-1.5, 1.5), cy + r.range(-1.5, 1.5)); return; } const [px, py] = C[(i + 3) % 4], [qx, qy] = C[(i + 1) % 4], a = r.range(22, 46), b = r.range(20, 40), pl = Math.hypot(px - cx, py - cy), ql = Math.hypot(qx - cx, qy - cy); o.push(...tear(p, cx + ((px - cx) / pl) * a, cy + ((py - cy) / pl) * a, cx + ((qx - cx) / ql) * b, cy + ((qy - cy) / ql) * b, 4), cx + ((qx - cx) / ql) * b, cy + ((qy - cy) / ql) * b); });
    p.area(o.map((v, i) => v + (i % 2 ? 5 : 3))).fill(shade(wall, 0.34)); p.area(o).fill(tint(sheet, 0.7));
    const q = o.map((v, i) => { const m = i % 2 ? h / 2 : w / 2; return m + (v - m) * (1 - 2.4 / m); });
    p.area(q).fill(sheet); p.inside(q, () => {
      print(inkOf(sheet, 0.6));
      for (let k = 0; k < 2; k++) { const y0 = r.range(h * 0.36, h * 0.64), y1 = y0 + r.range(-16, 16); p.ribbon([-4, y0, w * 0.4, (y0 + y1) / 2 + r.range(-5, 5), w + 4, y1], { w: 2, vary: 0.6, gap: 0.5 }).fill(shade(sheet, 0.16)); p.ribbon([-4, y0 + 3, w * 0.4, (y0 + y1) / 2 + 3, w + 4, y1 + 3], { w: 1.8, vary: 0.6, gap: 0.8 }).fill(tint(sheet, 0.55)); } // paste wrinkles
    });
    p.ribbon(o, { w: 2.4, vary: 0.5, gap: 0.4 }, true).fill(inkOf(wall, 0.55));
  });
}

/** A hoarding, many posters deep. color = wall, color2 and color3 = main inks. */
const poster: Paint = (p, color, color2, color3) => {
  const r = p.r, a = color2 ?? lch(0.62, 0.19, 28), b = color3 ?? lch(0.5, 0.09, 215), cream = lch(0.94, 0.035, 88), night = shade(b, 0.52), sun = lch(0.84, 0.14, 85), pink = lch(0.8, 0.09, 5), ink = lch(0.27, 0.05, 330);
  p.ground(color);
  for (const [x, y] of p.scatter(6)) p.brush(x - 80, y, x + 80, y + r.range(-14, 14), 54); p.fill(tint(color, 0.1), 0.9);
  for (const [x, y] of p.scatter(16)) { const o = p.blob(x, y, r.range(12, 34), r.range(9, 22), 0.4, 8); p.area(o); } p.fill(mix(color, cream, 0.6)); // what is left of last year's bills
  for (const [x, y] of p.scatter(8)) p.area(p.blob(x, y, r.range(10, 26), r.range(8, 18), 0.4, 8)); p.fill(mix(color, a, 0.5));
  const put = (t: string, x: number, y: number, h: number, w: number, c: Hex, weight = 0.21, rot = 0): void => letters(p, t, x, y, h, { color: c, align: 'center', weight, rot, narrow: Math.min(1, w / textWidth(t, h)), wonk: 0.3 });
  bill(p, 336, 20, 170, 232, 0.035, night, color, [false, true, false, false], () => { // the film
    for (const s of [-1, 1]) { p.area(soften([85 + s * 14, 104, 85 + s * 40, 78, 85 + s * 70, 96, 85 + s * 42, 124], 5)).fill(sun); p.dot(85 + s * 42, 101, 7, 19, 0.04).fill(ink); } p.dot(85, 158, 17).fill(a); p.dot(85, 158, 9).fill(lch(0.9, 0.09, 40)); p.line(85, 158, 172, 126, { w: 3 }).fill(a);
    put('LASER', 85, 24, 36, 146, a, 0.22); put('THE MOVIE', 85, 184, 13, 120, cream); put('YOU CANNOT CATCH IT', 85, 206, 8.5, 140, cream, 0.16);
  });
  bill(p, 14, 6, 152, 216, -0.04, cream, color, [true, false, false, false], () => { // the lost human
    put('LOST', 76, 12, 38, 124, a, 0.24); p.area(p.slab(26, 60, 100, 84, 2, 1)).fill(mix(cream, b, 0.35)); p.area(soften([52, 144, 46, 122, 66, 114, 88, 114, 106, 122, 100, 144], 3)).fill(b); p.area(soften([58, 84, 58, 104, 76, 120, 94, 104, 94, 84, 76, 74], 4)).fill(lch(0.86, 0.06, 60)); p.area(soften([54, 96, 54, 74, 70, 65, 90, 66, 99, 76, 97, 96, 91, 84, 74, 82, 60, 86], 3)).fill(lch(0.45, 0.07, 50));
    p.dot(69, 95, 2.4).dot(84, 95, 2.4).fill(ink); p.curve([70, 107, 76, 104, 83, 107], { w: 2.4 }).curve([72, 95, 76, 101, 74, 102], { w: 1.8 }).fill(ink); put('HUMAN', 76, 152, 20, 110, ink); put("ANSWERS TO 'HEY'", 76, 177, 8.5, 118, ink, 0.17);
    for (let k = 0; k < 8; k++) if (k !== 3 && k !== 6) { p.box(4 + k * 18, 192, 17, 26); } p.fill(shade(cream, 0.05)); for (let k = 0; k < 8; k++) { p.line(3 + k * 18, 191, 3 + k * 18, 216, { w: 1.5 }); if (k !== 3 && k !== 6) p.line(12 + k * 18, 196, 12 + k * 18, 211, { w: 2.2, gap: 6, gapLen: 3 }); else p.box(4 + k * 18, 193, 17, 26); } p.fill(ink);
  });
  bill(p, 184, 42, 140, 188, 0.02, sun, color, [false, false, false, true], () => { // fish!
    for (let k = 0; k < 12; k += 2) { const e = (k / 12) * 6.283, f = ((k + 1) / 12) * 6.283; p.area([70, 92, 70 + Math.cos(e) * 200, 92 + Math.sin(e) * 200, 70 + Math.cos(f) * 200, 92 + Math.sin(f) * 200]); } p.fill(tint(sun, 0.42)); motif(p, 'fish', 70, 92, 56, { fill: b, ink, w: 3.4, rot: -0.2 }); put('FISH!', 70, 14, 34, 118, a, 0.26); put('IT IS FISH', 70, 146, 13, 100, ink); put('PIER 9', 70, 167, 9, 60, ink, 0.17);
  });
  bill(p, 178, 240, 164, 226, -0.03, pink, color, [false, false, true, false], () => { // the musical
    for (const s of [-1, 1]) p.area([82 + s * 92, -6, 82 + s * 60, -6, 82 - s * 34, 176, 82 + s * 40, 176]); p.fill(tint(pink, 0.5)); p.area([-4, 172, 170, 166, 170, 230, -4, 230]).fill(a); for (const [x, q] of [[36, 27], [82, 36], [128, 27]]) { motif(p, 'sit', x, 178 - q, q, { fill: ink }); p.box(x - q * 0.32, 178 - q * 2.42, q * 0.64, q * 0.42).box(x - q * 0.54, 178 - q * 2.03, q * 1.08, q * 0.12).fill(ink); } put('THE', 82, 9, 10, 40, ink); put('MEWSICAL', 82, 26, 27, 140, a, 0.23); put('9TH LIFE ON STAGE', 82, 181, 11, 140, cream); put('BRING YARN', 82, 198, 8.5, 90, cream, 0.17);
  });
  bill(p, 358, 264, 146, 214, 0.05, cream, color, [false, true, false, false], () => { // the candidate
    for (let k = 0; k < 5; k++) p.box(0, 128 + k * 18, 146, 9); p.fill(a); p.dot(73, 92, 48).fill(b); motif(p, 'bow', 73, 134, 20, { fill: a, ink, w: 3 }); catFace(p, 73, 92, 36, { fur: lch(0.95, 0.02, 80), ink, mood: 'smug', patch: lch(0.75, 0.13, 62), w: 3 }); put('VOTE', 73, 10, 24, 90, b, 0.24); p.area(p.slab(6, 154, 134, 50, 2, 1)).fill(b); put('MITTENS', 73, 160, 21, 118, cream, 0.22); put('MORE OPEN DOORS', 73, 189, 8.5, 118, cream, 0.17);
  });
  bill(p, 22, 246, 140, 198, 0.06, tint(b, 0.35), color, [false, false, false, false], () => { // the race
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) p.box(i * 12, 66 + j * 12, 12, 12); p.fill(ink); p.area([-4, 90, 146, 90, 146, 156, -4, 156]).fill(sun); for (const [x, y, l] of [[4, 104, 34], [10, 118, 24], [2, 134, 36]]) p.line(x, y, x + l, y, { w: 4 }); p.fill(a); motif(p, 'walk', 80, 122, 34, { fill: ink, rot: -0.12 }); put('GRAND', 70, 10, 23, 110, ink, 0.22); put('PURRIX', 70, 38, 23, 116, a, 0.24); put('TONIGHT', 70, 164, 14, 90, ink); put('ON ALL ROOFS', 70, 184, 8.5, 100, ink, 0.17);
  });
  bill(p, 264, 448, 100, 112, -0.09, a, color, [false, false, false, false], () => { for (let k = 0; k < 14; k += 2) { const e = (k / 14) * 6.283, f = ((k + 1) / 14) * 6.283; p.area([52, 62, 52 + Math.cos(e) * 120, 62 + Math.sin(e) * 120, 52 + Math.cos(f) * 120, 62 + Math.sin(f) * 120]); } p.fill(tint(a, 0.16)); motif(p, 'curl', 50, 56, 30, { fill: cream }); put('YOUR COUNTRY NEEDS YOU TO', 50, 9, 7.5, 88, cream, 0.17); put('NAP', 50, 82, 25, 66, cream, 0.26); });
  bill(p, 160, 456, 92, 108, 0.09, lch(0.86, 0.06, 78), color, [false, false, false, false], () => { put('WANTED', 46, 8, 14, 76, ink, 0.23); p.ribbon(p.slab(14, 28, 64, 46, 1, 1), { w: 2.4 }, true); p.fill(ink); for (const y of [38, 50, 62]) p.line(16, y, 76, y, { w: 1.4 }); p.fill(ink, 0.3); motif(p, 'mouse', 46, 55, 24, { fill: lch(0.7, 0.03, 300), ink, w: 2.6 }); put('DEAD OR ASLEEP', 46, 80, 7.5, 76, ink, 0.17); put('100 TREATS', 46, 92, 7.5, 60, a, 0.18); });
  for (const [x, y, s] of [[18, 18, -0.6], [160, 10, 0.7], [352, 236, -0.5], [326, 40, 0.8]]) p.at(x, y, 30, s, 1, () => p.area(p.slab(-15, -6, 30, 12, 1, 1)).fill(lch(0.92, 0.05, 90), 0.75)); // tape
  for (let k = 0; k < 4; k++) p.curve([296 + k * 13, 318 + k * 2, 288 + k * 13, 356, 292 + k * 13, 402 + r.range(-8, 8)], { w: 4.4, vary: 0.6, taper: 26, tip: 0.05 }); p.fill(mix(color, cream, 0.35)); // a review
};

export const print = {
  cardboard: { paint: cardboard },
  paper: { paint: paper },
  notebook: { paint: notebook, detail: 1.3 },
  newspaper: { paint: newspaper, detail: 1.4 },
  crayon: { paint: crayon },
  hieroglyphs: { paint: hieroglyphs, detail: 1.3 },
  waves: { paint: waves },
  giftwrap: { paint: giftwrap },
  poster: { paint: poster },
} satisfies Family;
