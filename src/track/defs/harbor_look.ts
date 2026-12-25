// FISHBONE HARBOR: the light. Six in the morning, a sun like a halved peach in the mist, water like milk, masts that begin nowhere;
// and over it all a mackerel sky, with the mackerel already eaten.
import { Color } from 'three';
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';

/** A colour as the shaders want it: linear. */
export const lin = (hex: string): string => { const c = new Color(hex); return `vec3(${[c.r, c.g, c.b].map((x) => x.toFixed(4)).join(', ')})`; };

/** Where the light comes from. The disc hangs in the same quarter but lower: straight over the gangplank as seen from the start. */
const SUN: V3 = [0.74, 0.44, 0.45];
const DISC: V3 = [0.862, 0.128, 0.482], L = Math.hypot(...DISC), D = DISC.map((x) => (x / L).toFixed(4)).join(', '), R = 0.1;
const MIST = '#f2c8b9';

const SKY = `
  float y = dir.y, an = atan(dir.z, dir.x), br = (fbm(vec2(dir.x*3. + dir.z*2., y*13. + dir.z*3.)) - .5)*.05; vec3 S = vec3(${D}), c;
  float near = smoothstep(-.35, .98, dot(normalize(dir.xz + 1e-4), normalize(S.xz))); // 1 = on the side of the sun
  // peach milk, salmon, old rose, slate
  c = mix(mix(${lin(MIST)}, ${lin('#ffe2b6')}, near*near*.85), mix(${lin('#ef9d90')}, ${lin('#ff9f78')}, near), smoothstep(-.01, .17, y + br)); c = mix(c, mix(${lin('#cf8499')}, ${lin('#ea8687')}, near), smoothstep(.13, .37, y + br));
  c = mix(c, ${lin('#8d86b4')}, smoothstep(.31, .58, y + br)); c = mix(c, ${lin('#5a7fa8')}, smoothstep(.5, .9, y + br));
  // the moon has not gone to bed yet
  { vec3 M = normalize(vec3(-.93, .27, .26)); vec3 tx = normalize(cross(vec3(0., 1., 0.), M)), ty = cross(M, tx); vec2 q = vec2(dot(dir, tx), dot(dir, ty))/.062; if(dot(dir, M) > .9 && length(q) < 1.05){ float d = min(length((q - vec2(0., -.22))*vec2(1., 1.2)) - .3, min(length(vec2(abs(q.x) - .17, q.y - .38)) - .14, length(vec2(abs(q.x) - .47, q.y - .12)) - .13)); c = mix(c, mix(${lin('#ffe9d8')}, ${lin('#f3bfb0')}, smoothstep(.04, -.04, d + .1*(noise(q*6.) - .5))*.6), smoothstep(1., .97, length(q))*.82); } }
  // the sun, and two rings of brighter air round it
  float a = acos(clamp(dot(dir, S), -1., 1.)), rag = br*1.2; c = mix(c, ${lin('#ffd9a0')}, .34*exp(-max(a - ${R}, 0.)*5.5)); c = mix(c, ${lin('#ffdca6')}, .16*smoothstep(.215, .211, a + rag) + .20*smoothstep(.155, .152, a + rag));
  c = mix(c, mix(${lin('#fff6da')}, ${lin('#ffe39c')}, smoothstep(-.3, 1., (S.y - y)/${R}))*1.16, smoothstep(${(R + 0.0015).toFixed(4)}, ${(R - 0.0015).toFixed(4)}, a));
  // mackerel sky: scales of cloud, high up on the side away from the sun
  if(y > .12){ vec2 p = dir.xz/(y + .10)*2.9 + vec2(time*.006, 0.); p.x += .35*sin(p.y*.7); vec2 g = vec2(p.x + .5*mod(floor(p.y), 2.), p.y), f = fract(g) - .5; float n = noise(p*5.), body = length(f*vec2(1., 1.2) + vec2(0., .12)) + (n - .5)*.16, field = smoothstep(.50, .68, fbm(p*.23 + 4.) + .16*(1. - near))*smoothstep(.13, .24, y)*smoothstep(.95, .6, y);
    c = mix(c, mix(${lin('#f3a99c')}, ${lin('#ffe0cc')}, smoothstep(-.25, .3, dot(f, normalize(S.xz)) + (n - .5)*.3)), smoothstep(.50, .38, body)*field*.62); }
  // somebody has had breakfast up there: spine, ribs, head and tail of a very large fish, seen best from the start line
  { vec2 p = vec2(an - .335, asin(clamp(y, -1., 1.)) - .288)/.58; p = mat2(.994, .11, -.11, .994)*p; if(abs(p.x) < .75 && abs(p.y) < .2){ float n = fbm(vec2(p.x*9. + 2., p.y*34.)), m = noise(p*vec2(46., 90.)); p.y += .022*sin(p.x*3.1 + .6) - .012; float d = 1e3;
    d = max(abs(p.y) - .0085 - .004*sin(p.x*4. + 1.5), abs(p.x + .02) - .47); // spine
    for(float i = 0.; i < 8.; i++){ float x0 = -.33 + i*.088, len = .112*sqrt(max(1. - pow((x0 + .02)/.42, 2.), 0.)) + .022, v = abs(p.y); d = min(d, max((abs(p.x - x0 + .62*v + 2.2*v*v) - .0115*(1.15 - v/len))*.86, v - len)); } // ribs, swept back
    { vec2 h = p - vec2(.47, 0.); float k = max(length((h - vec2(-.02, 0.))*vec2(.92, 1.25)) - .105, -h.x - .055); k = max(k, .0165 - length(h - vec2(.012, .033))); k = max(k, -max(abs(h.y + .022 + .3*(h.x - .05)) - .0085, .030 - h.x)); d = min(d, k); } // head: an eye, and a mouth that is not amused
    { vec2 h = vec2(-(p.x + .47), abs(p.y)); d = min(d, max(max(h.y - .022 - h.x*1.05, h.x - .085 - h.y*.30), h.x*1.7 - h.y - .058)); } // tail
    float wisp = d + (n - .5)*.028 + (m - .5)*.008; c = mix(c, mix(${lin('#ffc4a6')}, ${lin('#fff3e0')}, smoothstep(-.09, .09, p.y + .05*(n - .5) + .03*near)), smoothstep(.0065, -.006, wisp)*.93); } }
  // long low bars of mist, some of them in front of the sun
  for(int i = 0; i < 4; i++){ float f = float(i), K = 3. + f, y0 = .043 + f*.047, w = .010 + .005*f, u = an*K + f*2.1 + time*(.004 + .001*f); float n = ROUND(noise, an, 3., f*9. + time*.01, f), hw = w*smoothstep(.18, .95, .5 + .5*sin(u) + (n - .5)*.7) - .0015; float m = smoothstep(.0035, -.0035, abs(y - y0 - .006*sin(an*5. + f*2.)) - hw); c = mix(c, mix(mix(${lin('#e99a92')}, ${lin('#ffc493')}, near), mix(${lin('#f8c7b4')}, ${lin('#fff0cf')}, near), smoothstep(-hw, hw, y - y0)), m*.80); }
  // the far side of the bay: hills, then masts, each row darker than the one behind it; all of them end in milk
  { float h = .030 + .016*sin(an*3. + .6) + .010*sin(an*7. + 2.) + .004*sin(an*17.); c = mix(c, mix(${lin('#e7a99f')}, ${lin('#f2b48f')}, near), smoothstep(.0016, -.0016, y - h)*.62*smoothstep(-.004, .03, y)); }
  for(int k = 0; k < 2; k++){ float f = float(k), K = 46. - 14.*f, u = (an + 3.14159265)/6.2831853*K, id = mod(floor(u), K), q = 6.2831853/K, on = 0.;
    for(int j = -1; j <= 1; j++){ float s = mod(id + float(j), K), h1 = hash21(vec2(s, 3. + f)), h2 = hash21(vec2(s, 9. + f)), h3 = hash21(vec2(s, 17. + f)); if(h1 > .72) continue; float X = (fract(u) - .5 - float(j) - (h2 - .5)*.7)*q, H = (.050 + .075*h3)*(1. + .25*f), e = .0011 + .0004*f, t = clamp(y/H, 0., 1.);
      float L0 = abs(X + .003*y) - e*(1.3 - .6*t); float rope = min(abs(abs(X) - (1. - t)*(.030 + .012*h2)), abs(abs(X) - (1. - t)*.013)) - e*.35; float yard = max(min(abs(y - H*.72), abs(y - H*.48)) - e*.8, abs(X) - (h1 < .4 ? .016 : .002)); float hull = y - .010 - .004*step(.012, abs(X)) - .3*max(abs(X) - .030, 0.) ; hull = max(hull, abs(X) - .036 - y*.5);
      float d = min(min(L0, yard), hull); on = max(on, step(y, H)*max(smoothstep(.0008, -.0008, d), .5*smoothstep(.0007, -.0004, rope))); float lamp = length(vec2(X, y - H - .001)); on = max(on, -9.); c += ${lin('#ffd28a')}*smoothstep(.0032, .0012, lamp)*step(.45, h3)*(.7 + .3*sin(time*1.3 + s*5.)); }
    c = mix(c, mix(mix(${lin('#c98f95')}, ${lin('#a5788e')}, f), mix(${lin('#e39f86')}, ${lin('#c9827c')}, f), near), on*(.50 + .22*f)*smoothstep(-.002, .055, y)); }
  c = mix(c, mix(${lin(MIST)}, ${lin('#ffdcb2')}, near*near*.8), smoothstep(.030, -.006, y)); return c;`;

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#5a7fa8', mid: '#f0a48f', bottom: MIST, glsl: SKY },
  fog: { color: MIST, near: 125, far: 740, max: 0.88, height: 0, heightFade: 26 },
  sun: { dir: SUN, color: '#ffd3a0', intensity: 0.84, shadow: '#4d63a4', shadowStrength: 0.6 },
  ambient: { sky: '#ecdcec', ground: '#93a9bd', intensity: 0.5 },
  shade: { rimColor: '#ffe0b8', rim: 0.42, hatch: 'lines', hatchScale: 7, hatchStrength: 0.2 },
  ink: { color: '#33284a', fadeNear: 90, fadeFar: 380 }, bloom: { strength: 0.42 },
  grade: { temperature: 0.03, saturation: 1.1, vignette: 0.24, paper: 0.45 },
  ambientFx: [{ kind: 'dust', amount: 0.35, color: '#fff0d8' }], wind: { dir: [-0.6, 0, 0.8], strength: 1.2 },
};

/**
 * Water like milk: slate and teal where you look down into it, the colour of the sky where you look along it, and somebody has poured
 * cream in and not stirred. Its strokes grow with the distance, so that far water is as calm to look at as near water.
 */
export const WATER = `
  vec3 e = wpos - cameraPosition; float dist = length(e), F = pow(1. - abs(e.y)/dist, 4.); vec2 p = wpos.xz;
  vec2 q = p*.017 + vec2(time*.006, -time*.004); float a = noise(q*1.3 + 3.), b = noise(q*1.3 + 11.), s = fbm(q*1.6 + vec2(a, b)*2.3), curl = .5 + .5*sin(s*22. + a*6.);
  albedo = mix(${lin('#33789a')}, ${lin('#5b9fb6')}, smoothstep(.3, .62, s)); albedo = mix(albedo, ${lin('#d9dccf')}, smoothstep(.62, .95, curl)*smoothstep(.40, .60, s)*(.5 - .3*F));
  float fx = length(dFdx(p)), fy = length(dFdy(p)), lat = min(fx, fy)*uPx, foot = lat*pow(max(fx, fy)*uPx/max(lat, 1e-5), .3), lod = max(log2(foot*12.), 0.), k = floor(lod), m = smoothstep(.25, .75, lod - k); vec2 z = p*exp2(-k), zz = z*.5, d1 = vec2(time*.22, time*.13), d2 = vec2(-time*.17, time*.26);
  float h = mix(noise(z*.34 + d1)*.55 + noise(z*.83 + d2)*.45, noise(zz*.34 + d1)*.55 + noise(zz*.83 + d2)*.45, m), e1 = .012 + foot*.09/exp2(k);
  vec3 S = normalize(vec3(uSunDir.x, 0., uSunDir.z)); float al = dot(normalize(vec3(e.x, 0., e.z)), S), way = smoothstep(.93, .999, al + (h - .5)*.05);
  vec3 air = mix(${lin('#e6aaa2')}, ${lin('#ffc79c')}, smoothstep(.2, 1., al)); // what it mirrors
  float light = smoothstep(-e1, e1, h - mix(.76, .47, F)), dark = smoothstep(e1, -e1, h - mix(.25, .30, F)); albedo = mix(albedo, air, light*mix(.5, .9, F)); albedo = mix(albedo, ${lin('#275f80')}, dark*.5*(1. - .5*F));
  albedo = mix(albedo, air, smoothstep(.78, 1., F)*.6); emissive = ${lin('#ffd98c')}*way*smoothstep(-e1, e1, h - mix(.62, .52, F))*.85*smoothstep(8., 60., dist);`;

/** Puddles of dawn on a ribbon (u = 0 in its middle, about 3 wide on both sides): the sky where you look along them, wet stone where you look down. */
export const PUDDLE = `
  float n = noise(wpos.xz*.13 + 7.)*.6 + noise(wpos.xz*.37)*.4, d = n - .545 - .30*smoothstep(1.2, 3.1, abs(uv.x)); if(d < 0.) discard;
  vec3 e = wpos - cameraPosition; float F = pow(1. - abs(e.y)/length(e), 2.4), s = noise(vec2(dot(wpos.xz, vec2(.8,.6))*1.6, dot(wpos.xz, vec2(-.6,.8))*.22) + time*.05), shine = smoothstep(.70, .73, s)*smoothstep(.02, .05, d);
  albedo = mix(${lin('#5d4a63')}, mix(${lin('#efb3a6')}, ${lin('#ffdcb8')}, smoothstep(.3, .7, s)), clamp(F*1.35, 0., 1.)); albedo = mix(albedo, ${lin('#fff4dc')}, shine); alpha = clamp(mix(.42, 1., F) + shine*.3 + .25*smoothstep(.02, .0, d), 0., .92); albedo *= mix(.72, 1., smoothstep(.0, .018, d)); emissive = albedo*.14*F;`;
/** The same under the pier: nothing to mirror there but dark boards and the light between them. */
export const SEEP = PUDDLE.replace(lin('#efb3a6'), lin('#4a3f6e')).replace(lin('#ffdcb8'), lin('#6a5684')).replace(lin('#fff4dc'), lin('#ffc37e')).replace(lin('#5d4a63'), lin('#2f2a48'));
/** Tracks of everybody who has run here before: three trails wandering along a ribbon, a little worn. */
export const PAWS = `
  if(max(length(dFdx(uv)), length(dFdy(uv))) > .62) discard; float on = 0.;
  for(int j = 0; j < 3; j++){ float f = float(j), v = uv.y/1.55 + f*.37, k = floor(v), side = mod(k, 2.)*2. - 1., c = (f - 1.)*3.1 + 1.5*sin(uv.y*.043 + f*2.1) + .5*sin(uv.y*.11 + f); vec2 q = vec2(uv.x - c - side*.40, (fract(v) - .5)*1.55); if(hash21(vec2(k, f + 3.)) < .16) continue;
    float d = length((q - vec2(0., -.12))*vec2(1., 1.2)) - .23; for(int i = 0; i < 2; i++){ float g = float(i)*2. - 1.; d = min(d, length(q - vec2(g*.29, .11)) - .095); d = min(d, length(q - vec2(g*.11, .30)) - .10); } on = max(on, step(d, .0)); }
  if(on < .5 || noise(wpos.xz*2.7) < .24) discard;`;
/** White edges of the water: u = 0 at the wall. */
export const FOAM = `
  float n = noise(vec2(uv.y*.33, time*.22))*.6 + noise(vec2(uv.y*1.15 - time*.12, time*.35))*.4, a = .16 + 1.0*n, b = a + .46 + .30*sin(uv.y*.41 + time*.5); if(uv.x > a && (abs(uv.x - b) > .05 + .07*n || n < .43)) discard;`;
