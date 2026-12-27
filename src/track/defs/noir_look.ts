// Raining Cats, part 2: the paint box. A film from 1941: silver, soot and rain. Two colours were allowed to stay, and both mean something. Red is the club. Yellow is whatever makes a cat run: taxis, treats, boost pads, and one small bird.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import { litWindows } from '../../gfx/texinfo.ts';
import type { Prim, TrackKit } from '../kit.ts';

export const INK = '#101116', SOOT = '#1d1f26', COAL = '#2c2f38', SLATE = '#484c57', STEEL = '#6d727f', ASH = '#969ba8', SILVER = '#c3c7d0', PALE = '#e4e7ec', WHITE = '#ffffff', RED = '#ff1022', DEEPRED = '#b3101f', TAXI = '#ffc21a', CANARY = '#ffd92e';
/** The moon stands behind the clouds in the south-west, low, for long shadows. */
export const MOON: V3 = [-0.5, 0.62, 0.6];

interface Extra { sides?: number; seg?: number; step?: number; arc?: number; open?: boolean; flat?: boolean; r2?: number; part?: number; squash?: number; straight?: boolean; closed?: boolean; round?: number; sag?: number; wave?: number; folds?: number; h0?: number; holes?: [number, number][][] }
export type Paint = (tint?: Hex | number, at?: V3, o?: Partial<Prim> & Extra) => Prim & Extra;
const brush = (mat: string): Paint => (tint, at, o) => ({ mat, tint, at, ...o });
/** White paints that take their colour from the tint: whatever has no texture shares a handful of draw calls. */
export const matte = brush('paint'), gloss = brush('gloss'), lamp = brush('lamp'), thin = brush('thin'), wood = brush('planks'), brick = brush('brick'), neon = brush('neon');

/** Drops that hit the ground: rings that open and fade, close to the eye only. `p` = where, `much` = how many of them. */
const RINGS = `float rings = 0.; { float nr = smoothstep(.09, .02, fwidth(wpos.x) + fwidth(wpos.z)); if (nr > 0.) for (int i = 0; i < 2; i++) { vec2 g = wpos.xz*(.55 + .23*float(i)) + float(i)*7.3, id = floor(g), f = fract(g) - .5; float h = hash21(id + float(i)*31.), k = fract(time*(1.1 + .5*h) + h*9.); f += (vec2(hash21(id + 3.), hash21(id + 8.)) - .5)*.4; float d = abs(length(f) - .42*k); rings += smoothstep(.05, .0, d)*(1. - k)*step(h, much)*nr; } }`;
/** How hard it rains, as the shaders see it: 0 on the first lap, 1 from the second on. The Backside has a clock of its own. */
const RAINING = 'clamp(uWear.x + uWear.y + uWear.z, 0., 1.)';
/** Rain on the ground: streaks of white light that wander with the eye, brighter in the puddles, and the puddles grow with every lap. `own` = how light the dry road is by itself; `film` = what is left of the shine when it does not rain (all of it, on the front). */
const wet = (amount: number, own: number, much: string, film = '1.'): string => `
  float heavy = ${much}, film = ${film}, much = .25*film + .6*heavy; vec3 look = normalize(wpos - cameraPosition); vec2 rip = vec2(noise(wpos.xz*1.6 + time*1.1), noise(wpos.zx*1.6 - time*.9)) - .5;
  vec3 r = reflect(look, normalize(vec3(rip.x*(.10 + .08*heavy), 1., rip.y*(.10 + .08*heavy)))); float a = atan(r.x, r.z), low = pow(1. - clamp(r.y, 0., 1.), 4.);
  float pool = smoothstep(.50 - .14*heavy, .64 - .10*heavy, fbm(wpos.xz*.05)); float s = noise(vec2(a*19., 1.7)), q = noise(vec2(a*31. + 31., 5.2));
  float lit = smoothstep(.52, .86, s) + .7*smoothstep(.62, .9, q); ${RINGS}
  albedo *= mix(1., .55, pool*(.6 + .4*heavy)); emissive += albedo*${own.toFixed(2)} + vec3(.92, .96, 1.)*(.34*(.15 + .85*film)*(1. - exp(-lit*low*${(amount * 2.4).toFixed(2)}*mix(.4, 1.5, pool))) + rings*.5*step(.7, n.y));`; // never so bright that the white lines drown in it

/** The race runs between two white lines with a broken one in the middle. `uv` counts units, 0 in the middle. */
const LINES = `float d = abs(uv.x), px = fwidth(uv.x) + .01, edge = smoothstep(px, 0., abs(d - 7.0) - .17), dash = step(.5, fract(uv.y/9.))*smoothstep(px, 0., d - .14); albedo = mix(albedo, vec3(.95), max(edge, dash*.75)); emissive += vec3(1.)*(edge*.75 + dash*.3);`;

/** Geraniums and curtains lose what is left of their colour: red belongs to somebody else here. */
const GREY = ' albedo = vec3(dot(albedo, vec3(.3, .59, .11))); emissive = mix(emissive, vec3(dot(emissive, vec3(.3, .59, .11))), .8);';

/** From where to where along the lap one has a roof over one's head and the camera, too: in at the point of the arrow, out at the street door of the club. */
const INDOORS = [1139, 1197] as const;

export const STYLE: DeepPartial<StyleSpec> = {
  sky: {
    top: '#0b0c10', mid: '#5b606b', bottom: '#23252c', clouds: { color: '#7d838f', shadow: '#17181d', amount: 0.6, speed: 0.8, style: 'streaks' }, disc: { dir: [-0.62, 0.2, -0.76], size: 0.13, color: '#f2f4f8', glow: 0.5, kind: 'moon' },
    // three rows of towers in the haze with somebody still up in some of them, two searchlights that look for a canary, and lightning once the storm is there
    glsl: `float an = atan(dir.z, dir.x), y = dir.y; vec3 c = base;
  for (int i = 0; i < 2; i++) { float f = float(i), t = atan(an + 2.0 - 1.9*f, max(y, .001)) - sin(time*(.23 + .09*f) + f*2.)*.5; c += vec3(.85, .9, 1.)*smoothstep(.055, 0., abs(t))*smoothstep(.75, .05, y)*step(0., y)*.28; }
  for (int i = 0; i < 3; i++) { float f = float(i), x = (an/6.28318 + .5)*(92. - 15.*f), id = floor(x), w = x - id, r = hash21(vec2(id, 3.7 + f*9.1)), h = .045 + (.25 - .05*f)*r*r; if (r > .8) h += .03*smoothstep(.34, .5, w)*smoothstep(.66, .5, w);
    vec3 wall = vec3(.30, .32, .36)*(1. - .42*f); vec2 g = vec2(w*7., y*150.), cell = floor(g); float q = hash21(cell + id*13.1 + f*71.); wall += vec3(1., .98, .94)*step(.74, q)*step(.2, fract(g.x))*step(fract(g.x), .8)*step(.36, fract(g.y))*(.16 + .16*f)*smoothstep(0., .03, y); c = mix(c, wall, step(y, h)); }
  float k = floor(time/6.), at = fract(time/6.)*6. - 3.*hash21(vec2(k, 3.)), fl = step(0., at)*exp(-at*8.) + .7*step(.2, at)*exp(-(at - .2)*7.); return c + vec3(.75, .8, .9)*fl*(.04 + .8*uWear.y)*smoothstep(-.1, .45, y);`,
  },
  fog: { color: '#3c404a', near: 90, far: 620, max: 0.85 },
  sun: { dir: MOON, color: '#eef2ff', intensity: 0.92, shadow: '#0d0e14', shadowStrength: 0.86 },
  ambient: { sky: '#8d93a3', ground: '#5a5d66', intensity: 0.5 },
  shade: { steps: 2, softness: 0.03, wobble: 0.16, hatch: 'lines', hatchScale: 7, hatchStrength: 0.3, rim: 0.7, rimColor: '#ffffff', ao: 0.7, brush: 0.55 },
  ink: { color: '#050608', width: 1.8, strength: 0.95, fadeNear: 90, fadeFar: 420 },
  bloom: { strength: 0.6, threshold: 0.9, radius: 0.8 },
  grade: {
    exposure: 1.08, contrast: 1.16, saturation: 1, temperature: 0, vignette: 0.42, paper: 0.15, grain: 0.045, chroma: 0.03,
    // the lab: takes all the colour out of the film except strong reds and strong yellows; a shadow of it stays, so that friends can be told apart
    glsl: `float hi = max(col.r, max(col.g, col.b)), lo = min(col.r, min(col.g, col.b)), ch = hi - lo, sat = ch/max(hi, .001), l = dot(col, vec3(.30, .59, .11)), h = (col.g - col.b)/max(ch, .001);
      float warm = step(hi, col.r + .002) + step(hi, col.g + .002)*step(col.b, lo + .002)*smoothstep(.75, .9, col.r/max(hi, .001)), red = smoothstep(.30, .12, abs(h - .06)), yellow = smoothstep(.52, .70, h), keep = clamp(warm, 0., 1.)*smoothstep(.36, .58, sat)*max(red, yellow); vec3 pure = mix(col, vec3(hi, hi*.05, hi*.09), red*.75*step(h, .4));
      return mix(vec3(l)*vec3(.985, .995, 1.02), mix(col, pure, keep), max(keep, .20));`,
  },
  ambientFx: [{ kind: 'rain', amount: 0.45, color: '#dfe6f2', look: '' }, { kind: 'rain', amount: 1.5, color: '#eaf0fa', look: 'rain' }, { kind: 'rain', amount: 2.6, color: '#f4f8ff', look: 'storm' }],
  wind: { dir: [-0.8, 0, 0.4], strength: 1.1 },
  looks: {
    rain: { sky: { mid: '#4d525d' }, fog: { color: '#444954', near: 70, far: 520 }, sun: { intensity: 0.84 }, grade: { contrast: 1.18 } },
    storm: { sky: { top: '#07080b', mid: '#3e434e', clouds: { amount: 0.8 } }, fog: { color: '#3d424e', near: 55, far: 430, max: 0.9 }, sun: { intensity: 0.8 }, ambient: { sky: '#99a1b4' }, grade: { contrast: 1.22, vignette: 0.48 } },
    club: {}, // as on the first lap, but nothing falls: the one dry place in town
  },
  wear: (c) => {
    const [from, till] = INDOORS, x = Math.max(0, Math.min(1, (c.t - 24) / 16)), indoors = Math.max(0, Math.min(1, (c.s - from) / 6, (till - c.s) / 6)); if (indoors > 0) return [c.finalT >= 0 ? 'storm' : x > 0.5 ? 'rain' : '', 'club', indoors];
    return c.finalT >= 0 ? 'storm' : ['', 'rain', x * x * (3 - 2 * x)];
  },
};

export function paints(k: TrackKit, heavy = RAINING, film = '1.'): void {
  k.mat('paint', { color: '#ffffff', foot: 'wood' }); k.mat('gloss', { color: '#ffffff', spec: 0.8, foot: 'metal' }); k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 1.2, ink: 0.5 }); k.mat('pane', { color: '#b9b4a6', shade: 'glow', emissive: 0.32, ink: 0.6 }); k.mat('thin', { color: '#ffffff', double: true, foot: 'cloth' });
  k.mat('neon', { color: '#ff0a1c', shade: 'glow', emissive: 0.1, ink: 0.4 });
  k.mat('steam', { color: '#c9ced8', shade: 'unlit', alpha: 0.3, ink: 0, surf: 'ghost', glsl: 'alpha = .30*smoothstep(.10, .95, abs(dot(n, normalize(cameraPosition - wpos))))*(.55 + .6*noise(wpos.xy*1.3 - time*.6)); emissive += vec3(.10);' });
  k.mat('beam', { color: '#e8eefc', shade: 'holo', alpha: 0.13, double: true, ink: 0 });
  // underfoot
  k.mat('street', { tex: 'asphalt', color: '#8b909c', color2: '#5a5e69', color3: '#a7acb7', scale: 1, foot: 'stone', glsl: `vec2 u0 = uv; albedo = vec3(.215, .228, .25)*(.86 + .28*noise(uv*.6)) + .05*step(.8, hash21(floor(uv*3.))); ${wet(0.85, 0.30, heavy, film)} ${LINES}` });
  k.mat('lane', { color: '#ffffff', scale: 1, foot: 'stone', glsl: `vec2 g = uv/vec2(1.5, 2.1); g.x += .5*mod(floor(g.y), 2.); vec2 f = abs(fract(g) - .5); float stone = smoothstep(.50, .40, max(f.x, f.y)), far = smoothstep(.5, .15, fwidth(g.y)); albedo = vec3(.24, .253, .275)*(.78 + .40*hash21(floor(g))*far)*mix(1., mix(.5, 1., stone), far); ${wet(0.8, 0.28, heavy, film)} ${LINES}` });
  k.mat('paving', { tex: 'stoneblocks', color: '#5b5f69', color2: '#2f323a', color3: '#6d727d', scale: 9, foot: 'stone', glsl: wet(0.55, 0.04, heavy, film) });
  k.mat('tar', { tex: 'concrete', color: '#7a7f8b', color2: '#4c505a', color3: '#8d929e', scale: 11, foot: 'stone', glsl: wet(0.8, 0.14, heavy, film) });
  k.mat('deck', { tex: 'planks', color: '#b9bdc7', color2: '#5b5f69', scale: 9, foot: 'wood', glsl: 'albedo *= .54; emissive += albedo*.20;' });
  k.mat('planks', { tex: 'planks', color: '#ffffff', color2: '#70747f', scale: 8, foot: 'wood' });
  k.mat('grate', { tex: 'grate', color: '#c3c7d0', color2: '#24262d', scale: 4, foot: 'metal', glsl: 'emissive += albedo*.28;' });
  k.mat('sisal', { tex: 'sisal', color: '#d9dce3', color2: '#7d828e', scale: 5, surf: 'scratch', foot: 'cloth', glsl: 'albedo *= .8; emissive += albedo*.22;' });
  // houses
  k.mat('houseA', { tex: 'windows', color: '#5c616c', color2: '#fff6df', color3: '#1b1d23', scale: 30, glsl: litWindows('windows', 1.5) + GREY }); k.mat('houseB', { tex: 'windows', color: '#393d47', color2: '#fffaf0', color3: '#101116', scale: 24, glsl: litWindows('windows', 1.7) + GREY });
  k.mat('houseC', { tex: 'shutters', color: '#747986', color2: '#fff4d6', color3: '#2b2e37', scale: 26, glsl: litWindows('shutters', 1.4) + GREY }); k.mat('brick', { tex: 'brick', color: '#ffffff', color2: '#8b909c', scale: 6 }); k.mat('ashlar', { tex: 'stoneblocks', color: '#7b808d', color2: '#33363f', color3: '#666b77', scale: 11 });
  // water: the basin and the streams in the streets, which carry what they carry in the direction of their paint
  k.mat('water', { color: '#4a505d', scale: 1, surf: 'water', ink: 0, spec: 0.4, glsl: `vec2 w = wpos.xz; float heavy = ${heavy}, much = .3 + .7*heavy, far = smoothstep(.9, .15, fwidth(w.x) + fwidth(w.y)); vec2 rip = vec2(noise(w*.55 + time*.9), noise(w.yx*.55 - time*.7)) - .5 + (vec2(noise(w*1.7 - time*1.5), noise(w.yx*1.7 + time*1.3)) - .5)*.6*far;
    vec3 look = normalize(wpos - cameraPosition), r = reflect(look, normalize(vec3(rip.x*.26, 1., rip.y*.26))); float a = atan(r.x, r.z), low = pow(1. - clamp(r.y, 0., 1.), 3.), lit = smoothstep(.55, .85, noise(vec2(a*17., 1.7))) + .7*smoothstep(.62, .9, noise(vec2(a*29. + 31., 5.2)));
    float crest = smoothstep(.030, .012, abs(noise(w*.16 + time*.22) - noise(w*.16 + 9. - time*.19)))*far; ${RINGS} albedo = mix(vec3(.045, .052, .066), vec3(.11, .125, .15), low); emissive += vec3(.92, .96, 1.)*(lit*low*.42 + rings*.45 + crest*.20);` });
  k.mat('foam', { color: '#cfd6e2', scale: 1, surf: 'ghost', glsl: 'float n = noise(wpos.xz*1.4 + time*2.) + .5*noise(wpos.xy*3. - time*3.); albedo *= .55 + .5*n; emissive += albedo*.35;' });
  // red: the club
  k.mat('arrow', { color: DEEPRED, scale: 1, foot: 'metal', glsl: `float c = fract(uv.y/7. - time*1.7 + abs(uv.x)*.11), on = smoothstep(.0, .08, c)*smoothstep(.46, .38, c); albedo = mix(vec3(.26, .004, .012), vec3(.62, .006, .016), on); emissive += albedo*mix(.4, .6, on);` });
  k.mat('keys', { color: '#ffffff', scale: 1, foot: 'keys', glsl: `float n = uv.y/3., k7 = mod(floor(n + .5), 7.), f = fract(n), seam = smoothstep(.03, .0, min(f, 1. - f)); float black = step(abs(fract(n + .5) - .5), .29)*step(uv.x, 1.2)*(1. - step(abs(k7 - 0.), .5))*(1. - step(abs(k7 - 3.), .5)); float beat = floor(time*3.1), hit = step(.80, hash21(vec2(floor(n), beat)))*(1. - fract(time*3.1)); albedo = mix(vec3(.60, .60, .59)*(1. - .6*seam), vec3(.03), black); emissive += albedo*.12 + vec3(1., .97, .9)*hit*.45*(1. - black);` });
  k.mat('tiles', { tex: 'tiles', color: '#d3d7df', color2: '#6d727f', scale: 5, spec: 0.5, foot: 'stone', glsl: 'emissive += albedo*.2;' });
  k.mat('blaze', { color: '#0d0a0c', glsl: `float bz = abs(wpos.z + 131.), d = min(max(bz - 24., abs(wpos.y - 47.7) - 2.6), max(bz - 15., abs(wpos.y - 36.2) - 4.6)); emissive += vec3(.46, .0, .02)*exp(-max(d + 1., 0.)*.42);` }); // the wall behind the big name, in its light
  k.mat('velvet', { color: DEEPRED, double: true, foot: 'cloth', glsl: 'emissive += albedo*.55;' });
  k.mat('stream', { color: '#aab4c4', shade: 'glass', alpha: 0.42, scale: 1, ink: 0, surf: 'ghost', glsl: `float a = noise(vec2(uv.x*1.3, uv.y*.22 - time*2.6)), b = noise(vec2(uv.x*3.1 + 7., uv.y*.5 - time*4.2)), f = smoothstep(.60, .78, a*.6 + b*.5); albedo = mix(vec3(.42, .46, .53), vec3(.74), f); alpha = (.26 + .42*f)*${heavy}; emissive += vec3(.14)*f;` });
}

/** Boost pads in this town are yellow. */
export const PAD = { color: TAXI, color2: '#fffbe6' } as const;
