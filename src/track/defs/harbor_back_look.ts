// LOW TIDE: the light. Half past eight in the evening: the sun has gone down behind the lighthouse and left the door open, the first stars, a moon over the town that has something to do with all this.
// With every lap it is a little later; on the last one it is night, and the lamps, the moon and the water that comes back do the rest.
import type { DeepPartial, StyleSpec, V3, WearContext } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { PUDDLE, STYLE as DAWN, WATER, lin } from './harbor_look.ts';
import { TURN } from './harbor_back_plan.ts';

/** The last of the sun: low, straight ahead from the start line. The moon hangs opposite. */
const SUN: V3 = [-0.74, 0.4, 0.46], GLOW: V3 = [-0.968, 0.02, 0.25], MOON: V3 = [0.8, 0.36, 0.48];
const unit = (v: V3): string => { const l = Math.hypot(...v); return `vec3(${v.map((x) => (x / l).toFixed(4)).join(', ')})`; };
const HAZE = '#8f6f98', NIGHT = '#33406f';

/** Stars that somebody has joined up: a shoe. A left one. */
const SHOE: [number, number][] = [[-0.3, 0.2], [-0.16, 0.21], [-0.1, 0.06], [0.1, 0], [0.27, -0.03], [0.31, -0.13], [0.06, -0.16], [-0.09, -0.12], [-0.13, -0.17], [-0.29, -0.16], [-0.31, 0.03]];
const line = SHOE.map(([x, y], i) => { const [a, b] = SHOE[(i + 1) % SHOE.length]; return `d = min(d, seg(p, vec2(${x.toFixed(2)}, ${y.toFixed(2)}), vec2(${a.toFixed(2)}, ${b.toFixed(2)})));`; }).join(' ').replace(/seg\(p, (vec2\([^)]*\)), (vec2\([^)]*\))\)/g, 'length(p - $1 - ($2 - $1)*clamp(dot(p - $1, $2 - $1)/dot($2 - $1, $2 - $1), 0., 1.))');
const dots = SHOE.map(([x, y], i) => `d = min(d, length(p - vec2(${x.toFixed(2)}, ${y.toFixed(2)})) - ${(0.011 + (i % 3) * 0.003).toFixed(3)});`).join(' ');

const SKY = `
  float n1 = uWear.x, y = dir.y, an = atan(dir.z, dir.x), br = (fbm(vec2(dir.x*3. + dir.z*2., y*13. + dir.z*3.)) - .5)*.06; vec3 S = ${unit(GLOW)}, c;
  float near = smoothstep(-.55, .98, dot(normalize(dir.xz + 1e-4), normalize(S.xz))), hot = near*near*(1. - .75*n1);
  // ember, rose, violet, and the deep blue that comes up from behind
  c = mix(mix(${lin('#8a78a8')}, ${lin('#ffb056')}, hot), mix(${lin('#7f6fae')}, ${lin('#f9744f')}, hot), smoothstep(-.01, .13, y + br)); c = mix(c, mix(${lin('#5b5c9c')}, ${lin('#c4588a')}, near), smoothstep(.09, .28, y + br));
  c = mix(c, mix(${lin('#39498a')}, ${lin('#67499a')}, near), smoothstep(.24, .5, y + br)); c = mix(c, ${lin('#223a78')}, smoothstep(.42, .86, y + br)); c = mix(c, mix(${lin('#33406f')}, ${lin('#14224e')}, smoothstep(0., .6, y)) + ${lin('#5a3468')}*.5*hot, n1*.86);
  // stars, more of them later
  { float px = length(fwidth(dir)); vec2 g = vec2(an*26., y*34.), id = floor(g), f = fract(g) - .5; float h = hash21(id), sz = (.05 + .07*hash21(id + 9.)); vec2 o = vec2(hash21(id + 3.), hash21(id + 5.))*.6 - .3; f = (f - o)*vec2(sqrt(max(1. - y*y, .02)), 1.); float up = smoothstep(.16, .5, y + .25*n1)*(1. - .8*hot); c += ${lin('#fff0cf')}*smoothstep(sz, sz*.4, abs(f.x) + abs(f.y))*step(.80 - .22*n1, h)*up*(.55 + .45*sin(time*(1. + h) + h*40.)); }
  // the Great Left Shoe
  { vec2 p = vec2(an - .02, asin(clamp(y, -1., 1.)) - .62)/.62; p.x *= .84; if(abs(p.x) < .5 && abs(p.y) < .4){ float d = 1e3; ${line} c = mix(c, ${lin('#cfd4ff')}, smoothstep(.0052, .002, d)*.34); d = 1e3; ${dots} c = mix(c, ${lin('#fff3d2')}, smoothstep(.004, -.002, d)); } }
  // the moon. It knows nothing about any water
  { vec3 M = ${unit(MOON)}; vec3 tx = normalize(cross(vec3(0., 1., 0.), M)), ty = cross(M, tx); vec2 q = vec2(dot(dir, tx), dot(dir, ty))/.088; if(dot(dir, M) > .8){ float l = length(q); c += ${lin('#9fb0e8')}*.16*exp(-max(l - 1., 0.)*1.1); float d = min(length((q - vec2(0., -.22))*vec2(1., 1.2)) - .3, min(length(vec2(abs(q.x) - .17, q.y - .38)) - .14, length(vec2(abs(q.x) - .47, q.y - .12)) - .13)); c = mix(c, mix(${lin('#fff3d8')}, ${lin('#e2cfc4')}, smoothstep(.04, -.04, d + .1*(noise(q*6.) - .5))*.7), smoothstep(1., .97, l)); } }
  // where the sun went, and the streaks of cloud it still reaches
  float a = acos(clamp(dot(dir, S), -1., 1.)); c = mix(c, ${lin('#ffd08a')}, (.62*exp(-a*3.4) + .12*smoothstep(.30, .296, a + br) + .14*smoothstep(.19, .187, a + br))*(1. - .8*n1)); 
  for(int i = 0; i < 6; i++){ float f = float(i), K = 2. + f, y0 = .06 + f*.058, w = .012 + .0045*f, u = an*K + f*2.7 + time*(.003 + .001*f); float n = ROUND(noise, an, 3., f*9. + time*.008, f), hw = w*smoothstep(.12, .95, .5 + .5*sin(u) + (n - .5)*.8) - .0015; float m = smoothstep(.0035, -.0035, abs(y - y0 - .008*sin(an*4. + f*2.)) - hw);
    c = mix(c, mix(mix(${lin('#5d5796')}, ${lin('#e35a62')}, near), mix(${lin('#8d7db8')}, ${lin('#ffc06a')}, near), smoothstep(hw, -hw, y - y0))*(1. - .62*n1), m*.8); }
  // the far side of the bay: hills, and the windows of people who are already at home
  { float h = .034 + .017*sin(an*3. + .6) + .010*sin(an*7. + 2.) + .004*sin(an*17.), on = smoothstep(.0016, -.0016, y - h); c = mix(c, mix(${lin('#5d5488')}, ${lin('#a04a68')}, hot)*(1. - .6*n1), on*.9); vec2 g = vec2(an*70., y*190.), id = floor(g), f = abs(fract(g) - .5); c = mix(c, ${lin('#ffcf7a')}, on*step(.86, hash21(id))*step(f.x, .16)*step(f.y, .22)*step(y, h - .008)*step(.004, y)); }
  c = mix(c, mix(mix(${lin(HAZE)}, ${lin('#f09a62')}, near*near*.75), ${lin(NIGHT)}, n1*.9), smoothstep(.026, -.006, y)); return c;`;

/** Wet sand: ripples the sea has left, darker where it is wetter, and pools that still hold a bit of sky. */
const MUD = `
  vec2 p = wpos.xz; vec3 e = wpos - cameraPosition; float dist = length(e), F = pow(1. - abs(e.y)/dist, 3.), n = fbm(p*.045 + 3.), fade = smoothstep(150., 40., dist);
  float w = sin(dot(p, vec2(.35, 1.9)) + 5.*noise(p*.09) + 1.6*noise(p*.4)), rip = smoothstep(.15, .5, w)*fade; albedo = mix(${lin('#6d5672')}, ${lin('#a5807f')}, smoothstep(.34, .66, n)); albedo = mix(albedo, albedo*1.22, rip*.6); albedo *= 1. - .16*smoothstep(-.4, -.75, w)*fade;
  float d = noise(p*.055 + 21.)*.65 + noise(p*.16)*.35 - .63; if(d > 0. && wpos.y < -8.2){ float s = noise(vec2(p.x*.5, p.y*1.8) + time*.12); vec3 air = mix(mix(${lin('#7d6cb0')}, ${lin('#ff9f6c')}, smoothstep(.3, .75, s)), ${lin('#5f78c8')}, uWear.x*.8); albedo = mix(${lin('#4a3f6c')}, air, clamp(.35 + F, 0., 1.)); albedo = mix(albedo, ${lin('#ffe6bf')}, smoothstep(.70, .73, s)*.7); albedo *= mix(.7, 1., smoothstep(0., .015, d)); emissive = albedo*.12; }`;

export const STYLE: DeepPartial<StyleSpec> = {
  ...DAWN,
  sky: { top: '#223a78', mid: '#c4588a', bottom: HAZE, glsl: SKY },
  fog: { color: HAZE, near: 130, far: 760, max: 0.86, height: 0, heightFade: 26 },
  sun: { dir: SUN, color: '#ffac72', intensity: 0.84, shadow: '#3a3f8a', shadowStrength: 0.62 },
  ambient: { sky: '#a6acea', ground: '#7f74ac', intensity: 0.56 },
  shade: { ...DAWN.shade, rimColor: '#ffb070', rim: 0.5 }, ink: { ...DAWN.ink, color: '#241f48' }, bloom: { strength: 0.62 },
  grade: { ...DAWN.grade, temperature: 0.01, saturation: 1.14, vignette: 0.3 },
  looks: { night: { fog: { color: NIGHT, near: 110, far: 640 }, sun: { dir: MOON, color: '#a9bcff', intensity: 0.62, shadow: '#26306e', shadowStrength: 0.56 }, ambient: { sky: '#8f9be0', ground: '#5a5a96', intensity: 0.6 }, shade: { rimColor: '#c4d2ff', rim: 0.55 }, bloom: { strength: 0.8 } } },
  wear: (c: WearContext) => ['', 'night', Math.max(Math.min(2, c.lap - 1) * 0.16, c.finalT < 0 ? 0 : 0.32 + 0.68 * ease(0, TURN.to + 4, c.finalT))], fade: 4,
  ambientFx: [{ kind: 'dust', amount: 0.3, color: '#ffcf9a' }, { kind: 'fireflies', amount: 0.35, color: '#ffe08a', look: 'night' }],
};

/** The front's water with other things to mirror; mud, sand and what is painted on them. */
export function dusk(k: TrackKit): void {
  const dye = (glsl: string, swap: [string, string][]): string => swap.reduce((s, [a, b]) => s.replaceAll(lin(a), lin(b)), glsl);
  const later: [string, string][] = [['#33789a', '#2c4a86'], ['#5b9fb6', '#4a68a4'], ['#d9dccf', '#a99ac8'], ['#e6aaa2', '#8a76b4'], ['#ffc79c', '#ff9d6a'], ['#275f80', '#22316c'], ['#ffd98c', '#ffb766']];
  k.mat('water', { color: '#ffffff', surf: 'water', ink: 0.6, glsl: `${dye(WATER, later)} { float n1 = uWear.x; albedo = mix(albedo, albedo*vec3(.50,.62,.95), n1*.8); }` });
  const wet: [string, string][] = [['#efb3a6', '#a884c0'], ['#ffdcb8', '#ffb07a'], ['#fff4dc', '#ffe2b0'], ['#5d4a63', '#40386a']]; k.mat('puddle', { ...k['mats'].puddle, glsl: dye(PUDDLE, wet) }); k.mat('shingle', { color: '#8a6c80', surf: 'rough', foot: 'grass', spec: 0.2, glsl: MUD });
}
