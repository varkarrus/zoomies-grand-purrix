// MIDNIGHT SNACK, part 2: the light. The moon stands behind the chimney, the garden is blue, and indoors there is only what candles can do about it. On the last lap everybody is up, and somebody has found the lamps.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { paints } from './second_look.ts';

const MOON: V3 = [0.66, 0.44, -0.61];
/** Where along the lap one is below stairs, and where indoors. */
export const BELOW = [122, 474] as const, INDOORS = [948, 1478] as const;

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#141d5c', mid: '#5470b8', bottom: '#8f9fd6', stars: { amount: 0.85, twinkle: 0.7 }, clouds: { color: '#8396d0', shadow: '#33407f', amount: 0.24, speed: 0.25 }, disc: { dir: MOON, size: 0.13, color: '#fff6d2', glow: 0.9, kind: 'moon' } },
  fog: { color: '#5a6fb8', near: 130, far: 900, max: 0.62 },
  sun: { dir: [0.5, 0.74, -0.45], color: '#a6bbff', intensity: 0.7, shadow: '#222c78', shadowStrength: 0.5 },
  ambient: { sky: '#7d90ea', ground: '#4c5ba0', intensity: 0.58 },
  shade: { rim: 0.6, rimColor: '#dce6ff' }, grade: { temperature: -0.09, saturation: 1.0, contrast: 1.08 }, bloom: { strength: 0.7 },
  ambientFx: [{ kind: 'fireflies', amount: 0.5, color: '#ffe48a', look: '' }, { kind: 'dust', amount: 0.4, color: '#ffcf8a', look: 'candle' }, { kind: 'dust', amount: 0.5, color: '#ffd76a', look: 'cellar' }, { kind: 'dust', amount: 0.6, color: '#ffe2a0', look: 'up' }], wind: { dir: [-1, 0, 0.3], strength: 0.25 },
  looks: {
    candle: { fog: { color: '#2f2a5e', near: 60, far: 420, max: 0.5 }, sun: { color: '#b8c2ff', intensity: 0.2, shadow: '#241c5a', shadowStrength: 0.5 }, ambient: { sky: '#9a90e0', ground: '#6a4f8c', intensity: 0.5 }, shade: { rim: 0.4, rimColor: '#ffc878' }, grade: { temperature: 0.02, saturation: 1.1, contrast: 1.1, vignette: 0.34 }, bloom: { strength: 0.8 } },
    cellar: { fog: { color: '#1c2358', near: 40, far: 280, max: 0.8 }, sun: { intensity: 0.12, shadow: '#1a2050', shadowStrength: 0.7 }, ambient: { sky: '#7f98d0', ground: '#4a6088', intensity: 0.52 }, shade: { rim: 0.7, rimColor: '#ffd66a' }, grade: { temperature: -0.03, saturation: 1.12, contrast: 1.1, vignette: 0.34 }, bloom: { strength: 0.75 } },
    // the last lap: every lamp in the house, and a warm glow over the whole hill
    up: { fog: { color: '#a8604a', near: 90, far: 520, max: 0.32 }, sun: { color: '#fff0c4', intensity: 0.42, shadow: '#5a3f88', shadowStrength: 0.4 }, ambient: { sky: '#fff0dc', ground: '#b88a80', intensity: 0.68 }, shade: { rim: 0.35, rimColor: '#ffd890' }, grade: { temperature: 0.02, saturation: 1.12, contrast: 1.08, vignette: 0.22 }, bloom: { strength: 0.45 } },
    woken: { sky: { top: '#1c1f66', mid: '#a878b8', bottom: '#ffb878', clouds: { color: '#e8a8a8', shadow: '#5a4490' } }, fog: { color: '#8f72b4' }, ambient: { sky: '#b4a8ec', ground: '#8a6a96', intensity: 0.66 } },
  },
  wear: (c) => (c.s > INDOORS[0] && c.s < INDOORS[1] ? (c.finalT >= 0 ? 'up' : 'candle') : c.s > BELOW[0] && c.s < BELOW[1] ? 'cellar' : c.finalT >= 0 ? 'woken' : ''), fade: 0.7,
};

export function backPaints(k: TrackKit): void {
  paints(k, true);
  // crates: planks that have been nailed on in a hurry. And the edge of a terrace, which has to be seen by moonlight
  k.mat('crate', { tex: 'planks', color: '#e0a868', color2: '#a06a3c', scale: 8, foot: 'wood', glsl: 'emissive += albedo*vec3(.10, .07, .03);' }); // the gangway round the chimney: boards laid across, lighter down the middle, paws in whitewash to follow
  k.mat('deck', { tex: 'planks', color: '#f0bd80', color2: '#a8713f', scale: 9, foot: 'wood', glsl: 'float x = uv.x*9., s = uv.y*9., b = floor(s/1.7), e = abs(fract(s/1.7) - .5)*1.7; albedo = mix(vec3(.80, .50, .25), vec3(.93, .64, .36), fract(sin(b*41.3)*917.))*(.94 + .1*noise(vec2(x*.5, s*3.))); albedo *= mix(1., .45, smoothstep(.79, .84, e)); vec2 q = vec2(x - (mod(floor(s/13.), 2.) - .5)*1.8, mod(s, 13.) - 6.5); float d = length(q*vec2(1., .82)) - 1.25; for(int j = -1; j < 2; j++) d = min(d, length(q - vec2(float(j)*1.1, 2. - .5*abs(float(j)))) - .5); albedo = mix(albedo, vec3(1., .93, .76), .8*smoothstep(.07, -.07, d)); emissive += albedo*vec3(.13, .10, .06);' });
  k.mat('pale', { tex: 'stoneblocks', color: '#fff6dc', color2: '#c8b894', scale: 7, foot: 'stone', glsl: 'emissive += albedo*vec3(.16, .17, .2);' });
}
