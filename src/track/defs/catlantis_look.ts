// CATLANTIS, the paints: noon on a beach and noon under it, late sun for the last lap, and what light does to stone under fifty units of water.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as P from './catlantis_plan.ts';

export const C = {
  ink: '#1b2a4a', white: '#ffffff', cream: '#fff3da', foam: '#eafcff', sand: '#f7dfa6', wet: '#e3bd7e', coral: '#ff7a5c', pink: '#ff8fb4', red: '#ee4b4b', orange: '#ff9f43', sun: '#ffd23f', mint: '#8fe3c4', aqua: '#4fd0dc', sky: '#8fd4f5', blue: '#2f7fd0', navy: '#27457f',
  violet: '#8f74e8', lilac: '#c9b3ff', green: '#4fb46a', kelp: '#4b9a4a', weed: '#7fbf4f', palm: '#5cb85c', wood: '#d9a066', drift: '#a8764c', bark: '#7a5238', stone: '#e3eee8', shade: '#b4cfd0', gold: '#ffc83d', brass: '#d99a2b', pearl: '#f8f0ff', rope: '#dcb57e',
} satisfies Record<string, Hex>;

const f = (x: number): string => x.toFixed(4);
/** The net of light on everything under the surface; dry things are left alone. `k` strength, `s` size of its meshes. */
export const caustics = (k: number, s = 0.13): string => `{ float dp = smoothstep(.5, -5., wpos.y); if (dp > 0.) { vec2 cq = (abs(n.y) > .45 ? wpos.xz : vec2(wpos.x + wpos.z, wpos.y*.7))*${f(s)}; float ca = noise(cq + vec2(time*.15, time*.11)), cb = noise(cq*1.31 - vec2(time*.13, -time*.09) + 17.); float cc = 1. - smoothstep(0., .14, abs(ca - cb)); emissive += (albedo*.7 + .05)*vec3(.55,.95,.9)*cc*cc*dp*${f(k)}*(.45 + .55*max(n.y, 0.)); } }`;
/** Water gets bluer the deeper one looks: the foot of every cliff sinks into the dark. */
const DEEPER = `{ float dd = smoothstep(-8., -70., wpos.y); albedo = mix(albedo, albedo*vec3(.42,.72,.95), dd*.55); }`;

/** The pavement of the promenade: black and white waves, laid by hand, as at the most famous beach there is; and sand that blew over it. */
const WAVES = `{ float w = wpos.z*.62 + 1.15*sin(wpos.x*.36) ; float e = fwidth(w)*1.2 + .02, b = abs(fract(w*.5) - .5)*2.; float s = smoothstep(.5 - e, .5 + e, b); albedo = mix(vec3(.93,.90,.82), vec3(.20,.36,.47), s*.85);
  vec2 g = wpos.xz*1.6; vec2 c = abs(fract(g) - .5); albedo *= .95 + .05*step(max(c.x, c.y), .45); float d = noise(wpos.xz*.13 + 3.) + .35*noise(wpos.xz*.6); albedo = mix(albedo, vec3(.93,.74,.42), smoothstep(.86, 1.05, d)*.8); }`;
/** A raked way drawn in the sand, a row of small stones along both edges. Unrolled: a dozen short lines are cheaper than a loop over an array. */
export const trails = (list: readonly P.Trail[], sand: string, stones: [string, string]): string => {
  let s = 0, out = '{ vec2 q = wpos.xz, a; float r = 9., v = 0., h, d, w = 1.; '; const g = (x: number): string => x.toFixed(3);
  for (const t of list) for (let i = 1; i < t.to.length; i++) { const a = t.to[i - 1], b = t.to[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); out += `a = q - vec2(${g(a.x)}, ${g(a.z)}); h = clamp(dot(a, vec2(${g(dx)}, ${g(dz)}))*${(1 / (l * l)).toFixed(7)}, 0., 1.); d = length(a - vec2(${g(dx)}, ${g(dz)})*h) - ${g(t.half)}; if (d < r) { r = d; w = ${g(t.half)}; v = ${g(s)} + h*${g(l)}; }\n`; s += l; }
  return out + `float rake = abs(fract((r + .35*sin(v*.21))*.62) - .5)*2.; float on = smoothstep(.25, -.55, r + .5*noise(q*.5)); albedo = mix(albedo, ${sand}*(.86 + .16*smoothstep(.15, .5, rake)), on*.82);
  vec2 c = vec2(fract(v/1.7) - .5, (r - .15)/1.7); float k = hash21(vec2(floor(v/1.7), 3.)), st = smoothstep(.30 + .1*k, .24 + .1*k, length(c)); albedo = mix(albedo, albedo*.72, smoothstep(.46, .3, length(c + vec2(0., .06)))*.6); albedo = mix(albedo, mix(${stones[0]}, ${stones[1]}, step(.6, k)), st); }`;
};
/** Dry sand above, wet along the edge of the water, and below it the net of light. */
const SAND = `{ float w = wpos.y + .5*noise(wpos.xz*.12 + vec2(0., time*.12)); albedo = mix(albedo*vec3(.80,.68,.55), albedo, smoothstep(.2, 1.1, w)); albedo = mix(albedo, vec3(1.), .8*smoothstep(.16, .02, abs(w - .28))*step(-1.5, wpos.y)); float dp0 = smoothstep(-2., -12., wpos.y); albedo = mix(albedo, vec3(1.30,1.00,.66)*dot(albedo, vec3(.3,.6,.1))*1.22, dp0*.9); }
  if (wpos.y > 1.) ` + trails(P.DRY, 'vec3(.95,.79,.50)', ['vec3(1.)', 'vec3(1.,.62,.58)']) + ` else if (wpos.y < -40.) ` + trails(P.WET, 'vec3(1.06,.90,.62)', ['vec3(1.,.97,.92)', 'vec3(1.,.58,.62)']) + caustics(1.05, 0.12);
/** The sea from above: pale over the sand, deep blue outside, glitter towards the sun, and lines of foam that wander in. */
const SEA = `{ float far = smoothstep(30., 210., wpos.z + 26.*sin(wpos.x*.02)); vec3 sh = mix(vec3(.24,.80,.78), vec3(.05,.42,.66), far); float a = noise(wpos.xz*vec2(.10,.16) + vec2(time*.22, time*.35)), b = noise(wpos.xz*vec2(.19,.27) - vec2(time*.31, time*.1) + 9.);
  float l = 1. - smoothstep(0., .07, abs(a - b)); albedo = sh*(.86 + .22*a); emissive += vec3(.75,1.,.95)*l*l*.42*(1. - .55*far);
  float fw = wpos.z*.11 + 1.3*noise(vec2(wpos.x*.03, 4.)) - time*.12; float fo = smoothstep(.93, .985, sin(fw)*.5 + .5)*smoothstep(.35, .6, noise(wpos.xz*.09 + time*.05)); albedo = mix(albedo, vec3(1.), fo*.85*(1. - smoothstep(120., 260., wpos.z)));
  albedo = mix(albedo, albedo*vec3(1.25,.92,.72) + vec3(.12,.05,0.), uWear.y*.6); }`;
/** The same skin from below: the whole sky squeezed into a bright moving window, and mirror-dark towards the rim. */
const CEILING = `{ vec2 p = wpos.xz; float a = noise(p*.055 + vec2(time*.16, time*.1)), b = noise(p*.085 - vec2(time*.13, -time*.12) + 7.), c2 = noise(p*.2 + time*.3); float l = 1. - smoothstep(0., .1, abs(a - b)); float win = smoothstep(150., 10., distance(p, cameraPosition.xz));
  albedo = mix(vec3(.06,.42,.60), vec3(.35,.88,.92), win*.75 + .2*a); emissive = albedo*(.35 + .5*win) + vec3(.9,1.,.92)*l*l*(.35 + win*1.1) + vec3(1.,1.,.9)*smoothstep(.72,.95,c2)*win*.5; }`;
/** Soap: all the colours there are, in bands that slide down, and hardly anything at all in the middle. */
export const FILM = `{ vec2 q = (uv - .5)*2.; float r = length(q), th = q.y*1.7 + .55*noise(q*2.2 + vec2(time*.35, time*.22)) + .3*noise(q*5. - time*.3) - time*.16; vec3 rb = .5 + .5*cos(6.2832*(th*1.15 + vec3(0.,.33,.67)));
  albedo = mix(vec3(1.), rb, .8); emissive = rb*.25; float rim = smoothstep(.55, 1., r); alpha = .16 + .34*rim + .22*smoothstep(.72, .95, noise(q*1.6 + vec2(time*.2, -time*.31))); }`;
/** A bubble: clear in the middle, a thin rainbow at the rim, a window reflected in it. */
export const BUBBLE = `{ vec3 vv = normalize(cameraPosition - wpos); float e = 1. - abs(dot(n, vv)); vec3 rb = .5 + .5*cos(6.2832*(e*1.3 + n.y*.5 + time*.08 + vec3(0.,.33,.67))); albedo = mix(vec3(1.), rb, .55); emissive = mix(vec3(.75,.95,1.), rb, .5)*pow(e, 2.)*.8; float hl = smoothstep(.955, .975, dot(n, normalize(vv + vec3(.35,.9,.2)))); emissive += vec3(1.)*hl; alpha = clamp(.05 + .75*pow(e, 2.6) + hl, 0., .92); }`;
/** Light from above, in curtains that sway: brighter up there, gone before it reaches the sand. */
const RAY = `{ float x = uv.x*7. + time*.12; float a = noise(vec2(x, time*.13))*.6 + noise(vec2(x*2.7 - time*.2, 3.))*.4; float s = smoothstep(.42, .85, a); vec3 vv = normalize(cameraPosition - wpos); float side = smoothstep(0., .22, uv.x)*smoothstep(1., .78, uv.x); albedo = mix(vec3(.75,1.,.95), vec3(1.,.82,.55), uWear.z); alpha = (.05 + .30*s)*side*smoothstep(0., .8, uv.y)*smoothstep(.1, .5, abs(dot(n, vv)))*smoothstep(8., 45., distance(cameraPosition, wpos)); }`;
/** Reef: strata, holes, and small bright things that live on it. */
const REEF = `{ float s = wpos.y*.16 + noise(wpos.xz*.05)*1.6; float b = smoothstep(.42,.5, fract(s)) - smoothstep(.92,1., fract(s)); albedo *= .82 + .24*b; float g = noise(vec2(wpos.x + wpos.z*.7, wpos.y)*.9); vec3 spot = mix(vec3(1.,.42,.48), vec3(1.,.72,.25), step(.5, noise(wpos.xz*.11))); albedo = mix(albedo, spot, smoothstep(.80,.84,g)*step(-60., wpos.y)*.8); albedo = mix(albedo, vec3(.30,.72,.50), smoothstep(.2, .9, n.y)*.6); }` + DEEPER + caustics(0.85, 0.1);
/** A cat's face in a ring of fish, laid in small stones: the floor of the plaza. uv is in units from its middle. */
const MOSAIC = `{ vec2 p = uv, q = floor(p*1.6)/1.6 + .31; vec2 c = abs(fract(p*1.6) - .5); float r = length(q), a = atan(q.y, q.x); vec3 cream = vec3(.95,.90,.78), blue = vec3(.13,.45,.66), gold = vec3(1.,.70,.18), red = vec3(.93,.36,.28), col = cream;
  if (r > 25.2) col = blue; else if (r > 24.) col = gold; else if (r > 15.6) { float k = 9., aa = fract(a/6.2832*k + time*.0) - .5; vec2 w = vec2(aa*6.2832/k*20., r - 19.8); float body = length(w*vec2(.36,.62)), tail = max(abs(w.y) - (w.x - 2.3)*.9, abs(w.x - 3.2) - 1.); col = body < 1. || tail < 0. ? (mod(floor(a/6.2832*k), 2.) < 1. ? red : gold) : cream; if (length(w - vec2(-1.6,.4)) < .5) col = vec3(.1); if (r < 16.6) col = blue; }
  else { vec2 h = q*vec2(1.,-1.); float face = length(h*vec2(.92,1.12) - vec2(0.,-.8)); float ears = min(max(abs(h.x - 6.2)*1.25 + (h.y - 7.)*.72, 6. - h.y), max(abs(h.x + 6.2)*1.25 + (h.y - 7.)*.72, 6. - h.y)); col = (face < 9.4 || (ears < 3.6 && h.y < 13.)) ? gold : vec3(.62,.86,.84); vec2 e = vec2(abs(h.x) - 3.9, h.y - 1.2); if (length(e*vec2(1.,.8)) < 1.9) col = vec3(.98); if (length(e*vec2(1.7,.8)) < 1.35) col = vec3(.08,.2,.3); if (abs(h.x) + abs(h.y + 2.2)*1.3 < 1.2) col = red; float m = abs(length(vec2(abs(h.x) - 1.5, h.y + 3.2)) - 1.6); if (m < .42 && h.y < -3.) col = vec3(.12,.2,.3); float wh = abs(h.y + 2.6 - .22*(abs(h.x) - 5.)*sign(sin(floor(h.y))*0. + 1.)); if (wh < .36 && abs(h.x) > 5. && abs(h.x) < 11.5) col = vec3(.98); }
  albedo = col*(.93 + .1*hash21(q))*(.82 + .18*step(max(c.x, c.y), .44)); }` + caustics(0.9, 0.12);
/** Marble that has lain here for a while: green on its shoulders, gold lines where a mason was proud of himself. */
const MARBLE = `{ float g = noise(wpos.xz*.21 + wpos.y*.13); albedo = mix(albedo, vec3(.42,.72,.52), smoothstep(.62,.86, g)*(.25 + .5*max(n.y, 0.))*step(wpos.y, 0.)); }` + DEEPER + caustics(0.8, 0.13);
/** Kelp and other things that are thinner than they look. */
const WAVE = `{ float t = uv.y*.35 - time*1.7; float a = noise(vec2(uv.x*.35, t)), b = noise(vec2(uv.x*.7 + 4., t*1.7)); float l = 1. - smoothstep(0., .1, abs(a - b)); albedo = mix(vec3(.05,.55,.68), vec3(.45,.92,.88), a); emissive = albedo*.3 + vec3(.9,1.,.95)*l*l*.45; alpha = .72 + .28*l; }`;

/** Something as big as a whale has freckles, and the net of light slides over its back. */
const SKIN = `{ float g = noise(wpos.xz*.35 + 5.); albedo = mix(albedo, albedo*1.35, smoothstep(.68, .74, g)*step(.1, n.y)*.8); }` + caustics(0.9, 0.09);
/** Water in a hurry, upwards: white cords in turquoise, frayed at the top. */
const JET = `{ vec2 q = vec2(uv.x*.42, uv.y*.09 - time*2.6); float a = noise(q), b = noise(q*vec2(2.3,1.7) + 7.); float c = smoothstep(.35, .75, a*.65 + b*.5); float near = 1. - smoothstep(6., 22., length(cameraPosition - wpos)); /* whoever is inside it still has to see something */ albedo = mix(vec3(.30,.78,.92), vec3(1.), c*c); emissive = albedo*mix(.28, .06, near); alpha = (.34 + .55*c)*(1. - .45*near); }`;

/** Woods on a hill, seen from so far away that they are only two greens. */
const HILL = `{ float g = noise(wpos.xz*.045 + wpos.y*.03); albedo = mix(albedo*vec3(.80,.95,.86), albedo*vec3(1.16,1.08,.92), smoothstep(.46, .54, g)); albedo = mix(albedo, vec3(.80,.78,.70), smoothstep(.62,.72, noise(vec2(wpos.x*.05 + wpos.z*.05, wpos.y*.03) + 9.))*smoothstep(.55,.25, n.y)*.7); }`;

const ONE = '#ffffff';
export function mats(k: TrackKit): void {
  k.mat('flat', { color: ONE }); k.mat('shine', { color: ONE, spec: 0.6 }); k.mat('lamp', { color: ONE, shade: 'glow', emissive: 0.9 }); k.mat('slick', { color: ONE, surf: 'slick' });
  k.mat('pave', { color: '#f0e8d4', foot: 'stone', glsl: WAVES }); k.mat('sand', { tex: 'sand', color: C.sand, color2: '#e2bd7c', scale: 11, foot: 'sand', glsl: SAND }); k.mat('shallow', { tex: 'sand', color: '#e6cf98', color2: '#c9a868', scale: 11, foot: 'water', surf: 'puddle', glsl: SAND });
  k.mat('deck', { tex: 'planks', color: '#f0c084', color2: '#9a6440', scale: 9 }); k.mat('hull', { tex: 'planks', color: '#a9744a', color2: '#5c3a2c', scale: 11, glsl: DEEPER + caustics(0.6) });
  k.mat('marble', { tex: 'marble', color: C.stone, color2: '#c2d6d4', color3: '#a9c4c6', scale: 10, spec: 0.15, glsl: MARBLE }); k.mat('road', { tex: 'marble', color: '#fbf1d8', color2: '#ecd9b2', color3: '#d9b878', scale: 9, glsl: caustics(0.75, 0.13) });
  k.mat('mosaic', { color: ONE, foot: 'tile', glsl: MOSAIC }); k.mat('reef', { tex: 'rock', color: '#7d86b8', color2: '#55609a', scale: 15, surf: 'slick', glsl: REEF });
  k.mat('sisal', { tex: 'sisal', color: C.rope, color2: '#a87a48', surf: 'scratch' }); k.mat('canvas', { tex: 'stripes', color: ONE, color2: '#ffd9c8', double: true, scale: 4.2 });
  k.mat('sea', { color: '#2f9fc4', shade: 'water', ink: 0.4, glsl: SEA }); k.mat('ceiling', { color: '#8ff0f0', shade: 'unlit', ink: 0, glsl: CEILING });
  k.mat('film', { color: ONE, shade: 'glass', alpha: 0.3, double: true, ink: 0, glsl: FILM }); k.mat('bubble', { color: ONE, shade: 'glass', alpha: 0.3, ink: 0, glsl: BUBBLE }); k.mat('ray', { color: ONE, shade: 'holo', double: true, ink: 0, glsl: RAY });
  k.mat('castle', { tex: 'sand', color: '#e8bf7a', color2: '#c9944f', scale: 7, foot: 'sand' }); k.mat('skin', { color: ONE, spec: 0.25, glsl: SKIN }); k.mat('foam', { color: C.foam, shade: 'glow', emissive: 0.35 }); k.mat('jet', { color: ONE, shade: 'glass', alpha: 0.7, double: true, ink: 0, glsl: JET });
  k.mat('hotel', { tex: 'windows', color: ONE, color2: '#7fb4d0', scale: 13 }); k.mat('hill', { color: '#7fbf6a', glsl: HILL }); k.mat('line', { tex: 'checker', color: '#fff8ea', color2: '#2a3a55', scale: 1.5 });
  k.mat('leaf', { color: ONE, double: true, sway: 0.09 }); k.mat('gold', { color: '#ffcf4a', spec: 0.8, glsl: caustics(0.7, 0.16) }); k.mat('plush', { tex: 'carpet', color: '#d8434f', color2: '#f0a03c', scale: 5, foot: 'carpet' });
  k.mat('ramp', { tex: 'stripes', color: '#ff9f43', color2: '#fff3da', scale: 5, surf: 'ramp' }); k.mat('barrel', { color: '#5fe0e0', shade: 'glass', alpha: 0.85, double: true, ink: 0.4, surf: 'ghost', glsl: WAVE });
}

/** Shorthands: paint in one colour, with or without a shine, and lamps. Neighbours in the same paint need no ink between them: `id`. */
type Extra = Partial<Prim> & Record<string, unknown>;
export const flat = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'flat', tint, at, ...o });
export const shine = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'shine', tint, at, ...o });
export const lamp = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'lamp', tint, at, solid: false, ...o });
export const leaf = (tint: Hex, at: V3 = [0, 0, 0], o: Extra = {}): Prim => ({ mat: 'leaf', tint, at, solid: false, ...o });

// ------------------------------------------------------------------------------------------------------- weather

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#2a8fe0', mid: '#c6f0f4', bottom: '#eefaf2', clouds: { color: '#ffffff', shadow: '#bfe0ef', amount: 0.42, speed: 0.5, style: 'puffy' }, disc: { dir: [0.42, 0.62, 0.66], size: 0.055, color: '#fff7d8', glow: 0.55, kind: 'sun' } },
  fog: { color: '#cdeef2', near: 300, far: 1500, max: 0.75 },
  sun: { dir: [0.42, 0.78, 0.46], color: '#fff2cf', intensity: 0.98, shadow: '#5a6cc4', shadowStrength: 0.55 },
  ambient: { sky: '#def3ff', ground: '#f3cf95', intensity: 0.56 },
  shade: { hatch: 'halftone', hatchStrength: 0.1, rim: 0.3, ao: 0.45 },
  ink: { color: '#22305a', width: 1.6, fadeNear: 110, fadeFar: 480 },
  bloom: { strength: 0.32, threshold: 1 }, grade: { saturation: 1.14, contrast: 1.04, temperature: 0.05, vignette: 0.16 },
  wind: { dir: [-0.6, 0, -1], strength: 0.8 }, ambientFx: [{ kind: 'bubbles', amount: 0.8 }], fade: 0.7,
  wear: (c) => (c.s > P.DIVE && c.s < P.RISE ? (c.finalT >= 0 && c.lap >= 3 ? 'feast' : 'sea') : c.finalT >= 0 && c.lap >= 3 ? 'late' : ''),
  looks: {
    sea: {
      sky: { top: '#5fd6dc', mid: '#2b93b6', bottom: '#0f4f76', clouds: { amount: -0.1 }, disc: { size: 0.0005, glow: 0 } }, fog: { color: '#2a8fb2', near: 34, far: 330, max: 0.95 },
      sun: { dir: [0.18, 0.95, 0.24], color: '#fff0d6', intensity: 0.9, shadow: '#1f5fa8', shadowStrength: 0.5 }, ambient: { sky: '#b4e2f0', ground: '#8aa4c8', intensity: 0.6 },
      ink: { color: '#0f2f55', fadeNear: 80, fadeFar: 260 }, bloom: { strength: 0.42, threshold: 0.95 }, grade: { saturation: 1.24, contrast: 1.09, temperature: 0, vignette: 0.24 }, wind: { dir: [0.3, 0, 0.2], strength: 0.35 },
    },
    late: {
      sky: { top: '#3f7fd6', mid: '#ffd9a0', bottom: '#ffb98a', clouds: { color: '#fff0dc', shadow: '#f0a08a', amount: 0.5 }, disc: { dir: [0.5, 0.3, 0.8], size: 0.075, color: '#fff0b8', glow: 0.8 } }, fog: { color: '#ffd8ac', near: 260, far: 1300 },
      sun: { dir: [0.5, 0.42, 0.62], color: '#ffd596', intensity: 1.02, shadow: '#7a55b8', shadowStrength: 0.56 }, ambient: { sky: '#ffe3cf', ground: '#f0b088', intensity: 0.54 }, ink: { color: '#3a2458' }, grade: { saturation: 1.18, temperature: 0.16 },
    },
    feast: {
      sky: { top: '#6fc8d8', mid: '#3a6fb8', bottom: '#2a2f7a', clouds: { amount: -0.1 }, disc: { size: 0.0005, glow: 0 } }, fog: { color: '#3b6cb0', near: 34, far: 320, max: 0.94 },
      sun: { dir: [0.3, 0.9, 0.35], color: '#ffe6c0', intensity: 0.8, shadow: '#3a3fa8', shadowStrength: 0.5 }, ambient: { sky: '#9fb8f0', ground: '#7a6cc0', intensity: 0.6 },
      ink: { color: '#1a1f55', fadeNear: 80, fadeFar: 260 }, bloom: { strength: 0.6, threshold: 0.9 }, grade: { saturation: 1.2, contrast: 1.06, temperature: 0, vignette: 0.26 }, wind: { dir: [0.3, 0, 0.2], strength: 0.35 },
    },
  },
};
