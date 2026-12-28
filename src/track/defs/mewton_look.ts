// Planet Mewton, part 5: the paint box. Four worlds share one lap: coral dust under a violet sky, a cave that glows by itself, a laboratory in which
// somebody has just wiped everything, and the night side, where a striped giant comes up over the edge. On the last lap the sky joins in.
import { Vector3 } from 'three';
import { clamp01, smooth } from '../../core/math.ts';
import type { DeepPartial, Hex, StyleSpec, WearContext } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ease, IN, up, WEST } from './mewton_plan.ts';

export const CORAL = '#ff6f55', RUST = '#a8353c', PLUM = '#5b2a63', MINT = '#8ff5cf', CREAM = '#ffecd0', SUN = '#ffd23f', LILAC = '#b79bff', DEEP = '#2c2463', STEEL = '#aebbe0', WHITE = '#ffffff', CUKE = '#4fbf5a', ROSE = '#ff7fae';

/** Which light where on the lap (in units from the line), and how long one takes to walk into it. */
const STOPS: [s: number, look: string][] = [[-1, ''], [384, 'cave'], [628, 'lab'], [936, 'night'], [1262, '']];
const FADE = 30;
export function light(s: number, half: boolean): string | [string, string, number] {
  let i = 0; while (i < STOPS.length - 1 && s >= STOPS[i + 1][0]) i++;
  const u = i ? smooth(clamp01((s - STOPS[i][0]) / FADE)) : 1, name = (n: string): string => (n === '' && half ? 'light' : n); return i === 0 || u >= 1 ? name(STOPS[i][1]) : [name(STOPS[i - 1][1]), name(STOPS[i][1]), u];
}

/** Up is wherever the planet is not. The dome does not know that, so this paints it anew: the glow lies on the real edge of the world, stars come out where it is dark, and two things hang in the sky for good. */
const SKY = /* glsl */ `
  float far = max(length(cameraPosition), 1.); vec3 up = far > 60. ? cameraPosition/far : vec3(0., 1., 0.), sun = normalize(vec3(.35, .6, .72));
  float e = dot(dir, up), edge = -sqrt(max(0., 1. - pow(min(1., 118./far), 2.))), x = max(0., e - edge), day = smoothstep(-.45, .55, dot(up, sun)), half_ = uWear.w;
  vec3 zenith = mix(vec3(.075, .055, .20), vec3(.15, .095, .38), day), low = mix(vec3(.20, .16, .50), vec3(.86, .34, .50), day), rimc = mix(vec3(.34, .52, .92), vec3(1.05, .80, .58), day);
  zenith = mix(zenith, vec3(.05, .20, .34), half_); low = mix(low, vec3(.22, .72, .72), half_*day); rimc = mix(rimc, vec3(.95, 1.02, .66), half_*day);
  float soft = 1. - exp(-x*3.4), thin = 1. - exp(-x*13.); vec3 col = mix(low, zenith, soft); col = mix(rimc, col, thin);
  // a river of dust with colours in it
  float band = dot(dir, normalize(vec3(.62, .55, -.55))), cl = fbm3(dir*3.1 + 4.), cl2 = fbm3(dir*7.3 + 9.), river = smoothstep(.62, .0, abs(band + (cl - .47)*.9))*smoothstep(.28, .62, cl2*.6 + cl*.4);
  col += mix(vec3(.42, .12, .46), vec3(.10, .40, .52), smoothstep(.35, .62, cl2))*river*mix(.75, .30, day)*soft;
  // stars, everywhere: they hang in the cells of a grid
  for(int big = 0; big < 2; big++){ float K = big == 0 ? 74. : 19.; vec3 p = dir*K, id = floor(p); float h = hash31(id + float(big)*7.); if(h < (big == 0 ? .955 : .925)) continue; vec3 at = id + .5 + (vec3(fract(h*913.), fract(h*2129.), fract(h*4243.)) - .5)*.4, off = p - at; float r = fract(h*5857.), tw = .72 + .28*sin(time*(1. + 3.*r) + h*4000.), s;
    if(big == 0) s = smoothstep(.12 + .16*r, .03, length(off)); else { if(abs(length(at) - K) > .22) continue; vec3 a = normalize(cross(up, dir) + 1e-4), b = cross(a, dir); vec2 q = abs(vec2(dot(off, a), dot(off, b)))/(.10 + .12*r); s = smoothstep(1.05, .75, pow(q.x + 1e-4, .55) + pow(q.y + 1e-4, .55)) + .5*smoothstep(.5, .0, length(q)); }
    col += mix(vec3(1.1, .92, .8), vec3(.82, .95, 1.15), fract(h*3701.))*s*tw*mix(1., .55, day)*soft; }
  // the giant next door: it comes up over the night side
  { vec3 c = normalize(vec3(-.06, .24, -.97)), a = normalize(cross(vec3(.35, 1., .1), c)), b = cross(c, a); float z = dot(dir, c); vec2 q = vec2(dot(dir, a), dot(dir, b))/.30;
    if(z > 0.){ float r = length(q), aa = max(fwidth(r), .002); vec2 g = vec2(q.x, q.y*3.6 + q.x*.5); float rr = length(g), ringm = smoothstep(1.32, 1.36, rr)*smoothstep(2.15, 2.08, rr)*(.45 + .55*smoothstep(.2, .7, noise(vec2(rr*26., 3.))))*(1. - smoothstep(1.66, 1.68, rr)*smoothstep(1.76, 1.74, rr)); vec3 ringc = mix(vec3(1., .86, .66), vec3(.78, .62, .98), smoothstep(1.4, 2., rr));
      float front = step(0., q.y*3.6 + q.x*.5); if(r < 1. + aa){ float nz = sqrt(max(0., 1. - r*r)), lat = q.y/1.0, wob = .05*fbm(vec2(q.x*2.2 + time*.01, q.y*7.)), st = noise(vec2(3.7, (lat + wob)*8.5)); vec3 cc = mix(vec3(1., .56, .46), vec3(1., .87, .66), smoothstep(.3, .55, st)); cc = mix(cc, vec3(.62, .30, .66), smoothstep(.62, .78, noise(vec2(9.1, (lat + wob)*5.)))); vec2 eye = (q - vec2(.30, -.30))/vec2(.24, .15); float ey = length(vec2(eye.x, eye.y + .22*eye.x*eye.x)); cc = mix(cc, vec3(.42, .16, .42), smoothstep(1.20, 1.12, ey)); cc = mix(cc, mix(vec3(.72, 1., .42), vec3(.20, .78, .62), smoothstep(.2, 1., ey)), smoothstep(1.02, .94, ey)); cc = mix(cc, vec3(.16, .05, .22), smoothstep(1., .8, length(eye/vec2(.22, .86)))); cc = mix(cc, vec3(1.1), smoothstep(1., .7, length((eye - vec2(-.30, .34))/vec2(.13, .20))));
        float lit = smoothstep(-.25, .55, dot(normalize(vec3(q, nz)), normalize(vec3(.55, .45, .55)))); cc *= mix(vec3(.30, .20, .46), vec3(1.05), lit); cc = mix(cc, cc*vec3(.62, .52, .72), smoothstep(.06, .0, abs(rr - 1.7) - .3)*(1. - front)*.0); col = mix(col, cc, smoothstep(1. + aa, 1. - aa, r)*smoothstep(.0, .12, x)); }
      if(r > 1. || front < .5) col = mix(col, ringc, ringm*.82*smoothstep(.0, .12, x)); } }
  // the sun is small up here, and has rays like in a picture book
  { float d = acos(clamp(dot(dir, sun), -1., 1.)); vec3 a = normalize(cross(vec3(0., 1., 0.), sun)), b = cross(sun, a); float an = atan(dot(dir, b), dot(dir, a)), ray = .5 + .5*cos(an*12. + time*.12); col += vec3(1., .74, .42)*(.42*exp(-d*7.) + .30*ray*smoothstep(.24, .09, d)); col = mix(col, vec3(1.25, 1.12, .86), smoothstep(.078, .070, d)); }
  return mix(base, col, clamp(1. - uWear.x*step(far, 116.), 0., 1.));`;

const inside = (o: { fog: Hex; near: number; far: number; max?: number; sky: Hex; ground: Hex; amb: number; key: Hex; keyI: number; rim: Hex; sat?: number; vig?: number; temp?: number; expo?: number; ink?: Hex }): DeepPartial<StyleSpec> => ({
  sky: { top: o.fog, mid: o.fog, bottom: o.fog }, fog: { color: o.fog, near: o.near, far: o.far, max: o.max ?? 0.9 }, sun: { color: o.key, intensity: o.keyI, shadow: o.ground, shadowStrength: 0.12 }, ambient: { sky: o.sky, ground: o.ground, intensity: o.amb }, shade: { rimColor: o.rim }, ink: { color: o.ink ?? '#2a1846' }, grade: { saturation: o.sat ?? 1.1, vignette: o.vig ?? 0.3, temperature: o.temp ?? 0, exposure: o.expo ?? 1 },
});
export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#33206e', mid: '#c25a80', bottom: '#33206e', glsl: SKY },
  fog: { color: '#c8557a', near: 90, far: 480, max: 0.3 },
  sun: { dir: [0.35, 0.6, 0.72], color: '#ffe4bc', intensity: 0.98, shadow: '#4e2684', shadowStrength: 0.7 },
  ambient: { sky: '#b49aff', ground: '#d87c98', intensity: 0.62 },
  shade: { steps: 3, softness: 0.1, wobble: 0.3, hatch: 'halftone', hatchScale: 5, hatchStrength: 0.12, rim: 0.4, rimColor: '#ffd9c0', ao: 0.5, brush: 0.55 },
  ink: { color: '#33164a', width: 1.7, strength: 0.9, wobble: 0.5, fadeNear: 70, fadeFar: 300 },
  bloom: { strength: 0.62, threshold: 0.86, radius: 0.7 },
  grade: { exposure: 0.98, contrast: 1.12, saturation: 1.16, temperature: 0.03, vignette: 0.24, paper: 0.14, grain: 0.03 },
  looks: {
    cave: inside({ fog: '#2a1f66', near: 40, far: 230, sky: '#b6a6ff', ground: '#6a3fa0', amb: 0.78, key: '#cfd6ff', keyI: 0.34, rim: '#8ff5cf', vig: 0.36, temp: -0.02 }),
    lab: inside({ fog: '#b8dcf0', near: 90, far: 520, max: 0.5, sky: '#e6f0ff', ground: '#a894e0', amb: 0.62, key: '#fff4e4', keyI: 0.42, rim: '#ffffff', sat: 1.16, vig: 0.2, expo: 0.95, ink: '#3a2a6a' }),
    night: { fog: { color: '#3c3f9a', near: 60, far: 420, max: 0.5 }, sun: { color: '#c8d0ff', intensity: 0.5, shadow: '#2c2470', shadowStrength: 0.4 }, ambient: { sky: '#a9b6ff', ground: '#7a4fa8', intensity: 0.92 }, shade: { rimColor: '#9fd8ff' }, grade: { temperature: -0.04, saturation: 1.16, vignette: 0.3 } },
    light: { sky: { top: '#0f4a5e' }, fog: { color: '#4fb0b8', near: 60, far: 420, max: 0.44 }, sun: { color: '#ffe0b0', intensity: 0.94, shadow: '#1f4a86' }, ambient: { sky: '#8fd8d0', ground: '#e88fae', intensity: 0.62 }, shade: { rimColor: '#d8ffe8' }, grade: { saturation: 1.2 } },
  },
  wear: (c: WearContext) => light(c.s, c.finalT >= 0),
  fade: 1.6,
  ambientFx: [{ kind: 'dust', amount: 0.8, color: '#ffd0a8', look: '' }, { kind: 'fireflies', amount: 0.9, color: '#8ff5cf', look: 'cave' }, { kind: 'stars', amount: 0.5, color: '#cfe0ff', look: 'night' }, { kind: 'stars', amount: 0.9, color: '#ffffff', look: 'light' }],
};

/** A little light of its own, for whatever has to be seen in the dark. */
const lamp = (x: number): string => `emissive += albedo*${x.toFixed(2)};`;
const vec = (v: Vector3): string => `vec3(${v.toArray().map((x) => x.toFixed(4)).join(', ')})`;
/** Paw prints down the middle of a road: everybody has come this way. */
const paws = (ink: string, S: number, strength: number): string => `{ vec2 q = uv*${S.toFixed(1)}; float near = smoothstep(.55, .06, fwidth(q.x) + fwidth(q.y)), i = floor(q.y/3.1); vec2 c = vec2(q.x - (fract(i*.5)*4. - 1.)*.62 - 1.7*sin(i*.17), mod(q.y, 3.1) - 1.6)/.62; float d = length(c*vec2(1., 1.25)) - .68; for (int j = 0; j < 4; j++) { float a = float(j)*.52 - .78; d = min(d, length(c - vec2(sin(a)*1.25, cos(a)*1.25)) - .3); } albedo = mix(albedo, albedo*${ink}, ${strength.toFixed(2)}*smoothstep(.1, -.1, d)*near); }`;
/** Dashes along the middle of a road. */
const dashes = (c: string, half: number, long: number, glow = 0): string => `{ float d = smoothstep(${half.toFixed(2)}, ${(half - 0.05).toFixed(2)}, abs(uv.x))*step(fract(uv.y/${long.toFixed(1)}), .5); albedo = mix(albedo, ${c}, d); emissive += ${c}*d*${glow.toFixed(2)}; }`;

/** `back` = one runs through the core the other way: its arrows turn round, and are only on the side of the road (on the front one can come down the far wall as well). */
export function paints(k: TrackKit, back = false): void {
  // ---- outdoors. Everything here knows how high it is above the ball: layers in the slopes, pale crests, and a dark seam where it is deep
  k.mat('dust', { color: '#ff7257', surf: 'rough', foot: 'sand', glsl: `float h = length(wpos) - 120., s = noise3(wpos*.07), t = noise3(wpos*.31); vec3 u = normalize(wpos); float steep = 1. - abs(dot(normalize(n), u)); float layer = fract((h + s*2.4)/2.6), id = floor((h + s*2.4)/2.6);
    albedo *= mix(vec3(.86, .72, .82), vec3(1.05, 1.04, .98), smoothstep(-3., 5., h + s*3.)); albedo = mix(albedo, albedo*mix(vec3(.74, .55, .72), vec3(1.0, .90, .86), hash11(id + 30.)), smoothstep(.06, .22, steep)); albedo = mix(albedo, vec3(1., .72, .50), smoothstep(.54, .72, t*.55 + s*.45)*.5);
    float rip = sin(dot(wpos, vec3(.9, .35, .8))*1.35 + s*16.); albedo *= 1. + .05*smoothstep(.5, .95, rip)*smoothstep(.25, .0, steep); vec3 g = wpos*.55; float peb = hash31(floor(g)); vec3 f = fract(g) - .5; albedo = mix(albedo, albedo*.72, step(.93, peb)*smoothstep(.30, .22, length(f))); albedo = mix(albedo, vec3(.30, .16, .48), smoothstep(-5.5, -10., h)*.6);` });
  k.mat('milk', { color: '#fff4ee', shade: 'water', glsl: lamp(0.12) });
  k.mat('lane', { color: CREAM, foot: 'sand', glsl: `float g = noise(uv*vec2(.8, .25))*.6 + noise(uv*2.7)*.4; albedo *= mix(vec3(.93, .80, .74), vec3(1.03, 1.01, .97), smoothstep(.28, .6, g)); float ed = abs(uv.x); albedo = mix(albedo, vec3(1., .62, .48), smoothstep(5.4, 9.4, ed + 2.6*noise(uv*.5))*.55); { float near = smoothstep(.5, .1, fwidth(uv.x)*3.); albedo *= 1. - .13*near*smoothstep(4.6, 5.6, ed + .5*sin(uv.y*.7))*smoothstep(.1, .8, sin((ed + .35*sin(uv.y*.7))*8.)); } { vec2 p = uv/vec2(5.6, 7.4), id = floor(p); float h = hash21(id + 3.); vec2 c = (fract(p) - .5)*vec2(5.6, 7.4) - (vec2(fract(h*57.), fract(h*131.)) - .5)*2.4; float r = .45 + 1.25*fract(h*17.)*fract(h*17.), x = length(c)/r, on = step(.42, h); albedo = mix(albedo, albedo*mix(vec3(.84, .60, .62), vec3(1.0, .84, .80), smoothstep(-.8, .8, (c.y - c.x)/r)), on*smoothstep(1., .9, x)); albedo = mix(albedo, vec3(1., .97, .90), on*.8*smoothstep(.94, 1.02, x)*smoothstep(1.24, 1.12, x)); } ${paws('vec3(.90, .55, .50)', 1, 0.5)} float z = fract(uv.y/22.); vec2 q = vec2(uv.x, (z - .5)*22.); float ch = abs(q.y - 3. + abs(q.x)*.75) - .55; albedo = mix(albedo, vec3(.38, .86, .74), smoothstep(.1, -.1, ch)*step(abs(q.x), 3.4)*.75);` });
  k.mat('lane2', { color: '#4a4694', foot: 'stone', glsl: `float g = noise(uv*vec2(.7, .22))*.6 + noise(uv*3.1)*.4; albedo *= mix(.82, 1.16, smoothstep(.28, .62, g)); vec2 c = fract(vec2(uv.x/4.2 + .5, uv.y/4.2)); float j = min(min(c.x, 1. - c.x), min(c.y, 1. - c.y)); albedo *= mix(.72, 1., smoothstep(.0, .025, j)); ${dashes('vec3(1., .82, .30)', 0.32, 9, 0.7)} { vec2 q = vec2(abs(uv.x) - 7., mod(uv.y, 5.) - 2.5); float d = length(q), on = step(.5, fract(time*1.1 - uv.y/40.)); vec3 lc = mix(vec3(.25, .72, .95), vec3(.62, 1., .84), on); albedo = mix(albedo, lc, smoothstep(.42, .34, d)); emissive += lc*smoothstep(.42, .34, d)*(.5 + 1.1*on); } ${lamp(0.18)}` });
  k.mat('kerb', { color: WHITE, glsl: `float b = step(fract(uv.y/4.4), .5); albedo = mix(vec3(1., .97, .90), vec3(.30, .84, .70), b); ${lamp(0.1)}` });
  k.mat('bank', { color: '#c04a4c', glsl: 'float h = length(wpos) - 120. + noise3(wpos*.12)*1.6; albedo *= mix(vec3(.72, .56, .80), vec3(1.05, .98, .92), hash11(floor(h/.9) + 9.));' });
  k.mat('litter', { color: '#dfe4ee', surf: 'soft', foot: 'sand', glsl: `vec3 g = wpos*1.7; float h = hash31(floor(g)), h2 = hash31(floor(wpos*3.1) + 5.); albedo *= .86 + .22*h; float r = uv.x, rake = sin(uv.x*2.6 + .5*sin(uv.y*3.)); albedo *= 1. - .16*smoothstep(.3, .9, rake); albedo = mix(albedo, vec3(.40, .62, 1.), step(.955, h2)); emissive += vec3(.4, .7, 1.)*step(.985, h2)*.5;` });
  k.mat('cheese', { color: '#ffd45a', foot: 'carpet', glsl: `vec3 q = wpos*.16; vec3 id = floor(q); float d = 9., rr = 0.; for (int i = 0; i < 8; i++) { vec3 o = vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1)) , c = id + o; float h = hash31(c); vec3 p = c + (vec3(h, fract(h*57.), fract(h*131.)) - .5)*.7; float r = .22 + .30*fract(h*17.), x = length(q - p)/r; if (x < d) { d = x; rr = r; } } albedo = mix(albedo, vec3(.86, .52, .16), smoothstep(1., .86, d)); albedo = mix(albedo, vec3(1., .94, .60), smoothstep(1.16, 1.02, d)*smoothstep(.96, 1.02, d)); ${lamp(0.22)}` });
  // ---- things. White, and tinted wherever they are used
  k.mat('paint', { color: WHITE }); k.mat('gloss', { color: WHITE, spec: 0.8, foot: 'metal' }); k.mat('glow', { color: WHITE, ink: 0.4, glsl: 'emissive += albedo*.95;' });
  k.mat('blink', { color: WHITE, ink: 0.4, glsl: 'float on = step(.5, fract(time*1.3 + hash31(floor(wpos*.4))*3.)); emissive += albedo*mix(.2, 1.5, on); albedo *= mix(.7, 1., on);' });
  k.mat('leaf', { color: WHITE, sway: 0.05, glsl: `float g = noise3(wpos*.5); albedo *= mix(vec3(.70, .62, .92), vec3(1.10, 1.06, .96), smoothstep(.3, .65, g)); vec3 v = normalize(cameraPosition - wpos); emissive += albedo*pow(1. - abs(dot(n, v)), 3.)*.5;` });
  k.mat('glassy', { color: '#dff6ff', shade: 'glass', alpha: 0.2, double: true, ink: 0.7, surf: 'slick' }); k.mat('beam', { color: '#c8ffe0', shade: 'holo', alpha: 0.24, double: true, ink: 0, glsl: 'alpha *= .55 + .45*sin(uv.y*1.4 - time*5.);' });
  k.mat('sisal', { tex: 'sisal', color: '#f0c486', color2: '#c08a52', surf: 'scratch', glsl: lamp(0.12) });
  // ---- the cavern
  k.mat('cavefloor', { color: '#6a4fb8', foot: 'stone', glsl: `float a = noise3(wpos*.16), b = noise3(wpos*.6); albedo *= mix(vec3(.62, .58, .84), vec3(1.14, 1.04, 1.06), smoothstep(.3, .66, a*.65 + b*.35)); float v = abs(noise3(wpos*.22 + 7.) - .5); albedo = mix(albedo, vec3(.36, .88, .86), smoothstep(.035, .0, v)*.8); emissive += vec3(.16, .62, .62)*smoothstep(.03, .0, v)*(.7 + .3*sin(time*1.6 + wpos.y*.12)); ${lamp(0.16)}` });
  k.mat('caveroof', { color: '#4a3796', foot: 'stone', glsl: `float a = noise3(wpos*.12), b = noise3(wpos*.5), l = length(wpos) + a*5.; albedo *= mix(vec3(.66, .60, .92), vec3(1.16, 1., 1.12), smoothstep(.3, .66, a*.6 + b*.4)); albedo *= mix(.80, 1.12, hash11(floor(l/3.1))); vec3 c = floor(wpos*.75); float h = hash31(c); vec3 f = fract(wpos*.75) - .5; emissive += mix(vec3(.5, 1., .85), vec3(1., .6, .9), fract(h*31.))*step(.972, h)*smoothstep(.32, .05, length(f))*(.5 + .5*sin(time*1.7 + h*90.)); ${lamp(0.18)}` });
  k.mat('ledge', { color: '#e6dcff', foot: 'stone', glsl: `float g = noise(uv*vec2(.6, .3))*.6 + noise(uv*2.6)*.4; albedo *= mix(vec3(.80, .74, .96), vec3(1.04, 1.02, 1.), smoothstep(.28, .62, g)); ${paws('vec3(.62, .50, .86)', 1, 0.5)} { vec2 q = vec2(uv.x, (fract(uv.y/22.) - .5)*22.); float d = min(abs(abs(uv.x) - 7.) - .34, max(abs(q.y - 3. + abs(q.x)*.75) - .55, abs(q.x) - 3.4)), l = smoothstep(.05, -.05, d); vec3 c = vec3(.40, 1., .84); albedo = mix(albedo, c, l); emissive += c*l*(.60 + .35*sin(uv.y*.25 - time*4.)); } ${lamp(0.2)}` });
  // what shows the way in the dark: a slow light runs along it, the way one has to go
  k.mat('rib', { color: WHITE, ink: 0.4, glsl: `emissive += albedo*(.70 + .45*sin(17.*atan(dot(wpos, ${vec(up(90, 0))}), dot(wpos, ${vec(up(0, 0))})) ${back ? '+' : '-'} time*7.));` });
  k.mat('crystal', { color: WHITE, spec: 0.9, surf: 'slick', glsl: 'vec3 v = normalize(cameraPosition - wpos); float f = pow(1. - abs(dot(normalize(n), v)), 1.6), st = noise3(wpos*vec3(.9, .25, .9)); emissive += albedo*(.30 + .75*f + .14*smoothstep(.55, .7, st)); albedo = mix(albedo, vec3(1.), .12*smoothstep(.55, .7, st));' });
  k.mat('tuberock', { color: '#7f63cf', foot: 'stone', glsl: `float a = noise3(wpos*.2), b = noise3(wpos*.7), y = fract(uv.y/16.); albedo *= mix(vec3(.66, .58, .86), vec3(1.12, 1.04, 1.06), smoothstep(.3, .66, a*.6 + b*.4)); { float cr = abs(noise3(wpos*.45 + 3.) - .5); albedo *= mix(.55, 1., smoothstep(.0, .05, cr)); float gem = hash31(floor(wpos*1.1)); emissive += mix(vec3(.4, 1., .85), vec3(1., .55, .85), fract(gem*37.))*step(.965, gem)*smoothstep(.34, .1, length(fract(wpos*1.1) - .5)); } float ring = smoothstep(.05, .0, abs(y - .5) - .02); albedo = mix(albedo, vec3(.45, 1., .86), ring*.8); emissive += vec3(.3, 1., .8)*ring*step(.5, fract(time*1.2 - uv.y/64.)); ${lamp(0.2)}` });
  // the flesh of the world is apple: warm, with pale streaks that all point to the core
  k.mat('corewall', { color: '#ffb84a', foot: 'dirt', glsl: `float a = noise(vec2(uv.x*.9, uv.y*.07)), b = noise(vec2(uv.x*2.6, uv.y*.2)); albedo *= mix(vec3(.98, .66, .44), vec3(1.05, 1.04, .92), smoothstep(.3, .66, a*.6 + b*.4)); float sp = smoothstep(.86, .93, noise(uv*vec2(1.7, .9))); albedo = mix(albedo, vec3(1., .95, .75), sp*.45); emissive += albedo*(.30 + .16*sin(time*2.2 - uv.y*.12)); { float d = ${back ? '' : '-'}dot(wpos, ${vec(IN)}), x = abs(dot(wpos, ${vec(new Vector3().crossVectors(IN, WEST).normalize())})), on = ${back ? `step(0., dot(wpos, ${vec(WEST)}))` : '1.'}, ch = fract((d + x*.75)/9. - time*1.1), l = on*max(smoothstep(.02, .06, ch)*smoothstep(.30, .26, ch)*step(x, 3.4), smoothstep(.34, .28, abs(x - 7.2))); vec3 c = vec3(.34, .96, .80); albedo = mix(albedo, c, l*.92); emissive += c*l*.12; }` });
  // ---- the Department
  const PANEL = `{ vec2 q = vec2(uv.x/7.2, uv.y/7.2), c = fract(q); float j = min(min(c.x, 1. - c.x), min(c.y, 1. - c.y)), h = hash21(floor(q)); albedo *= mix(.62, 1., smoothstep(.0, .022, j)); albedo *= mix(vec3(.80, .86, .98), vec3(1.), h); vec2 b = abs(c - .5) - .40; float bolt = length(b); albedo *= mix(.7, 1., smoothstep(.018, .028, bolt)); if (h > .82) { float v = step(.5, fract(c.y*9.)); float in_ = step(max(abs(c.x - .5), abs(c.y - .5)), .27); albedo *= mix(1., mix(.62, .92, v), in_); } }`;
  k.mat('tubetech', { color: '#e8f1fa', spec: 0.4, foot: 'metal', glsl: `${PANEL} float y = fract(uv.y/14.), r = smoothstep(.055, .045, abs(y - .5)), on = smoothstep(.0, .3, sin(time*5. - uv.y*.22)); vec3 c = mix(vec3(1., .44, .62), vec3(.36, .92, .84), step(.5, fract(uv.y/28.))); albedo = mix(albedo, c, r); emissive += c*r*(.25 + .7*on); ${lamp(0.06)}` });
  k.mat('floor', { color: '#f3f7fd', spec: 0.35, foot: 'tile', glsl: `${PANEL} { vec2 q = vec2(abs(uv.x) - 5.6, uv.y); float d = abs(q.x) - .3; vec3 c = mix(vec3(.30, .84, .74), vec3(1., .52, .60), step(.5, fract(uv.y/12. - .0))); albedo = mix(albedo, c, smoothstep(.04, -.04, d)); } ${lamp(0.12)}${back ? ' albedo *= 1. - .30*(uWear.z + uWear.w);' : ''}` });
  k.mat('tiles', { color: '#e6eef8', spec: 0.3, foot: 'tile', surf: 'road', glsl: `vec2 g = vec2(uv.x, uv.y)/3.6, i = floor(g), c = fract(g); float j = min(min(c.x, 1. - c.x), min(c.y, 1. - c.y)), ch = mod(i.x + i.y, 2.); albedo = mix(albedo, vec3(.62, .90, .86), ch*.75); albedo *= mix(.84, 1., smoothstep(.0, .03, j)); ${lamp(0.1)}` });
  k.mat('duct', { color: '#c4cfe6', spec: 0.6, foot: 'metal', glsl: `float y = fract(uv.y/5.); albedo *= mix(.72, 1., smoothstep(.0, .05, min(y, 1. - y))); albedo *= .92 + .12*noise(uv*vec2(.7, .1)); ${lamp(0.16)}` });
  k.mat('felt', { color: '#ff9f6e', surf: { type: 'soft', foot: 'carpet' }, glsl: `float g = noise(uv*3.), w = fract(uv.y/6. - time*.9); albedo *= mix(vec3(.80, .66, .72), vec3(1.05), smoothstep(.3, .65, g)); vec2 q = vec2(uv.x, (w - .5)*6.); float ch = abs(abs(q.y + abs(fract(uv.x/8.48 + .5) - .5)*6. - 1.5) - .0) - .3; albedo = mix(albedo, vec3(1., .93, .74), smoothstep(.1, -.1, ch)*.7); ${lamp(0.25)}` });
  k.mat('belt', { tex: 'arrows', color: '#ff7f9c', color2: '#ffe3ea', scale: 6, scroll: [0, -1.5], foot: 'cloth', glsl: lamp(0.16) });
  k.mat('beltback', { tex: 'arrows', color: '#8a7ae8', color2: '#e6e0ff', scale: 6, scroll: [0, -1.3], foot: 'cloth', glsl: lamp(0.16) });
  k.mat('scan', { color: '#7dffd6', shade: 'holo', alpha: 0.3, double: true, ink: 0, glsl: 'float y = fract(uv.y*.5 - time*1.2); alpha *= .25 + 1.3*smoothstep(.12, .0, abs(y - .5)); emissive += albedo*.5;' });
}
