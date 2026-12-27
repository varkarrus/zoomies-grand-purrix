// MIST OPPORTUNITY, part 2: the light. The sun goes down behind the mill on the first lap, the fog comes in on the second, and on the last one there is a moon, a valley full of small lights, and as far as one can see the next cow.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { YAW } from './barley_back_plan.ts';

const WEST: V3 = [-0.8, 0.4, -0.28];

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#33408f', mid: '#d98a9a', bottom: '#ffc98c', stars: { amount: 0.12, twinkle: 0.6 }, clouds: { color: '#ffb59a', shadow: '#8a5f9e', amount: 0.36, speed: 0.3 }, disc: { dir: [-0.97, 0.12, -0.14], size: 0.075, color: '#fff0b8', glow: 1, kind: 'sun' } },
  fog: { color: '#c794a6', near: 150, far: 900, max: 0.5 },
  sun: { dir: WEST, color: '#ffc9a0', intensity: 1, shadow: '#3f429c', shadowStrength: 0.6 },
  ambient: { sky: '#aab0f0', ground: '#8a8290', intensity: 0.6 },
  shade: { rim: 0.65, rimColor: '#ffbf8a' }, grade: { temperature: -0.015, saturation: 1.06, contrast: 1.04 }, ambientFx: [{ kind: 'fireflies', amount: 0.8, color: '#f4ff9a' }], wind: { dir: [1, 0, 0.2], strength: 0.35 },
  mist: { floor: 0, low: -5, top: 9, density: 0.014, box: [-75, -75, 285, 260], lit: '#ffd9c0', shade: '#8f7fc4', glow: '#ff9a5a' },
  looks: {
    dusk: {
      sky: { top: '#232a70', mid: '#8f70b4', bottom: '#e8968e', stars: { amount: 0.45 }, clouds: { color: '#b98ab8', shadow: '#54488e' }, disc: { dir: [-0.98, -0.2, -0.14] } }, fog: { color: '#8f7db4', near: 90, far: 620, max: 0.66 },
      sun: { color: '#d0b0ff', intensity: 0.86, shadow: '#2f2f80', shadowStrength: 0.66 }, ambient: { sky: '#aaa2e4', ground: '#80708a', intensity: 0.56 }, mist: { top: 14, density: 0.024, lit: '#d9c4ec', shade: '#7268b4' }, grade: { temperature: -0.01 },
    },
    moon: {
      sky: { top: '#141b4e', mid: '#4c64a8', bottom: '#93a9d8', stars: { amount: 0.9 }, clouds: { color: '#7f93c8', shadow: '#36427e', amount: 0.26 }, disc: { dir: [-0.62, 0.42, 0.5], size: 0.09, color: '#f4f6ff', glow: 0.8 } }, fog: { color: '#7d90c8', near: 45, far: 380, max: 0.78 },
      sun: { dir: [-0.6, 0.62, 0.4], color: '#b9ccff', intensity: 0.86, shadow: '#232c74', shadowStrength: 0.66 }, ambient: { sky: '#94a6e4', ground: '#66709a', intensity: 0.56 }, mist: { top: 18, density: 0.031, lit: '#c3d2f6', shade: '#6474b8', glow: '#c8d8ff' }, grade: { temperature: -0.04, saturation: 1.1 }, shade: { rimColor: '#c4d8ff' },
    },
  },
  wear: (c) => (c.finalT >= 0 ? 'moon' : c.lead > 1 ? 'dusk' : ''), fade: 5,
};

/** What only the Backside needs. Call after `paints`. */
export function dusk(k: TrackKit): void {
  const a = YAW * Math.PI / 180, dir = (x: number, z: number): string => `dot(wpos.xz, vec2(${x.toFixed(4)}, ${z.toFixed(4)}))`, along = dir(Math.sin(a), Math.cos(a)), across = dir(-Math.cos(a), Math.sin(a));
  // bales, stacked like bricks, each with its two red strings
  k.mat('stack', { tex: 'thatch', color: '#ecc65e', color2: '#cf9f3e', scale: 6, foot: 'leaves', surf: 'scratch', glsl: `float al = ${along}, ac = ${across}; bool top = n.y > .6; vec2 q = top ? vec2(ac, al)/vec2(4.6, 3.2) : vec2(abs(n.x*${Math.sin(a).toFixed(3)} + n.z*${Math.cos(a).toFixed(3)}) > .5 ? ac : al, wpos.y)/vec2(4.6, 2.4); q.x += .5*mod(floor(q.y), 2.); vec2 c = floor(q), f = fract(q); float h = hash21(c); albedo *= .84 + .3*h; albedo = mix(albedo, albedo*vec3(1.06, .9, .74), step(.72, fract(h*7.3))); albedo = mix(albedo, vec3(.80, .30, .22), .85*smoothstep(.035, .02, min(abs(f.x - .26), abs(f.x - .74)))); vec2 e = min(f, 1. - f)*vec2(4.6, 2.6); albedo *= 1. - .5*smoothstep(.22, .05, min(e.x, e.y));` });
  k.mat('mattress', { tex: 'dots', color: '#ff7d9c', color2: '#fff2c9', scale: 2.6, foot: 'cloth', glsl: 'float a = abs(fract(uv.x*2.6) - .5); albedo *= 1.05;' });
  k.mat('mud', { tex: 'dirt', color: '#c2a184', color2: '#9a7a62', scale: 9, foot: 'dirt', glsl: 'vec2 q = wpos.xz*.42, c = floor(q); float d = 9., d2 = 9.; for(int i = -1; i < 2; i++) for(int j = -1; j < 2; j++) { vec2 g = vec2(float(i), float(j)), o = c + g; float e = distance(q, o + .2 + .6*vec2(hash21(o), hash21(o + 7.))); if(e < d) { d2 = d; d = e; } else d2 = min(d2, e); } float x = abs(uv.x*9.), edge = smoothstep(3., 7.6, x); albedo = mix(albedo, albedo*vec3(.60, .54, .54), .8*smoothstep(.09, .03, d2 - d)); albedo = mix(albedo, vec3(.52, .56, .36)*(.8 + .4*noise(q*4.)), .5*edge);' });
  k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 1.1, ink: 0.4 });
  // a lamp where a cow has her bell, and a small one on a stick for the edge of the road
  k.prop('cow lamp', () => { k.ball(0.62, { mat: 'lamp', tint: '#ffc25a', at: [0, 2.5, 3.6], scale: [1, 1.15, 1], seg: 9, solid: false }); k.cone(0.7, 0.55, { mat: 'flat', tint: '#5a3a2c', at: [0, 3, 3.6], sides: 9, solid: false }); k.cyl(0.55, 0.22, { mat: 'flat', tint: '#5a3a2c', at: [0, 1.72, 3.6], sides: 9, solid: false }); });
  for (const [name, tint] of [['glim', '#ffd27a'], ['glim2', '#ff8f6a']] as const) k.prop(name, () => { k.cyl(0.13, 1.7, { mat: 'flat', tint: '#8a6248', sides: 5, solid: false }); k.ball(0.32, { mat: 'lamp', tint, at: [0, 1.9, 0], seg: 6, solid: false }); }, { shadow: false });
}
