// Good Mourning, part 2: the light. Before dawn when the race begins, broad daylight when it ends, and every window that was blue at night has the morning in it.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { OILS, STYLE, paints, vec } from './manors_look.ts';

/** The sun comes up in the east, behind the loft and the bell tower: in the faces of those who run up the great vine. */
export const SUN: V3 = [0.93, 0.13, -0.24], LIGHT: V3 = [0.66, 0.52, -0.42];
const { looks: _night, ...NIGHT } = STYLE;
export const DAWN: DeepPartial<StyleSpec> = {
  ...NIGHT,
  sky: { top: '#39408f', mid: '#e07a94', bottom: '#ffc48a', stars: { amount: 0.25, color: '#fff0e0', twinkle: 0.4 }, disc: { dir: SUN, size: 0.13, color: '#ffdc8a', glow: 0.9, kind: 'sun' }, clouds: { color: '#ffb0a0', shadow: '#8a5a9a', amount: 0.46, speed: 0.6, style: 'streaks' } },
  fog: { color: '#b8799a', near: 130, far: 760, max: 0.66 },
  sun: { dir: LIGHT, color: '#ffc49a', intensity: 0.86, shadow: '#4a2f78', shadowStrength: 0.7 },
  ambient: { sky: '#b09ae0', ground: '#c8788a', intensity: 0.66 },
  shade: { ...NIGHT.shade, rimColor: '#ffd9b0' },
  bloom: { strength: 0.55, threshold: 0.93, radius: 0.75 },
  grade: { exposure: 1.06, contrast: 1.05, saturation: 1.12, temperature: 0.06, vignette: 0.2, paper: 0.25, grain: 0.02, chroma: 0.03 },
  ambientFx: [{ kind: 'dust', amount: 0.8, color: '#ffe6b0' }, { kind: 'pollen', amount: 0.4, color: '#fff0b8' }],
  // the first look is the one that turns every eye in the house red on the front; here nobody wears it
  looks: { his: {}, up: { sky: { top: '#58a4ec', mid: '#ffdcae', bottom: '#fff2c8', stars: { amount: 0 }, disc: { dir: [0.9, 0.3, -0.24], color: '#fff3b8', glow: 0.8 }, clouds: { color: '#ffffff', shadow: '#d8a8c0' } }, fog: { color: '#e8c0b8' }, sun: { color: '#fff0c8', intensity: 0.98, shadow: '#6a4f9a' }, ambient: { sky: '#c8c4f4', ground: '#e0a898', intensity: 0.66 } } },
  wear: (c) => ['', 'up', F.ease(0.08, 0.85, c.race)],
};

export const GOLDEN = { color: '#ffcf4a', color2: '#fffbe0' };
export function paint(k: TrackKit): void {
  paints(k);
  k.matLike('lamp', 'lamp', { glsl: `float dusk = smoothstep(.16, .05, distance(albedo, ${vec('#5f70e0')})) + smoothstep(.10, .03, distance(albedo, ${vec('#3f3a86')})); vec3 day = mix(${vec('#ff9f7a')}, ${vec('#ffe9a8')}, clamp(uWear.y + .25*sin(wpos.y*.4), 0., 1.)); emissive = mix(emissive, day*1.15, min(dusk, 1.)); albedo = mix(albedo, day, min(dusk, 1.));` });
  // behind the landscape lies the hall again
  k.mat('views', { color: '#ffffff', shade: 'glow', emissive: 0.9, ink: 0, glsl: OILS.replace('wpos.z < 330.)', 'wpos.z < 285.)').replace('wpos.z > 330.)', 'wpos.z > 285.)') });
  k.mat('ray', { color: '#ffe2a0', shade: 'holo', alpha: 0.3, double: true, ink: 0, glsl: 'alpha *= mix(1., .28, clamp(uv.y, 0., 1.))*(.8 + .2*sin(uv.x*19. + time*.7)); albedo = mix(albedo, vec3(1.), .25);' });
  k.mat('jelly', { color: '#ff4a6e', shade: 'glow', emissive: 0.42, spec: 0.8, foot: 'cloth' });
  // young wood on top, a knot where a leaf once sat, and the scars of the old leaves point the way up
  k.mat('stem', { color: '#ffffff', tex: 'bark', color2: '#5f9a4a', scale: 5, foot: 'wood', glsl: `float top = smoothstep(.55, .8, n.y); float leaf = noise(wpos.xz*.35), along = uv.y*5., over = min(uv.x*5., 37.7 - uv.x*5.), scar = smoothstep(.95, .6, abs(fract((along + over*.75)/8.) - .5)*8.)*smoothstep(3.7, 3.2, over), knot = smoothstep(.34, .16, abs(fract(along/8. + .25) - .5)*8.); albedo = mix(${vec('#4f9a55')}, ${vec('#d8f0a0')}, top)*(.82 + .36*leaf); albedo = mix(albedo*(1. - .4*knot*(1. - scar)), vec3(1., .97, .74), scar*.85); emissive += albedo*mix(.12, .36, top);` });
}
