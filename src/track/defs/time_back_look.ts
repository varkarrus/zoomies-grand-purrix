// LONG, LONG AGO, light: a museum in the morning, a town of robots after lights-out, a park in the last sun, and the night in which something falls out of the sky.
import type { DeepPartial, StyleSpec, WearContext } from '../../core/types.ts';
import { ease } from '../feats.ts';
import { COUNTDOWN } from '../../sim/race.ts';
import { STYLE as FRONT, clock } from './time_look.ts';

/** Seconds of the flyover shots, and what they look like. */
export const SHOTS: [seconds: number, look: string][] = [[3, 'future'], [2.8, ''], [3, 'stone'], [2.8, 'museum']];
/** Where the first lap leaves the museum, and where the last one comes back to it, in units of that lap. */
export const bounds = { out: 80, home: 1100 };
/** Seconds into the last lap until it is as big as it is going to get. */
export const NEAR = 42;
function wear(c: WearContext): string | [string, string, number] {
  let left = -COUNTDOWN - clock.now; if (c.t <= -COUNTDOWN + 0.01 && left > 0.02) { for (let i = SHOTS.length - 1; i >= 0; i--) { if (left <= SHOTS[i][0]) return SHOTS[i][1]; left -= SHOTS[i][0]; } return SHOTS[0][1]; }
  if (c.lap === 1) return c.s < bounds.out ? 'museum' : 'future'; if (c.lap === 2) return ''; return c.lap > 3 || c.s > bounds.home ? 'museum' : ['stone', 'glare', ease(4, NEAR, c.finalT)];
}

export const STYLE: DeepPartial<StyleSpec> = {
  ...FRONT, // the style itself is the park, a quarter to nine on a summer evening
  sky: { top: '#5a5fc0', mid: '#ffb27a', bottom: '#ff8f6a', clouds: { color: '#ffd9b0', shadow: '#c8688a', amount: 0.46, speed: 0.3, style: 'puffy' }, stars: { amount: 0.12 }, disc: { dir: [-0.86, 0.17, 0.3], size: 0.12, color: '#fff0b8', glow: 0.9, kind: 'sun' } },
  fog: { color: '#f6ab86', near: 200, far: 940, max: 0.95 }, sun: { dir: [-0.74, 0.46, 0.34], color: '#ffc078', intensity: 1, shadow: '#5a3f9a', shadowStrength: 0.6 }, ambient: { sky: '#ffd8c8', ground: '#b89a90', intensity: 0.5 },
  ink: { color: '#3a2145', width: 1.6, fadeNear: 110, fadeFar: 520 }, grade: { saturation: 1.14, contrast: 1.07, temperature: 0.08, vignette: 0.2 }, bloom: { strength: 0.42, threshold: 0.96 },
  looks: {
    future: { // lights out at nine. The town has never quite understood what that is for
      sky: { top: '#0c0b3a', mid: '#4a2f9a', bottom: '#1f7a9a', clouds: { color: '#5a48a8', shadow: '#2a1f6a', amount: 0.34, speed: 0.7 }, stars: { amount: 1, color: '#ffffff', twinkle: 1 }, disc: { dir: [0.3, 0.42, -0.85], size: 0.13, color: '#ffe8fa', glow: 0.7 } },
      fog: { color: '#33307e', near: 210, far: 960, max: 0.9 }, sun: { dir: [0.42, 0.78, 0.46], color: '#b8b4ff', intensity: 0.72, shadow: '#17104e', shadowStrength: 0.6 }, ambient: { sky: '#8a86e8', ground: '#4a9ab0', intensity: 0.56 },
      ink: { color: '#120c3a', width: 1.4 }, grade: { saturation: 1.26, contrast: 1.1, temperature: -0.08, vignette: 0.26 }, bloom: { strength: 0.72, threshold: 0.82 },
    },
    stone: { // a clear night in a warm year
      sky: { top: '#04303f', mid: '#0f7f78', bottom: '#46b08a', clouds: { color: '#3f9c8c', shadow: '#0f5a60', amount: 0.4, speed: 0.3 }, stars: { amount: 0.9, twinkle: 0.6 }, disc: { dir: [0.5, 0.5, -0.7], size: 0.07, color: '#e8fff0', glow: 0.3 } },
      fog: { color: '#1f7a72', near: 190, far: 900, max: 0.92 }, sun: { dir: [-0.62, 0.62, 0.4], color: '#b8ecd8', intensity: 0.74, shadow: '#0d3a58', shadowStrength: 0.62 }, ambient: { sky: '#8ad8c8', ground: '#7a9a78', intensity: 0.52 },
      ink: { color: '#0c2a34' }, grade: { saturation: 1.2, contrast: 1.1, temperature: -0.04, vignette: 0.24 }, bloom: { strength: 0.5, threshold: 0.9 },
    },
    glare: { // and a little warmer every second
      sky: { top: '#5a1450', mid: '#ff6a5a', bottom: '#ffb04a', clouds: { color: '#ffb0a0', shadow: '#a8285a', amount: 0.5, speed: 0.8 }, stars: { amount: 0.15 }, disc: { dir: [0.5, 0.5, -0.7], size: 0.05, color: '#ffe8d0', glow: 0.2 } },
      fog: { color: '#e8644a', near: 180, far: 900, max: 0.94 }, sun: { dir: [-0.72, 0.56, 0.4], color: '#ffb088', intensity: 1.06, shadow: '#5a1458', shadowStrength: 0.66 }, ambient: { sky: '#ffb0a8', ground: '#c87a5a', intensity: 0.5 },
      ink: { color: '#3a0f2a' }, grade: { saturation: 1.24, contrast: 1.12, temperature: 0.06, vignette: 0.28 }, bloom: { strength: 0.6, threshold: 0.88 },
    },
    museum: { // open, for once, and somebody has pulled up the blinds
      sky: { top: '#58b4f0', mid: '#e8f4ff', bottom: '#fff0d0', clouds: { color: '#ffffff', shadow: '#c8d8f0', amount: 0.4, speed: 0.4 }, stars: { amount: 0 }, disc: { dir: [-0.8, 0.5, 0.25], size: 0.06, color: '#fffbe0', glow: 0.5 } },
      fog: { color: '#f0dcc0', near: 150, far: 700, max: 0.6 }, sun: { dir: [-0.8, 0.56, 0.22], color: '#ffe8b8', intensity: 0.96, shadow: '#6a4a78', shadowStrength: 0.5 }, ambient: { sky: '#fff0dc', ground: '#d8a888', intensity: 0.66 },
      ink: { color: '#33203a' }, grade: { saturation: 1.1, contrast: 1.06, temperature: 0.07, vignette: 0.18 }, bloom: { strength: 0.4, threshold: 0.96 },
    },
  },
  wear, fade: 0.55,
  ambientFx: [{ kind: 'stars', amount: 0.5, look: 'future' }, { kind: 'fireflies', amount: 0.7, look: '' }, { kind: 'embers', amount: 0.9, look: 'glare' }, { kind: 'dust', amount: 0.7, color: '#fff0c8', look: 'museum' }],
};
