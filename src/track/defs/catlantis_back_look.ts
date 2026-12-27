// CATLANTIS RISING, the paints: the end of a long day on the beach, night at the bottom of the sea, and the sunset in which the city comes up.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { RISE } from './catlantis_back_plan.ts';
import * as FRONT from './catlantis_look.ts';
import * as P from './catlantis_plan.ts';
const { E, EDGE, KELP, STREET, BOW } = P;

/** The ways in the sand, against the front's: they begin where one lands and lead to the foot of the mat. */
const every2 = (l: readonly P.Spot[]): P.Spot[] => l.filter((_q, i) => i % 2 === 0 || i === l.length - 1);
const WAYS: P.Trail[] = [{ to: [P.from(BOW, 32), ...every2(KELP.slice(0, 18))], half: 7 }, { to: [P.from(E, 160, -7), P.from(E, 176, -3), P.from(E, P.WALL - 1)], half: 6.2 }, { to: [P.from(E, 38), P.from(E, 62), P.from(E, 98, -5), P.from(E, 116, -9)], half: 7 }, { to: [P.from(EDGE, 24), P.from(EDGE, 1)], half: 4 }, { to: [STREET[STREET.length - 5], STREET[STREET.length - 1], KELP[15]], half: 4.4 }];
/** Something very small lives in the sand and lights up at night: specks of it that breathe, blue where nobody walks. Up in the air it goes out. */
const GLOW = `{ float dp1 = smoothstep(-2., -12., wpos.y); vec2 q = wpos.xz*.42, c = floor(q), f = fract(q) - .5; float r = hash21(c), l = .5 + .5*sin(time*(.7 + r) + r*40.); float d = length(f - (vec2(fract(r*17.), fract(r*41.)) - .5)*.6); float s = (1. - smoothstep(.03, .10 + .05*r, d))*step(.46, r)*l; vec3 g = mix(vec3(.25,.95,1.), vec3(.80,.55,1.), step(.8, r)); emissive += g*s*1.1*dp1; albedo = mix(albedo, albedo*vec3(.86,.94,1.16), dp1*.6); }`;
/** The bed of the sea knows its ways at any height: the front's sand decides by the depth what is a beach. */
const BED = `{ float dp0 = smoothstep(-2., -12., wpos.y); albedo = mix(albedo*vec3(.93,.84,.74), vec3(1.22,1.02,.78)*dot(albedo, vec3(.3,.6,.1))*1.22, dp0*.9); }` + `{ float up0 = smoothstep(-2., 4., wpos.y); albedo = mix(albedo, albedo*vec3(.90,.80,.70), up0); }` + FRONT.trails(WAYS, 'vec3(1.06,.92,.66)', ['vec3(1.,.97,.92)', 'vec3(1.,.58,.62)']) + FRONT.caustics(0.5, 0.12) + GLOW;
/** Water that has been down there with the city and wants back. There is nothing to see of it as long as everything is under water. */
const POUR = `{ float out0 = smoothstep(-1., 5., wpos.y); vec2 q = vec2((wpos.x + wpos.z)*.55, uv.y*.12 + time*1.25); float a = noise(q*vec2(2.2,1.)), b = noise(q*vec2(4.7,1.7) + 7.); float c = smoothstep(.38, .72, a*.65 + b*.5); albedo = mix(vec3(.45,.80,.95), vec3(1.), c); emissive = albedo*.22; alpha = out0*(.10 + .75*c)*smoothstep(0., .12, uv.x)*smoothstep(0., .12, 1. - uv.x); }`;

export function paints(k: TrackKit): void {
  FRONT.mats(k);
  k.mat('climb', { tex: 'sisal', color: FRONT.C.rope, color2: '#a87a48', scale: 6, surf: 'sticky' });
  k.mat('bed', { tex: 'sand', color: FRONT.C.sand, color2: '#e2bd7c', scale: 11, foot: 'sand', glsl: BED });
  k.mat('pour', { color: '#ffffff', shade: 'glass', alpha: 0.7, double: true, ink: 0, glsl: POUR });
}

/** Where the lap goes under, and where it comes up again: through the film, and out of the water on the mat. Units along the main road. */
export const UNDER = { from: 217, till: 934 };

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#4f6fc4', mid: '#ffc58a', bottom: '#ff9f7a', clouds: { color: '#ffe3c0', shadow: '#d98aa0', amount: 0.46, speed: 0.4, style: 'puffy' }, disc: { dir: [-0.86, 0.17, 0.3], size: 0.085, color: '#fff0b4', glow: 0.9, kind: 'sun' } },
  fog: { color: '#ffcfa4', near: 280, far: 1400, max: 0.75 },
  sun: { dir: [-0.72, 0.46, 0.36], color: '#ffd298', intensity: 1, shadow: '#6a50b4', shadowStrength: 0.56 },
  ambient: { sky: '#e6d4f4', ground: '#f0b088', intensity: 0.55 },
  shade: { hatch: 'halftone', hatchStrength: 0.1, rim: 0.36, ao: 0.45 },
  ink: { color: '#33265a', width: 1.6, fadeNear: 110, fadeFar: 480 },
  bloom: { strength: 0.4, threshold: 0.98 }, grade: { saturation: 1.14, contrast: 1.05, temperature: 0.12, vignette: 0.2 },
  wind: { dir: [-0.6, 0, -1], strength: 0.7 }, ambientFx: [{ kind: 'bubbles', amount: 0.8 }], fade: 0.8,
  wear: (c) => (c.finalT > RISE.from + 2 ? 'gold' : c.s > UNDER.from && c.s < UNDER.till ? 'night' : ''),
  looks: {
    night: {
      sky: { top: '#3a8fd0', mid: '#245a9c', bottom: '#161f5a', clouds: { amount: -0.1 }, disc: { size: 0.0005, glow: 0 } }, fog: { color: '#23528f', near: 30, far: 300, max: 0.94 },
      sun: { dir: [-0.22, 0.94, 0.2], color: '#cfe4ff', intensity: 0.66, shadow: '#2a2f8a', shadowStrength: 0.5 }, ambient: { sky: '#9ab8f4', ground: '#8478cc', intensity: 0.6 },
      ink: { color: '#141a4a', fadeNear: 80, fadeFar: 260 }, bloom: { strength: 0.66, threshold: 0.88 }, grade: { saturation: 1.2, contrast: 1.07, temperature: -0.04, vignette: 0.28 }, wind: { dir: [-0.3, 0, -0.2], strength: 0.35 },
    },
    gold: {
      sky: { top: '#4a3f9c', mid: '#ff9f62', bottom: '#ffd27a', clouds: { color: '#ffd0a0', shadow: '#b04f86', amount: 0.46 }, disc: { dir: [-0.88, 0.1, 0.26], size: 0.13, color: '#fff2a8', glow: 1 } }, fog: { color: '#e89a90', near: 240, far: 1200 },
      sun: { dir: [-0.76, 0.4, 0.3], color: '#ffc890', intensity: 0.94, shadow: '#5a3f9c', shadowStrength: 0.62 }, ambient: { sky: '#c4b0ec', ground: '#d88a78', intensity: 0.46 }, ink: { color: '#3a1f52' }, bloom: { strength: 0.42 }, grade: { saturation: 1.16, contrast: 1.12, temperature: 0.06 },
    },
  },
};
