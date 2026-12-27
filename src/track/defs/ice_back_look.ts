// BRAIN FREEZE, the light: polar night. Everything that is snow by day is blue now, everything that can be eaten is lit from inside, and the sky does what it likes.
import * as B from './ice_back_plan.ts';
import { SUB } from './ice_plan.ts';
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { mats as front, STYLE as DAY } from './ice_look.ts';

/** Where a cat is, as the light sees it: filled in by the track once its road is laid (units into the lap). */
export const WHERE = { straw: 1e9, boat: 1e9, air: 1e9 };
const soft = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/** The northern lights: three curtains that fold into each other. They burn with as much strength as there are stars, so the last lap can turn them up. */
const AURORA = `float y = dir.y; if (y < .015) return base; vec2 q = dir.xz/(y + .30)*1.15; float sum = 0., top = 0.;
  for (int i = 0; i < 3; i++) { float fi = float(i), x = q.x*(.9 + .2*fi) + q.y*(.35 - .4*fi) + fi*2.3; float path = noise(vec2(x*1.1 + time*.045, fi*7.))*1.7 + .30*sin(x*2.1 + time*.13 + fi*2.); float d = q.y*.95 + fi*1.35 - 1.1 - path; float ray = .5 + .5*noise(vec2(x*15. + time*.3, fi*3.)), edge = smoothstep(-.10, .03, d)*exp(-max(d, 0.)*2.1); sum += edge*ray; top += edge*ray*smoothstep(.1, .8, d); }
  float on = smoothstep(.02, .16, y)*uStarAmt; vec3 g = mix(vec3(.10,.95,.62), vec3(.25,.75,1.), noise(q*.7 + time*.03)), v = vec3(.80,.25,.95); return base + mix(g, v, clamp(top/max(sum, .001)*1.5, 0., 1.))*sum*on*.62;`;

const inside = DAY.looks!;
export const STYLE: DeepPartial<StyleSpec> = {
  ...DAY,
  sky: { top: '#0a1440', mid: '#2f5c9c', bottom: '#1c3a74', clouds: { color: '#3a5fa8', shadow: '#20387a', amount: 0.12, speed: 0.3, style: 'puffy' }, stars: { amount: 0.8, color: '#eaf4ff', twinkle: 0.7 }, disc: { dir: [-0.80, 0.36, 0.48], size: 0.06, color: '#fdf6dc', glow: 0.5, kind: 'moon' }, glsl: AURORA },
  fog: { color: '#2c5796', near: 170, far: 950, max: 0.78 },
  sun: { dir: [-0.62, 0.62, 0.48], color: '#c9dcff', intensity: 0.66, shadow: '#1f3a94', shadowStrength: 0.5 }, ambient: { sky: '#8fb4ff', ground: '#8f7fd0', intensity: 0.5 },
  ink: { color: '#0e1a4a', width: 1.6, fadeNear: 110, fadeFar: 460 }, bloom: { strength: 0.5, threshold: 0.92 }, grade: { saturation: 1.14, contrast: 1.06, temperature: -0.04, vignette: 0.24 },
  ambientFx: [{ kind: 'snow', amount: 0.7, look: '' }, { kind: 'dust', amount: 0.5, look: 'cave' }],
  looks: {
    boat: inside.boat, cave: { ...inside.cave, fog: { color: '#123f7c', near: 60, far: 380, max: 0.8 }, sun: { ...inside.cave!.sun, color: '#b8d6ff', intensity: 0.42 }, ambient: { sky: '#93b4f4', ground: '#7a6fd0', intensity: 0.46 } },
    // the last lap, below: all hands on deck, and she is moving
    alarm: { ...inside.boat, fog: { color: '#5a2438', near: 50, far: 300, max: 0.6 }, sun: { color: '#ffb48a', intensity: 0.46, shadow: '#5a2a5a', shadowStrength: 0 }, ambient: { sky: '#ffc09a', ground: '#c04a5a', intensity: 0.5 } },
    // and above: the whole sky has got brain freeze
    freeze: { sky: { top: '#1c0f52', mid: '#7a4fc0', bottom: '#2f3f94', stars: { amount: 1.7 } }, fog: { color: '#54489c' }, sun: { color: '#d8d6ff', intensity: 0.7 }, ambient: { sky: '#8ff0e0', ground: '#b07ae0', intensity: 0.52 }, grade: { saturation: 1.24 } },
  },
  wear: (c) => (c.s > WHERE.straw && c.s < WHERE.boat ? 'cave' : c.s >= WHERE.boat && c.s < WHERE.air ? (c.finalT >= 0 ? 'alarm' : 'boat') : c.finalT >= 0 ? ['', 'freeze', soft(0, 10, c.finalT)] : ''),
};

/** The roof of the cavern by night: the lights in the sky come through where the ice is thin. */
const ROOF = `{ vec2 p = wpos.xz*.035; float a = noise(p) + .5*noise(p*2.7 + 4.), t = smoothstep(.62, 1.05, a), g = noise(p*.6 + vec2(time*.05, 0.)); vec3 l = mix(vec3(.12,.85,.62), vec3(.50,.40,1.), smoothstep(.35, .65, g)); albedo = mix(vec3(.05,.20,.46), l*.7, t); emissive += mix(vec3(.01,.06,.16), l, t)*(.25 + .75*t); }`;
const SEA = `{ float a = noise(wpos.xz*vec2(.05,.09) + vec2(time*.10, time*.16)), b = noise(wpos.xz*vec2(.10,.15) - vec2(time*.14, time*.05) + 9.), g = noise(wpos.xz*vec2(.006,.012) + time*.03); float l = 1. - smoothstep(0., .06, abs(a - b)); albedo = mix(vec3(.03,.13,.34), vec3(.07,.24,.50), a); emissive += mix(vec3(.10,.80,.60), vec3(.55,.35,.95), smoothstep(.4, .7, g))*(l*l*.5 + .10*a); }`;
/** The straw: candy stripes that run round it, and round it, and round it. Light comes through the wall. */
const STRAW = `{ float s = fract(uv.x*4. + uv.y*.07), e = smoothstep(.48, .52, s)*smoothstep(1., .96, s); albedo = mix(vec3(1.,.97,.95), vec3(.95,.16,.36), e); emissive += mix(vec3(.30,.34,.46), vec3(.42,.03,.12), e); }`;

/** Water in a hurry to get out. */
const SPRING = `{ float a = atan(n.z, n.x), s = noise(vec2(a*2.4, uv.y*.16 - time*2.6)), f = noise(vec2(a*5., uv.y*.35 - time*4.2)); albedo = mix(vec3(.10,.55,.85), vec3(.35,.90,1.), smoothstep(.3, .7, s)); albedo = mix(albedo, vec3(1.), smoothstep(.62, .78, f)*.85); emissive = albedo*.55; }`;

/** The same water, on its way through the boat. */
const STREAM = `{ float s = noise(vec2(uv.x*.55, uv.y*.12 - time*1.9)), f = noise(vec2(uv.x*1.3, uv.y*.2 - time*3.4)), e = smoothstep(3.1, 4., abs(uv.x) + .5*f); albedo = mix(vec3(.08,.45,.78), vec3(.30,.85,1.), smoothstep(.3, .7, s)); albedo = mix(albedo, vec3(1.), max(smoothstep(.66, .8, f)*.8, e*.7)); emissive = albedo*.35; }`;

const PUSH = [B.STREAM.speed * Math.cos((SUB.pitch * Math.PI) / 180), B.STREAM.speed * Math.sin((SUB.pitch * Math.PI) / 180), 0] as const;

/** The front's paints by night, and what only the night has. */
export function mats(k: TrackKit): void {
  front(k); const same = (name: string, change: Parameters<TrackKit['matLike']>[2]): void => { k.matLike(name, name, change); };
  same('roof', { glsl: ROOF }); same('sea', { color: '#123a78', glsl: SEA }); same('cream', { emissive: 0.16 }); same('waferRoad', { emissive: 0.1 }); same('shaft', { color: '#7fe6d0' });
  k.mat('rope', { tex: 'sisal', color: '#d9b27c', color2: '#a87a48', scale: 4, surf: 'scratch' }); k.mat('straw', { color: '#ffffff', double: true, glsl: STRAW }); k.matLike('strawLip', 'straw', { surf: 'sticky' }); k.mat('spring', { color: '#7fe8ff', shade: 'glow', emissive: 0.75, ink: 0.5, surf: 'ghost', glsl: SPRING }); k.mat('stream', { color: '#7fe8ff', ink: 0.5, foot: 'water', surf: { type: 'road', push: [...PUSH] }, glsl: STREAM }); k.mat('snowy', { color: '#dfeaff', foot: 'snow' });
}
