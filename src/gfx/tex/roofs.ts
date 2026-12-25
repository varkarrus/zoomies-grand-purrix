// Roofs and metal: shingles, barrel tiles, thatch, sheet metal, plates, gratings, girders.
import { S, family, inkOf, mix, shade, tint, type Family, type Paint, type Pts } from './kit.ts';
import { crack, rivet, specks } from './common.ts';
import { letters, motif } from './motifs.ts';

/** Split wooden (or slate) shingles, 6 courses. A couple have been replaced (color3). */
const shingles: Paint = (p, color, color2, color3) => {
  const gap = color2 ?? shade(color, 0.55), ink = inkOf(color, 0.6), tones = family(color, 1), odd = color3 ?? shade(color, 0.16), H = S / 6;
  p.ground(gap);
  const cuts = [[10, 96, 196, 270, 372, 448], [60, 142, 238, 330, 410], [22, 110, 186, 292, 378, 468], [76, 170, 250, 352, 436], [4, 104, 178, 268, 360, 452], [50, 152, 226, 318, 420]];
  const deck = p.deal([0, 1, 2, 3, 0, 4, 5, 6], 40);
  let base = 0; const starts = cuts.map((c) => (base += c.length) - c.length);
  p.courses(6, 26, (j) => {
    const r = p.r, xs = cuts[j], y = j * H, pieces: Pts[] = [], cols: string[] = [];
    xs.forEach((x0, i) => {
      const x = x0 + 1.5, w = (i + 1 < xs.length ? xs[i + 1] : xs[0] + S) - x0 - 3, c = (j === 1 && i === 3) || (j === 4 && i === 1) ? odd : tones[deck[starts[j] + i]];
      const a = r.range(3, 12), b = r.range(3, 12), m = (a + b) / 2 + r.range(-2, 3);
      pieces.push([x, y, x + w, y, x + w + r.range(-1.5, 1.5), y + H + b - 3, x + w - 5, y + H + b, x + w * 0.5, y + H + m + 1, x + 5, y + H + a, x + r.range(-1.5, 1.5), y + H + a - 3]);
      cols.push(c);
    });
    // each row drops a shadow on the next
    for (const q of pieces) p.area(q.map((v, k) => (k % 2 ? v + 7 : v + 3)));
    p.fill(shade(color, 0.62, 0.9), 0.55);
    pieces.forEach((q, i) => {
      const c = cols[i], x = q[0], w = q[2] - q[0], yb = y + H;
      p.area(q.map((v, k) => (k % 2 && k > 3 ? v + 4 : v))).fill(shade(c, 0.3)); // thickness
      p.area(q).fill(c);
      { const u = x + w * r.range(0.2, 0.4), v = u + w * r.range(0.25, 0.4); p.brush(u, y + 16, u + r.range(-3, 3), yb - 6, w * r.range(0.22, 0.34), 0.5).fill(tint(c, 0.14), 0.8); p.brush(v, y + 26, v + r.range(-3, 3), yb + 2, w * r.range(0.14, 0.24), 0.5).fill(shade(c, 0.07), 0.8); }
      for (let k = 0; k < 4; k++) { const gx = x + w * r.range(0.1, 0.92), l = r.range(18, 52); p.line(gx, yb + r.range(-6, 4), gx + r.range(-3, 3), yb - l, { w: 2, vary: 0.5, taper: 22, tip: 0.1 }); }
      for (let k = 0; k < 2; k++) { const gx = x + w * r.range(0.15, 0.85); p.line(gx, y + 18, gx + r.range(-2, 2), y + 18 + r.range(12, 26), { w: 1.8, taper: 14, tip: 0.1 }); }
      p.fill(shade(c, 0.2));
      p.line(x + 6, yb + 1, x + w * r.range(0.5, 0.9), yb + 1, { w: 2.6, gap: 0.7, gapLen: 9, wob: 0.6 }).line(x + 4, y + 22, x + 4, yb - 8, { w: 2.2, gap: 0.8 }).fill(tint(c, 0.38));
    });
    for (const q of pieces) p.ribbon([q[4], q[5] + 3, q[6], q[7] + 4, q[8], q[9] + 4, q[10], q[11] + 4, q[12], q[13] + 3], { w: 3, vary: 0.5, wob: 0.6, over: 2 }).line(q[2] + 1.5, y + 8, q[4] + 1.5, q[5], { w: 3, vary: 0.5, wob: 0.8 });
    p.fill(ink);
    if (j === 3) crack(p, [300, y + H + 6, 306, y + H - 22, 298, y + H - 44], 2.6, ink, 0);
  });
};

/** Mediterranean barrel tiles: 5 columns, 4 courses. */
const rooftiles: Paint = (p, color, color2, color3) => {
  const channel = color2 ?? shade(color, 0.48, 0.6), ink = inkOf(color, 0.58), old = color3 ?? tint(color, 0.3), tones = family(color, 1.1), W = S / 5, H = S / 4;
  p.ground(channel);
  for (let i = 0; i < 5; i++) p.stripe((i + 0.92) * W, W * 0.16, true, 1).fill(shade(channel, 0.3), 0.8);
  const deck = p.deal([0, 0, 1, 2, 3, 6, 5], 20);
  p.courses(4, 40, (j) => {
    const r = p.r;
    for (let i = 0; i < 5; i++) {
      const n = j * 5 + i, c = n === 7 || n === 16 ? old : tones[deck[n]], cx = (i + 0.47) * W + r.range(-1.5, 1.5), y = j * H, lean = r.range(-2, 2), a = 39, b = 45, dip = r.range(20, 25);
      const edge = (k: number): Pts => { const o: Pts = []; for (let q = 0; q <= 10; q++) { const t = (q / 10) * 2 - 1; o.push(cx + lean + t * b * k, y + H + 5 + Math.sqrt(Math.max(0, 1 - t * t)) * dip); } return o; };
      const lip = edge(1), shape: Pts = [cx - a, y, ...lip, cx + a, y];
      p.area(shape.map((v, k) => (k % 2 ? v + 9 : v + 5))).fill(shade(channel, 0.45), 0.75);
      p.area(shape).fill(c);
      p.inside(shape, () => {
        p.area([cx + a * 0.36, y - 8, cx + b * 0.4 + lean, y + H + 40, cx + 70, y + H + 40, cx + 70, y - 8]).fill(shade(c, 0.13));
        p.area([cx + a * 0.74, y - 8, cx + b * 0.76 + lean, y + H + 40, cx + 70, y + H + 40, cx + 70, y - 8]).fill(shade(c, 0.28));
        p.brush(cx - a * 0.5, y + 22, cx - b * 0.52 + lean, y + H + 4, 17, 0.7).fill(tint(c, 0.26));
        p.area([cx - 60, y - 8, cx + 60, y - 8, cx + 60, y + 6, cx + 30, y + 17, cx, y + 23, cx - 30, y + 18, cx - 60, y + 7]).fill(shade(c, 0.34)); // shadow of the tile above
      });
      p.ribbon(lip.map((v, k) => (k % 2 ? v - 6.5 : v * 0.94 + cx * 0.06)), { w: 2.8, gap: 0.7, gapLen: 8, taper: 16 }).fill(tint(c, 0.42));
      p.ribbon(lip, { w: 3.8, vary: 0.5, wob: 0.6, over: 2 }).line(cx - a, y + 16, cx - b + lean, y + H + 5, { w: 2.6, vary: 0.5, gap: 0.3 }).line(cx + a, y + 16, cx + b + lean, y + H + 5, { w: 3, vary: 0.5 }).fill(ink);
      if (n % 4 === 1) { for (let q = 0; q < 6; q++) p.dot(cx + r.range(-26, 14), y + r.range(50, H), r.range(1.4, 4), r.range(1.2, 3), 0.2); p.fill(shade(c, 0.2)); }
      if (n === 12) p.hatch(cx + 20, y + H - 6, 4, 16, 6, 2.2, 0, { w: 1.9 }).fill(ink, 0.7);
    }
  });
};

/** Bundles of straw in 5 courses, each with a ragged hem. */
const thatch: Paint = (p, color, color2) => {
  const deep = color2 ?? shade(color, 0.36, 0.9), H = S / 5, light = tint(color, 0.3), low = shade(color, 0.1), dim = shade(color, 0.21);
  p.ground(color);
  p.courses(5, 40, (j) => {
    const r = p.r, y = j * H, hem = (x: number): number => y + H + 7 + (p.wander((((x % S) + S) % S) / S * 7, j * 31, 7) - 0.5) * 15;
    // straw ends: a fringe of points and notches from x1 back to x0
    const fringe = (x0: number, x1: number, dy: number, uneven: number, notch: number): Pts => {
      const o: Pts = [x0, y, x1, y]; let x = x1;
      while (x > x0 + 5) { const w = r.range(4, 8), e = hem(x - w / 2) + dy + r.range(-uneven, uneven * 0.4); o.push(x, e - notch * r.range(0.5, 1.2), x - w * 0.35, e - 1.5, x - w * 0.65, e); x -= w; }
      return [...o, x0, hem(x0) + dy - notch];
    };
    p.area(fringe(0, S, 12, 7, 9)).fill(deep);
    const bundles = p.deal([0, 1, 2, 3, 5], 8), tones = family(color, 0.8), at = [0, 58, 131, 190, 262, 318, 391, 446, S], off = (j * 37) % 60;
    for (let k = 0; k < 8; k++) p.area(fringe(at[k] + off - 1, at[k + 1] + off, 0, 11, 12)).fill(tones[bundles[k]]);
    for (const [c, n, w, a, b] of [[low, 62, 3, 40, 100], [light, 58, 2.7, 30, 80], [dim, 40, 2.1, 24, 70]] as [string, number, number, number, number][]) {
      for (let k = 0; k < n; k++) { const x = (k + r.next()) * (S / n), e = hem(x) + r.range(-34, 3); p.line(x + r.range(-6, 6), Math.max(y + 1, e - r.range(a, b)), x, e, { w: w * r.range(0.7, 1.3), vary: 0.4, taper: 18, tip: 0.2, wob: 1.2 }); }
      p.fill(c);
    }
    for (let k = 0; k < 24; k++) { const x = (k + r.next()) * (S / 24), e = hem(x) + r.range(-3, 6); p.line(x + r.range(-3, 3), e - r.range(9, 26), x, e, { w: 2, taper: 10 }); }
    p.fill(inkOf(color, 0.5));
    if (j % 2 === 0) { // a binding cord
      const v = y + 40, cord = shade(color, 0.42);
      p.across(v, { w: 4.6, vary: 0.3, wob: 1.2 }).fill(cord); for (let x = 10; x < S; x += 23.3) p.line(x, v - 6, x + 9, v + 7, { w: 2.6, taper: 5 }); p.fill(cord); p.across(v - 1.6, { w: 1.4, gap: 1.4, gapLen: 12 }).fill(light);
    }
  });
};

/** Corrugated sheet, ridges along V, 8 per tile; the seams are screwed down and weep rust (color2). */
const corrugated: Paint = (p, color, color2) => {
  const r = p.r, rust = color2 ?? mix('#b5562b', color, 0.25), ink = inkOf(color, 0.52), W = S / 8;
  p.ground(color);
  for (let i = 0; i < 8; i++) p.stripe(i * W + 7, W * 0.27, true, 0.8);
  p.fill(tint(color, 0.34));
  for (let i = 0; i < 8; i++) p.stripe(i * W + W * 0.66, W * 0.34, true, 0.8);
  p.fill(shade(color, 0.17));
  for (let i = 0; i < 8; i++) p.stripe(i * W + W * 0.9, W * 0.12, true, 0.6);
  p.fill(shade(color, 0.36));
  for (let i = 0; i < 8; i++) p.down(i * W + W * 0.98, { w: 2.6, vary: 0.55, gap: 0.12, gapLen: 20, wob: 0.7 });
  p.fill(ink);
  for (let i = 0; i < 8; i++) p.line(i * W + 11, r.range(0, 200), i * W + 11, r.range(260, 470), { w: 2.2, gap: 0.8, gapLen: 24, taper: 20 });
  p.fill(tint(color, 0.65));
  for (const v of [150, 406]) { // laps between sheets
    const wave: Pts = [], shadow: Pts = [];
    for (let x = 0; x <= S; x += W / 8) { const t = (x / W) % 1, h = Math.sin(t * Math.PI * 2 + 0.7) * 5; wave.push(x, v + h); shadow.push(x, v + h + 11); }
    const back: Pts = []; for (let k = shadow.length - 2; k >= 0; k -= 2) back.push(shadow[k], shadow[k + 1]);
    p.area([...wave, ...back]).fill(shade(color, 0.42), 0.7);
    p.ribbon(wave, { w: 3.6, vary: 0.45, wob: 0.6, loop: true }).fill(ink);
    for (let i = v === 150 ? 0 : 1; i < 8; i += 2) {
      const x = i * W + W * 0.46, y = v - 16, l = r.range(40, 110);
      p.area([x - 5, y, x + 5, y, x + 3.5, y + l * 0.5, x + 1, y + l, x - 1.5, y + l * 0.92, x - 4, y + l * 0.4]).area([x + 5, y + 2, x + 9, y + 3, x + 7, y + l * 0.45, x + 5, y + l * 0.55]).fill(rust, 0.8);
      p.dot(x, y, 9, 8).fill(rust); rivet(p, x, y, 5.5, color);
    }
    for (let k = 0; k < 6; k++) { const x = r.range(0, S); p.area(p.blob(x, v + 1, r.range(7, 20), r.range(3, 6), 0.3, 7)); }
    p.fill(rust, 0.85);
  }
};

/** Steel plates 2 x 2: two with tread, two smooth and riveted. color2 = stencilled markings (none if left out). */
const metalplate: Paint = (p, color, color2, color3) => {
  const r = p.r, ink = inkOf(color, 0.55), rust = color3 ?? shade(color, 0.14), H = S / 2, tones = [color, tint(color, 0.12), shade(color, 0.05), color];
  p.ground(shade(color, 0.55));
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const n = j * 2 + i, x = i * H + 3, y = j * H + 3, w = H - 6, c = tones[n], o = p.slab(x, y, w, w, 10, 1.2);
    p.area(o).fill(shade(c, 0.26)); p.area(p.slab(x + 1, y + 1, w - 4.5, w - 5, 9, 1)).fill(c);
    if (i === j) { // tread
      for (let b = 0; b < 7; b++) for (let a = 0; a < 7; a++) { const s = (a + b) % 2 ? 1 : -1, cx = x + 28 + a * 32.3, cy = y + 28 + b * 32.3; p.dot(cx + 1.6, cy + 2.4, 12.5, 3.9, 0.04, s * 0.785); }
      p.fill(shade(c, 0.3));
      for (let b = 0; b < 7; b++) for (let a = 0; a < 7; a++) { const s = (a + b) % 2 ? 1 : -1, cx = x + 28 + a * 32.3, cy = y + 28 + b * 32.3; p.dot(cx, cy, 12, 3.4, 0.04, s * 0.785); }
      p.fill(tint(c, 0.32));
    } else {
      p.brush(x + 14, y + w * 0.3, x + w * 0.8, y + w * 0.22, 60).fill(tint(c, 0.12), 0.8); p.brush(x + w * 0.3, y + w * 0.82, x + w - 10, y + w * 0.74, 50).fill(shade(c, 0.05), 0.85);
      for (const [a, b] of [[0.18, 0.62], [0.5, 0.18], [0.62, 0.7]]) p.line(x + w * a, y + w * b, x + w * a + r.range(30, 62), y + w * b - r.range(10, 34), { w: 1.8, taper: 24, tip: 0.1 });
      p.fill(tint(c, 0.6));
      for (const [a, b] of [[0.3, 0.4], [0.72, 0.36]]) p.line(x + w * a, y + w * b, x + w * a + r.range(20, 44), y + w * b + r.range(8, 20), { w: 1.8, taper: 20, tip: 0.1 });
      p.fill(shade(c, 0.24));
      if (color2) { if (i) letters(p, '09', x + w * 0.5, y + w * 0.36, 58, { color: color2, weight: 0.2, align: 'center', wonk: 0.15, alpha: 0.9 }); else motif(p, 'fish', x + w * 0.5, y + w * 0.52, 44, { fill: color2, alpha: 0.9 }); }
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) {
        const rx = x + 17 + a * (w - 34), ry = y + 17 + b * (w - 34);
        if (b < 1 && r.chance(0.6)) p.area([rx - 4, ry, rx + 4, ry, rx + 1.5, ry + r.range(18, 40), rx - 2, ry + r.range(14, 30)]).fill(rust, 0.9);
        rivet(p, rx, ry, 5.6, c);
      }
    }
    p.line(x + 13, y + 6, x + w * 0.8, y + 6, { w: 3, gap: 0.6, gapLen: 14 }).line(x + 6, y + 13, x + 6, y + w * 0.6, { w: 3, gap: 0.4, gapLen: 12 }).fill(tint(c, 0.6));
    p.lit(o, { w: 3.4, vary: 0.5, wob: 0.6, over: 3 }, 1, 1).fill(ink);
  }
};

/** Steel grating: flat bars along V, twisted rods across, and the dark (color2) underneath. */
const grate: Paint = (p, color, color2) => {
  const r = p.r, below = color2 ?? shade(color, 0.6, 0.8), ink = shade(below, 0.3), W = S / 8;
  p.ground(below);
  for (const v of [90, 346]) p.stripe(v, 46, false, 4); // something far below
  p.fill(tint(below, 0.09));
  for (let j = 0; j < 4; j++) p.stripe(j * 128 + 62, 13, false, 0.8);
  p.fill(shade(color, 0.26));
  for (let j = 0; j < 4; j++) { p.across(j * 128 + 64, { w: 2.4, gap: 0.5, gapLen: 20 }); }
  p.fill(tint(color, 0.15));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) p.line(i * 32 + 6, j * 128 + 73, i * 32 + 16, j * 128 + 64, { w: 2.2, taper: 4 });
  p.fill(shade(color, 0.45));
  for (let i = 0; i < 8; i++) p.stripe(i * W + 24, 23, true, 0.4);
  p.fill(ink, 0.75);
  for (let i = 0; i < 8; i++) p.stripe(i * W + 18, 21, true, 0.45);
  p.fill(color);
  for (let i = 0; i < 8; i++) p.stripe(i * W + 32, 7.5, true, 0.7);
  p.fill(shade(color, 0.22));
  for (let i = 0; i < 8; i++) p.down(i * W + 21, { w: 3, gap: 0.4, gapLen: 24, vary: 0.5 });
  p.fill(tint(color, 0.5));
  for (let i = 0; i < 8; i++) p.down(i * W + 39.5, { w: 2.4, vary: 0.5, wob: 0.6 });
  p.fill(ink);
  for (const [x, y] of p.scatter(16)) { const i = Math.floor(x / W); p.area([i * W + 19, y, i * W + 24, y + 3, i * W + 19, y + r.range(6, 11)]); }
  p.fill(ink, 0.8);
};

/** A riveted lattice beam running along U: flanges above and below, crossed braces between. */
const girder: Paint = (p, color, color2, color3) => {
  const r = p.r, dark = color2 ?? shade(color, 0.52, 0.5), primer = color3 ?? shade(color, 0.18), ink = inkOf(color, 0.62), y0 = 92, y1 = 420, mid = 256;
  p.ground(dark);
  p.brush(60, 200, 420, 190, 70).fill(shade(dark, 0.16), 0.8);
  for (const s of [1, -1]) { // braces: the second lies over the first
    const at = (t: number, o: number): [number, number] => { const x = t * S, y = s > 0 ? y0 + t * (y1 - y0) : y1 - t * (y1 - y0), k = 30, nx = (-(y1 - y0) * s) / 608, ny = 512 / 608; return [x + nx * o * k, y + ny * o * k]; };
    const band = (a: number, b: number): Pts => [...at(-0.1, a), ...at(0.5, a + 0.02), ...at(1.1, a), ...at(1.1, b), ...at(0.5, b + 0.02), ...at(-0.1, b)];
    p.area(band(-0.86, 1.36)).fill(ink, 0.6); p.area(band(-1, 1)).fill(s > 0 ? shade(color, 0.07) : color); p.area(band(0.62, 1)).fill(shade(color, 0.24));
    p.ribbon([...at(-0.1, -0.74), ...at(1.1, -0.74)], { w: 3.4, gap: 0.5, gapLen: 18 }).fill(tint(color, 0.42));
    p.ribbon([...at(-0.1, 1), ...at(1.1, 1)], { w: 3.4, vary: 0.5 }).ribbon([...at(-0.1, -1), ...at(1.1, -1)], { w: 2.4, vary: 0.5 }).fill(ink);
  }
  const plate = (x: number, y: number, q: number): void => {
    const o = p.slab(x - q, y - q, 2 * q, 2 * q, 16, 2); p.area(o.map((v, i) => v + (i % 2 ? 6 : 3))).fill(ink, 0.7); p.area(o).fill(tint(color, 0.07));
    p.lit(o, { w: 3.2, gap: 0.5 }, 0, 0.9).fill(tint(color, 0.5)); p.ribbon(o, { w: 2.8, vary: 0.5 }, true).fill(ink);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rivet(p, x + a * q * 0.55, y + b * q * 0.55, 7.5, color);
  };
  plate(mid, mid, 46); plate(0, y0 + 20, 48); plate(0, y1 - 20, 48);
  for (const [y, h] of [[0, y0], [y1, S - y1]]) {
    p.box(0, y, S, h).fill(color); p.brush(40, y + h * 0.4, 330, y + h * 0.36, h * 0.4).fill(tint(color, 0.13), 0.85);
    p.box(0, y + h - 14, S, 14).fill(shade(color, 0.2)); p.box(0, y + h, S, 9).fill(ink, 0.55);
    p.across(y + 7, { w: 4, gap: 0.45, gapLen: 24 }).fill(tint(color, 0.5));
    p.across(y + h, { w: 4, vary: 0.45 }).across(y, { w: 4, vary: 0.45 }).fill(ink);
    for (let i = 0; i < 8; i++) rivet(p, i * 64 + 32, y + h * 0.45, 8.5, color);
  }
  // knocks and chips down to the primer
  for (const [x, y] of [[120, 470], [388, 30], [300, 86], [210, 424]]) { const o = p.blob(x, y, r.range(9, 20), r.range(5, 8), 0.4, 7); p.area(o).fill(primer); p.lit(o, { w: 2 }, 1, 0.8).fill(ink, 0.8); }
  specks(p, 10, 1.5, 3, primer);
};

export const roofs = {
  shingles: { paint: shingles },
  rooftiles: { paint: rooftiles },
  thatch: { paint: thatch },
  corrugated: { paint: corrugated },
  metalplate: { paint: metalplate, detail: 1.3 },
  grate: { paint: grate, stripes: 8 },
  girder: { paint: girder },
} satisfies Family;
