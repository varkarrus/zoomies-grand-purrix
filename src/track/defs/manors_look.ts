// Bad Manors, part 2: the paint box. A violet night, bone-pale roads, crimson carpets, and a moat that glows because it is hot.
import type { DeepPartial, Hex, StyleSpec, SurfSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';

export const NIGHT = '#2a2358', INK = '#1c1436', PLUM = '#4a3f7a', LILAC = '#8f86c9', CRIMSON = '#c4204a', WINE = '#7a1838', GOLD = '#f0c04a', BRASS = '#c9923a', BONE = '#efe4c6', CREAM = '#fbefd0', STONE = '#7f7ab0', PALE = '#a9a3cc', SLATE = '#3c4a7a', TEAL = '#2f7f78', MOSS = '#3f7f5f', TOMATO = '#ff5a2a', AMBER = '#ffcf73', EMBER = '#ff8a3a', MINT = '#b8ffe2', DARK = '#3a2540', WALNUT = '#6d3f3c', IRON = '#3f3d5c';
/** The moon hangs behind the house; its light comes round the corner, so that the front has a face. */
export const MOON: V3 = [-0.42, 0.3, 0.86], LIGHT: V3 = [-0.62, 0.66, -0.1];

interface Extra { sides?: number; seg?: number; step?: number; arc?: number; open?: boolean; flat?: boolean; r2?: number; part?: number; squash?: number; straight?: boolean; closed?: boolean; round?: number; sag?: number; wave?: number; folds?: number; h0?: number; holes?: [number, number][][] }
export type Paint = (tint?: Hex | number, at?: V3, o?: Partial<Prim> & Extra) => Prim & Extra;
const brush = (mat: string): Paint => (tint, at, o) => ({ mat, tint, at, ...o });
/** White paints that take their colour from the tint: whatever has no texture shares a handful of draw calls. */
export const matte = brush('paint'), gloss = brush('gloss'), lamp = brush('lamp'), masonry = brush('stone'), wood = brush('planks'), thin = brush('thin'), spook = brush('ghost'), gloom = brush('gloom'), stare = brush('stare');

/** A colour as the shader wants it. */
export const vec = (h: Hex): string => { const n = parseInt(h.slice(1), 16), f = (v: number): string => ((v / 255) ** 2.2).toFixed(3); return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/** The fifth look is his: from the moment the last lap begins until the sun is up, the sky blushes. */
export const STYLE: DeepPartial<StyleSpec> = {
  sky: {
    top: '#150f3f', mid: '#6a4aa8', bottom: '#2f2560', stars: { amount: 0.8, color: '#e8e0ff', twinkle: 0.7 }, disc: { dir: MOON, size: 0.17, color: '#f4f2cf', glow: 0.55, kind: 'moon' }, clouds: { color: '#8f78c9', shadow: '#33265f', amount: 0.42, speed: 0.6, style: 'streaks' },
    // lightning, mostly on the last lap: the whole vault flickers twice
    glsl: 'float k = floor(time/7.), at = fract(time/7.)*7. - 3.*hash21(vec2(k, 3.)), f = step(0., at)*exp(-at*9.) + .7*step(.22, at)*exp(-(at - .22)*7.); return base + vec3(.55,.5,.95)*f*(.10 + .75*uWear.x)*smoothstep(-.1, .5, dir.y);',
  },
  fog: { color: '#3f2f78', near: 130, far: 760, max: 0.72 },
  sun: { dir: LIGHT, color: '#b9c4ff', intensity: 0.72, shadow: '#221a5c', shadowStrength: 0.72 },
  ambient: { sky: '#9a8ae0', ground: '#a05a78', intensity: 0.62 },
  shade: { steps: 2, softness: 0.05, wobble: 0.2, hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.13, rim: 0.4, rimColor: '#c9b8ff', ao: 0.6, brush: 0.75 },
  ink: { color: '#150d2c', width: 1.7, strength: 0.94, fadeNear: 100, fadeFar: 460 },
  bloom: { strength: 0.62, threshold: 0.92, radius: 0.75 },
  grade: { exposure: 1.06, contrast: 1.06, saturation: 1.12, temperature: 0, vignette: 0.28, paper: 0.25, grain: 0.03, chroma: 0.05 },
  ambientFx: [{ kind: 'dust', amount: 0.6, color: '#d9ccff' }, { kind: 'embers', amount: 0.5, color: '#ff9a5a', look: 'his' }],
  wind: { dir: [-1, 0, -0.3], strength: 0.8 },
  looks: { his: { sky: { top: '#2a0a3a', mid: '#c4305a', bottom: '#5a1840', disc: { dir: MOON, size: 0.17, color: '#ff9a86', glow: 0.9 } }, fog: { color: '#6a1f52' }, sun: { color: '#ffb0b8', shadow: '#3a1250' }, ambient: { sky: '#c88ad0', ground: '#c04a5a' }, grade: { contrast: 1.1, vignette: 0.34 } } },
  wear: (c) => (c.finalT >= 0 ? 'his' : ''), fade: 1.6,
};

/** What carries the race has a little light of its own; the walls do without, and the higher the darker. */
const own = (x: number, y = x, z = x): string => `emissive += albedo*vec3(${x},${y},${z});`;
const candlelight = (y: number, h: number): string => `float up = smoothstep(${y.toFixed(1)}, ${(y + h).toFixed(1)}, wpos.y); emissive += albedo*vec3(.42,.2,.12)*(1. - up); albedo *= mix(vec3(1.), vec3(.42,.38,.7), up);`;
export const ON_CARPET: SurfSpec = { type: 'road', foot: 'carpet' };

/** The three pictures one can jump into, told apart by where they hang. */
export const OILS = `vec2 q = uv + .010*vec2(sin(uv.y*17. + time*2.1), cos(uv.x*15. + time*1.7)); float d = noise(q*vec2(8., 34.) + 3.*noise(q*5.)), e = noise(q*vec2(40., 11.)); vec3 c;
    if ((wpos.x < 0. && wpos.z < 330.) || wpos.x > 110.) { c = mix(${vec('#ffd98a')}, ${vec('#4a9ae0')}, smoothstep(.40, .92, q.y + .06*d)); float sun = length((q - vec2(.72, .74))*vec2(1., 1.)); c = mix(c, ${vec('#fff2b0')}, smoothstep(.02, .0, sun - .085)); c = mix(c, ${vec('#ffc45a')}, .8*smoothstep(.012, .0, abs(fract(sun*11. - time*.3) - .5)*.09)*step(.1, sun)*step(sun, .3));
      c = mix(c, ${vec('#6fb0a0')}, step(q.y, .50 + .07*sin(q.x*7. + 1.))); c = mix(c, ${vec('#5aa84a')}, step(q.y, .38 + .09*sin(q.x*4.4 - .6))); float w = .035 + .5*max(0., .36 - q.y); c = mix(c, ${vec('#ffe9b0')}, step(abs(q.x - .5 - .12*sin(q.y*13.)*(1. - q.y*2.)), w)*step(q.y, .40)); }
    else if (wpos.z < 230. || wpos.z > 330.) { c = mix(${vec('#2f1a5a')}, ${vec('#6a4aa8')}, q.y); float w = .10 + .5*max(0., .5 - q.y); c = mix(c, ${vec('#e02a56')}, step(abs(q.x - .5), w)*step(q.y, .56)); }
    else { c = mix(${vec('#c42a4e')}, ${vec('#4a1238')}, smoothstep(.3, 1., q.y)); float h = max(.40 - q.y, .015); vec2 p = vec2((q.x - .5)/h*.8, .9/h); c = mix(c, mix(${vec('#fff0d0')}, ${vec('#a02a4e')}, mod(floor(p.x) + floor(p.y), 2.)), step(q.y, .39)); float l = length((q - vec2(.5, .76))*vec2(1., 2.6)); c += ${vec('#ffb84a')}*.55*smoothstep(.55, .0, l); c = mix(c, ${vec('#fff0b0')}, smoothstep(.02, .0, abs(l - .22) - .03));
      for (int i = 0; i < 3; i++) { vec2 o = vec2(.2 + .3*float(i) + .03*sin(time*2. + float(i)*2.), .34 + .05*float(i % 2)); c = mix(c, ${vec('#c8fff0')}, smoothstep(.02, .0, length((q - o)*vec2(1.5, 1.)) - .075)); } }
    c *= .74 + .36*d + .2*e; albedo = c; emissive = c*.6;`;
export function paints(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff', foot: 'wood' }); k.mat('gloss', { color: '#ffffff', spec: 0.7, foot: 'metal' }); k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 1.1 }); k.mat('thin', { color: '#ffffff', double: true, foot: 'cloth' });
  k.mat('stone', { tex: 'stoneblocks', color: '#ffffff', color2: '#8a84b8', color3: '#b9d8c0', scale: 11 });
  // roads: always the lightest thing around
  k.mat('path', { tex: 'cobble', color: '#f4e8c8', color2: '#a08f9a', scale: 8, glsl: own(0.34, 0.28, 0.2) });
  k.mat('flags', { tex: 'marble', color: '#efe0c4', color2: '#c9ac9a', color3: '#8f7690', scale: 9, glsl: own(0.36, 0.26, 0.2) });
  k.mat('planks', { tex: 'planks', color: '#ffffff', color2: '#7a6a80', scale: 12 });
  k.mat('oak', { tex: 'planks', color: '#e0a86a', color2: '#8f5a4a', scale: 11, glsl: own(0.34, 0.22, 0.14) });
  k.mat('dance', { tex: 'checker', color: '#f2e2c6', color2: '#a03a5a', color3: '#e0b060', scale: 15, spec: 0.55, foot: 'tile', glsl: own(0.3, 0.2, 0.18) });
  // the carpet: gold braid along both edges, and little bats that fly the way one should go. U across (-.5 .. .5), V along
  k.mat('carpet', { color: '#ffffff', scale: 1, foot: 'carpet', glsl: `float a = abs(uv.x), w = fwidth(uv.y)*.6 + fwidth(uv.x) + .002, far = smoothstep(.16, .03, w); vec3 field = ${vec('#e02a56')}, deep = ${vec('#8f1640')}, gold = ${vec('#ffcf5a')};
    vec2 q = vec2(uv.x*2.2, fract(uv.y*1.0) - .5); float wing = abs(q.x); float bat = max(abs(q.y - .10 + .55*wing) - .085*(1. - wing*1.35) - .02*cos(wing*26.), wing - .66); bat = min(bat, length(vec2(wing - .07, q.y - .17)*vec2(1., .5)) - .035);
    float v = abs(fract(uv.y*4. + a*2.) - .5); vec3 c = mix(field, deep, .28*far*smoothstep(.20, .26, v)); c = mix(c, gold, smoothstep(w, -w, bat)*step(a, .36)*(.35 + .65*far)); c = mix(c, deep, smoothstep(-w, w, a - .40)); c = mix(c, gold, smoothstep(w, -w, abs(a - .425) - .013)); c = mix(c, gold, smoothstep(w, -w, abs(a - .485) - .016)); albedo *= c; emissive += c*vec3(.42, .3, .26);` });
  k.mat('grass', { tex: 'grass', color: '#4f8f7a', color2: '#2f5f6a', color3: '#c9b8ff', scale: 9, surf: { type: 'rough', foot: 'grass' } });
  k.mat('soup', { color: TOMATO, shade: 'glow', emissive: 0.42, ink: 0.5, surf: 'water', scale: 1, foot: 'water', glsl: `vec2 q = wpos.xz*.055; float n = noise(q + vec2(time*.10, time*.05)) + .5*noise(q*2.3 - time*.13), l = smoothstep(.06, .0, abs(n - .82)); vec2 g = wpos.xz*.16, id = floor(g), f = fract(g) - .5; float h = hash21(id), r = length(f - (vec2(hash21(id + 3.), hash21(id + 7.)) - .5)*.5), eye = step(.62, h)*(smoothstep(.17, .15, r));
    vec3 c = mix(${vec('#d8341c')}, ${vec('#ff7a34')}, smoothstep(.35, 1.1, n)); c = mix(c, ${vec('#ffb45a')}, l*.7); c = mix(c, ${vec('#ffc45e')}, eye*.8); c = mix(c, ${vec('#fff0c0')}, eye*smoothstep(.06, .04, length(f - .06 - (vec2(hash21(id + 3.), hash21(id + 7.)) - .5)*.5))*.8); albedo = c; emissive = c*(.62 + .1*sin(time*1.3 + n*4.));` });
  k.mat('slate', { tex: 'shingles', color: '#5a68a8', color2: '#26305f', color3: '#7f8fd0', scale: 9 });
  k.mat('paper', { tex: 'wallpaper', color: '#5f3f86', color2: '#9a5fa8', color3: '#f0c04a', scale: 13, glsl: candlelight(6, 34) });
  k.mat('damask', { tex: 'wallpaper', color: '#8f2748', color2: '#c8495f', color3: '#f0c04a', scale: 13, glsl: candlelight(14, 26) });
  k.mat('claret', { tex: 'wallpaper', color: '#a83050', color2: '#d8606a', color3: '#f0c04a', scale: 13, glsl: candlelight(34, 40) }); // the upper half of the bell tower
  k.mat('panel', { tex: 'panelling', color: '#8a4f48', color2: '#3a2038', scale: 9, glsl: own(0.2, 0.1, 0.08) });
  k.mat('sisal', { tex: 'sisal', color: '#e6b878', color2: '#a9703f', scale: 5, surf: 'scratch', glsl: own(0.3, 0.2, 0.1) });
  k.mat('glass', { color: '#a8f0e0', shade: 'glass', alpha: 0.2, spec: 1, ink: 0.4, surf: 'slick' });
  k.mat('earth', { tex: 'dirt', color: '#6a4a68', color2: '#4a3358', scale: 10 });
  k.mat('ghost', { color: '#c8ffe9', shade: 'glass', alpha: 0.55, emissive: 0.5, double: true, ink: 0.8 });
  // eyes that belong to the house (or to him): amber, and red from the moment he is up
  k.mat('stare', { color: '#ffffff', shade: 'glow', emissive: 1.1, glsl: `vec3 red = ${vec('#ff2a3a')}*max(albedo.r, .3); albedo = mix(albedo, red, uWear.x); emissive = mix(emissive, red*1.5, uWear.x);` });
  k.mat('gloom', { color: '#0d0720', shade: 'glass', alpha: 0.72, double: true, ink: 0 }); // a shadow with nobody in front of it
  // the pictures one can jump into: still wet. On the left a ball, on the right a walk in the country, and from behind the hall one came from
  k.mat('oils', { color: '#ffffff', shade: 'glow', emissive: 0.9, ink: 0, glsl: OILS });
  // the landscape in the frame: everything in it is laid on with a knife, sheep included
  k.mat('canvas', { color: '#ffffff', scale: 1, foot: 'paper', ink: 0.35, glsl: `float d = noise(vec2(uv.x*1.1 + noise(uv*.6)*2., uv.y*.32)), e = noise(uv*vec2(5., 1.4)); vec2 c = abs(fract(uv*7.) - .5); albedo *= .82 + .36*d + .14*(e - .5); albedo *= 1. - .10*smoothstep(.12, .0, min(c.x, c.y))*smoothstep(.25, .05, fwidth(uv.x*7.)); emissive += albedo*.62;` });
}
