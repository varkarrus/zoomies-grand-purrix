// Second Opinion, part 2: the night shift. Moonlight through the windows, every second tube off, and torches. Below stairs it is as red as ever; on the last lap, when he
// has his cone again, the sun comes up over the car park.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { matte, metal, paints, STEEL_, STYLE, vec } from './vet_look.ts';
import * as G from '../geo.ts';
import { conePaints } from './vet_cone.ts';

const { looks, wear: _day, mist: _mist, ...DAY } = STYLE;
/** Where the moon stands: over the hedge, so that whoever comes off the roof of the waiting room jumps towards it. */
const MOON: V3 = [-0.30, 0.42, 0.86];
export const NIGHT: DeepPartial<StyleSpec> = {
  ...DAY,
  sky: { top: '#0b1234', mid: '#2f4478', bottom: '#1a2548', stars: { amount: 0.8, color: '#dfe8ff', twinkle: 0.7 }, disc: { dir: MOON, size: 0.085, color: '#f6f2d4', glow: 0.55, kind: 'cateye' }, clouds: { color: '#4a5f98', shadow: '#1f2c5c', amount: 0.34, speed: 0.5, style: 'streaks' } },
  fog: { color: '#1f2f5a', near: 90, far: 460, max: 0.8 },
  sun: { dir: [-0.34, 0.86, 0.38], color: '#a9c4ff', intensity: 0.62, shadow: '#1a1f4e', shadowStrength: 0.62 },
  ambient: { sky: '#7f98d8', ground: '#454a7c', intensity: 0.42 },
  shade: { ...DAY.shade, rimColor: '#bfd8ff', rim: 0.5 },
  ink: { ...DAY.ink, color: '#0d0f26' },
  bloom: { strength: 0.7, threshold: 0.9, radius: 0.8 },
  grade: { exposure: 1.06, contrast: 1.08, saturation: 1.04, temperature: -0.08, vignette: 0.36, paper: 0.35, grain: 0.02, chroma: 0.04 },
  mist: { floor: 0, top: 6, density: 0, lit: '#8fa4d8', shade: '#3a4a86', box: [-140, 118, 250, 130], close: 4 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#bcd0ff', look: '' }, { kind: 'embers', amount: 0.9, color: '#ff8a4a', look: 'other' }, { kind: 'fireflies', amount: 0.5, color: '#d8ff9a', look: 'fog' }, { kind: 'petals', amount: 0.5, color: '#ffd0c0', look: 'dawn' }],
  looks: {
    other: { ...looks!.other },
    fog: { sky: { top: '#1a2450', mid: '#5168a4', bottom: '#33467c' }, fog: { color: '#3d5088', near: 30, far: 230, max: 0.93 }, sun: { intensity: 0.5 }, ambient: { sky: '#8fa4e0', ground: '#5a6498', intensity: 0.6 }, mist: { density: 0.028 } },
    dawn: {
      sky: { top: '#6f8fd8', mid: '#ffb48a', bottom: '#ffd8a0', stars: { amount: 0.1 }, disc: { color: '#fff0c0', glow: 0.9 }, clouds: { color: '#ffd0b8', shadow: '#b87a9a' } }, fog: { color: '#f0b49a', near: 80, far: 380, max: 0.74 },
      sun: { color: '#ffd8a8', intensity: 0.86, shadow: '#7a5a90', shadowStrength: 0.62 }, ambient: { sky: '#ffd8c8', ground: '#b07a92', intensity: 0.46 }, shade: { rimColor: '#ffe8b8' }, ink: { color: '#2a1a34' }, grade: { temperature: 0.08, saturation: 1.1, contrast: 1.1, vignette: 0.24, grain: 0.02 }, mist: { density: 0.005, lit: '#ffdcc0', shade: '#d89aa0' },
    },
  },
  // fog outside; red below stairs and up to the middle of the chute; the night in between. And once he has gone through the wall it is morning
  wear: (c) => (c.t < -3.79 ? ['', 'fog', 0.3] : c.finalT >= 0 && c.lap === c.laps && c.s > DAYBREAK ? 'dawn' : c.s < 74 || c.s > 1236 ? 'fog' : c.s < 262 ? 'other' : ''),
  fade: 1.5,
};
/** Units into the lap from which on it is morning, on the last one: the corridor. */
const DAYBREAK = 930;

export function nightPaints(k: TrackKit): void {
  paints(k); conePaints(k);
  // the studs look the other way, because we come from the other side; and of the tubes only one in five has been left on
  k.prop('stud', () => { k.add(G.roundBox(1.9, 0.85, 1.1, 0.3), { ...matte('#26222e'), solid: false }); for (const s of [-1, 1]) { k.ball(0.36, { mat: 'eyes', at: [s * 0.44, 0.62, 0.42], seg: 8, solid: false }); k.cone(0.26, 0.5, { ...matte('#26222e'), at: [s * 0.62, 0.78, -0.05], sides: 4, solid: false }); } }, { shadow: false });
  k.matLike('tube', 'tube', { glsl: `float id = floor(wpos.x/19.) + 7.*floor(wpos.z/23.), on = step(.78, hash21(vec2(id, 8.))), bad = step(.55, noise(vec2(time*7., id))); albedo = mix(${vec('#54648c')}, ${vec('#dff0ff')}, on); vec3 e = mix(${vec('#2a3866')}*.5, ${vec('#cfe6ff')}*(1. - .7*bad), on); emissive = mix(e, ${vec('#ff3a1c')}*1.6*(.75 + .35*sin(time*3.1 + id)), uWear.x);` });
  k.mat('sweep', { color: '#cfe0ff', shade: 'holo', alpha: 0.2, double: true, ink: 0, glsl: 'alpha *= smoothstep(170., 10., uv.y)*(1. - .8*uWear.z)*(1. - uWear.x);' });
  k.mat('beam', { color: '#fff0c0', shade: 'holo', alpha: 0.34, double: true, ink: 0, glsl: 'alpha *= smoothstep(1., .0, clamp(uv.y*.055, 0., 1.));' });
}
/** Builds something of the front with the lights turned down: what was daylight there is moonlight here. */
export function dimmed(k: TrackKit, share: number, body: () => void): void {
  const light = k.light; k.light = function (at, color, o = {}) { return light.call(this, at, cold(color), { ...o, intensity: (o.intensity ?? 1.2) * share }); }; try { body(); } finally { k.light = light; }
}
/** White light turns blue; lamps with a colour of their own keep it. */
const cold = (h: string): `#${string}` => { const n = parseInt(h.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, grey = Math.min(r, g, b) / Math.max(r, g, b); if (grey < 0.68) return h as `#${string}`; return '#8fb0ff'; };

/** A torch lying along +z from `at`, and what it lights: a cone of light `L` long. Call it inside a mover. */
export function torch(k: TrackKit, at: V3, rot: V3, L = 17, r = 4.4): void {
  k.group({ at, rot }, () => { k.deco(() => { k.cyl(0.34, 1.7, { ...metal(STEEL_, [0, 0, -1.7]), rot: [90, 0, 0], sides: 9 }); k.cyl(0.36, 0.7, { ...metal('#ffcf6a', [0, 0, -0.1]), rot: [90, 0, 0], r2: 0.62, sides: 10 }); k.ball(0.5, { mat: 'lamp', tint: '#fff4c8', at: [0, 0, 0.5], scale: [1, 1, 0.4], seg: 8 }); }); k.cyl(0.6, L, { mat: 'beam', at: [0, 0, 0.6], rot: [90, 0, 0], r2: r, sides: 20, open: true, solid: false }); });
}
