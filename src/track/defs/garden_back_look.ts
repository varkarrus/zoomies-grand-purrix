// WALKIES, the light: the sun has gone, the sky has not noticed yet. Everything warm comes from a lamp.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';

const GLOW: V3 = [-0.7, 0.4, 0.42];
export const DUSK = {
  sky: { top: '#232a6b', mid: '#8d6fb0', bottom: '#ff9d78', stars: { amount: 0.45, twinkle: 0.6 }, clouds: { color: '#e79ab0', shadow: '#5a4a92', amount: 0.42, speed: 0.3 }, disc: { dir: GLOW, size: 0.07, color: '#fff1cf', glow: 0.7, kind: 'moon' } },
  fog: { color: '#a87fae', near: 150, far: 850, max: 0.5 },
  sun: { dir: GLOW, color: '#c9b4ff', intensity: 0.86, shadow: '#2a2a78', shadowStrength: 0.72 },
  ambient: { sky: '#a9a3ea', ground: '#8a6f86', intensity: 0.52 },
  shade: { rim: 0.7, rimColor: '#ffb08a' },
  grade: { temperature: -0.02, saturation: 1.08, contrast: 1.05 },
  ambientFx: [{ kind: 'fireflies', amount: 1, color: '#f4ff9a' }],
  wind: { dir: [1, 0, -0.3], strength: 0.4 },
} satisfies DeepPartial<StyleSpec>;

/** What only the Backside needs, and what the sun did on the front and cannot do any more. Call after `paints`. */
export function dusk(k: TrackKit): void {
  k.mat('sisal', { tex: 'sisal', color: '#d9b27c', color2: '#a9743f', scale: 5, surf: 'scratch', foot: 'cloth' }); k.mat('carpet', { color: '#5f8fc8', foot: 'carpet' }); k.mat('mud', { color: '#7a5238', tex: 'dirt', color2: '#5f3d2a', color3: '#8f6546', scale: 14, surf: 'rough', foot: 'dirt' }); k.mat('foam', { color: '#ffffff' }); k.mat('pebble', { color: '#a79fb4', foot: 'stone' });
  k.matLike('beam', 'beam', { color: '#c9b8ff', alpha: 0.2 }); k.matLike('shaft', 'shaft', { color: '#b7a8ff', alpha: 0.14 }); k.matLike('dapple', 'dapple', { color: '#b9b4ff', alpha: 0.34 });
  k.matLike('lake', 'pond', { color: '#3f6fb8', color2: '#ffc9a0', scale: 14, surf: 'rough', foot: 'water' }); k.mat('mattress', { tex: 'stripes', color: '#ff8f8a', color2: '#fff3df', scale: 5, foot: 'cloth' }); k.mat('tongue', { color: '#ff8fa6', foot: 'cloth' }); k.mat('blanket', { tex: 'plaid', color: '#c8505a', color2: '#f2c06a', color3: '#5a6fb0', scale: 5, foot: 'cloth' }); k.mat('flame', { color: '#ffc45a', shade: 'glow', emissive: 1.4, ink: 0 });
}
