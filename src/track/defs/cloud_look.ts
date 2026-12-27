// The paints and the light of Cloud Nine Lives. One paint for everything that is cloud, lit by itself instead of by the shared light: white where the sun is, a peach-coloured
// seam where it turns away, lilac and blue below. The shared light has one flat shade for everything, and a cloud with one flat shade is a boulder.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { STORMY } from './cloud_plan.ts';

export const C = {
  white: '#ffffff', cream: '#fff3dc', gold: '#ffc93c', brass: '#e0a12e', pink: '#ff9fbe', rose: '#ff6f91', red: '#f04a4a', orange: '#ff9f43', sun: '#ffd94a', mint: '#9be8c8', leaf: '#6fd05a', green: '#3f9a3c', aqua: '#6fd8e8', sky: '#8fd0f2', blue: '#3f8fe0', navy: '#2c3f7a',
  lilac: '#c9b8ff', violet: '#8f74e8', plum: '#5a3f86', ink: '#2b3566', wood: '#d9a066', bark: '#8a5a3c', brick: '#ff8f7a', paper: '#fff8ea', kraft: '#d8a66c', slate: '#7f8fc0', straw: '#f5d06a', fur: '#fff4e6',
} satisfies Record<string, Hex>;

export type Tones = [l: string, m: string, s: string, d: string];
/** The colours of everything that is cloud: by day, late, and in the storm (by day and late). */
export interface Weather { day: Tones; late: Tones; storm: [Tones, Tones] }
/** Cloud: the light runs round every lump, and small lumps are painted into the big ones. `l`, `m`, `s`, `d` = lit, seam, shade and belly, by day and in the evening. */
const cloud = (day: Tones, late: Tones, at = 'wpos*.21'): string => `{ vec3 own = albedo, q = ${at}; vec3 b = vec3(noise(q.zy + 3.), noise(q.xz + 7.), noise(q.xy + 11.)) - .5; vec3 e = vec3(noise(q.zy*3.1), noise(q.xz*3.1), noise(q.xy*3.1)) - .5;
  vec3 m = normalize(n + b*1.05 + e*.42); float s = dot(m, uSunDir), v = uWear.y;
  vec3 lit = mix(vec3(${day[0]}), vec3(${late[0]}), v), seam = mix(vec3(${day[1]}), vec3(${late[1]}), v), shd = mix(vec3(${day[2]}), vec3(${late[2]}), v), low = mix(vec3(${day[3]}), vec3(${late[3]}), v);
  albedo = mix(shd, seam, smoothstep(-.22, .10, s)); albedo = mix(albedo, lit, smoothstep(.16, .40, s)); albedo = mix(albedo, low, smoothstep(.1, -.85, m.y)*.8);
  float rim = 1. - abs(dot(n, normalize(cameraPosition - wpos))); albedo = mix(albedo, lit, pow(rim, 3.)*.45*smoothstep(-.7, .3, n.y)); albedo *= own*mix(vec3(1.), vec3(.74,.74,.90), uWear.x); }`;
const DAY: Tones = ['1.0,.995,.98', '1.0,.89,.85', '.80,.84,.99', '.60,.70,.97'], LATE: Tones = ['1.0,.93,.80', '1.0,.72,.62', '.78,.62,.90', '.52,.46,.82'];
/** The same for what is far away and huge. A slow wind goes through the paint, so the towers on the horizon breathe without moving a single corner. */
const far = ({ day, late }: Weather): string => cloud(day, late, 'wpos*vec3(.052,.07,.052) + vec3(time*.05, 0., -time*.03)');
/** The sea of clouds from above: heads of cloud side by side with blue valleys between them, all of it on its way with the wind. */
const sea = ({ day, late }: Weather): string => `{ vec2 p = wpos.xz*.017 + vec2(time*.018, -time*.03); float v = uWear.y;
#define BILLOW(q) (1. - abs(noise((q) + 2.*noise((q)*.5)) - .5)*2.)*.62 + (1. - abs(noise((q)*2.7 + 9.) - .5)*2.)*.27 + noise((q)*6.3)*.11
  float h = BILLOW(p), hx = BILLOW(p + vec2(.10,0.)), hz = BILLOW(p + vec2(0.,.10)); vec3 m = normalize(vec3((hx - h)*6., 1., (hz - h)*6.)); float s = dot(m, normalize(uSunDir*vec3(1.,.55,1.)));
  vec3 lit = mix(vec3(${day[0]}), vec3(${late[0]}), v), seam = mix(vec3(${day[1]}), vec3(${late[1]}), v), shd = mix(vec3(${day === DAY ? '.74,.82,1.' : day[2]}), vec3(${late[2]}), v), low = mix(vec3(${day === DAY ? '.55,.70,.97' : day[3]}), vec3(${late[3]}), v);
  albedo = mix(shd, seam, smoothstep(.30, .52, s)); albedo = mix(albedo, lit, smoothstep(.56, .74, s)); albedo = mix(albedo, low, smoothstep(.62, .28, h)*.8); }`;
const FAIR: Weather = { day: DAY, late: LATE, storm: [['.80,.78,.95', '.66,.60,.86', '.46,.44,.74', '.30,.30,.60'], ['.95,.70,.74', '.74,.50,.72', '.46,.36,.66', '.28,.24,.54']] };

/** The road on top of a cloud: packed firm by many paws, with a scalloped hem along both edges and a row of golden dashes down the middle. u = -1 .. 1 across, v = units along. */
export const lane = (hem: string, edge: string, dash: string): string => `{ float a = abs(uv.x), w = .055*abs(sin(uv.y*1.05)); float h = smoothstep(.845, .86, a + w); float m = noise(wpos.xz*.16 + noise(wpos.xz*.05)*2.); albedo *= mix(vec3(1.), vec3(.955,.93,.985), smoothstep(.50, .55, m)); albedo = mix(albedo, albedo*vec3(.97,.955,.99), smoothstep(.66, .70, m)); albedo = mix(albedo, vec3(${hem}), h); albedo = mix(albedo, vec3(${edge}), smoothstep(.0135, .006, abs(a + w - .845)));
  float g = noise(wpos.xz*.55) + .5*noise(wpos.xz*1.7); albedo *= mix(1., .955 + .045*smoothstep(.55, .75, g), 1. - h);
  float d = fract(uv.y/7.); float on = step(d, .42)*smoothstep(.040, .030, abs(uv.x)); albedo = mix(albedo, vec3(${dash}), on);
  if (wpos.y > 119. && abs(wpos.x) < 1.8 && a < .845) { vec2 c = floor(wpos.xz/1.2); albedo = mix(vec3(1.), vec3(.22,.27,.50), mod(c.x + c.y, 2.)); } }`;

/** The tiles of the courtyard, in the colours of sugared almonds, and now and then a star. */
const COURTYARD = `{ vec2 g = wpos.xz/5.2, c = floor(g), f = abs(fract(g) - .5); float h = hash21(c); albedo = mix(vec3(1.,.93,.88), h < .5 ? vec3(.86,.90,1.) : vec3(1.,.84,.88), mod(c.x + c.y, 2.)); vec2 q = (fract(g) - .5); float a = atan(q.x, q.y), st = length(q)*(1.35 + .55*cos(a*5.)); albedo = mix(albedo, vec3(1.,.83,.42), step(.86, h)*smoothstep(.33, .31, st)); albedo = mix(vec3(.86,.80,.94), albedo, step(max(f.x, f.y), .478)); }`;
/** Soft blocks with round corners. Whoever built this had seen a castle once, from a pram. */
const BLOCKS = `{ vec2 p = abs(n.y) > .7 ? wpos.xz : vec2(abs(n.x) > abs(n.z) ? wpos.z : wpos.x, wpos.y); p /= vec2(3.4, 1.9); float row = floor(p.y); p.x += .5*mod(row, 2.); vec2 c = floor(p), f = abs(fract(p) - .5)*vec2(3.4, 1.9); float h = hash21(c + 3.); float gap = smoothstep(.0, .16, min(1.7 - f.x, .95 - f.y)); albedo = mix(albedo, mix(vec3(1.,.90,.92), vec3(.89,.92,1.), step(.5, h)), step(.62, h + .25*step(.5, h))*.85); albedo *= mix(.86, 1., gap); }`;
const TILES = `{ float r = floor(uv.y/1.5), x = uv.x/1.7 + .5*mod(r, 2.); vec2 f = vec2(fract(x) - .5, fract(uv.y/1.5)); float e = f.y - (1. - 3.2*f.x*f.x)*.5; albedo *= .90 + .14*smoothstep(.0, .5, abs(e)) ; }`;
/** Clipped by a gardener with nail scissors: two tones of leaf and a few white flowers. */
const SHRUB = `{ vec3 q = wpos*1.1; float a = noise(q.xz + q.y*.7), b = noise(q.zy*1.7 + 5.); albedo *= mix(.80, 1.08, smoothstep(.42, .52, a*.6 + b*.4)); albedo = mix(albedo, vec3(1.), step(.88, noise(q.xy*2.3 + q.z*1.3))); }`;
/** Three blades going round, seen as one sees them: more as a shimmer than as wood. */
const BLUR = `{ float a = atan(uv.x, uv.y)/6.2832*3. + time*7.7, b = smoothstep(.5, .1, abs(fract(a) - .5)*1.6); albedo = mix(vec3(1.), vec3(.85,.62,.40), b*.8); alpha = .16 + .5*b; }`;
/** Red, white and blue lozenges: whatever has them round its edge is in a hurry. */
const AIRMAIL = `{ float d = fract((uv.y + uv.x*.5)/9.); vec3 c = d < .25 ? vec3(.93,.30,.32) : d > .5 && d < .75 ? vec3(.27,.52,.88) : albedo; albedo = mix(albedo, c, step(n.y, .55)*step(-.35, n.y)); }`;
/** Seven colours side by side, as soft as chalk, with sparks that run ahead of whoever slides down. u = -1 .. 1 across, v = units along. */
const RAINBOW = `{ float x = (uv.x*.5 + .5)*7.; float i = clamp(floor(x), 0., 6.), f = fract(x); vec3 c = i < 1. ? vec3(1.,.50,.55) : i < 2. ? vec3(1.,.70,.42) : i < 3. ? vec3(1.,.90,.46) : i < 4. ? vec3(.58,.90,.55) : i < 5. ? vec3(.46,.82,.98) : i < 6. ? vec3(.56,.62,1.) : vec3(.80,.58,.98);
  albedo = c*(1. - .07*smoothstep(.08, .0, min(f, 1. - f))); float s = hash21(vec2(i, floor(uv.y/3. - time*5.))); emissive = c*.16 + vec3(1.)*step(.93, s)*smoothstep(.30, .05, length(vec2(f - .5, (fract(uv.y/3. - time*5.) - .5)*1.4)))*.8; }`;
/** A meadow in two greens, laid down by the wind, with the shadows of clouds passing over it. */
const MEADOW = `{ float a = noise(wpos.xz*.09), b = noise(wpos.xz*.8 + a*4.); albedo *= mix(.90, 1.07, smoothstep(.44, .56, a)); albedo = mix(albedo, albedo*vec3(.86,.94,.80), smoothstep(.62, .68, b)*.7); float s = noise(wpos.xz*.022 + vec2(time*.05, -time*.04)); albedo *= mix(vec3(1.), vec3(.80,.86,.98), smoothstep(.55, .66, s)); albedo = mix(vec3(.72,.80,.98), albedo, smoothstep(-9., 6., wpos.y)); }`;
/** Trodden earth between the beans: furrows along it, crumbs at the edge. u = -1 .. 1 across. */
const SOIL = `{ float a = abs(uv.x), n1 = noise(wpos.xz*1.3); if (a + n1*.16 > .97) albedo = vec3(.58,.80,.42); float f = abs(fract(uv.x*4.) - .5); albedo *= .92 + .12*smoothstep(.1, .3, f + n1*.1); albedo = mix(albedo, albedo*1.1, step(.8, noise(wpos.xz*2.4))); }`;
/** Something that grew a hundred feet overnight: smooth, with paler fibres that wind round it. */
const STEM = `{ float t = atan(n.x, n.z)*1.9 + wpos.y*.16; float f = noise(vec2(t*2.2, wpos.y*.05 + wpos.x*.03)); albedo *= mix(.86, 1.14, smoothstep(.40, .60, f)); albedo = mix(albedo, albedo*vec3(.80,.92,.86), smoothstep(.2, -.7, n.y)*.6); }`;
/** A leaf: a pale rib, veins that leave it at a slant, a darker rim. */
const VEINS = `{ float a = abs(uv.x), v = abs(fract(uv.y/3.2 - a*.9) - .5)*2.; albedo *= mix(1., .90, smoothstep(.0, 1., a)); albedo = mix(albedo, albedo*1.22, max(smoothstep(.07, .04, a), smoothstep(.12, .05, v)*.7)); albedo = mix(albedo, albedo*vec3(.72,.86,.74), smoothstep(.93, .95, a)); }`;
/** Bands across a tail (or a stocking). */
const RINGS = `{ float r = abs(fract(uv.y/24.) - .5)*2. + .12*noise(uv*vec2(.8,.5)); albedo = mix(albedo, albedo*vec3(1.,.74,.64), smoothstep(.62, .68, r)); }`;

export function mats(k: TrackKit, weather = FAIR): void {
  k.mat('flat', { color: C.white }); k.mat('shine', { color: C.white, spec: 0.6 }); k.mat('lamp', { color: C.white, shade: 'glow', emissive: 0.9 }); 
  k.mat('cloud', { color: C.white, shade: 'unlit', ink: 0.3, foot: 'snow', surf: 'slick', glsl: cloud(weather.day, weather.late) }); k.mat('sea', { color: C.white, shade: 'unlit', ink: 0, glsl: sea(weather) }); k.mat('far', { color: C.white, shade: 'unlit', ink: 0.12, glsl: far(weather) }); k.mat('storm', { color: C.white, shade: 'unlit', ink: 0.3, foot: 'snow', surf: 'slick', glsl: cloud(...weather.storm) });
  k.mat('lane', { color: '#ffe4d8', foot: 'snow', glsl: lane('1.,1.,1.', '1.,.58,.70', '1.,.76,.26') }); k.mat('stormlane', { color: '#d5cdf2', foot: 'snow', glsl: lane('.93,.91,1.', '.62,.54,.90', '1.,.86,.36') });
  k.mat('rainbow', { color: C.white, scale: 1, foot: 'glass', glsl: RAINBOW }); k.mat('meadow', { color: '#9bd676', surf: 'rough', foot: 'grass', glsl: MEADOW }); k.mat('soil', { color: '#e8bd86', scale: 1, foot: 'dirt', glsl: SOIL });
  k.mat('vine', { surf: 'slick', color: '#7cd662', foot: 'leaves', glsl: STEM }); k.mat('leaf', { color: '#8be068', scale: 1, double: true, foot: 'leaves', glsl: VEINS }); k.mat('worn', { color: '#d6f59a', scale: 1, double: true, foot: 'leaves', glsl: `{ float a = abs(uv.x) + .05*abs(sin(uv.y*1.3)); albedo = mix(albedo, vec3(1.), smoothstep(.86, .88, a)); float d = fract(uv.y/7.); albedo = mix(albedo, vec3(1.,.78,.28), step(d, .42)*smoothstep(.10, .07, abs(uv.x))); }` }); 
  k.mat('wing', { color: C.white, foot: 'cloth', spec: 0.25 }); k.mat('fur', { color: C.fur, foot: 'carpet', scale: 1, glsl: RINGS }); k.mat('stone', { color: '#fffaf4', foot: 'stone', glsl: BLOCKS }); k.mat('court', { color: C.white, foot: 'stone', glsl: COURTYARD }); k.mat('roof', { color: C.white, scale: 1, spec: 0.15, glsl: TILES }); k.mat('cloth', { color: C.white, double: true, foot: 'cloth' }); k.mat('shrub', { color: C.white, foot: 'leaves', glsl: SHRUB }); k.mat('coins', { color: C.gold, spec: 0.8, glsl: `{ vec2 p = wpos.xz*1.5 + wpos.y*vec2(.9,.7), c = floor(p), f = fract(p) - .5; float r = length(f); albedo *= .82 + .3*hash21(c); albedo = mix(albedo*.72, albedo, smoothstep(.50, .42, r)); emissive = vec3(1.,.85,.35)*step(.985, hash21(c + floor(time*2.)))*step(r, .3); }` });
  k.mat('skin', { color: '#fff0d8', foot: 'cloth', scale: 1, glsl: `{ float r = abs(fract(length(uv)*.16) - .5); albedo *= .95 + .08*step(.4, r); }` }); 
  k.mat('rope', { tex: 'sisal', color: C.white, color2: '#d9b8b0', scale: 6, surf: 'scratch' }); k.mat('blur', { color: C.white, shade: 'glass', alpha: 0.4, double: true, ink: 0, scale: 1, glsl: BLUR }); k.mat('airmail', { color: C.cream, scale: 1, spec: 0.2, glsl: AIRMAIL }); k.mat('deck', { tex: 'planks', color: '#f3cf9c', color2: '#c98f5a', scale: 9 }); k.mat('kraft', { tex: 'cardboard', color: C.kraft, scale: 5 }); k.mat('canopy', { color: C.white, double: true, scale: 1, glsl: `albedo = mix(albedo, vec3(1.), step(.5, fract(uv.x/5.236)));` });
}

type Extra = Partial<Prim> & Record<string, unknown>;
export const flat = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'flat', tint, at, ...o });
export const shine = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'shine', tint, at, ...o });
export const lamp = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'lamp', tint, at, solid: false, ...o });

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#2f86e6', mid: '#c9ecff', bottom: '#fff1e6', clouds: { color: '#ffffff', shadow: '#c3d6f6', amount: 0.16, speed: 0.6, style: 'puffy' }, disc: { dir: [0.5, 0.5, 0.42], size: 0.06, color: '#fff6d2', glow: 0.6, kind: 'sun' } },
  fog: { color: '#cfe8fb', near: 260, far: 1500, max: 0.85 },
  sun: { dir: [0.5, 0.72, 0.36], color: '#fff4e2', intensity: 0.84, shadow: '#6f7ad2', shadowStrength: 0.55 }, ambient: { sky: '#dfeaff', ground: '#f6cfc6', intensity: 0.47 },
  shade: { hatch: 'none', softness: 0.05, wobble: 0.1, rim: 0.3, ao: 0.35 }, ink: { color: '#4a5a9c', width: 1.4, fadeNear: 90, fadeFar: 420 },
  bloom: { strength: 0.35, threshold: 1 }, grade: { exposure: 0.95, saturation: 1.18, contrast: 1.1, temperature: 0.04, vignette: 0.12 }, wind: { dir: [-0.4, 0, 0.9], strength: 0.9 }, fade: 1.6, ambientFx: [{ kind: 'rain', amount: 0.5, look: 'storm' }],
  // the day goes on: noon, a warmer second lap, the evening in which she wakes; and between the two storms it is always the same weather
  wear: (c) => (c.finalT >= 0 && c.lap >= 3 ? 'late' : c.s > STORMY[0] && c.s < STORMY[1] ? 'storm' : c.lap === 2 ? ['', 'late', 0.3] : ''),
  looks: {
    storm: { sky: { top: '#46509e', mid: '#a5a6e6', bottom: '#cfc2ee', clouds: { color: '#d9d4f6', shadow: '#7f83c8', amount: 0.42 }, disc: { size: 0.0005, glow: 0 } }, fog: { color: '#a9abdf', near: 130, far: 760 }, sun: { color: '#e2dcff', intensity: 0.7, shadow: '#4d50a8' }, ambient: { sky: '#c4c6f4', ground: '#b9a6dc', intensity: 0.55 }, ink: { color: '#363a7a' }, grade: { contrast: 1.1 } },
    late: {
      sky: { top: '#5a78e0', mid: '#ffd0b4', bottom: '#ffb7a0', clouds: { color: '#fff0dc', shadow: '#e39ab8', amount: 0.36 }, disc: { dir: [0.62, 0.26, 0.52], size: 0.08, color: '#fff0b8', glow: 0.8 } }, fog: { color: '#f6c9d2', near: 260, far: 1300 },
      sun: { dir: [0.62, 0.42, 0.5], color: '#ffdcb0', intensity: 0.88, shadow: '#7a5cc4', shadowStrength: 0.52 }, ambient: { sky: '#e9dcf6', ground: '#eeb4b4', intensity: 0.5 }, ink: { color: '#5a3f86' }, grade: { saturation: 1.2, temperature: 0.07 },
    },
  },
};
