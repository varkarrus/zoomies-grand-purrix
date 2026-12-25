// The patterns that fill the shadows, painted once into a small repeating texture. Computing them in every shader took Direct3D half of
// its translation time, because it inlines all kinds of hatching everywhere.
//
// One texel holds how much ink there is for four darknesses (0.1375, 0.275, 0.4125, 0.55), each as the step up from the one before, so a
// shader blends between them with a single dot product. The tile is 32 x 32 units wide (a unit is `hatchScale` pixels), wood grain 16 x 16.
import * as THREE from 'three';
import type { StyleSpec } from '../core/types.ts';

type Kind = StyleSpec['shade']['hatch'];
export const HATCHES: Kind[] = ['none', 'halftone', 'crosshatch', 'lines', 'stipple', 'woodgrain'];

export const GLSL_HATCH = /* glsl */ `
uniform sampler2D uHatchMap;
float hatchPattern(vec2 frag, float amount, vec3 wp, vec3 N){
  vec2 p = uHatch.x > 4.5 ? vec2((wp.x + wp.z)*.15, wp.y*2.2 + (wp.x - wp.z)*.35)/16. : frag/(uHatch.y*uPx*32.);
  return dot(texture(uHatchMap, p), clamp(amount*7.2727 - vec4(0., 1., 2., 3.), 0., 1.));
}
`;

const fr = (x: number): number => x - Math.floor(x);
const ss = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const h21 = (x: number, y: number): number => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
/** Value noise that repeats after n cells. */
const noise = (x: number, y: number, n: number): number => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), w = (k: number): number => ((k % n) + n) % n;
  const a = h21(w(i), w(j)), b = h21(w(i + 1), w(j)), c = h21(w(i), w(j + 1)), d = h21(w(i + 1), w(j + 1)); return (a + (b - a) * f) * (1 - g) + (c + (d - c) * f) * g;
};
const zig = (x: number): number => Math.abs(fr(x) - 0.5) * 2;
const LEVELS = [0.1375, 0.275, 0.4125, 0.55];

/** Ink at a point for the four darknesses. All of them repeat every 32 units (wood: 16). */
const PATTERN: Record<Exclude<Kind, 'none'>, (x: number, y: number, out: number[]) => void> = {
  halftone(x, y, out) { const u = fr((7 * x + 4 * y) / 8) - 0.5, v = fr((7 * y - 4 * x) / 8) - 0.5, d = Math.hypot(u, v); LEVELS.forEach((a, i) => { const r = Math.sqrt(a) * 0.62; out[i] = 1 - ss(r - 0.12, r + 0.12, d); }); },
  crosshatch(x, y, out) { const n = noise(x * 0.375, y * 0.375, 12) * 0.5, p = zig((x + y) * 0.5 + n), q = zig((x - y) * 0.5 + n); LEVELS.forEach((a, i) => { out[i] = Math.max(1 - ss(0.25, 0.5, p / (a + 0.2)), a > 0.45 ? 1 - ss(0.25, 0.5, q / (a * 1.2 - 0.3)) : 0); }); },
  lines(x, y, out) { const l = zig((x * 7 + y * 19) / 32 + noise(x * 0.3125, y * 0.3125, 10) * 0.35); LEVELS.forEach((a, i) => { out[i] = 1 - ss(0.2, 0.5, l / (a + 0.15)); }); },
  stipple(x, y, out) { const X = x * 1.40625, Y = y * 1.40625, i0 = Math.floor(X), j0 = Math.floor(Y), d = Math.hypot(X - i0 - 0.5 - (h21(i0, j0) - 0.5) * 0.7, Y - j0 - 0.5 - (h21(i0 + 31, j0 + 5) - 0.5) * 0.7), k = 0.42 * (0.4 + 0.8 * h21(i0 + 7, j0 + 7)); LEVELS.forEach((a, i) => { out[i] = 1 - ss(a * k - 0.1, a * k + 0.1, d); }); },
  woodgrain(x, y, out) { let g = 0; for (let k = 0, f = 1, a = 0.5; k < 4; k++, f *= 2, a /= 2) g += a * noise(x * f, y * f, 16 * f); const c = 1 - ss(0.1, 0.4, zig(g * 9)); LEVELS.forEach((a, i) => { out[i] = c * a; }); },
};

const made = new Map<Kind, THREE.DataTexture>();
export function hatchMap(kind: Kind): THREE.DataTexture {
  let t = made.get(kind); if (t) return t;
  if (kind === 'none') { t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; made.set(kind, t); return t; }
  const wood = kind === 'woodgrain', S = wood ? 1024 : 512, unit = (wood ? 16 : 32) / S, d = new Uint8Array(S * S * 4), f = PATTERN[kind], o = [0, 0, 0, 0];
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { f((x + 0.5) * unit, (y + 0.5) * unit, o); for (let k = 0, last = 0; k < 4; k++) { d[i + k] = Math.round(Math.max(0, o[k] - last) * 255); last = Math.max(last, o[k]); } }
  t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  made.set(kind, t); return t;
}
