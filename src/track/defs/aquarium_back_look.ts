// FEEDING TIME, the paint: the same house with its shutters open. Noon stands in the glass roof, the sea is blue instead of black, and the only dark place left is the jellyfish hall, which has to be.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';

/** Where the sun stands: behind whoever crosses the terrace, high enough to fall through the roof of the hall. */
const SUN: V3 = [0.42, 0.82, -0.4];

export function day(k: TrackKit): void {
  /** More paint on top of what the front's shader leaves. */
  const more = (name: string, glsl: string, change: Parameters<TrackKit['matLike']>[2] = {}): void => { k.matLike(name, name, { ...change, glsl: (k['mats'][name].glsl ?? '') + glsl }); };
  const lift = (g: number, tint: string, mix: number): string => ` albedo = mix(pow(max(albedo, vec3(0.)), vec3(${g.toFixed(2)})), vec3(${tint}), ${mix.toFixed(2)});`;
  more('wall', lift(0.74, '.80,.92,.90', 0.10)); more('floor', lift(0.8, '.70,.90,.92', 0.1)); more('polar', lift(0.95, '.80,.92,1.', 0.06));
  more('deep', ' albedo = pow(max(albedo, vec3(0.)), vec3(.60))*vec3(.92,1.12,1.10);'); more('seabed', '', { color: '#cfe0b8', color2: '#8fc0b4' }); more('front', lift(0.8, '1.,1.,1.', 0.1));
  k.matLike('belt', 'belt', { glsl: k['mats'].belt.glsl!.replace('vec2(wpos.x + 23., -wpos.z)', 'vec2(-wpos.x - 23., wpos.z)') }); // the long herring belt pushes the other way here, and its fish go with it
  // the front's night on the water is a dark wash and a path of moonlight: by day a pale net and white crests
  const crest = '{ vec2 wq2 = wpos.xz; float a = noise(wq2*.13 + vec2(time*.14, time*.09)), b = noise(wq2*.31 - vec2(time*.19, -time*.11)); float net = smoothstep(.06, .012, abs(a - b)); albedo = mix(albedo, albedo*1.25, smoothstep(.3, .7, a)); albedo = mix(albedo, vec3(.80,.97,1.), net*.55); emissive += albedo*.10; }';
  k.matLike('water', 'water', { color: '#2aa7d6', glsl: crest }); k.matLike('beam', 'beam', { color: '#fff3c4', alpha: 0.16, emissive: 0.35 });
  k.mat('town', { tex: 'plaster', color: '#f0d9b8', color2: '#d8b993', scale: 9, glsl: '{ vec3 aq = abs(n); vec2 tq = vec2(aq.x > aq.z ? wpos.z : wpos.x, wpos.y)/vec2(3.6, 4.4), tf = fract(tq); float on = step(.28, tf.x)*step(tf.x, .72)*step(.25, tf.y)*step(tf.y, .78)*step(aq.y, .5); albedo = mix(albedo, vec3(.33,.52,.62), on); }' });
  k.mat('aurora', { color: '#cfeefc', shade: 'glow', emissive: 0.32, ink: 0, glsl: '{ vec2 cq = wpos.xz*.03; float c = noise(cq + time*.01)*.65 + noise(cq*2.7)*.35; albedo = mix(vec3(.42,.76,.96), vec3(1.), smoothstep(.5, .66, c)); }' }); // the penguins' ceiling: somebody has changed the slide
  k.mat('stickers', { color: '#ffe2a6', ink: 0.4 });
  k.mat('deck', { tex: 'tiles', color: '#dfd2b4', color2: '#7fb8c2', color3: '#e58f6f', scale: 7.5, spec: 0.4 }); k.mat('deckDark', { tex: 'tiles', color: '#6fb0c4', color2: '#4a8fa8', scale: 7.5, spec: 0.3 });
  // new today
  k.mat('net', { color: '#fff3d6', double: true, glsl: '{ vec2 q = fract(vec2(vObj.x + vObj.z, vObj.x - vObj.z)/1.1); float rope = max(smoothstep(.16, .10, abs(q.x - .5)), smoothstep(.16, .10, abs(q.y - .5))); albedo = mix(vec3(.16,.42,.55), vec3(1.,.93,.74), rope); }' });
  k.mat('flume', { color: '#36c5ee', spec: 0.6, glsl: '{ float along = uv.y*.35 - time*2.2, side = abs(uv.x - .5); float w = noise(vec2(uv.x*9., along)) + .5*noise(vec2(uv.x*23., along*2.3)); albedo = mix(albedo, vec3(.88,1.,1.), smoothstep(.86, 1.02, w)*.8); emissive += albedo*.16; }' });
  k.mat('flumeSide', { color: '#ffd23f', spec: 0.5 }); k.mat('post', { tex: 'sisal', color: '#e6bd7c', color2: '#a8783e', scale: 5, surf: 'scratch' }); k.mat('plush', { tex: 'carpet', color: '#f08a72', color2: '#c9604e', scale: 4 });
  k.mat('bowl', { color: '#dff8ff', shade: 'glass', alpha: 0.22, spec: 0.6 }); k.mat('sunbeam', { color: '#fff2c0', shade: 'glow', emissive: 0.25, alpha: 0.1, ink: 0, double: true });
}

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#2f8fd8', mid: '#bfe8fb', bottom: '#e6f6fb', disc: { dir: SUN, size: 0.09, color: '#fff6d2', glow: 0.5, kind: 'sun' }, clouds: { color: '#ffffff', shadow: '#a9cde6', amount: 0.42, speed: 0.8, style: 'puffy' } },
  fog: { color: '#bfe2f0', near: 110, far: 560, max: 0.66 },
  sun: { dir: SUN, color: '#fff0cf', intensity: 1.0, shadow: '#3f6fa8', shadowStrength: 0.5 },
  ambient: { sky: '#d3efff', ground: '#b9cfc4', intensity: 0.7 },
  shade: { steps: 3, softness: 0.06, hatch: 'halftone', hatchStrength: 0.1, rim: 0.35, rimColor: '#ffffff', ao: 0.5, brush: 0.75 },
  ink: { color: '#1b2f52', width: 1.7, strength: 0.88, fadeNear: 90, fadeFar: 360 },
  bloom: { strength: 0.4, threshold: 0.95, radius: 0.7 },
  grade: { exposure: 0.96, contrast: 1.04, saturation: 1.12, temperature: 0.08, vignette: 0.2, paper: 0.28 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#fff3cf' }],
};
