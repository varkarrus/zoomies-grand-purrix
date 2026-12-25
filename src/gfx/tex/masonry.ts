// Walls and streets: brick, stone, concrete, plaster, asphalt.
import { S, cells, family, inkOf, inset, lch, lum, moved, shade, soften, tint, tone, type Family, type Paint, type Pts } from './kit.ts';
import type { Hex } from '../../core/types.ts';
import { crack, specks } from './common.ts';
import { motif } from './motifs.ts';

/** Running bond: 6 bricks by 16 courses. */
const brick: Paint = (p, color, color2) => {
  const r = p.r, mortar = color2 ?? shade(color, 0.42, 0.66), ink = inkOf(color, 0.55), tones = family(color, 1.1), bw = S / 6, bh = S / 16;
  p.ground(mortar);
  const deck = p.deal([0, 1, 2, 3, 0, 4, 6, 0, 1, 3, 2], 96), outlines: Pts[] = [];
  for (let j = 0; j < 16; j++) for (let i = 0; i < 6; i++) {
    const x = (i + (j % 2 ? 0.5 : 0)) * bw + 2.2, y = j * bh + 2, w = bw - 4.4, h = bh - 4, c = tones[deck[j * 6 + i]];
    const pts = p.slab(x + r.range(-1, 1), y + r.range(-0.6, 0.6), w, h, 3.5, 1.3);
    p.area(pts).fill(c);
    if (r.chance(0.3)) p.brush(x + w * 0.06, y + h * 0.62, x + w * r.range(0.55, 0.95), y + h * 0.62, h * 0.5).fill(shade(c, 0.055), 0.85);
    if (r.chance(0.55)) p.line(x + 5, y + 4, x + w * r.range(0.4, 0.95), y + 4, { w: 2.2, gap: 0.7, gapLen: 8, wob: 0.5 }).fill(tint(c, 0.32));
    outlines.push(pts);
  }
  for (const pts of outlines) p.lit(pts, { w: 2.3, wob: 0.4, vary: 0.55, over: 1, gap: 0.35 }, 1, r.range(0.65, 1));
  p.fill(ink);
  // chipped corners, and a few strokes of shadow
  for (const [x, y] of p.scatter(5)) { const j = Math.floor(y / bh), i = Math.floor(x / bw - (j % 2 ? 0.5 : 0)), cx = (i + (j % 2 ? 0.5 : 0)) * bw + 2, cy = (j + 1) * bh - 1.5; p.area([cx, cy, cx, cy - r.range(8, 13), cx + 5, cy - 7, cx + 7, cy - 3, cx + r.range(12, 17), cy]).fill(mortar); }
  for (const [x, y] of p.scatter(7)) p.hatch(x, (Math.floor(y / bh) + 0.55) * bh, r.int(3, 5), 11, 5, 2.1, 0, { w: 1.7 });
  p.fill(ink, 0.65);
};

const cobble: Paint = (p, color, color2) => {
  const r = p.r, gap = color2 ?? shade(color, 0.5, 0.9), ink = inkOf(color, 0.62), tones = family(color, 1.15), all = cells(r, 7, 7, 0.46), deck = p.deal([0, 1, 2, 3, 0, 4, 5, 6], 49);
  p.ground(gap);
  all.forEach((cell, n) => {
    const c = tones[deck[n]], pts = soften(inset(cell.pts, 4), 5);
    p.area(pts).fill(shade(c, 0.22));
    const top = soften(inset(cell.pts, 7.5), 5).map((v, i) => v - (i % 2 ? 3 : 2.4));
    p.area(top).fill(c);
    if (r.chance(0.4)) p.brush(cell.x - 20, cell.y + 9, cell.x + 18, cell.y + 7, 15).fill(shade(c, 0.05), 0.9);
    p.lit(soften(inset(cell.pts, 14), 4), { w: 3.2, taper: 12, wob: 0.6, gap: 0.8 }, 0, 0.5).fill(tint(c, 0.38));
    p.lit(pts, { w: 3, wob: 0.6, over: 2, vary: 0.5 }, 1, 0.95).fill(ink);
    if (n % 5 === 1) p.hatch(cell.x + 9, cell.y + 11, 4, 13, 5, 2.2, 0.1, { w: 1.7 }).fill(ink, 0.6);
    if (n === 23) motif(p, 'paw', cell.x - 1, cell.y - 1, 13, { fill: shade(c, 0.17), rot: 0.3 });
  });
};

/** Castle ashlar: big blocks, tired corners, a little moss (color3). */
const stoneblocks: Paint = (p, color, color2, color3) => {
  const r = p.r, mortar = color2 ?? shade(color, 0.48, 0.85), ink = inkOf(color, 0.6), moss = color3 ?? lch(Math.min(0.66, lum(color) + 0.02), 0.085, 135), tones = family(color, 0.95);
  p.ground(mortar);
  const rows = [0, 138, 236, 386, 512], cuts = [[40, 236, 398], [126, 330], [22, 210, 372], [96, 300, 452]], deck = p.deal([0, 1, 2, 3, 0, 4, 6], 11);
  let n = 0;
  for (let j = 0; j < 4; j++) for (let i = 0; i < cuts[j].length; i++, n++) {
    const xs = cuts[j], x = xs[i] + 3, y = rows[j] + 3, w = (i + 1 < xs.length ? xs[i + 1] : xs[0] + S) - xs[i] - 6, h = rows[j + 1] - rows[j] - 6, c = tones[deck[n]], bevel = 8.5;
    const outer = p.slab(x, y, w, h, 12, 2.6);
    p.area(outer).fill(shade(c, 0.2));
    // the lit bevel peeks out along the top and the left
    p.inside(outer, () => p.area([x - 9, y - 9, x + w + 9, y - 9, x + w - bevel, y + bevel, x + bevel, y + h - bevel, x - 9, y + h + 9]).fill(tint(c, 0.24)));
    const face = p.slab(x + bevel * 0.8, y + bevel * 0.8, w - bevel * 1.9, h - bevel * 1.9, 9, 2.2);
    p.area(face).fill(c);
    p.inside(face, (q) => {
      p.brush(x + w * 0.05, y + h * q.range(0.25, 0.4), x + w * q.range(0.5, 0.9), y + h * q.range(0.2, 0.35), h * 0.3).fill(tint(c, 0.1), 0.8);
      p.brush(x + w * q.range(0.2, 0.5), y + h * 0.78, x + w, y + h * 0.74, h * 0.24).fill(shade(c, 0.06), 0.85);
      for (let k = 0; k < 5; k++) p.area(p.blob(q.range(x + 14, x + w - 14), q.range(y + 14, y + h - 14), q.range(1.5, 4), q.range(1.2, 2.6), 0.2, 5));
      p.fill(shade(c, 0.2));
    });
    p.lit(outer, { w: 3.4, wob: 0.7, over: 3, vary: 0.5 }, 1, 1);
    p.fill(ink);
    if (n % 3 === 0) p.hatch(x + w - 26, y + h - 20, 5, 22, 6, 2.2, 0, { w: 2 }).fill(ink, 0.7);
    if (n === 4) crack(p, [x + w * 0.3, y, x + w * 0.38, y + h * 0.3, x + w * 0.33, y + h * 0.62], 3, ink, 2);
    if (n === 7) crack(p, [x + w, y + h * 0.4, x + w * 0.72, y + h * 0.5, x + w * 0.6, y + h * 0.8], 3, ink, 2);
  }
  // moss: cushions in the joints, bigger where the water runs
  for (const [x, y, n, q] of [[60, 386, 9, 1], [334, 138, 6, 0.8], [205, 512, 5, 0.7], [452, 386, 4, 0.6], [398, 138, 3, 0.55], [330, 236, 4, 0.6], [22, 300, 3, 0.55], [452, 482, 3, 0.55], [126, 236, 3, 0.5]]) {
    const tufts = Array.from({ length: n }, (_, k) => { const t = n > 1 ? k / (n - 1) - 0.5 : 0, R = q * r.range(8, 13) * (1.2 - 1.1 * Math.abs(t)); return [x + t * n * 11 * q + r.range(-3, 3), y + r.range(-3, 5) * q, R] as const; });
    for (const [u, v, R] of tufts) p.dot(u + 1.2, v + 2.6, R + 1.6, R * 0.9 + 1.6, 0.16); p.fill(inkOf(moss, 0.42));
    for (const [u, v, R] of tufts) p.dot(u, v, R, R * 0.9, 0.16); p.fill(moss);
    for (const [u, v, R] of tufts) p.dot(u - R * 0.25, v - R * 0.32, R * 0.5, R * 0.36, 0.25); p.fill(tint(moss, 0.24));
    for (const [u, v, R] of tufts) for (let k = 0; k < 2; k++) p.dot(u + r.range(-0.6, 0.6) * R, v + r.range(0, 0.6) * R, 1.5, 1.3); p.fill(shade(moss, 0.28));
  }
};

/** Desert blocks: round corners, pits, and here and there the layers the wind laid down. */
const sandstone: Paint = (p, color, color2, color3) => {
  const r = p.r, joint = color2 ?? shade(color, 0.36, 0.9), band = color3 ?? shade(color, 0.07), ink = inkOf(color, 0.46), tones = family(color, 0.75);
  p.ground(joint);
  const rows = [0, 134, 250, 388, 512], cuts = [[70, 236, 424], [0, 150, 330], [96, 290, 440], [30, 214, 376]], deck = [1, 0, 3, 5, 0, 2, 0, 1, 6, 5, 0, 3];
  let n = 0;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++, n++) {
    const xs = cuts[j], x = xs[i] + 2, y = rows[j] + 2, w = (i < 2 ? xs[i + 1] : xs[0] + S) - xs[i] - 4, h = rows[j + 1] - rows[j] - 4, c = tones[deck[n]];
    const o = p.slab(x, y, w, h, 17, 2.8);
    p.area(o).fill(shade(c, 0.13));
    p.inside(o, (q) => {
      p.area(p.slab(x + 1, y + 1, w - 8, h - 9, 20, 3)).fill(c); // the worn edge below turns away from the sun
      if (n % 3 !== 1) {
        const v = y + h * q.range(0.2, 0.55), t = q.range(12, 22), off = q.int(0, 255), up: Pts = [], lo: Pts = [], slope = q.range(-0.07, 0.07), from = n % 2 ? -10 : w * q.range(0.2, 0.4), to = n % 2 ? w * q.range(0.55, 0.8) : w + 20;
        for (let u = from; u <= to; u += 20) { const e = Math.min(1, (u - from) / 60, (to - u) / 60), m = v + slope * u + (p.wander(u / 70, off) - 0.5) * 16; up.push(x + u, m); lo.unshift(x + u, m + Math.max(0, e) * t * (0.5 + p.wander(u / 50, off + 40))); }
        for (let a = 0; a < lo.length; a += 2) up.push(lo[a], lo[a + 1]);
        p.area(up).fill(band, 0.75);
      }
      p.brush(x + w * q.range(0.1, 0.3), y + h * 0.28, x + w * q.range(0.6, 0.9), y + h * 0.24, h * 0.26).fill(tint(c, 0.12), 0.75);
    });
    p.lit(o, { w: 4, wob: 0.8, gap: 0.5, gapLen: 18 }, 0, 0.9).fill(tint(c, 0.45));
    p.lit(o, { w: 3.2, wob: 0.8, vary: 0.55, over: 2 }, 1, 1).fill(ink);
    if (n % 4 === 1) p.hatch(x + w - 26, y + h - 22, 4, 18, 6, 2.2, 0, { w: 1.9 }).fill(ink, 0.6);
  }
  // three thousand years of sand: pits in little families, each with a lit lower lip, and corners knocked off
  for (const [x, y] of p.scatter(13)) for (let k = 0, m = r.int(2, 4); k < m; k++) { const q = k ? r.range(1.6, 3.4) : r.range(3, 7), u = x + (k ? r.range(-22, 22) : 0), v = y + (k ? r.range(-14, 14) : 0), s = p.blob(u, v, q * 1.4, q, 0.3, 7, r.range(-0.3, 0.3)); p.area(s.map((e, i) => e + (i % 2 ? q * 0.4 + 1 : 1))).fill(tint(color, 0.42)); p.area(s).fill(shade(color, 0.27)); }
  for (const [x, y] of p.scatter(60)) p.dot(x, y, r.range(1, 2)); p.fill(shade(color, 0.2));
  for (const [x, y, s] of [[70, 134, 1], [424, 134, -1], [330, 250, 1], [96, 250, -1], [290, 388, 1], [214, 512, -1], [30, 388, 1]]) p.area(soften([x, y - 3, x + s * 30, y - 3, x + s * 20, y + 7, x + s * 8, y + 12, x + s * 2, y + 22, x - s * 3, y + 12], 3)); p.fill(joint);
  crack(p, [290, 262, 306, 300, 294, 336], 2.6, ink, 1); crack(p, [440, 512, 452, 470, 438, 440], 2.4, ink, 1);
};

/** One cast panel per tile, with form-tie holes, and the tracks of whoever could not wait. */
const concrete: Paint = (p, color, color2, color3) => {
  const joint = color2 ?? shade(color, 0.36), ink = inkOf(color, 0.42), print = color3 ?? shade(color, 0.11);
  p.ground(color);
  // the trowel's big flat sweeps
  for (const [x, y, w, a, up] of [[150, 90, 130, -0.12, 1], [390, 190, 120, 0.1, 0], [110, 330, 120, 0.06, 0], [350, 420, 140, -0.08, 1], [500, 60, 90, 0.05, 1]]) p.brush(x - 120, y - a * 120, x + 130, y + a * 120, w).fill(up ? tint(color, 0.17) : shade(color, 0.04), 0.75);
  specks(p, 46, 0.9, 2.6, shade(color, 0.2)); specks(p, 24, 0.9, 2.2, tint(color, 0.6));
  const steps: [number, number][] = [[148, 420], [178, 372], [192, 318], [226, 272], [240, 218], [274, 170], [288, 116], [320, 72]];
  steps.forEach(([x, y], k) => { motif(p, 'paw', x + 1.6, y + 1.8, 13, { fill: tint(color, 0.5), rot: 0.5 + (k % 2) * 0.12 }); motif(p, 'paw', x, y, 13, { fill: print, rot: 0.5 + (k % 2) * 0.12 }); });
  for (const [x, y] of [[96, 96], [416, 96], [96, 416], [416, 416]]) { p.dot(x, y, 9.5).fill(shade(color, 0.16)); p.dot(x + 1.2, y + 1.4, 6.5).fill(ink); p.lit(p.blob(x, y, 11, 11, 0.03), { w: 2 }, 1, 0.7).fill(tint(color, 0.6)); }
  crack(p, [512, 300, 452, 318, 420, 296, 372, 330], 2.4, ink, 2);
  p.across(3.6, { w: 2.6, gap: 0.4, gapLen: 26, wob: 0.6 }).down(3.6, { w: 2.6, gap: 0.4, gapLen: 26, wob: 0.6 }).fill(tint(color, 0.55));
  p.across(0, { w: 4.2, vary: 0.4, wob: 0.8 }).down(0, { w: 4.2, vary: 0.4, wob: 0.8 }).fill(joint);
};

/** Old limewash, brushed on every which way and flaking a little. Give it bricks (color2) and more has come down. */
const plaster: Paint = (p, color, color2, color3) => {
  const r = p.r, under = color3 ?? shade(color, 0.075), ink = inkOf(color, 0.42), washes = [tint(color, 0.17), tone(color, 0.01, 0.1, -5), tint(color, 0.11), tone(color, -0.014, 0.06, 4), tint(color, 0.17), shade(color, 0.03)];
  p.ground(color);
  p.scatter(18).forEach(([x, y], k) => { const a = r.range(-1, 1) + (k % 3 ? 0 : 1.4), l = r.range(60, 120), c = Math.cos(a) * l, q = Math.sin(a) * l; p.brush(x - c, y - q, x + c, y + q, r.range(40, 76)).fill(washes[k % washes.length], 0.7); });
  for (const [x, y] of p.scatter(15)) { const a = r.range(-0.5, 0.5), l = r.range(18, 40); p.curve([x, y, x + l * 0.5, y - 5 + a * 14, x + l, y + a * 20], { w: 2, taper: 16, tip: 0.1 }); }
  p.fill(shade(color, 0.11));
  for (const [x, y] of p.scatter(10)) p.line(x, y, x + r.range(14, 34), y - r.range(-4, 6), { w: 2.2, taper: 14, tip: 0.1 });
  p.fill(tint(color, 0.5));
  /** A place where the coat has come off: the broken edge throws a shadow above and catches the light below. */
  const gone = (o: Pts, bare: Hex, edge: number, within?: () => void): void => {
    p.area(moved(o, edge * 0.6, edge)).fill(tint(color, 0.6)); p.area(o).fill(bare);
    if (within) p.inside(o, within);
    p.lit(o, { w: 1.6 + edge * 0.6, wob: 0.7, vary: 0.6, taper: 14 }, 0, 1.05).fill(ink);
  };
  /** Paint breaks off in splinters, not in drops. */
  const chip = (x: number, y: number, q: number): Pts => { const n = 9, a0 = r.range(0, 6), o: Pts = []; for (let k = 0; k < n; k++) { const a = a0 + ((k + r.range(-0.3, 0.3)) / n) * 6.2832, m = q * (k % 2 ? r.range(0.5, 0.85) : r.range(0.95, 1.35)); o.push(x + Math.cos(a) * m * 1.5, y + Math.sin(a) * m * 0.8 - Math.cos(a) * m * 0.3); } return o; };
  for (const [x, y] of p.scatter(11)) gone(chip(x, y, 4 + 13 * r.next() ** 1.6), under, 1.4);
  if (color2) {
    const tones = family(color2, 1), bed = shade(color2, 0.42, 0.7), bricks = p.deal([0, 1, 2, 3, 4], 90);
    const wall = (): void => { p.ground(bed); for (let j = 0; j < 18; j++) for (let i = 0; i < 8; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * 64, y = j * 28.44; p.area(p.slab(x + 2, y + 2, 60, 24.5, 3, 1.2)).fill(tones[bricks[(j * 8 + i) % 90]]); if (r.chance(0.6)) p.line(x + 6, y + 5, x + r.range(26, 54), y + 5, { w: 1.9, gap: 0.8 }).fill(tint(color2, 0.3)); } };
    gone([...p.blob(118, 150, 78, 40, 0.3, 11, -0.12)], bed, 3, wall); gone(p.blob(394, 318, 46, 30, 0.34, 10, 0.2), bed, 3, wall);
    for (const [x, y, q] of [[232, 106, 9], [462, 270, 8], [306, 372, 11]]) gone(chip(x, y, q), tones[4], 2);
  }
  crack(p, [186, 166, 226, 142, 262, 150, 306, 116], 2.2, ink, 2); crack(p, [84, 188, 74, 240, 96, 282], 2, ink, 1); crack(p, [420, 292, 432, 252, 410, 214], 2, ink, 1); crack(p, [250, 420, 214, 440, 200, 480], 1.8, ink, 0);
};

/** Street: dark, quiet, mended with tar. */
const asphalt: Paint = (p, color, color2, color3) => {
  const r = p.r, tar = color2 ?? shade(color, 0.19), grit = color3 ?? tint(color, 0.26);
  p.ground(color);
  p.scatter(11).forEach(([x, y], k) => { const l = r.range(80, 130); p.brush(x - l, y, x + l, y + r.range(-20, 20), r.range(50, 90)).fill(k % 2 ? tint(color, 0.055) : shade(color, 0.05), 0.75); });
  specks(p, 190, 0.9, 2.7, grit, 0.7); specks(p, 110, 1, 2.8, shade(color, 0.24)); specks(p, 18, 2, 3.4, tint(color, 0.42), 0.75);
  // tar snakes, none of them reaching the edge: a line from tile to tile would draw the grid
  for (const line of [[40, 150, 96, 128, 150, 158, 214, 136, 262, 166], [214, 136, 236, 92, 216, 52], [330, 330, 372, 356, 392, 408, 436, 420, 470, 462], [360, 60, 410, 84, 452, 62], [96, 392, 130, 372, 148, 330]]) {
    p.curve(line, { w: 5, vary: 0.7, wob: 2.4, wave: 20, taper: 26, tip: 0.15, gap: 0.3, gapLen: 7 });
  }
  p.fill(tar);
  crack(p, [196, 470, 176, 430, 206, 396, 190, 362], 2, tar, 2); crack(p, [470, 236, 432, 252, 404, 236], 1.8, tar, 1);
};

export const masonry = {
  brick: { paint: brick, detail: 1.4 },
  cobble: { paint: cobble },
  stoneblocks: { paint: stoneblocks },
  sandstone: { paint: sandstone },
  concrete: { paint: concrete },
  plaster: { paint: plaster },
  asphalt: { paint: asphalt },
} satisfies Family;
