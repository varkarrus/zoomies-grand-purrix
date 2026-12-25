// Soft things: carpets, rope, woven and printed cloth, knitwear, yarn, leather, and the road at the end of everything.
import type { Hex } from '../../core/types.ts';
import { RAINBOW } from '../texinfo.ts';
import { S, bite, chroma, family, hue, inkOf, lch, lift, lum, mix, shade, soften, tint, tone, type Family, type Paint, type Painter, type Pen, type Pts, type Stamp } from './kit.ts';

/** Cut pile in neat rows, freshly vacuumed. color2 weaves in a trellis of small flowers (none if left out). */
const carpet: Paint = (p, color, color2) => {
  const r = p.r, g = bite(color);
  p.ground(color);
  // the pile lies one way, then the other
  p.stripe(24, S / 2, true, 4).fill(tint(color, 0.06));
  for (const [x, s] of [[24, 1], [24 + S / 2, -1]]) for (let y = 0; y < S; y += 10) p.line(x + s * 5, y, x - s * r.range(3, 12), y + r.range(-4, 4), { w: 6, taper: 8, tip: 0.2 }); p.fill(tint(color, 0.06));
  if (color2) {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * 128 + (j % 2 ? 96 : 32), y = j * 128 + 64;
      for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.785; p.dot(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 13.5, 8.5, 0.07, a); }
      p.dot(x + 64, y, 7, 7, 0.1).dot(x, y + 64, 7, 7, 0.1).dot(x + 32, y + 32, 4.5, 4.5, 0.1).dot(x - 32, y + 32, 4.5, 4.5, 0.1).dot(x + 32, y - 32, 4.5, 4.5, 0.1).dot(x - 32, y - 32, 4.5, 4.5, 0.1);
    }
    p.fill(color2);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) p.dot(i * 128 + (j % 2 ? 96 : 32), j * 128 + 64, 6, 6, 0.1); p.fill(color);
  }
  // rows of cut pile, leaning the way the vacuum cleaner went
  const ny = 22, nx = 30, qx = S / nx, qy = S / ny, kinds = Array.from({ length: nx * ny }, () => { const k = r.next(); return k < 0.6 ? 0 : k < 0.88 ? 1 : k < 0.95 ? 2 : 3; });
  const tufts = [-1, 1].map((lean) => [0, 1, 2, 3].map(() => p.capture(() => { const l = qy * r.range(0.24, 0.34), o = lean * r.range(2, 4.2); p.curve([-o, l, -o * 0.2, 0, o, -l], { w: 5, vary: 0.2, taper: 6, tip: 0.4, wob: 0.3 }); })));
  for (const [kind, c, alpha] of [[0, inkOf(color, 0.5), 0.12 * g], [1, inkOf(color, 0.5), 0.22 * g], [2, tint(color, 0.85), 0.32]] as [number, Hex, number][]) {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (kinds[j * nx + i] === kind) { const x = (i + (j % 2 ? 0.75 : 0.25)) * qx; p.stamp(r.pick(tufts[x > 24 && x < 24 + S / 2 ? 0 : 1]), x + r.range(-2, 2), (j + 0.5) * qy + r.range(-2, 2)); }
    p.fill(c, alpha);
  }
};

const KILIM_CAT = ['X.....X...', 'XX...XX...', 'XXXXXXX...', 'X.XXX.X...', 'XXXXXXX..X', '.XXXXX...X', '.XXXXX..XX', 'XXXXXXX.X.', 'XXXXXXXXX.', 'XX.X.XX...'];
const KILIM_FISH = ['X...XXX..', 'XX.XXXXX.', '.XXXXX.XX', 'XX.XXXXX.', 'X...XXX..'];

/** A kilim: bands of stepped diamonds, cats and fish, along U. */
const rug: Paint = (p, color, color2, color3) => {
  const r = p.r, b = color2 ?? tone(color, lum(color) > 0.5 ? -0.24 : 0.1, 0.1, 150), c = color3 ?? lch(0.8, 0.12, 85), cream = lch(0.93, 0.03, 85), dark = shade(mix(color, b, 0.3), 0.6), q = 8, N = 64;
  p.ground(color);
  /** One run of stitches: a small hand-woven rectangle. */
  const run = (x: number, y: number, w: number, h = 1): void => { p.area(p.slab(x * q - 0.4, y * q - 0.4, w * q + 0.8, h * q + 0.8, 1.6, 0.9)); };
  const sprite = (rows: string[], x: number, y: number, flip: boolean): void => rows.forEach((row, j) => { const t = flip ? [...row].reverse().join('') : row; for (const m of t.matchAll(/X+/g)) run(x + (m.index ?? 0), y + j, m[0].length); });
  const band = (y: number, h: number, col: Hex): void => { p.stripe(y * q, h * q, false, 1.1).fill(col); };
  const diamond = (x: number, y: number, R: number, col: Hex): void => { for (let j = -R; j <= R; j++) { const w = R - Math.abs(j); run(x - w, y + j, 2 * w + 1); } p.fill(col); };
  band(0, 2, dark); band(2, 2, c); band(4, 16, b);
  for (let i = 0; i < 4; i++) { const x = i * 16 + 7; diamond(x, 11.5, 7, cream); diamond(x, 11.5, 5, i % 2 ? c : color); diamond(x, 11.5, 2, dark); for (const y of [4.5, 18.5]) run(x + 7, y, 2); p.fill(cream); }
  band(20, 2, c); band(22, 2, dark); band(24, 2, cream);
  for (let i = 0; i < 16; i++) { run(i * 4, 26, 2); run(i * 4 + 1, 27, 2); run(i * 4 + 2, 28, 2); } p.fill(cream);
  for (let i = 0; i < 4; i++) sprite(KILIM_CAT, i * 16 + 1, 30.6, i % 2 === 1); p.fill(dark);
  for (let i = 0; i < 4; i++) for (const e of i % 2 ? [4, 8] : [1, 5]) run(i * 16 + 1 + e, 33.6, 1); p.fill(c); // eyes
  for (let i = 0; i < 4; i++) diamond(i * 16 + 13, 36, 2, i % 2 ? c : cream);
  for (let i = 0; i < 16; i++) { run(i * 4 + 2, 42, 2); run(i * 4 + 1, 43, 2); run(i * 4, 44, 2); } p.fill(cream);
  band(45, 2, cream); band(47, 2, dark); band(49, 11, c);
  for (let i = 0; i < 4; i++) sprite(KILIM_FISH, i * 16 + 3, 52, i % 2 === 0); p.fill(b);
  for (let i = 0; i < 4; i++) diamond(i * 16 + 15, 54, 2, color);
  band(60, 2, dark); band(62, 2, cream);
  // the weave: thin broken weft lines, and the odd thread that got away
  for (let y = 1; y < N; y++) { const k = y % 2 ? 2 : 1; for (let i = 0; i < k; i++) { const x = r.range(0, S); p.line(x, y * q, x + r.range(60, 210), y * q, { w: 1.1, gap: 0.9, gapLen: 16, wob: 0.4, taper: 12 }); } }
  p.fill(dark, 0.4);
  for (let i = 0; i < 90; i++) { const x = r.int(0, 63) * q + 4, y = r.int(0, 63) * q; p.line(x, y + 1.5, x, y + 6.5, { w: 1.3, taper: 3 }); }
  p.fill(cream, 0.4);
  p.curve([208, 300, 220, 286, 236, 294, 230, 310, 244, 318], { w: 3.4 }).fill(dark); p.curve([208, 299, 220, 285, 236, 293, 230, 309, 244, 317], { w: 2 }).fill(c);
};

/** Scratching-post rope wound along U, 8 turns. Means: claws welcome. */
const sisal: Paint = (p, color, color2) => {
  const r = p.r, gap = color2 ?? shade(color, 0.54, 0.95), H = S / 8, tones = family(color, 0.75), deck = p.deal([0, 1, 2, 3, 0], 8);
  p.ground(gap);
  for (let j = 0; j < 8; j++) {
    const y = j * H, c = tones[deck[j]];
    p.stripe(y + 3.5, H - 7, false, 1.5).fill(shade(c, 0.17)); p.stripe(y + 4, H - 19, false, 1.6).fill(c); p.stripe(y + 9, H * 0.26, false, 2.2).fill(tint(c, 0.2));
    // the twist of the strands
    const n = 19, w = S / n, twist = (i: number, d: number): Pts => { const x = i * w + d; return [x - 6, y + 5, x + 3, y + H * 0.3, x + 15, y + H * 0.66, x + 26, y + H - 6]; };
    for (let i = 0; i < n; i++) p.curve(twist(i, r.range(-1.5, 1.5)), { w: 3.6, vary: 0.45, taper: 11, tip: 0.2, wob: 0.6 }); p.fill(shade(c, 0.38));
    for (let i = 0; i < n; i++) p.curve(twist(i, 5.5 + r.range(-1, 1)).slice(0, 6), { w: 2.4, vary: 0.4, taper: 12, tip: 0.1 }); p.fill(tint(c, 0.45));
    for (let i = 0; i < n; i++) if (r.chance(0.6)) p.curve(twist(i, 13 + r.range(-2, 2)).slice(2), { w: 1.6, taper: 12, tip: 0.1 }); p.fill(shade(c, 0.24));
  }
  for (let j = 0; j < 8; j++) p.across(j * H, { w: 5, vary: 0.5, wob: 1.2 }); p.fill(inkOf(gap, 0.35));
  for (let i = 0; i < 26; i++) { const x = r.range(0, S), y = r.int(0, 7) * H + r.pick([4, H - 5]), a = r.range(-2.6, -0.5), l = r.range(10, 22); p.curve([x, y, x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, x + Math.cos(a + 0.5) * l, y + Math.sin(a + 0.5) * l], { w: 1.8, taper: 9, tip: 0.1 }); } // whiskers of fibre
  p.fill(tint(color, 0.5));
  for (const [cx, cy, s] of [[136, 120, 1], [388, 372, -1]]) { // claw marks: four slashes, frayed at the ends
    for (let k = 0; k < 4; k++) p.curve([cx + k * 17, cy - 60 + k * 6, cx + k * 17 + s * 9, cy, cx + k * 17 + s * 5, cy + 58 + r.range(-10, 10)], { w: 6, vary: 0.6, taper: 32, tip: 0.08 }); p.fill(shade(color, 0.5));
    for (let k = 0; k < 4; k++) p.curve([cx + k * 17 + 4, cy - 50 + k * 6, cx + k * 17 + s * 9 + 4, cy, cx + k * 17 + s * 5 + 4, cy + 46], { w: 2.6, vary: 0.6, gap: 0.9, taper: 24, tip: 0.08 }); p.fill(tint(color, 0.62));
  }
};

/** Plain-woven linen: long threads both ways, no two alike, and here and there a thicker one. */
const fabric: Paint = (p, color, color2) => {
  const r = p.r, n = 44, q = S / n, g = bite(color), thread = color2 ?? shade(color, 0.15 * g), hi = tint(color, 0.4), pen = (w: number, gap: number): Pen => ({ w, vary: 0.5, wob: 0.6, gap, gapLen: 30, taper: 22, tip: 0.12 });
  p.ground(color);
  for (const [x, y] of p.scatter(5)) p.brush(x - 100, y, x + 100, y + r.range(-8, 8), 80); p.fill(g > 1.5 ? shade(color, 0.018 * g) : lift(color, 0.02), 0.8);
  for (let i = 0; i < n; i++) p.across((i + r.range(0.4, 0.6)) * q, pen(r.range(1.4, 3.2), 1)); p.fill(thread, 0.1 + 0.18 * g);
  for (let i = 0; i < n; i++) p.down((i + r.range(0.4, 0.6)) * q, pen(r.range(1.4, 3.2), 1)); p.fill(thread, 0.1 + 0.18 * g);
  for (let i = 0; i < n; i++) p.across((i + r.range(-0.1, 0.1)) * q, pen(r.range(1.4, 2.8), 1.4)); p.fill(hi, 0.6);
  for (let i = 0; i < n; i += 2) p.down((i + r.range(-0.1, 0.1)) * q, pen(r.range(1.4, 2.4), 1.7)); p.fill(hi, 0.45);
  for (const [k, [x, y]] of p.scatter(18).entries()) { const l = r.range(70, 150), u = Math.round(x / q) * q, v = Math.round(y / q) * q, w = { w: 4, vary: 0.5, taper: l * 0.4, tip: 0.05, wob: 0.8 }; if (k % 2) p.line(u, v, u + l, v, w); else p.line(u, v, u, v + l, w); } p.fill(thread, 0.4);
};

/** Diagonal twill dashes over an area of crossing stripes. */
function twill(p: Painter, x: number, y: number, w: number, h: number, step: number): void {
  for (let d = step / 2; d < w + h; d += step) { const x0 = Math.max(0, d - h), y0 = Math.min(h, d), x1 = Math.min(w, d), y1 = Math.max(0, d - w); if (x1 - x0 > 6) p.line(x + x0 + 2, y + y0 - 2, x + x1 - 2, y + y1 + 2, { w: 2, vary: 0.4, wob: 0.5, taper: 5, tip: 0.3 }); }
}

/** Picnic checks, 4 x 4. color = check, color2 = cloth. */
const gingham: Paint = (p, color, color2) => {
  const cloth = color2 ?? lch(0.965, 0.018, 85), half = mix(cloth, color, 0.52), q = 64;
  p.ground(cloth);
  for (let i = 0; i < 4; i++) p.stripe(i * 128 + 32, q, true, 1.2); p.fill(half);
  for (let j = 0; j < 4; j++) p.stripe(j * 128 + 32, q, false, 1.2); p.fill(half);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) p.area(p.slab(i * 128 + 32, j * 128 + 32, q, q, 1, 1)); p.fill(color);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { twill(p, i * 128 + 96, j * 128 + 32, q, q, 11); twill(p, i * 128 + 32, j * 128 + 96, q, q, 11); } p.fill(mix(half, cloth, 0.42));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) twill(p, i * 128 + 32, j * 128 + 32, q, q, 16); p.fill(shade(color, 0.07));
  for (let i = 0; i < 4; i++) for (const e of [32, 96]) p.down(i * 128 + e, { w: 1.5, gap: 0.5, gapLen: 22, wob: 0.8 }).across(i * 128 + e, { w: 1.5, gap: 0.5, gapLen: 22, wob: 0.8 }); p.fill(shade(color, 0.16), 0.55);
};

/** Awning stripes along V, 4 pairs. color3 adds a pinstripe. Two shades of one colour (a mown lawn) meet in a soft edge, two colours in ink. */
const stripes: Paint = (p, color, color2, color3) => {
  const r = p.r, b = color2 ?? lch(0.95, 0.025, 85), W = S / 4, dark = lum(color) < lum(b) ? color : b, turn = Math.abs(((hue(color) - hue(b) + 540) % 360) - 180), kin = Math.abs(lum(color) - lum(b)) < 0.14 && turn * Math.max(chroma(color), chroma(b)) < 4;
  p.ground(b);
  for (let i = 0; i < 4; i++) p.stripe(i * W, W / 2, true, 1.8); p.fill(color);
  for (let i = 0; i < 4; i++) { const x = i * W; p.brush(x + 18, r.range(0, 200), x + 20, r.range(300, 500), 24); } p.fill(lift(color, 0.034), 0.8);
  for (let i = 0; i < 4; i++) { const x = i * W + W * 0.8, y = r.range(0, S); p.brush(x, y, x + 2, y + r.range(120, 260), 22); } p.fill(shade(b, 0.05), 0.8);
  if (color3) { for (let i = 0; i < 4; i++) p.stripe(i * W + W * 0.72, 7, true, 1); p.fill(color3); }
  for (let i = 0; i < 4; i++) p.down(i * W, { w: 2.4, vary: 0.6, gap: 0.35, gapLen: 26, wob: 1 }).down(i * W + W / 2, { w: 2.8, vary: 0.6, gap: 0.3, gapLen: 26, wob: 1 }); p.fill(kin ? shade(dark, 0.14) : inkOf(dark, 0.4), 0.9);
};

/** Polka dots, printed a little out of register. */
const dots: Paint = (p, color, color2, color3) => {
  const d = color2 ?? (lum(color) > 0.7 ? shade(color, 0.34) : tint(color, 0.8)), echo = color3 ?? mix(color, d, 0.42);
  p.ground(color);
  for (const [x, y] of p.scatter(4)) p.brush(x - 90, y, x + 90, y + 6, 70); p.fill(lift(color, 0.02), 0.8);
  for (const pass of [0, 1]) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = (i + (j % 2 ? 0.75 : 0.25)) * 128, y = (j + 0.5) * 128, k = 28 + ((i * 7 + j * 3) % 4); p.dot(x + (pass ? 0 : 5), y + (pass ? 0 : 6), k, k * 0.97, 0.045); } p.fill(pass ? d : echo); }
};

/** Tartan. color = ground, color2 = broad band, color3 = fine lines. */
const plaid: Paint = (p, color, color2, color3) => {
  const b = color2 ?? shade(color, 0.42), c = color3 ?? lch(0.88, 0.1, 90), q = S / 2, m0 = mix(color, b, 0.42), m = lch(lum(m0), Math.max(chroma(color), chroma(b)) * 0.86, hue(mix(color, b, 0.2))); // half and half would be mud
  p.ground(color);
  for (const down of [true, false]) { for (let i = 0; i < 2; i++) p.stripe(i * q + 26, 98, down, 1.2); p.fill(m); }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) p.area(p.slab(i * q + 26, j * q + 26, 98, 98, 1, 1)); p.fill(b);
  for (const down of [true, false]) { for (let i = 0; i < 2; i++) p.stripe(i * q + 64, 20, down, 1); p.fill(mix(b, color, 0.35), 0.75); }
  for (const down of [true, false]) { for (let i = 0; i < 2; i++) p.stripe(i * q + 178, 7, down, 1).stripe(i * q + 196, 7, down, 1); p.fill(mix(color, c, 0.72)); }
  for (const down of [true, false]) { for (let i = 0; i < 2; i++) p.stripe(i * q + 72.5, 4, down, 0.8); p.fill(mix(b, c, 0.6)); }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (const a of [178, 196]) for (const d of [178, 196]) p.box(i * q + a, j * q + d, 7, 7); p.fill(c);
  // twill: the diagonal that makes it wool
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { twill(p, i * q + 124, j * q + 26, 158, 98, 13); twill(p, i * q + 26, j * q + 124, 98, 158, 13); } p.fill(shade(m, 0.12), 0.8);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) twill(p, i * q + 26, j * q + 26, 98, 98, 13); p.fill(tint(b, 0.13), 0.8);
};

/** Rows of V stitches: `yarn` picks the colour of stitch (i, j). Each is two fat arms of wool, and tucks its toes into the one below. */
function stockinette(p: Painter, nx: number, ny: number, yarn: (i: number, j: number) => Hex): void {
  const w = S / nx, h = S / ny;
  /** Along (0 heel, 1 toe) and across (-1 outer edge, 1 inner edge) the left arm, which leans outward. */
  const arm = (t: number, u: number, k = 1): [number, number] => { const a = 0.42, l = 1.1 * w, x = u * 0.235 * w * k, y = (t - 0.5) * l; return [-0.24 * w + x * Math.cos(a) + y * Math.sin(a), 0.55 * w + y * Math.cos(a) - x * Math.sin(a)]; };
  const outline = [[0, -0.5], [0.12, -0.98], [0.42, -1.12], [0.75, -0.95], [0.97, -0.42], [1.02, 0.25], [0.8, 0.82], [0.45, 1.05], [0.12, 0.92], [-0.01, 0.35]];
  // a few hand-drawn stitches, stamped over and over: the arm, the line where its strands meet, and either edge
  const variant = (): Stamp[] => {
    const j = (v: number): number => v + p.r.range(-0.03, 0.03), along = (u: number, t0: number, t1: number, thick: number): Stamp => p.capture(() => p.curve([...arm(t0, u * 0.8), ...arm((t0 + t1) / 2, u), ...arm(t1, u * 0.7)], { w: w * thick, vary: 0.25, wob: 0.2, taper: w * 0.3, tip: 0.1 }));
    const body = soften(outline.flatMap(([t, u]) => arm(j(t), j(u))), 3);
    return [p.capture(() => p.area(body)), along(j(0.05), 0.18, 0.86, 0.045), along(0.7, 0.2, 0.96, 0.12), along(-0.64, 0.12, 0.66, 0.1)];
  };
  const kinds = [variant(), variant(), variant(), variant()];
  const byYarn = (j: number): Map<Hex, number[]> => { const m = new Map<Hex, number[]>(); for (let i = 0; i < nx; i++) { const c = yarn(i, j), g = m.get(c); if (g) g.push(i); else m.set(c, [i]); } return m; };
  for (let j = 0; j < ny; j++) for (const [c, list] of byYarn(j)) { for (const i of list) p.box(i * w, j * h, w, h + 0.5); p.fill(shade(c, 0.36, 0.95)); }
  p.courses(ny, 1.1 * w - h, (j) => {
    for (const [c, list] of byYarn(j)) {
      /** One part of every left arm, or of every right one. */
      const all = (part: number, right: boolean): void => { for (const i of list) p.stamp(kinds[(i * 3 + j * 5 + (right ? 1 : 0)) % 4][part], (i + 0.5) * w, j * h, right); };
      all(0, false); p.fill(c); all(0, true); p.fill(shade(c, 0.045));
      all(2, false); all(3, true); p.fill(shade(c, 0.13)); all(1, false); all(1, true); p.fill(shade(c, 0.17));
      all(3, false); all(2, true); p.fill(tint(c, 0.34));
    }
  });
}

const FAIR_ISLE = [ // 24 stitches wide: a = color2, b = color3
  '........................', 'a.a.a.a.a.a.a.a.a.a.a.a.', '........................', 'bbbbbbbbbbbbbbbbbbbbbbbb', '........................',
  '..a.....a.......bb..bb..', '..aa...aa......bbbb.bbbb', '..aaaaaaa......bbbbbbbbb', '..a.aaa.a......bbbbbbbbb', '..aaa.aaa.......bbbbbbb.', '..aaaaaaa........bbbbb..', '...aaaaa..........bbb...', '...................b....',
  '........................', 'bbbbbbbbbbbbbbbbbbbbbbbb', '........................', 'a.a.a.a.a.a.a.a.a.a.a.a.', '........................',
  'a...a...a...a...a...a...', 'aa.aaa.aaa.aaa.aaa.aaa.a', '.aaa.aaa.aaa.aaa.aaa.aaa', '..a...a...a...a...a...a.', '........................',
  '.....a.....a.....a.....a', '........................', '..a.....a.....a.....a...', '........................', '.....a.....a.....a.....a', '........................', '........................',
];

/** Knitwear seen from a cat's distance. Plain, or with cats and hearts when color2 (and color3) are given. */
const knit: Paint = (p, color, color2, color3) => {
  const third = color3 ?? (color2 ? tone(color2, -0.1, 0.4, 30) : color);
  if (color2) stockinette(p, 24, 30, (i, j) => { const k = FAIR_ISLE[j][i]; return k === 'a' ? color2 : k === 'b' ? third : color; });
  else stockinette(p, 16, 20, () => color);
};

/** Yarn wound round and round: every strand runs right round the sheet, so no end ever shows. */
const yarn: Paint = (p, color) => {
  const r = p.r, tones = family(color, 0.5), ink = shade(color, 0.42);
  p.ground(ink);
  /** `n` strands side by side in direction (du, dv) tiles, from offset `c0`, spaced `gap` along the free axis. */
  const wind = (du: number, dv: number, c0: number, n: number, gap: number, c: Hex, wave: number): void => {
    const len = Math.hypot(du, dv) * S, ux = (du * S) / len, uy = (dv * S) / len, steep = Math.abs(dv) > Math.abs(du), thick = gap * (steep ? Math.abs(uy) : Math.abs(ux)), m = Math.round(len / 26), ph = r.range(0, 6);
    const at = (i: number, t: number, o: number): [number, number] => { const s = c0 + i * gap, b = o + Math.sin(t * 6.2832 + ph) * wave; return [(steep ? s : 0) + t * du * S - uy * b, (steep ? 0 : s) + t * dv * S + ux * b]; };
    const strand = (i: number, o: number): Pts => { const q: Pts = []; for (let k = 0; k <= 24; k++) q.push(...at(i, k / 24, o)); return q; };
    for (let i = 0; i < n; i++) p.ribbon(strand(i, 1.5), { w: thick + 5, vary: 0.05, wob: 0.6, loop: true }); p.fill(ink);
    for (let i = 0; i < n; i++) p.ribbon(strand(i, 0), { w: thick - 2, vary: 0.07, wob: 0.8, loop: true }); p.fill(c);
    for (let i = 0; i < n; i++) p.ribbon(strand(i, thick * 0.27), { w: thick * 0.26, vary: 0.25, wob: 0.8, loop: true }); p.fill(shade(c, 0.12));
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { // the twist
      const t = (k + r.range(-0.12, 0.12) + (i % 2) * 0.5) / m, [x, y] = at(i, t, 0), a = thick * 0.36, b = thick * 0.3;
      p.line(x - ux * b + uy * a, y - uy * b - ux * a, x + ux * b - uy * a, y + uy * b + ux * a, { w: 2.3, vary: 0.3, taper: 6, tip: 0.2, wob: 0.3 });
    }
    p.fill(shade(c, 0.2));
    for (let i = 0; i < n; i++) p.ribbon(strand(i, -thick * 0.24), { w: 2.8, gap: 1.8, gapLen: 18, wob: 0.6, loop: true }); p.fill(tint(c, 0.42));
  };
  wind(1, 1, 0, 16, 32, tones[2], 0);
  wind(1, -1, 40, 6, 33, tones[0], 10); wind(0, 1, 330, 5, 23, tones[3], 12); wind(1, 0, 300, 6, 23, tones[1], 9); wind(1, -1, 330, 4, 33, tones[0], 14);
  for (let i = 0; i < 24; i++) { const x = r.range(0, S), y = r.range(0, S), a = r.range(0, 6.28), l = r.range(9, 20); p.curve([x, y, x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, x + Math.cos(a + 0.8) * l, y + Math.sin(a + 0.8) * l], { w: 1.6, taper: 9, tip: 0.1 }); }
  p.fill(tint(color, 0.45));
};

/** Buttoned club-chair leather. */
const leather: Paint = (p, color, color2) => {
  const r = p.r, seam = inkOf(color, 0.6), stud = color2 ?? shade(color, 0.1), W = S / 3, H = S / 4;
  p.ground(color);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
    const cx = (i + (j % 2 ? 0.5 : 0)) * W, cy = (j + 1) * H, T: [number, number] = [cx, cy - H], R: [number, number] = [cx + W / 2, cy], B: [number, number] = [cx, cy + H], L: [number, number] = [cx - W / 2, cy];
    const c = family(color, 0.55)[[0, 1, 2, 0, 3, 0, 2, 0, 1, 0, 3, 2][j * 3 + i]], d: Pts = [...T, ...R, ...B, ...L];
    p.area(d).fill(c);
    p.inside(d, () => {
      p.area([...T, T[0] + 26, T[1] + 40, cx + 30, cy + 4, B[0] + 16, B[1] - 34, ...B, ...R]).fill(shade(c, 0.13)); // each pillow turns away from the light
      p.area([...B, B[0] + 5, B[1] - 26, cx + 52, cy + 9, ...R]).fill(shade(c, 0.24));
      p.area(soften([T[0] - 6, T[1] + 34, T[0] + 12, T[1] + 60, cx - 14, cy - 6, L[0] + 34, cy - 2, L[0] + 24, cy - 14, cx - 34, cy - 50], 4)).fill(tint(c, 0.12));
      p.curve([L[0] + 30, cy - 12, cx - 34, cy - 40, T[0] - 6, T[1] + 40], { w: 5, vary: 0.5, taper: 30, tip: 0.08, gap: 0.7, gapLen: 10 }).fill(tint(c, 0.42));
    });
    for (const [q, e, f] of [[T, 1, 1], [T, -1, 1], [B, 1, -1], [B, -1, -1]] as [[number, number], number, number][]) for (const g of [0.55, 1.15]) p.curve([q[0] + e * 6, q[1] + f * 12, q[0] + e * 11 * g, q[1] + f * 26, q[0] + e * 22 * g, q[1] + f * r.range(36, 48)], { w: 2.2, taper: 18, tip: 0.05 }); // puckers
    p.fill(shade(c, 0.4));
  }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * W, y = j * H; p.curve([x, y, x + W * 0.27, y + H * 0.46, x + W / 2, y + H], { w: 4.6, vary: 0.5, wob: 1.2, taper: 4, tip: 0.6 }).curve([x, y, x - W * 0.27, y + H * 0.46, x - W / 2, y + H], { w: 4.6, vary: 0.5, wob: 1.2, taper: 4, tip: 0.6 }); }
  p.fill(seam);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * W, y = j * H; p.dot(x + 1.5, y + 2.5, 14.5).fill(seam); p.dot(x, y, 11.5).fill(stud); p.lit(p.blob(x, y, 9, 9, 0.03), { w: 3 }, 1, 0.9).fill(shade(stud, 0.24)); p.dot(x - 3.5, y - 4, 3.4, 2.6, 0.1, -0.6).fill(tint(stud, 0.55)); }
};

/** The seven bands of Yarnbow Road, knitted across U, three stitches each. Any color but white is mixed in. */
const rainbow: Paint = (p, color) => {
  const bands = RAINBOW.map((c) => (lum(color) > 0.99 ? c : mix(c, color, 0.32)));
  stockinette(p, 21, 27, (i) => bands[Math.floor(i / 3)]);
};

export const cloth = {
  carpet: { paint: carpet },
  rug: { paint: rug },
  sisal: { paint: sisal },
  fabric: { paint: fabric },
  gingham: { paint: gingham },
  stripes: { paint: stripes, stripes: 4 },
  dots: { paint: dots },
  plaid: { paint: plaid },
  knit: { paint: knit },
  yarn: { paint: yarn, detail: 1.3 },
  leather: { paint: leather },
  rainbow: { paint: rainbow, detail: 1.2 },
} satisfies Family;
