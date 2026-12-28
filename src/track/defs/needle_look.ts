// Needle Drop, light and paint: a club in the dark, and everything in it that has a plug.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { beats, hit } from './needle_plan.ts';

/**
 * The beat reaches the shaders through the wardrobe: the look 'beat' is worn for an instant on every beat of the song, and so uWear.x (last lap: uWear.z) is the kick drum,
 * in step with the race and not with the clock of the page. D = how much of the last lap there is, B = the beat.
 */
export const LIVE = 'float B = uWear.x + uWear.z, D = uWear.y + uWear.z;';

/** Where the nearer record has its middle: everything on the desk is painted round it. */
const DECK = 'vec2 dq = wpos.xz - vec2(sign(wpos.x)*104., 0.); float dr = length(dq), da = atan(dq.y, dq.x);';
/** Vinyl with its grooves, and pressed into it the road: the song itself as a band of light, as it runs over a DJ's screen. Deck one is warm, deck two is cold. */
const VINYL = `{ ${LIVE} float r = length(uv), a = atan(uv.y, uv.x)/6.2831853 + .5, z = fwidth(r)*1.5; ${DECK}
  float side = step(0., wpos.x); vec3 lo = mix(vec3(1.,.16,.62), vec3(.16,.42,1.), side), hi = mix(vec3(1.,.62,.12), vec3(.2,1.,.86), side);
  albedo *= 1. - .34*smoothstep(.5, 0., z)*step(.5, fract(r*.8)); albedo = mix(albedo, albedo*1.9, smoothstep(.12, .05, abs(fract(r/8.5) - .5)));
  float sheen = pow(abs(cos(da - .7)), 30.) + .6*pow(abs(cos(da - 1.15)), 60.); albedo += (.5*lo + .5*hi)*sheen*.34;
  float n = a*280., i = floor(n), f = fract(n), q = abs(r - 52.)/7.6; float loud = .34 + .62*noise(vec2(i*.21, 4.))*(.55 + .45*hash21(vec2(i, 9.)));
  loud = min(loud*(.86 + .3*B), 1.); float w = fwidth(n) + .02, bar = smoothstep(.16, .16 + w, f)*smoothstep(.84 + w, .84, f), on = bar*smoothstep(loud + .05, loud, q);
  vec3 c = mix(hi, lo, smoothstep(.1, .85, q)); albedo = mix(albedo, c*.55, on*.9); emissive += c*on*(.26 + .5*B + .2*D);
  float edge = smoothstep(.34 + z, .34, abs(abs(r - 52.) - 8.)); albedo = mix(albedo, hi, edge); emissive += hi*edge*(.7 + .7*B); }`;
/** A floor of lamps: arrows run ahead of whoever runs on it. */
const RUNWAY = `{ ${LIVE} vec2 t = uv/1.5, id = floor(t), f = abs(fract(t) - .5); float w = fwidth(t.x) + fwidth(t.y); float cell = smoothstep(.47, .47 - w - .02, max(f.x, f.y));
  float x = (id.x + .5)*1.5, u = (id.y*1.5 + abs(x)*.9)/21. - time*1.5, go = fract(u), h = hash21(id + floor(time*2.)*7.); float arrow = smoothstep(.5, .95, go);
  vec3 lit = mix(vec3(1.,.24,.66), vec3(.10,.86,.95), step(.5, fract(floor(u)*.5))); vec3 c = mix(vec3(.17,.13,.42), lit, arrow); c = mix(c, vec3(1.,.8,.25), step(.975, h)*.8);
  albedo = mix(vec3(.05,.03,.14), c*.7, cell); emissive += c*cell*(.05 + arrow*(.44 + .34*B) + .10*B); }`;
/** The columns of an equaliser: stacked lamps, the upper ones jump. */
const LED = `{ ${LIVE} float s = uv.y/2.6, f = abs(fract(s) - .5), w = fwidth(s); float cell = smoothstep(.36 + w, .36, f)*smoothstep(.47, .44, abs(fract(uv.x/7.) - .5)); albedo = mix(albedo*.10, albedo, cell); emissive = albedo*cell*(.32 + .34*B) ; }`;
/** The top of an arm: brushed metal, a dashed line of light that runs towards the other end. */
const ARM = `{ ${LIVE} albedo *= .9 + .12*noise(uv*vec2(5., .12)); float d = fract(uv.y/6. - time*1.6), on = smoothstep(.62, .58, d)*smoothstep(.0, .04, d)*smoothstep(.62, .54, abs(uv.x)); vec3 c = mix(vec3(1.,.55,.14), vec3(1.,.22,.62), B); albedo = mix(albedo, c, on); emissive += c*on*(.5 + .6*B); }`;
const DESK = `{ ${LIVE} ${DECK} float ring = exp(-max(dr - 71., 0.)*.16)*step(71., dr); vec2 g = abs(fract(wpos.xz/9.) - .5); float hole = smoothstep(.09, .06, length(g)); albedo *= .92 + .14*noise(wpos.xz*vec2(.7,.05)); if (n.y > .5) { albedo *= 1. - .3*hole; emissive += vec3(1.,.42,.10)*ring*(.22 + .4*B); } }`;
/** Dots round the platter, as on every turntable that was ever photographed. */
const PLATTER = `{ ${LIVE} vec2 g = vec2(uv.x/2.4, (uv.y - .55)*1.1); float d = length(vec2(fract(g.x) - .5, g.y)); float on = smoothstep(.34, .28, d); albedo = mix(albedo, vec3(1.,.95,.8), on); emissive += albedo*(.12 + .4*on*(.4 + B)); }`;
/** The wall of lamps behind the DJ: rays go round his head, and a ring goes out from it on every beat. On the last lap everything goes at once. */
const SCREEN = `{ ${LIVE} vec2 q = floor(uv/7.)*7. + 3.5, c = q - vec2(0., 18.); float r = length(c), a = atan(c.y, c.x); vec2 g = abs(fract(uv/7.) - .5); float z = fwidth(uv.x)/7. + .02, cell = mix(.72, 1., smoothstep(.46 + z, .46 - z, max(g.x, g.y)));
  float ray = step(.5, fract(a/6.2831853*mix(11., 17., step(.5, D)) + time*mix(.05, .22, D))); vec3 lo = mix(vec3(.20,.05,.46), vec3(.52,.03,.44), D), hi = mix(vec3(.44,.12,.78), vec3(1.,.36,.12), D);
  vec3 p = mix(lo, hi, ray); float ring = smoothstep(16., 0., abs(r - 40. - (1. - B)*230.)); p = mix(p, vec3(1.,.55,.86), ring*.55*B); p *= 1.15 - .0026*r; float tw = step(.985, hash21(q + floor(time*4.)));
  p += vec3(.4,.9,1.)*tw*.5; albedo = p*cell; emissive = p*cell*(.46 - .12*D + .2*B); }`;
const BALL = `{ vec2 g = uv/2.2, id = floor(g); vec2 f = abs(fract(g) - .5); float t = hash21(id), s = pow(.5 + .5*sin(time*2.4 + t*40.), 9.); vec3 c = mix(vec3(.55,.6,.9), vec3(1.,.8,.95), t); float cell = smoothstep(.48, .42, max(f.x, f.y)); albedo = c*(.35 + .5*t)*cell; emissive = c*s*cell*1.3; }`;
/** A loudspeaker, seen from where one should not stand. */
const WOOFER = `{ ${LIVE} float r = length(uv); float x = r*(1. - .10*B); vec3 c = mix(vec3(.10,.08,.2), vec3(.24,.2,.42), step(.5, fract(x*5.))); c = mix(c, vec3(.95,.45,.12), smoothstep(.02, .0, abs(r - .92)) + smoothstep(.07, .05, abs(r - .84))); c = mix(c, vec3(.9,.25,.6), smoothstep(.30, .28, x)); albedo = c; emissive += c*(.1 + .55*B)*step(r, .95); }`;
const CROWD = `{ ${LIVE} float up = smoothstep(-26., 4., wpos.y); albedo *= .35 + .65*up; emissive += albedo*.12*(1. + 2.*B)*up; }`;
/** What the walls of the house are hung with: a curtain, lit from below, and over it (and over the floor) the specks of the mirror ball, which turn as the ball does (`rig` in needle_club.ts). */
const HOUSE = `{ ${LIVE} float s = abs(n.x) > .5 ? wpos.z : wpos.x, up = clamp((wpos.y + 30.)/200., 0., 1.);
  if (n.y < .5) { float fold = .5 + .5*sin(s*.42 + 1.8*sin(s*.071)); albedo *= .62 + .55*fold; emissive += mix(vec3(.62,.10,.52), vec3(.20,.10,.62), min(up*2.2, 1.))*(.30 + .5*fold)*(.10 + .55*exp(-up*4.))*(.75 + .35*B); }
  vec3 d = normalize(wpos - vec3(0.,128.,60.)); float el = asin(d.y)/.07, row = floor(el), many = max(4., floor(86.*cos((row + .5)*.07))), an = (atan(d.z, d.x) - time*.244)/6.2831853*many + hash21(vec2(row, 3.)), col = mod(floor(an), many);
  float h = hash21(vec2(col, row)), spot = smoothstep(.12, .0, length(vec2(fract(an), fract(el)) - .5 - .3*(vec2(fract(h*17.), fract(h*31.)) - .5)) - .20*fract(h*5.3))*step(.5, h); emissive += spot*mix(vec3(.55,.62,1.), vec3(1.,.5,.85), fract(h*7.7))*(.24 + .34*B + .14*D); }`;
const BEAM = `{ ${LIVE} float k = clamp(uv.y/150., 0., 1.); alpha *= (1. - k)*(.6 + .4*noise(vec2(uv.x*.3, uv.y*.04 - time*.3)))*(.55 + .7*B + .3*D); }`;

const LAST: DeepPartial<StyleSpec> = { fog: { color: '#4a1266' }, ambient: { sky: '#b56cff', ground: '#ff4fa4', intensity: 0.8 }, sky: { top: '#1c0538', mid: '#5c1280', bottom: '#1a0638' }, grade: { saturation: 1.24, chroma: 0.4 } };
export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#0c0526', mid: '#321470', bottom: '#0f0730', glsl: 'float el = asin(clamp(dir.y, -1., 1.)), an = atan(dir.z, dir.x); vec2 g = vec2(an*11. + time*.16, el*15.), id = floor(g); float h = hash21(id); vec2 o = abs(fract(g) - .5 - (vec2(h, fract(h*7.3)) - .5)*.6)*vec2(1.3*cos(el), 1.); float spot = smoothstep(.09, .06, max(o.x, o.y))*step(.45, h)*smoothstep(.02, .2, dir.y); return base + spot*mix(vec3(.45,.35,1.), vec3(1.,.45,.8), fract(h*3.1))*(.14 + .5*(uWear.x + uWear.z));' },
  fog: { color: '#2c1466', near: 220, far: 900, max: 0.7 },
  sun: { dir: [-0.35, 0.8, 0.5], color: '#ffe3f4', intensity: 0.95, shadow: '#241062', shadowStrength: 0.55 }, ambient: { sky: '#9a8cff', ground: '#d65ac0', intensity: 0.8 },
  shade: { steps: 3, softness: 0.1, wobble: 0.2, hatch: 'halftone', hatchScale: 5, hatchStrength: 0.14, rim: 0.22, rimColor: '#a6b8ff', ao: 0.6 },
  ink: { color: '#12062e', width: 1.6, strength: 0.95, fadeNear: 120, fadeFar: 520 },
  bloom: { strength: 0.6, threshold: 0.86, radius: 0.7 }, grade: { exposure: 1.14, contrast: 1.06, saturation: 1.14, vignette: 0.26, grain: 0.03, chroma: 0.25 },
  looks: { beat: { bloom: { strength: 0.8 } }, drop: LAST, dropbeat: { ...LAST, bloom: { strength: 0.8 }, grade: { ...LAST.grade, exposure: 1.17 } } },
  wear: (c) => (c.finalT < 0 ? ['', 'beat', hit(beats(c.t, { leaderLap: c.lead, finalT: c.finalT }))] : ['drop', 'dropbeat', hit(beats(c.t, { leaderLap: c.lead, finalT: c.finalT }))]),
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#b9a5ff' }, { kind: 'confetti', amount: 0.7, look: 'drop' }, { kind: 'confetti', amount: 0.7, look: 'dropbeat' }],
};

/** `back`: the bridge over the crowd and both arms are built the way the front runs over them, so their lights have to turn round. */
export function paints(k: TrackKit, back = false): void {
  const W = '#ffffff';
  k.mat('desk', { color: '#6f63b4', scale: 1, glsl: DESK }); k.mat('panel', { color: '#9288cf' }); k.mat('vinyl', { color: '#2a2150', scale: 1, glsl: VINYL }); k.mat('platter', { color: '#ff8a2b', scale: 1, glsl: PLATTER }); k.mat('metal', { color: '#c3c8ee', spec: 0.9 }); k.mat('arm', { color: '#b4badf', scale: 1, spec: 0.6, glsl: back ? ARM.replace('- time', '+ time') : ARM }); if (back) k.mat('runway back', { color: W, scale: 1, glsl: RUNWAY.replace('uv/1.5', 'vec2(uv.x, -uv.y)/1.5') });
  k.mat('paint', { color: W }); k.mat('gloss', { color: W, spec: 0.55 }); k.mat('lamp', { color: W, shade: 'glow', emissive: 0.8 }); k.mat('led', { color: W, scale: 1, surf: 'scratch', glsl: LED }); k.mat('glass', { color: '#9fd8ff', shade: 'glass', alpha: 0.14, surf: 'slick' });
  k.mat('sisal', { tex: 'sisal', color: '#f0b95a', color2: '#b07a34', surf: 'scratch' }); k.mat('carpet', { tex: 'carpet', color: '#8a7cf0', surf: 'scratch' }); k.mat('runway', { color: W, scale: 1, glsl: RUNWAY }); k.mat('fur', { color: W }); k.mat('cushion', { tex: 'leather', color: W, scale: 9 });
  k.mat('circuit', { tex: 'circuit', color: '#0f4a44', color2: '#4dffd2', color3: '#ffd23f' }); k.mat('screen', { color: W, shade: 'glow', emissive: 1, scale: 1, ink: 0, glsl: SCREEN }); k.mat('ball', { color: W, scale: 1, spec: 0.8, glsl: BALL }); k.mat('woofer', { color: W, scale: 1, glsl: WOOFER });
  k.mat('crowd', { color: W, glsl: CROWD }); k.mat('beam', { color: W, shade: 'holo', alpha: 0.3, double: true, ink: 0, scale: 1, glsl: BEAM }); k.mat('house', { color: W, scale: 1, ink: 0, glsl: HOUSE }); k.mat('wood', { tex: 'planks', color: '#c98a4a' });
}
