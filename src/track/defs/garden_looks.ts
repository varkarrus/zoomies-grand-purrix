// BACKYARD BOLT, the paint box: sky, late sun and every material. Five in the afternoon, end of June: the sun stands low over the neighbours' roofs on the
// +x side, everything it touches turns to butter, and every shadow is long and violet.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';

const SUN: V3 = [0.62, 0.42, 0.34];
export const CREAM = '#fff3d9', TERRA = '#e08a5a', BRICK = '#e2966f', WOODY = '#cf9455', DARKWOOD = '#8f5f3a', LEAFY = '#74b843', DEEPLEAF = '#3f8a45', SUNNY = '#ffd23f', RED = '#e8574a', BLUE = '#4f8fd0', WHITE = '#fffaf0', INKY = '#3a2f4f', DUCKEGG = '#8fc9c4', PINK = '#ff9ec4', LILAC = '#a98be0';

export const STYLE: DeepPartial<StyleSpec> = {
  sky: {
    top: '#3b86cf', mid: '#d9e6cc', bottom: '#ffc583', clouds: { color: '#fff4e0', shadow: '#ee9f8a', amount: 0.5, speed: 0.4 }, disc: { dir: SUN, size: 0.06, color: '#fff3c8', glow: 0.8, kind: 'sun' },
    glsl: `float y = max(dir.y, 0.), s = pow(max(dot(normalize(dir.xz), normalize(vec2(${SUN[0]}, ${SUN[2]}))), 0.), 3.); vec3 gold = mix(vec3(1., .74, .42), vec3(1., .58, .24), s); return mix(base, gold, (.84 + .16 * s) * exp(-y * mix(6.4, 3.6, s)) * step(-.5, dir.y));`,
  },
  fog: { color: '#ffd59c', near: 160, far: 900, max: 0.55 },
  sun: { dir: SUN, color: '#ffd183', intensity: 1.03, shadow: '#4e49c6', shadowStrength: 0.64 },
  ambient: { sky: '#e2deee', ground: '#bba974', intensity: 0.5 },
  shade: { rim: 0.6, rimColor: '#ffe0a0' },
  grade: { temperature: 0.05, saturation: 1.06, contrast: 1.05 },
  ambientFx: [{ kind: 'pollen', amount: 0.6, color: '#fff3b0' }],
  wind: { dir: [-1, 0, 0.3], strength: 0.8 },
};

/** Fine detail flickers in the distance: `near` fades it out where a pixel covers too much of it. */
const NEAR = 'float near = smoothstep(.55, .06, fwidth(uv.x * SCALE) + fwidth(uv.y * SCALE));'.replaceAll('SCALE', 'S');
/** Everybody has come this way: a trail of paw prints down the middle of a road. `ink` = what a print does to the ground. Needs S (units per tile) and `near`. */
const paws = (ink: string, strength = 0.5): string => `{ vec2 q = uv * S; float i = floor(q.y / 3.1); vec2 c = vec2(q.x - (fract(i * .5) * 4. - 1.) * .62 - 1.7 * sin(i * .17), mod(q.y, 3.1) - 1.6) / .62; float d = length(c * vec2(1., 1.25)) - .68;
  for (int j = 0; j < 4; j++) { float a = float(j) * .52 - .78; d = min(d, length(c - vec2(sin(a) * 1.25, cos(a) * 1.25)) - .3); } albedo = mix(albedo, albedo * ${ink}, ${strength.toFixed(2)} * smoothstep(.1, -.1, d) * near); }`;
/** Drifts of daisies: more of them where the noise is high. Reads the world, so that they never repeat. */
const daisies = (cell: number, share: number, petals: string, heart: string): string => `{ vec2 g = floor(wpos.xz / ${cell.toFixed(2)}), p = (fract(wpos.xz / ${cell.toFixed(2)}) - .5 - (hash22(g) - .5) * .5) * ${cell.toFixed(2)}; float r = length(p), drift = smoothstep(.46, .72, noise(g * .16 + 4.)); if (hash21(g + 11.) < ${share.toFixed(2)} * drift) { albedo = mix(albedo, ${petals}, smoothstep(.05, -.03, r - .24 - .06 * cos(atan(p.y, p.x) * 7. + g.x)) * near); albedo = mix(albedo, ${heart}, smoothstep(.04, -.02, r - .095) * near); } }`;

/** Shadows of the evening's few clouds, wandering over the grass. */
const CLOUDS = '{ float c = noise(wpos.xz * .0105 + vec2(time * .011, 4.)) * .7 + noise(wpos.xz * .031 + vec2(time * .02, 1.)) * .3; albedo *= mix(vec3(1.), vec3(.60, .66, .86), .85 * smoothstep(.52, .58, c)); }';

export function paints(k: TrackKit): void {
  roads(k);
  // what lies beside it
  k.mat('lawn', { tex: 'grass', color: '#79ad47', color2: '#5e963a', color3: '#79ad47', scale: 16, surf: 'rough', glsl: `const float S = 16.; ${NEAR}
    albedo *= 1. + .1 * (step(.5, fract((wpos.x * .94 + wpos.z * .34) / 22.)) * 2. - 1.); albedo *= mix(vec3(.88, .97, .95), vec3(1.14, 1.05, .86), smoothstep(.3, .72, noise(wpos.xz * .03) * .65 + noise(wpos.xz * .11) * .35)); ${daisies(1.7, 0.5, 'vec3(1., .96, .88)', 'vec3(1., .60, .06)')} ${CLOUDS}` }); // the mower goes to and fro
  k.mat('plot', { tex: 'grass', color: '#98ac55', color2: '#7b9544', color3: '#98ac55', scale: 15, surf: 'rough', glsl: `const float S = 15.; ${NEAR} albedo *= mix(vec3(.86, .97, .92), vec3(1.14, 1.04, .84), smoothstep(.3, .72, noise(wpos.xz * .034 + 9.) * .65 + noise(wpos.xz * .12) * .35)); ${daisies(2.1, 0.45, 'vec3(1., .72, .10)', 'vec3(.93, .42, .03)')} ${CLOUDS}` });
  k.mat('soil', { tex: 'dirt', color: '#9a6844', color2: '#7a4d33', scale: 8, surf: 'soft' }); k.mat('soilTop', { tex: 'dirt', color: '#b57f52', color2: '#8f5d3c', scale: 9, surf: 'ramp' });
  k.mat('sand', { tex: 'sand', color: '#ffe3a0', color2: '#f0c878', scale: 9, surf: 'soft' });
  k.mat('lip', { tex: 'arrows', color: '#e9a24f', color2: '#fff6d8', scale: 6, shade: 'toon', surf: 'ramp', foot: 'wood' }); k.mat('pond', { tex: 'water', color: '#7fd4ea', color2: '#dffaff', scale: 11, shade: 'water', surf: { type: 'puddle', foot: 'water' } });
  // walls, wood, glass
  k.mat('facade', { tex: 'brick', color: '#f0b088', color2: '#fbe2c2', scale: 9 }); k.mat('brick', { tex: 'brick', color: BRICK, color2: '#f7d9b8', scale: 6 }); k.mat('roof', { tex: 'rooftiles', color: '#d9694a', color2: '#a84a3c', color3: '#eb8a62', scale: 9 }); k.mat('shingle', { tex: 'shingles', color: '#6f8fa8', color2: '#4f6b86', color3: '#86a6bb', scale: 7 });
  k.mat('fence', { tex: 'planks', color: '#d79a5b', color2: '#a86f3d', scale: 12 }); k.mat('shedwall', { tex: 'planks', color: '#8fc0ae', color2: '#649a8c', scale: 12 }); k.mat('barn', { tex: 'planks', color: '#e8604f', color2: '#b03c3c', scale: 11 }); k.mat('den', { tex: 'planks', color: '#8a5f6a', color2: '#5f4258', scale: 9 }); k.mat('paper', { tex: 'newspaper', color: '#fff8e6', color2: '#8a8296', scale: 5, double: true }); k.mat('logend', { color: '#eebc80', glsl: 'float r = length(uv); albedo *= .9 + .12 * sin(r * 15. + 1.6 * noise(uv * 2.4)); albedo = mix(albedo, vec3(.30, .17, .10), smoothstep(.0, .1, abs(uv.x * .8 + uv.y) < .05 && r < .9 ? 1. : 0.) * .5);' }); k.mat('cap', { tex: 'planks', color: '#ffe9b8', color2: '#d9a868', scale: 14 }); k.mat('post', { tex: 'planks', color: '#c08048', color2: '#8f5a34', scale: 6 }); k.mat('wood', { tex: 'planks', color: WOODY, color2: DARKWOOD, scale: 9 }); k.mat('sleeper', { tex: 'planks', color: '#c98f58', color2: '#94623a', scale: 10 });
  k.mat('glass', { color: '#d8f5ea', shade: 'glass', alpha: 0.26, ink: 0.5 }); k.mat('pane', { color: '#5f7fa8', shade: 'glass', alpha: 0.85, spec: 0.8 }); k.mat('dark', { color: '#4a3a4f' });
  // it is warm in there: steam up to the knees, drops that run, and somebody has been leaning on it with all four
  k.mat('steamed', { color: '#d8f5ea', shade: 'glass', alpha: 0.24, ink: 0.5, glsl: `float y = wpos.y, c = floor(uv.x / 1.7), run = fract(hash21(vec2(c, 3.)) + time * (.03 + .05 * hash21(vec2(c, 9.)))), x = abs(fract(uv.x / 1.7) - .5 - .12 * sin(y * 1.3 + c)); float mist = smoothstep(11., 3., y + 2.4 * noise(vec2(uv.x * .35, 2.)));
    float drop = step(.55, hash21(vec2(c, 5.))) * smoothstep(.1, .05, x) * step(14. * (1. - run), y) * smoothstep(9., 0., y - 14. * (1. - run)); alpha = mix(alpha + .4 * mist, .1, drop); albedo = mix(albedo, vec3(.93, .98, .95), mist);` });
  leaves(k);
  // light, water, small things
  k.mat('indoors', { color: '#ffcf86', shade: 'glow', emissive: 0.5, ink: 0.3 }); k.mat('ember', { color: '#ff8d2e', shade: 'glow', emissive: 1.1 }); k.mat('led', { color: '#7fe9ff', shade: 'glow', emissive: 0.9 }); k.mat('steam', { color: '#fff3e2', alpha: 0.42, ink: 0 }); k.mat('bulb', { color: '#ffffff', shade: 'glow', emissive: 0.9 });
  k.mat('spray', { color: '#eafcff', alpha: 0.6, emissive: 0.18, ink: 0.15, glsl: 'alpha *= .72 + .28 * sin(uv.y * 7. - time * 34.);' }); k.mat('net', { color: '#e9c98a', double: true, glsl: 'vec2 g = abs(fract(uv / 1.5) - .5); if (max(g.x, g.y) < .4) discard;' });
  k.mat('sack', { tex: 'fabric', color: '#e3c190', color2: '#c79f68', scale: 4 }); k.mat('tomatoroof', { tex: 'shingles', color: '#e8574a', color2: '#b83f3c', color3: '#f47a5e', scale: 6 }); k.mat('meadow', { tex: 'grass', color: '#b7c26c', color2: '#a1b45a', color3: '#ffe9a8', scale: 60 });
  k.mat('boost', { tex: 'arrows', color: '#2fd37a', color2: '#f4ffd6', scale: 4, shade: 'glow', emissive: 0.55, scroll: [0, -1.6], ink: 1 }); k.mat('dream', { color: '#e8f3ff', shade: 'glow', emissive: 0.45 }); k.mat('drool', { color: '#bfeaf2', shade: 'water', alpha: 0.75, spec: 0.9, surf: { type: 'puddle', foot: 'water' } });
  k.mat('picnic', { tex: 'gingham', color: '#f0705f', color2: '#fff6e4', scale: 7, surf: 'soft' }); k.mat('towel', { tex: 'stripes', color: '#36b3c4', color2: '#fff3d0', color3: '#ff9a7a', scale: 8 }); k.mat('tent', { tex: 'stripes', color: '#fff3d9', color2: '#f0a03c', scale: 6.4, double: true, surf: 'slick' }); k.mat('duvet', { tex: 'dots', color: '#fff3e2', color2: '#ff9a8a', scale: 3.4, double: true }); k.mat('flag', { tex: 'checker', color: '#3a2f4f', color2: '#fff6e4', scale: 4.25 });
  k.mat('cloth', { color: '#ffffff', double: true, sway: 0.12, foot: 'cloth' }); k.mat('flat', { color: '#ffffff' }); k.mat('gloss', { color: '#ffffff', spec: 0.5 }); k.mat('fur', { color: '#ffffff', foot: 'carpet' });
  // next door: grass from a catalogue, long grass with a paw trodden into it by nobody knows whom, a railway line
  k.mat('deck', { tex: 'planks', color: '#ffe3b2', color2: '#c4955c', scale: 8, foot: 'wood' }); k.mat('hay', { tex: 'grass', color: '#c9d873', color2: '#a3b850', color3: '#e4e08c', scale: 7, foot: 'grass' }); k.mat('slide', { tex: 'arrows', color: '#ffcf3a', color2: '#fff4c4', scale: 7, spec: 0.4, foot: 'metal' }); // whatever is meant to be run on up there is lighter than what it stands on
  k.mat('greener', { tex: 'grass', color: '#3fd257', color2: '#1fb548', color3: '#6fe86a', scale: 14, emissive: 0.2, emissiveColor: '#4fe070', glsl: 'albedo *= 1. + .1 * (step(.5, fract(wpos.x / 9.)) * 2. - 1.); vec2 g = floor(wpos.xz / 3.4), p = (fract(wpos.xz / 3.4) - .5 - (hash22(g) - .5) * .5) * 3.4; float h = hash21(g), s = smoothstep(.5, 0., length(p)) * smoothstep(.05, .0, min(abs(p.x), abs(p.y)) * (.4 + length(p))); emissive += vec3(1., 1., .75) * s * step(.55, h) * pow(max(0., sin(time * 1.6 + h * 60.)), 6.);' });
  k.mat('tall', { tex: 'grass', color: '#e3c765', color2: '#c9a64a', color3: '#f0dc8a', scale: 7, glsl: `if (n.y > .5) { vec2 p = (wpos.xz - vec2(112., 285.)) / 4.6; p.y = -p.y; float d = length((p + vec2(0., .9)) * vec2(1., 1.3)) - 1.9; for (int j = 0; j < 4; j++) { float a = float(j) * .6 - .9; d = min(d, length(p - vec2(sin(a) * 3.1, cos(a) * 3. - .4)) - .82); } d += .06 * noise(wpos.xz * 1.7);
    albedo *= .92 + .16 * noise(wpos.xz * vec2(.35, .9) + time * vec2(.5, .2)); if (d < 0.) albedo = mix(vec3(.30, .36, .10), vec3(.52, .47, .16), .5 + .5 * sin(length(p) * 26. + atan(p.y, p.x) * 3.)); albedo *= mix(.45, 1., smoothstep(0., .09, abs(d))); }` });
  k.mat('track', { color: '#9a6844', double: true, glsl: 'float r = step(abs(abs(uv.x) - 1.12), .17), s = step(fract(uv.y / 1.7), .42) * step(abs(uv.x), 1.8); if (r + s < .5) discard; albedo = mix(albedo * (.85 + .3 * hash11(floor(uv.y / 1.7))), vec3(.58, .60, .68), r);' }); k.mat('dome', { color: '#bff3ea', shade: 'glass', alpha: 0.34, spec: 0.9 });
  k.mat('chess', { color: '#fff3d9', glsl: 'if (n.y > .5 && max(abs(uv.x), abs(uv.y)) < 12.) albedo = mix(albedo, vec3(.30, .17, .36), mod(floor(uv.x / 3.) + floor(uv.y / 3.), 2.));' });
  k.mat('beam', { color: '#fff2b0', shade: 'holo', alpha: 0.24, ink: 0, double: true, glsl: 'alpha *= smoothstep(4., 16., wpos.y) * (.8 + .2 * sin(wpos.y * 1.6 - time * 5.));' });
  // the sea, by several hands; at the far end they ran out of paint. uv = metres along the fence and up it
  k.mat('mural', { color: '#7cc7e2', glsl: `if (uv.x > 54. + 5. * noise(vec2(uv.y * 1.7, 3.)) + 1.6 * step(.5, noise(vec2(uv.y * 5., 8.)))) discard; if (uv.y < .5 + .9 * noise(vec2(uv.x * .8, 1.))) discard; float y = uv.y + .5 * sin(uv.x * .55), b = floor(y / 1.9); albedo = mix(vec3(.10, .36, .62), vec3(.42, .78, .86), clamp(b / 4., 0., 1.)); float w = fract(y / 1.9) - .22 - .16 * abs(sin(uv.x * 1.25 + b * 1.7)); albedo = mix(albedo, vec3(.93, .98, .96), smoothstep(.07, .0, abs(w)) * .75); albedo *= .93 + .12 * noise(vec2(uv.x * .7, uv.y * 7.));` });
  k.mat('laser', { color: '#ff2d3a', shade: 'glow', emissive: 1.2, ink: 0 });
  // sun that comes through something: patches on the ground that wander with the leaves, and shafts in the air
  k.mat('dapple', { color: '#ffe39a', shade: 'unlit', alpha: 0.5, ink: 0, glsl: 'vec2 p = wpos.xz * .17 + .22 * vec2(sin(time * .8 + wpos.z * .3), cos(time * .7 + wpos.x * .3)); float d = noise(p) * .62 + noise(p * 2.3 + 7.) * .38; alpha *= smoothstep(.55, .6, d) * smoothstep(1., .8, abs(uv.x) / 9.);' });
  k.mat('shaft', { color: '#ffe2a0', shade: 'holo', alpha: 0.3, ink: 0, double: true, glsl: 'alpha *= smoothstep(0., .25, uv.x) * smoothstep(1., .75, uv.x) * smoothstep(0., .35, uv.y) * smoothstep(1., .8, uv.y) * (.75 + .25 * sin(time * .7 + wpos.x));' });
  // somebody is in there. Two eyes that blink when they feel like it
  k.mat('eyes', { color: '#3a2f4f', shade: 'unlit', ink: 0.4, glsl: 'float who = floor(uv.x / 10. + .5); vec2 e = vec2(abs(uv.x - who * 10.) - .42, uv.y); float b = hash21(vec2(who, 3.)), t = fract(time * (.11 + .06 * b) + b), lid = smoothstep(.0, .012, abs(t - .5)) * smoothstep(0., .01, abs(t - .53)); float d = length(e * vec2(1., 1. / max(lid, .06))) - .3; albedo = mix(vec3(.05, .03, .07), vec3(1., .80, .16), smoothstep(.04, -.02, d)); albedo = mix(albedo, vec3(.05, .03, .07), smoothstep(.02, -.02, length(e * vec2(6., 1.)) - .2) * step(.5, lid));' });
}

/** What the road is made of: every room has its own. */
function roads(k: TrackKit): void {
  k.mat('patio', { tex: 'tiles', color: '#dd8a5e', color2: '#f0b98c', scale: 22 });
  k.mat('flags', { tex: 'concrete', color: '#ffeccb', color2: '#d6b98f', color3: '#ffeccb', scale: 9, glsl: `const float S = 9.; ${NEAR} vec2 c = floor(uv), f = abs(fract(uv) - .5); float h = hash21(c), joint = max(f.x, f.y); albedo *= mix(vec3(.93, .88, .86), vec3(1.03, 1., .93), h); albedo = mix(albedo, vec3(.33, .47, .16), smoothstep(.482, .497, joint + .05 * (noise(uv * 26.) - .62)) * smoothstep(.42, .6, noise(uv * 1.7 + 3.)) * .85); ${paws('vec3(.95, .62, .46)', 0.45)}` });
  // the mower has been round twice, once each way
  k.mat('mown', { color: '#b8d873', foot: 'grass', glsl: `const float S = 1.; ${NEAR} vec2 w = uv + .5 * (vec2(noise(uv * .9), noise(uv * .9 + 31.)) - .5); float lane = step(0., w.x), bar = mod(floor(w.y / 9.) + lane, 2.); albedo *= mix(vec3(1.), vec3(.66, .83, .56), bar);
    vec2 g = vec2(uv.x * 1.5, uv.y * .42), c = floor(g), p = fract(g) - .5; float r = hash21(c); p += .34 * (vec2(hash21(c + 7.), hash21(c + 3.)) - .5); albedo *= 1. + (r > .72 ? .16 : -.13) * step(.44, r) * smoothstep(.17, .08, abs(p.x + p.y * .24)) * smoothstep(.42, .3, abs(p.y)) * near;
    float trod = smoothstep(3.4, 1.4, abs(uv.x) + 2.4 * (noise(uv * vec2(.5, .2)) - .5)); albedo *= mix(vec3(1.), vec3(1.07, 1.02, .86), trod); ${paws('vec3(.60, .74, .48)', 0.5)} ${daisies(1.9, 0.5, 'vec3(1., .96, .88)', 'vec3(1., .60, .06)').replace('< 0.50 * drift', '< .6 * smoothstep(5.4, 8., abs(uv.x))')} ${CLOUDS}` });
  k.mat('chalk', { color: '#fffdf2', foot: 'grass', ink: 0.4 });
  k.mat('boards', { tex: 'planks', color: '#f3cf96', color2: '#b98a54', scale: 13, glsl: `const float S = 13.; ${NEAR} ${paws('vec3(.62, .52, .46)', 0.4)}` }); k.mat('steps', { tex: 'brick', color: '#e9a27a', color2: '#f8dcc0', scale: 7, glsl: `const float S = 7.; ${NEAR} float m = noise(uv * 1.1 + 5.) * .6 + noise(uv * 4.) * .4; albedo = mix(albedo, albedo * vec3(.62, .86, .46), smoothstep(.52, .7, m) * smoothstep(4., 8., abs(uv.x * S))); ${paws('vec3(.70, .58, .56)', 0.4)}` });
  const trodden = `float edge = smoothstep(5.2, 8.4, abs(uv.x * S) + 2.4 * (noise(uv * S * .32) - .5)); albedo = mix(albedo, vec3(.27, .39, .11) * (.8 + .4 * noise(uv * S * 1.9)), .7 * edge); albedo *= 1. + .1 * smoothstep(3.4, 0., abs(uv.x * S));`; // grass comes in from the sides, the middle is trodden light
  k.mat('path', { tex: 'dirt', color: '#eccb93', color2: '#d3a96c', scale: 12, glsl: `const float S = 12.; ${NEAR} ${trodden} ${paws('vec3(.72, .60, .52)')}` }); k.mat('trail', { tex: 'dirt', color: '#dfb27a', color2: '#b98654', color3: '#a9c763', scale: 12, glsl: `const float S = 12.; ${NEAR} ${trodden} ${paws('vec3(.70, .58, .50)')}` });
  k.mat('yard', { tex: 'dirt', color: '#eccb93', color2: '#d3a96c', color3: '#a9c763', scale: 12, ink: 0.3, glsl: 'albedo *= mix(vec3(.94, .9, .84), vec3(1.05, 1.03, .98), smoothstep(.35, .65, noise(wpos.xz * .09)));' });
  k.mat('gravel', { tex: 'gravel', color: '#fbe6bf', color2: '#dcb98a', scale: 6, glsl: `const float S = 6.; ${NEAR} albedo *= mix(vec3(.86, .80, .78), vec3(1.04, 1.02, .98), smoothstep(.3, .62, noise(uv * vec2(.9, .28)))); ${paws('vec3(.62, .54, .56)', 0.45)}` }); k.mat('ramp', { tex: 'sandstone', color: '#ffe2b6', color2: '#dcae7c', color3: '#f3cd99', scale: 11, glsl: `const float S = 11.; ${NEAR} ${paws('vec3(.72, .60, .56)', 0.45)}` });
  // glass on which it is always morning: mist along the bars, a gleam across, prints of whoever sat here last night
  k.mat('lid', { color: '#e6f8ef', shade: 'glass', alpha: 0.13, spec: 0.8, ink: 0.3, surf: 'ramp', foot: 'glass', glsl: `const float S = 1.; ${NEAR} vec2 f = abs(fract(vec2(uv.x / 4., uv.y / 5.)) - .5); float mist = smoothstep(.26, .52, max(f.x, f.y) + .12 * (noise(uv * 1.3) - .5)), gleam = step(.68, fract((uv.x + uv.y * .8) / 9.)); float had = albedo.r; ${paws('vec3(.5)', 1)} alpha += .42 * mist + .2 * gleam + .3 * step(albedo.r, had * .9); albedo = mix(vec3(.80, .95, .90), vec3(1., .98, .9), gleam);` });
}

/** Everything green is lighter where the sky sees it and cool where it does not. */
function leaves(k: TrackKit): void {
  const lit = (low: string, high: string): string => `albedo *= mix(${low}, ${high}, smoothstep(-.5, .95, n.y));`;
  k.mat('bark', { tex: 'bark', color: '#a87b55', color2: '#7a543c', color3: '#8fae55', scale: 7, surf: 'scratch' }); k.mat('leaf', { tex: 'hedge', color: '#ffffff', color2: '#cfe0b0', scale: 5, sway: 0.03 });
  k.mat('hedge', { tex: 'hedge', color: '#569f49', color2: '#2f6d3c', scale: 9, glsl: lit('vec3(.80, .88, .96)', 'vec3(1.30, 1.18, .82)') }); k.mat('rosehedge', { tex: 'hedge', color: '#5fa84a', color2: '#347540', color3: '#ffd9e6', scale: 9, glsl: lit('vec3(.80, .88, .96)', 'vec3(1.26, 1.16, .84)') });
  k.mat('crown', { tex: 'hedge', color: '#86c44a', color2: '#4d8f3a', scale: 14, sway: 0.012, glsl: lit('vec3(.46, .60, .66)', 'vec3(1.18, 1.10, .80)') });
  k.mat('rose', { color: '#ffffff', double: true, ink: 0.5, glsl: `float r = length(uv), a = atan(uv.y, uv.x); if (r > .84 + .16 * sqrt(abs(sin(a * 2.5)))) discard; float k = r < .3 ? 0. : r < .62 ? 1. : 2., n = 3. + k, r0 = k < .5 ? 0. : k < 1.5 ? .3 : .62, r1 = k < .5 ? .3 : k < 1.5 ? .62 : 1., f = abs(fract((a + k * .8) * n / 6.2832) - .5) * 2.;
    float fold = smoothstep(.86, .97, f), under = smoothstep(r0 + .16, r0, r) * step(.5, k); albedo *= mix(vec3(.98, .72, .74), vec3(1.), clamp((r - r0) / (r1 - r0), 0., 1.)); albedo *= mix(vec3(1.), vec3(.62, .30, .40), max(.75 * fold, .8 * under)); if (r < .12) albedo *= vec3(.8, .45, .5);` });
  k.mat('petal', { color: '#ffffff', double: true, sway: 0.045, ink: 0.8, foot: 'leaves' }); // whatever sways together shares a material, or heads leave their stems
}

type Plain = Prim & { round?: number; sides?: number; r2?: number; seg?: number; squash?: number; part?: number; arc?: number; open?: boolean };
/** Any plain colour, matt or shiny, without a material of its own. */
export const flat = (tint: Hex, at?: V3, o: Partial<Plain> = {}): Plain => ({ mat: 'flat', tint, at, ...o });
export const gloss = (tint: Hex, at?: V3, o: Partial<Plain> = {}): Plain => ({ mat: 'gloss', tint, at, ...o });
/** A board with clipped corners: looks as friendly as a rounded box and costs a tenth of its triangles. */
export const slab = (k: TrackKit, w: number, h: number, d: number, o: Prim, c = Math.min(0.28, h / 4)): void => { const x = w / 2; k.extrude([[c - x, 0], [x - c, 0], [x, c], [x, h - c], [x - c, h], [c - x, h], [-x, h - c], [-x, c]], d, o); };
