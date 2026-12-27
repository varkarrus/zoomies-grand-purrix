// TIME FLIES, light and paint. The style itself is today; the museum, the stone age and the day after tomorrow are looks of it. Whoever runs through a hole in time wears the next one,
// everybody else keeps his own.
import type { DeepPartial, StyleSpec, WearContext } from '../../core/types.ts';
import { COUNTDOWN } from '../../sim/race.ts';
import type { TrackKit } from '../kit.ts';

/** Seconds of the flyover shots, and what they look like: the same flight over the same valley, in three ages, and then the museum. */
export const SHOTS: [seconds: number, look: string][] = [[3, 'stone'], [2.8, ''], [3, 'future'], [2.8, 'museum']];
/** What the looks need to know about the track: how long the run-up is, and where lap three comes home. `now` = the time that moving things were last asked for: during the flyover it runs, and the race's own clock does not. */
export const clock = { now: 0, run: 286, home: 1300 };
function wear(c: WearContext): string {
  let left = -COUNTDOWN - clock.now; if (c.t <= -COUNTDOWN + 0.01 && left > 0.02) { for (let i = SHOTS.length - 1; i >= 0; i--) { if (left <= SHOTS[i][0]) return SHOTS[i][1]; left -= SHOTS[i][0]; } return SHOTS[0][1]; }
  if (c.lap === 1) return c.s < clock.run ? 'museum' : 'stone'; if (c.lap === 2) return ''; return c.s < clock.home ? 'future' : c.s < clock.home + 80 + clock.run ? 'museum' : 'stone';
}

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#3b97e6', mid: '#cfecf7', bottom: '#e6f4e4', clouds: { color: '#ffffff', shadow: '#b9d8ee', amount: 0.42, speed: 0.5, style: 'puffy' }, stars: { amount: 0 }, disc: { dir: [0.5, 0.62, 0.45], size: 0.05, color: '#fffbe0', glow: 0.4, kind: 'sun' } },
  fog: { color: '#cde9f2', near: 230, far: 980, max: 0.96 }, sun: { dir: [0.5, 0.8, 0.45], color: '#fff0cc', intensity: 1, shadow: '#5f62b8', shadowStrength: 0.52 }, ambient: { sky: '#e0efff', ground: '#c8dc9c', intensity: 0.55 },
  shade: { hatch: 'halftone', hatchStrength: 0.1, rim: 0.3, ao: 0.5 }, ink: { color: '#33253f', width: 1.6, fadeNear: 110, fadeFar: 520 }, bloom: { strength: 0.32, threshold: 1 }, grade: { saturation: 1.12, contrast: 1.05, temperature: 0.05, vignette: 0.16 },
  wind: { dir: [0.5, 0, -0.4], strength: 0.8 },
  looks: {
    stone: { // early, in every sense: a low sun, amber air
      sky: { top: '#3f93b4', mid: '#ffdfae', bottom: '#ffc890', clouds: { color: '#fff2d8', shadow: '#e0a088', amount: 0.5, speed: 0.3 }, disc: { dir: [-0.75, 0.34, 0.3], size: 0.1, color: '#fff0b0', glow: 0.7 } },
      fog: { color: '#f8cf9c', near: 190, far: 900, max: 0.95 }, sun: { dir: [-0.62, 0.62, 0.4], color: '#ffd6a0', intensity: 0.94, shadow: '#6a4a94', shadowStrength: 0.62 }, ambient: { sky: '#ffe8d0', ground: '#b8b078', intensity: 0.46 },
      ink: { color: '#4a2430' }, grade: { saturation: 1.18, contrast: 1.09, temperature: 0.1, vignette: 0.2 }, bloom: { strength: 0.36 },
    },
    future: { // never quite evening, and nobody has to put anything away
      sky: { top: '#4650d8', mid: '#f4b8e4', bottom: '#b8ecf4', clouds: { color: '#fff2fb', shadow: '#b8a4ec', amount: 0.34, speed: 1.1 }, stars: { amount: 0.22, color: '#ffffff', twinkle: 0.8 }, disc: { dir: [0.3, 0.42, -0.85], size: 0.13, color: '#fff4f8', glow: 0.5 } },
      fog: { color: '#e4bdf0', near: 260, far: 1080, max: 0.94 }, sun: { dir: [0.42, 0.78, 0.46], color: '#fff0f2', intensity: 0.86, shadow: '#4c40bc', shadowStrength: 0.6 }, ambient: { sky: '#dcd4ff', ground: '#98d4e0', intensity: 0.46 },
      ink: { color: '#3a2a6a', width: 1.4 }, grade: { saturation: 1.24, contrast: 1.1, temperature: -0.06, vignette: 0.14 }, bloom: { strength: 0.36, threshold: 1 },
    },
    museum: { // closed at night. The guard is asleep
      sky: { top: '#070b26', mid: '#22336e', bottom: '#141a3a', clouds: { color: '#31407a', shadow: '#18204a', amount: 0.3 }, stars: { amount: 1 }, disc: { dir: [0.8, 0.5, 0.25], size: 0.09, color: '#fff3cf', glow: 0.6 } },
      fog: { color: '#1a2150', near: 130, far: 620, max: 0.7 }, sun: { dir: [0.8, 0.56, 0.22], color: '#b4c8ff', intensity: 0.8, shadow: '#1c1f56', shadowStrength: 0.62 }, ambient: { sky: '#98a2e8', ground: '#a07a88', intensity: 0.62 },
      ink: { color: '#150f2c' }, grade: { saturation: 1.06, contrast: 1.1, temperature: -0.04, vignette: 0.36 }, bloom: { strength: 0.6, threshold: 0.9 },
    },
  },
  wear, fade: 0.55,
  ambientFx: [{ kind: 'embers', amount: 0.35, look: 'stone' }, { kind: 'pollen', amount: 0.7, look: '' }, { kind: 'stars', amount: 0.4, look: 'future' }, { kind: 'dust', amount: 0.8, color: '#cfd8ff', look: 'museum' }],
};

export function paints(k: TrackKit): void {
  // white, coloured by whoever uses them
  k.mat('flat', { color: '#ffffff', foot: 'wood' }); k.mat('shiny', { color: '#ffffff', spec: 0.55, foot: 'tile' }); k.mat('glow', { color: '#ffffff', shade: 'glow', emissive: 0.75, foot: 'glass' }); k.mat('leaf', { color: '#ffffff', double: true, sway: 0.014, ink: 0.85, foot: 'leaves' }); k.mat('puff', { color: '#ffffff', emissive: 0.25, ink: 0 }); k.mat('cloth', { color: '#ffffff', double: true, foot: 'cloth' });
  k.mat('stone', { tex: 'rock', color: '#cbb9b4', color2: '#8f7a88', scale: 22 }); k.mat('crown', { tex: 'hedge', color: '#e8f4c8', color2: '#a8c890', scale: 11, sway: 0.01, surf: { type: 'soft', foot: 'leaves' } }); k.mat('bark', { tex: 'bark', color: '#b98a5c', color2: '#7a5038', scale: 8, surf: 'scratch' });
  k.mat('white', { color: '#f3f2fb', spec: 0.35, foot: 'tile' }); k.mat('glass', { color: '#d4f4ff', shade: 'glass', alpha: 0.2 }); k.mat('tubeglass', { color: '#d4f4ff', shade: 'glass', alpha: 0.14, double: true, foot: 'glass' });
  // the roads of three ages
  k.mat('trail', { tex: 'dirt', color: '#f0cfa0', color2: '#c8965e', scale: 9 }); k.mat('earth', { color: '#b98552' }); k.mat('pebble', { color: '#d9c7ab', foot: 'stone' }); k.mat('basalt', { tex: 'rock', color: '#8a6a6e', color2: '#4a3440', scale: 14 }); k.mat('blanket', { tex: 'rug', color: '#d0563a', color2: '#f4cf7a', color3: '#3f8a86', scale: 10.8 });
  k.mat('path', { tex: 'gravel', color: '#f6e4c2', color2: '#e2c79c', scale: 6 }); k.mat('kerb', { color: '#d8cfc4', foot: 'stone' }); k.mat('planks', { tex: 'planks', color: '#dcae78', color2: '#93643e', scale: 9 }); k.mat('timber', { color: '#8f6040', foot: 'wood' });
  k.mat('lane', { color: '#e4e0fb', color2: '#bcb4ee', color3: '#a8d4f6', tex: 'hextiles', scale: 15 }); k.mat('edge', { color: '#46e4ff', shade: 'glow', emissive: 0.8, surf: 'road' }); k.mat('cushion', { tex: 'dots', color: '#ff9cc6', color2: '#ffe0ee', scale: 7, surf: { type: 'road', foot: 'cloth' } }); k.mat('runway', { color: '#8d86cc', foot: 'tile' });
  k.mat('sisal', { tex: 'sisal', color: '#e8c88c', color2: '#c89a58', scale: 7, surf: 'scratch' }); k.mat('tiles', { tex: 'tiles', color: '#f4f0e8', color2: '#b8c8c8', scale: 9, foot: 'tile' });
  // the land
  k.mat('grass0', { tex: 'grass', color: '#8fb04a', color2: '#6c9238', color3: '#ecc458', scale: 15 }); k.mat('grass1', { tex: 'grass', color: '#93cc60', color2: '#74b04c', color3: '#fff4e0', scale: 13 }); k.mat('grass2', { tex: 'grass', color: '#7fdcb0', color2: '#58bf9c', color3: '#ffffff', scale: 10 });
  k.mat('river', { tex: 'water', color: '#58b8d8', color2: '#d8f8ff', shade: 'water', alpha: 0.86, scale: 16, scroll: [0.03, 0] }); k.mat('tar', { color: '#2c2230', spec: 0.9, foot: 'water', surf: { type: 'puddle', foot: 'water' } });
  k.mat('lava', { color: '#ff6a00', color2: '#ffd000', shade: 'glow', emissive: 0.5, tex: 'water', scale: 13, scroll: [0, 0.05], ink: 0.5 }); k.mat('hide', { tex: 'scales', color: '#86bf72', color2: '#639a58', scale: 7, surf: { type: 'road', foot: 'cloth' } });
  // indoors
  k.mat('parquet', { tex: 'parquet', color: '#a9714a', color2: '#6f452e' }); k.mat('runner', { tex: 'carpet', color: '#b9304a', color2: '#d8526a', scale: 8 }); k.mat('marble', { tex: 'marble', color: '#d9d4e6', color2: '#a9a0c4', color3: '#8f86b0' }); k.mat('panel', { tex: 'panelling', color: '#6f5a78', color2: '#4a3a58', scale: 13 }); k.mat('wall', { tex: 'wallpaper', color: '#4f6a8a', color2: '#5f7c9c', color3: '#c8a860', scale: 11 });
}
