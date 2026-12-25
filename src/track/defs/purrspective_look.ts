// The look of PURRSPECTIVE: light, pastels, materials, and the three tones that every building is painted in.
import type { DeepPartial, StyleSpec, TrackData, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';

const LIN = (h: string): V3 => { const n = parseInt(h.slice(1), 16), f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)]; };
/** The sky from top to bottom. */
export const SKY = ['#4a9bb0', '#c2e7da', '#f8c0ad'] as const;
/** A colour as shaders want it. */
export const gl = (h: string): string => `vec3(${LIN(h).map((x) => x.toFixed(4)).join(', ')})`;

/** Straight up there are stars even by day, and somebody has joined them up: the cat that you run toward when you run up the waterfall. */
const ZENITH = `if(dir.y > .35){ vec2 p = dir.xz/dir.y - vec2(.05, .02); float px = .0016, near = 1. - smoothstep(.75, 1.25, length(p)), glow = 0.;
  vec2 g = p*13., id = floor(g); float h = hash21(id); vec2 o = g - id - .5 - (vec2(h, fract(h*37.)) - .5)*.7; glow += step(.72, h)*(1. - smoothstep(.02, .05 + .05*fract(h*91.), length(o)))*(.35 + .3*sin(time*(1. + 2.*fract(h*13.)) + h*50.));
  p.x = abs(p.x); const vec2 P[8] = vec2[8](vec2(0., .245), vec2(.13, .25), vec2(.30, .50), vec2(.40, .13), vec2(.36, -.12), vec2(.20, -.29), vec2(0., -.34), vec2(.17, .02)); float line = 9.;
  for(int i = 0; i < 6; i++){ vec2 a = P[i], b = P[i + 1], ab = b - a; line = min(line, length(p - a - ab*clamp(dot(p - a, ab)/dot(ab, ab), .06, .94))); }
  for(int i = 0; i < 2; i++){ vec2 a = vec2(.15, -.10 - .05*float(i)), ab = vec2(.44, .05 - .13*float(i)); line = min(line, length(p - a - ab*clamp(dot(p - a, ab)/dot(ab, ab), 0., 1.))); }
  { vec2 a = P[7]; line = min(line, abs(length(p - a) - .062) + .02*step(a.y + .01, p.y)); line = min(line, length(p - vec2(0., -.115)*vec2(1.)) + .001); }
  glow += .5*(1. - smoothstep(.0012, .0012 + px*1.6, line)); for(int i = 1; i < 7; i++){ vec2 q = abs(p - P[i]); float s = pow(q.x + 1e-5, .5) + pow(q.y + 1e-5, .5), tw = .75 + .25*sin(time*2. + float(i)*2.3); glow += (1. - smoothstep(.12, .21, s))*tw + .5*(1. - smoothstep(.0, .016, length(q))); }
  base = mix(base, vec3(1., .97, .90), clamp(glow*near, 0., 1.)*.85); } return base;`;

/** A teal morning over peach clouds. Turned upside down the peach is on top, so a glance at the sky tells a cat which way up it is. */
export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: SKY[0], mid: SKY[1], bottom: SKY[2], glsl: ZENITH },
  fog: { color: '#c2e7da', near: 170, far: 800, max: 0.9, height: -46, heightFade: 26 },
  sun: { dir: [-0.52, 0.72, -0.46], color: '#fff0dc', intensity: 0.8, shadow: '#7a74c4', shadowStrength: 0.46 },
  ambient: { sky: '#eef4ff', ground: '#ffd3c4', intensity: 0.58 },
  shade: { steps: 3, softness: 0.1, wobble: 0, hatch: 'none', hatchStrength: 0, brush: 0, rim: 0.1, ao: 0.5 },
  ink: { color: '#8a6d94', width: 0.8, strength: 0.18, wobble: 0, boil: 0 },
  bloom: { strength: 0.25 }, grade: { paper: 0, vignette: 0.1, grain: 0, contrast: 1.07, saturation: 1.1 },
};

/** Pastels: a light tone for faces you may run on, and a slick `...W` twin for walls. */
export const PASTELS = { peach: '#f9c0ae', mint: '#a3d9c8', lilac: '#c6b6e6', sand: '#f7dfb4', skyb: '#a4c9ee', rose: '#f3a6b6', milk: '#fdf1e8' } as const;
export type Pastel = keyof typeof PASTELS;
/** Boost pads: green like everywhere, but a green of this place. */
export const PAD = { color: '#2fb59a', color2: '#fff6dc' } as const;

/** Materials whose faces get a tone of their own, and how strong. */
const TONED = new Map<string, number>();

/**
 * Three tones per building: every face is painted for the way it looks, tops lightest, east and undersides deepest. It is paint and not light, so
 * the architecture stays crisp in the shade as well. A deeper tone is a more saturated one, never a greyer one.
 */
export function faceTones(t: TrackData): TrackData {
  const all = [...t.parts, ...t.movers.flatMap((m) => m.parts), ...t.instanced.flatMap((p) => p.parts), ...Object.values(t.knockModels).flatMap((m) => m.parts)];
  for (const { mat, geo } of all) {
    const how = TONED.get(mat); if (!how || !geo.color) continue; const c = LIN(t.materials[mat].color), N = geo.normal, C = geo.color;
    for (let i = 0; i < N.length; i += 3) {
      const x = N[i], y = N[i + 1], z = N[i + 2], d = how * (x * x * (x > 0 ? 0.62 : 0.14) + y * y * (y > 0 ? 0 : 0.72) + z * z * (z > 0 ? 0.4 : 0.34));
      for (let j = 0; j < 3; j++) C[i + j] *= Math.max(0.02, c[j]) ** (d * 0.55) * (1 - d * [0.2, 0.22, 0.1][j]);
    }
  }
  return t;
}

/** Undoes the haze, for what is far away and has to look near. */
export const CLEAR = 'float d = distance(wpos, cameraPosition), f = clamp((d - uFog.x)/(uFog.y - uFog.x), 0., 1.); f = min(1. - (1. - f)*(1. - f), uFog.z); albedo = (albedo - uFogColor*f)/(1. - f);';

export function materials(k: TrackKit): void {
  const stick = { type: 'sticky', foot: 'stone' } as const;
  // the road is one calm colour with an inlay in the colour of the neighbourhood: along both edges a row of cats look in over the kerb, and somebody has walked down the middle before you
  const inlay = `float sec = floor((uv.x + 100.)/1000.), X = uv.x - sec*1000., d = X - 50., e = max(fwidth(uv.y), .001), far = 1. - smoothstep(.35, .9, e), ink = 0., deep = 0.; e = max(e, .012);
    const vec3 HUE[6] = vec3[6](vec3(.94,.60,.40), vec3(.62,.52,.90), vec3(.30,.70,.55), vec3(.30,.55,.88), vec3(.94,.48,.56), vec3(.93,.70,.32)); vec3 hue = HUE[int(clamp(sec, 0., 5.))];
    if(X > 45.){ vec2 p = vec2(d - 1.98, ((fract(uv.y/3.6) - .5)*3.6 + .25)*.72); float ear = max(abs(abs(p.x) - .36) - .22*(1. - (p.y - .22)/.62), .15 - p.y);
      float head = min(length(p*vec2(1., 1.12)) - .56, ear), eye = length(vec2(abs(p.x) - .23, p.y - .06)*vec2(1., .75)) - .085; head = max(max(head, -eye), -(length((p - vec2(0., -.17))*vec2(1., 1.4)) - .07));
      ink = max(1. - smoothstep(-e, e, head), 1. - smoothstep(.05, .05 + e, min(abs(d - 1.12), abs(d - 2.84))))*.8; }
    else if(X < 30.){ float step_ = floor(uv.y/4.4), side = mod(step_, 2.)*2. - 1.; vec2 p = vec2(X - side*1.35, (fract(uv.y/4.4) - .5)*4.4)/.86; float pad = length((p - vec2(0., -.42))/vec2(.74, .58)) - 1.;
      for(int i = 0; i < 4; i++){ float t = float(i) - 1.5; pad = min(pad, length((p - vec2(t*.62, .72 - abs(t)*.24))/vec2(.27, .37)) - 1.); }
      ink = (1. - smoothstep(-e, e*2., pad))*.62; float joint = abs(fract((uv.y + abs(X)*.42)/8.8) - .5)*8.8; ink = max(ink, .28*(1. - smoothstep(.05, .05 + e, joint))); }`;
  const lay = 'albedo = mix(albedo, albedo*hue, ink*far*.7);';
  k.mat('way', { color: '#fdf0e1', surf: stick, glsl: `${inlay} ${lay}` }); k.mat('plain', { color: '#fdf0e1', surf: 'road', glsl: `${inlay} ${lay}` }); k.mat('coral', { color: '#ff7f6b', surf: stick }); k.mat('lip', { color: '#ff7f6b', surf: 'slick' }); TONED.set('coral', 0.35); TONED.set('lip', 0.35);
  // floors are tiled with sleeping cats that fit into each other, tone on tone (Escher would have used lizards). uv.x + 1000 = the same in two colours: that is the finishing line
  k.mat('floor', { color: '#ffffff', surf: stick, glsl: `float two = floor((uv.x + 500.)/1000.); vec2 c = vec2(uv.x - two*1000., uv.y)/mix(vec2(6.2, 5.8), vec2(1.5, 1.4), two); float a = fract(c.x) - .5, q = abs(a), ear = .34*max(0., 1. - max((.27 - q)/.21, (q - .27)/.15));
    vec2 w = max(fwidth(c), vec2(1e-3)); float sx = clamp((abs(fract(c.x*.5 + .25) - .5) - .25)*2./w.x, -1., 1.), v = c.y - ear, sy = clamp((abs(fract(v*.5 + .25) - .5) - .25)*2./w.y, -1., 1.), y = c.y - floor(v), m = max(w.x, w.y);
    float eye = max(abs(length(vec2(q - .21, y - .64)) - .1) - .016, y - .63), nose = max(abs(a) - .045 + (.44 - y)*.5, abs(y - .43) - .03), hair = max(abs(y - .40 + (q - .3)*.28*sign(y - .40)) - .008, abs(q - .40) - .06); float line = 1. - smoothstep(0., m, min(eye, min(nose, hair)));
    float t = abs(.5 - .5*sx*sy - line)*(1. - smoothstep(.18, .5, m)) + .5*smoothstep(.18, .5, m); if(two > .5 && (v < 0. || v > 3.)) t = 0.; vec3 deep = albedo*mix(vec3(1.), albedo, .55)*.985; albedo = two > .5 ? mix(${gl('#fff6ea')}, ${gl('#8f7cc0')}, t) : mix(albedo, deep, t*.8); emissive += albedo*.30*smoothstep(-.3, -.8, n.y);` }); // (a floor that faces down would never see the sky)
  // the trampoline is the green of the boost pads: jump on it
  k.mat('bounceTop', { color: PAD.color, glsl: `vec2 p = vec2(13.4 - wpos.x, wpos.z - 90.)/1.45; float w = fwidth(p.x) + fwidth(p.y), pad = length((p - vec2(0., -.42))/vec2(.74, .58)) - 1.; for(int i = 0; i < 4; i++){ float t = float(i) - 1.5; pad = min(pad, length((p - vec2(t*.62, .72 - abs(t)*.24))/vec2(.27, .37)) - 1.); }
    float r = length(p), ring = abs(r - 1.62) - .1; albedo = mix(albedo, ${gl(PAD.color2)}, 1. - smoothstep(-w, w, min(pad*.5, ring)));` }); k.mat('bounceRim', { color: '#fdf1e8' });
  k.mat('mirage', { color: '#ffffff', shade: 'unlit', ink: 0, glsl: CLEAR }); // brings its colour along as a tint, and no haze ever touches it
  k.mat('body', { color: '#e9d5e6', surf: 'slick' }); TONED.set('body', 0.8);
  for (const [n, c] of Object.entries(PASTELS)) { k.mat(n, { color: c, surf: stick }); k.mat(`${n}W`, { color: c, surf: 'slick' }); TONED.set(n, 1); TONED.set(`${n}W`, 1); }
  k.mat('dark', { color: '#8d7fb5', surf: 'slick' }); k.mat('dusk', { color: '#5b4c8a', surf: 'slick' }); // windows: dusk indoors, and whoever sits in them
  k.mat('lit', { color: '#ffdf9c', surf: 'slick', emissive: 0.35 }); k.mat('evening', { color: '#ffa83c', surf: 'slick', emissive: 1.25 }); k.mat('puff', { color: '#fffaf2', surf: 'slick' }); TONED.set('puff', 0.4);
  for (const [n, c] of [['leafMint', '#8fcbb4'], ['leafRose', '#f6bfd0'], ['leafSky', '#a4c4ea'], ['leafGold', '#f5d99a'], ['trunk', '#b08fa6']] as const) { k.mat(n, { color: c, surf: 'slick' }); TONED.set(n, 0.7); }
  // steps are drawn, not built: treads and shadowed risers. They look like a climb from below, whatever the road really does
  k.mat('stairs', { color: '#fdf0e1', surf: stick, glsl: `${inlay} float s = fract(uv.y/1.5), r = smoothstep(.6, .64, s)*(1. - smoothstep(.96, 1., s)); albedo = mix(albedo, mix(albedo, hue, .56), r*far); if(X > 45.) { ${lay} }` });
  const glint = 'float fr = pow(1. - abs(dot(n, normalize(cameraPosition - wpos))), 3.); albedo = mix(albedo, vec3(1., .84, .78), fr*.75);'; // still water shows the evening sky
  k.mat('still', { color: '#8ed3dc', surf: { type: 'sticky', foot: 'water' }, glsl: glint });
  const flow = (speed: number) => `float a = noise(vec2(uv.x*1.1, uv.y*.09 - time*${speed.toFixed(2)})), b = noise(vec2(uv.x*2.6 + 7., uv.y*.16 - time*${(speed * 1.5).toFixed(2)})); albedo = mix(albedo, vec3(1.), .75*smoothstep(.56,.6,a) + .5*smoothstep(.66,.7,b));`;
  k.mat('pool', { color: '#8ed3dc', surf: { type: 'sticky', foot: 'water' }, glsl: `${flow(0.7)} ${glint}` }); k.mat('fall', { color: '#a5dfea', surf: { type: 'sticky', push: [0, 14, 0], foot: 'water' }, glsl: flow(2.7) }); k.mat('river', { color: '#a5dfea', surf: { type: 'sticky', push: [8, 0, 0], foot: 'water' }, glsl: flow(2.7) }); // as fast as the fall, or there is a seam where the one becomes the other
  // stone cats: uv.x = radius of the head, uv.y = 1 for one that sits upside down. f, r, u = the way the head looks (at the camera, but it tips only so far)
  const face = `float R = uv.x; vec3 c = wpos - n*R, d = cameraPosition - c; float far = length(d)/R; vec2 h = normalize(d.xz + 1e-4); vec3 f = normalize(vec3(h.x, clamp(d.y/max(length(d.xz), .01), -.5, .7), h.y)), r = normalize(vec3(f.z, 0., -f.x)), u = cross(f, r);
    vec2 p = vec2(dot(n, r), dot(n, u)*(1. - 2.*uv.y)); if(dot(n, f) > 0.){ vec3 dusk = vec3(.27,.2,.42); float open = smoothstep(30., 17., far); vec2 q = vec2(abs(p.x) - .4, p.y - .1);
    float lid = abs(q.y + .06 - q.x*q.x*2.) - .016, ball = length(q/vec2(.185, .165*max(open, .001))) - 1.; albedo = mix(albedo, dusk, (1. - smoothstep(0., .012, max(lid, abs(q.x) - .17)))*(1. - open));
    if(open > .02 && ball < 0.){ float slit = abs(q.x)/(.055*(1. - pow(abs(q.y)/.17, 2.)) + .004); albedo = mix(vec3(1., .86, .5), dusk, 1. - smoothstep(.9, 1.1, slit)); albedo = mix(albedo, dusk, smoothstep(-.16, -.1, ball)); albedo = mix(albedo, vec3(1.), 1. - smoothstep(.025, .04, length(q - vec2(.05, .06)))); }
    vec2 m = p - vec2(0., -.13); float nose = max(abs(m.x) - .055 - m.y*.9, abs(m.y) - .045), w = abs(length(vec2(abs(m.x) - .075, m.y + .06)) - .075); albedo = mix(albedo, dusk, max(1. - smoothstep(0., .012, nose), (1. - smoothstep(.012, .024, w))*step(m.y, -.06))); }`;
  const cut = `vec2 o = normalize(n.xz)*(gl_FrontFacing ? 1. : -1.), h = normalize(cameraPosition.xz - (wpos.xz - o*uv.x) + 1e-4); float a = abs(atan(o.x*h.y - o.y*h.x, dot(o, h))), ear = 1. - pow(abs(a - 1.02)/.5, 1.15); if(uv.y > ear) discard; if(gl_FrontFacing && uv.y < ear - .3) albedo *= vec3(1., .8, .82);`;
  for (const [n, c] of [['totem', PASTELS.milk], ['totemPeach', PASTELS.peach], ['totemMint', PASTELS.mint]] as const) { k.mat(n, { color: c, surf: 'slick', glsl: face }); k.mat(`${n}Ears`, { color: c, surf: 'slick', double: true, glsl: cut }); }
}
