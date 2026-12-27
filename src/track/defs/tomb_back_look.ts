// CURSE YOU LATER: the light, the paint, and what the front's own furniture says today. Something with ears sits in front of the sun; dawn all round the horizon, stars at noon, and the torches burn green.
import type { DeepPartial, Motion, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as P from './tomb_plan.ts';

const { F } = P;
/** The black sun hangs over the start straight, a little to the left; its light comes from higher up, or the shadows would be longer than the avenue. */
const SUN: V3 = [0.14, 0.24, -1], LIGHT: V3 = [0.34, 0.8, -0.62];
const unit = (v: V3): string => { const m = Math.hypot(...v); return `vec3(${v.map((x) => (x / m).toFixed(4)).join(', ')})`; };

const SKY = `
  float y = dir.y, br = (noise(vec2(atan(dir.z, dir.x)*6., y*22.)) - .5)*.03; vec3 c = mix(vec3(1., .43, .17), vec3(.60, .15, .25), smoothstep(-.02, .12, y + br)); // an eclipse has a sunset on every side
  c = mix(c, vec3(.17, .07, .28), smoothstep(.08, .3, y + br)); c = mix(c, vec3(.035, .025, .12), smoothstep(.26, .75, y + br)); c = mix(c, c.brg*vec3(.35, 1.15, .8), uWear.x*.75);
  { vec2 g = vec2(atan(dir.z, dir.x)*22.28, asin(clamp(y, -1., 1.))*22.); vec2 i = floor(g), f = fract(g) - .5; float h = hash21(i); vec2 o = (vec2(hash21(i + 7.), hash21(i + 13.)) - .5)*.6; c += vec3(1., .93, .75)*step(.8, h)*smoothstep(.1, .02, length(f - o))*smoothstep(.12, .3, y)*(.6 + .4*sin(time*2. + h*50.)); }
  vec3 D = ${unit(SUN)}, tx = normalize(cross(vec3(0., 1., 0.), D)), ty = cross(D, tx); if (dot(dir, D) > 0.) {
    vec2 q = vec2(dot(dir, tx), dot(dir, ty))/.105; float a = atan(q.x, q.y), r = length(q), d = r - 1.; for (float s = -1.; s < 2.; s += 2.) { vec2 e = q - vec2(s*.62, .72); e.x *= s; d = min(d, max(e.x*.95 + e.y*.42 - .3, max(-e.x*.75 + e.y*.62 - .22, -e.y - .3))); }
    float ray = .55 + .45*noise(vec2(a*5., time*.25)) + .3*noise(vec2(a*13., -time*.4)), g = max(d, 0.); vec3 gold = mix(vec3(1., .82, .5), vec3(.45, 1., .55), uWear.x);
    c += gold*(1.5*exp(-g*9.) + .55*ray*exp(-g*1.7) + .13*exp(-g*.45)); c = mix(c, vec3(.018, .008, .04), smoothstep(.015, -.015, d));
    float blink = smoothstep(.03, .09, abs(fract(time*.13) - .5)); vec2 e = vec2(abs(q.x) - .4, (q.y - .08)/max(.03, .62*blink)); float eye = smoothstep(.02, -.02, length(e*vec2(1., 1.)) - .23), slit = smoothstep(.0, .03, abs(e.x) - .035); c = mix(c, mix(vec3(1., .7, .15), vec3(.3, 1., .4), uWear.x)*1.1, eye*slit*.95); // and it looks back
  }
  return c;`;

export const ECLIPSE: DeepPartial<StyleSpec> = {
  sky: { top: '#161040', mid: '#d9664a', bottom: '#a04a4a', glsl: SKY },
  fog: { color: '#8a4a68', near: 240, far: 1300, max: 0.72 },
  sun: { dir: LIGHT, color: '#ffd2b0', intensity: 0.62, shadow: '#3a2a88', shadowStrength: 0.8 }, ambient: { sky: '#a48fe0', ground: '#9a5a6a', intensity: 0.5 },
  shade: { steps: 2, softness: 0.04, wobble: 0.18, hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.12, rim: 0.42, rimColor: '#ffb27a', ao: 0.6, brush: 0.8 },
  ink: { color: '#1d1030', width: 1.7, strength: 0.9, fadeNear: 110, fadeFar: 520 }, bloom: { strength: 0.55, threshold: 0.92, radius: 0.75 },
  grade: { exposure: 1.06, contrast: 1.06, saturation: 1.12, temperature: 0, vignette: 0.28, paper: 0.3, grain: 0.02 },
  ambientFx: [{ kind: 'glyphs', amount: 0.35, color: '#7dffb4' }, { kind: 'dust', amount: 0.5, color: '#ffc79a' }], wind: { dir: [0.4, 0, 1], strength: 0.9 },
  // the last lap: whatever sits in front of the sun has lost its patience
  looks: { wrath: { fog: { color: '#2f6a66' }, sun: { color: '#c8ffd0', intensity: 0.66, shadow: '#1f3a78' }, ambient: { sky: '#7fd0c0', ground: '#5a5a80' }, shade: { rimColor: '#7dffb4' } } }, wear: (c) => (c.finalT >= 0 ? 'wrath' : ''),
};

export function curseMats(k: TrackKit): void {
  // the road keeps a little of yesterday's sun
  k.mat('avenue', { tex: 'marble', color: '#ffe9c4', color2: '#e6bd8c', color3: '#b98263', scale: 9, glsl: `vec2 q = vec2(wpos.x*.045 + time*.42, wpos.z*.17 + wpos.x*.05); float v = noise(q)*.62 + noise(q*vec2(2.3, 2.7) + vec2(time*.5, 3.))*.38;
    albedo = mix(albedo, vec3(.72, .4, .27), smoothstep(.46, .64, v)*.72); emissive += albedo*vec3(.26, .17, .1);` });
  k.mat('dune', { tex: 'snow', color: '#c98f86', color2: '#95627c', scale: 13, surf: { type: 'rough', foot: 'sand' } });
  k.mat('flame', { color: '#7dffb0', emissive: 0.5, shade: 'glow', ink: 0, scale: 3.6, glsl: 'float h = uv.y + (noise(vec2(wpos.x*1.3 + wpos.z*1.3, wpos.y*.9 - time*5.)) - .5)*.55; albedo = mix(vec3(.8, 1., .62), mix(vec3(.12, .95, .45), vec3(0., .34, .36), smoothstep(.5, .95, h)), smoothstep(.2, .42, h));' });
  k.mat('beam', { color: '#b9b0ff', shade: 'holo', alpha: 0.3, emissive: 0.25, double: true, ink: 0, glsl: 'float f = abs(dot(n, normalize(cameraPosition - wpos))); alpha *= f*f*(.7 + .6*noise(vec2(wpos.x*.35 + wpos.z*.35, wpos.y*.12 + time*.25)));' });
  k.mat('eye', { color: '#9dff7a', emissive: 1, spec: 0.6 });
  k.mat('stare', { color: '#9dffa0', shade: 'holo', alpha: 0.26, emissive: 0.4, double: true, ink: 0, glsl: 'float f = abs(dot(n, normalize(cameraPosition - wpos))); alpha *= f*f*(.7 + .5*noise(vec2(wpos.x*.12 + time*.4, wpos.z*.12)));' });
  // the walls of the priests' passage: nobody has seen them for four thousand years, so they are as good as new
  k.mat('loft', { tex: 'hieroglyphs', color: '#8a3a4c', color2: '#ffd27a', color3: '#57c4b0', scale: 17, glsl: 'emissive += albedo*vec3(.4,.3,.22);' });
}

/** What the front says, and what it says today. */
const TEXTS: Record<string, string> = {
  'WHO WAKES THE CAT\nSHALL FEED THE CAT': 'YOU WOKE THE CAT.\nFEED THE CAT', 'BACK IN\n5 MINUTES': 'BACK IN\n4 MINUTES', 'NOT A DOOR': 'STILL NOT A DOOR',
  'KINDLY WALK ROUND.\nSHE LIKES TO BE ADMIRED': 'NO. THE OTHER WAY ROUND', 'NO. THE OTHER WAY ROUND': 'KINDLY WALK ROUND.\nHER OTHER SIDE IS NICE TOO',
  'NOW WEIGHING\n4,000,001\nTAKE A NUMBER': 'NOW WEIGHING\nYOU\nIT DOES NOT LOOK GOOD', 'PLEASE DO NOT TOUCH\nTHE GOLD.\nCATS EXEMPT': 'PLEASE PUT IT BACK.\nCATS\nNOT EXEMPT', 'NEXT 4000 YEARS': 'STILL ROLLING',
  'CARAVAN DELAYED:\nCAT ON THE ROAD': 'CARAVAN DELAYED:\nSAME CAT', 'FRESH FISH\nSINCE 2560 BC': 'FRESH FISH\nIN THE DARK, HALF PRICE',
};
const same = (a: V3 | undefined, b: V3): boolean => !!a && a.every((x, i) => Math.abs(x - b[i]) < 0.02);
/** The heart was too heavy (it had a golden mouse in it), and the scales have stayed that way. */
const HUNG = 0.6, sag = (t: number): number => HUNG + 0.025 * Math.sin(t * 1.3), SCALES = { x: -76, z: 259, half: 13, pivot: F + 25, pan: F + 3 };
const HANGING: Record<string, Motion> = {
  beam: (t, p, q) => { p.set(SCALES.x, SCALES.pivot, SCALES.z); q.set(0, 0, Math.sin(sag(t) / 2), Math.cos(sag(t) / 2)); },
  pan0: (t, p, q) => { p.set(SCALES.x + SCALES.half * Math.cos(sag(t)), SCALES.pan + SCALES.half * Math.sin(sag(t)), SCALES.z); q.identity(); },
  pan1: (t, p, q) => { p.set(SCALES.x - SCALES.half * Math.cos(sag(t)), SCALES.pan - SCALES.half * Math.sin(sag(t)) + 1, SCALES.z); q.identity(); },
};
/** Things of the front that would be in the way: jars, torches and the servants where the golden road climbs the east wall today; the water steps, where the balls of yarn roll. */
const GONE: V3[] = [[-88, F, 437], [-91.5, F, 448.5], [-95.8, F + 26, 461], [-95.8, F + 26, 499], [-95.8, 0, P.ROOM[1] - 0.5], [-34.2, F + 22, 398], [-63.4, F - 9.45, 257.1]];

/** Runs `build` while the kit changes what the front puts up. */
export function haunted(k: TrackKit, build: () => void): void {
  const own = { add: k.add, sign: k.sign, mover: k.mover, group: k.group, light: k.light, place: k.place }, free = (): boolean => k['moverIndex'] < 0;
  k.group = (o, fn) => { if (free() && GONE.some((g) => same(o.at, g))) return; own.group.call(k, free() && same(o.at, [-91.4, -1.2, -81.6]) ? { ...o, rot: 78 } : o, fn); }; // (the last one: "look on my works", for those who come from the start)
  k.add = (s, o) => (free() && same(o.at, [-63.4, F - 11.5, 268.2]) ? k : own.add.call(k, s, o));
  k.light = (at, color, o) => { if (at[0] < -92 && at[1] > F + 27 && at[2] > 440) return k; if (same(at, [-37.2, F + 24.4, 398])) return k; return own.light.call(k, at, color === '#ff9a44' ? '#5dffae' : color === '#54dff0' ? '#8f7dff' : color, o); };
  k.sign = (o) => own.sign.call(k, { ...o, text: o.text !== undefined ? TEXTS[o.text] ?? o.text : o.text });
  k.mover = (name, o) => own.mover.call(k, name, name in HANGING ? { ...o, motion: HANGING[name] } : o);
  try { build(); } finally { Object.assign(k, own); }
}
