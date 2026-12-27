// Fifty-Foot Kittens, the city: blocks of houses that come up to the belly, high-rises that come up to the ears and higher, and everything that is parked, planted or waiting between them.
// All of it is made of a few props, placed by the hundred along the roads. Whoever wants another street: rows(k, G, road, { ... }).
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';

export const HUES: Hex[] = ['#ffc2a4', '#a9d3e2', '#d3b2e6', '#ffe0a0', '#a6dcc4', '#f5a6b4', '#fff4ea', '#b8bcf0'];
const NEON: Hex[] = ['#ff4f8a', '#35d6d0', '#ffd23f', '#ff7a3a', '#8f7bff'], ROOF: Hex[] = ['#8d7fae', '#a88f9f', '#7f8fb4', '#c08a86'];
const paint = (tint: Hex, at: V3, rot: number | V3 = 0) => ({ mat: 'paint', tint, at, rot, solid: false });

/** What stands on roofs, at the measure of the town: a tank for the whole house is as large as a paw. */
function clutter(k: TrackKit, x: number, y: number, z: number, w: number, d: number, i: number): void {
  const kind = i % 6, a = Math.min(1, w / 1.6);
  if (kind === 0) { k.cyl(0.15 * a, 0.3 * a, { ...paint('#c98a5a', [x, y + 0.16, z]), sides: 6 }); k.cone(0.19 * a, 0.15, { ...paint('#8c4a4a', [x, y + 0.16 + 0.3 * a, z]), sides: 6 }); k.box(0.16 * a, 0.16, 0.16 * a, paint('#5a4a6a', [x, y, z])); }
  if (kind === 1) { k.box(w * 0.4, 0.2, d * 0.34, paint('#cfc4d8', [x - w * 0.14, y, z])); k.box(0.16 * a, 0.12, 0.22 * a, paint('#8d82a4', [x + w * 0.24, y, z + d * 0.2])); }
  if (kind === 2) { k.box(0.025, 0.95, 0.025, paint('#e0523f', [x, y, z])); k.box(0.34, 0.022, 0.022, paint('#e0523f', [x, y + 0.66, z])); k.box(0.04, 0.04, 0.04, { mat: 'glow', tint: '#ff4a3a', at: [x, y + 0.95, z], solid: false }); }
  if (kind === 3) { k.box(w * 0.72, 0.3, 0.04, { mat: 'glow', tint: NEON[(i * 7) % 5], at: [x, y + 0.04, z + d * 0.38], solid: false }); }
  if (kind === 4) for (const s of [-1, 1]) k.box(w * 0.3, 0.1, d * 0.5, paint('#7fb88a', [x + s * w * 0.2, y, z])); // somebody grows beans
  if (kind === 5) { k.box(w * 0.7, 0.008, 0.008, paint('#e8d9b0', [x, y + 0.17, z])); for (let n = 0; n < 3; n++) k.box(w * 0.14, 0.09, 0.01, paint(['#ffffff', '#ff8a7a', '#a9d3e2'][n], [x + (n - 1) * w * 0.22, y + 0.08, z])); } // washing day
}
/** What comes out of the ground with a block of houses: its earth, a cellar and a bit of pipe. One only sees it when somebody has kicked it over. */
export function clod(k: TrackKit, w: number, d: number): void {
  k.cone(0.72, 0.55, { ...paint('#7a5450', [0, 0.004, 0], [180, 22, 0]), scale: [w * 0.68, 1, d * 0.68], sides: 8 }); k.box(w * 0.36, 0.34, d * 0.3, paint('#9a8a98', [-w * 0.16, -0.36, d * 0.1])); k.box(w * 0.5, 0.06, 0.06, paint('#5f8fd0', [w * 0.24, -0.2, -d * 0.18]));
}
/** One house. `kind` 0 = office, 1 = old house with a tiled roof, 2 = with a step near the top. Its front is at +z. `ghost` = only the body one runs against, nothing to see. */
export function building(k: TrackKit, at: V3, w: number, h: number, d: number, i: number, o: { mat?: string; hue?: Hex; bare?: boolean; ghost?: boolean } = {}): void {
  const [x, y, z] = at, hue = o.hue ?? HUES[(i * 5 + 2) % HUES.length], kind = i % 3, roof = ROOF[i % 4], mat = o.mat ?? (kind === 1 ? 'old' : 'house'), only = o.ghost ? { only: 'collision' as const } : {};
  if (kind === 1 && h < 5) { k.box(w, h, d, { mat, tint: hue, at, ...only }); k.prism(w + 0.24, Math.min(1.2, d * 0.32), d + 0.24, { mat: 'tiles', tint: i % 2 ? '#ffffff' : '#9fb4e0', at: [x, y + h, z], ...only }); return; }
  const step = kind === 2 && h > 2.4 ? h * 0.24 : 0; k.box(w, h - step, d, { mat, tint: hue, at, ...only }); if (step) k.box(w * 0.66, step, d * 0.66, { mat, tint: hue, at: [x, y + h - step, z], ...only }); if (o.ghost) return;
  const rw = step ? w * 0.66 : w, rd = step ? d * 0.66 : d; k.box(rw + 0.07, 0.07, rd + 0.07, { mat: 'paint', tint: '#fff4e8', at: [x, y + h - 0.055, z], solid: false }); k.box(rw - 0.08, 0.03, rd - 0.08, o.bare ? { mat: 'roof', at: [x, y + h + 0.008, z], solid: false } : paint(roof, [x, y + h + 0.008, z])); // `bare`: a roof one runs over, with everything on it painted
  if (!o.bare) clutter(k, x, y + h + 0.05, z, rw, rd, i);
  if (i % 4 === 1 && h > 1.7) k.box(0.07, Math.min(h * 0.6, 3), 0.2, { mat: 'glow', tint: NEON[i % 5], at: [x + w * 0.36, y + h * 0.3, z + d / 2 + 0.1], solid: false });
}
/** A pseudo-random number of its own for every n. */
export const rnd = (n: number): number => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };

/** A row of town houses along x from `a` to `b`, fronts at z + d / 2: narrow ones, wide ones, gables, flat roofs, now and then one that is twice as high. Nothing of it is solid. */
export function terrace(k: TrackKit, a: number, b: number, y: number, z: number, d: number, low: number, high: number, seed: number, wide = 0.62): void {
  let x = a, i = seed; while (x < b - 0.05) {
    let w = wide * (0.8 + rnd(i * 3.1) * 0.9); if (b - x - w < wide * 0.7) w = b - x; const h = (low + (high - low) * rnd(i * 1.7) ** 1.6) * (rnd(i * 7.7) > 0.93 ? 1.6 : 1), cx = x + w / 2, hue = HUES[Math.floor(rnd(i * 2.3) * 7.99)], kind = rnd(i * 5.9), e = z + (rnd(i * 9.1) - 0.5) * 0.12;
    if (h < 2.2 && kind < 0.55) { k.box(w - 0.02, h, d, { mat: 'old', tint: hue, at: [cx, y, e], solid: false }); k.prism(w + 0.03, 0.2 + d * 0.16, d + 0.1, { mat: 'tiles', tint: ['#ffffff', '#9fb4e0', '#d8a08a', '#b8a4c8'][i % 4], at: [cx, y + h, e], solid: false }); if (i % 2) k.box(0.07, 0.24, 0.07, paint('#a8604a', [cx + w * 0.22, y + h + 0.12, e + d * 0.16])); }
    else { k.box(w - 0.02, h, d, { mat: 'house', tint: hue, at: [cx, y, e], solid: false }); k.box(w + 0.03, 0.05, d + 0.05, paint('#e8dce4', [cx, y + h - 0.03, e])); if (kind > 0.8 && w > 0.6) { k.box(w * 0.7, h * 0.3, d * 0.7, { mat: 'house', tint: hue, at: [cx, y + h, e], solid: false }); clutter(k, cx, y + h * 1.3, e, w * 0.6, d * 0.6, i); } else if (i % 2) clutter(k, cx, y + h + 0.02, e, w, d, Math.floor(i / 2)); }
    x += w; i++;
  }
}
/**
 * A wall that is too long for one house becomes a row of them: slices of other towers in front of it, each with its own colour, height and storeys. The wall faces +z, its middle is at `at`; it is `len` wide and `h` high.
 * `out` = how far they may stand out, `free` = pieces of it (from, to along x) that stay empty.
 */
export function slices(k: TrackKit, at: V3, rot: number | V3, len: number, h: number, seed: number, o: { out?: number; wide?: number; low?: number; free?: [number, number][] } = {}): void {
  const out = o.out ?? 0.5, wide = o.wide ?? 3.2; k.group({ at, rot }, () => {
    let x = -len / 2, i = seed; while (x < len / 2 - 0.1) {
      let w = wide * (0.6 + 0.9 * rnd(i * 3.7)); if (len / 2 - x - w < wide * 0.5) w = len / 2 - x; const cx = x + w / 2, r = rnd(i * 1.9), H = i % 4 === 2 ? 0 : h * ((o.low ?? 0.5) + (0.985 - (o.low ?? 0.5)) * r), t = out * (0.35 + 0.65 * rnd(i * 6.1)), hue = HUES[Math.floor(rnd(i * 4.3) * 7.99)]; x += w; i++;
      if (!H || o.free?.some(([a, b]) => cx + w / 2 > a && cx - w / 2 < b)) continue;
      k.box(w - 0.12, H, t, { mat: 'tower', tint: hue, at: [cx, 0, t / 2], solid: false }); k.box(w - 0.04, 0.12, t + 0.06, paint('#f4e6ea', [cx, H - 0.06, t / 2])); if (H < h * 0.86) { k.box(w * 0.5, 0.5, t * 0.7, { mat: 'tower', tint: hue, at: [cx, H, t / 2], solid: false }); if (i % 2) k.box(w * 0.7, 0.7, 0.05, { mat: 'glow', tint: NEON[i % 5], at: [cx, H + 0.2, t * 0.9], solid: false }); }
      if (i % 3 === 0) k.box(0.1, Math.min(9, H * 0.4), 0.42, { mat: 'glow', tint: NEON[(i * 3) % 5], at: [cx + w * 0.42, H * 0.42, t + 0.14], solid: false }); if (i % 3 === 1) for (const u of [-0.5, 0.5]) k.box(0.16, H, 0.14, paint('#e8dce4', [cx + u * (w - 0.3), 0, t + 0.05]));
    }
  });
}

const TREES: [number, number][] = [[0, 0], [0.34, 0.3], [-0.32, 0.28], [0.06, -0.36], [0.62, -0.1], [-0.6, -0.14]];
/** Everything that is placed many times. Fronts look at +z; x runs along the street. */
export function cityProps(k: TrackKit): void {
  const R = rnd;
  // blocks, 10 long and 8 deep. What one runs against is as simple as ever: a front row at belly height and a back row behind it, no gaps in between where a paw could get stuck. What one sees is a quarter of town: terraces round yards, and higher houses behind
  for (let b = 0; b < 8; b++) k.prop(`block${b}`, () => {
    let x = -5, i = b * 11; while (x < 4.9) { let w = 1.7 + R(i * 3.1) * 1.7; if (5 - x - w < 1.4) w = 5 - x; building(k, [x + w / 2, -0.12, 2.3], w - 0.02, 1.1 + R(i * 1.7) * 1.5, 3.4, i, { ghost: true }); x += w; i++; }
    x = -5; while (x < 4.9) { let w = 2.2 + R(i * 2.3) * 2; if (5 - x - w < 1.8) w = 5 - x; building(k, [x + w / 2, -0.12, -1.7], w - 0.02, 2 + R(i * 4.1) * 2.6, 4.56, i + 1, { ghost: true }); x += w; i++; }
    terrace(k, -5, 5, -0.12, 3.5, 1, 0.75, 2, b * 31 + 1); k.box(10, 0.06, 1.7, { mat: 'leaf', at: [0, -0.12, 2.2], solid: false }); for (let u = 0; u < 4; u++) k.ball(0.17, { mat: 'leaf', at: [-3.9 + u * 2.5 + R(u + b * 7), 0.2, 2 + R(u * 3 + b) * 0.5], seg: 5, solid: false }); terrace(k, -5, 5, -0.12, 0.9, 1, 1, 2.3, b * 37 + 9, 0.8); terrace(k, -5, 5, -0.12, -1.9, 2.6, 2, 4.4, b * 41 + 5, 1.4);
  });
  for (let b = 0; b < 4; b++) k.prop(`big${b}`, () => { let x = -5, i = b * 7 + 90; while (x < 4.9) { let w = 3 + R(i * 3.3) * 2; if (5 - x - w < 2.6) w = 5 - x; const h = 4 + R(i * 1.9) * 5.5; building(k, [x + w / 2, -0.12, 0], w - 0.02, h, 7.8, i, { mat: 'tower' }); slices(k, [x + w / 2, -0.12, 3.9], 0, w - 0.1, h * 0.95, i * 5, { out: 0.5, wide: 1.3, low: 0.25 }); x += w; i++; } });
  // high-rises, about 7 square and up to eighty storeys, with everything that high-rises wear: setbacks, fins, a hat, a landing place
  const crown = (y: number, hue: Hex): void => { k.cyl(0.05, 3.4, { ...paint('#e0523f', [0, y, 0]), sides: 4 }); k.ball(0.09, { mat: 'glow', tint: hue, at: [0, y + 3.4, 0], seg: 5, solid: false }); for (const [u, h] of [[0.5, 1.6], [-0.4, 1.1]] as const) k.box(0.03, h, 0.03, paint('#8d82a4', [u, y, u * 0.6])); };
  const four = (f: (rot: number) => void): void => { for (const r of [0, 90, 180, 270]) k.group({ rot: r }, () => f(r)); };
  k.prop('high0', () => { k.box(7, 14, 7, { mat: 'tower', tint: HUES[2], at: [0, -0.12, 0] }); k.box(5.2, 6, 5.2, { mat: 'tower', tint: HUES[2], at: [0, 13.88, 0] }); k.box(3.2, 3.6, 3.2, { mat: 'tower', tint: HUES[2], at: [0, 19.88, 0] }); for (const [y, w] of [[13.8, 7.2], [19.8, 5.4], [23.4, 3.4]]) k.box(w, 0.12, w, paint('#fff4e8', [0, y, 0])); four((r) => { slices(k, [0, -0.12, 3.5], 0, 6.8, 13.6, 11 + r, { wide: 1.7, low: 0.6, out: 0.4 }); for (const u of [-1.3, 1.3]) k.box(0.7, 8.6, 0.5, { mat: 'tower', tint: HUES[2], at: [u, 13.8, 2.6], solid: false }); }); crown(23.6, '#ff5a5a'); });
  k.prop('high1', () => { k.box(8, 17, 5, { mat: 'tower', tint: HUES[1], at: [0, -0.12, 0] }); k.box(8.12, 0.12, 5.12, paint('#fff4e8', [0, 16.8, 0])); k.box(5, 1.8, 0.1, { mat: 'glow', tint: NEON[0], at: [0, 17.6, 1.6], solid: false }); for (const s of [-1, 1]) { k.box(0.05, 1, 0.05, paint('#5a4a6a', [s * 1.8, 17, 1.5])); k.group({ rot: s < 0 ? 180 : 0 }, () => { slices(k, [0, -0.12, 2.5], 0, 7.8, 16.6, 23 + s, { wide: 1.9, low: 0.55, out: 0.45 }); k.box(1.2, 18.4, 0.5, { mat: 'tower', tint: HUES[7], at: [-2.2, -0.12, 2.5], solid: false }); }); } k.box(0.12, 9, 0.5, { mat: 'glow', tint: NEON[1], at: [3.6, 5.4, 3.1], solid: false }); k.cyl(1.1, 0.06, { ...paint('#8f7bb8', [-2.4, 17.1, -0.4]), sides: 16 }); k.box(1.1, 0.02, 0.2, paint('#fff4e8', [-2.4, 17.17, -0.4])); for (const s of [-1, 1]) k.box(0.2, 0.02, 1.1, paint('#fff4e8', [-2.4 + s * 0.45, 17.17, -0.4])); });
  k.prop('high2', () => { k.cyl(3.6, 15, { mat: 'tower', tint: HUES[3], at: [0, -0.12, 0], sides: 14 }); for (const [y, r] of [[4.9, 3.75], [10, 3.75]] as const) k.cyl(r, 0.12, { ...paint('#fff4e8', [0, y, 0]), sides: 14 }); k.cyl(4.1, 0.9, { mat: 'tower', tint: HUES[0], at: [0, 14.9, 0], sides: 14, solid: false }); k.cyl(4.14, 0.12, { mat: 'glow', tint: '#ffe9a0', at: [0, 15.82, 0], sides: 14, solid: false }); k.cyl(2.2, 1.1, { mat: 'tower', tint: HUES[3], at: [0, 15.9, 0], sides: 12, solid: false }); k.cone(2.3, 1.7, { ...paint('#8a5ab0', [0, 17, 0]), sides: 14 }); four(() => k.box(0.9, 13, 0.6, { mat: 'tower', tint: HUES[6], at: [0, -0.12, 3.5], solid: false })); crown(18.6, '#ffd23f'); });
  k.prop('high3', () => { for (let i = 0; i < 4; i++) { const w = 6.6 - i * 1.1; k.box(w, 3.6, w, { mat: 'tower', tint: HUES[4], at: [0, -0.12 + i * 4, 0] }); k.box(w + 0.5, 0.14, w + 0.5, paint('#d9705a', [0, 3.6 + i * 4, 0])); k.box(w + 0.1, 0.3, w + 0.1, { mat: 'tower', tint: HUES[6], at: [0, 3.3 + i * 4, 0], solid: false }); four((r) => slices(k, [0, -0.12 + i * 4, w / 2], 0, w - 0.4, 3.3, i * 9 + r, { wide: 1.1, low: 0.4, out: 0.3 })); } crown(15.8, '#ff5a5a'); });
  k.prop('high4', () => { k.box(6.4, 10, 6.4, { mat: 'tower', tint: HUES[5], at: [0, -0.12, 0] }); k.box(6.52, 0.12, 6.52, paint('#fff4e8', [0, 9.8, 0])); four((r) => slices(k, [0, -0.12, 3.2], 0, 6.2, 9.8, 41 + r, { wide: 1.4, low: 0.5, out: 0.4 })); k.box(4.4, 1.6, 4.4, { mat: 'tower', tint: HUES[5], at: [0, 9.9, 0], solid: false }); k.cyl(0.62, 1, { ...paint('#7fc4d4', [0.7, 12, 0]), sides: 9 }); k.cone(0.72, 0.5, { ...paint('#8c4a4a', [0.7, 13, 0]), sides: 9 }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(0.06, 0.6, 0.06, paint('#5a4a6a', [0.7 + x * 0.4, 11.5, z * 0.4])); k.box(1.4, 0.4, 1.8, paint('#b7adc6', [-1.2, 11.5, 0])); });
  // parsley
  k.prop('parsley', () => { TREES.forEach(([x, z], i) => { const r = 0.17 + 0.05 * R(i * 3 + 1); k.cyl(0.02, 0.24, { ...paint('#8a6a5a', [x, -0.12, z]), sides: 4, open: true }); k.ball(r, { mat: 'leaf', at: [x, 0.1 + r, z], seg: 5, solid: false }); }); });
  // street lamps in long strings on both sides of every road: at dusk they are what one steers by
  k.prop('lamp', () => { k.box(0.022, 0.55, 0.022, paint('#4f4468', [0, 0, 0])); k.box(0.09, 0.035, 0.06, { mat: 'glow', tint: '#ffe0a0', at: [0.05, 0.52, 0], solid: false }); }, { shadow: false });
  // people. They have come to have a look, and some have brought a sign
  const person = (x: number, z: number, i: number, sign: boolean): void => { const c = ['#ff7a5a', '#ffd46a', '#5ab0c8', '#8a5ab0', '#6fbf8a', '#fff3e0'][i % 6]; k.box(0.045, 0.12, 0.03, paint(c, [x, -0.02, z])); k.box(0.034, 0.036, 0.034, paint(['#ffd9b8', '#c98a62', '#8a5a44'][i % 3], [x, 0.1, z])); if (sign) { k.box(0.01, 0.14, 0.01, paint('#8a6a5a', [x + 0.03, 0.1, z])); k.box(0.14, 0.09, 0.01, paint('#ffffff', [x + 0.03, 0.22, z])); k.box(0.09, 0.02, 0.012, paint('#e2503f', [x + 0.03, 0.26, z])); } };
  for (let b = 0; b < 3; b++) k.prop(`crowd${b}`, () => { for (let i = 0; i < 18; i++) person((R(i + b * 50) - 0.5) * 2.3, (R(i * 3 + b * 9) - 0.5) * 0.4, i + b, i % 9 === b); }, { shadow: false });
  k.prop('cloud', () => { for (const [x, y, z, r] of [[0, 0, 0, 5], [5, -0.8, 1, 3.8], [-5, -0.6, -1, 4.2], [8.6, -1.6, 0, 2.4], [-8.6, -1.6, 0.6, 2.6], [1.6, 2.6, -0.6, 3.4]]) k.ball(r, { mat: 'dust', at: [x, y, z], seg: 10, squash: 0.72, solid: false, id: 0.3 }); }, { shadow: false });
}

// ------------------------------------------------------------------------------------------------------- placing them

interface Box { x: number; z: number; c: number; s: number; hx: number; hz: number }
/** Knows what is already where, so that rows of houses keep clear of roads and of each other. */
export class Ground {
  private roads: [number, number, number][] = []; private boxes: Box[] = []; readonly on: (x: number, z: number) => boolean;
  constructor(on: (x: number, z: number) => boolean) { this.on = on; }
  road(r: Road, extra = 0, upTo = 1e9): void { for (const f of r.frames) if (f.pos.y < upTo) this.roads.push([f.pos.x, f.pos.z, f.w + 0.6 + extra]); }
  keep(x: number, z: number, r: number): void { this.roads.push([x, z, r]); }
  private make(x: number, z: number, yaw: number, w: number, d: number): Box { const a = (yaw * Math.PI) / 180; return { x, z, c: Math.cos(a), s: Math.sin(a), hx: w / 2, hz: d / 2 }; }
  /** Takes the place if it is free: a rectangle `w` along its own x and `d` along its own z. */
  take(x: number, z: number, yaw: number, w: number, d: number, land = true): boolean {
    const b = this.make(x, z, yaw, w, d); if (land) for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (!this.on(x + b.c * b.hx * u + b.s * b.hz * v, z - b.s * b.hx * u + b.c * b.hz * v)) return false;
    for (const [rx, rz, r] of this.roads) { const dx = rx - x, dz = rz - z, u = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hx), v = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hz); if (u * u + v * v < r * r) return false; }
    for (const o of this.boxes) { if (Math.hypot(o.x - x, o.z - z) > 22) continue; let apart = false; for (const [p, q] of [[b, o], [o, b]]) { for (const [ax, az, h] of [[p.c, -p.s, p.hx], [p.s, p.c, p.hz]]) { const dist = Math.abs((q.x - p.x) * ax + (q.z - p.z) * az), reach = Math.abs(q.c * ax - q.s * az) * q.hx + Math.abs(q.s * ax + q.c * az) * q.hz; if (dist >= h + reach - 0.05) apart = true; } } if (!apart) return false; }
    this.boxes.push(b); return true;
  }
}

/** Rows of blocks on both sides of a road: the low ones next to it, higher ones behind. `sides` -1 = left, 1 = right. */
export function rows(k: TrackKit, G: Ground, road: Road, o: { from?: number; to?: number; sides?: number[]; deep?: number; gap?: number; seed?: number; y?: number } = {}): void {
  let n = o.seed ?? 0; const from = o.from ?? 0, to = o.to ?? road.length;
  for (let row = 0; row < (o.deep ?? 3); row++) for (const side of o.sides ?? [-1, 1]) for (let s = from + 5; s < to - 3; s += 1.5) {
    const f = road.at(s), out = f.w + (o.gap ?? 1.5) + [4, 13.4, 23][row], x = f.pos.x + f.right.x * out * side, z = f.pos.z + f.right.z * out * side, yaw = (Math.atan2(-f.right.x * side, -f.right.z * side) * 180) / Math.PI; n++;
    if (row === 2) { if (n % 3 === 0 && G.take(x, z, yaw, 8.6, 8.6)) k.place(`high${n % 5}`, { at: [x, o.y ?? 0, z], rot: yaw, scale: [1, 0.8 + 0.5 * ((n * 0.618) % 1), 1] }); continue; }
    if (G.take(x, z, yaw, 10, 8)) k.place(row ? `big${n % 4}` : `block${n % 8}`, { at: [x, o.y ?? 0, z], rot: yaw });
  }
}
/** Lamps on both kerbs, parsley, and people who look on. */
export function kerbside(k: TrackKit, road: Road, o: { every?: number; trees?: boolean; crowds?: boolean; from?: number; to?: number; sides?: number[] } = {}): void {
  const e = (o.every ?? 7) * 0.36; let n = 0; for (let s = o.from ?? 2; s < (o.to ?? road.length) - 1; s += e) for (const side of o.sides ?? [-1, 1]) {
    const f = road.at(s), yaw = (Math.atan2(-f.right.x * side, -f.right.z * side) * 180) / Math.PI, at = (d: number, u = 0): V3 => [f.pos.x + f.right.x * (f.w + d) * side + f.tan.x * u, f.pos.y + f.right.y * (f.w + d) * side + 0.02, f.pos.z + f.right.z * (f.w + d) * side + f.tan.z * u]; n++;
    k.place('lamp', { at: [at(0.12)[0], at(0.12)[1] + 0.33, at(0.12)[2]], rot: yaw - 90, solid: false }); if (o.trees && n % 6 === 0) k.place('parsley', { at: at(1.05, 0.7), rot: yaw + (n % 2) * 180, solid: false }); if (o.crowds && n % 7 === 2) k.place(`crowd${n % 3}`, { at: [at(0.3)[0], at(0.3)[1] + 0.35, at(0.3)[2]], rot: yaw, solid: false });
  }
}
