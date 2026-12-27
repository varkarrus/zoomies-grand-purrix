// Getaway Cat: the dawn. The same print pulled again with other inks: peach and salmon where it was indigo, a red sun next to the mountain with the ears, the big moon pale and on its way to bed.
// The one look, `alarm`, is the last lap: the sun is up, the lanterns are lit, and the shadows behind the paper have noticed.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { MAT, SHADOWS } from './dojo_kit.ts';
import { lin } from './dojo_look.ts';

/** Seen from the start line (which now faces the garden) the sun stands to the right of the mountain; the light comes from a little higher, or the shadows would be longer than the courtyard. */
const SUN: V3 = [0.4, 0.17, -1], LIGHT: V3 = [0.5, 0.62, -0.86], MOON: V3 = [-0.42, 0.3, 1];
const unit = (v: V3): string => { const m = Math.hypot(...v); return `vec3(${v.map((x) => (x / m).toFixed(4)).join(', ')})`; };

const SKY = `
  float an = atan(dir.z, dir.x), y = dir.y, br = (fbm(vec2(dir.x*3. + dir.z*2., y*14. + dir.z*3.)) - .5)*.035; vec3 c; // whatever goes round uses whole numbers of turns: no seam
  vec3 S = normalize(${unit(SUN)} + vec3(0., .1*uWear.x, 0.)); float a = acos(clamp(dot(dir, S), -1., 1.)), near = smoothstep(-.35, 1., dot(dir, S));
  // bokashi: gold and salmon at the horizon, rose, lilac, and what is left of the night along the top edge
  c = mix(mix(${lin('#f7c4a4')}, ${lin('#ffd38c')}, near), mix(${lin('#e9a3a6')}, ${lin('#f79b7a')}, near), smoothstep(-.02, .13, y + br)); c = mix(c, ${lin('#c79ac6')}, smoothstep(.10, .34, y + br)); c = mix(c, ${lin('#7f8fd0')}, smoothstep(.28, .62, y + br)); c = mix(c, ${lin('#4a63b4')}, smoothstep(.62, .95, y + br));
  c = mix(c, c*vec3(1.1, .98, .8) + vec3(.05, .025, 0.), uWear.x);
  c += ${lin('#ffb765')}*(.5*exp(-max(a - .19, 0.)*7.) + .16*exp(-max(a - .19, 0.)*2.2)); c = mix(c, mix(${lin('#f2542f')}, ${lin('#ffb03c')}, smoothstep(-.16, .2, y - S.y))*1.15, smoothstep(.1915, .1885, a));
  // the moon has been up all night, and it shows
  { vec3 D = ${unit(MOON)}, tx = normalize(cross(vec3(0., 1., 0.), D)), ty = cross(D, tx); vec2 q = vec2(dot(dir, tx), dot(dir, ty))/.2; if (dot(dir, D) > 0.) { float r = length(q), d = length((q - vec2(0., -.2))*vec2(1., 1.22)) - .27; for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; d = min(d, length(q - vec2(f*.25, .3 - .09*f*f)) - .135); } c = mix(c, mix(${lin('#fbe6dc')}, ${lin('#efc9c6')}, smoothstep(.02, -.03, d)), smoothstep(1., .985, r)*.7); } }
  // far hills, each paler than the one before it; the sacred mountain stands over the garden
  for (int i = 0; i < 3; i++) {
    float f = float(i), K = 3. + 2.*f, x = an*K + f*2.3, h = .085 - .026*f + (.034 - .006*f)*sin(x) + .016*sin(an*(2.*K + 1.) + 1. + f*5.) + .006*sin(an*7.*K + f);
    if (i == 0) { float X = an + 1.62, s = abs(X); float fuji = .245 - .52*pow(s, .78)*(1. + .25*s); vec2 e = vec2(s - .036, y - .232); float ear = max(e.y - .040 + abs(e.x + .001)*2.1, -.06 - e.y); float m = max(smoothstep(.003, -.003, y - min(fuji, .228 + .004*sin(X*160.))), smoothstep(.003, -.003, ear)); float snow = smoothstep(-.004, .004, y - .165 - .012*abs(sin(X*46.)) - .008*sin(X*21.)), lit = smoothstep(-.012, .012, X + .02*sin(y*60.)); vec3 k = mix(mix(${lin('#d99a9f')}, ${lin('#8a6fae')}, smoothstep(.0, .2, y)), mix(${lin('#d9c3dc')}, ${lin('#fff0dc')}, lit), snow); c = mix(c, k, m); }
    float w = smoothstep(.002, -.002, y - h); c = mix(c, mix(${lin('#f3b79c')}, mix(${lin('#b987ac')}, ${lin('#8c74ad')}, f*.5), smoothstep(-.03, h, y)), w);
  }
  // mist in bars, stepped like the gold clouds on old screens: flat, with a lighter upper edge
  float t = time*.0011;
  for (int i = 0; i < 4; i++) {
    float f = float(i), y0 = .055 + f*.105 + (f > 2. ? .05 : 0.), N = 5. + 2.*mod(f, 2.); float u = (an + 3.14159)/6.28318*N + f*.37 + t*(1. + f*.6), id = mod(floor(u), N), fx = fract(u) - .5; float d = 1e3;
    for (int j = 0; j < 4; j++) { float g = float(j), h1 = hash21(vec2(id + f*17., g + 3.)), h2 = hash21(vec2(id + f*31., g + 11.)); if (g > 1. + 2.6*hash21(vec2(id, f + 5.))) continue; float L = (.10 + .19*h1)*(g < 1. ? 1.25 : 1.), xo = (h2 - .5)*.26, r = .0125 + .003*h1; vec2 p = vec2((fx - xo)*6.28318/N, y - y0 - (g - 1.)*.0245); d = min(d, length(vec2(max(abs(p.x) - L*6.28318/N, 0.), p.y)) - r); }
    if (hash21(vec2(id, f*3. + 1.)) > .74 - .1*f) d = 1e3; vec3 k = mix(mix(${lin('#e8a8a8')}, ${lin('#ffeadb')}, smoothstep(-.028, .03, y - y0)), mix(${lin('#ff9f63')}, ${lin('#fff0c2')}, smoothstep(-.028, .03, y - y0)), near*near*.9);
    c = mix(c, k, smoothstep(.0012, -.0012, d)*(.92 - .1*f)); c = mix(c, ${lin('#a4688f')}, smoothstep(.0022, .0008, abs(d + .0006))*.4);
  }
  // below the horizon: a sea of mist
  if (y < .02) { float w = sin(an*9. + 3.*sin(an*4.))*.006; c = mix(c, mix(${lin('#ffd9b8')}, ${lin('#c58fae')}, smoothstep(.0, -.42, y)), smoothstep(.012, -.012, y - w)); }
  return c;`;

export const DAWN: DeepPartial<StyleSpec> = {
  sky: { top: '#4a63b4', mid: '#e9a3a6', bottom: '#f3b79c', stars: { amount: 0 }, glsl: SKY },
  fog: { color: '#f0b6a6', near: 170, far: 980, max: 0.7 },
  sun: { dir: LIGHT, color: '#ffd9a6', intensity: 0.88, shadow: '#5a4a92', shadowStrength: 0.62 }, ambient: { sky: '#f0c4cc', ground: '#b487a4', intensity: 0.5 },
  shade: { hatch: 'woodgrain', hatchStrength: 0.26, brush: 0.6, rim: 0.4, rimColor: '#ffd9a0' }, ink: { color: '#3a1e42', width: 2.1, strength: 1 }, bloom: { strength: 0.36, threshold: 0.96, radius: 0.7 },
  grade: { exposure: 1, contrast: 1.07, saturation: 1.08, vignette: 0.2, paper: 0.55 }, ambientFx: [{ kind: 'petals', amount: 0.7, color: '#ffd0c4' }],
  looks: { alarm: { sun: { color: '#ffc470', intensity: 1.02, shadow: '#6a3a7c' }, fog: { color: '#f7a878' }, ambient: { sky: '#f7c09c', ground: '#b8707c' }, grade: { contrast: 1.08, saturation: 1.12 } } }, wear: (c) => (c.finalT >= 0 ? 'alarm' : ''),
};

/** Behind the paper: on the first laps the night watch, asleep in a row. On the last they run along, the same way you do. */
const NOTICED = `
  float awake = 0., asleep = 0.;
  { float x0 = floor((wpos.x + 5.5)/11.), h = hash21(vec2(x0, 7.)); vec2 p = vec2(mod(wpos.x + 5.5, 11.) - 5.5 + 1.4*(h - .5), wpos.y - 4.3)/(1.75 + .35*h); if (h > .5) p.x = -p.x; float b = 1. + .05*sin(time*1.6 + h*9.);
    float d = (length((p - vec2(0., .55))/vec2(1.45, .85*b)) - 1.)*.7; d = min(d, length(p - vec2(1.12, .62)) - .55); vec2 e = p - vec2(1.12, 1.02); d = min(d, max(abs(abs(e.x) - .32) + e.y*.45 - .3, -e.y)); vec2 q = p - vec2(1.8, 1.7 + .5*fract(time*.25 + h)); float z = min(min(abs(q.y - .22), abs(q.y + .22)), abs(q.x - q.y)*.7) - .05; d = min(d, max(z, max(abs(q.x), abs(q.y)) - .27));
    asleep = smoothstep(.05, -.03, max(d, -p.y))*step(${MAT.x1.toFixed(1)}, wpos.x)*step(wpos.x, ${(MAT.x0 + 4).toFixed(1)}); }
  { ${SHADOWS.replace('wpos.x + 30.*time', 'wpos.x - 30.*time').replace('vec2(-x, ', 'vec2(x, ').replace(/\n {2}albedo = [^\n]*$/, '')}
    awake = dark; }
  float seen = mix(asleep, awake, smoothstep(.3, .7, uWear.x)); albedo = mix(albedo, vec3(.035, .025, .07), seen*.96); emissive *= 1. - .98*seen;`;
if (!NOTICED.includes('- 30.*time') || !NOTICED.includes('vec2(x, ')) throw new Error('dojo_back_look: the front has changed its shadows'); // they would run the wrong way, and nobody would notice for months

/** The sea of mist, with the sun on it. */
const MIST = `
  vec2 p = wpos.xz; float f = .56*noise(vec2(p.x*.0075 + time*.014, p.y*.028)) + .30*noise(vec2(p.x*.019 - time*.01, p.y*.064 + 9.)) + .14*noise(p*.09);
  vec3 c = mix(${lin('#c98fb4')}, ${lin('#dc9fae')}, smoothstep(.34, .35, f)); c = mix(c, ${lin('#efb3a6')}, smoothstep(.45, .458, f)); c = mix(c, ${lin('#fbcfae')}, smoothstep(.56, .567, f)); c = mix(c, ${lin('#fff0d6')}, smoothstep(.66, .667, f)); albedo = c;`;

/** Same names, other inks. After the front's own, before anything is built. */
export function dawnMats(k: TrackKit): void {
  k.matLike('shadows', 'shadows', { glsl: NOTICED }); k.matLike('mist', 'mist', { color: '#efb3a6', glsl: MIST }); k.matLike('raked', 'raked', { color: '#e2cfc4' }); k.matLike('water', 'water', { color: '#5a86a8', color2: '#ffe6cf' });
  k.mat('chute', { tex: 'planks', color: '#ffe2ab', color2: '#d9a05c', scale: 11, emissive: 0.1 }); k.mat('springboard', { tex: 'planks', color: '#ff9a5c', color2: '#d8412f', scale: 5, emissive: 0.16, foot: 'wood' }); k.mat('paddle', { tex: 'tatami', color: '#ffe9a8', color2: '#d8412f', scale: 5, emissive: 0.3 });
}
