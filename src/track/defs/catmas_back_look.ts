// BOXING DAY, part 2: noon, and it has snowed. Paints, light, and boxes.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { mats as front, present, STYLE as NIGHT } from './catmas_look.ts';
import type { Put } from './catmas_things.ts';

/** The front turned inside out: there the room was warm and the window blue, here the snow throws white light in and what it does not reach is cool. Nobody has lit the fire. */
export const STYLE: DeepPartial<StyleSpec> = {
  ...NIGHT,
  sky: { top: '#6fa9de', mid: '#a9d2f0', bottom: '#f3f4ee', stars: { amount: 0, color: '#ffffff', twinkle: 0 }, disc: { dir: [0.2, 0.62, 0.76], size: 0.05, color: '#fffbe6', glow: 1, kind: 'sun' },
    glsl: 'float h = max(dir.y, 0.); vec2 q = dir.xz/(h + .25); float c = fbm(q*1.1 + vec2(time*.012, 0.)); base = mix(base, vec3(.98,.98,1.), smoothstep(.42,.72,c)*smoothstep(.0,.2,h)*.8); return base;' },
  fog: { color: '#c9d8ea', near: 200, far: 900, max: 0.2 },
  sun: { dir: [0.17, 0.5, 0.85], color: '#fff1d2', intensity: 1.36, shadow: '#7381b8', shadowStrength: 0.78 },
  ambient: { sky: '#e6eeff', ground: '#d9b48e', intensity: 0.66 },
  shade: { ...NIGHT.shade, rimColor: '#ffffff', rim: 0.3 },
  ink: { ...NIGHT.ink, color: '#2b2036' },
  bloom: { strength: 0.32, threshold: 1, radius: 0.6 },
  grade: { exposure: 1, contrast: 1.07, saturation: 1.1, temperature: 0.01, vignette: 0.2, paper: 0.22, grain: 0.02 },
  ambientFx: [{ kind: 'dust', amount: 0.7, color: '#ffffff' }],
};
export function mats(k: TrackKit): void {
  front(k); k.mat('kraft', { tex: 'cardboard', color: '#dcae74', color2: '#96683c', scale: 16 }); k.mat('plush', { tex: 'carpet', color: '#8fb7c9', color2: '#7aa3b8', scale: 7 }); k.mat('splinter', { color: '#e8c690' }); k.mat('stand', { color: '#2f6b4c', spec: 0.4 }); k.mat('tape', { color: '#c98d4c', spec: 0.5 });
  k.mat('tissue', { tex: 'paper', color: '#e9cfa4', scale: 9 }); k.mat('ember', { color: '#77717c' }); k.mat('dark', { color: '#5b3b26' }); k.mat('torn', { tex: 'giftwrap', color: '#c9283a', color2: '#f2c14e', color3: '#fbe9cf', scale: 9, double: true }); k.matLike('beam', 'beam', { color: '#fff6dc', alpha: 0.055 }); k.matLike('paper', 'paper', { color: '#d9c19a' });
}
/** Torn paper round the lower half of a box, one ragged edge for all four sides. */
function rags(k: TrackKit, w: number, h: number, d: number, seed: number, mat: string): void {
  const s = G.shape(), y = (i: number): number => h * (0.34 + 0.3 * Math.abs(Math.sin(i * 2.7 + seed)) + (i % 2 ? 0.1 : 0)), e = 0.14, C: [number, number][] = [[-w / 2 - e, d / 2 + e], [w / 2 + e, d / 2 + e], [w / 2 + e, -d / 2 - e], [-w / 2 - e, -d / 2 - e]]; let n = 0;
  for (let q = 0; q < 4; q++) { const [ax, az] = C[q], [bx, bz] = C[(q + 1) % 4], m = 5; for (let i = 0; i < m; i++, n++) { const u = i / m, v = (i + 1) / m, L = q % 2 ? d : w, last = q === 3 && i === m - 1, P: [number, number][] = [[ax + (bx - ax) * u, az + (bz - az) * u], [ax + (bx - ax) * v, az + (bz - az) * v]]; G.quad(s, [P[0][0], 0, P[0][1]], [P[1][0], 0, P[1][1]], [P[1][0], y(last ? 0 : n + 1), P[1][1]], [P[0][0], y(n), P[0][1]], [L * u, 0, L * v, h * 0.6]); } }
  k.add(s, { mat, solid: false, id: 0.62 });
}

/** Where the front puts a present, here stands what is left of it: a box. Those that carry a road are taped shut, the others are open, and not every one of them is empty. */
export const carton: Put = (k, at, size, o = {}) => {
  const [w, h, d] = size, n = Math.abs(Math.round(at[0] * 7 + at[2] * 3 + at[1])); if (n % 6 === 5 && o.surf !== 'road') { present(k, at, size, { ...o, bow: false }); return; } // somebody has not unwrapped hers. She is saving it
  k.group({ at, rot: o.rot ?? 0 }, () => {
    k.box(w, h, d, { mat: 'kraft', surf: o.surf ?? 'slick', solid: o.solid }); k.deco(() => {
      if (n % 2 && h > 7) rags(k, w, h, d, n, `wrap${[0, 1, 2, 3, 4][(o.wrap ?? 0) % 5]}`);
      if (o.surf === 'road' || n % 5 === 0) { k.box(2, h * 0.24, d + 0.16, { mat: 'tape', at: [0, h * 0.77, 0], id: 0.5 }); return; }
      const i = 0.7, y = h + 0.06; k.quad([-w / 2 + i, y, d / 2 - i], [w / 2 - i, y, d / 2 - i], [w / 2 - i, y, -d / 2 + i], [-w / 2 + i, y, -d / 2 + i], { mat: 'dark' });
      const f = Math.min(5, Math.min(w, d) * 0.38); for (const q of [-1, 1]) { k.group({ at: [(q * w) / 2, h, 0], rot: [0, 0, -q * (22 + ((n * 13) % 40))] }, () => k.box(f, 0.3, d - 0.3, { mat: 'kraft', at: [(q * f) / 2, 0, 0] })); k.group({ at: [0, h, (q * d) / 2], rot: [q * (18 + ((n * 29) % 46)), 0, 0] }, () => k.box(w - 0.3, 0.3, f, { mat: 'kraft', at: [0, 0, (q * f) / 2] })); }
      for (let j = 0; j < 3; j++) k.ball(Math.min(w, d) * (0.13 + (j % 2) * 0.04), { mat: 'flat', tint: ['#fdf6e6', '#e8606a', '#9fd0b4'][(n + j) % 3], at: [Math.sin(j * 2.1 + n) * w * 0.26, h - 0.2, Math.cos(j * 2.1 + n) * d * 0.26], seg: 5 }); // the tissue paper is the best part
    });
  });
};
