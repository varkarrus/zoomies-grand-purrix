// Style profiles: the look of a whole track as plain data. DOM-free.
import type { DeepPartial, StyleSpec } from '../core/types.ts';

/** A bright, warm storybook morning. Tracks override what they need. */
export const DEFAULT_STYLE: StyleSpec = {
  sky: { top: '#4aa8e8', mid: '#c9ecf7', bottom: '#f6efe0' },
  fog: { color: '#cfe9f2', near: 120, far: 620, max: 0.85 },
  sun: { dir: [0.45, 0.8, 0.35], color: '#fff1d2', intensity: 0.85, shadow: '#5b5fb8', shadowStrength: 0.62 },
  ambient: { sky: '#dfeeff', ground: '#c9a98f', intensity: 0.5 },
  shade: {
    steps: 2, softness: 0.035, wobble: 0.16, hatch: 'halftone', hatchScale: 7, hatchStrength: 0.22,
    rim: 0.35, rimColor: '#ffffff', ao: 0.55, brush: 0.7,
  },
  ink: { color: '#2a1f3d', width: 1.7, strength: 0.92, wobble: 1.1, boil: 6, depth: 1, normal: 1, id: 1, fadeNear: 90, fadeFar: 420 },
  bloom: { strength: 0.35, threshold: 1.0, radius: 0.7 },
  grade: { exposure: 1, contrast: 1.04, saturation: 1.08, temperature: 0, vignette: 0.22, paper: 0.35, grain: 0.02, chroma: 0 },
  wind: { dir: [1, 0, 0.4], strength: 1 },
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function merge(a: unknown, b: unknown): unknown {
  if (b === undefined) return a;
  if (!isObj(a) || !isObj(b)) return b;
  const out: Record<string, unknown> = { ...a };
  for (const k of Object.keys(b)) out[k] = merge(a[k], b[k]);
  return out;
}

/** Fills in everything a partial style leaves out. */
export function makeStyle(...partials: DeepPartial<StyleSpec>[]): StyleSpec {
  let s: unknown = DEFAULT_STYLE;
  for (const p of partials) s = merge(s, p);
  return s as StyleSpec;
}
