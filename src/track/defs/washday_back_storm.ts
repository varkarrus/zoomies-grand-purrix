// TUMBLE DRY, the weather: a wall of violet cloud over the hill, a strip of gold left above the sea, rain, thunder; and on the last lap the wind that turns sheets into ramps.
import type { DeepPartial, RouteNode, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { AXIS } from './washday_low.ts';
import { BELFRY } from './washday_top.ts';
import { READY, RUG, RUG_X, SHEETS, gust } from './washday_back_plan.ts';
import { BLUE, GREEN, LEMON, PEACH, RED, ROSE, SKY, WHITE, YELLOW } from './washday_town.ts';

/** What is left of the evening lies in a strip over the sea (-z). Every seven seconds or so there may be lightning: one soft flash that fades, never a flicker. */
const GLSL = `float sea = max(0., -normalize(dir + vec3(0., 0., .0001)).z); vec3 c = mix(base, vec3(1., .74, .40), .92*smoothstep(.05, .85, sea)*exp(-pow(max(0., abs(dir.y - .02))*7.5, 1.6)));
float T = time/7.3, i = floor(T), f = fract(T)*7.3, go = step(.45, hash11(i + 3.))*exp(-f*3.2), an = atan(dir.z, dir.x), at = 1.57 + (hash11(i*1.7) - .5)*3.4;
float w = an - at - (noise(vec2(dir.y*16., i)) - .5)*.22 - (noise(vec2(dir.y*55., i)) - .5)*.05, bolt = smoothstep(.010, .003, abs(w))*smoothstep(.015, .03, dir.y)*smoothstep(.62, .5, dir.y);
return c + vec3(.62, .66, .95)*go*(.20*smoothstep(1.6, 0., abs(an - at)) + bolt);`;
export const STORM = {
  sky: { top: '#262f55', mid: '#7f86ac', bottom: '#5a6488', clouds: { color: '#747aa8', shadow: '#333a68', amount: 0.98, speed: 5, style: 'puffy' }, glsl: GLSL },
  fog: { color: '#8b90b4', near: 170, far: 1150, max: 0.72 },
  sun: { dir: [-0.5, 0.5, -0.72], color: '#ffdcb4', intensity: 0.78, shadow: '#2f3a78', shadowStrength: 0.66 },
  ambient: { sky: '#a6b6ec', ground: '#8f88a8', intensity: 0.56 },
  shade: { hatch: 'halftone', hatchStrength: 0.14, rim: 0.55, rimColor: '#ffcf96', ao: 0.5 },
  ink: { color: '#251d44', width: 1.6, fadeNear: 110, fadeFar: 520 },
  bloom: { strength: 0.4, threshold: 0.95 },
  grade: { saturation: 1.08, contrast: 1.07, temperature: -0.02, vignette: 0.22 },
  wind: { dir: [0.2, 0, -1], strength: 2.6 }, ambientFx: [{ kind: 'rain', amount: 0.9, color: '#dfe6ff' }, { kind: 'leaves', amount: 0.5 }],
  // on the last lap it is right overhead
  looks: { gale: { sky: { top: '#161b3c', mid: '#5f6690', bottom: '#454e74', clouds: { color: '#585d8e', shadow: '#23284e' } }, fog: { color: '#6d739c', near: 130, far: 950 }, sun: { color: '#ffb877', intensity: 0.8 }, ambient: { sky: '#96a3d8', intensity: 0.52 } } },
  wear: (c) => ['', 'gale', c.finalT < 0 ? 0 : Math.min(1, c.finalT / 5)],
} satisfies DeepPartial<StyleSpec>;

const DYE = [ROSE, LEMON, SKY], CLOTH = ['linenA', 'linenC', 'linenB'], HALF = 10, CLEAR = [1.6, 0, 0]; // the first one hangs in front of the carpets, not in them
/** Three double sheets across the axis. For two laps they hang folded; when the leader begins the last one the wind takes them, and from then on they stand out straight, hem toward whoever comes. */
export function sheets(k: TrackKit): void {
  for (const c of CLOTH) k.matLike(`${c} taut`, c, { sway: 0 }); k.mat('print', { color: '#ffffff', double: true, foot: 'cloth' }); // drawn tight they may not flap, or nobody can see where to run
  SHEETS.forEach(([z0, y0, z1, y1], i) => {
    const L = Math.hypot(z1 - z0, y1 - y0), full = Math.atan2(z1 - z0, y1 - y0), wind = (t: number) => 0.012 * Math.sin(t * 9 + i * 2) + 0.006 * Math.sin(t * 14.3 + i);
    for (const big of [false, true]) k.mover(`${big ? 'ramp' : 'folded'} ${i}`, { solid: false, motion: (t, p, q, ctx) => {
      const w = gust(ctx), a = (1 - w) * 0.09 * Math.sin(t * 1.9 + i) + w * (full + wind(t)); p.set(AXIS, ctx.finalT < 0.5 === big ? -500 : y1, big ? z1 : z1 - CLEAR[i]); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => {
      k.tube([[-19.4 - AXIS, 0.5, 0], [0, 0, 0], [5.4 - AXIS, 0.5, 0]], 0.1, { mat: 'metal', tint: WHITE, solid: false, sides: 4, step: 6 });
      const h = big ? L : i === 2 ? 2.2 /* the ivy behind it is a way up and wants to be seen */ : 5.4; k.cloth([-HALF, 0, 0], [HALF, 0, 0], [HALF, -h, 0], [-HALF, -h, 0], { mat: big ? `${CLOTH[i]} taut` : CLOTH[i], tint: DYE[i], solid: false, wave: big ? 0.1 : 0.35, folds: 4, seg: 10 });
      for (let j = 0; j < 7; j++) k.box(0.3, 1.1, 0.4, { mat: 'paint', tint: [RED, YELLOW, BLUE, GREEN][(i + j) % 4], at: [-HALF + 0.5 + (j * (2 * HALF - 1)) / 6, -0.6, 0] });
      if (big) for (const u of [0.2, 0.5, 0.8]) for (const e of [-1, 1]) { const y = -h * (1 - u); k.quad([0, y, -0.3], [e * 4.4, y - 3, -0.3], [e * 4.4, y - 1.2, -0.3], [0, y + 1.8, -0.3], { mat: 'print', tint: RED, solid: false }); } // chevrons: up
    } });
  });
  // the long one: the wind lays it down on the steps
  k.mover('rug', { motion: (t, p, q, ctx) => { const x = ctx.finalT < 0 ? 1 : Math.max(0, 1 - ctx.finalT / READY); p.set(0, ctx.finalT < 0 ? -500 : 50 * x * x, 14 * x * x); q.set(0.12 * x * Math.sin(t * 5), 0, 0.1 * x * Math.sin(t * 7), 1); q.normalize(); }, build: () => {
    const [a, b] = RUG_X, m = (a + b) / 2; for (let i = 1; i < RUG.length; i++) { const [z0, y0] = RUG[i - 1], [z1, y1] = RUG[i]; k.quad([b, y0, z0], [a, y0, z0], [a, y1, z1], [b, y1, z1], { mat: 'linenB taut', tint: PEACH, surf: { type: 'boost', oneWay: true, foot: 'cloth' }, uvAt: [0, z0] }); }
    for (const [z, y, s] of [[4, 2.76, 0.47], [10, 5.58, 0.47], [22, 8.3, 0], [28, 8.3, 0]]) for (const e of [-1, 1]) k.quad([m, y + 1.2 * s, z + 1.2], [m + e * 3, y - 1.4 * s, z - 1.4], [m + e * 3, y - 0.2 * s, z - 0.2], [m, y + 2.4 * s, z + 2.4], { mat: 'print', tint: RED, solid: false, uvAt: [0, 0] });
  } });
  // what carries comes down from the sky once the wind has settled: from above it can push nobody
  k.mover('stiff', { motion: (_t, p, q, ctx) => { const x = ctx.finalT < 0 ? 1 : Math.max(0, 1 - Math.max(0, ctx.finalT - READY + 1.2) / 1.2); p.set(0, 260 * x * x, 0); q.set(0, 0, 0, 1); }, build: () => {
    for (const [z0, y0, z1, y1] of SHEETS) k.quad([AXIS + HALF, y0, z0], [AXIS - HALF, y0, z0], [AXIS - HALF, y1, z1], [AXIS + HALF, y1, z1], { mat: '', only: 'collision', surf: { type: 'boost', oneWay: true, foot: 'cloth' } });
  } });
}
/** Up over the sheets: the wind stands behind them, and at every hem one leaps to the next. */
export const onSheets = (): RouteNode[] => [...RUG.slice(0, 5).map(([z, y]): RouteNode => ({ p: [(RUG_X[0] + RUG_X[1]) / 2, y, z + 1], w: 3.4 })), ...SHEETS.flatMap(([z0, y0, z1, y1], i): RouteNode[] => { const at = (u: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [AXIS, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u] as V3, w: 7, ...o }); return [at(i ? 0.12 : 0.08), at(0.5), at(0.97, { air: true })]; }), { p: [AXIS, BELFRY, 154], w: 6 }];
