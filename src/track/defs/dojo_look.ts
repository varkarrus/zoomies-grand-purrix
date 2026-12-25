// Shadowpaw Keep: the night. A print in few flat colours: indigo that fades towards the horizon, bars of mist with round ends,
// layered hills, a mountain that has ears, and a moon far too big, with a paw print for craters.
import { Color } from 'three';
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';

/** A colour as the shaders want it: linear. */
export const lin = (hex: string): string => { const c = new Color(hex); return `vec3(${[c.r, c.g, c.b].map((x) => x.toFixed(4)).join(', ')})`; };

/** The moon stands behind the castle's ears as seen from the start line. */
const MOON: V3 = [0.02, 0.37, 1];
const M = Math.hypot(...MOON), md = MOON.map((x) => x / M), R = 0.27;

const SKY = `
  float an = atan(dir.z, dir.x), y = dir.y, br = (fbm(vec2(dir.x*3. + dir.z*2., y*14. + dir.z*3.)) - .5)*.035; vec3 c; // whatever goes round uses whole numbers of turns: no seam
  // bokashi: peach at the horizon, pale blue, indigo, and the dark band every printer puts along the top edge
  c = mix(${lin('#f3bd9c')}, ${lin('#8ea6e0')}, smoothstep(-.02, .11, y + br)); c = mix(c, ${lin('#34519f')}, smoothstep(.06, .30, y + br)); c = mix(c, ${lin('#121f55')}, smoothstep(.22, .60, y + br)); c = mix(c, ${lin('#070b2a')}, smoothstep(.66, .92, y + br));
  c += max(vec3(0.), base - mix(uMid, uTop, smoothstep(0., .75, y)))*step(.3, y)*smoothstep(.3, .5, y)*.9; // the stars that are already there
  // moon
  vec3 D = vec3(${md.map((x) => x.toFixed(4)).join(', ')}); float a = acos(clamp(dot(dir, D), -1., 1.)); vec3 tx = normalize(cross(vec3(0., 1., 0.), D)), ty = cross(D, tx); vec2 q = vec2(dot(dir, tx), dot(dir, ty))/sin(${R.toFixed(3)});
  c += (${lin('#ffdc9c')}*.36*exp(-max(a - ${R.toFixed(3)}, 0.)*11.) + ${lin('#7f8df0')}*.17*exp(-max(a - ${R.toFixed(3)}, 0.)*2.6))*smoothstep(-.05, .45, dot(dir, D)); // warm close by, cool further out: gold over indigo turns to mud
  if (a < ${(R * 1.05).toFixed(3)}) {
    vec3 m = mix(${lin('#ffe9b4')}, ${lin('#fffaf0')}, smoothstep(-.9, .7, q.y + .25*q.x)); vec2 p = mat2(.96, .28, -.28, .96)*(q - vec2(.16, .02)); float d = length((p - vec2(0., -.2))*vec2(1., 1.22)) - .27; d = min(d, max(length(p - vec2(0., -.34)) - .3, -(p.y + .34)) );
    d = min(d, length((p - vec2(-.36, .12))*vec2(1.25, 1.)) - .135); d = min(d, length((p - vec2(-.13, .33))*vec2(1.25, 1.)) - .15); d = min(d, length((p - vec2(.15, .32))*vec2(1.25, 1.)) - .15); d = min(d, length((p - vec2(.38, .1))*vec2(1.25, 1.)) - .135);
    d += .05*(noise(q*7.) - .5); m = mix(m, ${lin('#ead59f')}, smoothstep(.02, -.03, d)*.75); m = mix(m, ${lin('#ecdcae')}, smoothstep(.55, .6, noise(q*2.6 + .5*vec2(sin(q.y*4. + 1.), sin(q.x*3.4)) + 4.))*.45*smoothstep(-.02, .1, d)); m *= 1. - .1*smoothstep(.8, 1., length(q)); c = mix(c, m*1.12, smoothstep(1., .985, length(q)));
  }
  // far hills, each paler than the one before it; the sacred mountain stands over the garden
  for (int i = 0; i < 3; i++) {
    float f = float(i), K = 3. + 2.*f, x = an*K + f*2.3, h = .085 - .026*f + (.034 - .006*f)*sin(x) + .016*sin(an*(2.*K + 1.) + 1. + f*5.) + .006*sin(an*7.*K + f);
    if (i == 0) { float X = an + 1.62, s = abs(X); float fuji = .245 - .52*pow(s, .78)*(1. + .25*s); vec2 e = vec2(s - .036, y - .232); float ear = max(e.y - .040 + abs(e.x + .001)*2.1, -.06 - e.y); float m = max(smoothstep(.003, -.003, y - min(fuji, .228 + .004*sin(X*160.))), smoothstep(.003, -.003, ear)); float snow = smoothstep(-.004, .004, y - .165 - .012*abs(sin(X*46.)) - .008*sin(X*21.)); vec3 k = mix(mix(${lin('#5f7ac0')}, ${lin('#263f86')}, smoothstep(.0, .2, y)), ${lin('#e9e8ee')}, snow); c = mix(c, k, m); }
    float w = smoothstep(.002, -.002, y - h); c = mix(c, mix(${lin('#8799d4')}, mix(${lin('#3a569f')}, ${lin('#1f367a')}, f*.5), smoothstep(-.03, h, y)), w);
  }
  // mist in bars, stepped like the gold clouds on old screens: flat, with a lighter upper edge
  float t = time*.0011;
  for (int i = 0; i < 4; i++) {
    float f = float(i), top = 1e3, y0 = .055 + f*.105 + (f > 2. ? .05 : 0.), N = 5. + 2.*mod(f, 2.); float u = (an + 3.14159)/6.28318*N + f*.37 + t*(1. + f*.6), id = mod(floor(u), N), fx = fract(u) - .5; float d = 1e3;
    for (int j = 0; j < 4; j++) { float g = float(j), h1 = hash21(vec2(id + f*17., g + 3.)), h2 = hash21(vec2(id + f*31., g + 11.)); if (g > 1. + 2.6*hash21(vec2(id, f + 5.))) continue; float L = (.10 + .19*h1)*(g < 1. ? 1.25 : 1.), xo = (h2 - .5)*.26, r = .0125 + .003*h1; vec2 p = vec2((fx - xo)*6.28318/N, y - y0 - (g - 1.)*.0245); d = min(d, length(vec2(max(abs(p.x) - L*6.28318/N, 0.), p.y)) - r); }
    if (hash21(vec2(id, f*3. + 1.)) > .74 - .1*f) d = 1e3; float near = exp(-max(a - .2, 0.)*2.2); vec3 k = mix(mix(${lin('#7f97d6')}, ${lin('#d3dcf6')}, smoothstep(-.028, .03, y - y0)), mix(${lin('#e9c78f')}, ${lin('#fff0cb')}, smoothstep(-.028, .03, y - y0)), near*.85); k = mix(k, ${lin('#5a77c0')}, f*.13*(1. - near)); c = mix(c, k, smoothstep(.0012, -.0012, d)*(.95 - .1*f)); c = mix(c, ${lin('#24397e')}, smoothstep(.0022, .0008, abs(d + .0006))*.5);
  }
  // below the horizon: a sea of mist
  if (y < .02) { float w = sin(an*9. + 3.*sin(an*4.))*.006; c = mix(c, mix(${lin('#8fa0da')}, ${lin('#2b4488')}, smoothstep(.0, -.42, y)), smoothstep(.012, -.012, y - w)); }
  return c;`;

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#0f1a4c', mid: '#6d87cc', bottom: '#6f86c8', stars: { amount: 0.75, color: '#fff3d0', twinkle: 0.6 }, glsl: SKY },
  fog: { color: '#7488c9', near: 170, far: 980, max: 0.72 },
  sun: { dir: [0.42, 0.86, 0.36], color: '#eef0ff', intensity: 0.68, shadow: '#1f2f78', shadowStrength: 0.68 }, ambient: { sky: '#97adf0', ground: '#6a62a6', intensity: 0.5 },
  shade: { hatch: 'woodgrain', hatchStrength: 0.3, brush: 0.6, rim: 0.34, rimColor: '#cfe0ff' }, ink: { color: '#12183a', width: 2.1, strength: 1 }, bloom: { strength: 0.42, threshold: 0.95, radius: 0.7 },
  grade: { exposure: 1.02, contrast: 1.08, saturation: 1.1, vignette: 0.26, paper: 0.55 }, ambientFx: [{ kind: 'petals', amount: 0.7, color: '#f7b9b4' }],
};
