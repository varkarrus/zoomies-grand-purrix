// Out of doors: meadow, earth, sand, bark, leaves, snow, ice, water and stone.
import type { Hex } from '../../core/types.ts';
import { S, cells, centroid, family, inkOf, inset, lch, lift, lum, mix, shade, soften, tint, tone, type Family, type Paint, type Painter, type Pts, type Stamp } from './kit.ts';
import { crack, gleam } from './common.ts';
import { motif } from './motifs.ts';

/** `n` blades fanning up from (x, y). */
function tuft(p: Painter, x: number, y: number, n: number, h: number, w: number, spread = 0.55, lean = 0): void {
  const r = p.r;
  for (let k = 0; k < n; k++) {
    const u = n > 1 ? (k / (n - 1)) * 2 - 1 : 0, l = h * (1 - 0.35 * Math.abs(u)) * r.range(0.78, 1.15), dx = (u * spread + lean) * h * r.range(0.8, 1.2), x0 = x + u * w * n * 0.32;
    p.curve([x0, y, x0 + dx * 0.32, y - l * 0.6, x0 + dx, y - l], { w, vary: 0.2, taper: l * 0.85, tip: 0.06, wob: 0.3 });
  }
}

/** Leaf outline growing from (x, y) in direction `a`; `side` 1 or -1 gives only that half. */
function leaf(x: number, y: number, a: number, l: number, w: number, bend = 0, side = 0): Pts {
  const c = Math.cos(a), s = Math.sin(a), o: Pts = [], T = [0, 0.07, 0.2, 0.38, 0.58, 0.78, 0.92, 1];
  const q = (t: number, v: number): void => { const u = t * l, k = v * w * Math.sin(Math.PI * t ** 0.78) * (1 - 0.18 * t) + bend * Math.sin(t * Math.PI) * l; o.push(x + u * c - k * s, y + u * s + k * c); };
  if (side >= 0) for (const t of T) q(t, 1); else for (const t of T) q(t, 0);
  if (side <= 0) for (let i = T.length - 2; i > 0; i--) q(T[i], -1); else for (let i = T.length - 2; i > 0; i--) q(T[i], 0);
  return o;
}

/** Meadow: overlapping tussocks, a few daisies, and exactly one four-leaf clover. */
const grass: Paint = (p, color, color2, color3) => {
  const r = p.r, blade = color2 ?? shade(color, 0.2), petal = color3 ?? lch(0.97, 0.02, 95), tones = family(color, 0.62), n = 46, deck = p.deal([0, 0, 1, 2, 5, 4], n);
  p.ground(color);
  p.scatter(n, 8).sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => {
    const c = tones[deck[i]], w = r.range(38, 62), h = r.range(17, 27);
    p.area(soften([x - w, y + 26, x - w * 0.8, y - 1, x - w * 0.3, y - 9, x + w * 0.3, y - 9, x + w * 0.8, y - 1, x + w, y + 26, x, y + 40], 3));
    for (let k = 0; k < 8; k++) { const u = (k / 7) * 2 - 1, bx = x + u * w * 0.84, by = y - 5 + 9 * u * u, l = h * r.range(0.65, 1.2); p.curve([bx, by + 8, bx + u * 3, by - l * 0.5, bx + u * 7 + r.range(-4, 4), by - l], { w: 9, vary: 0.2, taper: l, tip: 0.05, wob: 0.4 }); }
    p.fill(c);
    tuft(p, x + r.range(-14, 14), y + r.range(2, 10), r.int(2, 4), h, 3.6, 0.5); if (r.chance(0.5)) tuft(p, x + r.range(-34, 34), y + r.range(6, 20), 2, h * 0.7, 3.2); p.fill(mix(blade, c, 0.18));
    if (r.chance(0.7)) { tuft(p, x + r.range(-28, 28), y + r.range(-6, 8), r.int(1, 2), h * 0.9, 3.2, 0.4); p.fill(tint(c, 0.24)); }
  });
  const clover = (x: number, y: number, q: number, m: number): void => {
    const a0 = r.range(0, 6), c = m === 4 ? tint(blade, 0.16) : blade;
    for (const pass of [0, 1]) { for (let k = 0; k < m; k++) motif(p, 'heart', x + Math.cos(a0 + (k / m) * 6.283) * q * 0.62 + (pass ? 0 : 1.5), y + Math.sin(a0 + (k / m) * 6.283) * q * 0.62 + (pass ? 0 : 3), q * 0.55, { fill: pass ? c : shade(blade, 0.3), rot: a0 + (k / m) * 6.283 + Math.PI / 2 }); }
    for (let k = 0; k < m; k++) { const a = a0 + (k / m) * 6.283; p.line(x + Math.cos(a) * q * 0.2, y + Math.sin(a) * q * 0.2, x + Math.cos(a) * q * 0.9, y + Math.sin(a) * q * 0.9, { w: 1.6, taper: 5 }); } p.fill(tint(c, 0.4));
  };
  p.scatter(7).forEach(([x, y], i) => clover(x, y, i ? r.range(11, 14) : 16, i ? 3 : 4));
  p.scatter(8).forEach(([x, y], i) => { // daisies, in all states of repair
    const q = r.range(8.5, 12.5), m = r.int(8, 10), a0 = r.range(0, 6), bald = i === 3 ? 3 : 0;
    p.dot(x + 2, y + 4, q * 1.05, q * 0.9).fill(blade);
    for (let k = bald; k < m; k++) { const a = a0 + (k / m) * 6.283; p.area(leaf(x + Math.cos(a) * 2, y + Math.sin(a) * 2, a, q * r.range(0.9, 1.1), q * 0.23)); } p.fill(petal); // she loves me, she loves me not
    p.dot(x, y, q * 0.34).fill(lch(0.82, 0.16, 85)); p.dot(x + 0.8, y + 1, q * 0.17).fill(lch(0.68, 0.15, 65));
  });
};

/** Trodden earth. color2 = pebbles, color3 = stray grass (none if left out). */
const dirt: Paint = (p, color, color2, color3) => {
  const r = p.r, stone = color2 ?? tone(color, 0.15, -0.55), ink = shade(color, 0.34, 0.9);
  p.ground(color);
  for (const [x, y] of p.scatter(7)) p.brush(x - 86, y, x + 86, y + r.range(-16, 16), r.range(34, 60)); p.fill(lift(color, 0.02));
  for (const [x, y] of p.scatter(6)) p.brush(x - 70, y, x + 70, y + r.range(-14, 14), r.range(18, 34)); p.fill(shade(color, 0.05));
  for (const [x, y] of p.scatter(30)) { const w = r.range(5, 12); p.curve([x - w, y - r.range(0, 4), x, y + w * 0.3, x + w, y - r.range(0, 5)], { w: 3, vary: 0.5, taper: 12, tip: 0.1 }); } p.fill(shade(color, 0.2));
  for (const [x, y] of p.scatter(26)) { const w = r.range(5, 11); p.curve([x - w, y, x, y - w * 0.3, x + w, y], { w: 2.8, vary: 0.5, taper: 10, tip: 0.1 }); } p.fill(tint(color, 0.24));
  crack(p, [300, 60, 352, 84, 398, 70, 436, 98], 3, ink, 2); crack(p, [64, 392, 104, 420, 150, 410], 2.6, ink, 1);
  p.scatter(24).forEach(([x, y]) => { // pebbles
    const q = 3.5 + 11 * r.next() ** 2, s = p.blob(x, y, q * 1.2, q * 0.86, 0.16, 7, r.range(-0.5, 0.5)), c = mix(stone, color, r.range(0, 0.4));
    p.area(p.blob(x + q * 0.25, y + q * 0.42, q * 1.26, q * 0.9, 0.1, 7)).fill(ink); p.area(s).fill(c);
    if (q > 6) { p.lit(s, { w: q * 0.3, taper: 6 }, 1, 0.9).fill(shade(c, 0.16)); p.lit(inset(s, q * 0.28), { w: q * 0.2, taper: 5 }, 0, 0.7).fill(tint(c, 0.45)); }
  });
  [[168, 212, 0.5], [214, 150, 0.7], [390, 330, -2.3], [336, 374, -2.5]].forEach(([x, y, a]) => { motif(p, 'paw', x + 1, y + 2.5, 15, { fill: tint(color, 0.16), rot: a }); motif(p, 'paw', x, y, 15, { fill: shade(color, 0.17), rot: a }); });
  if (color3) p.scatter(9).forEach(([x, y]) => { tuft(p, x, y, r.int(3, 5), r.range(20, 32), 5, 0.7); p.fill(color3); tuft(p, x + 3, y + 2, 2, 17, 3, 0.6); p.fill(shade(color3, 0.22)); });
};

/** Wind-blown sand: ripples along U, and what the tide forgot. */
const sand: Paint = (p, color, color2, color3) => {
  const r = p.r, dark = color2 ?? shade(color, 0.14), shell = color3 ?? tint(mix(color, lch(0.8, 0.08, 20), 0.5), 0.45), ink = inkOf(color, 0.42), N = 48;
  p.ground(color);
  for (const [x, y] of p.scatter(5)) p.brush(x - 110, y, x + 110, y + r.range(-8, 8), 46); p.fill(lift(color, 0.026), 0.9);
  const rows = 9;
  // each ripple is one crisp-topped crescent that swells and dies along its length
  const crest = (j: number, t: number): number => (j + 0.5) * (S / rows) + Math.sin(t * 6.283 + j * 0.8) * 9 + (p.wander(t * 5, 40 + j * 23, 5) - 0.5) * 26;
  const band = (j: number, dy: number, thick: number, cut: number, off: number): void => {
    const o: Pts = []; for (let i = 0; i <= N; i++) o.push((i / N) * S, crest(j, i / N) + dy);
    for (let i = N; i >= 0; i--) o.push((i / N) * S, crest(j, i / N) + dy + Math.max(0, p.wander((i / N) * 9, off + j * 61, 9) - cut) * thick);
    p.area(o);
  };
  for (let j = 0; j < rows; j++) band(j, 0, 24, 0.3, 7); p.fill(mix(dark, color, 0.45));
  for (let j = 0; j < rows; j++) band(j, 0, 13, 0.36, 7); p.fill(dark);
  for (let j = 0; j < rows; j++) band(j, -5, 6, 0.42, 90); p.fill(tint(color, 0.45));
  for (let i = 0; i < 90; i++) p.dot(r.range(0, S), r.range(0, S), r.range(1, 2)); p.fill(shade(color, 0.24));
  // a cockle, a whelk and a starfish
  p.at(142, 350, 40, -0.5, 1, () => {
    const fan: Pts = [0, 15]; for (let k = 0; k <= 8; k++) { const a = Math.PI * (1.06 + (k / 8) * 0.88); fan.push(Math.cos(a) * 21, 4 + Math.sin(a) * 22); }
    const s = soften(fan, 3); p.area(moveBy(s, 2, 4)).fill(dark); p.area(s).fill(shell);
    for (let k = 1; k < 8; k++) { const a = Math.PI * (1.06 + (k / 8) * 0.88); p.line(0, 13, Math.cos(a) * 18, 4 + Math.sin(a) * 19, { w: 1.7, taper: 5 }); } p.ribbon(s, { w: 2.2, gap: 0.6 }, true).fill(ink);
  });
  p.at(392, 146, 40, 0.4, 1, () => {
    const s = soften([-24, 2, -12, -11, 4, -14, 17, -5, 16, 8, 2, 13, -12, 9], 4), c = tint(shell, 0.35);
    p.area(moveBy(s, 2, 4)).fill(dark); p.area(s).fill(c); for (const x of [-12, -3, 6]) p.curve([x - 2, -11 - x * 0.1, x + 4, 0, x, 11], { w: 2, taper: 6 }); p.ribbon(s, { w: 2.2, gap: 0.5 }, true).fill(ink); p.dot(11, 3, 5, 3, 0.1, 0.4).fill(shade(shell, 0.3));
  });
  p.at(282, 446, 40, 0.3, 1, () => { p.dot(0, 0, 1); motif(p, 'star', 2, 5, 21, { fill: dark }); motif(p, 'star', 0, 0, 20, { fill: mix(shell, lch(0.7, 0.16, 45), 0.6), ink, w: 2.2 }); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 - 1.571; for (const q of [5, 9, 13]) p.dot(Math.cos(a) * q, Math.sin(a) * q, 1.3); } p.fill(tint(shell, 0.5)); });
};
const moveBy = (pts: Pts, x: number, y: number): Pts => pts.map((v, i) => v + (i % 2 ? y : x));

/** Loose pebbles, close-packed. */
const gravel: Paint = (p, color, color2) => {
  const r = p.r, gap = color2 ?? shade(color, 0.46, 0.7), stones = cells(r, 10, 11, 0.8), tones = family(color, 1.05), deck = p.deal([0, 1, 2, 3, 4, 5, 6, 0], stones.length);
  p.ground(gap);
  const S1: { s: Pts; c: Hex }[] = stones.map(({ pts }, i) => ({ s: soften(inset(pts, r.range(1.5, 5)), 3), c: tones[deck[i]] }));
  for (const c of new Set(S1.map((q) => q.c))) { const mine = S1.filter((q) => q.c === c); for (const { s } of mine) p.area(s); p.fill(c); for (const { s } of mine) p.lit(inset(s, 1.5), { w: 5, vary: 0.5, taper: 14, tip: 0.1 }, 1, 1.15); p.fill(shade(c, 0.15)); for (const { s } of mine) p.lit(inset(s, 5), { w: 3, vary: 0.5, taper: 9, tip: 0.1 }, 0, 0.75); p.fill(tint(c, 0.4)); }
  for (const [x, y] of p.scatter(26)) p.area(p.blob(x, y, r.range(4, 7), r.range(3, 5.5), 0.2, 6)); p.fill(tint(color, 0.12)); // small change on top
};

/** Bark: long furrows along V that part and meet again. color3 = moss (none if left out). */
const bark: Paint = (p, color, color2, color3) => {
  const r = p.r, deep = color2 ?? shade(color, 0.5, 0.85), cols = 8, W = S / cols, tones = family(color, 0.9);
  p.ground(color);
  /** Where furrow i runs at height t: neighbours wander together, so the ridges between them swell and pinch. */
  const run = (i: number, t: number): number => i * W + (p.wander(t * 3, 17 + (i % cols) * 41, 3) - 0.5) * W * 0.75 + Math.sin(t * 6.283 + i * 0.4) * 9;
  const strip = (i: number, a: number, b: number): Pts => { const o: Pts = []; for (let k = 0; k <= 24; k++) o.push(run(i, k / 24) + a, (k / 24) * S); for (let k = 24; k >= 0; k--) o.push(run(i + 1, k / 24) + b, (k / 24) * S); return o; };
  const deck = p.deal([0, 1, 2, 3, 0, 5], cols);
  for (let i = 0; i < cols; i++) { const c = tones[deck[i]]; p.area(strip(i, 0, 0)).fill(c); p.area(strip(i, W * 0.52, 0)).fill(shade(c, 0.1)); p.area(strip(i, W * 0.8, 0)).fill(shade(c, 0.2)); }
  // splits run in from the furrows, left and right by turns, and give up half way; each has a lit lower lip
  for (let i = 0; i < cols; i++) { const n = r.int(4, 6), first = r.int(0, 1), off = r.next(); for (let k = 0; k < n; k++) {
    const t = (off + (k + r.range(0.1, 0.9)) / n) % 1, y = t * S, right = (k + first) % 2, wide = run(i + 1, t) - run(i, t), e = right ? run(i + 1, t) : run(i, t), s = right ? -1 : 1, l = wide * r.range(0.4, 0.72), d = r.range(4, 26) * (r.chance(0.3) ? -1 : 1), j = r.range(-5, 5);
    const crack = (o: number): Pts => [e - s * 6, y + o, e + s * l * 0.4, y + d * 0.2 + j + o, e + s * l * 0.6, y + d * 0.75 - j * 0.6 + o, e + s * l, y + d + o];
    p.curve(crack(6).map((v, q) => (q % 2 ? v : v + s * 2)), { w: 3, gap: 0.5, taper: 20, tip: 0.05 }).fill(tint(color, 0.36)); p.curve(crack(0), { w: r.range(7, 11), vary: 0.5, taper: 36, tip: 0.04 }).fill(deep);
  } }
  for (let i = 0; i < 86; i++) { const c = r.int(0, cols - 1), t = r.next(), u = r.range(0.2, 0.85), l = r.range(0.05, 0.16), o: Pts = []; for (let k = 0; k <= 4; k++) { const v = t + (k / 4) * l; o.push(run(c, v) * (1 - u) + run(c + 1, v) * u, v * S); } p.curve(o, { w: r.range(2, 3.6), vary: 0.6, taper: 20, tip: 0.08, gap: 0.4 }); } p.fill(shade(color, 0.3));
  for (let i = 0; i < 34; i++) { const c = r.int(0, cols - 1), t = r.next(), u = r.range(0.12, 0.5), l = r.range(0.04, 0.12), o: Pts = []; for (let k = 0; k <= 4; k++) { const v = t + (k / 4) * l; o.push(run(c, v) * (1 - u) + run(c + 1, v) * u, v * S); } p.curve(o, { w: r.range(2, 3), vary: 0.6, taper: 16, tip: 0.08 }); } p.fill(tint(color, 0.28));
  // the furrows themselves: long lenses, staggered so that the ridges grow into each other
  for (let i = 0; i < cols; i++) {
    const t0 = r.next(), n = 3, lens = (dx: number, w: number, k0: number, k1: number): void => { for (let k = 0; k < n; k++) { const a = t0 + (k + k0) / n, b = t0 + (k + k1) / n, o: Pts = []; for (let q = 0; q <= 10; q++) { const v = a + ((b - a) * q) / 10; o.push(run(i, v) + dx, v * S); } p.curve(o, { w, vary: 0.45, taper: 46, tip: 0.05, wob: 2.5, wave: 30 }); } };
    lens(7, 4, 0.06, 0.86); p.fill(tint(color, 0.4)); lens(0, 13, 0, 0.94); p.fill(deep); lens(-2.5, 5, 0.12, 0.8); p.fill(shade(deep, 0.4));
  }
  // the knot every climbing tree has
  const kx = 304, ky = 226, eye = (q: number, dx = 0, dy = 0): Pts => soften([kx + dx, ky - 62 * q + dy, kx + 25 * q + dx, ky - 26 * q + dy, kx + 28 * q + dx, ky + 16 * q + dy, kx + 4 + dx, ky + 60 * q + dy, kx - 24 * q + dx, ky + 24 * q + dy, kx - 27 * q + dx, ky - 18 * q + dy], 4);
  p.area(eye(1.5, 1, 2)).fill(deep); p.area(eye(1.34)).fill(tones[1]); p.area(eye(1.02, 1, 1)).fill(shade(color, 0.26)); p.area(eye(0.84)).fill(tones[2]); p.area(eye(0.5, 1, 1)).fill(deep);
  p.lit(eye(1.24), { w: 3.4, gap: 0.6 }, 0, 1).fill(tint(color, 0.42)); p.lit(eye(0.4, 2, 4), { w: 3 }, 1, 1).fill(shade(color, 0.2));
  if (color3) for (const [x, y] of [[90, 120], [430, 420], [174, 350]]) { const b = p.blob(x, y, 30, 58, 0.36, 12); p.area(moveBy(b, 3, 6)).fill(deep); p.area(b).fill(color3); for (let k = 0; k < 18; k++) p.dot(x + r.range(-24, 22), y + r.range(-46, 40), r.range(2, 5)); p.fill(tint(color3, 0.28)); for (let k = 0; k < 10; k++) p.dot(x + r.range(-18, 24), y + r.range(-34, 48), r.range(2, 4)); p.fill(shade(color3, 0.24)); }
};

const MAPLE: Pts = [0, -1, 0.13, -0.7, 0.29, -0.76, 0.22, -0.36, 0.5, -0.6, 0.57, -0.44, 0.92, -0.42, 0.74, -0.16, 0.86, -0.02, 0.36, 0.14, 0.5, 0.3, 0.42, 0.4, 0.05, 0.3, 0.05, 0.42, -0.05, 0.42, -0.05, 0.3, -0.42, 0.4, -0.5, 0.3, -0.36, 0.14, -0.86, -0.02, -0.74, -0.16, -0.92, -0.42, -0.57, -0.44, -0.5, -0.6, -0.22, -0.36, -0.29, -0.76, -0.13, -0.7];

/** Leaves, several deep. */
const leaves: Paint = (p, color, color2, color3) => {
  const r = p.r, b = color2 ?? tone(color, 0.05, 0.05, 26), c3 = color3 ?? tone(color, -0.07, 0.05, -24), deep = shade(color, 0.42, 0.9), n = 78;
  p.ground(deep);
  // the litter underneath: flat shapes, darker the deeper they lie
  for (const [k, m] of [[0.33, 60], [0.22, 60]] as [number, number][]) for (const c of [color, b, c3]) { for (const [x, y] of p.scatter(m / 3, 4)) { const a = r.range(0, 6.283), l = r.range(64, 90); p.area(leaf(x - Math.cos(a) * l * 0.5, y - Math.sin(a) * l * 0.5, a, l, l * 0.29, r.range(-0.1, 0.1))); } p.fill(shade(mix(c, color, 0.3), k)); }
  const deck = p.deal([color, color, b, c3], n);
  p.scatter(n, 7).forEach(([x, y], i) => {
    const c = family(deck[i], 0.9)[r.int(0, 5)], ink = inkOf(c, 0.44), a = r.range(0, 6.283), co = Math.cos(a), si = Math.sin(a);
    if (i % 6 === 2) { // maple
      const q = r.range(36, 44), at = (u: number, w: number, dx = 0, dy = 0): [number, number] => [x + dx + (u * co - w * si) * q, y + dy + (u * si + w * co) * q];
      const m = (k: number, dx = 0, dy = 0, half = false): Pts => { const o: Pts = []; for (let v = 0; v < MAPLE.length; v += 2) if (!half || v < MAPLE.length / 2) o.push(...at(MAPLE[v] * k, (MAPLE[v + 1] + 0.2) * k, dx, dy)); if (half) o.push(...at(0, 0.5)); return o; };
      p.area(m(1.13, 1.5, 2.5)).fill(ink); p.area(m(1)).fill(c); p.area(m(0.98, 0, 0, true)).fill(shade(c, 0.12));
      for (const [u, w] of [[0, -0.7], [0.72, -0.18], [-0.72, -0.18], [0.36, 0.4], [-0.36, 0.4]]) p.line(...at(0, 0.46), ...at(u, w), { w: 2.3, taper: 12, tip: 0.15 }); p.fill(shade(c, 0.34));
      return;
    }
    const l = r.range(60, 84), w = l * r.range(0.24, 0.31), e = r.range(-0.12, 0.12), x0 = x - co * l * 0.5, y0 = y - si * l * 0.5, side = co * 1.15 - si > 0 ? 1 : -1; // the half that faces away from the light
    p.area(leaf(x0 - co * 3 + 1.5, y0 - si * 3 + 2.5, a, l + 7, w + 3.2, e)).fill(ink); p.area(leaf(x0, y0, a, l, w, e)).fill(c); p.area(leaf(x0, y0, a, l, w, e, side)).fill(shade(c, 0.13));
    const mid = (t: number, v: number): [number, number] => { const u = t * l, k = v + e * Math.sin(t * Math.PI) * l; return [x0 + u * co - k * si, y0 + u * si + k * co]; };
    p.curve([...mid(-0.16, 0), ...mid(0.3, 0), ...mid(0.65, 0), ...mid(0.95, 0)], { w: 2.6, taper: 16, tip: 0.2 });
    for (const t of [0.24, 0.42, 0.6]) for (const v of [1, -1]) p.line(...mid(t, 0), ...mid(t + 0.15, v * w * 0.62), { w: 1.7, taper: 9, tip: 0.1 }); p.fill(shade(c, 0.32));
    if (r.chance(0.6)) p.curve([...mid(0.2, -side * w * 0.55), ...mid(0.42, -side * w * 0.72), ...mid(0.64, -side * w * 0.58)], { w: 3, taper: 12, tip: 0.1 }).fill(tint(c, 0.4));
  });
};

/** A clipped hedge: small leaves over dark hollows. color3 = blossoms (none if left out). */
const hedge: Paint = (p, color, color2, color3) => {
  const r = p.r, hole = color2 ?? shade(color, 0.46, 0.85), mid = lum(color) > 0.85 ? shade(color, 1 - 0.85 / lum(color)) : color;
  p.ground(hole);
  // each stamp is a sprig of three or four leaves
  const sprig = (l: number): Stamp => p.capture(() => { const a = r.range(0, 6.283), m = r.int(3, 4); for (let k = 0; k < m; k++) p.area(leaf(0, 0, a + (k / m) * 6.283 + r.range(-0.3, 0.3), l * r.range(0.8, 1.15), l * 0.34, r.range(-0.1, 0.1))); });
  const kinds = Array.from({ length: 9 }, () => sprig(27));
  const domes = p.scatter(17), up = (x: number, y: number): number => { let v = 9; for (const [a, b] of domes) { let dx = x - a, dy = y - b; if (dx > S / 2) dx -= S; if (dx < -S / 2) dx += S; if (dy > S / 2) dy -= S; if (dy < -S / 2) dy += S; const d = Math.hypot(dx, dy); if (d < 82) v = Math.min(v, (dx * 0.7 + dy) / 70 + d / 190); } return v; }; // < 0: the lit side of a tuft of foliage
  const layer = (n: number, c: Hex, lo: number, hi: number): void => { for (const [x, y] of p.scatter(n, 3)) { const u = up(x, y) + r.range(-0.22, 0.22); if (u >= lo && u < hi) p.stamp(r.pick(kinds), x, y); } p.fill(c); };
  layer(190, mix(hole, mid, 0.36), -9, 9); layer(130, mix(hole, mid, 0.62), -9, 9); layer(170, shade(mid, 0.14), -9, 1.1); layer(190, tone(mid, -0.02, 0, 8), -9, 0.8); layer(180, mid, -9, 0.5); layer(150, lift(mid, 0.036), -9, 0.12); layer(110, lift(mid, 0.075), -9, -0.22);
  for (const [x, y] of p.scatter(60, 4)) if (up(x, y) < 0.3) { const a = r.range(0, 6.283); p.line(x, y, x + Math.cos(a) * 19, y + Math.sin(a) * 19, { w: 1.8, taper: 10, tip: 0.1 }); } p.fill(shade(color, 0.34));
  if (color3) p.scatter(15).forEach(([x, y]) => { // blossoms
    const q = r.range(8, 11), a0 = r.range(0, 6); p.dot(x + 2, y + 3, q * 1.25).fill(shade(color, 0.42)); for (let k = 0; k < 5; k++) { const a = a0 + (k / 5) * 6.283; p.dot(x + Math.cos(a) * q * 0.66, y + Math.sin(a) * q * 0.66, q * 0.52, q * 0.44, 0.08, a); } p.fill(color3); p.dot(x, y, q * 0.3).fill(lch(0.84, 0.15, 88)); p.dot(x - q * 0.5, y - q * 0.5, q * 0.2).fill(tint(color3, 0.6));
  });
};

/** Fresh snow, already inspected: a trail of prints, a leap, and the place where somebody landed. */
const snow: Paint = (p, color, color2) => {
  const r = p.r, blue = color2 ?? mix(shade(color, 0.12), lch(0.8, 0.075, 250), 0.7), N = 48;
  p.ground(color);
  const drift = (y: number, amp: number, off: number, thick: number, cut: number): void => {
    const crest = (t: number): number => y + (p.wander(t * 3, off, 3) - 0.5) * amp + Math.sin(t * 6.283 + off) * amp * 0.25, o: Pts = [];
    for (let i = 0; i <= N; i++) o.push((i / N) * S, crest(i / N));
    for (let i = N; i >= 0; i--) o.push((i / N) * S, crest(i / N) + Math.max(0, p.wander((i / N) * 4, off + 77, 4) - cut) * thick);
    p.area(o);
  };
  const rows: [number, number, number][] = [[52, 70, 11], [150, 80, 63], [262, 70, 120], [352, 84, 171], [452, 70, 214]];
  for (const [y, a, o] of rows) drift(y, a, o, 112, 0.18); p.fill(mix(color, blue, 0.36));
  for (const [y, a, o] of rows) drift(y, a, o, 66, 0.24); p.fill(mix(color, blue, 0.62));
  for (const [y, a, o] of rows) drift(y, a, o, 28, 0.32); p.fill(mix(color, blue, 0.92));
  for (const [x, y] of p.scatter(20)) { const w = r.range(8, 22); p.curve([x - w, y, x, y + 3, x + w, y - 1], { w: 2.8, taper: 14, tip: 0.1 }); } p.fill(mix(color, blue, 0.85));
  for (const [x, y] of p.scatter(70)) p.dot(x, y, r.range(1, 2.4), r.range(0.8, 1.6)); p.fill(mix(color, blue, 0.55));
  // Prints are painted in the tones of the drifts: from a glide they are more snow, and only a cat on the ground finds the other cat.
  const rim = tint(color, 0.45), dip = mix(color, blue, 0.66), deep = mix(color, blue, 0.98);
  // it walks in one neat line, hind feet in the prints of the front feet
  for (let i = 0; i < 7; i++) { const t = i / 6, x = 84 + t * 218, y = 300 - Math.sin(t * 3.5) * 58 + (i % 2 ? 9 : -9), a = Math.atan2(-Math.cos(t * 3.5) * 58 * 3.5, 218) + Math.PI / 2; motif(p, 'paw', x + 1.5, y + 2, 15, { fill: rim, rot: a }); motif(p, 'paw', x, y, 15, { fill: dip, rot: a }); motif(p, 'paw', x - 1, y - 1.5, 11, { fill: deep, rot: a }); }
  // and jumps, with great confidence
  const flop = (dx: number, dy: number, k: number, c: Hex): void => p.at(404 + dx, 368 + dy, 60, 0.5, k, () => {
    p.area(soften([-13, -10, 13, -10, 17, 14, 11, 27, -11, 27, -17, 14], 4)); p.dot(0, -21, 14.5, 12.5, 0.03); for (const s of [-1, 1]) p.area([s * 13.5, -22, s * 13, -40, s * 3, -31]).line(s * 9, -4, s * 30, -17, { w: 10, tip: 0.9 }).dot(s * 31, -17.5, 6.6).line(s * 9, 20, s * 24, 38, { w: 10.5, tip: 0.9 }).dot(s * 25, 39, 7);
    p.curve([0, 26, 3, 42, 15, 50, 12, 62], { w: 6.5, taper: 6, tip: 0.5 }).fill(c);
  });
  flop(2.4, 3.2, 1.03, rim); flop(0, 0, 1, dip); flop(-1.8, -2.8, 0.88, mix(color, blue, 0.86));
  for (const [x, y] of p.scatter(12)) motif(p, 'spark', x, y, r.range(6, 12), { fill: r.chance(0.6) ? shade(blue, 0.04) : tint(color, 0.95) });
};

/** Frozen pond, with somebody's dinner in it. */
const ice: Paint = (p, color, color2, color3) => {
  const r = p.r, white = color2 ?? tint(color, 0.88), deep = shade(color, 0.12), fishy = color3 ?? shade(color, 0.27);
  p.ground(color);
  for (const [x, y] of p.scatter(5)) { const q = p.blob(x, y, r.range(70, 120), r.range(46, 80), 0.36, 7); p.area(q); } p.fill(mix(color, deep, 0.42));
  for (const [x, y] of p.scatter(4)) { const q = p.blob(x, y, r.range(50, 90), r.range(36, 60), 0.36, 7); p.area(q); } p.fill(tint(color, 0.3));
  const swim = (x: number, y: number, q: number, a: number, flip: boolean): void => {
    motif(p, 'fish', x, y, q, { fill: mix(color, fishy, 0.62), rot: a, flip }); const f = flip ? -1 : 1, c = Math.cos(a), s = Math.sin(a), e = (u: number, v: number): [number, number] => [x + f * u * q * c - v * q * s, y + f * u * q * s + v * q * c];
    p.line(...e(0.52, -0.16), ...e(0.68, 0.0), { w: 2.8 }).line(...e(0.68, -0.16), ...e(0.52, 0.0), { w: 2.8 }); for (const u of [0.24, 0.08, -0.08]) p.curve([...e(u, -0.2), ...e(u - 0.07, 0), ...e(u, 0.2)], { w: 2.4, taper: 6 }); p.fill(mix(color, shade(fishy, 0.25), 0.7));
  };
  swim(346, 182, 58, -0.35, false); swim(110, 402, 40, 0.3, true);
  for (const [x, y] of [[212, 330], [452, 330], [60, 210]]) for (let k = 0; k < 7; k++) { const q = r.range(2.5, 8) * (1 - k * 0.07), bx = x + r.range(-13, 13), by = y - k * 15 + r.range(-4, 4); p.dot(bx, by, q).fill(mix(color, white, 0.55)); p.dot(bx + q * 0.12, by + q * 0.12, q * 0.72).fill(mix(color, deep, 0.3)); p.dot(bx - q * 0.3, by - q * 0.35, q * 0.25).fill(white); }
  const net: [Pts, number, number][] = [[[-30, 96, 60, 130, 150, 88, 250, 120, 330, 66, 482, 96], 5, 5], [[150, 88, 178, 196, 140, 290, 196, 372, 180, 482], 4.4, 4], [[250, 120, 300, 250, 420, 268, 470, 360, 482, 480], 4, 4], [[196, 372, 300, 420, 420, 398], 3.4, 2]];
  for (const [q, w, b] of net) { crack(p, moveBy(q, 2.5, 4), w * 0.8, mix(color, deep, 0.9), 0); crack(p, q, w, white, b); }
  for (const [x, y, l, w] of [[380, 40, 120, 26], [420, 60, 90, 9], [70, 300, 100, 20], [100, 318, 74, 7]]) p.area([x, y + l, x + l, y, x + l + w, y, x + w, y + l]); p.fill(white, 0.42);
  for (const [x, y] of p.scatter(9)) motif(p, 'spark', x, y, r.range(5, 10), { fill: white });
};

/** Fir boughs: overlapping sprays of needles hanging toward -V. */
const pine: Paint = (p, color, color2, color3) => {
  const r = p.r, tip = color2 ?? tint(tone(color, 0.05, 0.05, -10), 0.16), deep = color3 ?? shade(color, 0.5, 0.85), rows = 7, H = S / rows, per = 6, W = S / per;
  p.ground(deep);
  interface Spray { back: Stamp; body: Stamp; hi: Stamp; tips: Stamp; twig: Stamp }
  const spray = (lean: number): Spray => {
    const L = 104, at = (t: number, a: number, l: number): Pts => { const x = Math.sin(lean) * t * L, y = t * L * 0.94, d = Math.PI / 2 - lean + a; return [x, y, x + Math.cos(d - a * 0.12) * l * 0.55, y + Math.sin(d - a * 0.12) * l * 0.55, x + Math.cos(d + a * 0.1) * l, y + Math.sin(d + a * 0.1) * l + 3]; };
    const needles: { t: number; a: number; l: number }[] = [];
    for (let k = 0; k < 15; k++) for (const s of [-1, 1]) { const t = k / 14; needles.push({ t: t * 0.9 + r.range(-0.02, 0.02), a: s * (0.98 - 0.55 * t) * r.range(0.88, 1.12), l: 44 * (1 - 0.34 * t) * r.range(0.86, 1.14) }); }
    needles.push({ t: 0.9, a: 0, l: 30 });
    const draw = (w: number, f: (n: { t: number; a: number; l: number }) => boolean, k = 1): Stamp => p.capture(() => { for (const n of needles) if (f(n)) p.curve(at(n.t, n.a, n.l * k), { w, vary: 0.15, taper: 24, tip: 0.12, wob: 0.3 }); });
    return { back: draw(10, () => true, 1.08), body: draw(5.6, () => true), hi: draw(2.4, (n) => n.a < -0.1 && r.chance(0.5), 0.86), tips: draw(5.6, (n) => n.t > 0.74), twig: p.capture(() => p.curve([0, -4, Math.sin(lean) * L * 0.5 + 2, L * 0.45, Math.sin(lean) * L * 0.92, L * 0.86], { w: 4.4, taper: 40, tip: 0.2 })) };
  };
  const kinds = [-0.34, -0.14, 0.02, 0.16, 0.36].map(spray), tones = family(color, 0.9);
  p.courses(rows, 96, (j) => {
    const order = p.r.shuffle([0, 1, 2, 3, 4, 5]);
    // the boughs behind, in two depths
    for (let i = 0; i < per; i++) p.stamp(kinds[(i + j) % 5].body, (i + (j % 2 ? -0.1 : 0.4)) * W + W * 0.25, j * H + 4).stamp(kinds[(i + j + 2) % 5].body, (i + (j % 2 ? 0.14 : 0.64)) * W + W * 0.25, j * H + 30); p.fill(mix(deep, color, 0.34));
    for (let i = 0; i < per; i++) p.stamp(kinds[(i + j + 3) % 5].body, (i + (j % 2 ? 0 : 0.5)) * W + W * 0.25, j * H + 12); p.fill(mix(deep, color, 0.6));
    for (const i of order) {
      const x = (i + (j % 2 ? 0.5 : 0) + p.r.range(-0.12, 0.12)) * W + W * 0.25, y = j * H + p.r.range(4, 14), k = kinds[(i * 2 + j * 3) % 5], c = tones[(i * 3 + j) % 4];
      p.stamp(k.back, x + 1, y + 5).fill(deep); p.stamp(k.body, x, y).fill(c); p.stamp(k.tips, x, y).fill(mix(c, tip, 0.75)); p.stamp(k.twig, x, y).fill(shade(c, 0.36)); p.stamp(k.hi, x, y).fill(tint(c, 0.32));
    }
  });
};

/** Sunlit water, the way swimming pools are painted. */
const water: Paint = (p, color, color2) => {
  const r = p.r, light = color2 ?? tint(color, 0.52), deep = shade(color, 0.09);
  p.ground(deep);
  for (const { pts } of cells(r, 4, 4, 0.9)) p.area(soften(inset(pts, r.range(6, 15)), 5)); p.fill(color);
  // the net of light: whatever a layer of lazy cells leaves open
  const net = (nx: number, ny: number, lo: number, hi: number, c: Hex, alpha: number): void => {
    const g = p.ctx, cs = cells(r, nx, ny, 0.85).map(({ pts }) => soften(inset(pts, r.range(lo, hi)), 5));
    p.box(-S, -S, 3 * S, 3 * S); for (const s of cs) p.area(s); g.fillStyle = c; g.globalAlpha = alpha; g.fill('evenodd'); g.globalAlpha = 1; g.beginPath();
  };
  net(5, 6, 1, 5, light, 0.4); net(4, 5, 0.6, 5.5, light, 1);
  for (const [x, y] of p.scatter(14)) { const w = r.range(8, 20); p.curve([x - w, y, x, y - w * 0.22, x + w, y + 1], { w: 4, taper: 12, tip: 0.1 }); } p.fill(tint(light, 0.72));
  for (const [x, y] of p.scatter(10)) { const w = r.range(10, 24); p.curve([x - w, y, x, y + w * 0.24, x + w, y - 1], { w: 4.4, taper: 14, tip: 0.1 }); } p.fill(shade(color, 0.2));
};

/** Cliff: big planes, turned toward or away from the light, with a brush-pen's worth of shadow. */
const rock: Paint = (p, color, color2) => {
  const r = p.r, ink = color2 ?? inkOf(color, 0.55), tones = family(color, 0.5), blocks = cells(r, 4, 5, 0.95), deck = p.deal([0, 1, 2, 3, 0], blocks.length);
  p.ground(color);
  blocks.forEach(({ x, y, pts }, i) => {
    let c = tones[deck[i]]; const n = pts.length / 2, ax = x + r.range(-34, 8), ay = y + r.range(-38, -2), planes: Pts[][] = [[], [], [], []];
    for (let k = 0; k < n; k++) { const m = ((k + 1) % n) * 2, q: Pts = [ax, ay, pts[2 * k], pts[2 * k + 1], pts[m], pts[m + 1]], [mx, my] = centroid(q), d = ((mx - ax) * 0.62 + (my - ay)) / (Math.hypot(mx - ax, my - ay) || 1); planes[d < -0.55 ? 0 : d < 0.25 ? 1 : d < 0.85 ? 2 : 3].push(q); }
    const faces = (): Hex[] => [tint(c, 0.3), tint(c, 0.08), shade(c, 0.09), shade(c, 0.2)];
    // a block that is nearly all lit face would shine out of every tile far away: what matters is the light within a block, not between them
    const size = planes.map((list) => list.reduce((t, q) => t + Math.abs((q[2] - q[0]) * (q[5] - q[1]) - (q[4] - q[0]) * (q[3] - q[1])), 0)), light = faces().reduce((t, f, k) => t + lum(f) * size[k], 0) / size.reduce((t, v) => t + v, 0);
    c = tone(c, Math.min((lum(color) - 0.01 - light) * 0.75, (1 - lum(c)) * 0.35));
    planes.forEach((list, k) => { for (const q of list) p.area(q); p.fill(faces()[k]); });
    // gouache: every face turns a little from top to bottom
    for (const [k, list] of planes.entries()) for (const q of list) { const [mx, my] = centroid(q); p.inside(q, () => { p.brush(mx - 44, my + 16, mx + 44, my + 10, 26).fill(k < 2 ? tint(c, k ? 0.17 : 0.42) : shade(c, k === 2 ? 0.13 : 0.25), 0.75); }); }
    if (i % 3 === 0 && planes[3].length) { const q = planes[3][0], [mx, my] = centroid(q); p.inside(q, () => { p.hatch(mx, my, 6, 40, 9, -0.95, 0.62, { w: 2.4, vary: 0.4, taper: 12, tip: 0.1 }).fill(shade(c, 0.36)); }); }
    for (let k = 0; k < n; k++) if (pts[2 * k + 1] > ay && r.chance(0.55)) { const a = r.range(0, 0.3), e = r.range(0.75, 1); p.line(ax + (pts[2 * k] - ax) * a, ay + (pts[2 * k + 1] - ay) * a, ax + (pts[2 * k] - ax) * e, ay + (pts[2 * k + 1] - ay) * e, { w: 2.4, vary: 0.7, taper: 34, tip: 0.05 }); } p.fill(shade(c, 0.32));
    for (const q of planes[0]) p.line(q[2] + (ax - q[2]) * 0.09, q[3] + (ay - q[3]) * 0.09, q[4] + (ax - q[4]) * 0.09, q[5] + (ay - q[5]) * 0.09, { w: 3.6, vary: 0.6, gap: 0.9, gapLen: 12, taper: 16, tip: 0.1 }); p.fill(tint(c, 0.62));
  });
  for (const { pts } of blocks) for (let k = 0; k < pts.length; k += 2) { const m = (k + 2) % pts.length, ax = pts[k], ay = pts[k + 1], bx = pts[m], by = pts[m + 1]; if (ax < bx || (ax === bx && ay < by)) p.line(ax, ay, bx, by, { w: Math.abs(bx - ax) > Math.abs(by - ay) ? 5.6 : 4, vary: 0.7, wob: 1.8, gap: 0.16, gapLen: 12, taper: 4, tip: 0.6 }); }
  p.fill(ink);
  for (const [x, y] of p.scatter(7)) { const w = r.range(4, 8), a = r.range(-0.6, 0.6); p.area([x - w, y - w * 0.4, x + w * 0.6, y - w * 0.6 + a * 4, x + w, y + w * 0.4, x - w * 0.4, y + w * 0.5]); } p.fill(shade(color, 0.24));
  if (lum(color) < 0.45) gleam(p, 380, 120, 22, tint(color, 0.3));
};

export const nature = {
  grass: { paint: grass },
  dirt: { paint: dirt },
  sand: { paint: sand },
  gravel: { paint: gravel },
  bark: { paint: bark },
  leaves: { paint: leaves },
  hedge: { paint: hedge },
  snow: { paint: snow },
  ice: { paint: ice },
  pine: { paint: pine },
  water: { paint: water },
  rock: { paint: rock },
} satisfies Family;
