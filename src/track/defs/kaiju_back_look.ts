// Behind the Scenes, light and paint: the night shoot. The sky is a cloth with a moon on it, over the edge of which one sees the hall. On the last lap somebody opens the doors, and it is a bright morning.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { lin, materials, STYLE as FRONT } from './kaiju_look.ts';
import { BACK } from './kaiju_places.ts';

const FOG = '#2c4c80';

/** Night, by a painter with a wide brush and a good deal of blue: `dir` in, `S` out. The stars are as large as plates, because they are. */
const NIGHT = `
  float y = dir.y, an = atan(dir.z, -dir.x) + 3.14159265, round_ = min(an, 6.2831853 - an);
  float br = (noise(vec2(round_*9., y*26. + 9.)) - .5)*.07;
  vec3 S = mix(${lin('#5cc4b8')}, ${lin('#2f74b0')}, smoothstep(-.02, .14, y + br)); S = mix(S, ${lin('#2a3f94')}, smoothstep(.10, .34, y + br)); S = mix(S, ${lin('#1d1f5c')}, smoothstep(.30, .72, y + br*1.6));
  vec3 md = normalize(vec3(-.42, .148, -.86)); float ma = acos(clamp(dot(dir, md), -1., 1.)); vec2 mq = vec2(dot(dir, normalize(cross(md, vec3(0., 1., 0.)))), dot(dir - md*dot(dir, md), vec3(0., 1., 0.)))/.085;
  S += ${lin('#6fb8e0')}*(.34*exp(-ma*5.) + .12*smoothstep(.33, .32, ma + br*.4));
  vec2 mp = vec2(abs(mq.x), mq.y); float ear = step(mp.x, .99 - (mp.y - .2)*.178)*step(mp.y, .95 + (mp.x - .2)*.741)*step(.2, mp.y); float moon = max(smoothstep(1.02, .98, length(mq)), ear*step(0., dot(dir, md)));
  vec3 mc = mix(${lin('#fff6d0', 1.25)}, ${lin('#f0d890')}, smoothstep(.1, .9, noise(mq*2.3 + 4.))*.7); mc = mix(mc, ${lin('#c9a860')}, max(smoothstep(.13, .10, abs(length(mq*vec2(1., 1.) - vec2(.36, .12)) - .10)*2.2)*step(.1, mq.y), smoothstep(.13, .10, abs(length(mq + vec2(.36, -.12)) - .10)*2.2)*step(.1, mq.y))); S = mix(S, mc, moon);
  { vec2 g = vec2(an*13., y*26.), c = floor(g), f = fract(g) - .5; float h = hash21(c), t = length(f + (vec2(hash21(c + 3.7), hash21(c + 9.1)) - .5)*.5); S = mix(S, ${lin('#fff3b8', 1.15)}, step(.74, h)*smoothstep(.10 + .07*h, .06 + .05*h, t)*smoothstep(.10, .24, y)*(1. - moon)); }
  for(int L = 0; L < 2; L++){ float fl = float(L), w = an/6.2831853*(15. + 8.*fl); float top = .10 - .055*fl + .055*noise(vec2(round_*(3.1 + 1.6*fl), fl*7.)) + .03*abs(sin(w*3.14159)) - .085*exp(-ma*ma*50.); float in_ = smoothstep(.003, -.003, y - top), lit = smoothstep(.030, .0, top - y);
    vec3 cl = L == 0 ? mix(${lin('#35589c')}, ${lin('#8fc6e4')}, lit) : mix(${lin('#2b4a86')}, ${lin('#5f9ccc')}, lit); S = mix(S, cl, in_*step(0., y)); }
  if(y < 0.) S = mix(${lin(FOG)}, ${lin('#1f3a6a')}, smoothstep(0., -.3, y));`;

/** Over the edge of the cloth: a dark hall, warm lamps on trusses, and somebody's shadow on the way to lunch. On the last lap the skylights are open. */
const HALL = `
  vec3 night = mix(${lin('#4a3a4c')}, ${lin('#1c1626')}, smoothstep(.0, .5, dir.y)), day = mix(${lin('#cfe4f0')}, ${lin('#86b4d6')}, smoothstep(.0, .6, dir.y)), H = mix(night, day, uWear.x);
  if(dir.y > .02){ vec2 q = dir.xz/dir.y*2.2 + 60.; vec2 f = abs(fract(q) - .5), w = fwidth(q)*1.2 + .045; float beam = max(smoothstep(w.x, w.x*.5, f.x), smoothstep(w.y, w.y*.5, f.y)); H = mix(H, mix(${lin('#120e1a')}, ${lin('#6a6070')}, uWear.x), beam*.85*smoothstep(.05, .2, dir.y));
    vec2 g = fract(q + .5) - .5; float lamp = length(g*vec2(1., 1.8)); H += ${lin('#ffcf80')}*(2.4*smoothstep(.11, .08, lamp) + .34*exp(-lamp*6.))*step(.40, hash21(floor(q + .5)))*smoothstep(.10, .3, dir.y)*(1. - .85*uWear.x); }
  return H;`;

/** The cloth itself: the night, seams, frames behind it, pools of light from below; and on the last lap the morning shines through from the other side. */
const CLOTH = `
  vec3 dir = normalize(wpos - vec3(0., 4., 30.)); ${NIGHT}
  float strokes = noise(vec2(uv.x*.7, uv.y*4.)) - .5; vec3 P = floor(sqrt(S)*16. + .5 + strokes*.55)/16.; P *= P*(.93 + .14*noise(uv*vec2(.3, 1.6)));
  vec2 pan = abs(fract(uv/vec2(30., 32.)) - .5)*vec2(30., 32.); float seam = max(smoothstep(.36, .14, 15. - pan.x), smoothstep(.36, .14, 16. - pan.y)); P *= 1. - .40*seam;
  float fold = .5 + .5*sin(uv.x*.9 + 1.6*noise(vec2(uv.x*.12, uv.y*.03))); P *= .94 + .08*fold;
  float pool = .70 + .55*exp(-pow(abs(fract(uv.x/60. + .25) - .5)*4.2, 2.) - pow((uv.y - 34.)/34., 2.)); P *= pool; P = mix(P, ${lin('#3a2f42')}, smoothstep(82., 95., uv.y)*.8);
  vec3 day = mix(${lin('#ffc27a', 1.1)}, ${lin('#9fd8f4')}, smoothstep(4., 58., uv.y)), dawn = mix(P*1.5 + day*.3, day, .52 + .22*exp(-pow((uv.y - 10.)/30., 2.))); dawn *= 1. - .17*max(smoothstep(1.1, .7, abs(mod(uv.x + 7.5, 15.) - 7.5)), smoothstep(1., .6, abs(uv.y - 32.))); // the timber behind it
  P = mix(P, dawn, uWear.x*.86);
  if(cameraPosition.x < -206.) P = mix(${lin('#d9b98c')}, ${lin('#b8946c')}, .5 + .5*sin(uv.x*3.)*sin(uv.y*3.))*(.50 + .25*smoothstep(0., 60., uv.y)); // from behind: cloth in lamplight
  float d = distance(wpos, cameraPosition), f = clamp((d - uFog.x)/max(uFog.y - uFog.x, .01), 0., 1.); f = 1. - (1. - f)*(1. - f); if(uFogHeightFade > 0.) f = max(f, clamp((uFog.w - wpos.y)/uFogHeightFade, 0., 1.)*smoothstep(10., 60., d)); f = min(f, uFog.z); albedo = (P - uFogColor*f)/(1. - f);`;

/** What the projector leaves on a picture that runs backwards: a scratch or two, and every nine seconds a tear on its way up. */
const PROJECTOR = `
  float on = 1. - uWear.x, beat = floor(time*12.), sx = hash11(floor(time*1.7)*3.1), line = smoothstep(.0011, .0003, abs(uv.x - sx - .002*sin(uv.y*40. + beat)))*step(.55, hash11(floor(time*1.7) + 5.)); col += on*line*.10;
  float u = mod(time, 9.)/.9, band = smoothstep(.05, .0, abs(uv.y - u))*step(u, 1.); col = mix(col, col*1.10 + vec3(.03, .05, .07), on*band);
  return col;`;

export const STYLE: DeepPartial<StyleSpec> = {
  ...FRONT,
  sky: { top: '#1c1626', mid: '#4a3a4c', bottom: '#1f3a6a', glsl: HALL },
  fog: { color: FOG, near: 70, far: 600, max: 0.8, height: 4, heightFade: 60 },
  sun: { dir: [-0.42, 0.74, -0.52], color: '#cfe0ff', intensity: 0.66, shadow: '#2b2f86', shadowStrength: 0.62 }, ambient: { sky: '#8aa6f0', ground: '#6a5aa0', intensity: 0.56 },
  shade: { hatch: 'halftone', hatchScale: 6, hatchStrength: 0.2, rim: 0.5, rimColor: '#a8e4ff', ao: 0.5, brush: 0.5 }, ink: { color: '#15113a', width: 1.6, fadeNear: 80, fadeFar: 320 },
  bloom: { strength: 0.6, threshold: 0.95 }, grade: { exposure: 1.06, contrast: 1.06, saturation: 1.14, vignette: 0.34, grain: 0.03, chroma: 0.2, glsl: PROJECTOR },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#ffe0a8' }],
  looks: { morning: {
    fog: { color: '#cfe0e8', near: 220, far: 1000, max: 0.6, heightFade: 0 }, sun: { dir: [-0.46, 0.46, 0.76], color: '#ffe2a8', intensity: 0.92, shadow: '#5f74b8', shadowStrength: 0.56 }, ambient: { sky: '#dff0ff', ground: '#c0a8a8', intensity: 0.54 },
    shade: { rimColor: '#fff2c8' }, ink: { color: '#2c2350' }, bloom: { strength: 0.4 }, grade: { exposure: 0.98, contrast: 1.08, saturation: 1.2, vignette: 0.16, grain: 0, chroma: 0 },
  } },
  wear: (c) => (c.finalT >= 0 ? 'morning' : ''), fade: 1.6,
};

export function paints(k: TrackKit): void {
  materials(k, BACK);
  k.mat('sky', { color: '#ffffff', scale: 1, shade: 'glow', emissive: 0, ink: 0, double: true, glsl: CLOTH });
  k.mat('doormat', { color: '#f0c98a', color2: '#b98a54', tex: 'sisal', surf: 'scratch', emissive: 0.22 });
  k.mat('net', { color: '#dfe8ff', scale: 1, double: true, ink: 0, glsl: 'vec2 c = abs(fract(vec2(uv.y + uv.x, uv.y - uv.x)*.5) - .5); float w = max(fwidth(uv.x), fwidth(uv.y)); if(min(c.x, c.y) > .055 + w*.35) discard;' });
  k.mat('beam', { color: '#ffd890', shade: 'holo', alpha: 0.16, double: true, ink: 0, glsl: 'alpha *= smoothstep(.0, .9, 1. - uv.y)*(1. - uWear.x*.8)*smoothstep(8., 40., distance(wpos, cameraPosition));' });
  k.mat('dawn', { color: '#fff2c4', shade: 'holo', alpha: 0.5, double: true, ink: 0, scale: 1, glsl: 'alpha *= uWear.x*(.55 + .45*sin(uv.x*1.7 + time*.4)*sin(uv.x*.6 - time*.3))*smoothstep(6., 40., distance(wpos, cameraPosition));' });
  k.mat('film', { color: '#2a2438', scale: 1, scroll: [0, 6], glsl: `float e = abs(uv.x), hole = step(1.15, e)*step(e, 1.5)*step(.42, fract(uv.y/1.1)); vec2 p = vec2(uv.x, mod(uv.y, 3.4) - 1.7); float pic = step(e, .95)*step(abs(p.y), 1.4); albedo = mix(albedo, ${lin('#ffd9a0')}, hole); albedo = mix(albedo, mix(${lin('#ff9f5c')}, ${lin('#7f5ab0')}, smoothstep(-1.4, 1.4, p.y)), pic); emissive = albedo*.55*max(hole, pic);`, double: true });
}
