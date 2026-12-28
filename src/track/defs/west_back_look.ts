// THE TAIL END, part 3: light. Three tellings, three hours: the tall one by moonlight, the next one when the sky turns pink, and the truth in the cold light of the morning, when all the gold has gone out of it.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { INK, STYLE as FRONT } from './west_look.ts';

export const STYLE: DeepPartial<StyleSpec> = {
  ...FRONT,
  // the truth: a sketch of the same country on plain paper
  sky: { top: '#8fb8cf', mid: '#e8ecdf', bottom: '#f0e2cc', clouds: { color: '#fbfaf2', shadow: '#b9c0c4', amount: 0.5, speed: 0.4, style: 'painted' }, disc: { dir: [0.5, 0.42, -0.7], size: 0.045, color: '#fffbe6', glow: 0.35 }, stars: { amount: 0, color: '#fff6dc', twinkle: 0.6 } },
  fog: { color: '#e6e3d6', near: 150, far: 1000, max: 0.8 },
  sun: { dir: [0.42, 0.76, -0.36], color: '#fff8e4', intensity: 1.0, shadow: '#6f6a86', shadowStrength: 0.5 },
  ambient: { sky: '#e8f0f4', ground: '#d8c4ac', intensity: 0.52 },
  ink: { color: INK, width: 2.4, strength: 1, wobble: 1.7, boil: 6, fadeNear: 90, fadeFar: 420 },
  grade: { exposure: 1.03, saturation: 0.62, contrast: 1.04, temperature: -0.02, vignette: 0.14, paper: 0.8, grain: 0.05 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#fff4dc' }, { kind: 'fireflies', amount: 0.9, color: '#ffe27a', look: 'night' }, { kind: 'confetti', amount: 0.25, look: 'night' }],
  looks: {
    night: {
      sky: { top: '#0f1748', mid: '#2f5f9c', bottom: '#d98a9a', clouds: { color: '#7f9ad8', shadow: '#2b3580', amount: 0.36 }, disc: { dir: [0.9, 0.24, -0.22], size: 0.17, color: '#fff3c4', glow: 0.9 }, stars: { amount: 1 } },
      fog: { color: '#5a78b4', near: 150, max: 0.7 }, sun: { dir: [0.5, 0.74, -0.3], color: '#c8d8ff', intensity: 0.76, shadow: '#1f2a74', shadowStrength: 0.58 }, ambient: { sky: '#9ab2f4', ground: '#8f78b4', intensity: 0.5 },
      ink: { width: 2.1, wobble: 1.3, boil: 5 }, bloom: { strength: 0.5, threshold: 0.95 }, grade: { temperature: -0.05, saturation: 1.18, contrast: 1.06, vignette: 0.24, paper: 0.4, exposure: 0.99 },
    },
    rose: {
      sky: { top: '#5a6cc4', mid: '#ffb9a4', bottom: '#ff8f8f', clouds: { color: '#ffd8c4', shadow: '#c0609a', amount: 0.56 }, disc: { dir: [0.92, 0.1, -0.3], size: 0.09, color: '#ffe6a0', glow: 1 }, stars: { amount: 0.25 } },
      fog: { color: '#f0a8a4', near: 150, max: 0.74 }, sun: { dir: [0.56, 0.6, -0.36], color: '#ffd0a4', intensity: 1.0, shadow: '#5f479e', shadowStrength: 0.6 }, ambient: { sky: '#d8c8f8', ground: '#ffa08c', intensity: 0.52 },
      ink: { width: 2.2, wobble: 1.4 }, bloom: { strength: 0.36, threshold: 1 }, grade: { temperature: 0.04, saturation: 1.02, vignette: 0.2, paper: 0.55 },
    },
  },
  wear: (c) => (c.lap <= 1 ? 'night' : c.lap === 2 ? 'rose' : ''),
  fade: 3.2,
};

export function paints(k: TrackKit): void {
  k.mat('road', { tex: 'dirt', color: '#f3dcb0', color2: '#d9a874', scale: 9, foot: 'dirt' }); // a little darker than on the front: moonlight makes paper of it
  for (const [name, color, color2] of [['spineRed', '#d8483a', '#8f2418'], ['spineTeal', '#2f9fa8', '#17626c'], ['spinePlum', '#7a4ab0', '#432470'], ['spineRust', '#e08a3a', '#9a4c22']]) k.mat(name, { tex: 'clawmarks', color, color2, scale: 7, surf: 'scratch', foot: 'cloth' });
  k.mat('pages', { color: '#fbeccb', foot: 'cloth', surf: 'scratch', glsl: `float l = fract(wpos.y/.42), px = fwidth(wpos.y)/.42; albedo *= 1. - .2*smoothstep(.12 + px, .12, l)*smoothstep(1.2, .4, px);` });
  k.mat('cheese', { color: '#ffc83e', foot: 'cloth', surf: 'slick', glsl: `vec2 g = vec2(atan(n.x, n.z)*3. + wpos.x*.2 + wpos.z*.2, wpos.y)*.62; vec2 c = fract(g) - .5; float r = .14 + .2*hash21(floor(g)), px = fwidth(g.y); albedo *= 1. - .3*smoothstep(r + px, r - px, length(c))*step(.45, hash21(floor(g) + 3.)); ` });
  k.mat('ink', { tex: 'water', shade: 'water', color: '#2a2260', color2: '#5a50ac', scale: 26, surf: 'water' });
  k.mat('cover', { color: '#ffffff', foot: 'cloth', glsl: `float d = noise(wpos.xz*1.6); albedo *= .94 + .08*d;` });
  // mud, a morning after: it has dried and split
  k.mat('mud', { tex: 'dirt', color: '#d9b48a', color2: '#b98a66', scale: 9, foot: 'dirt', glsl: `vec2 g = wpos.xz/2.6, b = floor(g), f = fract(g); float d1 = 9., d2 = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 o = vec2(float(i), float(j)), r = o + .5 + .4*(vec2(hash21(b + o), hash21(b + o + 17.)) - .5)*2. - f; float d = length(r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } float px = fwidth(g.x) + fwidth(g.y); albedo *= 1. - .34*smoothstep(.07 + px, .02, d2 - d1)*smoothstep(1., .25, px);` });
  k.mat('corduroy', { color: '#2f7fd8', surf: 'scratch', foot: 'cloth', glsl: `float r = abs(fract(wpos.z/.62) - .5)*2., px = fwidth(wpos.z)/.31; albedo *= 1. - .3*smoothstep(.55, .95, r)*smoothstep(1.4, .4, px);` });
}
