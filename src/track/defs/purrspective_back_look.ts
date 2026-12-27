// The look of VANISHING POINT: the same place as a blueprint at night. Everything is drawn in white on blue, only the road is painted; the horizon hangs overhead, and on the last lap it is turned by a quarter.
import type { DeepPartial, StyleSpec, TrackData } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { gl } from './purrspective_look.ts';
import { quarter } from './purrspective_back_plan.ts';

/** The colours of the drawing paper from the zenith to the nadir. */
const TOP = '#101b57', MID = '#3a5cc4', LOW = '#1b2f86', CHALK = '#dce8ff';

/** Everything in the sky is thought of as standing upright and then turned about the axis that points at the vanishing point, straight ahead of the start: by half a turn, and on the last lap by a quarter more. */
const SKY = `float a = 3.14159265 + 1.57079633*uWear.x, c = cos(a), s = sin(a); vec3 d = vec3(c*dir.x + s*dir.y, c*dir.y - s*dir.x, dir.z); float y = d.y;
vec3 col = y > 0. ? mix(${gl(MID)}, ${gl(TOP)}, smoothstep(0., .62, y)) : mix(${gl(MID)}, ${gl(LOW)}, smoothstep(0., -.4, y)); float ink = 0.;
{ vec2 g = vec2(atan(d.x, -d.z)*22., d.y*24.), id = floor(g); float h = hash21(id); vec2 o = abs(g - id - .5 - (vec2(h, fract(h*37.)) - .5)*.6); float r = .10 + .16*fract(h*91.), star = 1. - smoothstep(.6, 1., (sqrt(o.x) + sqrt(o.y))/sqrt(r)); ink += step(.80, h)*star*(.65 + .35*sin(time*(1. + 2.*fract(h*13.)) + h*50.))*step(.12, y); }
if(d.z < -.05){ vec2 p = d.xy/-d.z; float R = length(p), w = max(fwidth(p.x), fwidth(p.y))*1.2, t = atan(p.y, p.x)/3.14159265*16., near = abs(fract(t + .5) - .5)*3.14159265/16.*R, dash = step(.34, fract(R*3.1 + floor(t + .5)*.37));
  ink += .42*(1. - smoothstep(w*.5, w*1.6, near))*smoothstep(.10, .24, R)*(1. - smoothstep(1.5, 4., R))*dash; ink += .5*(1. - smoothstep(w*.5, w*1.6, abs(p.y)))*(1. - smoothstep(2., 6., R));
  ink += .55*(1. - smoothstep(w*.5, w*1.6, abs(R - .085))) + .35*(1. - smoothstep(w*.5, w*1.6, abs(R - .34)))*step(.5, fract(atan(p.y, p.x)*9.)); ink += .8*(1. - smoothstep(w*.6, w*1.8, min(abs(p.x), abs(p.y))))*step(R, .13); }
return mix(col, ${gl(CHALK)}, clamp(ink, 0., 1.)*.85);`;

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: TOP, mid: MID, bottom: LOW, glsl: SKY },
  fog: { color: MID, near: 150, far: 780, max: 0.86, height: -46, heightFade: 26 },
  sun: { dir: [-0.42, 0.78, -0.46], color: '#fff0dc', intensity: 0.72, shadow: '#1a2470', shadowStrength: 0.5 },
  ambient: { sky: '#dcdcff', ground: '#a6a6f0', intensity: 0.64 },
  shade: { steps: 3, softness: 0.1, wobble: 0, hatch: 'none', hatchStrength: 0, brush: 0, rim: 0.12, ao: 0.4 },
  ink: { color: CHALK, width: 1.25, strength: 0.85, wobble: 0, boil: 0 },
  bloom: { strength: 0.42 }, grade: { paper: 0.25, vignette: 0.16, grain: 0, contrast: 1.05, saturation: 1.12 },
  // turned by a quarter it is getting light on the side that is up now
  looks: { turned: { sun: { color: '#ffd9b8', intensity: 0.8 }, ambient: { ground: '#c79be6' }, fog: { color: '#5a55c0' } } },
  wear: (c) => ['', 'turned', quarter(c.finalT)],
};

/** Blue paper in seven shades, so that every neighbourhood keeps a tone of its own. */
const BLUE: Record<string, string> = { peach: '#6a78dc', mint: '#3f8fc0', lilac: '#5a62d2', sand: '#7f97e6', skyb: '#3f74d8', rose: '#7b66d0', milk: '#a9bdf6' };
const REST: Record<string, string> = { body: '#4a5cc0', dark: '#20307e', dusk: '#141d58', lit: '#ffd98a', evening: '#ffb84a', puff: '#a9bdf6', leafMint: '#7fd0c8', leafRose: '#f3a5cf', leafSky: '#8fb6ff', leafGold: '#ffd98a', trunk: '#8f9cea', still: '#2f86d6', pool: '#4aa4ee', fall: '#4aa4ee', river: '#4aa4ee', floor: '#ffffff', totem: '#dfe6ff', totemPeach: '#b3bcff', totemMint: '#a5d8f0', totemEars: '#dfe6ff', totemPeachEars: '#b3bcff', totemMintEars: '#a5d8f0', bounceRim: '#a9bdf6' };
const LIN = (h: string): number[] => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

/** The buildings are those of the front. Here they are given their other colours, after they are built and before they are toned. `floors` = the seven old colours, which the tiled floors wear as a tint. */
export function reprint(t: TrackData, floors: Record<string, string>): TrackData {
  for (const [n, c] of Object.entries(BLUE)) for (const m of [n, `${n}W`]) if (t.materials[m]) t.materials[m].color = c;
  for (const [n, c] of Object.entries(REST)) if (t.materials[n]) t.materials[n].color = c;
  const swap = Object.entries(floors).map(([n, c]) => [LIN(c), LIN(BLUE[n])]);
  for (const { mat, geo } of [...t.parts, ...t.movers.flatMap((m) => m.parts), ...t.instanced.flatMap((p) => p.parts)]) {
    if ((mat !== 'floor' && mat !== 'rise') || !geo.color) continue; const C = geo.color;
    for (let i = 0; i < C.length; i += 3) { const to = swap.find(([a]) => Math.abs(a[0] - C[i]) + Math.abs(a[1] - C[i + 1]) + Math.abs(a[2] - C[i + 2]) < 0.01)?.[1]; if (to) for (let j = 0; j < 3; j++) C[i + j] = to[j]; }
  }
  return t;
}

/** What only the Backside has. */
export function paints(k: TrackKit): void {
  k.mat('fall', { color: '#4aa4ee', surf: { type: 'sticky', push: [0, 3, 0], foot: 'water' }, glsl: flow }); k.mat('river', { color: '#4aa4ee', surf: { type: 'sticky', push: [4, 0, 0], foot: 'water' }, glsl: flow }); // a gentler current than on the way up, or nobody would take the way down
  k.mat('pool', { color: '#4aa4ee', surf: { type: 'sticky', foot: 'water' }, glsl: flow }); // the same stripes as in the fall, or there is a seam where it ends
  k.mat('cloud', { color: '#c3d2ff', surf: 'slick' }); k.mat('chalk', { color: '#ffffff', shade: 'unlit', ink: 0, surf: 'slick' });
  k.mat('pencil', { color: '#ffb84a', surf: 'slick' }); k.mat('graphite', { color: '#20264e', surf: 'slick' }); k.mat('gum', { color: '#ff9db0', surf: 'slick' });
  // the flight of stairs is always there, but it is only seen by somebody who is close enough to believe in it: it fills in from the foot up as the camera reaches the mark
  const believe = 'float seen = (3.5 - cameraPosition.z)*2.6, at = -19. - wpos.z; if(at > seen) discard; albedo = mix(vec3(1.), albedo, smoothstep(0., 5., seen - at));';
  k.mat('step', { color: '#fdf0e1', surf: 'road', glsl: `${believe} float s = fract(uv.y/1.5), r = smoothstep(.6, .64, s)*(1. - smoothstep(.96, 1., s)); albedo = mix(albedo, albedo*vec3(.45, .62, .95), r*.75);` });
  k.mat('stepLip', { color: '#ff7f6b', surf: 'slick', glsl: believe }); k.mat('stepBody', { color: '#4a5cc0', surf: 'slick', glsl: believe });
  k.mat('sketch', { color: '#ffffff', shade: 'unlit', ink: 0, surf: 'slick', glsl: 'float gone = (3.5 - cameraPosition.z)*2.6 + 19.; if(-uv.y < gone || cameraPosition.z < -75.) discard;' });
  // the page: a sheet of the same paper with a grid, and a road on it that is only outlined until the drawing is turned
  k.mat('sheet', { color: '#2a47ae', shade: 'unlit', ink: 0.6, double: true, surf: 'slick', glsl: `vec2 g = abs(fract(wpos.zy/6. + .5) - .5)*6., f = abs(fract(wpos.zy/30. + .5) - .5)*30.; float e = fwidth(wpos.z) + fwidth(wpos.y); float l = .30*(1. - smoothstep(.05, .05 + e, min(g.x, g.y)))*(1. - smoothstep(.6, 2., e)) + .4*(1. - smoothstep(.09, .09 + e, min(f.x, f.y))); albedo = mix(albedo, ${gl(CHALK)}, l);` });
  const drawn = 'float run = uWear.x*260. - uv.y;';
  k.mat('pageWay', { color: '#fdf0e1', surf: { type: 'sticky', foot: 'paper' }, glsl: `${drawn} if(run < 0. || uWear.x < .02) discard; float stripe = abs(fract(uv.y/12.) - .5)*12.; albedo = mix(albedo, albedo*vec3(.5, .66, .95), .55*(1. - smoothstep(1.2, 1.26, abs(abs(uv.x)*.8 + stripe*.9 - 3.2)))); albedo = mix(vec3(1.), albedo, smoothstep(0., 6., run));` });
  k.mat('pageLip', { color: '#ff7f6b', surf: 'slick', glsl: `${drawn} if(run < 0. || uWear.x < .02) discard;` });
}
const flow = 'float a = noise(vec2(uv.x*1.1, uv.y*.09 - time*2.7)), b = noise(vec2(uv.x*2.6 + 7., uv.y*.16 - time*4.05)); albedo = mix(albedo, vec3(1.), .6*smoothstep(.56, .6, a) + .5*smoothstep(.66, .7, b));';
