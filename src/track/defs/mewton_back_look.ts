// Dark Side of the Mew, part 4: the paint box. Somebody has pulled the plug: outdoors only stars, a dark sun and whatever people carry in their hands; in the cavern the crystals; in the
// Department the emergency lighting. On the last lap all the lights go on at once.
import type { DeepPartial, Hex, StyleSpec, WearContext } from '../../core/types.ts';
import { clamp01, smooth } from '../../core/math.ts';
import type { TrackKit } from '../kit.ts';
import { MINT, STYLE as DAY, paints } from './mewton_look.ts';

/** Which light where on the lap (in units from the line). The routes beside the road are counted along it. */
const STOPS: [s: number, look: string][] = [[-1, ''], [452, 'lab'], [700, 'cave'], [946, '']];
const FADE = 26;
const light = (s: number, lit: boolean): string | [string, string, number] => {
  let i = 0; while (i < STOPS.length - 1 && s >= STOPS[i + 1][0]) i++;
  const u = i ? smooth(clamp01((s - STOPS[i][0]) / FADE)) : 1, name = (n: string): string => (lit ? (n === '' ? 'light' : n === 'lab' ? 'bright' : n) : n); return i === 0 || u >= 1 ? name(STOPS[i][1]) : [name(STOPS[i - 1][1]), name(STOPS[i][1]), u];
};

/** The front's sky after dark. Each pair: what the day's painting says, and what becomes of it. */
const NIGHT: [day: string, night: string][] = [
  ['day = smoothstep(-.45, .55, dot(up, sun))', 'day = 0.'],
  ['vec3(.075, .055, .20)', 'vec3(.014, .022, .070)'], ['vec3(.20, .16, .50)', 'vec3(.030, .105, .19)'], ['vec3(.34, .52, .92)', 'vec3(.16, .78, .66)'],
  ['zenith = mix(zenith, vec3(.05, .20, .34), half_); low = mix(low, vec3(.22, .72, .72), half_*day); rimc = mix(rimc, vec3(.95, 1.02, .66), half_*day);', 'zenith = mix(zenith, vec3(.115, .085, .34), half_); low = mix(low, vec3(.42, .24, .74), half_); rimc = mix(rimc, vec3(1.08, .86, .62), half_);'],
  ['river*mix(.75, .30, day)*soft', 'river*mix(.62, .40, half_)*soft'],
  // the giant next door is asleep, until somebody puts the light on
  ['float ey = length(vec2(eye.x, eye.y + .22*eye.x*eye.x));', 'float ey = mix(9., length(vec2(eye.x, eye.y + .22*eye.x*eye.x)), step(.35, half_)), lid = abs(eye.y - .34 + .55*(1. - eye.x*eye.x)) - .075; if (half_ < .35) cc = mix(cc, vec3(.30, .10, .34), smoothstep(.05, -.05, lid)*step(abs(eye.x), 1.02));'],
  ['mix(vec3(.30, .20, .46), vec3(1.05), lit)', 'mix(vec3(.12, .09, .26), mix(vec3(.62, .60, .92), vec3(1.05), half_), lit)'],
  // the sun is only a ring: something round with ears stands in front of it
  ['col += vec3(1., .74, .42)*(.42*exp(-d*7.) + .30*ray*smoothstep(.24, .09, d)); col = mix(col, vec3(1.25, 1.12, .86), smoothstep(.078, .070, d));', 'vec2 q = vec2(dot(dir, a), dot(dir, b)); float ear = min(length(q - vec2(.062, .072)), length(q - vec2(-.062, .072))) - .030, disc = min(d - .088, ear); vec3 cor = mix(vec3(.50, .95, .90), vec3(1., .80, .52), half_); col += cor*(.34*exp(-d*8.) + .26*ray*smoothstep(.27, .10, d) + 1.3*exp(-max(0., disc)*70.)); col = mix(col, vec3(.010, .014, .050), smoothstep(.004, -.004, disc));'],
];
const SKY = NIGHT.reduce((s, [a, b]) => { if (!s.includes(a)) throw new Error(`mewton-b: the sky of the front no longer says "${a}"`); return s.replace(a, b); }, DAY.sky!.glsl!);

const inside = (o: { fog: Hex; near: number; far: number; max: number; sky: Hex; ground: Hex; amb: number; key: Hex; keyI: number; rim: Hex; ink: Hex; vig?: number; expo?: number }): DeepPartial<StyleSpec> => ({
  sky: { top: o.fog, mid: o.fog, bottom: o.fog }, fog: { color: o.fog, near: o.near, far: o.far, max: o.max }, sun: { color: o.key, intensity: o.keyI, shadow: o.ground, shadowStrength: 0.12 }, ambient: { sky: o.sky, ground: o.ground, intensity: o.amb }, shade: { rimColor: o.rim }, ink: { color: o.ink }, grade: { vignette: o.vig ?? 0.3, exposure: o.expo ?? 1 },
});
export const STYLE: DeepPartial<StyleSpec> = {
  ...DAY,
  sky: { top: '#040a1c', mid: '#0c3344', bottom: '#040a1c', glsl: SKY },
  fog: { color: '#0d3a4c', near: 70, far: 400, max: 0.42 },
  sun: { dir: [0.35, 0.6, 0.72], color: '#a8d4ff', intensity: 0.34, shadow: '#141a4a', shadowStrength: 0.5 },
  ambient: { sky: '#7f9cf0', ground: '#5a3c96', intensity: 0.62 },
  shade: { ...DAY.shade, rim: 0.55, rimColor: '#8ff5cf' },
  ink: { ...DAY.ink, color: '#0e0c2c' },
  bloom: { strength: 0.8, threshold: 0.8, radius: 0.75 },
  grade: { ...DAY.grade, exposure: 1, temperature: -0.05, saturation: 1.14, vignette: 0.34 },
  looks: {
    cave: { ...DAY.looks!.cave! },
    lab: inside({ fog: '#1c3a7a', near: 40, far: 330, max: 0.6, sky: '#7fa4ff', ground: '#5a3fb0', amb: 0.6, key: '#b8d8ff', keyI: 0.3, rim: '#ff8fc0', ink: '#160f3c', vig: 0.36 }),
    bright: inside({ fog: '#b8dcf0', near: 90, far: 520, max: 0.5, sky: '#e6f0ff', ground: '#a894e0', amb: 0.52, key: '#fff4e4', keyI: 0.34, rim: '#ffffff', ink: '#3a2a6a', vig: 0.2, expo: 0.88 }),
    light: { sky: { top: '#2a1f6e', mid: '#7a4ab8', bottom: '#2a1f6e' }, fog: { color: '#6a4ab0', near: 80, far: 460, max: 0.34 }, sun: { color: '#fff0d0', intensity: 0.66, shadow: '#3a2480', shadowStrength: 0.66 }, ambient: { sky: '#b8b0ff', ground: '#c87aa8', intensity: 0.56 }, shade: { rimColor: '#ffe8c8' }, ink: { color: '#2c1650' }, grade: { exposure: 0.93, temperature: 0.03, vignette: 0.22 } },
  },
  wear: (c: WearContext) => light(c.s, c.finalT >= 0.4), fade: 0.9,
  ambientFx: [{ kind: 'stars', amount: 0.9, color: '#9fe8ff', look: '' }, { kind: 'fireflies', amount: 0.9, color: '#8ff5cf', look: 'cave' }, { kind: 'dust', amount: 0.7, color: '#ffe0b0', look: 'light' }],
};

export function backPaints(k: TrackKit): void {
  paints(k, true);
  k.mat('rootbark', { tex: 'sisal', color: '#a06a78', color2: '#6a3f62', surf: 'scratch', glsl: 'emissive += albedo*.16;' });
  // lamps that are only lamps when there is current, and torches that are not needed any more then
  k.mat('lampglow', { color: '#ffffff', ink: 0.6, glsl: 'albedo *= mix(.34, 1., uWear.w + uWear.z); emissive += albedo*1.1*(uWear.w + uWear.z);' });
  k.mat('torchbeam', { color: '#ffe9a8', shade: 'holo', alpha: 0.3, double: true, ink: 0, glsl: 'alpha *= smoothstep(1., .05, uv.y/9.)*(1. - .9*uWear.w);' });
  k.mat('prism', { color: '#c8f4ff', shade: 'glass', alpha: 0.26, double: true, ink: 1, surf: 'slick', glsl: `emissive += vec3(.12, .28, .38)*pow(1. - abs(dot(normalize(n), normalize(cameraPosition - wpos))), 2.);` });
  k.mat('rainbow', { color: '#ffffff', shade: 'holo', alpha: 0.62, double: true, ink: 0, glsl: 'vec3 c = hsv2rgb(vec3(uv.x*.80, .78, 1.)); albedo = c; emissive = c*.55; alpha *= .72 + .28*sin(uv.y*.5 - time*5.);' });
}
export { MINT };
