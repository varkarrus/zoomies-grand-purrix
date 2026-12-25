// Neon, night skies, scales, and the marks cats leave on the world.
import type { Hex } from '../../core/types.ts';
import { S, chroma, family, inkOf, lch, lift, lum, mix, shade, soften, tint, tone, type Family, type Paint, type Painter, type Pts } from './kit.ts';
import { grain, nail, rivet, specks } from './common.ts';
import { letters, motif, textWidth, type Motif } from './motifs.ts';

/** A glowing line: halo, tube, hot core. */
function tube(p: Painter, draw: (w: number) => void, w: number, c: Hex, ground: Hex): void {
  for (const [k, m] of [[6.5, 0.1], [4.2, 0.2], [2.5, 0.42]]) { draw(w * k); p.fill(mix(ground, c, m)); }
  draw(w * 1.25); p.fill(c); draw(w * 0.5); p.fill(tint(c, 0.72));
}

/** Glowing grid, 2 x 2. color2 = lines. */
const neongrid: Paint = (p, color, color2) => {
  const line = color2 ?? lch(0.8, 0.15, chroma(color) > 0.03 && lum(color) > 0.35 ? 90 : 200), q = S / 2;
  p.ground(color);
  for (const [x, y] of [[0, 0], [q, q]]) p.box(x + q / 2, y + q / 2, q, q); p.fill(tint(color, 0.025));
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i * 2) % 8 !== 4 && (j * 2) % 8 !== 4) { const x = i * 64, y = j * 64; p.line(x - 5, y, x + 5, y, { w: 2.4, tip: 0.6 }).line(x, y - 5, x, y + 5, { w: 2.4, tip: 0.6 }); } p.fill(mix(color, line, 0.3));
  tube(p, (w) => { for (const e of [q / 2, q * 1.5]) p.stripe(e - w / 2, w, true, 0.9).stripe(e - w / 2, w, false, 0.9); }, 9, line, color);
  for (const x of [q / 2, q * 1.5]) for (const y of [q / 2, q * 1.5]) p.dot(x, y, 13).fill(line).dot(x, y, 7.5).fill(tint(line, 0.8)); // where the tubes meet
  motif(p, 'paw', 0, 0, 34, { ink: mix(color, line, 0.42), w: 3.4, rot: 0.2 }); motif(p, 'fish', q, q, 40, { ink: mix(color, line, 0.42), w: 3.4, rot: -0.2 });
};

/** Circuit board. color2 = traces, color3 = pads and chips. */
const circuit: Paint = (p, color, color2, color3) => {
  const r = p.r, trace = color2 ?? tint(tone(color, 0.16, 0.3), 0.12), pad = color3 ?? lch(0.82, 0.12, 85), n = 32, q = S / n, busy = new Uint8Array(n * n), at = (x: number, y: number): number => (((y % n) + n) % n) * n + (((x % n) + n) % n);
  p.ground(color);
  for (const [x, y] of p.scatter(5)) p.box(Math.round(x / 64) * 64, Math.round(y / 64) * 64, r.int(1, 3) * 64, r.int(1, 2) * 64); p.fill(tint(color, 0.035)); // copper pours
  const chips: [number, number, number, number, string][] = [[3, 4, 8, 6, 'MEOW-9'], [19, 14, 9, 9, ''], [5, 20, 5, 9, ''], [22, 27, 8, 4, 'NAP']];
  for (const [x, y, w, h] of chips) for (let j = -2; j < h + 2; j++) for (let i = -2; i < w + 2; i++) busy[at(x + i, y + j)] = 1;
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], ends: [number, number][] = [], lines: Pts[] = [];
  const run = (x: number, y: number, d: number, len: number, pin = false): void => {
    const pts: Pts = pin ? [(x - D[d][0]) * q, (y - D[d][1]) * q] : [x * q, y * q]; let k = 0;
    for (; k < len; k++) {
      let nd = r.chance(0.22) ? (d + (r.chance(0.5) ? 1 : 7)) % 8 : d; if (busy[at(x + D[nd][0], y + D[nd][1])]) { nd = [1, 7, 2, 6].map((e) => (d + e) % 8).find((e) => !busy[at(x + D[e][0], y + D[e][1])]) ?? -1; if (nd < 0) break; }
      if (nd !== d && (k || pin)) pts.push(x * q, y * q); d = nd; x += D[d][0]; y += D[d][1]; busy[at(x, y)] = 1;
    }
    if (k > 1) { pts.push(x * q, y * q); lines.push(pts); ends.push([x * q, y * q]); }
  };
  for (const [x, y, w, h] of chips) { for (let i = 0; i < w; i += 2) { run(x + i, y - 2, 6, r.int(3, 9), true); run(x + i + 1, y + h + 1, 2, r.int(3, 9), true); } for (let j = 0; j < h; j += 2) { run(x - 2, y + j, 4, r.int(3, 9), true); run(x + w + 1, y + j + 1, 0, r.int(3, 9), true); } }
  for (let i = 0; i < 40; i++) { const x = r.int(0, n - 1), y = r.int(0, n - 1); if (!busy[at(x, y)]) { busy[at(x, y)] = 1; ends.push([x * q, y * q]); run(x, y, r.int(0, 7), r.int(4, 12)); } }
  for (const l of lines) p.ribbon(l.map((v, i) => v + (i % 2 ? 3 : 1.5)), { w: 7, vary: 0.1, wob: 0.6, taper: 2, tip: 0.8 }); p.fill(shade(color, 0.3));
  for (const l of lines) p.ribbon(l, { w: 6, vary: 0.12, wob: 0.6, taper: 2, tip: 0.8 }); p.fill(trace); for (const l of lines) p.ribbon(l.map((v, i) => v - (i % 2 ? 1.2 : 0.8)), { w: 1.8, vary: 0.4, gap: 1.2, gapLen: 16, wob: 0.4 }); p.fill(tint(trace, 0.5));
  for (const [x, y] of ends) p.dot(x, y, 8.5); p.fill(shade(color, 0.35)); for (const [x, y] of ends) p.dot(x, y, 7); p.fill(pad); for (const [x, y] of ends) p.dot(x, y, 2.8); p.fill(shade(color, 0.45));
  for (const [cx, cy, w, h, name] of chips) {
    const x = cx * q - 8, y = cy * q - 8, W = w * q, H = h * q, body = shade(mix(color, lch(0.3, 0.03, 290), 0.7), 0.35);
    for (let i = 0; i < w; i++) p.box(x + i * q + 4, y - 9, 8, 10).box(x + i * q + 4, y + H - 1, 8, 10); for (let j = 0; j < h; j++) p.box(x - 9, y + j * q + 4, 10, 8).box(x + W - 1, y + j * q + 4, 10, 8); p.fill(pad);
    p.area(p.slab(x, y, W, H, 4, 0.8)).fill(body); p.lit(p.slab(x + 3, y + 3, W - 6, H - 6, 3, 0.5), { w: 2.6, gap: 0.5 }).fill(tint(body, 0.4)); p.dot(x + 11, y + 11, 3.6).fill(tint(body, 0.3));
    if (name) letters(p, name, x + W / 2, y + H / 2 - 8, 16, { color: tint(body, 0.62), align: 'center', weight: 0.17, narrow: 0.9 }); else if (w > 6) motif(p, 'face', x + W / 2, y + H / 2, W * 0.3, { ink: tint(body, 0.62), w: 3 }); else motif(p, 'bone', x + W / 2, y + H / 2, H * 0.36, { fill: tint(body, 0.62), rot: -1.571 });
  }
};

/** Night sky with nebulae, and the constellations of the Cat and the Fish. color2 = stars, color3 = nebula. */
const stars: Paint = (p, color, color2, color3) => {
  const r = p.r, star = color2 ?? lch(0.95, 0.045, 95), neb = color3 ?? tone(color, 0.12, 0.5, 45);
  p.ground(color);
  // clouds of it, in flat torn layers
  for (const [k, m, n] of [[0.18, 1, 5], [0.34, 0.66, 5], [0.55, 0.36, 4]]) { for (const [x, y, s] of [[130, 380, 1], [390, 130, 0.8]]) for (let i = 0; i < n; i++) { const a = i * 1.9 + s, d = 62 * m * s; p.area(p.blob(x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d, 88 * m * s + 8, 46 * m * s + 6, 0.3, 11, -0.5)); } p.fill(mix(color, neb, k * 0.7)); }
  for (const [x, y] of p.scatter(7)) p.brush(x - 60, y + 24, x + 60, y - 24, 26); p.fill(mix(color, neb, 0.28), 0.8);
  const twinkle = [star, tint(neb, 0.55), lch(0.86, 0.08, 230), lch(0.86, 0.09, 40)];
  specks(p, 150, 0.9, 2, mix(color, star, 0.55)); for (const [x, y] of p.scatter(46)) p.dot(x, y, r.range(1.7, 3.2)); p.fill(star);
  p.scatter(18).forEach(([x, y], i) => { const q = r.range(3, 5), c = twinkle[i % 4]; p.dot(x, y, q * 2).fill(mix(color, c, 0.22)); p.dot(x, y, q).fill(c); });
  p.scatter(9).forEach(([x, y], i) => { const q = r.range(9, 19), c = twinkle[i % 3]; motif(p, 'spark', x, y, q * 1.25, { fill: mix(color, c, 0.35), rot: 0.785 }); motif(p, 'spark', x, y, q, { fill: tint(c, 0.4) }); });
  const figure = (pts: Pts, links: number[][]): void => { for (const l of links) for (let i = 1; i < l.length; i++) { const a = 2 * l[i - 1], b = 2 * l[i]; p.line(pts[a], pts[a + 1], pts[b], pts[b + 1], { w: 2, vary: 0.3, taper: 10, tip: 0.3, wob: 0.6 }); } p.fill(mix(color, star, 0.42)); for (let i = 0; i < pts.length; i += 2) { p.dot(pts[i], pts[i + 1], 7).fill(mix(color, star, 0.28)); p.dot(pts[i], pts[i + 1], 3.6 + (i % 3) * 0.6).fill(tint(star, 0.5)); } };
  const X = 246, Y = 196; figure([X, Y, X - 6, Y - 44, X + 16, Y - 26, X + 38, Y - 28, X + 58, Y - 48, X + 60, Y - 4, X + 32, Y + 18, X + 74, Y + 52, X + 82, Y + 104, X + 16, Y + 108, X + 8, Y + 52, X + 116, Y + 96, X + 128, Y + 62, X + 112, Y + 44], [[0, 1, 2, 3, 4, 5, 6, 0], [6, 7, 8, 9, 10, 6], [8, 11, 12, 13]]); // Felis Major
  figure([60, 100, 92, 78, 136, 84, 158, 104, 132, 124, 88, 124, 34, 74, 30, 128], [[0, 1, 2, 3, 4, 5, 0], [0, 6, 7, 0]]); // and Piscis, always just out of reach
};

/** Fish scales hanging toward -V. color2 = lines, color3 = the odd bright one. */
const scales: Paint = (p, color, color2, color3) => {
  const ink = color2 ?? inkOf(color, 0.46), odd = color3 ?? tint(tone(color, 0.04, 0.05, 40), 0.18), rows = 8, per = 4, W = S / per, H = S / rows, R = W / 2 - 2, tones = family(color, 1.1);
  p.ground(ink);
  p.courses(rows, H + 14, (j) => {
    for (let i = 0; i < per; i++) {
      const k = (i * 5 + j * 3) % 16, c = k === 3 || k === 12 ? odd : tones[[0, 1, 2, 0, 3, 5, 0, 1][(i * 3 + j * 5) % 8]], x = (i + (j % 2 ? 0.5 : 0)) * W + W / 2, y = j * H, m = y + H - 3;
      // straight down to where the next row begins, then round: no gap is left between two shoulders
      const u = (s: number, dx = 0, dy = 0): Pts => { const o: Pts = [x - R * s - dx, y]; for (let a = 0; a <= 14; a++) { const t = Math.PI * (1 - a / 14); o.push(x + Math.cos(t) * R * s - dx, Math.max(y, m + Math.sin(t) ** 0.86 * (R + 7) * s - dy)); } o.push(x + R * s - dx, y); return o; };
      p.area(u(1.04)).fill(ink); p.area(u(0.965, 0.5, 2)).fill(shade(c, 0.13)); p.area(u(0.85, 3, 6)).fill(c); p.area(u(0.56, 6, 12)).fill(tint(c, 0.13));
      for (const a of [-0.52, 0, 0.52]) p.line(x + a * R * 0.75, m + 14 - Math.abs(a) * 12, x + a * R * 1.06, m + R * (0.8 - Math.abs(a) * 0.34), { w: 2.8, taper: 18, tip: 0.08 }); p.fill(shade(c, 0.24));
      const arc: Pts = []; for (let a = 2; a <= 6; a++) { const t = Math.PI * (1 - a / 14); arc.push(x + Math.cos(t) * R * 0.8 - 1, m + Math.sin(t) ** 0.86 * (R + 7) * 0.8 - 4); } p.curve(arc, { w: 4.6, vary: 0.4, taper: 16, tip: 0.1 }).fill(tint(c, 0.5));
    }
  });
};

/** Boost pad: two chevrons toward +V. Kept clean, because it has to be read at full tilt. */
const arrows: Paint = (p, color, color2) => {
  const chev = color2 ?? tint(color, 0.82), edge = shade(color, 0.36), H = S / 2;
  p.ground(color);
  for (let j = 0; j < 2; j++) { const y = j * H; p.area([0, y + 226, 256, y + 98, S, y + 226, S, y + 266, 256, y + 138, 0, y + 266]); } p.fill(tint(color, 0.16)); // an echo between the chevrons
  const shape = (y: number, g: number): Pts => { const x = 256, W = 196 + g, t = 92; return [x, y + 34 - g * 1.25, x + W, y + 34 + 98 + g * 0.2, x + W, y + 34 + 98 + t + g * 1.1, x, y + 34 + t + g * 1.2, x - W, y + 34 + 98 + t + g * 1.1, x - W, y + 34 + 98 + g * 0.2]; };
  const cut = (pts: Pts): Pts => { const o: Pts = [], n = pts.length / 2; for (let i = 0; i < n; i++) { const a = 2 * i, b = 2 * ((i + 1) % n); for (let k = 0; k < 4; k++) { const t = 0.03 + (k / 3) * 0.94, e = k === 1 || k === 2 ? p.r.range(-1.2, 1.2) : 0; o.push(pts[a] + (pts[b] - pts[a]) * t + e, pts[a + 1] + (pts[b + 1] - pts[a + 1]) * t + e); } } return o; };
  for (let j = 0; j < 2; j++) p.area(cut(shape(j * H + 9, 9))); p.fill(edge);
  for (let j = 0; j < 2; j++) p.area(cut(shape(j * H, 0))); p.fill(chev);
  for (let j = 0; j < 2; j++) { const y = j * H + 34; p.area([256, y + 58, 452, y + 156, 452, y + 190, 256, y + 92, 60, y + 190, 60, y + 156]); } p.fill(mix(chev, color, 0.26)); // the shaded lower half
  for (let j = 0; j < 2; j++) p.line(76, j * H + 128, 244, j * H + 44, { w: 6, vary: 0.4, gap: 0.5, gapLen: 16, taper: 20, tip: 0.1 }); p.fill(tint(chev, 0.8));
};

/** Diagonal warning stripes, scuffed by paws. */
const hazard: Paint = (p, color, color2) => {
  const r = p.r, dark = color2 ?? lch(0.3, 0.035, 300), q = 64;
  p.ground(color);
  const band = (x: number, w: number, a = 0): void => { const o: Pts = []; for (let k = 0; k <= 8; k++) o.push(x + (k / 8) * S + a + (k % 8 ? r.range(-1.6, 1.6) : 0), S - (k / 8) * S); for (let k = 8; k >= 0; k--) o.push(x + w + (k / 8) * S - a + (k % 8 ? r.range(-1.6, 1.6) : 0), S - (k / 8) * S); p.area(o); };
  for (let i = 0; i < 4; i++) band(i * 128, q); p.fill(dark);
  for (let i = 0; i < 4; i++) for (const [x, w] of [[14, 9], [28, 4]]) { const t = r.range(0, 0.5), l = r.range(0.2, 0.45); p.ribbon([i * 128 + 64 + x + t * S, S - t * S, i * 128 + 64 + x + (t + l) * S, S - (t + l) * S], { w, vary: 0.4, taper: 40, tip: 0.1 }); } p.fill(tint(color, 0.36));
  for (let i = 0; i < 4; i++) { const t = r.range(0, 0.6), l = r.range(0.2, 0.4); p.ribbon([i * 128 + 14 + t * S, S - t * S, i * 128 + 14 + (t + l) * S, S - (t + l) * S], { w: 6, vary: 0.4, taper: 40, tip: 0.1 }); } p.fill(tint(dark, 0.16));
  const chips = p.scatter(22); chips.forEach(([x, y], i) => { const s = p.blob(x, y, r.range(4, 13), r.range(3, 8), 0.45, 7, r.range(0, 3)); p.area(s).fill(i % 3 ? shade(color, 0.3) : tint(dark, 0.3)); }); // chipped paint
  for (const [x, y] of p.scatter(12)) { const a = r.range(-0.5, 0.5), l = r.range(16, 46); p.line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, { w: 2.2, taper: 14, tip: 0.05 }); } p.fill(tint(color, 0.5));
};

/** Whatever this was, it has been scratched. color2 = the scratches. */
const clawmarks: Paint = (p, color, color2) => {
  const r = p.r, cut = color2 ?? shade(color, 0.44), lip = tint(color, 0.46);
  p.ground(color);
  for (const [x, y] of p.scatter(5)) p.brush(x - 90, y, x + 90, y + r.range(-10, 10), 60); p.fill(lift(color, 0.02), 0.8);
  for (const [x, y] of p.scatter(4)) p.brush(x - 70, y, x + 70, y + r.range(-10, 10), 40); p.fill(shade(color, 0.045), 0.8);
  const swipe = (x: number, y: number, l: number, gap: number, a: number, w: number, bend: number): void => {
    const c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number): [number, number] => [x + u * c - v * s, y + u * s + v * c], runs: Pts[] = [];
    for (let k = 0; k < 4; k++) { const v = (k - 1.5) * gap, e = l * [0.82, 1, 0.96, 0.76][k] * r.range(0.93, 1.06), o = r.range(-8, 8); runs.push([...at(-e / 2 + o, v - bend * 0.4), ...at(-e * 0.12 + o, v + bend * 0.6), ...at(e * 0.2 + o, v + bend * 0.5), ...at(e / 2 + o, v - bend * 0.5)]); }
    for (const q of runs) p.curve(q.map((z, i) => z + (i % 2 ? w * 0.3 : w * 0.34)), { w: w * 1.15, vary: 0.45, taper: l * 0.34, tip: 0.05, wob: 1.4 }); p.fill(lip);
    for (const q of runs) p.curve(q, { w, vary: 0.5, taper: l * 0.34, tip: 0.04, wob: 1.4 }); p.fill(cut);
    for (const q of runs) p.curve(q.slice(2, 6).map((z, i) => z - (i % 2 ? w * 0.12 : w * 0.16)), { w: w * 0.4, vary: 0.5, taper: l * 0.2, tip: 0.05 }); p.fill(shade(cut, 0.34));
    for (const q of runs) if (r.chance(0.75)) { const [ex, ey] = [q[6], q[7]], b = a + r.range(-0.9, 0.9); p.curve([ex, ey, ex + Math.cos(b) * w, ey + Math.sin(b) * w, ex + Math.cos(b + 1.6) * w * 1.7, ey + Math.sin(b + 1.6) * w * 1.7], { w: 2.4, taper: 6, tip: 0.2 }); } p.fill(cut); // curled shavings
  };
  swipe(150, 130, 190, 25, 1.18, 9.5, 14); swipe(370, 238, 218, 28, 1.95, 11, -16); swipe(136, 392, 150, 21, 1.42, 8, 10); swipe(404, 460, 120, 18, 0.62, 7, 8); swipe(284, 40, 88, 14, 1.75, 5.4, -6);
  for (const [x, y] of p.scatter(12)) { const a = r.range(0.9, 2.1), l = r.range(12, 36); p.line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, { w: 2.2, taper: 14, tip: 0.05 }); } p.fill(shade(color, 0.22));
};

/** Tracks: a cat, another cat, and a mouse who made it. color2 = prints. */
const pawprints: Paint = (p, color, color2) => {
  const r = p.r, ink = color2 ?? shade(color, 0.27), lip = tint(color, 0.34);
  p.ground(color);
  for (const [x, y] of p.scatter(5)) p.brush(x - 90, y, x + 90, y + r.range(-12, 12), 60); p.fill(lift(color, 0.02), 0.8);
  /** Prints along a path that leaves one side of the sheet and comes back in on the other; nobody steps on anybody's prints. */
  const made: [number, number][] = [];
  const trail = (n: number, q: number, at: (t: number) => [number, number], c: Hex, side: number): void => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, [x, y] = at(t), [x1, y1] = at(t + 0.01), a = Math.atan2(y1 - y, x1 - x), s = i % 2 ? side : -side, px = x - Math.sin(a) * s, py = y + Math.cos(a) * s, rot = a + Math.PI / 2 + r.range(-0.14, 0.14); if (made.some(([u, v]) => Math.hypot(u - px, v - py) < q * 2.3)) continue; made.push([px, py]); motif(p, 'paw', px + 1.5, py + 2.2, q, { fill: lip, rot }); motif(p, 'paw', px, py, q, { fill: r.chance(0.3) ? mix(c, color, 0.22) : c, rot }); } };
  trail(9, 22, (t) => [t * S, 150 + Math.sin(t * 6.283) * 44], ink, 13); trail(10, 18, (t) => [340 + Math.sin(t * 6.283 + 1) * 58, S - t * S], mix(ink, color, 0.12), 10);
  const run = (t: number): [number, number] => [40 + t * 250, 330 + Math.sin(t * 7) * 26 + t * 98]; // a mouse, in some hurry
  for (let i = 0; i < 13; i++) { const t = i / 13, [x, y] = run(t), [x1, y1] = run(t + 0.01), a = Math.atan2(y1 - y, x1 - x); for (const s of [-1, 1]) motif(p, 'paw', x - Math.sin(a) * s * 7 + Math.cos(a) * s * 3, y + Math.cos(a) * s * 7 + Math.sin(a) * s * 3, 4.8, { fill: ink, rot: a + 1.571 }); }
  const tail: Pts = []; for (let i = 0; i <= 16; i++) tail.push(...run(i / 16)); p.ribbon(tail, { w: 2, vary: 0.4, gap: 1.2, gapLen: 12 }).fill(mix(ink, color, 0.35));
  // and its front door, which is only a crack in the wall
  p.curve([286, 452, 292, 436, 304, 430, 316, 437, 321, 453], { w: 2.6, taper: 8 }).fill(mix(ink, color, 0.15)); p.area(soften([293, 454, 296, 442, 304, 437, 312, 443, 315, 454], 3)).fill(mix(ink, color, 0.3));
};

const CARGO: [Motif, string, string][] = [['fish', 'TUNA', 'HANDLE WITH CLAWS'], ['leaf', 'CATNIP', 'FOR MEDICAL USE'], ['drop', 'MILK', 'THIS WAY UP'], ['mouse', 'MICE', 'CLOCKWORK, MOSTLY']];

/** Cargo, 2 crates by 2, no two alike. color2 = stencil, color3 = corner irons (nails if left out). */
const crates: Paint = (p, color, color2, color3) => {
  const r = p.r, ink = inkOf(color, 0.52), stencil = color2 ?? (lum(color) > 0.42 ? shade(color, 0.58) : tint(color, 0.6)), tones = family(color, 0.9), F = 35, H = S / 2, deck = p.deal([0, 1, 2, 3, 5, 0], 40);
  p.ground(ink);
  let nth = 0;
  const board = (x: number, y: number, w: number, h: number, c: Hex, down: boolean): void => {
    const s = p.slab(x, y, w, h, 3, 0.9), line = shade(c, 0.2);
    p.area(s).fill(c);
    p.inside(s, () => { if (down) p.at(x, y, 500, Math.PI / 2, 1, () => grain(p, 0, -w, h, w, line, { n: Math.max(2, Math.round(w / 11)), pen: 1.5, sway: 3 })); else grain(p, x, y, w, h, line, { n: Math.max(2, Math.round(h / 11)), pen: 1.5, sway: 3 }); });
    p.lit(s, { w: 2.4, vary: 0.5, gap: 0.6, gapLen: 12, taper: 14, tip: 0.1 }, 0, 0.95).fill(tint(c, 0.42)); p.lit(s, { w: 2.8, vary: 0.5, taper: 14, tip: 0.1 }, 1, 0.8).fill(shade(c, 0.24));
  };
  CARGO.forEach(([sign, word, small], k) => {
    const x = (k % 2) * H, y = (k >> 1) * H, braced = k === 0 || k === 3, e = 2, tone = (dk = 0): Hex => { const c = tones[deck[nth++]]; return dk ? shade(c, dk) : c; };
    p.box(x + e, y + e, H - 2 * e, H - 2 * e).fill(ink);
    const n = 5, inner = H - 2 * F + 4, t = inner / n;
    for (let i = 0; i < n; i++) if (braced) board(x + F - 2 + i * t + 1, y + F - 4, t - 2, H - 2 * F + 8, tone(0.09), true); else board(x + F - 4, y + F - 2 + i * t + 1, H - 2 * F + 8, t - 2, tone(0.07), false);
    p.box(x + F - 2, y + F - 2, inner, 9).fill(shade(color, 0.42)); p.box(x + F - 2, y + F - 2, 7, inner).fill(shade(color, 0.38), 0.8); // the frame stands proud
    if (braced) p.inside([x + F - 3, y + F - 3, x + H - F + 3, y + F - 3, x + H - F + 3, y + H - F + 3, x + F - 3, y + H - F + 3], () => p.at(x + H / 2, y + H / 2, 210, k ? Math.PI / 4 : -Math.PI / 4, 1, () => { p.box(-150, -14, 300, 35).fill(shade(color, 0.42)); p.area(p.slab(-150, -17, 300, 33, 1, 0.8)).fill(ink); board(-150, -15, 300, 29, tone(), false); }));
    for (const v of [y + 3, y + H - F]) { p.area(p.slab(x + 1, v - 1.5, H - 2, F, 1, 0.8)).fill(ink); board(x + 4, v + 0.5, H - 8, F - 4, tone(), false); }
    for (const u of [x + 3, x + H - F]) { p.area(p.slab(u - 1.5, y + F + 1, F, H - 2 * F - 1, 1, 0.8)).fill(ink); board(u + 0.5, y + F + 2.5, F - 4, H - 2 * F - 4, tone(), true); }
    for (const v of [F * 0.52, H - F * 0.5]) { if (!color3) for (const u of [F * 0.3, F * 0.74, H - F * 0.72, H - F * 0.3]) nail(p, x + u, y + v + r.range(-3, 3), 2.7, color); nail(p, x + H / 2 + r.range(-4, 4), y + v, 2.5, color); }
    for (const u of [F * 0.52, H - F * 0.5]) for (const v of [0.36, 0.64]) nail(p, x + u + r.range(-2, 2), y + H * v, 2.5, color);
    // stencilled, slightly squint, with the bridges a stencil needs
    p.at(x + H / 2, y + H / 2, 120, r.range(-0.07, 0.07), 1, () => {
      const gap = 2.5, wide = Math.min(36, 36 * (152 / textWidth(word, 36, gap)));
      p.ctx.globalAlpha = 0.9; motif(p, sign, 0, -32, 40, { fill: stencil, rot: sign === 'leaf' ? 0.5 : 0 }); letters(p, word, 0, 14, wide, { color: stencil, align: 'center', weight: 0.24, spacing: gap, wonk: 0.1, alpha: 0.9 });
      letters(p, small, 0, 25 + wide, Math.min(10, 1500 / textWidth(small, 10)), { color: stencil, align: 'center', weight: 0.2, wonk: 0.1, alpha: 0.9 });
    });
    for (let i = 0; i < 13; i++) { const u = x + r.range(56, 200), v = y + r.range(60, 200), l = r.range(5, 16); if (braced) p.line(u, v, u + r.range(-1, 1), v + l, { w: r.range(1, 1.9), taper: 6, tip: 0.1 }); else p.line(u, v, u + l, v + r.range(-1, 1), { w: r.range(1, 1.9), taper: 6, tip: 0.1 }); } p.fill(tones[0], 0.85); // paint the grain has shed
    if (color3) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const sx = i ? -1 : 1, sy = j ? -1 : 1, X = x + (i ? H - e : e), Y = y + (j ? H - e : e), L: Pts = [X, Y, X + sx * 58, Y, X + sx * 52, Y + sy * 21, X + sx * 22, Y + sy * 22, X + sx * 21, Y + sy * 52, X, Y + sy * 58]; p.area(L.map((v, q) => v + (q % 2 ? 2.4 : 1.8))).fill(ink); p.area(L).fill(color3); p.ribbon(L, { w: 2.2 }, true).fill(inkOf(color3, 0.5)); p.line(X + sx * 6, Y + sy * 5.5, X + sx * 46, Y + sy * 5, { w: 2, gap: 0.6 }).fill(tint(color3, 0.5)); for (const [u, v] of [[11, 11], [41, 10], [10, 41]]) rivet(p, X + sx * u, Y + sy * v, 3.4, color3); }
  });
};

export const weird = {
  neongrid: { paint: neongrid },
  circuit: { paint: circuit },
  stars: { paint: stars },
  scales: { paint: scales },
  arrows: { paint: arrows },
  hazard: { paint: hazard, stripes: 6 },
  clawmarks: { paint: clawmarks },
  pawprints: { paint: pawprints },
  crates: { paint: crates, detail: 1.2 },
} satisfies Family;
