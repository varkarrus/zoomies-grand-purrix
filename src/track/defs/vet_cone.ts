// Silent Pill, part 10: Cone Head. Eight feet of dressing gown, a cone, and a thermometer he drags behind him. He has an itch behind his left ear, he cannot reach it, and that is all.
import type { CatLook, MotionContext, StarPose } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { gloss, INK, matte, RED, vec } from './vet_look.ts';
import { thermometer } from './vet_treat.ts';

export const LOOK: CatLook = { size: 1.1, chonk: 1.2, legs: 1.05, head: 1.12, ears: 0.92, earFold: 0.12, snout: 1, tail: 0.9, tailFluff: 1.1, fluff: 0.35, coat: { pattern: 'tabby', base: '#c9c2b4', second: '#8b8272', belly: '#f0ebe0' }, eyes: { left: '#ffcf4a', sleepy: 0.1 }, nose: '#d9788a', quirks: ['upright', 'tornear'] };
export function conePaints(k: TrackKit): void {
  if (k.hasMat('gown')) return;
  // on the good side one can see his face through it; on the other side it is a bucket of rust
  k.mat('conefoil', { color: '#dff2ff', shade: 'glass', alpha: 0.34, spec: 1, double: true, ink: 0.8, glsl: `float r = smoothstep(.35, .8, noise(uv*3.1)); albedo = mix(albedo, mix(${vec('#c8582c')}, ${vec('#4a1e16')}, r), uWear.x); alpha = mix(alpha, .5, uWear.x); emissive += albedo*mix(.12, .16, uWear.x);` });
  k.mat('gown', { color: '#cfe6e4', scale: 1, ink: 1, double: true, foot: 'cloth', glsl: `vec2 q = vec2(uv.x*9., uv.y*2.2); q.x += .5*mod(floor(q.y), 2.); vec2 c = fract(q) - .5; float d = length(c*vec2(1., 1.2) + vec2(0., .10)) - .13; for (int i = 0; i < 3; i++) d = min(d, length(c - vec2((float(i) - 1.)*.17, .13 + .05*(1. - abs(float(i) - 1.)))) - .065); albedo = mix(albedo, ${vec('#5f9fae')}, .7*smoothstep(.02, -.02, d)); albedo *= .86 + .18*sin(uv.x*44.); albedo = mix(albedo, albedo*${vec('#c87a56')}, uWear.x*.8); emissive += albedo*.10;` });
}
/** Him, looking at +z, `S` = how large (1 = a cat on its hind legs). `act` says what he does with it. `bare` = without the thermometer at his side: he has it somewhere else. Call it inside a mover. */
export function coneHead(k: TrackKit, name: string, S: number, act: StarPose | ((t: number, c: MotionContext) => StarPose), when?: (t: number, c: MotionContext) => boolean, bare = false): void {
  conePaints(k); k.star(name, LOOK, { scale: S, act, watch: false, mood: 'sad', when });
  k.group({ scale: S }, () => k.deco(() => {
    k.lathe([[0.2, 1.98], [0.36, 1.86], [0.44, 1.5], [0.52, 0.9], [0.7, 0.24], [0.68, 0.2]], { mat: 'gown', sides: 20, solid: false }); k.torus(0.24, 0.05, { ...matte('#8fb8c0', [0, 1.96, 0.02]), seg: 14, sides: 6 });
    k.group({ at: [0, 1.98, 0.0], rot: [22, 0, 0] }, () => { k.lathe([[0.3, 0], [1.08, 1.2]], { mat: 'conefoil', sides: 26, solid: false }); k.torus(1.09, 0.04, { ...gloss('#8fd0ff', [0, 1.2, 0]), seg: 28, sides: 6 }); k.torus(0.31, 0.06, { ...gloss('#ff8fb0', [0, 0, 0]), seg: 16, sides: 6 }); });
    if (!bare) k.group({ at: [-0.66, 1.05, 0.05], rot: [58, 14, 0] }, () => k.group({ at: [0, -1.05, 0], scale: 0.125 }, () => thermometer(k, 24)));
  }));
  k.group({ scale: S }, () => k.sign({ at: [0, 1.36, -0.5], rot: [-9, 180, 0], size: [0.76, 0.44], text: 'IF FOUND: PLEASE\nSCRATCH LEFT EAR', fg: INK, bg: '#fff6d8', border: RED, font: 'hand' }));
}
