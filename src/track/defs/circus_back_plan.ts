// THE SHOW MUST GO WRONG, part 1: the plan. What the Backside adds to the front's places (circus_plan.ts): the way up through the sword cabinet, the lighting bridge under the canvas,
// the coats on the benches, the floor behind the hay, and the light of a night in which somebody has turned off the light.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import { DOORS, HOOP, LANE_Z, RAD, STYLE, TENT, WIRE, Y, type Pt, type XZ } from './circus_plan.ts';

/** The cabinet stands across the way in at the stage door. `x` = its face, `top` = its lid, `w` = the sisal on it. */
export const CABINET = { x: 142, top: 32, back: 127, w: 13 } as const;
/** Doors of the tent: the front's, without the corner kids lift, and the stage door, where the front's cats fly over the wall. */
export const NIGHT_DOORS = [DOORS[0], DOORS[1], DOORS[2], { u: 711.8, w: 19, h: 13 }] as const;
/** Openings in the benches, along the first row: the front door, the police line behind the back door, the stage door. */
export const NIGHT_GAPS: [number, number][] = [[-46, 10], [491, 526.5], [541.5, 561.5]];

/** The lighting bridge: up from the lid of the cabinet, in a long wave round the king poles, down towards the last ring. Two pieces, because one is missing. */
export const BRIDGE: { w: number; from: Pt[]; to: Pt[] } = {
  w: 5.6,
  from: [{ p: [128, CABINET.top, 0] }, { p: [116, 37, 0.4] }, { p: [102, 43.5, 1.6] }, { p: [88, 48.4, 4] }, { p: [74, 50, 8.6] }, { p: [60, 50, 14] }, { p: [46, 50, 18.4] }, { p: [30, 50, 21] }, { p: [14, 50, 22] }],
  to: [{ p: [0, 48.6, 22] }, { p: [-14, 48, 21.4] }, { p: [-28, 46, 20] }, { p: [-44, 43, 18.4] }, { p: [-60, 41.6, 17] }],
};
/** Over the benches from ring one to the door: a row of coats somebody has left behind. */
export const COATS = { r: 65.9, y: 6.3, w: 3.7 } as const;
/** Last lap: the floor of the tent, behind the hay. */
export const HAY_Z = -47;
/** Where the levitation act is still going on: the stars go round and round this middle. Whoever is levitated goes up beside them in one half turn, onto the western deck: with one and a half in 2.3 s nobody could follow the picture. */
export const LIFT = { at: [-84, HAY_Z + 7] as XZ, r: 10 } as const;
export const levitation = (): V3[] => {
  const far = LIFT.at[1] - LIFT.r, x = LIFT.at[0] + 2, L: V3[] = [];
  for (let i = 1; i < 10; i++) { const u = i / 10, a = u * Math.PI, up = Math.min(1, u / 0.6); L.push([x - Math.sin(a) * 16, 2 + 35.8 * up * (0.4 + up * (1.8 - 1.2 * up)) - 3 * Math.max(0, (u - 0.6) / 0.4) ** 2, (far + LANE_Z - Math.cos(a) * (LANE_Z - far)) / 2]); }
  return [...L, [x, 34.4, LANE_Z]];
};
/** The cannon has been put outside, and turned round. It shoots back in through the hole. */
export const GUN = { x: 203, y: 10, z: 21, deck: 217 } as const;
export const SHOT_BACK: V3[] = [[190, 26, 19], [168, 45, 15], [146, 56.4, 11], [123, 60, 7], [106, 57.6, 4.4], [92, 51.6, 3.6], [82, 49.6, 6]];
/** The organ nobody plays, at the western end. */
export const ORGAN: XZ = [-139, 0];

export const HOOPS = { ramp: HOOP.land - 1, y: Y.west + 1.8, land: HOOP.edge } as const;
export const wireMid = (WIRE.x0 + WIRE.x1) / 2;
/** Degrees round the eastern end of a bench at distance `r`: 0 = south. */
export const east = (r: number, deg: number): XZ => [TENT.axis + Math.sin(deg * RAD) * r, Math.cos(deg * RAD) * r];

/** Somebody has walked home: round the parade, across the lighting bridge, round the last ring. */
export const roadPrints = (): V3[][] => [[[-6, 0.05, 206], [-20, 0.05, 226], [-40, 0.05, 236], [-66, 0.05, 236]], [[72, 50, 9.2], [58, 50, 14.6], [44, 50, 18.6], [28, 50, 21]], [[-16, 48, 21.2], [-28, 46, 20], [-44, 43, 18.4], [-56, 41.9, 17.4]], [[-84, Y.west, 16], [-98, Y.west, 15], [-109, Y.west, 8], [-112, Y.west, -2], [-106, Y.west, -12], [-94, Y.west, -16]]];
/** Across the yard to the stage door: until the last lap. */
export const yardPrints = (): V3[][] => [[[256, 0, 58], [255, 0, 34], [247, 0, 13], [234, 0, 4], [216, 0.08, 1], [190, 0.08, 1], [154, 0.08, 1]]];
/** The new ones, on the last lap: instead of those, past the police line and along behind the hay. */
export const floorPrints = (): V3[][] => [[[256, 0, 58], [255, 0, 34], [247, 0, 9], [232, 0, -13], [206, 0, -28], [176, 0, -42], [156, 0, -45], [130, 0, -43.6], [98, 0, -46], [60, 0, HAY_Z], [16, 0, HAY_Z - 1], [-30, 0, HAY_Z], [-68, 0, HAY_Z - 1]]];

// ------------------------------------------------------------------------------------------------------------------ light

/** Units into the lap at which one is under the canvas. Measured. */
const INSIDE = [462, 1222] as const;
/** Lap one: after midnight, the lanterns are still on. Lap two: they are not. Lap three: somebody has found the switch, and the victim. */
export const NIGHT: DeepPartial<StyleSpec> = {
  ...STYLE,
  sky: { top: '#0a0d33', mid: '#2a2a74', bottom: '#6a4a9c', clouds: { color: '#5a5a9c', shadow: '#1c1a48', amount: 0.45, speed: 0.5, style: 'puffy' }, stars: { amount: 0.8 }, disc: { dir: [-0.5, 0.42, 0.62], size: 0.085, color: '#ffe9a0', glow: 0.8, kind: 'cateye' } },
  fog: { color: '#2c2866', near: 110, far: 720, max: 0.86 },
  sun: { dir: [-0.42, 0.74, 0.4], color: '#b3bcff', intensity: 0.56, shadow: '#1a1450', shadowStrength: 0.62 },
  ambient: { sky: '#8f90dd', ground: '#5a4488', intensity: 0.5 },
  ink: { color: '#160a26', width: 2, strength: 0.95, wobble: 1.4, boil: 6, fadeNear: 80, fadeFar: 420 },
  bloom: { strength: 0.62, threshold: 0.92, radius: 0.8 },
  grade: { saturation: 1.08, contrast: 1.08, temperature: -0.04, vignette: 0.3, paper: 0.25 },
  // the canvas casts no shadow, so inside it the moon itself is turned down
  looks: {
    dim: { sun: { intensity: 0.2 }, ambient: { sky: '#8f8ae0', ground: '#6a4478', intensity: 0.44 }, fog: { color: '#241f58', near: 100, far: 560 }, grade: { vignette: 0.36 } },
    dark: {
      sky: { top: '#04061c', mid: '#141644', bottom: '#33286a' }, fog: { color: '#14123c', near: 60, far: 430, max: 0.94 },
      sun: { color: '#8d9bff', intensity: 0.15, shadow: '#0c0830', shadowStrength: 0.7 }, ambient: { sky: '#6a70c4', ground: '#3c2c68', intensity: 0.45 }, grade: { saturation: 0.9, contrast: 1.14, vignette: 0.42 },
    },
    found: {
      sky: { top: '#1b1c5c', mid: '#6a4a9c', bottom: '#ff9f8a', clouds: { color: '#d08ab0', shadow: '#4a3480', amount: 0.5 } }, fog: { color: '#5a3f80', near: 130, far: 820, max: 0.8 },
      sun: { color: '#ffd9b0', intensity: 0.4, shadow: '#2a1a58', shadowStrength: 0.55 }, ambient: { sky: '#cbb2e0', ground: '#94609c', intensity: 0.5 }, bloom: { strength: 0.7 }, grade: { saturation: 1.12, vignette: 0.22 },
    },
  },
  wear: (c) => (c.finalT >= 0 ? 'found' : c.lap >= 2 ? 'dark' : c.s > INSIDE[0] && c.s < INSIDE[1] ? 'dim' : ''), fade: 1.2,
  ambientFx: [{ kind: 'dust', amount: 0.3, color: '#a9a4ff' }],
};
/** What the canvas gives back: next to nothing, less in the dark, and warm light once the lamps are on again. */
export const LAMP = 'vec3(.055,.045,.11)*(1. - .55*uWear.y) + vec3(.06,.03,.01)*uWear.z; albedo *= .62 - .2*uWear.y + .12*uWear.z';
