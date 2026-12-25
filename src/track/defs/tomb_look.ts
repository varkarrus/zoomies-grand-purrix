// TOMB OF BASTET: light, paint, and the small pieces every room needs (torches, sunbeams, gilded edges).
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';

export const GOLD = '#eeb040', LAPIS = '#2a5f97', TURQ = '#3aa99c', CARN = '#b4472f', CREAM = '#f7e6bf', INKY = '#241c3a', LINEN = '#efe2c4', BRONZE = '#a9682f';
/** Points to the sun: high in the south-west, behind the starting grid, so the pyramid's south face glows. */
export const SUN: V3 = [0.4, 0.78, -0.48];

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#1f78c8', mid: '#a9dbe2', bottom: '#f0c986', glsl: 'return mix(base, vec3(1., .86, .6), smoothstep(.2, .0, dir.y) * .85);', clouds: { color: '#fffaf0', shadow: '#e9c99a', amount: 0.16, speed: 0.4, style: 'streaks' }, disc: { dir: SUN, size: 0.07, color: '#fffbe6', glow: 1.3, kind: 'sun' } },
  fog: { color: '#f6deaa', near: 300, far: 1500, max: 0.78 },
  // everything indoors lies in the shadow of roofs and sand: a cool blue-violet that the torches warm up again
  sun: { dir: SUN, color: '#fff0c8', intensity: 0.95, shadow: '#4040a0', shadowStrength: 0.86 },
  ambient: { sky: '#dfe6ff', ground: '#c79a86', intensity: 0.4 },
  shade: { steps: 2, softness: 0.04, wobble: 0.18, hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.12, rim: 0.3, rimColor: '#ffe9b0', ao: 0.6, brush: 0.8 },
  ink: { color: '#2a1838', width: 1.7, strength: 0.9, fadeNear: 110, fadeFar: 520 },
  bloom: { strength: 0.5, threshold: 0.95, radius: 0.75 },
  grade: { exposure: 1.02, contrast: 1.05, saturation: 1.1, temperature: 0.05, vignette: 0.26, paper: 0.3, grain: 0.02 },
  ambientFx: [{ kind: 'dust', amount: 0.7, color: '#ffe2a0' }],
  wind: { dir: [-1, 0, -0.3], strength: 0.7 },
};

// Shade in here is violet, and warm paint under violet light is mud. So whatever carries the race has a little warm light of its own, and the walls do without: the higher, the darker.
const lamp = (r: number, g: number, b: number): string => `emissive += albedo*vec3(${r},${g},${b});`;
/** Torchlight at the foot of a wall, night at the top of it (from height y0 to y1). */
const dusk = (y0: number, y1: number, glow = '.2,.1,0.', night = '.3,.26,.5'): string => `float up = smoothstep(${y0.toFixed(1)}, ${y1.toFixed(1)}, wpos.y); emissive += albedo*vec3(${glow})*(1. - up); albedo *= mix(vec3(1.), vec3(${night}), up);`;

export function tombMats(k: TrackKit): void {
  // roads: always the lightest thing around
  // veils of sand, driven across the stone by the wind
  k.mat('avenue', { tex: 'marble', color: '#fbeecb', color2: '#e6cc96', color3: '#c9a468', scale: 9, glsl: `vec2 q = vec2(wpos.x*.045 + time*.42, wpos.z*.17 + wpos.x*.05); float v = noise(q)*.62 + noise(q*vec2(2.3, 2.7) + vec2(time*.5, 3.))*.38;
    albedo = mix(albedo, vec3(.88, .6, .27), smoothstep(.46, .64, v)*.72);` });
  k.mat('hallway', { tex: 'marble', color: '#fbd288', color2: '#dba65c', color3: '#8f5630', scale: 7.5, glsl: lamp(0.4, 0.29, 0.05) }); // the same road by torchlight: honey against the violet of the rooms, paler than the golden one
  k.mat('sun', { tex: 'marble', color: '#ffc64d', color2: '#ffe9a0', color3: '#b87518', scale: 6, surf: { type: 'sticky', foot: 'metal' }, emissive: 0.42, spec: 0.5 });
  k.mat('sunFlat', { tex: 'marble', color: '#ffc64d', color2: '#ffe9a0', color3: '#b87518', scale: 6, emissive: 0.36, spec: 0.5, foot: 'metal' }); // looks like the golden road, but only where it lies flat
  // the slide: a river of golden sand that never stops running, between banks that lie in the dark
  k.mat('slide', { tex: 'snow', color: '#ffd07a', color2: '#e0a24a', scale: 11, foot: 'sand', glsl: `float bank = smoothstep(.88, .6, n.y), a = uv.x*11., d = uv.y*11.;
    float f = noise(vec2(a*.8, d*.07 - time*1.7))*.62 + noise(vec2(a*2.1 + 5., d*.16 - time*3.9))*.38, run = (1. - bank)*smoothstep(.5, .6, f);
    albedo = mix(albedo, vec3(1., .74, .27), run*.6); albedo *= mix(vec3(1.), vec3(.5, .34, .5), bank); emissive += albedo*mix(vec3(.42, .27, .03) + run*vec3(.2, .15, .05), vec3(.1, .05, .03), bank);` });
  k.mat('runner', { tex: 'rug', color: '#b4472f', color2: '#f0b84a', color3: '#2a5f97', scale: 9, glsl: 'emissive += albedo*(wpos.y < -2. ? vec3(.34,.2,.02) : vec3(.06));' }); // indoors by torchlight, on the great steps by daylight
  // sand and stone
  k.mat('dune', { tex: 'snow', color: '#f4cb82', color2: '#dda75c', scale: 13, surf: { type: 'rough', foot: 'sand' } });
  k.mat('pyramid', { tex: 'sandstone', color: '#f8dfa8', color2: '#d2a964', color3: '#eccb8c', scale: 24 });
  k.mat('block', { tex: 'sandstone', color: '#e8c288', color2: '#a87c4a', color3: '#d9ae72', scale: 12 });
  k.mat('floor', { tex: 'sandstone', color: '#a98a86', color2: '#6d5670', color3: '#9b7f82', scale: 14 });
  k.mat('wall', { tex: 'sandstone', color: '#c9a483', color2: '#7c5f66', color3: '#b99478', scale: 16 });
  k.mat('relief', { tex: 'hieroglyphs', color: '#dcb888', color2: '#9a6f50', color3: '#2a5f97', scale: 17 });
  k.mat('tombWall', { tex: 'hieroglyphs', color: '#cd8c58', color2: '#54294a', color3: '#2f959c', scale: 17, glsl: dusk(-36, 2) }); // hall and chamber
  k.mat('vaultWall', { tex: 'hieroglyphs', color: '#6d4a86', color2: '#e6b25c', color3: '#4aa9b0', scale: 17, glsl: lamp(0.12, 0.08, 0) }); // over the slide: gold figures in the dark
  k.mat('shaftWall', { tex: 'hieroglyphs', color: '#dcb888', color2: '#9a5a40', color3: '#2a5f97', scale: 17, glsl: 'emissive += albedo*vec3(.3,.17,.0)*(1. - smoothstep(-34., 14., wpos.y));' }); // lit by the gold between them
  k.mat('reliefBlue', { tex: 'hieroglyphs', color: '#39649c', color2: '#f0c060', color3: '#e9d3a0', scale: 17 });
  // every room has walls of its own: red where the axes are, sea green behind the gold, deep violet round the water
  k.mat('reliefRed', { tex: 'hieroglyphs', color: '#a9543c', color2: '#f2cf98', color3: '#2f2350', scale: 17 }); k.mat('reliefGreen', { tex: 'hieroglyphs', color: '#3f9a8c', color2: '#f6dc9c', color3: '#7a3324', scale: 21 });
  k.mat('deep', { tex: 'sandstone', color: '#6a62a8', color2: '#3a3272', color3: '#5d559a', scale: 18 }); k.mat('bandage', { tex: 'stripes', color: '#efe2c4', color2: '#cdb78e', scale: 3 }); k.mat('spook', { color: '#ffffff', emissive: 0.9 }); k.mat('mirror', { color: '#f3c27a', spec: 1, emissive: 0.5 });
  k.mat('dark', { color: '#5a4a72' }); k.mat('black', { color: INKY });
  // heaven in an Egyptian tomb: gold stars in rows on blue
  k.mat('heaven', { color: '#28407f', scale: 6, glsl: 'vec2 c = fract(uv) - .5; float a = atan(c.x, c.y), r = length(c); float star = .17 + .10*cos(a*5.); float m = smoothstep(star + .015, star - .015, r); albedo = mix(albedo*(.7 + .3*noise(uv*3.)), vec3(.98,.72,.26), m); emissive += vec3(.62,.42,.12)*m*(.75 + .45*sin(time*1.6 + hash21(floor(uv))*40.));' });
  k.mat('goldEdge', { color: '#fff0b8', emissive: 0.9, shade: 'glow' }); k.mat('eye', { color: '#ffd45e', emissive: 0.9, spec: 0.6 });
  // paint
  k.mat('plain', { color: '#ffffff' }); // tinted per shape
  k.mat('gold', { color: GOLD, emissive: 0.2, spec: 0.7 }); k.mat('goldGlow', { color: '#ffd069', emissive: 1.1, shade: 'glow' });
  k.mat('statue', { color: '#4a4f9a', spec: 0.45, emissive: 0.05, surf: { type: 'slick', foot: 'stone' } }); // the goddess: polished dark stone, so the golden road down her face stands out
  k.mat('nemes', { tex: 'stripes', color: '#f0b440', color2: '#2a5f97', scale: 8 });
  k.mat('column', { tex: 'hieroglyphs', color: '#ecd3a0', color2: '#b4472f', color3: '#2a8f97', scale: 13 });
  k.mat('lotus', { tex: 'stripes', color: '#3aa99c', color2: '#f3dca4', scale: 5 });
  k.mat('coins', { tex: 'scales', color: '#f2b53c', color2: '#c17f1c', color3: '#ffe08a', scale: 5, emissive: 0.16, spec: 0.5, foot: 'metal' });
  k.mat('tapestry', { tex: 'rug', color: '#2a5f97', color2: '#f0b84a', color3: '#b4472f', scale: 8, surf: { type: 'scratch', foot: 'cloth' }, emissive: 0.1 });
  k.mat('sisal', { tex: 'sisal', color: '#dcb478', color2: '#9a7040', surf: 'scratch' });
  k.mat('blade', { color: '#d79a4e', spec: 0.9, emissive: 0.1 }); k.mat('edge', { color: '#fff1cf', spec: 0.9, emissive: 0.45 });
  k.mat('bronze', { color: BRONZE, spec: 0.8, emissive: 0.06 }); k.mat('wood', { tex: 'planks', color: '#a8714a', color2: '#6b4230' }); k.mat('linen', { tex: 'fabric', color: LINEN, double: true });
  k.mat('barque', { tex: 'stripes', color: '#2a5f97', color2: '#f3dca4', scale: 6, foot: 'wood' });
  k.mat('yarnStone', { tex: 'yarn', color: '#d96a4a', scale: 9, emissive: 0.16 }); k.mat('yarnDark', { color: '#8f3527', emissive: 0.08 });
  // light, and the lack of it: a dark patch under things that move where no sun gets in
  k.mat('shade', { color: '#2b1d57', shade: 'unlit', alpha: 0.74, ink: 0 });
  k.mat('flame', { color: '#ffb54a', emissive: 0.4, shade: 'glow', ink: 0, scale: 3.6, glsl: 'float h = uv.y + (noise(vec2(wpos.x*1.3 + wpos.z*1.3, wpos.y*.9 - time*5.)) - .5)*.55; albedo = mix(vec3(1., .84, .38), mix(vec3(1., .42, .02), vec3(.8, .13, 0.), smoothstep(.5, .95, h)), smoothstep(.2, .42, h));' });
  k.mat('beam', { color: '#ffe7a8', shade: 'holo', alpha: 0.5, emissive: 0.35, double: true, ink: 0, glsl: 'float f = abs(dot(n, normalize(cameraPosition - wpos))); alpha *= f*f*(.7 + .6*noise(vec2(wpos.x*.35 + wpos.z*.35, wpos.y*.12 + time*.25)));' }); // no hard edge, and dust drifting through
  k.mat('pool', { color: '#1f6f8f', color2: '#8fe6e0', shade: 'water', alpha: 0.9, surf: 'water', emissive: 0.08 });
}

export const paint = (tint: Hex, at: V3, o: { rot?: Rot; solid?: boolean; round?: number; grad?: number } = {}) => ({ mat: 'plain', tint, at, ...o });

/** A torch on a wall: bronze cup, flame, and a pool of warm light. `out` = the way it sticks out (yaw in degrees). */
export function torch(k: TrackKit, at: V3, out: number, o: { r?: number; i?: number; lit?: boolean } = {}): void {
  k.deco(() => k.group({ at, rot: out }, () => {
    k.cyl(0.25, 3.2, { mat: 'bronze', at: [0, -2.6, 0.4], rot: [24, 0, 0], sides: 6 }); k.lathe([[0.3, 0], [0.9, 0.6], [1.25, 1.5], [1.05, 1.6]], { mat: 'bronze', at: [0, 0.1, 1.5], sides: 10 });
    k.lathe([[0.7, 0], [1, 0.6], [0.92, 1.2], [0.52, 2.1], [0.2, 2.9], [0, 3.7]], { mat: 'flame', at: [0, 1.5, 1.5], sides: 9 });
  }));
  if (o.lit !== false) { const a = (out * Math.PI) / 180; k.light([at[0] + Math.sin(a) * 3, at[1] + 2.4, at[2] + Math.cos(a) * 3], '#ff9a44', { radius: o.r ?? 34, intensity: o.i ?? 1.7, flicker: 'candle' }); }
}

/** A shaft of sunlight falling from `top` onto the floor at height y, along the real direction of the sun. */
export function sunbeam(k: TrackKit, x: number, z: number, y: number, h: number, r: number): void {
  const s = h / SUN[1]; const t: V3 = [x + SUN[0] * s, y + h, z + SUN[2] * s]; k.deco(() => { k.tube([[x, y, z], t], r, { mat: 'beam', sides: 10, straight: true, step: s }); });
}
