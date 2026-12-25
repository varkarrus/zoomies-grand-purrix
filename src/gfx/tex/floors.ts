// Floors: wood, tiles, stone chips, marble, mats.
import type { Hex } from '../../core/types.ts';
import { S, chroma, family, hue, inkOf, lch, lift, lum, mix, moved, shade, tint, tone, type Family, type Paint, type Painter, type Pts } from './kit.ts';
import { crack, flame, gleam, grain, knot, nail, type Knot } from './common.ts';
import { motif } from './motifs.ts';

/** Long boards along U: 8 rows, 11 boards. Boards that share a row are close in tone: a dark one next to a pale one is what the eye finds again in every tile. */
const planks: Paint = (p, color, color2) => {
  const r = p.r, gap = color2 ?? inkOf(color, 0.55), tones = family(color), H = S / 8;
  const joints = [[70], [300], [180, 440], [20], [262], [118, 390], [60, 330], [478]];
  const deck = [1, 0, 3, 0, 2, 1, 0, 2, 1, 3, 0];
  const spots: { [n: number]: Knot[] } = { 1: [{ x: 0.7, y: 0.45, r: 6 }], 4: [{ x: 0.28, y: 0.62, r: 5 }], 9: [{ x: 0.52, y: 0.4, r: 6.5 }, { x: 0.66, y: 0.7, r: 3.4 }] };
  const arches: { [n: number]: [number, number] } = { 0: [0.3, 1], 2: [0.72, -1], 5: [0.2, 1], 7: [0.46, 1], 10: [0.7, -1] };
  let n = 0;
  p.ground(color);
  for (let j = 0; j < 8; j++) {
    const y = j * H, xs = joints[j];
    for (let i = 0; i < xs.length; i++, n++) {
      const x = xs[i], w = (i + 1 < xs.length ? xs[i + 1] : xs[0] + S) - x, c = tones[deck[n]], line = shade(c, 0.2);
      p.box(x, y - 0.5, w, H + 1).fill(c);
      // gouache: a lighter pass and a darker one, both along the board
      p.brush(x + w * r.range(0.02, 0.3), y + H * 0.32, x + w * r.range(0.55, 0.95), y + H * 0.29, H * 0.4).fill(tint(c, 0.15), 0.8);
      p.brush(x + w * r.range(0.3, 0.6), y + H * 0.78, x + w * 0.99, y + H * 0.8, H * 0.26).fill(shade(c, 0.065), 0.85);
      const knots = (spots[n] ?? []).map((k) => ({ x: x + w * k.x, y: y + H * k.y, r: k.r }));
      grain(p, x, y + 4, w, H - 8, line, { n: 4, knots, pen: 1.25, sway: 3 });
      for (const k of knots) knot(p, k, c);
      if (arches[n]) flame(p, x + w * arches[n][0], y + H * 0.52, 74, H * 0.24, 3, arches[n][1], line, 1.25);
      p.line(x + 5, y + 3.4, x + w * r.range(0.7, 0.98), y + 3.4, { w: 1.7, gap: 0.6, gapLen: 18, vary: 0.5, wob: 0.5, taper: 14 });
      p.line(x + 3.6, y + 6, x + 3.6, y + H * 0.72, { w: 1.4, taper: 9 });
      p.fill(tint(c, 0.42));
    }
  }
  for (let j = 0; j < 8; j++) {
    const y = j * H;
    p.across(y, { w: 2.9, vary: 0.45, wob: 0.9, wave: 64 });
    for (const x of joints[j]) {
      p.line(x, y, x + r.range(-1, 1), y + H, { w: 2.6, vary: 0.35, wob: 0.6, over: 1, taper: 3, tip: 0.7 });
      // ink collects in the corners
      for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1]]) { const yy = sy ? y + H : y, d = sy ? -1 : 1; p.area([x, yy, x + sx * r.range(5, 9), yy + d * 1, x + sx * 1.2, yy + d * 2, x + sx * 0.3, yy + d * r.range(5, 8)]); }
    }
  }
  p.fill(gap);
  crack(p, [180, 158, 204, 156, 232, 161], 1.9, gap, 1);
  crack(p, [262, 296, 240, 299, 222, 297], 1.6, gap, 0);
  p.hatch(316, 74, 5, 9, 3.6, 2.1, 0, { w: 1.2 }).hatch(456, 138, 4, 8, 3.6, 2.1, 0, { w: 1.2 }).hatch(134, 331, 5, 9, 3.6, 2.1, 0, { w: 1.2 }).hatch(36, 203, 4, 8, 3.6, 2.1, 0, { w: 1.2 }).fill(gap, 0.8);
  for (let j = 0; j < 8; j++) for (const x of joints[j]) for (const s of [-1, 1]) for (const f of [0.25, 0.75]) nail(p, x + s * 9 + r.range(-1, 1), (j + f) * H + r.range(-1, 1), 1.9, color);
};

/** Herringbone at 45 degrees: 2 zigzags across, 8 blocks up. */
const parquet: Paint = (p, color, color2) => {
  const r = p.r, gap = color2 ?? inkOf(color, 0.5), tones = family(color, 1.05), n = 4, a = S / (2 * Math.SQRT2 * n), k = Math.SQRT1_2 * a;
  p.ground(gap);
  // (u, v) count block widths along the two diagonals
  const X = (u: number, v: number): number => (u - v) * k, Y = (u: number, v: number): number => (u + v) * k;
  const lines: Pts[] = [], ups = p.deal([0, 1, 3, 5, 2], 2 * 2 * n), downs = p.deal([0, 2, 6, 3, 1], 2 * 2 * n);
  for (let m = 0; m < 2; m++) for (let i = 0; i < 2 * n; i++) for (const up of [false, true]) {
    const u0 = i + m * n, v0 = i - m * n + (up ? 1 : 0), u1 = up ? u0 + 1 : u0 + n, v1 = up ? v0 + n : v0 + 1, g = 0.035;
    const q = (u: number, v: number): [number, number] => [X(u, v) + r.range(-0.8, 0.8), Y(u, v) + r.range(-0.8, 0.8)];
    const pts: Pts = [...q(u0 + g, v0 + g), ...q(u1 - g, v0 + g), ...q(u1 - g, v1 - g), ...q(u0 + g, v1 - g)];
    // the two directions catch the light differently: that is what makes a herringbone read. Only a little, or it turns to stripes far away
    const c = up ? tint(tones[ups[m * 2 * n + i]], 0.045) : shade(tones[downs[m * 2 * n + i]], 0.012);
    p.area(pts).fill(c);
    const cx = (X(u0, v0) + X(u1, v1)) / 2, cy = (Y(u0, v0) + Y(u1, v1)) / 2, L = n * a;
    p.at(cx, cy, L * 0.6, up ? Math.PI * 0.75 : Math.PI * 0.25, 1, (q2) => {
      if (q2.chance(0.6)) p.brush(-L * 0.42, q2.range(-6, 4), L * q2.range(0.1, 0.42), q2.range(-6, 4), a * 0.42).fill(tint(c, 0.12), 0.8);
      grain(p, -L / 2, -a / 2 + 3, L, a - 6, shade(c, 0.15), { n: 3, pen: 1.7, sway: 2.5 });
      if (q2.chance(0.3)) flame(p, q2.range(-30, 10), 0, L * 0.3, a * 0.26, 2, 1, shade(c, 0.15), 1.7);
      const e = up ? 1 : -1; // lit from the upper left whatever way the block lies
      p.line(-L / 2 + 8, e * (a / 2 - 4.5), L / 2 - q2.range(8, 40), e * (a / 2 - 4.5), { w: 2.4, gap: 0.6, gapLen: 14, wob: 0.5 }).fill(tint(c, 0.38));
    });
    lines.push(pts);
  }
  for (const q of lines) p.line(q[2], q[3], q[4], q[5], { w: 3, over: 2, wob: 0.7 }).line(q[4], q[5], q[6], q[7], { w: 3, over: 2, wob: 0.7 });
  p.fill(gap);
};

/** One glazed tile: flat colour, a thick shaded edge, light along the top. */
function glazed(p: Painter, x: number, y: number, w: number, h: number, c: Hex, ink: Hex, shine: number): void {
  const pts = p.slab(x, y, w, h, 7, 1.6), r = p.r, e = Math.min(w, h) / 121, white = lum(c) > 0.86;
  p.area(pts).fill(shade(c, white ? 0.16 : 0.2));
  const face = p.slab(x + 1, y + 1, w - 5 * e, h - 5.5 * e, 7, 1.2);
  p.area(face).fill(c);
  // a window reflected in the glaze
  if (shine === 2) p.inside(face, () => { p.area([x + w * 0.5, y, x + w * 0.86, y, x + w * 0.3, y + h, x - w * 0.06, y + h]).area([x + w * 0.94, y, x + w * 1.02, y, x + w * 0.46, y + h, x + w * 0.38, y + h]).fill(tint(c, white ? 0.5 : 0.16), 0.75); });
  if (shine === 1) gleam(p, x + w * 0.6, y + h * 0.14, w * 0.2, tint(c, 0.62), 0.95, 5.5 * e);
  p.line(x + 11 * e, y + 7 * e, x + w * r.range(0.55, 0.88), y + 7 * e, { w: 3.2 * e, gap: 0.6, gapLen: 10, wob: 0.5 }).line(x + 7 * e, y + 11 * e, x + 7 * e, y + h * r.range(0.4, 0.75), { w: 3.2 * e, wob: 0.5 }).fill(tint(c, white ? 0.8 : 0.5));
  p.lit(pts, { w: 2.8 * e, wob: 0.5, over: 2 }, 1, 0.95).fill(ink);
}

/** Glazed tiles, 4 x 4. Two of them were painted with love, if there is a colour to do it with (color3). */
const tiles: Paint = (p, color, color2, color3) => {
  const light = lum(color) > 0.6, grout = color2 ?? (light ? shade(color, 0.2) : tint(color, 0.28)), ink = inkOf(color, light ? 0.46 : 0.5), tones = family(color, 0.6);
  p.ground(grout);
  const seq = [0, 1, 0, 2, 3, 0, 5, 0, 0, 4, 0, 1, 2, 0, 3, 0], shine = [0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = i * 128 + 3.5, y = j * 128 + 3.5, c = tones[seq[j * 4 + i]], fish = i === 0 && j === 3;
    glazed(p, x, y, 121, 121, c, ink, shine[j * 4 + i]);
    if (color3 && (fish || (i === 2 && j === 1))) {
      const m = color3, cx = x + 59, cy = y + 58.5;
      for (let q = 0; q < 4; q++) p.at(cx, cy, 80, (q * Math.PI) / 2, 1, () => { p.curve([-48, -24, -46, -42, -40, -47, -24, -48], { w: 4.4, taper: 8 }).curve([-40, -30, -36, -37, -29, -40], { w: 3.4, taper: 7 }).dot(-33, -33, 3).dot(0, -49, 3.4, 2.4).fill(m); });
      if (fish) { motif(p, 'fish', cx, cy - 1, 33, { fill: m, rot: -0.12 }); for (const v of [27, 34]) p.curve([cx - 30, cy + v, cx - 18, cy + v - 4, cx - 6, cy + v, cx + 6, cy + v - 4, cx + 18, cy + v, cx + 30, cy + v - 4], { w: 2.8 }); p.fill(m); continue; }
      motif(p, 'sit', cx - 3, cy + 1, 30, { fill: m }); p.curve([cx - 34, cy + 33, cx, cy + 31, cx + 34, cy + 33], { w: 3.4 }).fill(m); for (const s of [-1, 1]) p.curve([cx + s * 31, cy + 31, cx + s * 30, cy + 20, cx + s * 35, cy + 13], { w: 2.8 }).fill(m); p.dot(cx - 9, cy - 16, 1.7).dot(cx + 2, cy - 16, 1.7).fill(c);
    }
  }
  crack(p, [33, 259, 58, 296, 52, 330, 84, 380], 2.6, ink, 2);
};

const checker: Paint = (p, color, color2, color3) => {
  const b = color2 ?? shade(color, 0.42), grout = color3 ?? shade(mix(color, b, 0.5), 0.3, 0.8), A = family(color, 0.6), B = family(b, 0.8);
  p.ground(grout);
  const da = p.deal([0, 1, 2, 3], 8), db = p.deal([0, 1, 2, 6], 8), shine = [0, 2, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 2];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const n = j * 4 + i, dark = (i + j) % 2 === 1;
    glazed(p, i * 128 + 2, j * 128 + 2, 124, 124, dark ? B[db[n >> 1]] : A[da[n >> 1]], inkOf(dark ? b : color, 0.5), shine[n]);
  }
  crack(p, [388, 200, 420, 214, 450, 206, 470, 240, 508, 250], 2.6, inkOf(b, 0.6), 2);
};

/** Little hexagons, 7 across and 8 up, with a flower here and there. */
const hextiles: Paint = (p, color, color2, color3) => {
  const r = p.r, light = lum(color) > 0.6, grout = color2 ?? (light ? shade(color, 0.2, 0.9) : tint(color, 0.3)), flower = color3 ?? (chroma(color) < 0.05 ? lch(light ? 0.62 : 0.7, 0.085, 235) : light ? shade(color, 0.3) : tint(color, 0.4));
  const w = S / 7, h = S / 8, R = h / 1.5, tones = family(color, 0.55), petals = family(flower, 0.7), ink = inkOf(color, 0.45), deck = p.deal([0, 0, 1, 2, 3, 5, 4], 56);
  p.ground(grout);
  const heart = [[1, 1], [5, 5]];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) {
    const cx = (i + (j % 2 ? 0.5 : 0) + 0.25) * w, cy = (j + 0.5) * h;
    let ring = 9;
    for (const [a, b] of heart) { const dx = Math.abs(cx - (a + (b % 2 ? 0.5 : 0) + 0.25) * w), dy = Math.abs(cy - (b + 0.5) * h); ring = Math.min(ring, Math.round(Math.hypot(Math.min(dx, S - dx), Math.min(dy, S - dy)) / w)); }
    const c = ring === 1 ? petals[r.pick([0, 1, 2])] : ring === 0 ? mix(tones[1], flower, 0.12) : tones[deck[j * 7 + i]];
    const hex = (k: number, dx = 0, dy = 0): Pts => { const o: Pts = []; for (let q = 0; q < 6; q++) { const t = ((q + 0.5) / 6) * Math.PI * 2; o.push(cx + dx + Math.cos(t) * R * k * 1.005 + r.range(-0.7, 0.7), cy + dy + Math.sin(t) * R * k + r.range(-0.7, 0.7)); } return o; };
    const o = hex(0.93);
    p.area(o).fill(shade(c, 0.2)); p.area(hex(0.85, -1.2, -1.6)).fill(c);
    p.ribbon([o[4], o[5] - 1, o[6] + 5, o[7] + 1, o[8] + 5, o[9] + 4].map((v, q) => (q % 2 ? v + 3 : v + 3)), { w: 2.6, gap: 0.5, taper: 12, wob: 0.4 }).fill(tint(c, 0.55));
    p.ribbon([o[10], o[11], o[0], o[1], o[2], o[3], o[4], o[5]], { w: 2.3, wob: 0.4, vary: 0.5, gap: 0.3 }).fill(ink);
  }
};

/** Stone chips set in a flat ground, ground smooth and polished. */
const terrazzo: Paint = (p, color, color2, color3) => {
  const r = p.r, h = hue(color), dark = lum(color) < 0.5;
  const c2 = color2 ?? (dark ? tint(color, 0.45) : shade(color, 0.34)), c3 = color3 ?? lch(Math.min(0.78, lum(color) + (dark ? 0.25 : -0.16)), Math.max(0.09, chroma(color)), h + 150);
  const chips = [c2, c3, tone(mix(c2, c3, 0.5), 0.03, 0.3), tint(color, 0.6), tone(c2, 0.1, -0.1, 34), shade(color, 0.17), tone(c3, -0.12, 0, -14)];
  p.ground(color);
  p.area(p.blob(120, 130, 120, 80, 0.3)).area(p.blob(390, 370, 130, 90, 0.3)).fill(lift(color, 0.022), 0.8);
  const placed: [number, number, number][] = [];
  const free = (x: number, y: number, q: number): boolean => placed.every(([a, b, c]) => { let dx = Math.abs(a - x), dy = Math.abs(b - y); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; return dx * dx + dy * dy > (c + q) ** 2; });
  for (const [n, a, b] of [[13, 24, 36], [34, 11, 18], [120, 3.5, 7.5]]) {
    const cols = p.deal(chips, n);
    for (let i = 0, t = 0; i < n && t < n * 16; t++) {
      const q = r.range(a, b), x = r.range(0, S), y = r.range(0, S);
      if (!free(x, y, q * 0.94 + 2)) continue;
      placed.push([x, y, q]);
      const m = q > 9 ? r.int(5, 7) : r.int(3, 4), pts: Pts = [], a0 = r.range(0, 6), c = cols[i++], sq = r.range(0.62, 0.95), rot = r.range(0, 3);
      for (let k = 0; k < m; k++) { const g = a0 + ((k + r.range(-0.3, 0.3)) / m) * 6.283, l = q * r.range(0.8, 1.06); pts.push(Math.cos(g) * l, Math.sin(g) * l * sq); }
      const o = moved(pts, x, y, rot);
      p.area(o).fill(c);
      if (q > 9) { // stone has a grain: part of every chip is a different tone
        const e = r.int(0, m - 1) * 2, f = (e + 2 * Math.floor(m / 2)) % (2 * m), half: Pts = [o[e], o[e + 1]];
        for (let v = e; v !== f;) { v = (v + 2) % (2 * m); half.push(o[v], o[v + 1]); }
        p.area(half).fill(r.chance(0.5) ? tint(c, 0.14) : shade(c, 0.1));
        if (q > 20) p.ribbon([...o, o[0], o[1]], { w: 1.7, vary: 0.6, gap: 0.9, gapLen: 12, wob: 0.3 }).fill(inkOf(c, 0.34), 0.8);
      }
    }
  }
};

/** Polished slabs, 2 x 2, the veins turned from one to the next. */
const marble: Paint = (p, color, color2, color3) => {
  const r = p.r, vein = color2 ?? (lum(color) > 0.55 ? mix(shade(color, 0.36), lch(0.52, 0.06, 265), 0.6) : tint(color, 0.5)), seam = color3 ?? inkOf(color, 0.42), H = S / 2;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const odd = (i + j) % 2, base = odd ? shade(color, 0.028) : tint(color, 0.1), x = i * H, y = j * H, box: Pts = [x, y, x + H, y, x + H, y + H, x, y + H];
    p.box(x, y, H, H).fill(base);
    p.inside(box, (q) => {
      p.ctx.translate(x + H / 2, y + H / 2); if (odd) p.ctx.scale(-1, 1);
      const flow = (t: number, o: number, off: number): [number, number] => { const u = -190 + t * 380, v = o + (p.wander(t * 4.2, off) - 0.5) * 84 + (p.wander(t * 11, off + 9) - 0.5) * 20; return [u * 0.74 - v * 0.67, u * 0.67 + v * 0.74]; };
      const strand = (o: number, off: number, a: number, b: number): Pts => { const out: Pts = []; for (let t = a; t <= b; t += 0.035) out.push(...flow(t, o, off)); return out; };
      // clouds first, as flat shapes that follow the veins
      for (const [o, w] of [[-96, 34], [30, 52], [120, 24]]) { const off = q.int(0, 99), a = strand(o, off, 0, 1), b = strand(o + w, off + 3, 0, 1), rev: Pts = []; for (let k = b.length - 2; k >= 0; k -= 2) rev.push(b[k], b[k + 1]); p.area([...a, ...rev]); }
      p.fill(odd ? tint(color, 0.16) : shade(color, 0.045), 0.9);
      const core: Pts[] = [], offs = [q.int(0, 99), q.int(0, 99)];
      [-60, 58].forEach((o, k) => p.ribbon(strand(o, offs[k], 0, 1), { w: k ? 17 : 26, vary: 0.9, wob: 3, wave: 40, taper: 60 })); p.fill(mix(vein, color, 0.74)); // the stain on either side of a vein
      for (const [o, w, off] of [[-60, 6.4, offs[0]], [58, 4.4, offs[1]]]) {
        const main = strand(o, off, 0, 1); p.ribbon(main, { w, vary: 0.85, wob: 1.5, wave: 26, taper: 40 }); core.push(main);
        for (let b = 0; b < 3; b++) { const t0 = q.range(0.1, 0.75), s = q.chance(0.5) ? 1 : -1, len = q.range(0.12, 0.3), pts: Pts = []; for (let t = 0; t <= 1.001; t += 0.125) { const [bx, by] = flow(t0 + t * len, o + s * t * t * q.range(40, 74), off); pts.push(bx, by); } p.ribbon(pts, { w: w * 0.5, vary: 0.8, taper: 36, tip: 0.05, wob: 1.2, wave: 24 }); }
      }
      p.fill(mix(vein, color, 0.3));
      for (const m of core) p.ribbon(m, { w: 1.7, vary: 0.8, gap: 0.8, gapLen: 16, wob: 1.6, wave: 26 });
      p.fill(shade(vein, 0.12));
      for (const o of [-128, 4, 132]) p.ribbon(strand(o, q.int(0, 99), q.range(0, 0.3), q.range(0.6, 1)), { w: 1.6, vary: 0.7, gap: 0.5, taper: 30, wob: 1 });
      p.fill(mix(vein, color, 0.45));
    });
    p.line(x + 10, y + 7, x + H * r.range(0.6, 0.9), y + 7, { w: 2.8, gap: 0.5, gapLen: 14 }).line(x + 7, y + 10, x + 7, y + H * r.range(0.4, 0.7), { w: 2.8 }).fill(tint(color, 0.85));
  }
  // polish: a window reflected in two of the slabs
  for (const [x, y] of [[0, 0], [H, H]]) p.inside([x + 5, y + 5, x + H - 5, y + 5, x + H - 5, y + H - 5, x + 5, y + H - 5], () => { for (const [a, w] of [[40, 46], [104, 14]]) p.area([x + a, y + H, x + a + w, y + H, x + a + w + 150, y, x + a + 150, y]); p.fill(tint(color, 0.95), 0.5); });
  for (const v of [0, H]) p.across(v, { w: 3, vary: 0.4, wob: 0.8 }).down(v, { w: 3, vary: 0.4, wob: 0.8 });
  p.fill(seam);
};

/** The lucky four-and-a-half mat room: four mats chasing each other round a half one. */
const tatami: Paint = (p, color, color2) => {
  const U = S / 3, heri = color2 ?? lch(0.33, 0.07, hue(color) + 110), gold = tint(heri, 0.5), tones = family(color, 0.7), ink = inkOf(color, 0.5);
  const mats: [number, number, number, number, boolean, Hex][] = [[0, 0, 2, 1, true, tint(tones[1], 0.06)], [2, 0, 1, 2, false, shade(tones[0], 0.03)], [1, 2, 2, 1, true, tint(tones[0], 0.08)], [0, 1, 1, 2, false, shade(mix(tones[0], tones[4], 0.35), 0.015)], [1, 1, 1, 1, true, tones[5]]];
  for (const [mx, my, mw, mh, flat, c] of mats) {
    const L = (flat ? mw : mh) * U, W = (flat ? mh : mw) * U; // long side along local x, rushes run across it
    p.box(mx * U, my * U, mw * U, mh * U).fill(c);
    p.at((mx + mw / 2) * U, (my + mh / 2) * U, L * 0.8, flat ? 0 : Math.PI / 2, 1, (q) => {
      p.brush(-L * 0.45, -W * 0.14, L * q.range(0, 0.4), -W * 0.18, W * 0.34).fill(tint(c, 0.12), 0.7);
      p.brush(-L * q.range(-0.1, 0.2), W * 0.24, L * 0.46, W * 0.22, W * 0.24).fill(shade(c, 0.045), 0.7);
      const e = W / 2 - 12;
      for (let x = -L / 2 + 4; x < L / 2 - 2; x += 5.7) { const a = q.chance(0.35) ? q.range(-e, e * 0.3) : -e, b = q.chance(0.35) ? q.range(-e * 0.3, e) : e; if (b - a > 16) p.line(x, a, x + q.range(-0.5, 0.5), b, { w: 1.25, vary: 0.5, wob: 0.35, gap: 1.1, gapLen: 7, taper: 8 }); }
      p.fill(shade(c, 0.13));
      for (let x = -L / 2 + 6.6; x < L / 2 - 2; x += 10.4) if (q.chance(0.6)) { const y = q.range(-e, e * 0.7); p.line(x, y, x, y + q.range(10, 40), { w: 1, taper: 8 }); }
      p.fill(tint(c, 0.4));
      for (const s of [-1, 1]) { // the cloth border
        const y = s * (W / 2 - 6);
        p.box(-L / 2, y - 6, L, 12).fill(heri);
        for (let x = -L / 2 + 8; x < L / 2 - 4; x += 13.5) p.area([x, y - 2.8, x + 3.4, y, x, y + 2.8, x - 3.4, y]);
        p.fill(gold);
        p.line(-L / 2 + 2, y - s * 6.4, L / 2 - 2, y - s * 6.4, { w: 1.4, wob: 0.3 }).fill(inkOf(heri, 0.5));
      }
    });
  }
  for (const [mx, my, mw, mh] of mats) { const x = mx * U, y = my * U; p.line(x, y, x + mw * U, y, { w: 2.6, wob: 0.6, over: 2 }).line(x, y, x, y + mh * U, { w: 2.6, wob: 0.6, over: 2 }); }
  p.fill(ink);
};

export const floors = {
  planks: { paint: planks },
  parquet: { paint: parquet },
  tiles: { paint: tiles },
  checker: { paint: checker },
  hextiles: { paint: hextiles },
  terrazzo: { paint: terrazzo },
  marble: { paint: marble },
  tatami: { paint: tatami, detail: 1.4 },
} satisfies Family;
