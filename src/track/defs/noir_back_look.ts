// Case Closed, part 2: the paint box. The same film, but the lab gives the colours back: first blue, because she had said so all along; a few more when it stops raining; and all of them for whoever comes out of the storm drain, where they had collected.
// The town is painted in full colour from the start. What a lap may see of it is decided by the grade alone.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import { litWindows } from '../../gfx/texinfo.ts';
import type { TrackKit } from '../kit.ts';
import { DOME, LAP } from './noir_back_plan.ts';
import { paints, STYLE } from './noir_look.ts';

export const BLUE = '#1456ff', AMBER = '#ffb861', CORAL = '#ff6f4e', MINT = '#5fd6a2', LILAC = '#a98bff';
/** The sun breaks through in the south-east: over the start one runs away from it, along Gutter Lane towards it. */
const SUN: V3 = [0.62, 0.5, 0.45];
/** Looks in their order: x = puddles, y = sun, z = indoors (as lap one, but nothing falls), w = Technicolor. */
const WET = 'clamp(1. - .72*uWear.x - .92*uWear.y - 1.*uWear.w, 0., 1.)', DRYNESS = 'clamp(.42*uWear.x + .62*uWear.y + uWear.w, 0., 1.)';

/** Where one has a roof over one's head on the first lap (units along the lap): in at the street door, out at the other one. */
const INDOORS = [30, 82] as const;
/** From where to where the drain runs, as shares of the last lap: its colours rub off. */
export const RUBS_OFF = [0.46, 0.8] as const;

export const BACK_STYLE: DeepPartial<StyleSpec> = {
  ...STYLE,
  sky: {
    top: '#23272f', mid: '#9aa2ae', bottom: '#4a4e57', clouds: { color: '#b9c0cc', shadow: '#4a4f5b', amount: 0.62, speed: 0.8, style: 'streaks' }, disc: { dir: SUN, size: 0.06, color: '#fff6dc', glow: 0.9, kind: 'sun' },
    // the same rows of towers; the later it gets, the more they look like a town in the morning. And, at the very end, what one gets when sun and rain have settled out of court
    glsl: `float an = atan(dir.z, dir.x), y = dir.y; float day = ${DRYNESS};
  // the first thing one sees of the better weather: under the clouds it is already yellow, most of all where the sun is about to come up
  float glow = clamp(smoothstep(.46, .12, y + .10*noise(vec2(an*5., y*26. - time*.02)))*(1.15 + .55*dot(normalize(dir.xz), normalize(vec2(.62, .45))))*(1. - smoothstep(0., .5, day)), 0., 1.); vec3 c = mix(base, vec3(1., .70, .05)*(.62 + .6*dot(base, vec3(.33))), glow);
  // lap two: here and there the clouds have a hole, and behind it is what Sam takes the number of
  c = mix(c, vec3(.06, .36, 1.)*(.75 + .4*y), uWear.x*smoothstep(.66, .74, noise(vec2(an*2.6 + 7.3 + time*.006, y*6.5)))*smoothstep(.06, .2, y));
  for (int i = 0; i < 3; i++) { float f = float(i), x = (an/6.28318 + .5)*(92. - 15.*f), id = floor(x), w = x - id, r = hash21(vec2(id, 3.7 + f*9.1)), h = .045 + (.25 - .05*f)*r*r; if (r > .8) h += .03*smoothstep(.34, .5, w)*smoothstep(.66, .5, w);
    vec3 stone = mix(vec3(.98, .72, .52), mix(vec3(.55, .70, .95), vec3(.98, .88, .62), step(.6, fract(r*7.))), step(.3, fract(r*13.))), wall = mix(vec3(.34, .36, .40)*(1. - .34*f), stone*(.92 - .22*f), day); vec2 g = vec2(w*7., y*150.), cell = floor(g); float q = hash21(cell + id*13.1 + f*71.); wall += vec3(1., .95, .8)*step(.74, q)*step(.2, fract(g.x))*step(fract(g.x), .8)*step(.36, fract(g.y))*(.16 + .12*f)*smoothstep(0., .03, y)*(1. - .7*day); c = mix(c, wall, step(y, h)); }
  float t = acos(clamp(dot(normalize(dir), normalize(vec3(-.80, -.10, -.34))), -1., 1.)), b = (t - .60)/.11; vec3 bow = clamp(abs(fract(vec3(.0, .667, .333) + (1. - clamp(b, 0., 1.))*.78)*6. - 3.) - 1., 0., 1.); return c + bow*smoothstep(0., .12, b)*smoothstep(1., .88, b)*(.10*uWear.y + .42*uWear.w)*smoothstep(-.02, .10, y);`,
  },
  fog: { color: '#8a919e', near: 90, far: 620, max: 0.8 },
  sun: { dir: SUN, color: '#f3f1ec', intensity: 1.0, shadow: '#20242e', shadowStrength: 0.8 },
  ambient: { sky: '#a8aebb', ground: '#6b6c72', intensity: 0.56 },
  grade: {
    ...STYLE.grade, exposure: 1.06, contrast: 1.12, vignette: 0.36, grain: 0.04,
    // red, yellow and blue are let through at once; what is left in between comes with the laps, and at the end nobody is held back any more
    glsl: `float hi = max(col.r, max(col.g, col.b)), lo = min(col.r, min(col.g, col.b)), ch = hi - lo, sat = ch/max(hi, .001), l = dot(col, vec3(.30, .59, .11)), h = (col.g - col.b)/max(ch, .001);
      float warm = step(hi, col.r + .002)*max(smoothstep(.30, .12, abs(h - .06)), smoothstep(.52, .70, h)) + step(hi, col.g + .002)*step(col.b, lo + .002)*smoothstep(.75, .9, col.r/max(hi, .001)), cold = step(hi, col.b + .002)*smoothstep(.62, .80, sat);
      float keep = clamp(warm*smoothstep(.42, .62, sat) + cold, 0., 1.), all = clamp(.34*uWear.x + .60*uWear.y + 1.*uWear.w, 0., 1.);
      vec3 film = mix(vec3(l)*vec3(1.01, 1., .975), col, max(keep, .16)); vec3 full = mix(vec3(l), col, 1. + .16*uWear.w); return mix(film, full, all);`,
  },
  ambientFx: [{ kind: 'rain', amount: 1.5, color: '#eaf0fa', look: '' }, { kind: 'rain', amount: 0.16, color: '#eaf0fa', look: 'puddles' }, { kind: 'petals', amount: 0.2, color: '#ffd0dc', look: 'bright' }],
  wind: { dir: [-0.8, 0, 0.4], strength: 0.8 },
  looks: {
    puddles: { sky: { top: '#4c6f9e', mid: '#c3ccd6', clouds: { color: '#e9edf2', shadow: '#8b93a3', amount: 0.44 } }, fog: { color: '#b4bcc8' }, sun: { color: '#fff0d2', intensity: 1.25, shadow: '#333a52' }, ambient: { sky: '#b9c6da', intensity: 0.6 }, grade: { vignette: 0.26, grain: 0.02, contrast: 1.08 } },
    sun: { sky: { top: '#3f82cf', mid: '#cfe0ec', bottom: '#d8c8ac', clouds: { color: '#ffffff', shadow: '#a9b7cf', amount: 0.3 } }, fog: { color: '#c6d6e4', near: 130, far: 760 }, sun: { color: '#ffe9bd', intensity: 1.45, shadow: '#3a4470' }, ambient: { sky: '#bcd4f0', ground: '#a08f7c', intensity: 0.64 }, grade: { vignette: 0.18, grain: 0.01, contrast: 1.06 } },
    indoors: {},
    bright: { sky: { top: '#1f7fe6', mid: '#bfe4fb', bottom: '#ffe0a8', clouds: { color: '#ffffff', shadow: '#ffc9b8', amount: 0.24 } }, fog: { color: '#c9e4f8', near: 150, far: 840, max: 0.7 }, sun: { color: '#ffe2a2', intensity: 1.6, shadow: '#40509a' }, ambient: { sky: '#bfdcff', ground: '#c09a78', intensity: 0.68 }, bloom: { strength: 0.5 }, grade: { vignette: 0.08, grain: 0, contrast: 1.05, saturation: 1.12 } },
  },
  wear: (c) => {
    if (c.lap <= 1) { const [a, b] = INDOORS, u = Math.max(0, Math.min(1, (c.s - a) / 6, (b - c.s) / 6)); return u > 0 ? ['', 'indoors', u] : ''; }
    if (c.lap === 2) return 'puddles';
    const [a, b] = RUBS_OFF, u = Math.max(0, Math.min(1, (c.s / LAP - a) / (b - a))); return ['sun', 'bright', u * u * (3 - 2 * u)];
  },
  fade: 2,
};

/** The front's paints under a clock that runs down, and the town as it looked before somebody took the colours out. */
export function backPaints(k: TrackKit): void {
  paints(k, WET, 'smoothstep(0., .5, heavy)');
  // nobody has seen these walls for years: plaster and brick, each house a little different. The drier, the more of it comes through the grey
  const wash = `{ float gr = dot(albedo, vec3(.30, .59, .11)); albedo = mix(vec3(gr), albedo, .12 + .98*${DRYNESS}); }`, lit = (tex: 'windows' | 'shutters', much: number): string => `${litWindows(tex, much)} emissive *= 1. - .72*${DRYNESS}; ${wash}`;
  k.matLike('houseA', 'houseA', { color: '#c9694c', color2: '#fff0cc', color3: '#4a2f33', glsl: lit('windows', 1.3) }); k.matLike('houseB', 'houseB', { color: '#3d7c93', color2: '#fff6dc', color3: '#23344d', glsl: lit('windows', 1.4) }); k.matLike('houseC', 'houseC', { color: '#e3b45f', color2: '#fff4d6', color3: '#2f7d6b', glsl: lit('shutters', 1.2) });
  const coat = (name: string, colors: { color: Hex; color2: Hex; color3?: Hex }, light = ''): void => { k.matLike(name, name, { ...colors, glsl: wash + light }); }; // `light` as in the front's paint box
  coat('brick', { color: '#ffd0b8', color2: '#a3644f' }); coat('ashlar', { color: '#c0a585', color2: '#5e4d48', color3: '#a88f78' }); coat('planks', { color: '#ffd9a4', color2: '#8a5d3d' }); coat('deck', { color: '#eab878', color2: '#7a4e34' }, 'albedo *= .54; emissive += albedo*.20;');
  coat('sisal', { color: '#f0cf94', color2: '#a87a45' }, 'albedo *= .8; emissive += albedo*.22;'); coat('tiles', { color: '#c8f0e8', color2: '#4f9c92' }, 'emissive += albedo*.2;'); k.matLike('paving', 'paving', { color: '#7d7770', color2: '#3f3b40', color3: '#948a7e' }); k.matLike('tar', 'tar', { color: '#8d8480', color2: '#574f52', color3: '#a0968e' });
  // awnings, sheets, umbrellas and sun shades: every one of them may have a colour of its own again
  k.matLike('thin', 'thin', { glsl: `float pick = hash21(floor(wpos.xz/9. + 3.7)); vec3 dye = pick < .25 ? vec3(1., .45, .36) : pick < .5 ? vec3(.36, .74, .95) : pick < .75 ? vec3(1., .80, .38) : vec3(.50, .85, .62); albedo *= mix(vec3(1.), dye*1.15, .85*${DRYNESS});` });
  // the drain. All the colour of the town has run down here, and is still wet
  k.mat('drain', { color: '#8d8f96', scale: 1, foot: 'stone', surf: 'sticky', glsl: `float a = uv.x/69.1, ring = smoothstep(.10, .03, abs(fract(uv.y/9.) - .5)*9. - 4.32), run = noise(vec2(a*46., uv.y*.030 - time*.25)), drip = noise(vec2(a*120. + 9., uv.y*.045)); float hue = a*3. + .35*noise(vec2(a*7., uv.y*.012)) + uv.y*.0016; vec3 dye = .5 + .5*cos(6.28318*(hue + vec3(0., .33, .67)));
    float wetness = smoothstep(.42, .58, run*.72 + drip*.36), brick = step(.06, fract(uv.y/3.))*step(.05, fract(a*46. + .5*mod(floor(uv.y/3.), 2.))); albedo = mix(vec3(.30, .29, .30)*(.75 + .25*brick), dye*vec3(.95, .85, .95), wetness*.88); emissive += dye*wetness*.30; albedo *= 1. - .5*ring;` });
  // daylight that falls into it, soft at the edges and gone before it reaches the floor; and up in the town the lamps pale as the day comes
  k.mat('ray', { color: '#fff2d0', shade: 'glow', emissive: 0.1, alpha: 0.2, double: true, ink: 0, scale: 1, glsl: 'alpha *= smoothstep(5., 19., uv.y)*smoothstep(.05, .75, abs(dot(normalize(cameraPosition - wpos), n)));' });
  k.matLike('beam', 'beam', { glsl: `alpha *= 1. - .85*${DRYNESS};` });
  k.mat('brolly', { color: '#ffffff', foot: 'cloth', glsl: `vec2 b = wpos.xz - vec2(${DOME.x.toFixed(2)}, ${DOME.z.toFixed(2)}); float a = atan(b.x, b.y)/6.28318*12., on = step(.5, fract(a)); albedo = mix(vec3(.90, .93, .98), vec3(.03, .22, .95), on); emissive += albedo*.28;` });
  k.mat('puddle', { color: '#7f9fc4', scale: 1, surf: 'puddle', ink: 0, spec: 0.6, glsl: `vec3 look = normalize(wpos - cameraPosition); float low = pow(1. - clamp(-look.y, 0., 1.), 2.); albedo = mix(vec3(.20, .26, .34), vec3(.62, .78, .98), low); emissive += vec3(.7, .85, 1.)*(low*.25 + .22*smoothstep(.72, .84, noise(wpos.xz*.7 + time*.5)));` });
}
