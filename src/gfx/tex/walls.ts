// Walls people live behind: paper screens, wallpaper, wood panelling, and two kinds of facade.
import type { Hex } from '../../core/types.ts';
import { S, chroma, family, hue, inkOf, lch, lum, mix, shade, soften, tint, tone, type Family, type Paint, type Painter, type Pts } from './kit.ts';
import { crack, flame, grain } from './common.ts';
import { motif } from './motifs.ts';

/** Paper screens: two panels, wooden lattice (color2), garden shadows on the paper (color3). */
const shoji: Paint = (p, color, color2, color3) => {
  const wood = color2 ?? '#6b4430', shadow = color3 ?? mix(color, shade(color, 0.2), 0.6), ink = inkOf(wood, 0.55), rail = 17, W = S / 2;
  p.ground(color);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) if ((i + j * 2 + k) % 4 === 1) p.box(i * W + rail + k * 74, j * 80, 74, 80); // some sheets are newer
  p.fill(tint(color, 0.4), 0.7);
  // bamboo swaying outside
  const stalk = (x: number, lean: number, w: number): void => {
    p.line(x, 420, x + lean, -10, { w, vary: 0.2, wob: 2, taper: 1, tip: 1 });
    for (const t of [0.24, 0.5, 0.76]) { // leaves in threes at the joints
      const jx = x + lean * t, jy = 420 - 430 * t, s = t === 0.5 ? -1 : 1;
      for (const [a, l] of [[0.35, 74], [0.75, 62], [-0.05, 58]]) { const c = Math.cos(a) * s, q = Math.sin(a), nx = -q * s, ny = Math.abs(c); p.area(soften([jx, jy, jx + c * l * 0.3 + nx * 8 * s, jy + q * l * 0.3 + ny * 7, jx + c * l * 0.72 + nx * 5, jy + q * l * 0.72 + 5, jx + c * l, jy + q * l, jx + c * l * 0.7 - nx * 4, jy + q * l * 0.7 - 5, jx + c * l * 0.3, jy + q * l * 0.3 - 6], 3)); }
    }
  };
  stalk(92, 34, 9); stalk(166, -16, 6); p.fill(shadow);
  motif(p, 'sit', W + 122, 366, 52, { fill: shadow }); // and somebody waiting to be let in
  const thin = (x: number, y: number, w: number, h: number): void => { p.area(p.slab(x, y, w, h, 0, 0.7)); };
  for (let i = 0; i < 2; i++) {
    const x = i * W;
    for (const k of [1, 2]) thin(x + rail + k * 74 - 3, 0, 6.5, 420);
    for (let j = 1; j < 5; j++) thin(x + rail, j * 80 + 6, W - 2 * rail, 6.5);
  }
  p.fill(wood);
  for (let i = 0; i < 2; i++) { // the lattice throws a thin shadow on the paper
    for (const k of [1, 2]) p.line(i * W + rail + k * 74 + 5, 6, i * W + rail + k * 74 + 5, 416, { w: 2.4, vary: 0.35 });
    for (let j = 1; j < 5; j++) p.line(i * W + rail, j * 80 + 13.6, i * W + W - rail, j * 80 + 13.6, { w: 2.4, vary: 0.35 });
  }
  p.fill(ink, 0.75);
  for (let i = 0; i < 2; i++) { // frame and kick board
    const x = i * W, c = i ? shade(wood, 0.05) : wood;
    p.box(x + rail, 420, W - 2 * rail, 92).fill(tint(c, 0.1)); grain(p, x + rail, 432, W - 2 * rail, 66, shade(c, 0.2), { n: 5, pen: 2, sway: 5 }); if (i) flame(p, x + 90, 466, 90, 20, 3, 1, shade(c, 0.2), 2);
    p.box(x, 0, rail, S).box(x + W - rail, 0, rail, S).box(x, 408, W, 16).box(x, 494, W, 18).box(x, 0, W, 12).fill(c);
    p.line(x + 4, 10, x + 4, 500, { w: 2.6, gap: 0.5, gapLen: 24 }).line(x + W - rail + 3, 20, x + W - rail + 3, 480, { w: 2.2, gap: 0.6, gapLen: 24 }).line(x + rail, 411, x + W - rail, 411, { w: 2.2, gap: 0.5, gapLen: 20 }).line(x + rail, 497, x + W - rail, 497, { w: 2.2, gap: 0.5, gapLen: 20 }).fill(tint(c, 0.4));
    p.line(x + rail, 12, x + rail, 408, { w: 2.8 }).line(x + W - rail, 12, x + W - rail, 408, { w: 2.2 }).line(x + rail, 12, x + W - rail, 12, { w: 3 }).line(x + rail, 408, x + W - rail, 408, { w: 2.2 }).line(x + rail, 424, x + W - rail, 424, { w: 3.2 }).line(x + rail, 424, x + rail, 494, { w: 2.6 }).line(x + rail, 494, x + W - rail, 494, { w: 2.2 }).fill(ink);
    // the round finger pull
    p.dot(x + (i ? rail / 2 + 1 : W - rail / 2 - 1), 250, 6.5, 11).fill(ink); p.dot(x + (i ? rail / 2 + 2 : W - rail / 2), 251.5, 4.4, 8).fill(shade(c, 0.3));
    p.down(x, { w: 4, vary: 0.4, wob: 0.7 }).fill(ink);
  }
  p.across(0, { w: 3.6, vary: 0.4, wob: 0.7 }).fill(ink);
  // a claw hole, mended the polite way: with a paper flower
  for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 - 1.57; p.dot(W + 59 + Math.cos(a) * 9.5, 126 + Math.sin(a) * 9.5, 8.6, 6.6, 0.05, a); }
  p.fill(tint(color, 0.7)); p.dot(W + 59, 126, 4.5).fill(mix(color, '#e87a8a', 0.6));
};

/** Ogee wallpaper with cats, fish and leaves. color2 = pattern, color3 = small accents. */
const wallpaper: Paint = (p, color, color2, color3) => {
  const light = lum(color) > 0.55, pat = color2 ?? (light ? shade(color, 0.13) : tint(color, 0.16)), acc = color3 ?? tone(pat, light ? -0.06 : 0.1, 0.5, 40), W = S / 4;
  p.ground(color);
  for (let i = 0; i < 16; i++) p.stripe(i * 32 + 4, 15, true, 0.6);
  p.fill(light ? tint(color, 0.14) : shade(color, 0.06), 0.8);
  // the lattice: neighbouring lines swing apart and together
  const X = (k: number, y: number): number => k * W + (k % 2 ? -1 : 1) * 49 * Math.cos((y / S) * Math.PI * 4);
  for (let k = 0; k < 4; k++) { const o: Pts = []; for (let y = 0; y <= S; y += 16) o.push(X(k, y), y); p.ribbon(o, { w: 5.5, loop: true, vary: 0.3, wob: 1 }); }
  p.fill(pat);
  for (let k = 0; k < 4; k++) for (let q = 0; q < 8; q++) { // leaves along the lines
    const y = q * 64 + 32, x = X(k, y), dx = (X(k, y + 8) - X(k, y - 8)) / 16, a = Math.atan2(1, dx), s = q % 2 ? 1 : -1;
    for (const d of [-1, 1]) motif(p, 'leaf', x + Math.cos(a + (d * Math.PI) / 2) * 13 + Math.cos(a) * 5 * s, y + Math.sin(a + (d * Math.PI) / 2) * 13, 13, { fill: pat, rot: a + Math.PI / 2 + d * 0.9 });
  }
  for (let k = 0; k < 4; k++) for (let q = 0; q < 2; q++) { // two lines almost meet: a rose over the join
    const y = q * 256 + (k % 2 ? 128 : 0), x = (k + 0.5) * W;
    for (let z = 0; z < 6; z++) { const a = (z / 6) * 6.283; p.dot(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6.4, 5, 0.06, a); }
    p.fill(acc); p.dot(x, y, 4.6).fill(tint(color, 0.3));
  }
  for (let k = 0; k < 4; k++) for (let q = 0; q < 2; q++) {
    const y = q * 256 + (k % 2 ? 0 : 128), x = (k + 0.5) * W;
    if (k % 2 === 0) {
      motif(p, 'bastet', x, y - 6, 41, { fill: pat, flip: q === 1 });
      for (const s of [-1, 1]) motif(p, 'leaf', x + s * 25, y + 52, 19, { fill: pat, rot: s * 1.15 });
      p.dot(x, y + 58, 4.4).fill(acc);
      const f = q ? -1 : 1; p.area([x - f * 5.5, y - 23.5, x + f * 15.5, y - 22, x + f * 14, y - 17, x - f * 7.5, y - 18]).fill(acc); // a collar: this is a respectable house
    } else {
      motif(p, 'fish', x, y - 5, 33, { fill: pat, rot: q ? 0.12 : -0.12, flip: q === 1 }); p.dot(x + (q ? -19 : 19), y - 9, 2.6).fill(color);
      for (const s of [-1, 1]) for (const v of [-1, 1]) motif(p, 'leaf', x + s * 15, y + v * 39, 14, { fill: pat, rot: v > 0 ? Math.PI - s * 0.6 : s * 0.6 });
      p.dot(x, y + 38, 4).dot(x, y - 48, 4).fill(acc);
    }
  }
  p.down(3, { w: 2, gap: 0.5, gapLen: 30, wob: 0.6 }).fill(shade(color, 0.16)); p.down(6, { w: 1.6, gap: 0.9, gapLen: 30, wob: 0.6 }).fill(tint(color, 0.5));
};

/** Library panelling: two raised panels per tile. */
const panelling: Paint = (p, color, color2) => {
  const ink = color2 ?? inkOf(color, 0.58), tones = family(color, 0.6), lit = tint(color, 0.3), dim = shade(color, 0.24), W = S / 2;
  p.ground(color);
  for (let i = 0; i < 2; i++) { p.at(i * W, 256, 300, Math.PI / 2, 1, () => grain(p, -256, -21, 512, 42, shade(color, 0.15), { n: 3, pen: 1.8, sway: 3, margin: -4 })); }
  p.box(0, 0, S, 20).box(0, 492, S, 20).fill(tones[2]); grain(p, 0, 494, S, 38, shade(color, 0.2), { n: 3, pen: 1.8, sway: 3, margin: 0 });
  p.across(20, { w: 3, vary: 0.5 }).across(492, { w: 2.6, vary: 0.5 }).fill(ink); p.across(24, { w: 2.6, gap: 0.5, gapLen: 26 }).fill(lit);
  /** A mitred frame: the four sides catch the light separately. */
  const mitre = (x: number, y: number, w: number, h: number, t: number, top: Hex, left: Hex, bottom: Hex, right: Hex): void => {
    p.area([x, y, x + w, y, x + w - t, y + t, x + t, y + t]).fill(top); p.area([x, y, x + t, y + t, x + t, y + h - t, x, y + h]).fill(left);
    p.area([x, y + h, x + t, y + h - t, x + w - t, y + h - t, x + w, y + h]).fill(bottom); p.area([x + w, y, x + w, y + h, x + w - t, y + h - t, x + w - t, y + t]).fill(right);
  };
  for (let i = 0; i < 2; i++) {
    const x = i * W + 24, y = 44, w = W - 48, h = 424, c = tones[i ? 3 : 1], r = p.r;
    mitre(x, y, w, h, 11, dim, shade(color, 0.16), lit, tint(color, 0.16)); // the moulding steps in
    p.box(x + 11, y + 11, w - 22, h - 22).fill(shade(color, 0.3));
    mitre(x + 16, y + 16, w - 32, h - 32, 24, tint(c, 0.32), tint(c, 0.16), shade(c, 0.24), shade(c, 0.14)); // and the field steps out again
    const fx = x + 40, fy = y + 40, fw = w - 80, fh = h - 80;
    p.box(fx, fy, fw, fh).fill(c);
    p.at(fx + fw / 2, fy + fh / 2, 220, Math.PI / 2, 1, () => {
      p.brush(-fh * 0.46, -fw * 0.2, fh * 0.2, -fw * 0.18, fw * 0.4).fill(tint(c, 0.12), 0.8);
      grain(p, -fh / 2, -fw / 2 + 2, fh, fw - 4, shade(c, 0.18), { n: 5, pen: 2, sway: 4, knots: i ? [] : [{ x: fh * 0.24, y: 10, r: 8 }] });
      flame(p, i ? -fh * 0.3 : -fh * 0.44, 0, 150, fw * 0.32, 4, 1, shade(c, 0.18), 2);
      if (!i) { p.dot(fh * 0.24, 10, 10, 6).fill(shade(c, 0.15)); p.dot(fh * 0.24, 10, 5.5, 3.4).fill(shade(c, 0.42)); }
    });
    for (const [a, b, q] of [[x, y, 1], [x + w, y, 1], [x, y + h, -1], [x + w, y + h, -1]]) { const s = a === x ? 1 : -1; p.line(a + s * 17, b + q * 17, a + s * 39, b + q * 39, { w: 2.2 }).line(a, b, a + s * 11, b + q * 11, { w: 2 }); }
    p.ribbon([x, y + h, x, y, x + w, y], { w: 3.2, vary: 0.5, over: 3 }).ribbon([x + w, y, x + w, y + h, x, y + h], { w: 2.4, vary: 0.5, over: 3 });
    p.ribbon([x + 14, y + 14, x + w - 14, y + 14, x + w - 14, y + h - 14, x + 14, y + h - 14], { w: 3, vary: 0.5 }, true);
    p.ribbon([fx + fw, fy, fx + fw, fy + fh, fx, fy + fh], { w: 2.8, vary: 0.5, over: 2 }).ribbon([fx, fy + fh, fx, fy, fx + fw, fy], { w: 1.8, vary: 0.5, gap: 0.4, gapLen: 14 }).fill(ink);
    p.line(fx + 6, fy + 5, fx + fw * r.range(0.6, 0.9), fy + 5, { w: 2.6, gap: 0.6 }).line(x + 22, y + 20, x + w - 34, y + 20, { w: 2.6, gap: 0.5, gapLen: 16 }).fill(tint(c, 0.6));
    p.hatch(x + w - 26, y + h - 58, 5, 16, 6.5, 2.6, Math.PI / 2, { w: 1.9 }).fill(ink, 0.7);
  }
};

// ---------------------------------------------------------------------------------------------- facades

type Tenant = 'cat' | 'curtains' | 'lamp' | 'blind' | 'plant' | 'eyes' | 'empty' | 'fish' | 'party';

/** What is behind a window pane. */
function glass(p: Painter, x: number, y: number, w: number, h: number, light: Hex, who: Tenant): void {
  const lit = who !== 'eyes' && who !== 'empty', night = lch(0.34, 0.06, 262), base = lit ? light : night, dark = shade(light, 0.66), box: Pts = [x, y, x + w, y, x + w, y + h, x, y + h];
  p.box(x, y, w, h).fill(base);
  p.inside(box, (r) => {
    if (!lit) { // the sky looks back at you
      p.area([x + w * 0.1, y, x + w * 0.55, y, x - w * 0.2, y + h * 0.8, x - w * 0.6, y + h * 0.8]).area([x + w * 1.05, y + h * 0.1, x + w * 1.3, y + h * 0.1, x + w * 0.5, y + h, x + w * 0.3, y + h]).fill(lch(0.45, 0.07, 250));
      if (who === 'eyes') { for (const s of [-1, 1]) p.dot(x + w * 0.5 + s * w * 0.13, y + h * 0.74, w * 0.075, w * 0.06, 0.03, s * 0.25); p.fill('#ffe97a'); for (const s of [-1, 1]) p.dot(x + w * 0.5 + s * w * 0.13, y + h * 0.74, w * 0.02, w * 0.05); p.fill(shade(night, 0.6)); }
      return;
    }
    p.dot(x + w * 0.5, y + h * 0.36, w * 0.5, h * 0.34, 0.04).fill(tint(light, 0.4));
    if (who === 'curtains' || who === 'cat' || who === 'party') {
      const c = who === 'cat' ? mix(light, '#e0584a', 0.55) : who === 'party' ? mix(light, '#5a8fd0', 0.6) : mix(light, '#7a9f5a', 0.6);
      for (const s of [0, 1]) { const e = s ? x + w : x, d = s ? -1 : 1; p.area(soften([e - d * 6, y - 6, e + d * w * 0.4, y - 6, e + d * w * 0.34, y + h * 0.35, e + d * w * 0.16, y + h * 0.66, e + d * w * 0.2, y + h + 8, e - d * 6, y + h + 8], 3)); }
      p.fill(c);
      for (const s of [0, 1]) { const e = s ? x + w : x, d = s ? -1 : 1; p.curve([e + d * w * 0.2, y, e + d * w * 0.17, y + h * 0.4, e + d * w * 0.08, y + h * 0.66], { w: 2, taper: 12 }).curve([e + d * w * 0.09, y, e + d * w * 0.08, y + h * 0.4, e + d * w * 0.04, y + h * 0.6], { w: 1.6, taper: 12 }); }
      p.fill(shade(c, 0.3));
    }
    if (who === 'cat') motif(p, 'sit', x + w * 0.52, y + h * 0.72, h * 0.27, { fill: dark });
    if (who === 'lamp') { p.line(x + w * 0.75, y + h * 0.6, x + w * 0.75, y + h, { w: w * 0.05 }).area([x + w * 0.56, y + h * 0.64, x + w * 0.65, y + h * 0.42, x + w * 0.86, y + h * 0.42, x + w * 0.95, y + h * 0.64]).fill(dark); motif(p, 'loaf', x + w * 0.28, y + h * 0.87, w * 0.22, { fill: dark }); }
    if (who === 'blind') { const d = h * r.range(0.34, 0.6); p.box(x, y, w, d).fill(shade(light, 0.16)); for (let v = y + 6; v < y + d; v += 6.4) p.line(x, v, x + w, v, { w: 1.5, wob: 0.3 }); p.fill(shade(light, 0.36)); p.line(x + w * 0.8, y + d, x + w * 0.8, y + d + 13, { w: 1.3 }).dot(x + w * 0.8, y + d + 14, 2).fill(dark); }
    if (who === 'plant') { // watered, for once
      const px = x + w * 0.5, py = y + h * 0.8, stems = [-1.25, -0.72, -0.22, 0.34, 0.86, 1.3].map((a, k) => { const l = h * (k % 2 ? 0.27 : 0.37); return [a, px + Math.sin(a) * l, py - Math.cos(a) * l]; });
      for (const [a, u, v] of stems) p.curve([px, py, px + Math.sin(a) * h * 0.1, py - h * 0.16, u, v], { w: w * 0.045, taper: 2 }); p.fill(dark);
      for (const [a, u, v] of stems) motif(p, 'leaf', u, v, w * 0.2, { fill: dark, rot: a * 1.1 });
      p.area([px - w * 0.18, py - 2, px + w * 0.18, py - 2, px + w * 0.12, y + h, px - w * 0.12, y + h]).fill(dark);
    }
    if (who === 'fish') { p.box(x + w * 0.12, y + h * 0.58, w * 0.76, h * 0.5).fill(mix(light, '#5ac0d0', 0.6)); p.box(x + w * 0.12, y + h * 0.58, w * 0.76, 2.2).fill(dark); motif(p, 'fish', x + w * 0.48, y + h * 0.78, w * 0.19, { fill: '#f08a3c' }); motif(p, 'face', x + w * 0.5, y + h * 0.4, w * 0.2, { fill: dark }); }
    if (who === 'party') { for (const [a, b, q] of [[0.28, 0.62, -0.1], [0.73, 0.55, 0.12]]) { motif(p, 'face', x + w * a, y + h * b, w * 0.18, { fill: dark, rot: q }); p.area(soften([x + w * (a - 0.13), y + h * (b + 0.04), x + w * (a + 0.13), y + h * (b + 0.04), x + w * (a + 0.24), y + h * 1.1, x + w * (a - 0.24), y + h * 1.1], 3)).fill(dark); } }
  });
}

/** What grows in a window box from x to x + w, standing at height y. */
function blooms(p: Painter, x: number, y: number, w: number, c: Hex): void {
  const r = p.r, n = Math.round(w / 7.6), green = '#5d9455', tufts: number[][] = [], heads: number[][] = [];
  for (let k = 0; k <= n; k++) tufts.push([x + (k * w) / n, y - 4 + r.range(-4, 2), r.range(5.4, 7.8)]);
  for (let k = 0; k < n; k++) heads.push([x + ((k + 0.5) * w) / n + r.range(-1.5, 1.5), y - 7 + r.range(-5, 7), r.range(2.9, 4)]);
  for (const [a, b, q] of tufts) p.dot(a, b, q + 1.6, q * 0.92 + 1.6, 0.16); p.fill(shade(green, 0.42));
  for (const [a, b, q] of tufts) p.dot(a, b, q, q * 0.92, 0.18); p.fill(green);
  for (const [a, b, q] of tufts) p.dot(a - q * 0.3, b - q * 0.35, q * 0.5, q * 0.32, 0.2, -0.5); p.fill(tint(green, 0.28));
  for (const [dx, dy, f] of [[0.7, 1.1, shade(c, 0.3)], [0, 0, c]] as [number, number, Hex][]) { for (const [a, b, q] of heads) for (let e = 0; e < 5; e++) p.dot(a + dx + Math.cos(e * 1.257) * q * 0.6, b + dy + Math.sin(e * 1.257) * q * 0.6, q * 0.62); p.fill(f); }
  for (const [a, b, q] of heads) p.dot(a - q * 0.3, b - q * 0.35, q * 0.36); p.fill(tint(c, 0.5));
}

/** A few bricks drawn, the rest left to the imagination. */
function brickHint(p: Painter, x: number, y: number, line: Hex): void {
  const r = p.r;
  for (const [a, b, l] of [[0, 0, 22], [7, 8, 24], [-4, 16, 20]]) p.line(x + a, y + b, x + a + l, y + b, { w: 1.5, taper: 5 });
  for (const [a, b] of [[7, 0], [20, 8], [3, 8], [10, 16]]) p.line(x + a, y + b, x + a + r.range(-0.5, 0.5), y + b + 8, { w: 1.4, taper: 3 });
  p.fill(line);
}

/** Town houses at any hour: 4 windows by 3 floors. */
const windows: Paint = (p, color, color2, color3) => {
  const r = p.r, light = color2 ?? '#ffd97a', frame = color3 ?? (lum(color) > 0.6 ? shade(color, 0.34) : tint(color, 0.62)), ink = inkOf(color, 0.58), fink = inkOf(frame, 0.56), W = S / 4, H = S / 3;
  p.ground(color);
  for (const [x, y] of p.scatter(6)) p.brush(x - 50, y, x + 50, y + r.range(-6, 6), 40);
  p.fill(shade(color, 0.03), 0.8);
  const who: Tenant[] = r.shuffle(['cat', 'curtains', 'lamp', 'blind', 'plant', 'eyes', 'empty', 'empty', 'empty', 'fish', 'party', 'blind']);
  // two dark ones never hide the whole floor: every row gets at least one light
  for (let j = 0; j < 3; j++) if (who.slice(j * 4, j * 4 + 4).every((k) => k === 'empty' || k === 'eyes')) { const k = (j * 4 + 4) % 12; [who[j * 4], who[k]] = [who[k], who[j * 4]]; }
  for (let j = 0; j < 3; j++) {
    const y0 = j * H;
    p.box(0, y0 + H - 11, S, 8).fill(tint(color, 0.3)); p.box(0, y0 + H - 3.5, S, 5).fill(shade(color, 0.26)); p.across(y0 + H - 3.2, { w: 2, vary: 0.5, wob: 0.5 }).across(y0 + H - 11, { w: 1.3, vary: 0.5, gap: 0.3, gapLen: 16, wob: 0.5 }).fill(ink);
    for (let i = 0; i < 4; i++) {
      const x = i * W + 31, y = y0 + 30, w = 66, h = 98, n = j * 4 + i;
      p.box(x - 8, y - 9, w + 16, h + 14).fill(shade(color, 0.12)); // the wall is a little darker round the hole
      p.area(p.slab(x - 5.5, y - 6, w + 11, h + 9, 2, 0.8)).fill(frame);
      p.line(x - 4, y - 4.6, x + w + 3, y - 4.6, { w: 1.8 }).fill(tint(frame, 0.6));
      p.box(x, y, w, h).fill(fink);
      glass(p, x + 1.8, y + 2.6, w - 3.6, h - 4.2, light, who[n]);
      p.box(x, y, w, 4.2).box(x, y, 3.2, h).fill(fink, 0.42); // depth
      p.box(x + w / 2 - 2.1, y, 4.2, h).box(x, y + h * 0.36, w, 4).fill(frame);
      p.line(x + w / 2 + 2.3, y + 3, x + w / 2 + 2.3, y + h - 2, { w: 1.3, wob: 0.3 }).line(x + 2, y + h * 0.36 + 4.4, x + w - 2, y + h * 0.36 + 4.4, { w: 1.3, wob: 0.3 }).ribbon([x, y, x + w, y, x + w, y + h, x, y + h], { w: 1.7, wob: 0.4 }, true).fill(fink);
      p.box(x - 11, y + h + 2, w + 22, 8).fill(tint(frame, 0.2)); p.area([x - 9, y + h + 10, x + w + 11, y + h + 10, x + w + 7, y + h + 17, x - 5, y + h + 17]).fill(ink, 0.45);
      p.line(x - 11, y + h + 10, x + w + 11, y + h + 10, { w: 2.2, over: 1 }).line(x - 11, y + h + 2, x + w + 11, y + h + 2, { w: 1.4 }).fill(fink);
      if (n === 1 || n === 7 || n === 10) { // window box
        blooms(p, x + 1, y + h, w - 2, ['#e8584f', '#f2a0b8', '#f6c945'][n % 3]); p.area(p.slab(x - 5, y + h + 1, w + 10, 10, 2, 0.8)).fill(shade(frame, 0.3)); p.line(x - 5, y + h + 11, x + w + 5, y + h + 11, { w: 2 }).fill(fink);
      }
      if (n === 4) for (const k of [0, 1, 2]) p.line(x + 6 + k * 21, y + h + 12, x + 5 + k * 21, y + h + 12 + r.range(9, 17), { w: 2.6, taper: 12, tip: 0.1 }).fill(shade(color, 0.14)); // rain streaks
    }
  }
  for (const [x, y] of [[111, 62], [239, 262], [495, 96], [367, 404], [111, 390], [367, 118], [495, 300]]) brickHint(p, x, y, shade(color, 0.27));
};

/** A sunny street: 3 windows by 2 floors with louvred shutters (color3), geraniums, and tenants. */
const shutters: Paint = (p, color, color2, color3) => {
  const r = p.r, light = color2 ?? '#ffe29a', paint = color3 ?? lch(0.55, 0.09, hue(color) + (chroma(color) > 0.03 ? 150 : 100)), stone = tint(color, 0.5), ink = inkOf(color, 0.5), pink = inkOf(paint, 0.55), W = S / 3, H = S / 2;
  p.ground(color);
  for (const [x, y] of p.scatter(7)) p.brush(x - 60, y, x + 60, y + r.range(-10, 10), 52);
  p.fill(tint(color, 0.13), 0.8);
  for (const [x, y] of p.scatter(10)) p.curve([x, y, x + 9, y - 4, x + 20, y + r.range(-3, 3)], { w: 1.5, taper: 9 });
  p.fill(shade(color, 0.13));
  /** One leaf of a shutter; open ones are seen a little narrower. */
  const leaf = (x: number, y: number, w: number, h: number, c: Hex): void => {
    p.box(x + 3, y + 4, w, h).fill(ink, 0.35); const o = p.slab(x, y, w, h, 2, 0.7); p.area(o).fill(c);
    for (const [a, b] of [[y + 6, y + h * 0.46], [y + h * 0.52, y + h - 6]]) {
      p.box(x + 5, a, w - 10, b - a).fill(shade(c, 0.17));
      for (let v = a + 3.4; v < b - 1; v += 5.2) p.line(x + 5.5, v, x + w - 5.5, v, { w: 2.3, wob: 0.3, taper: 2, tip: 0.7 }); p.fill(tint(c, 0.14));
      for (let v = a + 5.6; v < b - 1; v += 5.2) p.line(x + 5.5, v, x + w - 5.5, v, { w: 1.1, wob: 0.3, taper: 2, gap: 0.3 }); p.fill(pink);
    }
    p.line(x + 2.4, y + 3, x + 2.4, y + h * 0.8, { w: 1.6, gap: 0.5 }).line(x + 3, y + 2.4, x + w - 3, y + 2.4, { w: 1.6 }).fill(tint(c, 0.5));
    p.ribbon(o, { w: 1.9, wob: 0.4, vary: 0.5 }, true).fill(pink);
  };
  const kinds = r.shuffle(['cat', 'shut', 'half', 'balcony', 'curtains', 'plant']);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const kind = kinds[j * 3 + i], w = 60, tall = kind === 'balcony', x = i * W + (W - w) / 2, y = j * H + 52, h = 122, c = tone(paint, r.range(-0.03, 0.03), 0, r.range(-6, 6));
    // stone surround with a keystone
    p.area(p.slab(x - 9, y - 11, w + 18, h + 14, 3, 1)).fill(stone); p.area([x + w / 2 - 8, y - 16, x + w / 2 + 8, y - 16, x + w / 2 + 5, y - 1, x + w / 2 - 5, y - 1]).fill(tint(stone, 0.4));
    p.ribbon([x + w / 2 - 8, y - 16, x + w / 2 + 8, y - 16, x + w / 2 + 5, y - 1, x + w / 2 - 5, y - 1], { w: 1.5 }, true).ribbon([x - 9, y + h, x - 9, y - 11, x + w + 9, y - 11, x + w + 9, y + h], { w: 1.6, gap: 0.5, gapLen: 12 }).fill(ink);
    p.box(x, y, w, h).fill(shade(paint, 0.55));
    const who: Tenant = kind === 'cat' ? 'cat' : kind === 'curtains' ? 'curtains' : kind === 'plant' ? 'lamp' : kind === 'balcony' ? 'party' : 'empty';
    if (kind !== 'shut') {
      glass(p, x + 2, y + 2.6, w - 4, h - 4, light, who); p.box(x, y, w, 4.6).box(x, y, 3.4, h).fill(ink, 0.4);
      p.box(x + w / 2 - 2, y, 4, h).box(x, y + h * 0.3, w, 3.6).fill(stone); p.line(x + w / 2 + 2.2, y + 3, x + w / 2 + 2.2, y + h, { w: 1.2 }).line(x, y + h * 0.3 + 4, x + w, y + h * 0.3 + 4, { w: 1.2 }).fill(ink);
    }
    if (kind === 'shut') { leaf(x - 1, y, w / 2 + 0.5, h, c); leaf(x + w / 2 + 0.5, y, w / 2 + 0.5, h, c); }
    else { leaf(x - 40, y - 1, 34, h + 1, c); if (kind === 'half') leaf(x + w / 2, y, w / 2 + 1, h, c); else leaf(x + w + 6, y - 1, 34, h + 1, c); }
    if (tall) { // a balcony with an iron rail
      const by = y + h + 1, bx = x - 26, bw = w + 52;
      p.box(bx, by, bw, 9).fill(stone); p.area([bx + 4, by + 9, bx + bw + 4, by + 9, bx + bw - 4, by + 19, bx + 12, by + 19]).fill(ink, 0.45); p.line(bx, by + 9, bx + bw, by + 9, { w: 2.2 }).line(bx, by, bx + bw, by, { w: 1.4 });
      for (let k = 0; k <= 12; k++) p.line(bx + 3 + (k * (bw - 6)) / 12, by - 44, bx + 3 + (k * (bw - 6)) / 12, by, { w: 1.9, wob: 0.3, taper: 2, tip: 0.8 });
      p.line(bx - 1, by - 45, bx + bw + 1, by - 45, { w: 3.4, wob: 0.5 }); for (let k = 0; k < 6; k++) p.curve([bx + 7 + k * 18, by - 18, bx + 12 + k * 18, by - 30, bx + 17 + k * 18, by - 18], { w: 1.6 }); p.fill(shade(paint, 0.66));
    } else { p.box(x - 12, y + h + 1, w + 24, 8).fill(tint(stone, 0.3)); p.area([x - 9, y + h + 9, x + w + 13, y + h + 9, x + w + 8, y + h + 16, x - 4, y + h + 16]).fill(ink, 0.4); p.line(x - 12, y + h + 9, x + w + 12, y + h + 9, { w: 2 }).line(x - 12, y + h + 1, x + w + 12, y + h + 1, { w: 1.3 }).fill(ink); }
    if (kind === 'cat' || kind === 'half') { // geraniums
      for (let k = 0; k < 6; k++) p.curve([x + 4 + k * 10, y + h, x + 1 + k * 10 + r.range(-3, 3), y + h + 12, x + 4 + k * 10, y + h + r.range(16, 28)], { w: 3, taper: 9 }); p.fill('#4c8250');
      blooms(p, x - 3, y + h - 1, w + 6, '#e6483f');
      p.area(p.slab(x - 6, y + h + 1, w + 12, 11, 2, 0.8)).fill('#c0633f'); p.line(x - 6, y + h + 12, x + w + 6, y + h + 12, { w: 2 }).line(x - 6, y + h + 1, x + w + 6, y + h + 1, { w: 1.3 }).fill(inkOf('#c0633f', 0.5));
    }
  }
  for (const v of [H - 6, S - 6]) { p.box(0, v - 5, S, 9).fill(stone); p.across(v + 4, { w: 2.2, vary: 0.5, wob: 0.5 }).across(v - 5, { w: 1.4, vary: 0.5, gap: 0.4, gapLen: 16, wob: 0.5 }).fill(ink); }
  crack(p, [166, 262, 172, 288, 162, 310, 170, 336], 1.8, ink, 1); crack(p, [512, 60, 498, 84, 506, 110], 1.8, ink, 0);
};

export const walls = {
  shoji: { paint: shoji },
  wallpaper: { paint: wallpaper, detail: 1.2 },
  panelling: { paint: panelling },
  windows: { paint: windows, detail: 0.45, reshuffle: true },
  shutters: { paint: shutters, detail: 0.6, reshuffle: true },
} satisfies Family;
