// ANT MISBEHAVIN', the light: the front ends in the evening, here the sun has just come up. Everything above ground is peach and mist; below, the ants have put the lights out, the mine is on the early shift, and at the very bottom it is turquoise.
import { clamp01, smooth } from '../../core/math.ts';
import type { DeepPartial, Hex, StyleSpec, V3, WearContext } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { WHERE } from './burrow_back_plan.ts';
import { burrowPaints } from './burrow_look.ts';

const SUN: V3 = [0.86, 0.26, -0.3];
const below = (o: { fog: Hex; far: number; near?: number; sky: Hex; ground: Hex; amb: number; key: Hex; keyI: number; dir?: V3; sat?: number; temp?: number; expo?: number; vig?: number; rim: Hex }): DeepPartial<StyleSpec> => ({
  sky: { top: o.fog, mid: o.fog, bottom: o.fog, clouds: { amount: 0 } }, fog: { color: o.fog, near: o.near ?? 60, far: o.far, max: 0.92 }, sun: { dir: o.dir ?? [0.35, 0.9, 0.25], color: o.key, intensity: o.keyI, shadow: o.ground, shadowStrength: 0.12 },
  ambient: { sky: o.sky, ground: o.ground, intensity: o.amb }, shade: { rimColor: o.rim }, grade: { saturation: o.sat ?? 1.1, temperature: o.temp ?? 0, vignette: o.vig ?? 0.34, exposure: o.expo ?? 1 }, bloom: { strength: 0.6 },
});
/** Which light where on the lap: every place fades into the next one over a few units of road. */
const STOPS: [s: number, look: string][] = [[-1, ''], [WHERE.dive + 4, 'earth'], [WHERE.spring - 22, 'spring'], [WHERE.lift + 34, 'lava'], [WHERE.seam + 6, 'mine'], [WHERE.pantry - 4, 'earth'], [WHERE.plank - 48, '']], FADE = 34;
function light(s: number): string | [string, string, number] {
  let i = 0; while (i < STOPS.length - 1 && s >= STOPS[i + 1][0]) i++; const u = i ? smooth(clamp01((s - STOPS[i][0]) / FADE)) : 1; return i === 0 || u >= 1 ? STOPS[i][1] : [STOPS[i - 1][1], STOPS[i][1], u];
}
export const STYLE: DeepPartial<StyleSpec> = {
  sky: {
    top: '#6f8fd8', mid: '#ffc9c4', bottom: '#ffe2a8', clouds: { color: '#ffe6dc', shadow: '#c78fc0', amount: 0.55, speed: 0.3 }, disc: { dir: SUN, size: 0.075, color: '#fff6d8', glow: 1, kind: 'sun' },
    glsl: `float y = max(dir.y, 0.), s = pow(max(dot(normalize(dir.xz), normalize(vec2(${SUN[0]}, ${SUN[2]}))), 0.), 3.); vec3 rose = mix(vec3(1., .72, .74), vec3(1., .80, .48), s); return mix(base, rose, (.70 + .28*s)*exp(-y*mix(5.4, 3.2, s))*step(-.5, dir.y));`,
  },
  fog: { color: '#ffd0c4', near: 70, far: 620, max: 0.66 }, sun: { dir: SUN, color: '#ffcf9c', intensity: 0.98, shadow: '#5a63c8', shadowStrength: 0.6 }, ambient: { sky: '#dcd6ff', ground: '#a9b08c', intensity: 0.54 },
  shade: { rim: 0.75, rimColor: '#ffd8b8' }, grade: { temperature: 0.01, saturation: 1.05, contrast: 1.04 }, wind: { dir: [1, 0, -0.3], strength: 0.25 },
  looks: {
    earth: below({ fog: '#4a3058', far: 330, near: 70, sky: '#f6e2ea', ground: '#8a6288', amb: 0.64, key: '#ffdcb4', keyI: 0.42, rim: '#ffd29a', sat: 1.07, vig: 0.36 }), // a style has room for four of these: the shaft, the ants and the dig share theirs
    spring: below({ fog: '#2f7f9a', far: 300, near: 50, sky: '#f0fbff', ground: '#5f9fb4', amb: 0.6, key: '#ffe8c8', keyI: 0.42, rim: '#c8fbff', sat: 1.08, vig: 0.26 }),
    lava: below({ fog: '#5a1c30', far: 330, near: 50, sky: '#c08ab8', ground: '#ff7a3c', amb: 0.66, key: '#ff9a5a', keyI: 0.5, dir: [0.3, -0.55, 0.35], rim: '#ffb060', temp: 0.03, vig: 0.42 }),
    mine: below({ fog: '#173a52', far: 420, near: 90, sky: '#a8d8e8', ground: '#2f5f80', amb: 0.6, key: '#ffe0b0', keyI: 0.4, rim: '#ffd08a', temp: -0.02, vig: 0.4 }),
  },
  wear: (c: WearContext) => light(c.s),
  ambientFx: [{ kind: 'pollen', amount: 0.5, color: '#ffe6e0', look: '' }, { kind: 'dust', amount: 0.7, color: '#ffe0c0', look: 'earth' }, { kind: 'dust', amount: 1, color: '#e6feff', look: 'spring' }, { kind: 'embers', amount: 1, color: '#ffb04a', look: 'lava' }, { kind: 'fireflies', amount: 0.8, color: '#7dffae', look: 'mine' }],
};

const lamp = (r: number, g: number, b: number): string => `emissive += albedo*vec3(${r},${g},${b});`;
/** Rock by its height, from the lawn down to the baths; then what the main line has worn into it, which is where most paws have come down. `uv.x` runs once round the pipe and begins on the far side. */
const LAYERS = `float y = wpos.y + 1.6*noise(vec2(uv.x*.12, 3.)) + .5*noise(vec2(uv.x*.5, uv.y*.2)); vec3 c = mix(vec3(.40, .52, .54), vec3(.42, .40, .52), smoothstep(-186., -168., y)); c = mix(c, vec3(.40, .22, .30), smoothstep(-160., -146., y)); c = mix(c, vec3(.42, .36, .66), smoothstep(-118., -98., y)); c = mix(c, vec3(.88, .56, .26), smoothstep(-58., -52., y)); c = mix(c, vec3(.66, .40, .28), smoothstep(-30., -24., y)); c = mix(c, vec3(.52, .36, .24), smoothstep(-10., -7., y));
  float h = hash11(floor(uv.y/3.2)), tiled = smoothstep(-180., -190., y); albedo = c*mix(.84, 1.14, h); albedo *= mix(.84, 1.12, noise(vec2(uv.x*.35, uv.y*.5))); albedo = mix(albedo, albedo*vec3(.70, .62, .70), smoothstep(.10, .0, fract(uv.y/3.2))*.6);
  float ore = smoothstep(.035, .0, abs(noise(vec2(uv.x*.13, uv.y*.09)) - .5))*step(-112., y)*step(y, -60.); albedo = mix(albedo, vec3(.35, .92, .55), ore); emissive += vec3(.1, .6, .28)*ore; { vec2 g = vec2(uv.x*.5, uv.y/2.05), f = abs(fract(g) - .5); float w = fwidth(g.y)*.7, stripe = step(3.5, mod(floor(g.y), 5.)), t = hash21(floor(g)); vec3 q = mix(vec3(.60, .74, .74), mix(vec3(.16, .50, .60), vec3(.24, .66, .70), step(.5, t)), stripe)*mix(.94, 1.05, t); q = mix(q, vec3(.34, .52, .56), smoothstep(.45 - w, .47 + w, max(f.x, f.y))*.8); albedo = mix(albedo, q, tiled); }
  emissive += vec3(.95, .34, .08)*smoothstep(-100., -128., y)*smoothstep(-160., -136., y)*(.18 + .3*noise(vec2(uv.x*.2, uv.y*.12 + time*1.2)));
  float side = abs(uv.x - 43.98), worn = smoothstep(6.6, 5., side + 1.2*noise(vec2(uv.y*.2, 2.))); albedo = mix(albedo, albedo*1.16 + vec3(.03, .027, .02), worn*.85);
  { vec2 q = vec2(uv.x - 43.98, uv.y); float near = smoothstep(.55, .06, fwidth(q.x) + fwidth(q.y)), i = floor(q.y/3.1); vec2 p = vec2(q.x - (fract(i*.5)*4. - 1.)*.62 - 1.7*sin(i*.17), mod(q.y, 3.1) - 1.6)/.62; float d = length(p*vec2(1., 1.25)) - .68; for (int j = 0; j < 4; j++) { float a = float(j)*.52 - .78; d = min(d, length(p - vec2(sin(a)*1.25, cos(a)*1.25)) - .3); } albedo = mix(albedo, albedo*vec3(.62, .54, .60), .5*smoothstep(.1, -.1, d)*near); } ${lamp(0.2, 0.17, 0.16)}`;

export function backPaints(k: TrackKit): void {
  burrowPaints(k); k.mat('throat', { color: '#ffffff', foot: 'stone', glsl: LAYERS });
  k.mat('lipstone', { tex: 'dirt', color: '#c08a62', color2: '#96634c', scale: 9, surf: { type: 'sticky', foot: 'dirt' }, glsl: 'float g = noise(uv*vec2(.5, .12)); albedo *= mix(.88, 1.12, g);' });
  k.mat('runway', { color: '#ffe6a0', shade: 'glow', emissive: 0.5, ink: 0, glsl: 'float run = fract((wpos.x + wpos.y)/34. + time*1.25); emissive *= .5 + 2.6*pow(run, 6.);' }); // the light runs down, and round the bend, with us
  // the spring
  k.mat('sinter', { color: '#c9b896', foot: 'stone', surf: 'rough', glsl: `float a = noise(wpos.xz*.22 + wpos.y*.1), b = noise(vec2(atan(wpos.x - 2., wpos.z - 59.5)*14., wpos.y*.12)); albedo *= mix(vec3(.80, .74, .72), vec3(1.06, 1.03, .98), smoothstep(.25, .7, a)); if (n.y < .6) albedo = mix(albedo, vec3(.52, .84, .86), smoothstep(.55, .75, b)*.65); albedo = mix(albedo, albedo*vec3(1., .82, .62), smoothstep(.62, .72, noise(wpos.xz*.09 + 5.))*.5); ${lamp(0.06, 0.07, 0.07)}` });
  k.mat('bathroad', { color: '#cdb692', foot: 'stone', glsl: `vec2 g = uv/vec2(4.6, 6.8); g.x += step(1., mod(g.y, 2.))*.5; vec2 f = abs(fract(g) - .5); float h = hash21(floor(g)); albedo *= mix(.9, 1.05, h); albedo = mix(albedo, vec3(.34, .60, .62), smoothstep(.455, .475, max(f.x, f.y*1.02))*.8); { vec2 q = uv; float near = smoothstep(.55, .06, fwidth(q.x) + fwidth(q.y)), i = floor(q.y/3.1); vec2 p = vec2(q.x - (fract(i*.5)*4. - 1.)*.62 - 1.7*sin(i*.17), mod(q.y, 3.1) - 1.6)/.62; float d = length(p*vec2(1., 1.25)) - .68; for (int j = 0; j < 4; j++) { float a = float(j)*.52 - .78; d = min(d, length(p - vec2(sin(a)*1.25, cos(a)*1.25)) - .3); } albedo = mix(albedo, vec3(.36, .60, .66), .5*smoothstep(.1, -.1, d)*near); } ${lamp(0.08, 0.08, 0.06)}` }); // wet paws
  k.mat('sinterkerb', { tex: 'cobble', color: '#d9c8a6', color2: '#6fa8a8', scale: 3.4, glsl: lamp(0.08, 0.08, 0.07) }); k.mat('springrock', { tex: 'rock', color: '#4f93ad', color2: '#2f5f86', scale: 16, glsl: `float m = smoothstep(.5, .7, noise(wpos.xz*.06 + wpos.y*.05)); albedo = mix(albedo, vec3(.72, .70, .62), m*.45); albedo *= mix(vec3(1.12, 1.1, 1.02), vec3(.72, .74, .92), smoothstep(-214., -180., wpos.y)); ${lamp(0.08, 0.12, 0.14)}` });
  k.mat('bathwater', { color: '#4fe0dc', shade: 'glow', emissive: 0.3, ink: 0.2, glsl: 'float a = noise(wpos.xz*.5 + vec2(time*.25, -time*.2)), b = noise(wpos.xz*1.3 - vec2(time*.3, time*.15)); albedo = mix(vec3(.18, .70, .78), vec3(.62, .98, .93), smoothstep(.35, .7, a*.6 + b*.4)); emissive = albedo*.3; emissive += vec3(1.)*smoothstep(.68, .74, b*.6 + a*.4)*.35;' });
  k.mat('paperlamp', { color: '#fff0c0', shade: 'glow', emissive: 0.7 }); k.mat('copper', { color: '#d98a5a', spec: 0.8, foot: 'metal', glsl: `float s = noise(wpos.yz*.4 + wpos.x*.3); albedo = mix(albedo, vec3(.40, .78, .68), smoothstep(.6, .74, s)*.6); ${lamp(0.12, 0.08, 0.05)}` });
  k.mat('flue', { color: '#6a5a78', double: true, glsl: 'float h = hash11(floor(wpos.y/4.)); albedo *= mix(.8, 1.15, h)*mix(.8, 1.15, noise(vec2(uv.x*.4, wpos.y*.3))); emissive += vec3(1., .36, .08)*smoothstep(-190., -130., wpos.y)*(.2 + .35*noise(vec2(uv.x*.3, wpos.y*.1 - time*1.6)));' }); k.mat('gulp', { color: '#e6fbff', shade: 'unlit', alpha: 0.72, ink: 0.4, glsl: 'float f = noise(wpos.xz*.5 + vec2(time*2., wpos.y*.3)); albedo = mix(vec3(.55, .86, .95), vec3(1.), smoothstep(.35, .65, f));' });
  k.mat('boulder', { tex: 'rock', color: '#b8a6c4', color2: '#75658e', scale: 7, foot: 'stone', glsl: lamp(0.18, 0.15, 0.17) }); k.mat('jelly', { color: '#e8344f', spec: 0.95, surf: { type: 'bounce', power: 32 }, glsl: `float f = pow(1. - abs(dot(n, normalize(cameraPosition - wpos))), 2.); emissive += vec3(1., .20, .28)*(.16 + .4*f); albedo *= mix(.86, 1.1, noise(wpos.xz*.7)); ${lamp(0.1, 0.02, 0.03)}` });
  k.mat('wicker', { tex: 'planks', color: '#e0a860', color2: '#a87040', scale: 2, glsl: lamp(0.16, 0.1, 0.04) });
}
