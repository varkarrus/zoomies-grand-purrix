// ONCE UPON A TAIL, part 4: light and paint. A picture book: every chapter has its own hour of the day, and one lap is one day, because that is how fast he tells it.
import type { DeepPartial, Hex, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';

export const SAND: Hex = '#f6cf8c', RUST: Hex = '#c4552f', TEAL: Hex = '#2f9fa8', CREAM: Hex = '#fff1d2', INK: Hex = '#3a1c2c', GOLD: Hex = '#ffc23a', RED: Hex = '#e0402c', WOOD: Hex = '#b9794a', DARK: Hex = '#6a3f34', BLUE: Hex = '#4a7fc0', PURPLE: Hex = '#6a3fa8', GREEN: Hex = '#6f9f4a';

/** One lap is one day: [from this place of the lap on, light]. '' = noon, the style itself. */
export const HOURS: [number, string][] = [[0, 'dawn'], [78, ''], [500, 'gold'], [868, 'dusk'], [1010, 'night'], [1262, 'dawn']];

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#1f86d6', mid: '#fbe6b0', bottom: '#ffc98a', clouds: { color: '#fffaf0', shadow: '#e8a890', amount: 0.42, speed: 0.6, style: 'painted' }, disc: { dir: [-0.35, 0.8, -0.5], size: 0.05, color: '#fff6d0', glow: 0.5 }, stars: { amount: 0, color: '#fff6dc', twinkle: 0.6 } },
  fog: { color: '#ffdfae', near: 190, far: 1150, max: 0.78 },
  sun: { dir: [-0.34, 0.86, 0.38], color: '#fff2cc', intensity: 1.05, shadow: '#7a4f9e', shadowStrength: 0.62 },
  ambient: { sky: '#dcebff', ground: '#ffbe92', intensity: 0.48 },
  shade: { steps: 2, softness: 0.03, wobble: 0.3, hatch: 'lines', hatchScale: 6, hatchStrength: 0.2, rim: 0.4, rimColor: '#fff0c0', ao: 0.4, brush: 0.4 },
  ink: { color: INK, width: 2.1, strength: 1, wobble: 1.3, boil: 5, fadeNear: 90, fadeFar: 420 },
  bloom: { strength: 0.28, threshold: 1.05, radius: 0.7 },
  grade: { exposure: 1.02, saturation: 1.14, contrast: 1.05, temperature: 0.04, vignette: 0.18, paper: 0.45, grain: 0.04 },
  ambientFx: [{ kind: 'dust', amount: 0.7, color: '#ffe0a8' }, { kind: 'fireflies', amount: 0.8, color: '#ffe27a', look: 'night' }],
  wind: { dir: [-0.9, 0, 0.3], strength: 1 },
  looks: {
    dawn: { sky: { top: '#6fa8e8', mid: '#ffd2a0', bottom: '#ff9f8a', clouds: { color: '#fff0dc', shadow: '#f08a8a', amount: 0.5 }, disc: { dir: [-0.93, 0.2, -0.3], size: 0.075, color: '#fff0b8', glow: 0.9 } }, fog: { color: '#ffc49a', near: 150 }, sun: { dir: [-0.62, 0.5, 0.6], color: '#ffdca0', intensity: 1.0, shadow: '#8a5ab0' }, ambient: { sky: '#e0dcff', ground: '#ffac8c', intensity: 0.5 }, grade: { temperature: 0.08 } },
    gold: { sky: { top: '#2f9fd0', mid: '#ffd880', bottom: '#ffb45a', clouds: { color: '#fff0c0', shadow: '#e8905a', amount: 0.36 }, disc: { dir: [0.45, 0.42, 0.78], size: 0.06, color: '#fff0a8', glow: 0.8 } }, fog: { color: '#ffd08a', near: 170 }, sun: { dir: [0.5, 0.62, 0.6], color: '#ffe0a0', intensity: 1.08, shadow: '#74479a' }, ambient: { sky: '#e6e4ff', ground: '#ffb074', intensity: 0.46 }, grade: { temperature: 0.1, saturation: 1.18 } },
    dusk: { sky: { top: '#4a3f9e', mid: '#ff9a5e', bottom: '#e8506a', clouds: { color: '#ffc08a', shadow: '#a03f86', amount: 0.55 }, disc: { dir: [0.9, 0.16, -0.4], size: 0.11, color: '#ffdf8a', glow: 1 } }, fog: { color: '#f58a6a', near: 140, max: 0.75 }, sun: { dir: [0.5, 0.52, 0.42], color: '#ffb070', intensity: 1.0, shadow: '#5a3a9e', shadowStrength: 0.66 }, ambient: { sky: '#d0b4f0', ground: '#ff9078', intensity: 0.46 }, grade: { temperature: 0.08, saturation: 1.18, vignette: 0.24 } },
    night: { sky: { top: '#141c52', mid: '#3d58a6', bottom: '#8a6fb8', clouds: { color: '#6f8ad0', shadow: '#2a2f78', amount: 0.3 }, disc: { dir: [-0.42, 0.5, 0.78], size: 0.09, color: '#fdf6dc', glow: 0.8 }, stars: { amount: 1 } }, fog: { color: '#4f66b0', near: 140, max: 0.72 }, sun: { dir: [-0.42, 0.72, 0.5], color: '#c4d8ff', intensity: 0.86, shadow: '#232a78', shadowStrength: 0.6 }, ambient: { sky: '#94a8f0', ground: '#7a6ab0', intensity: 0.56 }, bloom: { strength: 0.5, threshold: 0.95 }, grade: { temperature: -0.08, saturation: 1.1, vignette: 0.26 } },
  },
  wear: (c) => { let w = ''; for (const [s, look] of HOURS) if (c.s >= s) w = look; return w; },
  fade: 2.2,
};

export function paints(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff' }); k.mat('page', { color: '#fff3d8', glsl: `float row = floor(wpos.x/2.3), l = fract(wpos.x/2.3), a = abs(wpos.z - 195.), w = floor(wpos.z/1.9 + hash21(vec2(row, 7.))*9.), px = fwidth(wpos.x)/2.3;
    float in1 = smoothstep(12.5, 12.7, a)*smoothstep(35.2, 35., a)*step(87., wpos.x)*step(wpos.x, 155.)*(1. - step(106., wpos.x)*step(wpos.x, 127.));
    albedo = mix(albedo, vec3(.52,.34,.30), in1*smoothstep(.34 - px, .34 + px, l)*smoothstep(.66 + px, .66 - px, l)*step(.13, hash21(vec2(w, row)))*smoothstep(.02, .1, fract(wpos.z/1.9 + hash21(vec2(row, 7.))*9.))*.62*smoothstep(1.2, .3, px*2.)); albedo *= 1. - .16*smoothstep(15., 8.5, a);` });
  k.mat('leather', { tex: 'clawmarks', color: '#dd4a30', color2: '#8f2418', scale: 7, surf: 'scratch', foot: 'wood' }); k.mat('glow', { color: '#ffffff', shade: 'glow', emissive: 0.7 });
  k.mat('road', { tex: 'dirt', color: '#ffecc4', color2: '#eabd84', scale: 9, foot: 'dirt' });
  k.mat('earth', { tex: 'dirt', color: '#c9814e', color2: '#a9623c', scale: 9, foot: 'dirt' });
  k.mat('sand', { tex: 'sand', color: '#e79c58', color2: '#cf7f42', scale: 16, surf: { type: 'rough', foot: 'sand' } });
  k.mat('cap', { tex: 'sand', color: '#e39a5a', color2: '#cf7f48', scale: 16, surf: { type: 'rough', foot: 'sand' } });
  k.mat('rock', { color: '#d8693c', foot: 'stone', glsl: `float w = noise(wpos.xz*.05)*3. + noise(wpos.xz*.21)*.8, y = wpos.y + w, b = fract(y/6.3), c = hash21(vec2(floor(y/6.3), 3.)), px = fwidth(y)/6.3;
    albedo = mix(vec3(.80,.29,.12), vec3(.92,.45,.20), c); albedo = mix(albedo, vec3(.98,.66,.36), smoothstep(.72 - px, .72, b)*smoothstep(.86 + px, .86, b)*step(.35, c)); albedo = mix(albedo, vec3(.60,.18,.13), smoothstep(px*1.5 + .02, 0., abs(b - .5) - .012)*.7);
    float cr = noise(vec2((wpos.x + wpos.z)*.55, wpos.y*.09)); albedo *= 1. - .22*smoothstep(.62, .7, cr)*(1. - abs(n.y));` });
  k.mat('bed', { tex: 'gravel', color: '#d8a878', color2: '#b27c58', scale: 9, foot: 'dirt' });
  k.mat('planks', { tex: 'planks', color: '#d9a066', color2: '#8a5236', scale: 9 });
  k.mat('beam', { tex: 'planks', color: '#8f5a3c', color2: '#5a3328', scale: 7 });
  k.mat('boards', { tex: 'planks', color: '#8a5f9e', color2: '#4a2f5e', scale: 9, surf: 'slick', foot: 'wood' });
  k.mat('tiles', { tex: 'rooftiles', color: '#f08a54', color2: '#b8492e', color3: '#ffb27a', scale: 5 });
  k.mat('hay', { tex: 'thatch', color: '#f2c14e', color2: '#c98a2e', scale: 5, surf: 'scratch' });
  k.mat('leaf', { color: '#ffffff', double: true, sway: 0.03, ink: 0.85, foot: 'leaves' });
  k.mat('fall', { tex: 'water', shade: 'water', color: '#58c4d4', color2: '#f2fffb', scale: 9, scroll: [0, 0.9] }); k.mat('water', { tex: 'water', shade: 'water', color: '#3fb0c4', color2: '#d8fff4', scale: 14, surf: 'water' });
}
