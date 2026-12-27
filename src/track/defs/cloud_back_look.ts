// The night of Silver Lining: a very large moon in the west, everything white has become silver, and whatever one runs on shines a little by itself.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BREATH, STORMY } from './cloud_back_plan.ts';
import { C, lane, mats, type Weather } from './cloud_look.ts';

const NIGHT: Weather = {
  day: ['.80,.88,1.0', '.56,.64,.97', '.29,.35,.72', '.17,.21,.50'], late: ['1.0,1.0,.97', '.76,.83,1.0', '.36,.43,.82', '.20,.25,.58'],
  storm: [['.60,.60,.92', '.42,.40,.78', '.24,.23,.56', '.14,.14,.38'], ['.70,.70,.98', '.48,.46,.84', '.27,.26,.60', '.16,.16,.42']],
};
/** The hem of a road has a light of its own: by night one has to see where it ends. */
const LINING = (hem: string, dash: string): string => `{ float a = abs(uv.x) + .055*abs(sin(uv.y*1.05)); emissive = vec3(${hem})*smoothstep(.845, .86, a) + vec3(${dash})*step(fract(uv.y/7.), .42)*smoothstep(.040, .030, abs(uv.x)); }`;
/** The rainbow without the sun: seven kinds of silver, and sparks that climb. */
const MOONBOW = `{ float x = (uv.x*.5 + .5)*7.; float i = clamp(floor(x), 0., 6.), f = fract(x); vec3 c = i < 1. ? vec3(.98,.72,.86) : i < 2. ? vec3(1.,.84,.80) : i < 3. ? vec3(1.,.97,.84) : i < 4. ? vec3(.80,.98,.90) : i < 5. ? vec3(.74,.92,1.) : i < 6. ? vec3(.76,.80,1.) : vec3(.90,.78,1.);
  albedo = c*(1. - .12*smoothstep(.08, .0, min(f, 1. - f))); float s = hash21(vec2(i, floor(uv.y/3. - time*6.))); emissive = c*.30 + vec3(1.)*step(.91, s)*smoothstep(.32, .05, length(vec2(f - .5, (fract(uv.y/3. - time*6.) - .5)*1.4)))*.9 + vec3(.6,.7,1.)*.35*smoothstep(.94, .97, abs(uv.x)); }`;
/** Warm breath, seen from outside: streaks that wind upwards, brighter while she breathes out. uv.x = once round, uv.y = units along. */
const GALE = `float q = uv.x*18. + uv.y*.055, r = hash11(mod(floor(q), 18.)*3.7 + 1.), v = fract(uv.y*(.016 + .008*r) - time*(.62 + .4*r) + r*7.), out_ = .5 - .5*cos(time*${(Math.PI * 2 / BREATH).toFixed(5)}); alpha *= smoothstep(.10 + .11*r, .02, abs(fract(q) - .5))*smoothstep(0., .16, v)*smoothstep(.52, .3, v)*(.45 + .55*out_)*smoothstep(0., 9., uv.y); if (alpha < .01) discard;`;

export function nightMats(k: TrackKit): void {
  mats(k, NIGHT); k.mat('lane', { color: '#c9d2ff', foot: 'snow', glsl: lane('.93,.96,1.', '.62,.70,1.', '1.,.86,.46') + LINING('.34,.42,.62', '.5,.34,.08') }); k.mat('stormlane', { color: '#a9a6e4', foot: 'snow', glsl: lane('.80,.80,1.', '.62,.54,.90', '1.,.86,.36') + LINING('.26,.26,.52', '.5,.36,.08') });
  k.mat('quilt', { color: C.white, scale: 1, foot: 'cloth', glsl: `{ vec2 q = abs(fract(uv*.33 + .5) - .5); albedo *= mix(.84, 1.04, smoothstep(.0, .16, min(q.x, q.y))); albedo = mix(albedo, albedo*vec3(.50,.62,.98), smoothstep(.70, .73, fract(uv.x*.42))); }` });
  k.mat('moonbow', { color: C.white, scale: 1, foot: 'glass', glsl: MOONBOW }); k.mat('silk', { color: C.white, scale: 1, foot: 'cloth', glsl: `{ float r = length(uv); albedo = mix(vec3(.96,.36,.36), vec3(1.), step(.5, fract(r*.2))); }` }); k.mat('pane', { color: '#ffd98a', shade: 'glow', emissive: 0.75 });
  k.mat('gale', { color: '#e6f0ff', shade: 'unlit', alpha: 0.6, double: true, ink: 0, scale: 1, glsl: GALE }); k.mat('bubble', { color: '#d6ecff', shade: 'glass', alpha: 0.3, spec: 1, ink: 0.4 });
}

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#0a1346', mid: '#33479f', bottom: '#7f8fd8', stars: { amount: 0.8, color: '#eaf2ff', twinkle: 0.7 }, clouds: { color: '#8fa2e6', shadow: '#2c3a86', amount: 0.16, speed: 0.5, style: 'puffy' }, disc: { dir: [-0.80, 0.36, -0.30], size: 0.12, color: '#fff9e0', glow: 0.6, kind: 'moon' } },
  fog: { color: '#4a5cb0', near: 240, far: 1400, max: 0.85 },
  sun: { dir: [-0.55, 0.72, 0.32], color: '#d4e2ff', intensity: 0.72, shadow: '#232c74', shadowStrength: 0.5 }, ambient: { sky: '#93a6f0', ground: '#6f62b8', intensity: 0.6 },
  shade: { hatch: 'none', softness: 0.05, wobble: 0.1, rim: 0.45, ao: 0.3 }, ink: { color: '#18205c', width: 1.4, fadeNear: 90, fadeFar: 420 },
  bloom: { strength: 0.55, threshold: 0.95 }, grade: { exposure: 1.0, saturation: 1.14, contrast: 1.06, temperature: -0.03, vignette: 0.18 }, wind: { dir: [-0.4, 0, 0.9], strength: 0.6 }, fade: 1.6, ambientFx: [{ kind: 'rain', amount: 0.35, look: 'storm' }],
  // the moon climbs, and on the last lap it has got rid of the last bit of haze: that is when the linings are silver
  wear: (c) => (c.finalT >= 0 && c.lap >= 3 ? 'late' : c.s > STORMY[0] && c.s < STORMY[1] ? 'storm' : c.lap === 2 ? ['', 'late', 0.3] : ''),
  looks: {
    storm: { sky: { top: '#141446', mid: '#3d3a86', bottom: '#5c559e', stars: { amount: 0.15 }, clouds: { color: '#6d68b4', shadow: '#29265f', amount: 0.42 }, disc: { size: 0.05, glow: 0.1 } }, fog: { color: '#3f3c86', near: 120, far: 720 }, sun: { color: '#bdbcf6', intensity: 0.62 }, ambient: { sky: '#8f8ee0', ground: '#6a57ac', intensity: 0.62 } },
    late: { sky: { top: '#0e1f66', mid: '#4f6fc8', bottom: '#b3c4f6', stars: { amount: 1 }, clouds: { color: '#cfdcff', shadow: '#4c62b8', amount: 0.2 }, disc: { size: 0.17, glow: 1 } }, fog: { color: '#7f97dc' }, sun: { color: '#eef4ff', intensity: 0.86, shadow: '#2f3f96' }, ambient: { sky: '#aebdf8', ground: '#8d80d0', intensity: 0.62 }, grade: { saturation: 1.18, exposure: 0.92 } },
  },
};
