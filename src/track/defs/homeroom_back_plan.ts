// LAST BELL, part 1: the plan. Where everything stands that the morning did not have, the evening it stands in, and what the paints of it are.
import type { BoardWords, DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { arc, EVENING, SCHOOL, Y, type XZ } from './homeroom_plan.ts';
import type { Excuses } from './homeroom_hill.ts';

/** The finish line, on the start street, for those who run towards the sea. */
export const LINE_Z = 90;
/** The lane of the climb: from the street one landed in this morning straight up to the roof. */
export const LANE = 44;
/** The footbridge over Toast Corner: foot and head of its stairs, end of the deck, height. */
export const BRIDGE = { z0: 72, z1: 35, z2: -5.4, y: 14, w: 14 } as const;
/** The bath house between Bakery Bend and the hill, with the bath on its roof; the hatch over the boiler. */
export const BATH = { x0: 16.5, x1: 55.4, z0: -43.6, z1: -5.4, y: 14, hatch: [-34, -24] } as const;
/** What the gym club has left at the foot of the wall, from z to z, and the banner that hangs down from the roof. */
export const MAT = [-86.9, -80.8] as const, BANNER = { w: 14, z: SCHOOL.z1 + 0.6 } as const;
/** In at the hole in the roof and once round the science room: the evacuation slide. */
export const RING = { at: [-54.5, -116] as XZ, r: 15, y0: 59.8, y1: 42.6 } as const;
export const SLIDE: V3[] = [[-25, 65.07, -102.4], [-33, 65.05, -101.2], [-40, 64.2, -101], [-47, 62.4, -101], ...arc(RING.at, RING.r, 0, -180, RING.y0, RING.y1, 6), [-47, 40.8, -131], [-40, 39.5, -130.8], [-32, 39.1, -130]];
/** The power line from the street up to the roof. */
export const POWER: V3[] = [[49.6, 0.9, 95], [50.6, 2.6, 87], [51.8, 6.4, 76], [52.6, 13, 60], [53.2, 20.4, 42], [55.4, 29, 20], [58, 38.6, -4], [58.8, 49, -32], [57, 58.6, -60], [52, 65.8, -82], [47, 66.4, -93]];
/** The barge with the big one on it: where it waits, where it moors on the last lap, and the way everybody goes who sits down on the rocket. */
export const BARGE: { away: V3; here: V3 } = { away: [-20, Y.river, -262], here: [-74, Y.river, -201.6] };
export const FLIGHT: V3[] = [[-52, 16, -203], [-30, 32, -205], [0, 45, -203], [32, 49, -194], [60, 46, -180], [77, 37, -160], [81, 26, -134], [80, 14, -104], [80, 2.4, -74]];

/** The dog has done rather well. */
export const HOMEWORK: Excuses = [[318, 'THE DOG DID\nMY HOMEWORK'], [287, 'HE GOT\nAN A'], [258, 'HE IS IN MY\nCLASS NOW'], [231, 'HE IS CLASS\nPRESIDENT'], [207, 'HE SAYS\nHELLO']];

const NEWS: BoardWords[] = [{ big: 'YOU FORGOT', small: 'your homework. second floor.' }, { big: 'YOU FORGOT', small: 'your umbrella. it is not raining.' }, { big: 'YOU FORGOT', small: 'why you came back' }, { big: 'LAST BELL', small: 'fireworks at the river. run.' }];
/** Everybody who is out of school by half past five has forgotten something in it. */
export const HOUR = { hour: 17, minute: (x: { leaderLap: number; finalT: number }): number => (x.finalT >= 0 ? 29 + Math.min(1, x.finalT / 6) : x.leaderLap >= 2 ? 27 : 24), news: (x: { leaderLap: number; finalT: number }): BoardWords => (x.finalT >= 0 ? (x.finalT < 9 ? NEWS[2] : NEWS[3]) : x.leaderLap >= 2 ? NEWS[1] : NEWS[0]) };
export const IDLE: BoardWords[] = [{ big: 'CATSUNE MYEW', small: 'one more song before dinner' }, { big: '\u4e94\u6642\u534a', small: 'half past five', plain: 'GO-JI HAN' }, { big: 'GO HOME', small: 'she lives here. you do not.' }];

/** The evening of the front, and on the last lap the sun goes and leaves the sky to the fireworks. */
export const DUSK: DeepPartial<StyleSpec> = {
  ...EVENING,
  looks: { late: {
    sky: { top: '#1f1f78', mid: '#b65aa8', bottom: '#ff8a6a', clouds: { color: '#e88ab0', shadow: '#5a3a9a' }, stars: { amount: 0.8 } },
    fog: { color: '#a868b4' }, sun: { color: '#ff9a62', intensity: 0.82 }, ambient: { sky: '#a99af0', intensity: 0.46 }, grade: { temperature: 0.02 },
  } },
  wear: (c) => (c.finalT >= 0 ? 'late' : ''), fade: 5,
};

/** Rockets over the river: rings of fat sparks that jump from drawing to drawing, twelve a second, like everything else here. */
const ROCKETS = `vec3 c = vec3(0.); float cover = 0., T = floor(time*12.)/12.; for (int i = 0; i < 6; i++) {
    float f = float(i), t = T/(2.3 + .35*f) + f*.39, id = floor(t), u = fract(t), h = hash21(vec2(id + 5., f*7. + 2.)), big = 46. + 30.*hash21(vec2(f, id)); vec2 p = uv - vec2(300. + (mod(f, 2.) < .5 ? 1. : -1.)*(40. + 230.*h), 90. + 100.*hash21(vec2(id + 9., f*3. + 4.)));
    float R = big*(1. - exp(-u*7.)); p.y += 34.*u*u; float r = length(p), n = 12. + 2.*floor(fract(h*13.)*4.), w = 6.28318/n, d = abs(fract(atan(p.y, p.x)/w) - .5)*w*r, size = 7.*(1. - u*u); if (r > R + 9.) continue;
    float tail = step(d, mix(.5, 3.2, smoothstep(R*.35, R, r))*(1. - u))*step(R*.35, r)*step(r, R), spark = step(length(vec2(d, r - R)), size), inner = step(length(vec2(d, r - R*.55)), size*.7);
    float q = floor(fract(h*5.)*4.); vec3 k = q < 1. ? vec3(1., .58, .04) : q < 2. ? vec3(1., .14, .34) : q < 3. ? vec3(.04, .80, .74) : vec3(.55, .28, 1.), k2 = q < 1. ? vec3(1., .14, .34) : q < 2. ? vec3(1., .80, .20) : q < 3. ? vec3(1., .95, .60) : vec3(.20, .90, .90); float m = max(max(tail*.9, spark), inner)*step(u, .86);
    c = mix(c, mix(mix(k, k2, inner), vec3(1., .96, .80), spark*step(length(vec2(d, r - R)), size*.36)), step(cover + .001, m)); cover = max(cover, m); }
  albedo = c; alpha = cover;`;

export function duskPaints(k: TrackKit): void {
  k.mat('chute', { color: '#ff9a3c', foot: 'cloth', glsl: 'float s = fract(uv.y/9.), x = abs(uv.x); albedo = mix(albedo, vec3(1.,.93,.80), step(3.9, x)); albedo = mix(albedo, vec3(1.,.97,.86), step(abs(s - .5 - x*.12), .09)*step(x, 3.2)); albedo *= .95 + .07*step(.5, fract(uv.y/1.5));' });
  k.mat('banner', { color: '#ffffff', surf: 'scratch', glsl: 'float rib = abs(fract(uv.x*1.4) - .5); albedo = mix(vec3(.20,.17,.50), vec3(.15,.12,.41), step(.36, rib)); float e = 7. - abs(uv.x); albedo = mix(albedo, vec3(1.,.74,.20), step(e, 1.)); albedo *= 1. - .10*step(.84, fract(uv.y*.9));' });
  k.mat('deck', { tex: 'planks', color: '#eebf86', color2: '#b98254', scale: 7, foot: 'wood' });
  k.mat('bathwater', { tex: 'water', shade: 'water', color: '#6fd0d8', color2: '#f2ffff', scale: 8, surf: 'puddle' });
  k.mat('mist', { color: '#fff4ea', shade: 'glow', emissive: 0.1, alpha: 0.6, ink: 0, scale: 1, glsl: 'float T = floor(time*12.)/12., rim = abs(dot(normalize(cameraPosition - wpos), n)), f = fbm(vec2(uv.x*.3 + sin(uv.y*.4 - T*1.2)*.3, uv.y*.16 - T*.8)); alpha *= smoothstep(.2, .9, rim)*step(.52, f)*smoothstep(15., 5., uv.y)*smoothstep(0., 1.5, uv.y);' });
  k.mat('rockets', { color: '#ffffff', shade: 'glow', emissive: 0.12, alpha: 0.99, ink: 0, scale: 1, glsl: ROCKETS });
  k.mat('chalk', { color: '#fffaf2', ink: 0 });
}
