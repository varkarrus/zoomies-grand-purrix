// Silent Pill, part 2: the paint box, and the siren. Three looks: the practice (tired green light), the fog outside, and the other side (rust, wire and red lamps).
// Every wall, floor and ceiling knows both of its faces: uWear.x is the share of the other one, and the wallpaper comes off in strips as it grows.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { SIREN } from './vet_plan.ts';

export const MINT = '#a9d3bd', PALE = '#eef0dc', CREAM = '#f6edcf', JADE = '#5f9c86', BOTTLE = '#2f5f55', WHITE = '#f7f7f0', STEEL_ = '#b9c8cc', DARK = '#26222e', INK = '#1d1a2a', RED = '#d8343c', BLOOD_ORANGE = '#ff6a2a', YELLOW = '#f2c94a', PILL = '#ff7f96', SKY = '#7fc4d8', LATEX = '#dfe9f2', AMBER = '#ffb04a';

interface Extra { sides?: number; seg?: number; step?: number; arc?: number; open?: boolean; flat?: boolean; r2?: number; part?: number; squash?: number; straight?: boolean; closed?: boolean; round?: number; sag?: number; wave?: number; folds?: number; h0?: number; holes?: [number, number][][] }
export type Paint = (tint?: Hex | number, at?: V3, o?: Partial<Prim> & Extra) => Prim & Extra;
const brush = (mat: string): Paint => (tint, at, o) => ({ mat, tint, at, ...o });
/** White paints that take their colour from the tint, so that whatever has no pattern shares a handful of draw calls. */
export const matte = brush('paint'), gloss = brush('gloss'), lamp = brush('lamp'), thin = brush('thin'), metal = brush('metal'), wood = brush('planks');

/** A colour as the shader wants it. */
export const vec = (h: Hex): string => { const n = parseInt(h.slice(1), 16), f = (v: number): string => ((v / 255) ** 2.2).toFixed(3); return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };

const FOGGY = '#aeb9b9', HELL = '#1d100d';
export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#8fa3a2', mid: '#b9c6c0', bottom: '#8f9c98' },
  fog: { color: '#a9bdb0', near: 90, far: 420, max: 0.75 },
  sun: { dir: [0.28, 0.92, 0.26], color: '#f1fbe6', intensity: 0.72, shadow: '#3f6a78', shadowStrength: 0.5 },
  ambient: { sky: '#dcefdd', ground: '#a8a68a', intensity: 0.62 },
  shade: { steps: 2, softness: 0.05, wobble: 0.2, hatch: 'lines', hatchScale: 7, hatchStrength: 0.12, rim: 0.3, rimColor: '#f2fff0', ao: 0.65, brush: 0.85 },
  ink: { color: INK, width: 1.7, strength: 0.94, wobble: 1.3, boil: 7, fadeNear: 90, fadeFar: 380 },
  bloom: { strength: 0.5, threshold: 0.95, radius: 0.75 },
  grade: { exposure: 1, contrast: 1.06, saturation: 0.96, temperature: -0.05, vignette: 0.3, paper: 0.4, grain: 0.05, chroma: 0.04 },
  wind: { dir: [-1, 0, 0.3], strength: 0.5 },
  mist: { floor: 0, top: 7, density: 0, lit: '#e4ece8', shade: '#8f9fa2', box: [-140, 118, 250, 130], close: 4 },
  ambientFx: [{ kind: 'embers', amount: 0.9, color: '#ff8a4a', look: 'other' }, { kind: 'snow', amount: 0.35, color: '#d8c8c0', look: 'other' }, { kind: 'dust', amount: 0.5, color: '#ffffff', look: 'fog' }],
  looks: {
    other: {
      sky: { top: '#120a09', mid: '#4a2416', bottom: '#1a0d0a' }, fog: { color: HELL, near: 44, far: 230, max: 0.94 },
      sun: { color: '#ffb488', intensity: 0.46, shadow: '#1c1420', shadowStrength: 0.75 }, ambient: { sky: '#a8725a', ground: '#4c2a24', intensity: 0.6 }, shade: { rimColor: '#ff7a4a', rim: 0.55, hatchStrength: 0.2 },
      ink: { color: '#0f0509' }, grade: { contrast: 1.14, saturation: 0.94, temperature: 0.06, vignette: 0.48, grain: 0.11, chroma: 0.35 }, bloom: { strength: 0.75 },
    },
    fog: {
      sky: { top: FOGGY, mid: '#b6c0bf', bottom: '#9fabac' }, fog: { color: FOGGY, near: 20, far: 128, max: 0.98 }, sun: { color: '#f2f5ee', intensity: 0.42, shadow: '#5f7484', shadowStrength: 0.42 },
      ambient: { sky: '#dfe8e6', ground: '#a3abaa', intensity: 0.72 }, grade: { saturation: 0.86, contrast: 1.02, temperature: -0.1, vignette: 0.34 }, mist: { density: 0.034 },
    },
  },
  // while the place is being shown the fog holds back a little, or nobody would see it; with the countdown it closes in
  // outside there is fog; from the corridor to the table the siren goes; below stairs it is always like that; and on the last lap it does not stop at all
  wear: (c) => (c.t < -3.79 ? ['', 'fog', 0.4] : c.finalT >= 0 && c.lap === c.laps && c.s < 1238 ? 'other' : c.s < 128 || c.s > 1238 ? 'fog' : (c.s > SIREN.from && c.s < SIREN.to) || c.s > SIREN.cellar ? 'other' : ''),
  fade: 1.5,
};

/** What is behind every wall. Expects `h` (along the surface) and `v` (up, or across a floor); leaves `under` and its own light `glow`. */
const BEHIND = `float ru = noise(vec2(h*1.7, v*.10)), rb = fbm(vec2(h, v)*.16); vec3 under = mix(${vec('#84492c')}, ${vec('#332020')}, smoothstep(.25, .75, rb)); under = mix(under, ${vec('#c96a30')}, .55*smoothstep(.62, .9, ru)); vec3 glow = under*.10;
  vec2 pn = vec2(h/13., v/11.), pi = floor(pn), pf = fract(pn); float hole = step(.52, hash21(pi + 3.))*step(.04, pf.x)*step(pf.x, .96)*step(.05, pf.y)*step(pf.y, .95), dg = min(abs(fract((h + v)*.42) - .5), abs(fract((h - v)*.42) - .5)), aa = fwidth(h + v)*.42 + .001, wire = mix(1. - smoothstep(.07, .07 + aa, dg), .22, smoothstep(.12, .5, aa));
  vec3 deep = mix(${vec('#170806')}, ${vec('#a84a1a')}, .55*smoothstep(.35, .95, noise(vec2(h*.07 + time*.12, v*.09)))); under = mix(under, mix(deep, ${vec('#b8694a')}, wire), hole); glow += deep*.9*hole*(1. - wire); under *= 1. - .45*(1. - smoothstep(.0, .035, min(min(pf.x, 1. - pf.x), min(pf.y, 1. - pf.y))))*(1. - hole);`;
/** The wallpaper on its way down. `H` = where it begins, `L` = how long the strips are. */
const PEEL = (H: number, L: number): string => `float st = h*.36 + .55*noise(vec2(h*.31, v*.12)), sid = floor(st), sr = hash21(vec2(sid, 5.)), cur = uWear.x*1.62 - .5*sr - (${H.toFixed(1)} - v)/${L.toFixed(1)} - .10*noise(vec2(h*2.3, v*.8)), off = smoothstep(.0, .012, cur), curl = smoothstep(-.10, -.012, cur)*(1. - off)*step(.02, uWear.x);
  albedo = mix(albedo, albedo*.55 + ${vec('#fff4d8')}*.42, curl*.8); albedo = mix(albedo, under*(1. - .55*smoothstep(.07, .0, cur)), off); emissive = mix(emissive, glow, off);`;
const WALLS = 'float h = abs(n.x) > abs(n.z) ? wpos.z : wpos.x, v = wpos.y;', FLOORS = 'float h = wpos.x, v = wpos.z;';
/** A floor does not peel, it rots: from the middle of every plate outwards. */
const ROT = `float ro = smoothstep(.0, .03, uWear.x*1.5 - .25 - .9*noise(wpos.xz*.16)); albedo = mix(albedo, under, ro); emissive = mix(emissive, glow, ro);`;
/** The bars of a grating, and what glimmers below them. */
const GRATE = `float gx = abs(fract(wpos.x*.62) - .5), gz = abs(fract(wpos.z*.155) - .5), gw = fwidth(wpos.x)*.62 + .001, bar = mix(1. - smoothstep(.20, .20 + gw, gx), .45, smoothstep(.25, .8, gw)); bar = max(bar, 1. - smoothstep(.04, .05 + gw, gz)); vec3 low = mix(${vec('#150608')}, ${vec('#b8561c')}, .7*smoothstep(.4, .95, noise(wpos.xz*.055 + vec2(time*.10, -time*.06))));`;

export function paints(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff', foot: 'wood' }); k.mat('gloss', { color: '#ffffff', spec: 0.75, foot: 'tile' }); k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 1.15 }); k.mat('thin', { color: '#ffffff', double: true, foot: 'cloth' });
  k.mat('metal', { color: '#ffffff', spec: 0.9, foot: 'metal', glsl: `float s = noise(vec2(wpos.x + wpos.z, wpos.y)*vec2(.5, 3.)); albedo *= .90 + .16*s; vec3 r = mix(${vec('#8a3d22')}, ${vec('#4a221e')}, noise(wpos.xz*.9 + wpos.y)); albedo = mix(albedo, r, .85*uWear.x*smoothstep(.30, .52, noise(wpos.xz*.4 + wpos.y*.31)));` });
  k.mat('planks', { tex: 'planks', color: '#ffffff', color2: '#7a6a62', scale: 12 });
  // -- walls: green gloss to the height of a wet dog, cream above it, and a great deal of nothing behind
  k.mat('clinic', { color: '#ffffff', surf: 'slick', foot: 'stone', glsl: `${WALLS} float w = fwidth(v) + .02; vec2 q = vec2(h, v)*vec2(.17, .17); q.x += .5*mod(floor(q.y), 2.); vec2 c = fract(q) - .5; float bone = min(min(length(abs(c) - vec2(.13, .035)) - .035, length(abs(c) - vec2(.13, -.035)) - .035), max(abs(c.x) - .13, abs(c.y) - .022)); albedo *= 1. - .14*smoothstep(.012, .0, bone)*smoothstep(.12, .03, fwidth(q.y));
    float stain = smoothstep(.62, .8, noise(vec2(h*.09, v*.05 + 4.))); albedo = mix(albedo, albedo*${vec('#e8d8b0')}, .5*stain); albedo = mix(${vec('#86c0a6')}*(.92 + .10*noise(vec2(h*.4, v*.3))), albedo, smoothstep(9. - w, 9. + w, v)); albedo = mix(albedo, ${vec(BOTTLE)}, smoothstep(w, .0, abs(v - 9.2) - .42)); albedo = mix(albedo, ${vec(BOTTLE)}, smoothstep(w, .0, v - 1.2)); albedo *= mix(.72, 1., smoothstep(-1., 9., v)); ${BEHIND} ${PEEL(37, 40)}` });
  k.mat('tiled', { tex: 'tiles', color: '#ffffff', color2: '#93aaa4', scale: 14, surf: 'slick', glsl: `${WALLS} albedo *= mix(.7, 1., smoothstep(-2., 14., v)); ${BEHIND} ${PEEL(55, 58)}` });
  k.mat('ceiling', { color: '#e9efe0', foot: 'stone', surf: 'slick', glsl: `${FLOORS} vec2 c = abs(fract(wpos.xz/10.) - .5); albedo *= 1. - .3*smoothstep(.485, .495, max(c.x, c.y)); albedo *= .93 + .1*step(.8, hash21(floor(wpos.xz/10.))) - .25*step(.94, hash21(floor(wpos.xz/10.) + 9.)); ${BEHIND} ${ROT}` });
  // -- floors. What one runs on is the light band: "please follow the line"
  k.mat('lino', { tex: 'checker', color: '#b5cbbb', color2: '#8fae9f', color3: '#7f9c90', scale: 28, spec: 0.35, foot: 'tile', glsl: `${FLOORS} float d = smoothstep(.55, .8, noise(wpos.xz*.06)); albedo *= 1. - .16*d; ${BEHIND} under *= .62; ${ROT}` });
  const line = (edge: string, base: string): string => `float a = abs(uv.x), w = fwidth(uv.x) + .02; vec3 c = ${base}; c = mix(c, ${edge}, smoothstep(w, -w, abs(a - 6.7) - .32)); c = mix(c, ${edge}, .8*smoothstep(w, -w, abs(a - 5.7) - .12)); albedo *= c; emissive += albedo*.20; ${GRATE} float ro = smoothstep(.0, .05, uWear.x*1.5 - .3 - .7*noise(wpos.xz*.21)); vec3 g = mix(low, ${vec('#f0c08a')}*(.86 + .2*noise(wpos.xz*.7)), bar); g = mix(g, ${vec('#ff8a3a')}, smoothstep(w, -w, abs(a - 6.7) - .3)); albedo = mix(albedo, g, ro); emissive = mix(emissive, low*1.0*(1. - bar) + g*.34*bar + ${vec('#ff7a2a')}*.6*smoothstep(w, -w, abs(a - 6.7) - .3), ro);`;
  k.mat('line', { color: '#ffffff', scale: 1, spec: 0.4, foot: 'tile', glsl: line(vec('#e0554a'), `${vec('#fbf1cf')}*(.95 + .07*noise(uv*.5))*(1. - .10*step(.5, fract(uv.y/14.))*step(a, 5.4))`) });
  // the carpet of a certain hotel, with fish on it
  k.mat('carpet', { color: '#ffffff', scale: 1, foot: 'carpet', glsl: `vec2 p = uv*.21; vec2 r = vec2(1., 1.7320508), hf = r*.5, A = mod(p, r) - hf, B = mod(p - hf, r) - hf, g = dot(A, A) < dot(B, B) ? A : B; float hx = max(abs(g.x), dot(abs(g), vec2(.5, .8660254))), a = abs(uv.x), w = fwidth(p.x) + .002; vec3 c = ${vec('#e2572c')}; c = mix(c, ${vec('#f6b04a')}, smoothstep(-w, w, hx - .20)); c = mix(c, ${vec('#6a2430')}, smoothstep(-w, w, hx - .31)); c = mix(c, ${vec('#ef6a34')}, smoothstep(-w, w, hx - .40));
    vec2 f = g*vec2(1., 1.); float body = length((f - vec2(0., .02))*vec2(2.1, 1.25)) - .125, tail = max(abs(f.x) - (-.085 - f.y)*.75, abs(f.y + .125) - .045); c = mix(c, ${vec('#5a2030')}, smoothstep(w, -w, min(body, tail))*step(hx, .2)); c = mix(c, ${vec('#f3c868')}, smoothstep(.06, -.06, abs(a - 7.35) - .28)); c = mix(c, ${vec('#5a2030')}, smoothstep(-.06, .06, a - 7.72)); albedo *= c; emissive += c*.24;
    ${GRATE} float ro = smoothstep(.0, .05, uWear.x*1.5 - .35 - .7*noise(wpos.xz*.21)); vec3 k = mix(low, mix(c*.35 + ${vec('#e8b080')}*.8, ${vec('#ffd0a0')}, .3), bar); albedo = mix(albedo, k, ro); emissive = mix(emissive, low*(1. - bar) + k*.36*bar + ${vec('#ff7a2a')}*.6*smoothstep(.06, -.06, abs(a - 7.35) - .28), ro);` });
  k.mat('bridge', { color: '#ffffff', scale: 1, foot: 'metal', glsl: `float a = abs(uv.x), w = fwidth(uv.x) + .02; ${GRATE} vec3 g = mix(low*.6, ${vec('#efb27a')}*(.72 + .4*noise(wpos.xz*.5)), bar); g = mix(g, ${vec('#ff9a4a')}, smoothstep(w, -w, abs(a - 7.2) - .35)); albedo *= g; emissive += low*.7*(1. - bar) + g*.42*bar + ${vec('#ff7a2a')}*.7*smoothstep(w, -w, abs(a - 7.2) - .35);` });
  k.mat('wet', { tex: 'asphalt', color: '#8f9da3', color2: '#66757c', color3: '#a9b6ba', scale: 12, spec: 0.25, glsl: `float a = abs(uv.x*12.), w = fwidth(a) + .03, dash = step(.42, fract(uv.y*12./9.)); albedo *= mix(1.25, 1.55, noise(wpos.xz*.12)); albedo = mix(albedo, ${vec('#fff6d2')}, smoothstep(w, -w, abs(a - 8.1) - .34)); albedo = mix(albedo, ${vec('#fff6d2')}, .55*smoothstep(w, -w, a - .28)*dash); emissive += albedo*(.12 + .30*smoothstep(w, -w, abs(a - 8.1) - .34)) + ${vec('#ff5a2a')}*.10*uWear.x;` });
  k.mat('tarmac', { tex: 'asphalt', color: '#5f6e76', color2: '#48565e', color3: '#76868c', scale: 14, spec: 0.2, surf: { type: 'rough', foot: 'stone' } });
  // where there is no wall any more: mesh, dark, and somebody who looks back
  k.mat('abyss', { color: '#ffffff', foot: 'metal', surf: 'slick', ink: 0.4, glsl: `${WALLS} vec2 m = abs(fract(vec2(h + v, h - v)*.21) - .5); float me = smoothstep(.46, .49, max(m.x, m.y))*step(.35, noise(vec2(h, v)*.05)); vec3 c = mix(${vec('#0c0807')}, ${vec('#2c1a14')}, fbm(vec2(h, v)*.07)); albedo = mix(c, ${vec('#5a3626')}, me*.55); emissive = c*.10; vec2 g = vec2(h/17., v/9.), id = floor(g), f = (fract(g) - .5)*vec2(17., 9.); float on = step(.80, hash21(id + 11.))*step(.12, fract(time*.13 + hash21(id)))*step(.5, abs(n.y) < .5 ? 1. : 0.), e = min(length((f - vec2(-1.1, 0.))*vec2(1., 1.25)), length((f - vec2(1.1, 0.))*vec2(1., 1.25))); vec3 y = mix(${vec('#ffd84a')}, ${vec('#8fe8b0')}, step(.93, hash21(id + 11.))); float sl = smoothstep(.12, .2, min(abs(f.x - 1.1), abs(f.x + 1.1))); emissive += y*on*smoothstep(.62, .5, e)*sl*1.1;` });
  k.mat('rust', { color: '#ffffff', foot: 'metal', surf: 'slick', glsl: `${WALLS} ${BEHIND} float up = smoothstep(${(-64).toFixed(1)}, -4., wpos.y); albedo *= under*mix(.55, 1.15, up); emissive += glow*1.1 + ${vec('#ff3a1a')}*.05*(1. - up);` });
  k.mat('slab', { tex: 'concrete', color: '#b88a78', color2: '#6a4444', scale: 13, glsl: `emissive += albedo*vec3(.20,.09,.06);` });
  k.mat('slabwall', { tex: 'concrete', color: '#8f7f7c', color2: '#5a4448', scale: 13, surf: 'slick' });
  k.mat('sponge', { color: '#ffd45a', scale: 1, foot: 'cloth', glsl: `vec2 q = uv*.7, id = floor(q), f = fract(q) - .5; float r = .10 + .22*hash21(id), h = smoothstep(r + .06, r, length(f + .25*(vec2(hash21(id + 3.), hash21(id + 7.)) - .5))); albedo = mix(albedo, albedo*${vec('#c8862a')}, h*.8); emissive += albedo*.22;` });
  k.mat('panel', { tex: 'panelling', color: '#4f8f7c', color2: '#24443e', scale: 8, surf: 'slick', glsl: `emissive += albedo*.10; albedo = mix(albedo, albedo*${vec('#c86a4a')}, uWear.x*.8);` }); k.matLike('tableside', 'gloss', { surf: 'slick' }); k.matLike('frame', 'gloss', { color: '#e9efe2', surf: 'slick' });
  k.mat('duct', { tex: 'metalplate', color: '#c4d2d4', color3: '#a5744f', scale: 10, spec: 0.5, foot: 'metal', surf: 'slick', glsl: `emissive += albedo*vec3(.10,.14,.13); albedo = mix(albedo, albedo*${vec('#d07a52')}, uWear.x*.9);` });
  k.mat('ductfloor', { tex: 'metalplate', color: '#eef4ec', color2: '#d8483c', scale: 11, spec: 0.5, foot: 'metal', glsl: `albedo *= .84; emissive += albedo*vec3(.12,.14,.11); albedo = mix(albedo, albedo*${vec('#f0a070')}, uWear.x*.8);` });
  k.mat('sisal', { tex: 'sisal', color: '#ecc58c', color2: '#a9703f', scale: 5, surf: 'scratch', glsl: 'emissive += albedo*vec3(.26,.18,.10);' });
  k.mat('cork', { color: '#d8a46a', surf: { type: 'scratch', foot: 'wood' }, glsl: `float s = noise(wpos.xz*3. + wpos.y*2.7); albedo *= .78 + .42*step(.45, s); emissive += albedo*vec3(.22,.14,.07);` });
  k.mat('curtain', { color: '#ffffff', double: true, surf: { type: 'scratch', foot: 'cloth' }, scale: 1, glsl: `vec2 q = uv*vec2(.32, .32); q.x += .5*mod(floor(q.y), 2.); vec2 c = fract(q) - .5; float body = length(c*vec2(1.5, 2.6) - vec2(.05, 0.)) - .30, tail = max(abs(c.y) - (-.10 - c.x)*.9, abs(c.x + .24) - .10); float w = fwidth(q.x) + .01; albedo = mix(albedo, ${vec('#5fb8c8')}, .75*smoothstep(w, -w, min(body, tail))*smoothstep(.4, .1, w)); emissive += albedo*.16; albedo = mix(albedo, albedo*${vec('#d8906a')}, .85*uWear.x);` });
  k.mat('glass', { color: '#d2f0ec', shade: 'glass', alpha: 0.2, spec: 1, ink: 0.5, surf: 'slick', double: true });
  // -- lights that have moods: green in the fog and in the practice, red on the other side; a few of them are dying
  k.mat('tube', { color: '#f4ffe8', shade: 'glow', emissive: 1.5, glsl: `float id = floor(wpos.x/19.) + 7.*floor(wpos.z/23.), h1 = hash21(vec2(id, 2.)), bad = step(.72, h1)*step(.86, noise(vec2(time*9., id))); vec3 e = emissive*(1. - .85*bad); emissive = mix(e, ${vec('#ff3a1c')}*1.6*(.75 + .35*sin(time*3.1 + id)), uWear.x);` });
  k.mat('eyes', { color: '#ffffff', shade: 'glow', emissive: 1.2, glsl: `vec2 id = floor(wpos.xz/3.); float shut = step(.955, fract(time*.21 + hash21(id))); vec3 c = mix(${vec('#d8ff5a')}, ${vec('#ff5a24')}, uWear.x); albedo = c; emissive = c*mix(1.7, .02, shut);` });
  k.mat('telly', { color: '#ffffff', shade: 'glow', emissive: 1, scale: 1, foot: 'glass', glsl: `vec2 q = uv; float sn = hash21(floor(q*vec2(9., 9.)) + floor(time*18.)), well = length((q - vec2(8., 4.6))*vec2(.62, 1.5)); vec3 c = mix(${vec('#5f6f70')}, ${vec('#aebcb4')}, smoothstep(.0, 10., q.y)); c = mix(c, ${vec('#4a5a56')}, smoothstep(5.3, 5.0, q.y + .5*noise(q*2.))); c = mix(c, ${vec('#8f9a92')}*(.7 + .5*step(.5, fract(q.x*.8 + .5*step(.5, fract(q.y*.7))))), smoothstep(2.1, 2.0, abs(q.x - 8.))*step(1.8, q.y)*step(q.y, 4.8)); c = mix(c, ${vec('#0d1214')}, smoothstep(1.02, .98, well/1.35)); c = mix(c, ${vec('#c8d0c8')}, .8*smoothstep(.08, .0, abs(well/1.35 - 1.12) - .06)); c *= .78 + .34*sn + .10*sin(q.y*9. - time*7.); albedo = c; emissive = c*1.15;` });
  k.mat('kibble', { tex: 'gravel', color: '#c98a4a', color2: '#7a4a2a', scale: 5, foot: 'stone', glsl: 'emissive += albedo*vec3(.12,.07,.03);' });
  k.mat('wool', { tex: 'fabric', color: '#ffffff', color2: '#c4bcc0', scale: 5, double: true, foot: 'cloth' });
}
