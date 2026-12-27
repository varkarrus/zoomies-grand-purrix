// Going Up: Monday, a quarter to seven. The sun is just over the hill in the east, the air has been washed, the town below lies in mist, and nobody has had breakfast.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { materials as front } from './scaffold_look.ts';

export const STYLE: DeepPartial<StyleSpec> = {
  sky: {
    top: '#4f97d8', mid: '#ffe2b8', bottom: '#cfe0ea', clouds: { color: '#fff6ea', shadow: '#a9bfe0', amount: 0.34, speed: 0.5, style: 'puffy' }, stars: { amount: 0, color: '#ffffff', twinkle: 0 },
    disc: { dir: [0.86, 0.30, 0.40], size: 0.07, color: '#fffbe6', glow: 0.85, kind: 'sun' },
    // lemon and peach where the sun is, a clean blue above, cool lilac over the road out of town, where the night has gone
    glsl: `float y = dir.y, e = smoothstep(-.6, .98, dot(normalize(dir + vec3(0.,.0001,0.)), normalize(vec3(.86,.1,.40)))); vec3 was = y > 0. ? mix(uMid, uTop, smoothstep(0., .75, y)) : mix(uMid, uBot, smoothstep(0., -.35, y));
      vec3 o = mix(vec3(1.,.74,.42), vec3(1.,.86,.62), smoothstep(.02, .16, y)); o = mix(o, vec3(.62,.82,.90), smoothstep(.14, .40, y)); o = mix(o, vec3(.15,.42,.78), smoothstep(.34, .95, y));
      vec3 w = mix(vec3(.72,.72,.86), vec3(.56,.72,.92), smoothstep(.02, .20, y)); w = mix(w, vec3(.24,.50,.84), smoothstep(.14, .50, y)); w = mix(w, vec3(.10,.30,.68), smoothstep(.42, .95, y));
      float cloud = smoothstep(.04, .30, distance(base, was)); vec3 c = mix(mix(w, o, e), base*mix(vec3(.94,.97,1.05), vec3(1.05,.98,.88), e), cloud); return mix(c, uBot, smoothstep(.05, -.012, y));`,
  },
  fog: { color: '#cfe0ea', near: 150, far: 980, max: 0.88 },
  sun: { dir: [0.70, 0.60, 0.38], color: '#fff1d2', intensity: 1.14, shadow: '#6f83bd', shadowStrength: 0.62 },
  ambient: { sky: '#cfe4ff', ground: '#d8c3a8', intensity: 0.6 },
  shade: { hatch: 'halftone', hatchStrength: 0.1, rim: 0.32, rimColor: '#fff3d0', ao: 0.45 },
  ink: { color: '#25314f' },
  bloom: { strength: 0.26 },
  grade: { saturation: 1.08, temperature: 0.01, vignette: 0.14 },
  ambientFx: [{ kind: 'dust', amount: 0.35, color: '#fff6dc' }],
  wind: { dir: [-0.8, 0, 0.4], strength: 0.8 },
};

/** The front's materials by daylight, and the few that only Monday knows. */
export function materials(k: TrackKit): void {
  front(k); const same = (name: string, change: Parameters<TrackKit['matLike']>[2]): void => { k.matLike(name, name, change); };
  // the town has switched off its lamps, and most of it is mist
  for (const [name, wall, pane, dim] of [['city', '#a9b9d4', '#6f8fb8', '#8a9dc0'], ['city2', '#c4c0d0', '#7d98bc', '#a5a9c4']] as const) k.mat(name, { tex: 'windows', color: wall, color2: pane, color3: dim }); same('cityTop', { color: '#b7bfd6' });
  k.mat('streets', { color: '#c3d3e2', shade: 'unlit', ink: 0, scale: 1, glsl: `vec2 g = abs(fract(uv/64.) - .5)*64.; float road = smoothstep(4.5, 3.5, min(g.x, g.y)); albedo = mix(vec3(.42,.56,.60), vec3(.62,.70,.80), road); albedo = mix(albedo, vec3(.80,.87,.92), .35 + .5*smoothstep(.35, .6, fbm(uv*.006 + time*.004)));` });
  // the hill in the east, against the light, with dew on it
  k.mat('hill', { color: '#7fa0b8', shade: 'unlit', ink: 0, glsl: `float f = fbm(wpos.zy*.03), sun = smoothstep(-.1, 1., dot(n, normalize(vec3(.2, .9, .4)))); albedo = mix(vec3(.20,.32,.42), vec3(.52,.62,.52), sun*.7 + f*.14); float w = wpos.z + 22. + 6.*sin(wpos.y*.05), rows = smoothstep(.1, .35, sin(abs(w)*.17 + 1.2)) * smoothstep(74., 112., wpos.y) * smoothstep(80., 56., abs(w)); albedo *= 1. - .24*rows; albedo = mix(albedo, vec3(.74,.84,.90), smoothstep(30., -60., wpos.y)*.8);` });
  k.mat('hillear', { color: '#e8a8a0', shade: 'unlit', ink: 0, glsl: `albedo = mix(vec3(.66,.38,.38), vec3(.94,.62,.52), smoothstep(90., 190., wpos.y));` }); same('lamp', { color: '#8d9db4', glsl: 'albedo = vec3(.45,.54,.64);' }); same('smoke', { color: '#ffffff', alpha: 0.7 });
  same('pane', { color: '#a8d4e8', emissive: 0.12 }); same('beam', { alpha: 0.1 });
  // cement, still running, and the ropes that lead to the arm of the crane
  k.mat('flow', { color: '#bfb8cc', spec: 0.45, glsl: `float v = uv.y, x = uv.x, aa = max(fwidth(v), fwidth(x)); float s = noise(vec2(x*1.3, v*.16 - time*1.6)); albedo *= mix(1., .90, smoothstep(.52 - aa*.2, .56 + aa*.2, s)*smoothstep(1.6, .4, aa)); albedo *= 1. + .10*smoothstep(.70, .74, noise(vec2(x*2.1 + 9., v*.22 - time*2.2)))*smoothstep(1.2, .3, aa);` });
  k.matLike('boardroad', 'ramp', { surf: { type: 'road', foot: 'wood' } }); k.mat('hoistrope', { color: '#4a5578', glsl: 'if (wpos.y > 133.) discard;' }); k.mat('elastic', { color: '#ffffff', glsl: 'if (wpos.y > 101.) discard;' });
}
